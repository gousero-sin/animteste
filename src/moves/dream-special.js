// Senhor do Sono — a areia, os golpes aéreos e o supremo. No Sonhar (F.snoRealmT) todo especial sai no formato pesadelo, maior e
// com peça própria (`night` no projétil). Especiais: Punhado de Areia (a nuvem em cone que soma Sono a quem atravessa), Mariposa
// Dormideira (lenta, teleguiada de leve e destrutível), Areia que Engole (a zona que atrasa), Redemoinho (anti-aéreo) e Sair da
// Vigília (desfaz-se em areia e reaparece). Supremo: O Último Sonho.
'use strict';

const SNO_CLOUD_LIFE = 150, SNO_CLOUD_SLEEP = 0.52;
const SNO_ZONE_R = 92, SNO_ZONE_R_NIGHT = 150, SNO_ZONE_K = 0.58, SNO_ZONE_SLEEP = 0.36, SNO_ZONE_LIFE = 320;
const SNO_MOTH_SPEED = 300, SNO_MOTH_TURN = 1.7, SNO_MOTH_LIFE = 260, SNO_MOTH_SLEEP = 30;
const SNO_LEAVE_CD = 170;

// o que o oponente acertou com o golpe dele (a mariposa pode ser destruída no ar)
function snoAttackTouches(D, box) {
  if (D.st !== 'attack' || !D.mv) return false;
  const mv = moveOf(D);
  if (!mv) return false;
  for (const h of mv.hits) {
    const k = D.mf - h.f;
    if (k < 0 || k >= h.n) continue;
    for (const b of h.boxes[k]) if (overlapBox(worldBox(D, b), box)) return true;
  }
  return false;
}
function snoInZone(D, box) {
  for (const hu of hurtboxes(D)) if (overlapBox(box, hu)) return true;
  return false;
}
const snoNight = F => F.snoRealmT > 0;
const snoHitOf = (o) => Object.assign({}, HIT_DEFAULTS, { idx: 0, akb: o.akb || [o.kb[0], Math.min(o.kb[1], -380)] }, o);

