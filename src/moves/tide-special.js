// Iara das Marés — especiais, aéreos e supremo. Cada especial mexe na água de verdade: o Jato vira poça onde termina; a Vaga
// empurra a água do chão como crista que viaja na simulação; o Olho-d'Água sobe da poça sob o oponente; a Tromba sobe da água sob
// os pés dela; a Ressaca chama tudo de volta e arrasta quem está dentro; o Mergulho entra numa poça e sai em outra.
// Supremo: Mãe-d'Água. Puxa toda a água, a onda enche a tela, afoga o oponente numa esfera de pressão e desaba em tsunami.
'use strict';

const TDE_VAGA_WEIGHTS = [0.12, 0.22, 0.32, 0.22, 0.12];
const TDE_VAGA_FORCE = 0.065;
const TDE_VAGA_BACK = 11, TDE_VAGA_AHEAD = 5;   // células varridas atrás e à frente dela
const TDE_CREST_MIN = 0.85;                    // crista mais baixa que isto já não bate
const TDE_GEYSER_MIN = 3;                      // volume mínimo em volta do oponente para o gêiser nascer lá
const TDE_POOL_R = 3;                          // o que conta como "sob os pés": sete células, cerca de 290 de largura
const TDE_RECALL_LEN = 150, TDE_RECALL_FLOW = 0.4, TDE_RECALL_DRAIN = 3;
const TDE_DRAG_SPEED = 8.5;                    // arrasto da Ressaca (unidades por quadro)
const TDE_DIVE_MIN = 3;                        // volume perto do pouso para o Mergulho entrar na água

