import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import StoryCover from "./StoryCover";
import { ALARM_PLAYLIST, addSongs, loadPlaylists, watchPlaylists } from "./playlistStore";
import { saveAudioFiles } from "./songFiles";
import { createSongPlayer, quietOthers } from "./songSound";
import { STORIES_CHANGED, loadStories } from "./storyStore";
import "./SongPicker.css";

/* =====================================================
   CHOOSE A SONG for an alarm or an event
   - SongButton   shows the chosen song and opens the window
   - SongPicker   the window: all songs, and every playlist
   The songs are those of Home → Bedtime Stories.
   "value" is null or a chosen song (see playlistStore.js)
===================================================== */

const ALL = "all";

const clock = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

const PATHS = {
  play: "M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2Z",
  stop: "M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z",
};

const Shape = ({ name }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} fill="currentColor" />
  </svg>
);

function SongPicker({ value, startWith, noneText, onChoose, onClose }) {
  const [songs, setSongs] = useState(null); // null = loading
  const [playlists, setPlaylists] = useState(loadPlaylists);
  const [open, setOpen] = useState(() => {
    if (value && value.kind === "playlist") return value.id;
    return startWith || ALL;
  });
  const [listening, setListening] = useState(null); // the song that plays now
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [player] = useState(createSongPlayer);
  const fileRef = useRef(null);

  useEffect(() => {
    let active = true;
    const load = () =>
      loadStories()
        .then((list) => active && setSongs(list))
        .catch(() => {
          if (!active) return;
          setSongs([]);
          setMessage("The songs could not be opened in this browser.");
        });
    load();
    window.addEventListener(STORIES_CHANGED, load);
    const stopWatching = watchPlaylists(() => setPlaylists(loadPlaylists()));
    return () => {
      active = false;
      window.removeEventListener(STORIES_CHANGED, load);
      stopWatching();
    };
  }, []);

  useEffect(() => player.stop, [player]);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const playlist = playlists.find((item) => item.id === open);
  const all = songs || [];
  const rows = playlist ? playlist.songs.map((id) => all.find((song) => song.id === id)).filter(Boolean) : all;

  const listen = (song) => {
    if (listening === song.id) {
      player.stop();
      setListening(null);
      return;
    }
    quietOthers();
    setListening(song.id);
    player.play({ kind: "song", id: song.id }, { onEnd: () => setListening(null) }).then((ok) => {
      if (ok) return;
      setListening(null);
      setMessage(`“${song.title}” cannot be played on this device.`);
    });
  };

  const addFiles = async (event) => {
    const files = [...event.target.files];
    event.target.value = "";
    if (!files.length) return;
    setSaving(true);
    setMessage("");
    const { saved, problem } = await saveAudioFiles(files);
    if (playlist && saved.length) addSongs(playlist.id, saved.map((song) => song.id));
    setSaving(false);
    setMessage(problem);
  };

  const isChosen = (kind, id) => Boolean(value) && value.kind === kind && value.id === id;
  const tabs = [{ id: ALL, name: "All songs" }, ...playlists];

  return createPortal(
    <div className="sp-backdrop" role="dialog" aria-modal="true" aria-label="Choose a song" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="sp-box">
        <header className="sp-head">
          <h2>Choose a song</h2>
          <button type="button" className="sp-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="sp-tabs" role="tablist" aria-label="Songs and playlists">
          {tabs.map((tab) => (
            <button key={tab.id} type="button" role="tab" aria-selected={open === tab.id} className={open === tab.id ? "sp-tab sp-on" : "sp-tab"} onClick={() => setOpen(tab.id)}>
              {tab.id === ALARM_PLAYLIST ? "⏰ " : ""}
              {tab.name}
            </button>
          ))}
        </div>

        {message && (
          <p className="sp-message" role="alert">
            {message}
          </p>
        )}

        <ul className="sp-list">
          <li className={value ? "sp-row" : "sp-row sp-chosen"}>
            <button type="button" className="sp-choose" onClick={() => onChoose(null)}>
              <span className="sp-sign">🔔</span>
              <span className="sp-title">{noneText}</span>
              {!value && <span className="sp-tick">✓</span>}
            </button>
          </li>

          {playlist && rows.length > 1 && (
            <li className={isChosen("playlist", playlist.id) ? "sp-row sp-chosen" : "sp-row"}>
              <button type="button" className="sp-choose" onClick={() => onChoose({ kind: "playlist", id: playlist.id, title: playlist.name })}>
                <span className="sp-sign">🔀</span>
                <span className="sp-title">
                  Any song from “{playlist.name}”<small>A different song each time</small>
                </span>
                {isChosen("playlist", playlist.id) && <span className="sp-tick">✓</span>}
              </button>
            </li>
          )}

          {rows.map((song) => (
            <li key={song.id} className={isChosen("song", song.id) ? "sp-row sp-chosen" : "sp-row"}>
              <button type="button" className="sp-listen" onClick={() => listen(song)} aria-label={`${listening === song.id ? "Stop" : "Listen to"} ${song.title}`}>
                <Shape name={listening === song.id ? "stop" : "play"} />
              </button>
              <button type="button" className="sp-choose" onClick={() => onChoose({ kind: "song", id: song.id, title: song.title })}>
                <StoryCover id={song.id} />
                <span className="sp-title">{song.title}</span>
                <span className="sp-length">{clock(song.seconds)}</span>
                {isChosen("song", song.id) && <span className="sp-tick">✓</span>}
              </button>
            </li>
          ))}
        </ul>

        {songs && !rows.length && (
          <p className="sp-empty">
            {playlist
              ? `“${playlist.name}” has no songs yet. Add audio files here, or choose from “All songs”.`
              : "No songs yet. Add audio files here, or record in Home → Bedtime Stories."}
          </p>
        )}

        <footer className="sp-foot">
          <button type="button" className="sp-add" disabled={saving} onClick={() => fileRef.current.click()}>
            {saving ? "Saving…" : `＋ Add audio files${playlist ? ` to “${playlist.name}”` : ""}`}
          </button>
          <input ref={fileRef} type="file" accept="audio/*" multiple hidden onChange={addFiles} />
        </footer>
      </div>
    </div>,
    document.body
  );
}

export default function SongButton({ value, onChange, startWith, noneText, emptyText = "Choose a song", canChange = true }) {
  const [open, setOpen] = useState(false);
  if (!value && !canChange) return null;
  const words = value ? (value.kind === "playlist" ? `Any song from “${value.title}”` : value.title) : emptyText;

  return (
    <>
      <button type="button" className={value ? "sp-button sp-button-on" : "sp-button"} disabled={!canChange} onClick={() => setOpen(true)} title={value ? "Change the song" : "Choose a song"}>
        <span aria-hidden="true">🎵</span>
        <b>{words}</b>
        {canChange && <i aria-hidden="true">▾</i>}
      </button>
      {open && (
        <SongPicker
          value={value || null}
          startWith={startWith}
          noneText={noneText}
          onClose={() => setOpen(false)}
          onChoose={(sound) => {
            setOpen(false);
            onChange(sound);
          }}
        />
      )}
    </>
  );
}