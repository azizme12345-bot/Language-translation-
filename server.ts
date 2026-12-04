import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = (process.env.PORT && process.env.PORT !== '8080') ? Number(process.env.PORT) : 3000;

const DEFAULT_MODEL_CHAIN = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.1-flash',
  'gemini-3-flash-preview',
] as const;

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
const TTS_MODEL = 'gemini-3.5-flash';
const SERVERLESS_API_TIMEOUT_MS = 30000;
const PER_MODEL_TIMEOUT_MS = 25000;
const ALL_MODELS_BUSY_MESSAGE = 'Google server abhi busy hai, thodi der baad try karein';
const LIVE_MODELS_CACHE_TTL_MS = 5 * 60 * 1000;

const STATIC_ALLOWED_ORIGINS = new Set<string>([
  'https://language-translation.azizme12345.workers.dev',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
]);

for (const envVal of [
  process.env.APP_URL,
  process.env.ALLOWED_ORIGIN,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined,
]) {
  if (envVal) {
    for (const item of envVal.split(',')) {
      const trimmed = item.trim().replace(/\/+$/, '');
      if (trimmed) STATIC_ALLOWED_ORIGINS.add(trimmed);
    }
  }
}

function isAllowedOrigin(origin?: string): boolean {
  if (!origin) return false;
  const normalized = origin.trim().replace(/\/+$/, '');
  if (STATIC_ALLOWED_ORIGINS.has(normalized)) return true;

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:') {
      const host = parsed.hostname.toLowerCase();
      if (host.endsWith('.run.app') || host.endsWith('.vercel.app')) {
        return true;
      }
    }
  } catch {
    return false;
  }

  return false;
}

// Restrict CORS to allowed origins
app.use((req, res, next) => {
  const origin = req.headers.origin;
  res.header('Vary', 'Origin');

  if (origin && isAllowedOrigin(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    if (origin && !isAllowedOrigin(origin)) {
      return res.sendStatus(403);
    }
    return res.sendStatus(204);
  }

  next();
});

// Basic IP-based rate limiting for /api/* endpoints (60 requests per minute per IP)
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 60;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

app.use('/api', (req, res, next) => {
  const now = Date.now();
  if (rateLimitStore.size > 1000) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (now > entry.resetAt) {
        rateLimitStore.delete(key);
      }
    }
  }

  const ip = getClientIp(req);
  const existing = rateLimitStore.get(ip);

  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (existing.count >= RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    return res.status(429).json({
      status: 'error',
      error: 'Too many requests. Please wait a moment and try again.',
      message: 'Too many requests. Please wait a moment and try again.',
    });
  }

  existing.count += 1;
  return next();
});

// Handle Vercel pre-parsed req.body safely so express.json does not re-read a drained stream
app.use((req, _res, next) => {
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      req.body = JSON.parse(req.body);
      (req as any)._body = true;
    } catch {
      // let express.json handle or reject invalid JSON
    }
  } else if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    (req as any)._body = true;
  }
  next();
});

// Middleware to parse JSON payloads (allow up to 25MB for audio and 15MB image uploads)
app.use(express.json({ limit: '25mb' }));

