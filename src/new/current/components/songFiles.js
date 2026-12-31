import { sendStory } from "./sameStories";
import { saveStory } from "./storyStore";

/* =====================================================
   Audio files (mp3, m4a …) → songs of the Bedtime Stories
===================================================== */

// the length in seconds, or 0 when the file cannot be played
export const readLength = (file) =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const probe = new Audio();
    const finish = (length) => {
      probe.onloadedmetadata = null;
      probe.ondurationchange = null;
      probe.onerror = null;
      URL.revokeObjectURL(url);
      resolve(length);
    };
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration)) {
        finish(probe.duration);
        return;
      }
      // some recordings tell their length only after jumping to the end
      probe.ondurationchange = () => Number.isFinite(probe.duration) && finish(probe.duration);
      probe.currentTime = 1e7;
    };
    probe.onerror = () => finish(0);
    probe.src = url;
  });

export const titleOf = (file) => file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 60) || "Song";

// Saves the files with their own names and sends them to the other devices.
// → { saved: [story], problem: "" or what went wrong }
export async function saveAudioFiles(files) {
  const saved = [];
  const wrong = [];
  let full = false;
  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const seconds = await readLength(file);
    if (!seconds) {
      wrong.push(file.name);
    } else {
      const now = Date.now();
      // two songs can never get the same number
      const id = saved.length ? Math.max(now, saved[saved.length - 1].id + 1) : now;
      const story = { id, title: titleOf(file), blob: file, seconds, savedAt: id };
      try {
        // eslint-disable-next-line no-await-in-loop
        await saveStory(story);
        saved.push(story);
        sendStory(story.id);
      } catch (error) {
        full = true;
        break;
      }
    }
  }
  let problem = "";
  if (full) problem = "Not all songs could be saved. The device may be out of space.";
  else if (wrong.length) problem = `Not an audio file that can be played: ${wrong.join(", ")}`;
  return { saved, problem };
}