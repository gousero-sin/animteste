// Golpes do Monge Feiticeiro da Gravidade (dados) — a mecânica PESO E LEVEZA, as lajes, o poço e os golpes de base.
// Os outros ficam em monolito-plus.js (direções, aéreos de ↓ e o combo neutro), monolito-special.js (especiais, ↓/←
// pesado, supremo e IA) e monolito-combos.js (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — PESO E LEVEZA. Estado da simulação (determinístico), escrito NO RIVAL, prefixo `mlt`:
//  - POLARIDADE: os feitiços têm `mlt: -1` (LEVE, sobe) ou `mlt: 1` (PESADO, cai) no acerto. O onContact marca o rival
//    (O.mltPeso −1/0/1 por O.mltPesoT quadros): 180 no acerto, 90 no bloqueio. Aparo, contragolpe, armadura e absorção
//    não marcam.
//  - LEVE: gravidade do rival × 0,7 (pulo alto e lento, malabarismo longo); nos golpes do monge o empurrão vertical vale
//    × 1,25 e o feitiço no chão o ergue (sobe ao apanhar).
//  - PESADO: gravidade × 1,6 (pulo baixo, cai como chumbo), passo × 0,8, empurrão dos golpes do monge × 0,75.
//  - QUEDA: golpe PESADO num rival LEVE no ar (y < −30, fora da recarga): +20 e +20% do dano, big 2, crava (gb, kd); o
//    rival fica PESADO 120 quadros e a Queda descansa 240.
//  - SIMETRIA: tudo o que mexe no corpo do rival roda em projStep, depois dos dois lutadores, pelo NÚCLEO
//    (PROJ.mltNucleo, sólido e fora do palco, um por monge, sempre o primeiro da lista): a gravidade, o passo, o seguro
//    dos combos (o roteiro só PEDE com mltHold*; o núcleo aplica), a Prensa, o poço e a órbita. O que o roteiro lê do
//    rival vem do quadro anterior (mltFoeX/mltFoeY e a foto mltSt/mltY, tirada no núcleo e no contato).
//  - LAJES (até 3, uma por conta-mestra): sobem (16 quadros, um acerto LEVE), pairam a 215 do chão (300 quadros,
//    derivam para o poço), caem (gravidade 5200, um acerto PESADO), ficam no chão (420 quadros) e esfarelam. Feitiço LEVE:
//    as do chão sobem. Feitiço PESADO: as que pairam caem (mltCommand). Subindo e caindo são PROJ.mltLaje (acertam);
//    pairando e no chão são PROJ.mltLajeP: sólidas e fora do palco (x = ±1e6, espelhado pela face de quem conjurou), com
//    a posição de verdade em P.o.rx/ry, para
//    a IA e os kits do rival não as tomarem por ameaça (lição 2).
//  - POÇO: PROJ.mltPocoP (sólido, fora do palco) até os 6 quadros da implosão, quando vira PROJ.mltPoco (acerta).
'use strict';

const MLT_LEVE = -1, MLT_PESADO = 1;
const MLT_T = 180, MLT_T_BLOCK = 90, MLT_QUEDA_T = 120, MLT_QUEDA_CD = 240, MLT_QUEDA_TAG = 60;
const MLT_GRAV_LEVE = 0.7, MLT_GRAV_PESADO = 1.6, MLT_WALK_PESADO = 0.8;
const MLT_KBY_LEVE = 1.25, MLT_KBX_PESADO = 0.75, MLT_LIFT_LEVE = -460;
const MLT_QUEDA_ADD = 20, MLT_QUEDA_MUL = 0.2, MLT_QUEDA_Y = -30, MLT_PRESS_ADD = 12;
// as lajes: até três (as três contas-mestras do mala)
const MLT_SLABS = 3, MLT_SLAB_W = 120, MLT_SLAB_T = 28, MLT_SLAB_REST = -12, MLT_HOVER_Y = -215;
const MLT_RISE_F = 16, MLT_HOVER_F = 300, MLT_REST_F = 420, MLT_FALL_G = 5200, MLT_SLAB_AHEAD = 170;
const MLT_CAM_VY = 1000;
const MLT_FAR = 1e6;
// o poço
const MLT_WELL_F = 210, MLT_WELL_AHEAD = 230, MLT_WELL_Y = -90, MLT_WELL_R = 300, MLT_WELL_PROJ_R = 240, MLT_WELL_EAT = 40;
const MLT_WELL_GROUND = 1.5, MLT_WELL_AIR = 2.5, MLT_WELL_SLAB = 2;
const MLT_WELL_PULL_ST = new Set(['idle', 'walk', 'run', 'block', 'blockstun', 'hitstun', 'land', 'brake', 'air', 'juggle', 'prejump']);

const MLT_PALM = ['sh', 'eF', 'hF', 'sigil'];
const MLT_PALMS = [['sh', 'eF', 'hF'], ['sh', 'eB', 'hB']];
const MLT_BACKPALM = ['sh', 'eB', 'hB'];
const MLT_BODY = [['hip', 'neck', 'sh'], ['sh', 'eF']];
const MLT_LEG = ['kF', 'fF'];
const MLT_LEG_HIP = ['hip', 'kF', 'fF'];
const MLT_HEEL_HIP = ['hip', 'kB', 'fB'];
const MLT_STONE = ['hF', 'sigil'];

const mltLim = () => ARENA.half - ARENA.wallPad;
// o lado do empurrão: no empate (o rival exatamente no centro da laje, do poço ou da coluna) vale o lado de quem
// conjurou, espelhado nos dois slots (o sgn(0) = 1 do motor daria o mesmo lado nos dois)
const mltDir = (dx, f) => (Math.abs(dx) > 0.5 ? (dx > 0 ? 1 : -1) : f);
const mltLive = M => M.phase === 'fight' && !M.cine && !M.freeze;

