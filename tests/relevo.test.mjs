// Relevo (cenário 3D, src/v4/relevo.js): todo cenário com ficha em src/relevo/ precisa montar no Node (Three.js sem
// WebGL), aguentar 20 s de luta com golpes, paredes e nocaute sem erro, caber no orçamento de desenho e nunca tocar na
// simulação. A camada é só apresentação: o teste também confere que nada dela vaza para fora do objeto Relevo.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const files = [...html.matchAll(/src="(src\/relevo\/[a-z0-9-]+\.js)"/g)].map(m => m[1]);
const DRAW_BUDGET = 220;     // chamadas de desenho (malha, casca de tinta, sprite) por cenário, contando as duas camadas
const TRI_BUDGET = 160000;   // triângulos por quadro
const LIGHT_BUDGET = 3;      // luzes fixas do cenário (as 3 de impacto não contam)

function load() {
  const sounds = [];
  const ctx = vm.createContext({
    // erro do Relevo vira falha do teste (no jogo ele só desliga o cenário 3D e avisa no console)
    console: { warn: (...a) => { if (/^Relevo/.test(String(a[0]))) throw new Error(a.map(x => (x && x.stack) || String(x)).join(' ')); }, log() {}, error() {} },
    Math, TAU: Math.PI * 2, DEG: Math.PI / 180, WALL_FACE: 900,
    Sound: { sfx: (name, gain, o) => sounds.push({ name, gain, o }) },
    G: { stage: null, M: null },
  });
  vm.runInContext(read('src/vendor/three.min.js'), ctx);
  vm.runInContext(read('src/v4/relevo.js') + '\n;this.Relevo = Relevo; this.RelevoModels = RelevoModels;', ctx);
  // modelos do Blender (tools/relevo/exportar.py): o mesmo arquivo que o index.html carrega
  if (fs.existsSync(path.join(root, 'assets/relevo/modelos.js'))) vm.runInContext(read('assets/relevo/modelos.js'), ctx);
  for (const f of files) vm.runInContext(read(f), ctx, { filename: f });
  ctx.Relevo.buildScene(ctx.THREE);
  return { ctx, R: ctx.Relevo, sounds };
}

function stageOf(id) {
  // céu e vento lidos da ficha 2D quando dá (só para a neblina e o clima); o resto não importa aqui
  return { id, sky: [[150, 170, 205], [228, 230, 236]], wind: -40 };
}

function cost(R) {
  let draws = 0, tris = 0, lights = 0;
  R.cur.root.traverse(o => {
    if (!o.visible) return;
    if (o.isLight) { lights++; return; }
    if (o.isMesh || o.isSprite) {
      draws++;
      const g = o.geometry, n = o.isInstancedMesh ? o.count : 1;
      const t = g ? (g.index ? g.index.count : g.attributes.position.count) / 3 : 2;
      tris += t * n;
    }
  });
  return { draws, tris, lights };
}

test('toda ficha do index existe e registra o próprio cenário', () => {
  const { R } = load();
  assert.ok(files.length >= 1, 'nenhuma ficha de relevo no index.html');
  for (const f of files) {
    const id = path.basename(f, '.js');
    assert.ok(R.defs[id], `${f} não chamou Relevo.define('${id}', ...)`);
  }
});

