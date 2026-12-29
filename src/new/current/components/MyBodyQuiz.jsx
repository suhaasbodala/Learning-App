import React, { useState } from "react";
import bodyPicture from "../../../assets/action-words/my-body.jpg";
import partsPicture from "../../../assets/action-words/my-body-parts.jpg";
import { QuizAnalysis, QuizReward } from "./QuizFinish";
import { useLanguage } from "./appLanguage";
import {
  BODY_HEIGHT,
  BODY_WIDTH,
  FACE_HEIGHT,
  PARTS,
  PICTURES,
  PICTURE_HEIGHT,
  PICTURE_WIDTH,
} from "./myBodyData";
import "./MyBody.css";

/* =========================================================
   MY BODY – QUIZ  (EVS → My Body)

   Level 1  a picture of one body part  -> choose its name
   Level 2  an arrow on the body        -> choose the name
   Level 3  the name of a body part     -> touch it on the body

   The questions follow the English / Tenglish button of the
   Home page; the names of the body parts are always in English.
   No sounds during the quiz; the result comes at
   the end.
========================================================= */

const QUESTIONS = 10; // Level 2 and Level 3 (Level 1 has 8 pictures)

const shuffle = (list) => {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
};

const partOf = (id) => PARTS.find((part) => part.id === id);

const withOptions = (part) => ({
  part,
  options: shuffle([
    part,
    ...shuffle(
      PARTS.filter((other) => other !== part && !part.near.includes(other.id) && !other.near.includes(part.id))
    ).slice(0, 3),
  ]),
});

const makeQuestions = (level) => {
  if (level === 1) return shuffle(PICTURES.map(partOf)).map(withOptions);
  if (level === 2) return shuffle(PARTS.filter((part) => part.at)).slice(0, QUESTIONS).map(withOptions);
  return shuffle(PARTS).slice(0, QUESTIONS).map((part) => ({ part }));
};

// Level 3: is the touched place inside the part?
const isOn = (part, [x, y]) =>
  part.touch.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);

const size = (part) => part.touch[0][2] * part.touch[0][3];

// the smallest part at this place ("nose", not "head")
const partAt = (place) =>
  PARTS.filter((part) => isOn(part, place)).sort((a, b) => size(a) - size(b))[0];

const TEXT = {
  te: {
    1: () => "Idi em body part?",
    2: () => "Arrow daggara em body part undi?",
    3: (name) => `${name} ekkada undi? Touch cheyyi.`,
    3.5: (name) => `${name} ekkada unnayi? Touch cheyyi.`,
  },
  en: {
    1: () => "What is this body part?",
    2: () => "Which body part is the arrow showing?",
    3: (name) => `Where is the ${name.toLowerCase()}? Touch it.`,
    3.5: (name) => `Where are the ${name.toLowerCase()}? Touch them.`,
  },
};

const ARE_MANY = ["fingers", "toes"];

/* ---------- PICTURES ---------- */

export function PartPicture({ id }) {
  const place = PICTURES.indexOf(id);
  return (
    <svg className="mb-part" viewBox={`0 0 ${PICTURE_WIDTH} ${PICTURE_HEIGHT}`} role="img" aria-label="Picture">
      {/* the inner svg hides the pictures beside this one */}
      <svg width={PICTURE_WIDTH} height={PICTURE_HEIGHT} overflow="hidden">
        <image
          href={partsPicture}
          x={-(place % 4) * PICTURE_WIDTH}
          y={-Math.floor(place / 4) * PICTURE_HEIGHT}
          width={PICTURE_WIDTH * 4}
          height={PICTURE_HEIGHT * 2}
        />
      </svg>
    </svg>
  );
}

