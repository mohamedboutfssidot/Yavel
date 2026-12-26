import test from 'node:test';
import assert from 'node:assert/strict';
import { boot, wait } from './helpers/app.mjs';

const touch = (w, type, x, y) => {
  const e = new w.Event(type, { bubbles: true });
  const pt = [{ clientX: x, clientY: y }];
  Object.defineProperty(e, type === 'touchend' ? 'changedTouches' : 'touches', { value: pt });
  w.document.dispatchEvent(e);
};

test('intro: six illustrated pages, each with dots, a footer button and its own artwork', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D } = app;
  const seen = [];
  for (let i = 0; i < 6; i++) {
    ev(`st.scr='onb';st.ob=${i};render()`);
    assert.equal(D.querySelectorAll('.ob-dot').length, 6);
    assert.equal(D.querySelectorAll('.ob-dot.on').length, 1);
    assert.equal(D.querySelector('.ob-dot.on').dataset.obgo, String(i));
    assert.ok(D.querySelector('.ob-foot [data-next]'), 'the next button lives in the footer, always visible');
    assert.ok(D.querySelector('.ob-title').textContent.length > 3);
    seen.push(['.ob-tile', '.ob-rank', '.ob-svc', '.ob-demo'].map((s) => D.querySelectorAll(s).length).join('/'));
  }
  assert.deepEqual(seen, ['6/0/0/0', '0/3/0/0', '0/0/1/0', '0/0/0/1', '0/0/0/1', '0/0/0/1'], 'one distinct illustration per page');
  assert.deepEqual(app.errors, []);
});

test('intro: next, dots, swipe and arrow keys move between pages (and Start leaves the intro)', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { ev, D, click, w } = app;
  ev("st.scr='onb';st.ob=0;render()");
  click('[data-next]');
  assert.equal(ev('st.ob'), 1);
  click('[data-obgo="0"]');
  assert.equal(ev('st.ob'), 0);
  touch(w, 'touchstart', 300, 400); touch(w, 'touchend', 180, 410); // swipe left = forward
  assert.equal(ev('st.ob'), 1);
  touch(w, 'touchstart', 100, 400); touch(w, 'touchend', 240, 405); // swipe right = back
  assert.equal(ev('st.ob'), 0);
  touch(w, 'touchstart', 300, 400); touch(w, 'touchend', 280, 600); // mostly vertical: ignored
  assert.equal(ev('st.ob'), 0);
  w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  assert.equal(ev('st.ob'), 1);
  click('[data-obgo="5"]');
  assert.equal(D.querySelector('.ob-next').textContent.trim(), ev("t('start')"));
  click('[data-next]');
  assert.equal(ev('st.scr'), 'login');
  assert.deepEqual(app.errors, []);
});

test('intro: in Arabic, swipe directions are mirrored', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, w } = app;
  ev("st.lang='ar';applyLang();st.scr='onb';st.ob=0;render()");
  touch(w, 'touchstart', 100, 400); touch(w, 'touchend', 240, 405); // right = forward in RTL
  assert.equal(ev('st.ob'), 1);
  assert.deepEqual(app.errors, []);
});

test('notifications: filter bar with count badges, New / Earlier groups, mark all as read', async () => {
  for (const [market, target] of [['ma', 'mobile'], ['us', 'web']]) {
    const app = await boot({ market, target });
    const { ev, D, click } = app;
    ev("st.scr='app';st.tab='notif';st.nfl='all';render()");
    const chips = [...D.querySelectorAll('.nfbar .nfc')];
    assert.deepEqual(chips.map((c) => c.dataset.nf), ['all', 'act', 'tk', 'svc']);
    assert.ok(chips.every((c) => c.querySelector('b') && /^\d+$/.test(c.querySelector('b').textContent)), 'each filter has a numeric badge');
    assert.equal(D.querySelectorAll('.nfc.on').length, 1);
    const unread = ev('unread()');
    assert.ok(unread > 0);
    assert.equal(D.querySelectorAll('.nfr.un').length, unread, 'unread rows are marked');
    assert.equal(D.querySelectorAll('.nf-grp').length >= 1, true);
    assert.ok(D.querySelector('[data-readall]'));
    click('[data-readall]');
    assert.equal(D.querySelectorAll('.nfr.un').length, 0);
    assert.equal(D.querySelector('[data-readall]'), null, 'nothing left to mark');
    assert.ok(D.querySelector('.nf-sub svg'), 'caught-up state');
    click('[data-nf="act"]');
    assert.equal(D.querySelector('.nfc.on').dataset.nf, 'act');
    assert.ok(D.querySelector('.empty'), 'friendly empty state for an empty filter');
    assert.deepEqual(app.errors, []);
  }
});

test('notifications: a new action shows up as an unread row with its type badge', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { ev, D, click } = app;
  const id = ev("S.find(x=>!x.own&&acList(x).includes('dir')).id");
  ev(`st.sw.loc=true;st.tab='home';st.detail=${id};render()`);
  click('[data-sinfo="1"]');
  click('[data-flow="dir"]');
  assert.equal(ev('st.alog[0].k'), 'dir');
  ev("st.detail=null;st.tab='notif';st.nfl='all';render()");
  const first = D.querySelector('.nf-list .nfr');
  assert.ok(first.classList.contains('un'));
  assert.ok(first.querySelector('.tb svg'), 'type badge');
  ev("st.nfl='act';render()");
  assert.equal(D.querySelectorAll('.nf-list .nfr').length, 1);
  assert.deepEqual(app.errors, []);
});
