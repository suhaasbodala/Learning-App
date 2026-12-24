import React, { useEffect, useRef, useState } from "react";
import {
  EVENTS_CHANGED,
  REMIND_STEPS,
  dateKey,
  eventsOn,
  loadEvents,
  loadShown,
  saveShown,
  startOf,
  timeText,
} from "./schedulerStore";
import { Shape } from "./VoiceMessage";
import { loadVoice } from "./voiceStore";
import "./PlannerScheduler.css";

/* =====================================================
   SCHEDULER REMINDERS
   Lives in NewApp, so events from Planner → Scheduler pop up on
   ANY page, three times, with a gentle chime:
     10 minutes before  ·  5 minutes before  ·  at the start
   If the event has a voice message, it is played after the chime.
   When the app is open but in the background (another tab or
   app), a phone / laptop notification is shown too, if allowed.
   A closed app cannot show reminders (that needs the Android app).
===================================================== */

const CATCH_UP_MINUTES = 5; // still show a reminder up to 5 minutes late (tablet asleep etc.)

function useChime() {
  const contextRef = useRef(null);
  const timerRef = useRef(null);
  const countRef = useRef(0);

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

  // a friendly "ding-dong-ding" (not a loud alarm)
  const ding = () => {
    const context = contextRef.current;
    if (!context) return;
    [
      [0, 784],
      [0.22, 988],
      [0.44, 1319],
    ].forEach(([offset, frequency]) => {
      const at = context.currentTime + offset;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "sine";
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
      osc.connect(gain).connect(context.destination);
      osc.start(at);
      osc.stop(at + 0.65);
    });
  };

  const start = () => {
    unlock();
    if (timerRef.current) return;
    countRef.current = 0;
    ding();
    // ring a few times, then stay quiet (the card stays on screen)
    timerRef.current = setInterval(() => {
      countRef.current += 1;
      if (countRef.current >= 6) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        return;
      }
      ding();
    }, 2500);
  };

  const stop = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  return { unlock, start, stop };
}

// a notification outside the app (only when the app is in the background)
async function systemNotice(event) {
  try {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    if (document.visibilityState === "visible") return;
    const left = startOf(event) - (new Date().getHours() * 60 + new Date().getMinutes());
    const body = `${left > 0 ? `Starts in ${left} min` : "Starting now"} · ${timeText(event)}`;
    const options = { body, tag: `event-${event.id}`, renotify: true, icon: `${process.env.PUBLIC_URL || ""}/logo192.png` };
    const registration =
      navigator.serviceWorker && (await navigator.serviceWorker.getRegistration().catch(() => null));
    if (registration) registration.showNotification(`${event.icon} ${event.title}`, options);
    else new Notification(`${event.icon} ${event.title}`, options); // eslint-disable-line no-new
  } catch (error) {
    // notifications are optional
  }
}

