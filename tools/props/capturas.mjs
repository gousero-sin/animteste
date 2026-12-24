// Capturas dos sprites de props (Playwright, modo ?manual do jogo).
// uso: node tools/props/capturas.mjs [folha|jogo|tudo] [--cenario temple,lava] [--webkit]
//   folha → out/props/folha.png (e out/props/folha-<cenário>.png): por prop, o canvas antigo (PRP_ART), o sprite em pé,
//           deitado (90°) e no meio do giro (45°, mistura de dois quadros), na escala de 3 px por unidade do mundo
//   jogo  → out/props/jogo-<cenário>.png nos 13 cenários (Mac: 1280×720 com devicePixelRatio 2) e out/props/jogo.png;
//           cada quadro tem o mesmo momento sem sprites (canvas antigo) e com sprites
// --webkit roda no WebKit do Playwright (o motor do Safari) em vez do Chromium.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { playwrightPath } from '../pw-path.mjs';

const require = createRequire(import.meta.url);
const PW = require(playwrightPath());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'out', 'props');
fs.mkdirSync(outDir, { recursive: true });

const args = process.argv.slice(2);
const modo = args[0] && !args[0].startsWith('--') ? args[0] : 'tudo';
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const TODOS = ['temple', 'storm', 'lava', 'abismo', 'beco', 'necropole', 'acrecao', 'lunar', 'recife', 'quebramar', 'conves', 'santuario', 'lux'];
const cenarios = opt('--cenario', null) ? opt('--cenario').split(',') : TODOS;
const engine = args.includes('--webkit') ? PW.webkit : PW.chromium;

async function abrir(dpr) {
  const browser = await engine.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: dpr });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // erros sempre; avisos só os nossos (o three.js e o driver de GL avisam coisas que não são dos props)
  page.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /prop|sprite/i.test(m.text()))) errors.push(m.text()); });
  await page.goto('file://' + path.join(root, 'index.html') + '?manual=1');
  await page.waitForFunction(() => window.GAME);
  return { browser, page, errors };
}

// espera os sprites de um cenário decodificarem (no máximo 8 s)
const ESPERAR = `async function esperar(st) {
  PropSprites.need(st);
  for (let i = 0; i < 160 && !PropSprites.ready(st); i++) await new Promise(r => setTimeout(r, 50));
  return PropSprites.ready(st);
}`;

async function folha() {
  const { browser, page, errors } = await abrir(1);
  const res = await page.evaluate(async ({ cenarios, ESPERAR }) => {
    const esperar = new Function(`${ESPERAR}; return esperar;`)();
    const S = 3, CW = 250, CH = 262, TOP = 30;
    const fundo = { temple: '#c9cede', storm: '#8e9aa4', lava: '#7a4a3a', abismo: '#bfb2dc', beco: '#bdb8b0', necropole: '#d8b888',
      acrecao: '#c88a68', lunar: '#b8bcc4', recife: '#8aa8c4', quebramar: '#8c9cb2', conves: '#7a88b0', santuario: '#5a4466', lux: '#4a3e66' };
    const out = {};
    for (const st of cenarios) {
      const ok = await esperar(st);
      const cat = STAGE_PROPS[st];
      const cv = document.createElement('canvas');
      cv.width = CW * 4 * cat.length; cv.height = CH;
      const c = cv.getContext('2d');
      c.fillStyle = fundo[st] || '#999'; c.fillRect(0, 0, cv.width, cv.height);
      cat.forEach((p, i) => {
        const cel = [['canvas', 'art', 0], ['sprite', 'spr', 0], ['deitado 90°', 'spr', Math.PI / 2], ['giro 45°', 'spr', Math.PI / 4]];
        cel.forEach(([rot, how, a], j) => {
          const x0 = (i * 4 + j) * CW;
          c.save();
          c.translate(x0 + CW / 2, TOP + (CH - TOP) / 2 + 6);
          c.scale(S, S);
          // mesmo caminho de drawStageProps: gira em volta do meio, origem no pé
          c.rotate(a); c.translate(0, p.h / 2);
          let drew = false;
          if (how === 'spr') drew = drawPropSprite(c, p.kind, { rot: a, stage: st, t: 0.4 });
          if (!drew) PRP_ART[p.kind](c, 0.4, { w: p.w, h: p.h });
          c.restore();
          if (how === 'spr' && !drew) { c.fillStyle = '#f00'; c.fillRect(x0 + 4, TOP, 10, 10); }
          c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x0, 0, CW, 22);
          c.fillStyle = j === 0 ? '#ffe14d' : '#9effa0'; c.font = '13px monospace';
          c.fillText(j === 0 ? `${p.kind} (canvas)` : rot, x0 + 6, 15);
          c.strokeStyle = 'rgba(0,0,0,0.35)'; c.strokeRect(x0 + 0.5, 0.5, CW - 1, CH - 1);
        });
      });
      out[st] = { ok, url: cv.toDataURL('image/png') };
    }
    return out;
  }, { cenarios, ESPERAR });
  await browser.close();
  const partes = [];
  for (const st of cenarios) {
    const arq = path.join(outDir, `folha-${st}.png`);
    fs.writeFileSync(arq, Buffer.from(res[st].url.split(',')[1], 'base64'));
    partes.push(arq);
    if (!res[st].ok) console.error(`folha: sprites de ${st} não ficaram prontos`);
  }
  if (errors.length) console.error('ERROS NA PÁGINA:\n' + [...new Set(errors)].join('\n'));
  return partes;
}

