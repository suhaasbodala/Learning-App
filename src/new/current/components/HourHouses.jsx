import { useState } from "react";
import "./HourHouses.css";

/* =====================================================
   HOUR HOUSES
   The clock face is split into 12 pastel parts. Each part is one
   hour's "house": the space from that number up to the next one.
   While the hour hand is in the "9 hour" part, the hour is 9 –
   even when the hand is close to 10.

   Used by every clock level, its quiz, its printed worksheet and
   Play with Clock. The chosen clock style is remembered.
   All clocks use a 300 × 300 picture with the centre at 150, 150.
===================================================== */

// Neighbouring hours always get clearly different pastels
// (pink, mint, yellow, lavender, peach, sky …) so each hour's
// house is easy to tell apart. Index 0 = 1 hour … 11 = 12 hour.
export const HOUSE_COLOURS = [
  "#ffd6de", // 1  pink
  "#ccf2e0", // 2  mint
  "#fff0b3", // 3  yellow
  "#e3d9fb", // 4  lavender
  "#ffdcc4", // 5  peach
  "#cde9fb", // 6  sky blue
  "#e6f5c4", // 7  lime
  "#f9d2ef", // 8  rose
  "#c9efec", // 9  teal
  "#ffe7b8", // 10 apricot
  "#d6dcfb", // 11 periwinkle
  "#d7f5cf", // 12 green
];

// each hour's own bright colour, for the digital clock's hour
// and the coloured bubbles in sentences
export const HOUSE_ACTIVE = [
  "#ec4899", // 1  pink
  "#10b981", // 2  emerald
  "#f59e0b", // 3  amber
  "#8b5cf6", // 4  violet
  "#f97316", // 5  orange
  "#0ea5e9", // 6  sky blue
  "#65a30d", // 7  lime
  "#d946ef", // 8  fuchsia
  "#0d9488", // 9  teal
  "#eab308", // 10 gold
  "#6366f1", // 11 indigo
  "#16a34a", // 12 green
];

// the same colours a shade deeper, for the "9 hour" writing on the
// pastel parts (easy to read on the light background)
export const HOUSE_TEXT = [
  "#db2777", // 1  pink
  "#047857", // 2  emerald
  "#c2410c", // 3  amber
  "#6d28d9", // 4  violet
  "#ea580c", // 5  orange
  "#0369a1", // 6  sky blue
  "#4d7c0f", // 7  lime
  "#a21caf", // 8  fuchsia
  "#0f766e", // 9  teal
  "#a16207", // 10 gold
  "#4338ca", // 11 indigo
  "#15803d", // 12 green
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
            fill={HOUSE_COLOURS[index]}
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
          <g key={hour} className={active ? "hh-label hh-label-active" : "hh-label"} style={{ fill: HOUSE_TEXT[index] }}>
            <text x={at.x} y={at.y - 7} className="hh-number" textAnchor="middle" dominantBaseline="central">
              {hour}
            </text>
            <text x={at.x} y={at.y + 8} className="hh-word" textAnchor="middle" dominantBaseline="central">
              hour
            </text>
          </g>
        );
      })}
      <circle cx={CENTER} cy={CENTER} r="18" className="hh-hub" />
    </g>
  );
}

/* ---------- symbols at the hand tips: rocket = hour, star = minute ----------
   Drawn as real SVG shapes (not emoji) so they show on every
   laptop, tablet and printer, whatever fonts are installed. */

const f = (n) => Number(n).toFixed(2);

// rocket drawn pointing straight up, nose at y = -30
const ROCKET =
  '<path d="M-3.5 1 Q0 11 3.5 1 Z" fill="#ff9f1c"/>' +
  '<path d="M-5.5 -6 L-11 4 L-5.5 0 Z" fill="#e63946"/>' +
  '<path d="M5.5 -6 L11 4 L5.5 0 Z" fill="#e63946"/>' +
  '<path d="M-5.5 1 L-5.5 -16 Q-5.5 -25 0 -30 Q5.5 -25 5.5 -16 L5.5 1 Z" fill="#f8fafc" stroke="#243b5b" stroke-width="1.4"/>' +
  '<path d="M-4.6 -19 Q-4 -25.5 0 -29 Q4 -25.5 4.6 -19 Z" fill="#e63946"/>' +
  '<circle cx="0" cy="-10" r="3.2" fill="#4cc9f0" stroke="#243b5b" stroke-width="1.2"/>';

const starPoints = (outer, inner) =>
  Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * 36 * Math.PI) / 180;
    return `${f(Math.sin(a) * r)},${f(-Math.cos(a) * r)}`;
  }).join(" ");

function tipsMarkup(hourAngle, hourTip, minuteAngle, minuteTip) {
  // rocket rides on the end of the hour hand, nose just past the tip
  const rocket =
    `<g transform="translate(${f(hourTip.x)} ${f(hourTip.y)}) rotate(${f(hourAngle)}) translate(0 24)">` +
    ROCKET +
    "</g>";
  // star sits right on the end of the minute hand
  const star =
    `<g transform="translate(${f(minuteTip.x)} ${f(minuteTip.y)}) rotate(${f(minuteAngle)})">` +
    `<polygon points="${starPoints(11, 4.6)}" fill="#ffd23f" stroke="#e08e00" stroke-width="1.4" stroke-linejoin="round"/>` +
    "</g>";
  return rocket + star;
}

export function HandTips({ hourAngle, hourTip, minuteAngle, minuteTip }) {
  return (
    <g
      className="hh-tips"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: tipsMarkup(hourAngle, hourTip, minuteAngle, minuteTip) }}
    />
  );
}

export function handTipsSvg(hourAngle, hourTip, minuteAngle, minuteTip) {
  return tipsMarkup(hourAngle, hourTip, minuteAngle, minuteTip);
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
      `<text x="${at.x.toFixed(2)}" y="${(at.y - 7).toFixed(2)}" text-anchor="middle" dominant-baseline="central" fill="${HOUSE_TEXT[index]}" font-size="13" font-weight="bold" font-family="Arial, sans-serif">${hour}</text>` +
        `<text x="${at.x.toFixed(2)}" y="${(at.y + 8).toFixed(2)}" text-anchor="middle" dominant-baseline="central" fill="${HOUSE_TEXT[index]}" font-size="10" font-weight="bold" font-family="Arial, sans-serif">hour</text>`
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
  { value: "houses", label: "Hour Houses" },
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