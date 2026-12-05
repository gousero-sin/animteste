// Punhos de Lava — especiais, ↓ e ← pesado, os especiais no ar, o supremo e a IA.
//   especial      Abraço de Magma     agarra pelo tronco, ergue e aperta: com crosta (CINE.brsHug) ela racha no corpo
//                                     dele e ele é arremessado; em brasa (CINE.brsHugHot) queima e ele fica de pé, colado
//   → especial    Bota-Fora           corre de escudo e empurra o rival de pé até onde der (CINE.brsShove)
//   ↓ especial    Assentar            cruza os braços: +1 camada nos dois a cada 16 quadros, segurando (18 a 48)
//   ↑ especial    Chaminé             sobe com o punho de trás; a crosta estoura para cima (dois acertos)
//   ← especial    Passar a Crosta     um punho no outro: as placas da frente passam para trás (segurando, o contrário)
//   ↓ pesado      Malho Duplo         os dois punhos no chão: jorro numa poça dele, ou abre uma
//   ← pesado      Revés de Pedra      gira e bate de costas de mão (pega quem está atrás)
//   no ar         Bomba de Placa      arranca uma placa do braço da frente e joga para baixo (vira poça)
//   no ar ↓       Queda de Bigorna    cai em mergulho com os dois punhos; o pouso faz jorrar
//   supremo       Caldeira            CINE.brsCaldeira
'use strict';

const BRS_SB_PASSA = 7;                 // quadro em que as placas passam de um braço para o outro
const BRS_X_LEN = 250, BRS_X_FIM = 214, BRS_X_CAMADA = 4;
const BRS_X_SOCOS = [[38, 16], [50, 16], [62, 18], [74, 18], [86, 22]];
const BRS_X_CHAO = 104, BRS_X_CHAO_DMG = 40, BRS_X_FIM_DMG = 120;
const BRS_HUG_FIM = 66, BRS_HUG_N = 6, BRS_HOT_QUEIMA = [44, 52, 60], BRS_HOT_QUEIMA_DMG = 8, BRS_HOT_LEN = 84;
const BRS_SHOVE_FIM = 50, BRS_SHOVE_PASSOS = [16, 32];
// golpes de cena dos agarrões, dados no step (o evento 'dmg' do motor zera a barra dele): [quadro, dano, fx, som, big]
const BRS_HUG_GOLPES = [[40, 40, 'brsHugHit', 'brsCrunch', 1]];
const BRS_HOT_GOLPES = [[32, 40, 'brsHugHit', 'brsCrunch', 1]];
const BRS_HOT_SOCO = { f: 70, dmg: 46, stun: 30, kb: [520, -300], akb: [520, -300], stop: 14, h: 'mid', fx: 'brsSocoGrande', sfx: 'brsKnuckle', big: 1, noScale: true };
const BRS_SHOVE_GOLPES = BRS_SHOVE_PASSOS.map(f => [f, 14, 'brsSoco', 'brsTranco', 0]);

