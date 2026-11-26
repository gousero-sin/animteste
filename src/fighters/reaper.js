// 3. Ceifador de Sangue — MOTOR 4.0 (Kairos). Stickman de traço com capuz fundo, máscara de osso e manto esfarrapado,
// armado de uma foice de guerra com corrente: o pomo do cabo tem uma argola e a corrente vai enrolada no pulso de trás.
// Puxa de longe (a foice voa na corrente), corta girando em arcos largos e rouba vida quando a foice está alimentada.
//
// Convenção da foice (rig `scythe`, arma longa): `sa` é o ângulo do cabo (0 frente, −90 cima, 90 baixo, 180 trás), `sg` a
// distância do pomo à mão da frente, `sb`/`sbw` a mão de trás no cabo. A lâmina sai da ponta perpendicular ao cabo, para o lado
// em que o ângulo cresce: girar com `sa` crescendo leva a ponta da lâmina na frente (o corte de verdade da foice).
// `aux` torce o cabo nas mãos: 0 lâmina normal, 1 lâmina virada para o outro lado (os cortes que sobem com a ponta na frente);
// os valores do meio desenham a torção (a lâmina fica de fio).
// A mecânica (Sangria, Colheita e o Cálice da foice) está em moves/reaper.js; o desenho, em draw-reaper.js e draw-reaper-rig.js.
'use strict';

const CF_ARM_MAX = 63, CF_LEG_MAX = 89;
// toda pose declara a foice e dobra um pouco os membros (membro esticado gira no corpo em cadeia nas pausas longas)
function cfPoses(lib) {
  const out = {};
  for (const k in lib) {
    const q = Object.assign({ spear: 1, sbw: 0, sb: 30, aux: 0 }, lib[k]);
    for (const h of ['hF', 'hB']) {
      if (!q[h]) continue;
      const d = Math.hypot(q[h][0], q[h][1]);
      if (d > CF_ARM_MAX) q[h] = [q[h][0] / d * CF_ARM_MAX, q[h][1] / d * CF_ARM_MAX];
    }
    if (q.hip) {
      for (const f of ['fF', 'fB']) {
        if (!q[f]) continue;
        const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
        if (d > CF_LEG_MAX) q[f] = [q.hip[0] + dx / d * CF_LEG_MAX, q.hip[1] + dy / d * CF_LEG_MAX];
      }
    }
    out[k] = q;
  }
  return out;
}

// o que a foice faz com quem ela pega (animações de vítima, valem para todo o elenco): pendurado na lâmina, arrastado de joelhos
Object.assign(GENERIC_ANIMS, {
  // pendurado na lâmina, no ar: o corpo dobra em volta do gancho
  cfHung: {
    k: [[0, { hip: [0, -86], ln: 52, hd: 30, hF: [30, 30], hB: [10, 40], fF: [10, -6], fB: [-14, 0] }],
      [12, { hip: [0, -88], ln: 46, hd: 36, hF: [36, 22], hB: [16, 44], fF: [16, -12], fB: [-10, -4] }, 'sine'],
      [24, { hip: [0, -86], ln: 52, hd: 30, hF: [30, 30], hB: [10, 40], fF: [10, -6], fB: [-14, 0] }, 'sine']],
    blend: 3,
  },
  // arrastado de joelhos pela corrente
  cfDragged: {
    k: [[0, { hip: [-10, -48], ln: -18, hd: -16, hF: [36, -18], hB: [30, -6], fF: [-10, 0], fB: [-46, 0] }],
      [8, { hip: [-12, -46], ln: -24, hd: -22, hF: [40, -26], hB: [34, -10], fF: [-14, 0], fB: [-50, 0] }, 'sine'],
      [16, { hip: [-10, -48], ln: -18, hd: -16, hF: [36, -18], hB: [30, -6], fF: [-10, 0], fB: [-46, 0] }, 'sine']],
    blend: 2,
  },
});

