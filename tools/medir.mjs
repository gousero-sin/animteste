// Mede a fluidez do jogo de verdade (Chromium ou WebKit com a GPU do Mac), sem nenhuma captura de tela: um navegador só passa o
// elenco inteiro e todos os cenários em lutas curtas de CPU contra CPU e aponta a causa de cada travada.
// por padrão passa um terço das duplas (--parte 0, 1 ou 2; --cada 1 = todas): cerca de um minuto
// uso: node tools/medir.mjs [--secs 3.5] [--so a,b,c] [--palco id] [--saida out/meta/x.json] [--nivel 8] [--motor webkit] [--larg 1920 --alt 1080 --dpr 2] [--px 4200000 = teto de pixels]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { playwrightPath } from './pw-path.mjs';

const pw = createRequire(import.meta.url)(playwrightPath());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const secs = Number(opt('secs', 3)), cada = Number(opt('cada', 3)), level = Number(opt('nivel', 8));
const only = opt('so', ''), palco = opt('palco', ''), saida = opt('saida', path.join(root, 'out/meta/medida.json'));
const HITCH_MS = 40; // acima disso (mais de dois quadros perdidos) conta como travada

const motor = opt('motor', 'chromium');   // webkit = o motor do Safari (sem medida de memória)
const browser = motor === 'webkit' ? await pw.webkit.launch() : await pw.chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const page = await browser.newPage({ viewport: { width: Number(opt('larg', 1920)), height: Number(opt('alt', 1080)) }, deviceScaleFactor: Number(opt('dpr', 1)) });
const errors = new Map();
const note = m => errors.set(m, (errors.get(m) || 0) + 1);
page.on('pageerror', e => note('erro: ' + e.message));
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') note(m.type() + ': ' + m.text().slice(0, 200)); });

const t0 = Date.now();
await page.goto(`file://${root}/index.html`);
await page.waitForFunction(() => window.GAME, null, { timeout: 120000 });
const loadMs = Date.now() - t0;
if (opt('px', 0)) await page.evaluate(px => { Display.maxPixels = px; Display.resize(); }, Number(opt('px')));

const list = await page.evaluate(() => {
  // cada seção guarda o tempo gasto no quadro corrente; o laço de medição lê e zera
  const S = window.__S = { now: {}, on: false };
  const add = (k, ms) => { S.now[k] = (S.now[k] || 0) + ms; };
  const wrap = (obj, name, key) => {
    if (!obj || typeof obj[name] !== 'function') return;
    const f = obj[name];
    obj[name] = function (...a) { const t = performance.now(); try { return f.apply(this, a); } finally { add(key, performance.now() - t); } };
  };
  for (const n of ['stepMatch', 'aiInput', 'drawFighter', 'drawStageBack', 'startMatch', 'drawProjectiles', 'drawStageProps', 'drawFixtures', 'drawTrails', 'makeFighterView']) wrap(window, n, n);
  const objs = { Biombo: ['paint'], Relevo: ['draw', 'step', 'reset'], MatrixView: ['draw', 'step', 'reset'], Kairos: ['composite', 'step', 'reset'], HUD: ['draw'], Effects: ['draw', 'step'], Particles: ['draw', 'step'], Present: ['handle', 'frame'], Sound: ['sfx', 'play'], Music: ['start', 'update'], Som3D: ['frame', 'matchStart'], ScreenFX: ['draw'], Weather: ['drawBack', 'drawFront', 'update'], Decals: ['draw'] };
  for (const [o, names] of Object.entries(objs)) { let ob = null; try { ob = (0, eval)(o); } catch (e) { continue; } for (const n of names) wrap(ob, n, `${o}.${n}`); }
  for (const P of [WebGLRenderingContext.prototype, window.WebGL2RenderingContext && WebGL2RenderingContext.prototype]) for (const n of ['linkProgram', 'getProgramParameter', 'texImage2D', 'texSubImage2D', 'getProgramInfoLog']) wrap(P, n, 'gl.' + n);
  wrap(CanvasRenderingContext2D.prototype, 'getImageData', '2d.getImageData');
  wrap(BaseAudioContext.prototype, 'createBuffer', 'audio.createBuffer');
  const cvs = window.__cvs = { n: 0 }; const ce = document.createElement.bind(document);
  document.createElement = (t, ...a) => { if (t === 'canvas') { cvs.n++; add('novos canvas', 0.001); } return ce(t, ...a); };
  const D = window.__D = { rows: [], last: 0 };
  const orig = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => orig(ts => {
    const a = performance.now();
    S.now = {};
    cb(ts);
    D.rows.push([ts - (D.last || ts), performance.now() - a, S.now, G.M ? G.M.frame : 0, G.M ? `${G.M.phase}${G.M.cine ? ':cine' : ''} ${G.M.fighters.map(F => F.mv || F.st).join('/')}` : '', Display.quality]);
    D.last = ts;
  });
  return { roster: ROSTER_ORDER.slice(), stages: Object.keys(STAGES), gpu: (() => { const g = document.createElement('canvas').getContext('webgl'); const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })() };
});

