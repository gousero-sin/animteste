// Punhos de Lava — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Nos combos fluidos só o
// ÚLTIMO acerto tem braço (os dois, a soma das camadas, teto 4): é o único que quebra; os outros não quebram nem grudam.
// Leve: → Britadeira (cinco toques de pistão andando, uma placa fecha à vista no braço de trás a cada um, e o direto de
// trás); ↓ Rachadura (a fenda de luz corre por baixo dele, o pé afunda e o punho sai do chão puxando um fio de lava);
// ↑ Supino de Laje (apara o rival que cai nos antebraços deitados, duas flexões e a cabeçada de baixo); ← Volta do
// Touro (o revés, a mão em brasa fecha no pulso, meia-volta e o martelo nas costas).
// Chute: parado Dohyō (dois pisões desenham o círculo, joelho e as duas palmas o põem para fora); → Trator (o rival
// dobrado no ombro, 180 de corrida abrindo um sulco aceso, larga e pisa); ↓ Cratera (rasteira, pisão no caído e o
// salto de dois pés: borda de cratera e jorro); ↑ Bomba Vulcânica (encolhido em bola, as costas no rival no ar, cai
// primeiro e recebe a queda com o cotovelo); ← Bate-Estaca (abraça a cintura por trás e o suplex).
'use strict';

// empurra o rival junto (ele recua no mesmo compasso dos passos), sem passar da parede
function brsShoveO(F, O, dx) {
  O.x = clamp(brsOAnt(O).x + F.face * dx, -brsLim(), brsLim());
  O.vx = 0;
}

