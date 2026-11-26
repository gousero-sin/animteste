// 28. Raposa de Nove Caudas — MOTOR 4.0 (Kairos). Espírito-raposa do folclore chinês (huli jing): mulher-raposa de hanfu
// vermelho-escuro e dourado em camadas, orelhas altas de raposa, cabelo longo branco-prateado, olhos de maquiagem vermelha
// puxada, marcas finas no rosto e garras. As nove caudas de pelo, abertas em leque atrás dela, são a silhueta: cada uma é
// uma carga da mecânica (moves/huli.js). Cauda gasta murcha e volta a crescer.
// Não carrega arma: no rig a arma é `sigil`, e `pl`/`pa` colocam a junta `sigil` (a ponta da garra ou o fogo-de-raposa)
// a partir da mão da frente. `aux` é a forma da mão da frente e `nk` a da mão de trás:
//   0 garra aberta, 1 fogo-de-raposa na palma, 2 garras estendidas (corte), 3 sinal de dois dedos, 4 selo de fogo, 5 palma.
// Desenho em draw-huli.js e draw-huli-rig.js; efeitos em fx/huli*.js; som em audio/sfx-huli.js.
'use strict';

// toda pose declara as mãos e dobra um pouco os membros (membro esticado gira no corpo em cadeia)
function hulPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  return out;
}

