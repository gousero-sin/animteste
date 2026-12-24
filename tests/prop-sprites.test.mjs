// Sprites dos props pré-renderizados no Blender (src/fx/prop-sprites.js + assets/props/): registro e índice batem com o
// catálogo da simulação, o desenho cai no PRP_ART enquanto o sprite não chegou, as coordenadas casam com o PRP_ART
// (origem no pé, giro em volta do meio) e desenhar com sprites não muda nenhuma luta (impressão digital igual).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const ORCAMENTO = 3 * 1024 * 1024;   // bytes de todos os scripts de sprite juntos
const ORIGINAIS = ['temple', 'storm', 'lava', 'abismo', 'beco', 'necropole', 'acrecao', 'lunar', 'recife', 'quebramar', 'conves', 'santuario', 'lux'];

// ---------- contexto mínimo de vista ----------
const STUBS = `
var FXP = { events: {} }; var Particles = { burst() {} }; var PT = { SPARK: 1, SHARD: 2, DUST: 3 };
var Sound = { sfx() {} }; var Camera = { shake() {} };`;

// tamanho de um WebP/PNG em data URL (sem decodificar)
function imageSize(url) {
  const b = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
  if (url.startsWith('data:image/png')) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  const tag = b.toString('ascii', 12, 16);
  if (tag === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (tag === 'VP8L') { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) }; }
  if (tag === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  throw new Error('imagem desconhecida');
}

// carrega prop-sprites.js num contexto; scripts e imagens vêm do disco na hora (síncrono), ou ficam presos se pedido
function viewBundle({ withSim = false, hold = false, failImages = false } = {}) {
  const ctx = vm.createContext({ console });
  if (withSim) vm.runInContext(simFiles().map(read).join('\n;\n'), ctx, { filename: 'sim.js' });
  else vm.runInContext('const STAGE_PROPS = ' + JSON.stringify(simCatalog()) + '; const TAU = Math.PI * 2; const DT = 1 / 60;'
    + 'function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }', ctx);
  vm.runInContext(STUBS + '\n' + read('src/fx/props.js') + '\n;\n' + read('src/fx/prop-sprites.js'), ctx, { filename: 'vista.js' });
  const W = vm.runInContext('({ PropSprites, drawPropSprite, PRP_ART, drawStageProps: typeof drawStageProps === "function" ? drawStageProps : null })', ctx);
  const asked = [], waiting = [];
  W.PropSprites.io = {
    script(src, ok, fail) {
      asked.push(src);
      const run = () => {
        const f = path.join(root, src);
        if (!fs.existsSync(f)) { fail(new Error('não existe')); return; }
        vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: src });
        ok();
      };
      if (hold) waiting.push(run); else run();
    },
    image(url, ok, fail) {
      if (failImages) { fail(new Error('quebrada')); return; }
      ok({ ...imageSize(url), url });
    },
  };
  return { W, ctx, asked, flush: () => { for (const run of waiting.splice(0)) run(); } };
}

let catCache = null;
function simCatalog() {
  if (!catCache) {
    const ctx = vm.createContext({ console });
    catCache = JSON.parse(vm.runInContext(simFiles().map(read).join('\n;\n') + '\n;JSON.stringify(STAGE_PROPS)', ctx));
  }
  return catCache;
}

