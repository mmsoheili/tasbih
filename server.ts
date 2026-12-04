import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Allowed dhikr phrases for recitation (also acts as input allowlist & cache key)
const ALLOWED_DHIKRS: Record<string, string> = {
  astaghfirullah: 'أَسْتَغْفِرُ اللَّهَ',
  'astaghfirullah-rabi': 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
  subhanallah: 'سُبْحَانَ اللَّهِ',
  alhamdulillah: 'الْحَمْدُ لِلَّهِ',
  'allahu-akbar': 'اللَّهُ أَكْبَرُ',
  'ya-hayyu-ya-qayyum': 'يَا حَيُّ يَا قَيُّومُ',
  'la-ilaha-illallah': 'لَا إِلَٰهَ إِلَّا اللَّهُ',
  salawat: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
};

// In-memory WAV audio cache per dhikrId so each dhikr is synthesized once
const ttsCache = new Map<string, Buffer>();
const inFlightRequests = new Map<string, Promise<Buffer>>();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function synthesizeDhikrWav(dhikrId: string, arabicText: string): Promise<Buffer> {
  const cached = ttsCache.get(dhikrId);
  if (cached) return cached;

  const existingPromise = inFlightRequests.get(dhikrId);
  if (existingPromise) return existingPromise;

  const ai = getGeminiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const job = (async () => {
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: arabicText,
              speechMetadata: {
                style:
                  'Calm, reverent, warm classical Arabic voice reciting a short Islamic dhikr clearly and serenely with natural tajwid pronunciation and no extra words.',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Charon' },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error('EMPTY_TTS_AUDIO');
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');
    ttsCache.set(dhikrId, wavBuffer);
    return wavBuffer;
  })();

  inFlightRequests.set(dhikrId, job);
  try {
    return await job;
  } finally {
    inFlightRequests.delete(dhikrId);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/tts', async (req, res) => {
    try {
      const dhikrId =
        typeof req.body?.dhikrId === 'string' ? req.body.dhikrId.trim() : '';
      const arabicText = ALLOWED_DHIKRS[dhikrId];

      if (!arabicText) {
        res.status(400).json({ error: 'Invalid dhikr identifier.' });
        return;
      }

      const wavBuffer = await synthesizeDhikrWav(dhikrId, arabicText);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      console.error('[TTS Error]', message);
      const status = message === 'GEMINI_API_KEY_MISSING' ? 503 : 502;
      res.status(status).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
