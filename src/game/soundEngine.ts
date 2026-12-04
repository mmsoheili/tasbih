/**
 * Peaceful synthesized Web Audio engine for Garden of Noor.
 * Muted by default until the user explicitly enables sound or ambient nature audio.
 */

let ctx: AudioContext | null = null;
let ambientNodes: { stop: () => void } | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function playSoftDhikrTone(count: number, milestoneCrossed: boolean): void {
  const audio = getCtx();
  if (!audio) return;

  const now = audio.currentTime;
  // Pentatonic scale notes for tranquil, organic feedback
  const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
  const baseFreq = scale[count % scale.length];

  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.015, now + 0.14);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.26);

  if (milestoneCrossed) {
    // Gentle warm harmonic arpeggio on milestone unlock
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = 'triangle';
      const start = now + i * 0.075;
      o.frequency.setValueAtTime(freq, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.055, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      o.connect(g);
      g.connect(audio.destination);
      o.start(start);
      o.stop(start + 0.58);
    });
  }
}

export function playUndoTone(): void {
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.16);
}

export function setAmbientNatureAudio(enabled: boolean): void {
  if (!enabled) {
    if (ambientNodes) {
      ambientNodes.stop();
      ambientNodes = null;
    }
    return;
  }

  if (ambientNodes) return;
  const audio = getCtx();
  if (!audio) return;

  // Soft pink-filtered breeze / water murmur (very low volume)
  const bufferSize = audio.sampleRate * 3;
  const noiseBuffer = audio.createBuffer(1, bufferSize, audio.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    output[i] = (b0 + b1 + b2 + white * 0.018) * 0.18;
  }

  const source = audio.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;

  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;

  const gain = audio.createGain();
  gain.gain.value = 0.045;

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);
  source.start();

  ambientNodes = {
    stop: () => {
      try {
        source.stop();
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // Ignore teardown errors
      }
    },
  };
}

export function triggerHaptic(enabled: boolean, strong = false): void {
  if (!enabled || typeof navigator === 'undefined') return;
  if (typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(strong ? [16, 28, 22] : 10);
    } catch {
      // Ignore vibration errors on unsupported browsers
    }
  }
}
