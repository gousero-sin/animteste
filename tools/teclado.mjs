// Teste com teclado real (navegador, tempo real): para cada classe aperta, como um jogador, a mesma
// entrada 3 vezes em ritmos diferentes e confere se a sequência chega ao combo fluido.
// uso: node tools/teclado.mjs [classe|todas] [--ms 110,160,220]
// Sai com código 1 se alguma sequência não fechar as 3 etapas.
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const PW = process.env.PLAYWRIGHT || '/Users/gousero/Abiente Dev/pystickmagery/node_modules/playwright';
const { chromium } = require(PW);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const pick = args[0] && !args[0].startsWith('--') ? args[0] : 'todas';
const gaps = opt('--ms', '110,160,220').split(',').map(Number);

// [nome, teclas seguradas, tecla tocada, golpe final esperado]
const TRIES = [
  ['J ×3', [], 'KeyJ', 'LC'], ['→ J ×3', ['KeyD'], 'KeyJ', 'LCF'], ['↓ J ×3', ['KeyS'], 'KeyJ', 'LCD'],
  ['↑ J ×3', ['KeyW'], 'KeyJ', 'LCU'], ['← J ×3', ['KeyA'], 'KeyJ', 'LCB'],
  ['L ×3', [], 'KeyL', 'KC'], ['→ L ×3', ['KeyD'], 'KeyL', 'KCF'], ['↓ L ×3', ['KeyS'], 'KeyL', 'KCD'],
  ['↑ L ×3', ['KeyW'], 'KeyL', 'KCU'], ['← L ×3', ['KeyA'], 'KeyL', 'KCB'],
];

const browser = await chromium.launch();
let fails = 0, total = 0;
const classes = pick === 'todas' ? null : [pick];
const ids = classes || await (async () => {
  const page = await browser.newPage();
  await page.goto('file://' + root + '/index.html?manual=1');
  await page.waitForFunction(() => window.GAME);
  const list = await page.evaluate(() => ROSTER_ORDER.slice());
  await page.close();
  return list;
})();
for (const cls of ids) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // modo treino: o teclado inteiro é do jogador 1 e o boneco fica parado
  await page.goto('file://' + root + `/index.html?p1=${cls}&p2=storm&p2cpu=0&training=1&skip=1`);
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    window.__seq = [];
    const tick = () => {
      const F = window.GAME.G.M.fighters[0];
      const last = window.__seq[window.__seq.length - 1];
      if (F.mv && (!last || last.mv !== F.mv || F.mf < last.mf)) window.__seq.push({ mv: F.mv, mf: F.mf });
      else if (last && F.mv === last.mv) last.mf = F.mf;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const place = () => page.evaluate(() => { const [A, B] = window.GAME.G.M.fighters; A.x = -50; B.x = 50; A.face = 1; B.face = -1; B.hp = B.hpMax; window.__seq = []; });
  const calm = () => page.evaluate(() => { const [A, B] = window.GAME.G.M.fighters; return ['idle', 'walk'].includes(A.st) && ['idle', 'walk', 'block'].includes(B.st) && A.y >= 0 && B.y >= 0; });
  console.log(`== ${cls}`);
  for (const gap of gaps) {
    const bad = [];
    for (const [name, hold, key, fin] of TRIES) {
      for (let w = 0; w < 40 && !(await calm()); w++) await page.waitForTimeout(100);
      await place(); await page.waitForTimeout(120); await place();
      for (const h of hold) await page.keyboard.down(h);
      for (let i = 0; i < 3; i++) { await page.keyboard.press(key); await page.waitForTimeout(gap); }
      await page.waitForTimeout(900);
      for (const h of hold) await page.keyboard.up(h);
      const seq = await page.evaluate(() => window.__seq.map(s => s.mv));
      total++;
      if (!seq.includes(fin)) { fails++; bad.push(`${name} (${seq.join(' › ') || 'nada'})`); }
    }
    console.log(`  ${gap} ms: ${TRIES.length - bad.length}/${TRIES.length}${bad.length ? '  falhou: ' + bad.join('; ') : ''}`);
  }
  if (errors.length) { fails++; console.log('  ERROS NA PÁGINA: ' + errors.join(' | ')); }
  await page.close();
}
await browser.close();
console.log(fails ? `${fails} de ${total} tentativas falharam` : `todas as ${total} tentativas chegaram ao combo fluido`);
process.exit(fails ? 1 : 0);