function normalizeSecretKey(val?: string): string {
  if (!val) return '';
  let cleaned = val.replace(/[\r\n]/g, '').trim().replace(/^["']|["']$/g, '').trim();
  if (cleaned.startsWith('GEMINI_API_KEY=')) {
    cleaned = cleaned.slice('GEMINI_API_KEY='.length).trim().replace(/^["']|["']$/g, '').trim();
  } else if (cleaned.startsWith('API_KEY=')) {
    cleaned = cleaned.slice('API_KEY='.length).trim().replace(/^["']|["']$/g, '').trim();
  } else if (/^Bearer\s+/i.test(cleaned)) {
    cleaned = cleaned.replace(/^Bearer\s+/i, '').trim();
  }
  return cleaned;
}

function isPlaceholderKey(val?: string): boolean {
  const trimmed = normalizeSecretKey(val);
  return (
    !trimmed ||
    trimmed === 'MY_GEMINI_API_KEY' ||
    trimmed === 'YOUR_GEMINI_API_KEY' ||
    trimmed === 'YOUR_API_KEY'
  );
}

let hasLoggedKeyStatus = false;

function getConfiguredApiKeys(): string[] {
  const keys: string[] = [];
  const rawGemini = process.env.GEMINI_API_KEY;
  const rawApi = process.env.API_KEY;
  const envGemini = normalizeSecretKey(rawGemini);
  const envApi = normalizeSecretKey(rawApi);

  if (!hasLoggedKeyStatus) {
    hasLoggedKeyStatus = true;
    console.log('[Server Env] GEMINI_API_KEY check:', {
      defined: typeof rawGemini === 'string' && rawGemini.length > 0,
      hasValidPrefix: envGemini.startsWith('AIza'),
      length: envGemini.length,
      fallbackApiKeyDefined: typeof rawApi === 'string' && rawApi.length > 0,
    });
  }

  if (!isPlaceholderKey(envGemini)) {
    keys.push(envGemini);
  }
  if (!isPlaceholderKey(envApi) && envApi !== envGemini) {
    keys.push(envApi);
  }
  return keys;
}

function ensureGeminiApiKey(res: express.Response): boolean {
  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    console.error('API Key missing');
    res.status(500).json({
      status: 'error',
      error: 'API Key is not configured',
      message: 'API Key is not configured',
    });
    return false;
  }
  return true;
}

function resolveModelChain(requestedChain: unknown): string[] {
  const rawList = Array.isArray(requestedChain) ? requestedChain : [];
  const cleaned: string[] = [];
  for (const item of rawList) {
    if (typeof item === 'string') {
      const trimmed = item.replace(/^models\//, '').trim();
      if (trimmed && !cleaned.includes(trimmed)) {
        cleaned.push(trimmed);
      }
    }
  }
  return cleaned.length > 0 ? cleaned : [...DEFAULT_MODEL_CHAIN];
}

function isApiKeyAuthError(err: any): boolean {
  const msg = String(err?.message || err || '');
  return (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('API key not valid') ||
    msg.includes('UNAUTHENTICATED') ||
    msg.includes('ACCESS_TOKEN_TYPE_UNSUPPORTED') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('"code":401') ||
    msg.includes('"code": 401')
  );
}

function extractReadableError(err: any, fallback: string): string {
  const raw = err?.message;
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    const jsonStart = raw.indexOf('{');
    if (jsonStart !== -1) {
      const parsed = JSON.parse(raw.slice(jsonStart));
      if (parsed?.error?.message) return parsed.error.message;
      if (parsed?.message) return parsed.message;
    }
  } catch {
    // ignore JSON parse failure
  }
  return raw;
}

// Wrap raw 16-bit mono PCM audio in a standard 44-byte RIFF/WAV header
function pcmToWavBase64(pcmBase64: string, sampleRate = 24000): string {
  const pcmBuffer = Buffer.from(pcmBase64, 'base64');
  const dataSize = pcmBuffer.length;
  const numChannels = 1;
  const bitDepth = 16;
  const byteRate = (sampleRate * numChannels * bitDepth) / 8;
  const blockAlign = (numChannels * bitDepth) / 8;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0, 'ascii');
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8, 'ascii');
  header.write('fmt ', 12, 'ascii');
  header.writeUInt32LE(16, 16); // Subchunk1Size for PCM
  header.writeUInt16LE(1, 20);  // AudioFormat 1 = PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitDepth, 34);
  header.write('data', 36, 'ascii');
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]).toString('base64');
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isMissingKeyError(err: any): boolean {
  const msg = String(err?.message || err || '');
  return msg.includes('GEMINI_API_KEY is not configured');
}

// Execute with primary and secondary server env keys if configured
async function executeWithEnvKeyFallback<T>(fn: (ai: GoogleGenAI) => Promise<T>): Promise<T> {
  const keys = getConfiguredApiKeys();
  if (keys.length === 0) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please set GEMINI_API_KEY in Vercel Environment Variables or Settings > Secrets.'
    );
  }

  let lastErr: any;
  for (const key of keys) {
    try {
      return await fn(createGeminiClient(key));
    } catch (err: any) {
      lastErr = err;
      if (!isApiKeyAuthError(err)) {
        throw err;
      }
    }
  }
  throw lastErr;
}

// Track models that have temporary capacity issues (circuit breaker)
const degradedModels = new Map<string, number>();

function isModelDegraded(model: string): boolean {
  const until = degradedModels.get(model);
  if (!until) return false;
  if (Date.now() > until) {
    degradedModels.delete(model);
    return false;
  }
  return true;
}

