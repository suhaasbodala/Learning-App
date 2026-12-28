import React from "react";
import { setLanguage, useLanguage } from "./appLanguage";
import "./LanguageSwitch.css";

/* =========================================================
   ENGLISH / TENGLISH  (Home page)
   The language of the questions and answers in the whole app
   (appLanguage.js).
========================================================= */

const LANGUAGES = [
  ["en", "English"],
  ["te", "Tenglish"],
];

export default function LanguageSwitch() {
  const { language } = useLanguage();
  return (
    <div className="ls-box" role="group" aria-label="Language of questions and answers">
      <span>Questions in</span>
      <div>
        {LANGUAGES.map(([code, name]) => (
          <button
            key={code}
            type="button"
            className={language === code ? "ls-button ls-on" : "ls-button"}
            aria-pressed={language === code}
            onClick={() => setLanguage(code)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}