// Koi, a Carpa que Sobe a Cachoeira — especiais, aéreos com especial, o supremo e a IA. Cada especial tem a parte da
// Carpa e, nas formas de cima, a segunda parte (os acertos marcados com koiForm ficam mascarados nas formas de baixo).
//   especial      Esguicho              arco d'água curto (380, 34) · Dourada: 560 · Dragão: jato contínuo de três acertos
//   → especial    Contra a Correnteza   investida de ombro rente ao chão · Dourada: atravessa projétil · Dragão: o corpo
//                                       d'água bate atrás (segundo acerto)
//   ↓ especial    Rabanada              a cauda d'água varre o chão, baixo · Dragão: varre os dois lados
//   ↑ especial    Subir a Cachoeira     anti-aéreo vertical, invulnerável de 1 a 6 · Dourada: dois acertos · Dragão:
//                                       espiral de quatro que sobe até o topo
//   ← especial    Firmar as Nadadeiras  recarga 180: postura de 40 quadros que aguenta um golpe sem reagir; se aguentar,
//                                       +20 de Subida (e o castigo pode sair na hora). Ele não recua
//   no ar         Salto do Peixe        arco para a frente e cai com o corpo · Dragão: o corpo d'água fica no arco e acerta
//   no ar ↓       Mergulho Reto         queda vertical de cabeça; quica no chão
//   supremo       Dragão da Cachoeira   CINE.koiDragon
'use strict';

// ALCANCE do Esguicho = a maior distância CENTRO A CENTRO em que ele acerta o rival: 380 na Carpa, 560 na Dourada,
// medidos contra a storm (o corpo mais largo dos de referência; monk e tide ficam 6 abaixo). O projétil nasce 52 à
// frente e a caixa dele (64) mais o corpo do rival somam o resto: o percurso do arco é o alcance menos 113 (medido com
// out/ocean/koi/rev2/alcance-busca.mjs: alcance = percurso + 113, em linha, porque o último passo para no fim exato).
const KOI_SQUIRT_V = 1150, KOI_SQUIRT_REACH = [380, 560], KOI_SQUIRT_REACH0 = 113;
const KOI_SQUIRT_RANGE = KOI_SQUIRT_REACH.map(r => r - KOI_SQUIRT_REACH0);
const KOI_JET_LEN = 420;
const KOI_X_OPEN = 12;         // o acerto de abertura do supremo (conta no total de 282; ver CINE.koiDragon)

