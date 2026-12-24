// Golpes do Roux (dados): a mecânica A COLEÇÃO e a base do kit. Os outros ficam em roux-special.js (especiais e a Galeria),
// roux-plus.js (tabela do elenco, direções e etapa 2), roux-combos.js (os dez combos) e roux-extra.js (IA, ganchos, cadastro).
//
// MECÂNICA DE ASSINATURA: A COLEÇÃO. Tudo é dado puro no lutador, com o prefixo `rux`:
//  - F.ruxM = [{ c, mv, n, id }]: até 3 máscaras (dono, golpe, usos que restam, número de série; o maior é a mais nova). A
//    posição 0 é a Primeira (SN), a 1 é a Segunda (SU).
//  - VESTIR = mxBorrow (src/matrix/mx-host.js): ele É o dono enquanto o golpe dura, com o golpe de verdade. onStart só grava a
//    intenção (F.ruxWant); afterState, no mesmo quadro, faz a troca. Durante a posse os ganchos do Roux não rodam: quem
//    acompanha é o gerente PROJ.ruxMestre (um por partida, também no espelho), no projStep, depois dos dois lutadores.
//  - FUSÃO: F.ruxFu guarda o segundo golpe; o gerente o começa no primeiro acerto do primeiro, ou no fim do ativo dele.
//  - PANTEÃO: F.ruxPan conta 360 quadros; SN, SF e SB vestem a 1ª, a 2ª e a 3ª de graça; no fim as três quebram.
//  - MÁSCARA CAÍDA: derrubado fora do Panteão, a mais nova cai no chão (mxDefine 'ruxCaida', 240 quadros): o rival a quebra
//    pisando, ele a recupera pisando.
//  - O gole da mordida (F.ruxSip) cura no começo do quadro seguinte: numa troca de mordidas os dois lados curam igual.
//  - Golpe roubado de outro Roux não tem posse (é o mesmo corpo): sai na versão crua, com F.ruxRaw ligado durante o começo.
'use strict';

const RUX_MAX = 3, RUX_USES = 2, RUX_K = 0.85, RUX_FU_K = 0.75, RUX_PAN_T = 360;
const RUX_FU_HOLD = 4, RUX_FU_TAIL = 5, RUX_FU_MAX = 90;
const RUX_DROP_T = 240, RUX_DROP_ARM = 16, RUX_DROP_R = 52;
const RUX_SPECIALS = 'SN SF SD SU SB HD HB JS JSD'.split(' ');
// as peças da casa: oito deuses com um golpe de ataque que alcança de longe e funciona sozinho (medido em out/3dmatrix/roux)
const RUX_HOUSE = [['tide', 'SN'], ['jian', 'SF'], ['shen', 'SN'], ['spark', 'SN'], ['crown', 'SF'], ['dormam', 'SF'], ['ronin', 'SF'], ['wind', 'SF']];
const RUX_LOST = new Set(['down', 'getup', 'tech', 'ko', 'koDown', 'timeLose', 'victory', 'intro']);

const ruxLim = () => ARENA.half - ARENA.wallPad;
const ruxFoe = O => histAt(O, 0) || O;
const ruxSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
const ruxBodyS = O => charOf(O).R.s * sizeOf(O);

// ---------- estado ----------
// peça da casa k (0, 1, 2...) deste round: só depende da semente e do round, nunca do lado; pula o próprio rival
function ruxHouse(M, foe, k = 0, skip) {
  let h = Math.imul(((M.opts && M.opts.seed) || 1234567) | 0, 0x9E3779B1) ^ Math.imul(M.round + 7, 0x85EBCA6B);
  h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D); h ^= h >>> 13;
  let left = k;
  for (let i = 0; i < RUX_HOUSE.length * 2; i++) {
    const q = RUX_HOUSE[((h >>> 0) + i) % RUX_HOUSE.length];
    if (q[0] === foe || !mxCanBorrow(q[0], q[1]) || (skip && skip.includes(q[0]))) continue;
    if (left-- <= 0) return q;
  }
  return RUX_HOUSE[0];
}
function ruxInit(M, F, O) {
  if (F.ruxM && F.ruxR === M.round) return;
  F.ruxR = M.round; F.ruxId = 1; F.ruxPan = 0; F.ruxFu = null; F.ruxWant = null; F.ruxRaw = 0; F.ruxDn = 0; F.ruxEye = 0; F.ruxAte = 0; F.ruxSip = 0;
  F.ruxVf = -9; F.ruxVx0 = 0; F.ruxVtx = 0; F.ruxUse = null;
  const q = ruxHouse(M, mxBaseChar(O));
  F.ruxM = [{ c: q[0], mv: ruxPick(q[0], q[1]), n: RUX_USES, id: 1 }];
  if (F.ruxLast === undefined) { F.ruxLast = null; F.ruxSeen = -1; }
  // contagens da partida inteira (IA e equilíbrio)
  if (!F.ruxCnt) F.ruxCnt = { steal: 0, wear: 0, fuse: 0, pan: 0, own: 0, lost: 0 };
}
const ruxHas = F => (F.ruxM ? F.ruxM.length : 0);
const ruxMaskMv = m => CHARS[m.c].moves[m.mv];

