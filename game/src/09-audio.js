// 09-audio.js — one job: procedural sound, no audio assets. A WebAudio
// engine hum whose pitch follows speed, a filtered-noise skid while
// drifting, and a rising sweep on boost. Silent until the first gesture.

/** Create the audio engine (starts suspended until a gesture resumes it). */
export function createRaceAudio() {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  let skidSrc = null;
  let skidGain = null;
  let muted = false;
  let started = false;

  function ensure() {
    if (started) return;
    started = true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 60;
      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 420;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0.0;
      engineOsc.connect(engineFilter).connect(engineGain).connect(ctx.destination);
      engineOsc.start();

      const noiseLen = ctx.sampleRate;
      const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) data[i] = Math.random() * 2 - 1;
      skidSrc = ctx.createBufferSource();
      skidSrc.buffer = noiseBuf;
      skidSrc.loop = true;
      const skidFilter = ctx.createBiquadFilter();
      skidFilter.type = 'bandpass';
      skidFilter.frequency.value = 900;
      skidGain = ctx.createGain();
      skidGain.gain.value = 0.0;
      skidSrc.connect(skidFilter).connect(skidGain).connect(ctx.destination);
      skidSrc.start();
    } catch {
      ctx = null;
    }
  }

  return {
    /** Call from any user gesture to unlock sound. */
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') void ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      if (engineGain) engineGain.gain.value = 0;
      if (skidGain) skidGain.gain.value = 0;
      return muted;
    },
    /** Per-frame: engine pitch by speed, skid by drift, 0 when muted. */
    update(speedKmh, drifting, boosting) {
      if (!ctx || muted) return;
      const t = ctx.currentTime;
      if (engineOsc && engineGain) {
        engineOsc.frequency.setTargetAtTime(55 + speedKmh * 0.9 + (boosting ? 40 : 0), t, 0.08);
        engineGain.gain.setTargetAtTime(0.045 + Math.min(0.05, speedKmh * 0.0002), t, 0.1);
      }
      if (skidGain) {
        skidGain.gain.setTargetAtTime(drifting ? 0.06 : 0.0, t, 0.06);
      }
    },
    /** One-shot boost sweep. */
    playBoost() {
      if (!ctx || muted) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    },
  };
}
