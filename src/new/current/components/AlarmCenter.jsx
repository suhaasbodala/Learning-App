import React, { useEffect, useRef, useState } from "react";
import {
  ALARMS_CHANGED,
  PERIOD,
  loadSavedAlarms,
  periodOf,
  saveAlarms,
  shownHour,
  toHour24,
  two,
} from "./PlannerAlarm";
import { createSongPlayer, quietOthers } from "./songSound";
import "./PlannerAlarm.css";

/* =====================================================
   ALARM CENTER
   Lives in NewApp, so alarms set in Planner → Alarm ring on
   ANY page of the app (Maths, Telugu, the old version …).
   Checks the time every second and shows the ringing pop-up with
   "5 more minutes" and "Stop". It plays the song of the alarm
   (alarm.sound); without a song, or when the song cannot be
   played, it beeps.
===================================================== */

function useBeeper() {
  const contextRef = useRef(null);
  const timerRef = useRef(null);

  const unlock = () => {
    try {
      if (!contextRef.current) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (Context) contextRef.current = new Context();
      }
      if (contextRef.current && contextRef.current.state === "suspended") contextRef.current.resume();
    } catch (error) {
      // no sound available
    }
  };

  const beep = () => {
    const context = contextRef.current;
    if (!context) return;
    [0, 0.22, 0.44].forEach((offset) => {
      const at = context.currentTime + offset;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "square";
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
      osc.connect(gain).connect(context.destination);
      osc.start(at);
      osc.stop(at + 0.2);
    });
  };

  const start = () => {
    unlock();
    if (timerRef.current) return;
    beep();
    timerRef.current = setInterval(beep, 1200);
  };

  const stop = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  return { unlock, start, stop };
}

export default function AlarmCenter() {
  const [ringing, setRinging] = useState(null);
  const alarmsRef = useRef(loadSavedAlarms());
  const lastRung = useRef("");
  const beeper = useRef(null);
  const sound = useBeeper();
  beeper.current = sound;
  const [song] = useState(createSongPlayer);

  const quiet = useRef(null);
  quiet.current = () => {
    beeper.current && beeper.current.stop();
    song.stop();
  };

  const ring = useRef(null);
  ring.current = (alarm) => {
    quietOthers();
    // a page part in full screen would cover the pop-up
    if (document.fullscreenElement && document.fullscreenElement !== document.documentElement) {
      document.exitFullscreen().catch(() => {});
    }
    if (!alarm.sound) beeper.current.start();
    else song.play(alarm.sound, { loop: true, onEnd: () => beeper.current.start() }).then((ok) => !ok && beeper.current.start());
  };

  // keep the list fresh when alarms are added, changed or deleted
  useEffect(() => {
    const reload = () => {
      alarmsRef.current = loadSavedAlarms();
    };
    window.addEventListener(ALARMS_CHANGED, reload);
    window.addEventListener("storage", reload);
    return () => {
      window.removeEventListener(ALARMS_CHANGED, reload);
      window.removeEventListener("storage", reload);
    };
  }, []);

  // browsers allow sound only after the page was touched once
  useEffect(() => {
    const unlock = () => beeper.current && beeper.current.unlock();
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    };
  }, []);

  // check the time every second
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const key = `${now.getHours()}:${now.getMinutes()}`;
      if (lastRung.current === key) return;
      const due = alarmsRef.current.find(
        (alarm) =>
          alarm.on && toHour24(alarm.period, alarm.hour) === now.getHours() && alarm.minute === now.getMinutes()
      );
      if (due) {
        lastRung.current = key;
        setRinging(due);
        ring.current(due);
      }
    }, 1000);
    return () => {
      clearInterval(timer);
      quiet.current();
    };
  }, []);

  if (!ringing) return null;

  const period = PERIOD[ringing.period];

  const finish = (list) => {
    quiet.current();
    if (list) saveAlarms(list);
    setRinging(null);
  };

  const snooze = () => {
    const later = new Date(Date.now() + 5 * 60 * 1000);
    const h24 = later.getHours();
    const extra = {
      id: Date.now(),
      period: periodOf(h24),
      hour: shownHour(h24),
      minute: later.getMinutes(),
      on: true,
      once: true,
      sound: ringing.sound,
    };
    const list = loadSavedAlarms().filter((alarm) => !(ringing.once && alarm.id === ringing.id));
    finish([...list, extra]);
  };

  const stop = () => {
    finish(ringing.once ? loadSavedAlarms().filter((alarm) => alarm.id !== ringing.id) : null);
  };

  return (
    <div className="pa-ring-overlay" role="alertdialog" aria-label="Alarm ringing">
      <div className="pa-ring-card">
        <div className="pa-ring-bell">⏰</div>
        <div className="pa-ring-time">
          {two(ringing.hour)}:{two(ringing.minute)}
        </div>
        <div className="pa-ring-period" style={{ background: period.colour }}>
          {period.icon} {period.name}
        </div>
        {ringing.sound && <div className="pa-ring-song">🎵 {ringing.sound.title}</div>}
        <div className="pa-ring-buttons">
          <button type="button" className="pa-snooze" onClick={snooze}>
            😴 5 more minutes
          </button>
          <button type="button" className="pa-stop" onClick={stop}>
            ✋ Stop
          </button>
        </div>
      </div>
    </div>
  );
}