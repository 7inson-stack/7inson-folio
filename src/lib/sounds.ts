"use client";

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let isMuted = false;
let pendingStartup = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.05);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

export function setSoundMuted(muted: boolean) {
  isMuted = muted;
}

export function isSoundMuted(): boolean {
  return isMuted;
}

export function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const flushPending = () => {
    if (pendingStartup && !isMuted && ctx.state === "running") {
      pendingStartup = false;
      triggerStartupChime(ctx);
    }
  };
  if (ctx.state === "running") {
    flushPending();
  } else if (ctx.state === "suspended") {
    ctx.resume().then(flushPending).catch(() => {});
  }
}

function withRunningAudio(fn: (ctx: AudioContext) => void) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "running") {
    fn(ctx);
  } else if (ctx.state === "suspended") {
    ctx.resume()
      .then(() => {
        if (!isMuted && ctx.state === "running") {
          fn(ctx);
        }
      })
      .catch(() => {});
  }
}

/**
 * Tactile mechanical click (inspired by keyboard/mouse micro-switch recordings).
 */
export function playClickSound() {
  withRunningAudio((ctx) => {
    const now = ctx.currentTime;

    // Low-mid tactile thump
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.025);
    oscGain.gain.setValueAtTime(0.08, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);

    // Crisp transient snap
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(1.8, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.055, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.018);
  });
}

/**
 * Subtle soft hover tick for interactive links, cards, and word buttons.
 */
export function playHoverSound() {
  withRunningAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.018);

    gain.gain.setValueAtTime(0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.02);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.022);
  });
}

/**
 * Soft upward pop for navigation & selection feedback.
 */
export function playPopSound() {
  withRunningAudio((ctx) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.035);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.042);
  });
}

/**
 * Crisp, understated startup/ready chime when the preloader completes.
 */
function triggerStartupChime(ctx: AudioContext) {
  const now = ctx.currentTime;

  const notes = [
    { freq: 440, delay: 0, dur: 0.18, gain: 0.04 },
    { freq: 659.25, delay: 0.075, dur: 0.26, gain: 0.045 },
  ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startAt = now + n.delay;

    osc.type = "sine";
    osc.frequency.setValueAtTime(n.freq, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(n.gain, startAt + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, startAt + n.dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + n.dur + 0.01);
  }
}

/**
 * Crisp, understated startup/ready chime when the preloader completes.
 * If browser autoplay policy suspends AudioContext before a gesture,
 * queues cleanly and plays on the very first interaction.
 */
export function playStartupSound() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "running") {
    pendingStartup = false;
    triggerStartupChime(ctx);
  } else {
    pendingStartup = true;
    ctx.resume()
      .then(() => {
        if (pendingStartup && !isMuted && ctx.state === "running") {
          pendingStartup = false;
          triggerStartupChime(ctx);
        }
      })
      .catch(() => {});
  }
}
