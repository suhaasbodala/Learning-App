// Grade 2 Academics – questions for Week, Month and Year.
// Same questions as Grade2Week, Grade2Month and Grade2Year.
// Every question: { prompt, answer, options, instruction }

/* =========================================
   HELPERS
========================================= */

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const ORDINALS = [
  "First", "Second", "Third", "Fourth", "Fifth", "Sixth",
  "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth",
];

const MONTH_DAYS = {
  January: 31,
  February: 28,
  March: 31,
  April: 30,
  May: 31,
  June: 30,
  July: 31,
  August: 31,
  September: 30,
  October: 31,
  November: 30,
  December: 31,
};

const randomIndex = (length) => Math.floor(Math.random() * length);

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// Correct answer + 3 different wrong answers, shuffled
const makeOptions = (answer, choices) =>
  shuffle([
    answer,
    ...shuffle(choices.filter((item) => item !== answer)).slice(0, 3),
  ]);

const getDay = (index) => DAYS[(index + DAYS.length) % DAYS.length];

/* =========================================
   WEEK (levels 1 – 4)
========================================= */

const makeWeekQuestion = (level) => {
  const index = randomIndex(DAYS.length);

  if (level === "1") {
    return {
      prompt: `What is the ${ORDINALS[index]} day of the week?`,
      answer: DAYS[index],
      instruction: "Choose the correct day of the week.",
    };
  }

  if (level === "2") {
    return {
      prompt: `Which day comes before ${DAYS[index]}?`,
      answer: getDay(index - 1),
      instruction: "Choose the day before today.",
    };
  }

  if (level === "3") {
    return {
      prompt: `Which day comes after ${DAYS[index]}?`,
      answer: getDay(index + 1),
      instruction: "Choose the day after today.",
    };
  }

  // Levels 5 and 6 – count n days after / before a day
  //   5A: after 1–4 days    5B: after 5–7 days
  //   6A: before 1–4 days   6B: before 5–7 days
  const COUNT_LEVELS = {
    "5A": { forward: true, from: 1, to: 4 },
    "5B": { forward: true, from: 5, to: 7 },
    "6A": { forward: false, from: 1, to: 4 },
    "6B": { forward: false, from: 5, to: 7 },
  };
  if (COUNT_LEVELS[level]) {
    const { forward, from, to } = COUNT_LEVELS[level];
    const n = from + randomIndex(to - from + 1);
    const daysWord = n === 1 ? "1 day" : `${n} days`;
    const start = DAYS[index];
    return {
      prompt: forward
        ? `Which day comes ${daysWord} after ${start}?`
        : `Which day comes ${daysWord} before ${start}?`,
      answer: getDay(index + (forward ? n : -n)),
      instruction:
        n === 7
          ? `A week has 7 days. Count ${forward ? "forward" : "back"} 7 days from ${start}.`
          : `Start at ${start} and count ${forward ? "forward" : "back"} ${daysWord}.`,
    };
  }

  // Level 4 – yesterday, today and tomorrow. One day is given and he
  // fills BOTH blanks (the other two days). Answers are pairs of days.
  //   4A: today is given      → yesterday ___ and tomorrow ___
  //   4B: yesterday is given  → today ___ and tomorrow ___
  //   4C: tomorrow is given   → today ___ and yesterday ___
  //   4D: one blank only, all six kinds mixed (see below)
  const day = (offset) => getDay(index + offset);
  const OFFSET = { yesterday: -1, today: 0, tomorrow: 1 };

  // 4D: ONE blank, every kind: any one day is given, find one other day
  //   today → yesterday, today → tomorrow,
  //   yesterday → today, yesterday → tomorrow,
  //   tomorrow → today, tomorrow → yesterday
  if (level === "4D") {
    const SINGLE = [
      ["today", "yesterday"],
      ["today", "tomorrow"],
      ["yesterday", "today"],
      ["yesterday", "tomorrow"],
      ["tomorrow", "today"],
      ["tomorrow", "yesterday"],
    ];
    const [given, find] = SINGLE[randomIndex(SINGLE.length)];
    const GIVEN = {
      today: `If today is ${day(0)}`,
      yesterday: `If yesterday was ${day(-1)}`,
      tomorrow: `If tomorrow is ${day(1)}`,
    };
    const FIND = {
      today: "today is __________.",
      yesterday: "yesterday was __________.",
      tomorrow: "tomorrow will be __________.",
    };
    const HINT = {
      "today-yesterday": "Yesterday is the day before today.",
      "today-tomorrow": "Tomorrow is the day after today.",
      "yesterday-today": "Today is the day after yesterday.",
      "yesterday-tomorrow": "Tomorrow is two days after yesterday.",
      "tomorrow-today": "Today is the day before tomorrow.",
      "tomorrow-yesterday": "Yesterday is two days before tomorrow.",
    };
    return {
      prompt: `${GIVEN[given]}, ${FIND[find]}`,
      answer: day(OFFSET[find]),
      instruction: HINT[`${given}-${find}`],
    };
  }

  const KINDS = {
    "4A": [["today", "yesterday", "tomorrow"]],
    "4B": [["yesterday", "today", "tomorrow"]],
    "4C": [["tomorrow", "today", "yesterday"]],
  };
  const list = KINDS[level] || KINDS["4A"];
  const [given, first, second] = list[randomIndex(list.length)];

  const GIVEN_TEXT = {
    today: `If today is ${day(0)}`,
    yesterday: `If yesterday was ${day(-1)}`,
    tomorrow: `If tomorrow is ${day(1)}`,
  };
  const BLANK_TEXT = {
    today: "today is __________",
    yesterday: "yesterday was __________",
    tomorrow: "tomorrow will be __________",
  };
  const HINTS = {
    today: "Yesterday is the day before today. Tomorrow is the day after today.",
    yesterday: "Today is 1 day after yesterday. Tomorrow is 2 days after yesterday.",
    tomorrow: "Today is 1 day before tomorrow. Yesterday is 2 days before tomorrow.",
  };

  const pair = (a, b) => `${a}, ${b}`;
  const a = OFFSET[first];
  const b = OFFSET[second];
  const answer = pair(day(a), day(b));

  // wrong choices that look close: swapped, or one / both days shifted
  const tries = [
    pair(day(b), day(a)),
    pair(day(a + 1), day(b + 1)),
    pair(day(a - 1), day(b - 1)),
    pair(day(a), day(b + 1)),
    pair(day(a - 1), day(b)),
    pair(day(a + 1), day(b)),
    pair(day(a), day(b - 1)),
  ];
  const wrong = [];
  tries
    .sort(() => Math.random() - 0.5)
    .forEach((option) => {
      const [x, y] = option.split(", ");
      if (x !== y && option !== answer && !wrong.includes(option) && wrong.length < 3) wrong.push(option);
    });
  const options = [answer, ...wrong].sort(() => Math.random() - 0.5);

  return {
    prompt: `${GIVEN_TEXT[given]}, ${BLANK_TEXT[first]} and ${BLANK_TEXT[second]}.`,
    answer,
    options,
    instruction: HINTS[given],
  };
};

