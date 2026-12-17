// Prints only the puzzle (the element with class "fun-print"), on ONE page.
// The puzzle is copied into a fixed-width sheet at the end of <body>; fun.css
// styles that sheet as a worksheet and hides everything else while printing.
// If the sheet is taller than one page, it is shrunk to fit.

// Printable height of the smaller paper size (US Letter, 1.2 cm margins),
// at the sheet's 680px width, with a little room to spare.
const MAX_HEIGHT_PX = 900;

export function printPuzzle() {
  const source = document.querySelector('.fun-print');
  if (!source) {
    window.print();
    return;
  }
  document.querySelectorAll('.fun-print-sheet').forEach((old) => old.remove());

  const sheet = document.createElement('div');
  sheet.className = 'fun-root fun-print-sheet';
  sheet.appendChild(source.cloneNode(true));
  document.body.appendChild(sheet);

  const height = sheet.scrollHeight;
  if (height > MAX_HEIGHT_PX) sheet.style.zoom = String(MAX_HEIGHT_PX / height);

  const html = document.documentElement;
  html.classList.add('fun-printing');
  let cleaned = false;
  const done = () => {
    if (cleaned) return;
    cleaned = true;
    html.classList.remove('fun-printing');
    sheet.remove();
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
  // Phones and some browsers return from print() before printing or never fire afterprint.
  setTimeout(done, 60000);
}
