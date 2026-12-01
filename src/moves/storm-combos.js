// Lança da Tempestade — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Nos combos fluidos
// cada acerto dá +4 de Carga e só o ÚLTIMO pode descarregar (é o único marcado com lncTip).
// Leve: → Corredor (quatro estocadas andando de passo deslizado e a linha inteira do corpo); ↓ Arado (a ponta rasga o
// piso até os pés do rival, entra debaixo do pé e a haste faz alavanca); ↑ Prato na Vara (a lança de pé com o rival
// equilibrado lá em cima, girado como prato e despejado); ← Troca de Ponta (conto no estômago, a haste rola pela nuca
// dele, ele sai do outro lado e a ponta vem por cima).
// Chute: parado Chutes na Vara (três chutes em volta da lança cravada; no terceiro a haste o arremessa); → Salto com
// Vara (a haste dobra e o desdobra numa voadora de dois pés); ↓ Rasteira e Conto (rasteira, gancho de calcanhar e o conto
// que desce ao lado da cabeça do caído); ↑ Escada (sobe pela vara chutando em degraus, pousa primeiro e recebe o rival
// com a Ponta ao Céu); ← Meia-Volta (coice, a haste na horizontal, conto no estômago, a ponta parada na garganta e o piparote).
'use strict';

// empurra o rival junto (o corredor anda com ele recuando no mesmo compasso), sem passar da parede
function lncShove(F, O, dx) {
  O.x = clamp(O.x + F.face * dx, -lncLim(), lncLim());
  O.vx = 0;
}
// leva o rival preso de pé até ficar a `gap` dele (a ponta precisa do rival na distância dela)
function lncAfasta(F, O, gap, k) {
  O.x = lerp(O.x, clamp(F.x + F.face * gap, -lncLim(), lncLim()), k);
}

Object.assign(LNC_DEF.poses, lncPoses({
  // ---------- etapas 2 ----------
  lncArCeu: { hip: [0, -92], ln: -6, hd: -22, hF: [36, -34], fF: [20, -40], fB: [-12, -20], sa: -52, sg: 84, sb: 30, zap: 0.6 },
  lncChute2: { hip: [4, -84], ln: -16, hd: 4, hF: [14, 10], hB: [-30, 14], fF: [-10, 0], fB: [80, -50], sa: -96, sg: 120, sb: -1 },
  lncJoelhoF: { hip: [18, -88], ln: 4, hd: -8, hF: [30, 0], fF: [56, -36], fB: [-22, 0], sa: -70, sg: 110, sb: 60 },
  lncPeVara: { hip: [0, -92], ln: -28, hd: -12, hF: [10, -20], hB: [-30, 10], fF: [62, -86], fB: [-8, -20], sa: -92, sg: 60, sb: -1 },
  // ---------- combos ----------
  // arado: a ponta no chão, o corpo empurrando; a alavanca: o conto desce e a ponta levanta o pé dele
  lncArado: { hip: [4, -48], ln: 38, hd: -12, hF: [50, 36], fF: [56, 0], fB: [-50, 0], sa: 22, sg: 96, sb: 40 },
  lncAlavancaB: { hip: [-6, -56], ln: 10, hd: -10, hF: [44, 10], fF: [46, 0], fB: [-48, 0], sa: -28, sg: 96, sb: 30, zap: 0.6 },
  // prato na vara: a lança de pé, o conto no chão, ele embaixo olhando para cima
  lncPrato: { hip: [10, -74], ln: 8, hd: -24, hF: [44, -30], fF: [40, 0], fB: [-36, 0], sa: -90, sg: 154, sb: 112 },
  // chutes na vara: a lança cravada é o mastro
  lncMastro1: { hip: [4, -70], ln: -10, hd: 4, hF: [20, -10], fF: [84, -30], fB: [-12, 0], sa: -92, sg: 130, sb: 96 },
  lncMastro2: { hip: [0, -96], ln: -30, hd: 8, hF: [16, 10], fF: [88, -66], fB: [20, -40], sa: -92, sg: 112, sb: 86 },
  lncMastro3: { hip: [10, -110], ln: -60, hd: 20, hF: [-10, 30], fF: [96, -104], fB: [70, -80], sa: -100, sg: 100, sb: 80 },
  // salto com vara: o conto no chão à frente, a haste dobrada; e a voadora de dois pés
  lncVaraDobra: { hip: [-8, -58], ln: 30, hd: -10, hF: [36, -20], fF: [30, 0], fB: [-44, 0], sa: -118, sg: 120, sb: 64 },
  lncVoadora: { hip: [0, -96], ln: -40, hd: 14, hF: [-10, 10], hB: [-30, 24], fF: [96, -84], fB: [90, -66], sa: -150, sg: 60, sb: -1 },
  // rasteira e conto
  lncRasteira: { hip: [0, -38], ln: 36, hd: -10, hF: [30, 40], hB: [-30, 16], fF: [100, -4], fB: [-30, 0], sa: -150, sg: 100, sb: -1 },
  lncContoAlto: { hip: [6, -84], ln: 6, hd: 10, hF: [40, -40], fF: [30, 0], fB: [-30, 0], sa: -90, sg: 96, sb: 60 },
  lncContoBate: { hip: [8, -62], ln: 20, hd: 14, hF: [42, 10], fF: [34, 0], fB: [-34, 0], sa: -90, sg: 100, sb: 62 },
  // a ponta parada a um dedo da garganta
  lncGarganta: { hip: [4, -74], ln: 12, hd: -4, hF: [52, -18], fF: [44, 0], fB: [-44, 0], sa: -10, sg: 96, sb: 40, zap: 0.8 },
}));

