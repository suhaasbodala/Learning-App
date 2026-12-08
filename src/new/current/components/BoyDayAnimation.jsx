import React from "react";
import "./BoyDayAnimation.css";

/* =========================================================
   BOY'S DAY – ANIMATED CARTOON SCENES

   One small cartoon for every part of the boy's routine.
   The sky in the windows (and outside) uses the same
   colours as the "Watch the Day Change" sky, and the wall
   clocks show the time on the big clock, so the child sees
   the time, the light and the activity together.

   Animations use SVG <animate>; each scene restarts when
   the activity changes (the <svg> gets a new key).
========================================================= */

const SKIN = "#d79a63";
const HAIR = "#2b1b10";
const ADULT_SKIN = "#c98b5a";

const OUTFITS = {
  pajama: { top: "#8fb8e8", bottom: "#6f97cf", dots: true },
  uniform: { top: "#fdfdfd", bottom: "#24406e", tie: true },
  home: { top: "#ff9f43", bottom: "#3d5a80" },
  bath: { top: SKIN, bottom: "#5dade2" },
};

const pts = (frame) => frame.map((point) => point.join(",")).join(" ");
const loop = (frames) => [...frames, frames[0]];

/* -------------------------------------------
   ARM: shoulder -> elbow -> hand
   frames = list of [shoulder, elbow, hand]
------------------------------------------- */

function Arm({ frames, dur = "1.2s", sleeve, skin = SKIN, hold }) {
  const first = frames[0];
  const moving = frames.length > 1;
  const all = loop(frames);
  const sleeveFrame = (frame) => {
    const [shoulder, elbow] = frame;
    return [
      shoulder,
      [
        shoulder[0] + (elbow[0] - shoulder[0]) * 0.55,
        shoulder[1] + (elbow[1] - shoulder[1]) * 0.55,
      ],
    ];
  };

  return (
    <g>
      <polyline
        points={pts(first)}
        fill="none"
        stroke={skin}
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {moving && (
          <animate
            attributeName="points"
            values={all.map(pts).join(";")}
            dur={dur}
            repeatCount="indefinite"
          />
        )}
      </polyline>

      <polyline
        points={pts(sleeveFrame(first))}
        fill="none"
        stroke={sleeve}
        strokeWidth="14"
        strokeLinecap="round"
      >
        {moving && (
          <animate
            attributeName="points"
            values={all.map((frame) => pts(sleeveFrame(frame))).join(";")}
            dur={dur}
            repeatCount="indefinite"
          />
        )}
      </polyline>

      <g transform={`translate(${first[2][0]} ${first[2][1]})`}>
        {moving && (
          <animateTransform
            attributeName="transform"
            type="translate"
            values={all.map((frame) => frame[2].join(" ")).join(";")}
            dur={dur}
            repeatCount="indefinite"
          />
        )}
        {hold}
        <circle r="7" fill={skin} />
      </g>
    </g>
  );
}

const REST_LEFT = [[[-22, -110], [-28, -86], [-30, -63]]];
const REST_RIGHT = [[[22, -110], [28, -86], [30, -63]]];

/* -------------------------------------------
   THE BOY (front view, feet at 0,0)
------------------------------------------- */

function Eyes({ state = "open" }) {
  if (state === "closed") {
    return (
      <g stroke="#2a1a12" strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d="M -13 -148 Q -9 -144 -5 -148" />
        <path d="M 5 -148 Q 9 -144 13 -148" />
      </g>
    );
  }

  return (
    <g fill="#24170f">
      {[-9, 9].map((x) => (
        <ellipse key={x} cx={x} cy="-149" rx="3.3" ry="3.8">
          <animate
            attributeName="ry"
            values="3.8;3.8;0.5;3.8"
            keyTimes="0;0.93;0.96;1"
            dur="4s"
            repeatCount="indefinite"
          />
        </ellipse>
      ))}
      <circle cx="-8" cy="-150.5" r="1" fill="#fff" />
      <circle cx="10" cy="-150.5" r="1" fill="#fff" />
    </g>
  );
}

function Mouth({ type = "smile" }) {
  if (type === "open") {
    return (
      <ellipse cx="0" cy="-134" rx="5" ry="5" fill="#8a2f2f">
        <animate attributeName="ry" values="5;2;5" dur="1.6s" repeatCount="indefinite" />
      </ellipse>
    );
  }
  if (type === "chew") {
    return (
      <ellipse cx="0" cy="-134" rx="5" ry="2.4" fill="#8a2f2f">
        <animate attributeName="ry" values="2.4;1;2.4" dur="0.5s" repeatCount="indefinite" />
      </ellipse>
    );
  }
  return (
    <path
      d="M -7 -136 Q 0 -129 7 -136"
      fill="none"
      stroke="#8a2f2f"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  );
}

function Head({ eyes, mouth, hair = "boy" }) {
  return (
    <g>
      {hair === "girl" && (
        <>
          <circle cx="-30" cy="-146" r="9" fill={HAIR} />
          <circle cx="30" cy="-146" r="9" fill={HAIR} />
        </>
      )}
      <rect x="-6" y="-127" width="12" height="10" fill={SKIN} />
      <circle cx="-26" cy="-148" r="5" fill={SKIN} />
      <circle cx="26" cy="-148" r="5" fill={SKIN} />
      <circle cx="0" cy="-150" r="26" fill={SKIN} />
      <path
        d="M -27 -150 Q -29 -183 0 -181 Q 29 -183 27 -150 Q 20 -166 4 -165 Q -14 -170 -27 -150 Z"
        fill={HAIR}
      />
      <circle cx="-14" cy="-139" r="4" fill="#f08a7e" opacity="0.45" />
      <circle cx="14" cy="-139" r="4" fill="#f08a7e" opacity="0.45" />
      <Eyes state={eyes} />
      <Mouth type={mouth} />
    </g>
  );
}

