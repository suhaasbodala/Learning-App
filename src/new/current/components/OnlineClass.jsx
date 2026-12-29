import React, { useSyncExternalStore } from "react";
import "./OnlineClass.css";

/* =========================================================
   ONLINE CLASS  (switch on the Home page)

   When it is on, a picture is shown with only its heading:
   questions, answers, counters and moving decorations are
   hidden, so the child looks only at the picture.

   What is hidden is written in OnlineClass.css. The switch only
   puts data-online-class="on" on <html>, so it works on every
   page. To hide something more, add its class there.
   Remembered on this device until it is switched off.

   On a laptop or tablet the right side of the screen is kept
   empty for the teacher's video – see OnlineClassRoom.jsx.
========================================================= */

const KEY = "online-class";

const readSaved = () => {
  try {
    return window.localStorage.getItem(KEY) === "on";
  } catch (error) {
    return false;
  }
};

function apply(on) {
  if (on) document.documentElement.setAttribute("data-online-class", "on");
  else document.documentElement.removeAttribute("data-online-class");
}

let current = readSaved();
const listeners = new Set();

const change = (on) => {
  current = on;
  apply(on);
  listeners.forEach((listener) => listener());
};

// as soon as the app opens, on whatever page
apply(current);

// switched in another window of the app: the app beside the
// teacher's video tells it to the page around it in this way
window.addEventListener("storage", (event) => {
  if (event.key === KEY || event.key === null) change(readSaved());
});

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useOnlineClass = () => useSyncExternalStore(subscribe, () => current);

export default function OnlineClassSwitch() {
  const on = useOnlineClass();

  const toggle = () => {
    const next = !on;
    try {
      window.localStorage.setItem(KEY, next ? "on" : "off");
    } catch (error) {
      // it still works until the app is closed
    }
    change(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className={`oc-switch ${on ? "oc-on" : ""}`}
      onClick={toggle}
    >
      <svg className="oc-icon" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="4.5" width="18" height="12" rx="2" />
        <path d="M8.5 20h7M12 16.5V20" />
        <circle cx="12" cy="9" r="1.8" />
        <path d="M8.6 14c.5-1.7 1.8-2.6 3.4-2.6s2.9.9 3.4 2.6" />
      </svg>
      <span className="oc-words">
        <b>Online class</b>
        <small>{on ? "On: only pictures, space for the teacher" : "Off"}</small>
      </span>
      <span className="oc-track" aria-hidden="true">
        <i />
      </span>
    </button>
  );
}