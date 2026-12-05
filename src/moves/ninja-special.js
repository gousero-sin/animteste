// Ninja da Sombra — especiais, ↓ e ← pesado, os especiais no ar, o supremo e a IA.
//   especial      Lâmina do Chão          um selo de uma mão e a sombra corta de onde está (custo 14)
//   → especial    Mergulho                afunda nos pés e sai onde a sombra está; segurando, fica dentro (28 + 0,5/quadro)
//   ↓ especial    Sumir no Breu           some no lugar (o que vem por cima passa) e sobe cortando (14)
//   ↑ especial    Subida sem Sombra       sobe com a lâmina invertida e larga a sombra lá na frente (sem custo)
//   ← especial    Pregar a Sombra         crava a kunai na cabeça da própria sombra: o próximo golpe dela sai dali (12)
//   ↓ pesado      Tombo no Breu           duas mãos saem do chão no ponto e tiram os pés do rival (18)
//   ← pesado      Por Dentro da Guarda    um passo que atravessa e o corte vem das costas
//   no ar         Kunai a Pique           a kunai vai do corpo à sombra e a prega no chão (12)
//   no ar ↓       Cair na Sombra          desaba dentro dela e sai cortando (24)
//   supremo       Noite Fechada           CINE.kgeNoite
// Sem Breu, cada golpe pago troca no quadro 1 pelo seu id D* (ninja-extra.js).
'use strict';

const KGE_X_LEN = 290, KGE_X_FIM = 230, KGE_X_SOBE = 200, KGE_X_AFUNDA = 24;
const KGE_X_CORTES = [60, 75, 90, 105, 120, 135], KGE_X_CORTE_DMG = 15, KGE_X_AFUNDA_DMG = 40, KGE_X_FIM_DMG = 120, KGE_X_FIM_KB = 900;
const KGE_X_BREU_DIV = 5, KGE_X_BREU_TETO = 20;

Object.assign(KGE_DEF.poses, kgePoses({
  // subida sem sombra: a lâmina invertida por cima da cabeça, o corpo em flecha
  kgeSubida: { hip: [0, -92], ln: -8, hd: -14, hF: [24, -56], hB: [-24, 20], fF: [14, -30], fB: [-10, -8], swa: -100 },
  // pregar: a kunai sai rente ao chão
  kgeArremessa: { hip: [10, -46], ln: 40, hd: -10, hF: [58, 30], hB: [-30, 10], fF: [52, 0], fB: [-46, -3], swa: 0, sw: 0 },
  kgeArremessaW: { hip: [-8, -56], ln: 14, hd: -4, hF: [-14, 10], hB: [20, 20], fF: [40, 0], fB: [-46, -3], swa: 180 },
  // a pique: do ar para o chão, o braço apontando a sombra
  kgeArremessaAr: { hip: [0, -90], ln: 40, hd: 24, hF: [46, 34], hB: [-30, 4], fF: [-10, -40], fB: [-30, -26], swa: 60, sw: 0 },
  // por dentro da guarda: o passo que atravessa e o revés para trás
  kgeCruza: { hip: [18, -50], ln: 34, hd: -10, hF: [22, 26], hB: [-34, 14], fF: [60, 0], fB: [-40, -3], swa: 150 },
  kgeCostas: { hip: [8, -56], ln: 8, hd: 26, hF: [-56, -8], hB: [26, 22], fF: [44, 0], fB: [-46, -3], swa: 190 },
  // supremo: a estocada da lâmina invertida, o selo de duas mãos e o corte sem virar o rosto
  kgeXEstoca: { hip: [22, -52], ln: 38, hd: -12, hF: [62, -4], hB: [18, -2], fF: [70, 0], fB: [-46, -3], swa: 8 },
  kgeXFio: { hip: [6, -58], ln: 14, hd: -8, hF: [-58, -14], hB: [30, 18], fF: [46, 0], fB: [-48, -3], swa: 200 },
}));

Object.assign(KGE_DEF.anims, {
  // a saída da Queda na Sombra: o pouso já é o corte que sobe
  kgeSaiCorte: { k: [[0, { p: 'kgeSink', vis: 1 }], [3, { p: 'kgeEmerge', gh: 0.5 }, 'snap'], [8, 'kgeEmerge'], [16, { p: 'kgeZanshin', gh: 0 }, 'o'], [22, 'ready', 'sine']], blend: 1 },
});