Object.assign(CHAR_DEFS.dream.poses, snoPoses({
  // o punhado: a mão vem da bolsa, sobe até a boca invisível e o cone sai de um sopro
  snoHandful: { hip: [-4, -90], ln: -2, hd: 8, hF: [22, -20], hB: [-8, 40], fF: [24, 0], fB: [-30, 0], pl: 8, pa: -50, aux: 1, glow: 0.6 },
  snoBlow: { hip: [10, -84], ln: 14, hd: 2, hF: [60, -18], hB: [-14, 36], fF: [42, 0], fB: [-30, 0], pl: 34, pa: -8, aux: 1, glow: 1 },
  snoBlowEnd: { hip: [6, -86], ln: 8, hd: 6, hF: [52, 2], hB: [-10, 38], fF: [38, 0], fB: [-28, 0], glow: 0.2 },
  // a mariposa: as mãos se abrem em concha e ela sai voando
  snoCup: { hip: [-4, -88], ln: 0, hd: 14, hF: [30, -8], hB: [24, -4], fF: [22, 0], fB: [-26, 0], pl: 4, pa: -40, aux: 4, glow: 0.6 },
  snoRelease: { hip: [6, -90], ln: 6, hd: -2, hF: [58, -28], hB: [20, -14], fF: [30, 0], fB: [-26, 0], pl: 30, pa: -30, aux: 4, glow: 1 },
  // areia que engole: a mão desce até o chão e a palma gira
  snoStoop: { hip: [-2, -70], ln: 24, hd: 10, hF: [40, 26], hB: [-8, 38], fF: [28, 0], fB: [-32, 0], glow: 0.4 },
  snoFloorHand: { hip: [6, -50], ln: 40, hd: 14, hF: [44, 44], hB: [-10, 38], fF: [38, 0], fB: [-40, 0], glow: 1 },
  // redemoinho: o braço gira por cima da cabeça
  snoSpinUpW: { hip: [-2, -66], ln: 16, hd: 6, hF: [30, 30], hB: [-14, 30], fF: [32, 0], fB: [-32, 0], pl: 10, pa: 50, aux: 1, glow: 0.6 },
  snoSpinUp: { hip: [6, -92], ln: -6, hd: -16, hF: [46, -42], hB: [-18, 8], fF: [32, 0], fB: [-24, 0], pl: 58, pa: -74, aux: 1, glow: 1 },
  snoSpinTop: { hip: [4, -98], ln: -12, hd: -20, hF: [26, -58], hB: [-16, 14], fF: [26, -4], fB: [-20, 0], pl: 76, pa: -88, aux: 1, glow: 0.6 },
  // sair da vigília: a capa fecha e ele vira areia
  snoFold: { hip: [-2, -84], ln: 4, hd: 18, hF: [18, 6], hB: [12, 8], fF: [14, 0], fB: [-14, 0], glow: 0.5 },
  snoSpread: { hip: [0, -92], ln: -4, hd: 4, hF: [50, -18], hB: [-46, -16], fF: [16, 0], fB: [-16, 0], glow: 0.6 },
  // ---- no ar ----
  snoAirPointW: { hip: [0, -92], ln: -6, hd: 4, hF: [22, -26], hB: [-12, 20], fF: [18, -26], fB: [-14, -12], pl: 6, pa: -50, aux: 1, glow: 0.3 },
  snoAirPoint: { hip: [0, -90], ln: 14, hd: 6, hF: [58, 10], hB: [-14, 22], fF: [16, -32], fB: [-20, -16], pl: 52, pa: 14, aux: 3, glow: 1 },
  snoAirKnW: { hip: [0, -90], ln: 8, hd: 4, hF: [24, 14], hB: [-14, 22], fF: [24, -46], fB: [-6, -28] },
  snoAirKn: { hip: [0, -90], ln: -16, hd: 6, hF: [12, 14], hB: [-20, 20], fF: [84, -30], fB: [-8, -34] },
  snoAirHamW: { hip: [0, -94], ln: -12, hd: -8, hF: [10, -56], hB: [-16, 16], fF: [20, -26], fB: [-14, -14], pl: 42, pa: -72, aux: 2, glow: 0.6 },
  snoAirHam: { hip: [0, -88], ln: 30, hd: 12, hF: [52, 30], hB: [-14, 26], fF: [8, -34], fB: [-22, -18], pl: 74, pa: 48, aux: 2, glow: 1 },
  snoAirFlingW: { hip: [0, -92], ln: -8, hd: 2, hF: [-4, -24], hB: [-10, 36], fF: [18, -28], fB: [-14, -14], pl: 6, pa: -40, aux: 1, glow: 0.6 },
  snoAirFling: { hip: [0, -90], ln: 12, hd: 6, hF: [58, 18], hB: [-14, 28], fF: [18, -30], fB: [-16, -16], pl: 30, pa: 24, aux: 1, glow: 1 },
  snoAirDrop: { hip: [0, -92], ln: 10, hd: 14, hF: [24, 48], hB: [-14, 46], fF: [10, -26], fB: [-12, -24], pl: 34, pa: 80, aux: 1, glow: 1 },
  snoAirElbW: { hip: [0, -92], ln: -8, hd: 0, hF: [8, -36], hB: [-12, 20], fF: [18, -28], fB: [-12, -14] },
  snoAirElb: { hip: [0, -90], ln: 22, hd: 12, hF: [44, 30], hB: [-8, 24], fF: [16, -36], fB: [-14, -20], pl: 40, pa: 40, aux: 3, glow: 0.8 },
  snoAirStomp: { hip: [0, -88], ln: -28, hd: 16, hF: [-2, -18], hB: [-22, -6], fF: [58, 12], fB: [-20, -38] },
  // ---- supremo ----
  snoXReach: { hip: [4, -92], ln: 6, hd: 0, hF: [60, -20], hB: [-8, 40], fF: [22, 0], fB: [-16, 0], pl: 30, pa: -14, aux: 1, glow: 1 },
  snoXWait: { hip: [2, -92], ln: 2, hd: 6, hF: [54, -6], hB: [-8, 42], fF: [20, 0], fB: [-16, 0], glow: 0.6 },
  snoXGone: { hip: [0, -60], ln: 4, hd: 12, hF: [18, 30], hB: [-12, 30], fF: [14, 0], fB: [-14, 0], vis: 0 },
  snoXFlick: { hip: [12, -88], ln: 12, hd: -2, hF: [60, -22], hB: [-10, 38], fF: [38, 0], fB: [-22, 0], glow: 1 },
  snoXFlickW: { hip: [0, -92], ln: -2, hd: 6, hF: [30, -14], hB: [-8, 42], fF: [28, 0], fB: [-22, 0], glow: 0.6 },
}));

const SNO_SP_AIR = 'snoHang';

