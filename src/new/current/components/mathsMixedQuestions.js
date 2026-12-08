// Question bank for the MATHS "Customized Mixed Level".
// Each topic follows the same rules as its own activity (same number
// ranges, same pictures). Hands-on levels (set the clock hands, pay at
// the shop, number-bond crossword ...) are not included.
//
// Extra fields used by the mixed level screens:
//   visual       – a picture shown above the options:
//                  { type: "clock" | "money" | "item" | "baskets" |
//                          "measure" | "sequence" | "compare", ... }
//   optionImages – { "A": { src, scale?, size? }, ... } picture options
//   itemImages   – the same, for "arrange" questions with pictures
//   answerLabel  – text for the answer key when the answer is a letter

import { bigSmallQuestions, longShortQuestions } from "./visualLengthQuestions";
import * as VisualLengthLevel2File from "./VisualLengthLevel2";
import * as MoreLessFile from "./MoreLess";

// these question makers live in other activity files
const fromFile = (file, name, fileName) => (...args) => {
  if (typeof file[name] !== "function") {
    throw new Error(
      `"${name}" is not exported from ${fileName}. Replace ${fileName} with the updated file.`
    );
  }
  return file[name](...args);
};

const makeLengthQuestion = fromFile(VisualLengthLevel2File, "makeQuestion", "VisualLengthLevel2.jsx");
const makeBasketQuestion = fromFile(MoreLessFile, "generateQuestion", "MoreLess.jsx");

/* =========================================
   TOPICS AND LEVELS
========================================= */

export const MATHS_SECTIONS = [
  {
    label: "Number Sense",
    topics: [
      {
        id: "compare",
        label: "Compare Numbers",
        icon: "⚖️",
        levels: [
          { level: "10", title: "Up to 10" },
          { level: "20", title: "Up to 20" },
          { level: "50", title: "Up to 50" },
          { level: "100", title: "Up to 100" },
        ],
      },
      {
        id: "order",
        label: "Ascending Order",
        icon: "🔢",
        levels: [
          { level: "20", title: "Up to 20" },
          { level: "100", title: "Up to 100" },
        ],
      },
      {
        id: "nsense",
        label: "Number Sense",
        icon: "🧠",
        numbered: true,
        levels: [
          { level: "1", title: "Before, After & Between" },
          { level: "2", title: "Smallest & Biggest" },
          { level: "3", title: "Correct Order" },
        ],
      },
      {
        id: "add",
        label: "Addition",
        icon: "➕",
        levels: [
          { level: "10", title: "Sums up to 10" },
          { level: "20", title: "Sums up to 20" },
          { level: "50", title: "Sums up to 50" },
          { level: "100", title: "Sums up to 100" },
        ],
      },
      {
        id: "sub",
        label: "Subtraction",
        icon: "➖",
        levels: [
          { level: "10", title: "Up to 10" },
          { level: "20", title: "Up to 20" },
          { level: "50", title: "Up to 50" },
          { level: "100", title: "Up to 100" },
        ],
      },
    ],
  },
  {
    label: "Mental Math",
    topics: [
      {
        id: "bonds",
        label: "Number Bonds",
        icon: "🔗",
        levels: [
          { level: "5", title: "Bonds up to 5" },
          { level: "10", title: "Bonds up to 10" },
          { level: "20a", title: "Up to 20: Find the total" },
          { level: "20b", title: "Up to 20: Missing 2nd number" },
          { level: "20c", title: "Up to 20: Missing 1st number" },
        ],
      },
      {
        id: "doubles",
        label: "Doubles",
        icon: "✌️",
        levels: [
          { level: "5", title: "Up to 5" },
          { level: "10", title: "Up to 10" },
          { level: "15", title: "Up to 15" },
          { level: "20", title: "Up to 20" },
        ],
      },
    ],
  },
  {
    label: "Clock",
    topics: [
      {
        id: "clock",
        label: "Clock",
        icon: "🕒",
        numbered: true,
        levels: [
          { level: "1", title: "Read the Clock (5 minutes)" },
          { level: "3", title: "Read Every Minute" },
        ],
      },
    ],
  },
  {
    label: "Money",
    topics: [
      {
        id: "money",
        label: "Money",
        icon: "💰",
        levels: [
          { level: "notes", title: "Count the Notes" },
          { level: "coins", title: "Count the Coins" },
          { level: "mixed", title: "Count Notes & Coins" },
          { level: "howmany", title: "How Many Make the Amount" },
          { level: "buy", title: "Notes Needed to Buy" },
        ],
      },
    ],
  },
  {
    label: "Length",
    topics: [
      {
        id: "length",
        label: "Length",
        icon: "📏",
        levels: [
          { level: "big", title: "Big & Small" },
          { level: "long", title: "Long & Short" },
          { level: "measure", title: "Measure with Paperclips" },
        ],
      },
    ],
  },
  {
    label: "Foundational Numeracy",
    topics: [
      {
        id: "moreless",
        label: "Less / More",
        icon: "🍎",
        levels: [{ level: "1", title: "Which Basket Has More / Less" }],
      },
      {
        id: "position",
        label: "Positioning",
        icon: "📍",
        levels: [{ level: "1", title: "Find the Position" }],
      },
      {
        id: "picsize",
        label: "Picture Sizes",
        icon: "🖼️",
        levels: [
          { level: "choose", title: "Biggest & Smallest" },
          { level: "order", title: "Arrange by Size" },
        ],
      },
    ],
  },
];

