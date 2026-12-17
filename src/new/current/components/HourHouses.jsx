import { useState } from "react";
import "./HourHouses.css";

/* =====================================================
   HOUR HOUSES (illu)
   The clock face is split into 12 pastel parts. Each part is one
   hour's "house": the space from that number up to the next one.
   While the hour hand is in 9's illu, the hour is 9 – even when
   the hand is close to 10.

   Used by every clock level, its quiz, its printed worksheet and
   Play with Clock. The chosen clock style is remembered.
   All clocks use a 300 × 300 picture with the centre at 150, 150.
===================================================== */

export const HOUSE_COLOURS = [
  "#ffdede", "#ffe6d1", "#fff2c7", "#e9f6d3", "#d8f3e3", "#d3f0ec",
  "#d8ecfb", "#dde2fb", "#e8defa", "#f4dcf6", "#fcdbe8", "#fde5d8",
];

export const HOUSE_ACTIVE = [
  "#ffb8b8", "#ffcda3", "#ffe48f", "#cdeba4", "#aee6c6", "#a6e0d8",
  "#b0d8f6", "#bbc5f6", "#d0bff5", "#e9baee", "#f8b5cf", "#f9c7ac",
];

const CENTER = 150;

// angle 0 = 12 o'clock, going clockwise
const point = (angle, length) => {
  const radians = (angle * Math.PI) / 180;
  return { x: CENTER + length * Math.sin(radians), y: CENTER - length * Math.cos(radians) };
};

const wedge = (from, to, radius) => {
  const a = point(from, radius);
  const b = point(to, radius);
  return `M ${CENTER} ${CENTER} L ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${radius} ${radius} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z`;
};

// sizes for a clock whose face has this radius
export function houseSizes(faceRadius) {
  return {
    labelRadius: Math.round(faceRadius * 0.6),
    numberRadius: Math.round(faceRadius * 0.79),
    hourHand: Math.round(faceRadius * 0.39),
  };
}

/* ---------- inside a React clock ---------- */

export function HourHousesLayer({ radius, activeHour = null }) {
  const { labelRadius } = houseSizes(radius);
  return (
    <g className="hh-layer">
      {Array.from({ length: 12 }, (_, index) => {
        const hour = index + 1;
        const start = (hour % 12) * 30;
        return (
          <path
            key={hour}
            d={wedge(start, start + 30, radius)}
            fill={hour === activeHour ? HOUSE_ACTIVE[index] : HOUSE_COLOURS[index]}
            className="hh-house"
          />
        );
      })}
      {Array.from({ length: 12 }, (_, index) => {
        const end = point(index * 30, radius);
        return <line key={index} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} className="hh-line" />;
      })}
      {Array.from({ length: 12 }, (_, index) => {
        const hour = index + 1;
        const at = point((hour % 12) * 30 + 15, labelRadius);
        const active = hour === activeHour;
        return (
          <g key={hour} className={active ? "hh-label hh-label-active" : "hh-label"}>
            <text x={at.x} y={at.y - 7} className="hh-number" textAnchor="middle" dominantBaseline="central">
              {hour}'s
            </text>
            <text x={at.x} y={at.y + 8} className="hh-word" textAnchor="middle" dominantBaseline="central">
              illu
            </text>
          </g>
        );
      })}
      <circle cx={CENTER} cy={CENTER} r="18" className="hh-hub" />
    </g>
  );
}

/* ---------- for printed worksheets (plain SVG text) ---------- */

export function hourHousesSvg(radius) {
  const { labelRadius } = houseSizes(radius);
  const parts = [];
  for (let index = 0; index < 12; index += 1) {
    const hour = index + 1;
    const start = (hour % 12) * 30;
    parts.push(`<path d="${wedge(start, start + 30, radius)}" fill="${HOUSE_COLOURS[index]}" />`);
  }
  for (let index = 0; index < 12; index += 1) {
    const end = point(index * 30, radius);
    parts.push(`<line x1="150" y1="150" x2="${end.x.toFixed(2)}" y2="${end.y.toFixed(2)}" stroke="#ffffff" stroke-width="2" />`);
  }
  for (let index = 0; index < 12; index += 1) {
    const hour = index + 1;
    const at = point((hour % 12) * 30 + 15, labelRadius);
    parts.push(
      `<text x="${at.x.toFixed(2)}" y="${(at.y - 7).toFixed(2)}" text-anchor="middle" dominant-baseline="central" fill="#4a5a72" font-size="13" font-weight="bold" font-family="Arial, sans-serif">${hour}'s</text>` +
        `<text x="${at.x.toFixed(2)}" y="${(at.y + 8).toFixed(2)}" text-anchor="middle" dominant-baseline="central" fill="#4a5a72" font-size="10" font-weight="bold" font-family="Arial, sans-serif">illu</text>`
    );
  }
  parts.push(`<circle cx="150" cy="150" r="18" fill="#ffffff" stroke="#e3e9f2" stroke-width="1.5" />`);
  return parts.join("");
}

/* ---------- chosen clock style (remembered) ---------- */

const STYLE_KEY = "clock-style";

const savedStyle = () => {
  try {
    return window.localStorage.getItem(STYLE_KEY) === "houses" ? "houses" : "normal";
  } catch (error) {
    return "normal";
  }
};

export function useClockStyle() {
  const [style, setStyle] = useState(savedStyle);
  const change = (value) => {
    setStyle(value);
    try {
      window.localStorage.setItem(STYLE_KEY, value);
    } catch (error) {
      // remembering is optional
    }
  };
  return [style, change];
}

export const CLOCK_STYLES = [
  { value: "normal", label: "Normal Clock" },
  { value: "houses", label: "Hour Houses (illu)" },
];

export function ClockStyleSelect({ value, onChange, label = "Clock" }) {
  return (
    <label className="hh-select">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {CLOCK_STYLES.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}