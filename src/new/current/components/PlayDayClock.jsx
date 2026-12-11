import React, { useEffect, useMemo, useRef, useState } from "react";
import BoyDayAnimation from "./BoyDayAnimation";
import {
  DAY_END,
  DAY_START,
  TIMELINE_STEPS,
  describeWait,
  formatMinutes,
  getNextStep,
  getRoutineStep,
  minuteOfDay,
  routineSentence,
  spokenTime,
} from "./dailyRoutine";
import "./PlayDayClock.css";

const MINUTES_PER_DAY = 24 * 60;
const CENTER = 150;

const pad = (value) => String(value).padStart(2, "0");

/* =========================================
   DAY PHASE
========================================= */

function getDayPhase(hour) {
  if (hour < 5) {
    return {
      key: "night",
      icon: "🌙",
      title: "Night",
      message: "It is night time. Most people are sleeping.",
      period: "12:00 AM – 5:00 AM",
    };
  }

  if (hour < 7) {
    return {
      key: "sunrise",
      icon: "🌅",
      title: "Sunrise",
      message: "The sun is rising. A new day is beginning!",
      period: "5:00 AM – 7:00 AM",
    };
  }

  if (hour < 12) {
    return {
      key: "morning",
      icon: "🌤️",
      title: "Morning",
      message: "It is morning. Time to wake up and get ready!",
      period: "7:00 AM – 12:00 PM",
    };
  }

  if (hour < 16) {
    return {
      key: "afternoon",
      icon: "☀️",
      title: "Afternoon",
      message: "It is afternoon. The sun is high in the sky.",
      period: "12:00 PM – 4:00 PM",
    };
  }

  if (hour < 19) {
    return {
      key: "evening",
      icon: "🌇",
      title: "Evening",
      message: "It is evening. The sun is going down.",
      period: "4:00 PM – 7:00 PM",
    };
  }

  if (hour < 21) {
    return {
      key: "sunset",
      icon: "🌆",
      title: "Sunset",
      message: "The sun has set. It is getting dark.",
      period: "7:00 PM – 9:00 PM",
    };
  }

  return {
    key: "night",
    icon: "🌙",
    title: "Night",
    message: "It is night again. Time to rest and sleep.",
    period: "9:00 PM – 12:00 AM",
  };
}

/* =========================================
   TIME HELPERS
========================================= */

function formatDigitalTime(date) {
  let hours = date.getHours();
  const minutes = date.getMinutes();

  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;

  return `${pad(hours)}:${pad(minutes)} ${period}`;
}

function getPoint(angle, radius) {
  const radians = ((angle - 90) * Math.PI) / 180;

  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  };
}

function getAngleFromPointer(event, svg) {
  const rect = svg.getBoundingClientRect();

  const scaleX = 300 / rect.width;
  const scaleY = 300 / rect.height;

  const x = (event.clientX - rect.left) * scaleX - CENTER;
  const y = (event.clientY - rect.top) * scaleY - CENTER;

  return (
    ((Math.atan2(y, x) * 180) / Math.PI + 90 + 360) % 360
  );
}

function getAngleDifference(current, previous) {
  let difference = current - previous;

  if (difference > 180) difference -= 360;
  if (difference < -180) difference += 360;

  return difference;
}

/* =========================================
   SKY COLOUR TRANSITIONS
========================================= */

function hexToRgb(hex) {
  const value = hex.replace("#", "");

  return {
    r: parseInt(value.substring(0, 2), 16),
    g: parseInt(value.substring(2, 4), 16),
    b: parseInt(value.substring(4, 6), 16),
  };
}

function mixColor(color1, color2, amount) {
  const a = hexToRgb(color1);
  const b = hexToRgb(color2);

  const r = Math.round(a.r + (b.r - a.r) * amount);
  const g = Math.round(a.g + (b.g - a.g) * amount);
  const blue = Math.round(a.b + (b.b - a.b) * amount);

  return `rgb(${r}, ${g}, ${blue})`;
}

