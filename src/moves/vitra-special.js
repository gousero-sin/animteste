// Vitra, a Sopradora de Vidro — especiais (SN carregável, SF, SD, SU, SB, JS, JSD), supremo em 3 atos
// (X — Vitral da Catedral), projéteis (vtrBubble, vtrGrandOrb, vtrRain, vtrShard), roteiro da cinemática
// (CINE.vtrCathedral) e inteligência artificial (AI_PLUS.vitra).
'use strict';

const VTR_X_OPEN = 14, VTR_X_FINAL_DMG = 134, VTR_X_AMP_BONUS = 12;
const VTR_X_LEN = 296, VTR_X_FINAL = 216;

Object.assign(VTR_DEF.poses, vtrPoses({
  // SN — Bolha Iridescente / Orbe Real de Murano: inspira fundo e sopra pela cana de latão
  vtrBubblePre: { hip: [-4, -82], ln: -8, hd: -10, hF: [28, -16], hB: [8, -12], fF: [26, 0], fB: [-32, 0], sa: -18, sg: 36, sb: 8, sbw: 1, glow: 0.45, aux: 0.35 },
  vtrBubbleW: { hip: [-8, -80], ln: -10, hd: -8, hF: [30, -22], hB: [10, -18], fF: [28, 0], fB: [-34, 0], sa: -10, sg: 34, sb: 8, sbw: 1, glow: 0.75, aux: 0.55 },
  vtrBubble: { hip: [10, -78], ln: 8, hd: -4, hF: [42, -18], hB: [16, -14], fF: [42, 0], fB: [-32, -2], sa: -2, sg: 32, sb: 8, sbw: 1, glow: 0.95, aux: 0.9 },
  vtrBubbleOver: { hip: [13, -77], ln: 12, hd: -2, hF: [46, -14], hB: [-12, -2], fF: [44, 0], fB: [-32, -2], sa: 2, sg: 30, sbw: 0, glow: 0.5, aux: 0.65 },
  vtrBubbleEnd: { hip: [6, -78], ln: 6, hd: -4, hF: [38, -6], hB: [10, 6], fF: [38, 0], fB: [-32, 0], sa: -12, sg: 40, sb: 10, sbw: 1, aux: 0.4 },

  // SF — Quebra-Vitral: recuo de esgrimista com torção e estocada comprida com lança de vitral
  vtrShatterPre: { hip: [-10, -74], ln: -4, hd: 0, hF: [22, -6], hB: [-8, 8], fF: [26, 0], fB: [-42, 0], sa: -16, sg: 48, sb: 12, sbw: 1, glow: 0.45, turn: -0.08 },
  vtrShatterW: { hip: [-18, -68], ln: -10, hd: 4, hF: [12, 4], hB: [-18, 10], fF: [24, 0], fB: [-50, 0], sa: -4, sg: 52, sb: 14, sbw: 1, glow: 0.7, aux: 0.55, turn: -0.14 },
  vtrShatterP: { hip: [34, -62], ln: 32, hd: -16, hF: [60, -8], hB: [-40, -10], fF: [78, 0], fB: [-40, -10], sa: -2, sg: 24, sbw: 0, glow: 1, aux: 1 },
  vtrShatterOver: { hip: [37, -60], ln: 36, hd: -18, hF: [62, -6], hB: [-44, -12], fF: [80, 0], fB: [-40, -10], sa: 0, sg: 22, sbw: 0, glow: 0.55, aux: 0.85 },
  vtrShatterEnd: { hip: [22, -68], ln: 18, hd: -8, hF: [44, 4], hB: [-20, 8], fF: [64, 0], fB: [-36, 0], sa: -10, sg: 38, sbw: 0, aux: 0.4 },

  // SD — Sopro de Murano: inspira abrindo o peito e sopra o anel de forno que esfria em ampola
  vtrMuranoW: { hip: [-8, -82], ln: -12, hd: -14, hF: [26, -18], hB: [6, -14], fF: [26, 0], fB: [-34, 0], sa: -26, sg: 36, sb: 8, sbw: 1, glow: 0.5, aux: 0.55 },
  vtrMurano: { hip: [6, -80], ln: 8, hd: -8, hF: [42, -20], hB: [14, -16], fF: [38, 0], fB: [-30, -2], sa: -10, sg: 32, sb: 8, sbw: 1, glow: 1, aux: 1 },
  vtrMuranoOver: { hip: [8, -82], ln: -2, hd: -16, hF: [38, -32], hB: [-18, -12], fF: [38, 0], fB: [-30, -2], sa: -38, sg: 38, sbw: 0, glow: 0.7, aux: 0.8 },

  // SU — Lustre Partido: giro ascendente de bailarina com a cana erguida acima da cabeça
  vtrChandelierW: { hip: [-2, -54], ln: 24, hd: -8, hF: [26, 26], hB: [8, 28], fF: [34, 0], fB: [-38, 0], sa: 36, sg: 48, sb: 12, sbw: 1, glow: 0.45 },
  vtrChandelier: { hip: [10, -94], ln: -8, hd: -22, hF: [42, -48], hB: [-22, -26], fF: [18, -30], fB: [-12, -16], sa: -48, sg: 32, sbw: 0, glow: 1, aux: 1 },
  vtrChandelierTop: { hip: [0, -92], ln: 8, hd: 0, hF: [32, -26], hB: [-26, -18], fF: [20, -44], fB: [-8, -36], sa: -66, sg: 44, sbw: 0, aux: 0.6 },

  // SB — Rosa de Catedral: ergue a cana verticalmente no eixo do corpo e abre a mandala de 12 pétalas
  vtrRoseW: { hip: [-4, -72], ln: -8, hd: -8, hF: [18, -16], hB: [12, 4], fF: [32, 0], fB: [-34, 0], sa: -88, sg: 64, sb: 22, sbw: 1, glow: 0.75, aux: 0.65 },
  vtrRoseOpen: { hip: [0, -84], ln: -12, hd: -20, hF: [28, -44], hB: [-40, -26], fF: [38, 0], fB: [-38, 0], sa: -86, sg: 48, sbw: 0, glow: 1, aux: 1 },
  vtrRoseOver: { hip: [0, -82], ln: -4, hd: -12, hF: [32, -34], hB: [-34, -14], fF: [36, 0], fB: [-36, 0], sa: -72, sg: 46, sbw: 0, glow: 0.55, aux: 0.7 },

  // JS e JSD no ar
  vtrRainW: { hip: [0, -90], ln: -10, hd: -2, hF: [26, -22], hB: [8, -16], fF: [22, -40], fB: [-10, -24], sa: 16, sg: 36, sb: 8, sbw: 1, glow: 0.55 },
  vtrRainFire: { hip: [0, -88], ln: 18, hd: 8, hF: [42, -6], hB: [-24, -14], fF: [18, -36], fB: [-16, -20], sa: 38, sg: 32, sbw: 0, glow: 1, aux: 1 },
  vtrRainOver: { hip: [0, -89], ln: 8, hd: 4, hF: [38, -12], hB: [-30, -18], fF: [20, -38], fB: [-14, -22], sa: 28, sg: 38, sbw: 0, glow: 0.4, aux: 0.6 },
  vtrRupertW: { hip: [0, -92], ln: -18, hd: 12, hF: [20, -44], hB: [4, -36], fF: [20, -42], fB: [-12, -28], sa: 24, sg: 44, sb: 12, sbw: 1, glow: 0.55 },
  vtrRupertDive: { hip: [0, -86], ln: 50, hd: -16, hF: [50, 14], hB: [18, 8], fF: [-38, -44], fB: [-54, -32], sa: 48, sg: 28, sb: 8, sbw: 1, glow: 1, aux: 1 },

  // Poses exclusivas do supremo em 3 atos
  vtrXCathBlow: { hip: [0, -86], ln: -12, hd: -20, hF: [28, -30], hB: [10, -24], fF: [22, 0], fB: [-24, 0], sa: -34, sg: 32, sb: 8, sbw: 1, glow: 1, aux: 1 },
  vtrXCathConduct: { hip: [0, -88], ln: -6, hd: -14, hF: [44, -24], hB: [-36, -30], fF: [26, -18], fB: [-18, -8], sa: -20, sg: 38, sbw: 0, glow: 1, aux: 1 },
  vtrXCathFloat: { hip: [0, -90], ln: -10, hd: -12, hF: [34, -20], hB: [-30, -22], fF: [16, -28], fB: [-14, -14], sa: -12, sg: 34, sbw: 0, glow: 1, aux: 1 },
  vtrXCathTap: { hip: [18, -78], ln: 22, hd: -10, hF: [58, -4], hB: [-34, -12], fF: [38, -16], fB: [-34, -28], sa: 0, sg: 24, sbw: 0, glow: 1, aux: 1 },
}));

