import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import "./SnakeLadder.css";

/* =====================================================
   SNAKE & LADDER
   - Play vs Computer (Robo) or with family (2–4 players)
   - Players are little children walking on the board
   - A snake opens its mouth, swallows the player, you see the
     bump travel down its body and the player pops out at the tail
   - A ladder: the player climbs it step by step
   - 3D dice; roll a 6 → roll again; you need the exact number
     to reach 100
   - Sounds and voice (can be switched off)
   Everything is drawn with SVG, no extra packages.
===================================================== */

/* ---------- board ---------- */

const CELL = 100;
const BOARD = CELL * 10;

const LADDERS = [
  [3, 22],
  [8, 30],
  [28, 55],
  [36, 57],
  [51, 72],
  [71, 92],
  [80, 99],
];

const SNAKES = [
  { head: 25, tail: 5, colours: ["#43a047", "#1b5e20", "#c5e1a5"] },
  { head: 47, tail: 26, colours: ["#ef6c00", "#8d3b00", "#ffe0b2"] },
  { head: 63, tail: 18, colours: ["#8e24aa", "#4a148c", "#e1bee7"] },
  { head: 87, tail: 66, colours: ["#e53935", "#7f0000", "#ffcdd2"] },
  { head: 95, tail: 75, colours: ["#1e88e5", "#0d3c78", "#bbdefb"] },
  { head: 98, tail: 79, colours: ["#fbc02d", "#7a5c00", "#fff9c4"] },
];

const LADDER_FROM = Object.fromEntries(LADDERS.map(([from, to], index) => [from, { to, index }]));
const SNAKE_AT = Object.fromEntries(SNAKES.map((snake, index) => [snake.head, { ...snake, index }]));

const cellCenter = (number) => {
  const row = Math.floor((number - 1) / 10);
  let col = (number - 1) % 10;
  if (row % 2 === 1) col = 9 - col;
  return { x: col * CELL + CELL / 2, y: (9 - row) * CELL + CELL / 2 };
};

const CELL_COLOURS = ["#ffe066", "#ff8787", "#74c0fc", "#8ce99a", "#ffa94d", "#b197fc"];

/* ---------- maths helpers ---------- */

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// pseudo random but always the same for one snake
const seeded = (seed) => () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};

/* ---------- snake shape ---------- */

function buildSnake(snake, index) {
  const head = cellCenter(snake.head);
  const tail = cellCenter(snake.tail);
  const dx = tail.x - head.x;
  const dy = tail.y - head.y;
  const length = Math.hypot(dx, dy);
  const nx = -dy / length;
  const ny = dx / length;
  const random = seeded(index * 77 + 13);
  const waves = Math.max(1.5, Math.round((length / 210) * 2) / 2);
  const amplitude = Math.min(48, 26 + length / 22) * (random() > 0.5 ? 1 : -1);

  const SAMPLES = 90;
  const spine = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const t = i / SAMPLES;
    const envelope = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.08)), 0.7);
    const wave = Math.sin(t * waves * Math.PI * 2) * amplitude * envelope;
    spine.push({ x: head.x + dx * t + nx * wave, y: head.y + dy * t + ny * wave, t });
  }

  // width: thick near the head, thin at the tail
  const widthAt = (t) => 8 + 32 * Math.pow(1 - t, 0.7);

  const left = [];
  const right = [];
  spine.forEach((point, i) => {
    const before = spine[Math.max(0, i - 1)];
    const after = spine[Math.min(spine.length - 1, i + 1)];
    const tx = after.x - before.x;
    const ty = after.y - before.y;
    const tl = Math.hypot(tx, ty) || 1;
    const px = -ty / tl;
    const py = tx / tl;
    const w = widthAt(point.t) / 2;
    point.px = px;
    point.py = py;
    point.angle = Math.atan2(ty, tx);
    point.w = w * 2;
    left.push(`${(point.x + px * w).toFixed(1)},${(point.y + py * w).toFixed(1)}`);
    right.push(`${(point.x - px * w).toFixed(1)},${(point.y - py * w).toFixed(1)}`);
  });

  const outline = `M ${left.join(" L ")} L ${right.reverse().join(" L ")} Z`;

  // pattern spots along the back
  const spots = [];
  for (let i = 6; i < spine.length - 4; i += 3) {
    const p = spine[i];
    spots.push({ x: p.x, y: p.y, angle: (p.angle * 180) / Math.PI, size: p.w * 0.32, i });
  }

  // head direction: from the body toward the head
  const neck = spine[4];
  const headAngle = (Math.atan2(head.y - neck.y, head.x - neck.x) * 180) / Math.PI;

  return { ...snake, index, spine, outline, spots, head, tail, headAngle };
}

/* ---------- sounds (made in the browser) ---------- */

let audio = null;
const getAudio = () => {
  try {
    if (!audio) {
      const Context = window.AudioContext || window.webkitAudioContext;
      audio = Context ? new Context() : null;
    }
    if (audio && audio.state === "suspended") audio.resume();
  } catch (error) {
    audio = null;
  }
  return audio;
};

function tone(frequency, start, duration, type = "sine", volume = 0.2, slideTo) {
  const context = getAudio();
  if (!context) return;
  const at = context.currentTime + start;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + duration);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

