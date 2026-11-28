"use client";

import { useEffect } from "react";
import { useSound } from "@/components/providers/modes-store";

/**
 * Optional ambient soundscape, synthesised with the Web Audio API (no audio
 * files): a slow, quiet chord in A with a soft breath of filtered noise that
 * rises and falls like wind through branches. Off by default; when the
 * visitor has enabled it before, it resumes on their next interaction.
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
    start: async () => {
      await ctx.resume();
      fadeTo(0.06, 2.5);
    },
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

export function Soundscape() {
  const enabled = useSound();

  useEffect(() => {
    if (!enabled) return;
    let engine: ReturnType<typeof createSoundscape> | null = null;
    const start = () => {
      try {
        engine ??= createSoundscape();
        void engine.start();
      } catch {
        /* Web Audio unavailable */
      }
    };
    // Browsers only allow audio after a gesture: start now if we are inside
    // one (the toggle click), otherwise on the next interaction.
    start();
    const onGesture = () => {
      if (engine?.ctx.state !== "running") start();
    };
    const onVisibility = () => (document.hidden ? engine?.pause() : engine && start());
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      document.removeEventListener("visibilitychange", onVisibility);
      engine?.dispose();
    };
  }, [enabled]);

  return null;
}