Object.assign(MOVES.dream, {
  // punhado de areia: a nuvem em cone fica no ar e soma Sono a quem atravessar
  SN: {
    name: 'Punhado de Areia', s: 12, a: 3, r: 21, special: true,
    desc: 'Sopra uma nuvem de areia em cone que fica no ar e soma Sono a quem atravessa. Pule por cima ou passe rápido.',
    anim: [[0, 'ready'], [5, { p: 'snoPouch' }, 'o'], [9, { p: 'snoHandful', gh: 0.2 }, 'sine'], [12, { p: 'snoBlow', gh: 0.8 }, 'snap'], [16, 'snoBlow'], [24, 'snoBlowEnd', 'o'], [36, 'ready', 'sine']],
    proj: [[12, 'snoCloud']],
    hits: [{ f: 12, n: 3, seg: SNO_SAND, pad: 20, dmg: 30, stun: 20, bstun: 10, kb: [160, 0], stop: 4, h: 'mid', fx: 'snoGrit', sfx: 'snoBlow', chip: 2, sleep: 6 }],
    ev: [[5, 'snoPouchDip'], [12, 'snoBlowFx']],
    cancel: ['X'], cw: [12, 28],
  },
  // mariposa dormideira: sai das mãos em concha, lenta, e procura o rosto
  SF: {
    name: 'Mariposa Dormideira', s: 14, a: 3, r: 17, special: true,
    desc: 'Solta uma mariposa lenta que persegue de leve. Se pegar, soma muito Sono. Pode ser destruída com um golpe.',
    anim: [[0, 'ready'], [6, { p: 'snoCup' }, 'sine'], [12, { p: 'snoCup', hd: 18 }], [14, { p: 'snoRelease', gh: 0.7 }, 'snap'], [18, 'snoRelease'], [25, { p: 'snoRelease', hF: [44, -6], pl: 0 }, 'o'], [34, 'ready', 'sine']],
    proj: [[14, 'snoMoth']],
    ev: [[6, 'snoCupFx'], [14, 'snoMothFree']],
    cancel: ['X'], cw: [14, 24], whiffCancel: true,
  },
  // areia que engole: a palma gira no chão e a zona abre à frente
  SD: {
    name: 'Areia que Engole', s: 15, a: 2, r: 17, special: true,
    desc: 'Abre uma zona de areia movediça à frente: quem pisa anda devagar e soma Sono. Quem pula não sente.',
    anim: [[0, 'ready'], [6, { p: 'snoStoop', gh: 0.2 }, 'sine'], [11, { p: 'snoFloorHand', gh: 0.3 }, 'o'], [15, { p: 'snoFloorHand', hF: [52, 46], gh: 0.4 }, 'sine'], [18, 'snoFloorHand'], [24, 'snoStoop', 'o'], [34, 'ready', 'sine']],
    proj: [[15, 'snoQuick']],
    ev: [[11, 'snoFloorSpin']],
    cancel: ['X'], cw: [15, 22], whiffCancel: true,
  },
  // redemoinho: anti-aéreo. O braço gira, invulnerável no começo, e uma coluna de areia sobe à frente
  SU: {
    name: 'Redemoinho', s: 9, a: 5, r: 26, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: uma coluna de areia sobe à frente, invulnerável no começo.',
    anim: [[0, 'ready'], [4, { p: 'snoSpinUpW', gh: 0.2 }, 'o'], [9, { p: 'snoSpinUp', gh: 0.9 }, 'snap'], [14, { p: 'snoSpinTop', gh: 0.5 }], [29, { p: 'snoHang', gh: 0 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [5, 140], [10, 0]],
    inv: [1, 9],
    proj: [[9, 'snoWhirl']],
    hits: [{ f: 9, n: 5, seg: SNO_SAND, pad: 22, dmg: 34, stun: 26, bstun: 13, kb: [50, -860], akb: [50, -820], stop: 6, h: 'mid', fx: 'snoGrit', sfx: 'snoWhirl', chip: 2, sleep: 5 }],
    ev: [[4, 'snoPouchDip']],
    jc: true, cancel: ['X'], cw: [9, 24],
  },
  // sair da vigília: desfaz-se em areia, invulnerável, e reaparece atrás de quem estiver perto
  SB: {
    name: 'Sair da Vigília', s: 8, a: 22, r: 14, special: true, cd: SNO_LEAVE_CD, noPush: [3, 30],
    desc: 'Desfaz-se em areia, invulnerável, e reaparece atrás do oponente (ou mais perto dele, se estiver longe). Tem recarga.',
    anim: [
      [0, 'ready'], [4, { p: 'snoFold', gh: 0.3 }, 'o'], [8, { p: 'snoFold', hip: [-2, -70], vis: 0.3 }, 'sine'], [12, 'snoGone', 'sine'], [24, 'snoGone'],
      [28, { p: 'snoFold', vis: 0.5 }, 'o'], [31, { p: 'snoSpread', gh: 0.4 }, 'o'], [36, { p: 'snoSpread', gh: 0 }], [44, 'ready', 'sine'],
    ],
    inv: [3, 31],
    ev: [[5, 'snoLeaveFx'], [26, 'snoReturnFx']],
    script(M, F, O, f) {
      if (f === 12 && snoNight(F)) spawnProjectile(M, F, O, 'snoDoubleBurst', {});
      if (f !== 24) return;
      const lim = snoLim(), d = O.x - F.x;
      const x = Math.abs(d) < 520 ? O.x + (sgn(d) || F.face) * 104 : O.x - (sgn(d) || F.face) * 260;
      F.x = clamp(Math.abs(x) > lim ? O.x - (sgn(d) || F.face) * 104 : x, -lim, lim);
      F.face = sgn(O.x - F.x) || F.face;
      F.vx = 0;
    },
    cancel: ['X'], cw: [30, 40], whiffCancel: true,
  },

  // ---------- no ar ----------
  JL: {
    name: 'Aceno do Alto', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, SNO_SP_AIR], [3, 'snoAirPointW', 'o'], [5, { p: 'snoAirPoint', gh: 0.4 }, 'snap'], [9, 'snoAirPoint'], [20, SNO_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: SNO_SAND, pad: 15, dmg: 32, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'snoGrit', sfx: 'snoFlick', sleep: 2 }],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Nuvem', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, SNO_SP_AIR], [4, 'snoAirKnW', 'o'], [6, { p: 'snoAirKn', gh: 0.5 }, 'snap'], [12, 'snoAirKn'], [24, SNO_SP_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: SNO_LEG_HIP, pad: 19, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'snoThud', sfx: 'snoKick', sleep: 2 }],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  // martelo de areia: a mão enorme desce e crava
  JH: {
    name: 'Martelo de Areia', s: 10, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, SNO_SP_AIR], [5, { p: 'snoAirHamW', gh: 0.2 }, 'sine'], [10, { p: 'snoAirHam', gh: 1 }, 'snap'], [18, { p: 'snoAirHam', gh: 0.3 }], [33, SNO_SP_AIR, 'sine']],
    hits: [{ f: 10, n: 8, seg: SNO_SAND, pad: 24, dmg: 62, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'snoSandHand', sfx: 'snoSlam', big: 1, sleep: 5 }],
    cancel: ['JS', 'JSD'], cw: [10, 25],
  },
  // punhado do alto: joga areia em diagonal. No Sonhar, três
  JS: {
    name: 'Punhado do Alto', s: 8, a: 3, r: 17, air: true, special: true, landLag: 8,
    desc: 'Atira um punhado de areia em diagonal: soma Sono a quem pegar. No Sonhar, três em leque.',
    anim: [[0, SNO_SP_AIR], [3, { p: 'snoAirFlingW', gh: 0.2 }, 'o'], [8, { p: 'snoAirFling', gh: 0.8 }, 'snap'], [11, 'snoAirFling'], [28, SNO_SP_AIR, 'sine']],
    impulse: [[8, -140, 90]],
    proj: [[8, 'snoFlung']],
    ev: [[8, 'snoFlingFx']],
    script(M, F, O, f) {
      if (f === 8 && snoNight(F)) { spawnProjectile(M, F, O, 'snoFlung', { i: 1 }); spawnProjectile(M, F, O, 'snoFlung', { i: -1 }); }
    },
  },
  JLD: {
    name: 'Dedo Cadente', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, SNO_SP_AIR], [3, 'snoAirElbW', 'o'], [5, { p: 'snoAirElb', gh: 0.5 }, 'snap'], [9, 'snoAirElb'], [20, SNO_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: SNO_SAND, pad: 17, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'snoGrit', sfx: 'snoFlick', sleep: 2 }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda de grão: despenca de mãos abertas e o pouso levanta um lençol de areia
  JHD: {
    name: 'Queda de Grão', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, SNO_SP_AIR], [5, { p: 'snoAirHamW', gh: 0.3 }, 'o'], [8, { p: 'snoAirDrop', gh: 1 }, 'snap'], [22, { p: 'snoAirDrop', gh: 0.5 }], [34, { p: SNO_SP_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1500, 110]],
    hits: [{ f: 8, n: 14, seg: [SNO_SAND, SNO_LEG], pad: 21, dmg: 62, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'snoBurst', sfx: 'snoSlam', big: 1, sleep: 4 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'snoDune', { side: 1 }); spawnProjectile(M, F, O, 'snoDune', { side: -1 }); emit(M, 'mvfx', F, { name: 'snoLandBurst', o: {}, mv: 'JHD' }); },
  },
  // pisão lento: desce de sola e quica no alvo
  JKD: {
    name: 'Pisão de Sonâmbulo', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, SNO_SP_AIR], [4, { p: 'snoTuck' }, 'o'], [6, { p: 'snoAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'snoAirStomp', gh: 0.4 }], [32, SNO_SP_AIR, 'sine']],
    impulse: [[6, 1050, 760]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: SNO_LEG, pad: 21, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'snoThud', sfx: 'snoKick', sleep: 3 }],
  },
  // areia que desce: o corpo vira um fio de areia em diagonal até o chão
  JSD: {
    name: 'Areia que Desce', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Desce em diagonal como um fio de areia; no pouso, a areia corre para os dois lados e soma Sono.',
    anim: [[0, SNO_SP_AIR], [3, { p: 'snoAirFlingW', gh: 0.2 }, 'o'], [8, { p: 'snoAirDrop', gh: 1, pl: 54, pa: 60 }, 'snap'], [20, { p: 'snoAirDrop', gh: 0.6 }], [32, SNO_SP_AIR, 'sine']],
    impulse: [[8, 1380, 300]],
    hits: [{ f: 8, n: 12, seg: SNO_SAND, pad: 24, dmg: 54, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'snoBurst', sfx: 'snoBurst', big: 1, chip: 3, sleep: 6 }],
    onLand(M, F, O) {
      const night = snoNight(F);
      spawnProjectile(M, F, O, 'snoDune', { side: 1, night }); spawnProjectile(M, F, O, 'snoDune', { side: -1, night });
      emit(M, 'mvfx', F, { name: 'snoLandBurst', o: {}, mv: 'JSD' });
    },
  },

  // ---------- supremo ----------
  // estende a mão devagar e abre os dedos: quem a areia alcançar abre a cinemática
  X: {
    name: 'O Último Sonho', super: true, special: true, freeze: 44,
    desc: 'Abre a mão e a areia sobe: o oponente adormece no ar, cai através do chão, passa por portas abertas, um rosto de estrelas o encontra e a ampulheta do céu vira. Ele acorda com um golpe seco. Cobra a reserva inteira do Sonhar.',
    s: 46, a: 8, r: 28,
    anim: [
      [0, 'ready'], [10, 'snoPouch', 'sine'], [24, { p: 'snoOffer' }, 'sine'], [40, { p: 'snoOffer', hip: [2, -94] }], [46, { p: 'snoXReach', gh: 0.7 }, 'snap'], [54, 'snoXReach'], [82, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 46, n: 8, box: [-20, -260, 420, 260], dmg: 30, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'snoBurst', sfx: 'snoXGrab', chip: 30, g: 60, big: 2, cine: 'snoLastDream' }],
    ev: [[10, 'snoPouchDip'], [24, 'snoXOffer'], [46, 'snoXOpen']],
  },
});

