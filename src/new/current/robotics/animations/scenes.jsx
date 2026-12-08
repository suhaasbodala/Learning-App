// Configurable circuit "scenes" used by animations, quiz pictures and
// conductive-tape illustrations. They are pure drawings: all state comes in
// through props, so the same scene can be animated, static, or faulty.
import { Arrow, BatteryImage, BatteryPart, FaultMark, LedPart, Paper, ResistorPart, SwitchPart, WirePath, batteryEnds } from '../illustrations/parts.jsx';

function LooseEnds({ points, variant }) {
  if (variant === 'tape') return null;
  return points.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#334155" />);
}

function reversePath(points) {
  return points.slice().reverse();
}

function pointsToD(points) {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
}

/* ------------------------------------------------------------------------ */
/* Simple loop: battery → resistor → LED → switch → battery                  */
/* ------------------------------------------------------------------------ */
/**
 * Props:
 * battery: 'normal' | 'reversed'      led: 'normal' | 'reversed'
 * resistor: boolean                   switchState: 'none' | 'on' | 'off'
 * missingWire: null | 'top' | 'right' | 'bottom'
 * visible: array of part names to draw (battery, resistor, led, switch, wire1, wire2) – default all
 * ledColor, batteryLabel, paused, showFlow, showFaults, burnt, variant ('wire' | 'tape'), showLabels
 * onSwitchToggle: makes the switch clickable
 */
