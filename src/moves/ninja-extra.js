// Ninja da Sombra — os golpes SEM BREU. Nenhum comando morre: com Breu menor que o custo, pisada ou o prego em recarga,
// o golpe pago troca no quadro 1 (startMove no script, padrão de nevoa-extra.js) pelo id D* abaixo, com animação e
// caixas próprias. São de corpo (a sombra não age) e rendem Breu como os golpes de corpo.
//   DSN  Kunai Solta      uma kunai reta (22)
//   DSF  Passo Rasteiro   desliza 140 agachado (caixa de agachado) e corta o tornozelo (34)
//   DSD  Corte Agachado   agacha e corta rente (30)
//   DSB  Kunai Rasteira   a kunai rasteira, sem prego (20)
//   DHD  Rasteira Funda   a perna, longe, derruba (30)
//   DJS  Kunai em Diagonal  do ar, a 45° (22)
//   DJD  Mergulho Comum   desce a 60° com os dois pés (30)
'use strict';

Object.assign(KGE_DEF.poses, kgePoses({
  kgeAtira: { hip: [8, -60], ln: 24, hd: -6, hF: [58, -16], hB: [-30, 16], fF: [50, 0], fB: [-44, -3], swa: 0, sw: 0 },
  kgeAtiraW: { hip: [-8, -60], ln: 10, hd: -2, hF: [-10, -20], hB: [16, 20], fF: [40, 0], fB: [-46, -3], swa: 200 },
  kgeDesliza: { hip: [6, -36], ln: 40, hd: -12, hF: [40, 30], hB: [-30, 20], fF: [64, -2], fB: [-36, -2], swa: 130 },
  kgeCorteBaixo: { hip: [4, -38], ln: 40, hd: -8, hF: [52, 34], hB: [-26, 16], fF: [50, 0], fB: [-42, -2], swa: 170 },
  kgeRasteiraFunda: { hip: [-4, -28], ln: 48, hd: -10, hF: [30, 30], hB: [-34, 14], fF: [100, -3], fB: [-40, 0], swa: 150 },
  kgeAtiraAr: { hip: [0, -90], ln: 30, hd: 16, hF: [50, 24], hB: [-30, 8], fF: [-6, -40], fB: [-28, -24], swa: 40, sw: 0 },
  kgeMergulhoComum: { hip: [0, -90], ln: -24, hd: 12, hF: [-10, 16], hB: [-34, 8], fF: [70, 16], fB: [56, 4], swa: 140 },
}));

const KGE_ATIRA_ANIM = [[0, 'ready'], [4, 'kgeAtiraW', 'o'], [8, { p: 'kgeAtira', gh: 0.3 }, 'snap'], [12, 'kgeAtira'], [18, { p: 'kgeAlert', sw: 1, gh: 0, aux: 0 }, 'o'], [24, 'ready', 'sine']];

