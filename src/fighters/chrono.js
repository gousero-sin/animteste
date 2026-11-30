// 14. Mestre das Horas — MOTOR 4.5. Um relojoeiro velho que não domina o tempo: CONSERTA o tempo. Só mexe no que o
// relógio de bolso guardou, e ele guarda pouco: 1,2 segundo. Corpo de bancada (ereto do quadril para cima, ombros caídos,
// pescoço projetado para a frente, como quem passou a vida olhando por uma lupa), guarda-pó azul-noite reto até o joelho,
// avental de couro, mantelete curto e a lupa tripla sobre o olho direito. A mão de trás fica nas costas com o relógio de
// bolso; a outra segura O PONTEIRO no ar (haste vazada de aço azulado, `rig.weapon: 'clockhand'`), sem nunca apoiá-lo no
// chão. Os cortes têm nome de hora: `sa` −90 é meio-dia, 0 são três, 90 são seis, 180 são nove. Em repouso a pegada é
// alta (`sg` 112) e o ponteiro marca onze horas; para cortar, a mão desce para junto do contrapeso (`sg` 58).
// `aux`: 0 tampa do relógio fechada, 1 aberta. Mecânica (Corda e Passado Guardado) em moves/chrono.js; desenho em
// draw-chrono.js e draw-chrono-rig.js; movimento em draw-chrono-motion.js; efeitos em fx/chrono*.js; sons em
// audio/sfx-chrono.js. O cadastro em CHAR_DEFS acontece no fim de moves/chrono-combos.js, com o kit inteiro pronto.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const HRS_LEG_MAX = 88, HRS_ARM_MAX = 63;
function hrsFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, HRS_LEG_MAX * HRS_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > HRS_LEG_MAX) q[f] = [q.hip[0] + dx / d * HRS_LEG_MAX, q.hip[1] + dy / d * HRS_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > HRS_ARM_MAX) q[h] = [q[h][0] / d * HRS_ARM_MAX, q[h][1] / d * HRS_ARM_MAX];
  }
  return q;
}
// toda pose declara o ponteiro (visível, às onze, na pegada alta), a tampa do relógio, o brilho e o giro: senão o
// ajuste de uma chave vaza para as seguintes
function hrsPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = hrsFit(Object.assign({ spear: 1, sa: -120, sg: 112, sb: 24, sbw: 0, aux: 0, glow: 0, rot: 0 }, lib[k]));
  return out;
}

