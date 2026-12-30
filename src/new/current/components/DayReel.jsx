import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./DayReel.css";
import { ClockStyleSelect, HandTips, HourHousesLayer, houseSizes, useClockStyle } from "./HourHouses";
import { DAY_NAMES, EVENTS_CHANGED, MONTH_NAMES, addDays, dateKey, eventsOn, fromKey, loadEvents, startOf } from "./schedulerStore";
import reelPicture from "../../../assets/action-words/day-reel.jpg";

/* =========================================================
   DAILY RHYTHM

   Left:  a clock. Drag the hour hand or the minute hand.
   Right: the whole day as a film reel, one picture for every hour.
          The reel rolls to the time on the clock. The arrow shows the
          time now, everything above it is over and turns grey.
          The reel can be pulled too, then the clock follows.

   The events of Planner -> Scheduler are shown in their own time.
   The date and the day on top change when the film passes midnight.

   One number holds the time: "total", the minutes since the midnight
   that started the day on which the page was opened. Below 0 is
   yesterday, above 1440 is tomorrow: 11:59 pm rolls into 12:00 am.
========================================================= */

const DAY = 1440;
const HALF_DAY = 720;
const PLAY_SPEED = 24; // minutes of the day in one second

const PARTS = [
  { name: "Night", from: 0, to: 5, colour: "#27346f", soft: "#dfe5fb" },
  { name: "Early Morning", from: 5, to: 7, colour: "#c4456f", soft: "#fde3ec" },
  { name: "Morning", from: 7, to: 12, colour: "#d2640e", soft: "#ffecd0" },
  { name: "Afternoon", from: 12, to: 16, colour: "#1677b5", soft: "#dcf1fc" },
  { name: "Evening", from: 16, to: 19, colour: "#8e3a86", soft: "#f8e2f5" },
  { name: "Night", from: 19, to: 24, colour: "#27346f", soft: "#dfe5fb" },
];

const wrap = (value, size) => ((value % size) + size) % size;
const partOf = (hour) => PARTS.find((part) => hour >= part.from && hour < part.to);
const two = (number) => String(number).padStart(2, "0");

const readTime = (total) => {
  const minutes = wrap(total, DAY);
  const hour24 = Math.floor(minutes / 60);
  return {
    hour24,
    hour: hour24 % 12 || 12,
    minute: minutes % 60,
    half: hour24 < 12 ? "am" : "pm",
  };
};

// the time on this device, in minutes, seconds included
const deviceTime = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
};

const clockText = (total) => {
  const time = readTime(total);
  return `${time.hour}:${two(time.minute)} ${time.half}`;
};

const dayText = (key) => {
  const date = fromKey(key);
  return { day: DAY_NAMES[date.getDay()], date: `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}` };
};

/* ---------- events of the scheduler ---------- */

// an event without an end time gets a card of 15 minutes
const lengthOf = (event) => (event.hasEnd ? Math.max(5, event.duration) : 15);

// the events of one day; events at the same time stand side by side
const eventsOfDay = (list, base, day) => {
  const key = addDays(base, day);
  const found = eventsOn(list, key).map((event) => {
    const from = day * DAY + startOf(event);
    return { event, id: `${event.id}@${key}`, from, to: from + lengthOf(event), done: Boolean(event.done && event.done[key]) };
  });
  let group = [];
  let groupEnd = -Infinity;
  const close = () => group.forEach((item) => { item.lanes = Math.max(...group.map((one) => one.lane)) + 1; });
  found.forEach((item) => {
    if (item.from >= groupEnd) {
      close();
      group = [];
    }
    let lane = 0;
    while (group.some((one) => one.lane === lane && one.to > item.from)) lane += 1; // eslint-disable-line no-loop-func
    item.lane = lane;
    group.push(item);
    groupEnd = Math.max(group.length > 1 ? groupEnd : -Infinity, item.to);
  });
  close();
  return found;
};

const eventTime = (item) => (item.event.hasEnd ? `${clockText(item.from)} – ${clockText(item.to)}` : clockText(item.from));

