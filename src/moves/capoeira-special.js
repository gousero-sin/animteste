// Mestre da Ginga — as PERGUNTAS e as respostas, os especiais, a Chamada de Angola, o supremo e a IA.
//   especial        Finta de Martelo      pergunta (gngAsk 9): livre Queixada · fechado QNF Banda · aberto QNA Esquiva de Lado
//   → especial      Aú de Malícia         pergunta (10): livre Aú Batido · QFF Vingativa · QFA Aú Fechado
//   ↓ especial      Negativa              esquiva baixa 3 a 16 e a rasteira (48 e puxa, se esquivou de verdade)
//   ↑ especial      S-Dobrado             anti-aéreo: a mão da frente no chão e as pernas sobem em hélice
//   ↓ pesado        Chamada de Angola     para de gingar; +1 de Malícia por quadro com o rival perto
//   ← pesado        Compasso Fingido      pergunta (11): livre meia-lua atrasada · QBF Arrastão · QBA Queda de Rins
//   no ar especial  Folha Seca            pergunta (7): livre Martelo Voador · QJF Tesoura · QJA Mortal de Folha
//   no ar ↓ esp.    Chapéu de Couro       mergulho girando com o calcanhar
//   supremo         Roda ao Pé do Berimbau  CINE.gngRoda
// As oito respostas (Q**) são golpes ocultos: não aparecem na lista de golpes nem têm comando; só a leitura as solta.
'use strict';

const GNG_X_LEN = 300, GNG_X_FINAL = 226, GNG_X_OPEN = 24, GNG_X_FINAL_DMG = 94;
// os seis golpes da roda: [quadro, dano]
const GNG_X_GOLPES = [[60, 16], [76, 20], [96, 24], [116, 28], [138, 30], [164, 36]];
const GNG_X_BONUS_DIV = 5;        // a bênção final ganha floor(Malícia / 5), até +20
const GNG_X_CHASE = [7, 15, 56, 1600];   // a cabeçada persegue: [do quadro, até o quadro, para a, velocidade máxima]
const GNG_DERRUBA = [6, -64, 88, 64];   // a caixa curta das derrubadas: 90 à frente, do joelho para baixo
// do nível 6 para cima a pergunta solta de meia distância sai menos: ali o cérebro da CPU joga o neutro melhor que ela
// (medido no equilíbrio do nível 8)
const GNG_AI_SOLTA_ALTO = 0.3, GNG_AI_BATEDOR = 0.3;
const GNG_AI_TIRO = 320;          // o Rolê da IA passa por baixo do tiro que vem a menos disto

Object.assign(GNG_DEF.poses, gngPoses({
  // a ameaça do martelo: a perna sobe de verdade até a metade do chute
  gngAmeaca: { hip: [-4, -82], ln: -14, hd: 6, hF: [18, 14], hB: [-18, 22], fF: [60, -80], fB: [-12, 0], aux: 0.4 },
  // queixada: o corpo sai para trás e a perna vem de fora para dentro, alta
  gngQueixW: { hip: [-12, -74], ln: -10, hd: 4, hF: [10, 6], hB: [-26, 10], fF: [34, 0], fB: [-48, 0] },
  gngQueix: { hip: [2, -84], ln: -18, hd: 6, hF: [-10, 18], hB: [-30, 14], fF: [94, -108], fB: [-14, 0], aux: 1 },
  gngQueixFim: { hip: [0, -80], ln: -8, hd: 4, hF: [6, 20], hB: [-22, 18], fF: [56, -30], fB: [-14, 0], aux: 0.3 },
  // banda: entra baixo, o calcanhar engancha atrás da perna dele e a mão empurra o peito
  gngBandaW: { hip: [6, -56], ln: 18, hd: -6, hF: [34, -10], hB: [10, 20], fF: [50, 0], fB: [-36, 0] },
  gngBanda: { hip: [22, -52], ln: 28, hd: -10, hF: [58, -18], hB: [-20, 24], fF: [86, -6], fB: [-34, 0], aux: 0.6 },
  gngBandaFim: { hip: [14, -56], ln: 16, hd: -6, hF: [40, 0], hB: [-10, 24], fF: [58, 0], fB: [-36, 0] },
  // esquiva de lado: o tronco some para trás e o golpe passa no vazio
  gngEsqLado: { hip: [-22, -70], ln: -30, hd: 16, hF: [10, -10], hB: [-24, 6], fF: [26, 0], fB: [-52, 0] },
  // aú batido: de ponta-cabeça numa mão só (rot 180; valores antes do giro) e o pé desce
  gngBatidoW: { hip: [0, -90], ln: 0, hd: 0, hF: [8, -38], hB: [-34, -16], fF: [-30, -50], fB: [30, -30], aux: 1 },
  gngBatido: { hip: [0, -90], ln: 0, hd: 0, hF: [8, -38], hB: [-34, -16], fF: [-84, -70], fB: [34, -40], aux: 1 },
  // vingativa: a perna entra atrás das pernas dele e o ombro empurra
  gngVinga: { hip: [12, -64], ln: 24, hd: -8, hF: [56, 4], hB: [-18, 26], fF: [80, 0], fB: [-30, 0], aux: 0.5 },
  // chapa de chão: de lado, as duas mãos no chão atrás, e a sola sai rente
  gngChapaChaoW: { hip: [-6, -40], ln: -70, hd: 30, hF: [18, 54], hB: [-4, 57], fF: [30, -40], fB: [10, -10] },
  gngChapaChao: { hip: [2, -44], ln: -74, hd: 34, hF: [11, 56], hB: [-11, 57], fF: [90, -58], fB: [20, -8], aux: 1 },
  // a rasteira que sai da negativa: a perna estendida engancha e puxa
  gngNegRast: { hip: [0, -28], ln: -50, hd: 34, hF: [34, -8], hB: [-24, 58], fF: [88, -2], fB: [-6, 0], aux: 0.7 },
  gngNegPuxa: { hip: [-8, -30], ln: -46, hd: 30, hF: [30, -10], hB: [-16, 60], fF: [52, -2], fB: [-10, 0] },
  // S-dobrado: a mão da frente no chão e as pernas sobem uma depois da outra, em hélice
  gngSDobW: { hip: [-4, -34], ln: 60, hd: -14, hF: [6, 58], hB: [-30, 10], fF: [36, 0], fB: [-40, 0] },
  gngSDob1: { hip: [10, -60], ln: 100, hd: -20, hF: [-14, 51], hB: [-40, 0], fF: [30, 0], fB: [60, -130], aux: 1 },
  gngSDob2: { hip: [14, -70], ln: 110, hd: -24, hF: [-16, 52], hB: [-44, 6], fF: [50, -150], fB: [84, -88], aux: 1 },
  gngSDobFim: { hip: [8, -44], ln: 70, hd: -16, hF: [-10, 60], hB: [-30, 10], fF: [60, 0], fB: [-10, 0], aux: 0.3 },
  // arrastão: mergulha rente ao chão, abraça as duas pernas e puxa
  gngArrW: { hip: [0, -36], ln: 50, hd: -10, hF: [40, 30], hB: [30, 36], fF: [30, 0], fB: [-40, 0] },
  gngArr: { hip: [30, -26], ln: 78, hd: -28, hF: [56, 18], hB: [50, 26], fF: [-10, 0], fB: [-52, 0] },
  gngArrPuxa: { hip: [-4, -36], ln: 36, hd: -4, hF: [44, 34], hB: [38, 38], fF: [28, 0], fB: [-44, 0] },
  // queda de rins: os dois pés saem um depois do outro, de baixo para cima
  gngQR1: { hip: [0, -52], ln: -96, hd: 22, hF: [12, 47], hB: [-8, 47], fF: [88, -88], fB: [44, -64], aux: 1 },
  gngQR2: { hip: [2, -56], ln: -98, hd: 22, hF: [10, 49], hB: [-10, 49], fF: [50, -70], fB: [80, -128], aux: 1 },
  // no ar: a ameaça, o martelo voador, a tesoura, o mortal de folha e o pisão
  gngMartArW: { hip: [0, -90], ln: -4, hd: 2, hF: [24, 8], hB: [-16, 20], fF: [28, -52], fB: [-10, -40] },
  gngAmeacaAr: { hip: [0, -90], ln: -12, hd: 6, hF: [18, 12], hB: [-18, 20], fF: [58, -82], fB: [-10, -44], aux: 0.4 },
  gngMartAr: { hip: [0, -88], ln: -24, hd: 8, hF: [14, 16], hB: [-24, 20], fF: [82, -58], fB: [-12, -44], aux: 0.7 },
  gngTesoura: { hip: [0, -88], ln: -34, hd: 18, hF: [-14, -28], hB: [-42, -16], fF: [74, -52], fB: [50, -14], aux: 1 },
  gngTesouraFecha: { hip: [0, -88], ln: -40, hd: 20, hF: [-10, -30], hB: [-40, -20], fF: [66, -28], fB: [62, -40], aux: 0.6 },
  gngPisaoW: { hip: [0, -90], ln: 6, hd: 0, hF: [30, -34], hB: [-30, -34], fF: [20, -50], fB: [-8, -44] },
  gngPisao: { hip: [0, -90], ln: 12, hd: -6, hF: [34, -30], hB: [-34, -26], fF: [16, -6], fB: [-10, -46], aux: 0.8 },
  // chapéu de couro: o calcanhar na frente, descendo
  gngChapeuW: { hip: [0, -90], ln: 10, hd: -4, hF: [26, -10], hB: [-20, 10], fF: [20, -56], fB: [-14, -40] },
  gngChapeu: { hip: [0, -88], ln: -36, hd: 18, hF: [-18, -30], hB: [-44, -12], fF: [62, -30], fB: [-16, -58], aux: 1 },
  // a cabeçada que abre a roda: os braços abertos como na chamada, e a testa entra
  gngCabW: { hip: [-10, -70], ln: -14, hd: -16, hF: [40, -26], hB: [-34, -30], fF: [36, 0], fB: [-44, 0] },
  gngCab: { hip: [24, -64], ln: 46, hd: 14, hF: [-10, 38], hB: [-22, 40], fF: [62, 0], fB: [-40, 0] },
}));

