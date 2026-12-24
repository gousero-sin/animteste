// Ann — especiais, ↓ e ← pesado, o supremo CATEDRAL DO GELO ETERNO (com a cena) e a IA.
//  SN Agulha do Abismo · SF Garra Errante (reativada: Emergir na Garra, `SF~E`) · SD Grilhão de Geada · SU Trono de
//  Espinhos · SB Vigia Gélida · HD Mausoléu de Gelo · HB Quebra-Gelo · JS Lança Abissal · JSD Cravar Monólito · X.
// Os projéteis (anvAgulha, anvCone, anvGarra, anvVigia, anvLanca, anvOnda) estão em ann-plus.js.
'use strict';

// o supremo: abertura, quatro garras colossais, nove espinhos e a implosão (total 292)
const ANV_X_LEN = 300, ANV_X_FINAL = 258, ANV_X_OPEN = 12, ANV_X_FINAL_DMG = 66;
const ANV_X_CLAWS = [[46, 22], [62, 22], [78, 22], [94, 22]];
const ANV_X_SPIKES = [[140, 14], [150, 14], [158, 14], [166, 14], [174, 14], [182, 14], [190, 14], [198, 14], [206, 14]];
const ANV_X_VEIL = 116, ANV_X_GLIDE = 216, ANV_X_TOUCH = 246;

