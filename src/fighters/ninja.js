// 5. Ninja da Sombra — motor 4.0 (Kairos). O mais rápido: teleporte curto, clones de sombra, kunais, combos longos e
// vida baixa. O corpo é o traço preto do boneco; a identidade está nos detalhes (desenho em draw-ninja.js): kunais na
// mão, no cinto e no coldre, shuriken, máscara e faixa da testa com placa, cachecol, ataduras e perneiras. As pontas
// da faixa da testa, o cachecol e a faixa da cintura são pano físico; a ponta solta da atadura é corda.
//
// POSES. Postura baixa e compacta: joelhos sempre dobrados, o pé de trás na ponta, o peso em cima da perna da frente.
// A kunai fica em empunhadura invertida (a lâmina sai do lado do dedo mínimo e corre junto ao antebraço): `swa` entre
// 40 e 180 com o braço à frente. Nos cortes ela varre por baixo do punho; nas estocadas a kunai gira na mão e vira
// para a frente (swa perto de 0), e o giro aparece entre as chaves. Os especiais de sombra começam num selo de mão
// (ninjutsu): `nSeal` (tigre), `nSealX` (cruz, do clone), `nSealLow` (agachado, do teleporte) e `nSealOne` (uma mão,
// da substituição).
'use strict';

// toda pose do ninja mostra a kunai (sw 1) e nenhum membro fica totalmente esticado (no corpo em cadeia, membro
// esticado gira sozinho nas pausas longas): braço até 63, perna até 88 (com o pé no chão, o quadril sobe o que faltar)
const NJ_ARM_MAX = 63, NJ_LEG_MAX = 88;
function njFit(p) {
  const q = Object.assign({ sw: 1 }, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, NJ_LEG_MAX * NJ_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > NJ_LEG_MAX) q[f] = [q.hip[0] + dx / d * NJ_LEG_MAX, q.hip[1] + dy / d * NJ_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > NJ_ARM_MAX) q[h] = [q[h][0] / d * NJ_ARM_MAX, q[h][1] / d * NJ_ARM_MAX];
  }
  return q;
}
function njPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = njFit(lib[k]);
  return out;
}

