// Small, safe wrappers around localStorage. Storage can be missing or
// blocked (private mode, sandboxed iframes), so every call is guarded.

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore: progress simply won't be remembered.
  }
}