/* =========================================
   HELPERS
========================================= */

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const LETTERS = ["A", "B", "C", "D"];

// Correct answer + 3 different wrong answers from a pool, as strings
const numberOptions = (answer, pool) => {
  const choices = new Set([answer]);

  for (const value of shuffle(pool)) {
    if (choices.size === 4) break;
    choices.add(value);
  }

  return shuffle([...choices]).map(String);
};

// Wrong answers close to the correct one (never below 0)
const nearbyOptions = (answer, spread = 5) => {
  const pool = [];

  for (let value = answer - spread; value <= answer + spread; value++) {
    if (value >= 0 && value !== answer) pool.push(value);
  }

  return numberOptions(answer, pool);
};

const range = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

/* =========================================
   NUMBER SENSE
========================================= */

const makeCompareQuestion = (max) => {
  const left = randomInt(0, max);
  const right = randomInt(0, max);

  return {
    kind: "mcq",
    prompt: "Which sign goes in the box?",
    visual: { type: "compare", left, right },
    options: ["<", ">", "="],
    answer: left < right ? "<" : left > right ? ">" : "=",
  };
};

const makeOrderQuestion = (max) => {
  const numbers = shuffle(range(0, max)).slice(0, 3);

  return {
    kind: "arrange",
    prompt: "Arrange the numbers from smallest to biggest.",
    items: numbers.map(String),
    answer: [...numbers].sort((a, b) => a - b).map(String),
  };
};

