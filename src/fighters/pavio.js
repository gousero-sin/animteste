// The Ember Crucible — Hanabi, a Artífice da Pólvora (id: 'pavio', prefixo: 'pav', MOTOR 4.5).
// Mestre fogueteira de festival e artilharia antiga: baixa/média, elétrica e sorridente, veste casaco happi curto aberto
// com abas esvoaçantes, polainas amarradas nas canelas, faixa hachimaki torcida na testa, tubos de bambu nas costas, a
// longa Corda de Pavio (PhysRope de 12 nós) saindo do cinto e o tubo-morteiro portátil de laca vermelha com aros de latão.
// Mecânica (moves/pavio.js): O PAVIO ACESO — acender o pavio faz a estrela de fogo correr pelos nós da corda até detonar o
// Crisântemo Real na cor do Sal Metálico carregado (Estrôncio rubro, Cobre esmeralda, Potássio violeta).
// O cadastro em CHAR_DEFS.pavio acontece somente na última linha de moves/pavio-combos.js, com os 49 golpes prontos.
'use strict';

const PAV_SALTS = Object.freeze([
  Object.freeze({ id: 0, name: 'ESTRÔNCIO', hex: '#ff3b5c', hi: '#ff9eb0', deep: '#9e142f', rgb: '255,59,92', arr: [255, 59, 92], kHex: 0xff3b5c }),
  Object.freeze({ id: 1, name: 'COBRE', hex: '#2ce8a2', hi: '#a8ffdf', deep: '#0e7c53', rgb: '44,232,162', arr: [44, 232, 162], kHex: 0x2ce8a2 }),
  Object.freeze({ id: 2, name: 'POTÁSSIO', hex: '#c45cff', hi: '#e7bdff', deep: '#681ea8', rgb: '196,92,255', arr: [196, 92, 255], kHex: 0xc45cff }),
]);

// Limites anatômicos de membros para evitar esticões em cadeias físicas ou pausas
const PAV_LEG_MAX = 86, PAV_ARM_MAX = 62;
function pavFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, PAV_LEG_MAX * PAV_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > PAV_LEG_MAX) q[f] = [q.hip[0] + dx / d * PAV_LEG_MAX, q.hip[1] + dy / d * PAV_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > PAV_ARM_MAX) q[h] = [q[h][0] / d * PAV_ARM_MAX, q[h][1] / d * PAV_ARM_MAX];
  }
  return q;
}

// Normaliza todos os canais extras para nenhum ajuste vazar de uma pose para outra (sb: -1 deixa a mão de trás livre por padrão)
function pavPoses(lib) {
  const out = {};
  for (const k in lib) {
    out[k] = pavFit(Object.assign({
      spear: 1, sa: -14, sg: 36, sb: -1, rot: 0, glow: 0, aux: 0, nk: 0, pl: 0, pa: 0,
    }, lib[k]));
  }
  return out;
}

