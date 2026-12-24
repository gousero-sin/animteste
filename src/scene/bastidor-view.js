// Motor de cenários 2.0 "Bastidor", metade de desenho e som (só apresentação).
// defineStage2(ficha) monta um cenário a partir de dados: camadas do Biombo, parede por material, áudio gravado
// e os ganchos de sempre (floor, front, step, onEvent, reset, rule). Por baixo vira um defineStage comum, então
// render, câmera, regras de palco e carrossel não mudam. extendStage(id, blocos) leva parede e áudio novos a um
// cenário antigo sem reescrever a arte. O que muda a luta (props, zonas) fica em src/palco/<id>.js, com
// definePalco (src/engine/bastidor.js), porque os testes carregam a simulação sem os arquivos de cenário.
// Ver docs/COMBOS.md §4j.
'use strict';

// biblioteca de paredes por material: fn(ctx, s, x0, time, ink, o) desenha uma parede (s = -1 ou 1, x0 = face)
const WALL_LIB = {};

function defineWallMat(name, fn) {
  if (typeof fn !== 'function') throw new Error(`Bastidor: material de parede "${name}" precisa de função`);
  WALL_LIB[name] = fn;
}

// material de reserva: placa lisa no tom do cenário, opaca no chão e sumindo para o alto
defineWallMat('plain', (ctx, s, x0, time, ink, o) => {
  const k = o.shade === undefined ? 0.7 : o.shade;
  const g = ctx.createLinearGradient(0, -980, 0, 30);
  g.addColorStop(0, rgbStr(ink, 0));
  g.addColorStop(0.42, rgbStr(ink.map(v => v * (k + 0.12)), 0.6));
  g.addColorStop(1, rgbStr(ink.map(v => v * k), 0.96));
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(x0, x0 + s * 700), -980, 700, 1010);
});

const BAS_REQUIRED = ['id', 'name', 'glyph', 'sky', 'ink'];
const BAS_PASS = ['weather', 'wind', 'floor', 'front', 'step', 'onEvent', 'reset', 'rule', 'skyStops', 'ownSky'];
const BAS_KNOWN = new Set([...BAS_REQUIRED, ...BAS_PASS, 'layers', 'art', 'walls', 'audio']);

function basFail(id, msg) {
  throw new Error(`Bastidor: cenário "${id}": ${msg}`);
}

function basRgb(id, where, c) {
  if (!Array.isArray(c) || c.length !== 3 || c.some(v => typeof v !== 'number' || v < 0 || v > 255)) basFail(id, `${where} precisa ser [r, g, b] de 0 a 255`);
}

// camada: { p, key, box: [x, y, w, h], paint(ctx) | img: 'assets/...png', soft, haze, alpha, op, res, live }
// alpha: número ou fn(time, st) lida a cada quadro (versão acesa de uma folha pulsando, silhueta no relâmpago).
// live(ctx, f, time, st, cam, V): o que se move NESSA profundidade, desenhado logo depois da folha e antes da próxima,
// com o transform da camada já posto (f = Biombo.frameOf da camada): engrenagem atrás da coluna, névoa entre fileiras.
function basLayer(id, L, i) {
  const at = `layers[${i}]`;
  if (!L || typeof L !== 'object') basFail(id, `${at} não é objeto`);
  if (typeof L.p !== 'number' || L.p < 0 || L.p > 1) basFail(id, `${at}.p precisa estar entre 0 (longe) e 1 (plano da luta)`);
  if (typeof L.key !== 'string' || !L.key) basFail(id, `${at}.key vazia`);
  if (!Array.isArray(L.box) || L.box.length !== 4 || L.box.some(v => typeof v !== 'number') || L.box[2] <= 0 || L.box[3] <= 0) basFail(id, `${at}.box precisa ser [x, y, w, h] com w e h positivos`);
  const hasPaint = typeof L.paint === 'function', hasImg = typeof L.img === 'string';
  if (hasPaint === hasImg) basFail(id, `${at}: use paint(ctx) ou img, um dos dois`);
  if (L.alpha !== undefined && typeof L.alpha !== 'number' && typeof L.alpha !== 'function') basFail(id, `${at}.alpha precisa ser número ou fn(time, st)`);
  if (L.live !== undefined && typeof L.live !== 'function') basFail(id, `${at}.live precisa ser função`);
  const o = {};
  for (const k of ['soft', 'haze', 'alpha', 'op', 'res']) if (L[k] !== undefined && typeof L[k] !== 'function') o[k] = L[k];
  return { p: L.p, key: `${id}:${L.key}`, box: L.box.slice(), paint: L.paint || null, img: L.img || null, o,
    alphaFn: typeof L.alpha === 'function' ? L.alpha : null, live: L.live || null };
}

