// Mede desempenho real (rAF) numa partida IA x IA: node tools/perf.mjs [segundos] [--mobile] [--stage id]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const PW = process.env.PLAYWRIGHT || '/Users/gousero/Abiente Dev/pystickmagery/node_modules/playwright';
const { chromium } = require(PW);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const secs = Number(args[0] && !args[0].startsWith('--') ? args[0] : 20);
const mobile = args.includes('--mobile');
const si = args.indexOf('--stage');
const stage = si >= 0 ? args[si + 1] : 'temple';
const pi = args.indexOf('--chars');
const chars = pi >= 0 ? args[pi + 1].split(',') : ['ice', 'storm'];

const browser = await chromium.launch({ args: ['--enable-gpu-rasterization', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(mobile
  ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }
  : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const qi = args.indexOf('--q');
await page.goto(`file://${path.join(root, 'index.html')}?demo=1&skip=1&stage=${stage}&p1=${chars[0]}&p2=${chars[1]}${qi >= 0 ? '&q=' + args[qi + 1] : ''}`);
await page.waitForFunction(() => window.GAME);
const res = await page.evaluate(async (secs) => {
  const work = [], gaps = [];
  let last = 0;
  // mede o custo do quadro do jogo envolvendo o próprio laço
  const orig = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => orig((ts) => {
    const t0 = performance.now();
    cb(ts);
    work.push(performance.now() - t0);
    if (last) gaps.push(ts - last);
    last = ts;
  });
  await new Promise(r => setTimeout(r, secs * 1000));
  const sorted = a => a.slice().sort((x, y) => x - y);
  const pct = (a, p) => sorted(a)[Math.min(a.length - 1, Math.floor(a.length * p))];
  const avg = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
  return {
    frames: work.length, fps: 1000 / avg(gaps),
    workAvg: avg(work), workP95: pct(work, 0.95), workMax: Math.max(...work),
    slow: work.filter(w => w > 16.7).length,
    canvas: [Display.W, Display.H], quality: Display.quality,
    rounds: G.M.history.length, phase: G.M.phase, particles: Particles.n,
  };
}, secs);
await browser.close();
console.log(JSON.stringify(res, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)));
if (errors.length) console.log('ERROS:', errors.slice(0, 5));
