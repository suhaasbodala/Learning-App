import React, { useEffect, useState } from "react";

/* =====================================================
   KID HOME DECORATIONS
   KidSky    – sun (or moon and stars at night), rainbow,
               balloons, butterflies and birds behind the pages
   KidMascot – Ollie the owl says "Good Morning, Suhaas!"
               (out loud, once each time the app is opened);
               and waves; tap him and he says something new
   useTimeOfDay – "morning" | "afternoon" | "evening" | "night";
               the sky colours change with it (KidTheme.css).
               To preview another time add ?time=night (or
               morning / afternoon / evening) to the web address.
   Styles are in KidTheme.css (kid- classes).
===================================================== */

/* ---------- the child's name ----------
   Asked the first time the app opens and kept for 2 days;
   after that the app asks again (the old name is already filled
   in, so one tap is enough). "✏️ Change name" changes it any time. */

const NAME_KEY = "kid-name";
const NAME_DAYS = 2;

function readSavedName() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(NAME_KEY) || "null");
    if (!saved || !saved.name) return { name: "", fresh: false };
    const age = Date.now() - Number(saved.savedAt || 0);
    return { name: saved.name, fresh: age >= 0 && age < NAME_DAYS * 24 * 60 * 60 * 1000 };
  } catch (error) {
    return { name: "", fresh: false };
  }
}

function saveName(name) {
  try {
    window.localStorage.setItem(NAME_KEY, JSON.stringify({ name, savedAt: Date.now() }));
  } catch (error) {
    // the name just won't be remembered
  }
}

const tidyName = (value) => {
  const name = value.trim().replace(/\s+/g, " ").slice(0, 20);
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
};

function NameDialog({ startName, canCancel, onSave, onCancel }) {
  const [value, setValue] = useState(startName);
  const name = tidyName(value);

  const submit = (event) => {
    event.preventDefault();
    if (name) onSave(name);
  };

  return (
    <div className="kid-name-overlay" role="dialog" aria-modal="true" aria-labelledby="kid-name-title">
      <form className="kid-name-card" onSubmit={submit}>
        <div className="kid-name-wave" aria-hidden="true">👋</div>
        <h2 id="kid-name-title">Hi! What is your name?</h2>
        <input
          className="kid-name-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Type your name"
          maxLength={20}
          autoFocus
          aria-label="Your name"
        />
        <div className="kid-name-buttons">
          {canCancel && (
            <button type="button" className="kid-name-cancel" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button type="submit" className="kid-name-save" disabled={!name}>
            Let's go! 🚀
          </button>
        </div>
      </form>
    </div>
  );
}

const PERIODS = ["morning", "afternoon", "evening", "night"];

export function getTimeOfDay(date = new Date()) {
  try {
    const preview = new URLSearchParams(window.location.search).get("time");
    if (PERIODS.includes(preview)) return preview;
  } catch (error) {
    // no preview
  }

  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 20) return "evening";
  return "night";
}

// checks the clock every minute, so the sky changes by itself
export function useTimeOfDay() {
  const [period, setPeriod] = useState(getTimeOfDay);

  useEffect(() => {
    const timer = setInterval(() => setPeriod(getTimeOfDay()), 60000);
    return () => clearInterval(timer);
  }, []);

  return period;
}

const GREETINGS = {
  morning: ["Good Morning", "🌅"],
  afternoon: ["Good Afternoon", "☀️"],
  evening: ["Good Evening", "🌇"],
  night: ["Good Evening", "🌙"],
  goodnight: ["Good Night", "🌙"],
};

// which greeting to say: the night sky starts at 8 PM, but
// "Good Night" is said only from 9 PM (until 5 AM)
export function getGreetingKey(date = new Date()) {
  const period = getTimeOfDay(date);
  if (period !== "night") return period;
  const hour = date.getHours();
  return hour === 20 ? "evening" : "goodnight";
}

// checks the clock every minute, so the greeting changes by itself
function useGreetingKey() {
  const [key, setKey] = useState(getGreetingKey);

  useEffect(() => {
    const timer = setInterval(() => setKey(getGreetingKey()), 60000);
    return () => clearInterval(timer);
  }, []);

  return key;
}

/* ---------- greeting sound: a little chime, then the voice ---------- */

let greetedThisVisit = false;

function playChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    [523.25, 659.25, 783.99].forEach((frequency, index) => {
      const start = context.currentTime + index * 0.16;
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.25, start + 0.03);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      oscillator.connect(volume).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.55);
    });
    setTimeout(() => context.close(), 1500);
  } catch (error) {
    // sound is optional
  }
}

