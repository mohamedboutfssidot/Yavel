// Server-backed implementation of the small "sample" interface used by features/ai.js:
//   sm(prompt, opts) -> { text }      sm.json(prompt, opts) -> parsed JSON      sm.limits() -> { images }
// The Anthropic API key never reaches the browser: requests go to /api/ai (see functions/api/ai.js).
import { backendHealth, postJSON } from './api.js';

const blobToBase64 = blob =>
  new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve({ media_type: blob.type || 'image/jpeg', data: String(fr.result).split(',')[1] || '' });
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(blob);
  });

async function call(task, prompt, opts = {}) {
  const images = opts.images ? await Promise.all(opts.images.map(blobToBase64)) : [];
  const res = await postJSON('/api/ai', { task, prompt, tier: opts.modelTier || 'default', images }, { signal: opts.signal });
  return task === 'json' ? res.json : { text: res.text };
}

/** Returns a sample-compatible object when the backend has an AI key configured, otherwise null. */
export async function createServerSample() {
  const h = await backendHealth();
  if (!h || !h.ai) return null;
  const sm = (prompt, opts) => call('text', prompt, opts);
  sm.json = (prompt, opts) => call('json', prompt, opts);
  sm.limits = async () => ({ images: true });
  return sm;
}
