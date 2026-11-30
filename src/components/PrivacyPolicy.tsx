import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Mail, ShieldCheck } from 'lucide-react';

interface PrivacyPolicyProps {
  websiteName?: string;
  contactEmail?: string;
  onBackToTranslator?: () => void;
}

interface PolicySection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

const LAST_UPDATED = 'November 29, 2026';

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({
  websiteName = 'Language Translator',
  contactEmail = 'Azizme12345@gmail.com',
  onBackToTranslator,
}) => {
  const [copiedTarget, setCopiedTarget] = useState<'policy' | 'email' | null>(null);

  const pageTitle = `Privacy Policy — ${websiteName}`;
  const metaDescription = `Privacy Policy for ${websiteName} explaining data usage, Google Gemini API processing, local browser storage, user privacy rights, and Google AdSense cookies.`;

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

  const sections: PolicySection[] = [
    {
      id: 'information-collected',
      heading: '1. Information We Collect and Process',
      paragraphs: [
        `${websiteName} is an AI-powered translation platform designed to work without user registration, accounts, passwords, or payment details. When you actively submit content to translate, transcribe, or inspect, only the payload required to fulfill that immediate request is processed:`,
      ],
      bullets: [
        'Typed or Pasted Text: Sent over encrypted HTTPS solely to generate your translation in the selected target language.',
        'Microphone Audio: Processed locally via browser speech recognition when supported, or temporarily transmitted to our server transcription endpoint to convert your speech into text.',
        'Camera Photos & Uploaded Images: Processed only when you capture or select an image (up to 15MB) so optical character recognition (OCR) and translation can extract and translate visible text.',
        'Plain Text (.txt) Files: Read directly inside your web browser; only the extracted text is sent when you trigger translation.',
        'Technical & Abuse-Prevention Logs: Standard transient server metadata (such as IP address for short-term rate limiting) may be evaluated in temporary memory to keep the platform reliable and protect against automated abuse.',
      ],
    },
    {
      id: 'gemini-api-usage',
      heading: '2. Google Gemini API & AI Data Handling',
      paragraphs: [
        `To deliver fast, context-aware translations, speech transcription, image text extraction (OCR), and voice playback, ${websiteName} routes user requests through secure server-side endpoints powered by the Google Gemini API.`,
        'All API credentials remain strictly on our server—never exposed in client-side code. We do not build personal user profiles or maintain permanent databases of your translated text, audio clips, or uploaded photos. Requests are processed transiently to return your result and are subject to Google’s API Terms of Service and Privacy Policy.',
        'Because online AI translation relies on external cloud processing, please avoid submitting sensitive personal identification numbers, passwords, private medical records, confidential legal contracts, or financial credentials.',
      ],
    },
    {
      id: 'cookies-and-storage',
      heading: '3. Local Browser Storage & PWA Caching',
      paragraphs: [
        `${websiteName} uses lightweight browser storage strictly to improve usability and page performance:`,
      ],
      bullets: [
        'Interface Preferences (localStorage): Stores only your chosen light/dark display theme and preferred app interface language so settings persist across visits.',
        'Progressive Web App (PWA) Asset Cache: Caches static interface files (such as stylesheets, app icons, and shell assets) for faster loading. Translation API calls, sitemap files, and robots directives are never cached by the service worker.',
      ],
    },
    {
      id: 'google-adsense',
      heading: '4. Google AdSense & Advertising Cookies',
      paragraphs: [
        `To keep ${websiteName} completely free for everyone, we partner with Google AdSense to display advertisements. Google and its third-party advertising vendors use cookies (including the DoubleClick/Google advertising cookie) to serve relevant ads based on your prior visits to this website or other websites across the internet.`,
        'You may opt out of personalized advertising at any time by visiting Google Ads Settings (https://adssettings.google.com) or reviewing Google’s Advertising Policies at https://policies.google.com/technologies/ads. You can also manage or disable third-party cookies directly through your browser privacy controls.',
      ],
    },
    {
      id: 'privacy-rights',
      heading: '5. User Privacy Rights (GDPR, CCPA & Global Visitors)',
      paragraphs: [
        'Depending on your region (including the European Economic Area, the United Kingdom, and California), you may have rights regarding access, correction, deletion, or restriction of personal data and the right to opt out of personalized advertising.',
        `Because ${websiteName} does not require user accounts or store personal translation histories, you can clear locally saved preferences immediately through your browser’s site-data settings, and manage ad personalization using the Google links above or via your consent banner preferences.`,
      ],
    },
    {
      id: 'children-and-updates',
      heading: '6. Data Security, Children’s Privacy & Policy Updates',
      paragraphs: [
        'All communication between your device and our backend endpoints uses standard HTTPS encryption in production. While no internet transmission is 100% immune to risk, we enforce strict server-side rate limiting, CORS origin validation, and minimal data retention.',
        `${websiteName} is not directed to children under the age of 13, and we do not knowingly collect personally identifiable information from children under 13. If you believe a child has submitted personal information, please contact us immediately so we can address it.`,
        'We may update this Privacy Policy periodically to reflect platform improvements, legal obligations, or Google AdSense requirements. Any changes take effect when posted on this page with an updated revision date.',
      ],
    },
    {
      id: 'contact',
      heading: '7. Contact Us About Privacy',
      paragraphs: [
        `If you have any questions about this Privacy Policy, Google AdSense cookies, or how ${websiteName} processes translation requests, please reach out to us at ${contactEmail}.`,
      ],
    },
  ];

  const handleCopyToClipboard = async (text: string, target: 'policy' | 'email') => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((prev) => (prev === target ? null : prev));
      }, 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const fullPolicyText = [
    `Privacy Policy — ${websiteName}`,
    `Last Updated: ${LAST_UPDATED}`,
    '',
    ...sections.flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.bullets ? section.bullets.map((b) => `- ${b}`) : []),
      '',
    ]),
  ].join('\n');

  return (
    <article className="info-wrap" aria-labelledby="privacy-policy-heading">
      <header className="info-hero">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--green)]">
            <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
            <span>Last Updated: {LAST_UPDATED}</span>
          </span>

          <button
            type="button"
            onClick={() => handleCopyToClipboard(fullPolicyText, 'policy')}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--green)] hover:text-[var(--green)] transition-colors w-full sm:w-auto"
            aria-label="Copy Privacy Policy to clipboard"
          >
            {copiedTarget === 'policy' ? (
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

        <h1 id="privacy-policy-heading">Privacy Policy</h1>
        <p>
          Your privacy is fundamental to {websiteName}. This Privacy Policy explains how text, voice audio,
          images, browser storage, Google Gemini API processing, and Google AdSense advertising cookies are
          handled when you use our free online translation platform.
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
          data-ad-slot="privacy-top-responsive"
        >
          {/* Place Google AdSense responsive <ins className="adsbygoogle"> unit here */}
          <span>Responsive Ad Placement</span>
        </div>
      </aside>

      <div className="guide-stack">
        {sections.map((section, index) => (
          <React.Fragment key={section.id}>
            <section className="guide-card" aria-labelledby={section.id}>
              <h2 id={section.id}>{section.heading}</h2>
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="guide-list">
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              )}

              {section.id === 'contact' && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[var(--green)] text-white text-sm font-semibold no-underline hover:opacity-95 transition-opacity w-full sm:w-auto"
                  >
                    <Mail size={16} strokeWidth={2} aria-hidden="true" />
                    <span>{contactEmail}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyToClipboard(contactEmail, 'email')}
                    className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--green)] hover:text-[var(--green)] transition-colors w-full sm:w-auto"
                    aria-label="Copy support email to clipboard"
                  >
                    {copiedTarget === 'email' ? (
                      <>
                        <Check size={16} strokeWidth={2.2} className="text-[var(--green)]" aria-hidden="true" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={16} strokeWidth={2} aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </section>

            {/* Google AdSense Placement: Mid-Content Responsive Unit */}
            {index === 3 && (
              <aside
                aria-label="Advertisement"
                className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-3 text-center"
              >
                <p className="m-0 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Advertisement
                </p>
                <div
                  className="min-h-[100px] w-full flex items-center justify-center text-xs text-[var(--muted)]"
                  data-ad-slot="privacy-mid-responsive"
                >
                  {/* Place Google AdSense in-article <ins className="adsbygoogle"> unit here */}
                  <span>In-Article Ad Placement</span>
                </div>
              </aside>
            )}
          </React.Fragment>
        ))}
      </div>

      <p className="back-home-row">
        <a
          href="/"
          className="info-link inline-flex items-center gap-1.5"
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

export default PrivacyPolicy;
