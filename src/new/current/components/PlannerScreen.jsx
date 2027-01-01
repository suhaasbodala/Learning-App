import React, { useEffect, useRef, useState } from "react";
import { PERIOD, periodOf, shownHour, two } from "./PlannerAlarm";
import PlannerSky, { skyAt } from "./PlannerSky";
import { PlaylistIcon, PlaylistMini, PlaylistPanel, usePlaylist } from "./PlannerPlaylist";
import "./PlannerScreen.css";

/* =====================================================
   PLANNER → SCREEN
   A live sky linked to the time (PlannerSky.jsx): the sun rises
   in the East, is overhead at noon and sets in the West; at night
   the moon and stars come out. On top, a big live clock:
     17-12-2026
     04:10  (seconds)
     THURSDAY
     ☀️ MORNING   ← our parts of the day, no AM / PM
   The glow colour follows the part of the day.
   Made for leaving on at night:
   - full screen keeps the tablet awake (Wake Lock)
   - Night and Mid Night: the display turns very dim and soft
   - the clock slowly moves a few pixels every minute, so the
     screen never gets a "burned-in" ghost picture
   - screen time out (1 hour, can be changed): the screen turns
     black and the tablet is no longer kept awake, so its own
     display time out switches it off. Tap, or wake the tablet,
     to see the clock again.
   - Playlist (PlannerPlaylist.jsx): plays the Bedtime Stories
     beside the clock; a story goes on when the screen turns black
===================================================== */

// one short line about the sun for each part of the day
const SUN_LINE = {
  morning: "☀️ Sun rises in the East (తూర్పు)",
  afternoon: "☀️ Sun is high up in the sky",
  evening: "🌇 Sun sets in the West (పడమర)",
  night: "🌙 Sun has set. Moon and stars are out!",
  midnight: "✨ Mid night: stars are shining. Sun will rise in the East.",
};

const DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

// after how many minutes the screen goes off (0 = always on)
const TIME_OUTS = [
  [10, "10 minutes"],
  [20, "20 minutes"],
  [30, "30 minutes"],
  [60, "1 hour"],
  [120, "2 hours"],
  [0, "Always on"],
];
const USUAL_TIME_OUT = 60;
const TIME_OUT_KEY = "planner-screen-timeout";

const savedTimeOut = () => {
  try {
    const saved = window.localStorage.getItem(TIME_OUT_KEY);
    const found = TIME_OUTS.find(([minutes]) => String(minutes) === saved);
    return found ? found[0] : USUAL_TIME_OUT;
  } catch (error) {
    return USUAL_TIME_OUT;
  }
};