// imagem de camada: carregada uma vez; a folha só é pintada depois que a imagem chega (senão o Biombo guardaria vazio)
const BAS_IMG = new Map();
function basImage(src) {
  if (typeof Image === 'undefined') return null;
  let im = BAS_IMG.get(src);
  if (!im) {
    im = new Image();
    im.onerror = () => console.warn(`Bastidor: imagem de camada não carregou: ${src}`);
    im.src = src;
    BAS_IMG.set(src, im);
  }
  return im.complete && im.naturalWidth > 0 ? im : null;
}

function basDrawLayer(ctx, cam, V, L, time, st) {
  if (L.alphaFn) L.o.alpha = L.alphaFn(time, st); // o objeto de opções é só desta camada
  if (L.paint) Biombo.layer(ctx, cam, V, L.p, L.key, L.box, L.paint, L.o);
  else {
    const im = basImage(L.img), [x, y, w, h] = L.box;
    if (im) Biombo.layer(ctx, cam, V, L.p, L.key, L.box, c => c.drawImage(im, x, y, w, h), L.o);
  }
  if (!L.live) return;
  const f = Biombo.frameOf(cam, V, L.p);
  ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
  L.live(ctx, f, time, st, cam, V);
}

// parede: { mat: 'plain' | material da WALL_LIB, art?: fn própria, edge?: false tira o traço da face,
//          keep?: true mantém a parede própria do cenário e o material entra só por cima (dano, marcas, reação), ...opções }
// O material pode trazer na função: .live = { onEvent, step, reset } (paredes vivas, encadeados aos ganchos do cenário),
// .ownEdge = true (desenha a própria face: sem o traço padrão) e .keeps = true (recebe a parede própria como 7º argumento).
function basWall(id, W, own) {
  if (!W || typeof W !== 'object') basFail(id, 'walls precisa ser objeto');
  if (W.art !== undefined && typeof W.art !== 'function') basFail(id, 'walls.art precisa ser função');
  const mat = W.mat || 'plain';
  if (!W.art && !WALL_LIB[mat]) basFail(id, `walls.mat "${mat}" não existe (há: ${Object.keys(WALL_LIB).join(', ')})`);
  if (W.keep && typeof own !== 'function') basFail(id, 'walls.keep: o cenário não tem parede própria para manter');
  const o = Object.freeze({ ...W, stage: id });
  const fn = W.art || WALL_LIB[mat];
  let draw = (ctx, s, x0, time, ink) => fn(ctx, s, x0, time, ink, o);
  if (W.keep) draw = fn.keeps ? (ctx, s, x0, time, ink) => fn(ctx, s, x0, time, ink, o, own) : (ctx, s, x0, time, ink) => { own(ctx, s, x0, time, ink); fn(ctx, s, x0, time, ink, o); };
  const edge = W.edge !== undefined ? W.edge !== false : !fn.ownEdge;
  return { draw, edge, keep: !!W.keep, mat: W.art ? null : mat, live: W.art ? null : fn.live || null };
}

// ganchos vivos do material encadeados aos do cenário (o do cenário roda antes). Estender de novo troca, não empilha.
function basLive(st, live) {
  const base = st.basHooks || (st.basHooks = { onEvent: st.onEvent, step: st.step, reset: st.reset });
  st.onEvent = base.onEvent; st.step = base.step; st.reset = base.reset;
  if (!live) return;
  const id = st.id;
  st.onEvent = function (e, G) { if (base.onEvent) base.onEvent.call(this, e, G); live.onEvent(e, G, id); };
  st.step = function (dt, G) { if (base.step) base.step.call(this, dt, G); live.step(dt, G, id); };
  st.reset = function () { if (base.reset) base.reset.call(this); live.reset(id); };
}

function basAudio(id, A) {
  if (typeof StageAudio === 'undefined') return;
  StageAudio.register(id, A);
}

