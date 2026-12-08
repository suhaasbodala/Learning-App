// Voice feedback using the clips the Learning App already has in public/sounds:
//   very-good.mp3  → correct answer
//   try-again.mp3  → wrong answer
let current = null;

export function makeVoice(soundBaseUrl = '/sounds') {
  const play = (file) => {
    try {
      if (current) {
        current.pause();
        current.currentTime = 0;
      }
      current = new Audio(`${soundBaseUrl}/${file}`);
      current.play().catch(() => {});
    } catch {
      // audio not available
    }
  };
  return {
    good: () => play('very-good.mp3'),
    wrong: () => play('try-again.mp3'),
  };
}

let audioCtx = null;
/** Short beeps for small events (hint opened, wall bump …). */
export function chime(notes) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.value = freq;
      const t = audioCtx.currentTime + i * 0.12;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  } catch {
    // no sound available
  }
}

export const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