// ---------- estado (no rival) ----------
function mltInit(M, O) {
  if (!O || O.mltRound === M.round) return;
  O.mltRound = M.round;
  O.mltPeso = 0; O.mltPesoT = 0; O.mltPesoMax = 0; O.mltQuedaCD = 0; O.mltQuedaT = 0; O.mltBy = -1; O.mltGravSet = 1; O.mltQuedas = 0;
  O.mltHeldBy = -1; O.mltSt = undefined; O.mltY = undefined; O.mltHp = undefined;
}
// muda o peso do rival; a troca sai como evento (rótulo e som)
function mltMark(M, A, D, pol, t, why) {
  mltInit(M, D);
  const was = D.mltPeso;
  D.mltPeso = pol; D.mltPesoT = pol ? t : 0; D.mltPesoMax = pol ? t : 0; D.mltBy = A.slot;
  if (pol !== was) emit(M, 'mltPeso', D, { by: A.slot, pol, from: was, t, why: why || '' });
}
// a posição do rival como estava no fim do quadro anterior: igual nos slots 0 e 1 (o rival ainda não andou no slot 0
// e já andou no slot 1)
function mltFoeX(O) { const h = histAt(O, 0); return h ? h.x : O.x; }
function mltFoeY(O) { const h = histAt(O, 0); return h ? h.y : O.y; }
// a foto do rival tirada depois dos dois lutadores (no núcleo e no contato): o que o roteiro pode ler dele
function mltSnapFoe(O) { O.mltSt = O.st; O.mltY = O.y; O.mltHp = O.hp; }
const mltFoeSt = O => (O.mltSt !== undefined ? O.mltSt : O.st);
const mltFoeAir = O => (O.mltY !== undefined ? O.mltY : O.y) < -2;
function mltHitObj(o) {
  const h = Object.assign({}, HIT_DEFAULTS, { idx: 0 }, o);
  if (h.g === null || h.g === undefined) h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  return h;
}
const MLT_SLAB_T_IDS = new Set(['mltLaje', 'mltLajeP']), MLT_WELL_T_IDS = new Set(['mltPoco', 'mltPocoP']);
// o dono de verdade: o núcleo, a laje parada e o poço parado ficam no nome do rival (o "dono trocado" do chrono: kits
// que contam os projéteis do rival não os veem); o monge que conjurou fica em P.o.by
const mltBy = P => (P.o && P.o.by !== undefined ? P.o.by : P.owner);
const mltSlabsOf = (M, F) => M.projectiles.filter(P => !P.dead && MLT_SLAB_T_IDS.has(P.type) && mltBy(P) === F.slot);
const mltWellOf = (M, F) => M.projectiles.find(P => !P.dead && MLT_WELL_T_IDS.has(P.type) && mltBy(P) === F.slot) || null;
// a ordem às lajes: LEVE sobe as do chão; PESADO derruba as que pairam (a laje executa no projStep dela)
function mltCommand(M, F, pol) {
  let n = 0;
  for (const P of mltSlabsOf(M, F)) {
    const st = P.o.st;
    if ((pol === MLT_LEVE && (st === 'chao' || st === 'paira')) || (pol === MLT_PESADO && (st === 'paira' || st === 'sobe'))) { P.o.cmd = pol; n++; }
  }
  if (n) emit(M, 'mltOrder', F, { pol, n });
  return n;
}

// ---------- o golpe: o peso de agora muda o empurrão; a Queda (sempre numa cópia) ----------
function mltModHit(M, A, D, h, p, P) {
  mltInit(M, D);
  if (h.cine || M.cine) return h;
  const mv = P ? null : moveOf(A);
  if (!P && (A.st !== 'attack' || !mv || mv.super)) return h;
  const pol = h.mlt || 0, w = D.mltPeso, out = Object.assign({}, h);
  if (w === MLT_LEVE) {
    if (out.kb[1] < 0) out.kb = [out.kb[0], Math.round(out.kb[1] * MLT_KBY_LEVE)];
    if (out.akb[1] < 0) out.akb = [out.akb[0], Math.round(out.akb[1] * MLT_KBY_LEVE)];
    // sobe ao apanhar: o feitiço (com polaridade ou entidade no palco) ergue quem perdeu o peso
    const strong = P || pol;
    if (strong && D.y >= -2 && !h.kd && out.kb[1] >= 0 && !isBlocking(D)) out.kb = [Math.round(out.kb[0] * 0.6), MLT_LIFT_LEVE];
  } else if (w === MLT_PESADO) {
    out.kb = [Math.round(out.kb[0] * MLT_KBX_PESADO), out.kb[1]];
    out.akb = [Math.round(out.akb[0] * MLT_KBX_PESADO), out.akb[1]];
  }
  // a Prensa: cada laje do palco voa junto (+12)
  if (h.mltPress) out.dmg += MLT_PRESS_ADD * mltSlabsOf(M, A).length;
  // QUEDA: o peso volta de uma vez em quem flutuava
  if (pol === MLT_PESADO && w === MLT_LEVE && D.y < MLT_QUEDA_Y && !(D.mltQuedaCD > 0) && D.st !== 'cineVictim' && D.st !== 'grabbed') {
    Object.assign(out, {
      dmg: Math.round(h.dmg * (1 + MLT_QUEDA_MUL)) + MLT_QUEDA_ADD, big: 2, stop: Math.max(h.stop, 14), gb: true, kd: true,
      kb: [120, 1700], akb: [120, 1700], mltQueda: true, pull: undefined, pullTo: undefined,
    });
  }
  return out;
}
function mltOnContact(M, A, D, r, h, p, P) {
  mltInit(M, D);
  if (!mltLive(M) || h.cine) { mltSnapFoe(D); return; }
  if (r === 'hit') {
    if (h.mltQueda) {
      D.mltQuedaCD = MLT_QUEDA_CD; D.mltQuedaT = MLT_QUEDA_TAG; D.mltQuedas = (D.mltQuedas || 0) + 1;
      mltMark(M, A, D, MLT_PESADO, MLT_QUEDA_T, 'queda');
      playAnim(D, 'mltSlam');
      emit(M, 'mltQueda', D, { by: A.slot, dmg: h.dmg, proj: !!P });
      mltSnapFoe(D);
      return;
    }
    if (h.mlt) mltMark(M, A, D, h.mlt, MLT_T, 'hit');
    if (h.mltPress) for (const S of mltSlabsOf(M, A)) { emit(M, 'mltPressSlab', A, { id: S.id, px: S.o.rx, py: S.o.ry, tx: D.x }); killProj(M, S, 'press'); }
    if (h.mlt === MLT_LEVE && D.y < -2 && D.st === 'juggle' && D.anim !== 'mltFloat') playAnim(D, 'mltFloat');
  } else if (r === 'block' && h.mlt) mltMark(M, A, D, h.mlt, MLT_T_BLOCK, 'block');
  mltSnapFoe(D);
}
// o núcleo nasce no primeiro quadro da luta (um por monge; a rodada nova limpa os projéteis e ele nasce de novo)
function mltOnTick(M, F, O) {
  mltInit(M, F); if (O) mltInit(M, O);
  if (M.phase !== 'fight' || M.cine) return;
  if (!M.projectiles.some(P => P.type === 'mltNucleo' && mltBy(P) === F.slot && !P.dead)) spawnProjectile(M, F, O, 'mltNucleo', {});
}
Object.assign(MLT_DEF, { onTick: mltOnTick, modHit: mltModHit, onContact: mltOnContact });

