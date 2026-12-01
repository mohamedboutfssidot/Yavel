import { HttpError } from './http.js';

const bad = (code = 'invalid_payload') => { throw new HttpError(400, code); };

export const str = (v, max, { min = 0, required = false } = {}) => {
  if (v === undefined || v === null || v === '') { if (required) bad(); return ''; }
  if (typeof v !== 'string') bad();
  const s = v.trim();
  if (s.length > max || s.length < min) bad();
  return s;
};
export const num = (v, { min = 0, max = 1e9, def = 0 } = {}) => {
  if (v === undefined || v === null || v === '') return def;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) bad();
  return n;
};
export const oneOf = (v, list) => (list.includes(v) ? v : bad());

export const MARKETS = ['ma', 'us'];
export const KINDS = ['book', 'order', 'pay'];
export const AI_TASKS = ['text', 'json'];
export const AI_TIERS = ['quick', 'default'];
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function validateBooking(b) {
  if (!b || typeof b !== 'object') bad();
  const items = Array.isArray(b.items) ? b.items : bad();
  if (items.length > 30) bad();
  const ref = str(b.ref, 24, { min: 4, required: true });
  if (!/^[A-Za-z0-9-]+$/.test(ref)) bad();
  return {
    ref,
    kind: oneOf(b.kind, KINDS),
    market: oneOf(b.market, MARKETS),
    service: { id: num(b.service && b.service.id, { max: 1e7 }), name: str(b.service && b.service.name, 120, { required: true }) },
    items: items.map(i => ({ name: str(i && i.n, 80, { required: true }), qty: num(i && i.q, { min: 1, max: 99, def: 1 }), price: num(i && i.p, { max: 1e7 }) })),
    total: num(b.total, { max: 1e8 }),
    due: num(b.due, { max: 1e8 }),
    when: str(b.when, 120),
    guests: num(b.guests, { max: 100 }),
    mode: str(b.mode, 12),
    address: str(b.address, 200),
    contact: { name: str(b.contact && b.contact.name, 80), phone: str(b.contact && b.contact.phone, 30) },
    notes: str(b.notes, 500),
  };
}

export function validateListing(b) {
  if (!b || typeof b !== 'object') bad();
  const items = Array.isArray(b.items) ? b.items : [];
  if (items.length > 40) bad();
  return {
    market: oneOf(b.market, MARKETS),
    name: str(b.name, 80, { min: 2, required: true }),
    category: str(b.category, 20, { required: true }),
    description: str(b.description, 600),
    hours: str(b.hours, 40),
    address: str(b.address, 200),
    phone: str(b.phone, 30),
    email: str(b.email, 120),
    website: str(b.website, 200),
    items: items.map(i => ({ name: str(i && i.name, 80, { required: true }), price: num(i && i.price, { max: 1e7 }), description: str(i && i.description, 120), section: num(i && i.section, { max: 9 }) })),
    actions: b.actions && typeof b.actions === 'object' ? b.actions : null,
    selection: str(b.selection, 8),
    rules: b.rules && typeof b.rules === 'object' ? b.rules : {},
  };
}

export function validateAi(b) {
  if (!b || typeof b !== 'object') bad();
  const images = Array.isArray(b.images) ? b.images : [];
  if (images.length > 3) bad();
  return {
    task: oneOf(b.task, AI_TASKS),
    tier: oneOf(b.tier || 'default', AI_TIERS),
    prompt: str(b.prompt, 12000, { min: 5, required: true }),
    images: images.map(im => ({
      media_type: oneOf(im && im.media_type, IMAGE_TYPES),
      data: str(im && im.data, 1_400_000, { min: 20, required: true }),
    })),
  };
}
