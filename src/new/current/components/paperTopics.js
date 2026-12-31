import SPEECH_ENGLISH from "./speechEnglish";
import SPEECH_TENGLISH from "./speechTenglish";
import SPEECH_PICTURES from "./speechPictures";
import PICTURE_DETAILS from "./pictureDescriptionData";
import COMPLEX_PICTURES from "./complexPicturesData";
import SEQUENCING_STORIES from "./sequencingData";
import ACTION_WORDS from "./actionWordsData";
import { PARTS, PICTURES as BODY_PICTURES } from "./myBodyData";
import { CALENDAR_TOPICS, makeMixedQuestion } from "./calendarMixedQuestions";
import { GRADE2_TOPICS, makeGrade2QuestionMaker } from "./grade2Questions";
import { MATHS_SECTIONS, makeMathsQuestion } from "./mathsMixedQuestions";
import { changeQuestion } from "./questionText";
import { ANIMAL_GROUPS } from "./AnimalsPracticeWorksheet";
import { dateMatchingItems, festivalQuestions, pictureQuestions } from "./FestivalsQuiz";
import { COMPARE, halvesOf } from "./ComparisonActivity";
import { WORDS } from "./MotherTeresaQuiz";
import { PICTURES } from "./paperPictures";

/* =========================================================
   QUESTION PAPER – all topics and how their questions are made

   Every topic is one section of the paper:
     id, title     – shown when choosing the topics
     heading       – the title of the section on the paper
     levels        – [[id, title], ...] (optional)
     count, marks  – the usual number of questions and marks
     cols          – questions beside each other: { tick, write }
     canWrite      – the parent chooses "tick" or "write"
     make(level)   – one new question

   A question (only plain data, so a paper can be saved):
     p     { en, te }   the question
     a     { en, te }   the answer for the answer key
     pic   a picture (see PaperSheet.jsx), optional
     body  { type, ... } what is printed below the question
   Names (nouns) stay in English in both languages.

   With 2 or more topics the questions of all topics are mixed:
   mixQuestions() at the end of this file.
========================================================= */

/* ---------- small helpers ---------- */

const random = (max) => Math.floor(Math.random() * max);
const pick = (list) => list[random(list.length)];

export const shuffle = (list) => {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i -= 1) {
    const j = random(i + 1);
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
};

const same = (text) => ({ en: String(text), te: String(text) });
const both = (en, te) => ({ en, te });

// a question of the app in both languages
const ask = (text) => ({
  en: changeQuestion(String(text), "en") || String(text),
  te: changeQuestion(String(text), "te") || String(text),
});

// a Speech Therapy sentence in both languages
const say = (text) => ({ en: SPEECH_ENGLISH[text] || text, te: SPEECH_TENGLISH[text] || text });
const plain = ({ en, te }) => ({ en: en.replace(/\*/g, ""), te: te.replace(/\*/g, "") });
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const BLANK = "________";

// "The ball is *under* the table" -> the word, and the sentence with a blank
const wordIn = (text) => {
  const sentence = say(text);
  const word = {};
  const withBlank = {};
  ["en", "te"].forEach((language) => {
    const found = sentence[language].match(/\*([^*]+)\*/);
    word[language] = found ? found[1] : sentence[language];
    withBlank[language] = sentence[language].replace(/\*[^*]+\*/, BLANK);
  });
  return { word, withBlank };
};

const sameText = (a, b) => ["en", "te"].some((language) => a[language].toLowerCase() === b[language].toLowerCase());

// two answers that could both be correct never come together
const TOO_CLOSE = [["on", "above"], ["blue", "dark blue"], ["red", "maroon"], ["in front of", "between"]];
const tooClose = (a, b) =>
  sameText(a, b) || TOO_CLOSE.some((pair) => pair.includes(a.en.toLowerCase()) && pair.includes(b.en.toLowerCase()));

// the answer and some other answers, mixed
const options = (answer, others, count = 3) => {
  const wrong = [];
  shuffle(others).forEach((other) => {
    if (wrong.length < count && !tooClose(answer, other) && !wrong.some((item) => sameText(item, other))) wrong.push(other);
  });
  return { type: "options", options: shuffle([answer, ...wrong]) };
};

const sheetPicture = ({ file, sheetWidth, sheetHeight, x, y, width, height }) => ({
  kind: "sheet", file, sheetWidth, sheetHeight, x, y, width, height,
});

const filesOf = (context) =>
  Object.fromEntries(
    context.keys().map((key) => {
      const value = context(key);
      return [key.replace("./", ""), value.default || value];
    })
  );

const DESCRIPTION_FILES = filesOf(
  require.context("../../../assets/picture-description", false, /\.(png|jpe?g|webp|gif)$/i)
);
const SCENE_FILES = filesOf(require.context("../../../assets/action-words", false, /scene-.*\.(png|jpe?g|webp)$/i));
const STORY_FILES = filesOf(require.context("../../../assets/sequencing", false, /\.(png|jpe?g|webp)$/i));
const YES_NO_FILES = filesOf(require.context("../../../assets/yes-no", false, /\.(png|jpe?g|webp|gif)$/i));
const SIZE_FILES = filesOf(
  require.context("../../../assets/images/ascending-order", false, /_largest\.(png|jpe?g|webp)$/i)
);

/* =========================================================
   MATHS
========================================================= */

/* ---------- from the paper MATHS-P02 ---------- */

const sumOf = (items) => items.reduce((sum, item) => sum + item.value, 0);
const sortMoney = (items) => [...items].sort((a, b) => b.value - a.value);

const makeTotal = (level) => {
  const { visual, answer } = makeMathsQuestion("money", level);
  return { p: same(""), body: { type: "total", items: visual.items }, a: same(answer) };
};

const MONEY = [50, 20, 10, 5, 2, 1].map((value) => ({ value, kind: value >= 10 ? "note" : "coin" }));

