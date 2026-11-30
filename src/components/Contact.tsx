import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Copy, Mail, MessageSquare } from 'lucide-react';

interface ContactProps {
  websiteName?: string;
  contactEmail?: string;
  onBackToTranslator?: () => void;
}

interface ContactSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface FaqItem {
  question: string;
  answer: string;
}

export const Contact: React.FC<ContactProps> = ({
  websiteName = 'Language Translator',
  contactEmail = 'Azizme12345@gmail.com',
  onBackToTranslator,
}) => {
  const [contactTopic, setContactTopic] = useState('Bug Report');
  const [contactDevice, setContactDevice] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactNotice, setContactNotice] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const pageTitle = `Contact Us — ${websiteName}`;
  const metaDescription = `Contact ${websiteName} for support, bug reports, translation feedback, privacy questions, or feature requests.`;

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

  const sections: ContactSection[] = [
    {
      id: 'how-to-reach',
      heading: '1. How to Reach Support',
      paragraphs: [
        `You can reach us directly by email at ${contactEmail} or use the quick message composer above to prepare a structured support email in your mail app. Whether you are reporting a mobile layout issue, asking about Urdu or Arabic translation behavior, or inquiring about our policies, every message is reviewed carefully.`,
        'Our support inbox is the best place to share practical observations from real-world usage so we can resolve browser-specific quirks quickly.',
      ],
      bullets: [
        'Bug Reports & Technical Issues: Let us know if voice input, camera OCR, image upload, file loading, or audio playback did not behave as expected.',
        'Translation Feedback: Share examples where English, Urdu, or Arabic phrasing could be improved.',
        'Feature & Language Requests: Tell us which additional languages or workflow enhancements would help your daily work.',
        'Privacy & Policy Inquiries: Ask questions regarding our Privacy Policy, Terms & Conditions, or advertising disclosures.',
      ],
    },
    {
      id: 'helpful-details',
      heading: '2. Helpful Details to Include in Your Message',
      paragraphs: [
        'To help us investigate technical issues quickly without unnecessary back-and-forth, please include your browser name (for example, Chrome on Android or Safari on iPhone), your device type, the source and target languages selected, and which feature you were using when the issue occurred.',
        'If an error message appeared below the result box, copying the exact status line into your email makes diagnosing server or browser permission issues much faster. Please avoid sending confidential passwords, banking details, or private records in support emails.',
      ],
    },
    {
      id: 'quick-troubleshooting',
      heading: '3. Quick Troubleshooting Before Writing',
      paragraphs: [
        'Many common interruptions can be resolved in seconds inside your browser settings. Before sending a report, confirm that your internet connection is active, microphone permission is enabled for voice input, and uploaded images are sharp and under the 15MB limit.',
        'If you are loading a text document through the File button, verify that the file uses the .txt extension and is smaller than 1MB. For audio playback, check that your phone is not muted or in silent mode.',
      ],
    },
    {
      id: 'response-time',
      heading: '4. Expected Response Time',
      paragraphs: [
        'We monitor incoming messages regularly and aim to reply to support requests, bug reports, and general inquiries within 1 to 3 business days. Your email address and message content are used strictly to answer your request and troubleshoot reported issues.',
      ],
    },
  ];

  const faqs: FaqItem[] = [
    {
      question: 'My microphone is not capturing speech. What should I check first?',
      answer: 'Make sure microphone permission is allowed for this site in your browser address bar settings and close any other app currently using the microphone.',
    },
    {
      question: 'Why did my uploaded image fail to extract text?',
      answer: 'Confirm the image is under 15MB, clearly focused, and well lit. Blurry, heavily shadowed, or very low-resolution photos can make OCR text detection fail.',
    },
    {
      question: 'What file formats are supported by the File button?',
      answer: 'The File button supports plain text (.txt) files up to 1MB and standard image files up to 15MB.',
    },
  ];

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(contactEmail);
      } else {
        const temp = document.createElement('textarea');
        temp.value = contactEmail;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactMessage.trim()) {
      setContactNotice('Please enter your question or feedback before opening your email client.');
      return;
    }
    const subject = encodeURIComponent(`[${websiteName}] ${contactTopic}`);
    const body = encodeURIComponent(
      `Topic: ${contactTopic}\nDevice / Browser: ${contactDevice.trim() || 'Not specified'}\n\nMessage:\n${contactMessage.trim()}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setContactNotice(`Prepared your support email for ${contactEmail} in your default mail app.`);
  };

  return (
    <article className="mx-auto w-full max-w-[820px] px-4 sm:px-6 py-6 sm:py-8" aria-labelledby="contact-heading">
      <header className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-5 sm:p-6 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--green)]">
            <MessageSquare size={16} strokeWidth={2} aria-hidden="true" />
            <span>Support &amp; Feedback</span>
          </span>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--green)] hover:text-[var(--green)] transition-colors w-full sm:w-auto"
            aria-label="Copy support email to clipboard"
          >
            {copiedEmail ? (
              <>
                <Check size={16} strokeWidth={2.2} className="text-[var(--green)]" aria-hidden="true" />
                <span>Copied Email</span>
              </>
            ) : (
              <>
                <Copy size={16} strokeWidth={2} aria-hidden="true" />
                <span>Copy to Clipboard</span>
              </>
            )}
          </button>
        </div>

        <h1 id="contact-heading" className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)] mb-2.5 leading-tight">
          Contact Us
        </h1>
        <p className="text-[15px] leading-relaxed text-[var(--muted)] m-0">
          If you have questions, feedback, feature suggestions, or encounter an issue while using {websiteName}, we
          welcome your message. Sharing clear details helps us keep the translation experience fast and reliable.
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
          data-ad-slot="contact-top-responsive"
        >
          <span>Responsive Ad Placement</span>
        </div>
      </aside>

      <div className="grid gap-4">
        <section
          className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6"
          aria-label="Direct email and message composer"
        >
          <h2 className="text-lg font-bold text-[var(--ink)] mb-2 mt-0">Send Us a Message</h2>
          <p className="text-[14.5px] text-[var(--muted)] mb-4 mt-0 flex flex-wrap items-center gap-2">
            <span>Direct support email:</span>
            <a href={`mailto:${contactEmail}`} className="text-[var(--green)] font-semibold no-underline hover:underline">
              {contactEmail}
            </a>
          </p>

          <form className="grid gap-3" onSubmit={handleContactSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <label htmlFor="contactTopic" className="text-[13px] font-semibold text-[var(--ink)]">
                  Topic
                </label>
                <select
                  id="contactTopic"
                  value={contactTopic}
                  onChange={(e) => setContactTopic(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--ink)] text-sm"
                >
                  <option>Bug Report</option>
                  <option>Translation Feedback</option>
                  <option>Feature Request</option>
                  <option>Privacy or Terms Question</option>
                </select>
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="contactDevice" className="text-[13px] font-semibold text-[var(--ink)]">
                  Device &amp; Browser (optional)
                </label>
                <input
                  id="contactDevice"
                  type="text"
                  placeholder="e.g. Android Chrome, iPhone Safari"
                  value={contactDevice}
                  onChange={(e) => setContactDevice(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--ink)] text-sm"
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <label htmlFor="contactMessage" className="text-[13px] font-semibold text-[var(--ink)]">
                Message
              </label>
              <textarea
                id="contactMessage"
                placeholder="Describe your question, feedback, or the feature you were using…"
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                className="w-full min-h-[112px] p-3 border border-[var(--line)] rounded-xl bg-[var(--bg)] text-[var(--ink)] text-sm leading-relaxed resize-y"
              />
            </div>

            <div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl border-0 bg-gradient-to-br from-[var(--green)] to-[var(--green2)] text-white text-sm font-bold hover:opacity-95 transition-opacity w-full sm:w-auto"
              >
                <Mail size={16} strokeWidth={2} aria-hidden="true" />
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
                  data-ad-slot="contact-mid-responsive"
                >
                  <span>In-Article Ad Placement</span>
                </div>
              </aside>
            )}
          </React.Fragment>
        ))}

        <section
          className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:p-6"
          aria-labelledby="contact-faq-heading"
        >
          <h2 id="contact-faq-heading" className="text-lg font-bold text-[var(--ink)] mb-3 mt-0">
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

export default Contact;
