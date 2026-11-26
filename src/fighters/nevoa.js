// Versão Final (Edição 4.5) — Monge da Névoa (id nevoa), da Ordem do Templo Nevado (aba MONGES). Um monge que virou o
// ciclo da água: luta como água no chão, ferve o corpo em vapor e some numa nuvem pilotada, e volta como chuva, de cima.
// Paga cada mudança de estado com o CALOR DO CORPO (mecânica em moves/nevoa.js).
// Silhueta (lê a 30%): curva em S (quadril solto para a frente, ombros para trás, joelhos macios, peso nos calcanhares),
// cabelo prata solto até a cintura que se desfaz em névoa nas pontas e a copa anil translúcida da sombrinha de lado.
// Altura média, magro; véu de gaze do nariz ao queixo; chaleira de ferro presa na faixa, atrás do quadril.
// Da Ordem: túnica cruzada de ardósia, mangas largas presas por faixas, faixa anil na cintura, mala de 18 contas (que é o
// medidor de calor), pés enfaixados e o selo 霧 nas costas.
// A haste da sombrinha é o `bo` do rig (110 u, laca preta, ponta de latão); a copa é desenho (abertura no canal `aux`).
// Desenho em draw-nevoa*.js; efeitos em fx/nevoa*.js; sons em audio/sfx-nevoa.js. O cadastro em CHAR_DEFS acontece no fim
// de moves/nevoa-extra.js, com o kit inteiro pronto.
'use strict';

// limites de membro (o corpo em cadeia gira membro esticado demais em pausas longas)
const NVO_LEG_MAX = 86, NVO_ARM_MAX = 62;
function nvoFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, NVO_LEG_MAX * NVO_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > NVO_LEG_MAX) q[f] = [q.hip[0] + dx / d * NVO_LEG_MAX, q.hip[1] + dy / d * NVO_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > NVO_ARM_MAX) q[h] = [q[h][0] / d * NVO_ARM_MAX, q[h][1] / d * NVO_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho, giro, abertura da copa (aux), a sombrinha (spear/sa/sg/sb), rastro, visibilidade e amassar:
// senão o ajuste de uma chave vaza para as seguintes. sb -1 = mão de trás solta (sbw 0); quem pega com as duas mãos
// declara sb >= 0
const NVO_POSE_BASE = { glow: 0, rot: 0, aux: 0, spear: 1, sa: -118, sg: 16, sb: -1, gh: 0, vis: 1, sq: 1 };
function nvoPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = nvoFit(Object.assign({}, NVO_POSE_BASE, lib[k]));
  return out;
}

