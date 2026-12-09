// おしらせ(まとめて宿題)の 見本の 画面を とる:node tools/rika/hwslides.js 出力先
// → 出力先/full1〜3.png と rects.json(切りぬく 四角。CSS px、×1.5 で 画像の px)。切りぬいて 780×500 に し、assets/ui/how_hw1〜3.webp に する
const pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const OUT = process.argv[2] || '/tmp';
(async () => {
  const b = await pw.chromium.launch();
  const pg = await (await b.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1.5 })).newPage();
  pg.on('pageerror', (e) => console.log('ERR', String(e)));
  await pg.goto('file://' + require('path').resolve('docs/index.html')); await pg.waitForTimeout(600);
  await pg.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  const open = async (g, u, k) => {
    await pg.evaluate(() => document.getElementById('btnHome')?.click());
    await pg.evaluate(({ g, u, k }) => { document.querySelector('[data-tab="grade"]')?.click(); [...document.querySelectorAll(`[data-grade="${g}"]`)].find((x) => x.offsetParent)?.click(); document.querySelector(`.home-units .uk[data-unit="${u}"][data-kind="${k}"]`)?.click(); }, { g, u, k });
    await pg.waitForTimeout(900);
  };
  // 画面ぜんたいを とって、あとで 切りぬく(出力先/rects.json に 切りぬく 四角)
  const rects = {};
  const shot = async (n, c) => { await pg.screenshot({ path: OUT + `/full${n}.png` }); rects[n] = c; require('fs').writeFileSync(OUT + '/rects.json', JSON.stringify(rects)); };
  await open(4, 'r4-07', 'figure');
  await pg.click('#hw-tab'); await pg.waitForTimeout(500);
  const box = async (sel) => pg.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  let r = await box('#hw-start'); 
  await shot(1, { x: Math.max(0, r.x - 10), y: Math.max(0, r.y - 20), width: 600, height: 385 });
  await pg.fill('#hw-n', '5'); await pg.click('#hw-go'); await pg.waitForTimeout(500);
  await pg.click('#hw-add'); await pg.waitForTimeout(500);
  r = await box('#hw-bar');
  await shot(2, { x: Math.max(0, r.x + r.w - 600 + 10), y: Math.max(0, r.y + r.h - 385 + 10), width: 600, height: 385 });
  await open(5, 'r5-02', 'figure'); await pg.click('#hw-add'); await pg.waitForTimeout(400);
  await open(6, 'r6-03', 'word'); await pg.click('#hw-add'); await pg.waitForTimeout(400);
  await pg.click('#hw-open'); await pg.waitForTimeout(600);
  r = await box('#hw-list');
  await shot(3, { x: Math.max(0, r.x - 10), y: Math.max(0, r.y - 10), width: 600, height: 385 });
  await b.close();
})();