function Boy({
  x,
  y,
  s = 1,
  outfit = "home",
  eyes = "open",
  mouth = "smile",
  hair = "boy",
  armL = REST_LEFT,
  armR = REST_RIGHT,
  armDur = "1.2s",
  holdL,
  holdR,
  bag = false,
  noRightShoe = false,
  sitting = false, // behind a table: no legs
}) {
  const look = OUTFITS[outfit] || OUTFITS.home;

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {bag && (
        <rect x="-32" y="-118" width="64" height="62" rx="12" fill="#e74c3c" />
      )}

      {/* legs and shoes */}
      {!sitting && (
      <>
      <rect x="-17" y="-52" width="13" height="48" rx="5" fill={SKIN} />
      <rect x="4" y="-52" width="13" height="48" rx="5" fill={SKIN} />
      {outfit === "uniform" && (
        <>
          <rect x="-17" y="-20" width="13" height="16" fill="#fff" />
          <rect x="4" y="-20" width="13" height="16" fill="#fff" />
        </>
      )}
      <ellipse cx="-12" cy="-3" rx="12" ry="6" fill="#2d2d2d" />
      {noRightShoe ? (
        <ellipse cx="12" cy="-4" rx="9" ry="5" fill="#fff" stroke="#ccc" />
      ) : (
        <ellipse cx="12" cy="-3" rx="12" ry="6" fill="#2d2d2d" />
      )}
      </>
      )}

      {/* shorts and shirt */}
      <rect x="-21" y="-74" width="42" height="28" rx="7" fill={look.bottom} />
      <rect
        x="-24"
        y="-120"
        width="48"
        height="54"
        rx="14"
        fill={look.top}
        stroke={outfit === "uniform" ? "#d6dbe4" : "none"}
      />
      {look.dots && (
        <g fill="#fff" opacity="0.7">
          <circle cx="-10" cy="-100" r="2.5" />
          <circle cx="8" cy="-90" r="2.5" />
          <circle cx="-6" cy="-80" r="2.5" />
          <circle cx="12" cy="-108" r="2.5" />
        </g>
      )}
      {look.tie && (
        <path d="M -4 -118 L 4 -118 L 6 -92 L 0 -84 L -6 -92 Z" fill="#c0392b" />
      )}
      {bag && (
        <g stroke="#b03a2e" strokeWidth="5" strokeLinecap="round">
          <line x1="-15" y1="-118" x2="-17" y2="-72" />
          <line x1="15" y1="-118" x2="17" y2="-72" />
        </g>
      )}

      <Arm frames={armL} dur={armDur} sleeve={look.top} hold={holdL} />
      <Arm frames={armR} dur={armDur} sleeve={look.top} hold={holdR} />

      <Head eyes={eyes} mouth={mouth} hair={hair} />
    </g>
  );
}

/* -------------------------------------------
   GROWN-UPS (mother / teachers)
------------------------------------------- */

function Adult({
  x,
  y,
  s = 1,
  dress = "#d6336c",
  kind = "mother",
  armL = [[[-26, -150], [-32, -118], [-34, -90]]],
  armR = [[[26, -150], [32, -118], [34, -90]]],
  armDur = "1.4s",
  holdR,
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -26 -100 L 26 -100 L 34 -4 L -34 -4 Z" fill={dress} />
      <rect x="-28" y="-160" width="56" height="66" rx="16" fill={dress} />
      {kind === "mother" && (
        <path d="M -28 -152 L 28 -110 L 28 -98 L -28 -140 Z" fill="#f7c948" opacity="0.9" />
      )}
      <Arm frames={armL} dur={armDur} sleeve={dress} skin={ADULT_SKIN} />
      <Arm frames={armR} dur={armDur} sleeve={dress} skin={ADULT_SKIN} hold={holdR} />

      <rect x="-7" y="-170" width="14" height="12" fill={ADULT_SKIN} />
      {kind !== "sir" && <circle cx="0" cy="-222" r="13" fill={HAIR} />}
      <circle cx="0" cy="-192" r="25" fill={ADULT_SKIN} />
      <path
        d={
          kind === "sir"
            ? "M -26 -192 Q -27 -222 0 -220 Q 27 -222 26 -192 Q 18 -208 0 -206 Q -18 -208 -26 -192 Z"
            : "M -27 -186 Q -32 -222 0 -220 Q 32 -222 27 -186 Q 22 -206 0 -204 Q -22 -206 -27 -186 Z"
        }
        fill={HAIR}
      />
      {kind === "mother" && <circle cx="0" cy="-200" r="2.5" fill="#c0392b" />}
      <g fill="#24170f">
        <circle cx="-9" cy="-191" r="3" />
        <circle cx="9" cy="-191" r="3" />
      </g>
      {kind !== "mother" && (
        <g fill="none" stroke="#333" strokeWidth="1.8">
          <circle cx="-9" cy="-191" r="7" />
          <circle cx="9" cy="-191" r="7" />
          <line x1="-2" y1="-191" x2="2" y2="-191" />
        </g>
      )}
      <path
        d="M -7 -179 Q 0 -173 7 -179"
        fill="none"
        stroke="#7a2a2a"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </g>
  );
}

/* -------------------------------------------
   SHARED PIECES
------------------------------------------- */

function SkyRect({ x = 0, y = 0, w = 640, h = 360, ctx }) {
  return <rect x={x} y={y} width={w} height={h} fill="url(#bda-sky)" />;
}

function SunMoon({ ctx, left = 0, top = 0, width = 640, height = 290, small = false }) {
  const r = small ? 11 : 24;
  return (
    <g>
      <g opacity={ctx.starOpacity} fill="#fff8d6">
        {[
          [0.12, 0.2],
          [0.3, 0.12],
          [0.55, 0.25],
          [0.72, 0.1],
          [0.88, 0.3],
          [0.42, 0.4],
        ].map(([px, py]) => (
          <circle key={`${px}`} cx={left + px * width} cy={top + py * height} r={small ? 1.3 : 2} />
        ))}
      </g>
      <g opacity={ctx.moonOpacity}>
        <circle cx={left + width * 0.8} cy={top + height * 0.22} r={r} fill="#fff6c9" />
        <circle cx={left + width * 0.8 + r * 0.45} cy={top + height * 0.22 - r * 0.25} r={r} fill="url(#bda-sky)" />
      </g>
      <circle
        cx={left + (ctx.sunX / 100) * width}
        cy={top + (ctx.sunY / 100) * height}
        r={r}
        fill="#ffd54f"
        opacity={ctx.sunOpacity}
        style={{ filter: "drop-shadow(0 0 8px rgba(255, 200, 80, 0.9))" }}
      />
    </g>
  );
}

function Window({ x, y, w = 140, h = 110, ctx, curtain = "#f6a6b2" }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="url(#bda-sky)" />
      <svg x={x} y={y} width={w} height={h} overflow="hidden">
        <SunMoon ctx={ctx} width={w} height={h} small />
      </svg>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#8d6e63" strokeWidth="7" />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#8d6e63" strokeWidth="5" />
      <line x1={x} y1={y + h / 2} x2={x + w} y2={y + h / 2} stroke="#8d6e63" strokeWidth="5" />
      <path d={`M ${x - 10} ${y - 8} h 28 q -6 ${h / 2} 4 ${h + 14} h -32 Z`} fill={curtain} />
      <path d={`M ${x + w + 10} ${y - 8} h -28 q 6 ${h / 2} -4 ${h + 14} h 32 Z`} fill={curtain} />
    </g>
  );
}

