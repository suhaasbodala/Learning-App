import { useSyncExternalStore } from "react";
import SPEECH_ENGLISH from "./speechEnglish";
import SPEECH_TENGLISH from "./speechTenglish";

/* =========================================================
   LANGUAGE OF THE QUESTIONS AND ANSWERS (whole app)

   "te" = Tenglish (the usual one), "en" = English.
   Chosen on the Home page (LanguageSwitch.jsx), remembered on
   this device. Only questions and answers change: headings,
   buttons and praise ("Very good!") stay in English.

   In a page:
     const { language, say } = useLanguage();
     <p>{say(question.q)}</p>
   say() looks in the word files; a line that is not there is
   shown as it is.
========================================================= */

const KEY = "app-language";

const read = () => {
  try {
    return window.localStorage.getItem(KEY) === "en" ? "en" : "te";
  } catch (error) {
    return "te";
  }
};

let current = read();
const listeners = new Set();

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getLanguage = () => current;

export function setLanguage(language) {
  current = language === "en" ? "en" : "te";
  try {
    window.localStorage.setItem(KEY, current);
  } catch (error) {
    // it still works until the app is closed
  }
  listeners.forEach((listener) => listener());
}

const WORDS = { en: SPEECH_ENGLISH, te: SPEECH_TENGLISH };
const has = (words, text) => Object.prototype.hasOwnProperty.call(words, text);

const sayers = {};
["en", "te"].forEach((language) => {
  const words = WORDS[language];
  sayers[language] = (text) => {
    if (typeof text !== "string") return text;
    if (has(words, text)) return words[text];
    // "Boy is writing – *Boy / Abbayi*": the part before the dash
    const dash = text.indexOf(" \u2013 ");
    const before = text.slice(0, Math.max(dash, 0));
    return dash > 0 && has(words, before) ? words[before] + text.slice(dash) : text;
  };
});

/* For pages with their own language buttons: they are the same as
   the button on the Home page, so changing one changes both.
     const [language, setLanguage] = usePageLanguage("en", "te");
   english / tenglish – the names that page uses. */
export function usePageLanguage(english, tenglish) {
  const language = useSyncExternalStore(subscribe, () => current);
  return [language === "en" ? english : tenglish, (value) => setLanguage(value === english ? "en" : "te")];
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, () => current);
  return { language, say: sayers[language] };
}