const EventCard = React.memo(function EventCard({ item, size }) {
  const height = Math.max(46, ((item.to - item.from) / 60) * size - 3);
  // a long event repeats its name, so it can always be read
  const names = Math.max(1, Math.floor(height / 230));
  return (
    <div
      className={`dr-event${item.done ? " dr-event-done" : ""}${item.lanes > 1 ? " dr-event-thin" : ""}`}
      style={{
        top: (item.from / 60) * size + 1,
        height,
        left: `${(item.lane / item.lanes) * 100}%`,
        width: `${100 / item.lanes}%`,
        "--dr-event": item.event.colour,
      }}
    >
      {Array.from({ length: names }, (_, index) => (
        <div key={index} className={height < 74 ? "dr-event-name dr-event-low" : "dr-event-name"}>
          <span>{item.event.icon}</span>
          <b>
            {item.event.title}
            {item.done ? " ✓" : ""}
          </b>
          {height >= 100 && <small>{item.lanes > 1 ? clockText(item.from) : eventTime(item)}</small>}
        </div>
      ))}
    </div>
  );
});

/* ---------- the clock ---------- */

const at = (angle, length) => {
  const radians = (angle * Math.PI) / 180;
  return { x: 150 + length * Math.sin(radians), y: 150 - length * Math.cos(radians) };
};

function RhythmClock({ total, onChange, onHold, houses, colour }) {
  const face = useRef(null);
  const drag = useRef(null);
  const { hour, minute, half } = readTime(total);

  const hourAngle = (hour % 12) * 30 + minute / 2;
  const minuteAngle = minute * 6;
  const hourTip = at(hourAngle, houses ? houseSizes(135).hourHand : 68);
  const minuteTip = at(minuteAngle, 100);
  const minuteLabel = at(minuteAngle, 159);

  const angleOf = (event) => {
    const box = face.current.getBoundingClientRect();
    const x = event.clientX - (box.left + box.width / 2);
    const y = event.clientY - (box.top + box.height / 2);
    return (Math.atan2(x, -y) * 180) / Math.PI;
  };

  const take = (hand) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    face.current.setPointerCapture(event.pointerId);
    drag.current = { hand, last: angleOf(event), turned: 0, start: total };
    onHold();
  };

  // both hands may go round and round: past 12 it changes am and pm
  const move = (event) => {
    const now = drag.current;
    if (!now) return;
    const angle = angleOf(event);
    now.turned += wrap(angle - now.last + 180, 360) - 180;
    now.last = angle;
    if (now.hand === "minute") onChange(now.start + Math.round(now.turned / 6));
    else onChange(now.start + Math.round(now.turned / 30) * 60);
  };

  const drop = () => {
    drag.current = null;
  };

  return (
    <svg
      ref={face}
      className="dr-clock"
      viewBox="-22 -22 344 344"
      role="img"
      aria-label={`Clock. ${hour}:${two(minute)} ${half}. Drag the hour hand or the minute hand.`}
      onPointerMove={move}
      onPointerUp={drop}
      onPointerCancel={drop}
    >
      <circle cx="150" cy="150" r="143" className="dr-ring" style={{ fill: colour }} />
      <circle cx="150" cy="150" r="135" className="dr-face" />
      {houses && <HourHousesLayer radius={135} activeHour={hour} />}

      {Array.from({ length: 60 }, (_, index) => {
        const big = index % 5 === 0;
        const a = at(index * 6, big ? 119 : 124);
        const b = at(index * 6, 131);
        return <line key={index} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={big ? "dr-tick dr-tick-big" : "dr-tick"} />;
      })}
      {Array.from({ length: 12 }, (_, index) => {
        const place = at((index + 1) * 30, houses ? 107 : 101);
        return (
          <text key={index} x={place.x} y={place.y} className="dr-number" textAnchor="middle" dominantBaseline="central">
            {index + 1}
          </text>
        );
      })}

      <line x1="150" y1="150" x2={hourTip.x} y2={hourTip.y} className="dr-hand dr-hand-hour" />
      <line x1="150" y1="150" x2={minuteTip.x} y2={minuteTip.y} className="dr-hand dr-hand-minute" />
      <HandTips hourAngle={hourAngle} hourTip={hourTip} minuteAngle={minuteAngle} minuteTip={minuteTip} />
      <circle cx="150" cy="150" r="7.5" className="dr-pin" />

      {/* wide invisible hands, easy to catch with a finger */}
      <line x1="150" y1="150" x2={at(minuteAngle, 118).x} y2={at(minuteAngle, 118).y} className="dr-grab dr-grab-minute" onPointerDown={take("minute")} />
      <line x1="150" y1="150" x2={at(hourAngle, 80).x} y2={at(hourAngle, 80).y} className="dr-grab dr-grab-hour" onPointerDown={take("hour")} />

      <text x={minuteLabel.x} y={minuteLabel.y} className="dr-minute-now" textAnchor="middle" dominantBaseline="central">
        {two(minute)}
      </text>
    </svg>
  );
}

