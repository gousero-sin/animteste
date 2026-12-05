// Punhos de Lava (MOTOR 4.5) — lutador de pedreira de vulcão cujos antebraços são magma vivo. Magma parado cria casca:
// quando ele para, o braço ESFRIA EM CROSTA de basalto, placa por placa; quando bate, a crosta QUEBRA no rival e o miolo
// derrama. Cada braço tem a sua crosta: a pergunta de todo instante é com qual punho bater.
// Peso-pesado de sumô: pés bem abertos, joelhos dobrados, tronco caído, punhos baixos. Cabeça raspada afundada entre os
// ombros, meia face de crosta com a fresta acesa no olho, torso nu cor de bronze com cicatrizes em rachadura, a TSUNA
// (corda grossa de palha do yokozuna) com o laço alto atrás e cinco lascas de obsidiana na frente, saiote de lona
// chamuscada (pano físico) e pés enfaixados até a canela.
// Mecânica (moves/lava.js): CROSTA E BRASA. Desenho em draw-lava.js e draw-lava-rig.js; perfil de movimento em
// draw-lava-motion.js; efeitos em fx/lava*.js; sons em audio/sfx-lava.js.
// CORPO E CAIXA: `ready` mantém hip [-5, -69], ln 12 e hd 10 ao pé da letra (a caixa de pé, hurtStand, sai só daí e
// do rig, e testes alheios usam os Punhos de Lava como alvo parado). A base de sumô mais funda é da vista (hooks.pre).
'use strict';

// braço e perna da pose nunca esticam por inteiro (o braço para em 63 de 66 e a perna em 89 de 92: membro reto não tem
// para que lado dobrar no corpo em cadeia); com o pé no chão, o quadril sobe o que for preciso para a perna caber.
// Toda pose declara brilho, giro e `aux` (o punho novo da Caldeira): senão a chave vaza para as seguintes
const BRS_ARM_MAX = 63, BRS_LEG_MAX = 89;
const BRS_POSE0 = { glow: 0, rot: 0, aux: 0 };
function brsFit(p) {
  const q = Object.assign({}, BRS_POSE0, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, BRS_LEG_MAX * BRS_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > BRS_LEG_MAX) q[f] = [q.hip[0] + dx / d * BRS_LEG_MAX, q.hip[1] + dy / d * BRS_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > BRS_ARM_MAX) q[h] = [q[h][0] / d * BRS_ARM_MAX, q[h][1] / d * BRS_ARM_MAX];
  }
  return q;
}
function brsPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = brsFit(lib[k]);
  return out;
}

