import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SHORTEST_PASSPHRASE, changePassphrase, cloudInfo, openWith, setUp } from "./onlineStories";
import { bringFirst, getState, lockDevice, removeStory, sendStory, startWith, subscribe, sync } from "./sameStories";
import "./StoryCloud.css";

/* =====================================================
   BEDTIME STORIES → THE SAME STORIES ON ALL DEVICES
   - StorySync        keeps the stories the same, on every page
   - useStoryCloud()  what is sent and brought (sameStories.js)
   - CloudButton      the button under the page title
   - CloudSheet       set up, passphrase, lock this device
   - CloudMark        the small line under every story
   Stories are locked on the device first (onlineStories.js).
===================================================== */

const FREE_SPACE = 1024 * 1024 * 1024; // Vercel's free plan: 1 GB

const megabytes = (bytes) => {
  const value = bytes / 1024 / 1024;
  return value < 10 ? value.toFixed(1) : String(Math.round(value));
};

const storyWord = (count) => `${count} ${count === 1 ? "story" : "stories"}`;

/* ---------- works by itself ---------- */

const MINUTE = 60000;

export function StorySync() {
  useEffect(() => {
    sync(MINUTE);
    const onFront = () => document.visibilityState === "visible" && sync(10 * MINUTE);
    const onInternet = () => sync();
    // a tablet that is left open all day
    const timer = setInterval(onFront, 180 * MINUTE);
    document.addEventListener("visibilitychange", onFront);
    window.addEventListener("online", onInternet);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onFront);
      window.removeEventListener("online", onInternet);
    };
  }, []);
  return null;
}

export function useStoryCloud(stories) {
  const state = useSyncExternalStore(subscribe, getState);

  // while the page is open: look now, and every 2 minutes for 20 minutes
  useEffect(() => {
    sync(5000);
    let looks = 0;
    const timer = setInterval(() => {
      looks += 1;
      if (looks > 10) clearInterval(timer);
      else if (document.visibilityState === "visible") sync();
    }, 2 * MINUTE);
    return () => clearInterval(timer);
  }, []);

  const online = state.online || [];
  const here = new Set((stories || []).map((story) => story.id));
  const there = new Set(online.map((item) => item.id));

  return {
    checked: state.checked,
    on: Boolean(state.device),
    known: state.online !== null,
    online,
    busy: state.busy,
    failed: state.failed,
    working: Object.keys(state.busy).length,
    problem: state.problem,
    noInternet: state.noInternet,
    unlocked: startWith,
    refresh: () => sync(),
    isOnline: (id) => there.has(id),
    notSent: state.online ? (stories || []).filter((story) => !there.has(story.id)) : [],
    notHere: online.filter((item) => !here.has(item.id)),
    send: (story) => sendStory(story.id),
    bringFirst,
    remove: removeStory,
    lockDevice,
  };
}

/* ---------- icons ---------- */

const CLOUD = "M7 18.5a4.3 4.3 0 0 1-.6-8.6 5.8 5.8 0 0 1 11.2 1.3 3.7 3.7 0 0 1-.4 7.3Z";
const ICONS = {
  cloud: <path d={CLOUD} />,
  sent: (
    <>
      <path d={CLOUD} />
      <path d="M9.3 14l2 2 3.6-3.8" />
    </>
  ),
  up: (
    <>
      <path d="M7 18a4.2 4.2 0 0 1-.6-8.4 5.8 5.8 0 0 1 11.2 1.2 3.7 3.7 0 0 1-.4 7.2" />
      <path d="M12 20.5v-7M9.3 15.8l2.7-2.7 2.7 2.7" />
    </>
  ),
  down: (
    <>
      <path d="M7 17a4.2 4.2 0 0 1-.6-8.4 5.8 5.8 0 0 1 11.2 1.2 3.7 3.7 0 0 1-.4 7.2" />
      <path d="M12 12.5v8M9.3 17.8l2.7 2.7 2.7-2.7" />
    </>
  ),
  device: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.2" />
      <path d="M11 18h2" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.4" />
      <path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" />
    </>
  ),
};

