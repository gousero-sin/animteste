// Perseguida — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido é uma DANÇA:
// a feiticeira segura o rival no perfume (ele não desliza) enquanto gira em volta dele; o fim de cada combo põe UMA
// pétala no ombro do rival, no primeiro acerto confirmado (onHit, só depois do doHit; guarda, armadura, aparo e
// absorção não chegam lá).
// Leve: parado Pulso de Vidro (três palmas, a última de âmbar); → Corredor de Seda (desenrola o tecido, passa por dentro e a ombrada · parede);
// ↓ Flores no Piso (mão na cintura, joelho dobrado e a chicotada baixa do véu · quique); ↑ Aroma Alto (queixo, cotovelo e o leque · lança);
// ← Despedida (cede, recolhe o braço, salta por cima e sopra a flor de perto do outro lado).
// Chute: parado Três Valsas (três chutes no compasso); → Passarela (passos de desfile e o chute longo · parede);
// ↓ Renda no Chão (toca os dois tornozelos e a tesoura rente ao piso · derruba); ↑ Pétala Aberta (o chute em leque que
// abre · lança); ← Último Rastro (retira o pé, roda baixa por trás do rival e o coice entre os véus).
'use strict';

const psgSt = new Set(['hitstun', 'juggle']);
// o primeiro acerto do golpe entrou e o rival ainda está atordoado
const psgCanHold = (F, O) => (F.hitMask & 1) && psgSt.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// move a raiz da feiticeira até (tx, ty) neste quadro (a conta do integrate: a gravidade entra antes do passo)
function psgGoTo(F, tx, ty) {
  const lim = psgLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do ar (a base do lerp é a posição do fim do quadro anterior: igual nos dois slots)
function psgHoldAt(O, x, y, k, anim) {
  const Q = psgFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -psgLim(), psgLim()), k); O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  // parado no ar no fim do quadro nos dois slots: se o rival ainda vai dar o passo dele (slot 1), a velocidade já
  // desconta a gravidade que o integrate soma; se ele já deu (slot 0), fica parado
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// segura o rival de pé onde está (atordoado, sem deslizar)
function psgPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !psgCanHold(F, O)) return false;
  const Q = psgFoe(O);
  if (Q.y < -2) { psgHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// leva o rival junto, a `gap` à frente dela
function psgCarry(F, O, gap, k) {
  O.x = lerp(psgFoe(O).x, clamp(F.x + F.face * gap, -psgLim(), psgLim()), k);
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}
// gira por cima do rival num arco (troca de par): de f0 a f1, até `gap` do outro lado; na chegada vira para ele
function psgVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.psgVf !== f - 1) {
    F.psgVx0 = F.x;
    const Q = psgFoe(O), side = psgSide(Q.x - F.x, F.face), lim = psgLim();
    let tx = Q.x + side * gap, ox = Q.x;
    // sem espaço atrás do rival (parede): ela pousa rente à parede e traz o rival para dentro, e os dois trocam de lado
    if (Math.abs(tx) > lim) { tx = side * lim; ox = tx - side * gap; }
    F.psgVtx = tx; F.psgVo0 = Q.x; F.psgVox = ox;
    emit(M, 'mvfx', F, { name: 'psgVaultFx', o: { x0: F.x, x1: F.psgVtx }, mv: F.mv });
  }
  F.psgVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1), e = Ease.sine(u);
  psgGoTo(F, lerp(F.psgVx0, F.psgVtx, e), -peak * 4 * u * (1 - u));
  if (F.psgVox !== F.psgVo0 && psgCanHold(F, O)) { O.x = lerp(F.psgVo0, F.psgVox, e); O.vx = 0; O.noPush = 1; }
  if (f === f1) F.face = psgSide(psgFoe(O).x - F.x, -F.face);
}
// a aproximação do primeiro acerto do combo (o rival ainda não foi tocado)
function psgOpen(F, O, f, gap) { if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, psgFoe(O), gap, 560); }

// caixas dos combos (relativas à raiz, para a frente)
const PSG_CBOX = [-10, -172, 142, 172];
const PSG_CBOX_FIN = [-10, -196, 164, 196];
const PSG_CBOX_LOW = [-10, -70, 150, 70];
// o gancho da pétala vai em todo acerto do combo: psgAddPetal só aceita a primeira confirmação da execução
const psgC = h => Object.assign({ onHit: psgComboOnHit }, h);