Object.assign(KOI_DEF.poses, koiPoses({
  // esguicho: a mão recolhe em concha no peito e abre para a frente; o arco d'água sai da palma
  koiSquirtW: { hip: [-8, -74], ln: 6, hd: -6, hF: [6, 2], hB: [22, -4], fF: [34, 0], fB: [-40, 0], aux: 0.4, pl: 10, pa: 0, glow: 0.3 },
  koiSquirt: { hip: [16, -70], ln: 22, hd: -12, hF: [60, -14], hB: [-28, 12], fF: [52, 0], fB: [-36, -4], aux: 1, pl: 70, pa: -8, glow: 0.7 },
  koiSquirtEnd: { hip: [12, -70], ln: 16, hd: -10, hF: [48, -2], hB: [-24, 14], fF: [50, 0], fB: [-36, 0], aux: 0.5, pl: 30, pa: 10 },
  // contra a correnteza: rente ao chão, nadando, o ombro na frente e os braços para trás como nadadeiras
  koiRushW: { hip: [-14, -60], ln: 28, hd: -12, hF: [24, 22], hB: [-34, 8], fF: [28, 0], fB: [-54, 0], aux: 0.4 },
  koiRush: { hip: [18, -52], ln: 58, hd: -26, hF: [-24, 30], hB: [-44, 18], fF: [56, 0], fB: [-58, -12], glow: 0.6, aux: 1 },
  koiRushEnd: { hip: [16, -60], ln: 32, hd: -14, hF: [30, 18], hB: [-34, 12], fF: [56, 0], fB: [-40, 0], aux: 0.4 },
  // rabanada: gira baixo e a cauda d'água (a perna, com o arco d'água atrás) varre rente ao chão
  koiWhirlW: { hip: [-6, -54], ln: 28, hd: -8, hF: [36, 30], hB: [-20, 24], fF: [38, 0], fB: [-40, 0], aux: 0.4 },
  koiWhirl: { hip: [0, -40], ln: 40, hd: -10, hF: [30, 50], hB: [-34, 14], fF: [96, -6], fB: [-34, 0], glow: 0.6, aux: 1 },
  // subir a cachoeira: as mãos juntas para o alto, o corpo reto como peixe subindo a queda
  koiClimbW: { hip: [-4, -50], ln: 26, hd: -10, hF: [30, 30], hB: [12, 34], fF: [36, 0], fB: [-38, 0], aux: 0.3 },
  koiClimb: { hip: [4, -96], ln: -6, hd: -24, hF: [26, -60], hB: [12, -58], fF: [8, -30], fB: [-10, -18], glow: 1, aux: 1 },
  koiClimbTop: { hip: [0, -94], ln: 18, hd: 4, hF: [34, -20], hB: [-24, -30], fF: [20, -46], fB: [-6, -40], aux: 0.6 },
  // firmar as nadadeiras: base larga, os braços cruzados na frente, as mangas abertas em leque
  koiBrace: { hip: [-4, -60], ln: 10, hd: 2, hF: [30, -12], hB: [34, -22], fF: [44, 0], fB: [-46, 0], glow: 0.5, aux: 1 },
  koiBraceHit: { hip: [-10, -58], ln: 2, hd: 8, hF: [26, -14], hB: [30, -24], fF: [42, 0], fB: [-48, 0], glow: 1, aux: 1 },
  // salto do peixe: o corpo em arco no ar e a barriga que cai
  koiFishW: { hip: [0, -90], ln: -10, hd: 4, hF: [26, -30], hB: [-24, -20], fF: [22, -40], fB: [-12, -24], aux: 0.4 },
  koiFish: { hip: [0, -88], ln: 48, hd: -16, hF: [46, 4], hB: [40, 12], fF: [-36, -46], fB: [-50, -34], glow: 0.5, aux: 1 },
  // mergulho reto: de cabeça para baixo, os braços na frente da cabeça
  koiPlungeW: { hip: [0, -92], ln: -20, hd: 18, hF: [20, -50], hB: [0, -46], fF: [18, -44], fB: [-14, -30], aux: 0.4 },
  // supremo
  koiXSwim: { hip: [0, -90], ln: 2, hd: -26, hF: [16, -60], hB: [4, -60], fF: [4, -10], fB: [-6, -4], glow: 0.4, aux: 1 },
  koiXEmerge: { hip: [8, -54], ln: 34, hd: -14, hF: [40, 30], hB: [-38, 12], fF: [50, 0], fB: [-44, -4], glow: 0.7, aux: 1 },
}));

// a Subir a Cachoeira: a altura depende da forma (o Dragão sobe até o topo) e, nas formas de cima, o rival vai junto
function koiClimbScript(M, F, O, f) {
  if (f === 4) { F.vy = F.koiForm === 2 ? -1980 : F.koiForm === 1 ? -1680 : -1520; F.vx = F.face * 80; }
  const until = F.koiForm === 2 ? 23 : F.koiForm === 1 ? 13 : 0;
  if (f >= 6 && f <= until && koiCanHold(F, O)) koiHoldAt(O, F.x + F.face * 46, F.y - 40, 0.55, 'airHit');
}

