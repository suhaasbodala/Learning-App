/* =====================================================
   ONLINE BEDTIME STORIES – locking and sending

   Every story is locked on this device before it is sent:
     passphrase  → (PBKDF2, slow on purpose) → two keys
                     1. opens the story key
                     2. shows the server that this device may ask
     story key   → (AES-256-GCM) → locks each recording and its name
   The passphrase is never sent and never saved. This device keeps
   the story key in a form that no code can read out as text.
   Server side: api/stories.js
===================================================== */

const API = "/api/stories";
const DATABASE = "bedtime-online";
const ROUNDS = 600000;
export const SHORTEST_PASSPHRASE = 12;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const toText = (bytes) => {
  let binary = "";
  new Uint8Array(bytes).forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const toBytes = (text) =>
  Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (letter) => letter.charCodeAt(0));

/* ---------- problems in simple words ---------- */

const WORDS = {
  offline: "No internet. Please check the connection and try again.",
  "website-only": "Online stories work only on the real website, not on this address.",
  "no-store": "The Blob store is not connected in Vercel yet. Connect it to the project, then redeploy.",
  "no-setup-code": "STORIES_SETUP_CODE is missing in Vercel. Add it (8 letters or more), then redeploy.",
  "wrong-code": "This setup code is not right.",
  "wrong-passphrase": "This passphrase is not right.",
  "already-set-up": "Online stories are already set up. Type your passphrase.",
  "not-set-up": "Online stories are not set up yet.",
  "too-big": "This story is too big to put online (more than 200 MB).",
  wait: "Too many wrong tries. Please wait 15 minutes.",
  damaged: "This story could not be unlocked. It was not saved.",
  "not-found": "This story is no longer online.",
};

export class CloudProblem extends Error {
  constructor(code) {
    super(WORDS[code] || "The online store did not answer. Please try again.");
    this.code = code;
  }
}

/* ---------- what this device remembers ---------- */

function onDevice(mode, action) {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("device");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction("device", mode);
      const asked = action(transaction.objectStore("device"));
      transaction.oncomplete = () => {
        database.close();
        resolve(asked.result);
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error);
      };
    };
  });
}

// { key, token } or undefined when this device is locked
export const loadDevice = () => onDevice("readonly", (store) => store.get("unlocked"));
const keepDevice = (device) => onDevice("readwrite", (store) => store.put(device, "unlocked"));
export const forgetDevice = () => onDevice("readwrite", (store) => store.delete("unlocked"));

/* ---------- keys ---------- */

async function keysFrom(passphrase, salt, rounds) {
  const words = passphrase.normalize("NFKC").trim();
  const base = await crypto.subtle.importKey("raw", encoder.encode(words), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: toBytes(salt), iterations: rounds },
    base,
    256
  );
  const main = await crypto.subtle.importKey("raw", bits, "HKDF", false, ["deriveBits", "deriveKey"]);
  const part = (info) => ({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: encoder.encode(info) });
  return {
    opener: await crypto.subtle.deriveKey(part("bedtime open"), main, { name: "AES-GCM", length: 256 }, false, [
      "wrapKey",
      "unwrapKey",
    ]),
    token: toText(await crypto.subtle.deriveBits(part("bedtime device"), main, 256)),
  };
}

const newRandom = (length) => crypto.getRandomValues(new Uint8Array(length));

const joined = (iv, locked) => {
  const all = new Uint8Array(iv.length + locked.byteLength);
  all.set(iv);
  all.set(new Uint8Array(locked), iv.length);
  return all;
};

async function wrapKey(key, opener) {
  const iv = newRandom(12);
  return toText(joined(iv, await crypto.subtle.wrapKey("raw", key, opener, { name: "AES-GCM", iv })));
}

function unwrapKey(wrapped, opener, canCopy) {
  const all = toBytes(wrapped);
  return crypto.subtle.unwrapKey(
    "raw",
    all.slice(12),
    opener,
    { name: "AES-GCM", iv: all.slice(0, 12) },
    { name: "AES-GCM" },
    canCopy,
    ["encrypt", "decrypt"]
  );
}

// "label" ties a locked piece to its own story, so pieces cannot be swapped
async function lock(key, bytes, label) {
  const iv = newRandom(12);
  const locked = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: encoder.encode(label) }, key, bytes);
  return joined(iv, locked);
}

async function unlock(key, all, label) {
  try {
    return await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: all.slice(0, 12), additionalData: encoder.encode(label) },
      key,
      all.slice(12)
    );
  } catch (error) {
    throw new CloudProblem("damaged");
  }
}

/* ---------- talking to the server ---------- */

