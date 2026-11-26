// Golpes descritos como dados: poses, tempos por quadro (startup/ativo/recuperação),
// hitboxes, dano, knockback, efeitos e som. Daqui saem as hitboxes e hurtboxes por quadro,
// derivadas do próprio esqueleto da animação (o que se vê é o que acerta).
'use strict';

const MOVES = {};
const AI_DATA = {}; // rotas de combo e preferências da IA por personagem
const AI_PLUS = {}; // acréscimos às rotas (golpes por direção, combo fluido), aplicados depois do ai.js

// ordem de leitura da entrada no chão e no ar (primeiro que existir no personagem vence).
// Cada botão tem um golpe parado e um por direção (→ ↑ ↓ ←); no ar, parado e ↓.
const GROUND_SLOTS = [
  ['X', IN.SUPER, null], ['X', IN.SPECIAL | IN.HEAVY, 'combo'],
  ['SF', IN.SPECIAL, 'F'], ['SB', IN.SPECIAL, 'B'], ['SD', IN.SPECIAL, 'D'], ['SU', IN.SPECIAL, 'U'], ['SN', IN.SPECIAL, null],
  ['HU', IN.HEAVY, 'U'], ['HF', IN.HEAVY, 'F'], ['HD', IN.HEAVY, 'D'], ['HB', IN.HEAVY, 'B'], ['H', IN.HEAVY, null],
  ['KU', IN.KICK, 'U'], ['KF', IN.KICK, 'F'], ['KD', IN.KICK, 'D'], ['KB', IN.KICK, 'B'], ['K', IN.KICK, null],
  ['LU', IN.LIGHT, 'U'], ['LF', IN.LIGHT, 'F'], ['LD', IN.LIGHT, 'D'], ['LB', IN.LIGHT, 'B'], ['L1', IN.LIGHT, null],
];
const AIR_SLOTS = [
  ['JX', IN.SUPER, null],
  ['JSD', IN.SPECIAL, 'D'], ['JS', IN.SPECIAL, null],
  ['JHD', IN.HEAVY, 'D'], ['JH', IN.HEAVY, null],
  ['JKD', IN.KICK, 'D'], ['JK', IN.KICK, null],
  ['JLD', IN.LIGHT, 'D'], ['JL', IN.LIGHT, null],
];

// sequências de leve e de chute, parado ou com direção: repetir a mesma entrada durante o golpe
// que abre a sequência sai a etapa 2; com dois golpes já acertados, a entrada vira o combo fluido
// daquela direção (→ avança e arremessa, ↓ derruba, ↑ sobe atrás do oponente, ← passa para as costas)
const STRING_NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const STRING_FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const FIN_IDS = new Set(Object.values(STRING_FIN));
// golpe → entrada que o produz (a etapa 2 e o combo fluido usam a mesma entrada da etapa 1)
const STRING_SLOT = {};
for (const s in STRING_NEXT) STRING_SLOT[STRING_NEXT[s]] = s;
for (const s in STRING_FIN) STRING_SLOT[STRING_FIN[s]] = s;

// nível de cancelamento: um golpe que conectou pode emendar em outro de nível igual ou maior
// (leve < chute < pesado < especial < supremo), sem repetir golpes na mesma sequência
function moveTier(id, d) {
  if (id === 'X' || id === 'JX') return 5;
  if (d.special) return 4;
  if (FIN_IDS.has(id)) return 0; // o combo fluido termina a sequência
  const b = id.startsWith('J') ? id[1] : id[0];
  return b === 'L' ? 1 : b === 'K' ? 2 : b === 'H' ? 3 : 0;
}