// o que o fogo-de-raposa faz com quem ele pega: o encanto tonteia, a raposa gigante segura e morde
Object.assign(GENERIC_ANIMS, {
  // encantado: o corpo balança devagar, a cabeça pende, os braços soltos (só o atordoamento breve; nada de controle)
  hulDazed: {
    k: [[0, { hip: [-2, -84], ln: 6, hd: 16, hF: [18, 40], hB: [-10, 44], fF: [16, 0], fB: [-16, 0] }],
      [12, { hip: [4, -82], ln: -4, hd: 24, hF: [26, 34], hB: [-4, 46], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [24, { hip: [-4, -84], ln: 10, hd: 12, hF: [14, 44], hB: [-14, 40], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [36, { hip: [2, -82], ln: -2, hd: 22, hF: [24, 36], hB: [-6, 44], fF: [16, 0], fB: [-16, 0] }, 'sine'],
      [48, { hip: [-2, -84], ln: 6, hd: 16, hF: [18, 40], hB: [-10, 44], fF: [16, 0], fB: [-16, 0] }, 'sine']],
    blend: 4,
  },
  // preso na boca da raposa celeste: braços abertos, as pernas penduradas
  hulHeld: {
    k: [[0, { hip: [0, -90], ln: -10, hd: -20, hF: [34, -30], hB: [-30, -24], fF: [10, -6], fB: [-12, 2] }],
      [14, { hip: [0, -92], ln: 4, hd: -8, hF: [44, -10], hB: [-40, -40], fF: [22, -20], fB: [-16, 6] }, 'sine'],
      [28, { hip: [0, -90], ln: -10, hd: -20, hF: [34, -30], hB: [-30, -24], fF: [10, -6], fB: [-12, 2] }, 'sine']],
    blend: 3,
  },
  // olhando a raposa nascer atrás dela
  hulAwe: {
    k: [[0, { hip: [-4, -82], ln: -6, hd: -16, hF: [26, -6], hB: [-20, 8], fF: [24, 0], fB: [-26, 0] }],
      [40, { hip: [-12, -74], ln: -14, hd: -28, hF: [14, -30], hB: [-26, -18], fF: [18, 0], fB: [-36, 0] }, 'sine']],
    blend: 4,
  },
});

CHAR_DEFS.huli = {
  id: 'huli',
  name: 'Raposa de Nove Caudas',
  short: 'HULI',
  glyph: '狐',
  engine: 4,
  desc: 'Nove caudas, nove cargas. Cada cauda gasta vira truque: um eco de fogo-de-raposa que repete o golpe ou fica de isca, a troca de lugar com o eco, fogos-fátuos que caçam e um encanto que tonteia. A cauda gasta murcha e volta a crescer com o tempo e com os acertos. Com as nove abertas e a barra cheia, a raposa celeste acorda.',
  stats: {
    hp: 930, walkF: 282, walkB: 250, run: 720,
    dashV: 1180, dashF: 15, dashInv: [1, 10], bdashV: 1060, bdashF: 17, bdashInv: [1, 12],
    jumpV: 1370, jump2V: 1130, jumpX: 380, airAccel: 2700, airMax: 420, jumpPre: 3,
    gravity: 3300, fallMax: 1540, maxJumps: 2, weight: 0.92,
    airDashes: 2, airDashV: 1100, airDashF: 13, airDashInv: [1, 7], wallJumpX: 680,
  },
  rig: { scale: 0.97, weapon: 'sigil', lw: 12, tw: 14, hr: 20 },
  look: {
    accent: '#c8323c', ghost: '#d8fff6', tint: '#7fe6d6', glowRGB: '140,240,220',
    smear: 1, smearRGB: '118,222,206',
    // o hanfu: a saia longa em camadas (atrás) e o painel bordado da frente; as mangas largas têm pano próprio no aparelho
    cloth: [
      { type: 'waist', cols: 6, rows: 5, w: 44, len: 74, color: '#6a1320', edge: '#2a0509', line: 'rgba(32,0,8,0.45)', sheen: 'rgba(255,196,150,0.26)', tatter: 0.06, wind: 90, lift: 0.24, flare: 0.55, grav: 1700, seed: 23 },
      { type: 'strip', bone: ['hip', 'kF'], at: 0.04, cols: 3, rows: 5, w: 20, len: 58, color: '#8e1d2b', edge: '#d9a441', line: 'rgba(40,0,10,0.4)', sheen: 'rgba(255,214,140,0.3)', tatter: 0, wind: 70, lift: 0.2, flare: 0.25, grav: 1800, layer: 'front', seed: 7 },
    ],
    robe: null,
    skin: { base: '#f3dccb', shade: '#d7b49e', line: '#3b1a14', blush: '#e9a69c', lip: '#a3222e', mark: '#c4202f' },
    hanfu: { base: '#7a1622', shade: '#4d0b15', hi: '#a9343c', gold: '#d9a441', goldHi: '#f4d47f', goldLo: '#9a6a1e', ink: '#1c0408', white: '#f3ede2', whiteShade: '#cdbfac', inner: '#2b0a10', jade: '#3fa38c' },
    hair: { base: '#e8ecef', shade: '#b0bac4', deep: '#7c8695', line: '#272b34', hi: '#ffffff' },
    fur: { root: '#8f3a1c', base: '#cf8a3e', shade: '#9b5a25', hi: '#efbd73', tip: '#fbf4e6', tipShade: '#d8ccb6', line: '#2a1206', dark: '#3a1a10' },
    // as caudas alternam entre o âmbar e um dourado mais claro
    furAlt: { root: '#7e3018', base: '#dc9a4c', shade: '#a8682c', hi: '#f5cb86', tip: '#fdf8ee', tipShade: '#dccfb8', line: '#2a1206', dark: '#3a1a10' },
    fire: { ink: '#06302e', deep: '#1f8f86', base: '#7fe3d2', pale: '#c9fbf1', core: '#ffffff' },
  },
  poses: hulPoses({
    // guarda da raposa: quadril baixo e torto, peso na perna de trás, a garra da frente erguida e a de trás perto do rosto
    ready: { hip: [-6, -80], ln: 8, hd: 6, hF: [36, -16], hB: [-8, -34], fF: [34, 0], fB: [-30, 0], aux: 0, nk: 3 },
    guard: { hip: [-10, -74], ln: 10, hd: 10, hF: [30, -26], hB: [22, -8], fF: [36, 0], fB: [-38, 0], aux: 5, nk: 5 },
    // corrida baixa de raposa: tronco quase deitado, braços para trás como as caudas
    run: { hip: [12, -70], ln: 38, hd: -14, hF: [-30, 14], hB: [-44, 4], fF: [20, 0], fB: [-20, 0], aux: 0, nk: 0 },
    // ---- locomoção ----
    hulCrouch: { hip: [-2, -54], ln: 24, hd: 4, hF: [32, 22], hB: [-10, 24], fF: [34, 0], fB: [-32, 0] },
    hulRise: { hip: [0, -94], ln: -6, hd: -12, hF: [26, -34], hB: [-30, -26], fF: [18, -32], fB: [-10, -14] },
    hulFall: { hip: [0, -92], ln: 8, hd: 4, hF: [34, -10], hB: [-30, -20], fF: [20, -14], fB: [-16, -2] },
    hulTuck: { hip: [0, -88], ln: 28, hd: 12, hF: [26, 18], hB: [14, 20], fF: [24, -48], fB: [4, -40] },
    hulLand: { hip: [-4, -50], ln: 30, hd: 6, hF: [40, 30], hB: [-18, 32], fF: [40, 0], fB: [-42, 0], aux: 5, nk: 5 },
    hulDash: { hip: [14, -58], ln: 42, hd: -12, hF: [30, 30], hB: [-46, 4], fF: [54, -4], fB: [-52, -6] },
    hulHop: { hip: [-12, -88], ln: -18, hd: 6, hF: [34, -8], hB: [-22, 8], fF: [26, -18], fB: [-22, -26] },
    hulAirDash: { hip: [0, -88], ln: 40, hd: -12, hF: [36, 8], hB: [-46, 0], fF: [24, -36], fB: [-46, -18] },
    hulWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 4], hB: [-34, -28], fF: [12, -34], fB: [-34, -8] },
    hulWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-28, 14], hB: [-44, 4], fF: [16, -44], fB: [-44, -10] },
    // ---- cenas ----
    // entrada: surge de um fogo-fátuo agachada, abre as caudas uma a uma e cobre a boca com a manga
    hulKneel: { hip: [0, -34], ln: 34, hd: 22, hF: [26, 34], hB: [-6, 36], fF: [26, 0], fB: [-26, 0], vis: 0.15 },
    hulRiseOut: { hip: [0, -70], ln: 18, hd: 18, hF: [10, 28], hB: [-8, 30], fF: [22, 0], fB: [-22, 0] },
    hulSleeve: { hip: [-2, -84], ln: -2, hd: 8, hF: [14, -40], hB: [-26, 10], fF: [20, 0], fB: [-20, 0], aux: 5 },
    hulBow: { hip: [-4, -84], ln: 16, hd: 18, hF: [22, -6], hB: [16, -2], fF: [22, 0], fB: [-22, 0], aux: 5, nk: 5 },
    // vitória: senta o peso numa perna, um fogo-fátuo na palma, olha por cima do ombro
    hulPose: { hip: [-6, -84], ln: -4, hd: -10, hF: [40, -40], hB: [-12, 34], fF: [16, 0], fB: [-22, 0], aux: 1, pl: 40, pa: -80 },
    hulPoseB: { hip: [2, -86], ln: 2, hd: -4, hF: [32, -50], hB: [-8, 30], fF: [18, 0], fB: [-20, 0], aux: 1, pl: 46, pa: -90 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'hulCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'hulCrouch'], [4, 'hulRise', 'o'], [20, 'hulFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'hulCrouch'], [4, { p: 'hulRise', ln: -14 }, 'o'], [20, 'hulFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'hulFall'], [14, { p: 'hulFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'hulTuck', rot: 0, gh: 0.5 }], [4, { p: 'hulTuck', rot: 130 }, 'i2'], [12, { p: 'hulTuck', rot: 330 }, 'o2'], [19, { p: 'hulFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'hulTuck', rot: 0, gh: 0.5 }], [4, { p: 'hulTuck', rot: -130 }, 'i2'], [12, { p: 'hulTuck', rot: -330 }, 'o2'], [19, { p: 'hulFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'hulLand', sq: 0.9 }], [4, { p: 'hulLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'hulDash', gh: 1 }, 'o'], [11, { p: 'hulDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'hulHop', gh: 0.9 }, 'o'], [12, { p: 'hulHop', gh: 0.4 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'hulAirDash', gh: 1 }], [3, { p: 'hulAirDash', gh: 1 }, 'o'], [10, { p: 'hulAirDash', gh: 0.6 }], [15, { p: 'hulFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'hulWall', sq: 0.94 }], [4, { p: 'hulWall', sq: 1 }, 'o'], [30, { p: 'hulWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'hulWall'], [2, 'hulWallKick', 'snap'], [7, { p: 'hulTuck', rot: -130 }, 'o'], [14, { p: 'hulTuck', rot: -320 }], [20, { p: 'hulFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', hF: [36, 8], hB: [-30, 8], aux: 5, nk: 5 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: sobe de dentro de um fogo-fátuo, ergue a manga diante do rosto e se curva
    intro: {
      k: [
        [0, 'hulKneel'], [26, { p: 'hulKneel', vis: 0.5 }, 'sine'], [50, { p: 'hulRiseOut', vis: 1 }, 'o'], [74, 'hulSleeve', 'o'], [96, { p: 'hulSleeve', hd: 2 }, 'sine'],
        [112, 'hulBow', 'o'], [130, { p: 'hulBow', hd: 10 }, 'sine'], [148, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: o fogo-fátuo dança na palma; ela sopra e ele vira uma raposinha que corre pelo braço
    victory: {
      k: [
        [0, 'ready'], [18, 'hulPose', 'o'], [46, 'hulPoseB', 'sine'], [74, 'hulPose', 'sine'], [102, 'hulPoseB', 'sine'], [130, 'hulPose', 'sine'], [150, 'hulPoseB', 'sine'],
      ],
      blend: 3,
    },
  },
};

// respiração felina: o quadril ondula devagar, a garra da frente desenha um oito, a cabeça inclina como quem escuta
CHAR_DEFS.huli.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.7) * 1.8;
  out[PX['hip.0']] += Math.sin(t * 0.85) * 2.2;
  out[PX['hF.1']] += Math.sin(t * 1.4) * 3.4;
  out[PX['hF.0']] += Math.sin(t * 2.8) * 2.4;
  out[PX['hB.1']] += Math.sin(t * 1.1 + 1.2) * 2.6;
  out[PX.hd] += Math.sin(t * 0.6) * 3;
  out[PX.ln] += Math.sin(t * 1.7 + 0.5) * 1.4;
};