Object.assign(CHAR_DEFS.tide.poses, tdePoses({
  // jato: junta as duas mãos no peito e empurra
  tdeJetW: { hip: [-12, -76], ln: -6, hd: 4, hF: [10, -14], hB: [14, -6], fF: [32, 0], fB: [-46, 0], aux: 1, nk: 1, glow: 0.6 },
  tdeJetGo: { hip: [20, -72], ln: 22, hd: -4, hF: [62, -18], hB: [52, -10], fF: [62, 0], fB: [-46, 0], aux: 6, nk: 1, pl: 60, pa: -4, glow: 1 },
  tdeJetRest: { hip: [10, -76], ln: 12, hd: 0, hF: [44, -4], hB: [30, 4], fF: [50, 0], fB: [-44, 0], aux: 1, nk: 1 },
  // vaga: as mãos baixam até a água, varrem por trás e empurram tudo para a frente
  tdeVagaW: { hip: [-20, -52], ln: 30, hd: 8, hF: [-30, 44], hB: [-46, 36], fF: [30, 0], fB: [-58, 0], aux: 5, nk: 5, glow: 0.6 },
  tdeVagaMid: { hip: [4, -56], ln: 34, hd: 0, hF: [20, 40], hB: [0, 42], fF: [50, 0], fB: [-52, 0], aux: 5, nk: 5, glow: 0.8 },
  tdeVagaGo: { hip: [28, -74], ln: 16, hd: -10, hF: [62, -30], hB: [50, -38], fF: [72, 0], fB: [-52, 0], aux: 5, nk: 5, glow: 1 },
  tdeVagaEnd: { hip: [18, -76], ln: 8, hd: -4, hF: [50, -8], hB: [32, -14], fF: [62, 0], fB: [-48, 0], aux: 1, nk: 1, glow: 0.2 },
  // olho-d'água: pisa, a mão aponta para o chão lá longe e sobe de uma vez
  tdeEyeW: { hip: [-6, -66], ln: 18, hd: 10, hF: [40, 28], hB: [-30, -16], fF: [34, 0], fB: [-38, 0], aux: 2, glow: 0.7 },
  tdeEyeUp: { hip: [6, -86], ln: -4, hd: -14, hF: [52, -44], hB: [-30, 4], fF: [40, 0], fB: [-34, 0], aux: 2, glow: 1 },
  tdeEyeRest: { hip: [2, -82], ln: 2, hd: -4, hF: [44, -14], hB: [-26, 10], fF: [36, 0], fB: [-32, 0], aux: 1 },
  // tromba: gira sobre a própria água e sobe com ela
  tdeTrombaW: { hip: [-2, -50], ln: 24, hd: 8, hF: [26, 34], hB: [-16, 34], fF: [36, 0], fB: [-36, 0], aux: 5, nk: 5, glow: 0.6 },
  tdeTromba: { hip: [0, -92], ln: -8, hd: -20, hF: [34, -56], hB: [-20, -60], fF: [14, -32], fB: [-12, -12], aux: 2, nk: 2, pl: 40, pa: -90, glow: 1 },
  tdeTrombaTop: { hip: [0, -94], ln: -14, hd: -24, hF: [14, -66], hB: [-24, -56], fF: [20, -38], fB: [-16, -22], aux: 2, nk: 2, pl: 30, pa: -90, glow: 0.6 },
  // ressaca: braços abertos para os lados e recolhe, como quem puxa um lençol enorme
  tdeCallW: { hip: [-4, -84], ln: -8, hd: -8, hF: [56, -30], hB: [-56, -28], fF: [32, 0], fB: [-34, 0], aux: 5, nk: 5, glow: 0.8 },
  tdeCallPull: { hip: [-2, -66], ln: 16, hd: 6, hF: [34, 16], hB: [-30, 18], fF: [40, 0], fB: [-42, 0], aux: 1, nk: 1, glow: 1 },
  tdeCallHold: { hip: [0, -60], ln: 20, hd: 8, hF: [18, 22], hB: [-14, 24], fF: [42, 0], fB: [-44, 0], aux: 1, nk: 1, glow: 1 },
  tdeCallHit: { hip: [12, -80], ln: 8, hd: -8, hF: [54, -34], hB: [40, -40], fF: [50, 0], fB: [-44, 0], aux: 5, nk: 5, glow: 1 },
  // ---- no ar ----
  tdeAirSlapW: { hip: [0, -90], ln: -6, hd: 4, hF: [8, -26], hB: [-24, -6], fF: [24, -30], fB: [-14, -14], aux: 1 },
  tdeAirSlap: { hip: [0, -88], ln: 18, hd: 6, hF: [62, 2], hB: [-30, -6], fF: [20, -36], fB: [-22, -16], aux: 5 },
  tdeAirKnW: { hip: [0, -88], ln: 10, hd: 2, hF: [24, 2], hB: [-26, 4], fF: [26, -46], fB: [-6, -30] },
  tdeAirKn: { hip: [0, -88], ln: -20, hd: 4, hF: [4, -2], hB: [-30, -8], fF: [88, -24], fB: [-8, -36] },
  tdeAirGlobeW: { hip: [0, -92], ln: -14, hd: -8, hF: [10, -60], hB: [-10, -58], fF: [22, -30], fB: [-14, -16], aux: 4, nk: 1, pl: 16, pa: -90, glow: 0.5 },
  tdeAirGlobe: { hip: [0, -86], ln: 34, hd: 10, hF: [54, 32], hB: [40, 38], fF: [10, -36], fB: [-24, -20], aux: 4, nk: 1, pl: 36, pa: 40, glow: 1 },
  tdeAirRainW: { hip: [0, -90], ln: -18, hd: -14, hF: [24, -58], hB: [-24, -56], fF: [22, -30], fB: [-14, -14], aux: 1, nk: 1, glow: 0.8 },
  tdeAirRain: { hip: [0, -92], ln: 10, hd: 6, hF: [50, 12], hB: [-46, 8], fF: [22, -34], fB: [-16, -18], aux: 5, nk: 5, glow: 1 },
  tdeAirElbW: { hip: [0, -92], ln: -10, hd: -4, hF: [12, -40], hB: [-22, -22], fF: [22, -32], fB: [-12, -18], aux: 1 },
  tdeAirElb: { hip: [0, -88], ln: 26, hd: 12, hF: [44, 26], hB: [-24, -10], fF: [18, -38], fB: [-14, -22], aux: 2, pl: 44, pa: 60 },
  tdeAirFallW: { hip: [0, -94], ln: -8, hd: -10, hF: [14, -60], hB: [-14, -58], fF: [24, -34], fB: [-16, -28], aux: 5, nk: 5, glow: 0.6 },
  tdeAirFall: { hip: [0, -92], ln: 14, hd: 14, hF: [30, 46], hB: [-14, 46], fF: [12, -30], fB: [-12, -26], aux: 5, nk: 5, glow: 1 },
  tdeAirStomp: { hip: [0, -88], ln: -30, hd: 14, hF: [-4, -22], hB: [-26, -12], fF: [62, 8], fB: [-20, -40] },
  tdeDiveW: { hip: [0, -92], ln: 36, hd: 16, hF: [50, 8], hB: [40, 14], fF: [-10, -50], fB: [-26, -44], glow: 0.6 },
  tdeDive: { hip: [0, -90], ln: 74, hd: 24, hF: [58, 34], hB: [46, 42], fF: [-34, -56], fB: [-46, -46], aux: 2, nk: 2, glow: 1, gh: 0.8 },
  tdeSunk: { hip: [0, -22], ln: 40, hd: 20, hF: [24, 40], hB: [-8, 40], fF: [20, 0], fB: [-20, 0], vis: 0.02 },
  tdeBurstUp: { hip: [6, -90], ln: -6, hd: -18, hF: [54, -44], hB: [-28, -30], fF: [36, 0], fB: [-30, 0], aux: 2, pl: 52, pa: -76, glow: 1 },
  // ---- supremo ----
  tdeXCall: { hip: [-2, -80], ln: -6, hd: -16, hF: [46, -44], hB: [-46, -44], fF: [36, 0], fB: [-36, 0], aux: 1, nk: 1, glow: 1 },
  tdeXPalm: { hip: [12, -76], ln: 14, hd: -8, hF: [62, -24], hB: [-44, -40], fF: [54, 0], fB: [-44, 0], aux: 5, nk: 1, glow: 1 },
  tdeXRide: { hip: [0, -88], ln: -8, hd: -20, hF: [52, -48], hB: [-52, -46], fF: [24, -6], fB: [-22, 0], aux: 1, nk: 1, glow: 1 },
  tdeXFloat: { hip: [0, -86], ln: 8, hd: 0, hF: [58, -18], hB: [-38, 8], fF: [14, -18], fB: [-22, -8], aux: 1, nk: 0, glow: 0.8 },
  tdeXSqueeze: { hip: [0, -86], ln: 14, hd: 6, hF: [54, 2], hB: [46, 8], fF: [14, -20], fB: [-20, -10], aux: 1, nk: 1, glow: 1 },
  tdeXRelease: { hip: [0, -92], ln: -16, hd: -22, hF: [50, -52], hB: [-50, -52], fF: [20, -14], fB: [-18, -4], aux: 5, nk: 5, glow: 1 },
}));

const TDE_SP_AIR = 'tdeFall';