Object.assign(MOVES.vitra, {
  SN: {
    name: 'Bolha Iridescente', s: 10, a: 3, r: 20, special: true,
    charge: { at: 7, min: 14, max: 34, btn: IN.SPECIAL },
    desc: 'Sopra uma esfera facetada de vidro colorido (34) que dá +1 Ampola ao acertar; segurando Especial, sopra a Orbe Real de Murano gigante (2 acertos e coroa de vitral).',
    anim: [
      [0, 'ready'], [3, { p: 'vtrBubblePre', gh: 0.15 }, 'o'], [7, { p: 'vtrBubbleW', gh: 0.25 }, 'sine'],
      [10, { p: 'vtrBubble', gh: 0.7 }, 'snap'], [14, { p: 'vtrBubbleOver', gh: 0.28 }, 'o'],
      [22, 'vtrBubbleEnd', 'sine'], [33, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f === 10) {
        if (F.chargeLv >= 1) {
          spawnProjectile(M, F, O, 'vtrGrandOrb', { lv: F.chargeLv });
          emit(M, 'mvfx', F, { name: 'vtrGrandOrbCastFx', o: { lv: F.chargeLv }, mv: 'SN' });
        } else {
          spawnProjectile(M, F, O, 'vtrBubble', {});
          emit(M, 'mvfx', F, { name: 'vtrBlowPuffFx', o: {}, mv: 'SN' });
        }
      }
    },
    ev: [[3, 'vtrInhaleFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Quebra-Vitral', s: 9, a: 6, r: 18, special: true,
    desc: 'Estocada longa com lança de vitral gótico que estilhaça 1 Ampola na ponta: Rubi dá +16 de dano, Cobalto atordoa mais e Âmbar dá +14 de barra e dispara estilhaço.',
    anim: [
      [0, 'ready'], [2, 'vtrShatterPre', 'o'], [5, { p: 'vtrShatterW', gh: 0.3 }, 'o'],
      [9, { p: 'vtrShatterP', gh: 1 }, 'snap'], [15, { p: 'vtrShatterOver', gh: 0.45 }, 'o'],
      [23, { p: 'vtrShatterEnd', gh: 0.12 }, 'sine'], [33, 'ready', 'sine'],
    ],
    vel: [[0, 0], [7, 0], [9, 860], [14, 420], [18, 0]],
    hits: [{ f: 9, n: 6, seg: VTR_PIPE, pad: 24, dmg: 44, stun: 24, bstun: 14, kb: [560, 0], stop: 7, h: 'mid', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1, chip: 3 }],
    ev: [[5, 'vtrGatherGlowFx'], [9, 'vtrSpellLanceFx']],
    cancel: ['X'], cw: [10, 26],
  },
  SD: {
    name: 'Sopro de Murano', s: 8, a: 5, r: 15, special: true, cd: VTR_BLOW_CD,
    desc: 'Inspira fundo e sopra uma Ampola nova direto para a órbita (Rubi → Cobalto → Âmbar) num anel incandescente de forno à frente (26). Recarga curta.',
    anim: [
      [0, 'ready'], [4, { p: 'vtrMuranoW', gh: 0.2 }, 'o'], [8, { p: 'vtrMurano', gh: 0.75 }, 'snap'],
      [13, { p: 'vtrMuranoOver', gh: 0.3 }, 'o'], [20, 'vtrBubbleEnd', 'sine'], [28, 'ready', 'sine'],
    ],
    vel: [[0, 0], [4, 80], [9, 0]],
    hits: [{ f: 8, n: 5, box: [6, -160, 154, 136], dmg: 26, stun: 20, bstun: 11, kb: [310, 0], stop: 5, h: 'mid', fx: 'vtrGlassWarm', sfx: 'vtrBlow', chip: 2 }],
    script(M, F, O, f) {
      if (f === 8 && vtrLive(M)) vtrBlow(M, F, 'SD');
      void O;
    },
    ev: [[3, 'vtrInhaleFx'], [8, 'vtrMuranoGloryFx']],
    cancel: ['X'], cw: [8, 22],
  },
  SU: {
    name: 'Lustre Partido', s: 4, a: 14, r: 16, special: true, landEnds: true, landLag: 9,
    desc: 'Gira a cana para o alto num lustre ascendente de cristal, invulnerável nos quadros iniciais. Consome 1 Ampola se houver para aplicar o efeito da cor.',
    anim: [
      [0, 'ready'], [3, { p: 'vtrChandelierW', gh: 0.2 }, 'o'],
      [5, { p: 'vtrChandelier', gh: 1 }, 'snap'],
      [10, { p: 'vtrChandelier', gh: 0.85, turn: 0.8 }, 'l'],
      [17, { p: 'vtrChandelierTop', gh: 0.4, turn: 2 }, 'o'],
      [26, { p: 'vtrFall', gh: 0, turn: 2 }, 'sine'], [34, { p: 'vtrFall', turn: 2 }],
    ],
    inv: [1, 6],
    hits: [{ f: 4, n: 10, box: [-30, -235, 175, 215], dmg: 52, stun: 30, bstun: 14, kb: [90, -880], akb: [100, -920], stop: 7, h: 'mid', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1 }],
    script(M, F, O, f) {
      if (f === 4) { F.vy = -1420; F.vx = F.face * 95; }
      void M; void O;
    },
    ev: [[4, 'vtrSpellChandelierFx']],
    cancel: ['X'], cw: [7, 24],
  },
  SB: {
    name: 'Rosa de Catedral', s: 5, a: 11, r: 18, special: true, cd: VTR_ROSE_CD,
    desc: 'Exige pelo menos 1 Ampola. Estoura todas as Ampolas da órbita numa Rosácea Gótica de 12 pétalas (24 + 18 por Ampola, até 78 no Vitral Completo) que afasta e rebate projéteis.',
    anim: [
      [0, 'ready'], [3, { p: 'vtrRoseW', sq: 0.93, gh: 0.3 }, 'o'],
      [6, { p: 'vtrRoseOpen', sq: 1, gh: 1 }, 'snap'], [15, { p: 'vtrRoseOver', gh: 0.45 }, 'o'],
      [24, 'vtrBubbleEnd', 'sine'], [34, 'ready', 'sine'],
    ],
    reflect: [4, 18],
    reflectBox: [-165, -220, 330, 230],
    hits: [{ f: 6, n: 9, box: [-150, -210, 300, 215], dmg: VTR_ROSE_BASE, stun: 28, bstun: 15, kb: [620, -240], akb: [620, -280], stop: 9, h: 'mid', fx: 'vtrRoseHit', sfx: 'vtrRose', big: 2, chip: 4 }],
    ev: [[5, 'vtrRoseMandalaFx']],
    cancel: ['X'], cw: [8, 26],
  },
  JS: {
    name: 'Chuva de Cristal', s: 7, a: 4, r: 13, air: true, special: true, landLag: 6,
    desc: 'No ar, abre um leque de prismas refratados para baixo. Consome 1 Ampola se houver para potencializar com a cor dela.',
    anim: [
      [0, 'vtrFall'], [4, { p: 'vtrRainW', gh: 0.3 }, 'o'], [7, { p: 'vtrRainFire', gh: 0.85 }, 'snap'],
      [13, { p: 'vtrRainOver', gh: 0.35 }, 'o'], [24, { p: 'vtrFall', gh: 0 }, 'sine'],
    ],
    impulse: [[7, -220, -130]],
    proj: [[7, 'vtrRain']],
    ev: [[7, 'vtrPrismFanFx']],
  },
  JSD: {
    name: 'Gota Rupert', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 7,
    desc: 'Mergulho em diagonal envolto numa Gota de Príncipe Rupert gigante de vidro temperado; quica no contato e salta de volta ao ar.',
    anim: [[0, 'vtrFall'], [4, { p: 'vtrRupertW', gh: 0.3 }, 'o'], [7, { p: 'vtrRupertDive', gh: 1 }, 'snap'], [25, { p: 'vtrRupertDive', gh: 0.5 }], [37, { p: 'vtrFall', gh: 0 }, 'sine']],
    impulse: [[7, 1460, 680]],
    hitBounce: [250, 780],
    hits: [{ f: 7, n: 18, seg: VTR_PIPE, pad: 26, dmg: 54, stun: 24, bstun: 13, kb: [240, -240], akb: [200, 740], gb: true, stop: 8, h: 'high', fx: 'vtrGlassHeavy', sfx: 'vtrShatter', big: 1, chip: 3 }],
    ev: [[4, 'vtrGatherGlowFx'], [7, 'vtrRupertDiveFx']],
    onLand(M, F) {
      F.vy = -640; F.y = -1; F.vx = F.face * 150;
      F.jumps = Math.max(1, statsOf(F).maxJumps - 1);
      go(F, 'air', 'jump2');
      emit(M, 'mvfx', F, { name: 'vtrRupertBounceFx', o: { r: 70 }, mv: 'JSD' });
    },
  },
  X: {
    name: 'Vitral da Catedral', super: true, special: true, freeze: 20,
    desc: 'Ergue a Nave de uma Catedral Gótica em 3 atos: fios de vidro prendem o rival na Rosácea Central, 3 vitrais sagrados cruzam a tela e um toque seco racha e estilhaça a catedral inteira.',
    s: 16, a: 8, r: 24,
    anim: [
      [0, 'ready'], [5, { p: 'vtrBlowPose', gh: 0.4, glow: 1 }, 'o'],
      [12, { p: 'vtrShatterW', gh: 0.7, glow: 1 }, 'o'],
      [16, { p: 'vtrShatterP', gh: 1, glow: 1 }, 'snap'],
      [24, { p: 'vtrShatterOver', gh: 0.7 }], [34, { p: 'vtrBrake', gh: 0 }, 'o'], [48, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 23) chaseTo(F, O, 56, 1460);
      else F.vx *= 0.8;
      void M;
    },
    hits: [{ f: 16, n: 8, seg: [VTR_PIPE, VTR_HAND], pad: 30, dmg: VTR_X_OPEN, noScale: true, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'vtrRoseHit', sfx: 'vtrTing', chip: 24, g: 60, big: 2, cine: 'vtrCathedral' }],
    ev: [[2, 'vtrXCallFx'], [16, 'vtrSpellLanceFx']],
  },
});

// ---------- projéteis ----------
PROJ.vtrBubble = {
  life: 72, hits: 1, w: 56, h: 56, noReflect: false,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -280], stop: 5, h: 'mid', fx: 'vtrBubbleHit', sfx: 'vtrBubble', chip: 3 },
  init(M, P, F) {
    vtrInit(M, F);
    P.x0 = F.x + F.face * 68;
    P.y0 = F.y - 118;
    P.x = P.x0; P.y = P.y0;
    P.vx = F.face * 640;
    P.color = (F.vtrSeq % 3) + 1;
  },
  step(M, P) {
    const py = P.y;
    P.x += P.vx * DT;
    P.y = P.y0 - Math.sin(P.t * 0.16) * 22 - P.t * 0.25;
    P.vy = (P.y - py) / DT;
    void M;
  },
};