async function ask(body, token) {
  let response;
  try {
    response = await fetch(API, {
      method: body ? "POST" : "GET",
      cache: "no-store",
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { "X-Stories-Key": token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new CloudProblem("offline");
  }
  if (response.ok && body && body.action === "stream") return response;
  // "npm start" has no server functions and answers with the page itself
  if (!/json/.test(response.headers.get("content-type") || "")) {
    throw new CloudProblem(response.status >= 500 ? "store-problem" : "website-only");
  }
  const data = await response.json();
  if (!response.ok) throw new CloudProblem(data.error);
  return data;
}

// { ready, salt, rounds }
export const cloudInfo = () => {
  if (!window.crypto || !window.crypto.subtle || !window.indexedDB) throw new CloudProblem("website-only");
  return ask(null);
};

// the very first device: makes the story key
export async function setUp(code, passphrase) {
  const salt = toText(newRandom(16));
  const { opener, token } = await keysFrom(passphrase, salt, ROUNDS);
  const fresh = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const wrapped = await wrapKey(fresh, opener);
  await ask({ action: "setup", code, salt, rounds: ROUNDS, token, wrapped });
  const device = { key: await unwrapKey(wrapped, opener, false), token };
  await keepDevice(device);
  return device;
}

// every other device
export async function openWith(passphrase) {
  const info = await cloudInfo();
  if (!info.ready) throw new CloudProblem("not-set-up");
  const { opener, token } = await keysFrom(passphrase, info.salt, info.rounds);
  const { wrapped } = await ask({ action: "open" }, token);
  const device = { key: await unwrapKey(wrapped, opener, false), token };
  await keepDevice(device);
  return device;
}

// the story key stays the same, so nothing has to be sent again
export async function changePassphrase(oldWords, newWords) {
  const info = await cloudInfo();
  const old = await keysFrom(oldWords, info.salt, info.rounds);
  const { wrapped } = await ask({ action: "open" }, old.token);
  const storyKey = await unwrapKey(wrapped, old.opener, true);

  const salt = toText(newRandom(16));
  const next = await keysFrom(newWords, salt, ROUNDS);
  const again = await wrapKey(storyKey, next.opener);
  await ask({ action: "change", salt, rounds: ROUNDS, token: next.token, wrapped: again }, old.token);
  const device = { key: await unwrapKey(again, next.opener, false), token: next.token };
  await keepDevice(device);
  return device;
}

/* ---------- stories ---------- */

// { stories: [{ id, title, seconds, savedAt, type, path, size }], gone: [id] }
// "gone" are the stories that were deleted on purpose on some device
export async function listOnline(device) {
  const { files, gone } = await ask({ action: "list" }, device.token);
  const deleted = new Set((gone || []).map(Number));
  const stories = new Map();
  await Promise.all(
    files.map(async (file) => {
      const [, id, locked] = file.path.match(/^stories\/(\d+)\.([^.]+)\.bin$/) || [];
      if (!id || deleted.has(Number(id))) return;
      try {
        const about = JSON.parse(decoder.decode(await unlock(device.key, toBytes(locked), `name:${id}`)));
        stories.set(Number(id), {
          id: Number(id),
          title: String(about.t),
          seconds: Number(about.s) || 0,
          savedAt: Number(about.d) || Number(id),
          type: String(about.m || "audio/webm"),
          path: file.path,
          size: file.size,
        });
      } catch (error) {
        // not one of our stories
      }
    })
  );
  return { stories: [...stories.values()], gone: [...deleted] };
}

function sendFile(url, bytes, onProgress) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.upload.onprogress = (event) => event.lengthComputable && onProgress(event.loaded / event.total);
    request.onload = () =>
      request.status >= 200 && request.status < 300 ? resolve() : reject(new CloudProblem("store-problem"));
    request.onerror = () => reject(new CloudProblem("offline"));
    request.send(bytes);
  });
}

export async function uploadStory(device, story, onProgress = () => {}) {
  const about = { t: story.title, s: Math.round(story.seconds * 10) / 10, d: story.savedAt, m: story.blob.type };
  const name = toText(await lock(device.key, encoder.encode(JSON.stringify(about)), `name:${story.id}`));
  const path = `stories/${story.id}.${name}.bin`;
  const bytes = await lock(device.key, await story.blob.arrayBuffer(), `story:${story.id}`);
  const { url } = await ask({ action: "upload", path, size: bytes.length }, device.token);
  await sendFile(url, bytes, onProgress);
  return { id: story.id, title: story.title, seconds: about.s, savedAt: about.d, type: about.m, path, size: bytes.length };
}

// reads the answer piece by piece, to show how far it is
async function readAll(response, size, onProgress) {
  if (!response.body || !response.body.getReader) return new Uint8Array(await response.arrayBuffer());
  const reader = response.body.getReader();
  const pieces = [];
  let length = 0;
  for (;;) {
    // eslint-disable-next-line no-await-in-loop
    const { done, value } = await reader.read();
    if (done) break;
    pieces.push(value);
    length += value.length;
    onProgress(Math.min(1, length / size));
  }
  const all = new Uint8Array(length);
  let place = 0;
  pieces.forEach((piece) => {
    all.set(piece, place);
    place += piece.length;
  });
  return all;
}

export async function downloadStory(device, item, onProgress = () => {}) {
  const { url } = await ask({ action: "download", path: item.path }, device.token);
  let response = null;
  try {
    response = await fetch(url);
  } catch (error) {
    response = null;
  }
  // the direct link was refused by the browser: get it through our own server
  if (!response || !response.ok) response = await ask({ action: "stream", path: item.path }, device.token);

  let all;
  try {
    all = await readAll(response, item.size, onProgress);
  } catch (error) {
    throw new CloudProblem("offline");
  }
  const audio = await unlock(device.key, all, `story:${item.id}`);
  return {
    id: item.id,
    title: item.title,
    seconds: item.seconds,
    savedAt: item.savedAt,
    blob: new Blob([audio], { type: item.type }),
  };
}

export const removeOnline = (device, id) => ask({ action: "remove", id: String(id) }, device.token);