import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/app.mjs';

for (const [market, target, city] of [['us', 'web', 'San Francisco'], ['ma', 'mobile', 'Guéliz'], ['ma', 'web', 'Guéliz'], ['us', 'mobile', 'San Francisco']]) {
  test(`boots ${target} / ${market} without errors`, async () => {
    const app = await boot({ market, target });
    assert.deepEqual(app.errors, []);
    assert.equal(app.ev('YCC.cur'), market);
    assert.equal(app.ev('CITY'), city);
    assert.equal(app.ev('WEB'), target === 'web' ? 1 : 0);
    assert.ok(app.ev('S.length') > 100, 'demo catalogue is loaded');
    assert.equal(app.D.getElementById('land').innerHTML.length > 100, target === 'web', 'landing page only on the web target');
    for (const tab of ['home', 'search', 'fav', 'notif', 'partner', 'add']) app.ev(`st.detail=null;st.tab='${tab}';render()`);
    assert.deepEqual(app.errors, []);
    app.close();
  });
}
