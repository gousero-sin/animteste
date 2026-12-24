// Motor de cenários 2.0 "Bastidor", metade da simulação (determinística, sem desenho, prefixo `pal`).
// Guarda o que de um cenário muda a luta: catálogo de props e zonas. A metade de desenho e som fica em
// src/scene/bastidor-view.js (defineStage2 / extendStage), que lê a mesma ficha pelo id.
// Carrega depois de src/engine/props.js: o catálogo entra em STAGE_PROPS. Ver docs/COMBOS.md §4j.
'use strict';

const PALCO = {};
const PAL_MATS = ['metal', 'stone', 'wood', 'ceramic', 'crystal'];
const PAL_USES = ['throw', 'swing', 'shield', 'trap'];
const PAL_TRAPS = ['boom', 'fire'];
const PAL_ZONES = ['hazard', 'ledge', 'water', 'fixture'];
const PAL_ID = /^[a-z][a-zA-Z0-9]{1,23}$/;
// meia-arena para validar zonas: igual a ARENA.half, mas ARENA nasce em sim.js, que carrega DEPOIS das fichas de
// src/palco/ (ler ARENA aqui no carregamento dá ReferenceError no navegador e na simulação dos testes)
const PAL_HALF = 1000;

function palFail(id, msg) {
  throw new Error(`Bastidor: cenário "${id}": ${msg}`);
}

function palNum(id, where, v, lo, hi) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) palFail(id, `${where} = ${v}, esperado número entre ${lo} e ${hi}`);
  return v;
}

// um item do catálogo, no mesmo formato de STAGE_PROPS (+ `use` e, nas armadilhas, `trap`: lidos por src/engine/itens.js)
function palProp(id, p, i) {
  const at = `props[${i}]`;
  if (!p || typeof p !== 'object') palFail(id, `${at} não é objeto`);
  if (typeof p.kind !== 'string' || !PAL_ID.test(p.kind)) palFail(id, `${at}.kind inválido (${p.kind})`);
  if (typeof p.name !== 'string' || !p.name) palFail(id, `${at}.name vazio`);
  if (!PAL_MATS.includes(p.mat)) palFail(id, `${at}.mat "${p.mat}" fora de ${PAL_MATS.join('|')}`);
  const use = p.use === undefined ? 'throw' : p.use;
  if (!PAL_USES.includes(use)) palFail(id, `${at}.use "${use}" fora de ${PAL_USES.join('|')}`);
  if (p.trap !== undefined && (use !== 'trap' || !PAL_TRAPS.includes(p.trap))) palFail(id, `${at}.trap "${p.trap}": só em use 'trap', ${PAL_TRAPS.join('|')}`);
  return Object.freeze({
    kind: p.kind, name: p.name, mat: p.mat, use,
    ...(use === 'trap' ? { trap: p.trap || 'boom' } : {}),
    metal: !!p.metal,
    w: palNum(id, `${at}.w`, p.w, 12, 160),
    h: palNum(id, `${at}.h`, p.h, 12, 200),
    mass: palNum(id, `${at}.mass`, p.mass, 0.2, 3),
    dmg: palNum(id, `${at}.dmg`, p.dmg, 1, 40),
    hp: palNum(id, `${at}.hp`, p.hp, 1, 6),
  });
}

// zona no plano da luta: só dados nesta fase; quem a usa (regra, item, elemento fixo) a lê pelo kind
function palZone(id, z, i) {
  const at = `zones[${i}]`;
  if (!z || typeof z !== 'object') palFail(id, `${at} não é objeto`);
  if (!PAL_ZONES.includes(z.kind)) palFail(id, `${at}.kind "${z.kind}" fora de ${PAL_ZONES.join('|')}`);
  const lim = PAL_HALF;
  const x0 = palNum(id, `${at}.x0`, z.x0, -lim, lim);
  const x1 = palNum(id, `${at}.x1`, z.x1, -lim, lim);
  if (x1 <= x0) palFail(id, `${at}: x1 (${x1}) precisa ser maior que x0 (${x0})`);
  const data = {};
  for (const [k, v] of Object.entries(z)) {
    if (k === 'kind' || k === 'x0' || k === 'x1') continue;
    if (typeof v !== 'number' && typeof v !== 'string' && typeof v !== 'boolean') palFail(id, `${at}.${k}: só número, texto ou booleano`);
    data[k] = v;
  }
  return Object.freeze({ kind: z.kind, x0, x1, ...data });
}

// Registra a parte de simulação de um cenário. `props.mode`: 'replace' (padrão em cenário novo) troca o catálogo;
// 'append' soma ao catálogo que o cenário já tinha (cenários antigos ganhando itens novos).
function definePalco(spec) {
  if (!spec || typeof spec !== 'object') throw new Error('Bastidor: definePalco precisa de uma ficha');
  const id = spec.id;
  if (typeof id !== 'string' || !PAL_ID.test(id)) palFail(String(id), 'id inválido (letras e números, começando por minúscula)');
  if (PALCO[id]) palFail(id, 'já registrado; use um id novo ou edite a ficha existente');
  const mode = spec.propsMode || (STAGE_PROPS[id] ? 'append' : 'replace');
  if (mode !== 'append' && mode !== 'replace') palFail(id, `propsMode "${mode}" fora de append|replace`);
  const props = (spec.props || []).map((p, i) => palProp(id, p, i));
  const kinds = new Set();
  for (const p of props) {
    if (kinds.has(p.kind)) palFail(id, `kind repetido: ${p.kind}`);
    kinds.add(p.kind);
  }
  const base = mode === 'append' ? (STAGE_PROPS[id] || []) : [];
  const catalog = [...base, ...props];
  if (catalog.length && !catalog.some(p => p.metal)) palFail(id, 'o catálogo precisa de ao menos um prop metálico (Magnus)');
  const zones = (spec.zones || []).map((z, i) => palZone(id, z, i));
  const entry = Object.freeze({ id, props: Object.freeze(props), zones: Object.freeze(zones), propsMode: mode });
  PALCO[id] = entry;
  if (catalog.length) STAGE_PROPS[id] = catalog;
  return entry;
}

function palcoOf(id) {
  return PALCO[id] || null;
}

// zonas de um tipo que cobrem x (para regras e itens consultarem sem saber do cenário)
function palZonesAt(id, x, kind) {
  const P = PALCO[id];
  if (!P) return [];
  return P.zones.filter(z => (!kind || z.kind === kind) && x >= z.x0 && x <= z.x1);
}
