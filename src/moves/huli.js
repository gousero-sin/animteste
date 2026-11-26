// Golpes da Raposa de Nove Caudas (dados) — a base: arranhão, garra de volta, selo de dois dedos, garra dupla, investida,
// cauda que sobe, pata leve e rasteira de cauda. Os outros ficam em huli-special.js (especiais, aéreos, supremo),
// huli-plus.js (direções, combo neutro e IA) e huli-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — AS CAUDAS. Tudo é estado da simulação (determinístico):
//  - NOVE CARGAS (F.hulTails, 0 a 9). O round começa com as nove abertas. Cauda gasta murcha (o desenho a encolhe) e volta
//    a crescer: uma a cada HUL_GROW_T quadros, mais depressa acertando (F.hulGrow guarda o quanto a próxima já cresceu).
//  - ILUSÃO (especial parado, 1 cauda): um eco de fogo-de-raposa (projétil hulEcho) fica um passo à frente dela. Parado, é
//    isca: o golpe ou o projétil do oponente que o tocar o estoura numa labareda que queima quem bateu. Se ela golpear, cada
//    eco livre repete o mesmo golpe HUL_ECHO_DELAY quadros depois, de onde está, a metade do dano (três vezes, e some).
//  - TROCA (← + especial, 1 cauda): troca de lugar com o eco mais recente, invulnerável no meio. Sem eco, larga um onde
//    está e salta para trás. É a assinatura dela: o golpe que vinha nela acerta a ilusão e a ilusão estoura.
//  - FOGO-DE-RAPOSA (→ + especial, 1 cauda): três fogos-fátuos orbitam o corpo (escudo contra projéteis) e depois caçam.
//  - ENCANTO (↓ + especial, 2 caudas): um selo de fogo-de-raposa que tonteia por um instante (O.hulDazeT). Só o atordoamento
//    breve: nada de puxar, prender a vontade ou inverter comandos.
//  - GOLPES DE CAUDA (`hulTail` no acerto) batem com quantas caudas houver: de 82% (nenhuma) a 100% (nove).
//  - SUPREMO: só com as nove abertas e a barra cheia. Gasta todas.
'use strict';

const HUL_MAX = 9;
const HUL_GROW_T = 150;             // quadros para uma cauda crescer sozinha
const HUL_HIT_GROW = 0.2;           // cada acerto dela adianta a próxima cauda
const HUL_ECHO_HIT_GROW = 0.08;     // acerto do eco adianta menos
const HUL_ECHO_LIFE = 330;
const HUL_ECHO_DELAY = 14;          // o eco repete o golpe com este atraso
const HUL_ECHO_REPS = 3;            // quantas vezes um eco repete antes de se apagar
const HUL_ECHO_DMG = 0.5;
const HUL_ECHO_KB = 0.72;
const HUL_ECHO_MAX = 2;
const HUL_ECHO_FWD = 110;           // a ilusão nasce um passo à frente dela
const HUL_SHED = 230;               // troca sem eco: o salto para trás
const HUL_DAZE = 50;                // quadros de tontura do encanto
const HUL_TAIL_MIN = 0.82;          // golpe de cauda sem nenhuma cauda

const HUL_CLAW = ['sh', 'eF', 'hF', 'sigil'];
const HUL_PALM = ['sh', 'eF', 'hF'];
const HUL_BACK = ['sh', 'eB', 'hB'];
const HUL_LEG = ['kF', 'fF'];
const HUL_LEG_HIP = ['hip', 'kF', 'fF'];
const HUL_HEEL = ['kB', 'fB'];
const HUL_HEEL_HIP = ['hip', 'kB', 'fB'];
const HUL_HELD_ST = new Set(['hitstun', 'juggle']);
const HUL_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block', 'air']);

const hulLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
// round novo: createFighter não conhece estes campos
function hulInit(M, F) {
  if (F.hulRound === M.round) return;
  F.hulRound = M.round;
  F.hulTails = HUL_MAX; F.hulGrow = 0; F.hulDenyT = 0; F.hulLastSpend = -99; F.hulFoxPend = false;
}
// gasta n caudas (quem chama já conferiu que há)
function hulSpend(M, F, n, why) {
  const k = Math.min(n, F.hulTails);
  if (k <= 0) return 0;
  F.hulTails -= k;
  F.hulLastSpend = M.frame;
  emit(M, 'hulSpend', F, { n: k, left: F.hulTails, why: why || 'spend' });
  return k;
}
// a próxima cauda cresce: `amt` em frações de cauda
function hulGrowTail(M, F, amt) {
  if (F.hulTails >= HUL_MAX) { F.hulGrow = 0; return; }
  F.hulGrow += amt;
  while (F.hulGrow >= 1 && F.hulTails < HUL_MAX) {
    F.hulGrow -= 1; F.hulTails++;
    emit(M, 'hulTailBack', F, { left: F.hulTails });
  }
  if (F.hulTails >= HUL_MAX) F.hulGrow = 0;
}
const hulEchoes = (M, F) => M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'hulEcho');
function hulLastEcho(M, F) {
  let best = null;
  for (const P of hulEchoes(M, F)) if (!best || P.id > best.id) best = P;
  return best;
}

// ---------- o eco ----------
// pode ser repetido pelo eco: golpe de chão comum que bate (nada de especial, supremo, aéreo ou combo fluido)
function hulMirrorable(mv) {
  return !mv.special && !mv.super && !mv.air && !mv.hidden && mv.hits.length > 0 && mv.tier >= 1 && mv.tier <= 3;
}
// caixa do corpo da ilusão (onde o golpe do oponente a estoura)
const hulEchoBody = P => [P.x - 28, -156, 56, 156];
// as caixas do golpe que o eco está repetindo, juntas numa só, já no mundo
function hulEchoHitBox(P, h, k) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const b of h.boxes[k]) { x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[0] + b[2]); y1 = Math.max(y1, b[1] + b[3]); }
  const w = x1 - x0;
  return P.face > 0 ? [P.x + x0, y0, w, y1 - y0] : [P.x - x0 - w, y0, w, y1 - y0];
}
// estoura: a labareda queima quem estiver colado
function hulEchoPop(M, P, why) {
  if (P.dead) return;
  const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
  emit(M, 'hulEchoPop', F, { id: P.id, px: P.x, why });
  spawnProjectile(M, F, O, 'hulPopBurst', { x: P.x });
  killProj(M, P, 'pop');
}