const makeNumberSenseQuestion = (level) => {
  const max = 100;

  if (level === "1") {
    const type = randomInt(0, 2);

    if (type === 0) {
      const number = randomInt(1, max);
      return {
        kind: "mcq",
        prompt: `What number comes before ${number}?`,
        options: numberOptions(number - 1, [number - 2, number + 1, number + 2].filter((n) => n >= 0)),
        answer: String(number - 1),
      };
    }

    if (type === 1) {
      const number = randomInt(0, max - 1);
      return {
        kind: "mcq",
        prompt: `What number comes after ${number}?`,
        options: numberOptions(number + 1, [number - 1, number + 2, number + 3].filter((n) => n >= 0)),
        answer: String(number + 1),
      };
    }

    const first = randomInt(0, max - 2);
    return {
      kind: "mcq",
      prompt: `Which number comes between ${first} and ${first + 2}?`,
      options: numberOptions(first + 1, [first, first + 2, first + 3, first + 4]),
      answer: String(first + 1),
    };
  }

  const numbers = shuffle(range(0, max)).slice(0, 3);

  if (level === "2") {
    const biggest = Math.random() < 0.5;
    const answer = biggest ? Math.max(...numbers) : Math.min(...numbers);
    const extra = biggest ? Math.min(...numbers) - 1 : Math.max(...numbers) + 1;

    return {
      kind: "mcq",
      prompt: biggest
        ? `Which is the biggest number: ${numbers.join(", ")}?`
        : `Which is the smallest number: ${numbers.join(", ")}?`,
      options: numberOptions(
        answer,
        [...numbers.filter((n) => n !== answer), extra].filter((n) => n >= 0)
      ),
      answer: String(answer),
    };
  }

  // Level 3 – which order is correct
  const ascending = Math.random() < 0.5;
  const sorted = [...numbers].sort((a, b) => (ascending ? a - b : b - a));
  const [a, b, c] = numbers;
  const allOrders = [
    [a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a],
  ].map((order) => order.join(", "));
  const correct = sorted.join(", ");

  return {
    kind: "mcq",
    prompt: ascending
      ? "Which shows the numbers from smallest to biggest?"
      : "Which shows the numbers from biggest to smallest?",
    options: shuffle([
      correct,
      ...shuffle(allOrders.filter((order) => order !== correct)).slice(0, 3),
    ]),
    answer: correct,
  };
};

const makeAdditionQuestion = (limit) => {
  const answer = randomInt(2, limit - 1);
  const first = randomInt(1, answer - 1);

  return {
    kind: "mcq",
    prompt: `${first} + ${answer - first} = ?`,
    options: numberOptions(answer, range(2, limit - 1)),
    answer: String(answer),
  };
};

const makeSubtractionQuestion = (limit) => {
  const first = randomInt(1, limit - 1);
  const second = randomInt(0, first);

  return {
    kind: "mcq",
    prompt: `${first} − ${second} = ?`,
    options: numberOptions(first - second, range(0, limit - 1)),
    answer: String(first - second),
  };
};

/* =========================================
   MENTAL MATH
========================================= */

const makeBondQuestion = (max, blank) => {
  const total = randomInt(0, max);
  const first = randomInt(0, total);
  const second = total - first;
  const where = blank || ["first", "second", "total"][randomInt(0, 2)];

  const prompt =
    where === "total"
      ? `${first} + ${second} = ___`
      : where === "second"
      ? `${first} + ___ = ${total}`
      : `___ + ${second} = ${total}`;

  const answer = where === "total" ? total : where === "second" ? second : first;

  return {
    kind: "mcq",
    prompt: `Find the missing number: ${prompt}`,
    options: numberOptions(answer, range(0, max)),
    answer: String(answer),
  };
};

const DOUBLES_MAX = { 5: 2, 10: 5, 15: 7, 20: 10 };

const makeDoublesQuestion = (level) => {
  const number = randomInt(1, DOUBLES_MAX[level]);
  const answer = number * 2;

  return {
    kind: "mcq",
    prompt: `What is double ${number}? (${number} + ${number})`,
    options: numberOptions(answer, range(0, Number(level))),
    answer: String(answer),
  };
};

/* =========================================
   CLOCK
========================================= */

const timeText = (hour, minute) => `${hour}:${String(minute).padStart(2, "0")}`;

const makeClockQuestion = (level) => {
  const step = level === "1" ? 5 : 1;
  const hour = randomInt(1, 12);
  const minute = randomInt(0, 60 / step - 1) * step;
  const answer = timeText(hour, minute);

  const options = new Set([answer]);

  while (options.size < 4) {
    options.add(timeText(randomInt(1, 12), randomInt(0, 60 / step - 1) * step));
  }

  return {
    kind: "mcq",
    prompt: "What time is shown on the clock?",
    visual: { type: "clock", hour, minute },
    options: shuffle([...options]),
    answer,
  };
};

/* =========================================
   MONEY (same note / coin pictures as the Money activities)
========================================= */

export const MONEY_IMAGES = {
  "note-10": "/money-notes/ten-rupee-note.png",
  "note-20": "/money-notes/20-rupee-note.png",
  "note-50": "/money-notes/50-rupee-note.png",
  "coin-1": "/money-coins/one-rupee-coin.png",
  "coin-2": "/money-coins/two-rupee-coin.png",
  "coin-5": "/money-coins/five-rupee-coin.png",
};

