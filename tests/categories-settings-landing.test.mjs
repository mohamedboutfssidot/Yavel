import test from 'node:test';
import assert from 'node:assert/strict';
import { boot, wait } from './helpers/app.mjs';

const fakeGeo = (w, lat, lng) => Object.defineProperty(w.navigator, 'geolocation', { configurable: true, value: { getCurrentPosition: (ok) => ok({ coords: { latitude: lat, longitude: lng, accuracy: 10 } }) } });

for (const [market, target] of [['ma', 'mobile'], ['us', 'web']]) {
  test(`categories (${market}-${target}): tiles with counts, detail with filters, quick switch, back`, async () => {
    const app = await boot({ market, target });
    const { ev, D, click } = app;
    ev("st.scr='app';st.tab='cats';st.cc=null;render()");
    const tiles = [...D.querySelectorAll('.ctg-bento .bt[data-cc]')];
    assert.equal(tiles.length, ev('C.length'));
    for (const t of tiles) {
      const n = ev(`act().filter(s=>s.c==='${t.dataset.cc}').length`);
      assert.equal(t.querySelector('.ctg-n').textContent, String(n), 'count badge');
    }
    assert.ok(D.querySelector('.ctg-bento .bt.soon'));
    assert.ok(D.querySelector('.ctg-find[data-search]'));
    assert.ok(D.querySelectorAll('.chips .chip[data-pq]').length >= 3);
    click(`[data-cc="${tiles[0].dataset.cc}"]`);
    assert.ok(D.querySelector('.ctg-hero'));
    assert.equal(D.querySelectorAll('.ctg-f .nfc').length, 3);
    click('[data-fl="o"]');
    assert.equal(D.querySelector('.ctg-f .nfc.on').dataset.fl, 'o');
    assert.equal(D.querySelectorAll('.ctg-o .nfc').length, tiles.length - 1, 'every other category is one tap away');
    const other = D.querySelector('.ctg-o .nfc').dataset.cc;
    click(`.ctg-o [data-cc="${other}"]`);
    assert.equal(ev('st.cc'), other);
    click('.ctg-back');
    assert.ok(!ev('st.cc'));
    assert.ok(D.querySelector('.ctg-bento'));
    assert.deepEqual(app.errors, []);
  });

  test(`settings (${market}-${target}): profile card, quick settings, grouped rows with icons, search, sub pages`, async () => {
    const app = await boot({ market, target });
    const { ev, D, click, input } = app;
    ev("st.scr='app';st.tab='settings';st.sp=null;st.sq='';render()");
    assert.ok(D.querySelector('.sx-hero .av'));
    assert.equal(D.querySelectorAll('.sx-quick .sx-qt').length, 3);
    const groups = [...D.querySelectorAll('#setlist .sx-g')];
    assert.ok(groups.length >= 3);
    for (const r of D.querySelectorAll('#setlist .sx-row')) assert.ok(r.querySelector('.sx-ic svg') && r.querySelector('.sx-l b'), 'icon + label');
    // search
    input('sq', 'zzzzzzzz');
    assert.ok(D.querySelector('#setlist .empty .ic'));
    input('sq', '');
    assert.ok(D.querySelectorAll('#setlist .sx-row').length >= 5);
    // quick theme switch
    const before = ev('st.theme');
    click('.sx-qt[data-theme]');
    assert.notEqual(ev('st.theme'), before);
    // quick location tile asks for the real position (no geolocation in the test browser: reported, not crashed)
    click('.sx-qt[data-sw="loc"]');
    await wait(60);
    assert.ok(D.getElementById('ov').className.includes('on'));
    click('[data-locclose]');
    // preferences: visual theme cards
    ev("st.sp='prefs';render()");
    assert.equal(D.querySelectorAll('.sx-th').length, 2);
    assert.equal(D.querySelector('.sx-th.on').dataset.theme, ev('st.theme'));
    click('.sx-th:not(.on)');
    assert.equal(D.querySelector('.sx-th.on').dataset.theme, ev('st.theme'));
    if (target === 'mobile') assert.equal(D.querySelectorAll('.sx-card [data-lang]').length, 3);
    // privacy + notifications: grouped switches
    for (const sp of ['privacy', 'notifs', 'security', 'activity', 'help']) {
      ev(`st.sp='${sp}';render()`);
      assert.ok(D.querySelector('.ctg-back[data-sp=""]'), `${sp}: back pill`);
    }
    ev("st.sp='privacy';render()");
    assert.equal(D.querySelectorAll('.sx-card .sx-row .sw').length, 3);
    assert.deepEqual(app.errors, []);
  });
}