// ---------- roubar ----------
function ruxSteal(M, F, O, c, mv, why, at) {
  ruxInit(M, F, O);
  if (F.ruxPan > 0 || !CHARS[c]) return false;
  const real = ruxPick(c, mv), id = ++F.ruxId, old = F.ruxM.find(m => m.c === c && m.mv === real);
  const rest = F.ruxM.filter(m => m !== old);
  const list = [{ c, mv: real, n: RUX_USES, id }].concat(rest);
  if (list.length > RUX_MAX) {
    const last = list.reduce((a, b) => (b.id < a.id ? b : a));
    emit(M, 'ruxBreak', F, { c: last.c, mv: last.mv, why: 'cheia', px: F.x, py: F.y - 150 });
    list.splice(list.indexOf(last), 1);
  }
  F.ruxM = list; F.ruxEye = M.frame; F.ruxCnt.steal++;
  emit(M, 'ruxSteal', F, { c, mv: real, why, again: !!old, target: O.slot, px: at ? at[0] : O.x, py: at ? at[1] : O.y - 130 });
  return true;
}
// o último especial que o rival usou (ou o SN dele)
function ruxStealLast(M, F, O, why, at) {
  const q = F.ruxLast || { c: mxBaseChar(O), mv: 'SN' };
  return ruxSteal(M, F, O, q.c, q.mv, why, at);
}
function ruxWatch(M, F, O) {
  if (O.st !== 'attack' || !O.mv || O.mvAt === F.ruxSeen) return;
  F.ruxSeen = O.mvAt;
  const mv = O.mv.split('~')[0];
  if (RUX_SPECIALS.includes(mv)) F.ruxLast = { c: O.char, mv };
}

