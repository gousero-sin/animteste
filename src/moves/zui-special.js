// Velho do Jarro — especiais, aéreos e supremo. Cada especial leva o nome de um dos Oito Imortais (folclore chinês, domínio
// público): a Névoa de Lan Caihe (cuspe de aguardente), a Cabaça de Li Tieguai (a cabaça voa no cordão e volta puxando), o Brinde dos
// Imortais (o gole que enche a Embriaguez), Zhang Guolao Monta ao Contrário (anti-aéreo de costas, como quem monta o jumento ao
// contrário), Lü Dongbin Cambaleia (cambaleio que cai do golpe e chuta do chão), o Sopro de Han Xiangzi (névoa do alto) e a Barriga
// de Zhongli (mergulho de barriga). Os outros dois imortais estão nos pesados por direção (zui-plus.js).
// Supremo: Banquete dos Oito Imortais. Ele bebe a cabaça inteira, cospe, e os oito aparecem na névoa: cada um dá um golpe com ele.
'use strict';

const JAR_GOURD_OUT = 14, JAR_GOURD_BACK = 16;    // quadros de ida e de volta da cabaça arremessada
const JAR_GOURD_REACH = 300, JAR_GOURD_REACH_DRUNK = 360;
const JAR_MIST_LIFE = 34;

