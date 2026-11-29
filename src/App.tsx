/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeftRight,
  Camera,
  ChevronDown,
  ClipboardPaste,
  Copy,
  FileText,
  Image as ImageIcon,
  Languages,
  Mail,
  Menu,
  Mic,
  Moon,
  ScanText,
  Share2,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import {
  INFO_PAGE_CONTENT,
  PageContentData,
  TOOL_PAGE_CONTENT,
} from './pageContent';

const LANGUAGE_SPEECH_MAP: Record<string, string> = {
  English: 'en-US',
  Urdu: 'ur-PK',
  Hindi: 'hi-IN',
  Punjabi: 'pa-IN',
  Arabic: 'ar-SA',
  French: 'fr-FR',
  Spanish: 'es-ES',
};

const POPULAR_LANGUAGES = [
  { name: 'English', code: 'EN' },
  { name: 'Urdu', code: 'UR' },
  { name: 'Hindi', code: 'HI' },
  { name: 'Punjabi', code: 'PA' },
  { name: 'Arabic', code: 'AR' },
  { name: 'French', code: 'FR' },
  { name: 'Spanish', code: 'ES' },
];

const MODEL_OPTIONS = [
  { label: 'Gemini Flash Lite — fast', id: 'gemini-2.5-flash-lite' },
  { label: 'Gemini Flash — balanced', id: 'gemini-2.5-flash' },
  { label: 'Gemini 3 Flash — advanced', id: 'gemini-3-flash-preview' },
];

const RTL_LANGUAGES = new Set(['Urdu', 'Arabic']);

function getTextDirection(lang: string): 'rtl' | 'ltr' {
  return RTL_LANGUAGES.has(lang) ? 'rtl' : 'ltr';
}

function normalizeRoute(pathname: string): string {
  const clean = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (clean === '/about.html') return '/about';
  if (clean === '/contact.html') return '/contact';
  if (clean === '/privacy.html' || clean === '/privacy') return '/privacy-policy';
  if (clean === '/terms.html') return '/terms';
  return clean;
}

const DEFAULT_RESULT_PLACEHOLDER = 'Translation will appear here…';

