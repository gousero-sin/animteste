// Motor 4.5 "Kinesis": perfil de movimento por lutador e por golpe, e as curvas que o 4.5 usa por cima do 4.0.
// Só apresentação: a simulação nunca carrega este arquivo (src/v4/ fica fora do pacote de simulação) e, nos quadros
// ativos de um golpe, nada daqui mexe na pose. Um lutador opta com `engine: 4.5` e descreve o próprio jeito de se
// mover com defineMotion('<id>', { weight, snap, antic, over, follow, lead, arc, squash, hold, ... }).
'use strict';

const M45_SQUASH_MAX = 0.14;   // amassar e esticar do corpo inteiro: no máximo 14%
const M45_ANTIC_HIP = 26;      // contra-pose do preparo: recuo máximo do quadril (unidades do rig)
const M45_ANTIC_LEAN = 18;     // e inclinação máxima do tronco (graus)
const M45_FOLLOW_MAX = 3;      // atraso máximo do arrasto (quadros)
const M45_OVER_REACH = 22;     // passagem do ponto: quanto a ponta passa do alvo com over = 1 (unidades)
const M45_HOLD_DRIFT = 0.5;    // pausa viva: fração da última velocidade que continua andando
const M45_LEADS = ['hip', 'chest', 'head', 'hand', 'foot'];

const M45_DEFAULTS = Object.freeze({
  weight: 1, snap: 1, antic: 0.5, over: 0.25, follow: 0.5, lead: 'hip', arc: 0.5, squash: 0.4, hold: 0.3,
  blend: Object.freeze({}),
  air: Object.freeze({ rise: null, apex: null, fall: null, apexV: 240 }),
  loco: Object.freeze({ sway: 0, bob: 0, brake: null, lean: 1 }),
  idle: Object.freeze({
    breath: Object.freeze({ amp: 1, period: 3.2 }),
    shift: Object.freeze({ amp: 4, period: 7 }),
    alert: Object.freeze({ dist: 220, lean: -3, pose: null }),
    fidgets: Object.freeze([]),
  }),
  react: Object.freeze({ pop: 1, arms: 1, guard: 1, splat: 1 }),
  moves: Object.freeze({}),
  hooks: Object.freeze({}),
});

// chaves aceitas: no topo, em cada objeto aninhado e no perfil de golpe
const M45_NESTED = { air: M45_DEFAULTS.air, loco: M45_DEFAULTS.loco, idle: M45_DEFAULTS.idle, react: M45_DEFAULTS.react };
const M45_IDLE_NESTED = { breath: M45_DEFAULTS.idle.breath, shift: M45_DEFAULTS.idle.shift, alert: M45_DEFAULTS.idle.alert };
const M45_MOVE_KEYS = new Set(['weight', 'snap', 'antic', 'over', 'follow', 'lead', 'arc', 'squash', 'hold']);
const M45_HOOK_KEYS = new Set(['pre', 'post', 'skel', 'react']);

const MOTION45 = {};
const M45_CACHE = new Map();

function m45Warn(id, path) {
  if (typeof console !== 'undefined' && console.warn) console.warn(`defineMotion('${id}'): chave desconhecida ${path}`);
}

// confere as chaves do perfil e avisa (sem quebrar) sobre o que o motor não conhece
function m45Check(id, prof) {
  for (const k in prof) {
    if (!(k in M45_DEFAULTS)) { m45Warn(id, k); continue; }
    const v = prof[k];
    if (M45_NESTED[k] && v && typeof v === 'object') {
      for (const n in v) {
        if (!(n in M45_NESTED[k])) { m45Warn(id, `${k}.${n}`); continue; }
        if (k === 'idle' && M45_IDLE_NESTED[n] && v[n] && typeof v[n] === 'object') {
          for (const q in v[n]) if (!(q in M45_IDLE_NESTED[n])) m45Warn(id, `idle.${n}.${q}`);
        }
      }
    }
    if (k === 'moves' && v) for (const mv in v) for (const q in v[mv]) if (!M45_MOVE_KEYS.has(q)) m45Warn(id, `moves.${mv}.${q}`);
    if (k === 'hooks' && v) for (const q in v) if (!M45_HOOK_KEYS.has(q)) m45Warn(id, `hooks.${q}`);
    if (k === 'lead' && !M45_LEADS.includes(v)) m45Warn(id, `lead = ${v}`);
  }
}