/* ---------- one hour of the film ---------- */

// how the film is divided: a number for every 1, 5 or 10 minutes
const STEPS = {
  1: { name: "1 min", pictures: 4, label: 10 },
  5: { name: "5 min", pictures: 2, label: 30 },
  10: { name: "10 min", pictures: 1, label: 60 },
};

// the numbers from "step" up to 59
const numbersFor = (step) => Array.from({ length: Math.ceil(60 / step) - 1 }, (_, index) => (index + 1) * step);

// height of one hour on the screen
const hourSize = (step, height) => {
  const limit = (value, low, high) => Math.min(high, Math.max(low, Math.round(value)));
  if (step === 1) return 60 * limit(height / 40, 14, 18);
  if (step === 5) return 12 * limit(height / 20, 24, 34);
  return 6 * limit(height / 23.4, 20, 32);
};

const HourOfFilm = React.memo(function HourOfFilm({ index, size, step, newDay }) {
  const hour = wrap(index, 24);
  const part = partOf(hour);
  const { pictures, label } = STEPS[step];
  return (
    <div className={`dr-hour dr-by-${step}`} style={{ top: index * size, height: size, "--dr-colour": part.colour }}>
      <div className="dr-pictures">
        {Array.from({ length: pictures }, (_, number) => (
          <div key={number} className="dr-picture">
            <div
              className="dr-scene"
              style={{
                backgroundImage: `url(${reelPicture})`,
                backgroundPosition: `${((hour % 4) / 3) * 100}% ${(Math.floor(hour / 4) / 5) * 100}%`,
              }}
            />
            <span>{part.name}</span>
          </div>
        ))}
        {newDay && (
          <div className="dr-new-day">
            <b>{newDay.day}</b>
            <small>{newDay.date}</small>
          </div>
        )}
      </div>
      <div className="dr-times">
        <div className="dr-block" />
        <b className="dr-hour-name">
          {hour % 12 || 12}:00 <small>{hour < 12 ? "am" : "pm"}</small>
        </b>
        {numbersFor(label).map((minute) => (
          <b key={minute} className="dr-ten-name" style={{ top: `${(minute / 60) * 100}%` }}>
            {hour % 12 || 12}:{minute}
          </b>
        ))}
        <em className="dr-zero">00</em>
        {numbersFor(step).map((minute) => (
          <em
            key={minute}
            className={minute === 30 ? "dr-ten dr-half" : minute % 10 === 0 ? "dr-ten" : minute % 5 === 0 ? "dr-five" : undefined}
            style={{ top: `${(minute / 60) * 100}%` }}
          >
            {two(minute)}
          </em>
        ))}
      </div>
      <div className="dr-slot" />
    </div>
  );
});

/* ---------- crosses on the time that is over ---------- */

const CROSS = <path d="M5 5 19 19M19 5 5 19" />;

