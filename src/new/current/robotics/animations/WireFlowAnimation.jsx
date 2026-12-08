import { AnimationLayout, FlowLegend, Segmented, Status } from './AnimationFrame.jsx';
import useAutoCycle from './useAutoCycle.js';
import { CircuitScene } from './scenes.jsx';

const MODES = ['wire', 'tape', 'cut'];

function PipeModel({ cut, paused }) {
  return (
    <svg viewBox="0 0 320 120" className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`} role="img"
      aria-label={cut ? 'A broken pipe: water cannot get through.' : 'Water flowing through a pipe.'}>
      {cut ? (
        <>
          <path d="M20 60 H140" stroke="#94a3b8" strokeWidth="26" strokeLinecap="butt" />
          <path d="M180 60 H300" stroke="#94a3b8" strokeWidth="26" strokeLinecap="butt" />
          <path d="M20 60 H140" stroke="#e2e8f0" strokeWidth="16" />
          <path d="M180 60 H300" stroke="#e2e8f0" strokeWidth="16" />
          <text x="160" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="#dc2626">broken pipe</text>
        </>
      ) : (
        <>
          <path d="M20 60 H300" stroke="#94a3b8" strokeWidth="26" />
          <path d="M20 60 H300" stroke="#e2e8f0" strokeWidth="16" />
          <path d="M20 60 H300" className="robotics-flow robotics-flow--water" />
          <text x="160" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="#475569">water flows</text>
        </>
      )}
    </svg>
  );
}


export default function WireFlowAnimation({ paused, playback }) {
  const [mode, choose] = useAutoCycle(MODES, paused, 4000);
  const cut = mode === 'cut';

  return (
    <AnimationLayout
      panels={[
        { title: 'Water pipe', content: <PipeModel cut={cut} paused={paused} /> },
        {
          title: mode === 'tape' ? 'Copper tape circuit' : 'Wire circuit',
          content: <CircuitScene variant={mode === 'tape' ? 'tape' : 'wire'} missingWire={cut ? 'top' : null} paused={paused} />,
        },
      ]}
      status={cut ? <Status tone="bad">Wire cut – no light</Status> : <Status tone="good">Complete path – the LED glows!</Status>}
      controls={
        <>
          <Segmented
            label="Choose the path"
            value={mode}
            onChange={choose}
            options={[
              { value: 'wire', label: 'Copper wire' },
              { value: 'tape', label: 'Copper tape' },
              { value: 'cut', label: 'Cut the wire', icon: 'scissors' },
            ]}
          />
          {playback}
        </>
      }
      footer={<FlowLegend water />}
    />
  );
}
