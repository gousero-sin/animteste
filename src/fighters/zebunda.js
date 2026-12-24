// Zé Bunda, o Javali Lutador (id zebunda, prefixo zbn) · Travessia · motor 5.0 (MoveGo).
// Javali brigão do Mercado Noturno: tronco largo e atarracado, focinho achatado que funga, duas presas grandes,
// orelhas tortas (a da frente em pé, a de trás dobrada), crina serrilhada no cocuruto e no lombo, patas enfaixadas
// e calção vinho com cordão. De perto abaixa o focinho, espalha terra e agarra quem fica defendendo; de longe baixa a
// cabeça e DISPARA em linha reta (moves/zebunda.js). Ficha: docs/travessia/ficha-zebunda.md.
// Desenho em draw-zebunda.js e draw-zebunda-rig.js; perfil de movimento em draw-zebunda-motion.js; HUD em
// draw-zebunda-extra.js; efeitos em fx/zebunda*.js; sons em audio/sfx-zebunda.js. O cadastro em CHAR_DEFS acontece no
// fim de moves/zebunda-extra.js.
'use strict';

// limites de membro em unidades de pose (pernas: coxa + canela; braços: o alcance do ombro). Ficam um pouco abaixo do
// comprimento cheio para nenhuma pose travar o joelho ou o cotovelo esticados
const ZBN_LEG_MAX = 89, ZBN_ARM_MAX = 63;
function zbnFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, ZBN_LEG_MAX * ZBN_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > ZBN_LEG_MAX) q[f] = [q.hip[0] + dx / d * ZBN_LEG_MAX, q.hip[1] + dy / d * ZBN_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > ZBN_ARM_MAX) q[h] = [q[h][0] / d * ZBN_ARM_MAX, q[h][1] / d * ZBN_ARM_MAX];
  }
  return q;
}
// toda pose declara as cerdas (glow: 0 assentadas, 1 eriçadas), o giro (rot) e o focinho baixo da investida (aux: 0 de
// pé, 1 cabeça enterrada): nenhum canal vaza de uma pose para a seguinte
function zbnPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = zbnFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const ZBN_DEF = {
  id: 'zebunda',
  name: 'Zé Bunda, o Javali Lutador',
  short: 'ZÉ BUNDA',
  glyph: '豕',
  engine: 5,
  desc: 'Javali teimoso que baixa a cabeça e dispara. Com espaço, aguenta um golpe e derruba. Se errar perto da parede, o tonto é ele.',
  stats: {
    hp: 1080, walkF: 210, walkB: 170, run: 540,
    dashV: 880, dashF: 16, dashInv: [2, 8], bdashV: 780, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1280, jump2V: 980, jumpX: 290, airAccel: 1900, airMax: 300, jumpPre: 4,
    gravity: 3400, fallMax: 1600, maxJumps: 2, weight: 1.18,
    airDashes: 1, airDashV: 720, airDashF: 14, wallJumpX: 540,
  },
  rig: { scale: 1.04, lw: 18, tw: 30, hr: 22 },
  look: {
    accent: '#F5AC4B', ghost: '#F3DFB6', tint: '#922E45', glowRGB: '245,172,75',
    smear: 0.85, smearRGB: '199,120,100',
    zbn: {
      fur: '#59382F', furDeep: '#3E2622', furHi: '#7A5040', shade: '#261C24', ink: '#170F12',
      snout: '#C77864', snoutDeep: '#9A5244', nostril: '#4A2230', tusk: '#F3DFB6', tuskDeep: '#C9B08A',
      wrap: '#F3DFB6', wrapDeep: '#C8B08C', short: '#922E45', shortDeep: '#5E1C2C', shortHi: '#B8475E',
      ochre: '#F5AC4B', ochreDeep: '#C27A22', mane: '#2E1E1C', maneHi: '#6B4436', mud: '#6A4A33', eye: '#F5E9D0',
    },
    // a crina e as pontas das faixas são um aparelho próprio (draw-zebunda-rig.js: cordas com física, que não esticam)
    cloth: [],
  },
  poses: zbnPoses({
    // guarda de brigão: ombros à frente, punhos enfaixados na altura do peito (o focinho e as presas ficam à mostra),
    // base curta e pesada
    ready: { hip: [-2, -74], ln: 16, hd: -8, hF: [32, 24], hB: [20, 30], fF: [38, 0], fB: [-38, 0] },
    guard: { hip: [-6, -70], ln: 8, hd: 8, hF: [24, -24], hB: [24, -10], fF: [36, 0], fB: [-42, 0] },
    run: { hip: [12, -70], ln: 30, hd: -14, hF: [28, 16], hB: [-18, 22], fF: [30, 0], fB: [-30, -10] },
    zbnReady: { hip: [-2, -74], ln: 18, hd: -10, hF: [34, 22], hB: [20, 30], fF: [40, 0], fB: [-40, 0] },
    zbnAlert: { hip: [-6, -68], ln: 22, hd: -12, hF: [34, 16], hB: [22, 26], fF: [44, 0], fB: [-44, 0], glow: 0.4 },
    zbnGuard: { hip: [-6, -70], ln: 6, hd: 10, hF: [22, -26], hB: [24, -12], fF: [38, 0], fB: [-44, 0] },
    // ---- locomoção ----
    zbnCrouch: { hip: [-2, -50], ln: 26, hd: -8, hF: [34, 18], hB: [-6, 26], fF: [40, 0], fB: [-40, 0] },
    zbnRise: { hip: [0, -90], ln: 2, hd: -10, hF: [30, -26], hB: [-26, 2], fF: [16, -30], fB: [-14, -12] },
    zbnApex: { hip: [0, -88], ln: 12, hd: 0, hF: [32, -8], hB: [-22, 12], fF: [22, -36], fB: [-10, -26] },
    zbnFall: { hip: [0, -88], ln: 6, hd: 6, hF: [34, -26], hB: [-30, -16], fF: [22, -12], fB: [-20, -4] },
    // o segundo pulo: esperneia no ar (braços para cima, um casco pedalando o vazio) e se enrola numa bola de barriga
    zbnJ2Kick: { hip: [0, -90], ln: -8, hd: 12, hF: [30, -44], hB: [-30, -36], fF: [26, -4], fB: [-20, -42] },
    zbnJ2Tuck: { hip: [0, -94], ln: 32, hd: -16, hF: [26, 12], hB: [-8, 20], fF: [18, -54], fB: [-6, -48] },
    zbnLand: { hip: [2, -50], ln: 26, hd: -2, hF: [40, 16], hB: [-26, 20], fF: [42, 0], fB: [-42, 0] },
    // freia com os dois pés à frente, o corpo jogado para trás
    zbnBrake: { hip: [-18, -58], ln: -14, hd: 12, hF: [44, 4], hB: [-28, -8], fF: [52, 0], fB: [12, 0] },
    zbnDash: { hip: [14, -64], ln: 34, hd: -16, hF: [38, 8], hB: [-34, 6], fF: [44, 0], fB: [-52, -10] },
    zbnHop: { hip: [-14, -82], ln: -10, hd: 8, hF: [30, -8], hB: [-22, 12], fF: [22, -20], fB: [-26, -26] },
    zbnAirDash: { hip: [0, -86], ln: 34, hd: -16, hF: [40, 0], hB: [-38, 6], fF: [-6, -34], fB: [-36, -22] },
    zbnWall: { hip: [-14, -74], ln: -6, hd: 10, hF: [30, 0], hB: [-30, -24], fF: [12, -34], fB: [-34, -8] },
    zbnWallKick: { hip: [8, -84], ln: 30, hd: -12, hF: [-20, 14], hB: [-38, 4], fF: [16, -42], fB: [-44, -10] },
    // ---- apanhando: o focinho vai primeiro, a barriga sacode ----
    zbnHitHi: { hip: [-10, -76], ln: -18, hd: -28, hF: [30, 18], hB: [-36, 8], fF: [34, 0], fB: [-40, 0] },
    zbnHitMid: { hip: [-12, -64], ln: 36, hd: 20, hF: [18, 36], hB: [-6, 34], fF: [32, 0], fB: [-42, 0] },
    zbnHitLow: { hip: [-6, -58], ln: 26, hd: -8, hF: [38, 16], hB: [-30, 10], fF: [18, -12], fB: [-42, 0] },
    // ---- tontura da trombada: as pernas bambeiam, a cabeça roda e as orelhas caem ----
    zbnDazeA: { hip: [-14, -72], ln: -16, hd: 22, hF: [26, 34], hB: [-18, 40], fF: [30, 0], fB: [-30, 0], rot: -4 },
    zbnDazeB: { hip: [8, -70], ln: 18, hd: -20, hF: [34, 30], hB: [-10, 42], fF: [26, 0], fB: [-38, 0], rot: 5 },
    zbnDazeSag: { hip: [-4, -62], ln: 4, hd: 30, hF: [22, 44], hB: [-14, 46], fF: [36, 0], fB: [-36, 0] },
    // ---- cenas ----
    // fareja o chão de cócoras, o focinho perto da terra
    zbnSniff: { hip: [6, -46], ln: 52, hd: 18, hF: [34, 40], hB: [20, 44], fF: [40, 0], fB: [-38, 0], aux: 0.6 },
    zbnSniffUp: { hip: [0, -72], ln: 10, hd: -26, hF: [30, 18], hB: [14, 26], fF: [36, 0], fB: [-36, 0] },
    // raspa o pé de trás no chão como touro, a cabeça baixa
    zbnScrape: { hip: [6, -68], ln: 34, hd: -4, hF: [30, 14], hB: [10, 24], fF: [42, 0], fB: [-62, -6], aux: 0.7, glow: 0.5 },
    zbnScrapeB: { hip: [4, -68], ln: 34, hd: -4, hF: [30, 14], hB: [10, 24], fF: [42, 0], fB: [-30, -14], aux: 0.7, glow: 0.5 },
    // bate um punho no outro e bufa
    zbnKnuckle: { hip: [0, -76], ln: 8, hd: -6, hF: [30, -8], hB: [32, -6], fF: [36, 0], fB: [-36, 0], glow: 0.8 },
    zbnSnort: { hip: [-4, -78], ln: -4, hd: -18, hF: [28, 10], hB: [18, 18], fF: [36, 0], fB: [-36, 0], glow: 1 },
    // vitória: o duplo bíceps; depois vira a bunda para a plateia e dá dois tapas nela
    zbnFlex: { hip: [0, -78], ln: -2, hd: -10, hF: [24, -46], hB: [-24, -46], fF: [40, 0], fB: [-40, 0], glow: 1 },
    zbnFlexHi: { hip: [0, -80], ln: -6, hd: -16, hF: [30, -52], hB: [-30, -52], fF: [40, 0], fB: [-40, 0], glow: 1 },
    zbnRump: { hip: [-8, -72], ln: 28, hd: 30, hF: [30, 16], hB: [-40, 24], fF: [30, 0], fB: [-44, 0], rot: -6 },
    zbnRumpPat: { hip: [-12, -72], ln: 30, hd: 34, hF: [28, 18], hB: [-46, 40], fF: [30, 0], fB: [-44, 0], rot: 6 },
    // sentado no chão de pernas abertas, emburrado
    zbnSit: { hip: [-4, -30], ln: -8, hd: 22, hF: [36, 34], hB: [10, 32], fF: [54, -4], fB: [30, 0] },
    // apanhado no contrapé (o aparo): os braços abertos
    zbnStagger: { hip: [-16, -72], ln: -26, hd: -20, hF: [30, -40], hB: [-30, -30], fF: [36, 0], fB: [-46, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'zbnCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'zbnCrouch'], [4, 'zbnRise', 'o'], [22, 'zbnFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'zbnCrouch'], [4, { p: 'zbnRise', ln: -14 }, 'o'], [22, 'zbnFall', 'sine']], blend: 1 },
    // o segundo pulo tem cara própria: esperneia, enrola e dá uma cambalhota pesada (para a frente, ou para trás com ←)
    jump2: { k: [[0, { p: 'zbnJ2Kick', rot: 0, gh: 0.3 }], [4, { p: 'zbnJ2Tuck', rot: 40 }, 'o'], [15, { p: 'zbnJ2Tuck', rot: 320 }, 'o2'], [24, { p: 'zbnFall', rot: 360, gh: 0 }, 'sine']], blend: 2 },
    jump2b: { k: [[0, { p: 'zbnJ2Kick', rot: 0, gh: 0.3 }], [4, { p: 'zbnJ2Tuck', rot: -40 }, 'o'], [15, { p: 'zbnJ2Tuck', rot: -320 }, 'o2'], [24, { p: 'zbnFall', rot: -360, gh: 0 }, 'sine']], blend: 2 },
    fall: { k: [[0, 'zbnFall'], [14, { p: 'zbnFall', hd: 8, fB: [-18, 0] }, 'sine']], blend: 5 },
    // o pouso pesa: a barriga amassa e o corpo demora a subir (o perfil soma o peso)
    land: { k: [[0, { p: 'zbnLand', sq: 0.84 }], [4, { p: 'zbnLand', sq: 1 }, 'o'], [14, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'zbnDash', gh: 0.8 }, 'o'], [11, { p: 'zbnDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'zbnHop', gh: 0.5 }, 'o'], [12, { p: 'zbnHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'zbnAirDash', gh: 1 }], [3, { p: 'zbnAirDash', gh: 1 }, 'o'], [11, { p: 'zbnAirDash', gh: 0.5 }], [15, { p: 'zbnFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'zbnHop', gh: 0.8 }], [3, { p: 'zbnHop', ln: -24, gh: 0.8 }, 'o'], [11, { p: 'zbnHop', gh: 0.4 }], [15, { p: 'zbnFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'zbnWall', sq: 0.94 }], [4, { p: 'zbnWall', sq: 1 }, 'o'], [30, { p: 'zbnWall', hd: 14 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'zbnWall'], [2, 'zbnWallKick', 'snap'], [8, { p: 'zbnFall', ln: 14 }, 'o'], [18, 'zbnFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'zbnBrake', sq: 0.94 }], [5, { p: 'zbnBrake', hip: [-20, -54], sq: 1 }, 'o'], [10, 'zbnReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): funga o ar, raspa o casco de trás, coça a bunda
    'fid.zbnSniff': {
      k: [[0, 'ready'], [8, { p: 'ready', hd: -22, ln: 8 }, 'o'], [12, { p: 'ready', hd: -16, ln: 10 }, 'snap'], [16, { p: 'ready', hd: -24, ln: 8 }, 'snap'], [20, { p: 'ready', hd: -14 }, 'snap'], [34, 'ready', 'sine']],
      blend: 3,
    },
    'fid.zbnScrape': {
      k: [[0, 'ready'], [8, { p: 'ready', fB: [-58, -8], ln: 24, glow: 0.4 }, 'o'], [13, { p: 'ready', fB: [-30, -14], ln: 24 }, 'sine'], [18, { p: 'ready', fB: [-60, -6], ln: 26, glow: 0.5 }, 'o'],
        [23, { p: 'ready', fB: [-32, -12], ln: 24 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    'fid.zbnScratch': {
      k: [[0, 'ready'], [10, { p: 'ready', hB: [-34, 50], hd: 14 }, 'o'], [14, { p: 'ready', hB: [-30, 56], hd: 18 }, 'sine'], [18, { p: 'ready', hB: [-36, 48], hd: 14 }, 'sine'],
        [22, { p: 'ready', hB: [-30, 56], hd: 18 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    // reações próprias: o focinho vai primeiro e a barriga sacode (o perfil soma o tranco)
    hitHigh: { k: [[0, { p: 'zbnHitHi', hd: -14 }], [3, 'zbnHitHi', 'o'], [9, { p: 'zbnHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'zbnHitMid', ln: 22 }], [3, 'zbnHitMid', 'o'], [9, { p: 'zbnHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'zbnHitLow'], [3, { p: 'zbnHitLow', hip: [-8, -52], ln: 32 }, 'o'], [9, 'zbnHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // o aparo: os braços abrem e ele recua no contrapé
    stagger: { k: [[0, { p: 'zbnStagger', ln: -10 }], [5, { p: 'zbnStagger', ln: -30, hd: -22 }, 'o'], [24, 'zbnStagger'], [34, 'ready', 'sine']], blend: 1 },
    // a tontura da trombada: 36 quadros, bambeia de um lado para o outro e sacode a cabeça no fim
    zbnTonto: {
      k: [[0, { p: 'zbnDazeSag', sq: 0.9 }], [4, { p: 'zbnDazeA', sq: 1 }, 'o'], [11, 'zbnDazeB', 'sine'], [18, 'zbnDazeA', 'sine'], [25, 'zbnDazeB', 'sine'],
        [30, { p: 'zbnDazeSag', hd: -14 }, 'sine'], [33, { p: 'zbnDazeSag', hd: 22 }, 'snap'], [36, 'zbnReady', 'o']],
      blend: 1,
    },
    // entrada: fareja o chão, sobe o focinho, raspa o casco duas vezes, bate os punhos e bufa
    intro: {
      k: [
        [0, { p: 'zbnSniff', glow: 0 }], [14, { p: 'zbnSniff', hd: 26 }, 'sine'], [24, { p: 'zbnSniff', hd: 12 }, 'sine'], [40, 'zbnSniffUp', 'o'], [48, { p: 'zbnSniffUp', hd: -32 }, 'snap'],
        [62, 'zbnScrape', 'o'], [70, 'zbnScrapeB', 'sine'], [78, 'zbnScrape', 'o'], [86, 'zbnScrapeB', 'sine'],
        [98, { p: 'zbnKnuckle', sq: 0.97 }, 'o'], [102, { p: 'zbnKnuckle', sq: 1 }, 'snap'], [116, 'zbnSnort', 'o'], [126, { p: 'zbnSnort', hd: -10 }, 'snap'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: duplo bíceps, depois vira a bunda para a plateia e dá dois tapas nela
    victory: {
      k: [[0, 'ready'], [10, { p: 'zbnFlex', sq: 0.96 }, 'o'], [16, { p: 'zbnFlexHi', sq: 1 }, 'snap'], [40, 'zbnFlex', 'sine'], [54, 'zbnFlexHi', 'sine'],
        [70, { p: 'zbnRump', turn: 1 }, 'o'], [80, { p: 'zbnRumpPat', turn: 1 }, 'snap'], [88, { p: 'zbnRump', turn: 1 }, 'o'], [96, { p: 'zbnRumpPat', turn: 1 }, 'snap'],
        [110, { p: 'zbnRump', turn: 1 }, 'o'], [130, { p: 'zbnFlex', turn: 0 }, 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [14, { p: 'zbnLand', sq: 0.94 }, 'o'], [30, { p: 'zbnSit', hd: 26 }, 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes do Zé (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // espremido no Abraço de Urso: os braços presos ao corpo, as pernas balançando fora do chão
  zbnHugged: {
    k: [[0, { p: 'hit', ln: -10, hd: -18, hF: [10, 30], hB: [-6, 32] }], [6, { p: 'hit', ln: -16, hd: -26, hF: [8, 26], hB: [-8, 28], fF: [14, -10], fB: [-12, -4] }, 'sine'],
      [12, { p: 'hit', ln: -10, hd: -18, hF: [10, 30], hB: [-6, 32], fF: [10, -4], fB: [-10, -10] }, 'sine']],
    loop: true, len: 12, blend: 2,
  },
  // atropelado pela porteira: achatado, de braços abertos
  zbnSquashed: { k: [[0, { p: 'flyBack', rot: 0, ln: -36, hd: -30, hF: [-20, -40], hB: [-40, -30] }], [6, { p: 'flyBack', rot: -30, sq: 0.9 }, 'o'], [16, { p: 'flyBack', rot: -60, sq: 1 }, 'sine']], blend: 1, hold: 16 },
});

// parado: respira pela barriga — o tronco sobe e desce devagar, os punhos marcam o compasso e o focinho funga de vez
// em quando (dois toques rápidos)
ZBN_DEF.look.idleFn = (out, t) => {
  const sniff = Math.max(0, Math.sin(t * 0.55)) > 0.96 ? Math.sin(t * 38) * 2.4 : 0;
  out[PX.ln] += Math.sin(t * 1.6) * 1.3;
  out[PX.hd] -= Math.sin(t * 1.6 - 0.5) * 1.4 + sniff;
  out[PX['hip.1']] += Math.sin(t * 3.2) * 1.1;
  out[PX['hF.1']] += Math.sin(t * 3.2 + 0.5) * 1.4;
  out[PX['hB.1']] += Math.sin(t * 3.2 + 1.9) * 1.0;
};
