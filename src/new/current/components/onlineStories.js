/* =====================================================
   LOGIN + BEDTIME STORIES – locking and sending

   logIn() asks the server (api/stories.js) if the password is right.
   The server then gives the story key, and every recording and its
   name is locked with it (AES-256-GCM) before it leaves the device.
   This device keeps the key in a form that no code can read out as
   text. The password itself is never saved.
===================================================== */

const API = "/api/stories";
const DATABASE = "bedtime-online";
const ROUNDS = 300000;
const OFFLINE_KEY = "app-login-check";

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
  "website-only": "Stories go to other devices only from the real website.",
  "no-store": "Not connected: the Blob store is missing in Vercel. Connect it, then redeploy.",
  "no-password": "Not connected: APP_PASSWORD is missing in Vercel (8 letters or more). Add it, then redeploy.",
  "old-password": "Not connected: APP_PASSWORD in Vercel is the old password. Choose a new one, then redeploy.",
  "wrong-password": "Incorrect username or password!",
  "log-in-again": "Please log in again to get the stories of your other devices.",
  "too-big": "This story is too big for the other devices (more than 200 MB).",
  wait: "Too many wrong tries. Please wait 15 minutes.",
  damaged: "This story could not be unlocked. It was not saved.",
  "not-found": "This story is no longer there.",
};

export class CloudProblem extends Error {
  constructor(code) {
    super(WORDS[code] || "The server did not answer. Please try again.");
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

// { key, token } or undefined when this device is not connected
export const loadDevice = () => onDevice("readonly", (store) => store.get("unlocked"));
const keepDevice = (device) => onDevice("readwrite", (store) => store.put(device, "unlocked"));
export const forgetDevice = () => onDevice("readwrite", (store) => store.delete("unlocked"));

/* ---------- locking ---------- */

const newRandom = (length) => crypto.getRandomValues(new Uint8Array(length));

const joined = (iv, locked) => {
  const all = new Uint8Array(iv.length + locked.byteLength);
  all.set(iv);
  all.set(new Uint8Array(locked), iv.length);
  return all;
};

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

/* ---------- login ---------- */

// lets the app open without internet, once it was opened with internet
async function scramble(password, salt) {
  const base = await crypto.subtle.importKey("raw", encoder.encode(password.trim()), "PBKDF2", false, ["deriveBits"]);
  return toText(
    await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: toBytes(salt), iterations: ROUNDS }, base, 256)
  );
}

async function rememberForOffline(password) {
  try {
    const salt = toText(newRandom(16));
    window.localStorage.setItem(OFFLINE_KEY, JSON.stringify({ salt, check: await scramble(password, salt) }));
  } catch (error) {
    // only needed without internet
  }
}

async function rightOffline(password) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(OFFLINE_KEY) || "null");
    return Boolean(saved) && (await scramble(password, saved.salt)) === saved.check;
  } catch (error) {
    return false;
  }
}

/* Right password → { device, reason }
     device  { key, token }, or null when the stories cannot be connected
     reason  why not, in simple words
   Wrong password or no answer → throws a CloudProblem
     "no-password" / "old-password" / "website-only": the server cannot check it (Login.jsx) */
export async function logIn(password) {
  if (!window.crypto || !window.crypto.subtle || !window.indexedDB) throw new CloudProblem("website-only");
  let answer;
  try {
    answer = await ask({ action: "login", password });
  } catch (error) {
    const noAnswer = error.code === "offline" || error.message === new CloudProblem("").message;
    // the device stays connected as it was, if it was
    if (noAnswer && (await rightOffline(password))) return { device: await loadDevice().catch(() => null), reason: "" };
    throw error;
  }
  await rememberForOffline(password);
  if (!answer.key) return { device: null, reason: new CloudProblem(answer.error).message };
  const key = await crypto.subtle.importKey("raw", toBytes(answer.key), "AES-GCM", false, ["encrypt", "decrypt"]);
  const device = { key, token: answer.token };
  await keepDevice(device);
  return { device, reason: "" };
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