Object.assign(MOVES.koi, {
  SN: {
    name: 'Esguicho', s: 10, a: 3, r: 20, special: true,
    desc: 'A mão em concha solta um arco d\'água curto à frente (380). Dourada: chega a 560. Dragão: vira um jato contínuo de três acertos.',
    anim: [[0, 'ready'], [5, { p: 'koiSquirtW', gh: 0.2 }, 'o'], [8, { p: 'koiSquirtW', hip: [-10, -74] }], [10, { p: 'koiSquirt', gh: 0.6 }, 'snap'], [14, 'koiSquirt'], [21, 'koiSquirtEnd', 'o'], [33, 'ready', 'sine']],
    // o arco d'água sai no quadro 10; o alcance (e o jato do Dragão) vem da forma, no init do projétil
    proj: [[10, 'koiSquirt']],
    ev: [[5, 'koiCupFx'], [10, 'koiSquirtFx']],
    cancel: ['X'], cw: [10, 24],
  },
  SF: {
    name: 'Contra a Correnteza', s: 9, a: 14, r: 16, special: true, lateHits: 2,
    desc: 'Investida de ombro rente ao chão, nadando contra a corrente. Dourada: atravessa projétil fraco. Dragão: o corpo d\'água vem atrás e bate de novo.',
    anim: [[0, 'ready'], [5, { p: 'koiRushW', gh: 0.3 }, 'o'], [9, { p: 'koiRush', gh: 1 }, 'snap'], [19, { p: 'koiRush', gh: 0.8 }], [25, { p: 'koiRushEnd', gh: 0.2 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [9, 940], [18, 700], [23, 0]],
    hits: [
      { f: 9, n: 10, seg: [KOI_HEAD, KOI_SHOULDER], pad: 26, dmg: 62, stun: 26, bstun: 14, kb: [580, 0], stop: 7, h: 'mid', fx: 'koiHeavy', sfx: 'koiRush', big: 1, chip: 4 },
      { f: 20, n: 5, box: [-40, -170, 230, 170], dmg: 26, stun: 26, bstun: 10, kb: [460, -260], akb: [460, -320], stop: 6, h: 'mid', fx: 'koiDragonLash', sfx: 'koiTail', big: 1, koiForm: 2 },
    ],
    ev: [[5, 'koiRunStart'], [9, 'koiRushFx'], [20, 'koiBodyFx']],
    cancel: ['X'], cw: [12, 30],
  },
  SD: {
    name: 'Rabanada', s: 9, a: 5, r: 19, special: true,
    desc: 'Gira baixo e a cauda d\'água varre o chão à frente: derruba. No Dragão a cauda varre os dois lados.',
    anim: [[0, 'ready'], [5, { p: 'koiWhirlW', gh: 0.2 }, 'o'], [9, { p: 'koiWhirl', gh: 0.8, turn: 0.3 }, 'snap'], [12, { p: 'koiWhirl', turn: 1 }], [16, { p: 'koiWhirl', turn: 1.6, gh: 0.3 }], [22, { p: 'koiWhirlW', turn: 2 }, 'o'], [33, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [5, 160], [10, 0]],
    hits: [
      { f: 9, n: 5, box: [10, -74, 210, 74], dmg: 60, stun: 24, bstun: 13, kb: [260, 0], kd: true, stop: 7, h: 'low', fx: 'koiTail', sfx: 'koiSweep', big: 1, chip: 3 },
      { f: 9, n: 5, box: [-220, -74, 210, 74], dmg: 60, stun: 24, bstun: 13, kb: [-260, 0], kd: true, stop: 7, h: 'low', fx: 'koiTail', sfx: 'koiSweep', big: 1, koiForm: 2 },
    ],
    ev: [[5, 'koiFloorTouch'], [9, 'koiWhirlFx']],
    cancel: ['X'], cw: [9, 24],
  },
  SU: {
    name: 'Subir a Cachoeira', s: 4, a: 22, r: 14, special: true, landEnds: true, landLag: 9,
    desc: 'Sobe reto como a carpa que vence a queda-d\'água, invulnerável no começo: pega quem vem de cima. Dourada: dois acertos. Dragão: espiral de quatro até o topo.',
    anim: [
      [0, 'ready'], [3, { p: 'koiClimbW', gh: 0.2 }, 'o'], [5, { p: 'koiClimb', gh: 1 }, 'snap'], [10, { p: 'koiClimb', gh: 0.9, rot: -90 }, 'l'], [15, { p: 'koiClimb', gh: 0.9, rot: -200 }, 'l'],
      [20, { p: 'koiClimb', gh: 0.9, rot: -320 }, 'l'], [24, { p: 'koiClimbTop', rot: -360, gh: 0.5 }, 'o'], [30, { p: 'koiFall', rot: -360, gh: 0 }, 'sine'], [40, { p: 'koiFall', rot: -360 }],
    ],
    inv: [1, 6],
    hits: [
      { f: 4, n: 6, seg: [KOI_HAND, KOI_HEAD], pad: 34, dmg: 52, stun: 30, bstun: 14, kb: [80, -900], akb: [100, -960], stop: 7, h: 'mid', fx: 'koiHeavy', sfx: 'koiClimb', big: 1 },
      { f: 11, n: 4, box: [-40, -210, 170, 220], dmg: 26, stun: 30, kb: [40, -700], akb: [60, -720], stop: 4, h: 'mid', fx: 'koiSlap', sfx: 'koiSplash', koiForm: 1 },
      { f: 16, n: 4, box: [-60, -220, 190, 230], dmg: 22, stun: 30, kb: [30, -680], akb: [40, -700], stop: 4, h: 'mid', fx: 'koiScale', sfx: 'koiSplash', koiForm: 2 },
      { f: 21, n: 5, box: [-60, -230, 200, 240], dmg: 34, stun: 34, kb: [260, -600], akb: [300, -640], stop: 8, h: 'mid', fx: 'koiDragonLash', sfx: 'koiClimb', big: 1, koiForm: 2 },
    ],
    script: koiClimbScript,
    ev: [[3, 'koiFloorTouch'], [5, 'koiClimbFx'], [11, 'koiSpiralFx'], [16, 'koiSpiralFx'], [21, 'koiSpiralFx']],
    cancel: ['X'], cw: [8, 30],
  },
  SB: {
    name: 'Firmar as Nadadeiras', s: 3, a: KOI_BRACE_F, r: 12, special: true, cd: KOI_BRACE_CD,
    desc: 'Finca os pés e abre as nadadeiras: por 40 quadros aguenta um golpe sem reagir e sem recuar. Se aguentar, +20 de Subida e o castigo sai na hora. Recarga longa.',
    anim: [[0, 'ready'], [3, { p: 'koiBrace', gh: 0.3, sq: 0.94 }, 'snap'], [8, { p: 'koiBrace', sq: 1 }, 'o'], [24, { p: 'koiBrace', hd: 6 }, 'sine'], [43, 'koiBrace', 'sine'], [44, 'koiBraceHit', 'snap'], [55, 'ready', 'sine']],
    armor: [3, KOI_BRACE_F + 2],
    hits: [],
    ev: [[3, 'koiBraceFx']],
    cancel: ['L1', 'K', 'H', 'HF', 'HU', 'SF', 'SD', 'SU', 'SN', 'X'], cw: [3, KOI_BRACE_F + 14],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Salto do Peixe', s: 6, a: 30, r: 10, air: true, special: true, landEnds: true, landLag: 8,
    desc: 'No ar, a carpa salta mais uma vez em arco para a frente e cai com o corpo inteiro. No Dragão o corpo d\'água fica no arco e acerta quem passa.',
    anim: [[0, 'koiFall'], [3, { p: 'koiFishW', gh: 0.2 }, 'o'], [6, { p: 'koiLeap', gh: 0.8, rot: -30 }, 'snap'], [14, { p: 'koiFish', gh: 0.8, rot: 20 }, 'sine'], [30, { p: 'koiFish', gh: 0.5, rot: 40 }], [46, { p: 'koiFall', gh: 0, rot: 0 }, 'sine']],
    impulse: [[6, -560, 470]],
    // a barriga cai inteira: a caixa vai de cima do corpo até abaixo dos pés (é em quem está embaixo que ele cai)
    hits: [{ f: 13, n: 23, box: [-40, -110, 180, 210], dmg: 48, stun: 22, bstun: 13, kb: [260, -240], akb: [240, 700], gb: true, stop: 7, h: 'high', fx: 'koiHeavy', sfx: 'koiHeavy', big: 1 }],
    script(M, F, O, f) { if (f === 6 && F.koiForm === 2) spawnProjectile(M, F, O, 'koiArcBody', {}); },
    ev: [[3, 'koiFinFx'], [6, 'koiLeapFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'koiBellyFx', o: { r: 80 }, mv: 'JS' }); },
  },
  JSD: {
    name: 'Mergulho Reto', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 6,
    desc: 'Queda vertical de cabeça, os braços na frente como a carpa que mergulha. Quica no chão e volta para o ar.',
    anim: [[0, 'koiFall'], [4, { p: 'koiPlungeW', gh: 0.3 }, 'o'], [7, { p: 'koiDive', rot: 64, gh: 1, glow: 0.8 }, 'snap'], [25, { p: 'koiDive', rot: 70, gh: 0.6 }], [37, { p: 'koiFall', gh: 0, rot: 0 }, 'sine']],
    impulse: [[7, 1760, 40]],
    hits: [{ f: 7, n: 18, seg: [KOI_HEAD, KOI_HAND], pad: 28, dmg: 56, stun: 24, bstun: 13, kb: [220, -260], akb: [200, 760], gb: true, stop: 8, h: 'high', fx: 'koiHeavy', sfx: 'koiHeavy', big: 1, chip: 4 }],
    ev: [[4, 'koiFinFx'], [7, 'koiPlungeFx']],
    // quica no chão: volta para o ar com um segundo pulo de sobra
    onLand(M, F) {
      F.vy = -760; F.y = -1; F.vx = F.face * 120;
      F.jumps = Math.max(1, statsOf(F).maxJumps - 1);
      go(F, 'air', 'jump2');
      emit(M, 'mvfx', F, { name: 'koiBounceFx', o: { r: 70 }, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Dragão da Cachoeira', super: true, special: true, freeze: 20,
    desc: 'Mergulha na base de uma cachoeira que toma a tela, sobe por dentro dela em três trancos, atravessa o arco de pedra no topo e desce como dragão d\'água inteiro: duas voltas no rival e o mergulho com ele no chão.',
    s: 18, a: 8, r: 24,
    anim: [[0, 'ready'], [4, { p: 'koiRushW', gh: 0.3 }, 'o'], [10, { p: 'koiCrouch', gh: 0.6, glow: 1 }, 'o'], [16, { p: 'koiRushW', hip: [-16, -56], gh: 0.9 }], [18, { p: 'koiRush', gh: 1, glow: 1 }, 'snap'], [26, { p: 'koiRush', gh: 0.8 }], [36, { p: 'koiBrake', gh: 0 }, 'o'], [50, 'ready', 'sine']],
    // agacha no flash e dispara ainda com o tempo parado; para rente ao rival
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 25) chaseTo(F, O, 44, 1500);
      else F.vx *= 0.8;
    },
    hits: [{ f: 18, n: 8, seg: [KOI_HEAD, KOI_SHOULDER, KOI_LEG_HIP], pad: 30, dmg: KOI_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'koiHeavy', sfx: 'koiRush', chip: 24, g: 60, big: 2, cine: 'koiDragon' }],
    ev: [[2, 'koiXCall'], [8, 'koiRunStart'], [18, 'koiRushFx']],
  },
});

// ---------- projéteis ----------
// esguicho: o arco d'água corre reto e cai um pouco no fim; morre ao fim do alcance da forma
PROJ.koiSquirt = {
  life: 40, hits: 1, w: 64, h: 44, noReflect: false,
  hit: { dmg: 34, stun: 20, bstun: 11, kb: [260, 0], akb: [240, -300], stop: 5, h: 'mid', fx: 'koiSplash', sfx: 'koiSquirt', chip: 3 },
  init(M, P, F, O) {
    // no Dragão o esguicho vira o jato contínuo (outro tipo, com os três acertos)
    if (F.koiForm === 2) { P.type = 'koiJet'; P.life = PROJ.koiJet.life; P.hits = PROJ.koiJet.hits; PROJ.koiJet.init(M, P, F, O); return; }
    P.x0 = F.x + F.face * 52; P.y0 = F.y - 112; P.x = P.x0; P.y = P.y0;
    P.vx = F.face * KOI_SQUIRT_V; P.range = KOI_SQUIRT_RANGE[F.koiForm >= 1 ? 1 : 0]; P.seed = 7 + (P.id % 13);
  },
  // o último passo para EXATAMENTE no fim do percurso (e ainda confere o contato ali): o alcance não pula de 19 em 19
  step(M, P) {
    if (P.atEnd) { killProj(M, P, 'range'); emit(M, 'koiSquirtEnd', M.fighters[P.owner], { px: P.x, py: P.y }); return; }
    const py = P.y;
    P.x += P.vx * DT;
    let u = Math.abs(P.x - P.x0) / P.range;
    if (u >= 1) { u = 1; P.x = P.x0 + Math.sign(P.vx) * P.range; P.atEnd = 1; }
    P.y = P.y0 - Math.sin(Math.PI * u) * 34 + u * u * 46;
    P.vy = (P.y - py) / DT;
  },
};
// jato do Dragão: sai da palma e cresce até 420; três acertos; acaba se o dono apanhar
PROJ.koiJet = {
  life: 26, hits: 3, rehit: 7, noReflect: true, noClash: true,
  hit: { dmg: 18, stun: 18, bstun: 9, kb: [160, 0], akb: [180, -280], stop: 4, h: 'mid', fx: 'koiSplash', sfx: 'koiSquirt', chip: 2 },
  init(M, P, F) { P.len = 0; P.face = F.face; P.hx = F.x + F.face * 54; P.y = F.y - 112; P.x = P.hx; P.seed = 3 + (P.id % 13); },
  step(M, P) {
    const A = M.fighters[P.owner];
    if (A.st === 'hitstun' || A.st === 'juggle' || A.st === 'ko') { killProj(M, P, 'owner'); return; }
    P.len = Math.min(KOI_JET_LEN, P.len + 90);
    P.hx = A.x + P.face * 54; P.y = A.y - 112;
    P.x = P.hx + P.face * P.len / 2;
  },
  box(P) { return [P.face > 0 ? P.hx : P.hx - P.len, P.y - 26, Math.max(1, P.len), 52]; },
};
// o corpo d'água do Dragão no fim do combo fluido: nasce no rival e bate junto com ele
PROJ.koiTailHit = {
  life: 9, hits: 1, w: 150, h: 170, noReflect: true, noClash: true,
  // 11 de base: com os 12% do Dragão (koiModHit) a batida sai com 12
  hit: { dmg: Math.round(KOI_TAIL_DMG / (1 + KOI_DRAGON_DMG)), noScale: true, stun: 22, bstun: 8, kb: [220, -220], akb: [260, -300], stop: 6, h: 'mid', fx: 'koiDragonLash', sfx: 'koiTail', big: 1 },
  init(M, P, F, O) { P.x = O.x; P.y = O.y - 90; P.face = sgn(O.x - F.x) || F.face; P.vx = P.face; },
  step(M, P) { const O = M.fighters[1 - P.owner]; P.x = O.x; P.y = O.y - 90; },
};
// salto do peixe no Dragão: o corpo d'água fica no arco por um tempo e acerta quem passa por ele
PROJ.koiArcBody = {
  life: 30, hits: 1, w: 150, h: 120, noReflect: true, noClash: true,
  hit: { dmg: 20, stun: 22, bstun: 10, kb: [260, -360], akb: [260, -420], stop: 6, h: 'high', fx: 'koiDragonLash', sfx: 'koiTail', big: 1 },
  init(M, P, F) { P.x = F.x + F.face * 40; P.y = F.y - 100; P.face = F.face; P.vx = F.face; },
  step(M, P) { P.y -= 30 * DT; },
};

// ---------- cinemática do supremo: Dragão da Cachoeira ----------
// as duas voltas do dragão: uma espiral em volta do rival (centro em vx, −560), do alto de lá até o alto, a cada 4 quadros
function koiXCoilKeys(vx, f) {
  const out = [], n = 19;
  for (let k = 0; k <= n; k++) {
    const u = k / n, th = Math.PI / 2 + f * 0.35 + u * Math.PI * 4, r = 330 - 80 * u;
    out.push([150 + k * 4, vx + f * Math.cos(th) * r, -560 - Math.sin(th) * r * 0.85 - (1 - u) * 260, 'l']);
  }
  return out;
}
const KOI_X_LEN = 330, KOI_X_FINAL = 238;
const KOI_X_CLIMB = [[60, 20], [84, 24], [108, 28]];
const KOI_X_COIL = [[172, 30], [196, 30]];
// total da ficha: 282 = o acerto de abertura (12, o golpe X) + os trancos (20, 24, 28) + as voltas (30, 30) + o final.
// A ficha dá 150 ao final sem contar a abertura; o final fica com 138 para o total ser 282.
const KOI_X_FINAL_DMG = 138;   // KOI_X_OPEN (12) fica no alto do arquivo: o golpe X usa antes daqui
// no Dragão, os 12% valem também dentro da cinemática (o motor aplica o dano dela sem passar pelo modHit): a diferença
// sai no step, no mesmo quadro de cada acerto, e a do final logo antes dele
const KOI_X_DMG_AT = new Map([...KOI_X_CLIMB, ...KOI_X_COIL, [KOI_X_FINAL, KOI_X_FINAL_DMG]]);
function koiXDragonExtra(M, A, D, f) {
  const base = KOI_X_DMG_AT.get(f);
  if (!A.koiXDrag || !base || D.hp <= 1) return;
  const extra = Math.round(base * KOI_DRAGON_DMG);
  D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra;
  emit(M, 'koiXDragonDmg', A, { target: D.slot, dmg: extra, f, px: D.x, py: D.y - 110 });
}

KOI_DEF.anims['cine.koiDragon'] = {
  k: [
    // o mergulho na base da cachoeira: salta e entra na água (o corpo some)
    [0, { p: 'koiRush', gh: 1, glow: 1 }], [10, { p: 'koiLeap', rot: -30, gh: 1 }, 'o'], [22, { p: 'koiDive', rot: 80, gh: 0.8 }, 'sine'], [30, { p: 'koiDive', rot: 90, vis: 0.15 }, 'i2'],
    // sobe por dentro da água, em silhueta: três trancos
    // (inteiro, sem transparência: a silhueta dele é o que se lê contra a água; a cachoeira acende atrás dele)
    [44, { p: 'koiXSwim', vis: 0.7, gh: 0.6 }, 'o'], [52, { p: 'koiXSwim', vis: 1, gh: 0.8 }, 'o'], [58, { p: 'koiXSwim', vis: 1, gh: 1, ln: -10 }, 'snap'], [70, { p: 'koiXSwim', vis: 1, ln: 8 }, 'sine'],
    [82, { p: 'koiXSwim', vis: 1, gh: 1, ln: -10 }, 'snap'], [94, { p: 'koiXSwim', vis: 1, ln: 8 }, 'sine'], [106, { p: 'koiXSwim', vis: 1, gh: 1, ln: -10 }, 'snap'],
    // atravessa o arco no topo; vira dragão (o corpo do homem some, o dragão é desenhado pelo efeito)
    [126, { p: 'koiLeap', rot: -20, vis: 1, gh: 1, glow: 1 }, 'o'], [140, { p: 'koiLeap', rot: 0, vis: 0.2 }, 'sine'], [150, { p: 'koiDive', rot: 40, vis: 0 }, 'sine'],
    [KOI_X_FINAL - 4, { p: 'koiDive', rot: 80, vis: 0 }, 'sine'],
    // sai do chão depois do mergulho, na forma Dourada
    [KOI_X_FINAL + 16, { p: 'koiXEmerge', rot: 0, vis: 1, sq: 0.86, gh: 0.6 }, 'o'], [KOI_X_FINAL + 28, { p: 'koiXEmerge', sq: 1, gh: 0 }, 'o'],
    [290, { p: 'koiGold' }, 'sine'], [306, { p: 'koiGold', hF: [40, 8], aux: 1 }, 'o'], [312, { p: 'koiGold', hF: [44, -16] }, 'snap'], [318, { p: 'koiGold', hF: [44, 10], aux: 1 }, 'snap'], [KOI_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.koiDragon = {
  len: KOI_X_LEN, aAnim: 'cine.koiDragon',
  vAnim: [[0, 'cineHit'], [20, 'airHit'], [58, 'cineSpin'], [140, 'cineHeld'], [KOI_X_FINAL - 6, 'airHit']],
  setup(M, A, D) {
    koiInit(M, A);
    A.koiXDrag = A.koiForm === 2 ? 1 : 0;
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 280, lim - 280);
    emit(M, 'koiXSetup', A, { target: D.slot, cx: vx, side: f });
    return {
      a: [
        [0, A.x, 0], [14, vx - f * 130, -130, 'o'], [28, vx - f * 60, 0, 'i2'], [44, vx - f * 60, 0],
        // os três trancos dentro da cachoeira
        [56, vx - f * 34, -200, 'i2'], [60, vx - f * 24, -330, 'o'], [80, vx - f * 24, -390, 'sine'], [84, vx - f * 14, -560, 'o'],
        [104, vx - f * 14, -610, 'sine'], [108, vx, -800, 'o'],
        // atravessa o arco de pedra e sobe para fora da tela
        [126, vx + f * 20, -1060, 'sine'], [146, vx + f * 120, -1300, 'sine'],
        // desce como dragão: duas voltas em espiral em volta do rival (chaves densas, sem paradas) e o mergulho
        ...koiXCoilKeys(vx, f),
        [231, vx - f * 30, -760, 'sine'], [KOI_X_FINAL, vx, -80, 'i2'],
        [KOI_X_FINAL + 14, vx - f * 170, 0, 'o'], [KOI_X_LEN, vx - f * 170, 0],
      ],
      v: [[0, D.x, D.y], [20, vx, -40, 'o'], [44, vx + f * 20, -60, 'sine'], [KOI_X_CLIMB[0][0], vx + f * 74, -420, 'o'], [KOI_X_CLIMB[1][0], vx + f * 74, -640, 'o'],
        [KOI_X_CLIMB[2][0], vx + f * 80, -880, 'o'], [140, vx + f * 20, -720, 'sine'], [150, vx, -560, 'sine'], [220, vx, -600, 'sine'], [KOI_X_FINAL - 1, vx, -150, 'i2']],
    };
  },
  events: [
    [4, 'koiXFall'], [24, 'koiXPlunge'],
    ...KOI_X_CLIMB.map(([f]) => [f - 4, 'koiXClimb']),
    ...KOI_X_CLIMB.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'koiSplash', sfx: 'koiXClimb', big: 1 }]),
    [124, 'koiXArch'], [140, 'koiXWhite'], [150, 'koiXDragon'],
    ...KOI_X_COIL.map(([f]) => [f - 4, 'koiXCoil']),
    ...KOI_X_COIL.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'koiDragonLash', sfx: 'koiXCoil', big: 1 }]),
    [KOI_X_FINAL - 10, 'koiXDive'], [KOI_X_FINAL + 4, 'koiXSplash'], [300, 'koiXSettle'],
  ],
  // termina na Carpa Dourada, com 60 de Subida
  step(M, A, D, f) {
    koiXDragonExtra(M, A, D, f);
    if (f === KOI_X_LEN - 2) { koiSetRise(M, A, 60, 'super'); A.koiHp = A.hp; A.koiXDrag = 0; }
  },
  final: { f: KOI_X_FINAL, hit: { dmg: KOI_X_FINAL_DMG, stun: 44, kb: [0, 900], akb: [0, 1150], gb: true, stop: 20, h: 'high', fx: 'koiXHit', sfx: 'koiXDive', big: 2 } },
  cam: [[0, 'mid', 1.05], [18, 'victim', 1.0], [40, 'victim', 0.86], [60, 'victim', 0.9], [108, 'victim', 0.82], [128, 'victim', 0.7], [150, 'victim', 0.62],
    [200, 'victim', 0.78], [KOI_X_FINAL, 'victim', 1.25], [254, 'mid', 0.8], [KOI_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// a Subida é o centro: avança sempre que pode (andar para a frente perto rende), nunca recua por vontade própria, firma
// as nadadeiras contra golpe que vem de perto, pega quem pula com a Subir a Cachoeira e, no Dragão, cola no rival com a
// Contra a Correnteza. De longe, esguicho, só dentro do alcance da forma (380; no ouro, 560).
function koiAiHook(AI, M, F, O, dist) {
  if (F.koiRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 260 && R() < 0.05) return IN.SUPER;
  // anti-aéreo
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.14) return aiPress(AI, F, 'SU');
  // golpe vindo de perto: firma as nadadeiras e aguenta
  const omv = O.st === 'attack' ? moveOf(O) : null;
  if (omv && !omv.air && O.mf < omv.s && dist < 190 && !(F.cd.SB > 0) && R() < 0.16) return aiPress(AI, F, 'SB');
  // no Dragão, gruda com a investida
  if (F.koiForm === 2 && dist > 170 && dist < 440 && R() < 0.06) return aiPress(AI, F, 'SF');
  const reach = KOI_SQUIRT_REACH[F.koiForm >= 1 ? 1 : 0];
  if (dist > reach - 120 && dist < reach && R() < 0.03) return aiPress(AI, F, 'SN');
  if (dist > 120 && dist < 220 && R() < 0.02) return aiPress(AI, F, 'SD');
  // nunca recua: anda para a frente um trecho (a Subida cresce perto do rival)
  if (dist > 130 && dist < KOI_ADV_DIST && O.st !== 'attack' && R() < 0.05) {
    AI.plan = [{ bits: fwdBit(F), n: 10 + Math.floor(R() * 16) }];
    return fwdBit(F);
  }
  return undefined;
}

// plano 'rush' (a §4.2 dizia 'poke'): a ficha dá a ele "pressão de perto que cresce" e o kit inteiro pede avanço; com
// 'poke' a seleção mostrava "CUTUCA DE LONGE", o contrário do que ele é. Registrado no relatório.
AI_PLUS.koi = {
  plan: 'rush', range: 140, keep: 190,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'], far: ['SN', 'SF'], mid: ['SF', 'HF', 'SN', 'SD'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: koiAiHook,
};
