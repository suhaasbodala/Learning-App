import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BoardPicture } from "./PictureBoard";
import { PictureChoice, QuestionVisual } from "./MixedVisuals";
import { AnalogClock } from "./ClockLevel1";
import { OBJECTS } from "./MoreLess";
import { Body, PartPicture } from "./MyBodyQuiz";
import { PARTS } from "./myBodyData";
import { MONEY_IMAGES } from "./mathsMixedQuestions";
import { TOPICS, colsOf } from "./paperTopics";
import PAPER_STYLE from "./paperStyle";

/* =========================================================
   QUESTION PAPER – how a paper and its answer key are drawn

   paperBody(paper, language, { change }) -> HTML of the paper
   keyBody(paper, language)               -> HTML of the answer key
   paperPage(title, body)                 -> a whole page to print
   paper.order = [[section, question], ...]: a mixed paper without
   sections. A paper without "order" is printed topic by topic.
   Picture, Money and Text are also used by the quiz (PaperQuiz.jsx).
   The look is in paperStyle.js. The shape of a question is
   explained in paperTopics.js.
========================================================= */

const letter = (i) => "abcdefghijklmnop"[i];
const LINE = <span className="qp-line" />;

// **₹25** is shown big and red
export const Text = ({ children }) =>
  String(children)
    .split("**")
    .map((part, i) => (i % 2 ? <b className="qp-red" key={i}>{part}</b> : part));

/* ---------- pictures ---------- */

export function Picture({ pic }) {
  if (pic.kind === "sheet") return <BoardPicture item={{ ...pic, label: "Picture" }} />;
  if (pic.kind === "file") return <img src={pic.src} alt="" />;
  if (pic.kind === "choice") return <PictureChoice image={pic.image} />;
  if (pic.kind === "visual") return <QuestionVisual visual={pic.visual} />;
  if (pic.kind === "baskets") {
    const object = OBJECTS.find((item) => item.name === pic.fruit);
    return <QuestionVisual visual={{ type: "baskets", countA: pic.countA, countB: pic.countB, object }} />;
  }
  if (pic.kind === "scaled") {
    return (
      <span className={`qp-size qp-size-${pic.size}`}>
        <Picture pic={pic.picture} />
      </span>
    );
  }
  if (pic.kind === "bodyPicture") return <PartPicture id={pic.id} />;
  if (pic.kind === "bodyArrow") return <Body part={PARTS.find((part) => part.id === pic.id)} arrow />;
  return null;
}

export const Money = ({ items }) => (
  <span className="qp-money">
    {items.map(({ value, kind }, i) => (
      <img key={i} className={kind === "note" ? "qp-note" : "qp-coin"} src={MONEY_IMAGES[`${kind}-${value}`]} alt={`₹${value}`} />
    ))}
  </span>
);

const Circle = () => <i className="qp-circle" />;

const Answer = ({ label = "Ans:" }) => (
  <div className="qp-answer">
    <b>{label}</b>
    {LINE}
  </div>
);

/* ---------- what is below the question ---------- */

