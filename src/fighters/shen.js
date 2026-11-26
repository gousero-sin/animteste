// 34. ShenHuan, o Guerreiro de Jade — MOTOR 4.0 (Kairos). General chinês que luta com magia de jade, criação própria a partir
// de peças históricas de domínio público: o traje funerário de placas de jade costuradas com fio de ouro da dinastia Han
// (金缕玉衣), os jades rituais cong (琮, o tubo quadrado) e bi (璧, o disco com furo), o dragão de jade em C da cultura
// Hongshan (红山玉龙), o guandao (偃月刀) e o ditado 宁为玉碎 ("antes jade partido que telha inteira").
// Porte de general, firme e pesado: armadura lamelar de placas de jade com fio de ouro sobre a túnica carmesim, ombreiras em
// cabeça de fera, saia de placas, botas com biqueira de jade, o disco bi no peito (o coração da magia) e o coque com a coroa
// de jade e duas fitas vermelhas. A arma do rig é a longa (`spear`): `sa/sg/sb/sbw` posicionam o guandao "Crescente de Jade",
// desenhado pelo gancho `look.drawSpear` (draw-shen.js). As caixas de acerto da lâmina vêm da pose.
// Mecânica (moves/shen.js): a barra de JADE e a MURALHA DE JADE, pilares cong que ficam de pé no meio do palco.
'use strict';

const SHN_ARM_FIT = 62, SHN_LEG_FIT = 87;

// toda pose passa por aqui: pés e mãos no alcance (ppFitLimbs) e a mão de trás que alcança a haste. Se o ponto de pega
// passa do braço, a pega desliza pela haste na direção da mão da frente até caber (membro 100% esticado gira no corpo).
function shnFit(p) {
  const q = ppFitLimbs(p);
  if (q.spear && q.hF && q.sa !== undefined && q.sg !== undefined && q.sb !== undefined && q.sb >= 0 && q.sbw !== 0) {
    const a = q.sa * DEG, ux = Math.cos(a), uy = Math.sin(a);
    const at = k => Math.hypot(q.hF[0] - ux * (q.sg - k), q.hF[1] - uy * (q.sg - k));
    let sb = q.sb;
    while (at(sb) > SHN_ARM_FIT && sb < q.sg - 12) sb += 2;
    q.sb = sb;
  }
  return q;
}
function shnPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = shnFit(lib[k]);
  return out;
}

// o que a magia de jade faz com quem ela pega (animações das vítimas, para todo o elenco)
Object.assign(GENERIC_ANIMS, {
  // preso na gaiola de pilares: empurra as paredes, olha para cima
  shnCaged: {
    k: [[0, { hip: [-4, -84], ln: -8, hd: -14, hF: [40, -30], hB: [-38, -26], fF: [18, 0], fB: [-20, 0] }],
      [16, { hip: [2, -82], ln: 6, hd: -4, hF: [44, -10], hB: [-42, -40], fF: [20, 0], fB: [-18, 0] }, 'sine'],
      [32, { hip: [-4, -84], ln: -8, hd: -14, hF: [40, -30], hB: [-38, -26], fF: [18, 0], fB: [-20, 0] }, 'sine']],
    blend: 3,
  },
  // o dragão aperta: braços colados, a cabeça joga para trás
  shnSqueezed: {
    k: [[0, { hip: [0, -90], ln: -14, hd: -26, hF: [8, 26], hB: [-6, 30], fF: [10, -4], fB: [-8, 2] }],
      [10, { hip: [0, -92], ln: -4, hd: -36, hF: [6, 18], hB: [-4, 22], fF: [12, -10], fB: [-10, -2] }, 'sine'],
      [20, { hip: [0, -90], ln: -14, hd: -26, hF: [8, 26], hB: [-6, 30], fF: [10, -4], fB: [-8, 2] }, 'sine']],
    blend: 2,
  },
  // o selo imperial desce em cima: esmagado contra o chão
  shnStamped: { k: [[0, { hip: [0, -30], ln: 70, hd: 20, hF: [40, 40], hB: [-30, 34], fF: [50, 0], fB: [-46, 0], sq: 0.8 }], [6, { hip: [0, -24], ln: 80, hd: 24, hF: [46, 30], hB: [-36, 26], fF: [56, 0], fB: [-50, 0], sq: 0.72 }, 'o']], blend: 1 },
});

