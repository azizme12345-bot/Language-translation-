const MODEL_OPTIONS = [
  { label: 'Gemini Flash Lite — fast', id: 'gemini-2.5-flash-lite' },
  { label: 'Gemini Flash — balanced', id: 'gemini-2.5-flash' },
  { label: 'Gemini 3 Flash — advanced', id: 'gemini-3-flash-preview' },
];
const ids = MODEL_OPTIONS.map(m => m.id);
const uniqueIds = new Set(ids);
console.log('Original IDs:', ids);
console.log('Unique IDs:', uniqueIds.size);
