// 12. Telecinético — MOTOR 3.0. Um psíquico de venda nos olhos que quase nunca encosta no oponente: quem
// bate é a MÃO INVISÍVEL, uma mão espectral enorme que obedece aos gestos dele. No rig a arma é `puppet`:
// os parâmetros de pose `pl` (distância) e `pa` (ângulo: 0 à frente, −90 para cima, 90 para baixo) colocam
// a mão em relação à mão real da frente; `pl` 0 = a mão fica flutuando ao lado dele, respirando (a vista
// tem um seguidor com mola em draw-telekinetic.js). Os golpes acertam pela junta `puppet`, ou pela linha
// ombro → mão real → mão espectral. O parâmetro livre `aux` escolhe a forma da mão: 0 aberta, 1 punho,
// 2 garra, 3 pinça, 4 palma. Os chutes são do próprio corpo, empurrados por força: o ponto forte de perto.
// A silhueta (cabelo que flutua, venda com selo, túnica, faixas, calças amarradas) está em
// draw-telekinetic.js; a mecânica de assinatura (pegar e devolver, desarme) em moves/telekinetic.js.
'use strict';

// toda pose declara a mão espectral (solta, a não ser que a pose a estique) e dobra um pouco os membros
// (no motor 3.0 um membro totalmente esticado fica sem lado definido e gira no corpo em cadeia)
function tkPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0 }, lib[k]));
  return out;
}

// quem está preso na mão: pendurado pelo peito, cabeça caída e membros soltos; ao ser sacudido, abre os braços
Object.assign(GENERIC_ANIMS, {
  tkHeld: {
    k: [[0, { hip: [0, -86], ln: -14, hd: -22, hF: [34, -18], hB: [-30, -8], fF: [16, -10], fB: [-16, -2] }],
      [6, { hip: [0, -88], ln: 4, hd: 20, hF: [16, 40], hB: [-14, 46], fF: [10, -8], fB: [-12, -2] }, 'o'],
      [40, { hip: [0, -88], ln: 8, hd: 26, hF: [12, 46], hB: [-10, 50], fF: [8, -6], fB: [-12, -1] }, 'sine']],
    blend: 1,
  },
});

