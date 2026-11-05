// Mestre das Marionetes — especiais, golpes aéreos e supremo (com cinemática). Os especiais usam a
// mecânica DOIS CORPOS (puppeteer.js): cada um tem uma forma com o boneco na mão e outra com o boneco
// deixado no palco, comandado de longe.
// Especiais: a troca de lugar (o boneco voa para trás do oponente e os dois trocam de posição pelos
// fios: pinça), o pêndulo de fios (anti-aéreo que cobre a frente e as costas; com o boneco no palco é
// ele que salta de lá), o corpo deixado (o titereiro recua e larga o boneco de sentinela, com o fio
// rente ao chão entre os dois derrubando quem passar) e o fio fantasma (prende e puxa; com o boneco no
// palco os fios o recolhem e ele arrasta o oponente pelas costas). No ar: o boneco cadente (jogado
// para baixo, fica de pé onde cair) e o rapel de fios (o titereiro desce pelos fios até o boneco).
// Supremo: o Teatro das Almas — fios dourados descem do alto da tela e prendem o oponente, que é
// erguido e sacudido como marionete; o titereiro faz a reverência, bate o oponente no chão de um lado
// e do outro e corta os fios.
'use strict';

Object.assign(CHAR_DEFS.puppeteer.poses, ppPoses({
  // ---- especiais ----
  // dança macabra: a cruz erguida ao lado da cabeça, o boneco rodando em volta
  ppDanceW: { hip: [-8, -82], ln: -4, hd: 2, hF: [20, -42], hB: [-16, 26], fF: [32, 0], fB: [-36, 0], pl: 110, pa: 150, aux: 3, glow: 0.5 },
  ppDance: { hip: [6, -80], ln: 8, hd: -2, hF: [34, -36], hB: [-18, 28], fF: [40, 0], fB: [-36, 0], pl: 124, aux: 3, glow: 0.9 },
  ppDanceEnd: { hip: [22, -68], ln: 26, hd: -8, hF: [60, -10], hB: [-24, 30], fF: [76, 0], fB: [-52, 0], pl: 240, pa: -4, aux: 2, glow: 1 },
  // fios ao céu: a cruz sobe de baixo até o alto e o boneco sobe em espiral
  ppSkyW: { hip: [-4, -60], ln: 22, hd: 6, hF: [30, 24], hB: [8, 38], fF: [36, 0], fB: [-36, 0], pl: 70, pa: 80, aux: 3, glow: 0.4 },
  ppSky1: { hip: [4, -84], ln: 0, hd: -10, hF: [36, -30], hB: [-14, 26], fF: [34, 0], fB: [-32, 0], pl: 150, pa: 10, aux: 3, glow: 0.8 },
  ppSky2: { hip: [2, -92], ln: -10, hd: -22, hF: [18, -62], hB: [-18, 18], fF: [30, 0], fB: [-30, 0], pl: 290, pa: -82, aux: 3, glow: 1 },
  // teatro de sombras: a cruz desce com força e o boneco bate no chão à frente
  ppShadowW: { hip: [-6, -90], ln: -10, hd: -8, hF: [14, -62], hB: [-16, 18], fF: [30, 0], fB: [-32, 0], pl: 120, pa: -98, aux: 2, glow: 0.6 },
  ppShadow: { hip: [4, -52], ln: 34, hd: 8, hF: [40, 30], hB: [-6, 40], fF: [44, 0], fB: [-38, 0], pl: 84, pa: 56, aux: 2, glow: 1 },
  // fio fantasma: a cruz arremessada reta (os fios voam) e as duas mãos puxam para trás
  ppGhostW: { hip: [-8, -84], ln: -8, hd: 0, hF: [-6, -34], hB: [-14, 22], fF: [32, 0], fB: [-40, 0], pl: 60, pa: 160, aux: 2, glow: 0.5 },
  ppGhost: { hip: [12, -78], ln: 16, hd: -4, hF: [62, -16], hB: [-20, 28], fF: [50, 0], fB: [-40, 0], pl: 270, pa: -4, aux: 2, glow: 1 },
  ppYank: { hip: [-18, -80], ln: -20, hd: 8, hF: [14, -6], hB: [-14, 10], fF: [40, 0], fB: [-48, 0], pl: 44, pa: 50, aux: 1, glow: 0.8 },
  // troca de lugar: as duas mãos puxam os fios para o alto; depois a cruz estala como chicote curto
  ppSwapPull: { hip: [-4, -82], ln: 4, hd: -10, hF: [14, -60], hB: [-24, -40], fF: [30, 0], fB: [-34, 0], glow: 1 },
  ppWhipW: { hip: [-8, -84], ln: -8, hd: 2, hF: [-8, -40], hB: [-20, 24], fF: [30, 0], fB: [-36, 0] },
  ppWhip: { hip: [10, -78], ln: 18, hd: -4, hF: [60, -18], hB: [-22, 28], fF: [50, 0], fB: [-40, 0] },
  // pêndulo de fios: a cruz gira acima da cabeça e o boneco passa pela frente, pelo alto e pelas costas
  ppPend: { hip: [0, -84], ln: 2, hd: -12, hF: [34, -46], hB: [-18, 20], fF: [34, 0], fB: [-30, 0], pl: 150, aux: 2, glow: 0.8 },
  ppPendEnd: { hip: [-2, -84], ln: 0, hd: -14, hF: [10, -58], hB: [-20, 18], fF: [32, 0], fB: [-30, 0], pl: 150, aux: 2, glow: 0.6 },
  // corpo deixado: solta o boneco, salta para trás e puxa o fio rente ao chão
  ppLeaveW: { hip: [-4, -80], ln: 6, hd: 2, hF: [30, -10], hB: [-14, 24], fF: [30, 0], fB: [-30, 0] },
  ppLeaveHop: { hip: [-20, -88], ln: -4, hd: 6, hF: [30, -30], hB: [-24, 10], fF: [14, -20], fB: [-40, -14], glow: 0.4 },
  ppWireYank: { hip: [-6, -76], ln: 2, hd: 4, hF: [26, -30], hB: [-16, 12], fF: [40, 0], fB: [-46, 0], glow: 1 },
  // regendo o boneco de longe: a cruz erguida e a outra mão aberta como um maestro
  ppConductA: { hip: [-2, -84], ln: 6, hd: -6, hF: [30, -50], hB: [-30, -14], fF: [30, 0], fB: [-30, 0], glow: 0.8 },
  ppConductB: { hip: [0, -84], ln: 8, hd: -2, hF: [42, -24], hB: [-26, -40], fF: [30, 0], fB: [-30, 0], glow: 0.8 },
  // ---- no ar ----
  ppAirThrowDown: { hip: [0, -90], ln: 20, hd: 12, hF: [52, 20], hB: [-18, 20], fF: [20, -36], fB: [-16, -20], glow: 0.8 },
  ppReelW: { hip: [0, -90], ln: -6, hd: -6, hF: [40, -30], hB: [-20, 10], fF: [22, -34], fB: [-14, -20] },
  ppReel: { hip: [0, -88], ln: -26, hd: 10, hF: [54, 10], hB: [-10, -20], fF: [62, 8], fB: [20, -30], glow: 0.8 },
  ppAirJabW: { hip: [0, -90], ln: -6, hd: 2, hF: [10, -30], hB: [-22, 16], fF: [24, -30], fB: [-14, -14], pl: 40, pa: 80 },
  ppAirJab: { hip: [0, -88], ln: 18, hd: 6, hF: [50, -10], hB: [-18, 22], fF: [20, -36], fB: [-22, -16], pl: 104, pa: 18, aux: 1 },
  ppAirKickW: { hip: [0, -88], ln: 8, hd: 2, hF: [26, -20], hB: [-14, 20], fF: [26, -46], fB: [-6, -30] },
  ppAirKick: { hip: [0, -88], ln: -18, hd: 4, hF: [22, -26], hB: [-20, 18], fF: [88, -26], fB: [-8, -36] },
  ppAirTwirl: { hip: [0, -90], ln: 8, hd: 2, hF: [36, -26], hB: [-16, 20], fF: [20, -36], fB: [-12, -20], pl: 118, pa: -30, aux: 3, glow: 0.6 },
  ppAirTwirlEnd: { hip: [0, -90], ln: 26, hd: 8, hF: [40, 8], hB: [-18, 24], fF: [22, -40], fB: [-16, -22], pl: 124, pa: 56, aux: 2, glow: 0.8 },
  ppAirDiveW: { hip: [0, -90], ln: -10, hd: -6, hF: [8, -40], hB: [-16, 16], fF: [22, -30], fB: [-14, -16], pl: 70, pa: -120, aux: 2, glow: 0.5 },
  ppAirDive: { hip: [0, -88], ln: 24, hd: 10, hF: [54, 10], hB: [-14, 24], fF: [22, -36], fB: [-10, -20], pl: 236, pa: 46, aux: 2, glow: 1 },
  ppAirDownW: { hip: [0, -92], ln: -4, hd: -4, hF: [26, -40], hB: [-16, 16], fF: [22, -32], fB: [-12, -18], pl: 60, pa: -60, aux: 2 },
  ppAirDown: { hip: [0, -88], ln: 16, hd: 12, hF: [38, 26], hB: [-12, 22], fF: [18, -38], fB: [-14, -22], pl: 130, pa: 76, aux: 2 },
  ppPlungeW: { hip: [0, -92], ln: -6, hd: -8, hF: [12, -56], hB: [-10, 10], fF: [24, -34], fB: [-16, -28], pl: 90, pa: -100, aux: 2, glow: 0.6 },
  ppPlunge: { hip: [0, -96], ln: 8, hd: 12, hF: [26, 18], hB: [-14, 28], fF: [12, -30], fB: [-12, -26], pl: 96, pa: 92, aux: 2, glow: 1 },
  ppDiveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [2, -34], hB: [-20, -14], fF: [62, 10], fB: [-20, -40] },
  ppNeedleW: { hip: [0, -92], ln: -4, hd: -10, hF: [8, -58], hB: [-14, 14], fF: [24, -34], fB: [-16, -28], pl: 70, pa: -110, aux: 2, glow: 1 },
  ppNeedle: { hip: [0, -96], ln: 12, hd: 16, hF: [30, 34], hB: [-16, 30], fF: [26, -44], fB: [-18, -40], pl: 80, pa: 100, aux: 2, glow: 1 },
  // ---- supremo e cinemática ----
  // as duas mãos erguidas ao céu chamando os fios; depois cada mão puxa um fio
  ppXCall: { hip: [-4, -88], ln: -10, hd: -22, hF: [22, -66], hB: [-22, -64], fF: [30, 0], fB: [-30, 0], glow: 1 },
  ppXStrike: { hip: [10, -78], ln: 16, hd: -4, hF: [56, -30], hB: [-30, -46], fF: [48, 0], fB: [-40, 0], glow: 1 },
  ppXPlayA: { hip: [-4, -86], ln: -6, hd: -10, hF: [34, -54], hB: [-26, -22], fF: [30, 0], fB: [-30, 0], glow: 1 },
  ppXPlayB: { hip: [-4, -86], ln: -6, hd: -10, hF: [30, -20], hB: [-30, -56], fF: [30, 0], fB: [-30, 0], glow: 1 },
  ppXHaul: { hip: [-22, -76], ln: -24, hd: 6, hF: [-4, -4], hB: [-30, 4], fF: [44, 0], fB: [-54, 0], glow: 1 },
  ppXSwing: { hip: [12, -70], ln: 32, hd: 10, hF: [48, 30], hB: [-20, 36], fF: [52, 0], fB: [-46, 0], glow: 1 },
  ppXBow: { hip: [-6, -78], ln: 34, hd: 22, hF: [40, 36], hB: [-36, 20], fF: [26, 0], fB: [-30, 0], glow: 0.4 },
  ppXCut: { hip: [8, -84], ln: 6, hd: -6, hF: [20, -30], hB: [54, -44], fF: [42, 0], fB: [-36, 0], glow: 1 },
  ppXCutEnd: { hip: [4, -84], ln: 10, hd: 4, hF: [22, 6], hB: [40, 30], fF: [40, 0], fB: [-36, 0], glow: 0.5 },
}));