PROJ.vtrGrandOrb = {
  life: 108, hits: 2, rehit: 8, pierce: true, w: 96, h: 96, noReflect: false,
  hit: { dmg: 32, stun: 24, bstun: 14, kb: [210, 0], akb: [280, -240], stop: 7, h: 'mid', fx: 'vtrRoseHit', sfx: 'vtrGrandOrbHit', big: 1, chip: 4 },
  init(M, P, F, O, o) {
    vtrInit(M, F);
    P.x0 = F.x + F.face * 74;
    P.y0 = F.y - 120;
    P.x = P.x0; P.y = P.y0;
    P.vx = F.face * 460;
    P.color = (F.vtrSeq % 3) + 1;
    P.lv = (o && o.lv) || 2;
    if (P.lv === 1) P.hitOverride = Object.assign({}, projHit(P), { dmg: 26 });
    void O;
  },
  step(M, P) {
    const py = P.y;
    P.x += P.vx * DT;
    P.y = P.y0 - Math.sin(P.t * 0.14) * 16;
    P.vy = (P.y - py) / DT;
    if (P.t >= P.life - 1) emit(M, 'vtrGrandOrbCrown', M.fighters[P.owner], { px: P.x, py: P.y });
  },
  onContact(M, P, r, A) {
    if (P.hits > 0) P.vx *= 0.42;
    if (P.hits <= 0 || r === 'parry') emit(M, 'vtrGrandOrbCrown', A, { px: P.x, py: P.y });
  },
};