// ---------- projéteis ----------
// a nuvem: um cone de areia que cresce e fica. Não bate: quem atravessa respira. No Sonhar é uma nuvem com mão que arranha
PROJ.snoCloud = {
  life: SNO_CLOUD_LIFE, hits: 1, limit: 1, noClash: true, noReflect: true, rehit: 30,
  hit: { dmg: 18, stun: 16, bstun: 8, kb: [90, -40], akb: [90, -260], stop: 3, h: 'mid', fx: 'snoGrit', sfx: 'snoBlow', chip: 1, g: 6 },
  init(M, P, F) {
    P.o.night = snoNight(F);
    P.x = F.x + F.face * 90; P.y = F.y - 118; P.face = F.face;
    if (P.o.night) { P.life = 210; P.hits = 6; }
  },
  active(P) { return !!P.o.night && P.t > 8; },
  step(M, P) {
    P.x += P.face * (P.t < 30 ? 120 : 26) * DT;
    if (P.o.night) return;
    const D = M.fighters[1 - P.owner], box = projBox(P);
    const inside = snoInZone(D, box);
    P.o.touch = inside;
    if (inside) snoAddSleep(M, M.fighters[P.owner], D, SNO_CLOUD_SLEEP);
  },
  // cone que abre para a frente: curto e fino no começo
  box(P) {
    const k = clamp(P.t / 26, 0.3, 1), n = P.o.night ? 1.5 : 1, L = 250 * k * n, H = 190 * k * n;
    return P.face > 0 ? [P.x - 30, P.y - H / 2 + 14, L, H] : [P.x + 30 - L, P.y - H / 2 + 14, L, H];
  },
};
// a mariposa: lenta, procura o rosto de leve, soma muito Sono; um golpe a destrói
PROJ.snoMoth = {
  life: SNO_MOTH_LIFE, hits: 1, limit: 2, rehit: 18,
  hit: { dmg: 30, stun: 26, bstun: 10, kb: [120, -60], akb: [120, -260], stop: 6, h: 'mid', fx: 'snoMothHit', sfx: 'snoMothHit', chip: 2, g: 10, sleep: SNO_MOTH_SLEEP },
  init(M, P, F) {
    P.o.night = snoNight(F);
    P.x = F.x + F.face * 86; P.y = F.y - 150; P.face = F.face;
    P.o.a = F.face > 0 ? -0.2 : Math.PI + 0.2;
    const v = P.o.night ? SNO_MOTH_SPEED * 1.2 : SNO_MOTH_SPEED;
    P.vx = Math.cos(P.o.a) * v; P.vy = Math.sin(P.o.a) * v;
    if (P.o.night) { P.hits = 2; P.hitOverride = snoHitOf({ dmg: 46, stun: 30, bstun: 12, kb: [160, -90], akb: [160, -300], stop: 7, h: 'mid', fx: 'snoMothHit', sfx: 'snoMothHit', big: 1, chip: 4, g: 16 }); }
  },
  // destruída no próprio passo, não pode acertar no mesmo quadro
  active(P) { return !P.dead; },
  step(M, P) {
    const D = M.fighters[1 - P.owner], v = Math.hypot(P.vx, P.vy) || SNO_MOTH_SPEED;
    const want = Math.atan2(D.y - 130 - P.y, D.x - P.x);
    let da = want - P.o.a;
    while (da > Math.PI) da -= TAU;
    while (da < -Math.PI) da += TAU;
    P.o.a += clamp(da, -SNO_MOTH_TURN * DT, SNO_MOTH_TURN * DT);
    P.vx = Math.cos(P.o.a) * v; P.vy = Math.sin(P.o.a) * v;
    P.x += P.vx * DT;
    // o voo de mariposa: sobe e desce sem rumo em cima do caminho
    P.y += P.vy * DT + Math.sin(P.t * 0.3) * 2.2;
    P.y = Math.min(P.y, -26);
    if (snoAttackTouches(D, projBox(P))) {
      emit(M, 'snoMothDead', M.fighters[P.owner], { px: P.x, py: P.y });
      killProj(M, P, 'swat');
    }
  },
  box(P) { const r = P.o.night ? 46 : 30; return [P.x - r, P.y - r, r * 2, r * 2]; },
};
// areia que engole: não bate. Quem pisa anda devagar e soma Sono. No Sonhar é uma boca: maior, e os dentes fecham uma vez
PROJ.snoQuick = {
  life: SNO_ZONE_LIFE, hits: 1, limit: 1, noClash: true, noReflect: true, rehit: 99,
  hit: { dmg: 72, stun: 30, bstun: 14, kb: [40, -760], akb: [40, -760], stop: 9, h: 'low', fx: 'snoBurst', sfx: 'snoBite', big: 1, chip: 4, g: 20 },
  init(M, P, F) {
    P.o.night = snoNight(F);
    P.o.r = P.o.night ? SNO_ZONE_R_NIGHT : SNO_ZONE_R;
    const lim = snoLim() - 40;
    P.x = clamp(F.x + F.face * (P.o.night ? 210 : 176), -lim, lim); P.y = 0; P.face = F.face;
    if (P.o.night) P.life = 180;
    emit(M, 'snoZoneNew', F, { id: P.id, px: P.x, r: P.o.r, night: P.o.night, life: P.life });
  },
  active(P) { return !!P.o.night && P.t >= 66 && P.t < 76; },
  step(M, P) {
    const D = M.fighters[1 - P.owner];
    P.o.on = false;
    if (P.t < 12 || Math.abs(D.x - P.x) > P.o.r || D.y < -8 || isInvulnerable(D)) return;
    P.o.on = true;
    D.moveK = Math.min(D.moveK, SNO_ZONE_K); D.moveT = Math.max(D.moveT, 8);
    if (D.st === 'dash' || D.st === 'backdash' || D.st === 'run') D.vx *= 0.9;
    snoAddSleep(M, M.fighters[P.owner], D, SNO_ZONE_SLEEP);
  },
  box(P) { return [P.x - P.o.r, -150, P.o.r * 2, 150]; },
};
// o redemoinho: coluna que sobe à frente. No Sonhar, mais larga e com vários acertos
PROJ.snoWhirl = {
  life: 34, hits: 1, noClash: true, noReflect: true, rehit: 12,
  hit: { dmg: 60, stun: 30, bstun: 14, kb: [40, -1040], akb: [40, -1020], stop: 8, h: 'mid', fx: 'snoBurst', sfx: 'snoWhirl', big: 1, chip: 4, g: 20, jp: 0, sleep: 8 },
  init(M, P, F) {
    P.o.night = snoNight(F);
    const lim = snoLim();
    P.x = clamp(F.x + F.face * (P.o.night ? 110 : 92), -lim, lim); P.y = 0; P.face = F.face;
    if (P.o.night) { P.life = 58; P.hits = 3; P.hitOverride = snoHitOf({ dmg: 34, stun: 26, bstun: 10, kb: [20, -860], akb: [20, -780], stop: 6, h: 'mid', fx: 'snoBurst', sfx: 'snoWhirl', chip: 3, g: 12, jp: 0 }); }
    emit(M, 'snoWhirlNew', F, { id: P.id, px: P.x, night: P.o.night });
  },
  active(P) { return P.t >= 2 && P.t < P.life - 8; },
  box(P) {
    const n = P.o.night ? 1.5 : 1, h = Math.min(330 * n, 80 + P.t * 34);
    return [P.x - 54 * n, -h, 108 * n, h];
  },
};
// no Sonhar, sair da vigília deixa um duplo de areia que explode onde ele estava
PROJ.snoDoubleBurst = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 46, stun: 24, bstun: 12, kb: [220, -360], stop: 6, h: 'mid', fx: 'snoBurst', sfx: 'snoBurst', big: 1, chip: 3, g: 14 },
  init(M, P, F) { P.x = F.x; P.y = F.y; P.face = F.face; },
  active(P) { return P.t >= 2 && P.t < 12; },
  box(P) { return [P.x - 92, -220, 184, 220]; },
};
// o punhado do alto
PROJ.snoFlung = {
  life: 40, hits: 1,
  hit: { dmg: 36, stun: 22, bstun: 12, kb: [220, -120], akb: [200, -300], stop: 5, h: 'high', fx: 'snoGrit', sfx: 'snoFlick', chip: 3, g: 12, sleep: 10 },
  init(M, P, F, O, o) {
    const i = o.i || 0, a = (26 + i * 18) * DEG, v = 960;
    P.o.night = snoNight(F);
    P.x = F.x + F.face * 76; P.y = F.y - 122; P.face = F.face;
    P.vx = F.face * Math.cos(a) * v; P.vy = Math.sin(a) * v;
  },
  active(P) { return !P.dead; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -6) { emit(M, 'snoFlungOut', M.fighters[P.owner], { px: P.x }); killProj(M, P, 'floor'); }
  },
  box(P) { return [P.x - 28, P.y - 24, 56, 48]; },
};
// duna rasteira do pouso: corre rente ao chão para um lado
PROJ.snoDune = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 28, stun: 20, bstun: 10, kb: [280, -420], stop: 5, h: 'low', fx: 'snoGrit', sfx: 'snoSlam', chip: 3, g: 10, sleep: 5 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; P.o.night = !!o.night; },
  box(P) { const r = (P.o.night ? 80 : 50) + P.t * (P.o.night ? 22 : 16); return P.face > 0 ? [P.x, -84, r, 84] : [P.x - r, -84, r, 84]; },
};