// ctx falso que acompanha a matriz e anota cada drawImage com os cantos já transformados
function fakeCtx() {
  let m = [1, 0, 0, 1, 0, 0], alpha = 1;
  const stack = [], draws = [];
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const pt = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const base = {
    draws,
    get globalAlpha() { return alpha; }, set globalAlpha(v) { alpha = v; },
    save() { stack.push([m, alpha]); },
    restore() { [m, alpha] = stack.pop(); },
    translate(x, y) { m = mul(m, [1, 0, 0, 1, x, y]); },
    rotate(a) { const c = Math.cos(a), s = Math.sin(a); m = mul(m, [c, s, -s, c, 0, 0]); },
    scale(x, y) { m = mul(m, [x, 0, 0, y, 0, 0]); },
    drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh) {
      const c = [pt(dx, dy), pt(dx + dw, dy), pt(dx + dw, dy + dh), pt(dx, dy + dh)];
      const xs = c.map(p => p[0]), ys = c.map(p => p[1]);
      draws.push({ sx, sy, sw, sh, alpha, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
    },
    createRadialGradient() { return { addColorStop() {} }; },
  };
  return new Proxy(base, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { if (k === 'globalAlpha') alpha = v; else t[k] = v; return true; } });
}

// desenha como drawStageProps: pé em (0,0), gira `rot` em volta do meio do prop
function drawAt(W, kind, h, rot, extra = {}) {
  const c = fakeCtx();
  c.translate(0, -h / 2); c.rotate(rot); c.translate(0, h / 2);
  const ok = W.drawPropSprite(c, kind, { rot, ...extra });
  return { ok, draws: c.draws };
}

function loadIndex() {
  let idx = null;
  vm.runInContext(read('assets/props/indice.js'), vm.createContext({ PropSprites: { index(m) { idx = m; } } }));
  return idx;
}

// ---------- registro ----------
test('o índice e os 39 sprites batem com o catálogo da simulação (cenário, kind, tamanho, quadros, pegada)', () => {
  const cat = simCatalog();
  const idx = loadIndex();
  // os 13 cenários originais têm que ter sprite; um cenário novo entra na conta quando o índice o listar
  const kinds = Object.entries(cat).filter(([st]) => ORIGINAIS.includes(st) || idx[st]).flatMap(([st, l]) => l.map(p => [st, p]));
  assert.ok(kinds.length >= 39, `${kinds.length} props com sprite`);
  let bytes = 0;
  for (const [st, p] of kinds) {
    const files = idx[st] || [];
    const file = files.find(f => f.split('.')[0] === p.kind);
    assert.ok(file, `${st}/${p.kind} está no índice`);
    const rel = `assets/props/${st}/${file}`;
    bytes += fs.statSync(path.join(root, rel)).size;
    const got = [];
    vm.runInContext(read(rel), vm.createContext({ PropSprites: { add: (...a) => got.push(a) } }));
    assert.equal(got.length, 1, `${rel} registra um sprite`);
    const [kind, meta, url] = got[0];
    assert.equal(kind, p.kind);
    assert.equal(meta.stage, st);
    assert.equal(meta.w, p.w); assert.equal(meta.h, p.h);
    assert.ok(/^data:image\/(webp|png);base64,/.test(url), `${kind}: data URL de imagem (canvas limpo por file://)`);
    const im = imageSize(url);
    assert.equal(meta.frames.length, 4, `${kind}: 4 quadros de rotação`);
    meta.frames.forEach((F, k) => {
      assert.ok(Math.abs(F.a - k * Math.PI / 2) < 1e-3, `${kind}: quadro ${k} em ${k * 90}°`);
      assert.ok(F.x >= 0 && F.y >= 0 && F.x + F.w <= im.w && F.y + F.h <= im.h, `${kind}: quadro ${k} dentro do atlas ${im.w}×${im.h}`);
      assert.ok(F.cx > 0 && F.cx < F.w && F.cy > 0 && F.cy < F.h, `${kind}: centro de giro dentro do quadro ${k}`);
    });
    const [gx, gy] = meta.grip;
    assert.ok(Math.abs(gx) <= p.w / 2 + 2 && gy <= 0 && gy >= -p.h - 6, `${kind}: pegada (${gx}, ${gy}) dentro da caixa do prop`);
    for (const g of meta.glow) assert.ok(g.r > 0 && g.a > 0 && g.a <= 1 && g.rgb.length === 3, `${kind}: brilho válido`);
  }
  assert.ok(bytes < ORCAMENTO, `sprites somam ${(bytes / 1024).toFixed(0)} KB (orçamento ${ORCAMENTO / 1024} KB)`);
});