export function CircuitScene({
  battery = 'normal',
  led = 'normal',
  resistor = true,
  switchState = 'none',
  missingWire = null,
  visible,
  ledColor = 'red',
  batteryLabel = '3V',
  paused = false,
  showFlow = true,
  showFaults = false,
  showLabels = true,
  burnt = false,
  variant = 'wire',
  onSwitchToggle,
  flowOnly = false,
  preview = false,
  batteryImage = 'aa',
  title,
}) {
  const show = (part) => !visible || visible.includes(part);
  const ends = batteryImage ? batteryEnds(batteryImage, 140) : { top: 104, bottom: 176 };
  const T = Math.round(ends.top);
  const B = Math.round(ends.bottom);
  // Wire segments: A battery→resistor, B resistor→LED, C LED→switch, D switch→battery.
  // 'wire1' shows A+B and 'wire2' shows C+D (handy for simple step animations).
  const showWire = (tag) => show(tag) || show(tag === 'wireA' || tag === 'wireB' ? 'wire1' : 'wire2');
  const hasSwitch = switchState !== 'none';
  const wiresDrawn =
    ['wireA', 'wireB', 'wireC', 'wireD'].every(showWire) &&
    show('battery') &&
    show('led') &&
    (!resistor || show('resistor')) &&
    (!hasSwitch || show('switch'));
  const complete = wiresDrawn && !missingWire && switchState !== 'off';
  const polarityOk = (battery === 'normal') === (led === 'normal');
  const lit = complete && polarityOk && !burnt && !preview;
  const tooBright = lit && !resistor;
  const blocked = complete && !polarityOk;

  const ledA = led === 'normal' ? 200 : 236;
  const ledK = led === 'normal' ? 236 : 200;

  const segments = []; // [tag, d]
  const looseEnds = [];
  if (resistor) {
    segments.push(['wireA', `M50 ${T} V70 H110`]);
    if (missingWire === 'top') {
      segments.push(['wireB', 'M165 70 H174'], ['wireB', 'M190 70 H200']);
      looseEnds.push([174, 70], [190, 70]);
    } else segments.push(['wireB', 'M165 70 H200']);
  } else if (missingWire === 'top') {
    segments.push(['wireA', `M50 ${T} V70 H174`], ['wireB', 'M190 70 H200']);
    looseEnds.push([174, 70], [190, 70]);
  } else segments.push(['wireA', `M50 ${T} V70 H200`]);

  const rightTop = hasSwitch ? 112 : 200;
  if (missingWire === 'right') {
    segments.push(['wireC', 'M236 70 H310 V80'], ['wireC', `M310 98 V${rightTop}`]);
    looseEnds.push([310, 80], [310, 98]);
  } else segments.push(['wireC', `M236 70 H310 V${rightTop}`]);
  const bottomStart = hasSwitch ? 158 : 200;
  if (missingWire === 'bottom') {
    segments.push(['wireD', `M310 ${bottomStart} V200 H200`], ['wireD', `M182 200 H50 V${B}`]);
    looseEnds.push([200, 200], [182, 200]);
  } else segments.push(['wireD', `M310 ${bottomStart} V200 H50 V${B}`]);

  const loop = [[50, T], [50, 70], [200, 70], [200, 62], [236, 62], [236, 70], [310, 70], [310, 200], [50, 200], [50, B]];
  const clockwise = battery === 'normal';
  const flowD = pointsToD(clockwise ? loop : reversePath(loop));
  const arrows = clockwise
    ? [[85, 70, 'right'], [280, 70, 'right'], [310, 90, 'down'], [180, 200, 'left'], [50, 88, 'up']]
    : [[85, 70, 'left'], [280, 70, 'left'], [310, 90, 'up'], [180, 200, 'right'], [50, 88, 'down']];

  const speedClass = tooBright ? ' robotics-flow--fast' : '';

  return (
    <svg
      viewBox="0 0 360 240"
      className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`}
      role="img"
      aria-label={title || describeSimple({ lit, blocked, complete, tooBright, switchState })}
    >
      {variant === 'tape' && <Paper width={360} height={240} />}
      {segments.filter(([tag]) => showWire(tag)).map(([, d]) => <WirePath key={d} d={d} variant={variant} />)}
      <LooseEnds points={looseEnds} variant={variant} />

      {lit && showFlow && <path d={flowD} className={`robotics-flow${speedClass}`} />}
      {lit && showFlow && arrows.map(([x, y, dir]) => <Arrow key={`${x}${y}`} x={x} y={y} dir={dir} />)}

      {show('battery') &&
        (batteryImage ? (
          <BatteryImage kind={batteryImage} x={50} cy={140} flipped={battery === 'reversed'} showLabel={showLabels} />
        ) : (
          <BatteryPart x={50} top={108} bottom={172} flipped={battery === 'reversed'} label={batteryLabel} />
        ))}
      {resistor && show('resistor') && <ResistorPart x1={110} x2={165} y={70} />}
      {resistor && show('resistor') && showLabels && (
        <text x="137" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">Resistor</text>
      )}
      {show('led') && (
        <LedPart aX={ledA} kX={ledK} y={70} color={ledColor} on={lit && !flowOnly} bright={tooBright && !flowOnly} burnt={burnt} showLabels={showLabels} />
      )}
      {show('led') && showLabels && (
        <text x="218" y="98" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">LED</text>
      )}
      {hasSwitch && show('switch') && (
        <SwitchPart x={310} y1={112} y2={158} closed={switchState === 'on'} onToggle={onSwitchToggle} />
      )}
      {hasSwitch && show('switch') && showLabels && (
        <text x="290" y="140" textAnchor="end" fontSize="12" fontWeight="700" fill="#64748b">Switch</text>
      )}

      {showFaults && blocked && <FaultMark x={218} y={22} />}
      {showFaults && burnt && (
        <text x="218" y="18" textAnchor="middle" fontSize="13" fontWeight="900" fill="#dc2626">LED damaged!</text>
      )}
      {showFaults && tooBright && !burnt && (
        <text x="218" y="16" textAnchor="middle" fontSize="13" fontWeight="900" fill="#dc2626">Too much current!</text>
      )}
    </svg>
  );
}

function describeSimple({ lit, blocked, complete, tooBright, switchState }) {
  if (tooBright) return 'Circuit without a resistor: the LED is far too bright.';
  if (lit) return 'Complete circuit: the LED is glowing.';
  if (blocked) return 'The LED is connected the wrong way round, so it does not glow.';
  if (switchState === 'off') return 'The switch is OFF, so the circuit is open and the LED is off.';
  if (!complete) return 'The circuit is not complete, so the LED is off.';
  return 'Circuit with battery, resistor and LED.';
}

/* ------------------------------------------------------------------------ */
/* Series: battery → resistor → LED 1 → LED 2 → battery (one single path)    */
/* ------------------------------------------------------------------------ */
export function SeriesScene({
  visible,
  broken = false,
  led2Reversed = false,
  paused = false,
  showFlow = true,
  showFaults = false,
  showLabels = true,
  colors = ['red', 'green'],
  batteryLabel = '9V',
  variant = 'wire',
  preview = false,
  title,
}) {
  const show = (p) => !visible || visible.includes(p);
  const all = ['battery', 'resistor', 'led1', 'led2', 'wireA', 'wireB', 'wireC', 'wireD'].every(show);
  const lit = all && !broken && !led2Reversed && !preview;

  // 9V battery: both terminals are on top (− left, + right).
  const ret = 'V200 H14 V90 H41 V112';
  const wireD = broken ? ['M282 70 H350 V116', `M350 142 ${ret}`] : [`M282 70 H350 ${ret}`];
  const loop = [[57, 112], [57, 70], [180, 70], [180, 62], [212, 62], [212, 70], [250, 70], [250, 62], [282, 62], [282, 70], [350, 70], [350, 200], [14, 200], [14, 90], [41, 90], [41, 112]];
  const arrows = [[57, 90, 'up'], [166, 70, 'right'], [232, 70, 'right'], [318, 70, 'right'], [350, 172, 'down'], [200, 200, 'left'], [14, 150, 'up']];

  return (
    <svg
      viewBox="0 0 400 240"
      className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`}
      role="img"
      aria-label={title || (lit ? 'Series circuit: both LEDs glow on one single path.' : 'Series circuit: the path is broken, so both LEDs are off.')}
    >
      {variant === 'tape' && <Paper width={400} height={240} />}
      {show('battery') && (
        <>
          <BatteryImage kind="nine" x={50} cy={140} showSigns={false} showLabel={showLabels} />
          <g fontSize="14" fontWeight="900" textAnchor="middle">
            <text x="33" y="104" fill="#1e293b">−</text>
            <text x="67" y="104" fill="#e11d48">+</text>
          </g>
        </>
      )}
      {show('wireA') && <WirePath d="M57 112 V70 H100" variant={variant} />}
      {show('wireB') && <WirePath d="M150 70 H180" variant={variant} />}
      {show('wireC') && <WirePath d="M212 70 H250" variant={variant} />}
      {show('wireD') && wireD.map((d) => <WirePath key={d} d={d} variant={variant} />)}
      {show('wireD') && broken && <LooseEnds points={[[350, 116], [350, 142]]} variant={variant} />}

      {lit && showFlow && <path d={pointsToD(loop)} className="robotics-flow" />}
      {lit && showFlow && arrows.map(([x, y, d]) => <Arrow key={`${x}${y}`} x={x} y={y} dir={d} />)}

      {show('resistor') && <ResistorPart x1={100} x2={150} y={70} />}
      {show('led1') && <LedPart aX={180} kX={212} y={70} color={colors[0]} on={lit} showLabels={showLabels} />}
      {show('led2') && (
        <LedPart aX={led2Reversed ? 282 : 250} kX={led2Reversed ? 250 : 282} y={70} color={colors[1]} on={lit} showLabels={showLabels} />
      )}
      {showLabels && (
        <g fontSize="12" fontWeight="700" fill="#64748b" textAnchor="middle">
          {show('resistor') && <text x="125" y="98">Resistor</text>}
          {show('led1') && <text x="196" y="98">LED 1</text>}
          {show('led2') && <text x="266" y="98">LED 2</text>}
        </g>
      )}
      {showFaults && broken && <FaultMark x={350} y={129} />}
      {showFaults && led2Reversed && <FaultMark x={266} y={22} />}
    </svg>
  );
}

