// Mestre da Ginga — golpes por direção, o Rolê, os aéreos de ↓ e o combo fluido neutro.
//   → leve  Cabeçada (avança 70)            ↑ leve  Escala (palma no queixo, lança)
//   ↓ leve  Cutelo de Cocorinha (baixo)     ← leve  Telefone (duas palmas nas orelhas, recua)
//   → chute Chapa de Frente                 ↑ chute Meia-Lua de Frente (lança)
//   ← chute Coice de Mula (de costas, as duas mãos presas no chão)
//   ← especial Rolê: rola rente ao chão, por baixo de golpe e de projétil; colado, sai do outro lado
//   no ar ↓: Joelhada que Desce, Calcanhar de Cima, Mergulho de Dois Pés
//   leve ×3: Compra de Jogo (vira as costas e sai andando; o rival vai atrás e encontra o cotovelo e a cabeçada)
'use strict';

const GNG_ROLE_DIST = 190, GNG_ROLE_F = 16, GNG_ROLE_PERTO = 120, GNG_ROLE_GAP = 64, GNG_ROLE_CD = 40;

Object.assign(GNG_DEF.poses, gngPoses({
  // cabeçada: o tronco mergulha e a testa entra no peito
  gngCabecaW: { hip: [-8, -70], ln: -12, hd: -14, hF: [16, 14], hB: [-14, 20], fF: [38, 0], fB: [-46, 0] },
  gngCabeca: { hip: [24, -62], ln: 48, hd: 12, hF: [-8, 38], hB: [-18, 40], fF: [62, 0], fB: [-40, 0] },
  gngCabecaFim: { hip: [14, -66], ln: 26, hd: 2, hF: [10, 32], hB: [-12, 34], fF: [56, 0], fB: [-40, 0] },
  // escala: a palma sobe de baixo, no queixo
  gngEscalaW: { hip: [-2, -54], ln: 22, hd: -4, hF: [20, 40], hB: [22, -8], fF: [40, 0], fB: [-42, 0] },
  gngEscala: { hip: [12, -78], ln: -4, hd: -14, hF: [44, -44], hB: [-16, 26], fF: [48, 0], fB: [-38, 0] },
  gngEscalaFim: { hip: [8, -72], ln: 4, hd: -8, hF: [36, -16], hB: [-10, 24], fF: [46, 0], fB: [-40, 0] },
  // cutelo de cocorinha: agachado, o lado da mão na canela
  gngCuteloW: { hip: [2, -40], ln: 30, hd: -6, hF: [10, 0], hB: [26, -12], fF: [30, 0], fB: [-32, 0] },
  gngCutelo: { hip: [12, -36], ln: 44, hd: -12, hF: [52, 34], hB: [20, -8], fF: [40, 0], fB: [-36, 0] },
  // telefone: as duas palmas estalam nas orelhas
  gngFoneW: { hip: [2, -70], ln: 8, hd: -4, hF: [26, -34], hB: [14, -40], fF: [42, 0], fB: [-44, 0] },
  gngFone: { hip: [16, -68], ln: 20, hd: -10, hF: [60, -22], hB: [56, -26], fF: [56, 0], fB: [-40, 0] },
  gngFoneFim: { hip: [-10, -68], ln: 4, hd: -2, hF: [34, -4], hB: [26, -10], fF: [36, 0], fB: [-48, 0] },
  // chapa de frente: a sola empurra na altura do estômago
  gngChapaW: { hip: [-6, -80], ln: -12, hd: 6, hF: [20, 14], hB: [-22, 14], fF: [24, -56], fB: [-12, 0] },
  gngChapa: { hip: [10, -78], ln: -34, hd: 16, hF: [4, 26], hB: [-32, 8], fF: [98, -74], fB: [-12, 0], aux: 0.8 },
  gngChapaFim: { hip: [8, -76], ln: -16, hd: 8, hF: [12, 22], hB: [-24, 14], fF: [62, -34], fB: [-12, 0], aux: 0.3 },
  // meia-lua de frente: a perna sobe por dentro e desce por fora
  gngMLFW: { hip: [-6, -78], ln: -6, hd: 2, hF: [26, 8], hB: [-16, 20], fF: [36, -30], fB: [-12, 0] },
  gngMLF: { hip: [0, -84], ln: -20, hd: 8, hF: [-8, 20], hB: [-30, 12], fF: [84, -116], fB: [-12, 0], aux: 1 },
  // coice de mula: de costas, as duas mãos no chão, e o calcanhar sai reto para trás
  gngCoiceW: { hip: [2, -60], ln: -100, hd: 10, hF: [14, 51], hB: [-6, 51], fF: [10, 0], fB: [30, -40] },
  gngCoice: { hip: [8, -62], ln: -100, hd: 14, hF: [8, 52], hB: [-12, 52], fF: [10, 0], fB: [96, -72], aux: 0.9 },
  // no ar
  gngJoelhoW: { hip: [0, -90], ln: 4, hd: -2, hF: [26, -8], hB: [-20, 4], fF: [14, -44], fB: [-14, -36] },
  gngJoelho: { hip: [0, -88], ln: 18, hd: -8, hF: [24, -22], hB: [-26, -10], fF: [30, -50], fB: [-18, -52], aux: 0.4 },
  gngCalcW: { hip: [0, -90], ln: -14, hd: 4, hF: [22, 4], hB: [-26, 6], fF: [44, -168], fB: [-10, -44], aux: 0.8 },
  gngCalc: { hip: [0, -88], ln: 14, hd: -8, hF: [20, -20], hB: [-30, -8], fF: [72, -52], fB: [-12, -46], aux: 1 },
  gngDoisPesW: { hip: [0, -90], ln: 10, hd: -6, hF: [26, -16], hB: [-22, -4], fF: [18, -50], fB: [6, -44] },
  gngDoisPes: { hip: [0, -88], ln: -44, hd: 22, hF: [-20, -34], hB: [-44, -20], fF: [62, -30], fB: [54, -22], aux: 1 },
  // compra de jogo: de costas, andando embora, a mão de trás acenando por cima do ombro
  gngCompraVira: { hip: [4, -76], ln: 6, hd: -4, hF: [14, 30], hB: [-30, -38], fF: [26, 0], fB: [-22, 0] },
  gngCompraAnda: { hip: [6, -76], ln: 8, hd: -4, hF: [18, 28], hB: [-24, -46], fF: [-20, 0], fB: [28, 0] },
  gngCotovelo: { hip: [8, -70], ln: 14, hd: -8, hF: [44, -30], hB: [-20, 14], fF: [44, 0], fB: [-36, 0] },
}));

