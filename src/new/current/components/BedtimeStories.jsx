import React, { useCallback, useEffect, useRef, useState } from "react";
import { CloudIcon, CloudMark, CloudStatus, useStoryCloud } from "./StoryCloud";
import StoryCover from "./StoryCover";
import { AddToPlaylist, Playlists } from "./StoryPlaylists";
import { addSongs, forgetSong, loadPlaylists, watchPlaylists } from "./playlistStore";
import { readLength, saveAudioFiles, titleOf } from "./songFiles";
import { SONG_RINGS, quietOthers } from "./songSound";
import { STORIES_CHANGED, loadStories, saveStory } from "./storyStore";
import "./BedtimeStories.css";

/* =====================================================
   HOME → BEDTIME STORIES
   Record a story (or add an audio file), give it a title and
   save it. Every story gets a picture cover (StoryCover.jsx)
   and plays in the bar at the bottom, also without internet.
   Two tabs: Songs (every recording and audio file) and Playlists
   (StoryPlaylists.jsx). A song recorded or added while a playlist
   is open goes into that playlist.
   Stories are kept on this device (storyStore.js). After the
   app login they come to all devices by themselves (StoryCloud.jsx).
===================================================== */

const clock = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

const RECORDING_TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

const extensionOf = (type) => {
  if (/mp4|m4a|aac/.test(type)) return "m4a";
  if (/mpeg|mp3/.test(type)) return "mp3";
  if (/ogg/.test(type)) return "ogg";
  if (/wav/.test(type)) return "wav";
  return "webm";
};

/* ---------- ICONS ---------- */

const ICONS = {
  play: <path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2Z" fill="currentColor" stroke="none" />,
  pause: (
    <g fill="currentColor" stroke="none">
      <rect x="6" y="5" width="4.4" height="14" rx="1.4" />
      <rect x="13.6" y="5" width="4.4" height="14" rx="1.4" />
    </g>
  ),
  stop: <rect x="6" y="6" width="12" height="12" rx="2.4" fill="currentColor" stroke="none" />,
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </>
  ),
  add: <path d="M12 5v14M5 12h14" />,
  back: <path d="M15 5l-7 7 7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  more: (
    <g fill="currentColor" stroke="none">
      <circle cx="5.5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="18.5" cy="12" r="1.8" />
    </g>
  ),
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
  list: <path d="M4 6.5h11M4 12h11M4 17.5h7M17.5 14v7M14 17.5h7" />,
  save: <path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14" />,
  bin: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.3 11v5.5M13.7 11v5.5" />,
  rewind: <path d="M4.5 5v5h5M4.9 10a8 8 0 1 1-.7 4.8" />,
  forward: <path d="M19.5 5v5h-5M19.1 10a8 8 0 1 0 .7 4.8" />,
};