const PP_AIR = 'ppFall';
// pisão do boneco quando o titereiro pousa do rapel de fios
const PP_REEL_STOMP = ppHit(27, { dmg: 26, stun: 24, bstun: 10, kb: [320, -300], stop: 6, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', back: true });
const PP_SB_HITS = 3;        // bits dos acertos do fio fantasma (o puxão do oponente já preso os dispensa)

// puxão de quem está preso nos fios: não se bloqueia (os fios já estão amarrados nele)
const PP_YANK = Object.assign({}, HIT_DEFAULTS, {
  idx: 30, dmg: 26, stun: 40, bstun: 0, kb: [0, 0], akb: [0, -320], pullTo: 88, stop: 8, h: 'mid', fx: 'puppetString', sfx: 'strings', unblock: true, big: 1, g: 0,
});

// puxa o oponente preso nos fios por F (de qualquer distância dentro do fio); devolve se puxou
function puppetYank(M, F, O) {
  if (O.boundT <= 0 || O.boundBy !== F.slot) return false;
  O.boundT = 0;
  emit(M, 'unbind', O, { by: F.slot, yank: true });
  applyContact(M, F, O, PP_YANK, [O.x, O.y - 110], null);
  return true;
}

Object.assign(MOVES.puppeteer, {
  // troca de lugar: o boneco voa por cima do oponente e fica atrás dele; pelos fios os dois trocam de
  // posição, o boneco bate pelas costas e a cruz arremessa do novo lado. Com o boneco já no palco a
  // troca é imediata, de onde ele estiver (de longe vira um passo pelos fios)
  SF: ppMove({
    name: 'Troca de Lugar', s: 8, a: 14, r: 18, special: true, multi: true,
    anim: [
      [0, 'ready'], [4, { p: 'ppThrowW', gh: 0.3 }, 'o'], [7, { p: 'ppThrow', gh: 0.8 }, 'snap'], [11, { p: 'ppSwapPull', glow: 1, gh: 0.6 }, 'o'],
      [15, { p: 'ppSwapPull', glow: 1 }], [16, { p: 'ppWhipW', gh: 0.3 }, 'o'], [19, { p: 'ppWhip', gh: 1 }, 'snap'], [24, { p: 'ppWhip', gh: 0.3 }], [40, 'ready', 'sine'],
    ],
    inv: [8, 16], noPush: [13, 18],
    script(M, F, O, f) {
      if (f === 1) F.ppVar = ppDollOf(M, F) ? 1 : 0;
      if (f === 7) {
        const P = ppDollOf(M, F);
        if (P) { P.ctl = F.mvAt; P.strike = 0; }
        else ppThrowDoll(M, F, O, Math.abs(O.x - F.x) < 330 ? ppBehind(F, O, 84) : F.x + F.face * 270, -PP_DOLL_HIP, 6, 60, PP_MODE.stand);
      }
      // trocou com o oponente entre os dois corpos: o boneco salta e bate pelas costas dele
      if (f === 14 && ppSwap(M, F, O, ppDollOf(M, F))) {
        const P = ppDollOf(M, F), between = sgn(O.x - F.x) === sgn(P.x - O.x) && Math.abs(P.x - O.x) < 260;
        if (between) ppThrowDoll(M, F, O, ppBehind(F, O, 50), -PP_DOLL_HIP, 3, 24, PP_MODE.punch, { fly: PP_MODE.punch });
      }
    },
    dh: [{ f: 15, n: 4, pd: 'F', dmg: 30, stun: 30, bstun: 12, kb: [200, 0], pullTo: 80, stop: 6, h: 'mid', fx: 'puppet', sfx: 'wood', back: true }],
    hits: [{ f: 19, n: 4, seg: ['sh', 'eF', 'hF'], pad: 28, dmg: 40, stun: 30, bstun: 14, kb: [520, -420], stop: 8, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    ev: [[4, 'ppCrossSnap']],
    cancel: ['X'], cw: [19, 34],
  }),
  // pêndulo de fios: a cruz gira acima da cabeça e o boneco passa pela frente, pelo alto e pelas costas
  // (anti-aéreo que pega também quem pula por cima). Com o boneco no palco, é ele que salta de lá
  SU: ppMove({
    name: 'Pêndulo de Fios', s: 7, a: 14, r: 20, special: true, multi: true,
    anim: [
      [0, 'ready'], [3, { p: 'ppSkyW', gh: 0.3 }, 'o'], [7, { p: 'ppPend', pa: -35, gh: 0.8 }, 'snap'], [11, { p: 'ppPend', pa: -90, gh: 0.8 }, 'l'],
      [15, { p: 'ppPend', pa: -145, gh: 0.8 }, 'l'], [20, { p: 'ppPendEnd', pa: -195, gh: 0.6 }, 'o'], [26, { p: 'ppPendEnd', pa: -205, gh: 0.2 }], [41, { p: 'ready', gh: 0, glow: 0 }, 'sine'],
    ],
    inv: [1, 6],
    script(M, F, O, f) {
      const P = ppDollOf(M, F);
      if (f === 1) { F.ppVar = P ? 1 : 0; if (P) { F.hitMask |= 7; P.ctl = F.mvAt; P.strike = 0; } }
      if (!F.ppVar || !P) return;
      if (f === 3) ppThrowDoll(M, F, O, P.x + clamp(O.x - P.x, -80, 80), -300, 7, 0, PP_MODE.punch, { fly: PP_MODE.punch });
      if (f === 18) ppThrowDoll(M, F, O, P.x, -PP_DOLL_HIP, 8, 0, PP_MODE.stand, { fly: PP_MODE.dive });
    },
    hits: [
      { f: 7, n: 4, j: ['puppet'], pad: 34, dmg: 36, stun: 28, bstun: 12, kb: [60, -950], akb: [60, -950], stop: 6, h: 'mid', fx: 'puppetString', sfx: 'strings', chip: 3, jp: 0 },
      { f: 11, n: 4, j: ['puppet'], pad: 34, dmg: 30, stun: 26, bstun: 12, kb: [60, -900], akb: [60, -900], stop: 5, h: 'mid', fx: 'puppet', sfx: 'wood', chip: 3 },
      { f: 15, n: 5, j: ['puppet'], pad: 34, dmg: 44, stun: 30, bstun: 14, kb: [240, -700], akb: [240, -700], stop: 8, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', chip: 4, big: 1 },
    ],
    dh: [{ f: 7, n: 10, pd: 'away', w: 54, dmg: 48, stun: 30, bstun: 14, kb: [60, -1000], akb: [60, -950], stop: 8, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1, back: true, chip: 4 }],
    ev: [[7, 'ppSpiral']],
    cancel: ['X'], cw: [15, 30],
  }),
  // corpo deixado (defesa): o titereiro recua invulnerável e larga o boneco de sentinela onde estava;
  // o boneco puxa quem vier atrás dele e o fio rente ao chão entre os dois corpos o derruba. Com o
  // boneco já no palco, só o fio: de onde o titereiro está até o boneco, por mais longe que esteja
  SD: ppMove({
    name: 'Corpo Deixado', s: 4, a: 18, r: 16, special: true, multi: true,
    anim: [
      [0, 'ready'], [2, { p: 'ppLeaveW', gh: 0.4 }, 'o'], [6, { p: 'ppLeaveHop', gh: 0.8 }, 'o'], [13, { p: 'ppWireYank', glow: 1, gh: 0.4 }, 'o'],
      [16, { p: 'ppWireYank', glow: 1, hF: [30, -42] }, 'snap'], [22, { p: 'ppWireYank', glow: 0.4 }], [38, { p: 'ready', glow: 0 }, 'sine'],
    ],
    inv: [1, 11],
    script(M, F, O, f) {
      if (f === 1) {
        const P = ppDollOf(M, F);
        F.ppVar = P ? 1 : 0;
        if (P) { P.ctl = F.mvAt; P.strike = 0; }
        else ppThrowDoll(M, F, O, F.x + F.face * 16, -PP_DOLL_HIP, 3, 10, PP_MODE.stand, { fly: PP_MODE.hang, ann: true });
      }
      if (!F.ppVar && f >= 2 && f <= 12) F.vx = -F.face * (f < 8 ? 640 : 240);
    },
    dh: [
      { f: 6, n: 8, pd: 'F', w: 72, dmg: 30, stun: 30, bstun: 12, kb: [200, 0], pullTo: 62, stop: 6, h: 'mid', fx: 'puppet', sfx: 'wood', back: true },
      { f: 16, n: 5, at: 'wire', pd: 'out', dmg: 42, stun: 30, bstun: 12, kb: [80, 0], kd: true, stop: 7, h: 'low', fx: 'puppetString', sfx: 'strings', big: 1 },
    ],
    ev: [[16, 'ppWire']],
    cancel: ['X'], cw: [16, 30],
  }),
  // fio fantasma: os fios voam, prendem o oponente e o puxam (fica preso nos fios); já preso, o puxão
  // é imediato e não se bloqueia. Com o boneco no palco os fios o recolhem rente ao chão: ele arrasta
  // quem estiver no caminho até o titereiro (pelas costas, não se bloqueia) e o deixa preso
  SB: ppMove({
    name: 'Fio Fantasma', s: 7, a: 8, r: 18, special: true, multi: true,
    anim: [
      [0, 'ready'], [4, { p: 'ppGhostW', gh: 0.3 }, 'o'], [7, { p: 'ppGhost', gh: 0.8 }, 'snap'], [11, { p: 'ppGhost', pl: 250, gh: 0.5 }],
      [15, { p: 'ppYank', gh: 0.8 }, 'snap'], [21, 'ppYank'], [33, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [13, 0], [15, -240], [19, 0]],
    hits: [
      { f: 7, n: 5, seg: PP_REACH, pad: 22, dmg: 32, stun: 30, bstun: 12, kb: [0, 0], pullTo: 94, stop: 5, h: 'mid', fx: 'puppetString', sfx: 'strings', bind: 150 },
      { f: 12, n: 3, seg: PP_DOLL, pad: 22, dmg: 24, stun: 26, bstun: 12, kb: [-260, 0], stop: 5, h: 'mid', fx: 'puppetString', sfx: 'strings' },
    ],
    dh: [{ f: 4, n: 11, pd: 'F', w: 54, dmg: 34, stun: 34, bstun: 12, kb: [0, 0], pullTo: 92, stop: 6, h: 'mid', fx: 'puppetString', sfx: 'strings', back: true, bind: 150 }],
    ev: [[4, 'ppCrossSnap'], [7, 'ppThreadFlash']],
    script(M, F, O, f) {
      if (f === 1) {
        const P = ppDollOf(M, F);
        F.ppVar = P ? 1 : 0;
        if (P) { F.hitMask |= PP_SB_HITS; P.ctl = F.mvAt; P.strike = 0; }
      }
      if (F.ppVar && f === 3) ppThrowDoll(M, F, O, F.x + F.face * 36, -PP_DOLL_HIP, 11, 0, PP_MODE.hug, { fly: PP_MODE.hug });
      if (F.ppVar && f === 15) ppRecallDoll(M, F);
      if (f === 7 && puppetYank(M, F, O)) F.hitMask |= PP_SB_HITS;
    },
    // os fios trouxeram o oponente: emenda direto no golpe de chão
    cancel: ['L1', 'LF', 'K', 'KF', 'H', 'HF', 'HU', 'X'], cw: [9, 28],
  }),

  // ---------- no ar ----------
  JL: {
    name: 'Fio Aéreo', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, PP_AIR], [3, 'ppAirJabW', 'o'], [5, { p: 'ppAirJab', gh: 0.4 }, 'snap'], [9, 'ppAirJab'], [20, PP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: PP_DOLL, pad: 24, dmg: 34, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'puppet', sfx: 'wood' }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Chute Suspenso', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, PP_AIR], [4, 'ppAirKickW', 'o'], [6, { p: 'ppAirKick', gh: 0.5 }, 'snap'], [12, 'ppAirKick'], [24, PP_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: PP_LEG, pad: 20, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // pirueta suspensa: o boneco dá uma volta inteira diante do peito; o segundo acerto crava para baixo
  JH: {
    name: 'Pirueta Suspensa', s: 8, a: 12, r: 14, air: true, multi: true, landLag: 9,
    anim: [
      [0, PP_AIR], [5, { p: 'ppAirTwirl', pa: 210 }, 'o'], [8, { p: 'ppAirTwirl', pa: 300, gh: 0.8 }, 'snap'], [12, { p: 'ppAirTwirl', pa: 420, gh: 0.8 }, 'l'],
      [16, { p: 'ppAirTwirlEnd', pa: 510, gh: 0.8 }, 'l'], [20, { p: 'ppAirTwirlEnd', pa: 570, gh: 0.3 }, 'o'], [34, { p: PP_AIR, gh: 0 }, 'sine'],
    ],
    hits: [
      { f: 8, n: 4, j: ['puppet'], pad: 30, dmg: 30, stun: 20, kb: [200, -240], akb: [200, -300], stop: 4, h: 'high', fx: 'puppet', sfx: 'wood' },
      { f: 14, n: 5, seg: PP_DOLL, pad: 28, dmg: 44, stun: 22, kb: [220, -200], akb: [150, 1000], gb: true, stop: 8, h: 'high', fx: 'puppetBig', sfx: 'woodHit', big: 1 },
    ],
    ev: [[8, 'ppTrail']],
    cancel: ['JS', 'JSD'], cw: [14, 24],
  },
  // boneco cadente: o boneco é jogado para baixo em diagonal, acerta quem estiver no caminho e fica de
  // pé no palco onde cair (DOIS CORPOS); o tranco devolve o titereiro um pouco para cima
  JS: ppMove({
    name: 'Boneco Cadente', s: 7, a: 10, r: 16, air: true, special: true, landLag: 8,
    anim: [[0, PP_AIR], [4, { p: 'ppAirDiveW', gh: 0.3 }, 'o'], [7, { p: 'ppAirThrowDown', gh: 0.9 }, 'snap'], [12, 'ppAirThrowDown'], [20, { p: 'ppAirThrowDown', glow: 0.2 }, 'o'], [33, PP_AIR, 'sine']],
    impulse: [[7, -380]],
    script(M, F, O, f) {
      if (f !== 7) return;
      const d = O.x - F.x, near = Math.abs(d) < 320 && sgn(d) === F.face;
      ppThrowDoll(M, F, O, near ? O.x + F.face * 26 : F.x + F.face * 220, -PP_DOLL_HIP, 9, 0, PP_MODE.stand, { fly: PP_MODE.dive, ann: true });
    },
    dh: [{ f: 8, n: 9, pd: 'out', w: 50, dmg: 46, stun: 28, bstun: 12, kb: [160, 0], akb: [160, 600], stop: 7, h: 'high', fx: 'puppetBig', sfx: 'woodHit', big: 1, chip: 3 }],
    ev: [[6, 'ppTrail']],
  }),
  // fio descendente: o boneco estala para baixo
  JLD: {
    name: 'Fio Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, PP_AIR], [3, 'ppAirDownW', 'o'], [5, { p: 'ppAirDown', gh: 0.5 }, 'snap'], [9, 'ppAirDown'], [20, PP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: PP_DOLL, pad: 24, dmg: 36, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'puppet', sfx: 'wood' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda do teatro: desce com o boneco por baixo; no chão o palco racha e uma onda de lascas corre para os lados
  JHD: {
    name: 'Queda do Teatro', s: 9, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, PP_AIR], [6, { p: 'ppPlungeW', gh: 0.4 }, 'o'], [9, { p: 'ppPlunge', gh: 1 }, 'snap'], [23, { p: 'ppPlunge', gh: 0.5 }], [35, { p: PP_AIR, gh: 0 }, 'sine']],
    impulse: [[9, 1650, 120]],
    hits: [{ f: 9, n: 14, seg: [PP_DOLL, PP_LEG], pad: 22, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 7, h: 'high', fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    ev: [[9, 'ppTrail']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'splinterWave', { side: 1 }); spawnProjectile(M, F, O, 'splinterWave', { side: -1 }); },
  },
  // pisão do titereiro: mergulho em diagonal que quica no alvo e devolve o titereiro ao ar
  JKD: {
    name: 'Pisão do Titereiro', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, PP_AIR], [4, { p: 'ppTuck' }, 'o'], [6, { p: 'ppDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'ppDiveKick', gh: 0.4 }], [32, PP_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: PP_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'hit', sfx: 'K' }],
  },
  // rapel de fios: o titereiro desce pelos fios até o boneco do palco (sem boneco no palco, ele o larga
  // logo abaixo e desce até lá), com os pés à frente; no pouso o boneco bate junto
  JSD: ppMove({
    name: 'Rapel de Fios', s: 6, a: 20, r: 12, air: true, special: true, multi: true, landEnds: true, landLag: 10,
    anim: [[0, PP_AIR], [4, { p: 'ppReelW', gh: 0.3 }, 'o'], [7, { p: 'ppReel', gh: 0.9 }, 'snap'], [26, { p: 'ppReel', gh: 0.5 }], [38, PP_AIR, 'sine']],
    script(M, F, O, f) {
      if (f === 1) F.ppVar = ppDollOf(M, F) ? 1 : 0;
      if (f === 3) {
        const P = ppDollOf(M, F);
        if (P) { P.ctl = F.mvAt; P.strike = 0; }
        else ppThrowDoll(M, F, O, F.x + F.face * 150, -PP_DOLL_HIP, 4, 0, PP_MODE.stand);
      }
      const P = ppDollOf(M, F);
      if (P && f >= 7) {
        const tx = P.x - (sgn(P.x - F.x) || F.face) * 34;
        F.vx = clamp((tx - F.x) * 9, -1300, 1300); F.vy = Math.max(F.vy, 950);
        if (Math.abs(tx - F.x) > 24) F.face = sgn(tx - F.x) || F.face;
      }
    },
    hits: [{ f: 7, n: 19, seg: PP_LEG, pad: 24, dmg: 48, stun: 24, bstun: 14, kb: [260, -160], akb: [200, 640], stop: 6, h: 'high', fx: 'hit', sfx: 'K' }],
    onLand(M, F, O) {
      const P = ppDollOf(M, F);
      if (P) { ppDollHit(M, F, O, P, PP_REEL_STOMP, 'away', 64); emit(M, 'mvfx', F, { name: 'ppStageQuake', o: {}, mv: 'JSD' }); }
    },
    ev: [[7, 'ppTrail']],
  }),

  // ---------- supremo ----------
  // as duas mãos sobem chamando os fios do céu; eles descem sobre a área à frente e prendem quem estiver lá
  X: {
    name: 'Teatro das Almas', super: true, special: true, freeze: 44,
    s: 46, a: 4, r: 30,
    anim: [
      [0, 'ready'], [8, { p: 'ppXCall', hd: -10 }, 'o'], [20, 'ppXCall'], [34, { p: 'ppXCall', hip: [-6, -90], hd: -26 }, 'sine'], [42, { p: 'ppXCall', hd: -16 }],
      [46, { p: 'ppXStrike', gh: 1 }, 'snap'], [58, { p: 'ppXStrike', gh: 0.3 }], [80, { p: 'ready', gh: 0, glow: 0 }, 'sine'],
    ],
    hits: [{ f: 46, n: 4, box: [20, -440, 340, 440], dmg: 40, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'puppetHuge', sfx: 'strings', chip: 30, g: 60, big: 2, cine: 'soulTheatre' }],
    ev: [[6, 'ppX'], [46, 'ppXStrike']],
  },
});

// ---------- projéteis ----------
// onda de lascas no chão quando o boneco cai do teatro (uma para cada lado)
PROJ.splinterWave = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 24, stun: 18, bstun: 10, kb: [320, -420], stop: 4, h: 'low', fx: 'puppet', sfx: 'wood', chip: 3 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 13; return P.face > 0 ? [P.x, -80, r, 80] : [P.x - r, -80, r, 80]; },
};
// ---------- cinemática do supremo ----------
// pendurado pelos fios dourados: pulsos puxados para cima, cabeça erguida pelo fio, joelhos dobrados
const PP_STRUNG = { p: 'stand', hip: [0, -88], ln: -6, hd: -18, hF: [24, -56], hB: [-22, -54], fF: [12, -30], fB: [-14, -22] };
const PP_STRUNG2 = { p: 'stand', hip: [2, -90], ln: 4, hd: -8, hF: [28, -52], hB: [-18, -56], fF: [16, -24], fB: [-10, -30] };
Object.assign(GENERIC_ANIMS, {
  cineStrung: {
    k: [[0, { p: 'hit', ln: -18, hd: -14 }], [8, PP_STRUNG, 'o'], [20, PP_STRUNG2, 'sine'], [32, PP_STRUNG, 'sine'], [44, PP_STRUNG2, 'sine'],
      [56, PP_STRUNG, 'sine'], [68, PP_STRUNG2, 'sine'], [80, PP_STRUNG, 'sine']],
    blend: 3,
  },
  // cada puxão sacode o corpo pendurado, que volta a pender dos fios
  cineStrungJolt: {
    k: [[0, Object.assign({}, PP_STRUNG, { hip: [-8, -92], ln: -30, hd: -34, fF: [20, -40], fB: [-18, -34] })], [3, Object.assign({}, PP_STRUNG, { hip: [-10, -94], ln: -36, hd: -36 })], [10, PP_STRUNG, 'sine']],
    blend: 1,
  },
  // a marionete dança: os joelhos sobem alternados e os braços pendem dos pulsos
  cineStrungDance: {
    k: [[0, Object.assign({}, PP_STRUNG, { fF: [24, -54], fB: [-12, -10] })], [8, Object.assign({}, PP_STRUNG, { fF: [10, -8], fB: [-24, -52], hd: 6 }), 'sine'], [16, Object.assign({}, PP_STRUNG, { fF: [24, -54], fB: [-12, -10] }), 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // os fios cortados: o corpo desaba de uma vez
  cineStrungLimp: {
    k: [[0, PP_STRUNG], [4, { p: 'flyBack', ln: 30, hd: 30, hF: [20, 40], hB: [-10, 44], fF: [10, -6], fB: [-10, -4] }, 'o']],
    blend: 1,
  },
});

CHAR_DEFS.puppeteer.anims['cine.soulTheatre'] = {
  k: [
    // segura os fios do céu enquanto eles erguem o oponente; depois toca o boneco: uma mão de cada vez
    [0, { p: 'ppXStrike', glow: 1 }], [10, { p: 'ppXCall', glow: 1 }, 'o'], [24, { p: 'ppXPlayA', glow: 1 }, 'o'], [40, { p: 'ppXPlayB', glow: 1 }, 'o'],
    [50, { p: 'ppXPlayA', glow: 1 }, 'o'], [60, { p: 'ppXPlayB', glow: 1 }, 'o'], [70, { p: 'ppXPlayA', glow: 1 }, 'o'], [80, { p: 'ppXCall', glow: 1 }, 'o'],
    // puxa os fios para trás: o oponente passa por cima e bate atrás; de novo para a frente
    [84, { p: 'ppXHaul', glow: 1, gh: 0.6 }, 'o'], [100, { p: 'ppXSwing', glow: 1, turn: 0.5, gh: 1 }, 'snap'],
    [108, { p: 'ppXHaul', glow: 1, turn: 1 }, 'o'], [126, { p: 'ppXSwing', glow: 1, turn: 2, gh: 1 }, 'snap'],
    // ergue de novo e faz a reverência à plateia
    [134, { p: 'ppXCall', glow: 1, turn: 2, gh: 0 }, 'o'], [146, { p: 'ppXBow', glow: 0.6, turn: 2 }, 'o'], [160, { p: 'ppXBow', glow: 0.5, turn: 2, hd: 28 }],
    // corta os fios com a mão de trás e assiste a queda
    [166, { p: 'ppXCut', glow: 1, turn: 2 }, 'o'], [172, { p: 'ppXCutEnd', glow: 0.8, turn: 2, gh: 1 }, 'snap'], [196, { p: 'ready', glow: 0, turn: 2, gh: 0 }, 'sine'],
  ],
  blend: 2,
};

CINE.soulTheatre = {
  len: 196, aAnim: 'cine.soulTheatre',
  vAnim: [[0, 'cineHit'], [8, 'cineStrung'], [24, 'cineStrungJolt'], [40, 'cineStrungDance'], [84, 'cineStrung'], [100, 'cineFall'], [106, 'cineStrung'], [126, 'cineFall'], [134, 'cineStrung'], [146, 'cineStrungDance'], [166, 'cineStrungLimp']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const ax = clamp(A.x, -lim + 220, lim - 220);
    const up = ax + f * 150, behind = ax - f * 180, front = ax + f * 200;
    return {
      // o oponente é erguido pelos fios onde foi preso, sacudido, girado por cima do titereiro (bate
      // atrás, depois na frente), erguido de novo para a reverência e largado quando os fios se cortam
      // (as alturas são dos pés: pendurado a ~120 do chão, os pulsos erguidos pelos fios ficam no alto da cena)
      v: [[0, D.x, D.y], [12, D.x, -110, 'o'], [24, D.x, -125], [27, D.x, -90, 'o'], [34, D.x, -125, 'sine'], [40, D.x, -115],
        [52, D.x, -135, 'sine'], [64, D.x, -112, 'sine'], [76, D.x, -135, 'sine'], [84, up, -160, 'sine'],
        [92, ax - f * 40, -230, 'o'], [100, behind, -10, 'i2'], [106, behind, -40, 'o'], [116, ax, -230, 'o'],
        [126, front, -10, 'i2'], [134, front, -60, 'o'], [146, front, -125, 'o'], [166, front, -125], [172, front, -110, 'o'], [196, front, -110]],
      // o titereiro fica plantado (recua um passo para puxar)
      a: [[0, ax, 0], [82, ax, 0], [92, ax - f * 20, 0, 'o'], [108, ax - f * 20, 0], [118, ax + f * 10, 0, 'o'], [196, ax + f * 10, 0]],
    };
  },
  events: [
    [2, 'ppDescend'], [12, 'dmg', { dmg: 16, fx: 'puppetString', sfx: 'strings' }], [24, 'ppJolt'], [27, 'dmg', { dmg: 14, fx: 'puppetString', sfx: 'strings' }],
    [40, 'ppDanceTune'], [48, 'dmg', { dmg: 14, fx: 'puppetString', sfx: 'strings' }], [60, 'dmg', { dmg: 14, fx: 'puppetString', sfx: 'strings' }], [72, 'dmg', { dmg: 14, fx: 'puppetString', sfx: 'strings' }],
    [84, 'ppHaul'], [100, 'ppSlam'], [100, 'dmg', { dmg: 30, fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    [116, 'ppHaul'], [126, 'ppSlam'], [126, 'dmg', { dmg: 34, fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    [146, 'ppBow'], [166, 'ppCut'],
  ],
  final: { f: 172, hit: { dmg: 120, stun: 44, kb: [160, 900], gb: true, stop: 18, h: 'mid', fx: 'puppetHuge', sfx: 'stringsCut', big: 2 } },
  cam: [[0, 'victim', 1.1], [14, 'victim', 0.95], [30, 'mid', 0.9], [82, 'mid', 0.85], [100, 'victim', 1.0], [112, 'mid', 0.85], [126, 'victim', 1.0], [140, 'mid', 0.9], [146, 'mid', 1.0], [162, 'victim', 1.05], [172, 'victim', 0.95], [184, 'mid', 1.0]],
};

// ---------- entrada e vitória ----------
// entra de reverência, tira a cartola para a plateia, levanta a cruz e o boneco acorda nos fios
CHAR_DEFS.puppeteer.anims.intro = {
  k: [
    [0, { p: 'ppXBow', hd: 26, glow: 0 }], [24, { p: 'ppXBow', hd: 20 }, 'sine'], [40, { p: 'ppXPlayB', glow: 0.3 }, 'o'], [52, { p: 'ppXPlayB', hB: [-34, -60], glow: 0.4 }, 'sine'],
    [64, { p: 'ppTwirlW', glow: 0.4 }, 'o'], [72, { p: 'ppTwirl', pa: -20, glow: 0.8, gh: 0.6 }, 'snap'], [84, { p: 'ppTwirl', pa: -40, glow: 0.5 }], [110, { p: 'ready', glow: 0, gh: 0 }, 'sine'],
  ],
  blend: 2,
};
// vitória: o boneco faz a pirueta, o titereiro se curva e tira a cartola
CHAR_DEFS.puppeteer.anims.victory = {
  k: [[0, 'ready'], [8, { p: 'ppTwirlW', glow: 0.3 }, 'o'], [14, { p: 'ppStar', pa: -30, glow: 0.8, gh: 0.6 }, 'snap'], [34, { p: 'ppStar', pa: -60, glow: 0.4 }], [50, { p: 'ppXBow', glow: 0.2 }, 'sine'], [100, { p: 'ppXBow', hd: 26, glow: 0 }]],
  blend: 3,
};

// a IA deixa o boneco no palco de longe (a marionete lançada que erra, o boneco cadente, o corpo
// deixado), troca de lugar para fechar a pinça, usa o pêndulo como anti-aéreo e o corpo deixado para
// sair da pressão; com o oponente preso nos fios, troca de lugar ou puxa e emenda
Object.assign(AI_DATA.puppeteer, {
  far: ['SN', 'SN', 'SD', 'SF'], mid: ['HF', 'SN', 'SF', 'SD', 'SB'], antiAir: ['SU', 'HU', 'LU'], counter: 'SD', wall: 'SF', approach: ['SF'],
  combos: AI_DATA.puppeteer.combos.concat([['L1', 'L2', 'SU'], ['K', 'SF'], ['L1', 'L2', 'SF'], ['K', 'K2', 'SF']]),
  punish: AI_DATA.puppeteer.punish.concat([['L1', 'L2', 'SF']]),
  yank: [['SB', 'L1', 'L2', 'LC'], ['SB', 'K', 'KC'], ['SF'], ['SB', 'HF']],
});
