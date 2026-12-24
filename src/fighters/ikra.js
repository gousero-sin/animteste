// Ikra, a Deusa dos Reflexos (MOTOR 5.0, MoveGo) — a Irmã Prateada, gêmea de Flux. Se Flux é a luz que nasce, Ikra é a
// superfície que a devolve: calma como um lago de mercúrio sob a lua. Estatura celeste (escala 1,02, a mesma da irmã),
// postura recolhida e régia: a mão de trás junto ao peito, a da frente estendida sustentando uma meia-lua de luz safira.
// Corpo de prata-alabastro, elmo-máscara liso e espelhado com uma lua crescente de prata em C em volta da cabeça, halo
// azul-gelo na nuca, gargantilha alta escura com colar de ouro pálido, peitoral branco-prata, cinto em V de bronze pálido e
// saia escura fluida. Nas costas, o GRANDE CRESCENTE ASTRAL de prata e safira flutuando com mola, e o MANTO DA NOITE
// ESPELHADA (azul-abissal por fora, céu estrelado por dentro) — os dois aparelhos da vista em draw-ikra-rig.js.
// Mecânica (moves/ikra*.js): o EIXO DO ESPELHO, o Reflexo que repete os golpes do outro lado do plano, a Pinça de Prata e
// os CACOS físicos num MoveGoWorld da simulação. Ficha: docs/multigods/ficha-ikra.md. O cadastro em CHAR_DEFS acontece no
// fim de moves/ikra-extra.js.
'use strict';

// toda pose declara a luz da palma (glow), o giro (rot), o espelho de mão (aux: 0 nada, 1 o espelho oval erguido) e o
// giro vertical (turn): nenhum canal vaza de uma pose para a seguinte
function ikrPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ glow: 0, rot: 0, aux: 0, turn: 0 }, lib[k]));
  return out;
}

