// Sounds for young learners: read text aloud and play small quiz tones.
// Everything is optional and silent when muted or unsupported.

let audioCtx = null;

export function speak(text) {
  try {
    const synth = window.speechSynthesis;
    if (!synth || !text) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[+]/g, ' plus ').replace(/[−]/g, ' minus '));
    u.rate = 0.9;
    u.pitch = 1.05;
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang === 'en-IN') || voices.find((v) => v.lang && v.lang.startsWith('en'));
    if (voice) u.voice = voice;
    synth.speak(u);
  } catch {
    // speech not available
  }
}

export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    // ignore
  }
}

export function playTone(kind) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audioCtx = audioCtx || new Ctx();
    // good: two bright rising notes; bad: low buzzer
    const notes = kind === 'good' ? [523, 784] : [180, 140];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'good' ? 'sine' : 'square';
      osc.frequency.value = freq;
      const start = audioCtx.currentTime + i * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.2);
    });
  } catch {
    // audio not available
  }
}