Object.assign(ANV_DEF.poses, anvPoses({
  // agulha: a mão recua ao ombro e arremessa reto
  anvNeedleW: { hip: [-8, -86], ln: -6, hd: 0, hF: [-10, -26], hB: [30, 10], fF: [22, 0], fB: [-28, 0], aux: 0.3, glow: 0.4 },
  anvNeedle: { hip: [10, -84], ln: 12, hd: -8, hF: [62, -20], hB: [-24, 24], fF: [34, 0], fB: [-26, -2], aux: 0, glow: 1 },
  // garra errante: a mão sobe com as garras e rasga o chão à frente
  anvGarraW: { hip: [-6, -88], ln: -10, hd: 4, hF: [24, -58], hB: [-20, 16], fF: [22, 0], fB: [-28, 0], aux: 1, glow: 0.5 },
  anvGarraRip: { hip: [12, -66], ln: 30, hd: -6, hF: [54, 40], hB: [-28, -4], fF: [38, 0], fB: [-30, 0], aux: 1, glow: 1 },
  // emergir: sobe de dentro dos estilhaços, os braços abrindo
  anvEmergeLow: { hip: [0, -52], ln: 20, hd: 10, hF: [20, 30], hB: [-10, 34], fF: [26, 0], fB: [-26, 0], glow: 1, aux: 1 },
  anvEmerge: { hip: [0, -90], ln: -8, hd: -14, hF: [50, -24], hB: [-46, -20], fF: [24, 0], fB: [-24, 0], glow: 1, aux: 1 },
  // grilhão: as duas palmas descem e batem no chão
  anvShackleW: { hip: [-4, -90], ln: -12, hd: -6, hF: [20, -56], hB: [10, -54], fF: [22, 0], fB: [-26, 0], glow: 0.6, aux: 0.6 },
  anvShackle: { hip: [6, -58], ln: 36, hd: 14, hF: [40, 56], hB: [24, 58], fF: [32, 0], fB: [-32, 0], glow: 1, aux: 0.8 },
  // trono: os braços sobem e a coluna brota à frente
  anvThroneW: { hip: [-4, -64], ln: 16, hd: 0, hF: [30, 30], hB: [16, 34], fF: [24, 0], fB: [-26, 0], glow: 0.5, aux: 0.5 },
  anvThrone: { hip: [-2, -94], ln: -14, hd: -22, hF: [30, -58], hB: [14, -60], fF: [22, 0], fB: [-22, -4], glow: 1, aux: 1 },
  // vigia: a mão de trás desenha a efígie no ar e ela recua deslizando
  anvVigilW: { hip: [-4, -86], ln: -4, hd: -2, hF: [26, -10], hB: [36, -30], fF: [22, 0], fB: [-26, 0], glow: 0.5 },
  anvVigil: { hip: [-16, -84], ln: -12, hd: 6, hF: [40, -24], hB: [-30, 16], fF: [16, 0], fB: [-34, 0], glow: 0.6, aux: 0.6 },
  // mausoléu: os braços cruzam no peito (anvTomb) e se abrem quando o monólito estoura
  anvTombBurst: { hip: [0, -90], ln: -8, hd: -16, hF: [52, -36], hB: [-48, -32], fF: [24, 0], fB: [-24, 0], glow: 1, aux: 1 },
  // quebra-gelo: a mão lança a corrente e puxa
  anvChainW: { hip: [-8, -86], ln: -8, hd: 2, hF: [-16, -30], hB: [20, 14], fF: [22, 0], fB: [-28, 0], glow: 0.4, aux: 0.6 },
  anvChain: { hip: [12, -82], ln: 14, hd: -8, hF: [64, -16], hB: [-22, 22], fF: [36, 0], fB: [-26, -2], glow: 1, aux: 0.4 },
  anvChainPull: { hip: [-14, -84], ln: -14, hd: 4, hF: [14, -6], hB: [-36, 10], fF: [26, 0], fB: [-36, 0], glow: 0.6, aux: 0.4 },
  // no ar: a lança e o monólito
  anvLanceW: { hip: [0, -92], ln: -10, hd: 4, hF: [-14, -40], hB: [26, 6], fF: [18, -34], fB: [-10, -22], glow: 0.5 },
  anvLance: { hip: [0, -90], ln: 26, hd: -14, hF: [56, 28], hB: [-30, -6], fF: [20, -36], fB: [-12, -18], glow: 1 },
  anvMonoW: { hip: [0, -92], ln: -12, hd: 6, hF: [14, -62], hB: [4, -60], fF: [16, -36], fB: [-10, -22], glow: 0.6 },
  anvMonoSlam: { hip: [0, -86], ln: 24, hd: -4, hF: [34, 40], hB: [24, 42], fF: [14, -18], fB: [-14, -10], glow: 1 },
  // supremo
  anvXRaise: { hip: [0, -92], ln: -10, hd: -18, hF: [30, -60], hB: [-26, -58], fF: [18, 0], fB: [-18, 0], glow: 1, aux: 1 },
  anvXConduct: { hip: [-2, -90], ln: -6, hd: -10, hF: [54, -30], hB: [-40, -40], fF: [20, 0], fB: [-20, 0], glow: 0.8, aux: 1 },
  anvXGlide: { hip: [10, -88], ln: 8, hd: -6, hF: [20, 20], hB: [-30, 24], fF: [26, 0], fB: [-24, -2], glow: 0.5 },
  anvXTouch: { hip: [6, -88], ln: 4, hd: -6, hF: [62, -24], hB: [-16, 34], fF: [28, 0], fB: [-22, 0], glow: 1, aux: 0 },
}));

