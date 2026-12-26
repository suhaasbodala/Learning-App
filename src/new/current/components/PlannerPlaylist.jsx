import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import StoryCover from "./StoryCover";
import { STORIES_CHANGED, loadStories } from "./storyStore";
import "./PlannerPlaylist.css";

/* =====================================================
   PLANNER → SCREEN → PLAYLIST
   Plays the recordings of Home → Bedtime Stories one after
   another, beside the clock (also in full screen).
   - usePlaylist()   the stories, the order and the sound
   - PlaylistPanel   the list with the player (right side)
   - PlaylistMini    the small player when the list is closed
   The order, hidden stories, shuffle and repeat are remembered
   on this device. New stories are added at the end.
===================================================== */

const SAVE_KEY = "planner-playlist";
const REPEATS = ["off", "all", "one"];
const REPEAT_NAMES = { off: "Repeat is off", all: "Repeat all stories", one: "Repeat this story" };

const clock = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

const lengthText = (seconds) => {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`;
};

const countText = (count) => `${count} ${count === 1 ? "story" : "stories"}`;

const readSaved = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) || "{}") || {};
    return {
      order: Array.isArray(saved.order) ? saved.order : [],
      hidden: Array.isArray(saved.hidden) ? saved.hidden : [],
      shuffle: Boolean(saved.shuffle),
      repeat: REPEATS.includes(saved.repeat) ? saved.repeat : "off",
    };
  } catch (error) {
    return { order: [], hidden: [], shuffle: false, repeat: "off" };
  }
};

const mix = (ids) => {
  const list = [...ids];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

/* ---------- the stories, the order and the sound ---------- */

export function usePlaylist() {
  const [stories, setStories] = useState(null); // null = loading
  const [settings, setSettings] = useState(readSaved);
  const [currentId, setCurrentId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [problem, setProblem] = useState("");
  const [audio] = useState(() => new Audio());
  const urlRef = useRef("");
  const mixedRef = useRef([]); // the shuffled order
  const failsRef = useRef(0);
  const liveRef = useRef({});

  useEffect(() => {
    let active = true;
    const load = () => loadStories().then((list) => active && setStories(list));
    // a story came from another device, or was deleted
    const reload = () => load().catch(() => {});
    window.addEventListener(STORIES_CHANGED, reload);
    load()
      .catch(() => {
        if (!active) return;
        setStories([]);
        setProblem("The saved stories could not be opened in this browser.");
      });
    return () => {
      active = false;
      window.removeEventListener(STORIES_CHANGED, reload);
    };
  }, []);

  // the story that is playing was deleted
  useEffect(() => {
    if (currentId === null || !stories || stories.some((story) => story.id === currentId)) return;
    audio.pause();
    setCurrentId(null);
  }, [stories, currentId, audio]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(settings));
    } catch (error) {
      // remembering is optional
    }
  }, [settings]);

  // every story in the chosen order; stories not placed yet come last, oldest first
  const all = useMemo(() => {
    const place = new Map(settings.order.map((id, index) => [id, index]));
    const placeOf = (story) => (place.has(story.id) ? place.get(story.id) : Infinity);
    return [...(stories || [])].sort((a, b) => {
      const first = placeOf(a);
      const second = placeOf(b);
      return first === second ? a.savedAt - b.savedAt : first - second;
    });
  }, [stories, settings.order]);

  const list = useMemo(() => all.filter((story) => !settings.hidden.includes(story.id)), [all, settings.hidden]);
  const current = all.find((story) => story.id === currentId) || null;

  const start = (id) => {
    const story = all.find((item) => item.id === id);
    if (!story) return;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(story.blob);
    audio.src = urlRef.current;
    setCurrentId(id);
    setProblem("");
    audio.play().catch((error) => {
      if (error.name === "NotAllowedError") setProblem("Tap play to start the story.");
    });
  };

  // the story "step" places away, or null after the last one
  const neighbour = (step, around) => {
    const ids = list.map((story) => story.id);
    if (!ids.length) return null;
    let row = ids;
    if (settings.shuffle) {
      const same = mixedRef.current.length === ids.length && ids.every((id) => mixedRef.current.includes(id));
      if (!same) mixedRef.current = [currentId, ...mix(ids.filter((id) => id !== currentId))].filter((id) => ids.includes(id));
      row = mixedRef.current;
    }
    const place = row.indexOf(currentId);
    if (place < 0) return row[0];
    const next = place + step;
    if (next >= 0 && next < row.length) return row[next];
    return around ? row[(next + row.length) % row.length] : null;
  };

  const step = (amount) => {
    // "previous" first goes back to the beginning of this story
    if (amount < 0 && audio.currentTime > 4) {
      audio.currentTime = 0;
      return;
    }
    failsRef.current = 0;
    start(neighbour(amount, true));
  };

  const toggle = () => {
    failsRef.current = 0;
    if (!current) start(neighbour(1, true));
    else if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  };

  const choose = (id) => {
    if (id === currentId) toggle();
    else {
      failsRef.current = 0;
      mixedRef.current = [];
      start(id);
    }
  };

  const afterEnd = () => {
    failsRef.current = 0;
    if (settings.repeat === "one") {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    const next = neighbour(1, settings.repeat === "all");
    if (next === null) {
      setPlaying(false);
      audio.currentTime = 0;
    } else start(next);
  };

  const afterError = () => {
    if (!audio.getAttribute("src")) return;
    setPlaying(false);
    setProblem(`“${current ? current.title : "This story"}” cannot be played on this device.`);
    // go on with the next story, but never round and round
    failsRef.current += 1;
    const next = failsRef.current < list.length ? neighbour(1, settings.repeat === "all") : null;
    if (next !== null && next !== currentId) {
      const words = `“${current ? current.title : "A story"}” cannot be played here, so it was skipped.`;
      start(next);
      setProblem(words);
    }
  };

  liveRef.current = { afterEnd, afterError, step, toggle };

  useEffect(() => {
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnd = () => liveRef.current.afterEnd();
    const onError = () => liveRef.current.afterError();
    audio.preload = "auto";
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnd);
    audio.addEventListener("error", onError);
    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnd);
      audio.removeEventListener("error", onError);
      audio.pause();
      audio.removeAttribute("src");
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = "";
    };
  }, [audio]);

  // the buttons on the tablet's lock screen and on headphones
  const title = current ? current.title : "";
  useEffect(() => {
    const session = navigator.mediaSession;
    if (!session || !title) return undefined;
    const set = (name, action) => {
      try {
        session.setActionHandler(name, action);
      } catch (error) {
        // not every browser knows every button
      }
    };
    if (window.MediaMetadata) session.metadata = new window.MediaMetadata({ title, artist: "Bedtime Stories" });
    set("play", () => liveRef.current.toggle());
    set("pause", () => liveRef.current.toggle());
    set("previoustrack", () => liveRef.current.step(-1));
    set("nexttrack", () => liveRef.current.step(1));
    return () => {
      ["play", "pause", "previoustrack", "nexttrack"].forEach((name) => set(name, null));
      session.metadata = null;
    };
  }, [title]);

  const change = useCallback((values) => setSettings((old) => ({ ...old, ...values })), []);

  const move = (id, amount) => {
    const ids = all.map((story) => story.id);
    const from = ids.indexOf(id);
    const to = from + amount;
    if (to < 0 || to >= ids.length) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    change({ order: ids });
  };

  const setShown = (id, shown) =>
    change({ hidden: shown ? settings.hidden.filter((item) => item !== id) : [...settings.hidden, id] });

  return {
    loading: stories === null,
    all,
    list,
    current,
    playing,
    problem,
    audio,
    shuffle: settings.shuffle,
    repeat: settings.repeat,
    isShown: (id) => !settings.hidden.includes(id),
    choose,
    toggle,
    step,
    move,
    setShown,
    setShuffle: (shuffle) => {
      mixedRef.current = [];
      change({ shuffle });
    },
    nextRepeat: () => change({ repeat: REPEATS[(REPEATS.indexOf(settings.repeat) + 1) % REPEATS.length] }),
  };
}

/* ---------- icons ---------- */

const ICONS = {
  play: <path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2Z" fill="currentColor" stroke="none" />,
  pause: (
    <g fill="currentColor" stroke="none">
      <rect x="6" y="5" width="4.4" height="14" rx="1.4" />
      <rect x="13.6" y="5" width="4.4" height="14" rx="1.4" />
    </g>
  ),
  next: <path d="M6 5.8v12.4a.7.7 0 0 0 1.1.6l8.9-6.2a.7.7 0 0 0 0-1.2L7.1 5.2a.7.7 0 0 0-1.1.6ZM18.5 5.5v13" fill="currentColor" />,
  previous: <path d="M18 5.8v12.4a.7.7 0 0 1-1.1.6L8 12.6a.7.7 0 0 1 0-1.2l8.9-6.2a.7.7 0 0 1 1.1.6ZM5.5 5.5v13" fill="currentColor" />,
  shuffle: <path d="M3.5 7h3.2c1.3 0 2.5.6 3.2 1.7l4.2 6.6c.7 1.1 1.9 1.7 3.2 1.7h3.2M3.5 17h3.2c1.3 0 2.5-.6 3.2-1.7l.5-.8M13.6 9.5l.5-.8c.7-1.1 1.9-1.7 3.2-1.7h3.2M18 4.5 20.5 7 18 9.5M18 14.5l2.5 2.5-2.5 2.5" />,
  repeat: <path d="M4.5 11V9.5a3 3 0 0 1 3-3h12M17 4l2.5 2.5L17 9M19.5 13v1.5a3 3 0 0 1-3 3h-12M7 20l-2.5-2.5L7 15" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  list: <path d="M4 6.5h11M4 12h11M4 17.5h6M18.5 17.5V8l2.5 1.6M18.5 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" />,
};

export function PlaylistIcon({ name, size = 22 }) {
  return (
    <svg
      className="pl-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ---------- small parts ---------- */

// listens to the sound by itself, so the clock and the sky are not drawn again
function Progress({ audio, seconds, storyId }) {
  const [position, setPosition] = useState(audio.currentTime || 0);

  useEffect(() => {
    const update = () => setPosition(audio.currentTime || 0);
    update();
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("seeked", update);
    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("seeked", update);
    };
  }, [audio, storyId]);

  const place = Math.min(position, seconds);
  return (
    <div className="pl-progress">
      <input
        type="range"
        min="0"
        max={Math.max(seconds, 0.1)}
        step="0.1"
        value={place}
        style={{ "--pl-done": `${seconds ? (place / seconds) * 100 : 0}%` }}
        onChange={(event) => {
          audio.currentTime = Number(event.target.value);
          setPosition(Number(event.target.value));
        }}
        aria-label="Place in the story"
      />
      <div>
        <span>{clock(place)}</span>
        <span>{clock(seconds)}</span>
      </div>
    </div>
  );
}

function Bars({ moving }) {
  return (
    <span className={moving ? "pl-bars pl-bars-moving" : "pl-bars"} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

/* ---------- the list with the player ---------- */

export function PlaylistPanel({ playlist, onClose }) {
  const { all, list, current, playing, problem, audio, shuffle, repeat } = playlist;
  const [editing, setEditing] = useState(false);
  const rows = editing ? all : list;
  const total = list.reduce((sum, story) => sum + story.seconds, 0);

  return (
    <aside className="pl-panel" aria-label="Playlist">
      <header className="pl-head">
        <div>
          <h2>Playlist</h2>
          <p>
            {editing
              ? "Tick the stories to play"
              : list.length
              ? `${countText(list.length)} · ${lengthText(total)}`
              : "Bedtime Stories"}
          </p>
        </div>
        {all.length > 0 && (
          <button type="button" className="pl-text-button" onClick={() => setEditing(!editing)}>
            {editing ? "Done" : "Edit"}
          </button>
        )}
        <button type="button" className="pl-round" onClick={onClose} aria-label="Close the playlist">
          <PlaylistIcon name="close" size={20} />
        </button>
      </header>

      {!playlist.loading && rows.length === 0 && (
        <div className="pl-empty">
          <StoryCover id={7} />
          <strong>{all.length ? "No stories are ticked" : "No stories yet"}</strong>
          <span>
            {all.length
              ? "Press Edit and tick the stories you want to hear."
              : "Record or add stories in Home → Bedtime Stories on this device. They will come here by themselves."}
          </span>
        </div>
      )}

      {rows.length > 0 && (
        <ol className="pl-list">
          {rows.map((story, index) => {
            const open = current && current.id === story.id;
            if (editing) {
              const shown = playlist.isShown(story.id);
              return (
                <li key={story.id} className={shown ? "pl-row" : "pl-row pl-row-out"}>
                  <label className="pl-pick">
                    <input
                      type="checkbox"
                      checked={shown}
                      onChange={(event) => playlist.setShown(story.id, event.target.checked)}
                    />
                    <StoryCover id={story.id} />
                    <span className="pl-title">{story.title}</span>
                  </label>
                  <button
                    type="button"
                    className="pl-round"
                    disabled={index === 0}
                    onClick={() => playlist.move(story.id, -1)}
                    aria-label={`Move ${story.title} up`}
                  >
                    <PlaylistIcon name="up" size={20} />
                  </button>
                  <button
                    type="button"
                    className="pl-round"
                    disabled={index === rows.length - 1}
                    onClick={() => playlist.move(story.id, 1)}
                    aria-label={`Move ${story.title} down`}
                  >
                    <PlaylistIcon name="down" size={20} />
                  </button>
                </li>
              );
            }
            return (
              <li key={story.id} className={open ? "pl-row pl-row-open" : "pl-row"}>
                <button
                  type="button"
                  className="pl-story"
                  onClick={() => playlist.choose(story.id)}
                  aria-label={`${open && playing ? "Pause" : "Play"} ${story.title}`}
                >
                  <span className="pl-number">{open ? <Bars moving={playing} /> : index + 1}</span>
                  <StoryCover id={story.id} />
                  <span className="pl-title">{story.title}</span>
                  <span className="pl-length">{clock(story.seconds)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {problem && (
        <p className="pl-problem" role="alert">
          {problem}
        </p>
      )}

      {(list.length > 0 || current) && !editing && (
        <footer className="pl-player">
          {current && (
            <>
              <div className="pl-now">
                <StoryCover id={current.id} />
                <div>
                  <strong>{current.title}</strong>
                  <small>{playing ? "Now playing" : "Paused"}</small>
                </div>
              </div>
              <Progress audio={audio} seconds={current.seconds} storyId={current.id} />
            </>
          )}
          <div className="pl-controls">
            <button
              type="button"
              className={shuffle ? "pl-round pl-on" : "pl-round"}
              onClick={() => playlist.setShuffle(!shuffle)}
              aria-pressed={shuffle}
              aria-label="Shuffle"
              title={shuffle ? "Shuffle is on" : "Shuffle is off"}
            >
              <PlaylistIcon name="shuffle" />
            </button>
            <button type="button" className="pl-round" onClick={() => playlist.step(-1)} aria-label="Previous story">
              <PlaylistIcon name="previous" size={26} />
            </button>
            <button type="button" className="pl-play" onClick={playlist.toggle} aria-label={playing ? "Pause" : "Play"}>
              <PlaylistIcon name={playing ? "pause" : "play"} size={30} />
            </button>
            <button type="button" className="pl-round" onClick={() => playlist.step(1)} aria-label="Next story">
              <PlaylistIcon name="next" size={26} />
            </button>
            <button
              type="button"
              className={repeat === "off" ? "pl-round" : "pl-round pl-on"}
              onClick={playlist.nextRepeat}
              aria-label={REPEAT_NAMES[repeat]}
              title={REPEAT_NAMES[repeat]}
            >
              <PlaylistIcon name="repeat" />
              {repeat === "one" && <b>1</b>}
            </button>
          </div>
        </footer>
      )}
    </aside>
  );
}

/* ---------- the small player when the list is closed ---------- */

export function PlaylistMini({ playlist, onOpen, style }) {
  const { current, playing } = playlist;
  if (!current) return null;
  return (
    <section className="pl-mini" style={style} aria-label={`Story: ${current.title}`}>
      <button type="button" className="pl-mini-story" onClick={onOpen} aria-label="Open the playlist">
        <StoryCover id={current.id} />
        <span>
          <strong>{current.title}</strong>
          <small>
            <Bars moving={playing} /> {playing ? "Now playing" : "Paused"}
          </small>
        </span>
      </button>
      <button type="button" className="pl-round" onClick={() => playlist.step(-1)} aria-label="Previous story">
        <PlaylistIcon name="previous" size={24} />
      </button>
      <button type="button" className="pl-play" onClick={playlist.toggle} aria-label={playing ? "Pause" : "Play"}>
        <PlaylistIcon name={playing ? "pause" : "play"} size={24} />
      </button>
      <button type="button" className="pl-round" onClick={() => playlist.step(1)} aria-label="Next story">
        <PlaylistIcon name="next" size={24} />
      </button>
    </section>
  );
}