const rupees = (value) => `₹${value}`;

// Notes and/or coins whose total stays below ₹100
// (at most 5 notes and 6 coins, like Money Level 1)
const makeCountMoneyQuestion = (level) => {
  const noteValues = level === "coins" ? [] : shuffle([10, 20, 50]).slice(0, randomInt(1, 3));
  const coinValues = level === "notes" ? [] : shuffle([1, 2, 5]).slice(0, randomInt(1, 3));

  const items = [];
  let total = 0;

  [...noteValues.map((value) => ({ value, kind: "note" })),
   ...coinValues.map((value) => ({ value, kind: "coin" }))].forEach((item) => {
    if (total + item.value < 100) {
      items.push(item);
      total += item.value;
    }
  });

  const kinds = [
    ...noteValues.map((value) => ({ value, kind: "note" })),
    ...coinValues.map((value) => ({ value, kind: "coin" })),
  ];
  const target = randomInt(items.length, 8);

  while (items.length < target) {
    const notes = items.filter((item) => item.kind === "note").length;
    const coins = items.length - notes;
    const fits = shuffle(kinds).filter(
      (item) =>
        total + item.value < 100 &&
        (item.kind === "note" ? notes < 5 : coins < 6)
    );

    if (fits.length === 0) break;

    items.push(fits[0]);
    total += fits[0].value;
  }

  // Notes first, then coins, biggest first: easier to count
  items.sort((a, b) =>
    a.kind === b.kind ? b.value - a.value : a.kind === "note" ? -1 : 1
  );

  const spread = level === "coins" ? 4 : 10;

  return {
    kind: "mcq",
    prompt: "How much money is this altogether?",
    visual: { type: "money", items },
    options: nearbyOptions(total, spread).map((value) => rupees(value)),
    answer: rupees(total),
  };
};

const makeHowManyQuestion = () => {
  const [denomination, kind] = shuffle([
    [10, "note"], [20, "note"], [50, "note"], [1, "coin"], [2, "coin"],
  ])[0];

  // keep coin answers small enough to work out
  const maxTotal = kind === "coin" ? 20 : 100;
  const total = denomination * randomInt(1, Math.floor(maxTotal / denomination));
  const answer = total / denomination;

  return {
    kind: "mcq",
    prompt: `How many ${rupees(denomination)} ${kind}s make ${rupees(total)}?`,
    visual: { type: "money", items: [{ value: denomination, kind }] },
    // wrong answers close to the right one, never 0
    options: numberOptions(
      answer,
      range(Math.max(1, answer - 3), answer + 4).filter((value) => value !== answer)
    ),
    answer: String(answer),
  };
};

// Shop items, e.g. 40_03.png costs ₹40 (same pictures as Money Level 3)
const itemContext = require.context(
  "../../../assets/money-items",
  false,
  /\.(png|jpe?g|webp)$/i
);

const SHOP_ITEMS = itemContext
  .keys()
  .map((key) => {
    const match = key.match(/(\d+)_\d+\.(png|jpe?g|webp)$/i);
    if (!match) return null;
    const image = itemContext(key);
    return { price: Number(match[1]), image: image.default || image };
  })
  .filter((item) => item && item.price > 0 && item.price % 10 === 0);

const makeBuyQuestion = () => {
  const denomination = Math.random() < 0.5 ? 10 : 20;
  const items = SHOP_ITEMS.filter((item) => item.price % denomination === 0);
  const pool = items.length ? items : SHOP_ITEMS.filter((item) => item.price % 10 === 0);
  const usedDenomination = items.length ? denomination : 10;
  const item = pool[randomInt(0, pool.length - 1)];
  const answer = item.price / usedDenomination;

  return {
    kind: "mcq",
    prompt: `This costs ${rupees(item.price)}. How many ${rupees(usedDenomination)} notes do you need to buy it?`,
    visual: { type: "item", src: item.image, price: item.price, note: usedDenomination },
    options: numberOptions(answer, range(1, answer + 4).filter((value) => value !== answer)),
    answer: String(answer),
  };
};