// ---------- cinemática do supremo: O Último Sonho ----------
const SNO_X_LEN = 332, SNO_X_FINAL = 306;
const SNO_X_DOORS = [92, 124, 156];
const SNO_X_SQUEEZE = [244, 262];

CHAR_DEFS.dream.anims['cine.snoLastDream'] = {
  k: [
    // a mão aberta; fecha devagar e o oponente dorme. Depois ele não está mais lá: só volta para o golpe seco
    [0, { p: 'snoXReach', glow: 1 }], [34, { p: 'snoXWait' }, 'sine'], [58, { p: 'snoCloseHand', glow: 0.6 }, 'sine'], [68, { p: 'snoCloseHand', vis: 0.4 }, 'sine'], [78, 'snoXGone', 'sine'],
    [296, 'snoXGone'], [300, { p: 'snoXFlickW', vis: 1 }, 'o'], [305, 'snoXFlickW'], [306, { p: 'snoXFlick', gh: 1 }, 'snap'], [314, { p: 'snoXFlick', gh: 0.2 }], [326, 'snoStand', 'sine'], [332, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.snoLastDream = {
  len: SNO_X_LEN, aAnim: 'cine.snoLastDream',
  vAnim: [[0, 'snoNapping'], [38, 'snoFloat'], [70, 'snoFalling'], [232, 'snoFloat'], [296, 'snoNapping'], [SNO_X_FINAL - 2, 'airHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 300, lim - 300), vx = ax + f * 230;
    // o sonho acaba aqui: a reserva inteira entra na conta
    if (A.snoRealmT > 0) snoRealmEnd(M, A, D, 'cine');
    A.snoRealmCd = Math.max(A.snoRealmCd, SNO_REALM_CD);
    D.snoSleep = 0; D.snoNapT = 0; D.snoNapPend = false; D.snoWakeT = SNO_CLEAR;
    return {
      a: [[0, A.x, 0], [8, ax, 0], [296, ax, 0], [297, vx - f * 96, 0], [SNO_X_LEN, vx - f * 96, 0]],
      // adormece de pé, sobe sem peso e fica suspenso: quem cai é o mundo em volta. No fim despenca até a altura do golpe
      v: [[0, D.x, D.y], [16, vx, Math.min(0, D.y), 'o'], [38, vx, -40, 'sine'], [70, vx, -190, 'sine'], [232, vx, -210, 'sine'], [290, vx, -200, 'sine'], [298, vx, -60, 'i2'], [SNO_X_FINAL, vx, -44]],
    };
  },
  events: [
    [2, 'snoXHush'], [6, 'snoXSandRise'], [38, 'snoXEyeShut'], [60, 'snoXFloorGone'], [76, 'snoXFallBegin'],
    ...SNO_X_DOORS.map((f, i) => [f - 16, 'snoXDoor', { i }]),
    ...SNO_X_DOORS.map(f => [f, 'dmg', { dmg: 24, fx: 'snoGrit', sfx: 'snoDoorSlam', big: 1 }]),
    [176, 'snoXSilence'], [180, 'snoXStars'], [216, 'snoXEyesOpen'], [232, 'snoXHands'],
    ...SNO_X_SQUEEZE.map(f => [f - 2, 'snoXSqueeze']),
    ...SNO_X_SQUEEZE.map(f => [f, 'dmg', { dmg: 30, fx: 'snoBurst', sfx: 'snoSlam', big: 1 }]),
    [272, 'snoXHourglass'], [296, 'snoXCrack'], [SNO_X_FINAL, 'snoXSnap'], [322, 'snoXEnd'],
  ],
  final: { f: SNO_X_FINAL, hit: { dmg: 118, stun: 44, kb: [760, -420], akb: [760, -420], wb: true, stop: 22, h: 'high', fx: 'snoSnap', sfx: 'snoXSnap', big: 2 } },
  cam: [
    [0, 'victim', 1.25], [36, 'mid', 1.0], [60, 'victim', 1.15], [84, 'victim', 1.05], [170, 'victim', 0.92], [204, 'victim', 0.74],
    [232, 'victim', 0.86], [270, 'victim', 0.72], [294, 'victim', 1.0], [SNO_X_FINAL, 'victim', 1.3], [322, 'mid', 1.05], [SNO_X_LEN, 'mid', 1.0],
  ],
};

// ---------- a IA ----------
// De longe enche o palco de areia; com o oponente Pesado ou dormindo, abre o Sonhar ou pune; sonhando, protege o sonho: foge de
// quem chega perto e usa os especiais pesadelo à distância.
function snoAiHook(AI, M, F, O, dist) {
  const R = () => aiRand(AI);
  const data = AI_DATA.dream;
  const toward = O.x > F.x ? IN.RIGHT : IN.LEFT, away = toward === IN.RIGHT ? IN.LEFT : IN.RIGHT;
  const mine = t => M.projectiles.some(P => !P.dead && P.type === t && P.owner === F.slot);
  const asleep = O.st === 'snoNap' || O.snoNapPend;
  // dormindo: abre o sonho se puder, senão corre e bate com o bônus
  if (asleep) {
    if (snoCanRealm(F, O) && (dist > 150 || R() < 0.4)) return aiPress(AI, F, 'HD');
    if (dist < data.range + 30) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.punish));
    AI.plan = [{ bits: toward, n: 2 }, { bits: 0, n: 1 }, { bits: toward, n: 10 }];
    return toward;
  }
  if (snoCanRealm(F, O) && dist > 150 && F.hp > F.hpMax * 0.25 && R() < 0.05) return aiPress(AI, F, 'HD');
  if (F.snoRealmT > 0) {
    // não deixe acertarem: a reserva vale mais que o próximo golpe. Fica longe e bate com o que alcança de longe
    if (F.meter >= 100 && (O.snoDreamDmg || 0) >= 70 && dist < 300 && R() < 0.12) return IN.SUPER;
    if (O.st === 'attack' && dist < 240 && !(F.cd.SB > 0) && R() < 0.35) return aiPress(AI, F, 'SB');
    if (oppRecovering(O) && dist < data.range + 60) return aiStartCombo(AI, M, F, O, aiRoute(AI, F, data.punish));
    if (dist < 200 && R() < 0.2) { AI.plan = [{ bits: away, n: 2 }, { bits: 0, n: 1 }, { bits: away, n: 8 }]; return away; }
    if (dist > 180 && R() < 0.1) return aiPress(AI, F, aiPick(AI, ['SN', 'SF', 'SD', 'HF']));
    return undefined;
  }
  // supremo com o oponente preso na areia ou pesado
  if (F.meter >= 100 && O.snoSleep >= SNO_T2 && dist < 300 && R() < 0.04) return IN.SUPER;
  // enche o palco de areia quando há espaço
  if (dist > 200) {
    if (!mine('snoCloud') && R() < 0.022) return aiPress(AI, F, 'SN');
    if (R() < 0.016) return aiPress(AI, F, 'SF');
    if (!mine('snoQuick') && R() < 0.014) return aiPress(AI, F, 'SD');
  }
  // apertado por perto: some
  if (dist < 120 && O.st === 'attack' && !(F.cd.SB > 0) && R() < 0.06) return aiPress(AI, F, 'SB');
  return undefined;
}

Object.assign(AI_DATA.dream, {
  far: ['SN', 'SF', 'SD', 'SF'], mid: ['SN', 'HF', 'SF', 'SD'], antiAir: ['SU', 'HU', 'LU'], approach: ['HF', 'LF'],
  aiHook: snoAiHook,
  combos: AI_DATA.dream.combos.concat([['L1', 'L2', 'SU'], ['K', 'HF'], ['L1', 'L2', 'L3', 'SN'], ['HF', 'SF'], ['L1', 'L2', 'HU', 'J', 'JS', 'JSD']]),
  punish: AI_DATA.dream.punish.concat([['L1', 'L2', 'L3'], ['H'], ['L1', 'L2', 'HF']]),
});