// ---------- segurar o rival: o roteiro só pede (F.mltHold); o núcleo aplica, depois dos dois lutadores ----------
const MLT_HELD_ST = new Set(['hitstun', 'juggle']);
const mltCanHold = (F, O) => (F.hitMask & 1) && MLT_HELD_ST.has(mltFoeSt(O)) && (O.mltHp !== undefined ? O.mltHp : O.hp) > 0 && F.connected && F.confirmed;
// no ar, num ponto do mundo (k: quanto do caminho anda por quadro)
// cam: na subida rápida o rival leva a velocidade de verdade (até MLT_CAM_VY), e a câmera abre antes de ele chegar ao alto
function mltHoldAt(F, x, y, k, anim, cam) { F.mltHold = { m: 'at', x, y, k, anim: anim || '', cam: cam ? 1 : 0 }; }
// no ar, relativo ao monge (dx à frente dele, dy a partir do pé dele)
function mltHoldRel(F, dx, dy, k, anim) { F.mltHold = { m: 'rel', x: dx, y: dy, k, anim: anim || '' }; }
// no ar, onde ele está (pelo menos a minY do chão)
function mltHoldStay(F, minY, anim) { F.mltHold = { m: 'stay', x: 0, y: minY, k: 1, anim: anim || '' }; }
// no chão, travado a d dele (d 0: onde está); quem estiver no ar é trazido para o chão
function mltHoldGround(F, d, anim) { F.mltHold = { m: 'ground', x: d, y: 0, k: 1, anim: anim || '' }; }
// preso no agarrão: a dx dele, a y do chão
function mltHoldGrab(F, dx, y) { F.mltHold = { m: 'grab', x: dx, y, k: 1, anim: '' }; }
// segura o rival onde está enquanto o monge trabalha em volta dele (no chão, travado a d se houver)
function mltPin(M, F, O, f, f0, f1, anim, d) {
  if (f < f0 || f > f1 || !mltCanHold(F, O)) return false;
  if (mltFoeAir(O)) mltHoldStay(F, -2, anim && anim !== 'hitMid' && anim !== 'hitLow' ? anim : 'airHit');
  else mltHoldGround(F, d || 0, anim);
  return true;
}
// a gravidade que o rival vai sentir no próximo passo dele
function mltFoeG(O) {
  const s = statsOf(O);
  let g = s.gravity * O.grav;
  if (O.st === 'juggle') g *= 0.92 + O.juggle * 0.045;
  return g;
}
function mltRelease(O, F) { if (O.mltHeldBy === F.slot) { O.noPush = 0; O.mltHeldBy = -1; } }
function mltApplyHold(M, F, O) {
  const h = F.mltHold, lim = mltLim();
  F.mltHold = null;
  // a Prensa só segura enquanto ele está nela (se apanhar no meio, o rival cai)
  if (O.st === 'grabbed' && O.mltGrabBy === F.slot && !(F.st === 'attack' && F.mv === 'HB')) { setState(O, 'juggle'); O.stunT = 10; O.vy = -200; playAnim(O, 'airHit'); mltRelease(O, F); return; }
  if (!h || F.st !== 'attack' || O.hp <= 0) { mltRelease(O, F); return; }
  if (h.m === 'grab') {
    if (O.st !== 'grabbed' || O.mltGrabBy !== F.slot) return;
    O.x = clamp(F.x + F.face * h.x, -lim, lim); O.y = h.y; O.vx = 0; O.vy = 0; O.noPush = 1; O.mltHeldBy = F.slot;
    return;
  }
  if (!MLT_HELD_ST.has(O.st)) { mltRelease(O, F); return; }
  O.noPush = 1; O.mltHeldBy = F.slot;
  if (h.m === 'ground') {
    // quem vem do ar é cravado no chão de uma vez (o peso desce) e passa ao atordoamento de pé
    if (O.st === 'juggle') { setState(O, 'hitstun'); O.stunT = 12; if (h.anim) playAnim(O, h.anim); }
    O.y = 0; O.vy = 0;
    if (h.x) { const x = F.x + F.face * h.x; O.x = clamp(x, -lim, lim); if (Math.abs(x) > lim) F.x = clamp(O.x - F.face * h.x, -lim, lim); }
    O.vx = 0;
  } else {
    if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
    let x = O.x, y = Math.min(O.y, h.y);
    if (h.m === 'at') { x = h.x; y = h.y; } else if (h.m === 'rel') { x = F.x + F.face * h.x; y = F.y + h.y; }
    // com a velocidade de verdade, o passo do rival já andou: o caminho parte da posição guardada no quadro anterior
    const y0 = h.cam && O.mltY !== undefined ? O.mltY : O.y;
    O.x = lerp(O.x, clamp(x, -lim, lim), h.k); O.y = Math.min(-2, lerp(y0, y, h.k));
    const up = (O.y - y0) / DT;
    O.vx = 0; O.vy = h.cam && up < 0 ? Math.max(up, -MLT_CAM_VY) : -mltFoeG(O) * DT;
  }
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (h.anim && O.anim !== h.anim) playAnim(O, h.anim);
}