Object.assign(MOVES.storm, {
  // ================= leve → =================
  LF2: {
    name: 'Segunda Ponta', s: 6, a: 3, r: 15,
    anim: [[0, 'lncEstoca'], [3, { p: 'lncRecolhe', hip: [-4, -70] }, 'o'], [6, { p: 'lncEstoca', hip: [14, -64], ln: 28, hF: [56, 10], sa: 4, gh: 0.5, zap: 0.5 }, 'snap'], [9, { p: 'lncEstoca', hip: [14, -64], ln: 28, hF: [56, 10], sa: 4 }],
      [16, { p: 'lncEstoca', hip: [4, -70], ln: 16, hF: [44, 14], zap: 0, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 700], [6, 300], [9, 0]],
    script: lncParaNaPonta,
    hits: [{ f: 6, n: 3, seg: LNC_PONTA, pad: 14, dmg: 36, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[2, 'lncDeslizaFx'], [6, 'lncRiscoFx']],
  },
  // corredor: quatro estocadas andando (os pés nunca se cruzam), o rival recuando no mesmo compasso; a quinta é a
  // linha inteira do corpo, do pé de trás à ponta
  LCF: {
    name: 'Corredor', s: 3, a: 28, r: 23, multi: true,
    anim: [
      [0, 'lncEstoca'], [1, { p: 'lncRecolhe', hip: [-6, -72] }, 'o'], [3, { p: 'lncEstoca', hF: [54, -6], sa: -8, gh: 0.5, zap: 0.4 }, 'snap'],
      [7, { p: 'lncRecolhe', hip: [-4, -70], fF: [34, 0], fB: [-40, 0] }, 'o'], [9, { p: 'lncEstoca', hF: [54, 10], sa: 2, gh: 0.5, zap: 0.4 }, 'snap'],
      [13, { p: 'lncRecolhe', hip: [-6, -72] }, 'o'], [15, { p: 'lncEstoca', hF: [54, -2], sa: -6, gh: 0.5, zap: 0.5 }, 'snap'],
      [19, { p: 'lncRecolhe', hip: [-4, -70], fF: [34, 0], fB: [-40, 0] }, 'o'], [21, { p: 'lncEstoca', hF: [54, 12], sa: 4, gh: 0.5, zap: 0.6 }, 'snap'],
      [24, { p: 'lncRecolhe', hip: [-24, -60], ln: -20, zap: 1 }, 'o'], [27, { p: 'lncLinha', gh: 0.6, zap: 1 }, 'snap'], [33, { p: 'lncLinha', gh: 0.5 }], [42, { p: 'lncLonga', hip: [10, -62], ln: 30, zap: 0, gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: LNC_PONTA, pad: 16, dmg: 18, stun: 28, bstun: 9, kb: [30, 0], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 9, n: 2, seg: LNC_PONTA, pad: 16, dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 15, n: 2, seg: LNC_PONTA, pad: 16, dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 21, n: 2, seg: LNC_PONTA, pad: 16, dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 27, n: 4, seg: LNC_PONTA, pad: 20, dmg: 54, stun: 36, bstun: 16, kb: [980, -260], akb: [980, -280], wb: true, stop: 10, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', big: 2, lncTip: true },
    ],
    noPush: [4, 28],
    ev: [[1, 'lncDeslizaFx'], [7, 'lncDeslizaFx'], [13, 'lncDeslizaFx'], [19, 'lncDeslizaFx'], [27, 'lncLinhaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 140, 560);
      if (!lncCanHold(F, O)) return;
      if (f >= 4 && f <= 23) { lncShove(F, O, 3.6); lncPin(M, F, O, f, 4, 23, 'hitMid'); chaseTo(F, O, 142, 380); }
      if (f >= 24 && f <= 26) { lncPin(M, F, O, f, 24, 26, 'hitMid'); F.vx = F.face * 60; }
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Ponta no Joelho', s: 6, a: 3, r: 15,
    anim: [[0, 'lncPe'], [3, { p: 'lncBaixa', hip: [-8, -52] }, 'o'], [6, { p: 'lncPe', hip: [12, -50], hF: [54, 24], sa: 4, gh: 0.5, zap: 0.4 }, 'snap'], [9, { p: 'lncPe', hip: [12, -50], hF: [54, 24], sa: 4 }], [16, { p: 'lncBaixa', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LNC_PONTA, pad: 14, dmg: 32, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[6, 'lncSulcoFx']],
  },
  // arado: a ponta desce ao chão e ele a empurra rasgando o piso até os pés do rival; dois toques nos tornozelos; a
  // ponta entra debaixo do pé e a haste faz alavanca: o rival vira no ar e senta. No fim a ponta volta ao chão (Terra)
  LCD: {
    name: 'Arado', s: 3, a: 21, r: 25, multi: true,
    anim: [
      [0, 'lncPe'], [1, 'lncBaixa', 'o'], [3, { p: 'lncArado', gh: 0.6, zap: 0.4 }, 'snap'], [9, { p: 'lncArado', hip: [10, -46] }], [10, { p: 'lncArado', hF: [54, 34], gh: 0.6, zap: 0.6 }, 'snap'],
      [14, { p: 'lncArado', hip: [14, -44], zap: 0.6 }], [18, { p: 'lncArado', hip: [16, -42], ln: 44, zap: 0.8 }, 'o'], [20, { p: 'lncAlavancaB', gh: 0.6, zap: 1 }, 'snap'], [24, 'lncAlavancaB'],
      [26, { p: 'lncArado', zap: 0.4 }, 'o'], [34, { p: 'lncArado', hip: [0, -52], zap: 0, gh: 0 }], [49, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [60, -70, 170, 70], dmg: 22, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 10, n: 2, box: [60, -70, 180, 70], dmg: 24, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 20, n: 4, box: [40, -230, 230, 230], dmg: 74, stun: 36, bstun: 16, kb: [70, -620], akb: [70, -620], kd: true, gb: true, stop: 10, h: 'low', fx: 'lncPancada', sfx: 'lncVara', big: 2 },
    ],
    noPush: [2, 22],
    lncGnd: 26, lncGndO: { x: 190 },
    ev: [[3, 'lncAradoFx'], [10, 'lncSulcoFx'], [18, 'lncVergaFx'], [20, 'lncAlavancaFx'], [26, 'lncCravaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 150, 560);
      if (!lncCanHold(F, O)) return;
      lncPin(M, F, O, f, 4, 19, 'hitLow');
      if (f >= 4 && f <= 16) chaseTo(F, O, 150, 420);
      if (f >= 17) F.vx = 0;
    },
    cancel: ['X'], cw: [24, 44],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Vara ao Alto', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'lncQueixo'], [2, { p: 'lncAgacha', gh: 0.2 }, 'o'], [4, { p: 'lncSobe', gh: 0.5 }, 'o'], [7, { p: 'lncArCeu', gh: 0.5, zap: 0.8 }, 'snap'], [14, { p: 'lncArCeu', gh: 0.3 }], [22, { p: 'lncCai', gh: 0, zap: 0 }, 'sine'], [30, 'lncCai']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -760, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 66, 480);
    },
    hits: [{ f: 7, n: 4, seg: LNC_TODA, pad: 22, dmg: 38, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    lncUp: [7, 14],
    ev: [[3, 'lncContoFx'], [7, 'lncErgueFx']],
  },
  // prato na vara: a estocada lança; ele crava o conto e deixa a lança de pé; o rival cai sobre a asa da guarda e fica
  // equilibrado lá em cima; duas voltas de haste girando-o como prato e um tranco que o despeja ATRÁS dele: a lança
  // tomba para trás por cima do ombro e o rival escorrega da asa, passa por cima da cabeça dele e quica do outro lado
  LCU: {
    name: 'Prato na Vara', s: 3, a: 29, r: 24, multi: true,
    anim: [
      [0, 'lncQueixo'], [1, 'lncBaixa', 'o'], [3, { p: 'lncPontaCeu', gh: 0.6, zap: 0.6 }, 'snap'], [7, 'lncPrato', 'o'], [13, { p: 'lncPrato', hF: [46, -28], hd: -28 }], [14, { p: 'lncPrato', hF: [42, -32], gh: 0.4 }, 'snap'],
      [20, { p: 'lncPrato', hF: [46, -28] }], [21, { p: 'lncPrato', hF: [42, -32], gh: 0.4 }, 'snap'], [26, { p: 'lncPrato', hip: [4, -76], ln: -4 }, 'o'],
      [28, { p: 'lncPrato', hip: [-8, -76], ln: -16, hd: -30, hF: [30, -40], sa: -116, gh: 0.6, zap: 0.8 }, 'snap'], [34, { p: 'lncPrato', hip: [-10, -76], ln: -18, hd: -26, hF: [28, -38], sa: -122 }], [44, { p: 'lncPontaCeu', sa: -60, zap: 0, gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: LNC_TODA, pad: 18, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 14, n: 2, box: [0, -340, 160, 240], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' },
      { f: 21, n: 2, box: [0, -340, 160, 240], dmg: 18, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' },
      { f: 28, n: 4, box: [0, -350, 210, 270], dmg: 60, stun: 36, kb: [-460, -560], akb: [-460, -560], gb: true, stop: 10, h: 'high', fx: 'lncPancada', sfx: 'lncVara', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'lncErgueFx'], [7, 'lncContoFx'], [14, 'lncGiraFx'], [21, 'lncPratoRaio'], [28, 'lncDespejaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      if (!lncCanHold(F, O)) return;
      F.vx = 0;
      // sobe até a asa da guarda e fica lá, girando como prato
      if (f >= 4 && f <= 27) lncHoldAt(O, F.x + F.face * 62, f < 9 ? lerp(-60, -178, Ease.o((f - 3) / 5)) : -178, 0.55, f < 12 ? 'lncNoAlto' : 'cineSpin');
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Gancho da Asa', s: 8, a: 4, r: 17,
    anim: [[0, 'lncRecolhe'], [4, { p: 'lncEstoca', hip: [12, -66], hF: [56, 4], sa: -2, sg: 70 }, 'o'], [8, { p: 'lncRecolhe', hip: [-16, -72], ln: -10, gh: 0.5 }, 'snap'], [12, { p: 'lncRecolhe', hip: [-16, -72], ln: -10 }], [20, { p: 'lncRecolhe', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [5, 0], [8, -160], [12, 0]],
    hits: [{ f: 8, n: 4, box: [40, -150, 220, 120], dmg: 36, stun: 26, bstun: 12, kb: [0, 0], pullTo: 90, stop: 4, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' }],
    ev: [[8, 'lncGanchoFx']],
  },
  // troca de ponta: conto para trás no estômago; a haste rola pela nuca dele e troca de mão enquanto ele passa para o
  // outro lado; a ponta, que estava atrás, vem por cima em dois cortes diagonais
  LCB: {
    name: 'Troca de Ponta', s: 3, a: 23, r: 26, multi: true,
    anim: [
      [0, 'lncRecolhe'], [1, { p: 'lncVolta', hip: [0, -72], sa: -120 }, 'o'], [3, { p: 'lncVolta', sa: -188, gh: 0.5 }, 'snap'], [8, { p: 'lncVolta', hip: [4, -78], hF: [30, -30], sa: -150 }, 'o'],
      [10, { p: 'lncAlto', sa: -110 }, 'o'], [14, { p: 'lncAlto', zap: 0.6 }], [16, { p: 'lncMalho', hip: [8, -62], ln: 30, hF: [52, 6], sa: 20, gh: 0.6, zap: 0.6 }, 'snap'], [19, { p: 'lncAlto', hip: [-10, -82], zap: 1 }, 'o'],
      [22, { p: 'lncMalho', gh: 0.6, zap: 1 }, 'snap'], [28, { p: 'lncMalho', gh: 0.4 }], [38, { p: 'lncMalho', hip: [6, -62], ln: 30, zap: 0, gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: LNC_HASTE, pad: 18, dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' },
      { f: 16, n: 3, box: [20, -210, 230, 210], dmg: 28, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca' },
      { f: 22, n: 4, seg: LNC_PONTA, pad: 26, dmg: 66, stun: 36, bstun: 16, kb: [920, -260], akb: [920, -280], wb: true, stop: 10, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', big: 2, lncTip: true },
    ],
    noPush: [4, 21],
    ev: [[3, 'lncHasteFx'], [8, 'lncTrocaFx'], [16, 'lncRiscoFx'], [22, 'lncBorlaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 118, 560);
      if (!lncCanHold(F, O)) return;
      lncPin(M, F, O, f, 4, 21, 'hitMid');
      if (f === 10) crossUp(M, F, O, 136);
      if (f >= 11 && f <= 21) { lncFaceO(F, O); F.vx = 0; }
    },
    cancel: ['X'], cw: [26, 48],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segunda Sola', s: 8, a: 4, r: 17,
    anim: [[0, 'lncChute'], [4, { p: 'lncChute', hip: [-2, -82], ln: -6, fF: [10, 0], fB: [20, -40] }, 'o'], [8, { p: 'lncChute2', gh: 0.6 }, 'snap'], [12, 'lncChute2'], [19, { p: 'lncChute2', fB: [30, -14], gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [3, 320], [8, 120], [11, 0]],
    hits: [{ f: 8, n: 4, seg: ['hip', 'kB', 'fB'], pad: 20, dmg: 44, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' }],
  },
  // chutes na vara: crava a lança e chuta em volta dela como num mastro — três chutes, cada um mais alto; a haste
  // verga com o peso e, ao voltar, arremessa o corpo dele no terceiro
  KC: {
    name: 'Chutes na Vara', s: 3, a: 22, r: 26, multi: true,
    anim: [
      [0, 'lncChute2'], [1, { p: 'lncMastro1', fF: [30, -10] }, 'o'], [3, { p: 'lncMastro1', gh: 0.6 }, 'snap'], [7, { p: 'lncMastro1', hip: [0, -76], fF: [20, -30] }, 'o'], [9, { p: 'lncMastro2', fF: [30, -50] }, 'o'],
      [11, { p: 'lncMastro2', gh: 0.45 }, 'snap'], [15, { p: 'lncMastro2', hip: [-10, -100], ln: -10, fF: [10, -60] }, 'o'], [19, { p: 'lncMastro2', hip: [-16, -102], ln: 0, fF: [0, -66], fB: [-10, -60] }],
      [21, { p: 'lncMastro3', gh: 0.6 }, 'snap'], [27, 'lncMastro3'], [36, { p: 'lncPouso', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: LNC_PERNA_Q, pad: 22, dmg: 28, stun: 26, bstun: 10, kb: [30, 0], stop: 4, h: 'low', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 11, n: 3, seg: [LNC_PERNA_Q, LNC_CALC], pad: 22, dmg: 32, stun: 28, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 21, n: 4, box: [0, -230, 200, 210], dmg: 70, stun: 36, bstun: 16, kb: [760, -520], akb: [760, -540], wb: true, stop: 10, h: 'high', fx: 'lncSolaHit', sfx: 'lncVara', big: 2 },
    ],
    noPush: [4, 20],
    ev: [[1, 'lncContoFx'], [15, 'lncVergaFx'], [21, 'lncArremessoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!lncCanHold(F, O)) return;
      lncPin(M, F, O, f, 4, 20, 'hitMid');
      if (f >= 4 && f <= 20) chaseTo(F, O, 96, 200);
    },
    cancel: ['X'], cw: [25, 46],
  },

  // ================= chute → =================
  KF2: {
    name: 'Passo e Joelho', s: 7, a: 5, r: 18,
    anim: [[0, 'lncSobre'], [3, { p: 'lncChute', hip: [0, -82], ln: -4, fF: [24, -20] }, 'o'], [7, { p: 'lncJoelhoF', gh: 0.45 }, 'snap'], [12, 'lncJoelhoF'], [19, { p: 'lncJoelhoF', fF: [40, -10], gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 700], [9, 400], [13, 0]],
    hits: [{ f: 7, n: 5, seg: LNC_PERNA_Q, pad: 22, dmg: 48, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' }],
    ev: [[3, 'lncDeslizaFx']],
  },
  // salto com vara: dois passos, conto no chão, a haste dobra em arco e o desdobra numa voadora de dois pés; ele pousa
  // já com a lança de volta na guarda baixa
  KCF: {
    name: 'Salto com Vara', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'lncJoelhoF'], [1, { p: 'lncChute', fF: [30, -30] }, 'o'], [3, { p: 'lncChute', gh: 0.5 }, 'snap'], [7, { p: 'lncJoelhoF', fF: [30, -10] }, 'o'], [10, { p: 'lncJoelhoF', gh: 0.5 }, 'snap'],
      [14, 'lncVaraDobra', 'o'], [17, { p: 'lncVaraDobra', hip: [4, -70], ln: 10 }, 'sine'], [20, { p: 'lncVara', rot: -20 }, 'o'], [23, { p: 'lncVoadora', gh: 0.6 }, 'snap'], [29, 'lncVoadora'],
      [38, { p: 'lncPouso', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: LNC_PERNA_Q, pad: 24, dmg: 26, stun: 32, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 10, n: 3, seg: LNC_PERNA_Q, pad: 26, dmg: 30, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 23, n: 5, box: [0, -210, 220, 210], dmg: 74, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'lncSolaHit', sfx: 'lncVara', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[14, 'lncContoFx'], [17, 'lncVergaFx'], [20, 'lncVaraFx'], [23, 'lncArremessoFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 100, 620);
      if (!lncCanHold(F, O)) return;
      lncPin(M, F, O, f, 4, 22, 'hitMid');
      if (f >= 4 && f <= 13) { lncShove(F, O, 2.2); chaseTo(F, O, 100, 300); }
      if (f >= 14 && f <= 16) F.vx = 0;
      if (f === 17) F.vy = -600;
      if (f >= 17 && f <= 23) F.vx = F.face * 200;
    },
    cancel: ['X'], cw: [28, 48],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Conto no Tornozelo', s: 5, a: 4, r: 17,
    anim: [[0, 'lncCeifa'], [2, { p: 'lncCeifaW', hip: [-6, -48] }, 'o'], [5, { p: 'lncCeifa', hip: [8, -40], hF: [54, 36], gh: 0.5 }, 'snap'], [9, { p: 'lncCeifa', hip: [8, -40], hF: [54, 36] }], [16, { p: 'lncCeifaW', gh: 0 }, 'o'], [26, { p: 'ready', sa: 26 }, 'sine']],
    vel: [[0, 0], [2, 320], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: LNC_HASTE, pad: 18, dmg: 44, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'lncPancada', sfx: 'lncHaste' }],
    ev: [[5, 'lncCeifaFx']],
  },
  // rasteira e conto: rasteira de sola, gancho de calcanhar que tira o outro pé, e o conto desce de pé no chão AO LADO
  // da cabeça do rival caído (o susto é a reação lncSusto; quem bate é o tremor do piso)
  KCD: {
    name: 'Rasteira e Conto', s: 3, a: 23, r: 27, multi: true,
    anim: [
      [0, 'lncCeifa'], [1, { p: 'lncRasteira', fF: [40, 0] }, 'o'], [3, { p: 'lncRasteira', gh: 0.45 }, 'snap'], [7, { p: 'lncRasteira', hip: [4, -44], fF: [84, -14] }, 'o'], [10, { p: 'lncRasteira', hip: [-4, -46], ln: 22, fF: [44, -22], gh: 0.6 }, 'snap'],
      [14, { p: 'lncContoAlto', hip: [2, -70], hF: [36, -20] }, 'o'], [19, 'lncContoAlto', 'o'], [21, { p: 'lncContoAlto', hip: [6, -86], hF: [40, -44] }], [22, { p: 'lncContoBate', gh: 0.6 }, 'snap'], [30, 'lncContoBate'],
      [40, { p: 'lncContoBate', hip: [4, -72], ln: 10, gh: 0 }, 'o'], [53, { p: 'ready', sa: 26 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -80, 190, 80], dmg: 26, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -100], stop: 4, h: 'low', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 10, n: 3, box: [0, -90, 190, 90], dmg: 28, stun: 32, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'low', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 22, n: 4, box: [-10, -90, 230, 110], dmg: 76, stun: 36, bstun: 16, kb: [200, 0], akb: [160, -420], kd: true, stop: 10, h: 'low', fx: 'lncTremor', sfx: 'lncConto', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'lncCeifaFx'], [10, 'lncGanchoFx'], [22, 'lncTremorFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 620);
      if (!lncCanHold(F, O)) return;
      F.vx = 0;
      if (f >= 4 && f <= 10) lncPin(M, F, O, f, 4, 10, 'hitLow');
      // o gancho tirou o outro pé: ele fica deitado; o conto sobe e ele se assusta
      if (f >= 11 && f <= 21) lncHoldAt(O, F.x + F.face * 104, -14, 0.4, f >= 19 ? 'lncSusto' : 'knockdown');
    },
    cancel: ['X'], cw: [26, 48],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Pé na Vara', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'lncJoelho'], [2, { p: 'lncAgacha', sa: -92, sg: 120, sb: -1, gh: 0.3 }, 'o'], [6, { p: 'lncPeVara', gh: 0.5 }, 'snap'], [10, { p: 'lncPeVara', gh: 0.3 }], [18, { p: 'lncCai', gh: 0 }, 'o'], [28, 'lncCai']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1120, 260); },
    hits: [{ f: 6, n: 4, seg: LNC_PERNA, pad: 24, dmg: 48, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'high', fx: 'lncSolaHit', sfx: 'lncSola' }],
    ev: [[2, 'lncContoFx']],
  },
  // escada: o chute lança; ele sobe apoiado na vara, dois chutes no ar em degraus, solta, pousa primeiro e recebe o
  // rival com a Ponta ao Céu (o último acerto: rival no ar, a ponta ganha)
  KCU: {
    name: 'Escada', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'lncPeVara'], [1, { p: 'lncChute', fF: [30, -30] }, 'o'], [3, { p: 'lncPeVara', gh: 0.6 }, 'snap'], [7, { p: 'lncMastro2', fF: [30, -40] }, 'o'], [10, { p: 'lncMastro2', gh: 0.6 }, 'snap'],
      [13, { p: 'lncMastro2', fF: [20, -40], fB: [30, -50] }, 'o'], [16, { p: 'lncMastro2', fF: [20, -40], fB: [88, -70], gh: 0.6 }, 'snap'], [20, 'lncCai', 'o'], [26, 'lncBaixa', 'o'],
      [30, { p: 'lncPontaCeu', gh: 0.5, zap: 1 }, 'snap'], [36, 'lncPontaCeu'], [46, { p: 'lncPontaCeu', hF: [40, -20], sa: -40, zap: 0, gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: LNC_PERNA_Q, pad: 28, dmg: 24, stun: 30, kb: [20, -300], akb: [20, -300], stop: 4, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 10, n: 2, box: [-20, -230, 210, 290], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 16, n: 2, box: [-20, -230, 210, 290], dmg: 22, stun: 30, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 30, n: 4, seg: LNC_TODA, pad: 32, dmg: 62, stun: 36, kb: [120, -900], akb: [120, -900], stop: 10, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', big: 2, lncTip: true },
    ],
    lncUp: [30, 36],
    ev: [[7, 'lncContoFx'], [10, 'lncDegrauFx'], [16, 'lncDegrauFx'], [30, 'lncErgueFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 560);
      if (!lncCanHold(F, O)) return;
      // sobe pela vara com o rival na frente
      if (f >= 4 && f <= 18) { lncGoTo(F, F.x, lerp(F.y, -150, 0.22)); lncHoldAt(O, F.x + F.face * 78, F.y - 96, 0.6, 'airHit'); }
      // solta e pousa primeiro; o rival fica lá em cima um instante e cai na ponta
      if (f >= 19 && f <= 26) lncGoTo(F, F.x, lerp(F.y, 0, 0.45));
      if (f >= 19 && f <= 29) lncHoldAt(O, F.x + F.face * 80, lerp(-270, -150, Ease.i2((f - 18) / 11)), 0.6, 'airHit');
      if (f >= 27) F.vx = 0;
    },
    cancel: ['X'], cw: [34, 52],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Calcanhar de Volta', s: 6, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'lncCalcW', turn: 2.5 }, 'i2'], [6, { p: 'lncCalc', turn: 3, fB: [-100, -80], gh: 0.45 }, 'snap'], [10, { p: 'lncCalc', turn: 3.1, fB: [-100, -80], gh: 0.3 }], [18, { p: 'ready', turn: 4, gh: 0 }, 'o'], [28, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [2, 900], [6, 200], [8, 0]],
    hits: [{ f: 6, n: 4, seg: ['hip', 'kB', 'fB'], pad: 26, dmg: 50, stun: 24, bstun: 15, kb: [0, 0], pullTo: 96, stop: 5, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' }],
  },
  // meia-volta: coice de costas; o giro continua e a haste vem inteira na horizontal, com o corpo atrás dela; conto no
  // estômago; a ponta para a um dedo da garganta do rival, SEGURA 6 quadros (pausa viva), e um piparote de pulso o derruba
  KCB: {
    name: 'Meia-Volta', s: 3, a: 32, r: 25, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [1, { p: 'lncCalcW', turn: 0.5 }, 'i2'], [3, { p: 'lncCalc', turn: 1, gh: 0.6 }, 'snap'], [7, { p: 'lncGiro', turn: 1.5, hF: [30, -10], sa: -180 }, 'o'],
      [11, { p: 'lncGiro', turn: 2, hF: [44, -6], sa: -360, gh: 0.6 }, 'snap'], [14, { p: 'lncVolta', hip: [0, -72], sa: -470 }, 'o'], [17, { p: 'lncVolta', sa: -548, gh: 0.5 }, 'snap'],
      [20, { p: 'lncRecolhe', sa: -354 }, 'o'], [22, { p: 'lncGarganta', sa: -370, zap: 1 }, 'snap'], [28, { p: 'lncGarganta', hF: [53, -18], sa: -370, zap: 1 }], [30, { p: 'lncGarganta', hF: [50, -22], sa: -376, zap: 1 }, 'o'],
      [31, { p: 'lncGarganta', hF: [54, -10], sa: -352, gh: 0.5, zap: 1 }, 'snap'], [37, { p: 'lncGarganta', hF: [54, -10], sa: -352, gh: 0.3 }], [46, { p: 'lncEstoca', sa: -356, zap: 0, gh: 0 }, 'o'], [60, { p: 'ready', sa: -334 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: ['hip', 'kB', 'fB'], pad: 24, dmg: 26, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'lncSolaHit', sfx: 'lncSola' },
      { f: 11, n: 3, seg: LNC_TODA, pad: 18, dmg: 24, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' },
      { f: 17, n: 3, seg: LNC_HASTE, pad: 20, dmg: 26, stun: 36, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 4, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste' },
      { f: 31, n: 4, seg: LNC_PONTA, pad: 20, dmg: 60, stun: 36, bstun: 16, kb: [300, 0], akb: [300, -300], kd: true, stop: 10, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', big: 2, lncTip: true },
    ],
    noPush: [4, 31],
    ev: [[11, 'lncHasteFx'], [17, 'lncHasteFx'], [22, 'lncGargantaFx'], [31, 'lncPiparoteFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (!lncCanHold(F, O)) return;
      F.vx = 0;
      lncPin(M, F, O, f, 4, 30, f >= 22 ? 'hitHigh' : 'hitMid');
      // a haste o empurra até a distância da ponta: ela vai parar na garganta dele
      if (f >= 12 && f <= 21 && O.y >= -2) lncAfasta(F, O, f < 18 ? 130 : 186, 0.3);
    },
    cancel: ['X'], cw: [35, 54],
  },
});
