/* =====================================================
   BEDTIME STORIES – where the recordings are kept
   Stories are saved in this browser on this device (IndexedDB),
   because recordings are too big for localStorage.
   A story: { id, title, blob, seconds, savedAt }
===================================================== */

// sent to the window when a story was added or taken away
export const STORIES_CHANGED = "bedtime-stories-changed";
const tellChanged = () => window.dispatchEvent(new Event(STORIES_CHANGED));

const DATABASE = "bedtime-stories";
const STORE = "stories";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser cannot save recordings."));
      return;
    }
    const request = window.indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run(mode, action) {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

// newest story first
export async function loadStories() {
  const stories = await run("readonly", (store) => store.getAll());
  return stories.sort((a, b) => b.savedAt - a.savedAt);
}

export const loadStory = (id) => run("readonly", (store) => store.get(id));

export async function saveStory(story) {
  // ask the browser not to clear the stories when the device is low on space
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
  await run("readwrite", (store) => store.put(story));
  tellChanged();
}

export async function deleteStory(id) {
  await run("readwrite", (store) => store.delete(id));
  tellChanged();
}