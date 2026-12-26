import { deleteStory, loadStories, saveStory } from "./storyStore";
import { downloadStory, forgetDevice, listOnline, loadDevice, removeOnline, uploadStory } from "./onlineStories";

/* =====================================================
   BEDTIME STORIES – the same stories on every device
   Works by itself once the device is unlocked:
     - a story that is only here is sent
     - a story from another device is brought here
     - a story deleted on another device is deleted here too
       (only when it was really deleted by someone, never
       because the store is empty or cannot be reached)
   Runs when the app opens, comes back to the front, gets internet
   again, and while Bedtime Stories is open (StoryCloud.jsx).
===================================================== */

let state = {
  checked: false, // looked whether this device is unlocked
  device: null, // { key, token }
  online: null, // null = not known yet
  busy: {}, // story id → { kind: "up" | "down", part: 0 – 1 }
  failed: {}, // story id → why
  problem: "",
  noInternet: false,
};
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
  // the passphrase was changed on another device
  if (error && (error.code === "wrong-passphrase" || error.code === "not-set-up")) {
    forgetDevice().catch(() => {});
    jobs.length = 0;
    change({
      device: null,
      online: null,
      busy: {},
      problem: "This device is locked now. Please type the family passphrase again.",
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
    if (!state.checked) change({ checked: true, device: device || null });
  }
  if (!state.device || (olderThan && Date.now() - lastSync < olderThan)) return undefined;
  if (!running) {
    running = syncNow().finally(() => {
      running = null;
    });
  }
  return running;
}

export function startWith(device) {
  hopeless.clear();
  change({ checked: true, device, problem: "", failed: {} });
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

// forgets the key and takes away the stories that are safe in the store
export async function lockDevice() {
  const { stories } = await listOnline(state.device);
  jobs.length = 0;
  await forgetDevice();
  change({ device: null, online: null, busy: {}, failed: {}, problem: "" });
  const safe = new Set(stories.map((story) => story.id));
  const local = await loadStories();
  await Promise.all(local.filter((story) => safe.has(story.id)).map((story) => deleteStory(story.id)));
}