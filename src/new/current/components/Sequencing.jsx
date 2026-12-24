import React, { useEffect, useRef, useState } from "react";
import SEQUENCING_STORIES from "./sequencingData";
import PhotoStoryMaker from "./PhotoStoryMaker";
import { loadPhotoStories } from "./sequencePhotoStore";
import "./SpeechTherapy.css";
import "./Sequencing.css";

/* =========================================================
   SEQUENCING  (Speech Therapy)

   The pictures of a story are mixed up. The child looks at
   them, thinks, and arranges all of them in order.

   Tap a picture        -> it goes to the next empty box
   Tap it in the box    -> it comes back
   Last picture placed  -> the order is checked and only then
                           a sound is played (right or wrong)

   Pictures: src/assets/sequencing/   Stories: sequencingData.js
   Your own photo stories: PhotoStoryMaker.jsx (ideas in
   sequencingIdeas.js, saved by sequencePhotoStore.js)
========================================================= */

const pictureFiles = require.context(
  "../../../assets/sequencing",
  false,
  /\.(png|jpe?g|webp)$/i
);

const PICTURES = {};
pictureFiles.keys().forEach((key) => {
  const value = pictureFiles(key);
  PICTURES[key.replace("./", "").replace(/\.\w+$/, "")] = value.default || value;
});

const STORIES = SEQUENCING_STORIES.filter((story) => PICTURES[story.id]);

const TEXT = {
  en: {
    intro: "Look at the pictures, think, and arrange the story in order",
    pictures: "pictures",
    board: "My story",
    tray: "Pictures",
    help: "What happened first? Tap the pictures in order",
    remove: "Tap a picture in the box to take it back",
    right: "Excellent! The order is correct",
    rightHelp: "Now tell the story",
    wrong: "Not in order yet",
    wrongHelp: (right, count) => `${right} of ${count} are in the right place`,
    answer: "This is the correct order",
    answerHelp: "Look at the pictures and tell the story",
    fix: "Fix the order",
    show: "Show answer",
    again: "Play again",
    next: "Next story",
    clear: "Clear",
    mine: "My photo stories",
    mineHelp: "Make a story with real photos of your child playing",
    add: "Add photo story",
    edit: "Edit",
    leave: "The photos are not saved. Do you want to leave?",
    problem: "Photo stories could not be opened on this device.",
  },
  te: {
    intro: "Pictures chudu, think cheyyi, story ni order lo pettu",
    pictures: "pictures",
    board: "Naa story",
    tray: "Pictures",
    help: "First em jarigindi? Pictures ni order lo tap cheyyi",
    remove: "Box lo picture ni tap chesthe malli kindaki vastundi",
    right: "Super! Order correct ga undi",
    rightHelp: "Ippudu story cheppu",
    wrong: "Order inka correct ga ledu",
    wrongHelp: (right, count) => `${count} lo ${right} correct place lo unnayi`,
    answer: "Idi correct order",
    answerHelp: "Pictures chusi story cheppu",
    fix: "Order correct cheddam",
    show: "Answer chupinchu",
    again: "Malli cheddam",
    next: "Next story",
    clear: "Clear",
    mine: "Naa photo stories",
    mineHelp: "Mee babu aadukune real photos tho story cheyyandi",
    add: "Photo story add cheyyandi",
    edit: "Edit",
    leave: "Photos save avvaledu. Bayataki vellala?",
    problem: "Photo stories this device lo open avvaledu.",
  },
};

const LANGUAGE_KEY = "sequencing-language";

const savedLanguage = () => {
  try {
    return window.localStorage.getItem(LANGUAGE_KEY) === "te" ? "te" : "en";
  } catch (error) {
    return "en";
  }
};

