import { useEffect, useState } from 'react';
import { AnimationLayout, FlowLegend, Segmented, StepControls, useStepper } from './AnimationFrame.jsx';
import { ParallelScene } from './scenes.jsx';
import Diagram from '../diagrams/Diagram.jsx';

const STEPS = [
  { text: '1. Take a coin battery.', visible: ['battery'] },
  { text: '2. Add the two main wires.', visible: ['battery', 'rails'] },
  { text: '3. Path 1: resistor + LED.', visible: ['battery', 'rails', 'path1'] },
  { text: '4. Path 2: resistor + LED.', visible: ['battery', 'rails', 'path1', 'path2'] },
  { text: '5. Both paths glow!' },
  { text: '6. Path 1 cut – LED 2 still glows!', p1: false },
];

export default function ParallelAnimation({ paused, playback }) {
  const [step, setStep] = useStepper(STEPS.length, paused, 3400);
  const [p1, setP1] = useState(true);
  const [p2, setP2] = useState(true);
  const s = STEPS[step];

  useEffect(() => {
    setP1(STEPS[step].p1 !== false);
    setP2(true);
  }, [step]);

  const complete = step >= 4;
  let caption = s.text;
  if (complete) {
    if (p1 && p2) caption = STEPS[4].text;
    else if (!p1 && p2) caption = STEPS[5].text;
    else if (p1 && !p2) caption = 'Path 2 cut – LED 1 still glows!';
    else caption = 'Both paths cut – no light.';
  }

  return (
    <AnimationLayout
      panels={[
        { title: 'Parallel circuit', content: <ParallelScene visible={s.visible} path1={p1} path2={p2} paused={paused} showFaults /> },
        { title: 'Circuit diagram', content: <Diagram name="parallel" /> },
      ]}
      caption={caption}
      controls={
        <>
          <StepControls step={step} setStep={setStep} count={STEPS.length} labels={STEPS.map((x) => x.text)} />
          {playback}
        </>
      }
      footer={
        <>
          {complete && (
            <div className="robotics-btn-row">
              <Segmented
                label="Path 1"
                value={p1 ? 'on' : 'off'}
                onChange={(v) => setP1(v === 'on')}
                options={[
                  { value: 'on', label: 'Path 1 ✓' },
                  { value: 'off', label: 'Cut Path 1', icon: 'scissors' },
                ]}
              />
              <Segmented
                label="Path 2"
                value={p2 ? 'on' : 'off'}
                onChange={(v) => setP2(v === 'on')}
                options={[
                  { value: 'on', label: 'Path 2 ✓' },
                  { value: 'off', label: 'Cut Path 2', icon: 'scissors' },
                ]}
              />
            </div>
          )}
          <FlowLegend />
        </>
      }
    />
  );
}