function markModelDegraded(model: string, durationMs = 10 * 60 * 1000) {
  degradedModels.set(model, Date.now() + durationMs);
}

// Single model call with internal timeout
function callModelWithTimeout(
  ai: GoogleGenAI,
  model: string,
  contents: any,
  config: any,
  timeoutMs = PER_MODEL_TIMEOUT_MS
) {
  return new Promise<any>((resolve, reject) => {
    let finished = false;
    const timer = setTimeout(() => {
      if (!finished) {
        finished = true;
        reject(new Error(`Model ${model} timed out after ${timeoutMs}ms`));
      }
    }, timeoutMs);

    ai.models
      .generateContent({
        model,
        contents,
        config,
      })
      .then((res) => {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          resolve(res);
        }
      })
      .catch((err) => {
        if (!finished) {
          finished = true;
          clearTimeout(timer);
          reject(err);
        }
      });
  });
}

let cachedLiveModels: { names: Set<string>; fetchedAt: number } | null = null;

async function getLiveAvailableModels(ai: GoogleGenAI): Promise<Set<string> | null> {
  if (cachedLiveModels && Date.now() - cachedLiveModels.fetchedAt < LIVE_MODELS_CACHE_TTL_MS) {
    return cachedLiveModels.names;
  }

  try {
    const names = new Set<string>();
    const pager = await ai.models.list({ config: { pageSize: 1000 } });
    for (const m of pager.page || []) {
      if (m?.name) {
        names.add(m.name.replace(/^models\//, '').trim());
      }
    }
    if (pager.hasNextPage && pager.hasNextPage()) {
      const nextPage = await pager.nextPage();
      for (const m of nextPage || []) {
        if (m?.name) {
          names.add(m.name.replace(/^models\//, '').trim());
        }
      }
    }
    if (names.size > 0) {
      cachedLiveModels = { names, fetchedAt: Date.now() };
      console.log('[Live Models] Loaded live AI Studio models:', Array.from(names));
      return names;
    }
  } catch (err: any) {
    console.warn('[Live Models] Could not fetch live model list:', err?.message || err);
  }
  return null;
}

// Run models in the configured chain one by one, skipping models missing from live project list
async function generateWithFallback(
  ai: GoogleGenAI,
  requestedChain: unknown,
  params: { contents: any; config?: any },
  routeName = '/api/translate'
): Promise<{ response: any; model: string; durationMs: number }> {
  const candidateChain = resolveModelChain(requestedChain);
  const liveModels = await getLiveAvailableModels(ai);

  const validatedModels: string[] = [];
  for (const modelName of candidateChain) {
    if (liveModels && !liveModels.has(modelName)) {
      console.warn(`[${routeName}] Skipping model "${modelName}" — does not exist in live AI Studio project model list.`);
      continue;
    }
    validatedModels.push(modelName);
  }

  if (validatedModels.length === 0) {
    console.error(`[${routeName}] None of the models in chain exist in live AI Studio model list:`, candidateChain);
    throw new Error(ALL_MODELS_BUSY_MESSAGE);
  }

  for (let i = 0; i < validatedModels.length; i += 1) {
    const model = validatedModels[i];
    const attemptStart = Date.now();
    const startIso = new Date(attemptStart).toISOString();
    console.log(`[${routeName}] Attempting model "${model}" at ${startIso}`);

    try {
      const response = await callModelWithTimeout(
        ai,
        model,
        params.contents,
        params.config,
        PER_MODEL_TIMEOUT_MS
      );
      const durationMs = Date.now() - attemptStart;
      const responseText = typeof response?.text === 'string' ? response.text.trim() : '';

      if (!responseText) {
        console.warn(`[${routeName}] Model "${model}" returned empty text after ${durationMs}ms; moving to next model.`);
        continue;
      }

      console.log(`[${routeName}] Success with model "${model}" in ${durationMs}ms`);
      return { response, model, durationMs };
    } catch (err: any) {
      const durationMs = Date.now() - attemptStart;
      const errStatus = err?.status ?? err?.code ?? err?.statusCode ?? err?.response?.status ?? null;
      console.error(`[${routeName}] Model "${model}" failed after ${durationMs}ms:`, {
        status: errStatus,
        message: err?.message || String(err),
      });
      if (isApiKeyAuthError(err)) {
        throw err;
      }
      const errMsg = err?.message || '';
      if (
        errMsg.includes('503') ||
        errMsg.includes('high demand') ||
        errMsg.includes('UNAVAILABLE') ||
        errMsg.includes('404') ||
        errMsg.includes('429') ||
        errMsg.includes('RESOURCE_EXHAUSTED') ||
        errMsg.includes('timed out')
      ) {
        markModelDegraded(model);
      }
    }
  }

  throw new Error(ALL_MODELS_BUSY_MESSAGE);
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: getConfiguredApiKeys().length > 0,
  });
});

// Translation endpoint (always registered before static/catch-all routes, always returns JSON)
app.post('/api/translate', async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!ensureGeminiApiKey(res)) return;

  try {
    const { text, from, to, modelChain, model } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ status: 'error', error: 'Please enter text to translate.', message: 'Please enter text to translate.' });
      return;
    }

    const sourceLang = typeof from === 'string' && from.trim() ? from.trim() : 'English';
    const targetLang = typeof to === 'string' && to.trim() ? to.trim() : 'Urdu';

    if (sourceLang.toLowerCase() === targetLang.toLowerCase()) {
      res.status(200).json({ status: 'success', translation: text.trim(), translatedText: text.trim(), model: DEFAULT_MODEL });
      return;
    }

    const systemInstruction = `You are a professional, accurate translator.
Translate the text from ${sourceLang} to ${targetLang}.
Rules:
1. Output ONLY the translated text. Do not add explanations, conversational remarks, intro/outro greetings, or surrounding quotes.
2. Maintain the original tone, format, paragraph breaks, and punctuation accurately.`;

    const requestedChain = Array.isArray(modelChain) && modelChain.length > 0
      ? modelChain
      : typeof model === 'string' && model.trim()
        ? [model.trim(), ...DEFAULT_MODEL_CHAIN]
        : [...DEFAULT_MODEL_CHAIN];

    const result = await executeWithEnvKeyFallback((ai) =>
      generateWithFallback(
        ai,
        requestedChain,
        {
          contents: text.trim(),
          config: {
            systemInstruction,
            temperature: 0.0,
          },
        },
        '/api/translate'
      )
    );

    const responseText = result.response?.text ? result.response.text.trim() : '';

    let translation = responseText;
    try {
      const parsed = JSON.parse(responseText);
      if (parsed.translation) {
        translation = parsed.translation;
      }
    } catch {
      // Plain text, use as is
    }

    if (!translation) {
      res.status(503).json({ status: 'error', error: ALL_MODELS_BUSY_MESSAGE, message: ALL_MODELS_BUSY_MESSAGE });
      return;
    }

    res.status(200).json({
      status: 'success',
      translation,
      translatedText: translation,
      model: result.model,
      durationMs: result.durationMs,
    });
  } catch (err: any) {
    const errorStatus = err?.status ?? err?.code ?? err?.statusCode ?? err?.response?.status ?? null;
    console.error('[/api/translate] Failed:', {
      status: errorStatus,
      message: err?.message,
    });
    const isAuth = isApiKeyAuthError(err);
    const isMissing = isMissingKeyError(err);
    const message = isMissing
      ? err.message
      : isAuth
        ? extractReadableError(err, 'Invalid Gemini API key on the server.')
        : ALL_MODELS_BUSY_MESSAGE;
    const httpStatus = isAuth ? 401 : 503;
    res.status(httpStatus).json({ status: 'error', error: message, message });
  }
});

