import { useEffect, useState } from 'react';
import { AnimationLayout, FlowLegend, Segmented, StepControls, useStepper } from './AnimationFrame.jsx';
import { SeriesScene } from './scenes.jsx';
import Diagram from '../diagrams/Diagram.jsx';

const STEPS = [
  { text: '1. Take a 9V battery.', visible: ['battery'] },
  { text: '2. Battery + → resistor.', visible: ['battery', 'wireA', 'resistor'] },
  { text: '3. Resistor → LED 1.', visible: ['battery', 'wireA', 'resistor', 'wireB', 'led1'] },
  { text: '4. LED 1 → LED 2.', visible: ['battery', 'wireA', 'resistor', 'wireB', 'led1', 'wireC', 'led2'] },
  { text: '5. LED 2 → battery −. Both glow!' },
  { text: '6. One break – both go OFF!', broken: true },
];

export default function SeriesAnimation({ paused, playback }) {
  const [step, setStep] = useStepper(STEPS.length, paused, 3400);
  const [broken, setBroken] = useState(false);
  const s = STEPS[step];

  useEffect(() => {
    setBroken(Boolean(STEPS[step].broken));
  }, [step]);

  const complete = step >= 4;

  return (
    <AnimationLayout
      panels={[
        { title: 'Series circuit', content: <SeriesScene visible={s.visible} broken={broken} paused={paused} showFaults /> },
        { title: 'Circuit diagram', content: <Diagram name="series" /> },
      ]}
      caption={complete ? STEPS[broken ? 5 : 4].text : s.text}
      controls={
        <>
          <StepControls step={step} setStep={setStep} count={STEPS.length} labels={STEPS.map((x) => x.text)} />
          {playback}
        </>
      }
      footer={
        <>
          {complete && (
            <Segmented
              label="Connection"
              value={broken ? 'broken' : 'joined'}
              onChange={(v) => setBroken(v === 'broken')}
              options={[
                { value: 'joined', label: 'Connected', icon: 'check' },
                { value: 'broken', label: 'Break it', icon: 'scissors' },
              ]}
            />
          )}
          <FlowLegend />
        </>
      }
    />
  );
}
