import { loadFeedbackSettings } from './storage';

let ctx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Book-page-turn: soft paper flick — filtered noise with a two-phase swell. */
export function playCardFlip() {
  const settings = loadFeedbackSettings();
  if (settings.vibrations && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try { navigator.vibrate(35); } catch { /* The device may not support vibration. */ }
  }
  if (!settings.pageSounds) return;
  const c = getAudioContext();
  if (!c) return;
  const t = c.currentTime;
  const dur = 0.28;

  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const p = i / data.length;
    // paper-like shaped noise: quick attack, rustle texture, soft decay
    const envelope = p < 0.18 ? p / 0.18 : Math.pow(1 - (p - 0.18) / 0.82, 1.6);
    const rustle = 0.75 + 0.25 * Math.sin(p * 190);
    data[i] = (Math.random() * 2 - 1) * envelope * rustle;
  }

  const src = c.createBufferSource();
  src.buffer = buf;

  const lowpass = c.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(2400, t);
  lowpass.frequency.exponentialRampToValueAtTime(800, t + dur);
  lowpass.Q.value = 0.6;

  const highpass = c.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 350;

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.4, t + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

  src.connect(highpass);
  highpass.connect(lowpass);
  lowpass.connect(gain);
  gain.connect(c.destination);
  src.start(t);
  src.stop(t + dur);
}

/** Spinning card-shuffle riffle: rapid flicks for `seconds` (default 2s). */
export function playShuffleSpin(seconds = 2) {
  const c = getAudioContext();
  if (!c) return;
  const t = c.currentTime;
  const dur = seconds;
  const flicks = Math.round(dur / 0.06); // one flick every ~60ms

  for (let i = 0; i < flicks; i++) {
    const ft = t + i * 0.06;
    const flen = 0.045;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * flen), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let j = 0; j < data.length; j++) {
      const p = j / data.length;
      data[j] = (Math.random() * 2 - 1) * Math.pow(1 - p, 1.4);
    }
    const src = c.createBufferSource();
    src.buffer = buf;

    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    // sweep flick pitch upward for a "spinning riffle" feel
    bp.frequency.setValueAtTime(900 + (i / flicks) * 2200, ft);
    bp.Q.value = 1.1;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.22, ft);
    gain.gain.exponentialRampToValueAtTime(0.001, ft + flen);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(c.destination);
    src.start(ft);
    src.stop(ft + flen);
  }
}
