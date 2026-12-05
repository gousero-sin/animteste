// Ceifador de Sangue — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Peças visuais em
// fx/reaper-combo.js. Todos os combos fluidos têm ao menos um corte de lâmina; o último corte bebe em dobro (`cefFim`)
// e nenhum colhe sozinho (colher é decisão do jogador).
// Leve: → Eito Aberto (anda ceifando e o giro inteiro do corpo manda para a parede); ↓ Sete Palmos (ajoelha o rival,
// risca a cova em volta dele e a Ceifada o deita dentro); ↑ Joeira (joga o rival para cima com a pá, duas vezes, e o
// gume o leva na terceira); ← Volta do Coveiro (gira em volta do cabo fincado e sai do outro lado).
// Chute: parado Terra Batida (quatro botas e a pá de chapa); → Carreira de Cova (a lâmina cai de ponta e trava o passo
// dele); ↓ Pá de Cal (a pá levanta o rival na nuvem branca); ↑ Espantalho (o rival deitado no cabo, braços abertos);
// ← Meia-Volta do Restolho (o calcanhar prende o tornozelo e ele troca de lado girando na foice fincada).
'use strict';

// leva o rival preso de pé até ficar a `gap` dele
function cefAfasta(F, O, gap, k) { O.x = lerp(O.x, clamp(F.x + F.face * gap, -cefLim(), cefLim()), k); }

Object.assign(CEF_DEF.poses, cefPoses({
  // ---------- etapas 2 ----------
  cefLF2: cefMira({ hip: [24, -64], ln: 30, hd: -2, hB: [-30, 26], fF: [70, 0], fB: [-44, 0] }, -64, [170, -116]),
  cefLD2: cefMira({ hip: [10, -40], ln: 28, hd: 4, hB: [-24, 26], fF: [50, 0], fB: [-40, -4] }, 94, [150, -24], { aux: 1 }),
  cefLU2: cefMira({ hip: [0, -92], ln: 0, hd: -18, hB: [-24, 10], fF: [16, -40], fB: [-16, -22] }, 50, [118, -150], { aux: 1 }),
  // Volta do Dorso: o cabo deitado e o dorso sem fio bate de lado
  cefLB2: { hip: [10, -74], ln: 18, hd: 0, hF: [40, -10], hB: [-24, 24], fF: [50, 0], fB: [-42, 0], sa: -150, sg: 120 },
  cefChute2: { hip: [4, -84], ln: -18, hd: 4, hF: [14, 0], hB: [-30, 14], fF: [-10, 0], fB: [84, -56], sa: -96, sg: 116 },
  cefCarreira: { hip: [16, -86], ln: -10, hd: 0, hF: [-12, 4], hB: [-30, 16], fF: [96, -50], fB: [-10, 0], sa: 176, sg: 26, aux: 1 },
  cefPaCal: { hip: [10, -40], ln: 40, hd: 4, hF: [-20, 20], hB: [-36, 20], fF: [92, -24], fB: [-30, 0], sa: 180, sg: 30 },
  cefSubida: { hip: [10, -100], ln: -20, hd: -12, hF: [10, -20], hB: [-30, 20], fF: [70, -90], fB: [-6, -30], sa: -100, sg: 70 },
  cefCalcanhar: { hip: [6, -80], ln: 36, hd: 16, hF: [34, 20], hB: [8, 36], fF: [36, 0], fB: [-106, -60], sa: -78, sg: 92, turn: 1 },
  // ---------- combos ----------
  // Eito Aberto: o giro inteiro do corpo, o manto aberto (turn 1 no meio do giro)
  cefGiro: cefMira({ hip: [18, -64], ln: 28, hd: 0, hB: [-30, 26], fF: [64, 0], fB: [-46, 0] }, -64, [176, -118]),
  // Sete Palmos: a ponta riscando o chão em volta dele
  cefRisca: cefMira({ hip: [10, -70], ln: 30, hd: 16, hB: [-24, 26], fF: [50, 0], fB: [-42, 0] }, 20, [124, -8]),
  // Joeira: a pá deitada sob o rival (de chapa) e o gume que passa na horizontal
  cefPeneira: cefMira({ hip: [10, -66], ln: 10, hd: -20, hB: [-24, 20], fF: [50, 0], fB: [-42, 0] }, 70, [120, -190], { aux: 1 }),
  // Volta do Coveiro: o conto fincado e ele girando em volta do cabo, como num mastro
  cefMastro: { hip: [30, -84], ln: -4, hd: 0, hF: [30, -40], hB: [20, -20], sb: 120, fF: [60, -30], fB: [20, -40], sa: -96, sg: 150 },
  // Carreira de Cova: a foice largada (ela cai de ponta à frente do rival; o aparelho a desenha)
  cefSemFoice: { hip: [10, -84], ln: 10, hd: 0, hF: [30, 30], hB: [-26, 20], fF: [40, 0], fB: [-40, 0], spear: 0 },
  cefChuteCabo: { hip: [14, -90], ln: -24, hd: 6, hF: [20, 10], hB: [-30, 14], fF: [100, -70], fB: [-6, 0], spear: 0 },
  // Espantalho: o cabo atrás dos ombros do rival, ele carregado deitado em cima
  cefCarrega: { hip: [0, -92], ln: -14, hd: -10, hF: [30, -50], hB: [14, -54], sb: 40, fF: [20, -30], fB: [-14, -20], sa: 0, sg: 70 },
  cefSaida: cefMira({ hip: [0, -90], ln: 24, hd: 0, hB: [-24, 20], fF: [14, -40], fB: [-20, -24] }, -60, [140, -140]),
  // Meia-Volta do Restolho: o calcanhar prende o tornozelo, ele gira sobre a foice fincada
  cefGiraFoice: { hip: [20, -96], ln: -4, hd: 0, hF: [20, -44], hB: [8, -24], sb: 120, fF: [70, -40], fB: [40, -30], sa: -92, sg: 150 },
}));