const NVO_DEF = {
  id: 'nevoa',
  name: 'Monge da Névoa',
  short: 'NÉVOA',
  glyph: '霧',
  engine: 4.5,
  desc: 'Muda de estado pagando com o calor do corpo. Como água, luta no chão e esquenta a cada acerto. ↓ + especial ferve: vira nuvem que atravessa golpes e deixa um rastro. Qualquer botão condensa: ele cai de cima como chuva, e o rastro chove junto.',
  stats: {
    // vida 890 (a ficha dizia 980): frágil de verdade; com 980 vencia 60% no nível normal, com 890 fica em 53%
    hp: 890, walkF: 270, walkB: 240, run: 650,
    dashV: 1000, dashF: 14, dashInv: [2, 8], bdashV: 880, bdashF: 15, bdashInv: [1, 9],
    jumpV: 1300, jump2V: 1040, jumpX: 330, airAccel: 2400, airMax: 370, jumpPre: 3,
    gravity: 3000, fallMax: 1480, maxJumps: 2, weight: 0.9,
    airDashes: 1, airDashV: 980, airDashF: 14, wallJumpX: 640,
  },
  rig: { scale: 1, lw: 13, tw: 16, hr: 20, weapon: 'bo', spearLen: 110, staffMass: 0.3 },
  look: {
    accent: '#8fa2e6', ghost: '#b8c4ee', tint: '#7f93cf', glowRGB: '190,202,245',
    smear: 1, smearRGB: '110,128,190',
    // a haste da sombrinha: laca preta, anéis de latão (o desenho próprio cobre o bambu genérico)
    bo: { color: '#15181b', node: '#2a2016', ring: '#b8924a' },
    nvo: {
      robe: '#1c2329', robeShade: '#11161a', robeHi: '#36414b', ink: '#0d1013', sash: '#7f93cf', sashDeep: '#4d5f9c',
      paper: '#4a68b0', paperRGB: '74,104,176', rim: '#2a2016', lacquer: '#15181b', brass: '#b8924a', brassHi: '#e6c27a',
      kettle: '#24201d', kettleHi: '#4a4038', heat: '#ff9548', heatRGB: '255,149,72', cold: '#7f93cf', coldRGB: '127,147,207',
      hair: '#cfd6da', hairShade: '#8e989e', hairRGB: '207,214,218', gauze: '#dfe4ea', gauzeRGB: '223,228,234',
      wrap: '#c9c2b4', wrapShade: '#8a8478', glyph: '#8fa2e6', mist: '190,202,245',
    },
    skin: { base: '#cbb39a', shade: '#a08870', hi: '#e2cdb6', line: '#2a1d14' },
    // véu de gaze (do nariz ao queixo) e as duas mangas largas. O pano é a física; o desenho (gaze translúcida, manga de
    // ardósia com a faixa anil no antebraço) é do draw-nevoa.js
    cloth: [
      { type: 'strip', nvo: 'sleeveB', bone: ['sh', 'eB'], at: 0.85, cols: 3, rows: 5, w: 24, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 120, lift: 0.3, flare: 1.5, grav: 600, layer: 'back', seed: 53 },
      { type: 'strip', nvo: 'veil', bone: ['head', 'neck'], at: 0.12, cols: 2, rows: 4, w: 16, len: 30, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.2, wind: 220, lift: 0.5, flare: 1.2, grav: 380, layer: 'front', seed: 59 },
      { type: 'strip', nvo: 'sleeveF', bone: ['sh', 'eF'], at: 0.85, cols: 3, rows: 5, w: 24, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 120, lift: 0.3, flare: 1.5, grav: 600, layer: 'front', seed: 61 },
    ],
  },
  poses: nvoPoses({
    // o S: quadril solto para a frente, ombros para trás, a cabeça baixa; a mão da frente leva a sombrinha fechada ao
    // ombro de trás e a de trás pende à frente, palma para baixo, sentindo a chuva
    ready: { hip: [8, -80], ln: -8, hd: 12, hF: [-2, 16], hB: [24, 36], fF: [30, 0], fB: [-24, 0], sa: -118, sg: 16 },
    nvoReady: { hip: [8, -80], ln: -8, hd: 12, hF: [-2, 16], hB: [24, 36], fF: [30, 0], fB: [-24, 0], sa: -118, sg: 16 },
    // guarda: a copa meio aberta na frente, de escudo
    guard: { hip: [-2, -76], ln: -2, hd: 6, hF: [28, 6], hB: [18, 22], fF: [32, 0], fB: [-30, 0], sa: -8, sg: 18, aux: 0.75 },
    // corre deslizando como água: a sombrinha fechada para trás, o tronco quase reto
    run: { hip: [10, -76], ln: 10, hd: 4, hF: [-18, 22], hB: [-30, 14], fF: [26, 0], fB: [-30, -12], sa: 168, sg: 20 },
    // alerta: a copa meio aberta de lado, como biombo
    nvoAlert: { hip: [2, -76], ln: -4, hd: 8, hF: [24, 8], hB: [22, 30], fF: [32, 0], fB: [-28, 0], sa: -16, sg: 18, aux: 0.55 },
    // ---- locomoção e ar ----
    nvoCrouch: { hip: [2, -54], ln: 14, hd: 10, hF: [-4, 22], hB: [26, 30], fF: [30, 0], fB: [-28, 0], sa: -130 },
    // subindo: esticado, a sombrinha fechada apontada para cima
    nvoRise: { hip: [0, -94], ln: -4, hd: -6, hF: [8, -58], hB: [-14, 30], fF: [6, -6], fB: [-6, -2], sa: -92, sg: 40 },
    // no alto: deitado em S, o cabelo em leque
    nvoApex: { hip: [0, -90], ln: 26, hd: -12, hF: [34, -10], hB: [-30, -4], fF: [-14, -40], fB: [-34, -24], sa: -24, sg: 30 },
    // caindo: o corpo em gota (pernas juntas, a ponta da sombrinha para baixo como a ponta da gota)
    nvoFall: { hip: [0, -96], ln: 0, hd: -2, hF: [10, 40], hB: [-8, 36], fF: [4, -16], fB: [-4, -14], sa: 90, sg: 34 },
    nvoTuck: { hip: [0, -92], ln: 26, hd: 10, hF: [20, 18], hB: [10, 22], fF: [20, -48], fB: [0, -42], sa: 40, sg: 40 },
    nvoLand: { hip: [4, -54], ln: 18, hd: 10, hF: [30, 24], hB: [-24, 26], fF: [32, 0], fB: [-32, 0], sa: 80, sg: 24 },
    // freada: desliza como água no piso, a ponta da haste risca o chão
    nvoBrake: { hip: [-12, -66], ln: -14, hd: 8, hF: [40, 22], hB: [-34, 4], fF: [46, 0], fB: [-26, 0], sa: 58, sg: 14 },
    nvoDash: { hip: [14, -66], ln: 30, hd: -6, hF: [-20, 24], hB: [-36, 10], fF: [36, 0], fB: [-50, -12], sa: 172, sg: 22 },
    nvoHop: { hip: [-12, -84], ln: -14, hd: 6, hF: [22, -6], hB: [-24, 14], fF: [22, -20], fB: [-26, -28], sa: -70, aux: 0.4 },
    nvoAirDash: { hip: [0, -88], ln: 40, hd: -10, hF: [-24, 20], hB: [-36, 4], fF: [-22, -36], fB: [-44, -26], sa: 176, sg: 22 },
    // ---- reações próprias ----
    nvoHitHi: { hip: [-10, -80], ln: -22, hd: -26, hF: [24, 18], hB: [-30, 6], fF: [30, 0], fB: [-34, 0], sa: -140 },
    nvoHitMid: { hip: [-14, -66], ln: 34, hd: 22, hF: [14, 36], hB: [-10, 40], fF: [30, 0], fB: [-38, 0], sa: 120 },
    nvoHitLow: { hip: [-6, -58], ln: 26, hd: -8, hF: [34, 18], hB: [-30, 10], fF: [16, -14], fB: [-38, 0], sa: 70 },
    // ---- assinaturas ----
    // fervendo: curvado, a haste apoiada como bengala, o vapor saindo
    nvoBoil: { hip: [-4, -62], ln: 34, hd: 16, hF: [18, 32], hB: [-6, 34], fF: [30, 0], fB: [-30, 0], sa: 96, sg: 50, glow: 1 },
    // a nuvem: joelhos no peito, braços fechados, a cabeça baixa e a haste atravessada
    nvoCloud: { hip: [0, -118], ln: 30, hd: 30, hF: [18, 24], hB: [12, 28], fF: [12, -78], fB: [2, -70], sa: -8, sg: 56 },
    // condensando em gota: punho para baixo
    nvoDrop: { hip: [0, -98], ln: 10, hd: 22, hF: [14, 60], hB: [-24, -20], fF: [10, -30], fB: [-14, -12], sa: -126, sg: 16 },
    // dissipado: ajoelhado, sem calor
    nvoKneel: { hip: [-4, -42], ln: 30, hd: 24, hF: [26, 38], hB: [-8, 40], fF: [28, 0], fB: [-42, 0], sa: 96, sg: 40 },
    // fogo interior: sentado, a haste deitada no colo, respirando o calor de volta
    nvoMeditate: { hip: [0, -34], ln: 0, hd: 8, hF: [18, 30], hB: [12, 32], fF: [28, -6], fB: [-22, -4], sa: 2, sg: 54, glow: 0.6 },
    // a copa aberta de lado (vitória, garoa): nunca por cima da cabeça
    nvoOpenSide: { hip: [2, -84], ln: -6, hd: 6, hF: [30, 10], hB: [14, 34], fF: [22, 0], fB: [-20, 0], sa: -2, sg: 20, aux: 1 },
    nvoStand: { hip: [4, -86], ln: -4, hd: 8, hF: [-2, 18], hB: [10, 52], fF: [16, 0], fB: [-14, 0], sa: -116 },
    // torcendo o cabelo (entrada, gesto): as duas mãos juntas ao lado do ombro
    nvoWringPose: { hip: [6, -84], ln: -6, hd: 18, hF: [-4, 16], hB: [-18, 8], fF: [20, 0], fB: [-18, 0], sa: -120 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'nvoCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'nvoCrouch'], [4, 'nvoRise', 'o'], [20, 'nvoFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'nvoCrouch'], [4, { p: 'nvoRise', ln: -12 }, 'o'], [20, 'nvoFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'nvoFall'], [14, { p: 'nvoFall', hd: 4, fB: [-6, -10] }, 'sine']], blend: 5 },
    // segundo pulo: uma volta lenta, como gota que gira no ar
    jump2: { k: [[0, { p: 'nvoApex', gh: 0.4 }], [6, { p: 'nvoTuck', rot: 140 }, 'i2'], [12, { p: 'nvoTuck', rot: 300 }, 'o2'], [18, { p: 'nvoFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'nvoApex', gh: 0.4 }], [6, { p: 'nvoTuck', rot: -140 }, 'i2'], [12, { p: 'nvoTuck', rot: -300 }, 'o2'], [18, { p: 'nvoFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'nvoLand', sq: 0.82 }], [4, { p: 'nvoLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'nvoDash', gh: 1 }, 'o'], [10, { p: 'nvoDash', gh: 0.7 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'nvoHop', gh: 0.6 }, 'o'], [11, { p: 'nvoHop', gh: 0.2, aux: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'nvoAirDash', gh: 1 }], [3, { p: 'nvoAirDash', gh: 1 }, 'o'], [11, { p: 'nvoAirDash', gh: 0.5 }], [15, { p: 'nvoFall', gh: 0 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'nvoBrake', sq: 0.94 }], [5, { p: 'nvoBrake', hip: [-16, -62], sq: 1 }, 'o'], [11, 'ready', 'sine']], blend: 2 },
    // dissipado: uma pose só, segurada (o estado `parried` anda pela linha do tempo do `stagger`)
    nvoKneel: { k: [[0, { p: 'nvoKneel', sq: 0.9 }], [3, 'nvoKneel', 'o'], [40, { p: 'nvoKneel', hd: 30 }, 'sine']], blend: 2, hold: 3 },
    // gestos soltos (camada aditiva sobre a guarda)
    // gira a sombrinha fechada entre os dedos
    'fid.nvoTwirl': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [8, 6], sa: -90 }, 'o'], [12, { p: 'ready', hF: [10, 4], sa: 30 }, 'l'], [18, { p: 'ready', hF: [10, 4], sa: 150 }, 'l'],
        [24, { p: 'ready', hF: [8, 6], sa: 270 }, 'l'], [32, { p: 'ready', sa: 242 }, 'o'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // passa as contas da mala: a mão de trás sobe ao peito e desce conta a conta
    'fid.nvoBeads': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [10, 10], hd: 18 }, 'o'], [16, { p: 'ready', hB: [12, 16], hd: 20 }, 'sine'], [24, { p: 'ready', hB: [12, 22], hd: 20 }, 'sine'],
        [32, { p: 'ready', hB: [12, 28], hd: 18 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // torce a ponta do cabelo e ela pinga
    'fid.nvoWring': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [-18, 10], hd: 22, ln: -4 }, 'o'], [14, { p: 'ready', hB: [-20, 20], hd: 24 }, 'sine'], [20, { p: 'ready', hB: [-16, 12], hd: 24 }, 'sine'],
        [26, { p: 'ready', hB: [-20, 22], hd: 22 }, 'sine'], [38, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'nvoHitHi', hd: -12 }], [3, 'nvoHitHi', 'o'], [9, { p: 'nvoHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'nvoHitMid', ln: 22 }], [3, 'nvoHitMid', 'o'], [9, { p: 'nvoHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'nvoHitLow'], [3, { p: 'nvoHitLow', hip: [-8, -52], ln: 32 }, 'o'], [9, 'nvoHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: uma garoa fina cai num ponto, as gotas se juntam e ele condensa nela já de sombrinha fechada no ombro;
    // torce o cabelo
    intro: {
      k: [
        [0, { p: 'nvoCloud', hip: [0, -60], vis: 0 }], [24, { p: 'nvoCloud', hip: [0, -70], vis: 0 }], [40, { p: 'nvoKneel', vis: 0.45, gh: 1 }, 'o'],
        [56, { p: 'nvoStand', vis: 1, gh: 0.6 }, 'sine'], [70, { p: 'nvoStand', gh: 0 }, 'sine'],
        [80, 'nvoWringPose', 'o'], [88, { p: 'nvoWringPose', hB: [-22, 22] }, 'sine'], [96, { p: 'nvoWringPose', hB: [-16, 12] }, 'sine'], [104, { p: 'nvoWringPose', hB: [-22, 24] }, 'sine'],
        [118, 'nvoReady', 'o'], [132, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: abre a sombrinha de lado; a chuva para em volta dele e o 霧 se escreve nas gotas da borda (fx/nevoa.js)
    victory: {
      k: [[0, 'ready'], [10, { p: 'nvoAlert', aux: 0.2 }, 'o'], [22, { p: 'nvoOpenSide', aux: 1 }, 'snap'], [40, { p: 'nvoOpenSide', hd: 2 }, 'sine'], [70, { p: 'nvoOpenSide', hd: 14 }, 'sine'],
        [100, { p: 'nvoOpenSide', hd: 8 }, 'sine']],
      blend: 4,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // escaldado (acertos em Fervura): abana o corpo, as mãos espanando o vapor
  nvoScald: {
    k: [[0, { p: 'hitFwd', ln: 18, hF: [30, -20], hB: [26, -10] }], [3, { p: 'hitFwd', ln: 26, hF: [40, 10], hB: [10, -30] }, 'o'], [6, { p: 'hitFwd', ln: 22, hF: [20, -30], hB: [36, 6] }, 'sine'],
      [9, { p: 'hitFwd', ln: 26, hF: [40, 6], hB: [8, -28] }, 'sine'], [12, { p: 'hitFwd', ln: 20, hF: [22, -26], hB: [34, 4] }, 'sine'], [20, 'ready', 'sine']],
    blend: 1, hold: 12,
  },
  // cego na névoa (Cabelo de Névoa): esfrega os olhos
  nvoBlind: {
    k: [[0, { p: 'hit', ln: -10, hd: 20, hF: [16, -50], hB: [10, -48] }], [4, { p: 'hit', ln: -6, hd: 24, hF: [10, -54], hB: [16, -46] }, 'sine'], [8, { p: 'hit', ln: -10, hd: 20, hF: [18, -48], hB: [8, -50] }, 'sine'],
      [12, { p: 'hit', ln: -6, hd: 24, hF: [10, -54], hB: [16, -46] }, 'sine'], [14, { p: 'hit', ln: -8, hd: 22, hF: [16, -50], hB: [10, -48] }, 'sine']],
    loop: true, len: 14, blend: 2,
  },
  // encharcado (Goteira): dobra de joelhos debaixo da água despejada
  nvoDrench: {
    k: [[0, { p: 'hitFwd', ln: 30 }], [4, { p: 'kneel', ln: 34, hd: 26, sq: 0.94 }, 'o'], [14, { p: 'kneel', ln: 30, hd: 30, sq: 1 }, 'sine'], [24, { p: 'kneel', ln: 26, hd: 24 }, 'sine']],
    blend: 1, hold: 14,
  },
});

// parado na garoa: a respiração longa ondula o S (quadril e ombros em fases opostas) e a mão de trás sente as gotas
NVO_DEF.look.idleFn = (out, t) => {
  const w = Math.sin(t * 1.5);
  out[PX.ln] -= w * 1.8;
  out[PX['hip.0']] += Math.sin(t * 1.5 + Math.PI) * 1.6;
  out[PX.hd] += Math.sin(t * 1.5 - 0.8) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 3 + 0.6) * 1.8;
  out[PX['hB.0']] += Math.cos(t * 1.5) * 1.2;
  out[PX.sa] += Math.sin(t * 1.5 + 0.4) * 2.2;
};
