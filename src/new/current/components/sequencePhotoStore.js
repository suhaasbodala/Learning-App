/* =====================================================
   SEQUENCING – where your own photo stories are kept
   The photos are saved only in this browser on this device
   (IndexedDB). They are never sent to the internet.
   A story: { id, title: {en, te}, savedAt,
              steps: [{ en, te, photo }] }
===================================================== */

const DATABASE = "sequencing-photos";
const STORE = "stories";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser cannot save photos."));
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
export async function loadPhotoStories() {
  const stories = await run("readonly", (store) => store.getAll());
  return stories.sort((a, b) => b.savedAt - a.savedAt);
}

export async function savePhotoStory(story) {
  // ask the browser not to clear the photos when the device is low on space
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
  await run("readwrite", (store) => store.put(story));
}

export const deletePhotoStory = (id) => run("readwrite", (store) => store.delete(id));

// camera photos are very big: make a smaller copy before saving
const LONGEST_SIDE = 1000;

export async function smallerPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("This file is not a photo."));
      element.src = url;
    });
    const scale = Math.min(1, LONGEST_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("The photo could not be saved."))),
        "image/jpeg",
        0.86
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}