import React, { useState } from "react";
import "./MentalMathWorksheet.css";

/* =========================================================
   PRINT QUESTIONS for the Mental Math activities
   (Bonds up to 5 & 10, Bonds up to 20, Doubles, Crossword)

   kind="equations": makeQuestion(level) → { text: "3 + ____ = 7", answer: 4 }
   kind="crossword": createPuzzle(max, usedShapes) → crossword puzzle

   Opens a printable sheet in a new window in the same style as
   the other worksheets: one question per box (the child writes the answer),
   Name / Date lines and (optionally) an answer key page.
========================================================= */

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

// Same page look as the other worksheets (Date, Grade 2, Simple Number Bonds):
// a toolbar with a Print button, A4 pages, one question per box, answer key page.
// (No A–D choices here: the child writes the missing number.)
const SHEET_STYLE = `
  * { box-sizing: border-box; }
  body { margin: 0; background: #eef3f9; color: #263b5c; font-family: Arial, "Noto Sans Telugu", sans-serif; }
  .toolbar { position: sticky; top: 0; z-index: 10; padding: 14px; background: white; border-bottom: 1px solid #dce5f0; text-align: center; }
  .toolbar button { background: #3288ca; color: white; border: none; padding: 12px 22px; border-radius: 8px; font-size: 15px; font-weight: bold; cursor: pointer; }
  .page { width: 210mm; min-height: 297mm; margin: 20px auto; padding: 15mm; background: white; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  h1 { margin: 0; text-align: center; color: #245d91; font-size: 27px; }
  .subtitle { text-align: center; color: #71809a; font-size: 15px; margin: 8px 0 24px; }
  .student-info { display: flex; justify-content: space-between; gap: 15px; font-size: 15px; margin-bottom: 20px; }
  .worksheet-info { display: flex; justify-content: space-between; border-top: 1px solid #b6c7da; border-bottom: 1px solid #b6c7da; padding: 11px 0; margin-bottom: 18px; font-size: 14px; gap: 12px; }
  .question { border: 1px solid #d9e4f0; border-radius: 9px; padding: 13px 15px; margin-bottom: 12px; break-inside: avoid; page-break-inside: avoid; }
  .question-heading { display: flex; align-items: flex-start; gap: 10px; font-size: 19px; line-height: 1.5; font-weight: 600; }
  .question-heading strong { color: #3288ca; min-width: 24px; }
  .options { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px 15px; margin: 10px 0 0 34px; }
  .option { display: flex; gap: 7px; align-items: center; font-size: 16px; padding: 3px 0; }
  .option-letter { color: #3288ca; font-weight: bold; }
  .two-columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 14px; }
  .two-columns .question { margin-bottom: 12px; }
  .answer-key { break-before: page; page-break-before: always; }
  .answer-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 18px; margin-top: 25px; }
  .answer-item { padding: 12px; border-bottom: 1px solid #dce5f0; font-size: 16px; display: flex; gap: 12px; break-inside: avoid; }
  .answer-item strong { color: #3288ca; }
  .puzzle { display: flex; flex-direction: column; align-items: center; }
  .puzzle .question-heading { align-self: flex-start; margin-bottom: 10px; }
  /* crossword: every square (numbers and + / = signs) is a box,
     joined to its neighbours like a real crossword */
  .grid { display: grid; gap: 0; margin: 6px auto 4px; }
  .cell { width: 44px; height: 44px; margin: -1px; display: flex; align-items: center; justify-content: center; border: 2px solid #3f3f46; background: #fff; font-size: 21px; font-weight: 700; color: #2f2f37; }
  .sym { font-size: 20px; color: #3f3f46; background: #f7f7fa; }
  .fill { color: #c62828; }
  @page { size: A4; margin: 12mm; }
  @media print {
    body { background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .toolbar { display: none; }
    .page { width: auto; min-height: 0; margin: 0; padding: 0; box-shadow: none; }
    .answer-key { break-before: page; page-break-before: always; }
  }
  @media screen and (max-width: 850px) {
    .page { width: 100%; min-height: 0; padding: 20px; margin: 10px 0; }
    .options { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
`;

const pageHead = (title, levelName, countLabel) => `
  <h1>${escapeHtml(title.toUpperCase())}</h1>
  <p class="subtitle">${escapeHtml(levelName)}</p>
  <div class="student-info">
    <span>Name: __________________________</span>
    <span>Date: ______________</span>
  </div>
  <div class="worksheet-info">
    <span>Mental Math</span>
    <span>${escapeHtml(countLabel)}</span>
  </div>`;

function equationsHtml({ title, levelName, questions, withKey }) {
  const list = questions
    .map(
      (item, index) => `
      <article class="question">
        <div class="question-heading"><strong>${index + 1}.</strong><span>${escapeHtml(item.text)}</span></div>
      </article>`
    )
    .join("");
  const key = withKey
    ? `<section class="page answer-key">
         <h1>ANSWER KEY</h1>
         <p class="subtitle">${escapeHtml(title)} - ${escapeHtml(levelName)}</p>
         <div class="answer-grid">${questions
           .map((item, index) => `<div class="answer-item"><strong>${index + 1}.</strong><span>${escapeHtml(item.answer)}</span></div>`)
           .join("")}</div>
       </section>`
    : "";
  return `<section class="page">${pageHead(title, levelName, `Questions: ${questions.length}`)}<div class="two-columns">${list}</div></section>${key}`;
}

