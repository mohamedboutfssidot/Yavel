import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/app.mjs';

// Fakes navigator.geolocation inside the jsdom window.
const fakeGeo = (w, behaviour) => Object.defineProperty(w.navigator, 'geolocation', {
  configurable: true,
  value: { getCurrentPosition: (ok, err) => behaviour(ok, err) },
});
const at = (lat, lng) => (ok) => ok({ coords: { latitude: lat, longitude: lng, accuracy: 12 } });
const fail = (code) => (ok, err) => err({ code });

test('real position inside the covered area recomputes every distance', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { w, ev } = app;
  const before = ev('S.map(s=>s.d)');
  // about 3 km north of the Guéliz centre
  fakeGeo(w, at(31.6340 + 0.027, -8.0120));
  const status = await ev('requestLocation()');
  assert.equal(status, 'found');
  assert.equal(ev('GEO.status'), 'found');
  const after = ev('S.map(s=>s.d)');
  assert.equal(after.length, before.length);
  let changed = 0;
  after.forEach((d, i) => {
    assert.ok(Number.isFinite(d) && d >= 0.1, 'valid distance');
    assert.ok(Math.abs(d - before[i]) <= 3.2, `service ${i}: moved at most ~3 km (${before[i]} -> ${d})`);
    if (d !== before[i]) changed++;
  });
  assert.ok(changed > after.length / 2, 'most distances change with the position');
  // turning location off brings the demo distances back
  ev('clearLocation()');
  assert.deepEqual(ev('S.map(s=>s.d)'), before);
  assert.deepEqual(app.errors, []);
});

test('a position far from the demo city keeps demo distances and says so', async () => {
  const app = await boot({ market: 'ma', target: 'web' });
  const { w, ev, D } = app;
  const before = ev('S.map(s=>s.d)');
  fakeGeo(w, at(30.4278, -9.5981)); // Agadir
  assert.equal(await ev('requestLocation()'), 'far');
  assert.deepEqual(ev('S.map(s=>s.d)'), before);
  assert.ok(ev('GEO.km') > 200);
  ev("st.scr='loc';st.locState='far';render()");
  assert.match(D.body.textContent, /Guéliz/);
  assert.deepEqual(app.errors, []);
});

test('denied permission is reported on the location screen and can be retried', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { w, ev, D, click, wait } = app;
  fakeGeo(w, fail(1));
  ev("st.scr='loc';st.locState='ask';render()");
  click('[data-locallow]');
  await wait(50);
  assert.equal(ev('st.locState'), 'denied');
  assert.equal(ev('st.sw.loc'), 0);
  assert.ok(D.querySelector('[data-locallow]'), 'retry button is shown');
  // retry with a working GPS
  fakeGeo(w, at(31.6340, -8.0120));
  click('[data-locallow]');
  await wait(50);
  assert.equal(ev('st.locState'), 'found');
  assert.equal(ev('st.sw.loc'), 1);
  await wait(1600);
  assert.equal(ev('st.scr'), 'push', 'moves on after the position is found');
  assert.deepEqual(app.errors, []);
});

test('missing geolocation support is reported as unavailable, not as an error', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { w, ev } = app;
  Object.defineProperty(w.navigator, 'geolocation', { configurable: true, value: undefined });
  assert.equal(await ev('requestLocation()'), 'unavailable');
  assert.deepEqual(app.errors, []);
});

test('US market shows miles', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { w, ev } = app;
  fakeGeo(w, at(37.7749, -122.4194));
  assert.equal(await ev('requestLocation()'), 'found');
  const dMi = ev('S[0].d'), d0 = ev('S[0].d0');
  assert.ok(Math.abs(dMi - d0) < 0.2, `distance stays in miles (${d0} -> ${dMi})`);
});

test('both targets ask for the real position from the header, and only claim a place once they have one', async () => {
  for (const target of ['web', 'mobile']) {
    const app = await boot({ market: 'us', target });
    const { w, ev, D, click, wait } = app;
    ev("st.scr='app';st.tab='home';render()");
    assert.ok(D.querySelector('[data-locon]'), `${target}: header asks to enable location before any position`);
    fakeGeo(w, at(37.7749, -122.4194));
    click('[data-locon]');
    await wait(1800);
    assert.equal(ev('GEO.status'), 'found', `${target}: position found`);
    assert.equal(D.querySelector('[data-locon]'), null, `${target}: chip no longer asks once located`);
    assert.ok(D.querySelector('.tag.lc.on'), `${target}: located chip shown`);
    assert.deepEqual(app.errors, []);
  }
});

test('a far position shows the detected place name when the lookup answers', async () => {
  const app = await boot({ market: 'us', target: 'mobile' });
  const { w, ev, D, wait } = app;
  w.fetch = async () => ({ ok: true, json: async () => ({ city: 'Agadir', country: 'Morocco' }) });
  fakeGeo(w, at(30.4278, -9.5981));
  assert.equal(await ev('requestLocation()'), 'far');
  await ev('lookupPlace()');
  assert.equal(ev('GEO.place'), 'Agadir, Morocco');
  ev("st.sw.loc=1;st.scr='app';st.tab='home';render()");
  await wait(20);
  assert.match(D.querySelector('.tag.lc.on').textContent, /Agadir/);
  ev('clearLocation()');
  assert.equal(ev('GEO.place'), null);
});
