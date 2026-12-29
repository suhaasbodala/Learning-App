import React, { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { buildPlan } from "./calendarMixedQuestions";
import { CALENDAR_BANK } from "./mixedBanks";
import { PictureChoice, QuestionVisual } from "./MixedVisuals";
import "./DatePracticeWorksheet.css"; // same look as the Date worksheet popup
import { inAppLanguage } from "./questionText";

/* =========================================
   CUSTOMIZED MIXED LEVEL – PRINT QUESTIONS
   Printable worksheet + answer key with questions from the
   chosen calendar levels.
   levelKeys: ["day-1", "week-3", ...]   language: "en" | "te"
========================================= */

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Spreads the questions evenly over the chosen levels and avoids
// repeating a question until every different one of that level is used.
function generateQuestions(count, levelKeys, language, groupByLevel, bank) {
  const makeMixedQuestion = bank.makeQuestion;

  let plan = buildPlan(levelKeys, count);

  if (groupByLevel) {
    plan = [...plan].sort(
      (a, b) => levelKeys.indexOf(a) - levelKeys.indexOf(b)
    );
  }

  const usedByLevel = {};

  return plan.map((key) => {
    // what makes two questions "the same" (prompt + picture + options)
    const signature = (question) =>
      question.kind === "mcq"
        ? `${question.prompt}|${JSON.stringify(question.visual || "")}|${
            question.optionImages
              ? question.options.map((option) => question.optionImages[option].src).join(",")
              : ""
          }`
        : question.kind === "blanks"
        ? question.sequence.map((part) => part.text ?? "_").join(",")
        : question.items.join(",");

    let used = usedByLevel[key] || new Set();
    let question = makeMixedQuestion(key, language);

    for (let tries = 0; used.has(signature(question)) && tries < 60; tries++) {
      question = makeMixedQuestion(key, language);
    }

    // every different question of this level is used: start again
    if (used.has(signature(question))) used = new Set();

    used.add(signature(question));
    usedByLevel[key] = used;

    return { key, ...question };
  });
}

const letter = (index) => String.fromCharCode(65 + index);

// React picture -> HTML for the printed page
const markup = (element) => renderToStaticMarkup(element);

// Grade 2 printed sheets have no answer choices: the child writes the answer
// on the blank in the question, or on an answer line.
function writeAnswerBody(question) {
  if (/_{3,}/.test(String(question.prompt))) return "";
  return `<div class="write-line"><strong>Answer:</strong><span></span></div>`;
}

function questionBody(question, bank) {
  if (bank && bank.id === "grade2" && question.kind === "mcq" && !question.optionImages) {
    return writeAnswerBody(question);
  }

  const visual = question.visual
    ? `<div class="visual">${markup(<QuestionVisual visual={question.visual} />)}</div>`
    : "";

  // PICTURE OPTIONS
  if (question.kind === "mcq" && question.optionImages) {
    return `${visual}
      <div class="picture-options">
        ${question.options
          .map(
            (option, index) => `
              <div class="picture-option">
                <span class="option-letter">${letter(index)}.</span>
                ${markup(<PictureChoice image={question.optionImages[option]} />)}
              </div>`
          )
          .join("")}
      </div>`;
  }

  // ARRANGE PICTURES: pictures are labelled A, B, C ... (no size names)
  if (question.kind === "arrange" && question.itemImages) {
    return `
      <div class="picture-options">
        ${question.items
          .map(
            (item, index) => `
              <div class="picture-option">
                <span class="option-letter">${letter(index)}.</span>
                ${markup(<PictureChoice image={question.itemImages[item]} />)}
              </div>`
          )
          .join("")}
      </div>
      <div class="order-lines">
        <div class="order-line"><strong>Order (write the letters):</strong><span></span></div>
      </div>`;
  }

  // MULTIPLE CHOICE
  if (question.kind === "mcq") {
    return `${visual}
      <div class="options">
        ${question.options
          .map(
            (option, index) => `
              <div class="option">
                <span class="option-letter">${letter(index)}.</span>
                <span>${escapeHtml(option)}</span>
              </div>`
          )
          .join("")}
      </div>`;
  }

  // FILL IN THE BLANKS
  if (question.kind === "blanks") {
    const sequence = question.sequence
      .map((part) =>
        part.text !== undefined
          ? `<span class="chip">${escapeHtml(part.text)}</span>`
          : `<span class="blank"></span>`
      )
      .join(`<span class="comma">,</span>`);

    return `
      <div class="sequence">${sequence}</div>
      <div class="word-box">
        <span class="word-box-title">Choose from:</span>
        ${question.options
          .map((option) => `<span class="word">${escapeHtml(option)}</span>`)
          .join("")}
      </div>`;
  }

  // ARRANGE IN ORDER
  return `
    <div class="word-box">
      ${question.items
        .map((item) => `<span class="word">${escapeHtml(item)}</span>`)
        .join("")}
    </div>
    <div class="order-lines ${question.items.length > 7 ? "order-lines-wide" : ""}">
      ${question.items
        .map(
          (_, index) =>
            `<div class="order-line"><strong>${index + 1}.</strong><span></span></div>`
        )
        .join("")}
    </div>`;
}

function answerText(question) {
  if (question.kind === "mcq" && question.optionImages) return `Picture ${question.answer}`;
  if (question.kind === "arrange" && question.itemImages) {
    return question.answer.map((item) => letter(question.items.indexOf(item))).join(", ");
  }
  if (question.kind === "mcq") return question.answer;
  if (question.kind === "blanks") return question.answers.join(", ");
  return question.answer.join(", ");
}

function buildWorksheetHtml(questions, levelKeys, language, bank) {
  const getLevelInfo = bank.getLevelInfo;
  const languageLabel = language === "en" ? "English" : "Telugu";

  const levelsHtml = levelKeys
    .map((key) => {
      const info = getLevelInfo(key);
      return `<span class="level-chip">${escapeHtml(
        `${info.label} – ${info.title}`
      )}</span>`;
    })
    .join("");

  const questionHtml = questions
    .map((question, index) => {
      const info = getLevelInfo(question.key);

      return `
        <article class="question">
          <div class="question-level">${escapeHtml(info.label)} · ${escapeHtml(
        info.title
      )}</div>
          <div class="question-heading">
            <strong>${index + 1}.</strong>
            <span>${escapeHtml(inAppLanguage(question.prompt))}</span>
          </div>
          ${questionBody(question, bank)}
        </article>`;
    })
    .join("");

  const answerHtml = questions
    .map(
      (question, index) => `
        <div class="answer-item">
          <strong>${index + 1}.</strong>
          <span>${escapeHtml(answerText(question))}</span>
        </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(bank.title)} Worksheet</title>
<base href="${escapeHtml(window.location.origin)}/" />

<style>
  * { box-sizing: border-box; }

  body {
    margin: 0;
    background: #eef3f9;
    color: #263b5c;
    font-family: Arial, "Noto Sans Telugu", sans-serif;
  }

  .toolbar {
    position: sticky;
    top: 0;
    z-index: 10;
    padding: 14px;
    background: white;
    border-bottom: 1px solid #dce5f0;
    text-align: center;
  }

  .toolbar button {
    background: #7546bd;
    color: white;
    border: none;
    padding: 12px 22px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: bold;
    cursor: pointer;
  }

  .page {
    width: 210mm;
    min-height: 297mm;
    margin: 20px auto;
    padding: 15mm;
    background: white;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  }

  h1 {
    margin: 0;
    text-align: center;
    color: #4b2a9b;
    font-size: 26px;
  }

  .subtitle {
    text-align: center;
    color: #71809a;
    font-size: 15px;
    margin: 8px 0 14px;
  }

  .levels {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
    margin-bottom: 20px;
  }

  .level-chip {
    padding: 4px 10px;
    border-radius: 999px;
    background: #f1e9fc;
    color: #4b2a9b;
    font-size: 12px;
    font-weight: bold;
  }

  .student-info {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    font-size: 15px;
    margin-bottom: 20px;
  }

  .worksheet-info {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #c9b8e6;
    border-bottom: 1px solid #c9b8e6;
    padding: 11px 0;
    margin-bottom: 18px;
    font-size: 14px;
    gap: 12px;
  }

  .question {
    border: 1px solid #e0d6f0;
    border-radius: 9px;
    padding: 11px 15px 13px;
    margin-bottom: 12px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .question-level {
    margin: 0 0 4px 30px;
    color: #8a72b8;
    font-size: 11px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .question-heading {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 17px;
    line-height: 1.5;
    font-weight: 600;
  }

  .question-heading strong {
    color: #7546bd;
    min-width: 20px;
  }

  .options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px 15px;
    margin: 10px 0 0 30px;
  }

  .option {
    display: flex;
    gap: 7px;
    align-items: center;
    font-size: 15px;
    padding: 3px 0;
  }

  .option-letter {
    color: #7546bd;
    font-weight: bold;
  }

  /* Fill in the blanks */
  .sequence {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 12px 0 0 30px;
  }

  .chip {
    padding: 6px 10px;
    border-radius: 6px;
    background: #f1e9fc;
    font-size: 15px;
    font-weight: bold;
  }

  .blank {
    display: inline-block;
    width: 110px;
    height: 30px;
    border-bottom: 2px solid #263b5c;
  }

  .comma {
    color: #8a72b8;
    font-weight: bold;
  }

  /* Word box (choices / items to arrange) */
  .word-box {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    margin: 12px 0 0 30px;
    padding: 8px 10px;
    border: 1px dashed #b9a5dc;
    border-radius: 8px;
  }

  .word-box-title {
    color: #71809a;
    font-size: 13px;
    font-weight: bold;
  }

  .word {
    padding: 3px 9px;
    border: 1px solid #c9b8e6;
    border-radius: 5px;
    font-size: 14px;
  }

  /* Arrange in order: lines to write the order */
  .order-lines {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 24px;
    margin: 14px 0 0 30px;
  }

  .order-lines-wide {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  /* line to write the answer on (Grade 2) */
  .write-line {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    margin: 14px 0 2px 30px;
    font-size: 15px;
  }

  .write-line strong {
    color: #7546bd;
  }

  .write-line span {
    width: min(100%, 260px);
    height: 24px;
    border-bottom: 1.5px solid #263b5c;
  }

  .order-line {
    display: flex;
    align-items: flex-end;
    gap: 6px;
    font-size: 14px;
  }

  .order-line strong {
    color: #7546bd;
    min-width: 22px;
  }

  .order-line span {
    flex: 1;
    height: 22px;
    border-bottom: 1px solid #263b5c;
  }

  /* ---------- pictures ---------- */
  .visual { margin: 12px 0 0 30px; }
  .visual img { max-width: 100%; }

  .mv-compare { display: flex; align-items: center; gap: 14px; }
  .mv-number { min-width: 64px; padding: 8px 12px; border-radius: 10px; background: #f1e9fc; font-size: 28px; font-weight: bold; text-align: center; }
  .mv-sign-box { width: 52px; height: 52px; border: 2px dashed #7546bd; border-radius: 10px; color: transparent; }

  .mv-clock { width: 170px; }
  .clock-face { display: block; width: 100%; height: auto; }
  .clock-outer-ring { fill: #fff; stroke: #c9d5e4; stroke-width: 5; }
  .clock-inner-face { fill: #fff; stroke: #edf1f6; stroke-width: 1.5; }
  .clock-major-tick { stroke: #52647b; stroke-width: 2.1; stroke-linecap: round; }
  .clock-minor-tick { stroke: #aab7c7; stroke-width: 1; stroke-linecap: round; }
  .clock-number { fill: #263a56; font-size: 17px; font-weight: 800; font-family: Arial, sans-serif; }
  .clock-hour-hand { stroke: #315d9b; stroke-width: 4.2; stroke-linecap: round; }
  .clock-minute-hand { stroke: #e05c54; stroke-width: 2.8; stroke-linecap: round; }
  .clock-center-pin { fill: #243b5b; stroke: #fff; stroke-width: 1.5; }

  .mv-money { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .mv-note { width: 96px; border-radius: 4px; }
  .mv-coin { width: 46px; }

  .mv-item { display: flex; align-items: center; gap: 18px; }
  .mv-item-picture { width: 110px; max-height: 110px; object-fit: contain; }
  .mv-item-price { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 12px; border: 1px solid #e8c48f; border-radius: 10px; font-weight: bold; }
  .mv-item-price strong { font-size: 22px; }
  .mv-item-price img { width: 70px; }

  .mv-baskets { display: grid; grid-template-columns: repeat(2, 200px); gap: 16px; }
  .mv-basket { display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .mv-basket-tag { font-size: 12px; font-weight: bold; text-transform: uppercase; color: #7a4a1c; }
  .ml-basket-svg { width: 100%; height: auto; }

  .mv-measure { width: 100%; max-width: 560px; }
  .vl2-measure-visual { display: flex; flex-direction: column; gap: 6px; padding: 10px; border: 1px dashed #c7dcfa; border-radius: 10px; }
  .vl2-object-picture { height: 80px; }
  .vl2-object-picture svg { width: 100%; height: 100%; overflow: visible; }
  .vl2-paperclip-svg { width: 100%; height: 34px; overflow: visible; }
  .vl2-measure-caption { font-size: 11px; color: #6d829e; text-align: center; }

  .mv-sequence { display: flex; align-items: center; gap: 8px; }
  .mv-sequence-row { display: flex; gap: 6px; }
  .mv-sequence-row img { width: 58px; height: 58px; object-fit: contain; border: 1px solid #e0d6f0; border-radius: 6px; }
  .mv-side { font-size: 11px; font-weight: bold; color: #7546bd; }

  .picture-options { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 12px 0 0 30px; }
  .picture-option { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px; border: 1px solid #e0d6f0; border-radius: 8px; }
  .mv-choice { display: flex; align-items: center; justify-content: center; width: 100%; height: 90px; overflow: hidden; }
  .mv-choice img { max-width: 100%; height: 100%; object-fit: contain; }
  .mv-choice-scaled img { width: 75%; height: 75%; }

  .answer-key {
    break-before: page;
    page-break-before: always;
  }

  .answer-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px 18px;
    margin-top: 25px;
  }

  .answer-item {
    padding: 10px 12px;
    border-bottom: 1px solid #e0d6f0;
    font-size: 15px;
    display: flex;
    gap: 12px;
    break-inside: avoid;
  }

  .answer-item strong {
    color: #7546bd;
  }

  @page {
    size: A4;
    margin: 12mm;
  }

  @media print {
    body {
      background: white;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .toolbar { display: none; }

    .page {
      width: auto;
      min-height: 0;
      margin: 0;
      padding: 0;
      box-shadow: none;
    }
  }

  @media screen and (max-width: 850px) {
    .page {
      width: 100%;
      min-height: 0;
      padding: 20px;
      margin: 10px 0;
    }

    .options,
    .order-lines,
    .order-lines-wide {
      grid-template-columns: 1fr;
    }

    .picture-options {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin-left: 0;
    }

    .visual {
      margin-left: 0;
    }

    .mv-baskets {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .sequence,
    .word-box,
    .options,
    .order-lines {
      margin-left: 0;
    }

    .answer-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
</head>

<body>
  <div class="toolbar">
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>

  <section class="page">
    <h1>${escapeHtml(bank.id === "calendar" ? "CALENDAR – CUSTOMIZED MIXED LEVEL" : bank.title.toUpperCase())}</h1>

    <p class="subtitle">Questions from the chosen levels</p>

    <div class="levels">${levelsHtml}</div>

    <div class="student-info">
      <span>Name: __________________________</span>
      <span>Date: ______________</span>
    </div>

    <div class="worksheet-info">
      <span>Language: ${languageLabel}</span>
      <span>Levels: ${levelKeys.length}</span>
      <span>Questions: ${questions.length}</span>
    </div>

    ${questionHtml}
  </section>

  <section class="page answer-key">
    <h1>ANSWER KEY</h1>

    <p class="subtitle">${escapeHtml(bank.title)} – ${languageLabel}</p>

    <div class="answer-grid">${answerHtml}</div>
  </section>
</body>
</html>`;
}

function CustomizedMixedWorksheet({ levelKeys, language, onClose, bank = CALENDAR_BANK }) {
  const [questionCount, setQuestionCount] = useState("10");
  const [groupByLevel, setGroupByLevel] = useState(false);
  const [error, setError] = useState("");

  const generateAndPrint = () => {
    const rawCount = questionCount.trim();
    const count = Number(rawCount);

    if (!/^[0-9]+$/.test(rawCount) || count < 1 || count > 100) {
      setError("Enter a whole number between 1 and 100.");
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Please allow popups to print the worksheet.");
      return;
    }

    const questions = generateQuestions(count, levelKeys, language, groupByLevel, bank);
    const html = buildWorksheetHtml(questions, levelKeys, language, bank);

    setError("");

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
  };

  return (
    <div
      className="date-worksheet-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="date-worksheet-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cml-worksheet-title"
      >
        <div className="date-worksheet-icon">🖨️</div>

        <h2 id="cml-worksheet-title">{bank.title} Worksheet</h2>

        <p className="date-worksheet-description">
          Create a printable worksheet with questions from your chosen levels
          and an answer key.
        </p>

        <div className="date-worksheet-language">
          {levelKeys.length} level{levelKeys.length === 1 ? "" : "s"} |
          Language: {language === "en" ? "English" : "Telugu"}
        </div>

        <label htmlFor="cml-worksheet-count">
          How many questions do you want?
        </label>

        <input
          id="cml-worksheet-count"
          type="number"
          min="1"
          max="100"
          step="1"
          value={questionCount}
          onChange={(event) => {
            setQuestionCount(event.target.value);
            setError("");
          }}
        />

        <p className="date-worksheet-hint">
          Enter a number between 1 and 100.
        </p>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            margin: "4px 0 12px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={groupByLevel}
            onChange={(event) => setGroupByLevel(event.target.checked)}
            style={{ width: "18px", height: "18px", margin: 0 }}
          />
          Group questions by level (instead of mixing them)
        </label>

        {error && (
          <p className="date-worksheet-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          className="date-worksheet-generate"
          onClick={generateAndPrint}
        >
          🖨️ Generate Worksheet
        </button>

        <button
          type="button"
          className="date-worksheet-cancel"
          onClick={onClose}
        >
          Cancel
        </button>
      </section>
    </div>
  );
}

export default CustomizedMixedWorksheet;