// a wall clock showing the same time as the big clock
function WallClock({ x, y, r = 26, minutes }) {
  const hourAngle = ((minutes / 60) % 12) * 30;
  const minuteAngle = (minutes % 60) * 6;
  const hand = (angle, length) => {
    const radians = ((angle - 90) * Math.PI) / 180;
    return [x + Math.cos(radians) * length, y + Math.sin(radians) * length];
  };
  const [hx, hy] = hand(hourAngle, r * 0.5);
  const [mx, my] = hand(minuteAngle, r * 0.78);

  return (
    <g>
      <circle cx={x} cy={y} r={r + 4} fill="#5d4037" />
      <circle cx={x} cy={y} r={r} fill="#fff" />
      {Array.from({ length: 12 }, (_, index) => {
        const [tx, ty] = hand(index * 30, r * 0.82);
        return <circle key={index} cx={tx} cy={ty} r={index % 3 === 0 ? 2 : 1.1} fill="#555" />;
      })}
      <line x1={x} y1={y} x2={hx} y2={hy} stroke="#315d9b" strokeWidth="3.4" strokeLinecap="round" />
      <line x1={x} y1={y} x2={mx} y2={my} stroke="#e05c54" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx={x} cy={y} r="2.5" fill="#333" />
    </g>
  );
}

function Room({ wall, floor = "#c8a27a", children }) {
  return (
    <g>
      <rect x="0" y="0" width="640" height="292" fill={wall} />
      <rect x="0" y="292" width="640" height="68" fill={floor} />
      <rect x="0" y="286" width="640" height="8" fill="rgba(0,0,0,0.12)" />
      {children}
    </g>
  );
}

function Table({ x, y, w, h = 60, top = "#a0522d", cloth }) {
  return (
    <g>
      <rect x={x + 14} y={y + 10} width="10" height={h + 20} fill="#6d3b1f" />
      <rect x={x + w - 24} y={y + 10} width="10" height={h + 20} fill="#6d3b1f" />
      <rect x={x} y={y} width={w} height="14" rx="4" fill={top} />
      {cloth && <rect x={x + 6} y={y + 12} width={w - 12} height={h - 16} fill={cloth} opacity="0.95" />}
    </g>
  );
}