function puzzleGrid(puzzle, showAnswers) {
  const cells = Object.values(puzzle.cells)
    .map((cell) => {
      const blank = puzzle.blankIds.has(cell.id);
      const text = blank ? (showAnswers ? `<span class="fill">${cell.answer}</span>` : "") : cell.answer;
      return `<div class="cell" style="grid-row:${cell.row + 1};grid-column:${cell.col + 1}">${text}</div>`;
    })
    .join("");
  const symbols = puzzle.symbols
    .map(
      (item) =>
        `<div class="cell sym" style="grid-row:${item.row + 1};grid-column:${item.col + 1}">${escapeHtml(item.symbol)}</div>`
    )
    .join("");
  return `<div class="grid" style="grid-template-columns:repeat(${puzzle.cols}, 42px);grid-template-rows:repeat(${puzzle.rows}, 42px)">${cells}${symbols}</div>`;
}

function crosswordHtml({ title, levelName, puzzles, withKey }) {
  const box = (puzzle, index, answers) => `
    <article class="question puzzle">
      <div class="question-heading"><strong>${index + 1}.</strong><span>Fill in the empty boxes so every line across and down is correct.</span></div>
      ${puzzleGrid(puzzle, answers)}
    </article>`;
  const key = withKey
    ? `<section class="page answer-key">
         <h1>ANSWER KEY</h1>
         <p class="subtitle">${escapeHtml(title)} - ${escapeHtml(levelName)}</p>
         ${puzzles.map((puzzle, index) => box(puzzle, index, true)).join("")}
       </section>`
    : "";
  return `<section class="page">${pageHead(title, levelName, `Crosswords: ${puzzles.length}`)}${puzzles
    .map((puzzle, index) => box(puzzle, index, false))
    .join("")}</section>${key}`;
}

function openSheet(title, body) {
  const win = window.open("", "_blank");
  if (!win) {
    window.alert("Please allow pop-ups for this site to print the questions.");
    return;
  }
  win.document.open();
  win.document.write(
    `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${escapeHtml(title)} Worksheet</title><style>${SHEET_STYLE}</style></head><body><div class="toolbar"><button onclick="window.print()">Print / Save as PDF</button></div>${body}</body></html>`
  );
  win.document.close();
  win.focus();
}

// a set of different questions (repeats only if the level has too few)
function makeQuestionSet(makeQuestion, level, count) {
  const seen = new Set();
  const list = [];
  let tries = 0;
  while (list.length < count && tries < count * 60) {
    tries += 1;
    const item = makeQuestion(level);
    if (seen.has(item.text) && tries < count * 40) continue;
    seen.add(item.text);
    list.push(item);
  }
  return list;
}

export function PrintQuestionsButton({ onClick }) {
  return (
    <button type="button" className="mmw-print-button" onClick={onClick}>
      🖨️ Print Questions
    </button>
  );
}

function MentalMathWorksheet({
  title,
  levels,
  defaultLevel,
  kind = "equations",
  makeQuestion,
  createPuzzle,
  onClose,
}) {
  const crossword = kind === "crossword";
  const counts = crossword ? [1, 2, 4, 6] : [10, 20, 30, 40, 50];
  const [level, setLevel] = useState(defaultLevel || levels[0].value);
  const [count, setCount] = useState(crossword ? 2 : 20);
  const [withKey, setWithKey] = useState(true);

  const levelName = levels.find((item) => String(item.value) === String(level))?.label || "";

  const generate = () => {
    if (crossword) {
      const used = new Set();
      const puzzles = [];
      for (let i = 0; i < count; i += 1) {
        const puzzle = createPuzzle(Number(level), used);
        if (!puzzle) break;
        used.add(puzzle.signature);
        puzzles.push(puzzle);
      }
      openSheet(title, crosswordHtml({ title, levelName, puzzles, withKey }));
    } else {
      const questions = makeQuestionSet(makeQuestion, level, count);
      openSheet(title, equationsHtml({ title, levelName, questions, withKey }));
    }
    onClose();
  };

  return (
    <div className="mmw-overlay" role="dialog" aria-modal="true" aria-label="Print questions">
      <div className="mmw-dialog">
        <h2>🖨️ Print {title}</h2>

        <label className="mmw-field">
          Level
          <select value={level} onChange={(event) => setLevel(event.target.value)}>
            {levels.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="mmw-field">
          {crossword ? "How many crosswords?" : "How many questions?"}
          <div className="mmw-counts">
            {counts.map((value) => (
              <button
                key={value}
                type="button"
                className={`mmw-count ${count === value ? "mmw-count-on" : ""}`}
                onClick={() => setCount(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <label className="mmw-check">
          <input type="checkbox" checked={withKey} onChange={(event) => setWithKey(event.target.checked)} />
          Add an answer key on the last page
        </label>

        <div className="mmw-actions">
          <button type="button" className="mmw-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="mmw-generate" onClick={generate}>
            Make Worksheet
          </button>
        </div>
      </div>
    </div>
  );
}

export default MentalMathWorksheet;