import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, FileCheck2, Mail } from 'lucide-react';

interface TermsProps {
  websiteName?: string;
  contactEmail?: string;
  onBackToTranslator?: () => void;
}

interface TermsSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

const LAST_UPDATED = 'November 29, 2026';

export const Terms: React.FC<TermsProps> = ({
  websiteName = 'Language Translator',
  contactEmail = 'Azizme12345@gmail.com',
  onBackToTranslator,
}) => {
  const [copiedTarget, setCopiedTarget] = useState<'terms' | 'email' | null>(null);

  const pageTitle = `Terms & Conditions — ${websiteName}`;
  const metaDescription = `Terms & Conditions governing use of ${websiteName}, including acceptable use, AI translation accuracy disclaimer, Google AdSense disclosures, and liability.`;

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

  const sections: TermsSection[] = [
    {
      id: 'service-as-is',
      heading: '1. Free Service Provided "As Is"',
      paragraphs: [
        `${websiteName} is provided free of charge on an "as is" and "as available" basis without warranties of any kind, whether express or implied. While we strive to keep translation, voice input, image OCR, and audio playback fast and dependable across browsers and mobile devices, we do not guarantee uninterrupted uptime or error-free operation.`,
      ],
    },
    {
      id: 'ai-accuracy-disclaimer',
      heading: '2. Automated AI Translation Accuracy Disclaimer',
      paragraphs: [
        'All translations, speech transcriptions, optical character recognition (OCR) outputs from photos, and synthesized speech audio are generated automatically using AI models and browser APIs. Automated outputs can contain contextual errors, omissions, or mistranslations—particularly with idioms, regional dialects, technical terminology, or unclear images.',
        'You are solely responsible for reviewing and verifying translated content before relying upon it. This website must not be used as a substitute for certified human translators in legal contracts, immigration paperwork, medical advice, financial agreements, or safety-critical instructions.',
      ],
    },
    {
      id: 'acceptable-use',
      heading: '3. Acceptable Use Policy',
      paragraphs: [
        `You agree to use ${websiteName} responsibly and only for lawful purposes. To protect service quality for all visitors, you must not:`,
      ],
      bullets: [
        'Use automated bots, scrapers, or excessive scripted requests to bypass rate limits or overload our API endpoints.',
        'Attempt to probe, disrupt, reverse engineer, or gain unauthorized access to server infrastructure or credentials.',
        'Submit unlawful, harmful, or malicious payloads designed to interfere with normal operation.',
      ],
    },
    {
      id: 'intellectual-property',
      heading: '4. Intellectual Property and User Content',
      paragraphs: [
        'You retain full ownership and responsibility for any original text, images, or files you submit for translation. By using the translation tools, you confirm that you have the right to process the content you enter and that doing so does not infringe any third-party copyright, privacy, or confidentiality obligation.',
        `The ${websiteName} website design, branding, code, and original informational guides remain the property of their respective maintainers and may not be copied, scraped, or republished wholesale as a competing service without permission.`,
      ],
    },
    {
      id: 'third-party-ads',
      heading: '5. Third-Party Services, Google AdSense & External Links',
      paragraphs: [
        'Translation, speech transcription, image OCR, and text-to-speech features rely on third-party AI infrastructure (including the Google Gemini API), while advertisements on the site may be served by Google AdSense. Your interaction with external links or advertised third-party websites is governed by the privacy policies and terms of those respective providers.',
        'We do not endorse and are not responsible for the content, accuracy, or practices of external websites linked from informational pages or advertisements.',
      ],
    },
    {
      id: 'liability-and-changes',
      heading: '6. Service Changes, Limitation of Liability & Contact',
      paragraphs: [
        `We reserve the right to update, modify, suspend, or discontinue any part of the website, supported languages, file size limits, or AI models at any time without prior notice. To the fullest extent permitted by applicable law, ${websiteName} and its maintainers shall not be liable for any direct, indirect, incidental, or consequential damages resulting from your use of or inability to use the service, or from reliance on any automated translation.`,
        `We may revise these Terms & Conditions periodically by posting an updated version on this page with a revised date. Continued use of the site after changes are posted constitutes acceptance of the revised terms. If you have questions about these terms, contact ${contactEmail}.`,
      ],
    },
  ];

  const handleCopyToClipboard = async (text: string, target: 'terms' | 'email') => {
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

  const fullTermsText = [
    `Terms & Conditions — ${websiteName}`,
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
    <article className="mx-auto w-full max-w-[820px] px-4 sm:px-6 py-6 sm:py-8" aria-labelledby="terms-heading">
      <header className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-5 sm:p-6 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--green)]">
            <FileCheck2 size={16} strokeWidth={2} aria-hidden="true" />
            <span>Last Updated: {LAST_UPDATED}</span>
          </span>

          <button
            type="button"
            onClick={() => handleCopyToClipboard(fullTermsText, 'terms')}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--green)] hover:text-[var(--green)] transition-colors w-full sm:w-auto"
            aria-label="Copy Terms & Conditions to clipboard"
          >
            {copiedTarget === 'terms' ? (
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

        <h1 id="terms-heading" className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)] mb-2.5 leading-tight">
          Terms &amp; Conditions
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--muted)] m-0">
          By accessing or using {websiteName}, you agree to be bound by these Terms &amp; Conditions. Please read them
          carefully before using our translation, voice, camera OCR, and file tools.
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
          data-ad-slot="terms-top-responsive"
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
              <h2 id={section.id} className="text-lg font-bold text-[var(--ink)] mb-2.5 mt-0">
                {section.heading}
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

              {section.id === 'liability-and-changes' && (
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
            {index === 2 && (
              <aside
                aria-label="Advertisement"
                className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--soft)] p-3 text-center"
              >
                <p className="m-0 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Advertisement
                </p>
                <div
                  className="min-h-[100px] w-full flex items-center justify-center text-xs text-[var(--muted)]"
                  data-ad-slot="terms-mid-responsive"
                >
                  <span>In-Article Ad Placement</span>
                </div>
              </aside>
            )}
          </React.Fragment>
        ))}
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

export default Terms;
