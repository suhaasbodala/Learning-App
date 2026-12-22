import React, { useMemo } from "react";

/* =====================================================
   PLANNER → SCREEN: THE LIVE SKY
   Linked to the clock (minute of the day):
   • the sky colour changes: dawn, bright day, sunset, dusk, night
   • the sun rises in the EAST (left side) at 6:00, is overhead
     at 12:00 and sets in the WEST (right side) at about 6:15 PM.
     Left to right, like the hands of a clock across the top – and
     what you really see in India when you stand facing South.
   • after sunset the stars come out and the moon crosses the sky
   • clouds float by in the day
   Picture size: 1000 × 560, horizon at y = 440.
===================================================== */

const W = 1000;
const HORIZON = 440;

// sky colours (top, bottom) at minutes of the day; colours in between are mixed
const SKY = [
  [0, "#05061a", "#141a3a"],
  [300, "#0a0f2e", "#1f2a5a"],
  [345, "#2b2f6b", "#e08a6b"],
  [390, "#5aa7e8", "#ffd6a5"],
  [480, "#4aa3f0", "#bfe6ff"],
  [720, "#2f8fe8", "#a8dcff"],
  [900, "#3f95e6", "#c4e4ff"],
  [1020, "#5b8fd6", "#ffd59e"],
  [1080, "#6a5acd", "#ff9a6b"],
  [1125, "#2e2a6b", "#c0607a"],
  [1170, "#101640", "#2a2f6b"],
  [1320, "#070a24", "#171d45"],
  [1440, "#05061a", "#141a3a"],
];

const SUNRISE = 360; // 6:00
const SUNSET = 1095; // 6:15 PM
const MOONRISE = 1110; // 6:30 PM
const MOON_HOURS = 660; // sets at 5:30 next morning