function noise(start, duration, volume = 0.3, filterFrequency = 3000, type = "bandpass") {
  const context = getAudio();
  if (!context) return;
  const at = context.currentTime + start;
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * duration), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFrequency;
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(at);
}

const SOUND = {
  dice: () => {
    for (let i = 0; i < 7; i += 1) noise(i * 0.09, 0.06, 0.35, 1800 + Math.random() * 1500);
  },
  step: (count) => tone(420 + count * 45, 0, 0.12, "triangle", 0.18),
  rung: (count) => tone(330 * Math.pow(2, (count % 12) / 12), 0, 0.16, "sine", 0.2),
  hiss: () => {
    noise(0, 1.1, 0.25, 5200, "highpass");
    tone(520, 0.25, 1.0, "sawtooth", 0.06, 110);
  },
  gulp: () => tone(180, 0, 0.25, "sine", 0.3, 70),
  pop: () => tone(300, 0, 0.18, "square", 0.08, 900),
  six: () => [660, 880, 1100].forEach((f, i) => tone(f, i * 0.08, 0.15, "triangle", 0.15)),
  win: () =>
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone(f, i * 0.16, i === 5 ? 0.7 : 0.2, "triangle", 0.22)
    ),
  lose: () => [392, 370, 349, 330].forEach((f, i) => tone(f, i * 0.32, 0.36, "triangle", 0.16)),
  nope: () => tone(220, 0, 0.25, "square", 0.06, 160),
};

/* ---------- voice ---------- */

function say(text) {
  try {
    const speech = window.speechSynthesis;
    if (!speech) return;
    const voices = speech.getVoices();
    const voice = voices.find((v) => v.lang === "en-IN") || voices.find((v) => /^en/i.test(v.lang));
    const line = new SpeechSynthesisUtterance(text);
    if (voice) line.voice = voice;
    line.rate = 0.95;
    line.pitch = 1.1;
    speech.cancel();
    speech.speak(line);
  } catch (error) {
    // voice is optional
  }
}

const childName = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem("kid-name") || "null");
    if (saved && saved.name) return saved.name;
  } catch (error) {
    // no name saved
  }
  return "Suhaas";
};

/* ---------- drawings ---------- */

const PLAYER_COLOURS = [
  { shirt: "#e53935", shorts: "#1e3a8a", hair: "#2b1a10", name: "Red" },
  { shirt: "#1e88e5", shorts: "#3e2723", hair: "#3b2416", name: "Blue" },
  { shirt: "#43a047", shorts: "#263238", hair: "#1a120b", name: "Green" },
  { shirt: "#fdd835", shorts: "#4a148c", hair: "#4e342e", name: "Yellow" },
];

// a little child, feet at (0, 0)
function KidFigure({ look, pose, phase }) {
  const swing = pose === "walk" ? Math.sin(phase * Math.PI * 2) * 6 : 0;
  const climb = pose === "climb";
  const armL = climb ? (Math.sin(phase * Math.PI) > 0 ? -30 : -22) : 10 + swing;
  const armR = climb ? (Math.sin(phase * Math.PI) > 0 ? -22 : -30) : 10 - swing;
  return (
    <g>
      {/* legs */}
      <rect x={-9} y={-24 + (climb ? Math.max(0, swing) : 0)} width="7" height="22" rx="3" fill="#c98a5a" transform={`rotate(${swing} -5 -24)`} />
      <rect x={2} y={-24} width="7" height="22" rx="3" fill="#c98a5a" transform={`rotate(${-swing} 5 -24)`} />
      <ellipse cx="-5" cy="-2" rx="6" ry="3.5" fill="#3e2723" transform={`rotate(${swing} -5 -24)`} />
      <ellipse cx="6" cy="-2" rx="6" ry="3.5" fill="#3e2723" transform={`rotate(${-swing} 5 -24)`} />
      {/* shorts */}
      <path d="M -12 -32 L 12 -32 L 12 -20 L 1 -20 L 0 -24 L -1 -20 L -12 -20 Z" fill={look.shorts} />
      {/* arms */}
      <rect x="-17" y="-50" width="6" height="20" rx="3" fill="#c98a5a" transform={`rotate(${armL} -14 -48)`} />
      <rect x="11" y="-50" width="6" height="20" rx="3" fill="#c98a5a" transform={`rotate(${-armR} 14 -48)`} />
      {/* shirt */}
      <rect x="-13" y="-54" width="26" height="26" rx="8" fill={look.shirt} />
      <rect x="-13" y="-54" width="26" height="9" rx="4" fill="#fff" opacity="0.18" />
      {/* head */}
      <circle cx="0" cy="-66" r="13" fill="#d69b6c" />
      <path d="M -13 -68 Q -12 -82 0 -81 Q 13 -82 13 -68 Q 8 -74 0 -73 Q -8 -74 -13 -68 Z" fill={look.hair} />
      {pose === "dizzy" ? (
        <g stroke="#2b1a10" strokeWidth="1.8" strokeLinecap="round">
          <path d="M -7 -68 l 4 4 M -3 -68 l -4 4" />
          <path d="M 3 -68 l 4 4 M 7 -68 l -4 4" />
        </g>
      ) : (
        <g fill="#2b1a10">
          <circle cx="-5" cy="-66" r="2" />
          <circle cx="5" cy="-66" r="2" />
        </g>
      )}
      <path
        d={pose === "dizzy" ? "M -4 -59 q 4 -3 8 0" : "M -5 -60 q 5 5 10 0"}
        fill="none"
        stroke="#8a3324"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="-9" cy="-61" r="2.4" fill="#ff8a80" opacity="0.6" />
      <circle cx="9" cy="-61" r="2.4" fill="#ff8a80" opacity="0.6" />
    </g>
  );
}

