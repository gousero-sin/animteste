// Crown — especiais, golpes aéreos e o supremo. O Arremesso Mental usa o destroço da órbita ou arranca o mais perto do chão,
// que pode vir pelas costas do oponente; sem nenhum, rasga uma laje na frente dela. O Recolher baixa a emoção. A Ave que
// Emerge é o anti-aéreo: a alma sai do peito dela por um instante. A Passagem da Sombra atravessa o chão e sai atrás dele.
// Supremo: a Ave da Noite Sem Fim — ela ergue o oponente, os destroços o esmagam, a alma sai do tamanho do palco, atravessa o
// corpo dele cinco vezes, o embrulha nas asas e abre de uma vez.
'use strict';

const CRW_ROCK_RISE = 14;       // quadros em que o destroço arrancado do chão sobe antes de voar
const CRW_ROCK_FALL = 1500;     // gravidade do destroço depois do arremesso
const CRW_FEATHER_V = 1240;
const CRW_FEATHER_FAN = [-14, 4, 22];  // ângulos do leque de penas no ar, em graus

Object.assign(CHAR_DEFS.crown.poses, crwPoses({
  // arremesso: a mão sobe arrancando e desce apontando
  crwTossW: { hip: [-10, -74], ln: 10, hd: 6, hF: [22, 30], hB: [-16, 14], fF: [28, 0], fB: [-40, 0], pl: 40, pa: 70, aux: 0, glow: 0.6, sq: 0.97 },
  crwTossUp: { hip: [-6, -92], ln: -12, hd: -14, hF: [18, -62], hB: [-20, 6], fF: [26, 0], fB: [-34, -3], pl: 40, pa: -94, aux: 0, glow: 1 },
  crwToss: { hip: [14, -76], ln: 20, hd: -4, hF: [62, -8], hB: [-30, 10], fF: [50, 0], fB: [-36, 0], pl: 30, pa: 4, aux: 0, glow: 0.9 },
  // recolher: sobe de pernas cruzadas e as mãos fecham devagar na frente do peito
  crwMedW: { hip: [-2, -84], ln: 6, hd: 12, hF: [22, 8], hB: [-14, 12], fF: [14, 0], fB: [-14, 0], glow: 0.3 },
  crwMed: { hip: [-2, -116], ln: 0, hd: 12, hF: [22, 2], hB: [16, 6], fF: [34, -42], fB: [-20, -38], glow: 0.7 },
  crwMed2: { hip: [-2, -122], ln: -2, hd: 8, hF: [20, -2], hB: [14, 2], fF: [34, -46], fB: [-20, -42], glow: 1 },
  // ave que emerge: dobra sobre o peito e arqueia de vez, a ave sobe de dentro dela
  crwBirdW: { hip: [-4, -58], ln: 30, hd: 16, hF: [18, 22], hB: [8, 20], fF: [34, 0], fB: [-38, 0], pl: 22, pa: 40, aux: 4, glow: 0.7, sq: 0.95 },
  crwBird: { hip: [4, -94], ln: -22, hd: -24, hF: [36, -30], hB: [-38, -18], fF: [20, -6], fB: [-20, -8], pl: 96, pa: -64, aux: 4, glow: 1, sq: 1.04 },
  crwBirdTop: { hip: [2, -96], ln: -18, hd: -22, hF: [22, -56], hB: [-34, -24], fF: [16, -18], fB: [-16, -14], pl: 140, pa: -86, aux: 4, glow: 1 },
  // passagem da sombra: afunda na própria capa e sai do outro lado de asa aberta
  crwSinkW: { hip: [-4, -60], ln: 16, hd: 14, hF: [14, 14], hB: [6, 18], fF: [20, 0], fB: [-22, 0], glow: 0.7 },
  crwSink: { hip: [0, -16], ln: 30, hd: 16, hF: [10, 10], hB: [4, 12], fF: [14, 0], fB: [-14, 0], vis: 0.4, glow: 1 },
  crwEmerge: { hip: [6, -90], ln: 10, hd: -6, hF: [58, -24], hB: [-40, -10], fF: [24, -8], fB: [-22, -2], pl: 92, pa: -8, aux: 2, glow: 1 },
  crwEmergeEnd: { hip: [4, -84], ln: 8, hd: -2, hF: [42, -2], hB: [-20, 8], fF: [34, 0], fB: [-30, 0], pl: 56, pa: 50, aux: 2, glow: 0.3 },
  // no ar
  crwAirFlickW: { hip: [0, -88], ln: -6, hd: 2, hF: [14, -30], hB: [-16, 6], fF: [18, -30], fB: [-18, -18], pl: 34, pa: -60, aux: 1 },
  crwAirFlick: { hip: [0, -88], ln: 10, hd: 2, hF: [52, -2], hB: [-18, 10], fF: [20, -28], fB: [-20, -14], pl: 80, pa: 14, aux: 1, glow: 0.5 },
  crwAirKickW: { hip: [0, -88], ln: 6, hd: 4, hF: [26, -14], hB: [-22, 2], fF: [20, -50], fB: [-16, -18] },
  crwAirKick: { hip: [0, -88], ln: -22, hd: 12, hF: [18, -20], hB: [-34, -6], fF: [94, -36], fB: [-22, -20], glow: 0.3 },
  crwAirWingW: { hip: [0, -88], ln: -14, hd: -6, hF: [20, -52], hB: [-18, -4], fF: [14, -30], fB: [-16, -14], pl: 96, pa: -104, aux: 2, glow: 0.7 },
  crwAirWing: { hip: [0, -86], ln: 24, hd: 10, hF: [46, 16], hB: [-16, 10], fF: [20, -40], fB: [-24, -8], pl: 118, pa: 52, aux: 2, glow: 1 },
  crwAirCastW: { hip: [0, -90], ln: -8, hd: 2, hF: [8, -22], hB: [14, -14], fF: [16, -30], fB: [-14, -16], pl: 30, pa: 170, aux: 0, glow: 0.7 },
  crwAirCast: { hip: [0, -88], ln: 14, hd: -2, hF: [60, -8], hB: [-34, 4], fF: [18, -32], fB: [-22, -20], pl: 28, pa: 8, aux: 0, glow: 1 },
  crwAirLowW: { hip: [0, -88], ln: -8, hd: 0, hF: [18, -30], hB: [-16, 4], fF: [16, -28], fB: [-16, -16], pl: 34, pa: -70, aux: 1 },
  crwAirLow: { hip: [0, -88], ln: 18, hd: 10, hF: [36, 20], hB: [-14, 10], fF: [16, -32], fB: [-20, -14], pl: 84, pa: 72, aux: 1, glow: 0.4 },
  crwStompW: { hip: [0, -90], ln: 4, hd: 8, hF: [28, -30], hB: [-26, -24], fF: [18, -58], fB: [-16, -40] },
  crwStomp: { hip: [0, -86], ln: 14, hd: 14, hF: [30, -36], hB: [-32, -32], fF: [24, 0], fB: [-14, -38], glow: 0.3 },
  crwDropW: { hip: [0, -90], ln: -14, hd: -10, hF: [14, -54], hB: [-18, 2], fF: [14, -36], fB: [-14, -18], pl: 86, pa: -90, aux: 3, glow: 0.7 },
  crwDrop: { hip: [0, -86], ln: 30, hd: 12, hF: [30, 26], hB: [-12, 14], fF: [20, -44], fB: [-24, -14], pl: 110, pa: 84, aux: 3, glow: 1 },
  // mergulho: dobra a capa e cai como ave
  crwDiveW: { hip: [0, -96], ln: -18, hd: -12, hF: [34, -36], hB: [-40, -28], fF: [12, -30], fB: [-14, -22], glow: 0.8 },
  crwDive: { hip: [0, -90], ln: 52, hd: 26, hF: [58, 18], hB: [-6, 34], fF: [-22, -32], fB: [-40, -24], pl: 54, pa: 46, aux: 4, glow: 1 },
  // supremo: abre as duas mãos, sobe e a capa enche o palco
  crwXGather: { hip: [-2, -74], ln: 16, hd: 16, hF: [18, 16], hB: [8, 18], fF: [20, 0], fB: [-22, 0], glow: 0.8, sq: 0.96 },
  crwXOpen: { hip: [-2, -104], ln: -12, hd: -18, hF: [56, -28], hB: [-54, -26], fF: [10, -14], fB: [-10, -8], pl: 26, pa: -60, aux: 3, glow: 1 },
  crwXGrab: { hip: [6, -100], ln: 8, hd: -6, hF: [62, -26], hB: [-48, -10], fF: [14, -20], fB: [-12, -12], pl: 60, pa: -12, aux: 3, glow: 1 },
  crwXLift: { hip: [4, -108], ln: -8, hd: -14, hF: [44, -56], hB: [-48, -14], fF: [14, -24], fB: [-12, -16], pl: 40, pa: -72, aux: 3, glow: 1 },
  crwXArch: { hip: [0, -124], ln: -34, hd: -34, hF: [42, -34], hB: [-50, -34], fF: [8, -36], fB: [-8, -28], glow: 1 },
  crwXCommand: { hip: [2, -116], ln: -6, hd: -8, hF: [58, -30], hB: [-50, -30], fF: [10, -26], fB: [-10, -18], glow: 1 },
  crwXClose: { hip: [0, -112], ln: 6, hd: 10, hF: [24, -6], hB: [18, -2], fF: [10, -20], fB: [-10, -14], glow: 0.8 },
  crwXRelease: { hip: [4, -118], ln: -14, hd: -22, hF: [62, -40], hB: [-60, -40], fF: [10, -28], fB: [-10, -20], glow: 1 },
  crwXLand: { hip: [-2, -80], ln: 10, hd: 18, hF: [24, 10], hB: [-12, 14], fF: [18, 0], fB: [-20, 0], glow: 0.3 },
}));