function sayOutLoud(text) {
  const speech = window.speechSynthesis;
  if (!speech || !window.SpeechSynthesisUtterance) return;

  const speak = () => {
    const voices = speech.getVoices();
    const voice =
      voices.find((item) => item.lang === "en-IN") ||
      voices.find((item) => /^en/i.test(item.lang));
    const line = new SpeechSynthesisUtterance(text);
    if (voice) line.voice = voice;
    line.lang = voice ? voice.lang : "en-IN";
    line.rate = 0.9;
    line.pitch = 1.15;
    speech.cancel();
    speech.speak(line);
  };

  // voices load a moment after the page opens in some browsers
  if (speech.getVoices().length) speak();
  else {
    let done = false;
    const once = () => {
      if (done) return;
      done = true;
      speak();
    };
    speech.addEventListener?.("voiceschanged", once, { once: true });
    setTimeout(once, 700);
  }
}

/* ---------- recorded greetings (a real person's voice) ----------
   Put the recordings in  public/sounds/greetings/  with these names:
     good-morning.mp3     "Good Morning, Suhaas!"
     good-afternoon.mp3   "Good Afternoon, Suhaas!"
     good-evening.mp3     "Good Evening, Suhaas!"   (5 PM – 9 PM)
     good-night.mp3       "Good Night, Suhaas!"     (9 PM – 5 AM)
   .m4a files (phone voice recorder) work too, with the same names.
   The voice greeting is only for RECORDED_NAME: for any other name
   there is no voice (only the chime). If a file is missing, the
   device voice says it instead.
------------------------------------------------------------------ */

const RECORDED_NAME = "Suhaas";
const RECORDING_FOR = {
  morning: "good-morning",
  afternoon: "good-afternoon",
  evening: "good-evening",
  night: "good-evening",
  goodnight: "good-night",
};

function playRecording(period, onMissing) {
  const base = `${process.env.PUBLIC_URL || ""}/sounds/greetings/${RECORDING_FOR[period] || "good-evening"}`;
  const tries = [`${base}.mp3`, `${base}.m4a`];

  const next = () => {
    const url = tries.shift();
    if (!url) {
      onMissing();
      return;
    }
    const audio = new Audio(url);
    let moved = false;
    // file missing / not playable: try the next one (only once per file)
    const skip = () => {
      if (moved) return;
      moved = true;
      next();
    };
    audio.onerror = skip;
    audio.play().catch(skip);
  };
  next();
}

function greetOutLoud(text, period, name) {
  playChime();
  const recorded =
    period && name && name.trim().toLowerCase() === RECORDED_NAME.toLowerCase();
  // the voice greets only Suhaas (with the recordings); any other
  // name gets the little chime and the words on screen, but no voice
  if (!recorded) return;
  setTimeout(() => playRecording(period, () => sayOutLoud(text)), 550);
}

// Browsers only allow sound after the child has touched the page.
// Right after logging in that has already happened, so the greeting
// plays at once; otherwise it plays on the first tap or key press.
function useGreetingSound(text, ready, period, name) {
  useEffect(() => {
    if (!ready || greetedThisVisit) return undefined;

    const canPlayNow =
      !navigator.userActivation || navigator.userActivation.hasBeenActive;

    if (canPlayNow) {
      greetedThisVisit = true;
      greetOutLoud(text, period, name);
      return undefined;
    }

    const events = ["pointerdown", "keydown", "touchstart"];
    const onFirstTouch = () => {
      events.forEach((name) => window.removeEventListener(name, onFirstTouch, true));
      if (greetedThisVisit) return;
      greetedThisVisit = true;
      greetOutLoud(text, period, name);
    };
    events.forEach((name) => window.addEventListener(name, onFirstTouch, true));
    return () =>
      events.forEach((name) => window.removeEventListener(name, onFirstTouch, true));
  }, [text, ready, period, name]);
}

