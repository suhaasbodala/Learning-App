// Schematic (circuit-diagram) symbols and diagrams.
// Every symbol is drawn horizontally around (0,0), spanning x = -24..24,
// with current entering on the left and leaving on the right.
// Place it with translate + rotate.

const INK = '#1e293b';

function Place({ x, y, rot = 0, children }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x="-24" y="-5" width="48" height="10" fill="#fff" />
      {children}
    </g>
  );
}

export function CellSymbol({ labels = true }) {
  // short thick plate = − (left), long thin plate = + (right)
  return (
    <g stroke={INK} strokeLinecap="round">
      <line x1="-24" y1="0" x2="-5" y2="0" strokeWidth="2.5" />
      <line x1="-5" y1="-9" x2="-5" y2="9" strokeWidth="6" />
      <line x1="5" y1="-18" x2="5" y2="18" strokeWidth="2.5" />
      <line x1="5" y1="0" x2="24" y2="0" strokeWidth="2.5" />
      {labels && (
        <g stroke="none" fontSize="14" fontWeight="900" textAnchor="middle">
          <text x="-15" y="-10" fill={INK}>−</text>
          <text x="15" y="-12" fill="#e11d48">+</text>
        </g>
      )}
    </g>
  );
}

export function ResistorSymbol() {
  return (
    <polyline
      points="-24,0 -16,0 -12,-8 -6,8 0,-8 6,8 12,-8 16,0 24,0"
      fill="none"
      stroke={INK}
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

export function LedSymbol() {
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <line x1="-24" y1="0" x2="-9" y2="0" />
      <polygon points="-9,-10 -9,10 8,0" fill="#fecaca" />
      <line x1="8" y1="-10" x2="8" y2="10" />
      <line x1="8" y1="0" x2="24" y2="0" />
      <g strokeWidth="2">
        <line x1="0" y1="-12" x2="8" y2="-20" />
        <polyline points="4,-20 8,-20 8,-16" fill="none" />
        <line x1="6" y1="-8" x2="14" y2="-16" />
        <polyline points="10,-16 14,-16 14,-12" fill="none" />
      </g>
    </g>
  );
}

export function SwitchSymbol({ closed = false }) {
  return (
    <g stroke={INK} strokeWidth="2.5" strokeLinecap="round">
      <line x1="-24" y1="0" x2="-14" y2="0" />
      <line x1="14" y1="0" x2="24" y2="0" />
      <line x1="-14" y1="0" x2={closed ? 14 : 11} y2={closed ? 0 : -14} stroke={closed ? '#16a34a' : INK} />
      <circle cx="-14" cy="0" r="3" fill="#fff" />
      <circle cx="14" cy="0" r="3" fill="#fff" />
    </g>
  );
}

function Label({ x, y, children, color = '#475569' }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize="12" fontWeight="800" fill={color}>
      {children}
    </text>
  );
}

function ArrowHead({ x, y, rot }) {
  return <path d="M-6 -5 L5 0 L-6 5 Z" fill="#f59e0b" transform={`translate(${x} ${y}) rotate(${rot})`} />;
}

const SINGLE = {
  cell: { Comp: CellSymbol, label: 'Battery (cell)' },
  resistor: { Comp: ResistorSymbol, label: 'Resistor' },
  led: { Comp: LedSymbol, label: 'LED' },
  'switch-open': { Comp: () => <SwitchSymbol closed={false} />, label: 'Switch OFF (open)' },
  'switch-closed': { Comp: () => <SwitchSymbol closed />, label: 'Switch ON (closed)' },
};

function SingleSymbol({ name, hideLabel = false }) {
  const { Comp, label } = SINGLE[name];
  return (
    <svg viewBox="0 0 160 110" role="img" aria-label={hideLabel ? 'Circuit symbol' : `Circuit symbol: ${label}`}>
      <g transform="translate(80 48) scale(1.6)">
        <Comp />
      </g>
      {!hideLabel && <Label x={80} y={104}>{label}</Label>}
    </svg>
  );
}

function Battery2() {
  return (
    <svg viewBox="0 0 200 110" role="img" aria-label="Circuit symbol: a battery of two cells">
      <g transform="translate(70 44) scale(1.5)">
        <CellSymbol labels={false} />
      </g>
      <g transform="translate(130 44) scale(1.5)">
        <CellSymbol labels={false} />
      </g>
      <text x="38" y="22" fontSize="16" fontWeight="900" fill={INK}>−</text>
      <text x="156" y="22" fontSize="16" fontWeight="900" fill="#e11d48">+</text>
      <Label x={100} y={104}>Battery of two cells</Label>
    </svg>
  );
}