// the correct set and two sets that are a little different
const makeSet = () => {
  let set;
  do {
    set = sortMoney(Array.from({ length: 2 + random(4) }, () => pick(MONEY)));
  } while (sumOf(set) > 90);
  const amount = sumOf(set);

  const sets = [set];
  while (sets.length < 3) {
    const change = random(3);
    let other = [...set];
    if (change === 0) other[random(other.length)] = pick(MONEY);
    else if (change === 1 && other.length < 6) other.push(pick(MONEY.slice(2)));
    else if (other.length > 1) other.splice(random(other.length), 1);
    other = sortMoney(other);
    const sums = sets.map(sumOf);
    if (sumOf(other) <= 99 && !sums.includes(sumOf(other))) sets.push(other);
  }

  const mixed = shuffle(sets);
  const right = mixed.findIndex((items) => sumOf(items) === amount);
  return {
    p: both(`Tick (✓) the one set that makes **₹${amount}**`, `**₹${amount}** vache set ki tick (✓) pettu`),
    body: { type: "sets", sets: mixed },
    a: same(`₹${amount} → (${"abc"[right]})`),
  };
};

const EXPLAIN = [
  ["What is ascending order?", "Ascending order ante emiti?",
    "Arranging from the smallest to the biggest. Example: 2, 5, 8, 10",
    "Chinna daani nunchi pedda daani varaku (smallest to biggest) varusaga pettadam. Example: 2, 5, 8, 10"],
  ["What is descending order?", "Descending order ante emiti?",
    "Arranging from the biggest to the smallest. Example: 10, 8, 5, 2",
    "Pedda daani nunchi chinna daani varaku (biggest to smallest) varusaga pettadam. Example: 10, 8, 5, 2"],
  ["What is addition?", "Addition ante emiti?",
    "Putting numbers together to find the total. Example: 3 + 2 = 5",
    "Numbers ni kalipi total cheppadam. Example: 3 + 2 = 5"],
  ["What is subtraction?", "Subtraction ante emiti?",
    "Taking some away and finding how many are left. Example: 5 − 2 = 3",
    "Konni teesesi, enni migilayo cheppadam. Example: 5 − 2 = 3"],
  ["What is a double?", "Double ante emiti?",
    "Adding the same number two times. Example: double of 4 is 4 + 4 = 8",
    "Same number ni rendu sarlu add cheyyadam. Example: 4 double ante 4 + 4 = 8"],
  ["What is a leap year?", "Leap year ante emiti?",
    "A year with 366 days. February has 29 days. It comes once in 4 years. Example: 2024, 2028",
    "366 days unna year. February lo 29 days untayi. 4 years ki okasari vastundi. Example: 2024, 2028"],
];

const makeExplain = (level) => {
  const [en, te, answerEn, answerTe] = EXPLAIN[level ? Number(level) : random(EXPLAIN.length)];
  return {
    p: both(`${en} Explain with example.`, `${te} Explain with example.`),
    body: { type: "lines", lines: 5 },
    a: both(answerEn, answerTe),
  };
};

/* ---------- arrange by size ---------- */

const SIZE_NAMES = {
  auto: ["auto", "autos"], ball: ["ball", "balls"], bike: ["bike", "bikes"], bottle: ["bottle", "bottles"],
  boy: ["boy", "boys"], broom: ["broom", "brooms"], chair: ["chair", "chairs"], glue: ["glue", "glue bottles"],
  ladder: ["ladder", "ladders"], laptop: ["laptop", "laptops"], mobile: ["mobile", "mobiles"],
  monitor: ["monitor", "monitors"], pencil_vertical: ["pencil", "pencils"], printer: ["printer", "printers"],
  ribbon: ["ribbon", "ribbons"], sofa: ["sofa", "sofas"], umbrella: ["umbrella", "umbrellas"],
};

const SIZE_OBJECTS = [
  ...PICTURES.filter((item) => item.size).map(({ name, picture }) => ({ name, picture })),
  ...Object.entries(SIZE_FILES)
    .map(([file, src]) => ({ name: SIZE_NAMES[file.replace(/_\d+_.*$/, "")], picture: { kind: "file", src } }))
    .filter((item) => item.name),
];

const LETTER_SETS = ["ABCD", "PQRS", "WXYZ", "KLMN", "EFGH"];

const makeSizes = (ascending) => () => {
  const { name, picture } = pick(SIZE_OBJECTS);
  const letters = pick(LETTER_SETS).split("");
  const items = shuffle([1, 2, 3, 4]).map((size, i) => ({ letter: letters[i], size }));
  const order = [...items].sort((a, b) => (ascending ? a.size - b.size : b.size - a.size));
  return {
    p: ascending
      ? both(
          `Arrange the ${name[1]} in ascending order (smallest to biggest).`,
          `${capital(name[1])} ni ascending order lo pettu (chinna nunchi pedda varaku).`
        )
      : both(
          `Arrange the ${name[1]} in descending order (biggest to smallest).`,
          `${capital(name[1])} ni descending order lo pettu (pedda nunchi chinna varaku).`
        ),
    body: { type: "sizes", picture, name: capital(name[0]), items },
    a: same(`${capital(name[0])}: ${order.map((item) => item.letter).join(", ")}`),
    key: name[0],
  };
};

const sizeChoice = (picture, sizes, right, p, key) => ({
  p,
  body: { type: "pictures", items: sizes.map((size) => ({ kind: "scaled", picture, size })) },
  a: same(`(${"abcd"[sizes.indexOf(right)]})`),
  key,
});

const makeBiggest = () => {
  const { name, picture } = pick(SIZE_OBJECTS);
  const biggest = Math.random() < 0.5;
  return sizeChoice(
    picture,
    shuffle([1, 2, 3, 4]),
    biggest ? 4 : 1,
    biggest
      ? both(`Which ${name[0]} is the biggest?`, `Veetilo pedda ${name[0]} edi?`)
      : both(`Which ${name[0]} is the smallest?`, `Veetilo chinna ${name[0]} edi?`),
    name[0]
  );
};

// tall things: a longer picture is a longer thing
const LONG_OBJECTS = SIZE_OBJECTS.filter(({ name }) => ["pen", "pencil", "ladder", "broom", "bottle"].includes(name[0]));

const makeLength = (level) => {
  const long = level === "long";
  const { name, picture } = pick(long ? LONG_OBJECTS : SIZE_OBJECTS);
  const more = Math.random() < 0.5;
  const words = long ? ["longer", "shorter", "long", "short"] : ["bigger", "smaller", "pedda", "chinna"];
  const less = 1 + random(2);
  return sizeChoice(
    picture,
    shuffle([less, 4]),
    more ? 4 : less,
    both(`Which ${name[0]} is ${words[more ? 0 : 1]}?`, `E ${name[0]} ${words[more ? 2 : 3]} ga undi?`),
    `${name[0]}${more}`
  );
};

