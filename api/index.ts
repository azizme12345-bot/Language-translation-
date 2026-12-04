import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();

const FALLBACK_TEXT_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-4-hydrogen',
  'gemini-3.1-flash',
  'gemini-3-flash-preview',
] as const;

const TRANSCRIBE_PREFERRED_MODEL = 'gemini-3.5-transcribe';

const TTS_CANDIDATE_MODELS = [
  'gemini-3.8-flash-lite-tts',
  'gemini-3.8-flash-tts',
] as const;

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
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

// Normalize Vercel /api/index?__api_path=... rewrites into /api/...
app.use((req, _res, next) => {
  const rawUrl = req.url || '/';
  const [pathname, search = ''] = rawUrl.split('?');
  const normalizedPath = pathname.replace(/\/+$/, '');

  if (normalizedPath === '/api/index' || normalizedPath === '/api/index.ts') {
    const params = new URLSearchParams(search);
    const apiPath = (params.get('__api_path') || '').replace(/^\/+/, '');
    params.delete('__api_path');
    const remainingQuery = params.toString();
    req.url = `/api/${apiPath}${remainingQuery ? `?${remainingQuery}` : ''}`;
  }
  next();
});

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
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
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

function getGeminiApiKey(): string {
  const key = normalizeSecretKey(process.env.GEMINI_API_KEY);
  return isPlaceholderKey(key) ? '' : key;
}

function ensureGeminiApiKey(res: express.Response): string | null {
  const key = getGeminiApiKey();
  if (!key) {
    console.error('GEMINI_API_KEY is missing in environment variables');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(500).json({
      status: 'error',
      error: 'GEMINI_API_KEY is missing in environment variables',
      message: 'GEMINI_API_KEY is missing in environment variables',
    });
    return null;
  }
  return key;
}

function buildCandidateModelChain(requestedChain: unknown, extraFirstModels: string[] = []): string[] {
  const cleaned: string[] = [];
  const addModel = (m: unknown) => {
    if (typeof m === 'string') {
      const trimmed = m.replace(/^models\//, '').trim();
      if (trimmed && !cleaned.includes(trimmed)) {
        cleaned.push(trimmed);
      }
    }
  };

  for (const m of extraFirstModels) {
    addModel(m);
  }
  if (Array.isArray(requestedChain)) {
    for (const m of requestedChain) {
      addModel(m);
    }
  }
  for (const m of FALLBACK_TEXT_MODELS) {
    addModel(m);
  }
  return cleaned;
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
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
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

function createGeminiTtsClient(apiKey: string): GoogleGenAI {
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
      return names;
    }
  } catch (err: any) {
    console.warn('[Live Models] Could not fetch live model list:', err?.message || err);
  }
  return null;
}

async function generateWithFallback(
  ai: GoogleGenAI,
  requestedChain: unknown,
  params: { contents: any; config?: any },
  routeName = '/api/translate',
  extraFirstModels: string[] = []
): Promise<{ response: any; model: string; durationMs: number }> {
  const candidateChain = buildCandidateModelChain(requestedChain, extraFirstModels);
  const liveModels = await getLiveAvailableModels(ai);

  const validatedModels: string[] = [];
  for (const modelName of candidateChain) {
    if (liveModels && !liveModels.has(modelName)) {
      console.warn(`[${routeName}] Skipping model "${modelName}" — not found in live project model list.`);
      continue;
    }
    validatedModels.push(modelName);
  }

  const modelsToTry = validatedModels.length > 0 ? validatedModels : candidateChain;

  for (const model of modelsToTry) {
    const attemptStart = Date.now();
    try {
      let modelConfig = params.config;
      if (modelConfig && model.startsWith('gemini-4-') && 'temperature' in modelConfig) {
        const { temperature: _omitTemp, ...restConfig } = modelConfig;
        modelConfig = restConfig;
      }

      const response = await callModelWithTimeout(
        ai,
        model,
        params.contents,
        modelConfig,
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
      console.error(`[${routeName}] Model "${model}" failed after ${durationMs}ms:`, err?.message || err);
      if (isApiKeyAuthError(err)) {
        throw err;
      }
    }
  }

  throw new Error(ALL_MODELS_BUSY_MESSAGE);
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(200).json({
    status: 'ok',
    hasApiKey: Boolean(getGeminiApiKey()),
  });
});

// Translation endpoint
app.post('/api/translate', async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const apiKey = ensureGeminiApiKey(res);
  if (!apiKey) return;

  try {
    const { text, from, to, modelChain, model } = req.body || {};
    const rawSource = typeof from === 'string' && from.trim() ? from : req.body?.sourceLang;
    const rawTarget = typeof to === 'string' && to.trim() ? to : req.body?.targetLang;

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({
        status: 'error',
        error: 'Please enter text to translate.',
        message: 'Please enter text to translate.',
      });
      return;
    }

    const sourceLang = typeof rawSource === 'string' && rawSource.trim() ? rawSource.trim() : 'English';
    const targetLang = typeof rawTarget === 'string' && rawTarget.trim() ? rawTarget.trim() : 'Urdu';

    if (sourceLang.toLowerCase() === targetLang.toLowerCase()) {
      res.status(200).json({
        status: 'success',
        translation: text.trim(),
        translatedText: text.trim(),
        model: DEFAULT_MODEL,
      });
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
        ? [model.trim()]
        : [];

    const ai = createGeminiClient(apiKey);
    const result = await generateWithFallback(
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
      res.status(503).json({
        status: 'error',
        error: ALL_MODELS_BUSY_MESSAGE,
        message: ALL_MODELS_BUSY_MESSAGE,
      });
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
    console.error('[/api/translate] Failed:', err?.message || err);
    const isAuth = isApiKeyAuthError(err);
    const message = isAuth
      ? extractReadableError(err, 'Invalid Gemini API key on the server.')
      : ALL_MODELS_BUSY_MESSAGE;
    res.status(isAuth ? 401 : 503).json({ status: 'error', error: message, message });
  }
});