function getSkyColors(minutes) {
  const stops = [
    {
      time: 0,
      top: "#111b3b",
      middle: "#27375f",
      bottom: "#4a527b",
    },
    {
      time: 270,
      top: "#202b50",
      middle: "#765d79",
      bottom: "#d18b7d",
    },
    {
      time: 330,
      top: "#7198c4",
      middle: "#f1a68d",
      bottom: "#ffd19b",
    },
    {
      time: 420,
      top: "#80c5e9",
      middle: "#c4e8ee",
      bottom: "#fff0c3",
    },
    {
      time: 600,
      top: "#55b4e6",
      middle: "#a9e1f0",
      bottom: "#f9edc0",
    },
    {
      time: 780,
      top: "#399bdc",
      middle: "#91d2ef",
      bottom: "#f7e6a9",
    },
    {
      time: 960,
      top: "#63a8d9",
      middle: "#e4b3a4",
      bottom: "#f7bd91",
    },
    {
      time: 1080,
      top: "#594e83",
      middle: "#c57683",
      bottom: "#f0a06e",
    },
    {
      time: 1140,
      top: "#20264e",
      middle: "#55466f",
      bottom: "#a36e78",
    },
    {
      time: 1260,
      top: "#111b3b",
      middle: "#27375f",
      bottom: "#4a527b",
    },
    {
      time: 1440,
      top: "#111b3b",
      middle: "#27375f",
      bottom: "#4a527b",
    },
  ];

  let start = stops[0];
  let end = stops[stops.length - 1];

  for (let i = 0; i < stops.length - 1; i++) {
    if (
      minutes >= stops[i].time &&
      minutes <= stops[i + 1].time
    ) {
      start = stops[i];
      end = stops[i + 1];
      break;
    }
  }

  const range = end.time - start.time;
  const amount =
    range === 0 ? 0 : (minutes - start.time) / range;

  return {
    top: mixColor(start.top, end.top, amount),
    middle: mixColor(start.middle, end.middle, amount),
    bottom: mixColor(start.bottom, end.bottom, amount),
  };
}

/* =========================================
   SUN, MOON AND SKY
========================================= */

function getSceneData(date) {
  const minutes =
    date.getHours() * 60 +
    date.getMinutes() +
    date.getSeconds() / 60 +
    date.getMilliseconds() / 60000;

  const sunrise = 5 * 60;
  const sunset = 19 * 60;

  const daylightProgress = Math.max(
    0,
    Math.min(1, (minutes - sunrise) / (sunset - sunrise))
  );

  const sunX = 4 + daylightProgress * 92;
  const arc = Math.sin(Math.PI * daylightProgress);
  const sunY = 91 - arc * 73;

  const sunOpacity = Math.max(
    0,
    Math.min(1, arc * 5)
  );

  const sunriseGlow = Math.max(
    0,
    1 - Math.abs(minutes - 360) / 110
  );

  const sunsetGlow = Math.max(
    0,
    1 - Math.abs(minutes - 1080) / 130
  );

  const warmGlow = Math.max(sunriseGlow, sunsetGlow);

  const starOpacity = Math.max(
    0,
    Math.min(0.85, 1 - arc * 2.8)
  );

  const moonOpacity = Math.max(
    0,
    Math.min(0.9, 1 - arc * 3.5)
  );

  return {
    sunX,
    sunY,
    sunOpacity,
    warmGlow,
    starOpacity,
    moonOpacity,
    colors: getSkyColors(minutes),
  };
}

/* =========================================
   ANALOGUE CLOCK
========================================= */