// ---------- o núcleo: aplica o peso no corpo do rival, depois dos dois lutadores ----------
function mltApplyGrav(O, g) {
  // só mexe na gravidade que está em 1 ou que ele mesmo pôs (o flutuar de golpes alheios fica)
  if (O.grav === 1 || O.grav === O.mltGravSet) O.grav = g;
  O.mltGravSet = g;
}
// a caixa das peças paradas (sólidas, no nome do rival) fica sempre fora do palco, mesmo no quadro da troca de tipo, em
// que o P.x ainda é a posição de verdade: o motor trata sólido do adversário como parede (golpe absorvido, peça quebrada)
const mltOffBox = () => [MLT_FAR * 4, -1, 1, 1];
PROJ.mltNucleo = {
  life: 1e9, hits: 0, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0 },
  init(M, P, F) { P.x = MLT_FAR; P.y = 0; P.t = 40; P.o.by = F.slot; P.owner = 1 - F.slot; },
  box: mltOffBox,
  step(M, P) {
    P.x = MLT_FAR; P.y = 0;
    const F = M.fighters[P.o.by], O = M.fighters[1 - P.o.by];
    mltInit(M, O);
    if (M.phase !== 'fight') { if (O.mltPeso) { O.mltPeso = 0; O.mltPesoT = 0; } mltApplyGrav(O, 1); F.mltHold = null; mltSnapFoe(O); return; }
    if (O.mltQuedaCD > 0) O.mltQuedaCD--;
    if (O.mltQuedaT > 0) O.mltQuedaT--;
    if (O.mltPesoT > 0 && --O.mltPesoT === 0) mltMark(M, F, O, 0, 0, 'fim');
    const w = O.mltPeso;
    if (O.st === 'ko' || O.st === 'koDown') mltApplyGrav(O, 1);
    else {
      mltApplyGrav(O, w === MLT_LEVE ? MLT_GRAV_LEVE : w === MLT_PESADO ? MLT_GRAV_PESADO : 1);
      // o andar pesa: o passo que ele deu neste quadro vale 0,8 (correção de posição)
      if (w === MLT_PESADO && (O.st === 'walk' || O.st === 'run') && O.y >= -2) O.x = clamp(O.x - O.vx * DT * (1 - MLT_WALK_PESADO), -mltLim(), mltLim());
    }
    mltApplyHold(M, F, O);
    if (mltLive(M)) { const W = mltWellOf(M, F); if (W) { mltWellPull(M, W, O); mltWellBend(M, W, O); } mltOrbitEat(M, F); }
    mltSnapFoe(O);
    // a foto das próprias peças para a IA do monge (ela não varre a lista de projéteis)
    F.mltAiSlabs = mltSlabsOf(M, F).map(S => [S.o.st, S.o.rx]); F.mltAiWell = mltWellOf(M, F) ? 1 : 0;
  },
};

