// Question banks for the "Customized Mixed Level" screens.
// A bank lists its levels (grouped in sections and topics) and makes
// one question for a level key such as "week-2" or "add-20".

import {
  CALENDAR_TOPICS,
  makeMixedQuestion as makeCalendarQuestion,
} from "./calendarMixedQuestions";
import { MATHS_SECTIONS, makeMathsQuestion } from "./mathsMixedQuestions";
import { GRADE2_TOPICS, makeGrade2QuestionMaker } from "./grade2Questions";

// key = "<topic id>-<level>"  (topic ids never contain "-")
const keyOf = (topicId, level) => `${topicId}-${level}`;
const splitKey = (key) => {
  const index = key.indexOf("-");
  return [key.slice(0, index), key.slice(index + 1)];
};

function createBank({ id, title, eyebrow, sections, makeQuestion, telugu = true }) {
  const topics = sections.flatMap((section) => section.topics);
  const allKeys = topics.flatMap((topic) =>
    topic.levels.map((item) => keyOf(topic.id, item.level))
  );

  const getLevelInfo = (key) => {
    const [topicId, level] = splitKey(key);
    const topic = topics.find((item) => item.id === topicId);
    const info = topic?.levels.find((item) => item.level === level);

    return {
      topicId,
      level,
      topicLabel: topic?.label ?? topicId,
      icon: topic?.icon ?? "📘",
      title: info?.title ?? "",
      numbered: Boolean(topic?.numbered),
      // numbered topics: "Week · Level 2", others just "Addition"
      label: topic?.numbered
        ? `${topic.label} · Level ${level}`
        : `${topic?.label ?? topicId}`,
    };
  };

  return {
    id,
    title,
    eyebrow,
    sections,
    telugu, // false = hide the English / Telugu switch
    topics,
    allKeys,
    levelKey: keyOf,
    getLevelInfo,
    makeQuestion: (key, language = "en") => {
      const [topicId, level] = splitKey(key);
      return makeQuestion(key, topicId, level, language);
    },
  };
}

const CALENDAR_TOPIC_IDS = CALENDAR_TOPICS.map((topic) => topic.id);

// Calendar levels are shown as "Level 1 – Find the Day"
const NUMBERED_CALENDAR_TOPICS = CALENDAR_TOPICS.map((topic) => ({
  ...topic,
  numbered: true,
}));

export const CALENDAR_BANK = createBank({
  id: "calendar",
  title: "Customized Mixed Level",
  eyebrow: "CALENDAR PRACTICE",
  sections: [{ label: "Calendar", topics: NUMBERED_CALENDAR_TOPICS }],
  makeQuestion: (key, topicId, level, language) =>
    makeCalendarQuestion(key, language),
});

export const MATHS_BANK = createBank({
  id: "maths",
  title: "Maths Mixed Level",
  eyebrow: "MATHS PRACTICE",
  sections: [{ label: "Calendar", topics: NUMBERED_CALENDAR_TOPICS }, ...MATHS_SECTIONS],
  makeQuestion: (key, topicId, level, language) =>
    CALENDAR_TOPIC_IDS.includes(topicId)
      ? makeCalendarQuestion(key, language)
      : makeMathsQuestion(topicId, level),
});
/* =========================================
   GRADE 2 ACADEMICS – Week, Month, Year and Date
   Uses the same topics, levels and questions as the Grade 2 screens,
   read straight from GRADE2_TOPICS – so a new topic or level added
   there shows up in Mixed Level by itself.
   "Play with ..." levels become "arrange in order" questions.
   English / Telugu: Telugu is used for levels that have it.
========================================= */

const GRADE2_ORDER = Object.keys(GRADE2_TOPICS); // week, month, year, date …
const GRADE2_ARRANGE = {
  "week--1": {
    prompt: "Arrange all 7 days of the week in the correct order.",
    items: GRADE2_TOPICS.week.choices,
  },
  "year-2": {
    prompt: "Arrange all 12 months of the year in the correct order.",
    items: GRADE2_TOPICS.month.choices,
  },
};

const shuffleList = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const GRADE2_QUESTION_MAKERS = Object.fromEntries(
  GRADE2_ORDER.map((topicId) => [topicId, makeGrade2QuestionMaker(topicId)])
);

export const GRADE2_BANK = createBank({
  id: "grade2",
  title: "Grade 2 Mixed Level",
  eyebrow: "GRADE 2 ACADEMICS",
  sections: [
    {
      label: "Grade 2",
      topics: GRADE2_ORDER.map((topicId) => ({
        id: topicId,
        label: GRADE2_TOPICS[topicId].title,
        icon: GRADE2_TOPICS[topicId].icon,
        numbered: true,
        levels: GRADE2_TOPICS[topicId].levels.map((item) => ({
          level: item.value,
          title: item.name,
        })),
      })),
    },
  ],
  makeQuestion: (key, topicId, level, language = "en") => {
    const arrange = GRADE2_ARRANGE[key];
    if (arrange) {
      let items = shuffleList(arrange.items);
      // never start already in order
      while (items.every((item, i) => item === arrange.items[i])) {
        items = shuffleList(arrange.items);
      }
      return { kind: "arrange", prompt: arrange.prompt, items, answer: [...arrange.items] };
    }

    const question = GRADE2_QUESTION_MAKERS[topicId](level, language);
    return {
      kind: "mcq",
      prompt: question.prompt,
      options: question.options,
      answer: question.answer,
    };
  },
});