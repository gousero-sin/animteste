// Capturas determinísticas do jogo (modo ?manual) em folha de contato, via Playwright.
// uso: node tools/shot.mjs <cenário> [saida.png] [--portrait] [--cols N] [--scale S] [--regra <id> | --regra 0]
// --regra <id> força a regra de palco em toda partida (src/main.js lê ?regra=); --regra 0 desliga
// Os cenários ficam em tools/scenarios.mjs (corpo JS executado na página com GAME, IN e shot()).
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { playwrightPath } from './pw-path.mjs';

const require = createRequire(import.meta.url);
const PW = playwrightPath();
const { chromium } = require(PW);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const name = args[0];
const out = args[1] && !args[1].startsWith('--') ? args[1] : path.join(root, 'out', `${name}.png`);
const portrait = args.includes('--portrait');
const cols = Number(opt('--cols', 3));
const scale = Number(opt('--scale', 0.5));
const motor = opt('--motor', null); // força um motor de vista (ex.: --motor 3) no elenco inteiro
const regra = opt('--regra', null);
const scenarios = (await import('./scenarios.mjs')).default;
const sName = name.split(':')[0], sArg = name.slice(sName.length + 1) || undefined;
const body = typeof scenarios[sName] === 'function' ? scenarios[sName](...(sArg ? sArg.split(':') : [])) : scenarios[sName];
if (!body) { console.error('cenário desconhecido:', name, Object.keys(scenarios).join(', ')); process.exit(1); }

const browser = await chromium.launch();
const page = await browser.newPage(portrait
  ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }
  : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('file://' + path.join(root, 'index.html') + '?manual=1' + (args.includes('--debug') ? '&debug=1' : '') + (motor ? '&motor=' + motor : '') + (regra ? '&regra=' + encodeURIComponent(regra) : ''));
await page.waitForFunction(() => window.GAME);
const data = await page.evaluate(async ({ body, cols, scale }) => {
  const frames = [];
  const cv = document.getElementById('game');
  const shot = (label) => {
    window.GAME.render(1);
    const c = document.createElement('canvas');
    c.width = Math.round(cv.width * scale); c.height = Math.round(cv.height * scale);
    const cx = c.getContext('2d', { willReadFrequently: true });
    cv.getContext('2d').getImageData(0, 0, 1, 1); // força o canvas principal a terminar o quadro
    cx.drawImage(cv, 0, 0, c.width, c.height);
    // guarda os pixels (cópias de canvas acelerado no headless às vezes saem vazias)
    frames.push({ data: cx.getImageData(0, 0, c.width, c.height), w: c.width, h: c.height, label });
  };
  const fn = new Function('shot', `return (async () => { ${body} })();`);
  await fn(shot);
  if (!frames.length) return null;
  const W = frames[0].w, H = frames[0].h;
  const n = Math.min(cols, frames.length), rows = Math.ceil(frames.length / n);
  const sheet = document.createElement('canvas');
  sheet.width = W * n; sheet.height = H * rows;
  const sx = sheet.getContext('2d', { willReadFrequently: true });
  frames.forEach((f, i) => {
    const x = (i % n) * W, y = Math.floor(i / n) * H;
    sx.putImageData(f.data, x, y);
    sx.fillStyle = 'rgba(0,0,0,0.62)'; sx.fillRect(x, y, Math.max(120, f.label.length * 10 + 16), 26);
    sx.fillStyle = '#ffe14d'; sx.font = '16px monospace'; sx.fillText(f.label, x + 8, y + 18);
    sx.strokeStyle = '#000'; sx.strokeRect(x + 0.5, y + 0.5, W - 1, H - 1);
  });
  return sheet.toDataURL('image/png');
}, { body, cols, scale });
await browser.close();
if (errors.length) console.error('ERROS NA PÁGINA:\n' + errors.join('\n'));
if (!data) { console.error('nenhum quadro capturado'); process.exit(1); }
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
console.log('ok', out);
