import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./SpeechTherapy.css"; // st-pointer-picker styles
import "./AppPointer.css"; // the button on every page

/* =========================================================
   COLOURED MOUSE POINTER (like in a presentation)
   <AppPointer /> is in App.js, so the pointer is used on EVERY
   page: login, new app, old version, pop-ups and full screen.
   It also shows a small colour button at the edge of every page
   (also in full screen): press it to choose another colour, drag
   it up, down or to the other side when it is in the way.
   <PointerPicker /> is the row of colours on the Home page and in
   Speech Therapy. One colour for the whole app, remembered.
   "light" colours are easy to see on dark pages.
========================================================= */

const POINTER_COLOURS = [
  { id: "red", label: "Red", colour: "#d50000" },
  { id: "crimson", label: "Crimson", colour: "#a5001e" },
  { id: "maroon", label: "Maroon", colour: "#7a0019" },
  { id: "magenta", label: "Dark pink", colour: "#a0005a" },
  { id: "orange", label: "Dark orange", colour: "#c43e00" },
  { id: "brown", label: "Brown", colour: "#5d3317" },
  { id: "olive", label: "Olive", colour: "#4f5d00" },
  { id: "green", label: "Dark green", colour: "#006b2d" },
  { id: "teal", label: "Teal", colour: "#00605e" },
  { id: "blue", label: "Dark blue", colour: "#0d2fa8" },
  { id: "navy", label: "Navy", colour: "#0a1a5c" },
  { id: "indigo", label: "Indigo", colour: "#2e1a87" },
  { id: "purple", label: "Purple", colour: "#5b0fa3" },
  { id: "grey", label: "Dark grey", colour: "#3a3a3a" },
  { id: "black", label: "Black", colour: "#111111" },
  { id: "white", label: "White", colour: "#ffffff", light: true },
  { id: "yellow", label: "Yellow", colour: "#ffe600", light: true },
  { id: "sky", label: "Sky blue", colour: "#4fd8ff", light: true },
  { id: "lime", label: "Light green", colour: "#7dff5a", light: true },
  { id: "pink", label: "Light pink", colour: "#ff8fd0", light: true },
];

const POINTER_KEY = "picture-description-pointer";
const POINTER_CHANGED = "app-pointer-changed";
const PLACE_KEY = "app-pointer-button-place";

