// 9. Carcereiro do Inferno (MOTOR 4.5, porte dos nove clássicos). Funcionário, não senhor do inferno: faz a ronda e
// conta as chaves. Alto e curvado, de ferro preto, ferrugem e latão; nada nele é laranja. A cabeça vai dentro de uma
// GAIOLA-CAPACETE de topo chato (o rosto queimado e dois olhos acesos atrás da grade); o ombro de trás é mais alto e
// leva uma ombreira-dobradiça de portão de cela, de onde sai um pescoço de ganso com a LANTERNA DE RONDA pendurada ao
// lado da cabeça. Avental de couro até a canela, saiote de tiras, botas de ponta de ferro. No quadril da frente, o
// MOLHO: um aro com três chaves grandes de latão, a única cor viva dele. O gancho vai na mão da frente (corrente
// enrolada no antebraço); a BOLA DE FERRO arrasta no chão atrás dele, presa à mão de trás.
// Mecânica (moves/infernal.js): a PENA. Ele bate para prender; o preso cumpre o prazo de perto, foge puxando (e leva
// o Tranco e fica sem defesa contra os lances de corrente) ou briga. Desenho em draw-infernal*.js; perfil de movimento
// em draw-infernal-motion.js; efeitos em fx/infernal*.js; sons em audio/sfx-infernal.js.
'use strict';

