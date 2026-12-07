// Tiny synthesized sounds, made with the Web Audio API at run time: no audio
// file is ever loaded. Everything is guarded, so a browser without audio
// simply plays silent.
export function createSound() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function blip(frequency, seconds, type, gainValue, when = 0) {
    if (!enabled) return;
    const audio = ensure();
    if (!audio) return;
    try {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audio.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(gainValue, audio.currentTime + when + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + when + seconds);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(audio.currentTime + when);
      oscillator.stop(audio.currentTime + when + seconds + 0.05);
    } catch {
      // A sound that cannot play is never worth an error.
    }
  }

  return {
    unlock() {
      const audio = ensure();
      if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    enabled() {
      return enabled;
    },
    click() {
      blip(660, 0.08, 'sine', 0.08);
    },
    pickUp() {
      blip(520, 0.1, 'triangle', 0.1);
      blip(780, 0.12, 'triangle', 0.1, 0.07);
    },
    error() {
      blip(180, 0.18, 'sawtooth', 0.05);
    },
    success() {
      blip(523, 0.14, 'triangle', 0.1);
      blip(659, 0.14, 'triangle', 0.1, 0.1);
      blip(784, 0.22, 'triangle', 0.12, 0.2);
    },
    win() {
      [523, 659, 784, 1047].forEach((frequency, index) => blip(frequency, 0.3, 'triangle', 0.1, index * 0.13));
    },
  };
}
