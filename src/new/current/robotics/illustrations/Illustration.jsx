// Built-in SVG drawings. They are used as icons and as friendly placeholders
// until real photographs are added (see data/images.js).
import { BatteryPart, BulbPart, LED_COLORS, ResistorPart } from './parts.jsx';
import { CircuitScene, ParallelScene, SeriesScene } from '../animations/scenes.jsx';

const T = { fontWeight: 800, fill: '#334155' };

function Svg({ children, viewBox = '0 0 160 120', label }) {
  return (
    <svg viewBox={viewBox} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
      {children}
    </svg>
  );
}

function LedDrawing({ color = 'red', glow = true, legs = true }) {
  const c = LED_COLORS[color] || color;
  return (
    <Svg label={`${color} LED`}>
      {glow && (
        <>
          <circle cx="80" cy="44" r="38" fill={c} opacity="0.14" />
          <circle cx="80" cy="44" r="26" fill={c} opacity="0.25" />
        </>
      )}
      {legs && (
        <>
          <line x1="72" y1="70" x2="72" y2="114" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="88" y1="70" x2="88" y2="102" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      <rect x="61" y="64" width="38" height="8" rx="3" fill={c} />
      <path d="M65 64 V42 A15 15 0 0 1 95 42 V64 Z" fill={c} opacity="0.92" />
      <path d="M72 58 V42 A8 8 0 0 1 80 34" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </Svg>
  );
}

const illustrations = {
  robot: () => (
    <Svg viewBox="0 0 48 48" label="Robot">
      <line x1="24" y1="4" x2="24" y2="11" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="4" r="3" fill="#f59e0b" />
      <rect x="7" y="11" width="34" height="26" rx="9" fill="#2563eb" />
      <rect x="12" y="17" width="24" height="12" rx="6" fill="#fff" />
      <circle cx="19" cy="23" r="3" fill="#1e293b" />
      <circle cx="29" cy="23" r="3" fill="#1e293b" />
      <rect x="14" y="39" width="20" height="6" rx="3" fill="#93c5fd" />
    </Svg>
  ),

  hero: () => (
    <Svg viewBox="0 0 200 140" label="A friendly robot holding a glowing LED">
      <circle cx="150" cy="44" r="30" fill="#facc15" opacity="0.18" />
      <circle cx="150" cy="44" r="18" fill="#facc15" opacity="0.3" />
      <line x1="80" y1="8" x2="80" y2="24" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="8" r="6" fill="#f59e0b" />
      <rect x="44" y="24" width="72" height="54" rx="18" fill="#2563eb" />
      <rect x="56" y="36" width="48" height="26" rx="13" fill="#fff" />
      <circle cx="70" cy="49" r="6" fill="#1e293b" />
      <circle cx="90" cy="49" r="6" fill="#1e293b" />
      <rect x="54" y="82" width="52" height="44" rx="12" fill="#3b82f6" />
      <circle cx="80" cy="104" r="8" fill="#facc15" />
      <path d="M106 96 Q128 86 140 62" fill="none" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" />
      <path d="M140 58 V40 A10 10 0 0 1 160 40 V58 Z" fill="#facc15" />
      <rect x="137" y="56" width="26" height="6" rx="2" fill="#facc15" />
    </Svg>
  ),

  level1: () => (
    <Svg label="Battery and LED">
      <BatteryPart x={50} top={30} bottom={100} label="" showLabel={false} />
      <circle cx="112" cy="50" r="30" fill="#ef4444" opacity="0.15" />
      <circle cx="112" cy="50" r="20" fill="#ef4444" opacity="0.25" />
      <path d="M100 74 V52 A12 12 0 0 1 124 52 V74 Z" fill="#ef4444" />
      <rect x="97" y="72" width="30" height="6" rx="2" fill="#ef4444" />
      <line x1="106" y1="78" x2="106" y2="108" stroke="#94a3b8" strokeWidth="3" />
      <line x1="118" y1="78" x2="118" y2="100" stroke="#94a3b8" strokeWidth="3" />
    </Svg>
  ),

  level2: () => (
    <SeriesScene showLabels={false} paused={false} title="A series circuit with two glowing LEDs" />
  ),

  level3: () => (
    <Svg label="Coming soon">
      <rect x="40" y="26" width="80" height="60" rx="18" fill="#e2e8f0" />
      <rect x="54" y="40" width="52" height="26" rx="13" fill="#fff" />
      <circle cx="70" cy="53" r="5" fill="#94a3b8" />
      <circle cx="90" cy="53" r="5" fill="#94a3b8" />
      <line x1="80" y1="12" x2="80" y2="26" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="10" r="6" fill="#cbd5e1" />
      <rect x="60" y="88" width="40" height="22" rx="6" fill="#cbd5e1" />
      <text x="80" y="104" textAnchor="middle" fontSize="13" {...T} fill="#64748b">SOON</text>
    </Svg>
  ),

  /* ---------- Batteries ---------- */
  coinCell: () => (
    <Svg label="Coin cell battery">
      <ellipse cx="80" cy="70" rx="46" ry="14" fill="#94a3b8" />
      <rect x="34" y="52" width="92" height="18" fill="#94a3b8" />
      <ellipse cx="80" cy="52" rx="46" ry="14" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
      <text x="80" y="57" textAnchor="middle" fontSize="13" {...T}>+ 3V</text>
      <text x="80" y="102" textAnchor="middle" fontSize="12" {...T} fill="#64748b">CR2032</text>
    </Svg>
  ),
  aaBattery: () => (
    <Svg label="AA battery">
      <rect x="128" y="50" width="8" height="20" rx="2" fill="#94a3b8" />
      <rect x="24" y="38" width="106" height="44" rx="8" fill="#1e293b" />
      <rect x="92" y="38" width="38" height="44" rx="8" fill="#e11d48" />
      <rect x="92" y="38" width="10" height="44" fill="#e11d48" />
      <text x="58" y="66" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff">AA</text>
      <text x="112" y="66" textAnchor="middle" fontSize="18" fontWeight="900" fill="#fff">+</text>
      <text x="80" y="104" textAnchor="middle" fontSize="12" {...T} fill="#64748b">1.5 volts</text>
    </Svg>
  ),
  aaaBattery: () => (
    <Svg label="AAA battery">
      <rect x="126" y="54" width="7" height="12" rx="2" fill="#94a3b8" />
      <rect x="30" y="46" width="98" height="28" rx="6" fill="#1e293b" />
      <rect x="96" y="46" width="32" height="28" rx="6" fill="#e11d48" />
      <rect x="96" y="46" width="8" height="28" fill="#e11d48" />
      <text x="62" y="65" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">AAA</text>
      <text x="113" y="66" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff">+</text>
      <text x="80" y="100" textAnchor="middle" fontSize="12" {...T} fill="#64748b">1.5 volts (thinner)</text>
    </Svg>
  ),
  nineVolt: () => (
    <Svg label="9 volt battery">
      <rect x="58" y="18" width="16" height="12" rx="3" fill="#94a3b8" />
      <polygon points="92,18 104,18 108,24 104,30 92,30 88,24" fill="#94a3b8" />
      <rect x="46" y="28" width="68" height="80" rx="8" fill="#1e293b" />
      <rect x="46" y="28" width="68" height="26" rx="8" fill="#f59e0b" />
      <rect x="46" y="44" width="68" height="10" fill="#f59e0b" />
      <text x="80" y="88" textAnchor="middle" fontSize="22" fontWeight="900" fill="#fff">9V</text>
      <text x="66" y="48" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e293b">−</text>
      <text x="98" y="48" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e293b">+</text>
    </Svg>
  ),
  batteryTerminals: () => (
    <Svg viewBox="0 0 200 130" label="Battery with positive bump at the top and flat negative end at the bottom">
      <BatteryPart x={60} top={22} bottom={110} label="" showLabel={false} />
      <line x1="80" y1="22" x2="104" y2="22" stroke="#e11d48" strokeWidth="2" />
      <text x="108" y="20" fontSize="12" fontWeight="900" fill="#e11d48">+ Positive</text>
      <text x="108" y="34" fontSize="11" fontWeight="700" fill="#64748b">has the bump</text>
      <line x1="80" y1="110" x2="104" y2="110" stroke="#1e293b" strokeWidth="2" />
      <text x="108" y="108" fontSize="12" fontWeight="900" fill="#1e293b">− Negative</text>
      <text x="108" y="122" fontSize="11" fontWeight="700" fill="#64748b">is flat</text>
    </Svg>
  ),
  tank: () => (
    <Svg label="Water tank">
      <rect x="34" y="20" width="62" height="78" rx="8" fill="#fff" stroke="#64748b" strokeWidth="3" />
      <rect x="37" y="44" width="56" height="51" rx="5" fill="#7dd3fc" />
      <path d="M96 84 H140" stroke="#64748b" strokeWidth="12" strokeLinecap="round" />
      <path d="M96 84 H140" stroke="#38bdf8" strokeWidth="5" strokeDasharray="1 9" strokeLinecap="round" />
      <text x="65" y="112" textAnchor="middle" fontSize="12" {...T}>Tank</text>
    </Svg>
  ),

  /* ---------- Polarity ---------- */
  polarityTrick: () => (
    <Svg viewBox="0 0 220 130" label="Memory trick: red, long leg and bump mean plus. Black, short leg and flat mean minus.">
      <circle cx="56" cy="44" r="34" fill="#e11d48" />
      <text x="56" y="58" textAnchor="middle" fontSize="44" fontWeight="900" fill="#fff">+</text>
      <circle cx="164" cy="44" r="34" fill="#1e293b" />
      <text x="164" y="58" textAnchor="middle" fontSize="44" fontWeight="900" fill="#fff">−</text>
      <g fontSize="12" fontWeight="800" textAnchor="middle">
        <text x="56" y="96" fill="#e11d48">RED wire</text>
        <text x="56" y="110" fill="#e11d48">LONG leg</text>
        <text x="56" y="124" fill="#e11d48">BUMP end</text>
        <text x="164" y="96" fill="#1e293b">BLACK wire</text>
        <text x="164" y="110" fill="#1e293b">SHORT leg</text>
        <text x="164" y="124" fill="#1e293b">FLAT end</text>
      </g>
    </Svg>
  ),
  thumbRule: () => (
    <Svg viewBox="0 0 220 130" label="Thumb rule: thumbs up means plus, more lines, thumbs down means minus">
      <g transform="translate(30 18)">
        <rect x="8" y="40" width="44" height="48" rx="10" fill="#fcd9b6" stroke="#d6a77a" strokeWidth="2" />
        <rect x="18" y="4" width="16" height="44" rx="8" fill="#fcd9b6" stroke="#d6a77a" strokeWidth="2" />
        <text x="30" y="108" textAnchor="middle" fontSize="13" fontWeight="900" fill="#e11d48">UP = +</text>
      </g>
      <g transform="translate(130 18)">
        <rect x="8" y="4" width="44" height="48" rx="10" fill="#fcd9b6" stroke="#d6a77a" strokeWidth="2" />
        <rect x="18" y="44" width="16" height="44" rx="8" fill="#fcd9b6" stroke="#d6a77a" strokeWidth="2" />
        <text x="30" y="108" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e293b">DOWN = −</text>
      </g>
    </Svg>
  ),

  /* ---------- Wires ---------- */
  wiresJumper: () => (
    <Svg label="Connecting wires">
      {[['#ef4444', 30], ['#22c55e', 60], ['#3b82f6', 90]].map(([c, y]) => (
        <g key={c}>
          <rect x="14" y={y - 5} width="14" height="10" rx="2" fill="#1e293b" />
          <line x1="8" y1={y} x2="14" y2={y} stroke="#cbd5e1" strokeWidth="3" />
          <path d={`M28 ${y} C70 ${y - 26} 92 ${y + 26} 132 ${y}`} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" />
          <rect x="132" y={y - 5} width="14" height="10" rx="2" fill="#1e293b" />
          <line x1="146" y1={y} x2="152" y2={y} stroke="#cbd5e1" strokeWidth="3" />
        </g>
      ))}
    </Svg>
  ),
  wiresRedBlack: () => (
    <Svg label="Red wire for positive and black wire for negative">
      <path d="M20 42 C60 20 100 64 140 42" fill="none" stroke="#e11d48" strokeWidth="9" strokeLinecap="round" />
      <path d="M20 82 C60 60 100 104 140 82" fill="none" stroke="#1e293b" strokeWidth="9" strokeLinecap="round" />
      <line x1="140" y1="42" x2="152" y2="42" stroke="#d97706" strokeWidth="4" />
      <line x1="140" y1="82" x2="152" y2="82" stroke="#d97706" strokeWidth="4" />
      <text x="20" y="24" fontSize="13" fontWeight="900" fill="#e11d48">+ Red</text>
      <text x="20" y="112" fontSize="13" fontWeight="900" fill="#1e293b">− Black</text>
    </Svg>
  ),
  copperTape: () => (
    <Svg label="Roll of copper conductive tape">
      <circle cx="60" cy="58" r="40" fill="#c2773a" />
      <circle cx="60" cy="58" r="30" fill="#d98d4e" />
      <circle cx="60" cy="58" r="16" fill="#fff" stroke="#e7dcc4" strokeWidth="3" />
      <path d="M96 74 L150 90 L146 104 L90 88 Z" fill="#c2773a" />
      <path d="M98 80 L148 95" stroke="#eaa66c" strokeWidth="2" />
      <text x="80" y="116" textAnchor="middle" fontSize="12" {...T} fill="#92400e">Copper tape</text>
    </Svg>
  ),
  wireInside: () => (
    <Svg viewBox="0 0 200 120" label="Inside a wire: shiny copper metal covered by a plastic coat">
      <rect x="20" y="44" width="110" height="30" rx="15" fill="#3b82f6" />
      <ellipse cx="130" cy="59" rx="10" ry="15" fill="#60a5fa" />
      <rect x="130" y="53" width="44" height="12" rx="4" fill="#d97706" />
      <ellipse cx="130" cy="59" rx="5" ry="6" fill="#d97706" />
      <line x1="160" y1="53" x2="160" y2="30" stroke="#64748b" strokeWidth="1.5" />
      <text x="128" y="24" fontSize="12" fontWeight="800" fill="#92400e">Copper (metal)</text>
      <line x1="70" y1="74" x2="70" y2="96" stroke="#64748b" strokeWidth="1.5" />
      <text x="30" y="110" fontSize="12" fontWeight="800" fill="#1d4ed8">Plastic coat</text>
    </Svg>
  ),
  wireJoin: () => (
    <Svg label="Two wires joined together">
      <path d="M10 60 H62" stroke="#e11d48" strokeWidth="9" strokeLinecap="round" />
      <path d="M98 60 H150" stroke="#e11d48" strokeWidth="9" strokeLinecap="round" />
      <path d="M62 60 C70 48 78 72 86 56 C90 50 94 66 98 60" stroke="#d97706" strokeWidth="4" fill="none" />
      <path d="M62 60 C70 72 78 48 86 64" stroke="#b45309" strokeWidth="3" fill="none" />
      <text x="80" y="96" textAnchor="middle" fontSize="12" {...T}>Twist the metal ends</text>
    </Svg>
  ),
  pipe: () => (
    <Svg label="Water pipe">
      <path d="M10 60 H150" stroke="#94a3b8" strokeWidth="26" strokeLinecap="round" />
      <path d="M10 60 H150" stroke="#38bdf8" strokeWidth="12" strokeDasharray="2 12" strokeLinecap="round" />
      <text x="80" y="104" textAnchor="middle" fontSize="12" {...T}>Water flows in a pipe</text>
    </Svg>
  ),

  /* ---------- LEDs ---------- */
  ledRed: () => <LedDrawing color="red" />,
  ledGreen: () => <LedDrawing color="green" />,
  ledBlue: () => <LedDrawing color="blue" />,
  ledYellow: () => <LedDrawing color="yellow" />,
  magicLight: () => <LedDrawing color="yellow" />,
  ledLegs: () => (
    <Svg viewBox="0 0 220 140" label="LED legs: long leg is the anode, plus. Short leg is the cathode, minus.">
      <rect x="78" y="44" width="40" height="8" rx="3" fill="#ef4444" />
      <path d="M82 44 V22 A16 16 0 0 1 114 22 V44 Z" fill="#ef4444" />
      <line x1="90" y1="52" x2="90" y2="130" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <line x1="106" y1="52" x2="106" y2="106" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <line x1="86" y1="124" x2="40" y2="124" stroke="#e11d48" strokeWidth="1.5" />
      <text x="8" y="112" fontSize="12" fontWeight="900" fill="#e11d48">LONG leg</text>
      <text x="8" y="138" fontSize="11" fontWeight="800" fill="#e11d48">Anode (+)</text>
      <line x1="110" y1="102" x2="140" y2="102" stroke="#1e293b" strokeWidth="1.5" />
      <text x="144" y="98" fontSize="12" fontWeight="900" fill="#1e293b">SHORT leg</text>
      <text x="144" y="114" fontSize="11" fontWeight="800" fill="#1e293b">Cathode (−)</text>
    </Svg>
  ),

  ledLegsPlain: () => (
    <Svg viewBox="0 0 220 140" label="An LED with one long leg and one short leg">
      <rect x="78" y="44" width="40" height="8" rx="3" fill="#ef4444" />
      <path d="M82 44 V22 A16 16 0 0 1 114 22 V44 Z" fill="#ef4444" />
      <line x1="90" y1="52" x2="90" y2="132" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
      <line x1="106" y1="52" x2="106" y2="104" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
      <text x="70" y="128" textAnchor="end" fontSize="14" fontWeight="900" fill="#475569">Long</text>
      <text x="116" y="102" fontSize="14" fontWeight="900" fill="#475569">Short</text>
    </Svg>
  ),

  /* ---------- Resistor ---------- */
  resistor: () => (
    <Svg label="Resistor with coloured bands">
      <ResistorPart x1={14} x2={146} y={56} />
      <text x="80" y="98" textAnchor="middle" fontSize="12" {...T} fill="#64748b">Coloured bands tell its value</text>
    </Svg>
  ),
  narrowPipe: () => (
    <Svg label="A pipe with a narrow part">
      <path d="M10 60 H58 L72 60 H88 L102 60 H150" stroke="#94a3b8" strokeWidth="2" fill="none" />
      <path d="M10 46 H56 L70 54 H90 L104 46 H150 V74 H104 L90 66 H70 L56 74 H10 Z" fill="#cbd5e1" />
      <path d="M10 60 H150" stroke="#38bdf8" strokeWidth="8" strokeDasharray="2 12" strokeLinecap="round" />
      <text x="80" y="102" textAnchor="middle" fontSize="12" {...T}>Narrow part slows the flow</text>
    </Svg>
  ),

  /* ---------- Switches ---------- */
  switchToggle: () => (
    <Svg label="Toggle switch">
      <rect x="44" y="56" width="72" height="40" rx="8" fill="#334155" />
      <rect x="66" y="48" width="28" height="12" rx="3" fill="#94a3b8" />
      <line x1="80" y1="52" x2="98" y2="20" stroke="#cbd5e1" strokeWidth="9" strokeLinecap="round" />
      <text x="80" y="82" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">ON / OFF</text>
      <line x1="56" y1="96" x2="56" y2="112" stroke="#94a3b8" strokeWidth="3" />
      <line x1="104" y1="96" x2="104" y2="112" stroke="#94a3b8" strokeWidth="3" />
    </Svg>
  ),
  switchSlide: () => (
    <Svg label="Slide switch">
      <rect x="30" y="48" width="100" height="32" rx="6" fill="#64748b" />
      <rect x="40" y="56" width="80" height="16" rx="8" fill="#1e293b" />
      <rect x="86" y="52" width="30" height="24" rx="5" fill="#f8fafc" />
      <text x="54" y="44" fontSize="11" fontWeight="800" fill="#64748b">OFF</text>
      <text x="94" y="44" fontSize="11" fontWeight="800" fill="#16a34a">ON</text>
      {[50, 80, 110].map((x) => (
        <line key={x} x1={x} y1="80" x2={x} y2="102" stroke="#94a3b8" strokeWidth="3" />
      ))}
    </Svg>
  ),
  switchPush: () => (
    <Svg label="Push button switch">
      <rect x="44" y="58" width="72" height="34" rx="6" fill="#334155" />
      <rect x="64" y="40" width="32" height="20" rx="6" fill="#ef4444" />
      <text x="80" y="80" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">PUSH</text>
      {[54, 106].map((x) => (
        <line key={x} x1={x} y1="92" x2={x} y2="110" stroke="#94a3b8" strokeWidth="3" />
      ))}
    </Svg>
  ),
  gate: () => (
    <Svg label="A gate that opens and closes">
      <rect x="20" y="30" width="10" height="70" fill="#64748b" />
      <rect x="130" y="30" width="10" height="70" fill="#64748b" />
      <rect x="30" y="44" width="100" height="10" rx="3" fill="#f59e0b" />
      <rect x="30" y="74" width="100" height="10" rx="3" fill="#f59e0b" />
      <text x="80" y="116" textAnchor="middle" fontSize="12" {...T}>A gate</text>
    </Svg>
  ),
  bulb: () => (
    <Svg label="Glowing bulb">
      <BulbPart x={80} y={100} on />
    </Svg>
  ),

  /* ---------- Circuits ---------- */
  simpleCircuit: () => <CircuitScene switchState="on" title="Simple LED circuit" />,
  seriesCircuit: () => <SeriesScene title="Series circuit" />,
  parallelCircuit: () => <ParallelScene title="Parallel circuit" />,
  tapeSimple: () => <CircuitScene variant="tape" switchState="on" title="Simple LED circuit made with copper tape on paper" />,
  tapeSeries: () => <SeriesScene variant="tape" title="Series circuit made with copper tape on paper" />,
  tapeParallel: () => <ParallelScene variant="tape" title="Parallel circuit made with copper tape on paper" />,
  faultyCircuit: () => <CircuitScene led="reversed" showFaults title="A circuit with a problem: the LED is the wrong way round" />,
  tapeLed: () =><CircuitScene variant="tape" title="An LED circuit made with copper tape on paper" />,

  coil: () => (
    <Svg label="A coil of copper conductive tape">
      <ellipse cx="62" cy="66" rx="44" ry="44" fill="#b8692f" />
      <ellipse cx="62" cy="66" rx="36" ry="36" fill="#d98d4e" />
      <ellipse cx="62" cy="66" rx="28" ry="28" fill="#c2773a" />
      <ellipse cx="62" cy="66" rx="20" ry="20" fill="#e3a06a" />
      <circle cx="62" cy="66" r="12" fill="#fff" stroke="#e7dcc4" strokeWidth="3" />
      <path d="M100 84 C118 92 132 96 150 92 L152 104 C132 110 116 104 96 96 Z" fill="#c2773a" />
      <path d="M104 90 C120 97 134 100 150 97" stroke="#f0b47f" strokeWidth="2" fill="none" />
      <path d="M40 40 A30 30 0 0 1 70 34" stroke="#f6c79d" strokeWidth="4" fill="none" strokeLinecap="round" />
    </Svg>
  ),


  /* ---------- Level 3 experiment front pictures (paper circuit style) ---------- */
  expCeiling: () => (
    <Svg viewBox="0 0 300 400" label="Ceiling light paper circuit">
      <rect width="300" height="400" fill="#38a3e8" />
      <rect x="30" y="30" width="240" height="340" rx="6" fill="#fffdf7" />
      <rect x="30" y="30" width="240" height="40" fill="#e9e4d8" />
      <path d="M150 70 V150" stroke="#c2773a" strokeWidth="8" />
      <path d="M100 150 H200 L230 210 H70 Z" fill="#7c5cc4" />
      <circle cx="150" cy="235" r="60" fill="#fde047" opacity="0.25" />
      <circle cx="150" cy="235" r="34" fill="#fde047" opacity="0.45" />
      <circle cx="150" cy="225" r="14" fill="#fff7c2" />
      <path d="M70 300 H230" stroke="#c2773a" strokeWidth="10" />
      <circle cx="210" cy="320" r="20" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="3" />
      <text x="150" y="355" textAnchor="middle" fontSize="20" fontWeight="800" fill="#5b3aa6">Ceiling Light</text>
    </Svg>
  ),
  expCake: () => (
    <Svg viewBox="0 0 300 400" label="Birthday cake paper circuit">
      <rect width="300" height="400" fill="#38a3e8" />
      <rect x="30" y="30" width="240" height="340" rx="6" fill="#fffdf7" />
      <circle cx="150" cy="105" r="46" fill="#fbbf24" opacity="0.25" />
      <path d="M150 85 C140 100 142 118 150 122 C158 118 160 100 150 85 Z" fill="#f97316" />
      <rect x="142" y="122" width="16" height="50" rx="4" fill="#60a5fa" />
      <rect x="70" y="172" width="160" height="60" rx="10" fill="#f9a8d4" />
      <rect x="60" y="232" width="180" height="70" rx="10" fill="#f472b6" />
      <path d="M70 196 q20 14 40 0 t40 0 t40 0 t40 0" stroke="#fff" strokeWidth="6" fill="none" />
      <path d="M60 318 H240" stroke="#c2773a" strokeWidth="10" />
      <text x="150" y="355" textAnchor="middle" fontSize="20" fontWeight="800" fill="#5b3aa6">Cake Candle</text>
    </Svg>
  ),
  expTraffic: () => (
    <Svg viewBox="0 0 300 400" label="Traffic light paper circuit">
      <rect width="300" height="400" fill="#38a3e8" />
      <rect x="30" y="30" width="240" height="340" rx="6" fill="#fffdf7" />
      <rect x="105" y="60" width="90" height="230" rx="20" fill="#1e293b" />
      {[['#ef4444', 105], ['#facc15', 175], ['#22c55e', 245]].map(([c, y]) => (
        <g key={c}>
          <circle cx="150" cy={y} r="34" fill={c} opacity="0.25" />
          <circle cx="150" cy={y} r="24" fill={c} />
        </g>
      ))}
      <rect x="140" y="290" width="20" height="30" fill="#475569" />
      <path d="M60 330 H240" stroke="#c2773a" strokeWidth="10" />
      <text x="150" y="362" textAnchor="middle" fontSize="20" fontWeight="800" fill="#5b3aa6">Traffic Light</text>
    </Svg>
  ),
  expHolidays: () => (
    <Svg viewBox="0 0 300 400" label="Happy Holidays card paper circuit">
      <rect width="300" height="400" fill="#38a3e8" />
      <rect x="30" y="30" width="240" height="340" rx="6" fill="#fffdf7" />
      <text x="150" y="80" textAnchor="middle" fontSize="24" fontWeight="900" fill="#dc2626">Happy Holidays</text>
      <path d="M150 100 L210 270 H90 Z" fill="#16a34a" />
      <rect x="138" y="270" width="24" height="28" fill="#92400e" />
      {[[150, 150, '#facc15'], [128, 200, '#ef4444'], [172, 200, '#3b82f6'], [112, 250, '#f472b6'], [188, 250, '#facc15']].map(([x, y, c]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="16" fill={c} opacity="0.3" />
          <circle cx={x} cy={y} r="8" fill={c} />
        </g>
      ))}
      <path d="M60 320 H240" stroke="#c2773a" strokeWidth="10" />
      <circle cx="220" cy="340" r="18" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="3" />
    </Svg>
  ),
  expHouse: () => (
    <Svg viewBox="0 0 300 400" label="House paper circuit with a glowing window">
      <rect width="300" height="400" fill="#38a3e8" />
      <rect x="30" y="30" width="240" height="340" rx="6" fill="#fffdf7" />
      <path d="M60 170 L150 80 L240 170 Z" fill="#ef4444" />
      <rect x="80" y="170" width="140" height="130" fill="#fcd9a8" />
      <rect x="135" y="240" width="32" height="60" fill="#92400e" />
      <circle cx="115" cy="210" r="30" fill="#fde047" opacity="0.35" />
      <rect x="98" y="194" width="34" height="32" fill="#fde047" stroke="#92400e" strokeWidth="3" />
      <rect x="170" y="194" width="34" height="32" fill="#bfdbfe" stroke="#92400e" strokeWidth="3" />
      <path d="M60 320 H240" stroke="#c2773a" strokeWidth="10" />
      <text x="150" y="358" textAnchor="middle" fontSize="20" fontWeight="800" fill="#5b3aa6">House Light</text>
    </Svg>
  ),

  /* ---------- Generic ---------- */
  photo: () => (
    <Svg label="Photo coming soon">
      <rect x="40" y="36" width="80" height="56" rx="10" fill="#e2e8f0" />
      <rect x="62" y="28" width="30" height="12" rx="4" fill="#e2e8f0" />
      <circle cx="80" cy="64" r="17" fill="#fff" />
      <circle cx="80" cy="64" r="10" fill="#cbd5e1" />
    </Svg>
  ),
};

export const illustrationNames = Object.keys(illustrations);

export default function Illustration({ name }) {
  const Comp = illustrations[name] || illustrations.photo;
  return <Comp />;
}
