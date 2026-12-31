/* =========================================================
   QUESTION PAPER – the look (the same as the paper MATHS-P02)
   Used by the preview in the app and by the printed page.
========================================================= */

const PAPER_STYLE = `
* { box-sizing: border-box; }
body { margin: 0; background: #e9edf4; color: #1b2436; font: 15px/1.45 "Nunito", "Segoe UI", Arial, "Noto Sans Telugu", sans-serif;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; }
p, h1, h2 { margin: 0; }
img, svg { display: block; max-width: 100%; }

.qp-toolbar { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; justify-content: center; gap: 14px; flex-wrap: wrap;
  padding: 12px; background: #fff; border-bottom: 1px solid #d5dce8; color: #4a566e; }
.qp-toolbar button { padding: 11px 22px; color: #fff; background: #1d3557; border: 0; border-radius: 10px; font: inherit; font-weight: 800; cursor: pointer; }

.qp-page { width: 210mm; max-width: 100%; margin: 18px auto; padding: 12mm; background: #fff; box-shadow: 0 6px 24px rgba(20,30,60,.14); }

/* ---------- top box ---------- */
.qp-head { padding: 12px 14px; border: 2px solid #1d3557; border-radius: 12px; text-align: center; font-size: 14px; }
.qp-head h1 { margin: 4px 0; color: #1d3557; font-size: 30px; font-weight: 800; line-height: 1.2; }
.qp-code { padding: 2px 9px; color: #fff; background: #1d3557; border-radius: 5px; font-family: Consolas, "Courier New", monospace; letter-spacing: 1px; }
.qp-head > p .qp-line { width: 260px; }
.qp-student { display: flex; gap: 14px; margin: 12px 0 8px; text-align: left; }
.qp-student > span { display: flex; align-items: flex-end; gap: 5px; white-space: nowrap; }
.qp-student .qp-line { flex: 1; min-width: 62px; }
.qp-student .qp-wide { flex: 1; }
.qp-note-line { color: #4a566e; font-size: 12.5px; }

.qp-line { display: inline-block; min-width: 60px; height: 1em; border-bottom: 1.4px solid #1b2436; }

/* ---------- sections ---------- */
.qp-section { margin-top: 18px; }
.qp-section h2 { display: flex; align-items: center; gap: 10px; margin-bottom: 9px; padding-bottom: 6px; border-bottom: 2px solid #1d3557;
  color: #1d3557; font-size: 19px; font-weight: 800; break-after: avoid; page-break-after: avoid; }
.qp-section h2 > b { min-width: 28px; padding: 1px 7px; color: #fff; background: #e63946; border-radius: 6px; text-align: center; font-size: 16px; }
.qp-section h2 > span { flex: 1; line-height: 1.25; }
.qp-section h2 > small { color: #4a566e; font-size: 13px; font-weight: 600; white-space: nowrap; }

.qp-list { display: grid; gap: 9px; grid-template-columns: minmax(0, 1fr); }
.qp-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.qp-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.qp-full { grid-column: 1 / -1; }

.qp-question { position: relative; min-width: 0; padding: 10px 12px; border: 1.3px dashed #8d99ae; border-radius: 9px;
  break-inside: avoid; page-break-inside: avoid; }
.qp-text { font-size: 16px; font-weight: 600; }
.qp-number { color: #1d3557; }
.qp-red { color: #e63946; font-size: 1.15em; }
.qp-marks { color: #e63946; font-size: 13px; font-weight: 800; white-space: nowrap; }
.qp-circle { display: inline-block; flex: none; width: 19px; height: 19px; border: 1.8px solid #1b2436; border-radius: 50%; vertical-align: -4px; }

.qp-answer { display: flex; align-items: flex-end; gap: 8px; margin-top: 16px; font-size: 14.5px; }
.qp-answer .qp-line { flex: 1; }
.qp-long-line { display: block; height: 34px; border-bottom: 1.3px solid #1b2436; }

/* ---------- tick ---------- */
.qp-options { display: flex; flex-wrap: wrap; gap: 9px 26px; margin-top: 9px; }
.qp-options span, .qp-yesno span { display: inline-flex; align-items: center; gap: 7px; }
.qp-options-long { flex-direction: column; }
.qp-yesno { display: grid; gap: 9px; margin-top: 9px; font-weight: 700; }

/* ---------- money ---------- */
.qp-money { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.qp-note { width: 82px; border-radius: 3px; }
.qp-coin { width: 42px; height: 42px; object-fit: contain; }
.qp-total { display: flex; align-items: center; gap: 12px; padding: 6px 12px; }
.qp-total .qp-money { flex: 1; }
.qp-sum { white-space: nowrap; }
.qp-sum .qp-line { width: 62px; }
.qp-sets { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin-top: 9px; }
.qp-sets > div { position: relative; min-height: 92px; padding: 34px 8px 8px; border: 1px solid #8d99ae; border-radius: 7px; }
.qp-sets > div > b { position: absolute; left: 9px; top: 7px; }
.qp-sets > div > .qp-circle { position: absolute; right: 9px; top: 8px; }
.qp-sets .qp-note { width: 68px; }
.qp-sets .qp-coin { width: 34px; height: 34px; }

/* ---------- pictures ---------- */
.qp-beside { display: flex; gap: 13px; align-items: center; }
.qp-beside > div:not(.qp-picture) { flex: 1; min-width: 0; }
.qp-beside > .qp-picture { flex: none; width: 122px; height: 112px; }
.qp-picture > svg, .qp-picture > img { width: 100%; height: 100%; object-fit: contain; }
.qp-beside > .qp-picture-bodyArrow, .qp-beside > .qp-picture-bodyPicture { height: 150px; }
.qp-picture-visual, .qp-picture-baskets { margin-top: 10px; }
.qp-scene { margin: 10px auto; }
.qp-scene > img { width: auto; height: auto; max-height: 95mm; margin: 0 auto; border-radius: 8px; }

.qp-pictures { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; margin-top: 9px; }
.qp-pictures-2, .qp-pictures-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.qp-pictures > div { min-width: 0; padding: 7px; border: 1px solid #8d99ae; border-radius: 7px; }
.qp-tick { display: flex; align-items: center; gap: 7px; font-weight: 700; }
.qp-choice { display: flex; align-items: center; justify-content: center; height: 104px; margin-top: 5px; overflow: hidden; }
.qp-choice > img, .qp-choice > svg { width: 100%; height: 100%; object-fit: contain; }
.mv-choice { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }
.mv-choice img { width: auto; max-width: 100%; height: 100%; object-fit: contain; }
.mv-choice-scaled img { width: 75%; height: 75%; }

.qp-sizes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
.qp-sizes > div { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 7px; height: 172px; text-align: center; font-size: 14px; }
.qp-size { display: flex; align-items: flex-end; justify-content: center; }
.qp-size > img, .qp-size > svg { width: 100%; height: 100%; object-fit: contain; object-position: bottom; }
.qp-size-1 { width: 34%; height: 47px; } .qp-size-2 { width: 54%; height: 76px; }
.qp-size-3 { width: 76%; height: 107px; } .qp-size-4 { width: 100%; height: 141px; }

.qp-choice { align-items: flex-end; }
.qp-choice > .qp-size { max-width: 100%; }
.qp-choice > .qp-size-1 { height: 30%; } .qp-choice > .qp-size-2 { height: 52%; } .qp-choice > .qp-size-3 { height: 75%; } .qp-choice > .qp-size-4 { height: 100%; }

.qp-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }
.qp-steps > div { padding: 6px; border: 1px solid #8d99ae; border-radius: 7px; break-inside: avoid; }
.qp-steps svg { width: 100%; overflow: hidden; border-radius: 4px; }
.qp-steps span { display: flex; align-items: center; justify-content: space-between; margin-top: 6px; font-weight: 700; }
.qp-steps em { width: 40px; height: 32px; border: 1.8px solid #1b2436; border-radius: 5px; }

/* ---------- words ---------- */
.qp-words { display: flex; flex-wrap: wrap; align-items: center; gap: 7px 9px; margin-top: 10px; }
.qp-words span { padding: 3px 12px; border: 1px solid #8d99ae; border-radius: 6px; font-weight: 700; }
.qp-words small { color: #4a566e; }
.qp-order { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 16px; margin-top: 16px; }
.qp-order > div { display: flex; align-items: flex-end; gap: 5px; }
.qp-order .qp-line { flex: 1; }
.qp-sequence { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; margin-top: 12px; }
.qp-sequence span { padding: 3px 9px; background: #edf1f8; border-radius: 6px; font-weight: 700; }
.qp-sequence i { width: 96px; height: 27px; border-bottom: 1.5px solid #1b2436; }
.qp-match { display: grid; grid-template-columns: 1fr 1fr; gap: 15px 130px; margin: 14px 6px 6px; }
.qp-match-long { grid-template-columns: 1fr 1.9fr; gap: 15px 80px; }
.qp-match span { display: flex; align-items: center; gap: 7px; }
.qp-match span:nth-child(odd) { justify-content: flex-start; }
.qp-match u { flex: none; width: 8px; height: 8px; background: #1b2436; border-radius: 50%; }
.qp-match span:nth-child(odd) u { margin-left: auto; }
.qp-part { margin-top: 9px; }
.qp-part .qp-line { display: block; width: 100%; height: 27px; }

.qp-compare { display: flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 700; }
.qp-compare .qp-number { font-size: 16px; }
.qp-compare-mixed .qp-compare { margin: 9px 0 0 22px; }
.qp-compare span { min-width: 34px; text-align: center; }
.qp-compare em { width: 40px; height: 36px; border: 1.8px solid #1b2436; border-radius: 6px; }

/* ---------- drawings from the activities ---------- */
.mv-clock { width: 150px; margin: 4px auto 0; }
.clock-face { display: block; width: 100%; height: auto; }
.clock-outer-ring { fill: #fff; stroke: #5b6b85; stroke-width: 4; }
.clock-inner-face { fill: #fff; stroke: #edf1f6; stroke-width: 1.5; }
.clock-major-tick { stroke: #1b2436; stroke-width: 2.1; stroke-linecap: round; }
.clock-minor-tick { stroke: #7d8aa0; stroke-width: 1; stroke-linecap: round; }
.clock-number { fill: #1b2436; font-size: 17px; font-weight: 800; font-family: Arial, sans-serif; }
.clock-hour-hand { stroke: #1d3557; stroke-width: 4.6; stroke-linecap: round; }
.clock-minute-hand { stroke: #e63946; stroke-width: 2.8; stroke-linecap: round; }
.clock-center-pin { fill: #1b2436; stroke: #fff; stroke-width: 1.5; }
.qp-empty-clock .clock-hour-hand, .qp-empty-clock .clock-minute-hand { display: none; }

.mv-money { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.mv-note { width: 92px; border-radius: 4px; } .mv-coin { width: 44px; }
.mv-item { display: flex; align-items: center; gap: 18px; }
.mv-item-picture { width: 96px; max-height: 96px; object-fit: contain; }
.mv-item-price { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 7px 12px; border: 1px solid #8d99ae; border-radius: 9px; font-weight: 700; }
.mv-item-price strong { font-size: 21px; } .mv-item-price img { width: 70px; }
.mv-baskets { display: grid; grid-template-columns: repeat(2, 200px); justify-content: center; gap: 30px; }
.mv-basket { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.mv-basket-tag { font-weight: 800; } .ml-basket-svg { width: 100%; height: auto; }
.mv-measure { max-width: 560px; }
.vl2-measure-visual { display: flex; flex-direction: column; gap: 5px; padding: 8px; }
.vl2-object-picture { height: 78px; } .vl2-object-picture svg { width: 100%; height: 100%; overflow: visible; }
.vl2-paperclip-svg { width: 100%; height: 34px; overflow: visible; }
.vl2-measure-caption { font-size: 12px; color: #4a566e; text-align: center; }
.mv-sequence { display: flex; align-items: center; justify-content: center; gap: 9px; }
.mv-sequence-row { display: flex; gap: 7px; }
.mv-sequence-row img { width: 74px; height: 74px; object-fit: contain; border: 1px solid #c3cad8; border-radius: 6px; }
.mv-side { font-size: 12px; font-weight: 800; }
.mb-arrow path { fill: #e63946; stroke: #fff; paint-order: stroke; }

/* ---------- answer key ---------- */
.qp-key { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px 20px; }
.qp-key-long { grid-template-columns: minmax(0, 1fr); }
.qp-key p, .qp-key-mixed p { break-inside: avoid; } .qp-key b, .qp-key-mixed b { color: #1d3557; }
.qp-key-mixed { columns: 2; column-gap: 26px; }
.qp-key-mixed p { margin-bottom: 6px; }

/* ---------- only in the app ---------- */
.qp-change { position: absolute; right: 6px; bottom: 6px; padding: 5px 11px; color: #1d3557; background: #eef3fb; border: 1px solid #b7c3d9;
  border-radius: 999px; font: 700 12.5px "Nunito", "Segoe UI", sans-serif; cursor: pointer; }
.qp-change:hover { color: #fff; background: #1d3557; }
.qp-total .qp-change { position: static; }

@page { size: A4; margin: 11mm; }
@media print {
  body { background: #fff; }
  .qp-toolbar, .qp-change { display: none !important; }
  .qp-page { width: auto; margin: 0; padding: 0; box-shadow: none; }
}
@media screen and (max-width: 640px) {
  .qp-page { margin: 0; padding: 12px; }
  .qp-cols-2, .qp-cols-3 { grid-template-columns: minmax(0, 1fr); }
  .qp-student { flex-wrap: wrap; } .qp-student .qp-wide { flex-basis: 100%; }
  .qp-pictures { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .qp-match { column-gap: 40px; } .qp-note { width: 60px; } .qp-sets .qp-note { width: 46px; }
  .qp-total { flex-wrap: wrap; } .mv-baskets { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mv-sequence-row img { width: 46px; height: 46px; }
}
`;

export default PAPER_STYLE;