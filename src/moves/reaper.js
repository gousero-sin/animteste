// Golpes do Ceifador de Sangue (dados) — a base: os leves de gume curto, a volta do cabo, o gancho da nuca, a Ceifada, a
// Meia-Lua, a Lua Nascente, as botas e os aéreos. Os especiais, aéreos ↓ e o supremo ficam em reaper-special.js; as direções
// e o combo fluido parado em reaper-plus.js; as sequências e os outros combos fluidos em reaper-combos.js.
//
// MECÂNICA DE ASSINATURA — SANGRIA, COLHEITA E O CÁLICE DA FOICE. Tudo é estado da simulação (determinístico):
//  - SANGRIA (O.cfBleed, 0..100, no oponente): todo corte de lâmina (campo `cut` no acerto) abre ferida e soma sangria.
//    Bloqueado, soma um terço. Depois de 180 quadros sem corte novo a ferida coagula (−0,35 por quadro).
//  - COLHEITA (campo `reap` no acerto, a fração colhida: ↓ especial, o fim dos dez combos fluidos, o puxão da corrente, a
//    Ceifada carregada e o supremo): arranca a sangria de uma vez. 60% do que foi colhido vira dano extra, 35% volta como
//    vida e 90% enche o Cálice.
//  - O CÁLICE (F.cfBlood, 0..100, na foice): três níveis (a cada terço). Cada nível faz a lâmina de sangue crescer 20 unidades
//    para a frente (alcance de verdade, pelo gancho genérico `hitPortal`), soma 5% de dano e 20% de sangria aos cortes e 5% de
//    roubo de vida. O sangue seca devagar (−0,03 por quadro), espirra na guarda (−6 por corte bloqueado) e derrama quando o
//    ceifador apanha (−2 − 4% do dano).
//  - GASTOS: a Ceifada carregada ao máximo com o Cálice no primeiro nível solta o Crescente de Sangue (onda que viaja, gasta
//    34); o supremo bebe o Cálice inteiro (dano extra por unidade bebida).
'use strict';

const CF_BLEED_HOLD = 180;     // quadros sem corte antes de a ferida coagular
const CF_BLEED_DECAY = 0.35;
const CF_BLOOD_DECAY = 0.03;
const CF_TIER = 100 / 3;
const CF_REACH = 20;           // alcance a mais por nível do Cálice
const CF_REAP_DMG = 0.6, CF_REAP_HEAL = 0.35, CF_REAP_FILL = 0.9;
const CF_SPILL_BLOCK = 6;
const CF_CRESCENT_COST = 34;
const CF_CUT_K = 1.3;          // sangria aberta por ponto de `cut`

const CF_SC = ['hF', 'tip', 'blade'];            // da mão à ponta da lâmina
const CF_SCL = ['sh', 'hF', 'tip', 'blade'];     // cortes que avançam (do ombro à lâmina: acerta colado)
const CF_TW = ['sh', 'hF', 'tip'];               // lâmina torcida (aux 1): o cabo inteiro
const CF_BUTT = ['hF', 'butt'];
const CF_LEG = ['kF', 'fF'];
const CF_LEG_HIP = ['hip', 'kF', 'fF'];
const CF_HEEL = ['kB', 'fB'];
const CF_HEEL_HIP = ['hip', 'kB', 'fB'];
const CF_HELD_ST = new Set(['hitstun', 'juggle']);
const CF_AIR = 'cfFall';

const cfLim = () => ARENA.half - ARENA.wallPad;

// ---------- estado ----------
function cfInit(M, F) {
  if (F.cfRound === M.round) return;
  F.cfRound = M.round; F.cfBlood = 0; F.cfCresSeq = -1;
}
function cfInitFoe(M, O) {
  if (O.cfBleedRound === M.round) return;
  O.cfBleedRound = M.round; O.cfBleed = 0; O.cfBleedT = 999;
}
const cfTier = F => Math.min(3, Math.floor((F.cfBlood || 0) / CF_TIER + 1e-6));

