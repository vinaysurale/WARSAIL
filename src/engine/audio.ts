/**
 * Subtle, original Web Audio synthesizer for WARSAIL.
 * Zero external audio files required; respects the player's sound toggle.
 */

type SoundCue =
  | 'click'
  | 'inspect'
  | 'repair'
  | 'cosmetic'
  | 'hint'
  | 'attackStart'
  | 'stepTick'
  | 'breach'
  | 'blocked'
  | 'victory'
  | 'kratosExit';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioCtx = new AudioContextClass();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0,
  endFreq?: number
) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(cue: SoundCue, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;

  switch (cue) {
    case 'click':
      playTone(ctx, 520, 0.06, 'sine', 0.04, 0, 620);
      break;
    case 'inspect':
      playTone(ctx, 440, 0.08, 'triangle', 0.055, 0, 587);
      playTone(ctx, 660, 0.1, 'triangle', 0.04, 0.06, 700);
      break;
    case 'repair':
      playTone(ctx, 392, 0.1, 'triangle', 0.06, 0);
      playTone(ctx, 523.25, 0.12, 'triangle', 0.06, 0.07);
      playTone(ctx, 659.25, 0.18, 'sine', 0.07, 0.14);
      break;
    case 'cosmetic':
      playTone(ctx, 587, 0.08, 'sine', 0.05, 0);
      playTone(ctx, 784, 0.12, 'sine', 0.05, 0.06);
      break;
    case 'hint':
      playTone(ctx, 620, 0.09, 'sine', 0.05, 0, 740);
      playTone(ctx, 880, 0.12, 'sine', 0.04, 0.08);
      break;
    case 'attackStart':
      playTone(ctx, 220, 0.18, 'sawtooth', 0.045, 0, 146);
      playTone(ctx, 196, 0.25, 'triangle', 0.06, 0.14, 110);
      break;
    case 'stepTick':
      playTone(ctx, 360, 0.05, 'triangle', 0.035, 0, 420);
      break;
    case 'breach':
      playTone(ctx, 240, 0.22, 'sawtooth', 0.05, 0, 120);
      playTone(ctx, 165, 0.3, 'triangle', 0.06, 0.12, 95);
      break;
    case 'blocked':
      playTone(ctx, 523.25, 0.1, 'triangle', 0.06, 0);
      playTone(ctx, 659.25, 0.12, 'triangle', 0.06, 0.09);
      playTone(ctx, 783.99, 0.22, 'sine', 0.07, 0.18);
      break;
    case 'victory': {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(ctx, n, idx === notes.length - 1 ? 0.38 : 0.14, 'triangle', 0.07, idx * 0.11);
      });
      break;
    }
    case 'kratosExit':
      playTone(ctx, 392, 0.12, 'sawtooth', 0.03, 0, 290);
      playTone(ctx, 311, 0.12, 'sawtooth', 0.03, 0.1, 220);
      playTone(ctx, 233, 0.28, 'triangle', 0.04, 0.2, 130);
      break;
  }
}