PROJ.hulEcho = {
  life: HUL_ECHO_LIFE, hits: 9999, rehit: 1, noClash: true, noReflect: true, pierce: true, limit: HUL_ECHO_MAX,
  hit: { dmg: 10, stun: 12, kb: [100, 0] },
  init(M, P, F, O, o) {
    const lim = hulLim() - 20;
    P.x = clamp(o.x !== undefined ? o.x : F.x + F.face * (o.dx || 0), -lim, lim); P.y = 0; P.vx = 0;
    P.face = sgn(O.x - P.x) || F.face;
    P.o = { mv: null, f: 0, q: [], reps: HUL_ECHO_REPS, cur: null, done: -1, last: -1, fading: false, born: M.frame };
    emit(M, 'hulEchoNew', F, { id: P.id, px: P.x, shed: !!o.shed });
  },
  step(M, P) {
    const F = M.fighters[P.owner], D = M.fighters[1 - P.owner], E = P.o, C = charOf(F);
    if (M.cine) return;
    // a isca: o golpe do oponente que a tocar estoura a ilusão
    const body = hulEchoBody(P);
    if (D.st === 'attack' && !E.fading) {
      const mv = moveOf(D);
      if (mv) {
        for (const h of mv.hits) {
          const k = D.mf - h.f;
          if (k < 0 || k >= h.n) continue;
          if (h.boxes[k].some(b => overlapBox(worldBox(D, b), body))) { hulEchoPop(M, P, 'hit'); return; }
        }
      }
    }
    // projétil do oponente que passa por ela é engolido pela ilusão
    for (const Q of M.projectiles) {
      if (Q.dead || Q.owner === P.owner || PROJ[Q.type].solid || Q.hold) continue;
      if (overlapBox(projBox(Q), body)) { killProj(M, Q, 'illusion'); hulEchoPop(M, P, 'proj'); return; }
    }
    // começa o golpe da fila
    if (!E.mv && E.q.length && M.frame >= E.q[0].at) {
      const q = E.q.shift();
      E.mv = q.id; E.f = 0; E.done = -1; E.last = -1; E.reps--;
      P.face = sgn(D.x - P.x) || P.face;
      emit(M, 'hulEchoStrike', F, { id: P.id, px: P.x, mv: q.id });
    }
    E.cur = null;
    if (E.mv) {
      const mv = C.moves[E.mv];
      E.f++;
      if (mv.vel) P.x = clamp(P.x + velAt(mv.vel, E.f) * DT * P.face * 0.8, -hulLim(), hulLim());
      for (const h of mv.hits) {
        const k = E.f - h.f;
        if (k < 0 || k >= h.n) continue;
        E.cur = { idx: h.idx, k, h };
        if (h.idx !== E.last) {
          E.last = h.idx; P.hitCD = 0;
          P.hitOverride = Object.assign({}, HIT_DEFAULTS, h, {
            dmg: Math.max(6, Math.round(h.dmg * HUL_ECHO_DMG)), kb: [h.kb[0] * HUL_ECHO_KB, h.kb[1] * HUL_ECHO_KB], akb: [h.akb[0] * HUL_ECHO_KB, h.akb[1] * HUL_ECHO_KB],
            stop: Math.max(2, h.stop - 2), g: Math.round(h.g * 0.5), chip: 0, big: 0, fx: 'hulEchoHit', sfx: 'hulEchoHit', wb: false, gb: false, hulEcho: true,
          });
        }
        break;
      }
      if (E.f >= mv.total) {
        E.mv = null; E.cur = null;
        if (E.reps <= 0 && !E.q.length && !E.fading) { E.fading = true; P.life = Math.min(P.life, P.t + 26); emit(M, 'hulEchoFade', F, { id: P.id, px: P.x }); }
      }
    } else P.face = sgn(D.x - P.x) || P.face;
  },
  active(P) { return !!P.o.cur && P.o.done !== P.o.cur.idx; },
  box(P) { return P.o.cur ? hulEchoHitBox(P, P.o.cur.h, P.o.cur.k) : hulEchoBody(P); },
  onContact(M, P) { if (P.o.cur) P.o.done = P.o.cur.idx; },
};
// a labareda do eco que estourou: curta, larga, só queima quem estiver em cima dela
PROJ.hulPopBurst = {
  life: 7, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 26, bstun: 12, kb: [280, -220], akb: [280, -360], stop: 6, h: 'mid', fx: 'hulFoxBurst', sfx: 'hulPop', chip: 2, g: 10, big: 1 },
  init(M, P, F, O, o) { P.x = o.x; P.y = 0; P.face = sgn(O.x - o.x) || F.face; P.vx = P.face; },
  step() {},
  box(P) { return [P.x - 92, -176, 184, 176]; },
};

// ---------- a recusa: especial sem cauda ----------
function hulDenyCheck(M, F) {
  if (F.hulDenyT > 0) F.hulDenyT--;
  if (F.hulDenyT > 0 || M.phase !== 'fight' || !HUL_FREE_ST.has(F.st)) return;
  if (pressed(M, F, IN.SUPER, 1) && F.meter >= 100 && F.hulTails < HUL_MAX) {
    F.hulDenyT = 30;
    emit(M, 'hulDeny', F, { need: HUL_MAX, have: F.hulTails, sup: true });
    return;
  }
  if (!pressed(M, F, IN.SPECIAL, 1) || F.y < -2) return;
  const f = held(F, fwdBit(F)), b = held(F, backBit(F)), d = held(F, IN.DOWN), u = held(F, IN.UP);
  const id = f ? 'SF' : b ? 'SB' : d ? 'SD' : u ? 'SU' : 'SN', mv = charOf(F).moves[id];
  if (mv && mv.tails && F.hulTails < mv.tails && !(F.cd[id] > 0)) {
    F.hulDenyT = 26;
    emit(M, 'hulDeny', F, { need: mv.tails, have: F.hulTails, id });
  }
}