function defineMotion(id, prof) {
  const p = prof || {};
  m45Check(id, p);
  MOTION45[id] = p;
  for (const key of M45_CACHE.keys()) if (key.startsWith(id + '|')) M45_CACHE.delete(key);
  return p;
}

function m45Merge(base, over) {
  if (!over || typeof over !== 'object') return base;
  const out = Object.assign({}, base);
  for (const k in over) if (k in base) out[k] = over[k];
  return Object.freeze(out);
}

// padrão + perfil do lutador + perfil do golpe, congelado e guardado em cache
function m45Profile(id, moveId) {
  const key = id + '|' + (moveId || '');
  let P = M45_CACHE.get(key);
  if (P) return P;
  const prof = MOTION45[id] || {};
  const out = Object.assign({}, M45_DEFAULTS);
  for (const k in prof) {
    if (!(k in M45_DEFAULTS)) continue;
    if (M45_NESTED[k]) out[k] = m45Merge(M45_DEFAULTS[k], prof[k]);
    else out[k] = prof[k];
  }
  if (prof.idle) {
    const idle = Object.assign({}, out.idle);
    for (const n in M45_IDLE_NESTED) if (prof.idle[n]) idle[n] = m45Merge(M45_IDLE_NESTED[n], prof.idle[n]);
    out.idle = Object.freeze(idle);
  }
  if (prof.blend) out.blend = Object.freeze(Object.assign({}, prof.blend));
  if (prof.hooks) out.hooks = Object.freeze(Object.assign({}, prof.hooks));
  const mv = moveId && prof.moves && prof.moves[moveId];
  if (mv) for (const k in mv) if (M45_MOVE_KEYS.has(k)) out[k] = mv[k];
  out.weight = clamp(+out.weight || 1, 0.4, 2);
  for (const k of ['antic', 'follow', 'arc', 'squash', 'hold']) out[k] = clamp(+out[k] || 0, 0, 1);
  out.over = clamp(+out.over || 0, 0, 0.6);
  out.snap = clamp(+out.snap || 1, 0.3, 3);
  if (!M45_LEADS.includes(out.lead)) out.lead = 'hip';
  P = Object.freeze(out);
  M45_CACHE.set(key, P);
  return P;
}

// semente do gerador por lutador e por lado (gestos soltos iguais em toda captura)
function m45Seed(id, slot) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) + (slot | 0) * 7919 + 45;
}

// ---------- curvas ----------

// tempo do desenho para o tempo real do golpe: o do 4.0, com o expoente pelo `snap` e pelo `weight`
// (pesado segura mais e assenta mais devagar); identidade nos quadros ativos
function m45Spaced(frame, s, a, end, snap, weight) {
  if (frame <= 0 || frame >= end) return frame;
  const kin = clamp(1 + (K4_SPACE_IN - 1) * snap * (0.75 + 0.25 * weight), 1, 3);
  const kout = clamp(1 + (K4_SPACE_OUT - 1) * (0.7 + 0.3 * weight), 1, 3);
  if (s > 1 && frame < s) return s * Math.pow(frame / s, kin);
  const out = s + a;
  if (frame > out && end > out) return out + (end - out) * (1 - Math.pow(1 - (frame - out) / (end - out), kout));
  return frame;
}

// trecho da animação em que o quadro cai: [chave de saída, chave de chegada, u linear]
const M45_SEG = { a: null, b: null, u: 0 };
function m45Segment(A, t) {
  const K = A.keys, n = K.length;
  M45_SEG.a = M45_SEG.b = null;
  if (n < 2 || A.loop) return M45_SEG;
  if (t <= K[0].f || t >= K[n - 1].f) return M45_SEG;
  let i = 0;
  while (i < n - 2 && K[i + 1].f <= t) i++;
  const dt = K[i + 1].f - K[i].f;
  M45_SEG.a = K[i]; M45_SEG.b = K[i + 1]; M45_SEG.u = dt > 0 ? (t - K[i].f) / dt : 1;
  return M45_SEG;
}

