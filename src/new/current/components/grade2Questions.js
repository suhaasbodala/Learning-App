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
   DATE (levels 1 – 2)
   A date is given as "today" – find another date.
     Level 1: tomorrow (repu) or yesterday (ninna)
     Level 2: day after tomorrow (ellundi) or day before yesterday (monna)
   Dates are written two ways, at random: 11 Dec 2026 or 11-12-2026.
   Can be asked in English or Telugu (written in English letters).
========================================= */

export const DATE_TENGLISH_LEVELS = ["1", "2"];

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad2 = (value) => String(value).padStart(2, "0");

const writeDate = (date, numbers) =>
  numbers
    ? `${pad2(date.getDate())}-${pad2(date.getMonth() + 1)}-${date.getFullYear()}`
    : `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]} ${date.getFullYear()}`;

const shiftDate = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

// a random "today"; about half the time near the start or end of a month,
// so he also learns that after 31 Dec comes 1 Jan, after 28 Feb comes 1 Mar …
const randomToday = () => {
  const year = 2025 + randomIndex(3);
  const month = randomIndex(12);
  const last = new Date(year, month + 1, 0).getDate();
  const roll = Math.random();
  let day;
  if (roll < 0.25) day = 1 + randomIndex(2); // 1st or 2nd
  else if (roll < 0.5) day = last - randomIndex(2); // last or one before last
  else day = 1 + randomIndex(last);
  return new Date(year, month, day);
};

const DATE_ASKS = {
  tomorrow: {
    shift: 1,
    en: (given) => `If today is ${given}, what is the date tomorrow?`,
    te: (given) => `Okkavela ivvala date ${given} ayyithe, repu em avutadi?`,
    help: { en: "Tomorrow is 1 day after today.", te: "Repu ante ivvala taruvata 1 day." },
  },
  yesterday: {
    shift: -1,
    en: (given) => `If today is ${given}, what was the date yesterday?`,
    te: (given) => `Okkavela ivvala date ${given} ayyithe, ninna em avutadi?`,
    help: { en: "Yesterday is 1 day before today.", te: "Ninna ante ivvala mundu 1 day." },
  },
  dayAfterTomorrow: {
    shift: 2,
    en: (given) => `If today is ${given}, what is the date the day after tomorrow?`,
    te: (given) => `Okkavela ivvala date ${given} ayyithe, ellundi em avutadi?`,
    help: {
      en: "The day after tomorrow is 2 days after today.",
      te: "Ellundi ante ivvala taruvata 2 days.",
    },
  },
  dayBeforeYesterday: {
    shift: -2,
    en: (given) => `If today is ${given}, what was the date the day before yesterday?`,
    te: (given) => `Okkavela ivvala date ${given} ayyithe, monna em avutadi?`,
    help: {
      en: "The day before yesterday is 2 days before today.",
      te: "Monna ante ivvala mundu 2 days.",
    },
  },
};

const DATE_LEVEL_ASKS = {
  "1": ["tomorrow", "yesterday"],
  "2": ["dayAfterTomorrow", "dayBeforeYesterday"],
};

const makeDateQuestion = (level, language = "en") => {
  const asks = DATE_LEVEL_ASKS[level] || DATE_LEVEL_ASKS["1"];
  const ask = DATE_ASKS[asks[randomIndex(asks.length)]];
  const te = language === "te" && DATE_TENGLISH_LEVELS.includes(level);
  const numbers = Math.random() < 0.5; // 11-12-2026 or 11 Dec 2026
  const today = randomToday();
  const given = writeDate(today, numbers);
  const answer = writeDate(shiftDate(today, ask.shift), numbers);

  // wrong answers: today itself and the nearby days (easy to mix up)
  const wrong = [-3, -2, -1, 0, 1, 2, 3]
    .filter((days) => days !== ask.shift)
    .sort((a, b) => Math.abs(a - ask.shift) - Math.abs(b - ask.shift))
    .slice(0, 4)
    .map((days) => writeDate(shiftDate(today, days), numbers));

  return {
    prompt: te ? ask.te(given) : ask.en(given),
    answer,
    options: makeOptions(answer, wrong),
    instruction: te ? ask.help.te : ask.help.en,
  };
};

/* =========================================
   LEAP YEAR (level 1)
   "Which is the leap year?" – years from 2000 to 2099.
   One leap year and 3 years that are not, all close together,
   so he has to check: can it be divided by 4?
========================================= */

const isLeapYear = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

const makeLeapQuestion = () => {
  const leapYears = [];
  for (let year = 2000; year <= 2096; year += 4) leapYears.push(year);
  const answer = leapYears[randomIndex(leapYears.length)];

  // 3 years that are not leap years, within 10 years of the answer (still 2000 – 2099)
  const near = [];
  for (let year = Math.max(2000, answer - 10); year <= Math.min(2099, answer + 10); year += 1) {
    if (!isLeapYear(year)) near.push(year);
  }
  const options = [answer, ...shuffle(near).slice(0, 3)].sort((a, b) => a - b).map(String);

  return {
    // the years are in the question too, so a printed sheet (no answer choices) still works
    prompt: `Which is the leap year: ${options.slice(0, 3).join(", ")} or ${options[3]}?`,
    answer: String(answer),
    options,
    instruction: "A leap year can be divided by 4 exactly. It has 366 days, and February has 29 days.",
  };
};