function Below({ body, language, write, blank }) {
  switch (body.type) {
    case "options":
      // the blank in the question is the place for the answer
      if (write) return blank ? null : <Answer />;
      return (
        <div className={`qp-options ${body.options.some((option) => option[language].length > 16) ? "qp-options-long" : ""}`}>
          {body.options.map((option, i) => (
            <span key={i}>
              <Circle /> ({letter(i)}) {option[language]}
            </span>
          ))}
        </div>
      );

    case "yesno":
      return (
        <div className="qp-yesno">
          {(language === "te" ? ["Avunu", "Kaadhu"] : ["Yes", "No"]).map((word) => (
            <span key={word}>
              <Circle /> {word}
            </span>
          ))}
        </div>
      );

    case "sets":
      return (
        <div className="qp-sets">
          {body.sets.map((items, i) => (
            <div key={i}>
              <b>({letter(i)})</b>
              <Circle />
              <Money items={items} />
            </div>
          ))}
        </div>
      );

    case "pictures":
      return (
        <div className={`qp-pictures qp-pictures-${body.items.length}`}>
          {body.items.map((pic, i) => (
            <div key={i}>
              <span className="qp-tick">
                <Circle /> ({letter(i)})
              </span>
              <span className="qp-choice">
                <Picture pic={pic} />
              </span>
            </div>
          ))}
        </div>
      );

    case "sizes":
      return (
        <>
          <div className="qp-sizes">
            {body.items.map(({ letter: name, size }) => (
              <div key={name}>
                <span className={`qp-size qp-size-${size}`}>
                  <Picture pic={body.picture} />
                </span>
                <b>
                  {body.name} {name}
                </b>
              </div>
            ))}
          </div>
          <Answer />
        </>
      );

    case "order":
      return (
        <>
          <div className="qp-words">
            {body.items.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          {body.items.length > 4 ? (
            <div className="qp-order">
              {body.items.map((item, i) => (
                <div key={item}>
                  {i + 1}. {LINE}
                </div>
              ))}
            </div>
          ) : (
            <Answer />
          )}
        </>
      );

    case "blanks":
      return (
        <>
          <div className="qp-sequence">
            {body.sequence.map((part, i) => (part === null ? <i key={i} /> : <span key={i}>{part}</span>))}
          </div>
          <div className="qp-words">
            <small>Choose from:</small>
            {body.words.map((word) => (
              <span key={word}>{word}</span>
            ))}
          </div>
        </>
      );

    case "match": {
      const right = Array.isArray(body.right) ? body.right : body.right[language];
      return (
        <div className={`qp-match ${right.some((text) => text.length > 24) ? "qp-match-long" : ""}`}>
          {body.left.map((text, i) => (
            <React.Fragment key={text}>
              <span>
                <b>{i + 1}.</b> {text} <u />
              </span>
              <span>
                <u /> <b>({letter(i)})</b> {right[i]}
              </span>
            </React.Fragment>
          ))}
        </div>
      );
    }

    case "questions":
      return body.questions.map((question, i) => (
        <div className="qp-part" key={i}>
          <span>
            ({letter(i)}) {question[language]}
          </span>
          {LINE}
        </div>
      ));

    case "steps":
      return (
        <div className={`qp-steps ${body.ratio > 1.5 ? "qp-steps-wide" : ""}`}>
          {body.order.map((step, i) => (
            <div key={step}>
              <svg viewBox={`0 0 ${body.ratio * 100} 100`}>
                <image
                  href={body.src}
                  x={-(step % body.columns) * body.ratio * 100}
                  y={-Math.floor(step / body.columns) * 100}
                  width={body.columns * body.ratio * 100}
                  height={body.rows * 100}
                  preserveAspectRatio="none"
                />
              </svg>
              <span>
                ({letter(i)}) <em />
              </span>
            </div>
          ))}
        </div>
      );

    case "lines":
      return Array.from({ length: body.lines }, (_, i) => <span className="qp-long-line" key={i} />);

    case "emptyClock":
      return (
        <div className="mv-clock qp-empty-clock">
          <AnalogClock hour={12} minute={0} />
        </div>
      );

    default:
      return null;
  }
}

/* ---------- one question ---------- */

function Question({ question, number, language, marks, write, change, place, mixed, full }) {
  const { body, pic } = question;
  const text = question.p[language];
  const button = change && (
    <button type="button" className="qp-change" data-change={place} title="Another question">
      ↻ Change
    </button>
  );

  const wide = full ? "qp-full" : "";
  const worth = marks > 1 && <small className="qp-marks"> [{marks} marks]</small>;

  // one line: "1. (money)      Total = ₹ ____"
  if (body.type === "total") {
    return (
      <article className={`qp-question qp-total ${wide}`}>
        <b className="qp-number">{number}.</b>
        <Money items={body.items} />
        <b className="qp-sum">
          Total = ₹ {LINE}
          {mixed && worth}
        </b>
        {button}
      </article>
    );
  }

  if (body.type === "compare") {
    return (
      <article className={`qp-question ${mixed ? "qp-compare-mixed" : "qp-compare"} ${wide}`}>
        {mixed && (
          // no heading above it, so the question says what to do
          <p className="qp-text">
            <b className="qp-number">{number}.</b> {headingOf(TOPICS.compare, language)}
            {worth}
          </p>
        )}
        <div className="qp-compare">
          {!mixed && <b className="qp-number">{number}.</b>}
          <span>{body.left}</span>
          <em />
          <span>{body.right}</span>
        </div>
        {button}
      </article>
    );
  }

  // a photo stands beside its question, a drawing or a scene above the answers
  const beside = pic && ["sheet", "file", "bodyPicture", "bodyArrow"].includes(pic.kind) && body.type !== "questions";
  const picture = pic && (
    <div className={`qp-picture qp-picture-${pic.kind} ${body.type === "questions" ? "qp-scene" : ""}`}>
      <Picture pic={pic} />
    </div>
  );
  const heading = (
    <p className="qp-text">
      <b className="qp-number">{number}.</b> <Text>{text}</Text>
      {worth}
    </p>
  );
  const below = <Below body={body} language={language} write={write} blank={/_{3,}/.test(text)} />;

  return (
    <article className={`qp-question ${beside ? "qp-beside" : ""} ${wide}`}>
      {beside ? (
        <>
          {picture}
          <div>
            {heading}
            {below}
          </div>
        </>
      ) : (
        <>
          {heading}
          {picture}
          {below}
        </>
      )}
      {button}
    </article>
  );
}

/* ---------- the paper ---------- */

const headingOf = (topic, language) => (language === "en" && topic.headingEn) || topic.heading;
const plural = (count) => `${count} ${count === 1 ? "mark" : "marks"}`;

export const marksOf = (paper) =>
  paper.sections.reduce((sum, section) => sum + section.questions.length * section.marks, 0);

// a mixed paper has no sections: the marks stand beside the question
function mixedMarksText(sections) {
  const marks = [...new Set(sections.map((section) => section.marks))];
  if (marks.length === 1) return `Each question carries ${plural(marks[0])}.`;
  return `The marks are written beside the question.${marks.includes(1) ? " All other questions carry 1 mark each." : ""}`;
}

// "Section C: 5 marks for each question. All other questions carry 1 mark each."
function marksText(sections) {
  const usual = sections.map((section) => section.marks);
  const most = [...new Set(usual)].sort(
    (a, b) => usual.filter((mark) => mark === b).length - usual.filter((mark) => mark === a).length
  )[0];
  const other = sections
    .map((section, i) => ({ name: "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[i] || i + 1, marks: section.marks }))
    .filter((section) => section.marks !== most);
  if (!other.length) return `Each question carries ${plural(most)}.`;
  const groups = [...new Set(other.map((section) => section.marks))].map((marks) => {
    const names = other.filter((section) => section.marks === marks).map((section) => section.name);
    return `${names.length > 1 ? "Sections" : "Section"} ${names.join(", ")}: ${plural(marks)} for each question.`;
  });
  return `${groups.join(" ")} All other questions carry ${plural(
    most
  )} each.`;
}

const sectionName = (i) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[i] || String(i + 1);

function Paper({ paper, language, change }) {
  let number = 0;
  return (
    <>
      <header className="qp-head">
        <p>
          School: {paper.school ? <b>{paper.school}</b> : LINE}
        </p>
        <h1>{paper.title}</h1>
        <p>
          Paper code: <b className="qp-code">{paper.code}</b>
        </p>
        <div className="qp-student">
          <span className="qp-wide">Name: {LINE}</span>
          <span>Class: {LINE}</span>
          <span>Date: {LINE}</span>
          <span>
            Marks: {LINE} / {marksOf(paper)}
          </span>
        </div>
        <p className="qp-note-line">{(paper.order ? mixedMarksText : marksText)(paper.sections)}</p>
      </header>

      {paper.order && (
        <section className="qp-section">
          <div className="qp-list qp-cols-2">
            {paper.order.map(([s, i], at) => {
              const section = paper.sections[s];
              return (
                <Question
                  key={`${s}-${i}`}
                  question={section.questions[i]}
                  number={at + 1}
                  language={language}
                  marks={section.marks}
                  write={section.write}
                  change={change}
                  place={`${s}-${i}`}
                  mixed
                  full={colsOf(section) === 1}
                />
              );
            })}
          </div>
        </section>
      )}

      {!paper.order && paper.sections.map((section, s) => {
        const topic = TOPICS[section.topic];
        const cols = colsOf(section);
        return (
          <section className="qp-section" key={section.topic}>
            <h2>
              <b>{sectionName(s)}</b>
              <span>{headingOf(topic, language)}</span>
              <small>[{plural(section.questions.length * section.marks)}]</small>
            </h2>
            <div className={`qp-list qp-cols-${cols}`}>
              {section.questions.map((question, i) => {
                number += 1;
                return (
                  <Question
                    key={number}
                    question={question}
                    number={number}
                    language={language}
                    marks={section.marks}
                    write={section.write}
                    change={change}
                    place={`${s}-${i}`}
                  />
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}

/* ---------- the answer key ---------- */

function answerOf(question, language) {
  const text = question.a[language].replace(/\*\*/g, "");
  if (question.body.type !== "options") return text;
  const right = question.right || question.a.en;
  const i = question.body.options.findIndex((option) => option.en === right);
  return i < 0 ? text : `(${letter(i)}) ${text}`;
}

// in the "write" questions there are no letters on the paper
const keyText = (section, question, language) => (section.write ? question.a[language] : answerOf(question, language));

function AnswerKey({ paper, language }) {
  let number = 0;
  return (
    <>
      <header className="qp-head">
        <h1>Answer Key</h1>
        <p>
          {paper.title} – Paper code: <b className="qp-code">{paper.code}</b>
        </p>
      </header>
      {paper.order && (
        <section className="qp-section">
          <div className="qp-key-mixed">
            {paper.order.map(([s, i], at) => (
              <p key={`${s}-${i}`}>
                <b>{at + 1}.</b> {keyText(paper.sections[s], paper.sections[s].questions[i], language)}
              </p>
            ))}
          </div>
        </section>
      )}
      {!paper.order && paper.sections.map((section, s) => {
        const first = number + 1;
        const last = number + section.questions.length;
        const answers = section.questions.map((question) => {
          number += 1;
          return { number, text: keyText(section, question, language) };
        });
        const long = answers.some(({ text }) => text.length > 26);
        return (
          <section className="qp-section" key={section.topic}>
            <h2>
              <b>{sectionName(s)}</b>
              <span>{headingOf(TOPICS[section.topic], language)}</span>
              <small>(Q{first === last ? first : `${first}–${last}`})</small>
            </h2>
            <div className={`qp-key ${long ? "qp-key-long" : ""}`}>
              {answers.map((answer) => (
                <p key={answer.number}>
                  <b>{answer.number}.</b> {answer.text}
                </p>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}

export const paperBody = (paper, language, { change = false } = {}) =>
  renderToStaticMarkup(<Paper paper={paper} language={language} change={change} />);

export const keyBody = (paper, language) => renderToStaticMarkup(<AnswerKey paper={paper} language={language} />);

const safe = (text) => String(text).replace(/[&<>"]/g, (sign) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[sign]));

// print: with a button at the top, and the print window opens when
// all pictures are there. The title becomes the name of the PDF.
export const paperPage = (title, body, { print = false } = {}) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safe(title)}</title>
<base href="${safe(window.location.origin)}/" />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap" />
<style>${PAPER_STYLE}</style>
</head>
<body>
${
  print
    ? `<div class="qp-toolbar"><button onclick="window.print()">⬇ Save as PDF / Print</button><span>In the next window choose “Save as PDF”.</span></div>`
    : ""
}
<main class="qp-page">${body}</main>
${print ? `<script>window.addEventListener("load", function () { setTimeout(function () { window.print(); }, 400); });</script>` : ""}
</body>
</html>`;