// pontas em arco: a mão gira em volta do ombro e o pé em volta do quadril, em vez de cortar caminho por dentro
// (o raio vai das duas chaves ao meio do caminho; só empurra para fora). Não amostra nada a mais.
const M45_ARC_TIPS = [['hF.0', 'hF.1', null], ['hB.0', 'hB.1', null], ['fF.0', 'fF.1', 'hip'], ['fB.0', 'fB.1', 'hip']];
function m45ArcSample(A, t, out, arc) {
  if (arc <= 0) return out;
  const seg = m45Segment(A, t);
  if (!seg.a) return out;
  const a = seg.a.v, b = seg.b.v, u = seg.u;
  const hx = PX['hip.0'], hy = PX['hip.1'];
  for (const [nx, ny, rel] of M45_ARC_TIPS) {
    const ix = PX[nx], iy = PX[ny];
    // pé que fica no chão nas duas chaves desliza pelo chão: em arco ele afundaria ou sairia do alcance da perna
    if (rel && a[iy] >= -2 && b[iy] >= -2) continue;
    const ax = a[ix] - (rel ? a[hx] : 0), ay = a[iy] - (rel ? a[hy] : 0);
    const bx = b[ix] - (rel ? b[hx] : 0), by = b[iy] - (rel ? b[hy] : 0);
    const cx = out[ix] - (rel ? out[hx] : 0), cy = out[iy] - (rel ? out[hy] : 0);
    const ra = Math.hypot(ax, ay), rb = Math.hypot(bx, by), rc = Math.hypot(cx, cy);
    const want = lerp(ra, rb, u);
    if (rc < 1 || want <= rc) continue;
    // só onde a ponta passa perto do centro (a corda corta por dentro do arco)
    const k = 1 + (want / rc - 1) * arc;
    out[ix] += cx * (k - 1); out[iy] += cy * (k - 1);
  }
  return out;
}

// arrasto: grupos de canais com atraso. Quem lidera chega na hora; os outros em meio atraso ou no atraso inteiro
const M45_GROUPS = {
  hip: ['hip.0', 'hip.1'], chest: ['ln'], head: ['hd'], handF: ['hF.0', 'hF.1'], handB: ['hB.0', 'hB.1'],
  foot: ['fF.0', 'fF.1', 'fB.0', 'fB.1'],
};
const M45_LEAD_ORDER = {
  hip: { mid: ['chest', 'handF', 'foot'], last: ['head', 'handB'] },
  chest: { mid: ['hip', 'handF', 'head'], last: ['handB', 'foot'] },
  head: { mid: ['chest'], last: ['hip', 'handF', 'handB', 'foot'] },
  hand: { mid: ['chest', 'head'], last: ['hip', 'foot'] },
  foot: { mid: ['hip'], last: ['chest', 'head', 'handF', 'handB'] },
};
const M45_LEAD_IDX = {};
for (const lead in M45_LEAD_ORDER) {
  const idx = n => M45_LEAD_ORDER[lead][n].flatMap(g => M45_GROUPS[g].map(c => PX[c]));
  M45_LEAD_IDX[lead] = { mid: Int16Array.from(idx('mid')), last: Int16Array.from(idx('last')) };
}

// `out` já tem o quadro t; tmp é um vetor de trabalho. Duas amostras a mais, no máximo.
function m45Overlap(A, t, out, follow, lead, tmp) {
  const d = clamp(follow, 0, 1) * M45_FOLLOW_MAX;
  if (d < 0.05 || t <= 0) return out;
  const L = M45_LEAD_IDX[lead] || M45_LEAD_IDX.hip;
  sampleAnim(A, Math.max(0, t - d * 0.5), tmp);
  for (let k = 0; k < L.mid.length; k++) out[L.mid[k]] = tmp[L.mid[k]];
  sampleAnim(A, Math.max(0, t - d), tmp);
  for (let k = 0; k < L.last.length; k++) out[L.last[k]] = tmp[L.last[k]];
  return out;
}