// ---------- vestir ----------
function ruxSpend(M, F, m) {
  const n = m.n - 1;
  F.ruxM = n > 0 ? F.ruxM.map(q => (q === m ? Object.assign({}, m, { n }) : q)) : F.ruxM.filter(q => q !== m);
}
// ele vira o dono de m e começa o golpe; o uso já foi pago por quem chama
function ruxPut(M, F, O, m, k, how) {
  const side = ruxSide(O.x - F.x, F.face);
  if (F.y >= pisoY(F) - 2) F.face = side;
  // mxBorrow roda o onTick do novo dono com o corpo ainda no golpe anterior; solta o golpe antes, senão ele lê um que não tem
  if (mxCanBorrow(m.c, m.mv) && F.st === 'attack') { F.st = 'idle'; F.mv = null; }
  F.ruxRaw = 1;
  const ok = mxBorrow(M, F, O, m.c, m.mv, { k });
  F.ruxRaw = 0;
  if (!ok) return false;
  F.ruxUse = { c: m.c, mv: m.mv, f: M.frame };
  F.ruxCnt.wear++;
  if (m.c === mxBaseChar(O)) F.ruxCnt.own++;
  emit(M, 'ruxWear', F, { c: m.c, mv: m.mv, how, px: F.x, py: F.y - 160 });
  return true;
}
function ruxWear(M, F, O, i, how) {
  const m = F.ruxM[i];
  if (!m) return false;
  if (!(F.ruxPan > 0)) ruxSpend(M, F, m);
  return ruxPut(M, F, O, m, RUX_K, how);
}
function ruxFuse(M, F, O) {
  const [a, b] = F.ruxM;
  if (!(F.ruxPan > 0)) { ruxSpend(M, F, a); ruxSpend(M, F, F.ruxM.find(q => q.id === b.id)); }
  F.ruxCnt.fuse++;
  emit(M, 'ruxFuse', F, { a: a.c, b: b.c, mv: a.mv, mv2: b.mv, px: F.x, py: F.y - 150 });
  if (!ruxPut(M, F, O, a, RUX_FU_K, 'fusao')) return;
  F.ruxFu = { c: b.c, mv: b.mv, seq: F.aseq, t: 0, hit: 0, by: a.c };
}
// a emenda: no primeiro acerto (mais um fôlego), no fim do ativo ou quando o primeiro golpe acaba
function ruxFuseStep(M, F, O) {
  const u = F.ruxFu;
  if (!u) return;
  if (M.phase !== 'fight' || MX_HURT.has(F.st) || RUX_LOST.has(F.st) || O.hp <= 0) { F.ruxFu = null; return; }
  if (F.st === 'cine') return;
  u.t++;
  let go = F.st !== 'attack' || F.aseq !== u.seq || u.t > RUX_FU_MAX;
  if (!go) {
    const mv = moveOf(F);
    if (F.confirmed) u.hit++;
    go = u.hit > RUX_FU_HOLD || F.mf >= mv.s + mv.a + RUX_FU_TAIL;
  }
  if (!go) return;
  F.ruxFu = null;
  ruxPut(M, F, O, u, RUX_FU_K, 'emenda');
  emit(M, 'ruxClash', F, { a: u.by, b: u.c, px: F.x, py: F.y - 150 });
}

// ---------- Panteão ----------
function ruxPanStep(M, F) {
  if (!(F.ruxPan > 0) || M.phase !== 'fight') return;
  if (--F.ruxPan > 0) return;
  const cs = F.ruxM.map(m => m.c);
  F.ruxM = [];
  emit(M, 'ruxPanEnd', F, { cs, px: F.x, py: F.y - 160 });
}

// ---------- o gerente ----------
// não é um projétil: fora do palco, sem caixa ativa. Vestir a segunda máscara da Fusão pode pôr o gerente de outro lutador no
// começo da lista e o laço do projStep passar aqui de novo: o número do quadro garante um passo só
function ruxMestreStep(M, P) {
  P.x = 1e6; P.y = -9000; P.t = 1000;
  if (P.o.f === M.frame) return;
  P.o.f = M.frame;
  const on = M.fighters.map(F => mxBaseChar(F) === 'roux' && !!F.ruxM && F.ruxR === M.round);
  M.fighters.forEach((F, i) => { if (on[i]) ruxWatch(M, F, M.fighters[1 - i]); });
  M.fighters.forEach((F, i) => { if (on[i]) { ruxFuseStep(M, F, M.fighters[1 - i]); ruxPanStep(M, F); } });
}
PROJ.ruxMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = 1e6; P.y = -9000; P.t = 1000; P.o = { f: -1 }; },
  active() { return false; }, box: () => [1e6, -9000, 1, 1], step: ruxMestreStep,
};
function ruxEnsureMestre(M, F, O) {
  for (const P of M.projectiles) if (P.type === 'ruxMestre' && !P.dead) return;
  const P = spawnProjectile(M, F, O, 'ruxMestre', {});
  P.owner = 1 - F.slot;
  M.projectiles.splice(M.projectiles.indexOf(P), 1);
  M.projectiles.unshift(P);
}