// ---------- ajudas para roteiros de golpe (script) ----------
// corre até ficar a `gap` do oponente (perseguição depois de um empurrão)
function chaseTo(F, O, gap, maxV) {
  const d = (O.x - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// salta atrás do oponente lançado: impulso para cima e deriva até ele
function leapAfter(F, O, vy, maxVx) {
  F.vy = vy;
  F.vx = clamp((O.x - F.x) * 3, -maxVx, maxVx);
}
// passa para o outro lado do oponente e vira para ele (encostado na parede, para do lado de cá)
function crossUp(M, F, O, gap, ev) {
  const lim = ARENA.half - ARENA.wallPad;
  const side = O.x >= F.x ? 1 : -1;
  const x0 = F.x;
  let x = O.x + side * gap;
  if (Math.abs(x) > lim) x = O.x - side * gap;
  F.x = clamp(x, -lim, lim);
  F.face = sgn(O.x - F.x) || -F.face;
  if (ev) emit(M, ev, F, { x0, x1: F.x });
}

const HIT_DEFAULTS = {
  dmg: 40, stun: 16, bstun: 10, kb: [200, 0], akb: null, stop: 5, h: 'mid',
  chip: 0, g: null, fx: 'hit', sfx: 'mid', pad: 16, n: 3, push: 1,
};

function bodyBox(S) {
  const R = S.R;
  const xs = [S.hip[0], S.neck[0], S.head[0]];
  const x0 = Math.min(...xs) - 20 * R.s, x1 = Math.max(...xs) + 20 * R.s;
  const top = Math.min(S.head[1], S.neck[1], S.hip[1]) - R.hr - 2;
  const bot = Math.max(S.fF[1], S.fB[1], S.hip[1] + 12, S.kF[1], S.kB[1]);
  return [x0, top, x1 - x0, bot - top];
}

function sampleSkel(C, anim, f) {
  const P = new Float32Array(NP);
  sampleAnim(anim, f, P);
  return solvePose(P, C.R, 0, 0, 1);
}

function jointAt(S, j) {
  if (j === 'mid' && S.tip) return [lerp(S.butt[0], S.tip[0], 0.55), lerp(S.butt[1], S.tip[1], 0.55)];
  // ponta da lâmina da foice (perpendicular ao cabo, para a frente)
  if (j === 'blade' && S.tip) {
    const dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy) || 1;
    // `aux` torce o cabo nas mãos (a lâmina vira para o outro lado: os cortes que sobem com a ponta na frente)
    const tw = 1 - 2 * clamp(S.P ? S.P[PX.aux] : 0, 0, 1);
    const f = (Math.sign(S.face) || 1) * tw, k = 60 * S.R.s;
    return [S.tip[0] - dy / L * f * k - dx / L * 20, S.tip[1] + dx / L * f * k - dy / L * 20];
  }
  if (j === 'chest') return [lerp(S.hip[0], S.neck[0], 0.6), lerp(S.hip[1], S.neck[1], 0.6)];
  return S[j] || null;
}

// caixas ao longo de um membro/arma (polilinha de juntas): acompanham diagonais e não "atravessam" o alvo
function segBoxes(S, seg, pad) {
  const lines = typeof seg[0] === 'string' ? [seg] : seg;
  const out = [];
  for (const line of lines) {
    const pts = line.map(j => jointAt(S, j)).filter(Boolean);
    if (pts.length === 1) out.push([pts[0][0] - pad, pts[0][1] - pad, pad * 2, pad * 2]);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.ceil(L / (pad * 1.3)));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) {
        const x = lerp(a[0], b[0], k / n), y = lerp(a[1], b[1], k / n);
        out.push([x - pad, y - pad, pad * 2, pad * 2]);
      }
    }
  }
  return out;
}

function compileHit(C, anim, h, idx, moveId) {
  const hit = Object.assign({}, HIT_DEFAULTS, h, { idx });
  if (hit.g === null) hit.g = Math.round(hit.dmg * 0.4);
  if (!hit.akb) hit.akb = [hit.kb[0], Math.min(hit.kb[1], -380)];
  hit.boxes = []; // por quadro ativo: lista de caixas
  for (let k = 0; k < hit.n; k++) {
    if (hit.box) { hit.boxes.push([hit.box]); continue; }
    const S = sampleSkel(C, anim, hit.f + k);
    const pad = hit.pad * C.R.s;
    const bs = hit.seg ? segBoxes(S, hit.seg, pad) : [skelBox(S, hit.j || ['hF'], pad)].filter(Boolean);
    if (!bs.length) throw new Error(`hitbox sem juntas visíveis: ${C.id}.${moveId} golpe ${idx}`);
    hit.boxes.push(bs);
  }
  if (hit.ch) hit.ch = Object.assign({}, hit, hit.ch, { ch: null });
  return hit;
}

