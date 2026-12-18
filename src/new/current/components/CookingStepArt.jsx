import React from "react";

/* =====================================================
   COOKING – ONE SMALL ANIMATION FOR EACH STEP
   art names come from cookingRecipes.js (step.art).
   All pictures are 320 × 220; the moving parts are animated
   with CSS in Cooking.css (classes starting with "ck-").
===================================================== */

const Table = () => (
  <g>
    <rect x="0" y="188" width="320" height="32" fill="#f3d9b1" />
    <rect x="0" y="186" width="320" height="6" fill="#e2b77c" />
  </g>
);

// the kettle, drawn around (0, 0); water shows in the little window
function Kettle({ water = 0.2, waterClass = "", onBase = false, light = "", label = true }) {
  return (
    <g>
      {onBase && (
        <g>
          <rect x="-48" y="40" width="96" height="14" rx="5" fill="#475569" />
          <circle cx="30" cy="47" r="4" className={`ck-light ${light}`} />
        </g>
      )}
      <path
        d="M -38 40 L -32 -20 Q -30 -31 -19 -31 L 19 -31 Q 30 -31 32 -20 L 38 40 Z"
        fill="#e8edf3"
        stroke="#94a3b8"
        strokeWidth="3"
      />
      <path d="M -34 -8 L -58 -28 L -53 -33 L -30 -17 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
      <path
        d="M 31 -18 Q 64 -12 58 18 Q 54 34 37 30"
        fill="none"
        stroke="#475569"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <ellipse cx="0" cy="-32" rx="22" ry="6" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="0" cy="-40" r="5" fill="#475569" />
      {/* water window */}
      <rect x="-27" y="-12" width="12" height="46" rx="4" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
      <rect
        x="-26"
        y={33 - 44 * water}
        width="10"
        height={44 * water}
        rx="3"
        fill="#60a5fa"
        className={waterClass}
      />
      {label && (
        <text x="-12" y="-7" fontSize="6" fontWeight="700" fill="#64748b">
          MAX
        </text>
      )}
    </g>
  );
}

