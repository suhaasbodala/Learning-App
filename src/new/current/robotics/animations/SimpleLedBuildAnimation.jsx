import { useEffect, useState } from 'react';
import { AnimationLayout, FlowLegend, Segmented, StepControls, useStepper } from './AnimationFrame.jsx';
import { CircuitScene } from './scenes.jsx';
import Diagram from '../diagrams/Diagram.jsx';

const STEPS = [
  { text: '1. Find battery +.', visible: ['battery'] },
  { text: '2. Battery + → resistor.', visible: ['battery', 'wireA', 'resistor'] },
  { text: '3. Resistor → LED long leg.', visible: ['battery', 'wireA', 'resistor', 'wireB', 'led'] },
  { text: '4. Short leg → switch → battery −.', visible: ['battery', 'wireA', 'resistor', 'wireB', 'led', 'wireC', 'switch', 'wireD'] },
  { text: '5. Switch ON – current flows.', switchOn: true },
  { text: '6. The LED glows! Try ON and OFF.', switchOn: true },
];

export default function SimpleLedBuildAnimation({ paused, playback }) {
  const [step, setStep] = useStepper(STEPS.length, paused, 3400);
  const [switchOn, setSwitchOn] = useState(false);
  const s = STEPS[step];

  // Steps 5 and 6 turn the switch ON automatically; earlier steps keep it OFF.
  useEffect(() => {
    setSwitchOn(Boolean(STEPS[step].switchOn));
  }, [step]);

  const complete = step >= 4;

  return (
    <AnimationLayout
      panels={[
        {
          title: 'Build it',
          content: (
            <CircuitScene
              batteryImage="coin"
              visible={s.visible}
              switchState={switchOn ? 'on' : 'off'}
              onSwitchToggle={complete ? () => setSwitchOn((v) => !v) : undefined}
              flowOnly={step === 4}
              paused={paused}
            />
          ),
        },
        { title: 'Circuit diagram', content: <Diagram name={complete && switchOn ? 'simple' : 'simple-off'} /> },
      ]}
      caption={complete && !switchOn ? 'Switch OFF – no light.' : s.text}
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
              label="Switch"
              value={switchOn ? 'on' : 'off'}
              onChange={(v) => setSwitchOn(v === 'on')}
              options={[
                { value: 'on', label: 'Switch ON' },
                { value: 'off', label: 'Switch OFF' },
              ]}
            />
          )}
          <FlowLegend />
        </>
      }
    />
  );
}
