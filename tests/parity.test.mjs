import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/app.mjs';

// Web and mobile built for the same market must show the same content.
test('web-us and mobile-us serve the same catalogue, prices, texts and languages', async () => {
  const web = await boot({ market: 'us', target: 'web' });
  const mob = await boot({ market: 'us', target: 'mobile' });
  const snap = (a) => a.ev("JSON.stringify([S.map(s=>[s.id,s.n,s.c,s.r,s.rv,s.d,s.p,s.q,s.g]),N.length,CITY,CITYFULL,MK.plans,MK.label])");
  assert.equal(snap(web), snap(mob));
  for (const lang of ['en', 'fr', 'ar']) {
    assert.equal(web.ev(`(st.lang='${lang}',t('tab_home')+'|'+t('loc_allow')+'|'+t('km'))`), mob.ev(`(st.lang='${lang}',t('tab_home')+'|'+t('loc_allow')+'|'+t('km'))`));
  }
  web.ev("st.lang='en'");
  assert.deepEqual(web.errors, []);
  assert.deepEqual(mob.errors, []);
});

test('the US website stays English-only', async () => {
  const web = await boot({ market: 'us', target: 'web' });
  assert.equal(web.ev('WEBEN'), 1);
  assert.equal(web.ev('st.lang'), 'en');
});

test('the Moroccan website renders in French and Arabic without errors', async () => {
  const web = await boot({ market: 'ma', target: 'web' });
  for (const lang of ['fr', 'ar', 'en']) {
    web.ev(`st.lang='${lang}';applyLang();st.scr='landing';render();st.scr='app';st.tab='home';render()`);
  }
  assert.deepEqual(web.errors, []);
});

test('the phone home screen has the same blocks as the website', async () => {
  const blocks = async (target) => {
    const app = await boot({ market: 'us', target });
    app.ev("st.scr='app';st.tab='home';render()");
    return ['.wcm', '.hgr', '.hgl', '.hsc', '.sb'].map((sel) => `${sel}:${app.D.querySelectorAll(sel).length}`).join(' ');
  };
  const web = await blocks('web');
  assert.match(web, /\.wcm:1/);
  assert.equal(await blocks('mobile'), web);
});
