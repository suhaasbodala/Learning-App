import React, { useRef, useState } from "react";
import "./ClockPlay.css";
import { useClockStyle } from "./HourHouses";

const CENTER = 150;

function getPoint(angle, radius) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
}

// one coloured "house" (illu) for each hour: the space from that
// number up to the next one. While the hour hand is in 9's illu,
// the hour is 9 – even when the hand is close to 10.
// soft pastel for every house, a little deeper for the one in use
const HOUSE_COLOURS = [
  "#ffdede", "#ffe6d1", "#fff2c7", "#e9f6d3", "#d8f3e3", "#d3f0ec",
  "#d8ecfb", "#dde2fb", "#e8defa", "#f4dcf6", "#fcdbe8", "#fde5d8",
];
const HOUSE_ACTIVE = [
  "#ffb8b8", "#ffcda3", "#ffe48f", "#cdeba4", "#aee6c6", "#a6e0d8",
  "#b0d8f6", "#bbc5f6", "#d0bff5", "#e9baee", "#f8b5cf", "#f9c7ac",
];

function wedgePath(fromAngle, toAngle, radius) {
  const a = getPoint(fromAngle, radius);
  const b = getPoint(toAngle, radius);
  return `M ${CENTER} ${CENTER} L ${a.x} ${a.y} A ${radius} ${radius} 0 0 1 ${b.x} ${b.y} Z`;
}

function HourHouses({ activeHour }) {
  return (
    <g className="clock-houses">
      {Array.from({ length: 12 }, (_, index) => {
        const hour = index + 1;
        const start = (hour % 12) * 30;
        const active = hour === activeHour;
        return (
          <path
            key={hour}
            d={wedgePath(start, start + 30, 135)}
            fill={active ? HOUSE_ACTIVE[index] : HOUSE_COLOURS[index]}
            className="clock-house"
          />
        );
      })}
      {Array.from({ length: 12 }, (_, index) => {
        const end = getPoint(index * 30, 135);
        return <line key={index} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} className="clock-house-line" />;
      })}
      {Array.from({ length: 12 }, (_, index) => {
        const hour = index + 1;
        const label = getPoint((hour % 12) * 30 + 15, 79);
        const active = hour === activeHour;
        return (
          <g key={hour} className={active ? "clock-house-label clock-house-label-active" : "clock-house-label"}>
            <text x={label.x} y={label.y - 7} className="clock-house-number" textAnchor="middle" dominantBaseline="central">
              {hour}'s
            </text>
            <text x={label.x} y={label.y + 8} className="clock-house-word" textAnchor="middle" dominantBaseline="central">
              illu
            </text>
          </g>
        );
      })}
      <circle cx={CENTER} cy={CENTER} r="20" className="clock-house-hub" />
    </g>
  );
}

function getAngleFromPointer(event, svg) {
  const rect = svg.getBoundingClientRect();
  const scaleX = 300 / rect.width;
  const scaleY = 300 / rect.height;
  const x = (event.clientX - rect.left) * scaleX - CENTER;
  const y = (event.clientY - rect.top) * scaleY - CENTER;
  return (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360;
}

function AnalogClock({ time, onTimeChange, houses = false }) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);

  const hourAngle = (time.hour % 12) * 30 + time.minute * 0.5;
  const minuteAngle = time.minute * 6;
  const hourEnd = getPoint(hourAngle, houses ? 50 : 70);
  const minuteEnd = getPoint(minuteAngle, 102);

  const startDragging = (event, hand) => {
    event.preventDefault();
    event.stopPropagation();
    const svg = svgRef.current;
    if (!svg) return;

    svg.setPointerCapture(event.pointerId);
    const angle = getAngleFromPointer(event, svg);
    dragRef.current = {
      hand,
      lastAngle: angle,
      totalMinutes: (time.hour % 12) * 60 + time.minute,
      minuteFraction: 0,
    };
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    const svg = svgRef.current;
    if (!drag || !svg) return;

    const currentAngle = getAngleFromPointer(event, svg);

    if (drag.hand === "hour") {
      const nearestHour = Math.round(currentAngle / 30) % 12;
      const hour = nearestHour === 0 ? 12 : nearestHour;
      onTimeChange({ ...time, hour });
      return;
    }

    let difference = currentAngle - drag.lastAngle;
    if (difference > 180) difference -= 360;
    if (difference < -180) difference += 360;
    drag.lastAngle = currentAngle;
    drag.minuteFraction += difference / 6;

    const minuteChange = Math.trunc(drag.minuteFraction);
    if (minuteChange !== 0) {
      drag.totalMinutes += minuteChange;
      drag.minuteFraction -= minuteChange;
      const normalized = ((drag.totalMinutes % 720) + 720) % 720;
      const hourIndex = Math.floor(normalized / 60);
      onTimeChange({
        hour: hourIndex === 0 ? 12 : hourIndex,
        minute: normalized % 60,
      });
    }
  };

  const stopDragging = (event) => {
    dragRef.current = null;
    const svg = svgRef.current;
    if (svg && svg.hasPointerCapture(event.pointerId)) {
      svg.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <svg
      ref={svgRef}
      className="clock-play-analog-face"
      viewBox="0 0 300 300"
      role="img"
      aria-label="Interactive analogue clock. Drag either hand to change the time."
      onPointerMove={handlePointerMove}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
    >
      <circle cx="150" cy="150" r="143" className="clock-play-outer-ring" />
      <circle cx="150" cy="150" r="135" className="clock-play-inner-face" />
      {houses && <HourHouses activeHour={time.hour} />}

      {Array.from({ length: 60 }, (_, index) => {
        const major = index % 5 === 0;
        const start = getPoint(index * 6, major ? (houses ? 119 : 115) : 123);
        const end = getPoint(index * 6, 129);
        return (
          <line
            key={index}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            className={major ? "clock-play-major-tick" : "clock-play-minor-tick"}
          />
        );
      })}

      {Array.from({ length: 12 }, (_, index) => {
        const number = index + 1;
        const point = getPoint(number * 30, houses ? 105 : 94);
        return (
          <g key={number}>
          <text
            x={point.x}
            y={point.y}
            className="clock-play-number"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {number}
          </text>
          </g>
        );
      })}

      <line
        x1="150" y1="150" x2={hourEnd.x} y2={hourEnd.y}
        className="clock-play-hour-hand"
        onPointerDown={(event) => startDragging(event, "hour")}
      />
      <line
        x1="150" y1="150" x2={minuteEnd.x} y2={minuteEnd.y}
        className="clock-play-minute-hand"
        onPointerDown={(event) => startDragging(event, "minute")}
      />
      <circle
        cx={hourEnd.x} cy={hourEnd.y} r="18"
        className="clock-play-hour-touch"
        onPointerDown={(event) => startDragging(event, "hour")}
      />
      <circle
        cx={minuteEnd.x} cy={minuteEnd.y} r="18"
        className="clock-play-minute-touch"
        onPointerDown={(event) => startDragging(event, "minute")}
      />
      <circle cx="150" cy="150" r="7" className="clock-play-center-pin" />
    </svg>
  );
}