function defineStage2(spec) {
  if (!spec || typeof spec !== 'object') throw new Error('Bastidor: defineStage2 precisa de uma ficha');
  const id = spec.id;
  for (const k of BAS_REQUIRED) if (spec[k] === undefined) basFail(String(id), `falta o campo obrigatório "${k}"`);
  if (typeof id !== 'string' || !/^[a-z][a-zA-Z0-9]{1,23}$/.test(id)) basFail(String(id), 'id inválido');
  if (STAGES[id]) basFail(id, 'já existe um cenário com esse id');
  if (spec.props || spec.zones) basFail(id, 'props e zonas mudam a luta: vão em src/palco/<id>.js com definePalco');
  for (const k of Object.keys(spec)) if (!BAS_KNOWN.has(k)) basFail(id, `campo desconhecido "${k}"`);
  basRgb(id, 'ink', spec.ink);
  if (!Array.isArray(spec.sky) || spec.sky.length !== 2) basFail(id, 'sky precisa ser [[r, g, b], [r, g, b]] (topo e base)');
  spec.sky.forEach((c, i) => basRgb(id, `sky[${i}]`, c));
  if (spec.art !== undefined && typeof spec.art !== 'function') basFail(id, 'art precisa ser função');
  for (const k of ['floor', 'front', 'step', 'onEvent', 'reset']) if (spec[k] !== undefined && typeof spec[k] !== 'function') basFail(id, `${k} precisa ser função`);

  const layers = (spec.layers || []).map((L, i) => basLayer(id, L, i)).sort((a, b) => a.p - b.p);
  const keys = new Set();
  for (const L of layers) { if (keys.has(L.key)) basFail(id, `chave de camada repetida: ${L.key}`); keys.add(L.key); }
  if (!layers.length && !spec.art) basFail(id, 'sem layers nem art: o fundo ficaria vazio');
  const extra = spec.art || null;

  const def = { id, name: spec.name, glyph: spec.glyph, sky: spec.sky, ink: spec.ink, bastidor: true, layers: layers.map(L => L.key) };
  def.layerSpecs = layers; // o editor (?editor=cenario) ajusta p e alpha ao vivo
  for (const k of BAS_PASS) if (spec[k] !== undefined) def[k] = spec[k];
  def.art = (ctx, cam, V, time, st) => {
    for (const L of layers) basDrawLayer(ctx, cam, V, L, time, st);
    if (extra) extra(ctx, cam, V, time, st);
  };
  let live = null;
  if (spec.walls) {
    if (spec.walls.keep) basFail(id, 'walls.keep só vale no extendStage (cenário novo não tem parede própria)');
    const w = basWall(id, spec.walls);
    def.wall = w.draw;
    def.wallMat = w.mat;
    if (!w.edge) def.wallEdge = false;
    live = w.live;
  }
  defineStage(def);
  if (live) basLive(def, live);
  if (spec.audio) basAudio(id, spec.audio);
  return def;
}

// leva blocos novos a um cenário já registrado (antigo ou do Bastidor): { walls, audio }
function extendStage(id, blocks) {
  const st = STAGES[id];
  if (!st) basFail(id, 'extendStage: cenário não existe (o arquivo do cenário carrega antes da extensão?)');
  if (!blocks || typeof blocks !== 'object') basFail(id, 'extendStage precisa de blocos');
  for (const k of Object.keys(blocks)) if (k !== 'walls' && k !== 'audio') basFail(id, `extendStage: bloco "${k}" não suportado (walls, audio)`);
  if (blocks.walls) {
    // a parede e o traço de antes ficam guardados: estender de novo parte deles, e keep mantém a arte original
    if (!st.basWall0) st.basWall0 = { wall: st.wall || WALL_ART[id] || null, edge: st.wallEdge };
    const w = basWall(id, blocks.walls, st.basWall0.wall);
    st.wall = w.draw;
    WALL_ART[id] = w.draw;
    st.wallEdge = w.keep ? st.basWall0.edge : w.edge ? undefined : false;
    st.wallMat = w.mat;
    st.wallKeep = w.keep;
    basLive(st, w.live);
  }
  if (blocks.audio) basAudio(id, blocks.audio);
  st.extended = true;
  return st;
}