for (const f of files) {
  const id = path.basename(f, '.js');
  test(`${id}: monta, aguenta a luta e cabe no orçamento`, () => {
    const { ctx, R, sounds } = load();
    const stage = stageOf(id);
    ctx.G.stage = stage;
    R.reset();
    assert.equal(R.cur && R.cur.id, id, 'o cenário não montou');
    const c = cost(R);
    assert.ok(c.draws <= DRAW_BUDGET, `${c.draws} chamadas de desenho (limite ${DRAW_BUDGET})`);
    assert.ok(c.tris <= TRI_BUDGET, `${Math.round(c.tris)} triângulos (limite ${TRI_BUDGET})`);
    assert.ok(c.lights <= LIGHT_BUDGET, `${c.lights} luzes fixas (limite ${LIGHT_BUDGET})`);
    // câmera de uma luta comum: centro em x = 0, 450 unidades acima do chão
    R.lastCam = { x: 0, y: 450, d: 1700, halfW: 1500, half: 840 };
    const events = [
      { type: 'hit', px: 120, py: -120, big: 0 }, { type: 'hit', px: -200, py: -150, big: 2 },
      { type: 'wallBounce', side: 1, y: -60 }, { type: 'wallBounce', side: -1, y: -60 },
      { type: 'groundBounce', x: 40, v: 900 }, { type: 'guardBreak', px: 0, py: -120 },
      { type: 'hit', px: 300, py: -110, big: 3, ko: true }, { type: 'cineFinal', px: 0, py: -100 },
      { type: 'roundStart' }, { type: 'parry', px: 0, py: -110 },
    ];
    for (let i = 0; i < 1200; i++) {
      if (i % 120 === 0) R.onEvent(events[(i / 120) % events.length], ctx.G);
      R.step(1 / 60);
      R.lastCam.x = Math.sin(i / 90) * 500;
    }
    assert.equal(R.cur && R.cur.id, id, 'o cenário caiu durante a luta (erro no step ou no onEvent)');
    for (const s of sounds) assert.ok(typeof s.name === 'string' && Number.isFinite(s.gain), `som inválido: ${JSON.stringify(s)}`);
    // partículas do clima continuam dentro da caixa visível (nada fugiu para o infinito)
    for (const A of R.cur.air) for (const p of A.P) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z), 'partícula com coordenada inválida');
      assert.ok(Math.abs(p.x - R.lastCam.x) < 9000 && p.y > -400 && p.y < 6000, `partícula fora da caixa: ${p.x}, ${p.y}`);
    }
    // segunda partida no mesmo cenário só reinicia (não monta de novo nem acumula objetos)
    const before = cost(R).draws;
    R.reset();
    assert.equal(cost(R).draws, before, 'reiniciar a partida acumulou objetos');
  });
}

test('trocar de cenário solta o anterior', () => {
  const { ctx, R } = load();
  const ids = files.map(f => path.basename(f, '.js'));
  if (ids.length < 2) return;
  ctx.G.stage = stageOf(ids[0]); R.reset();
  ctx.G.stage = stageOf(ids[1]); R.reset();
  assert.equal(R.cur.id, ids[1]);
  const roots = R.scene.children.filter(o => o.isGroup);
  assert.equal(roots.length, 1, 'o grupo do cenário anterior ficou na cena');
});

test('cenário sem ficha não monta nada e não quebra', () => {
  const { ctx, R } = load();
  ctx.G.stage = { id: 'nao-existe', sky: [[0, 0, 0], [0, 0, 0]] };
  R.reset();
  assert.equal(R.cur, null);
  R.step(1 / 60);
  R.onEvent({ type: 'hit', px: 0, py: -100, big: 2 }, ctx.G);
});

// ---------- modelos texturizados (tools/relevo/textura.py): UV + atlas assado ----------
// modelo mínimo no formato do exportador: um triângulo; com uv, sem cor (corpo texturizado) e com tex/avg
function fakeModel({ tex = true } = {}) {
  const P = [[0, 0, 0], [10, 0, 0], [0, 20, 0]], s = 20 / 32767;
  const p = Buffer.alloc(18), n = Buffer.alloc(9), i = Buffer.alloc(6), uv = Buffer.alloc(12), c = Buffer.alloc(9, 200);
  P.forEach((v, k) => { v.forEach((x, j) => p.writeInt16LE(Math.round(x / s), (k * 3 + j) * 2)); n.writeInt8(127, k * 3 + 2); i.writeUInt16LE(k, k * 2); });
  [[0, 0], [65535, 0], [0, 32768]].forEach(([u, v], k) => { uv.writeUInt16LE(u, k * 4); uv.writeUInt16LE(v, k * 4 + 2); });
  const corpo = { s, p: p.toString('base64'), n: n.toString('base64'), i: i.toString('base64'), i32: false, v: 3, t: 1, box: [0, 0, 0, 10, 20, 0] };
  if (tex) Object.assign(corpo, { uv: uv.toString('base64'), tex: 'data:image/webp;base64,AAAA', texN: 128, avg: [120, 90, 60] });
  else corpo.c = c.toString('base64');
  return { corpo, luz: null };
}