// Audio speech transcription endpoint
app.post('/api/transcribe', async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!ensureGeminiApiKey(res)) return;

  try {
    const { audioBase64, mimeType, lang, modelChain } = req.body;

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ status: 'error', error: 'No audio data provided.', message: 'No audio data provided.' });
      return;
    }

    let cleanBase64 = audioBase64;
    let detectedMime = mimeType || 'audio/webm';

    if (audioBase64.includes(';base64,')) {
      const parts = audioBase64.split(';base64,');
      detectedMime = parts[0].replace('data:', '') || detectedMime;
      cleanBase64 = parts[1];
    }
    detectedMime = detectedMime.split(';')[0].trim() || 'audio/webm';

    const language = typeof lang === 'string' && lang.trim() ? lang.trim() : 'English';

    const promptText = `Listen to this spoken audio carefully.
Transcribe the speech accurately in its original spoken language (${language}).
Rules:
1. Return ONLY the transcribed text.
2. Do not translate. Do not add notes, markdown, or greetings.
3. If no intelligible speech is heard, return an empty string.`;

    const audioPart = {
      inlineData: {
        mimeType: detectedMime,
        data: cleanBase64,
      },
    };

    const textPart = {
      text: promptText,
    };

    const result = await executeWithEnvKeyFallback((ai) =>
      generateWithFallback(
        ai,
        modelChain,
        {
          contents: {
            parts: [audioPart, textPart],
          },
          config: {
            temperature: 0.0,
          },
        },
        '/api/transcribe'
      )
    );

    const transcript = result.response?.text ? result.response.text.trim() : '';
    res.status(200).json({
      status: 'success',
      transcript,
      translatedText: transcript,
      model: result.model,
      durationMs: result.durationMs,
    });
  } catch (err: any) {
    console.error('[/api/transcribe] Failed:', err);
    const isAuth = isApiKeyAuthError(err);
    const isMissing = isMissingKeyError(err);
    const message = isMissing
      ? err.message
      : isAuth
        ? extractReadableError(err, 'Invalid Gemini API key on the server.')
        : ALL_MODELS_BUSY_MESSAGE;
    res.status(isAuth ? 401 : 503).json({ status: 'error', error: message, message });
  }
});

