import React, { useEffect, useRef, useState } from "react";
import "./MotherTeresaQuiz.css";
import { QuizReward } from "./QuizFinish";
import { useLanguage } from "./appLanguage";

/* =========================================================
   MOTHER TERESA – WORD MEANING VIDEO QUIZ

   For each word, the child sees 4 videos and picks the one
   that shows the meaning of the word.
   Results and the analysis come at the end, like the other
   quizzes. For a wrong answer the analysis shows the video
   he picked (and which word it belongs to), the right video
   and an explanation.

   Videos:  public/videos/mother-teresa/quiz/<word>.mp4
   To add a word: put its video in that folder and add it below.
   te: the meaning and the explanation in Tenglish.
========================================================= */

const VIDEO_FOLDER = "/videos/mother-teresa/quiz";

// also used by the Question Paper (paperTopics.js)
export const WORDS = [
  {
    word: "kind",
    meaning: "being nice, caring and ready to help others",
    shows: "A girl drops her books and another girl comes and helps her pick them up. Helping someone like this is being kind.",
    te: {
      meaning: "andarini baaga chusukuni help cheyyadam",
      shows: "Oka girl books kindha padipoyayi. Inko girl vachi books theesi ichindi. Ila help cheyyadame kind ga undadam.",
    },
  },
  {
    word: "borders",
    meaning: "the coloured edges of a cloth",
    shows: "A white cloth with blue lines along its edges. Mother Teresa's white sari had blue borders like this.",
    te: {
      meaning: "cloth edges lo unde colour lines",
      shows: "White cloth edges lo blue lines unnayi. Mother Teresa white saree ki ila blue borders undevi.",
    },
  },
  {
    word: "lanes",
    meaning: "narrow roads between houses",
    shows: "A man walks through small, narrow roads between houses. These narrow roads are called lanes.",
    te: {
      meaning: "houses madhyalo unde chinna roads",
      shows: "Oka uncle houses madhyalo unna chinna roads lo nadustunnaru. Aa chinna roads ni lanes antaru.",
    },
  },
  {
    word: "dustbin",
    meaning: "a box or can where we throw waste",
    shows: "A boy finishes his snack and throws the wrapper into the green box in the park. That box is a dustbin.",
    te: {
      meaning: "manam waste vese box",
      shows: "Boy snack thinesi, wrapper ni park lo unna green box lo vesadu. Aa box ye dustbin.",
    },
  },
  {
    word: "creatures",
    meaning: "living beings, like animals, birds and insects",
    shows: "A puppy, a bird and a butterfly in a park. All of them are living creatures.",
    te: {
      meaning: "animals, birds, insects laanti praanam unnavi",
      shows: "Park lo puppy, bird, butterfly unnayi. Avanni living creatures.",
    },
  },
  {
    word: "shivered",
    meaning: "shook because of cold or fear",
    shows: "A wet puppy sits in the cold rain and its body shakes. The puppy shivered.",
    te: {
      meaning: "chali valla leda bhayam valla vanikindi",
      shows: "Puppy rain lo tadisipoyindi. Chali ki daani body vanukutundi. Ante puppy shivered.",
    },
  },
  {
    word: "gentle",
    meaning: "soft and careful, not rough",
    shows: "A lady slowly and softly pats a scared puppy so it is not afraid. She is gentle.",
    te: {
      meaning: "rough ga kakunda, soft ga careful ga undadam",
      shows: "Puppy bhayapadutundi. Aunty daanini slow ga, soft ga pat chestunnaru. Aunty gentle ga unnaru.",
    },
  },
  {
    word: "helpless",
    meaning: "not able to do anything to help yourself",
    shows: "A girl's toy boat is stuck in the pond and she cannot reach it. She sits sadly because she is helpless.",
    te: {
      meaning: "em cheyyaleni situation lo undadam",
      shows: "Girl toy boat pond lo aagipoyindi. Thanaki andatledu, anduke sad ga kurchundi. Thanu helpless ga undi.",
    },
  },
  {
    word: "hope",
    meaning: "a feeling that something good will happen",
    shows: "A girl plants a seed and waters it every day, wishing it will grow. When it sprouts she smiles. That wish is hope.",
    te: {
      meaning: "manchi jarugutundi ani anukovadam",
      shows: "Girl seed vesi, daily water postundi. Plant avvali ani anukuntundi. Plant vachaka happy ga navvindi. Aa anukovadame hope.",
    },
  },
].map((item) => ({ ...item, src: `${VIDEO_FOLDER}/${item.word}.mp4` }));

