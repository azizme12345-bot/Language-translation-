export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PageContentData {
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  sections: GuideSection[];
  faqs: FaqItem[];
}

export const TOOL_PAGE_CONTENT: Record<'/' | '/urdu-to-english' | '/arabic-to-urdu', PageContentData> = {
  '/': {
    title: 'Online Language Translator',
    metaTitle: 'Online Language Translator · English, Urdu, Arabic & More',
    metaDescription:
      'Free online language translator for English, Urdu, Arabic, Hindi, Punjabi, French, and Spanish. Translate typed text, speech, camera photos, and text files.',
    intro:
      'Language Translator gives you a fast, focused workspace to translate everyday messages, documents, speech, and photos between English, Urdu, Arabic, Hindi, Punjabi, French, and Spanish without creating an account or installing heavy desktop software.',
    sections: [
      {
        heading: 'Four Ways to Enter Content for Instant Translation',
        paragraphs: [
          'Different situations call for different input methods. When you are reading an email or drafting a message, typing or pasting text directly into the workspace is the quickest option. When your hands are full or you are practicing pronunciation, microphone speech capture converts spoken words into text right inside your browser.',
          'For printed materials such as signboards, textbook pages, receipts, or screenshots shared on social media, you can take a live photo with your device camera or choose an existing image from your gallery. Our vision pipeline detects readable text in the picture, places the extracted original text in the source box, and displays the translated meaning immediately below.',
        ],
        bullets: [
          'Text and Clipboard Input: Type directly or tap Paste to bring copied sentences into the source box with automatic left-to-right or right-to-left formatting.',
          'Microphone Voice Input: Speak clearly in your selected source language; live browser speech recognition and Gemini audio transcription work together to capture your words.',
          'Camera and Gallery OCR: Snap street signs, menus, or handwritten notes under 15MB to extract visible text and translate it in a single step.',
          'Plain Text File Upload: Load .txt documents up to 1MB locally in your browser so longer notes can be reviewed and translated cleanly.',
        ],
      },
      {
        heading: 'Practical Tips for More Accurate Translations',
        paragraphs: [
          'Automated translation works best when the source sentence has clear context and standard punctuation. Short, incomplete fragments or heavy slang can occasionally have multiple valid interpretations across languages, especially between English and South Asian or Middle Eastern languages.',
          'If a sentence contains specialized medical, legal, or regional idioms, try splitting long paragraphs into shorter, complete thoughts and verify proper names after translation. You can also use the Listen button to hear how the translated output sounds aloud and check whether the phrasing feels natural.',
        ],
        bullets: [
          'Confirm that both the source and target language dropdowns match your text before clicking Translate / Analyze.',
          'Keep camera photos steady, sharp, and well lit so small characters and Urdu or Arabic diacritics are recognized reliably.',
          'Use the swap button between language selectors whenever you want to reverse the direction of a conversation.',
          'Switch between Gemini models in Settings if you want faster quick lookups or deeper handling of complex sentences.',
        ],
      },
      {
        heading: 'Supported Languages Across Desktop and Mobile',
        paragraphs: [
          'The workspace currently supports seven widely spoken languages: English, Urdu, Arabic, Hindi, Punjabi, French, and Spanish. Whenever Urdu or Arabic is active, the interface automatically switches text direction to right-to-left and applies clear Arabic-script typography so ligatures and punctuation remain comfortable to read on small phone screens as well as wide monitors.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is this online language translator free to use?',
        answer:
          'Yes. You can translate text, speak into the microphone, scan images, upload .txt files, and listen to audio playback for free without registering an account.',
      },
      {
        question: 'How does the camera and image translation feature work?',
        answer:
          'When you capture a photo or upload an image, it is sent securely to the server translation endpoint where Gemini vision extracts visible text and translates it into your chosen target language.',
      },
      {
        question: 'Can I install this translator on my phone like an app?',
        answer:
          'Yes. The site is configured as a Progressive Web App. Open the Settings drawer from the top-right menu button and tap Install App, or use your browser Add to Home Screen option.',
      },
      {
        question: 'Why does the microphone stop audio playback automatically?',
        answer:
          'To avoid echo and overlapping sound, starting the microphone automatically stops any active audio playback, and clicking Listen stops active microphone recording.',
      },
    ],
  },

  '/urdu-to-english': {
    title: 'Urdu to English Translator',
    metaTitle: 'Urdu to English Translator · Free Online Urdu Translation',
    metaDescription:
      'Translate Urdu text, spoken Urdu, camera photos, and notes into clear English online. Supports right-to-left Urdu script, voice input, and audio playback.',
    intro:
      'The Urdu to English Translator is tailored for anyone converting Urdu script, spoken phrases, or printed Urdu documents into natural, readable English. Opening this page automatically configures Urdu as your source language and English as your target language so you can start right away.',
    sections: [
      {
        heading: 'Built for Urdu Right-to-Left Script and Voice Input',
        paragraphs: [
          'Urdu combines flowing Nastaliq and Naskh letterforms with right-to-left punctuation, which often looks cramped inside generic text boxes. Here, selecting Urdu applies dedicated Noto Naskh Arabic web typography, generous line spacing, and automatic right-to-left alignment so joined characters, hamza marks, and numbers stay crisp and easy to proofread.',
          'If you do not have an Urdu keyboard enabled on your laptop or phone, you do not need to install extra input tools. Tap the Mic button and speak naturally in Urdu; the speech-to-text workflow transcribes your spoken Urdu into proper script, ready for instant English translation.',
        ],
        bullets: [
          'Automatic RTL Workspace: Typing or pasting Urdu aligns right-to-left while English translations display cleanly left-to-right.',
          'Urdu Speech Recognition: Dictate messages, phrases, or study notes in Urdu without switching system keyboard layouts.',
          'Printed Urdu OCR: Photograph Urdu newspaper clippings, forms, receipts, or signboards to extract and translate text into English.',
          'One-Tap Swap: Flip from Urdu to English back to English to Urdu whenever replying in a bilingual conversation.',
        ],
      },
      {
        heading: 'Who Uses Urdu to English Translation Every Day',
        paragraphs: [
          'Millions of speakers bridge Urdu and English across education, family life, travel, and international remote work. Students preparing assignments or reading English reference books frequently verify exact meanings of Urdu concepts, while professionals draft clear English emails from thoughts written first in Urdu.',
          'Travelers and overseas residents also rely on quick photo and voice translation when handling official notices, clinic forms, or everyday neighborhood conversations. Having listen, copy, and share actions right inside the result panel makes moving translated text into WhatsApp, email, or notes effortless.',
        ],
        bullets: [
          'Students and Researchers: Cross-check Urdu essays, vocabulary definitions, and bilingual study summaries.',
          'Workplace Communication: Turn rough Urdu drafts into polite, grammatically sound English replies for clients or colleagues.',
          'Travel and Relocation: Scan printed Urdu labels, travel itineraries, or correspondence quickly on mobile.',
          'Family Messaging: Help relatives read and answer English announcements accurately.',
        ],
      },
      {
        heading: 'Getting the Cleanest Urdu-to-English Output',
        paragraphs: [
          'Urdu conveys respect levels such as aap, tum, and tu, as well as gendered verb endings that English expresses differently. Writing complete sentences with proper spacing between words helps the translation engine preserve your intended tone—whether formal, friendly, or instructional.',
          'When scanning Urdu images, flat lighting without shadows across the page significantly improves character accuracy, especially for dense printed paragraphs or stylized headings.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can I speak in Urdu if I do not have an Urdu keyboard installed?',
        answer:
          'Yes. Tap the Mic button above the text box, allow microphone permission in your browser, speak clearly in Urdu, and tap Mic again when finished to transcribe and translate.',
      },
      {
        question: 'Can the translator read Urdu text from a photo or screenshot?',
        answer:
          'Yes. Use the Camera or Image button to upload a clear picture containing printed Urdu text under 15MB. The tool extracts the Urdu text and provides the English translation.',
      },
      {
        question: 'Can I switch back to English to Urdu on this same page?',
        answer:
          'Yes. Tap the swap button between the two language dropdowns at any time to switch between Urdu to English and English to Urdu.',
      },
      {
        question: 'Can I listen to the English translation aloud?',
        answer:
          'Yes. After translating, click the speaker button in the Translation panel to hear the English output spoken aloud.',
      },
    ],
  },

  '/arabic-to-urdu': {
    title: 'Arabic to Urdu Translator',
    metaTitle: 'Arabic to Urdu Translator · Free Online Translation Tool',
    metaDescription:
      'Translate Arabic text, spoken Arabic, and Arabic images into clear Urdu online. Features dual RTL layout, Noto Naskh Arabic typography, and voice playback.',
    intro:
      'The Arabic to Urdu Translator provides a dedicated bilingual workspace where both source and target boxes support right-to-left script. Opening this route automatically sets Arabic as the source language and Urdu as the target language for fast study, travel, and communication.',
    sections: [
      {
        heading: 'Dual Right-to-Left Arabic and Urdu Script Support',
        paragraphs: [
          'Arabic and Urdu share a historic calligraphic heritage yet differ significantly in vocabulary, grammar, and idiomatic usage. Many general web tools force Arabic or Urdu text into narrow left-to-right boxes, causing punctuation and numbers to jump out of order.',
          'On this page, both the Arabic input box and the Urdu output panel stay properly aligned right-to-left using Noto Naskh Arabic with comfortable line height. Vowel marks (harakat), parentheses, and multi-line Arabic paragraphs remain legible from mobile screens to desktop monitors.',
        ],
        bullets: [
          'Dual RTL Formatting: Smooth right-to-left alignment in both source Arabic and translated Urdu panels.',
          'Context-Aware Meaning: Translates Modern Standard Arabic as well as everyday phrases into natural, idiomatic Urdu rather than rigid word-by-word swaps.',
          'Arabic Camera & Image OCR: Capture signs, book pages, menus, or official documents in Arabic and read the Urdu translation immediately.',
          'Audio & Sharing Tools: Listen to the Urdu output or copy and share the translated text in a single tap.',
        ],
      },
      {
        heading: 'Common Scenarios for Arabic to Urdu Translation',
        paragraphs: [
          'Strong cultural, educational, and professional ties connect Arabic-speaking countries and Urdu-speaking communities worldwide. Workers and families living across the Gulf region frequently encounter Arabic notices, utility bills, workplace safety signs, and mobile alerts that they need to understand quickly in Urdu.',
          'Students of Arabic literature, Islamic studies, and classical texts also benefit from comparing Arabic passages side by side with clear Urdu wording, while travelers visiting Saudi Arabia, the UAE, Qatar, or neighboring countries use voice and camera tools to navigate airports, hotels, and markets.',
        ],
        bullets: [
          'Work and Residence in Gulf Countries: Understand Arabic letters, residency instructions, clinic prescriptions, and street directions in Urdu.',
          'Students and Learners: Study Arabic passages, vocabulary lists, and textbook explanations with instant Urdu meaning.',
          'Travel and Pilgrimage: Translate Arabic signs, menus, and spoken requests quickly from a phone browser.',
          'Document Review: Upload plain .txt notes containing Arabic text to translate larger excerpts cleanly.',
        ],
      },
      {
        heading: 'Tips for Accurate Arabic to Urdu Results',
        paragraphs: [
          'Arabic words can carry subtle variations depending on sentence structure and context, especially when short vowel marks are omitted. Providing a full phrase or complete sentence rather than an isolated root word helps the model choose the most accurate Urdu equivalent.',
          'For photographed Arabic pages, hold your camera parallel to the text and crop out cluttered backgrounds before uploading so the OCR step focuses cleanly on the Arabic lines.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does Arabic to Urdu translation support full right-to-left display?',
        answer:
          'Yes. Both the Arabic source box and the Urdu translation output automatically use right-to-left layout and Noto Naskh Arabic typography.',
      },
      {
        question: 'Can I translate Arabic text inside a photo or signboard into Urdu?',
        answer:
          'Yes. Tap Camera or Image, select a sharp photo containing Arabic writing, and the tool will extract the Arabic text and translate it into Urdu.',
      },
      {
        question: 'Can I use voice input to speak Arabic and get Urdu text?',
        answer:
          'Yes. Tap the Mic button, speak clearly in Arabic, and tap Mic again to transcribe your speech into Arabic text for Urdu translation.',
      },
      {
        question: 'Can I switch to Urdu to Arabic if I want to reply?',
        answer:
          'Yes. Click the swap button between the language dropdowns to flip from Arabic to Urdu into Urdu to Arabic at any time.',
      },
    ],
  },
};

export const INFO_PAGE_CONTENT: Record<'/about' | '/contact' | '/privacy-policy' | '/terms', PageContentData> = {
  '/about': {
    title: 'About Us',
    metaTitle: 'About Us — Language Translator',
    metaDescription:
      'Learn about Language Translator, our mission to make English, Urdu, and Arabic translation accessible across text, voice, camera OCR, and files.',
    intro:
      'Language Translator is a free online translation platform built to make communication between English, Urdu, Arabic, and other major languages straightforward, fast, and accessible directly in any modern web browser.',
    sections: [
      {
        heading: 'Our Story and Mission',
        paragraphs: [
          'Many people who read, write, or work across English, Urdu, and Arabic run into the same everyday friction: cluttered translation websites filled with distracting banners, broken right-to-left formatting, or complicated sign-up walls before a single sentence can be translated.',
          'We created Language Translator with a focused mission—to put a clean, reliable translation workspace right at the top of the screen so anyone on a budget smartphone, tablet, or office computer can understand and respond across languages within seconds.',
        ],
      },
      {
        heading: 'How Text, Voice, and Image OCR Work Together',
        paragraphs: [
          'Real-world communication rarely arrives as neat plain text. Sometimes you need to translate a paragraph copied from an email, while other times you are holding a printed receipt, listening to someone speak, or reading a screenshot sent by a relative.',
          'That is why our platform integrates multiple input modes into one unified workspace. Typed text is translated through server-side Gemini language models; spoken audio can be captured through browser speech recognition or secure server transcription; and camera photos or uploaded images go through visual text extraction (OCR) before being translated and optionally spoken aloud.',
        ],
        bullets: [
          'Direct Server Processing: Translation, image OCR, transcription, and voice synthesis run through dedicated backend endpoints rather than exposing API keys in the browser.',
          'Typography First: Dedicated Noto Naskh Arabic and right-to-left rendering ensure Urdu and Arabic scripts remain clear and readable.',
          'Lightweight Web App: Progressive Web App support and light/dark themes make daily use comfortable in any lighting condition.',
        ],
      },
      {
        heading: 'Who This Tool Is Built For',
        paragraphs: [
          'Language Translator serves a wide community of learners, families, travelers, and working professionals. Students use it to study vocabulary and verify bilingual assignments; overseas workers and travelers rely on quick Urdu and Arabic translations for signs, clinic notices, and forms; and small businesses bridge everyday client messages without expensive software subscriptions.',
          'We continuously refine translation quality, mobile touch ergonomics, and page speed while keeping every core feature—text translation, microphone speech input, camera OCR, plain text file loading, and spoken audio playback—completely free and open without login walls.',
        ],
        bullets: [
          'Bilingual Households & Families: Read school letters, travel announcements, and chat messages together in Urdu, Arabic, or English.',
          'Students & Language Learners: Compare phrasing, listen to pronunciation via audio playback, and practice spoken sentences with microphone input.',
          'Mobile-First Convenience: Clean above-the-fold layout, 2-column quick tools, and offline-ready PWA caching save time on any connection.',
        ],
      },
      {
        heading: 'Our Commitment to Simplicity and Clarity',
        paragraphs: [
          'Great utility tools respect your attention. Instead of burying the translation box beneath heavy banners or complicated menus, we keep the workspace uncluttered, contrast high for daylight reading, and navigation clear across desktop and mobile screens.',
          'Whenever we update supported Gemini models or add new language pairs, we prioritize accuracy in everyday phrasing, faithful proper nouns, and clean script rendering across both left-to-right and right-to-left languages.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Do I need to create an account to use Language Translator?',
        answer:
          'No. Every translation tool on the website works immediately without registration, logins, or subscriptions.',
      },
      {
        question: 'Which devices and browsers are supported?',
        answer:
          'Language Translator works in modern mobile and desktop browsers including Chrome, Safari, Edge, and Firefox, and can also be installed as a Progressive Web App.',
      },
      {
        question: 'How can I suggest a new language or improvement?',
        answer:
          'Visit our Contact Us page and send an email to Azizme12345@gmail.com with your suggestions or feedback.',
      },
    ],
  },

  '/contact': {
    title: 'Contact Us',
    metaTitle: 'Contact Us — Language Translator',
    metaDescription:
      'Contact Language Translator for support, bug reports, feedback, or feature requests. Reach us via email or our quick support composer.',
    intro:
      'If you have questions, feedback, feature suggestions, or encounter an issue while using Language Translator, we welcome your message. Sharing clear details helps us diagnose problems and keep the tool reliable for everyone.',
    sections: [
      {
        heading: 'How to Reach Support',
        paragraphs: [
          'You can reach us directly by email at Azizme12345@gmail.com or use the quick message composer below to prepare a structured support email in your mail app. Whether you are reporting a layout issue on mobile, asking about Urdu or Arabic translation behavior, or inquiring about our policies, every message is reviewed carefully.',
          'Our support inbox is the best place to share practical observations from real-world usage. Because the translator supports seven languages and multiple input tools across phones, tablets, and desktops, feedback from visitors helps us spot browser-specific quirks quickly.',
        ],
        bullets: [
          'Bug Reports & Technical Issues: Let us know if voice input, camera OCR, image upload, file loading, or audio playback did not behave as expected.',
          'Translation Feedback: Share examples where English, Urdu, or Arabic phrasing could be improved.',
          'Feature & Language Requests: Tell us which additional languages or workflow enhancements would help your daily work.',
          'Privacy & Policy Inquiries: Ask questions regarding our Privacy Policy, Terms & Conditions, or advertising disclosures.',
        ],
      },
      {
        heading: 'Helpful Details to Include in Your Message',
        paragraphs: [
          'To help us investigate technical issues quickly without unnecessary back-and-forth, please include a brief note covering your browser name (for example, Chrome on Android or Safari on iPhone), your device type, the source and target languages selected, and which feature you were using when the issue occurred.',
          'If an error message appeared below the result box, copying the exact status line into your email makes diagnosing server or browser permission issues much faster. Please avoid sending confidential passwords, banking details, government ID photos, or private personal records in support emails.',
        ],
      },
      {
        heading: 'Quick Troubleshooting Before Writing',
        paragraphs: [
          'Many common interruptions can be resolved in seconds right inside your browser settings. Before sending a report, confirm that your internet connection is active, microphone permission is enabled if you are using voice input, and uploaded images are sharp and under the 15MB limit.',
          'If you are loading a text document through the File button, verify that the file uses the .txt extension and is smaller than 1MB. For audio playback, check that your phone is not muted or stuck in silent mode.',
        ],
      },
      {
        heading: 'Expected Response Time',
        paragraphs: [
          'We monitor incoming messages regularly and aim to reply to support requests, bug reports, and general inquiries within 1 to 3 business days, depending on message volume. Your email address and message content are used strictly to answer your request and troubleshoot reported issues.',
        ],
      },
    ],
    faqs: [
      {
        question: 'My microphone is not capturing speech. What should I check first?',
        answer:
          'Make sure microphone permission is allowed for this site in your browser address bar settings and close any other app currently using the microphone.',
      },
      {
        question: 'Why did my uploaded image fail to extract text?',
        answer:
          'Confirm the image is under 15MB, clearly focused, and well lit. Blurry, heavily shadowed, or very low-resolution photos can make OCR text detection fail.',
      },
      {
        question: 'What file formats are supported by the File button?',
        answer:
          'The File button supports plain text (.txt) files up to 1MB and standard image files up to 15MB.',
      },
    ],
  },

  '/privacy-policy': {
    title: 'Privacy Policy',
    metaTitle: 'Privacy Policy — Language Translator',
    metaDescription:
      'Privacy Policy for Language Translator detailing how typed text, audio, camera images, browser localStorage, third-party Gemini AI, and AdSense cookies are handled.',
    intro:
      'Last updated: November 12, 2026. Your privacy matters to us. This Privacy Policy describes exactly what information is processed when you use Language Translator, how browser storage and third-party services work, and what choices you have.',
    sections: [
      {
        heading: '1. Information Collected or Processed',
        paragraphs: [
          'Language Translator does not require user registration, names, account passwords, or payment details. When you actively use a translation feature, only the content you submit for that request is processed:',
        ],
        bullets: [
          'Typed or Pasted Text: Sent to our translation endpoint solely to return the translated text in your chosen target language.',
          'Microphone Audio: When browser SpeechRecognition is supported, speech is processed locally by your browser; otherwise, recorded audio clips are sent temporarily to our transcription endpoint (/api/transcribe) to convert speech into text.',
          'Camera Photos and Uploaded Images: Images you select or capture (up to 15MB) are sent to our image analysis endpoint (/api/analyze-image) to extract visible text and translate it.',
          'Plain Text (.txt) Files: Read directly inside your browser via FileReader; only the resulting text is sent when you trigger translation.',
        ],
      },
      {
        heading: '2. How Information Is Used and Retained',
        paragraphs: [
          'Submitted text, audio, and image payloads are transmitted exclusively to our backend API routes (/api/translate, /api/transcribe, /api/analyze-image, and /api/tts) to fulfill your immediate request. We do not maintain user translation histories or permanently store your submitted text, audio recordings, or photos on our servers.',
          'Our server endpoints enforce basic IP-based rate limiting in temporary memory to protect the service from automated abuse and overload.',
        ],
      },
      {
        heading: '3. Local Browser Storage',
        paragraphs: [
          'Your web browser stores only lightweight interface preferences in localStorage—specifically your selected light or dark theme (`theme`) and your chosen app interface language (`app_language`)—along with standard Progressive Web App cache assets managed by the service worker (`sw.js`) for fast loading. API requests and sitemap/robots files are never cached by the service worker.',
        ],
      },
      {
        heading: '4. Third-Party Services, AI Processing, and Advertising Cookies',
        paragraphs: [
          'Our backend routes send translation, transcription, OCR, and text-to-speech payloads to the Google Gemini API using server-managed credentials so your results can be generated accurately. Please avoid submitting sensitive personal, medical, legal, or financial secrets.',
          'We also use Google AdSense to display advertisements that keep this service free. Google and its advertising partners may use cookies to serve ads based on your prior visits to this website or other sites. You can learn more about how Google manages ad data at https://policies.google.com/technologies/ads and opt out of personalized ads through Google Ads Settings or your browser cookie controls.',
        ],
      },
      {
        heading: '5. Data Security, Children’s Privacy, and Your Rights',
        paragraphs: [
          'All requests occur over standard encrypted HTTPS connections in production, and private API keys remain strictly on the server rather than in client-side JavaScript. This service is not directed to children under the age of 13, and we do not knowingly collect personal information from children under 13.',
          'Because we do not keep personal accounts or long-term translation logs, you can clear locally stored theme and language preferences at any time via your browser site-data settings. We may revise this Privacy Policy periodically by updating the date at the top of this page. For privacy questions, email Azizme12345@gmail.com.',
        ],
      },
    ],
    faqs: [],
  },

  '/terms': {
    title: 'Terms & Conditions',
    metaTitle: 'Terms & Conditions — Language Translator',
    metaDescription:
      'Terms & Conditions governing use of Language Translator, including acceptable use, automated AI translation accuracy disclaimer, availability, and liability.',
    intro:
      'Last updated: November 12, 2026. By accessing or using Language Translator, you agree to be bound by these Terms & Conditions. Please read them carefully before using our translation, voice, camera, and file tools.',
    sections: [
      {
        heading: '1. Free Service Provided "As Is"',
        paragraphs: [
          'Language Translator is provided free of charge on an "as is" and "as available" basis without warranties of any kind, whether express or implied. While we strive to keep translation, voice input, image OCR, and audio playback fast and dependable across browsers and mobile devices, we do not guarantee uninterrupted uptime or error-free operation.',
        ],
      },
      {
        heading: '2. Automated AI Translation Accuracy Disclaimer',
        paragraphs: [
          'All translations, speech transcriptions, optical character recognition (OCR) outputs from photos, and synthesized speech audio are generated automatically using AI models and browser APIs. Automated outputs can contain contextual errors, omissions, or mistranslations—particularly with idioms, regional dialects, technical terminology, or unclear images.',
          'You are solely responsible for reviewing and verifying translated content before relying upon it. This website must not be used as a substitute for certified human translators in legal contracts, immigration paperwork, medical advice, financial agreements, or safety-critical instructions.',
        ],
      },
      {
        heading: '3. Acceptable Use Policy',
        paragraphs: [
          'You agree to use Language Translator responsibly and only for lawful purposes. To protect service quality for all visitors, you must not:',
        ],
        bullets: [
          'Use automated bots, scrapers, or excessive scripted requests to bypass rate limits or overload our API endpoints.',
          'Attempt to probe, disrupt, reverse engineer, or gain unauthorized access to server infrastructure or credentials.',
          'Submit unlawful, harmful, or malicious payloads designed to interfere with normal operation.',
        ],
      },
      {
        heading: '4. Intellectual Property and User Content',
        paragraphs: [
          'You retain full ownership and responsibility for any original text, images, or files you submit for translation. By using the translation tools, you confirm that you have the right to process the content you enter and that doing so does not infringe any third-party copyright, privacy, or confidentiality obligation.',
          'The Language Translator website design, branding, code, and original informational guides remain the property of their respective maintainers and may not be copied, scraped, or republished wholesale as a competing service without permission.',
        ],
      },
      {
        heading: '5. Third-Party Services, Advertising, and Links',
        paragraphs: [
          'Translation, speech transcription, image OCR, and text-to-speech features rely on third-party AI infrastructure, while advertisements on the site may be served by Google AdSense. Your interaction with external links or advertised third-party websites is governed by the privacy policies and terms of those respective providers.',
          'We do not endorse and are not responsible for the content, accuracy, or practices of external websites linked from informational pages or advertisements.',
        ],
      },
      {
        heading: '6. Service Changes, Limitation of Liability, and Governing Terms',
        paragraphs: [
          'We reserve the right to update, modify, suspend, or discontinue any part of the website, supported languages, file size limits, or AI models at any time without prior notice. To the fullest extent permitted by applicable law, Language Translator and its maintainers shall not be liable for any direct, indirect, incidental, or consequential damages resulting from your use of or inability to use the service, or from reliance on any automated translation.',
          'We may revise these Terms & Conditions periodically by posting an updated version on this page with a revised date. Continued use of the site after changes are posted constitutes acceptance of the revised terms. If you have questions about these terms, contact Azizme12345@gmail.com.',
        ],
      },
    ],
    faqs: [],
  },
};