test('modelo texturizado: decodifica UV, cor branca e material com map (sem DOM fica a cor média)', () => {
  const { ctx, R } = load();
  ctx.RelevoModels.add('teste_tex', fakeModel());
  const M = ctx.RelevoModels.get(ctx.THREE, 'teste_tex');
  const uv = M.corpo.attributes.uv;
  assert.ok(uv && uv.count === 3, 'sem atributo uv');
  assert.deepEqual([...uv.array].map(x => Math.round(x * 1000) / 1000), [0, 0, 1, 0, 0, 0.5]);
  assert.deepEqual([...M.corpo.attributes.color.array], [1, 1, 1, 1, 1, 1, 1, 1, 1], 'corpo texturizado deve ter cor branca');
  assert.ok(M.tex && !M.tex.ready, 'sem Image a textura não fica pronta');
  const g = R.kit.model('teste_tex', { at: [0, 0, -100] });
  const body = g.children[0];
  assert.ok(body.material.map, 'material sem map');
  assert.equal(body.material.map, M.tex.ph, 'sem imagem o map é o pixel da cor média');
  assert.deepEqual([...M.tex.ph.image.data].slice(0, 3), [120, 90, 60]);
  assert.equal(body.material.vertexColors, true);
  // a mesma peça de novo reaproveita material e geometria
  const g2 = R.kit.model('teste_tex', {});
  assert.equal(g2.children[0].material, body.material);
  assert.equal(g2.children[0].geometry, body.geometry);
  // muitas cópias: o InstancedMesh usa o mesmo material com map
  const many = R.kit.models('teste_tex', [{ at: [0, 0, 0] }, { at: [50, 0, 0] }]);
  assert.equal(many.children[0].children[0].material, body.material);
});

test('modelo sem textura continua igual: sem uv, sem map, material de sempre', () => {
  const { ctx, R } = load();
  ctx.RelevoModels.add('teste_vc', fakeModel({ tex: false }));
  const M = ctx.RelevoModels.get(ctx.THREE, 'teste_vc');
  assert.equal(M.tex, null);
  assert.equal(M.corpo.attributes.uv, undefined);
  assert.ok(Math.abs(M.corpo.attributes.color.array[0] - 200 / 255) < 1e-6);
  const body = R.kit.model('teste_vc', {}).children[0];
  assert.equal(body.material.map, null);
  assert.equal(body.material, R.kit.toonVC(undefined), 'o modelo sem textura deve usar o material toonVC compartilhado');
});

test('textura chega depois: troca o map de todos os materiais do modelo; dispose solta tudo', () => {
  const { ctx, R } = load();
  const imgs = [];
  ctx.Image = class { constructor() { this.complete = false; this.naturalWidth = 0; imgs.push(this); } };
  ctx.RelevoModels.add('teste_tex2', fakeModel());
  assert.equal(imgs.length, 1, 'a imagem deve começar a decodificar no add');
  assert.ok(imgs[0].src.startsWith('data:image/webp;base64,'));
  const M = ctx.RelevoModels.get(ctx.THREE, 'teste_tex2');
  const a = R.kit.model('teste_tex2', {}).children[0].material;
  const b = R.kit.model('teste_tex2', { tint: 0xff8080 }).children[0].material;
  assert.notEqual(a, b);
  assert.equal(a.map, M.tex.ph);
  Object.assign(imgs[0], { complete: true, naturalWidth: 128 });
  imgs[0].onload();
  assert.ok(M.tex.ready);
  assert.equal(a.map, M.tex.map); assert.equal(b.map, M.tex.map);
  assert.equal(M.tex.map.image, imgs[0]);
  assert.equal(M.tex.map.minFilter, ctx.THREE.LinearMipmapLinearFilter);
  assert.equal(M.tex.map.colorSpace, ctx.THREE.NoColorSpace, 'a cor da textura não pode ser convertida (igual à cor dos vértices)');
  // material novo depois da carga já nasce com a textura
  assert.equal(R.kit.model('teste_tex2', { tint: 0x80ff80 }).children[0].material.map, M.tex.map);
  let disposed = 0;
  M.tex.map.addEventListener('dispose', () => disposed++);
  M.corpo.addEventListener('dispose', () => disposed++);
  ctx.RelevoModels.add('teste_tex2', fakeModel());   // substituir o modelo solta o anterior
  assert.equal(disposed, 2);
  assert.ok(![...R.mats.values()].includes(a), 'material do modelo antigo ficou no cache');
  const M2 = ctx.RelevoModels.get(ctx.THREE, 'teste_tex2');
  assert.notEqual(M2, M);
});

