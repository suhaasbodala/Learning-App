// Re-usable pictorial SVG parts (battery, LED, resistor, switch, bulb).
// Every part is drawn in the parent SVG's coordinates, so scenes can place them freely.
import { useRobotics } from '../context/RoboticsContext.jsx';
import { sceneBatteries } from '../data/images.js';

export const LED_COLORS = {
  red: '#ef4444',
  green: '#22c55e',
  blue: '#3b82f6',
  yellow: '#facc15',
};

export const WIRE = '#334155';
export const COPPER = '#c2773a';
export const COPPER_LIGHT = '#eaa66c';

/**
 * LED with a dome and two legs that stand on a wire.
 * aX = x of the anode (+, long leg), kX = x of the cathode (−, short leg), y = wire height.
 * The dome sits above the wire, centred between the legs.
 */
export function LedPart({
  aX,
  kX,
  y,
  color = 'red',
  on = false,
  bright = false,
  burnt = false,
  showLabels = true,
  domeLift = 14,
}) {
  const c = LED_COLORS[color] || color;
  const cx = (aX + kX) / 2;
  const base = y - domeLift; // bottom of the dome rim
  const fill = burnt ? '#9ca3af' : c;
  const cls = ['robotics-led', on && !burnt && 'robotics-led--on', bright && !burnt && 'robotics-led--bright']
    .filter(Boolean)
    .join(' ');
  return (
    <g className={cls}>
      <g className="robotics-led-glow">
        <circle cx={cx} cy={base - 14} r={bright ? 44 : 32} fill={c} opacity="0.16" />
        <circle cx={cx} cy={base - 14} r={bright ? 30 : 22} fill={c} opacity="0.28" />
        {bright && <circle cx={cx} cy={base - 14} r="18" fill="#fff" opacity="0.6" />}
      </g>
      {/* legs: anode drawn with a small bend to show it is the longer leg */}
      <path
        d={`M${aX} ${y} V${base + 6} H${cx + (aX < kX ? -6 : 6)} V${base + 4}`}
        fill="none"
        stroke="#94a3b8"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d={`M${kX} ${y} V${base + 8} H${cx + (aX < kX ? 6 : -6)} V${base + 4}`} fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinejoin="round" />
      <rect x={cx - 15} y={base} width="30" height="5" rx="2" fill={fill} opacity={on ? 1 : 0.8} />
      <path
        d={`M${cx - 12} ${base} V${base - 16} A12 12 0 0 1 ${cx + 12} ${base - 16} V${base} Z`}
        fill={fill}
        opacity={on || burnt ? 0.95 : 0.55}
        stroke={burnt ? '#6b7280' : c}
        strokeWidth="1.5"
      />
      <path d={`M${cx - 6} ${base - 4} V${base - 17} A6 6 0 0 1 ${cx} ${base - 23}`} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      {burnt && (
        <g className="robotics-smoke" style={{ transformOrigin: `${cx}px ${base - 30}px` }}>
          <circle cx={cx - 5} cy={base - 34} r="6" fill="#9ca3af" opacity="0.6" />
          <circle cx={cx + 5} cy={base - 40} r="5" fill="#cbd5e1" opacity="0.6" />
        </g>
      )}
      {showLabels && (
        <g fontSize="11" fontWeight="800" textAnchor="middle">
          <text x={aX + (aX < kX ? -9 : 9)} y={y - 4} fill="#e11d48">+</text>
          <text x={kX + (aX < kX ? 9 : -9)} y={y - 4} fill="#1e293b">−</text>
        </g>
      )}
    </g>
  );
}

