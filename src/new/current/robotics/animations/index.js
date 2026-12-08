// Registry of animations that topic pages can use by key (see data/topics).
import BatteryTankAnimation from './BatteryTankAnimation.jsx';
import PolarityAnimation from './PolarityAnimation.jsx';
import WireFlowAnimation from './WireFlowAnimation.jsx';
import LedAnimation from './LedAnimation.jsx';
import ResistorAnimation from './ResistorAnimation.jsx';
import SwitchAnimation from './SwitchAnimation.jsx';
import SimpleLedBuildAnimation from './SimpleLedBuildAnimation.jsx';
import SeriesAnimation from './SeriesAnimation.jsx';
import ParallelAnimation from './ParallelAnimation.jsx';

export const animations = {
  'battery-tank': BatteryTankAnimation,
  polarity: PolarityAnimation,
  'wire-flow': WireFlowAnimation,
  led: LedAnimation,
  resistor: ResistorAnimation,
  switch: SwitchAnimation,
  'simple-led-build': SimpleLedBuildAnimation,
  series: SeriesAnimation,
  parallel: ParallelAnimation,
};