function Moon() {
  return (
    <svg className="kid-moon" viewBox="0 0 120 120">
      <defs>
        <mask id="kid-moon-cut">
          <rect width="120" height="120" fill="#fff" />
          <circle cx="82" cy="44" r="36" fill="#000" />
        </mask>
      </defs>
      <circle cx="60" cy="60" r="44" fill="#fff4c2" opacity="0.25" />
      <circle cx="60" cy="60" r="38" fill="#ffe89a" mask="url(#kid-moon-cut)" />
      <circle cx="40" cy="66" r="3" fill="#8a6d3b" mask="url(#kid-moon-cut)" />
      <path d="M 34 78 Q 40 84 47 79" fill="none" stroke="#8a6d3b" strokeWidth="2.5" strokeLinecap="round" mask="url(#kid-moon-cut)" />
      <circle cx="33" cy="74" r="3.5" fill="#ff9e9e" opacity="0.6" mask="url(#kid-moon-cut)" />
    </svg>
  );
}

const STARS = [
  [6, 6, 14], [18, 14, 10], [30, 4, 12], [42, 18, 9], [58, 8, 11],
  [70, 20, 9], [12, 30, 9], [26, 24, 12], [64, 30, 8], [48, 3, 9],
  [36, 32, 8], [4, 20, 10], [76, 6, 9], [54, 22, 10],
];

function Stars() {
  return STARS.map(([left, top, size], index) => (
    <svg
      key={index}
      className="kid-star"
      viewBox="0 0 24 24"
      style={{ left: `${left}%`, top: `${top}%`, width: size, animationDelay: `${-index * 0.37}s` }}
    >
      <path d="M12 1 L14.8 8.6 L23 9 L16.6 14 L18.8 22 L12 17.4 L5.2 22 L7.4 14 L1 9 L9.2 8.6 Z" fill="#fff3b0" />
    </svg>
  ));
}