// ---------- carregamento e reserva ----------
test('sem sprite carregado devolve false (o jogo usa o PRP_ART) e pede índice e cenário uma vez só', () => {
  const { W, asked, flush } = viewBundle({ hold: true });
  const c = fakeCtx();
  assert.equal(W.drawPropSprite(c, 'templeLantern', { stage: 'temple' }), false);
  assert.equal(W.drawPropSprite(c, 'templeUrn', { stage: 'temple' }), false);
  assert.deepEqual(asked, ['assets/props/indice.js'], 'só o índice, uma vez');
  flush();
  assert.ok(asked.length === 4 && asked.slice(1).every(s => s.startsWith('assets/props/temple/')), `pede os 3 do templo: ${asked}`);
  assert.equal(W.drawPropSprite(c, 'templeLantern', { stage: 'temple' }), false, 'scripts ainda não rodaram');
  flush();
  assert.equal(W.drawPropSprite(c, 'templeLantern', { stage: 'temple' }), true);
  assert.equal(c.draws.length, 1);
  // sem stage, acha o cenário pelo catálogo
  assert.equal(W.drawPropSprite(c, 'luxStool'), false);
  flush(); flush();
  assert.equal(W.drawPropSprite(c, 'luxStool'), true);
  assert.equal(asked.filter(s => s === 'assets/props/indice.js').length, 1);
});

test('kind sem sprite, imagem quebrada e ?propsprites=0 ficam no PRP_ART sem insistir', () => {
  const a = viewBundle();
  assert.equal(a.W.drawPropSprite(fakeCtx(), 'naoExiste', { stage: 'temple' }), false);
  assert.equal(a.W.drawPropSprite(fakeCtx(), 'naoExiste', { stage: 'cenarioSemSprite' }), false);
  assert.ok(!a.asked.some(s => s.includes('cenarioSemSprite/')), 'não pede arquivo que o índice não lista');
  const b = viewBundle({ failImages: true });
  for (let i = 0; i < 3; i++) assert.equal(b.W.drawPropSprite(fakeCtx(), 'stormRock', { stage: 'storm' }), false);
  assert.equal(b.asked.filter(s => s.endsWith('stormRock.webp.js') || s.endsWith('stormRock.png.js')).length, 1, 'não tenta de novo');
  // kind emprestado: luta no templo com um barril do convés acha a pasta do convés
  const d = viewBundle();
  const tries = [0, 1, 2].map(() => d.W.drawPropSprite(fakeCtx(), 'convesBarrel', { stage: 'temple' }));
  assert.equal(tries[2], true, `kind de outro cenário carrega da pasta dele (${tries})`);
  assert.ok(d.asked.some(s => s.startsWith('assets/props/conves/convesBarrel.')));
  const c = viewBundle();
  c.W.PropSprites.off = true;
  assert.equal(c.W.drawPropSprite(fakeCtx(), 'templeUrn', { stage: 'temple' }), false);
  assert.equal(c.asked.length, 0);
});

