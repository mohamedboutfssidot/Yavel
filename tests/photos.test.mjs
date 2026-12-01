import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/app.mjs';

const EXPECT = {
  ma: ['QuickRide Taxi', 'La Table de Zaid', 'Riad Lalla', 'Hammam Riad Bleu', 'Clean & Shine Marrakech'],
  us: ['Bay Ride Taxi', 'Mission Table', 'Marina Guesthouse', 'Fog City Spa', 'Bay Cleaning'],
};

for (const market of ['ma', 'us']) {
  test(`${market}: 19 demo services have their own photo and no photo is shared`, async () => {
    const app = await boot({ market, target: 'mobile' });
    const list = app.ev("S.filter(x=>x.photos&&x.photos.length).map(x=>typeof x.n==='string'?x.n:x.n.en)");
    assert.equal(list.length, 19);
    for (const n of EXPECT[market]) assert.ok(list.includes(n), `${n} has a photo`);
    assert.equal(app.ev("new Set(S.filter(x=>x.photos&&x.photos.length).map(x=>x.photos[0])).size"), 19);
    // the detail page shows the dedicated photo in its gallery
    const id = app.ev("S.find(x=>x.photos&&x.photos.length).id");
    app.ev(`st.tab='home';st.detail=${id};render()`);
    const img = app.D.querySelector('.gal img');
    assert.ok(img && img.src === app.ev(`sv(${id}).photos[0]`));
    assert.deepEqual(app.errors, []);
  });
}
