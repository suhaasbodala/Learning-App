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

// Levels 4A – 6B can also be asked in Telugu, written in English
// letters (Tenglish). Day names stay in English, as he learns them.
export const WEEK_TENGLISH_LEVELS = ["4A", "4B", "4C", "4D", "5A", "5B", "6A", "6B"];

const makeWeekQuestion = (level, language = "en") => {
  const index = randomIndex(DAYS.length);
  const te = language === "te" && WEEK_TENGLISH_LEVELS.includes(level);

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
    if (te) {
      return {
        prompt: forward
          ? `Okkavela ivvala ${start} ayyithe, ${daysWord} taruvata em avutadi?`
          : `Okkavela ivvala ${start} ayyithe, ${daysWord} mundu em avutadi?`,
        answer: getDay(index + (forward ? n : -n)),
        instruction:
          n === 7
            ? `Week lo 7 days untayi. ${start} nunchi 7 days ${forward ? "mundhuku" : "venakki"} count cheyyi.`
            : `${start} nunchi ${daysWord} ${forward ? "mundhuku" : "venakki"} count cheyyi.`,
      };
    }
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
  // finds one other day (one blank per question).
  //   4A: today given, 4B: yesterday given, 4C: tomorrow given
  //   4D: all six kinds mixed (see below)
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
    if (te) {
      const GIVEN_TE = {
        today: `Okkavela ivvala ${day(0)} ayyithe`,
        yesterday: `Okkavela ninna ${day(-1)} ayyithe`,
        tomorrow: `Okkavela repu ${day(1)} ayyithe`,
      };
      const FIND_TE = {
        today: "ivvala enti?",
        yesterday: "ninna enti?",
        tomorrow: "repu enti?",
      };
      const HINT_TE = {
        "today-yesterday": "Ninna ante ivvala mundu roju.",
        "today-tomorrow": "Repu ante ivvala tarvaata roju.",
        "yesterday-today": "Ivvala ante ninna tarvaata roju.",
        "yesterday-tomorrow": "Repu ante ninna tarvaata 2 days.",
        "tomorrow-today": "Ivvala ante repu ki mundu roju.",
        "tomorrow-yesterday": "Ninna ante repu ki 2 days mundu.",
      };
      return {
        prompt: `${GIVEN_TE[given]}, ${FIND_TE[find]}`,
        answer: day(OFFSET[find]),
        instruction: HINT_TE[`${given}-${find}`],
      };
    }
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

  // 4A / 4B / 4C: one day is given and ONE other day is asked per question.
  // Which of the two other days is asked is picked at random.
  //   4A: today is given      → yesterday or tomorrow
  //   4B: yesterday is given  → today or tomorrow
  //   4C: tomorrow is given   → today or yesterday
  const KINDS = {
    "4A": ["today", "yesterday", "tomorrow"],
    "4B": ["yesterday", "today", "tomorrow"],
    "4C": ["tomorrow", "today", "yesterday"],
  };
  const [given, first, second] = KINDS[level] || KINDS["4A"];
  const find = Math.random() < 0.5 ? first : second;

  if (te) {
    const GIVEN_TE = {
      today: `Okkavela ivvala ${day(0)} ayyithe`,
      yesterday: `Okkavela ninna ${day(-1)} ayyithe`,
      tomorrow: `Okkavela repu ${day(1)} ayyithe`,
    };
    const WORD_TE = { today: "ivvala", yesterday: "ninna", tomorrow: "repu" };
    const HINT_TE = {
      "today-yesterday": "Ninna ante ivvala mundu roju.",
      "today-tomorrow": "Repu ante ivvala tarvaata roju.",
      "yesterday-today": "Ivvala ante ninna tarvaata roju.",
      "yesterday-tomorrow": "Repu ante ninna tarvaata 2 days.",
      "tomorrow-today": "Ivvala ante repu ki mundu roju.",
      "tomorrow-yesterday": "Ninna ante repu ki 2 days mundu.",
    };
    return {
      prompt: `${GIVEN_TE[given]}, ${WORD_TE[find]} enti?`,
      answer: day(OFFSET[find]),
      instruction: HINT_TE[`${given}-${find}`],
    };
  }

  const GIVEN_TEXT = {
    today: `If today is ${day(0)}`,
    yesterday: `If yesterday was ${day(-1)}`,
    tomorrow: `If tomorrow is ${day(1)}`,
  };
  const BLANK_TEXT = {
    today: "today is __________.",
    yesterday: "yesterday was __________.",
    tomorrow: "tomorrow will be __________.",
  };
  const HINTS = {
    "today-yesterday": "Yesterday is the day before today.",
    "today-tomorrow": "Tomorrow is the day after today.",
    "yesterday-today": "Today is the day after yesterday.",
    "yesterday-tomorrow": "Tomorrow is two days after yesterday.",
    "tomorrow-today": "Today is the day before tomorrow.",
    "tomorrow-yesterday": "Yesterday is two days before tomorrow.",
  };

  return {
    prompt: `${GIVEN_TEXT[given]}, ${BLANK_TEXT[find]}`,
    answer: day(OFFSET[find]),
    instruction: HINTS[`${given}-${find}`],
  };
};

/* =========================================
   MONTH (levels 1 – 5, 6A / 6B, 7A / 7B, 8)
========================================= */

// Levels 2 – 8 can also be asked in Telugu (written in English letters).
// Month names stay in English, as he learns them.
export const MONTH_TENGLISH_LEVELS = ["2", "3", "4", "5", "6A", "6B", "7A", "7B", "8"];