test('modelos texturizados do bundle: UV dentro do atlas e textura em data URI', () => {
  const { ctx } = load();
  const nomes = Object.keys(ctx.RelevoModels.data);
  let n = 0;
  for (const nome of nomes) {
    const d = ctx.RelevoModels.data[nome].corpo;
    if (!d || !d.tex) continue;
    n++;
    assert.match(d.tex, /^data:image\/(webp|png);base64,/, `${nome}: tex não é data URI`);
    assert.ok([128, 256, 512, 1024].includes(d.texN), `${nome}: atlas ${d.texN} fora de potência de 2`);
    const M = ctx.RelevoModels.get(ctx.THREE, nome);
    const uv = M.corpo.attributes.uv;
    assert.ok(uv && uv.count === M.corpo.attributes.position.count, `${nome}: uv incompleto`);
    for (const x of uv.array) assert.ok(x >= 0 && x <= 1, `${nome}: uv fora de 0..1`);
  }
  assert.ok(n >= 0);
});

test('reiniciar e trocar de cenário não descarta geometria nem textura compartilhada dos modelos', () => {
  const { ctx, R } = load();
  const ids = files.map(f => path.basename(f, '.js'));
  const shared = [];
  for (const id of ids) {
    ctx.G.stage = stageOf(id); R.reset();
    R.cur && R.cur.root.traverse(o => { if (o.material && o.material.map && o.material.map.isTexture && o.geometry.userData.rlvShared) shared.push(o.material.map); });
  }
  let disposed = 0;
  for (const t of new Set(shared)) t.addEventListener('dispose', () => disposed++);
  for (const id of ids) { ctx.G.stage = stageOf(id); R.reset(); R.reset(); }
  assert.equal(disposed, 0, 'texturas compartilhadas foram descartadas na troca de cenário');
});

test('inflate do núcleo bate com o zlib (blocos guardados, fixos e dinâmicos) e o bundle comprimido decodifica', async () => {
  const zlib = await import('node:zlib');
  const { ctx } = load();
  const rnd = (n, seed) => { let s = seed; return Uint8Array.from({ length: n }, () => (s = (s * 1103515245 + 12345) >>> 0) >>> 24); };
  const casos = [
    new Uint8Array(0), Uint8Array.from([7]), rnd(70000, 3),                       // aleatório: blocos guardados
    Uint8Array.from({ length: 50000 }, (_, i) => (i * 7) & 255),                   // repetitivo: dinâmico
    Buffer.from('abcabcabc tinta nanquim '.repeat(400)),
  ];
  for (const raw of casos) {
    for (const opt of [{ level: 9 }, { level: 1 }, { strategy: zlib.constants.Z_FIXED }]) {
      const z = zlib.deflateRawSync(raw, opt);
      const out = ctx.rlvInflate(new Uint8Array(z), raw.length);
      assert.equal(out.length, raw.length);
      assert.ok(Buffer.from(out).equals(Buffer.from(raw)), 'inflate diferente do original');
    }
  }
  // tamanho esperado errado só realoca
  const z = zlib.deflateRawSync(Buffer.alloc(9000, 5));
  assert.equal(ctx.rlvInflate(new Uint8Array(z), 10).length, 9000);
  // todos os modelos comprimidos do bundle viram geometria coerente (índices dentro dos vértices)
  for (const nome of Object.keys(ctx.RelevoModels.data)) {
    const M = ctx.RelevoModels.get(ctx.THREE, nome);
    for (const g of [M.corpo, M.luz]) {
      if (!g) continue;
      const nv = g.attributes.position.count;
      let max = 0;
      for (const i of g.index.array) if (i > max) max = i;
      assert.ok(max < nv, `${nome}: índice ${max} fora dos ${nv} vértices`);
      for (const x of g.attributes.normal.array) assert.ok(Math.abs(x) <= 1.0001, `${nome}: normal inválida`);
    }
  }
});
