// Lina, a Mensageira das Pipas (MOTOR 5.0, MoveGo) · leva "Travessia". Leva cartas de uma margem à outra quando a cheia
// derruba a ponte: sobe com a pipa recolhida nas costas, deixa a queda esticar a linha e abre a armação de repente. Leve
// e ágil (escala 0,96, vida 900, peso 0,84), tranças curtas, jaqueta coral, joelheiras azul-marinho e a bolsa de cartas
// lacrada a tiracolo; a pipa amarela dobrada é um losango estreito nas costas e, aberta, duas asas de papel marfim sobem
// acima dos ombros, com a rabiola de três laços atrás. Ficha: docs/travessia/ficha-lina.md.
// A mecânica (LINHA ESTICADA) e a base dos golpes estão em src/moves/lina.js; desenho em draw-lina*.js; perfil de
// movimento em draw-lina-motion.js; HUD em draw-lina-extra.js; efeitos em src/fx/lina*.js; sons em audio/sfx-lina.js.
// O cadastro em CHAR_DEFS acontece no fim de moves/lina-extra.js.
'use strict';

// limites de membro: perna (coxa + canela da pose) e braço (alcance a partir do ombro)
const LNA_LEG_MAX = 88, LNA_ARM_MAX = 64;
// O pé com y perto de 0 está plantado: o quadril desce até a perna alcançar. Os outros (no ar, inclusive os pendurados
// abaixo da âncora na rasante) só são trazidos para dentro do alcance da perna
function lnaFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || Math.abs(q[f][1]) > 2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, LNA_LEG_MAX * LNA_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > LNA_LEG_MAX) q[f] = [q.hip[0] + dx / d * LNA_LEG_MAX, q.hip[1] + dy / d * LNA_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > LNA_ARM_MAX) q[h] = [q[h][0] / d * LNA_ARM_MAX, q[h][1] / d * LNA_ARM_MAX];
  }
  return q;
}
// toda pose declara a abertura da pipa (aux: 0 dobrada, 0,5 meio aberta, 1 aberta), a vareta na mão (nk), o giro (rot)
// e o brilho (glow, sempre 0): nenhum canal vaza de uma pose para a seguinte
function lnaPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = lnaFit(Object.assign({ aux: 0, nk: 0, rot: 0, glow: 0 }, lib[k]));
  return out;
}

