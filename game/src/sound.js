// Taman Musim — tiny synthesized sounds (WebAudio, no audio files).
let audioCtx = null;

function ctx() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function blip(freq, dur, type, gain) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // sound is garnish; never break the game
  }
}

export function playSound(kind) {
  switch (kind) {
    case 'plant': blip(320, 0.12, 'triangle', 0.08); break;
    case 'water': blip(520, 0.18, 'sine', 0.06); setTimeout(() => blip(380, 0.16, 'sine', 0.05), 70); break;
    case 'harvest': blip(660, 0.1, 'triangle', 0.08); setTimeout(() => blip(880, 0.14, 'triangle', 0.08), 80); break;
    case 'coin': blip(990, 0.08, 'square', 0.04); setTimeout(() => blip(1320, 0.12, 'square', 0.04), 70); break;
    case 'hoe': blip(180, 0.1, 'sawtooth', 0.05); break;
    case 'click': blip(440, 0.06, 'sine', 0.05); break;
    case 'day': blip(392, 0.12, 'triangle', 0.07); setTimeout(() => blip(523, 0.16, 'triangle', 0.07), 110); break;
    case 'start': blip(523, 0.1, 'triangle', 0.08); setTimeout(() => blip(659, 0.1, 'triangle', 0.08), 100); setTimeout(() => blip(784, 0.18, 'triangle', 0.08), 200); break;
    default: break;
  }
}