// a mixed order that is never already the right order
const mixedOrder = (count) => {
  const order = Array.from({ length: count }, (_, i) => i);
  do {
    for (let i = count - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (count > 1 && order.every((value, i) => value === i));
  return order;
};

// is this picture right for this box?
const fits = (story, picture, step) =>
  picture === step ||
  (story.same || []).some((group) => group.includes(picture + 1) && group.includes(step + 1));

// a saved photo story in the same shape as the ready-made ones
const toStory = (saved) => ({
  id: `photo-${saved.id}`,
  title: saved.title,
  columns: saved.steps.length === 3 || saved.steps.length === 6 ? 3 : 4,
  ratio: 1,
  steps: saved.steps,
  photos: saved.steps.map((step) => URL.createObjectURL(step.photo)),
  saved,
});

/* ---------- small line icons ---------- */

const ICONS = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  cross: "M7 7l10 10M17 7L7 17",
  next: "M9 5l7 7-7 7",
  again: "M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4.5 4.5v4h4",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z",
};

function Icon({ name }) {
  return (
    <svg className="sq-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={ICONS[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- one step cut out of the story picture ---------- */

function StepPicture({ story, step }) {
  const { columns, steps, ratio, photos } = story;

  if (photos) {
    return (
      <span
        className="sq-picture sq-photo"
        style={{ aspectRatio: String(ratio), backgroundImage: `url("${photos[step]}")` }}
      />
    );
  }

  const rows = Math.ceil(steps.length / columns);
  const x = columns > 1 ? ((step % columns) / (columns - 1)) * 100 : 0;
  const y = rows > 1 ? (Math.floor(step / columns) / (rows - 1)) * 100 : 0;

  return (
    <span
      className="sq-picture"
      style={{
        aspectRatio: String(ratio),
        backgroundImage: `url("${PICTURES[story.id]}")`,
        backgroundSize: `${columns * 100}% ${rows * 100}%`,
        backgroundPosition: `${x}% ${y}%`,
      }}
    />
  );
}

/* ---------- one story ---------- */

function Story({ story, language, words, onNextStory }) {
  const count = story.steps.length;
  const [order, setOrder] = useState(() => mixedOrder(count));
  const [boxes, setBoxes] = useState(() => Array(count).fill(null));
  const [result, setResult] = useState(null); // null | "right" | "wrong" | "answer"
  const audio = useRef(null);

  const placedCount = boxes.filter((picture) => picture !== null).length;
  const nextBox = boxes.indexOf(null);
  const rightCount = boxes.filter((picture, i) => picture !== null && fits(story, picture, i)).length;
  const told = result === "right" || result === "answer";

  const stopSound = () => {
    if (!audio.current) return;
    audio.current.onended = null;
    audio.current.pause();
  };

  // plays the sounds one after the other
  const play = (names) => {
    stopSound();
    const [name, ...rest] = names;
    try {
      const sound = new Audio(`/sounds/${name}.mp3`);
      sound.onended = () => rest.length && play(rest);
      audio.current = sound;
      sound.play().catch(() => {});
    } catch (error) {
      // the activity works without sound
    }
  };

  useEffect(() => stopSound, []);

  const place = (picture) => {
    if (result || nextBox < 0 || boxes.includes(picture)) return;
    const filled = boxes.map((value, i) => (i === nextBox ? picture : value));
    setBoxes(filled);

    // the sound comes only when every picture is arranged
    if (filled.includes(null)) return;
    const right = filled.every((value, i) => fits(story, value, i));
    setResult(right ? "right" : "wrong");
    play(right ? ["very-good", "claps"] : ["try-again"]);
  };

  const takeBack = (box) => {
    if (result) return;
    setBoxes(boxes.map((value, i) => (i === box ? null : value)));
  };

  // the right ones stay, the others come back to be arranged again
  const fixOrder = () => {
    stopSound();
    setBoxes(boxes.map((picture, i) => (fits(story, picture, i) ? picture : null)));
    setResult(null);
  };

  const showAnswer = () => {
    stopSound();
    setResult("answer");
  };

  const restart = () => {
    stopSound();
    setOrder(mixedOrder(count));
    setBoxes(Array(count).fill(null));
    setResult(null);
  };

  const shape = {
    "--sq-count": count,
    "--sq-columns": story.columns,
    "--sq-ratio": story.ratio,
  };

  return (
    <div className="sq-play" style={shape}>
      {/* ---------- the numbered boxes ---------- */}
      <section className={`sq-panel sq-board ${result ? `sq-board-${result}` : ""}`}>
        <header className="sq-panel-head">
          <h2>{words.board}</h2>
          <span className="sq-progress" aria-hidden="true">
            <span style={{ width: `${(placedCount / count) * 100}%` }} />
          </span>
          <b className="sq-progress-text">
            {placedCount} / {count}
          </b>
          {!result && placedCount > 0 && (
            <button type="button" className="sq-link" onClick={restart}>
              <Icon name="again" /> {words.clear}
            </button>
          )}
        </header>

        <ol className="sq-row">
          {story.steps.map((item, i) => {
            const picture = told ? i : boxes[i];
            const mark = result === "wrong" ? (fits(story, picture, i) ? "right" : "wrong") : "";
            return (
              <li
                key={i}
                className={[
                  "sq-box",
                  picture === null ? "sq-box-empty" : "sq-box-filled",
                  !result && i === nextBox ? "sq-box-next" : "",
                  mark ? `sq-box-${mark}` : "",
                  told ? "sq-box-told" : "",
                ].join(" ")}
              >
                <button
                  type="button"
                  className="sq-tile"
                  onClick={() => takeBack(i)}
                  disabled={Boolean(result) || picture === null}
                  aria-label={(told && item[language]) || `Box ${i + 1}`}
                >
                  {picture === null ? (
                    <span className="sq-empty" />
                  ) : (
                    <StepPicture story={story} step={picture} />
                  )}
                </button>
                <span className="sq-number">{i + 1}</span>
                {mark && (
                  <span className="sq-mark">
                    <Icon name={mark === "right" ? "check" : "cross"} />
                  </span>
                )}
                {told && item[language] && <p className="sq-caption">{item[language]}</p>}
              </li>
            );
          })}
        </ol>
      </section>

      {/* ---------- the mixed pictures, or the result ---------- */}
      {result ? (
        <section className={`sq-panel sq-result sq-result-${result}`} aria-live="polite">
          <span className="sq-result-icon">
            <Icon name={result === "right" ? "check" : result === "wrong" ? "again" : "bulb"} />
          </span>
          <div className="sq-result-text">
            <h2>{words[result]}</h2>
            <p>
              {result === "wrong"
                ? words.wrongHelp(rightCount, count)
                : result === "right"
                  ? words.rightHelp
                  : words.answerHelp}
            </p>
          </div>
          <div className="sq-actions">
            {result === "wrong" ? (
              <>
                <button type="button" className="sq-action sq-action-main" onClick={fixOrder}>
                  {words.fix}
                </button>
                <button type="button" className="sq-action" onClick={showAnswer}>
                  {words.show}
                </button>
              </>
            ) : (
              <>
                <button type="button" className="sq-action" onClick={restart}>
                  <Icon name="again" /> {words.again}
                </button>
                <button type="button" className="sq-action sq-action-main" onClick={onNextStory}>
                  {words.next} <Icon name="next" />
                </button>
              </>
            )}
          </div>
        </section>
      ) : (
        <section className="sq-panel sq-tray">
          <header className="sq-panel-head">
            <h2>{words.tray}</h2>
            <p>{placedCount ? words.remove : words.help}</p>
          </header>
          <div className="sq-row">
            {order.map((picture, i) => {
              const used = boxes.includes(picture);
              return (
                <button
                  key={picture}
                  type="button"
                  className={`sq-tile sq-choice ${used ? "sq-choice-used" : ""}`}
                  data-step={picture + 1}
                  onClick={() => place(picture)}
                  disabled={used}
                  aria-label={`Picture ${i + 1}`}
                >
                  <StepPicture story={story} step={picture} />
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

/* ---------- one card in the list of stories ---------- */

function StoryCard({ story, language, words, onOpen, onEdit }) {
  return (
    <div className="sq-card-holder">
      <button type="button" className="sq-card" onClick={onOpen}>
        <span className="sq-cover" style={{ "--sq-ratio": story.ratio }}>
          <StepPicture story={story} step={0} />
        </span>
        <span className="sq-card-text">
          <strong>{story.title[language]}</strong>
          <small>
            {story.steps.length} {words.pictures}
          </small>
        </span>
        <span className="sq-card-go">
          <Icon name="next" />
        </span>
      </button>
      {onEdit && (
        <button type="button" className="sq-card-edit" onClick={onEdit}>
          {words.edit}
        </button>
      )}
    </div>
  );
}

/* ---------- the page ---------- */

export default function Sequencing({ onBack }) {
  const [storyId, setStoryId] = useState(null);
  const [language, setLanguage] = useState(savedLanguage);
  const [photoStories, setPhotoStories] = useState([]);
  const [photoProblem, setPhotoProblem] = useState(false);
  const [maker, setMaker] = useState(null); // null | { story } – adding or editing
  const [unsaved, setUnsaved] = useState(false);

  const words = TEXT[language];
  const allStories = [...photoStories, ...STORIES];
  const storyIndex = allStories.findIndex((item) => item.id === storyId);
  const story = allStories[storyIndex];

  const openPhotoStories = async () => {
    try {
      const saved = await loadPhotoStories();
      setPhotoStories(saved.map(toStory));
      setPhotoProblem(false);
    } catch (error) {
      setPhotoProblem(true);
    }
  };

  useEffect(() => {
    openPhotoStories();
  }, []);

  // free the photos that are no longer shown
  useEffect(
    () => () =>
      photoStories.forEach((item) => item.photos.forEach((url) => URL.revokeObjectURL(url))),
    [photoStories]
  );

  const changeLanguage = (code) => {
    setLanguage(code);
    try {
      window.localStorage.setItem(LANGUAGE_KEY, code);
    } catch (error) {
      // remembering is optional
    }
  };

  const openStory = (id) => {
    setStoryId(id);
    window.scrollTo(0, 0);
  };

  const openMaker = (saved) => {
    setUnsaved(false);
    setMaker({ story: saved });
    window.scrollTo(0, 0);
  };

  const closeMaker = () => {
    setMaker(null);
    setUnsaved(false);
    window.scrollTo(0, 0);
  };

  const goBack = () => {
    if (maker) {
      if (!unsaved || window.confirm(words.leave)) closeMaker();
    } else if (story) {
      openStory(null);
    } else {
      onBack();
    }
  };

  const finishMaker = async () => {
    await openPhotoStories();
    closeMaker();
  };

  const title = maker ? words.add : story ? story.title[language] : "Sequencing";

  return (
    <div className="new-page st-page sq-page">
      <button className="top-back-button" onClick={goBack} type="button">
        ← BACK
      </button>

      <header className="sq-header">
        <h1>{title}</h1>
        <div className="sq-language" role="group" aria-label="Language">
          {[
            ["en", "English"],
            ["te", "Telugu"],
          ].map(([code, label]) => (
            <button
              key={code}
              type="button"
              className={language === code ? "sq-language-on" : ""}
              onClick={() => changeLanguage(code)}
              aria-pressed={language === code}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {maker ? (
        <PhotoStoryMaker
          story={maker.story}
          language={language}
          onChanged={setUnsaved}
          onSaved={finishMaker}
          onDeleted={finishMaker}
        />
      ) : story ? (
        <Story
          key={story.id}
          story={story}
          language={language}
          words={words}
          onNextStory={() => openStory(allStories[(storyIndex + 1) % allStories.length].id)}
        />
      ) : (
        <div className="sq-sections">
          <section className="sq-panel sq-library">
            <p className="sq-intro">{words.intro}</p>
            <div className="sq-stories">
              {STORIES.map((item) => (
                <StoryCard
                  key={item.id}
                  story={item}
                  language={language}
                  words={words}
                  onOpen={() => openStory(item.id)}
                />
              ))}
            </div>
          </section>

          <section className="sq-panel sq-library">
            <div className="sq-mine-head">
              <div>
                <h2>{words.mine}</h2>
                <p>{photoProblem ? words.problem : words.mineHelp}</p>
              </div>
              {!photoProblem && (
                <button
                  type="button"
                  className="sq-action sq-action-main"
                  onClick={() => openMaker(null)}
                >
                  ＋ {words.add}
                </button>
              )}
            </div>
            {photoStories.length > 0 && (
              <div className="sq-stories sq-stories-mine">
                {photoStories.map((item) => (
                  <StoryCard
                    key={item.id}
                    story={item}
                    language={language}
                    words={words}
                    onOpen={() => openStory(item.id)}
                    onEdit={() => openMaker(item.saved)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}