const LNA_DEF = {
  id: 'lina',
  name: 'Lina, a Mensageira das Pipas',
  short: 'LINA',
  glyph: '鸢',
  engine: 5,
  desc: 'Sobe com a pipa dobrada e deixa a queda esticar a linha: quanto mais cai antes de abrir, mais longa a rasante, e mais perto do chão. Uma rasante por salto, sentido travado, pouso punível se errar.',
  stats: {
    hp: 900, walkF: 270, walkB: 225, run: 680,
    dashV: 980, dashF: 15, dashInv: [2, 7], bdashV: 880, bdashF: 16, bdashInv: [1, 8],
    jumpV: 1380, jump2V: 1100, jumpX: 330, airAccel: 2300, airMax: 340, jumpPre: 3,
    gravity: 3400, fallMax: 1600, maxJumps: 2, weight: 0.84,
    airDashes: 0, airDashV: 800, airDashF: 14, wallJumpX: 620,
  },
  rig: { scale: 0.96, lw: 14, tw: 20, hr: 21 },
  look: {
    accent: '#FA6046', ghost: '#ffd9c8', tint: '#FA6046', glowRGB: '255,218,83',
    smear: 0.9, smearRGB: '250,96,70',
    lna: {
      coral: '#FA6046', coralDeep: '#b8382a', coralHi: '#ff9278', navy: '#183452', navyHi: '#2f5884', navyDeep: '#0d1d30',
      kite: '#FFDA53', kiteDeep: '#c99a1c', kiteHi: '#fff1a8', paper: '#FFF3CC', paperDeep: '#d9c79a', ink: '#1c1510',
      skin: '#c98a62', skinDeep: '#8f5a3c', skinHi: '#e8b48c', hair: '#2a1a14', hairHi: '#5a3a2a',
      bag: '#8a5a32', bagDeep: '#5a3a1e', bagHi: '#b98a52', seal: '#c8282e', sealHi: '#ff6a5a',
      trouser: '#3a4a5a', trouserDeep: '#232e3a', boot: '#2a1e16', rod: '#7a5a2a', rodHi: '#c8a060', tail: ['#FA6046', '#FFDA53', '#2f8fd8'],
    },
    cloth: [],
  },
  poses: lnaPoses({
    // guarda leve de mensageira: base estreita, o peso na ponta dos pés; a mão da frente na altura do peito, a de trás
    // segurando a alça da bolsa na cintura
    ready: { hip: [-2, -77], ln: 6, hd: -3, hF: [28, -10], hB: [8, 16], fF: [34, 0], fB: [-32, 0] },
    guard: { hip: [-6, -74], ln: 2, hd: 4, hF: [22, -30], hB: [18, -16], fF: [32, 0], fB: [-38, 0] },
    run: { hip: [12, -76], ln: 26, hd: -12, hF: [30, 6], hB: [-30, 12], fF: [34, 0], fB: [-36, -14] },
    lnaAlert: { hip: [-6, -72], ln: 10, hd: -6, hF: [28, -20], hB: [16, 2], fF: [36, 0], fB: [-40, 0] },
    lnaGuard: { hip: [-8, -72], ln: 0, hd: 6, hF: [20, -32], hB: [20, -18], fF: [34, 0], fB: [-40, 0] },
    // ---- locomoção ----
    lnaCrouch: { hip: [-2, -52], ln: 18, hd: -6, hF: [30, 14], hB: [-8, 26], fF: [34, 0], fB: [-34, 0] },
    // o pulo em três tempos que se leem de longe: sobe esticada (o braço da frente puxa para o alto, as pernas
    // compridas, a ponta do pé), flutua no ápice encolhida com os braços abertos como asas, e cai olhando o chão com
    // as pernas estendidas e os braços altos (a de trás já perto da armação)
    lnaRise: { hip: [0, -100], ln: -10, hd: -16, hF: [16, -150], hB: [-32, -36], fF: [8, -16], fB: [-16, 2] },
    lnaApex: { hip: [0, -92], ln: 10, hd: 8, hF: [46, -62], hB: [-46, -64], fF: [26, -46], fB: [-20, -32] },
    lnaFall: { hip: [0, -90], ln: -2, hd: 12, hF: [34, -94], hB: [-24, -104], fF: [18, -6], fB: [-22, -16] },
    // caindo com a viagem viva: a mão de trás já no ombro, pronta para puxar a armação
    lnaFallReach: { hip: [0, -90], ln: 4, hd: 10, hF: [34, -78], hB: [-8, -126], fF: [18, -8], fB: [-20, -18] },
    lnaLand: { hip: [2, -58], ln: 20, hd: -4, hF: [36, 10], hB: [-26, 18], fF: [36, 0], fB: [-36, 0] },
    // pouso da rasante errada: o papel amassa, ela afunda nos joelhos e apoia a mão no chão
    lnaLandHard: { hip: [6, -46], ln: 34, hd: 6, hF: [44, 40], hB: [-20, 24], fF: [40, 0], fB: [-40, 0] },
    lnaBrake: { hip: [-14, -64], ln: -12, hd: 8, hF: [40, -2], hB: [-28, -12], fF: [50, 0], fB: [-24, 0] },
    lnaDash: { hip: [14, -70], ln: 30, hd: -14, hF: [32, 8], hB: [-34, 6], fF: [42, 0], fB: [-50, -12] },
    lnaHop: { hip: [-14, -86], ln: -12, hd: 6, hF: [26, -10], hB: [-24, 8], fF: [20, -22], fB: [-26, -28] },
    lnaWall: { hip: [-14, -76], ln: -6, hd: 8, hF: [28, 0], hB: [-30, -26], fF: [12, -34], fB: [-34, -8] },
    lnaWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-20, 14], hB: [-38, 4], fF: [16, -42], fB: [-44, -10] },
    // ---- apanhando: leve, ela dobra mais que os pesados ----
    lnaHitHi: { hip: [-10, -80], ln: -22, hd: -26, hF: [24, 18], hB: [-34, 4], fF: [32, 0], fB: [-38, 0] },
    lnaHitMid: { hip: [-12, -68], ln: 34, hd: 18, hF: [14, 36], hB: [-8, 34], fF: [30, 0], fB: [-40, 0] },
    lnaHitLow: { hip: [-6, -60], ln: 26, hd: -8, hF: [36, 14], hB: [-28, 10], fF: [18, -12], fB: [-40, 0] },
    // ---- cenas ----
    // descendo do céu pendurada na pipa aberta (a altura vem do quadril alto: os pés seguem a perna)
    lnaSkyHigh: { hip: [0, -300], ln: 6, hd: -6, hF: [8, -58], hB: [-8, -58], fF: [16, -222], fB: [-20, -214], aux: 1 },
    lnaSkyLow: { hip: [0, -150], ln: 4, hd: -4, hF: [8, -58], hB: [-8, -58], fF: [18, -70], fB: [-18, -64], aux: 1 },
    lnaTouch: { hip: [0, -62], ln: 14, hd: 2, hF: [10, -50], hB: [-6, -52], fF: [28, 0], fB: [-28, 0], aux: 0.8 },
    lnaFold: { hip: [0, -80], ln: -4, hd: 10, hF: [-8, -44], hB: [-22, -38], fF: [20, 0], fB: [-20, 0], aux: 0.35 },
    lnaCheck: { hip: [0, -82], ln: 4, hd: 14, hF: [24, 2], hB: [18, 6], fF: [18, 0], fB: [-18, 0] },
    lnaStrap: { hip: [0, -80], ln: 2, hd: 4, hF: [6, -20], hB: [12, 18], fF: [20, 0], fB: [-20, 0] },
    // vitória: a carta escapa da bolsa, ela salta e a agarra no alto
    lnaReachUp: { hip: [0, -128], ln: -8, hd: -14, hF: [12, -62], hB: [-24, -10], fF: [10, -40], fB: [-22, -26] },
    lnaShowLetter: { hip: [0, -82], ln: 0, hd: -6, hF: [30, -40], hB: [10, 14], fF: [20, 0], fB: [-20, 0] },
    lnaKneel: { hip: [0, -40], ln: 30, hd: 22, hF: [26, 34], hB: [14, 36], fF: [30, 0], fB: [-30, -6] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'lnaCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'lnaCrouch'], [4, 'lnaRise', 'o'], [20, 'lnaApex', 'sine'], [26, 'lnaFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'lnaCrouch'], [4, { p: 'lnaRise', ln: -14 }, 'o'], [20, { p: 'lnaApex', ln: -6 }, 'sine'], [26, 'lnaFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'lnaFall'], [10, 'lnaFallReach', 'sine'], [22, { p: 'lnaFallReach', fB: [-14, -2] }, 'sine']], blend: 5 },
    land: { k: [[0, { p: 'lnaLand', sq: 0.9 }], [3, { p: 'lnaLand', sq: 1 }, 'o'], [9, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'lnaDash', gh: 0.8 }, 'o'], [10, { p: 'lnaDash', gh: 0.6 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'lnaHop', gh: 0.5 }, 'o'], [11, { p: 'lnaHop', gh: 0.2 }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'lnaFall', gh: 0.6 }], [14, { p: 'lnaFall', gh: 0 }, 'sine']], blend: 2 },
    airdashB: { k: [[0, { p: 'lnaHop', gh: 0.6 }], [14, { p: 'lnaFall', gh: 0 }, 'sine']], blend: 2 },
    wallSlide: { k: [[0, { p: 'lnaWall', sq: 0.94 }], [4, { p: 'lnaWall', sq: 1 }, 'o'], [30, { p: 'lnaWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'lnaWall'], [2, 'lnaWallKick', 'snap'], [8, { p: 'lnaFall', ln: 14 }, 'o'], [18, 'lnaFall', 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'lnaBrake', sq: 0.95 }], [5, { p: 'lnaBrake', hip: [-16, -60], sq: 1 }, 'o'], [10, 'lnaAlert', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    // gestos soltos (camada aditiva sobre a guarda): ajeita a trança atrás da orelha; confere o lacre da bolsa; testa as
    // varetas da pipa nas costas (ela meio abre e fecha com o estalo)
    'fid.lnaBraid': {
      k: [[0, 'ready'], [9, { p: 'ready', hF: [6, -52], hd: 10 }, 'o'], [16, { p: 'ready', hF: [-2, -54], hd: 14 }, 'sine'], [22, { p: 'ready', hF: [-6, -48], hd: 8 }, 'sine'], [34, 'ready', 'sine']],
      blend: 3,
    },
    'fid.lnaLetter': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [22, 18], hF: [26, 10], hd: 16 }, 'o'], [18, { p: 'ready', hB: [24, 16], hF: [22, 12], hd: 18 }, 'sine'], [24, { p: 'ready', hB: [20, 18], hF: [30, 4], hd: 10 }, 'snap'], [38, 'ready', 'sine']],
      blend: 3,
    },
    'fid.lnaKite': {
      k: [[0, 'ready'], [8, { p: 'ready', hB: [-4, -44], hd: 6, aux: 0.15 }, 'o'], [14, { p: 'ready', hB: [-8, -46], hd: 4, aux: 0.55 }, 'snap'], [22, { p: 'ready', hB: [-6, -44], aux: 0.5 }, 'sine'],
        [26, { p: 'ready', hB: [-4, -42], aux: 0 }, 'snap'], [40, 'ready', 'sine']],
      blend: 3,
    },
    hitHigh: { k: [[0, { p: 'lnaHitHi', hd: -12 }], [3, 'lnaHitHi', 'o'], [9, { p: 'lnaHitHi', hd: -18 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'lnaHitMid', ln: 20 }], [3, 'lnaHitMid', 'o'], [9, { p: 'lnaHitMid', hd: 12 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'lnaHitLow'], [3, { p: 'lnaHitLow', hip: [-8, -54], ln: 32 }, 'o'], [9, 'lnaHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // entrada: desce do céu pendurada na pipa aberta, toca o chão com a ponta dos pés, dobra a pipa nas costas, confere a
    // carta e ajeita a alça
    intro: {
      k: [
        [0, { p: 'lnaSkyHigh', gh: 0 }], [36, { p: 'lnaSkyLow' }, 'sine'], [52, { p: 'lnaTouch', sq: 0.94 }, 'o'], [58, { p: 'lnaTouch', sq: 1 }, 'o'],
        [72, { p: 'lnaFold' }, 'sine'], [80, { p: 'lnaFold', aux: 0 }, 'snap'], [96, 'lnaCheck', 'sine'], [112, { p: 'lnaCheck', hd: 8 }, 'sine'],
        [124, 'lnaStrap', 'o'], [140, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: a carta escapa da bolsa, ela salta e a agarra antes de pousar; mostra o lacre inteiro
    victory: {
      k: [[0, 'ready'], [10, { p: 'lnaCrouch', hd: -16 }, 'o'], [20, { p: 'lnaReachUp', gh: 0.3 }, 'o'], [30, { p: 'lnaReachUp', hF: [10, -64] }, 'sine'],
        [42, { p: 'lnaLand', sq: 0.92 }, 'i2'], [48, { p: 'lnaLand', sq: 1, gh: 0 }, 'o'], [66, 'lnaShowLetter', 'sine'], [110, { p: 'lnaShowLetter', hd: -10 }, 'sine']],
      blend: 3,
    },
    timeLose: { k: [[0, 'ready'], [24, { p: 'lnaKneel', hd: 26 }, 'sine']], blend: 4 },
  },
};

// parada: pula de leve na ponta dos pés (mensageira esperando o sinal); a mão da alça aperta e solta
LNA_DEF.look.idleFn = (out, t) => {
  const b = Math.max(0, Math.sin(t * 2.6));
  out[PX['hip.1']] -= b * 1.6;
  out[PX.ln] += Math.sin(t * 1.3) * 0.8;
  out[PX.hd] -= Math.sin(t * 1.3 - 0.5) * 1.1;
  out[PX['hF.1']] += Math.sin(t * 2.6 + 0.6) * 1.2;
  out[PX['hB.0']] += Math.sin(t * 0.7) * 0.8;
};