/* Simple loop: battery and resistor on top, LED and switch on the bottom. */
function SimpleDiagram({ arrows = false, withSwitch = true, closed = true }) {
  return (
    <svg viewBox="0 0 340 200" role="img" aria-label="Circuit diagram: battery, resistor, LED and switch in one loop">
      <rect x="30" y="40" width="280" height="120" fill="none" stroke={INK} strokeWidth="2.5" />
      <Place x={90} y={40}><CellSymbol /></Place>
      <Place x={205} y={40}><ResistorSymbol /></Place>
      <Place x={225} y={160} rot={180}><LedSymbol /></Place>
      {withSwitch && <Place x={110} y={160}><SwitchSymbol closed={closed} /></Place>}
      <Label x={90} y={78}>Battery</Label>
      <Label x={205} y={24}>Resistor</Label>
      <Label x={225} y={194}>LED</Label>
      {withSwitch && <Label x={110} y={194}>Switch</Label>}
      {arrows && (
        <>
          <ArrowHead x={150} y={40} rot={0} />
          <ArrowHead x={310} y={100} rot={90} />
          <ArrowHead x={170} y={160} rot={180} />
          <ArrowHead x={30} y={100} rot={270} />
        </>
      )}
    </svg>
  );
}

function SeriesDiagram() {
  return (
    <svg viewBox="0 0 340 200" role="img" aria-label="Series circuit diagram: battery, resistor and two LEDs in one single loop">
      <rect x="30" y="40" width="280" height="120" fill="none" stroke={INK} strokeWidth="2.5" />
      <Place x={90} y={40}><CellSymbol /></Place>
      <Place x={215} y={40}><ResistorSymbol /></Place>
      <Place x={240} y={160} rot={180}><LedSymbol /></Place>
      <Place x={120} y={160} rot={180}><LedSymbol /></Place>
      <Label x={90} y={78}>Battery</Label>
      <Label x={215} y={24}>Resistor</Label>
      <Label x={240} y={194}>LED 1</Label>
      <Label x={120} y={194}>LED 2</Label>
      <ArrowHead x={310} y={100} rot={90} />
      <ArrowHead x={30} y={100} rot={270} />
      <Label x={170} y={110} color="#2563eb">One single path</Label>
    </svg>
  );
}

function ParallelDiagram() {
  return (
    <svg viewBox="-20 0 360 240" role="img" aria-label="Parallel circuit diagram: two separate paths, each with a resistor and an LED">
      <path d="M50 40 H290 M50 200 H290 M50 40 V200 M170 40 V200 M290 40 V200" fill="none" stroke={INK} strokeWidth="2.5" />
      <Place x={50} y={120} rot={-90}><CellSymbol labels={false} /></Place>
      <text x="64" y="112" fontSize="14" fontWeight="900" fill="#e11d48">+</text>
      <text x="64" y="138" fontSize="14" fontWeight="900" fill={INK}>−</text>
      <Place x={170} y={85} rot={90}><ResistorSymbol /></Place>
      <Place x={170} y={155} rot={90}><LedSymbol /></Place>
      <Place x={290} y={85} rot={90}><ResistorSymbol /></Place>
      <Place x={290} y={155} rot={90}><LedSymbol /></Place>
      <text x="38" y="124" textAnchor="end" fontSize="12" fontWeight="800" fill="#475569">Battery</text>
      <Label x={206} y={30} color="#2563eb">Path 1</Label>
      <Label x={310} y={30} color="#2563eb">Path 2</Label>
      <ArrowHead x={110} y={40} rot={0} />
      <ArrowHead x={230} y={40} rot={0} />
      <ArrowHead x={110} y={200} rot={180} />
    </svg>
  );
}

const DIAGRAMS = {
  'battery-two-cells': Battery2,
  simple: SimpleDiagram,
  'simple-arrows': () => <SimpleDiagram arrows withSwitch={false} />,
  'simple-off': () => <SimpleDiagram closed={false} />,
  series: SeriesDiagram,
  parallel: ParallelDiagram,
};

export default function Diagram({ name, ...props }) {
  if (SINGLE[name]) return <SingleSymbol name={name} hideLabel={props.hideLabel} />;
  const Comp = DIAGRAMS[name];
  return Comp ? <Comp {...props} /> : null;
}