const UI_COPY: Record<string, {
  home: string;
  about: string;
  contact: string;
  privacy: string;
  terms: string;
  workspaceTitle: string;
  sourcePlaceholder: string;
  resultPlaceholder: string;
  mic: string;
  listening: string;
  camera: string;
  image: string;
  file: string;
  paste: string;
  clear: string;
  translateBtn: string;
  translatingBtn: string;
  translationHeading: string;
  quickToolsTitle: string;
  toolVoiceTitle: string;
  toolVoiceDesc: string;
  toolImageTitle: string;
  toolImageDesc: string;
  toolOcrTitle: string;
  toolOcrDesc: string;
  toolTypingTitle: string;
  toolTypingDesc: string;
  popularLangsTitle: string;
  demoHeading: string;
  demoSubheading: string;
  settings: string;
  appLanguageLabel: string;
  installPwaLabel: string;
  installAppBtn: string;
  modelLabel: string;
}> = {
  English: {
    home: 'Home',
    about: 'About Us',
    contact: 'Contact Us',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    workspaceTitle: 'Online Language Translator',
    sourcePlaceholder: 'Type or paste text here…',
    resultPlaceholder: DEFAULT_RESULT_PLACEHOLDER,
    mic: 'Mic',
    listening: 'Listening…',
    camera: 'Camera',
    image: 'Image',
    file: 'File',
    paste: 'Paste',
    clear: 'Clear',
    translateBtn: 'Translate / Analyze',
    translatingBtn: 'Translating…',
    translationHeading: 'Translation',
    quickToolsTitle: 'Quick Tools',
    toolVoiceTitle: 'Voice Translation',
    toolVoiceDesc: 'Speak into mic to transcribe',
    toolImageTitle: 'Image Translation',
    toolImageDesc: 'Upload a photo to translate',
    toolOcrTitle: 'Image to Text (OCR)',
    toolOcrDesc: 'Extract words from camera',
    toolTypingTitle: 'Urdu ⇄ English Typing',
    toolTypingDesc: 'Switch RTL & LTR workspace',
    popularLangsTitle: 'Popular Languages',
    demoHeading: 'Translate naturally',
    demoSubheading: 'Designed for clear communication across text, speech, camera, and files.',
    settings: 'Settings',
    appLanguageLabel: 'App language',
    installPwaLabel: 'Install App (PWA)',
    installAppBtn: 'Install App',
    modelLabel: 'Translation Model',
  },
  Urdu: {
    home: 'ہوم',
    about: 'ہمارے بارے میں',
    contact: 'رابطہ کریں',
    privacy: 'پرائیویسی پالیسی',
    terms: 'شرائط و ضوابط',
    workspaceTitle: 'آن لائن لینگویج ٹرانسلیٹر',
    sourcePlaceholder: 'یہاں متن لکھیں یا پیسٹ کریں…',
    resultPlaceholder: 'ترجمہ یہاں ظاہر ہوگا…',
    mic: 'مائیک',
    listening: 'سن رہا ہے…',
    camera: 'کیمرہ',
    image: 'تصویر',
    file: 'فائل',
    paste: 'پیسٹ',
    clear: 'صاف کریں',
    translateBtn: 'ترجمہ / تجزیہ کریں',
    translatingBtn: 'ترجمہ ہو رہا ہے…',
    translationHeading: 'ترجمہ',
    quickToolsTitle: 'فوری ٹولز',
    toolVoiceTitle: 'وائس ترجمہ',
    toolVoiceDesc: 'مائیک پر بول کر لکھیں',
    toolImageTitle: 'تصویر ترجمہ',
    toolImageDesc: 'تصویر اپ لوڈ کر کے ترجمہ کریں',
    toolOcrTitle: 'تصویر سے متن (OCR)',
    toolOcrDesc: 'کیمرہ یا تصویر سے الفاظ نکالیں',
    toolTypingTitle: 'اردو ⇄ انگریزی ٹائپنگ',
    toolTypingDesc: 'فوری اردو اور انگریزی موڈ',
    popularLangsTitle: 'مقبول زبانیں',
    demoHeading: 'قدرتی انداز میں ترجمہ کریں',
    demoSubheading: 'متن، آواز، کیمرہ اور فائلز کے ساتھ واضح ابلاغ کے لیے تیار کردہ۔',
    settings: 'ترتیبات',
    appLanguageLabel: 'ایپ کی زبان',
    installPwaLabel: 'ایپ انسٹال کریں (PWA)',
    installAppBtn: 'ایپ انسٹال کریں',
    modelLabel: 'ترجمہ ماڈل',
  },
  Hindi: {
    home: 'होम',
    about: 'हमारे बारे में',
    contact: 'संपर्क करें',
    privacy: 'गोपनीयता नीति',
    terms: 'सेवा की शर्तें',
    workspaceTitle: 'ऑनलाइन भाषा अनुवादक',
    sourcePlaceholder: 'यहाँ टेक्स्ट लिखें या पेस्ट करें…',
    resultPlaceholder: 'अनुवाद यहाँ दिखाई देगा…',
    mic: 'माइक',
    listening: 'सुन रहा है…',
    camera: 'कैमरा',
    image: 'छवि',
    file: 'फ़ाइल',
    paste: 'पेस्ट',
    clear: 'साफ़ करें',
    translateBtn: 'अनुवाद / विश्लेषण करें',
    translatingBtn: 'अनुवाद हो रहा है…',
    translationHeading: 'अनुवाद',
    quickToolsTitle: 'त्वरित टूल्स',
    toolVoiceTitle: 'वॉइस अनुवाद',
    toolVoiceDesc: 'माइक पर बोलकर लिखें',
    toolImageTitle: 'छवि अनुवाद',
    toolImageDesc: 'फोटो अपलोड कर अनुवाद करें',
    toolOcrTitle: 'छवि से टेक्स्ट (OCR)',
    toolOcrDesc: 'कैमरा या छवि से शब्द निकालें',
    toolTypingTitle: 'उर्दू ⇄ अंग्रेज़ी टाइपिंग',
    toolTypingDesc: 'त्वरित RTL और LTR मोड',
    popularLangsTitle: 'लोकप्रिय भाषाएँ',
    demoHeading: 'स्वाभाविक रूप से अनुवाद करें',
    demoSubheading: 'टेक्स्ट, आवाज़, कैमरा और फ़ाइलों के ज़रिए स्पष्ट संवाद के लिए बनाया गया।',
    settings: 'सेटिंग्स',
    appLanguageLabel: 'ऐप की भाषा',
    installPwaLabel: 'ऐप इंस्टॉल करें (PWA)',
    installAppBtn: 'ऐप इंस्टॉल करें',
    modelLabel: 'अनुवाद मॉडल',
  },
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

async function parseSafeJson(res: Response): Promise<any> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    await res.text().catch(() => '');
    if (res.status === 404) {
      throw new Error('API server endpoint not reached (404). Please check server deployment.');
    }
    throw new Error(
      `API server endpoint returned an unexpected response (${res.status}). Please check server deployment.`
    );
  }

  try {
    return await res.json();
  } catch {
    throw new Error(
      `API server returned invalid JSON (${res.status}). Please check server deployment.`
    );
  }
}

