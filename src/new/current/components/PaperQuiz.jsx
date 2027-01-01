import React, { useEffect, useMemo, useRef, useState } from "react";
import { setLanguage, useLanguage } from "./appLanguage";
import { AnalogClock } from "./ClockLevel1";
import { Money, Picture, Text } from "./PaperSheet";
import { QuizReward } from "./QuizFinish";
import { emptyOf, isComplete, scoreOf, stepsOf } from "./paperQuizSteps";
import "./PaperQuiz.css";

/* =========================================================
   QUIZ  (Question Paper)

   The questions of a question paper, answered in the app.
   One question at a time, no time limit, and nothing is said
   about right or wrong before the end.
   At the end: QuizReward (stars, claps or a crying face), the
   marks, and every question with the answers.

   Props: title, sections, order (see QuestionPaper.jsx)
          onNew – a new quiz with the same topics
          onBack
   How a question is answered: paperQuizSteps.js
========================================================= */

const capital = (i) => String.fromCharCode(65 + i);
const marksText = (marks) => String(Math.round(marks * 100) / 100);

/* ---------- one choice: words, a picture, money or a step of a story ---------- */

function Choice({ choice, language }) {
  if (choice.text) return <span className="pq-text">{choice.text[language]}</span>;
  if (choice.money) return <Money items={choice.money} />;
  if (choice.sheet) {
    const { src, columns, rows, ratio } = choice.sheet;
    return (
      <svg className="pq-step" viewBox={`0 0 ${ratio * 100} 100`}>
        {/* the inner svg hides the pictures beside this one */}
        <svg width={ratio * 100} height="100" overflow="hidden">
          <image
            href={src}
            x={-(choice.step % columns) * ratio * 100}
            y={-Math.floor(choice.step / columns) * 100}
            width={columns * ratio * 100}
            height={rows * 100}
            preserveAspectRatio="none"
          />
        </svg>
      </svg>
    );
  }
  return (
    <span className="pq-pic">
      <Picture pic={choice.pic} />
    </span>
  );
}

const shapeOf = ({ choices }, language) => {
  if (!choices[0].text) return choices[0].sheet ? "pq-steps" : choices[0].money ? "pq-sets" : "pq-pictures";
  return choices.some(({ text }) => text[language].length > 22) ? "pq-long" : "pq-words";
};

/* ---------- the clock: move the hands ---------- */

function ClockTask({ value, onChange }) {
  const [hand, setHand] = useState("hour");
  const box = useRef(null);

  const move = (event) => {
    const { left, top, width, height } = box.current.getBoundingClientRect();
    const angle = (Math.atan2(event.clientX - left - width / 2, top + height / 2 - event.clientY) * 180) / Math.PI;
    const place = Math.round(((angle + 360) % 360) / 30) % 12;
    onChange({ ...value, [hand]: hand === "hour" ? place || 12 : place * 5 });
  };

  return (
    <div className="pq-clock">
      <div className="pq-hands" role="group" aria-label="Hands of the clock">
        {[
          ["hour", "Hour hand"],
          ["minute", "Minute hand"],
        ].map(([id, name]) => (
          <button key={id} type="button" className={`pq-tool ${hand === id ? "pq-on" : ""}`} aria-pressed={hand === id} onClick={() => setHand(id)}>
            {value[id] === null ? "" : "✓ "}
            {name}
          </button>
        ))}
      </div>
      <p className="pq-hint">Choose a hand. Then tap the clock or move your finger on it.</p>
      <div
        ref={box}
        className="pq-dial"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          move(event);
        }}
        onPointerMove={(event) => event.buttons > 0 && move(event)}
        onPointerUp={() => hand === "hour" && value.minute === null && setHand("minute")}
      >
        <AnalogClock hour={value.hour || 12} minute={value.minute || 0} />
      </div>
    </div>
  );
}

/* ---------- match: tap left, tap right ---------- */