// ---------- as lajes ----------
// PROJ.mltLaje (subindo ou caindo, acerta) e PROJ.mltLajeP (pairando ou no chão: sólida, fora do palco); a posição de
// verdade fica em P.o.rx/ry. A troca de tipo vale do quadro seguinte (o projStep deste quadro usa o tipo de antes).
const MLT_HIT_RISE = mltHitObj({ dmg: 22, stun: 26, bstun: 12, kb: [40, -820], akb: [40, -760], stop: 6, h: 'low', fx: 'mltRise', sfx: 'mltRip', g: 14, chip: 2, mlt: MLT_LEVE });
const MLT_HIT_FALL = mltHitObj({ dmg: 44, stun: 30, bstun: 16, kb: [80, 0], akb: [100, 1300], kd: true, gb: true, stop: 9, h: 'high', fx: 'mltCrush', sfx: 'mltSlabHit', big: 1, g: 24, chip: 4, mlt: MLT_PESADO });
const mltSlabActive = st => st === 'sobe' || st === 'cai';
function mltSlabTo(M, P, st) {
  const o = P.o;
  o.st = st; o.tt = 0; o.hit = false;
  if (st === 'cai') o.vy = 240;
  if (st === 'sobe') { o.y0 = o.ry; o.vy = 0; }
  emit(M, 'mltSlab', M.fighters[o.by], { id: P.id, st, px: o.rx, py: o.ry });
}
function mltSlabInit(M, P, F, O, o) {
  const lim = mltLim() - 50;
  // no máximo três: a mais velha esfarela
  const mine = mltSlabsOf(M, F);
  if (mine.length >= MLT_SLABS) { const old = mine.reduce((a, b) => (a.o.seed < b.o.seed ? a : b)); emit(M, 'mltCrumble', F, { id: old.id, px: old.o.rx, py: old.o.ry }); killProj(M, old, 'replace'); }
  F.mltSlabN = (F.mltSlabN || 0) + 1;
  const x = clamp(o.x !== undefined ? o.x : F.x + F.face * MLT_SLAB_AHEAD, -lim, lim);
  P.face = F.face; P.x = x; P.y = MLT_SLAB_REST; P.vx = 0; P.vy = 0;
  Object.assign(P.o, { st: 'sobe', tt: 0, y0: MLT_SLAB_REST, vy: 0, hit: false, cmd: 0, seed: F.mltSlabN, ox: x, rx: x, ry: MLT_SLAB_REST, by: F.slot });
  emit(M, 'mltSlab', F, { id: P.id, st: 'sobe', px: x, py: MLT_SLAB_REST, born: true });
}
function mltSlabStep(M, P) {
  const o = P.o, F = M.fighters[o.by], O = M.fighters[1 - o.by];
  if (o.cmd) {
    if (o.cmd === MLT_LEVE && o.st === 'chao') mltSlabTo(M, P, 'sobe');
    else if (o.cmd === MLT_LEVE && o.st === 'paira') o.tt = 0;
    else if (o.cmd === MLT_PESADO && (o.st === 'paira' || o.st === 'sobe')) mltSlabTo(M, P, 'cai');
    o.cmd = 0;
  }
  o.tt++;
  if (o.st === 'sobe') {
    o.ry = lerp(o.y0, MLT_HOVER_Y, Ease.o(Math.min(1, o.tt / MLT_RISE_F)));
    if (o.tt >= MLT_RISE_F) mltSlabTo(M, P, 'paira');
  } else if (o.st === 'paira') {
    o.ry = MLT_HOVER_Y + Math.sin((o.tt + o.seed * 7) * 0.06) * 4;
    const W = mltWellOf(M, F);
    if (W) o.rx += clamp(W.o.rx - o.rx, -MLT_WELL_SLAB, MLT_WELL_SLAB);
    if (o.tt >= MLT_HOVER_F) mltSlabTo(M, P, 'cai');
  } else if (o.st === 'cai') {
    o.vy = Math.min(2600, o.vy + MLT_FALL_G * DT);
    o.ry += o.vy * DT;
    if (o.ry >= MLT_SLAB_REST) { o.ry = MLT_SLAB_REST; o.vy = 0; mltSlabTo(M, P, 'chao'); emit(M, 'mltSlabLand', F, { id: P.id, px: o.rx }); }
  } else if (o.st === 'chao' && o.tt >= MLT_REST_F) { emit(M, 'mltCrumble', F, { id: P.id, px: o.rx, py: o.ry }); killProj(M, P, 'crumble'); return; }
  // o tipo segue a fase (a laje que já acertou nesta fase fica parada); a parada (sólida, no nome do rival) só vai para
  // fora do palco quando já está no tipo sólido
  const act = mltSlabActive(o.st) && !o.hit, solidNow = P.type === 'mltLajeP';
  P.type = act ? 'mltLaje' : 'mltLajeP'; P.owner = act ? o.by : 1 - o.by;
  P.x = solidNow && !act ? MLT_FAR * P.face : o.rx; P.y = o.ry; P.vx = 0; P.vy = act ? o.vy : 0;
  // o empurrão sai do lado em que o rival está em relação à laje
  P.hitOverride = act ? Object.assign({}, o.st === 'sobe' ? MLT_HIT_RISE : MLT_HIT_FALL, { dir: mltDir(O.x - o.rx, P.face) }) : null;
}
function mltSlabBox(P) {
  const W = MLT_SLAB_W, T = MLT_SLAB_T, x = P.o.rx, y = P.o.ry;
  // subindo: da face de cima da laje até o chão (ergue quem está em cima do lugar dela); caindo: a laje e um palmo abaixo
  if (P.o.st === 'sobe') return [x - W / 2 + 4, y - T / 2, W - 8, Math.max(T, -y + T / 2)];
  if (P.o.st === 'cai') return [x - W / 2, y - T / 2, W, T + 50];
  return [x - W / 2, y - T / 2, W, T];
}
PROJ.mltLaje = {
  life: 1e9, hits: 999, rehit: 1, noClash: true, noReflect: true, pierce: true, worldOut: true,
  hit: { dmg: 26 },
  init: mltSlabInit, step: mltSlabStep, box: mltSlabBox,
  active(P) { return mltSlabActive(P.o.st) && !P.o.hit; },
  // acertou: já fica parada (no nome do rival) a partir de agora, não só no quadro seguinte
  onContact(M, P) { P.o.hit = true; P.type = 'mltLajeP'; P.owner = 1 - P.o.by; },
};
PROJ.mltLajeP = {
  life: 1e9, hits: 0, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0 },
  init: mltSlabInit, step: mltSlabStep,
  box: mltOffBox,
};