Object.assign(PSG_DEF.poses, psgPoses({
  // ---------- etapas 2 ----------
  psgStep2: { hip: [28, -72], ln: 22, hd: -10, hF: [-20, 14], hB: [62, -12], fF: [72, 0], fB: [-32, -6], glow: 0.3 },
  psgLow2: { hip: [16, -44], ln: 38, hd: -12, hF: [-12, 28], hB: [56, 38], fF: [62, 0], fB: [-44, 0] },
  psgUpper2: { hip: [10, -88], ln: -6, hd: -18, hF: [26, -14], hB: [62, -46], fF: [36, 0], fB: [-30, -6], glow: 0.5 },
  psgBack2: { hip: [10, -76], ln: 14, hd: -8, hF: [-14, 10], hB: [58, -18], fF: [48, 0], fB: [-36, -4] },
  psgKick2: { hip: [8, -86], ln: -16, hd: 2, hF: [24, -20], hB: [-34, 0], fF: [-14, 0], fB: [88, -58] },
  psgKickRun: { hip: [26, -86], ln: -10, hd: 0, hF: [26, -26], hB: [-36, -4], fF: [-10, 0], fB: [98, -46] },
  psgSweep2: { hip: [10, -40], ln: 32, hd: -10, hF: [30, 28], hB: [-28, 14], fF: [-26, 0], fB: [98, -8], aux: 0.4 },
  psgKnee2: { hip: [6, -92], ln: -8, hd: -12, hF: [28, -30], hB: [-30, -10], fF: [44, -70], fB: [-18, 0] },
  psgHeel2: { hip: [6, -86], ln: 36, hd: 14, hF: [18, 24], hB: [-8, 30], fF: [26, 0], fB: [-96, -66], turn: 1 },
  // ---------- combos ----------
  psgGlassA: { hip: [14, -78], ln: 16, hd: -6, hF: [62, -24], hB: [-14, 18], fF: [52, 0], fB: [-34, -2], glow: 0.5 },
  psgGlassB: { hip: [16, -76], ln: 18, hd: -8, hF: [10, 14], hB: [62, -12], fF: [54, 0], fB: [-34, -2], glow: 0.6 },
  psgGlassFin: { hip: [22, -74], ln: 24, hd: -10, hF: [64, -16], hB: [56, -4], fF: [62, 0], fB: [-34, -6], glow: 1, aux: 0.6 },
  psgWaltz: { hip: [0, -84], ln: 0, hd: -6, hF: [44, -40], hB: [-40, -30], fF: [20, -6], fB: [-20, 0], turn: 0.5, aux: 0.6 },
  psgAirTurn: { hip: [0, -94], ln: 20, hd: 6, hF: [36, -40], hB: [-26, -46], fF: [16, -46], fB: [-24, -30], aux: 0.8 },
  psgParade: { hip: [30, -82], ln: 4, hd: -4, hF: [40, -30], hB: [-36, -10], fF: [80, -6], fB: [-30, 0] },
  psgParadeKick: { hip: [24, -86], ln: -18, hd: 4, hF: [26, -34], hB: [-40, -10], fF: [110, -60], fB: [-30, 0], glow: 0.6 },
  psgStomp: { hip: [10, -84], ln: 16, hd: 8, hF: [34, -14], hB: [-30, -16], fF: [50, -2], fB: [-34, -24], glow: 0.6 },
  psgBloomKick: { hip: [0, -92], ln: -24, hd: -10, hF: [24, -40], hB: [-44, -12], fF: [40, -128], fB: [-20, 0], glow: 1, aux: 0.8 },
  // ---------- poses próprias dos finais (revisão de 15/12/2026) ----------
  // Corredor de Seda: o tecido desenrola das duas mãos, ela passa por dentro rente ao rival e fecha com a ombrada
  psgUnrollW: { hip: [-4, -80], ln: 4, hd: -4, hF: [18, -30], hB: [-6, -26], fF: [36, 0], fB: [-38, 0], aux: 0.4 },
  psgUnroll: { hip: [12, -78], ln: 14, hd: -6, hF: [66, -8], hB: [8, -20], fF: [52, 0], fB: [-36, -2], glow: 0.3, aux: 0.9 },
  psgInside: { hip: [34, -64], ln: 36, hd: -14, hF: [24, 20], hB: [-32, 12], fF: [72, 0], fB: [-28, -8], glow: 0.4, aux: 0.5 },
  psgShoulderW: { hip: [-8, -74], ln: -8, hd: 2, hF: [-8, 22], hB: [-34, 8], fF: [34, 0], fB: [-50, 0], aux: 0.3 },
  psgShoulder: { hip: [40, -70], ln: 42, hd: -16, hF: [6, 28], hB: [-26, 20], fF: [84, 0], fB: [-42, -4], glow: 0.9, aux: 0.7 },
  // Aroma Alto: o pulso sob o queixo, o cotovelo que sobe e os dois braços que abrem o tecido em leque acima da cabeça
  psgChin: { hip: [14, -86], ln: -2, hd: -14, hF: [56, -46], hB: [-18, 16], fF: [50, 0], fB: [-34, -2], glow: 0.5 },
  psgElbowW: { hip: [-2, -80], ln: 8, hd: -4, hF: [18, 6], hB: [-22, 16], fF: [36, 0], fB: [-38, 0] },
  psgElbow: { hip: [20, -86], ln: 4, hd: -12, hF: [8, -44], hB: [-22, 12], fF: [56, 0], fB: [-36, -2], glow: 0.4 },
  psgAromaFanW: { hip: [2, -64], ln: 18, hd: -4, hF: [18, 26], hB: [6, 30], fF: [38, 0], fB: [-38, 0], aux: 0.2 },
  psgAromaFan: { hip: [6, -98], ln: -10, hd: -20, hF: [42, -66], hB: [-34, -64], fF: [34, 0], fB: [-24, -10], glow: 1, aux: 1 },
  // Despedida: cede um passo, recolhe o braço (o cotovelo bate), salta por cima em grand jeté e sopra a flor de perto
  psgCedeW: { hip: [-10, -80], ln: -2, hd: -4, hF: [24, -20], hB: [-14, 18], fF: [24, 0], fB: [-52, 0] },
  psgCede: { hip: [-12, -78], ln: 8, hd: -6, hF: [64, -12], hB: [-22, 18], fF: [30, 0], fB: [-58, 0], glow: 0.3 },
  psgRecallW: { hip: [-4, -80], ln: 4, hd: -4, hF: [56, -14], hB: [-16, 16], fF: [36, 0], fB: [-40, 0] },
  psgRecall: { hip: [10, -80], ln: 14, hd: -8, hF: [6, -26], hB: [-18, 14], fF: [44, 0], fB: [-38, -2], glow: 0.4 },
  psgLeap: { hip: [0, -104], ln: 8, hd: -6, hF: [48, -62], hB: [-48, -54], fF: [56, -34], fB: [-60, -38], aux: 0.9 },
  psgBlowW: { hip: [4, -80], ln: 6, hd: -2, hF: [18, -40], hB: [-24, 12], fF: [40, 0], fB: [-40, 0], glow: 0.5 },
  psgBlow: { hip: [12, -80], ln: 16, hd: -4, hF: [30, -44], hB: [-28, 8], fF: [46, 0], fB: [-40, -2], glow: 1, aux: 0.5 },
  // Flores no Piso: a mão de trás vai à cintura e fica lá; a da frente bate baixo, o joelho dobra fundo e a palma sobe,
  // e por fim ela abaixa o corpo e chicoteia o véu rente ao chão
  psgWaistW: { hip: [-4, -82], ln: 2, hd: -4, hF: [24, -10], hB: [-20, 40], fF: [34, 0], fB: [-38, 0] },
  psgWaist: { hip: [12, -78], ln: 12, hd: -8, hF: [66, 30], hB: [-12, 52], fF: [52, 0], fB: [-36, 0], glow: 0.4 },
  psgKneeW: { hip: [2, -64], ln: 8, hd: -4, hF: [26, 14], hB: [-10, 50], fF: [44, 0], fB: [-40, 0] },
  psgKnee: { hip: [18, -54], ln: 16, hd: -12, hF: [50, -40], hB: [-10, 50], fF: [64, 0], fB: [-48, -2], glow: 0.6, aux: 0.4 },
  psgLowWhipW: { hip: [-8, -58], ln: -14, hd: 0, hF: [-36, -30], hB: [-10, 48], fF: [42, 0], fB: [-52, 0], aux: 0.6 },
  psgLowWhip: { hip: [16, -46], ln: 34, hd: -6, hF: [86, 34], hB: [-14, 46], fF: [74, 0], fB: [-52, -4], glow: 1, aux: 1 },
  // Três Valsas: ponta de pé, joelho e a meia-volta que entra de calcanhar
  psgWaltzKnee: { hip: [8, -90], ln: -10, hd: -10, hF: [30, -34], hB: [-36, -18], fF: [54, -72], fB: [-18, 0], glow: 0.5 },
  psgHeelSpinW: { hip: [0, -86], ln: 10, hd: 4, hF: [36, -30], hB: [-30, -24], fF: [14, 0], fB: [-40, -30], turn: 0.7, aux: 0.6 },
  psgHeelSpin: { hip: [6, -88], ln: 30, hd: 12, hF: [22, -8], hB: [-18, 22], fF: [26, 0], fB: [-112, -66], turn: 1, glow: 1, aux: 0.8 },
  // Renda no Chão: as pontas tocam um tornozelo e o outro; ela desce ao piso e fecha a tesoura de pernas
  psgAnkleA: { hip: [8, -66], ln: 10, hd: -8, hF: [30, -8], hB: [-28, 4], fF: [90, -4], fB: [-30, 0] },
  psgAnkleB: { hip: [12, -62], ln: 14, hd: -8, hF: [26, -4], hB: [-30, 8], fF: [-22, 0], fB: [92, -6] },
  psgScissorW: { hip: [-4, -30], ln: -30, hd: 6, hF: [-40, 44], hB: [-56, 40], fF: [100, -46], fB: [46, -6], aux: 0.5 },
  psgScissor: { hip: [6, -26], ln: -34, hd: 8, hF: [-44, 46], hB: [-60, 42], fF: [98, -12], fB: [100, -30], glow: 1, aux: 0.8 },
  // Último Rastro: retira o pé, roda baixa no apoio por trás do rival e o coice entre os dois véus abertos
  psgFlick: { hip: [-4, -86], ln: -8, hd: -2, hF: [28, -26], hB: [-34, -6], fF: [70, -30], fB: [-30, 0] },
  psgWithdraw: { hip: [-10, -82], ln: 8, hd: -4, hF: [30, -16], hB: [-30, 2], fF: [10, -40], fB: [-34, 0] },
  psgPivot: { hip: [0, -66], ln: 24, hd: -4, hF: [40, -24], hB: [-44, -18], fF: [6, 0], fB: [-84, -14], aux: 0.8 },
  psgPivotEnd: { hip: [0, -72], ln: 16, hd: -4, hF: [30, -10], hB: [-36, 0], fF: [20, 0], fB: [-44, 0], aux: 0.5 },
  psgHeelTap: { hip: [6, -84], ln: -10, hd: 0, hF: [24, -24], hB: [-34, -4], fF: [72, -26], fB: [-28, 0], glow: 0.5 },
  psgVeilBuckW: { hip: [-4, -78], ln: 18, hd: 6, hF: [14, 20], hB: [-4, 24], fF: [22, 0], fB: [-30, -30], turn: 1 },
  psgVeilBuck: { hip: [4, -80], ln: 42, hd: 16, hF: [30, 32], hB: [-20, 36], fF: [24, 0], fB: [-108, -44], turn: 1, glow: 1, aux: 1 },
}));