// o rolê: destino fixado no primeiro quadro (colado, 64 além do rival; senão 190 à frente) e o corpo vai até lá
function gngRoleScript(M, F, O, f) {
  const lim = gngLim();
  if (f === 1) {
    const ox = gngOx(O), fx = gngFx(F), perto = Math.abs(ox - fx) < GNG_ROLE_PERTO;
    let tx = perto ? ox + F.face * GNG_ROLE_GAP : F.x + F.face * GNG_ROLE_DIST;
    // na parede não há espaço atrás do rival: para do lado de cá
    if (perto && Math.abs(tx) > lim) tx = F.x;
    F.gngRoleTx = clamp(tx, -lim, lim); F.gngRoleCruza = perto ? 1 : 0;
  }
  if (f <= GNG_ROLE_F) F.vx = (F.gngRoleTx - F.x) / ((GNG_ROLE_F + 1 - f) * DT);
  else F.vx = 0;
  if (f === GNG_ROLE_F && F.gngRoleCruza) { gngFaceO(F, O); emit(M, 'gngCruza', F, { x0: F.x, x1: F.x }); }
}

Object.assign(MOVES.capoeira, {
  // ---------- leve ----------
  // (preparo 6, a ficha dizia 8; e a Chapa de Frente 7, a ficha dizia 9: o que o elenco usa nesses golpes. Desvio
  // aprovado pelo usuário em 30/11/2026, junto com a vida 1000 e +15% de dano, para o nível 8 chegar a 40%)
  LF: {
    name: 'Cabeçada', s: 6, a: 4, r: 16,
    anim: [[0, 'ready'], [3, 'gngCabecaW', 'o'], [6, { p: 'gngCabeca', gh: 0.7 }, 'snap'], [10, 'gngCabeca'], [16, 'gngCabecaFim', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 420], [6, 520], [9, 120], [11, 0]],
    hits: [{ f: 6, n: 4, seg: [GNG_CAB, GNG_OMBRO], pad: 22, dmg: 40, stun: 20, bstun: 12, kb: [260, 0], stop: 6, h: 'mid', fx: 'gngCabeca', sfx: 'gngForte' }],
    ev: [[2, 'gngPe']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  LU: {
    name: 'Escala', s: 7, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'gngEscalaW', 'o'], [7, { p: 'gngEscala', gh: 0.7 }, 'snap'], [11, 'gngEscala'], [16, 'gngEscalaFim', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 400], [6, 160], [8, 0]],
    hits: [{ f: 7, n: 4, seg: GNG_MAO, pad: 20, dmg: 34, stun: 18, bstun: 11, kb: [50, -640], akb: [50, -640], stop: 5, h: 'high', fx: 'gngTapa', sfx: 'gngTapa', jp: 0 }],
    ev: [[7, 'gngSopro']],
    cancel: ['H', 'HU', 'K', 'S', 'X'], cw: [7, 18],
  },
  LD: {
    name: 'Cutelo de Cocorinha', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'gngCuteloW', 'o'], [6, { p: 'gngCutelo', gh: 0.5 }, 'snap'], [9, 'gngCutelo'], [14, { p: 'gngCoco', hF: [34, 30] }, 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [2, 380], [5, 140], [7, 0]],
    hits: [{ f: 6, n: 3, seg: GNG_MAO, pad: 17, dmg: 26, stun: 15, bstun: 10, kb: [160, 0], stop: 4, h: 'low', fx: 'gngTapa', sfx: 'gngTapa' }],
    ev: [[6, 'gngPe']],
    cancel: ['K', 'KD', 'H', 'S', 'X'], cw: [6, 15],
  },
  LB: {
    name: 'Telefone', s: 5, a: 4, r: 15,
    anim: [[0, 'ready'], [3, 'gngFoneW', 'o'], [5, { p: 'gngFone', gh: 0.5 }, 'snap'], [9, 'gngFone'], [14, { p: 'gngFoneFim', gh: 0.2 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 360], [5, 160], [8, 0], [10, -340], [15, 0]],
    hits: [{ f: 5, n: 4, seg: GNG_PALMAS, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [120, 0], stop: 5, h: 'high', fx: 'gngTapa', sfx: 'gngTapa' }],
    ev: [[5, 'gngPalmaSeca']],
    cancel: ['K', 'KB', 'H', 'S', 'X'], cw: [5, 16],
  },
  // ---------- chute ----------
  KF: {
    name: 'Chapa de Frente', s: 7, a: 4, r: 17,
    anim: [[0, 'ready'], [3, 'gngChapaW', 'o'], [7, { p: 'gngChapa', gh: 0.8 }, 'snap'], [11, 'gngChapa'], [16, { p: 'gngChapaFim', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [6, 520], [10, 160], [12, 0]],
    hits: [{ f: 7, n: 4, seg: GNG_PERNA, pad: 20, dmg: 44, stun: 20, bstun: 13, kb: [420, 0], stop: 6, h: 'mid', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[7, 'gngSola']],
    cancel: ['H', 'HF', 'S', 'X'], cw: [7, 19],
  },
  KU: {
    name: 'Meia-Lua de Frente', s: 8, a: 5, r: 20,
    anim: [[0, 'ready'], [4, 'gngMLFW', 'o'], [8, { p: 'gngMLF', gh: 0.8 }, 'snap'], [13, { p: 'gngMLF', fF: [50, -150], gh: 0.5 }], [19, { p: 'gngMartFim', gh: 0 }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [3, 380], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 5, seg: GNG_PERNA, pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [40, -880], akb: [40, -880], stop: 6, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 }],
    ev: [[8, 'gngArcoAlto']],
    jc: true, cancel: ['H', 'HU', 'S', 'X'], cw: [8, 22],
  },
  // coice de mula: as duas mãos presas no chão (quadros 5 a 18) e o calcanhar sai para trás
  KB: {
    name: 'Coice de Mula', s: 10, a: 4, r: 19,
    anim: [[0, 'ready'], [3, 'gngCompW', 'o'], [5, 'gngCoiceW', 'o'], [10, { p: 'gngCoice', gh: 0.8 }, 'snap'], [14, 'gngCoice'], [18, { p: 'gngCoiceW', gh: 0 }, 'o'], [25, { p: 'gngCompW', fB: [-36, 0] }, 'sine'], [33, 'ready', 'sine']],
    vel: [[0, 0], [1, 520], [4, 0]],
    hits: [{ f: 10, n: 4, seg: GNG_PERNAB, pad: 21, dmg: 46, stun: 20, bstun: 13, kb: [320, 0], stop: 6, h: 'mid', fx: 'gngChute', sfx: 'gngForte' }],
    ev: [[5, 'gngMaoChao'], [10, 'gngSola']],
    cancel: ['H', 'S', 'X'], cw: [10, 22],
  },
  // ---------- ← especial: Rolê ----------
  SB: {
    name: 'Rolê', s: GNG_ROLE_F, a: 1, r: 11, special: true, cd: GNG_ROLE_CD, gngEsq: [3, 14], gngEsqLow: true, whiffCancel: true,
    desc: 'Rola rente ao chão, por baixo de golpe e de projétil; colado, sai do outro lado.',
    anim: [[0, 'ready'], [3, { p: 'gngRole', rot: 40, gh: 0.5 }, 'o'], [9, { p: 'gngRole', rot: 220, gh: 0.8 }, 'l'], [14, { p: 'gngRole', rot: 330, hip: [0, -34], gh: 0.5 }, 'l'], [17, { p: 'gngCoco', rot: 360, gh: 0.2 }, 'o'], [28, { p: 'ready', rot: 360, gh: 0 }, 'sine']],
    noPush: [1, GNG_ROLE_F],
    script: gngRoleScript,
    ev: [[2, 'gngPe'], [9, 'gngRolaPo']],
    cancel: ['L1', 'K', 'KD'], cw: [14, 20],
  },
  // ---------- no ar ↓ ----------
  JLD: {
    name: 'Joelhada que Desce', s: 6, a: 8, r: 10, air: true, landLag: 6,
    anim: [[0, 'gngFall'], [3, 'gngJoelhoW', 'o'], [6, { p: 'gngJoelho', gh: 0.6 }, 'snap'], [14, { p: 'gngJoelho', gh: 0.3 }], [24, { p: 'gngFall', gh: 0 }, 'sine']],
    impulse: [[6, 760, 220]],
    hits: [{ f: 6, n: 8, seg: ['hip', 'kF'], pad: 26, dmg: 28, stun: 18, kb: [180, -160], akb: [160, 420], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[6, 'gngSopro']],
    cancel: ['JK', 'JH'], cw: [6, 18],
  },
  JHD: {
    name: 'Calcanhar de Cima', s: 10, a: 8, r: 12, air: true, landLag: 9,
    anim: [[0, 'gngFall'], [5, { p: 'gngCalcW', gh: 0.3 }, 'o'], [10, { p: 'gngCalc', gh: 0.9 }, 'snap'], [18, { p: 'gngCalc', gh: 0.4 }], [30, { p: 'gngFall', gh: 0 }, 'sine']],
    impulse: [[10, 860, 140]],
    hits: [{ f: 10, n: 8, seg: GNG_PERNA, pad: 25, dmg: 50, stun: 22, kb: [220, -200], akb: [140, 900], gb: true, stop: 8, h: 'high', fx: 'gngForte', sfx: 'gngForte', big: 1 }],
    ev: [[5, 'gngArcoAlto'], [10, 'gngSopro']],
  },
  JKD: {
    name: 'Mergulho de Dois Pés', s: 8, a: 12, r: 10, air: true, landLag: 9,
    anim: [[0, 'gngFall'], [4, { p: 'gngDoisPesW', gh: 0.3 }, 'o'], [8, { p: 'gngDoisPes', gh: 0.9 }, 'snap'], [20, { p: 'gngDoisPes', gh: 0.5 }], [30, { p: 'gngFall', gh: 0 }, 'sine']],
    impulse: [[8, 900, 560]],
    hits: [{ f: 8, n: 12, seg: GNG_PES, pad: 24, dmg: 40, stun: 20, kb: [300, -140], akb: [260, 500], stop: 6, h: 'high', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[8, 'gngSopro']],
  },
  // ---------- leve ×3: Compra de Jogo ----------
  // o tapa de costas vira o corpo; ele sai andando de costas, a mão acenando, e o rival vai atrás (puxado pelo roteiro);
  // o giro traz o cotovelo e a cabeçada no peito fecha
  LC: {
    name: 'Compra de Jogo', s: 3, a: 33, r: 22, multi: true,
    anim: [
      [0, 'gngGod'], [1, { p: 'gngGodW', gh: 0.2 }, 'o'], [3, { p: 'gngGod', gh: 0.6 }, 'snap'], [7, { p: 'gngCompraVira', turn: 1, gh: 0.3 }, 'o'],
      [12, { p: 'gngCompraAnda', turn: 1, gh: 0 }, 'sine'], [17, { p: 'gngCompraVira', turn: 1, hB: [-36, -30] }, 'sine'], [21, { p: 'gngCompraAnda', turn: 1.2 }, 'sine'],
      [24, { p: 'gngCotovelo', turn: 2, gh: 0.8 }, 'snap'], [27, { p: 'gngCotovelo', turn: 2 }], [30, { p: 'gngCabecaW', turn: 2, gh: 0.4 }, 'o'], [33, { p: 'gngCabeca', turn: 2, gh: 1 }, 'snap'], [38, { p: 'gngCabeca', turn: 2, gh: 0.4 }],
      [46, { p: 'gngCabecaFim', turn: 2, gh: 0 }, 'o'], [58, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: GNG_MAOB, pad: 24, dmg: 22, stun: 30, bstun: 9, kb: [20, 0], stop: 3, h: 'high', fx: 'gngTapa', sfx: 'gngTapa' },
      { f: 24, n: 3, box: [0, -170, 120, 170], dmg: 42, stun: 28, bstun: 10, kb: [0, 0], stop: 5, h: 'high', fx: 'gngChute', sfx: 'gngTapa' },
      { f: 33, n: 4, box: [0, -170, 130, 170], dmg: 60, stun: 36, bstun: 16, kb: [420, -80], akb: [420, -260], stop: 10, h: 'mid', fx: 'gngCabeca', sfx: 'gngForte', big: 2 },
    ],
    ev: [[3, 'gngPalmaSeca'], [8, 'gngVem'], [24, 'gngGiro'], [33, 'gngPe']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 76, 560);
      gngFloCombo(M, F, O, f, 14);
      if (!gngCanHold(F, O)) return;
      gngPin(M, F, O, f, 4, 32, 'hitHigh');
      // sai andando de costas (o corpo recua 70) e o rival vem atrás, tropeçando, sempre a 86 dele
      if (f >= 7 && f <= 21) {
        F.vx = -F.face * 280;
        O.x = clamp(lerp(O.x, F.x + F.face * 86, 0.35), -gngLim(), gngLim());
        if (O.anim !== 'stagger') playAnim(O, 'stagger');
      } else if (f >= 22 && f <= 34) gngChase(F, O, 74, 420);
    },
    cancel: ['X'], cw: [37, 52],
  },
});
