// Geleira, o Monge Feiticeiro do Gelo — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada
// combo é um feitiço de gelo que age no palco, e no fim o kit inteiro é cadastrado em CHAR_DEFS.
// Leve: → Caminho de Gelo (congela o chão e desliza levando o rival; a lança o arremessa na parede); ↓ Lanças em Fila
// (três lanças nascem sob o rival e um bloco de gelo cai e o quica); ↑ Céu de Estalactites (um pilar o lança, a geada o
// segura no alto e as estalactites o cravam no chão); ← Passo pelo Espelho (some num espelho de passagem e sai do outro
// lado; os cacos o mandam embora).
// Chute: parado Nevasca de Chutes (cinco chutes dentro do redemoinho e o giro); → Avalanche (surfa numa onda de gelo:
// três joelhadas e o salto com a onda quebrando); ↓ Raízes de Gelo (as raízes prendem as pernas, o calcanhar de cima as
// estilhaça); ↑ Pilar de Gelo (o pilar o leva ao alto, chutes do topo e o pisão); ← Espelho Partido (cacos de espelho
// orbitam o rival enquanto ele dá a volta, e o coice girado os estoura).
'use strict';

Object.assign(GLR_DEF.poses, glrPoses({
  // ---------- etapas 2 ----------
  glrPasso2: { hip: [28, -62], ln: 34, hd: -26, hF: [52, 8], hB: [-20, -18], fF: [68, 0], fB: [-32, -6], sa: -4, glow: 0.8, aux: 1 },
  glrGeada2: { hip: [14, -42], ln: 44, hd: -26, hF: [50, 42], hB: [-22, -14], fF: [58, 0], fB: [-44, 0], sa: 90, glow: 1, aux: 1 },
  glrAgulha2: { hip: [0, -92], ln: -10, hd: -26, hF: [40, -40], hB: [-24, -30], fF: [22, -40], fB: [-14, -20], sa: -70, glow: 1, aux: 1 },
  glrGira: { hip: [-16, -64], ln: 12, hd: -10, hF: [40, 10], hB: [-20, -20], fF: [36, 0], fB: [-44, 0], sa: 10, glow: 0.8, aux: 1 },
  glrSand2: { hip: [-6, -84], ln: -14, hd: -6, hF: [18, 4], hB: [-26, -18], fF: [-20, 0], fB: [82, -40], sa: -90, aux: 1 },
  glrGranizo2: { hip: [22, -56], ln: -10, hd: -6, hF: [30, 10], hB: [-20, -10], fF: [86, -14], fB: [-30, -8], sa: -60, glow: 0.4 },
  glrCalc: { hip: [6, -52], ln: 30, hd: -16, hF: [34, 26], hB: [-18, 0], fF: [76, -30], fB: [-30, 0], sa: -30 },
  glrSaltoK: { hip: [0, -92], ln: -24, hd: -14, hF: [16, 6], hB: [-22, -14], fF: [60, -84], fB: [-8, -20], sa: -100 },
  glrCoice2: { hip: [6, -84], ln: 40, hd: 14, hF: [18, 22], hB: [-10, 10], fF: [24, 0], fB: [-100, -74], sa: -50, glow: 0.4 },
  // ---------- combos ----------
  // caminho de gelo: desliza rente no chão congelado, o disco à frente; o toque de palma; a lança no fim
  glrDeslize: { hip: [10, -56], ln: 40, hd: -28, hF: [46, 10], hB: [-24, -12], fF: [48, 0], fB: [-40, -6], sa: -6, glow: 0.6, aux: 1 },
  glrDeslizeToque: { hip: [20, -54], ln: 46, hd: -32, hF: [58, 2], hB: [-26, -14], fF: [60, 0], fB: [-38, -10], sa: 0, glow: 1, aux: 1 },
  // lanças em fila: o disco aponta o chão sob o rival; o bloco cai quando ele ergue o espelho
  glrEnterra: { hip: [4, -56], ln: 36, hd: -10, hF: [40, 36], hB: [-18, -16], fF: [44, 0], fB: [-36, 0], sa: 86, glow: 1, aux: 1 },
  glrOlhaCima: { hip: [-4, -72], ln: -10, hd: -36, hF: [30, -30], hB: [-26, -28], fF: [30, 0], fB: [-34, 0], sa: -96, glow: 1, aux: 1 },
  // passo pelo espelho: ergue o espelho de passagem diante de si
  glrPassagem: { hip: [10, -72], ln: 14, hd: -16, hF: [44, -20], hB: [26, -24], fF: [44, 0], fB: [-30, 0], sa: -90, glow: 1 },
  // nevasca de chutes: chutes alternados com o espelho ao alto (o redemoinho gira em volta)
  glrNevF: { hip: [-4, -82], ln: -14, hd: -6, hF: [18, -30], hB: [-22, -30], fF: [78, -44], fB: [-18, 0], sa: -100, glow: 0.6, aux: 1 },
  glrNevB: { hip: [-4, -82], ln: -14, hd: -6, hF: [18, -30], hB: [-22, -30], fF: [-18, 0], fB: [78, -48], sa: -100, glow: 0.6, aux: 1 },
  glrNevMeio: { hip: [0, -80], ln: 4, hd: -12, hF: [20, -26], hB: [-22, -28], fF: [20, 0], fB: [-22, 0], sa: -100, glow: 0.6, aux: 1 },
  glrNevDois: { hip: [0, -98], ln: -30, hd: -2, hF: [16, -36], hB: [-22, -34], fF: [78, -30], fB: [70, -40], sa: -110, glow: 1, aux: 1 },
  glrNevGiro: { hip: [6, -84], ln: 10, hd: 0, hF: [30, -20], hB: [-30, -20], fF: [90, -40], fB: [-10, 0], sa: -60, glow: 1, aux: 1 },
  // avalanche: surfa na onda de gelo, joelhadas, o salto com a onda quebrando
  glrSurfa: { hip: [0, -44], ln: 6, hd: -18, hF: [34, 10], hB: [-30, -20], fF: [34, 0], fB: [-26, 0], sa: -40, glow: 0.8, aux: 1 },
  glrSurfaJoelho: { hip: [6, -50], ln: 10, hd: -20, hF: [34, 6], hB: [-28, -20], fF: [46, -40], fB: [-26, 0], sa: -40, glow: 1, aux: 1 },
  glrSurfaSalto: { hip: [8, -92], ln: -24, hd: -10, hF: [20, -10], hB: [-30, -20], fF: [84, -36], fB: [-12, -30], sa: -80, glow: 1, aux: 1 },
  // raízes de gelo: o disco aponta os pés do rival; o calcanhar desce de cima
  glrRaizP: { hip: [-4, -60], ln: 30, hd: -10, hF: [40, 30], hB: [-20, -20], fF: [34, 0], fB: [-36, 0], sa: 70, glow: 1, aux: 1 },
  glrCalcanharW: { hip: [0, -86], ln: -16, hd: -18, hF: [16, -20], hB: [-20, -20], fF: [40, -120], fB: [-6, 0], sa: -100, glow: 0.6 },
  glrCalcanhar: { hip: [0, -82], ln: 20, hd: 4, hF: [20, 10], hB: [-24, -10], fF: [56, -10], fB: [-10, -24], sa: -80, glow: 1 },
  // pilar de gelo: agachado no topo do pilar que cresce, os chutes de lá
  glrPilar: { hip: [0, -56], ln: 20, hd: -20, hF: [30, 10], hB: [-24, -20], fF: [20, 0], fB: [-20, 0], sa: -60, glow: 1, aux: 1 },
  glrPilarChute: { hip: [0, -86], ln: -18, hd: -4, hF: [16, 0], hB: [-30, -10], fF: [76, -30], fB: [-10, 0], sa: -80, glow: 1 },
  // espelho partido: o espelho estendido enquanto gira em volta do rival
  glrOrbita: { hip: [0, -78], ln: 10, hd: -14, hF: [46, -10], hB: [-30, -16], fF: [26, 0], fB: [-28, 0], sa: -10, glow: 1, aux: 1 },
}));