CHAR_DEFS.shen = {
  id: 'shen',
  name: 'ShenHuan',
  title: 'o Guerreiro de Jade',
  short: 'SHENHUAN',
  glyph: '玉',
  engine: 4,
  desc: 'General de guandao que ergue pilares cong de jade no meio do palco: parede para o oponente quicar, barreira contra quem anda e contra projéteis. A barra de JADE enche batendo, defendendo e com o tempo, e paga a magia. ↓ + especial: o pilar nasce embaixo do oponente e o lança; racha com golpes (três e cai). ShenHuan atravessa os próprios pilares, e o jade que passa por eles ressoa mais forte. ← + especial estilhaça o pilar contra o oponente; pilares de pé somam dano ao supremo.',
  stats: {
    hp: 1050, walkF: 248, walkB: 214, run: 640,
    dashV: 1060, dashF: 16, dashInv: [2, 9], bdashV: 900, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1350, jump2V: 1070, jumpX: 360, airAccel: 2400, airMax: 360, jumpPre: 4,
    gravity: 3400, fallMax: 1650, maxJumps: 2, weight: 1.08,
    airDashes: 1, airDashV: 1040, airDashF: 13, airDashInv: [1, 5], wallJumpX: 620,
  },
  rig: { scale: 1.04, weapon: 'spear', spearLen: 236, lw: 15, tw: 19, hr: 21 },
  look: {
    accent: '#3f9a6a', ghost: '#d8f2dc', tint: '#7fcf98', glowRGB: '150,235,170',
    // o rastro largo genérico fica desligado: o guandao desenha o próprio rastro, só na lâmina (shnDrawTrail)
    smear: 0, smearRGB: '120,214,150',
    pumpArms: false,
    // a túnica de batalha carmesim: a saia de abas longas atrás das pernas e a aba da frente (redesenhada sobre a perna)
    cloth: [
      { type: 'waist', cols: 6, rows: 6, w: 50, len: 66, color: '#8e1a22', edge: '#d9a441', line: 'rgba(40,0,6,0.45)', sheen: 'rgba(255,190,150,0.22)', tatter: 0.03, wind: 100, lift: 0.26, flare: 0.5, grav: 1800, layer: 'back', seed: 31 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.06, cols: 3, rows: 5, w: 22, len: 62, color: '#a3232c', edge: '#d9a441', line: 'rgba(40,0,6,0.4)', sheen: 'rgba(255,214,150,0.28)', tatter: 0, wind: 80, lift: 0.2, flare: 0.2, grav: 1900, layer: 'front', seed: 5 },
    ],
    robe: null,
  },
  poses: shnPoses({
    // ---- guarda do general ----
    // base larga e baixa, o peso entre os pés; o guandao atravessa o corpo em diagonal: a lâmina alta à frente, na altura
    // da cabeça, e o conto de bronze baixo atrás do quadril de trás. A hurtbox de pé sai desta pose.
    ready: { hip: [-8, -76], ln: 6, hd: 2, hF: [30, 16], hB: [-12, 40], fF: [44, 0], fB: [-46, 0], spear: 1, sa: -40, sg: 120, sb: 58, sbw: 1 },
    // defesa: a haste quase de pé à frente, as mãos bem abertas segurando o impacto
    guard: { hip: [-12, -72], ln: -4, hd: 8, hF: [34, -12], hB: [14, 36], fF: [40, 0], fB: [-50, 0], spear: 1, sa: -82, sg: 150, sb: 64, sbw: 1 },
    // corrida pesada: o guandao numa mão ao lado do corpo, a lâmina arrastando atrás e o conto na frente
    run: { hip: [10, -78], ln: 22, hd: -10, hF: [22, 34], hB: [-30, 14], fF: [18, 0], fB: [-18, 0], spear: 1, sa: 168, sg: 76, sb: -1 },
    // ---- locomoção ----
    shnCrouch: { hip: [-6, -54], ln: 18, hd: 4, hF: [32, 30], hB: [-6, 44], fF: [40, 0], fB: [-42, 0], spear: 1, sa: -18, sg: 118, sb: 56, sbw: 1 },
    shnRise: { hip: [0, -92], ln: 2, hd: -8, hF: [26, -26], hB: [-24, 6], fF: [22, -34], fB: [-12, -14], spear: 1, sa: -70, sg: 104, sb: -1 },
    shnFall: { hip: [0, -90], ln: 6, hd: 4, hF: [32, 4], hB: [-28, 12], fF: [24, -12], fB: [-18, -2], spear: 1, sa: -52, sg: 112, sb: -1 },
    shnTuck: { hip: [0, -88], ln: 24, hd: 10, hF: [30, 18], hB: [10, 24], fF: [24, -46], fB: [2, -38], spear: 1, sa: 4, sg: 110, sb: 50, sbw: 1 },
    shnLand: { hip: [-8, -50], ln: 26, hd: 6, hF: [40, 30], hB: [-8, 40], fF: [44, 0], fB: [-48, 0], spear: 1, sa: 12, sg: 118, sb: 54, sbw: 1 },
    shnDash: { hip: [16, -64], ln: 34, hd: -12, hF: [44, 18], hB: [-40, 6], fF: [54, -4], fB: [-54, -8], spear: 1, sa: 4, sg: 70, sb: -1 },
    shnHop: { hip: [-14, -86], ln: -16, hd: 8, hF: [30, 10], hB: [-14, 36], fF: [30, -16], fB: [-26, -28], spear: 1, sa: -46, sg: 116, sb: 54, sbw: 1 },
    shnSkid: { hip: [-20, -64], ln: -14, hd: 6, hF: [40, 16], hB: [-10, 40], fF: [58, 0], fB: [-32, 0], spear: 1, sa: -34, sg: 128, sb: 60, sbw: 1 },
    shnAirDash: { hip: [0, -88], ln: 30, hd: -12, hF: [46, 4], hB: [-40, 2], fF: [22, -34], fB: [-44, -18], spear: 1, sa: 2, sg: 96, sb: -1 },
    shnWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 0], hB: [-30, -24], fF: [12, -34], fB: [-34, -8], spear: 1, sa: -100, sg: 110, sb: -1 },
    shnWallKick: { hip: [8, -86], ln: 28, hd: -12, hF: [38, 12], hB: [-40, 4], fF: [16, -44], fB: [-44, -10], spear: 1, sa: 6, sg: 110, sb: -1 },
    // ---- reações (só desenho: de pé e no ar a hurtbox não segue a pose) ----
    // no alto a cabeça chicoteia e a lâmina sobe; no meio dobra sobre a haste; embaixo afunda apoiado nela
    shnHitHi: { hip: [-14, -82], ln: -28, hd: -24, hF: [26, -26], hB: [-24, 10], fF: [26, 0], fB: [-38, 0], spear: 1, sa: -110, sg: 100, sb: -1 },
    shnHitMid: { hip: [2, -78], ln: 34, hd: 22, hF: [24, 36], hB: [-8, 40], fF: [26, 0], fB: [-32, 0], spear: 1, sa: 40, sg: 104, sb: 46, sbw: 1 },
    shnHitLow: { hip: [-8, -62], ln: 32, hd: 20, hF: [30, 36], hB: [0, 44], fF: [32, 0], fB: [-28, 0], spear: 1, sa: 28, sg: 112, sb: 48, sbw: 1 },
    // lançado: o guandao escapa para uma mão e gira atrás do corpo
    shnFly: { hip: [0, -88], ln: -30, hd: -22, hF: [38, -40], hB: [20, -52], fF: [36, -24], fB: [12, -42], spear: 1, sa: -140, sg: 104, sb: -1 },
    // no chão: o guandao deitado ao lado
    shnLie: { hip: [0, -16], ln: -88, hd: -6, hF: [36, -18], hB: [-24, 4], fF: [70, -10], fB: [50, -26], spear: 1, sa: -2, sg: 116, sb: -1 },
    // levantando apoiado na haste fincada
    shnKneel: { hip: [-4, -46], ln: 20, hd: 6, hF: [40, -6], hB: [16, 26], fF: [30, 0], fB: [-36, 0], spear: 1, sa: 78, sg: 62, sb: 22, sbw: 1 },
    shnStagger: { hip: [-14, -80], ln: -20, hd: -12, hF: [-4, 8], hB: [-38, -8], fF: [20, 0], fB: [-36, 0], spear: 1, sa: -146, sg: 100, sb: -1 },
    // tonto: o guandao fincado vira muleta
    shnDizzy: { hip: [-2, -80], ln: -6, hd: 18, hF: [30, 26], hB: [-8, 48], fF: [18, 0], fB: [-20, 0], spear: 1, sa: 80, sg: 44, sb: -1 },
    shnRoll: { hip: [0, -86], ln: 30, hd: 14, hF: [26, 26], hB: [12, 34], fF: [28, -50], fB: [4, -40], spear: 1, sa: 6, sg: 110, sb: 48, sbw: 1 },
    // ---- cenas ----
    // entrada: chega de costas, finca o guandao e faz a saudação marcial (punho na palma) diante do disco bi
    shnPlant: { hip: [-6, -80], ln: 4, hd: 6, hF: [36, 38], hB: [-24, 12], fF: [30, 0], fB: [-34, 0], spear: 1, sa: -90, sg: 88, sb: -1 },
    // o punho da frente segura a haste de pé e a palma de trás cobre o punho (抱拳)
    shnSalute: { hip: [-2, -86], ln: 2, hd: 10, hF: [30, -4], hB: [26, -2], fF: [16, 0], fB: [-20, 0], spear: 1, sa: -90, sg: 96, sb: -1 },
    shnSaluteBow: { hip: [-4, -84], ln: 14, hd: 20, hF: [26, 2], hB: [22, 4], fF: [16, 0], fB: [-20, 0], spear: 1, sa: -84, sg: 96, sb: -1 },
    shnLift: { hip: [-4, -84], ln: -6, hd: -10, hF: [30, -40], hB: [-20, 30], fF: [22, 0], fB: [-26, 0], spear: 1, sa: -88, sg: 70, sb: -1, glow: 0.8 },
    // vitória: ergue o guandao acima da cabeça numa mão, gira e crava ao lado; braços cruzados, o disco aceso
    shnRaise: { hip: [-4, -86], ln: -6, hd: -16, hF: [18, -60], hB: [-24, 26], fF: [20, 0], fB: [-24, 0], spear: 1, sa: -96, sg: 120, sb: -1, glow: 1 },
    shnTwirl: { hip: [-2, -84], ln: 2, hd: -4, hF: [34, -20], hB: [-26, 18], fF: [22, 0], fB: [-24, 0], spear: 1, sa: 0, sg: 118, sb: -1, glow: 0.6 },
    shnStand: { hip: [-4, -86], ln: -2, hd: -4, hF: [40, 30], hB: [12, 10], fF: [24, 0], fB: [-26, 0], spear: 1, sa: -90, sg: 92, sb: -1, glow: 0.5 },
    // entrada nova: agachado dentro do cong, estoura para fora abrindo os braços, gira o guandao numa mão e finca
    shnInCrouch: { hip: [-2, -58], ln: 22, hd: 14, hF: [24, 12], hB: [8, 26], fF: [26, 0], fB: [-28, 0], spear: 1, sa: -92, sg: 150, sb: 90, sbw: 1, glow: 0.5 },
    shnInBurst: { hip: [8, -86], ln: -12, hd: -14, hF: [46, -22], hB: [-36, -18], fF: [42, 0], fB: [-38, 0], spear: 1, sa: 8, sg: 120, sb: -1, glow: 1 },
    shnTwirlHi: { hip: [-2, -84], ln: 2, hd: 0, hF: [38, -12], hB: [-22, 22], fF: [28, 0], fB: [-30, 0], spear: 1, sa: 0, sg: 118, sb: -1, glow: 0.7 },
    // vitória nova: o guandao gira por cima da cabeça, o conto bate no chão e ele fica de pé com o disco aceso
    shnVicHi: { hip: [-2, -86], ln: -4, hd: -14, hF: [10, -66], hB: [-14, -50], fF: [24, 0], fB: [-28, 0], spear: 1, sa: 0, sg: 118, sb: -1, glow: 0.8 },
    shnVicSlam: { hip: [-4, -70], ln: 14, hd: 8, hF: [36, 22], hB: [-16, 30], fF: [36, 0], fB: [-36, 0], spear: 1, sa: -90, sg: 70, sb: -1, glow: 1 },
    shnVicPose: { hip: [-4, -88], ln: -6, hd: -10, hF: [38, 14], hB: [-20, 18], fF: [22, 0], fB: [-30, 0], spear: 1, sa: -90, sg: 84, sb: -1, glow: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'shnCrouch', 'o']], blend: 2 },
    // pulo: o peso do guandao sobe atrás dele; no alto a haste se ergue
    jump: { k: [[0, 'shnCrouch'], [4, 'shnRise', 'o'], [18, 'shnFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'shnCrouch'], [4, { p: 'shnRise', ln: -14 }, 'o'], [18, 'shnFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'shnFall'], [14, { p: 'shnFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    // segundo pulo: a haste dá uma volta inteira em volta dele
    jump2: { k: [[0, { p: 'shnTuck', rot: 0, sa: 4, gh: 0.5 }], [4, { p: 'shnTuck', rot: 120, sa: 120 }, 'i2'], [12, { p: 'shnTuck', rot: 320, sa: 330 }, 'o2'], [20, { p: 'shnFall', rot: 360, sa: 308, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'shnTuck', rot: 0, sa: 4, gh: 0.5 }], [4, { p: 'shnTuck', rot: -120, sa: -110 }, 'i2'], [12, { p: 'shnTuck', rot: -320, sa: -320 }, 'o2'], [20, { p: 'shnFall', rot: -360, sa: -412, gh: 0 }, 'sine']], blend: 1 },
    // pouso pesado: os joelhos dobram e o conto toca o chão
    land: { k: [[0, { p: 'shnLand', sq: 0.88 }], [4, { p: 'shnLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'shnDash', gh: 1 }, 'o'], [12, { p: 'shnDash', gh: 0.7 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'shnHop', gh: 0.9 }, 'o'], [12, { p: 'shnHop', gh: 0.4 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'shnAirDash', gh: 1 }], [3, { p: 'shnAirDash', gh: 1 }, 'o'], [10, { p: 'shnAirDash', gh: 0.6 }], [15, { p: 'shnFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'shnHop', gh: 0.9 }], [3, { p: 'shnHop', ln: -24, gh: 0.9 }, 'o'], [11, { p: 'shnHop', gh: 0.5 }], [16, { p: 'shnFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'shnWall', sq: 0.94 }], [4, { p: 'shnWall', sq: 1 }, 'o'], [30, { p: 'shnWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'shnWall'], [2, 'shnWallKick', 'snap'], [7, { p: 'shnTuck', rot: -130 }, 'o'], [14, { p: 'shnTuck', rot: -320 }], [20, { p: 'shnFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, 'shnSkid'], [7, { p: 'shnSkid', hip: [-16, -66] }], [12, 'ready', 'sine']], blend: 3 },
    // reações com o guandao acompanhando o corpo
    block: { k: [[0, 'guard']], blend: 3 },
    blockHit: { k: [[0, { p: 'guard', hip: [-20, -68], ln: -10, hd: 12, sa: -78 }], [3, { p: 'guard', hip: [-16, -70], sa: -80 }, 'o'], [12, 'guard', 'sine']], blend: 1 },
    parry: { k: [[0, { p: 'guard', ln: 6, hip: [4, -74], sa: -60 }], [3, { p: 'ready', ln: 12, hip: [6, -74], sa: -34 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'shnHitHi', ln: -14, hd: -8 }], [4, { p: 'shnHitHi', ln: -34, hd: -28 }, 'o'], [9, 'shnHitHi'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'shnHitMid', ln: 22 }], [4, { p: 'shnHitMid', ln: 42, hd: 26 }, 'o'], [9, 'shnHitMid'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'shnHitLow'], [4, { p: 'shnHitLow', hip: [-8, -54], ln: 38 }, 'o'], [9, 'shnHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    launch: { k: [[0, { p: 'shnFly', ln: -12 }], [6, 'shnFly', 'o'], [26, { p: 'shnFly', rot: -55, sa: -200 }], [60, { p: 'shnFly', rot: -110, sa: -250 }]], blend: 1 },
    airHit: { k: [[0, { p: 'shnFly', ln: -40, hd: -28 }], [5, 'shnFly', 'o'], [24, { p: 'shnFly', rot: -40, sa: -190 }], [60, { p: 'shnFly', rot: -90, sa: -230 }]], blend: 1 },
    wallSplat: { k: [[0, { p: 'shnHitMid', sq: 0.9, ln: 48 }], [4, { p: 'shnFly', rot: 20 }, 'o'], [30, { p: 'shnFly', rot: -60 }]], blend: 1 },
    knockdown: { k: [[0, { p: 'shnLie', sq: 0.82 }], [4, { p: 'shnLie', sq: 1.04 }, 'o'], [9, 'shnLie', 'sine']], blend: 2 },
    getup: { k: [[0, 'shnLie'], [7, { p: 'shnKneel', ln: 30 }, 'o'], [15, 'shnKneel'], [24, 'ready', 'sine']], blend: 1 },
    tech: { k: [[0, { p: 'shnRoll', rot: 0 }], [14, { p: 'shnRoll', rot: -360 }, 'l'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'shnRoll', rot: 0 }], [14, { p: 'shnRoll', rot: 360 }, 'l'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'shnRoll', rot: 0 }], [12, { p: 'shnRoll', rot: -360 }, 'o2'], [20, { p: 'shnFall', rot: -360 }, 'sine']], blend: 1 },
    dizzy: { k: [[0, 'shnDizzy'], [22, { p: 'shnDizzy', ln: -16, hd: 26, hip: [-8, -78] }], [44, 'shnDizzy']], loop: true, len: 44, blend: 4 },
    stagger: { k: [[0, { p: 'shnStagger', ln: -10 }], [5, { p: 'shnStagger', ln: -30, hd: -18 }, 'o'], [24, 'shnStagger'], [34, 'ready', 'sine']], blend: 1 },
    ko: { k: [[0, { p: 'shnFly', ln: -20 }], [8, 'shnFly', 'o'], [30, { p: 'shnFly', rot: -60, sa: -210 }], [70, { p: 'shnFly', rot: -120, sa: -260 }]], blend: 1 },
    koDown: { k: [[0, { p: 'shnLie', sq: 0.8 }], [5, { p: 'shnLie', sq: 1.05 }, 'o'], [12, 'shnLie', 'sine'], [80, { p: 'shnLie', hd: -12 }]], blend: 2 },
    timeLose: { k: [[0, 'ready'], [20, { p: 'shnKneel', ln: 28, hd: 20 }, 'sine']], blend: 4 },
    // entrada: dentro de um cong que brota do chão e estoura (fx/shen-scene.js), sai abrindo os braços, gira o guandao
    // duas voltas numa mão, finca o conto no chão (37 estoura, 94 finca) e faz a saudação marcial (punho na palma)
    intro: {
      k: [
        [0, { p: 'shnInCrouch' }], [30, { p: 'shnInCrouch', hip: [-2, -54], glow: 0.9 }, 'sine'], [37, { p: 'shnInBurst' }, 'snap'], [46, { p: 'shnInBurst', hip: [12, -84] }, 'o'],
        [54, { p: 'shnTwirlHi', sa: 30 }, 'o'], [66, { p: 'shnTwirlHi', sa: 390 }, 'l'], [78, { p: 'shnTwirlHi', sa: 750 }, 'l'], [88, { p: 'shnTwirlHi', sa: 990 }, 'o'],
        [94, { p: 'shnPlant', sa: 990, glow: 1 }, 'snap'], [110, { p: 'shnSalute', sa: 990, glow: 0.6 }, 'o'], [126, { p: 'shnSaluteBow', sa: 996, glow: 0.8 }, 'sine'],
        [140, { p: 'shnSalute', sa: 990, glow: 0.5 }, 'sine'], [150, { p: 'ready', sa: 1040 }, 'sine'],
      ],
      blend: 1,
    },
    // vitória: ergue o guandao e o gira três voltas por cima da cabeça, o conto bate no chão (66: anel e pilarzinhos em
    // fx/shen-scene.js) e fica de pé com o disco bi aceso e as fitas no vento
    victory: {
      k: [
        [0, 'ready'], [12, { p: 'shnVicHi', sa: 0 }, 'o'], [24, { p: 'shnVicHi', sa: 360 }, 'l'], [36, { p: 'shnVicHi', sa: 720 }, 'l'], [48, { p: 'shnVicHi', sa: 1080 }, 'l'],
        [58, { p: 'shnVicHi', sa: 1350 }, 'o'], [66, { p: 'shnVicSlam', sa: 1350 }, 'snap'], [82, { p: 'shnVicSlam', sa: 1350, hip: [-4, -76] }, 'sine'],
        [98, { p: 'shnVicPose', sa: 1350 }, 'o'], [150, { p: 'shnVicPose', sa: 1350, hd: -14 }, 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração de general: o peso assenta devagar nos quadris, a lâmina pesada balança um pouco no alto
CHAR_DEFS.shen.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.5) * 1.6;
  out[PX.sa] += Math.sin(t * 1.5 + 0.8) * 2.4;
  out[PX['hF.1']] += Math.sin(t * 1.5 + 0.5) * 1.6;
  out[PX.ln] += Math.sin(t * 1.5 + 0.3) * 0.8;
  out[PX.hd] += Math.sin(t * 0.7) * 1.6;
};
// passada pesada: o corpo desce mais em cada passo e o guandao acompanha
CHAR_DEFS.shen.look.gait = { walk: { D: 112, lift: 12, bob: 3 }, run: { D: 220, lift: 30, bob: 6 } };