Object.assign(BRS_DEF.poses, brsPoses({
  // ---------- etapas 2 ----------
  brsCruzado: { hip: [16, -64], ln: 30, hd: 8, hF: [20, 30], hB: [60, 0], fF: [64, 0], fB: [-44, 0], glow: 0.6 },
  brsRasteiroT: { hip: [10, -44], ln: 52, hd: 10, hF: [4, 40], hB: [40, 50], fF: [60, 0], fB: [-48, 0], glow: 0.5 },
  brsArGanchoT: { hip: [0, -92], ln: -8, hd: -20, hF: [26, 20], hB: [34, -50], fF: [20, -36], fB: [-12, -18], glow: 0.8 },
  brsMarteloCostas: { hip: [4, -68], ln: 20, hd: 10, hF: [30, 24], hB: [40, -40], fF: [50, 0], fB: [-54, 0], glow: 0.5 },
  brsMarteloDesce: { hip: [10, -60], ln: 40, hd: 14, hF: [30, 30], hB: [52, 28], fF: [56, 0], fB: [-50, 0], glow: 0.8 },
  brsJoelhoT: { hip: [10, -86], ln: -6, hd: 8, hF: [46, 10], hB: [36, 18], fF: [-6, 0], fB: [40, -58] },
  brsPisaoAfunda: { hip: [6, -78], ln: -10, hd: 10, hF: [40, 10], hB: [-18, 20], fF: [70, -30], fB: [-16, 0], glow: 0.2 },
  brsCascalho: { hip: [0, -40], ln: 34, hd: -8, hF: [30, 40], hB: [-30, 16], fF: [92, -4], fB: [-30, 0] },
  brsArJoelhoS: { hip: [0, -92], ln: -14, hd: -14, hF: [36, -16], hB: [20, -6], fF: [36, -64], fB: [-8, -20] },
  brsPatada2: { hip: [6, -82], ln: 40, hd: 14, hF: [20, 30], hB: [-4, 34], fF: [26, 0], fB: [-96, -76], glow: 0.2 },
  // ---------- combos ----------
  // britadeira: o pistão da frente; o de trás armado lá atrás (as placas fecham nele à vista)
  brsPistao: { hip: [10, -64], ln: 22, hd: 10, hF: [60, -2], hB: [-30, 20], fF: [56, 0], fB: [-50, 0], glow: 0.6 },
  brsPistaoR: { hip: [6, -64], ln: 18, hd: 10, hF: [30, 16], hB: [-32, 18], fF: [50, 0], fB: [-52, 0], glow: 0.3 },
  // rachadura: murro no chão aos pés do rival; e o punho arrancado do chão
  brsChao: { hip: [12, -44], ln: 60, hd: 16, hF: [24, 58], hB: [-20, 30], fF: [58, 0], fB: [-50, 0], glow: 1 },
  brsArranca: { hip: [6, -58], ln: 30, hd: 4, hF: [50, 30], hB: [-20, 30], fF: [56, 0], fB: [-52, 0], glow: 1 },
  // supino de laje: os dois antebraços deitados acima da cabeça
  brsLaje: { hip: [0, -66], ln: -4, hd: -24, hF: [36, -50], hB: [28, -52], fF: [46, 0], fB: [-54, 0], glow: 0.6 },
  brsLajeBaixa: { hip: [0, -58], ln: 4, hd: -20, hF: [34, -34], hB: [26, -36], fF: [46, 0], fB: [-54, 0], glow: 0.6 },
  brsCabecada: { hip: [10, -84], ln: -18, hd: -34, hF: [30, -40], hB: [20, -40], fF: [44, 0], fB: [-36, 0], glow: 1 },
  // volta do touro: a mão fecha no pulso e gira; o martelo nas costas
  brsPulso: { hip: [4, -68], ln: 14, hd: 6, hF: [58, -8], hB: [-10, 30], fF: [50, 0], fB: [-54, 0], glow: 0.9 },
  brsMarteloAlto: { hip: [-4, -78], ln: -10, hd: -6, hF: [40, 10], hB: [20, -56], fF: [46, 0], fB: [-54, 0], glow: 0.8 },
  // dohyō: os dois pisões de sumô e as duas palmas
  brsShikoT: { hip: [12, -86], ln: -14, hd: 10, hF: [40, -14], hB: [-36, -10], fF: [14, 0], fB: [-44, -96] },
  brsShikoTDesce: { hip: [-6, -52], ln: 24, hd: 14, hF: [44, 14], hB: [-28, 20], fF: [52, 0], fB: [-62, 0], glow: 0.4 },
  // trator: joelho em corrida e o ombro por baixo (o rival dobrado em cima)
  brsTrator: { hip: [16, -66], ln: 48, hd: 16, hF: [30, -14], hB: [10, 10], fF: [40, 0], fB: [-36, -10], glow: 0.4 },
  brsTratorPisa: { hip: [0, -58], ln: 20, hd: 16, hF: [44, 16], hB: [-26, 20], fF: [66, 0], fB: [-48, 0], glow: 0.5 },
  // cratera: o salto de dois pés
  brsCrateraSalta: { hip: [0, -96], ln: 10, hd: 12, hF: [34, 10], hB: [16, 16], fF: [30, -30], fB: [10, -30] },
  brsCrateraCai: { hip: [4, -46], ln: 30, hd: 16, hF: [44, 30], hB: [24, 36], fF: [52, 0], fB: [-44, 0], glow: 0.8 },
  // bomba vulcânica: encolhido em bola, punhos abraçando os joelhos; e o cotovelo que recebe
  brsBola: { hip: [0, -86], ln: 70, hd: 30, hF: [20, 52], hB: [6, 54], fF: [24, -54], fB: [6, -46] },
  brsCotoveloSobe: { hip: [6, -72], ln: -8, hd: -20, hF: [10, -40], hB: [20, 20], fF: [46, 0], fB: [-46, 0], glow: 0.9 },
  // bate-estaca: abraça a cintura por trás e arqueia
  brsCintura: { hip: [6, -70], ln: 10, hd: 0, hF: [48, 6], hB: [42, 12], fF: [50, 0], fB: [-52, 0], glow: 0.5 },
  brsSuplex: { hip: [-10, -80], ln: -60, hd: -30, hF: [10, -50], hB: [4, -48], fF: [46, 0], fB: [-36, 0], glow: 0.7 },
  brsLevanta: { hip: [0, -40], ln: 60, hd: 10, hF: [18, 60], hB: [-6, 60], fF: [40, 0], fB: [-44, 0] },
}));