function compileMoves(C) {
  const defs = MOVES[C.id] || {};
  C.moves = {};
  for (const id in defs) {
    const d = defs[id];
    const total = d.s + d.a + d.r;
    const anim = compileAnim({ k: d.anim, len: total, blend: d.blend !== undefined ? d.blend : 2 }, C.lib, C.seed, `${C.id}.mv.${id}`);
    C.anims['mv.' + id] = anim;
    const mv = Object.assign({ id, total, cancel: [], cw: [d.s, d.s + d.a + 8], air: false }, d, { animId: 'mv.' + id });
    mv.tier = d.tier !== undefined ? d.tier : moveTier(id, d);
    // golpes comuns cancelam por nível; especiais e supremos só pela lista própria
    mv.tierCancel = d.tierCancel !== undefined ? d.tierCancel : mv.tier >= 1 && mv.tier <= 3;
    // sequência: a mesma entrada durante a etapa 1 sai a etapa 2 (no leve parado: L1 › L2 › L3)
    if (!mv.chain && STRING_NEXT[id] && defs[STRING_NEXT[id]]) mv.chain = { [id]: STRING_NEXT[id] };
    if (!mv.chain && id === 'L2' && defs.L3) mv.chain = { L1: 'L3' };
    mv.hits = (d.hits || []).map((h, i) => compileHit(C, anim, h, i, id));
    // hurtboxes por quadro: corpo + membros que golpeiam (a arma não tem hurtbox)
    const firstActive = mv.hits.length ? Math.min(...mv.hits.map(h => h.f)) : total;
    const limbs = new Set();
    for (const h of mv.hits) {
      const js = (h.j || []).concat(h.seg ? [].concat(...(typeof h.seg[0] === 'string' ? [h.seg] : h.seg)) : []);
      for (const j of js) if (['hF', 'hB', 'fF', 'fB', 'eF', 'eB', 'kF'].includes(j)) limbs.add(j);
    }
    mv.hurt = [];
    for (let f = 0; f < total; f++) {
      const S = sampleSkel(C, anim, f);
      const boxes = [bodyBox(S)];
      if (f >= firstActive && limbs.size) { const lb = skelBox(S, [...limbs], 9 * C.R.s); if (lb) boxes.push(lb); }
      mv.hurt.push(boxes);
    }
    validateMove(C, mv);
    C.moves[id] = mv;
  }
  // hurtbox padrão (postura) e no ar
  const S0 = solvePose(C.seed, C.R, 0, 0, 1);
  C.hurtStand = bodyBox(S0);
}

function validateMove(C, mv) {
  const where = `${C.id}.${mv.id}`;
  for (const h of mv.hits) {
    if (h.f < 0 || h.f + h.n > mv.total) throw new Error(`${where}: golpe fora da duração`);
    if (!mv.multi && !mv.proj && (h.f < mv.s || h.f + h.n > mv.s + mv.a + (mv.lateHits || 0))) {
      throw new Error(`${where}: janela ativa ${h.f}+${h.n} fora de startup ${mv.s} / ativo ${mv.a}`);
    }
  }
  if (mv.anim[mv.anim.length - 1][0] > mv.total) throw new Error(`${where}: animação mais longa que o golpe`);
}

// vantagem de quadros (exibida no modo treino)
function frameAdvantage(mv) {
  if (!mv.hits.length) return null;
  const last = mv.hits[mv.hits.length - 1];
  const after = mv.total - (last.f + 1);
  return { hit: last.stun - after, block: last.bstun - after };
}

// direção pressionada relativa ao lutador (agora ou k quadros atrás)
function relDir(F) { return relDirAt(F, 0); }
function relDirAt(F, k) {
  const b = inAt(F, k);
  if (b & IN.DOWN) return 'D';
  if (b & IN.UP) return 'U';
  if (b & fwdBit(F)) return 'F';
  if (b & backBit(F)) return 'B';
  return null;
}
