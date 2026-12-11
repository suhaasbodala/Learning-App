import React, { useState } from "react";

/* =====================================================
   KID HOME DECORATIONS (home page only)
   KidSky    – sun, rainbow, balloons, butterflies and birds
               floating behind the cards
   KidMascot – a friendly owl that greets the child;
               tap it and it says something new
   Styles are in KidTheme.css (kid- classes).
===================================================== */

export function KidSky() {
  return (
    <div className="kid-sky" aria-hidden="true">
      {/* sun */}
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

      {/* rainbow */}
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
      {["kid-fly-1", "kid-fly-2"].map((name, index) => (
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
      <svg className="kid-birds" viewBox="0 0 120 40">
        {[
          [10, 20],
          [45, 8],
          [80, 24],
        ].map(([x, y]) => (
          <path key={x} d={`M ${x} ${y} q 8 -8 16 0 q 8 -8 16 0`} fill="none" stroke="#5c6b8a" strokeWidth="3" strokeLinecap="round" />
        ))}
      </svg>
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

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning!";
  if (hour < 17) return "Good afternoon!";
  return "Good evening!";
}

export function KidMascot() {
  const [line, setLine] = useState(-1);
  const [hop, setHop] = useState(0);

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

      <div className="kid-bubble" key={`b${line}`}>
        {line < 0 ? (
          <>
            <b>{greeting()}</b> I'm Ollie the owl. What shall we learn today? 🎈
          </>
        ) : (
          SAYINGS[line]
        )}
      </div>
    </div>
  );
}