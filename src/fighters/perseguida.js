// Perseguida, a Feiticeira do Perfume (id perseguida, prefixo psg) · Travessia · motor 5.0 (MoveGo).
// Feiticeira dos Telhados da Cidade Proibida que vende perfumes que lembram de quem os usou. Vestido ameixa (#582044)
// justo no busto, solto da cintura para baixo, com a barra recortada em pétalas e a fenda do lado; véu de seda rosa
// (#A94C76) preso aos dois pulsos, que passa por trás da nuca; joias de âmbar (#FFB74A) nos pulsos, nas orelhas e no
// fecho da faixa; pingentes de três contas na cintura; o perfume verde-claro (#9FF2C8) em curvas finas que se desfazem.
// Ficha: docs/travessia/ficha-perseguida.md. Mecânica (Três Notas e o Convite) em moves/perseguida.js e
// moves/perseguida-extra.js; desenho em draw-perseguida*.js; efeitos em fx/perseguida*.js; sons em audio/sfx-perseguida.js.
// O cadastro em CHAR_DEFS acontece na última linha de moves/perseguida-extra.js.
'use strict';

// limites de membro: pernas (coxa + canela) e braços (alcance do ombro)
const PSG_LEG_MAX = 86, PSG_ARM_MAX = 62;
function psgFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PSG_LEG_MAX * PSG_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PSG_LEG_MAX) q[f] = [q.hip[0] + dx / d * PSG_LEG_MAX, q.hip[1] + dy / d * PSG_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PSG_ARM_MAX) q[h] = [q[h][0] / d * PSG_ARM_MAX, q[h][1] / d * PSG_ARM_MAX];
  }
  return q;
}
// toda pose declara o brilho do perfume (glow), o giro (rot), o giro no eixo (turn) e o véu estendido (aux, 0 solto, 1 esticado em linha):
// nenhum canal vaza de uma pose para a seguinte
function psgPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = psgFit(Object.assign({ glow: 0, rot: 0, aux: 0, turn: 0 }, lib[k]));
  return out;
}

