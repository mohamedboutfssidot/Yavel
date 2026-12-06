import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/app.mjs';

const idx = (e) => (/--i:(\d+)/.exec(e.getAttribute('style') || '') || [])[1];
const ids = (D, sel) => [...D.querySelectorAll(sel)].map((e) => +e.dataset.open);

for (const [market, target] of [['ma', 'mobile'], ['us', 'web']]) {
  test(`home (${market}-${target}): shared section headers, staggered cards, "see all" pills with counts`, async () => {
    const app = await boot({ market, target });
    const { ev, D } = app;
    ev("st.scr='app';st.tab='home';render()");
    const heads = [...D.querySelectorAll('.sec-h')];
    assert.equal(heads.length, target === 'web' ? 3 : 2, target === 'web' ? 'Recommended + Near you + Favorites' : 'Recommended + Favorites');
    for (const h of heads) assert.ok(h.querySelector('h2') && h.querySelector('.m') && h.querySelector('.sec-all b'));
    assert.equal(D.querySelector('.sec-all[data-tab="rec"] b').textContent, String(ev('recList().length')));
    assert.equal(D.querySelector('.sec-all[data-tab="fav"] b').textContent, String(ev('st.favs.size')));
    const hc = [...D.querySelectorAll('#rcar .hc')];
    assert.ok(hc.length >= 3);
    assert.deepEqual(hc.slice(0, 10).map(idx), Array.from({ length: 10 }, (_, i) => String(i)), 'each carousel card has its own delay index (the loop clones repeat them)');
    const grids = [...D.querySelectorAll('.cgrid')];
    assert.ok(grids.length >= 1);
    for (const g of grids) {
      const cards = [...g.querySelectorAll('.card')];
      assert.ok(cards.length > 0 && cards.every((c, i) => idx(c) === String(Math.min(i, 10))), 'each list restarts its own stagger');
    }
    if (target === 'web') assert.equal(D.querySelectorAll('.cgrid').length >= 2, true, 'Near you + Favorites');
    // the layout difference between the phone and the website is kept
    assert.equal(D.querySelectorAll('.wcm').length, target === 'web' ? 1 : 0);
    assert.equal(D.querySelectorAll('.hgr').length, target === 'web' ? 1 : 0);
    assert.equal(D.querySelectorAll('.sb').length, 1);
    assert.deepEqual(app.errors, []);
  });

  test(`favorites (${market}-${target}): header badge, search field, sort control, category badges, ranked "most used"`, async () => {
    const app = await boot({ market, target });
    const { ev, D, click, input } = app;
    ev("st.scr='app';st.tab='fav';st.fv.q='';st.fv.cat=null;st.fv.sort='use';render()");
    const total = ev('favList().length');
    assert.ok(total >= 2, 'demo data has favorites');
    assert.equal(D.querySelector('.pg-badge b').textContent, String(total));
    assert.ok(D.querySelector('label.fq svg') && D.querySelector('label.fq #fq'));
    const seg = [...D.querySelectorAll('.fbar .fseg button')];
    assert.deepEqual(seg.map((b) => b.dataset.sort), ['use', 'rec', 'az']);
    assert.equal(D.querySelectorAll('.fbar .fseg button.on').length, 1);
    const chips = [...D.querySelectorAll('.fcats .nfc')];
    assert.equal(chips[0].querySelector('b').textContent, String(total), 'All badge = number of favorites');
    assert.equal(chips.slice(1).reduce((n, c) => n + +c.querySelector('b').textContent, 0), total, 'category badges add up');
    const ranks = [...D.querySelectorAll('.hc.hcs .rk')].map((e) => e.textContent);
    assert.deepEqual(ranks, ranks.map((_, i) => String(i + 1)), 'most used are ranked 1..n');
    assert.ok(ranks.length >= 2);
    // sort
    click('[data-sort="az"]');
    assert.equal(D.querySelector('.fbar .fseg button.on').dataset.sort, 'az');
    assert.deepEqual(ids(D, '#fres .card'), Array.from(ev("favList('az').slice(0,15).map(x=>x.s.id)")));
    assert.ok([...D.querySelectorAll('#fres .card')].every((c, i) => idx(c) === String(Math.min(i, 10))));
    // category filter
    const cat = chips[1];
    click(`[data-fcat="${cat.dataset.fcat}"]`);
    assert.equal(D.querySelectorAll('#fres .card').length, +cat.querySelector('b').textContent);
    assert.equal(D.querySelector('.hc.hcs'), null, '"most used" is hidden while filtering');
    assert.equal(D.querySelector('.fcats .nfc.on').dataset.fcat, cat.dataset.fcat);
    // search without any match: friendly empty state with an icon
    click('[data-fcat=""]');
    input('fq', 'zzzzzzzz');
    assert.ok(D.querySelector('#fres .empty .ic'));
    assert.deepEqual(app.errors, []);
  });
}

test('favorites: nothing saved shows an illustrated empty state, not a broken list', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D } = app;
  ev("st.favs.clear();st.scr='app';st.tab='fav';st.fv.q='';st.fv.cat=null;render()");
  assert.equal(D.querySelector('.pg-badge b').textContent, '0');
  assert.ok(D.querySelector('#fres .empty .ic'));
  assert.equal(D.querySelector('.hc.hcs'), null);
  assert.deepEqual(app.errors, []);
});