/* ---------- the questions of the app ---------- */

// the shape of the "Mixed Level" questions -> the shape of the paper
const fromMixed = (question) => {
  const p = ask(question.prompt);

  if (question.kind === "blanks") {
    return {
      p,
      body: { type: "blanks", sequence: question.sequence.map((part) => part.text ?? null), words: question.options },
      a: same(question.answers.join(", ")),
    };
  }

  if (question.kind === "arrange") {
    return { p, body: { type: "order", items: question.items }, a: same(question.answer.join(", ")) };
  }

  const pic = question.visual ? { kind: "visual", visual: question.visual } : undefined;

  if (question.optionImages) {
    return {
      p,
      pic,
      body: {
        type: "pictures",
        items: question.options.map((option) => ({ kind: "choice", image: question.optionImages[option] })),
      },
      a: same(`(${"abcd"[question.options.indexOf(question.answer)]})`),
    };
  }

  return {
    p,
    pic,
    body: { type: "options", options: question.options.map((option) => ask(option)) },
    a: ask(question.answer),
  };
};

// "5 + 3 = ?" -> "5 + 3 = ____"
const makeSum = (topicId) => (level) => {
  const question = fromMixed(makeMathsQuestion(topicId, level));
  const text = question.p.en.replace(/^.*?:\s*/, "").replace(/\?$/, "______").replace(/_{3,}/, "______");
  return { ...question, p: same(text) };
};

// the fruit pictures are drawings, so only the name is kept
const makeBaskets = () => {
  const question = fromMixed(makeMathsQuestion("moreless", "1"));
  const { countA, countB, object } = question.pic.visual;
  return {
    ...question,
    pic: { kind: "baskets", countA, countB, fruit: object.name },
    body: { type: "options", options: [same("Basket A"), same("Basket B")] },
  };
};

const makeDrawTime = () => {
  const hour = 1 + random(12);
  const minute = random(12) * 5;
  const time = `${hour}:${String(minute).padStart(2, "0")}`;
  return {
    p: both(`Draw the hands to show **${time}**`, `Clock lo **${time}** time ki hands draw cheyyi`),
    body: { type: "emptyClock" },
    a: same(`${time} (hour hand near ${minute ? `${hour} and ${(hour % 12) + 1}` : hour}, minute hand at ${minute / 5 || 12})`),
  };
};

const mathsLevels = (topicId, ids) =>
  MATHS_SECTIONS.flatMap((section) => section.topics)
    .find((topic) => topic.id === topicId)
    .levels.filter((item) => !ids || ids.includes(item.level))
    .map((item) => [item.level, item.title]);

const calendarTopic = (id, heading) => {
  const topic = CALENDAR_TOPICS.find((item) => item.id === id);
  return {
    id: `calendar-${id}`,
    title: topic.label,
    heading,
    levels: topic.levels.map((item) => [item.level, item.title]),
    count: 5,
    canWrite: true,
    make: (level) => fromMixed(makeMixedQuestion(`${id}-${level}`, "en")),
  };
};

const grade2Topic = (id, heading) => {
  const topic = GRADE2_TOPICS[id];
  return {
    id: `grade2-${id}`,
    title: topic.title,
    heading,
    levels: topic.levels.filter((item) => item.type === "questions").map((item) => [item.value, item.name]),
    count: 5,
    canWrite: true,
    write: true,
    make: (level) => fromMixed({ kind: "mcq", ...makeGrade2QuestionMaker(id)(level, "en") }),
  };
};

const NUMBERS = { tick: 2, write: 3 };

