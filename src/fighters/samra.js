// Samra, a Senhora das Dunas (MOTOR 5.0, MoveGo) — guiava caravanas por um deserto que mudava de lugar toda noite. Aprendeu a
// ouvir a duna antes de ela cair, e pede licença antes de pisar. Corpo largo e plantado (escala 1,05): ombros de quem
// carrega fardo, turbante alto com o véu comprido de viagem que o vento leva para trás, manto pesado de UM lado só, braços
// fortes à mostra com braceletes largos de ouro velho e, nas costas, o ODRE de couro com a areia: ele murcha e enche de
// verdade (F.smrS.sk). Luta com as palmas, os antebraços, o ombro e a sola: empurra, planta e deixa o chão trabalhar.
// Ficha: docs/fenomenos/ficha-samra.md. A duna é de moves/samra.js; o desenho, de draw-samra*.js; a areia na vista, de
// fx/samra.js. O cadastro em CHAR_DEFS acontece no fim de moves/samra-extra.js.
'use strict';

// limites de membro (pernas: coxa + canela da pose; braços: o alcance do ombro)
const SMR_LEG_MAX = 88, SMR_ARM_MAX = 64;
function smrFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, SMR_LEG_MAX * SMR_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > SMR_LEG_MAX) q[f] = [q.hip[0] + dx / d * SMR_LEG_MAX, q.hip[1] + dy / d * SMR_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > SMR_ARM_MAX) q[h] = [q[h][0] / d * SMR_ARM_MAX, q[h][1] / d * SMR_ARM_MAX];
  }
  return q;
}
// toda pose declara giro (rot), brilho (glow, a areia quente nas mãos) e aux (0 mão aberta em repouso, 1 areia escorrendo
// da mão): nenhum canal vaza de uma pose para a seguinte
function smrPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = smrFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