// ---------- a máscara no chão ----------
mxDefine('ruxCaida', {
  life: RUX_DROP_T,
  init(M, F, O, E, o) {
    const d = -ruxSide(O.x - F.x, F.face), lim = ruxLim() - 30; // para longe de quem o derrubou: os dois precisam ir buscar
    Object.assign(E, { c: o.c, mv: o.mv, n: o.n, id0: o.id, x: F.x, y: F.y - 40, vx: d * 230, vy: -620, wz: d * 9, z: 0 });
    E.tx = clamp(F.x + d * 104, -lim, lim);
  },
  step(M, F, O, E) {
    const g = pisoY(F) - 14;
    if (E.y < g || E.vy < 0) {
      E.vy += 2600 * DT; mxDrift(E);
      if ((E.tx - E.x) * E.vx <= 0) { E.x = E.tx; E.vx = 0; }
      if (E.y >= g) { E.y = g; E.vy = 0; E.vx = 0; E.wz = 0; E.rz = 0; emit(M, 'ruxDropLand', F, { c: E.c, px: E.x, py: E.y }); }
    }
    if (E.t < RUX_DROP_ARM || M.phase !== 'fight') return;
    const near = (Q, ok) => ok && Math.abs(Q.x - E.x) < RUX_DROP_R && Q.y > E.y - 60;
    if (near(O, !MX_HURT.has(O.st) && !RUX_LOST.has(O.st))) {
      F.ruxCnt.lost++;
      emit(M, 'ruxBreak', F, { c: E.c, mv: E.mv, why: 'rival', px: E.x, py: E.y, target: O.slot });
      mxKill(M, E, 'rival');
    } else if (near(F, !MX_HURT.has(F.st) && !RUX_LOST.has(F.st)) && ruxHas(F) < RUX_MAX) {
      F.ruxM = [{ c: E.c, mv: E.mv, n: E.n, id: E.id0 }].concat(F.ruxM);
      emit(M, 'ruxPick', F, { c: E.c, mv: E.mv, px: E.x, py: E.y });
      mxKill(M, E, 'pego');
    }
  },
});
function ruxDrop(M, F, O) {
  if (F.ruxPan > 0 || !ruxHas(F)) return;
  const m = F.ruxM.reduce((a, b) => (b.id > a.id ? b : a));
  F.ruxM = F.ruxM.filter(q => q !== m);
  mxSpawn(M, F, O, 'ruxCaida', m);
  emit(M, 'ruxDropped', F, { c: m.c, px: F.x, py: F.y - 40 });
}

// ---------- ganchos ----------
function ruxOnTick(M, F, O) {
  ruxInit(M, F, O);
  ruxEnsureMestre(M, F, O);
  if (F.ruxSip > 0) { const v = Math.min(F.ruxSip, F.hpMax - F.hp); F.ruxSip = 0; if (v > 0 && F.hp > 0) { F.hp += v; emit(M, 'ruxSip', F, { v }); } }
  if (F.st === 'down') { if (!F.ruxDn) { F.ruxDn = 1; ruxDrop(M, F, O); } } else F.ruxDn = 0;
}
// o que este golpe quer fazer com a coleção (a troca é do afterState, no mesmo quadro)
function ruxWish(F, id) {
  const n = ruxHas(F), pan = F.ruxPan > 0, at = pan ? { SN: 0, SF: 1, SB: 2 }[id] : undefined;
  if (at !== undefined && n > at) return { t: 'wear', i: at };
  if (id === 'SN' && n) return { t: 'wear', i: 0 };
  if (id === 'SU' && n > 1) return { t: 'wear', i: 1 };
  if (id === 'JS' && n && ruxMaskMv(F.ruxM[0]).air) return { t: 'wear', i: 0 };
  if (id === 'SD' && n > 1) return { t: 'fuse' };
  if (id === 'HD' && n >= RUX_MAX && !pan) return { t: 'pan' };
  return null;
}
function ruxOnStart(M, F, O, id) {
  ruxInit(M, F, O);
  F.ruxWant = null; F.ruxAte = 0;
  if (F.ruxRaw) return;
  F.ruxFu = null;
  F.ruxWant = ruxWish(F, id);
  if (id === 'HB' && ruxHas(F) > 1) { F.ruxM = F.ruxM.slice(1).concat(F.ruxM[0]); emit(M, 'ruxTurn', F, { cs: F.ruxM.map(m => m.c) }); }
}
function ruxAfterState(M, F, O) {
  const w = F.ruxWant;
  if (!w) return;
  F.ruxWant = null;
  if (F.st !== 'attack') return;
  if (w.t === 'wear') ruxWear(M, F, O, w.i, 'mascara');
  else if (w.t === 'fuse') ruxFuse(M, F, O);
  else { F.mv = 'HD~P'; F.mf = 0; playAnim(F, moveOf(F).animId); emit(M, 'ruxPanCall', F, { cs: F.ruxM.map(m => m.c) }); }
}
Object.assign(RUX_DEF, { onTick: ruxOnTick, onStart: ruxOnStart, afterState: ruxAfterState });

