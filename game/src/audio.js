// audio.js — tiny WebAudio bleeps, synthesized offline, no sound files.
// Everything is an oscillator through a gain envelope; nothing loads
// over the network and nothing plays until the player first interacts.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function blip(freq, dur, type, vol, when = 0) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    const t = audio.currentTime + when;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  const sounds = {
    click: () => blip(660, 0.08, 'sine', 0.12),
    step: () => blip(220, 0.06, 'triangle', 0.05),
    pickup: () => {
      blip(523, 0.1, 'sine', 0.14);
      blip(784, 0.14, 'sine', 0.14, 0.08);
    },
    unlock: () => {
      blip(392, 0.09, 'square', 0.07);
      blip(587, 0.16, 'square', 0.07, 0.09);
    },
    locked: () => blip(140, 0.16, 'square', 0.08),
    pour: () => {
      blip(300, 0.12, 'sine', 0.1);
      blip(240, 0.16, 'sine', 0.1, 0.1);
    },
    ignite: () => {
      blip(880, 0.2, 'sine', 0.14);
      blip(1174, 0.3, 'sine', 0.14, 0.12);
      blip(1568, 0.4, 'sine', 0.12, 0.24);
    },
    ghost: () => {
      blip(330, 0.4, 'sine', 0.08);
      blip(415, 0.5, 'sine', 0.06, 0.15);
    },
  };

  return {
    play(name) {
      if (name === 'mute') {
        muted = !muted;
        return;
      }
      const fn = sounds[name];
      if (fn) fn();
    },
    get muted() {
      return muted;
    },
  };
}