CHAR_DEFS.ninja = {
  id: 'ninja',
  engine: 4,
  name: 'Ninja da Sombra',
  short: 'SOMBRA',
  glyph: '影',
  desc: 'O mais rápido. Teleporte, clones de sombra, kunais e combos longos — mas pouca vida.',
  stats: {
    hp: 930, walkF: 348, walkB: 288, run: 830,
    dashV: 1340, dashF: 14, dashInv: [1, 10], bdashV: 1100, bdashF: 16, bdashInv: [1, 12],
    jumpV: 1420, jump2V: 1240, jumpX: 390, airAccel: 3220, airMax: 450, jumpPre: 2,
    gravity: 3450, fallMax: 1700, maxJumps: 3, weight: 0.9,
    airDashes: 2, airDashV: 1260, airDashF: 12, airDashInv: [1, 7], wallJumpX: 720,
  },
  rig: { scale: 0.94, lw: 14, tw: 15, hr: 21, weapon: 'dagger', swordLen: 50 },
  look: {
    accent: '#16c79a', ghost: '#1f5c4e', tint: '#16c79a', glowRGB: '40,230,180',
    pumpArms: false,
    smear: 1, smearRGB: '40,230,180',
    // pano físico: o cachecol, as duas pontas da faixa da testa e as pontas da faixa da cintura
    cloth: [
      { type: 'strip', bone: ['hip', 'neck'], at: 0.93, cols: 2, rows: 9, w: 16, len: 100, color: '#0f2b27', edge: '#2fd1a8', sheen: 'rgba(150,255,220,0.22)', tatter: 0.12, flare: 0.1, wind: 520, lift: 1.1, grav: 720, layer: 'back', seed: 5 },
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 9, w: 10, len: 104, flare: -0.3, color: '#16c79a', edge: '#0b5e4a', wind: 900, lift: 1.3, grav: 430, layer: 'back', seed: 9 },
      { type: 'strip', bone: ['neck', 'head'], at: 1, cols: 2, rows: 8, w: 8, len: 78, flare: -0.3, color: '#11a882', edge: '#0b5e4a', wind: 980, lift: 1.4, grav: 400, layer: 'back', seed: 17 },
      { type: 'strip', bone: ['hip', 'neck'], at: 0.12, cols: 2, rows: 6, w: 11, len: 54, flare: -0.3, color: '#102824', edge: '#38e4b8', wind: 300, layer: 'back', seed: 3 },
    ],
  },
  poses: njPoses({
    // guarda: agachado e enrolado como mola (quadril, inclinação e cabeça iguais aos de antes: a caixa do corpo em pé
    // sai deles e não muda), o pé de trás na ponta; a kunai invertida na altura do queixo, a lâmina
    // descendo pelo antebraço; a mão de trás meio aberta na frente do peito, pronta para o selo
    ready: { hip: [-8, -66], ln: 22, hd: -8, hF: [30, -16], hB: [12, 2], fF: [40, 0], fB: [-46, -3], swa: 112 },
    // defesa: mais baixo ainda, os antebraços em X na frente do rosto, a lâmina de pé protegendo a cabeça
    guard: { hip: [-12, -60], ln: 8, hd: 10, hF: [22, -34], hB: [28, -10], fF: [44, 0], fB: [-48, -3], swa: 96 },
    // corrida de ninja: tronco quase deitado, a cabeça erguida olhando à frente, os dois braços esticados para trás e
    // a kunai deitada junto ao braço
    run: { hip: [14, -60], ln: 52, hd: -34, hF: [-46, 22], hB: [-58, 6], swa: 176 },
    // ---- selos de mão (ninjutsu) ----
    // tigre: as mãos juntas na frente do queixo, a kunai de pé entre elas, a cabeça baixa
    nSeal: { hip: [-4, -66], ln: 6, hd: 12, hF: [16, -24], hB: [12, -22], fF: [36, 0], fB: [-40, -3], swa: -92 },
    // cruz (clone): os dedos cruzados na frente do rosto, cotovelos abertos
    nSealX: { hip: [-6, -64], ln: 2, hd: 4, hF: [12, -40], hB: [22, -34], fF: [42, 0], fB: [-44, -3], swa: -120 },
    // agachado (teleporte): quase sentado nos calcanhares, o selo colado no queixo
    nSealLow: { hip: [-6, -46], ln: 24, hd: 10, hF: [20, -18], hB: [14, -16], fF: [34, 0], fB: [-40, -6], swa: -96 },
    // uma mão (substituição): a mão de trás sobe num selo, a kunai fica baixa e para trás, escondida
    nSealOne: { hip: [-8, -62], ln: 10, hd: 8, hF: [-6, 34], hB: [18, -30], fF: [40, 0], fB: [-46, -3], swa: 168 },
    // embainhar: a kunai gira e entra na faixa das costas, a outra mão desce aberta
    nSheath: { hip: [-6, -70], ln: 12, hd: 14, hF: [-18, 24], hB: [16, 18], fF: [36, 0], fB: [-42, -3], swa: 200 },
    // reverência de vitória: um joelho quase no chão, a mão de trás em selo, a cabeça baixa
    nBow: { hip: [-4, -42], ln: 18, hd: 20, hF: [-10, 30], hB: [16, -20], fF: [34, 0], fB: [-36, -2], swa: 190 },
    // reações
    nHitHigh: { hip: [-14, -66], ln: -30, hd: -26, hF: [-22, -28], hB: [-8, -34], fF: [30, 0], fB: [-44, -3], swa: 220 },
    nHitMid: { hip: [4, -60], ln: 44, hd: 24, hF: [14, 30], hB: [-4, 34], fF: [30, 0], fB: [-36, -3], swa: 150 },
    nHitLow: { hip: [-8, -50], ln: 30, hd: 18, hF: [30, 28], hB: [2, 40], fF: [32, 0], fB: [-30, -4], swa: 120 },
    nBlockHit: { hip: [-20, -56], ln: -4, hd: 14, hF: [18, -32], hB: [26, -8], fF: [36, 0], fB: [-52, -3], swa: 96 },
    nKipUp: { hip: [0, -40], ln: -40, hd: -10, hF: [-30, -24], hB: [-40, -10], fF: [40, -40], fB: [26, -30], swa: 160 },
    nRoll: { hip: [0, -60], ln: 60, hd: 30, hF: [20, 30], hB: [10, 34], fF: [20, -36], fB: [0, -30], swa: 150 },
    // aparo: a lâmina invertida sobe na frente do rosto e desvia o golpe para fora; a mão de trás já engatilha
    nParry: { hip: [-2, -62], ln: 16, hd: 0, hF: [38, -36], hB: [14, -6], fF: [44, 0], fB: [-46, -3], swa: 66 },
    // desequilibrado (golpe aparado): o braço da kunai foi jogado para trás e o peso caiu no pé de trás
    nStagger: { hip: [-16, -62], ln: -16, hd: -2, hF: [-30, -30], hB: [-20, 22], fF: [30, 0], fB: [-48, -3], swa: 220 },
    // tonto (guarda quebrada): os joelhos cedem, a cabeça pende e a kunai fica pendurada
    nDizzy: { hip: [-4, -58], ln: 22, hd: 24, hF: [14, 40], hB: [-6, 44], fF: [30, 0], fB: [-34, -2], swa: 150 },
    // derrota no tempo: um joelho no chão, ofegante, a ponta da kunai apoiada no chão
    nDefeat: { hip: [-4, -40], ln: 34, hd: 26, hF: [30, 40], hB: [8, 42], fF: [34, 0], fB: [-36, -2], swa: 96 },
  }),
  anims: {
    land: { k: [[0, { p: 'squat', sq: 0.9 }], [3, { sq: 0.98 }], [8, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'run', gh: 1 }, 'o'], [10, { gh: 0.9 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    // entrada: cai do alto já num selo, some, reaparece com um corte e volta à guarda
    intro: {
      k: [[0, { p: 'nSealLow', vis: 0 }], [30, { p: 'nSealLow', vis: 0 }], [32, { p: 'nSealLow', vis: 1, gh: 1 }], [52, { p: 'nSeal', gh: 0 }, 'o'], [70, { p: 'nSealX' }, 'o'],
        [84, 'nSlash1W', 'o'], [88, { p: 'nSlash1', gh: 0.6 }, 'snap'], [104, { p: 'nSlash1F', gh: 0 }, 'o'], [140, 'ready', 'sine']],
      blend: 1,
    },
    // vitória: gira a kunai, embainha nas costas e fica num joelho, em selo
    victory: { k: [[0, 'ready'], [10, { p: 'nSlash1W', swa: 150 }, 'o'], [22, { p: 'nSheath', swa: 510 }, 'o'], [44, { p: 'nBow' }, 'o'], [90, { p: 'nBow', hd: 26 }, 'sine']], blend: 3 },
    // reações: o corpo baixo dobra e volta a enrolar como mola (só desenho; a hurtbox de quem apanha não vem da pose)
    hitHigh: { k: [[0, { p: 'nHitHigh', ln: -12, hd: -8 }], [4, { p: 'nHitHigh' }, 'o'], [9, { p: 'nHitHigh', ln: -24, hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'nHitMid', ln: 28, hd: 10 }], [4, { p: 'nHitMid' }, 'o'], [9, { p: 'nHitMid', ln: 38 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'nHitLow'], [4, { p: 'nHitLow', hip: [-10, -44], ln: 38 }, 'o'], [9, 'nHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    blockHit: { k: [[0, 'nBlockHit'], [3, { p: 'nBlockHit', hip: [-16, -57] }, 'o'], [12, 'guard', 'sine']], blend: 1 },
    // levanta com um salto de costas (kip-up) e cai já agachado
    getup: { k: [[0, 'lie'], [6, { p: 'nKipUp', rot: -20 }, 'o'], [13, { p: 'nRoll', rot: 0, hip: [0, -56] }, 'o'], [18, { p: 'nLandLow' }, 'o'], [24, 'ready', 'sine']], blend: 1 },
    tech: { k: [[0, { p: 'nRoll', rot: 0 }], [14, { p: 'nRoll', rot: -360 }, 'l'], [18, { p: 'nLandLow', rot: -360 }, 'o'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'nRoll', rot: 0 }], [14, { p: 'nRoll', rot: 360 }, 'l'], [18, { p: 'nLandLow', rot: 360 }, 'o'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    // aparo: a kunai desvia na frente do rosto e volta à guarda baixa a tempo da punição (o estado dura 10 quadros)
    parry: { k: [[0, { p: 'nParry', ln: 4, gh: 0.5 }], [3, { p: 'nParry', hip: [4, -62], gh: 0 }, 'snap'], [8, 'ready', 'o'], [12, 'ready', 'sine']], blend: 1 },
    // recuperação no ar: mortal grupado para trás e abre na guarda aérea
    airRecover: { k: [[0, { p: 'nFlipT', rot: 0 }], [12, { p: 'nFlipT', rot: -360 }, 'o2'], [20, { p: 'nAirReady', rot: -360 }, 'sine']], blend: 1 },
    // golpe aparado: mesmos quadros da genérica (o estado lê o comprimento dela)
    stagger: { k: [[0, { p: 'nStagger', ln: -6 }], [5, { p: 'nStagger', ln: -24, hd: -10 }, 'o'], [24, 'nStagger'], [34, 'ready', 'sine']], blend: 1 },
    dizzy: { k: [[0, 'nDizzy'], [22, { p: 'nDizzy', ln: 12, hd: 32, hip: [-10, -56] }], [44, 'nDizzy']], loop: true, len: 44, blend: 4 },
    timeLose: { k: [[0, 'ready'], [20, { p: 'nDefeat' }, 'sine'], [60, { p: 'nDefeat', ln: 40, hd: 30 }, 'sine']], blend: 4 },
  },
};
