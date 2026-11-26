// Teste com teclado real (navegador, tempo real): para cada classe aperta, como um jogador, a mesma
// entrada 3 vezes em ritmos diferentes e confere se a sequência chega ao combo fluido.
// uso: node tools/teclado.mjs [classe|todas] [--ms 110,160,220]
// Sai com código 1 se alguma sequência não fechar as 3 etapas.
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { playwrightPath } from './pw-path.mjs';

const require = createRequire(import.meta.url);
const PW = playwrightPath();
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

// --luta <classe>@<cenário>[,...]: uma partida inteira contra a CPU, jogada pelo teclado real (tempo real), no cenário
// pedido com a regra de palco ligada (a chave vem ligada por padrão). Confere: sem erro de página, a regra ligada e
// andando, nenhum valor não finito, e a partida chega ao fim. (The Ocean Dawn; sem --luta, nada muda.)
if (args.includes('--luta')) {
  const fights = opt('--luta', 'levi@conves').split(',').map(s => s.split('@'));
  let bad = 0;
  for (const [cls, stage] of fights) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + root + `/index.html?p1=${cls}&p2=monk&stage=${stage}&nivel=${opt('--nivel', '2')}&skip=1`);
    await page.waitForFunction(() => window.GAME && window.GAME.G.M);
    await page.evaluate(() => {
      window.__luta = { pvv: 0, nan: 0, frames: 0 };
      const tick = () => {
        const M = window.GAME.G.M, L = window.__luta;
        if (M) {
          L.frames++; L.rule = M.ruleId; L.phase = M.phase; L.wins = M.wins.slice(); L.round = M.round;
          if (M.ruleS && ((M.ruleS.t || 0) > 0 || (M.ruleS.level || 0) > 0)) L.pvv++;
          if (M.fighters.some(F => !Number.isFinite(F.x) || !Number.isFinite(F.y) || !Number.isFinite(F.hp))) L.nan++;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    // jogador de teclado: anda até o rival e solta sequências de leve, chute e pesado; às vezes defende, pula ou especial
    const plan = [['KeyJ'], ['KeyJ'], ['KeyJ'], ['KeyL'], ['KeyL'], ['KeyL'], ['KeyK'], ['KeyI'], ['KeyW'], ['KeyJ'], ['KeyJ'], ['KeyK']];
    const t0 = Date.now(), limit = Number(opt('--max', '420')) * 1000;
    let i = 0, st;
    while (Date.now() - t0 < limit) {
      st = await page.evaluate(() => { const M = window.GAME.G.M, [A, B] = M.fighters; return { phase: M.phase, dx: B.x - A.x }; });
      if (st.phase === 'matchEnd') break;
      const toward = st.dx > 0 ? 'KeyD' : 'KeyA';
      if (Math.abs(st.dx) > 150) { await page.keyboard.down(toward); await page.waitForTimeout(160); await page.keyboard.up(toward); continue; }
      const step = plan[i++ % plan.length];
      if (i % 17 === 0) { await page.keyboard.down('KeyU'); await page.waitForTimeout(300); await page.keyboard.up('KeyU'); continue; }
      if (i % 23 === 0) { await page.keyboard.down('KeyO'); await page.waitForTimeout(60); await page.keyboard.up('KeyO'); }
      for (const k of step) await page.keyboard.press(k);
      await page.waitForTimeout(150);
    }
    const L = await page.evaluate(() => window.__luta);
    const ok = L.phase === 'matchEnd' && L.rule && L.pvv > 60 && !L.nan && !errors.length;
    if (!ok) bad++;
    console.log(`${ok ? 'ok' : 'FALHOU'}  ${cls} em ${stage}: regra ${L.rule || 'nenhuma'}, fase ${L.phase}, vitórias ${L.wins.join('×')}, ` +
      `${Math.round((Date.now() - t0) / 1000)} s, quadros com a regra andando ${L.pvv}, não finitos ${L.nan}` + (errors.length ? `, ERROS: ${errors.join(' | ')}` : ''));
    await page.close();
  }
  await browser.close();
  process.exit(bad ? 1 : 0);
}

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
