// Golpes do Rōnin da Lâmina Longa (dados) — base: a pancada com o pomo da arma embainhada, o
// desembainhe com a bainha chicoteando de revés, o corte curto, o Corte do Céu à Terra (segure para
// carregar: carregado quebra guarda), a Ceifa Horizontal que arremessa até a parede, a Lâmina Nascente
// que lança, o chute da ponta do pé, a rasteira e o Iai: Vento Cortante (corte de desembainhe de
// alcance longo que solta uma lâmina de ar e termina embainhando). Os outros golpes ficam em
// ronin-special.js (especiais, aéreos e supremo), ronin-plus.js (direções e combo fluido) e
// ronin-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — CORTES QUE FLORESCEM. Todo corte de lâmina que acerta (campo `mk` do
// golpe: quantas marcas deixa) abre uma ferida que ainda não sangrou: uma marca vermelha que brilha
// no corpo do oponente (até RN_MARK_MAX, somem RN_MARK_LIFE quadros depois do último corte). Quando
// o rōnin embainha (o clique da tsuba: campo `bloom` = quadro do clique, ou `rnBloom` num roteiro),
// todas as marcas florescem juntas: um golpe que não se bloqueia, RN_BLOOM_DMG por marca, sem
// escalonamento de combo, que respeita o voo do oponente (quem estava subindo continua subindo). Se o
// oponente está caído (invulnerável), a flor espera ele levantar. Pancadas do pomo, da bainha e
// chutes não marcam: preparam o corte. Tudo é estado da simulação (determinístico).
'use strict';

const RN_BLADE = ['hF', 'tip'];              // da mão da frente à ponta da ōdachi
const RN_LINE = ['sh', 'eF', 'hF', 'tip'];   // corte que avança: do ombro à ponta (acerta mesmo colado)
const RN_SAYA = ['hB', 'swTip'];             // a bainha na mão de trás
const RN_FIST = ['eF', 'hF'];                // o punho (pomo da arma embainhada)
const RN_LEG = ['kF', 'fF'];
const RN_HEEL = ['kB', 'fB'];

// ---------- cortes que florescem ----------
const RN_MARK_MAX = 8;       // marcas no máximo
const RN_MARK_LIFE = 300;    // quadros depois do último corte até as marcas fecharem
const RN_BLOOM_DMG = 6;      // dano de cada marca ao florescer
const RN_BLOOM_STUN = 16;    // atordoamento mínimo da flor (quem estava livre só estremece)
// estados em que o corte entrou de verdade (não foi bloqueado, aparado nem respondido)
const RN_HURT = new Set(['hitstun', 'juggle', 'ko', 'frozen']);