const MATHS = [
  {
    group: "Money",
    topics: [
      {
        id: "money-total", title: "Count the money", heading: "Count the money and write the total",
        levels: mathsLevels("money", ["notes", "coins", "mixed"]), count: 10, make: makeTotal,
      },
      {
        id: "money-sets", title: "Tick the correct set", heading: "Tick (✓) the correct way to make the amount",
        count: 5, make: makeSet,
      },
      {
        id: "money-howmany", title: "How many make the amount", heading: "How many make the amount?",
        count: 5, canWrite: true, write: true, cols: { tick: 1, write: 2 },
        make: () => fromMixed(makeMathsQuestion("money", "howmany")),
      },
      {
        id: "money-buy", title: "Notes needed to buy", heading: "How many notes do you need?",
        count: 4, canWrite: true, write: true, cols: { tick: 1, write: 2 },
        make: () => fromMixed(makeMathsQuestion("money", "buy")),
      },
    ],
  },
  {
    group: "Order and explain",
    topics: [
      {
        id: "explain", title: "Explain with example", heading: "Explain with example",
        levels: EXPLAIN.map((item, i) => [String(i), item[0].replace(/^What is (an? )?|\?$/g, "").replace(/^./, (c) => c.toUpperCase())]),
        count: 2, marks: 5, make: makeExplain,
      },
      { id: "size-up", title: "Ascending order (pictures)", heading: "Ascending order", count: 5, make: makeSizes(true) },
      { id: "size-down", title: "Descending order (pictures)", heading: "Descending order", count: 5, make: makeSizes(false) },
      {
        id: "number-order", title: "Arrange the numbers", heading: "Arrange the numbers",
        levels: mathsLevels("order"), count: 5, cols: { tick: 2, write: 2 },
        make: (level) => fromMixed(makeMathsQuestion("order", level)),
      },
      {
        id: "size-choose", title: "Biggest and smallest", heading: "Tick (✓) the correct picture",
        count: 4, make: makeBiggest,
      },
    ],
  },
  {
    group: "Numbers",
    topics: [
      {
        id: "compare", title: "Compare numbers ( <  >  = )", heading: "Write < , > or = in the box",
        levels: mathsLevels("compare"), count: 6, cols: { tick: 3, write: 3 },
        make: (level) => {
          const { visual, answer } = makeMathsQuestion("compare", level);
          return { p: same(""), body: { type: "compare", left: visual.left, right: visual.right }, a: same(`${visual.left} ${answer} ${visual.right}`) };
        },
      },
      {
        id: "number-sense", title: "Before, after, between, smallest, biggest", heading: "Number sense",
        levels: mathsLevels("nsense"), count: 6, canWrite: true, cols: { tick: 1, write: 2 },
        make: (level) => fromMixed(makeMathsQuestion("nsense", level)),
      },
      {
        id: "add", title: "Addition", heading: "Addition", levels: mathsLevels("add"),
        count: 6, canWrite: true, write: true, cols: NUMBERS, make: makeSum("add"),
      },
      {
        id: "sub", title: "Subtraction", heading: "Subtraction", levels: mathsLevels("sub"),
        count: 6, canWrite: true, write: true, cols: NUMBERS, make: makeSum("sub"),
      },
      {
        id: "bonds", title: "Number bonds", heading: "Find the missing number", levels: mathsLevels("bonds"),
        count: 6, canWrite: true, write: true, cols: NUMBERS, make: makeSum("bonds"),
      },
      {
        id: "doubles", title: "Doubles", heading: "Doubles", levels: mathsLevels("doubles"),
        count: 4, canWrite: true, write: true, cols: { tick: 1, write: 2 },
        make: (level) => fromMixed(makeMathsQuestion("doubles", level)),
      },
    ],
  },
  {
    group: "Clock and length",
    topics: [
      {
        id: "clock-read", title: "Read the clock", heading: "Look at the clock and write the time",
        levels: mathsLevels("clock"), count: 4, canWrite: true, write: true, cols: { tick: 2, write: 2 },
        make: (level) => fromMixed(makeMathsQuestion("clock", level)),
      },
      { id: "clock-draw", title: "Draw the hands", heading: "Draw the hands of the clock", count: 4, cols: { tick: 2, write: 2 }, make: makeDrawTime },
      {
        id: "length", title: "Big / small, long / short", heading: "Look at the pictures and tick (✓)",
        levels: mathsLevels("length", ["big", "long"]), count: 4,
        cols: { tick: 2, write: 2 }, make: makeLength,
      },
      {
        id: "measure", title: "Measure with paperclips", heading: "Measure the length",
        count: 3, canWrite: true, write: true, make: () => fromMixed(makeMathsQuestion("length", "measure")),
      },
    ],
  },
  {
    group: "Foundational numeracy",
    topics: [
      { id: "baskets", title: "More / less", heading: "More or less", count: 3, make: makeBaskets },
      {
        id: "position", title: "Positioning (left / right)", heading: "Find the position",
        count: 3, make: () => fromMixed(makeMathsQuestion("position", "1")),
      },
    ],
  },
  {
    group: "Calendar",
    topics: [
      calendarTopic("day", "Days: yesterday, today, tomorrow"),
      calendarTopic("week", "Days of the week"),
      calendarTopic("month", "Months of the year"),
      calendarTopic("date", "Date"),
      calendarTopic("year", "Year"),
    ],
  },
  {
    group: "Calendar – Grade 2",
    topics: [
      grade2Topic("week", "Week"),
      grade2Topic("month", "Month"),
      grade2Topic("date", "Date"),
      grade2Topic("leap", "Leap year"),
      grade2Topic("age", "Age"),
    ],
  },
];

/* =========================================================
   EVS
========================================================= */

const ANIMALS = Object.entries(ANIMAL_GROUPS).flatMap(([group, items]) => items.map((item) => ({ ...item, group })));
const ANIMAL_QUESTIONS = {
  "Pet Animals": "Which one is a pet animal?",
  "Farm Animals": "Which one is a farm animal?",
  "Wild Animals": "Which one is a wild animal?",
  "Water Animals": "Which one is a water animal?",
  Birds: "Which one is a bird?",
};

// a dog and a rabbit can also live on a farm
const canBeWrong = (group, other) =>
  other.group !== group && ![group, other.group].every((name) => ["Pet Animals", "Farm Animals"].includes(name));

const makeAnimalGroup = () => {
  const group = pick(Object.keys(ANIMAL_GROUPS));
  const right = pick(ANIMALS.filter((item) => item.group === group));
  const items = shuffle([right, ...shuffle(ANIMALS.filter((item) => canBeWrong(group, item))).slice(0, 3)]);
  return {
    p: ask(ANIMAL_QUESTIONS[group]),
    body: { type: "pictures", items: items.map(({ image }) => ({ kind: "file", src: image })) },
    a: same(`(${"abcd"[items.indexOf(right)]}) ${right.name}`),
    key: `${group}${right.name}`,
  };
};

const makeAnimalName = () => {
  const item = pick(ANIMALS);
  return {
    p: both("Which animal is this?", "Idhi e animal?"),
    pic: { kind: "file", src: item.image },
    body: options(same(item.name), ANIMALS.map(({ name }) => same(name))),
    a: same(item.name),
  };
};

const makeFestivalPicture = () => {
  const item = pick(pictureQuestions);
  return {
    p: both("Which day or festival is this?", "Idhi e festival leda e day?"),
    pic: { kind: "file", src: `${item.image}.png` },
    body: { type: "options", options: shuffle(item.options).map(same) },
    a: same(item.name),
  };
};

const matchOf = (pairs, p) => {
  const right = shuffle(pairs.map((pair) => pair[1]));
  return {
    p,
    body: { type: "match", left: pairs.map((pair) => pair[0]), right },
    a: same(pairs.map((pair, i) => `${i + 1} – ${"abcdefgh"[right.indexOf(pair[1])]}`).join(",  ")),
    key: pairs.map((pair) => pair[0]).sort().join(),
  };
};

const MATCH = both("Match the following. Draw a line.", "Match cheyyi. Line geeyi.");

const bodyOptions = (part, form) =>
  options(
    same(part[form]),
    PARTS.filter((other) => other !== part && !part.near.includes(other.id) && !other.near.includes(part.id)).map(
      (other) => same(other[form])
    )
  );

const makeBodyPicture = () => {
  const id = pick(BODY_PICTURES);
  const part = PARTS.find((item) => item.id === id);
  return {
    p: both("What is this body part?", "Idi em body part?"),
    pic: { kind: "bodyPicture", id },
    body: bodyOptions(part, "many"),
    a: same(part.many),
    key: id,
  };
};

const makeBodyArrow = () => {
  const part = pick(PARTS.filter((item) => item.at));
  return {
    p: both("Which body part is the arrow showing?", "Arrow daggara em body part undi?"),
    pic: { kind: "bodyArrow", id: part.id },
    body: bodyOptions(part, "one"),
    a: same(part.one),
    key: part.id,
  };
};

