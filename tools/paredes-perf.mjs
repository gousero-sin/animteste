// Paredes vivas: custo com GPU de verdade (Chromium com Metal; o padrão do Playwright rasteriza por software).
// Por cenário, quadro a quadro com o canvas forçado a terminar (getImageData): o tempo de CPU de drawWalls e o quadro
// inteiro, com as paredes novas e com as de antes (A/B/A). Os lutadores ficam perto da parede direita e a cada
// segundo um deles é arremessado nela, então a parede racha, solta lascas e treme durante a medida.
// uso: node tools/paredes-perf.mjs [quadros=600] [temple,lux,beco] [--sw]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { playwrightPath } from './pw-path.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(playwrightPath());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frames = Number(process.argv.find(a => /^\d+$/.test(a)) || 600);
const ids = (process.argv.find(a => /^[a-z,]+$/.test(a) && a !== '--sw') || 'temple,lux,beco').split(',');
const sw = process.argv.includes('--sw');

const BODY = `
  const cv = Display.ctx, flush = () => cv.getImageData(0, 0, 1, 1);
  const sorted = a => a.slice().sort((x, y) => x - y), avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const p95 = a => sorted(a)[Math.floor(a.length * 0.95)];
  const stat = a => ({ avg: avg(a), p95: p95(a), max: Math.max(...a) });
  const real = drawWalls, cpu = { ms: 0 };
  window.drawWalls = (ctx, st) => { const t0 = performance.now(); real(ctx, st); cpu.ms += performance.now() - t0; };
  const off = id => { const st = STAGES[id]; WALL_ART[id] = st.wall = st.basWall0.wall; st.wallEdge = st.basWall0.edge; basLive(st, null); };
  const on = id => extendStage(id, { walls: PAREDES_PALCO[id] });
  const out = {}, picos = [];
  for (const id of ids) {
    const run = (novas, n) => {
      if (novas) on(id); else off(id);
      GAME.start({ p1: 'ronin', p2: 'monk', stage: id, cpu: [null, null], skipIntro: true, seed: 7 });
      const [A, B] = G.M.fighters;
      A.x = 700; B.x = 930; GAME.run(90); // câmera assentada, folhas pintadas
      const frame = [], walls = [];
      for (let i = 0; i < n; i++) {
        if (i % 60 === 30) Object.assign(B, { x: 900, y: -120, vx: 1500, vy: -200, wb: true, wbUsed: false, st: 'juggle', stunT: 40 });
        if (i % 60 === 0) { A.x = 700; B.hp = B.hpMax; }
        if (i === Math.floor(n / 2) && novas) Paredes.onEvent({ type: 'superFlash', slot: 0, x: A.x, y: 0 }, G, id);
        GAME.run(1);
        cpu.ms = 0;
        const t0 = performance.now();
        GAME.render(); flush();
        frame.push(performance.now() - t0); walls.push(cpu.ms);
        if (cpu.ms > 1) picos.push([novas ? 'novas' : 'antes', i, +cpu.ms.toFixed(2), Biombo.bakes, novas ? Paredes.stateOf(1) : null]);
      }
      return { frame, walls, estado: novas ? [Paredes.stateOf(-1), Paredes.stateOf(1)] : null };
    };
    run(true, 60);
    const a = run(true, n), b = run(false, n), c = run(true, n);
    const fa = a.frame.concat(c.frame), wa = a.walls.concat(c.walls);
    out[id] = {
      paredesNovas: stat(wa), paredesAntes: stat(b.walls),
      quadroNovas: stat(fa), quadroAntes: stat(b.frame), diferencaQuadro: avg(fa) - avg(b.frame),
      estadoNoFim: c.estado,
    };
    on(id);
  }
  window.drawWalls = real;
  let par = 0, nPar = 0;
  const folhas = [];
  for (const [k, e] of Biombo.cache) if (k.startsWith('parede:')) { par += e.bytes; nPar++; folhas.push(k.replace(/^parede:/, '') + ' ' + e.cv.width + 'x' + e.cv.height + ' res ' + e.res.toFixed(2)); }
  return { frames: n, canvas: [Display.W, Display.H], biomboMB: Biombo.bytes / 1048576, paredesMB: par / 1048576, folhasParede: nPar, folhas, picos, out };
`;

const browser = await chromium.launch(sw ? {} : { channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '?manual=1');
await page.waitForFunction(() => window.GAME);
const res = await page.evaluate(new Function('arg', `const n = arg.n, ids = arg.ids; return (async () => { ${BODY} })();`), { n: frames, ids }).catch(e => ({ error: String(e) }));
const gpu = await page.evaluate(() => {
  const c = document.createElement('canvas').getContext('webgl');
  const d = c && c.getExtension('WEBGL_debug_renderer_info');
  return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'desconhecido';
});
await browser.close();
console.log(JSON.stringify({ gpu, sw, ...res }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1));
if (errors.length) console.log('ERROS:', errors.slice(0, 5));