PROJ.vtrRain = {
  life: 52, hits: 1, w: 62, h: 54, noReflect: false,
  hit: { dmg: 36, stun: 21, bstun: 12, kb: [280, -180], akb: [260, -320], stop: 5, h: 'high', fx: 'vtrTingHit', sfx: 'vtrShatter', chip: 3 },
  init(M, P, F) {
    vtrInit(M, F);
    P.x = F.x + F.face * 52;
    P.y = F.y - 68;
    P.vx = F.face * 800;
    P.vy = 760;
    P.o.amp = F.vtrUsed || 0;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -6) {
      P.y = -6;
      emit(M, 'vtrRainEnd', M.fighters[P.owner], { px: P.x, py: -6, amp: P.o.amp || 0 });
      killProj(M, P, 'floor');
    }
  },
};

PROJ.vtrShard = {
  life: 48, hits: 1, w: 46, h: 36, noReflect: false,
  hit: { dmg: VTR_AMBER_SHARD_DMG, noScale: true, stun: 16, bstun: 8, kb: [200, -120], akb: [200, -260], stop: 4, h: 'mid', fx: 'vtrAmberHit', sfx: 'vtrAmber', chip: 2 },
  init(M, P, F, O) {
    P.x = F.x + F.face * 74;
    P.y = F.y - 118;
    const tx = O ? O.x : F.x + F.face * 340;
    const ty = O ? Math.min(-46, O.y - 96) : -106;
    const dx = tx - P.x, dy = ty - P.y, L = Math.hypot(dx, dy) || 1;
    const sp = 1040;
    P.vx = Math.abs(dx) < 20 ? F.face * sp : dx / L * sp;
    P.vy = clamp(dy / L * sp, -520, 620);
    P.face = Math.sign(P.vx) || F.face;
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) killProj(M, P, 'floor');
  },
};