const PLANT_PARTS = ["Root", "Stem", "Leaves", "Flower", "Fruit", "Seed"];
const PLANT_GROUPS = ["Trees", "Shrubs", "Herbs", "Climbers", "Creepers", "Water plants", "Desert plants"];
const NOT_PLANTS = ["Wheel", "Chair", "Hand", "Book", "Shoe", "Wing", "Tail", "Clock", "Bag", "Spoon"];

const PLANT_QUESTIONS = [
  ["Write any 4 parts of a plant.", "Plant lo edaina 4 parts raayi.", PLANT_PARTS.join(", ")],
  ["Write any 3 types of plants.", "Edaina 3 types plants raayi.", PLANT_GROUPS.join(", ")],
];

const makePlants = (level) => {
  if (level === "write") {
    const [en, te, answer] = pick(PLANT_QUESTIONS);
    return { p: both(en, te), body: { type: "lines", lines: 2 }, a: same(answer) };
  }
  const part = level === "parts";
  const wrong = same(pick(NOT_PLANTS));
  const right = shuffle(part ? PLANT_PARTS : PLANT_GROUPS).slice(0, 3).map(same);
  return {
    p: part
      ? both("Which one is NOT a part of a plant?", "Veetilo plant part kaanidi edi?")
      : both("Which one is NOT a type of plant?", "Veetilo plant type kaanidi edi?"),
    body: { type: "options", options: shuffle([wrong, ...right]) },
    a: wrong,
  };
};

// the questions of the EVS videos that can be answered without the video
const BEE_AND_MILK = [
  ["What does a bee collect from flowers?", "Bee flowers nunchi em collect chestundi?", "Nectar", ["Milk", "Rice", "Paper"]],
  ["What do bees make?", "Bees em make chestayi?", "Honey", ["Milk", "Juice", "Tea"]],
  ["Which animal gives us milk?", "Manaki milk e animal istundi?", "Cow", ["Cat", "Dog", "Lion"]],
  ["What does a cow give us?", "Cow manaki em istundi?", "Milk", ["Honey", "Juice", "Rice"]],
  ["What colour is milk?", "Milk e colour lo untundi?", "White", ["Red", "Blue", "Green"]],
];

const makeBeeMilk = () => {
  const [en, te, answer, wrong] = pick(BEE_AND_MILK);
  return { p: both(en, te), body: options(same(answer), wrong.map(same)), a: same(answer) };
};

const PICTURE_COLS = { tick: 2, write: 2 };

const EVS = [
  {
    group: "Animals",
    topics: [
      { id: "animal-group", title: "Pet, farm, wild, water, bird", heading: "Animals: tick (✓) the correct picture", count: 4, make: makeAnimalGroup },
      { id: "animal-name", title: "Name the animal", heading: "Name the animal", count: 6, canWrite: true, write: true, cols: PICTURE_COLS, make: makeAnimalName },
      { id: "bee-milk", title: "Bee and milk", heading: "Bee and milk", count: 3, canWrite: true, make: makeBeeMilk },
    ],
  },
  {
    group: "Plants",
    topics: [
      {
        id: "plants", title: "Plants", heading: "Plants",
        levels: [["parts", "Parts of a plant"], ["types", "Types of plants"], ["write", "Write the names"]],
        count: 4, make: makePlants,
      },
    ],
  },
  {
    group: "Festivals",
    topics: [
      {
        id: "festivals", title: "Questions", heading: "Festivals and special days", count: 5, canWrite: true,
        make: () => {
          const item = pick(festivalQuestions);
          return { p: ask(item.question), body: { type: "options", options: item.options.map(same) }, a: same(item.answer) };
        },
      },
      { id: "festival-picture", title: "Name the picture", heading: "Look at the picture: which day is it?", count: 4, canWrite: true, cols: PICTURE_COLS, make: makeFestivalPicture },
      {
        id: "festival-match", title: "Match the dates", heading: "Match the following", count: 1, marks: 5,
        make: () => matchOf(shuffle(dateMatchingItems).slice(0, 5).map((item) => [item.date, item.festival]), MATCH),
      },
    ],
  },
  {
    group: "My Body",
    topics: [
      { id: "body-picture", title: "Name the picture", heading: "My Body: name the picture", count: 4, canWrite: true, write: true, cols: PICTURE_COLS, make: makeBodyPicture },
      { id: "body-arrow", title: "Follow the arrow", heading: "My Body: follow the arrow", count: 4, canWrite: true, cols: PICTURE_COLS, make: makeBodyArrow },
    ],
  },
];

/* =========================================================
   SPEECH THERAPY
========================================================= */

/* ---------- Avunu / Kaadhu ---------- */

const YES_NO_NAMES = {
  "s01-ball": "ball", "s02-banana": "banana", "s03-cat": "cat", "s04-dog": "dog", "s05-boy": "boy",
  "s06-girl": "girl", "s07-orange": "orange", "s09-leaf": "leaf", "s10-flower": "flower", "04-wheel": "wheel",
  "05-spoon": "spoon", "06-bicycle": "bicycle", "07-apple": "apple", "09-car": "car", "10-chocolate": "chocolate",
  "12-honeybee": "honeybee", "13-scissors": "scissors", "14-hat": "hat", "15-rat": "rat", "16-bread": "bread",
  "17-capsicum": "capsicum", "18-bus": "bus",
};

const YES_NO_PICTURES = [
  ...PICTURES.map((item) => ({ ...item, label: item.many ? item.name[1] : item.name[0] })),
  ...Object.entries(YES_NO_FILES)
    .map(([file, src]) => ({ label: YES_NO_NAMES[file.replace(/\.\w+$/, "")], picture: { kind: "file", src }, avoid: /hat/.test(file) ? ["boy"] : [] }))
    .filter((item) => item.label),
  ...SPEECH_PICTURES.which.sections[0].items.map((item) => ({
    label: item.label.toLowerCase(),
    picture: sheetPicture(item),
    avoid: ["boy"], // there is a child beside the animal
  })),
];

