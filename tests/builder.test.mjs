import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/app.mjs';

const mockClaude = () => {
  const calls = [];
  const sm = async () => ({ text: 'Riad familial au coeur de la médina, avec petit-déjeuner inclus.' });
  sm.json = async (prompt) => {
    calls.push(prompt);
    if (/review a local-service listing/.test(prompt)) return ['Ajoutez une photo de couverture', 'Précisez le prix du petit-déjeuner'];
    return {
      name: 'Riad Yasmine', category: 'hotel', description: 'Riad familial de 6 chambres dans la médina de Marrakech.',
      address: '12 Derb Test, Médina', phone: '+212 524 00 00 00', email: 'contact@riad-yasmine.example', website: 'https://riad-yasmine.example',
      hours: '00:00 - 23:59', languages: ['fr', 'en'], payments: ['cash', 'card'], selection: 'one',
      items: [{ name: 'Chambre Double', price: 900, description: 'Lit queen', section: 0 }, { name: 'Suite', price: 1500, description: 'Terrasse', section: 1 }],
      actions: ['call', 'wa', 'dir', 'book'],
      booking: { mode: 'fixed', slots: [], maxGuests: 4, confirm: 'auto', aheadDays: 60, noticeDays: 1, closedWeekdays: [], depositPercent: 30 },
      instructions: 'Arrivée à partir de 14 h.', cancellation: 'Annulation gratuite jusqu’à 48 h avant.', missing: ['Prix du petit-déjeuner'],
    };
  };
  sm.limits = async () => ({ images: true });
  return { calls, claude: { use: async n => (n === 'sample' ? sm : null) } };
};

test('template + demo fill the builder and publishing creates a service with its rules', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D, click, change, input } = app;
  ev("st.tab='add';st.add=freshAdd();st.add.mode='form';render()");
  assert.equal(D.querySelectorAll('.blk').length, 6);
  assert.ok(D.getElementById('blk-about').classList.contains('open'));

  // validation: nothing filled yet
  ev("st.add.step=2;render()");
  click('[data-submit]');
  assert.ok(ev('Object.keys(st.add.err).length') > 0);
  assert.equal(ev('st.add.step'), 0, 'jumps back to the step with the missing fields');

  click('[data-tpl="demo"]');
  assert.ok(ev('itemsOf(st.add).length') >= 3);
  click('[data-ablko="info"]');
  change(D.getElementById('hrsf'), '08:30');
  change(D.getElementById('hrst'), '17:00');
  assert.equal(ev('st.add.hrs'), '08:30 - 17:00');

  click('[data-astep="1"]');
  click('[data-afs="mode:flex"]');
  input('a_fsfrom', '09:00');
  input('a_fsto', '12:00');
  click('[data-astep="2"]');
  click('[data-submit]');
  const id = ev('st.add.done');
  assert.ok(id >= 100);
  assert.equal(ev(`sv(${id}).x.fs.mode`), 'flex');
  assert.equal(ev(`sv(${id}).hrs`), '08:30 - 17:00');
  assert.deepEqual(app.errors, []);
});

test('fixed schedule per day: closed days leave the date list and slots follow the weekday', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D, click } = app;
  ev("st.tab='add';st.add=freshAdd();st.add.mode='form';st.add.cat='food';render()");
  click('[data-tpl="demo"]');
  click('[data-astep="1"]');
  click('[data-afs="mode:fixed"]');
  click('[data-afs="custom:t"]');
  click('[data-afs="wk:2"]'); // close Tuesday
  assert.equal(D.querySelectorAll('.wk-r').length, 7);
  click('[data-astep="2"]');
  click('[data-submit]');
  const id = ev('st.add.done');
  const days = ev(`flDates(sv(${id})).map(i=>new Date(Date.now()+i*864e5).getDay())`);
  assert.ok(!days.includes(2));
});

