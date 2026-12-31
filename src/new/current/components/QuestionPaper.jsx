import React, { useEffect, useMemo, useRef, useState } from "react";
import { setLanguage, useLanguage } from "./appLanguage";
import { FIRST_PAPER, PAPER_SUBJECTS, TOPICS, makeQuestions, mixQuestions } from "./paperTopics";
import { keyBody, marksOf, paperBody, paperPage } from "./PaperSheet";
import "./QuestionPaper.css";

/* =========================================================
   QUESTION PAPER  (Home page)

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

const readChoice = () => {
  const saved = read(CHOICE_KEY, {});
  return {
    title: saved.title || "",
    school: saved.school || "",
    topics: Object.fromEntries(Object.entries(saved.topics || {}).filter(([id]) => TOPICS[id])),
  };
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
  const [choice, setChoice] = useState(readChoice);
  const [papers, setPapers] = useState(() => read(PAPERS_KEY, []).filter((paper) => paper.sections.every((section) => TOPICS[section.topic])));
  const [code, setCode] = useState(null); // the open paper
  const [subjectId, setSubjectId] = useState("maths");
  const [message, setMessage] = useState("");

  // every part of this page starts at the top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [code]);

  const paper = papers.find((item) => item.code === code);
  const ids = ORDER.filter((id) => choice.topics[id]);
  const subjects = subjectsOf(ids);
  const questions = ids.reduce((sum, id) => sum + choice.topics[id].count, 0);
  const marks = ids.reduce((sum, id) => sum + choice.topics[id].count * choice.topics[id].marks, 0);
  const usualTitle = subjects.length === 1 ? `${subjects[0].name} Test` : "Weekly Test";

  const change = (next) => {
    const all = { ...choice, ...next };
    setChoice(all);
    write(CHOICE_KEY, all);
  };

  const changeTopic = (id, value) => {
    const topics = { ...choice.topics };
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

  const make = () => {
    const next = {
      code: nextCode(subjects, papers),
      date: new Date().toISOString(),
      title: choice.title.trim() || usualTitle,
      school: choice.school.trim(),
      ...makeSections(ids.map((id) => ({ topic: id, ...choice.topics[id] }))),
    };
    store(next);
    setCode(next.code);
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

  const languages = (
    <div className="qpp-kind qpp-language" role="group" aria-label="Language of the questions">
      {[
        ["en", "English"],
        ["te", "Tenglish"],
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

  /* ---------- 1. the topics ---------- */

  const subject = PAPER_SUBJECTS.find((item) => item.id === subjectId);
  const chosenIn = (item) => ids.filter((id) => TOPICS[id].subject.id === item.id).length;

  return (
    <div className="new-page qpp-page qpp-setup">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>
      <h1>Question Paper</h1>

      <section className="qpp-card qpp-details">
        <label>
          Name of the test
          <input type="text" maxLength="40" value={choice.title} placeholder={ids.length ? usualTitle : "Maths Test"} onChange={(event) => change({ title: event.target.value })} />
        </label>
        <label>
          School (not necessary)
          <input type="text" maxLength="60" value={choice.school} placeholder="Empty: a line to write on" onChange={(event) => change({ school: event.target.value })} />
        </label>
        <div>
          <span>Questions in</span>
          {languages}
        </div>
      </section>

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

        <div className="qpp-quick">
          <button type="button" className="qpp-plain" onClick={chooseFirstPaper}>
            Same topics as MATHS-P02 (100 marks)
          </button>
          {ids.length > 0 && (
            <button type="button" className="qpp-plain" onClick={() => change({ topics: {} })}>
              Clear all topics
            </button>
          )}
        </div>

        {subject.groups.map((group) => (
          <div className="qpp-group" key={group.group}>
            <h2>{group.group}</h2>
            <div className="qpp-topics">
              {group.topics.map((topic) => (
                <Topic key={topic.id} topic={TOPICS[topic.id]} chosen={choice.topics[topic.id]} onChange={(value) => changeTopic(topic.id, value)} />
              ))}
            </div>
          </div>
        ))}
      </section>

      {papers.length > 0 && (
        <section className="qpp-card">
          <h2>My papers</h2>
          <ul className="qpp-papers">
            {papers.map((item) => (
              <li key={item.code}>
                <button type="button" className="qpp-open" onClick={() => setCode(item.code)}>
                  <b>{item.code}</b>
                  <span>
                    {item.title} · {marksOf(item)} marks · {new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </button>
                <button type="button" className="qpp-delete" aria-label={`Delete ${item.code}`} onClick={() => remove(item)}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="qpp-bottom">
        <span className="qpp-sum">
          {ids.length ? (
            <>
              <b>{marks}</b> marks · {words(questions, "question")} · {words(ids.length, "topic")}
            </>
          ) : (
            "Choose the topics"
          )}
        </span>
        <button type="button" className="qpp-main" disabled={!ids.length} onClick={make}>
          Make the paper →
        </button>
      </div>
    </div>
  );
}