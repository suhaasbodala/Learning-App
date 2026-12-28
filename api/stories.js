/* =====================================================
   ONLINE BEDTIME STORIES (Vercel server function) → /api/stories

   The stories are locked (encrypted) on the phone BEFORE they come
   here. This function and the store only ever see locked files: not
   the passphrase, not the voices and not the story names.

   Needs in Vercel:
     1. Storage → a PRIVATE Blob store connected to this project
     2. Settings → Environment Variables
          STORIES_SETUP_CODE = any secret words (8 letters or more),
          asked only once, when the first device is set up
     3. npm install @vercel/blob@2.9.0

   In the store:
     vault.json                       how to check a device, no secrets in it
     stories/<id>.<locked name>.bin   one locked file for each story
     gone/<id>                        this story was deleted on purpose
===================================================== */

const crypto = require("crypto");
const { Readable } = require("stream");
const { del, get, issueSignedToken, list, presignUrl, put } = require("@vercel/blob");

const VAULT = "vault.json";
const STORY_PATH = /^stories\/\d{10,16}\.[A-Za-z0-9_-]{30,850}\.bin$/;
const BIGGEST = 200 * 1024 * 1024;
const LINK_TIME = 30 * 60 * 1000; // a link works for 30 minutes

const sha = (text) => crypto.createHash("sha256").update(String(text)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));
const isText = (value, min, max) =>
  typeof value === "string" && value.length >= min && value.length <= max && /^[A-Za-z0-9_-]+$/.test(value);

class Problem extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

/* ---------- wrong guesses ----------
   Kept in the memory of the running function, so this only slows
   guessing down. The real protection is a long passphrase. */

const WAIT_TIME = 15 * 60 * 1000;
const MOST_WRONG = 8;
const wrong = new Map();

const askerOf = (req) => String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || "?").split(",")[0].trim();

function checkGuesses(asker) {
  const entry = wrong.get(asker);
  if (entry && entry.until < Date.now()) wrong.delete(asker);
  else if (entry && entry.count >= MOST_WRONG) throw new Problem(429, "wait");
}

function addWrong(asker) {
  if (wrong.size > 5000) wrong.clear();
  const entry = wrong.get(asker) || { count: 0 };
  wrong.set(asker, { count: entry.count + 1, until: Date.now() + WAIT_TIME });
}

/* ---------- the vault ---------- */

let kept = null; // { vault, at }

async function readVault(fresh) {
  if (!fresh && kept && Date.now() - kept.at < 30000) return kept.vault;
  const result = await get(VAULT, { access: "private", useCache: false });
  const vault = result && result.statusCode === 200 ? JSON.parse(await new Response(result.stream).text()) : null;
  kept = vault ? { vault, at: Date.now() } : null;
  return vault;
}

async function writeVault(body, first) {
  if (!isText(body.salt, 20, 64) || !isText(body.token, 40, 64) || !isText(body.wrapped, 40, 200)) {
    throw new Problem(400, "bad-request");
  }
  const rounds = Number(body.rounds);
  if (!Number.isInteger(rounds) || rounds < 300000 || rounds > 5000000) throw new Problem(400, "bad-request");

  const vault = {
    salt: body.salt,
    rounds,
    wrapped: body.wrapped, // the story key, itself locked with the passphrase
    check: sha(body.token).toString("hex"),
  };
  await put(VAULT, JSON.stringify(vault), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: !first,
  });
  kept = { vault, at: Date.now() };
}

// lets only a device with the right passphrase go on
async function allow(req) {
  const asker = askerOf(req);
  checkGuesses(asker);
  const token = String(req.headers["x-stories-key"] || "");
  const matches = (vault) => vault && crypto.timingSafeEqual(sha(token), Buffer.from(vault.check, "hex"));

  let vault = await readVault(false);
  if (!matches(vault)) vault = await readVault(true); // the passphrase may have changed just now
  if (!vault) throw new Problem(409, "not-set-up");
  if (!matches(vault)) {
    addWrong(asker);
    throw new Problem(401, "wrong-passphrase");
  }
  return vault;
}

/* ---------- stories ---------- */