// Robo, the computer player, feet at (0, 0)
function RobotFigure({ pose, phase }) {
  const swing = pose === "walk" ? Math.sin(phase * Math.PI * 2) * 5 : 0;
  const climb = pose === "climb";
  return (
    <g>
      <rect x="-9" y="-22" width="7" height="20" rx="2" fill="#78909c" transform={`rotate(${swing} -5 -22)`} />
      <rect x="2" y="-22" width="7" height="20" rx="2" fill="#78909c" transform={`rotate(${-swing} 5 -22)`} />
      <rect x="-18" y="-48" width="6" height="18" rx="3" fill="#90a4ae" transform={`rotate(${climb ? -160 : 12 + swing} -15 -46)`} />
      <rect x="12" y="-48" width="6" height="18" rx="3" fill="#90a4ae" transform={`rotate(${climb ? 160 : -12 - swing} 15 -46)`} />
      <rect x="-14" y="-50" width="28" height="30" rx="6" fill="#5c7cfa" />
      <circle cx="0" cy="-36" r="5" fill="#ffd43b" />
      <rect x="-14" y="-80" width="28" height="24" rx="7" fill="#b0bec5" />
      <rect x="-10" y="-74" width="20" height="11" rx="5" fill="#263238" />
      {pose === "dizzy" ? (
        <g stroke="#ff6b6b" strokeWidth="1.6">
          <path d="M -7 -71 l 4 4 M -3 -71 l -4 4 M 3 -71 l 4 4 M 7 -71 l -4 4" />
        </g>
      ) : (
        <g fill="#69db7c">
          <circle cx="-4.5" cy="-68.5" r="2.6" />
          <circle cx="4.5" cy="-68.5" r="2.6" />
        </g>
      )}
      <line x1="0" y1="-80" x2="0" y2="-88" stroke="#78909c" strokeWidth="2" />
      <circle cx="0" cy="-90" r="3" fill="#ff6b6b" />
    </g>
  );
}

