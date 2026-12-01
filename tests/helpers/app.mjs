// Test helper: bundles the app with esbuild (all modules exposed on window.__Y) and boots it in jsdom.
import esbuild from 'esbuild';
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const cacheDir = path.join(root, '.test-cache');
const pages = new Map();

export const wait = ms => new Promise(r => setTimeout(r, ms));

export async function page(market, target) {
  const key = `${market}-${target}`;
  if (pages.has(key)) return pages.get(key);
  execFileSync(process.execPath, [path.join(root, 'scripts', 'gen-debug.mjs')], { stdio: 'ignore' });
  fs.mkdirSync(cacheDir, { recursive: true });
  const out = path.join(cacheDir, `bundle-${key}.js`);
  await esbuild.build({
    entryPoints: [path.join(root, 'src/main.js')],
    bundle: true,
    format: 'iife',
    outfile: out,
    define: {
      'import.meta.env.VITE_MARKET': JSON.stringify(market),
      'import.meta.env.VITE_TARGET': JSON.stringify(target),
      'import.meta.env.VITE_EXPOSE': '1',
      'import.meta.env.VITE_API_BASE': '""',
    },
    loader: { '.webp': 'dataurl', '.jpg': 'dataurl', '.png': 'dataurl', '.css': 'empty' },
    logLevel: 'error',
  });
  const js = fs.readFileSync(out, 'utf8').replace(/<\/script>/g, '<\\/script>');
  const html = `<!DOCTYPE html><html lang="en" dir="ltr" data-theme="light"><head><meta charset="utf-8"><title>Yavel</title></head><body><div id="land"></div><div id="app"><header id="top" class="off"></header><main id="v"></main><aside id="dp"></aside><nav id="nav" class="off"></nav><div id="sheet"></div><div id="ov"></div></div><script>${js}</script></body></html>`;
  pages.set(key, html);
  return html;
}

/** Boots the app. `ev(code)` evaluates code with every module export and the runtime state (R) in scope. */
export async function boot({ market = 'us', target = 'web', claude, storage } = {}) {
  const html = await page(market, target);
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push(String((e.detail && e.detail.message) || e.message)));
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: 'https://example.test/',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = () => {};
      w.addEventListener('error', e => errors.push(e.message));
      if (claude) w.claude = claude;
      if (storage) for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
    },
  });
  const w = dom.window;
  const orig = w.eval.bind(w);
  const mods = () => w.__Y || {};
  const R = () => (w.__Y && w.__Y.__R) || {};
  w.__SCOPE = new Proxy({}, {
    has: (t, k) => typeof k === 'string' && !!w.__Y && (k in mods() || k in R()),
    get: (t, k) => (typeof k !== 'string' ? undefined : k in mods() ? mods()[k] : R()[k]),
    set: (t, k, v) => { if (k in mods() && !(k in R())) mods()[k] = v; else R()[k] = v; return true; },
  });
  const ev = c => orig('with(window.__SCOPE){' + c + '\n}');
  await wait(1300);
  const D = w.document;
  const click = sel => { const e = D.querySelector(sel); if (!e) throw new Error('missing element ' + sel); e.click(); };
  const input = (id, v) => { const e = D.getElementById(id); if (!e) throw new Error('missing #' + id); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); };
  const change = (el, v) => { el.value = v; el.dispatchEvent(new w.Event('change', { bubbles: true })); };
  ev("st.scr='app'");
  return { w, D, ev, errors, click, input, change, wait, // Windows stay open until the process ends (the runner uses --test-force-exit).
  close: () => {} };
}