const BY_WORD = Object.fromEntries(WORDS.map((item) => [item.word, item]));

const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// one question per word, each with 4 different videos (one is right)
const makeQuestions = () =>
  shuffle(WORDS).map((item) => {
    const others = shuffle(WORDS.filter((other) => other.word !== item.word)).slice(0, 3);
    return {
      word: item.word,
      options: shuffle([item.word, ...others.map((other) => other.word)]),
    };
  });

const sayWord = (text) => {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en-IN";
    line.rate = 0.85;
    synth.speak(line);
  } catch (error) {
    // reading aloud is optional
  }
};

/* -------------------------------------------
   A video card: tap ▶ to watch, then choose it
------------------------------------------- */

function VideoChoice({ word, letter, selected, playingWord, onPlay, onChoose, muted }) {
  const ref = useRef(null);
  const playing = playingWord === word;

  // only one video plays at a time
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (playing) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [playing]);

  return (
    <div className={`mtq-choice ${selected ? "mtq-choice-selected" : ""}`}>
      <div className="mtq-video-box">
        <video
          ref={ref}
          src={`${BY_WORD[word].src}#t=0.8`}
          preload="metadata"
          playsInline
          muted={muted}
          onEnded={() => onPlay(null)}
          onClick={() => onPlay(playing ? null : word)}
        />
        {!playing && (
          <button type="button" className="mtq-play" onClick={() => onPlay(word)} aria-label={`Play video ${letter}`}>
            ▶
          </button>
        )}
        <span className="mtq-letter">{letter}</span>
        <button
          type="button"
          className="mtq-expand"
          title="Big screen"
          onClick={() => {
            const video = ref.current;
            const open = video && (video.requestFullscreen || video.webkitEnterFullscreen);
            if (open) open.call(video);
            onPlay(word);
          }}
        >
          ⛶
        </button>
      </div>
      <button type="button" className="mtq-choose" onClick={() => onChoose(word)}>
        {selected ? "✓ Chosen" : "Choose this video"}
      </button>
    </div>
  );
}

/* -------------------------------------------
   Small video in the analysis
------------------------------------------- */

function AnalysisVideo({ word, label, good }) {
  return (
    <figure className={`mtq-analysis-video ${good ? "mtq-good" : "mtq-bad"}`}>
      <video src={`${BY_WORD[word].src}#t=0.8`} preload="metadata" playsInline controls />
      <figcaption>
        {label} <b>{word}</b>
      </figcaption>
    </figure>
  );
}