// contato com o chão na hora: o pé que a pose planta agora (Q: o alvo antes do arrasto e do arco) sai do arrasto, e o
// que ela planta logo adiante (chave plantada a menos de d + 4 quadros do desenho; `rate` = quadros da animação por quadro
// do desenho) vai saindo aos poucos, para pousar no quadro certo sem salto. Lê só as chaves (nenhuma amostra a mais). Tirar o pé do chão atrasado continua valendo (é arrasto).
const M45_FOOT_CH = Int16Array.of(PX['fF.0'], PX['fF.1'], PX['fB.0'], PX['fB.1']);  // x, y de cada pé
function m45PlantFeet(A, t, out, Q, d, rate = 1) {
  if (d < 0.05 || A.loop) return out;
  const K = A.keys, W = (d + 4) * rate;
  for (let q = 0; q < 4; q += 2) {
    const ix = M45_FOOT_CH[q], iy = M45_FOOT_CH[q + 1];
    let w = Q[iy] >= -2 ? 1 : 0;
    if (!w) {
      for (let j = 0; j < K.length; j++) {
        const f = K[j].f;
        if (f <= t) continue;
        if (f > t + W) break;
        if (K[j].v[iy] >= -2) { w = 1 - (f - t) / W; break; }
      }
    }
    if (w > 0) { out[ix] = lerp(out[ix], Q[ix], w); out[iy] = lerp(out[iy], Q[iy], w); }
  }
  return out;
}

// leva os dois pés de `out` para os de Q (peso w)
function m45FeetToward(out, Q, w) {
  for (let q = 0; q < 4; q++) { const i = M45_FOOT_CH[q]; out[i] = lerp(out[i], Q[i], w); }
  return out;
}

// leva a ponta que bate (mão da frente ou pé da frente) de `out` para a de Q (peso w)
function m45TipToward(out, Q, foot, w) {
  const ix = foot ? PX['fF.0'] : PX['hF.0'], iy = foot ? PX['fF.1'] : PX['hF.1'];
  out[ix] = lerp(out[ix], Q[ix], w); out[iy] = lerp(out[iy], Q[iy], w);
  return out;
}

// pose de ar pela velocidade vertical: subida, ápice e queda. Devolve o peso de cada uma em W (três números)
function m45AirWeights(vy, apexV, W) {
  const v = clamp(vy / Math.max(40, apexV), -2, 2);
  const up = clamp(-v - 0.5, 0, 1), down = clamp(v - 0.5, 0, 1);
  W[0] = up; W[2] = down; W[1] = 1 - up - down;
  return W;
}

// mistura a pose de ar no alvo (poses do perfil quando existem; senão um retoque procedural nos braços e joelhos)
function m45AirPose(tgt, vy, prof, poses, W, k) {
  m45AirWeights(vy, prof.air.apexV, W);
  if (poses && (poses[0] || poses[1] || poses[2])) {
    for (let i = 0; i < NP; i++) {
      if (IS_HOLD[i] || i === PX.rot || i === PX.turn) continue;
      let v = 0, w = 0;
      for (let j = 0; j < 3; j++) if (poses[j] && W[j] > 0) { v += poses[j][i] * W[j]; w += W[j]; }
      if (w > 0.001) tgt[i] = lerp(tgt[i], v / w, k * w);
    }
    return tgt;
  }
  // sem pose própria: braços sobem na queda, joelhos recolhem no ápice
  const fall = W[2] - W[0];
  tgt[PX['hF.1']] -= fall * 10 * k; tgt[PX['hB.1']] -= fall * 12 * k;
  tgt[PX['fF.1']] -= W[1] * 8 * k; tgt[PX['fB.1']] -= W[1] * 5 * k;
  tgt[PX.ln] += fall * 4 * k;
  return tgt;
}