/* =========================================
   LENGTH
========================================= */

// Visual Length Level 1 questions: 2 or 4 pictures to choose from
// Long / Short pictures that exist in public/visual-length/long-short.
// Only pencil and ruler are on GitHub right now. After adding
// "<name>-long.png" and "<name>-short.png" there, add the name here.
const LONG_SHORT_PICTURES_READY = ["pencil", "ruler"];

const questionImages = (question) =>
  question.questionType === "four-picture"
    ? question.options.map((option) => option.image)
    : [question.leftImage, question.rightImage];

const READY_LONG_SHORT_QUESTIONS = longShortQuestions.filter((question) =>
  questionImages(question).every((src) =>
    LONG_SHORT_PICTURES_READY.some((name) =>
      String(src).endsWith(`/${name}-long.png`) || String(src).endsWith(`/${name}-short.png`)
    )
  )
);

const makePictureLengthQuestion = (bank) => {
  const source = bank[randomInt(0, bank.length - 1)];

  if (source.questionType === "four-picture") {
    const optionImages = {};
    let answer = "A";

    source.options.forEach((option, index) => {
      optionImages[LETTERS[index]] = {
        src: option.image,
        scale: option.scale,
        stretch: source.comparison === "length",
      };
      if (option.id === source.answer) answer = LETTERS[index];
    });

    return {
      kind: "mcq",
      prompt: source.prompt,
      options: LETTERS.slice(0, source.options.length),
      optionImages,
      answer,
    };
  }

  return {
    kind: "mcq",
    prompt: source.prompt,
    options: ["A", "B"],
    optionImages: {
      A: { src: source.leftImage },
      B: { src: source.rightImage },
    },
    answer: source.answer === "left" ? "A" : "B",
  };
};

const makeMeasureQuestion = () => {
  const question = makeLengthQuestion();

  return {
    kind: "mcq",
    prompt: `${question.prompt} (in paperclips)`,
    visual: { type: "measure", question },
    options: question.options.map(String),
    answer: String(question.answer),
  };
};

/* =========================================
   FOUNDATIONAL NUMERACY
========================================= */

const makeMoreLessQuestion = () => {
  const question = makeBasketQuestion();

  return {
    kind: "mcq",
    prompt: `Which basket has ${question.askMore ? "MORE" : "LESS"} ${question.object.name}?`,
    visual: {
      type: "baskets",
      countA: question.countA,
      countB: question.countB,
      object: question.object, // fruit drawing + how the fruits are piled
    },
    options: ["Basket A", "Basket B"],
    answer: `Basket ${question.correctAnswer}`,
  };
};

// Positioning pictures (same folder as the Positioning activity)
const positionContext = require.context(
  "../../../assets/positioning",
  false,
  /\.(png|jpe?g|webp)$/i
);

const POSITION_IMAGES = positionContext.keys().map((key) => {
  const image = positionContext(key);
  return image.default || image;
});

const ordinal = (number) =>
  number === 1 ? "1st" : number === 2 ? "2nd" : number === 3 ? "3rd" : `${number}th`;

const makePositionQuestion = () => {
  const count = Math.random() < 0.5 ? 4 : 5;
  const row = shuffle(POSITION_IMAGES).slice(0, count);
  const fromLeft = Math.random() < 0.5;
  const position = randomInt(1, count);
  const correct = row[fromLeft ? position - 1 : count - position];

  // the 3 wrong choices are other pictures from the row
  const choices = shuffle([
    correct,
    ...shuffle(row.filter((image) => image !== correct)).slice(0, 3),
  ]);

  const optionImages = {};
  choices.forEach((src, index) => {
    optionImages[LETTERS[index]] = { src };
  });

  return {
    kind: "mcq",
    prompt: `Which picture is ${ordinal(position)} from the ${fromLeft ? "left" : "right"}?`,
    visual: { type: "sequence", images: row },
    options: LETTERS.slice(0, choices.length),
    optionImages,
    answer: LETTERS[choices.indexOf(correct)],
  };
};