function MotherTeresaQuiz({ onBack }) {
  const { language } = useLanguage(); // English or Tenglish (Home page button)
  const explain = (word) => (language === "te" ? BY_WORD[word].te : BY_WORD[word]);
  const [screen, setScreen] = useState("start"); // start | quiz | results
  const [questions, setQuestions] = useState(makeQuestions);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // chosen word per question
  const [playingWord, setPlayingWord] = useState(null);
  const [muted, setMuted] = useState(true);

  const question = questions[index];
  const chosen = answers[index];
  const score = answers.filter((answer, i) => answer === questions[i].word).length;

  // stop everything when leaving a question
  useEffect(() => {
    setPlayingWord(null);
  }, [index, screen]);

  const start = () => {
    setQuestions(makeQuestions());
    setAnswers([]);
    setIndex(0);
    setScreen("quiz");
  };

  const choose = (word) => {
    setAnswers((previous) => {
      const next = [...previous];
      next[index] = word;
      return next;
    });
  };

  const goNext = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }
    
    setScreen("results");
  };

  /* ---------- START ---------- */

  if (screen === "start") {
    return (
      <div className="mtq-page">
        <button className="top-back-button" onClick={onBack} type="button">
          ← BACK
        </button>
        <section className="mtq-card mtq-start">
          <div className="mtq-big-icon">🎬</div>
          <span className="mtq-eyebrow">MOTHER TERESA</span>
          <h1>Word Meaning Video Quiz</h1>
          <p>
            You will see a word and 4 videos. Play the videos and choose the one that shows the
            meaning of the word.
          </p>
          <p className="mtq-small">{WORDS.length} questions · results at the end</p>
          <button type="button" className="mtq-primary" onClick={start}>
            ▶ Start Quiz
          </button>
        </section>
      </div>
    );
  }

  /* ---------- RESULTS + ANALYSIS ---------- */

  if (screen === "results") {
    const percent = Math.round((score / questions.length) * 100);
    return (
      <div className="mtq-page">
        <button className="top-back-button" onClick={onBack} type="button">
          ← BACK
        </button>

        <section className="mtq-card mtq-result">
          <QuizReward correct={score} wrong={questions.length - score} />
          <h1>Quiz Complete!</h1>
          <p className="mtq-score">
            {score} / {questions.length} correct
          </p>
          <div className="mtq-result-bar">
            <span style={{ width: `${percent}%` }} />
          </div>
          <div className="mtq-actions">
            <button type="button" className="mtq-primary" onClick={start}>
              🔁 Try Again
            </button>
            <button type="button" className="mtq-secondary" onClick={onBack}>
              Finish
            </button>
          </div>
        </section>

        <section className="mtq-analysis">
          <h2>Analysis</h2>
          {questions.map((item, i) => {
            const picked = answers[i];
            const right = picked === item.word;
            const info = explain(item.word);
            return (
              <article key={item.word} className={`mtq-analysis-item ${right ? "mtq-right" : "mtq-wrong"}`}>
                <header>
                  <span className="mtq-analysis-number">{i + 1}</span>
                  <h3>
                    {item.word} <small>– {info.meaning}</small>
                  </h3>
                  <span className="mtq-mark">{right ? "✅ Correct" : "❌ Wrong"}</span>
                </header>

                {right ? (
                  <p className="mtq-explain">
                    <b>Well done!</b> {info.shows}
                  </p>
                ) : (
                  <>
                    <p className="mtq-explain">
                      You chose the video of <b>{picked}</b> ({explain(picked).meaning}). The correct video
                      is the one for <b>{item.word}</b>.
                    </p>
                    <div className="mtq-analysis-videos">
                      <AnalysisVideo word={picked} label="You chose:" />
                      <AnalysisVideo word={item.word} label="Correct:" good />
                    </div>
                    <p className="mtq-explain">
                      <b>Why?</b> {info.shows}
                    </p>
                  </>
                )}
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  /* ---------- QUESTION ---------- */

  return (
    <div className="mtq-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <div className="mtq-progress">
        <span style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <section className="mtq-question">
        <span className="mtq-count">
          Question {index + 1} of {questions.length}
        </span>
        <h2>
          {language === "te" ? (
            <>
              <span className="mtq-word">{question.word}</span> ante enti? Correct video edi?
            </>
          ) : (
            <>
              Which video shows the meaning of <span className="mtq-word">{question.word}</span>?
            </>
          )}
          <button type="button" className="mtq-say" onClick={() => sayWord(question.word)} title="Hear the word">
            🔊
          </button>
        </h2>
        <button type="button" className="mtq-sound" onClick={() => setMuted((value) => !value)}>
          {muted ? "🔇 Video sound off" : "🔈 Video sound on"}
        </button>
      </section>

      <div className="mtq-grid" key={index}>
        {question.options.map((word, i) => (
          <VideoChoice
            key={word}
            word={word}
            letter={String.fromCharCode(65 + i)}
            selected={chosen === word}
            playingWord={playingWord}
            onPlay={setPlayingWord}
            onChoose={choose}
            muted={muted}
          />
        ))}
      </div>

      <div className="mtq-nav">
        <button type="button" className="mtq-secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          ← Previous
        </button>
        <button type="button" className="mtq-primary" disabled={!chosen} onClick={goNext}>
          {index + 1 < questions.length ? "Next →" : "Finish ✓"}
        </button>
      </div>
    </div>
  );
}

export default MotherTeresaQuiz;