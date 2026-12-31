import React, { useEffect, useRef, useState } from "react";
import SongButton from "./SongPicker";
import { ALARM_PLAYLIST } from "./playlistStore";
import "./PlannerAlarm.css";

/* =====================================================
   PLANNER → ALARM (digital)
   No AM / PM. The day is split into parts the child knows:
     Morning    6:00 – 11:59
     Afternoon 12:00 –  3:59
     Evening    4:00 –  6:59
     Night      7:00 – 11:59
     Mid Night 12:00 –  5:59
   Alarms are saved on this device. They ring on any page of the
   app (see AlarmCenter.jsx, which NewApp shows everywhere).
   An alarm can play a song of the Bedtime Stories (alarm.sound).
===================================================== */

export const PERIODS = [
  { id: "morning", name: "Morning", icon: "☀️", hours: [6, 7, 8, 9, 10, 11], colour: "#ffb703", glow: "#ffd166" },
  { id: "afternoon", name: "Afternoon", icon: "🌤️", hours: [12, 1, 2, 3], colour: "#fb8500", glow: "#ffb347" },
  { id: "evening", name: "Evening", icon: "🌇", hours: [4, 5, 6], colour: "#e85d75", glow: "#ff9fb2" },
  { id: "night", name: "Night", icon: "🌙", hours: [7, 8, 9, 10, 11], colour: "#5e60ce", glow: "#a5b4fc" },
  { id: "midnight", name: "Mid Night", icon: "🌌", hours: [12, 1, 2, 3, 4, 5], colour: "#3a0ca3", glow: "#d0bfff" },
];

export const PERIOD = Object.fromEntries(PERIODS.map((period) => [period.id, period]));

// 24-hour clock hour (0–23) → our period
export function periodOf(hour24) {
  if (hour24 >= 6 && hour24 < 12) return "morning";
  if (hour24 >= 12 && hour24 < 16) return "afternoon";
  if (hour24 >= 16 && hour24 < 19) return "evening";
  if (hour24 >= 19) return "night";
  return "midnight";
}

// 24-hour clock hour → the hour shown on the clock (1–12)
export const shownHour = (hour24) => (hour24 % 12 === 0 ? 12 : hour24 % 12);

// our period + shown hour → 24-hour clock hour
export function toHour24(periodId, hour) {
  if (periodId === "morning") return hour; // 6–11
  if (periodId === "afternoon") return hour === 12 ? 12 : hour + 12; // 12–15
  if (periodId === "evening") return hour + 12; // 16–18
  if (periodId === "night") return hour + 12; // 19–23
  return hour === 12 ? 0 : hour; // mid night 0–5
}

export const two = (value) => String(value).padStart(2, "0");

const STORAGE_KEY = "planner-alarms";

const loadAlarms = () => {
  try {
    const list = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
};

export const ALARMS_CHANGED = "planner-alarms-changed";

export const loadSavedAlarms = () => loadAlarms();

export const saveAlarms = (list) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    // saving is optional
  }
  window.dispatchEvent(new Event(ALARMS_CHANGED));
};

/* ---------- the alarm page ---------- */

// One number on the screen (hour or minute).
// Change it by: tapping ▲ ▼ (hold to keep going), swiping up / down
// on the number, or the mouse wheel.
export function TimeDigit({ label, value, onStep }) {
  const holdRef = useRef(null);
  const swipeRef = useRef(null);
  const stepRef = useRef(onStep);
  stepRef.current = onStep;

  const stopHold = () => {
    clearTimeout(holdRef.current);
    clearInterval(holdRef.current);
    holdRef.current = null;
  };

  const startHold = (direction) => (event) => {
    event.preventDefault();
    stopHold();
    stepRef.current(direction);
    holdRef.current = setTimeout(() => {
      holdRef.current = setInterval(() => stepRef.current(direction), 110);
    }, 420);
  };

  useEffect(() => stopHold, []);

  const swipeStart = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    swipeRef.current = { y: event.clientY, used: 0 };
  };

  const swipeMove = (event) => {
    const swipe = swipeRef.current;
    if (!swipe) return;
    const steps = Math.trunc((swipe.y - event.clientY) / 26); // finger up = bigger number
    if (steps !== swipe.used) {
      const direction = steps > swipe.used ? 1 : -1;
      for (let i = 0; i < Math.abs(steps - swipe.used); i += 1) stepRef.current(direction);
      swipe.used = steps;
    }
  };

  const swipeEnd = () => {
    swipeRef.current = null;
  };

  const arrowProps = (direction) => ({
    type: "button",
    className: "pa-arrow",
    onPointerDown: startHold(direction),
    onPointerUp: stopHold,
    onPointerLeave: stopHold,
    onPointerCancel: stopHold,
    onContextMenu: (event) => event.preventDefault(),
    onKeyDown: (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        stepRef.current(direction);
      }
    },
  });

  return (
    <div className="pa-digit">
      <button {...arrowProps(1)} aria-label={`${label} up`}>
        ▲
      </button>
      <div
        className="pa-digit-value"
        onPointerDown={swipeStart}
        onPointerMove={swipeMove}
        onPointerUp={swipeEnd}
        onPointerCancel={swipeEnd}
        onWheel={(event) => stepRef.current(event.deltaY < 0 ? 1 : -1)}
        role="spinbutton"
        aria-label={label}
        aria-valuenow={value}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") stepRef.current(1);
          if (event.key === "ArrowDown") stepRef.current(-1);
        }}
      >
        {two(value)}
      </div>
      <button {...arrowProps(-1)} aria-label={`${label} down`}>
        ▼
      </button>
    </div>
  );
}