export function Body({ part, arrow, mark, onTouch }) {
  const height = part.face ? FACE_HEIGHT : BODY_HEIGHT;
  const unit = part.face ? 1 : 1.6; // the arrow looks the same size in both views

  const touch = (event) => {
    const place = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      event.currentTarget.getScreenCTM().inverse()
    );
    onTouch([place.x, place.y]);
  };

  let head = null;
  if (arrow) {
    const [x, y] = part.at;
    const turn = (Math.atan2(y - part.from[1], x - part.from[0]) * 180) / Math.PI;
    const length = Math.hypot(x - part.from[0], y - part.from[1]);
    head = (
      <g transform={`translate(${x} ${y}) rotate(${turn})`} className="mb-arrow">
        <path
          d={`M0 0 L${-20 * unit} ${-11 * unit} L${-20 * unit} ${-4 * unit} L${-length} ${-4 * unit} L${-length} ${4 * unit} L${-20 * unit} ${4 * unit} L${-20 * unit} ${11 * unit} Z`}
          strokeWidth={2.5 * unit}
        />
      </g>
    );
  }

  return (
    <svg
      className={`mb-body ${part.face ? "mb-body-face" : ""} ${onTouch ? "mb-body-touch" : ""}`}
      viewBox={`0 0 ${BODY_WIDTH} ${height}`}
      style={{ aspectRatio: `${BODY_WIDTH} / ${height}` }}
      role="img"
      aria-label="Body"
      onClick={onTouch ? touch : undefined}
    >
      <svg width={BODY_WIDTH} height={height} overflow="hidden">
        <image href={bodyPicture} width={BODY_WIDTH} height={BODY_HEIGHT} />
      </svg>
      {head}
      {mark && (
        <g className="mb-mark">
          <circle cx={mark[0]} cy={mark[1]} r={13 * unit} strokeWidth={4 * unit} />
          <circle cx={mark[0]} cy={mark[1]} r={3.5 * unit} className="mb-mark-dot" />
        </g>
      )}
    </svg>
  );
}

/* ---------- QUIZ ---------- */

export default function MyBodyQuiz({ level, onBack }) {
  const { language } = useLanguage();
  const [questions, setQuestions] = useState(() => makeQuestions(level.id));
  const [number, setNumber] = useState(0);
  const [answers, setAnswers] = useState({}); // question number -> part id, or the touched place

  const words = level.id === 1 ? "many" : "one";
  const name = (part) => part[words];
  const finished = number >= questions.length;

  const questionText = (part) => {
    const kind = level.id === 3 && ARE_MANY.includes(part.id) ? 3.5 : level.id;
    return TEXT[language][kind](name(part));
  };

  const answer = (value) => setAnswers({ ...answers, [number]: value });

  const again = () => {
    setQuestions(makeQuestions(level.id));
    setAnswers({});
    setNumber(0);
  };

  const header = (
    <>
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>
      <h1>My Body – {level.name}</h1>
    </>
  );

  if (finished) {
    const items = questions.map(({ part }, i) => {
      const given = answers[i];
      const isCorrect = level.id === 3 ? isOn(part, given) : given === part.id;
      const chosen = level.id === 3 ? partAt(given) : partOf(given);
      return {
        question: (
          <span className="mb-review">
            {questionText(part)}
            {level.id === 1 ? (
              <PartPicture id={part.id} />
            ) : (
              <Body part={part} arrow={level.id === 2} mark={level.id === 3 ? given : null} />
            )}
          </span>
        ),
        selected: isCorrect ? name(part) : chosen ? name(chosen) : "Another place",
        correct: name(part),
        isCorrect,
      };
    });
    const correct = items.filter((item) => item.isCorrect).length;

    return (
      <div className="new-page mb-page">
        {header}
        <div className="mb-result">
          <QuizReward correct={correct} wrong={items.length - correct} />
          <p className="mb-score">
            Score: {correct} / {items.length}
          </p>
          <div className="mb-actions">
            <button type="button" className="mb-next" onClick={again}>
              Play again
            </button>
          </div>
          <QuizAnalysis items={items} />
        </div>
      </div>
    );
  }

  const { part, options } = questions[number];
  const given = answers[number];

  return (
    <div className="new-page mb-page">
      {header}

      <section className={`mb-quiz mb-quiz-${level.id}`}>
        <div className="mb-progress">
          <span>
            Question {number + 1} of {questions.length}
          </span>
          <i>
            <b style={{ width: `${((number + 1) / questions.length) * 100}%` }} />
          </i>
        </div>

        <div className="mb-picture">
          {level.id === 1 ? (
            <PartPicture id={part.id} />
          ) : (
            <Body
              part={part}
              arrow={level.id === 2}
              mark={level.id === 3 ? given : null}
              onTouch={level.id === 3 ? answer : null}
            />
          )}
        </div>

        <div className="mb-side">
          <h2>{questionText(part)}</h2>

          {options && (
            <div className="mb-options">
              {options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`mb-option ${given === option.id ? "mb-option-chosen" : ""}`}
                  aria-pressed={given === option.id}
                  onClick={() => answer(option.id)}
                >
                  {name(option)}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className="mb-next"
            disabled={given === undefined}
            onClick={() => setNumber(number + 1)}
          >
            {number + 1 === questions.length ? "Finish" : "Next →"}
          </button>
        </div>
      </section>
    </div>
  );
}