// ---------- o poço ----------
const MLT_HIT_WELL = mltHitObj({ dmg: 40, stun: 28, bstun: 12, kb: [60, -360], akb: [60, -420], stop: 8, h: 'mid', fx: 'mltWell', sfx: 'mltImplode', big: 1, g: 16, chip: 3, mlt: MLT_PESADO });
function mltWellPull(M, W, O) {
  if (O.hp <= 0 || !MLT_WELL_PULL_ST.has(O.st) || O.y < -460) return;
  const dx = W.o.rx - O.x, ad = Math.abs(dx);
  if (ad > MLT_WELL_R || ad < 1) return;
  const air = O.y < -2, w = O.mltPeso === MLT_LEVE ? 1.5 : O.mltPeso === MLT_PESADO ? 0.6 : 1;
  const k = (air ? MLT_WELL_AIR : MLT_WELL_GROUND) * w * (1 - ad / (MLT_WELL_R * 1.4));
  O.x = clamp(O.x + (dx > 0 ? 1 : -1) * Math.min(ad, k), -mltLim(), mltLim());
}
// projéteis do rival perto do poço: dobram para o centro; a 40 dele, somem
function mltWellBend(M, W, O) {
  for (const Q of M.projectiles) {
    if (Q.dead || Q.hold || Q.owner !== O.slot) continue;
    const d = PROJ[Q.type];
    if (!d || d.solid || (d.active && !d.active(Q))) continue;
    if (Math.abs(Q.vx) + Math.abs(Q.vy) < 60) continue;
    const dx = W.o.rx - Q.x, dy = W.o.ry - Q.y, r = Math.hypot(dx, dy);
    if (r > MLT_WELL_PROJ_R) continue;
    if (r < MLT_WELL_EAT) { emit(M, 'mltSwallow', M.fighters[W.o.by], { px: Q.x, py: Q.y, ptype: Q.type }); killProj(M, Q, 'swallow'); continue; }
    const k = 1600 * DT * (1 - r / MLT_WELL_PROJ_R);
    Q.vx += dx / r * k; Q.vy += dy / r * k;
  }
}
// a órbita do mala engole os projéteis do rival que chegam perto (também no núcleo, na mesma ordem nos dois slots)
function mltOrbitEat(M, F) {
  const R = M.projectiles.find(P => !P.dead && P.type === 'mltOrbita' && P.owner === F.slot);
  if (!R) return;
  const cx = F.x, cy = F.y - 96;
  for (const Q of M.projectiles) {
    if (Q.dead || Q.hold || Q.owner === F.slot) continue;
    const d = PROJ[Q.type];
    if (!d || d.solid || Math.abs(Q.vx) + Math.abs(Q.vy) < 60) continue;
    if (Math.hypot(Q.x - cx, Q.y - cy) < 110) { emit(M, 'mltSwallow', F, { px: Q.x, py: Q.y, ptype: Q.type, orbit: true }); killProj(M, Q, 'swallow'); }
  }
}
function mltWellInit(M, P, F) {
  const lim = mltLim() - 60, old = mltWellOf(M, F);
  if (old && old !== P) killProj(M, old, 'replace');
  const x = clamp(F.x + F.face * MLT_WELL_AHEAD, -lim, lim);
  P.face = F.face; P.x = MLT_FAR * F.face; P.y = MLT_WELL_Y; P.t = 40; P.vx = 0; P.vy = 0; P.life = MLT_WELL_F + 40;
  P.o.rx = x; P.o.ry = MLT_WELL_Y; P.o.by = F.slot; P.owner = 1 - F.slot;
}
function mltWellStep(M, P) {
  const by = P.o.by, O = M.fighters[1 - by], end = P.t >= P.life - 6, solidNow = P.type === 'mltPocoP';
  // só implode no fim: nos últimos quadros vira o tipo que acerta, no palco, no nome dele
  P.type = end ? 'mltPoco' : 'mltPocoP'; P.owner = end ? by : 1 - by;
  P.x = solidNow && !end ? MLT_FAR * P.face : P.o.rx; P.y = P.o.ry;
  if (P.t === P.life - 6) emit(M, 'mltImplode', M.fighters[by], { px: P.o.rx, py: P.o.ry });
  P.hitOverride = end ? Object.assign({}, MLT_HIT_WELL, { dir: mltDir(O.x - P.o.rx, P.face) }) : null;
}
PROJ.mltPoco = {
  life: MLT_WELL_F + 40, hits: 1, noClash: true, noReflect: true, pierce: true, worldOut: true,
  hit: { dmg: 40 },
  init: mltWellInit, step: mltWellStep,
  active(P) { return P.t >= P.life - 6; },
  box(P) { return [P.o.rx - 80, P.o.ry - 80, 160, 170]; },
};
PROJ.mltPocoP = {
  life: MLT_WELL_F + 40, hits: 0, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0 },
  init: mltWellInit, step: mltWellStep,
  box: mltOffBox,
};