function Icon({ name, size = 22 }) {
  return (
    <svg
      className="bs-icon"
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

/* ---------- PLAYER ---------- */

// "seconds" is the saved length: recordings do not always know their own length
function usePlayer(blob, seconds, autoPlay, onEnd) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [problem, setProblem] = useState(false);

  // an alarm or a reminder rings: be quiet
  useEffect(() => {
    const quiet = () => audioRef.current && audioRef.current.pause();
    window.addEventListener(SONG_RINGS, quiet);
    return () => window.removeEventListener(SONG_RINGS, quiet);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const url = URL.createObjectURL(blob);
    audio.src = url;
    setPosition(0);
    setProblem(false);
    if (autoPlay) audio.play().catch(() => {});

    return () => {
      audio.pause();
      audio.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [blob, autoPlay]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (audio.paused) audio.play().catch(() => setProblem(true));
    else audio.pause();
  }, []);

  const goTo = (value) => {
    const next = Math.min(Math.max(value, 0), seconds);
    audioRef.current.currentTime = next;
    setPosition(next);
  };

  const audio = (
    <audio
      ref={audioRef}
      preload="auto"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
      onEnded={() => {
        setPlaying(false);
        setPosition(0);
        if (onEnd) onEnd();
      }}
      onError={() => setProblem(true)}
    />
  );

  return { audio, playing, position, problem, toggle, goTo };
}

function Controls({ player }) {
  const { playing, position, toggle, goTo } = player;
  return (
    <div className="bs-controls">
      <button type="button" className="bs-skip" onClick={() => goTo(position - 10)} aria-label="Back 10 seconds">
        <Icon name="rewind" size={34} />
        <small>10</small>
      </button>
      <button type="button" className="bs-play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
        <Icon name={playing ? "pause" : "play"} size={28} />
      </button>
      <button type="button" className="bs-skip" onClick={() => goTo(position + 10)} aria-label="Forward 10 seconds">
        <Icon name="forward" size={34} />
        <small>10</small>
      </button>
    </div>
  );
}

function Progress({ player, seconds }) {
  const position = Math.min(player.position, seconds);
  return (
    <div className="bs-progress">
      <span>{clock(position)}</span>
      <input
        type="range"
        min="0"
        max={Math.max(seconds, 0.1)}
        step="0.1"
        value={position}
        style={{ "--bs-done": `${seconds ? (position / seconds) * 100 : 0}%` }}
        onChange={(event) => player.goTo(Number(event.target.value))}
        aria-label="Place in the story"
      />
      <span>{clock(seconds)}</span>
    </div>
  );
}

// listening to a new recording before saving it
function Preview({ blob, seconds }) {
  const player = usePlayer(blob, seconds, false);
  return (
    <div className="bs-preview">
      {player.audio}
      <Controls player={player} />
      <Progress player={player} seconds={seconds} />
    </div>
  );
}

// the bar at the bottom of the page
function PlayerBar({ story, onPlaying, onClose, onEnd, toggleRef }) {
  const player = usePlayer(story.blob, story.seconds, true, onEnd);
  const { playing, toggle } = player;

  useEffect(() => {
    onPlaying(playing);
  }, [playing, onPlaying]);

  // the play button on the story's cover uses the same player
  useEffect(() => {
    toggleRef.current = toggle;
  }, [toggle, toggleRef]);

  return (
    <section className="bs-bar" aria-label={`Now playing: ${story.title}`}>
      {player.audio}
      <div className="bs-bar-story">
        <StoryCover id={story.id} />
        <div>
          <strong>{story.title}</strong>
          <small>{player.problem ? "Cannot be played on this device" : playing ? "Now playing" : "Paused"}</small>
        </div>
      </div>
      <Controls player={player} />
      <Progress player={player} seconds={story.seconds} />
      <button type="button" className="bs-round bs-bar-close" onClick={onClose} aria-label="Close the player">
        <Icon name="close" size={20} />
      </button>
    </section>
  );
}

/* ---------- LIVE SOUND WAVES while recording ---------- */

function Waves({ stream, active }) {
  const canvasRef = useRef(null);
  const levelsRef = useRef([]);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!stream || !AudioContextClass) return undefined;

    const context = new AudioContextClass();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ratio = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width * ratio) {
        canvas.width = width * ratio;
        canvas.height = height * ratio;
      }

      const count = Math.floor(width / 7);
      if (activeRef.current) {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        data.forEach((value) => {
          sum += ((value - 128) / 128) ** 2;
        });
        levelsRef.current.push(Math.min(1, Math.sqrt(sum / data.length) * 4));
      }
      levelsRef.current = levelsRef.current.slice(-count);

      const paint = canvas.getContext("2d");
      paint.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint.clearRect(0, 0, width, height);
      paint.lineCap = "round";
      paint.lineWidth = 3;

      for (let i = 0; i < count; i += 1) {
        const level = levelsRef.current[levelsRef.current.length - count + i] || 0;
        const half = Math.max(1, level * (height / 2 - 4));
        const x = i * 7 + 4;
        paint.strokeStyle = level ? "#f2b75c" : "rgba(255, 255, 255, 0.18)";
        paint.beginPath();
        paint.moveTo(x, height / 2 - half);
        paint.lineTo(x, height / 2 + half);
        paint.stroke();
      }
    };

    const timer = setInterval(draw, 70);
    return () => {
      clearInterval(timer);
      context.close().catch(() => {});
    };
  }, [stream]);

  return <canvas ref={canvasRef} className="bs-waves" aria-hidden="true" />;
}

