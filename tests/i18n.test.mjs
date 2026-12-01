import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'i18n');
const load = lg => JSON.parse(fs.readFileSync(path.join(dir, `${lg}.json`), 'utf8'));
const en = load('en'), fr = load('fr'), ar = load('ar');

test('every interface key exists in English, French and Arabic', () => {
  const keys = Object.keys(en.ui).sort();
  assert.deepEqual(Object.keys(fr.ui).sort(), keys);
  assert.deepEqual(Object.keys(ar.ui).sort(), keys);
});

test('every extended key that has a French or Arabic text has the other one too', () => {
  const missing = Object.keys(en.x).filter(k => !(k in fr.x) || !(k in ar.x));
  assert.deepEqual(missing, [], `missing translations: ${missing.join(', ')}`);
});

test('no empty translation', () => {
  for (const d of [en, fr, ar]) {
    for (const group of [d.ui, d.x]) for (const [k, v] of Object.entries(group)) assert.ok(String(v).trim(), `empty text for ${k}`);
  }
});

test('markets override the same strings in all languages', async () => {
  for (const m of ['ma', 'us']) {
    const mod = await import(`../src/markets/${m}.js`);
    for (const lg of ['en', 'fr', 'ar']) assert.ok(mod.strings[lg].ui.km, `${m}/${lg} unit label`);
  }
});
