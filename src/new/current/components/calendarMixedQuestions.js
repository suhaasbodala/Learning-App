// Question bank for the Calendar "Customized Mixed Level".
// Day, Week and Month questions are written here (same questions as
// DayPractice, WeekPractice and MonthPractice). Date and Year questions
// come from DateQuestions.js and YearQuestions.js.
//
// Every question is returned in one of three shapes:
//   { kind: "mcq",     prompt, options, answer }
//   { kind: "blanks",  prompt, sequence: [{ text } | { blank: i }], answers, options }
//   { kind: "arrange", prompt, items, answer }

import { makeDateQuestion } from "./DateQuestions";
import { makeYearQuestion } from "./YearQuestions";

/* =========================================
   LEVEL LIST (shown on the setup screen)
========================================= */

export const CALENDAR_TOPICS = [
  {
    id: "day",
    label: "Day",
    icon: "☀️",
    levels: [
      { level: "1", title: "Find the Day" },
      { level: "2", title: "N Days Before & After" },
    ],
  },
  {
    id: "week",
    label: "Week",
    icon: "📆",
    levels: [
      { level: "1", title: "Identify the Day" },
      { level: "2", title: "Fill in the Blanks" },
      { level: "3", title: "Arrange the Weekdays" },
    ],
  },
  {
    id: "month",
    label: "Month",
    icon: "🌙",
    levels: [
      { level: "1", title: "Month Before & After" },
      { level: "2", title: "Month Order & Days" },
      { level: "3", title: "Fill in the Blanks" },
      { level: "4", title: "Arrange the Months" },
    ],
  },
  {
    id: "date",
    label: "Date",
    icon: "🔢",
    levels: [
      { level: "1", title: "Date Format" },
      { level: "2", title: "Month & Year" },
      { level: "3", title: "Yesterday & Tomorrow" },
    ],
  },
  {
    id: "year",
    label: "Year",
    icon: "🎆",
    levels: [
      { level: "1", title: "Find the Day" },
      { level: "2", title: "Important Days" },
    ],
  },
];

// "day-1", "week-3", ...
export const levelKey = (topicId, level) => `${topicId}-${level}`;

export const ALL_LEVEL_KEYS = CALENDAR_TOPICS.flatMap((topic) =>
  topic.levels.map((item) => levelKey(topic.id, item.level))
);

export const getLevelInfo = (key) => {
  const [topicId, level] = key.split("-");
  const topic = CALENDAR_TOPICS.find((item) => item.id === topicId);
  const info = topic?.levels.find((item) => item.level === level);

  return {
    topicId,
    level,
    topicLabel: topic?.label ?? topicId,
    icon: topic?.icon ?? "📅",
    title: info?.title ?? "",
    label: `${topic?.label ?? topicId} · Level ${level}`,
  };
};

/* =========================================
   HELPERS
========================================= */

const WEEK_DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Day practice uses Monday as the first day
const DAY_PRACTICE_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const WEEK_ORDINALS = [
  "first", "second", "third", "fourth", "fifth", "sixth", "seventh",
];

const randomIndex = (length) => Math.floor(Math.random() * length);

const wrap = (index, length) => ((index % length) + length) % length;

export const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const ordinalNumber = (number) => {
  if (number % 100 >= 11 && number % 100 <= 13) return `${number}th`;

  switch (number % 10) {
    case 1:
      return `${number}st`;
    case 2:
      return `${number}nd`;
    case 3:
      return `${number}rd`;
    default:
      return `${number}th`;
  }
};

// Correct answer + 3 random wrong answers, shuffled
const mcq = (prompt, answer, allChoices) => ({
  kind: "mcq",
  prompt,
  answer,
  options: shuffle([
    answer,
    ...shuffle(allChoices.filter((item) => item !== answer)).slice(0, 3),
  ]),
});

// Shows the first and last item, the middle 2 or 3 items are blanks.
// Always 6 options.
const blanks = (prompt, list) => {
  const blankCount = Math.random() < 0.5 ? 2 : 3;
  const start = randomIndex(list.length);

  const sequence = Array.from(
    { length: blankCount + 2 },
    (_, index) => list[(start + index) % list.length]
  );

  const answers = sequence.slice(1, -1);

  const wrongOptions = shuffle(
    list.filter((item) => !answers.includes(item))
  ).slice(0, 6 - blankCount);

  return {
    kind: "blanks",
    prompt,
    sequence: sequence.map((item, index) =>
      index === 0 || index === sequence.length - 1
        ? { text: item }
        : { blank: index - 1 }
    ),
    answers,
    options: shuffle([...answers, ...wrongOptions]),
  };
};