Object.assign(BRS_DEF.poses, brsPoses({
  // abraço: alcança com os dois braços, fecha no tronco, ergue inclinando para trás e arremessa
  brsHugW: { hip: [12, -64], ln: 30, hd: 8, hF: [58, -4], hB: [54, 8], fF: [58, 0], fB: [-50, 0], glow: 0.4 },
  brsHug: { hip: [6, -70], ln: 6, hd: -10, hF: [50, -6], hB: [44, 2], fF: [50, 0], fB: [-52, 0], glow: 0.6 },
  brsErgue: { hip: [-4, -74], ln: -16, hd: -18, hF: [40, -30], hB: [34, -24], fF: [44, 0], fB: [-54, 0], glow: 1 },
  brsArremesso: { hip: [16, -60], ln: 44, hd: 10, hF: [56, 20], hB: [40, 30], fF: [64, 0], fB: [-44, 0], glow: 0.6 },
  // bota-fora: corre com o antebraço da frente de escudo; e as duas palmas no peito
  brsEscudo: { hip: [16, -64], ln: 40, hd: 18, hF: [34, -4], hB: [-10, 40], fF: [56, -4], fB: [-44, -10], glow: 0.4 },
  brsPalmas: { hip: [14, -66], ln: 22, hd: 6, hF: [60, -14], hB: [56, -6], fF: [56, 0], fB: [-48, 0], glow: 0.5 },
  // assentar: braços cruzados no peito, firme
  brsSettle: { hip: [-4, -66], ln: 4, hd: 18, hF: [18, 26], hB: [26, 22], fF: [50, 0], fB: [-56, 0] },
  // chaminé: afunda e sobe com o punho de trás, o corpo todo esticado
  brsChamineW: { hip: [-8, -50], ln: 30, hd: 10, hF: [30, 30], hB: [10, 50], fF: [46, 0], fB: [-52, 0], glow: 0.7 },
  brsChamine: { hip: [6, -88], ln: -12, hd: -20, hF: [20, 16], hB: [30, -56], fF: [24, -26], fB: [-14, -10], glow: 1 },
  // passar a crosta: um punho bate no outro na frente da barriga; e o empurrão curto
  brsClap: { hip: [0, -66], ln: 14, hd: 12, hF: [40, 10], hB: [44, 12], fF: [50, 0], fB: [-56, 0], glow: 0.6 },
  brsClapEmp: { hip: [10, -66], ln: 22, hd: 8, hF: [58, 0], hB: [54, 8], fF: [58, 0], fB: [-48, 0], glow: 0.3 },
  // malho duplo: os dois punhos acima da cabeça e no chão
  brsHammerW: { hip: [-6, -80], ln: -14, hd: -10, hF: [20, -56], hB: [10, -58], fF: [46, 0], fB: [-54, 0], glow: 0.8 },
  brsHammer: { hip: [10, -44], ln: 62, hd: 18, hF: [16, 58], hB: [6, 60], fF: [60, 0], fB: [-46, 0], glow: 1 },
  // revés: gira e o costas de mão de trás varre de um lado ao outro
  brsRevesW: { hip: [-6, -70], ln: 4, hd: 6, hF: [36, 20], hB: [-48, -6], fF: [48, 0], fB: [-56, 0], glow: 0.5 },
  brsReves: { hip: [6, -68], ln: 16, hd: 4, hF: [-20, 34], hB: [60, -10], fF: [52, 0], fB: [-50, 0], glow: 0.9 },
  // no ar: a placa arrancada e jogada para baixo; e a bigorna caindo com os dois punhos na frente
  brsArPlacaW: { hip: [0, -88], ln: -10, hd: -4, hF: [26, -20], hB: [24, 10], fF: [22, -34], fB: [-14, -16], glow: 0.4 },
  brsArPlaca: { hip: [0, -88], ln: 30, hd: 18, hF: [50, 34], hB: [10, 30], fF: [20, -40], fB: [-18, -20], glow: 0.7 },
  brsArQueda: { hip: [0, -88], ln: 50, hd: 20, hF: [50, 36], hB: [40, 42], fF: [-16, -30], fB: [-34, -36], glow: 1 },
  // supremo: a mão aberta no peito; os socos alternados; o mergulho dos braços; o gancho com o punho novo
  brsXMao: { hip: [14, -66], ln: 24, hd: 6, hF: [60, -12], hB: [20, 30], fF: [58, 0], fB: [-48, 0], glow: 0.6 },
  brsXSocoF: { hip: [14, -64], ln: 26, hd: 6, hF: [58, -4], hB: [16, 30], fF: [60, 0], fB: [-46, 0], glow: 1 },
  brsXSocoT: { hip: [14, -64], ln: 30, hd: 6, hF: [20, 24], hB: [58, 0], fF: [60, 0], fB: [-46, 0], glow: 1 },
  brsDip: { hip: [0, -40], ln: 62, hd: 22, hF: [20, 60], hB: [6, 62], fF: [44, 0], fB: [-44, 0], glow: 1 },
  brsXGancho: { hip: [10, -84], ln: -12, hd: -22, hF: [34, -52], hB: [10, 26], fF: [48, 0], fB: [-30, 0], glow: 1, aux: 1 },
}));

// Passar a Crosta: as placas de um braço vão para o outro (teto 3; o que passar se perde em lascas). O braço que cede
// fica em brasa e espera 40. Segurando o especial no quadro do toque, de trás para a frente
function brsPassa(M, F) {
  if (!brsLive(M)) return;
  const rev = held(F, IN.SPECIAL), de = rev ? 1 : 0, para = 1 - de, n = F.brsCr[de];
  if (n < 1) { emit(M, 'brsPass', F, { de, para, n: 0, lost: 0 }); return; }
  const lost = Math.max(0, F.brsCr[para] + n - BRS_TETO);
  brsSetCr(M, F, para, F.brsCr[para] + n, 'passa');
  brsSetCr(M, F, de, 0, 'cede');
  F.brsWait[de] = BRS_WAIT_VAZIO; F.brsGrow[de] = 0;
  emit(M, 'brsPass', F, { de, para, n, lost });
}
// a Bomba de Placa: arranca uma camada da frente (ou cospe brasa, sem camada) e para um instante no ar
function brsArrancaPlaca(M, F, O, f) {
  if (f >= 6 && f <= 14) F.vy = Math.min(F.vy, 60);
  if (f !== 10) return;
  const weak = F.brsWeak || F.brsCr[0] < 1;
  if (!weak && brsLive(M)) brsSetCr(M, F, 0, F.brsCr[0] - 1, 'placa');
  spawnProjectile(M, F, O, 'brsBlob', { weak });
  emit(M, 'brsPlacaSolta', F, { weak: weak ? 1 : 0 });
}

