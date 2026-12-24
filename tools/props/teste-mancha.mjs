// Prova por que os sprites dos props vêm como data URL dentro de script (assets/props/<cenário>/<kind>.png.js).
// Abre uma página por file:// no Chromium e no WebKit do Playwright, desenha no canvas uma imagem carregada de
// arquivo e outra vinda de data URL, e tenta ler o canvas como faz o motor 4.0 (getImageData e texImage2D do WebGL).
// uso: node tools/props/teste-mancha.mjs   → imprime uma tabela; sai com código 1 se o data URL sujar o canvas
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { playwrightPath } from '../pw-path.mjs';

const require = createRequire(import.meta.url);
const PW = require(playwrightPath());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.join(root, 'out', 'props');
fs.mkdirSync(dir, { recursive: true });

// PNG 8×8 RGBA mínimo, escrito à mão (sem depender de canvas no Node)
function png8() {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(8, 0); ihdr.writeUInt32BE(8, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc(8 * (1 + 8 * 4));
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) raw.set([200, 120, 40, 255], y * 33 + 1 + x * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const pngBuf = png8();
fs.writeFileSync(path.join(dir, 'teste-mancha.png'), pngBuf);
fs.writeFileSync(path.join(dir, 'teste-mancha.html'), '<!doctype html><meta charset="utf-8"><body></body>');
const dataUrl = 'data:image/png;base64,' + pngBuf.toString('base64');

async function probe(page, src) {
  return page.evaluate(async (src) => {
    const img = new Image();
    await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error('não carregou')); img.src = src; });
    const cv = document.createElement('canvas'); cv.width = cv.height = 8;
    const c = cv.getContext('2d'); c.drawImage(img, 0, 0);
    const out = {};
    try { c.getImageData(0, 0, 1, 1); out.getImageData = 'ok'; } catch (e) { out.getImageData = e.name; }
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) out.webgl = 'sem webgl';
    else {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); out.webgl = gl.getError() === 0 ? 'ok' : 'erro gl'; } catch (e) { out.webgl = e.name; }
    }
    return out;
  }, src);
}

const rows = [];
let bad = false;
for (const name of ['chromium', 'webkit']) {
  let browser;
  try { browser = await PW[name].launch(); } catch (e) { rows.push([name, 'não abriu: ' + e.message.split('\n')[0]]); continue; }
  const page = await browser.newPage();
  await page.goto('file://' + path.join(dir, 'teste-mancha.html'));
  for (const [label, src] of [['arquivo (file://)', 'teste-mancha.png'], ['data URL', dataUrl]]) {
    let r;
    try { r = await probe(page, src); } catch (e) { r = { getImageData: 'falhou: ' + e.message, webgl: '-' }; }
    rows.push([name, label, r.getImageData, r.webgl]);
    if (label === 'data URL' && (r.getImageData !== 'ok' || r.webgl !== 'ok')) bad = true;
  }
  await browser.close();
}
for (const r of rows) console.log(r.join(' | '));
process.exit(bad ? 1 : 0);
