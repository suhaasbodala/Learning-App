import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import PictureBoard, { BoardPicture } from "./PictureBoard";
import SPEECH_PICTURES from "./speechPictures";
import {
  ActivityHeader,
  ActivityResult,
  dragHandlers,
  isInside,
  shuffle,
  useSounds,
} from "./speechActivity";
import "./SpeechTherapy.css";
import "./Sequencing.css";
import "./ActionWords.css";
import "./SpeechActivities.css";

/* =========================================================
   OPPOSITES  (Speech Therapy) – match the following

   Draw a line from one side to its opposite (or tap one, then
   tap the opposite).
   Level 1 – pictures with words
   Level 2 – only pictures: the child looks and thinks; the
             words are shown when all are correct
   The sound is played only when everything is matched.
========================================================= */

const IN_ONE_ROUND = { 1: 5, 2: 4 }; // Level 2 has fewer, bigger pictures

const LEVEL_KEY = "opposites-level";

const savedLevel = () => {
  try {
    return window.localStorage.getItem(LEVEL_KEY) === "2" ? 2 : 1;
  } catch (error) {
    return 1;
  }
};

// every two pictures are one pair
const PAIRS = SPEECH_PICTURES.opposites.sections
  .flatMap((section) => section.items)
  .reduce((pairs, item, i, all) => (i % 2 ? pairs : [...pairs, [item, all[i + 1]]]), []);

// words or pictures that could be mixed up do not come in the same round
const SIMILAR = [
  ["Small", "Short"],
  ["Full", "More", "Many"],
  ["Closed", "Close"],
];

const canBeTogether = (pair, others) => {
  const words = pair.map((item) => item.label);
  return others.every((other) =>
    other.every(
      ({ label }) =>
        !words.includes(label) &&
        !SIMILAR.some((group) => group.includes(label) && words.some((word) => group.includes(word)))
    )
  );
};

// takes the next pairs from the deck; a new deck starts when it is empty
const newRound = (deck, count) => {
  const picked = [];
  let rest = [...deck];
  while (picked.length < count) {
    const index = rest.findIndex((pair) => canBeTogether(pair, picked));
    if (index < 0) rest = [...rest, ...shuffle(PAIRS)];
    else picked.push(...rest.splice(index, 1));
  }

  const pairs = picked.map((pair, id) => {
    const [first, second] = Math.random() < 0.5 ? pair : [pair[1], pair[0]];
    return { id, first, second };
  });
  let answers = shuffle(pairs);
  while (answers.every((pair, i) => pair.id === i)) answers = shuffle(pairs);
  return { pairs, answers, deck: rest };
};

const COLOURS = ["#5b3fc4", "#e07b00", "#0b8fb3", "#c2378f", "#7a5a2e"];

function MatchCard({ item, side, state, colour, mark, showWord, locked, cardRef, onTap, onMove, onDrop }) {
  const drag = useRef(null);
  return (
    <button
      type="button"
      ref={cardRef}
      className={`sa-word sa-word-${side} ${state} ${mark ? `sa-word-${mark}` : ""}`}
      style={colour ? { "--sa-colour": colour } : undefined}
      disabled={locked}
      {...dragHandlers(drag, { onTap, onMove, onDrop })}
    >
      <span className="sa-word-picture">
        <BoardPicture item={showWord ? item : { ...item, label: "Picture" }} />
      </span>
      {showWord && <strong>{item.label}</strong>}
      <span className="sa-dot" aria-hidden="true" />
    </button>
  );
}