/** Vertical battery. top = y of the top terminal, bottom = y of the bottom terminal. */
export function BatteryPart({ x, top, bottom, flipped = false, label = '3V', showLabel = true }) {
  const h = bottom - top;
  const w = 32;
  const plusAtTop = !flipped;
  const capH = Math.round(h * 0.3);
  return (
    <g>
      {/* terminal bump on the + end */}
      <rect x={x - 6} y={plusAtTop ? top - 6 : bottom} width="12" height="6" rx="2" fill="#94a3b8" />
      <rect x={x - w / 2} y={top} width={w} height={h} rx="6" fill="#1e293b" />
      <rect x={x - w / 2} y={plusAtTop ? top : bottom - capH} width={w} height={capH} rx="6" fill="#e11d48" />
      <rect x={x - w / 2} y={plusAtTop ? top + capH - 6 : bottom - capH} width={w} height="6" fill="#e11d48" />
      <text x={x} y={plusAtTop ? top + capH / 2 + 6 : bottom - capH / 2 + 6} textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff">+</text>
      <text x={x} y={plusAtTop ? bottom - 10 : top + 22} textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff">−</text>
      {showLabel && label && (
        <text x={x + w / 2 + 6} y={(top + bottom) / 2 + 5} fontSize="13" fontWeight="800" fill="#475569">
          {label}
        </text>
      )}
    </g>
  );
}

/** Horizontal resistor between x1 and x2 at height y. */
export function ResistorPart({ x1, x2, y, bands = ['#dc2626', '#dc2626', '#7c2d12', '#d4a017'] }) {
  const pad = 7;
  const w = x2 - x1 - pad * 2;
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#94a3b8" strokeWidth="3" />
      <rect x={x1 + pad} y={y - 9} width={w} height="18" rx="8" fill="#e9c992" stroke="#c9a56a" strokeWidth="1.5" />
      {bands.map((b, i) => (
        <rect key={i} x={x1 + pad + 7 + i * ((w - 18) / (bands.length - 1))} y={y - 9} width="4" height="18" fill={b} />
      ))}
    </g>
  );
}

/** Vertical lever switch. y1 = top contact, y2 = bottom contact (pivot). */
export function SwitchPart({ x, y1, y2, closed, showLabel = true, onToggle }) {
  const len = y2 - y1;
  const interactive = typeof onToggle === 'function';
  return (
    <g
      className={interactive ? 'robotics-switch-hit' : undefined}
      onClick={interactive ? onToggle : undefined}
      style={interactive ? { cursor: 'pointer' } : undefined}
    >
      <rect x={x - 16} y={y1 - 12} width="32" height={len + 24} rx="8" fill="#f1f5f9" stroke="#cbd5e1" />
      <g className="robotics-lever" style={{ transformOrigin: `${x}px ${y2}px`, transform: `rotate(${closed ? 0 : 32}deg)` }}>
        <line x1={x} y1={y2} x2={x} y2={y1 + 2} stroke={closed ? '#16a34a' : '#64748b'} strokeWidth="5" strokeLinecap="round" />
      </g>
      <circle cx={x} cy={y1} r="5" fill="#fff" stroke="#334155" strokeWidth="2.5" />
      <circle cx={x} cy={y2} r="5" fill="#334155" />
      {showLabel && (
        <text x={x + 24} y={(y1 + y2) / 2 + 5} fontSize="13" fontWeight="900" fill={closed ? '#16a34a' : '#64748b'}>
          {closed ? 'ON' : 'OFF'}
        </text>
      )}
    </g>
  );
}

/** Simple light bulb whose bottom touches (x, y). */
export function BulbPart({ x, y, on }) {
  return (
    <g className={on ? 'robotics-led robotics-led--on' : 'robotics-led'}>
      <g className="robotics-led-glow">
        <circle cx={x} cy={y - 34} r="40" fill="#fde047" opacity="0.25" />
        <circle cx={x} cy={y - 34} r="28" fill="#fde047" opacity="0.4" />
      </g>
      <circle cx={x} cy={y - 34} r="20" fill={on ? '#fef08a' : '#f1f5f9'} stroke="#94a3b8" strokeWidth="2" />
      <path d={`M${x - 7} ${y - 26} l4 -10 l3 8 l3 -8 l4 10`} fill="none" stroke={on ? '#f59e0b' : '#94a3b8'} strokeWidth="2" strokeLinejoin="round" />
      <rect x={x - 10} y={y - 16} width="20" height="16" rx="3" fill="#94a3b8" />
      <line x1={x - 10} y1={y - 10} x2={x + 10} y2={y - 10} stroke="#64748b" strokeWidth="2" />
    </g>
  );
}

