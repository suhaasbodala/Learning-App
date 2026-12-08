import { useState } from 'react';
import { AnimationLayout, FlowLegend, Segmented, StepControls, useStepper } from './AnimationFrame.jsx';
import { CircuitScene } from './scenes.jsx';
import { LED_COLORS } from '../illustrations/parts.jsx';

const STEPS = [
  { text: '1. Battery: + side and − side.', visible: ['battery'] },
  { text: '2. LED: long leg is +, short leg is −.', visible: ['battery', 'led'] },
  { text: '3. Battery + → resistor → long leg.', visible: ['battery', 'led', 'resistor', 'wire1'] },
  { text: '4. Short leg → battery −.', visible: ['battery', 'led', 'resistor', 'wire1', 'wire2'] },
  { text: '5. Current flows…', flowOnly: true },
  { text: '6. The LED glows!' },
  { text: '7. LED turned around – no light.', reversed: true },
];

export default function LedAnimation({ paused, playback }) {
  const [step, setStep] = useStepper(STEPS.length, paused, 3400);
  const [color, setColor] = useState('red');
  const s = STEPS[step];


  return (
    <AnimationLayout
      panels={[
        {
          title: '',
          content: (
            <CircuitScene
              visible={s.visible}
              led={s.reversed ? 'reversed' : 'normal'}
              flowOnly={s.flowOnly}
              ledColor={color}
              paused={paused}
              showFaults
            />
          ),
        },
      ]}
      caption={s.text}
      controls={
        <>
          <StepControls step={step} setStep={setStep} count={STEPS.length} labels={STEPS.map((x) => x.text)} />
          {playback}
        </>
      }
      footer={
        <>
          <Segmented
            label="LED colour"
            value={color}
            onChange={setColor}
            options={Object.keys(LED_COLORS).map((c) => ({ value: c, label: c[0].toUpperCase() + c.slice(1), swatch: LED_COLORS[c] }))}
          />
          <FlowLegend />
        </>
      }
    />
  );
}