Object.assign(CHAR_DEFS.zui.poses, jarPoses({
  // névoa: um gole rápido, as bochechas enchem, o corpo vai para trás e cospe para a frente
  jarSipQuick: { hip: [-8, -82], ln: -10, hd: -30, hF: [10, -34], hB: [10, 20], fF: [30, -3], fB: [-32, 0], aux: 3, nk: 1 },
  jarPuff: { hip: [-14, -80], ln: -18, hd: -10, hF: [30, 6], hB: [-4, 18], fF: [32, 0], fB: [-36, 0], aux: 3, nk: 5, glow: 0.4 },
  jarSpit: { hip: [16, -76], ln: 26, hd: -8, hF: [38, 14], hB: [-26, 14], fF: [52, 0], fB: [-40, 0], aux: 3, nk: 5, glow: 1 },
  jarSpitEnd: { hip: [8, -78], ln: 14, hd: 6, hF: [30, 18], hB: [-14, 20], fF: [44, 0], fB: [-38, 0], aux: 3, nk: 1 },
  // cabaça arremessada: gira atrás, solta para a frente e segura o cordão; puxa de volta
  jarThrowW: { hip: [-14, -78], ln: -8, hd: 4, hF: [-26, -24], hB: [22, 10], fF: [34, 0], fB: [-48, 0], aux: 4, pl: 100, pa: 214, nk: 5, glow: 0.4 },
  jarThrowGo: { hip: [24, -72], ln: 26, hd: -6, hF: [64, -20], hB: [-30, 14], fF: [66, 0], fB: [-48, 0], aux: 0, nk: 5, glow: 1 },
  jarThrowHold: { hip: [16, -74], ln: 18, hd: -2, hF: [58, -14], hB: [-24, 16], fF: [58, 0], fB: [-46, 0], aux: 0, nk: 5, glow: 0.6 },
  jarThrowPull: { hip: [-10, -76], ln: -10, hd: 6, hF: [6, 4], hB: [-20, 20], fF: [40, 0], fB: [-50, 0], aux: 0, nk: 5, glow: 0.8 },
  jarCatch: { hip: [-2, -78], ln: 8, hd: 8, hF: [26, -6], hB: [-10, 22], fF: [36, 0], fB: [-38, 0], aux: 3, nk: 1 },
  // o brinde: tira a rolha, ergue a cabaça e bebe de cabeça para trás; limpa a boca com a manga
  jarUncork: { hip: [-6, -80], ln: 10, hd: 16, hF: [22, 10], hB: [16, 6], fF: [30, -2], fB: [-32, 0], aux: 3, nk: 1 },
  jarGulp: { hip: [-10, -82], ln: -16, hd: -42, hF: [8, -40], hB: [-24, 0], fF: [30, 0], fB: [-32, 0], aux: 3, nk: 5 },
  jarGulpB: { hip: [-12, -80], ln: -20, hd: -48, hF: [6, -44], hB: [-28, -6], fF: [30, 0], fB: [-34, 0], aux: 3, nk: 5 },
  jarWipe: { hip: [-4, -80], ln: 12, hd: 14, hF: [30, 16], hB: [4, -16], fF: [30, 0], fB: [-32, 0], aux: 3, nk: 2 },
  // Zhang Guolao: de costas, encolhe e sobe chutando para trás e para o alto
  jarDonkeyW: { hip: [-4, -56], ln: 30, hd: 8, hF: [30, 24], hB: [-12, 28], fF: [34, 0], fB: [-36, 0], aux: 5, nk: 5, turn: 0 },
  jarDonkey: { hip: [-2, -92], ln: 30, hd: 14, hF: [24, 20], hB: [-4, 26], fF: [20, -8], fB: [-96, -110], aux: 5, nk: 5, turn: 1 },
  jarDonkeyTop: { hip: [0, -94], ln: 20, hd: 10, hF: [20, 14], hB: [-8, 22], fF: [16, -24], fB: [-70, -130], aux: 5, nk: 5, turn: 1 },
  // Lü Dongbin: cambaleia para trás e para a frente, de braços soltos, como quem vai cair a qualquer momento
  jarReelA: { hip: [-14, -84], ln: -18, hd: -14, hF: [36, -16], hB: [-40, -24], fF: [26, -6], fB: [-26, 0], aux: 0, nk: 0 },
  jarReelB: { hip: [4, -78], ln: 16, hd: 18, hF: [44, 18], hB: [-20, 30], fF: [30, 0], fB: [-22, -4], aux: 0, nk: 0 },
  jarReelEnd: { hip: [10, -72], ln: 30, hd: 20, hF: [40, 30], hB: [-10, 34], fF: [36, 0], fB: [-30, 0], aux: 0, nk: 0 },
  // ... e cai de lado, por baixo do golpe, e chuta do chão com os dois pés
  jarCounterFall: { hip: [-24, -30], ln: -40, hd: 10, hF: [10, 34], hB: [-40, 28], fF: [30, -36], fB: [16, -44], aux: 5, nk: 5 },
  jarCounterKick: { hip: [-20, -24], ln: -56, hd: 16, hF: [0, 30], hB: [-44, 26], fF: [80, -96], fB: [64, -86], aux: 5, nk: 5 },
  jarCounterRoll: { hip: [0, -56], ln: 30, hd: 8, hF: [32, 26], hB: [-20, 28], fF: [34, 0], fB: [-34, 0], aux: 1, nk: 1 },
  // ---- no ar ----
  jarAirCupW: { hip: [0, -90], ln: -6, hd: 4, hF: [10, -28], hB: [-24, -4], fF: [24, -30], fB: [-14, -14], aux: 1, nk: 1 },
  jarAirCup: { hip: [0, -88], ln: 18, hd: 6, hF: [60, 6], hB: [-30, -4], fF: [20, -36], fB: [-22, -16], aux: 1, nk: 1 },
  jarAirKnW: { hip: [0, -88], ln: 10, hd: 2, hF: [26, -4], hB: [-26, 4], fF: [26, -46], fB: [-6, -30], aux: 1 },
  jarAirKn: { hip: [0, -88], ln: -20, hd: 6, hF: [6, -6], hB: [-30, -8], fF: [90, -22], fB: [-8, -36], aux: 1 },
  jarAirGourdW: { hip: [0, -92], ln: -14, hd: -8, hF: [10, -56], hB: [-10, -20], fF: [22, -30], fB: [-14, -16], aux: 4, pl: 100, pa: -120, nk: 5, glow: 0.5 },
  jarAirGourd: { hip: [0, -86], ln: 30, hd: 10, hF: [54, 20], hB: [-20, 10], fF: [12, -36], fB: [-24, -20], aux: 4, pl: 110, pa: 56, nk: 5, glow: 1 },
  jarAirPuff: { hip: [0, -90], ln: -18, hd: -12, hF: [20, -30], hB: [-20, -10], fF: [22, -30], fB: [-14, -14], aux: 3, nk: 5, glow: 0.5 },
  jarAirSpit: { hip: [0, -90], ln: 26, hd: 22, hF: [34, 16], hB: [-26, 0], fF: [20, -34], fB: [-16, -18], aux: 3, nk: 5, glow: 1 },
  jarAirElbW: { hip: [0, -92], ln: -10, hd: -4, hF: [14, -38], hB: [-22, -22], fF: [22, -32], fB: [-12, -18], aux: 2 },
  jarAirElb: { hip: [0, -88], ln: 30, hd: 14, hF: [26, 16], hB: [-24, -10], fF: [18, -38], fB: [-14, -22], aux: 2 },
  jarAirSmashW: { hip: [0, -94], ln: -10, hd: -12, hF: [6, -58], hB: [-14, -40], fF: [24, -34], fB: [-16, -28], aux: 4, pl: 96, pa: -96, nk: 5, glow: 0.6 },
  jarAirSmash: { hip: [0, -92], ln: 20, hd: 16, hF: [40, 34], hB: [-14, 30], fF: [12, -30], fB: [-12, -26], aux: 4, pl: 110, pa: 88, nk: 5, glow: 1 },
  jarAirStomp: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -24], hB: [-26, -12], fF: [62, 8], fB: [-20, -40], aux: 1 },
  jarBellyW: { hip: [0, -92], ln: -24, hd: -10, hF: [30, -40], hB: [-30, -40], fF: [20, -24], fB: [-20, -20], aux: 5, nk: 5 },
  jarBelly: { hip: [0, -84], ln: 88, hd: -20, hF: [62, -28], hB: [56, 30], fF: [-50, -26], fB: [-60, -10], aux: 5, nk: 5, gh: 0.6 },
  // ---- supremo ----
  jarXGulpAll: { hip: [-12, -84], ln: -24, hd: -56, hF: [4, -50], hB: [-34, -8], fF: [30, 0], fB: [-34, 0], aux: 3, nk: 5 },
  jarXCheeks: { hip: [-16, -80], ln: -16, hd: -8, hF: [26, 10], hB: [-30, 10], fF: [34, 0], fB: [-38, 0], aux: 3, nk: 5, glow: 0.6 },
  jarXSpit: { hip: [20, -76], ln: 30, hd: -10, hF: [36, 18], hB: [-30, 10], fF: [56, 0], fB: [-42, 0], aux: 3, nk: 5, glow: 1 },
  // os oito golpes: quatro de frente e quatro de costas (ele troca de lado a cada um)
  jarXSword: { hip: [20, -74], ln: 26, hd: 0, hF: [66, -30], hB: [-30, 10], fF: [58, 0], fB: [-42, 0], aux: 5, nk: 1, glow: 1 },
  jarXHipBack: { hip: [-30, -76], ln: -22, hd: 10, hF: [34, -10], hB: [6, 30], fF: [30, 0], fB: [-24, 0], aux: 1, nk: 5, glow: 1 },
  jarXMuleBack: { hip: [4, -84], ln: 36, hd: 16, hF: [30, 26], hB: [10, 30], fF: [24, 0], fB: [-104, -60], aux: 5, nk: 5, glow: 1 },
  jarXFan: { hip: [22, -72], ln: 24, hd: -2, hF: [62, -16], hB: [60, 4], fF: [60, 0], fB: [-46, 0], aux: 5, nk: 5, glow: 1 },
  jarXElbowBack: { hip: [-18, -78], ln: -10, hd: 6, hF: [26, 12], hB: [-56, -14], fF: [36, 0], fB: [-30, 0], aux: 2, nk: 2, glow: 1 },
  jarXFlute: { hip: [24, -76], ln: 22, hd: -6, hF: [66, -40], hB: [-22, 18], fF: [60, 0], fB: [-44, 0], aux: 1, nk: 1, glow: 1 },
  jarXBasket: { hip: [-10, -78], ln: -8, hd: 8, hF: [-30, -20], hB: [20, 14], fF: [36, 0], fB: [-40, 0], aux: 4, pl: 140, pa: 186, nk: 5, glow: 1 },
  jarXWhirlA: { hip: [-6, -84], ln: -10, hd: -20, hF: [24, -62], hB: [-24, 10], fF: [34, 0], fB: [-36, 0], aux: 4, pl: 150, pa: -40, nk: 5, glow: 1 },
  jarXWhirlB: { hip: [-8, -84], ln: -12, hd: -22, hF: [20, -64], hB: [-24, 12], fF: [34, 0], fB: [-36, 0], aux: 4, pl: 150, pa: -140, nk: 5, glow: 1 },
  jarXSmash: { hip: [24, -66], ln: 30, hd: 4, hF: [62, -24], hB: [-28, 22], fF: [62, 0], fB: [-46, 0], aux: 4, pl: 160, pa: -36, nk: 5, glow: 1 },
  jarXHicEnd: { hip: [-6, -84], ln: -14, hd: -18, hF: [26, -4], hB: [8, 22], fF: [26, 0], fB: [-30, 0], aux: 3, nk: 5 },
}));