/* ---------- NEW STORY: record, listen, title, save ---------- */

// "into": the name of the playlist that is open, the new songs go there
function NewStory({ onSaved, onStart, into, small }) {
  const [stage, setStage] = useState("idle"); // idle | recording | paused | ready
  const [seconds, setSeconds] = useState(0);
  const [draft, setDraft] = useState(null); // { blob, seconds }
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [stream, setStream] = useState(null); // for the sound waves
  const [askThrow, setAskThrow] = useState(false);

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const lockRef = useRef(null);
  const fileRef = useRef(null);
  const mountedRef = useRef(true);
  const doneRef = useRef(0); // time recorded before the last pause
  const startedRef = useRef(0);

  const measured = () => doneRef.current + (startedRef.current ? (Date.now() - startedRef.current) / 1000 : 0);

  const release = useCallback(() => {
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (lockRef.current) lockRef.current.release().catch(() => {});
    lockRef.current = null;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      release();
    };
  }, [release]);

  useEffect(() => {
    if (stage !== "recording") return undefined;
    const timer = setInterval(() => setSeconds(measured()), 250);
    return () => clearInterval(timer);
  }, [stage]);

  // keeps the tablet screen on, otherwise the recording could stop
  const keepScreenOn = async () => {
    try {
      if (navigator.wakeLock) lockRef.current = await navigator.wakeLock.request("screen");
    } catch (error) {
      // the recording still works
    }
  };

  const startRecording = async () => {
    setMessage("");
    onStart(); // stops a story that is playing

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      setMessage("Recording is not possible in this browser. You can add an audio file instead.");
      return;
    }

    let input;
    try {
      input = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      setMessage(
        error && error.name === "NotFoundError"
          ? "No microphone was found."
          : "Please allow the microphone, then press Record again."
      );
      return;
    }

    if (!mountedRef.current) {
      input.getTracks().forEach((track) => track.stop());
      return;
    }

    const type = RECORDING_TYPES.find((item) => MediaRecorder.isTypeSupported(item));
    const recorder = new MediaRecorder(input, type ? { mimeType: type } : undefined);
    const pieces = [];

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size) pieces.push(event.data);
    };
    recorder.onstop = () => {
      const length = measured();
      startedRef.current = 0;
      release();
      setStream(null);

      const blob = new Blob(pieces, { type: recorder.mimeType || type || "audio/webm" });
      if (!blob.size) {
        setStage("idle");
        setMessage("Nothing was recorded. Please try again.");
        return;
      }
      setSeconds(length);
      setDraft({ blob, seconds: length });
      setStage("ready");
    };

    streamRef.current = input;
    setStream(input);
    recorderRef.current = recorder;
    doneRef.current = 0;
    startedRef.current = Date.now();
    setSeconds(0);
    recorder.start(1000);
    setStage("recording");
    keepScreenOn();
  };

  const pauseRecording = () => {
    recorderRef.current.pause();
    doneRef.current = measured();
    startedRef.current = 0;
    setSeconds(doneRef.current);
    setStage("paused");
  };

  const continueRecording = () => {
    recorderRef.current.resume();
    startedRef.current = Date.now();
    setStage("recording");
  };

  const stopRecording = () => recorderRef.current.stop();

  const clear = () => {
    setDraft(null);
    setTitle("");
    setSeconds(0);
    setMessage("");
    setAskThrow(false);
    setStage("idle");
  };

  // audio files that are already on the device (mp3, m4a …).
  // One file: listen and give it a title. More files: saved with their own names.
  const addFile = async (event) => {
    const files = [...event.target.files];
    event.target.value = "";
    if (!files.length) return;
    setMessage("");
    onStart();

    if (files.length > 1) {
      setSaving(true);
      const { saved, problem } = await saveAudioFiles(files);
      saved.forEach((story) => onSaved(story));
      if (!mountedRef.current) return;
      setSaving(false);
      setMessage(problem);
      return;
    }

    const length = await readLength(files[0]);
    if (!mountedRef.current) return;
    if (!length) {
      setMessage("This file cannot be played. Please choose an audio file.");
      return;
    }
    setDraft({ blob: files[0], seconds: length });
    setSeconds(length);
    setTitle(titleOf(files[0]));
    setStage("ready");
  };

  const save = async (event) => {
    event.preventDefault();
    const name = title.trim();
    if (!name) {
      setMessage("Please type the story title.");
      return;
    }

    setSaving(true);
    try {
      const story = { id: Date.now(), title: name, blob: draft.blob, seconds: draft.seconds, savedAt: Date.now() };
      await saveStory(story);
      clear();
      onSaved(story);
    } catch (error) {
      setMessage("The story could not be saved. The device may be out of space.");
    } finally {
      setSaving(false);
    }
  };

  const recording = stage === "recording";

  return (
    <>
      <div className={small ? "sl-buttons sl-buttons-new" : "bs-new"}>
        <button type="button" className={small ? "bs-button" : "bs-button bs-button-main bs-record"} onClick={startRecording}>
          <Icon name="mic" /> {small ? "Record" : "Record a story"}
        </button>
        <button type="button" className="bs-button" disabled={saving} onClick={() => fileRef.current.click()}>
          <Icon name="save" /> {saving && stage === "idle" ? "Saving…" : "Add audio files"}
        </button>
        <input ref={fileRef} type="file" accept="audio/*" multiple hidden onChange={addFile} />
      </div>

      {stage === "idle" && message && (
        <p className="bs-problem" role="alert">
          {message}
        </p>
      )}

      {stage !== "idle" && (
        <div className="bs-backdrop" role="dialog" aria-modal="true" aria-label="New story">
          <div className="bs-sheet">
            {stage !== "ready" && (
              <>
                <p className={`bs-status ${recording ? "bs-status-live" : ""}`}>{recording ? "Recording" : "Paused"}</p>
                <div className="bs-time">{clock(seconds)}</div>
                <Waves stream={stream} active={recording} />
                <div className="bs-record-buttons">
                  <button type="button" className="bs-button" onClick={recording ? pauseRecording : continueRecording}>
                    <Icon name={recording ? "pause" : "mic"} /> {recording ? "Pause" : "Continue"}
                  </button>
                  <button type="button" className="bs-button bs-button-main" onClick={stopRecording}>
                    <Icon name="stop" /> Finish
                  </button>
                </div>
              </>
            )}

            {stage === "ready" && draft && (
              <form className="bs-form" onSubmit={save}>
                <h2>{into ? `Save in “${into}”` : "Save your story"}</h2>
                <Preview blob={draft.blob} seconds={draft.seconds} />

                <label htmlFor="bs-title">Story title</label>
                <input
                  id="bs-title"
                  className="bs-title-input"
                  type="text"
                  maxLength={60}
                  value={title}
                  placeholder="The lion and the mouse"
                  autoComplete="off"
                  onChange={(event) => {
                    setTitle(event.target.value);
                    setMessage("");
                  }}
                />
                {message && (
                  <p className="bs-problem" role="alert">
                    {message}
                  </p>
                )}

                {askThrow ? (
                  <div className="bs-ask">
                    <span>Throw this recording away?</span>
                    <button type="button" className="bs-button" onClick={() => setAskThrow(false)}>
                      Keep it
                    </button>
                    <button type="button" className="bs-button bs-button-danger" onClick={clear}>
                      Throw away
                    </button>
                  </div>
                ) : (
                  <div className="bs-record-buttons">
                    <button type="button" className="bs-button" onClick={() => setAskThrow(true)}>
                      Throw away
                    </button>
                    <button type="submit" className="bs-button bs-button-main" disabled={saving}>
                      Save story
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- PAGE ---------- */

export default function BedtimeStories({ onBack }) {
  const [stories, setStories] = useState(null); // null = loading
  const [loadProblem, setLoadProblem] = useState("");
  const [openId, setOpenId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [menuId, setMenuId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const toggleRef = useRef(null);
  const cloud = useStoryCloud(stories);
  const [wanted, setWanted] = useState(null); // tapped, still on its way
  const [tab, setTab] = useState("songs"); // songs | playlists
  const [playlists, setPlaylists] = useState(loadPlaylists);
  const [openListId, setOpenListId] = useState(null); // the playlist on the page
  const [playingListId, setPlayingListId] = useState(null); // goes on with its next song
  const [addingId, setAddingId] = useState(null); // "Add to playlist" of this song

  useEffect(() => watchPlaylists(() => setPlaylists(loadPlaylists())), []);

  useEffect(() => {
    let active = true;
    const load = () =>
      loadStories().then((list) => {
        if (!active) return;
        // keep the same recordings, so a story that is playing goes on
        setStories((old) => list.map((story) => (old || []).find((item) => item.id === story.id) || story));
      });
    const reload = () => load().catch(() => {});
    window.addEventListener(STORIES_CHANGED, reload);
    load()
      .catch(() => {
        if (!active) return;
        setStories([]);
        setLoadProblem("The saved stories could not be opened in this browser.");
      });
    return () => {
      active = false;
      window.removeEventListener(STORIES_CHANGED, reload);
    };
  }, []);

  // the tapped story has come from the other device: play it
  useEffect(() => {
    if (!wanted || !(stories || []).some((story) => story.id === wanted)) return;
    setOpenId(wanted);
    setWanted(null);
  }, [wanted, stories]);

  const closePlayer = useCallback(() => {
    setOpenId(null);
    setPlaying(false);
  }, []);

  const playStory = (story, listId = null, again = false) => {
    quietOthers();
    setPlayingListId(listId);
    if (!story.blob) {
      setWanted(story.id);
      cloud.bringFirst(story);
      return;
    }
    setWanted(null);
    if (openId === story.id) {
      if (!again || !playing) toggleRef.current();
    }
    else setOpenId(story.id);
  };

  const remove = async (story) => {
    setDeletingId(null);
    try {
      await cloud.remove(story.id);
      forgetSong(story.id);
      setLoadProblem("");
      if (openId === story.id) closePlayer();
    } catch (error) {
      setLoadProblem(`The story was not deleted. ${error.code ? error.message : "Please try again."}`);
    }
  };

  const download = (story) => {
    const url = URL.createObjectURL(story.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${story.title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "story"}.${extensionOf(story.blob.type)}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  // the stories of this device, and those that are only online
  const list = [...(stories || []), ...cloud.notHere].sort((a, b) => b.savedAt - a.savedAt);
  const openStory = list.find((story) => story.id === openId);
  const openList = tab === "playlists" ? playlists.find((item) => item.id === openListId) : null;
  const adding = list.find((story) => story.id === addingId);

  // a playlist goes on with its next song
  const playNext = () => {
    const playlist = playlists.find((item) => item.id === playingListId);
    if (!playlist) return;
    const songs = playlist.songs.map((id) => list.find((story) => story.id === id)).filter((story) => story && story.blob);
    const next = songs[songs.findIndex((story) => story.id === openId) + 1];
    if (next && next.id !== openId) setOpenId(next.id);
  };

  const newStory = (small) => (
    <NewStory
      small={small}
      into={openList ? openList.name : ""}
      onStart={() => {
        setWanted(null);
        closePlayer();
      }}
      onSaved={(story) => {
        setStories((previous) => [story, ...(previous || []).filter((item) => item.id !== story.id)]);
        if (openList) addSongs(openList.id, [story.id]);
        cloud.send(story);
      }}
    />
  );
  const totalMinutes = Math.round(list.reduce((sum, story) => sum + story.seconds, 0) / 60);

  return (
    <div className={`new-page bs-page ${openStory ? "bs-page-playing" : ""}`}>
      <div className="bs-night" aria-hidden="true" />

      <button className="bs-leave" onClick={onBack} type="button">
        <Icon name="back" size={20} /> Back
      </button>

      <header className="bs-header">
        <div>
          <h1>Bedtime Stories</h1>
          <p>
            {list.length === 0
              ? "Record a story once, listen every night."
              : `${list.length} ${list.length === 1 ? "story" : "stories"}${
                  totalMinutes ? ` · ${totalMinutes} min` : ""
                }`}
          </p>
          <CloudStatus cloud={cloud} />
        </div>
        {!openList && newStory(false)}
      </header>

      {cloud.problem && !cloud.noInternet && (
        <p className="bs-problem" role="alert">
          {cloud.problem}
        </p>
      )}

      {loadProblem && <p className="bs-problem">{loadProblem}</p>}

      <div className="sl-tabs" role="tablist" aria-label="Songs and playlists">
        {[
          ["songs", "Songs", list.length],
          ["playlists", "Playlists", playlists.length],
        ].map(([id, name, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "sl-on" : undefined}
            onClick={() => {
              setTab(id);
              setOpenListId(null);
              setMenuId(null);
            }}
          >
            {name} <small>{count}</small>
          </button>
        ))}
      </div>

      {tab === "playlists" && (
        <Playlists
          playlists={playlists}
          list={list}
          openId={openListId}
          onOpen={setOpenListId}
          playingId={openId}
          playing={playing}
          onPlay={playStory}
          Icon={Icon}
          addButtons={newStory(true)}
        />
      )}

      {adding && <AddToPlaylist story={adding} playlists={playlists} onClose={() => setAddingId(null)} />}

      {tab === "songs" && stories && list.length === 0 && !loadProblem && (
        <div className="bs-empty">
          <StoryCover id={7} />
          <h2>No stories yet</h2>
          <p>Press “Record a story” to make the first one.</p>
        </div>
      )}

      <div className="bs-grid" hidden={tab !== "songs"}>
        {(tab === "songs" ? list : []).map((story) => {
          const open = openId === story.id;
          const away = !story.blob;
          return (
            <article
              key={story.id}
              className={`bs-story ${open ? "bs-story-open" : ""} ${away ? "bs-story-away" : ""}`}
            >
              <button
                type="button"
                className="bs-story-play"
                onClick={() => playStory(story)}
                aria-label={`${open && playing ? "Pause" : "Play"} ${story.title}`}
              >
                <StoryCover id={story.id} />
                <span className="bs-story-badge">
                  {away ? <CloudIcon name="down" size={26} /> : <Icon name={open && playing ? "pause" : "play"} size={24} />}
                </span>
                <span className="bs-story-length">{clock(story.seconds)}</span>
              </button>

              <div className="bs-story-info">
                <div>
                  <h3>{story.title}</h3>
                  <small>
                    {new Date(story.savedAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </small>
                  <CloudMark cloud={cloud} id={story.id} />
                </div>
                <button
                  type="button"
                  className="bs-round"
                  onClick={() => setMenuId(menuId === story.id ? null : story.id)}
                  aria-label={`More for ${story.title}`}
                  aria-expanded={menuId === story.id}
                >
                  <Icon name="more" size={20} />
                </button>
              </div>

              {menuId === story.id && (
                <>
                  <div className="bs-menu-close" onClick={() => setMenuId(null)} />
                  <div className="bs-menu">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuId(null);
                        setAddingId(story.id);
                      }}
                    >
                      <Icon name="list" size={20} /> Add to playlist
                    </button>
                    {!away && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuId(null);
                          download(story);
                        }}
                      >
                        <Icon name="save" size={20} /> Save a copy
                      </button>
                    )}
                    <button
                      type="button"
                      className="bs-menu-danger"
                      onClick={() => {
                        setMenuId(null);
                        setDeletingId(story.id);
                      }}
                    >
                      <Icon name="bin" size={20} /> Delete
                    </button>
                  </div>
                </>
              )}

              {deletingId === story.id && (
                <div className="bs-backdrop" role="dialog" aria-modal="true" aria-label="Delete story">
                  <div className="bs-sheet">
                    <h2>Delete “{story.title}”?</h2>
                    <p>{cloud.on ? "It will be deleted from all your devices." : "It cannot be brought back."}</p>
                    <div className="bs-record-buttons">
                      <button type="button" className="bs-button" onClick={() => setDeletingId(null)}>
                        Keep it
                      </button>
                      <button type="button" className="bs-button bs-button-danger" onClick={() => remove(story)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {openStory && openStory.blob && (
        <PlayerBar
          key={openStory.id}
          story={openStory}
          onPlaying={setPlaying}
          onClose={closePlayer}
          onEnd={playNext}
          toggleRef={toggleRef}
        />
      )}
    </div>
  );
}