// toda pose declara as correntes (soltas: comprimento 0), o brilho, o giro e a portinhola da lanterna (aux): assim o
// ajuste de uma chave não vaza para as seguintes. Os membros passam pelo limite comum (limb-fit.js)
function crcPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({ cl: 0, bl: 0, glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const CRC_DEF = {
  id: 'infernal',
  name: 'Carcereiro do Inferno',
  short: 'INFERNO',
  glyph: '獄',
  engine: 4.5,
  desc: 'Prende o rival num grilhão: cada prisão lavra um ano na Pena e encurta a corrente. Perto dele o preso cumpre o prazo. Quem puxa a corrente para fugir leva tranco e fica sem defesa contra os lances de corrente. ↓ + pesado tranca a prisão com uma das três chaves.',
  stats: {
    hp: 1010, walkF: 232, walkB: 196, run: 555,
    dashV: 900, dashF: 17, dashInv: [2, 8], bdashV: 780, bdashF: 18, bdashInv: [1, 9],
    jumpV: 1280, jump2V: 960, jumpX: 320, airAccel: 2300, airMax: 340, jumpPre: 4,
    gravity: 3450, fallMax: 1650, maxJumps: 2, weight: 1.2,
    airDashes: 0, wallJumpX: 600,
  },
  rig: { scale: 1.06, weapon: 'chains', lw: 17, tw: 21, hr: 21 },
  look: {
    accent: '#c79a3a', ghost: '#8d8a92', tint: '#6c6a74', glowRGB: '226,190,110',
    smear: 0.85, smearRGB: '120,110,104',
    crc: {
      iron: '#1b1c20', ironHi: '#6c6a74', ironMid: '#34353c', rust: '#7a3b1e', leather: '#3a1c12', leatherHi: '#5a2f1f', leatherDeep: '#24100a',
      skin: '#6f6a66', skinDeep: '#4b4744', brass: '#c79a3a', brassHi: '#f0d488', brassDeep: '#7d5a17', glass: '#d9c08a', ember: '#d8432c', ink: '#0b0a0c', cold: '#dfe6ee',
    },
    // gancho (mão da frente) e bola (mão de trás). A da bola é comprida de propósito: a bola arrasta no chão atrás dele
    chains: { hook: { hang: 62, links: 18 }, ball: { hang: 108, links: 12 } },
    // o pano é só a física; o couro (com contorno de tinta e fio de luz) é desenhado em draw-infernal.js. Couro pesado:
    // vento baixo e gravidade alta (o avental e o saiote voavam para trás como tiras soltas ao andar)
    cloth: [
      { type: 'strip', crc: 'strapA', bone: ['sh', 'hip'], at: 0.12, cols: 2, rows: 4, w: 9, len: 34, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 110, lift: 0.3, flare: 0.6, grav: 900, layer: 'back', seed: 17 },
      { type: 'strip', crc: 'strapB', bone: ['sh', 'hip'], at: 0.5, cols: 2, rows: 4, w: 9, len: 30, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 110, lift: 0.3, flare: 0.6, grav: 900, layer: 'back', seed: 19 },
      { type: 'waist', crc: 'skirt', cols: 4, rows: 6, w: 44, len: 64, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.8, wind: 40, lift: 0.15, flare: 0.15, grav: 2000, layer: 'back', seed: 23 },
      { type: 'strip', crc: 'apron', bone: ['hip', 'neck'], at: 0.06, cols: 3, rows: 7, w: 34, len: 96, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0.25, wind: 30, lift: 0.1, flare: 0.2, grav: 2400, layer: 'front', seed: 29 },
    ],
  },
  poses: crcPoses({
    // guarda de ronda: alto e curvado, o gancho pendurado da mão da frente, a mão de trás baixa segurando a corrente da
    // bola (que fica no chão atrás dele)
    ready: { hip: [-4, -78], ln: 15, hd: 0, hF: [30, 26], hB: [-24, 40], fF: [34, 0], fB: [-36, 0] },
    // defesa: os dois antebraços de ferro cruzados na frente da gaiola
    guard: { hip: [-8, -74], ln: 4, hd: 6, hF: [34, -22], hB: [30, -6], fF: [36, 0], fB: [-40, 0] },
    // marcha forçada: a bola sobe para o ombro de trás e o gancho vai à frente
    run: { hip: [8, -78], ln: 25, hd: -4, hF: [42, 8], hB: [-16, -30], fF: [22, 0], fB: [-22, 0], bl: 28, ba: -150 },
    crcReady: { hip: [-4, -78], ln: 16, hd: 0, hF: [32, 24], hB: [-26, 40], fF: [34, 0], fB: [-36, 0] },
    // alerta: ergue a lanterna com a mão de trás e olha o rival pela grade
    crcLampUp: { hip: [-8, -80], ln: 6, hd: 2, hF: [36, 6], hB: [-10, -46], fF: [36, 0], fB: [-38, 0], aux: 0.35, glow: 0.2 },
    // com alguém preso: a mão de trás fechada na corrente do cinturão
    crcHold: { hip: [-8, -76], ln: 8, hd: 4, hF: [34, 12], hB: [14, 34], fF: [36, 0], fB: [-40, 0] },
    // freada: larga a bola como âncora e gira meio corpo em volta dela
    crcBrake: { hip: [-16, -64], ln: -12, hd: 10, hF: [40, -6], hB: [-30, 30], fF: [52, 0], fB: [-22, 0], bl: 72, ba: 104 },
    // ---- locomoção ----
    crcCrouch: { hip: [-2, -54], ln: 26, hd: 8, hF: [32, 30], hB: [-12, 40], fF: [34, 0], fB: [-34, 0] },
    // sobe com as duas correntes na vertical
    crcRise: { hip: [0, -92], ln: 4, hd: -4, hF: [22, -30], hB: [-20, -34], fF: [16, -30], fB: [-12, -12] },
    crcApex: { hip: [0, -90], ln: 10, hd: 6, hF: [36, -8], hB: [-34, -12], fF: [22, -40], fB: [-8, -30] },
    // a bola desce primeiro e o puxa: o braço de trás esticado para baixo, o corpo atrás dela
    crcFall: { hip: [0, -90], ln: -10, hd: 10, hF: [30, -34], hB: [-8, 60], fF: [20, -14], fB: [-18, -4], bl: 84, ba: 92 },
    crcLand: { hip: [-4, -50], ln: 30, hd: 8, hF: [38, 30], hB: [-18, 42], fF: [36, 0], fB: [-40, 0] },
    crcDash: { hip: [12, -66], ln: 34, hd: -6, hF: [46, 8], hB: [-40, 22], fF: [46, 0], fB: [-52, -6] },
    crcHop: { hip: [-10, -80], ln: -10, hd: 10, hF: [34, 2], hB: [-22, 24], fF: [28, -10], fB: [-24, -16] },
    // pulo duplo: arremessa a bola para cima e é levado por ela
    crcTossW: { hip: [0, -86], ln: 14, hd: 8, hF: [26, 10], hB: [-24, 30], fF: [18, -26], fB: [-10, -14], bl: 60, ba: 110 },
    crcToss: { hip: [0, -92], ln: -8, hd: -10, hF: [24, 20], hB: [-4, -62], fF: [10, -8], fB: [-8, -2], bl: 98, ba: -92 },
    // ---- apanhando: o ferro é que sofre, o corpo dobra pouco ----
    crcHitHi: { hip: [-10, -80], ln: -18, hd: -22, hF: [30, 26], hB: [-36, 18], fF: [32, 0], fB: [-38, 0] },
    crcHitMid: { hip: [-14, -68], ln: 36, hd: 20, hF: [16, 40], hB: [-8, 44], fF: [32, 0], fB: [-42, 0] },
    crcHitLow: { hip: [-6, -60], ln: 28, hd: 6, hF: [40, 22], hB: [-30, 26], fF: [18, -12], fB: [-42, 0] },
    // ---- cenas e gestos ----
    crcStand: { hip: [0, -86], ln: 8, hd: 2, hF: [14, 56], hB: [-12, 56], fF: [14, 0], fB: [-14, 0] },
    // a chave na argola do cinturão (Trancar, entrada)
    crcTurnKeyW: { hip: [-4, -76], ln: 18, hd: 22, hF: [20, 40], hB: [-14, 34], fF: [34, 0], fB: [-36, 0] },
    crcTurnKey: { hip: [-2, -74], ln: 22, hd: 26, hF: [10, 50], hB: [-16, 30], fF: [34, 0], fB: [-36, 0], glow: 0.4 },
    // conta as chaves com o polegar, olhando para baixo
    crcCount: { hip: [-4, -78], ln: 18, hd: 26, hF: [22, 46], hB: [-16, 36], fF: [34, 0], fB: [-36, 0] },
    // risca um palito na própria manilha com a ponta do gancho
    crcTallyA: { hip: [-4, -78], ln: 14, hd: 20, hF: [10, 26], hB: [22, 22], fF: [34, 0], fB: [-36, 0] },
    crcTallyB: { hip: [-4, -78], ln: 14, hd: 20, hF: [18, 36], hB: [22, 22], fF: [34, 0], fB: [-36, 0] },
    // dá a volta da corrente no antebraço
    crcWrapA: { hip: [-4, -78], ln: 12, hd: 10, hF: [38, -8], hB: [-16, 36], fF: [34, 0], fB: [-36, 0], cl: 30, ca: 150 },
    crcWrapB: { hip: [-4, -78], ln: 12, hd: 10, hF: [30, 16], hB: [-16, 36], fF: [34, 0], fB: [-36, 0], cl: 30, ca: -30 },
    // de costas, indo embora (vitória)
    crcAway: { hip: [-2, -84], ln: 6, hd: 4, hF: [16, 50], hB: [-14, 46], fF: [16, 0], fB: [-18, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'crcCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'crcCrouch'], [5, 'crcRise', 'o'], [22, 'crcApex', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'crcCrouch'], [5, { p: 'crcRise', ln: -10 }, 'o'], [22, { p: 'crcApex', ln: -4 }, 'sine']], blend: 1 },
    fall: { k: [[0, 'crcApex'], [10, 'crcFall', 'sine'], [26, { p: 'crcFall', hd: 14 }, 'sine']], blend: 5 },
    // segundo pulo, sem cambalhota: a bola sobe e o leva
    jump2: { k: [[0, { p: 'crcTossW', gh: 0.3 }], [4, { p: 'crcToss', gh: 0.6 }, 'snap'], [12, { p: 'crcToss', hip: [0, -94], gh: 0.3 }, 'sine'], [22, { p: 'crcApex', gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'crcTossW', gh: 0.3 }], [4, { p: 'crcToss', ln: -16, gh: 0.6 }, 'snap'], [12, { p: 'crcToss', ln: -12, hip: [0, -94], gh: 0.3 }, 'sine'], [22, { p: 'crcApex', gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'crcLand', sq: 0.9 }], [5, { p: 'crcLand', sq: 1 }, 'o'], [15, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'crcDash', gh: 0.7 }, 'o'], [12, { p: 'crcDash', gh: 0.5 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'crcHop', gh: 0.5 }, 'o'], [12, { p: 'crcHop', gh: 0.2 }], [18, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    brake: { k: [[0, { p: 'crcBrake', sq: 0.95 }], [5, { p: 'crcBrake', hip: [-20, -60], sq: 1 }, 'o'], [11, 'crcReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    hitHigh: { k: [[0, { p: 'crcHitHi', hd: -10 }], [3, 'crcHitHi', 'o'], [9, { p: 'crcHitHi', hd: -16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'crcHitMid', ln: 22 }], [3, 'crcHitMid', 'o'], [9, { p: 'crcHitMid', hd: 14 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'crcHitLow'], [3, { p: 'crcHitLow', hip: [-8, -54], ln: 34 }, 'o'], [9, 'crcHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // ---- gestos soltos (camada aditiva sobre a guarda) ----
    // conta as chaves com o polegar: três toques
    'fid.crcKeys': {
      k: [[0, 'ready'], [10, 'crcCount', 'o'], [16, { p: 'crcCount', hF: [24, 44] }, 'snap'], [22, 'crcCount', 'o'], [28, { p: 'crcCount', hF: [24, 44] }, 'snap'], [34, 'crcCount', 'o'],
        [40, { p: 'crcCount', hF: [24, 44] }, 'snap'], [50, { p: 'crcCount', hd: 18 }, 'sine'], [64, 'ready', 'sine']],
      blend: 3,
    },
    // risca um palito na própria manilha com o gancho
    'fid.crcTally': {
      k: [[0, 'ready'], [12, 'crcTallyA', 'o'], [20, 'crcTallyA'], [24, 'crcTallyB', 'snap'], [34, { p: 'crcTallyB', hd: 14 }, 'sine'], [50, 'ready', 'sine']],
      blend: 3,
    },
    // dá duas voltas da corrente no antebraço
    'fid.crcChain': {
      k: [[0, 'ready'], [8, 'crcWrapA', 'o'], [14, 'crcWrapB', 'sine'], [20, 'crcWrapA', 'sine'], [26, 'crcWrapB', 'sine'], [34, { p: 'ready', hF: [34, 20] }, 'o'], [46, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: a grade de cela sobe do chão (efeito); ele passa por ela, vira, tranca com uma chave e pendura o molho
    intro: {
      k: [
        [0, { p: 'crcStand', hip: [-150, -86], vis: 0 }], [24, { p: 'crcStand', hip: [-150, -86], vis: 0 }], [34, { p: 'crcStand', hip: [-150, -86], vis: 1 }, 'o'],
        [50, { p: 'run', hip: [-96, -78], ln: 10 }, 'sine'], [68, { p: 'ready', hip: [-40, -78] }, 'sine'], [80, { p: 'crcStand', hip: [-14, -84] }, 'o'],
        [90, { p: 'crcTurnKeyW', hip: [-10, -78], turn: 1 }, 'sine'], [100, { p: 'crcTurnKey', hip: [-10, -76], turn: 1 }, 'snap'], [110, { p: 'crcTurnKey', hip: [-10, -76], turn: 1, hF: [14, 46] }, 'sine'],
        [122, { p: 'crcCount', hip: [-4, -78], turn: 0 }, 'sine'], [134, 'crcReady', 'o'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: risca um palito na manilha, vira as costas e sai; a grade bate atrás dele (efeito)
    victory: {
      k: [[0, 'ready'], [12, 'crcTallyA', 'o'], [22, 'crcTallyA'], [26, 'crcTallyB', 'snap'], [40, { p: 'crcTallyB', hd: 10 }, 'sine'],
        [56, { p: 'crcAway', turn: 1 }, 'sine'], [78, { p: 'crcAway', turn: 1, hip: [-30, -84], fF: [10, 0], fB: [-44, 0] }, 'sine'], [110, { p: 'crcAway', turn: 1, hip: [-52, -84], hd: 10 }, 'sine']],
      blend: 4,
    },
  },
};
CHAR_DEFS.infernal = CRC_DEF;

// reações do rival nos golpes e combos do Carcereiro (valem para o elenco inteiro; só poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // pendurado pelo pulso numa argola de ferro: o corpo pende reto, um braço para cima, e balança devagar
  crcHeld: {
    k: [[0, { p: 'stand', rot: 0, hip: [0, -86], ln: 8, hd: 18, hF: [6, -62], hB: [-8, 46], fF: [10, -4], fB: [-10, -2] }],
      [20, { p: 'stand', rot: 0, hip: [0, -86], ln: -6, hd: 10, hF: [6, -62], hB: [-14, 44], fF: [20, -6], fB: [0, -2] }, 'sine'],
      [40, { p: 'stand', rot: 0, hip: [0, -86], ln: 8, hd: 18, hF: [6, -62], hB: [-8, 46], fF: [10, -4], fB: [-10, -2] }, 'sine']],
    loop: true, len: 40, blend: 3,
  },
  // a bola rolou por cima dos pés: pula num pé só, segurando o outro
  crcHop: {
    k: [[0, { p: 'hit', hip: [-4, -84], ln: 14, hd: 10, hF: [30, 30], hB: [16, 36], fF: [22, -34], fB: [-6, 0] }], [5, { p: 'hit', hip: [-4, -96], ln: 8, hd: 4, hF: [30, 26], hB: [16, 32], fF: [24, -38], fB: [-6, -10] }, 'o'],
      [10, { p: 'hit', hip: [-4, -84], ln: 14, hd: 10, hF: [30, 30], hB: [16, 36], fF: [22, -34], fB: [-6, 0] }, 'i2']],
    loop: true, len: 10, blend: 2,
  },
  // rodado como pião pela corrente atravessada no peito
  crcSpin: {
    k: [[0, { p: 'stagger', turn: 0, ln: 6, hF: [40, -6], hB: [-40, -2] }], [6, { p: 'stagger', turn: 1, ln: -6, hF: [44, -10], hB: [-44, -6] }, 'l'], [12, { p: 'stagger', turn: 2, ln: 6, hF: [40, -6], hB: [-40, -2] }, 'l']],
    loop: true, len: 12, blend: 2,
  },
  // tapa de molho de chaves: a cabeça vai para um lado e para o outro
  crcSlap: {
    k: [[0, { p: 'hit', ln: -10, hd: -26 }], [4, { p: 'hit', ln: -18, hd: -34 }, 'o'], [8, { p: 'hit', ln: -6, hd: 20 }, 'snap'], [14, { p: 'hit', ln: -12, hd: 10 }, 'sine']],
    loop: true, len: 14, blend: 1,
  },
  // levado de costas no chão, fisgado pelo tornozelo
  crcDragged: {
    k: [[0, { p: 'lie', hip: [0, -14], hF: [-36, 10], hB: [-50, 4], fF: [44, -34], fB: [30, 0] }], [8, { p: 'lie', hip: [0, -18], hF: [-40, 4], hB: [-54, 10], fF: [46, -38], fB: [28, -2] }, 'sine'],
      [16, { p: 'lie', hip: [0, -14], hF: [-36, 10], hB: [-50, 4], fF: [44, -34], fB: [30, 0] }, 'sine']],
    loop: true, len: 16, blend: 2,
  },
});

// respiração pesada: os ombros sobem e descem devagar; a mão da frente pesa o gancho; a de trás quase não se mexe (o
// ferro é que atrasa: as correntes balançam no aparelho físico)
CRC_DEF.look.idleFn = (out, t) => {
  out[PX['hip.1']] += Math.sin(t * 1.16) * 1.3;
  out[PX.ln] += Math.sin(t * 1.16 - 0.5) * 1.1;
  out[PX.hd] += Math.sin(t * 0.58 + 0.8) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 1.16 + 1.2) * 1.8;
  out[PX['hF.0']] += Math.sin(t * 0.7) * 1.4;
};