/** A wire or (variant 'tape') a copper-tape track along an SVG path. */
export function WirePath({ d, variant = 'wire', color }) {
  if (variant === 'tape') {
    return (
      <g>
        <path d={d} fill="none" stroke={COPPER} strokeWidth="12" strokeLinejoin="miter" strokeLinecap="square" />
        <path d={d} fill="none" stroke={COPPER_LIGHT} strokeWidth="3" strokeLinejoin="miter" strokeLinecap="square" opacity="0.8" />
      </g>
    );
  }
  return <path d={d} fill="none" stroke={color || WIRE} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />;
}

/** Small arrow head pointing in direction (dx, dy). */
export function Arrow({ x, y, dir = 'right', color = '#f59e0b' }) {
  const rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return <path d="M-6 -6 L4 0 L-6 6 Z" fill={color} transform={`translate(${x} ${y}) rotate(${rot})`} />;
}

/** Paper background for conductive tape circuits. */
export function Paper({ width, height }) {
  return (
    <g>
      <rect x="4" y="4" width={width - 8} height={height - 8} rx="10" fill="#fffaf0" stroke="#e7dcc4" strokeWidth="2" />
      <text x="16" y={height - 14} fontSize="11" fontWeight="800" fill="#b45309">
        Copper tape on paper
      </text>
    </g>
  );
}

/** Red cross marking a fault. */
export function FaultMark({ x, y, size = 10 }) {
  return (
    <g stroke="#dc2626" strokeWidth="4" strokeLinecap="round" className="robotics-pop-in" style={{ transformOrigin: `${x}px ${y}px` }}>
      <circle cx={x} cy={y} r={size + 6} fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
      <line x1={x - size / 1.6} y1={y - size / 1.6} x2={x + size / 1.6} y2={y + size / 1.6} />
      <line x1={x + size / 1.6} y1={y - size / 1.6} x2={x - size / 1.6} y2={y + size / 1.6} />
    </g>
  );
}

/**
 * Real battery photo (from data/images.js → sceneBatteries) centred on (x, cy).
 * + is at the top, − at the bottom; `flipped` turns it upside down.
 * Returns nothing for the 9V case of custom wiring – scenes handle that.
 */
export function BatteryImage({ kind = 'aa', x, cy, flipped = false, showLabel = true, showSigns = true }) {
  const { assetBaseUrl } = useRobotics();
  const b = sceneBatteries[kind];
  if (!b) return null;
  const left = x - b.width / 2;
  const top = cy - b.height / 2;
  return (
    <g>
      <image
        href={`${assetBaseUrl}/${b.src}`}
        x={left}
        y={top}
        width={b.width}
        height={b.height}
        preserveAspectRatio="xMidYMid meet"
        transform={flipped ? `rotate(180 ${x} ${cy})` : undefined}
      />
      {showSigns && (
        <g fontSize="15" fontWeight="900" textAnchor="middle">
          <circle cx={left - 9} cy={flipped ? top + b.height - 10 : top + 10} r="8" fill="#e11d48" />
          <text x={left - 9} y={(flipped ? top + b.height - 10 : top + 10) + 5} fill="#fff">+</text>
          <circle cx={left - 9} cy={flipped ? top + 10 : top + b.height - 10} r="8" fill="#1e293b" />
          <text x={left - 9} y={(flipped ? top + 10 : top + b.height - 10) + 5} fill="#fff">−</text>
        </g>
      )}
      {showLabel && (
        <text x={x + b.width / 2 + 6} y={cy + 4} fontSize="12" fontWeight="800" fill="#475569">
          {b.label}
        </text>
      )}
    </g>
  );
}

export function batteryEnds(kind, cy) {
  const b = sceneBatteries[kind];
  if (!b) return { top: cy - 36, bottom: cy + 36 };
  return { top: cy - b.height / 2 + 3, bottom: cy + b.height / 2 - 3 };
}
