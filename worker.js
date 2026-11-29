function pcmToWavBase64(pcmBase64, sampleRate = 24000) {
  const binaryString = atob(pcmBase64);
  const dataSize = binaryString.length;
  const numChannels = 1;
  const bitDepth = 16;
  const byteRate = (sampleRate * numChannels * bitDepth) / 8;
  const blockAlign = (numChannels * bitDepth) / 8;

  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  function writeString(offset, string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  const headerBytes = new Uint8Array(header);
  let headerBinary = '';
  for (let i = 0; i < headerBytes.length; i++) {
    headerBinary += String.fromCharCode(headerBytes[i]);
  }

  return btoa(headerBinary + binaryString);
}

const ALLOWED_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3-flash-preview',
];
const DEFAULT_MODEL = 'gemini-2.5-flash-lite';
const TRANSCRIBE_MODEL = 'gemini-2.5-flash';
const TTS_MODEL = 'gemini-2.5-flash-preview-tts';

const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 60;
const rateLimitMap = new Map();

function isAllowedOrigin(requestOriginHeader, selfOrigin, envAllowedOrigin) {
  if (!requestOriginHeader) return false;
  const normalized = requestOriginHeader.trim().replace(/\/+$/, '');

  const staticAllowed = new Set([
    selfOrigin.replace(/\/+$/, ''),
    'https://language-translation.azizme12345.workers.dev',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]);

  if (envAllowedOrigin) {
    for (const item of envAllowedOrigin.split(',')) {
      const trimmed = item.trim().replace(/\/+$/, '');
      if (trimmed) staticAllowed.add(trimmed);
    }
  }

  if (staticAllowed.has(normalized)) return true;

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

function buildCorsHeaders(request, selfOrigin, env) {
  const originHeader = request.headers.get('Origin');
  const headers = {
    Vary: 'Origin',
  };
  if (originHeader && isAllowedOrigin(originHeader, selfOrigin, env?.ALLOWED_ORIGIN)) {
    headers['Access-Control-Allow-Origin'] = originHeader;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
  }
  return { headers, originHeader };
}

function checkRateLimit(request) {
  const now = Date.now();
  if (rateLimitMap.size > 1000) {
    for (const [k, entry] of rateLimitMap.entries()) {
      if (now > entry.resetAt) {
        rateLimitMap.delete(k);
      }
    }
  }

  const forwarded = request.headers.get('x-forwarded-for');
  const ip =
    request.headers.get('cf-connecting-ip') ||
    (forwarded ? forwarded.split(',')[0].trim() : '') ||
    'unknown';

  const existing = rateLimitMap.get(ip);
  if (!existing || now > existing.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function resolveAllowedModel(requestedModel) {
  if (typeof requestedModel === 'string') {
    const trimmed = requestedModel.trim();
    if (ALLOWED_MODELS.includes(trimmed)) {
      return trimmed;
    }
  }
  return DEFAULT_MODEL;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const origin = url.origin || `https://${url.host}`;

    const { headers: corsHeaders, originHeader } = buildCorsHeaders(request, origin, env);

    if (request.method === 'OPTIONS') {
      if (originHeader && !corsHeaders['Access-Control-Allow-Origin']) {
        return new Response(null, { status: 403, headers: corsHeaders });
      }
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // 1. Robots.txt for Google Search Console, Bing, and Web Crawlers
    if (pathname === '/robots.txt') {
      const robots = `User-agent: *\nAllow: /\nDisallow: /api/\n\nUser-agent: Googlebot\nAllow: /\nDisallow: /api/\n\nUser-agent: Bingbot\nAllow: /\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
      return new Response(robots, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'X-Robots-Tag': 'index, follow',
          ...corsHeaders,
        },
      });
    }

    // 2. Dynamic Sitemap.xml aligned with 7-page SPA routes
    if (pathname === '/sitemap.xml' || pathname === '/sitemap_index.xml' || pathname === '/sitemap') {
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <lastmod>2026-11-29</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${origin}/urdu-to-english</loc>
    <lastmod>2026-11-29</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${origin}/arabic-to-urdu</loc>
    <lastmod>2026-11-29</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${origin}/about</loc>
    <lastmod>2026-11-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${origin}/contact</loc>
    <lastmod>2026-11-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${origin}/privacy-policy</loc>
    <lastmod>2026-11-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${origin}/terms</loc>
    <lastmod>2026-11-29</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
</urlset>`;
      return new Response(sitemap, {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'X-Robots-Tag': 'index, follow',
          ...corsHeaders,
        },
      });
    }

    // 3. Static assets & SPA client routing
    if (env.ASSETS && !pathname.startsWith('/api/')) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404) {
        return assetRes;
      }
      if (request.method === 'GET') {
        return env.ASSETS.fetch(new Request(new URL('/', request.url), request));
      }
    }

    const jsonResponse = (data, status = 200, extraHeaders = {}) => {
      return new Response(JSON.stringify(data), {
        status,
        headers: { 'Content-Type': 'application/json', ...corsHeaders, ...extraHeaders },
      });
    };

    // 4. Rate limit /api/* requests per IP
    if (pathname.startsWith('/api/')) {
      const rl = checkRateLimit(request);
      if (!rl.allowed) {
        return jsonResponse(
          { status: 'error', error: 'Too many requests. Please wait a moment and try again.' },
          429,
          { 'Retry-After': String(rl.retryAfterSec) }
        );
      }
    }

    const rawApiKey = (env.GEMINI_API_KEY || env.API_KEY || '').trim().replace(/^["']|["']$/g, '');
    const hasValidApiKey = Boolean(
      rawApiKey && rawApiKey !== 'MY_GEMINI_API_KEY' && rawApiKey !== 'YOUR_GEMINI_API_KEY'
    );

    if (pathname === '/api/health') {
      return jsonResponse({ status: 'ok', hasApiKey: hasValidApiKey });
    }

    if (!hasValidApiKey) {
      return jsonResponse({ status: 'error', error: 'GEMINI_API_KEY is missing in Cloudflare variables' }, 401);
    }

    const apiKey = rawApiKey;

    async function callGemini(contents, generationConfig = {}, preferredModel = DEFAULT_MODEL) {
      const modelCandidates = Array.from(
        new Set([preferredModel, ...ALLOWED_MODELS].filter(Boolean))
      );

      let lastErrMsg = 'Gemini API call failed';
      for (const model of modelCandidates) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
              },
              body: JSON.stringify({ contents, generationConfig }),
              signal: AbortSignal.timeout(15000),
            }
          );

          const data = await res.json();
          if (res.ok && data.candidates?.[0]?.content?.parts?.[0]) {
            return data;
          }
          if (data.error?.message) {
            lastErrMsg = data.error.message;
          }
        } catch (e) {
          lastErrMsg = e?.message || lastErrMsg;
        }
      }
      throw new Error(lastErrMsg);
    }

    try {
      let bodyData = {};
      try {
        bodyData = await request.json();
      } catch {
        bodyData = {};
      }

      if (pathname === '/api/translate' && request.method === 'POST') {
        const { text, from, to, model } = bodyData;
        if (!text || typeof text !== 'string' || !text.trim()) {
          return jsonResponse({ status: 'error', error: 'No text provided' }, 400);
        }
        const sourceLang = from || 'English';
        const targetLang = to || 'Urdu';

        if (sourceLang.toLowerCase() === targetLang.toLowerCase()) {
          return jsonResponse({ status: 'success', translation: text.trim(), translatedText: text.trim() });
        }

        const selectedModel = resolveAllowedModel(model);

        const prompt = `Translate the following text faithfully from ${sourceLang} to ${targetLang}.
CRITICAL ACCURACY RULES:
1. Translate names, proper nouns, and person identities with 100% exact phonetic accuracy. DO NOT alter, replace, or guess any person's name.
2. Output ONLY the translated text, with no explanations, notes, or extra characters.
3. Preserve original capitalization and punctuation where appropriate.

Text:
${text.trim()}`;

        const data = await callGemini([{ parts: [{ text: prompt }] }], { temperature: 0.0 }, selectedModel);
        const translation = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';

        return jsonResponse({ status: 'success', translation, translatedText: translation });
      }

      if (pathname === '/api/transcribe' && request.method === 'POST') {
        const { audioBase64, mimeType, lang } = bodyData;
        if (!audioBase64 || typeof audioBase64 !== 'string') {
          return jsonResponse({ status: 'error', error: 'No audio provided' }, 400);
        }
        const cleanBase64 = audioBase64.includes(';base64,') ? audioBase64.split(';base64,')[1] : audioBase64;
        const language = lang || 'English';

        const data = await callGemini(
          [
            {
              parts: [
                { inlineData: { mimeType: mimeType || 'audio/webm', data: cleanBase64 } },
                { text: `Transcribe this audio in ${language}. Return ONLY the transcribed text accurately.` },
              ],
            },
          ],
          { temperature: 0.0 },
          TRANSCRIBE_MODEL
        );

        const transcript = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
        return jsonResponse({ status: 'success', transcript, translatedText: transcript });
      }

      if (pathname === '/api/analyze-image' && request.method === 'POST') {
        const { imageBase64, mimeType, to, model } = bodyData;
        if (!imageBase64 || typeof imageBase64 !== 'string') {
          return jsonResponse({ status: 'error', error: 'No image provided' }, 400);
        }
        const cleanBase64 = imageBase64.includes(';base64,') ? imageBase64.split(';base64,')[1] : imageBase64;
        const targetLang = to || 'Urdu';
        const selectedModel = resolveAllowedModel(model);

        const data = await callGemini(
          [
            {
              parts: [
                { inlineData: { mimeType: mimeType || 'image/jpeg', data: cleanBase64 } },
                {
                  text: `Extract text from this image and translate into ${targetLang}. Return JSON: {"extractedText": "...", "translatedText": "..."}`,
                },
              ],
            },
          ],
          { responseMimeType: 'application/json' },
          selectedModel
        );

        const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        let parsed = {};
        try {
          parsed = JSON.parse(jsonText);
        } catch {
          parsed = { extractedText: jsonText, translatedText: jsonText };
        }

        return jsonResponse({
          status: 'success',
          extractedText: parsed.extractedText || '',
          translatedText: parsed.translatedText || '',
        });
      }

      if (pathname === '/api/tts' && request.method === 'POST') {
        const { text } = bodyData;
        if (!text || typeof text !== 'string' || !text.trim()) {
          return jsonResponse({ status: 'error', error: 'No text provided' }, 400);
        }

        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
              },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: text.trim() }] }],
                generationConfig: {
                  responseModalities: ['AUDIO'],
                  speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
                },
              }),
              signal: AbortSignal.timeout(15000),
            }
          );

          if (res.ok) {
            const resData = await res.json();
            const inlineData = resData.candidates?.[0]?.content?.parts?.[0]?.inlineData;
            const pcmAudio = inlineData?.data;
            if (pcmAudio) {
              const returnedMime = (inlineData?.mimeType || '').toLowerCase();
              const wavAudio = returnedMime.includes('wav')
                ? pcmAudio
                : pcmToWavBase64(pcmAudio, 24000);
              return jsonResponse({ status: 'success', audioBase64: wavAudio, mimeType: 'audio/wav' });
            }
          }
        } catch {
          // fallback
        }

        return jsonResponse({ status: 'fallback', message: 'Use browser speech' });
      }
    } catch (err) {
      return jsonResponse({ status: 'error', error: err?.message || 'Processing failed' }, 500);
    }

    return jsonResponse({ status: 'error', error: `Route ${pathname} not found` }, 404);
  },
};