function Zzz() {
  return (
    <g fill="#ffffff" fontWeight="900" fontFamily="Arial, sans-serif">
      {[0, 1, 2].map((index) => (
        <text key={index} x={290 + index * 22} y={170 - index * 26} fontSize={18 + index * 7} opacity="0">
          Z
          <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${index * 0.6}s`} repeatCount="indefinite" />
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 10;0 -8"
            dur="2.4s"
            begin={`${index * 0.6}s`}
            repeatCount="indefinite"
          />
        </text>
      ))}
    </g>
  );
}

function Bubble({ x, y, text, w = 120 }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="38" rx="14" fill="#fff" stroke="#c9d6ea" strokeWidth="2" />
      <path d={`M ${x + 24} ${y + 37} l -8 14 l 18 -14 Z`} fill="#fff" stroke="#c9d6ea" strokeWidth="2" />
      <rect x={x + 10} y={y + 33} width="30" height="5" fill="#fff" />
      <text x={x + w / 2} y={y + 25} textAnchor="middle" fontSize="17" fontWeight="800" fill="#2c3e64" fontFamily="Arial, sans-serif">
        {text}
      </text>
    </g>
  );
}

function Tiles() {
  return (
    <g stroke="#bfe3ea" strokeWidth="2">
      {Array.from({ length: 9 }, (_, index) => (
        <line key={`h${index}`} x1="0" y1={index * 34} x2="640" y2={index * 34} />
      ))}
      {Array.from({ length: 17 }, (_, index) => (
        <line key={`v${index}`} x1={index * 40} y1="0" x2={index * 40} y2="292" />
      ))}
    </g>
  );
}

/* -------------------------------------------
   HAND-HELD THINGS
------------------------------------------- */

const Spoon = (
  <g>
    <line x1="0" y1="0" x2="14" y2="10" stroke="#9aa5b1" strokeWidth="3" strokeLinecap="round" />
    <ellipse cx="-4" cy="-3" rx="6" ry="4" fill="#b7c1cc" />
  </g>
);

const Pencil = (
  <g transform="rotate(35)">
    <rect x="-2" y="-2" width="24" height="5" fill="#f1c40f" />
    <path d="M -2 -2 L -8 0.5 L -2 3 Z" fill="#333" />
  </g>
);

const Toothbrush = (
  <g>
    <rect x="0" y="-2" width="28" height="5" rx="2" fill="#3fa9f5" />
    <rect x="-9" y="-4" width="10" height="7" rx="2" fill="#fff" stroke="#9cc" />
  </g>
);

/* =========================================================
   THE SCENES
========================================================= */

function BedroomBed({ ctx, sittingUp }) {
  return (
    <g>
      <Room wall="#d9e4ff" floor="#b08968">
        <Window x={420} y={40} ctx={ctx} />
        <WallClock x={110} y={70} minutes={ctx.minutes} />
      </Room>

      {/* bedside table and alarm clock */}
      <rect x="40" y="225" width="70" height="70" rx="6" fill="#8d6e63" />
      <g transform="translate(75 208)">
        {sittingUp && (
          <animateTransform attributeName="transform" type="rotate" values="-8;8;-8" dur="0.25s" repeatCount="indefinite" additive="sum" />
        )}
        <circle r="16" fill="#e74c3c" />
        <circle r="11" fill="#fff" />
        <line x1="0" y1="0" x2="0" y2="-7" stroke="#333" strokeWidth="2" />
        <line x1="0" y1="0" x2="5" y2="0" stroke="#333" strokeWidth="2" />
      </g>
      {sittingUp && (
        <g stroke="#e74c3c" strokeWidth="3" strokeLinecap="round">
          <line x1="48" y1="190" x2="40" y2="182" />
          <line x1="102" y1="190" x2="110" y2="182" />
          <animate attributeName="opacity" values="1;0;1" dur="0.5s" repeatCount="indefinite" />
        </g>
      )}

      {/* bed */}
      <rect x="140" y="160" width="26" height="140" rx="6" fill="#8d5524" />
      <rect x="150" y="235" width="380" height="42" rx="8" fill="#a0673a" />
      <rect x="160" y="275" width="12" height="25" fill="#6d3b1f" />
      <rect x="510" y="275" width="12" height="25" fill="#6d3b1f" />
      <rect x="156" y="222" width="368" height="20" rx="8" fill="#fff" />

      {sittingUp ? (
        <>
          <Boy
            x={260}
            y={298}
            outfit="pajama"
            mouth="open"
            eyes="closed"
            armL={[
              [[-22, -110], [-44, -146], [-34, -186]],
              [[-22, -110], [-46, -142], [-42, -182]],
            ]}
            armR={[
              [[22, -110], [44, -146], [34, -186]],
              [[22, -110], [46, -142], [42, -182]],
            ]}
            armDur="1.6s"
          />
          <path d="M 200 236 Q 360 212 520 232 L 520 270 L 200 270 Z" fill="#5b7bd5" />
        </>
      ) : (
        <>
          <ellipse cx="212" cy="218" rx="40" ry="17" fill="#fff" stroke="#e2e8f0" />
          <g transform="translate(232 214) rotate(-90)">
            <circle cx="0" cy="0" r="23" fill={SKIN} />
            <path d="M -24 2 Q -27 -30 0 -27 Q 27 -30 24 2 Q 16 -12 0 -12 Q -16 -12 -24 2 Z" fill={HAIR} />
          </g>
          <g stroke="#2a1a12" strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M 238 204 q 4 4 8 0" />
            <path d="M 238 222 q 4 4 8 0" />
          </g>
          <path d="M 252 210 q 3 3 0 6" stroke="#8a2f2f" strokeWidth="2" fill="none" />
          <path d="M 256 200 Q 300 188 520 216 L 520 262 Q 380 270 256 262 Z" fill="#5b7bd5">
            <animate attributeName="d" values="M 256 200 Q 300 188 520 216 L 520 262 Q 380 270 256 262 Z;M 256 196 Q 300 182 520 214 L 520 262 Q 380 270 256 262 Z;M 256 200 Q 300 188 520 216 L 520 262 Q 380 270 256 262 Z" dur="3s" repeatCount="indefinite" />
          </path>
          <g fill="#fff" opacity="0.5">
            <circle cx="330" cy="225" r="4" />
            <circle cx="400" cy="238" r="4" />
            <circle cx="460" cy="226" r="4" />
          </g>
          <Zzz />
        </>
      )}
    </g>
  );
}

function BrushScene({ ctx }) {
  return (
    <g>
      <Room wall="#e6f7fa" floor="#9fb8c4">
        <Tiles />
      </Room>
      <rect x="380" y="50" width="160" height="120" rx="12" fill="#cfefff" stroke="#9ab" strokeWidth="5" />
      <line x1="405" y1="70" x2="440" y2="105" stroke="#fff" strokeWidth="6" opacity="0.7" />
      <path d="M 380 200 h 160 q 0 40 -80 40 q -80 0 -80 -40 Z" fill="#fff" stroke="#cfd8dc" strokeWidth="3" />
      <rect x="445" y="238" width="30" height="55" fill="#eceff1" />
      <rect x="452" y="184" width="16" height="18" rx="4" fill="#90a4ae" />
      <rect x="400" y="176" width="16" height="26" rx="4" fill="#ffb3c6" />
      <Boy
        x={260}
        y={318}
        outfit="pajama"
        armR={[
          [[22, -110], [34, -124], [5, -136]],
          [[22, -110], [37, -125], [15, -137]],
        ]}
        armDur="0.35s"
        holdR={Toothbrush}
      />
      <g fill="#fff">
        <circle cx="252" cy="181" r="4">
          <animate attributeName="r" values="3;5;3" dur="0.6s" repeatCount="indefinite" />
        </circle>
        <circle cx="244" cy="186" r="3" />
        <circle cx="270" cy="178" r="2.5" />
      </g>
    </g>
  );
}

function BathScene() {
  return (
    <g>
      <Room wall="#e6f7fa" floor="#9fb8c4">
        <Tiles />
      </Room>
      <path d="M 460 0 V 50 H 380" fill="none" stroke="#90a4ae" strokeWidth="8" />
      <ellipse cx="350" cy="60" rx="34" ry="12" fill="#b0bec5" />
      <clipPath id="bda-water">
        <rect x="300" y="70" width="100" height="230" />
      </clipPath>
      <g clipPath="url(#bda-water)">
        <g stroke="#4fc3f7" strokeWidth="3" strokeLinecap="round" opacity="0.8">
          {Array.from({ length: 10 }, (_, row) =>
            [310, 330, 350, 370, 390].map((x, col) => (
              <line key={`${row}-${col}`} x1={x + (row % 2) * 8} y1={40 + row * 28} x2={x + (row % 2) * 8} y2={52 + row * 28} />
            ))
          )}
          <animateTransform attributeName="transform" type="translate" values="0 0;0 56" dur="0.35s" repeatCount="indefinite" />
        </g>
      </g>
      <Boy
        x={350}
        y={318}
        outfit="bath"
        eyes="closed"
        armL={[
          [[-22, -110], [-44, -140], [-16, -172]],
          [[-22, -110], [-42, -144], [-6, -178]],
        ]}
        armR={[
          [[22, -110], [42, -144], [6, -178]],
          [[22, -110], [44, -140], [16, -172]],
        ]}
        armDur="0.6s"
      />
      <g fill="#fff" stroke="#d7f0fb">
        {[
          [335, 140, 9],
          [352, 134, 11],
          [370, 142, 8],
          [345, 228, 7],
          [362, 236, 6],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={r}>
            <animate attributeName="r" values={`${r};${r + 2};${r}`} dur="0.8s" repeatCount="indefinite" />
          </circle>
        ))}
      </g>
      <rect x="90" y="120" width="90" height="8" rx="4" fill="#90a4ae" />
      <path d="M 100 128 h 70 v 90 q -35 12 -70 0 Z" fill="#ff8a80" />
      <g transform="translate(150 300)">
        <animateTransform attributeName="transform" type="translate" values="150 300;150 296;150 300" dur="1.2s" repeatCount="indefinite" />
        <ellipse cx="0" cy="0" rx="20" ry="12" fill="#ffd600" />
        <circle cx="14" cy="-12" r="9" fill="#ffd600" />
        <path d="M 22 -12 l 8 3 l -8 3 Z" fill="#ff6d00" />
        <circle cx="16" cy="-14" r="1.6" fill="#333" />
      </g>
    </g>
  );
}

function MealScene({ ctx, outfit, night, withMother }) {
  return (
    <g>
      <Room wall={night ? "#ffe8cc" : "#fff3d6"} floor="#b08968">
        <Window x={70} y={40} ctx={ctx} curtain="#ffd166" />
        <WallClock x={560} y={80} minutes={ctx.minutes} />
      </Room>
      {night && (
        <g>
          <line x1="320" y1="0" x2="320" y2="40" stroke="#555" strokeWidth="3" />
          <path d="M 290 60 Q 320 20 350 60 Z" fill="#ffca28" />
          <ellipse cx="320" cy="70" rx="90" ry="40" fill="#fff3b0" opacity="0.35" />
        </g>
      )}
      <Boy
        x={withMother ? 260 : 320}
        y={322}
        outfit={outfit}
        sitting
        mouth="chew"
        armR={[
          [[22, -110], [40, -92], [20, -84]],
          [[22, -110], [38, -118], [7, -134]],
        ]}
        armDur="1.6s"
        holdR={Spoon}
      />
      {withMother && (
        <Adult
          x={430}
          y={340}
          s={0.92}
          armR={[
            [[26, -150], [40, -120], [20, -108]],
            [[26, -150], [40, -140], [10, -172]],
          ]}
          armDur="2.2s"
        />
      )}
      <Table x={160} y={240} w={330} cloth="#ef8f5e" />
      <g>
        <path d={`M ${withMother ? 262 : 322} 236 a 26 14 0 0 0 52 0 Z`} fill="#fff" stroke="#ddd" />
        <ellipse cx={withMother ? 288 : 348} cy="236" rx="26" ry="5" fill={night ? "#f4f1de" : "#ffe082"} />
        <rect x={withMother ? 220 : 280} y="208" width="18" height="30" rx="4" fill="#e3f2fd" stroke="#bbdefb" />
        <rect x={withMother ? 222 : 282} y="218" width="14" height="18" fill={night ? "#90caf9" : "#fffde7"} />
        {withMother && <ellipse cx="420" cy="236" rx="28" ry="6" fill="#fff" stroke="#ddd" />}
      </g>
    </g>
  );
}

function ShoesScene({ ctx }) {
  return (
    <g>
      <Room wall="#e8f0ff" floor="#a1887f">
        <WallClock x={90} y={70} minutes={ctx.minutes} />
      </Room>
      <rect x="470" y="70" width="110" height="222" rx="6" fill="#8d5524" />
      <circle cx="490" cy="185" r="6" fill="#ffd54f" />
      <rect x="40" y="200" width="120" height="92" fill="#bcaaa4" />
      <line x1="40" y1="246" x2="160" y2="246" stroke="#8d6e63" strokeWidth="4" />
      <g fill="#455a64">
        <ellipse cx="72" cy="238" rx="16" ry="6" />
        <ellipse cx="124" cy="238" rx="16" ry="6" />
        <ellipse cx="80" cy="284" rx="16" ry="6" fill="#e91e63" />
      </g>
      <Boy
        x={300}
        y={318}
        outfit="uniform"
        noRightShoe
        armL={[[[-22, -110], [-38, -96], [-26, -76]]]}
        armR={[[[22, -110], [38, -96], [26, -76]]]}
      />
      {/* the shoe slides onto the foot */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="70 0;70 0;0 0" keyTimes="0;0.3;1" dur="1.8s" fill="freeze" />
        <ellipse cx="312" cy="315" rx="12" ry="6" fill="#2d2d2d" />
        <path d="M 304 311 l 8 -4 l 8 4" stroke="#fff" strokeWidth="1.5" fill="none" />
      </g>
      <g fill="#ffd54f" opacity="0">
        <animate attributeName="opacity" values="0;1;0" dur="1s" begin="1.8s" repeatCount="indefinite" />
        <path d="M 340 296 l 3 7 l 7 3 l -7 3 l -3 7 l -3 -7 l -7 -3 l 7 -3 Z" />
        <path d="M 290 290 l 2 5 l 5 2 l -5 2 l -2 5 l -2 -5 l -5 -2 l 5 -2 Z" />
      </g>
    </g>
  );
}

function LiftScene() {
  const floors = ["5", "4", "3", "2", "1", "G"];
  return (
    <g>
      <rect x="0" y="0" width="640" height="360" fill="#90a4ae" />
      <rect x="100" y="0" width="440" height="360" fill="#cfd8dc" />
      {Array.from({ length: 22 }, (_, index) => (
        <line key={index} x1={110 + index * 20} y1="0" x2={110 + index * 20} y2="290" stroke="#bfcad0" strokeWidth="2" />
      ))}
      <rect x="100" y="290" width="440" height="70" fill="#78909c" />
      <rect x="120" y="200" width="400" height="8" rx="4" fill="#eceff1" />
      <rect x="270" y="18" width="100" height="44" rx="8" fill="#212121" />
      {floors.map((floor, index) => (
        <text key={floor} x="306" y="50" textAnchor="middle" fontSize="28" fontWeight="900" fill="#ffb300" fontFamily="monospace" opacity={index === 0 ? 1 : 0}>
          {floor}
          <animate
            attributeName="opacity"
            values={floors.map((_, i) => (i === index ? 1 : 0)).join(";")}
            keyTimes={floors.map((_, i) => (i / floors.length).toFixed(3)).join(";")}
            calcMode="discrete"
            dur="6s"
            repeatCount="indefinite"
          />
        </text>
      ))}
      <text x="346" y="48" fontSize="22" fill="#ffb300" fontWeight="900">
        ▼
        <animate attributeName="opacity" values="1;0.2;1" dur="0.8s" repeatCount="indefinite" />
      </text>
      <rect x="470" y="110" width="40" height="120" rx="6" fill="#eceff1" stroke="#b0bec5" />
      {[0, 1, 2, 3, 4].map((index) => (
        <circle key={index} cx="490" cy={126 + index * 22} r="7" fill={index === 4 ? "#ffb300" : "#b0bec5"} />
      ))}
      <Boy
        x={320}
        y={322}
        outfit="uniform"
        bag
        armL={[[[-22, -110], [-30, -92], [-18, -84]]]}
        armR={[[[22, -110], [30, -92], [18, -84]]]}
      />
    </g>
  );
}

function BusScene({ ctx }) {
  const houses = [40, 190, 330, 470, 600];
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;-640 0" dur="6s" repeatCount="indefinite" />
        {[0, 640].map((offset) =>
          houses.map((x, index) => (
            <g key={`${offset}-${x}`}>
              <rect x={x + offset} y={190 - (index % 3) * 20} width="70" height={100 + (index % 3) * 20} fill={["#b39ddb", "#90caf9", "#ffcc80"][index % 3]} />
              <rect x={x + offset + 14} y={210 - (index % 3) * 20} width="14" height="14" fill={ctx.night ? "#fff59d" : "#e3f2fd"} />
              <rect x={x + offset + 42} y={210 - (index % 3) * 20} width="14" height="14" fill={ctx.night ? "#fff59d" : "#e3f2fd"} />
              <circle cx={x + offset + 110} cy="250" r="22" fill="#66bb6a" />
              <rect x={x + offset + 106} y="262" width="8" height="28" fill="#795548" />
            </g>
          ))
        )}
      </g>
      <rect x="0" y="290" width="640" height="70" fill="#616161" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;-80 0" dur="0.75s" repeatCount="indefinite" />
        {Array.from({ length: 10 }, (_, index) => (
          <rect key={index} x={index * 80} y="322" width="40" height="6" fill="#fff" />
        ))}
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="0.5s" repeatCount="indefinite" />
        <rect x="150" y="160" width="340" height="120" rx="18" fill="#ffc107" />
        <rect x="150" y="240" width="340" height="12" fill="#212121" opacity="0.8" />
        <text x="320" y="272" textAnchor="middle" fontSize="16" fontWeight="900" fill="#5d4037" fontFamily="Arial, sans-serif">
          SCHOOL BUS
        </text>
        {[170, 235, 300, 365].map((x) => (
          <rect key={x} x={x} y="176" width="54" height="50" rx="6" fill="#bbdefb" />
        ))}
        <rect x="432" y="176" width="44" height="64" rx="6" fill="#bbdefb" />
        <g transform="translate(262 296) scale(0.62)">
          <Head eyes="open" mouth="smile" />
        </g>
        <g transform="translate(197 284) scale(0.55)">
          <Head eyes="open" mouth="smile" hair="girl" />
        </g>
        <g transform="translate(392 284) scale(0.55)">
          <Head eyes="open" mouth="smile" />
        </g>
      </g>
      {[220, 420].map((x) => (
        <g key={x} transform={`translate(${x} 282)`}>
          <circle r="22" fill="#212121" />
          <circle r="10" fill="#9e9e9e" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur="0.6s" repeatCount="indefinite" />
            <line x1="-10" y1="0" x2="10" y2="0" stroke="#424242" strokeWidth="3" />
            <line x1="0" y1="-10" x2="0" y2="10" stroke="#424242" strokeWidth="3" />
          </g>
        </g>
      ))}
    </g>
  );
}

function Classroom({ ctx, children, board }) {
  return (
    <g>
      <Room wall="#fdf2e3" floor="#c8a27a">
        <rect x="150" y="30" width="330" height="140" rx="6" fill="#2e7d32" stroke="#8d6e63" strokeWidth="8" />
        {board}
        <WallClock x={565} y={70} minutes={ctx.minutes} />
        <Window x={20} y={50} w={95} h={95} ctx={ctx} curtain="#90caf9" />
      </Room>
      {children}
    </g>
  );
}

function SchoolScene({ ctx }) {
  return (
    <Classroom
      ctx={ctx}
      board={
        <g fill="#fff" fontFamily="Comic Sans MS, Arial, sans-serif" fontWeight="700">
          <text x="315" y="85" textAnchor="middle" fontSize="30">1 2 3 4 5</text>
          <text x="315" y="135" textAnchor="middle" fontSize="30">A B C D E</text>
        </g>
      }
    >
      <Boy x={150} y={336} s={0.82} outfit="uniform" hair="girl" sitting armL={[[[-22, -110], [-34, -90], [-22, -78]]]} armR={[[[22, -110], [34, -90], [22, -78]]]} />
      <Table x={90} y={262} w={130} top="#bf8a5a" cloth="#d7a86e" />
      <Boy
        x={350}
        y={336}
        outfit="uniform"
        sitting
        armL={[[[-22, -110], [-36, -90], [-24, -78]]]}
        armR={[
          [[22, -110], [36, -90], [24, -78]],
          [[22, -110], [36, -150], [32, -192]],
          [[22, -110], [36, -150], [32, -192]],
        ]}
        armDur="3s"
      />
      <Table x={270} y={256} w={170} top="#bf8a5a" cloth="#d7a86e" />
      <rect x="320" y="244" width="46" height="14" rx="2" fill="#42a5f5" />
    </Classroom>
  );
}

function LunchScene({ ctx }) {
  return (
    <Classroom
      ctx={ctx}
      board={
        <g fill="#fff" fontFamily="Comic Sans MS, Arial, sans-serif" fontWeight="700">
          <text x="315" y="110" textAnchor="middle" fontSize="34">Lunch Time!</text>
        </g>
      }
    >
      <Boy
        x={330}
        y={336}
        outfit="uniform"
        mouth="chew"
        sitting
        armR={[
          [[22, -110], [40, -94], [26, -84]],
          [[22, -110], [38, -120], [7, -134]],
        ]}
        armDur="1.6s"
        holdR={Spoon}
      />
      <Table x={230} y={256} w={200} top="#bf8a5a" cloth="#d7a86e" />
      <g>
        <rect x="336" y="222" width="46" height="34" rx="6" fill="#cfd8dc" stroke="#90a4ae" strokeWidth="2" />
        <ellipse cx="359" cy="222" rx="23" ry="6" fill="#fffde7" />
        <rect x="280" y="236" width="42" height="20" rx="5" fill="#b0bec5" />
        <ellipse cx="301" cy="236" rx="21" ry="5" fill="#ffb74d" />
      </g>
    </Classroom>
  );
}

function PickupScene({ ctx }) {
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <rect x="0" y="270" width="640" height="90" fill="#9e9e9e" />
      <rect x="0" y="262" width="640" height="10" fill="#bdbdbd" />
      <rect x="10" y="110" width="190" height="160" fill="#ffccbc" />
      <path d="M 0 112 L 105 60 L 210 112 Z" fill="#d84315" />
      <rect x="40" y="128" width="130" height="26" rx="4" fill="#fff" />
      <text x="105" y="147" textAnchor="middle" fontSize="16" fontWeight="900" fill="#d84315" fontFamily="Arial, sans-serif">
        SCHOOL
      </text>
      <rect x="80" y="190" width="50" height="80" fill="#8d6e63" />
      <Boy
        x={250}
        y={318}
        outfit="uniform"
        bag
        armR={[
          [[22, -110], [40, -140], [38, -178]],
          [[22, -110], [46, -138], [54, -174]],
        ]}
        armDur="0.7s"
      />
      <g>
        <animateTransform attributeName="transform" type="translate" values="320 0;0 0" dur="2s" fill="freeze" calcMode="spline" keySplines="0.2 0.7 0.3 1" keyTimes="0;1" />
        <path d="M 360 300 L 360 255 Q 362 236 384 234 L 420 232 L 448 198 Q 455 190 470 190 L 545 190 Q 560 190 568 200 L 594 234 Q 620 238 622 258 L 622 300 Z" fill="#e53935" />
        <path d="M 458 202 L 506 202 L 506 232 L 436 232 Z" fill="#bbdefb" />
        <path d="M 514 202 L 560 202 L 580 232 L 514 232 Z" fill="#bbdefb" />
        <g transform="translate(482 222)">
          <circle cx="0" cy="-15" r="7" fill={HAIR} />
          <rect x="-9" y="6" width="18" height="12" rx="4" fill="#d6336c" />
          <circle cx="0" cy="0" r="12" fill={ADULT_SKIN} />
          <path d="M -13 2 Q -15 -16 0 -15 Q 15 -16 13 2 Q 10 -8 0 -7 Q -10 -8 -13 2 Z" fill={HAIR} />
          <circle cx="-4" cy="0" r="1.6" fill="#24170f" />
          <circle cx="4" cy="0" r="1.6" fill="#24170f" />
          <path d="M -4 5 Q 0 8 4 5" stroke="#7a2a2a" strokeWidth="1.4" fill="none" />
          <circle cx="0" cy="-5" r="1.4" fill="#c0392b" />
        </g>
        <circle cx="396" cy="300" r="20" fill="#212121" />
        <circle cx="396" cy="300" r="8" fill="#9e9e9e" />
        <circle cx="580" cy="300" r="20" fill="#212121" />
        <circle cx="580" cy="300" r="8" fill="#9e9e9e" />
        <rect x="612" y="246" width="10" height="8" fill="#fff59d" />
      </g>
      <g opacity="0">
        <animate attributeName="opacity" values="0;1" begin="2s" dur="0.3s" fill="freeze" />
        <Bubble x={160} y={70} text="Mummy!" w={110} />
      </g>
    </g>
  );
}

function StudyScene({ ctx, atHome }) {
  return (
    <g>
      <Room wall={atHome ? "#eaf6ea" : "#e6f0fb"} floor={atHome ? "#b08968" : "#b0bec5"}>
        {atHome ? (
          <>
            <Window x={60} y={40} ctx={ctx} curtain="#a5d6a7" />
            <rect x="250" y="60" width="130" height="90" rx="6" fill="#fff" stroke="#c5e1a5" strokeWidth="5" />
            <text x="315" y="115" textAnchor="middle" fontSize="40">🦁</text>
          </>
        ) : (
          <>
            <rect x="160" y="30" width="320" height="130" rx="6" fill="#fff" stroke="#90a4ae" strokeWidth="6" />
            <g fill="#1565c0" fontFamily="Comic Sans MS, Arial, sans-serif" fontWeight="700">
              <text x="320" y="85" textAnchor="middle" fontSize="28">5 + 4 = 9</text>
              <text x="320" y="132" textAnchor="middle" fontSize="28">A for Apple</text>
            </g>
            <Window x={30} y={50} w={95} h={95} ctx={ctx} curtain="#90caf9" />
          </>
        )}
        <WallClock x={560} y={70} minutes={ctx.minutes} />
      </Room>
      <Boy
        x={300}
        y={330}
        outfit="home"
        sitting
        armL={[[[-22, -110], [-38, -92], [-24, -80]]]}
        armR={[
          [[22, -110], [38, -92], [22, -80]],
          [[22, -110], [40, -92], [32, -82]],
          [[22, -110], [39, -94], [26, -84]],
        ]}
        armDur="0.9s"
        holdR={Pencil}
      />
      <Adult
        x={atHome ? 500 : 120}
        y={330}
        dress={atHome ? "#7e57c2" : "#26a69a"}
        kind={atHome ? "teacher" : "sir"}
        armR={
          atHome
            ? [[[26, -150], [10, -120], [-30, -112]]]
            : [[[26, -150], [50, -170], [80, -200]]]
        }
        armL={atHome ? [[[-26, -150], [-42, -170], [-50, -205]]] : undefined}
      />
      <Table x={190} y={250} w={230} top="#a1887f" cloth={atHome ? "#c5e1a5" : "#b3e5fc"} />
      <rect x="270" y="238" width="70" height="14" rx="2" fill="#fff" stroke="#ccc" />
      <line x1="305" y1="238" x2="305" y2="252" stroke="#ccc" />
      {atHome && <Bubble x={370} y={40} text="2 + 3 = 5" w={110} />}
    </g>
  );
}

function IndoorPlayScene({ ctx }) {
  return (
    <g>
      <Room wall="#f3e9ff" floor="#c8a27a">
        <Window x={460} y={40} ctx={ctx} curtain="#ce93d8" />
        <WallClock x={90} y={70} minutes={ctx.minutes} />
      </Room>
      <rect x="20" y="190" width="170" height="80" rx="16" fill="#7e57c2" />
      <rect x="30" y="230" width="150" height="60" rx="10" fill="#9575cd" />
      <ellipse cx="330" cy="320" rx="200" ry="28" fill="#ffab91" opacity="0.8" />
      <Boy
        x={320}
        y={322}
        outfit="home"
        armL={[
          [[-22, -110], [-40, -150], [-18, -192]],
          [[-22, -110], [-44, -140], [-30, -176]],
        ]}
        armR={[
          [[22, -110], [40, -150], [18, -192]],
          [[22, -110], [44, -140], [30, -176]],
        ]}
        armDur="1.4s"
      />
      <circle cx="320" cy="112" r="16" fill="#ef5350" stroke="#fff" strokeWidth="3">
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -80;0 0" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.2 0.6 0.4 1;0.6 0 0.8 0.4" dur="1.4s" repeatCount="indefinite" />
      </circle>
      {[
        ["#42a5f5", "A", 470, 300],
        ["#66bb6a", "B", 506, 300],
        ["#ffca28", "C", 488, 266],
      ].map(([color, letter, x, y]) => (
        <g key={letter}>
          <rect x={x} y={y - 34} width="34" height="34" rx="4" fill={color} />
          <text x={x + 17} y={y - 10} textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily="Arial, sans-serif">
            {letter}
          </text>
        </g>
      ))}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;90 0;0 0" dur="3s" repeatCount="indefinite" />
        <rect x="110" y="300" width="56" height="20" rx="6" fill="#29b6f6" />
        <rect x="122" y="288" width="30" height="16" rx="5" fill="#81d4fa" />
        <circle cx="124" cy="322" r="7" fill="#333" />
        <circle cx="154" cy="322" r="7" fill="#333" />
      </g>
    </g>
  );
}

function ParkScene({ ctx }) {
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <rect x="0" y="270" width="640" height="90" fill="#7cb342" />
      <rect x="0" y="270" width="640" height="90" fill="#0b1330" opacity={ctx.night ? 0.3 : 0} />
      {[60, 590].map((x) => (
        <g key={x}>
          <rect x={x - 8} y="200" width="16" height="80" fill="#6d4c41" />
          <circle cx={x} cy="180" r="46" fill="#43a047" />
          <circle cx={x - 26} cy="200" r="30" fill="#388e3c" />
        </g>
      ))}
      {/* slide */}
      <g>
        <rect x="140" y="170" width="10" height="110" fill="#ef5350" />
        <rect x="190" y="170" width="10" height="110" fill="#ef5350" />
        <rect x="136" y="166" width="68" height="10" fill="#ff7043" />
        <path d="M 200 172 L 280 276 L 268 282 L 190 180 Z" fill="#ffca28" />
      </g>
      {/* lamp */}
      <g>
        <rect x="508" y="150" width="6" height="130" fill="#455a64" />
        <circle cx="511" cy="146" r="10" fill={ctx.night ? "#fff59d" : "#cfd8dc"} />
        {ctx.night && <circle cx="511" cy="146" r="34" fill="#fff59d" opacity="0.3" />}
      </g>
      {/* swing */}
      <g stroke="#5d4037" strokeWidth="8" strokeLinecap="round">
        <line x1="330" y1="110" x2="300" y2="282" />
        <line x1="330" y1="110" x2="360" y2="282" />
        <line x1="450" y1="110" x2="480" y2="282" />
        <line x1="450" y1="110" x2="420" y2="282" />
        <line x1="320" y1="110" x2="460" y2="110" />
      </g>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-20 390 112;20 390 112;-20 390 112" dur="2.2s" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" repeatCount="indefinite" />
        <line x1="368" y1="112" x2="368" y2="236" stroke="#8d6e63" strokeWidth="3" />
        <line x1="412" y1="112" x2="412" y2="236" stroke="#8d6e63" strokeWidth="3" />
        <Boy
          x={390}
          y={286}
          s={0.78}
          outfit="home"
          armL={[[[-22, -110], [-28, -130], [-28, -152]]]}
          armR={[[[22, -110], [28, -130], [28, -152]]]}
        />
        <rect x="362" y="232" width="56" height="8" rx="3" fill="#6d4c41" />
      </g>
    </g>
  );
}

function PrepareScene({ ctx }) {
  return (
    <g>
      <Room wall="#eef3ff" floor="#b08968">
        <Window x={40} y={40} ctx={ctx} curtain="#9fa8da" />
        <WallClock x={250} y={60} minutes={ctx.minutes} />
        {/* uniform on a hanger */}
        <path d="M 520 40 q 10 -12 20 0" fill="none" stroke="#555" strokeWidth="3" />
        <path d="M 490 52 L 570 52 L 588 84 L 568 92 L 566 150 L 494 150 L 492 92 L 472 84 Z" fill="#fff" stroke="#cfd8dc" strokeWidth="2" />
        <path d="M 526 54 L 534 54 L 536 90 L 530 98 L 524 90 Z" fill="#c0392b" />
        <rect x="498" y="156" width="64" height="40" rx="6" fill="#24406e" />
      </Room>
      {/* chair with school bag */}
      <rect x="400" y="240" width="110" height="12" fill="#8d6e63" />
      <rect x="406" y="250" width="8" height="45" fill="#6d4c41" />
      <rect x="496" y="250" width="8" height="45" fill="#6d4c41" />
      <rect x="415" y="168" width="84" height="74" rx="14" fill="#e74c3c" />
      <rect x="415" y="168" width="84" height="16" rx="6" fill="#b03a2e" />
      <Boy
        x={300}
        y={322}
        outfit="pajama"
        armR={[
          [[22, -110], [44, -96], [40, -82]],
          [[22, -110], [64, -132], [112, -146]],
          [[22, -110], [64, -132], [112, -146]],
        ]}
        armDur="2.4s"
      />
      {/* snack box travels from his hand into the bag */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="340 232;412 170;436 182;340 232" keyTimes="0;0.4;0.7;1" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;1" keyTimes="0;0.6;0.75;1" dur="2.4s" repeatCount="indefinite" />
        <rect x="-18" y="-12" width="36" height="22" rx="5" fill="#29b6f6" />
        <rect x="-18" y="-12" width="36" height="7" rx="3" fill="#0288d1" />
      </g>
      <rect x="170" y="254" width="20" height="40" rx="6" fill="#66bb6a" />
      <rect x="174" y="246" width="12" height="10" fill="#2e7d32" />
    </g>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

const SCENES = {
  sleep: (ctx) => <BedroomBed ctx={ctx} />,
  bed: (ctx) => <BedroomBed ctx={ctx} />,
  wake: (ctx) => <BedroomBed ctx={ctx} sittingUp />,
  brush: (ctx) => <BrushScene ctx={ctx} />,
  bath: (ctx) => <BathScene ctx={ctx} />,
  breakfast: (ctx) => <MealScene ctx={ctx} outfit="uniform" />,
  shoes: (ctx) => <ShoesScene ctx={ctx} />,
  lift: (ctx) => <LiftScene ctx={ctx} />,
  bus: (ctx) => <BusScene ctx={ctx} />,
  school: (ctx) => <SchoolScene ctx={ctx} />,
  lunch: (ctx) => <LunchScene ctx={ctx} />,
  pickup: (ctx) => <PickupScene ctx={ctx} />,
  homeTuition: (ctx) => <StudyScene ctx={ctx} atHome />,
  indoorPlay: (ctx) => <IndoorPlayScene ctx={ctx} />,
  tuition: (ctx) => <StudyScene ctx={ctx} />,
  park: (ctx) => <ParkScene ctx={ctx} />,
  dinner: (ctx) => <MealScene ctx={ctx} outfit="home" night withMother />,
  prepare: (ctx) => <PrepareScene ctx={ctx} />,
};

/*
  props:
    step    – routine step from dailyRoutine.js
    minutes – minutes after midnight (for the wall clocks)
    sky     – { colors, sunX, sunY, sunOpacity, moonOpacity, starOpacity }
*/
function BoyDayAnimation({ step, minutes, sky }) {
  const daylight = sky.sunOpacity;
  const ctx = {
    minutes,
    sunX: sky.sunX,
    sunY: sky.sunY,
    sunOpacity: sky.sunOpacity,
    moonOpacity: sky.moonOpacity,
    starOpacity: sky.starOpacity,
    night: daylight < 0.3,
  };
  const indoorDim = Math.max(0, 0.32 * (1 - daylight));
  const draw = SCENES[step.scene] || SCENES.sleep;
  const outdoor = ["bus", "pickup", "park"].includes(step.scene);

  return (
    <svg
      key={step.key}
      className="bda-stage"
      viewBox="0 0 640 360"
      role="img"
      aria-label={`${step.title} at ${step.time}`}
    >
      <defs>
        <linearGradient id="bda-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.colors.top} />
          <stop offset="55%" stopColor={sky.colors.middle} />
          <stop offset="100%" stopColor={sky.colors.bottom} />
        </linearGradient>
      </defs>

      {draw(ctx)}

      {/* evening / night light */}
      {!outdoor && indoorDim > 0.01 && (
        <rect x="0" y="0" width="640" height="360" fill="#0b1330" opacity={indoorDim} pointerEvents="none" />
      )}
    </svg>
  );
}

export default BoyDayAnimation;