const leftText = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} h` : "", rest || !hours ? `${rest} min` : ""].filter(Boolean).join(" ");
};

export default function PlannerScreen({ onBack }) {
  const [now, setNow] = useState(() => new Date());
  const [full, setFull] = useState(false);
  const playlist = usePlaylist();
  const [listOpen, setListOpen] = useState(false);
  const [awake, setAwake] = useState(false);
  const [timeOut, setTimeOut] = useState(savedTimeOut);
  const [startedAt, setStartedAt] = useState(() => Date.now()); // the time out counts from here
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const boxRef = useRef(null);
  const [upright, setUpright] = useState(
    () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(orientation: portrait)").matches
  );

  // tablet turned: fit the sky picture differently
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia("(orientation: portrait)");
    const onTurn = () => setUpright(query.matches);
    query.addEventListener ? query.addEventListener("change", onTurn) : query.addListener(onTurn);
    return () => (query.removeEventListener ? query.removeEventListener("change", onTurn) : query.removeListener(onTurn));
  }, []);
  const lockRef = useRef(null);

  const minutesLeft = timeOut - (now.getTime() - startedAt) / 60000;
  const off = timeOut > 0 && minutesLeft <= 0;

  // count the full time again
  const restart = () => {
    setStartedAt(Date.now());
    setNow(new Date());
  };

  const changeTimeOut = (minutes) => {
    setTimeOut(minutes);
    restart();
    try {
      window.localStorage.setItem(TIME_OUT_KEY, String(minutes));
    } catch (error) {
      // remembering is optional
    }
  };

  // the tablet was switched on again: show the clock
  useEffect(() => {
    if (!off) return undefined;
    const onVisible = () => {
      if (document.visibilityState === "visible") restart();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [off]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onChange = () => {
      const isFull = Boolean(document.fullscreenElement);
      setFull(isFull);
      if (isFull) restart();
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // keep the screen awake while in full screen, until the time out
  useEffect(() => {
    let cancelled = false;

    const release = () => {
      if (lockRef.current) {
        lockRef.current.release().catch(() => {});
        lockRef.current = null;
      }
      setAwake(false);
    };

    const acquire = async () => {
      if (!full || off || document.visibilityState !== "visible" || lockRef.current) return;
      try {
        if (navigator.wakeLock && navigator.wakeLock.request) {
          const lock = await navigator.wakeLock.request("screen");
          if (cancelled) {
            lock.release().catch(() => {});
            return;
          }
          lockRef.current = lock;
          setAwake(true);
          lock.addEventListener("release", () => {
            lockRef.current = null;
            setAwake(false);
          });
        }
      } catch (error) {
        setAwake(false);
      }
    };

    if (full && !off) acquire();
    else release();

    // the lock is dropped when the tablet hides the page; take it again
    const onVisible = () => {
      if (document.visibilityState === "visible") acquire();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [full, off]);

  useEffect(
    () => () => {
      if (lockRef.current) lockRef.current.release().catch(() => {});
    },
    []
  );

  // move the clock a little every minute (screen care)
  useEffect(() => {
    const timer = setInterval(() => {
      setShift({ x: Math.round(Math.random() * 16 - 8), y: Math.round(Math.random() * 12 - 6) });
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const toggleFull = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (boxRef.current && boxRef.current.requestFullscreen) {
        // not possible beside the teacher's video (Online class)
        boxRef.current.requestFullscreen().catch(() => {});
      }
    } catch (error) {
      // full screen is optional
    }
  };

  const minuteOfDay = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const periodId = periodOf(now.getHours());
  const dim = periodId === "night" || periodId === "midnight";
  const period = PERIOD[periodId];
  const date = `${two(now.getDate())}-${two(now.getMonth() + 1)}-${now.getFullYear()}`;

  return (
    <div className="new-page ps-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <h1>Screen</h1>

      <div
        ref={boxRef}
        className={`ps-device ps-${periodId} ${full ? "ps-full" : ""} ${dim ? "ps-dim" : ""} ${
          listOpen ? "ps-with-list" : ""
        }`}
        style={{ "--ps-glow": period.glow, "--ps-colour": period.colour }}
      >
        <div className="ps-screen" style={{ background: skyAt(minuteOfDay).top }}>
          {!off && <PlannerSky minute={minuteOfDay} fit={upright && full ? "meet" : "slice"} />}

          <div className="ps-content" style={{ transform: `translate(${shift.x}px, ${shift.y}px)` }}>
          <div className="ps-date">{date}</div>

          <div className="ps-time" aria-label={`Time ${shownHour(now.getHours())}:${two(now.getMinutes())}`}>
            <span>{two(shownHour(now.getHours()))}</span>
            <span className="ps-colon">:</span>
            <span>{two(now.getMinutes())}</span>
            <span className="ps-seconds">{two(now.getSeconds())}</span>
          </div>

          <div className="ps-day">{DAYS[now.getDay()]}</div>

          <div className="ps-period">
            <span>{period.icon}</span> {period.name.toUpperCase()}
          </div>

          <div className="ps-sun-line">{SUN_LINE[periodId]}</div>
          </div>

          {listOpen && <PlaylistPanel playlist={playlist} onClose={() => setListOpen(false)} />}
        </div>

        <div className="ps-dock">
        {!listOpen && (
          <PlaylistMini
            playlist={playlist}
            onOpen={() => setListOpen(true)}
            style={full ? { transform: `translate(${Math.abs(shift.x)}px, ${-Math.abs(shift.y)}px)` } : undefined}
          />
        )}

        <div className="ps-controls">
          {!listOpen && (
            <button type="button" className="ps-full-button pl-open" onClick={() => setListOpen(true)}>
              <PlaylistIcon name="list" size={20} /> Playlist
            </button>
          )}
          {document.fullscreenEnabled !== false && (
            <button type="button" className={full ? "ps-full-button ps-close-full" : "ps-full-button"} onClick={toggleFull}>
              {full ? "✕ Close full screen" : "⛶ Full screen"}
            </button>
          )}
          <label className="ps-status ps-timeout">
            ⏱ Screen off after
            <select value={timeOut} onChange={(event) => changeTimeOut(Number(event.target.value))}>
              {TIME_OUTS.map(([minutes, name]) => (
                <option key={minutes} value={minutes}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {full && awake && (
            <span className="ps-status ps-left">
              {timeOut ? `☀️ Goes off in ${leftText(Math.max(1, Math.ceil(minutesLeft)))}` : "☀️ Screen stays on"}
            </span>
          )}
          {dim && !full && <span className="ps-status">🌙 Night dim</span>}
        </div>
        </div>

        {/* time out: everything black, tap to see the clock again */}
        {off && (
          <button type="button" className="ps-off" onClick={restart} aria-label="Turn the screen on">
            <span>Tap to turn on</span>
          </button>
        )}
      </div>
    </div>
  );
}