function Ladder({ from, to, index }) {
  const a = cellCenter(from);
  const b = cellCenter(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const rungs = Math.max(3, Math.floor((length - 20) / 30));
  return (
    <g transform={`translate(${a.x} ${a.y}) rotate(${angle})`}>
      <g transform="translate(5 7)" opacity="0.28">
        <rect x="-6" y="-21" width={length + 12} height="9" rx="4" fill="#000" />
        <rect x="-6" y="12" width={length + 12} height="9" rx="4" fill="#000" />
      </g>
      {Array.from({ length: rungs }, (_, i) => {
        const x = 10 + ((length - 20) * (i + 0.5)) / rungs;
        return <rect key={i} x={x - 4} y="-16" width="8" height="32" rx="3" fill={`url(#sl-wood-rung)`} stroke="#6d3f17" strokeWidth="1" />;
      })}
      <rect x="-6" y="-21" width={length + 12} height="9" rx="4" fill={`url(#sl-wood-${index % 2})`} stroke="#5d3412" strokeWidth="1.2" />
      <rect x="-6" y="12" width={length + 12} height="9" rx="4" fill={`url(#sl-wood-${index % 2})`} stroke="#5d3412" strokeWidth="1.2" />
    </g>
  );
}

function SnakeBody({ snake }) {
  const [main, dark, belly] = snake.colours;
  return (
    <g>
      <path d={snake.outline} fill="#000" opacity="0.25" transform="translate(6 9)" filter="url(#sl-soft)" />
      <path d={snake.outline} fill={main} stroke={dark} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={snake.outline} fill={`url(#sl-sheen)`} />
      {snake.spots.map((spot) =>
        spot.i % 2 === 0 ? (
          <ellipse
            key={spot.i}
            cx={spot.x}
            cy={spot.y}
            rx={spot.size * 1.25}
            ry={spot.size * 0.9}
            fill={dark}
            opacity="0.7"
            transform={`rotate(${spot.angle} ${spot.x} ${spot.y})`}
          />
        ) : (
          <circle key={spot.i} cx={spot.x} cy={spot.y} r={spot.size * 0.45} fill={belly} opacity="0.85" />
        )
      )}
    </g>
  );
}

function SnakeHead({ snake, open }) {
  const [main, dark] = snake.colours;
  const jaw = open * 38;
  return (
    <g transform={`translate(${snake.head.x} ${snake.head.y}) rotate(${snake.headAngle}) scale(1.3)`}>
      <ellipse cx="2" cy="3" rx="30" ry="22" fill="#000" opacity="0.22" transform="translate(5 7)" />
      {/* inside of the mouth */}
      {open > 0.05 && <ellipse cx="14" cy="0" rx={10 + open * 12} ry={6 + open * 16} fill="#5b0e16" />}
      {/* lower jaw */}
      <g transform={`rotate(${jaw} -12 0)`}>
        <path d="M -16 0 Q -14 20 10 18 Q 30 14 32 0 Z" fill={main} stroke={dark} strokeWidth="2.5" />
      </g>
      {/* upper jaw */}
      <g transform={`rotate(${-jaw} -12 0)`}>
        <path d="M -16 0 Q -14 -20 10 -18 Q 30 -14 32 0 Z" fill={main} stroke={dark} strokeWidth="2.5" />
        <path d="M -10 -4 Q 6 -16 26 -4" fill="none" stroke="#fff" strokeWidth="3" opacity="0.25" strokeLinecap="round" />
        <circle cx="26" cy="-4" r="1.6" fill={dark} />
        <circle cx="26" cy="4" r="1.6" fill={dark} />
        {/* eyes */}
        <g>
          <circle cx="6" cy="-11" r="7" fill="#fffde7" stroke={dark} strokeWidth="1.5" />
          <circle cx="6" cy="11" r="7" fill="#fffde7" stroke={dark} strokeWidth="1.5" />
          <ellipse cx="8" cy="-11" rx="2" ry="5" fill="#111" />
          <ellipse cx="8" cy="11" rx="2" ry="5" fill="#111" />
          <circle cx="5" cy="-13" r="1.6" fill="#fff" />
          <circle cx="5" cy="9" r="1.6" fill="#fff" />
        </g>
      </g>
      {/* tongue */}
      {open < 0.05 && (
        <path className="sl-tongue" d="M 30 0 L 46 0 L 52 -5 M 46 0 L 52 5" fill="none" stroke="#e53935" strokeWidth="2.6" strokeLinecap="round" />
      )}
    </g>
  );
}

function Dice({ value, spin, rolling, onRoll, disabled, highlight }) {
  const pips = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[26, 26], [50, 50], [74, 74]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
    6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
  };
  const face = (n, cls) => (
    <div className={`sl-face ${cls}`} key={n}>
      <svg viewBox="0 0 100 100">
        {pips[n].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="9.5" fill={n === 1 ? "#e53935" : "#222"} />
        ))}
      </svg>
    </div>
  );
  return (
    <button
      type="button"
      className={`sl-dice-button ${highlight ? "sl-dice-ready" : ""}`}
      onClick={onRoll}
      disabled={disabled}
      aria-label={value ? `Dice shows ${value}. Roll the dice` : "Roll the dice"}
    >
      <div className={`sl-dice-scene ${rolling ? "sl-dice-rolling" : ""}`}>
        <div className="sl-cube" style={{ transform: `rotateX(${spin.x}deg) rotateY(${spin.y}deg)` }}>
          {face(1, "sl-face-front")}
          {face(6, "sl-face-rear")}
          {face(3, "sl-face-right")}
          {face(4, "sl-face-left")}
          {face(2, "sl-face-top")}
          {face(5, "sl-face-bottom")}
        </div>
      </div>
    </button>
  );
}

const FACE_TURN = {
  1: { x: 0, y: 0 },
  6: { x: 0, y: 180 },
  3: { x: 0, y: -90 },
  4: { x: 0, y: 90 },
  2: { x: -90, y: 0 },
  5: { x: 90, y: 0 },
};

/* ---------- the game ---------- */

function Setup({ onStart, onExit }) {
  const name = useMemo(childName, []);
  const [mode, setMode] = useState(null);
  const [count, setCount] = useState(2);
  const [names, setNames] = useState([name, "Player 2", "Player 3", "Player 4"]);

  if (mode === "family") {
    return (
      <div className="sl-setup">
        <button type="button" className="sl-back" onClick={() => setMode(null)}>
          ← BACK
        </button>
        <h1 className="sl-title">Play with Family</h1>
        <p className="sl-setup-text">How many players?</p>
        <div className="sl-count-row">
          {[2, 3, 4].map((n) => (
            <button key={n} type="button" className={`sl-count ${count === n ? "sl-count-on" : ""}`} onClick={() => setCount(n)}>
              {n}
            </button>
          ))}
        </div>
        <div className="sl-name-list">
          {Array.from({ length: count }, (_, i) => (
            <label key={i} className="sl-name-row">
              <svg viewBox="-24 -96 48 100" className="sl-name-figure" aria-hidden="true">
                <KidFigure look={PLAYER_COLOURS[i]} pose="stand" phase={0} />
              </svg>
              <input
                value={names[i]}
                maxLength={14}
                onChange={(event) => setNames((list) => list.map((v, k) => (k === i ? event.target.value : v)))}
                aria-label={`Player ${i + 1} name`}
              />
            </label>
          ))}
        </div>
        <button
          type="button"
          className="sl-start"
          onClick={() =>
            onStart(
              names.slice(0, count).map((n, i) => ({
                name: n.trim() || `Player ${i + 1}`,
                look: PLAYER_COLOURS[i],
                cpu: false,
              }))
            )
          }
        >
          Start Game 🎲
        </button>
      </div>
    );
  }

  return (
    <div className="sl-setup">
      <button type="button" className="sl-back" onClick={onExit}>
        ← BACK
      </button>
      <h1 className="sl-title">🐍 Snake &amp; Ladder 🪜</h1>
      <p className="sl-setup-text">Climb the ladders, run from the snakes, reach 100 first!</p>
      <div className="sl-mode-row">
        <button
          type="button"
          className="sl-mode sl-mode-cpu"
          onClick={() =>
            onStart([
              { name, look: PLAYER_COLOURS[0], cpu: false },
              { name: "Robo", robot: true, cpu: true },
            ])
          }
        >
          <svg viewBox="-60 -100 120 104" aria-hidden="true">
            <g transform="translate(-24 0)">
              <KidFigure look={PLAYER_COLOURS[0]} pose="stand" phase={0} />
            </g>
            <g transform="translate(26 0)">
              <RobotFigure pose="stand" phase={0} />
            </g>
          </svg>
          <b>{name} vs Robo</b>
          <span>Can you beat the computer?</span>
        </button>
        <button type="button" className="sl-mode sl-mode-family" onClick={() => setMode("family")}>
          <svg viewBox="-80 -100 160 104" aria-hidden="true">
            {PLAYER_COLOURS.map((look, i) => (
              <g key={look.name} transform={`translate(${-54 + i * 36} 0)`}>
                <KidFigure look={look} pose="stand" phase={0} />
              </g>
            ))}
          </svg>
          <b>Play with Family</b>
          <span>2 to 4 players, take turns</span>
        </button>
      </div>
    </div>
  );
}