const SMR_DEF = {
  id: 'samra',
  name: 'Samra, a Senhora das Dunas',
  short: 'SAMRA',
  glyph: '沙',
  engine: 5,
  desc: 'Despeja a areia do odre e constrói uma duna de verdade: quando a encosta passa do limite, ela canta e desaba em onda para o lado da queda. O rival também pode derrubá-la, em cima dela.',
  stats: {
    hp: 1020, walkF: 220, walkB: 185, run: 500,
    dashV: 880, dashF: 16, dashInv: [2, 8], bdashV: 800, bdashF: 17, bdashInv: [1, 9],
    jumpV: 1270, jump2V: 1100, jumpX: 300, airAccel: 2000, airMax: 320, jumpPre: 4,
    gravity: 3500, fallMax: 1600, maxJumps: 2, weight: 1.08,
    airDashes: 1, airDashV: 740, airDashF: 14, wallJumpX: 560,
  },
  rig: { scale: 1.05, lw: 17, tw: 27, hr: 20 },
  look: {
    accent: '#e2bc7d', ghost: '#f4dcae', tint: '#a6492a', glowRGB: '226,188,125',
    smear: 0.8, smearRGB: '226,188,125',
    smr: {
      terra: '#a6492a', terraDeep: '#6b2a1b', terraHi: '#cf6f45', sand: '#e2bc7d', sandDeep: '#b98a4c', sandHi: '#f7e2b4',
      turq: '#3d8c87', turqDeep: '#225a5a', turqHi: '#74c0b4', night: '#1a1420', gold: '#c99a3b', goldHi: '#f0cf7a',
      goldDeep: '#7d5a1c', skin: '#8a5233', skinDeep: '#5f3420', skinHi: '#b67748', leather: '#6a4028', leatherDeep: '#3f2417',
      leatherHi: '#96643c', cream: '#f1e2c4', creamDeep: '#c4a988',
    },
    cloth: [], // o véu, o manto e o odre são aparelhos próprios (draw-samra-rig.js)
  },
  poses: smrPoses({
    // guarda de guia: de lado, plantada; a palma da frente aberta sente o vento, a de trás guarda a alça do odre
    ready: { hip: [-4, -78], ln: 7, hd: -5, hF: [42, -8], hB: [6, 20], fF: [38, 0], fB: [-40, 0] },
    guard: { hip: [-10, -74], ln: 0, hd: 6, hF: [26, -34], hB: [22, -20], fF: [36, 0], fB: [-44, 0] },
    run: { hip: [10, -78], ln: 24, hd: -10, hF: [-18, 26], hB: [-24, 20], fF: [32, 0], fB: [-36, -12] },
    smrReady: { hip: [-2, -76], ln: 10, hd: -7, hF: [44, -10], hB: [6, 22], fF: [40, 0], fB: [-42, 0] },
    smrAlert: { hip: [-6, -70], ln: 12, hd: -7, hF: [42, -24], hB: [16, 6], fF: [42, 0], fB: [-46, 0], aux: 0.4 },
    // ---- locomoção ----
    smrCrouch: { hip: [-2, -52], ln: 20, hd: -8, hF: [28, 20], hB: [-20, 28], fF: [38, 0], fB: [-38, 0] },
    smrRise: { hip: [0, -92], ln: 2, hd: -12, hF: [26, -46], hB: [-24, 14], fF: [18, -34], fB: [-18, -4] },
    smrApex: { hip: [0, -92], ln: 10, hd: -4, hF: [36, -20], hB: [-32, -12], fF: [26, -42], fB: [-14, -26] },
    smrFall: { hip: [0, -90], ln: 4, hd: 4, hF: [40, -34], hB: [-38, -28], fF: [22, -14], fB: [-20, -4] },
    smrRoll: { hip: [0, -86], ln: 40, hd: 20, hF: [26, 30], hB: [10, 34], fF: [26, -50], fB: [4, -46] },
    smrLand: { hip: [2, -52], ln: 24, hd: -8, hF: [44, 26], hB: [-34, 12], fF: [42, 0], fB: [-42, 0] },
    smrBrake: { hip: [-16, -64], ln: -12, hd: 8, hF: [38, -10], hB: [-34, -14], fF: [52, 0], fB: [-26, 0] },
    smrDash: { hip: [16, -68], ln: 34, hd: -16, hF: [18, 24], hB: [-40, 14], fF: [48, 0], fB: [-52, -10] },
    smrHop: { hip: [-14, -82], ln: -12, hd: 8, hF: [40, -20], hB: [-20, 14], fF: [24, -20], fB: [-26, -24] },
    smrAirDash: { hip: [0, -88], ln: 36, hd: -18, hF: [22, 10], hB: [-42, 4], fF: [-4, -34], fB: [-38, -20] },
    smrWall: { hip: [-14, -76], ln: -4, hd: 8, hF: [30, -4], hB: [-34, -30], fF: [14, -34], fB: [-34, -8] },
    smrWallKick: { hip: [8, -88], ln: 32, hd: -12, hF: [-18, 16], hB: [-38, 6], fF: [18, -44], fB: [-46, -10] },
    // ---- apanhando ----
    smrHitHi: { hip: [-14, -78], ln: -24, hd: -28, hF: [28, 14], hB: [-38, 2], fF: [32, 0], fB: [-42, 0] },
    smrHitMid: { hip: [-16, -66], ln: 34, hd: 18, hF: [14, 34], hB: [0, 34], fF: [32, 0], fB: [-44, 0] },
    smrHitLow: { hip: [-8, -56], ln: 28, hd: -8, hF: [34, 24], hB: [-30, 16], fF: [16, -10], fB: [-42, 0] },
    // ---- cenas ----
    // agachada, a mão pede licença à areia
    smrAsk: { hip: [-6, -40], ln: 34, hd: 14, hF: [30, 46], hB: [-6, 34], fF: [40, 0], fB: [-40, 0] },
    smrListen: { hip: [-6, -40], ln: 30, hd: -12, hF: [28, 48], hB: [4, 28], fF: [40, 0], fB: [-40, 0], aux: 0.6 },
    smrVeilUp: { hip: [-4, -80], ln: -2, hd: -8, hF: [22, -46], hB: [4, 22], fF: [30, 0], fB: [-36, 0] },
    smrSift: { hip: [-4, -82], ln: 0, hd: 8, hF: [44, -30], hB: [6, 22], fF: [28, 0], fB: [-34, 0], aux: 1, glow: 0.5 },
    smrProud: { hip: [-6, -84], ln: -4, hd: -6, hF: [18, 26], hB: [-14, 26], fF: [26, 0], fB: [-32, 0] },
    smrTired: { hip: [-6, -60], ln: 40, hd: 26, hF: [22, 40], hB: [16, 42], fF: [36, 0], fB: [-36, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [4, 'smrCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'smrCrouch'], [4, 'smrRise', 'o'], [14, 'smrApex', 'sine'], [24, 'smrFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'smrCrouch'], [4, { p: 'smrRise', ln: -12 }, 'o'], [14, { p: 'smrApex', ln: -6 }, 'sine'], [24, 'smrFall', 'sine']], blend: 1 },
    // o segundo pulo: recolhe os joelhos, o manto fecha em volta e ela dá a volta no eixo
    jump2: { k: [[0, 'smrCrouch'], [4, { p: 'smrRoll', turn: 0.5 }, 'o'], [11, { p: 'smrRoll', turn: 1.5 }], [16, { p: 'smrApex', turn: 2 }, 'o'], [17, { p: 'smrApex', turn: 0 }, 'h'], [27, 'smrFall', 'sine']], blend: 1 },
    jump2b: { k: [[0, 'smrCrouch'], [4, { p: 'smrRise', ln: -20 }, 'o'], [14, { p: 'smrApex', ln: -14 }, 'sine'], [26, 'smrFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'smrFall'], [14, { p: 'smrFall', hd: 8, fB: [-20, 0] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'smrLand', sq: 0.88 }], [4, { p: 'smrLand', sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'smrDash', gh: 0.8 }, 'o'], [11, { p: 'smrDash', gh: 0.6 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'smrHop', gh: 0.5 }, 'o'], [12, { p: 'smrHop', gh: 0.2 }], [17, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'smrAirDash', gh: 1 }], [3, { p: 'smrAirDash', gh: 1 }, 'o'], [11, { p: 'smrAirDash', gh: 0.5 }], [15, { p: 'smrFall', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'smrHop', gh: 0.8 }], [3, { p: 'smrHop', ln: -24, gh: 0.8 }, 'o'], [11, { p: 'smrHop', gh: 0.4 }], [15, { p: 'smrFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'smrWall', sq: 0.94 }], [4, { p: 'smrWall', sq: 1 }, 'o'], [30, { p: 'smrWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'smrWall'], [2, 'smrWallKick', 'snap'], [8, { p: 'smrFall', ln: 14 }, 'o'], [18, 'smrFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'smrBrake', sq: 0.94 }], [5, { p: 'smrBrake', hip: [-20, -58], sq: 1 }, 'o'], [10, 'smrReady', 'sine'], [16, 'ready', 'sine']], blend: 2 },
    // gestos soltos: peneira um punhado de areia entre os dedos; ajeita a alça do odre; escuta o vento com a mão no véu
    'fid.smrSift': {
      k: [[0, 'ready'], [12, { p: 'smrSift', aux: 0 }, 'o'], [18, 'smrSift', 'sine'], [44, { p: 'smrSift', hF: [46, -26], hd: 10 }, 'sine'], [58, 'ready', 'sine']],
      blend: 4,
    },
    'fid.smrStrap': {
      k: [[0, 'ready'], [9, { p: 'ready', hB: [22, -16], hd: 6, ln: 10 }, 'o'], [15, { p: 'ready', hB: [20, -8], ln: 2, sq: 0.98 }, 'snap'], [22, { p: 'ready', hB: [22, -14], ln: 6, sq: 1 }, 'sine'], [36, 'ready', 'sine']],
      blend: 3,
    },
    'fid.smrWind': {
      k: [[0, 'ready'], [12, { p: 'ready', hF: [14, -40], hd: -14, ln: 2 }, 'o'], [34, { p: 'ready', hF: [16, -42], hd: -18, ln: 0 }, 'sine'], [50, 'ready', 'sine']],
      blend: 4,
    },
    hitHigh: { k: [[0, { p: 'smrHitHi', hd: -12 }], [3, 'smrHitHi', 'o'], [9, { p: 'smrHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'smrHitMid', ln: 22 }], [3, 'smrHitMid', 'o'], [9, { p: 'smrHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'smrHitLow'], [3, { p: 'smrHitLow', hip: [-8, -52], ln: 34 }, 'o'], [9, 'smrHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: agachada, a mão na areia pede licença; ela escuta, levanta, solta o punhado ao vento e entra em guarda
    intro: {
      k: [
        [0, 'smrAsk'], [34, { p: 'smrAsk', hd: 18 }, 'sine'], [48, 'smrListen', 'sine'], [70, { p: 'smrListen', hd: -16 }, 'sine'], [92, { p: 'smrSift', aux: 0.6 }, 'sine'],
        [112, 'smrSift', 'sine'], [126, { p: 'smrReady', aux: 0 }, 'o'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: ergue o véu contra o sol, olha o horizonte e deixa a areia correr da mão
    victory: {
      k: [[0, 'ready'], [16, 'smrVeilUp', 'o'], [50, { p: 'smrVeilUp', hd: -12 }, 'sine'], [68, 'smrSift', 'sine'], [100, { p: 'smrSift', hd: 12 }, 'sine'], [130, 'smrProud', 'sine']],
      blend: 4,
    },
    timeLose: { k: [[0, 'ready'], [26, 'smrTired', 'sine']], blend: 4 },
  },
};

// reações do rival nos golpes dela (valem para o elenco inteiro; só poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // atolado: os braços procuram apoio, as pernas presas no mesmo lugar
  smrSunk: {
    k: [[0, { p: 'hitLow', ln: 16, hd: 6 }], [6, { p: 'hitLow', ln: -12, hd: -18, hF: [44, -26], hB: [-46, -20] }, 'o'], [13, { p: 'hitLow', ln: 20, hd: 10, hF: [40, 10], hB: [-40, -30] }, 'sine'], [20, { p: 'hitLow', ln: -12, hd: -18, hF: [44, -26], hB: [-46, -20] }, 'sine']],
    loop: true, len: 20, blend: 2,
  },
  // erguido pelos jorros: de barriga para cima, solto
  smrGeyser: {
    k: [[0, { p: 'flyBack', rot: -40, ln: -20 }], [7, { p: 'flyBack', rot: -52, ln: -28, hF: [30, -40], hB: [-40, -30] }, 'sine'], [14, { p: 'flyBack', rot: -40, ln: -20 }, 'sine']],
    loop: true, len: 14, blend: 2,
  },
  // laçado pelo véu: os braços colados, puxado pela cintura
  smrLassoed: { k: [[0, { p: 'hitFwd', ln: 24, hd: 14 }], [5, { p: 'hitFwd', ln: 34, hd: -10, hF: [8, 34], hB: [-2, 34] }, 'o'], [14, { p: 'hitFwd', ln: 20, hF: [8, 34], hB: [-2, 34] }, 'sine']], blend: 1, hold: 14 },
});

// parada: respira fundo e devagar; a palma da frente acompanha o vento, a cabeça escuta
SMR_DEF.look.idleFn = (out, t) => {
  out[PX.ln] += Math.sin(t * 1.3) * 1.1;
  out[PX.hd] += Math.sin(t * 1.3 - 0.7) * 1.3 - Math.max(0, Math.sin(t * 0.41)) * 2.2;
  out[PX['hip.1']] += Math.sin(t * 2.6) * 1.0;
  out[PX['hF.0']] += Math.sin(t * 0.9) * 1.6;
  out[PX['hF.1']] += Math.sin(t * 2.6 + 0.5) * 1.6;
  out[PX['hB.1']] += Math.sin(t * 2.6 + 1.7) * 0.9;
};
