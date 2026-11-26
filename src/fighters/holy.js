// The Cosmos Upgrade — BlackHoly, o Santo do Vazio: definição do lutador (CHAR_DEFS.holy, engine: 4.5).
// Um buraco negro em forma de gente, venerado como santo. Alto, magro e curvado para dentro: a cabeça é um disco preto
// sem rosto com o anel de fótons e uma auréola de brasa inclinada; o corpo é preto, contornado por um fio de luz; o
// núcleo no peito afunda. Mãos longas, dedos abertos. O manto (ombros e nuca) e a estola caem para dentro do peito.
// Luta sem arma: tudo começa no peito e volta para ele. A mecânica (HORIZONTE E MASSA) fica em moves/holy.js.
// No rig a arma é `sigil`: `pl` e `pa` colocam a junta `sigil` (o polo do jato, o ponto onde a maré estica) em
// relação à mão da frente. `aux` é a forma da mão da frente e `nk` a da de trás: 0 dedos abertos pendentes,
// 1 punho, 2 bênção (dois dedos), 3 garra de maré, 4 palma com o disco aceso.
// Desenho em draw-holy*.js; efeitos em fx/holy*.js; sons em audio/sfx-holy.js; perfil 4.5 em draw-holy-motion.js.
'use strict';

// limites de membro: o corpo em cadeia gira membro esticado demais em pausas longas
const BH_LEG_MAX = 88, BH_ARM_MAX = 63;
function bhFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, BH_LEG_MAX * BH_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > BH_LEG_MAX) q[f] = [q.hip[0] + dx / d * BH_LEG_MAX, q.hip[1] + dy / d * BH_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > BH_ARM_MAX) q[h] = [q[h][0] / d * BH_ARM_MAX, q[h][1] / d * BH_ARM_MAX];
  }
  return q;
}
// toda pose declara as duas mãos e o polo (senão o ajuste de uma chave vaza para as seguintes)
function bhPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = bhFit(Object.assign({ pl: 0, pa: 0, aux: 0, nk: 0 }, lib[k]));
  return out;
}

// o que a maré dele faz com quem apanha: esticar em direção a ele e girar em espiral até o anel
Object.assign(GENERIC_ANIMS, {
  // espaguetificado: o corpo estica na horizontal, os braços e a cabeça puxados para a frente (para ele)
  bhSpag: {
    k: [[0, { hip: [6, -78], ln: 40, hd: -20, hF: [60, -8], hB: [56, 2], fF: [-30, 0], fB: [-58, -6] }],
      [8, { hip: [10, -74], ln: 52, hd: -28, hF: [63, -2], hB: [60, 6], fF: [-34, 0], fB: [-66, -10] }, 'sine'],
      [16, { hip: [8, -76], ln: 46, hd: -24, hF: [62, -6], hB: [58, 4], fF: [-32, 0], fB: [-62, -8] }, 'sine']],
    blend: 2,
  },
  // em espiral: deitado no ar, girando devagar, os membros esticados para fora
  bhSpiral: {
    k: [[0, { hip: [0, -84], ln: 70, hd: -10, hF: [62, 6], hB: [50, 26], fF: [-40, -52], fB: [-60, -30], rot: 0 }],
      [12, { hip: [0, -84], ln: 74, hd: -14, hF: [63, 0], hB: [54, 20], fF: [-44, -56], fB: [-64, -26], rot: 120 }, 'l'],
      [24, { hip: [0, -84], ln: 70, hd: -10, hF: [62, 6], hB: [50, 26], fF: [-40, -52], fB: [-60, -30], rot: 240 }, 'l'],
      [36, { hip: [0, -84], ln: 74, hd: -14, hF: [63, 0], hB: [54, 20], fF: [-44, -56], fB: [-64, -26], rot: 360 }, 'l']],
    blend: 2,
  },
});

