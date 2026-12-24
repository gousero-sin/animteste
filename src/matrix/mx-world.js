// 3DMatrix: o mundo dos poderes 3D dentro da simulação. Um poder é uma ENTIDADE com posição (x, y, z), giro (rx, ry, rz),
// velocidades e dados próprios; a cada quadro ela anda e a sua FATIA (mx-math.js) é o que acerta: só machuca onde cruza o
// plano da luta. Tudo é dado puro (números e listas), então o replay copia com structuredClone.
//
// Quem escreve um lutador:
//   mxDefine('serafimAro', { life, hits, rehit, slab, limit, hit: {...}, init, step, slice, active, onContact, onEnd, ... })
//   const E = mxSpawn(M, F, O, 'serafimAro', { ... })         // nasce no lutador; init põe no lugar
//   mxOf(M, F.slot, 'serafimAro')                              // as vivas desse dono
//   mxKill(M, E, 'motivo')
// Campos da definição (todos opcionais, menos slice quando o poder acerta):
//   init(M, F, O, E, o)       posição e dados de partida
//   step(M, F, O, E)          anda; sem step, a entidade anda pelas velocidades (mxDrift)
//   slice(E, F, M)            as cápsulas no plano: use mxSliceRing / mxSlicePath / mxSliceSphere
//   active(E, M)              false = agora não acerta (ainda aparece)
//   hitOf(M, F, O, E)         troca campos do acerto (dano, empurrão) na hora
//   onContact(M, F, O, E, r, p)  r = 'hit' | 'block' | 'parry' | 'armor' | 'counter' | 'absorbed'
//   onEnd(M, F, O, E, why)
//   hits: quantas vezes acerta (padrão 1; Infinity não: use 999), rehit: quadros entre acertos, limit: máximo por dono
//   hurtKills: true = some quando o dono apanha; reflect: true = um golpe refletor devolve; wall: true = parede sólida para
//
// O gerente é UM projétil sem corpo por partida (molde do yngMestre e do emsMestre: sólido, em x = 1e6), que anda no
// projStep depois dos dois lutadores: primeiro todas as entidades andam, depois todas testam o acerto. Por isso o mesmo
// lutador dos dois lados dá resultado igual nos dois slots.
'use strict';

const MXK = {};                       // definições por tipo
const MX_FAR = 1e6;
const MX_HURT = new Set(['hitstun', 'juggle', 'gbreak', 'ko', 'koDown', 'cineVictim', 'grabbed', 'frozen', 'parried']);

function mxDefine(kind, def) {
  if (MXK[kind]) throw new Error('3DMatrix: tipo repetido ' + kind);
  MXK[kind] = def;
  // os ganchos do elenco (onDefend, absorbHit, modHit) leem PROJ[P.type]: cada tipo tem a sua ficha de projétil
  PROJ['mx:' + kind] = { life: 1e9, hits: 1, solid: false, noClash: true, noReflect: !def.reflect, mx: true, hit: def.hit || { dmg: 1, stun: 1, kb: [0, 0] }, init() {}, active() { return false; } };
  return def;
}

PROJ.mxMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = MX_FAR; P.y = -9000; },
  active() { return false; },
  box: () => [MX_FAR, -9000, 1, 1],
  step(M, P) { P.x = MX_FAR; P.y = -9000; P.t = 1; mxWorldStep(M, P.o); },
};

// lista das entidades vivas da partida (vazia antes do primeiro poder)
const MX_NONE = Object.freeze([]);
function mxWorld(M) { const P = M.projectiles.find(q => q.type === 'mxMestre'); return P ? P.o : null; }
function mxAll(M) { const W = mxWorld(M); return W ? W.list : MX_NONE; }
function mxOf(M, slot, kind) { return mxAll(M).filter(E => !E.dead && E.slot === slot && (!kind || E.kind === kind)); }
function mxFirst(M, slot, kind) { return mxAll(M).find(E => !E.dead && E.slot === slot && E.kind === kind) || null; }

function mxSpawn(M, F, O, kind, o) {
  const def = MXK[kind];
  if (!def) throw new Error('3DMatrix: tipo desconhecido ' + kind);
  let W = mxWorld(M);
  if (!W) {
    const P = {
      id: ++M.pid, type: 'mxMestre', owner: F.slot, x: MX_FAR, y: -9000, vx: 0, vy: 0, face: 1,
      t: 0, life: 1e9, hits: 1, hitCD: 0, dead: false, hp: 0, o: { list: [] },
    };
    M.projectiles.unshift(P);
    W = P.o;
  }
  if (def.limit) {
    const own = mxOf(M, F.slot, kind);
    for (let i = 0; i <= own.length - def.limit; i++) mxKill(M, own[i], 'replace');
  }
  const E = {
    id: ++M.pid, kind, slot: F.slot, char: F.char, face: F.face, t: 0, life: def.life || 120, dead: false,
    x: F.x, y: F.y - 110, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, s: 1,
    hits: def.hits || 1, cd: 0, n: 0, k: F.mxHost ? F.mxHost.k : 1,
  };
  if (def.init) def.init(M, F, O, E, o || {});
  W.list.push(E);
  emit(M, 'mxSpawn', F, { kind, id: E.id, px: E.x, py: E.y, pz: E.z });
  return E;
}

function mxKill(M, E, why) {
  if (E.dead) return;
  E.dead = true;
  const F = M.fighters[E.slot], O = M.fighters[1 - E.slot], def = MXK[E.kind];
  if (def.onEnd) def.onEnd(M, F, O, E, why);
  emit(M, 'mxEnd', F, { kind: E.kind, id: E.id, px: E.x, py: E.y, pz: E.z, why });
}

