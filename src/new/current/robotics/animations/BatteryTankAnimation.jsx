import { AnimationLayout, FlowLegend, Segmented, Status } from './AnimationFrame.jsx';
import useAutoCycle from './useAutoCycle.js';
import { BatteryImage, BulbPart } from '../illustrations/parts.jsx';

const STATES = ['off', 'on'];

function WaterModel({ on, paused }) {
  return (
    <svg viewBox="0 0 320 230" className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`} role="img"
      aria-label={on ? 'Water model: water flows from the tank through the pipe and the lamp glows.' : 'Water model: the pipe is disconnected, so no water flows and the lamp is off.'}>
      {/* pipe loop */}
      <path d="M100 60 H160" stroke="#94a3b8" strokeWidth="18" fill="none" />
      <path d="M200 60 H290 V176 H100" stroke="#94a3b8" strokeWidth="18" fill="none" strokeLinejoin="round" />
      <path d="M100 60 H160" stroke="#e2e8f0" strokeWidth="10" fill="none" />
      <path d="M200 60 H290 V176 H100" stroke="#e2e8f0" strokeWidth="10" fill="none" strokeLinejoin="round" />
      {on ? (
        <>
          <path d="M160 60 H200" stroke="#94a3b8" strokeWidth="18" />
          <path d="M160 60 H200" stroke="#e2e8f0" strokeWidth="10" />
        </>
      ) : (
        <g className="robotics-pop-in" style={{ transformOrigin: '180px 30px' }}>
          <rect x="158" y="18" width="44" height="18" rx="3" fill="#94a3b8" transform="rotate(-12 180 27)" />
          <text x="180" y="12" textAnchor="middle" fontSize="11" fontWeight="800" fill="#dc2626">pipe removed</text>
        </g>
      )}
      {on && <path d="M100 60 H290 V176 H100" className="robotics-flow robotics-flow--water" />}
      {/* tank */}
      <rect x="20" y="40" width="80" height="150" rx="10" fill="#fff" stroke="#475569" strokeWidth="3" />
      <rect x="24" y="52" width="72" height="134" rx="6" fill="#7dd3fc" />
      <path d="M24 56 q9 -6 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#fff" strokeWidth="2" opacity="0.8" />
      <text x="60" y="130" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0c4a6e">TANK</text>
      <BulbPart x={240} y={60} on={on} />
      <g fontSize="12" fontWeight="800" fill="#475569" textAnchor="middle">
        <text x="60" y="212">Tank = Battery</text>
        <text x="200" y="202">Pipe = Wire</text>
        <text x="240" y="86">Lamp</text>
      </g>
    </svg>
  );
}

function RealCircuit({ on, paused }) {
  return (
    <svg viewBox="0 0 320 230" className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`} role="img"
      aria-label={on ? 'Real circuit: the battery pushes current around the wire and the bulb glows.' : 'Real circuit: the wire is disconnected, so the bulb is off.'}>
      <path d="M60 100 V60 H160" stroke="#334155" strokeWidth="4" fill="none" strokeLinejoin="round" />
      <path d="M200 60 H290 V200 H60 V170" stroke="#334155" strokeWidth="4" fill="none" strokeLinejoin="round" />
      {on ? (
        <path d="M160 60 H200" stroke="#334155" strokeWidth="4" />
      ) : (
        <>
          <circle cx="160" cy="60" r="4" fill="#334155" />
          <circle cx="200" cy="60" r="4" fill="#334155" />
          <text x="180" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#dc2626">gap</text>
        </>
      )}
      {on && <path d="M60 100 V60 H290 V200 H60 V170" className="robotics-flow" />}
      <BatteryImage kind="aa" x={60} cy={135} />
      <BulbPart x={240} y={60} on={on} />
      <g fontSize="12" fontWeight="800" fill="#475569" textAnchor="middle">
        <text x="200" y="224">Wire</text>
        <text x="240" y="86">Bulb</text>
      </g>
    </svg>
  );
}

export default function BatteryTankAnimation({ paused, playback }) {
  const [state, choose] = useAutoCycle(STATES, paused, 3500);
  const on = state === 'on';

  return (
    <AnimationLayout
      panels={[
        { title: 'Water tank', content: <WaterModel on={on} paused={paused} /> },
        { title: 'Real circuit', content: <RealCircuit on={on} paused={paused} /> },
      ]}
      status={on ? <Status tone="good">Path complete – the bulb glows!</Status> : <Status tone="idle">Path broken – the bulb is off</Status>}
      controls={
        <>
          <Segmented
            label="Connect or disconnect"
            value={state}
            onChange={choose}
            options={[
              { value: 'on', label: 'Connect', icon: 'check' },
              { value: 'off', label: 'Disconnect', icon: 'x' },
            ]}
          />
          {playback}
        </>
      }
      footer={<FlowLegend water />}
    />
  );
}
