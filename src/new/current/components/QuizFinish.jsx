import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import "./QuizFinish.css";

/* =========================================================
   END OF A QUIZ – shared by every quiz in the app
   (not Robotics and not Miscellaneous)

   1. No new question in the last 10 seconds:
      examIsEnding(timeLeft) is true, and <ExamEnded /> is shown
      while the timer runs down to 0. Then the result comes.

   2. <QuizReward correct wrong /> at the top of every result:
        no mistakes        -> 5 stars, "Very good!" and claps
        1 to 5 mistakes    -> 3 stars
        more than 5        -> a crying face
      The analysis of the quiz comes below it.
========================================================= */

export const EXAM_END_SECONDS = 10;
export const FEW_MISTAKES = 5;

export const examIsEnding = (timeLeft) => timeLeft <= EXAM_END_SECONDS;

/* ---------- EXAM ENDED (last seconds of the timer) ---------- */

export function ExamEnded({ timeLeft }) {
  const seconds = Math.max(0, Math.ceil(timeLeft));

  return createPortal(
    <div className="qf-ended" role="status" aria-live="polite">
      <div className="qf-ended-card">
        <div className="qf-ended-icon" aria-hidden="true">
          📝
        </div>
        <h2>Exam ended!</h2>
        <p>Your result is coming…</p>
        <div className="qf-ended-timer" aria-label={`${seconds} seconds left`}>
          ⏰ 00:{String(seconds).padStart(2, "0")}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ---------- CLAPS: a real crowd clapping (public/sounds/claps.mp3) ---------- */

function playClaps() {
  let audio;
  try {
    audio = new Audio("/sounds/claps.mp3");
    audio.play().catch(() => {});
  } catch (error) {
    // the result is shown even when sound is not possible
  }

  return () => {
    if (audio) audio.pause();
  };
}

/* ---------- STARS, CLAPS OR A CRYING FACE ---------- */

function Stars({ count }) {
  return (
    <div className="qf-stars" role="img" aria-label={`${count} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((number) => (
        <span
          key={number}
          className={number <= count ? "qf-star qf-star-on" : "qf-star"}
          style={{ animationDelay: `${number * 0.18}s` }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export function QuizReward({ correct, wrong }) {
  const answered = correct + wrong > 0;
  const perfect = answered && wrong === 0;

  useEffect(() => {
    if (!perfect) return undefined;

    let stop = () => {};
    const timer = setTimeout(() => {
      stop = playClaps();
    }, 300);

    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [perfect]);

  if (!answered) {
    return (
      <div className="qf-reward" data-reward="none">
        <div className="qf-face">🙂</div>
        <h2 className="qf-title">No answers this time</h2>
        <p className="qf-text">Try the quiz again!</p>
      </div>
    );
  }

  if (perfect) {
    return (
      <div className="qf-reward qf-reward-perfect" data-reward="five">
        <Stars count={5} />
        <h2 className="qf-title">Very good!</h2>
        <div className="qf-claps" aria-hidden="true">
          <span>👏</span>
          <span>👏</span>
          <span>👏</span>
        </div>
        <p className="qf-text">All your answers are correct!</p>
      </div>
    );
  }

  const mistakes = `${wrong} ${wrong === 1 ? "mistake" : "mistakes"}`;

  if (wrong <= FEW_MISTAKES) {
    return (
      <div className="qf-reward qf-reward-good" data-reward="three">
        <Stars count={3} />
        <h2 className="qf-title">Good try!</h2>
        <p className="qf-text">{mistakes}. See your answers below.</p>
      </div>
    );
  }

  return (
    <div className="qf-reward qf-reward-sad" data-reward="sad">
      <div className="qf-cry" role="img" aria-label="Crying face">
        <span className="qf-cry-face">😢</span>
        <span className="qf-tear qf-tear-1">💧</span>
        <span className="qf-tear qf-tear-2">💧</span>
        <span className="qf-tear qf-tear-3">💧</span>
        <span className="qf-tear qf-tear-4">💧</span>
      </div>
      <h2 className="qf-title">Oh no! {mistakes}</h2>
      <p className="qf-text">Look at your answers below and try again.</p>
    </div>
  );
}

/* ---------- SIMPLE ANALYSIS (for quizzes that had none) ----------
   items: [{ question, selected, correct, isCorrect, note }]          */

export function QuizAnalysis({ items }) {
  if (!items.length) return null;

  return (
    <div className="qf-analysis">
      <h2>Question Analysis</h2>
      {items.map((item, index) => (
        <article
          key={index}
          className={item.isCorrect ? "qf-item qf-item-right" : "qf-item qf-item-wrong"}
        >
          <strong>
            Q{index + 1}. {item.question}
          </strong>
          <p>
            Your answer: <b>{item.selected || "Not answered"}</b>
          </p>
          {!item.isCorrect && (
            <p>
              Correct answer: <b>{item.correct}</b>
            </p>
          )}
          {item.note && <p className="qf-note">{item.note}</p>}
          <span className="qf-mark">{item.isCorrect ? "✓ Correct" : "✗ Incorrect"}</span>
        </article>
      ))}
    </div>
  );
}