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

  // Level 4 – yesterday, today and tomorrow
  const yesterday = getDay(index - 1);
  const today = DAYS[index];
  const tomorrow = getDay(index + 1);
  const type = randomIndex(3);

  if (type === 0) {
    return {
      prompt: `If yesterday was ${yesterday}, tomorrow will be __________.`,
      answer: tomorrow,
      instruction: "Think about yesterday, today and tomorrow.",
    };
  }

  if (type === 1) {
    return {
      prompt: `If tomorrow is ${tomorrow}, today is __________.`,
      answer: today,
      instruction: "Find the day between yesterday and tomorrow.",
    };
  }

  return {
    prompt: `If today is ${today}, yesterday was __________.`,
    answer: yesterday,
    instruction: "Choose the day before today.",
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
        value: "4",
        name: "Yesterday, Today and Tomorrow",
        type: "questions",
        hint: "Work out yesterday, today and tomorrow.",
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