// ---------- passo por quadro ----------
function hulOnTick(M, F, O) {
  hulInit(M, F);
  // depois da Raposa Celeste a raposa volta pequena: duas caudas já brotando
  if (F.hulFoxPend && !M.cine) { F.hulFoxPend = false; F.hulTails = Math.max(F.hulTails, HUL_X_AFTER); emit(M, 'hulTailBack', F, { left: F.hulTails, fox: true }); }
  if (M.phase === 'fight' && F.st !== 'cine') hulGrowTail(M, F, 1 / HUL_GROW_T);
  hulDenyCheck(M, F);
  // o encantado balança; a tontura acaba quando ele sai do atordoamento
  if (O.hulDazeT > 0) {
    O.hulDazeT--;
    if (O.st !== 'hitstun' || O.hp <= 0) O.hulDazeT = 0;
    else if (O.y > -4 && O.anim !== 'hulDazed') playAnim(O, 'hulDazed');
  }
}
function hulCanStart(M, F, id, mv) {
  hulInit(M, F);
  if (id === 'X' || id === 'JX') return F.hulTails >= HUL_MAX;
  return !mv.tails || F.hulTails >= mv.tails;
}
// os ecos livres guardam o golpe dela para repetir
function hulOnStart(M, F, O, id, mv) {
  hulInit(M, F);
  if (!hulMirrorable(mv)) return;
  for (const P of hulEchoes(M, F)) {
    // cada eco guarda um golpe por vez e só enquanto ainda tem repetição
    if (P.o.fading || P.o.q.length || P.o.reps <= 0) continue;
    P.o.q.push({ id, at: M.frame + HUL_ECHO_DELAY });
  }
}
// golpe de cauda: bate com quantas caudas houver
function hulModHit(M, A, D, h, p, P) {
  hulInit(M, A);
  if (!h.hulTail) return h;
  const k = HUL_TAIL_MIN + (1 - HUL_TAIL_MIN) * (A.hulTails / HUL_MAX);
  return Object.assign({}, h, { dmg: Math.round(h.dmg * k) });
}
function hulOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit') return;
  hulGrowTail(M, A, h.hulEcho ? HUL_ECHO_HIT_GROW : HUL_HIT_GROW);
  if (h.hulDaze && D.hp > 0) { D.hulDazeT = h.hulDaze; emit(M, 'hulDazeOn', A, { target: D.slot, px: D.x, n: h.hulDaze }); }
  void p; void P;
}
Object.assign(CHAR_DEFS.huli, { onTick: hulOnTick, canStart: hulCanStart, onStart: hulOnStart, modHit: hulModHit, onContact: hulOnContact });