Object.assign(MOVES.perseguida, {
  // ================= leve parado =================
  LC: {
    name: 'Pulso de Vidro', s: 3, a: 34, r: 20, multi: true,
    anim: [
      [0, 'psgAmber'], [1, { p: 'psgPalmW', gh: 0.2 }, 'o'], [3, { p: 'psgGlassA', gh: 0.6 }, 'snap'], [8, { p: 'psgPalmW', gh: 0.2 }, 'o'], [14, { p: 'psgGlassB', gh: 0.7 }, 'snap'],
      [20, { p: 'psgFanW', gh: 0.2 }, 'o'], [28, { p: 'psgGlassFin', gh: 1 }, 'snap'], [36, 'psgGlassFin'], [46, 'psgFanEnd', 'o'], [57, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [26, 160], [30, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 30, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'psgSilk', sfx: 'psgSilkHit' }),
      psgC({ f: 14, n: 3, box: PSG_CBOX, dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }),
      psgC({ f: 28, n: 4, box: PSG_CBOX_FIN, dmg: 56, stun: 36, bstun: 16, kb: [700, -260], akb: [700, -300], stop: 10, h: 'mid', fx: 'psgAmberBurst', sfx: 'psgGlass', big: 2 }),
    ],
    noPush: [4, 28],
    ev: [[3, 'psgPalmFx'], [14, 'psgAmberFx'], [28, 'psgGlassFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 80);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 27) { psgPin(M, F, O, f, 4, 27, 'hitMid'); psgCarry(F, O, 84, 0.4); }
    },
    cancel: ['X'], cw: [33, 50],
  },

  // ================= leve → =================
  LF2: {
    name: 'Segundo Leque', s: 6, a: 3, r: 14,
    anim: [[0, 'psgFanStep'], [3, { p: 'psgFanStepW', gh: 0.2 }, 'o'], [6, { p: 'psgStep2', gh: 0.5 }, 'snap'], [9, 'psgStep2'], [15, 'psgPalmEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [7, 80], [9, 0]],
    hits: [{ f: 6, n: 3, seg: PSG_ARM_B, pad: 24, dmg: 30, stun: 20, bstun: 11, kb: [220, 0], stop: 5, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }],
    ev: [[2, 'psgStepFx'], [6, 'psgAmberFx']],
  },
  LCF: {
    name: 'Corredor de Seda', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'psgStep2'], [1, { p: 'psgUnrollW', gh: 0.2 }, 'o'], [3, { p: 'psgUnroll', gh: 0.6 }, 'snap'], [9, { p: 'psgUnrollW', gh: 0.2 }, 'o'], [15, { p: 'psgInside', gh: 0.7 }, 'snap'],
      [22, { p: 'psgShoulderW', gh: 0.3 }, 'o'], [30, { p: 'psgShoulder', gh: 1 }, 'snap'], [38, 'psgShoulder'], [48, 'psgSatinEnd', 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [6, 300], [26, 300], [30, 120], [34, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 26, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'psgSilk', sfx: 'psgSilkHit' }),
      psgC({ f: 15, n: 3, box: PSG_CBOX, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }),
      psgC({ f: 30, n: 4, box: PSG_CBOX_FIN, dmg: 64, stun: 36, bstun: 16, kb: [940, -280], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'psgSatinHit', sfx: 'psgSatin', big: 2 }),
    ],
    noPush: [4, 30],
    ev: [[3, 'psgUnrollFx'], [9, 'psgStepFx'], [15, 'psgAmberFx'], [22, 'psgRushFx'], [30, 'psgShoulderFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 80);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { psgPin(M, F, O, f, 4, 29, 'hitMid'); psgCarry(F, O, 86, 0.5); }
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Raiz de Jasmim', s: 6, a: 3, r: 14,
    anim: [[0, 'psgLowPalm'], [3, 'psgLowPalmW', 'o'], [6, { p: 'psgLow2', gh: 0.4 }, 'snap'], [9, 'psgLow2'], [15, 'psgLowPalmW', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PSG_ARM_B, pad: 22, dmg: 28, stun: 20, bstun: 10, kb: [200, 0], stop: 5, h: 'low', fx: 'psgSilk', sfx: 'psgSilkHit' }],
    ev: [[2, 'psgStepFx'], [6, 'psgPalmFx']],
  },
  LCD: {
    name: 'Flores no Piso', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'psgLow2'], [1, { p: 'psgWaistW', gh: 0.2 }, 'o'], [3, { p: 'psgWaist', gh: 0.6 }, 'snap'], [9, { p: 'psgKneeW', gh: 0.3 }, 'o'], [15, { p: 'psgKnee', gh: 0.9 }, 'snap'],
      [22, { p: 'psgLowWhipW', gh: 0.3 }, 'o'], [30, { p: 'psgLowWhip', gh: 1 }, 'snap'], [38, 'psgLowWhip'],
      [48, 'psgKneeW', 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX_LOW, dmg: 28, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'psgSilk', sfx: 'psgSilkHit' }),
      psgC({ f: 15, n: 3, box: PSG_CBOX, dmg: 30, stun: 30, bstun: 10, kb: [0, -400], akb: [0, -400], stop: 5, h: 'mid', fx: 'psgScentUp', sfx: 'psgFountain' }),
      psgC({ f: 30, n: 4, box: [-20, -260, 170, 260], dmg: 60, stun: 34, bstun: 16, kb: [100, -300], akb: [100, 960], gb: true, stop: 10, h: 'high', fx: 'psgScentDown', sfx: 'psgVeilCrack', big: 2 }),
    ],
    noPush: [4, 30],
    ev: [[3, 'psgPalmFx'], [15, 'psgFountFx'], [22, 'psgScentFx'], [30, 'psgLowWhipFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 78);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 14) psgPin(M, F, O, f, 4, 14, 'hitLow');
      // a fonte ergue o rival e o perfume o segura no alto até o véu cravar
      if (f >= 16 && f <= 29) psgHoldAt(O, F.x + F.face * 88, lerp(-60, -120, Math.min(1, (f - 16) / 6)), 0.5, 'airHit');
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Haste Erguida', s: 6, a: 4, r: 14,
    anim: [[0, 'psgRaise'], [3, 'psgRaiseW', 'o'], [6, { p: 'psgUpper2', gh: 0.5 }, 'snap'], [10, 'psgUpper2'], [16, 'psgPalmEnd', 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PSG_ARM_B, pad: 30, dmg: 30, stun: 20, bstun: 11, kb: [180, 0], akb: [150, -460], stop: 5, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }],
    ev: [[6, 'psgAmberFx']],
  },
  LCU: {
    name: 'Aroma Alto', s: 3, a: 36, r: 24, multi: true,
    anim: [
      [0, 'psgUpper2'], [1, { p: 'psgPalmW', gh: 0.2 }, 'o'], [3, { p: 'psgChin', gh: 0.6 }, 'snap'], [9, { p: 'psgElbowW', gh: 0.2 }, 'o'], [15, { p: 'psgElbow', gh: 0.7 }, 'snap'],
      [22, { p: 'psgAromaFanW', gh: 0.3 }, 'o'], [30, { p: 'psgAromaFan', gh: 1 }, 'snap'], [38, 'psgAromaFan'], [50, { p: 'psgFall', gh: 0 }, 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [6, 0], [26, 200], [31, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 28, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'psgSilk', sfx: 'psgSilkHit' }),
      psgC({ f: 15, n: 3, box: PSG_CBOX, dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }),
      psgC({ f: 30, n: 4, box: [-10, -230, 150, 230], dmg: 62, stun: 40, bstun: 16, kb: [80, -1120], akb: [80, -1080], stop: 10, h: 'mid', fx: 'psgScentUp', sfx: 'psgFountain', big: 2, jp: 0 }),
    ],
    noPush: [4, 30],
    ev: [[3, 'psgPalmFx'], [15, 'psgAmberFx'], [22, 'psgScentFx'], [30, 'psgAromaFanFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 80);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { psgPin(M, F, O, f, 4, 29, 'hitMid'); psgCarry(F, O, 82, 0.4); }
    },
    jc: true, cancel: ['X'], cw: [33, 54],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Volta de Seda', s: 6, a: 3, r: 14,
    anim: [[0, 'psgRecoil'], [3, { p: 'psgRecoilW', gh: 0.2 }, 'o'], [6, { p: 'psgBack2', gh: 0.5 }, 'snap'], [9, 'psgBack2'], [15, 'psgPalmEnd', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PSG_ARM_B, pad: 24, dmg: 30, stun: 20, bstun: 11, kb: [200, 0], stop: 5, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }],
    ev: [[2, 'psgStepFx'], [6, 'psgAmberFx']],
  },
  LCB: {
    name: 'Despedida', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, 'psgBack2'], [1, { p: 'psgCedeW', gh: 0.2 }, 'o'], [3, { p: 'psgCede', gh: 0.6 }, 'snap'], [8, { p: 'psgRecallW', gh: 0.2 }, 'o'], [12, { p: 'psgRecall', gh: 0.7 }, 'snap'],
      [15, { p: 'psgCrouch', gh: 0.2 }, 'o'], [18, { p: 'psgLeap', gh: 0.5, turn: 0.7 }, 'o'], [22, { p: 'psgLeap', turn: 1.4 }, 'sine'], [26, { p: 'psgLand', turn: 2 }, 'o'], [27, { p: 'psgLand', turn: 0 }, 'h'],
      [30, { p: 'psgBlowW', gh: 0.4 }, 'o'], [34, { p: 'psgBlow', gh: 1 }, 'snap'], [42, 'psgBlow'], [52, 'psgPalmEnd', 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 120], [5, 0], [30, 0], [31, 160], [34, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 28, stun: 34, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'psgSilk', sfx: 'psgSilkHit' }),
      psgC({ f: 12, n: 3, box: PSG_CBOX, dmg: 28, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'psgAmberHit', sfx: 'psgAmberHit' }),
      psgC({ f: 34, n: 4, box: [-60, -180, 150, 180], dmg: 60, stun: 36, bstun: 16, kb: [760, -280], akb: [760, -320], stop: 10, h: 'mid', fx: 'psgPetalBurst', sfx: 'psgGlass', big: 2 }),
    ],
    noPush: [4, 33],
    ev: [[3, 'psgPalmFx'], [12, 'psgAmberFx'], [15, 'psgSpinFx'], [30, 'psgLipsFx'], [34, 'psgBlowFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 80);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 33) psgPin(M, F, O, f, 4, 33, 'hitMid');
      psgVault(M, F, O, f, 16, 26, 82, 200);
    },
    cancel: ['X'], cw: [37, 56],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segunda Valsa', s: 7, a: 4, r: 14,
    anim: [[0, 'psgToe'], [3, { p: 'psgToeW', gh: 0.2 }, 'o'], [7, { p: 'psgKick2', gh: 0.5 }, 'snap'], [11, 'psgKick2'], [17, 'psgToeEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [8, 0]],
    hits: [{ f: 7, n: 4, seg: PSG_LEG_B, pad: 22, dmg: 40, stun: 21, bstun: 12, kb: [300, 0], stop: 6, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }],
    ev: [[7, 'psgKickFx']],
  },
  KC: {
    name: 'Três Valsas', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'psgKick2'], [1, { p: 'psgToeW', gh: 0.2 }, 'o'], [3, { p: 'psgToe', gh: 0.6 }, 'snap'], [9, { p: 'psgWaltz', gh: 0.3 }, 'o'], [15, { p: 'psgWaltzKnee', gh: 0.7 }, 'snap'],
      [21, { p: 'psgWaltz', gh: 0.3 }, 'o'], [26, { p: 'psgHeelSpinW', gh: 0.3 }, 'o'], [30, { p: 'psgHeelSpin', gh: 1 }, 'snap'], [38, 'psgHeelSpin'],
      [48, { p: 'psgToeEnd', turn: 1.6 }, 'o'], [60, { p: 'ready', turn: 2 }, 'sine'], [61, { p: 'ready', turn: 0 }, 'h'],
    ],
    vel: [[0, 0], [2, 240], [26, 200], [31, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 36, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 15, n: 3, box: PSG_CBOX, dmg: 40, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 30, n: 4, box: PSG_CBOX_FIN, dmg: 62, stun: 36, bstun: 16, kb: [720, -280], akb: [720, -320], stop: 10, h: 'mid', fx: 'psgSatinHit', sfx: 'psgSatin', big: 2 }),
    ],
    noPush: [4, 30],
    ev: [[3, 'psgKickFx'], [9, 'psgSpinFx'], [15, 'psgKickFx'], [26, 'psgSpinFx'], [30, 'psgHeelFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 82);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { psgPin(M, F, O, f, 4, 29, 'hitMid'); psgCarry(F, O, 88, 0.4); }
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= chute → =================
  KF2: {
    name: 'Passo Cruzado', s: 7, a: 4, r: 14,
    anim: [[0, 'psgLong'], [3, { p: 'psgLongW', gh: 0.2 }, 'o'], [7, { p: 'psgKickRun', gh: 0.5 }, 'snap'], [11, 'psgKickRun'], [17, 'psgToeEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [8, 80], [10, 0]],
    hits: [{ f: 7, n: 4, seg: PSG_LEG_B, pad: 22, dmg: 40, stun: 21, bstun: 12, kb: [320, 0], stop: 6, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }],
    ev: [[2, 'psgStepFx'], [7, 'psgKickFx']],
  },
  KCF: {
    name: 'Passarela', s: 3, a: 38, r: 22, multi: true,
    anim: [
      [0, 'psgKickRun'], [1, { p: 'psgLongW', gh: 0.2 }, 'o'], [3, { p: 'psgParade', gh: 0.5 }, 'snap'], [9, { p: 'psgLongW', gh: 0.2 }, 'o'], [15, { p: 'psgKickRun', gh: 0.7 }, 'snap'],
      [22, { p: 'psgLongW', gh: 0.3 }, 'o'], [32, { p: 'psgParadeKick', gh: 1 }, 'snap'], [40, 'psgParadeKick'], [50, 'psgToeEnd', 'o'], [63, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 260], [6, 320], [28, 320], [33, 140], [36, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 36, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 15, n: 3, box: PSG_CBOX, dmg: 38, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 32, n: 4, box: PSG_CBOX_FIN, dmg: 64, stun: 36, bstun: 16, kb: [960, -280], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'psgSatinHit', sfx: 'psgSatin', big: 2 }),
    ],
    noPush: [4, 32],
    ev: [[3, 'psgStepFx'], [9, 'psgStepFx'], [15, 'psgKickFx'], [22, 'psgRushFx'], [32, 'psgKickFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 82);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 31) { psgPin(M, F, O, f, 4, 31, 'hitMid'); psgCarry(F, O, 88, 0.5); }
    },
    cancel: ['X'], cw: [37, 56],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Tornozelo de Renda', s: 7, a: 4, r: 14,
    anim: [[0, 'psgSweep'], [3, 'psgSweepW', 'o'], [7, { p: 'psgSweep2', gh: 0.5 }, 'snap'], [11, 'psgSweep2'], [17, 'psgSweepW', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [8, 0]],
    hits: [{ f: 7, n: 4, seg: PSG_SHIN_B, pad: 22, dmg: 38, stun: 21, bstun: 12, kb: [220, 0], stop: 6, h: 'low', fx: 'psgKick', sfx: 'psgSweep' }],
    ev: [[2, 'psgStepFx'], [7, 'psgHemFx']],
  },
  KCD: {
    name: 'Renda no Chão', s: 3, a: 36, r: 22, multi: true,
    anim: [
      [0, 'psgSweep2'], [1, { p: 'psgSweepW', gh: 0.2 }, 'o'], [3, { p: 'psgAnkleA', gh: 0.6 }, 'snap'], [9, { p: 'psgSweepW', gh: 0.2 }, 'o'], [15, { p: 'psgAnkleB', gh: 0.7 }, 'snap'],
      [22, { p: 'psgScissorW', gh: 0.4 }, 'o'], [30, { p: 'psgScissor', gh: 1 }, 'snap'], [38, 'psgScissor'], [48, 'psgSweepW', 'o'], [61, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [26, 160], [31, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX_LOW, dmg: 34, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'low', fx: 'psgKick', sfx: 'psgSweep' }),
      psgC({ f: 15, n: 3, box: PSG_CBOX_LOW, dmg: 36, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'psgKick', sfx: 'psgSweep' }),
      psgC({ f: 30, n: 4, box: [-10, -90, 166, 90], dmg: 66, stun: 36, bstun: 16, kb: [260, 0], kd: true, stop: 10, h: 'low', fx: 'psgHemHit', sfx: 'psgSweep', big: 2 }),
    ],
    noPush: [4, 30],
    ev: [[3, 'psgHemFx'], [15, 'psgHemFx'], [22, 'psgScentFx'], [30, 'psgScissorFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 80);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { psgPin(M, F, O, f, 4, 29, 'hitLow'); psgCarry(F, O, 86, 0.4); }
    },
    cancel: ['X'], cw: [35, 54],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho em Leque', s: 7, a: 4, r: 15,
    anim: [[0, 'psgFanKick'], [3, 'psgFanKickW', 'o'], [7, { p: 'psgKnee2', gh: 0.5 }, 'snap'], [11, 'psgKnee2'], [18, 'psgFanKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [8, 0]],
    hits: [{ f: 7, n: 4, seg: [PSG_KNEE, PSG_SHIN_F], pad: 24, dmg: 40, stun: 21, bstun: 12, kb: [160, -300], akb: [140, -500], stop: 6, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }],
    ev: [[7, 'psgKickFx']],
  },
  KCU: {
    name: 'Pétala Aberta', s: 3, a: 38, r: 24, multi: true,
    anim: [
      [0, 'psgKnee2'], [1, { p: 'psgToeW', gh: 0.2 }, 'o'], [3, { p: 'psgToe', gh: 0.6 }, 'snap'], [9, { p: 'psgFanKickW', gh: 0.2 }, 'o'], [15, { p: 'psgKnee2', gh: 0.7 }, 'snap'],
      [22, { p: 'psgFanKickW', gh: 0.3 }, 'o'], [32, { p: 'psgBloomKick', gh: 1 }, 'snap'], [40, 'psgBloomKick'], [52, 'psgFanKickEnd', 'o'], [65, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 220], [6, 0], [28, 160], [33, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 38, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 15, n: 3, box: PSG_CBOX, dmg: 40, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 32, n: 4, box: [-10, -240, 150, 240], dmg: 62, stun: 40, bstun: 16, kb: [80, -1140], akb: [80, -1100], stop: 10, h: 'mid', fx: 'psgPetalBurst', sfx: 'psgRise', big: 2, jp: 0 }),
    ],
    noPush: [4, 32],
    ev: [[3, 'psgKickFx'], [15, 'psgKickFx'], [22, 'psgScentFx'], [32, 'psgFanKickFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 80);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 31) { psgPin(M, F, O, f, 4, 31, 'hitMid'); psgCarry(F, O, 84, 0.4); }
    },
    jc: true, cancel: ['X'], cw: [37, 58],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Meia-Volta', s: 7, a: 4, r: 15,
    anim: [[0, 'psgMule'], [3, { p: 'psgMuleW', gh: 0.2 }, 'o'], [7, { p: 'psgHeel2', gh: 0.5 }, 'snap'], [11, 'psgHeel2'], [18, { p: 'psgMuleW', turn: 1.6 }, 'o'], [25, { p: 'ready', turn: 2 }, 'sine'], [26, { p: 'ready', turn: 0 }, 'h']],
    vel: [[0, 0], [2, 260], [8, 0]],
    hits: [{ f: 7, n: 4, seg: PSG_LEG_B, pad: 24, dmg: 42, stun: 21, bstun: 12, kb: [320, 0], stop: 6, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }],
    ev: [[7, 'psgKickFx']],
  },
  KCB: {
    name: 'Último Rastro', s: 3, a: 40, r: 22, multi: true,
    anim: [
      [0, 'psgHeel2'], [1, { p: 'psgToeW', gh: 0.2 }, 'o'], [3, { p: 'psgFlick', gh: 0.6 }, 'snap'], [7, { p: 'psgWithdraw', gh: 0.2 }, 'o'],
      [10, { p: 'psgPivot', gh: 0.4, turn: 0.5 }, 'o'], [15, { p: 'psgPivot', turn: 1.2 }, 'sine'], [20, { p: 'psgPivotEnd', turn: 2 }, 'o'], [21, { p: 'psgPivotEnd', turn: 0 }, 'h'],
      [25, { p: 'psgHeelTap', gh: 0.7 }, 'snap'], [29, { p: 'psgVeilBuckW', gh: 0.3 }, 'o'], [34, { p: 'psgVeilBuck', gh: 1 }, 'snap'], [42, 'psgVeilBuck'],
      [52, { p: 'psgMuleW', turn: 1.6 }, 'o'], [64, { p: 'ready', turn: 2 }, 'sine'], [65, { p: 'ready', turn: 0 }, 'h'],
    ],
    vel: [[0, 0], [2, 220], [5, 0], [31, 0], [33, 260], [36, 0]],
    hits: [
      psgC({ f: 3, n: 3, box: PSG_CBOX, dmg: 36, stun: 34, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 25, n: 3, box: [-60, -180, 190, 180], dmg: 38, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'psgKick', sfx: 'psgKick' }),
      psgC({ f: 34, n: 4, box: PSG_CBOX_FIN, dmg: 64, stun: 36, bstun: 16, kb: [780, -280], akb: [780, -320], stop: 10, h: 'mid', fx: 'psgSatinHit', sfx: 'psgSatin', big: 2 }),
    ],
    noPush: [4, 33],
    ev: [[3, 'psgKickFx'], [9, 'psgPivotFx'], [25, 'psgKickFx'], [34, 'psgBuckFx']],
    script(M, F, O, f) {
      psgOpen(F, O, f, 82);
      if (!psgCanHold(F, O)) return;
      if (f >= 4 && f <= 33) psgPin(M, F, O, f, 4, 33, 'hitMid');
      psgVault(M, F, O, f, 9, 20, 84, 36);
    },
    cancel: ['X'], cw: [39, 58],
  },
});