function cfOnTick(M, F, O) {
  cfInit(M, F); cfInitFoe(M, O);
  if (O.cfBleed > 0) {
    O.cfBleedT++;
    if (O.cfBleedT > CF_BLEED_HOLD) O.cfBleed = Math.max(0, O.cfBleed - CF_BLEED_DECAY);
  }
  if (F.cfBlood > 0 && !M.cine) F.cfBlood = Math.max(0, F.cfBlood - CF_BLOOD_DECAY);
}

// soma sangria (corte) e colhe (reap): chamadas pelo contato e pelas cinemáticas
function cfAddBleed(M, A, D, n) {
  cfInitFoe(M, D);
  D.cfBleed = Math.min(100, D.cfBleed + n); D.cfBleedT = 0;
}
function cfFill(M, A, n) {
  cfInit(M, A);
  A.cfBlood = clamp(A.cfBlood + n, 0, 100);
}
function cfHarvest(M, A, D, k, p) {
  cfInit(M, A); cfInitFoe(M, D);
  const n = D.cfBleed * k;
  if (n < 0.5) return 0;
  const heal = Math.round(n * CF_REAP_HEAL);
  if (A.hp > 0) A.hp = Math.min(A.hpMax, A.hp + heal);
  cfFill(M, A, n * CF_REAP_FILL);
  D.cfBleed = Math.max(0, D.cfBleed - n);
  emit(M, 'cfHarvest', A, { target: D.slot, n: Math.round(n), heal, px: p ? p[0] : D.x, py: p ? p[1] : D.y - 100 });
  return n;
}

// o golpe sai com o Cálice: lâmina mais forte, ferida mais funda, roubo de vida; a colheita leva a sangria como dano extra
function cfModHit(M, A, D, h, p, P) {
  cfInit(M, A); cfInitFoe(M, D);
  const tier = cfTier(A);
  let out = h;
  if (h.cut && tier) {
    out = Object.assign({}, h, { dmg: Math.round(h.dmg * (1 + 0.05 * tier)), cut: h.cut * (1 + 0.2 * tier), ls: (h.ls || 0) + 0.05 * tier });
  }
  if (h.reap && D.cfBleed >= 0.5) {
    out = Object.assign({}, out, { dmg: out.dmg + Math.round(D.cfBleed * h.reap * CF_REAP_DMG), cfReapK: h.reap });
  }
  void P;
  return out;
}
function cfOnContact(M, A, D, r, h, p) {
  if (r === 'hit') {
    if (h.cfReapK) cfHarvest(M, A, D, h.cfReapK, p);
    if (h.cut) { cfAddBleed(M, A, D, h.cut * CF_CUT_K); emit(M, 'cfCut', A, { target: D.slot, n: Math.round(D.cfBleed), px: p[0], py: p[1] }); }
    if (h.cfFill) cfFill(M, A, h.cfFill);
  } else if (r === 'block' && h.cut) {
    cfAddBleed(M, A, D, h.cut * CF_CUT_K / 3);
    if (A.cfBlood > 0) { A.cfBlood = Math.max(0, A.cfBlood - CF_SPILL_BLOCK); emit(M, 'cfSpill', A, { px: p[0], py: p[1] }); }
  }
}
// apanhar derrama o Cálice
function cfOnDefend(M, D, A, r, h) {
  if (r !== 'hit' || !D.cfBlood) return;
  D.cfBlood = Math.max(0, D.cfBlood - 2 - (h.dmg || 0) * 0.04);
}
// a lâmina de sangue alcança mais: a caixa do corte se estende para a frente
function cfHitPortal(M, A, D, h, box) {
  if (!h.cut) return null;
  const tier = cfTier(A);
  if (!tier) return null;
  const ext = CF_REACH * tier;
  return [{ box: [box[0] - (A.face > 0 ? 0 : ext), box[1], box[2] + ext, box[3]] }];
}
Object.assign(CHAR_DEFS.reaper, { onTick: cfOnTick, modHit: cfModHit, onContact: cfOnContact, onDefend: cfOnDefend, hitPortal: cfHitPortal });

