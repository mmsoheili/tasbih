import type { TreasureKind } from '../types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a gentle wooden tasbih bead click paired with a soft golden coin chime.
 */
export function playBeadAndGoldSound(kind: TreasureKind): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Subtle wooden bead tap (short warm low-mid click)
  const woodOsc = ctx.createOscillator();
  const woodGain = ctx.createGain();
  woodOsc.type = 'triangle';
  woodOsc.frequency.setValueAtTime(340, now);
  woodOsc.frequency.exponentialRampToValueAtTime(145, now + 0.045);

  woodGain.gain.setValueAtTime(0.08, now);
  woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  woodOsc.connect(woodGain);
  woodGain.connect(ctx.destination);
  woodOsc.start(now);
  woodOsc.stop(now + 0.06);

  // 2. Delicate gold coin / jewel metallic shimmer slightly delayed as it lands in the chest
  const baseFreq =
    kind === 'crown'
      ? 1318.5
      : kind === 'ingot'
        ? 1046.5
        : kind === 'emerald' || kind === 'ruby'
          ? 1174.66
          : kind === 'pearl'
            ? 987.77
            : 880 + (Math.random() * 80 - 40);

  const chimeDelay = 0.065;
  const chimeOsc = ctx.createOscillator();
  const chimeOvertone = ctx.createOscillator();
  const chimeGain = ctx.createGain();

  chimeOsc.type = 'sine';
  chimeOsc.frequency.setValueAtTime(baseFreq, now + chimeDelay);

  chimeOvertone.type = 'sine';
  chimeOvertone.frequency.setValueAtTime(baseFreq * 1.5, now + chimeDelay);

  const peakGain = kind === 'coin' ? 0.032 : 0.055;
  const duration = kind === 'coin' ? 0.24 : 0.45;

  chimeGain.gain.setValueAtTime(0.0001, now + chimeDelay);
  chimeGain.gain.linearRampToValueAtTime(peakGain, now + chimeDelay + 0.012);
  chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + chimeDelay + duration);

  chimeOsc.connect(chimeGain);
  chimeOvertone.connect(chimeGain);
  chimeGain.connect(ctx.destination);

  chimeOsc.start(now + chimeDelay);
  chimeOvertone.start(now + chimeDelay);
  chimeOsc.stop(now + chimeDelay + duration + 0.02);
  chimeOvertone.stop(now + chimeDelay + duration + 0.02);
}

/**
 * Plays a serene warm harmonic chord when completing a full 100-dhikr Tasbih round.
 */
export function playCompletionChord(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.085;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.045, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 1.4);
  });
}