/* ------------------------------------------------------------------------ */
/* Parallel: two separate paths, each with its own resistor and LED          */
/* ------------------------------------------------------------------------ */
export function ParallelScene({
  visible,
  path1 = true,
  path2 = true,
  paused = false,
  showFlow = true,
  showFaults = false,
  showLabels = true,
  colors = ['red', 'blue'],
  batteryLabel = '3V',
  variant = 'wire',
  preview = false,
  title,
}) {
  const show = (p) => !visible || visible.includes(p);
  const { top: bt, bottom: bb } = batteryEnds('coin', 150);
  const T = Math.round(bt);
  const B = Math.round(bb);
  const base = show('battery') && show('rails') && !preview;
  const lit1 = base && show('path1') && path1;
  const lit2 = base && show('path2') && path2;

  const branch = (y, connected) => {
    const parts = [`M110 ${y} H140`, `M190 ${y} H230`];
    if (connected) parts.push(`M262 ${y} H340`);
    else parts.push(`M262 ${y} H290`, `M306 ${y} H340`);
    return parts;
  };

  const flows = [];
  if (lit1 || lit2) {
    flows.push(`M50 ${T} V80 H110${lit2 ? ' V180' : ''}`);
    flows.push(`M340 ${lit1 ? 80 : 180} V228 H50 V${B}`);
  }
  if (lit1) flows.push('M110 80 H230 V72 H262 V80 H340');
  if (lit2) flows.push('M110 180 H230 V172 H262 V180 H340');

  const arrows = [];
  if (lit1 || lit2) arrows.push([50, 98, 'up'], [200, 228, 'left']);
  if (lit1) arrows.push([124, 80, 'right'], [310, 80, 'right']);
  if (lit2) arrows.push([124, 180, 'right'], [310, 180, 'right'], [110, 130, 'down'], [340, 130, 'down']);

  return (
    <svg
      viewBox="0 0 400 260"
      className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`}
      role="img"
      aria-label={title || `Parallel circuit with two separate paths. Path 1 LED is ${lit1 ? 'on' : 'off'}, path 2 LED is ${lit2 ? 'on' : 'off'}.`}
    >
      {variant === 'tape' && <Paper width={400} height={260} />}
      {show('rails') && (
        <>
          <WirePath d={`M50 ${T} V80 H110 V180`} variant={variant} />
          <WirePath d={`M340 80 V228 H50 V${B}`} variant={variant} />
        </>
      )}
      {show('path1') && branch(80, path1).map((d) => <WirePath key={d} d={d} variant={variant} />)}
      {show('path2') && branch(180, path2).map((d) => <WirePath key={d} d={d} variant={variant} />)}
      {show('path1') && !path1 && <LooseEnds points={[[290, 80], [306, 80]]} variant={variant} />}
      {show('path2') && !path2 && <LooseEnds points={[[290, 180], [306, 180]]} variant={variant} />}

      {showFlow && flows.map((d) => <path key={d} d={d} className="robotics-flow" />)}
      {showFlow && arrows.map(([x, y, d]) => <Arrow key={`${x}-${y}`} x={x} y={y} dir={d} />)}

      {show('battery') && <BatteryImage kind="coin" x={50} cy={150} showLabel={false} />}
      {show('path1') && (
        <>
          <ResistorPart x1={140} x2={190} y={80} />
          <LedPart aX={230} kX={262} y={80} color={colors[0]} on={lit1} showLabels={showLabels} />
        </>
      )}
      {show('path2') && (
        <>
          <ResistorPart x1={140} x2={190} y={180} />
          <LedPart aX={230} kX={262} y={180} color={colors[1]} on={lit2} showLabels={showLabels} />
        </>
      )}
      {showLabels && (
        <g fontSize="13" fontWeight="800" fill="#2563eb">
          {show('path1') && <text x="165" y="64" textAnchor="middle">Path 1</text>}
          {show('path2') && <text x="165" y="164" textAnchor="middle">Path 2</text>}
        </g>
      )}
      {showFaults && show('path1') && !path1 && <FaultMark x={298} y={80} size={8} />}
      {showFaults && show('path2') && !path2 && <FaultMark x={298} y={180} size={8} />}
    </svg>
  );
}