// ---------- a pegada: o oponente preso na lâmina (combos fluidos e especiais) ----------
function cfJointAt(F, f, joint) {
  const C = charOf(F), S = sampleSkel(C, C.anims['mv.' + F.mv], f);
  return jointAt(S, joint);
}
// entre f0 e f1 o oponente fica preso no gancho da lâmina (ponto `joint` da pose), desde que o acerto `mask` tenha entrado.
// `ground`: preso de pé (arrastado de joelhos); senão, pendurado no ar
function cfGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & (o.mask || 1)) || !CF_HELD_ST.has(O.st) || O.hp <= 0) return false;
  const p = cfJointAt(F, f, o.joint || 'blade');
  if (!p) return false;
  const lim = cfLim(), k = o.k || 0.5;
  const tx = clamp(F.x + F.face * (p[0] + (o.dx || 0)), -lim, lim);
  if (o.ground && O.y >= -2 && O.st === 'hitstun') {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    const anim = o.anim || 'cfDragged';
    if (O.anim !== anim) playAnim(O, anim);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = Math.min(-2, F.y + p[1] + (o.dy !== undefined ? o.dy : 90));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'cfHung';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.reaper.poses, cfPoses({
  // gume curto: a mão sobe o cabo (pega curta), puxa a lâmina para trás do ombro e corta em diagonal na altura do peito
  cfL1W: { hip: [-14, -74], ln: 4, hd: 12, hF: [-4, -24], hB: [-24, 20], fF: [34, 0], fB: [-42, 0], sa: -156, sg: 124 },
  cfL1: { hip: [12, -72], ln: 24, hd: 4, hF: [52, -4], hB: [-28, 24], fF: [54, 0], fB: [-40, 0], sa: 14, sg: 124 },
  cfL1End: { hip: [14, -70], ln: 28, hd: 8, hF: [38, 22], hB: [-30, 26], fF: [54, 0], fB: [-40, 0], sa: 64, sg: 124 },
  // volta do cabo: torce a foice nas mãos e sobe de volta, a ponta da lâmina na frente
  cfL2W: { hip: [-4, -64], ln: 30, hd: 10, hF: [32, 30], hB: [-18, 32], fF: [44, 0], fB: [-44, 0], sa: 84, sg: 112, aux: 1 },
  cfL2: { hip: [14, -80], ln: -2, hd: -8, hF: [50, -18], hB: [-30, 18], fF: [50, 0], fB: [-40, 0], sa: -34, sg: 112, aux: 1 },
  cfL2End: { hip: [10, -82], ln: -8, hd: -10, hF: [40, -40], hB: [-30, 14], fF: [48, 0], fB: [-40, 0], sa: -80, sg: 112, aux: 1 },
  // gancho da nuca: a foice passa por cima, crava atrás do pescoço e puxa
  cfL3W: { hip: [-16, -80], ln: -14, hd: 6, hF: [10, -50], hB: [-30, 4], fF: [36, 0], fB: [-46, 0], sa: -130, sg: 58 },
  cfL3: { hip: [8, -74], ln: 16, hd: 2, hF: [56, -26], hB: [-24, 20], fF: [48, 0], fB: [-42, 0], sa: -14, sg: 58 },
  cfL3Pull: { hip: [-14, -72], ln: -10, hd: 10, hF: [18, 6], hB: [-30, 14], fF: [40, 0], fB: [-46, 0], sa: 8, sg: 58 },
  // Ceifada: arqueia para trás com a foice no alto e crava a lâmina no chão
  cfHW: { hip: [-18, -86], ln: -26, hd: -12, hF: [-6, -62], hB: [-30, -10], fF: [38, 0], fB: [-48, 0], sa: -152, sg: 96, sbw: 1, sb: 26 },
  cfHHit: { hip: [18, -56], ln: 40, hd: 8, hF: [48, 34], hB: [8, 34], fF: [62, 0], fB: [-46, 0], sa: 52, sg: 96, sbw: 1, sb: 26 },
  cfHEnd: { hip: [14, -60], ln: 36, hd: 14, hF: [42, 38], hB: [4, 36], fF: [60, 0], fB: [-46, 0], sa: 66, sg: 96, sbw: 1, sb: 26 },
  // Meia-Lua: a foice dá a volta inteira por trás e por cima e cai na frente, com um passo largo
  cfHFW: { hip: [-18, -64], ln: 26, hd: 6, hF: [-34, 26], hB: [-46, 12], fF: [36, 0], fB: [-52, 0], sa: 162, sg: 70 },
  cfHF1: { hip: [10, -82], ln: -8, hd: -10, hF: [30, -50], hB: [-26, 10], fF: [50, 0], fB: [-44, 0], sa: 296, sg: 70 },
  cfHF2: { hip: [24, -66], ln: 30, hd: 4, hF: [56, -2], hB: [-22, 24], fF: [70, 0], fB: [-44, 0], sa: 370, sg: 70 },
  cfHFEnd: { hip: [22, -62], ln: 34, hd: 10, hF: [40, 30], hB: [-26, 28], fF: [70, 0], fB: [-46, 0], sa: 420, sg: 70 },
  // Lua Nascente: afunda, torce a lâmina e sobe com tudo, levando o oponente na ponta
  cfHUW: { hip: [-6, -50], ln: 34, hd: 12, hF: [30, 34], hB: [-22, 30], fF: [42, 0], fB: [-46, 0], sa: 66, sg: 100, aux: 1 },
  cfHUMid: { hip: [8, -76], ln: 8, hd: -4, hF: [52, -6], hB: [-26, 22], fF: [48, 0], fB: [-42, 0], sa: -24, sg: 100, aux: 1 },
  cfHU: { hip: [6, -88], ln: -10, hd: -14, hF: [36, -44], hB: [-28, 14], fF: [40, -6], fB: [-36, 0], sa: -84, sg: 100, aux: 1 },
  // Bota do Coveiro: a foice vai para trás no braço e a bota sola entra reta
  cfKCh: { hip: [-8, -86], ln: -10, hd: 6, hF: [-26, -6], hB: [-34, 18], fF: [30, -54], fB: [-12, 0], sa: -150, sg: 60 },
  cfK: { hip: [-12, -84], ln: -24, hd: 10, hF: [-30, -2], hB: [-40, 16], fF: [84, -66], fB: [-14, 0], sa: -160, sg: 60 },
  // Rasteira da Cova: o corpo cai, a mão de trás apoia no chão e a perna varre
  cfKDW: { hip: [-10, -50], ln: 30, hd: 10, hF: [-10, 26], hB: [-30, 40], fF: [30, 0], fB: [-40, 0], sa: -110, sg: 70 },
  cfKD: { hip: [-6, -30], ln: 40, hd: 14, hF: [-20, 30], hB: [-38, 46], fF: [92, -4], fB: [-36, 0], sa: -130, sg: 70 },
  // aéreos
  cfJW: { hip: [-6, -92], ln: -24, hd: 10, hF: [-14, -44], hB: [-42, -6], fF: [30, -54], fB: [-20, -14], sa: -150, sg: 100 },
  cfJL: { hip: [2, -88], ln: 18, hd: 4, hF: [54, 10], hB: [-30, 10], fF: [24, -36], fB: [-12, -16], sa: 34, sg: 100 },
  cfJKCh: { hip: [0, -88], ln: 16, hd: 6, hF: [20, -20], hB: [-30, 10], fF: [26, -50], fB: [-6, -40], sa: -120, sg: 70 },
  cfJK: { hip: [0, -88], ln: -18, hd: 4, hF: [10, -30], hB: [-40, 10], fF: [78, -24], fB: [-6, -40], sa: -140, sg: 70 },
  cfJHW: { hip: [-4, -94], ln: -30, hd: 12, hF: [-8, -60], hB: [-40, -20], fF: [24, -60], fB: [-24, -18], sa: -166, sg: 96, sbw: 1, sb: 30 },
  cfJH: { hip: [0, -88], ln: 42, hd: 18, hF: [44, 38], hB: [6, 30], fF: [-12, -40], fB: [-30, -30], sa: 88, sg: 96, sbw: 1, sb: 30 },
}));