const names = only ? only.split(',') : list.roster;
const pairs = [];
for (let i = 0; i < names.length; i += 2) pairs.push([names[i], names[(i + 1) % names.length]]);
if (!only) pairs.splice(0, pairs.length, ...pairs.filter((_, i) => i % cada === Number(opt('parte', 0)) % cada));
const stages = palco ? palco.split(',') : list.stages;
console.log(`${list.gpu} · carga ${loadMs} ms · ${list.roster.length} lutadores, ${list.stages.length} cenários · ${pairs.length} lutas de ${secs} s`);

const q = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);
const r1 = v => Math.round(v * 10) / 10;
const out = [], causes = {};
for (let i = 0; i < pairs.length; i++) {
  const [p1, p2] = pairs[i], stage = stages[i % stages.length];
  const t = await page.evaluate(async ({ p1, p2, stage, level }) => { const a = performance.now(); Screens.trans = null; Screens.go(FightScreen, { p1, p2, stage, cpu: ['aggressive', 'aggressive'], level, skipIntro: true, demo: true }); while (!Screens.trans || !Screens.trans.swapped || Screens.trans.curtain) await new Promise(r => setTimeout(r, 4)); __D.rows.length = 0; return performance.now() - a - 240; }, { p1, p2, stage, level });
  await page.waitForTimeout(secs * 1000);
  const { rows, heap, info } = await page.evaluate(() => ({ rows: __D.rows, heap: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0, info: { canvas: __cvs.n, biombo: Biombo.info(), quality: Display.quality } }));
  const settle = rows.slice(0, 20), play = rows.slice(1);
  const gaps = play.map(r => r[0]).sort((a, b) => a - b), work = play.map(r => r[1]).sort((a, b) => a - b);
  const hitches = rows.slice(1).map((r, k) => ({ gap: r1(r[0]), k: k + 1, r })).filter(h => h.gap > HITCH_MS).map(({ gap, k }) => {
    // a espera entre quadros paga o trabalho do quadro anterior (rAF): olha os dois
    const cand = [rows[k - 1], rows[k]].sort((a, b) => b[1] - a[1])[0];
    const top = Object.entries(cand[2]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v]) => `${n} ${r1(v)}`);
    return { gap, quadro: k, js: r1(cand[1]), top, fase: cand[4] };
  });
  const sec = {};
  for (const r of play) for (const [k, v] of Object.entries(r[2])) sec[k] = (sec[k] || 0) + v;
  const top = Object.entries(sec).map(([k, v]) => [k, v / play.length]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${v.toFixed(2)}`);
  for (const h of hitches) { const c = h.js > 25 ? h.top[0].split(' ')[0] : 'fora do JS (GPU/GC/sistema)'; (causes[c] = causes[c] || []).push(h.gap); }
  const row = { p1, p2, stage, inicioMs: r1(t), piorInicio: r1(Math.max(...settle.map(r => r[0]))), gapP50: r1(q(gaps, 0.5)), gapP95: r1(q(gaps, 0.95)), gapP99: r1(q(gaps, 0.99)), pior: r1(gaps[gaps.length - 1] || 0), jsP50: r1(q(work, 0.5)), jsP95: r1(q(work, 0.95)), jsP99: r1(q(work, 0.99)), atrasados: r1(100 * gaps.filter(g => g > 20).length / gaps.length), fps: r1(1000 * gaps.length / gaps.reduce((a, b) => a + b, 0)), travadas: hitches, topo: top, heapMB: Math.round(heap), canvas: info.canvas, biombo: info.biombo, qualidade: info.quality };
  out.push(row);
  console.log(`${String(i + 1).padStart(2)} ${(p1 + '×' + p2).padEnd(24)} ${stage.padEnd(11)} ini ${String(row.inicioMs).padStart(6)} fps ${String(row.fps).padStart(5)} atr ${row.atrasados}% js ${row.jsP50}/${row.jsP95}/${row.jsP99} pior ${String(row.pior).padStart(6)} trav ${hitches.length} heap ${row.heapMB} q${row.qualidade.toFixed(2)}${hitches.length ? '  « ' + hitches.slice(0, 2).map(h => `${h.gap}ms js${h.js} [${h.top.slice(0, 2).join(', ')}]`).join(' | ') : ''}`);
}
await page.evaluate(() => { if (window.gc) gc(); });
const tela = await page.evaluate(() => `${Display.W}x${Display.H}`);
const endHeap = await page.evaluate(() => (performance.memory ? performance.memory.usedJSHeapSize / 1048576 : 0));
await browser.close();
const mean = k => r1(out.reduce((a, r) => a + r[k], 0) / out.length);
const resumo = { gpu: list.gpu, cargaMs: loadMs, lutas: out.length, fps: mean('fps'), atrasados: mean('atrasados'), piorAtraso: Math.max(...out.map(r => r.atrasados)), jsP50: mean('jsP50'), jsP95: mean('jsP95'), piorJsP95: Math.max(...out.map(r => r.jsP95)), travadas: out.reduce((a, r) => a + r.travadas.length, 0), inicioMedio: mean('inicioMs'), inicioPior: Math.max(...out.map(r => r.inicioMs)), heapFinalMB: Math.round(endHeap), tela, causas: Object.fromEntries(Object.entries(causes).map(([k, v]) => [k, { n: v.length, pior: Math.max(...v) }])), erros: Object.fromEntries(errors) };
fs.mkdirSync(path.dirname(saida), { recursive: true });
fs.writeFileSync(saida, JSON.stringify({ resumo, lutas: out }, null, 1));
console.log(JSON.stringify(resumo, null, 1));
