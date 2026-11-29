/**
 * Original Web Audio API cinematic sound design for Nila TestLab 8-second launch intro.
 * Synthesizes sub-bass, rising ambience, metallic shimmer, N-emblem impact, and final chord.
 * Respects browser autoplay policies, supports mute/unmute, and never blocks visuals.
 */

export function createSplashAudioController() {
  let ctx = null;
  let masterGain = null;
  let muted = false;
  let started = false;
  let activeNodes = [];

  const cleanup = () => {
    activeNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    });
    activeNodes = [];
    if (ctx && ctx.state !== 'closed') {
      ctx.close().catch(() => {});
    }
    ctx = null;
    masterGain = null;
  };

  const setMuted = (nextMuted) => {
    muted = Boolean(nextMuted);
    if (masterGain && ctx) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, now, 0.04);
    }
    return muted;
  };

  const scheduleTimeline = (audioCtx, out) => {
    const t0 = audioCtx.currentTime;

    // 1. Deep cinematic sub-bass drone (0.0s -> 4.8s)
    const subOsc = audioCtx.createOscillator();
    const subGain = audioCtx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(42, t0);
    subOsc.frequency.exponentialRampToValueAtTime(58, t0 + 3.0);
    subOsc.frequency.exponentialRampToValueAtTime(46, t0 + 7.5);
    subGain.gain.setValueAtTime(0.0001, t0);
    subGain.gain.exponentialRampToValueAtTime(0.32, t0 + 0.9);
    subGain.gain.setValueAtTime(0.32, t0 + 3.0);
    subGain.gain.exponentialRampToValueAtTime(0.08, t0 + 7.4);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 7.95);
    subOsc.connect(subGain);
    subGain.connect(out);
    subOsc.start(t0);
    subOsc.stop(t0 + 8.0);
    activeNodes.push(subOsc, subGain);

    // 2. Rising electronic ambience / vortex swell (1.2s -> 4.6s)
    const padOsc = audioCtx.createOscillator();
    const padFilter = audioCtx.createBiquadFilter();
    const padGain = audioCtx.createGain();
    padOsc.type = 'sawtooth';
    padOsc.frequency.setValueAtTime(110, t0 + 1.0);
    padOsc.frequency.exponentialRampToValueAtTime(220, t0 + 3.1);
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(220, t0 + 1.0);
    padFilter.frequency.exponentialRampToValueAtTime(1400, t0 + 3.2);
    padFilter.frequency.exponentialRampToValueAtTime(420, t0 + 6.5);
    padGain.gain.setValueAtTime(0.0001, t0 + 1.0);
    padGain.gain.exponentialRampToValueAtTime(0.11, t0 + 2.8);
    padGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 7.6);
    padOsc.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(out);
    padOsc.start(t0 + 1.0);
    padOsc.stop(t0 + 7.7);
    activeNodes.push(padOsc, padFilter, padGain);

    // 3. Controlled sub-impact at N emblem reveal (3.05s)
    const impOsc = audioCtx.createOscillator();
    const impGain = audioCtx.createGain();
    impOsc.type = 'triangle';
    impOsc.frequency.setValueAtTime(135, t0 + 3.05);
    impOsc.frequency.exponentialRampToValueAtTime(36, t0 + 3.75);
    impGain.gain.setValueAtTime(0.0001, t0 + 3.04);
    impGain.gain.linearRampToValueAtTime(0.45, t0 + 3.07);
    impGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.1);
    impOsc.connect(impGain);
    impGain.connect(out);
    impOsc.start(t0 + 3.04);
    impOsc.stop(t0 + 4.15);
    activeNodes.push(impOsc, impGain);

    // 4. Crystalline metallic chimes (orbit 2.0s, Nila 4.6s, final chord 6.5s)
    const chimes = [
      { at: 1.9, freq: 587.33, dur: 0.7, vol: 0.06 },
      { at: 3.1, freq: 440.0, dur: 0.9, vol: 0.08 },
      { at: 4.6, freq: 523.25, dur: 0.8, vol: 0.06 },
      { at: 6.5, freq: 261.63, dur: 1.2, vol: 0.09 },
      { at: 6.5, freq: 392.0, dur: 1.2, vol: 0.08 },
      { at: 6.5, freq: 523.25, dur: 1.2, vol: 0.07 },
    ];
    for (const ch of chimes) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(ch.freq, t0 + ch.at);
      g.gain.setValueAtTime(0.0001, t0 + ch.at);
      g.gain.linearRampToValueAtTime(ch.vol, t0 + ch.at + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + ch.at + ch.dur);
      osc.connect(g);
      g.connect(out);
      osc.start(t0 + ch.at);
      osc.stop(t0 + ch.at + ch.dur + 0.05);
      activeNodes.push(osc, g);
    }
  };

  const start = async () => {
    if (started) return true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(muted ? 0 : 0.42, ctx.currentTime);
      masterGain.connect(ctx.destination);
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }
      if (ctx.state === 'running') {
        started = true;
        scheduleTimeline(ctx, masterGain);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const unlockOnGesture = async () => {
    if (!ctx) {
      return start();
    }
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
        if (ctx.state === 'running' && !started) {
          started = true;
          scheduleTimeline(ctx, masterGain);
          return true;
        }
      } catch {
        return false;
      }
    }
    return started;
  };

  return {
    start,
    unlockOnGesture,
    setMuted,
    isMuted: () => muted,
    cleanup,
  };
}