const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const [x, y] = [hex(a), hex(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
};
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

export function skyAt(minute) {
  for (let i = 0; i < SKY.length - 1; i += 1) {
    const [from, top1, bottom1] = SKY[i];
    const [to, top2, bottom2] = SKY[i + 1];
    if (minute >= from && minute <= to) {
      const t = (minute - from) / (to - from);
      return { top: mix(top1, top2, t), bottom: mix(bottom1, bottom2, t) };
    }
  }
  return { top: SKY[0][1], bottom: SKY[0][2] };
}

// position on an arc from the East (left) to the West (right); t = 0 … 1
// (kept away from the edges so it is never cut off on narrower screens)
const arc = (t, height) => ({
  x: 150 + (W - 300) * t,
  y: HORIZON - Math.sin(Math.PI * t) * height,
});

// stars stay in the same places (a fixed pattern, not random each time)
const STARS = Array.from({ length: 70 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.123;
  return {
    x: Math.round((a - Math.floor(a)) * W),
    y: Math.round((b - Math.floor(b)) * (HORIZON - 70)) + 10,
    r: i % 9 === 0 ? 2.6 : i % 3 === 0 ? 1.8 : 1.2,
    delay: (i % 7) * 0.45,
  };
});

export function skyInfo(minute) {
  const sunT = (minute - SUNRISE) / (SUNSET - SUNRISE);
  const sunUp = sunT >= -0.03 && sunT <= 1.03;
  const sunHeight = sunUp ? Math.sin(Math.PI * clamp(sunT)) : 0;
  const moonT = ((minute - MOONRISE + 1440) % 1440) / MOON_HOURS;
  const moonUp = moonT <= 1;

  // stars fade in after sunset (6:30 – 7:30 PM) and out before sunrise (5:00 – 6:00)
  let stars = 0;
  if (minute >= 1110 || minute < 300) stars = minute >= 1110 ? clamp((minute - 1110) / 60) : 1;
  else if (minute < 360) stars = clamp((360 - minute) / 60);

  return { sunT, sunUp, sunHeight, moonT, moonUp, stars, daylight: clamp(sunHeight * 3) };
}

// upright screens show the whole picture at the bottom (fit = "meet");
// the empty space above is filled with the sky colour by the screen
export default function PlannerSky({ minute, fit = "slice" }) {
  const sky = skyAt(minute);
  const info = skyInfo(minute);
  const sun = arc(clamp(info.sunT, -0.03, 1.03), 360);
  const moon = arc(info.moonT, 330);

  // the sun is orange near the horizon and pale yellow high up
  const sunColour = mix("#ff8a3d", "#fff3b0", clamp(info.sunHeight * 1.4));
  const night = 1 - info.daylight;
  const hillBack = mix("#8fd07a", "#1c3326", night);
  const hillFront = mix("#62b25c", "#10241a", night);
  const signText = mix("#3b2a14", "#e8eaf6", night);
  const ids = useMemo(() => `pssky${Math.random().toString(36).slice(2, 8)}`, []);

  return (
    <svg
      className="ps-sky-scene"
      viewBox={`0 0 ${W} 560`}
      preserveAspectRatio={fit === "meet" ? "xMidYMax meet" : "xMidYMid slice"}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${ids}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
        <radialGradient id={`${ids}-glow`}>
          <stop offset="0" stopColor={sunColour} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={sunColour} stopOpacity="0.25" />
          <stop offset="1" stopColor={sunColour} stopOpacity="0" />
        </radialGradient>
        <mask id={`${ids}-crescent`}>
          <circle r="34" fill="#ffffff" />
          <circle cx="14" cy="-9" r="30" fill="#000000" />
        </mask>
        <radialGradient id={`${ids}-moonglow`}>
          <stop offset="0" stopColor="#fff8d6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff8d6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width={W} height="560" fill={`url(#${ids}-sky)`} />

      {/* stars */}
      <g opacity={info.stars}>
        {STARS.map((star, index) => (
          <circle
            key={index}
            cx={star.x}
            cy={star.y}
            r={star.r}
            className="ps-star"
            style={{ animationDelay: `${star.delay}s` }}
          />
        ))}
      </g>

      {/* moon */}
      {info.moonUp && (
        <g transform={`translate(${moon.x} ${moon.y})`} opacity={clamp(info.stars * 1.2)}>
          <circle r="90" fill={`url(#${ids}-moonglow)`} />
          <circle r="34" fill="#fdf6d8" mask={`url(#${ids}-crescent)`} />
        </g>
      )}

      {/* sun */}
      {info.sunUp && (
        <g transform={`translate(${sun.x} ${sun.y})`}>
          <circle r="120" fill={`url(#${ids}-glow)`} />
          <g className="ps-sun-rays" stroke={sunColour} strokeWidth="5" strokeLinecap="round" opacity="0.8">
            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i * Math.PI) / 6;
              return (
                <line
                  key={i}
                  x1={Math.cos(angle) * 50}
                  y1={Math.sin(angle) * 50}
                  x2={Math.cos(angle) * 66}
                  y2={Math.sin(angle) * 66}
                />
              );
            })}
          </g>
          <circle r="40" fill={sunColour} />
        </g>
      )}

      {/* clouds in the day */}
      <g opacity={clamp(info.daylight * 0.9 + 0.05)} className="ps-clouds">
        <g className="ps-cloud ps-cloud-1">
          <ellipse cx="180" cy="120" rx="70" ry="24" fill="#ffffff" opacity="0.85" />
          <ellipse cx="215" cy="104" rx="42" ry="26" fill="#ffffff" opacity="0.85" />
        </g>
        <g className="ps-cloud ps-cloud-2">
          <ellipse cx="760" cy="80" rx="80" ry="22" fill="#ffffff" opacity="0.75" />
          <ellipse cx="730" cy="66" rx="44" ry="24" fill="#ffffff" opacity="0.75" />
        </g>
      </g>

      {/* hills (the sun goes down behind them) */}
      <path
        d={`M0 ${HORIZON} Q 160 395 330 430 T 660 420 T 1000 425 L 1000 560 L 0 560 Z`}
        fill={hillBack}
      />
      <path d={`M0 470 Q 250 430 520 470 T 1000 460 L 1000 560 L 0 560 Z`} fill={hillFront} />

      {/* East (left) and West (right) signs */}
      <g className="ps-sign" transform="translate(150 456)">
        <rect x="18" y="0" width="8" height="70" fill="#8b5a2b" />
        <path d="M0 -6 L120 -6 L120 40 L0 40 L-18 17 Z" fill="#fff4d6" stroke="#8b5a2b" strokeWidth="3" />
        <text x="54" y="14" textAnchor="middle" fontSize="20" fontWeight="900" fill="#7c2d12">
          ← EAST
        </text>
        <text x="54" y="34" textAnchor="middle" fontSize="16" fontWeight="800" fill="#7c2d12">
          తూర్పు
        </text>
      </g>
      <g className="ps-sign" transform="translate(728 456)">
        <rect x="94" y="0" width="8" height="70" fill="#8b5a2b" />
        <path d="M0 -6 L120 -6 L138 17 L120 40 L0 40 Z" fill="#fff4d6" stroke="#8b5a2b" strokeWidth="3" />
        <text x="62" y="14" textAnchor="middle" fontSize="20" fontWeight="900" fill="#7c2d12">
          WEST →
        </text>
        <text x="62" y="34" textAnchor="middle" fontSize="16" fontWeight="800" fill="#7c2d12">
          పడమర
        </text>
      </g>
      <text x={W / 2} y="545" textAnchor="middle" fontSize="15" fontWeight="700" fill={signText} opacity="0.75">
        Sun rises in the East · sets in the West
      </text>
    </svg>
  );
}