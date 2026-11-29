"use client";

/**
 * Optional ambient soundscape, synthesised with the Web Audio API (no audio
 * files): a slow, quiet chord in A with a soft breath of filtered noise that
 * rises and falls like wind through branches. Composed in code for this
 * project — no third-party recording, so no licence question.
 * Off by default, started only by the visitor, never resumed automatically.
 */
function createSoundscape() {
  const AudioCtx =
    window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Pad: three detuned sines, each breathing at its own pace.
  const pad = ctx.createGain();
  pad.gain.value = 0.32;
  pad.connect(master);
  const voices = [110, 164.81, 277.18].map((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq;
    osc.detune.value = (i - 1) * 6;
    const gain = ctx.createGain();
    gain.gain.value = 0.18;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.023;
    const depth = ctx.createGain();
    depth.gain.value = 0.12;
    lfo.connect(depth).connect(gain.gain);
    osc.connect(gain).connect(pad);
    osc.start();
    lfo.start();
    return [osc, lfo];
  });

  // Wind: looping noise through a slowly sweeping band-pass filter.
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // brown-ish noise
    data[i] = last * 3.5;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 600;
  band.Q.value = 0.7;
  const sweep = ctx.createOscillator();
  sweep.frequency.value = 0.07;
  const sweepDepth = ctx.createGain();
  sweepDepth.gain.value = 380;
  sweep.connect(sweepDepth).connect(band.frequency);
  const wind = ctx.createGain();
  wind.gain.value = 0.22;
  noise.connect(band).connect(wind).connect(master);
  noise.start();
  sweep.start();

  const fadeTo = (value: number, seconds: number) => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(value, now + seconds);
  };

  return {
    ctx,
    start: async (level: number) => {
      await ctx.resume();
      fadeTo(level, 2.5);
    },
    setLevel: (level: number) => fadeTo(level, 0.25),
    pause: () => fadeTo(0, 0.6),
    dispose: () => {
      fadeTo(0, 0.4);
      window.setTimeout(() => {
        voices.flat().forEach((n) => n.stop());
        noise.stop();
        sweep.stop();
        void ctx.close();
      }, 500);
    },
  };
}

// ── Engine lifetime: one per page load, independent of React ───────────────
// Navigation, colour, currency or language changes never restart the sound:
// the engine lives here, not in a component that may remount.

const VOLUME_KEY = "elysium-sound-volume";
const BASE_GAIN = 0.06; // master level at volume 1 (quiet ambience)
type Engine = ReturnType<typeof createSoundscape>;

let engine: Engine | null = null;
let playing = false;
let volume = readVolume();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function readVolume(): number {
  if (typeof window === "undefined") return 0.7;
  try {
    const v = Number.parseFloat(localStorage.getItem(VOLUME_KEY) ?? "");
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.7;
  } catch {
    return 0.7;
  }
}

function onVisibility() {
  if (!engine || !playing) return;
  if (document.hidden) engine.pause();
  else void engine.start(BASE_GAIN * volume);
}

/**
 * Start / stop. Must be called from a user gesture (browser autoplay rules).
 * "Playing" is deliberately not persisted: after a full page load the sound is
 * off until the visitor turns it on again — it never starts by itself.
 */
export function setSoundPlaying(on: boolean) {
  if (on === playing) return;
  playing = on;
  if (on) {
    try {
      engine ??= createSoundscape();
      void engine.start(BASE_GAIN * volume);
      document.addEventListener("visibilitychange", onVisibility);
    } catch {
      playing = false; // Web Audio unavailable
    }
  } else if (engine) {
    document.removeEventListener("visibilitychange", onVisibility);
    engine.dispose();
    engine = null;
  }
  emit();
}

export function setSoundVolume(v: number) {
  volume = Math.min(1, Math.max(0, v));
  try {
    localStorage.setItem(VOLUME_KEY, String(volume));
  } catch {
    /* ignore */
  }
  if (engine && playing) engine.setLevel(BASE_GAIN * volume);
  emit();
}

export function subscribeSound(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}
export const getSoundPlaying = () => playing;
export const getSoundVolume = () => volume;