// ---------- ajudas dos roteiros ----------
const RUX_HELD = new Set(['hitstun', 'juggle']);
const ruxCanHold = (F, O) => (F.hitMask & 1) && RUX_HELD.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
const ruxFloat = O => (O.slot === 1 ? -statsOf(O).gravity * O.grav * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0);
const ruxFree = O => { O.noPush = 0; };
// segura o rival a dx na frente dele (y do mundo, ou null para deixar a altura)
function ruxHold(F, O, dx, y, k) {
  if (!ruxCanHold(F, O)) return false;
  const Q = ruxFoe(O), lim = ruxLim();
  O.x = Q.x + (clamp(F.x + F.face * dx, -lim, lim) - Q.x) * k; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (y !== null && O.st === 'juggle') { O.y = Math.min(pisoY(O) - 3, Q.y + (y - Q.y) * k); O.vy = ruxFloat(O); }
  return true;
}
// entre dois tempos de um combo: o rival fica a `gap`, de pé ou baixo no ar
function ruxKeep(F, O, f, f0, f1, gap, k) { if (f < f0 || f > f1) return; ruxHold(F, O, gap, -24, k || 0.35); if (f === f1) ruxFree(O); }
// leva o corpo dele a (x, y) no fim do quadro (a gravidade que o integrate soma já sai descontada)
function ruxGo(F, x, y) {
  F.vx = (x - F.x) / DT;
  F.vy = (Math.min(0, y) - F.y) / DT - (y < 0 || F.y < 0 ? statsOf(F).gravity * F.grav * DT : 0);
}
// dá a volta no rival (por cima, com `peak`, ou rente ao chão com 0) de f0 a f1 e termina a `gap` do outro lado, já virado
function ruxPass(F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.ruxVf !== f - 1) {
    const Q = ruxFoe(O), side = ruxSide(Q.x - F.x, F.face), lim = ruxLim();
    let tx = Q.x + side * gap;
    if (Math.abs(tx) > lim) tx = Q.x - side * gap;
    F.ruxVx0 = F.x; F.ruxVtx = clamp(tx, -lim, lim);
  }
  F.ruxVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  ruxGo(F, F.ruxVx0 + (F.ruxVtx - F.ruxVx0) * u, -peak * 4 * u * (1 - u));
  if (f === f1) F.face = ruxSide(ruxFoe(O).x - F.x, -F.face);
}
// prende o rival no lugar enquanto ele dá a volta
function ruxPin(F, O, f, f0, f1) {
  if (f < f0 || f > f1 || !ruxCanHold(F, O)) return;
  O.vx = 0; O.x = ruxFoe(O).x; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (O.st === 'juggle') { O.y = Math.min(pisoY(O) - 3, ruxFoe(O).y); O.vy = ruxFloat(O); }
  if (f === f1) ruxFree(O);
}

// ---------- juntas e moldes ----------
const RUX_LEG_F = ['hip', 'kF', 'fF'], RUX_LEG_B = ['hip', 'kB', 'fB'], RUX_ARM_F = ['sh', 'eF', 'hF'], RUX_ARM_B = ['sh', 'eB', 'hB'];
const ruxClaw = (f, n, box, dmg, stun, kb, o) => Object.assign({ f, n, box, dmg, stun, bstun: 12, kb, stop: 5, h: 'mid', fx: 'ruxClaw', sfx: 'ruxClaw' }, o);
const ruxCane = (f, n, box, dmg, stun, kb, o) => Object.assign({ f, n, box, dmg, stun, bstun: 16, kb, stop: 9, h: 'mid', fx: 'ruxCane', sfx: 'ruxCane', big: 1 }, o);
const ruxShoe = (f, n, seg, dmg, stun, kb, o) => Object.assign({ f, n, seg, pad: 24, dmg, stun, bstun: 13, kb, stop: 6, h: 'mid', fx: 'ruxShoe', sfx: 'ruxShoe' }, o);