export function KidSky({ period = "afternoon" }) {
  const night = period === "night";
  const daytime = period === "morning" || period === "afternoon";

  return (
    <div className="kid-sky" aria-hidden="true">
      {night && <Moon />}
      {night && <Stars />}

      {/* sun */}
      {!night && (
      <svg className="kid-sun" viewBox="0 0 120 120">
        <g className="kid-sun-rays" stroke="#ffcc33" strokeWidth="6" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, index) => (
            <line key={index} x1="60" y1="8" x2="60" y2="22" transform={`rotate(${index * 30} 60 60)`} />
          ))}
        </g>
        <circle cx="60" cy="60" r="30" fill="#ffd54f" />
        <circle cx="60" cy="60" r="30" fill="url(#kid-sun-glow)" />
        <defs>
          <radialGradient id="kid-sun-glow" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0%" stopColor="#fff8c4" />
            <stop offset="100%" stopColor="#ffc107" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="56" r="3.5" fill="#6d4c41" />
        <circle cx="70" cy="56" r="3.5" fill="#6d4c41" />
        <path d="M 49 68 Q 60 78 71 68" fill="none" stroke="#6d4c41" strokeWidth="3" strokeLinecap="round" />
        <circle cx="44" cy="66" r="4" fill="#ff8a80" opacity="0.6" />
        <circle cx="76" cy="66" r="4" fill="#ff8a80" opacity="0.6" />
      </svg>
      )}

      {/* rainbow */}
      {daytime && (
      <svg className="kid-rainbow" viewBox="0 0 400 200">
        {["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"].map((color, index) => (
          <path
            key={color}
            d={`M ${20 + index * 14} 200 A ${180 - index * 14} ${180 - index * 14} 0 0 1 ${380 - index * 14} 200`}
            fill="none"
            stroke={color}
            strokeWidth="14"
          />
        ))}
      </svg>
      )}

      {/* balloons */}
      {[
        ["#ff6b6b", "kid-balloon-1"],
        ["#4dabf7", "kid-balloon-2"],
        ["#ffd43b", "kid-balloon-3"],
        ["#69db7c", "kid-balloon-4"],
      ].map(([color, name]) => (
        <svg key={name} className={`kid-balloon ${name}`} viewBox="0 0 60 130">
          <path d="M 30 72 q -6 14 3 28 q 8 12 -2 28" fill="none" stroke="#8d8d8d" strokeWidth="1.5" />
          <ellipse cx="30" cy="36" rx="25" ry="31" fill={color} />
          <path d="M 26 66 L 34 66 L 30 72 Z" fill={color} />
          <ellipse cx="21" cy="24" rx="6" ry="10" fill="#fff" opacity="0.45" />
        </svg>
      ))}

      {/* butterflies */}
      {!night && ["kid-fly-1", "kid-fly-2"].map((name, index) => (
        <svg key={name} className={`kid-butterfly ${name}`} viewBox="0 0 60 50">
          <g className="kid-wings">
            <ellipse cx="18" cy="18" rx="14" ry="12" fill={index ? "#f783ac" : "#ffa94d"} />
            <ellipse cx="42" cy="18" rx="14" ry="12" fill={index ? "#f783ac" : "#ffa94d"} />
            <ellipse cx="20" cy="36" rx="9" ry="8" fill={index ? "#faa2c1" : "#ffd43b"} />
            <ellipse cx="40" cy="36" rx="9" ry="8" fill={index ? "#faa2c1" : "#ffd43b"} />
          </g>
          <rect x="28" y="10" width="4" height="34" rx="2" fill="#5c3d2e" />
        </svg>
      ))}

      {/* birds */}
      {!night && (
      <svg className="kid-birds" viewBox="0 0 120 40">
        {[
          [10, 20],
          [45, 8],
          [80, 24],
        ].map(([x, y]) => (
          <path key={x} d={`M ${x} ${y} q 8 -8 16 0 q 8 -8 16 0`} fill="none" stroke="#5c6b8a" strokeWidth="3" strokeLinecap="round" />
        ))}
      </svg>
      )}
    </div>
  );
}

const SAYINGS = [
  "You are a superstar! ⭐",
  "Learning is fun! 📚",
  "Let's play and learn! 🎈",
  "You can do it! 💪",
  "Wow, you are so clever! 🌟",
  "High five! ✋",
];

