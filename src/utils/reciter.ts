/**
 * Client-side Arabic Dhikr voice recitation engine.
 * - Prefetches & caches high-fidelity WAV audio from /api/tts (Gemini 3.8 Flash Lite TTS).
 * - Plays immediately via Web Audio API with zero latency on every tap.
 * - Gracefully falls back to browser Web Speech API (Arabic voice) if server audio is unavailable.
 */

let sharedCtx: AudioContext | null = null;
const decodedBufferCache = new Map<string, AudioBuffer>();
const pendingFetches = new Map<string, Promise<AudioBuffer | null>>();
const dhikrBackoffUntil = new Map<string, number>();
let serverTtsCooldownUntil = 0;
let activeSource: AudioBufferSourceNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;
    sharedCtx = new AudioContextCtor();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export async function prefetchDhikrVoice(dhikrId: string): Promise<AudioBuffer | null> {
  const cached = decodedBufferCache.get(dhikrId);
  if (cached) return cached;

  const now = Date.now();
  if (now < serverTtsCooldownUntil) {
    return null;
  }
  const perDhikrUntil = dhikrBackoffUntil.get(dhikrId) ?? 0;
  if (now < perDhikrUntil) {
    return null;
  }

  const inflight = pendingFetches.get(dhikrId);
  if (inflight) return inflight;

  const job = (async (): Promise<AudioBuffer | null> => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dhikrId }),
      });

      if (res.status === 429 || res.status === 503) {
        let retrySec = 600;
        const headerRetry = Number(res.headers.get('Retry-After'));
        if (Number.isFinite(headerRetry) && headerRetry > 0) {
          retrySec = headerRetry;
        } else {
          try {
            const payload = (await res.json()) as { retryAfterSeconds?: number };
            if (
              typeof payload?.retryAfterSeconds === 'number' &&
              payload.retryAfterSeconds > 0
            ) {
              retrySec = payload.retryAfterSeconds;
            }
          } catch {
            // Ignore JSON parse errors
          }
        }
        const boundedSec = Math.min(Math.max(retrySec, 300), 3600);
        serverTtsCooldownUntil = Date.now() + boundedSec * 1000;
        return null;
      }

      if (!res.ok) {
        dhikrBackoffUntil.set(dhikrId, Date.now() + 60_000);
        return null;
      }

      const arrayBuffer = await res.arrayBuffer();
      const ctx = getAudioContext();
      if (!ctx) return null;

      // decodeAudioData handles standard RIFF WAV from gemini-3.8 TTS models natively
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      decodedBufferCache.set(dhikrId, decoded);
      return decoded;
    } catch {
      dhikrBackoffUntil.set(dhikrId, Date.now() + 30_000);
      return null;
    } finally {
      pendingFetches.delete(dhikrId);
    }
  })();

  pendingFetches.set(dhikrId, job);
  return job;
}

export function stopRecitation(): void {
  if (activeSource) {
    try {
      activeSource.stop();
    } catch {
      // Ignore already stopped source
    }
    activeSource.disconnect();
    activeSource = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

function speakWithBrowserFallback(arabicText: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(arabicText);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.88;
      utterance.pitch = 0.98;

      const voices = window.speechSynthesis.getVoices();
      const arabicVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ?? null;
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    } catch {
      resolve();
    }
  });
}

/**
 * Recites the specified Arabic dhikr aloud.
 * Resolves when the audio finishes playing (used by Auto-Pace to breathe naturally between recitations).
 */
export async function reciteDhikr(
  dhikrId: string,
  arabicText: string
): Promise<void> {
  stopRecitation();

  const ctx = getAudioContext();
  let buffer = decodedBufferCache.get(dhikrId) ?? null;

  if (!buffer) {
    buffer = await prefetchDhikrVoice(dhikrId);
  }

  if (buffer && ctx) {
    return new Promise((resolve) => {
      try {
        const source = ctx.createBufferSource();
        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.92;

        source.buffer = buffer;
        source.connect(gainNode);
        gainNode.connect(ctx.destination);

        activeSource = source;
        source.onended = () => {
          if (activeSource === source) {
            activeSource = null;
          }
          resolve();
        };
        source.start(0);
      } catch {
        resolve();
      }
    });
  }

  // Fallback to browser Arabic SpeechSynthesis if server TTS is unavailable
  await speakWithBrowserFallback(arabicText);
}

/**
 * Returns the cached audio duration in milliseconds (if loaded), useful for smooth Auto-Pace scheduling.
 */
export function getCachedDhikrDurationMs(dhikrId: string): number | null {
  const buf = decodedBufferCache.get(dhikrId);
  return buf ? Math.round(buf.duration * 1000) : null;
}