// as derrubadas só pegam quem está no chão: no ar (pela posição do fim do quadro passado, igual nos dois slots) o acerto
// fica mascarado; se ele pousar ainda dentro dos ativos, volta a valer
function gngSoChao(F, O) {
  const h = histAt(O, 0), air = (h ? h.y : O.y) < -2;
  if (air) F.hitMask |= 1; else if (!F.connected) F.hitMask &= ~1;
}
const gngCaiDeBanda = (M, A, D) => { if (D.st === 'juggle' && D.hp > 0) playAnim(D, 'gngBanda'); };

Object.assign(MOVES.capoeira, {
  // ---------- especial: Finta de Martelo ----------
  SN: {
    name: 'Finta de Martelo', s: 17, a: 4, r: 20, special: true, gngAsk: 9,
    desc: 'Ameaça o martelo e pergunta. Guarda fechada leva a banda; golpe solto leva o martelo de verdade.',
    anim: [[0, 'ready'], [4, 'gngMartW', 'o'], [9, { p: 'gngAmeaca', glow: 0.4 }, 'o'], [12, { p: 'gngQueixW', gh: 0.4 }, 'o'], [17, { p: 'gngQueix', gh: 0.9, glow: 0.6 }, 'snap'],
      [21, { p: 'gngQueix', fF: [70, -130], gh: 0.4 }], [28, { p: 'gngQueixFim', gh: 0, glow: 0 }, 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [4, 110], [8, 0], [12, 0], [14, 720], [18, 160], [21, 0]],
    script(M, F, O, f) { gngPergunta(M, F, O, f, { fechado: 'QNF', aberto: 'QNA' }); },
    hits: [{ f: 17, n: 4, seg: GNG_PERNA, pad: 20, dmg: 60, stun: 24, bstun: 14, kb: [420, -100], gngAkb: [120, -520], stop: 7, h: 'high', fx: 'gngForte', sfx: 'gngChute', big: 1 }],
    ev: [[4, 'gngArco'], [17, 'gngArcoAlto']],
    cancel: ['X'], cw: [17, 30],
  },
  // fechado: a banda. Entra por baixo, engancha e empurra (não se bloqueia; curta, e cara se errar)
  QNF: {
    name: 'Banda', s: 7, a: 3, r: 26, hidden: true,
    anim: [[0, 'gngAmeaca'], [3, { p: 'gngBandaW', gh: 0.5 }, 'o'], [7, { p: 'gngBanda', gh: 0.8 }, 'snap'], [10, 'gngBanda'], [16, { p: 'gngBandaFim', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 380], [3, 560], [6, 160], [8, 0]],
    script(M, F, O, f) { if (gngMandinga(M, F, O, f, 'QNA')) return; gngSoChao(F, O); },
    hits: [{ f: 7, n: 3, box: GNG_DERRUBA, dmg: 34, stun: 30, kb: [160, 0], kd: true, unblock: true, stop: 7, h: 'low', fx: 'gngBanda', sfx: 'gngBanda', onHit: gngCaiDeBanda }],
    ev: [[7, 'gngVarre']],
  },
  // aberto: a esquiva de lado e o martelo de verdade
  QNA: {
    name: 'Esquiva de Lado', s: 10, a: 4, r: 16, hidden: true, gngEsq: [1, 9],
    anim: [[0, 'gngAmeaca'], [3, { p: 'gngEsqLado', gh: 0.7 }, 'o'], [7, { p: 'gngMartW', gh: 0.4 }, 'o'], [10, { p: 'gngMart', gh: 0.9, glow: 0.7 }, 'snap'], [14, 'gngMart'], [19, { p: 'gngMartFim', gh: 0, glow: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, -180], [4, 0], [7, 0], [8, 640], [12, 200], [15, 0]],
    script(M, F, O, f) { gngMandinga(M, F, O, f, 'QNF'); },
    hits: [{ f: 10, n: 4, seg: GNG_PERNA, pad: 21, dmg: 62, stun: 26, bstun: 14, kb: [460, -80], stop: 8, h: 'high', fx: 'gngForte', sfx: 'gngForte', big: 1 }],
    ev: [[2, 'gngVazio'], [10, 'gngArco']],
  },

  // ---------- → especial: Aú de Malícia ----------
  SF: {
    name: 'Aú de Malícia', s: 16, a: 4, r: 16, special: true, gngAsk: 10,
    desc: 'Ameaça passar por cima. Guarda fechada: passa e derruba por trás. Golpe solto: o aú fecha e chuta do chão.',
    anim: [[0, 'ready'], [3, { p: 'gngAuW', gh: 0.4 }, 'o'], [6, { p: 'gngAu', rot: 100, hip: [0, -66], hF: [44, -34], gh: 0.9 }, 'l'], [10, { p: 'gngAu', rot: 170, hip: [0, -84], gh: 1, glow: 0.4 }, 'l'],
      [13, { p: 'gngBatidoW', rot: 180, gh: 0.6 }, 'o'], [16, { p: 'gngBatido', rot: 180, gh: 0.9, glow: 0.7 }, 'snap'], [20, { p: 'gngBatido', rot: 180, fF: [-70, -40] }], [26, { p: 'gngCoco', rot: 360, gh: 0.2, glow: 0 }, 'o'], [36, { p: 'ready', rot: 360, gh: 0 }, 'sine']],
    vel: [[0, 0], [2, 1260], [9, 1260], [12, 200], [14, 0]],
    script(M, F, O, f) { gngPergunta(M, F, O, f, { fechado: 'QFF', aberto: 'QFA' }); },
    hits: [{ f: 16, n: 4, seg: GNG_PERNA, pad: 22, dmg: 58, stun: 24, bstun: 14, kb: [300, -160], gngAkb: [100, -600], stop: 7, h: 'high', fx: 'gngForte', sfx: 'gngChute', big: 1 }],
    ev: [[3, 'gngMaoChao'], [6, 'gngArco'], [16, 'gngArcoAlto']],
    cancel: ['X'], cw: [16, 28],
  },
  // fechado: a vingativa. O aú passa por cima da guarda e a perna entra por trás; joga para o lado de onde ele veio
  QFF: {
    name: 'Vingativa', s: 8, a: 3, r: 23, hidden: true,
    anim: [[0, { p: 'gngAu', rot: 170, hip: [0, -84] }], [3, { p: 'gngAu', rot: 262, hip: [0, -66], gh: 0.8 }, 'l'], [6, { p: 'gngCoco', rot: 360, gh: 0.4 }, 'o'], [8, { p: 'gngVinga', rot: 360, gh: 0.7 }, 'snap'],
      [11, { p: 'gngVinga', rot: 360 }], [18, { p: 'gngBandaFim', rot: 360, gh: 0 }, 'o'], [34, { p: 'ready', rot: 360 }, 'sine']],
    vel: [[0, 300], [3, 0]],
    script(M, F, O, f) {
      // só passa para as costas de quem está ao alcance (medido no fim do quadro passado, igual nos dois slots)
      if (f === 3 && Math.abs(gngOx(O) - gngFx(F)) <= 150) gngCruza(M, F, O, 70);
      if (gngMandinga(M, F, O, f, 'QFA')) return;
      gngSoChao(F, O);
    },
    hits: [{ f: 8, n: 3, box: GNG_DERRUBA, dmg: 36, stun: 30, kb: [260, 0], kd: true, unblock: true, stop: 7, h: 'low', fx: 'gngBanda', sfx: 'gngBanda', onHit: gngCaiDeBanda }],
    ev: [[8, 'gngVarre']],
  },
  // aberto: o aú fecha. Desce nas duas mãos (presas no chão, quadros 8 a 24) e a chapa sai rente
  QFA: {
    name: 'Aú Fechado', s: 12, a: 4, r: 20, hidden: true, gngEsq: [1, 10],
    anim: [[0, { p: 'gngAu', rot: 170, hip: [0, -84] }], [4, { p: 'gngAu', rot: 262, hip: [0, -66], hB: [-44, -30], gh: 0.8 }, 'l'], [8, { p: 'gngChapaChaoW', rot: 360, gh: 0.5 }, 'o'],
      [12, { p: 'gngChapaChao', rot: 360, gh: 0.9, glow: 0.7 }, 'snap'], [16, { p: 'gngChapaChao', rot: 360 }], [24, { p: 'gngChapaChaoW', rot: 360, gh: 0, glow: 0 }, 'o'], [36, { p: 'ready', rot: 360 }, 'sine']],
    vel: [[0, 240], [5, 0]],
    script(M, F, O, f) { gngMandinga(M, F, O, f, 'QFF'); },
    hits: [{ f: 12, n: 4, seg: GNG_PERNA, pad: 22, dmg: 58, stun: 26, bstun: 14, kb: [420, -200], akb: [420, -260], stop: 8, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 1 }],
    ev: [[2, 'gngVazio'], [8, 'gngMaoChao'], [12, 'gngSola']],
  },

  // ---------- ↓ especial: Negativa ----------
  // desce em três quadros; do 3 ao 16 o que é alto e médio passa por cima (e conta). A mão de trás fica presa no chão
  SD: {
    name: 'Negativa', s: 18, a: 4, r: 18, special: true, gngEsq: [3, 16], gngEsqLow: true,
    desc: 'Desce na negativa: golpe alto e médio passa por cima. A rasteira sai em seguida.',
    anim: [[0, 'ready'], [3, { p: 'gngNegativa', gh: 0.5 }, 'snap'], [15, { p: 'gngNegativa', hip: [-14, -28] }], [18, { p: 'gngNegRast', gh: 0.7 }, 'snap'], [22, { p: 'gngNegPuxa', gh: 0.3 }, 'o'], [30, { p: 'gngCoco', gh: 0 }, 'sine'], [40, 'ready', 'sine']],
    vel: [[0, 0], [15, 0], [16, 420], [19, 0]],
    hits: [{ f: 18, n: 4, seg: GNG_PERNA, pad: 18, dmg: 36, stun: 22, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'gngBanda', sfx: 'gngBanda', gngOk: { dmg: 48, pullTo: 60, stun: 30, big: 1 } }],
    ev: [[3, 'gngMaoChao'], [18, 'gngVarre']],
    cancel: ['X'], cw: [18, 30],
  },

  // ---------- ↑ especial: S-Dobrado ----------
  SU: {
    name: 'S-Dobrado', s: 7, a: 7, r: 24, special: true, inv: [1, 6],
    desc: 'Mão no chão e as pernas sobem em hélice.',
    anim: [[0, 'ready'], [3, { p: 'gngSDobW', gh: 0.4 }, 'o'], [7, { p: 'gngSDob1', gh: 0.9, glow: 0.5 }, 'snap'], [9, 'gngSDob1'], [11, { p: 'gngSDob2', gh: 1, glow: 0.7 }, 'snap'], [14, 'gngSDob2'],
      [20, { p: 'gngSDobFim', gh: 0.2, glow: 0 }, 'o'], [28, { p: 'gngCoco', gh: 0 }, 'sine'], [38, 'ready', 'sine']],
    vel: [[0, 0], [1, 300], [3, 0]],
    hits: [
      { f: 7, n: 3, seg: GNG_PERNAB, pad: 22, dmg: 24, stun: 24, bstun: 10, kb: [30, -620], akb: [30, -620], stop: 5, h: 'mid', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 11, n: 3, seg: GNG_PERNA, pad: 24, dmg: 38, stun: 30, bstun: 14, kb: [60, -1050], akb: [60, -1050], stop: 7, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 1, jp: 0 },
    ],
    ev: [[3, 'gngMaoChao'], [7, 'gngArcoAlto'], [11, 'gngGiro']],
    cancel: ['X'], cw: [11, 22],
  },

  // ---------- ↓ pesado: Chamada de Angola ----------
  // o único momento em que ele fica imóvel. Do quadro 14 ao 44, +1 de Malícia por quadro (até +30), só com o rival a
  // menos de 300; vulnerável o tempo todo (apanhar tira o que rendeu e mais 10). Dali cancela nas perguntas e na Negativa
  HD: {
    name: 'Chamada de Angola', s: 14, a: 31, r: 11, cd: GNG_CHAM_CD, gngCham: true, tierCancel: false, whiffCancel: true,
    desc: 'Para de gingar e abre os braços diante do rival. Se ele não bater, a Malícia volta.',
    anim: [[0, 'ready'], [8, { p: 'gngStand', hF: [20, 40], hB: [-16, 40] }, 'o'], [14, 'gngChamada', 'o'], [30, { p: 'gngChamada', hd: -10, hF: [48, -26] }, 'sine'], [44, 'gngChamada', 'sine'], [56, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < GNG_CHAM_F[0] || f > GNG_CHAM_F[1] || F.gngChamAt !== F.mvAt || !gngLive(M)) return;
      if (f === GNG_CHAM_F[0]) { gngRotulo(F, GNG_ROT.CHAMADA); emit(M, 'gngChamada', F, { target: O.slot }); }
      if (F.gngChamG >= GNG_CHAM_MAX || Math.abs(gngOx(O) - gngFx(F)) >= GNG_CHAM_DIST) return;
      F.gngChamG++; gngAdd(M, F, 1, 'chamada');
    },
    cancel: ['SN', 'SF', 'HB', 'SD'], cw: GNG_CHAM_F,
  },

  // ---------- ← pesado: Compasso Fingido ----------
  HB: {
    name: 'Compasso Fingido', s: 20, a: 5, r: 23, gngAsk: 11, tierCancel: false,
    desc: 'As mãos descem como na meia-lua. Guarda fechada: arrastão nas pernas. Golpe solto: queda de rins e dois pés.',
    anim: [[0, 'ready'], [4, 'gngCompW', 'o'], [7, { p: 'gngCompChao', glow: 0.3 }, 'o'], [11, { p: 'gngCompArma', glow: 0.5 }, 'sine'], [16, { p: 'gngCompArma', fB: [-4, -116], gh: 0.4 }, 'sine'],
      [20, { p: 'gngComp', gh: 0.9, glow: 0.8 }, 'snap'], [24, { p: 'gngCompPassa', gh: 0.7 }, 'l'], [28, { p: 'gngCompVolta', gh: 0.3, glow: 0 }, 'o'], [33, { p: 'gngCompSai', gh: 0 }, 'sine'],
      [40, { p: 'gngCompW', fB: [-40, 0] }, 'sine'], [48, 'ready', 'sine']],
    vel: [[0, 0], [1, 460], [5, 120], [7, 0]],
    script(M, F, O, f) { gngPergunta(M, F, O, f, { fechado: 'QBF', aberto: 'QBA' }); },
    hits: [{ f: 20, n: 5, seg: GNG_PERNAB, pad: 20, dmg: 64, stun: 24, bstun: 16, kb: [400, -90], gngAkb: [140, -560], stop: 7, h: 'high', fx: 'gngForte', sfx: 'gngForte', g: 28, big: 1 }],
    ev: [[7, 'gngMaoChao'], [11, 'gngArco'], [20, 'gngArcoAlto']],
    cancel: ['X'], cw: [20, 34],
  },
  // fechado: o arrastão. Mergulha, abraça as duas pernas e puxa
  QBF: {
    name: 'Arrastão', s: 8, a: 3, r: 24, hidden: true,
    anim: [[0, 'gngCompArma'], [3, { p: 'gngArrW', gh: 0.5 }, 'o'], [8, { p: 'gngArr', gh: 0.9 }, 'snap'], [11, 'gngArr'], [14, { p: 'gngArrPuxa', gh: 0.3 }, 'o'], [22, { p: 'gngCoco', gh: 0 }, 'sine'], [35, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [6, 860], [9, 120], [11, -320], [14, 0]],
    script(M, F, O, f) { if (gngMandinga(M, F, O, f, 'QBA')) return; gngSoChao(F, O); },
    hits: [{ f: 8, n: 3, box: [10, -56, 96, 56], dmg: 38, stun: 30, kb: [100, 0], kd: true, unblock: true, pullTo: 56, stop: 8, h: 'low', fx: 'gngBanda', sfx: 'gngBanda',
      onHit(M, A, D) { if (D.st === 'juggle' && D.hp > 0) playAnim(D, 'gngPuxado'); } }],
    ev: [[6, 'gngVarre'], [11, 'gngPe']],
  },
  // aberto: a queda de rins. Cai nos braços (mãos presas no chão), o golpe passa, e os dois pés sobem um depois do outro
  QBA: {
    name: 'Queda de Rins', s: 13, a: 6, r: 22, hidden: true, gngEsq: [2, 12],
    anim: [[0, 'gngCompArma'], [4, { p: 'gngQuedaRins', gh: 0.6 }, 'o'], [10, { p: 'gngQuedaRins', hip: [-2, -50] }], [13, { p: 'gngQR1', gh: 0.9, glow: 0.6 }, 'snap'], [16, { p: 'gngQR2', gh: 1, glow: 0.8 }, 'snap'], [19, 'gngQR2'],
      [25, { p: 'gngCompSai', gh: 0, glow: 0 }, 'o'], [33, { p: 'gngCompW', fB: [-40, 0] }, 'sine'], [41, 'ready', 'sine']],
    script(M, F, O, f) { gngMandinga(M, F, O, f, 'QBF'); },
    hits: [
      { f: 13, n: 3, seg: GNG_PERNA, pad: 22, dmg: 30, stun: 22, bstun: 10, kb: [120, -400], akb: [120, -400], stop: 5, h: 'mid', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 16, n: 3, seg: GNG_PERNAB, pad: 24, dmg: 34, stun: 30, bstun: 14, kb: [200, -900], akb: [200, -900], stop: 7, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 1, jp: 0 },
    ],
    ev: [[2, 'gngVazio'], [4, 'gngMaoChao'], [13, 'gngSola'], [16, 'gngSola']],
  },

  // ---------- no ar: Folha Seca ----------
  JS: {
    name: 'Folha Seca', s: 13, a: 5, r: 14, special: true, air: true, landLag: 8, gngAsk: 7,
    desc: 'No ar, ameaça o martelo. Guarda fechada embaixo: tesoura no pescoço. Golpe solto: mortal para trás e pisão.',
    anim: [[0, 'gngFall'], [4, 'gngMartArW', 'o'], [7, { p: 'gngAmeacaAr', glow: 0.4 }, 'o'], [10, { p: 'gngMartArW', gh: 0.3 }, 'o'], [13, { p: 'gngMartAr', gh: 0.9, glow: 0.6 }, 'snap'], [18, { p: 'gngMartAr', gh: 0.4 }], [32, { p: 'gngFall', gh: 0, glow: 0 }, 'sine']],
    script(M, F, O, f) { gngPergunta(M, F, O, f, { fechado: 'QJF', aberto: 'QJA' }); },
    hits: [{ f: 13, n: 5, seg: GNG_PERNA, pad: 22, dmg: 46, stun: 22, kb: [320, -160], akb: [300, -300], gngAkb: [120, -520], stop: 6, h: 'high', fx: 'gngChute', sfx: 'gngChute', big: 1 }],
    ev: [[4, 'gngArco'], [13, 'gngArcoAlto']],
  },
  // fechado: a tesoura. Desce em cima dele, as pernas fecham e torcem (só em rival no chão)
  QJF: {
    name: 'Tesoura', s: 8, a: 8, r: 12, hidden: true, air: true, landLag: 10,
    anim: [[0, 'gngAmeacaAr'], [4, { p: 'gngTesoura', gh: 0.7 }, 'o'], [8, { p: 'gngTesouraFecha', gh: 0.9 }, 'snap'], [12, { p: 'gngTesouraFecha', turn: 0.3 }, 'o'], [16, { p: 'gngTesouraFecha', turn: 0, gh: 0.3 }, 'sine'], [28, { p: 'gngFall', gh: 0 }, 'sine']],
    script(M, F, O, f) {
      if (f === 1) { F.vy = 320; F.vx = clamp((gngOx(O) - gngFx(F)) * 6, -1000, 1000); }
      gngSoChao(F, O);
    },
    hits: [{ f: 8, n: 8, seg: GNG_PES, pad: 26, dmg: 40, stun: 30, kb: [220, 0], kd: true, unblock: true, stop: 8, h: 'mid', fx: 'gngBanda', sfx: 'gngBanda', onHit: gngCaiDeBanda }],
    ev: [[8, 'gngSopro']],
  },
  // aberto: o mortal de folha. Para no ar (a queda freia em 220), o golpe passa por baixo e o pisão desce
  QJA: {
    name: 'Mortal de Folha', s: 16, a: 8, r: 10, hidden: true, air: true, landLag: 8, gngEsq: [1, 10],
    anim: [[0, 'gngAmeacaAr'], [3, { p: 'gngTuck', rot: -90, gh: 0.7 }, 'o'], [8, { p: 'gngTuck', rot: -260, gh: 0.7 }, 'l'], [12, { p: 'gngPisaoW', rot: -360, gh: 0.4 }, 'o'], [16, { p: 'gngPisao', rot: -360, gh: 0.9, glow: 0.7 }, 'snap'],
      [24, { p: 'gngPisao', rot: -360, gh: 0.4 }], [34, { p: 'gngFall', rot: -360, gh: 0, glow: 0 }, 'sine']],
    script(M, F, O, f) {
      if (f <= 12) { F.vy = Math.min(F.vy, 220); F.vx *= 0.9; }
      if (f === 14) { F.vy = 1150; F.vx = F.face * 120; }
    },
    hits: [{ f: 16, n: 8, seg: GNG_PERNA, pad: 24, dmg: 50, stun: 24, kb: [200, -200], akb: [160, 760], gb: true, stop: 8, h: 'high', fx: 'gngForte', sfx: 'gngForte', big: 1 }],
    ev: [[2, 'gngVazio'], [14, 'gngSopro']],
  },

  // ---------- no ar ↓ especial: Chapéu de Couro ----------
  JSD: {
    name: 'Chapéu de Couro', s: 8, a: 14, r: 10, special: true, air: true, landLag: 12,
    desc: 'Mergulha girando com o calcanhar.',
    anim: [[0, { p: 'gngFall', turn: 0 }], [4, { p: 'gngChapeuW', turn: 1, gh: 0.5 }, 'l'], [8, { p: 'gngChapeu', turn: 2, gh: 1, glow: 0.5 }, 'snap'], [22, { p: 'gngChapeu', turn: 2, gh: 0.6 }], [32, { p: 'gngFall', turn: 2, gh: 0, glow: 0 }, 'sine']],
    // mergulho a 55 graus, 1150 u/s
    impulse: [[8, 942, 660]],
    hits: [{ f: 8, n: 14, seg: GNG_PERNA, pad: 24, dmg: 44, stun: 22, bstun: 12, kb: [240, -200], akb: [200, 760], gb: true, stop: 7, h: 'high', fx: 'gngForte', sfx: 'gngChute', big: 1 }],
    ev: [[4, 'gngGiro'], [8, 'gngSopro']],
  },

  // ---------- supremo ----------
  X: {
    name: 'Roda ao Pé do Berimbau', super: true, special: true, freeze: 10, s: 14, a: 5, r: 26,
    desc: 'A roda se fecha, o berimbau chama e o jogo termina num aperto de mão.',
    anim: [[0, 'ready'], [5, { p: 'gngChamada', glow: 0.6 }, 'o'], [9, { p: 'gngCabW', gh: 0.5, glow: 1 }, 'o'], [14, { p: 'gngCab', gh: 1, glow: 1 }, 'snap'], [19, { p: 'gngCab', gh: 0.5 }], [28, { p: 'gngBandaFim', gh: 0, glow: 0 }, 'o'], [45, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [11, 1000], [15, 340], [18, 0]],
    // a cabeçada vai atrás do rival (quadros 7 a 15, até o primeiro acerto) e para colada: alcança de 60 a uns 390 sem
    // passar de quem já está perto (com velocidade fixa ela atravessava o rival de perto). A ficha dizia alcance 150; o
    // supremo comum do elenco sai de 260 (tests/sim.test.mjs:232)
    script(M, F, O, f) { if (f >= GNG_X_CHASE[0] && f <= GNG_X_CHASE[1] && !(F.hitMask & 1)) gngChase(F, O, GNG_X_CHASE[2], GNG_X_CHASE[3]); },
    // a cabeçada entra: só este acerto não se bloqueia
    hits: [{ f: 14, n: 5, seg: [GNG_CAB, GNG_OMBRO], pad: 26, dmg: GNG_X_OPEN, stun: 40, bstun: 24, kb: [60, -100], unblock: true, stop: 10, h: 'mid', fx: 'gngCabeca', sfx: 'gngForte', big: 2, cine: 'gngRoda' }],
    ev: [[2, 'gngXChama'], [14, 'gngSopro']],
  },
});

// ---------- cinemática do supremo: Roda ao Pé do Berimbau ----------
GNG_DEF.anims['cine.gngRoda'] = {
  k: [
    // volta para o pé do berimbau e toca três notas (a mão de trás no arame)
    [0, { p: 'gngCab', glow: 0.6 }], [8, { p: 'gngPe', glow: 0 }, 'o'], [12, { p: 'gngPe', hB: [40, 12] }, 'snap'], [18, { p: 'gngPe', hB: [34, 20] }, 'sine'], [22, { p: 'gngPe', hB: [40, 12] }, 'snap'],
    [28, { p: 'gngPe', hB: [34, 20] }, 'sine'], [32, { p: 'gngPe', hB: [40, 12] }, 'snap'], [36, { p: 'gngPe', hB: [22, -26], hd: -34 }, 'o'],
    // o aú até o rival
    [40, { p: 'gngAuW', gh: 0.5 }, 'o'], [45, { p: 'gngAu', rot: 110, hip: [0, -66], gh: 1 }, 'l'], [50, { p: 'gngAu', rot: 180, gh: 1 }, 'l'], [55, { p: 'gngAu', rot: 262, hip: [0, -70], gh: 0.8 }, 'l'], [58, { p: 'gngRastW', rot: 360, gh: 0.4 }, 'o'],
    // 60 rasteira · 76 chapa de chão quando ele tenta levantar
    [60, { p: 'gngRast', rot: 360, gh: 0.8 }, 'snap'], [66, { p: 'gngRast', rot: 360 }], [71, { p: 'gngNegativa', rot: 360, gh: 0 }, 'o'], [74, { p: 'gngChapaChaoW', rot: 360 }, 'o'], [76, { p: 'gngChapaChao', rot: 360, gh: 0.9 }, 'snap'],
    [82, { p: 'gngChapaChao', rot: 360 }], [88, { p: 'gngCoco', rot: 360, gh: 0 }, 'o'],
    // 96 meia-lua de frente que ergue · 116 armada que o gira no ar
    [92, { p: 'gngMLFW', rot: 360 }, 'o'], [96, { p: 'gngMLF', rot: 360, gh: 0.9 }, 'snap'], [102, { p: 'gngMLF', rot: 360, fF: [40, -150] }], [108, { p: 'gngArmW', rot: 360, turn: 0.15, gh: 0.3 }, 'o'],
    [113, { p: 'gngArmMeio', rot: 360, turn: 0.6, gh: 0.6 }, 'i2'], [116, { p: 'gngArm', rot: 360, turn: 1, gh: 1 }, 'snap'], [121, { p: 'gngArmAlto', rot: 360, turn: 1.2 }], [128, { p: 'gngAuW', rot: 360, turn: 2, gh: 0.5 }, 'o'],
    // 138 aú batido que o crava
    [133, { p: 'gngBatidoW', rot: 540, turn: 2, gh: 0.9 }, 'o'], [138, { p: 'gngBatido', rot: 540, turn: 2, gh: 1, glow: 0.6 }, 'snap'], [144, { p: 'gngBatido', rot: 540, turn: 2, fF: [-70, -40] }], [150, { p: 'gngCoco', rot: 720, turn: 2, gh: 0.2, glow: 0 }, 'o'],
    // 164 meia-lua de compasso que o deixa de pé e tonto
    [154, { p: 'gngCompW', rot: 720, turn: 2 }, 'o'], [158, { p: 'gngCompChao', rot: 720, turn: 2 }, 'o'], [161, { p: 'gngCompArma', rot: 720, turn: 2, gh: 0.5 }, 'sine'], [164, { p: 'gngComp', rot: 720, turn: 2, gh: 1, glow: 0.8 }, 'snap'],
    [168, { p: 'gngCompPassa', rot: 720, turn: 2, gh: 0.6 }, 'l'], [172, { p: 'gngCompVolta', rot: 720, turn: 2, gh: 0.2, glow: 0 }, 'o'], [178, { p: 'gngCompSai', rot: 720, turn: 2, gh: 0 }, 'sine'],
    // o silêncio: uma ginga curta, e a mão estendida
    [186, { p: 'ready', rot: 720, turn: 2 }, 'sine'], [194, { p: 'gngMeioA', rot: 720, turn: 2 }, 'sine'], [202, { p: 'gngBaseB', rot: 720, turn: 2 }, 'sine'], [208, { p: 'gngMeioB', rot: 720, turn: 2 }, 'sine'],
    [214, { p: 'gngMaoDada', rot: 720, turn: 2 }, 'o'], [222, { p: 'gngMaoDada', rot: 720, turn: 2, hip: [0, -76], hF: [56, 10] }, 'sine'],
    // 226: puxa a mão e a bênção entra no peito de quem vem puxado
    [224, { p: 'gngBencaoW', rot: 720, turn: 2, hF: [30, 10] }, 'snap'], [GNG_X_FINAL, { p: 'gngBencao', rot: 720, turn: 2, gh: 1, glow: 1 }, 'snap'], [234, { p: 'gngBencao', rot: 720, turn: 2 }], [242, { p: 'gngBencaoFim', rot: 720, turn: 2, gh: 0, glow: 0 }, 'o'],
    // volta ao pé do berimbau: a mão no chão e na testa
    [252, { p: 'ready', rot: 720, turn: 2 }, 'sine'], [264, { p: 'gngMeioB', rot: 720, turn: 2 }, 'sine'], [274, { p: 'gngCoco', rot: 720, turn: 2 }, 'sine'], [282, { p: 'gngPe', rot: 720, turn: 2, hB: [-10, 58], hd: -10 }, 'o'],
    [292, { p: 'gngPe', rot: 720, turn: 2, hB: [22, -26], hd: -34 }, 'o'], [GNG_X_LEN, { p: 'gngPe', rot: 720, turn: 2, hB: [22, -26], hd: -34 }],
  ],
  blend: 2,
};

CINE.gngRoda = {
  len: GNG_X_LEN, aAnim: 'cine.gngRoda',
  vAnim: [[0, 'cineHit'], [10, 'dizzy'], [60, 'gngBanda'], [70, 'knockdown'], [76, 'cineHit'], [88, 'dizzy'], [96, 'launch'], [116, 'cineSpin'], [138, 'cineFall'], [146, 'knockdown'], [156, 'getup'],
    [164, 'hitHigh'], [174, 'dizzy'], [196, 'gngMao'], [224, 'hitMid']],
  setup(M, A, D) {
    gngInit(M, A);
    const f = A.face, lim = gngLim() - 40;
    // o centro da roda: o rival, com espaço dos dois lados para o berimbau (atrás do mestre) e para o voo final
    const vx = clamp(D.x, -lim + 220, lim - 220), pe = vx - f * 176, fim = vx + f * 44;
    A.gngXPe = pe; A.gngXMal = A.gngMal;
    emit(M, 'gngXSetup', A, { target: D.slot, cx: vx, pe, side: f });
    return {
      a: [
        [0, A.x, 0], [8, pe, 0, 'o'], [38, pe, 0], [58, vx - f * 104, 0, 'sine'], [66, vx - f * 104, 0], [76, vx - f * 96, 0, 'sine'], [92, vx - f * 84, 0, 'sine'], [108, vx - f * 80, 0],
        [116, vx - f * 62, 0, 'sine'], [128, vx - f * 60, 0], [138, fim - f * 100, 0, 'sine'], [152, fim - f * 150, 0, 'sine'], [164, fim - f * 124, 0, 'sine'], [186, fim - f * 150, 0, 'sine'],
        [214, fim - f * 136, 0, 'sine'], [222, fim - f * 136, 0], [GNG_X_FINAL, fim - f * 124, 0, 'o'], [250, fim - f * 124, 0], [278, pe, 0, 'sine'], [GNG_X_LEN, pe, 0],
      ],
      v: [
        [0, D.x, D.y], [8, vx, 0, 'o'], [60, vx, 0], [66, vx + f * 14, -30, 'o'], [72, vx + f * 20, 0, 'i2'], [76, vx + f * 20, 0], [84, vx + f * 34, -14, 'o'], [90, vx + f * 36, 0, 'i2'], [96, vx + f * 36, 0],
        [108, vx + f * 40, -130, 'o'], [116, vx + f * 42, -150, 'sine'], [134, vx + f * 44, -160, 'sine'], [138, fim, -120, 'sine'], [143, fim, 0, 'i2'], [GNG_X_FINAL - 1, fim, 0],
      ],
    };
  },
  events: [
    [1, 'gngXToque'], [12, 'gngXNota'], [22, 'gngXNota'], [32, 'gngXNota'], [40, 'gngXAu'],
    ...GNG_X_GOLPES.map(([f, dmg], i) => [f, 'dmg', { dmg, fx: i === 0 ? 'gngBanda' : i >= 4 ? 'gngForte' : 'gngChute', sfx: i === 0 ? 'gngBanda' : i >= 4 ? 'gngForte' : 'gngChute', big: i >= 4 ? 1 : 0 }]),
    ...GNG_X_GOLPES.map(([f]) => [f, 'gngXPalma']),
    [143, 'gngXCrava'], [176, 'gngXSilencio'], [214, 'gngXMao'], [GNG_X_FINAL - 2, 'gngXFim'], [240, 'gngXVolta'], [292, 'gngXTesta'],
  ],
  // a bênção ganha floor(Malícia / 5) (no mesmo quadro, antes do golpe final); depois a Malícia zera
  step(M, A, D, f) {
    if (f === GNG_X_FINAL) {
      const bonus = Math.floor(clamp(A.gngXMal || 0, 0, GNG_MAX) / GNG_X_BONUS_DIV);
      if (bonus > 0 && D.hp > 1) {
        D.hp = Math.max(1, D.hp - bonus); D.comboDmg += bonus;
        emit(M, 'gngXBonus', A, { target: D.slot, dmg: bonus, px: D.x, py: D.y - 110 });
      }
      // o lado da bênção vem das posições (o rival está à frente dele, puxado pela mão)
      A.gngXSide = sgn(D.x - A.x) || A.face; A.gngXDx = D.x;
    }
    // se o motor ainda não dá a direção do golpe final, o rival voa para o lado certo assim mesmo
    if (f === GNG_X_FINAL + 1 && A.gngXSide && !(Number.isFinite(D.vx) && D.vx * A.gngXSide > 0)) {
      D.vx = A.gngXSide * 900; if (!Number.isFinite(D.x)) D.x = A.gngXDx;
    }
    if (f === GNG_X_LEN - 2) { gngSet(M, A, 0, 'supremo'); A.gngXMal = 0; }
  },
  final: { f: GNG_X_FINAL, hit: { dmg: GNG_X_FINAL_DMG, stun: 44, kb: [900, -260], akb: [900, -260], wb: true, stop: 18, h: 'mid', fx: 'gngXFinal', sfx: 'gngForte', big: 2 } },
  cam: [[0, 'mid', 1.05], [10, 'attacker', 1.3], [36, 'attacker', 1.2], [58, 'mid', 1.1], [96, 'victim', 1.1], [116, 'victim', 1.0], [138, 'victim', 1.2], [164, 'mid', 1.15], [186, 'mid', 1.2],
    [214, 'mid', 1.4], [222, 'mid', 1.4], [GNG_X_FINAL, 'victim', 1.3], [244, 'mid', 0.9], [278, 'attacker', 1.2], [GNG_X_LEN, 'attacker', 1.25]],
};

// ---------- IA ----------
// Ela pergunta quando a resposta paga: contra guarda parada, contra golpe lento que vem (a leitura cai nos ativos dele)
// e desce na Negativa quando o golpe é rápido demais para a pergunta; rola por baixo de projétil; sem Malícia, chama.
// a Negativa adianta agora? O golpe do rival é de chão, não é baixo nem agarrão, e o primeiro acerto cai dentro da janela
// de esquiva (quadros 3 a 16), contando o quadro que o comando leva para sair
function gngAiDesce(F, O) {
  const m = O.st === 'attack' ? moveOf(O) : null;
  if (!m || m.air || O.y < -2 || !m.hits.length || Math.abs(O.x - F.x) > 190) return false;
  const h = m.hits.find(x => x.f >= O.mf) || m.hits[0], falta = h.f - O.mf;
  return !h.grab && h.h !== 'low' && falta >= 5 && falta <= 15;
}
// a pressão que pergunta: um toque curto e, se ele encostou (bloqueado ou não), a finta cancela em cima. Na guarda
// fechada a leitura acha a guarda (a banda derruba); no acerto acha o rival tonto (floreio, que segura o combo)
function gngAiPressao(AI, F, id) {
  const bits = slotBits(F, id), sn = slotBits(F, 'SN');
  let n = 0;
  const finta = F2 => {
    const m = F2.st === 'attack' && F2.mv === id ? moveOf(F2) : null;
    if (n < 2 && (n > 0 || (m && F2.connected && F2.mf >= m.cw[0] && F2.mf <= m.cw[1]))) { n++; return sn; }
    return 0;
  };
  AI.plan = [{ bits, n: 2 }, { bits: finta, n: 16 }];
  return bits;
}
// o rolê com saída: rola e, se chegou colado, levanta já batendo (galopante colado, rasteira um pouco mais longe)
function gngAiRole(AI, F) {
  const bits = slotBits(F, 'SB');
  const sai = (F2, O2) => {
    if (F2.st !== 'attack' || F2.mv !== 'SB' || F2.mf < 14) return 0;
    const d = Math.abs(O2.x - F2.x);
    return d > 150 || O2.y < -40 ? 0 : slotBits(F2, d < 100 ? 'L1' : 'KD');
  };
  AI.plan = [{ bits, n: 2 }, { bits: sai, n: 24 }];
  return bits;
}
// a mecânica: pergunta quando a resposta paga (guarda parada, golpe que vem, a pressão que encosta), desce na Negativa
// quando o golpe é rápido demais para a pergunta, rola por baixo de projétil e, sem Malícia, chama
function gngAiMecanica(AI, M, F, O, dist, lvl, R) {
  const C = charOf(F), pode = F.gngMal >= GNG_CUSTO, alto = lvl >= 6;
  // guarda parada: a pergunta que derruba (colado, a finta; de meia distância, o aú)
  if (pode && AI.gngBlk >= 20) {
    if (dist < 150 && R() < 0.2) return aiPress(AI, F, 'SN');
    if (dist >= 150 && dist < 300 && R() < 0.14) return aiPress(AI, F, 'SF');
  }
  // guarda que acabou de fechar perto: quem fecha a guarda costuma segurá-la mais do que os nove quadros da pergunta (a
  // banda alcança uns 140). Do nível 5 para cima ele pergunta mais e mais cedo
  if (pode && AI.gngBlk >= (lvl >= 5 ? 2 : 3) && dist < 140 && R() < (lvl >= 5 ? 0.3 : 0.18)) return aiPress(AI, F, 'SN');
  // colado: o toque que vira pergunta (galopante ou martelo e, se encostou, a finta). Até o nível 5: acima, o cérebro
  // da CPU já pressiona a guarda
  if (!alto && pode && dist < 125 && O.y >= -2 && O.st !== 'attack' && !GNG_TONTO.has(O.st) && R() < 0.035) return gngAiPressao(AI, F, R() < 0.6 ? 'L1' : 'K');
  // de meia distância, a pergunta solta: quem responde (fechando a guarda ou batendo) paga. Com Malícia sobrando (60 ou
  // mais) pergunta o dobro: guardar não rende nada
  if (pode && O.y >= -2 && !GNG_TONTO.has(O.st)) {
    // (acima do nível 5, só quem bate o tempo todo leva a pergunta solta no ritmo normal: a leitura cai no golpe dele)
    const k = (F.gngMal >= 60 ? 2 : 1) * (alto && AI.gngAtk < GNG_AI_BATEDOR ? GNG_AI_SOLTA_ALTO : 1);
    if (dist > 80 && dist < 190 && R() < 0.02 * k) return aiPress(AI, F, 'SN');
    if (dist >= 190 && dist < 330 && R() < 0.014 * k) return aiPress(AI, F, 'SF');
  }
  // golpe do rival saindo perto
  const omv = O.st === 'attack' ? moveOf(O) : null;
  if (omv && omv.hits.length && !omv.air && dist < 150 && O.mf < omv.s) {
    const falta = omv.hits[0].f - O.mf, ask = C.moves.SN.gngAsk;
    // a pergunta cronometrada (o golpe dele chega depois da leitura e dentro da esquiva): do nível 7 para cima é o
    // normal; abaixo, às vezes
    if (pode && falta >= ask + 3 && falta <= ask + 9 && R() < (lvl >= 7 ? 0.6 : 0.3)) return aiPress(AI, F, 'SN');
    if (lvl >= 4 && gngAiDesce(F, O) && R() < (alto && F.gngBlkN >= 2 ? 0.8 : 0.3 + lvl * 0.03)) return aiPress(AI, F, 'SD');
  }
  // projétil chegando: rola por baixo (do nível 6 para cima o cérebro da CPU escolhe a defesa contra tiro)
  // (só tiro de verdade: gerentes sem corpo, como o prtNet do Porteiro, e o que está preso ou inativo não contam)
  if (!alto && !(F.cd.SB > 0) && gngTiroVem(M, F, O, GNG_AI_TIRO) && R() < 0.3) return gngAiRole(AI, F);
  // sem malícia e o rival quieto por perto: a chamada
  if (!pode && dist > 200 && dist < 300 && !omv && !(F.cd.HD > 0) && R() < 0.06) return aiPress(AI, F, 'HD');
  return undefined;
}
// o resto do neutro dele, só até o nível 5 (do 6 para cima o cérebro da CPU pune, cerca e guarda o supremo melhor)
function gngAiNeutro(AI, M, F, O, dist, R) {
  const quieto = O.st !== 'attack' && O.y >= -2;
  // de meia distância, o rolê para entrar por baixo (e sair batendo)
  if (!(F.cd.SB > 0) && quieto && dist > 150 && dist < 240 && R() < 0.012) return gngAiRole(AI, F);
  // anti-aéreo
  if (O.y < -90 && O.vy < 300 && dist < 170 && R() < 0.1) return aiPress(AI, F, 'SU');
  if (F.meter >= 100 && dist < 150 && (GNG_TONTO.has(O.st) || R() < 0.04)) return IN.SUPER;
  // de meia distância ele não espera: entra gingando até o alcance do jogo de dentro
  if (quieto && dist > 150 && dist < 340 && R() < 0.06) {
    AI.plan = [{ bits: fwdBit(F), n: 8 + Math.floor(R() * 10) }];
    return fwdBit(F);
  }
  return undefined;
}
function gngAiHook(AI, M, F, O, dist) {
  if (F.gngRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), lvl = AI.cfg.level || 4;
  AI.gngBlk = GNG_FECHADO.has(O.st) ? (AI.gngBlk || 0) + 1 : 0;
  // quanto do tempo o rival passa batendo (média que esquece devagar)
  AI.gngAtk = (AI.gngAtk || 0) * 0.98 + (O.st === 'attack' ? 0.02 : 0);
  const b = gngAiMecanica(AI, M, F, O, dist, lvl, R);
  if (b !== undefined || lvl >= 6) return b;
  return gngAiNeutro(AI, M, F, O, dist, R);
}

AI_PLUS.capoeira = {
  plan: 'rush', range: 135, keep: 60,
  poke: ['L1', 'LF', 'K', 'KF', 'KD', 'LD'], mid: ['SN', 'SF', 'HB'], approach: ['SB', 'SF'], antiAir: ['SU', 'HU', 'KU'], counter: 'SD',
  // a defesa de reação troca a guarda pela Negativa quando ela adianta (a guarda custa Malícia; a esquiva a devolve)
  dodge: 'SD', dodgeK: 0.55, dodgeIf: gngAiDesce,
  combos: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SN'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['LF', 'LF2', 'SN'], ['KD']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['KF', 'KF2', 'KCF']],
  aiHook: gngAiHook,
};