/* =========================================
   MONTH (levels 1 – 4)
========================================= */

const makeMonthQuestion = (level) => {
  const index = randomIndex(MONTHS.length);
  const month = MONTHS[index];

  if (level === "1") {
    return {
      prompt: `What is the ${ORDINALS[index]} month of the year?`,
      answer: month,
      instruction: "Choose the correct month.",
    };
  }

  if (level === "2") {
    return {
      prompt: `Which month comes before ${month}?`,
      answer: MONTHS[(index + 11) % 12],
      instruction: "Find the month that comes before.",
    };
  }

  if (level === "3") {
    return {
      prompt: `Which month comes after ${month}?`,
      answer: MONTHS[(index + 1) % 12],
      instruction: "Find the month that comes after.",
    };
  }

  // Level 4 – days in a month
  return {
    prompt: `How many days are there in ${month}?`,
    answer: String(MONTH_DAYS[month]),
    options: shuffle(["28", "29", "30", "31"]),
    instruction: "Choose the correct number of days.",
  };
};

/* =========================================
   YEAR (level 1)
========================================= */

const YEAR_PROMPTS = [
  "How many months are there in a year?",
  "A year has how many months?",
  "Count the months in one year. How many are there?",
  "How many months make one complete year?",
];

const makeYearQuestion = () => ({
  prompt: YEAR_PROMPTS[randomIndex(YEAR_PROMPTS.length)],
  answer: "12",
  options: shuffle(["10", "11", "12", "13"]),
  instruction: "Choose the correct number of months.",
});

