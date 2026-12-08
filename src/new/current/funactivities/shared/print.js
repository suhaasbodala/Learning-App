// Prints only the element marked with className "fun-print" (the puzzle),
// not the rest of the Learning App. See the @media print rules in fun.css.
export function printPuzzle() {
  const html = document.documentElement;
  html.classList.add('fun-printing');
  const done = () => {
    html.classList.remove('fun-printing');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
  // Some browsers never fire afterprint; clean up anyway.
  setTimeout(done, 1500);
}
