import React, { useEffect, useRef, useState } from "react";
import "./ClockPlay.css";
import "./ClockCompact.css";
import { useClockStyle, HOUSE_COLOURS, HOUSE_ACTIVE, HOUSE_TEXT, HandTips } from "./HourHouses";

const CENTER = 150;
// a little space round the clock for the red minute numbers
const EDGE = 20;
const VIEW = 300 + EDGE * 2;
const MINUTE_LABEL_RADIUS = 158;

function getPoint(angle, radius) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
}

// one coloured "house" for each hour: the space from that
// number up to the next one. While the hour hand is in the 9 hour part,
// the hour is 9 – even when the hand is close to 10.
// soft pastel for every house, a little deeper for the one in use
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
        return (
          <path
            key={hour}
            d={wedgePath(start, start + 30, 135)}
            fill={HOUSE_COLOURS[index]}
            className="clock-house"
          />
        );
      })}
      {Array.from({ length: 12 }, (_, index) => {
        const end = getPoint(index * 30, 135);
        return <line key={index} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} className="clock-house-line" />;
      })}
      {/* only the hour the hour hand is in gets its label, the same way
          only the current minute is shown for the minute hand */}
      {Array.from({ length: 12 }, (_, index) => {
        const hour = index + 1;
        if (hour !== activeHour) return null;
        const label = getPoint((hour % 12) * 30 + 15, 79);
        return (
          <g
            key={hour}
            className="clock-house-label clock-house-label-active clock-house-label-appear"
            style={{ fill: HOUSE_TEXT[index] }}
          >
            <text x={label.x} y={label.y - 7} className="clock-house-number" textAnchor="middle" dominantBaseline="central">
              {hour}
            </text>
            <text x={label.x} y={label.y + 8} className="clock-house-word" textAnchor="middle" dominantBaseline="central">
              hour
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
  const scaleX = VIEW / rect.width;
  const scaleY = VIEW / rect.height;
  const x = (event.clientX - rect.left) * scaleX - EDGE - CENTER;
  const y = (event.clientY - rect.top) * scaleY - EDGE - CENTER;
  return (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360;
}

function AnalogClock({ time, onTimeChange, houses = false }) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);

  const hourAngle = (time.hour % 12) * 30 + time.minute * 0.5;
  const minuteAngle = time.minute * 6;
  const hourEnd = getPoint(hourAngle, houses ? 50 : 70);
  const minuteEnd = getPoint(minuteAngle, 102);

  // red minute numbers outside the clock:
  // the current minute always follows the minute hand. Only when the
  // hand stops (rests for 1 second) do the minute before and after
  // appear beside it, stay a moment, then slowly fade away.
  const [neighbours, setNeighbours] = useState("hidden"); // hidden | moving | shown | fading
  const firstMinute = useRef(true);

  useEffect(() => {
    if (firstMinute.current) {
      firstMinute.current = false;
      return undefined;
    }
    setNeighbours("moving");
    let fadeTimer = null;
    const showTimer = setTimeout(() => {
      setNeighbours("shown");
      fadeTimer = setTimeout(() => setNeighbours("fading"), 1200);
    }, 1000);
    return () => {
      clearTimeout(showTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [time.minute]);

  const minuteLabel = getPoint(minuteAngle, MINUTE_LABEL_RADIUS);
  const previousMinute = (time.minute + 59) % 60;
  const nextMinute = (time.minute + 1) % 60;
  // spread a little wider than one minute so the numbers don't touch
  const previousLabel = getPoint(minuteAngle - 8.5, MINUTE_LABEL_RADIUS);
  const nextLabel = getPoint(minuteAngle + 8.5, MINUTE_LABEL_RADIUS);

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
      viewBox={`${-EDGE} ${-EDGE} ${VIEW} ${VIEW}`}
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
      {houses && (
        <HandTips hourAngle={hourAngle} hourTip={hourEnd} minuteAngle={minuteAngle} minuteTip={minuteEnd} />
      )}
      <circle cx="150" cy="150" r="7" className="clock-play-center-pin" />

      <g
        key={`${time.minute}-${neighbours === "moving" ? "moving" : "rest"}`}
        className={`clock-play-minute-neighbours clock-play-neighbours-${neighbours}`}
        aria-hidden="true"
      >
        {[
          { value: previousMinute, at: previousLabel },
          { value: nextMinute, at: nextLabel },
        ].map((side) => (
          <g
            key={side.value}
            className="clock-play-minute-side-wrap"
            style={{
              "--from-x": `${(minuteLabel.x - side.at.x).toFixed(2)}px`,
              "--from-y": `${(minuteLabel.y - side.at.y).toFixed(2)}px`,
            }}
          >
            <text x={side.at.x} y={side.at.y} className="clock-play-minute-side" textAnchor="middle" dominantBaseline="central">
              {String(side.value).padStart(2, "0")}
            </text>
          </g>
        ))}
      </g>

      <g
        className="clock-play-minute-follow"
        style={{ transform: `translate(${minuteLabel.x}px, ${minuteLabel.y}px)` }}
      >
        <text key={time.minute} x="0" y="0" className="clock-play-minute-now" textAnchor="middle" dominantBaseline="central">
          {String(time.minute).padStart(2, "0")}
        </text>
      </g>
    </svg>
  );
}

const LEVELS = [
  { value: "normal", label: "Level 1 – Normal Clock" },
  { value: "houses", label: "Level 2 – Hour Houses" },
];

export default function ClockPlay({ onBack }) {
  const [clockStyle, setClockStyle] = useClockStyle();
  const level = clockStyle === "houses" ? "houses" : "normal";
  const setLevel = setClockStyle;
  const [time, setTime] = useState({ hour: 12, minute: 5 });
  const houses = level === "houses";

  // full screen: uses the browser's real full screen when it can,
  // otherwise the page just covers the whole window
  const pageRef = useRef(null);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const sync = () => {
      const element = document.fullscreenElement || document.webkitFullscreenElement;
      if (!element) setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const openFull = () => {
    setFull(true);
    const element = pageRef.current;
    const request = element && (element.requestFullscreen || element.webkitRequestFullscreen);
    if (request) {
      try {
        const result = request.call(element);
        if (result && result.catch) result.catch(() => {});
      } catch (error) {
        // the page still covers the window
      }
    }
  };

  const closeFull = () => {
    setFull(false);
    const element = document.fullscreenElement || document.webkitFullscreenElement;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (element && exit) {
      try {
        const result = exit.call(document);
        if (result && result.catch) result.catch(() => {});
      } catch (error) {
        // nothing more to do
      }
    }
  };

  return (
    <div ref={pageRef} className={full ? "clock-play-page clock-play-full" : "clock-play-page"}>
      {onBack && !full && (
        <button type="button" className="clock-play-back-button" onClick={onBack}>
          ← BACK
        </button>
      )}

      {/* full screen shows only this button and the two clocks */}
      {full && (
        <button type="button" className="clock-play-exit-button" onClick={closeFull}>
          ✕ Exit full screen
        </button>
      )}

      {!full && (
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
        <button type="button" className="clock-play-full-button" onClick={openFull}>
          ⛶ Full screen
        </button>
        <p>
          {houses
            ? "Every hour has its own colour. The part where the small hour hand is lights up and tells you the hour."
            : "Move either hand on the analogue clock and watch the digital time change."}
        </p>
      </header>
      )}

      <main className="clock-play-layout">
        <section className="clock-play-panel clock-play-analog-panel">
          <h2>Analogue Clock</h2>
          <div className={`clock-play-face-wrap ${houses ? "clock-play-face-houses" : ""}`}>
            <AnalogClock time={time} onTimeChange={setTime} houses={houses} />
          </div>
          {houses && !full && (
            <p className="clock-house-explain" aria-live="polite">
              The hour hand is in the{" "}
              <b style={{ background: HOUSE_ACTIVE[time.hour - 1] }}>{time.hour} hour</b> part, so the hour is{" "}
              <b className="clock-house-hour" style={{ background: HOUSE_ACTIVE[time.hour - 1] }}>{time.hour}</b>.
            </p>
          )}
          <p className="clock-play-hint">Drag the hour hand or minute hand to change the time.</p>
        </section>

        <section className="clock-play-panel clock-play-digital-panel" aria-live="polite">
          <h2>Digital Clock</h2>
          <div className="clock-play-digital-shell">
            <div className="clock-play-digital-screen">
              <span className="clock-play-digital-time">
                <span
                  className="clock-play-digital-hour"
                  style={
                    houses
                      ? {
                          color: HOUSE_ACTIVE[time.hour - 1],
                          textShadow: `0 0 8px ${HOUSE_ACTIVE[time.hour - 1]}, 0 0 20px ${HOUSE_ACTIVE[time.hour - 1]}66`,
                        }
                      : undefined
                  }
                >
                  {String(time.hour).padStart(2, "0")}
                </span>
                :
                <span className="clock-play-digital-minute">{String(time.minute).padStart(2, "0")}</span>
              </span>
              <span className="clock-play-digital-label">HOUR : MINUTE</span>
            </div>
            <div className="clock-play-digital-indicator">
              <span /> POWER
            </div>
          </div>
          {/* which colour is which hand, under the digital clock */}
          <div className="clock-play-hand-legend clock-play-hand-legend-digital">
            <span><i className="clock-play-legend-hour" /> Hour hand</span>
            <span><i className="clock-play-legend-minute" /> Minute hand</span>
          </div>
          <p className="clock-play-digital-caption">The digital clock updates automatically with the analogue clock.</p>
        </section>
      </main>
    </div>
  );
}