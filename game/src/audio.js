// audio.js — tiny WebAudio synth: bleeps for jump/corn/hit and a soft two-note
// dusk loop. Everything is guarded so a blocked AudioContext never breaks play.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  const ensure = () => {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };
  const tone = (freq, dur, type = 'sine', gain = 0.08, slide = 0) => {
    if (muted || !ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  };
  return {
    unlock() { ensure(); },
    jump() { tone(420, 0.16, 'square', 0.05, 260); },
    corn() { tone(880, 0.1, 'sine', 0.07); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 60); },
    hit() { tone(160, 0.25, 'sawtooth', 0.09, -90); },
    near() { tone(660, 0.07, 'triangle', 0.04); },
    caught() { tone(300, 0.6, 'sawtooth', 0.09, -220); },
    escaped() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 110)); },
    startMusic() {
      if (musicTimer) return;
      const notes = [262, 330, 392, 330];
      let i = 0;
      musicTimer = setInterval(() => { tone(notes[i++ % notes.length], 0.5, 'triangle', 0.022); }, 480);
    },
    stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
    toggleMute() { muted = !muted; return muted; },
  };
}