// Text-to-speech endpoint (uses gemini-3.5-flash with WAV normalization)
app.post('/api/tts', async (req, res) => {
  if (!ensureGeminiApiKey(res)) return;

  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ status: 'error', error: 'No text provided for speech playback.', message: 'No text provided for speech playback.' });
      return;
    }

    const cleanText = text.trim();
    const ttsCandidates = [TTS_MODEL];

    const response = await executeWithEnvKeyFallback(async (ai) => {
      const deadline = Date.now() + SERVERLESS_API_TIMEOUT_MS;
      let lastError: any = null;

      for (let i = 0; i < ttsCandidates.length; i += 1) {
        const model = ttsCandidates[i];
        const remainingMs = deadline - Date.now();
        if (remainingMs < 600) break;

        const attemptTimeout = Math.min(PER_MODEL_TIMEOUT_MS, remainingMs);

        try {
          const result = await callModelWithTimeout(
            ai,
            model,
            [
              {
                role: 'user',
                parts: [{ text: cleanText }],
              },
            ],
            {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
            attemptTimeout
          );
          if (result?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
            return result;
          }
        } catch (err: any) {
          lastError = err;
          if (isApiKeyAuthError(err)) {
            throw err;
          }
          markModelDegraded(`tts:${model}`);
        }
      }

      throw lastError || new Error('No audio generated by TTS model.');
    });

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const rawAudio = inlineData?.data;

    if (!rawAudio) {
      res.status(500).json({ status: 'error', error: 'No audio generated by TTS model.', message: 'No audio generated by TTS model.' });
      return;
    }

    const returnedMime = (inlineData?.mimeType || '').toLowerCase();
    const isAlreadyWav = returnedMime.includes('wav') || rawAudio.startsWith('UklGR');
    const audioBase64 = isAlreadyWav
      ? rawAudio
      : pcmToWavBase64(rawAudio, 24000);

    res.json({ status: 'success', audioBase64, mimeType: 'audio/wav' });
  } catch (err: any) {
    console.error('TTS endpoint error:', err);
    const isAuth = isApiKeyAuthError(err);
    const isMissing = isMissingKeyError(err);
    const message = isAuth
      ? 'Invalid Gemini API key on the server. Please check or select a valid GEMINI_API_KEY in Settings > Secrets (or Vercel Environment Variables).'
      : isMissing
        ? err.message
        : extractReadableError(err, 'TTS generation failed');
    res.status(isAuth ? 401 : 500).json({ status: 'error', error: message, message });
  }
});