const JAR_SP_AIR = 'jarFall';

// ---------- a névoa ----------
// o cuspe: gasta 8 de embriaguez. Sem aguardente no corpo, sai só um bafo fraco. Bêbado, a névoa pega fogo na ponta, curta
function jarSpitCast(M, F, O, air) {
  const band = jarBand(F), weak = F.jarDrunk < JAR_SPIT_COST;
  if (!weak) jarAddDrunk(M, F, -JAR_SPIT_COST, 'spit');
  spawnProjectile(M, F, O, air ? 'jarAirMist' : 'jarMist', { weak, fire: !weak && band >= 2, band });
}
PROJ.jarMist = {
  life: JAR_MIST_LIFE, hits: 2, rehit: 14, noReflect: true,
  hit: { dmg: 24, stun: 20, bstun: 10, kb: [180, 0], akb: [180, -260], stop: 4, h: 'mid', fx: 'jarMistHit', sfx: 'jarHiss', chip: 2, g: 10, dizzy: 120 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 84; P.y = F.y - 128; P.face = F.face;
    P.vx = F.face * (o.weak ? 460 : 620); P.o.k = o.weak ? 0.5 : 1;
    if (o.weak) P.life = 18;
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, {
      idx: 0, dmg: o.weak ? 10 : 24, stun: o.weak ? 12 : 20, bstun: 10, kb: [180, 0], akb: [180, -260], stop: o.weak ? 2 : 4, h: 'mid',
      fx: 'jarMistHit', sfx: 'jarHiss', chip: 2, g: 10, dizzy: o.weak ? 40 : 120,
    });
    emit(M, 'jarMistNew', F, { id: P.id, weak: !!o.weak, fire: !!o.fire, px: P.x, py: P.y });
  },
  step(M, P) {
    P.vx *= 0.9; P.x += P.vx * DT; P.y += Math.sin(P.t * 0.3) * 0.6;
    // bêbado: a ponta da névoa acende uma vez, curta, e a chama faz mais dano
    if (P.o.fire && P.t === 9) {
      P.hitOverride = Object.assign({}, P.hitOverride, { dmg: P.hitOverride.dmg + 12, fx: 'jarFlare', sfx: 'jarFlare', big: 1 });
      emit(M, 'jarMistFlare', M.fighters[P.owner], { id: P.id, px: P.x, py: P.y });
    }
  },
  box(P) { const w = (70 + P.t * 4) * P.o.k, h = (64 + P.t * 2.4) * P.o.k; return [P.x - w * 0.5, P.y - h * 0.5, w, h]; },
};
// do alto: a névoa desce em diagonal
PROJ.jarAirMist = {
  life: 30, hits: 2, rehit: 14, noReflect: true,
  hit: { dmg: 22, stun: 18, bstun: 9, kb: [160, -60], akb: [160, -240], stop: 4, h: 'high', fx: 'jarMistHit', sfx: 'jarHiss', chip: 2, g: 9, dizzy: 100 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 60; P.y = F.y - 110; P.face = F.face;
    P.vx = F.face * 520; P.vy = 520; P.o.k = o.weak ? 0.5 : 1;
    if (o.weak) P.life = 16;
    if (o.weak) P.hitOverride = Object.assign({}, projHit(P), { dmg: 10, dizzy: 40 });
    emit(M, 'jarMistNew', F, { id: P.id, weak: !!o.weak, fire: false, px: P.x, py: P.y, air: true });
  },
  step(M, P) {
    P.vx *= 0.93; P.vy *= 0.93; P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y > -40) P.y = -40;
  },
  box(P) { const w = (64 + P.t * 3.4) * P.o.k, h = (60 + P.t * 2) * P.o.k; return [P.x - w * 0.5, P.y - h * 0.5, w, h]; },
};