// marcas ainda abertas no oponente de F (zero em round novo ou depois que fecharam)
function rnMarks(M, F) {
  if (!F.rnMk || F.rnMkR !== M.round || M.frame - F.rnMkF > RN_MARK_LIFE) return 0;
  return F.rnMk;
}
// abre `n` marcas no oponente (o evento leva o total para o desenho)
function rnAddMarks(M, F, O, n) {
  if (!n || F.char !== 'ronin') return;
  const had = rnMarks(M, F);
  F.rnMk = Math.min(RN_MARK_MAX, had + n);
  F.rnMkF = M.frame; F.rnMkR = M.round;
  emit(M, 'rnMark', F, { target: O.slot, n: F.rnMk, add: F.rnMk - had });
}
// o clique da bainha: todas as marcas florescem (a flor é uma entidade que acompanha o oponente e
// entra no primeiro quadro em que ele pode ser atingido)
function rnBloom(M, F, O) {
  const n = rnMarks(M, F);
  emit(M, 'rnNoto', F, { target: O.slot, n });
  if (!n) return 0;
  F.rnMk = 0;
  spawnProjectile(M, F, O, 'rnBloom', { n });
  return n;
}
// golpe da flor: dano pelas marcas e o voo do oponente preservado (velocidade e atordoamento)
function rnBloomHit(n, A, D) {
  const dir = sgn(D.x - A.x) || A.face, wt = statsOf(D).weight || 1;
  const left = D.st === 'hitstun' || D.st === 'juggle' ? Math.max(0, D.stunT - D.sf) : 0;
  const k = D.comboHits + 1 > 3 ? Math.max(0.5, 1 - 0.045 * (D.comboHits - 2)) : 1;
  const airborne = D.y < -2 || D.st === 'juggle';
  const kb = [D.vx * dir * wt, airborne ? D.vy * Math.sqrt(wt) : 0];
  return Object.assign({}, HIT_DEFAULTS, {
    idx: 0, dmg: n * RN_BLOOM_DMG, stun: Math.ceil(Math.max(left + 2, RN_BLOOM_STUN) / k), bstun: 0, kb, akb: kb,
    stop: 7 + Math.min(4, n >> 1), h: 'mid', fx: 'rnBloom', sfx: 'rnBloom', big: n >= 4 ? 2 : 1, noScale: true, jp: 0,
    unblock: true, chip: 0, g: 0,
  });
}
PROJ.rnBloom = {
  life: 90, hits: 1, rehit: 1, noClash: true, noReflect: true,
  hit: { dmg: RN_BLOOM_DMG, stun: RN_BLOOM_STUN, kb: [0, 0], unblock: true, noScale: true },
  init(M, P, F, O) { PROJ.rnBloom.step(M, P); void F; void O; },
  // fica sobre o oponente; o golpe é recalculado a cada quadro (o voo dele muda)
  step(M, P) {
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    P.x = D.x; P.y = D.y - 100; P.vx = 0; P.face = sgn(D.x - A.x) || A.face;
    P.hitOverride = rnBloomHit(P.o.n, A, D);
  },
  box(P) { return [P.x - 70, P.y - 110, 140, 220]; },
  onContact(M, P, r, A, D) { emit(M, 'rnBloomed', A, { target: D.slot, n: P.o.n, px: P.x, py: P.y }); },
};

// roteiro de todo golpe do rōnin (posto por ronin-combos.js em volta do roteiro próprio): conta as
// marcas dos acertos novos (o roteiro roda no quadro seguinte ao acerto, antes de qualquer
// cancelamento) e floresce no quadro do clique
function rnTrack(M, F, O, f, d) {
  if (F.rnSeenAt !== F.mvAt) { F.rnSeenAt = F.mvAt; F.rnSeen = 0; }
  const nb = F.hitMask & ~F.rnSeen;
  if (nb) {
    F.rnSeen |= nb;
    if (RN_HURT.has(O.st) && d.hits) {
      let add = 0;
      d.hits.forEach((h, i) => { if (nb & (1 << i)) add += h.mk || 0; });
      rnAddMarks(M, F, O, add);
    }
  }
  if (d.bloom === f) rnBloom(M, F, O);
}

