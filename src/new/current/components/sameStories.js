import { deleteStory, loadStories, saveStory } from "./storyStore";
import { CloudProblem, downloadStory, forgetDevice, listOnline, loadDevice, removeOnline, uploadStory } from "./onlineStories";

/* =====================================================
   BEDTIME STORIES – the same stories on every device
   Works by itself after the app login:
     - a story that is only here is sent
     - a story from another device is brought here
     - a story deleted on another device is deleted here too
       (only when it was really deleted by someone, never
       because the store is empty or cannot be reached)
   Runs when the app opens, comes back to the front, gets internet
   again, and while Bedtime Stories is open (StoryCloud.jsx).
===================================================== */

let state = {
  checked: false, // looked whether this device is connected
  device: null, // { key, token }
  online: null, // null = not known yet
  busy: {}, // story id → { kind: "up" | "down", part: 0 – 1 }
  failed: {}, // story id → why
  problem: "",
  noInternet: false,
  reason: "", // why this device is not connected
};
const ON_LAPTOP = process.env.NODE_ENV === "development"; // "npm start"
const REASON_KEY = "stories-not-connected";
const listeners = new Set();
const jobs = []; // { id, kind, item }
const hopeless = new Set(); // damaged or too big: trying again does not help
let working = false;
let running = null; // the sync that is going on
let lastSync = 0;

const change = (values) => {
  state = { ...state, ...values };
  listeners.forEach((listener) => listener());
};

export const getState = () => state;
export const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const wordsOf = (error) => (error && error.code ? error.message : "Something went wrong. It will be tried again.");

const without = (object, id) => {
  const next = { ...object };
  delete next[id];
  return next;
};

function onProblem(error) {
  // the login password was changed
  if (error && error.code === "log-in-again") {
    forgetDevice().catch(() => {});
    jobs.length = 0;
    change({
      device: null,
      online: null,
      busy: {},
      problem: "",
      reason: error.message,
    });
    return;
  }
  change({ problem: wordsOf(error), noInternet: Boolean(error && error.code === "offline") });
}

/* ---------- one story at a time ---------- */

async function doJob(job) {
  const { device } = state;
  const onPart = (part) => change({ busy: { ...state.busy, [job.id]: { kind: job.kind, part } } });

  if (job.kind === "up") {
    // it may have been deleted while it was waiting
    const story = (await loadStories()).find((item) => item.id === job.id);
    if (!story) return;
    const item = await uploadStory(device, story, onPart);
    change({ online: [...(state.online || []).filter((old) => old.id !== item.id), item] });
  } else {
    const story = await downloadStory(device, job.item, onPart);
    if (state.device && (state.online || []).some((item) => item.id === job.id)) await saveStory(story);
  }
}

async function work() {
  if (working) return;
  working = true;
  while (jobs.length && state.device) {
    const job = jobs.shift();
    try {
      // eslint-disable-next-line no-await-in-loop
      await doJob(job);
      change({ failed: without(state.failed, job.id) });
    } catch (error) {
      change({ failed: { ...state.failed, [job.id]: wordsOf(error) } });
      onProblem(error);
      if (error && (error.code === "damaged" || error.code === "too-big")) hopeless.add(job.id);
      if (error && error.code === "offline") {
        // no internet: stop here, everything is tried again later
        jobs.length = 0;
        lastSync = 0;
        change({ busy: {} });
      }
    }
    change({ busy: without(state.busy, job.id) });
  }
  working = false;
}

function addJob(job, first) {
  const waiting = jobs.findIndex((item) => item.id === job.id);
  if (waiting >= 0) {
    if (first) jobs.unshift(jobs.splice(waiting, 1)[0]);
  } else if (!state.busy[job.id]) {
    if (first) jobs.unshift(job);
    else jobs.push(job);
    change({ busy: { ...state.busy, [job.id]: { kind: job.kind, part: 0 } } });
  }
  work();
}

/* ---------- make this device and the store the same ---------- */

async function syncNow() {
  const { device } = state;
  try {
    const { stories, gone } = await listOnline(device);
    if (state.device !== device) return;
    lastSync = Date.now();
    change({ online: stories, problem: "", noInternet: false });

    const local = await loadStories();
    const deleted = new Set(gone);
    const here = new Set(local.map((story) => story.id));
    const there = new Set(stories.map((story) => story.id));

    for (const story of local) {
      // eslint-disable-next-line no-await-in-loop
      if (deleted.has(story.id)) await deleteStory(story.id);
      else if (!there.has(story.id) && !hopeless.has(story.id)) addJob({ id: story.id, kind: "up" });
    }
    stories
      .filter((item) => !here.has(item.id) && !hopeless.has(item.id))
      .sort((a, b) => b.savedAt - a.savedAt)
      .forEach((item) => addJob({ id: item.id, kind: "down", item }));
  } catch (error) {
    onProblem(error);
  }
}

// "olderThan": only when the last look was longer ago (milliseconds)
export async function sync(olderThan = 0) {
  if (!state.checked) {
    const device = await loadDevice().catch(() => null);
    let reason = "";
    try {
      reason = window.sessionStorage.getItem(REASON_KEY) || "";
    } catch (error) {
      // the reason is only information
    }
    if (!state.checked) {
      change({ checked: true, device: device || null, reason: reason || new CloudProblem(ON_LAPTOP ? "website-only" : "log-in-again").message });
    }
  }
  if (!state.device || (olderThan && Date.now() - lastSync < olderThan)) return undefined;
  if (!running) {
    running = syncNow().finally(() => {
      running = null;
    });
  }
  return running;
}

// after the app login (Login.jsx)
export function startWith(device, reason) {
  hopeless.clear();
  try {
    window.sessionStorage.setItem(REASON_KEY, reason || "");
  } catch (error) {
    // the reason is only information
  }
  change({ checked: true, device: device || null, online: null, problem: "", noInternet: false, failed: {}, reason: reason || "" });
  return sync();
}

// a story was just saved on this device
export const sendStory = (id) => state.device && addJob({ id, kind: "up" });

// the child tapped a story that is still on its way
export const bringFirst = (item) => addJob({ id: item.id, kind: "down", item }, true);

// deletes a story here, and on all devices when they are connected
export async function removeStory(id) {
  if (state.device) {
    await removeOnline(state.device, id);
    change({ online: (state.online || []).filter((item) => item.id !== id) });
  }
  await deleteStory(id);
}