// ---------- a cabaça no cordão ----------
// vai, pára no fim do cordão e volta puxando quem estiver no caminho. Bêbado, vai mais longe e torta (seno fixo: determinístico)
PROJ.jarGourd = {
  life: JAR_GOURD_OUT + JAR_GOURD_BACK, hits: 2, rehit: 10, noReflect: true,
  hit: { dmg: 46, stun: 22, bstun: 12, kb: [360, -120], akb: [320, -320], stop: 7, h: 'mid', fx: 'jarGourdHit', sfx: 'jarGourdBonk', chip: 3, g: 16, big: 1 },
  init(M, P, F, O, o) {
    P.face = F.face; P.o.x0 = F.x + F.face * 70; P.o.y0 = F.y - 116;
    P.x = P.o.x0; P.y = P.o.y0; P.vx = F.face;
    P.o.reach = o.drunk ? JAR_GOURD_REACH_DRUNK : JAR_GOURD_REACH; P.o.wob = o.drunk ? 1 : 0;
    P.o.out = true;
  },
  step(M, P) {
    const F = M.fighters[P.owner], t = P.t;
    // quem segura o cordão apanhou ou largou: a cabaça cai
    if (F.st !== 'attack' || F.mv !== 'SF') { killProj(M, P, 'drop'); return; }
    const wob = P.o.wob * Math.sin(t * 0.8) * 34;
    if (t <= JAR_GOURD_OUT) {
      const u = Ease.o(t / JAR_GOURD_OUT);
      P.x = P.o.x0 + P.face * P.o.reach * u; P.y = P.o.y0 + wob + Math.sin(u * Math.PI) * -26;
      P.vx = P.face;
      if (t === JAR_GOURD_OUT) {
        P.o.out = false; P.o.x1 = P.x; P.o.y1 = P.y; P.hitCD = 0;
        // na volta o cordão puxa: o empurrão é para o lado dele
        P.hitOverride = Object.assign({}, projHit(P), { dmg: 30, stun: 26, kb: [420, -160], akb: [380, -300], fx: 'jarGourdHit', sfx: 'jarGourdBonk' });
        emit(M, 'jarGourdTurn', F, { id: P.id, px: P.x, py: P.y });
      }
      return;
    }
    const u = Ease.i2((t - JAR_GOURD_OUT) / JAR_GOURD_BACK), hx = F.x + F.face * 60, hy = F.y - 112;
    P.x = lerp(P.o.x1, hx, u); P.y = lerp(P.o.y1, hy, u) + wob * (1 - u);
    P.vx = -P.face;
  },
  box(P) { return [P.x - 30, P.y - 34, 60, 64]; },
};

