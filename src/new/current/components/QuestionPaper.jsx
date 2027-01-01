import React, { useEffect, useMemo, useRef, useState } from "react";
import { setLanguage, useLanguage } from "./appLanguage";
import { FIRST_PAPER, PAPER_SUBJECTS, TOPICS, makeQuestions, mixQuestions } from "./paperTopics";
import PaperQuiz from "./PaperQuiz";
import { keyBody, marksOf, paperBody, paperPage } from "./PaperSheet";
import "./QuestionPaper.css";

/* =========================================================
   QUESTION PAPER  (Home page)

   First page, three ways to go on:
   - Create question paper: tick any topics, make a paper.
     It does not use the saved topics.
   - Topics for this week: tick the topics of a week and save.
     They get their name alone: MATHS-DEC2026-W4
   - Saved topics: every week with its topics and its papers;
     one button makes a paper from the saved topics

   "Quiz" asks the questions in the app: PaperQuiz.jsx

   1. choose the topics, how many questions and the marks
   2. see the paper, change single questions
   3. download the paper and the answer key ("Save as PDF")

   With 2 or more topics the questions of all topics are mixed.
   Topics and questions: paperTopics.js
   The look of the paper: PaperSheet.jsx, paperStyle.js
   The papers are remembered on this device, so the same paper
   and its answer key can be opened again.
========================================================= */

const PAPERS_KEY = "question-papers";
const CHOICE_KEY = "question-paper-choice";
const WEEKS_KEY = "question-paper-weeks"; // { "2026-12-28": { title, topics } }
const KEEP = 20; // papers
const MOST = 60; // questions of one topic

const read = (key, usual) => {
  try {
    return JSON.parse(window.localStorage.getItem(key)) || usual;
  } catch (error) {
    return usual;
  }
};

const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
};

// a full storage: the oldest papers go first
const savePapers = (papers) => {
  let list = papers.slice(0, KEEP);
  while (!write(PAPERS_KEY, list) && list.length > 1) list = list.slice(0, -1);
  return list;
};

const ORDER = Object.keys(TOPICS);

// topics that are not in the app any more are left out
const planOf = (saved) => ({
  title: saved?.title || "",
  topics: Object.fromEntries(Object.entries(saved?.topics || {}).filter(([id]) => TOPICS[id])),
});

const readChoice = () => {
  const saved = read(CHOICE_KEY, {});
  return { ...planOf(saved), school: saved.school || "" };
};

const readWeeks = () => Object.fromEntries(Object.entries(read(WEEKS_KEY, {})).map(([key, saved]) => [key, planOf(saved)]));

// "Festivals", "My Body" ... – two groups can have a topic with the same name
const GROUP_OF = Object.fromEntries(
  PAPER_SUBJECTS.flatMap((subject) => subject.groups.flatMap((group) => group.topics.map((topic) => [topic.id, group.group])))
);

const idsOf = (plan) => ORDER.filter((id) => plan.topics[id]);

const totalOf = (plan) =>
  idsOf(plan).reduce(
    (sum, id) => ({ questions: sum.questions + plan.topics[id].count, marks: sum.marks + plan.topics[id].count * plan.topics[id].marks }),
    { questions: 0, marks: 0 }
  );

/* ---------- weeks: Monday to Sunday ---------- */

// MATHS-DEC2026-W4: subject (MIXED for more than one), month, and which Monday of the month
const weekCode = (monday, subjects) => {
  const month = monday.toLocaleDateString("en-GB", { month: "short" }).slice(0, 3).toUpperCase();
  return `${subjects.length === 1 ? subjects[0].code : "MIXED"}-${month}${monday.getFullYear()}-W${Math.ceil(monday.getDate() / 7)}`;
};

const dateOfKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

// 0 = this week, 1 = next week, -1 = last week
const mondayOf = (away) => {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) + away * 7);
};

const mondayOfDate = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7));

