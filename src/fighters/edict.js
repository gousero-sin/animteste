// 38. Magistrada dos Éditos — MOTOR 4.0 (Kairos). Magistrada de um tribunal de província (yamen) da China imperial: chapéu
// preto de asas longas, chifre curto do xiezhi na frente, toga reta até o tornozelo, mangas enormes, cinto rígido de placas de
// jade e a vara de água e fogo dos meirinhos (metade preta, metade vermelha). Ela não tem poder: ela LEGISLA A LUTA. A mecânica
// dos Éditos (proibir uma categoria de ato para os dois lados, multar, lavrar Autos e cobrar na Sentença) fica em moves/edict.js.
// No rig a arma é `bo`: a vara presa à mão da frente (sa/sg/sb/sbw). `aux` é o que a mão de trás segura: 0 nada, 1 tala de
// comando, 2 bloco de espanto, 3 leque de talas. O desenho fica em draw-edict.js e draw-edict-rig.js; efeitos em fx/edict*.js;
// sons em audio/sfx-edict.js.
'use strict';

// toda pose declara a vara e a mão de trás (senão um ajuste de uma chave vaza para as seguintes)
function edtPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = Object.assign({ spear: 1, aux: 0, glow: 0 }, lib[k]);
  return out;
}

// o que a lei faz com quem apanha: de joelhos diante do tribunal, preso na canga, chifrado pela fera
Object.assign(GENERIC_ANIMS, {
  // de joelhos, a cabeça baixa, as mãos nas coxas
  edtKneel: {
    k: [[0, { hip: [-2, -50], ln: 16, hd: 24, hF: [26, 34], hB: [14, 38], fF: [30, 0], fB: [-34, 0] }],
      [12, { hip: [-2, -46], ln: 20, hd: 28, hF: [28, 38], hB: [16, 40], fF: [30, 0], fB: [-34, 0] }, 'sine'],
      [24, { hip: [-2, -50], ln: 16, hd: 24, hF: [26, 34], hB: [14, 38], fF: [30, 0], fB: [-34, 0] }, 'sine']],
    blend: 2,
  },
  // na canga: o pescoço e os pulsos presos na tábua, os braços abertos para os lados, curvado
  edtCangue: {
    k: [[0, { hip: [-4, -62], ln: 30, hd: 10, hF: [44, -30], hB: [-40, -30], fF: [32, 0], fB: [-36, 0] }],
      [10, { hip: [-4, -58], ln: 34, hd: 14, hF: [46, -26], hB: [-42, -26], fF: [32, 0], fB: [-36, 0] }, 'sine'],
      [20, { hip: [-4, -62], ln: 30, hd: 10, hF: [44, -30], hB: [-40, -30], fF: [32, 0], fB: [-36, 0] }, 'sine']],
    blend: 2,
  },
  // chifrado: o corpo dobra para trás, os braços jogados para cima
  edtGored: {
    k: [[0, { hip: [0, -90], ln: -34, hd: -26, hF: [10, -56], hB: [-34, -50], fF: [26, -20], fB: [-10, -30], rot: -20 }],
      [10, { hip: [0, -92], ln: -40, hd: -30, hF: [2, -60], hB: [-40, -46], fF: [30, -30], fB: [-6, -40], rot: -40 }, 'sine'],
      [20, { hip: [0, -90], ln: -34, hd: -26, hF: [10, -56], hB: [-34, -50], fF: [26, -20], fB: [-10, -30], rot: -20 }, 'sine']],
    blend: 2,
  },
});