Object.assign(MOVES.crown, {
  // ---------- especiais ----------
  SF: {
    name: 'Arremesso Mental', desc: 'Atira um destroço da órbita, arranca o mais perto do chão ou rasga uma laje à frente.', s: 13, a: 3, r: 22, special: true,
    anim: [[0, 'ready'], [5, { p: 'crwTossW', gh: 0.2 }, 'o'], [9, { p: 'crwTossUp', gh: 0.4 }, 'o'], [13, { p: 'crwToss', gh: 0.9 }, 'snap'], [18, 'crwToss'], [28, { p: 'crwToss', hF: [48, 10], glow: 0.2 }, 'o'], [38, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 13) return;
      if (F.crwOrbit > 0) { F.crwOrbit--; spawnProjectile(M, F, O, 'crwRock', { from: 'orbit', k: M.frame % 5 }); return; }
      const i = crwPieceNear(F, CRW_PULL_RANGE);
      if (i >= 0) { const Q = F.crwPieces.splice(i, 1)[0]; spawnProjectile(M, F, O, 'crwRock', { from: 'floor', x: Q.x, k: Q.k }); return; }
      spawnProjectile(M, F, O, 'crwSlab', {});
    },
    ev: [[5, 'crwGather'], [13, 'crwThrowFx']],
    cancel: ['X'], cw: [13, 32],
  },
  SD: {
    name: 'Recolher', desc: 'Baixa a emoção, enche o medidor e puxa os destroços do chão para a órbita. Apanhar nessa hora dói.', s: 4, a: 44, r: 12, special: true, multi: true,
    anim: [[0, 'ready'], [6, { p: 'crwMedW' }, 'o'], [14, 'crwMed', 'o'], [30, 'crwMed2', 'sine'], [46, 'crwMed', 'sine'], [52, 'crwMedW', 'sine'], [60, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f === 12) crwCollect(M, F);
      F.vy = 0;
    },
    hits: [],
    ev: [[8, 'crwMedOn'], [12, 'crwCollectFx'], [46, 'crwMedOff']],
  },
  SU: {
    name: 'Ave que Emerge', desc: 'Anti-aéreo: a alma sai do peito dela por um instante e lança quem estiver em cima.', s: 8, a: 7, r: 24, special: true, landEnds: true, landLag: 10,
    anim: [[0, 'ready'], [4, { p: 'crwBirdW', gh: 0.2 }, 'o'], [8, { p: 'crwBird', gh: 1 }, 'snap'], [12, { p: 'crwBirdTop', gh: 0.8 }], [16, { p: 'crwBirdTop', pl: 110, gh: 0.3 }], [26, { p: 'crwFallAir', gh: 0 }, 'o'], [39, 'crwFallAir']],
    impulse: [[8, -760, 80]],
    inv: [1, 9],
    hits: [{ f: 8, n: 7, seg: CRW_REACH, pad: 34, dmg: 72, stun: 30, bstun: 14, kb: [60, -1180], akb: [60, -1080], stop: 8, h: 'mid', fx: 'crwWingBig', sfx: 'crwCaw', big: 1, jp: 0, chip: 4, tk: true }],
    ev: [[4, 'crwGather'], [8, 'crwBirdBurst']],
    jc: true, cancel: ['X'], cw: [8, 26],
  },
  SB: {
    name: 'Passagem da Sombra', desc: 'Afunda na própria capa, atravessa o chão e sai atrás do oponente, de asa aberta.', s: 22, a: 4, r: 20, special: true, cd: 110,
    anim: [[0, 'ready'], [5, { p: 'crwSinkW', gh: 0.2 }, 'o'], [11, 'crwSink', 'i'], [18, { p: 'crwSink', vis: 0 }], [19, { p: 'crwSink', vis: 0.4 }], [22, { p: 'crwEmerge', gh: 1, vis: 1 }, 'snap'], [26, 'crwEmerge'], [34, 'crwEmergeEnd', 'o'], [46, 'ready', 'sine']],
    inv: [5, 21], noPush: [5, 24],
    script(M, F, O, f) {
      if (f === 15) { const x0 = F.x; crossUp(M, F, O, 96); emit(M, 'crwCross', F, { x0, x1: F.x }); }
      if (f < 22) F.vx = 0;
    },
    hits: [{ f: 22, n: 4, seg: [CRW_REACH, CRW_BODY], pad: 30, dmg: 62, stun: 28, bstun: 14, kb: [620, -280], akb: [620, -320], wb: true, stop: 8, h: 'mid', fx: 'crwWingBig', sfx: 'crwWingB', big: 1, chip: 3, tk: true }],
    ev: [[5, 'crwSinkFx'], [18, 'crwEmergeFx']],
    cancel: ['X'], cw: [22, 34],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Fio no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, CRW_AIR], [3, 'crwAirFlickW', 'o'], [5, { p: 'crwAirFlick', gh: 0.4 }, 'snap'], [9, 'crwAirFlick'], [20, CRW_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CRW_REACH, pad: 20, dmg: 34, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'crwClaw', sfx: 'crwFlick', tk: true }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Chute em Queda Lenta', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, CRW_AIR], [4, 'crwAirKickW', 'o'], [6, { p: 'crwAirKick', gh: 0.5 }, 'snap'], [12, 'crwAirKick'], [24, CRW_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: CRW_LEG, pad: 20, dmg: 48, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'crwFoot', sfx: 'crwKickS' }],
    ev: [[6, 'crwCapeSnap']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Asa Cadente', s: 9, a: 6, r: 15, air: true, landLag: 9,
    anim: [[0, CRW_AIR], [5, { p: 'crwAirWingW', gh: 0.2 }, 'o'], [9, { p: 'crwAirWing', gh: 1 }, 'snap'], [15, 'crwAirWing'], [30, CRW_AIR, 'sine']],
    hits: [{ f: 9, n: 6, seg: CRW_REACH, pad: 26, dmg: 62, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'crwWingBig', sfx: 'crwWingB', big: 1, tk: true }],
    ev: [[5, 'crwWingFx']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  // leque de três penas de sombra, para a frente e para baixo
  JS: {
    name: 'Leque de Penas', desc: 'Solta três penas de sombra em leque. Ela para um instante no ar.', s: 8, a: 3, r: 18, air: true, special: true, landLag: 8,
    anim: [[0, CRW_AIR], [5, { p: 'crwAirCastW', gh: 0.2 }, 'o'], [8, { p: 'crwAirCast', gh: 1 }, 'snap'], [12, 'crwAirCast'], [29, CRW_AIR, 'sine']],
    impulse: [[8, -220, -60]],
    script(M, F, O, f) { if (f === 8) for (const a of CRW_FEATHER_FAN) spawnProjectile(M, F, O, 'crwFeather', { a }); },
    ev: [[8, 'crwFanFx']],
  },
  JLD: {
    name: 'Fio Descendente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, CRW_AIR], [3, 'crwAirLowW', 'o'], [5, { p: 'crwAirLow', gh: 0.5 }, 'snap'], [9, 'crwAirLow'], [20, CRW_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: CRW_REACH, pad: 22, dmg: 34, stun: 18, kb: [120, -80], akb: [100, 620], stop: 4, h: 'high', fx: 'crwClaw', sfx: 'crwFlick', tk: true }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JKD: {
    name: 'Pisão Silencioso', s: 7, a: 6, r: 12, air: true, landLag: 7,
    anim: [[0, CRW_AIR], [4, 'crwStompW', 'o'], [7, { p: 'crwStomp', gh: 0.6 }, 'snap'], [13, 'crwStomp'], [25, CRW_AIR, 'sine']],
    impulse: [[7, 640]],
    hits: [{ f: 7, n: 6, seg: CRW_LEG, pad: 22, dmg: 46, stun: 22, kb: [120, -120], akb: [80, 760], stop: 6, h: 'high', fx: 'crwFoot', sfx: 'crwKickS' }],
    cancel: ['JS', 'JSD'], cw: [7, 18],
  },
  JHD: {
    name: 'Palma de Cima', s: 10, a: 5, r: 16, air: true, landLag: 9,
    anim: [[0, CRW_AIR], [6, 'crwDropW', 'o'], [10, { p: 'crwDrop', gh: 0.8 }, 'snap'], [15, 'crwDrop'], [31, CRW_AIR, 'sine']],
    hits: [{ f: 10, n: 5, seg: CRW_REACH, pad: 30, dmg: 60, stun: 26, kb: [100, -200], akb: [70, 980], gb: true, stop: 8, h: 'high', fx: 'crwClawBig', sfx: 'crwFist', big: 1, tk: true }],
    ev: [[5, 'crwGather'], [10, 'crwFistFx']],
    cancel: ['JS'], cw: [10, 22],
  },
  // mergulho: dobra a capa e cai em diagonal com a ave à frente; quica se acertar
  JSD: {
    name: 'Mergulho da Ave', desc: 'Cai em diagonal com a ave à frente e quica no alvo.', s: 8, a: 16, r: 10, air: true, special: true, landEnds: true, landLag: 10,
    anim: [[0, CRW_AIR], [5, { p: 'crwDiveW', gh: 0.3 }, 'o'], [8, { p: 'crwDive', gh: 1 }, 'snap'], [24, { p: 'crwDive', gh: 0.5 }], [34, CRW_AIR, 'sine']],
    impulse: [[8, 1250, 780]],
    hitBounce: [240, 780],
    hits: [{ f: 8, n: 16, seg: [CRW_REACH, CRW_BODY], pad: 26, dmg: 58, stun: 24, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 6, h: 'high', fx: 'crwWingBig', sfx: 'crwCaw', big: 1, tk: true }],
    ev: [[5, 'crwCapeFlare'], [8, 'crwDiveFx']],
  },

  // ---------- supremo ----------
  // sobe de capa aberta, o céu escurece, e a mão agarra: o que conecta abre a cinemática
  X: {
    name: 'Ave da Noite Sem Fim', desc: 'Ergue o oponente, os destroços o esmagam, a alma sai do tamanho do palco, atravessa o corpo dele cinco vezes e o embrulha nas asas.', super: true, special: true, freeze: 46,
    s: 48, a: 8, r: 30,
    anim: [
      [0, 'ready'], [8, { p: 'crwXGather' }, 'o'], [26, { p: 'crwXGather', hd: 22 }, 'sine'], [38, { p: 'crwXOpen', gh: 0.5 }, 'snap'], [46, 'crwXOpen', 'sine'],
      [48, { p: 'crwXGrab', gh: 1 }, 'snap'], [56, { p: 'crwXGrab', gh: 0.3 }], [86, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [38, 0], [44, 120], [48, 700], [52, 0]],
    hits: [{ f: 48, n: 8, box: [-20, -260, 340, 260], dmg: 40, stun: 40, bstun: 26, kb: [200, -200], stop: 10, h: 'mid', fx: 'crwHuge', sfx: 'crwFist', chip: 30, g: 60, big: 2, cine: 'crwNight' }],
    ev: [[8, 'crwXCharge'], [38, 'crwXFlare'], [48, 'crwFistFx']],
  },
});

// ---------- projéteis ----------
// destroço: o da órbita sai direto; o do chão sobe por 14 quadros e vai até o oponente, venha de onde vier. O que erra cai no
// chão e volta a ser destroço
PROJ.crwRock = {
  life: 90, hits: 1, noReflect: false,
  hit: { dmg: 58, stun: 26, bstun: 14, kb: [420, -220], akb: [420, -300], stop: 7, h: 'high', fx: 'crwRockFx', sfx: 'crwRockHit', chip: 5, g: 20, big: 1, tk: true },
  init(M, P, F, O, o) {
    P.k = o.k || 0; P.fly = false; P.lv = crwLevel(F); P.home = F.slot;
    if (o.from === 'orbit') { P.x = F.x + F.face * 60; P.y = F.y - 160; crwRockAim(P, O); return; }
    P.x = o.x; P.y = -18; P.vx = 0; P.vy = -420;
  },
  step(M, P) {
    // rebatido, o dono muda; o destroço que cai continua sendo dela
    const F = M.fighters[P.home], O = M.fighters[1 - P.owner];
    if (!P.fly && P.t >= CRW_ROCK_RISE) crwRockAim(P, O);
    if (P.fly) P.vy += CRW_ROCK_FALL * 0.2 * DT;
    else P.vy *= 0.92;
    P.x += P.vx * DT; P.y += P.vy * DT;
    // caiu no chão sem acertar: volta a ser destroço
    if (P.fly && P.y >= -14) { crwPieceAdd(M, F, P.x, P.k); killProj(M, P, 'floor'); }
    if (Math.abs(P.x) > crwLim() + 10) { crwPieceAdd(M, F, clamp(P.x, -crwLim(), crwLim()), P.k); killProj(M, P, 'wall'); }
  },
  active(P) { return P.fly; },
  box(P) { return [P.x - 42, P.y - 38, 84, 76]; },
};
function crwRockAim(P, O) {
  const ax = O.x - P.x, ay = O.y - 100 - P.y, d = Math.hypot(ax, ay) || 1, v = CRW_ROCK_V[P.lv || 0];
  P.fly = true; P.vx = ax / d * v; P.vy = ay / d * v; P.face = sgn(P.vx) || P.face;
}
// sem destroço: rasga uma laje rente ao chão, logo à frente dela
PROJ.crwSlab = {
  life: 14, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 32, stun: 22, bstun: 11, kb: [260, -280], stop: 5, h: 'low', fx: 'crwRockFx', sfx: 'crwRockHit', chip: 3, g: 12, tk: true },
  init(M, P, F) { P.face = F.face; P.x = F.x + F.face * 130; P.y = 0; },
  box(P) { const r = 60 + P.t * 9; return [P.x - r / 2, -110, r, 110]; },
};
// pena de sombra: corre no ângulo do leque e some
PROJ.crwFeather = {
  life: 34, hits: 1, noReflect: false,
  hit: { dmg: 20, stun: 16, bstun: 8, kb: [160, -60], akb: [160, -240], stop: 3, h: 'high', fx: 'crwClaw', sfx: 'crwFlick', chip: 2, g: 6, tk: true },
  init(M, P, F, O, o) {
    const a = (o.a || 0) * DEG;
    P.face = F.face; P.a = o.a || 0;
    P.x = F.x + F.face * 50; P.y = F.y - 110;
    P.vx = F.face * Math.cos(a) * CRW_FEATHER_V; P.vy = Math.sin(a) * CRW_FEATHER_V;
  },
  box(P) { return [P.x - 26, P.y - 14, 52, 28]; },
};

// ---------- cinemática do supremo ----------
const CRW_X_ROCKS = [46, 58, 70];                 // os destroços esmagam
const CRW_X_PASSES = [108, 122, 136, 150, 164];   // a ave atravessa
const CRW_X_FINAL = 206;
const CRW_X_LEN = 252;

CHAR_DEFS.crown.anims['cine.crwNight'] = {
  k: [
    [0, { p: 'crwXGrab', gh: 0.5 }], [14, 'crwXGrab', 'sine'], [22, 'crwXLift', 'o'], [44, 'crwXLift', 'sine'],
    [48, { p: 'crwXLift', hF: [44, -62] }, 'snap'], [60, { p: 'crwXLift', hF: [50, -48] }, 'snap'], [72, { p: 'crwXLift', hF: [44, -64] }, 'snap'],
    [84, 'crwXGather', 'o'], [94, 'crwXGather', 'sine'], [100, { p: 'crwXArch', gh: 0.6 }, 'snap'], [112, 'crwXArch', 'sine'],
    [120, 'crwXCommand', 'o'], [176, { p: 'crwXCommand', hd: -14 }, 'sine'], [190, { p: 'crwXClose', gh: 0.2 }, 'o'], [204, 'crwXClose', 'sine'],
    [CRW_X_FINAL, { p: 'crwXRelease', gh: 1 }, 'snap'], [222, 'crwXRelease', 'sine'], [240, 'crwXLand', 'o'], [CRW_X_LEN, 'crwXLand'],
  ],
  blend: 1,
};

CINE.crwNight = {
  len: CRW_X_LEN, aAnim: 'cine.crwNight',
  vAnim: [[0, 'cineHit'], [10, 'crwHeld'], [100, 'cineHitLoop'], [188, 'crwHeld']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 80;
    const ax = clamp(A.x, -lim, lim);
    // ela fica a 260 dele, para a asa caber; encurralado, fica do lado de cá
    let vx = ax + f * 270;
    if (Math.abs(vx) > lim) vx = clamp(vx, -lim, lim);
    return {
      a: [[0, A.x, 0], [12, ax, -30, 'o'], [100, ax, -70, 'sine'], [216, ax, -70], [240, ax, 0, 'i']],
      v: [[0, D.x, D.y], [22, vx, -170, 'o'], [84, vx, -200, 'sine'], [100, vx, -280, 'o'], [CRW_X_FINAL, vx, -300]],
    };
  },
  events: [[1, 'crwXOpenFx'], [24, 'crwXRise']]
    .concat(CRW_X_ROCKS.map(f => [f - 6, 'crwXRockIn']))
    .concat(CRW_X_ROCKS.map(f => [f, 'dmg', { dmg: 18, fx: 'crwRockFx', sfx: 'crwRockHit', big: 1 }]))
    .concat([[84, 'crwXHush'], [100, 'crwXBirdOut']])
    .concat(CRW_X_PASSES.map(f => [f, 'crwXPass']))
    .concat(CRW_X_PASSES.map(f => [f, 'dmg', { dmg: 24, fx: 'crwWing', sfx: 'crwWingB', big: 1 }]))
    .concat([[178, 'crwXWrap'], [CRW_X_FINAL - 2, 'crwXSnap'], [CRW_X_FINAL, 'crwXBlast'], [240, 'crwXSettle']]),
  final: { f: CRW_X_FINAL, hit: { dmg: 118, stun: 44, kb: [520, -760], stop: 18, h: 'mid', fx: 'crwHuge', sfx: 'crwBurst', big: 2 } },
  cam: [[0, 'mid', 1.1], [24, 'victim', 1.3], [84, 'mid', 1.02], [100, 'attacker', 1.15], [116, 'mid', 0.86], [178, 'victim', 1.18], [204, 'victim', 1.55], [CRW_X_FINAL + 2, 'victim', 1.12], [232, 'mid', 1]],
};
