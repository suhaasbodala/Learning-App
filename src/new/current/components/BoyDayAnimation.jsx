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
  // younger brother, sister and friends
  pajama2: { top: "#b5e0b0", bottom: "#81c784", dots: true },
  home2: { top: "#4fc3f7", bottom: "#455a64" },
  sports: { top: "#ffffff", bottom: "#1e88e5" },
  sports2: { top: "#ffeb3b", bottom: "#1e88e5" },
  frock: { top: "#f48fb1", bottom: "#f06292", frock: true },
  frockUniform: { top: "#fdfdfd", bottom: "#24406e", frock: true },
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

  const blink = (open) => (
    <animate
      attributeName="ry"
      values={`${open};${open};0.5;${open}`}
      keyTimes="0;0.93;0.96;1"
      dur="4s"
      repeatCount="indefinite"
    />
  );
  return (
    <g>
      {[-9, 9].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="-149" rx="5.6" ry="6.2" fill="#fff">
            {blink(6.2)}
          </ellipse>
          <ellipse cx={x + 0.6} cy="-148.5" rx="3.6" ry="4.2" fill="#3b2314">
            {blink(4.2)}
          </ellipse>
          <circle cx={x + 1.8} cy="-150.6" r="1.3" fill="#fff" />
        </g>
      ))}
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
      <circle cx="0" cy="-150" r="26" fill="url(#bda-face)" />
      <path
        d="M -27 -150 Q -29 -183 0 -181 Q 29 -183 27 -150 Q 20 -166 4 -165 Q -14 -170 -27 -150 Z"
        fill={HAIR}
      />
      <path d="M -16 -174 Q -4 -180 8 -176" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" />
      <circle cx="-14" cy="-139" r="4.5" fill="#f08a7e" opacity="0.4" />
      <circle cx="14" cy="-139" r="4.5" fill="#f08a7e" opacity="0.4" />
      <g stroke={HAIR} strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M -14 -158 Q -9 -161 -4 -158" />
        <path d="M 4 -158 Q 9 -161 14 -158" />
      </g>
      <path d="M -1 -145 Q 2 -141 -1 -139" fill="none" stroke="#a8693c" strokeWidth="1.8" strokeLinecap="round" />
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
  walking = false, // legs swing
}) {
  const look = OUTFITS[outfit] || OUTFITS.home;
  const swing = (from, to) =>
    walking ? (
      <animateTransform
        attributeName="transform"
        type="rotate"
        values={`${from} 0 -50;${to} 0 -50;${from} 0 -50`}
        dur="0.7s"
        repeatCount="indefinite"
      />
    ) : null;

  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {!sitting && <ellipse cx="0" cy="0" rx="34" ry="7" fill="url(#bda-shadow)" />}
      {bag && (
        <rect x="-32" y="-118" width="64" height="62" rx="12" fill="#e74c3c" />
      )}

      {/* legs and shoes */}
      {!sitting && (
      <>
      <g>
        {swing(-16, 16)}
        <rect x="-17" y="-52" width="13" height="48" rx="5" fill={SKIN} />
        {(outfit === "uniform" || outfit === "frockUniform") && (
          <rect x="-17" y="-20" width="13" height="16" fill="#fff" />
        )}
        <ellipse cx="-12" cy="-3" rx="12" ry="6" fill="#2d2d2d" />
      </g>
      <g>
        {swing(16, -16)}
        <rect x="4" y="-52" width="13" height="48" rx="5" fill={SKIN} />
        {(outfit === "uniform" || outfit === "frockUniform") && (
          <rect x="4" y="-20" width="13" height="16" fill="#fff" />
        )}
        {noRightShoe ? (
          <ellipse cx="12" cy="-4" rx="9" ry="5" fill="#fff" stroke="#ccc" />
        ) : (
          <ellipse cx="12" cy="-3" rx="12" ry="6" fill="#2d2d2d" />
        )}
      </g>
      </>
      )}

      {/* shorts and shirt */}
      {look.frock ? (
        <path d="M -22 -78 L 22 -78 L 34 -40 L -34 -40 Z" fill={look.bottom} />
      ) : (
        <rect x="-21" y="-74" width="42" height="28" rx="7" fill={look.bottom} />
      )}
      <rect
        x="-24"
        y="-120"
        width="48"
        height="54"
        rx="14"
        fill={look.top}
        stroke={outfit === "uniform" ? "#d6dbe4" : "none"}
      />
      <rect x="-24" y="-120" width="48" height="54" rx="14" fill="url(#bda-cloth)" />
      <rect x="-12" y="-121" width="24" height="7" rx="3" fill="rgba(0,0,0,0.08)" />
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

      {/* school ID card */}
      {(outfit === "uniform" || outfit === "frockUniform") && (
        <g>
          <path d="M -9 -119 L -14 -98 M 9 -119 L -6 -98" stroke="#1e88e5" strokeWidth="2" fill="none" />
          <rect x="-19" y="-98" width="16" height="20" rx="2" fill="#fff" stroke="#90a4ae" />
          <rect x="-19" y="-98" width="16" height="6" rx="2" fill="#1e88e5" />
          <circle cx="-11" cy="-86" r="3" fill="#bcaaa4" />
        </g>
      )}

      <Arm frames={armL} dur={armDur} sleeve={look.top} hold={holdL} />
      <Arm frames={armR} dur={armDur} sleeve={look.top} hold={holdR} />

      {/* head a little smaller than before, for real child proportions */}
      <g transform="translate(0 -122) scale(0.86) translate(0 122)">
        <Head eyes={eyes} mouth={mouth} hair={hair} />
      </g>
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
  holdL,
  holdR,
  walking = false,
  pants = "#37474f",
}) {
  // kinds: mother, teacher, sir, father, uncle, caretaker
  const male = kind === "father" || kind === "uncle";
  const glasses = kind === "teacher" || kind === "sir";
  const swing = (from, to) =>
    walking ? (
      <animateTransform
        attributeName="transform"
        type="rotate"
        values={`${from} 0 -96;${to} 0 -96;${from} 0 -96`}
        dur="0.8s"
        repeatCount="indefinite"
      />
    ) : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="-2" rx="44" ry="8" fill="url(#bda-shadow)" />
      {male ? (
        <>
          <g>
            {swing(-12, 12)}
            <rect x="-24" y="-100" width="20" height="94" rx="6" fill={pants} />
            <ellipse cx="-14" cy="-5" rx="15" ry="7" fill="#3e2723" />
          </g>
          <g>
            {swing(12, -12)}
            <rect x="4" y="-100" width="20" height="94" rx="6" fill={pants} />
            <ellipse cx="14" cy="-5" rx="15" ry="7" fill="#3e2723" />
          </g>
        </>
      ) : (
        <path d="M -26 -100 L 26 -100 L 34 -4 L -34 -4 Z" fill={dress}>
          {walking && (
            <animate
              attributeName="d"
              values="M -26 -100 L 26 -100 L 34 -4 L -34 -4 Z;M -26 -100 L 26 -100 L 38 -4 L -30 -4 Z;M -26 -100 L 26 -100 L 34 -4 L -34 -4 Z;M -26 -100 L 26 -100 L 30 -4 L -38 -4 Z;M -26 -100 L 26 -100 L 34 -4 L -34 -4 Z"
              dur="0.8s"
              repeatCount="indefinite"
            />
          )}
        </path>
      )}
      <rect x="-28" y="-160" width="56" height="66" rx="16" fill={dress} />
      <rect x="-28" y="-160" width="56" height="66" rx="16" fill="url(#bda-cloth)" />
      {kind === "mother" && (
        <path d="M -28 -152 L 28 -110 L 28 -98 L -28 -140 Z" fill="#f7c948" opacity="0.9" />
      )}
      <Arm frames={armL} dur={armDur} sleeve={dress} skin={ADULT_SKIN} hold={holdL} />
      <Arm frames={armR} dur={armDur} sleeve={dress} skin={ADULT_SKIN} hold={holdR} />

      <rect x="-7" y="-170" width="14" height="12" fill={ADULT_SKIN} />
      {kind !== "sir" && !male && <circle cx="0" cy="-222" r="13" fill={HAIR} />}
      <circle cx="0" cy="-192" r="25" fill={ADULT_SKIN} />
      <circle cx="0" cy="-192" r="25" fill="url(#bda-face)" />
      <path
        d={
          kind === "sir" || male
            ? "M -26 -192 Q -27 -222 0 -220 Q 27 -222 26 -192 Q 18 -208 0 -206 Q -18 -208 -26 -192 Z"
            : "M -27 -186 Q -32 -222 0 -220 Q 32 -222 27 -186 Q 22 -206 0 -204 Q -22 -206 -27 -186 Z"
        }
        fill={HAIR}
      />
      {kind === "mother" && <circle cx="0" cy="-200" r="2.5" fill="#c0392b" />}
      <g>
        <ellipse cx="-9" cy="-191" rx="5" ry="5.4" fill="#fff" />
        <ellipse cx="9" cy="-191" rx="5" ry="5.4" fill="#fff" />
        <circle cx="-8.5" cy="-190.5" r="3.2" fill="#3b2314" />
        <circle cx="9.5" cy="-190.5" r="3.2" fill="#3b2314" />
        <circle cx="-7.4" cy="-192" r="1.1" fill="#fff" />
        <circle cx="10.6" cy="-192" r="1.1" fill="#fff" />
      </g>
      <g stroke={HAIR} strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M -15 -200 Q -9 -203 -3 -200" />
        <path d="M 3 -200 Q 9 -203 15 -200" />
      </g>
      <path d="M -1 -187 Q 2 -183 -1 -181" fill="none" stroke="#9c6238" strokeWidth="1.8" strokeLinecap="round" />
      {male && (
        <path d="M -12 -177 Q 0 -171 12 -177" fill="none" stroke={HAIR} strokeWidth="4" strokeLinecap="round" />
      )}
      {glasses && (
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

function Cloud({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
      <ellipse cx="0" cy="0" rx="34" ry="16" />
      <circle cx="-16" cy="-8" r="16" />
      <circle cx="10" cy="-14" r="20" />
      <circle cx="30" cy="-4" r="13" />
    </g>
  );
}

function SkyRect({ x = 0, y = 0, w = 640, h = 360, ctx }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="url(#bda-sky)" />
      {ctx && (
        <g opacity={Math.max(0, ctx.sunOpacity) * 0.85}>
          <animateTransform attributeName="transform" type="translate" values="0 0;60 0;0 0" dur="30s" repeatCount="indefinite" />
          <Cloud x={120} y={60} />
          <Cloud x={420} y={40} s={0.8} />
          <Cloud x={560} y={95} s={0.6} />
        </g>
      )}
    </g>
  );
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
      <path d={`M ${x + 8} ${y + h - 10} L ${x + w * 0.35} ${y + 8} L ${x + w * 0.5} ${y + 8} L ${x + 22} ${y + h - 10} Z`} fill="#fff" opacity="0.18" />
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#8d6e63" strokeWidth="7" />
      <rect x={x - 8} y={y + h + 2} width={w + 16} height="8" rx="3" fill="#a1887f" />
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

// ceiling fan, seen from the side (blades spin)
function CeilingFan({ x }) {
  return (
    <g>
      <rect x={x - 2} y="0" width="4" height="22" fill="#78909c" />
      {[0, 0.12].map((delay) => (
        <ellipse key={delay} cx={x} cy="30" rx="70" ry="4" fill="#90a4ae">
          <animate attributeName="rx" values="70;8;70" dur="0.24s" begin={`${delay}s`} repeatCount="indefinite" />
        </ellipse>
      ))}
      <ellipse cx={x} cy="27" rx="15" ry="8" fill="#607d8b" />
      <ellipse cx={x - 4} cy="24" rx="6" ry="2.5" fill="#fff" opacity="0.35" />
    </g>
  );
}

function Room({ wall, floor = "#c8a27a", fan, children }) {
  return (
    <g>
      <rect x="0" y="0" width="640" height="292" fill={wall} />
      <rect x="0" y="0" width="640" height="292" fill="url(#bda-wall)" />
      <rect x="0" y="292" width="640" height="68" fill={floor} />
      <g stroke="rgba(0,0,0,0.08)" strokeWidth="2">
        {[306, 322, 340].map((fy) => (
          <line key={fy} x1="0" y1={fy} x2="640" y2={fy} />
        ))}
        {[80, 230, 390, 540].map((fx, index) => (
          <line key={fx} x1={fx + (index % 2) * 40} y1="292" x2={fx + (index % 2) * 40 - 20} y2="360" />
        ))}
      </g>
      <rect x="0" y="292" width="640" height="68" fill="url(#bda-floor)" />
      <rect x="0" y="282" width="640" height="10" fill="rgba(255,255,255,0.55)" />
      <rect x="0" y="290" width="640" height="3" fill="rgba(0,0,0,0.12)" />
      {children}
      {fan !== undefined && <CeilingFan x={fan} />}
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
      <rect x={x} y={y} width={w} height={cloth ? h - 2 : 14} rx="4" fill="url(#bda-cloth)" />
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

const Toothbrush = (
  <g>
    <rect x="0" y="-2" width="28" height="5" rx="2" fill="#3fa9f5" />
    <rect x="-9" y="-4" width="10" height="7" rx="2" fill="#fff" stroke="#9cc" />
  </g>
);

/* =========================================================
   THE SCENES
========================================================= */

function BrushScene({ ctx, outfit = "pajama" }) {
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
        outfit={outfit}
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

function MealScene({ ctx, outfit, night, withMother, helper }) {
  return (
    <g>
      <Room wall={night ? "#ffe8cc" : "#fff3d6"} floor="#b08968" fan={night ? 470 : 330}>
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
          kind={helper ? "caretaker" : "mother"}
          dress={helper ? "#26a69a" : "#d6336c"}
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

function LiftScene({ up = false }) {
  const floors = up ? ["G", "1", "2", "3", "4", "5"] : ["5", "4", "3", "2", "1", "G"];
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
        {up ? "▲" : "▼"}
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

function IndoorPlayScene({ ctx }) {
  return (
    <g>
      <Room wall="#f3e9ff" floor="#c8a27a" fan={300}>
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

function PrepareScene({ ctx }) {
  return (
    <g>
      <Room wall="#eef3ff" floor="#b08968" fan={380}>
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
   NEW DAY SCENES (updated schedule)
========================================================= */

// show a group only during part of a repeating cycle
function Phase({ from, to, dur, children }) {
  const a = (from / dur).toFixed(3);
  const b = (to / dur).toFixed(3);
  const values = [];
  const times = [];
  if (from > 0) {
    values.push(0);
    times.push(0);
  }
  values.push(1);
  times.push(from > 0 ? a : 0);
  if (to < dur) {
    values.push(0);
    times.push(b);
  }
  return (
    <g opacity={from > 0 ? 0 : 1}>
      <animate
        attributeName="opacity"
        values={values.join(";")}
        keyTimes={times.join(";")}
        calcMode="discrete"
        dur={`${dur}s`}
        repeatCount="indefinite"
      />
      {children}
    </g>
  );
}

// appear once at a time and stay
function ShowAt({ at, children, hideAt }) {
  return (
    <g opacity="0">
      <animate attributeName="opacity" values="0;1" begin={`${at}s`} dur="0.3s" fill="freeze" />
      {hideAt && <animate attributeName="opacity" values="1;0" begin={`${hideAt}s`} dur="0.3s" fill="freeze" />}
      {children}
    </g>
  );
}

const Glass = (
  <g>
    <rect x="-7" y="-20" width="14" height="20" rx="3" fill="#fffde7" stroke="#cfd8dc" />
    <rect x="-6" y="-12" width="12" height="11" fill="#fff176" />
    <circle cx="4" cy="-16" r="3" fill="#cddc39" />
  </g>
);

const Bat = (
  <g transform="rotate(-60)">
    <rect x="-3" y="-4" width="10" height="8" rx="2" fill="#5d4037" />
    <rect x="6" y="-6" width="58" height="12" rx="5" fill="#ffcc80" stroke="#e0a65b" />
  </g>
);

const Racket = (
  <g transform="rotate(-50)">
    <rect x="0" y="-2.5" width="22" height="5" rx="2" fill="#37474f" />
    <ellipse cx="38" cy="0" rx="17" ry="13" fill="none" stroke="#e53935" strokeWidth="4" />
    <g stroke="#cfd8dc" strokeWidth="1">
      <line x1="24" y1="0" x2="52" y2="0" />
      <line x1="38" y1="-11" x2="38" y2="11" />
    </g>
  </g>
);

const Marker = (
  <g transform="rotate(-30)">
    <rect x="-2" y="-3" width="26" height="7" rx="3" fill="#e53935" />
    <rect x="-8" y="-2" width="7" height="5" rx="1" fill="#b71c1c" />
  </g>
);

const NoteInHand = (
  <g transform="rotate(-20)">
    <rect x="-2" y="-12" width="36" height="18" rx="2" fill="#80deea" stroke="#4dd0e1" />
    <text x="16" y="1" textAnchor="middle" fontSize="9" fontWeight="900" fill="#006064" fontFamily="Arial, sans-serif">₹50</text>
  </g>
);

// front view bed for the two brothers
function TwoBrothersBed({ ctx, mode }) {
  const sleeping = mode === "sleep" || mode === "night";
  const night = mode === "night";
  return (
    <g>
      <Room wall="#d9e4ff" floor="#b08968" fan={210}>
        <Window x={480} y={34} w={120} h={96} ctx={ctx} />
        <WallClock x={330} y={60} minutes={ctx.minutes} />
      </Room>

      {/* bedside table and alarm clock */}
      <rect x="40" y="225" width="70" height="70" rx="6" fill="#8d6e63" />
      <g transform="translate(75 208)">
        {mode === "wake" && (
          <animateTransform attributeName="transform" type="rotate" values="-8;8;-8" dur="0.25s" repeatCount="indefinite" additive="sum" />
        )}
        <circle r="16" fill="#e74c3c" />
        <circle r="11" fill="#fff" />
        <line x1="0" y1="0" x2="0" y2="-7" stroke="#333" strokeWidth="2" />
        <line x1="0" y1="0" x2="5" y2="0" stroke="#333" strokeWidth="2" />
      </g>
      {mode === "wake" && (
        <g stroke="#e74c3c" strokeWidth="3" strokeLinecap="round">
          <line x1="48" y1="190" x2="40" y2="182" />
          <line x1="102" y1="190" x2="110" y2="182" />
          <animate attributeName="opacity" values="1;0;1" dur="0.5s" repeatCount="indefinite" />
        </g>
      )}

      {/* headboard and pillows */}
      <rect x="150" y="120" width="340" height="150" rx="20" fill="#8d5524" />
      <rect x="150" y="120" width="340" height="150" rx="20" fill="url(#bda-cloth)" />
      <rect x="164" y="132" width="312" height="20" rx="8" fill="#a0673a" />
      <ellipse cx="255" cy="214" rx="52" ry="20" fill="#fff" stroke="#e2e8f0" />
      <ellipse cx="385" cy="214" rx="52" ry="20" fill="#fff" stroke="#e2e8f0" />

      {sleeping ? (
        <>
          {/* heads on the pillows */}
          <g transform="translate(255 323) scale(0.8)">
            {night ? (
              <>
                <Phase from={0} to={4.6} dur={600}>
                  <Head eyes="open" mouth="open" />
                </Phase>
                <ShowAt at={4.6}>
                  <Head eyes="closed" mouth="smile" />
                </ShowAt>
              </>
            ) : (
              <Head eyes="closed" mouth="smile" />
            )}
          </g>
          <g transform="translate(385 314) scale(0.7)">
            {night ? (
              <>
                <Phase from={0} to={5.2} dur={600}>
                  <Head eyes="open" mouth="smile" />
                </Phase>
                <ShowAt at={5.2}>
                  <Head eyes="closed" mouth="smile" />
                </ShowAt>
              </>
            ) : (
              <Head eyes="closed" mouth="smile" />
            )}
          </g>
        </>
      ) : (
        <>
          {/* the two boys sit up slowly (hidden below the mattress) */}
          <clipPath id="bda-bed-clip">
            <rect x="0" y="0" width="640" height="288" />
          </clipPath>
          <g clipPath="url(#bda-bed-clip)">
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 70;0 70;0 0" keyTimes="0;0.35;1" dur="2.8s" fill="freeze" />
            <Phase from={0} to={2.6} dur={600}>
              <Boy x={255} y={300} s={0.8} outfit="pajama" sitting eyes="closed" mouth="open" />
              <Boy x={385} y={300} s={0.7} outfit="pajama2" sitting eyes="closed" mouth="open" />
            </Phase>
            <ShowAt at={2.6}>
              <Boy
                x={255}
                y={300}
                s={0.8}
                outfit="pajama"
                sitting
                mouth="open"
                armL={[[[-22, -110], [-44, -146], [-34, -186]], [[-22, -110], [-46, -142], [-42, -182]]]}
                armR={[[[22, -110], [44, -146], [34, -186]], [[22, -110], [46, -142], [42, -182]]]}
                armDur="1.6s"
              />
              <Boy
                x={385}
                y={300}
                s={0.7}
                outfit="pajama2"
                sitting
                armL={[[[-22, -110], [-40, -96], [-14, -136]]]}
              />
            </ShowAt>
          </g>
          </g>
        </>
      )}

      {/* blanket */}
      <path d={sleeping ? "M 150 222 Q 320 206 490 222 L 490 292 L 150 292 Z" : "M 150 250 Q 320 238 490 250 L 490 292 L 150 292 Z"} fill="#5b7bd5">
        {sleeping && (
          <animate
            attributeName="d"
            values="M 150 222 Q 320 206 490 222 L 490 292 L 150 292 Z;M 150 219 Q 320 200 490 219 L 490 292 L 150 292 Z;M 150 222 Q 320 206 490 222 L 490 292 L 150 292 Z"
            dur="3s"
            repeatCount="indefinite"
          />
        )}
      </path>
      <g fill="#fff" opacity="0.45">
        <circle cx="220" cy="262" r="5" />
        <circle cx="300" cy="276" r="5" />
        <circle cx="380" cy="262" r="5" />
        <circle cx="450" cy="278" r="5" />
      </g>
      <rect x="140" y="288" width="360" height="12" rx="4" fill="#a0673a" />

      {mode === "sleep" && <Zzz />}

      {night && (
        <>
          {/* lights off: dark room with a small night lamp */}
          <rect x="0" y="0" width="640" height="360" fill="#0b1330" opacity="0.35" />
          <circle cx="75" cy="200" r="40" fill="#fff59d" opacity="0.18" />
          <circle cx="75" cy="208" r="9" fill="#fff59d" opacity="0.9" />
          <ShowAt at={0.4} hideAt={2}>
            <Bubble x={150} y={70} text="Good night!" w={130} />
          </ShowAt>
          <ShowAt at={2} hideAt={3.6}>
            <Bubble x={370} y={80} text="School was fun!" w={160} />
          </ShowAt>
          <ShowAt at={3.6} hideAt={5}>
            <Bubble x={150} y={70} text="Sleep now!" w={120} />
          </ShowAt>
          <ShowAt at={5.4}>
            <Zzz />
          </ShowAt>
        </>
      )}
    </g>
  );
}

function LemonHoneyScene({ ctx }) {
  const dur = 8;
  const sip = [
    [[22, -110], [38, -96], [26, -84]],
    [[22, -110], [34, -124], [8, -136]],
  ];
  return (
    <g>
      {/* part 1: mother brings lemon honey to the bed */}
      <Phase from={0} to={4.3} dur={dur}>
        <Room wall="#d9e4ff" floor="#b08968" fan={210}>
          <Window x={480} y={34} w={120} h={96} ctx={ctx} />
          <WallClock x={80} y={70} minutes={ctx.minutes} />
        </Room>
        <rect x="90" y="120" width="300" height="150" rx="20" fill="#8d5524" />
        <ellipse cx="180" cy="214" rx="48" ry="18" fill="#fff" />
        <ellipse cx="300" cy="214" rx="48" ry="18" fill="#fff" />
        <Boy x={180} y={300} s={0.8} outfit="pajama" sitting armR={sip} armDur="2s" holdR={Glass} />
        <Boy x={300} y={300} s={0.7} outfit="pajama2" sitting armR={sip} armDur="2.4s" holdR={Glass} />
        <path d="M 90 250 Q 240 238 390 250 L 390 292 L 90 292 Z" fill="#5b7bd5" />
        <rect x="80" y="288" width="320" height="12" rx="4" fill="#a0673a" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="200 0;0 0;0 0" keyTimes="0;0.15;1" dur={`${dur}s`} repeatCount="indefinite" />
          <Adult
            x={480}
            y={340}
            s={0.95}
            armL={[[[-26, -150], [-50, -126], [-62, -116]]]}
            armR={[[[26, -150], [10, -124], [-30, -118]]]}
          />
          <rect x="400" y="208" width="90" height="10" rx="4" fill="#bcaaa4" />
          <text x="445" y="200" textAnchor="middle" fontSize="22">🍯</text>
        </g>
        <Bubble x={420} y={60} text="Lemon honey!" w={150} />
      </Phase>

      {/* part 2: he switches on the geyser */}
      <Phase from={4.3} to={dur} dur={dur}>
        <Room wall="#e6f7fa" floor="#9fb8c4">
          <Tiles />
        </Room>
        {/* geyser */}
        <rect x="380" y="40" width="120" height="170" rx="30" fill="#fafafa" stroke="#cfd8dc" strokeWidth="4" />
        <rect x="380" y="40" width="120" height="170" rx="30" fill="url(#bda-cloth)" />
        <rect x="400" y="70" width="80" height="22" rx="6" fill="#1565c0" />
        <text x="440" y="86" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily="Arial, sans-serif">GEYSER</text>
        <circle cx="440" cy="124" r="16" fill="#eceff1" stroke="#90a4ae" strokeWidth="3" />
        <line x1="440" y1="124" x2="450" y2="114" stroke="#e53935" strokeWidth="3" strokeLinecap="round" />
        <circle cx="440" cy="160" r="10" fill="#9e9e9e">
          <animate attributeName="fill" values="#9e9e9e;#ff3d00" keyTimes="0;0.74" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
        </circle>
        <circle cx="440" cy="160" r="22" fill="#ff7043" opacity="0">
          <animate attributeName="opacity" values="0;0.45" keyTimes="0;0.74" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
        </circle>
        <path d="M 425 210 v 40 M 455 210 v 40 h 30 v 12" stroke="#90a4ae" strokeWidth="6" fill="none" />
        <rect x="476" y="258" width="20" height="10" rx="3" fill="#78909c" />
        {/* switch board */}
        <rect x="200" y="120" width="70" height="56" rx="6" fill="#fff" stroke="#b0bec5" strokeWidth="3" />
        <rect x="222" y="134" width="26" height="30" rx="4" fill="#eceff1" stroke="#90a4ae" />
        <rect x="226" y="138" width="18" height="12" rx="2" fill="#78909c">
          <animate attributeName="y" values="138;148" keyTimes="0;0.74" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
          <animate attributeName="fill" values="#78909c;#ef5350" keyTimes="0;0.74" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
        </rect>
        <Boy
          x={170}
          y={330}
          outfit="pajama"
          armR={[
            [[22, -110], [28, -86], [30, -63]],
            [[22, -110], [28, -86], [30, -63]],
            [[22, -110], [28, -86], [30, -63]],
            [[22, -110], [28, -86], [30, -63]],
            [[22, -110], [28, -86], [30, -63]],
            [[22, -110], [48, -150], [62, -186]],
            [[22, -110], [48, -150], [62, -186]],
            [[22, -110], [28, -86], [30, -63]],
          ]}
          armDur={`${dur}s`}
        />
        <g opacity="0">
          <animate attributeName="opacity" values="0;1" keyTimes="0;0.76" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
          <Bubble x={260} y={40} text="Geyser ON!" w={130} />
        </g>
      </Phase>
    </g>
  );
}

function ApartmentBlocks({ ctx }) {
  return (
    <g>
      {[
        [10, 70, 150, "#c5cae9"],
        [170, 40, 140, "#ffe0b2"],
        [320, 80, 150, "#c8e6c9"],
        [480, 50, 150, "#d1c4e9"],
      ].map(([x, y, w, color]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={290 - y} fill={color} stroke="#9fa8da" strokeWidth="2" />
          {Array.from({ length: Math.floor((260 - y) / 40) }, (_, row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={x + 16 + col * 44}
                y={y + 16 + row * 40}
                width="26"
                height="22"
                fill={ctx.night ? "#fff59d" : "#e3f2fd"}
                stroke="#90a4ae"
              />
            ))
          )}
        </g>
      ))}
    </g>
  );
}

function WalkScene({ ctx }) {
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <ApartmentBlocks ctx={ctx} />
      <rect x="0" y="250" width="640" height="40" fill="#a5d6a7" />
      {[60, 250, 430, 600].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="222" width="10" height="40" fill="#795548" />
          <circle cx={x} cy="214" r="22" fill="#66bb6a" />
        </g>
      ))}
      <rect x="0" y="288" width="640" height="72" fill="#d7ccc8" />
      <rect x="0" y="286" width="640" height="6" fill="#bcaaa4" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="-160 0;760 0" dur="6s" repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="0.4s" repeatCount="indefinite" />
          <Adult x={0} y={348} s={0.85} walking armR={[[[26, -150], [40, -118], [50, -94]]]} />
          <Boy
            x={60}
            y={350}
            s={0.75}
            outfit="home"
            walking
            armL={[[[-22, -110], [-40, -96], [-58, -96]]]}
            armR={[[[22, -110], [34, -86], [40, -64]], [[22, -110], [20, -86], [14, -64]]]}
            armDur="0.7s"
          />
        </g>
      </g>
      <Bubble x={230} y={60} text="One round!" w={130} />
    </g>
  );
}

function SchoolBus({ x, y, doorOpen = false, kids = true, label = "SCHOOL BUS" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width="300" height="110" rx="16" fill="#ffc107" />
      <rect x="0" y="76" width="300" height="10" fill="#212121" opacity="0.8" />
      <text x="150" y="104" textAnchor="middle" fontSize="14" fontWeight="900" fill="#5d4037" fontFamily="Arial, sans-serif">
        {label}
      </text>
      {[14, 72, 130].map((wx) => (
        <rect key={wx} x={wx} y="14" width="48" height="44" rx="6" fill="#bbdefb" />
      ))}
      <rect x="196" y="14" width="44" height="86" rx="4" fill={doorOpen ? "#455a64" : "#90caf9"} stroke="#f57f17" strokeWidth="3" />
      <rect x="250" y="14" width="38" height="44" rx="6" fill="#bbdefb" />
      {kids && (
        <>
          <g transform="translate(38 126) scale(0.5)">
            <Head eyes="open" mouth="smile" hair="girl" />
          </g>
          <g transform="translate(96 126) scale(0.5)">
            <Head eyes="open" mouth="smile" />
          </g>
        </>
      )}
      {[60, 250].map((wx) => (
        <g key={wx} transform={`translate(${wx} 112)`}>
          <circle r="20" fill="#212121" />
          <circle r="8" fill="#9e9e9e" />
        </g>
      ))}
    </g>
  );
}

function Road() {
  return (
    <g>
      <rect x="0" y="292" width="640" height="68" fill="#616161" />
      <rect x="0" y="286" width="640" height="8" fill="#bdbdbd" />
      {Array.from({ length: 8 }, (_, index) => (
        <rect key={index} x={index * 90 + 10} y="324" width="44" height="6" fill="#fff" />
      ))}
    </g>
  );
}

function BusStop() {
  return (
    <g>
      <rect x="520" y="120" width="8" height="170" fill="#546e7a" />
      <rect x="486" y="100" width="76" height="40" rx="8" fill="#1e88e5" />
      <text x="524" y="126" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff" fontFamily="Arial, sans-serif">BUS STOP</text>
    </g>
  );
}

function BusWaitScene({ ctx }) {
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <ApartmentBlocks ctx={ctx} />
      <rect x="0" y="230" width="640" height="60" fill="#e0e0e0" />
      <rect x="60" y="200" width="200" height="90" fill="#cfd8dc" stroke="#90a4ae" strokeWidth="3" />
      <rect x="110" y="214" width="100" height="22" rx="4" fill="#fff" />
      <text x="160" y="230" textAnchor="middle" fontSize="12" fontWeight="900" fill="#455a64" fontFamily="Arial, sans-serif">APARTMENT</text>
      <Road />
      <BusStop />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="0.6s" repeatCount="indefinite" />
        <Boy x={400} y={300} outfit="uniform" bag armL={[[[-22, -110], [-30, -92], [-18, -84]]]} armR={[[[22, -110], [44, -130], [62, -150]]]} />
      </g>
      <ShowAt at={1.5}>
        <Bubble x={240} y={60} text="Bus is coming!" w={160} />
      </ShowAt>
      <g>
        <animateTransform attributeName="transform" type="translate" values="120 0;120 0;0 0" keyTimes="0;0.5;1" dur="5s" fill="freeze" />
        <SchoolBus x={560} y={176} />
      </g>
    </g>
  );
}

function BoardBusScene({ ctx }) {
  const dur = 6;
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <ApartmentBlocks ctx={ctx} />
      <Road />
      <BusStop />
      {/* bus comes in, stops, then drives on */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="520 0;0 0;0 0;-700 0" keyTimes="0;0.25;0.75;1" dur={`${dur}s`} repeatCount="indefinite" />
        <SchoolBus x={150} y={176} doorOpen />
      </g>
      {/* he walks to the door and climbs in */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;-120 0;-120 -12" keyTimes="0;0.3;0.6;0.7" dur={`${dur}s`} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.68;0.72;0.98;1" dur={`${dur}s`} repeatCount="indefinite" />
        <Boy x={490} y={300} outfit="uniform" bag walking />
      </g>
    </g>
  );
}

function SchoolBuilding({ x = 380 }) {
  return (
    <g>
      <rect x={x} y="100" width="250" height="190" fill="#ffccbc" stroke="#d84315" strokeWidth="3" />
      <path d={`M ${x - 10} 102 L ${x + 125} 50 L ${x + 260} 102 Z`} fill="#d84315" />
      <rect x={x + 60} y="114" width="130" height="28" rx="4" fill="#fff" />
      <text x={x + 125} y="134" textAnchor="middle" fontSize="16" fontWeight="900" fill="#d84315" fontFamily="Arial, sans-serif">SCHOOL</text>
      {[20, 180].map((wx) => (
        <rect key={wx} x={x + wx} y="160" width="50" height="40" fill="#bbdefb" stroke="#8d6e63" strokeWidth="3" />
      ))}
      <rect x={x + 95} y="190" width="60" height="100" fill="#8d6e63" />
    </g>
  );
}

function ReachSchoolScene({ ctx }) {
  const dur = 6;
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <SchoolBuilding />
      <Road />
      <SchoolBus x={-40} y={176} doorOpen kids={false} />
      {[
        [0, "frockUniform", "girl"],
        [0.8, "uniform", "boy"],
        [1.6, "uniform", "boy"],
      ].map(([delay, outfit, hair], index) => (
        <g key={index} opacity="0">
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.9;1" begin={`${delay}s`} dur={`${dur - 1.6}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 0;290 -20" begin={`${delay}s`} dur={`${dur - 1.6}s`} repeatCount="indefinite" />
          <Boy x={180} y={310} s={index === 1 ? 0.8 : 0.72} outfit={outfit} hair={hair} bag walking />
        </g>
      ))}
    </g>
  );
}

const FOLDED_L = [[[-22, -110], [-30, -94], [-4, -106]]];
const FOLDED_R = [[[22, -110], [30, -94], [4, -106]]];

function AssemblyScene({ ctx }) {
  const back = [90, 190, 450, 550];
  const front = [150, 265, 380, 495];
  return (
    <g>
      <Room wall="#e8eaf6" floor="#bcaaa4">
        <rect x="120" y="20" width="400" height="46" rx="10" fill="#5c6bc0" />
        <text x="320" y="52" textAnchor="middle" fontSize="24" fontWeight="900" fill="#fff" fontFamily="Arial, sans-serif">Morning Prayer 🙏</text>
        <WallClock x={580} y={60} minutes={ctx.minutes} />
        <rect x="30" y="80" width="14" height="200" fill="#9fa8da" />
        <rect x="596" y="110" width="14" height="170" fill="#9fa8da" />
      </Room>
      <rect x="240" y="196" width="160" height="22" rx="6" fill="#8d6e63" />
      <Adult x={320} y={202} s={0.5} kind="teacher" dress="#7e57c2" armL={[[[-26, -150], [-34, -128], [-6, -138]]]} armR={[[[26, -150], [34, -128], [6, -138]]]} />
      {back.map((x, index) => (
        <Boy key={x} x={x} y={260} s={0.55} outfit={index % 2 ? "frockUniform" : "uniform"} hair={index % 2 ? "girl" : "boy"} eyes="closed" armL={FOLDED_L} armR={FOLDED_R} />
      ))}
      {front.map((x, index) => (
        <Boy key={x} x={x} y={340} s={0.66} outfit={index === 1 ? "uniform" : index % 2 ? "frockUniform" : "uniform"} hair={index === 1 || index % 2 === 0 ? "boy" : "girl"} eyes="closed" armL={FOLDED_L} armR={FOLDED_R} />
      ))}
      {[0, 1, 2].map((index) => (
        <text key={index} x={90 + index * 210} y="120" fontSize="26" fill="#5c6bc0" opacity="0">
          ♪
          <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${index * 0.8}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 10;0 -30" dur="2.4s" begin={`${index * 0.8}s`} repeatCount="indefinite" />
        </text>
      ))}
    </g>
  );
}

function ClassBoard({ ctx, children }) {
  return (
    <Room wall="#fdf2e3" floor="#c8a27a" fan={560}>
      <rect x="110" y="24" width="380" height="150" rx="6" fill="#2e7d32" stroke="#8d6e63" strokeWidth="8" />
      <WallClock x={565} y={70} minutes={ctx.minutes} />
      {children}
    </Room>
  );
}

function ClassStudents({ raiseHand = false }) {
  const kids = [
    [150, "frockUniform", "girl"],
    [330, "uniform", "boy"],
    [510, "uniform", "boy"],
  ];
  return (
    <g>
      {kids.map(([x, outfit, hair], index) => (
        <g key={x}>
          <Boy
            x={x}
            y={352}
            s={0.72}
            outfit={outfit}
            hair={hair}
            sitting
            armL={[[[-22, -110], [-36, -90], [-22, -78]]]}
            armR={
              raiseHand && index === 1
                ? [[[22, -110], [36, -90], [24, -78]], [[22, -110], [36, -150], [32, -192]], [[22, -110], [36, -150], [32, -192]]]
                : [[[22, -110], [36, -90], [22, -78]]]
            }
            armDur="3s"
          />
          <Table x={x - 70} y={290} w={140} h={50} top="#bf8a5a" cloth="#d7a86e" />
        </g>
      ))}
      <rect x="310" y="280" width="40" height="12" rx="2" fill="#42a5f5" />
    </g>
  );
}

function ClassWriteScene({ ctx }) {
  return (
    <g>
      <ClassBoard ctx={ctx}>
        <clipPath id="bda-chalk">
          <rect x="250" y="40" width="0" height="130">
            <animate attributeName="width" values="0;230;230" keyTimes="0;0.7;1" dur="7s" repeatCount="indefinite" />
          </rect>
        </clipPath>
        <g clipPath="url(#bda-chalk)" fill="#fff" fontFamily="Comic Sans MS, Arial, sans-serif" fontWeight="700">
          <text x="260" y="88" fontSize="30">3 + 2 = 5</text>
          <text x="260" y="140" fontSize="30">Cat Bat Mat</text>
        </g>
      </ClassBoard>
      <Adult
        x={190}
        y={300}
        s={0.85}
        kind="teacher"
        dress="#7e57c2"
        armR={[
          [[26, -150], [60, -176], [86, -196]],
          [[26, -150], [62, -170], [94, -186]],
          [[26, -150], [60, -176], [100, -196]],
        ]}
        armDur="0.9s"
        holdR={<rect x="-2" y="-3" width="10" height="5" fill="#fff" />}
      />
      <ClassStudents />
    </g>
  );
}

function ClassTeachScene({ ctx }) {
  return (
    <g>
      <ClassBoard ctx={ctx}>
        <g fill="none" stroke="#fff" strokeWidth="4">
          <circle cx="190" cy="100" r="30" />
          <rect x="270" y="70" width="60" height="60" />
          <path d="M 410 130 L 440 70 L 470 130 Z" />
        </g>
        <g fill="#fff" fontFamily="Comic Sans MS, Arial, sans-serif" fontWeight="700" fontSize="14" textAnchor="middle">
          <text x="190" y="160">Circle</text>
          <text x="300" y="160">Square</text>
          <text x="440" y="160">Triangle</text>
        </g>
      </ClassBoard>
      <Adult
        x={560}
        y={300}
        s={0.85}
        kind="teacher"
        dress="#ec407a"
        armL={[
          [[-26, -150], [-60, -170], [-110, -190]],
          [[-26, -150], [-60, -168], [-100, -178]],
        ]}
        armDur="1.6s"
        holdL={<line x1="0" y1="0" x2="-70" y2="-30" stroke="#6d4c41" strokeWidth="4" strokeLinecap="round" />}
      />
      <ClassStudents raiseHand />
      <ShowAt at={1}>
        <Bubble x={430} y={190} text="What shape?" w={140} />
      </ShowAt>
    </g>
  );
}

function SnackBreakScene({ ctx }) {
  return (
    <g>
      <ClassBoard ctx={ctx}>
        <text x="300" y="112" textAnchor="middle" fontSize="34" fill="#fff" fontWeight="700" fontFamily="Comic Sans MS, Arial, sans-serif">
          Break Time!
        </text>
      </ClassBoard>
      {[
        [190, "frockUniform", "girl", "1.4s"],
        [320, "uniform", "boy", "1.6s"],
        [450, "uniform", "boy", "1.2s"],
      ].map(([x, outfit, hair, dur]) => (
        <Boy
          key={x}
          x={x}
          y={330}
          s={0.8}
          outfit={outfit}
          hair={hair}
          sitting
          mouth="chew"
          armR={[
            [[22, -110], [40, -94], [26, -84]],
            [[22, -110], [38, -120], [7, -134]],
          ]}
          armDur={dur}
          holdR={<circle r="6" fill="#ffb74d" />}
        />
      ))}
      <Table x={120} y={262} w={400} top="#bf8a5a" cloth="#d7a86e" />
      {/* steel tiffin boxes */}
      {[170, 300, 430].map((x) => (
        <g key={x}>
          <rect x={x} y="232" width="44" height="30" rx="5" fill="url(#bda-steel)" stroke="#78909c" />
          <line x1={x} y1="242" x2={x + 44} y2="242" stroke="#78909c" />
          <line x1={x} y1="252" x2={x + 44} y2="252" stroke="#78909c" />
          <path d={`M ${x + 8} 232 q 14 -14 28 0`} fill="none" stroke="#78909c" strokeWidth="3" />
          <ellipse cx={x + 22} cy="232" rx="16" ry="3" fill="#fff59d" />
        </g>
      ))}
    </g>
  );
}

function Bike({ rider = true }) {
  return (
    <g>
      <circle cx="0" cy="0" r="24" fill="#212121" />
      <circle cx="0" cy="0" r="10" fill="#9e9e9e" />
      <circle cx="130" cy="0" r="24" fill="#212121" />
      <circle cx="130" cy="0" r="10" fill="#9e9e9e" />
      <path d="M 0 0 L 40 -40 L 100 -40 L 130 0" fill="none" stroke="#1565c0" strokeWidth="10" strokeLinejoin="round" />
      <rect x="30" y="-60" width="90" height="26" rx="12" fill="#1e88e5" />
      <rect x="20" y="-66" width="60" height="12" rx="6" fill="#263238" />
      <line x1="120" y1="-40" x2="130" y2="-80" stroke="#37474f" strokeWidth="6" />
      <line x1="122" y1="-80" x2="142" y2="-80" stroke="#37474f" strokeWidth="6" strokeLinecap="round" />
      <circle cx="146" cy="-56" r="7" fill="#fff59d" />
      {rider && (
        <g>
          <rect x="70" y="-96" width="22" height="44" rx="8" fill="#37474f" />
          <rect x="64" y="-150" width="40" height="58" rx="12" fill="#43a047" />
          <polyline points="90,-140 112,-110 124,-82" fill="none" stroke={ADULT_SKIN} strokeWidth="10" strokeLinecap="round" />
          <circle cx="84" cy="-170" r="20" fill={ADULT_SKIN} />
          <path d="M 62 -172 Q 62 -198 84 -198 Q 108 -198 106 -170 Z" fill="#e53935" />
          <rect x="88" y="-178" width="18" height="8" rx="3" fill="#90caf9" />
          <circle cx="92" cy="-166" r="2.4" fill="#24170f" />
        </g>
      )}
    </g>
  );
}

function BikeScene({ ctx }) {
  const dur = 7;
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <SchoolBuilding x={20} />
      <Road />
      {/* he waits at the gate, then walks to the bike */}
      <g>
        <animate attributeName="opacity" values="1;0" keyTimes="0;0.45" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;90 0" keyTimes="0;0.3;0.45" dur={`${dur}s`} repeatCount="indefinite" />
        <Boy x={300} y={300} outfit="uniform" bag armR={[[[22, -110], [40, -140], [38, -178]], [[22, -110], [46, -138], [54, -174]]]} armDur="0.7s" />
      </g>
      {/* uncle's bike comes, waits, and rides home with him */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="700 0;0 0;0 0;700 0" keyTimes="0;0.28;0.62;1" dur={`${dur}s`} repeatCount="indefinite" />
        <g transform="translate(360 290)">
          <g opacity="0">
            <animate attributeName="opacity" values="0;1" keyTimes="0;0.45" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
            <Boy x={52} y={-36} s={0.62} outfit="uniform" bag sitting armL={[[[-22, -110], [-34, -92], [-10, -80]]]} armR={[[[22, -110], [40, -96], [56, -90]]]} />
          </g>
          <Bike />
        </g>
      </g>
      <ShowAt at={1.8}>
        <Bubble x={440} y={50} text="Hello uncle!" w={140} />
      </ShowAt>
    </g>
  );
}

function OfficeRoom({ x, ctx, adult, laptopFaces }) {
  return (
    <g>
      <rect x={x} y="0" width="250" height="292" fill="#eef2ff" />
      <rect x={x} y="292" width="250" height="68" fill="#b08968" />
      <Table x={x + 30} y={238} w={190} top="#8d6e63" />
      {adult}
      {/* laptop */}
      <rect x={x + 90} y="190" width="80" height="50" rx="4" fill="#263238" />
      <rect x={x + 95} y="195" width="70" height="40" fill={laptopFaces ? "#90caf9" : "#b2dfdb"} />
      {laptopFaces && (
        <g fill={ADULT_SKIN}>
          <circle cx={x + 112} cy="210" r="6" />
          <circle cx={x + 130} cy="210" r="6" />
          <circle cx={x + 148} cy="210" r="6" />
        </g>
      )}
      <rect x={x + 80} y="238" width="100" height="6" rx="2" fill="#455a64" />
      <WallClock x={x + 210} y={50} r={18} minutes={ctx.minutes} />
    </g>
  );
}

function QuietScene({ ctx }) {
  return (
    <g>
      <rect x="0" y="0" width="640" height="360" fill="#d7ccc8" />
      <OfficeRoom
        x={0}
        ctx={ctx}
        laptopFaces
        adult={
          <Adult x={130} y={300} s={0.8} armL={[[[-26, -150], [-30, -120], [-8, -112]]]} armR={[[[26, -150], [30, -120], [8, -112]], [[26, -150], [30, -122], [12, -116]]]} armDur="0.5s" />
        }
      />
      <OfficeRoom
        x={390}
        ctx={ctx}
        laptopFaces
        adult={
          <Adult x={520} y={300} s={0.8} kind="father" dress="#5c6bc0" armL={[[[-26, -150], [-30, -120], [-8, -112]], [[-26, -150], [-30, -122], [-12, -116]]]} armR={[[[26, -150], [30, -120], [8, -112]]]} armDur="0.5s" />
        }
      />
      {/* headsets */}
      {[130, 520].map((hx) => (
        <g key={hx} fill="#212121">
          <path d={`M ${hx - 21} 150 Q ${hx} 104 ${hx + 21} 150`} fill="none" stroke="#212121" strokeWidth="4" />
          <rect x={hx - 26} y="142" width="8" height="16" rx="3" />
          <rect x={hx + 18} y="142" width="8" height="16" rx="3" />
        </g>
      ))}
      <rect x="250" y="0" width="12" height="292" fill="#a1887f" />
      <rect x="378" y="0" width="12" height="292" fill="#a1887f" />
      <Bubble x={20} y={62} text="Meeting" w={100} />
      <Bubble x={410} y={20} text="Meeting" w={100} />
      {/* he tiptoes quietly past */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-30 0;30 0;-30 0" dur="6s" repeatCount="indefinite" />
        <Boy x={320} y={330} s={0.85} outfit="uniform" armR={[[[22, -110], [34, -120], [6, -134]]]} />
      </g>
      <Bubble x={260} y={90} text="Shh!" w={70} />
    </g>
  );
}

function WashScene({ ctx, outfit }) {
  return (
    <g>
      <Room wall="#e6f7fa" floor="#9fb8c4">
        <Tiles />
      </Room>
      <rect x="250" y="40" width="160" height="110" rx="12" fill="#cfefff" stroke="#9ab" strokeWidth="5" />
      <path d="M 250 200 h 160 q 0 40 -80 40 q -80 0 -80 -40 Z" fill="#fff" stroke="#cfd8dc" strokeWidth="3" />
      <rect x="315" y="238" width="30" height="55" fill="#eceff1" />
      <path d="M 330 176 v -10 h 26" fill="none" stroke="#90a4ae" strokeWidth="7" />
      <g stroke="#4fc3f7" strokeWidth="4" strokeLinecap="round">
        <line x1="330" y1="182" x2="330" y2="200">
          <animate attributeName="opacity" values="1;0.4;1" dur="0.3s" repeatCount="indefinite" />
        </line>
      </g>
      <rect x="470" y="120" width="90" height="8" rx="4" fill="#90a4ae" />
      <path d="M 480 128 h 70 v 90 q -35 12 -70 0 Z" fill="#81c784" />
      <rect x="430" y="186" width="26" height="16" rx="5" fill="#f8bbd0" />
      <Boy
        x={200}
        y={330}
        outfit={outfit}
        armL={[[[-22, -110], [-34, -132], [-8, -150]], [[-22, -110], [-32, -128], [-12, -140]]]}
        armR={[[[22, -110], [34, -132], [8, -150]], [[22, -110], [32, -128], [12, -140]]]}
        armDur="0.5s"
        eyes="closed"
      />
      <g fill="#81d4fa">
        {[
          [180, 160],
          [222, 150],
          [200, 140],
        ].map(([cx, cy], index) => (
          <circle key={index} cx={cx} cy={cy} r="4">
            <animate attributeName="cy" values={`${cy};${cy + 30}`} dur="0.6s" begin={`${index * 0.2}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0" dur="0.6s" begin={`${index * 0.2}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </g>
  );
}

/* -------------------------------------------
   BABY SISTER (under 1 year), sitting.
   Bottom centre at 0,0.
------------------------------------------- */

function Baby({ x, y, s = 1, laugh = true, bib = false }) {
  const arm = (side, dur) => (
    <g>
      <animateTransform
        attributeName="transform"
        type="rotate"
        values={`${side * 10} ${side * 15} -42;${side * -35} ${side * 15} -42;${side * 10} ${side * 15} -42`}
        dur={dur}
        repeatCount="indefinite"
      />
      <rect x={side > 0 ? 11 : -20} y="-44" width="9" height="24" rx="4.5" fill="#f8bbd0" />
      <circle cx={side * 15.5} cy="-18" r="5.5" fill={SKIN} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="34" ry="6" fill="url(#bda-shadow)" />
      {/* legs */}
      <ellipse cx="-15" cy="-7" rx="13" ry="7" fill={SKIN} />
      <ellipse cx="15" cy="-7" rx="13" ry="7" fill={SKIN} />
      <circle cx="-27" cy="-6" r="5" fill={SKIN} />
      <circle cx="27" cy="-6" r="5" fill={SKIN} />
      {/* nappy and romper */}
      <ellipse cx="0" cy="-14" rx="22" ry="13" fill="#fff" />
      <rect x="-18" y="-50" width="36" height="38" rx="16" fill="#f48fb1" />
      <rect x="-18" y="-50" width="36" height="38" rx="16" fill="url(#bda-cloth)" />
      {bib && <path d="M -12 -50 Q 0 -30 12 -50 Z" fill="#fff" stroke="#f48fb1" />}
      {arm(-1, "0.9s")}
      {arm(1, "1.1s")}
      {/* head */}
      <circle cx="0" cy="-70" r="21" fill={SKIN} />
      <circle cx="0" cy="-70" r="21" fill="url(#bda-face)" />
      <circle cx="-20" cy="-70" r="4" fill={SKIN} />
      <circle cx="20" cy="-70" r="4" fill={SKIN} />
      <path d="M -6 -90 q 6 -8 12 -2 q -6 -2 -6 4" fill={HAIR} />
      <path d="M -14 -86 q 14 -10 28 0" fill="none" stroke={HAIR} strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(14 -88)">
        <path d="M 0 0 l -7 -5 v 10 Z M 0 0 l 7 -5 v 10 Z" fill="#ec407a" />
        <circle r="2.5" fill="#ad1457" />
      </g>
      <g fill="#24170f">
        <ellipse cx="-7" cy="-71" rx="2.6" ry="3" />
        <ellipse cx="7" cy="-71" rx="2.6" ry="3" />
      </g>
      <circle cx="-6" cy="-72" r="0.9" fill="#fff" />
      <circle cx="8" cy="-72" r="0.9" fill="#fff" />
      <circle cx="-12" cy="-63" r="4" fill="#f08a7e" opacity="0.45" />
      <circle cx="12" cy="-63" r="4" fill="#f08a7e" opacity="0.45" />
      {laugh ? (
        <path d="M -5 -61 Q 0 -54 5 -61 Z" fill="#8a2f2f">
          <animate attributeName="d" values="M -5 -61 Q 0 -54 5 -61 Z;M -5 -61 Q 0 -57 5 -61 Z;M -5 -61 Q 0 -54 5 -61 Z" dur="0.6s" repeatCount="indefinite" />
        </path>
      ) : (
        <path d="M -4 -60 Q 0 -57 4 -60" fill="none" stroke="#8a2f2f" strokeWidth="1.8" strokeLinecap="round" />
      )}
    </g>
  );
}

const Rattle = (
  <g transform="rotate(-40)">
    <rect x="0" y="-2" width="20" height="5" rx="2" fill="#ffca28" />
    <circle cx="26" cy="0" r="9" fill="#42a5f5" stroke="#fff" strokeWidth="2" />
    <circle cx="23" cy="-3" r="2" fill="#fff" />
  </g>
);

function SisterScene({ ctx }) {
  const dur = 8;
  return (
    <g>
      <Room wall="#fde7f3" floor="#c8a27a" fan={470}>
        <Window x={60} y={40} ctx={ctx} curtain="#f8bbd0" />
        <WallClock x={330} y={60} minutes={ctx.minutes} />
      </Room>
      {/* soft play mat with toys */}
      <ellipse cx="320" cy="318" rx="240" ry="30" fill="#b3e5fc" />
      <ellipse cx="320" cy="318" rx="200" ry="22" fill="#fff9c4" opacity="0.8" />
      <g>
        <rect x="520" y="300" width="10" height="20" fill="#8d6e63" />
        {["#ef5350", "#ffca28", "#66bb6a", "#42a5f5"].map((color, index) => (
          <ellipse key={color} cx="525" cy={312 - index * 7} rx={18 - index * 3} ry="4" fill={color} />
        ))}
      </g>
      <circle cx="150" cy="312" r="10" fill="#ab47bc" stroke="#fff" strokeWidth="2" />

      {/* big brother sits with her and shakes a rattle */}
      <Boy
        x={250}
        y={356}
        outfit="home"
        sitting
        mouth="open"
        armR={[
          [[22, -110], [50, -110], [78, -120]],
          [[22, -110], [50, -104], [80, -108]],
        ]}
        armDur="0.35s"
        holdR={Rattle}
      />

      {/* caretaker comes and takes the baby */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="330 0;330 0;0 0;0 0;330 0" keyTimes="0;0.62;0.72;0.8;1" dur={`${dur}s`} repeatCount="indefinite" />
        <Adult
          x={480}
          y={344}
          s={0.95}
          kind="caretaker"
          dress="#26a69a"
          armL={[[[-26, -150], [-44, -120], [-14, -100]]]}
          armR={[[[26, -150], [40, -118], [10, -96]]]}
        />
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;62 -66;62 -66;392 -66" keyTimes="0;0.74;0.78;0.8;1" dur={`${dur}s`} repeatCount="indefinite" />
        <Baby x={400} y={318} s={0.9} />
      </g>

      <g>
        <animate attributeName="opacity" values="1;0" keyTimes="0;0.6" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
        <Bubble x={150} y={60} text="Peek-a-boo!" w={140} />
        <text x="430" y="200" fontSize="18" fontWeight="900" fill="#ec407a" fontFamily="Arial, sans-serif">
          hee hee!
          <animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite" />
        </text>
      </g>
      <g opacity="0">
        <animate attributeName="opacity" values="0;1;0" keyTimes="0;0.72;0.98" calcMode="discrete" dur={`${dur}s`} repeatCount="indefinite" />
        <Bubble x={120} y={60} text="Bye bye, chelli!" w={170} />
      </g>
    </g>
  );
}

function HugScene({ ctx }) {
  return (
    <g>
      <Room wall="#fff3e0" floor="#b08968" fan={260}>
        <Window x={460} y={40} ctx={ctx} curtain="#ffcc80" />
        <WallClock x={100} y={70} minutes={ctx.minutes} />
      </Room>
      <Adult x={320} y={334} armL={[[[-26, -150], [-40, -120], [-30, -100]]]} armR={[[[26, -150], [40, -120], [30, -100]]]} />
      <Boy x={320} y={338} s={0.92} outfit="home" />
      {/* mother's arms around him */}
      <polyline points="294,184 268,232 336,250" fill="none" stroke={ADULT_SKIN} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="346,184 372,232 306,248" fill="none" stroke={ADULT_SKIN} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="294,184 280,210" fill="none" stroke="#d6336c" strokeWidth="14" strokeLinecap="round" />
      <polyline points="346,184 360,210" fill="none" stroke="#d6336c" strokeWidth="14" strokeLinecap="round" />
      {[0, 1, 2, 3].map((index) => (
        <text key={index} x={240 + index * 50} y="120" fontSize="24" opacity="0">
          ❤️
          <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${index * 0.5}s`} repeatCount="indefinite" />
          <animateTransform attributeName="transform" type="translate" values="0 20;0 -40" dur="2.4s" begin={`${index * 0.5}s`} repeatCount="indefinite" />
        </text>
      ))}
      <Bubble x={410} y={170} text="Love you, Mummy!" w={180} />
    </g>
  );
}

function OnlineCallScene({ ctx }) {
  return (
    <g>
      <Room wall="#e3f2fd" floor="#b08968" fan={330}>
        <Window x={40} y={40} ctx={ctx} curtain="#90caf9" />
        <WallClock x={580} y={60} minutes={ctx.minutes} />
      </Room>
      <Boy
        x={240}
        y={330}
        outfit="home"
        sitting
        mouth="open"
        armR={[[[22, -110], [44, -140], [40, -176]], [[22, -110], [48, -138], [56, -172]]]}
        armDur="0.7s"
      />
      <path d="M 212 176 Q 240 118 268 176" fill="none" stroke="#263238" strokeWidth="5" />
      <rect x="206" y="168" width="10" height="22" rx="4" fill="#263238" />
      <rect x="264" y="168" width="10" height="22" rx="4" fill="#263238" />
      <Table x={150} y={250} w={340} top="#a1887f" cloth="#ffe0b2" />
      {/* tablet with the call */}
      <rect x="350" y="120" width="150" height="110" rx="10" fill="#263238" />
      <rect x="358" y="128" width="134" height="94" rx="4" fill="#e3f2fd" />
      <g transform="translate(425 246) scale(0.45)">
        <Head eyes="open" mouth="open" hair="girl" />
      </g>
      {[372, 476].map((x) => (
        <rect key={x} x={x - 12} y="134" width="26" height="20" rx="3" fill="#90caf9" />
      ))}
      <path d="M 410 230 L 400 252 L 450 252 L 440 230 Z" fill="#455a64" />
      <Bubble x={60} y={170} text="Hello!" w={90} />
    </g>
  );
}

function MoneyNote({ x, y, value, color, text = "#3e2723" }) {
  return (
    <g>
      <rect x={x} y={y} width="62" height="30" rx="3" fill={color} stroke="rgba(0,0,0,0.25)" />
      <circle cx={x + 46} cy={y + 15} r="9" fill="rgba(255,255,255,0.5)" />
      <text x={x + 22} y={y + 20} textAnchor="middle" fontSize="13" fontWeight="900" fill={text} fontFamily="Arial, sans-serif">
        ₹{value}
      </text>
    </g>
  );
}

function TuitionMoneyScene({ ctx }) {
  return (
    <g>
      <Room wall="#eaf6ea" floor="#b08968">
        <rect x="150" y="24" width="340" height="120" rx="6" fill="#fff" stroke="#90a4ae" strokeWidth="6" />
        <g fontFamily="Comic Sans MS, Arial, sans-serif" fontWeight="700" fontSize="20">
          <text x="166" y="64" fill="#2e7d32">Ascending: 2, 4, 7, 9 ↑</text>
          <text x="166" y="112" fill="#c62828">Descending: 9, 7, 4, 2 ↓</text>
        </g>
        <WallClock x={570} y={70} minutes={ctx.minutes} />
      </Room>
      <Boy
        x={230}
        y={330}
        outfit="home"
        sitting
        armR={[
          [[22, -110], [40, -92], [40, -80]],
          [[22, -110], [44, -120], [30, -138]],
        ]}
        armDur="1.6s"
        holdR={NoteInHand}
      />
      <Adult x={470} y={330} kind="teacher" dress="#7e57c2" armL={[[[-26, -150], [-50, -126], [-90, -114]]]} />
      <Table x={130} y={250} w={380} top="#a1887f" cloth="#c5e1a5" />
      <MoneyNote x={250} y={222} value="10" color="#bcaaa4" />
      <MoneyNote x={318} y={222} value="20" color="#dce775" />
      <MoneyNote x={386} y={222} value="100" color="#b39ddb" />
    </g>
  );
}

function TuitionStoryScene({ ctx }) {
  return (
    <g>
      <Room wall="#fff8e1" floor="#b08968">
        <Window x={40} y={40} ctx={ctx} curtain="#ffcc80" />
        <WallClock x={570} y={70} minutes={ctx.minutes} />
        <rect x="230" y="40" width="200" height="90" rx="8" fill="#fff" stroke="#ffb74d" strokeWidth="4" />
        <text x="330" y="80" textAnchor="middle" fontSize="20" fontWeight="900" fill="#e65100" fontFamily="Comic Sans MS, Arial, sans-serif">Tenali Rama</text>
        <text x="330" y="112" textAnchor="middle" fontSize="26">👑 📜</text>
      </Room>
      <Boy x={230} y={330} outfit="home" sitting armL={[[[-22, -110], [-34, -90], [-10, -128]]]} />
      <Adult
        x={450}
        y={330}
        kind="teacher"
        dress="#26a69a"
        armL={[[[-26, -150], [-46, -124], [-60, -112]]]}
        armR={[[[26, -150], [10, -124], [-14, -112]]]}
      />
      {/* open story book */}
      <g transform="translate(400 222)">
        <path d="M -38 0 Q -18 -8 0 0 Q 18 -8 38 0 L 38 30 Q 18 22 0 30 Q -18 22 -38 30 Z" fill="#fff" stroke="#8d6e63" strokeWidth="2" />
        <line x1="0" y1="0" x2="0" y2="30" stroke="#8d6e63" strokeWidth="2" />
        <g stroke="#bdbdbd" strokeWidth="1.5">
          <line x1="-30" y1="10" x2="-8" y2="8" />
          <line x1="-30" y1="18" x2="-8" y2="16" />
          <line x1="8" y1="8" x2="30" y2="10" />
          <line x1="8" y1="16" x2="30" y2="18" />
        </g>
      </g>
      <Table x={140} y={256} w={360} top="#a1887f" cloth="#ffe0b2" />
      <ShowAt at={1}>
        <Bubble x={460} y={150} text="Once upon a time..." w={170} />
      </ShowAt>
    </g>
  );
}

function SportsScene({ ctx }) {
  const dur = 8;
  return (
    <g>
      <SkyRect ctx={ctx} />
      <SunMoon ctx={ctx} />
      <ApartmentBlocks ctx={ctx} />
      <rect x="0" y="250" width="640" height="110" fill="#8bc34a" />
      <rect x="0" y="250" width="640" height="110" fill="#0b1330" opacity={ctx.night ? 0.3 : 0} />

      {/* part 1: cricket */}
      <Phase from={0} to={4} dur={dur}>
        <g stroke="#f5f5f5" strokeWidth="5">
          <line x1="110" y1="230" x2="110" y2="300" />
          <line x1="122" y1="230" x2="122" y2="300" />
          <line x1="134" y1="230" x2="134" y2="300" />
        </g>
        <Boy x={70} y={320} s={0.7} outfit="sports2" armL={[[[-22, -110], [-40, -86], [-40, -64]]]} />
        <Boy
          x={190}
          y={320}
          outfit="sports"
          armR={[
            [[22, -110], [40, -130], [30, -160]],
            [[22, -110], [40, -130], [30, -160]],
            [[22, -110], [50, -100], [70, -90]],
            [[22, -110], [40, -130], [30, -160]],
          ]}
          armDur="2s"
          holdR={Bat}
        />
        <Adult
          x={520}
          y={330}
          kind="father"
          dress="#5c6bc0"
          armR={[
            [[26, -150], [40, -120], [40, -94]],
            [[26, -150], [50, -190], [30, -230]],
            [[26, -150], [10, -160], [-30, -170]],
            [[26, -150], [40, -120], [40, -94]],
          ]}
          armDur="2s"
        />
        <circle r="8" fill="#e53935">
          <animateTransform attributeName="transform" type="translate" values="490 170;260 240;250 220;420 60;490 170" keyTimes="0;0.45;0.5;0.8;1" dur="2s" repeatCount="indefinite" />
        </circle>
      </Phase>

      {/* part 2: tennis */}
      <Phase from={4} to={dur} dur={dur}>
        <rect x="300" y="236" width="40" height="64" fill="none" stroke="#eceff1" strokeWidth="2" />
        <g stroke="#eceff1" strokeWidth="1.2">
          {[246, 256, 266, 276, 286].map((ny) => (
            <line key={ny} x1="300" y1={ny} x2="340" y2={ny} />
          ))}
          {[310, 320, 330].map((nx) => (
            <line key={nx} x1={nx} y1="236" x2={nx} y2="300" />
          ))}
        </g>
        <line x1="300" y1="230" x2="340" y2="230" stroke="#fff" strokeWidth="4" />
        <Boy x={170} y={320} outfit="sports" armR={[[[22, -110], [44, -120], [60, -140]], [[22, -110], [50, -100], [70, -110]]]} armDur="1s" holdR={Racket} />
        <Boy x={250} y={320} s={0.7} outfit="sports2" armR={[[[22, -110], [44, -120], [50, -130]]]} />
        <Adult x={470} y={330} kind="father" dress="#5c6bc0" armL={[[[-26, -150], [-44, -170], [-60, -190]], [[-26, -150], [-50, -140], [-70, -150]]]} armDur="1s" holdL={<g transform="scale(-1 1)">{Racket}</g>} />
        <circle r="8" fill="#cddc39">
          <animateTransform attributeName="transform" type="translate" values="230 180;320 110;410 150;320 100;230 180" dur="2s" repeatCount="indefinite" />
        </circle>
      </Phase>
    </g>
  );
}

function FamilyDinnerScene({ ctx }) {
  const chew = [
    [[22, -110], [40, -94], [26, -84]],
    [[22, -110], [38, -120], [7, -134]],
  ];
  return (
    <g>
      <Room wall="#ffe8cc" floor="#b08968" fan={470}>
        <Window x={50} y={40} ctx={ctx} curtain="#ffd166" />
        <WallClock x={580} y={70} minutes={ctx.minutes} />
      </Room>
      <line x1="320" y1="0" x2="320" y2="40" stroke="#555" strokeWidth="3" />
      <path d="M 290 60 Q 320 20 350 60 Z" fill="#ffca28" />
      <ellipse cx="320" cy="70" rx="90" ry="40" fill="#fff3b0" opacity="0.35" />
      {/* baby sister in her high chair */}
      <g>
        <rect x="112" y="300" width="7" height="40" fill="#8d6e63" />
        <rect x="161" y="300" width="7" height="40" fill="#8d6e63" />
        <rect x="104" y="214" width="72" height="12" rx="5" fill="#a1887f" />
        <Baby x={140} y={300} s={0.8} bib />
        <rect x="100" y="282" width="80" height="12" rx="5" fill="#bcaaa4" />
      </g>
      <Boy x={250} y={326} outfit="home" sitting mouth="chew" armR={chew} armDur="1.6s" holdR={Spoon} />
      <Boy x={360} y={326} s={0.8} outfit="home2" sitting mouth="chew" armR={chew} armDur="1.4s" holdR={Spoon} />
      <Adult x={500} y={344} s={0.92} armR={[[[26, -150], [40, -120], [20, -108]], [[26, -150], [40, -140], [10, -172]]]} armDur="2.2s" />
      <Table x={190} y={250} w={370} cloth="#ef8f5e" />
      {[250, 360, 480].map((x) => (
        <g key={x}>
          <path d={`M ${x - 26} 246 a 26 14 0 0 0 52 0 Z`} fill="#fff" stroke="#ddd" />
          <ellipse cx={x} cy="246" rx="26" ry="5" fill="#f4f1de" />
        </g>
      ))}
    </g>
  );
}

function CrossDateScene({ ctx }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = today.toLocaleDateString("en-IN", { month: "long" });
  const cell = 34;
  const left = 300;
  const top = 92;
  const box = (date) => {
    const index = firstWeekday + date - 1;
    return [left + (index % 7) * cell, top + Math.floor(index / 7) * 28];
  };
  const [tx, ty] = box(day);

  return (
    <g>
      <Room wall="#eef3ff" floor="#b08968">
        <Window x={40} y={40} w={110} h={90} ctx={ctx} curtain="#9fa8da" />
      </Room>
      {/* wall calendar */}
      <rect x="284" y="20" width="270" height="270" rx="10" fill="#fff" stroke="#9fa8da" strokeWidth="4" />
      <rect x="284" y="20" width="270" height="44" rx="10" fill="#5c6bc0" />
      <text x="419" y="50" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" fontFamily="Arial, sans-serif">
        {monthName} {year}
      </text>
      {["S", "M", "T", "W", "T", "F", "S"].map((name, index) => (
        <text key={index} x={left + index * cell + 10} y="80" textAnchor="middle" fontSize="12" fontWeight="900" fill="#5c6bc0" fontFamily="Arial, sans-serif">
          {name}
        </text>
      ))}
      {Array.from({ length: daysInMonth }, (_, index) => {
        const date = index + 1;
        const [x, y] = box(date);
        return (
          <g key={date}>
            <text x={x + 10} y={y + 18} textAnchor="middle" fontSize="13" fontWeight="700" fill={date === day ? "#c62828" : "#37474f"} fontFamily="Arial, sans-serif">
              {date}
            </text>
            {date < day && (
              <g stroke="#e57373" strokeWidth="2">
                <line x1={x} y1={y + 4} x2={x + 20} y2={y + 22} />
                <line x1={x + 20} y1={y + 4} x2={x} y2={y + 22} />
              </g>
            )}
          </g>
        );
      })}
      {/* today's cross is drawn now */}
      <g stroke="#d32f2f" strokeWidth="4" strokeLinecap="round" fill="none">
        <line x1={tx - 2} y1={ty + 2} x2={tx + 22} y2={ty + 24} strokeDasharray="34" strokeDashoffset="34">
          <animate attributeName="stroke-dashoffset" values="34;0" begin="1s" dur="0.6s" fill="freeze" />
        </line>
        <line x1={tx + 22} y1={ty + 2} x2={tx - 2} y2={ty + 24} strokeDasharray="34" strokeDashoffset="34">
          <animate attributeName="stroke-dashoffset" values="34;0" begin="1.7s" dur="0.6s" fill="freeze" />
        </line>
      </g>
      <Boy
        x={200}
        y={330}
        outfit="pajama"
        armR={[
          [[22, -110], [60, -150], [96, -170]],
          [[22, -110], [62, -146], [100, -160]],
        ]}
        armDur="0.6s"
        holdR={Marker}
      />
      <ShowAt at={2.6}>
        <Bubble x={40} y={150} text="Day done!" w={110} />
      </ShowAt>
    </g>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

const SCENES = {
  sleep: (ctx) => <TwoBrothersBed ctx={ctx} mode="sleep" />,
  wake: (ctx) => <TwoBrothersBed ctx={ctx} mode="wake" />,
  bedtime: (ctx) => <TwoBrothersBed ctx={ctx} mode="night" />,
  lemonHoney: (ctx) => <LemonHoneyScene ctx={ctx} />,
  walk: (ctx) => <WalkScene ctx={ctx} />,
  brush: (ctx) => <BrushScene ctx={ctx} />,
  brushNight: (ctx) => <BrushScene ctx={ctx} />,
  bath: (ctx) => <BathScene ctx={ctx} />,
  shoes: (ctx) => <ShoesScene ctx={ctx} />,
  breakfast: (ctx) => <MealScene ctx={ctx} outfit="uniform" />,
  busWait: (ctx) => <BusWaitScene ctx={ctx} />,
  boardBus: (ctx) => <BoardBusScene ctx={ctx} />,
  reachSchool: (ctx) => <ReachSchoolScene ctx={ctx} />,
  assembly: (ctx) => <AssemblyScene ctx={ctx} />,
  classWrite: (ctx) => <ClassWriteScene ctx={ctx} />,
  snackBreak: (ctx) => <SnackBreakScene ctx={ctx} />,
  classTeach: (ctx) => <ClassTeachScene ctx={ctx} />,
  bike: (ctx) => <BikeScene ctx={ctx} />,
  liftUp: (ctx) => <LiftScene ctx={ctx} up />,
  quiet: (ctx) => <QuietScene ctx={ctx} />,
  washSchool: (ctx) => <WashScene ctx={ctx} outfit="uniform" />,
  caretakerLunch: (ctx) => <MealScene ctx={ctx} outfit="home" withMother helper />,
  sister: (ctx) => <SisterScene ctx={ctx} />,
  hug: (ctx) => <HugScene ctx={ctx} />,
  onlineCall: (ctx) => <OnlineCallScene ctx={ctx} />,
  tuitionMoney: (ctx) => <TuitionMoneyScene ctx={ctx} />,
  indoorPlay: (ctx) => <IndoorPlayScene ctx={ctx} />,
  tuitionStory: (ctx) => <TuitionStoryScene ctx={ctx} />,
  sports: (ctx) => <SportsScene ctx={ctx} />,
  washHome: (ctx) => <WashScene ctx={ctx} outfit="sports" />,
  familyDinner: (ctx) => <FamilyDinnerScene ctx={ctx} />,
  prepare: (ctx) => <PrepareScene ctx={ctx} />,
  crossDate: (ctx) => <CrossDateScene ctx={ctx} />,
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
  const outdoor = ["walk", "busWait", "boardBus", "reachSchool", "bike", "sports"].includes(step.scene);

  return (
    <svg
      key={step.key}
      className="bda-stage"
      viewBox="0 0 640 360"
      role="img"
      aria-label={`${step.title} at ${step.time}`}
    >
      <defs>
        <radialGradient id="bda-shadow">
          <stop offset="0%" stopColor="#000" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bda-cloth" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id="bda-face" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#5a2e12" stopOpacity="0.22" />
        </radialGradient>
        <linearGradient id="bda-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#90a4ae" />
          <stop offset="35%" stopColor="#eceff1" />
          <stop offset="60%" stopColor="#b0bec5" />
          <stop offset="100%" stopColor="#78909c" />
        </linearGradient>
        <linearGradient id="bda-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.07" />
        </linearGradient>
        <linearGradient id="bda-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.08" />
        </linearGradient>
        <radialGradient id="bda-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="70%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.22" />
        </radialGradient>
        <linearGradient id="bda-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.colors.top} />
          <stop offset="55%" stopColor={sky.colors.middle} />
          <stop offset="100%" stopColor={sky.colors.bottom} />
        </linearGradient>
      </defs>

      {draw(ctx)}

      <rect x="0" y="0" width="640" height="360" fill="url(#bda-vignette)" pointerEvents="none" />

      {/* evening / night light */}
      {!outdoor && indoorDim > 0.01 && (
        <rect x="0" y="0" width="640" height="360" fill="#0b1330" opacity={indoorDim} pointerEvents="none" />
      )}
    </svg>
  );
}

export default BoyDayAnimation;