// ---------- a vaga ----------
// varre a água atrás e em volta dela e empilha como crista à frente, já correndo. O projétil só segue a crista e bate
function tdeVagaCast(M, F, O) {
  const d = F.face, c = tdeCell(F.x), h = F.tdeFloor;
  let V = 0;
  for (let k = -TDE_VAGA_BACK; k <= TDE_VAGA_AHEAD; k++) {
    const i = c + d * k;
    if (i < 0 || i >= TDE_CELLS) continue;
    V += h[i]; h[i] = 0;
  }
  if (V < TDE_VAGA_MIN) {
    if (V > 0) tdeAddFloor(F, F.x + d * 70, V);
    spawnProjectile(M, F, O, 'tdeSpray', {});
    emit(M, 'tdeVagaEnd', F, { v: V, spray: true, px: F.x + d * 70 });
    return;
  }
  const c0 = clamp(tdeCell(F.x + d * 96), 2, TDE_CELLS - 3);
  TDE_VAGA_WEIGHTS.forEach((w, k) => { h[c0 + k - 2] += V * w; });
  for (let k = -2; k <= 1; k++) {
    const e = d > 0 ? c0 + k : c0 - k - 1;
    if (e >= 0 && e < TDE_CELLS - 1) F.tdeFlux[e] = d * Math.min(2.2, V * 0.05);
  }
  spawnProjectile(M, F, O, 'tdeCrest', { v: V, dir: d, c: c0 });
}
const tdeVagaDmg = V => Math.round(clamp(18 + V * 1.5, 18, 132));

// a crista: acompanha o pico na própria simulação e continua empurrando a água até a parede; na volta, vai solta
PROJ.tdeCrest = {
  life: 190, hits: 1, noClash: true, noReflect: true, pierce: true, rehit: 60,
  hit: { dmg: 30, stun: 26, bstun: 16, kb: [520, -240], akb: [520, -320], stop: 8, h: 'low', fx: 'tdeWaveHit', sfx: 'tdeSplashBig', chip: 3, g: 18, big: 1 },
  init(M, P, F, O, o) {
    P.x = tdeCellX(o.c); P.y = 0; P.face = o.dir; P.vx = o.dir;
    const V = o.v, dmg = tdeVagaDmg(V), big = V >= 30 ? 2 : 1;
    P.o.h = V * 0.2;
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, {
      idx: 0, dmg, stun: 26 + Math.round(V * 0.16), bstun: 14 + Math.round(V * 0.1), kb: [420 + V * 9, -220 - V * 4], akb: [420 + V * 9, -320 - V * 4], stop: V >= 30 ? 11 : 8, wb: V >= 30,
      h: 'low', fx: V >= 30 ? 'tdeWaveHuge' : 'tdeWaveHit', sfx: 'tdeSplashBig', chip: 3 + Math.round(V * 0.1), g: 12 + Math.round(V * 0.5), big,
    });
    emit(M, 'tdeVaga', F, { id: P.id, v: V, dir: o.dir, px: P.x });
  },
  active(P) { return P.o.h >= TDE_CREST_MIN; },
  step(M, P) {
    const F = M.fighters[P.owner], h = F.tdeFloor;
    // o pico mais alto logo à frente do último ponto (a crista nunca anda para trás, salvo depois de bater na parede)
    let best = P.o.c, bh = -1;
    for (let k = -1; k <= 3; k++) {
      const i = clamp(P.o.c + P.o.dir * k, 0, TDE_CELLS - 1);
      if (h[i] > bh) { bh = h[i]; best = i; }
    }
    P.o.c = best; P.o.h = bh;
    P.x = lerp(P.x, tdeCellX(best), 0.5);
    const atWall = best <= 0 || best >= TDE_CELLS - 1;
    if (atWall && !P.o.bounced) {
      P.o.bounced = true; P.o.dir = -P.o.dir; P.vx = P.o.dir; P.face = P.o.dir;
      emit(M, 'tdeWaveWall', F, { px: P.x, h: bh });
      return;
    }
    if (!P.o.bounced) tdeForce(F, best, P.o.dir, TDE_VAGA_FORCE, 2, 0);
    if (bh < TDE_CREST_MIN * 0.7 && P.t > 8) killProj(M, P, 'calm');
  },
  box(P) { const H = 60 + P.o.h * TDE_PX; return [P.x - 58, -H, 116, H + 10]; },
};
// quase seca: um borrifo curto na cara
PROJ.tdeSpray = {
  life: 12, hits: 1, noClash: true,
  hit: { dmg: 14, stun: 14, bstun: 8, kb: [120, 0], stop: 3, h: 'mid', fx: 'tdeSlap', sfx: 'tdeSlap', chip: 0, g: 4 },
  init(M, P, F) { P.x = F.x + F.face * 96; P.y = F.y - 70; P.face = F.face; },
  box(P) { return [P.x - 48, P.y - 40, 96, 80]; },
};

// ---------- jato e chuva ----------
PROJ.tdeJet = {
  life: 62, hits: 1, rehit: 22,
  hit: { dmg: 46, stun: 24, bstun: 12, kb: [320, -100], akb: [320, -300], stop: 6, h: 'mid', fx: 'tdeJetHit', sfx: 'tdeJetHit', chip: 3, g: 14 },
  init(M, P, F) {
    P.x = F.x + F.face * 96; P.y = F.y - 118; P.face = F.face;
    P.vx = F.face * 1020; P.vy = -60;
    tdeReserve(F, P, TDE_JET_COST);
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT; P.vy += 620 * DT;
    if (P.y >= -8) { P.y = -8; killProj(M, P, 'floor'); }
  },
  box(P) { return [P.x - 36, P.y - 24, 72, 48]; },
};
const TDE_RAIN_AMT = TDE_RAIN_COST / 5;
PROJ.tdeRainDrop = {
  life: 110, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 18, stun: 16, bstun: 8, kb: [60, -80], akb: [60, -200], stop: 3, h: 'high', fx: 'tdeDropHit', sfx: 'tdeDrip', chip: 2, g: 8 },
  init(M, P, F, O, o) {
    const lim = tdeLim();
    P.x = clamp(O.x + (o.i - 2) * 74 + F.face * 30, -lim, lim); P.y = -560 - Math.abs(o.i - 2) * 80 - (o.i % 2) * 60;
    P.vy = 700; P.face = F.face;
    tdeReserve(F, P, TDE_RAIN_AMT);
  },
  step(M, P) {
    P.y += P.vy * DT; P.vy += 900 * DT;
    if (P.y >= -6) { P.y = -6; killProj(M, P, 'floor'); }
  },
  box(P) { return [P.x - 24, P.y - 40, 48, 70]; },
};

