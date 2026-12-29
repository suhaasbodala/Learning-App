/* =========================================================
   THE ANDROID APP

   Our Android app shows this website. It gives the website a
   helper with the name window.AndroidApp. On the website itself
   that helper is not there, and nothing in this file is used.

   Here the website gets what an app window does not have:
     - App Lock (Home page card)
     - the reading voice
     - saving a file, printing a sheet
     - the back button of the tablet
     - the login is remembered, so it is typed only once

   App.js imports this file first, before all pages.
========================================================= */

const app = typeof window !== "undefined" ? window.AndroidApp : undefined;

export const isAndroidApp = Boolean(app);

export const openAppLock = () => app && app.openLock();

/* ---------- the login ---------- */

const LOGIN = "learningAppLoggedIn"; // the same name as in App.js

export const rememberLogin = () => {
  if (!app) return;
  try {
    window.localStorage.setItem(LOGIN, "true");
  } catch (error) {
    // it is asked again the next time
  }
};

export const forgetLogin = () => {
  try {
    window.localStorage.removeItem(LOGIN);
  } catch (error) {
    // nothing was remembered
  }
};

const restoreLogin = () => {
  try {
    if (window.localStorage.getItem(LOGIN) === "true") window.sessionStorage.setItem(LOGIN, "true");
  } catch (error) {
    // the login page is shown
  }
};

/* ---------- the voice ---------- */

const makeVoice = () => {
  const waiting = new Map(); // id -> the sentence
  let number = 0;

  function Sentence(text) {
    this.text = String(text ?? "");
    this.lang = "";
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.voice = null;
  }

  const voices = [
    { name: "English (India)", lang: "en-IN", voiceURI: "en-IN", localService: true, default: true },
    { name: "Telugu", lang: "te-IN", voiceURI: "te-IN", localService: true, default: false },
  ];

  const voice = {
    speaking: false,
    pending: false,
    paused: false,
    onvoiceschanged: null,
    getVoices: () => voices,
    speak(sentence) {
      number += 1;
      const id = `s${Date.now()}-${number}`;
      waiting.set(id, sentence);
      voice.speaking = true;
      const language = (sentence.voice && sentence.voice.lang) || sentence.lang || "en-IN";
      app.speak(id, sentence.text, language, Number(sentence.rate) || 1, Number(sentence.pitch) || 1);
    },
    cancel() {
      app.stopSpeaking();
      [...waiting.keys()].forEach((id) => window.androidSpeech(id, "end"));
    },
    pause() {},
    resume() {},
    addEventListener() {},
    removeEventListener() {},
  };

  // called by the app when a sentence starts or ends
  window.androidSpeech = (id, what) => {
    const sentence = waiting.get(id);
    if (!sentence) return;
    const event = { type: what, utterance: sentence };
    if (what === "start") {
      if (sentence.onstart) sentence.onstart(event);
      return;
    }
    waiting.delete(id);
    voice.speaking = waiting.size > 0;
    if (what === "error" && sentence.onerror) sentence.onerror(event);
    else if (sentence.onend) sentence.onend(event);
  };

  Object.defineProperty(window, "speechSynthesis", { value: voice, configurable: true });
  window.SpeechSynthesisUtterance = Sentence;
};

/* ---------- saving and printing ---------- */

const saveFiles = () => {
  document.addEventListener(
    "click",
    (event) => {
      const link = event.target.closest && event.target.closest("a[download]");
      if (!link || !/^(blob|data):/.test(link.href)) return;
      event.preventDefault();
      const name = link.getAttribute("download") || "file";
      fetch(link.href)
        .then((answer) => answer.blob())
        .then((file) => {
          const reader = new FileReader();
          reader.onload = () => app.saveFile(name, (file.type || "").split(";")[0], String(reader.result).split(",")[1] || "");
          reader.readAsDataURL(file);
        })
        .catch(() => {});
    },
    true
  );
};

// the print sheets open in a window of the app and use its printing
const printSheets = () => {
  const open = window.open;
  window.open = (...rest) => {
    const page = open.apply(window, rest);
    try {
      if (page) page.print = () => app.print();
    } catch (error) {
      // the button above the sheet prints too
    }
    return page;
  };
};

/* ---------- the display stays on ---------- */

const keepAwake = () => {
  if (navigator.wakeLock) return;
  const request = () => {
    app.keepAwake(true);
    const ends = [];
    const lock = {
      type: "screen",
      released: false,
      addEventListener: (name, action) => name === "release" && ends.push(action),
      removeEventListener() {},
      release() {
        if (!lock.released) {
          lock.released = true;
          app.keepAwake(false);
          ends.forEach((action) => action());
        }
        return Promise.resolve();
      },
    };
    return Promise.resolve(lock);
  };
  Object.defineProperty(navigator, "wakeLock", { value: { request }, configurable: true });
};

/* ---------- the back button of the tablet ---------- */

const canBeTapped = (element) => {
  const box = element.getBoundingClientRect();
  if (!box.width || !box.height || element.disabled) return false;
  const x = Math.min(window.innerWidth - 2, Math.max(1, box.left + box.width / 2));
  const y = box.top + box.height / 2;
  if (y < 0 || y > window.innerHeight) return !element.closest("[role=dialog]") && getComputedStyle(element).position !== "fixed";
  const top = document.elementFromPoint(x, y);
  return Boolean(top) && (element.contains(top) || top.contains(element));
};

// "✕ Close" and "← BACK" (the signs are written as numbers)
const CLOSE = /^[\u2715\u00d7\u2716\u274c]?\s*(close|exit full screen|cancel)?\s*$/i;
const BACK = /^[\u2190\u2b05\u2039]?\ufe0f?\s*back\b/i;

const nameOf = (element) => `${element.innerText || ""} ${element.getAttribute("aria-label") || ""}`.trim();

// closes the big picture or the pop-up, or taps the BACK of the page
const goBack = () => {
  const room = document.querySelector("iframe.ocr-app"); // Online class
  if (room && room.contentWindow && room.contentWindow.androidBack) return room.contentWindow.androidBack();
  const buttons = [...document.querySelectorAll("button, a, [role=button]")];
  const close = buttons.find((item) => nameOf(item) && CLOSE.test(nameOf(item).replace(/\s+/g, " ")) && canBeTapped(item));
  const back = buttons.find((item) => (BACK.test(nameOf(item)) || /back-button/.test(item.className)) && canBeTapped(item));
  const button = close || back;
  if (!button) return false;
  button.click();
  return true;
};

if (app) {
  restoreLogin();
  makeVoice();
  saveFiles();
  printSheets();
  keepAwake();
  window.androidBack = goBack;
}