// golpe de sombra: o ponto trava `trava` quadros antes; no quadro `bate` a lâmina (ou as mãos) sobe do piso ali. O
// corpo faz o selo: enquanto a sombra bate, ele não bate
function kgeGolpeSombra(M, F, id, f, trava, bate, tipo) {
  if (f === 1 && !kgePaga(M, F, id)) return;
  if (!kgePagoAgora(F)) return;
  if (f === trava) {
    F.kgeTrava = { x: kgePoint(F), at: F.mvAt };
    emit(M, 'kgeFerve', F, { px: F.kgeTrava.x, id, dur: bate - trava });
  }
  if (f === bate) {
    const x = kgePontoGasta(M, F);
    spawnProjectile(M, F, M.fighters[1 - F.slot], tipo, { x, cheia: F.kgeCheia, ganho: 0 });
    emit(M, 'kgeSombraBate', F, { px: x, id, cheia: F.kgeCheia });
    F.kgeTrava = null;
  }
}

// Mergulho: afunda nos pés (1 a 5), corre por dentro até S em 8 quadros (6 a 13), fica em S (segurando, até mais 30),
// sai no 16 virado para o rival (se S estava além dele, os dois trocaram de lugar) e corta subindo no 18
function kgeMergulho(M, F, O, f) {
  if (f === 1 && !kgePaga(M, F, 'SF')) return;
  if (!kgePagoAgora(F)) return;
  if (f === KGE_SF_ENTRA) {
    F.kgeAlvo = kgePontoGasta(M, F); F.kgeX0 = F.x;
    F.kgeTrava = { x: F.kgeAlvo, at: F.mvAt };
    emit(M, 'kgeAfunda', F, { px: F.x, alvo: F.kgeAlvo, id: 'SF' });
  }
  if (f >= KGE_SF_ENTRA && f < KGE_SF_ENTRA + KGE_SF_VIAGEM) {
    const u = (f - KGE_SF_ENTRA + 1) / KGE_SF_VIAGEM;
    F.vx = (lerp(F.kgeX0, F.kgeAlvo, u) - F.x) / DT;
  } else if (f >= KGE_SF_ENTRA + KGE_SF_VIAGEM && f < KGE_SF_SAI + 2) F.vx = 0;
  if (f === KGE_SF_SAI) {
    kgeVira(F, O);
    F.kgeTrava = null;
    emit(M, 'kgeSai', F, { px: F.x, id: 'SF', troca: Math.sign(F.x - F.kgeX0) !== Math.sign(F.face) ? 1 : 0 });
  }
}
// Sumir no Breu: no lugar, dentro do 5 ao 24; sobe no 25 virado para o rival e corta no 26
function kgeSumir(M, F, O, f) {
  if (f === 1 && !kgePaga(M, F, 'SD')) return;
  if (!kgePagoAgora(F)) return;
  if (f === 5) emit(M, 'kgeAfunda', F, { px: F.x, alvo: F.x, id: 'SD' });
  if (f === 25) { kgeVira(F, O); emit(M, 'kgeSai', F, { px: F.x, id: 'SD', troca: 0 }); }
}
// Pregar a Sombra (no chão) e Kunai a Pique (no ar): a kunai vai do corpo ao ponto
function kgePregar(M, F, id, f, sai, v) {
  if (f === 1 && !kgePaga(M, F, id)) return;
  if (!kgePagoAgora(F) || f !== sai) return;
  const tx = kgePoint(F);
  spawnProjectile(M, F, M.fighters[1 - F.slot], 'kgePin', { tx, air: id === 'JS' ? 1 : 0, v, ganho: 0 });
}
// Cair na Sombra: no quadro 7 o corpo desaba no próprio ponto e pousa no mesmo quadro; o pouso solta o corte
function kgeCair(M, F, O, f) {
  if (f === 1 && !kgePaga(M, F, 'JSD')) return;
  if (!kgePagoAgora(F) || f !== 7) return;
  const x0 = F.x, x = kgePontoGasta(M, F);
  F.x = x; F.y = -2; F.vy = 1200; F.vx = 0;
  emit(M, 'kgeCai', F, { x0, px: x });
}
function kgeCairPousa(M, F, O) {
  if (!kgeLive(M)) return;
  const h = O.hist.length ? O.hist[O.hist.length - 1] : O;
  if (Math.abs(h.x - F.x) > 4) F.face = h.x > F.x ? 1 : -1;
  spawnProjectile(M, F, O, 'kgeRiseCut', { x: F.x });
  playAnim(F, 'kgeSaiCorte');
  emit(M, 'kgeSai', F, { px: F.x, id: 'JSD', troca: 0 });
}

