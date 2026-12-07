import { useEffect, useState } from 'react';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';

/**
 * Wraps an animation with Play / Pause / Restart.
 * Restart remounts the inner animation, so all of its state resets.
 *   <Playback component={MyAnimation} />
 * The inner component receives { paused, playback } where `playback` is the
 * ready-made Play/Pause/Restart buttons to place in its control bar.
 */
export function Playback({ component: Component, ...rest }) {
  // Nothing moves until the child presses Start.
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [runId, setRunId] = useState(0);
  const playback = (
    <>
      <Button
        size="small"
        icon={playing ? 'pause' : 'play'}
        onClick={() => setPlaying((p) => !p)}
        aria-pressed={!playing}
      >
        {playing ? 'Pause' : 'Play'}
      </Button>
      <Button
        size="small"
        icon="restart"
        onClick={() => {
          setRunId((n) => n + 1);
          setPlaying(true);
        }}
      >
        Restart
      </Button>
    </>
  );
  return (
    <div className="robotics-anim-wrap">
      <Component key={runId} paused={!playing} playback={playback} {...rest} />
      {!started && (
        <div className="robotics-anim-start">
          <button
            type="button"
            className="robotics-btn robotics-anim-start__btn"
            onClick={() => {
              setStarted(true);
              setPlaying(true);
            }}
          >
            <Icon name="play" className="robotics-btn__icon" /> Start
          </button>
        </div>
      )}
    </div>
  );
}

/** Steps through `count` steps; auto-advances every `interval` ms unless paused. */
export function useStepper(count, paused, interval = 3200) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (paused || step >= count - 1) return undefined;
    const t = setTimeout(() => setStep((s) => Math.min(s + 1, count - 1)), interval);
    return () => clearTimeout(t);
  }, [step, paused, count, interval]);
  return [step, setStep];
}

/** Status pill: tone = good | bad | warn | idle */
export function Status({ tone = 'idle', children }) {
  const icon = { good: 'check', bad: 'x', warn: 'bolt', idle: 'idea' }[tone];
  return (
    <span className={`robotics-anim__status robotics-anim__status--${tone}`} role="status">
      <Icon name={icon} />
      {children}
    </span>
  );
}

/** Two-way or multi-way toggle buttons. options: [{ value, label }] */
export function Segmented({ value, onChange, options, label }) {
  return (
    <div className="robotics-segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <Button key={o.value} size="small" aria-pressed={value === o.value} onClick={() => onChange(o.value)} icon={o.icon}>
          {o.swatch && <span className="robotics-color-dot" style={{ background: o.swatch }} />}
          {o.label}
        </Button>
      ))}
    </div>
  );
}

/** Step indicator + previous / next step buttons. */
export function StepControls({ step, setStep, count, labels = [] }) {
  return (
    <div className="robotics-btn-row">
      <Button size="small" icon="back" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>
        Back
      </Button>
      <div className="robotics-steps" role="group" aria-label="Animation steps">
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            className={`robotics-step-dot${i < step ? ' robotics-step-dot--done' : ''}${i === step ? ' robotics-step-dot--current' : ''}`}
            onClick={() => setStep(i)}
            aria-label={`Go to step ${i + 1}`}
            title={labels[i]}
            aria-current={i === step ? 'step' : undefined}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <Button size="small" iconAfter="next" onClick={() => setStep(Math.min(count - 1, step + 1))} disabled={step === count - 1}>
        Next
      </Button>
    </div>
  );
}

/** Legend explaining the moving dots / arrows. */
export function FlowLegend({ water = false }) {
  return (
    <div className="robotics-legend">
      <span className="robotics-legend__item">
        <span className="robotics-legend__swatch" style={{ background: '#f59e0b' }} /> Current
      </span>
      {water && (
        <span className="robotics-legend__item">
          <span className="robotics-legend__swatch" style={{ background: '#38bdf8' }} /> Water
        </span>
      )}
    </div>
  );
}

/**
 * Layout for every animation.
 * panels: [{ title, content }]  caption: text  status: node  controls: node
 */
export function AnimationLayout({ panels, caption, status, controls, footer }) {
  return (
    <div className="robotics-anim">
      <div className={`robotics-anim__stage${panels.length > 1 ? ' robotics-anim__stage--split' : ''}`}>
        {panels.map((p, i) => (
          <div className="robotics-anim__panel" key={p.title || `panel-${i}`}>
            {p.title && <p className="robotics-anim__panel-title">{p.title}</p>}
            {p.content}
          </div>
        ))}
      </div>
      <div className="robotics-anim__bar">
        {caption && (
          <p className="robotics-anim__caption" aria-live="polite">
            {caption}
          </p>
        )}
        {status}
        {controls && <div className="robotics-btn-row">{controls}</div>}
        {footer}
      </div>
    </div>
  );
}