Object.assign(RUX_DEF.poses, ruxPoses({
  // luva: tapa de costas da mão, sem pressa; depois as unhas de prata
  ruxSlapW: { hip: [-8, -88], ln: -4, hd: 2, hF: [2, -16], hB: [-18, 30], fF: [20, 0], fB: [-22, 0], aux: 0 },
  ruxSlap: { hip: [8, -86], ln: 14, hd: -10, hF: [60, -8], hB: [-22, 26], fF: [28, 0], fB: [-24, 0], aux: 0 },
  ruxRakeW: { hip: [0, -86], ln: 6, hd: 0, hF: [30, 18], hB: [-26, -28], fF: [26, 0], fB: [-24, 0], aux: 1 },
  ruxRake: { hip: [14, -84], ln: 22, hd: -12, hF: [-14, 24], hB: [60, 2], fF: [32, 0], fB: [-26, 0], aux: 1 },
  // bengala de osso: estocada de esgrima, corrida, gancho
  ruxCaneW: { hip: [-20, -82], ln: -16, hd: 10, hF: [-24, -22], hB: [30, -6], fF: [22, 0], fB: [-32, 0], aux: 2 },
  ruxCane: { hip: [18, -78], ln: 30, hd: -18, hF: [60, 6], hB: [-34, 6], fF: [46, 0], fB: [-32, 0], aux: 2 },
  ruxFenceW: { hip: [-18, -78], ln: 10, hd: -4, hF: [-6, 6], hB: [-30, -22], fF: [18, 0], fB: [-34, 0], aux: 2 },
  ruxFence: { hip: [30, -70], ln: 26, hd: -16, hF: [62, -8], hB: [-52, -12], fF: [64, 0], fB: [-40, 0], aux: 2 },
  ruxHookW: { hip: [-6, -66], ln: 28, hd: -8, hF: [6, 40], hB: [-24, 20], fF: [22, 0], fB: [-24, 0], aux: 2 },
  ruxHook: { hip: [8, -92], ln: -12, hd: -20, hF: [30, -56], hB: [-30, 18], fF: [24, 0], fB: [-20, 0], aux: 2 },
  // verniz: chute de salão, varrida longa
  ruxKickW: { hip: [-8, -88], ln: -4, hd: 4, hF: [22, -6], hB: [-28, 14], fF: [6, -44], fB: [-14, 0], aux: 0 },
  ruxKick: { hip: [6, -88], ln: -24, hd: 14, hF: [16, 14], hB: [-42, 2], fF: [88, -82], fB: [-14, 0], aux: 0 },
  ruxSweepW: { hip: [-10, -58], ln: 24, hd: -6, hF: [34, 10], hB: [-30, 22], fF: [4, -10], fB: [-26, 0], aux: 0 },
  ruxSweep: { hip: [0, -48], ln: -20, hd: 14, hF: [-4, 34], hB: [-36, 30], fF: [84, -6], fB: [-20, 0], aux: 0 },
  // no ar
  ruxAirSlap: { hip: [0, -92], ln: 20, hd: -8, hF: [58, 10], hB: [-24, 16], fF: [10, -34], fB: [-18, -40], aux: 1 },
  ruxAirKickW: { hip: [0, -94], ln: 12, hd: 0, hF: [26, 6], hB: [-30, 8], fF: [0, -56], fB: [-20, -44], aux: 0 },
  ruxAirKick: { hip: [0, -92], ln: -22, hd: 14, hF: [16, 18], hB: [-44, -2], fF: [80, -60], fB: [-12, -44], aux: 0 },
  ruxAirCaneW: { hip: [0, -94], ln: -22, hd: 10, hF: [-14, -52], hB: [26, -20], fF: [16, -40], fB: [-18, -30], aux: 2 },
  ruxAirCane: { hip: [0, -90], ln: 34, hd: -12, hF: [50, 28], hB: [-36, 8], fF: [-12, -36], fB: [-34, -40], aux: 2 },
  ruxAirPin: { hip: [0, -92], ln: 58, hd: -24, hF: [30, 54], hB: [-26, -18], fF: [-18, -48], fB: [-40, -56], aux: 1 },
  ruxAirLustre: { hip: [0, -90], ln: 40, hd: -8, hF: [28, 52], hB: [16, 56], fF: [-20, -52], fB: [-34, -58], aux: 2 },
  ruxAirHeel: { hip: [0, -96], ln: -6, hd: 16, hF: [38, -22], hB: [-40, -20], fF: [10, -8], fB: [-10, -40], aux: 0 },
}));