function Game({ players, onExit, onRestart }) {
  const snakes = useMemo(() => SNAKES.map(buildSnake), []);
  const start = cellCenter(1); // everybody waits on START
  const [tokens, setTokens] = useState(() =>
    players.map(() => ({ cell: 0, x: start.x - 8, y: start.y - 6, scale: 1, pose: "stand", phase: 0, hidden: false }))
  );
  const [turn, setTurn] = useState(0);
  const [busy, setBusy] = useState(false);
  const [dice, setDice] = useState({ value: 0, spin: { x: -20, y: 25 }, rolling: false });
  const [message, setMessage] = useState({ text: `${players[0].name}, tap the dice to start!`, mood: "info" });
  const [mouth, setMouth] = useState({ snake: -1, open: 0 });
  const [bulge, setBulge] = useState(null);
  const [winner, setWinner] = useState(null);
  const [sound, setSound] = useState(true);
  const [pop, setPop] = useState(null);

  const positions = useRef(players.map(() => 0));
  const turnRef = useRef(0);
  const soundRef = useRef(true);
  const alive = useRef(true);
  const busyRef = useRef(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      try {
        window.speechSynthesis && window.speechSynthesis.cancel();
      } catch (error) {
        // nothing
      }
    };
  }, []);

  useEffect(() => {
    soundRef.current = sound;
    if (!sound) {
      try {
        window.speechSynthesis && window.speechSynthesis.cancel();
      } catch (error) {
        // nothing
      }
    }
  }, [sound]);

  const play = useCallback((name, arg) => {
    if (soundRef.current && SOUND[name]) SOUND[name](arg);
  }, []);

  const speak = useCallback((text) => {
    if (soundRef.current) say(text);
  }, []);

  const tween = useCallback(
    (ms, onFrame) =>
      new Promise((resolve) => {
        const begin = performance.now();
        const frame = (now) => {
          if (!alive.current) return resolve();
          const t = Math.min(1, (now - begin) / ms);
          onFrame(t);
          if (t < 1) requestAnimationFrame(frame);
          else resolve();
        };
        requestAnimationFrame(frame);
      }),
    []
  );

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const patch = useCallback((index, values) => {
    setTokens((list) => list.map((token, i) => (i === index ? { ...token, ...values } : token)));
  }, []);

  /* --- moves --- */

  const hop = useCallback(
    async (index, fromCell, toCell, count) => {
      const a = fromCell === 0 ? { x: start.x - 8, y: start.y - 6 } : cellCenter(fromCell);
      const b = cellCenter(toCell);
      play("step", count);
      await tween(240, (t) => {
        const e = ease(t);
        patch(index, { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) - Math.sin(Math.PI * t) * 30, pose: "walk", phase: t, cell: toCell });
      });
      setPop({ cell: toCell, n: count, key: `${index}-${toCell}-${Date.now()}` });
    },
    [patch, play, start.x, start.y, tween]
  );

  const climb = useCallback(
    async (index, from, to) => {
      const a = cellCenter(from);
      const b = cellCenter(to);
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const rungs = Math.max(3, Math.floor((length - 20) / 30));
      let lastRung = -1;
      await tween(Math.max(1400, length * 7), (t) => {
        const rung = Math.floor(t * rungs);
        if (rung !== lastRung) {
          lastRung = rung;
          play("rung", rung);
        }
        const stepT = (t * rungs) % 1;
        const along = (rung + ease(stepT)) / rungs;
        patch(index, { x: lerp(a.x, b.x, along), y: lerp(a.y, b.y, along), pose: "climb", phase: rung, cell: to });
      });
      patch(index, { pose: "stand" });
    },
    [patch, play, tween]
  );

  const swallow = useCallback(
    async (index, snake) => {
      const built = snakes[snake.index];
      // into the mouth
      const head = built.head;
      const angle = (built.headAngle * Math.PI) / 180;
      // the figure's middle is about 36 above its feet; feet are drawn 34 below y
      const mouthX = head.x + Math.cos(angle) * 16;
      const mouthY = head.y + Math.sin(angle) * 16 - 34;
      const frontX = head.x + Math.cos(angle) * 58;
      const frontY = head.y + Math.sin(angle) * 58 - 34 + 36;
      const startX = head.x;
      const startY = head.y;
      await tween(300, (t) => {
        const e = ease(t);
        patch(index, { x: lerp(startX, frontX, e), y: lerp(startY, frontY, e), pose: "walk", phase: t });
      });
      patch(index, { pose: "stand" });
      play("hiss");
      await tween(500, (t) => setMouth({ snake: snake.index, open: ease(t) }));
      await wait(250);
      await tween(650, (t) => {
        const e = ease(t);
        const scale = 1 - e * 0.95;
        patch(index, { x: lerp(frontX, mouthX, e), y: lerp(frontY, mouthY + 36 * scale, e), scale });
      });
      patch(index, { hidden: true, scale: 0 });
      play("gulp");
      await tween(300, (t) => setMouth({ snake: snake.index, open: 1 - ease(t) }));
      // the bump travels down to the tail
      await tween(1900, (t) => setBulge({ snake: snake.index, t: ease(t), colour: snake.colours[0], dark: snake.colours[1] }));
      setBulge(null);
      // out at the tail, a bit dizzy
      const tail = cellCenter(snake.tail);
      play("pop");
      patch(index, { hidden: false, x: tail.x, y: tail.y, cell: snake.tail, pose: "dizzy", scale: 0 });
      await tween(500, (t) => patch(index, { scale: 0.3 + 0.7 * ease(t) }));
      await wait(900);
      patch(index, { pose: "stand", scale: 1 });
      setMouth({ snake: -1, open: 0 });
    },
    [patch, play, snakes, tween]
  );

  /* --- one turn --- */

  const nextTurn = useCallback(
    (index) => {
      turnRef.current = index;
      setTurn(index);
    },
    []
  );

  const roll = useCallback(async () => {
    if (busyRef.current || winner) return;
    busyRef.current = true;
    setBusy(true);
    getAudio();

    const index = turnRef.current;
    const player = players[index];
    const value = 1 + Math.floor(Math.random() * 6);

    // spin the dice
    play("dice");
    setDice((d) => {
      const base = FACE_TURN[value];
      const turnsX = Math.ceil((d.spin.x + 720) / 360) * 360;
      const turnsY = Math.ceil((d.spin.y + 720) / 360) * 360;
      return { value, rolling: true, spin: { x: turnsX + base.x, y: turnsY + base.y } };
    });
    await wait(950);
    if (!alive.current) return;
    setDice((d) => ({ ...d, rolling: false }));

    const from = positions.current[index];
    const target = from + value;

    if (target > 100) {
      play("nope");
      const need = 100 - from;
      setMessage({ text: `${player.name} rolled ${value}. Need exactly ${need} to reach 100!`, mood: "sad" });
      if (!player.cpu) speak(`So close! You need exactly ${need}.`);
      await wait(1300);
    } else {
      setMessage({ text: `${player.name} rolled ${value}!`, mood: "info" });
      for (let cell = from + 1; cell <= target; cell += 1) {
        // eslint-disable-next-line no-await-in-loop
        await hop(index, cell - 1, cell, cell - from);
        if (!alive.current) return;
      }
      patch(index, { pose: "stand", phase: 0 });
      let landed = target;

      if (LADDER_FROM[landed]) {
        const { to } = LADDER_FROM[landed];
        setMessage({ text: `Yay! ${player.name} found a ladder! Climb up to ${to}! 🪜`, mood: "happy" });
        if (!player.cpu) speak(`Yay! A ladder! Climb up, ${player.name}!`);
        await wait(350);
        await climb(index, landed, to);
        landed = to;
      } else if (SNAKE_AT[landed]) {
        const snake = SNAKE_AT[landed];
        setMessage({ text: `Oh no! The snake swallowed ${player.name}! Down to ${snake.tail} 🐍`, mood: "sad" });
        if (!player.cpu) speak(`Oh no! The snake got you!`);
        await wait(250);
        await swallow(index, snake);
        landed = snake.tail;
      }

      positions.current[index] = landed;
      if (!alive.current) return;

      if (landed === 100) {
        setWinner(player);
        setMessage({ text: `${player.name} reached 100!`, mood: "happy" });
        if (player.cpu) {
          play("lose");
          speak(`Robo won this time. Let's play again, you can beat Robo!`);
        } else {
          play("win");
          speak(`Hurray! ${player.name} wins!`);
          const end = Date.now() + 2200;
          const burst = () => {
            confetti({ particleCount: 60, spread: 80, startVelocity: 45, origin: { x: Math.random(), y: 0.6 } });
            if (Date.now() < end && alive.current) setTimeout(burst, 260);
          };
          burst();
        }
        busyRef.current = false;
        setBusy(false);
        return;
      }
    }

    // six → roll again
    let next = (index + 1) % players.length;
    if (value === 6 && target <= 100) {
      next = index;
      play("six");
      setMessage({ text: `${player.name} rolled a 6! Roll again! 🎉`, mood: "happy" });
      if (!player.cpu) speak("Six! Roll again!");
      await wait(700);
    } else {
      const nextPlayer = players[next];
      const gap = Math.max(...positions.current) - positions.current[next];
      if (!nextPlayer.cpu && players.some((p) => p.cpu) && gap >= 15) {
        setMessage({ text: `${nextPlayer.name}, Robo is ahead! Catch up! 💪`, mood: "info" });
        speak(`Come on ${nextPlayer.name}, catch Robo!`);
      } else {
        setMessage({ text: `${nextPlayer.name}'s turn${nextPlayer.cpu ? "..." : " — tap the dice!"}`, mood: "info" });
        if (!nextPlayer.cpu && players.length > 1 && next !== index) speak(`${nextPlayer.name}'s turn`);
      }
    }

    nextTurn(next);
    busyRef.current = false;
    setBusy(false);
  }, [climb, hop, nextTurn, patch, play, players, speak, swallow, winner]);

  // the computer rolls by itself
  useEffect(() => {
    if (winner || busy || !players[turn].cpu) return undefined;
    const timer = setTimeout(() => roll(), 1000);
    return () => clearTimeout(timer);
  }, [busy, players, roll, turn, winner]);

  /* --- drawing --- */

  const bulgeDraw = useMemo(() => {
    if (!bulge) return null;
    const built = snakes[bulge.snake];
    const i = Math.min(built.spine.length - 1, Math.max(3, Math.round(bulge.t * (built.spine.length - 1))));
    const p = built.spine[i];
    return { x: p.x, y: p.y, w: p.w, angle: (p.angle * 180) / Math.PI, colour: bulge.colour, dark: bulge.dark };
  }, [bulge, snakes]);

  // players standing on the same square stand side by side
  const offsets = useMemo(() => {
    const groups = {};
    tokens.forEach((token, i) => {
      const key = token.hidden ? `h${i}` : `${Math.round(token.x / 25)}-${Math.round(token.y / 25)}`;
      (groups[key] = groups[key] || []).push(i);
    });
    const result = tokens.map(() => 0);
    Object.values(groups).forEach((list) => {
      list.forEach((playerIndex, k) => {
        result[playerIndex] = (k - (list.length - 1) / 2) * 22;
      });
    });
    return result;
  }, [tokens]);

  const board = useMemo(
    () => (
      <g>
        {Array.from({ length: 100 }, (_, i) => {
          const n = i + 1;
          const c = cellCenter(n);
          const row = Math.floor((n - 1) / 10);
          const colour = (n + row) % 2 === 0 ? "#fffaf0" : CELL_COLOURS[(n + row * 3) % CELL_COLOURS.length];
          return (
            <g key={n}>
              <rect x={c.x - 50} y={c.y - 50} width="100" height="100" fill={colour} />
              <rect x={c.x - 50} y={c.y - 50} width="100" height="100" fill="url(#sl-cell-shade)" />
              <text x={c.x - 42} y={c.y - 30} className="sl-num">
                {n}
              </text>
            </g>
          );
        })}
        <g stroke="#fff" strokeOpacity="0.7" strokeWidth="2">
          {Array.from({ length: 11 }, (_, i) => (
            <g key={i}>
              <line x1={i * 100} y1="0" x2={i * 100} y2={BOARD} />
              <line x1="0" y1={i * 100} x2={BOARD} y2={i * 100} />
            </g>
          ))}
        </g>
        {/* start and finish */}
        <text x={cellCenter(1).x} y={cellCenter(1).y + 36} className="sl-mark">
          START
        </text>
        <text x={cellCenter(100).x} y={cellCenter(100).y + 28} className="sl-trophy">
          🏆
        </text>
      </g>
    ),
    []
  );

  const ladders = useMemo(() => LADDERS.map(([from, to], i) => <Ladder key={from} from={from} to={to} index={i} />), []);
  const snakeBodies = useMemo(() => snakes.map((snake) => <SnakeBody key={snake.head} snake={snake} />), [snakes]);

  const current = players[turn];
  const yourTurn = !current.cpu && !busy && !winner;

  return (
    <div className="sl-game">
      <div className="sl-topbar">
        <button type="button" className="sl-back" onClick={onExit}>
          ← BACK
        </button>
        <button type="button" className="sl-sound" onClick={() => setSound((s) => !s)} aria-pressed={sound}>
          {sound ? "🔊 Sound on" : "🔈 Sound off"}
        </button>
      </div>

      <div className="sl-layout">
        <div className="sl-board-wrap">
          <svg className="sl-board" viewBox={`-40 -40 ${BOARD + 80} ${BOARD + 80}`} role="img" aria-label="Snake and ladder board">
            <defs>
              <linearGradient id="sl-frame" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#a0662f" />
                <stop offset="0.5" stopColor="#7a4a1f" />
                <stop offset="1" stopColor="#5b3412" />
              </linearGradient>
              <radialGradient id="sl-cell-shade" cx="0.35" cy="0.3" r="0.9">
                <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
                <stop offset="1" stopColor="#000" stopOpacity="0.1" />
              </radialGradient>
              <linearGradient id="sl-wood-0" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e0a463" />
                <stop offset="1" stopColor="#9c5d25" />
              </linearGradient>
              <linearGradient id="sl-wood-1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#d79755" />
                <stop offset="1" stopColor="#8a4f1c" />
              </linearGradient>
              <linearGradient id="sl-wood-rung" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#c98544" />
                <stop offset="1" stopColor="#f0be82" />
              </linearGradient>
              <linearGradient id="sl-sheen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.15" />
              </linearGradient>
              <filter id="sl-soft" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>

            <rect x="-40" y="-40" width={BOARD + 80} height={BOARD + 80} rx="34" fill="url(#sl-frame)" />
            <rect x="-14" y="-14" width={BOARD + 28} height={BOARD + 28} rx="16" fill="#4e2c0e" opacity="0.5" />
            {board}

            {ladders}
            {snakeBodies}

            {bulgeDraw && (
              <g transform={`translate(${bulgeDraw.x} ${bulgeDraw.y}) rotate(${bulgeDraw.angle})`}>
                <ellipse rx={bulgeDraw.w * 0.75 + 8} ry={bulgeDraw.w / 2 + 9} fill={bulgeDraw.colour} stroke={bulgeDraw.dark} strokeWidth="2.5" />
                <ellipse rx={bulgeDraw.w * 0.45 + 3} ry={bulgeDraw.w * 0.2 + 3} cx="-2" cy="-4" fill="#fff" opacity="0.3" />
              </g>
            )}

            {snakes.map((snake) => (
              <SnakeHead key={snake.head} snake={snake} open={mouth.snake === snake.index ? mouth.open : 0} />
            ))}

            {pop && (
              <text key={pop.key} x={cellCenter(pop.cell).x} y={cellCenter(pop.cell).y - 50} className="sl-step-pop">
                {pop.n}
              </text>
            )}

            {tokens.map((token, i) =>
              token.hidden ? null : (
                <g
                  key={i}
                  transform={`translate(${token.x + offsets[i]} ${token.y + 34}) scale(${token.scale * 0.9})`}
                  className={i === turn && !winner ? "sl-token sl-token-turn" : "sl-token"}
                >
                  <ellipse cx="0" cy="0" rx="18" ry="6" fill="#000" opacity="0.25" />
                  {i === turn && !winner && token.pose === "stand" && (
                    <ellipse cx="0" cy="0" rx="24" ry="9" fill="none" stroke="#fff" strokeWidth="3" className="sl-turn-ring" />
                  )}
                  {players[i].robot ? (
                    <RobotFigure pose={token.pose} phase={token.phase} />
                  ) : (
                    <KidFigure look={players[i].look} pose={token.pose} phase={token.phase} />
                  )}
                  {token.pose === "dizzy" && (
                    <g className="sl-stars">
                      <text x="-22" y="-84">⭐</text>
                      <text x="8" y="-90">✨</text>
                    </g>
                  )}
                </g>
              )
            )}
          </svg>
        </div>

        <aside className="sl-panel">
          <div className="sl-race">
            {players.map((player, i) => (
              <div key={i} className={`sl-racer ${i === turn && !winner ? "sl-racer-turn" : ""}`}>
                <svg viewBox="-24 -96 48 100" aria-hidden="true">
                  {player.robot ? <RobotFigure pose="stand" phase={0} /> : <KidFigure look={player.look} pose="stand" phase={0} />}
                </svg>
                <div className="sl-racer-info">
                  <b>{player.name}</b>
                  <div className="sl-track">
                    <div
                      className="sl-track-fill"
                      style={{
                        width: `${Math.max(2, tokens[i].cell)}%`,
                        background: player.robot ? "#5c7cfa" : player.look.shirt,
                      }}
                    />
                  </div>
                </div>
                <span className="sl-racer-cell">{tokens[i].cell || "–"}</span>
              </div>
            ))}
          </div>

          <div className={`sl-message sl-message-${message.mood}`} key={message.text}>
            {message.text}
          </div>

          <Dice
            value={dice.value}
            spin={dice.spin}
            rolling={dice.rolling}
            onRoll={roll}
            disabled={!yourTurn}
            highlight={yourTurn}
          />
          <p className="sl-hint">{yourTurn ? `${current.name}, tap the dice!` : winner ? "" : current.cpu ? "Robo is playing..." : "Wait..."}</p>
        </aside>
      </div>

      {winner && (
        <div className="sl-win-overlay">
          <div className={`sl-win-card ${winner.cpu ? "sl-win-cpu" : ""}`}>
            <div className="sl-win-big">{winner.cpu ? "🤖" : "🏆"}</div>
            <h2>{winner.cpu ? "Robo won this time!" : `${winner.name} wins!`}</h2>
            <p>{winner.cpu ? "So close! Play again — you can beat Robo! 💪" : "Super! You reached 100 first! ⭐⭐⭐"}</p>
            <div className="sl-win-buttons">
              <button type="button" className="sl-start" onClick={onRestart}>
                🔁 Play again
              </button>
              <button type="button" className="sl-secondary" onClick={onExit}>
                Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SnakeLadder({ onExit }) {
  const [players, setPlayers] = useState(null);
  const [round, setRound] = useState(0);

  return (
    <div className="sl-root">
      <div className="sl-stage">
        {players ? (
          <Game key={round} players={players} onExit={() => setPlayers(null)} onRestart={() => setRound((r) => r + 1)} />
        ) : (
          <Setup onStart={setPlayers} onExit={onExit} />
        )}
      </div>
    </div>
  );
}