// anda pelas velocidades (u/s e rad/s)
function mxDrift(E) {
  E.x += E.vx * DT; E.y += E.vy * DT; E.z += E.vz * DT;
  E.rx += E.wx * DT; E.ry += E.wy * DT; E.rz += E.wz * DT;
}

function mxSliceOf(M, E) {
  const def = MXK[E.kind];
  return def.slice ? def.slice(E, M.fighters[E.slot], M) : MX_NONE;
}

function mxStepOne(M, E) {
  const def = MXK[E.kind], F = M.fighters[E.slot], O = M.fighters[1 - E.slot];
  E.t++;
  if (E.cd > 0) E.cd--;
  if (def.hurtKills && MX_HURT.has(F.st)) { mxKill(M, E, 'hurt'); return; }
  if (def.step) def.step(M, F, O, E); else mxDrift(E);
  if (!E.dead && E.t >= E.life) mxKill(M, E, 'life');
}

// o acerto com os números já completos (como os projéteis: HIT_DEFAULTS, desgaste e empurrão no ar)
function mxHitOf(M, F, O, E) {
  const def = MXK[E.kind];
  if (!def._hit) def._hit = Object.assign({}, HIT_DEFAULTS, { idx: 0, g: null }, def.hit);
  const h = Object.assign({}, def._hit, def.hitOf ? def.hitOf(M, F, O, E) : null);
  if (h.g === null || h.g === undefined) h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  return h;
}

// golpe refletor do rival no caminho da fatia
function mxReflected(M, D, slice) {
  if (D.st !== 'attack') return null;
  const mv = moveOf(D);
  if (!mv || !mv.reflect || D.mf < mv.reflect[0] || D.mf > mv.reflect[1]) return null;
  return mxSliceHit(slice, [worldBox(D, mv.reflectBox || [-20, -200, 150, 200])]);
}

function mxStrike(M, E) {
  const def = MXK[E.kind];
  if (E.dead || E.cd > 0 || E.hits <= 0 || !def.slice || !def.hit) return;
  if (def.active && !def.active(E, M)) return;
  const A = M.fighters[E.slot], D = M.fighters[1 - E.slot];
  const slice = def.slice(E, A, M);
  if (!slice.length) return;
  if (def.reflect) {
    const p = mxReflected(M, D, slice);
    if (p) {
      E.slot = D.slot; E.face = -E.face; E.vx = -E.vx * 1.15; E.t = Math.min(E.t, 8); E.cd = 6;
      emit(M, 'reflect', D, { px: p[0], py: p[1] });
      return;
    }
  }
  if (def.wall) {
    const W = M.projectiles.find(P => !P.dead && P.owner !== E.slot && projDef(P).solid && P.type !== 'mxMestre' && mxSliceHit(slice, [projBox(P)]) && !wallOpenToOwner(M, P));
    if (W) { damageWall(M, W, 0, null); mxKill(M, E, 'blocked'); return; }
  }
  if (D.pinv) return;
  const p = mxSliceHit(slice, hurtboxes(D));
  if (!p) return;
  // o projétil que os ganchos do elenco veem: tipo, posição, lado e o número da entidade
  const dir = E.vx > 1 ? 1 : E.vx < -1 ? -1 : (sgn(D.x - E.x) || E.face);
  const P = { id: E.id, type: 'mx:' + E.kind, owner: E.slot, x: p[0], y: p[1], vx: dir * 1e-3, vy: 0, face: dir, t: E.t, life: E.life, hits: 1, hitCD: 0, dead: false, hp: 0, o: {}, mx: true, mxk: E.k };
  const r = applyContact(M, A, D, mxHitOf(M, A, D, E), p, P);
  E.hits--; E.n++;
  E.cd = def.rehit || 14;
  if (def.onContact) def.onContact(M, A, D, E, r, p);
  if (P.dead || E.hits <= 0) mxKill(M, E, r);
}

// roda f com o dono da entidade "sendo" quem a criou (o Roux com um poder emprestado)
function mxAs(M, E, f) {
  const F = M.fighters[E.slot];
  if (F.char !== E.char) mxHosted(M, F, E.char, E.k || 1, f); else f();
}

function mxWorldStep(M, W) {
  const n = W.list.length;           // quem nasce durante o passo anda a partir do próximo quadro
  for (let i = 0; i < n; i++) { const E = W.list[i]; if (!E.dead) mxAs(M, E, () => mxStepOne(M, E)); }
  for (let i = 0; i < n; i++) { const E = W.list[i]; if (!E.dead) mxAs(M, E, () => mxStrike(M, E)); }
  if (W.list.some(E => E.dead)) W.list = W.list.filter(E => !E.dead);
}

// perigo para a CPU: a menor distância (u) entre o lutador `slot` e os poderes 3D do rival que podem acertar agora
function mxDanger(M, slot) {
  const F = M.fighters[slot];
  let best = Infinity, who = null;
  for (const E of mxAll(M)) {
    const def = MXK[E.kind];
    if (E.dead || E.slot === slot || !def.hit || !def.slice || (def.active && !def.active(E, M))) continue;
    const d = mxSliceDist(def.slice(E, M.fighters[E.slot], M), F.x, F.y - 100);
    if (d < best) { best = d; who = E; }
  }
  return { d: best, E: who };
}