CHAR_DEFS.holy = {
  id: 'holy',
  name: 'BlackHoly',
  short: 'HOLY',
  glyph: '黑',
  engine: 4.5,
  desc: 'O Santo do Vazio. No Horizonte em volta dele, quem tenta se afastar perde velocidade. Acertar dá Massa, que alarga o Horizonte; apanhar a evapora.',
  stats: {
    hp: 1100, walkF: 215, walkB: 180, run: 520,
    dashV: 880, dashF: 16, dashInv: [2, 9], bdashV: 780, bdashF: 18, bdashInv: [1, 10],
    jumpV: 1220, jump2V: 960, jumpX: 290, airAccel: 2100, airMax: 320, jumpPre: 5,
    gravity: 3500, fallMax: 1500, maxJumps: 2, weight: 1.15,
    airDashes: 1, airDashV: 840, airDashF: 18, wallJumpX: 600,
  },
  rig: { scale: 1.08, lw: 12, tw: 14, hr: 23, weapon: 'sigil' },
  look: {
    accent: '#ff8a2a', ghost: '#ffd27a', tint: '#6c4bd8', glowRGB: '255,170,90',
    smear: 0.85, smearRGB: '108,75,216',
    // o manto: a aba da nuca (pesada, comprida) e as duas abas dos ombros, na frente; as pontas caem para o peito
    cloth: [
      { type: 'strip', bone: ['neck', 'hip'], at: 0.04, cols: 4, rows: 7, w: 30, len: 104, color: '#0d0b12', edge: '#ffe9c4', line: 'rgba(108,75,216,0.35)', sheen: 'rgba(255,233,196,0.14)', tatter: 0.18, wind: 70, lift: 0.06, flare: 0.16, grav: 2600, back: 8, seed: 31 },
      { type: 'strip', bone: ['sh', 'eF'], at: 0.12, cols: 3, rows: 6, w: 20, len: 70, color: '#100d16', edge: '#ffd27a', line: 'rgba(108,75,216,0.3)', sheen: 'rgba(255,233,196,0.12)', tatter: 0.12, wind: 60, lift: 0.05, flare: 0.14, grav: 2700, layer: 'front', seed: 7 },
      { type: 'strip', bone: ['sh', 'eB'], at: 0.12, cols: 3, rows: 6, w: 20, len: 66, color: '#0b0910', edge: '#ffd27a', line: 'rgba(108,75,216,0.3)', tatter: 0.12, wind: 60, lift: 0.05, flare: 0.14, grav: 2700, seed: 13 },
    ],
    void: { core: '#07060a', body: '#0d0b12', rim: '#ffe9c4', ember: '#ff8a2a', gold: '#ffd27a', violet: '#6c4bd8', deep: '#2a1a5c' },
  },
  poses: bhPoses({
    // guarda: curvado para dentro, a cabeça baixa, as mãos longas pendendo na frente do peito, pés juntos
    ready: { hip: [-4, -80], ln: 16, hd: 14, hF: [26, 30], hB: [12, 36], fF: [30, 0], fB: [-28, 0], aux: 0, nk: 0 },
    bhReady: { hip: [-4, -80], ln: 16, hd: 14, hF: [26, 30], hB: [12, 36], fF: [30, 0], fB: [-28, 0], aux: 0, nk: 0 },
    guard: { hip: [-8, -78], ln: 10, hd: 12, hF: [34, -20], hB: [26, -4], fF: [32, 0], fB: [-32, 0], aux: 4, nk: 0 },
    run: { hip: [10, -78], ln: 30, hd: 6, hF: [10, 34], hB: [-6, 38], fF: [20, 0], fB: [-20, 0], aux: 0, nk: 0 },
    // ---- locomoção e perfil 4.5 ----
    bhCrouch: { hip: [-4, -60], ln: 30, hd: 18, hF: [22, 40], hB: [6, 42], fF: [30, 0], fB: [-28, 0], aux: 0, nk: 0 },
    bhRise: { hip: [0, -96], ln: -4, hd: 4, hF: [16, 42], hB: [2, 44], fF: [10, -24], fB: [-8, -10], aux: 0, nk: 0 },
    // ápice (só no 4.5): fechado sobre o núcleo, parado no ar, joelhos recolhidos e os braços abertos para os lados
    bhApex: { hip: [0, -92], ln: 38, hd: 26, hF: [50, 2], hB: [-40, 6], fF: [22, -48], fB: [-6, -40], aux: 0, nk: 0 },
    bhFall: { hip: [0, -90], ln: 10, hd: 8, hF: [44, -26], hB: [-36, -22], fF: [16, -10], fB: [-14, -2], aux: 0, nk: 0 },
    // queda (só no 4.5): o núcleo afunda primeiro; o corpo se endireita e os braços ficam arrastados para cima
    bhPlunge: { hip: [0, -94], ln: -6, hd: -10, hF: [18, -58], hB: [-20, -56], fF: [6, -4], fB: [-8, 0], aux: 0, nk: 0 },
    bhTuck: { hip: [0, -88], ln: 40, hd: 20, hF: [20, 16], hB: [14, 20], fF: [22, -44], fB: [4, -38], aux: 1, nk: 1 },
    bhLand: { hip: [-4, -52], ln: 38, hd: 20, hF: [30, 40], hB: [10, 44], fF: [34, 0], fB: [-36, 0], aux: 0, nk: 0 },
    // freada: o pé de trás finca, o corpo cai para a frente sobre o núcleo
    bhBrake: { hip: [-10, -72], ln: 30, hd: 16, hF: [38, 22], hB: [-20, 30], fF: [36, 0], fB: [-44, 0], aux: 0, nk: 0 },
    // alerta: o núcleo recua, a mão da frente sobe aberta diante do peito
    bhAlert: { hip: [-10, -78], ln: 6, hd: 10, hF: [36, -14], hB: [18, 10], fF: [32, 0], fB: [-34, 0], aux: 4, nk: 0 },
    // o dash é um arrasto: o corpo vai na frente, os pés deslizam atrás
    bhDash: { hip: [16, -70], ln: 38, hd: 8, hF: [30, 30], hB: [4, 36], fF: [42, 0], fB: [-40, -2], aux: 0, nk: 0 },
    bhHop: { hip: [-14, -88], ln: 4, hd: 16, hF: [34, 10], hB: [8, 22], fF: [16, -16], fB: [-22, -24], aux: 0, nk: 0 },
    bhAirDash: { hip: [0, -88], ln: 44, hd: 4, hF: [40, 8], hB: [-36, 10], fF: [16, -30], fB: [-40, -20], aux: 0, nk: 0 },
    bhWall: { hip: [-14, -76], ln: 6, hd: 14, hF: [30, 10], hB: [-30, -20], fF: [12, -34], fB: [-34, -8] },
    bhWallKick: { hip: [8, -86], ln: 36, hd: -2, hF: [-20, 16], hB: [-36, 6], fF: [16, -44], fB: [-44, -10] },
    // ---- cenas ----
    // entrada: desce do alto encolhido como uma semente escura e se abre
    bhSeed: { hip: [0, -84], ln: 60, hd: 30, hF: [10, 30], hB: [4, 34], fF: [16, -44], fB: [-4, -40], aux: 1, nk: 1 },
    bhUnfold: { hip: [0, -98], ln: -10, hd: -14, hF: [50, -30], hB: [-44, -28], fF: [20, 0], fB: [-20, 0], aux: 0, nk: 0 },
    bhBow: { hip: [-2, -78], ln: 36, hd: 26, hF: [22, 10], hB: [16, 14], fF: [24, 0], fB: [-24, 0], aux: 2, nk: 2 },
    // vitória: a mão da frente ergue em bênção, a outra pende; a auréola sobe
    bhBless: { hip: [-2, -84], ln: 8, hd: -4, hF: [24, -58], hB: [10, 38], fF: [24, 0], fB: [-24, 0], aux: 2, nk: 0 },
    bhBlessLow: { hip: [-2, -82], ln: 18, hd: 10, hF: [30, -40], hB: [10, 38], fF: [24, 0], fB: [-24, 0], aux: 2, nk: 0 },
    // gestos soltos: dois dedos endireitam a auréola; a cabeça inclina como quem escuta
    bhHaloFix: { hip: [-4, -80], ln: 12, hd: 4, hF: [8, -56], hB: [12, 36], fF: [30, 0], fB: [-28, 0], aux: 2, nk: 0 },
    bhListen: { hip: [-2, -80], ln: 14, hd: 30, hF: [24, 30], hB: [10, 36], fF: [30, 0], fB: [-28, 0], aux: 0, nk: 0 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [5, 'bhCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'bhCrouch'], [4, 'bhRise', 'o'], [24, 'bhFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'bhCrouch'], [4, { p: 'bhRise', ln: -14 }, 'o'], [24, 'bhFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'bhFall'], [18, { p: 'bhFall', hd: 12, ln: 16 }, 'sine']], blend: 5 },
    // segundo pulo: o corpo se dobra em volta do núcleo e gira devagar, como se caísse para dentro de si
    jump2: { k: [[0, { p: 'bhTuck', rot: 0, gh: 0.3 }], [7, { p: 'bhTuck', rot: 150 }, 'i2'], [15, { p: 'bhTuck', rot: 330 }, 'o2'], [24, { p: 'bhFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'bhTuck', rot: 0, gh: 0.3 }], [7, { p: 'bhTuck', rot: -150 }, 'i2'], [15, { p: 'bhTuck', rot: -330 }, 'o2'], [24, { p: 'bhFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'bhLand', sq: 0.84 }], [6, { p: 'bhLand', sq: 1 }, 'o'], [18, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'bhDash', gh: 0.8 }, 'o'], [12, { p: 'bhDash', gh: 0.5 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'bhHop', gh: 0.6 }, 'o'], [12, { p: 'bhHop', gh: 0.3 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'bhAirDash', gh: 1 }], [3, { p: 'bhAirDash', gh: 0.9 }, 'o'], [12, { p: 'bhAirDash', gh: 0.5 }], [17, { p: 'bhFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'bhWall', sq: 0.94 }], [4, { p: 'bhWall', sq: 1 }, 'o'], [30, { p: 'bhWall', hd: 20 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'bhWall'], [2, 'bhWallKick', 'snap'], [7, { p: 'bhTuck', rot: -130 }, 'o'], [14, { p: 'bhTuck', rot: -320 }], [20, { p: 'bhFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, 'bhBrake'], [8, { p: 'bhBrake', ln: 26 }], [16, 'ready', 'sine']], blend: 3 },
    // entrada: cai do alto encolhido, pousa sem som, se desdobra, abre os braços e se curva
    intro: {
      k: [
        [0, { p: 'bhSeed', hip: [0, -300], fF: [16, -260], fB: [-4, -256] }], [36, { p: 'bhSeed', hip: [0, -200], fF: [16, -160], fB: [-4, -156] }, 'sine'],
        [62, { p: 'bhSeed', hip: [0, -110], fF: [16, -70], fB: [-4, -66] }, 'i2'], [70, { p: 'bhLand', sq: 0.86 }, 'o'], [92, { p: 'bhLand', sq: 1 }, 'sine'],
        [118, 'bhUnfold', 'o'], [138, { p: 'bhUnfold', hd: -20 }, 'sine'], [152, 'bhBow', 'o'], [170, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: a bênção. A mão sobe devagar, para, e a cabeça se inclina
    victory: {
      k: [[0, 'ready'], [20, 'bhBow', 'o'], [50, 'bhBlessLow', 'sine'], [74, 'bhBless', 'o'], [110, { p: 'bhBless', hd: 8 }, 'sine'], [150, { p: 'bhBless', hd: -6 }, 'sine']],
      blend: 4,
    },
    // gestos soltos do motor 4.5 (camada aditiva sobre a guarda: o que é igual à guarda soma zero)
    'fid.bhHalo': { k: [[0, 'ready'], [16, 'bhHaloFix', 'o'], [26, { p: 'bhHaloFix', hF: [12, -58] }, 'sine'], [34, { p: 'bhHaloFix', hF: [4, -56] }, 'sine'], [52, 'ready', 'sine']], blend: 4 },
    'fid.bhNeck': { k: [[0, 'ready'], [20, 'bhListen', 'sine'], [56, { p: 'bhListen', hd: 34 }, 'sine'], [80, 'ready', 'sine']], blend: 4 },
  },
};

// respiração lenta e funda: o peito afunda, as mãos pendentes são puxadas para o núcleo a cada inspiração
CHAR_DEFS.holy.look.idleFn = (out, t) => {
  const b = Math.sin(t * 0.9);
  out[PX['hip.1']] += b * 1.2;
  out[PX.ln] += b * 1.8;
  out[PX.hd] += Math.sin(t * 0.45) * 2;
  out[PX['hF.0']] -= (b * 0.5 + 0.5) * 3;
  out[PX['hF.1']] += Math.cos(t * 0.6) * 1.6;
  out[PX['hB.0']] -= (b * 0.5 + 0.5) * 2;
};