// "over": how many minutes of this hour are finished
const CrossesOfHour = React.memo(function CrossesOfHour({ index, size, step, over }) {
  const { pictures } = STEPS[step];
  const small = Math.floor(over / step); // finished parts of the strip
  return (
    <div className="dr-crosses" style={{ top: index * size, height: size }}>
      {Array.from({ length: Math.floor((over * pictures) / 60) }, (_, number) => (
        <svg key={`p${number}`} viewBox="0 0 24 24" className="dr-cross-big" style={{ top: `${((number + 0.5) / pictures) * 100}%` }}>
          <g className="dr-cross-edge">{CROSS}</g>
          <g>{CROSS}</g>
        </svg>
      ))}
      {small > 0 && <div className="dr-cross-small" style={{ height: (small * step * size) / 60 }} />}
    </div>
  );
});

/* ---------- the date and the day: a small reel of its own ---------- */

function DateReel({ day, base, onMove }) {
  const names = { "-1": "Yesterday", 0: "Today", 1: "Tomorrow" };
  // "today" is the real today, also when the page stays open over midnight
  const real = Math.round((fromKey(dateKey(new Date())) - fromKey(base)) / 86400000);
  return (
    <div className="dr-date">
      <button type="button" aria-label="Day before" onClick={() => onMove(-1)}>
        ◀
      </button>
      <div className="dr-date-window" aria-live="polite">
        <div className="dr-date-roll" style={{ transform: `translateY(${-day * 100}%)` }}>
          {[-2, -1, 0, 1, 2].map((step) => {
            const text = dayText(addDays(base, day + step));
            return (
              <div key={day + step} className="dr-date-one" style={{ top: `${(day + step) * 100}%` }} aria-hidden={step !== 0}>
                <b>{text.day}</b>
                <span>{text.date}</span>
                {names[day + step - real] && <i>{names[day + step - real]}</i>}
              </div>
            );
          })}
        </div>
      </div>
      <button type="button" aria-label="Day after" onClick={() => onMove(1)}>
        ▶
      </button>
    </div>
  );
}

const madeNames = new Map();
const dayNames = (base, day) => {
  const key = addDays(base, day);
  if (!madeNames.has(key)) madeNames.set(key, dayText(key));
  return madeNames.get(key);
};

const STEP_KEY = "daily-rhythm-step";

const readStep = () => {
  try {
    const saved = Number(window.localStorage.getItem(STEP_KEY));
    return STEPS[saved] ? saved : 1;
  } catch (error) {
    return 1;
  }
};

/* ---------- the page ---------- */

const ARROW = 0.44; // the arrow stands here, part of the height of the reel

