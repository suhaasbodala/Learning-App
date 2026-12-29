import { getLanguage } from "./appLanguage";
import { BOTH, ENGLISH, TENGLISH } from "./questionRules";

/* =========================================================
   Changes one question to the other language with the lines of
   questionRules.js.
     changeQuestion("What day comes after Monday?", "te")
     -> "Monday tarvatha em day vastundi?"
   A text that fits no line gives null.
========================================================= */

// the same Tenglish word is written in a few ways in the app
const SPELLINGS = {
  Okkavela: "(?:(?:okk?avela|okka vela) )?",
  ayyithe: "(?:ayyithe|ayithe|aithe)",
  ivvala: "(?:ivvala|ivala)",
  tarvatha: "(?:tarvatha|taruvata|taruvatha|tarvata|tarvaata)",
  mundu: "(?:mundu|mundhu)",
  vachindhi: "(?:vachindhi|vachindi)",
  avtadi: "(?:avtadi|avutadi|avutundi)",
  em: "(?:em|emi|yemi)",
  emi: "(?:em|emi|yemi)",
  yemi: "(?:em|emi|yemi)",
  enti: "(?:enti|emiti)",
  emiti: "(?:enti|emiti)",
  edi: "(?:edi|yedi)",
  yedi: "(?:edi|yedi)",
};

const quote = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function toPattern(line, spellings) {
  const names = [];
  const pattern = line
    .split(/(\{\w\})/)
    .map((part) => {
      const name = part.match(/^\{(\w)\}$/);
      if (name) {
        names.push(name[1]);
        return name[1] === "n" ? "(\\d+ (?:day|month|year)s?)" : "(.+?)";
      }
      const text = quote(part).replace(/_{3,}/g, "_{3,}");
      if (!spellings) return text;
      return text
        .replace(/Okkavela /g, SPELLINGS.Okkavela)
        .replace(/\b[A-Za-z]+\b/g, (word, at, all) =>
          // not inside a group that was just put in
          SPELLINGS[word] && word !== "Okkavela" && !/\(\?:[^)]*$/.test(all.slice(0, at)) ? SPELLINGS[word] : word
        );
    })
    .join("");
  return { regex: new RegExp(`^${pattern}$`, "i"), names };
}

const build = (lines, from, to) =>
  lines.map((line) => ({ ...toPattern(line[from], from === 1), into: line[to] }));

const RULES = {
  te: build([...BOTH, ...ENGLISH], 0, 1),
  en: build([...TENGLISH, ...BOTH], 1, 0),
};

const known = { te: new Map(), en: new Map() };

export function changeQuestion(text, language) {
  // "Q3. …" or "3. …" stays in front
  const [, number, question] = text.replace(/\s+/g, " ").trim().match(/^((?:Q ?)?\d+[.)] )?(.*)$/);
  if (question.length < 2 || question.length > 260 || !/[a-z]{2}/i.test(question)) return null;

  const memory = known[language];
  let result = memory.get(question);
  if (result === undefined) {
    result = null;
    for (const { regex, names, into } of RULES[language]) {
      const match = question.match(regex);
      if (match) {
        result = into.replace(/\{(\w)\}/g, (_, name) => match[names.indexOf(name) + 1]);
        // "3rd" at the beginning is fine, "left side" becomes "Left side"
        result = result.charAt(0).toUpperCase() + result.slice(1);
        break;
      }
    }
    if (memory.size > 4000) memory.clear();
    memory.set(question, result);
  }
  return result === null || result === question ? null : (number || "") + result;
}

// for printed sheets, which open in their own window:
// the question in the language of the Home page button
export const inAppLanguage = (text) => changeQuestion(String(text), getLanguage()) || text;