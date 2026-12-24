/* =====================================================
   SCHEDULER – voice messages of the events
   The recording is kept in this browser on this device
   (IndexedDB); the event itself only remembers its length:
   event.voice = { seconds, savedAt }
===================================================== */

const DATABASE = "planner-voices";
const STORE = "voices";

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser cannot save recordings."));
      return;
    }
    const request = window.indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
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

export const loadVoice = (eventId) => run("readonly", (store) => store.get(eventId));

export function saveVoice(eventId, blob) {
  // ask the browser not to clear recordings when the device is low on space
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  return run("readwrite", (store) => store.put(blob, eventId));
}

export const deleteVoice = (eventId) => run("readwrite", (store) => store.delete(eventId));