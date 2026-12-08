import { useEffect, useState } from 'react';
import { AnimationLayout, FlowLegend, Segmented, Status } from './AnimationFrame.jsx';
import { CircuitScene } from './scenes.jsx';
import Button from '../components/Button.jsx';

function PipeAndMeter({ withR, burnt, paused }) {
  const level = burnt ? 0 : withR ? 0.4 : 1;
  const color = withR ? '#16a34a' : '#dc2626';
  return (
    <svg viewBox="0 0 320 170" className={`robotics-anim__svg${paused ? ' robotics-is-paused' : ''}`} role="img"
      aria-label={withR ? 'A pipe with a narrow part: the flow is slower and safe.' : 'A wide pipe with no narrow part: too much flows through.'}>
      {withR ? (
        <path d="M20 42 H120 L140 54 H180 L200 42 H300 V88 H200 L180 76 H140 L120 88 H20 Z" fill="#cbd5e1" />
      ) : (
        <rect x="20" y="42" width="280" height="46" fill="#cbd5e1" />
      )}
      {!burnt && <path d="M20 65 H300" className={`robotics-flow robotics-flow--water ${withR ? 'robotics-flow--slow' : 'robotics-flow--fast'}`} />}
      {withR && (
        <text x="160" y="30" textAnchor="middle" fontSize="12" fontWeight="800" fill="#475569">narrow part = resistor</text>
      )}
      <text x="20" y="122" fontSize="12" fontWeight="800" fill="#475569">Current meter</text>
      <rect x="20" y="130" width="280" height="16" rx="8" fill="#e2e8f0" />
      <rect x="20" y="130" width={280 * level} height="16" rx="8" fill={color} style={{ transition: 'width 0.5s' }} />
      <line x1="188" y1="126" x2="188" y2="150" stroke="#475569" strokeWidth="2" strokeDasharray="3 3" />
      <text x="188" y="164" textAnchor="middle" fontSize="11" fontWeight="800" fill="#475569">safe limit</text>
    </svg>
  );
}

export default function ResistorAnimation({ paused, playback }) {
  const [withR, setWithR] = useState(true);
  const [burnt, setBurnt] = useState(false);

  // Without a resistor the LED gets too much current and is damaged after a moment.
  useEffect(() => {
    if (withR || burnt || paused) return undefined;
    const t = setTimeout(() => setBurnt(true), 2600);
    return () => clearTimeout(t);
  }, [withR, burnt, paused]);

  let status;
  if (burnt) status = <Status tone="bad">Too much current – the LED broke!</Status>;
  else if (withR) status = <Status tone="good">Just right – the LED glows</Status>;
  else status = <Status tone="warn">No resistor – too much current!</Status>;

  return (
    <AnimationLayout
      panels={[
        { title: 'Water pipe', content: <PipeAndMeter withR={withR} burnt={burnt} paused={paused} /> },
        { title: 'Circuit', content: <CircuitScene resistor={withR} burnt={burnt} paused={paused} showFaults /> },
      ]}
      status={status}
      controls={
        <>
          <Segmented
            label="Resistor"
            value={withR ? 'with' : 'without'}
            onChange={(v) => setWithR(v === 'with')}
            options={[
              { value: 'with', label: 'With resistor', icon: 'check' },
              { value: 'without', label: 'Without resistor', icon: 'x' },
            ]}
          />
          {burnt && (
            <Button
              size="small"
              variant="primary"
              icon="restart"
              onClick={() => {
                setBurnt(false);
                setWithR(true);
              }}
            >
              New LED
            </Button>
          )}
          {playback}
        </>
      }
      footer={<FlowLegend water />}
    />
  );
}