const BRS_DEF = {
  id: 'lava',
  name: 'Punhos de Lava',
  short: 'LAVA',
  glyph: '炎',
  engine: 4.5,
  desc: 'Pesado, de perto. Braço parado esfria em crosta: é armadura, e o soco que a quebra bate mais e derrama uma poça. Braço em brasa gruda o rival, mas não protege nada. ↓ + especial assenta a crosta; ← + especial passa as placas de um braço para o outro.',
  // o corpo de rival de teste não muda (vida, andar, pulo, peso, recuos e o agachamento do pulo são os de antes)
  stats: {
    hp: 1030, walkF: 222, walkB: 192, run: 540,
    dashV: 950, dashF: 16, dashInv: [2, 7], bdashV: 770, bdashF: 18, bdashInv: [1, 8],
    jumpV: 1330, jump2V: 1060, jumpX: 290, airAccel: 2070, airMax: 310, jumpPre: 6,
    gravity: 3800, fallMax: 1850, maxJumps: 2, weight: 1.3,
    airDashes: 1, airDashV: 960, airDashF: 16, wallJumpX: 600,
  },
  // a manopla é o que dá o tamanho de punho às caixas; o desenho genérico dela fica desligado (lvOwn, chave lida pelo
  // desenho deste lutador até a integração trocar o nome)
  rig: { scale: 1.1, lw: 20, tw: 25, hr: 23, weapon: 'gauntlet', weaponCfg: { lvOwn: true } },
  look: {
    accent: '#ff6a1a', ghost: '#ffb23a', tint: '#ff5a14', glowRGB: '255,150,60',
    pumpArms: false,
    smear: 0.55, smearRGB: '255,110,30',
    // saiote de lona chamuscada com a barra em brasa (a tsuna e as pontas do laço são do aparelho)
    cloth: [
      { type: 'waist', brs: 'saiote', cols: 4, rows: 6, w: 42, len: 50, color: '#2a1a14', edge: '#ff5a14', line: 'rgba(13,10,9,0.55)', sheen: 'rgba(255,150,60,0.12)', tatter: 0.5, wind: 120, flare: 0.24, seed: 7 },
    ],
  },
  poses: brsPoses({
    // ---- guarda de sumô (o quadril, o tronco e a cabeça são os de sempre: a caixa de pé sai daqui) ----
    ready: { hip: [-5, -69], ln: 12, hd: 10, hF: [36, 50], hB: [16, 56], fF: [50, 0], fB: [-56, 0] },
    // defesa: afunda e cruza os antebraços na frente do peito (a crosta de escudo)
    guard: { hip: [-8, -62], ln: 20, hd: 16, hF: [40, -18], hB: [34, -2], fF: [48, 0], fB: [-58, 0] },
    // trote de touro: tronco deitado, cabeça erguida para ver, punhos baixos balançando
    run: { hip: [12, -70], ln: 40, hd: -16, hF: [26, 52], hB: [-14, 54], fF: [22, 0], fB: [-20, 0] },
    // ---- poses assinatura ----
    // alerta: o antebraço da frente sobe de escudo na frente do rosto, o punho de trás armado baixo
    brsAlert: { hip: [-8, -64], ln: 14, hd: 14, hF: [34, -30], hB: [-4, 46], fF: [48, 0], fB: [-60, 0] },
    // freada: crava o punho da frente no chão e ara um risco curto
    brsBrake: { hip: [2, -46], ln: 60, hd: -10, hF: [18, 60], hB: [-26, 40], fF: [56, 0], fB: [-46, 0] },
    // ---- ar: os ombros puxam e os punhos saem por último; ápice encolhido; queda com os punhos na frente ----
    brsRise: { hip: [0, -90], ln: 2, hd: -6, hF: [28, 54], hB: [8, 58], fF: [22, -30], fB: [-14, -12] },
    brsApex: { hip: [0, -88], ln: 30, hd: 10, hF: [26, 36], hB: [10, 44], fF: [28, -46], fB: [-6, -40] },
    brsFall: { hip: [0, -90], ln: -4, hd: 6, hF: [44, 42], hB: [28, 50], fF: [26, -14], fB: [-20, -4] },
    // pouso só nos pés, joelhos fundos (os punhos não tocam o piso)
    brsLand: { hip: [-2, -50], ln: 24, hd: 10, hF: [38, 40], hB: [18, 46], fF: [52, 0], fB: [-56, 0] },
    brsDash: { hip: [14, -62], ln: 42, hd: -14, hF: [34, 34], hB: [-26, 40], fF: [54, -4], fB: [-48, -8] },
    brsRecuo: { hip: [-12, -78], ln: -8, hd: 12, hF: [40, 6], hB: [24, 22], fF: [28, -14], fB: [-34, -22] },
    brsArDash: { hip: [0, -86], ln: 46, hd: -16, hF: [44, 18], hB: [-14, 34], fF: [-18, -38], fB: [-44, -26] },
    // ---- apanhando: o peso-pesado dobra, não voa ----
    brsHitAlto: { hip: [-12, -70], ln: -16, hd: -26, hF: [30, -10], hB: [10, 20], fF: [44, 0], fB: [-58, 0] },
    brsHitMeio: { hip: [0, -64], ln: 40, hd: 26, hF: [20, 44], hB: [2, 48], fF: [42, 0], fB: [-52, 0] },
    brsHitBaixo: { hip: [-8, -56], ln: 34, hd: 22, hF: [26, 46], hB: [6, 52], fF: [40, 0], fB: [-46, 0] },
    brsVoa: { hip: [0, -86], ln: -26, hd: -24, hF: [38, -34], hB: [18, -44], fF: [30, -24], fB: [8, -40] },
    brsDeitado: { hip: [0, -18], ln: -88, hd: -6, hF: [36, -18], hB: [-22, 6], fF: [72, -10], fB: [52, -28] },
    brsAjoelha: { hip: [-4, -46], ln: 22, hd: 8, hF: [40, 44], hB: [14, 48], fF: [30, 0], fB: [-36, 0] },
    brsTonto: { hip: [-2, -66], ln: 8, hd: 20, hF: [22, 52], hB: [-4, 56], fF: [30, 0], fB: [-34, 0] },
    brsCambaleia: { hip: [-14, -68], ln: -18, hd: -14, hF: [-4, 30], hB: [-34, 22], fF: [30, 0], fB: [-46, 0] },
    // ---- cenas ----
    // a pedra de crosta da entrada: encolhido de cócoras, abraçando os joelhos
    brsPedra: { hip: [0, -34], ln: 60, hd: 30, hF: [-10, 34], hB: [-22, 30], fF: [18, 0], fB: [-20, 0] },
    brsDePe: { hip: [0, -80], ln: 4, hd: -10, hF: [30, 50], hB: [8, 56], fF: [30, 0], fB: [-34, 0] },
    // braços abertos: as placas que sobram assentam (a crosta fecha do pulso ao cotovelo)
    brsAbre: { hip: [-4, -72], ln: 6, hd: -12, hF: [52, 16], hB: [-40, 20], fF: [48, 0], fB: [-54, 0], glow: 0.6 },
    // vitória: de cócoras, os punhos pousados no chão
    brsCocoras: { hip: [0, -40], ln: 56, hd: -6, hF: [14, 60], hB: [-4, 60], fF: [40, 0], fB: [-40, 0] },
  }),
  anims: {
    // o impulso: os punhos são os últimos a sair do chão
    prejump: { k: [[0, 'ready'], [6, { p: 'brsLand', hip: [-2, -54] }, 'o']], blend: 2 },
    jump: { k: [[0, 'brsLand'], [4, 'brsRise', 'o'], [20, { p: 'brsRise', hF: [30, 40], hB: [12, 46] }, 'sine']], blend: 1 },
    jumpB: { k: [[0, 'brsLand'], [4, { p: 'brsRise', ln: -10 }, 'o'], [20, { p: 'brsRise', ln: -6 }, 'sine']], blend: 1 },
    fall: { k: [[0, 'brsApex'], [12, 'brsFall', 'sine']], blend: 5 },
    // segundo pulo: sem mortal — encolhe e empurra o ar com os dois punhos para baixo
    jump2: { k: [[0, { p: 'brsApex', hF: [30, 10], hB: [16, 14] }], [5, { p: 'brsRise', hF: [36, 58], hB: [20, 60], glow: 0.6 }, 'snap'], [14, { p: 'brsRise', glow: 0.2 }, 'o'], [26, 'brsFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'brsApex', ln: 10 }], [5, { p: 'brsRise', ln: -14, hF: [36, 58], hB: [20, 60], glow: 0.6 }, 'snap'], [14, { p: 'brsRise', ln: -8, glow: 0.2 }, 'o'], [26, 'brsFall', 'sine']], blend: 1 },
    // pouso nos pés, joelhos fundos
    land: { k: [[0, { p: 'brsLand', sq: 0.82 }], [3, { p: 'brsLand', sq: 0.96 }, 'o'], [13, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'brsDash', gh: 0.45 }, 'o'], [11, { p: 'brsDash', gh: 0.3, hip: [18, -60] }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'brsRecuo', gh: 0.5 }, 'o'], [12, { p: 'brsRecuo', gh: 0.25 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'brsArDash', gh: 0.8 }], [3, { p: 'brsArDash', gh: 0.8, ln: 52 }, 'o'], [12, { p: 'brsArDash', gh: 0.35 }], [16, { p: 'brsFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'brsRecuo', gh: 0.7 }], [3, { p: 'brsRecuo', gh: 0.7, ln: -20 }, 'o'], [12, { p: 'brsRecuo', gh: 0.3 }], [16, { p: 'brsFall', gh: 0 }, 'sine']], blend: 1 },
    // freada (10 quadros): o punho da frente crava e ara; a fumarola passa por cima da cabeça (aparelho)
    brake: { k: [[0, { p: 'run', hip: [4, -64] }], [3, { p: 'brsBrake', glow: 0.5 }, 'o'], [7, { p: 'brsBrake', hip: [0, -48], glow: 0.3 }], [10, 'ready', 'sine']], blend: 2 },
    block: { k: [[0, 'guard']], blend: 3 },
    blockHit: { k: [[0, { p: 'guard', hip: [-16, -58], ln: 12, hd: 12 }], [4, { p: 'guard', hip: [-12, -60] }, 'o'], [14, 'guard', 'sine']], blend: 1 },
    parry: { k: [[0, { p: 'guard', ln: 8, hip: [2, -64] }], [3, { p: 'brsAlert', ln: 18, hip: [6, -64] }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'brsHitAlto', ln: -8, hd: -14 }], [4, { p: 'brsHitAlto', ln: -20, hd: -30 }, 'o'], [9, 'brsHitAlto'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'brsHitMeio', ln: 28 }], [4, { p: 'brsHitMeio', ln: 46, hd: 30 }, 'o'], [9, 'brsHitMeio'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'brsHitBaixo'], [4, { p: 'brsHitBaixo', hip: [-8, -50], ln: 40 }, 'o'], [9, 'brsHitBaixo'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    launch: { k: [[0, { p: 'brsVoa', ln: -10 }], [6, 'brsVoa', 'o'], [26, { p: 'brsVoa', rot: -40 }], [60, { p: 'brsVoa', rot: -90 }]], blend: 1 },
    airHit: { k: [[0, { p: 'brsVoa', ln: -36, hd: -30 }], [5, 'brsVoa', 'o'], [24, { p: 'brsVoa', rot: -30 }], [60, { p: 'brsVoa', rot: -80 }]], blend: 1 },
    wallSplat: { k: [[0, { p: 'brsHitMeio', sq: 0.88, ln: 50 }], [4, { p: 'brsVoa', rot: 16 }, 'o'], [30, { p: 'brsVoa', rot: -50 }]], blend: 1 },
    knockdown: { k: [[0, { p: 'brsDeitado', sq: 0.8 }], [4, { p: 'brsDeitado', sq: 1.04 }, 'o'], [9, 'brsDeitado', 'sine']], blend: 2 },
    getup: { k: [[0, 'brsDeitado'], [7, { p: 'brsAjoelha', ln: 34 }, 'o'], [15, 'brsAjoelha'], [24, 'ready', 'sine']], blend: 1 },
    tech: { k: [[0, { p: 'brsApex', rot: 0 }], [14, { p: 'brsApex', rot: -360 }, 'l'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'brsApex', rot: 0 }], [14, { p: 'brsApex', rot: 360 }, 'l'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'brsApex', rot: 0 }], [12, { p: 'brsApex', rot: -360 }, 'o2'], [20, { p: 'brsFall', rot: -360 }, 'sine']], blend: 1 },
    dizzy: { k: [[0, 'brsTonto'], [22, { p: 'brsTonto', ln: -6, hd: 28, hip: [-8, -64] }], [44, 'brsTonto']], loop: true, len: 44, blend: 4 },
    stagger: { k: [[0, { p: 'brsCambaleia', ln: -8 }], [6, { p: 'brsCambaleia', ln: -26, hd: -20 }, 'o'], [24, 'brsCambaleia'], [34, 'ready', 'sine']], blend: 1 },
    ko: { k: [[0, { p: 'brsVoa', ln: -16 }], [6, 'brsVoa', 'o'], [30, { p: 'brsVoa', rot: -50 }], [70, { p: 'brsVoa', rot: -100 }]], blend: 1 },
    koDown: { k: [[0, { p: 'brsDeitado', sq: 0.78 }], [5, { p: 'brsDeitado', sq: 1.05 }, 'o'], [12, 'brsDeitado', 'sine'], [80, { p: 'brsDeitado', hd: -12 }]], blend: 2 },
    timeLose: { k: [[0, 'ready'], [24, { p: 'brsAjoelha', ln: 30, hd: 24 }, 'sine']], blend: 4 },
    // ---- gestos soltos (camada aditiva sobre a guarda) ----
    // bate um punho no outro, duas vezes: caem lascas (com crosta) ou respinga (em brasa) — o aparelho escolhe
    'fid.brsKnock': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [40, 26], hB: [44, 30] }, 'o'], [11, { p: 'ready', hF: [34, 30], hB: [38, 34] }, 'snap'], [15, { p: 'ready', hF: [42, 24], hB: [46, 28] }, 'o'],
        [18, { p: 'ready', hF: [34, 30], hB: [38, 34] }, 'snap'], [26, { p: 'ready', hF: [38, 34], hB: [30, 40], hd: 16 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // rola o ombro de trás e o pescoço; a fumarola sopra
    'fid.brsRoll': {
      k: [[0, 'ready'], [10, { p: 'ready', ln: 6, hd: -4, hB: [4, 40] }, 'sine'], [20, { p: 'ready', ln: 16, hd: 22, hB: [20, 50] }, 'sine'], [30, { p: 'ready', ln: 8, hd: -10, hB: [6, 44] }, 'sine'],
        [42, { p: 'ready', hd: 14 }, 'sine'], [56, 'ready', 'sine']],
      blend: 4,
    },
    // raspa uma fresta do antebraço de trás com o polegar da mão da frente
    'fid.brsThumb': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [22, 38], hB: [30, 42], hd: 20 }, 'o'], [16, { p: 'ready', hF: [18, 42], hB: [30, 42], hd: 22 }, 'sine'], [22, { p: 'ready', hF: [24, 36], hB: [30, 42], hd: 22 }, 'sine'],
        [28, { p: 'ready', hF: [18, 42], hB: [30, 42], hd: 20 }, 'sine'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: uma pedra de crosta racha de dentro (aparelho), ele se levanta dela e as placas assentam nos braços
    intro: {
      k: [
        [0, { p: 'brsPedra', vis: 1 }], [30, { p: 'brsPedra', hd: 34 }, 'sine'], [40, { p: 'brsPedra', hip: [0, -36], ln: 54 }, 'snap'], [52, { p: 'brsPedra', hip: [0, -38], ln: 50, hd: 20 }, 'sine'],
        [66, { p: 'brsDePe', glow: 0.4 }, 'o'], [80, { p: 'brsAbre', glow: 0.9 }, 'o'], [92, { p: 'brsAbre', hF: [50, 24], hB: [-36, 28], glow: 1 }, 'sine'],
        [104, { p: 'brsAbre', hF: [48, 10], hB: [-42, 12], glow: 0.5 }, 'snap'], [124, { p: 'ready', glow: 0.2 }, 'o'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: de cócoras, pousa os punhos no chão e deixa encrostar até o ombro; a fumarola sobe reta
    victory: {
      k: [[0, 'ready'], [16, { p: 'brsCocoras', hd: 6 }, 'o'], [24, { p: 'brsCocoras', hip: [0, -38] }, 'snap'], [60, { p: 'brsCocoras', hd: -14 }, 'sine'], [120, { p: 'brsCocoras', hd: -22 }, 'sine']],
      blend: 3,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // Rachadura (LCD): o pé da frente afundou na fenda e ficou preso pelo tornozelo — o corpo tomba, os braços abanam
  brsSunk: {
    k: [[0, { p: 'hitLow', fF: [30, 18], hip: [-4, -56] }], [4, { p: 'hitLow', fF: [30, 22], hip: [-10, -52], ln: 20, hF: [40, -30], hB: [-20, -36] }, 'o'],
      [12, { p: 'hitLow', fF: [30, 22], hip: [-8, -54], ln: 26, hF: [34, -16], hB: [-26, -24] }, 'sine'], [20, { p: 'hitLow', fF: [30, 22], hip: [-10, -52], ln: 18, hF: [42, -28], hB: [-18, -34] }, 'sine']],
    loop: true, len: 20, blend: 1,
  },
  // pisou na poça dele: pula no lugar (10 quadros)
  brsScorch: {
    k: [[0, 'ready'], [2, { p: 'crouch', hip: [0, -60] }, 'o'], [5, { p: 'jumpRise', hip: [0, -98], fF: [16, -18], fB: [-14, -22], hF: [30, -20], hB: [-24, -10] }, 'o'], [10, 'ready', 'sine']],
    blend: 1,
  },
  // dobrado no ombro dele (Trator): de bruços, braços e pernas pendurados
  brsDobrado: {
    k: [[0, { p: 'lieFace', hip: [0, -30], ln: 84, hd: 30, hF: [24, 46], hB: [-4, 50], fF: [-40, 22], fB: [-30, 30], rot: 0 }], [10, { p: 'lieFace', hip: [0, -30], ln: 88, hd: 36, hF: [30, 44], hB: [2, 52], fF: [-46, 18], fB: [-34, 26], rot: 0 }, 'sine'],
      [20, { p: 'lieFace', hip: [0, -30], ln: 84, hd: 30, hF: [24, 46], hB: [-4, 50], fF: [-40, 22], fB: [-30, 30], rot: 0 }, 'sine']],
    loop: true, len: 20, blend: 2,
  },
  // preso no Abraço de Magma: braços colados ao corpo, os pés pendurados
  brsPreso: {
    k: [[0, { p: 'hit', hip: [0, -88], ln: -10, hd: -20, hF: [10, 30], hB: [-6, 34], fF: [14, -14], fB: [-10, -8] }], [8, { p: 'hit', hip: [0, -90], ln: -16, hd: -30, hF: [6, 32], hB: [-8, 36], fF: [20, -20], fB: [-16, -14] }, 'sine'],
      [16, { p: 'hit', hip: [0, -88], ln: -10, hd: -20, hF: [10, 30], hB: [-6, 34], fF: [14, -14], fB: [-10, -8] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
  // Bota-Fora: andando para trás de pé, tropeçando a cada tranco
  brsEmpurrado: {
    k: [[0, { p: 'hit', ln: -18, hd: -16, fF: [20, 0], fB: [-30, 0] }], [7, { p: 'hit', ln: -24, hd: -22, fF: [4, 0], fB: [-40, -12] }, 'sine'], [14, { p: 'hit', ln: -18, hd: -16, fF: [20, 0], fB: [-30, 0] }, 'sine']],
    loop: true, len: 14, blend: 1,
  },
  // na borda da caldeira: de joelhos
  brsJoelhos: { k: [[0, { p: 'kneel', ln: 26, hd: 20 }], [20, { p: 'kneel', ln: 32, hd: 28, hip: [-4, -42] }, 'sine'], [40, { p: 'kneel', ln: 26, hd: 20 }, 'sine']], loop: true, len: 40, blend: 3 },
  // suplex (Bate-Estaca): arqueado para trás, de cabeça para baixo
  brsArqueado: { k: [[0, { p: 'flyBack', ln: -60, hd: -40, rot: -90, hF: [30, -50], hB: [10, -56] }], [10, { p: 'flyBack', ln: -70, hd: -44, rot: -170, hF: [26, -54], hB: [6, -60] }, 'o']], blend: 1 },
});

// parado (vista 4.0): o peso troca de pé devagar e os ombros sobem e descem com a respiração pesada
BRS_DEF.look.idleFn = (out, t) => {
  out[PX['hip.0']] += Math.sin(t * 0.7) * 1.2;
  out[PX.ln] += Math.sin(t * 1.4) * 0.8;
  out[PX['hF.1']] += Math.sin(t * 1.4 + 0.4) * 1.4;
  out[PX['hB.1']] += Math.sin(t * 1.4 + 0.9) * 1.4;
};

CHAR_DEFS.lava = BRS_DEF;