export default function PlannerAlarm({ onBack }) {
  const [alarms, setAlarms] = useState(loadAlarms);
  const [hour, setHour] = useState(7);
  const [minute, setMinute] = useState(0);
  const [periodId, setPeriodId] = useState("morning");
  const [message, setMessage] = useState("");
  const [sound, setSound] = useState(null); // the song of the new alarm, null = beep

  // the alarm list can change elsewhere (snooze, stop)
  useEffect(() => {
    const reload = () => setAlarms(loadAlarms());
    window.addEventListener(ALARMS_CHANGED, reload);
    return () => window.removeEventListener(ALARMS_CHANGED, reload);
  }, []);

  // which parts of the day this hour can belong to (always two)
  const allowed = PERIODS.filter((item) => item.hours.includes(hour)).map((item) => item.id);

  const changeHour = (direction) => {
    setHour((value) => ((value - 1 + direction + 12) % 12) + 1);
    setMessage("");
  };

  // keep the part of the day valid for the chosen hour
  useEffect(() => {
    const ok = PERIODS.filter((item) => item.hours.includes(hour)).map((item) => item.id);
    if (!ok.includes(periodId)) setPeriodId(ok[0]);
  }, [hour, periodId]);

  const changeMinute = (direction) => {
    setMinute((value) => (value + direction + 60) % 60);
    setMessage("");
  };

  const update = (list) => {
    setAlarms(list);
    saveAlarms(list);
  };

  const addAlarm = () => {
    if (alarms.some((alarm) => alarm.period === periodId && alarm.hour === hour && alarm.minute === minute)) {
      setMessage("This alarm is already set.");
      return;
    }
    const list = [...alarms, { id: Date.now(), period: periodId, hour, minute, on: true, sound }].sort(
      (a, b) => toHour24(a.period, a.hour) * 60 + a.minute - (toHour24(b.period, b.hour) * 60 + b.minute)
    );
    update(list);
    setMessage(`Alarm set for ${two(hour)}:${two(minute)} ${PERIOD[periodId].name} ✅`);
  };

  const period = PERIOD[periodId];

  return (
    <div className="new-page pa-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <h1>Alarm</h1>

      {/* the alarm clock */}
      <div className="pa-clock">
        <div className="pa-bells" aria-hidden="true">
          <span />
          <span />
        </div>

        <div className="pa-body">
          <div className="pa-screen">
            <TimeDigit label="Hour" value={hour} onStep={changeHour} />
            <div className="pa-colon">:</div>
            <TimeDigit label="Minute" value={minute} onStep={changeMinute} />
          </div>

          <div className="pa-periods" role="radiogroup" aria-label="Part of the day">
            {PERIODS.map((item) => {
              const ok = allowed.includes(item.id);
              const on = item.id === periodId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={!ok}
                  className={`pa-period ${on ? "pa-period-on" : ""}`}
                  style={on ? { background: item.colour, borderColor: item.colour } : undefined}
                  onClick={() => {
                    setPeriodId(item.id);
                    setMessage("");
                  }}
                >
                  <span className="pa-period-icon">{item.icon}</span>
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pa-feet" aria-hidden="true">
          <span />
          <span />
        </div>
      </div>

      <p className="pa-swipe-hint">👆 Tap ▲ ▼ or swipe the numbers up and down</p>

      <div className="pa-song">
        <span>Alarm sound</span>
        <SongButton value={sound} onChange={setSound} startWith={ALARM_PLAYLIST} noneText="Usual alarm beep" emptyText="Usual beep" />
      </div>

      <button type="button" className="pa-add" onClick={addAlarm} style={{ background: period.colour }}>
        ⏰ Set Alarm for {two(hour)}:{two(minute)} {period.name}
      </button>
      {message && <p className="pa-message">{message}</p>}

      {/* saved alarms */}
      {alarms.length > 0 && (
        <div className="pa-list">
          {alarms.map((alarm) => {
            const item = PERIOD[alarm.period];
            return (
              <div key={alarm.id} className={`pa-alarm ${alarm.on ? "" : "pa-alarm-off"}`} style={{ borderColor: item.colour }}>
                <span className="pa-alarm-icon">{item.icon}</span>
                <div className="pa-alarm-time">
                  {two(alarm.hour)}:{two(alarm.minute)}
                  <small style={{ color: item.colour }}>{item.name}</small>
                </div>
                <div className="pa-alarm-song">
                  <SongButton
                    value={alarm.sound}
                    onChange={(next) => update(alarms.map((a) => (a.id === alarm.id ? { ...a, sound: next } : a)))}
                    startWith={ALARM_PLAYLIST}
                    noneText="Usual alarm beep"
                    emptyText="Usual beep"
                  />
                </div>
                <button
                  type="button"
                  className={`pa-switch ${alarm.on ? "pa-switch-on" : ""}`}
                  onClick={() => update(alarms.map((a) => (a.id === alarm.id ? { ...a, on: !a.on } : a)))}
                  aria-label={alarm.on ? "Turn alarm off" : "Turn alarm on"}
                >
                  <span />
                </button>
                <button
                  type="button"
                  className="pa-delete"
                  onClick={() => update(alarms.filter((a) => a.id !== alarm.id))}
                  aria-label="Delete alarm"
                >
                  🗑️
                </button>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}