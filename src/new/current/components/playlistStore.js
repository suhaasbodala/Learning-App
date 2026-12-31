/* =====================================================
   PLAYLISTS of the Bedtime Stories (on this device)

   playlist = { id, name, songs: [story id, ...], savedAt }
   "Alarm" is always there; it opens first when a song for an
   alarm is chosen. The recordings are in storyStore.js, a
   playlist only remembers which ones and their order.

   A chosen song (alarm.sound, event.sound):
     { kind: "song", id, title }       this song
     { kind: "playlist", id, title }   any song of this playlist
===================================================== */

const KEY = "story-playlists";

export const PLAYLISTS_CHANGED = "story-playlists-changed";
export const ALARM_PLAYLIST = "alarm";

const usual = () => ({ id: ALARM_PLAYLIST, name: "Alarm", songs: [], savedAt: 0 });

const good = (item) => item && item.id && typeof item.name === "string" && Array.isArray(item.songs);

export function loadPlaylists() {
  let list = [];
  try {
    list = JSON.parse(window.localStorage.getItem(KEY) || "[]");
  } catch (error) {
    list = [];
  }
  list = Array.isArray(list) ? list.filter(good) : [];
  return list.some((item) => item.id === ALARM_PLAYLIST) ? list : [usual(), ...list];
}

function save(list) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch (error) {
    // the device is full: the old playlists stay
  }
  window.dispatchEvent(new Event(PLAYLISTS_CHANGED));
}

// calls "again" when the playlists changed, also in another tab
export function watchPlaylists(again) {
  window.addEventListener(PLAYLISTS_CHANGED, again);
  window.addEventListener("storage", again);
  return () => {
    window.removeEventListener(PLAYLISTS_CHANGED, again);
    window.removeEventListener("storage", again);
  };
}

export function addPlaylist(name) {
  const playlist = { id: `list-${Date.now()}`, name, songs: [], savedAt: Date.now() };
  save([...loadPlaylists(), playlist]);
  return playlist;
}

const change = (id, values) => save(loadPlaylists().map((item) => (item.id === id ? { ...item, ...values(item) } : item)));

export const renamePlaylist = (id, name) => change(id, () => ({ name }));

export const deletePlaylist = (id) => id !== ALARM_PLAYLIST && save(loadPlaylists().filter((item) => item.id !== id));

export const addSongs = (id, songs) =>
  change(id, (item) => ({ songs: [...item.songs, ...songs.filter((song) => !item.songs.includes(song))] }));

export const removeSong = (id, song) => change(id, (item) => ({ songs: item.songs.filter((other) => other !== song) }));

export const moveSong = (id, song, step) =>
  change(id, ({ songs }) => {
    const from = songs.indexOf(song);
    const to = from + step;
    if (from < 0 || to < 0 || to >= songs.length) return {};
    const next = [...songs];
    [next[from], next[to]] = [next[to], next[from]];
    return { songs: next };
  });

// the recording was deleted
export const forgetSong = (song) => {
  const list = loadPlaylists();
  if (list.some((item) => item.songs.includes(song))) {
    save(list.map((item) => ({ ...item, songs: item.songs.filter((other) => other !== song) })));
  }
};

// songs that are only for the alarm must not play at bedtime
export function onlyForAlarm(playlists) {
  const inOther = new Set(playlists.filter((item) => item.id !== ALARM_PLAYLIST).flatMap((item) => item.songs));
  const alarm = playlists.find((item) => item.id === ALARM_PLAYLIST);
  return new Set((alarm ? alarm.songs : []).filter((song) => !inOther.has(song)));
}