/* =========================================
   TOPICS AND LEVELS
   type "questions" = multiple choice: practice, print and quiz
   type "activity"  = hands-on arranging game (opens the original screen)
========================================= */

export const GRADE2_TOPICS = {
  week: {
    title: "Week",
    icon: "📆",
    choices: DAYS,
    makeQuestion: makeWeekQuestion,
    levels: [
      {
        value: "-1",
        name: "Play with the Week",
        type: "activity",
        hint: "Arrange all 7 days of the week in the correct order.",
      },
      {
        value: "1",
        name: "Days of the Week",
        type: "questions",
        hint: "Find the first, second, third ... day of the week.",
      },
      {
        value: "2",
        name: "Before Days",
        type: "questions",
        hint: "Find the day that comes before a given day.",
      },
      {
        value: "3",
        name: "After Days",
        type: "questions",
        hint: "Find the day that comes after a given day.",
      },
      {
        value: "4A",
        name: "Today is given – find Yesterday and Tomorrow",
        type: "questions",
        hint: "Today is given. Find both: yesterday (the day before) and tomorrow (the day after).",
      },
      {
        value: "4B",
        name: "Yesterday is given – find Today and Tomorrow",
        type: "questions",
        hint: "Yesterday is given. Find both: today (1 day after) and tomorrow (2 days after).",
      },
      {
        value: "4C",
        name: "Tomorrow is given – find Today and Yesterday",
        type: "questions",
        hint: "Tomorrow is given. Find both: today (1 day before) and yesterday (2 days before).",
      },
      {
        value: "4D",
        name: "Yesterday, Today & Tomorrow – All Mixed",
        type: "questions",
        hint: "All 6 kinds mixed, one blank: any one day is given, find yesterday, today or tomorrow."
      },
      {
        value: "5A",
        name: "After n Days (1 to 4 days)",
        type: "questions",
        hint: "Find the day that comes 1, 2, 3 or 4 days after a given day.",
      },
      {
        value: "5B",
        name: "After n Days (5 to 7 days)",
        type: "questions",
        hint: "Find the day that comes 5, 6 or 7 days after a given day.",
      },
      {
        value: "6A",
        name: "Before n Days (1 to 4 days)",
        type: "questions",
        hint: "Find the day that comes 1, 2, 3 or 4 days before a given day.",
      },
      {
        value: "6B",
        name: "Before n Days (5 to 7 days)",
        type: "questions",
        hint: "Find the day that comes 5, 6 or 7 days before a given day.",
      },
    ],
  },

  month: {
    title: "Month",
    icon: "🗓️",
    choices: MONTHS,
    makeQuestion: makeMonthQuestion,
    levels: [
      {
        value: "1",
        name: "Months in Order",
        type: "questions",
        hint: "Find the first, second, third ... month of the year.",
      },
      {
        value: "2",
        name: "Before Months",
        type: "questions",
        hint: "Find the month that comes before a given month.",
      },
      {
        value: "3",
        name: "After Months",
        type: "questions",
        hint: "Find the month that comes after a given month.",
      },
      {
        value: "4",
        name: "Days in a Month",
        type: "questions",
        hint: "Find how many days there are in each month.",
      },
    ],
  },

  year: {
    title: "Year",
    icon: "📅",
    choices: [],
    makeQuestion: makeYearQuestion,
    levels: [
      {
        value: "1",
        name: "Number of Months in a Year",
        type: "questions",
        hint: "Find how many months make one year.",
      },
      {
        value: "2",
        name: "Play with Year",
        type: "activity",
        hint: "Arrange all 12 months of the year in the correct order.",
      },
    ],
  },
};

// Returns a question generator for one topic: (level) => question
export const makeGrade2QuestionMaker = (topicId) => {
  const topic = GRADE2_TOPICS[topicId];

  return (level) => {
    const question = topic.makeQuestion(level);

    return {
      ...question,
      options: question.options || makeOptions(question.answer, topic.choices),
    };
  };
};

// { "1": "Days of the Week", ... } for one topic
export const getGrade2LevelNames = (topicId) =>
  Object.fromEntries(
    GRADE2_TOPICS[topicId].levels.map((level) => [level.value, level.name])
  );