const HRS_DEF = {
  id: 'chrono',
  name: 'Mestre das Horas',
  short: 'HORAS',
  glyph: '時',
  engine: 4.5,
  desc: 'Relojoeiro que guarda os últimos instantes da luta. A silhueta atrás dele é onde ele estava: o Retrocesso volta para lá e desfaz parte do dano recente. Rebobinar arrasta o rival pelo passado dele, e a Hora Parada o suspende onde está. Tudo custa Corda.',
  stats: {
    hp: 930, walkF: 258, walkB: 228, run: 610,
    dashV: 1000, dashF: 15, dashInv: [2, 9], bdashV: 920, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1330, jump2V: 1060, jumpX: 340, airAccel: 2500, airMax: 360, jumpPre: 4,
    gravity: 3300, fallMax: 1550, maxJumps: 2, weight: 0.95,
    airDashes: 1, airDashV: 980, airDashF: 14, airDashInv: [1, 6], wallJumpX: 620,
  },
  rig: { scale: 1, weapon: 'clockhand', spearLen: 168, staffMass: 0.8, lw: 14, tw: 17, hr: 21 },
  look: {
    accent: '#d0a24a', ghost: '#c9a36a', tint: '#1b2540', glowRGB: '240,196,112',
    pumpArms: false, smear: 1.1, smearRGB: '157,185,242',
    // paleta: o presente é azul (guarda-pó, aço azulado), o passado é sépia
    coat: '#1b2540', coatHi: '#32466e', coatLo: '#10172b', apron: '#8a5c34', apronHi: '#b07e4c', apronLo: '#5a3a1e',
    brass: '#c9a257', brassHi: '#f0d596', brassLo: '#7a5a26', steel: '#2f4a8a', steelHi: '#9db9f2', steelLo: '#1a2a52',
    enamel: '#f2e8d2', hair: '#b9bfcc', hairLo: '#737a8c', skin: '#d2b396', skinLo: '#a98466', sepia: '#c9a36a', ink: '#0c0f18',
    pants: '#141a2c', boot: '#2a1a10', bootHi: '#5c3c22',
    // guarda-pó (saia reta e pesada, uma fenda só atrás) e o mantelete curto: a malha é a física (transparente para o
    // motor); quem pinta é o draw-chrono.js, com contorno de tinta e fio de luz. O avental de couro NÃO é pano: é uma
    // placa 3×6 com mola de ângulo no aparelho (draw-chrono-rig.js, hrsRigStepApron), presa na cintura
    cloth: [
      { type: 'cape', hrs: 'mantle', cols: 4, rows: 4, w: 50, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', flare: 0.3, wind: 26, lift: 0.18, back: 4, seed: 41 },
      { type: 'waist', hrs: 'coat', cols: 4, rows: 7, w: 50, len: 84, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, flare: 0.3, wind: 40, lift: 0.22, grav: 900, layer: 'back', seed: 17 },
    ],
  },
  poses: hrsPoses({
    // guarda: ombros caídos, pescoço à frente, a mão de trás nas costas com o relógio; o ponteiro suspenso às onze, na
    // pegada alta (sg 112), com a mão esticada à frente na altura do ombro: a haste sobe na frente do rosto, não por cima
    // dele (o desenho ainda põe a cabeça por cima da ponta na guarda: draw-chrono.js, hrsPointerBehind)
    ready: { hip: [-2, -84], ln: 5, hd: 12, hF: [62, -4], hB: [-22, 34], fF: [24, 0], fB: [-24, 0], sg: 112 },
    // bloqueio: o ponteiro atravessado à frente, nas duas mãos, sem tocar o chão
    guard: { hip: [-6, -78], ln: -2, hd: 10, hF: [34, -16], fF: [34, 0], fB: [-34, 0], sa: -66, sg: 100, sb: 34, sbw: 1 },
    // correndo: o ponteiro de pé no ombro, como quem carrega uma escada; a ponta nunca arrasta
    run: { hip: [8, -80], ln: 20, hd: 0, hF: [14, 26], hB: [-24, 30], fF: [18, 0], fB: [-18, 0], sa: -104, sg: 44 },
    // alerta (o rival ataca perto): o ponteiro cai das onze para as duas, apontado para ele; a tampa do relógio abre
    hrsAlert: { hip: [-6, -80], ln: 2, hd: 8, hF: [40, -14], hB: [-10, 30], fF: [28, 0], fB: [-30, 0], sa: -30, sg: 96, aux: 1 },
    // ---- locomoção ----
    hrsCrouch: { hip: [-4, -58], ln: 16, hd: 12, hF: [34, 6], hB: [-20, 34], fF: [34, 0], fB: [-32, 0], sa: -112, sg: 104 },
    // subida: o ponteiro no meio-dia
    hrsRise: { hip: [0, -92], ln: 0, hd: 2, hF: [26, -34], hB: [-24, 20], fF: [18, -30], fB: [-10, -12], sa: -90, sg: 84 },
    // ápice: a pose pára; o ponteiro às três, o relógio solto no ar
    hrsApex: { hip: [0, -92], ln: 4, hd: 10, hF: [36, 8], hB: [-30, -6], fF: [22, -30], fB: [-16, -22], sa: 0, sg: 84, aux: 1 },
    // queda: o ponteiro às seis, o guarda-pó em sino
    hrsFall: { hip: [0, -92], ln: 6, hd: 14, hF: [34, -22], hB: [-30, 4], fF: [18, -10], fB: [-16, -2], sa: 90, sg: 118 },
    hrsTuck: { hip: [0, -88], ln: 16, hd: 14, hF: [30, -8], hB: [-10, 26], fF: [22, -40], fB: [2, -32], sa: -60, sg: 90 },
    hrsLand: { hip: [-4, -56], ln: 18, hd: 16, hF: [38, -4], hB: [-22, 32], fF: [36, 0], fB: [-38, 0], sa: -100, sg: 104 },
    // freada: pára num tique, sem giro e sem cravar nada
    hrsBrake: { hip: [-8, -82], ln: -6, hd: 14, hF: [34, 0], hB: [-22, 34], fF: [34, 0], fB: [-20, 0], sa: -116, sg: 112 },
    // dash: um passo que o relógio não contou — o corpo quase de pé, o ponteiro em riste à frente
    hrsDash: { hip: [12, -76], ln: 18, hd: 4, hF: [44, -8], hB: [-30, 16], fF: [38, -6], fB: [-42, -8], sa: -8, sg: 78 },
    hrsHop: { hip: [-10, -86], ln: -10, hd: 14, hF: [30, -6], hB: [-20, 26], fF: [22, -12], fB: [-22, -18], sa: -110, sg: 104 },
    hrsAirDash: { hip: [0, -88], ln: 24, hd: 0, hF: [44, -12], hB: [-38, 12], fF: [18, -30], fB: [-42, -16], sa: -6, sg: 78 },
    hrsWall: { hip: [-14, -74], ln: -8, hd: 14, hF: [24, -8], hB: [-32, -28], fF: [12, -34], fB: [-34, -8], sa: -96, sg: 96 },
    hrsWallKick: { hip: [8, -86], ln: 24, hd: 0, hF: [16, -10], hB: [-42, 6], fF: [16, -44], fB: [-44, -10], sa: -140, sg: 90 },
    // andando de ré no próprio caminho (Retrocesso): costas primeiro, os pés arrastam, o guarda-pó vai para a frente
    hrsRewindA: { hip: [-6, -84], ln: -10, hd: 16, hF: [26, 4], hB: [-28, 6], fF: [22, -10], fB: [-22, 0], sa: -128, sg: 104, glow: 0.5 },
    hrsRewindB: { hip: [-6, -86], ln: -12, hd: 16, hF: [22, 0], hB: [-24, 12], fF: [-14, 0], fB: [20, -12], sa: -134, sg: 104, glow: 0.5 },
    hrsArrive: { hip: [-2, -80], ln: 8, hd: 14, hF: [34, 6], hB: [-20, 30], fF: [28, 0], fB: [-26, 0], sa: -104, sg: 108, aux: 1, glow: 0.3 },
    // ---- apanhando: rígido, o relógio salta da mão ----
    hrsHitHi: { hip: [-10, -84], ln: -18, hd: -16, hF: [26, 14], hB: [-34, -4], fF: [26, 0], fB: [-32, 0], sa: -150, sg: 100, aux: 1 },
    hrsHitMid: { hip: [-14, -72], ln: 30, hd: 22, hF: [20, 30], hB: [-24, 24], fF: [28, 0], fB: [-36, 0], sa: -70, sg: 100, aux: 1 },
    hrsHitLow: { hip: [-8, -64], ln: 22, hd: 10, hF: [36, 10], hB: [-30, 14], fF: [14, -12], fB: [-38, 0], sa: -96, sg: 100, aux: 1 },
    // ---- cenas e gestos ----
    hrsStepA: { hip: [0, -84], ln: 6, hd: 12, hF: [32, 0], hB: [-22, 34], fF: [26, 0], fB: [-22, -6] },
    hrsStepB: { hip: [0, -85], ln: 6, hd: 12, hF: [32, 2], hB: [-22, 34], fF: [-16, -6], fB: [24, 0], sa: -114 },
    // confere a hora: a mão de trás traz o relógio à frente do peito, a cabeça desce para ele
    hrsCheck: { hip: [-2, -84], ln: 8, hd: 26, hF: [30, 0], hB: [26, -8], fF: [24, 0], fB: [-24, 0], aux: 1 },
    // dá corda: o relógio no peito, a mão da frente gira a coroa (o ponteiro encaixa no cotovelo, de pé)
    hrsWind: { hip: [-2, -84], ln: 6, hd: 22, hF: [20, -14], hB: [18, -6], fF: [24, 0], fB: [-24, 0], sa: -96, sg: 70, aux: 0 },
    // ouve o relógio: a mão de trás leva-o ao ouvido, os olhos fecham
    hrsListen: { hip: [0, -86], ln: 0, hd: -6, hF: [30, 6], hB: [8, -34], fF: [20, 0], fB: [-20, 0], sa: -112, aux: 1 },
    // examina a ponta do ponteiro com a lupa baixada: traz a ponta para perto do rosto
    hrsLoupe: { hip: [-2, -84], ln: 10, hd: 20, hF: [16, 34], hB: [30, -30], fF: [24, 0], fB: [-24, 0], sa: -62, sg: 150 },
    // acerta o ponteiro com um dedo: a mão de trás empurra a haste um minuto
    hrsSet: { hip: [-2, -84], ln: 4, hd: 6, hF: [32, 0], hB: [22, -30], fF: [24, 0], fB: [-24, 0], sa: -114, sg: 112 },
    hrsBow: { hip: [0, -82], ln: 20, hd: 22, hF: [34, 8], hB: [-12, 40], fF: [20, 0], fB: [-22, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'hrsCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'hrsCrouch'], [4, 'hrsRise', 'o'], [20, 'hrsApex', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'hrsCrouch'], [4, { p: 'hrsRise', ln: -12 }, 'o'], [20, 'hrsApex', 'sine']], blend: 1 },
    fall: { k: [[0, 'hrsApex'], [8, 'hrsFall', 'snap'], [20, { p: 'hrsFall', hd: 18 }, 'sine']], blend: 4 },
    // pulo duplo: sem mortal — o relógio dá mais um tique e ele sobe de novo, de pé. O motor não troca o pulo duplo pela
    // queda (só 'jump' e 'jumpB'): a própria animação pára no ápice e cai às seis, no tempo do pulo duplo (sobe ~19)
    jump2: { k: [[0, { p: 'hrsTuck', gh: 0.8 }], [4, { p: 'hrsRise', gh: 0.8 }, 'snap'], [14, { p: 'hrsRise', gh: 0.3 }], [22, { p: 'hrsApex', gh: 0 }, 'sine'], [27, 'hrsApex'], [33, 'hrsFall', 'snap'], [45, { p: 'hrsFall', hd: 18 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'hrsTuck', gh: 0.8 }], [4, { p: 'hrsRise', ln: -12, gh: 0.8 }, 'snap'], [14, { p: 'hrsRise', gh: 0.3 }], [22, { p: 'hrsApex', gh: 0 }, 'sine'], [27, 'hrsApex'], [33, 'hrsFall', 'snap'], [45, { p: 'hrsFall', hd: 18 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'hrsLand', sq: 0.94 }], [3, { p: 'hrsLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'hrsDash', gh: 1 }, 'snap'], [11, { p: 'hrsDash', gh: 0.8 }], [15, { p: 'ready', gh: 0 }, 'snap']], blend: 1 },
    backdash: { k: [[0, 'ready'], [2, { p: 'hrsHop', gh: 0.8 }, 'snap'], [12, { p: 'hrsHop', gh: 0.5 }], [18, { p: 'ready', gh: 0 }, 'snap']], blend: 1 },
    airdash: { k: [[0, { p: 'hrsAirDash', gh: 1 }], [3, { p: 'hrsAirDash', gh: 1 }, 'o'], [11, { p: 'hrsAirDash', gh: 0.6 }], [16, { p: 'hrsFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'hrsHop', gh: 1 }], [3, { p: 'hrsHop', ln: -20, gh: 1 }, 'o'], [11, { p: 'hrsHop', gh: 0.5 }], [16, { p: 'hrsFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'hrsWall', sq: 0.95 }], [4, { p: 'hrsWall', sq: 1 }, 'o'], [30, { p: 'hrsWall', hd: 20 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'hrsWall'], [2, 'hrsWallKick', 'snap'], [8, { p: 'hrsTuck' }, 'o'], [20, 'hrsApex', 'sine']], blend: 1 },
    brake: { k: [[0, 'hrsBrake'], [2, { p: 'hrsBrake', hip: [-4, -84], ln: 2 }, 'snap'], [9, 'hrsBrake'], [12, 'ready', 'snap']], blend: 1 },
    airRecover: { k: [[0, { p: 'hrsTuck', gh: 0.6 }], [10, { p: 'hrsRise', gh: 0.3 }, 'snap'], [20, { p: 'hrsFall', gh: 0 }, 'sine']], blend: 1 },
    // reações próprias: apanha rígido (a pose chega de uma vez e fica), a tampa do relógio abre com o tranco
    hitHigh: { k: [[0, { p: 'hrsHitHi', hd: -8 }], [2, 'hrsHitHi', 'snap'], [9, { p: 'hrsHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'hrsHitMid', ln: 18 }], [2, 'hrsHitMid', 'snap'], [9, { p: 'hrsHitMid', hd: 26 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'hrsHitLow'], [2, { p: 'hrsHitLow', hip: [-10, -60], ln: 28 }, 'snap'], [9, 'hrsHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // gestos soltos (camada aditiva sobre a guarda; cada pose chega num tique e fica)
    'fid.hrsCheck': { k: [[0, 'ready'], [5, 'hrsCheck', 'snap'], [34, { p: 'hrsCheck', hd: 30 }], [38, { p: 'hrsCheck', aux: 0, hB: [26, -4] }, 'snap'], [46, { p: 'hrsCheck', aux: 0 }], [52, 'ready', 'snap']], blend: 2 },
    'fid.hrsWind': {
      k: [[0, 'ready'], [5, 'hrsWind', 'snap'], [10, { p: 'hrsWind', hF: [24, -10] }, 'snap'], [16, 'hrsWind', 'snap'], [21, { p: 'hrsWind', hF: [24, -10] }, 'snap'], [27, 'hrsWind', 'snap'],
        [32, { p: 'hrsWind', hF: [24, -10] }, 'snap'], [42, 'hrsWind'], [48, 'ready', 'snap']],
      blend: 2,
    },
    'fid.hrsLoupe': { k: [[0, 'ready'], [6, 'hrsLoupe', 'snap'], [26, { p: 'hrsLoupe', hd: 24 }], [30, { p: 'hrsLoupe', sa: -58, hd: 24 }, 'snap'], [48, { p: 'hrsLoupe', sa: -58, hd: 20 }], [56, 'ready', 'snap']], blend: 2 },
    'fid.hrsSet': { k: [[0, 'ready'], [5, { p: 'hrsSet', sa: -126 }, 'snap'], [16, { p: 'hrsSet', sa: -126 }], [18, 'hrsSet', 'snap'], [28, 'hrsSet'], [30, { p: 'hrsSet', sa: -120 }, 'snap'], [40, { p: 'hrsSet', sa: -120 }], [46, 'ready', 'snap']], blend: 2 },
    // entrada: o Atrasado chega primeiro (72 quadros de corpo escondido: o desenho mostra a silhueta sépia andando) e ele
    // chega 1,2 s depois, nas mesmas pegadas; confere a hora e fecha a tampa
    intro: {
      k: [
        [0, { p: 'hrsStepA', hip: [-150, -84], vis: 0.02 }], [16, { p: 'hrsStepB', hip: [-112, -85], vis: 0.02 }, 'l'], [32, { p: 'hrsStepA', hip: [-74, -84], vis: 0.02 }, 'l'],
        [48, { p: 'hrsStepB', hip: [-36, -85], vis: 0.02 }, 'l'], [62, { p: 'ready', vis: 0.02 }, 'o'], [71, { p: 'ready', vis: 0.02 }],
        [72, { p: 'hrsStepA', hip: [-150, -84], vis: 1, gh: 0.4 }, 'h'], [88, { p: 'hrsStepB', hip: [-112, -85], vis: 1 }, 'l'], [104, { p: 'hrsStepA', hip: [-74, -84], vis: 1 }, 'l'],
        [120, { p: 'hrsStepB', hip: [-36, -85], vis: 1 }, 'l'], [132, 'ready', 'o'], [136, 'hrsCheck', 'snap'], [144, { p: 'hrsCheck', aux: 0 }, 'snap'], [150, 'ready', 'snap'],
      ],
      blend: 1,
    },
    // vitória: dá três voltas de corda, leva o relógio ao ouvido e escuta; uma reverência curta de quem volta à bancada
    victory: {
      k: [[0, 'ready'], [8, 'hrsWind', 'snap'], [14, { p: 'hrsWind', hF: [24, -10] }, 'snap'], [20, 'hrsWind', 'snap'], [26, { p: 'hrsWind', hF: [24, -10] }, 'snap'], [32, 'hrsWind', 'snap'],
        [38, { p: 'hrsWind', hF: [24, -10] }, 'snap'], [50, 'hrsListen', 'o'], [96, { p: 'hrsListen', hd: -10 }, 'sine'], [108, 'hrsBow', 'o'], [140, { p: 'hrsBow', hd: 26 }, 'sine']],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [8, 'hrsCheck', 'snap'], [40, { p: 'hrsCheck', hd: 34, ln: 14 }, 'sine']], blend: 3 },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // Suspenso pela Hora Parada: parado no meio do gesto, como retrato; só um tremor mínimo
  hrsHang: { k: [[0, { p: 'hit', ln: -18, hd: -12 }], [2, { p: 'hit', ln: -12, hd: -8, hF: [30, -20], hB: [-30, -10] }, 'snap'], [40, { p: 'hit', ln: -12, hd: -8, hF: [30, -20], hB: [-30, -10] }]], blend: 1 },
  // rodando no ar na ponta do ponteiro (Corda no Céu): três voltas, uma a cada 9 quadros
  hrsSpin: { k: [[0, { p: 'flyBack', rot: 0 }], [9, { p: 'flyBack', rot: 360 }, 'l'], [18, { p: 'flyBack', rot: 720 }, 'l'], [27, { p: 'flyBack', rot: 1080 }, 'l'], [40, { p: 'flyBack', rot: 1080 }]], blend: 1 },
  // voltando de ré no próprio caminho (Rebobinar e Volta do Ponteiro): o corpo de pé, puxado pelas costas
  hrsDragged: { k: [[0, { p: 'hit', ln: -14, hd: 12 }], [6, { p: 'hit', ln: -22, hd: 16 }, 'sine'], [12, { p: 'hit', ln: -14, hd: 12 }, 'sine']], loop: true, len: 12, blend: 2 },
});