// Picture sets in 4 sizes: apple_01_smallest ... apple_04_largest
const sizeContext = require.context(
  "../../../assets/images/ascending-order",
  false,
  /\.(png|jpe?g|webp)$/i
);

const SIZE_SETS = (() => {
  const sets = {};

  sizeContext.keys().forEach((key) => {
    const match = key.match(/([^/]+)_(\d+)_(smallest|small|medium|largest)\.(png|jpe?g|webp)$/i);
    if (!match) return;

    const image = sizeContext(key);
    (sets[match[1]] = sets[match[1]] || []).push({
      order: Number(match[2]),
      src: image.default || image,
    });
  });

  return Object.entries(sets)
    .map(([name, items]) => ({
      name: name.replace(/[-_]/g, " "),
      items: items.sort((a, b) => a.order - b.order),
    }))
    .filter((set) => set.items.length === 4);
})();

const SIZE_LABELS = ["Smallest", "Small", "Medium", "Biggest"];

const makePictureSizeQuestion = (level) => {
  const set = SIZE_SETS[randomInt(0, SIZE_SETS.length - 1)];
  const items = shuffle(set.items);

  if (level === "order") {
    const ascending = Math.random() < 0.5;
    const itemImages = {};

    items.forEach((item) => {
      itemImages[SIZE_LABELS[item.order - 1]] = { src: item.src, size: item.order };
    });

    const sorted = [...set.items].sort((a, b) =>
      ascending ? a.order - b.order : b.order - a.order
    );

    return {
      kind: "arrange",
      prompt: ascending
        ? "Arrange the pictures from smallest to biggest."
        : "Arrange the pictures from biggest to smallest.",
      items: items.map((item) => SIZE_LABELS[item.order - 1]),
      itemImages,
      answer: sorted.map((item) => SIZE_LABELS[item.order - 1]),
    };
  }

  const biggest = Math.random() < 0.5;
  const optionImages = {};

  items.forEach((item, index) => {
    optionImages[LETTERS[index]] = { src: item.src, size: item.order };
  });

  const correctIndex = items.findIndex(
    (item) => item.order === (biggest ? 4 : 1)
  );

  return {
    kind: "mcq",
    prompt: biggest ? "Which one is the biggest?" : "Which one is the smallest?",
    options: LETTERS,
    optionImages,
    answer: LETTERS[correctIndex],
  };
};

/* =========================================
   MAKE ONE QUESTION
   topicId + level, e.g. ("add", "20")
========================================= */

export function makeMathsQuestion(topicId, level) {
  switch (topicId) {
    case "compare":
      return makeCompareQuestion(Number(level));
    case "order":
      return makeOrderQuestion(Number(level));
    case "nsense":
      return makeNumberSenseQuestion(level);
    case "add":
      return makeAdditionQuestion(Number(level));
    case "sub":
      return makeSubtractionQuestion(Number(level));
    case "bonds":
      if (level === "20a") return makeBondQuestion(20, "total");
      if (level === "20b") return makeBondQuestion(20, "second");
      if (level === "20c") return makeBondQuestion(20, "first");
      return makeBondQuestion(Number(level));
    case "doubles":
      return makeDoublesQuestion(level);
    case "clock":
      return makeClockQuestion(level);
    case "money":
      if (level === "howmany") return makeHowManyQuestion();
      if (level === "buy") return makeBuyQuestion();
      return makeCountMoneyQuestion(level);
    case "length":
      if (level === "measure") return makeMeasureQuestion();
      return makePictureLengthQuestion(
        level === "big"
          ? bigSmallQuestions
          : READY_LONG_SHORT_QUESTIONS.length > 0
          ? READY_LONG_SHORT_QUESTIONS
          : longShortQuestions
      );
    case "moreless":
      return makeMoreLessQuestion();
    case "position":
      return makePositionQuestion();
    case "picsize":
      return makePictureSizeQuestion(level);
    default:
      throw new Error(`Unknown maths topic: ${topicId}`);
  }
}