test('drawStageProps usa o sprite quando ele existe e o PRP_ART enquanto não existe', () => {
  const { W, ctx } = viewBundle({ withSim: true });
  const S = vm.runInContext('({ createMatch, stepMatch, buildRoster })', ctx);
  S.buildRoster();
  const M = S.createMatch({ p1: 'ronin', p2: 'magnus', seed: 5, stage: 'necropole', skipIntro: true });
  for (let i = 0; i < 30; i++) S.stepMatch(M, [0, 0]);
  const art = {};
  for (const k of Object.keys(W.PRP_ART)) { const f = W.PRP_ART[k]; art[k] = 0; W.PRP_ART[k] = (...a) => { art[k]++; return f(...a); }; }
  const c1 = fakeCtx();
  W.drawStageProps(c1, { M, time: 0.3 }, { alpha: 1, M }, 'back');
  W.drawStageProps(c1, { M, time: 0.3 }, { alpha: 1, M }, 'front');
  const kinds = M.props.map(p => p.kind);
  assert.equal(c1.draws.length, M.props.length, 'io síncrono: o primeiro desenho já acha os sprites');
  assert.ok(kinds.every(k => art[k] === 0), 'sem PRP_ART quando há sprite');
  W.PropSprites.off = true;
  const c2 = fakeCtx();
  W.drawStageProps(c2, { M, time: 0.3 }, { alpha: 1, M }, 'back');
  W.drawStageProps(c2, { M, time: 0.3 }, { alpha: 1, M }, 'front');
  assert.equal(c2.draws.length, 0);
  assert.ok(kinds.every(k => art[k] >= 1), 'PRP_ART desenha quando o sprite está desligado');
});

// ---------- coordenadas ----------
test('coordenadas: pé na origem, centrado em x, altura do catálogo; quadros girados casam com o quadro em pé', () => {
  const { W } = viewBundle();
  const cat = simCatalog();
  const idx = loadIndex();
  for (const [st, list] of Object.entries(cat).filter(([st]) => idx[st])) {
    for (const p of list) {
      W.PropSprites.need(st);
      const up = drawAt(W, p.kind, p.h, 0);
      assert.ok(up.ok, `${p.kind} desenha`);
      assert.equal(up.draws.length, 1);
      const [x0, y0, x1, y1] = up.draws[0].box;
      const fx = W.PropSprites.meta(p.kind).frames[0];
      assert.equal(up.draws[0].sx, fx.x);
      // contorno de 1,25 + a sobra da câmera elevada (12°) pela profundidade do objeto
      assert.ok(Math.abs((x0 + x1) / 2) < 3.5, `${p.kind}: centrado em x (${((x0 + x1) / 2).toFixed(1)})`);
      assert.ok(x1 - x0 <= p.w * 1.1 + 6 && x1 - x0 >= p.w * 0.8, `${p.kind}: largura ${(x1 - x0).toFixed(1)} ~ ${p.w}`);
      assert.ok(y1 > -1.5 && y1 < 9, `${p.kind}: pé perto do chão (base em ${y1.toFixed(1)})`);
      assert.ok(Math.abs(-y0 - p.h) < p.h * 0.14 + 4, `${p.kind}: topo em ${(-y0).toFixed(1)} para h = ${p.h}`);
      // deitado, de cabeça para baixo e do outro lado: o retângulo é o do quadro em pé girado em volta do meio
      for (let k = 1; k < 4; k++) {
        const a = k * Math.PI / 2;
        const r = drawAt(W, p.kind, p.h, a);
        assert.equal(r.draws.length, 1, `${p.kind}: um quadro em ${k * 90}°`);
        assert.equal(r.draws[0].sx, W.PropSprites.meta(p.kind).frames[k].x, `${p.kind}: usa o quadro ${k}`);
        const rot = ([x, y]) => { const cy = y + p.h / 2, c = Math.cos(a), s = Math.sin(a); return [x * c - cy * s, x * s + cy * c - p.h / 2]; };
        const cs = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(rot);
        const want = [Math.min(...cs.map(q => q[0])), Math.min(...cs.map(q => q[1])), Math.max(...cs.map(q => q[0])), Math.max(...cs.map(q => q[1]))];
        r.draws[0].box.forEach((v, i) => assert.ok(Math.abs(v - want[i]) < 1.2, `${p.kind} ${k * 90}°: ${r.draws[0].box.map(n => n.toFixed(1))} ≈ ${want.map(n => n.toFixed(1))}`));
      }
    }
  }
});

