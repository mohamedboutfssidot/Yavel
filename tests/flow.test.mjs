import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/app.mjs';

test('selection gates the action, then the booking flow produces a ticket and a notification', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { ev, D, click, change } = app;
  const id = ev("S.find(x=>x.c==='hotel'&&!x.own&&acList(x).includes('book')).id");
  ev(`st.tab='home';st.detail=${id};render()`);

  // no selection yet: the action is dimmed and explains why
  click('[data-flow="book"]');
  assert.equal(ev('!!FL'), false, 'flow must not open without a selection');
  assert.ok(D.getElementById('yphint').textContent.length > 5);

  // pick an option (exclusive selection for this category)
  click(`[data-carts="${id}:0"]`);
  click(`[data-carts="${id}:1"]`);
  assert.deepEqual(Object.keys(ev(`CART[${id}]`)), ['1']);
  click('[data-flow="book"]');
  assert.equal(ev('!!FL'), true);

  // year / month / day pickers
  for (const sel of ['fl_y', 'fl_m', 'fl_d']) assert.ok(D.querySelector(`#fsheet #${sel}`), sel);
  const m = D.querySelector('#fsheet #fl_m');
  const other = [...m.options].map(o => o.value).find(v => v !== m.value);
  if (other) { change(m, other); assert.ok(D.querySelector('#fsheet .fl-dsum').textContent.length > 5); }

  ev("flAct({xf:'next'})");
  ev("FL.d.n='Test User';FL.d.ph='4155550100'");
  ev("flAct({xf:'next'})");
  assert.equal(ev('(st.tks||[]).length'), 1);
  assert.equal(ev('st.alog[0].k'), 'book');
  assert.ok(ev("tt(st.nt[0].m)").length > 5);
  assert.ok(D.querySelector('#fsheet [data-xf="tickets"]'), 'confirmation links to the ticket');

  click('#fsheet [data-xf="tickets"]');
  assert.equal(ev('st.tab'), 'notif');
  assert.equal(ev('st.nfl'), 'tk');
  assert.ok(D.querySelector('[data-tkcancel]'));
  click('[data-tkcancel]');
  assert.equal(ev('st.tks[0].status'), 'cx');
  assert.deepEqual(app.errors, []);
});

test('notification filters: all, actions, tickets, services', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { ev, D, click } = app;
  ev("st.tab='notif';render()");
  const chips = [...D.querySelectorAll('[data-nf]')].map(b => b.dataset.nf);
  assert.deepEqual(chips, ['all', 'act', 'tk', 'svc']);
  click('[data-nf="tk"]');
  assert.ok(D.querySelector('.empty'), 'empty state when there is no ticket');
  assert.deepEqual(app.errors, []);
});

test('directions open a page with modes and routes', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D, click } = app;
  const id = ev("S.find(x=>!x.own&&acList(x).includes('dir')).id");
  ev(`st.sw.loc=true;st.tab='home';st.detail=${id};render()`);
  click('[data-sinfo="1"]');
  click('[data-flow="dir"]');
  assert.equal(D.querySelectorAll('#fsheet [data-xf="dmode"]').length, 4);
  assert.ok(D.querySelector('#fsheet #dr_addr'));
  const links = [...D.querySelectorAll('#fsheet .fl-open a')].map(a => a.getAttribute('href'));
  assert.equal(links.length, 3);
  assert.ok(links[0].includes('google.com/maps'));
  assert.ok(links[1].includes('waze.com'));
  assert.equal(ev('st.alog[0].k'), 'dir');
  assert.deepEqual(app.errors, []);
});

test('pausing bookings hides booking, order and payment actions', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { ev, D } = app;
  const id = ev("S.find(x=>!x.own&&acList(x).includes('book')).id");
  ev(`ensureP(sv(${id}));sv(${id}).x=sv(${id}).x||{};sv(${id}).x.fs={off:1};st.tab='home';st.detail=${id};render()`);
  assert.equal(D.querySelectorAll('[data-flow="book"],[data-flow="order"],[data-flow="pay"]').length, 0);
});