function formatDigitalTime({ hour, minute }) {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

const LEVELS = [
  { value: "normal", label: "Level 1 – Normal Clock" },
  { value: "houses", label: "Level 2 – Hour Houses (illu)" },
];

export default function ClockPlay({ onBack }) {
  const [clockStyle, setClockStyle] = useClockStyle();
  const level = clockStyle === "houses" ? "houses" : "normal";
  const setLevel = setClockStyle;
  const [time, setTime] = useState({ hour: 12, minute: 5 });
  const houses = level === "houses";

  return (
    <div className="clock-play-page">
      {onBack && (
        <button type="button" className="clock-play-back-button" onClick={onBack}>
          ← BACK
        </button>
      )}

      <header className="clock-play-header">
        <p className="clock-play-eyebrow">LEARN AND EXPLORE</p>
        <h1>{houses ? "Play with Clock: Hour Houses" : "Play with Clock"}</h1>
        <label className="clock-play-level">
          <span>Choose level</span>
          <select value={level} onChange={(event) => setLevel(event.target.value)}>
            {LEVELS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <p>
          {houses
            ? "Every hour has its own coloured house (illu). The house where the small hour hand is tells you the hour."
            : "Move either hand on the analogue clock and watch the digital time change."}
        </p>
      </header>

      <main className="clock-play-layout">
        <section className="clock-play-panel clock-play-analog-panel">
          <h2>Analogue Clock</h2>
          <div className={`clock-play-face-wrap ${houses ? "clock-play-face-houses" : ""}`}>
            <AnalogClock time={time} onTimeChange={setTime} houses={houses} />
          </div>
          {houses && (
            <p className="clock-house-explain" aria-live="polite">
              The hour hand is in{" "}
              <b style={{ background: HOUSE_ACTIVE[time.hour - 1] }}>{time.hour}'s illu</b>, so the hour is{" "}
              <b className="clock-house-hour">{time.hour}</b>.
            </p>
          )}
          <div className="clock-play-hand-legend">
            <span><i className="clock-play-legend-hour" /> Hour hand</span>
            <span><i className="clock-play-legend-minute" /> Minute hand</span>
          </div>
          <p className="clock-play-hint">Drag the hour hand or minute hand to change the time.</p>
        </section>

        <section className="clock-play-panel clock-play-digital-panel" aria-live="polite">
          <h2>Digital Clock</h2>
          <div className="clock-play-digital-shell">
            <div className="clock-play-digital-screen">
              <span className="clock-play-digital-time">{formatDigitalTime(time)}</span>
              <span className="clock-play-digital-label">HOUR : MINUTE</span>
            </div>
            <div className="clock-play-digital-indicator">
              <span /> POWER
            </div>
          </div>
          <p className="clock-play-digital-caption">The digital clock updates automatically with the analogue clock.</p>
        </section>
      </main>
    </div>
  );
}