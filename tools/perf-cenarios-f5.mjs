// Custo por quadro dos cenários da F5 (Mercado Noturno e Telhados da Cidade Proibida) com GPU de verdade.
// node tools/perf-cenarios-f5.mjs [quadros] [--despejo]
// Chromium com Metal, 1920×1080. A mesma luta IA × IA (mesmas sementes, golpes fortes sorteados e um final cinematográfico
// a cada 400 quadros) em blocos alternados: templo e convés (referências: o mais leve e um dos mais pesados de hoje),
// mercado e telhados. O custo é o QUADRO INTEIRO (render + getImageData, que obriga a GPU a terminar), não só a CPU das
// chamadas do cenário. Nos Telhados o crepúsculo passa antes pelos três momentos (as folhas do pôr do sol já pintadas).
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { playwrightPath } from './pw-path.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(playwrightPath());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frames = Number(process.argv.find(a => /^\d+$/.test(a)) || 600);
const tick = process.argv.includes('--despejo');

const BODY = `
  const cv = Display.ctx, flush = () => cv.getImageData(0, 0, 1, 1);
  const sorted = a => a.slice().sort((x, y) => x - y), avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const f = a => ({ avg: avg(a), med: sorted(a)[a.length >> 1], p95: sorted(a)[Math.floor(a.length * 0.95)], max: Math.max(...a) });
  const MB = b => b / 1048576;
  const bytesOf = pre => [...Biombo.cache.entries()].filter(([k]) => k.startsWith(pre)).reduce((s, [, e]) => s + e.bytes, 0);
  const ALVO = ['mercado', 'telhados'], REF = ['temple', 'conves'];
  const cpu = {}, out = {}, cpuOut = {};
  for (const id of [...ALVO, ...REF]) { out[id] = []; cpuOut[id] = []; }
  for (const id of ALVO) {
    const st = STAGES[id]; cpu[id] = 0;
    for (const fn of ['art', 'floor', 'front', 'step']) {
      const g = st[fn]; if (!g) continue;
      st[fn] = (...a) => { const t0 = performance.now(); const r = g(...a); cpu[id] += performance.now() - t0; return r; };
    }
    STAGE_ART[id] = st.art;
  }
  let peak = 0;
  const start = (stage, seed) => {
    GAME.start({ p1: 'ronin', p2: 'monk', stage, cpu: [null, null], skipIntro: true, seed });
    GAME.G.ai = [createAI(0, 'aggressive', 3, 6), createAI(1, 'chaotic', 4, 6)];
  };
  const block = async (stage, seed, len, keep) => {
    start(stage, seed);
    let s = seed; const rr = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < len; i++) {
      if (GAME.G.M.phase !== 'fight') start(stage, seed + i);
      const ev = rr() < 0.02 ? { type: 'hit', px: (rr() - 0.5) * 800, py: -120, big: 2, dir: 1, slot: 0, x: 0, y: 0 } : null;
      if (ev) { Kairos.onEvent(ev, GAME.G); STAGES[stage].onEvent && STAGES[stage].onEvent(ev, GAME.G); }
      if (i % 400 === 200) { const k = { type: 'cineFinal', ko: true, px: 0, py: -100, dir: 1, slot: 0 }; Kairos.onEvent(k, GAME.G); STAGES[stage].onEvent && STAGES[stage].onEvent({ ...k, type: 'hit', big: 2 }, GAME.G); }
      if (cpu[stage] !== undefined) cpu[stage] = 0;
      GAME.run(1);
      const t0 = performance.now();
      // --despejo: o tick que o jogo chama a cada quadro (screens.js) liga o despejo do cache; como os blocos trocam de
      // cenário a cada ~150 quadros, os quadros pagam repinturas que numa luta normal (um cenário só) não existem
      if (tick) Biombo.tick();
      GAME.render(); flush();
      const dt = performance.now() - t0;
      if (keep && i >= 30) { out[stage].push(dt); if (cpu[stage] !== undefined) cpuOut[stage].push(cpu[stage]); }
      peak = Math.max(peak, Biombo.bytes);
      if (i % 30 === 0) await new Promise(r => setTimeout(r, 0));
    }
  };
  // aquecimento: todas as folhas pintadas uma vez (nos Telhados, nos três momentos do entardecer)
  for (const k of [0, 0.5, 1]) { Alvorada.fixed = k; await block('telhados', 3, 40, false); }
  Alvorada.fixed = null;
  for (const id of ['temple', 'conves', 'mercado']) await block(id, 5, 60, false);
  const memoria = { aposAquecer: MB(Biombo.bytes), mercado: MB(bytesOf('mercado:')), telhados: MB(bytesOf('telhados:')), conves: MB(bytesOf('cnv')) };
  const len = Math.max(150, Math.round(n / 4));
  for (let r = 0; r < 4; r++) for (const id of ['temple', 'mercado', 'conves', 'telhados']) await block(id, 7 + r, len, true);
  const q = {}; for (const id in out) q[id] = f(out[id]);
  const diff = (a, b) => ({ avg: q[a].avg - q[b].avg, med: q[a].med - q[b].med, p95: q[a].p95 - q[b].p95 });
  return {
    quadros: out.mercado.length, canvas: [Display.W, Display.H], qualidade: Display.quality,
    quadro: q,
    custoSobreOTemplo: { mercado: diff('mercado', 'temple'), telhados: diff('telhados', 'temple'), conves: diff('conves', 'temple') },
    cpuDasChamadas: { mercado: f(cpuOut.mercado), telhados: f(cpuOut.telhados) },
    biombo: { orcamentoMB: BIOMBO_BUDGET / 1048576, folhasMB: memoria, picoTotalMB: MB(peak), info: Biombo.info(),
      maiores: [...Biombo.cache.entries()].filter(([k]) => /^(mercado|telhados):/.test(k)).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 8)
        .map(([k, e]) => k + ' ' + MB(e.bytes).toFixed(1) + ' MB ' + e.cv.width + 'x' + e.cv.height) },
  };
`;

const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '?manual=1');
await page.waitForFunction(() => window.GAME);
const res = await page.evaluate(new Function('a', `const n = a.n, tick = a.tick; return (async () => { ${BODY} })();`), { n: frames, tick }).catch(e => ({ error: String(e) }));
const gpu = await page.evaluate(() => {
  const c = document.createElement('canvas').getContext('webgl');
  const d = c && c.getExtension('WEBGL_debug_renderer_info');
  return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'desconhecido';
});
await browser.close();
console.log(JSON.stringify({ gpu, ...res }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1));
if (errors.length) console.log('ERROS:', errors.slice(0, 5));