// a glass drawn around (0, 0) with a drink filling "level" (0 – 1)
function Glass({ level = 0, colour = "#bfe3ff", liquidClass = "", children }) {
  const clipId = `ck-glass-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const top = 40 - 76 * level;
  return (
    <g>
      <clipPath id={clipId}>
        <path d="M -24 -38 L 24 -38 L 19 40 L -19 40 Z" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <rect x="-30" y={top} width="60" height={80} fill={colour} className={liquidClass} />
        {children}
      </g>
      <path
        d="M -24 -38 L 24 -38 L 19 40 L -19 40 Z"
        fill="rgba(255,255,255,0.25)"
        stroke="#7cb4e8"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M -15 -28 L -12 28" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </g>
  );
}

const Steam = ({ x, y }) => (
  <g className="ck-steam" transform={`translate(${x} ${y})`}>
    <path d="M 0 0 q -8 -12 0 -24 q 8 -12 0 -24" />
    <path d="M 14 -4 q -8 -12 0 -24 q 8 -12 0 -24" />
    <path d="M -14 -4 q -8 -12 0 -24 q 8 -12 0 -24" />
  </g>
);

const Badge = ({ text, x = 236, y = 20, colour = "#fb923c" }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-2" y="-14" width={text.length * 7.4 + 18} height="24" rx="12" fill={colour} />
    <text x="7" y="3" fontSize="12" fontWeight="800" fill="#ffffff">
      {text}
    </text>
  </g>
);

/* ---------- the steps ---------- */

function Wash() {
  return (
    <g>
      <Table />
      {/* tap */}
      <path d="M 120 20 L 190 20 Q 200 20 200 30 L 200 46" fill="none" stroke="#94a3b8" strokeWidth="12" strokeLinecap="round" />
      <rect x="150" y="8" width="20" height="10" rx="3" fill="#64748b" />
      {/* water */}
      <g className="ck-falling">
        <line x1="194" y1="56" x2="194" y2="72" />
        <line x1="200" y1="60" x2="200" y2="80" />
        <line x1="206" y1="56" x2="206" y2="72" />
      </g>
      {/* hands */}
      <g className="ck-rub">
        <ellipse cx="184" cy="120" rx="34" ry="20" fill="#f6c59f" stroke="#d99a6c" strokeWidth="2" transform="rotate(-18 184 120)" />
        <ellipse cx="214" cy="126" rx="34" ry="20" fill="#f3b88d" stroke="#d99a6c" strokeWidth="2" transform="rotate(18 214 126)" />
      </g>
      {/* soap bubbles */}
      <g className="ck-bubbles">
        <circle cx="170" cy="104" r="7" />
        <circle cx="226" cy="100" r="5" />
        <circle cx="200" cy="96" r="9" />
        <circle cx="240" cy="112" r="4" />
      </g>
      {/* soap */}
      <rect x="60" y="160" width="52" height="26" rx="12" fill="#f9a8d4" stroke="#ec4899" strokeWidth="2" />
      <text x="70" y="178" fontSize="11" fontWeight="800" fill="#9d174d">
        SOAP
      </text>
    </g>
  );
}

function TakeKettle() {
  return (
    <g>
      <Table />
      <g className="ck-slide-in">
        <g transform="translate(170 130)">
          <Kettle water={0} />
        </g>
      </g>
      <Badge text="Empty & cold" x={18} y={24} colour="#38bdf8" />
    </g>
  );
}

function PourWater() {
  return (
    <g>
      <Table />
      <g transform="translate(110 134)">
        <Kettle water={0.65} waterClass="ck-fill-window" />
      </g>
      {/* jug pouring */}
      <g transform="rotate(-38 236 70)">
        <path d="M 210 40 L 262 40 L 258 110 L 214 110 Z" fill="rgba(219,234,254,0.8)" stroke="#60a5fa" strokeWidth="3" />
        <rect x="214" y="70" width="44" height="40" fill="#93c5fd" />
        <path d="M 262 54 Q 282 60 278 82 Q 276 96 260 96" fill="none" stroke="#60a5fa" strokeWidth="5" />
      </g>
      <path className="ck-stream" d="M 172 50 Q 140 60 104 100" fill="none" stroke="#60a5fa" strokeWidth="6" strokeLinecap="round" />
      <Badge text="Not above MAX" x={14} y={24} colour="#f97316" />
    </g>
  );
}

function SwitchOn() {
  return (
    <g>
      <Table />
      <g transform="translate(130 128)">
        <Kettle water={0.65} onBase light="ck-light-on" />
      </g>
      {/* wall socket and plug */}
      <rect x="244" y="96" width="48" height="56" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="258" y="110" width="20" height="22" rx="4" fill="#334155" />
      <rect className="ck-switch" x="262" y="104" width="12" height="8" rx="2" />
      <path d="M 268 134 Q 268 170 200 176 Q 172 178 170 178" fill="none" stroke="#334155" strokeWidth="4" />
      {/* finger pressing */}
      <g className="ck-press">
        <rect x="262" y="66" width="12" height="34" rx="6" fill="#f6c59f" stroke="#d99a6c" strokeWidth="2" />
      </g>
      <Badge text="Dry hands only" x={14} y={24} colour="#f97316" />
    </g>
  );
}

function Boil() {
  return (
    <g>
      <Table />
      <g className="ck-shake">
        <g transform="translate(150 128)">
          <Kettle water={0.65} onBase light="ck-light-on ck-light-steady" />
        </g>
        {/* bubbles in the window */}
        <g className="ck-window-bubbles">
          <circle cx="129" cy="150" r="2" />
          <circle cx="132" cy="156" r="1.6" />
          <circle cx="128" cy="160" r="1.4" />
        </g>
      </g>
      <Steam x={96} y={92} />
      {/* waiting sand timer */}
      <g className="ck-timer" transform="translate(262 70)">
        <path d="M -16 -26 L 16 -26 L 2 0 L 16 26 L -16 26 L -2 0 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="3" strokeLinejoin="round" />
        <path d="M -8 20 L 8 20 L 0 10 Z" fill="#f59e0b" />
      </g>
      <Badge text="HOT! Don't touch" x={14} y={24} colour="#ef4444" />
    </g>
  );
}

function PourIntoGlass() {
  return (
    <g>
      <Table />
      <g transform="translate(210 140)">
        <Glass level={0.5} liquidClass="ck-glass-fill" />
      </g>
      {/* kettle turned round (spout on the right) and tipped towards the glass */}
      <g transform="translate(110 84) rotate(35) scale(-1 1)">
        <Kettle water={0.4} label={false} />
      </g>
      <path className="ck-stream ck-stream-hot" d="M 176 92 Q 198 94 206 128" fill="none" strokeWidth="6" strokeLinecap="round" />
      <Steam x={210} y={92} />
      <Badge text="Amma helps" x={214} y={24} colour="#8b5cf6" />
    </g>
  );
}

function Lemon() {
  return (
    <g>
      <Table />
      <g transform="translate(160 146)">
        <Glass level={0.5} liquidClass="ck-glass-tint" colour="#d8f0ff" />
      </g>
      {/* lemon half being squeezed */}
      <g className="ck-squeeze">
        <g transform="translate(160 58)">
          <path d="M -34 0 A 34 34 0 0 0 34 0 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
          <path d="M -26 2 A 26 26 0 0 0 26 2 Z" fill="#fef9c3" />
          <path d="M 0 2 L 0 26 M 0 2 L -18 18 M 0 2 L 18 18" stroke="#facc15" strokeWidth="3" />
          {/* fingers */}
          <rect x="-46" y="-14" width="22" height="14" rx="7" fill="#f6c59f" stroke="#d99a6c" strokeWidth="2" />
          <rect x="24" y="-14" width="22" height="14" rx="7" fill="#f6c59f" stroke="#d99a6c" strokeWidth="2" />
        </g>
      </g>
      <g className="ck-drops">
        <ellipse cx="152" cy="94" rx="3" ry="5" />
        <ellipse cx="164" cy="100" rx="3" ry="5" />
        <ellipse cx="158" cy="90" rx="2.5" ry="4" />
      </g>
      {/* knife is for grown-ups */}
      <g transform="translate(30 170)">
        <rect x="0" y="0" width="34" height="9" rx="4" fill="#78350f" />
        <path d="M 34 0 L 82 2 Q 86 6 82 9 L 34 9 Z" fill="#cbd5e1" stroke="#94a3b8" />
      </g>
      <Badge text="Knife: grown-ups" x={14} y={24} colour="#ef4444" />
    </g>
  );
}

function Honey() {
  return (
    <g>
      <Table />
      <g transform="translate(150 146)">
        <Glass level={0.55} liquidClass="ck-honey-tint" colour="#e7f5d0" />
      </g>
      {/* spoon with honey */}
      <g className="ck-spoon-tilt">
        <rect x="160" y="40" width="80" height="7" rx="3" fill="#94a3b8" transform="rotate(-12 160 44)" />
        <ellipse cx="156" cy="46" rx="16" ry="9" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
        <ellipse cx="156" cy="45" rx="11" ry="5" fill="#f59e0b" />
      </g>
      <g className="ck-honey-drop">
        <path d="M 151 60 Q 151 52 155 46 Q 159 52 159 60 A 4 4 0 0 1 151 60 Z" fill="#f59e0b" />
      </g>
      {/* honey jar */}
      <g transform="translate(262 150)">
        <rect x="-26" y="-30" width="52" height="66" rx="14" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
        <rect x="-22" y="-42" width="44" height="14" rx="5" fill="#b45309" />
        <text x="-19" y="10" fontSize="13" fontWeight="800" fill="#7c2d12">
          HONEY
        </text>
      </g>
      <Badge text="Only 1 spoon" x={14} y={24} colour="#f59e0b" />
    </g>
  );
}

function Stir() {
  return (
    <g>
      <Table />
      <g transform="translate(160 140)">
        <Glass level={0.55} colour="#f7e6a6">
          <g className="ck-swirl">
            <ellipse cx="0" cy="10" rx="14" ry="5" fill="none" stroke="#e2b93b" strokeWidth="2.5" strokeDasharray="8 6" />
            <ellipse cx="0" cy="22" rx="10" ry="4" fill="none" stroke="#e2b93b" strokeWidth="2" strokeDasharray="6 6" />
          </g>
        </Glass>
      </g>
      <g className="ck-stir-spoon">
        <rect x="156" y="30" width="7" height="118" rx="3" fill="#94a3b8" />
        <ellipse cx="159.5" cy="150" rx="8" ry="5" fill="#cbd5e1" />
      </g>
      <Badge text="Slowly" x={14} y={24} colour="#10b981" />
    </g>
  );
}

function Serve() {
  return (
    <g>
      <Table />
      {/* tray */}
      <g className="ck-serve">
        <rect x="90" y="178" width="140" height="10" rx="5" fill="#a16207" />
        <g transform="translate(160 136)">
          <Glass level={0.6} colour="#f7e6a6" />
          {/* lemon slice on the rim */}
          <g transform="translate(20 -38)">
            <circle r="13" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
            <circle r="9" fill="#fef9c3" />
            <path d="M 0 -9 L 0 9 M -9 0 L 9 0 M -6 -6 L 6 6 M -6 6 L 6 -6" stroke="#facc15" strokeWidth="1.5" />
          </g>
        </g>
      </g>
      <g className="ck-sparkles">
        <text x="78" y="84" fontSize="22">
          ✨
        </text>
        <text x="222" y="70" fontSize="18">
          ✨
        </text>
        <text x="236" y="132" fontSize="14">
          ⭐
        </text>
      </g>
      <Badge text="Ready!" x={18} y={24} colour="#16a34a" />
    </g>
  );
}

function Intro() {
  return (
    <g>
      <Table />
      <g transform="translate(150 136)">
        <Glass level={0.6} colour="#f7e6a6" />
        <g transform="translate(20 -38)">
          <circle r="13" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
          <circle r="9" fill="#fef9c3" />
        </g>
      </g>
      <g className="ck-bob">
        <circle cx="60" cy="160" r="24" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
        <path d="M 60 136 q 8 -12 18 -10" fill="none" stroke="#16a34a" strokeWidth="4" />
      </g>
      <g transform="translate(252 150)">
        <rect x="-24" y="-28" width="48" height="62" rx="13" fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
        <rect x="-20" y="-40" width="40" height="13" rx="5" fill="#b45309" />
      </g>
      <Steam x={150} y={88} />
    </g>
  );
}

const ART = {
  intro: Intro,
  wash: Wash,
  kettle: TakeKettle,
  water: PourWater,
  switch: SwitchOn,
  boil: Boil,
  pour: PourIntoGlass,
  lemon: Lemon,
  honey: Honey,
  stir: Stir,
  serve: Serve,
};

export default function CookingStepArt({ art }) {
  const Picture = ART[art] || Intro;
  return (
    <svg className="ck-art" viewBox="0 0 320 220" role="img" aria-hidden="true">
      <rect x="0" y="0" width="320" height="220" fill="#fff8ec" />
      {/* key makes the animation start again on every step */}
      <g key={art}>
        <Picture />
      </g>
    </svg>
  );
}