function AnalogClock({ date, onTimeChange }) {
  const svgRef = useRef(null);
  const dragRef = useRef(null);

  const hour12 = date.getHours() % 12 || 12;

  const minute =
    date.getMinutes() +
    date.getSeconds() / 60 +
    date.getMilliseconds() / 60000;

  const hourAngle = (hour12 % 12) * 30 + minute * 0.5;
  const minuteAngle = minute * 6;

  const hourEnd = getPoint(hourAngle, 70);
  const minuteEnd = getPoint(minuteAngle, 102);

  const startDragging = (event, hand) => {
    event.preventDefault();
    event.stopPropagation();

    const svg = svgRef.current;
    if (!svg) return;

    dragRef.current = {
      hand,
      lastAngle: getAngleFromPointer(event, svg),
      fraction: 0,
    };

    svg.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    const svg = svgRef.current;

    if (!drag || !svg) return;

    const currentAngle = getAngleFromPointer(event, svg);

    const difference = getAngleDifference(
      currentAngle,
      drag.lastAngle
    );

    drag.lastAngle = currentAngle;

    if (drag.hand === "hour") {
      drag.fraction += difference / 30;

      const wholeHours = Math.trunc(drag.fraction);

      if (wholeHours !== 0) {
        drag.fraction -= wholeHours;
        onTimeChange(wholeHours * 60);
      }

      return;
    }

    const minuteChange = difference / 6;

    if (minuteChange !== 0) {
      onTimeChange(minuteChange);
    }
  };

  const stopDragging = (event) => {
    dragRef.current = null;

    const svg = svgRef.current;

    if (
      svg &&
      svg.hasPointerCapture(event.pointerId)
    ) {
      svg.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="pdc-analog-wrapper">
      <div className="pdc-clock-heading">
        <span className="pdc-clock-eyebrow">
          LEARN TO READ TIME
        </span>

        <h2>Analogue Clock</h2>

        <p>Drag either hand to change the time.</p>
      </div>

      <div className="pdc-clock-face-wrap">
        <svg
          ref={svgRef}
          className="clock-play-analog-face"
          viewBox="0 0 300 300"
          role="img"
          aria-label="Interactive analogue clock"
          onPointerMove={handlePointerMove}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
          onLostPointerCapture={() => {
            dragRef.current = null;
          }}
        >
          <circle
            cx="150"
            cy="150"
            r="143"
            className="clock-play-outer-ring"
          />

          <circle
            cx="150"
            cy="150"
            r="135"
            className="clock-play-inner-face"
          />

          {Array.from({ length: 60 }, (_, index) => {
            const major = index % 5 === 0;

            const start = getPoint(
              index * 6,
              major ? 115 : 122
            );

            const end = getPoint(index * 6, 129);

            return (
              <line
                key={index}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                className={
                  major
                    ? "clock-play-major-tick"
                    : "clock-play-minor-tick"
                }
              />
            );
          })}

          {Array.from({ length: 12 }, (_, index) => {
            const number = index + 1;
            const point = getPoint(number * 30, 94);

            return (
              <text
                key={number}
                x={point.x}
                y={point.y}
                className="clock-play-number"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {number}
              </text>
            );
          })}

          <line
            x1="150"
            y1="150"
            x2={hourEnd.x}
            y2={hourEnd.y}
            className="clock-play-hour-hand"
            onPointerDown={(event) =>
              startDragging(event, "hour")
            }
          />

          <line
            x1="150"
            y1="150"
            x2={minuteEnd.x}
            y2={minuteEnd.y}
            className="clock-play-minute-hand"
            onPointerDown={(event) =>
              startDragging(event, "minute")
            }
          />

          <circle
            cx={hourEnd.x}
            cy={hourEnd.y}
            r="18"
            className="clock-play-hour-touch"
            onPointerDown={(event) =>
              startDragging(event, "hour")
            }
          />

          <circle
            cx={minuteEnd.x}
            cy={minuteEnd.y}
            r="18"
            className="clock-play-minute-touch"
            onPointerDown={(event) =>
              startDragging(event, "minute")
            }
          />

          <circle
            cx="150"
            cy="150"
            r="7"
            className="clock-play-center-pin"
          />
        </svg>
      </div>

      <div className="pdc-clock-help">
        <span>
          <i className="pdc-hour-dot" />
          Hour hand
        </span>

        <span>
          <i className="pdc-minute-dot" />
          Minute hand
        </span>
      </div>

      <p className="pdc-clock-tip">
        💡 Short hand = hours. Long hand = minutes.
      </p>
    </div>
  );
}

/* =========================================
   DAY, NIGHT AND DAILY ROUTINE SCENE
========================================= */

function DayNightScene({ phase, scene }) {
  const sceneStyle = {
    "--sky-top": scene.colors.top,
    "--sky-middle": scene.colors.middle,
    "--sky-bottom": scene.colors.bottom,
    "--sun-x": `${scene.sunX}%`,
    "--sun-y": `${scene.sunY}%`,
    "--sun-opacity": scene.sunOpacity,
    "--star-opacity": scene.starOpacity,
    "--moon-opacity": scene.moonOpacity,
    "--warm-glow": scene.warmGlow,
  };

  return (
    <section
      className="pdc-day-scene"
      style={sceneStyle}
    >
      <div className="pdc-sky-glow" />

      <div className="pdc-scene-stars" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <span
            key={index}
            className={`pdc-star pdc-star-${index + 1}`}
          >
            ✦
          </span>
        ))}
      </div>

      <div className="pdc-moon" aria-hidden="true">
        🌙
      </div>

      <div className="pdc-sun-track" aria-hidden="true">
        <div className="pdc-sun-glow" />

        <div className="pdc-sun">
          <div className="pdc-sun-core" />
        </div>
      </div>

      <div
        className="pdc-cloud pdc-cloud-one"
        aria-hidden="true"
      >
        ☁️
      </div>

      <div
        className="pdc-cloud pdc-cloud-two"
        aria-hidden="true"
      >
        ☁️
      </div>

      <div className="pdc-scene-content">
        <div className="pdc-scene-text">
          <span>LOOK OUTSIDE!</span>

          <h2>
            {phase.icon} {phase.title}
          </h2>

          <p>{phase.message}</p>

          <strong className="pdc-scene-period">
            {phase.period}
          </strong>
        </div>
      </div>

    </section>
  );
}