const ONE = ["dog", "book", "ball", "boy", "bus", "cat", "pen", "clock", "apple", "car", "umbrella", "fish", "elephant", "chocolate", "pencil", "cup"];
const MANY = ["tomatoes", "bananas", "shoes", "carrots", "books", "balls", "potatoes", "socks", "pencils"];
const COLOURS = ["red", "blue", "green", "yellow", "white", "black", "orange", "pink", "brown"];

const article = (word) => `${/^[aeiou]/.test(word) ? "an" : "a"} ${word}`;
const YES = both("Yes", "Avunu");
const NO = both("No", "Kaadhu");

const makeYesNo = (level) => {
  const colourQuestion = level === "colour";
  const item = pick(colourQuestion ? YES_NO_PICTURES.filter((one) => one.colour) : YES_NO_PICTURES);
  const right = Math.random() < 0.5;
  const { label, many } = item;
  let p;

  if (colourQuestion) {
    const wrong = COLOURS.filter((colour) => colour !== item.colour && !(item.others || []).includes(colour));
    const colour = right ? item.colour : pick(wrong);
    p = both(
      `The ${label} ${many ? "are" : "is"} ${colour}.`,
      `${capital(label)} ${colour} color lo ${many ? "unnayi" : "undhi"}`
    );
  } else {
    const wrong = (many ? MANY : ONE).filter((word) => word !== label && !(item.avoid || []).includes(word));
    const word = right ? label : pick(wrong);
    p = many
      ? both(`Are these ${word}?`, `Ivi ${word} aa?`)
      : both(`Is this ${word === "scissors" ? "a pair of scissors" : article(word)}?`, `Idhi ${word} aa?`);
  }

  return { p, pic: item.picture, body: { type: "yesno" }, a: right ? YES : NO, key: `${level}${label}${JSON.stringify(item.picture)}` };
};

/* ---------- a picture and a question ---------- */

// the pictures of a page with a heading: "Which animal is this?"
const speechTopic = (pageId, sectionNumbers) => {
  const sections = SPEECH_PICTURES[pageId].sections.filter((_, i) => !sectionNumbers || sectionNumbers.includes(i));
  const items = sections.flatMap((section) => section.items.map((item) => ({ item, section })));
  return () => {
    const { item, section } = pick(items);
    const answers = section.items.map((other) => plain(wordIn(other.label).word));
    const answer = plain(wordIn(item.label).word);
    return {
      p: section.heading === "Which animal is this?" ? both(section.heading, "Idhi e animal?") : plain(say(section.heading)),
      pic: sheetPicture(item),
      body: options(answer, answers),
      a: answer,
    };
  };
};

// "Boy is putting spectacles on his ________"
const blankTopic = (pageId, sectionNumbers) => {
  const sections = SPEECH_PICTURES[pageId].sections.filter((_, i) => sectionNumbers.includes(i));
  const items = sections.flatMap((section) => section.items.map((item) => ({ item, section })));
  return () => {
    const { item, section } = pick(items);
    const { word, withBlank } = wordIn(item.label);
    return {
      p: withBlank,
      pic: sheetPicture(item),
      body: options(word, section.items.map((other) => wordIn(other.label).word)),
      a: word,
      key: item.label,
    };
  };
};

const doingTopic = (pageId, p) => () => {
  const items = SPEECH_PICTURES[pageId].sections.flatMap((section) => section.items);
  const item = pick(items);
  const answer = plain(say(item.label));
  return {
    p,
    pic: sheetPicture(item),
    body: options(answer, items.map((other) => plain(say(other.label))), 2),
    a: answer,
    key: item.label,
  };
};

const makeAction = () => {
  const item = pick(ACTION_WORDS);
  return {
    p: both("What is happening in the picture?", "Picture lo em action undi?"),
    pic: { kind: "sheet", file: "action-words", sheetWidth: 1536, sheetHeight: 1024, x: item.x, y: item.y, width: item.width, height: item.height },
    body: options(same(item.word), ACTION_WORDS.map(({ word }) => same(word))),
    a: same(item.word),
    key: `${item.x},${item.y}`,
  };
};

const makeWhy = () => {
  const items = SPEECH_PICTURES.why.sections.flatMap((section) => section.items);
  const item = pick(items);
  const answer = plain(say(item.answer));
  return {
    p: plain(say(item.label)),
    pic: sheetPicture(item),
    body: options(answer, items.map((other) => plain(say(other.answer))), 2),
    a: answer,
  };
};

const COUNT_WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];

const makeHowMany = () => {
  const item = pick(SPEECH_PICTURES.how.sections.flatMap((section) => section.items));
  const word = COUNT_WORDS.find((number) => item.answer.includes(number));
  const count = COUNT_WORDS.indexOf(word) + 1;
  const near = [count - 2, count - 1, count + 1, count + 2].filter((number) => number > 0);
  return {
    p: plain(say(item.label)),
    pic: sheetPicture(item),
    body: options(same(count), near.map(same)),
    a: same(`${count} (${word.toLowerCase()})`),
    right: String(count),
    key: item.label,
  };
};

const makeGender = () => {
  const items = SPEECH_PICTURES.gender.sections.flatMap((section) => section.items).filter((item) => /^(Baby boy|Boy|Girl)\b/.test(item.label));
  const item = pick(items);
  const boy = item.label.includes("*Male*");
  return {
    p: both("Is this a boy or a girl?", "Boy aa, girl aa?"),
    pic: sheetPicture(item),
    body: { type: "options", options: [same("Boy"), same("Girl")] },
    a: same(boy ? "Boy" : "Girl"),
    key: `${item.file}${item.x},${item.y}`,
  };
};

const OPPOSITES = SPEECH_PICTURES.opposites.sections
  .flatMap((section) => section.items)
  .reduce((pairs, item, i, all) => (i % 2 ? pairs : [...pairs, [item, all[i + 1]]]), []);

const makeOpposite = () => {
  const [first, second] = shuffle(pick(OPPOSITES));
  const answer = same(second.label);
  return {
    p: both(`What is the opposite of "${first.label}"?`, `"${first.label}" ki opposite enti?`),
    pic: sheetPicture(first),
    body: options(
      answer,
      OPPOSITES.flat().filter((item) => item.label !== first.label).map((item) => same(item.label))
    ),
    a: answer,
    key: first.label,
  };
};

// words that could be mixed up do not come together
const ALIKE = [["Small", "Short"], ["One", "Less"], ["Closed", "Close"], ["Many", "More"]];

