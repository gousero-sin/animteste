// Mestre da Ginga — as sequências: as nove etapas 2 e os nove combos fluidos por direção (o neutro, Compra de Jogo, está
// em capoeira-plus.js). Cada combo fluido tem uma peça que só ele tem e UMA PERGUNTA DENTRO: num quadro marcado a sonda
// olha o rival (que está apanhando: leitura `tonto`) e o floreio rende +8 de Malícia, uma vez por combo.
//   → leve  Passo a Dois (pisa o pé do rival e o prende)        ↓ leve  Jogo de Chão (nunca levanta)
//   ↑ leve  Roda-Gigante (três aús no mesmo lugar, mão plantada) ← leve  Por Baixo do Braço (troca de lado)
//   chute   Cinco Pernas (troca de perna a cada chute)           → chute Voo do Morcego (usa o rival de parede)
//   ↓ chute Corta-Capim (a perna gira três voltas rente ao piso) ↑ chute Escorpião (os calcanhares por cima da cabeça)
//   ← chute Pula-Carniça (salta por cima das costas do rival)
'use strict';

// a pergunta de dentro do combo: a sonda sai no quadro q e a leitura `tonto` vira floreio
function gngFloCombo(M, F, O, f, q) {
  if (f === q) { gngOlha(M, F, O); return; }
  if (f < q || F.gngRespAt === F.mvAt) return;
  if (F.gngLidoAt !== F.mvAt) { if (f >= q + 3) F.gngRespAt = F.mvAt; return; }
  F.gngRespAt = F.mvAt;
  if (F.gngLido !== 'tonto' || !gngLive(M)) return;
  F.gngFloAt = F.mvAt;
  if (F.gngFloC) return;
  F.gngFloC = 1;
  gngAdd(M, F, GNG_FLOREIO, 'floreio'); gngRotulo(F, GNG_ROT.FLOREIO);
  emit(M, 'gngLeu', F, { how: 'tonto', mand: false, mv: F.mv, target: O.slot, combo: true });
}
// leva o rival junto, a `gap` à frente (sem passar da parede)
function gngLeva(F, O, gap) {
  O.x = clamp(F.x + F.face * gap, -gngLim(), gngLim());
  O.vx = 0;
}
// vai de onde está até `gap` do outro lado do rival entre f0 e f1 (`alto` > 0: num arco por cima dele)
function gngPassa(M, F, O, f, f0, f1, gap, alto) {
  if (f < f0 || f > f1) return;
  const fresh = f === f0 || (F.gngPsF !== f - 1 && F.gngPsF !== f);
  F.gngPsF = f;
  if (fresh) {
    const side = sgn(O.x - F.x) || F.face, lim = gngLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim) x1 = O.x - side * gap;
    F.gngPx0 = F.x; F.gngPx1 = clamp(x1, -lim, lim);
  }
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  gngGoTo(F, lerp(F.gngPx0, F.gngPx1, Ease.io(u)), alto ? -alto * Math.sin(Math.PI * u) : 0);
  F.noPush = 1;
  if (f === f1) { F.vx = 0; F.vy = 0; F.noPush = 0; }
}
// combo que começa no ar (depois da etapa 2 de ↑): desce para o chão nos primeiros quadros
function gngAssenta(F, f, ate) { if (f <= ate && F.y < 0) gngGoTo(F, F.x, F.y * (1 - f / ate)); }

