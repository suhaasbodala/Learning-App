import { useState } from 'react';
import { useRobotics } from '../context/RoboticsContext.jsx';
import Icon from './Icon.jsx';

function Group({ title, open, onToggle, children, id }) {
  return (
    <div className="robotics-group">
      <button type="button" className="robotics-group__head" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        {title}
        <span className="robotics-group__toggle" aria-hidden="true">
          {open ? '▲' : '▼'}
        </span>
      </button>
      {open && (
        <ul className="robotics-group__list" id={id}>
          {children}
        </ul>
      )}
    </div>
  );
}

// Left sidebar: "Topics" and "Exercises", like the EVS "Categories" sidebar.
export default function Sidebar({ level, topics, currentId, onSelect }) {
  const { progress, clearProgress } = useRobotics();
  const hasTicks = Object.values(progress).some((p) => p?.done);
  const inExercise = level.exercises.some((e) => e.id === currentId);
  const [topicsOpen, setTopicsOpen] = useState(true);
  const [exOpen, setExOpen] = useState(inExercise);

  const item = (id, label, number, done) => (
    <li key={id}>
      <button type="button" className="robotics-item" aria-current={id === currentId ? 'page' : undefined} onClick={() => onSelect(id)}>
        <span>{number}.</span>
        <span>{label}</span>
        {done && <Icon name="check" className="robotics-item__done" title="Quiz done" />}
      </button>
    </li>
  );

  return (
    <aside className="robotics-sidebar" aria-label={`${level.title} menu`}>
      <Group title="Topics" open={topicsOpen} onToggle={() => setTopicsOpen((o) => !o)} id={`${level.id}-topics`}>
        {topics.map((t, i) => item(t.id, t.title, i + 1, progress[t.quizId]?.done))}
      </Group>
      {level.exercises.length > 0 && (
        <Group title="Exercises" open={exOpen || inExercise} onToggle={() => setExOpen((o) => !o)} id={`${level.id}-exercises`}>
          {level.exercises.map((e, i) => item(e.id, e.title, i + 1, progress[e.quizId]?.done))}
        </Group>
      )}
      {hasTicks && (
        <button type="button" className="robotics-clear-ticks" onClick={clearProgress}>
          ↺ Clear ticks
        </button>
      )}
    </aside>
  );
}