MOVES.reaper = {
  L1: {
    name: 'Gume Curto', s: 5, a: 3, r: 12,
    anim: [[0, 'ready'], [3, { p: 'cfL1W', gh: 0.2 }, 'o'], [5, { p: 'cfL1', gh: 0.9 }, 'snap'], [8, { p: 'cfL1', gh: 0.5 }], [13, { p: 'cfL1End', gh: 0.1 }, 'o'], [20, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 200], [6, 0]],
    hits: [{ f: 5, n: 3, seg: CF_SCL, pad: 17, dmg: 34, stun: 18, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 10 }],
    ev: [[5, 'cfSwing']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Volta do Cabo', s: 6, a: 3, r: 13,
    anim: [[0, 'cfL1End'], [3, { p: 'cfL2W', gh: 0.2 }, 'o'], [6, { p: 'cfL2', gh: 0.9 }, 'snap'], [9, { p: 'cfL2', gh: 0.4 }], [15, { p: 'cfL2End', gh: 0.1 }, 'o'], [22, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: CF_TW, pad: 20, dmg: 30, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 8 }],
    ev: [[6, 'cfSwing']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // a lâmina passa por cima, crava na nuca e puxa o oponente de volta para perto
  L3: {
    name: 'Gancho da Nuca', s: 9, a: 4, r: 16,
    anim: [[0, 'cfL2'], [4, { p: 'cfL3W', gh: 0.2 }, 'o'], [9, { p: 'cfL3', gh: 0.9 }, 'snap'], [12, { p: 'cfL3Pull', gh: 0.6 }, 'o'], [18, 'cfL3Pull'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 260], [9, 60], [11, -160], [15, 0]],
    hits: [{ f: 9, n: 4, seg: CF_SCL, pad: 22, dmg: 44, stun: 26, bstun: 13, kb: [100, 0], pullTo: 74, stop: 6, h: 'high', fx: 'cfHook', sfx: 'cfHook', cut: 14, big: 1 }],
    ev: [[9, 'cfSwing'], [11, 'cfYank']],
    cancel: ['S', 'X'], cw: [9, 24],
  },
  // a Ceifada: segure o pesado para carregar; carregada ao máximo quebra a guarda e colhe metade da sangria; com o Cálice
  // no primeiro nível, solta o Crescente de Sangue (bebe um terço)
  H: {
    name: 'Ceifada', s: 14, a: 4, r: 21,
    anim: [[0, 'ready'], [8, { p: 'cfHW', gh: 0.2 }, 'o'], [11, { p: 'cfHW', hip: [-20, -88], gh: 0.3 }], [14, { p: 'cfHHit', gh: 1 }, 'snap'], [18, { p: 'cfHHit', gh: 0.6 }], [27, { p: 'cfHEnd', gh: 0.15 }], [39, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [12, 0], [14, 240], [17, 0]],
    charge: { at: 11, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: CF_SCL, pad: 20, dmg: 86, stun: 24, bstun: 17, kb: [360, 0], stop: 7, h: 'high', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, cut: 20,
      ch: { dmg: 112, gbreak: true, kb: [560, -480], stop: 11, g: 100, big: 2, fx: 'cfCutHuge', reap: 0.5 },
    }],
    ev: [[8, 'cfRaise'], [14, 'scytheChop']],
    script(M, F, O, f) {
      cfInit(M, F);
      if (f === 14 && F.chargeLv >= 2 && F.cfBlood >= CF_CRESCENT_COST && F.cfCresSeq !== F.aseq) {
        F.cfCresSeq = F.aseq; F.cfBlood -= CF_CRESCENT_COST;
        spawnProjectile(M, F, O, 'cfCrescent', {});
      }
    },
    cancel: ['S', 'X'], cw: [14, 27],
  },
  // a foice dá a volta inteira por trás e cai na frente com um passo largo: dois cortes
  HF: {
    name: 'Meia-Lua', s: 11, a: 6, r: 20,
    anim: [
      [0, 'ready'], [6, { p: 'cfHFW', gh: 0.2 }, 'o'], [11, { p: 'cfHF1', gh: 1 }, 'snap'], [14, { p: 'cfHF2', gh: 1 }, 'l'], [17, { p: 'cfHF2', sa: 386, gh: 0.6 }],
      [26, { p: 'cfHFEnd', gh: 0.1 }, 'o'], [37, { p: 'ready', sa: 259, gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [6, 0], [9, 640], [15, 280], [18, 0]],
    hits: [
      { f: 11, n: 3, seg: CF_SCL, pad: 18, dmg: 40, stun: 22, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 10 },
      { f: 14, n: 3, seg: CF_SCL, pad: 20, dmg: 48, stun: 24, bstun: 14, kb: [460, 0], stop: 7, h: 'mid', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, cut: 14 },
    ],
    ev: [[6, 'cfSpinStart'], [11, 'cfSwing']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  HU: {
    name: 'Lua Nascente', s: 9, a: 4, r: 23,
    anim: [[0, 'ready'], [5, { p: 'cfHUW', gh: 0.2 }, 'o'], [9, { p: 'cfHUMid', gh: 1 }, 'snap'], [12, { p: 'cfHU', gh: 0.8 }, 'o'], [15, { p: 'cfHU', gh: 0.3 }], [36, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [5, 160], [9, 0]],
    hits: [{ f: 9, n: 4, seg: CF_TW, pad: 22, dmg: 62, stun: 30, bstun: 14, kb: [80, -1180], stop: 7, h: 'mid', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, jp: 0, cut: 14 }],
    ev: [[9, 'cfRiseArc']],
    jc: true, cancel: ['S', 'X'], cw: [9, 25],
  },
  K: {
    name: 'Bota do Coveiro', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, { p: 'cfKCh', gh: 0.1 }, 'o'], [7, { p: 'cfK', gh: 0.7 }, 'snap'], [11, { p: 'cfK', gh: 0.3 }], [18, { p: 'cfKCh', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: CF_LEG_HIP, pad: 20, dmg: 50, stun: 18, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'cfKick', sfx: 'cfKick' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rasteira da Cova', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, { p: 'cfKDW', gh: 0.1 }, 'o'], [9, { p: 'cfKD', gh: 0.8 }, 'snap'], [14, { p: 'cfKD', gh: 0.3 }], [22, { p: 'cfKDW', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: CF_LEG, pad: 20, dmg: 48, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'cfKick', sfx: 'cfKick' }],
    ev: [[9, 'cfSweepDust']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Corte Aéreo', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, CF_AIR], [3, { p: 'cfJW', gh: 0.2 }, 'o'], [6, { p: 'cfJL', gh: 0.9 }, 'snap'], [10, { p: 'cfJL', gh: 0.4 }], [22, { p: CF_AIR, gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: CF_SC, pad: 18, dmg: 40, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'cfCut', sfx: 'cfSlash', cut: 10 }],
    ev: [[6, 'cfSwing']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [6, 17],
  },
  JK: {
    name: 'Bota Aérea', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, CF_AIR], [4, 'cfJKCh', 'o'], [6, { p: 'cfJK', gh: 0.5 }, 'snap'], [12, 'cfJK'], [24, CF_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: CF_LEG, pad: 20, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'cfKick', sfx: 'cfKick' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Foice Cadente', s: 10, a: 6, r: 16, air: true, landLag: 10,
    anim: [[0, CF_AIR], [6, { p: 'cfJHW', rot: -24, gh: 0.3 }, 'o'], [10, { p: 'cfJH', rot: 0, gh: 1 }, 'snap'], [16, { p: 'cfJH', gh: 0.5 }], [32, { p: CF_AIR, gh: 0 }, 'sine']],
    hits: [{ f: 10, n: 6, seg: CF_SC, pad: 20, dmg: 72, stun: 22, kb: [220, -200], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, cut: 18 }],
    ev: [[6, 'cfRaise'], [10, 'cfSwing']],
    cancel: ['JS', 'JSD'], cw: [10, 21],
  },
};

// cutucar de meia distância: a foice alcança longe (a corrente mais ainda); perto, cortes que abrem sangria e fecham colhendo
AI_DATA.reaper = {
  plan: 'rush', range: 190, keep: 230, poke: ['L1', 'K', 'KD', 'HF', 'SN'], far: ['SN'], mid: ['SN', 'HF', 'SF'], approach: ['SF', 'HF'],
  antiAir: ['HU', 'SU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SD'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3', 'SD']],
};