// o rival levado em pé à frente do monge, sem passar da parede (e o monge para junto)
function glrCarrega(M, F, dx, anim) {
  const x = clamp(F.x + F.face * dx, -glrLim(), glrLim());
  glrPede(M, F, { x, anim });
  if (Math.abs(x) >= glrLim() - 1) F.vx = 0;
}
// passa para o outro lado do rival (a posição dele do fim do quadro anterior) e vira para ele; na parede, fica do lado
// de cá
function glrCruza(M, F, O, gap) {
  const lim = glrLim(), q = glrFoe(O), side = q.x >= F.x ? 1 : -1, x0 = F.x;
  let x = q.x + side * gap;
  if (Math.abs(x) > lim) x = q.x - side * gap;
  F.x = clamp(x, -lim, lim);
  F.face = sgn(q.x - F.x) || -F.face;
  emit(M, 'glrPassagem', F, { x0, x1: F.x });
}
// sobe atrás do rival lançado
function glrSaltaAtras(F, O, vy, maxVx) { const q = glrFoe(O); F.vy = vy; F.vx = clamp((q.x - F.x) * 3, -maxVx, maxVx); }

Object.assign(MOVES.geleira, {
  // ================= leve → =================
  LF2: {
    name: 'Segundo Passo de Geada', s: 6, a: 3, r: 15,
    anim: [[0, 'glrPasso'], [2, { p: 'glrPassoW', gh: 0.2 }, 'o'], [6, { p: 'glrPasso2', gh: 0.7 }, 'snap'], [9, { p: 'glrPasso2', gh: 0.2 }], [16, { p: 'glrPassoEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, box: [24, -150, 170, 90], dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'glrToque', sfx: 'glrToque' }],
    ev: [[2, 'glrPassoFx'], [6, 'glrToqueFx']],
  },
  // caminho de gelo: o chão congela à frente e ele desliza nele levando o rival; três toques e a lança na parede
  LCF: {
    name: 'Caminho de Gelo', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'glrPasso2'], [1, { p: 'glrDeslize', gh: 0.3 }, 'o'], [3, { p: 'glrDeslizeToque', gh: 0.6 }, 'snap'], [6, 'glrDeslize', 'o'], [9, { p: 'glrDeslizeToque', gh: 0.6 }, 'snap'],
      [11, 'glrDeslize', 'o'], [14, { p: 'glrDeslizeToque', gh: 0.6 }, 'snap'], [16, 'glrDeslize', 'o'], [19, { p: 'glrDeslizeToque', gh: 0.6 }, 'snap'],
      [22, { p: 'glrLancaW', gh: 0.4 }, 'o'], [26, { p: 'glrLanca', gh: 1 }, 'snap'], [32, 'glrLanca'], [40, { p: 'glrAlert', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: GLR_SEG_ESP, pad: 26, dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'glrToque', sfx: 'glrToque' },
      { f: 9, n: 2, box: [0, -170, 170, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrToque', sfx: 'glrTilin' },
      { f: 14, n: 2, box: [0, -170, 170, 170], dmg: 16, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrToque', sfx: 'glrTilin' },
      { f: 19, n: 2, box: [0, -170, 170, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrToque', sfx: 'glrTilin' },
      { f: 26, n: 4, box: [-10, -180, 240, 140], dmg: 60, stun: 36, bstun: 16, kb: [960, -300], akb: [960, -320], wb: true, stop: 10, h: 'mid', fx: 'glrLancaHit', sfx: 'glrLanca', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[1, 'glrCaminhoFx'], [9, 'glrToqueFx'], [14, 'glrToqueFx'], [19, 'glrToqueFx'], [26, 'glrLancaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 84, 560);
      if (!glrCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { F.vx = F.face * 380; glrCarrega(M, F, 84, 'hitMid'); }
      if (f === 25) { F.vx = 0; O.noPush = 0; }
    },
    cancel: ['X'], cw: [30, 47],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Geada no Tornozelo', s: 6, a: 3, r: 15,
    anim: [[0, 'glrGeada'], [3, { p: 'glrGeadaW', gh: 0.2 }, 'o'], [6, { p: 'glrGeada2', gh: 0.7 }, 'snap'], [9, 'glrGeada2'], [16, { p: 'glrGeadaW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, box: [30, -60, 140, 60], dmg: 28, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'glrToque', sfx: 'glrRaspa' }],
    ev: [[6, 'glrGeadaChaoFx']],
  },
  // lanças em fila: três lanças nascem sob o rival, uma atrás da outra, e um bloco de gelo cai e o quica no chão
  LCD: {
    name: 'Lanças em Fila', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'glrGeada2'], [1, { p: 'glrGeadaW', gh: 0.2 }, 'o'], [3, { p: 'glrGeada', gh: 0.7 }, 'snap'], [6, { p: 'glrEnterra', gh: 0.3 }, 'o'],
      [9, { p: 'glrEnterra', hF: [44, 40], gh: 0.5 }, 'snap'], [14, { p: 'glrEnterra', hF: [44, 40], gh: 0.5 }, 'snap'], [19, { p: 'glrEnterra', hF: [44, 40], gh: 0.5 }, 'snap'],
      [22, { p: 'glrOlhaCima', gh: 0.4 }, 'o'], [26, { p: 'glrEnterra', gh: 1 }, 'snap'], [32, 'glrEnterra'], [42, { p: 'glrAlert', gh: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [30, -60, 140, 60], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'glrToque', sfx: 'glrRaspa' },
      { f: 9, n: 2, box: [30, -220, 150, 220], dmg: 14, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrPingente', sfx: 'glrLanca' },
      { f: 14, n: 2, box: [30, -240, 150, 240], dmg: 14, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrPingente', sfx: 'glrLanca' },
      { f: 19, n: 2, box: [30, -260, 150, 260], dmg: 16, stun: 30, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrPingente', sfx: 'glrLanca' },
      { f: 26, n: 4, box: [-20, -300, 240, 310], dmg: 52, stun: 36, bstun: 16, kb: [100, 950], akb: [100, 1100], gb: true, stop: 10, h: 'high', fx: 'glrBlocoHit', sfx: 'glrRacha', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'glrGeadaChaoFx'], [9, 'glrLancaFilaFx', { i: 0 }], [14, 'glrLancaFilaFx', { i: 1 }], [19, 'glrLancaFilaFx', { i: 2 }], [22, 'glrBlocoSobeFx'], [26, 'glrBlocoCaiFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 84, 560);
      if (!glrCanHold(F, O)) return;
      F.vx = 0;
      if (f >= 4 && f <= 25) {
        const k = f < 9 ? 0 : f < 14 ? 1 : f < 19 ? 2 : 3, bump = [0, 30, 60, 90][k] + 10 * Math.sin((f % 5) * 0.6);
        glrHoldAt(M, F, F.x + F.face * 100, -2 - bump, k ? 'airHit' : 'hitLow');
      }
    },
    cancel: ['X'], cw: [36, 51],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Segunda Agulha', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'glrAgulhaTop'], [2, { p: 'glrCrouch', gh: 0.2 }, 'o'], [4, { p: 'glrRise', gh: 0.5 }, 'o'], [7, { p: 'glrAgulha2', gh: 0.7 }, 'snap'], [11, { p: 'glrAgulha2', gh: 0.3 }], [20, { p: 'glrFall', gh: 0 }, 'sine'], [30, 'glrFall']],
    script(M, F, O, f) {
      if (f === 3) glrSaltaAtras(F, O, -780, 420);
      if (f >= 3 && f <= 10) glrChase(F, O, 64, 500);
    },
    hits: [{ f: 7, n: 4, seg: GLR_SEG_ESP, pad: 26, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'glrPingente', sfx: 'glrTilin' }],
    ev: [[3, 'glrPassoFx'], [7, 'glrAgulhaFx']],
  },
  // céu de estalactites: um pilar nasce sob o rival e o lança; a geada o segura no alto e três estalactites o acertam;
  // a quarta, a maior, o crava no chão
  LCU: {
    name: 'Céu de Estalactites', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'glrAgulha2'], [1, { p: 'glrPingW', gh: 0.2 }, 'o'], [3, { p: 'glrPing', gh: 0.8 }, 'snap'], [7, 'glrPingTop'],
      [10, { p: 'glrChuvaW', gh: 0.3 }, 'o'], [12, { p: 'glrChuva', gh: 0.5 }, 'snap'], [16, 'glrChuvaW', 'o'], [18, { p: 'glrChuva', gh: 0.5 }, 'snap'],
      [22, 'glrChuvaW', 'o'], [24, { p: 'glrChuva', gh: 0.5 }, 'snap'], [27, { p: 'glrOlhaCima', gh: 0.4 }, 'o'], [30, { p: 'glrEnterra', gh: 1 }, 'snap'], [38, 'glrEnterra'], [44, { p: 'glrAlert', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [30, -230, 110, 230], dmg: 26, stun: 34, kb: [30, -860], akb: [30, -860], stop: 4, h: 'mid', fx: 'glrPingente', sfx: 'glrLanca' },
      { f: 12, n: 3, box: [20, -420, 220, 300], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrEstalactiteHit', sfx: 'glrEstalactite' },
      { f: 18, n: 3, box: [20, -420, 220, 300], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrEstalactiteHit', sfx: 'glrEstalactite' },
      { f: 24, n: 3, box: [20, -420, 220, 300], dmg: 12, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrEstalactiteHit', sfx: 'glrEstalactite' },
      { f: 30, n: 4, box: [20, -440, 220, 450], dmg: 54, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'glrBlocoHit', sfx: 'glrRacha', big: 2 },
    ],
    ev: [[3, 'glrPingenteFx'], [10, 'glrCeuFx'], [12, 'glrEstalactiteFx', { i: 0 }], [18, 'glrEstalactiteFx', { i: 1 }], [24, 'glrEstalactiteFx', { i: 2 }], [27, 'glrCeuFx'], [30, 'glrGrandeEstalactiteFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 80, 520);
      if (f >= 3) F.vx = 0;
      if (!glrCanHold(F, O)) return;
      if (f >= 6 && f <= 29) { const u = clamp((f - 6) / 6, 0, 1); glrHoldAt(M, F, F.x + F.face * 110, lerp(-120, -250, Ease.o(u)), 'glrSuspenso'); }
    },
    cancel: ['X'], cw: [36, 54],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Couraça que Gira', s: 8, a: 4, r: 17,
    anim: [[0, 'glrCouracaBack'], [3, { p: 'glrCouracaW', gh: 0.2 }, 'o'], [8, { p: 'glrGira', gh: 0.7 }, 'snap'], [11, { p: 'glrGira', gh: 0.3 }], [17, { p: 'glrCouracaBack', gh: 0.2 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 520], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: GLR_SEG_ESP, pad: 26, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 90, stop: 4, h: 'mid', fx: 'glrToque', sfx: 'glrTilin' }],
    ev: [[3, 'glrCouracaFx'], [8, 'glrToqueFx']],
  },
  // passo pelo espelho: ergue um espelho de passagem entre os dois, entra nele e sai do outro lado do rival; dois toques
  // pelas costas e os cacos do espelho o mandam embora do lado novo
  LCB: {
    name: 'Passo pelo Espelho', s: 3, a: 25, r: 26, multi: true,
    anim: [
      [0, 'glrGira'], [1, { p: 'glrCouracaW', gh: 0.2 }, 'o'], [3, { p: 'glrCouraca', gh: 0.7 }, 'snap'], [6, { p: 'glrPassagem', gh: 0.3 }, 'o'],
      [10, { p: 'glrPassagem', hip: [20, -70], vis: 0.2 }, 'i2'], [12, { p: 'glrPassagem', vis: 0.02 }, 'h'], [14, { p: 'glrPasso2', vis: 0.4, gh: 0.8 }, 'snap'],
      [16, { p: 'glrDeslizeToque', vis: 1, gh: 0.6 }, 'snap'], [18, 'glrDeslize', 'o'], [20, { p: 'glrDeslizeToque', gh: 0.6 }, 'snap'],
      [23, { p: 'glrLaminaW', gh: 0.4 }, 'o'], [25, { p: 'glrLamina', gh: 1 }, 'snap'], [31, 'glrLamina'], [40, { p: 'glrLaminaEnd', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: GLR_SEG_ESP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrToque', sfx: 'glrTilin' },
      { f: 16, n: 2, box: [0, -180, 170, 180], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrClarao', sfx: 'glrReflexo' },
      { f: 20, n: 2, box: [0, -180, 170, 180], dmg: 18, stun: 30, bstun: 10, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrClarao', sfx: 'glrReflexo' },
      { f: 25, n: 4, box: [-10, -200, 230, 200], dmg: 64, stun: 36, bstun: 16, kb: [940, -240], akb: [940, -260], wb: true, stop: 10, h: 'mid', fx: 'glrEstilhacoHit', sfx: 'glrEstilhaca', big: 2 },
    ],
    noPush: [4, 25],
    ev: [[3, 'glrToqueFx'], [6, 'glrPassagemSobeFx'], [12, 'glrPassagemFx'], [16, 'glrToqueFx'], [20, 'glrToqueFx'], [25, 'glrPassagemQuebraFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 88, 560);
      if (!glrCanHold(F, O)) return;
      F.vx = 0;
      if (f >= 4 && f <= 24) glrPin(M, F, 'hitMid');
      if (f === 13) glrCruza(M, F, O, 86);
    },
    cancel: ['X'], cw: [30, 52],
  },

  // ================= chute parado =================
  K2: {
    name: 'Sandália Dupla', s: 7, a: 4, r: 17,
    anim: [[0, 'glrSand'], [3, { p: 'glrSandW', fB: [20, -34], fF: [26, 0] }, 'o'], [7, { p: 'glrSand2', gh: 0.5 }, 'snap'], [11, { p: 'glrSand2', gh: 0.2 }], [18, { p: 'glrSandEnd', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 120], [11, 0]],
    hits: [{ f: 7, n: 4, seg: GLR_SEG_COICE, pad: 22, dmg: 40, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' }],
    ev: [[7, 'glrChuteFx']],
  },
  // nevasca de chutes: o redemoinho de neve sobe em volta dos dois; cinco chutes alternados, o último com os dois pés, e
  // o giro final sai com a nevasca toda
  KC: {
    name: 'Nevasca de Chutes', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'glrSand2'], [1, { p: 'glrNevMeio', gh: 0.2 }, 'o'], [3, { p: 'glrNevF', gh: 0.6 }, 'snap'], [6, 'glrNevMeio', 'o'], [8, { p: 'glrNevB', gh: 0.6 }, 'snap'],
      [11, 'glrNevMeio', 'o'], [13, { p: 'glrNevF', gh: 0.6 }, 'snap'], [16, 'glrNevMeio', 'o'], [18, { p: 'glrNevB', gh: 0.6 }, 'snap'],
      [21, { p: 'glrNevMeio', hip: [0, -72] }, 'o'], [23, { p: 'glrNevDois', gh: 0.8 }, 'snap'], [26, { p: 'glrNevMeio', hip: [0, -76] }, 'o'],
      [28, { p: 'glrNevGiro', turn: 0.5, gh: 0.6 }, 'i2'], [30, { p: 'glrNevGiro', turn: 1, gh: 1 }, 'snap'], [36, { p: 'glrNevGiro', turn: 1.6 }], [44, { p: 'ready', turn: 2, gh: 0 }, 'o'], [54, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 2, seg: GLR_SEG_PE, pad: 24, dmg: 20, stun: 26, bstun: 10, kb: [40, 0], stop: 3, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 8, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 13, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 18, n: 2, box: [-20, -170, 180, 170], dmg: 18, stun: 26, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 23, n: 2, box: [-20, -180, 190, 180], dmg: 26, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'glrGranizo', sfx: 'glrToque' },
      { f: 30, n: 4, box: [-20, -200, 230, 200], dmg: 40, stun: 36, bstun: 16, kb: [900, -320], akb: [900, -340], wb: true, stop: 10, h: 'mid', fx: 'glrNevascaHit', sfx: 'glrNevasca', big: 2 },
    ],
    noPush: [4, 29],
    ev: [[1, 'glrRedemoinhoFx'], [3, 'glrChuteFx'], [8, 'glrChuteFx'], [13, 'glrChuteFx'], [18, 'glrChuteFx'], [23, 'glrGranizoFx'], [30, 'glrNevascaFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 86, 560);
      if (!glrCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { glrPin(M, F, 'hitMid', { solta: f === 29 }); glrChase(F, O, 84, 220); }
      if (f >= 28 && f <= 31) F.vx = F.face * 200;
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ================= chute → =================
  KF2: {
    name: 'Granizo Duplo', s: 7, a: 5, r: 18,
    anim: [[0, 'glrJoelho'], [3, { p: 'glrCrouch', gh: 0.3 }, 'o'], [7, { p: 'glrGranizo2', gh: 0.7 }, 'snap'], [12, { p: 'glrGranizo2', gh: 0.3 }], [19, { p: 'glrLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 760], [10, 500], [14, 0]],
    hits: [{ f: 7, n: 5, seg: GLR_SEG_PE, pad: 24, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'low', fx: 'glrGranizo', sfx: 'glrRaspa' }],
    ev: [[3, 'glrDeslizeFx'], [7, 'glrGranizoFx']],
  },
  // avalanche: uma onda de gelo cresce sob os pés e ele desce nela levando o rival; três joelhadas e o salto com a onda
  // quebrando por cima
  KCF: {
    name: 'Avalanche', s: 3, a: 27, r: 22, multi: true,
    anim: [
      [0, 'glrGranizo2'], [1, { p: 'glrSurfa', gh: 0.3 }, 'o'], [3, { p: 'glrSurfaJoelho', gh: 0.6 }, 'snap'], [6, 'glrSurfa', 'o'], [9, { p: 'glrSurfaJoelho', gh: 0.6 }, 'snap'],
      [11, 'glrSurfa', 'o'], [14, { p: 'glrSurfaJoelho', gh: 0.6 }, 'snap'], [16, 'glrSurfa', 'o'], [19, { p: 'glrSurfaJoelho', gh: 0.6 }, 'snap'],
      [23, { p: 'glrCrouch', gh: 0.4 }, 'o'], [27, { p: 'glrSurfaSalto', gh: 1 }, 'snap'], [33, 'glrSurfaSalto'], [42, { p: 'glrLand', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: [GLR_SEG_PE, ['hip', 'kF']], pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [40, 0], stop: 4, h: 'low', fx: 'glrGranizo', sfx: 'glrRaspa' },
      { f: 9, n: 2, box: [0, -170, 170, 170], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'glrGranizo', sfx: 'glrToque' },
      { f: 14, n: 2, box: [0, -170, 170, 170], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'glrGranizo', sfx: 'glrToque' },
      { f: 19, n: 2, box: [0, -170, 170, 170], dmg: 20, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'glrGranizo', sfx: 'glrToque' },
      { f: 27, n: 4, box: [-10, -210, 220, 210], dmg: 58, stun: 36, bstun: 16, kb: [1000, -280], akb: [1000, -300], wb: true, stop: 10, h: 'mid', fx: 'glrAvalancheHit', sfx: 'glrRacha', big: 2 },
    ],
    noPush: [4, 27],
    ev: [[1, 'glrOndaFx'], [9, 'glrGranizoFx'], [14, 'glrGranizoFx'], [19, 'glrGranizoFx'], [27, 'glrOndaQuebraFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 82, 620);
      if (!glrCanHold(F, O)) return;
      if (f >= 4 && f <= 24) { F.vx = F.face * 340; glrCarrega(M, F, 82, 'hitMid'); }
      if (f === 25) { F.vy = -620; F.vx = F.face * 200; O.noPush = 0; }
    },
    cancel: ['X'], cw: [32, 49],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Rasteira Dupla', s: 5, a: 4, r: 17,
    anim: [[0, 'glrRast'], [2, { p: 'glrRastW', gh: 0.2 }, 'o'], [5, { p: 'glrCalc', gh: 0.7 }, 'snap'], [9, { p: 'glrCalc', gh: 0.3 }], [16, { p: 'glrRastW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: GLR_SEG_PE, pad: 24, dmg: 38, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'glrChute', sfx: 'glrRaspa' }],
    ev: [[5, 'glrRasteiraFx']],
  },
  // raízes de gelo: o chute baixo, e o disco aponta os pés do rival — raízes de gelo sobem pelas pernas e o prendem; ele
  // salta e o calcanhar desce de cima estilhaçando as raízes
  KCD: {
    name: 'Raízes de Gelo', s: 3, a: 25, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'glrCalc'], [1, { p: 'glrRastW', gh: 0.3 }, 'o'], [3, { p: 'glrCalc', gh: 0.7 }, 'snap'], [6, { p: 'glrRaizP', gh: 0.3 }, 'o'], [8, { p: 'glrRaizP', hF: [44, 34] }, 'snap'],
      [12, 'glrRaizP', 'o'], [13, { p: 'glrRaizP', hF: [44, 34] }, 'snap'], [15, { p: 'glrCrouch', gh: 0.3 }, 'o'],
      [17, { p: 'glrCalcanharW', gh: 0.4 }, 'o'], [21, { p: 'glrCalcanharW', hd: -22, gh: 0.6 }, 'sine'], [22, { p: 'glrCalcanhar', gh: 1 }, 'snap'], [30, { p: 'glrCalcanhar', gh: 0.4 }], [40, { p: 'glrFall', gh: 0 }, 'sine'], [52, 'glrFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: GLR_SEG_PE, pad: 26, dmg: 24, stun: 32, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 8, n: 2, box: [40, -110, 140, 110], dmg: 16, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'glrPingente', sfx: 'glrRacha' },
      { f: 13, n: 2, box: [40, -110, 140, 110], dmg: 16, stun: 32, bstun: 10, kb: [0, 0], stop: 3, h: 'low', fx: 'glrPingente', sfx: 'glrRacha' },
      { f: 22, n: 4, box: [-60, -220, 230, 240], dmg: 74, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'glrEstilhacoHit', sfx: 'glrEstilhaca', big: 2 },
    ],
    noPush: [4, 26],
    ev: [[3, 'glrChuteFx'], [8, 'glrRaizFx', { i: 0 }], [13, 'glrRaizFx', { i: 1 }], [17, 'glrCarregaFx'], [22, 'glrRaizQuebraFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 80, 600);
      if (!glrCanHold(F, O)) return;
      if (f >= 4 && f <= 21) glrPin(M, F, 'glrRaiz', { chao: 1 });
      if (f >= 4 && f <= 14) F.vx = 0;
      if (f === 15) F.glrPx0 = F.x;
      if (f >= 15 && f <= 21) {
        const u = (f - 14) / 7;
        glrGoTo(F, F.glrPx0, -Math.sin(Math.PI * 0.5 * u) * 150);
      }
      if (f === 22) { F.vy = 900; F.vx = 0; }
    },
    cancel: ['X'], cw: [26, 48],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Pingente Duplo', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'glrPingKTop'], [2, { p: 'glrCrouch', gh: 0.2 }, 'o'], [4, { p: 'glrRise', gh: 0.5 }, 'o'], [7, { p: 'glrSaltoK', gh: 0.7 }, 'snap'], [11, { p: 'glrSaltoK', gh: 0.3 }], [20, { p: 'glrFall', gh: 0 }, 'sine'], [30, 'glrFall']],
    script(M, F, O, f) {
      if (f === 3) glrSaltaAtras(F, O, -820, 420);
      if (f >= 3 && f <= 10) glrChase(F, O, 60, 500);
    },
    hits: [{ f: 7, n: 4, seg: GLR_SEG_LEG, pad: 26, dmg: 36, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -800], stop: 5, h: 'mid', fx: 'glrPingente', sfx: 'glrSandalia' }],
    ev: [[3, 'glrPassoFx'], [7, 'glrRastroPingenteFx']],
  },
  // pilar de gelo: o chute lança, um pilar de gelo cresce sob o monge e o leva ao alto; dois chutes de lá de cima e o
  // pisão que desce com o pilar estilhaçando
  KCU: {
    name: 'Pilar de Gelo', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'glrSaltoK'], [1, { p: 'glrPingKW', gh: 0.2 }, 'o'], [3, { p: 'glrPingK', gh: 0.7 }, 'snap'], [6, { p: 'glrPilar', gh: 0.3 }, 'o'], [12, 'glrPilar', 'sine'],
      [14, { p: 'glrPilarChute', gh: 0.6 }, 'snap'], [17, 'glrPilar', 'o'], [19, { p: 'glrPilarChute', fF: [70, -50], gh: 0.6 }, 'snap'],
      [21, { p: 'glrCalcanharW', gh: 0.4 }, 'o'], [24, { p: 'glrCalcanharW', hd: -22 }, 'sine'], [26, { p: 'glrCalcanhar', gh: 1 }, 'snap'], [34, { p: 'glrCalcanhar', gh: 0.4 }], [42, { p: 'glrFall', gh: 0 }, 'sine'], [52, 'glrFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: GLR_SEG_LEG, pad: 26, dmg: 24, stun: 34, kb: [40, -880], akb: [40, -880], stop: 4, h: 'mid', fx: 'glrPingente', sfx: 'glrSandalia' },
      { f: 14, n: 3, box: [-10, -200, 200, 220], dmg: 20, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 19, n: 3, box: [-10, -200, 200, 220], dmg: 22, stun: 34, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 26, n: 4, box: [-60, -220, 230, 260], dmg: 64, stun: 36, bstun: 16, kb: [80, 1000], akb: [80, 1100], gb: true, stop: 10, h: 'high', fx: 'glrEstilhacoHit', sfx: 'glrRacha', big: 2 },
    ],
    ev: [[3, 'glrChuteFx'], [6, 'glrPilarFx'], [14, 'glrChuteFx'], [19, 'glrChuteFx'], [26, 'glrPilarQuebraFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 80, 560);
      if (f === 4) F.glrPx0 = F.x;
      if (f >= 4 && f <= 25) {
        const u = clamp((f - 4) / 8, 0, 1);
        glrGoTo(F, F.glrPx0 === undefined ? F.x : F.glrPx0, -170 * Ease.o(u));
      }
      if (f === 26) { F.vy = 1000; F.vx = 0; }
      if (!glrCanHold(F, O)) return;
      if (f >= 5 && f <= 25) { const u = clamp((f - 5) / 9, 0, 1); glrHoldAt(M, F, F.x + F.face * 92, lerp(-130, -230, Ease.o(u)), 'airHit'); }
    },
    cancel: ['X'], cw: [30, 49],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Coice Girado de Geada', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'glrCoiceW', turn: 2.5 }, 'i2'], [8, { p: 'glrCoice2', turn: 3, gh: 0.6 }, 'snap'], [12, { p: 'glrCoice2', turn: 3.1, gh: 0.2 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 600], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: GLR_SEG_COICE, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' }],
    ev: [[8, 'glrChuteFx']],
  },
  // espelho partido: o coice; cacos de espelho nascem e orbitam o rival enquanto o monge dá a volta por trás dele, e o
  // coice girado do outro lado estoura os cacos e o manda embora do lado novo
  KCB: {
    name: 'Espelho Partido', s: 3, a: 29, r: 22, multi: true,
    anim: [
      [0, { p: 'glrCoice2', turn: 0 }], [1, { p: 'glrCoiceW', turn: 0.5, gh: 0.2 }, 'i2'], [3, { p: 'glrCoice', turn: 1, gh: 0.6 }, 'snap'], [7, { p: 'glrOrbita', turn: 2 }, 'o'],
      [10, { p: 'glrOrbita', turn: 2, gh: 0.6, sa: 90 }, 'l'], [15, { p: 'glrOrbita', turn: 2, gh: 0.6, sa: 200 }, 'l'], [20, { p: 'glrOrbita', turn: 2, gh: 0.6, sa: 320 }, 'l'],
      [24, { p: 'glrCoiceW', turn: 2.5, gh: 0.4 }, 'i2'], [28, { p: 'glrCoice2', turn: 3, gh: 1, glow: 1 }, 'snap'], [34, { p: 'glrCoice2', turn: 3.1 }], [42, { p: 'ready', turn: 4, gh: 0 }, 'o'], [54, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: GLR_SEG_COICE, pad: 26, dmg: 24, stun: 32, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'glrChute', sfx: 'glrSandalia' },
      { f: 10, n: 3, box: [-120, -220, 240, 240], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrLasca', sfx: 'glrTilin' },
      { f: 15, n: 3, box: [-120, -220, 240, 240], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrLasca', sfx: 'glrTilin' },
      { f: 20, n: 3, box: [-120, -220, 240, 240], dmg: 16, stun: 34, bstun: 10, kb: [0, 0], akb: [0, -10], stop: 3, h: 'mid', fx: 'glrLasca', sfx: 'glrTilin' },
      { f: 28, n: 4, seg: GLR_SEG_COICE, pad: 40, dmg: 66, stun: 36, bstun: 16, kb: [940, -300], akb: [940, -320], wb: true, stop: 10, h: 'mid', fx: 'glrEstilhacoHit', sfx: 'glrEstilhaca', big: 2 },
    ],
    noPush: [4, 28],
    ev: [[3, 'glrChuteFx'], [7, 'glrCacosOrbitaFx'], [28, 'glrCacosEstouraFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) glrChase(F, O, 84, 560);
      if (!glrCanHold(F, O)) return;
      if (f >= 4 && f <= 27) { F.vx = 0; glrPin(M, F, 'hitMid'); }
      if (f === 18) glrCruza(M, F, O, 92);
    },
    cancel: ['X'], cw: [32, 52],
  },
});

// ---------- cadastro ----------
// o kit inteiro está pronto: só agora o Monge Feiticeiro do Gelo entra no elenco compilado (buildRoster)
CHAR_DEFS.geleira = GLR_DEF;