const IKR_DEF = {
  id: 'ikra',
  name: 'Ikra, a Deusa dos Reflexos',
  short: 'IKRA',
  glyph: '映',
  engine: 5,
  desc: 'Traça um Eixo de Espelho no palco: do outro lado nasce o Reflexo, que repete os golpes dela com 45% do dano e fecha a Pinça de Prata. A Travessia troca de lugar com ele; Estilhaçar parte o vidro em Cacos de verdade, que ela chama de volta cortando.',
  stats: {
    hp: 950, walkF: 255, walkB: 225, run: 605,
    dashV: 1040, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 17, bdashInv: [1, 10],
    jumpV: 1330, jump2V: 1080, jumpX: 340, airAccel: 2400, airMax: 370, jumpPre: 4,
    gravity: 3300, fallMax: 1560, maxJumps: 2, weight: 0.92,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1.02, lw: 12, tw: 14, hr: 19 },
  look: {
    accent: '#8fd0ff', ghost: '#d8f0ff', tint: '#9ecbff', glowRGB: '143,208,255',
    smear: 0.9, smearRGB: '205,228,255',
    // deusa de espelho não sangra: os impactos soltam estilhaços de prata azulada e o nocaute não deixa poça
    bloodless: '#9ecbff',
    ikr: {
      skin: '#dfe5ef', skinShade: '#9aa6bc', skinHi: '#f4f8ff', ink: '#0e1320', light: '#d8f0ff',
      silver: '#d6e2f0', silverMid: '#a9b9d2', silverDeep: '#7d92b3', sapphire: '#2d5fa8', sapphireHi: '#5d93d8',
      gorget: '#141926', gold: '#c8a968', goldDeep: '#7d6236', plate: '#e8eef7', plateShade: '#aebbd0', bronze: '#b39a6e',
      skirt: '#151c2e', skirtHi: '#2c3a5c', cloakOut: '#121b2e', cloakIn: '#295894', cloakDeep: '#18325e',
      star: '#eef6ff', moon: '#8fd0ff', ice: '#bfe6ff',
    },
    // o manto e o crescente são aparelhos próprios (draw-ikra-rig.js): fileiras de ângulo presas num cone, que não esticam
    cloth: [],
  },
  poses: ikrPoses({
    // guarda régia: base estreita, o peso atrás, a mão da frente estendida sustentando a meia-lua, a de trás junto ao
    // peito
    ready: { hip: [-4, -84], ln: 4, hd: -2, hF: [44, -12], hB: [14, -18], fF: [30, 0], fB: [-30, 0], glow: 0.6 },
    guard: { hip: [-8, -78], ln: 2, hd: 6, hF: [30, -30], hB: [22, -12], fF: [34, 0], fB: [-36, 0], glow: 0.4 },
    run: { hip: [10, -80], ln: 22, hd: -8, hF: [26, 4], hB: [-34, 10], fF: [22, 0], fB: [-20, -6], glow: 0.4 },
    ikrReady: { hip: [-4, -84], ln: 5, hd: -4, hF: [46, -14], hB: [12, -20], fF: [30, 0], fB: [-30, 0], glow: 0.7 },
    ikrAlert: { hip: [-8, -78], ln: 8, hd: -6, hF: [48, -22], hB: [18, -10], fF: [36, 0], fB: [-36, 0], glow: 0.9 },
    // ---- locomoção ----
    ikrCrouch: { hip: [-2, -56], ln: 18, hd: -4, hF: [36, 10], hB: [-12, 20], fF: [32, 0], fB: [-32, 0], glow: 0.4 },
    ikrCrouchJ: { hip: [-2, -62], ln: 14, hd: -4, hF: [40, -4], hB: [4, -2], fF: [32, 0], fB: [-32, 0], glow: 0.4 },
    ikrRise: { hip: [0, -94], ln: -4, hd: -10, hF: [30, -30], hB: [-26, -18], fF: [16, -30], fB: [-10, -12], glow: 0.5 },
    ikrApex: { hip: [0, -92], ln: 6, hd: 0, hF: [36, -16], hB: [-24, -6], fF: [22, -38], fB: [-8, -24], glow: 0.5 },
    ikrFall: { hip: [0, -92], ln: 4, hd: 4, hF: [38, -22], hB: [-30, -20], fF: [18, -14], fB: [-16, -2], glow: 0.4 },
    ikrTuck: { hip: [0, -88], ln: 24, hd: 10, hF: [26, 14], hB: [14, 20], fF: [24, -46], fB: [4, -40], glow: 0.3 },
    ikrLand: { hip: [-2, -54], ln: 24, hd: 4, hF: [40, 22], hB: [-22, 24], fF: [36, 0], fB: [-38, 0], glow: 0.5 },
    ikrBrake: { hip: [-14, -64], ln: -12, hd: 8, hF: [46, -4], hB: [-26, -16], fF: [50, 0], fB: [-22, 0], glow: 0.5 },
    ikrDash: { hip: [14, -66], ln: 32, hd: -12, hF: [40, 8], hB: [-40, 2], fF: [48, -2], fB: [-50, -8], glow: 0.7 },
    ikrHop: { hip: [-12, -86], ln: -14, hd: 6, hF: [34, -8], hB: [-22, 8], fF: [24, -18], fB: [-24, -24], glow: 0.4 },
    ikrAirDash: { hip: [0, -88], ln: 32, hd: -12, hF: [40, 6], hB: [-42, 0], fF: [20, -34], fB: [-42, -20], glow: 0.8 },
    ikrWall: { hip: [-14, -76], ln: -8, hd: 8, hF: [32, 2], hB: [-30, -26], fF: [12, -34], fB: [-34, -8], glow: 0.3 },
    ikrWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-24, 14], hB: [-40, 4], fF: [16, -44], fB: [-44, -10], glow: 0.5 },
    // ---- apanhando: o corpo escorrega como mercúrio, a cabeça acompanha ----
    ikrHitHi: { hip: [-10, -82], ln: -22, hd: -24, hF: [26, 10], hB: [-34, -4], fF: [30, 0], fB: [-36, 0] },
    ikrHitMid: { hip: [-12, -70], ln: 30, hd: 16, hF: [18, 30], hB: [-6, 30], fF: [30, 0], fB: [-40, 0] },
    ikrHitLow: { hip: [-6, -62], ln: 24, hd: -8, hF: [36, 12], hB: [-28, 6], fF: [16, -12], fB: [-40, 0] },
    // ---- cenas ----
    // a entrada: sai do espelho de joelho, ergue-se, a mão no peito em reverência e a meia-lua acende na palma
    ikrEmerge: { hip: [0, -48], ln: 30, hd: 22, hF: [20, 30], hB: [12, -4], fF: [24, 0], fB: [-30, 0], vis: 0.15 },
    ikrRiseUp: { hip: [0, -80], ln: 10, hd: 14, hF: [18, 22], hB: [14, -10], fF: [16, 0], fB: [-16, 0] },
    ikrBow: { hip: [-2, -84], ln: 12, hd: 18, hF: [28, 18], hB: [16, -16], fF: [18, 0], fB: [-18, 0], glow: 0.2 },
    ikrOffer: { hip: [0, -88], ln: -2, hd: -6, hF: [52, -26], hB: [14, -18], fF: [20, 0], fB: [-20, 0], glow: 1 },
    // vitória: a meia-lua sobe acima da cabeça e o crescente das costas gira; ela volta à reverência
    ikrVictA: { hip: [0, -88], ln: -4, hd: -12, hF: [24, -58], hB: [14, -18], fF: [18, 0], fB: [-18, 0], glow: 1 },
    ikrVictB: { hip: [2, -88], ln: 0, hd: -18, hF: [18, -62], hB: [-22, -40], fF: [20, 0], fB: [-18, 0], glow: 1 },
    ikrSorrow: { hip: [0, -84], ln: 10, hd: 24, hF: [8, 46], hB: [4, 46], fF: [14, 0], fB: [-14, 0] },
  }),
  anims: {
    // agachar para o pulo: as mãos descem só um pouco (a fuga das mãos no impulso fica com a do elenco)
    prejump: { k: [[0, 'ready'], [4, 'ikrCrouchJ', 'sine']], blend: 2 },
    jump: { k: [[0, 'ikrCrouchJ'], [6, 'ikrRise', 'sine'], [20, 'ikrFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'ikrCrouchJ'], [6, { p: 'ikrRise', ln: -14 }, 'sine'], [20, 'ikrFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'ikrFall'], [14, { p: 'ikrFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    // segundo pulo: a cambalhota de prata (o manto e o crescente acompanham a volta)
    jump2: { k: [[0, { p: 'ikrTuck', rot: 0, gh: 0.4 }], [4, { p: 'ikrTuck', rot: 120 }, 'i2'], [12, { p: 'ikrTuck', rot: 330 }, 'o2'], [19, { p: 'ikrFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'ikrTuck', rot: 0, gh: 0.4 }], [4, { p: 'ikrTuck', rot: -120 }, 'i2'], [12, { p: 'ikrTuck', rot: -330 }, 'o2'], [19, { p: 'ikrFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'ikrLand', sq: 0.9 }], [4, { p: 'ikrLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'ikrDash', gh: 0.9 }, 'o'], [11, { p: 'ikrDash', gh: 0.7 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'ikrHop', gh: 0.8 }, 'o'], [12, { p: 'ikrHop', gh: 0.4 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'ikrAirDash', gh: 1 }], [3, { p: 'ikrAirDash', gh: 1 }, 'o'], [11, { p: 'ikrAirDash', gh: 0.6 }], [16, { p: 'ikrFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'ikrHop', gh: 0.8 }], [3, { p: 'ikrHop', ln: -24, gh: 0.8 }, 'o'], [11, { p: 'ikrHop', gh: 0.4 }], [16, { p: 'ikrFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'ikrWall', sq: 0.94 }], [4, { p: 'ikrWall', sq: 1 }, 'o'], [30, { p: 'ikrWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'ikrWall'], [2, 'ikrWallKick', 'snap'], [7, { p: 'ikrTuck', rot: -130 }, 'o'], [14, { p: 'ikrTuck', rot: -320 }], [20, { p: 'ikrFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'ikrBrake', sq: 0.95 }], [5, { p: 'ikrBrake', hip: [-16, -60], sq: 1 }, 'o'], [10, 'ikrReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): gira a meia-lua na palma como quem afina um cristal; ajeita o manto
    // no ombro; inclina a máscara e se olha no espelho da palma
    'fid.ikrSpin': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [44, -22], glow: 1 }, 'o'], [16, { p: 'ready', hF: [40, -26], hd: -6, glow: 1 }, 'sine'], [24, { p: 'ready', hF: [46, -18], glow: 0.9 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    'fid.ikrCloak': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [-6, -30], hd: 8 }, 'o'], [18, { p: 'ready', hB: [-14, -26], hd: 10 }, 'sine'], [24, { p: 'ready', hB: [-4, -24], hd: 6 }, 'snap'], [38, 'ready', 'sine']],
      blend: 3,
    },
    'fid.ikrGaze': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [34, -30], hd: 14 }, 'o'], [24, { p: 'ready', hF: [32, -32], hd: 18, glow: 1 }, 'sine'], [34, { p: 'ready', hd: 10 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: escorrega como mercúrio e volta
    hitHigh: { k: [[0, { p: 'ikrHitHi', hd: -12 }], [3, 'ikrHitHi', 'o'], [9, { p: 'ikrHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'ikrHitMid', ln: 18 }], [3, 'ikrHitMid', 'o'], [9, { p: 'ikrHitMid', hd: 10 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'ikrHitLow'], [3, { p: 'ikrHitLow', hip: [-8, -56], ln: 30 }, 'o'], [9, 'ikrHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: um espelho se ergue no palco e ela sai dele de joelho, ergue-se, faz a reverência com a mão no peito e
    // estende a palma: a meia-lua acende
    intro: {
      k: [
        [0, 'ikrEmerge'], [26, { p: 'ikrEmerge', vis: 0.55 }, 'sine'], [50, { p: 'ikrRiseUp', vis: 1 }, 'o'], [74, 'ikrBow', 'o'], [96, { p: 'ikrBow', hd: 22 }, 'sine'],
        [112, { p: 'ikrOffer', gh: 0.3 }, 'o'], [130, { p: 'ikrOffer', hd: -10, gh: 0 }, 'sine'], [148, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: a meia-lua sobe acima da cabeça (o crescente das costas gira), as mãos se abrem e ela volta à reverência
    victory: {
      k: [[0, 'ready'], [14, { p: 'ikrVictA', sq: 0.97 }, 'o'], [22, { p: 'ikrVictA', sq: 1 }, 'snap'], [48, 'ikrVictB', 'sine'], [80, { p: 'ikrVictB', hd: -12 }, 'sine'],
        [104, 'ikrBow', 'o'], [140, { p: 'ikrBow', hd: 20 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, 'ikrSorrow', 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes da Ikra (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // preso na Pinça de Prata: os braços colados ao corpo, o corpo tremendo entre dois espelhos
  ikrPinched: {
    k: [[0, { p: 'hitFwd', ln: 6, hd: -10, hF: [12, 30], hB: [-8, 32] }], [3, { p: 'hitFwd', ln: -4, hd: 8, hF: [10, 28], hB: [-6, 30] }, 'snap'],
      [6, { p: 'hitFwd', ln: 6, hd: -10, hF: [12, 30], hB: [-8, 32] }, 'snap'], [9, { p: 'hitFwd', ln: -2, hd: 6, hF: [10, 28], hB: [-6, 30] }, 'snap'],
      [14, { p: 'hitFwd', ln: 4, hd: -4, hF: [12, 30], hB: [-8, 32] }, 'sine']],
    blend: 1, hold: 14,
  },
  // atravessado pela Travessia: gira meio corpo, sem chão firme
  ikrCrossed: { k: [[0, { p: 'hitFwd', ln: 26, hd: 18 }], [5, { p: 'hitFwd', ln: -18, hd: -14, turn: 0.5 }, 'o'], [12, { p: 'hitFwd', ln: 12, turn: 0 }, 'sine']], blend: 1, hold: 12 },
});

// parado: respira devagar e régia — a mão da frente sobe e desce com a meia-lua, a cabeça corrige o prumo devagar
IKR_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.0) * 0.8;
  out[PX.hd] -= Math.sin(t * 1.0 - 0.5) * 1.1 + Math.max(0, Math.sin(t * 0.33)) * 1.2;
  out[PX['hip.1']] += Math.sin(t * 2.0) * 0.7;
  out[PX['hF.1']] += Math.sin(t * 1.6 + 0.4) * 1.6;
  out[PX['hF.0']] += Math.cos(t * 0.8) * 0.8;
  out[PX['hB.1']] += Math.sin(t * 2.0 + 1.6) * 0.6;
};
// andando: desliza com os joelhos macios (o quadril 5 u mais baixo que a guarda deixa a perna alcançar o pé plantado
// sem esticar até o fim, e o pé não escorrega); a meia-lua da mão da frente balança de leve com a passada
IKR_DEF.look.gait = {
  walk: {
    fn(out, ph, dir) {
      const s = Math.sin(ph * TAU * 2), c = Math.cos(ph * TAU * 2);
      out[PX['hip.1']] += 5 - Math.abs(s) * 1.2;
      out[PX.ln] += 1.5 * dir + s * 0.8;
      out[PX.hd] -= s * 0.9;
      out[PX['hF.0']] += c * 2.4 * dir; out[PX['hF.1']] += s * 1.6;
      out[PX['hB.0']] -= c * 1.8 * dir; out[PX['hB.1']] -= s * 1.2;
    },
  },
};