Object.assign(GNG_DEF.poses, gngPoses({
  // ---- etapas 2 ----
  gngArpaoW: { hip: [0, -52], ln: 30, hd: -10, hF: [-10, 30], hB: [-30, 24], fF: [36, 0], fB: [-44, 0] },
  gngArpao: { hip: [30, -48], ln: 72, hd: 10, hF: [-34, 26], hB: [-46, 20], fF: [44, 0], fB: [-50, 0] },
  gngEscalaAr: { hip: [0, -90], ln: -6, hd: -14, hF: [40, -50], hB: [-20, 20], fF: [20, -40], fB: [-14, -20] },
  gngBocaW: { hip: [6, -48], ln: 36, hd: -8, hF: [40, 20], hB: [34, 26], fF: [40, 0], fB: [-40, 0] },
  gngBoca: { hip: [18, -44], ln: 46, hd: -12, hF: [56, 34], hB: [48, 38], fF: [50, 0], fB: [-40, 0] },
  gngBocaPuxa: { hip: [-6, -52], ln: 20, hd: -4, hF: [30, 30], hB: [24, 34], fF: [36, 0], fB: [-46, 0] },
  gngMartTras: { hip: [-2, -84], ln: -22, hd: -8, hF: [-12, 14], hB: [-30, 4], fF: [18, 0], fB: [-90, -92], aux: 0.8 },
  gngPisaoChao: { hip: [10, -76], ln: -28, hd: 12, hF: [8, 22], hB: [-28, 10], fF: [98, -44], fB: [-12, 0], aux: 0.6 },
  gngVoltaW: { hip: [4, -34], ln: 62, hd: -14, hF: [-2, 57], hB: [-22, 53], fF: [30, 0], fB: [-40, -6] },
  gngVolta: { hip: [6, -34], ln: 64, hd: -16, hF: [-4, 56], hB: [-24, 53], fF: [20, 0], fB: [94, -10], aux: 0.8 },
  gngQueixAr: { hip: [0, -90], ln: -18, hd: 6, hF: [-10, 18], hB: [-30, 14], fF: [88, -112], fB: [-10, -40], aux: 1 },
  gngFisga: { hip: [8, -62], ln: -100, hd: 14, hF: [8, 52], hB: [-12, 52], fF: [10, 0], fB: [84, -108], aux: 1 },
  gngFisgaPuxa: { hip: [4, -62], ln: -100, hd: 12, hF: [12, 52], hB: [-8, 52], fF: [10, 0], fB: [50, -80], aux: 0.5 },
  // ---- Passo a Dois ----
  gngPassoA: { hip: [14, -72], ln: 12, hd: -8, hF: [40, -6], hB: [8, 24], fF: [40, 0], fB: [-20, 0] },
  gngPassoB: { hip: [16, -72], ln: 14, hd: -8, hF: [6, 22], hB: [42, -10], fF: [-8, 0], fB: [44, 0] },
  gngPisaPe: { hip: [20, -70], ln: 6, hd: -6, hF: [30, 0], hB: [-10, 24], fF: [66, 0], fB: [-18, 0] },
  gngEmpurraW: { hip: [10, -68], ln: 4, hd: -4, hF: [16, -4], hB: [12, 4], fF: [60, 0], fB: [-24, 0] },
  gngEmpurra: { hip: [30, -66], ln: 28, hd: -10, hF: [60, -8], hB: [58, 2], fF: [70, 0], fB: [-36, 0] },
  // ---- Jogo de Chão (o quadril nunca sobe de −40) ----
  gngChaoArpao: { hip: [28, -38], ln: 74, hd: 8, hF: [-30, 30], hB: [-44, 22], fF: [40, 0], fB: [-48, 0] },
  gngTornW: { hip: [18, -34], ln: 60, hd: -16, hF: [58, 40], hB: [10, 30], fF: [44, 0], fB: [-40, 0] },
  gngTornPuxa: { hip: [36, -36], ln: 52, hd: -10, hF: [16, 46], hB: [30, 10], fF: [60, 0], fB: [-30, 0] },
  // ---- Roda-Gigante: a estrela de pernas esticadas (valores antes do giro) ----
  gngRodaG: { hip: [0, -70], ln: 0, hd: 0, hF: [20, -40], hB: [-34, -20], fF: [22, -4], fB: [-22, -4], aux: 1 },
  // ---- Por Baixo do Braço ----
  gngPorBaixo: { hip: [10, -40], ln: 60, hd: -20, hF: [30, 30], hB: [-20, 20], fF: [40, 0], fB: [-40, 0] },
  gngOmbroPeito: { hip: [22, -62], ln: 34, hd: -8, hF: [20, 30], hB: [-24, 20], fF: [74, 0], fB: [-30, 0] },
  // ---- Cinco Pernas: os chutes da perna de trás ----
  gngQueixB: { hip: [2, -84], ln: -18, hd: 6, hF: [-10, 18], hB: [-30, 14], fF: [-14, 0], fB: [94, -108], aux: 1 },
  gngArmF: { hip: [-4, -84], ln: -24, hd: -10, hF: [-12, 14], hB: [-30, 2], fF: [-86, -96], fB: [18, 0], aux: 1 },
  gngMLFB: { hip: [0, -84], ln: -20, hd: 8, hF: [-8, 20], hB: [-30, 12], fF: [-12, 0], fB: [84, -116], aux: 1 },
  // ---- Voo do Morcego: os dois pés no peito ----
  gngMorcegoW: { hip: [0, -90], ln: 20, hd: -10, hF: [30, -30], hB: [-20, -20], fF: [20, -50], fB: [8, -44] },
  gngMorcego: { hip: [-6, -92], ln: -58, hd: 30, hF: [-10, -36], hB: [-40, -24], fF: [70, -100], fB: [66, -86], aux: 1 },
  gngMorcegoSai: { hip: [-10, -92], ln: -70, hd: 30, hF: [-30, -30], hB: [-50, -10], fF: [78, -104], fB: [76, -92], aux: 1 },
  // ---- Corta-Capim: baixo, as duas mãos no chão à frente, e a perna da frente é a foice ----
  gngCapim: { hip: [4, -34], ln: 66, hd: -18, hF: [4, 55], hB: [-22, 52], fF: [92, -6], fB: [-32, 0], aux: 0.8 },
  // ---- Escorpião: bananeira baixa de costas para o rival (valores antes do giro, rot 180) ----
  gngEscorp: { hip: [0, -78], ln: 0, hd: 0, hF: [12, -26], hB: [-12, -26], fF: [-10, -6], fB: [10, -8], aux: 1 },
  // ---- Pula-Carniça: por cima das costas dele, a mão apoiada nelas ----
  gngCarnica: { hip: [0, -88], ln: 50, hd: -20, hF: [10, 56], hB: [-30, 10], fF: [-50, -110], fB: [50, -112], aux: 1 },
  gngChapaCostas: { hip: [-10, -78], ln: 36, hd: -14, hF: [30, 20], hB: [10, 30], fF: [10, 0], fB: [-96, -70], aux: 0.9 },
}));

// chaves do Corta-Capim: a foice dá uma volta a cada 8 quadros (à frente nos quadros 4, 12, 20 e 28)
function gngCapimKeys(f0, f1) {
  const out = [];
  for (let f = f0; f <= f1; f += 2) {
    const ph = TAU * (f - 4) / 8, c = Math.cos(ph), s = Math.abs(Math.sin(ph));
    // de lado (a perna vindo para a câmera) ela encurta e o quadril acompanha a volta
    out.push([f, { p: 'gngCapim', hip: [4 + 3 * c, -34], fF: [8 + 84 * c, -6 - 8 * s], gh: 0.5 + 0.4 * Math.max(0, c) }, 'l']);
  }
  return out;
}
// as três passagens da Roda-Gigante sobre a mesma mão plantada (ida, volta, ida), 9 quadros cada
function gngRodaKeys(f0) {
  const out = [];
  for (let n = 0; n < 3; n++) {
    const a = f0 + n * 9, dir = n % 2 ? -1 : 1;
    out.push(...gngPlantKeys({
      f0: a, f1: a + 8, base: 'gngRodaG', rot: f => (dir > 0 ? (f - a) / 8 : 1 - (f - a) / 8) * 360, hip: f => [dir * lerp(-34, 34, (f - a) / 8), -50 - 30 * gngArco(f, a, a + 8)],
      F: [a + 3, a + 5, 0], extra: () => ({ gh: 0.8 }),
    }));
  }
  return out;
}
const GNG_ESC_H = (hip, wx) => gngPlant(hip, 0, 180, wx);

