// Efek suara sederhana via Web Audio API.
const Snd = (() => {
  let ac = null, muted = false, lastEat = 0;
  function init() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function tone(f1, f2, d, type, vol) {
    if (!ac || muted) return;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + d);
  }
  const fx = {
    dash: () => tone(300, 700, 0.12, 'triangle', 0.12),
    hit: () => { tone(180, 40, 0.3, 'sawtooth', 0.2); tone(900, 200, 0.1, 'square', 0.08); },
    evolve: () => [0, 1, 2].forEach(i => setTimeout(() => tone(440 * Math.pow(1.26, i * 2), 880 * Math.pow(1.26, i * 2), 0.18, 'square', 0.1), i * 90)),
    eat: () => { const n = performance.now(); if (n - lastEat > 60) { lastEat = n; tone(700 + Math.random() * 200, 1100, 0.05, 'sine', 0.06); } },
    skill: () => tone(120, 30, 0.5, 'sawtooth', 0.25),
    die: () => tone(400, 50, 0.7, 'triangle', 0.2)
  };
  return { init, play: k => fx[k] && fx[k](), toggle() { muted = !muted; return muted; } };
})();
