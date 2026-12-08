import { useState } from 'react';
import { useRobotics } from '../context/RoboticsContext.jsx';
import Icon from './Icon.jsx';
import Visual from './Visual.jsx';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function normalize(q) {
  if (q.type === 'truefalse') return { ...q, options: [{ label: 'True' }, { label: 'False' }], answer: q.answer ? 0 : 1 };
  return { ...q, options: q.options.map((o) => (typeof o === 'string' ? { label: o } : o)) };
}

function Stars({ score, total }) {
  const pct = total ? score / total : 0;
  const count = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
  return (
    <div className="robotics-stars" role="img" aria-label={`${count} out of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <Icon key={i} name="star" className={i < count ? 'robotics-star--on' : 'robotics-star--off'} />
      ))}
    </div>
  );
}

/**
 * Reusable quiz: picture or text answers, green/red feedback,
 * Previous / Next, progress bar, score with stars and Retry.
 */
export default function Quiz({ quiz }) {
  const { saveQuizResult, tone, say } = useRobotics();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  if (!quiz) return <p>Quiz coming soon.</p>;
  const questions = quiz.questions.map(normalize);
  const total = questions.length;
  const q = questions[index];
  const chosen = answers[index];
  const answered = chosen !== undefined;
  const score = questions.reduce((n, qq, i) => n + (answers[i] === qq.answer ? 1 : 0), 0);
  const answeredCount = Object.keys(answers).length;
  const pictureDefaults = { showFlow: false, preview: !q.livePictures, hideLabel: true };

  const choose = (i) => {
    if (answered) return;
    setAnswers((a) => ({ ...a, [index]: i }));
    const ok = i === q.answer;
    tone(ok ? 'good' : 'bad');
    say(ok ? 'Correct!' : 'Wrong');
  };

  const finish = () => {
    setFinished(true);
    saveQuizResult(quiz.id, score, total);
    say(score === total ? 'Super! All correct!' : `You got ${score} out of ${total}.`);
  };

  if (finished) {
    const pct = score / total;
    return (
      <div className="robotics-quiz">
        <div className="robotics-quiz__result">
          <Stars score={score} total={total} />
          <p className="robotics-quiz__score">
            {score} / {total}
          </p>
          <p className="robotics-quiz__message">
            {pct === 1 ? '🎉 Super! All correct!' : pct >= 0.6 ? '👏 Well done!' : '🙂 Play again!'}
          </p>
          <button
            type="button"
            className="robotics-btn"
            onClick={() => {
              setAnswers({});
              setIndex(0);
              setFinished(false);
            }}
          >
            <Icon name="restart" className="robotics-btn__icon" /> Retry Quiz
          </button>
        </div>
      </div>
    );
  }

  const visualOptions = q.options.some((o) => o.visual);
  const correct = answered && chosen === q.answer;

  return (
    <div className="robotics-quiz">
      <div className="robotics-quiz__top">
        <span>
          Question {index + 1} of {total}
        </span>
        <span className="robotics-quiz__score-pill">⭐ {score}</span>
      </div>
      <div className="robotics-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answeredCount} aria-label="Quiz progress">
        <div className="robotics-progress__bar" style={{ width: `${(answeredCount / total) * 100}%` }} />
      </div>

      <p className="robotics-quiz__question" id={`${quiz.id}-q`}>
        {q.question}
      </p>

      {q.visual && (
        <div className="robotics-quiz__visual">
          <Visual spec={q.visual} defaults={pictureDefaults} />
        </div>
      )}

      <div className={`robotics-quiz__options${visualOptions ? ' robotics-quiz__options--visual' : ''}`} role="group" aria-labelledby={`${quiz.id}-q`}>
        {q.options.map((o, i) => {
          let state = '';
          if (answered) {
            if (i === q.answer) state = ' robotics-option--correct';
            else if (i === chosen) state = ' robotics-option--wrong';
            else state = ' robotics-option--dim';
          }
          const label = o.label || `Picture ${LETTERS[i]}`;
          return (
            <button
              key={`${index}-${i}`}
              type="button"
              className={`robotics-option${visualOptions ? ' robotics-option--visual' : ''}${state}`}
              onClick={() => choose(i)}
              disabled={answered}
              aria-label={`${LETTERS[i]}: ${label}${answered && i === q.answer ? ' (correct)' : ''}`}
            >
              {o.visual && (
                <span className="robotics-option__visual">
                  <Visual spec={o.visual} defaults={pictureDefaults} />
                </span>
              )}
              <span className="robotics-option__letter">{LETTERS[i]}</span>
              {o.label && <span>{o.label}</span>}
              {answered && i === q.answer && <Icon name="check" className="robotics-option__mark" />}
              {answered && i === chosen && i !== q.answer && <Icon name="x" className="robotics-option__mark" />}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {answered && (
          <div className={`robotics-feedback ${correct ? 'robotics-feedback--good' : 'robotics-feedback--bad'}`}>
            <Icon name={correct ? 'check' : 'x'} />
            <span>
              <span className="robotics-feedback__title">{correct ? 'Correct! ' : `Wrong! Answer: ${LETTERS[q.answer]}. `}</span>
              {q.explain}
            </span>
          </div>
        )}
      </div>

      <div className="robotics-quiz__nav">
        <button type="button" className="robotics-btn" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          ← Previous
        </button>
        {index < total - 1 ? (
          <button type="button" className="robotics-btn" onClick={() => setIndex(index + 1)} disabled={!answered}>
            Next →
          </button>
        ) : (
          <button type="button" className="robotics-btn robotics-btn--green" onClick={finish} disabled={answeredCount < total}>
            See my score ⭐
          </button>
        )}
      </div>
    </div>
  );
}