// n months after (6A / 6B) or before (7A / 7B) a month
const MONTH_COUNT_LEVELS = {
  "6A": { forward: true, from: 1, to: 6 },
  "6B": { forward: true, from: 7, to: 12 },
  "7A": { forward: false, from: 1, to: 6 },
  "7B": { forward: false, from: 7, to: 12 },
};

const makeMonthQuestion = (level, language = "en") => {
  const index = randomIndex(MONTHS.length);
  const month = MONTHS[index];

  const count = MONTH_COUNT_LEVELS[level];
  if (count) {
    const n = count.from + randomIndex(count.to - count.from + 1);
    const { forward } = count;
    const answer = MONTHS[(index + (forward ? n : -n) + 120) % 12];
    const monthsWord = n === 1 ? "1 month" : `${n} months`;

    if (language === "te") {
      return {
        prompt: forward
          ? `Okkavela this month ${month} ayyithe, ${monthsWord} taruvata em avutadi?`
          : `Okkavela this month ${month} ayyithe, ${monthsWord} mundu em avutadi?`,
        answer,
        instruction:
          n === 12
            ? `Year lo 12 months untayi. ${month} nunchi 12 months ${forward ? "mundhuku" : "venakki"} count cheyyi.`
            : `${month} nunchi ${monthsWord} ${forward ? "mundhuku" : "venakki"} count cheyyi.`,
      };
    }

    return {
      prompt: forward
        ? `Which month comes ${monthsWord} after ${month}?`
        : `Which month comes ${monthsWord} before ${month}?`,
      answer,
      instruction:
        n === 12
          ? `There are 12 months in a year. Count 12 months ${forward ? "forward" : "back"} from ${month}.`
          : `Start at ${month} and count ${forward ? "forward" : "back"} ${monthsWord}.`,
    };
  }

  if (level === "1") {
    return {
      prompt: `What is the ${ORDINALS[index]} month of the year?`,
      answer: month,
      instruction: "Choose the correct month.",
    };
  }

  const te = language === "te" && MONTH_TENGLISH_LEVELS.includes(level);

  // Levels 4 and 5 – the same as Levels 2 and 3, asked with
  // "this month / last month / next month"
  if (level === "4") {
    return te
      ? {
          prompt: `Okkavela this month ${month} ayyithe, last month enti?`,
          answer: MONTHS[(index + 11) % 12],
          instruction: "Last month ante this month ki mundu vachina month.",
        }
      : {
          prompt: `If this month is ${month}, what was last month?`,
          answer: MONTHS[(index + 11) % 12],
          instruction: "Last month is the month just before this month.",
        };
  }

  if (level === "5") {
    return te
      ? {
          prompt: `Okkavela this month ${month} ayyithe, next month enti?`,
          answer: MONTHS[(index + 1) % 12],
          instruction: "Next month ante this month taruvata vache month.",
        }
      : {
          prompt: `If this month is ${month}, what will next month be?`,
          answer: MONTHS[(index + 1) % 12],
          instruction: "Next month is the month just after this month.",
        };
  }

  if (level === "2" && te) {
    return {
      // same as English: "Which month comes before June?"
      prompt: `${month} ki mundu emi month vastundi?`,
      answer: MONTHS[(index + 11) % 12],
      instruction: "Mundu vache month ni kanukko.",
    };
  }

  if (level === "3" && te) {
    return {
      // same as English: "Which month comes after August?"
      prompt: `${month} taruvata emi month vastundi?`,
      answer: MONTHS[(index + 1) % 12],
      instruction: "Taruvata vache month ni kanukko.",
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

  // Level 8 – days in a month
  if (te) {
    return {
      prompt: `${month} lo enni days untayi?`,
      answer: String(MONTH_DAYS[month]),
      options: shuffle(["28", "29", "30", "31"]),
      instruction: "Konni months lo 30 days, konni months lo 31 days untayi. February lo 28 leda 29.",
    };
  }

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
        name: "Today is given – find Yesterday or Tomorrow",
        type: "questions",
        hint: "Today is given. Find yesterday (the day before) or tomorrow (the day after).",
      },
      {
        value: "4B",
        name: "Yesterday is given – find Today or Tomorrow",
        type: "questions",
        hint: "Yesterday is given. Find today (1 day after) or tomorrow (2 days after).",
      },
      {
        value: "4C",
        name: "Tomorrow is given – find Today or Yesterday",
        type: "questions",
        hint: "Tomorrow is given. Find today (1 day before) or yesterday (2 days before).",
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
        name: "Last Month",
        type: "questions",
        hint: "This month is given. Find last month (the month just before).",
      },
      {
        value: "5",
        name: "Next Month",
        type: "questions",
        hint: "This month is given. Find next month (the month just after).",
      },
      {
        value: "6A",
        name: "After n Months (1 to 6 months)",
        type: "questions",
        hint: "Find the month that comes 1 to 6 months after a given month.",
      },
      {
        value: "6B",
        name: "After n Months (7 to 12 months)",
        type: "questions",
        hint: "Find the month that comes 7 to 12 months after a given month.",
      },
      {
        value: "7A",
        name: "Before n Months (1 to 6 months)",
        type: "questions",
        hint: "Find the month that comes 1 to 6 months before a given month.",
      },
      {
        value: "7B",
        name: "Before n Months (7 to 12 months)",
        type: "questions",
        hint: "Find the month that comes 7 to 12 months before a given month.",
      },
      {
        value: "8",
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

  return (level, language = "en") => {
    const question = topic.makeQuestion(level, language);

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