Object.assign(MOVES.ninja, {
  SN: {
    name: 'Lâmina do Chão', s: 12, a: 2, r: 20, special: true,
    desc: 'Um selo de uma mão e a sombra corta de onde está.',
    anim: [[0, 'ready'], [4, { p: 'kgeSeal1', glow: 0.5 }, 'o'], [8, { p: 'kgeSeal1', hd: 14 }], [12, { p: 'kgeSeal1', hB: [20, -14], hd: 16 }, 'snap'], [16, 'kgeSeal1'], [26, { p: 'kgeAlert', glow: 0, aux: 0 }, 'o'], [34, 'ready', 'sine']],
    script(M, F, O, f) { kgeGolpeSombra(M, F, 'SN', f, 12 - KGE_TRAVA, 12, 'kgeFang'); },
    hits: [],
    ev: [[3, 'kgeSeloFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Mergulho', s: 18, a: 3, r: 20, special: true,
    desc: 'Afunda nos pés e sai onde a sombra está. Segure para sair depois.',
    anim: [[0, 'ready'], [3, 'kgeSink', 'o'], [KGE_SF_ENTRA, 'kgeFlat', 'o'], [15, 'kgeFlat'], [KGE_SF_SAI, { p: 'kgeSink', vis: 1, gh: 0.3 }, 'snap'], [18, { p: 'kgeEmerge', gh: 0.6 }, 'snap'],
      [21, 'kgeEmerge'], [30, { p: 'kgeZanshin', gh: 0 }, 'o'], [41, 'ready', 'sine']],
    charge: { at: KGE_SF_SEGURA, min: 99, max: 30, btn: IN.SPECIAL },
    kgeDentro: [KGE_SF_ENTRA, 15], noPush: [KGE_SF_ENTRA, 17],
    script: kgeMergulho,
    hits: [{ f: 18, n: 3, seg: KGE_BRACO, pad: 20, dmg: 50, stun: 30, bstun: 15, kb: [40, -900], akb: [40, -900], stop: 8, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeSai', big: 1, chip: 4, kgeBlade: true }],
    ev: [[16, 'kgeRiscoFx']],
    cancel: ['X'], cw: [18, 30],
  },
  SD: {
    name: 'Sumir no Breu', s: 26, a: 3, r: 22, special: true,
    desc: 'Some no lugar; o que vinha por cima passa. Sobe cortando.',
    anim: [[0, 'ready'], [3, 'kgeSink', 'o'], [5, 'kgeFlat', 'o'], [24, 'kgeFlat'], [25, { p: 'kgeSink', vis: 1 }, 'snap'], [26, { p: 'kgeEmerge', hF: [20, -62], gh: 0.6 }, 'snap'],
      [29, { p: 'kgeEmerge', hF: [20, -62] }], [40, { p: 'kgeZanshin', gh: 0 }, 'o'], [51, 'ready', 'sine']],
    kgeDentro: [5, 24],
    script: kgeSumir,
    hits: [{ f: 26, n: 3, seg: KGE_BRACO, pad: 20, dmg: 46, stun: 28, bstun: 14, kb: [40, -950], akb: [40, -950], stop: 8, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeSai', big: 1, chip: 4, kgeBlade: true }],
    ev: [[26, 'kgeRiscoFx']],
    cancel: ['X'], cw: [26, 38],
  },
  SU: {
    name: 'Subida sem Sombra', s: 4, a: 11, r: 8, special: true, landEnds: true, landLag: 10,
    desc: 'Sobe com a lâmina invertida e larga a sombra lá na frente.',
    anim: [[0, 'kgeAgacha'], [4, { p: 'kgeSubida', hF: [40, -30], gh: 0.6 }, 'snap'], [10, { p: 'kgeSubida', gh: 0.6 }, 'snap'], [15, 'kgeSubida'], [23, { p: 'kgeFall', gh: 0 }, 'sine']],
    inv: [1, 6],
    impulse: [[4, -1050, 120]],
    hits: [
      { f: 4, n: 4, seg: KGE_BRACO, pad: 18, dmg: 30, stun: 24, bstun: 12, kb: [60, -700], akb: [60, -700], stop: 4, h: 'high', fx: 'kgeCut', sfx: 'kgeFio', kgeBlade: true },
      { f: 10, n: 5, seg: KGE_BRACO, pad: 20, dmg: 36, stun: 26, bstun: 14, kb: [90, -980], akb: [90, -980], stop: 6, h: 'high', fx: 'kgeCutBig', sfx: 'kgeFio', big: 1, kgeBlade: true },
    ],
    ev: [[4, 'kgeSubidaFx']],
    cancel: ['X'], cw: [10, 20],
  },
  SB: {
    name: 'Pregar a Sombra', s: 9, a: 2, r: 16, special: true,
    desc: 'Crava a kunai na cabeça da própria sombra; o próximo golpe dela sai dali.',
    anim: [[0, 'ready'], [5, 'kgeArremessaW', 'o'], [9, { p: 'kgeArremessa', gh: 0.4 }, 'snap'], [14, 'kgeArremessa'], [20, { p: 'kgeAgacha', sw: 1, gh: 0 }, 'o'], [27, 'ready', 'sine']],
    script(M, F, O, f) { kgePregar(M, F, 'SB', f, 9, 1600); },
    hits: [],
    ev: [[9, 'kgeLancaFx']],
  },
  // as duas mãos sobem do chão no ponto (trava no 11) e tiram os pés do rival
  HD: {
    name: 'Tombo no Breu', s: 16, a: 2, r: 24,
    desc: 'Duas mãos saem do chão e tiram os pés do rival.',
    anim: [[0, 'ready'], [6, { p: 'kgeSeal1', hip: [-8, -52], ln: 22, glow: 0.6 }, 'o'], [11, { p: 'kgeSeal1', hip: [-8, -50], ln: 26, hd: 20 }], [16, { p: 'kgeSeal1', hip: [-6, -48], ln: 28, hd: 22, hB: [24, 18] }, 'snap'],
      [22, { p: 'kgeSeal1', hip: [-6, -48], ln: 28, hd: 22 }], [32, { p: 'kgeAlert', glow: 0, aux: 0 }, 'o'], [42, 'ready', 'sine']],
    script(M, F, O, f) { kgeGolpeSombra(M, F, 'HD', f, 16 - 5, 16, 'kgeHands'); },
    hits: [],
    ev: [[6, 'kgeSeloFx']],
    cancel: ['X'], cw: [16, 30],
  },
  // um passo que atravessa o rival (150 u, sem empurrão) e o revés vem pelas costas: só pega quem ficou atrás
  HB: {
    name: 'Por Dentro da Guarda', s: 13, a: 4, r: 22,
    anim: [[0, 'ready'], [5, { p: 'kgeAgacha', gh: 0.4 }, 'o'], [8, { p: 'kgeCruza', gh: 0.6 }, 'o'], [12, { p: 'kgeCruza', hip: [24, -48] }], [13, { p: 'kgeCostas', gh: 0.5 }, 'snap'], [17, 'kgeCostas'],
      [27, { p: 'kgeCostas', hd: 16, gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [5, 0], [6, 1300], [12, 1300], [13, 0]],
    noPush: [6, 12],
    hits: [{ f: 13, n: 4, box: [-132, -140, 122, 120], dmg: 63, stun: 24, bstun: 15, kb: [380, -60], stop: 8, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeReves', big: 1, kgeBlade: true }],
    ev: [[6, 'kgeMudoFx'], [13, 'kgeCostasFx']],
    cancel: ['X'], cw: [13, 26],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Kunai a Pique', s: 7, a: 2, r: 12, air: true, special: true, landLag: 8,
    desc: 'Atira a kunai na própria sombra e a prega no chão.',
    anim: [[0, 'kgeFall'], [4, { p: 'kgeArQueda', hF: [10, -30], swa: 220, gh: 0.3 }, 'o'], [7, { p: 'kgeArremessaAr', gh: 0.4 }, 'snap'], [12, 'kgeArremessaAr'], [21, { p: 'kgeFall', sw: 1, gh: 0 }, 'sine']],
    script(M, F, O, f) { kgePregar(M, F, 'JS', f, 7, 1800); },
    hits: [],
    ev: [[7, 'kgeLancaFx']],
  },
  JSD: {
    name: 'Cair na Sombra', s: 7, a: 3, r: 10, air: true, special: true, landEnds: true, landLag: 14,
    desc: 'Desaba dentro dela e sai cortando.',
    anim: [[0, 'kgeFall'], [3, { p: 'kgeArQueda', hip: [0, -94], gh: 0.4 }, 'o'], [6, { p: 'kgeRise', ln: 30, hd: 30, gh: 0.7 }, 'snap'], [10, { p: 'kgeRise', ln: 30, hd: 30 }], [20, { p: 'kgeFall', gh: 0 }, 'sine']],
    script: kgeCair,
    onLand: kgeCairPousa,
    hits: [],
    ev: [[3, 'kgeSeloFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'Noite Fechada', super: true, special: true, freeze: 12,
    desc: 'A sombra dele cobre o chão inteiro. Pode começar de onde a sombra está.',
    s: 14, a: 4, r: 24,
    anim: [[0, 'ready'], [6, { p: 'kgeSeal2', glow: 1 }, 'o'], [11, { p: 'kgeSeal2', hip: [-8, -60] }], [14, { p: 'kgeXEstoca', gh: 0.6, glow: 0.5 }, 'snap'], [18, 'kgeXEstoca'], [30, { p: 'kgeZanshin', gh: 0, glow: 0 }, 'o'], [42, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 10) F.vx = 0;
      else if (f <= 15) F.vx = F.face * 520;
      else F.vx *= 0.7;
      if (f === 14) { const x = kgePontoGasta(M, F); spawnProjectile(M, F, O, 'kgeXFang', { x, ganho: 0 }); emit(M, 'kgeXAbre', F, { px: x }); }
    },
    hits: [{ f: 14, n: 4, seg: KGE_BRACO, pad: 22, dmg: 20, stun: 40, bstun: 26, kb: [60, -160], stop: 10, h: 'mid', fx: 'kgeCut', sfx: 'kgeXSelo', chip: 20, g: 60, big: 2, cine: 'kgeNoite', kgeBlade: true }],
    ev: [[2, 'kgeXChama']],
  },
});

// ---------- cinemática do supremo: Noite Fechada ----------
// 0 o selo de duas mãos: o breu sai dos pés e cobre o piso de parede a parede. 24 o rival afunda até a cintura (40) e
// ele afunda inteiro, o cachecol por último; oito pares de olhos abrem no chão. 60 a 135: seis lâminas planas sobem de
// seis pontos, 15 cada; a cada corte um par de olhos fecha. 150 silêncio: o último par de olhos está na sombra do próprio
// rival. 200 ele sobe dela, de costas para o rival. 230 um corte só da lâmina curta, sem virar o rosto (120 + um quinto
// do Breu, até 20). 250 a 290 a luz volta e a sombra do rival chega atrasada e cai em cima do dono.
KGE_DEF.anims['cine.kgeNoite'] = {
  k: [
    [0, { p: 'kgeXEstoca', glow: 0.5 }], [8, { p: 'kgeSeal2', glow: 1 }, 'o'], [22, { p: 'kgeSeal2', glow: 1, hd: 12 }], [KGE_X_AFUNDA + 4, { p: 'kgeSink', glow: 0.6 }, 'o'],
    [KGE_X_AFUNDA + 12, { p: 'kgeFlat', glow: 0 }, 'o'], [KGE_X_SOBE - 2, 'kgeFlat'], [KGE_X_SOBE + 4, { p: 'kgeSink', vis: 1 }, 'o'], [KGE_X_SOBE + 16, { p: 'kgeBracos', hd: -6 }, 'o'],
    [KGE_X_FIM - 6, { p: 'kgeBracos', hF: [10, 4], swa: 160 }, 'o'], [KGE_X_FIM, { p: 'kgeXFio', gh: 0.7 }, 'snap'], [KGE_X_FIM + 10, { p: 'kgeXFio', gh: 0.3 }],
    [KGE_X_FIM + 34, { p: 'kgeXFio', hd: -2, gh: 0 }, 'sine'], [KGE_X_LEN - 10, 'kgeZanshin', 'o'], [KGE_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.kgeNoite = {
  len: KGE_X_LEN, aAnim: 'cine.kgeNoite',
  vAnim: [[0, 'cineHit'], [KGE_X_AFUNDA, 'kgeAfundaX'], [KGE_X_FIM - 1, 'kgeAfundaX']],
  setup(M, A, D) {
    kgeInit(M, A);
    const f = A.face, lim = kgeLim() - 40;
    // o rival fica onde estava (com folga da parede para ele subir do outro lado e o golpe final voar)
    const px = clamp(D.x, -lim + 150, lim - 150), sai = px + f * 92;
    A.kgeNail = null; A.kgeStompT = 0; A.kgeTrava = null;
    emit(M, 'kgeXSetup', A, { target: D.slot, px, side: f, x0: A.x, sai });
    return {
      a: [[0, A.x, 0], [KGE_X_AFUNDA + 12, A.x, 0], [KGE_X_SOBE - 20, sai, 0, 'io'], [KGE_X_LEN, sai, 0]],
      v: [[0, D.x, D.y], [16, px, 0, 'o'], [KGE_X_FIM - 1, px, 0]],
    };
  },
  events: [
    [0, 'kgeXSelo'], [KGE_X_AFUNDA, 'kgeXAfunda'], [KGE_X_AFUNDA, 'dmg', { dmg: KGE_X_AFUNDA_DMG, fx: 'kgeShade', sfx: 'kgeXAfunda', big: 1 }],
    ...KGE_X_CORTES.map((f, i) => [f, 'kgeXCorte', { n: i }]),
    ...KGE_X_CORTES.map(f => [f, 'dmg', { dmg: KGE_X_CORTE_DMG, fx: 'kgeShade', sfx: 'kgeXCorte' }]),
    [150, 'kgeXSilencio'], [KGE_X_SOBE, 'kgeXSobe'], [KGE_X_FIM, 'kgeXFio'], [250, 'kgeXVolta'],
  ],
  // o golpe final leva um quinto do Breu (até 20). Depois: Breu 50, sem prego, a sombra junta. A direção do golpe final
  // sai das posições (o rival está atrás dele): se o motor não a der, o rival sai para esse lado mesmo assim
  step(M, A, D, f) {
    if (f === KGE_X_FIM + 1 && !(Number.isFinite(D.vx) && D.vx * A.kgeXLado > 0)) D.vx = A.kgeXLado * KGE_X_FIM_KB;
    if (f !== KGE_X_FIM) return;
    A.kgeXLado = sgn(D.x - A.x) || -A.face;
    const extra = Math.min(KGE_X_BREU_TETO, Math.floor((A.kgeBreu || 0) / KGE_X_BREU_DIV));
    if (extra > 0 && D.hp > 1) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; emit(M, 'kgeXBreu', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 }); }
    A.kgeBreu = KGE_INICIO; A.kgeNail = null; A.kgeStompT = 0; A.kgeSt = 'junta';
  },
  final: { f: KGE_X_FIM, hit: { dmg: KGE_X_FIM_DMG, stun: 44, kb: [KGE_X_FIM_KB, -520], akb: [KGE_X_FIM_KB, -520], wb: true, stop: 16, h: 'mid', fx: 'kgeCutBig', sfx: 'kgeXFio', big: 2 }, impact: { ink: [7, 16, 14], paper: [157, 255, 224] } },
  cam: [[0, 'mid', 1.0], [KGE_X_AFUNDA, 'victim', 1.12], [60, 'victim', 0.92], [140, 'victim', 1.05], [150, 'victim', 1.25], [KGE_X_SOBE, 'mid', 1.05],
    [KGE_X_FIM, 'victim', 1.45], [KGE_X_FIM + 20, 'mid', 0.9], [KGE_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Lê d = |O.x − S| todo quadro (o mesmo ponto que o jogador vê). Rival no chão em cima do ponto: Lâmina do Chão; na
// guarda, Tombo (derruba) ou Mergulho (troca de lado). Golpe alto ou projétil chegando com Breu: Sumir. Rival pulando
// para cima da sombra: Subida. Pulos que miram: no ar, subindo, com o ponto no rival, prega (nível 6+) ou cai nele.
// Breu baixo: joga de corpo até 40. Pisada: recua. A distância boa é a da sombra (len): anda até o ponto cair no rival
const kgeAiNivel = AI => Number(AI.cfg.level) || 4;
function kgeAiPula(AI, F, O) {
  const alto = kgeAiNivel(AI) >= 6, fwd = fwdBit(F);
  AI.plan = [{ bits: IN.UP | fwd, n: 3 }, { bits: 0, n: 4 }, {
    bits: (F2, O2) => {
      if (F2.st !== 'air' || O2.y < -2) return 0;
      const d = Math.abs(O2.x - kgePoint(F2)), b = kgeBreuDe(F2);
      if (d < 50 && F2.vy < 0 && alto && !kgeSemBreu(F2, 'JS')) return IN.SPECIAL;
      if (d < 46 && b >= KGE_CUSTO.JSD && F2.kgeStompT <= 0) return IN.SPECIAL | IN.DOWN;
      return 0;
    },
    n: 34,
  }];
  return IN.UP | fwd;
}
// onde o rival estará daqui a n quadros (o mesmo que o jogador lê: a posição e o passo dele)
const kgeAiOnde = (O, n) => O.x + (O.vx || 0) * n * DT;
// o alcance do cutucão rápido de cada rival (o golpe de corpo mais longo com início até 8): a sombra só bate de fora dele
const KGE_AI_ALC = new Map();
function kgeAiAlc(O) {
  const C = charOf(O);
  if (!KGE_AI_ALC.has(C.id)) {
    const t = aiMoveTable(C).filter(e => !e.proj && e.s <= 8 && e.dmg > 0);
    KGE_AI_ALC.set(C.id, t.length ? Math.max(...t.map(e => e.reach)) : 120);
  }
  return KGE_AI_ALC.get(C.id);
}
// Breu abaixo de 20: joga de corpo até voltar a 40 (a ficha); a Subida antiaérea e o supremo continuam
const KGE_AI_POUCO = 20, KGE_AI_VOLTA = 40;
// projétil ativo do rival vindo na altura do corpo, a até 14 quadros: passa por cima do corpo deitado (o que não está
// ativo, como o boneco da Marionete, não conta). Contra golpe de corpo ele não some: o médio pega a caixa de 24 u, e o
// "alto" do motor é só a reação de quem apanha, não a altura do golpe
function kgeAiTiroVem(M, F, O) {
  return M.projectiles.some(P => {
    const T = PROJ[P.type];
    if (P.owner !== O.slot || P.hold || T.solid || (T.active && !T.active(P)) || !P.vx) return false;
    return Math.sign(F.x - P.x) === Math.sign(P.vx) && Math.abs(F.x - P.x) < Math.abs(P.vx) * 14 * DT && P.y < -30 && Math.abs(P.y - F.y) < 160;
  });
}
// o dano da cena inteira do supremo, sem o quinto do Breu (abertura, afundar, seis cortes e o fecho)
const kgeAiXDano = () => MOVES.ninja.X.hits[0].dmg + KGE_X_AFUNDA_DMG + KGE_X_CORTES.length * KGE_X_CORTE_DMG + KGE_X_FIM_DMG;
function kgeAiHook(AI, M, F, O, dist) {
  if (F.kgeRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), b = kgeBreuDe(F), S = kgePoint(F), chao = O.y >= -1, nivel = kgeAiNivel(AI);
  // a Lâmina do Chão bate 12 quadros depois: mira onde o rival vai estar, não onde está
  const dSN = Math.abs(kgeAiOnde(O, 12) - S), d = Math.abs(O.x - S);
  // supremo: rival no chão perto do corpo ou em cima do ponto; do nível 6 em diante, só com ele preso (recuperando,
  // aparado, quebrado, em guarda longa) ou para fechar a luta (a cena inteira o derruba)
  if (F.meter >= 100 && chao && (dist < 110 || dSN < 30) && O.st !== 'attack' && R() < 0.25) {
    const preso = oppRecovering(O) || (O.st === 'blockstun' && O.stunT - O.sf > 8), fecha = O.hp <= kgeAiXDano();
    if (nivel < 6 || preso || fecha) return IN.SUPER;
  }
  // pisada: sem sombra, o neutro é do estilo e do cérebro
  if (F.kgeStompT > 0) return undefined;
  // rival caindo em cima da sombra (ia pisar): sobe cortando
  if (!chao && O.vy > 0 && O.y > -240 && O.y < -40 && dist < 170 && kgeNaZona(F, kgeAiOnde(O, 8)) && R() < 0.35) return aiPress(AI, F, 'SU');
  if (b < KGE_AI_POUCO) AI.kgeCorpo = true;
  else if (b >= KGE_AI_VOLTA) AI.kgeCorpo = false;
  if (AI.kgeCorpo) return undefined;
  // some só do tiro que passa por cima
  if (b >= KGE_CUSTO.SD && F.y >= 0 && kgeAiTiroVem(M, F, O) && R() < 0.3 + nivel * 0.03) return aiPress(AI, F, 'SD');
  // o ponto vai cair no rival: a lâmina sobe dali só com ele preso ou com o corpo fora do cutucão rápido dele
  const preso = oppRecovering(O) || (O.st === 'blockstun' && O.stunT - O.sf > 8);
  const seguro = dist > kgeAiAlc(O) + 12 && O.st !== 'attack';
  if (chao && b >= KGE_CUSTO.SN && dSN < 34 && O.st !== 'down' && O.st !== 'getup' && (preso || seguro)) {
    const guarda = O.st === 'block' || O.st === 'blockstun';
    if (guarda && b >= KGE_CUSTO.HD && R() < 0.5) return aiPress(AI, F, 'HD');
    if (R() < 0.45) return aiPress(AI, F, 'SN');
  }
  // o ponto logo além do rival: o Mergulho troca de lugar e sai pelas costas
  if (chao && b >= KGE_CUSTO.SF + 10 && (S - O.x) * (O.x - F.x) > 0 && d < 60 && dist < 200 && O.st !== 'attack' && R() < (nivel >= 8 ? 0.1 : 0.05)) return aiPress(AI, F, 'SF');
  // de longe, prega a sombra no rival (o próximo golpe sai dali)
  if (nivel >= 6 && chao && !F.kgeNail && !kgeSemBreu(F, 'SB') && dSN < 30 && dist > 160 && R() < 0.1) return aiPress(AI, F, 'SB');
  // pular é mirar: no ar a sombra escorrega (len + altura); pula quando o rival está além da sombra
  const alvo = kgeLen(F);
  if (chao && b >= KGE_CUSTO.JSD && dist > alvo + 90 && dist < alvo + 300 && O.st !== 'attack' && R() < (nivel >= 6 ? 0.04 : 0.02)) return kgeAiPula(AI, F, O);
  // não anda até a distância da sombra: o neutro de corpo é do estilo e do cérebro
  return undefined;
}

// todas as chaves declaradas (o AI_PLUS só sobrescreve o que declara)
AI_PLUS.ninja = {
  plan: 'rush', range: 100, keep: 140,
  poke: ['L1', 'LF', 'K'], approach: ['LF', 'KF'], antiAir: ['SU', 'HU'], far: [], mid: ['LF'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['L1', 'L2', 'H'], ['K', 'HF'], ['LD', 'LD2', 'LCD'], ['KD', 'KD2', 'KCD']],
  punish: [['L1', 'L2', 'HU'], ['H']],
  aiHook: kgeAiHook,
};