const makeOppositeMatch = () => {
  const chosen = [];
  shuffle(OPPOSITES).forEach(([first, second]) => {
    const words = [first.label, second.label];
    const used = chosen.flat();
    const alike = ALIKE.some((group) => group.some((word) => words.includes(word)) && group.some((word) => used.includes(word)));
    if (chosen.length < 5 && !alike && !words.some((word) => used.includes(word))) chosen.push(words);
  });
  return matchOf(chosen, both("Match the opposites. Draw a line.", "Opposites match cheyyi. Line geeyi."));
};

const PLURAL_THINGS = [
  ...SPEECH_PICTURES.plural.sections[0].items
    .filter((_, i) => i % 2)
    .map((item) => [item, item.label.replace(/\*/g, "").toLowerCase()]),
  ...SPEECH_PICTURES.plural.sections[1].items
    .map((item) => [item, (item.label.match(/\*(\w{2,}s)\*/) || [])[1]])
    .filter((pair) => pair[1]),
];

const makePlural = () => {
  const [item, many] = pick(PLURAL_THINGS);
  const one = many.slice(0, -1);
  return {
    p: both(`One ${one}, many ${BLANK}`, `One ${one}, many ${BLANK}`),
    pic: sheetPicture(item),
    body: { type: "options", options: shuffle([same(many), same(one)]) },
    a: same(many),
    key: many,
  };
};

const makeCompare = () => {
  const item = pick(COMPARE);
  const halves = halvesOf(item);
  const rightIsFirst = Math.random() < 0.5;
  const sides = shuffle(["first", "second"]);
  const question = item[rightIsFirst ? "first" : "second"][0];
  return {
    p: say(question),
    body: { type: "pictures", items: sides.map((side) => sheetPicture(halves[side])), wide: true },
    a: same(`(${"ab"[sides.indexOf(rightIsFirst ? "first" : "second")]})`),
    key: String(item.place),
  };
};

/* ---------- one picture and some questions ---------- */

const story = (entry, src) => {
  const list = [...(entry.cardQuestions || []), ...(entry.questions || [])];
  const chosen = (entry.cardQuestions && entry.cardQuestions.length >= 4 ? entry.cardQuestions : list).slice(0, 4);
  return {
    p: both(`Look at the picture "${entry.title}" and answer.`, `"${entry.title}" picture chusi answers raayi.`),
    pic: { kind: "file", src },
    body: { type: "questions", questions: chosen.map((item) => say(item.q)) },
    a: {
      en: chosen.map((item, i) => `(${"abcd"[i]}) ${say(item.answer).en}`).join("  "),
      te: chosen.map((item, i) => `(${"abcd"[i]}) ${say(item.answer).te}`).join("  "),
    },
    key: entry.title,
  };
};

const makeDescription = () => {
  const files = Object.keys(PICTURE_DETAILS).filter((file) => DESCRIPTION_FILES[file]);
  const file = pick(files);
  return story(PICTURE_DETAILS[file], DESCRIPTION_FILES[file]);
};

const makeScene = () => {
  const entry = pick(COMPLEX_PICTURES.filter((item) => SCENE_FILES[item.file]));
  return story(entry, SCENE_FILES[entry.file]);
};

const makeSequence = () => {
  const item = pick(SEQUENCING_STORIES.filter(({ id }) => STORY_FILES[`${id}.jpg`]));
  const count = item.steps.length;
  const order = shuffle(item.steps.map((_, i) => i));
  return {
    p: both(
      `"${item.title.en}": write 1, 2, 3 … in the boxes in the correct order.`,
      `"${item.title.en}": pictures ni correct order lo chusi, boxes lo 1, 2, 3 … raayi.`
    ),
    body: {
      type: "steps", src: STORY_FILES[`${item.id}.jpg`], order,
      columns: item.columns, rows: Math.ceil(count / item.columns), ratio: item.ratio,
    },
    a: same(order.map((step, i) => `(${"abcdefghijkl"[i]}) ${step + 1}`).join("  ")),
    key: item.id,
  };
};

const pictureTopic = (id, title, heading, make, more = {}) => ({
  id, title, heading, make, count: 4, canWrite: true, cols: PICTURE_COLS, ...more,
});


const YES_NO_TOPIC = {
  title: "Avunu / Kaadhu", heading: "Avunu / Kaadhu: look at the picture and tick (✓)",
  headingEn: "Yes / No: look at the picture and tick (✓)",
  levels: [["name", "What is it"], ["colour", "Colours"]],
  count: 10, cols: PICTURE_COLS, make: makeYesNo,
};

// it was a part of the maths paper MATHS-P02, so it is in Maths too
MATHS.splice(2, 0, { group: "Look and tick", topics: [{ id: "yes-no-maths", ...YES_NO_TOPIC }] });

const SPEECH = [
  { group: "Yes / No", topics: [{ id: "yes-no", ...YES_NO_TOPIC }] },
  {
    group: "Question words",
    topics: [
      pictureTopic("which", "Which (animal, vehicle, colour)", "Which: look at the picture and answer", speechTopic("which")),
      pictureTopic("what", "What (eating, carrying)", "What: look at the picture and answer", speechTopic("what")),
      pictureTopic("who", "Who", "Who: look at the picture and answer", speechTopic("who")),
      pictureTopic("where", "Where", "Where: look at the picture and answer", speechTopic("where")),
      pictureTopic("why", "Why", "Why: look at the picture and answer", makeWhy, { cols: { tick: 2, write: 2 } }),
      pictureTopic("how", "How many", "How many: count and answer", makeHowMany, { write: true }),
    ],
  },
  {
    group: "What are they doing",
    topics: [
      pictureTopic("action", "Action words", "Action words", makeAction),
      pictureTopic("father", "Father at work", "Father at work", doingTopic("father", both("What is father doing?", "Father em chestunnadu?"))),
      pictureTopic("mother", "Mother at work", "Mother at work", doingTopic("mother", both("What is mother doing?", "Mother em chestondi?"))),
      pictureTopic("playing", "Playing", "Playing", doingTopic("playing", both("What are they doing?", "Vaallu em chestunnaru?"))),
    ],
  },
  {
    group: "Words",
    topics: [
      pictureTopic("gender", "Gender", "Boy or girl", makeGender),
      pictureTopic("body-words", "Body parts", "Body parts: fill in the blank", blankTopic("body", [0])),
      pictureTopic("prepositions", "Prepositions", "Prepositions: fill in the blank", blankTopic("prepositions", [0, 1])),
      pictureTopic("plural", "Singular and plural", "Singular and plural", makePlural, { write: true }),
      pictureTopic("opposites", "Opposites", "Opposites", makeOpposite, { write: true }),
      { id: "opposites-match", title: "Opposites – match", heading: "Match the opposites", count: 1, marks: 5, make: makeOppositeMatch },
      { id: "compare-pictures", title: "Comparison", heading: "Comparison: tick (✓) the correct picture", count: 4, cols: PICTURE_COLS, make: makeCompare },
    ],
  },
  {
    group: "Pictures and stories",
    topics: [
      { id: "description", title: "Picture description", heading: "Picture description", count: 1, marks: 4, make: makeDescription },
      { id: "scene", title: "Complex pictures", heading: "Look at the picture and answer", count: 1, marks: 4, make: makeScene },
      { id: "sequence", title: "Sequencing", heading: "Put the story in order", count: 1, marks: 5, make: makeSequence },
    ],
  },
];