// ---------- a pegada dos combos ----------
function hulJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return S[joint] || null;
}
// entre f0 e f1 o oponente fica preso no ponto da pose (a garra, o fogo), desde que o primeiro acerto tenha entrado.
// `ground`: preso rente ao chão, de pé continua de pé
function hulGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !HUL_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = hulJointAt(F, f, o.joint || 'hF');
  if (!p) return false;
  const lim = hulLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (o.anim && O.anim !== o.anim) playAnim(O, o.anim);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -14 : Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 100));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'airHit';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.huli.poses, hulPoses({
  // arranhão: a mão recolhe junto ao rosto e as garras riscam o ar em diagonal
  hulScratchW: { hip: [-8, -80], ln: -4, hd: 6, hF: [8, -30], hB: [-20, 4], fF: [32, 0], fB: [-36, 0], aux: 0 },
  hulScratch: { hip: [14, -76], ln: 18, hd: -2, hF: [60, -10], hB: [-30, -2], fF: [52, 0], fB: [-40, 0], aux: 2, pl: 22, pa: 20 },
  hulScratchEnd: { hip: [8, -78], ln: 12, hd: 0, hF: [44, 18], hB: [-26, 4], fF: [48, 0], fB: [-40, 0], aux: 2, pl: 18, pa: 60 },
  // garra de volta: o quadril gira e a mão de trás corta de fora para dentro
  hulBackW: { hip: [-8, -78], ln: 4, hd: 6, hF: [8, 14], hB: [-42, -24], fF: [38, 0], fB: [-38, 0], nk: 0 },
  hulBack: { hip: [16, -74], ln: 24, hd: 0, hF: [-22, 6], hB: [62, -10], fF: [58, 0], fB: [-40, 0], nk: 2 },
  // selo de dois dedos: o sinal sobe ao rosto e crava na testa dele com fogo-de-raposa
  hulSignW: { hip: [-10, -82], ln: -10, hd: 8, hF: [-4, -40], hB: [-24, 8], fF: [34, 0], fB: [-40, 0], aux: 3, glow: 0.5 },
  hulSign: { hip: [18, -74], ln: 22, hd: -6, hF: [62, -26], hB: [-28, 8], fF: [62, 0], fB: [-42, 0], aux: 3, pl: 30, pa: -10, glow: 1 },
  hulSignEnd: { hip: [12, -76], ln: 14, hd: 0, hF: [48, -4], hB: [-24, 12], fF: [56, 0], fB: [-40, 0], aux: 1, pl: 20, pa: -40, glow: 0.4 },
  // garra dupla: as duas mãos sobem acima das orelhas e descem rasgando com o corpo inteiro
  hulRakeW: { hip: [-6, -72], ln: 12, hd: 8, hF: [24, 20], hB: [10, 24], fF: [36, 0], fB: [-38, 0], aux: 0, nk: 0, glow: 0.3 },
  hulRakeUp: { hip: [-10, -92], ln: -14, hd: -12, hF: [14, -62], hB: [-6, -60], fF: [34, 0], fB: [-40, 0], aux: 2, nk: 2, pl: 24, pa: -100, glow: 0.8 },
  hulRake: { hip: [22, -58], ln: 40, hd: 8, hF: [64, 26], hB: [50, 32], fF: [62, 0], fB: [-52, 0], aux: 2, nk: 2, pl: 26, pa: 70, glow: 1 },
  hulRakeEnd: { hip: [12, -62], ln: 28, hd: 10, hF: [46, 34], hB: [28, 38], fF: [58, 0], fB: [-48, 0], aux: 0, nk: 0, glow: 0.2 },
  // investida da raposa: recolhe o corpo inteiro e dispara as garras estendidas, baixa e comprida
  hulLungeW: { hip: [-20, -66], ln: 8, hd: 4, hF: [-18, -4], hB: [16, -10], fF: [34, 0], fB: [-52, 0], aux: 2, glow: 0.6 },
  hulLunge: { hip: [30, -62], ln: 34, hd: -8, hF: [62, -12], hB: [-36, 10], fF: [76, 0], fB: [-52, 0], aux: 2, pl: 34, pa: -4, glow: 1 },
  hulLungeEnd: { hip: [20, -68], ln: 20, hd: 0, hF: [48, 4], hB: [-26, 14], fF: [64, 0], fB: [-48, 0], aux: 2, pl: 16, pa: 10, glow: 0.3 },
  // cauda que sobe: gira de costas e as caudas varrem de baixo para cima
  hulTailUpW: { hip: [-4, -58], ln: 26, hd: 8, hF: [26, 34], hB: [-6, 30], fF: [42, 0], fB: [-42, 0], aux: 5, nk: 5, glow: 0.4 },
  hulTailUp: { hip: [8, -88], ln: -16, hd: -18, hF: [34, -40], hB: [-24, -30], fF: [34, -10], fB: [-28, 0], aux: 5, nk: 5, glow: 1 },
  hulTailUpTop: { hip: [6, -94], ln: -12, hd: -20, hF: [20, -60], hB: [-18, -40], fF: [30, -16], fB: [-20, 0], aux: 0, nk: 0, glow: 0.5 },
  // pata leve: chute alto e esguio de ponta de pé
  hulKickW: { hip: [-8, -84], ln: -8, hd: 6, hF: [28, -16], hB: [-28, -6], fF: [34, -44], fB: [-14, 0] },
  hulKick: { hip: [-8, -84], ln: -28, hd: 10, hF: [6, 0], hB: [-34, -10], fF: [94, -58], fB: [-14, 0] },
  // rasteira de cauda: agacha, a perna varre e as caudas vêm atrás
  hulSweepW: { hip: [-4, -56], ln: 24, hd: 4, hF: [34, 22], hB: [-22, 16], fF: [36, 0], fB: [-40, 0] },
  hulSweep: { hip: [8, -40], ln: 34, hd: -8, hF: [40, 34], hB: [-30, 12], fF: [102, -6], fB: [-26, 0] },
}));