// ---------- a barriga de Zhongli: o pouso solta tremor para os dois lados ----------
PROJ.jarLandShock = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 20, bstun: 10, kb: [300, -420], stop: 5, h: 'low', fx: 'jarThud', sfx: 'jarThud', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 15; return P.face > 0 ? [P.x, -70, r, 70] : [P.x - r, -70, r, 70]; },
};

// ---------- o gole ----------
function jarGulpStep(M, F, f) {
  if (f === 7) F.jarGulped = 0;
  if (f < 8 || f >= 24) return;
  F.jarGulpAt = M.frame;
  F.jarGulped += jarAddDrunk(M, F, JAR_GULP, 'gulp');
}

Object.assign(MOVES.zui, {
  SN: {
    name: 'Névoa de Lan Caihe', s: 14, a: 3, r: 20, special: true,
    desc: 'Um gole rápido e cospe aguardente: a névoa deixa o oponente tonto e lento. Gasta 8 de embriaguez; sóbrio demais, sai só bafo. Bêbado, a ponta acende.',
    anim: [[0, 'ready'], [4, { p: 'jarSipQuick', gh: 0.1 }, 'o'], [9, 'jarPuff', 'o'], [12, { p: 'jarPuff', hip: [-16, -78] }], [14, { p: 'jarSpit', gh: 0.8 }, 'snap'], [19, 'jarSpit'], [26, 'jarSpitEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [14, 120], [18, 0]],
    script(M, F, O, f) { if (f === 14) jarSpitCast(M, F, O, false); },
    ev: [[4, 'jarSipFx'], [9, 'jarPuffFx'], [14, 'jarSpitFx']],
    cancel: ['X'], cw: [14, 26],
  },
  SF: {
    name: 'Cabaça de Li Tieguai', s: 12, a: 2, r: 30, special: true,
    desc: 'Atira a cabaça no cordão, como martelo de meteoro: acerta na ida e, na volta, puxa o oponente para perto. Bêbado, vai mais longe e torta.',
    anim: [[0, 'ready'], [5, { p: 'jarThrowW', gh: 0.2 }, 'o'], [10, { p: 'jarThrowW', pa: 250 }], [12, { p: 'jarThrowGo', gh: 0.9 }, 'snap'], [20, 'jarThrowHold', 'sine'], [27, { p: 'jarThrowHold', hF: [50, -8] }], [34, 'jarThrowPull', 'i2'], [38, 'jarCatch', 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 160], [16, 0], [28, 0], [32, -80], [36, 0]],
    script(M, F, O, f) { if (f === 12) spawnProjectile(M, F, O, 'jarGourd', { drunk: jarBand(F) >= 2 }); },
    ev: [[5, 'jarWhirl'], [12, 'jarThrowFx'], [38, 'jarCatchFx']],
    cancel: ['X'], cw: [36, 44],
  },
  SD: {
    name: 'Brinde dos Imortais', s: 8, a: 18, r: 16, special: true,
    desc: 'Bebe da cabaça: a embriaguez sobe cerca de 37. Não se defende durante o gole; apanhar no meio entorna parte do que bebeu.',
    anim: [[0, 'ready'], [4, { p: 'jarUncork' }, 'o'], [8, { p: 'jarGulp' }, 'o'], [14, 'jarGulpB', 'sine'], [19, 'jarGulp', 'sine'], [24, 'jarGulpB', 'sine'], [28, { p: 'jarWipe' }, 'o'], [34, { p: 'jarWipe', hB: [10, -10] }, 'sine'], [42, 'ready', 'sine']],
    script(M, F, O, f) { jarGulpStep(M, F, f); },
    ev: [[3, 'jarUncorkFx'], [8, 'jarGlug'], [16, 'jarGlug'], [28, 'jarBurp']],
    cancel: ['SN', 'SF', 'X'], cw: [27, 36], whiffCancel: true,
  },
  SU: {
    name: 'Zhang Guolao Monta ao Contrário', s: 6, a: 7, r: 24, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: vira de costas e sobe chutando para trás e para o alto, como o imortal que monta o jumento ao contrário. Invulnerável no começo.',
    anim: [[0, 'ready'], [3, { p: 'jarDonkeyW', gh: 0.2 }, 'o'], [6, { p: 'jarDonkey', gh: 0.9 }, 'snap'], [12, { p: 'jarDonkeyTop', gh: 0.5 }], [22, { p: 'jarFall', turn: 2, gh: 0 }, 'o'], [37, { p: 'jarFall', turn: 2 }, 'sine']],
    inv: [1, 8],
    vel: [[0, 0], [3, 150], [6, 60], [9, 0]],
    impulse: [[6, -1080, 60]],
    hits: [{ f: 6, n: 7, seg: [JAR_HEEL_HIP], pad: 26, dmg: 66, stun: 26, bstun: 13, kb: [60, -1040], akb: [60, -1000], stop: 7, h: 'mid', fx: 'jarSandal', sfx: 'jarSandal', big: 1, chip: 2 }],
    ev: [[3, 'jarDust'], [6, 'jarDonkeyFx']],
    jc: true, cancel: ['X'], cw: [6, 24],
  },
  SB: {
    name: 'Lü Dongbin Cambaleia', s: 3, a: 28, r: 18, special: true, cd: 150,
    desc: 'Cambaleia como quem vai cair. Golpe de perto nessa hora: ele cai por baixo do golpe e chuta do chão com os dois pés. Sem golpe, fica bambo e aberto.',
    anim: [[0, 'ready'], [3, { p: 'jarReelA' }, 'o'], [10, 'jarReelB', 'sine'], [17, 'jarReelA', 'sine'], [24, 'jarReelB', 'sine'], [31, { p: 'jarReelEnd' }, 'o'], [42, { p: 'jarReelEnd', hd: 26 }, 'sine'], [49, 'ready', 'sine']],
    counter: [3, 30], counterMove: 'SBX', counterStay: true, counterInv: 14,
    ev: [[3, 'jarReelFx']],
  },
  // o outro lado do cambaleio: cai por baixo e chuta do chão
  SBX: {
    name: 'Lü Dongbin Cai e Chuta', s: 12, a: 5, r: 24, special: true, hidden: true,
    anim: [[0, { p: 'jarCounterFall', gh: 0.6 }, 'o'], [9, 'jarCounterFall'], [12, { p: 'jarCounterKick', gh: 1 }, 'snap'], [17, 'jarCounterKick'], [28, 'jarCounterRoll', 'o'], [41, 'ready', 'sine']],
    inv: [0, 12],
    noPush: [0, 12],
    hits: [{ f: 12, n: 5, seg: [JAR_LEG_HIP, JAR_HEEL_HIP], pad: 26, dmg: 84, stun: 30, bstun: 16, kb: [180, -1000], akb: [180, -980], stop: 10, h: 'mid', fx: 'jarCounterHit', sfx: 'jarThud', big: 2, unblock: true }],
    ev: [[0, 'jarCounterFx'], [12, 'jarCounterKickFx']],
    cancel: ['X'], cw: [12, 30],
  },

  // ---------- no ar ----------
  JL: {
    name: 'Taça do Alto', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, JAR_SP_AIR], [3, 'jarAirCupW', 'o'], [5, { p: 'jarAirCup', gh: 0.4 }, 'snap'], [9, 'jarAirCup'], [20, JAR_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: JAR_PALM, pad: 18, dmg: 32, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'jarCupHit', sfx: 'jarSlap' }],
    ev: [[5, 'jarFlick']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Sandália Voadora', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, JAR_SP_AIR], [4, 'jarAirKnW', 'o'], [6, { p: 'jarAirKn', gh: 0.5 }, 'snap'], [12, 'jarAirKn'], [24, JAR_SP_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: JAR_LEG_HIP, pad: 20, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'jarSandal', sfx: 'jarSandal' }],
    ev: [[6, 'jarFootArc']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Cabaça Cadente', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, JAR_SP_AIR], [4, { p: 'jarAirGourdW', gh: 0.2 }, 'o'], [9, { p: 'jarAirGourd', gh: 1 }, 'snap'], [17, { p: 'jarAirGourd', gh: 0.3 }], [32, JAR_SP_AIR, 'sine']],
    hits: [{ f: 9, n: 8, seg: JAR_CORD, pad: 26, dmg: 62, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'jarGourdHit', sfx: 'jarGourdBonk', big: 1 }],
    ev: [[4, 'jarWhirl'], [9, 'jarCordArc']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  JS: {
    name: 'Sopro de Han Xiangzi', s: 9, a: 3, r: 18, air: true, special: true, landLag: 8,
    desc: 'No ar: cospe a névoa em diagonal para baixo, como quem toca a flauta do imortal. Deixa tonto. Gasta 8 de embriaguez.',
    anim: [[0, JAR_SP_AIR], [3, { p: 'jarAirPuff', gh: 0.2 }, 'o'], [9, { p: 'jarAirSpit', gh: 0.7 }, 'snap'], [12, 'jarAirSpit'], [29, JAR_SP_AIR, 'sine']],
    impulse: [[9, -180, 40]],
    script(M, F, O, f) { if (f === 9) jarSpitCast(M, F, O, true); },
    ev: [[3, 'jarPuffFx'], [9, 'jarSpitFx']],
  },
  JLD: {
    name: 'Cotovelo Trôpego', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, JAR_SP_AIR], [3, 'jarAirElbW', 'o'], [5, { p: 'jarAirElb', gh: 0.5 }, 'snap'], [9, 'jarAirElb'], [20, JAR_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: JAR_PALM, pad: 22, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'jarThud', sfx: 'jarThud' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // cabaça em mergulho: desce com a cabaça por baixo, e o cordão estala no pouso
  JHD: {
    name: 'Cabaça em Mergulho', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, JAR_SP_AIR], [5, { p: 'jarAirSmashW', gh: 0.3 }, 'o'], [8, { p: 'jarAirSmash', gh: 1 }, 'snap'], [22, { p: 'jarAirSmash', gh: 0.5 }], [34, { p: JAR_SP_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 120]],
    hits: [{ f: 8, n: 14, seg: [JAR_CORD, JAR_LEG], pad: 24, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'jarGourdHit', sfx: 'jarGourdBonk', big: 1 }],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'jarHardLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão de Palha', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, JAR_SP_AIR], [4, { p: 'jarTuck' }, 'o'], [6, { p: 'jarAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'jarAirStomp', gh: 0.4 }], [32, JAR_SP_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: JAR_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'jarSandal', sfx: 'jarSandal' }],
  },
  JSD: {
    name: 'Barriga de Zhongli', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 14,
    desc: 'Mergulha de barriga, como o imortal barrigudo. No pouso, o chão treme para os dois lados.',
    anim: [[0, JAR_SP_AIR], [4, { p: 'jarBellyW', gh: 0.2 }, 'o'], [8, { p: 'jarBelly', gh: 1 }, 'snap'], [20, { p: 'jarBelly', gh: 0.6 }], [32, JAR_SP_AIR, 'sine']],
    impulse: [[8, 1700, 220]],
    hits: [{ f: 8, n: 12, seg: [JAR_BODY, JAR_PALM], pad: 28, dmg: 58, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 8, h: 'high', fx: 'jarThud', sfx: 'jarFlop', big: 1, chip: 3 }],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'jarLandShock', { side: 1 }); spawnProjectile(M, F, O, 'jarLandShock', { side: -1 });
      emit(M, 'mvfx', F, { name: 'jarBellyLand', o: {}, mv: 'JSD' });
    },
  },

  // ---------- supremo ----------
  X: {
    name: 'Banquete dos Oito Imortais', super: true, special: true, freeze: 44,
    desc: 'Bebe a cabaça inteira e cospe: na névoa aparecem os Oito Imortais, e cada um dá um golpe com ele. A embriaguez que ele tinha vira dano extra, e ele termina passado do ponto.',
    s: 40, a: 8, r: 26,
    anim: [
      [0, 'ready'], [8, { p: 'jarXGulpAll' }, 'o'], [30, { p: 'jarXGulpAll', hd: -62 }, 'sine'], [36, { p: 'jarXCheeks' }, 'o'], [40, { p: 'jarXSpit', gh: 0.8 }, 'snap'], [48, 'jarXSpit'], [74, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 40, n: 8, box: [10, -250, 330, 250], dmg: 30, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'jarMistHit', sfx: 'jarHiss', chip: 30, g: 60, big: 2, cine: 'jarBanquet' }],
    ev: [[6, 'jarXDrinkFx'], [40, 'jarXSpitFx']],
  },
});

// ---------- cinemática do supremo: Banquete dos Oito Imortais ----------
const JAR_X_LEN = 336, JAR_X_FINAL = 284;
// os oito: quem é, o golpe dele e de que lado o velho bate (0 do lado de cá, de frente; 1 do outro lado, de costas)
const JAR_IMMORTALS = [
  { id: 'lu', name: 'Lü Dongbin', pose: 'jarXSword', side: 0 },
  { id: 'he', name: 'He Xiangu', pose: 'jarXHipBack', side: 1 },
  { id: 'li', name: 'Li Tieguai', pose: 'jarSwingHit', side: 0 },
  { id: 'zhang', name: 'Zhang Guolao', pose: 'jarXMuleBack', side: 1 },
  { id: 'zhong', name: 'Han Zhongli', pose: 'jarXFan', side: 0 },
  { id: 'cao', name: 'Cao Guojiu', pose: 'jarXElbowBack', side: 1 },
  { id: 'han', name: 'Han Xiangzi', pose: 'jarXFlute', side: 0 },
  { id: 'lan', name: 'Lan Caihe', pose: 'jarXBasket', side: 1 },
];
const JAR_X_STRIKE0 = 104, JAR_X_STRIKE_GAP = 20, JAR_X_STRIKE_DMG = 15;
const jarXStrikeF = i => JAR_X_STRIKE0 + i * JAR_X_STRIKE_GAP;
// onde a vítima está em cada golpe (sobe aos poucos)
const jarXVictimY = i => -Math.min(150, i * 21);

(function jarBuildCineAnim() {
  const k = [
    // bebe tudo de uma vez, enche as bochechas, cospe; soluça e cambaleia enquanto os imortais aparecem
    [0, { p: 'jarXSpit' }], [16, { p: 'jarXHicEnd' }, 'o'], [30, { p: 'jarWobble' }, 'sine'], [46, { p: 'jarWobble', ln: 14, hip: [6, -80] }, 'sine'],
    [62, { p: 'jarXHicEnd', hd: -26 }, 'sine'], [78, { p: 'jarToast' }, 'o'], [92, 'ready', 'sine'],
  ];
  JAR_IMMORTALS.forEach((im, i) => {
    const f = jarXStrikeF(i);
    k.push([f - 12, { p: 'jarTuck', rot: im.side ? 0 : 0 }, 'o'], [f - 4, { p: 'jarCrouch', aux: 1, nk: 1 }, 'o'], [f, { p: im.pose, gh: 1 }, 'snap'], [f + 8, { p: im.pose, gh: 0.3 }]);
  });
  k.push(
    [252, { p: 'jarXWhirlA', gh: 0.6 }, 'o'], [258, 'jarXWhirlB', 'l'], [264, 'jarXWhirlA', 'l'], [270, 'jarXWhirlB', 'l'], [276, 'jarXWhirlA', 'l'], [280, { p: 'jarXWhirlB', hip: [-12, -88] }, 'l'],
    [JAR_X_FINAL, { p: 'jarXSmash', gh: 1 }, 'snap'], [298, { p: 'jarXSmash', gh: 0 }], [308, { p: 'jarXHicEnd' }, 'o'], [322, { p: 'jarSitToast' }, 'i2'], [JAR_X_LEN, { p: 'jarSitToast', hF: [40, -60] }, 'sine'],
  );
  CHAR_DEFS.zui.anims['cine.jarBanquet'] = { k, blend: 2 };
})();

CINE.jarBanquet = {
  len: JAR_X_LEN, aAnim: 'cine.jarBanquet',
  vAnim: [[0, 'jarDizzy'], [JAR_X_STRIKE0 - 2, 'jarTossed'], [250, 'jarDizzy'], [262, 'jarTossed'], [JAR_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    jarInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 260, lim - 300), cx = ax + f * 170;
    // a embriaguez que ele tinha vira dano extra (30% dela); depois ele bebeu tudo e passou do ponto
    const before = A.jarDrunk, extra = Math.round(before * 0.3);
    if (extra > 0) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
    jarAddDrunk(M, A, JAR_MAX, 'banquet');
    emit(M, 'jarBanquet', A, { target: D.slot, extra, before, cx, ax });
    const a = [[0, A.x, 0], [10, ax, 0], [92, ax, 0]], v = [[0, D.x, D.y], [16, cx, 0, 'o'], [JAR_X_STRIKE0 - 14, cx, 0]];
    JAR_IMMORTALS.forEach((im, i) => {
      const fi = jarXStrikeF(i), vy = jarXVictimY(i), vx = cx + f * (i % 2 ? 26 : -26);
      const side = im.side ? 1 : -1, px = vx + f * side * 94;
      // ele salta por cima da vítima para o outro lado a cada golpe
      a.push([fi - 12, lerp(a[a.length - 1][1], vx, 0.5), Math.min(vy - 120, -100), 'o'], [fi - 3, px, vy, 'i2'], [fi + 6, px, vy]);
      v.push([fi - 1, vx, vy], [fi + 6, vx + f * (im.side ? -30 : 30), vy - 14, 'o']);
    });
    a.push([250, ax, 0, 'sine'], [JAR_X_FINAL, ax, 0], [JAR_X_LEN, ax, 0]);
    v.push([256, cx, -130, 'sine'], [JAR_X_FINAL - 1, cx, -150, 'sine']);
    return { a, v };
  },
  events: [
    [2, 'jarXMistHang'], [20, 'jarXHic'], [44, 'jarXDream'], [64, 'jarXCall'],
    ...JAR_IMMORTALS.map((im, i) => [jarXStrikeF(i) - 10, 'jarXAppear', { i }]),
    ...JAR_IMMORTALS.map((im, i) => [jarXStrikeF(i), 'dmg', { dmg: JAR_X_STRIKE_DMG, fx: 'jarImmortalHit', sfx: 'jarImmortal', big: 1 }]),
    ...JAR_IMMORTALS.map((im, i) => [jarXStrikeF(i), 'jarXStrike', { i }]),
    [248, 'jarXToast'], [256, 'jarXWhirl'], [JAR_X_FINAL, 'jarXSmash'], [300, 'jarXSettle'], [318, 'jarXSnore'],
  ],
  final: { f: JAR_X_FINAL, hit: { dmg: 140, stun: 44, kb: [700, 900], akb: [700, 900], gb: true, wb: true, stop: 20, h: 'high', fx: 'jarGourdHuge', sfx: 'jarGourdHuge', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'attacker', 1.25], [44, 'mid', 0.78], [96, 'mid', 0.86], [JAR_X_STRIKE0, 'victim', 1.08], [180, 'mid', 0.9], [244, 'mid', 0.74], [262, 'attacker', 1.06], [JAR_X_FINAL, 'victim', 1.2], [300, 'mid', 0.8], [JAR_X_LEN, 'mid', 1.0]],
};