export default function DayReel({ onBack }) {
  const [clockStyle, setClockStyle] = useClockStyle();
  const [mode, setMode] = useState("live"); // live | hold | play
  const [total, setTotal] = useState(() => Math.floor(deviceTime()));
  const [middle, setMiddle] = useState(() => Math.floor(deviceTime() / 60)); // the hour at the arrow
  const [over, setOver] = useState(() => Math.floor(deviceTime())); // the minute the reel has reached
  const [height, setHeight] = useState(560);
  const [width, setWidth] = useState(600);
  const [full, setFull] = useState(false);
  const [base] = useState(() => dateKey(new Date())); // the day of "total" 0 – 1439
  const [events, setEvents] = useState(loadEvents);
  const [step, setStep] = useState(readStep); // 1, 5 or 10 minutes

  const reel = useRef(null);
  const film = useRef(null);
  const marks = useRef(null);
  const target = useRef(total); // where the reel has to go
  const place = useRef(total); // where the reel is
  const speed = useRef(0);
  const frame = useRef(0);

  const size = hourSize(step, height);
  const sizeNow = useRef(size);
  sizeNow.current = size;
  const arrow = Math.round(height * ARROW);
  const arrowNow = useRef(arrow);
  arrowNow.current = arrow;

  // put the film where it belongs
  const show = useCallback(() => {
    if (!film.current) return;
    const y = (place.current / 60) * sizeNow.current;
    film.current.style.transform = `translate3d(0, ${(arrowNow.current - y).toFixed(2)}px, 0)`;
    marks.current.style.transform = film.current.style.transform;
    reel.current.style.setProperty("--dr-roll", `${(-y % 1200).toFixed(1)}px`);
    setMiddle(Math.floor(place.current / 60));
    setOver(Math.floor(place.current + 0.005));
  }, []);

  // the reel has weight: it starts softly, rolls, and slows down
  const roll = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let before = null;
    const step = (now) => {
      const seconds = before === null ? 1 / 60 : Math.min(0.04, (now - before) / 1000);
      before = now;
      let away = target.current - place.current;
      // days away: roll only the last part of the way
      if (Math.abs(away) > DAY * 1.5) {
        away = DAY * Math.sign(away);
        place.current = target.current - away;
      }
      if (calm || (Math.abs(away) < 0.02 && Math.abs(speed.current) < 0.05)) {
        place.current = target.current;
        speed.current = 0;
        show();
        return;
      }
      const pull = 8.5;
      speed.current += (pull * pull * away - 2 * pull * speed.current) * seconds;
      place.current += speed.current * seconds;
      show();
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [show]);

  const goTo = useCallback(
    (minutes) => {
      target.current = minutes;
      setTotal(Math.floor(minutes + 0.0001));
      roll();
    },
    [roll]
  );

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // the size of the reel follows the screen
  useEffect(() => {
    const measure = () => {
      if (!reel.current) return;
      setHeight(reel.current.clientHeight);
      setWidth(reel.current.clientWidth);
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const watcher = new ResizeObserver(measure);
    watcher.observe(reel.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(show, [show, size, arrow]);

  // "Now": the clock and the reel follow the real time
  useEffect(() => {
    if (mode !== "live") return undefined;
    const follow = () => {
      const days = Math.round((fromKey(dateKey(new Date())) - fromKey(base)) / 86400000);
      goTo(days * DAY + deviceTime());
    };
    follow();
    const timer = setInterval(follow, 1000);
    return () => clearInterval(timer);
  }, [mode, goTo, base]);

  // events added or changed in the scheduler
  useEffect(() => {
    const again = () => setEvents(loadEvents());
    window.addEventListener(EVENTS_CHANGED, again);
    window.addEventListener("storage", again);
    return () => {
      window.removeEventListener(EVENTS_CHANGED, again);
      window.removeEventListener("storage", again);
    };
  }, []);

  const changeStep = (value) => {
    setStep(value);
    try {
      window.localStorage.setItem(STEP_KEY, String(value));
    } catch (error) {
      // remembering is optional
    }
  };

  // "Play": the whole day like a film
  useEffect(() => {
    if (mode !== "play") return undefined;
    let id = 0;
    let before = null;
    const step = (now) => {
      if (before !== null) goTo(target.current + (Math.min(80, now - before) / 1000) * PLAY_SPEED);
      before = now;
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [mode, goTo]);

  const hold = useCallback(() => {
    setMode("hold");
    const whole = Math.floor(target.current + 0.0001);
    if (whole !== target.current) goTo(whole);
  }, [goTo]);

  /* pull the reel with a finger, the mouse wheel or the arrow keys */

  const pull = useRef(null);

  const pullStart = (event) => {
    if (event.button > 0) return;
    reel.current.setPointerCapture(event.pointerId);
    hold();
    pull.current = { from: Math.floor(target.current), y: event.clientY, last: event.clientY, time: event.timeStamp, fast: 0 };
  };

  const pullMove = (event) => {
    const now = pull.current;
    if (!now) return;
    const passed = Math.max(1, event.timeStamp - now.time);
    now.fast = now.fast * 0.7 + ((now.last - event.clientY) / passed) * 0.3;
    now.last = event.clientY;
    now.time = event.timeStamp;
    goTo(now.from + ((now.y - event.clientY) / size) * 60);
  };

  const pullEnd = (event) => {
    const now = pull.current;
    if (!now) return;
    pull.current = null;
    // a quick push lets it roll on a little
    const push = event.timeStamp - now.time < 80 ? now.fast : 0;
    goTo(Math.round(target.current + ((push * 260) / size) * 60));
  };

  useEffect(() => {
    const element = reel.current;
    const wheel = (event) => {
      event.preventDefault();
      hold();
      const lines = event.deltaMode === 1 ? event.deltaY * 30 : event.deltaY;
      goTo(Math.round(target.current + Math.max(-60, Math.min(60, (lines / sizeNow.current) * 60))));
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [goTo, hold]);

  const keys = (event) => {
    const steps = { ArrowDown: 1, ArrowUp: -1, PageDown: 60, PageUp: -60 };
    if (!steps[event.key]) return;
    event.preventDefault();
    hold();
    goTo(Math.floor(target.current) + steps[event.key]);
  };

  const setHalf = (half) => {
    if (readTime(total).half === half) return;
    hold();
    goTo(Math.floor(target.current) + (half === "pm" ? HALF_DAY : -HALF_DAY));
  };

  /* full screen */

  useEffect(() => {
    const sync = () => {
      if (!(document.fullscreenElement || document.webkitFullscreenElement)) setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
    };
  }, []);

  const quietly = (action, on) => {
    if (!action) return;
    try {
      const result = action.call(on);
      if (result && result.catch) result.catch(() => {});
    } catch (error) {
      // the page still covers the window
    }
  };

  const changeFull = () => {
    if (full) {
      setFull(false);
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        quietly(document.exitFullscreen || document.webkitExitFullscreen, document);
      }
    } else {
      setFull(true);
      // the whole app goes full screen, so reminders can still pop up
      const all = document.documentElement;
      quietly(all.requestFullscreen || all.webkitRequestFullscreen, all);
    }
  };

  const time = readTime(total);
  const part = partOf(time.hour24);
  const above = Math.ceil(arrow / size) + 1;
  const below = Math.ceil((height - arrow) / size) + 1;
  const hours = [];
  for (let index = middle - above; index <= middle + below; index += 1) hours.push(index);

  const day = Math.floor(total / DAY);
  const firstDay = Math.floor(hours[0] / 24) - 1; // an event may start the evening before
  const lastDay = Math.floor(hours[hours.length - 1] / 24);
  const planned = useMemo(() => {
    const list = [];
    for (let one = Math.min(firstDay, day - 1); one <= Math.max(lastDay, day); one += 1) list.push(...eventsOfDay(events, base, one));
    return list;
  }, [events, base, firstDay, lastDay, day]);
  const inView = planned.filter((item) => item.to >= hours[0] * 60 - 60 && item.from <= (hours[hours.length - 1] + 1) * 60);
  const going = planned.filter((item) => item.from <= total && total < item.to);
  const next = going.length ? null : planned.find((item) => item.from > total && item.from < (day + 1) * DAY);
  const labelled = time.minute % STEPS[step].label === 0;

  return (
    <div
      className={full ? "dr-page dr-full" : "dr-page"}
      style={{ "--dr-now": part.colour, "--dr-soft": part.soft }}
    >
      <header className="dr-top">
        {onBack && !full && (
          <button type="button" className="dr-back-button" onClick={onBack}>
            ← BACK
          </button>
        )}
        <h1 className="dr-title">Daily Rhythm</h1>
        <DateReel
          day={day}
          base={base}
          onMove={(days) => {
            hold();
            goTo(Math.floor(target.current) + days * DAY);
          }}
        />
        <ClockStyleSelect value={clockStyle} onChange={setClockStyle} />
        <label className="hh-select dr-steps">
          <span>Minutes</span>
          <select value={step} aria-label="Minutes" onChange={(event) => changeStep(Number(event.target.value))}>
            {Object.keys(STEPS).map((value) => (
              <option key={value} value={value}>
                {STEPS[value].name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="dr-small" onClick={changeFull}>
          {full ? "✕ Exit full screen" : "⛶ Full screen"}
        </button>
      </header>

      <main className="dr-main">
        <section className="dr-left">
          <RhythmClock total={total} onChange={goTo} onHold={hold} houses={clockStyle === "houses"} colour={part.colour} />

          <div className="dr-readout">
            <div className="dr-digital">
              {time.hour}:{two(time.minute)}
            </div>
            <div className="dr-halves" role="group" aria-label="am or pm">
              {["am", "pm"].map((half) => (
                <button key={half} type="button" aria-pressed={time.half === half} className={time.half === half ? "dr-on" : undefined} onClick={() => setHalf(half)}>
                  {half}
                </button>
              ))}
            </div>
            <div className="dr-part">{part.name}</div>
          </div>

          <div className="dr-actions">
            <button type="button" className={mode === "live" ? "dr-action dr-on" : "dr-action"} onClick={() => setMode("live")}>
              🕒 Time now
            </button>
            <button type="button" className={mode === "play" ? "dr-action dr-on" : "dr-action"} onClick={() => (mode === "play" ? hold() : setMode("play"))}>
              {mode === "play" ? "⏸ Stop" : "▶ Play the day"}
            </button>
          </div>
        </section>

        <section className="dr-right" style={{ "--dr-size": `${size}px`, "--dr-frame": `${size / STEPS[step].pictures}px`, "--dr-hole": `${size / { 1: 36, 5: 12, 10: 6 }[step]}px`, "--dr-arrow": `${arrow}px`, "--dr-slot": `${Math.round(width * 0.29)}px`, "--dr-cell": `${(size * step) / 60}px` }}>
          <div
            ref={reel}
            className="dr-reel"
            role="slider"
            tabIndex={0}
            aria-label="The day as a film reel"
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={DAY - 1}
            aria-valuenow={wrap(total, DAY)}
            aria-valuetext={`${time.hour}:${two(time.minute)} ${time.half}, ${part.name}`}
            onPointerDown={pullStart}
            onPointerMove={pullMove}
            onPointerUp={pullEnd}
            onPointerCancel={pullEnd}
            onKeyDown={keys}
          >
            <div ref={film} className="dr-film">
              {hours.map((index) => (
                <HourOfFilm key={index} index={index} size={size} step={step} newDay={wrap(index, 24) === 0 ? dayNames(base, index / 24) : null} />
              ))}
              <div className="dr-lane">
                {inView.map((item) => (
                  <EventCard key={item.id} item={item} size={size} />
                ))}
              </div>
            </div>
            <div className="dr-over" aria-hidden="true" />
            <div ref={marks} className="dr-film dr-marks" aria-hidden="true">
              {hours.map((index) => (
                <CrossesOfHour key={index} index={index} size={size} step={step} over={Math.min(60, Math.max(0, over - index * 60))} />
              ))}
            </div>
            <div className="dr-line" aria-hidden="true" />
            {/* a time with a label of its own: it comes to the front, in colour */}
            {labelled && (
              <b key={total} className="dr-hour-name dr-hour-now" aria-hidden="true">
                {time.hour}:{two(time.minute)} <small>{time.half}</small>
              </b>
            )}
            {/* the minute at the arrow */}
            <em className="dr-minute-tag" aria-hidden="true">
              {two(time.minute)}
            </em>
            <div className="dr-curve" aria-hidden="true" />
            <div className="dr-roller dr-roller-top" aria-hidden="true" />
            <div className="dr-roller dr-roller-bottom" aria-hidden="true" />
          </div>
          <div className="dr-arrow">
            <span className="dr-point" aria-hidden="true">
              {time.hour}:{two(time.minute)} <small>{time.half}</small>
            </span>
            <div className="dr-going">
              {(going.length ? going.slice(0, 2) : next ? [next] : []).map((item) => (
                <div key={item.id} className={next ? "dr-card dr-card-next" : "dr-card"} style={{ "--dr-event": item.event.colour }}>
                  <i>{next ? "Next" : "Now"}</i>
                  <span>{item.event.icon}</span>
                  <b>{item.event.title}</b>
                  <small>{clockText(item.from)}</small>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}