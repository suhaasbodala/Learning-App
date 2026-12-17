// Prepositions game: Telugu instructions such as "సోఫా పైన బాల్ పెట్టు" (Sofa paina ball pettu).
// The child drags the toy to the right place in the room.

export const PLACES = {
  sofa: { te: 'సోఫా', rom: 'Sofa', en: 'the sofa', teKi: 'సోఫాకి', romKi: 'Sofa ki' },
  table: { te: 'టేబుల్', rom: 'Table', en: 'the table', teKi: 'టేబుల్‌కి', romKi: 'Table ki' },
  box: { te: 'పెట్టె', rom: 'Pette', en: 'the box', teKi: 'పెట్టెకి', romKi: 'Pette ki' },
};

export const TOYS = {
  ball: { te: 'బాల్', rom: 'ball', en: 'the ball' },
  teddy: { te: 'టెడ్డీ', rom: 'teddy', en: 'the teddy' },
  book: { te: 'పుస్తకం', rom: 'pustakam', en: 'the book' },
  apple: { te: 'ఆపిల్', rom: 'apple', en: 'the apple' },
};

export const PREPS = {
  on: { te: 'పైన', rom: 'paina', en: 'on' },
  under: { te: 'కింద', rom: 'kinda', en: 'under' },
  in: { te: 'లోపల', rom: 'lopala', en: 'in' },
  beside: { te: 'పక్కన', rom: 'pakkana', en: 'next to' },
  behind: { te: 'వెనక', rom: 'venaka', en: 'behind' },
  front: { te: 'ముందు', rom: 'mundu', en: 'in front of' },
  between: { te: 'మధ్యలో', rom: 'madhyalo', en: 'between' },
};

// Which words each level uses.
export const LEVEL_PREPS = {
  1: ['on', 'under', 'in', 'beside'],
  2: ['on', 'under', 'in', 'beside', 'behind', 'front', 'between'],
};

// Every instruction that makes sense in the room.
const TARGETS = [
  { prep: 'on', place: 'sofa' },
  { prep: 'on', place: 'table' },
  { prep: 'under', place: 'table' },
  { prep: 'in', place: 'box' },
  { prep: 'beside', place: 'sofa' },
  { prep: 'beside', place: 'table' },
  { prep: 'beside', place: 'box' },
  { prep: 'behind', place: 'sofa' },
  { prep: 'behind', place: 'box' },
  { prep: 'front', place: 'sofa' },
  { prep: 'front', place: 'box' },
  { prep: 'between', place: 'sofa', place2: 'table' },
  { prep: 'between', place: 'table', place2: 'box' },
];

/**
 * Drop places in the room (centre of the toy, in the 400 × 340 picture).
 * layer: 'back' = drawn behind the furniture, 'inside' = inside the box, 'front' = in front.
 * fits: the instructions this place answers.
 */
export const SLOTS = [
  { id: 'sofa-on', x: 58, y: 189, layer: 'front', fits: ['on:sofa'] },
  { id: 'sofa-behind', x: 58, y: 144, layer: 'back', fits: ['behind:sofa'] },
  { id: 'sofa-front', x: 58, y: 256, layer: 'front', fits: ['front:sofa'] },
  { id: 'gap-a', x: 134, y: 239, layer: 'front', fits: ['beside:sofa', 'beside:table', 'between:sofa:table'] },
  { id: 'table-on', x: 205, y: 175, layer: 'front', fits: ['on:table'] },
  { id: 'table-under', x: 205, y: 239, layer: 'front', fits: ['under:table'] },
  { id: 'gap-b', x: 274, y: 239, layer: 'front', fits: ['beside:table', 'beside:box', 'between:table:box'] },
  { id: 'box-in', x: 334, y: 214, layer: 'inside', fits: ['in:box'] },
  { id: 'box-behind', x: 334, y: 186, layer: 'back', fits: ['behind:box'] },
  { id: 'box-front', x: 334, y: 258, layer: 'front', fits: ['front:box'] },
  { id: 'box-right', x: 388, y: 239, layer: 'front', fits: ['beside:box'] },
];

export const TRAY = { ball: [70, 318], teddy: [160, 318], book: [250, 318], apple: [340, 318] };

const key = (t) => (t.place2 ? `${t.prep}:${t.place}:${t.place2}` : `${t.prep}:${t.place}`);

export function sentence(t) {
  const toy = TOYS[t.toy];
  const prep = PREPS[t.prep];
  if (t.prep === 'between') {
    const a = PLACES[t.place];
    const b = PLACES[t.place2];
    return {
      te: `${a.teKi} ${b.teKi} ${prep.te} ${toy.te} పెట్టు`,
      rom: `${a.romKi} ${b.romKi.toLowerCase()} ${prep.rom} ${toy.rom} pettu`,
      en: `Put ${toy.en} between ${a.en} and ${b.en}.`,
    };
  }
  const place = PLACES[t.place];
  return {
    te: `${place.te} ${prep.te} ${toy.te} పెట్టు`,
    rom: `${place.rom} ${prep.rom} ${toy.rom} pettu`,
    en: `Put ${toy.en} ${prep.en} ${place.en}.`,
  };
}

/** True when dropping `toy` on `slot` follows instruction `t`. */
export const isRight = (t, toy, slot) => toy === t.toy && slot.fits.includes(key(t));

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** `count` random instructions for a level, never the same one twice in a row. */
export function newRound(level = 1, count = 10) {
  const allowed = TARGETS.filter((t) => LEVEL_PREPS[level].includes(t.prep));
  const out = [];
  let prev = null;
  // In Level 2, make sure the new words come up often.
  const extra = level === 2 ? allowed.filter((t) => ['behind', 'front', 'between'].includes(t.prep)) : [];
  while (out.length < count) {
    const base = extra.length && out.length % 2 === 1 ? pick(extra) : pick(allowed);
    const t = { ...base, toy: pick(Object.keys(TOYS)) };
    const k = `${key(t)}:${t.toy}`;
    if (k === prev) continue;
    prev = k;
    out.push(t);
  }
  return out;
}