const PSG_DEF = {
  id: 'perseguida',
  name: 'Perseguida, a Feiticeira do Perfume',
  short: 'PERSEGUIDA',
  glyph: '香',
  engine: 5,
  desc: 'Feiticeira dos telhados: o beijo e o fim dos combos põem pétalas no ombro do rival. Com três, o Convite vira um pulso de 360 u que traz quem está no chão para perto dela.',
  stats: {
    hp: 930, walkF: 245, walkB: 215, run: 565,
    dashV: 960, dashF: 15, dashInv: [2, 8], bdashV: 880, bdashF: 16, bdashInv: [1, 9],
    jumpV: 1310, jump2V: 1080, jumpX: 320, airAccel: 2100, airMax: 340, jumpPre: 4,
    gravity: 3400, fallMax: 1600, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 800, airDashF: 14, wallJumpX: 580,
  },
  rig: { scale: 1, lw: 8, tw: 14, hr: 19 },
  look: {
    accent: '#a94c76', ghost: '#f6c9dc', tint: '#582044', glowRGB: '159,242,200',
    smear: 0.7, smearRGB: '169,76,118',
    psg: {
      plum: '#582044', plumDeep: '#3a1230', plumHi: '#7d3463', silk: '#a94c76', silkHi: '#d77fa5', silkDeep: '#6e2a4c',
      amber: '#ffb74a', amberDeep: '#b8741c', amberHi: '#ffe1a0', scent: '#9ff2c8', scentDeep: '#4fae88',
      skin: '#e9c4a4', skinDeep: '#c4957a', hair: '#1c1220', hairHi: '#3f2a44', ink: '#1b0f19', lip: '#9b2d4e', gold: '#d9a441',
    },
    // o vestido, o véu e as contas são aparelhos próprios (draw-perseguida-rig.js), medidos para não esticar
    cloth: [],
  },
  poses: psgPoses({
    // guarda de dançarina: de lado, a mão da frente na altura do queixo com a palma aberta, a de trás baixa segurando o véu
    ready: { hip: [-4, -82], ln: 4, hd: -4, hF: [30, -18], hB: [-4, 24], fF: [32, 0], fB: [-34, 0] },
    guard: { hip: [-8, -78], ln: -2, hd: 4, hF: [24, -34], hB: [20, -18], fF: [34, 0], fB: [-38, 0] },
    run: { hip: [10, -80], ln: 24, hd: -10, hF: [-22, 18], hB: [-38, 6], fF: [30, 0], fB: [-34, -12] },
    psgReady: { hip: [-4, -82], ln: 6, hd: -6, hF: [32, -16], hB: [-6, 24], fF: [34, 0], fB: [-34, 0] },
    psgAlert: { hip: [-8, -76], ln: 10, hd: -6, hF: [34, -26], hB: [10, 8], fF: [38, 0], fB: [-40, 0], glow: 0.3 },
    // ---- locomoção ----
    psgCrouch: { hip: [-2, -58], ln: 16, hd: -6, hF: [32, 10], hB: [-12, 26], fF: [34, 0], fB: [-34, 0] },
    psgRise: { hip: [0, -94], ln: -4, hd: -10, hF: [20, -44], hB: [-30, -10], fF: [14, -30], fB: [-16, -6], aux: 0.2 },
    psgApex: { hip: [0, -92], ln: 6, hd: 0, hF: [32, -20], hB: [-30, -16], fF: [22, -40], fB: [-12, -22], aux: 0.15 },
    psgFall: { hip: [0, -92], ln: 2, hd: 4, hF: [36, -34], hB: [-36, -24], fF: [18, -14], fB: [-18, -4] },
    psgLand: { hip: [2, -60], ln: 18, hd: -4, hF: [38, 4], hB: [-30, 14], fF: [36, 0], fB: [-36, 0] },
    psgBrake: { hip: [-14, -68], ln: -12, hd: 8, hF: [40, -12], hB: [-32, -18], fF: [48, 0], fB: [-22, 0] },
    psgDash: { hip: [14, -72], ln: 30, hd: -14, hF: [-18, 16], hB: [-40, 2], fF: [42, 0], fB: [-52, -10] },
    psgHop: { hip: [-14, -86], ln: -14, hd: 6, hF: [34, -24], hB: [-28, -6], fF: [20, -22], fB: [-26, -26] },
    psgAirDash: { hip: [0, -90], ln: 32, hd: -16, hF: [-10, 6], hB: [-40, -4], fF: [-6, -34], fB: [-36, -22], aux: 0.3 },
    psgWall: { hip: [-14, -78], ln: -6, hd: 8, hF: [30, -6], hB: [-30, -28], fF: [12, -34], fB: [-34, -8] },
    psgWallKick: { hip: [8, -88], ln: 30, hd: -12, hF: [-20, 10], hB: [-38, 0], fF: [16, -44], fB: [-44, -10] },
    // ---- apanhando: o véu sacode, o corpo leve vai para trás ----
    psgHitHi: { hip: [-12, -82], ln: -22, hd: -28, hF: [26, 10], hB: [-40, -6], fF: [30, 0], fB: [-38, 0] },
    psgHitMid: { hip: [-14, -70], ln: 30, hd: 18, hF: [12, 32], hB: [-12, 30], fF: [30, 0], fB: [-40, 0] },
    psgHitLow: { hip: [-8, -62], ln: 22, hd: -8, hF: [34, 14], hB: [-32, 6], fF: [16, -12], fB: [-40, 0] },
    // ---- cenas ----
    // agachada no beiral, o véu em volta do corpo como uma flor fechada
    psgBud: { hip: [0, -50], ln: 26, hd: 18, hF: [8, 30], hB: [2, 34], fF: [16, 0], fB: [-18, 0] },
    // abre: ergue os braços e o véu sobe em arco
    psgBloom: { hip: [0, -92], ln: -8, hd: -14, hF: [22, -58], hB: [-24, -54], fF: [14, 0], fB: [-14, 0], glow: 1, aux: 0.6 },
    // a reverência: uma perna atrás, a mão da frente no peito, a cabeça baixa
    psgCurtsy: { hip: [-6, -66], ln: 14, hd: 20, hF: [8, 10], hB: [-34, 18], fF: [20, 0], fB: [-44, -2] },
    // o beijo soprado: a mão nos lábios e depois aberta
    psgKissLips: { hip: [-2, -84], ln: 2, hd: -6, hF: [18, -46], hB: [-24, 20], fF: [28, 0], fB: [-30, 0] },
    psgKissOut: { hip: [4, -84], ln: 10, hd: -10, hF: [56, -30], hB: [-28, 16], fF: [32, 0], fB: [-30, 0], glow: 0.8 },
    // o frasco: as duas mãos fecham o frasquinho na frente do peito
    psgVial: { hip: [0, -86], ln: 0, hd: 8, hF: [20, -6], hB: [16, -2], fF: [22, 0], fB: [-22, 0], glow: 0.5 },
    psgSpinA: { hip: [0, -88], ln: -4, hd: -6, hF: [52, -20], hB: [-52, -22], fF: [12, 0], fB: [-12, -6], aux: 0.5 },
    psgSigh: { hip: [-6, -78], ln: 12, hd: 26, hF: [20, 18], hB: [-10, 24], fF: [22, 0], fB: [-24, 0] },
    // o segundo pulo: pirueta no ar, os braços abrem o véu em roda e as pernas se recolhem sob o vestido
    psgPirouetteW: { hip: [0, -96], ln: -6, hd: -8, hF: [14, -52], hB: [-12, -50], fF: [10, -48], fB: [-8, -30], aux: 0.4 },
    psgPirouette: { hip: [0, -98], ln: 4, hd: -4, hF: [58, -34], hB: [-58, -36], fF: [16, -56], fB: [-10, -40], glow: 0.4, aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'psgCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'psgCrouch'], [4, 'psgRise', 'o'], [16, 'psgApex', 'sine'], [26, 'psgFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'psgCrouch'], [4, { p: 'psgRise', ln: -16 }, 'o'], [22, 'psgFall', 'sine']], blend: 1 },
    jump2: { k: [[0, 'psgApex'], [3, { p: 'psgPirouetteW', turn: 0.5 }, 'o'], [8, { p: 'psgPirouette', turn: 1.2 }, 'sine'], [13, { p: 'psgPirouette', turn: 2 }, 'sine'], [14, { p: 'psgPirouette', turn: 0 }, 'h'], [24, 'psgFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, 'psgApex'], [3, { p: 'psgPirouetteW', ln: -14, turn: -0.5 }, 'o'], [8, { p: 'psgPirouette', ln: -10, turn: -1.2 }, 'sine'], [13, { p: 'psgPirouette', turn: -2 }, 'sine'], [14, { p: 'psgPirouette', turn: 0 }, 'h'], [24, 'psgFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'psgFall'], [14, { p: 'psgFall', hd: 6, fB: [-16, 0] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'psgLand', sq: 0.9 }], [4, { p: 'psgLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'psgDash', gh: 0.8 }, 'o'], [10, { p: 'psgDash', gh: 0.5 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'psgHop', gh: 0.5 }, 'o'], [12, { p: 'psgHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'psgAirDash', gh: 1 }], [3, { p: 'psgAirDash', gh: 1 }, 'o'], [11, { p: 'psgAirDash', gh: 0.5 }], [15, { p: 'psgFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'psgHop', gh: 0.8 }], [3, { p: 'psgHop', ln: -26, gh: 0.8 }, 'o'], [11, { p: 'psgHop', gh: 0.4 }], [15, { p: 'psgFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'psgWall', sq: 0.95 }], [4, { p: 'psgWall', sq: 1 }, 'o'], [30, { p: 'psgWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'psgWall'], [2, 'psgWallKick', 'snap'], [8, { p: 'psgFall', ln: 14 }, 'o'], [18, 'psgFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'psgBrake', sq: 0.95 }], [5, { p: 'psgBrake', hip: [-16, -64], sq: 1 }, 'o'], [10, 'psgReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): ajeita o véu no pulso; cheira o perfume do pulso; conta as contas
    'fid.psgVeil': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [20, -6], hF: [26, -10] }, 'o'], [14, { p: 'ready', hB: [26, -8], hF: [22, -12], hd: 6 }, 'sine'], [20, { p: 'ready', hB: [12, 4], hd: 2 }, 'sine'], [34, 'ready', 'sine']],
      blend: 3,
    },
    'fid.psgScent': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [14, -40], hd: -12, glow: 0.4 }, 'o'], [22, { p: 'ready', hF: [12, -42], hd: -16, ln: 2, glow: 0.7 }, 'sine'], [30, { p: 'ready', hF: [20, -34], hd: -8 }, 'sine'], [42, 'ready', 'sine']],
      blend: 3,
    },
    'fid.psgBeads': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [6, 30], hd: 14 }, 'o'], [16, { p: 'ready', hB: [10, 32], hd: 16 }, 'sine'], [22, { p: 'ready', hB: [4, 30], hd: 14 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: leve, ela vai inteira com o golpe e o véu sacode
    hitHigh: { k: [[0, { p: 'psgHitHi', hd: -14 }], [3, 'psgHitHi', 'o'], [9, { p: 'psgHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'psgHitMid', ln: 18 }], [3, 'psgHitMid', 'o'], [9, { p: 'psgHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'psgHitLow'], [3, { p: 'psgHitLow', hip: [-10, -56], ln: 28 }, 'o'], [9, 'psgHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: fechada como um botão no beiral, abre o véu em flor, gira uma vez e faz a reverência
    intro: {
      k: [
        [0, { p: 'psgBud', glow: 0 }], [30, { p: 'psgBud', glow: 0.3 }, 'sine'], [52, { p: 'psgBloom', sq: 1.04 }, 'o'], [70, { p: 'psgBloom', glow: 0.6 }, 'sine'],
        [86, { p: 'psgSpinA', turn: 1 }, 'sine'], [100, { p: 'psgSpinA', turn: 2 }, 'sine'], [101, { p: 'psgSpinA', turn: 0 }, 'h'],
        [118, { p: 'psgCurtsy', glow: 0.2 }, 'o'], [132, { p: 'psgCurtsy', hd: 24 }, 'sine'], [150, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: sopra um beijo, gira e fecha o perfume no frasco
    victory: {
      k: [[0, 'ready'], [12, 'psgKissLips', 'o'], [22, { p: 'psgKissOut', gh: 0.3 }, 'snap'], [40, { p: 'psgSpinA', turn: 1, gh: 0 }, 'sine'], [56, { p: 'psgSpinA', turn: 2 }, 'sine'],
        [57, { p: 'psgSpinA', turn: 0 }, 'h'], [72, { p: 'psgVial', glow: 0.8 }, 'o'], [100, { p: 'psgVial', glow: 0.3 }, 'sine'], [130, 'psgCurtsy', 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'psgSigh', glow: 0 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes da Perseguida (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // puxado pelo Convite: o corpo vem pelo peito, os braços e a cabeça atrasam (o fio de perfume)
  psgPulled: { k: [[0, { p: 'hitFwd', ln: 26, hd: 18 }], [4, { p: 'hitFwd', ln: 34, hd: 24, hF: [-24, -6], hB: [-38, 0] }, 'o'], [14, { p: 'hitFwd', ln: 22, hd: 10 }, 'sine']], blend: 1, hold: 14 },
  // encantado no jardim do supremo: flutua com o corpo mole
  psgCharmed: {
    k: [[0, { p: 'flyBack', rot: 0, ln: 6, hd: 20, hF: [16, 30], hB: [-12, 36], fF: [14, -8], fB: [-10, -2] }], [12, { p: 'flyBack', rot: 0, ln: 0, hd: 26, hF: [20, 26], hB: [-8, 34], fF: [18, -12], fB: [-6, -4] }, 'sine'],
      [24, { p: 'flyBack', rot: 0, ln: 6, hd: 20, hF: [16, 30], hB: [-12, 36], fF: [14, -8], fB: [-10, -2] }, 'sine']],
    loop: true, len: 24, blend: 2,
  },
});

// parado: respira devagar, o pulso da frente desenha um oito pequeno e a cabeça acompanha
PSG_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.3) * 1.1;
  out[PX.hd] -= Math.sin(t * 1.3 - 0.5) * 1.4;
  out[PX['hip.1']] += Math.sin(t * 2.6) * 0.9;
  out[PX['hF.0']] += Math.sin(t * 1.7) * 2.2;
  out[PX['hF.1']] += Math.sin(t * 3.4) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 2.6 + 1.2) * 1;
};