test('settings: the location tile reflects a real position and toggles it off', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D, click, w, wait: w8 } = app;
  fakeGeo(w, 31.634, -8.012);
  ev("st.scr='app';st.tab='settings';st.sp=null;render()");
  assert.equal(D.querySelector('.sx-qt[data-sw="loc"]').classList.contains('on'), false, 'default demo state is not a real position');
  click('.sx-qt[data-sw="loc"]');
  await w8(1500);
  assert.equal(ev('GEO.status'), 'found');
  ev('render()');
  assert.ok(D.querySelector('.sx-qt[data-sw="loc"]').classList.contains('on'));
  click('.sx-qt[data-sw="loc"]');
  assert.equal(ev('GEO.status'), 'idle');
  assert.deepEqual(app.errors, []);
});

test('web home: welcome card with stats, near-you list by distance, quick actions, location tip', async () => {
  const web = await boot({ market: 'us', target: 'web' });
  const { ev, D, w, wait: w8 } = web;
  ev("st.scr='app';st.tab='home';render()");
  assert.ok(D.querySelector('.hwx-welcome'));
  const nums = [...D.querySelectorAll('.hwx-stats button b')].map((b) => b.textContent);
  assert.equal(nums[0], String(ev('st.favs.size')));
  assert.equal(nums[2], String(ev('C.length')));
  assert.equal(D.querySelectorAll('.hwx-cats .chip[data-gocat]').length, ev('C.length'));
  const near = [...D.querySelectorAll('.hgl .cgrid')][0];
  assert.deepEqual([...near.querySelectorAll('.card')].map((c) => +c.dataset.open), Array.from(ev('act().slice().sort((a,b)=>a.d-b.d).slice(0,4).map(s=>s.id)')), 'closest first');
  assert.ok(D.querySelectorAll('.hwx-qa button').length >= 4);
  assert.ok(D.querySelector('.hwx-tip [data-locon]'), 'tip to enable location');
  fakeGeo(w, 37.7749, -122.4194);
  await ev('requestLocation()');
  ev('render()');
  assert.equal(D.querySelector('.hwx-tip'), null, 'tip is gone once located');
  assert.ok(D.querySelector('.hwx-loc.on'));
  assert.deepEqual(web.errors, []);
  const mob = await boot({ market: 'ma', target: 'mobile' });
  mob.ev("st.scr='app';st.tab='home';render()");
  assert.equal(mob.D.querySelector('.hwx-welcome'), null, 'the phone home keeps its own layout');
  assert.equal(mob.D.querySelector('.hwx-qa'), null);
});

for (const [market, label] of [['us', 'US website'], ['ma', 'Moroccan website']]) {
  test(`landing (${label}): nav with ranking, section labels, 8 features, stats, full FAQ, footer columns, hero suggestions`, async () => {
    const app = await boot({ market, target: 'web' });
    const { ev, D, click } = app;
    ev("st.scr='landing';render()");
    const L = D.getElementById('land');
    assert.ok(L.querySelector('#lnav [data-lgo="world"]'), 'Ranking is in the navigation');
    assert.ok(L.querySelectorAll('.lx-eb').length >= 5, 'section labels');
    assert.equal(L.querySelectorAll('.lx-grid .lcard').length, 8);
    assert.equal(L.querySelectorAll('.lsg .cu').length, market === 'us' ? 3 : 4, 'English-only site has no languages figure');
    assert.ok(L.querySelectorAll('.lfaq details').length >= 9);
    assert.match(L.querySelector('.lfaq').textContent, /location/i);
    assert.equal(L.querySelectorAll('.lx-fc').length, 3);
    assert.ok(L.querySelectorAll('.lx-fc [data-lgo]').length >= 6);
    const chips = [...L.querySelectorAll('.lx-try [data-lq]')];
    assert.equal(chips.length, 3);
    L.querySelector('.lx-try [data-lq]').click();
    assert.equal(ev('st.scr'), 'app');
    assert.equal(ev('st.tab'), 'search');
    assert.equal(ev('st.q'), chips[0].dataset.lq);
    assert.deepEqual(app.errors, []);
  });
}

test('new texts exist in English, French and Arabic', async () => {
  const keys = ['cc_other', 'st_quick', 'st_on', 'st_off', 'st_tap', 'hw_near', 'hw_near_s', 'hw_tip_t', 'hw_tip_s', 'lp_nav_feat', 'lp_try', 'lp_help', 'lp_fc_prod', 'lp_fc_help', 'lp_f7t', 'lp_f7', 'lp_f8t', 'lp_f8', 'lp_pt4', 'lp_pt5', 'lp_q6', 'lp_a6', 'lp_q7', 'lp_a7'];
  const app = await boot({ market: 'ma', target: 'mobile' });
  const seen = {};
  for (const lang of ['en', 'fr', 'ar']) {
    app.ev(`st.lang='${lang}';applyLang()`);
    seen[lang] = keys.map((k) => app.ev(`t('${k}')`));
    assert.ok(seen[lang].every((v, i) => v && v !== keys[i]), `${lang}: every key is translated`);
  }
  assert.ok(seen.fr.every((v, i) => v !== seen.en[i]) && seen.ar.every((v, i) => v !== seen.en[i]), 'fr / ar differ from en');
});