async function jogo() {
  const { browser, page, errors } = await abrir(2);
  const res = await page.evaluate(async ({ cenarios, ESPERAR }) => {
    const esperar = new Function(`${ESPERAR}; return esperar;`)();
    const cv = document.getElementById('game');
    const copia = () => { GAME.render(1); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };
    const out = {};
    for (const st of cenarios) {
      GAME.start({ p1: 'ronin', p2: 'monk', stage: st, cpu: [null, null], skipIntro: true, seed: 7 });
      HUD.ann.length = 0;
      const M = GAME.G.M;
      GAME.run(30);
      M.fighters[0].x = -170; M.fighters[1].x = 190;
      M.props.length = 0;
      const cat = STAGE_PROPS[st];
      const prs = cat.map((c, i) => { const pr = prpSpawnOne(M, [-360, 10, 360][i], i); pr.age = 200; return pr; });
      GAME.run(24); HUD.ann.length = 0;
      // um deitado no chão (como fica depois de quicar) e um no ar, girando
      prs[2].rot = Math.PI / 2;
      prs[1].y = -150; prs[1].rot = 0.85; prs[1].thrownBy = 0;
      const ok = await esperar(st);
      PropSprites.off = true; const a = copia();
      PropSprites.off = false; const b = copia();
      const W = a.width, H = a.height;
      const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H * 2;
      const sx = sheet.getContext('2d');
      sx.drawImage(a, 0, 0); sx.drawImage(b, 0, H);
      for (const [y, t] of [[0, 'canvas antigo'], [H, 'sprites do Blender']]) {
        sx.fillStyle = 'rgba(0,0,0,0.62)'; sx.fillRect(0, y + H - 44, 420, 44);
        sx.fillStyle = '#ffe14d'; sx.font = '26px monospace'; sx.fillText(`${st}: ${t}`, 12, y + H - 13);
      }
      // recorte do chão, só com sprites, na resolução real
      const crop = document.createElement('canvas'); crop.width = W; crop.height = Math.round(H * 0.5);
      crop.getContext('2d').drawImage(b, 0, Math.round(H * 0.42), W, crop.height, 0, 0, W, crop.height);
      out[st] = { ok, url: sheet.toDataURL('image/png'), crop: crop.toDataURL('image/jpeg', 0.9) };
    }
    return out;
  }, { cenarios, ESPERAR });
  await browser.close();
  const partes = [];
  for (const st of cenarios) {
    fs.writeFileSync(path.join(outDir, `jogo-${st}.png`), Buffer.from(res[st].url.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(outDir, `chao-${st}.jpg`), Buffer.from(res[st].crop.split(',')[1], 'base64'));
    partes.push(path.join(outDir, `chao-${st}.jpg`));
    if (!res[st].ok) console.error(`jogo: sprites de ${st} não ficaram prontos`);
  }
  if (errors.length) console.error('ERROS NA PÁGINA:\n' + [...new Set(errors)].join('\n'));
  return partes;
}

// junta imagens numa coluna (uma página do Chromium só para montar)
async function empilhar(arqs, destino, largura) {
  const browser = await PW.chromium.launch();
  const page = await browser.newPage();
  const urls = arqs.map(a => `data:image/${a.endsWith('.jpg') ? 'jpeg' : 'png'};base64,` + fs.readFileSync(a).toString('base64'));
  const url = await page.evaluate(async ({ urls, largura }) => {
    const ims = await Promise.all(urls.map(u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; })));
    const k = ims.map(i => largura / i.width);
    const H = ims.reduce((s, im, j) => s + Math.round(im.height * k[j]), 0);
    const c = document.createElement('canvas'); c.width = largura; c.height = H;
    const x = c.getContext('2d');
    let y = 0;
    ims.forEach((im, j) => { const h = Math.round(im.height * k[j]); x.drawImage(im, 0, y, largura, h); y += h; });
    return c.toDataURL('image/jpeg', 0.88);
  }, { urls, largura });
  await browser.close();
  fs.writeFileSync(destino, Buffer.from(url.split(',')[1], 'base64'));
}

if (modo === 'folha' || modo === 'tudo') {
  const p = await folha();
  if (cenarios.length > 1) await empilhar(p, path.join(outDir, 'folha.jpg'), 3000);
  console.log('ok folha', cenarios.length > 1 ? path.join(outDir, 'folha.jpg') : p[0]);
}
if (modo === 'jogo' || modo === 'tudo') {
  const p = await jogo();
  if (cenarios.length > 1) await empilhar(p, path.join(outDir, 'jogo.jpg'), 1600);
  console.log('ok jogo', cenarios.length > 1 ? path.join(outDir, 'jogo.jpg') : path.join(outDir, `jogo-${cenarios[0]}.png`));
}