test('AI assistant (mocked Claude): draft, rewrite, review, publish', async () => {
  const { calls, claude } = mockClaude();
  const app = await boot({ market: 'ma', target: 'mobile', claude });
  const { ev, D, click, wait } = app;
  await ev('aiSample()');
  ev("st.tab='add';st.add=freshAdd();st.add.mode='ai';st.add.notes='Riad familial dans la médina, 6 chambres dès 900 MAD, tél +212 524 00 00 00';render()");
  click('[data-aigo]');
  await wait(250);
  assert.equal(ev('st.add.name'), 'Riad Yasmine');
  assert.equal(ev('st.add.cat'), 'hotel');
  assert.equal(ev('st.add.sm'), 'one');
  assert.equal(ev('itemsOf(st.add).length'), 2);
  assert.match(calls[0], /never invent/);
  assert.ok(D.querySelector('.ai-ban'), 'review banner');

  click('[data-ablko="about"]');
  click('[data-aidesc]');
  await wait(200);
  assert.match(ev('st.add.desc'), /Riad familial/);
  click('[data-astep="2"]');
  click('[data-aichk]');
  await wait(200);
  assert.equal(D.querySelectorAll('.pc ul li').length, 2);
  click('[data-submit]');
  assert.ok(ev('st.add.done') >= 100);
  assert.deepEqual(app.errors, []);
});

test('AI refusal (permission declined) is reported without breaking the form', async () => {
  const bad = async () => { throw { code: 'not_granted' }; };
  bad.json = bad; bad.limits = async () => ({});
  const app = await boot({ market: 'ma', target: 'mobile', claude: { use: async () => bad } });
  const { ev, D, click, wait } = app;
  await ev('aiSample()');
  ev("st.tab='add';st.add=freshAdd();st.add.mode='ai';st.add.notes='Café avec terrasse, thé 10 MAD, tajine 60 MAD';render()");
  click('[data-aigo]');
  await wait(200);
  assert.ok(D.getElementById('a_notes'), 'still on the AI screen');
  assert.ok(D.querySelector('[role="alert"]'));
});

test('without AI, the basic extraction still builds a draft', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D, click, wait } = app;
  await ev('aiSample()');
  ev("st.tab='add';st.add=freshAdd();st.add.mode='ai';st.add.notes='Café Test\\nThé à la menthe - 10\\nTajine poulet - 60\\n09:00 - 22:00\\n+212 524 11 22 33\\nhello@cafetest.example';render()");
  click('[data-aigo]');
  await wait(2600);
  assert.equal(ev('st.add.name'), 'Café Test');
  assert.equal(ev('itemsOf(st.add).length'), 2);
  assert.ok(D.querySelector('.blk'));
});

test('tickets and created listings survive a reload (localStorage, no database)', async () => {
  const first = await boot({ market: 'us', target: 'mobile' });
  const { ev, click } = first;
  // a ticket
  const id = ev("S.find(x=>x.c==='hotel'&&!x.own&&acList(x).includes('book')).id");
  ev(`st.tab='home';st.detail=${id};render();CART[${id}]={0:1};flOpen('book',${id})`);
  ev("flAct({xf:'next'})");
  ev("FL.d.n='Test User';FL.d.ph='4155550100'");
  ev("flAct({xf:'next'})");
  // a listing
  ev("st.detail=null;st.tab='add';st.add=freshAdd();st.add.mode='form';render()");
  click('[data-tpl="demo"]');
  click('[data-astep="2"]');
  click('[data-submit]');
  const listingId = ev('st.add.done');
  assert.ok(ev('saveUser()'));
  const stored = {};
  for (let i = 0; i < first.w.localStorage.length; i++) { const k = first.w.localStorage.key(i); stored[k] = first.w.localStorage.getItem(k); }
  assert.ok(Object.keys(stored).some(k => k.startsWith('yavel:us:user')));

  const second = await boot({ market: 'us', target: 'mobile', storage: stored });
  assert.equal(second.ev('(st.tks||[]).length'), 1);
  assert.ok(second.ev(`!!sv(${listingId})`), 'created listing restored');
  assert.ok(second.ev("st.nt.some(n=>n.ty==='act')"));
  assert.deepEqual(second.errors, []);
});
