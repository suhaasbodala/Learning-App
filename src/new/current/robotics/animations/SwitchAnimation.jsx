import { AnimationLayout, FlowLegend, Segmented, Status } from './AnimationFrame.jsx';
import useAutoCycle from './useAutoCycle.js';
import { CircuitScene } from './scenes.jsx';

const STATES = ['off', 'on'];

function GateModel({ open, paused }) {
  return (
    <svg viewBox="0 -34 320 184" className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`} role="img"
      aria-label={open ? 'The gate is open and people walk through.' : 'The gate is closed and people have to wait.'}>
      <rect x="10" y="86" width="300" height="40" rx="6" fill="#f1f5f9" />
      <line x1="10" y1="106" x2="310" y2="106" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="10 8" />
      {/* people */}
      {open
        ? [0, 1, 2].map((i) => (
            <g key={i} className="robotics-person robotics-anim-pausable" style={{ animationDelay: `${-i}s` }}>
              <circle cx="40" cy="84" r="7" fill="#2563eb" />
              <rect x="33" y="92" width="14" height="20" rx="6" fill="#2563eb" />
            </g>
          ))
        : [95, 120, 145].map((x) => (
            <g key={x}>
              <circle cx={x} cy="84" r="7" fill="#64748b" />
              <rect x={x - 7} y="92" width="14" height="20" rx="6" fill="#64748b" />
            </g>
          ))}
      {/* gate post and arm */}
      <rect x="166" y="46" width="12" height="80" rx="3" fill="#475569" />
      <g className="robotics-lever" style={{ transformOrigin: '172px 56px', transform: `rotate(${open ? -62 : 0}deg)` }}>
        <rect x="172" y="51" width="92" height="10" rx="4" fill="#f59e0b" />
        <rect x="196" y="51" width="14" height="10" fill="#fff" />
        <rect x="228" y="51" width="14" height="10" fill="#fff" />
      </g>
      <text x="160" y="144" textAnchor="middle" fontSize="12" fontWeight="800" fill={open ? '#16a34a' : '#dc2626'}>
        {open ? 'Gate open – people pass' : 'Gate closed – people wait'}
      </text>
    </svg>
  );
}

export default function SwitchAnimation({ paused, playback }) {
  const [state, choose] = useAutoCycle(STATES, paused, 3500);
  const on = state === 'on';

  return (
    <AnimationLayout
      panels={[
        { title: 'Gate model', content: <GateModel open={on} paused={paused} /> },
        {
          title: 'Circuit (tap the switch)',
          content: <CircuitScene switchState={on ? 'on' : 'off'} onSwitchToggle={() => choose(on ? 'off' : 'on')} paused={paused} />,
        },
      ]}
      status={on ? <Status tone="good">ON – the LED glows</Status> : <Status tone="idle">OFF – the LED is off</Status>}
      controls={
        <>
          <Segmented
            label="Switch"
            value={state}
            onChange={choose}
            options={[
              { value: 'on', label: 'ON' },
              { value: 'off', label: 'OFF' },
            ]}
          />
          {playback}
        </>
      }
      footer={<FlowLegend />}
    />
  );
}