CHAR_DEFS.telekinetic = {
  id: 'telekinetic',
  name: 'Telecinético',
  short: 'PSÍQUICO',
  glyph: '力',
  engine: 3,
  desc: 'Motor 3.0: a Mão Invisível luta por ele. Agarra, esmaga e arremessa de longe, pega projéteis no ar e os devolve mais fortes, e arranca a arma da mão do oponente.',
  stats: {
    hp: 980, walkF: 268, walkB: 226, run: 630,
    dashV: 1000, dashF: 15, dashInv: [2, 9], bdashV: 900, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1340, jump2V: 1080, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 3,
    gravity: 3350, fallMax: 1600, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1, weapon: 'puppet', lw: 15, tw: 17, hr: 21 },
  look: {
    accent: '#ff7ad9', ghost: '#ffc4ee', tint: '#3b4252', glowRGB: '255,122,217', smearRGB: '255,176,236',
    smear: 0.28, pumpArms: false,
    // paleta: túnica ardósia, costuras e selo em rosa-psíquico, calças mais escuras, faixas claras e cabelo cinza-lilás
    tunic: '#3b4252', tunicHi: '#59627c', tunicLo: '#262b38', seam: '#ff7ad9', pants: '#272c3a', pantsHi: '#3d4456',
    sash: '#8e2a6e', wrap: '#d9dae6', wrapLo: '#9a9db0', hair: '#dcd6ea', hairHi: '#fff0fb', band: '#4a5268',
    cloth: [
      // as duas pontas da venda: leves, sobem e esvoaçam atrás da cabeça
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 9, w: 9, len: 92, color: '#59627c', edge: '#ff7ad9', line: 'rgba(0,0,0,0.3)', wind: 420, lift: 1.5, grav: 260, layer: 'back', seed: 21 },
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 8, w: 7, len: 66, color: '#4a5268', edge: '#ff7ad9', line: 'rgba(0,0,0,0.3)', wind: 380, lift: 1.5, grav: 180, layer: 'back', seed: 37 },
      // painéis da túnica: pendem da cintura, mas quase não pesam (a força dele os mantém no ar)
      { type: 'waist', cols: 5, rows: 8, w: 46, len: 96, color: '#2f3545', edge: '#6a7390', line: 'rgba(0,0,0,0.35)', sheen: 'rgba(255,122,217,0.22)', tatter: 0.38, flare: 0.8, wind: 340, lift: 1.7, grav: 210, layer: 'back', seed: 5 },
      // a ponta da faixa da cintura, na frente
      { type: 'strip', bone: ['hip', 'neck'], at: 0.08, cols: 2, rows: 7, w: 9, len: 58, color: '#8e2a6e', edge: '#ff7ad9', line: 'rgba(0,0,0,0.3)', wind: 300, lift: 1.2, grav: 420, layer: 'front', seed: 9 },
    ],
  },
  poses: tkPoses({
    // guarda: ereto, queixo erguido, a mão da frente aberta como quem sente o ar; a de trás junto ao peito
    ready: { hip: [-4, -86], ln: -5, hd: -6, hF: [44, -30], hB: [10, -6], fF: [22, 0], fB: [-24, 0] },
    // bloqueio: a mão espectral fica entre ele e o golpe, palma aberta
    guard: { hip: [-8, -80], ln: -3, hd: 2, hF: [36, -38], hB: [24, -16], fF: [28, 0], fB: [-30, 0], pl: 62, pa: -16, aux: 4, glow: 0.4 },
    // correndo: inclinado, a mão à frente puxando o corpo
    run: { hip: [6, -82], ln: 16, hd: -8, hF: [44, -22], hB: [-28, 16], fF: [20, 0], fB: [-20, 0], pl: 74, pa: -6, aux: 0 },
    // locomoção
    tkCrouch: { hip: [-4, -60], ln: 16, hd: 2, hF: [34, 8], hB: [10, 30], fF: [32, 0], fB: [-30, 0] },
    tkRiseAir: { hip: [0, -92], ln: -6, hd: -10, hF: [34, -40], hB: [-22, 6], fF: [20, -26], fB: [-12, -10] },
    tkFallAir: { hip: [0, -90], ln: 2, hd: 6, hF: [38, -10], hB: [-24, 12], fF: [18, -8], fB: [-16, -2] },
    // pulo duplo: a mão espectral empurra o chão lá embaixo e o corpo sobe
    tkPushDown: { hip: [0, -90], ln: 8, hd: 8, hF: [24, 34], hB: [-20, 20], fF: [18, -34], fB: [-16, -24], pl: 92, pa: 90, aux: 4, glow: 0.8 },
    tkLand: { hip: [-4, -60], ln: 18, hd: 6, hF: [36, 10], hB: [6, 34], fF: [36, 0], fB: [-36, 0] },
    // dash: a mão vai à frente, agarra o ar e o corpo vai atrás, deslizando
    tkDash: { hip: [14, -78], ln: 24, hd: -10, hF: [56, -18], hB: [-34, 14], fF: [36, -8], fB: [-46, -12], pl: 122, pa: -2, aux: 2, glow: 0.5 },
    // recuo: a mão empurra o ar à frente e o corpo escorrega para trás
    tkHop: { hip: [-10, -84], ln: -14, hd: 4, hF: [50, -18], hB: [-14, 12], fF: [28, -14], fB: [-22, -22], pl: 70, pa: 0, aux: 4, glow: 0.4 },
    tkAirDash: { hip: [0, -88], ln: 26, hd: -10, hF: [52, -18], hB: [-40, 10], fF: [20, -30], fB: [-40, -20], pl: 118, pa: -4, aux: 2, glow: 0.5 },
    tkAirDashB: { hip: [0, -88], ln: -18, hd: 8, hF: [50, -8], hB: [8, 10], fF: [30, -18], fB: [-8, -36], pl: 72, pa: 0, aux: 4, glow: 0.4 },
    tkWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [34, -10], hB: [-34, -26], fF: [12, -34], fB: [-34, -8] },
    tkWallKick: { hip: [8, -86], ln: 26, hd: -12, hF: [46, -14], hB: [-44, 6], fF: [16, -44], fB: [-44, -10], pl: 90, pa: 20, aux: 4 },
    tkTuck: { hip: [0, -88], ln: 20, hd: 10, hF: [28, 8], hB: [14, 24], fF: [22, -46], fB: [2, -40] },
    // de pernas cruzadas no ar, meditando (entrada e vitória): os pés não tocam o chão
    tkMedit: { hip: [0, -66], ln: 0, hd: 6, hF: [22, 40], hB: [-8, 42], fF: [26, -22], fB: [-26, -20] },
    tkMeditHigh: { hip: [0, -112], ln: -2, hd: -8, hF: [26, 34], hB: [-10, 38], fF: [26, -62], fB: [-26, -60], glow: 0.5 },
    tkStandUp: { hip: [-2, -84], ln: -6, hd: -12, hF: [36, -56], hB: [-30, -12], fF: [20, 0], fB: [-22, 0], pl: 70, pa: -70, aux: 0, glow: 0.8 },
    // vitória: de pé, o punho espectral erguido atrás dele; ele nem olha
    tkVictory: { hip: [-2, -88], ln: -8, hd: -14, hF: [18, -58], hB: [10, 8], fF: [16, 0], fB: [-18, 0], pl: 110, pa: -84, aux: 1, glow: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'tkCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'tkCrouch'], [4, 'tkRiseAir', 'o'], [20, 'tkFallAir', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'tkCrouch'], [4, { p: 'tkRiseAir', ln: -16 }, 'o'], [20, 'tkFallAir', 'sine']], blend: 1 },
    fall: { k: [[0, 'tkFallAir'], [14, { p: 'tkFallAir', hd: 8, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'tkPushDown', gh: 0.6 }], [3, { p: 'tkPushDown', pl: 150, gh: 0.8 }, 'o'], [12, { p: 'tkRiseAir', gh: 0.3 }, 'sine'], [22, 'tkFallAir', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'tkPushDown', ln: -6, gh: 0.6 }], [3, { p: 'tkPushDown', ln: -10, pl: 150, gh: 0.8 }, 'o'], [12, { p: 'tkRiseAir', ln: -14, gh: 0.3 }, 'sine'], [22, 'tkFallAir', 'sine']], blend: 1 },
    land: { k: [[0, { p: 'tkLand', sq: 0.92 }], [4, { p: 'tkLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'tkDash', gh: 1 }, 'o'], [11, { p: 'tkDash', gh: 0.8 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'tkHop', gh: 0.9 }, 'o'], [12, { p: 'tkHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'tkAirDash', gh: 1 }], [3, { p: 'tkAirDash', gh: 1 }, 'o'], [11, { p: 'tkAirDash', gh: 0.6 }], [16, { p: 'tkFallAir', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'tkAirDashB', gh: 0.9 }], [3, { p: 'tkAirDashB', gh: 0.9, ln: -24 }, 'o'], [11, { p: 'tkAirDashB', gh: 0.5 }], [16, { p: 'tkFallAir', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'tkWall', sq: 0.94 }], [4, { p: 'tkWall', sq: 1 }, 'o'], [30, { p: 'tkWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'tkWall'], [2, 'tkWallKick', 'snap'], [7, { p: 'tkTuck', rot: -130 }, 'o'], [14, { p: 'tkTuck', rot: -320 }], [20, { p: 'tkFallAir', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [46, -20], hB: [-24, 20], fF: [42, 0] }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    airRecover: { k: [[0, { p: 'tkTuck', rot: 0 }], [12, { p: 'tkTuck', rot: -360 }, 'o2'], [20, { p: 'tkFallAir', rot: -360 }, 'sine']], blend: 1 },
    // entrada: desce meditando do alto, os pés tocam o chão e a mão espectral se abre sobre ele
    intro: {
      k: [[0, { p: 'tkMeditHigh', glow: 0.4 }], [50, { p: 'tkMedit', glow: 0.6 }, 'sine'], [78, { p: 'tkMedit', hd: 10, glow: 0.8 }, 'sine'],
        [96, { p: 'tkStandUp', glow: 1 }, 'o'], [116, { p: 'tkStandUp', pa: -90, pl: 90, glow: 0.8 }, 'sine'], [140, { p: 'ready', glow: 0 }, 'sine']],
      blend: 2,
    },
    // vitória: de pé com o punho erguido, depois sobe de novo meditando
    victory: {
      k: [[0, 'ready'], [10, { p: 'tkVictory', gh: 0.4 }, 'o'], [34, { p: 'tkVictory', pl: 124 }, 'sine'], [56, { p: 'tkVictory', pl: 110, aux: 0 }, 'sine'], [82, { p: 'tkMeditHigh', gh: 0 }, 'sine'], [130, { p: 'tkMeditHigh', hip: [0, -122] }, 'sine']],
      blend: 3,
    },
  },
};

// postura viva: o peito sobe devagar, os dedos da mão real sondam o ar e a cabeça vira como quem escuta
CHAR_DEFS.telekinetic.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.8) * 1.6;
  out[PX['hF.0']] += Math.sin(t * 1.3) * 3.2;
  out[PX['hF.1']] += Math.sin(t * 1.9 + 0.8) * 2.6;
  out[PX['hB.1']] += Math.sin(t * 1.1 + 2) * 1.8;
  out[PX.hd] += Math.sin(t * 0.7) * 2.6;
  out[PX.glow] = Math.max(out[PX.glow], 0.14 + Math.sin(t * 1.6) * 0.08);
};