Object.assign(MOVES.lava, {
  // ================= leve → =================
  LF2: {
    name: 'Cruzado que Empurra', s: 6, a: 3, r: 14,
    anim: [[0, 'brsJab'], [3, { p: 'brsDiretoW', hip: [-6, -66] }, 'o'], [6, { p: 'brsCruzado', gh: 0.5 }, 'snap'], [9, 'brsCruzado'], [15, { p: 'brsCruzado', hip: [8, -66], ln: 18, gh: 0, glow: 0.2 }, 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [6, 240], [9, 0]],
    hits: [{ f: 6, n: 3, seg: BRS_PUNHO_T, pad: 24, dmg: 38, stun: 21, bstun: 11, kb: [260, 0], stop: 5, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 1 }],
    ev: [[2, 'brsPassoFx']],
  },
  // britadeira: três passos curtos com o punho da frente em pistão (cinco toques, um a cada 6 quadros); a cada toque
  // uma placa fecha à vista no punho de trás armado (só cena: fx); no fim, o direto de trás arremessa
  LCF: {
    name: 'Britadeira', s: 3, a: 34, r: 22, multi: true,
    anim: [
      [0, 'brsJab'], [1, 'brsPistaoR', 'o'], [3, { p: 'brsPistao', gh: 0.4 }, 'snap'], [6, 'brsPistaoR', 'o'], [9, { p: 'brsPistao', gh: 0.4 }, 'snap'], [12, 'brsPistaoR', 'o'],
      [15, { p: 'brsPistao', gh: 0.4 }, 'snap'], [18, 'brsPistaoR', 'o'], [21, { p: 'brsPistao', gh: 0.4 }, 'snap'], [24, 'brsPistaoR', 'o'], [27, { p: 'brsPistao', gh: 0.4 }, 'snap'],
      [30, { p: 'brsDiretoW', hB: [-38, 6], glow: 1 }, 'o'], [33, { p: 'brsCruzado', gh: 0.7, glow: 1 }, 'snap'], [40, { p: 'brsCruzado', gh: 0.3 }], [47, { p: 'brsCruzado', hip: [8, -66], ln: 18, gh: 0, glow: 0.2 }, 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: BRS_PUNHO_F, pad: 24, dmg: 16, stun: 28, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 9, n: 2, seg: BRS_PUNHO_F, pad: 24, dmg: 16, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 15, n: 2, seg: BRS_PUNHO_F, pad: 24, dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 21, n: 2, seg: BRS_PUNHO_F, pad: 24, dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 27, n: 2, seg: BRS_PUNHO_F, pad: 24, dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 33, n: 4, seg: BRS_PUNHO_T, pad: 30, dmg: 62, stun: 36, bstun: 16, kb: [980, -260], akb: [980, -280], wb: true, stop: 10, h: 'mid', fx: 'brsSocoGrande', sfx: 'brsCrunch', big: 2, brsArm: 2 },
    ],
    noPush: [4, 32],
    ev: [[3, 'brsPlacaFecha', { i: 0 }], [9, 'brsPlacaFecha', { i: 1 }], [15, 'brsPlacaFecha', { i: 2 }], [21, 'brsPlacaFecha', { i: 3 }], [27, 'brsPlacaFecha', { i: 4 }], [33, 'brsBritaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 100, 560);
      if (!brsCanHold(F, O)) return;
      if (f >= 4 && f <= 30) { brsPin(M, F, O, f, 4, 30, 'hitMid'); brsShoveO(F, O, 2.6); brsChase(F, O, 100, 320); }
      if (f >= 31 && f <= 32) { brsPin(M, F, O, f, 31, 32, 'hitMid'); F.vx = 0; }
    },
    cancel: ['X'], cw: [37, 54],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Segundo Murro', s: 6, a: 3, r: 15,
    anim: [[0, 'brsRasteiro'], [3, { p: 'brsGanchoW', hip: [-4, -50] }, 'o'], [6, { p: 'brsRasteiroT', gh: 0.4 }, 'snap'], [9, 'brsRasteiroT'], [16, { p: 'brsGanchoW', gh: 0, glow: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: BRS_PUNHO_T, pad: 22, dmg: 32, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 1 }],
    ev: [[6, 'brsRasteiroFx']],
  },
  // rachadura: murro no chão aos pés dele (a fenda de luz corre por baixo); o segundo abre a fenda e o pé afunda (preso
  // pelo tornozelo); o terceiro arranca o punho do chão puxando um fio de lava e bate baixo no rival preso
  LCD: {
    name: 'Rachadura', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'brsRasteiro'], [1, { p: 'brsHammerW', hip: [-2, -70], ln: 6 }, 'o'], [3, { p: 'brsChao', gh: 0.5 }, 'snap'], [8, { p: 'brsChao', hip: [8, -50], ln: 50 }, 'o'],
      [10, { p: 'brsHammerW', hip: [0, -72], ln: 4 }, 'o'], [12, { p: 'brsChao', gh: 0.6 }, 'snap'], [18, 'brsChao'], [21, { p: 'brsChao', hip: [4, -50], ln: 52 }, 'o'],
      [24, { p: 'brsArranca', gh: 0.7 }, 'snap'], [30, { p: 'brsArranca', gh: 0.3 }], [38, { p: 'brsArranca', hip: [2, -64], ln: 20, gh: 0, glow: 0.3 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [50, -80, 170, 80], dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'brsRachaHit', sfx: 'brsStomp' },
      { f: 12, n: 3, box: [50, -90, 170, 90], dmg: 34, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'low', fx: 'brsRachaHit', sfx: 'brsStomp' },
      { f: 24, n: 4, box: [30, -110, 190, 110], dmg: 74, stun: 36, bstun: 16, kb: [260, 0], akb: [200, -420], kd: true, stop: 10, h: 'low', fx: 'brsFioHit', sfx: 'brsCrunch', big: 2, brsArm: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'brsRachaFx', { i: 0 }], [12, 'brsRachaFx', { i: 1 }], [24, 'brsFioFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 120, 560);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      brsPin(M, F, O, f, 4, 23, f >= 12 ? 'brsSunk' : 'hitLow');
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Gancho que Persegue', s: 6, a: 6, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'brsGanchoM'], [2, { p: 'brsLand', gh: 0.2 }, 'o'], [4, { p: 'brsRise', gh: 0.5 }, 'o'], [6, { p: 'brsArGanchoT', gh: 0.5 }, 'snap'], [12, { p: 'brsArGanchoT', gh: 0.3 }], [20, { p: 'brsFall', gh: 0 }, 'o'], [30, 'brsFall']],
    script(M, F, O, f) {
      if (f === 3) brsLeap(F, O, -820, 420);
      if (f >= 3 && f <= 10) brsChase(F, O, 64, 480);
    },
    hits: [{ f: 6, n: 6, seg: BRS_PUNHO_T, pad: 26, dmg: 38, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'high', fx: 'brsGanchoHit', sfx: 'brsKnuckle', brsArm: 1 }],
    ev: [[3, 'brsSobeFx']],
  },
  // supino de laje: o gancho lança; ele ergue os dois antebraços deitados e apara o rival que cai, como laje; duas
  // flexões o quicam no ar e a cabeçada de baixo o manda para cima. O corpo dele não sai do chão
  LCU: {
    name: 'Supino de Laje', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'brsGanchoM'], [1, { p: 'brsGanchoW', hip: [-6, -56] }, 'o'], [3, { p: 'brsGanchoM', gh: 0.6 }, 'snap'], [8, 'brsLaje', 'o'], [13, { p: 'brsLajeBaixa' }, 'o'], [14, { p: 'brsLaje', gh: 0.4 }, 'snap'],
      [20, { p: 'brsLajeBaixa' }, 'o'], [22, { p: 'brsLaje', gh: 0.4 }, 'snap'], [27, { p: 'brsLajeBaixa', hip: [0, -54] }, 'o'], [30, { p: 'brsCabecada', gh: 0.6 }, 'snap'], [38, 'brsCabecada'],
      [46, { p: 'brsCabecada', hip: [6, -74], ln: 0, gh: 0, glow: 0.3 }, 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: BRS_PUNHO_F, pad: 26, dmg: 34, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'brsGanchoHit', sfx: 'brsKnuckle' },
      { f: 14, n: 2, box: [-20, -280, 180, 200], dmg: 24, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' },
      { f: 22, n: 2, box: [-20, -280, 180, 200], dmg: 26, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' },
      { f: 30, n: 4, box: [-20, -300, 190, 230], dmg: 60, stun: 36, kb: [120, -1000], akb: [120, -1000], stop: 10, h: 'high', fx: 'brsCabecadaHit', sfx: 'brsCrunch', big: 2, brsArm: 2 },
    ],
    noPush: [4, 30],
    ev: [[3, 'brsSobeFx'], [8, 'brsLajeFx'], [14, 'brsLajeFx'], [22, 'brsLajeFx'], [30, 'brsCabecadaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 92, 520);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      // o rival cai sobre os antebraços deitados e quica neles a cada flexão
      if (f >= 4 && f <= 29) {
        let y = f < 10 ? lerp(-90, -166, Ease.o((f - 3) / 7)) : -166;
        if (f === 13 || f === 20) y += 14;
        if (f === 14 || f === 15 || f === 22 || f === 23) y -= 22;
        brsHoldAt(F, O, F.x + F.face * 50, y, 0.55, 'cinePinned');
      }
    },
    cancel: ['X'], cw: [34, 52],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Martelo de Costas', s: 8, a: 4, r: 16,
    anim: [[0, 'brsCotovelo'], [4, { p: 'brsMarteloCostas', gh: 0.2 }, 'o'], [8, { p: 'brsMarteloDesce', gh: 0.5 }, 'snap'], [12, 'brsMarteloDesce'], [19, { p: 'brsMarteloCostas', gh: 0, glow: 0.2 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [6, 0], [8, -120], [12, 0]],
    hits: [{ f: 8, n: 4, box: [30, -160, 150, 130], dmg: 40, stun: 26, bstun: 12, kb: [0, 0], pullTo: 80, stop: 5, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle', brsArm: 1 }],
  },
  // volta do touro: revés de costas; a mão em brasa fecha no pulso dele (chiado; fica a marca da mão acesa no braço por
  // 60 quadros: fx) e o gira meia-volta; o outro punho desce como martelo nas costas
  LCB: {
    name: 'Volta do Touro', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'brsCotovelo'], [1, { p: 'brsRevesW', turn: 0.3 }, 'o'], [3, { p: 'brsReves', turn: 0.9, gh: 0.5 }, 'snap'], [8, { p: 'brsPulso', turn: 0 }, 'o'], [12, { p: 'brsPulso', gh: 0.4 }, 'snap'],
      [16, { p: 'brsPulso', hip: [-4, -70], ln: 4, turn: 0.5 }, 'o'], [19, { p: 'brsMarteloAlto', turn: 1 }, 'o'], [22, { p: 'brsMarteloAlto', turn: 1 }], [24, { p: 'brsMarteloDesce', turn: 1, gh: 0.6, glow: 1 }, 'snap'],
      [30, { p: 'brsMarteloDesce', turn: 1, gh: 0.3 }], [40, { p: 'brsMarteloCostas', turn: 1.5, gh: 0, glow: 0.3 }, 'o'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [-40, -150, 170, 120], dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' },
      { f: 12, n: 3, seg: BRS_PUNHO_F, pad: 28, dmg: 36, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'brsPulsoHit', sfx: 'brsSizzle' },
      { f: 24, n: 4, box: [-10, -170, 190, 160], dmg: 84, stun: 36, bstun: 16, kb: [880, -280], akb: [880, -300], wb: true, stop: 10, h: 'high', fx: 'brsSocoGrande', sfx: 'brsCrunch', big: 2, brsArm: 2 },
    ],
    noPush: [4, 23],
    ev: [[3, 'brsVarridaFx'], [12, 'brsMaoMarca'], [17, 'brsGiraFx'], [24, 'brsSocoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 110, 560);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      brsPin(M, F, O, f, 4, 23, 'hitMid');
      // meia-volta: puxa o rival pelo pulso e passa para o outro lado
      if (f === 17) brsCross(M, F, O, 104, 'brsTrocaLado');
      if (f >= 18 && f <= 23) brsFaceO(F, O);
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= chute parado =================
  K2: {
    name: 'Joelho Duplo', s: 7, a: 4, r: 16,
    anim: [[0, 'brsJoelho'], [3, { p: 'brsJoelhoW', hip: [0, -72] }, 'o'], [7, { p: 'brsJoelhoT', gh: 0.5 }, 'snap'], [11, 'brsJoelhoT'], [17, { p: 'brsJoelhoW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: BRS_PERNA_T, pad: 26, dmg: 42, stun: 22, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' }],
  },
  // dohyō: pisão de sumô com a perna da frente e com a de trás — cada um tira o rival 10 do chão e desenha no piso um
  // círculo de brasa em volta dos dois (fx); joelho no tronco e as duas palmas o põem para fora do círculo
  KC: {
    name: 'Dohyō', s: 3, a: 28, r: 22, multi: true,
    anim: [
      [0, 'brsJoelho'], [1, { p: 'brsShikoUp', hip: [-10, -84] }, 'o'], [3, { p: 'brsShiko', gh: 0.5 }, 'snap'], [8, { p: 'brsShikoT', hip: [8, -82] }, 'o'], [11, { p: 'brsShikoTDesce', gh: 0.5 }, 'snap'],
      [15, { p: 'brsJoelhoW', hip: [0, -70] }, 'o'], [19, { p: 'brsJoelho', gh: 0.5 }, 'snap'], [23, { p: 'brsHugW', hip: [0, -66], ln: 10 }, 'o'], [27, { p: 'brsPalmas', gh: 0.7, glow: 1 }, 'snap'],
      [33, { p: 'brsPalmas', gh: 0.3 }], [40, { p: 'brsPalmas', hip: [8, -66], ln: 14, gh: 0, glow: 0.3 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [-60, -60, 260, 60], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -120], stop: 4, h: 'low', fx: 'brsPisaoHit', sfx: 'brsStomp' },
      { f: 11, n: 3, box: [-60, -60, 260, 60], dmg: 24, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -120], stop: 4, h: 'low', fx: 'brsPisaoHit', sfx: 'brsStomp' },
      { f: 19, n: 3, seg: BRS_PERNA_F, pad: 28, dmg: 30, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' },
      { f: 27, n: 4, seg: [BRS_PUNHO_F, BRS_PUNHO_T], pad: 32, dmg: 60, stun: 36, bstun: 16, kb: [760, 0], akb: [760, -260], stop: 10, h: 'mid', fx: 'brsEmpurraoHit', sfx: 'brsCrunch', big: 2, brsArm: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'brsDohyoFx', { i: 0 }], [11, 'brsDohyoFx', { i: 1 }], [27, 'brsPalmasFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 96, 560);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      brsPin(M, F, O, f, 4, 26, 'hitMid');
      if (f >= 4 && f <= 26 && brsOAnt(O).y >= -2) O.x = lerp(brsOAnt(O).x, F.x + F.face * 96, 0.3);
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= chute → =================
  KF2: {
    name: 'Pisão que Afunda', s: 8, a: 5, r: 16,
    anim: [[0, 'brsPisaoF'], [4, { p: 'brsPisaoFW', hip: [0, -80] }, 'o'], [8, { p: 'brsPisaoAfunda', gh: 0.5 }, 'snap'], [13, 'brsPisaoAfunda'], [19, { p: 'brsPisaoFW', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 620], [9, 320], [13, 0]],
    hits: [{ f: 8, n: 5, seg: BRS_PERNA_F, pad: 26, dmg: 44, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStomp' }],
    ev: [[3, 'brsPassoFx']],
  },
  // trator: joelho em corrida, o ombro por baixo e ele continua correndo 180 com o rival dobrado no ombro, abrindo um
  // sulco aceso no chão (fx); larga e pisa
  KCF: {
    name: 'Trator', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'brsPisaoF'], [1, { p: 'brsJoelhoW', hip: [6, -70] }, 'o'], [3, { p: 'brsJoelho', gh: 0.5 }, 'snap'], [7, { p: 'brsTrator', hip: [10, -60] }, 'o'], [10, { p: 'brsTrator', gh: 0.4 }, 'snap'],
      [16, { p: 'brsTrator', fF: [20, -14], fB: [-30, 0] }, 'sine'], [21, { p: 'brsTrator', fF: [40, 0], fB: [-10, -20] }, 'sine'], [26, { p: 'brsTrator', fF: [20, -14], fB: [-30, 0] }, 'sine'],
      [30, { p: 'brsTrator', hip: [6, -70], ln: 20 }, 'o'], [34, { p: 'brsTratorPisa', gh: 0.6, glow: 1 }, 'snap'], [40, { p: 'brsTratorPisa', gh: 0.3 }], [47, { p: 'brsTratorPisa', gh: 0, glow: 0.3 }, 'o'], [60, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: BRS_PERNA_F, pad: 28, dmg: 28, stun: 32, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' },
      { f: 10, n: 3, seg: BRS_OMBRO, pad: 32, dmg: 34, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'brsOmbroHit', sfx: 'brsTranco' },
      { f: 34, n: 4, box: [10, -110, 200, 110], dmg: 94, stun: 36, bstun: 16, kb: [700, -260], akb: [700, -280], wb: true, stop: 10, h: 'mid', fx: 'brsPisaoHit', sfx: 'brsStomp', big: 2, brsArm: 2 },
    ],
    noPush: [4, 33],
    ev: [[3, 'brsPassoFx'], [10, 'brsOmbroFx'], [13, 'brsSulcoFx'], [34, 'brsPisaoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 90, 620);
      if (!brsCanHold(F, O)) return;
      if (f >= 4 && f <= 9) { brsPin(M, F, O, f, 4, 9, 'hitMid'); F.vx = 0; }
      // o rival dobrado no ombro e a corrida de 180
      if (f >= 10 && f <= 30) { F.vx = f >= 12 && f <= 29 ? F.face * 600 : 0; brsHoldAt(F, O, F.x + F.face * 40, -112, 0.6, 'brsDobrado'); }
      if (f >= 31 && f <= 33) { F.vx = 0; brsHoldAt(F, O, F.x + F.face * 96, -40, 0.5, 'airHit'); }
    },
    cancel: ['X'], cw: [38, 56],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Rasteira de Cascalho', s: 5, a: 4, r: 18,
    anim: [[0, 'brsShiko'], [2, { p: 'brsGanchoW', hip: [-6, -48] }, 'o'], [5, { p: 'brsCascalho', gh: 0.5 }, 'snap'], [9, 'brsCascalho'], [17, { p: 'brsGanchoW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, box: [0, -110, 190, 110], dmg: 40, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'brsPisaoHit', sfx: 'brsStomp' }],
    brsQuake: [5, 0, 180],
    ev: [[5, 'brsCascalhoFx']],
  },
  // cratera: rasteira de canela; pisão no caído; ele salta um palmo e cai com os dois pés: a borda de uma cratera e o
  // rival quica. O último faz jorrar uma poça dele por perto
  KCD: {
    name: 'Cratera', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'brsCascalho'], [1, { p: 'brsGanchoW', hip: [-6, -48] }, 'o'], [3, { p: 'brsCascalho', gh: 0.5 }, 'snap'], [7, { p: 'brsShikoUp', hip: [-6, -82] }, 'o'], [11, { p: 'brsShiko', gh: 0.5 }, 'snap'],
      [16, { p: 'brsLand', hip: [0, -54] }, 'o'], [20, { p: 'brsCrateraSalta' }, 'o'], [26, { p: 'brsCrateraSalta', fF: [26, -20], fB: [6, -20] }], [27, { p: 'brsCrateraCai', gh: 0.6 }, 'snap'],
      [34, { p: 'brsCrateraCai', gh: 0.3 }], [42, { p: 'brsCrateraCai', hip: [2, -56], gh: 0, glow: 0.3 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -100, 190, 100], dmg: 30, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'brsPisaoHit', sfx: 'brsStomp' },
      { f: 11, n: 3, box: [0, -100, 190, 100], dmg: 34, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'low', fx: 'brsPisaoHit', sfx: 'brsStomp' },
      { f: 27, n: 4, box: [-20, -110, 230, 110], dmg: 78, stun: 36, bstun: 16, kb: [200, -480], akb: [160, -480], gb: true, stop: 10, h: 'low', fx: 'brsCrateraHit', sfx: 'brsStomp', big: 2, brsArm: 2 },
    ],
    noPush: [4, 26],
    brsQuake: [27, -40, 200],
    ev: [[3, 'brsCascalhoFx'], [11, 'brsPisaoFx'], [20, 'brsPassoFx'], [27, 'brsCrateraFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 96, 620);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      // caído na frente dele: no chão, sem quicar
      if (f >= 4 && f <= 26) brsHoldAt(F, O, F.x + F.face * 100, -14, 0.4, f < 11 ? 'airHit' : 'knockdown');
      // o salto: um palmo para cima e de volta
      if (f === 20) F.vy = -520;
    },
    cancel: ['X'], cw: [31, 50],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho de Fumarola', s: 6, a: 6, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'brsJoelhoSobe'], [2, { p: 'brsLand', gh: 0.3 }, 'o'], [6, { p: 'brsArJoelhoS', gh: 0.5 }, 'snap'], [12, { p: 'brsArJoelhoS', gh: 0.3 }], [20, { p: 'brsFall', gh: 0 }, 'o'], [30, 'brsFall']],
    script(M, F, O, f) { if (f === 2) brsLeap(F, O, -1080, 280); },
    hits: [{ f: 6, n: 6, seg: BRS_PERNA_F, pad: 26, dmg: 42, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'high', fx: 'brsPedraHit', sfx: 'brsStep' }],
    ev: [[2, 'brsSobeFx']],
  },
  // bomba vulcânica: o joelho lança; ele salta encolhido em bola, punhos abraçando os joelhos (a fumarola em espiral
  // atrás: fx), acerta o rival no ar com as costas; cai primeiro e recebe a queda dele com o cotovelo
  KCU: {
    name: 'Bomba Vulcânica', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'brsJoelhoSobe'], [1, { p: 'brsJoelhoW', hip: [0, -64] }, 'o'], [3, { p: 'brsJoelhoSobe', gh: 0.6 }, 'snap'], [7, { p: 'brsLand', hip: [0, -56] }, 'o'], [10, { p: 'brsBola', rot: 0 }, 'o'],
      [14, { p: 'brsBola', rot: 180, gh: 0.5 }, 'l'], [18, { p: 'brsBola', rot: 360, gh: 0.5 }, 'l'], [22, { p: 'brsFall', rot: 360, gh: 0 }, 'o'], [27, { p: 'brsLand', rot: 360 }, 'o'],
      [32, { p: 'brsCotoveloSobe', rot: 360, gh: 0.6, glow: 1 }, 'snap'], [40, { p: 'brsCotoveloSobe', rot: 360, gh: 0.3 }], [47, { p: 'brsCotoveloSobe', rot: 360, gh: 0, glow: 0.3 }, 'o'], [60, { p: 'ready', rot: 360 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ['hip', 'kF'], pad: 30, dmg: 30, stun: 32, kb: [20, -520], akb: [20, -520], stop: 4, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' },
      { f: 14, n: 4, box: [-60, -280, 200, 220], dmg: 46, stun: 34, kb: [0, 0], akb: [0, -10], stop: 5, h: 'mid', fx: 'brsBolaHit', sfx: 'brsCrunch' },
      { f: 32, n: 4, box: [-10, -220, 190, 220], dmg: 70, stun: 36, kb: [600, -420], akb: [600, -440], stop: 10, h: 'high', fx: 'brsSocoGrande', sfx: 'brsCrunch', big: 2, brsArm: 2 },
    ],
    noPush: [4, 31],
    ev: [[3, 'brsSobeFx'], [10, 'brsBolaFx'], [27, 'brsPousoFx'], [32, 'brsSocoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 90, 560);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      // salta em bola até o rival lá em cima, cai primeiro e o recebe no cotovelo
      if (f >= 4 && f <= 18) { brsGoTo(F, F.x, lerp(F.y, f < 10 ? -40 : -150, 0.3)); brsHoldAt(F, O, F.x + F.face * 70, -200, 0.4, 'airHit'); }
      if (f >= 19 && f <= 27) { brsGoTo(F, F.x, lerp(F.y, 0, 0.5)); brsHoldAt(F, O, F.x + F.face * 72, -230, 0.5, 'airHit'); }
      if (f >= 28 && f <= 31) brsHoldAt(F, O, F.x + F.face * 74, lerp(-230, -130, (f - 27) / 4), 0.7, 'airHit');
    },
    cancel: ['X'], cw: [36, 54],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Patada Dupla', s: 9, a: 4, r: 17,
    anim: [[0, { p: 'ready', turn: 2 }], [4, { p: 'brsPatadaW', turn: 2.5 }, 'i2'], [9, { p: 'brsPatada2', turn: 3, gh: 0.5 }, 'snap'], [13, { p: 'brsPatada2', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [2, 700], [7, 200], [9, 0]],
    hits: [{ f: 9, n: 4, seg: BRS_PERNA_T, pad: 26, dmg: 44, stun: 24, bstun: 15, kb: [0, 0], pullTo: 96, stop: 5, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' }],
  },
  // bate-estaca: patada de costas; vira, abraça a cintura do rival por trás (as duas pontas da tsuna enrolam nele: fx)
  // e o arqueia para trás num suplex, cabeça no chão (ele cai do outro lado); levanta-se empurrando o chão com os punhos
  KCB: {
    name: 'Bate-Estaca', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'brsPatadaW', turn: 0.5 }, 'i2'], [3, { p: 'brsPatada', turn: 1, gh: 0.6 }, 'snap'], [8, { p: 'brsCintura', turn: 1.5 }, 'o'], [12, { p: 'brsCintura', turn: 2, gh: 0.4 }, 'snap'],
      [18, { p: 'brsErgue', turn: 2 }, 'o'], [24, { p: 'brsSuplex', turn: 2 }, 'o'], [27, { p: 'brsSuplex', turn: 2, ln: -70, gh: 0.6, glow: 1 }, 'snap'], [34, { p: 'brsSuplex', turn: 2, ln: -66 }],
      [42, { p: 'brsLevanta', turn: 2, glow: 0.4 }, 'o'], [57, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: BRS_PERNA_T, pad: 26, dmg: 34, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'brsPedraHit', sfx: 'brsStep' },
      { f: 12, n: 3, box: [-60, -160, 170, 150], dmg: 26, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'brsAgarra', sfx: 'brsGrab' },
      { f: 27, n: 4, box: [-200, -160, 230, 170], dmg: 100, stun: 36, bstun: 16, kb: [240, -60], akb: [240, -60], kd: true, stop: 12, h: 'mid', fx: 'brsSuplexHit', sfx: 'brsStomp', big: 2, brsArm: 2, brsRea: ['brsArqueado', 10] },
    ],
    noPush: [4, 30],
    ev: [[3, 'brsVarridaFx'], [12, 'brsTsunaFx'], [27, 'brsSuplexFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) brsChase(F, O, 96, 560);
      if (!brsCanHold(F, O)) return;
      F.vx = 0;
      if (f >= 4 && f <= 11) brsPin(M, F, O, f, 4, 11, 'hitMid');
      // vira o rival de costas e abraça a cintura dele por trás
      if (f >= 12 && f <= 17) { O.face = F.face; brsHoldAt(F, O, F.x + F.face * 46, -6, 0.6, 'cineHit'); }
      // o arco do suplex: o rival passa por cima da cabeça dele e cai atrás (do outro lado), de cabeça no chão; o último
      // acerto só o deita e o arrasta (kb baixo): ele não sobe de novo e não é desenhado em pé no ar
      if (f >= 18 && f <= 26) {
        const a = Math.PI * (f - 17) / 9;
        O.face = F.face;
        // no último quadro do arco ele bate de cabeça no chão (sem a sobra da mola): o acerto o pega já no piso
        if (f === 26) brsHoldAt(F, O, F.x + F.face * (7 + 53 * Math.cos(a)), -2, 1, 'brsArqueado');
        else brsHoldAt(F, O, F.x + F.face * (7 + 53 * Math.cos(a)), -6 - 120 * Math.sin(a), 0.7, 'brsArqueado');
      }
    },
    cancel: ['X'], cw: [31, 52],
  },
});