/* =========================================
   MY DAY – animated routine + timeline
========================================= */

/* ---------- Tenglish voice-over ----------
   Telugu voice (Android)  -> reads the Telugu-letter line.
   Hindi voice (laptop, iPad) -> reads the same line written in
   Hindi letters, which sounds like Telugu.
   Otherwise an Indian English voice reads the English-letter line. */

const TELUGU_TO_HINDI = {
  0x0c46: "\u0947", // ె
  0x0c4a: "\u094b", // ొ
  0x0c0e: "\u090f", // ఎ
  0x0c12: "\u0913", // ఒ
  0x0c31: "\u0930", // ఱ
};

const toHindiLetters = (text) =>
  text.replace(/[\u0c00-\u0c7f]/g, (letter) => {
    const code = letter.charCodeAt(0);
    return TELUGU_TO_HINDI[code] || String.fromCharCode(code - 0x300);
  });

function pickNarrator() {
  const synth = window.speechSynthesis;
  const voices = synth ? synth.getVoices() : [];
  const find = (test) => voices.find((voice) => test.test(voice.lang));
  const telugu = find(/^te/i);
  if (telugu) return { kind: "te", voice: telugu };
  const hindi = find(/^hi/i);
  if (hindi) return { kind: "hi", voice: hindi };
  return { kind: "en", voice: find(/^en[-_]IN/i) || find(/^en/i) };
}

let lastNarration = { key: null, at: 0 };

function narrate(step, minutes) {
  try {
    const synth = window.speechSynthesis;
    if (!synth || !step.voice) return;
    // the tap and the step change can both ask for the same line
    const now = Date.now();
    if (lastNarration.key === step.key && now - lastNarration.at < 1500) return;
    lastNarration = { key: step.key, at: now };
    const narrator = pickNarrator();
    const [timeEnglish, timeTelugu] = spokenTime(minutes);
    let text = `${timeEnglish} ${step.voice}`;
    if (narrator.kind === "te") text = `${timeTelugu} ${step.voiceTe}`;
    if (narrator.kind === "hi") text = toHindiLetters(`${timeTelugu} ${step.voiceTe}`);

    synth.cancel();
    const line = new SpeechSynthesisUtterance(text);
    if (narrator.voice) {
      line.voice = narrator.voice;
      line.lang = narrator.voice.lang;
    } else {
      line.lang = "en-IN";
    }
    line.rate = 0.92;
    synth.speak(line);
  } catch (error) {
    // the voice-over is optional
  }
}

function stopNarration() {
  try {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  } catch (error) {
    // ignore
  }
}

const isNarrating = () => {
  try {
    return Boolean(window.speechSynthesis && window.speechSynthesis.speaking);
  } catch (error) {
    return false;
  }
};

