// Question banks for the "Customized Mixed Level" screens.
// A bank lists its levels (grouped in sections and topics) and makes
// one question for a level key such as "week-2" or "add-20".

import {
  CALENDAR_TOPICS,
  makeMixedQuestion as makeCalendarQuestion,
} from "./calendarMixedQuestions";
import { MATHS_SECTIONS, makeMathsQuestion } from "./mathsMixedQuestions";

// key = "<topic id>-<level>"  (topic ids never contain "-")
const keyOf = (topicId, level) => `${topicId}-${level}`;
const splitKey = (key) => {
  const index = key.indexOf("-");
  return [key.slice(0, index), key.slice(index + 1)];
};

function createBank({ id, title, eyebrow, sections, makeQuestion }) {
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