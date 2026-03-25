/**
 * Tiny Web Audio bleeps — no external assets.
 */
let ctx;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function beep({ freq = 440, duration = 0.05, type = "square", gain = 0.08 }) {
  const c = getCtx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = gain;
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  o.connect(g);
  g.connect(c.destination);
  o.start(c.currentTime);
  o.stop(c.currentTime + duration + 0.02);
}

export function playFlap() {
  try {
    beep({ freq: 520, duration: 0.04, gain: 0.06 });
  } catch {
    /* ignore */
  }
}

export function playScore() {
  try {
    beep({ freq: 660, duration: 0.06, type: "triangle", gain: 0.05 });
  } catch {
    /* ignore */
  }
}

export function playGameOver() {
  try {
    beep({ freq: 120, duration: 0.2, type: "sawtooth", gain: 0.07 });
  } catch {
    /* ignore */
  }
}

export function resumeAudio() {
  try {
    getCtx().resume();
  } catch {
    /* ignore */
  }
}
