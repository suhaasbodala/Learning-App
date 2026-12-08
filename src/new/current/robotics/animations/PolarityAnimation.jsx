import { AnimationLayout, FlowLegend, Segmented, Status } from './AnimationFrame.jsx';
import useAutoCycle from './useAutoCycle.js';
import { CircuitScene } from './scenes.jsx';

const MODES = ['correct', 'battery', 'led'];

const TEXT = {
  correct: 'Right way: battery + goes to the LED’s long leg. It glows!',
  battery: 'Battery flipped – no light.',
  led: 'LED flipped – no light.',
};

export default function PolarityAnimation({ paused, playback }) {
  const [mode, choose] = useAutoCycle(MODES, paused, 4000);

  return (
    <AnimationLayout
      panels={[
        {
          title: '',
          content: (
            <CircuitScene
              battery={mode === 'battery' ? 'reversed' : 'normal'}
              led={mode === 'led' ? 'reversed' : 'normal'}
              paused={paused}
              showFaults
            />
          ),
        },
      ]}
      status={mode === 'correct' ? <Status tone="good">{TEXT[mode]}</Status> : <Status tone="bad">{TEXT[mode]}</Status>}
      controls={
        <>
          <Segmented
            label="Choose a connection"
            value={mode}
            onChange={choose}
            options={[
              { value: 'correct', label: 'Correct way' },
              { value: 'battery', label: 'Battery flipped' },
              { value: 'led', label: 'LED flipped' },
            ]}
          />
          {playback}
        </>
      }
      footer={<FlowLegend />}
    />
  );
}