MOVES.huli = {
  L1: {
    name: 'Arranhão', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'hulScratchW', 'o'], [5, { p: 'hulScratch', gh: 0.5 }, 'snap'], [8, 'hulScratch'], [13, { p: 'hulScratchEnd' }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [6, 0]],
    hits: [{ f: 5, n: 3, seg: HUL_CLAW, pad: 17, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'high', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[5, 'hulClawTrail']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Garra de Volta', s: 6, a: 3, r: 13,
    anim: [[0, 'hulScratch'], [3, { p: 'hulBackW', gh: 0.2 }, 'o'], [6, { p: 'hulBack', gh: 0.6 }, 'snap'], [9, 'hulBack'], [15, { p: 'hulBack', hB: [46, 4] }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: HUL_BACK, pad: 18, dmg: 38, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'hulClaw', sfx: 'hulClaw' }],
    ev: [[6, 'hulClawTrailB']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  L3: {
    name: 'Selo de Dois Dedos', s: 8, a: 4, r: 15,
    anim: [[0, 'hulBack'], [4, { p: 'hulSignW', gh: 0.2 }, 'o'], [8, { p: 'hulSign', gh: 0.8 }, 'snap'], [12, { p: 'hulSign', gh: 0.2 }], [18, 'hulSignEnd', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [4, 230], [9, 60], [11, 0]],
    hits: [{ f: 8, n: 4, seg: HUL_CLAW, pad: 20, dmg: 50, stun: 22, bstun: 13, kb: [420, -60], stop: 6, h: 'high', fx: 'hulSealHit', sfx: 'hulSeal', big: 1 }],
    ev: [[4, 'hulSignGlow'], [8, 'hulSignFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  H: {
    name: 'Garra Dupla', s: 14, a: 4, r: 24,
    anim: [
      [0, 'ready'], [5, { p: 'hulRakeW' }, 'o'], [10, { p: 'hulRakeUp', gh: 0.2 }, 'o'], [12, { p: 'hulRakeUp', hip: [-12, -94] }],
      [14, { p: 'hulRake', gh: 1 }, 'snap'], [18, 'hulRake'], [29, 'hulRakeEnd', 'o'], [42, 'ready', 'sine'],
    ],
    vel: [[0, 0], [10, 0], [14, 260], [17, 0]],
    hits: [{ f: 14, n: 4, seg: [HUL_CLAW, HUL_BACK], pad: 24, dmg: 92, stun: 26, bstun: 18, kb: [380, 0], stop: 9, h: 'high', fx: 'hulClawBig', sfx: 'hulRake', g: 40, big: 1, chip: 2 }],
    ev: [[10, 'hulRakeGlow'], [14, 'hulRakeFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  HF: {
    name: 'Investida da Raposa', s: 13, a: 5, r: 22,
    anim: [[0, 'ready'], [6, { p: 'hulLungeW', gh: 0.2 }, 'o'], [10, { p: 'hulLungeW', hip: [-24, -64] }], [13, { p: 'hulLunge', gh: 1 }, 'snap'], [18, 'hulLunge'], [25, { p: 'hulLungeEnd', gh: 0.3 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 680], [17, 320], [21, 0]],
    hits: [{ f: 13, n: 5, seg: HUL_CLAW, pad: 20, dmg: 86, stun: 28, bstun: 17, kb: [820, -160], stop: 9, wb: true, h: 'mid', fx: 'hulClawBig', sfx: 'hulLunge', big: 1, chip: 4 }],
    ev: [[6, 'hulGatherFire'], [11, 'hulLungeFx']],
    cancel: ['S', 'X'], cw: [13, 28],
  },
  HU: {
    name: 'Cauda que Sobe', s: 9, a: 6, r: 22,
    anim: [[0, 'ready'], [4, { p: 'hulTailUpW', turn: 0.4, gh: 0.2 }, 'o'], [9, { p: 'hulTailUp', turn: 1, gh: 0.9 }, 'snap'], [12, { p: 'hulTailUpTop', turn: 1.4, gh: 0.6 }], [16, { p: 'hulTailUpTop', turn: 2, gh: 0.3 }], [26, { p: 'hulFall', turn: 2, gh: 0 }, 'o'], [37, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 170], [10, 40], [12, 0]],
    hits: [{ f: 9, n: 6, box: [-14, -214, 156, 214], dmg: 70, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'hulTailHit', sfx: 'hulTailWhip', big: 1, jp: 0, chip: 2, hulTail: true }],
    ev: [[4, 'hulTailSweepUp']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Pata Leve', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'hulKickW', 'o'], [7, { p: 'hulKick', gh: 0.5 }, 'snap'], [11, 'hulKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 120], [8, 0]],
    hits: [{ f: 7, n: 4, seg: HUL_LEG, pad: 20, dmg: 54, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'hulKick', sfx: 'hulKick' }],
    ev: [[7, 'hulFootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Cauda', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'hulSweepW', 'o'], [9, { p: 'hulSweep', gh: 0.6 }, 'snap'], [14, 'hulSweep'], [23, 'hulSweepW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: HUL_LEG, pad: 20, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'hulKick', sfx: 'hulTailWhip' }],
    ev: [[9, 'hulSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