/* plays the voice message of the event on screen; ring = a new reminder came */
function useReminderVoice(event, ring, chimeRef) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const id = event && event.voice ? event.id : null;

  const stop = () => {
    if (audioRef.current) audioRef.current.pause();
    setPlaying(false);
  };

  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;
    chimeRef.current && chimeRef.current.stop();
    audio.currentTime = 0;
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  useEffect(() => {
    if (!id) return undefined;
    let url = "";
    let active = true;
    let timer = null;

    loadVoice(id)
      .then((blob) => {
        if (!active || !blob) return;
        url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.onended = () => setPlaying(false);
        audioRef.current = audio;
        // first the "ding-dong-ding", then the voice
        timer = setTimeout(play, 1300);
      })
      .catch(() => {});

    return () => {
      active = false;
      clearTimeout(timer);
      if (audioRef.current) audioRef.current.pause();
      audioRef.current = null;
      if (url) URL.revokeObjectURL(url);
      setPlaying(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, ring]);

  return { has: Boolean(id), playing, play, stop };
}

export default function SchedulerCenter() {
  const [queue, setQueue] = useState([]);
  const [ring, setRing] = useState(0); // goes up with every new reminder
  const [, setTick] = useState(0); // keeps "Starts in … min" up to date
  const eventsRef = useRef(loadEvents());
  const shownRef = useRef(loadShown());
  const chimeRef = useRef(null);
  const chime = useChime();
  chimeRef.current = chime;

  // a tiny helper so phones can show notifications (no offline caching)
  useEffect(() => {
    try {
      if ("serviceWorker" in navigator && window.isSecureContext) {
        navigator.serviceWorker.register(`${process.env.PUBLIC_URL || ""}/notify-sw.js`).catch(() => {});
      }
    } catch (error) {
      // optional
    }
  }, []);

  useEffect(() => {
    const reload = () => {
      eventsRef.current = loadEvents();
    };
    window.addEventListener(EVENTS_CHANGED, reload);
    window.addEventListener("storage", reload);
    return () => {
      window.removeEventListener(EVENTS_CHANGED, reload);
      window.removeEventListener("storage", reload);
    };
  }, []);

  // browsers allow sound only after the page was touched once
  useEffect(() => {
    const unlock = () => chimeRef.current && chimeRef.current.unlock();
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    };
  }, []);

  // check the time every few seconds
  useEffect(() => {
    const check = () => {
      setTick((value) => value + 1);
      const now = new Date();
      const today = dateKey(now);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const due = [];

      eventsOn(eventsRef.current, today).forEach((event) => {
        if (event.done && event.done[today]) return;
        const start = startOf(event);
        REMIND_STEPS.forEach((step, index) => {
          const at = start - step;
          // each reminder is shown until the next one is due (the last one up to 5 minutes late)
          const until = index < REMIND_STEPS.length - 1 ? start - REMIND_STEPS[index + 1] : start + CATCH_UP_MINUTES + 1;
          const key = `${event.id}@${today}@${step}`;
          if (shownRef.current.has(key)) return;
          if (nowMinutes >= at && nowMinutes < until) {
            shownRef.current.add(key);
            if (!due.includes(event)) due.push(event);
          }
        });
      });

      if (due.length) {
        saveShown(shownRef.current);
        // an event already on screen just stays there (its "Starts in …" updates by itself)
        setQueue((list) => [...list, ...due.filter((event) => !list.some((item) => item.id === event.id))]);
        setRing((value) => value + 1);
        chimeRef.current && chimeRef.current.start();
        due.forEach(systemNotice);
      }
    };
    check();
    const timer = setInterval(check, 5000);
    return () => {
      clearInterval(timer);
      chimeRef.current && chimeRef.current.stop();
    };
  }, []);

  const voice = useReminderVoice(queue[0], ring, chimeRef);

  if (!queue.length) return null;
  const event = queue[0];
  const now = new Date();
  const left = startOf(event) - (now.getHours() * 60 + now.getMinutes());
  const when = left > 0 ? `Starts in ${left} min` : "Starting now!";

  const next = () => {
    setQueue((list) => {
      const rest = list.slice(1);
      if (!rest.length) chimeRef.current && chimeRef.current.stop();
      return rest;
    });
  };

  return (
    <div className="scr-overlay" role="alertdialog" aria-label={`Reminder: ${event.title}`}>
      <div className="scr-card" style={{ "--scr-colour": event.colour }}>
        <div className="scr-band">
          <span>
            <span className="scr-bell">🔔</span> Reminder
          </span>
          <button type="button" className="scr-close" onClick={next} aria-label="Close reminder">
            ✕
          </button>
        </div>
        <div className="scr-main">
          <div className="scr-icon">{event.icon}</div>
          <div>
            <p className="scr-title">{event.title}</p>
            <p className="scr-when">{when}</p>
            <p className="scr-range">{timeText(event)}</p>
          </div>
        </div>
        {voice.has && (
          <button type="button" className="scr-voice" onClick={voice.playing ? voice.stop : voice.play}>
            <Shape name={voice.playing ? "stop" : "play"} size={22} />
            {voice.playing ? "Stop voice message" : "Play voice message"}
          </button>
        )}
        {queue.length > 1 && <p className="scr-more">+{queue.length - 1} more reminder{queue.length > 2 ? "s" : ""}</p>}
        <div className="scr-buttons">
          <button type="button" className="scr-done" onClick={next}>
            OK 👍
          </button>
        </div>
      </div>
    </div>
  );
}