function laserCursor({ colour, light }) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>` +
    `<defs><radialGradient id='g'>` +
    `<stop offset='0' stop-color='#ffffff'/>` +
    `<stop offset='0.18' stop-color='${colour}'/>` +
    `<stop offset='0.45' stop-color='${colour}'/>` +
    `<stop offset='0.7' stop-color='${colour}' stop-opacity='0.35'/>` +
    `<stop offset='1' stop-color='${colour}' stop-opacity='0'/>` +
    `</radialGradient></defs><circle cx='16' cy='16' r='15' fill='url(#g)'/>` +
    // a thin dark ring, so a light colour does not get lost on a light page
    (light ? `<circle cx='16' cy='16' r='7.6' fill='none' stroke='#1a1a1a' stroke-opacity='0.7' stroke-width='1.2'/>` : "") +
    `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16, crosshair`;
}

function savedPointer() {
  try {
    const id = window.localStorage.getItem(POINTER_KEY);
    return POINTER_COLOURS.some((item) => item.id === id) ? id : "red";
  } catch (error) {
    return "red";
  }
}

function choosePointer(id) {
  try {
    window.localStorage.setItem(POINTER_KEY, id);
  } catch (error) {
    // the choice just won't be remembered
  }
  window.dispatchEvent(new CustomEvent(POINTER_CHANGED, { detail: id }));
}

function usePointer() {
  const [pointer, setPointer] = useState(savedPointer);

  useEffect(() => {
    const onChange = (event) => setPointer(event.detail);
    window.addEventListener(POINTER_CHANGED, onChange);
    return () => window.removeEventListener(POINTER_CHANGED, onChange);
  }, []);

  return pointer;
}

export function PointerPicker() {
  const value = usePointer();
  return (
    <div className="st-pointer-picker" role="radiogroup" aria-label="Pointer colour">
      <span>Pointer:</span>
      {POINTER_COLOURS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="radio"
          aria-checked={value === item.id}
          aria-label={item.label}
          title={item.label}
          className={`st-pointer-swatch ${value === item.id ? "st-pointer-active" : ""}`}
          style={{ "--swatch": item.colour }}
          onClick={() => choosePointer(item.id)}
        />
      ))}
    </div>
  );
}

/* ---------- the button on every page ---------- */

function savedPlace() {
  try {
    const place = JSON.parse(window.localStorage.getItem(PLACE_KEY) || "null");
    if (place && place.top >= 0 && place.top <= 1) return { side: place.side === "right" ? "right" : "left", top: place.top };
  } catch (error) {
    // use the usual place
  }
  return { side: "left", top: 0.62 };
}

// in full screen only things inside the full screen part can be seen
function useHome() {
  const find = () => document.fullscreenElement || document.webkitFullscreenElement || document.body;
  const [home, setHome] = useState(find);

  useEffect(() => {
    const update = () => setHome(find());
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("webkitfullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("webkitfullscreenchange", update);
    };
  }, []);

  if (home === document.documentElement) return document.body;
  return /^(VIDEO|IFRAME|IMG)$/.test(home.tagName) ? null : home;
}

function PointerButton({ pointer }) {
  const home = useHome();
  const boxRef = useRef(null);
  const dragRef = useRef(null); // where the drag began
  const movedRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState(savedPlace);

  useEffect(() => {
    if (!open) return undefined;
    const onPress = (event) => {
      if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPress, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!home) return null;

  const onDown = (event) => {
    if (event.button) return;
    dragRef.current = { x: event.clientX, y: event.clientY };
    movedRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onMove = (event) => {
    const from = dragRef.current;
    if (!from) return;
    if (!movedRef.current && Math.hypot(event.clientX - from.x, event.clientY - from.y) < 7) return;
    movedRef.current = true;
    setOpen(false);
    setPlace({
      side: event.clientX > window.innerWidth / 2 ? "right" : "left",
      top: Math.min(0.94, Math.max(0.06, event.clientY / window.innerHeight)),
    });
  };

  const onUp = () => {
    dragRef.current = null;
    if (!movedRef.current) return;
    try {
      window.localStorage.setItem(PLACE_KEY, JSON.stringify(place));
    } catch (error) {
      // the place just won't be remembered
    }
  };

  const current = POINTER_COLOURS.find((item) => item.id === pointer);
  const groups = [
    { name: "For light pages", items: POINTER_COLOURS.filter((item) => !item.light) },
    { name: "For dark pages", items: POINTER_COLOURS.filter((item) => item.light) },
  ];

  return createPortal(
    <div
      ref={boxRef}
      className={`ap-box ap-${place.side} ${place.top > 0.5 ? "ap-low" : ""}`}
      style={{ top: `${place.top * 100}%` }}
      // the page keeps its keyboard (arrows, space) after a click here
      onMouseDown={(event) => event.preventDefault()}
    >
      <button
        type="button"
        className="ap-tab"
        aria-label={`Mouse colour: ${current.label}. Change it`}
        aria-expanded={open}
        title="Mouse colour (drag to move)"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onClick={() => {
          if (!movedRef.current) setOpen(!open);
          movedRef.current = false;
        }}
      >
        <i style={{ background: current.colour }} />
      </button>

      {open && (
        <div className="ap-panel" role="radiogroup" aria-label="Mouse colour">
          {groups.map((group) => (
            <div key={group.name}>
              <span className="ap-name">{group.name}</span>
              <div className={group.name === "For dark pages" ? "ap-colours ap-dark" : "ap-colours"}>
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={item.id === pointer}
                    aria-label={item.label}
                    title={item.label}
                    className={item.id === pointer ? "ap-colour ap-chosen" : "ap-colour"}
                    onClick={() => choosePointer(item.id)}
                  >
                    <i style={{ background: item.colour }} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>,
    home
  );
}

// "!important" so it wins over the hand / arrow cursors set on buttons and cards
export default function AppPointer() {
  const pointer = usePointer();
  const chosen = POINTER_COLOURS.find((item) => item.id === pointer);

  return (
    <>
      <style>{`*, *::before, *::after { cursor: ${laserCursor(chosen)} !important; }`}</style>
      <PointerButton pointer={pointer} />
    </>
  );
}