Object.assign(MOVES.reaper, {
  // ================= etapas 2 =================
  LF2: {
    name: 'Segundo Eito', s: 6, a: 3, r: 15,
    anim: [[0, 'cefLF'], [3, { p: 'cefL1W', hip: [0, -76] }, 'o'], [6, { p: 'cefLF2', gh: 0.6 }, 'snap'], [9, 'cefLF2'], [16, { p: 'cefLF2', hip: [14, -70], ln: 20, gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 600], [6, 200], [9, 0]],
    script(M, F, O, f) { if (f <= 6 && !F.connected) cefChase(F, O, 150, 640); },
    hits: [{ f: 6, n: 3, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 41, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[2, 'cefPisaFx'], [6, 'cefFioFx']],
  },
  LD2: {
    name: 'Rapa de Joelhos', s: 5, a: 3, r: 16,
    anim: [[0, 'cefLD'], [3, { p: 'cefLDW', hip: [0, -44] }, 'o'], [5, { p: 'cefLD2', gh: 0.5 }, 'snap'], [8, 'cefLD2'], [16, { p: 'cefLD2', hip: [6, -46], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [5, 0]],
    script(M, F, O, f) { if (f <= 5 && !F.connected) cefChase(F, O, 140, 480); },
    hits: [{ f: 5, n: 3, seg: CEF_LAM, pad: CEF_PAD, dmg: 36, stun: 20, bstun: 11, kb: [120, 0], stop: 4, h: 'low', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true }],
    ev: [[5, 'cefRestolhoFx']],
  },
  LU2: {
    name: 'Salto do Gume', s: 7, a: 4, r: 16, landEnds: true, landLag: 8,
    anim: [[0, 'cefLU'], [3, { p: 'cefRise', sa: 90 }, 'o'], [7, { p: 'cefLU2', gh: 0.6 }, 'snap'], [11, 'cefLU2'], [20, { p: 'cefFall', gh: 0 }, 'sine'], [27, 'cefFall']],
    impulse: [[2, -1050]],
    script(M, F, O, f) { if (f === 2) cefSaltaAtras(F, O, -1050, 520); },
    hits: [{ f: 7, n: 4, seg: CEF_LAM, pad: CEF_PAD, dmg: 41, stun: 24, kb: [80, -600], akb: [100, -620], stop: 5, h: 'high', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true, jp: 0 }],
    ev: [[7, 'cefFioFx']],
  },
  LB2: {
    name: 'Volta do Dorso', s: 6, a: 3, r: 16,
    anim: [[0, 'cefLB'], [3, { p: 'cefLB2', sa: -200 }, 'o'], [6, { p: 'cefLB2', gh: 0.5 }, 'snap'], [9, 'cefLB2'], [16, { p: 'cefLB2', sa: -120, gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 220], [6, 0]],
    hits: [{ f: 6, n: 3, seg: CEF_CABO, pad: 18, dmg: 38, stun: 20, bstun: 11, kb: [260, 0], stop: 5, h: 'mid', fx: 'cefConto', sfx: 'cefConto' }],
    ev: [[6, 'cefContoFx']],
  },
  K2: {
    name: 'Segunda Sola', s: 6, a: 4, r: 15,
    anim: [[0, 'cefSola'], [3, { p: 'cefSolaW', fB: [-10, -40] }, 'o'], [6, { p: 'cefChute2', gh: 0.5 }, 'snap'], [10, 'cefChute2'], [16, { p: 'cefSolaW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 200], [6, 0]],
    hits: [{ f: 6, n: 4, seg: CEF_CALC, pad: 20, dmg: 47, stun: 20, bstun: 12, kb: [320, 0], stop: 5, h: 'mid', fx: 'cefSola', sfx: 'cefSola' }],
    ev: [[6, 'cefPoeiraFx']],
  },
  KF2: {
    name: 'Sola em Carreira', s: 7, a: 4, r: 16,
    anim: [[0, 'cefSolaAv'], [3, { p: 'cefDash', gh: 0.4 }, 'o'], [7, { p: 'cefCarreira', gh: 0.5 }, 'snap'], [11, 'cefCarreira'], [18, { p: 'cefSolaW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [1, 760], [7, 300], [10, 0]],
    script(M, F, O, f) { if (f <= 7 && !F.connected) cefChase(F, O, 120, 760); },
    hits: [{ f: 7, n: 4, seg: CEF_PERNA, pad: 22, dmg: 50, stun: 20, bstun: 12, kb: [400, 0], stop: 6, h: 'mid', fx: 'cefSola', sfx: 'cefSola' }],
    ev: [[1, 'cefPisaFx'], [7, 'cefPoeiraFx']],
  },
  // pega o rival derrubado pela rasteira antes de ele cair: a caixa vai do chão até a cintura
  KD2: {
    name: 'Pá de Cal', s: 6, a: 5, r: 18,
    anim: [[0, 'cefRasteira'], [3, { p: 'cefRasteiraW', hip: [4, -40] }, 'o'], [6, { p: 'cefPaCal', gh: 0.5 }, 'snap'], [11, 'cefPaCal'], [18, { p: 'cefRasteiraW', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 0]],
    script(M, F, O, f) { if (f <= 6 && !F.connected) cefChase(F, O, 120, 520); },
    hits: [{ f: 6, n: 5, seg: CEF_PERNA_Q, pad: 26, dmg: 45, stun: 22, bstun: 12, kb: [160, -300], akb: [160, -420], stop: 5, h: 'low', fx: 'cefSola', sfx: 'cefTerra' }],
    ev: [[6, 'cefCalFx']],
  },
  KU2: {
    name: 'Subida do Coveiro', s: 6, a: 5, r: 16, landEnds: true, landLag: 8,
    anim: [[0, 'cefJoelho'], [3, { p: 'cefRise', fF: [30, -50] }, 'o'], [6, { p: 'cefSubida', gh: 0.5 }, 'snap'], [11, 'cefSubida'], [20, { p: 'cefFall', gh: 0 }, 'sine'], [27, 'cefFall']],
    script(M, F, O, f) { if (f === 1) cefSaltaAtras(F, O, -1000, 480); },
    hits: [{ f: 6, n: 5, seg: CEF_PERNA_Q, pad: 24, dmg: 47, stun: 24, kb: [80, -700], akb: [100, -700], stop: 5, h: 'high', fx: 'cefSola', sfx: 'cefSola', jp: 0 }],
  },
  KB2: {
    name: 'Calcanhar de Enxada', s: 7, a: 4, r: 17,
    anim: [[0, 'cefCoice'], [3, { p: 'cefCoiceW', fB: [-40, -40], turn: 1 }, 'o'], [7, { p: 'cefCalcanhar', gh: 0.5 }, 'snap'], [11, 'cefCalcanhar'], [18, { p: 'cefCoiceW', turn: 2, gh: 0 }, 'o'], [28, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 120], [7, 0]],
    hits: [{ f: 7, n: 4, seg: CEF_CALC, pad: 22, dmg: 45, stun: 20, bstun: 12, kb: [340, 0], stop: 6, h: 'mid', fx: 'cefSola', sfx: 'cefSola' }],
    ev: [[7, 'cefPoeiraFx']],
  },

  // ================= combos fluidos de leve =================
  // Eito Aberto: esquerda, direita, esquerda, um passo por corte, a lâmina rente à cintura; o quarto é o giro inteiro
  LCF: {
    name: 'Eito Aberto', s: 2, a: 28, r: 24, multi: true,
    anim: [
      // cada corte segura a pose nos dois quadros ativos (a caixa é a lâmina desenhada)
      [0, 'cefLF'], [1, { p: 'cefL1W', hip: [4, -76] }, 'o'], [2, { p: 'cefLF', gh: 0.6 }, 'snap'], [3, 'cefLF'], [6, { p: 'cefHFW', sa: -140 }, 'o'], [8, { p: 'cefHF2', gh: 0.6 }, 'snap'], [9, 'cefHF2'],
      [12, { p: 'cefL1W', hip: [6, -76] }, 'o'], [14, { p: 'cefLF2', gh: 0.6 }, 'snap'], [15, 'cefLF2'], [18, { p: 'cefHFW', turn: 0.5 }, 'o'], [22, { p: 'cefHFW', sa: -170, turn: 1 }, 'l'],
      [26, { p: 'cefGiro', turn: 2, gh: 0.9 }, 'snap'], [30, { p: 'cefGiro', turn: 2, gh: 0.5 }], [40, { p: 'cefHSai', turn: 2, sa: 60, gh: 0 }, 'o'], [54, { p: 'ready', turn: 2 }, 'sine']],
    hits: [
      { f: 2, n: 2, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 25, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 8, n: 2, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 25, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 14, n: 2, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 27, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 26, n: 4, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 61, stun: 36, bstun: 16, kb: [900, -240], akb: [900, -260], wb: true, stop: 10, h: 'mid', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 2, cefLam: true, cefFim: true },
    ],
    noPush: [3, 25],
    ev: [[2, 'cefEitoFx'], [8, 'cefEitoFx'], [14, 'cefEitoFx'], [22, 'cefMantoFx'], [26, 'cefArcoFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 140, 600);
      if (!cefCanHold(F, O, f, 3, 25)) return;
      cefPin(M, F, O, f, 3, 25, 'hitMid');
      // um passo por corte: ele anda e o rival recua no mesmo compasso
      if ((f >= 3 && f <= 6) || (f >= 9 && f <= 12) || (f >= 15 && f <= 18)) { F.vx = F.face * 360; cefShove(F, O, 6); } else F.vx = 0;
      if (f >= 3 && f <= 25) cefAfasta(F, O, 150, 0.25);
    },
    cancel: ['X'], cw: [30, 48],
  },
  // Sete Palmos: rapa-canela que ajoelha; a ponta risca a cova em quatro estocadas; a Ceifada de cima o deita dentro
  LCD: {
    name: 'Sete Palmos', s: 2, a: 30, r: 24, multi: true,
    anim: [
      [0, 'cefLD'], [1, 'cefLDW', 'o'], [2, { p: 'cefLD', gh: 0.6 }, 'snap'], [3, 'cefLD'], [6, { p: 'cefRisca', sa: 10 }, 'o'], [8, { p: 'cefRisca', gh: 0.4 }, 'snap'], [11, { p: 'cefRisca', sa: 10, hip: [16, -72] }, 'o'],
      [13, { p: 'cefRisca', gh: 0.4, hip: [16, -72] }, 'snap'], [16, { p: 'cefRisca', sa: 10, hip: [4, -72] }, 'o'], [18, { p: 'cefRisca', gh: 0.4, hip: [4, -72] }, 'snap'],
      [20, { p: 'cefRisca', sa: 10 }, 'o'], [22, { p: 'cefRisca', gh: 0.4 }, 'snap'], [26, { p: 'cefHW', gh: 0.2 }, 'o'], [30, { p: 'cefH', gh: 0.8, hip: [18, -60] }, 'snap'], [36, 'cefH'],
      [44, { p: 'cefHSai', sa: 40, gh: 0 }, 'o'], [56, 'ready', 'sine']],
    hits: [
      { f: 2, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 32, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 8, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 7, stun: 30, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'cefRisco', sfx: 'cefSilvo', cefLam: true },
      { f: 13, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 7, stun: 30, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'cefRisco', sfx: 'cefSilvo', cefLam: true },
      { f: 18, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 7, stun: 30, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'cefRisco', sfx: 'cefSilvo', cefLam: true },
      { f: 22, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 7, stun: 30, bstun: 8, kb: [0, 0], stop: 2, h: 'low', fx: 'cefRisco', sfx: 'cefSilvo', cefLam: true },
      { f: 30, n: 4, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 75, stun: 40, bstun: 16, kb: [160, 300], akb: [160, 900], gb: true, kd: true, stop: 10, h: 'high', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 2, cefLam: true, cefFim: true },
    ],
    noPush: [3, 29],
    ev: [[2, 'cefRestolhoFx'], [8, 'cefCovaRiscoFx', { n: 0 }], [13, 'cefCovaRiscoFx', { n: 1 }], [18, 'cefCovaRiscoFx', { n: 2 }], [22, 'cefCovaRiscoFx', { n: 3 }], [30, 'cefArcoFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 130, 560);
      if (!cefCanHold(F, O, f, 3, 29)) return;
      F.vx = 0;
      // o rival ajoelha (a rapa-canela) e fica dentro do retângulo
      cefPin(M, F, O, f, 3, 29, 'hitLow');
      if (f >= 3 && f <= 29) cefAfasta(F, O, 138, 0.3);
    },
    cancel: ['X'], cw: [32, 50],
  },
  // Joeira: corte que ergue; com a pá deitada ele joga o rival para cima duas vezes; na terceira, o gume na horizontal
  LCU: {
    name: 'Joeira', s: 2, a: 34, r: 22, multi: true,
    anim: [
      [0, 'cefLU'], [1, 'cefLUW', 'o'], [2, { p: 'cefLU', gh: 0.6 }, 'snap'], [8, { p: 'cefPeneira', sa: 90 }, 'o'], [12, { p: 'cefPeneira', gh: 0.5 }, 'snap'], [18, { p: 'cefPeneira', sa: 96 }, 'o'],
      [24, { p: 'cefPeneira', gh: 0.5 }, 'snap'], [30, { p: 'cefHFW', sa: -160 }, 'o'], [36, { p: 'cefH', hip: [10, -76], ln: 10, gh: 0.9 }, 'snap'], [42, 'cefH'], [50, { p: 'cefHSai', sa: 40, gh: 0 }, 'o'], [58, 'ready', 'sine']],
    hits: [
      { f: 2, n: 3, seg: CEF_LAM, pad: CEF_PAD, dmg: 27, stun: 34, bstun: 10, kb: [20, -500], akb: [20, -500], stop: 4, h: 'high', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true, jp: 0 },
      { f: 12, n: 2, seg: CEF_PA, pad: 30, dmg: 16, stun: 34, bstun: 8, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'cefPa', sfx: 'cefConto', jp: 0 },
      { f: 24, n: 2, seg: CEF_PA, pad: 30, dmg: 16, stun: 34, bstun: 8, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'cefPa', sfx: 'cefConto', jp: 0 },
      { f: 36, n: 4, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 72, stun: 40, bstun: 16, kb: [700, -620], akb: [700, -620], stop: 10, h: 'high', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 2, cefLam: true, cefFim: true },
    ],
    noPush: [3, 35],
    ev: [[2, 'cefFioFx'], [12, 'cefJoeiraFx'], [24, 'cefJoeiraFx'], [36, 'cefArcoFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 120, 560);
      if (!cefCanHold(F, O, f, 3, 35)) return;
      F.vx = 0;
      // dois quiques no ar (12 quadros cada), de costas, como o grão na peneira; na terceira subida ele fica na altura do gume
      const x = F.x + F.face * 124;
      if (f >= 3 && f <= 12) cefHoldAt(O, x, lerp(-60, -150, Ease.o((f - 3) / 9)), 0.5, 'cefJoeira');
      else if (f > 12 && f <= 24) cefHoldAt(O, x, -150 - Math.sin(Math.PI * (f - 12) / 12) * 90, 0.5, 'cefJoeira');
      else if (f > 24 && f <= 35) cefHoldAt(O, x, -150 - Math.sin(Math.PI * Math.min(1, (f - 24) / 12)) * 70, 0.5, 'cefJoeira');
    },
    cancel: ['X'], cw: [38, 52],
  },
  // Volta do Coveiro: rapa que recua; finca o conto, gira em volta do cabo e sai do outro lado; o revés nas costas dele
  LCB: {
    name: 'Volta do Coveiro', s: 2, a: 28, r: 24, multi: true,
    anim: [
      [0, 'cefLB'], [1, 'cefLBW', 'o'], [2, { p: 'cefLB', gh: 0.6 }, 'snap'], [8, { p: 'cefMastro', gh: 0.2 }, 'o'], [12, { p: 'cefMastro', turn: 0.3, gh: 0.5 }, 'l'],
      // ele passa para o outro lado de perfil (turn 0,5) e termina a volta de frente para o rival
      [16, { p: 'cefMastro', turn: 0.5, gh: 0.6 }, 'l'], [20, { p: 'cefLBW', turn: 0 }, 'o'], [24, { p: 'cefLB', gh: 0.6 }, 'snap'],
      [26, 'cefL2W', 'o'], [30, { p: 'cefL2', gh: 0.8 }, 'snap'], [40, { p: 'cefL2', gh: 0 }], [54, 'ready', 'sine']],
    hits: [
      { f: 2, n: 3, seg: CEF_LAM, pad: CEF_PAD, dmg: 29, stun: 32, bstun: 10, kb: [0, 0], pullTo: 100, stop: 4, h: 'mid', fx: 'cefCorte', sfx: 'cefPoda', cefLam: true },
      { f: 24, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 27, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 30, n: 4, box: [-10, -190, 200, 180], dmg: 72, stun: 36, bstun: 16, kb: [880, -260], akb: [880, -280], wb: true, stop: 10, h: 'mid', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 2, cefLam: true, cefFim: true },
    ],
    noPush: [4, 29],
    ev: [[2, 'cefFioFx'], [8, 'cefContoFx'], [12, 'cefMastroFx'], [24, 'cefFioFx'], [30, 'cefArcoFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 120, 560);
      if (!cefCanHold(F, O, f, 3, 29)) return;
      cefPin(M, F, O, f, 3, 29, 'hitMid');
      // gira em volta do cabo e sai do outro lado; a lâmina arrasta o rival meia-volta
      if (f === 16) crossUp(M, F, O, 120, 'cefTroca');
      if (f >= 8 && f < 16) F.vy = 0;
      if (f >= 17 && f <= 29) { cefFaceO(F, O); F.vx = 0; cefAfasta(F, O, 130, 0.3); }
      if (f < 16) F.vx = 0;
    },
    cancel: ['X'], cw: [32, 50],
  },

  // ================= combos fluidos de chute =================
  // Terra Batida: quatro botas no ritmo de quem soca a terra (baixo, baixo, médio, alto); o gume passa e a pá de chapa
  // bate no peito
  KC: {
    name: 'Terra Batida', s: 2, a: 30, r: 22, multi: true,
    anim: [
      [0, 'cefSola'], [1, { p: 'cefSolaW', fF: [40, -20] }, 'o'], [2, { p: 'cefSola', fF: [90, -16], gh: 0.5 }, 'snap'], [6, { p: 'cefSolaW', fF: [40, -20] }, 'o'], [8, { p: 'cefSola', fF: [92, -14], gh: 0.5 }, 'snap'],
      [12, 'cefSolaW', 'o'], [14, { p: 'cefSola', gh: 0.5 }, 'snap'], [18, { p: 'cefSolaW', fF: [30, -70] }, 'o'], [20, { p: 'cefSola', fF: [74, -100], hip: [-6, -88], gh: 0.5 }, 'snap'],
      [24, { p: 'cefL1W', hip: [-4, -78] }, 'o'], [26, { p: 'cefL1', gh: 0.5 }, 'snap'], [27, 'cefL1'], [28, { p: 'cefHUW', sa: 80 }, 'o'], [30, { p: 'cefHU', sa: 20, gh: 0.8 }, 'snap'], [40, { p: 'cefHU', sa: 20, gh: 0 }], [54, 'ready', 'sine']],
    hits: [
      { f: 2, n: 2, seg: CEF_PERNA, pad: 22, dmg: 20, stun: 30, bstun: 8, kb: [0, 0], stop: 3, h: 'low', fx: 'cefSola', sfx: 'cefPisa' },
      { f: 8, n: 2, seg: CEF_PERNA, pad: 22, dmg: 20, stun: 30, bstun: 8, kb: [0, 0], stop: 3, h: 'low', fx: 'cefSola', sfx: 'cefPisa' },
      { f: 14, n: 2, seg: CEF_PERNA, pad: 22, dmg: 23, stun: 30, bstun: 8, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefSola', sfx: 'cefSola' },
      { f: 20, n: 2, seg: CEF_PERNA, pad: 24, dmg: 25, stun: 30, bstun: 8, kb: [0, 0], stop: 4, h: 'high', fx: 'cefSola', sfx: 'cefSola' },
      { f: 26, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 11, stun: 30, bstun: 8, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true, cefFim: true },
      { f: 30, n: 3, seg: CEF_PA, pad: 32, dmg: 54, stun: 36, bstun: 16, kb: [860, -220], akb: [860, -240], wb: true, stop: 10, h: 'mid', fx: 'cefPa', sfx: 'cefPa', big: 2 },
    ],
    noPush: [3, 29],
    ev: [[2, 'cefCalFx'], [8, 'cefCalFx'], [14, 'cefCalFx'], [20, 'cefCalFx'], [26, 'cefFioFx'], [30, 'cefPaFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 100, 560);
      if (!cefCanHold(F, O, f, 3, 29)) return;
      F.vx = 0;
      cefPin(M, F, O, f, 3, 29, 'hitMid');
      if (f >= 3 && f <= 29) cefAfasta(F, O, 112, 0.3);
    },
    cancel: ['X'], cw: [32, 50],
  },
  // Carreira de Cova: três solas correndo com a foice deitada nas costas; na terceira ele solta a lâmina, que cai de ponta
  // na frente do rival e trava o passo dele; a quarta sola entra no peito por cima do cabo e a foice volta à mão no recuo
  KCF: {
    name: 'Carreira de Cova', s: 2, a: 30, r: 24, multi: true,
    anim: [
      [0, 'cefSolaAv'], [1, { p: 'cefDash', gh: 0.3 }, 'o'], [2, { p: 'cefCarreira', gh: 0.5 }, 'snap'], [6, { p: 'cefDash', gh: 0.3 }, 'o'], [8, { p: 'cefCarreira', gh: 0.5 }, 'snap'],
      [12, { p: 'cefDash', gh: 0.3 }, 'o'], [14, { p: 'cefCarreira', gh: 0.5 }, 'snap'], [16, { p: 'cefSemFoice', hF: [40, -30] }, 'o'], [20, 'cefSemFoice'],
      [24, { p: 'cefSemFoice', fF: [30, -60] }, 'o'], [28, { p: 'cefChuteCabo', gh: 0.8 }, 'snap'], [36, 'cefChuteCabo'], [44, { p: 'cefRecuo', spear: 1, gh: 0 }, 'o'], [56, 'ready', 'sine']],
    hits: [
      { f: 2, n: 2, seg: CEF_PERNA, pad: 22, dmg: 23, stun: 30, bstun: 8, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefSola', sfx: 'cefSola' },
      { f: 8, n: 2, seg: CEF_PERNA, pad: 22, dmg: 23, stun: 30, bstun: 8, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefSola', sfx: 'cefSola' },
      { f: 14, n: 2, seg: CEF_PERNA, pad: 22, dmg: 25, stun: 30, bstun: 8, kb: [0, 0], stop: 3, h: 'mid', fx: 'cefSola', sfx: 'cefSola' },
      // a lâmina que cai de ponta à frente dele (caixa no mundo à frente do rival)
      { f: 20, n: 3, box: [120, -170, 70, 170], dmg: 18, stun: 32, bstun: 8, kb: [0, 0], stop: 4, h: 'high', fx: 'cefCorte', sfx: 'cefCrava', cefLam: true, cefFim: true },
      { f: 28, n: 4, seg: CEF_PERNA_Q, pad: 26, dmg: 59, stun: 36, bstun: 16, kb: [900, -220], akb: [900, -240], wb: true, stop: 10, h: 'mid', fx: 'cefSola', sfx: 'cefSola', big: 2 },
    ],
    noPush: [3, 27],
    ev: [[2, 'cefPisaFx'], [8, 'cefPisaFx'], [14, 'cefPisaFx'], [16, 'cefLargaFx'], [20, 'cefCravaFx'], [28, 'cefPoeiraFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 110, 640);
      if (!cefCanHold(F, O, f, 3, 27)) return;
      cefPin(M, F, O, f, 3, 27, 'hitMid');
      // correndo atrás do rival que recua a cada sola
      if (f >= 3 && f <= 14) { F.vx = F.face * 300; cefShove(F, O, 5); } else F.vx = 0;
      if (f >= 15 && f <= 27) cefAfasta(F, O, 112, 0.3);
    },
    cancel: ['X'], cw: [32, 50],
  },
  // Pá de Cal: rasteira; a lâmina de pá levanta o rival junto com um punhado de cal e ele chuta o corpo na nuvem branca
  KCD: {
    name: 'Pá de Cal', s: 2, a: 30, r: 24, multi: true,
    anim: [
      [0, 'cefRasteira'], [1, 'cefRasteiraW', 'o'], [2, { p: 'cefRasteira', gh: 0.5 }, 'snap'], [6, { p: 'cefHUW', sa: 120 }, 'o'], [10, { p: 'cefHU', gh: 0.6 }, 'snap'],
      [16, { p: 'cefSolaW', fF: [30, -60] }, 'o'], [19, { p: 'cefChute2', fB: [80, -90], gh: 0.5 }, 'snap'], [24, { p: 'cefSolaW', fF: [30, -70] }, 'o'], [28, { p: 'cefSola', fF: [80, -96], gh: 0.8 }, 'snap'], [38, 'cefSola'], [54, 'ready', 'sine']],
    hits: [
      { f: 2, n: 3, seg: CEF_PERNA_Q, pad: 22, dmg: 29, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'cefSola', sfx: 'cefTerra' },
      { f: 10, n: 3, seg: CEF_LAM, pad: CEF_PAD, dmg: 29, stun: 34, bstun: 10, kb: [20, -420], akb: [20, -420], stop: 5, h: 'mid', fx: 'cefCal', sfx: 'cefCal', cefLam: true, cefFim: true, jp: 0 },
      { f: 19, n: 3, seg: CEF_CALC, pad: 26, dmg: 25, stun: 34, bstun: 10, kb: [0, -10], akb: [0, -10], stop: 4, h: 'high', fx: 'cefSola', sfx: 'cefSola', jp: 0 },
      { f: 28, n: 4, seg: CEF_PERNA_Q, pad: 28, dmg: 63, stun: 36, bstun: 16, kb: [700, -400], akb: [700, -420], stop: 10, h: 'high', fx: 'cefSola', sfx: 'cefSola', big: 2 },
    ],
    noPush: [3, 27],
    ev: [[2, 'cefRestolhoFx'], [10, 'cefCalNuvemFx'], [19, 'cefCalFx'], [28, 'cefPoeiraFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 110, 560);
      // no quadro 10 (a pá levanta) ninguém segura: o rival não volta ao quadro anterior
      if (!(f === 10 ? cefCanHold(F, O) : cefCanHold(F, O, f, 3, 27))) return;
      F.vx = 0;
      // o rival sobe curto na nuvem e fica na altura das botas
      if (f >= 3 && f <= 9) cefPin(M, F, O, f, 3, 9, 'hitLow');
      if (f >= 11 && f <= 27) cefHoldAt(O, F.x + F.face * 112, lerp(-50, -110, Math.min(1, (f - 11) / 8)), 0.5, 'airHit');
    },
    cancel: ['X'], cw: [32, 50],
  },
  // Espantalho: joelho que lança; o cabo passa por trás dos ombros do rival no ar e ele é carregado deitado, braços
  // abertos (cefEspantalho, 14 quadros); meia-volta e a lâmina, que ficou atrás, corta na saída
  KCU: {
    name: 'Espantalho', s: 2, a: 32, r: 22, multi: true,
    anim: [
      [0, 'cefJoelho'], [1, 'cefAgacha', 'o'], [2, { p: 'cefJoelho', gh: 0.5 }, 'snap'], [8, { p: 'cefCarrega', sa: -40 }, 'o'], [12, { p: 'cefCarrega', gh: 0.3 }, 'o'],
      [26, { p: 'cefCarrega', hd: -16 }, 'sine'], [30, { p: 'cefCarrega', turn: 1, sa: 60 }, 'o'], [34, { p: 'cefSaida', turn: 2, gh: 0.9 }, 'snap'], [42, { p: 'cefSaida', turn: 2, gh: 0.2 }], [54, { p: 'cefFall', turn: 2, gh: 0 }, 'sine']],
    impulse: [[1, -900, 60]],
    hits: [
      { f: 2, n: 3, seg: ['hip', 'kF', 'fF'], pad: 26, dmg: 34, stun: 34, bstun: 10, kb: [20, -600], akb: [20, -600], stop: 4, h: 'high', fx: 'cefSola', sfx: 'cefSola', jp: 0 },
      { f: 12, n: 3, box: [20, -260, 140, 180], dmg: 27, stun: 36, bstun: 10, kb: [0, -10], akb: [0, -10], stop: 4, h: 'high', fx: 'cefConto', sfx: 'cefConto', jp: 0 },
      { f: 34, n: 4, seg: CEF_LAM_AV, pad: CEF_PAD, dmg: 86, stun: 40, bstun: 16, kb: [760, -560], akb: [760, -580], stop: 10, h: 'high', fx: 'cefCorteGrande', sfx: 'cefCorteGrande', big: 2, cefLam: true, cefFim: true },
    ],
    noPush: [3, 33],
    ev: [[2, 'cefPoeiraFx'], [12, 'cefEspantalhoFx'], [34, 'cefArcoFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 90, 560);
      if (!cefCanHold(F, O, f, 3, 33)) return;
      // sobe com o rival e o carrega deitado no cabo; meia-volta no ar e a lâmina corta na saída
      if (f >= 3 && f <= 33) cefGoTo(F, F.x, lerp(F.y, -150, 0.2));
      if (f >= 3 && f <= 11) cefHoldAt(O, F.x + F.face * 80, F.y - 150, 0.4, 'airHit');
      if (f >= 12 && f <= 33) cefHoldAt(O, F.x + F.face * (f < 30 ? 30 : 90), F.y - 120, 0.5, 'cefEspantalho');
    },
    cancel: ['X'], cw: [36, 50],
  },
  // Meia-Volta do Restolho: o coice de costas; o calcanhar prende o tornozelo, ele gira sobre a foice fincada e troca de
  // lado; dois cortes baixos de saída e a sola que afasta
  KCB: {
    name: 'Meia-Volta do Restolho', s: 2, a: 30, r: 22, multi: true,
    anim: [
      [0, 'cefCoice'], [1, { p: 'cefCoiceW', turn: 1 }, 'o'], [2, { p: 'cefCoice', gh: 0.5 }, 'snap'], [6, { p: 'cefGiraFoice', turn: 1, gh: 0.2 }, 'o'], [12, { p: 'cefGiraFoice', turn: 1.3, gh: 0.5 }, 'l'],
      // troca de lado de perfil (turn 1,5) e sai de frente para o rival (turn 2)
      [15, { p: 'cefGiraFoice', turn: 1.5, gh: 0.5 }, 'l'], [18, { p: 'cefLDW', turn: 2 }, 'o'], [20, { p: 'cefLD', turn: 2, gh: 0.6 }, 'snap'],
      [23, { p: 'cefLDW', turn: 2 }, 'o'], [24, { p: 'cefLD2', turn: 2, gh: 0.6 }, 'snap'], [27, { p: 'cefSolaW', turn: 2 }, 'o'], [30, { p: 'cefSola', turn: 2, gh: 0.8 }, 'snap'],
      [40, { p: 'cefSola', turn: 2, gh: 0 }], [52, { p: 'ready', turn: 2 }, 'sine']],
    hits: [
      { f: 2, n: 3, seg: ['kB', 'fB'], pad: 24, dmg: 32, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'cefSola', sfx: 'cefSola' },
      { f: 20, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 25, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true },
      { f: 24, n: 2, seg: CEF_LAM, pad: CEF_PAD, dmg: 25, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'cefCorte', sfx: 'cefCorte', cefLam: true, cefFim: true },
      { f: 30, n: 4, seg: CEF_PERNA, pad: 26, dmg: 63, stun: 36, bstun: 16, kb: [900, -200], akb: [900, -220], wb: true, stop: 10, h: 'mid', fx: 'cefSola', sfx: 'cefSola', big: 2 },
    ],
    noPush: [3, 29],
    ev: [[2, 'cefPoeiraFx'], [6, 'cefContoFx'], [12, 'cefMastroFx'], [20, 'cefRestolhoFx'], [24, 'cefRestolhoFx'], [30, 'cefPoeiraFx']],
    script(M, F, O, f) {
      if (f <= 1 && !(F.hitMask & 1)) cefChase(F, O, 100, 560);
      if (!cefCanHold(F, O, f, 3, 29)) return;
      cefPin(M, F, O, f, 3, 29, 'hitLow');
      // gira sobre a foice e sai do outro lado (o rival fica à frente dele)
      if (f === 15) { crossUp(M, F, O, 110, 'cefTroca'); }
      if (f >= 16 && f <= 29) { cefFaceO(F, O); F.vx = 0; cefAfasta(F, O, 112, 0.3); }
      if (f < 15) F.vx = 0;
    },
    cancel: ['X'], cw: [32, 50],
  },
});
