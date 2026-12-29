import React, { useEffect, useSyncExternalStore } from "react";
import { bringFirst, getState, removeStory, sendStory, subscribe, sync } from "./sameStories";
import "./StoryCloud.css";
import { forgetLogin } from "./androidApp";

/* =====================================================
   BEDTIME STORIES → THE SAME STORIES ON ALL DEVICES
   Works by itself after the app login (src/Login.jsx).
   - StorySync        keeps the stories the same, on every page
   - useStoryCloud()  what is sent and brought (sameStories.js)
   - CloudStatus      the small line under the page title
   - CloudMark        the small line under every story
===================================================== */

const NEARLY_FULL = 850 * 1024 * 1024; // Vercel's free plan has 1 GB

const megabytes = (bytes) => {
  const value = bytes / 1024 / 1024;
  return value < 10 ? value.toFixed(1) : String(Math.round(value));
};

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
    reason: state.reason,
    isOnline: (id) => there.has(id),
    notHere: online.filter((item) => !here.has(item.id)),
    send: (story) => sendStory(story.id),
    bringFirst,
    remove: removeStory,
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

/* ---------- the small lines ---------- */

const logInAgain = () => {
  forgetLogin();
  try {
    window.sessionStorage.removeItem("learningAppLoggedIn");
  } catch (error) {
    // the page opens again anyway
  }
  window.location.reload();
};

export function CloudStatus({ cloud }) {
  if (!cloud.checked) return null;
  if (!cloud.on) {
    if (!cloud.reason) return null;
    return (
      <div className="sc-status">
        <CloudIcon name="device" /> <span>{cloud.reason}</span>
        {/log in again/.test(cloud.reason) && (
          <button type="button" className="sc-login" onClick={logInAgain}>
            Log in
          </button>
        )}
      </div>
    );
  }
  const used = cloud.online.reduce((sum, item) => sum + item.size, 0);
  let words = "New stories go to all your devices";
  if (cloud.noInternet) words = "Waiting for internet";
  else if (cloud.working) words = "Sending and getting stories. Please keep the app open.";
  else if (used > NEARLY_FULL) words = `Nearly full: ${megabytes(used)} MB of 1024 MB. Please delete old stories.`;
  return (
    <div className="sc-status sc-status-on">
      <CloudIcon name="sent" /> <span>{words}</span>
    </div>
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