Object.assign(MOVES.capoeira, {
  // ================= → leve =================
  LF2: {
    name: 'Arpão de Cabeça', s: 6, a: 4, r: 16,
    anim: [[0, 'gngCabeca'], [3, { p: 'gngArpaoW', gh: 0.3 }, 'o'], [6, { p: 'gngArpao', gh: 0.8 }, 'snap'], [10, 'gngArpao'], [16, { p: 'gngCabecaFim', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 700], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 4, seg: [GNG_CAB, GNG_OMBRO], pad: 24, dmg: 42, stun: 22, bstun: 12, kb: [300, 0], stop: 6, h: 'mid', fx: 'gngCabeca', sfx: 'gngForte' }],
    ev: [[2, 'gngPe']],
  },
  // passo a dois: colado, três toques no passo do rival; o pé pisa o pé dele e o prende; palma no queixo e o empurrão
  LCF: {
    name: 'Passo a Dois', s: 3, a: 33, r: 22, multi: true,
    anim: [
      [0, 'gngArpao'], [1, { p: 'gngPassoB', gh: 0.2 }, 'o'], [3, { p: 'gngPassoA', gh: 0.5 }, 'snap'], [7, { p: 'gngPassoA', hF: [20, 6] }, 'o'], [9, { p: 'gngPassoB', gh: 0.5 }, 'snap'], [13, { p: 'gngPassoB', hB: [20, 6] }, 'o'],
      [15, { p: 'gngPassoA', gh: 0.5 }, 'snap'], [18, { p: 'gngPisaPe', fF: [50, -26] }, 'o'], [20, { p: 'gngPisaPe', gh: 0.4 }, 'snap'], [22, { p: 'gngEscalaW', fF: [66, 0], fB: [-18, 0] }, 'o'],
      [24, { p: 'gngEscala', fF: [66, 0], fB: [-18, 0], gh: 0.7 }, 'snap'], [28, { p: 'gngEmpurraW', gh: 0.3 }, 'o'], [32, { p: 'gngEmpurra', gh: 1 }, 'snap'], [37, { p: 'gngEmpurra', gh: 0.4 }], [46, { p: 'gngBandaFim', gh: 0 }, 'o'], [58, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -150, 110, 150], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'gngTapa', sfx: 'gngTapa' },
      { f: 9, n: 3, box: [0, -150, 110, 150], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'gngTapa', sfx: 'gngTapa' },
      { f: 15, n: 3, box: [0, -150, 110, 150], dmg: 18, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'mid', fx: 'gngTapa', sfx: 'gngTapa' },
      { f: 24, n: 3, box: [0, -180, 120, 180], dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'high', fx: 'gngTapa', sfx: 'gngTapa' },
      { f: 32, n: 4, box: [0, -170, 140, 170], dmg: 54, stun: 36, bstun: 16, kb: [900, -200], akb: [900, -260], wb: true, stop: 10, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 2 },
    ],
    ev: [[20, 'gngPisaFx'], [32, 'gngPe']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 66, 560);
      gngFloCombo(M, F, O, f, 18);
      if (!gngCanHold(F, O)) return;
      gngPin(M, F, O, f, 4, 31, 'hitMid');
      // os dois andam juntos, peito a peito; do pisão em diante ninguém sai do lugar
      if (f >= 4 && f <= 16) { F.vx = F.face * 190; gngLeva(F, O, 66); }
      else if (f >= 17 && f <= 31) { F.vx = 0; gngLeva(F, O, 66); }
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= ↓ leve =================
  // vassourinha: a mão da frente presa no chão e a perna varre curta
  LD2: {
    name: 'Vassourinha', s: 6, a: 4, r: 15,
    anim: [[0, 'gngCutelo'], [2, { p: 'gngRastW', gh: 0.2 }, 'o'], [6, { p: 'gngRast', gh: 0.7 }, 'snap'], [10, 'gngRast'], [15, { p: 'gngRastFim', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [1, 300], [2, 0]],
    hits: [{ f: 6, n: 4, seg: GNG_PERNA, pad: 18, dmg: 30, stun: 21, bstun: 11, kb: [200, 0], stop: 5, h: 'low', fx: 'gngBanda', sfx: 'gngBanda' }],
    ev: [[2, 'gngMaoChao'], [6, 'gngVarre']],
  },
  // jogo de chão: nunca levanta. Cutelo na canela, arpão de cabeça no estômago, e a mão puxa o tornozelo com o ombro no joelho
  LCD: {
    name: 'Jogo de Chão', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'gngRast'], [1, { p: 'gngCuteloW', hip: [2, -38], gh: 0.2 }, 'o'], [3, { p: 'gngCutelo', gh: 0.5 }, 'snap'], [7, 'gngCutelo'], [9, { p: 'gngCuteloW', hip: [-4, -36], ln: 50, gh: 0.3 }, 'o'],
      [12, { p: 'gngChaoArpao', gh: 0.8 }, 'snap'], [16, 'gngChaoArpao'], [20, { p: 'gngTornW', gh: 0.4 }, 'o'], [24, { p: 'gngTornPuxa', gh: 1 }, 'snap'], [30, { p: 'gngTornPuxa', gh: 0.4 }],
      [40, { p: 'gngCoco', hip: [0, -40], gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -80, 120, 80], dmg: 26, stun: 30, bstun: 9, kb: [20, 0], stop: 4, h: 'low', fx: 'gngTapa', sfx: 'gngTapa' },
      { f: 12, n: 4, box: [0, -130, 130, 130], dmg: 44, stun: 30, bstun: 12, kb: [0, 0], stop: 6, h: 'mid', fx: 'gngCabeca', sfx: 'gngForte' },
      { f: 24, n: 4, box: [0, -120, 140, 120], dmg: 60, stun: 36, bstun: 16, kb: [260, 0], akb: [260, -300], kd: true, stop: 10, h: 'low', fx: 'gngBanda', sfx: 'gngBanda', big: 2 },
    ],
    ev: [[12, 'gngPe'], [20, 'gngMaoChao'], [24, 'gngVarre']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 78, 560);
      gngFloCombo(M, F, O, f, 16);
      if (!gngCanHold(F, O)) return;
      gngPin(M, F, O, f, 4, 23, 'hitLow');
      if (f >= 4 && f <= 22) gngChase(F, O, 74, 300);
    },
    cancel: ['X'], cw: [28, 46],
  },

  // ================= ↑ leve =================
  LU2: {
    name: 'Salto de Escala', s: 8, a: 6, r: 14, landEnds: true, landLag: 8,
    anim: [[0, 'gngEscala'], [3, { p: 'gngCoco', gh: 0.3 }, 'o'], [8, { p: 'gngEscalaAr', gh: 0.9 }, 'snap'], [14, { p: 'gngEscalaAr', gh: 0.4 }], [28, { p: 'gngFall', gh: 0 }, 'sine']],
    impulse: [[3, -900, 220]],
    hits: [{ f: 8, n: 6, seg: GNG_MAO, pad: 28, dmg: 36, stun: 24, kb: [60, -700], akb: [60, -700], stop: 5, h: 'high', fx: 'gngTapa', sfx: 'gngTapa', jp: 0 }],
    ev: [[3, 'gngPe'], [8, 'gngSopro']],
  },
  // roda-gigante: a escala lança; ele planta uma mão e dá três aús no mesmo lugar (ida, volta, ida), e o calcanhar de cada
  // volta pega o rival um degrau mais alto; o quarto é aú batido, de cima para baixo
  LCU: {
    name: 'Roda-Gigante', s: 3, a: 42, r: 20, multi: true,
    anim: [
      [0, 'gngEscalaAr'], [3, { p: 'gngEscala', gh: 0.6 }, 'snap'], [5, { p: 'gngAuW', hip: [-34, -50], gh: 0.4 }, 'o'],
      ...gngRodaKeys(6),
      [35, { p: 'gngAuW', rot: 360, hip: [-30, -52], gh: 0.4 }, 'o'], [38, { p: 'gngBatidoW', rot: 540, hip: [0, -84], gh: 0.8 }, 'o'], [41, { p: 'gngBatido', rot: 540, hip: [0, -84], gh: 1, glow: 0.7 }, 'snap'],
      [46, { p: 'gngBatido', rot: 540, hip: [0, -84], fF: [-70, -40], gh: 0.4 }], [53, { p: 'gngCoco', rot: 720, gh: 0, glow: 0 }, 'o'], [65, { p: 'ready', rot: 720 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -210, 120, 210], dmg: 24, stun: 30, bstun: 9, kb: [0, -700], akb: [0, -700], stop: 4, h: 'high', fx: 'gngTapa', sfx: 'gngTapa', jp: 0 },
      { f: 10, n: 3, box: [-70, -330, 140, 260], dmg: 22, stun: 30, bstun: 9, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 19, n: 3, box: [-70, -360, 140, 280], dmg: 24, stun: 30, bstun: 9, kb: [0, -300], akb: [0, -300], stop: 3, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 28, n: 3, box: [-70, -400, 140, 300], dmg: 28, stun: 30, bstun: 9, kb: [0, -300], akb: [0, -300], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 41, n: 4, box: [-60, -330, 190, 330], dmg: 50, stun: 34, bstun: 16, kb: [200, -200], akb: [120, 900], gb: true, stop: 10, h: 'high', fx: 'gngForte', sfx: 'gngForte', big: 2 },
    ],
    noPush: [4, 44],
    ev: [[6, 'gngMaoChao'], [10, 'gngGiro'], [19, 'gngGiro'], [28, 'gngGiro'], [41, 'gngArcoAlto']],
    script(M, F, O, f) {
      gngAssenta(F, f, 5);
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 70, 480);
      gngFloCombo(M, F, O, f, 14);
      if (!gngCanHold(F, O)) return;
      if (f >= 4 && f <= 40) {
        // o rival fica por cima da mão plantada, um degrau mais alto a cada volta, e desce para o aú batido
        F.vx = 0;
        const y = f < 13 ? -96 : f < 22 ? -140 : f < 31 ? -184 : lerp(-184, -150, (f - 31) / 9);
        gngHoldAt(O, F.x + F.face * (f < 34 ? 0 : 54), y, 0.45, 'airHit');
      }
    },
    cancel: ['X'], cw: [45, 60],
  },

  // ================= ← leve =================
  // boca de calça: agarra a boca da calça dele e puxa
  LB2: {
    name: 'Boca de Calça', s: 6, a: 3, r: 15,
    anim: [[0, 'gngFoneFim'], [3, { p: 'gngBocaW', gh: 0.3 }, 'o'], [6, { p: 'gngBoca', gh: 0.7 }, 'snap'], [9, 'gngBoca'], [13, { p: 'gngBocaPuxa', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [6, 60], [8, -260], [12, 0]],
    hits: [{ f: 6, n: 3, box: [10, -90, 120, 90], dmg: 30, stun: 22, bstun: 11, kb: [0, 0], pullTo: 70, stop: 5, h: 'low', fx: 'gngTapa', sfx: 'gngTapa' }],
    ev: [[2, 'gngPe']],
  },
  // por baixo do braço: o telefone recua; o rival tropeça para a frente, ele escorrega por baixo do braço dele, põe a
  // perna atrás e o ombro no peito: cai para o lado de onde veio
  LCB: {
    name: 'Por Baixo do Braço', s: 3, a: 27, r: 24, multi: true,
    anim: [
      [0, 'gngBocaPuxa'], [1, { p: 'gngFoneW', gh: 0.2 }, 'o'], [3, { p: 'gngFone', gh: 0.6 }, 'snap'], [6, { p: 'gngFoneFim', gh: 0.2 }, 'o'], [9, { p: 'gngPorBaixo', gh: 0.6 }, 'o'],
      [15, { p: 'gngPorBaixo', hip: [14, -38], gh: 0.8 }, 'l'], [18, { p: 'gngVinga', gh: 0.4 }, 'o'], [21, { p: 'gngOmbroPeito', gh: 0.7 }, 'snap'], [25, { p: 'gngVinga', hip: [8, -64] }, 'o'],
      [29, { p: 'gngEmpurra', fF: [80, 0], gh: 1 }, 'snap'], [34, { p: 'gngEmpurra', fF: [80, 0], gh: 0.4 }], [42, { p: 'gngBandaFim', gh: 0 }, 'o'], [54, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -180, 120, 180], dmg: 24, stun: 32, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'gngTapa', sfx: 'gngTapa' },
      { f: 21, n: 3, box: [-10, -160, 130, 160], dmg: 44, stun: 30, bstun: 12, kb: [0, 0], stop: 6, h: 'mid', fx: 'gngChute', sfx: 'gngForte' },
      { f: 29, n: 4, box: [-10, -150, 150, 150], dmg: 60, stun: 36, bstun: 16, kb: [320, 0], akb: [320, -300], kd: true, stop: 10, h: 'low', fx: 'gngBanda', sfx: 'gngBanda', big: 2 },
    ],
    noPush: [4, 20],
    ev: [[3, 'gngPalmaSeca'], [9, 'gngVazio'], [29, 'gngVarre']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 78, 560);
      gngFloCombo(M, F, O, f, 23);
      if (!gngCanHold(F, O)) return;
      gngPin(M, F, O, f, 4, 28, 'stagger');
      gngPassa(M, F, O, f, 8, 17, 70, 0);
      if (f >= 18 && f <= 20) gngFaceO(F, O);
      if (f >= 22 && f <= 30) gngChase(F, O, 70, 300);
    },
    cancel: ['X'], cw: [33, 48],
  },

  // ================= chute parado =================
  // martelo de trás: gira e a outra perna vem na cabeça
  K2: {
    name: 'Martelo de Trás', s: 7, a: 4, r: 15,
    anim: [[0, { p: 'gngMart', turn: 0 }], [3, { p: 'gngArmMeio', turn: 0.5, gh: 0.4 }, 'o'], [7, { p: 'gngMartTras', turn: 1, gh: 0.8 }, 'snap'], [11, { p: 'gngMartTras', turn: 1 }], [16, { p: 'gngArmW', turn: 1.6, gh: 0 }, 'o'], [26, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 420], [7, 120], [9, 0]],
    hits: [{ f: 7, n: 4, seg: GNG_PERNAB, pad: 22, dmg: 36, stun: 20, bstun: 12, kb: [300, 0], stop: 5, h: 'high', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[3, 'gngGiro'], [7, 'gngArco']],
  },
  // cinco pernas: martelo, queixada, armada, meia-lua de frente e bênção, trocando de perna a cada chute, com um passo de
  // ginga entre eles; as palmas da roda batem em cada acerto
  KC: {
    name: 'Cinco Pernas', s: 3, a: 41, r: 22, multi: true,
    anim: [
      [0, { p: 'gngMartTras', turn: 0 }], [1, { p: 'gngMartW', turn: 0, gh: 0.2 }, 'o'], [3, { p: 'gngMart', turn: 0, gh: 0.7 }, 'snap'], [6, { p: 'gngMeioA', turn: 0, gh: 0.2 }, 'o'], [9, { p: 'gngBaseB', turn: 0, fB: [30, -40] }, 'o'],
      [12, { p: 'gngQueixB', turn: 0, gh: 0.8 }, 'snap'], [15, { p: 'gngMeioB', turn: 0, gh: 0.2 }, 'o'], [18, { p: 'gngArmMeio', turn: 0.5, fF: [-20, -30], fB: [24, 0], gh: 0.4 }, 'o'], [21, { p: 'gngArmF', turn: 1, gh: 0.9 }, 'snap'],
      [24, { p: 'gngMeioA', turn: 2, gh: 0.2 }, 'o'], [27, { p: 'gngBaseB', turn: 2, fB: [36, -30] }, 'o'], [30, { p: 'gngMLFB', turn: 2, gh: 0.8 }, 'snap'], [34, { p: 'gngMeioB', turn: 2, gh: 0.2 }, 'o'],
      [37, { p: 'gngBencaoW', turn: 2, gh: 0.4 }, 'o'], [40, { p: 'gngBencao', turn: 2, gh: 1, glow: 0.7 }, 'snap'], [45, { p: 'gngBencao', turn: 2, gh: 0.4 }], [52, { p: 'gngBencaoFim', turn: 2, gh: 0, glow: 0 }, 'o'], [66, { p: 'ready', turn: 2 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -180, 150, 180], dmg: 22, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'gngChute', sfx: 'gngChute' },
      { f: 12, n: 3, box: [0, -190, 150, 190], dmg: 24, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'high', fx: 'gngChute', sfx: 'gngChute' },
      { f: 21, n: 3, box: [0, -190, 150, 190], dmg: 26, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'gngChute', sfx: 'gngChute' },
      { f: 30, n: 3, box: [0, -200, 150, 200], dmg: 28, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute' },
      { f: 40, n: 4, box: [0, -170, 160, 170], dmg: 50, stun: 36, bstun: 16, kb: [640, -100], akb: [640, -280], stop: 10, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 2 },
    ],
    ev: [[2, 'gngMaos'], [3, 'gngPalmaRoda'], [12, 'gngPalmaRoda'], [21, 'gngPalmaRoda'], [30, 'gngPalmaRoda'], [40, 'gngPalmaRoda']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 90, 560);
      gngFloCombo(M, F, O, f, 25);
      if (!gngCanHold(F, O)) return;
      gngPin(M, F, O, f, 4, 39, f < 22 ? 'hitHigh' : 'hitMid');
      if (f >= 4 && f <= 38) gngChase(F, O, 92, 260);
    },
    cancel: ['X'], cw: [44, 60],
  },

  // ================= → chute =================
  KF2: {
    name: 'Pisão', s: 7, a: 4, r: 17,
    anim: [[0, 'gngChapa'], [3, { p: 'gngChapaW', gh: 0.3 }, 'o'], [7, { p: 'gngPisaoChao', gh: 0.8 }, 'snap'], [11, 'gngPisaoChao'], [17, { p: 'gngChapaFim', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [2, 680], [7, 300], [10, 0]],
    hits: [{ f: 7, n: 4, seg: GNG_PERNA, pad: 22, dmg: 46, stun: 22, bstun: 13, kb: [460, 0], stop: 6, h: 'mid', fx: 'gngChute', sfx: 'gngForte' }],
    ev: [[2, 'gngPe'], [7, 'gngSola']],
  },
  // voo do morcego: chapa, martelo; salta e crava os dois pés no peito, usa o rival de parede e sai num mortal para trás,
  // pousando na negativa enquanto o outro voa
  KCF: {
    name: 'Voo do Morcego', s: 3, a: 25, r: 36, multi: true,
    anim: [
      [0, 'gngPisaoChao'], [1, { p: 'gngChapaW', gh: 0.2 }, 'o'], [3, { p: 'gngChapa', gh: 0.7 }, 'snap'], [7, { p: 'gngMartW', gh: 0.3 }, 'o'], [10, { p: 'gngMart', gh: 0.8 }, 'snap'], [13, { p: 'gngCoco', gh: 0.3 }, 'o'],
      [17, { p: 'gngMorcegoW', gh: 0.7 }, 'o'], [20, { p: 'gngMorcego', gh: 1 }, 'snap'], [24, { p: 'gngMorcegoSai', gh: 1, glow: 0.7 }, 'snap'], [29, { p: 'gngTuck', rot: -130, gh: 0.8 }, 'o'], [35, { p: 'gngTuck', rot: -300, gh: 0.6, glow: 0 }, 'l'],
      [40, { p: 'gngNegativa', rot: -360, gh: 0.2 }, 'snap'], [52, { p: 'gngNegativa', rot: -360, gh: 0 }], [64, { p: 'ready', rot: -360 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -160, 150, 160], dmg: 26, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'gngChute', sfx: 'gngChute' },
      { f: 10, n: 3, box: [0, -190, 150, 190], dmg: 30, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute' },
      { f: 20, n: 3, box: [-10, -200, 150, 200], dmg: 44, stun: 30, bstun: 12, kb: [0, 0], stop: 6, h: 'mid', fx: 'gngChute', sfx: 'gngForte' },
      { f: 24, n: 4, box: [-10, -200, 170, 200], dmg: 56, stun: 36, bstun: 16, kb: [960, -160], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 2 },
    ],
    ev: [[13, 'gngPe'], [24, 'gngSola'], [40, 'gngMaoChao']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 96, 560);
      gngFloCombo(M, F, O, f, 14);
      if (!gngCanHold(F, O) && f < 24) return;
      gngPin(M, F, O, f, 4, 23, 'hitMid');
      if (f >= 4 && f <= 13) gngChase(F, O, 96, 260);
      // o salto até o peito dele: sobe e cola
      if (f >= 14 && f <= 23 && (F.hitMask & 2)) {
        if (f === 14) { F.gngVx0 = F.x; F.gngVx1 = clamp(O.x - F.face * 66, -gngLim(), gngLim()); }
        const u = clamp((f - 13) / 7, 0, 1);
        gngGoTo(F, lerp(F.gngVx0, F.gngVx1, Ease.o(u)), -34 * Ease.o(u));
      }
      // o mortal para trás: usa o rival de parede e pousa 170 atrás
      if (f >= 24 && f <= 40 && (F.hitMask & 4)) {
        if (f === 24) { F.gngVx0 = F.x; F.gngVx1 = clamp(F.x - F.face * 170, -gngLim(), gngLim()); F.gngVy0 = F.y; }
        const u = (f - 24) / 16;
        gngGoTo(F, lerp(F.gngVx0, F.gngVx1, Ease.o2(u)), lerp(F.gngVy0, 0, u) - 110 * Math.sin(Math.PI * u));
        if (f === 40) { F.vx = 0; F.vy = 0; F.y = 0; }
      }
    },
    cancel: ['X'], cw: [28, 50],
  },

  // ================= ↓ chute =================
  // rasteira de volta: as duas mãos no chão e a outra perna volta varrendo (pega antes de ele cair da rasteira)
  KD2: {
    name: 'Rasteira de Volta', s: 5, a: 5, r: 16,
    anim: [[0, 'gngRast'], [2, { p: 'gngVoltaW', gh: 0.3 }, 'o'], [5, { p: 'gngVolta', gh: 0.8 }, 'snap'], [10, 'gngVolta'], [15, { p: 'gngVoltaW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    hits: [{ f: 5, n: 5, seg: GNG_PERNAB, pad: 24, dmg: 32, stun: 24, bstun: 12, kb: [240, 0], akb: [200, -340], kd: true, stop: 5, h: 'low', fx: 'gngBanda', sfx: 'gngBanda' }],
    ev: [[2, 'gngMaoChao'], [5, 'gngVarre']],
  },
  // corta-capim: das duas mãos no chão a perna gira rente ao piso três voltas inteiras. O rival pula a primeira, tropeça
  // na segunda e a terceira o tira do chão deitado
  KCD: {
    name: 'Corta-Capim', s: 3, a: 29, r: 24, multi: true,
    anim: [[0, 'gngVolta'], [2, { p: 'gngCapim', fF: [60, -10], gh: 0.3 }, 'o'], ...gngCapimKeys(4, 30), [34, { p: 'gngCapim', fF: [60, 0], gh: 0.2 }, 'o'], [42, { p: 'gngCoco', gh: 0 }, 'o'], [56, 'ready', 'sine']],
    hits: [
      { f: 3, n: 3, box: [0, -80, 150, 80], dmg: 24, stun: 30, bstun: 9, kb: [0, 0], stop: 3, h: 'low', fx: 'gngBanda', sfx: 'gngBanda' },
      { f: 20, n: 3, box: [0, -110, 150, 110], dmg: 44, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'low', fx: 'gngBanda', sfx: 'gngBanda' },
      { f: 28, n: 4, box: [0, -130, 160, 130], dmg: 72, stun: 36, bstun: 16, kb: [280, 0], akb: [280, -320], kd: true, stop: 10, h: 'low', fx: 'gngBanda', sfx: 'gngForte', big: 2 },
    ],
    ev: [[4, 'gngVarre'], [12, 'gngVarre'], [20, 'gngVarre'], [28, 'gngVarre']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 96, 560);
      gngFloCombo(M, F, O, f, 22);
      if (!gngCanHold(F, O)) return;
      F.vx = 0;
      if (f >= 4 && f <= 28) {
        // a primeira volta ele pula (sai do chão por cima da foice); na segunda já não dá tempo
        const pulo = f >= 9 && f <= 15 ? -64 * Math.sin(Math.PI * (f - 8) / 8) : -2;
        gngHoldAt(O, F.x + F.face * 96, pulo, 0.5, f >= 9 && f <= 15 ? 'airRecover' : 'hitLow');
      }
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ================= ↑ chute =================
  // queixada: salta atrás dele e a perna vem de fora para dentro
  KU2: {
    name: 'Queixada', s: 8, a: 6, r: 14, landEnds: true, landLag: 8,
    anim: [[0, 'gngMLF'], [3, { p: 'gngCoco', gh: 0.3 }, 'o'], [8, { p: 'gngQueixAr', gh: 0.9 }, 'snap'], [14, { p: 'gngQueixAr', gh: 0.4 }], [28, { p: 'gngFall', gh: 0 }, 'sine']],
    impulse: [[3, -960, 200]],
    hits: [{ f: 8, n: 6, seg: GNG_PERNA, pad: 28, dmg: 42, stun: 24, kb: [80, -760], akb: [80, -760], stop: 6, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 }],
    ev: [[3, 'gngPe'], [8, 'gngArcoAlto']],
  },
  // escorpião: a meia-lua de frente lança; ele planta as duas mãos de costas para o rival (bananeira baixa), a coluna
  // arqueia e os calcanhares vêm por cima da própria cabeça, um depois do outro; a mola dos braços sobe os dois pés juntos
  KCU: {
    name: 'Escorpião', s: 3, a: 31, r: 24, multi: true,
    anim: [
      [0, 'gngQueixAr'], [1, { p: 'gngMLFW', gh: 0.2 }, 'o'], [3, { p: 'gngMLF', gh: 0.7 }, 'snap'], [6, { p: 'gngAuW', hip: [0, -56], gh: 0.4 }, 'o'],
      [9, { p: 'gngEscorp', rot: 180, hF: GNG_ESC_H([0, -78], -12), hB: GNG_ESC_H([0, -78], 12), gh: 0.6 }, 'o'],
      [12, { p: 'gngEscorp', rot: 180, ln: 14, hF: gngPlant([0, -78], 14, 180, -12), hB: gngPlant([0, -78], 14, 180, 12), fF: [-30, -20], fB: [12, -6], gh: 0.7 }, 'o'],
      [14, { p: 'gngEscorp', rot: 180, ln: 20, hF: gngPlant([0, -78], 20, 180, -12), hB: gngPlant([0, -78], 20, 180, 12), fF: [-70, -40], fB: [-10, -10], gh: 1 }, 'snap'],
      [17, { p: 'gngEscorp', rot: 180, ln: 16, hF: gngPlant([0, -78], 16, 180, -12), hB: gngPlant([0, -78], 16, 180, 12), fF: [-40, -14], fB: [-30, -20], gh: 0.7 }, 'o'],
      [20, { p: 'gngEscorp', rot: 180, ln: 22, hF: gngPlant([0, -78], 22, 180, -12), hB: gngPlant([0, -78], 22, 180, 12), fF: [-30, -12], fB: [-74, -36], gh: 1 }, 'snap'],
      [25, { p: 'gngEscorp', rot: 180, ln: 8, hip: [0, -66], hF: gngPlant([0, -66], 8, 180, -12), hB: gngPlant([0, -66], 8, 180, 12), fF: [-24, -10], fB: [-34, -14], gh: 0.6 }, 'o'],
      [30, { p: 'gngEscorp', rot: 180, ln: 6, hip: [0, -108], hF: gngPlant([0, -108], 6, 180, -12), hB: gngPlant([0, -108], 6, 180, 12), fF: [-44, -30], fB: [-36, -26], gh: 1, glow: 0.8 }, 'snap'],
      [36, { p: 'gngAu', rot: 262, hip: [0, -70], gh: 0.5, glow: 0 }, 'o'], [42, { p: 'gngCoco', rot: 360, gh: 0 }, 'o'], [58, { p: 'ready', rot: 360 }, 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -230, 140, 230], dmg: 26, stun: 30, bstun: 9, kb: [0, -620], akb: [0, -620], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 14, n: 3, box: [0, -280, 150, 260], dmg: 30, stun: 30, bstun: 9, kb: [0, -300], akb: [0, -300], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 20, n: 3, box: [0, -280, 150, 260], dmg: 30, stun: 30, bstun: 9, kb: [0, -300], akb: [0, -300], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute', jp: 0 },
      { f: 30, n: 4, box: [0, -320, 160, 300], dmg: 60, stun: 36, bstun: 16, kb: [200, -1000], akb: [200, -1000], stop: 10, h: 'high', fx: 'gngForte', sfx: 'gngForte', big: 2, jp: 0 },
    ],
    noPush: [4, 34],
    ev: [[9, 'gngMaoChao'], [14, 'gngArcoAlto'], [20, 'gngArcoAlto'], [30, 'gngGiro']],
    script(M, F, O, f) {
      gngAssenta(F, f, 5);
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 80, 480);
      gngFloCombo(M, F, O, f, 16);
      if (!gngCanHold(F, O)) return;
      if (f >= 4 && f <= 29) { F.vx = 0; gngHoldAt(O, F.x + F.face * 74, f < 10 ? -70 : -44, 0.45, 'airHit'); }
    },
    cancel: ['X'], cw: [34, 52],
  },

  // ================= ← chute =================
  // fisgada de calcanhar: das mãos no chão, o calcanhar engancha e traz
  KB2: {
    name: 'Fisgada de Calcanhar', s: 7, a: 4, r: 16,
    anim: [[0, 'gngCoice'], [3, { p: 'gngCoiceW', gh: 0.3 }, 'o'], [7, { p: 'gngFisga', gh: 0.8 }, 'snap'], [11, { p: 'gngFisgaPuxa', gh: 0.4 }, 'o'], [17, { p: 'gngCoiceW', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    hits: [{ f: 7, n: 4, box: [0, -170, 160, 150], dmg: 34, stun: 24, bstun: 12, kb: [0, 0], pullTo: 80, stop: 5, h: 'high', fx: 'gngChute', sfx: 'gngChute' }],
    ev: [[7, 'gngArcoAlto']],
  },
  // pula-carniça: o coice; o calcanhar fisga a nuca e dobra o rival; ele salta por cima das costas dele com a mão apoiada
  // nelas, cai atrás e a chapa de costas manda embora (troca de lado)
  KCB: {
    name: 'Pula-Carniça', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'gngFisgaPuxa'], [1, { p: 'gngCoiceW', gh: 0.2 }, 'o'], [3, { p: 'gngCoice', gh: 0.7 }, 'snap'], [7, { p: 'gngCoiceW', gh: 0.3 }, 'o'], [10, { p: 'gngFisga', gh: 0.8 }, 'snap'], [13, { p: 'gngCoco', gh: 0.4 }, 'o'],
      [17, { p: 'gngCarnica', hip: [0, -84], fF: [-30, -70], fB: [30, -72], gh: 0.8 }, 'o'], [21, { p: 'gngCarnica', gh: 1 }, 'sine'], [26, { p: 'gngCarnica', hip: [0, -84], ln: 30, hF: [20, 30], fF: [-30, -50], fB: [34, -40], gh: 0.7 }, 'sine'],
      [29, { p: 'gngCoco', hip: [-6, -50], ln: 30, gh: 0.3 }, 'o'], [33, { p: 'gngChapaCostas', gh: 1, glow: 0.7 }, 'snap'], [38, { p: 'gngChapaCostas', gh: 0.4 }], [46, { p: 'gngCoco', gh: 0, glow: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, box: [0, -160, 150, 160], dmg: 26, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'gngChute', sfx: 'gngChute' },
      { f: 10, n: 3, box: [0, -200, 150, 200], dmg: 30, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'high', fx: 'gngChute', sfx: 'gngChute' },
      { f: 33, n: 4, box: [-170, -170, 190, 170], dmg: 84, stun: 36, bstun: 16, kb: [520, -60], akb: [520, -280], stop: 10, h: 'mid', fx: 'gngForte', sfx: 'gngForte', big: 2 },
    ],
    noPush: [12, 30],
    ev: [[13, 'gngPe'], [21, 'gngCarnicaFx'], [29, 'gngPe'], [33, 'gngSola']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) gngChase(F, O, 100, 560);
      gngFloCombo(M, F, O, f, 12);
      if (!gngCanHold(F, O)) return;
      // dobrado pela fisgada, ele fica de cabeça baixa até a chapa
      gngPin(M, F, O, f, 4, 32, f >= 11 ? 'hitMid' : 'hitHigh');
      if (f >= 4 && f <= 13) gngChase(F, O, 96, 260);
      gngPassa(M, F, O, f, 15, 28, 104, 150);
    },
    cancel: ['X'], cw: [37, 54],
  },
});

// ---------- dano dos golpes visíveis e das respostas ao golpe solto: +15% ----------
// Desvio da ficha aprovado pelo usuário em 30/11/2026 (com a vida 1000, fighters/capoeira.js): com os números da ficha
// (leve 26 a 40, chute 28 a 46, pesado 58 a 72) ele ficava em 42% no nível 4 e 25% no nível 8, e as alavancas da ficha
// não mexiam (±0,5 ponto). Valem os 49 golpes visíveis, com a carga do H e a rasteira da Negativa que esquivou, e as
// quatro respostas ao golpe solto (QNA, QFA, QBA, QJA): sem elas a resposta batia menos que a pergunta livre (Esquiva de
// Lado 62 contra a queixada 69), o contrário da ficha, em que ler o golpe solto paga o custo com o contragolpe mais forte
// do kit. Ficam como a ficha as quatro derrubadas (dano baixo de propósito: o prêmio é a posição) e o supremo (272 a 292).
// Os números escritos nos golpes são os da ficha; o jogo usa estes, arredondados por acerto.
const GNG_DANO_VISIVEL = 1.15;
const GNG_RESP_GOLPE = ['QNA', 'QFA', 'QBA', 'QJA'];
{
  const feito = new Set();
  const mais = o => { if (o && !feito.has(o) && typeof o.dmg === 'number') { feito.add(o); o.dmg = Math.round(o.dmg * GNG_DANO_VISIVEL); } };
  for (const id in MOVES.capoeira) {
    const mv = MOVES.capoeira[id];
    if ((mv.hidden && !GNG_RESP_GOLPE.includes(id)) || mv.super || !mv.hits) continue;
    for (const h of mv.hits) { mais(h); mais(h.ch); mais(h.gngOk); }
  }
}