CHAR_DEFS.reaper = {
  id: 'reaper',
  name: 'Ceifador de Sangue',
  short: 'CEIFADOR',
  glyph: '血',
  engine: 4,
  desc: 'Cada corte da foice abre SANGRIA no oponente. Os golpes de colheita (↓ especial, o fim dos combos fluidos, o puxão da corrente) arrancam a sangria de uma vez: viram dano, vida e sangue no CÁLICE da foice. Alimentada, a lâmina cresce em sangue, alcança mais e rouba vida a cada acerto; bloqueio e golpes recebidos derramam o cálice.',
  stats: {
    hp: 1000, walkF: 272, walkB: 226, run: 690,
    dashV: 1100, dashF: 16, dashInv: [2, 9], bdashV: 960, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1350, jump2V: 1150, jumpX: 340, airAccel: 2530, airMax: 375, jumpPre: 4,
    gravity: 3450, fallMax: 1700, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1060, airDashF: 14, airDashInv: [1, 6], wallJumpX: 650,
  },
  rig: { scale: 1.04, lw: 14, tw: 15, hr: 21, weapon: 'scythe', spearLen: 168 },
  look: {
    accent: '#c8102e', ghost: '#ff4a62', tint: '#7a0a18', glowRGB: '255,46,72',
    pumpArms: false,
    // o rastro genérico fica discreto: o leque grande da lâmina é desenhado pelo próprio aparelho (draw-reaper-rig.js)
    smear: 0.4, smearRGB: '190,14,36',
    // manto em três camadas: o manto longo atrás, a sobrecapa curta dos ombros e as duas pontas do cachecol rubro
    cloth: [
      { type: 'cape', cols: 6, rows: 12, w: 58, len: 150, color: '#2a070f', edge: '#0b0205', line: 'rgba(0,0,0,0.5)', sheen: 'rgba(160,30,50,0.22)', tatter: 0.95, wind: 340, lift: 0.6, flare: 0.95, grav: 1500, layer: 'back', seed: 7 },
      { type: 'strip', bone: ['neck', 'head'], at: 0.06, cols: 3, rows: 12, w: 16, len: 150, color: '#a8102a', edge: '#2a0309', line: 'rgba(40,0,8,0.4)', sheen: 'rgba(255,120,130,0.28)', tatter: 0.5, wind: 520, lift: 1.05, grav: 860, layer: 'back', seed: 19 },
      { type: 'strip', bone: ['neck', 'head'], at: 0.0, cols: 2, rows: 9, w: 11, len: 104, color: '#86091f', edge: '#2a0309', tatter: 0.55, wind: 580, lift: 1.15, grav: 820, layer: 'back', seed: 29 },
      { type: 'waist', cols: 5, rows: 4, w: 34, len: 46, color: '#1d0509', edge: '#060102', line: 'rgba(0,0,0,0.45)', tatter: 0.8, wind: 120, lift: 0.25, flare: 0.35, grav: 2100, seed: 41 },
    ],
    // cores do traje (draw-reaper.js)
    robe: null,
    cf: {
      hood: '#160307', hoodIn: '#3b0611', hoodRim: '#b5122e', bone: '#e7ddd2', boneShade: '#a99c90', boneInk: '#2a1712',
      eye: '#ff2a44', eyeHot: '#ffd0d6', wrap: '#5c0a17', wrapHi: '#c22a3c', wrapInk: '#1a0306', belt: '#22080d', buckle: '#d9cfc3',
      vein: '#d01430', veinHot: '#ff6a7a',
      wood: '#2a1410', woodHi: '#5d3324', woodInk: '#0c0504', band: '#cfc4b6', grip: '#4a0b16',
      steel: '#c9ccd4', steelHi: '#f4f6fa', steelDark: '#5d6170', steelInk: '#14151b', edge: '#ffffff',
      blood: '#8e0717', bloodHi: '#e8283e', bloodDark: '#3e020a', bloodInk: '#1c0105',
      chain: '#4a4a55', chainHi: '#9a9aa8', chainInk: '#121216',
    },
  },
  poses: cfPoses({
    // guarda do ceifador: curvado, cabeça baixa sob o capuz, a foice de pé com a lâmina pendendo sobre a cabeça,
    // a mão de trás solta segurando a corrente
    ready: { hip: [-10, -74], ln: 16, hd: 16, hF: [24, 2], hB: [-20, 30], fF: [36, 0], fB: [-40, 0], sa: -101, sg: 98 },
    // bloqueio: o cabo atravessado na frente do corpo, as duas mãos nele
    guard: { hip: [-12, -72], ln: 6, hd: 10, hF: [36, -26], hB: [10, 14], fF: [34, 0], fB: [-42, 0], sa: -64, sg: 104, sb: 34, sbw: 1 },
    // correndo: arrasta a foice atrás, a lâmina rente ao chão
    run: { hip: [12, -70], ln: 38, hd: -10, hF: [-30, 22], hB: [24, 10], fF: [30, 0], fB: [-30, 0], sa: 166, sg: 26 },
    // ---- locomoção ----
    cfCrouch: { hip: [-6, -52], ln: 26, hd: 10, hF: [28, 18], hB: [-14, 30], fF: [36, 0], fB: [-36, 0], sa: -96, sg: 92 },
    cfRise: { hip: [0, -94], ln: -6, hd: -8, hF: [22, -30], hB: [-28, 8], fF: [20, -34], fB: [-12, -16], sa: -120, sg: 96 },
    cfFall: { hip: [0, -92], ln: 10, hd: 6, hF: [30, -10], hB: [-30, 6], fF: [22, -10], fB: [-18, -2], sa: -78, sg: 96 },
    cfTuck: { hip: [0, -88], ln: 30, hd: 14, hF: [24, 14], hB: [12, 22], fF: [26, -46], fB: [4, -40], sa: -40, sg: 70, sbw: 1, sb: 20 },
    cfLand: { hip: [-6, -50], ln: 30, hd: 12, hF: [34, 24], hB: [-22, 30], fF: [40, 0], fB: [-44, 0], sa: -60, sg: 90 },
    cfDash: { hip: [16, -58], ln: 42, hd: -12, hF: [-26, 26], hB: [-48, 4], fF: [52, -4], fB: [-50, -6], sa: 172, sg: 24 },
    cfHop: { hip: [-12, -86], ln: -14, hd: 8, hF: [30, -14], hB: [-26, 14], fF: [24, -14], fB: [-24, -24], sa: -112, sg: 96 },
    cfAirDash: { hip: [0, -88], ln: 36, hd: -10, hF: [-26, 18], hB: [-44, 4], fF: [22, -34], fB: [-46, -18], sa: 176, sg: 28 },
    cfWall: { hip: [-14, -74], ln: -8, hd: 10, hF: [30, -8], hB: [-34, -26], fF: [12, -34], fB: [-34, -8], sa: -96, sg: 96 },
    cfWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-28, 14], hB: [-44, 4], fF: [16, -44], fB: [-44, -10], sa: 150, sg: 40 },
    cfSkid: { hip: [-14, -62], ln: -12, hd: 6, hF: [36, 6], hB: [-30, 20], fF: [44, 0], fB: [-36, 0], sa: 70, sg: 120 },
    // ---- cenas ----
    // entrada: sai de uma névoa de sangue ajoelhado, apoiado na foice cravada, e se ergue devagar
    cfKneel: { hip: [-4, -40], ln: 34, hd: 30, hF: [26, -24], hB: [-8, 30], fF: [30, 0], fB: [-30, -2], sa: -90, sg: 70 },
    cfRiseUp: { hip: [-6, -70], ln: 20, hd: 22, hF: [28, -12], hB: [-16, 30], fF: [34, 0], fB: [-34, 0], sa: -94, sg: 90 },
    cfPresent: { hip: [-8, -80], ln: -6, hd: -6, hF: [48, -30], hB: [-34, 10], fF: [34, 0], fB: [-40, 0], sa: -150, sg: 124 },
    // vitória: de costas para quem caiu, a foice no ombro, a mão aberta pingando
    cfShoulder: { hip: [-4, -84], ln: -4, hd: -4, hF: [10, -40], hB: [-20, 36], fF: [22, 0], fB: [-24, 0], sa: -168, sg: 58 },
    cfDrink: { hip: [-4, -84], ln: -8, hd: -18, hF: [10, -40], hB: [16, -36], fF: [22, 0], fB: [-24, 0], sa: -168, sg: 58 },
    cfTaunt: { hip: [-2, -86], ln: -10, hd: -16, hF: [30, -56], hB: [-30, 30], fF: [22, 0], fB: [-24, 0], sa: -100, sg: 64 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'cfCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'cfCrouch'], [4, 'cfRise', 'o'], [20, 'cfFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'cfCrouch'], [4, { p: 'cfRise', ln: -16 }, 'o'], [20, 'cfFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'cfFall'], [14, { p: 'cfFall', hd: 10, fB: [-20, -4] }, 'sine']], blend: 5 },
    // pulo duplo: a foice dá uma volta inteira em volta dele
    jump2: { k: [[0, { p: 'cfTuck', rot: 0, gh: 0.5 }], [4, { p: 'cfTuck', rot: 120 }, 'i2'], [12, { p: 'cfTuck', rot: 330 }, 'o2'], [19, { p: 'cfFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'cfTuck', rot: 0, gh: 0.5 }], [4, { p: 'cfTuck', rot: -120 }, 'i2'], [12, { p: 'cfTuck', rot: -330 }, 'o2'], [19, { p: 'cfFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'cfLand', sq: 0.88 }], [4, { p: 'cfLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'cfDash', gh: 1 }, 'o'], [11, { p: 'cfDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'cfHop', gh: 0.8 }, 'o'], [12, { p: 'cfHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'cfAirDash', gh: 1 }], [3, { p: 'cfAirDash', gh: 1 }, 'o'], [11, { p: 'cfAirDash', gh: 0.6 }], [16, { p: 'cfFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'cfWall', sq: 0.94 }], [4, { p: 'cfWall', sq: 1 }, 'o'], [30, { p: 'cfWall', hd: 14 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'cfWall'], [2, 'cfWallKick', 'snap'], [7, { p: 'cfTuck', rot: -130 }, 'o'], [14, { p: 'cfTuck', rot: -320 }], [20, { p: 'cfFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, 'cfSkid'], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: a névoa de sangue sobe, ele está ajoelhado na foice; levanta, arranca a foice e a apresenta
    intro: {
      k: [
        [0, { p: 'cfKneel', vis: 0.15 }], [26, { p: 'cfKneel', vis: 0.7 }, 'sine'], [44, { p: 'cfKneel', vis: 1, hd: 34 }, 'sine'],
        [66, 'cfRiseUp', 'o'], [84, { p: 'cfPresent', gh: 0.6 }, 'o'], [96, { p: 'cfPresent', gh: 0.2, hd: -10 }, 'sine'],
        [118, { p: 'cfPresent', hd: -2 }], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: a foice no ombro; leva a mão de trás à boca do capuz e bebe o sangue que pinga
    victory: {
      k: [[0, 'ready'], [16, 'cfShoulder', 'o'], [44, { p: 'cfShoulder', hd: 4 }, 'sine'], [64, 'cfDrink', 'o'], [96, { p: 'cfDrink', hd: -22 }, 'sine'], [120, 'cfTaunt', 'o'], [150, { p: 'cfTaunt', hd: -20 }, 'sine']],
      blend: 3,
    },
  },
};

// respiração de predador: o quadril oscila pesado, a cabeça balança devagar sob o capuz e a lâmina pende
CHAR_DEFS.reaper.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.6) * 1.8;
  out[PX['hip.0']] += Math.sin(t * 0.8) * 1.4;
  out[PX.ln] += Math.sin(t * 1.6 + 0.6) * 1.6;
  out[PX.hd] += Math.sin(t * 0.55) * 3;
  out[PX['hB.1']] += Math.sin(t * 1.2 + 1) * 3;
  out[PX['hB.0']] += Math.cos(t * 0.9) * 2;
  out[PX.sa] += Math.sin(t * 0.7) * 2.2;
};