Object.assign(MOVES.ann, {
  SN: {
    name: 'Agulha do Abismo', s: 12, a: 2, r: 20, special: true,
    desc: 'Arremessa uma lança curta e rápida de cristal escuro. No rival, ou num Fragmento do palco, estoura num cone de estilhaços atrás do impacto, que detona os Fragmentos que tocar.',
    anim: [[0, 'ready'], [6, { p: 'anvNeedleW', gh: 0.2 }, 'o'], [12, { p: 'anvNeedle', gh: 0.8 }, 'snap'], [16, 'anvNeedle'], [24, { p: 'anvJabEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    proj: [[12, 'anvAgulha']],
    ev: [[6, 'anvFrostFx'], [12, 'anvNeedleFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Garra Errante', s: 13, a: 2, r: 18, special: true,
    desc: 'Rasga o chão à frente e solta a Garra Colossal, que viaja devagar atravessando tudo. Com ela ainda no caminho, → especial de novo: Ann vira estilhaços e emerge onde a Garra está. Sem reativar, no fim do caminho a Garra vira Fragmento.',
    anim: [[0, 'ready'], [6, { p: 'anvGarraW', gh: 0.2 }, 'o'], [13, { p: 'anvGarraRip', gh: 0.9 }, 'snap'], [17, 'anvGarraRip'], [24, { p: 'anvCrouch', gh: 0 }, 'o'], [33, 'ready', 'sine']],
    proj: [[13, 'anvGarra']],
    ev: [[6, 'anvFrostFx'], [13, 'anvGarraFx']],
    cancel: ['X'], cw: [13, 28],
  },
  'SF~E': {
    name: 'Emergir na Garra', s: 4, a: 6, r: 16, special: true, hidden: true,
    desc: 'Com a Garra Errante viajando: Ann se desfaz em estilhaços azuis e emerge na posição da Garra, consumindo-a num estouro curto de espinhos em volta.',
    anim: [[0, { p: 'anvEmergeLow', vis: 0.1, gh: 1 }], [3, { p: 'anvEmergeLow', vis: 1, gh: 0.8 }, 'o'], [5, { p: 'anvEmerge', gh: 0.6 }, 'snap'], [10, 'anvEmerge'], [17, { p: 'anvReady', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    inv: [0, 3],
    hits: [{ f: 4, n: 6, box: [-90, -170, 180, 170], dmg: 26, stun: 26, bstun: 12, kb: [140, -260], akb: [120, -460], stop: 6, h: 'mid', fx: 'anvSpike', sfx: 'anvEmerge', chip: 3 }],
    ev: [[0, 'anvShardOutFx'], [3, 'anvEmergeFx']],
    script(M, F, O, f) {
      if (f !== 2) return;
      const G = anvGarraOf(M, F);
      if (!G) return;
      const x0 = F.x;
      F.x = clamp(G.x, -anvLim(), anvLim()); F.y = 0; F.vx = 0; F.vy = 0;
      F.face = anvSide(anvFoe(O).x - F.x, F.face);
      killProj(M, G, 'emerge');
      F.anvEmerges++; F.anvEmergeAt = M.frame;
      emit(M, 'anvEmerge', F, { x0, x1: F.x });
    },
    cancel: ['SD', 'SN', 'X'], cw: [4, 22],
  },
  SD: {
    name: 'Grilhão de Geada', s: 14, a: 4, r: 24, special: true,
    desc: 'As palmas batem no chão e o gelo se fecha num círculo em volta (135 u): acerta baixo e prende os pés do rival por 50 quadros (quase não anda, não pula nem corre). O gelo solta um Fragmento à frente.',
    anim: [[0, 'ready'], [7, { p: 'anvShackleW', gh: 0.2 }, 'o'], [14, { p: 'anvShackle', gh: 0.9 }, 'snap'], [18, 'anvShackle'], [28, { p: 'anvCrouch', gh: 0 }, 'o'], [42, 'ready', 'sine']],
    hits: [{ f: 14, n: 4, box: [-135, -64, 270, 64], dmg: 48, stun: 26, bstun: 14, kb: [120, 0], akb: [100, -300], stop: 7, h: 'low', fx: 'anvRoot', sfx: 'anvRoot', chip: 4, anvRoot: ANV_ROOT_T }],
    ev: [[7, 'anvFrostFx'], [14, 'anvShackleFx']],
    script(M, F, O, f) { if (f === 15) anvFragSpawn(M, F, F.x + F.face * 112, -40, F.face * 70, -560, F.face * 5, 'sd'); },
    cancel: ['X'], cw: [14, 30],
  },
  SU: {
    name: 'Trono de Espinhos', s: 7, a: 8, r: 26, special: true,
    desc: 'Ergue os braços e uma coluna de gelo negro brota à frente e acima dela: antiaéreo invulnerável no começo que lança alto. A coluna desmorona e deixa um Fragmento no chão.',
    anim: [[0, 'ready'], [3, { p: 'anvThroneW', gh: 0.2 }, 'o'], [7, { p: 'anvThrone', gh: 1 }, 'snap'], [15, 'anvThrone'], [24, { p: 'anvThrone', gh: 0.2 }, 'sine'], [41, 'ready', 'sine']],
    inv: [1, 9],
    hits: [{ f: 7, n: 8, box: [-14, -310, 130, 310], dmg: 82, stun: 36, bstun: 16, kb: [80, -1150], akb: [80, -1100], stop: 9, h: 'mid', fx: 'anvSpike', sfx: 'anvSpike', big: 1, chip: 6 }],
    ev: [[3, 'anvFrostFx'], [7, 'anvThroneFx']],
    script(M, F, O, f) { if (f === 16) anvFragSpawn(M, F, F.x + F.face * 56, -60, F.face * 90, -260, -F.face * 3, 'su'); },
    cancel: ['X'], cw: [7, 30],
  },
  SB: {
    name: 'Vigia Gélida', s: 10, a: 2, r: 18, special: true, cd: 120,
    desc: 'Desenha no ar uma efígie de gelo e recua deslizando: a efígie dá um passo à frente e fica de vigia; quando o rival a toca, estoura em espinhos. Dura dois segundos e meio.',
    anim: [[0, 'ready'], [5, { p: 'anvVigilW', gh: 0.3 }, 'o'], [10, { p: 'anvVigil', gh: 0.9 }, 'snap'], [18, { p: 'anvVigil', gh: 0.5 }], [30, 'ready', 'sine']],
    vel: [[0, 0], [9, -60], [11, -560], [20, -240], [28, 0]],
    proj: [[10, 'anvVigia']],
    ev: [[5, 'anvFrostFx'], [10, 'anvVigilFx']],
    cancel: ['X'], cw: [12, 26],
  },
  // mausoléu: auto-estase invulnerável; o gerente desacelera quem está perto; no 35 o monólito estoura e detona os
  // Fragmentos (a bandeira F.anvDetonate é lida pelo gerente, no mesmo quadro)
  HD: {
    name: 'Mausoléu de Gelo', s: ANV_TOMB_BURST, a: 4, r: 14, cd: ANV_TOMB_CD, noPush: [6, 34],
    desc: 'Ann se fecha num monólito de Gelo Verdadeiro: imóvel e invulnerável do quadro 6 ao 34, com uma nevasca escura que desacelera quem estiver perto. No 35 o monólito estoura em volta e detona em cadeia todos os Fragmentos do palco. Recarga de 3,5 s; no vazio, a saída fica punível.',
    anim: [[0, 'ready'], [4, { p: 'anvTomb', gh: 0.2 }, 'o'], [8, { p: 'anvTomb', glow: 0.9, sq: 0.98 }, 'sine'], [33, { p: 'anvTomb', glow: 1, sq: 0.98 }], [35, { p: 'anvTombBurst', gh: 1 }, 'snap'], [40, 'anvTombBurst'], [53, 'ready', 'sine']],
    inv: ANV_TOMB_INV,
    hits: [{ f: ANV_TOMB_BURST, n: 4, box: [-150, -230, 300, 230], dmg: 58, stun: 30, bstun: 16, kb: [440, -380], akb: [400, -560], stop: 9, h: 'mid', fx: 'anvTomb', sfx: 'anvTomb', big: 1, chip: 6 }],
    ev: [[3, 'anvTombFx'], [ANV_TOMB_BURST, 'anvTombBurstFx']],
    script(M, F, O, f) { if (f === ANV_TOMB_BURST) F.anvDetonate = 1; F.vx = 0; },
    cancel: ['X'], cw: [ANV_TOMB_BURST, 48],
  },
  HB: {
    name: 'Quebra-Gelo', s: 12, a: 6, r: 22, noPush: [12, 20],
    desc: 'Uma corrente de geada sai da mão em linha reta, prende o rival e o puxa para dentro do alcance dela.',
    anim: [[0, 'ready'], [6, { p: 'anvChainW', gh: 0.2 }, 'o'], [12, { p: 'anvChain', gh: 0.8 }, 'snap'], [18, 'anvChain'], [24, { p: 'anvChainPull', gh: 0.4 }, 'o'], [40, 'ready', 'sine']],
    hits: [{ f: 12, n: 6, box: [30, -156, 330, 84], dmg: 40, stun: 32, bstun: 12, kb: [0, 0], akb: [0, -200], pullTo: 84, stop: 6, h: 'mid', fx: 'anvChain', sfx: 'anvChain', chip: 3 }],
    ev: [[6, 'anvFrostFx'], [12, 'anvChainFx']],
    cancel: ['L1', 'K', 'S', 'X'], cw: [14, 32],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Lança Abissal', s: 9, a: 2, r: 18, air: true, landLag: 7, special: true,
    desc: 'No ar, arremessa uma lança de Gelo Verdadeiro em diagonal para baixo, contra quem está no chão.',
    anim: [[0, 'anvFall'], [4, { p: 'anvLanceW', gh: 0.2 }, 'o'], [9, { p: 'anvLance', gh: 0.8 }, 'snap'], [13, 'anvLance'], [29, { p: 'anvFall', gh: 0 }, 'sine']],
    impulse: [[9, -160, -100]],
    proj: [[9, 'anvLanca']],
    ev: [[9, 'anvNeedleFx']],
  },
  JSD: {
    name: 'Cravar Monólito', s: 8, a: 20, r: 16, air: true, landEnds: true, landLag: 12, special: true,
    desc: 'No ar, ergue um monólito de gelo e despenca reto com ele: crava quem está embaixo, o pouso racha o chão em volta e o monólito fica no palco como Fragmento.',
    anim: [[0, 'anvFall'], [4, { p: 'anvMonoW', gh: 0.2 }, 'o'], [8, { p: 'anvMonoSlam', gh: 0.8 }, 'snap'], [28, { p: 'anvMonoSlam', gh: 0.4 }], [44, { p: 'anvFall', gh: 0 }, 'sine']],
    impulse: [[8, 1400, 0]],
    hits: [{ f: 8, n: 20, box: [-30, -150, 100, 190], dmg: 66, stun: 26, bstun: 14, kb: [240, 0], akb: [160, 760], gb: true, stop: 8, h: 'high', fx: 'anvHeavy', sfx: 'anvHeavy', big: 1, chip: 5 }],
    ev: [[4, 'anvFrostFx']],
    onLand(M, F) {
      spawnProjectile(M, F, M.fighters[1 - F.slot], 'anvOnda', {});
      anvFragSpawn(M, F, F.x + F.face * 34, -40, F.face * 40, -200, 0, 'jsd');
      emit(M, 'mvfx', F, { name: 'anvMonoFx', o: {}, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Catedral do Gelo Eterno', super: true, special: true, freeze: 18,
    desc: 'Ann ergue os braços e chama o gelo das profundezas: o chão congela de parede a parede, quatro garras colossais fecham o rival numa catedral de Gelo Verdadeiro, as rainhas veladas da nave acendem os véus e espinhos perfuram de todos os ângulos. Ela desliza até o monólito, toca com um dedo e a catedral implode.',
    s: 14, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'anvXRaise', gh: 0.3 }, 'o'], [14, { p: 'anvShackle', gh: 0.7 }, 'snap'], [22, 'anvShackle'], [32, { p: 'anvXConduct', gh: 0 }, 'o'], [46, 'ready', 'sine']],
    hits: [{ f: 14, n: 8, box: [-60, -200, 320, 200], dmg: ANV_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'anvRoot', sfx: 'anvRoot', chip: 24, g: 60, big: 2, cine: 'anvCatedral' }],
    ev: [[2, 'anvXCall'], [14, 'anvXFreeze']],
  },
});

// ---------- cinemática do supremo: Catedral do Gelo Eterno ----------
ANV_DEF.anims['cine.anvCatedral'] = {
  k: [
    [0, { p: 'anvShackle', gh: 0.4 }], [12, { p: 'anvXRaise', sq: 0.97 }, 'o'], [24, { p: 'anvXRaise', sq: 1 }, 'sine'],
    // rege as garras que fecham
    ...ANV_X_CLAWS.flatMap(([f], k) => [[f - 8, { p: 'anvXConduct', hF: [54 - k * 4, -30 - k * 6], gh: 0.3 }, 'o'], [f + 2, { p: 'anvXConduct', glow: 1 }, 'snap']]),
    [ANV_X_VEIL, { p: 'anvXRaise', hd: -22 }, 'sine'], [134, { p: 'anvXConduct', glow: 1 }, 'o'],
    ...ANV_X_SPIKES.filter((e, i) => i % 3 === 0).flatMap(([f]) => [[f - 2, { p: 'anvXConduct', hF: [58, -36] }, 'snap'], [f + 6, 'anvXConduct', 'sine']]),
    [ANV_X_GLIDE, { p: 'anvXGlide', gh: 0.4 }, 'o'], [ANV_X_TOUCH - 8, { p: 'anvXGlide', gh: 0.6 }, 'sine'], [ANV_X_TOUCH, { p: 'anvXTouch', gh: 0 }, 'snap'],
    [ANV_X_FINAL, { p: 'anvXTouch', glow: 1 }], [270, { p: 'anvDisdain', glow: 0.4 }, 'o'], [ANV_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.anvCatedral = {
  len: ANV_X_LEN, aAnim: 'cine.anvCatedral',
  vAnim: [[0, 'cineHit'], [24, 'airHit'], [46, 'cineHitLoop'], [140, 'cineSpin'], [170, 'cineHitLoop'], [ANV_X_FINAL - 10, 'airHit']],
  setup(M, A, D) {
    anvInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 300, lim - 300), ax = vx - f * 230;
    emit(M, 'anvXSetup', A, { target: D.slot, cx: vx, side: f, ax });
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [ANV_X_GLIDE, ax, 0], [ANV_X_TOUCH, vx - f * 84, 0, 'sine'], [ANV_X_LEN, vx - f * 92, 0]],
      v: [[0, D.x, D.y], [24, vx, -30, 'o'], [46, vx, -70, 'sine'],
        ...ANV_X_CLAWS.map(([g], k) => [g, vx + f * (k % 2 ? 8 : -8), -80 - k * 10, 'o']),
        [124, vx, -128, 'sine'],
        ...ANV_X_SPIKES.map(([g], k) => [g, vx + f * (k % 2 ? 10 : -10), -128 - (k % 3) * 6, 'o']),
        [ANV_X_FINAL - 1, vx, -124, 'sine']],
    };
  },
  events: [
    [2, 'anvXFloor'], [20, 'anvXRise'],
    ...ANV_X_CLAWS.map(([f], k) => [f - 10, 'anvXClaw', { k }]),
    ...ANV_X_CLAWS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'anvXClaw', sfx: 'anvClaw', big: 1 }]),
    [ANV_X_VEIL, 'anvXVeladas'],
    ...ANV_X_SPIKES.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'anvXSpike', sfx: 'anvSpike', big: 0 }]),
    [ANV_X_GLIDE, 'anvXGlide'], [ANV_X_TOUCH, 'anvXTouch'], [ANV_X_FINAL + 30, 'anvXSettle'],
  ],
  final: { f: ANV_X_FINAL, hit: { dmg: ANV_X_FINAL_DMG, stun: 44, kb: [780, -560], akb: [780, -600], wb: true, stop: 20, h: 'high', fx: 'anvXFinal', sfx: 'anvXFinal', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.76], [44, 'victim', 0.95], [104, 'mid', 0.8], [ANV_X_VEIL, 'mid', 0.66], [138, 'victim', 1.02], [ANV_X_GLIDE, 'mid', 0.9],
    [ANV_X_FINAL, 'victim', 1.24], [282, 'mid', 0.86], [ANV_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// o Fragmento mais perto que está entre a Ann e o rival (a Agulha passa por ele)
function anvFragBetween(F, O) {
  if (!F.anvW || !anvFragCount(F)) return false;
  const W = MoveGoWorld.adopt(F.anvW, ANV_NB, ANV_NJ), q = [0, 0];
  for (let i = 0; i < ANV_FRAGS; i++) {
    if (!F.anvFs[i]) continue;
    anvFragAt(W, i, q);
    if ((q[0] - F.x) * (O.x - q[0]) > 0 && Math.abs(q[0] - O.x) < 260) return true;
  }
  return false;
}
// a vontade de usar a mecânica (probabilidade por quadro livre), medida no equilíbrio (out/multigods/ann/equilibrio.mjs e
// eq-rev-exp.mjs). O Grilhão solto no neutro (shackle) ficou em 0: de perto perdia trocas; ele segue na assinatura e no
// plano. O Trono contra pulo subiu de 0,12 para 0,2 (nível 4, semente 7777 do revisor: 44,6% → 46,9%).
const ANV_AI = { emerge: 0.5, garra: 0.06, needle: 0.08, needle0: 0.02, tomb: 0.04, tomb0: 0.01, throne: 0.2, shackle: 0, vigil: 0.02 };
// A Garra no neutro e a assinatura: com a Garra sob o rival (ou já passada dele), reativa e emenda o Grilhão; a Agulha
// alinhada com um Fragmento; o Mausoléu quando pressionada de perto (melhor com Fragmentos no chão); o Trono contra pulo
function anvAiHook(AI, M, F, O, dist) {
  if (!F.anvFs || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  if (F.meter >= 100 && dist < 260 && R() < 0.06) return IN.SUPER;
  const G = anvGarraOf(M, F);
  if (G && O.y > -80) {
    const under = Math.abs(G.x - O.x) < 70, past = (G.x - O.x) * (O.x - F.x) > 0 && Math.abs(G.x - O.x) < 170;
    if ((under || past) && R() < ANV_AI.emerge) {
      const sf = slotBits(F, 'SF'), sd = slotBits(F, 'SD');
      AI.plan = [{ bits: sf, n: 2 }, { bits: 0, n: 7 }, { bits: sd, n: 3 }, { bits: 0, n: 4 }];
      return sf;
    }
    return undefined;
  }
  if (O.y < -90 && dist < 210 && O.vy > -300 && R() < ANV_AI.throne) return aiPress(AI, F, 'SU');
  const pressed = dist < 160 && (O.st === 'attack' || O.st === 'dash' || O.st === 'run');
  if (pressed && !(F.cd.HD > 0)) {
    if (anvFragCount(F) && R() < ANV_AI.tomb) { AI.plan = [{ bits: IN.HEAVY | IN.DOWN, n: 2 }, { bits: 0, n: 4 }]; return IN.HEAVY | IN.DOWN; }
    if (R() < ANV_AI.tomb0) { AI.plan = [{ bits: IN.HEAVY | IN.DOWN, n: 2 }, { bits: 0, n: 4 }]; return IN.HEAVY | IN.DOWN; }
  }
  if (anvFragBetween(F, O) && dist > 160 && dist < 760 && R() < ANV_AI.needle) return aiPress(AI, F, 'SN');
  if (dist > 220 && dist < 560 && O.y > -60 && R() < ANV_AI.garra) return aiPress(AI, F, 'SF');
  if (dist > 280 && dist < 720 && R() < ANV_AI.needle0) return aiPress(AI, F, 'SN');
  if (dist < 150 && O.y > -10 && R() < ANV_AI.shackle) return aiPress(AI, F, 'SD');
  if (dist < 130 && F.hp < statsOf(F).hp * 0.5 && !(F.cd.SB > 0) && R() < ANV_AI.vigil) return aiPress(AI, F, 'SB');
  return undefined;
}

AI_PLUS.ann = {
  // perto e cutucando: o 'zoner' de longe (keep 300) a deixava recuando devagar (andar 205) e perdia no nível 4
  plan: 'poke', range: 170, keep: 210,
  poke: ['KD', 'K', 'LF', 'KF', 'L1'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'SD', 'HF'], approach: ['HF', 'KF', 'LF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB', 'L1', 'L2', 'LC']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LD', 'LD2', 'LCD']],
  aiHook: anvAiHook,
};