export default function App() {
  const [fromLang, setFromLang] = useState('English');
  const [toLang, setToLang] = useState('Urdu');
  const [sourceText, setSourceText] = useState('');
  const [resultText, setResultText] = useState('');
  const [statusText, setStatusText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [appLanguage, setAppLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem('app_language');
      return saved && UI_COPY[saved] ? saved : 'English';
    } catch {
      return 'English';
    }
  });
  const [selectedModelIndex, setSelectedModelIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [contactTopic, setContactTopic] = useState('Bug Report');
  const [contactDevice, setContactDevice] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactNotice, setContactNotice] = useState('');

  const sourceTextareaRef = useRef<HTMLTextAreaElement>(null);
  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const anyFileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const hasLiveSpeechRef = useRef<boolean>(false);
  const deferredPromptRef = useRef<any>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const isGeneratingTtsRef = useRef<boolean>(false);
  const isTranslatingRef = useRef<boolean>(false);
  const [currentRoute, setCurrentRoute] = useState(() => normalizeRoute(window.location.pathname));

  const navigate = (path: string) => {
    const normalized = normalizeRoute(path);
    window.history.pushState({}, '', normalized);
    setCurrentRoute(normalized);
    setOpenFaqIndex(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Initialize theme and PWA install prompt handler
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'dark') {
        document.body.classList.add('dark');
        setIsDarkMode(true);
      }
    } catch {
      // ignore
    }

    // Register service worker if available
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.debug('ServiceWorker registration error:', err);
      });
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e;
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Persist app language and set HTML lang attribute
  useEffect(() => {
    const lower = appLanguage.toLowerCase();
    const langCode = lower.startsWith('ur') ? 'ur' : lower.startsWith('hi') ? 'hi' : 'en';
    document.documentElement.lang = langCode;
    try {
      localStorage.setItem('app_language', appLanguage);
    } catch {
      // ignore
    }
  }, [appLanguage]);

  // Initialize language direction and update SEO title/description based on URL route
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(normalizeRoute(window.location.pathname));
      setOpenFaqIndex(null);
    };
    window.addEventListener('popstate', handlePopState);

    const path = currentRoute;
    const descEl = document.querySelector('meta[name="description"]');
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    const ogDescEl = document.querySelector('meta[property="og:description"]');

    let pageMeta: PageContentData = TOOL_PAGE_CONTENT['/'];

    if (path === '/urdu-to-english' || path.includes('urdu-to-english')) {
      setFromLang('Urdu');
      setToLang('English');
      pageMeta = TOOL_PAGE_CONTENT['/urdu-to-english'];
    } else if (path === '/arabic-to-urdu' || path.includes('arabic-to-urdu')) {
      setFromLang('Arabic');
      setToLang('Urdu');
      pageMeta = TOOL_PAGE_CONTENT['/arabic-to-urdu'];
    } else if (path === '/english-to-urdu' || path.includes('english-to-urdu')) {
      setFromLang('English');
      setToLang('Urdu');
      pageMeta = TOOL_PAGE_CONTENT['/'];
    } else if (path === '/about' || path === '/contact' || path === '/privacy-policy' || path === '/terms') {
      pageMeta = INFO_PAGE_CONTENT[path];
    } else {
      setFromLang('English');
      setToLang('Urdu');
      pageMeta = TOOL_PAGE_CONTENT['/'];
    }

    document.title = pageMeta.metaTitle;
    if (descEl) descEl.setAttribute('content', pageMeta.metaDescription);
    if (ogTitleEl) ogTitleEl.setAttribute('content', pageMeta.metaTitle);
    if (ogDescEl) ogDescEl.setAttribute('content', pageMeta.metaDescription);

    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentRoute]);

  const toggleTheme = () => {
    const isDark = document.body.classList.toggle('dark');
    setIsDarkMode(isDark);
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  const handleSwap = () => {
    const prevFrom = fromLang;
    const prevTo = toLang;
    setFromLang(prevTo);
    setToLang(prevFrom);

    if (resultText && resultText !== DEFAULT_RESULT_PLACEHOLDER) {
      setSourceText(resultText);
      setResultText(sourceText || '');
    }
  };

  const stopAudioPlayback = () => {
    isGeneratingTtsRef.current = false;
    if (ttsAbortRef.current) {
      try {
        ttsAbortRef.current.abort();
      } catch {
        // ignore
      }
      ttsAbortRef.current = null;
    }
    if (currentAudioRef.current) {
      try {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      } catch {
        // ignore
      }
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setIsPlayingAudio(false);
  };

  const handleClear = () => {
    stopAudioPlayback();
    setSourceText('');
    setResultText('');
    setStatusText('');
  };

  const handlePaste = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          setSourceText(text);
          setStatusText('Pasted from clipboard.');
        } else {
          setStatusText('Clipboard is empty.');
        }
      } else {
        setStatusText('Long-press the text box and choose Paste.');
      }
    } catch {
      setStatusText('Long-press the text box and choose Paste.');
    }
  };

  const stopMicCapture = () => {
    setIsListening(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
  };

  const handleMic = async () => {
    // If currently listening, stop it cleanly
    if (isListening) {
      setStatusText('Processing your speech…');
      stopMicCapture();
      return;
    }

    // Stop any active audio playback so Mic and Listen never overlap
    stopAudioPlayback();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatusText('Microphone access is not supported in this browser.');
      return;
    }

    try {
      setStatusText('Requesting microphone permission…');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;

      let mimeType = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm')) mimeType = 'audio/webm';
        else if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
        else if (MediaRecorder.isTypeSupported('audio/ogg')) mimeType = 'audio/ogg';
        else mimeType = '';
      }

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      hasLiveSpeechRef.current = false;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        setIsListening(false);
        if (audioStreamRef.current) {
          audioStreamRef.current.getTracks().forEach((t) => t.stop());
          audioStreamRef.current = null;
        }

        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];

        // If SpeechRecognition already captured the speech, we don't need duplicate transcription
        if (hasLiveSpeechRef.current) {
          return;
        }

        if (!chunks || chunks.length === 0) {
          setStatusText('No audio detected. Please click Mic and speak clearly.');
          return;
        }

        const audioBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (audioBlob.size < 800) {
          setStatusText('Recording was too brief. Please click Mic and speak again.');
          return;
        }

        setStatusText('Transcribing audio with Gemini AI…');
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const base64Audio = reader.result as string;
            const res = await fetch(apiUrl('/api/transcribe'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                audioBase64: base64Audio,
                mimeType: recorder.mimeType || 'audio/webm',
                lang: fromLang,
              }),
            });

            const data = await parseSafeJson(res);
            if (!res.ok) {
              throw new Error(data.error || data.message || `Server error ${res.status}`);
            }
            const recognized = data.transcript || data.translatedText || '';
            if (recognized && recognized.trim()) {
              setSourceText((prev) => (prev ? prev + ' ' + recognized.trim() : recognized.trim()));
              setStatusText(`Recognized: "${recognized.trim()}"`);
            } else {
              setStatusText('No clear speech detected. Please speak into your microphone.');
            }
          } catch (err: any) {
            console.error('Audio transcription error:', err);
            setStatusText('Audio transcription error: ' + (err?.message || 'Failed'));
          }
        };
        reader.onerror = () => {
          setStatusText('Error reading recorded audio.');
        };
        reader.readAsDataURL(audioBlob);
      };

      recorder.start(250);
      setIsListening(true);
      setStatusText(`Listening in ${fromLang}… Speak now. Click "Mic" again when finished.`);

      // Also attempt live SpeechRecognition if available, but do not let its errors interrupt MediaRecorder
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognitionRef.current = recognition;
          recognition.lang = LANGUAGE_SPEECH_MAP[fromLang] || 'en-US';
          recognition.continuous = false;
          recognition.interimResults = false;

          recognition.onresult = (event: any) => {
            const transcript = event.results?.[0]?.[0]?.transcript;
            if (transcript && transcript.trim()) {
              hasLiveSpeechRef.current = true;
              setSourceText((prev) => (prev ? prev + ' ' + transcript.trim() : transcript.trim()));
              setStatusText(`Captured: "${transcript.trim()}"`);
              setIsListening(false);
              if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
              }
            }
          };

          recognition.onerror = () => {
            // Silently allow MediaRecorder + Gemini to handle transcription
            console.debug('Browser speech recognition unavailable in iframe, using Gemini audio recorder.');
          };

          recognition.start();
        } catch {
          // MediaRecorder is already recording
        }
      }
    } catch (err: any) {
      setIsListening(false);
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
      }
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setStatusText('Microphone permission denied. Please click the lock or camera icon in your browser address bar to allow Microphone.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setStatusText('No microphone device found on this system.');
      } else {
        setStatusText('Microphone error: ' + (err?.message || 'Check microphone settings.'));
      }
    }
  };



  const handleTranslate = async () => {
    if (isTranslatingRef.current) return;

    if (!sourceText || !sourceText.trim()) {
      setStatusText('Please enter text to translate or upload an image.');
      return;
    }

    isTranslatingRef.current = true;
    setIsTranslating(true);
    setStatusText(`Translating from ${fromLang} to ${toLang}…`);

    try {
      const selectedModel = MODEL_OPTIONS[selectedModelIndex]?.id || 'gemini-2.5-flash-lite';
      const res = await fetch(apiUrl('/api/translate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sourceText,
          from: fromLang,
          to: toLang,
          model: selectedModel,
        }),
      });

      const data = await parseSafeJson(res);
      if (!res.ok) {
        throw new Error(data.error || data.message || 'Translation failed.');
      }

      const translation = data.translation || data.translatedText || '';
      setResultText(translation);
      setStatusText('Translation complete.');
    } catch (err: any) {
      console.error('Translate error:', err);
      setStatusText(err.message || 'Translation error occurred.');
    } finally {
      isTranslatingRef.current = false;
      setIsTranslating(false);
    }
  };

  const handleProcessImage = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setStatusText('Selected file is not an image.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setStatusText('Image file is too large. Please select an image under 15MB.');
      return;
    }

    setStatusText(`Reading image: ${file.name}…`);
    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        setStatusText('Analyzing image and translating text with Gemini Vision…');
        setIsTranslating(true);

        const selectedModel = MODEL_OPTIONS[selectedModelIndex]?.id || 'gemini-2.5-flash-lite';
        const res = await fetch(apiUrl('/api/analyze-image'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64Data,
            mimeType: file.type,
            from: fromLang,
            to: toLang,
            model: selectedModel,
          }),
        });

        const data = await parseSafeJson(res);
        if (!res.ok) {
          throw new Error(data.error || data.message || 'Failed to analyze image.');
        }

        if (data.extractedText) {
          setSourceText(data.extractedText);
        }
        if (data.translatedText) {
          setResultText(data.translatedText);
        }
        setStatusText(`Processed "${file.name}": text extracted and translated.`);
      } catch (err: any) {
        console.error('Image analysis error:', err);
        setStatusText(err.message || 'Image analysis error.');
      } finally {
        setIsTranslating(false);
      }
    };

    reader.onerror = () => {
      setStatusText('Error reading image file.');
    };

    reader.readAsDataURL(file);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleProcessImage(file);
    }
    e.target.value = '';
  };

  const handleAnyFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('text/') || file.name.toLowerCase().endsWith('.txt')) {
      if (file.size > 1 * 1024 * 1024) {
        setStatusText('Text file is too large. Please select a file under 1MB.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setSourceText(reader.result as string);
        setStatusText(`Loaded text file: ${file.name}. Click Translate / Analyze.`);
      };
      reader.onerror = () => {
        setStatusText('Error reading text file.');
      };
      reader.readAsText(file);
    } else if (file.type.startsWith('image/')) {
      handleProcessImage(file);
    } else {
      setStatusText('Unsupported file format. Please upload a .txt file or an image.');
    }
    e.target.value = '';
  };

  const handleListen = async () => {
    if (!resultText || resultText === DEFAULT_RESULT_PLACEHOLDER) {
      setStatusText('No translation available to listen to.');
      return;
    }

    // Prevent duplicate /api/tts requests on rapid double-clicks while generating audio
    if (isGeneratingTtsRef.current) {
      return;
    }

    // If currently playing (audio element or browser speechSynthesis), stop it cleanly
    if (isPlayingAudio) {
      stopAudioPlayback();
      setStatusText('Audio playback stopped.');
      return;
    }

    // Stop active microphone capture so Mic and Listen never overlap
    if (isListening) {
      hasLiveSpeechRef.current = true;
      stopMicCapture();
    }

    const controller = new AbortController();
    ttsAbortRef.current = controller;
    isGeneratingTtsRef.current = true;
    setIsPlayingAudio(true);
    setStatusText(`Generating voice audio in ${toLang}…`);

    try {
      const res = await fetch(apiUrl('/api/tts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: resultText,
          lang: toLang,
        }),
        signal: controller.signal,
      });

      const data = await parseSafeJson(res);
      if (controller.signal.aborted) {
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || data.message || 'TTS server error');
      }

      if (!data.audioBase64) {
        throw new Error('No audio returned');
      }

      isGeneratingTtsRef.current = false;
      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      currentAudioRef.current = audio;

      audio.onplay = () => {
        setStatusText(`Playing translation in ${toLang}…`);
      };

      audio.onended = () => {
        setIsPlayingAudio(false);
        currentAudioRef.current = null;
        setStatusText('Finished playing.');
      };

      audio.onerror = () => {
        setIsPlayingAudio(false);
        currentAudioRef.current = null;
        setStatusText('Audio playback ended.');
      };

      await audio.play();
    } catch (err: any) {
      isGeneratingTtsRef.current = false;
      if (controller.signal.aborted || err?.name === 'AbortError') {
        return;
      }

      console.warn('Gemini TTS error, attempting browser SpeechSynthesis fallback:', err);
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(resultText);
          const targetLangCode = LANGUAGE_SPEECH_MAP[toLang] || 'en-US';
          utterance.lang = targetLangCode;
          utterance.rate = 0.95;

          const voices = window.speechSynthesis.getVoices();
          if (voices && voices.length > 0) {
            const langPrefix = targetLangCode.split('-')[0].toLowerCase();
            const matchingVoice =
              voices.find((v) => v.lang.toLowerCase() === targetLangCode.toLowerCase()) ||
              voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
            if (matchingVoice) {
              utterance.voice = matchingVoice;
            }
          }

          utterance.onstart = () => {
            setStatusText(`Playing speech in ${toLang}…`);
          };

          utterance.onend = () => {
            setIsPlayingAudio(false);
            setStatusText('Finished speaking.');
          };

          utterance.onerror = () => {
            setIsPlayingAudio(false);
            setStatusText('Audio playback ended.');
          };

          window.speechSynthesis.speak(utterance);
          return;
        } catch {
          // ignore
        }
      }

      setIsPlayingAudio(false);
      setStatusText('Could not play speech.');
    } finally {
      if (ttsAbortRef.current === controller) {
        ttsAbortRef.current = null;
      }
    }
  };

  const handleCopy = async () => {
    if (!resultText || resultText === DEFAULT_RESULT_PLACEHOLDER) {
      setStatusText('No translation to copy.');
      return;
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(resultText);
        setStatusText('Copied result.');
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = resultText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setStatusText('Copied result.');
      }
    } catch {
      setStatusText('Select and copy the result manually.');
    }
  };

  const handleShare = async () => {
    if (!resultText || resultText === DEFAULT_RESULT_PLACEHOLDER) {
      setStatusText('No translation to share.');
      return;
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Language Translator',
          text: resultText,
        });
        setStatusText('Shared successfully.');
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setStatusText('Sharing failed or cancelled.');
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(resultText);
        setStatusText('Sharing is not supported; result copied to clipboard.');
      } catch {
        setStatusText('Sharing is not supported in this browser.');
      }
    }
  };

  const handleInstallClick = async () => {
    if (deferredPromptRef.current) {
      try {
        deferredPromptRef.current.prompt();
        const { outcome } = await deferredPromptRef.current.userChoice;
        if (outcome === 'accepted') {
          setStatusText('App installed successfully!');
        } else {
          setStatusText('Installation dismissed.');
        }
        deferredPromptRef.current = null;
      } catch {
        setStatusText('Installation failed or unsupported in this window.');
      }
      return;
    }

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      setStatusText('App is already installed and running in standalone mode.');
      return;
    }

    const isIOS = /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase());
    if (isIOS) {
      setStatusText('To install on iOS: tap the Safari Share button, then tap "Add to Home Screen".');
      return;
    }

    setStatusText('PWA manifest and service worker are active. Use your browser menu to install this app.');
  };

  const t = UI_COPY[appLanguage] || UI_COPY.English;
  const isInfoPage =
    currentRoute === '/about' ||
    currentRoute === '/contact' ||
    currentRoute === '/privacy-policy' ||
    currentRoute === '/terms';

  const activeToolRoute: '/' | '/urdu-to-english' | '/arabic-to-urdu' =
    currentRoute === '/urdu-to-english'
      ? '/urdu-to-english'
      : currentRoute === '/arabic-to-urdu'
        ? '/arabic-to-urdu'
        : '/';

  const activePageContent: PageContentData = isInfoPage
    ? INFO_PAGE_CONTENT[currentRoute as '/about' | '/contact' | '/privacy-policy' | '/terms']
    : TOOL_PAGE_CONTENT[activeToolRoute];

  const toolHeadingText =
    activeToolRoute === '/' ? t.workspaceTitle : activePageContent.title;

  const isPlaceholderResult = !resultText || resultText === DEFAULT_RESULT_PLACEHOLDER;
  const displayedResultText = isPlaceholderResult ? t.resultPlaceholder : resultText;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) {
      setContactNotice('Please enter your question or feedback before opening your email client.');
      return;
    }
    const subject = encodeURIComponent(`[Language Translator] ${contactTopic}`);
    const body = encodeURIComponent(
      `Topic: ${contactTopic}\nDevice / Browser: ${contactDevice.trim() || 'Not specified'}\n\nMessage:\n${contactMessage.trim()}`
    );
    window.location.href = `mailto:Azizme12345@gmail.com?subject=${subject}&body=${body}`;
    setContactNotice('Prepared your support email for Azizme12345@gmail.com in your default mail app.');
  };

  const renderGuideStack = (content: PageContentData, showIntroCard: boolean) => (
    <div className="guide-stack">
      {showIntroCard && (
        <article className="guide-card">
          <h2>About This Translator</h2>
          <p>{content.intro}</p>
        </article>
      )}

      {content.sections.map((section) => (
        <article className="guide-card" key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((para, pIdx) => (
            <p key={pIdx}>{para}</p>
          ))}
          {section.bullets && section.bullets.length > 0 && (
            <ul className="guide-list">
              {section.bullets.map((bullet, bIdx) => (
                <li key={bIdx}>{bullet}</li>
              ))}
            </ul>
          )}
        </article>
      ))}

      {content.faqs.length > 0 && (
        <section className="guide-card" aria-label="Frequently Asked Questions">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            {content.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div className={`faq-item${isOpen ? ' open' : ''}`} key={faq.question}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={18} className="faq-chevron" aria-hidden="true" />
                  </button>
                  {isOpen && <div className="faq-answer">{faq.answer}</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );

  return (
    <>
      <div className="app" id="home">
        <header className="topbar">
          <a
            href="/"
            className="logo"
            aria-label="Language Translator Home"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
          >
            <img
              src="/logo.png"
              alt="Language Translator Logo"
              className="w-10 h-10 rounded-xl object-cover shadow-sm"
            />
          </a>
          <div className="brand">
            <strong>Language Translator</strong>
          </div>
          <nav className="webnav" aria-label="Main navigation">
            <a
              href="/"
              className={currentRoute === '/' || currentRoute === '/english-to-urdu' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
            >
              {t.home}
            </a>
            <a
              href="/urdu-to-english"
              className={currentRoute === '/urdu-to-english' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/urdu-to-english');
              }}
            >
              Urdu to English
            </a>
            <a
              href="/arabic-to-urdu"
              className={currentRoute === '/arabic-to-urdu' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/arabic-to-urdu');
              }}
            >
              Arabic to Urdu
            </a>
            <a
              href="/about"
              className={currentRoute === '/about' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/about');
              }}
            >
              {t.about}
            </a>
            <a
              href="/contact"
              className={currentRoute === '/contact' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/contact');
              }}
            >
              {t.contact}
            </a>
            <a
              href="/privacy-policy"
              className={currentRoute === '/privacy-policy' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/privacy-policy');
              }}
            >
              {t.privacy}
            </a>
            <a
              href="/terms"
              className={currentRoute === '/terms' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigate('/terms');
              }}
            >
              Terms
            </a>
          </nav>
          <button
            className="iconbtn"
            id="theme"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
            title="Toggle theme"
          >
            {isDarkMode ? <Sun size={18} strokeWidth={2} /> : <Moon size={18} strokeWidth={2} />}
          </button>
          <button
            className="menu"
            id="menu"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu and settings"
            title="Menu & Settings"
          >
            <Menu size={18} strokeWidth={2} />
          </button>
        </header>

        <main className="app-main">
          {isInfoPage ? (
            <div className="info-wrap">
              <div className="info-hero">
                <h1>{activePageContent.title}</h1>
                <p>{activePageContent.intro}</p>
              </div>

              <div className="guide-stack">
                {currentRoute === '/contact' && (
                  <section className="contact-box" aria-label="Direct email and message composer">
                    <h2>Send Us a Message</h2>
                    <p className="contact-email-row">
                      Direct support email:{' '}
                      <a href="mailto:Azizme12345@gmail.com" className="info-link">
                        Azizme12345@gmail.com
                      </a>
                    </p>
                    <form className="contact-form" onSubmit={handleContactSubmit}>
                      <div className="contact-row">
                        <div className="contact-field">
                          <label htmlFor="contactTopic">Topic</label>
                          <select
                            id="contactTopic"
                            value={contactTopic}
                            onChange={(e) => setContactTopic(e.target.value)}
                          >
                            <option>Bug Report</option>
                            <option>Translation Feedback</option>
                            <option>Feature Request</option>
                            <option>Privacy or Terms Question</option>
                          </select>
                        </div>
                        <div className="contact-field">
                          <label htmlFor="contactDevice">Device &amp; Browser (optional)</label>
                          <input
                            id="contactDevice"
                            type="text"
                            placeholder="e.g. Android Chrome, iPhone Safari"
                            value={contactDevice}
                            onChange={(e) => setContactDevice(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="contact-field">
                        <label htmlFor="contactMessage">Message</label>
                        <textarea
                          id="contactMessage"
                          placeholder="Describe your question, feedback, or the feature you were using…"
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                        />
                      </div>
                      <div>
                        <button type="submit" className="contact-submit">
                          <Mail size={16} strokeWidth={2} />
                          <span>Compose Support Email</span>
                        </button>
                      </div>
                      {contactNotice && (
                        <div className="status" role="status">
                          {contactNotice}
                        </div>
                      )}
                    </form>
                  </section>
                )}

                {renderGuideStack(activePageContent, false)}
              </div>

              <p className="back-home-row">
                <a
                  href="/"
                  className="info-link"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/');
                  }}
                >
                  ← Back to Translator
                </a>
              </p>
            </div>
          ) : (
            <div className="translator-wrap" id="translator">
              <div className="workspace-head">
                <h1>{toolHeadingText}</h1>
              </div>

              <div className="translator">
                <div className="languages">
                  <select
                    id="from"
                    aria-label="Source language"
                    value={fromLang}
                    onChange={(e) => setFromLang(e.target.value)}
                  >
                    <option>English</option>
                    <option>Urdu</option>
                    <option>Hindi</option>
                    <option>Punjabi</option>
                    <option>Arabic</option>
                    <option>French</option>
                    <option>Spanish</option>
                  </select>
                  <button
                    className="swap"
                    id="swap"
                    onClick={handleSwap}
                    aria-label="Swap languages"
                    title="Swap languages"
                  >
                    <ArrowLeftRight size={18} strokeWidth={2} />
                  </button>
                  <select
                    id="to"
                    aria-label="Target language"
                    value={toLang}
                    onChange={(e) => setToLang(e.target.value)}
                  >
                    <option>Urdu</option>
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Punjabi</option>
                    <option>Arabic</option>
                    <option>French</option>
                    <option>Spanish</option>
                  </select>
                </div>

                <section className="pane">
                  <textarea
                    ref={sourceTextareaRef}
                    id="source"
                    dir={getTextDirection(fromLang)}
                    lang={fromLang === 'Urdu' ? 'ur' : fromLang === 'Arabic' ? 'ar' : undefined}
                    className={RTL_LANGUAGES.has(fromLang) ? 'rtl-script' : undefined}
                    placeholder={t.sourcePlaceholder}
                    aria-label="Text to translate"
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                  />
                  <div className="toolrow">
                    <button
                      className={`tool${isListening ? ' listening' : ''}`}
                      id="mic"
                      onClick={handleMic}
                      title="Speech input"
                    >
                      <Mic size={16} strokeWidth={2} />
                      <span>{isListening ? t.listening : t.mic}</span>
                    </button>

                    <button
                      className="tool"
                      id="camera"
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.capture = 'environment';
                        input.onchange = (e: Event) => {
                          const target = e.target as HTMLInputElement | null;
                          const file = target?.files?.[0];
                          if (file) {
                            handleProcessImage(file);
                          }
                        };
                        input.click();
                      }}
                      title="Camera"
                    >
                      <Camera size={16} strokeWidth={2} />
                      <span>{t.camera}</span>
                    </button>

                    <button
                      className="tool"
                      id="image"
                      onClick={() => imageFileInputRef.current?.click()}
                      title="Choose image"
                    >
                      <ImageIcon size={16} strokeWidth={2} />
                      <span>{t.image}</span>
                    </button>

                    <button
                      className="tool"
                      id="file"
                      onClick={() => anyFileInputRef.current?.click()}
                      title="Upload file"
                    >
                      <FileText size={16} strokeWidth={2} />
                      <span>{t.file}</span>
                    </button>

                    <button
                      className="tool"
                      id="paste"
                      onClick={handlePaste}
                      title="Paste from clipboard"
                    >
                      <ClipboardPaste size={16} strokeWidth={2} />
                      <span>{t.paste}</span>
                    </button>

                    <button className="tool clear" id="clear" onClick={handleClear}>
                      {t.clear}
                    </button>

                    <input
                      type="file"
                      id="imageFile"
                      ref={imageFileInputRef}
                      accept="image/*"
                      onChange={handleImageFileChange}
                    />
                    <input
                      type="file"
                      id="anyFile"
                      ref={anyFileInputRef}
                      accept="image/*,.txt"
                      onChange={handleAnyFileChange}
                    />
                  </div>
                </section>

                <button
                  className="primary"
                  id="translate"
                  onClick={handleTranslate}
                  disabled={isTranslating}
                >
                  {isTranslating ? t.translatingBtn : t.translateBtn}
                </button>

                <section className="panel">
                  <div className="resulthead">
                    <strong>{t.translationHeading}</strong>
                    <div className="resulttools">
                      <button
                        className={`iconbtn${isPlayingAudio ? ' active' : ''}`}
                        id="listen"
                        onClick={handleListen}
                        title="Listen to result"
                        aria-label="Listen"
                      >
                        <Volume2 size={18} strokeWidth={2} />
                      </button>
                      <button
                        className="iconbtn"
                        id="copy"
                        onClick={handleCopy}
                        title="Copy result"
                        aria-label="Copy"
                      >
                        <Copy size={18} strokeWidth={2} />
                      </button>
                      <button
                        className="iconbtn"
                        id="share"
                        onClick={handleShare}
                        title="Share result"
                        aria-label="Share"
                      >
                        <Share2 size={18} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                  <div
                    className={`resulttext${isPlaceholderResult ? ' placeholder' : ''}${
                      !isPlaceholderResult && RTL_LANGUAGES.has(toLang) ? ' rtl-script' : ''
                    }`}
                    id="result"
                    dir={isPlaceholderResult ? 'ltr' : getTextDirection(toLang)}
                    lang={
                      !isPlaceholderResult && (toLang === 'Urdu' || toLang === 'Arabic')
                        ? toLang === 'Urdu'
                          ? 'ur'
                          : 'ar'
                        : undefined
                    }
                  >
                    {displayedResultText}
                  </div>
                </section>

                {statusText ? (
                  <div className="status" id="status" role="status">
                    {statusText}
                  </div>
                ) : null}
              </div>

              <div className="below-fold">
                <section aria-label={t.quickToolsTitle}>
                  <div className="section-head">
                    <h2>{t.quickToolsTitle}</h2>
                  </div>
                  <div className="tools-grid">
                    <button
                      type="button"
                      className="quick-card"
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        handleMic();
                      }}
                    >
                      <div className="quick-icon">
                        <Mic size={18} strokeWidth={2} />
                      </div>
                      <strong>{t.toolVoiceTitle}</strong>
                      <span>{t.toolVoiceDesc}</span>
                    </button>

                    <button
                      type="button"
                      className="quick-card"
                      onClick={() => imageFileInputRef.current?.click()}
                    >
                      <div className="quick-icon">
                        <ImageIcon size={18} strokeWidth={2} />
                      </div>
                      <strong>{t.toolImageTitle}</strong>
                      <span>{t.toolImageDesc}</span>
                    </button>

                    <button
                      type="button"
                      className="quick-card"
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.capture = 'environment';
                        input.onchange = (e: Event) => {
                          const target = e.target as HTMLInputElement | null;
                          const file = target?.files?.[0];
                          if (file) {
                            handleProcessImage(file);
                          }
                        };
                        input.click();
                      }}
                    >
                      <div className="quick-icon">
                        <ScanText size={18} strokeWidth={2} />
                      </div>
                      <strong>{t.toolOcrTitle}</strong>
                      <span>{t.toolOcrDesc}</span>
                    </button>

                    <button
                      type="button"
                      className="quick-card"
                      onClick={() => {
                        if (fromLang === 'Urdu' && toLang === 'English') {
                          setFromLang('English');
                          setToLang('Urdu');
                        } else {
                          setFromLang('Urdu');
                          setToLang('English');
                        }
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        sourceTextareaRef.current?.focus();
                      }}
                    >
                      <div className="quick-icon">
                        <Languages size={18} strokeWidth={2} />
                      </div>
                      <strong>{t.toolTypingTitle}</strong>
                      <span>{t.toolTypingDesc}</span>
                    </button>
                  </div>
                </section>

                <section aria-label={t.popularLangsTitle}>
                  <div className="section-head">
                    <h2>{t.popularLangsTitle}</h2>
                  </div>
                  <div className="lang-grid">
                    {POPULAR_LANGUAGES.map((lang) => {
                      const isActive = toLang === lang.name || fromLang === lang.name;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          className={`lang-chip${isActive ? ' active' : ''}`}
                          onClick={() => {
                            if (fromLang === lang.name) {
                              handleSwap();
                            } else {
                              setToLang(lang.name);
                            }
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            sourceTextareaRef.current?.focus();
                          }}
                        >
                          <span className="lang-code" aria-hidden="true">
                            {lang.code}
                          </span>
                          <span>{lang.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="showcase-card" aria-label={t.demoHeading}>
                  <div className="showcase-copy">
                    <h2>{t.demoHeading}</h2>
                    <p>{t.demoSubheading}</p>
                  </div>
                  <button
                    type="button"
                    className="demo-pair"
                    onClick={() => {
                      setFromLang('English');
                      setToLang('Urdu');
                      setSourceText('Hello');
                      setResultText('سلام');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <div className="demo-side">
                      <strong>Hello</strong>
                      <span>English</span>
                    </div>
                    <div className="demo-arrow" aria-hidden="true">
                      <ArrowLeftRight size={18} strokeWidth={2} />
                    </div>
                    <div className="demo-side" dir="rtl" lang="ur">
                      <strong className="demo-urdu">سلام</strong>
                      <span>Urdu</span>
                    </div>
                  </button>
                </section>

                {renderGuideStack(activePageContent, true)}
              </div>
            </div>
          )}
        </main>

        <footer className="footer">
          <div>
            <strong>Language Translator</strong>
          </div>
          <nav aria-label="Footer navigation" className="footer-nav">
            <a href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>{t.home}</a>
            <a href="/urdu-to-english" onClick={(e) => { e.preventDefault(); navigate('/urdu-to-english'); }}>Urdu to English</a>
            <a href="/arabic-to-urdu" onClick={(e) => { e.preventDefault(); navigate('/arabic-to-urdu'); }}>Arabic to Urdu</a>
            <a href="/about" onClick={(e) => { e.preventDefault(); navigate('/about'); }}>{t.about}</a>
            <a href="/contact" onClick={(e) => { e.preventDefault(); navigate('/contact'); }}>{t.contact}</a>
            <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); navigate('/privacy-policy'); }}>{t.privacy}</a>
            <a href="/terms" onClick={(e) => { e.preventDefault(); navigate('/terms'); }}>Terms &amp; Conditions</a>
          </nav>
        </footer>
      </div>

      <div
        className={`shade ${drawerOpen ? 'show' : ''}`}
        id="shade"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setDrawerOpen(false);
          }
        }}
      >
        <aside className="drawer">
          <div className="drawerhead">
            <span>{t.settings}</span>
            <button
              className="iconbtn"
              id="close"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close settings"
            >
              <X size={18} strokeWidth={2} />
            </button>
          </div>

          <label className="label">Pages</label>
          <nav className="drawer-nav" aria-label="Menu navigation">
            <a
              href="/"
              className={currentRoute === '/' || currentRoute === '/english-to-urdu' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                navigate('/');
              }}
            >
              {t.home}
            </a>
            <a
              href="/urdu-to-english"
              className={currentRoute === '/urdu-to-english' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                navigate('/urdu-to-english');
              }}
            >
              Urdu to English
            </a>
            <a
              href="/arabic-to-urdu"
              className={currentRoute === '/arabic-to-urdu' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                navigate('/arabic-to-urdu');
              }}
            >
              Arabic to Urdu
            </a>
            <a
              href="/about"
              className={currentRoute === '/about' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                navigate('/about');
              }}
            >
              {t.about}
            </a>
            <a
              href="/contact"
              className={currentRoute === '/contact' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                navigate('/contact');
              }}
            >
              {t.contact}
            </a>
            <a
              href="/privacy-policy"
              className={currentRoute === '/privacy-policy' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                navigate('/privacy-policy');
              }}
            >
              {t.privacy}
            </a>
            <a
              href="/terms"
              className={currentRoute === '/terms' ? 'active' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setDrawerOpen(false);
                navigate('/terms');
              }}
            >
              Terms &amp; Conditions
            </a>
          </nav>

          <label className="label" htmlFor="appLanguage">
            {t.appLanguageLabel}
          </label>
          <select
            id="appLanguage"
            value={appLanguage}
            onChange={(e) => setAppLanguage(e.target.value)}
          >
            <option>English</option>
            <option>Urdu</option>
            <option>Hindi</option>
          </select>

          <label className="label">{t.installPwaLabel}</label>
          <button className="install" id="install" onClick={handleInstallClick}>
            {t.installAppBtn}
          </button>

          <label className="label">{t.modelLabel}</label>
          <div className="model-list" id="models">
            {MODEL_OPTIONS.map((m, idx) => (
              <button
                key={`${m.id}-${m.label}-${idx}`}
                type="button"
                className={selectedModelIndex === idx ? 'active' : ''}
                onClick={() => {
                  setSelectedModelIndex(idx);
                  setStatusText(`Selected model: ${m.label}`);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