const PAV_DEF = {
  id: 'pavio',
  name: 'Hanabi, a Artífice da Pólvora',
  short: 'HANABI',
  glyph: '焔',
  engine: 4.5,
  desc: 'Acende o pavio (↓ + especial): a brasa corre na corda, acelerada por acertos, até explodir no Sal Metálico atual — ou falhar se apanhar no zero.',
  stats: {
    hp: 930, walkF: 305, walkB: 260, run: 700,
    dashV: 1090, dashF: 14, dashInv: [2, 8], bdashV: 940, bdashF: 15, bdashInv: [1, 9],
    jumpV: 1340, jump2V: 1080, jumpX: 355, airAccel: 2600, airMax: 395, jumpPre: 3,
    gravity: 3280, fallMax: 1520, maxJumps: 2, weight: 0.82,
    airDashes: 1, airDashV: 1030, airDashF: 14, wallJumpX: 660,
  },
  rig: { scale: 0.97, lw: 13, tw: 15, hr: 20, weapon: 'spear', spearLen: 108, staffMass: 0.48 },
  look: {
    accent: '#ff4d5e', ghost: '#ff96a2', tint: '#ff4d5e', glowRGB: '255,210,110',
    smear: 1.08, smearRGB: '255,77,94',
    pav: {
      ink: '#141218', lacquer: '#e83845', lacquerHi: '#ff7d88', lacquerDeep: '#981b27',
      charcoal: '#1d1c24', charcoalHi: '#3d3a4d', charcoalRim: '#625d78',
      brass: '#d9a543', brassHi: '#ffe596', brassDeep: '#785216',
      cream: '#f7efe2', creamShade: '#cfc1ab', hemp: '#d8be8c', hempShade: '#8c7146',
      mag: '#fff4b8', magRGB: '255,244,184',
    },
    skin: { base: '#eac4a6', shade: '#c29676', hi: '#fae0cb', line: '#261512' },
    // Abas abertas do casaco happi (trás e frente) + cordão curto festivo no cinto; desenho próprio em draw-pavio.js
    cloth: [
      { type: 'strip', pav: 'happiB', bone: ['hip', 'neck'], at: 0.16, cols: 3, rows: 5, w: 30, len: 52, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 190, lift: 0.32, flare: 1.45, grav: 1350, layer: 'back', seed: 29 },
      { type: 'strip', pav: 'happiF', bone: ['hip', 'neck'], at: 0.16, cols: 3, rows: 5, w: 28, len: 50, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 190, lift: 0.32, flare: 1.45, grav: 1350, layer: 'front', seed: 41 },
      { type: 'strip', pav: 'cord', bone: ['hip', 'neck'], at: 0.05, cols: 2, rows: 4, w: 10, len: 36, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, wind: 160, lift: 0.25, flare: 0.6, grav: 1500, layer: 'front', seed: 53 },
    ],
  },
  poses: pavPoses({
    // Guarda saltitante de fogueteira: morteiro apoiado firme no quadril/antebraço apontando levemente para cima
    ready: { hip: [4, -76], ln: 12, hd: -6, hF: [34, 6], hB: [8, 18], fF: [36, 0], fB: [-34, -4], sa: -14, sg: 34, sb: 10 },
    guard: { hip: [-6, -74], ln: 6, hd: 2, hF: [30, -18], hB: [22, 4], fF: [38, 0], fB: [-36, 0], sa: -68, sg: 48, sb: 18 },
    run: { hip: [12, -74], ln: 28, hd: -14, hF: [18, 16], hB: [-28, 8], fF: [26, 0], fB: [-30, -10], sa: 156, sg: 34 },
    // Postura elétrica quando o pavio está aceso
    pavLitIdle: { hip: [6, -72], ln: 16, hd: -8, hF: [38, 2], hB: [12, 14], fF: [38, 0], fB: [-36, -6], sa: -18, sg: 32, sb: 10, glow: 0.35, aux: 0.4 },
    pavAlert: { hip: [2, -70], ln: 18, hd: -10, hF: [38, -8], hB: [18, 8], fF: [40, 0], fB: [-38, -4], sa: -24, sg: 34, sb: 12, aux: 0.3 },
    // Locomoção
    pavCrouch: { hip: [0, -52], ln: 24, hd: -8, hF: [30, 24], hB: [6, 30], fF: [34, 0], fB: [-34, 0], sa: 8, sg: 36, sb: 12 },
    pavRise: { hip: [0, -92], ln: 2, hd: -14, hF: [28, -28], hB: [-18, -10], fF: [20, -34], fB: [-12, -14], sa: -52, sg: 36 },
    pavApex: { hip: [0, -90], ln: 14, hd: 0, hF: [34, -6], hB: [-26, 2], fF: [24, -44], fB: [-10, -34], sa: -12, sg: 34, aux: 0.4 },
    pavFall: { hip: [0, -90], ln: 8, hd: 4, hF: [36, -12], hB: [-30, -14], fF: [22, -14], fB: [-18, -4], sa: 24, sg: 36 },
    pavTuck: { hip: [0, -86], ln: 26, hd: 10, hF: [24, 14], hB: [12, 20], fF: [24, -48], fB: [2, -40], sa: 54, sg: 48, sb: 18 },
    pavLand: { hip: [2, -52], ln: 26, hd: -6, hF: [36, 22], hB: [-24, 18], fF: [36, 0], fB: [-38, 0], sa: 22, sg: 36, aux: 0.5 },
    pavBrake: { hip: [-14, -64], ln: -12, hd: 6, hF: [40, -8], hB: [-34, 6], fF: [48, 0], fB: [-26, 0], sa: -28, sg: 38, aux: 0.5 },
    pavDash: { hip: [16, -62], ln: 38, hd: -18, hF: [26, 20], hB: [-36, 10], fF: [42, -4], fB: [-52, -12], sa: 164, sg: 32, aux: 0.8 },
    pavHop: { hip: [-12, -86], ln: -12, hd: 4, hF: [32, 0], hB: [-24, 10], fF: [24, -20], fB: [-24, -28], sa: 14, sg: 36, aux: 0.4 },
    pavAirDash: { hip: [0, -88], ln: 44, hd: -22, hF: [42, 4], hB: [-36, 8], fF: [-18, -38], fB: [-44, -26], sa: 168, sg: 30, aux: 0.9 },
    pavWall: { hip: [-14, -74], ln: -8, hd: 6, hF: [28, 4], hB: [-28, -22], fF: [12, -34], fB: [-34, -8], sa: -96, sg: 46 },
    pavWallKick: { hip: [8, -86], ln: 32, hd: -12, hF: [34, 12], hB: [-34, 4], fF: [16, -44], fB: [-44, -10], sa: -6, sg: 34, aux: 0.6 },
    // Reações
    pavHitHi: { hip: [-10, -80], ln: -24, hd: -28, hF: [28, 18], hB: [-36, 4], fF: [30, 0], fB: [-36, 0], sa: 36, sg: 40, aux: 0.5 },
    pavHitMid: { hip: [-14, -68], ln: 38, hd: 20, hF: [14, 38], hB: [-12, 36], fF: [30, 0], fB: [-38, 0], sa: 50, sg: 42, aux: 0.5 },
    pavHitLow: { hip: [-6, -58], ln: 30, hd: -8, hF: [36, 20], hB: [-30, 12], fF: [16, -14], fB: [-38, 0], sa: 24, sg: 38, aux: 0.4 },
    // Cenas (entrada, vitória, gestos)
    pavShoulder: { hip: [-2, -84], ln: -4, hd: -8, hF: [16, -34], hB: [-24, 18], fF: [28, 0], fB: [-26, 0], sa: 146, sg: 26, aux: 0.4 },
    pavSalute: { hip: [0, -86], ln: -6, hd: -16, hF: [22, -46], hB: [-18, -38], fF: [26, 0], fB: [-24, 0], sa: -84, sg: 44, glow: 0.8, aux: 0.8 },
    pavCheer: { hip: [2, -90], ln: -12, hd: -24, hF: [30, -56], hB: [-28, -52], fF: [22, -6], fB: [-22, 0], sa: -76, sg: 38, glow: 1, aux: 1 },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'pavCrouch', 'o']], blend: 2 },
    jump: { k: [[0, 'pavCrouch'], [4, 'pavRise', 'o'], [14, 'pavApex', 'sine'], [22, 'pavFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'pavCrouch'], [4, { p: 'pavRise', ln: -12 }, 'o'], [14, 'pavApex', 'sine'], [22, 'pavFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'pavFall'], [14, { p: 'pavFall', hd: 8, fB: [-20, -2] }, 'sine']], blend: 5 },
    jump2: { k: [[0, { p: 'pavTuck', gh: 0.4 }], [5, { p: 'pavTuck', rot: 130 }, 'i2'], [12, { p: 'pavTuck', rot: 320 }, 'o2'], [19, { p: 'pavFall', rot: 360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'pavTuck', gh: 0.4 }], [5, { p: 'pavTuck', rot: -130 }, 'i2'], [12, { p: 'pavTuck', rot: -320 }, 'o2'], [19, { p: 'pavFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    land: { k: [[0, { p: 'pavLand', sq: 0.84 }], [4, { p: 'pavLand', sq: 1 }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [2, { p: 'pavDash', gh: 1 }, 'o'], [10, { p: 'pavDash', gh: 0.7 }], [14, { p: 'ready', gh: 0 }, 'sine']], blend: 1 },
    backdash: { k: [[0, 'ready'], [3, { p: 'pavHop', gh: 0.6 }, 'o'], [11, { p: 'pavHop', gh: 0.25 }], [15, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'pavAirDash', gh: 1 }], [3, { p: 'pavAirDash', gh: 0.9 }, 'o'], [11, { p: 'pavAirDash', gh: 0.5 }], [15, { p: 'pavFall', gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'pavWall', sq: 0.94 }], [4, { p: 'pavWall', sq: 1 }, 'o'], [30, { p: 'pavWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'pavWall'], [2, 'pavWallKick', 'snap'], [6, { p: 'pavTuck', rot: -140 }, 'o'], [12, { p: 'pavTuck', rot: -330 }], [18, { p: 'pavFall', rot: -360 }, 'sine']], blend: 1 },
    brake: { k: [[0, { p: 'pavBrake', sq: 0.94 }], [5, { p: 'pavBrake', hip: [-18, -60], sq: 1 }, 'o'], [13, 'ready', 'sine']], blend: 2 },
    hitHigh: { k: [[0, { p: 'pavHitHi', hd: -14 }], [3, 'pavHitHi', 'o'], [9, { p: 'pavHitHi', hd: -22 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'pavHitMid', ln: 22 }], [3, 'pavHitMid', 'o'], [9, { p: 'pavHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'pavHitLow'], [3, { p: 'pavHitLow', hip: [-8, -52], ln: 36 }, 'o'], [9, 'pavHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // Gestos soltos sobre a guarda (motor 4.5): espia a boca do tubo e assopra a fumaça; gira o morteiro sobre o ombro
    'fid.pavCheck': {
      k: [
        [0, 'ready'], [9, { p: 'ready', hF: [28, -8], sa: -125, sg: 26, sb: -1, hd: 10, ln: 16 }, 'o'],
        [18, { p: 'ready', hF: [28, -8], sa: -128, sg: 26, sb: -1, hd: 14, ln: 18 }, 'sine'],
        [25, { p: 'ready', hF: [32, -4], sa: -115, sg: 28, sb: -1, hd: 4, ln: 8, glow: 0.3 }, 'snap'],
        [38, 'ready', 'sine'],
      ],
      blend: 3,
    },
    'fid.pavTwirl': {
      k: [
        [0, 'ready'], [7, { p: 'ready', hF: [24, -26], sa: -70, sb: -1, aux: 0.5 }, 'o'],
        [14, { p: 'ready', hF: [20, -32], sa: 50, sb: -1, aux: 0.8 }, 'l'],
        [21, { p: 'ready', hF: [20, -30], sa: 150, sb: -1, aux: 0.6 }, 'o'],
        [31, 'pavShoulder', 'sine'], [44, 'ready', 'sine'],
      ],
      blend: 3,
    },
    // Entrada: chega saltando num impulso de rojão, pousa rindo com o morteiro no ombro e faz saudação festiva
    intro: {
      k: [
        [0, { p: 'pavRise', hip: [-150, -180], rot: 25, gh: 0.9, glow: 0.8 }],
        [16, { p: 'pavApex', hip: [-60, -230], rot: 0, gh: 0.8 }, 'sine'],
        [30, { p: 'pavFall', hip: [-14, -110], gh: 0.5 }, 'i2'],
        [38, { p: 'pavLand', sq: 0.82, gh: 0.2, glow: 0.5 }, 'snap'],
        [46, { p: 'pavLand', sq: 1, gh: 0 }, 'o'],
        [62, 'pavShoulder', 'o'], [84, 'pavSalute', 'o'], [104, { p: 'pavSalute', hd: -22 }, 'sine'], [126, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // Vitória: dispara um tiro festivo para o céu, ergue os braços comemorando e apoia o morteiro no ombro
    victory: {
      k: [
        [0, 'ready'], [10, 'pavCrouch', 'o'], [18, 'pavCheer', 'snap'], [36, { p: 'pavCheer', hd: -28 }, 'sine'],
        [56, 'pavShoulder', 'io'], [86, { p: 'pavShoulder', hd: -14, glow: 0.4 }, 'sine'], [110, 'pavShoulder', 'sine'],
      ],
      blend: 4,
    },
  },
};

// Reações compartilhadas nos combos de Hanabi
Object.assign(GENERIC_ANIMS, {
  pavSwept: {
    k: [
      [0, { p: 'flyBack', rot: 0, ln: -8, hd: -18, hF: [26, -48], hB: [-18, -44] }],
      [7, { p: 'flyBack', rot: 0, ln: 10, hd: -8, hF: [36, -34], hB: [-26, -52] }, 'sine'],
      [14, { p: 'flyBack', rot: 0, ln: -8, hd: -18, hF: [26, -48], hB: [-18, -44] }, 'sine'],
    ],
    loop: true, len: 14, blend: 2,
  },
  pavPinned: { k: [[0, { p: 'lie', sq: 0.9, rot: 0 }], [4, { p: 'lie', sq: 1, rot: 0 }, 'o'], [12, { p: 'lie', hd: -10, rot: 0 }, 'sine']], blend: 2 },
});

// Parado vivo: saltitante na ponta dos pés, o morteiro balança de leve no ritmo de festival
PAV_DEF.look.idleFn = (out, t) => {
  const b = Math.sin(t * 3.1);
  out[PX['hip.1']] -= Math.abs(b) * 2.2;
  out[PX.ln] += Math.sin(t * 3.1 + 0.6) * 1.8;
  out[PX.hd] -= Math.sin(t * 1.55 - 0.5) * 2.2;
  out[PX['hF.1']] += Math.sin(t * 3.1 + 0.4) * 2.0;
  out[PX.sa] += Math.sin(t * 3.1 - 0.3) * 2.4;
  out[PX['fB.1']] -= Math.max(0, Math.sin(t * 1.55)) * 2.6;
};