const two = (number) => String(number).padStart(2, "0");
const weekKey = (monday) => `${monday.getFullYear()}-${two(monday.getMonth() + 1)}-${two(monday.getDate())}`;
const shortDate = (date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

// papers made before there were weeks go to the week of their date
const readPapers = () => {
  const list = read(PAPERS_KEY, []).filter((paper) => paper.sections.every((section) => TOPICS[section.topic]));
  const last = {};
  return list
    .reverse() // the oldest paper of a week is "Paper 1"
    .map((paper) => {
      const week = paper.week || weekKey(mondayOfDate(new Date(paper.date)));
      const number = paper.number || (last[week] || 0) + 1;
      last[week] = Math.max(last[week] || 0, number);
      return { ...paper, week, number };
    })
    .reverse();
};

const weekDates = (monday) =>
  `${shortDate(monday)} – ${shortDate(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6))}`;

const weekName = (away) => {
  if (away === 0) return "This week";
  if (Math.abs(away) === 1) return away > 0 ? "Next week" : "Last week";
  return away > 0 ? `After ${away} weeks` : `${-away} weeks ago`;
};

const usualOf = (id) => {
  const { count, marks, write: isWrite, canWrite } = TOPICS[id];
  return { count, marks, write: Boolean(canWrite && isWrite), levels: null };
};

// MATHS-P03 – the paper made by hand was MATHS-P02
const nextCode = (subjects, papers) => {
  const name = subjects.length === 1 ? subjects[0].code : "MIXED";
  const numbers = papers
    .filter((paper) => paper.code.startsWith(`${name}-P`))
    .map((paper) => Number(paper.code.split("-P")[1]) || 0);
  const next = Math.max(name === "MATHS" ? 2 : 0, ...numbers) + 1;
  return `${name}-P${String(next).padStart(2, "0")}`;
};

const subjectsOf = (ids) => PAPER_SUBJECTS.filter((subject) => ids.some((id) => TOPICS[id].subject.id === subject.id));

const words = (count, one) => `${count} ${one}${count === 1 ? "" : "s"}`;

/* ---------- + and − ---------- */

function Stepper({ label, value, most, onChange }) {
  const set = (next) => onChange(Math.min(most, Math.max(1, next)));
  return (
    <div className="qpp-stepper">
      <span>{label}</span>
      <button type="button" aria-label={`Less ${label}`} disabled={value <= 1} onClick={() => set(value - 1)}>
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        min="1"
        max={most}
        aria-label={label}
        value={value}
        onChange={(event) => set(Math.round(Number(event.target.value)) || 1)}
      />
      <button type="button" aria-label={`More ${label}`} disabled={value >= most} onClick={() => set(value + 1)}>
        +
      </button>
    </div>
  );
}

/* ---------- one topic ---------- */

function Topic({ topic, chosen, onChange }) {
  const levels = topic.levels || [];
  const isOn = (level) => !chosen.levels || chosen.levels.includes(level);

  const tapLevel = (level) => {
    const all = levels.map((item) => item[0]);
    const now = chosen.levels || all;
    const next = now.includes(level) ? now.filter((item) => item !== level) : all.filter((item) => now.includes(item) || item === level);
    // at least one level stays; all levels = null
    if (next.length) onChange({ ...chosen, levels: next.length === all.length ? null : next });
  };

  return (
    <div className={`qpp-topic ${chosen ? "qpp-topic-on" : ""}`}>
      <label className="qpp-topic-name">
        <input type="checkbox" checked={Boolean(chosen)} onChange={() => onChange(chosen ? null : usualOf(topic.id))} />
        <span>{topic.title}</span>
        {chosen && <b>{words(chosen.count * chosen.marks, "mark")}</b>}
      </label>

      {chosen && (
        <div className="qpp-options">
          <Stepper label="Questions" value={chosen.count} most={MOST} onChange={(count) => onChange({ ...chosen, count })} />
          <Stepper label="Marks for each" value={chosen.marks} most={20} onChange={(marks) => onChange({ ...chosen, marks })} />
          {topic.canWrite && (
            <div className="qpp-kind" role="group" aria-label="How to answer">
              {[
                [false, "Tick the answer"],
                [true, "Write the answer"],
              ].map(([value, name]) => (
                <button
                  key={name}
                  type="button"
                  className={chosen.write === value ? "qpp-on" : ""}
                  aria-pressed={chosen.write === value}
                  onClick={() => onChange({ ...chosen, write: value })}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {levels.length > 1 && (
            <div className="qpp-levels" role="group" aria-label="Levels">
              {levels.map(([level, name]) => (
                <button
                  key={level}
                  type="button"
                  className={isOn(level) ? "qpp-on" : ""}
                  aria-pressed={isOn(level)}
                  onClick={() => tapLevel(level)}
                >
                  {isOn(level) ? "✓ " : ""}
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- papers made before ---------- */

// "Paper 1", "Paper 2" ... of one week
function PaperList({ papers, onOpen, onDelete }) {
  return (
    <ul className="qpp-papers">
      {papers.map((item) => (
        <li key={item.code}>
          <button type="button" className="qpp-open" onClick={() => onOpen(item.code)}>
            <b>{`Paper ${item.number}`}</b>
            <span>
              {item.code} · {item.title} · {marksOf(item)} marks · {new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </button>
          <button type="button" className="qpp-delete" aria-label={`Delete ${item.code}`} onClick={() => onDelete(item)}>
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- the paper on the screen ---------- */

function Preview({ paper, language, onChange }) {
  const frame = useRef(null);
  const change = useRef(onChange);
  const [ready, setReady] = useState(false);
  const page = useMemo(() => paperPage("Question paper", ""), []);
  const body = useMemo(() => paperBody(paper, language, { change: true }), [paper, language]);

  useEffect(() => {
    change.current = onChange;
  });

  // only the inside changes, so the page stays where it is
  useEffect(() => {
    if (ready) frame.current.contentDocument.querySelector(".qp-page").innerHTML = body;
  }, [ready, body]);

  const onLoad = () => {
    frame.current.contentDocument.addEventListener("click", (event) => {
      const button = event.target.closest("[data-change]");
      if (button) change.current(...button.dataset.change.split("-").map(Number));
    });
    setReady(true);
  };

  return <iframe ref={frame} className="qpp-preview" title={`Question paper ${paper.code}`} srcDoc={page} onLoad={onLoad} />;
}

/* ---------- the page ---------- */

export default function QuestionPaper({ onBack }) {
  const { language } = useLanguage();
  const [choice, setChoice] = useState(readChoice); // topics of any other paper, and the school
  const [weeks, setWeeks] = useState(readWeeks);
  const [away, setAway] = useState(0); // the week on the screen
  const [view, setView] = useState("home"); // "home", "create", "week" (select the topics of a week) or "saved"
  const [before, setBefore] = useState("home"); // the page that opened "week"
  const [papers, setPapers] = useState(readPapers);
  const [code, setCode] = useState(null); // the open paper
  const [quiz, setQuiz] = useState(null); // the open quiz; it is not a saved paper
  const [subjectId, setSubjectId] = useState("maths");
  const [message, setMessage] = useState("");

  // every part of this page starts at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [code, view, quiz]);

  const paper = papers.find((item) => item.code === code);
  const monday = mondayOf(away);
  const week = weekKey(monday);
  const weekPlan = weeks[week] || planOf();
  const weekIds = idsOf(weekPlan);
  const lastPlan = weeks[weekKey(mondayOf(away - 1))] || planOf();

  // the topics that are being chosen
  const plan = view === "week" ? weekPlan : choice;
  const ids = idsOf(plan);
  const subjects = subjectsOf(ids);
  const total = totalOf(plan);

  const titleFor = (list, isWeek) => {
    const subjects = subjectsOf(list);
    return subjects.length === 1 && !isWeek ? `${subjects[0].name} Test` : "Weekly Test";
  };

  const changeChoice = (next) => {
    const all = { ...choice, ...next };
    setChoice(all);
    write(CHOICE_KEY, all);
  };

  const changeWeek = (next) => {
    const all = { ...weeks, [week]: { ...weekPlan, ...next } };
    setWeeks(all);
    setMessage(write(WEEKS_KEY, all) ? "" : "The topics could not be saved. This device is full. Please delete some old papers.");
  };

  const change = view === "week" ? changeWeek : changeChoice;

  const show = (next) => {
    setView(next);
    setMessage("");
  };

  // the first page always speaks about this week
  const showHome = () => {
    setAway(0);
    show("home");
  };

  const showWeek = (which) => {
    setBefore(view);
    setAway(which);
    show("week");
  };

  // a new paper starts without ticks
  const showCreate = () => {
    changeChoice({ title: "", topics: {} });
    show("create");
  };

  const changeTopic = (id, value) => {
    const topics = { ...plan.topics };
    if (value) topics[id] = value;
    else delete topics[id];
    change({ topics });
  };

  const chooseFirstPaper = () => {
    change({
      topics: Object.fromEntries(Object.entries(FIRST_PAPER).map(([id, item]) => [id, { ...usualOf(id), ...item, levels: item.levels || null }])),
    });
    setSubjectId("maths");
  };

  const store = (next) => {
    const others = papers.filter((item) => item.code !== next.code);
    setPapers(savePapers([next, ...others]));
  };

  const makeSections = (list) => {
    const few = [];
    const sections = list
      .map(({ topic, count, marks: each, write: isWrite, levels }) => {
        const made = makeQuestions(topic, count, levels);
        if (made.length < count) few.push(`${TOPICS[topic].title}: ${made.length}`);
        return { topic, count, marks: each, write: isWrite, levels, questions: made };
      })
      .filter((section) => section.questions.length);
    setMessage(few.length ? `Only this many different questions are there – ${few.join(", ")}.` : "");
    // "order" makes it a mixed paper; one topic alone keeps its heading
    return { sections, order: sections.length > 1 ? mixQuestions(sections) : null };
  };

  const make = (from, title, week) => {
    const list = idsOf(from);
    const next = {
      code: nextCode(subjectsOf(list), papers),
      date: new Date().toISOString(),
      title: from.title.trim() || title,
      school: choice.school.trim(),
      week,
      number: Math.max(0, ...papers.filter((item) => item.week === week).map((item) => item.number || 0)) + 1,
      ...makeSections(list.map((id) => ({ topic: id, ...from.topics[id] }))),
    };
    store(next);
    setCode(next.code);
  };

  const startQuiz = (from, title) => {
    const list = idsOf(from);
    const made = makeSections(list.map((id) => ({ topic: id, ...from.topics[id] })));
    setMessage("");
    setQuiz({ ...made, id: Date.now(), title: from.title.trim() || title, from });
  };

  const changeOne = (s, i) => {
    const section = paper.sections[s];
    const [question] = makeQuestions(section.topic, 1, section.levels, section.questions);
    if (!question) {
      setMessage("There is no other question in this topic. All of them are in the paper.");
      return;
    }
    setMessage("");
    const sections = paper.sections.map((item, at) =>
      at === s ? { ...item, questions: item.questions.map((old, place) => (place === i ? question : old)) } : item
    );
    store({ ...paper, sections });
  };

  const download = (kind) => {
    const page = window.open("", "_blank");
    if (!page) {
      setMessage("The browser stopped the new window. Please allow pop-ups for this app and try again.");
      return;
    }
    const isKey = kind === "key";
    const title = `${isKey ? "Answer Key" : "Question Paper"} ${paper.code}`;
    page.document.open();
    page.document.write(paperPage(title, isKey ? keyBody(paper, language) : paperBody(paper, language), { print: true }));
    page.document.close();
    page.focus();
  };

  const remove = (item) => {
    if (window.confirm(`Delete the paper ${item.code}?`)) setPapers(savePapers(papers.filter((other) => other !== item)));
  };

  /* ---------- the quiz ---------- */

  if (quiz) {
    return (
      <PaperQuiz
        key={quiz.id}
        title={quiz.title}
        sections={quiz.sections}
        order={quiz.order}
        onNew={() => startQuiz(quiz.from, quiz.title)}
        onBack={() => setQuiz(null)}
      />
    );
  }

  const languages = (
    <div className="qpp-kind qpp-language" role="group" aria-label="Language of the questions">
      {[
        ["en", "English"],
        ["te", "Telugu"],
      ].map(([id, name]) => (
        <button key={id} type="button" className={language === id ? "qpp-on" : ""} aria-pressed={language === id} onClick={() => setLanguage(id)}>
          {name}
        </button>
      ))}
    </div>
  );

  /* ---------- 2. the paper ---------- */

  if (paper) {
    return (
      <div className="new-page qpp-page">
        <button
          className="top-back-button"
          type="button"
          onClick={() => {
            setCode(null);
            setMessage("");
          }}
        >
          ← BACK
        </button>
        <h1>{paper.code}</h1>

        <div className="qpp-bar">
          <span className="qpp-sum">
            <b>{marksOf(paper)}</b> marks · {words(paper.sections.reduce((sum, section) => sum + section.questions.length, 0), "question")}
          </span>
          {languages}
          <button type="button" className="qpp-plain" onClick={() => store({ ...paper, ...makeSections(paper.sections) })}>
            ↻ All new questions
          </button>
          <button type="button" className="qpp-main" onClick={() => download("paper")}>
            ⬇ Question paper
          </button>
          <button type="button" className="qpp-main qpp-key-button" onClick={() => download("key")}>
            ⬇ Answer key
          </button>
        </div>
        {message && <p className="qpp-message" role="status">{message}</p>}

        <Preview key={paper.code} paper={paper} language={language} onChange={changeOne} />
      </div>
    );
  }

  // weeks that have topics or papers, the newest first
  const savedWeeks = [...new Set([...Object.keys(weeks).filter((key) => idsOf(weeks[key]).length), ...papers.map((item) => item.week)])].sort().reverse();

  const bar = (title, onClick) => (
    <>
      <button className="top-back-button" onClick={onClick} type="button">
        ← BACK
      </button>
      <h1>{title}</h1>
      {message && <p className="qpp-message" role="status">{message}</p>}
    </>
  );

  /* ---------- the first page ---------- */

  if (view === "home") {
    const names = weekIds.map((id) => TOPICS[id].title.replace(/ \(.*\)$/, ""));
    return (
      <div className="new-page qpp-page">
        {bar("Question Paper", onBack)}
        <p className="qpp-this-week">This week · {weekDates(monday)}</p>
        <nav className="qpp-choices" aria-label="Question Paper">
          <button type="button" className="qpp-choice qpp-green" onClick={showCreate}>
            <i aria-hidden="true">📝</i>
            <b>Create question paper</b>
            <span>Tick the topics and make a paper</span>
            <em>+ New paper</em>
          </button>
          <button type="button" className="qpp-choice qpp-purple" onClick={() => showWeek(0)}>
            <i aria-hidden="true">📚</i>
            <b>Topics for this week</b>
            <span>{weekIds.length ? names.slice(0, 3).join(", ") + (names.length > 3 ? ` + ${names.length - 3} more` : "") : "Select the topics and save them"}</span>
            <em className={weekIds.length ? "" : "qpp-todo"}>{weekIds.length ? `✓ ${words(weekIds.length, "topic")} saved` : "Not selected yet"}</em>
          </button>
          <button type="button" className="qpp-choice qpp-orange" onClick={() => show("saved")}>
            <i aria-hidden="true">📅</i>
            <b>Saved topics</b>
            <span>Topics and papers of each week</span>
            <em>{words(savedWeeks.length, "week")} saved</em>
          </button>
        </nav>
      </div>
    );
  }

  /* ---------- saved topics ---------- */

  if (view === "saved") {
    return (
      <div className="new-page qpp-page">
        {bar("Saved topics", showHome)}
        {!savedWeeks.length && (
          <section className="qpp-card qpp-week-empty">
            <p>No topics saved yet.</p>
            <div className="qpp-week-buttons">
              <button type="button" className="qpp-main" onClick={() => showWeek(0)}>
                Select topics for this week
              </button>
            </div>
          </section>
        )}
        {savedWeeks.map((key) => {
          const first = dateOfKey(key);
          const saved = weeks[key] || planOf();
          const list = idsOf(saved);
          const sum = totalOf(saved);
          const made = papers.filter((item) => item.week === key);
          const which = Math.round((first - mondayOf(0)) / (7 * 24 * 60 * 60 * 1000));

          return (
            <section className="qpp-card qpp-saved" key={key}>
              <div className="qpp-saved-top">
                <div>
                  <h2>{list.length ? weekCode(first, subjectsOf(list)) : "Papers only"}</h2>
                  <span>
                    {weekName(which)} · {weekDates(first)}
                  </span>
                </div>
                {list.length > 0 && (
                  <>
                    <button type="button" className="qpp-plain" onClick={() => showWeek(which)}>
                      Change topics
                    </button>
                    <button type="button" className="qpp-main qpp-quiz" onClick={() => startQuiz(saved, "Weekly Quiz")}>
                      ▶ Quiz
                    </button>
                    <button type="button" className="qpp-main" onClick={() => make(saved, "Weekly Test", key)}>
                      Get question paper →
                    </button>
                  </>
                )}
              </div>

              {list.length > 0 && (
                <>
                  <ul className="qpp-week-topics">
                    {list.map((id) => (
                      <li key={id}>
                        <span>
                          {TOPICS[id].title}
                          <small>{GROUP_OF[id]}</small>
                        </span>
                        <b>{words(saved.topics[id].count, "question")}</b>
                      </li>
                    ))}
                  </ul>
                  <p className="qpp-sum">
                    <b>{sum.marks}</b> marks · {words(sum.questions, "question")} · {words(list.length, "topic")}
                  </p>
                </>
              )}

              {made.length > 0 && (
                <div className="qpp-saved-papers">
                  <h3>{words(made.length, "paper")} made</h3>
                  <PaperList papers={made} onOpen={setCode} onDelete={remove} />
                </div>
              )}
            </section>
          );
        })}
      </div>
    );
  }

  /* ---------- 1. the topics ---------- */

  const subject = PAPER_SUBJECTS.find((item) => item.id === subjectId);
  const isWeek = view === "week";
  const saveWeek = () => {
    show("saved");
    setMessage(`Saved as ${weekCode(monday, subjects)}`);
  };
  const leave = () => (isWeek && before === "saved" ? show("saved") : showHome());
  const chosenIn = (item) => ids.filter((id) => TOPICS[id].subject.id === item.id).length;

  return (
    <div className="new-page qpp-page qpp-setup">
      {bar(isWeek ? "Topics for the week" : "Create question paper", leave)}

      {isWeek && (
        <section className="qpp-card">
          <div className="qpp-week-top">
            <button type="button" className="qpp-plain" aria-label="The week before" onClick={() => setAway(away - 1)}>
              ◀
            </button>
            <div aria-live="polite">
              <h2>{weekName(away)}</h2>
              <span>{weekDates(monday)}</span>
            </div>
            <button type="button" className="qpp-plain" aria-label="The week after" onClick={() => setAway(away + 1)}>
              ▶
            </button>
          </div>
        </section>
      )}

      <section className="qpp-card">
        <div className="qpp-subjects" role="tablist" aria-label="Subjects">
          {PAPER_SUBJECTS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === subjectId}
              className={item.id === subjectId ? "qpp-on" : ""}
              onClick={() => setSubjectId(item.id)}
            >
              <span aria-hidden="true">{item.icon}</span> {item.name}
              {chosenIn(item) > 0 && <b>{chosenIn(item)}</b>}
            </button>
          ))}
        </div>

        {(ids.length > 0 || (isWeek && idsOf(lastPlan).length > 0)) && (
          <div className="qpp-quick">
            {ids.length > 0 ? (
              <button type="button" className="qpp-plain" onClick={() => change({ topics: {} })}>
                Clear all topics
              </button>
            ) : (
              <button type="button" className="qpp-plain" onClick={() => change({ topics: lastPlan.topics })}>
                Same topics as the week before
              </button>
            )}
          </div>
        )}

        {subject.groups.map((group) => (
          <div className="qpp-group" key={group.group}>
            <h2>{group.group}</h2>
            <div className="qpp-topics">
              {group.topics.map((topic) => (
                <Topic key={topic.id} topic={TOPICS[topic.id]} chosen={plan.topics[topic.id]} onChange={(value) => changeTopic(topic.id, value)} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <details className="qpp-card qpp-extra">
        <summary>More options (name of the test, school)</summary>
        <div className="qpp-details">
          <label>
            Name of the test
            <input type="text" maxLength="40" value={plan.title} placeholder={titleFor(ids, isWeek)} onChange={(event) => change({ title: event.target.value })} />
          </label>
          <label>
            School
            <input type="text" maxLength="60" value={choice.school} placeholder="Empty: a line to write on" onChange={(event) => changeChoice({ school: event.target.value })} />
          </label>
        </div>
        <button type="button" className="qpp-plain" onClick={chooseFirstPaper}>
          Same topics as MATHS-P02 (100 marks)
        </button>
      </details>

      <div className="qpp-bottom">
        <span className="qpp-sum">
          {ids.length ? (
            <>
              <b>{total.marks}</b> marks · {words(total.questions, "question")} · {words(ids.length, "topic")}
            </>
          ) : (
            "Tick the topics"
          )}
        </span>
        {isWeek ? (
          <button type="button" className="qpp-main" disabled={!ids.length} onClick={saveWeek}>
            ✓ Save topics
          </button>
        ) : (
          <>
            <button
              type="button"
              className="qpp-main qpp-quiz"
              disabled={!ids.length}
              onClick={() => startQuiz(choice, subjects.length === 1 ? `${subjects[0].name} Quiz` : "Mixed Quiz")}
            >
              ▶ Quiz
            </button>
            <button type="button" className="qpp-main" disabled={!ids.length} onClick={() => make(choice, titleFor(ids, false), weekKey(mondayOf(0)))}>
              Create question paper →
            </button>
          </>
        )}
      </div>
    </div>
  );
}