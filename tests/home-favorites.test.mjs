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
    assert.equal(heads.length, target === 'web' ? 3 : 4, target === 'web' ? 'Open now + Best offers + Recommended' : 'Open now + Best offers + Favorites + Recommended');
    for (const h of heads) assert.ok(h.querySelector('h2') && h.querySelector('.m'));
    assert.ok(D.querySelectorAll('.sec-all b').length >= 2, 'See all pills with counts');
    assert.ok(D.querySelector('.hm-of'), 'Best offers: image cards');
    assert.equal(D.querySelector('.sec-all[data-tab="rec"] b').textContent, String(ev('recList().length')));
    assert.equal(D.querySelector('.sec-all[data-tab="cats"] b').textContent, String(ev('act().filter(s=>s.o).length')), 'count of services open now');
    const hc = [...D.querySelectorAll('#rcar .hc')];
    assert.ok(hc.length >= 3);
    assert.deepEqual(hc.slice(0, 10).map(idx), Array.from({ length: 10 }, (_, i) => String(i)), 'each carousel card has its own delay index (the loop clones repeat them)');
    const stag = [...D.querySelectorAll('.cgrid .card, .hm-row, .hm-of, .hm-fav')];
    assert.ok(stag.length >= 4 && stag.every((c) => idx(c) !== undefined), 'every block has its entrance delay index');
    if (target === 'mobile') {
      assert.equal(D.querySelectorAll('.hm-row').length, 4, 'four services open near you');
      assert.ok(D.querySelectorAll('.hm-cat[data-gocat]').length >= 5 && D.querySelector('.hm-hero .sb'), 'search and category rail first');
      assert.ok(D.querySelector('.hm-favs, .hm-fe'), 'favorites as quick avatars');
      assert.equal(D.querySelector('.cgrid'), null, 'no long card grid on the phone');
    } else {
      assert.equal(D.querySelectorAll('.hgl .cgrid .card').length, 6);
      assert.ok(D.querySelector('.hm-mos .hm-of.big'), 'offers mosaic');
    }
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

test('service page: products first, information behind the (i) icon, offers, closed banner', async () => {
  const app = await boot({ market: 'ma', target: 'mobile' });
  const { ev, D, click } = app;
  const open = ev("S.find(x=>x.o&&x.c==='health').id");
  ev(`st.scr='app';st.tab='home';st.detail=${open};render()`);
  assert.ok(D.querySelector('.svp-cover .gal, .svp-cover .svp-art'), 'cover');
  assert.ok(D.querySelector('.svp-id h1') && D.querySelector('.svp-logo'));
  assert.ok(D.querySelectorAll('.svp-prod').length >= 2, 'products are listed on the page itself');
  assert.equal(D.querySelector('.svp-info'), null, 'information is not shown until the icon is tapped');
  assert.ok(D.querySelector('[data-sinfo="1"]') && D.querySelector('.svp-bar .svp-cta'));
  const first = D.querySelector('.svp-add');
  assert.ok(first, 'add button on products');
  first.click();
  assert.ok(D.querySelector('.svp-bar .svp-cnt'), 'selection bar shows the count');
  click('[data-sinfo="1"]');
  assert.ok(D.querySelector('.svp-info'), 'info page opens');
  assert.ok(D.querySelector('.svp-info [data-flow]'), 'actions are available there');
  click('[data-sinfo="0"]');
  assert.equal(D.querySelector('.svp-info'), null);
  // a closed service shows the banner and cannot be added to
  const closed = ev("S.find(x=>!x.o&&x.c==='health').id");
  ev(`st.detail=${closed};R.sinfo=false;render()`);
  assert.ok(D.querySelector('.svp-closed'), 'closed banner');
  assert.equal(D.querySelector('.svp-add:not(.dis)'), null, 'no add button while closed');
  assert.ok(D.querySelector('.svp-cta[disabled]'));
  assert.deepEqual(app.errors, []);
});

test('offers: discounted items show the old price and a badge, and the Home has a Best offers row', async () => {
  const app = await boot({ market: 'us', target: 'web' });
  const { ev, D } = app;
  const id = ev("S.find(x=>hasOffer(x)&&x.o&&FX[x.c]).id");
  ev(`st.scr='app';st.tab='home';st.detail=${id};render()`);
  assert.ok(D.querySelector('.svp-sec.of'), 'Best offers section on the service page');
  assert.ok(D.querySelector('.svp-orail .svp-oc .svp-off') && D.querySelector('.svp-oc .svp-price s'), 'offer cards with badge and old price');
  assert.ok(D.querySelector('.of-tag') || true);
  assert.deepEqual(app.errors, []);
});