MOVES.ronin = {
  // pancada com o pomo: a mão empurra o cabo da arma embainhada reto à frente
  L1: {
    name: 'Punho da Tsuka', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'rTsukaW', 'o'], [5, { p: 'rTsuka', gh: 0.4 }, 'snap'], [8, 'rTsuka'], [13, { p: 'rTsuka', hip: [6, -74], hF: [50, 20] }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 190], [6, 0]],
    hits: [{ f: 5, n: 3, seg: RN_FIST, pad: 17, dmg: 36, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'tsuka', sfx: 'L' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // desembainha: a lâmina sobe para trás na mão da frente e a bainha chicoteia de revés na de trás
  L2: {
    name: 'Bainha Reversa', s: 6, a: 3, r: 13,
    anim: [[0, 'rTsuka'], [3, { p: 'rSayaW', gh: 0.3 }, 'o'], [6, { p: 'rSaya', gh: 0.6 }, 'snap'], [9, 'rSaya'], [15, { p: 'rSaya', hB: [40, 10], swa: 50 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: RN_SAYA, pad: 17, dmg: 40, stun: 22, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'saya', sfx: 'K' }],
    ev: [[3, 'iaiDraw']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // corte curto: as duas mãos no cabo, a lâmina desce de cima (marca)
  L3: {
    name: 'Corte Curto', s: 7, a: 4, r: 15,
    anim: [[0, { p: 'rSaya', sw: 0 }], [3, { p: 'rShortW', gh: 0.3 }, 'o'], [7, { p: 'rShort', gh: 0.8 }, 'snap'], [11, { p: 'rShort', gh: 0.3 }], [18, { p: 'rShort', sa: 36, hF: [58, 16], glow: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [4, 200], [9, 60], [11, 0]],
    hits: [{ f: 7, n: 4, seg: RN_LINE, pad: 16, dmg: 50, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'high', fx: 'cutBig', sfx: 'slash', big: 1, mk: 1 }],
    ev: [[7, 'bladeArc']],
    cancel: ['S', 'X'], cw: [7, 21],
  },
  // corte do céu à terra: a ōdachi sobe inteira atrás das costas e desce com o corpo (segure para
  // carregar; carregado quebra a guarda); duas marcas
  H: {
    name: 'Corte do Céu à Terra', s: 16, a: 4, r: 24,
    anim: [
      [0, 'ready'], [6, { p: 'rOverW', gh: 0.2 }, 'o'], [11, { p: 'rOverTop', glow: 1 }], [16, { p: 'rOver', gh: 1 }, 'snap'],
      [20, 'rOver'], [30, { p: 'rOver', hip: [10, -64], sa: 46, glow: 0.3 }], [44, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [16, 240], [19, 0]],
    charge: { at: 11, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 16, n: 4, seg: RN_LINE, pad: 20, dmg: 102, stun: 26, bstun: 18, kb: [380, 0], stop: 8, h: 'high', fx: 'cutBig', sfx: 'H', g: 40, big: 1, chip: 4, mk: 2,
      ch: { dmg: 134, gbreak: true, kb: [640, -520], stop: 12, g: 100, big: 2, fx: 'cutHuge' },
    }],
    ev: [[6, 'iaiDraw'], [16, 'bladeQuake']],
    cancel: ['S', 'X'], cw: [16, 32],
  },
  // ceifa horizontal: um passo e a lâmina varre reta à frente na altura do peito (quica na parede)
  HF: {
    name: 'Ceifa Horizontal', s: 14, a: 5, r: 23,
    anim: [[0, 'ready'], [7, { p: 'rSweepW', gh: 0.2 }, 'o'], [11, { p: 'rSweepW', hip: [-18, -72], glow: 1 }], [14, { p: 'rSweep', gh: 1 }, 'snap'], [19, 'rSweep'], [26, { p: 'rSweepEnd', gh: 0.3 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 720], [18, 380], [22, 0]],
    hits: [{ f: 14, n: 5, seg: RN_LINE, pad: 18, dmg: 96, stun: 28, bstun: 17, kb: [840, -160], stop: 9, wb: true, h: 'mid', fx: 'cutBig', sfx: 'H', big: 1, chip: 4, mk: 2 }],
    ev: [[7, 'iaiDraw'], [13, 'bladeArc']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // lâmina nascente: a ponta sai rente ao chão e sobe por cima da cabeça, levantando o oponente (pule para perseguir)
  HU: {
    name: 'Lâmina Nascente', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'rRiseW', gh: 0.2 }, 'o'], [10, { p: 'rRiseHit', gh: 0.9 }, 'snap'], [13, { p: 'rRiseTop', gh: 0.8 }], [16, { p: 'rRiseTop', sa: -150, gh: 0.4 }], [27, { p: 'rFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    hits: [{ f: 10, n: 6, seg: RN_LINE, pad: 18, dmg: 72, stun: 30, bstun: 15, kb: [70, -1180], stop: 8, h: 'mid', fx: 'cutBig', sfx: 'H', big: 1, jp: 0, chip: 3, mk: 1 }],
    ev: [[5, 'iaiDraw'], [10, 'bladeArc']],
    jc: true, cancel: ['S', 'X'], cw: [10, 27],
  },
  // chute frontal com a ponta do pé
  K: {
    name: 'Chute da Ponta do Pé', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'rKickW', 'o'], [7, { p: 'rKick', gh: 0.5 }, 'snap'], [11, 'rKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: RN_LEG, pad: 20, dmg: 56, stun: 18, bstun: 13, kb: [360, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // rasteira do rōnin: a perna varre rente ao chão
  KD: {
    name: 'Rasteira do Rōnin', s: 9, a: 5, r: 18,
    anim: [[0, 'ready'], [5, 'rSweepLowW', 'o'], [9, { p: 'rSweepLow', gh: 0.6 }, 'snap'], [14, 'rSweepLow'], [23, 'rSweepLowW', 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: RN_LEG, pad: 18, dmg: 56, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'hit', sfx: 'K' }],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  // iai: vento cortante — agachado com a mão no cabo, o corte de desembainhe sai reto e tão rápido
  // que solta uma lâmina de ar (duas marcas de longe); ele sacode o sangue e embainha devagar: no
  // clique, o que a lâmina de ar abriu floresce lá do outro lado da tela
  SN: {
    name: 'Iai: Vento Cortante', s: 12, a: 3, r: 31, special: true,
    anim: [
      [0, 'ready'], [6, { p: 'rIaiW', gh: 0.2 }, 'o'], [10, { p: 'rIaiW', hip: [-20, -66] }], [12, { p: 'rIai', gh: 1 }, 'snap'], [15, 'rIai'], [22, { p: 'rIaiEnd', gh: 0.3 }, 'o'],
      [28, { p: 'rVicFlick', gh: 0.5 }, 'snap'], [33, { p: 'rVicNoto', sa: -205, hF: [26, 30] }, 'o'], [37, { p: 'rSheath', hd: 10 }, 'snap'], [46, 'ready', 'sine'],
    ],
    vel: [[0, 0], [10, 0], [12, 520], [16, 0]],
    hits: [{ f: 12, n: 3, seg: RN_LINE, pad: 18, dmg: 66, stun: 28, bstun: 15, kb: [520, -120], stop: 8, h: 'mid', fx: 'cutBig', sfx: 'slash', big: 1, chip: 4, mk: 1 }],
    proj: [[13, 'windCut']],
    ev: [[12, 'iaiFlash'], [28, 'rnChiburi']],
    bloom: 37,
    cancel: ['X'], cw: [12, 30],
  },
};

// lâmina de ar do iai: um corte quase invisível que corre à frente por pouco mais de meia tela e
// deixa duas marcas
PROJ.windCut = {
  life: 22, hits: 1, limit: 1,
  hit: { dmg: 30, stun: 26, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'cut', sfx: 'slash', chip: 4, g: 14 },
  init(M, P, F) { P.x = F.x + F.face * 150; P.y = F.y - 96; P.vx = F.face * 1300; },
  box(P) { return [P.x - 36, P.y - 60, 72, 120]; },
  onContact(M, P, r, A, D) { if (r === 'hit') rnAddMarks(M, A, D, 2); },
};

// plano de cutucar de longe: mantém ~300 de distância e cutuca com o iai, a ceifa e o passo da lua
// (golpes de 350–900 de alcance, listas mid/far). `range` é a distância em que a IA começa os combos
// de perto: os golpes de abertura alcançam 105–180, então 200 (com 260 a maioria das aberturas erra).
AI_DATA.ronin = {
  plan: 'poke', range: 200, keep: 300, poke: ['L1', 'K', 'KD', 'HF', 'SN'], far: ['SN'], mid: ['SN', 'HF', 'SF'], approach: ['SF', 'HF'],
  antiAir: ['HU', 'LU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