// ---------- o olho-d'água ----------
// nasce sob o oponente se houver água lá; junta a água vizinha numa corcova e explode para cima. Sem água, sai colado nela
function tdeGeyserCast(M, F, O) {
  const V = tdeVolumeAt(F, O.x, TDE_POOL_R);
  if (V >= TDE_GEYSER_MIN) {
    // junta a água vizinha numa corcova: é daí que ela explode
    tdeAddFloor(F, O.x, tdeTakeFloor(F, O.x, TDE_POOL_R, V));
    spawnProjectile(M, F, O, 'tdeGeyser', { at: O.x, v: V });
  } else {
    const x = clamp(F.x + F.face * 112, -tdeLim(), tdeLim());
    tdeSpend(M, F, x, 6, 'geyser');
    spawnProjectile(M, F, O, 'tdeGeyser', { at: x, v: 0 });
  }
}
const tdeGeyserDmg = V => Math.round(V < TDE_GEYSER_MIN ? 24 : clamp(26 + V * 3.4, 30, 124));
PROJ.tdeGeyser = {
  life: 40, hits: 1, noClash: true, noReflect: true, rehit: 90,
  hit: { dmg: 30, stun: 30, bstun: 14, kb: [30, -1040], akb: [30, -1000], stop: 8, h: 'mid', fx: 'tdeGeyserHit', sfx: 'tdeGeyser', big: 1, chip: 3, g: 18, jp: 0 },
  init(M, P, F, O, o) {
    P.x = o.at; P.y = 0; P.o.k = clamp(o.v / 24, 0.3, 1);
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, {
      idx: 0, dmg: tdeGeyserDmg(o.v), stun: 30, bstun: 14, kb: [30, -640 - P.o.k * 480], akb: [30, -600 - P.o.k * 480], stop: 6 + Math.round(P.o.k * 5), h: 'mid',
      fx: P.o.k >= 0.7 ? 'tdeGeyserBig' : 'tdeGeyserHit', sfx: 'tdeGeyser', big: P.o.k >= 0.7 ? 2 : 1, chip: 3, g: 18, jp: 0,
    });
    emit(M, 'tdeGeyserNew', F, { id: P.id, px: P.x, k: P.o.k, weak: o.v < TDE_GEYSER_MIN });
  },
  active(P) { return P.t >= 9 && P.t < 24; },
  box(P) { const H = 120 + P.o.k * 180, W = 42 + P.o.k * 26; return [P.x - W, -H, W * 2, H]; },
};

// ---------- a tromba ----------
function tdeTrombaCast(M, F, O) {
  let V = tdeVolumeAt(F, F.x, TDE_POOL_R);
  if (V < 8) V += tdeSpend(M, F, F.x, 8 - V, 'tromba');
  F.tdeSuck = V;
  F.vy = -clamp(1000 + V * 14, 1000, 1420);
  spawnProjectile(M, F, O, 'tdeTromba', { v: V });
}
PROJ.tdeTromba = {
  life: 26, hits: 1, noClash: true, noReflect: true, rehit: 90,
  hit: { dmg: 30, stun: 28, bstun: 14, kb: [40, -1000], akb: [40, -1000], stop: 8, h: 'mid', fx: 'tdeGeyserHit', sfx: 'tdeSpout', big: 1, chip: 3, g: 16, jp: 0 },
  init(M, P, F, O, o) {
    P.x = F.x + F.face * 30; P.y = 0; P.face = F.face; P.o.dx = F.face * 30; P.o.k = clamp(o.v / 22, 0.25, 1);
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, {
      idx: 0, dmg: Math.round(clamp(24 + o.v * 3, 30, 104)), stun: 30, bstun: 14, kb: [50, -1080], akb: [50, -1060], stop: 8, h: 'mid',
      fx: P.o.k >= 0.7 ? 'tdeGeyserBig' : 'tdeGeyserHit', sfx: 'tdeSpout', big: P.o.k >= 0.7 ? 2 : 1, chip: 3, g: 16, jp: 0,
    });
    emit(M, 'tdeTrombaNew', F, { id: P.id, px: P.x, k: P.o.k });
  },
  step(M, P) { const F = M.fighters[P.owner]; P.x = lerp(P.x, F.x + P.o.dx, 0.5); P.o.top = F.y - 150; },
  box(P) { const top = Math.min(P.o.top === undefined ? -200 : P.o.top, -200), W = 62 + P.o.k * 22; return [P.x - W, top, W * 2, -top]; },
};