export function KidMascot() {
  const [line, setLine] = useState(-1);
  const [hop, setHop] = useState(0);
  const greetKey = useGreetingKey();
  const [hello, emoji] = GREETINGS[greetKey];
  const [saved] = useState(readSavedName);
  const [childName, setChildName] = useState(saved.fresh ? saved.name : "");
  const [askName, setAskName] = useState(!saved.fresh);
  const greetingText = childName ? `${hello}, ${childName}!` : `${hello}!`;

  useGreetingSound(greetingText, Boolean(childName) && !askName, greetKey, childName);

  const saveChildName = (name) => {
    const changed = childName && name !== childName;
    saveName(name);
    setChildName(name);
    setAskName(false);
    setLine(-1);
    setHop((value) => value + 1);
    // the first greeting plays by itself; a new name is greeted at once
    if (changed) {
      greetedThisVisit = true;
      greetOutLoud(`${hello}, ${name}!`, greetKey, name);
    }
  };

  const tap = () => {
    setLine((value) => (value + 1) % SAYINGS.length);
    setHop((value) => value + 1);
  };

  return (
    <div className="kid-mascot-row">
      <button type="button" className="kid-mascot" onClick={tap} aria-label="Talk to Ollie the owl" key={hop}>
        <svg viewBox="0 0 120 130">
          {/* feet */}
          <g fill="#ff9f43">
            <ellipse cx="46" cy="124" rx="10" ry="5" />
            <ellipse cx="74" cy="124" rx="10" ry="5" />
          </g>
          {/* wings */}
          <ellipse className="kid-wing-left" cx="22" cy="80" rx="13" ry="28" fill="#7950f2" />
          <ellipse className="kid-wing-right" cx="98" cy="80" rx="13" ry="28" fill="#7950f2" />
          {/* body */}
          <ellipse cx="60" cy="78" rx="42" ry="46" fill="#9775fa" />
          <ellipse cx="60" cy="92" rx="27" ry="28" fill="#e5dbff" />
          <g stroke="#b197fc" strokeWidth="2.5" fill="none" strokeLinecap="round">
            <path d="M 48 86 q 4 4 8 0" />
            <path d="M 64 86 q 4 4 8 0" />
            <path d="M 56 98 q 4 4 8 0" />
          </g>
          {/* ear tufts */}
          <path d="M 26 44 L 22 20 L 44 36 Z" fill="#7950f2" />
          <path d="M 94 44 L 98 20 L 76 36 Z" fill="#7950f2" />
          {/* eyes */}
          <circle cx="44" cy="56" r="17" fill="#fff" />
          <circle cx="76" cy="56" r="17" fill="#fff" />
          <g className="kid-eyes">
            <circle cx="46" cy="58" r="8" fill="#2b1a5e" />
            <circle cx="74" cy="58" r="8" fill="#2b1a5e" />
            <circle cx="49" cy="55" r="3" fill="#fff" />
            <circle cx="77" cy="55" r="3" fill="#fff" />
          </g>
          {/* beak and cheeks */}
          <path d="M 54 70 L 66 70 L 60 80 Z" fill="#ffa94d" />
          <circle cx="32" cy="72" r="5" fill="#ff8fab" opacity="0.6" />
          <circle cx="88" cy="72" r="5" fill="#ff8fab" opacity="0.6" />
          {/* little school cap */}
          <path d="M 34 30 L 60 18 L 86 30 L 60 42 Z" fill="#2b1a5e" />
          <rect x="52" y="30" width="16" height="10" fill="#2b1a5e" />
          <line x1="86" y1="30" x2="88" y2="46" stroke="#ffd43b" strokeWidth="2.5" />
          <circle cx="88" cy="48" r="3.5" fill="#ffd43b" />
        </svg>
      </button>

      <div className="kid-bubble-wrap">
        <div className="kid-bubble" key={`b${line}`}>
          {line < 0 ? (
            <>
              <b>{greetingText}</b> {emoji}
            </>
          ) : (
            SAYINGS[line]
          )}
        </div>
        <button type="button" className="kid-change-name" onClick={() => setAskName(true)}>
          ✏️ Change name
        </button>
      </div>

      {askName && (
        <NameDialog
          startName={childName || saved.name}
          canCancel={Boolean(childName)}
          onSave={saveChildName}
          onCancel={() => setAskName(false)}
        />
      )}
    </div>
  );
}

/* ---------- East / West on the home page ----------
   East is on the right, West on the left (like a map).
   The sun rises on the East side in the morning, is right
   overhead in the afternoon and sets on the West side. */

const SUN_LINES = {
  morning: "🌅 Morning: the sun rises in the EAST",
  afternoon: "☀️ Afternoon: the sun is high up, right over our head",
  evening: "🌇 Evening: the sun sets in the WEST",
  night: "🌙 Night: the sun has set in the West. Moon is out!",
};

function SignPost({ side, word, telugu, sunHere }) {
  return (
    <div className={`kid-post kid-post-${side} ${sunHere ? "kid-post-sun" : ""}`}>
      <div className="kid-post-board">
        {side === "west" && <span className="kid-post-arrow">←</span>}
        <span>
          <b>{word}</b>
          <small>{telugu}</small>
        </span>
        {side === "east" && <span className="kid-post-arrow">→</span>}
      </div>
      <div className="kid-post-stick" />
    </div>
  );
}

// the two signs stand on the hills in the bottom corners
export function KidDirections({ period }) {
  return (
    <div className="kid-directions" aria-hidden="true">
      <SignPost side="west" word="WEST" telugu="పడమర" sunHere={period === "evening"} />
      <SignPost side="east" word="EAST" telugu="తూర్పు" sunHere={period === "morning"} />
    </div>
  );
}

// the sentence about the sun sits under the cards, in the page,
// so the cards never cover it
export function KidSunLine({ period }) {
  return <p className="kid-sun-line">{SUN_LINES[period]}</p>;
}