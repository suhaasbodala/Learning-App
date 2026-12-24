import React from "react";

/* =====================================================
   BEDTIME STORIES – a small picture cover for each story.
   The scene and colours come from the story's id, so a story
   always keeps the same cover.
===================================================== */

const COLOURS = [
  { sky: "#23366f", glow: "#4b63a8", far: "#1b2a58", near: "#121d40", light: "#ffd98a" },
  { sky: "#1f4d5c", glow: "#3f8088", far: "#17404c", near: "#0e2c36", light: "#ffe3a6" },
  { sky: "#5a3558", glow: "#a8607a", far: "#452845", near: "#2d1a30", light: "#ffcf9e" },
  { sky: "#7a4432", glow: "#cf8154", far: "#5c3228", near: "#3a1f1b", light: "#ffe1a8" },
  { sky: "#2e4a3a", glow: "#5f8a63", far: "#243b2f", near: "#16261f", light: "#fbe6a2" },
];

const STARS = [
  [22, 26, 1.5], [52, 44, 1], [78, 20, 1.2], [104, 52, 1], [128, 24, 1.6],
  [150, 62, 1], [178, 34, 1.3], [38, 72, 1], [92, 84, 1], [184, 82, 1.2],
];

function Hills({ c }) {
  return (
    <>
      <circle cx="142" cy="58" r="25" fill={c.light} />
      <circle cx="153" cy="50" r="22" fill={c.sky} />
      <path d="M0 138 Q50 98 104 132 T200 118 V200 H0Z" fill={c.far} />
      <path d="M0 168 Q62 128 122 160 T200 152 V200 H0Z" fill={c.near} />
    </>
  );
}

function House({ c }) {
  return (
    <>
      <circle cx="46" cy="52" r="17" fill={c.light} />
      <path d="M0 150 Q100 112 200 150 V200 H0Z" fill={c.far} />
      <path d="M78 146 V104 L108 78 L138 104 V146Z" fill={c.near} />
      <path d="M120 86 V70 H129 V94Z" fill={c.near} />
      <rect x="99" y="106" width="18" height="18" rx="2" fill={c.light} />
      <path d="M108 106 V124 M99 115 H117" stroke={c.near} strokeWidth="2" />
      <path d="M0 176 Q90 142 200 172 V200 H0Z" fill={c.near} />
    </>
  );
}

function Boat({ c }) {
  return (
    <>
      <circle cx="100" cy="62" r="24" fill={c.light} />
      <rect y="126" width="200" height="74" fill={c.far} />
      <path d="M84 140 H116 M78 152 H122 M88 164 H112" stroke={c.light} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M98 74 V118 L136 118Z" fill="#fff" opacity="0.92" />
      <path d="M94 84 V118 H70Z" fill="#fff" opacity="0.72" />
      <path d="M60 122 H142 Q134 142 116 142 H84 Q68 142 60 122Z" fill={c.near} />
    </>
  );
}

function Forest({ c }) {
  const tree = (x, y, size, colour) => (
    <path
      key={`${x}-${y}`}
      d={`M${x} ${y - size} L${x + size * 0.36} ${y - size * 0.42} H${x + size * 0.18} L${x + size * 0.46} ${y} H${
        x - size * 0.46
      } L${x - size * 0.18} ${y - size * 0.42} H${x - size * 0.36}Z`}
      fill={colour}
    />
  );
  return (
    <>
      <circle cx="60" cy="54" r="20" fill={c.light} />
      {[[24, 152, 62], [66, 148, 54], [112, 150, 66], [156, 148, 58], [190, 152, 64]].map(([x, y, s]) => tree(x, y, s, c.far))}
      <rect y="150" width="200" height="50" fill={c.far} />
      {[[6, 190, 78], [48, 192, 62], [140, 192, 74], [184, 190, 88]].map(([x, y, s]) => tree(x, y, s, c.near))}
      <rect y="186" width="200" height="14" fill={c.near} />
    </>
  );
}

function Mountains({ c }) {
  return (
    <>
      <circle cx="150" cy="46" r="17" fill={c.light} />
      <path d="M-10 160 L58 74 L118 160Z" fill={c.far} />
      <path d="M58 74 L76 100 L64 108 L54 98 L42 106 L39 98Z" fill="#fff" opacity="0.85" />
      <path d="M72 170 L136 92 L214 170Z" fill={c.near} />
      <path d="M136 92 L153 111 L141 118 L132 110 L122 116 L119 112Z" fill="#fff" opacity="0.72" />
      <rect y="158" width="200" height="42" fill={c.near} />
    </>
  );
}

const SCENES = [Hills, House, Boat, Forest, Mountains];

export default function StoryCover({ id }) {
  const number = Math.abs(Math.floor(Number(id) / 7)) || 0;
  const Scene = SCENES[number % SCENES.length];
  const c = COLOURS[Math.floor(number / SCENES.length) % COLOURS.length];
  const glow = `bs-glow-${id}`;

  return (
    <svg className="bs-cover" viewBox="0 0 200 200" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={glow} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky} />
          <stop offset="0.8" stopColor={c.glow} />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${glow})`} />
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity="0.75" />
      ))}
      <Scene c={c} />
    </svg>
  );
}