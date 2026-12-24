import React, { useEffect, useState } from "react";
import "./SpeechTherapy.css"; // st-pointer-picker styles

/* =========================================================
   COLOURED MOUSE POINTER (like in a presentation)
   <AppPointer /> is in App.js, so the pointer is used on EVERY
   page: login, new app, old version, pop-ups and full screen.
   <PointerPicker /> chooses the colour (Home page and
   Speech Therapy). One colour for the whole app, remembered.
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
];

const POINTER_KEY = "picture-description-pointer";
const POINTER_CHANGED = "app-pointer-changed";

function laserCursor(colour) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>` +
    `<defs><radialGradient id='g'>` +
    `<stop offset='0' stop-color='#ffffff'/>` +
    `<stop offset='0.18' stop-color='${colour}'/>` +
    `<stop offset='0.45' stop-color='${colour}'/>` +
    `<stop offset='0.7' stop-color='${colour}' stop-opacity='0.35'/>` +
    `<stop offset='1' stop-color='${colour}' stop-opacity='0'/>` +
    `</radialGradient></defs><circle cx='16' cy='16' r='15' fill='url(#g)'/></svg>`;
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

// "!important" so it wins over the hand / arrow cursors set on buttons and cards
export default function AppPointer() {
  const pointer = usePointer();
  const { colour } = POINTER_COLOURS.find((item) => item.id === pointer);

  return <style>{`*, *::before, *::after { cursor: ${laserCursor(colour)} !important; }`}</style>;
}