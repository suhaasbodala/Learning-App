import React, { useEffect, useState } from "react";
import PictureBoard, { BoardPicture } from "./PictureBoard";
import SPEECH_PICTURES from "./speechPictures";
import { QuizReward } from "./QuizFinish";
import { useLanguage } from "./appLanguage";
import { ActivityHeader, shuffle } from "./speechActivity";
import "./SpeechTherapy.css";
import "./Sequencing.css";
import "./ActionWords.css";
import "./SpeechActivities.css";

/* =========================================================
   COMPARISON  (Speech Therapy)

   Two pictures, A and B, and a question: "Who is taller?"
   The child taps A or B.
   Wrong -> try again, right -> the next question comes.
   There is no sound until the end (claps for all correct).
========================================================= */

const NEXT_DELAY = 1700; // ms after a right answer

const [HALVES] = SPEECH_PICTURES.compare.sections;

/* place – the picture number on "See all pictures", from 0
   cut   – where the line between the two pictures starts and ends
   first / second – [question, answer] when the first / second
                    picture is correct ("X" becomes A or B)      */
export const COMPARE = [
  { place: 0, cut: [373, 385], first: ["Who is taller?", "X is taller."], second: ["Who is shorter?", "X is shorter."] },
  { place: 1, cut: [419, 436], first: ["Who is older?", "X is older."], second: ["Who is younger?", "X is younger."] },
  { place: 2, cut: [437, 442], first: ["Who is carrying the bigger bag?", "X is carrying the bigger bag."], second: ["Who is carrying the smaller bag?", "X is carrying the smaller bag."] },
  { place: 3, cut: [433, 439], first: ["Whose box is bigger?", "X's box is bigger."], second: ["Whose box is smaller?", "X's box is smaller."] },
  { place: 4, cut: [468, 482], first: ["Whose doll is bigger?", "X's doll is bigger."], second: ["Whose doll is smaller?", "X's doll is smaller."] },
  { place: 5, cut: [515, 532], first: ["Who has more biscuits?", "X has more biscuits."], second: ["Who has fewer biscuits?", "X has fewer biscuits."] },
  { place: 6, cut: [417, 424], first: ["Which slide is bigger?", "Slide X is bigger."], second: ["Which slide is smaller?", "Slide X is smaller."] },
  { place: 7, cut: [454, 460], first: ["Who has the bigger ice cream?", "X has the bigger ice cream."], second: ["Who has the smaller ice cream?", "X has the smaller ice cream."] },
  { place: 8, cut: [454, 465], first: ["Who kicked the ball higher?", "X kicked the ball higher."], second: ["Who kicked the ball lower?", "X kicked the ball lower."] },
  { place: 9, cut: [416, 423], first: ["Whose dress is clean?", "X's dress is clean."], second: ["Whose dress is dirty?", "X's dress is dirty."] },
  { place: 10, cut: [455, 458], first: ["Which car is bigger?", "Car X is bigger."], second: ["Which car is smaller?", "Car X is smaller."] },
  { place: 11, cut: [454, 464], first: ["Whose kite is higher?", "X's kite is higher."], second: ["Whose kite is lower?", "X's kite is lower."] },
].filter(({ place }) => HALVES.items[place]);

const EDGE = 6; // a little space beside the line

export const halvesOf = ({ place, cut }) => {
  const item = { ...HALVES.items[place], questions: undefined, answer: undefined };
  const start = cut[1] + EDGE;
  return {
    first: { ...item, width: cut[0] - EDGE },
    second: { ...item, x: item.x + start, width: item.width - start },
  };
};

// every picture once; the sides and the question change.
// The next round asks the other question of every picture.
const newRound = (before = {}) =>
  shuffle(COMPARE).map((item) => {
    const old = before[item.place];
    const correct = old ? (old === "first" ? "second" : "first") : Math.random() < 0.5 ? "first" : "second";
    const sides = Math.random() < 0.5 ? ["first", "second"] : ["second", "first"];
    const halves = halvesOf(item);
    const letter = sides.indexOf(correct) === 0 ? "A" : "B";
    const [question, answer] = item[correct];
    return {
      place: item.place,
      correct,
      letter,
      question,
      answer, // X becomes the letter
      options: sides.map((side, i) => ({ letter: i === 0 ? "A" : "B", item: halves[side] })),
    };
  });

export default function ComparisonActivity({ onBack }) {
  const { say } = useLanguage(); // English or Tenglish
  const [round, setRound] = useState(() => newRound());
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(null); // the wrong letter
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const [showPictures, setShowPictures] = useState(false);

  const question = round[index];
  const finished = index >= round.length;

  // after a right answer the next question comes by itself
  useEffect(() => {
    if (!solved || showPictures) return undefined;
    const timer = setTimeout(() => {
      setIndex((value) => value + 1);
      setWrong(null);
      setSolved(false);
    }, NEXT_DELAY);
    return () => clearTimeout(timer);
  }, [solved, showPictures]);

  const choose = (letter) => {
    if (solved || letter === wrong) return;
    if (letter !== question.letter) {
      setWrong(letter);
      return;
    }
    setSolved(true);
    if (!wrong) setFirstTry((value) => value + 1);
  };

  const playAgain = () => {
    setRound(newRound(Object.fromEntries(round.map((item) => [item.place, item.correct]))));
    setIndex(0);
    setWrong(null);
    setSolved(false);
    setFirstTry(0);
    window.scrollTo(0, 0);
  };

  if (showPictures) {
    return <PictureBoard {...SPEECH_PICTURES.compare} onBack={() => setShowPictures(false)} />;
  }

  return (
    <div className="new-page st-page sq-page sa-page">
      <ActivityHeader
        title="Comparison"
        onBack={onBack}
        onPictures={() => setShowPictures(true)}
      />

      {finished ? (
        <section className="sq-panel sc-finish">
          <QuizReward correct={firstTry} wrong={round.length - firstTry} />
          <p className="sc-score">
            Correct on the first try: <b>{firstTry}</b> / {round.length}
          </p>
          <button type="button" className="sq-action sq-action-main" onClick={playAgain}>
            New questions ›
          </button>
        </section>
      ) : (
        <section className="sq-panel sc-panel">
          <div className="sc-top">
            <span className="sq-progress" aria-hidden="true">
              <span style={{ width: `${(index / round.length) * 100}%` }} />
            </span>
            <b className="sq-progress-text">
              {index + 1} / {round.length}
            </b>
          </div>

          <h2 className="sc-question" key={index}>
            {say(question.question)}
          </h2>

          <div className="sc-options" key={`options-${index}`}>
            {question.options.map(({ letter, item }) => {
              const isRight = solved && letter === question.letter;
              const isWrong = wrong === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  className={`sc-option ${isRight ? "sc-option-right" : ""} ${
                    isWrong ? "sc-option-wrong" : ""
                  }`}
                  style={{ "--sc-ratio": item.width / item.height }}
                  onClick={() => choose(letter)}
                  disabled={solved || isWrong}
                  aria-label={letter}
                >
                  <BoardPicture item={{ ...item, label: `Picture ${letter}` }} />
                  <span className="sc-letter">
                    {letter}
                    {isRight ? " ✓" : isWrong ? " ✕" : ""}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            className={`sc-feedback ${solved ? "sc-feedback-right" : wrong ? "sc-feedback-wrong" : ""}`}
            aria-live="polite"
          >
            {solved ? `Correct! ${say(question.answer).replace("X", question.letter)}` : wrong ? "Oops! Try again 🙂" : "Tap A or B"}
          </p>
        </section>
      )}
    </div>
  );
}