// Audio speech transcription endpoint
app.post('/api/transcribe', async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const apiKey = ensureGeminiApiKey(res);
  if (!apiKey) return;

  try {
    const { audioBase64, mimeType, lang, modelChain } = req.body || {};

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({
        status: 'error',
        error: 'No audio data provided.',
        message: 'No audio data provided.',
      });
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

    const ai = createGeminiClient(apiKey);
    const result = await generateWithFallback(
      ai,
      modelChain,
      {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: detectedMime,
                data: cleanBase64,
              },
            },
            {
              text: promptText,
            },
          ],
        },
        config: {
          temperature: 0.0,
        },
      },
      '/api/transcribe',
      [TRANSCRIBE_PREFERRED_MODEL]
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
    console.error('[/api/transcribe] Failed:', err?.message || err);
    const isAuth = isApiKeyAuthError(err);
    const message = isAuth
      ? extractReadableError(err, 'Invalid Gemini API key on the server.')
      : ALL_MODELS_BUSY_MESSAGE;
    res.status(isAuth ? 401 : 503).json({ status: 'error', error: message, message });
  }
});

// Text-to-speech endpoint
app.post('/api/tts', async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const apiKey = ensureGeminiApiKey(res);
  if (!apiKey) return;

  try {
    const { text } = req.body || {};

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({
        status: 'error',
        error: 'No text provided for speech playback.',
        message: 'No text provided for speech playback.',
      });
      return;
    }

    const cleanText = text.trim();
    const ttsAi = createGeminiTtsClient(apiKey);
    const liveModels = await getLiveAvailableModels(ttsAi);

    const filteredTts = TTS_CANDIDATE_MODELS.filter((m) => !liveModels || liveModels.has(m));
    const ttsCandidates = filteredTts.length > 0 ? filteredTts : [...TTS_CANDIDATE_MODELS];

    let response: any = null;
    let lastError: any = null;

    for (const model of ttsCandidates) {
      const attemptStart = Date.now();
      try {
        const result = await callModelWithTimeout(
          ttsAi,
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
          PER_MODEL_TIMEOUT_MS
        );
        if (result?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
          console.log(`[/api/tts] Success with model "${model}" in ${Date.now() - attemptStart}ms`);
          response = result;
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.error(`[/api/tts] Model "${model}" failed after ${Date.now() - attemptStart}ms:`, err?.message || err);
        if (isApiKeyAuthError(err)) {
          throw err;
        }
      }
    }

    const inlineData = response?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const rawAudio = inlineData?.data;

    if (!rawAudio) {
      const msg = extractReadableError(lastError, 'No audio generated by TTS model.');
      res.status(503).json({ status: 'error', error: msg, message: msg });
      return;
    }

    const returnedMime = (inlineData?.mimeType || '').toLowerCase();
    const isAlreadyWav = returnedMime.includes('wav') || rawAudio.startsWith('UklGR');
    const audioBase64 = isAlreadyWav ? rawAudio : pcmToWavBase64(rawAudio, 24000);

    res.status(200).json({ status: 'success', audioBase64, mimeType: 'audio/wav' });
  } catch (err: any) {
    console.error('[/api/tts] Failed:', err?.message || err);
    const isAuth = isApiKeyAuthError(err);
    const message = isAuth
      ? extractReadableError(err, 'Invalid Gemini API key on the server.')
      : extractReadableError(err, 'TTS generation failed');
    res.status(isAuth ? 401 : 503).json({ status: 'error', error: message, message });
  }
});

// Image analysis & OCR endpoint
app.post('/api/analyze-image', async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const apiKey = ensureGeminiApiKey(res);
  if (!apiKey) return;

  try {
    const { imageBase64, mimeType, from, to, modelChain } = req.body || {};

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({
        status: 'error',
        error: 'No image data provided.',
        message: 'No image data provided.',
      });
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

    const ai = createGeminiClient(apiKey);
    const result = await generateWithFallback(
      ai,
      modelChain,
      {
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: detectedMime,
                data: cleanBase64,
              },
            },
            {
              text: promptText,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
        },
      },
      '/api/analyze-image'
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
    console.error('[/api/analyze-image] Failed:', err?.message || err);
    const isAuth = isApiKeyAuthError(err);
    const message = isAuth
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

// Global Express JSON error middleware (always returns JSON, never HTML)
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

export { app };
export default app;