MOVES.roux = {
  L1: {
    name: 'Luva Branca', s: 5, a: 3, r: 9,
    anim: [[0, 'ready'], [2, 'ruxSlapW', 'o'], [5, { p: 'ruxSlap', gh: 0.2 }, 'snap'], [8, 'ruxSlap'], [17, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 130], [6, 0]],
    hits: [ruxClaw(5, 3, [8, -150, 112, 74], 33, 17, [190, 0], { fx: 'ruxGlove', sfx: 'ruxSlap' })],
    ev: [[5, 'ruxSwipeFx', { a: 'hF', k: 0.7 }]], cancel: ['S', 'X'], cw: [5, 14],
  },
  L2: {
    name: 'Segundo Lance', s: 5, a: 3, r: 11,
    anim: [[0, 'ruxSlap'], [2, 'ruxRakeW', 'o'], [5, { p: 'ruxRake', gh: 0.3 }, 'snap'], [8, 'ruxRake'], [19, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 170], [6, 0]],
    hits: [ruxClaw(5, 3, [8, -158, 118, 82], 34, 20, [220, 0])],
    ev: [[5, 'ruxSwipeFx', { a: 'hB', k: 1 }]], cancel: ['S', 'X'], cw: [5, 15],
  },
  H: {
    name: 'Bengala de Osso', s: 10, a: 4, r: 18,
    anim: [[0, 'ready'], [6, 'ruxCaneW', 'o'], [10, { p: 'ruxCane', gh: 0.6 }, 'snap'], [14, 'ruxCane'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, -30], [8, 300], [12, 0]],
    hits: [ruxCane(10, 4, [8, -156, 154, 88], 78, 26, [470, 0], { chip: 5 })],
    ev: [[10, 'ruxCaneFx', { k: 1 }]], cancel: ['S', 'X'], cw: [10, 26],
  },
  HF: {
    name: 'Arremate', s: 11, a: 5, r: 18,
    anim: [[0, 'ready'], [7, 'ruxFenceW', 'o'], [11, { p: 'ruxFence', gh: 0.9 }, 'snap'], [16, 'ruxFence'], [34, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [6, 0], [7, 860], [12, 620], [16, 0]],
    hits: [ruxCane(11, 5, [6, -140, 150, 92], 74, 26, [600, 0], { chip: 5 })],
    ev: [[7, 'ruxDashFx'], [11, 'ruxCaneFx', { k: 1.2 }]], cancel: ['S', 'X'], cw: [11, 27],
  },
  HU: {
    name: 'Lance Mais Alto', s: 7, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'ruxHookW', 'o'], [7, { p: 'ruxHook', gh: 0.6 }, 'snap'], [13, 'ruxHook'], [32, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 290], [8, 0]],
    hits: [ruxCane(7, 5, [0, -232, 112, 176], 62, 34, [70, -1030], { akb: [60, -980], stop: 8, bstun: 14 })],
    ev: [[7, 'ruxCaneFx', { k: 1, up: 1 }]], jc: true, cancel: ['S', 'X'], cw: [7, 22],
  },
  K: {
    name: 'Verniz', s: 7, a: 4, r: 13,
    anim: [[0, 'ready'], [4, 'ruxKickW', 'o'], [7, { p: 'ruxKick', gh: 0.4 }, 'snap'], [11, 'ruxKick'], [24, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 250], [8, 50], [10, 0]],
    hits: [ruxShoe(7, 4, RUX_LEG_F, 50, 19, [370, 0])],
    ev: [[7, 'ruxShoeFx', { a: 'fF' }]], cancel: ['S', 'X'], cw: [7, 18],
  },
  KD: {
    name: 'Rodapé', s: 8, a: 4, r: 16,
    anim: [[0, 'ready'], [4, 'ruxSweepW', 'o'], [8, { p: 'ruxSweep', gh: 0.4 }, 'snap'], [12, 'ruxSweep'], [28, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 340], [9, 0]],
    hits: [ruxShoe(8, 4, RUX_LEG_F, 47, 20, [190, 0], { kd: true, h: 'low', bstun: 12 })],
    ev: [[8, 'ruxShoeFx', { a: 'fF', low: 1 }]], cancel: ['S', 'X'], cw: [8, 20],
  },
  // ---- aéreos ----
  JL: {
    name: 'Etiqueta', s: 4, a: 4, r: 10, air: true, landLag: 5,
    anim: [[0, 'ruxFall'], [2, 'ruxApex', 'o'], [4, { p: 'ruxAirSlap', gh: 0.3 }, 'snap'], [8, 'ruxAirSlap'], [18, { p: 'ruxFall', gh: 0 }, 'sine']],
    hits: [ruxClaw(4, 4, [4, -136, 106, 86], 34, 18, [220, -160], { akb: [200, -330], h: 'high' })],
    ev: [[4, 'ruxSwipeFx', { a: 'hF', k: 0.8 }]], cancel: ['S', 'X'], cw: [4, 12],
  },
  JK: {
    name: 'Salto de Gala', s: 5, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'ruxFall'], [3, 'ruxAirKickW', 'o'], [5, { p: 'ruxAirKick', gh: 0.4 }, 'snap'], [10, 'ruxAirKick'], [22, { p: 'ruxFall', gh: 0 }, 'sine']],
    hits: [ruxShoe(5, 5, RUX_LEG_F, 46, 20, [320, -120], { akb: [300, -320], h: 'high' })],
    ev: [[5, 'ruxShoeFx', { a: 'fF' }]], cancel: ['S', 'X'], cw: [5, 14],
  },
  JH: {
    name: 'Sentença de Osso', s: 7, a: 4, r: 14, air: true, landLag: 8,
    anim: [[0, 'ruxFall'], [4, 'ruxAirCaneW', 'o'], [7, { p: 'ruxAirCane', gh: 0.7 }, 'snap'], [11, 'ruxAirCane'], [25, { p: 'ruxFall', gh: 0 }, 'sine']],
    hits: [ruxCane(7, 4, [2, -160, 134, 142], 62, 22, [300, -160], { akb: [260, -300], stop: 8, h: 'high' })],
    ev: [[7, 'ruxCaneFx', { k: 1 }]], cancel: ['S', 'X'], cw: [7, 16],
  },
  JLD: {
    name: 'Alfinete de Lapela', s: 6, a: 14, r: 4, air: true, landLag: 8,
    anim: [[0, 'ruxFall'], [4, 'ruxApex', 'o'], [6, { p: 'ruxAirPin', gh: 0.5 }, 'snap'], [20, 'ruxAirPin'], [24, { p: 'ruxAirPin', gh: 0 }]],
    impulse: [[6, 880, 190]],
    hits: [ruxClaw(6, 14, [-6, -90, 90, 112], 44, 18, [200, 0], { akb: [160, 300], h: 'high' })],
    ev: [[6, 'ruxDiveFx']],
  },
  JHD: {
    name: 'Queda do Lustre', s: 8, a: 6, r: 14, air: true, landLag: 9,
    anim: [[0, 'ruxFall'], [5, { p: 'ruxAirCaneW', ln: -28 }, 'o'], [8, { p: 'ruxAirLustre', gh: 0.8 }, 'snap'], [14, 'ruxAirLustre'], [28, { p: 'ruxFall', gh: 0 }, 'sine']],
    impulse: [[8, 640, 130]],
    hits: [ruxCane(8, 6, [-10, -120, 120, 150], 66, 22, [240, -200], { akb: [200, 820], gb: true, stop: 8, h: 'high' })],
    ev: [[8, 'ruxDiveFx', { big: 1 }]],
  },
  JKD: {
    name: 'Salto Alto', s: 6, a: 6, r: 14, air: true, landLag: 6, hitBounce: [200, 760],
    anim: [[0, 'ruxFall'], [3, 'ruxAirKickW', 'o'], [6, { p: 'ruxAirHeel', gh: 0.5 }, 'snap'], [12, 'ruxAirHeel'], [26, { p: 'ruxFall', gh: 0 }, 'sine']],
    impulse: [[6, 540, 60]],
    hits: [ruxShoe(6, 6, RUX_LEG_F, 48, 20, [160, -120], { akb: [140, 380], h: 'high' })],
    ev: [[6, 'ruxShoeFx', { a: 'fF', low: 1 }]],
  },
};
