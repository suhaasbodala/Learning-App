/* =====================================================
   LOGIN + BEDTIME STORIES ON ALL DEVICES
   (Vercel server function) → /api/stories

   The app login is checked here, not in the code of the page.
   A device that logged in gets the story key. Every story is locked
   (encrypted) with that key on the phone before it comes here.

   Needs in Vercel:
     1. Storage → a PRIVATE Blob store connected to this project
     2. Settings → Environment Variables
          APP_PASSWORD = the login password (8 letters or more)
        It can be changed at any time (then redeploy). The stories
        stay; every device just has to log in again.
     3. npm install @vercel/blob@2.9.0

   In the store:
     story-key.json                   the key that locks the stories
     stories/<id>.<locked name>.bin   one locked file for each story
     gone/<id>                        this story was deleted on purpose
===================================================== */

const crypto = require("crypto");
const { Readable } = require("stream");
const { del, get, issueSignedToken, list, presignUrl, put } = require("@vercel/blob");

const KEY_FILE = "story-key.json";
const STORY_PATH = /^stories\/\d{10,16}\.[A-Za-z0-9_-]{30,850}\.bin$/;
const BIGGEST = 200 * 1024 * 1024;
const LINK_TIME = 30 * 60 * 1000; // a link works for 30 minutes

const sha = (text) => crypto.createHash("sha256").update(String(text)).digest();
const same = (a, b) => crypto.timingSafeEqual(sha(a), sha(b));

class Problem extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

/* ---------- wrong guesses ----------
   Kept in the memory of the running function, so this only slows
   guessing down. The real protection is a long password. */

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

/* ---------- the password and the story key ---------- */

// the first login password can be read on GitHub, so it must not be used again
const OLD_PASSWORD = "74d405302edffd3f0e773a91a4e7959c79c4c57b0ee4862451bb75ffd5785b5f";

function appPassword() {
  const password = String(process.env.APP_PASSWORD || "").trim();
  if (password.length < 8) throw new Problem(503, "no-password");
  if (sha(password).toString("hex") === OLD_PASSWORD) throw new Problem(503, "old-password");
  return password;
}

let kept = ""; // the story key never changes, so it is read only once

async function readKey() {
  if (kept) return kept;
  const result = await get(KEY_FILE, { access: "private", useCache: false });
  if (result && result.statusCode === 200) kept = JSON.parse(await new Response(result.stream).text()).key;
  return kept;
}

async function readOrMakeKey() {
  if (await readKey()) return kept;
  const key = crypto.randomBytes(32).toString("base64url");
  try {
    await put(KEY_FILE, JSON.stringify({ key }), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: false,
    });
  } catch (error) {
    // two devices logged in at the same moment: use the key of the other one
    if (await readKey()) return kept;
    throw error;
  }
  kept = key;
  return kept;
}

// what a device shows after the login; another password makes it useless
const passOf = (key) => crypto.createHmac("sha256", key).update(`device:${appPassword()}`).digest("base64url");

// lets only a device that logged in with the right password go on
async function allow(req) {
  const asker = askerOf(req);
  checkGuesses(asker);
  const key = await readKey();
  if (!key || !same(passOf(key), String(req.headers["x-stories-key"] || ""))) {
    addWrong(asker);
    throw new Problem(401, "log-in-again");
  }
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

function storeProblem(error) {
  // shown in Vercel → Logs; never holds the password or a story
  console.error("stories:", error && error.name, error && error.message);
  return /No (blob )?(credentials|token)|BLOB_READ_WRITE_TOKEN|BLOB_STORE_ID|OIDC|store does not exist/i.test(
    `${error && error.name} ${error && error.message}`
  )
    ? "no-store"
    : "store-problem";
}

async function answer(req, res) {
  if (req.method !== "POST") throw new Problem(405, "bad-request");

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

  if (body.action === "login") {
    const asker = askerOf(req);
    checkGuesses(asker);
    if (!same(appPassword(), String(body.password || "").trim())) {
      addWrong(asker);
      throw new Problem(401, "wrong-password");
    }
    wrong.delete(asker);
    try {
      const key = await readOrMakeKey();
      return res.status(200).json({ ok: true, key, token: passOf(key) });
    } catch (error) {
      // the app must open even when the story store has a problem
      return res.status(200).json({ ok: true, error: storeProblem(error) });
    }
  }

  await allow(req);

  switch (body.action) {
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
    const code = storeProblem(error);
    res.status(code === "no-store" ? 503 : 502).json({ error: code });
  }
};