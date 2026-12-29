import React, { useState } from "react";
import "./DatePracticeWorksheet.css"; // same look as the Date worksheet (styles only)
import { getLanguage } from "./appLanguage";
import { inAppLanguage } from "./questionText";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Avoids repeating a question until every different question for the
// level has been used (some levels only have a few possible questions).
function generateQuestions(count, level, language, makeQuestion) {
  const questions = [];
  let used = new Set();

  while (questions.length < count) {
    let question = makeQuestion(level, language);
    let tries = 0;

    while (used.has(question.prompt) && tries < 60) {
      question = makeQuestion(level, language);
      tries += 1;
    }

    // Every different question has been used: start a new round
    if (used.has(question.prompt)) {
      used = new Set();
    }

    used.add(question.prompt);
    questions.push(question);
  }

  return questions;
}

// Printed sheets have no answer choices: the child thinks and writes.
// Questions that already have a blank (____) are written on that blank;
// every other question gets an answer line.
const hasBlank = (prompt) => /_{3,}/.test(String(prompt));

function buildWorksheetHtml(questions, level, language, title, levelNames, columns = 1) {
  // the questions are in the language of the Home page button
  const languageLabel = getLanguage() === "en" ? "English" : "Tenglish";

  const levelLabel = `Level ${level} - ${levelNames[level]}`;

  const questionHtml = questions
    .map(
      (question, index) => `
        <article class="question">
          <div class="question-heading">
            <strong>${index + 1}.</strong>
            <span>${escapeHtml(inAppLanguage(question.prompt))}</span>
          </div>

          ${hasBlank(question.prompt) ? "" : `<div class="write-line"><strong>Answer:</strong><span></span></div>`}
        </article>
      `
    )
    .join("");

  const answerHtml = questions
    .map(
      (question, index) => `
        <div class="answer-item">
          <strong>${index + 1}.</strong>
          <span>${escapeHtml(question.answer)}</span>
        </div>
      `
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)} Worksheet</title>

<style>
  * {
    box-sizing: border-box;
  }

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
    background: #3288ca;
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
    color: #245d91;
    font-size: 27px;
  }

  .subtitle {
    text-align: center;
    color: #71809a;
    font-size: 15px;
    margin: 8px 0 24px;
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
    border-top: 1px solid #b6c7da;
    border-bottom: 1px solid #b6c7da;
    padding: 11px 0;
    margin-bottom: 18px;
    font-size: 14px;
    gap: 12px;
  }

  /* questions side by side (used by Simple Number Bonds) */
  .two-columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 14px;
  }

  .question {
    border: 1px solid #d9e4f0;
    border-radius: 9px;
    padding: 13px 15px;
    margin-bottom: 12px;
    break-inside: avoid;
    page-break-inside: avoid;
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
    color: #3288ca;
    min-width: 20px;
  }

  /* line to write the answer on */
  .write-line {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    margin: 14px 0 2px 30px;
    font-size: 15px;
  }

  .write-line strong {
    color: #3288ca;
  }

  .write-line span {
    width: min(100%, 260px);
    height: 24px;
    border-bottom: 1.5px solid #263b5c;
  }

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
    padding: 12px;
    border-bottom: 1px solid #dce5f0;
    font-size: 16px;
    display: flex;
    gap: 12px;
    break-inside: avoid;
  }

  .answer-item strong {
    color: #3288ca;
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

    .toolbar {
      display: none;
    }

    .page {
      width: auto;
      min-height: 0;
      margin: 0;
      padding: 0;
      box-shadow: none;
    }

    .answer-key {
      break-before: page;
      page-break-before: always;
    }
  }

  @media screen and (max-width: 850px) {
    .page {
      width: 100%;
      min-height: 0;
      padding: 20px;
      margin: 10px 0;
    }

    .question-heading {
      font-size: 16px;
    }
  }
</style>
</head>

<body>
  <div class="toolbar">
    <button onclick="window.print()">
      Print / Save as PDF
    </button>
  </div>

  <section class="page">
    <h1>${escapeHtml(title.toUpperCase())}</h1>

    <p class="subtitle">
      ${escapeHtml(levelLabel)}
    </p>

    <div class="student-info">
      <span>Name: __________________________</span>
      <span>Date: ______________</span>
    </div>

    <div class="worksheet-info">
      <span>Language: ${languageLabel}</span>
      <span>Questions: ${questions.length}</span>
    </div>

    ${columns === 2 ? `<div class="two-columns">${questionHtml}</div>` : questionHtml}
  </section>

  <section class="page answer-key">
    <h1>ANSWER KEY</h1>

    <p class="subtitle">
      ${escapeHtml(title)} - ${languageLabel}
    </p>

    <div class="answer-grid">
      ${answerHtml}
    </div>
  </section>
</body>
</html>`;
}

/* =========================================
   GRADE 2 PRINT QUESTIONS (Week, Month, Year)
   Same format as the Date worksheet, with Grade 2 questions.
   makeQuestion: (level) => { prompt, answer, options }
========================================= */

function Grade2Worksheet({
  level,
  onClose,
  makeQuestion,
  title,
  levelNames,
  columns = 1,
  language = "en",
}) {
  const [questionCount, setQuestionCount] = useState("10");
  const [error, setError] = useState("");

  const generateAndPrint = () => {
    const rawCount = questionCount.trim();
    const count = Number(rawCount);

    if (
      !/^[0-9]+$/.test(rawCount) ||
      !Number.isSafeInteger(count) ||
      count < 1 ||
      count > 100
    ) {
      setError("Enter a whole number between 1 and 100.");
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Please allow popups to print the worksheet.");
      return;
    }

    const questions = generateQuestions(
      count,
      level,
      language,
      makeQuestion
    );

    const html = buildWorksheetHtml(
      questions,
      level,
      language,
      title,
      levelNames,
      columns
    );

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
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="date-worksheet-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="date-worksheet-title"
      >
        <div className="date-worksheet-icon">
          🖨️
        </div>

        <h2 id="date-worksheet-title">
          {title} Worksheet
        </h2>

        <p className="date-worksheet-description">
          Create a printable worksheet with questions and an answer key. Answer choices are not printed, so the child writes each answer.
        </p>

        <div className="date-worksheet-language">
          Level {level} | Language:{" "}
          {getLanguage() === "en" ? "English" : "Tenglish"}
        </div>

        <label htmlFor="date-worksheet-count">
          How many questions do you want?
        </label>

        <input
          id="date-worksheet-count"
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

export default Grade2Worksheet;