CHAR_DEFS.edict = {
  id: 'edict',
  name: 'Magistrada dos Éditos',
  short: 'JUÍZA',
  glyph: '律',
  engine: 4,
  desc: 'Ela legisla a luta. ↓ + especial proíbe o que o oponente acabou de fazer; ← + especial proíbe o que ela mesma acabou de fazer. A lei vale para os dois: quem desobedece paga multa e soma um Auto. ↓ + pesado cobra os Autos na Sentença. Se ela quebrar a própria lei, paga mais caro e o édito cai.',
  stats: {
    hp: 1020, walkF: 250, walkB: 215, run: 600,
    dashV: 980, dashF: 15, dashInv: [2, 8], bdashV: 880, bdashF: 18, bdashInv: [1, 10],
    jumpV: 1280, jump2V: 1020, jumpX: 330, airAccel: 2300, airMax: 360, jumpPre: 4,
    gravity: 3350, fallMax: 1580, maxJumps: 2, weight: 1.0,
    airDashes: 1,
  },
  rig: { scale: 1, weapon: 'bo', spearLen: 178, staffMass: 0.7, lw: 15, tw: 18, hr: 22 },
  look: {
    accent: '#c9a24a', ghost: '#efe9da', tint: '#c2352b', glowRGB: '233,205,140',
    pumpArms: false,
    smear: 1.0, smearRGB: '194,53,43',
    // a toga: a aba curta das costas, a saia reta até o tornozelo e as duas mangas enormes
    cloth: [
      { type: 'cape', cols: 4, rows: 5, w: 44, len: 62, color: '#17161a', edge: '#060507', line: 'rgba(239,233,218,0.22)', sheen: 'rgba(239,233,218,0.16)', tatter: 0, wind: 90, lift: 0.08, flare: 0.18, grav: 2300, back: 6, seed: 38 },
      { type: 'waist', cols: 5, rows: 7, w: 50, len: 82, color: '#17161a', edge: '#c9a24a', line: 'rgba(239,233,218,0.2)', sheen: 'rgba(239,233,218,0.14)', tatter: 0, wind: 90, lift: 0.1, flare: 0.35, grav: 2300, layer: 'front', seed: 11 },
      { type: 'strip', bone: ['eB', 'hB'], at: 0.55, cols: 3, rows: 5, w: 26, len: 50, color: '#17161a', edge: '#efe9da', line: 'rgba(239,233,218,0.25)', tatter: 0, wind: 100, lift: 0.1, flare: 0.3, grav: 2000, layer: 'back', seed: 5 },
      { type: 'strip', bone: ['eF', 'hF'], at: 0.55, cols: 3, rows: 5, w: 26, len: 50, color: '#17161a', edge: '#efe9da', line: 'rgba(239,233,218,0.25)', tatter: 0, wind: 100, lift: 0.1, flare: 0.3, grav: 2000, layer: 'front', seed: 17 },
    ],
    // a vara desenhada pelo motor é a metade preta; a metade vermelha, as ponteiras e as fitas vêm em draw-edict.js
    bo: { color: '#1d1b20', node: '#0a090b', ring: '#c9a24a' },
    ink: '#17161a', paper: '#efe9da', gold: '#c9a24a', cinnabar: '#c2352b', jade: '#2f6b5a',
    skin: { base: '#e4c3a0', shade: '#b8916c', line: '#2a1a10' },
  },
  poses: edtPoses({
    // de pé, ereta, queixo alto: a vara em pé ao lado, a outra mão atrás das costas com uma tala
    ready: { hip: [-4, -80], ln: -3, hd: -6, hF: [30, 12], hB: [-14, 22], fF: [30, 0], fB: [-32, 0], sa: -86, sg: 108, sb: -1, aux: 1 },
    // guarda: a vara de pé diante do corpo, as duas mãos nela
    guard: { hip: [-8, -76], ln: -2, hd: 2, hF: [30, -8], fF: [38, 0], fB: [-40, 0], sa: -96, sg: 110, sb: 36, sbw: 1 },
    // correndo: a vara arrastada para trás na mão da frente, a manga voando
    run: { hip: [8, -80], ln: 20, hd: -6, hF: [24, 28], hB: [34, 4], fF: [18, 0], fB: [-18, 0], sa: 164, sg: 60, sb: -1 },
    // ---- locomoção ----
    edtCrouch: { hip: [-4, -56], ln: 18, hd: 2, hF: [34, 24], hB: [-20, 24], fF: [36, 0], fB: [-34, 0], sa: -72, sg: 110, sb: -1, aux: 1 },
    edtRise: { hip: [0, -94], ln: 2, hd: -8, hF: [28, -30], hB: [-30, -20], fF: [22, -30], fB: [-10, -14], sa: -80, sg: 110, sb: -1, aux: 1 },
    edtTuck: { hip: [0, -88], ln: 24, hd: 10, hF: [30, 14], fF: [24, -46], fB: [4, -40], sa: 0, sg: 95, sb: 50, sbw: 1 },
    edtFall: { hip: [0, -92], ln: 2, hd: 4, hF: [32, -6], hB: [-34, -10], fF: [20, -10], fB: [-16, -2], sa: -64, sg: 110, sb: -1, aux: 1 },
    edtLand: { hip: [-6, -54], ln: 22, hd: 6, hF: [38, 28], hB: [-20, 30], fF: [40, 0], fB: [-44, 0], sa: -76, sg: 110, sb: -1, aux: 1 },
    edtDash: { hip: [12, -68], ln: 28, hd: -8, hF: [30, 26], hB: [-36, 18], fF: [46, -6], fB: [-52, -8], sa: 172, sg: 60, sb: -1 },
    edtHop: { hip: [-10, -86], ln: -16, hd: 6, hF: [30, -4], hB: [-30, 0], fF: [26, -16], fB: [-22, -24], sa: -80, sg: 110, sb: -1, aux: 1 },
    edtAirDash: { hip: [0, -88], ln: 30, hd: -12, hF: [44, -4], fF: [22, -34], fB: [-46, -20], sa: -6, sg: 140, sb: 70, sbw: 1 },
    edtWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 4], hB: [-30, -24], fF: [12, -34], fB: [-34, -8], sa: -100, sg: 120, sb: -1 },
    edtWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [36, 16], fF: [18, -44], fB: [-44, -10], sa: 10, sg: 120, sb: 50, sbw: 1 },
    // ---- cenas ----
    // reverência curta, a vara de pé: o tribunal está aberto
    edtBow: { hip: [-2, -78], ln: 20, hd: 18, hF: [28, 6], hB: [18, -8], fF: [24, 0], fB: [-26, 0], sa: -90, sg: 104, sb: -1, aux: 2 },
    // o bloco erguido acima da cabeça, a vara cravada
    edtGavelUp: { hip: [-4, -84], ln: -8, hd: -16, hF: [28, 10], hB: [6, -66], fF: [30, 0], fB: [-32, 0], sa: -88, sg: 112, sb: -1, aux: 2 },
    edtGavelDown: { hip: [0, -74], ln: 14, hd: 6, hF: [30, 14], hB: [50, 6], fF: [32, 0], fB: [-34, 0], sa: -88, sg: 112, sb: -1, aux: 2, glow: 1 },
    // de pé, de perfil, o leque de talas aberto diante do peito
    edtFan: { hip: [-4, -80], ln: -6, hd: -10, hF: [30, 12], hB: [30, -22], fF: [30, 0], fB: [-32, 0], sa: -86, sg: 108, sb: -1, aux: 3 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'edtCrouch', 'o']], blend: 2 },
    // pulo: a vara gira meia volta na mão e as asas do chapéu chicoteiam
    jump: { k: [[0, 'edtCrouch'], [4, { p: 'edtRise', sa: -150 }, 'o'], [14, { p: 'edtRise', sa: -230 }], [22, { p: 'edtFall', sa: -424 }, 'sine']], blend: 1 },
    jumpB: { k: [[0, 'edtCrouch'], [4, { p: 'edtRise', ln: -14 }, 'o'], [22, { p: 'edtFall', ln: -6 }, 'sine']], blend: 1 },
    fall: { k: [[0, 'edtFall'], [16, { p: 'edtFall', hd: 6, fB: [-18, -4] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'edtTuck', gh: 0.4 }], [4, { p: 'edtTuck', rot: 130 }, 'i2'], [12, { p: 'edtTuck', rot: 330 }, 'o2'], [20, { p: 'edtFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'edtTuck', gh: 0.4 }], [4, { p: 'edtTuck', rot: -130 }, 'i2'], [12, { p: 'edtTuck', rot: -330 }, 'o2'], [20, { p: 'edtFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'edtLand', sq: 0.9 }], [4, { p: 'edtLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'edtDash', gh: 0.9 }, 'o'], [11, { p: 'edtDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'edtHop', gh: 0.7 }, 'o'], [12, { p: 'edtHop', gh: 0.3 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'edtAirDash', gh: 1 }], [3, { p: 'edtAirDash', gh: 0.9 }, 'o'], [11, { p: 'edtAirDash', gh: 0.5 }], [16, { p: 'edtFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'edtHop', gh: 0.9 }], [3, { p: 'edtHop', ln: -30, gh: 0.9 }, 'o'], [11, { gh: 0.5 }], [16, { p: 'edtFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'edtWall', sq: 0.94 }], [4, { p: 'edtWall', sq: 1 }, 'o'], [30, { p: 'edtWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'edtWall'], [2, 'edtWallKick', 'snap'], [7, { p: 'edtTuck', rot: -130 }, 'o'], [14, { p: 'edtTuck', rot: -320 }], [20, { p: 'edtFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'skid', spear: 1, hF: [36, 20], sa: -70, sg: 110, sb: -1 }], [7, {}], [12, 'ready', 'sine']], blend: 3 },
    // entrada: entra de costas, gira, crava a vara, ergue o bloco e bate: o tribunal está aberto
    intro: {
      k: [
        [0, { p: 'edtBow', turn: 1, hd: 26 }], [30, { p: 'edtBow', turn: 1 }, 'sine'], [46, { p: 'ready', turn: 0 }, 'io'],
        [70, 'edtGavelUp', 'o'], [90, 'edtGavelUp', 'sine'], [96, 'edtGavelDown', 'snap'], [112, 'edtGavelDown'], [132, 'edtFan', 'sine'], [160, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: abre o leque de talas, bate o bloco e se curva de leve
    victory: {
      k: [[0, 'ready'], [18, 'edtGavelUp', 'o'], [30, 'edtGavelUp'], [34, 'edtGavelDown', 'snap'], [60, 'edtGavelDown'], [86, 'edtFan', 'sine'], [120, 'edtBow', 'sine'], [150, 'edtFan', 'sine']],
      blend: 4,
    },
  },
};

// respiração contida: o quadril quase não se mexe, a vara balança um fio, o queixo continua alto
CHAR_DEFS.edict.look.idleFn = (out, t) => {
  const b = Math.sin(t * 1.3);
  out[PX['hip.1']] += b * 1.1;
  out[PX.sa] += Math.sin(t * 0.9) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 0.9 + 0.5) * 1.2;
  out[PX.hd] += Math.sin(t * 0.55) * 1.2;
};