Object.assign(MOVES.ninja, {
  DSN: {
    name: 'Kunai Solta', s: 8, a: 2, r: 14, special: true, hidden: true,
    desc: 'Sem Breu: a sombra não responde e ele atira uma kunai reta.',
    anim: KGE_ATIRA_ANIM,
    proj: [[8, 'kgeKunai', { a: 0, dy: -96, ganho: KGE_GANHO_LEVE }]],
    hits: [],
    ev: [[8, 'kgeLancaFx']],
  },
  DSF: {
    name: 'Passo Rasteiro', s: 8, a: 6, r: 14, special: true, hidden: true,
    desc: 'Sem Breu: desliza agachado e corta o tornozelo.',
    anim: [[0, 'ready'], [3, { p: 'kgeAgacha', gh: 0.3 }, 'o'], [8, { p: 'kgeDesliza', gh: 0.5 }, 'snap'], [14, 'kgeDesliza'], [20, { p: 'kgeAgacha', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 780], [12, 700], [14, 0]],
    hits: [{ f: 8, n: 6, seg: KGE_BRACO, pad: 16, dmg: 34, stun: 20, bstun: 12, kb: [200, 0], stop: 5, h: 'low', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[2, 'kgeMudoFx']],
    cancel: ['X'], cw: [8, 20],
  },
  DSD: {
    name: 'Corte Agachado', s: 6, a: 3, r: 14, special: true, hidden: true,
    desc: 'Sem Breu: agacha e corta rente ao chão.',
    anim: [[0, 'ready'], [3, { p: 'kgeAgacha', hF: [10, 20] }, 'o'], [6, { p: 'kgeCorteBaixo', gh: 0.4 }, 'snap'], [9, 'kgeCorteBaixo'], [16, { p: 'kgeAgacha', gh: 0 }, 'o'], [23, 'ready', 'sine']],
    hits: [{ f: 6, n: 3, seg: KGE_BRACO, pad: 16, dmg: 30, stun: 18, bstun: 11, kb: [180, 0], stop: 4, h: 'low', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true }],
    ev: [[6, 'kgeRiscoFx']],
    cancel: ['X'], cw: [6, 16],
  },
  DSB: {
    name: 'Kunai Rasteira', s: 9, a: 2, r: 16, special: true, hidden: true,
    desc: 'Sem Breu ou com o prego em recarga: a kunai rasteira, sem prego.',
    anim: [[0, 'ready'], [5, 'kgeArremessaW', 'o'], [9, { p: 'kgeArremessa', gh: 0.4 }, 'snap'], [14, 'kgeArremessa'], [20, { p: 'kgeAgacha', sw: 1, gh: 0 }, 'o'], [27, 'ready', 'sine']],
    proj: [[9, 'kgeKunai', { a: 0, dy: -14, dmg: 20, h: 'low', ganho: KGE_GANHO_LEVE }]],
    hits: [],
    ev: [[9, 'kgeLancaFx']],
  },
  DHD: {
    name: 'Rasteira Funda', s: 10, a: 5, r: 20, hidden: true,
    desc: 'Sem Breu: a perna vai longe, rente ao chão, e derruba.',
    anim: [[0, 'ready'], [5, 'kgeKDW', 'o'], [10, { p: 'kgeRasteiraFunda', gh: 0.4 }, 'snap'], [15, 'kgeRasteiraFunda'], [24, { p: 'kgeKDW', gh: 0 }, 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 0]],
    hits: [{ f: 10, n: 5, seg: KGE_PE_Q, pad: 16, dmg: 30, stun: 20, bstun: 12, kb: [150, 0], kd: true, stop: 5, h: 'low', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
    ev: [[10, 'kgeVarreFx']],
    cancel: ['X'], cw: [10, 24],
  },
  DJS: {
    name: 'Kunai em Diagonal', s: 6, a: 2, r: 12, air: true, special: true, hidden: true, landLag: 8,
    desc: 'Sem Breu: do ar, a kunai desce a 45°.',
    anim: [[0, 'kgeFall'], [3, { p: 'kgeArQueda', hF: [10, -30], swa: 220 }, 'o'], [6, { p: 'kgeAtiraAr', gh: 0.3 }, 'snap'], [10, 'kgeAtiraAr'], [20, { p: 'kgeFall', sw: 1, gh: 0 }, 'sine']],
    proj: [[6, 'kgeKunai', { a: 45, dy: -70, dmg: 22, ganho: KGE_GANHO_LEVE }]],
    hits: [],
    ev: [[6, 'kgeLancaFx']],
  },
  DJD: {
    name: 'Mergulho Comum', s: 7, a: 20, r: 8, air: true, special: true, hidden: true, landEnds: true, landLag: 14,
    desc: 'Sem Breu: desce a 60° com os dois pés.',
    anim: [[0, 'kgeFall'], [4, { p: 'kgeRola', gh: 0.3 }, 'o'], [7, { p: 'kgeMergulhoComum', gh: 0.5 }, 'snap'], [27, 'kgeMergulhoComum'], [35, { p: 'kgeFall', gh: 0 }, 'sine']],
    impulse: [[7, 1160, 670]],
    hits: [{ f: 7, n: 20, seg: [KGE_PE, KGE_PE_T], pad: 18, dmg: 30, stun: 18, kb: [220, -160], akb: [200, 640], stop: 5, h: 'high', fx: 'kgeSolaHit', sfx: 'kgeSola' }],
  },
});