// ---------- a ressaca ----------
function tdeRecallStart(M, F) {
  F.tdeRecallT = TDE_RECALL_LEN; F.tdeRecallN = 0; F.tdeRecallHit = false; F.tdeDragged = 0;
  emit(M, 'tdeRecall', F, { n: tdeFloorSum(F) });
}
function tdeRecallStep(M, F, O) {
  // apanhou: a corrente solta, e a água fica onde estiver
  if (TDE_HELD_ST.has(F.st) || F.st === 'gbreak' || F.st === 'ko' || F.st === 'down') { F.tdeRecallT = 0; emit(M, 'tdeRecallEnd', F, { n: F.tdeRecallN, cut: true }); return; }
  F.tdeRecallT--;
  const h = F.tdeFloor, q = F.tdeFlux, c = tdeCell(F.x);
  for (let e = 0; e < TDE_CELLS - 1; e++) {
    const dir = e < c ? 1 : -1, up = dir > 0 ? h[e] : h[e + 1];
    q[e] = lerp(q[e], dir * up * TDE_RECALL_FLOW, 0.6);
  }
  for (let i = Math.max(0, c - 1); i <= Math.min(TDE_CELLS - 1, c + 1); i++) {
    const t = Math.min(h[i], TDE_RECALL_DRAIN);
    h[i] -= t; F.tdeHeld += t; F.tdeRecallN += t;
  }
  // arrasta quem está na água, mais depressa na funda
  const d = tdeDepthAt(F, O.x), gap = O.x - F.x;
  const draggable = O.y > -8 && !isInvulnerable(O) && O.st !== 'cineVictim' && O.st !== 'grabbed';
  if (draggable && d > 0.12 && Math.abs(gap) > 84) {
    const step = TDE_DRAG_SPEED * clamp(0.45 + d * 0.4, 0.45, 1.3);
    O.x = clamp(O.x - sgn(gap) * step, -tdeLim(), tdeLim());
    F.tdeDragged += step;
  }
  // chegou: a água que arrastou bate junto
  if (!F.tdeRecallHit && F.mv === 'SB' && F.tdeDragged > 30 && Math.abs(O.x - F.x) < 128) {
    F.tdeRecallHit = true;
    spawnProjectile(M, F, O, 'tdeUndertow', { n: F.tdeRecallN });
    emit(M, 'tdeRecallStrike', F, { target: O.slot, px: O.x, n: F.tdeRecallN });
  }
  if (F.tdeRecallT === 0) emit(M, 'tdeRecallEnd', F, { n: F.tdeRecallN });
}

// o tranco da Ressaca: a água que arrastou bate junto, um projétil de verdade para o motor tratar bloqueio, aparo e barreiras
PROJ.tdeUndertow = {
  life: 5, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 30, stun: 30, bstun: 16, kb: [120, -760], akb: [120, -760], stop: 10, h: 'low', fx: 'tdeWaveHuge', sfx: 'tdeSplashBig', big: 2, chip: 4, g: 24, jp: 0 },
  init(M, P, F, O, o) {
    P.x = O.x; P.y = 0; P.face = sgn(F.x - O.x) || F.face; P.vx = P.face;
    P.hitOverride = Object.assign({}, HIT_DEFAULTS, projHit(P), { dmg: Math.round(clamp(30 + o.n * 0.55, 30, 96)) });
  },
  step() {},
  box(P) { return [P.x - 80, -210, 160, 210]; },
};

// a cortina: uma parede d'água que segura golpes e projéteis e desaba em poça
PROJ.tdeCurtain = {
  life: 150, hits: 1, solid: true, wallHp: 2, noReflect: true, limit: 1,
  hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F, O) {
    const lim = tdeLim() - 30;
    P.x = clamp(F.x + F.face * 150, -lim, lim); P.y = 0; P.face = F.face;
    tdeReserve(F, P, TDE_CURTAIN_COST);
    emit(M, 'tdeCurtainNew', F, { id: P.id, px: P.x });
    void O;
  },
  box(P) { return [P.x - 26, -240, 52, 240]; },
};

// ---------- o supremo: a água do palco inteiro volta e depois cai ----------
function tdeFloodRelease(M, F, O) {
  if (M.cine) return;
  F.tdeFlood = 0;
  const n = F.tdeHeld, x = O.x, wave = n * 0.25, even = (n - wave) / TDE_CELLS;
  F.tdeHeld = 0;
  F.tdeFlux.fill(0);
  for (let i = 0; i < TDE_CELLS; i++) F.tdeFloor[i] += even;
  tdeAddFloor(F, x, wave);
  emit(M, 'tdeFlooded', F, { n, px: x });
}

// ---------- o mergulho ----------
function tdeDiveLand(M, F, O) {
  if (tdeVolumeAt(F, F.x, 3) >= TDE_DIVE_MIN) { emit(M, 'tdeDiveIn', F, { px: F.x }); startMove(M, F, 'SR', 0); return; }
  emit(M, 'tdeDiveDry', F, { px: F.x });
  void O;
}
// sobe na célula molhada mais perto do oponente (ao lado dele, nunca dentro dele)
function tdeSurfaceAt(M, F, O) {
  const c0 = tdeCell(O.x), h = F.tdeFloor, lim = tdeLim();
  let x = F.x;
  for (let k = 0; k < TDE_CELLS; k++) {
    const pick = [c0 - k, c0 + k].filter(i => i >= 0 && i < TDE_CELLS && h[i] >= 0.35);
    if (pick.length) { x = tdeCellX(pick.length > 1 && Math.abs(tdeCellX(pick[0]) - F.x) > Math.abs(tdeCellX(pick[1]) - F.x) ? pick[1] : pick[0]); break; }
  }
  if (Math.abs(x - O.x) < 70) x = O.x + (x >= O.x ? 1 : -1) * 70;
  F.x = clamp(x, -lim, lim);
  F.face = sgn(O.x - F.x) || F.face;
  emit(M, 'tdeDiveOut', F, { px: F.x });
}