function MatchTask({ task, value, language, onChange }) {
  const [chosen, setChosen] = useState(null);
  const left = chosen ?? value.indexOf(null); // the next one without a match

  const join = (place) => {
    onChange(value.map((old, i) => (i === left ? place : old === place ? null : old)));
    setChosen(null);
  };

  return (
    <>
      <p className="pq-hint">Tap one on the left. Then tap its match on the right.</p>
      <div className="pq-match">
        <div>
          {task.left.map((text, i) => (
            <button
              key={text}
              type="button"
              className={`pq-choice pq-pair-${value[i] === null ? "none" : i} ${i === left ? "pq-now" : ""}`}
              aria-pressed={i === left}
              onClick={() => setChosen(i)}
            >
              <b className="pq-badge">{i + 1}</b>
              <span className="pq-text">{text}</span>
            </button>
          ))}
        </div>
        <div>
          {task.choices.map((choice, place) => {
            const of = value.indexOf(place);
            return (
              <button key={place} type="button" className={`pq-choice pq-pair-${of < 0 ? "none" : of}`} onClick={() => join(place)}>
                <b className="pq-badge">{of < 0 ? "" : of + 1}</b>
                <Choice choice={choice} language={language} />
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

/* ---------- a number ---------- */

function NumberTask({ task, value, onChange }) {
  const write = (text) => onChange(text.replace(/\D/g, "").slice(0, 4));
  return (
    <div className="pq-number">
      <label>
        {task.before}
        {/* no keyboard of the tablet: the numbers are below */}
        <input type="text" inputMode="none" autoComplete="off" aria-label="Your answer" value={value} onChange={(event) => write(event.target.value)} />
      </label>
      <div className="pq-keys">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
          <button key={number} type="button" onClick={() => write(value + number)}>
            {number}
          </button>
        ))}
        <button type="button" className="pq-wide" onClick={() => write(`${value}0`)}>
          0
        </button>
        <button type="button" aria-label="Delete the last number" onClick={() => onChange(value.slice(0, -1))}>
          ⌫
        </button>
      </div>
    </div>
  );
}

/* ---------- the answer of every kind ---------- */

function Task({ task, value, language, onChange }) {
  if (task.kind === "clock") return <ClockTask value={value} onChange={onChange} />;
  if (task.kind === "match") return <MatchTask task={task} value={value} language={language} onChange={onChange} />;
  if (task.kind === "number") return <NumberTask task={task} value={value} onChange={onChange} />;

  const single = task.kind === "pick";
  const inOrder = task.kind === "order" || task.kind === "blanks";

  const tap = (place) => {
    if (single) onChange(place);
    else if (value.includes(place)) onChange(value.filter((old) => old !== place));
    else if (value.length < task.right.length) onChange([...value, place]);
  };

  let blank = -1;

  return (
    <>
      {task.kind === "blanks" && (
        <div className="pq-sequence">
          {task.sequence.map((part, i) => {
            if (part !== null) return <span key={i}>{part}</span>;
            blank += 1;
            const word = task.choices[value[blank]];
            return (
              <span key={i} className={word ? "pq-filled" : "pq-blank"}>
                {word ? word.text[language] : "?"}
              </span>
            );
          })}
        </div>
      )}
      {!single && (
        <p className="pq-hint">
          {task.kind === "order" && "Tap them in the correct order: 1, 2, 3 …"}
          {task.kind === "blanks" && "Tap the words for the empty places."}
          {task.kind === "many" && `Choose ${task.right.length}.`}{" "}
          <b>
            {value.length} of {task.right.length}
          </b>
          {value.length > 0 && (
            <button type="button" className="pq-tool" onClick={() => onChange([])}>
              ↺ Clear
            </button>
          )}
        </p>
      )}
      <div className={`pq-choices ${shapeOf(task, language)} pq-count-${task.choices.length}`}>
        {task.choices.map((choice, place) => {
          const on = single ? value === place : value.includes(place);
          return (
            <button key={place} type="button" className={`pq-choice ${on ? "pq-on" : ""}`} aria-pressed={on} onClick={() => tap(place)}>
              <b className="pq-badge">{inOrder ? (on ? value.indexOf(place) + 1 : "") : single ? capital(place) : on ? "✓" : ""}</b>
              <Choice choice={choice} language={language} />
            </button>
          );
        })}
      </div>
    </>
  );
}

/* ---------- the question ---------- */

function Question({ step, language }) {
  return (
    <>
      {step.pic && (
        <div className={`pq-picture pq-picture-${step.pic.kind}`}>
          <Picture pic={step.pic} />
        </div>
      )}
      {step.show?.type === "total" && (
        <div className="pq-picture pq-picture-money">
          <Money items={step.show.items} />
        </div>
      )}
      {step.p[language] && (
        <p className="pq-ask">
          <Text>{step.p[language]}</Text>
        </p>
      )}
    </>
  );
}

/* ---------- an answer in the result ---------- */

function Shown({ task, value, language }) {
  if (!isComplete(task, value)) return <em>Not answered</em>;
  if (task.kind === "number") return <b>{`${task.before}${value}`}</b>;
  if (task.kind === "clock") return <b>{`${value.hour}:${String(value.minute).padStart(2, "0")}`}</b>;

  const places = task.kind === "pick" ? [value] : value;
  const words = Boolean(task.choices[0].text);
  return (
    <span className={`pq-shown ${words ? "" : "pq-shown-pictures"}`}>
      {places.map((place, i) => (
        <span key={i}>
          {task.kind === "match" && `${task.left[i]} – `}
          {!words && <b>{task.kind === "pick" ? capital(place) : i + 1}</b>}
          <Choice choice={task.choices[place]} language={language} />
        </span>
      ))}
    </span>
  );
}

/* ---------- the page ---------- */

export default function PaperQuiz({ title, sections, order, onNew, onBack }) {
  const { language } = useLanguage();
  const steps = useMemo(() => stepsOf(sections, order), [sections, order]);
  const [answers, setAnswers] = useState(() => steps.map(({ task }) => emptyOf(task)));
  const [at, setAt] = useState(0);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [at, ended]);

  const step = steps[at];
  const done = steps.filter(({ task }, i) => isComplete(task, answers[i])).length;
  const isLast = at === steps.length - 1;

  const leave = () => {
    if (ended || !done || window.confirm("Leave the quiz? Your answers will not be kept.")) onBack();
  };

  const end = () => {
    const open = steps.length - done;
    if (!open || window.confirm(`${open} ${open === 1 ? "question is" : "questions are"} not answered. End the quiz?`)) setEnded(true);
  };

  const top = (
    <>
      <button type="button" className="top-back-button" onClick={leave}>
        ← BACK
      </button>
      <h1>{title}</h1>
      <div className="pq-languages" role="group" aria-label="Language of the questions">
        {[
          ["en", "English"],
          ["te", "Tenglish"],
        ].map(([id, name]) => (
          <button key={id} type="button" className={`pq-tool ${language === id ? "pq-on" : ""}`} aria-pressed={language === id} onClick={() => setLanguage(id)}>
            {name}
          </button>
        ))}
      </div>
    </>
  );

  /* ---------- the result ---------- */

  if (ended) {
    const scores = steps.map(({ task }, i) => scoreOf(task, answers[i]));
    const correct = scores.filter((score) => score === 1).length;
    const marks = steps.reduce((sum, item, i) => sum + item.marks * scores[i], 0);
    const all = steps.reduce((sum, item) => sum + item.marks, 0);

    return (
      <div className="new-page pq-page">
        {top}
        <section className="pq-box">
          <QuizReward correct={correct} wrong={steps.length - correct} />
          <p className="pq-marks">
            Marks: <b>{marksText(marks)}</b> / {marksText(all)}
          </p>
          <p className="pq-hint">
            {correct} correct · {steps.length - correct} not correct
          </p>
          <div className="pq-bottom">
            <button type="button" className="pq-tool" onClick={onBack}>
              Done
            </button>
            <button type="button" className="pq-go" onClick={onNew}>
              ↻ New quiz, same topics
            </button>
          </div>
        </section>

        {steps.map((item, i) => (
          <article key={i} className={`pq-box pq-result ${scores[i] === 1 ? "pq-right" : "pq-wrong"}`}>
            <div className="pq-result-top">
              <b>Question {i + 1}</b>
              <span>
                {scores[i] === 1 ? "✓ Correct" : scores[i] > 0 ? "Some are correct" : "✗ Not correct"} · {marksText(item.marks * scores[i])} / {marksText(item.marks)}
              </span>
            </div>
            <Question step={item} language={language} />
            <div className="pq-compare">
              <div>
                <small>Your answer</small>
                <Shown task={item.task} value={answers[i]} language={language} />
              </div>
              {scores[i] < 1 && (
                <div>
                  <small>Correct answer</small>
                  <Shown task={item.task} value={item.task.right} language={language} />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    );
  }

  /* ---------- one question ---------- */

  return (
    <div className="new-page pq-page">
      {top}
      <div className="pq-progress">
        <span>
          Question <b>{at + 1}</b> of {steps.length}
        </span>
        <i role="progressbar" aria-label="Answered questions" aria-valuemin="0" aria-valuemax={steps.length} aria-valuenow={done}>
          <i style={{ width: `${(done / steps.length) * 100}%` }} />
        </i>
        <button type="button" className="pq-tool" onClick={end}>
          End quiz
        </button>
      </div>

      <section className={`pq-box pq-question ${step.pic || step.show?.type === "total" ? "pq-two" : ""}`} key={at}>
        <div className="pq-left">
          <Question step={step} language={language} />
        </div>
        <div className="pq-answer">
          <Task
            task={step.task}
            value={answers[at]}
            language={language}
            onChange={(value) => setAnswers((old) => old.map((item, i) => (i === at ? value : item)))}
          />
        </div>
      </section>

      <div className="pq-bottom">
        <button type="button" className="pq-tool" disabled={at === 0} onClick={() => setAt(at - 1)}>
          ← Previous
        </button>
        {isLast ? (
          <button type="button" className="pq-go" disabled={!isComplete(step.task, answers[at])} onClick={end}>
            ✓ Finish
          </button>
        ) : (
          <button type="button" className="pq-go" disabled={!isComplete(step.task, answers[at])} onClick={() => setAt(at + 1)}>
            Next →
          </button>
        )}
      </div>
    </div>
  );
}