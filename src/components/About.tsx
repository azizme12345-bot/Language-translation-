import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Copy, Globe, Sparkles } from 'lucide-react';

interface AboutProps {
  websiteName?: string;
  onBackToTranslator?: () => void;
  onNavigateContact?: () => void;
}

interface AboutSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface FaqItem {
  question: string;
  answer: string;
}

export const About: React.FC<AboutProps> = ({
  websiteName = 'Language Translator',
  onBackToTranslator,
  onNavigateContact,
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const pageTitle = `About Us — ${websiteName}`;
  const metaDescription = `Learn about ${websiteName}, our mission to make English, Urdu, and Arabic translation accessible across text, voice, camera OCR, and files.`;

  useEffect(() => {
    document.title = pageTitle;

    const updateMeta = (selector: string, attrName: 'name' | 'property', attrVal: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', 'name', 'description', metaDescription);
    updateMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    updateMeta('meta[property="og:description"]', 'property', 'og:description', metaDescription);
  }, [pageTitle, metaDescription]);

  const sections: AboutSection[] = [
    {
      id: 'our-story',
      heading: '1. Our Story and Mission',
      paragraphs: [
        'Many people who read, write, or work across English, Urdu, and Arabic run into the same everyday friction: cluttered translation websites filled with distracting pop-ups, broken right-to-left formatting, or complicated sign-up walls before a single sentence can be translated.',
        `We created ${websiteName} with a focused mission—to put a clean, reliable translation workspace right at the top of the screen so anyone on a smartphone, tablet, or desktop computer can understand and respond across languages within seconds.`,
      ],
    },
    {
      id: 'how-it-works',
      heading: '2. How Text, Voice, and Image OCR Work Together',
      paragraphs: [
        'Real-world communication rarely arrives as neat plain text. Sometimes you need to translate a paragraph copied from an email, while other times you are holding a printed receipt, listening to someone speak, or reading a screenshot sent by a friend or colleague.',
        'That is why our platform integrates multiple input modes into one unified workspace. Typed text is translated through server-side Gemini language models; spoken audio can be captured through browser speech recognition or secure server transcription; and camera photos or uploaded images go through visual text extraction (OCR) before being translated and optionally spoken aloud.',
      ],
      bullets: [
        'Direct Server Processing: Translation, image OCR, transcription, and voice synthesis run through dedicated backend endpoints rather than exposing API keys in the browser.',
        'Typography First: Dedicated Noto Naskh Arabic and automatic right-to-left (RTL) rendering ensure Urdu and Arabic scripts remain clear and readable.',
        'Lightweight Web App: Progressive Web App (PWA) install support and light/dark themes make daily use comfortable in any lighting condition.',
      ],
    },
    {
      id: 'who-it-is-for',
      heading: '3. Who This Tool Is Built For',
      paragraphs: [
        `${websiteName} serves a global community of learners, families, travelers, and working professionals. Students use it to study vocabulary and verify bilingual assignments; overseas workers and travelers rely on quick Urdu and Arabic translations for signs, clinic notices, and forms; and small businesses bridge everyday client messages without expensive software subscriptions.`,
        'We continuously refine translation quality, mobile touch ergonomics, and page speed while keeping every core feature—text translation, microphone speech input, camera OCR, plain text file loading, and spoken audio playback—free and open without login walls.',
      ],
      bullets: [
        'Bilingual Households & Families: Read school letters, travel announcements, and chat messages together in Urdu, Arabic, or English.',
        'Students & Language Learners: Compare phrasing, listen to pronunciation via audio playback, and practice spoken sentences with microphone input.',
        'Mobile-First Convenience: Clean above-the-fold layout, quick-access tools, and offline-ready PWA caching save time on any connection.',
      ],
    },
    {
      id: 'simplicity-and-clarity',
      heading: '4. Our Commitment to Simplicity and Clarity',
      paragraphs: [
        'Great utility tools respect your attention. Instead of burying the translation box beneath heavy banners or complicated menus, we keep the workspace uncluttered, contrast high for daylight reading, and navigation clear across desktop and mobile screens.',
        'Whenever we update supported Gemini models or expand language capabilities, we prioritize accuracy in everyday phrasing, faithful proper nouns, and clean script rendering across both left-to-right and right-to-left languages.',
      ],
    },
  ];

  const faqs: FaqItem[] = [
    {
      question: `Do I need to create an account to use ${websiteName}?`,
      answer: 'No. Every translation tool on the website works immediately without registration, logins, or subscriptions.',
    },
    {
      question: 'Which devices and browsers are supported?',
      answer: `${websiteName} works in modern mobile and desktop browsers including Chrome, Safari, Edge, and Firefox, and can also be installed as a Progressive Web App.`,
    },
    {
      question: 'How can I suggest a new language or improvement?',
      answer: 'Visit our Contact Us page and send an email to Azizme12345@gmail.com with your suggestions or feedback.',
    },
  ];

  const handleCopySummary = async () => {
    const shareSummary = `${websiteName} — Free AI-powered online translator supporting English, Urdu, Arabic, Hindi, Punjabi, French, and Spanish with voice input, camera OCR, and audio playback.\n${typeof window !== 'undefined' ? window.location.origin : ''}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareSummary);
      } else {
        const temp = document.createElement('textarea');
        temp.value = shareSummary;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <article className="mx-auto w-full max-w-[820px] px-4 sm:px-6 py-6 sm:py-8" aria-labelledby="about-heading">
      <header className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-5 sm:p-6 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--green)]">
            <Globe size={16} strokeWidth={2} aria-hidden="true" />
            <span>Free AI Translation Platform</span>
          </span>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--green)] hover:text-[var(--green)] transition-colors w-full sm:w-auto"
            aria-label="Copy website summary to clipboard"
          >
            {copiedSummary ? (
              <>
                <Check size={16} strokeWidth={2.2} className="text-[var(--green)]" aria-hidden="true" />
                <span>Copied to Clipboard</span>
              </>
            ) : (
              <>
                <Copy size={16} strokeWidth={2} aria-hidden="true" />
                <span>Copy to Clipboard</span>
              </>
            )}
          </button>
        </div>

        <h1 id="about-heading" className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)] mb-2.5 leading-tight">
          About {websiteName}
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--muted)] m-0">
          {websiteName} is a free online translation platform built to make communication between English, Urdu,
          Arabic, and other major languages straightforward, fast, and accessible directly in any modern web browser.
        </p>
      </header>

      {/* Google AdSense Placement: Top Responsive Banner */}
      <aside
        aria-label="Advertisement"
        className="my-4 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-3 text-center"
      >
        <p className="m-0 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Advertisement
        </p>
        <div
          className="min-h-[90px] w-full flex items-center justify-center text-xs text-[var(--muted)]"
          data-ad-slot="about-top-responsive"
        >
          <span>Responsive Ad Placement</span>
        </div>
      </aside>

      <div className="grid gap-4">
        {sections.map((section, index) => (
          <React.Fragment key={section.id}>
            <section
              className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6"
              aria-labelledby={section.id}
            >
              <h2 id={section.id} className="text-lg font-bold text-[var(--ink)] mb-2.5 mt-0 flex items-center gap-2">
                <Sparkles size={17} className="text-[var(--green)] shrink-0" aria-hidden="true" />
                <span>{section.heading}</span>
              </h2>
              <div className="space-y-2.5 text-[14.5px] leading-relaxed text-[var(--muted)]">
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx} className="m-0">
                    {paragraph}
                  </p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 mb-0 pl-5 grid gap-2 text-[14.5px] leading-relaxed text-[var(--muted)] list-disc marker:text-[var(--green)]">
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>

            {/* Google AdSense Placement: Mid-Content Responsive Unit */}
            {index === 1 && (
              <aside
                aria-label="Advertisement"
                className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-3 text-center"
              >
                <p className="m-0 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Advertisement
                </p>
                <div
                  className="min-h-[100px] w-full flex items-center justify-center text-xs text-[var(--muted)]"
                  data-ad-slot="about-mid-responsive"
                >
                  <span>In-Article Ad Placement</span>
                </div>
              </aside>
            )}
          </React.Fragment>
        ))}

        <section
          className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6"
          aria-labelledby="about-faq-heading"
        >
          <h2 id="about-faq-heading" className="text-lg font-bold text-[var(--ink)] mb-3 mt-0">
            5. Frequently Asked Questions
          </h2>
          <div className="grid gap-2">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-xl border border-[var(--line)] bg-[var(--soft)] overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full min-h-[46px] flex items-center justify-between gap-3 px-3.5 py-3 bg-transparent border-0 text-left text-[14.5px] font-semibold text-[var(--ink)]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-[var(--green)] transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3.5 text-[14px] leading-relaxed text-[var(--muted)]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {onNavigateContact && (
            <p className="mt-4 mb-0 text-sm text-[var(--muted)]">
              Have feedback or questions?{' '}
              <a
                href="/contact"
                className="text-[var(--green)] font-semibold no-underline hover:underline"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateContact();
                }}
              >
                Visit our Contact Us page
              </a>
              .
            </p>
          )}
        </section>
      </div>

      <p className="mt-6 mb-0">
        <a
          href="/"
          className="inline-flex items-center gap-1.5 text-[var(--green)] font-semibold no-underline hover:underline"
          onClick={(e) => {
            if (onBackToTranslator) {
              e.preventDefault();
              onBackToTranslator();
            }
          }}
        >
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          <span>Back to Translator</span>
        </a>
      </p>
    </article>
  );
};

export default About;