Object.assign(MOVES.tide, {
  SN: {
    name: 'Jato', s: 12, a: 3, r: 22, special: true, water: TDE_JET_COST,
    desc: "Gasta 12 de água. Um jato reto que vira poça onde termina. Sem água na mão, não sai.",
    anim: [[0, 'ready'], [6, { p: 'tdeJetW', gh: 0.2 }, 'o'], [10, { p: 'tdeJetW', hip: [-14, -74] }], [12, { p: 'tdeJetGo', gh: 0.8 }, 'snap'], [16, 'tdeJetGo'], [24, 'tdeJetRest', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, -120], [16, 0]],
    proj: [[12, 'tdeJet']],
    ev: [[6, 'tdeGather'], [12, 'tdeJetFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Vaga', s: 14, a: 6, r: 22, special: true,
    desc: 'Empurra a água do chão atrás e à volta dela como uma crista que viaja e bate na parede. Dano e tamanho vêm do volume empurrado. Quase seca, é só um borrifo.',
    anim: [[0, 'ready'], [5, { p: 'tdeVagaW', gh: 0.2 }, 'o'], [11, { p: 'tdeVagaMid', gh: 0.5 }, 'i2'], [14, { p: 'tdeVagaGo', gh: 1 }, 'snap'], [20, 'tdeVagaGo'], [28, { p: 'tdeVagaEnd', gh: 0.2 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [6, -60], [11, 220], [15, 300], [20, 0]],
    ev: [[5, 'tdeSweepBack']],
    script(M, F, O, f) { if (f === 14) tdeVagaCast(M, F, O); },
    cancel: ['X'], cw: [14, 28], whiffCancel: true,
  },
  SD: {
    name: "Olho-d'Água", s: 14, a: 2, r: 22, special: true,
    desc: 'Gêiser sob o oponente, com dano pelo volume que há onde ele pisa. Sem água lá, sai colado nela e fraco.',
    anim: [[0, 'ready'], [6, { p: 'tdeEyeW', gh: 0.2 }, 'o'], [12, { p: 'tdeEyeW', hF: [44, 34] }], [14, { p: 'tdeEyeUp', gh: 0.8 }, 'snap'], [18, 'tdeEyeUp'], [26, 'tdeEyeRest', 'o'], [38, 'ready', 'sine']],
    ev: [[6, 'tdeFloorDip']],
    script(M, F, O, f) { if (f === 14) tdeGeyserCast(M, F, O); },
    cancel: ['X'], cw: [14, 24], whiffCancel: true,
  },
  SU: {
    name: 'Tromba', s: 7, a: 6, r: 24, special: true, landEnds: true, landLag: 8,
    desc: 'Anti-aéreo: sobe com a água sob os pés dela, invulnerável no começo. Quanto mais funda a poça, mais alto e mais forte.',
    anim: [[0, 'ready'], [3, { p: 'tdeTrombaW', gh: 0.2 }, 'o'], [7, { p: 'tdeTromba', gh: 0.9 }, 'snap'], [13, { p: 'tdeTrombaTop', gh: 0.5 }], [25, { p: 'tdeFall', gh: 0 }, 'o'], [37, 'tdeFall', 'sine']],
    inv: [1, 8],
    vel: [[0, 0], [3, 170], [7, 40], [9, 0]],
    hits: [{ f: 7, n: 6, seg: TDE_WHIP, pad: 24, dmg: 34, stun: 26, bstun: 13, kb: [50, -860], akb: [50, -820], stop: 6, h: 'mid', fx: 'tdeSplash', sfx: 'tdeSpout', chip: 2 }],
    ev: [[3, 'tdeFloorDip']],
    script(M, F, O, f) { if (f === 7) tdeTrombaCast(M, F, O); },
    jc: true, cancel: ['X'], cw: [7, 24],
  },
  SB: {
    name: 'Ressaca', s: 10, a: 44, r: 18, special: true, cd: 210,
    desc: 'Chama toda a água de volta. O fluxo corre pelo chão até ela, enche o reservatório e arrasta quem estiver dentro, com um acerto ao chegar. Apanhar corta o fluxo.',
    anim: [
      [0, 'ready'], [6, { p: 'tdeCallW', gh: 0.2 }, 'o'], [10, { p: 'tdeCallW', hip: [-6, -88] }], [18, { p: 'tdeCallPull', gh: 0.3 }, 'io'], [40, 'tdeCallHold', 'sine'],
      [54, { p: 'tdeCallHit', gh: 0.7 }, 'o'], [62, { p: 'tdeCallHit', gh: 0 }], [72, 'ready', 'sine'],
    ],
    noPush: [10, 54],
    script(M, F, O, f) { if (f === 10) tdeRecallStart(M, F); },
    ev: [[6, 'tdeGather'], [54, 'tdeRecallFlourish']],
    cancel: ['X'], cw: [54, 62], whiffCancel: true,
  },

  // ---------- no ar ----------
  JL: {
    name: 'Tapa de Cima', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, TDE_SP_AIR], [3, 'tdeAirSlapW', 'o'], [5, { p: 'tdeAirSlap', gh: 0.4 }, 'snap'], [9, 'tdeAirSlap'], [20, TDE_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: TDE_PALM, pad: 18, dmg: 32, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    ev: [[5, 'tdeFlick']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Espuma', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, TDE_SP_AIR], [4, 'tdeAirKnW', 'o'], [6, { p: 'tdeAirKn', gh: 0.5 }, 'snap'], [12, 'tdeAirKn'], [24, TDE_SP_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: TDE_LEG_HIP, pad: 20, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'tdeKick', sfx: 'tdeKick' }],
    ev: [[6, 'tdeFootArc']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Globo que Cai', s: 9, a: 8, r: 15, air: true, landLag: 9,
    anim: [[0, TDE_SP_AIR], [4, { p: 'tdeAirGlobeW', gh: 0.2 }, 'o'], [9, { p: 'tdeAirGlobe', gh: 1 }, 'snap'], [17, { p: 'tdeAirGlobe', gh: 0.3 }], [32, TDE_SP_AIR, 'sine']],
    hits: [{ f: 9, n: 8, seg: TDE_WHIP, pad: 26, dmg: 62, stun: 22, kb: [240, -220], akb: [200, 900], gb: true, stop: 8, h: 'high', fx: 'tdeSplashBig', sfx: 'tdeSplashBig', big: 1, spill: 4 }],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  JS: {
    name: 'Chuva de Gotas', s: 9, a: 3, r: 18, air: true, special: true, landLag: 8, water: TDE_RAIN_COST,
    desc: 'Gasta 15 de água. Joga os globos para o alto e chove sobre o oponente: cinco gotas pesadas, cada uma vira poça onde cai.',
    anim: [[0, TDE_SP_AIR], [4, { p: 'tdeAirRainW', gh: 0.2 }, 'o'], [9, { p: 'tdeAirRain', gh: 0.7 }, 'snap'], [12, 'tdeAirRain'], [29, TDE_SP_AIR, 'sine']],
    impulse: [[9, -160, 80]],
    ev: [[4, 'tdeGather'], [9, 'tdeRainFx']],
    script(M, F, O, f) { if (f === 9) for (let i = 0; i < 5; i++) spawnProjectile(M, F, O, 'tdeRainDrop', { i }); },
  },
  JLD: {
    name: 'Cotovelo de Gota', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, TDE_SP_AIR], [3, 'tdeAirElbW', 'o'], [5, { p: 'tdeAirElb', gh: 0.5 }, 'snap'], [9, 'tdeAirElb'], [20, TDE_SP_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: TDE_WHIP, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'tdeSlap', sfx: 'tdeSlap' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  // queda de cachoeira: cai de mãos abertas e o pouso espirra para os dois lados
  JHD: {
    name: 'Queda de Cachoeira', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, TDE_SP_AIR], [5, { p: 'tdeAirFallW', gh: 0.3 }, 'o'], [8, { p: 'tdeAirFall', gh: 1 }, 'snap'], [22, { p: 'tdeAirFall', gh: 0.5 }], [34, { p: TDE_SP_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 120]],
    hits: [{ f: 8, n: 14, seg: [TDE_WHIP, TDE_LEG], pad: 22, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'tdeSplashBig', sfx: 'tdeSplashBig', big: 1, spill: 4 }],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'tdeLandWave', { side: 1 }); spawnProjectile(M, F, O, 'tdeLandWave', { side: -1 }); emit(M, 'mvfx', F, { name: 'tdeHardLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisada de Espuma', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, TDE_SP_AIR], [4, { p: 'tdeTuck' }, 'o'], [6, { p: 'tdeAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'tdeAirStomp', gh: 0.4 }], [32, TDE_SP_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: TDE_LEG, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'tdeKick', sfx: 'tdeKick' }],
  },
  JSD: {
    name: 'Mergulho', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Mergulha de cabeça. Se cair na água, some na poça e reaparece na água mais perto do oponente, subindo com um gêiser. No chão seco, só bate a cara.',
    anim: [[0, TDE_SP_AIR], [4, { p: 'tdeDiveW', gh: 0.2 }, 'o'], [8, { p: 'tdeDive', gh: 1 }, 'snap'], [20, { p: 'tdeDive', gh: 0.6 }], [32, TDE_SP_AIR, 'sine']],
    impulse: [[8, 1750, 160]],
    hits: [{ f: 8, n: 12, seg: TDE_WHIP, pad: 24, dmg: 52, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'tdeSplash', sfx: 'tdeDive', big: 1, chip: 3 }],
    onLand: tdeDiveLand,
  },
  // o outro lado do mergulho: sumida, atravessa o chão molhado e sobe
  SR: {
    name: 'Reaparecer', s: 18, a: 7, r: 20, special: true, hidden: true,
    anim: [[0, 'tdeSunk'], [15, 'tdeSunk'], [18, { p: 'tdeBurstUp', vis: 1, gh: 0.9 }, 'snap'], [25, 'tdeBurstUp'], [34, { p: 'tdeFall', gh: 0 }, 'o'], [45, 'ready', 'sine']],
    inv: [0, 17],
    noPush: [0, 17],
    hits: [{ f: 18, n: 7, seg: TDE_WHIP, pad: 26, dmg: 60, stun: 28, bstun: 14, kb: [90, -940], akb: [90, -920], stop: 8, h: 'mid', fx: 'tdeGeyserHit', sfx: 'tdeGeyser', big: 1, chip: 3, jp: 0 }],
    script(M, F, O, f) { if (f === 15) tdeSurfaceAt(M, F, O); },
    cancel: ['X'], cw: [18, 32],
  },

  // ---------- supremo ----------
  X: {
    name: "Mãe-d'Água", super: true, special: true, freeze: 44,
    desc: 'Puxa TODA a água do palco, a onda cresce até encher a tela e afoga o oponente numa esfera de pressão. Tudo desaba em tsunami e o palco fica alagado. A água que estava no chão vira dano extra.',
    s: 40, a: 8, r: 26,
    anim: [
      [0, 'ready'], [10, { p: 'tdeXCall' }, 'o'], [30, { p: 'tdeXCall', hd: -22, hip: [-2, -84] }, 'sine'], [36, { p: 'tdeXCall', hip: [-6, -76] }, 'o'], [40, { p: 'tdeXPalm', gh: 0.8 }, 'snap'], [48, 'tdeXPalm'], [74, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 40, n: 8, box: [-20, -260, 420, 260], dmg: 28, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'tdeSplashBig', sfx: 'tdeSplashBig', chip: 30, g: 60, big: 2, cine: 'tdeMae' }],
    ev: [[6, 'tdeXCallFx'], [40, 'tdeXPalmFx']],
  },
});

// o que o pouso da cachoeira solta rente ao chão, para um lado
PROJ.tdeLandWave = {
  life: 16, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 28, stun: 20, bstun: 10, kb: [300, -420], stop: 5, h: 'low', fx: 'tdeDropHit', sfx: 'tdeSplash', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; },
  box(P) { const r = 50 + P.t * 15; return P.face > 0 ? [P.x, -70, r, 70] : [P.x - r, -70, r, 70]; },
};

// ---------- cinemática do supremo: Mãe-d'Água ----------
const TDE_X_LEN = 340, TDE_X_FINAL = 270;
const TDE_X_DMG = [[178, 22], [196, 24], [214, 28], [232, 32]];

CHAR_DEFS.tide.anims['cine.tdeMae'] = {
  k: [
    // chama a água com os braços abertos; sobe na onda
    [0, { p: 'tdeXCall' }], [30, { p: 'tdeXCall', hd: -22 }, 'sine'], [70, { p: 'tdeXRide' }, 'o'], [108, { p: 'tdeXRide', hd: -26 }, 'sine'],
    // debaixo d'água: flutua, o cabelo solto, e fecha as mãos
    [128, { p: 'tdeXFloat' }, 'o'], [166, { p: 'tdeXFloat', hF: [62, -10] }, 'sine'], [178, { p: 'tdeXSqueeze' }, 'o'], [188, { p: 'tdeXFloat' }, 'sine'],
    [196, { p: 'tdeXSqueeze' }, 'o'], [206, { p: 'tdeXFloat' }, 'sine'], [214, { p: 'tdeXSqueeze' }, 'o'], [224, { p: 'tdeXFloat' }, 'sine'], [232, { p: 'tdeXSqueeze' }, 'o'], [242, { p: 'tdeXFloat' }, 'sine'],
    [254, { p: 'tdeXSqueeze', hF: [40, 8], hB: [34, 14] }, 'o'], [TDE_X_FINAL, { p: 'tdeXRelease', gh: 1 }, 'snap'], [290, { p: 'tdeXRelease', gh: 0 }], [320, { p: 'tdeFall' }, 'sine'], [340, { p: 'ready' }, 'sine'],
  ],
  blend: 2,
};

CINE.tdeMae = {
  len: TDE_X_LEN, aAnim: 'cine.tdeMae',
  vAnim: [[0, 'tdeLookUp'], [116, 'tdeDrown'], [TDE_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    tdeInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 90;
    const ax = clamp(A.x, -lim + 280, lim - 280), vx = ax + f * 250;
    // TODA a água volta: a que estava no chão vira dano extra (1 a cada ponto, no máximo 90)
    const pulled = tdeFloorSum(A), snap = A.tdeFloor.slice(), extra = Math.round(pulled * 0.9);
    A.tdeFloor.fill(0); A.tdeFlux.fill(0);
    A.tdeHeld = TDE_TOTAL; A.tdeShots = []; A.tdeRecallT = 0; A.tdeFlood = 1;
    if (extra > 0) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; }
    emit(M, 'tdeMaePull', A, { target: D.slot, n: pulled, extra, floor: snap, ax, vx });
    return {
      a: [[0, A.x, 0], [8, ax, 0], [34, ax, 0], [70, ax, -130, 'o'], [104, ax, -200, 'sine'], [130, ax, -170, 'sine'], [TDE_X_FINAL, ax, -180], [300, ax, -140, 'sine'], [TDE_X_LEN, ax, 0, 'sine']],
      v: [[0, D.x, D.y], [18, vx, 0, 'o'], [104, vx, 0], [130, vx, -130, 'o'], [166, vx, -150, 'sine'], [TDE_X_FINAL - 1, vx, -160, 'sine']],
    };
  },
  events: [
    [2, 'tdeXDrain'], [16, 'tdeXHum'], [34, 'tdeXWave'], [64, 'tdeXRoar'], [94, 'tdeXCurl'], [106, 'tdeXSwallow'], [118, 'tdeXDeep'], [128, 'tdeXSphere'], [140, 'tdeXMother'], [166, 'tdeXEyes'],
    ...TDE_X_DMG.map(([f]) => [f - 2, 'tdeXSqueeze']),
    ...TDE_X_DMG.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'tdeCrushHit', sfx: 'tdeCreak', big: 1 }]),
    [246, 'tdeXPress'], [TDE_X_FINAL, 'tdeXBurst'], [276, 'tdeXTsunami'], [322, 'tdeXSettle'],
  ],
  final: { f: TDE_X_FINAL, hit: { dmg: 152, stun: 44, kb: [760, -620], akb: [760, -620], gb: true, wb: true, stop: 20, h: 'high', fx: 'tdeWaveHuge', sfx: 'tdeCrush', big: 2 } },
  cam: [[0, 'mid', 1.05], [20, 'attacker', 1.28], [40, 'mid', 0.82], [100, 'mid', 0.62], [118, 'mid', 0.74], [140, 'victim', 1.12], [158, 'mid', 0.74], [232, 'mid', 0.78], [254, 'victim', 1.3], [TDE_X_FINAL, 'victim', 1.1], [290, 'mid', 0.66], [TDE_X_LEN, 'mid', 1.0]],
};