/* =========================================
   DAY QUESTIONS (same as DayPractice)
========================================= */

const DAY_LEVEL_1 = [
  {
    offset: 1,
    en: (d) => `If today is ${d}, what day will tomorrow be?`,
    te: (d) => `Okkavela ivvala ${d} ayyithe, repu em day avtadi?`,
  },
  {
    offset: -1,
    en: (d) => `If today is ${d}, what day was yesterday?`,
    te: (d) => `Okkavela ivvala ${d} ayyithe, ninna em day avtadi?`,
  },
  {
    offset: 1,
    en: (d) => `If yesterday was ${d}, what day is today?`,
    te: (d) => `Okkavela ninna ${d} ayyithe, ivvala em day avtadi?`,
  },
  {
    offset: -1,
    en: (d) => `If tomorrow is ${d}, what day is today?`,
    te: (d) => `Okkavela repu ${d} ayyithe, ivvala em day avtadi?`,
  },
  {
    offset: 2,
    en: (d) => `If yesterday was ${d}, what day will tomorrow be?`,
    te: (d) => `Okkavela ninna ${d} ayyithe, repu em day avtadi?`,
  },
  {
    offset: -2,
    en: (d) => `If tomorrow is ${d}, what day was yesterday?`,
    te: (d) => `Okkavela repu ${d} ayyithe, ninna em day avtadi?`,
  },
  {
    offset: 2,
    en: (d) => `If today is ${d}, what day will the day after tomorrow be?`,
    te: (d) => `Okkavela ivvala ${d} ayyithe, ellundi em day avtadi?`,
  },
  {
    offset: -2,
    en: (d) => `If today is ${d}, what day was the day before yesterday?`,
    te: (d) => `Okkavela ivvala ${d} ayyithe, monna em day?`,
  },
];

const DAY_LEVEL_2 = [
  {
    sign: 1,
    en: (d, n) => `If today is ${d}, what day will it be after ${n} days?`,
    te: (d, n) =>
      `Okkavela ivvala ${d} ayithe, ${n} days tarvatha em day avtadi?`,
  },
  {
    sign: -1,
    en: (d, n) => `If today is ${d}, what day was it ${n} days ago?`,
    te: (d, n) =>
      `Okkavela ivvala ${d} ayithe, ${n} days mundhu em day vachindhi?`,
  },
  {
    sign: -1,
    en: (d, n) => `If it will be ${d} after ${n} days, what day is today?`,
    te: (d, n) =>
      `Okkavela ${n} days tarvatha ${d} ayithe, ivvala em day avtadi?`,
  },
  {
    sign: 1,
    en: (d, n) => `If it was ${d} ${n} days ago, what day is today?`,
    te: (d, n) =>
      `Okkavela ${n} days mundhu ${d} ayithe, ivvala em day avtadi?`,
  },
];

const makeDayQuestion = (level, language) => {
  const given = randomIndex(7);
  const dayName = DAY_PRACTICE_DAYS[given];

  if (level === "1") {
    const type = DAY_LEVEL_1[randomIndex(DAY_LEVEL_1.length)];
    const answer = DAY_PRACTICE_DAYS[wrap(given + type.offset, 7)];

    return mcq(type[language](dayName), answer, DAY_PRACTICE_DAYS);
  }

  const type = DAY_LEVEL_2[randomIndex(DAY_LEVEL_2.length)];
  const number = randomIndex(10) + 1; // 1 to 10 days
  const answer = DAY_PRACTICE_DAYS[wrap(given + type.sign * number, 7)];

  return mcq(type[language](dayName, number), answer, DAY_PRACTICE_DAYS);
};

/* =========================================
   WEEK QUESTIONS (same as WeekPractice)
========================================= */

const makeWeekQuestion = (level, language) => {
  const isTe = language === "te";

  if (level === "1") {
    const index = randomIndex(7);

    const prompt = isTe
      ? `Week lo ${ordinalNumber(index + 1)} day enti?`
      : `The ${WEEK_ORDINALS[index]} day of the week is`;

    return mcq(prompt, WEEK_DAYS[index], WEEK_DAYS);
  }

  if (level === "2") {
    return blanks(
      isTe ? "Missing days ni fill cheyyandi:" : "Fill in the missing days:",
      WEEK_DAYS
    );
  }

  return {
    kind: "arrange",
    prompt: isTe
      ? "Weekdays ni correct order lo arrange cheyyandi."
      : "Arrange the weekdays in the correct order.",
    items: shuffle(WEEK_DAYS),
    answer: WEEK_DAYS,
  };
};