/* =========================================
   AGE (levels 1 – 4)
   A child is born in one month – how old in a later month?
     Level 1: up to 1 year      Level 2: 1 to 5 years
     Level 3: 5 to 10 years     Level 4: 10 to 15 years
   Years are from 2000 to 2030.
   Can be asked in English or Telugu (written in English letters).
========================================= */

export const AGE_TENGLISH_LEVELS = ["1", "2", "3", "4"];

const AGE_FIRST_YEAR = 2000;
const AGE_LAST_YEAR = 2030;

// the age in months for each level
const AGE_LEVELS = {
  "1": { from: 1, to: 12 },
  "2": { from: 13, to: 60 },
  "3": { from: 61, to: 120 },
  "4": { from: 121, to: 180 },
};

// 7 -> "7 months", 12 -> "1 year", 31 -> "2 years 7 months"
const writeAge = (total) => {
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts = [];
  if (years) parts.push(years === 1 ? "1 year" : `${years} years`);
  if (months) parts.push(months === 1 ? "1 month" : `${months} months`);
  return parts.join(" ");
};

const writeMonth = (index) => `${MONTHS[index % 12]} ${Math.floor(index / 12)}`;

const makeAgeQuestion = (level, language = "en") => {
  const { from, to } = AGE_LEVELS[level] || AGE_LEVELS["1"];
  const age = from + randomIndex(to - from + 1);

  // months counted from year 0, so the two dates are easy to subtract
  const first = AGE_FIRST_YEAR * 12;
  const last = AGE_LAST_YEAR * 12 + 11 - age;
  const birth = first + randomIndex(last - first + 1);
  const born = writeMonth(birth);
  const then = writeMonth(birth + age);
  const boy = Math.random() < 0.5;

  // wrong answers: 1 or 2 months out, and (after level 1) 1 year out
  const near = age === 1 ? [1, 2, 3] : [-2, -1, 1, 2];
  const wrong = level === "1" ? near : [...near, -12, 12];

  const te = language === "te" && AGE_TENGLISH_LEVELS.includes(level);
  return {
    prompt: te
      ? `Okka ${boy ? "boy" : "girl"} ${born} lo ${boy ? "puttadu" : "puttindi"}, ${then} ki thana age entha?`
      : `A ${boy ? "boy" : "girl"} was born in ${born}. How old is ${boy ? "he" : "she"} in ${then}?`,
    answer: writeAge(age),
    options: makeOptions(
      writeAge(age),
      wrong.map((step) => age + step).filter((months) => months > 0).map(writeAge)
    ),
    instruction:
      level === "1"
        ? te
          ? "Puttina month taruvata nunchi months count cheyyi. 12 months ante 1 year."
          : "Count the months after the birth month. 12 months make 1 year."
        : te
        ? "Mundu full years count cheyyi, taruvata migilina months count cheyyi."
        : "First count the full years, then count the months left over.",
  };
};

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

  date: {
    title: "Date",
    icon: "🗒️",
    choices: [],
    makeQuestion: makeDateQuestion,
    levels: [
      {
        value: "1",
        name: "Tomorrow and Yesterday",
        type: "questions",
        hint: "Today's date is given. Find the date tomorrow (1 day after) or yesterday (1 day before).",
      },
      {
        value: "2",
        name: "Day after Tomorrow and Day before Yesterday",
        type: "questions",
        hint: "Today's date is given. Find the date the day after tomorrow (2 days after) or the day before yesterday (2 days before).",
      },
    ],
  },

  leap: {
    title: "Leap Year",
    icon: "🐸",
    choices: [],
    makeQuestion: makeLeapQuestion,
    levels: [
      {
        value: "1",
        name: "Find the Leap Year",
        type: "questions",
        hint: "Find the leap year from the options (years from 2000). A leap year can be divided by 4 exactly – it has 366 days and February has 29 days.",
      },
    ],
  },

  age: {
    title: "Age",
    icon: "🎂",
    choices: [],
    makeQuestion: makeAgeQuestion,
    levels: [
      {
        value: "1",
        name: "Up to 1 Year",
        type: "questions",
        hint: "The birth month is given. Count the months to find the age (12 months make 1 year).",
      },
      {
        value: "2",
        name: "1 to 5 Years",
        type: "questions",
        hint: "Count the full years first, then the months left over. The age is from 1 to 5 years.",
      },
      {
        value: "3",
        name: "5 to 10 Years",
        type: "questions",
        hint: "Count the full years first, then the months left over. The age is from 5 to 10 years.",
      },
      {
        value: "4",
        name: "10 to 15 Years",
        type: "questions",
        hint: "Count the full years first, then the months left over. The age is from 10 to 15 years.",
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