function MyDayPanel({
  minutes,
  scene,
  playing,
  onPlay,
  onPause,
  onPick,
  voiceOn,
  onToggleVoice,
}) {
  const step = getRoutineStep(minutes);
  const spokenKey = useRef(null);

  // voice-over: say each new activity while "Play my day" runs
  useEffect(() => {
    if (!playing || !voiceOn) return;
    if (spokenKey.current === step.key) return;
    spokenKey.current = step.key;
    narrate(step, minutes);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.key, playing, voiceOn]);

  useEffect(() => {
    if (!playing) spokenKey.current = null;
  }, [playing]);
  const next = getNextStep(minutes);
  const sentence = routineSentence(step);
  const timelineRef = useRef(null);

  // keep the current step visible in the timeline
  useEffect(() => {
    const box = timelineRef.current;
    const active = box && box.querySelector(".pdc-myday-step-active");
    if (box && active) {
      const boxRect = box.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      box.scrollTo({
        left:
          box.scrollLeft +
          (activeRect.left - boxRect.left) -
          (boxRect.width - activeRect.width) / 2,
        behavior: "smooth",
      });
    }
  }, [step.key]);

  return (
    <section className="pdc-myday" aria-label="My daily routine">
      <div className="pdc-myday-heading">
        <div>
          <span className="pdc-section-kicker">MY DAILY ROUTINE</span>
          <h2>What am I doing now?</h2>
        </div>

        <div className="pdc-myday-actions">
          <button
            type="button"
            className="pdc-myday-voice"
            onClick={() => narrate(step, minutes)}
            title="Say it in Tenglish"
          >
            🔊
          </button>
          <button
            type="button"
            className={`pdc-myday-voice-toggle ${voiceOn ? "on" : ""}`}
            onClick={onToggleVoice}
            title="Voice-over on or off"
          >
            🗣️ Voice {voiceOn ? "On" : "Off"}
          </button>
          {playing ? (
            <button type="button" className="pdc-myday-play" onClick={onPause}>
              ⏸ Pause
            </button>
          ) : (
            <button type="button" className="pdc-myday-play" onClick={onPlay}>
              ▶ Play my day
            </button>
          )}
        </div>
      </div>

      <div className="pdc-myday-stage">
        <BoyDayAnimation step={step} minutes={minutes} sky={scene} />

        <div className="pdc-myday-now">
          <span>🕒 {formatMinutes(minutes)}</span>
        </div>
      </div>

      <div className="pdc-myday-caption" key={step.key}>
        <span className="pdc-myday-icon">{step.icon}</span>
        <div>
          <strong>
            {step.title} <em>{step.time}</em>
          </strong>
          <p>{sentence}</p>
          {step.voice && <p className="pdc-myday-tenglish">🗣️ {step.voice}</p>}
          <small>
            Next: <b>{next.time.split("–")[0].trim()}</b> – {next.title} (
            {describeWait(minutes, next.start)})
          </small>
        </div>
      </div>

      <div className="pdc-myday-timeline" ref={timelineRef}>
        {TIMELINE_STEPS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`pdc-myday-step ${
              item.key === step.key ? "pdc-myday-step-active" : ""
            } ${minuteOfDay(minutes) >= item.end ? "pdc-myday-step-done" : ""}`}
            onClick={() => {
              onPick(item.start);
              if (voiceOn) narrate(item, item.start);
            }}
            title={`${item.time} – ${item.title}`}
          >
            <span className="pdc-myday-step-icon">{item.icon}</span>
            <b>{item.time.split("–")[0].trim()}</b>
            <span>{item.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

// how long after lights off "Play my day" keeps going (minutes)
const PLAY_TAIL = 35;

// seconds each activity stays on screen in "Play my day"
const playSeconds = (step) => {
  if (step.seconds) return step.seconds;
  if (step.end - step.start >= 60) return 5.5;
  return 4.5;
};

/* =========================================
   MAIN COMPONENT
========================================= */

function PlayDayClock({ onBack }) {
  const [baseDate] = useState(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });

  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  const currentDate = useMemo(
    () =>
      new Date(
        baseDate.getTime() +
          elapsedMinutes * 60000
      ),
    [baseDate, elapsedMinutes]
  );

  const [playing, setPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(() => {
    try {
      return localStorage.getItem("play-day-voice") !== "off";
    } catch (error) {
      return true;
    }
  });
  const voiceOnRef = useRef(voiceOn);
  voiceOnRef.current = voiceOn;

  const toggleVoice = () => {
    setVoiceOn((value) => {
      const next = !value;
      try {
        localStorage.setItem("play-day-voice", next ? "on" : "off");
      } catch (error) {
        // ignore
      }
      if (!next) stopNarration();
      return next;
    });
  };

  // voices load a moment after the page opens
  useEffect(() => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return undefined;
      synth.getVoices();
      const warm = () => synth.getVoices();
      synth.addEventListener?.("voiceschanged", warm);
      return () => {
        synth.removeEventListener?.("voiceschanged", warm);
        synth.cancel();
      };
    } catch (error) {
      return undefined;
    }
  }, []);

  const elapsedRef = useRef(elapsedMinutes);
  elapsedRef.current = elapsedMinutes;

  const handleTimeChange = (minuteChange) => {
    setPlaying(false);
    setElapsedMinutes(
      (previous) => previous + minuteChange
    );
  };

  const resetTime = () => {
    setPlaying(false);
    setElapsedMinutes(0);
  };

  // jump to a time of the same day
  const goToMinute = (minute) => {
    setPlaying(false);
    const value = elapsedRef.current;
    setElapsedMinutes(value - minuteOfDay(value) + minute);
  };

  const startPlaying = () => {
    const value = elapsedRef.current;
    const minute = minuteOfDay(value);

    // start from 6:30 AM when it is night
    const startMinute =
      minute < DAY_START || minute >= DAY_END + PLAY_TAIL ? DAY_START : minute;
    if (startMinute !== minute) {
      setElapsedMinutes(value - minute + DAY_START);
    }
    // speak the first line straight from the tap (iPad needs this)
    if (voiceOnRef.current) narrate(getRoutineStep(startMinute), startMinute);
    setPlaying(true);
  };

  // "Play my day": move the clock forward like a video
  useEffect(() => {
    if (!playing) {
      stopNarration();
      return undefined;
    }

    let frame;
    let last = performance.now();
    let heldFor = 0;

    const tick = (now) => {
      const seconds = Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;

      const value = elapsedRef.current;
      const minute = minuteOfDay(value);
      const step = getRoutineStep(minute);
      const rate =
        step.key === "bedtime"
          ? 5
          : (step.end - step.start) / playSeconds(step);
      const nextValue = value + rate * seconds;

      // wait for the voice to finish before the next activity
      const nextStep = getRoutineStep(minute + (nextValue - value));
      if (
        voiceOnRef.current &&
        nextStep.key !== step.key &&
        isNarrating() &&
        heldFor < 9
      ) {
        heldFor += seconds;
        frame = requestAnimationFrame(tick);
        return;
      }
      if (nextStep.key !== step.key) heldFor = 0;

      // stop a little after lights off
      if (minute + (nextValue - value) >= DAY_END + PLAY_TAIL) {
        setElapsedMinutes(value - minute + DAY_END + PLAY_TAIL);
        setPlaying(false);
        return;
      }

      setElapsedMinutes(nextValue);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const phase = getDayPhase(currentDate.getHours());
  const scene = getSceneData(currentDate);
  const minutesToday =
    currentDate.getHours() * 60 +
    currentDate.getMinutes() +
    currentDate.getSeconds() / 60;

  const dateText = currentDate.toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const dayOffset = Math.floor(
    elapsedMinutes / MINUTES_PER_DAY
  );

  const dayDescription =
    dayOffset === 0
      ? "Starting day"
      : dayOffset > 0
      ? `${dayOffset} ${
          dayOffset === 1 ? "day" : "days"
        } later`
      : `${Math.abs(dayOffset)} ${
          Math.abs(dayOffset) === 1 ? "day" : "days"
        } earlier`;

  return (
    <main className="pdc-page">
      {/* HEADER */}

      <header className="pdc-header">
        <button
          className="pdc-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <div className="pdc-heading">
          <span className="pdc-eyebrow">
            CALENDAR AND TIME
          </span>

          <h1>Play with Day and Clock</h1>

          <p>
            Change the clock and watch the whole day transform!
          </p>
        </div>

        <button
          className="pdc-reset-button"
          onClick={resetTime}
          type="button"
        >
          ↺ Reset
        </button>
      </header>

      {/* MAIN DASHBOARD */}

      <section className="pdc-dashboard">

        {/* LEFT CLOCK PANEL */}

        <div className="pdc-clock-panel">

          {/* DATE DISPLAY */}

          <div className="pdc-date-display">
            <div className="pdc-date-calendar">
              <span className="pdc-calendar-month">
                {currentDate.toLocaleDateString(
                  "en-IN",
                  { month: "short" }
                )}
              </span>

              <strong>
                {currentDate.getDate()}
              </strong>
            </div>

            <div className="pdc-date-details">
              <span className="pdc-section-kicker">
                DATE AND DAY
              </span>

              <strong>{dateText}</strong>

              <span>{dayDescription}</span>
            </div>
          </div>

          {/* DIGITAL CLOCK */}

          <div
            className="pdc-digital-clock"
            aria-live="polite"
          >
            <div className="pdc-digital-topline">
              <span>🕒 DIGITAL CLOCK</span>

              <span className="pdc-power-dot" />
            </div>

            <div className="pdc-digital-screen">
              <span className="pdc-digital-time">
                {formatDigitalTime(currentDate)}
              </span>

              <span className="pdc-digital-caption">
                HOURS : MINUTES
              </span>
            </div>
          </div>

          {/* CURRENT TIME DESCRIPTION */}

          <div
            className={`pdc-time-description phase-card-${phase.key}`}
          >
            <span className="pdc-phase-icon">
              {phase.icon}
            </span>

            <div>
              <span className="pdc-phase-label">
                CURRENT TIME OF DAY
              </span>

              <strong>{phase.title}</strong>

              <p>{phase.message}</p>
            </div>
          </div>

          {/* ANALOGUE CLOCK */}

          <div className="pdc-analog-section">
            <AnalogClock
              date={currentDate}
              onTimeChange={handleTimeChange}
            />
          </div>
        </div>

        {/* RIGHT SKY PANEL */}

        <div className="pdc-sky-panel">
          {/* BOY'S DAY ANIMATION */}

          <MyDayPanel
            minutes={minutesToday}
            scene={scene}
            playing={playing}
            onPlay={startPlaying}
            onPause={() => setPlaying(false)}
            onPick={goToMinute}
            voiceOn={voiceOn}
            onToggleVoice={toggleVoice}
          />

          <div className="pdc-sky-panel-heading">
            <div>
              <span className="pdc-section-kicker">
                24-HOUR SKY JOURNEY
              </span>

              <h2>Watch the Day Change</h2>
            </div>

            <span className="pdc-live-indicator">
              <i /> LIVE
            </span>
          </div>

          {/* SKY AND BOY'S ROUTINE */}

          <DayNightScene
            phase={phase}
            scene={scene}
          />

          {/* SKY TIMELINE */}

          <div className="pdc-sky-footer">
            <div>
              <span className="pdc-sky-footer-icon">
                🌅
              </span>

              <span>Sunrise</span>

              <strong>5:00 AM</strong>
            </div>

            <div>
              <span className="pdc-sky-footer-icon">
                ☀️
              </span>

              <span>Daytime</span>

              <strong>12:00 PM</strong>
            </div>

            <div>
              <span className="pdc-sky-footer-icon">
                🌇
              </span>

              <span>Sunset</span>

              <strong>7:00 PM</strong>
            </div>

            <div>
              <span className="pdc-sky-footer-icon">
                🌙
              </span>

              <span>Night</span>

              <strong>9:00 PM</strong>
            </div>
          </div>

          <div className="pdc-sky-instruction">
            💡 Drag either clock hand, tap a step in the routine, or
            press ▶ Play my day. The date, digital time, sky and the
            boy's activity all change together.
          </div>
        </div>
      </section>
    </main>
  );
}

export default PlayDayClock;