Object.assign(MOVES.lava, {
  // ---------- especiais ----------
  SN: {
    name: 'Abraço de Magma', s: 9, a: 3, r: 30, special: true,
    desc: 'Agarra pelo tronco, ergue e aperta. Com crosta, ela racha no corpo do rival.',
    anim: [[0, 'ready'], [5, { p: 'brsHugW', hF: [40, 6], hB: [36, 14] }, 'o'], [9, { p: 'brsHugW', gh: 0.4 }, 'snap'], [12, 'brsHugW'], [26, { p: 'brsHugW', hip: [6, -66], ln: 18, gh: 0 }], [42, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 0]],
    hits: [{ f: 9, n: 3, seg: [BRS_PUNHO_F, BRS_PUNHO_T], pad: 26, grab: true, unblock: true, dmg: 20, stun: 40, kb: [0, 0], stop: 5, h: 'mid', fx: 'brsAgarra', sfx: 'brsGrab', cine: 'brsHug', brsArm: 2 }],
  },
  SF: {
    name: 'Bota-Fora', s: 12, a: 8, r: 26, special: true,
    desc: 'Corre com o antebraço de escudo e empurra o rival de pé até onde der.',
    anim: [[0, 'ready'], [3, { p: 'brsEscudo', hip: [6, -62] }, 'o'], [12, { p: 'brsEscudo', gh: 0.4 }], [14, { p: 'brsPalmas', gh: 0.4 }, 'snap'], [20, 'brsPalmas'], [30, { p: 'brsPalmas', hip: [8, -66], ln: 14, gh: 0 }, 'o'], [46, 'ready', 'sine']],
    vel: [[0, 0], [1, 760], [19, 760], [21, 0]],
    brsArmor: [3, 12],
    hits: [{ f: 12, n: 8, seg: [BRS_PUNHO_F, BRS_PUNHO_T], pad: 28, grab: true, unblock: true, dmg: 14, stun: 40, kb: [0, 0], stop: 5, h: 'mid', fx: 'brsAgarra', sfx: 'brsGrab', cine: 'brsShove' }],
    ev: [[1, 'brsArrancaFx']],
    cancel: ['X'], cw: [12, 26],
  },
  // segurando: o golpe para no quadro 18 por até 30 quadros (a carga do motor); a cada 16 assentados, +1 camada nos dois
  SD: {
    name: 'Assentar', s: 18, a: 1, r: 12, special: true,
    desc: 'Cruza os braços e para. O cascalho sobe e os dois braços encrostam.',
    anim: [[0, 'ready'], [6, { p: 'brsSettle', hd: 10 }, 'o'], [18, { p: 'brsSettle', hd: 22, hip: [-4, -64] }, 'sine'], [19, { p: 'brsSettle', hd: 22, hip: [-4, -64] }], [31, 'ready', 'sine']],
    charge: { at: 18, min: 999, max: 30, btn: IN.SPECIAL },
    brsSettle: 16, brsArmor: [3, 31],
    hits: [],
    ev: [[2, 'brsAssentaFx']],
  },
  // a Quebra é do primeiro acerto; a poça nasce no chão embaixo do rival
  SU: {
    name: 'Chaminé', s: 6, a: 14, r: 20, special: true, multi: true, landEnds: true, landLag: 16,
    desc: 'Sobe com o punho de trás; a crosta estoura para cima.',
    anim: [[0, 'brsChamineW'], [6, { p: 'brsChamine', gh: 0.6 }, 'snap'], [12, { p: 'brsChamine', hB: [26, -60] }, 'o'], [20, { p: 'brsChamine', rot: -8, gh: 0.3 }], [40, { p: 'brsFall', gh: 0 }, 'sine']],
    impulse: [[6, -1000, 70]],
    inv: [1, 5],
    hits: [
      { f: 6, n: 6, seg: BRS_PUNHO_T, pad: 28, dmg: 30, stun: 22, bstun: 12, kb: [80, -940], akb: [80, -940], stop: 6, h: 'mid', fx: 'brsGanchoHit', sfx: 'brsKnuckle', brsArm: 1 },
      { f: 13, n: 6, seg: BRS_PUNHO_T, pad: 30, dmg: 40, stun: 26, bstun: 14, kb: [200, -820], akb: [200, -820], stop: 8, h: 'high', fx: 'brsSocoGrande', sfx: 'brsKnuckle', big: 1 },
    ],
    ev: [[6, 'brsSobeFx']],
  },
  SB: {
    name: 'Passar a Crosta', s: 7, a: 4, r: 18, special: true, cd: 90,
    desc: 'Bate um punho no outro: as placas da frente passam para o de trás. Se o botão ainda estiver apertado na batida (um toque demorado já conta), o contrário.',
    anim: [[0, 'ready'], [4, { p: 'brsClap', hF: [46, 4], hB: [52, 8] }, 'o'], [7, { p: 'brsClap', gh: 0.3 }, 'snap'], [9, { p: 'brsClapEmp', gh: 0.3 }, 'o'], [11, 'brsClapEmp'], [18, { p: 'brsClap', gh: 0 }, 'o'], [29, 'ready', 'sine']],
    script(M, F, O, f) { if (f === BRS_SB_PASSA) brsPassa(M, F); },
    hits: [{ f: 7, n: 4, seg: BRS_PUNHO_T, pad: 24, dmg: 14, stun: 16, bstun: 10, kb: [300, 0], stop: 4, h: 'mid', fx: 'brsSoco', sfx: 'brsClap', brsArm: 1, brsNoBreak: true }],
    cancel: ['X'], cw: [7, 18],
  },
  // ---------- ↓ e ← pesado ----------
  HD: {
    name: 'Malho Duplo', s: 16, a: 3, r: 26,
    desc: 'Os dois punhos descem juntos no chão e abrem uma poça à frente.',
    anim: [[0, 'ready'], [8, 'brsHammerW', 'o'], [14, { p: 'brsHammerW', hip: [-8, -82], ln: -18 }], [16, { p: 'brsHammer', gh: 0.6 }, 'snap'], [19, 'brsHammer'], [30, { p: 'brsHammer', hip: [4, -50], ln: 48, gh: 0, glow: 0.4 }, 'o'], [45, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [16, 160], [18, 0]],
    brsArmor: [3, 16], brsQuake: [16, 40, 190], brsOpen: [110, 90, 150],
    hits: [{ f: 16, n: 3, box: [30, -90, 140, 90], dmg: 70, stun: 24, bstun: 14, kb: [200, 0], stop: 9, h: 'low', fx: 'brsMalhoHit', sfx: 'brsStomp', big: 1, brsArm: 2 }],
    ev: [[8, 'brsArmaFx'], [16, 'brsMalhoFx']],
    cancel: ['X'], cw: [16, 30],
  },
  HB: {
    name: 'Revés de Pedra', s: 14, a: 5, r: 22,
    anim: [[0, 'ready'], [8, { p: 'brsRevesW', turn: 0.4 }, 'o'], [14, { p: 'brsReves', turn: 1, gh: 0.6 }, 'snap'], [19, { p: 'brsReves', turn: 1.1, gh: 0.3 }], [27, { p: 'brsRevesW', turn: 2, gh: 0 }, 'o'], [41, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [8, 80], [14, 0]],
    hits: [{ f: 14, n: 5, box: [-100, -150, 220, 140], dmg: 62, stun: 24, bstun: 15, kb: [380, 0], stop: 7, h: 'mid', fx: 'brsSocoGrande', sfx: 'brsKnuckle', big: 1, brsArm: 1 }],
    ev: [[14, 'brsVarridaFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Bomba de Placa', s: 10, a: 2, r: 14, air: true, special: true, landLag: 10,
    desc: 'Arranca uma placa do braço da frente e joga para baixo. Deixa poça.',
    anim: [[0, 'brsFall'], [6, { p: 'brsArPlacaW', gh: 0.2 }, 'o'], [10, { p: 'brsArPlaca', gh: 0.4 }, 'snap'], [14, 'brsArPlaca'], [26, { p: 'brsFall', gh: 0 }, 'sine']],
    script: brsArrancaPlaca,
    hits: [],
  },
  JSD: {
    name: 'Queda de Bigorna', s: 9, a: 20, r: 12, air: true, special: true, landEnds: true, landLag: 18,
    desc: 'Cai em mergulho com os dois punhos na frente do corpo; o pouso faz jorrar a poça.',
    anim: [[0, 'brsFall'], [5, { p: 'brsArBigornaW', hB: [20, -50] }, 'o'], [9, { p: 'brsArQueda', gh: 0.5 }, 'snap'], [29, { p: 'brsArQueda', gh: 0.4 }], [41, { p: 'brsFall', gh: 0 }, 'sine']],
    impulse: [[9, 1410, 513]],
    brsArmor: [3, 41],
    hits: [{ f: 9, n: 20, seg: [BRS_ANTE_F, BRS_ANTE_T], pad: 28, dmg: 52, stun: 22, bstun: 14, kb: [200, -240], akb: [160, 860], gb: true, stop: 8, h: 'high', fx: 'brsSocoGrande', sfx: 'brsKnuckle', big: 1, brsArm: 2 }],
    onLand(M, F, O) { const j = brsLandQuake(M, F, O, -60, 170); emit(M, 'mvfx', F, { name: 'brsPousoFx', o: { jorro: j ? 1 : 0, w: 1.3 }, mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'Caldeira', super: true, special: true, freeze: 22,
    desc: 'Abre o chão, mergulha os braços e tira de lá um punho novo.',
    s: 22, a: 6, r: 26,
    anim: [[0, 'ready'], [8, { p: 'brsSettle', glow: 1 }, 'o'], [18, { p: 'brsXMao', hip: [0, -66], ln: 10, hF: [30, 10] }, 'o'], [22, { p: 'brsXMao', gh: 0.5 }, 'snap'], [28, 'brsXMao'], [38, { p: 'brsXMao', gh: 0 }, 'o'], [54, 'ready', 'sine']],
    // fecha a distância no flash (o passo de sumô) e para com a mão no peito dele
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 24) brsChase(F, O, 88, 1100);
      else F.vx *= 0.8;
    },
    hits: [{ f: 22, n: 6, seg: BRS_PUNHO_F, pad: 30, unblock: true, dmg: 20, stun: 40, bstun: 26, kb: [60, 0], stop: 10, h: 'mid', fx: 'brsAgarra', sfx: 'brsXGrip', chip: 20, big: 2, cine: 'brsCaldeira' }],
    ev: [[2, 'brsXChama']],
  },
});

// ---------- dano de cena sem tocar na barra ----------
// O mesmo que o 'dmg' do cineStep (vida no mínimo 1, conta o acerto, efeito e som pelo cineHit), menos o A.meter = 0
function brsCenaGolpes(M, A, D, f, lista) {
  for (const [q, dmg, fx, sfx, big] of lista) {
    if (q !== f) continue;
    D.hp = Math.max(1, D.hp - dmg);
    D.comboHits++; D.comboDmg += dmg;
    emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg, fx, sfx, big, combo: D.comboHits, dir: M.cine.face, ls: 0 });
  }
}
// o soco final do Abraço em brasa: se mata, vira golpe de verdade (doHit) e a cena acaba ali, com ele voando em KO
function brsHotSoco(M, A, D) {
  const h = BRS_HOT_SOCO;
  if (D.hp > h.dmg || M.training) { brsCenaGolpes(M, A, D, h.f, [[h.f, h.dmg, h.fx, h.sfx, h.big]]); return; }
  const lado = sgn(D.x - A.x) || A.face;
  doHit(M, A, D, Object.assign({}, HIT_DEFAULTS, { idx: 0, g: 0 }, h), [D.x, D.y - 110], lado);
  emit(M, 'cineFinal', A, { target: D.slot, ko: D.hp <= 0, px: D.x, py: D.y - 110 });
  M.cine.len = h.f;
}

// ---------- Abraço de Magma: com crosta ----------
BRS_DEF.anims['cine.brsHug'] = {
  k: [[0, 'brsHug'], [10, { p: 'brsHug', hip: [4, -72] }, 'o'], [20, 'brsErgue', 'o'], [30, { p: 'brsErgue', hd: -24, glow: 1 }, 'sine'], [40, { p: 'brsErgue', ln: -20, hF: [38, -34] }, 'snap'],
    [56, { p: 'brsErgue', ln: -18 }, 'sine'], [62, { p: 'brsErgue', hip: [-10, -76], ln: -24 }, 'o'], [BRS_HUG_FIM, { p: 'brsArremesso', gh: 0.6 }, 'snap'], [76, { p: 'brsArremesso', gh: 0 }], [96, 'ready', 'sine']],
  blend: 2,
};
CINE.brsHug = {
  len: 96, aAnim: 'cine.brsHug',
  vAnim: [[0, 'cineHit'], [8, 'brsPreso'], [BRS_HUG_FIM, 'airHit']],
  setup(M, A, D) {
    brsInit(M, A); brsKeepPools(M, A);
    const f = A.face;
    emit(M, 'brsHugSetup', A, { target: D.slot, n: A.brsHugN, hot: 0 });
    return {
      a: [[0, A.x, 0], [60, A.x, 0], [BRS_HUG_FIM, A.x + f * 16, 0, 'o'], [96, A.x + f * 16, 0]],
      v: [[0, D.x, D.y], [10, A.x + f * 56, -26, 'o'], [20, A.x + f * 46, -76, 'o'], [56, A.x + f * 44, -80], [BRS_HUG_FIM - 1, A.x + f * 70, -64, 'i2']],
    };
  },
  events: [[12, 'brsHugAperta'], [30, 'brsHugRacha'], [48, 'brsHugRacha'], [62, 'brsHugGira']],
  // o aperto (40) e +6 por camada que rachou, no quadro do arremesso
  step(M, A, D, f) {
    if (f === 1) brsRestorePools(M, A);
    brsCenaGolpes(M, A, D, f, BRS_HUG_GOLPES);
    if (f !== BRS_HUG_FIM) return;
    const extra = BRS_HUG_N * (A.brsHugN || 0);
    if (extra > 0 && D.hp > 1) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; emit(M, 'brsHugExtra', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 }); }
  },
  final: { f: BRS_HUG_FIM, hit: { dmg: 70, stun: 40, kb: [980, -520], akb: [980, -520], wb: true, stop: 12, h: 'mid', fx: 'brsArremessoHit', sfx: 'brsThrow', big: 2 } },
  cam: [[0, 'mid', 1.2], [20, 'mid', 1.35], [60, 'mid', 1.3], [BRS_HUG_FIM, 'victim', 1.1], [96, 'mid', 1.0]],
};

// ---------- Abraço de Magma: em brasa ----------
// sem golpe final (o quadro dele fica depois do fim): o último quadro põe o rival atordoado de pé a 90, colado
BRS_DEF.anims['cine.brsHugHot'] = {
  k: [[0, 'brsHug'], [10, { p: 'brsHug', hip: [4, -72] }, 'o'], [20, { p: 'brsErgue', ln: -6, hd: -10 }, 'o'], [32, { p: 'brsErgue', ln: -12, glow: 1 }, 'snap'], [44, { p: 'brsHug', glow: 1 }, 'o'],
    [52, { p: 'brsHug', hip: [2, -70], glow: 1 }, 'sine'], [60, { p: 'brsHug', glow: 1 }, 'sine'], [70, { p: 'brsPalmas', gh: 0.4 }, 'snap'], [BRS_HOT_LEN, 'ready', 'sine']],
  blend: 2,
};
CINE.brsHugHot = {
  len: BRS_HOT_LEN, aAnim: 'cine.brsHugHot',
  vAnim: [[0, 'cineHit'], [8, 'brsPreso'], [70, 'hitMid']],
  setup(M, A, D) {
    brsInit(M, A); brsKeepPools(M, A);
    const f = A.face;
    emit(M, 'brsHugSetup', A, { target: D.slot, n: 0, hot: 1 });
    return {
      a: [[0, A.x, 0], [BRS_HOT_LEN, A.x, 0]],
      v: [[0, D.x, D.y], [10, A.x + f * 56, -20, 'o'], [20, A.x + f * 48, -50, 'o'], [64, A.x + f * 48, -54], [72, A.x + f * 90, 0, 'i2'], [BRS_HOT_LEN, A.x + f * 90, 0]],
    };
  },
  events: [[12, 'brsHugAperta']],
  step(M, A, D, f) {
    if (f === 1) brsRestorePools(M, A);
    brsCenaGolpes(M, A, D, f, BRS_HOT_GOLPES);
    if (f === BRS_HOT_SOCO.f) brsHotSoco(M, A, D);
    // três queimaduras de 8 coladas ao peito dele
    if (BRS_HOT_QUEIMA.includes(f) && D.hp > 1) {
      D.hp = Math.max(1, D.hp - BRS_HOT_QUEIMA_DMG); D.comboDmg += BRS_HOT_QUEIMA_DMG; D.comboHits++;
      emit(M, 'brsHugBurn', A, { target: D.slot, dmg: BRS_HOT_QUEIMA_DMG, px: D.x, py: D.y - 110 });
    }
    if (f !== BRS_HOT_LEN) return;
    // a direção sai das posições (vale com e sem o motor corrigido)
    const lado = sgn(D.x - A.x) || A.face;
    D.x = clamp(A.x + lado * 90, -brsLim(), brsLim()); D.y = 0; D.vx = 0; D.vy = 0; D.face = -lado;
    setState(D, 'hitstun'); D.stunT = 16; playAnim(D, 'hitMid');
  },
  final: { f: BRS_HOT_LEN + 60, hit: { dmg: 1, stun: 1, kb: [0, 0], stop: 0, h: 'mid', fx: 'brsSoco', sfx: 'brsKnuckle' } },
  cam: [[0, 'mid', 1.25], [30, 'mid', 1.4], [70, 'mid', 1.2], [BRS_HOT_LEN, 'mid', 1.0]],
};

// ---------- Bota-Fora ----------
BRS_DEF.anims['cine.brsShove'] = {
  k: [[0, 'brsPalmas'], [8, { p: 'brsPalmas', hip: [4, -66], hF: [40, -10], hB: [36, -4] }, 'o'], [BRS_SHOVE_PASSOS[0], { p: 'brsPalmas', gh: 0.4 }, 'snap'], [24, { p: 'brsPalmas', hip: [6, -66], hF: [40, -10], hB: [36, -4], gh: 0 }, 'o'],
    [BRS_SHOVE_PASSOS[1], { p: 'brsPalmas', gh: 0.4 }, 'snap'], [42, { p: 'brsPalmas', hip: [-6, -64], hF: [30, -10], hB: [26, -4], ln: 10, gh: 0 }, 'o'], [BRS_SHOVE_FIM, { p: 'brsPalmas', hip: [20, -62], ln: 32, gh: 0.7, glow: 1 }, 'snap'],
    [62, { p: 'brsPalmas', hip: [16, -64], ln: 26, gh: 0 }], [84, 'ready', 'sine']],
  blend: 2,
};
CINE.brsShove = {
  len: 84, aAnim: 'cine.brsShove',
  vAnim: [[0, 'cineHit'], [4, 'brsEmpurrado'], [BRS_SHOVE_FIM, 'airHit']],
  setup(M, A, D) {
    brsInit(M, A); brsKeepPools(M, A);
    const f = A.face, lim = brsLim() - 30;
    // anda para trás de pé o que couber até a parede (220 no máximo)
    const passo = Math.max(60, Math.min(220, lim - D.x * f)), x0 = D.x;
    emit(M, 'brsShoveSetup', A, { target: D.slot, d: passo });
    return {
      a: [[0, A.x, 0], [BRS_SHOVE_PASSOS[0], A.x + f * passo * 0.3, 0, 'o'], [BRS_SHOVE_PASSOS[1], A.x + f * passo * 0.62, 0, 'o'], [BRS_SHOVE_FIM, A.x + f * passo * 0.94, 0, 'o'], [84, A.x + f * passo, 0]],
      v: [[0, x0, 0], [BRS_SHOVE_PASSOS[0], x0 + f * passo * 0.33, 0, 'o'], [BRS_SHOVE_PASSOS[1], x0 + f * passo * 0.66, 0, 'o'], [BRS_SHOVE_FIM - 1, x0 + f * passo, 0, 'o']],
    };
  },
  events: [[BRS_SHOVE_PASSOS[0], 'brsShovePasso'], [BRS_SHOVE_PASSOS[1], 'brsShovePasso'], [44, 'brsShoveArma']],
  step(M, A, D, f) { if (f === 1) brsRestorePools(M, A); brsCenaGolpes(M, A, D, f, BRS_SHOVE_GOLPES); },
  final: { f: BRS_SHOVE_FIM, hit: { dmg: 62, stun: 40, kb: [920, -200], akb: [920, -220], wb: true, stop: 12, h: 'mid', fx: 'brsEmpurraoHit', sfx: 'brsTranco', big: 2 } },
  cam: [[0, 'mid', 1.15], [BRS_SHOVE_FIM, 'victim', 1.15], [84, 'mid', 1.0]],
};

// ---------- supremo: Caldeira ----------
// A mão fecha no peito dele e a crosta sobe pelos dois braços até os ombros; cinco socos alternados arrancam as placas;
// ele larga o rival e desce os dois punhos no chão: o piso racha em anel e vira caldeira (o rival cai de joelhos na
// borda); mergulha os braços na lava até o cotovelo e tira um punho novo, enorme; o gancho com o punho novo estoura a
// crosta inteira no queixo dele. Depois: crosta [2, 2], esperas zeradas e uma poça de 200 por 180 quadros no lugar
BRS_DEF.anims['cine.brsCaldeira'] = {
  k: [
    [0, 'brsXMao'], [20, { p: 'brsXMao', hip: [10, -68], glow: 1 }, 'sine'], [30, { p: 'brsXMao', glow: 1 }],
    ...BRS_X_SOCOS.map(([f], i) => [f, { p: i % 2 ? 'brsXSocoT' : 'brsXSocoF', gh: 0.4 }, 'snap']),
    ...BRS_X_SOCOS.map(([f], i) => [f + 6, { p: i % 2 ? 'brsXSocoF' : 'brsXSocoT', hip: [8, -66], gh: 0, glow: 0.8 }, 'o']),
    [96, { p: 'brsHammerW', glow: 1 }, 'o'], [BRS_X_CHAO, { p: 'brsHammer', gh: 0.6 }, 'snap'], [120, { p: 'brsHammer', gh: 0 }], [140, { p: 'brsDip', glow: 1 }, 'o'],
    [170, { p: 'brsDip', hip: [0, -38], ln: 64 }, 'sine'], [182, { p: 'brsDip', hip: [-4, -52], ln: 40, hF: [30, 20], aux: 1 }, 'o'], [200, { p: 'brsGanchoW', aux: 1, glow: 1 }, 'o'],
    [BRS_X_FIM, { p: 'brsXGancho', gh: 0.7 }, 'snap'], [226, { p: 'brsXGancho', gh: 0.2 }], [236, { p: 'brsXGancho', aux: 0, glow: 0.4 }, 'o'], [BRS_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};
CINE.brsCaldeira = {
  len: BRS_X_LEN, aAnim: 'cine.brsCaldeira',
  vAnim: [[0, 'cineHit'], [10, 'cineHitLoop'], [90, 'cineFall'], [100, 'brsJoelhos'], [BRS_X_FIM, 'launch']],
  setup(M, A, D) {
    brsInit(M, A); brsKeepPools(M, A);
    const f = A.face, lim = brsLim() - 40;
    // a caldeira abre à frente dele, entre os dois: o rival vai de joelhos para a borda de lá
    const ax = f > 0 ? clamp(A.x, -lim, lim - 230) : clamp(A.x, -lim + 230, lim);
    A.brsXcx = ax + f * 95;
    emit(M, 'brsXSetup', A, { target: D.slot, cx: A.brsXcx, side: f, n: A.brsXN || 0 });
    return {
      a: [[0, A.x, 0], [30, ax, 0, 'o'], [96, ax, 0], [BRS_X_CHAO, ax - f * 8, 0, 'o'], [140, ax, 0, 'sine'], [200, ax, 0], [BRS_X_FIM - 2, ax + f * 100, 0, 'o'], [BRS_X_LEN, ax + f * 100, 0]],
      // no gancho o rival fica a 106 à frente dele (a 68 ele ficava em cima do pé da frente, atrás das pernas dele)
      v: [[0, D.x, D.y], [10, ax + f * 70, 0, 'o'], [90, ax + f * 74, 0], [BRS_X_CHAO, ax + f * 206, 0, 'o'], [BRS_X_FIM - 1, ax + f * 206, 0]],
    };
  },
  events: [
    [0, 'brsXGrip'], [30, 'brsXBody'],
    ...BRS_X_SOCOS.map(([f, dmg], i) => [f, 'dmg', { dmg, fx: 'brsSocoPlaca', sfx: 'brsKnuckle', big: i === 4 ? 1 : 0 }]),
    ...BRS_X_SOCOS.map(([f], i) => [f, 'brsXPlacas', { i }]),
    [90, 'brsXCrack'], [BRS_X_CHAO, 'dmg', { dmg: BRS_X_CHAO_DMG, fx: 'brsXChaoHit', sfx: 'brsXCrack', big: 1 }], [BRS_X_CHAO, 'brsXCaldeira'],
    [140, 'brsXDip'], [176, 'brsXNovo'], [200, 'brsXRise'],
  ],
  // o gancho final leva 4 por camada que ele tinha ao apertar (até 24); depois, crosta [2, 2] e a poça da caldeira.
  // A direção do golpe final sai das posições (o rival está à frente): vale com o motor corrigido ou não
  step(M, A, D, f) {
    if (f === 1) brsRestorePools(M, A);
    if (f === BRS_X_FIM + 1 && !(Number.isFinite(D.vx) && D.vx * A.brsXLado > 0)) D.vx = A.brsXLado * 260;
    if (f === BRS_X_FIM) {
      A.brsXLado = sgn(D.x - A.x) || A.face;
      const extra = BRS_X_CAMADA * Math.min(6, A.brsXN || 0);
      if (extra > 0 && D.hp > 1) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; emit(M, 'brsXCarga', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 120 }); }
      for (let i = 0; i < 2; i++) { A.brsCr[i] = 2; A.brsWait[i] = 0; A.brsGrow[i] = 0; }
      emit(M, 'brsCrust', A, { arm: 2, n: 2, why: 'caldeira' });
    }
    if (f === BRS_X_LEN - 1) brsPour(M, A, A.brsXcx, 200, 180, 'caldeira');
  },
  final: { f: BRS_X_FIM, hit: { dmg: BRS_X_FIM_DMG, stun: 50, kb: [260, -1250], akb: [260, -1250], stop: 18, h: 'high', fx: 'brsXFimHit', sfx: 'brsXRise', big: 2 }, impact: { ink: [13, 10, 9], paper: [255, 178, 58] } },
  cam: [[0, 'victim', 1.2], [30, 'mid', 1.25], [90, 'mid', 1.0], [BRS_X_CHAO, 'mid', 0.9], [140, 'mid', 1.05], [180, 'mid', 1.25], [200, 'victim', 1.1],
    [BRS_X_FIM, 'victim', 1.4], [BRS_X_FIM + 20, 'mid', 0.9], [BRS_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Lê a crosta: assenta de longe até [2, 2] (níveis 4 a 9), usa a armadura quando o rival começa golpe perto, agarra
// quem fica na guarda com os braços em brasa, faz jorrar a poça com o rival em cima, junta tudo no punho do H com o
// Passar a Crosta, entra de Bota-Fora com escudo e salta jogando a placa de longe.
function brsAiVindo(M, F, O) {
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== O.slot || PROJ[P.type].solid || P.hold) continue;
    const d = PROJ[P.type];
    if (d.active && !d.active(P) && P.t > 30) continue;
    if (Math.abs(P.x - F.x) < 520 && Math.abs(P.y - F.y) < 260) return true;
  }
  return false;
}
// pesos da IA (a medição de equilíbrio pode trocar por fora)
const BRS_AI = { assenta: 0.35, ombro: 0 };
function brsAiHook(AI, M, F, O, dist) {
  if (F.brsRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), lv = AI.cfg.level || 4, cr = F.brsCr, chao = O.y >= -2, fwd = fwdBit(F);
  const guarda = O.st === 'block', golpe = O.st === 'attack';
  // assenta de longe, sem nada vindo, até [2, 2] (os níveis 1 a 3 não assentam de propósito)
  if (lv >= 4 && dist > 420 && !golpe && (cr[0] < 2 || cr[1] < 2) && !brsAiVindo(M, F, O) && R() < BRS_AI.assenta) {
    const falta = Math.max(2 - cr[0], 2 - cr[1]);
    AI.plan = [{ bits: IN.SPECIAL | IN.DOWN, n: 16 * falta + 4 }];
    return IN.SPECIAL | IN.DOWN;
  }
  // o rival começa golpe perto: o soco blindado (trás ≥ 2) ou o ombro (frente ≥ 2)
  if (golpe && dist < 170 && R() < 0.45) {
    if (cr[1] >= 2) return aiPress(AI, F, 'H');
    if (cr[0] >= 2) return aiPress(AI, F, 'HF');
  }
  // trás com 3 e o rival na guarda: a pancada inteira
  if (cr[1] >= 3 && guarda && dist < 150 && R() < 0.3) return aiPress(AI, F, 'H');
  // braços em brasa e o rival na guarda: o abraço
  if (cr[0] === 0 && cr[1] === 0 && (guarda || O.st === 'idle') && dist < 105 && R() < 0.3) return aiPress(AI, F, 'SN');
  // a poça dele com o rival em cima: pisão ou malho (jorro)
  if (chao) {
    for (const P of brsPools(M, F.slot)) {
      const ahead = (P.px - F.x) * F.face;
      if (Math.abs(O.x - P.px) < P.w / 2 && ahead > 10 && ahead < 190 && R() < 0.35) return aiPress(AI, F, ahead > 120 || R() < 0.5 ? 'HD' : 'KD');
    }
  }
  // frente com 2 ou mais e trás em brasa, de longe: junta tudo no punho do H
  if (cr[0] >= 2 && cr[1] === 0 && dist > 260 && !(F.cd.SB > 0) && R() < 0.12) return aiPress(AI, F, 'SB');
  // aproximação: Bota-Fora com escudo; de longe, salta e joga a placa
  if (chao && !golpe && dist > 200 && dist < 420) {
    if (cr[0] >= 2 && R() < 0.05) return aiPress(AI, F, 'SF');
    // o ombro blindado atravessa os cutucões de média distância
    if (cr[0] >= 2 && dist < 320 && R() < BRS_AI.ombro) return aiPress(AI, F, 'HF');
    if (cr[0] >= 1 && dist > 240 && dist < 380 && R() < 0.025) {
      AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: fwd, n: 9 }, { bits: IN.SPECIAL, n: 2 }];
      return IN.UP | fwd;
    }
  }
  return undefined;
}

// todas as chaves declaradas: o AI_PLUS só sobrescreve o que declara
AI_PLUS.lava = {
  plan: 'grappler', grab: 'SN', range: 140, keep: 150,
  poke: ['L1', 'LF', 'K', 'KD'], antiAir: ['SU', 'HU'], far: ['SF', 'SD'], mid: ['SF', 'HF', 'HD'], approach: ['SF', 'HF'],
  combos: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['L1', 'L2', 'K', 'HU'], ['LF', 'LF2', 'LCF'], ['HU', 'SU']],
  punish: [['L1', 'L2', 'LC'], ['H'], ['SN']],
  aiHook: brsAiHook,
};