/* =========================================
   MONTH QUESTIONS (same as MonthPractice)
========================================= */

const makeMonthQuestion = (level, language) => {
  const isTe = language === "te";

  if (level === "1") {
    const index = randomIndex(12);
    const month = MONTHS[index];

    const types = [
      {
        offset: 1,
        en: `If this month is ${month}, what will next month be?`,
        te: `Okkavela present month ${month} ayithe, next month emiti?`,
      },
      {
        offset: -1,
        en: `If this month is ${month}, what was last month?`,
        te: `Okkavela present month ${month} ayithe, last month emiti?`,
      },
      {
        offset: 1,
        en: `If last month was ${month}, what is the present month?`,
        te: `Okkavela last month ${month} ayithe, present month emiti?`,
      },
      {
        offset: -1,
        en: `If next month is ${month}, what is the present month?`,
        te: `Okkavela next month ${month} ayithe, present month emiti?`,
      },
      {
        offset: 2,
        en: `If last month was ${month}, what will next month be?`,
        te: `Okkavela last month ${month} ayithe, next month emiti?`,
      },
      {
        offset: -2,
        en: `If next month is ${month}, what was last month?`,
        te: `Okkavela next month ${month} ayithe, last month emiti?`,
      },
    ];

    const type = types[randomIndex(types.length)];
    const answer = MONTHS[wrap(index + type.offset, 12)];

    return mcq(type[language], answer, MONTHS);
  }

  if (level === "2") {
    const index = randomIndex(12);
    const month = MONTHS[index];

    if (Math.random() < 0.5) {
      const prompt = isTe
        ? `Year lo ${month} enno month?`
        : `${month} is which month of the year?`;

      const allOrdinals = MONTHS.map(
        (_, i) => `${ordinalNumber(i + 1)} month`
      );

      return mcq(prompt, `${ordinalNumber(index + 1)} month`, allOrdinals);
    }

    const prompt = isTe
      ? `${month} month lo enni days untayi?`
      : `How many days are there in ${month}?`;

    return mcq(prompt, String(DAYS_IN_MONTH[index]), ["28", "29", "30", "31"]);
  }

  if (level === "3") {
    return blanks(
      isTe ? "Missing months ni fill cheyyandi:" : "Fill in the missing months:",
      MONTHS
    );
  }

  return {
    kind: "arrange",
    prompt: isTe
      ? "12 months ni correct order lo arrange cheyyandi."
      : "Arrange all 12 months in the correct order.",
    items: shuffle(MONTHS),
    answer: MONTHS,
  };
};

/* =========================================
   MAKE ONE QUESTION FOR A LEVEL
   key: "day-1", "month-3", ...   language: "en" | "te"
========================================= */

export function makeMixedQuestion(key, language = "en") {
  const { topicId, level } = getLevelInfo(key);

  if (topicId === "day") return makeDayQuestion(level, language);
  if (topicId === "week") return makeWeekQuestion(level, language);
  if (topicId === "month") return makeMonthQuestion(level, language);

  const q =
    topicId === "date"
      ? makeDateQuestion(level, language)
      : makeYearQuestion(level, language);

  return {
    kind: "mcq",
    prompt: q.prompt,
    options: q.options,
    answer: q.answer,
  };
}

/* =========================================
   QUESTION PLAN
   Spreads `count` questions evenly over the chosen levels, in random
   order, trying not to repeat the same level twice in a row.
========================================= */

export function buildPlan(selectedKeys, count) {
  if (selectedKeys.length === 0) return [];

  const pool = [];

  while (pool.length < count) {
    pool.push(...shuffle(selectedKeys));
  }

  const plan = shuffle(pool.slice(0, count));

  for (let i = 1; i < plan.length; i++) {
    if (plan[i] !== plan[i - 1]) continue;

    const swapIndex = plan.findIndex(
      (key, j) =>
        j > i &&
        key !== plan[i] &&
        plan[j - 1] !== plan[i] &&
        (j + 1 >= plan.length || plan[j + 1] !== plan[i])
    );

    if (swapIndex !== -1) {
      [plan[i], plan[swapIndex]] = [plan[swapIndex], plan[i]];
    }
  }

  return plan;
}