// Image analysis & OCR endpoint
app.post('/api/analyze-image', async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!ensureGeminiApiKey(res)) return;

  try {
    const { imageBase64, mimeType, from, to, modelChain } = req.body;

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ status: 'error', error: 'No image data provided.', message: 'No image data provided.' });
      return;
    }

    let cleanBase64 = imageBase64;
    let detectedMime = mimeType || 'image/jpeg';

    if (imageBase64.includes(';base64,')) {
      const parts = imageBase64.split(';base64,');
      detectedMime = parts[0].replace('data:', '') || detectedMime;
      cleanBase64 = parts[1];
    }

    const sourceLang = typeof from === 'string' && from.trim() ? from.trim() : 'English';
    const targetLang = typeof to === 'string' && to.trim() ? to.trim() : 'Urdu';

    const promptText = `Inspect this image carefully:
1. Detect and extract all visible text from the image in its original language.
2. Translate that text into ${targetLang}.
3. If no readable text is present in the image, concisely describe the visual content of the image in ${sourceLang}, and translate that description into ${targetLang}.

Return a valid JSON object matching this schema:
{
  "extractedText": "Original extracted text from image (or description if no text)",
  "translatedText": "Translation of the text or description into ${targetLang}"
}`;

    const imagePart = {
      inlineData: {
        mimeType: detectedMime,
        data: cleanBase64,
      },
    };

    const textPart = {
      text: promptText,
    };

    const result = await executeWithEnvKeyFallback((ai) =>
      generateWithFallback(
        ai,
        modelChain,
        {
          contents: {
            parts: [imagePart, textPart],
          },
          config: {
            responseMimeType: 'application/json',
          },
        },
        '/api/analyze-image'
      )
    );

    const responseText = result.response?.text ? result.response.text.trim() : '';

    let extractedText = '';
    let translatedText = '';

    try {
      const parsed = JSON.parse(responseText);
      extractedText = parsed.extractedText || '';
      translatedText = parsed.translatedText || '';
    } catch {
      extractedText = responseText;
      translatedText = responseText;
    }

    res.status(200).json({
      status: 'success',
      extractedText,
      translatedText,
      model: result.model,
      durationMs: result.durationMs,
    });
  } catch (err: any) {
    console.error('[/api/analyze-image] Failed:', err);
    const isAuth = isApiKeyAuthError(err);
    const isMissing = isMissingKeyError(err);
    const message = isMissing
      ? err.message
      : isAuth
        ? extractReadableError(err, 'Invalid Gemini API key on the server.')
        : ALL_MODELS_BUSY_MESSAGE;
    res.status(isAuth ? 401 : 503).json({ status: 'error', error: message, message });
  }
});

// Return JSON 404 for unknown /api/* routes before SPA / Vite fallbacks
app.all('/api/*', (_req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(404).json({
    status: 'error',
    error: 'API endpoint not found.',
    message: 'API endpoint not found.',
  });
});

// Global Express JSON error middleware (catches body-parser / unexpected middleware errors cleanly)
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Express error:', err);
  if (res.headersSent) return;
  const status =
    typeof err?.status === 'number'
      ? err.status
      : typeof err?.statusCode === 'number'
        ? err.statusCode
        : 500;
  const message = extractReadableError(err, 'Internal server error.');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(status).json({
    status: 'error',
    error: message,
    message,
  });
});

// Vite middleware in dev or static serving in prod (never run on Vercel serverless)
async function startServer() {
  if (process.env.VERCEL) {
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    const distIndex = path.join(distDir, 'index.html');
    if (fs.existsSync(distDir) && fs.existsSync(distIndex)) {
      app.use(express.static(distDir));
      app.get('*', (req, res) => {
        if (req.path.startsWith('/api')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.status(404).json({
            status: 'error',
            error: 'API endpoint not found.',
            message: 'API endpoint not found.',
          });
          return;
        }
        res.sendFile(distIndex);
      });
    } else {
      console.warn('Static dist/index.html not found; serving API routes only.');
    }
  } else {
    try {
      const vitePkg = 'vite';
      const { createServer } = await import(vitePkg);
      const vite = await createServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR !== 'true',
        },
        appType: 'spa',
      });
      app.use((req, res, next) => {
        if (req.path.startsWith('/api')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.status(404).json({
            status: 'error',
            error: 'API endpoint not found.',
            message: 'API endpoint not found.',
          });
          return;
        }
        return vite.middlewares(req, res, next);
      });
    } catch (err) {
      console.warn('Vite dev middleware unavailable:', err);
    }
  }

  function listen(p: number) {
    const server = app.listen(p, '0.0.0.0', () => {
      console.log(`Server listening on port ${p}`);
    });
    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.warn(`Port ${p} in use, trying port ${p + 1}…`);
        listen(p + 1);
      } else {
        console.error('Server error:', err);
      }
    });
  }

  listen(PORT);
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;

