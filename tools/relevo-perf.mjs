// Custo do cenário 3D (Relevo) com a GPU real do Mac (Chromium + Metal): mede o quadro inteiro com e sem o 3D em
// cada cenário pedido. Uso: node tools/relevo-perf.mjs [cenário ...]   (sem argumentos: todos os que têm ficha)
// O Chromium padrão do Playwright rasteriza por software e mede ao contrário (ver docs/COMBOS.md §4f).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = require((await import('./pw-path.mjs')).playwrightPath());
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const all = [...html.matchAll(/src="src\/relevo\/([a-z0-9-]+)\.js"/g)].map(m => m[1]);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;

const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error' || /Relevo/.test(m.text())) errors.push(m.text()); });
await page.goto('file://' + path.join(root, 'index.html') + '?manual=1');
await page.waitForFunction(() => window.GAME);
const gpu = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl');
  const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'desconhecida';
});
console.log('GPU:', gpu);
const rows = [];
for (const id of ids) {
  const r = await page.evaluate(async id => {
    const cv = document.getElementById('game'), c2 = cv.getContext('2d');
    GAME.start({ p1: 'ronin', p2: 'monk', stage: id, cpu: ['aggressive', 'aggressive'], skipIntro: true, seed: 11 });
    const measure = n => {
      const t = [];
      for (let i = 0; i < n; i++) {
        GAME.run(1);
        const t0 = performance.now();
        GAME.render(1);
        c2.getImageData(0, 0, 1, 1); // espera a GPU terminar o quadro
        t.push(performance.now() - t0);
      }
      t.sort((a, b) => a - b);
      return { med: t[Math.floor(n / 2)], p90: t[Math.floor(n * 0.9)] };
    };
    measure(40); // aquece (folhas do Biombo, shaders)
    Settings.data.relevo = false; const off = measure(90);
    Settings.data.relevo = true; measure(20); const on = measure(90);
    let draws = 0;
    if (Relevo.cur) Relevo.cur.root.traverse(o => { if (o.visible && (o.isMesh || o.isSprite)) draws++; });
    return { id, off, on, draws, scale: Relevo.scale, off3d: Relevo.off, mounted: !!Relevo.cur };
  }, id);
  rows.push(r);
  const f = v => v.toFixed(2).padStart(6);
  console.log(`${id.padEnd(10)} sem 3D ${f(r.off.med)} ms (p90 ${f(r.off.p90)})   com 3D ${f(r.on.med)} ms (p90 ${f(r.on.p90)})   +${f(r.on.med - r.off.med)} ms   ${r.draws} desenhos${r.mounted ? '' : '  [NÃO MONTOU]'}${r.off3d ? '  [DESLIGOU POR CUSTO]' : ''}`);
}
await browser.close();
if (errors.length) { console.error('ERROS NA PÁGINA:\n' + errors.join('\n')); process.exitCode = 1; }