async function allFiles(prefix) {
  const files = [];
  let cursor;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    page.blobs.forEach((blob) => files.push({ path: blob.pathname, size: blob.size }));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return files;
}

const storyPath = (value) => {
  if (typeof value !== "string" || !STORY_PATH.test(value)) throw new Problem(400, "bad-request");
  return value;
};

async function linkFor(operation, path, extra) {
  const validUntil = Date.now() + LINK_TIME;
  const token = await issueSignedToken({ pathname: path, operations: [operation], validUntil, ...extra });
  const { presignedUrl } = await presignUrl(token, {
    operation,
    pathname: path,
    access: "private",
    validUntil,
    ...extra,
    ...(operation === "put" ? { addRandomSuffix: false, allowOverwrite: false } : {}),
  });
  return presignedUrl;
}

async function answer(req, res) {
  if (req.method === "GET") {
    const vault = await readVault(false);
    return res.status(200).json(vault ? { ready: true, salt: vault.salt, rounds: vault.rounds } : { ready: false });
  }
  if (req.method !== "POST") throw new Problem(405, "bad-request");

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

  if (body.action === "setup") {
    const asker = askerOf(req);
    checkGuesses(asker);
    const code = String(process.env.STORIES_SETUP_CODE || "").trim();
    if (code.length < 8) throw new Problem(503, "no-setup-code");
    if (!same(code, String(body.code || "").trim())) {
      addWrong(asker);
      throw new Problem(401, "wrong-code");
    }
    if (await readVault(true)) throw new Problem(409, "already-set-up");
    await writeVault(body, true);
    return res.status(200).json({ ok: true });
  }

  const vault = await allow(req);

  switch (body.action) {
    case "open":
      return res.status(200).json({ wrapped: vault.wrapped });

    case "list": {
      const everything = await allFiles("");
      return res.status(200).json({
        files: everything.filter((file) => STORY_PATH.test(file.path)),
        gone: everything.filter((file) => /^gone\/\d+$/.test(file.path)).map((file) => file.path.slice(5)),
      });
    }

    case "upload": {
      const size = Number(body.size);
      if (!(size > 0)) throw new Problem(400, "bad-request");
      if (size > BIGGEST) throw new Problem(413, "too-big");
      return res.status(200).json({ url: await linkFor("put", storyPath(body.path), { maximumSizeInBytes: size }) });
    }

    case "download":
      return res.status(200).json({ url: await linkFor("get", storyPath(body.path)) });

    // used only when the browser cannot open the direct link
    case "stream": {
      const result = await get(storyPath(body.path), { access: "private" });
      if (!result || result.statusCode !== 200) throw new Problem(404, "not-found");
      res.setHeader("Content-Type", "application/octet-stream");
      await new Promise((resolve, reject) => {
        Readable.fromWeb(result.stream).on("error", reject).pipe(res).on("finish", resolve).on("close", resolve);
      });
      return undefined;
    }

    case "remove": {
      if (!/^\d{10,16}$/.test(String(body.id))) throw new Problem(400, "bad-request");
      // first the note "deleted", so no device sends the story again
      await put(`gone/${body.id}`, "1", { access: "private", addRandomSuffix: false, allowOverwrite: true });
      const files = await allFiles(`stories/${body.id}.`);
      if (files.length) await del(files.map((file) => file.path));
      return res.status(200).json({ ok: true });
    }

    case "change":
      await writeVault(body, false);
      return res.status(200).json({ ok: true });

    default:
      throw new Problem(400, "bad-request");
  }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  try {
    await answer(req, res);
  } catch (error) {
    if (res.headersSent) {
      res.destroy(error);
      return;
    }
    if (error instanceof Problem) {
      res.status(error.status).json({ error: error.code });
      return;
    }
    // shown in Vercel → Logs; never holds the passphrase or a story
    console.error("stories:", error && error.name, error && error.message);
    const noStore = /No (blob )?(credentials|token)|BLOB_READ_WRITE_TOKEN|BLOB_STORE_ID|OIDC|store does not exist/i.test(
      `${error && error.name} ${error && error.message}`
    );
    res.status(noStore ? 503 : 502).json({ error: noStore ? "no-store" : "store-problem" });
  }
};