test('entre dois quadros mistura os dois; escala e espelho valem em volta do pé', () => {
  const { W } = viewBundle();
  W.PropSprites.need('lux');
  const h = 56;
  const mid = drawAt(W, 'luxStool', h, Math.PI / 4);
  assert.equal(mid.draws.length, 2);
  assert.equal(mid.draws[0].alpha, 1);
  assert.ok(Math.abs(mid.draws[1].alpha - 0.5) < 1e-6);
  const quase = drawAt(W, 'luxStool', h, 0.01);
  assert.equal(quase.draws.length, 1, 'perto do quadro desenha um só');
  const neg = drawAt(W, 'luxStool', h, -Math.PI / 2);
  assert.equal(neg.draws[0].sx, W.PropSprites.meta('luxStool').frames[3].x, '-90° é o quadro de 270°');
  const um = drawAt(W, 'luxStool', h, 0).draws[0].box;
  const dois = drawAt(W, 'luxStool', h, 0, { scale: 2 }).draws[0].box;
  um.forEach((v, i) => assert.ok(Math.abs(dois[i] - v * 2) < 1e-6, 'escala 2 em volta do pé'));
  const esp = drawAt(W, 'luxStool', h, 0, { flip: true }).draws[0].box;
  assert.ok(Math.abs(esp[0] + um[2]) < 1e-6 && Math.abs(esp[2] + um[0]) < 1e-6, 'espelho em x');
  // item na mão: girar e levar a pegada para a mão
  const g = W.PropSprites.meta('luxStool').grip;
  const c = fakeCtx();
  c.translate(100, -120); c.rotate(0); c.translate(-g[0], -g[1]);
  assert.equal(W.drawPropSprite(c, 'luxStool', { rot: 0 }), true);
  const b = c.draws[0].box;
  assert.ok(b[1] < -120 && b[3] > -120, 'a mão fica dentro do sprite');
});

// ---------- simulação intocada ----------
test('o sprite é só vista: fora do pacote da simulação e a luta com desenho a cada quadro tem a mesma impressão digital', () => {
  assert.ok(!simFiles().some(f => f.includes('prop-sprites')), 'prop-sprites.js fora da simulação');
  const html = read('index.html');
  assert.ok(html.indexOf('src/fx/prop-sprites.js') > html.indexOf('src/fx/props.js'), 'carrega depois de src/fx/props.js');
  const luta = (desenhar) => {
    const { W, ctx } = viewBundle({ withSim: true });
    const S = vm.runInContext('({ createMatch, stepMatch, createAI, aiInput, buildRoster })', ctx);
    S.buildRoster();
    const M = S.createMatch({ p1: 'ronin', p2: 'magnus', seed: 11, stage: 'conves', skipIntro: true });
    const a = S.createAI(0, 'aggressive', 3, 6), b = S.createAI(1, 'chaotic', 4, 6);
    let h = 2166136261, desenhos = 0;
    const mix = v => { h = Math.imul(h ^ (Math.round(v * 100) | 0), 16777619) >>> 0; };
    for (let f = 0; f < 1800 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      if (desenhar) {
        const antes = JSON.stringify(M.props);
        const c = fakeCtx();
        W.drawStageProps(c, { M, time: f / 60 }, { alpha: 0.5, M }, 'back');
        W.drawStageProps(c, { M, time: f / 60 }, { alpha: 0.5, M }, 'front');
        desenhos += c.draws.length;
        assert.equal(JSON.stringify(M.props), antes, 'desenhar não mexe nos props');
      }
      for (const F of M.fighters) { mix(F.x); mix(F.y); mix(F.hp); }
      for (const pr of M.props) { mix(pr.x); mix(pr.y); mix(pr.rot); mix(pr.hp); mix(pr.id); }
      mix(M.events.length);
    }
    return { h, desenhos };
  };
  const sem = luta(false), com = luta(true);
  assert.ok(com.desenhos > 100, `desenhou sprites de verdade (${com.desenhos})`);
  assert.equal(com.h, sem.h);
});
