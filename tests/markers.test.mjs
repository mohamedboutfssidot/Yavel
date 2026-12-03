import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { boot, wait } from './helpers/app.mjs';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

test('no unresolved @@Pn@@ marker from the single-file prototype is left in the source', () => {
  const left = walk('src').filter((f) => /\.(js|json|css|html)$/.test(f) && !f.endsWith('debug.js')).filter((f) => /@@P\d+@@/.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(left, []);
});

for (const [market, target, email, hours, chips, here, other] of [
  ['ma', 'mobile', 'mohamed@exemple.com', '07:00 - 23:00', '€€€€', 'Marrakech', 'Casablanca'],
  ['us', 'web', 'alex.morgan@example.com', '6:00 AM - 11:00 PM', '$$$$', 'San Francisco', 'New York'],
]) {
  test(`market values are applied (${market}): demo email, default hours, price range, devices`, async () => {
    const app = await boot({ market, target });
    const { D, ev, click, wait: w } = app;
    ev("st.scr='login';render()");
    assert.equal(D.querySelector('input.in[dir="ltr"]').value, email);
    assert.equal(ev('MK.defHrs'), hours);
    assert.ok(ev('MK.priceChips').includes(chips));
    ev("st.scr='app';st.tab='settings';st.sp=null;render()");
    click('[data-sp="security"]');
    await w(50);
    assert.ok(D.body.textContent.includes(here) && D.body.textContent.includes(other), 'the security page lists both devices');
    assert.deepEqual(app.errors, [], 'the security page opens without errors');
  });
}