/* =========================================================
   ENGLISH
========================================================= */

const meaningOf = (item) => both(item.meaning, item.te.meaning);

const makeMeaning = () => {
  const item = pick(WORDS);
  return {
    p: both(`What is the meaning of "${item.word}"?`, `"${item.word}" ante enti?`),
    body: options(meaningOf(item), WORDS.map(meaningOf), 2),
    a: meaningOf(item),
    key: item.word,
  };
};

const makeMeaningMatch = () => {
  const items = shuffle(WORDS).slice(0, 5);
  const right = shuffle(items);
  const text = (language) => right.map((item) => meaningOf(item)[language]);
  return {
    p: both("Match the word with its meaning. Draw a line.", "Word ni meaning tho match cheyyi. Line geeyi."),
    body: { type: "match", left: items.map((item) => capital(item.word)), right: { en: text("en"), te: text("te") } },
    a: same(items.map((item, i) => `${i + 1} – ${"abcde"[right.indexOf(item)]}`).join(",  ")),
  };
};

const ENGLISH = [
  {
    group: "Mother Teresa and the Lost Puppy",
    topics: [
      { id: "meaning", title: "Word meanings", heading: "Word meanings", count: 4, canWrite: true, make: makeMeaning },
      { id: "meaning-match", title: "Match the meanings", heading: "Match the word and its meaning", count: 1, marks: 5, make: makeMeaningMatch },
    ],
  },
];

/* =========================================================
   ALL SUBJECTS
========================================================= */

export const PAPER_SUBJECTS = [
  { id: "maths", name: "Maths", icon: "🔢", code: "MATHS", groups: MATHS },
  { id: "evs", name: "EVS", icon: "🌱", code: "EVS", groups: EVS },
  { id: "speech", name: "Speech Therapy", icon: "🗣️", code: "SPEECH", groups: SPEECH },
  { id: "english", name: "English", icon: "🔤", code: "ENGLISH", groups: ENGLISH },
];

export const TOPICS = Object.fromEntries(
  PAPER_SUBJECTS.flatMap((subject) =>
    subject.groups.flatMap(({ topics }) => topics.map((topic) => [topic.id, { marks: 1, ...topic, subject }]))
  )
);

// the paper that was made by hand: 100 marks
export const FIRST_PAPER = {
  "money-total": { count: 25, marks: 1 },
  "money-sets": { count: 25, marks: 1 },
  explain: { count: 2, marks: 5, levels: ["0", "1"] },
  "size-up": { count: 5, marks: 1 },
  "size-down": { count: 5, marks: 1 },
  "yes-no-maths": { count: 30, marks: 1 },
};

/* ---------- make the questions of one topic ---------- */

const signature = (question) =>
  question.key ||
  JSON.stringify([
    question.p.en,
    question.pic || "",
    question.body.type === "options" ? question.a.en : question.body,
  ]);

// no question comes twice; fewer come back when there are no more
export function makeQuestions(topicId, count, levels, used = []) {
  const topic = TOPICS[topicId];
  const all = topic.levels ? topic.levels.map((level) => level[0]) : [undefined];
  const chosen = levels && levels.length ? all.filter((level) => levels.includes(level)) : all;
  const seen = new Set(used.map(signature));
  const questions = [];
  let turn = random(chosen.length);

  for (let tries = 0; questions.length < count && tries < count * 60 + 200; tries += 1) {
    const question = topic.make(chosen[turn % chosen.length]);
    const mark = signature(question);
    // a level without new questions must not stop the others
    turn += 1;
    if (!seen.has(mark)) {
      seen.add(mark);
      questions.push(question);
    }
  }
  return questions;
}

/* ---------- mix the questions of all topics ---------- */

// how many questions of a topic stand beside each other
export const colsOf = (section) => {
  const { cols } = TOPICS[section.topic];
  return cols ? cols[section.write ? "write" : "tick"] : 1;
};

// All questions in a random order. Two small questions share a line: a small
// one takes the next small one with it, so no half line stays empty.
const oneMix = (sections) => {
  const waiting = shuffle(sections.flatMap((section, s) => section.questions.map((_, i) => [s, i])));
  const isSmall = ([s]) => colsOf(sections[s]) > 1;
  const order = [];
  const alone = []; // a small question without a partner goes to the end
  while (waiting.length) {
    const next = waiting.shift();
    const partner = isSmall(next) ? waiting.findIndex(isSmall) : -1;
    if (!isSmall(next)) order.push(next);
    else if (partner < 0) alone.push(next);
    else order.push(next, ...waiting.splice(partner, 1));
  }
  return [...order, ...alone];
};

// how often the same topic comes a third, fourth ... time in a row
const repeats = (order) => order.filter(([s], at) => at > 1 && order[at - 1][0] === s && order[at - 2][0] === s).length;

// The order of a mixed paper: [[section, question], ...].
// The best of many random mixes, so one topic does not come in a long row.
export function mixQuestions(sections) {
  let best = oneMix(sections);
  for (let tries = 0; tries < 80 && repeats(best) > 0; tries += 1) {
    const other = oneMix(sections);
    if (repeats(other) < repeats(best)) best = other;
  }
  return best;
}