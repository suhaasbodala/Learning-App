import { sitaVoice } from "./cookingAI";

/* =====================================================
   COOKING ASSISTANT – LISTENING AND TALKING

   Listening: Chrome's speech recognition in Telugu (te-IN).
   It needs internet and permission for the microphone (asked once).
   Chrome stops listening after some silence, so it is started
   again automatically while Sita is on.

   Talking: Sita's sentence is spoken with Google's natural Telugu
   voice (through /api/sita-voice). If that is not available
   (not set up, free limit, no internet), the device's own Telugu
   voice reads it. Listening is paused while Sita talks, so she
   does not hear herself.
===================================================== */

/* ---------- talking ---------- */

let teluguVoice = null;

function findTeluguVoice() {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return voices.find((voice) => /^te/i.test(voice.lang)) || null;
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  teluguVoice = findTeluguVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    teluguVoice = findTeluguVoice();
  };
}

export const hasTeluguVoice = () => Boolean(teluguVoice || findTeluguVoice());

let currentAudio = null;
// every new speech gets a new number; older speech stops at once
let speechNumber = 0;

function playBlob(blob) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudio = audio;
    const done = () => {
      URL.revokeObjectURL(url);
      if (currentAudio === audio) currentAudio = null;
      resolve();
    };
    audio.onended = done;
    audio.onerror = done;
    audio.onpause = done;
    audio.play().catch(done);
  });
}

// an Indian English voice reads Tenglish well enough when there is no Telugu voice
function findIndianEnglishVoice() {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return (
    voices.find((voice) => /^en[-_]IN/i.test(voice.lang)) ||
    voices.find((voice) => /^hi/i.test(voice.lang)) ||
    voices.find((voice) => /^en/i.test(voice.lang)) ||
    null
  );
}

function speakWithDevice(line) {
  return new Promise((resolve) => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
    const telugu = teluguVoice || findTeluguVoice();
    // Telugu voice → Telugu letters; otherwise an English voice reads the Tenglish
    const text = telugu && line.te ? line.te : line.say || line.te || "";
    if (!synth || !text) {
      // no voice at all: give time to read the words on screen
      setTimeout(resolve, Math.min(4000, 800 + String(line.say || "").length * 45));
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    if (telugu && line.te) {
      utterance.lang = "te-IN";
      utterance.voice = telugu;
    } else {
      const english = findIndianEnglishVoice();
      utterance.lang = english ? english.lang : "en-IN";
      if (english) utterance.voice = english;
    }
    utterance.rate = 0.95;
    // some devices never fire "end": finish anyway after a while
    const guard = setTimeout(resolve, 2500 + text.length * 160);
    utterance.onend = () => {
      clearTimeout(guard);
      resolve();
    };
    utterance.onerror = () => {
      clearTimeout(guard);
      resolve();
    };
    synth.speak(utterance);
  });
}

// get Google's voice for a line (null when it is not available)
async function naturalVoice(line) {
  try {
    return await sitaVoice(line.te || line.say);
  } catch (error) {
    return null;
  }
}

// say lines one after another; onLine(line) is called as each one starts
export async function speakLines(lines, onLine) {
  speechNumber += 1;
  const mine = speechNumber;
  const spoken = lines.filter((line) => line && (line.say || line.te));
  // ask for the next sentence's voice while the current one plays
  let nextSound = spoken.length ? naturalVoice(spoken[0]) : null;
  for (let index = 0; index < spoken.length; index += 1) {
    const line = spoken[index];
    const sound = await nextSound;
    nextSound = index + 1 < spoken.length ? naturalVoice(spoken[index + 1]) : null;
    if (mine !== speechNumber) return;
    if (onLine) onLine(line);
    if (sound) {
      await playBlob(sound);
    } else {
      await speakWithDevice(line);
    }
    if (mine !== speechNumber) return;
  }
}

export function stopSpeaking() {
  speechNumber += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
}

/* ---------- listening ---------- */

export const canListen = () =>
  typeof window !== "undefined" && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

/*
  new Listener({ onHeard(alternatives), onHearing(text), onStatus(status) })
  onHeard:   a finished sentence (a few guesses, best first)
  onHearing: words while he is still speaking (to show on screen)
  status: "off" | "listening" | "paused" | "blocked" | "offline" | "no-mic"
          | "no-telugu" | "unsupported" | "error:<code>"
*/
export class Listener {
  constructor({ onHeard, onHearing, onStatus }) {
    this.onHeard = onHeard;
    this.onHearing = onHearing || (() => {});
    this.onStatus = onStatus || (() => {});
    this.lang = "te-IN";
    this.wanted = false;
    this.paused = false;
    this.running = false;
    this.recognition = null;
    this.restartTimer = null;
    this.failures = 0;
  }

  setStatus(status) {
    this.status = status;
    this.onStatus(status);
  }

  make() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.lang = this.lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      this.running = true;
      if (this.wanted && !this.paused) this.setStatus("listening");
    };

    recognition.onresult = (event) => {
      this.failures = 0;
      if (this.status !== "listening" && !this.paused) this.setStatus("listening");
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (!result.isFinal) {
          if (result[0]) this.onHearing(result[0].transcript);
          continue;
        }
        this.onHearing("");
        const alternatives = [];
        for (let j = 0; j < result.length; j += 1) alternatives.push(result[j].transcript);
        if (alternatives.length) this.onHeard(alternatives);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        this.wanted = false;
        this.setStatus("blocked");
      } else if (event.error === "network") {
        this.failures += 1;
        this.setStatus("offline");
      } else if (event.error === "audio-capture") {
        this.failures += 1;
        this.setStatus("no-mic");
      } else if (event.error === "language-not-supported") {
        // this browser cannot listen in Telugu: listen in Indian English instead
        this.lang = "en-IN";
        this.recognition = null;
        this.setStatus("no-telugu");
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        this.failures += 1;
        this.setStatus(`error:${event.error}`);
      }
      // "no-speech" and "aborted" are normal: it simply starts again
    };

    recognition.onend = () => {
      this.running = false;
      if (!this.wanted || this.paused) return;
      // wait longer after repeated failures (no internet etc.)
      const delay = Math.min(8000, 250 + this.failures * 1500);
      clearTimeout(this.restartTimer);
      this.restartTimer = setTimeout(() => this.begin(), delay);
    };

    return recognition;
  }

  begin() {
    if (!this.wanted || this.paused || this.running) return;
    try {
      if (!this.recognition) this.recognition = this.make();
      this.recognition.start();
    } catch (error) {
      // already started, or the browser said no: try again soon
      clearTimeout(this.restartTimer);
      this.restartTimer = setTimeout(() => this.begin(), 1000);
    }
  }

  start() {
    if (!canListen()) {
      this.setStatus("unsupported");
      return;
    }
    this.wanted = true;
    this.paused = false;
    this.failures = 0;
    this.begin();
  }

  pause() {
    this.paused = true;
    clearTimeout(this.restartTimer);
    if (this.recognition && this.running) {
      try {
        this.recognition.abort();
      } catch (error) {
        // nothing to stop
      }
    }
    if (this.wanted) this.setStatus("paused");
  }

  resume() {
    if (!this.wanted) return;
    this.paused = false;
    this.begin();
    if (!this.running) this.setStatus("listening");
  }

  stop() {
    this.wanted = false;
    this.paused = false;
    clearTimeout(this.restartTimer);
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (error) {
        // nothing to stop
      }
    }
    this.setStatus("off");
  }
}