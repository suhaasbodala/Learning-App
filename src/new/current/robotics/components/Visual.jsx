import { CircuitScene, ParallelScene, SeriesScene } from '../animations/scenes.jsx';
import Illustration from '../illustrations/Illustration.jsx';
import Diagram from '../diagrams/Diagram.jsx';
import SmartImage from './SmartImage.jsx';

/**
 * Renders a picture described in data files, e.g.
 *   { kind: 'circuit', props: { led: 'reversed' } }
 *   { kind: 'series', props: { broken: true } }
 *   { kind: 'parallel', props: { path1: false } }
 *   { kind: 'diagram', name: 'series' }
 *   { kind: 'image', key: 'battery-aa' }       (from data/images.js)
 *   { kind: 'illustration', name: 'ledLegs' }
 * Quiz pictures default to "no flow arrows" so they don't give the answer away.
 */
export default function Visual({ spec, defaults = {} }) {
  if (!spec) return null;
  const props = { ...defaults, ...(spec.props || {}) };
  switch (spec.kind) {
    case 'circuit':
      return <CircuitScene {...props} />;
    case 'series':
      return <SeriesScene {...props} />;
    case 'parallel':
      return <ParallelScene {...props} />;
    case 'diagram':
      return <Diagram name={spec.name} {...props} />;
    case 'image':
      return <SmartImage imageKey={spec.key} hideTag={props.hideLabel} />;
    case 'illustration':
      return <Illustration name={spec.name} />;
    default:
      return null;
  }
}