// ---------- cinemática do supremo em 3 atos: Vitral da Catedral ----------
const VTR_X_ARCHES = [
  [58, 28, 'vtrRubyHit', 'vtrRuby', 'vtrXArchRuby'],
  [90, 30, 'vtrCobaltHit', 'vtrCobalt', 'vtrXArchCobalt'],
  [122, 32, 'vtrAmberHit', 'vtrAmber', 'vtrXArchAmber'],
  [152, 34, 'vtrRoseHit', 'vtrXLight', 'vtrXLight'],
];

VTR_DEF.anims['cine.vtrCathedral'] = {
  k: [
    [0, { p: 'vtrShatterP', gh: 1, glow: 1 }],
    [14, { p: 'vtrHop', gh: 0.7, glow: 0.9 }, 'o'],
    [28, { p: 'vtrXCathBlow', gh: 0.4, glow: 1 }, 'o'],
    [54, { p: 'vtrXCathConduct', hF: [44, -36], sa: -42, glow: 1 }, 'snap'],
    [86, { p: 'vtrXCathConduct', hF: [48, -14], hB: [-42, -16], sa: -12, glow: 1 }, 'snap'],
    [118, { p: 'vtrXCathConduct', hF: [36, -48], hB: [-28, -42], sa: -70, glow: 1 }, 'snap'],
    [148, { p: 'vtrRoseOpen', glow: 1, gh: 0.85 }, 'o'],
    [178, { p: 'vtrXCathFloat', gh: 0.9, glow: 1 }, 'o'],
    [202, { p: 'vtrXCathTap', hF: [28, -8], sa: -6, gh: 0.95, glow: 1 }, 'o'],
    [VTR_X_FINAL, { p: 'vtrXCathTap', gh: 1, glow: 1 }, 'snap'],
    [VTR_X_FINAL + 14, { p: 'vtrXCathTap', gh: 0.5, glow: 1 }],
    [250, { p: 'vtrLand', sq: 0.88, gh: 0 }, 'o'],
    [264, { p: 'vtrSalute', sq: 1, glow: 0.85 }, 'o'],
    [VTR_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.vtrCathedral = {
  len: VTR_X_LEN, aAnim: 'cine.vtrCathedral',
  vAnim: [[0, 'cineHit'], [22, 'vtrDomed'], [58, 'cineHitLoop'], [148, 'vtrDomed'], [VTR_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    vtrInit(M, A);
    A.vtrXAmp = A.vtrAmp.length;
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    const cx = clamp(D.x, -lim + 240, lim - 240);
    emit(M, 'vtrXSetup', A, { target: D.slot, cx, side: f, amps: A.vtrAmp.slice() });
    return {
      a: [
        [0, A.x, A.y], [18, cx - f * 215, 0, 'o'], [168, cx - f * 215, 0],
        [196, cx - f * 124, -220, 'o'], [204, cx - f * 102, -212, 'sine'],
        [VTR_X_FINAL, cx - f * 94, -196, 'snap'],
        [VTR_X_FINAL + 14, cx - f * 132, -176, 'o'], [250, cx - f * 178, 0, 'i2'],
        [VTR_X_LEN, cx - f * 178, 0],
      ],
      v: [
        [0, D.x, D.y], [26, cx, -210, 'o'], [58, cx + f * 12, -230, 'sine'],
        [90, cx - f * 10, -242, 'sine'], [122, cx + f * 10, -252, 'sine'],
        [152, cx, -268, 'o'], [204, cx, -256, 'sine'], [VTR_X_FINAL - 1, cx, -246],
      ],
    };
  },
  events: [
    [6, 'vtrXDome'],
    ...VTR_X_ARCHES.map(([f, , , , ev]) => [f - 4, ev]),
    ...VTR_X_ARCHES.map(([f, dmg, fx, sfx]) => [f, 'dmg', { dmg, fx, sfx, big: 1 }]),
    [178, 'vtrXApproach'],
    [202, 'vtrXCrack'],
    [VTR_X_FINAL + 2, 'vtrXShatter'],
    [270, 'vtrXSettle'],
  ],
  step(M, A, D, f) {
    if (f === VTR_X_FINAL - 1 && A.vtrXAmp > 0 && D.hp > 1) {
      const extra = Math.min(D.hp - 1, A.vtrXAmp * VTR_X_AMP_BONUS);
      D.hp -= extra;
      D.comboDmg += extra;
      emit(M, 'vtrXBonusDmg', A, { target: D.slot, dmg: extra, amps: A.vtrXAmp, px: D.x, py: D.y - 110 });
    }
    if (f === VTR_X_LEN - 2) {
      A.vtrHp = A.hp;
      A.vtrXAmp = 0;
    }
  },
  final: { f: VTR_X_FINAL, hit: { dmg: VTR_X_FINAL_DMG, noScale: true, stun: 44, kb: [0, 920], akb: [0, 1140], gb: true, stop: 20, h: 'high', fx: 'vtrXHit', sfx: 'vtrXBreak', big: 2 } },
  cam: [
    [0, 'mid', 1.04], [24, 'mid', 0.78], [58, 'victim', 0.88], [90, 'victim', 0.84],
    [122, 'victim', 0.82], [152, 'mid', 0.74], [198, 'victim', 1.12],
    [VTR_X_FINAL, 'victim', 1.26], [238, 'mid', 0.82], [VTR_X_LEN, 'mid', 1.0],
  ],
};

// ---------- inteligência artificial ----------
function vtrAiHook(AI, M, F, O, dist) {
  if (F.vtrRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  const amps = F.vtrAmp.length;
  if (F.meter >= 100 && dist < 250 && R() < 0.05) return IN.SUPER;
  if (O.y < -90 && O.vy < 320 && dist < 195 && R() < 0.15) return aiPress(AI, F, 'SU');
  if (amps >= 1 && !(F.cd.SB > 0)) {
    const incoming = M.projectiles.some(P => !P.dead && P.owner !== F.slot && Math.abs(P.x - F.x) < 210);
    if (incoming && R() < 0.25) return aiPress(AI, F, 'SB');
    if (dist < 155 && O.st === 'attack' && R() < 0.14) return aiPress(AI, F, 'SB');
    if (amps >= 3 && dist < 175 && R() < 0.09) return aiPress(AI, F, 'SB');
  }
  if (amps < 2 && dist > 230 && !(F.cd.SD > 0) && O.st !== 'attack' && R() < 0.07) return aiPress(AI, F, 'SD');
  if (amps >= 1 && dist > 145 && dist < 290 && R() < 0.06) return aiPress(AI, F, 'SF');
  if (dist > 220 && dist < 480 && R() < 0.045) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.vitra = {
  plan: 'zoner', range: 195, keep: 265,
  reflect: 'SB', reflectIf: P => !PROJ[P.type].noReflect, reflectK: 1.2,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SD', 'SF'],
  mid: ['SF', 'HF', 'SN', 'HB', 'HD'],
  approach: ['LF', 'KF', 'SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'SF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB'], ['HD'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['L1', 'L2', 'SF'], ['HF'], ['L1', 'L2', 'H']],
  aiHook: vtrAiHook,
};