export function CloudIcon({ name, size = 20 }) {
  return (
    <svg
      className="bs-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* ---------- the button and the small line ---------- */

export function CloudButton({ cloud, onClick }) {
  if (!cloud.checked) return null;
  let words = "Same stories on all devices: off";
  if (cloud.on) {
    if (cloud.noInternet) words = "All devices: waiting for internet";
    else if (cloud.problem) words = "All devices: please check";
    else if (cloud.working) words = "All devices: working…";
    else words = "Same stories on all devices: on";
  } else if (cloud.problem) words = "All devices: locked";
  return (
    <button type="button" className={cloud.on ? "sc-button sc-button-on" : "sc-button"} onClick={onClick}>
      <CloudIcon name={cloud.on ? "sent" : "lock"} /> {words}
    </button>
  );
}

export function CloudMark({ cloud, id }) {
  if (!cloud.on || !cloud.known) return null;
  const busy = cloud.busy[id];
  if (busy) {
    const percent = Math.round(busy.part * 100);
    return (
      <span className="sc-mark sc-mark-busy">
        <CloudIcon name={busy.kind === "up" ? "up" : "down"} size={16} />
        {busy.kind === "up" ? "Sending to all devices" : "Coming"} {percent ? `${percent}%` : "…"}
      </span>
    );
  }
  if (!cloud.isOnline(id)) {
    return (
      <span className="sc-mark sc-mark-only">
        <CloudIcon name="device" size={16} /> {cloud.failed[id] ? "Not sent yet" : "Only on this device"}
      </span>
    );
  }
  const waiting = cloud.notHere.some((item) => item.id === id);
  return (
    <span className="sc-mark">
      <CloudIcon name={waiting ? "down" : "sent"} size={16} /> {waiting ? "Tap to get it" : "On all devices"}
    </span>
  );
}

/* ---------- the window ---------- */

function Secret({ id, label, value, onChange, show, newOne }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="bs-title-input"
        type={show ? "text" : "password"}
        value={value}
        maxLength={200}
        autoComplete={newOne ? "new-password" : "current-password"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
}

const weakness = (words) => {
  const clean = words.trim();
  if (clean.length < SHORTEST_PASSPHRASE) return `Please use ${SHORTEST_PASSPHRASE} letters or more. Four words is good.`;
  if (/suhaas|password|123456|abcdef/i.test(clean) || new Set(clean).size < 6) {
    return "This is easy to guess. Please use four words that do not belong together.";
  }
  return "";
};

export function CloudSheet({ cloud, onClose }) {
  const [view, setView] = useState(cloud.on ? "on" : "loading"); // loading | none | setup | open | on | change | lock
  const [code, setCode] = useState("");
  const [oldWords, setOldWords] = useState("");
  const [words, setWords] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState("");
  const [good, setGood] = useState("");

  const look = useCallback(async () => {
    setView("loading");
    setMessage("");
    try {
      const info = await cloudInfo();
      setView(info.ready ? "open" : "setup");
    } catch (error) {
      setMessage(error.message);
      setView("none");
    }
  }, []);

  const startOn = useRef(cloud.on);
  useEffect(() => {
    if (!startOn.current) look();
  }, [look]);

  // locked meanwhile, because the passphrase was changed on another device
  useEffect(() => {
    if (!cloud.on && ["on", "change", "lock"].includes(view)) look();
  }, [cloud.on, view, look]);

  const clear = () => {
    setCode("");
    setOldWords("");
    setWords("");
    setAgain("");
    setMessage("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    if (view !== "open") {
      const weak = weakness(words);
      if (weak) {
        setMessage(weak);
        return;
      }
      if (words.trim() !== again.trim()) {
        setMessage("The two passphrases are not the same.");
        return;
      }
    }
    setWorking(true);
    try {
      let device;
      if (view === "setup") device = await setUp(code, words);
      else if (view === "change") device = await changePassphrase(oldWords, words);
      else device = await openWith(words);
      await cloud.unlocked(device);
      setGood(
        view === "setup"
          ? "Ready! Write the passphrase on paper and keep it safe. Now type it once on your other devices."
          : view === "change"
          ? "The passphrase is changed. Your other devices will ask for the new one."
          : "Ready! This device now gets all stories by itself."
      );
      clear();
      setView("on");
    } catch (error) {
      if (error.code === "already-set-up") setView("open");
      setMessage(error.code ? error.message : "Something went wrong. Please try again.");
    } finally {
      setWorking(false);
    }
  };

  const lockNow = async () => {
    setWorking(true);
    try {
      await cloud.lockDevice();
      onClose();
    } catch (error) {
      setMessage(error.code ? error.message : "Something went wrong. Please try again.");
    } finally {
      setWorking(false);
    }
  };

  const used = cloud.online.reduce((sum, item) => sum + item.size, 0);
  const safeHere = cloud.online.length - cloud.notHere.length;

  const showBox = (
    <label className="sc-show">
      <input type="checkbox" checked={show} onChange={(event) => setShow(event.target.checked)} /> Show what I type
    </label>
  );
  const problemLine = message && (
    <p className="bs-problem" role="alert">
      {message}
    </p>
  );

  return (
    <div className="bs-backdrop" role="dialog" aria-modal="true" aria-label="Same stories on all devices">
      <div className="bs-sheet sc-sheet">
        {view === "loading" && <p className="sc-text">Checking…</p>}

        {view === "none" && (
          <>
            <h2>Same stories on all devices</h2>
            {problemLine}
            <p className="sc-text">Your stories on this device are safe and still work.</p>
            <div className="bs-record-buttons">
              <button type="button" className="bs-button" onClick={onClose}>
                Close
              </button>
              <button type="button" className="bs-button bs-button-main" onClick={look}>
                Try again
              </button>
            </div>
          </>
        )}

        {(view === "setup" || view === "open" || view === "change") && (
          <form className="bs-form" onSubmit={submit}>
            <h2>
              {view === "setup" ? "Same stories on all devices" : view === "open" ? "Connect this device" : "Change passphrase"}
            </h2>
            <p className="sc-text">
              {view === "setup" &&
                "Do this once. Every story is locked with your passphrase before it leaves this device. If you forget it, nobody can open the stories on a new device."}
              {view === "open" && "Type the family passphrase. This is needed only once on this device."}
              {view === "change" &&
                "Do this if a device is lost. After the change, that device cannot get new stories any more."}
            </p>

            {view === "setup" && (
              <Secret id="sc-code" label="Setup code (STORIES_SETUP_CODE in Vercel)" value={code} onChange={setCode} show={show} />
            )}
            {view === "change" && (
              <Secret id="sc-old" label="Passphrase now" value={oldWords} onChange={setOldWords} show={show} />
            )}
            <Secret
              id="sc-words"
              label={view === "open" ? "Passphrase" : "New passphrase (four words or more)"}
              value={words}
              onChange={setWords}
              show={show}
              newOne={view !== "open"}
            />
            {view !== "open" && (
              <Secret id="sc-again" label="New passphrase again" value={again} onChange={setAgain} show={show} newOne />
            )}
            {showBox}
            {problemLine}

            <div className="bs-record-buttons">
              <button
                type="button"
                className="bs-button"
                onClick={() => {
                  clear();
                  if (view === "change") setView("on");
                  else onClose();
                }}
              >
                Cancel
              </button>
              <button type="submit" className="bs-button bs-button-main" disabled={working || !words}>
                {working ? "Please wait…" : view === "setup" ? "Set up" : view === "open" ? "Connect" : "Change"}
              </button>
            </div>
          </form>
        )}

        {view === "on" && (
          <>
            <h2>Same stories on all devices</h2>
            {good && <p className="sc-good">{good}</p>}
            {cloud.problem && (
              <p className="bs-problem" role="alert">
                {cloud.problem}
              </p>
            )}
            {cloud.known ? (
              <>
                <p className="sc-text">
                  {storyWord(cloud.online.length)} on all devices · {megabytes(used)} MB of 1024 MB used
                </p>
                <div className="sc-space" aria-hidden="true">
                  <i style={{ width: `${Math.min(100, (used / FREE_SPACE) * 100)}%` }} />
                </div>
              </>
            ) : (
              <button type="button" className="bs-button sc-wide" onClick={cloud.refresh}>
                Try again
              </button>
            )}

            {cloud.working > 0 && (
              <p className="sc-good">Working on {storyWord(cloud.working)}. Please keep the app open.</p>
            )}
            {cloud.known && cloud.working === 0 && !cloud.notSent.length && !cloud.notHere.length && (
              <p className="sc-good">Everything is up to date. New stories go to all devices by themselves.</p>
            )}
            {cloud.known && cloud.working === 0 && (cloud.notSent.length > 0 || cloud.notHere.length > 0) && (
              <button type="button" className="bs-button bs-button-main sc-wide" onClick={cloud.refresh}>
                Try the other {storyWord(cloud.notSent.length + cloud.notHere.length)} again
              </button>
            )}

            <div className="bs-record-buttons">
              <button type="button" className="bs-button" onClick={() => setView("change")} disabled={cloud.working > 0}>
                Change passphrase
              </button>
              <button type="button" className="bs-button" onClick={() => setView("lock")} disabled={cloud.working > 0}>
                Lock this device
              </button>
            </div>
            <button type="button" className="bs-button sc-wide" onClick={onClose}>
              Close
            </button>
          </>
        )}

        {view === "lock" && (
          <>
            <h2>Lock this device?</h2>
            <p className="sc-text">
              {safeHere > 0
                ? `${storyWord(safeHere)} will be taken off this device. They stay on your other devices, and come back here with the passphrase.`
                : "The passphrase will be needed again on this device."}
              {cloud.notSent.length > 0 &&
                ` ${storyWord(cloud.notSent.length)} not sent yet will stay here and can still be played.`}
            </p>
            {problemLine}
            <div className="bs-record-buttons">
              <button
                type="button"
                className="bs-button"
                onClick={() => {
                  setMessage("");
                  setView("on");
                }}
              >
                Cancel
              </button>
              <button type="button" className="bs-button bs-button-main" onClick={lockNow} disabled={working}>
                {working ? "Please wait…" : "Lock"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}