// ---------- ajudas dos roteiros ----------
// leva o monge até (tx, ty) neste quadro, compensando a gravidade (caminho desenhado à mão)
function mltGoTo(F, tx, ty) {
  const lim = mltLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
const mltFaceO = (F, O) => { F.face = mltDir(mltFoeX(O) - F.x, F.face); };
// corre até ficar a gap do rival (lê a posição do histórico)
function mltChase(F, O, gap, maxV) {
  const d = (mltFoeX(O) - F.x) * F.face - gap;
  F.vx = F.face * clamp(d * 14, -maxV * 0.3, maxV);
}
// salta atrás do rival lançado
function mltLeap(F, O, vy, maxVx) { F.vy = vy; F.vx = clamp((mltFoeX(O) - F.x) * 3, -maxVx, maxVx); }

// ---------- poses de base ----------
Object.assign(MLT_DEF.poses, mltPoses({
  // palma de seixo: a palma da pedra sai reta e o seixo voa um palmo à frente dela
  mltPalmW: { hip: [-6, -72], ln: 0, hd: 6, hF: [12, 16], hB: [26, -10], fF: [42, 0], fB: [-42, 0] },
  mltPalm: { hip: [16, -68], ln: 4, hd: 4, hF: [62, -4], hB: [20, -12], fF: [58, 0], fB: [-36, 0], pl: 26, pa: 0, glow: 0.3 },
  mltPalmEnd: { hip: [12, -70], ln: 2, hd: 6, hF: [50, 6], hB: [22, -8], fF: [56, 0], fB: [-36, 0] },
  // pedra que volta: a mão de trás varre de lado, a pedra volta da órbita na palma dela
  mltBackW: { hip: [-6, -72], ln: -4, hd: 4, hF: [40, 8], hB: [-14, 6], fF: [44, 0], fB: [-40, 0] },
  mltBack: { hip: [16, -66], ln: 8, hd: 8, hF: [20, 22], hB: [60, -10], fF: [60, 0], fB: [-36, 0], glow: 0.3 },
  mltBackEnd: { hip: [12, -68], ln: 6, hd: 8, hF: [26, 20], hB: [44, 4], fF: [58, 0], fB: [-36, 0] },
  // duas mós: as palmas juntam o peso no ventre e empurram; as mós se formam diante delas
  mltMillW: { hip: [-12, -68], ln: -2, hd: 8, hF: [18, 22], hB: [12, 26], fF: [40, 0], fB: [-46, 0], glow: 0.4 },
  mltMill: { hip: [22, -64], ln: 6, hd: 4, hF: [62, -2], hB: [58, 12], fF: [66, 0], fB: [-36, 0], glow: 0.8 },
  mltMillEnd: { hip: [18, -66], ln: 4, hd: 6, hF: [52, 8], hB: [48, 16], fF: [64, 0], fB: [-38, 0] },
  // laje em pé: o ombro encostado na laje que subiu à frente, o corpo inteiro atrás dela
  mltSlabW: { hip: [-14, -70], ln: -4, hd: 10, hF: [30, -20], hB: [-10, 20], fF: [38, 0], fB: [-48, 0], glow: 0.5 },
  mltSlabPush: { hip: [28, -62], ln: 12, hd: 6, hF: [44, -10], hB: [36, 20], fF: [72, 0], fB: [-34, -4], glow: 0.7 },
  mltSlabEnd: { hip: [22, -66], ln: 6, hd: 6, hF: [40, 4], hB: [30, 22], fF: [68, 0], fB: [-36, 0] },
  // palmas que erguem: agacha e as palmas sobem abertas, o rival perde o peso
  mltLiftW: { hip: [-2, -48], ln: 6, hd: 10, hF: [30, 36], hB: [20, 40], fF: [44, 0], fB: [-44, 0], glow: 0.3 },
  mltLift: { hip: [8, -86], ln: -6, hd: -14, hF: [44, -40], hB: [30, -46], fF: [42, 0], fB: [-30, -4], glow: 0.8 },
  mltLiftTop: { hip: [6, -88], ln: -8, hd: -18, hF: [34, -52], hB: [20, -54], fF: [40, 0], fB: [-28, -6], glow: 0.5 },
  // canela de pedra
  mltShinW: { hip: [-6, -76], ln: -2, hd: 6, hF: [36, 6], hB: [-18, 14], fF: [22, -22], fB: [-38, 0] },
  mltShin: { hip: [8, -78], ln: -8, hd: 6, hF: [40, 0], hB: [-30, 10], fF: [86, -36], fB: [-30, 0], glow: 0.3 },
  mltShinEnd: { hip: [6, -76], ln: -4, hd: 6, hF: [38, 4], hB: [-26, 14], fF: [60, -16], fB: [-32, 0] },
  // rasteira de cascalho
  mltSweepW: { hip: [-4, -50], ln: 6, hd: 8, hF: [38, 26], hB: [-10, 32], fF: [42, 0], fB: [-40, 0] },
  mltSweep: { hip: [4, -38], ln: 10, hd: 6, hF: [44, 38], hB: [-30, 28], fF: [92, -4], fB: [-30, 0], glow: 0.3 },
  // no ar
  mltAirPalmW: { hip: [0, -90], ln: 0, hd: 4, hF: [18, -30], hB: [-20, 8], fF: [22, -40], fB: [-10, -24] },
  mltAirPalm: { hip: [0, -88], ln: 8, hd: 12, hF: [54, 32], hB: [-26, 12], fF: [24, -36], fB: [-12, -18], glow: 0.3 },
  mltAirKneeW: { hip: [0, -90], ln: -4, hd: 4, hF: [28, 6], hB: [-22, 10], fF: [18, -30], fB: [-12, -20] },
  mltAirKnee: { hip: [0, -88], ln: 4, hd: 6, hF: [32, 14], hB: [-24, 8], fF: [44, -62], fB: [-14, -18], glow: 0.3 },
  // mó que cai: as mãos sobem juntas com a mó e descem
  mltMoW: { hip: [0, -92], ln: -8, hd: -6, hF: [20, -56], hB: [12, -56], fF: [20, -40], fB: [-12, -26], glow: 0.5 },
  mltMo: { hip: [0, -86], ln: 14, hd: 12, hF: [50, 28], hB: [44, 32], fF: [22, -30], fB: [-14, -16], glow: 0.9 },
}));

MOVES.monolito = {
  L1: {
    name: 'Palma de Seixo', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'mltPalmW', 'o'], [5, { p: 'mltPalm', gh: 0.3 }, 'snap'], [8, 'mltPalm'], [12, 'mltPalmEnd', 'o'], [20, 'ready', 'sine']],
    vel: [[0, 0], [3, 220], [6, 0]],
    hits: [{ f: 5, n: 3, seg: MLT_PALM, pad: 20, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 5, h: 'mid', fx: 'mltPebble', sfx: 'mltPalm' }],
    ev: [[5, 'mltPebbleFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Pedra que Volta', s: 6, a: 3, r: 13,
    anim: [[0, 'mltPalm'], [3, { p: 'mltBackW', gh: 0.2 }, 'o'], [6, { p: 'mltBack', gh: 0.5 }, 'snap'], [9, 'mltBack'], [14, 'mltBackEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 240], [7, 0]],
    hits: [{ f: 6, n: 3, seg: MLT_BACKPALM, pad: 22, dmg: 34, stun: 21, bstun: 12, kb: [210, 0], stop: 6, h: 'mid', fx: 'mltPebble', sfx: 'mltStone' }],
    ev: [[3, 'mltReturnFx'], [6, 'mltPebbleFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // duas mós: as palmas empurram e as duas pedras de moinho se formam no ar à frente
  H: {
    name: 'Duas Mós', s: 12, a: 4, r: 21,
    anim: [[0, 'ready'], [6, { p: 'mltMillW', gh: 0.1 }, 'o'], [10, { p: 'mltMillW', hip: [-14, -66] }, 'sine'], [12, { p: 'mltMill', gh: 0.8 }, 'snap'], [16, 'mltMill'], [25, 'mltMillEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [9, -40], [11, 380], [15, 100], [18, 0]],
    hits: [{ f: 12, n: 4, box: [20, -160, 150, 128], dmg: 72, stun: 26, bstun: 17, kb: [620, 0], stop: 9, h: 'mid', fx: 'mltMill', sfx: 'mltMill', big: 1 }],
    ev: [[6, 'mltGatherFx'], [12, 'mltMillFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // laje em pé: uma laje sobe de pé diante dele e ele a empurra com o ombro — parede que anda
  HF: {
    name: 'Laje em Pé', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [6, { p: 'mltSlabW', gh: 0.2 }, 'o'], [11, { p: 'mltSlabW', hip: [-18, -68] }], [13, { p: 'mltSlabPush', gh: 1 }, 'snap'], [19, 'mltSlabPush'], [27, 'mltSlabEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 740], [18, 360], [22, 0]],
    hits: [{ f: 13, n: 6, box: [30, -190, 90, 190], dmg: 76, stun: 28, bstun: 16, kb: [820, -140], stop: 9, wb: true, h: 'mid', fx: 'mltCrush', sfx: 'mltSlabHit', big: 1, chip: 4 }],
    ev: [[6, 'mltStandSlabFx'], [13, 'mltShoveFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // palmas que erguem: o rival perde o peso e sobe (LEVE)
  HU: {
    name: 'Palmas que Erguem', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'mltLiftW', gh: 0.2 }, 'o'], [10, { p: 'mltLift', gh: 0.8 }, 'snap'], [14, 'mltLiftTop'], [24, { p: 'mltLiftTop', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 280], [10, 40], [12, 0]],
    hits: [{ f: 10, n: 5, box: [0, -210, 120, 210], dmg: 58, stun: 34, bstun: 14, kb: [40, -1060], stop: 7, h: 'mid', fx: 'mltFeather', sfx: 'mltLight', big: 1, jp: 0, mlt: MLT_LEVE }],
    ev: [[5, 'mltSinkFx'], [10, 'mltLiftFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Canela de Pedra', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'mltShinW', 'o'], [7, { p: 'mltShin', gh: 0.4 }, 'snap'], [11, 'mltShin'], [16, { p: 'mltShinEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: MLT_LEG_HIP, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'mltStoneHit', sfx: 'mltStone' }],
    ev: [[4, 'mltCrustFx'], [7, 'mltKickArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira de Cascalho', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'mltSweepW', 'o'], [8, { p: 'mltSweep', gh: 0.5 }, 'snap'], [13, 'mltSweep'], [21, 'mltSweepW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 150], [9, 0]],
    hits: [{ f: 8, n: 5, seg: MLT_LEG, pad: 22, dmg: 50, stun: 20, bstun: 12, kb: [180, 0], kd: true, stop: 6, h: 'low', fx: 'mltGravel', sfx: 'mltGravel' }],
    ev: [[8, 'mltSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Palma no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, 'mltFall'], [3, 'mltAirPalmW', 'o'], [5, { p: 'mltAirPalm', gh: 0.4 }, 'snap'], [9, 'mltAirPalm'], [20, 'mltFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: ['sh', 'eF', 'hF'], pad: 22, dmg: 36, stun: 18, kb: [200, -160], akb: [190, -300], stop: 5, h: 'high', fx: 'mltPebble', sfx: 'mltPalm' }],
    ev: [[5, 'mltPalmRing']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Seixo', s: 6, a: 5, r: 12, air: true, landLag: 6,
    anim: [[0, 'mltFall'], [3, 'mltAirKneeW', 'o'], [6, { p: 'mltAirKnee', gh: 0.5 }, 'snap'], [11, 'mltAirKnee'], [23, 'mltFall', 'sine']],
    hits: [{ f: 6, n: 5, seg: MLT_LEG_HIP, pad: 24, dmg: 44, stun: 20, kb: [280, -120], akb: [260, -260], stop: 6, h: 'high', fx: 'mltStoneHit', sfx: 'mltStone' }],
    ev: [[3, 'mltCrustFx'], [6, 'mltKickArc']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // mó que cai: as mãos descem com a pedra de moinho; PESADO (crava quem está embaixo)
  JH: {
    name: 'Mó que Cai', s: 8, a: 8, r: 13, air: true, landLag: 10,
    anim: [[0, 'mltFall'], [4, { p: 'mltMoW', gh: 0.2 }, 'o'], [8, { p: 'mltMo', gh: 0.8 }, 'snap'], [16, { p: 'mltMo', gh: 0.3 }], [29, { p: 'mltFall', gh: 0 }, 'sine']],
    impulse: [[8, 900, 140]],
    hits: [{ f: 8, n: 8, seg: MLT_PALMS, pad: 30, dmg: 62, stun: 22, kb: [240, -200], akb: [160, 900], gb: true, stop: 9, h: 'high', fx: 'mltCrush', sfx: 'mltMill', big: 1, mlt: MLT_PESADO }],
    ev: [[4, 'mltMoForm'], [8, 'mltMoFx']],
  },
};