export default function OppositesMatch({ onBack }) {
  const [level, setLevel] = useState(savedLevel);
  const [round, setRound] = useState(() => newRound(shuffle(PAIRS), IN_ONE_ROUND[level]));
  const [matches, setMatches] = useState({}); // left id -> right id
  const [selected, setSelected] = useState(null); // { side, id }
  const [pull, setPull] = useState(null); // the line under the finger
  const [checked, setChecked] = useState(false);
  const [showPictures, setShowPictures] = useState(false);
  const [dots, setDots] = useState({});
  const board = useRef(null);
  const cards = useRef({});
  const { play, stop } = useSounds();

  const { pairs, answers } = round;
  const right = pairs.filter(({ id }) => matches[id] === id).length;

  // where the lines start and end
  const measure = useCallback(() => {
    if (!board.current) return;
    const origin = board.current.getBoundingClientRect();
    const next = {};
    Object.entries(cards.current).forEach(([key, element]) => {
      if (!element) return;
      const box = element.getBoundingClientRect();
      next[key] = {
        x: (key.startsWith("left") ? box.right : box.left) - origin.left,
        y: box.top + box.height / 2 - origin.top,
      };
    });
    setDots(next);
  }, []);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    let observer;
    if (window.ResizeObserver && board.current) {
      observer = new ResizeObserver(measure);
      observer.observe(board.current);
    }
    return () => {
      window.removeEventListener("resize", measure);
      if (observer) observer.disconnect();
    };
  }, [measure, round, showPictures]);

  const connect = (leftId, rightId) => {
    // one line for every picture: an old line to the same one goes away
    const next = Object.fromEntries(
      Object.entries(matches).filter(([, value]) => value !== rightId)
    );
    next[leftId] = rightId;
    setMatches(next);
    setSelected(null);

    // the sound comes only when every picture is matched
    if (Object.keys(next).length < pairs.length) return;
    setChecked(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    play(pairs.every(({ id }) => next[id] === id) ? ["very-good", "claps"] : ["try-again"]);
  };

  const connectSides = (from, to) =>
    from.side === "left" ? connect(from.id, to.id) : connect(to.id, from.id);

  const tap = (side, id) => {
    if (selected && selected.side !== side) connectSides(selected, { side, id });
    else if (selected && selected.id === id) setSelected(null);
    else setSelected({ side, id });
  };

  const drop = (side, id, x, y) => {
    const other = side === "left" ? "right" : "left";
    const target = pairs.find((pair) => isInside(cards.current[`${other}-${pair.id}`], x, y));
    if (target) connectSides({ side, id }, { side: other, id: target.id });
  };

  const move = (side, id, now) => {
    if (!now) {
      setPull(null);
      return;
    }
    const origin = board.current.getBoundingClientRect();
    setSelected(null);
    setPull({ from: `${side}-${id}`, x: now.x - origin.left, y: now.y - origin.top });
  };

  // the correct lines stay
  const fix = () => {
    stop();
    setMatches(Object.fromEntries(pairs.filter(({ id }) => matches[id] === id).map(({ id }) => [id, id])));
    setChecked(false);
  };

  const nextRound = (forLevel) => {
    stop();
    setRound(newRound(round.deck, IN_ONE_ROUND[forLevel]));
    setMatches({});
    setSelected(null);
    setChecked(false);
  };

  const changeLevel = (value) => {
    if (value === level) return;
    setLevel(value);
    nextRound(value);
    try {
      window.localStorage.setItem(LEVEL_KEY, String(value));
    } catch (error) {
      // remembering is optional
    }
  };

  if (showPictures) {
    return <PictureBoard {...SPEECH_PICTURES.opposites} onBack={() => setShowPictures(false)} />;
  }

  const colourOf = (leftId) => COLOURS[leftId % COLOURS.length];

  const card = (side, pair) => {
    const leftId =
      side === "left"
        ? pair.id
        : Number(Object.keys(matches).find((key) => matches[key] === pair.id) ?? -1);
    const matched = leftId in matches;
    const active = selected && selected.side === side && selected.id === pair.id;
    return (
      <MatchCard
        key={`${side}-${pair.id}`}
        item={side === "left" ? pair.first : pair.second}
        side={side}
        state={`${matched ? "sa-word-matched" : ""} ${active ? "sa-word-selected" : ""}`}
        colour={matched ? colourOf(leftId) : ""}
        mark={checked ? (matches[leftId] === leftId ? "good" : "bad") : ""}
        showWord={level === 1 || (checked && right === pairs.length)}
        locked={checked}
        cardRef={(element) => {
          cards.current[`${side}-${pair.id}`] = element;
        }}
        onTap={() => tap(side, pair.id)}
        onMove={(now) => move(side, pair.id, now)}
        onDrop={(x, y) => drop(side, pair.id, x, y)}
      />
    );
  };

  return (
    <div className="new-page st-page sq-page sa-page">
      <ActivityHeader
        title="Match the Opposites"
        onBack={onBack}
        onPictures={() => {
          stop();
          setShowPictures(true);
        }}
      >
        <div className="sq-language" role="group" aria-label="Level">
          {[1, 2].map((value) => (
            <button
              key={value}
              type="button"
              className={level === value ? "sq-language-on" : ""}
              onClick={() => changeLevel(value)}
              aria-pressed={level === value}
            >
              Level {value}
            </button>
          ))}
        </div>
      </ActivityHeader>

      <div
        className={`sa-match ${level === 1 ? "sa-match-words" : ""} ${checked ? "sa-match-checked" : ""}`}
      >
        {checked && (
          <ActivityResult
            right={right}
            total={pairs.length}
            onFix={fix}
            onNext={() => nextRound(level)}
            nextLabel={level === 1 ? "New words ›" : "New pictures ›"}
          />
        )}
        <section className="sq-panel">
          {!checked && (
            <p className="sa-help">
              {selected
                ? "Now tap its opposite"
                : level === 1
                  ? "Draw a line from each word to its opposite"
                  : "Look at each picture and draw a line to its opposite"}
              <b>
                {Object.keys(matches).length} / {pairs.length}
              </b>
            </p>
          )}

          <div className="sa-board" ref={board}>
            <div className="sa-column">{pairs.map((pair) => card("left", pair))}</div>
            <div className="sa-column">{answers.map((pair) => card("right", pair))}</div>

            <svg className="sa-lines" aria-hidden="true">
              {Object.entries(matches).map(([leftId, rightId]) => {
                const from = dots[`left-${leftId}`];
                const to = dots[`right-${rightId}`];
                if (!from || !to) return null;
                const good = Number(leftId) === rightId;
                return (
                  <line
                    key={leftId}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={checked ? (good ? "#1f9d61" : "#d8434e") : colourOf(Number(leftId))}
                    strokeDasharray={checked && !good ? "14 12" : undefined}
                  />
                );
              })}
              {pull && dots[pull.from] && (
                <line
                  x1={dots[pull.from].x}
                  y1={dots[pull.from].y}
                  x2={pull.x}
                  y2={pull.y}
                  stroke="#ffb300"
                />
              )}
            </svg>
          </div>
        </section>
      </div>
    </div>
  );
}