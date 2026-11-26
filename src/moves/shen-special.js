// ShenHuan — especiais, aéreos e supremo. A magia de jade custa jade (`jade` no golpe, pago no quadro em que sai):
// a Lâmina Crescente (meia-lua reta), o Disco Bi (anel que vai e volta como bumerangue, acertando na ida e na volta), o
// Pilar de Jade (o cong que brota do chão e fica de pé), o Estilhaçar (o pilar explode em lascas contra o oponente; sem
// pilar, espinhos curtos que custam jade), o Dragão de Jade (anti-aéreo de graça: o dragão em C sobe enrolado nele).
// O jade que atravessa um pilar dele ressoa (shnResonate em moves/shen.js). No ar: as Placas Cadentes (três placas do traje
// voam em diagonal e voltam) e a Queda do General (mergulho; no pouso, espinhos para os dois lados).
// Supremo: Antes Jade Partido (宁为玉碎) — ver CINE.shnJade no fim.
'use strict';

const SHN_DISC_V0 = 1400, SHN_DISC_OUT = 36;      // o disco sai a 1400 e freia até parar em 36 quadros (cerca de 420)
const SHN_DISC_BACK = 1450;                        // e volta acelerando até ele
const SHN_CRESCENT_V = 900;
const SHN_AIR = 'shnFall';

Object.assign(CHAR_DEFS.shen.poses, shnPoses({
  // lâmina crescente: o guandao vai atrás do ombro e varre na horizontal; a meia-lua sai do fio
  shnSNW: { hip: [-12, -76], ln: -10, hd: 4, hF: [-14, -10], hB: [-30, 16], fF: [40, 0], fB: [-48, 0], spear: 1, sa: 196, sg: 110, sb: 50, sbw: 1, glow: 0.7 },
  shnSN: { hip: [16, -70], ln: 18, hd: -4, hF: [58, -10], hB: [20, 8], fF: [62, 0], fB: [-44, 0], spear: 1, sa: 6, sg: 94, sb: 40, sbw: 1, glow: 1 },
  shnSNEnd: { hip: [10, -72], ln: 12, hd: 0, hF: [46, -24], hB: [10, -4], fF: [58, 0], fB: [-44, 0], spear: 1, sa: -30, sg: 96, sb: 40, sbw: 1, glow: 0.3 },
  // disco bi: o guandao de pé na mão da frente; a mão de trás tira o disco do peito e o lança de palma, girando
  shnDiscW: { hip: [-12, -78], ln: -8, hd: 4, hF: [30, 10], hB: [-30, -10], fF: [40, 0], fB: [-46, 0], spear: 1, sa: -88, sg: 96, sb: -1, glow: 0.8 },
  shnDisc: { hip: [16, -74], ln: 18, hd: -6, hF: [22, 24], hB: [62, -14], fF: [60, 0], fB: [-44, 0], spear: 1, sa: -84, sg: 96, sb: -1, glow: 1 },
  shnDiscEnd: { hip: [8, -76], ln: 10, hd: -2, hF: [26, 20], hB: [46, -4], fF: [54, 0], fB: [-44, 0], spear: 1, sa: -80, sg: 96, sb: -1, glow: 0.3 },
  // pilar: ergue o guandao de pé com as duas mãos e finca o conto no chão; o jade corre pela rachadura
  shnStampUp: { hip: [-4, -86], ln: -6, hd: -8, hF: [34, -36], hB: [30, -6], fF: [36, 0], fB: [-40, 0], spear: 1, sa: -90, sg: 62, sb: 30, sbw: 1, glow: 0.8 },
  shnStamp: { hip: [4, -58], ln: 18, hd: 6, hF: [40, 26], hB: [34, 4], fF: [50, 0], fB: [-50, 0], spear: 1, sa: -92, sg: 100, sb: 70, sbw: 1, glow: 1 },
  shnStampHold: { hip: [2, -62], ln: 12, hd: 2, hF: [38, 22], hB: [32, 2], fF: [50, 0], fB: [-50, 0], spear: 1, sa: -92, sg: 96, sb: 66, sbw: 1, glow: 0.6 },
  // dragão de jade: agacha, gira subindo com a lâmina para o céu, o dragão enrola em volta
  // dragão de jade: agacha com a lâmina rente ao chão à frente, sobe de joelho erguido varrendo o guandao para o céu
  // na frente do corpo (inclinado para a frente, nada de mortal) e termina esticado com a lâmina em pé
  shnSUW: { hip: [-2, -54], ln: 26, hd: 8, hF: [36, 28], hB: [4, 34], fF: [42, 0], fB: [-40, 0], spear: 1, sa: 26, sg: 104, sb: 44, sbw: 1, glow: 0.7 },
  shnSU: { hip: [8, -98], ln: 10, hd: -8, hF: [42, -34], hB: [18, -6], fF: [30, -48], fB: [-8, -14], spear: 1, sa: -62, sg: 100, sb: 42, sbw: 1, glow: 1 },
  shnSUTop: { hip: [6, -102], ln: 6, hd: -16, hF: [28, -58], hB: [12, -26], fF: [26, -42], fB: [-12, -18], spear: 1, sa: -94, sg: 96, sb: 40, sbw: 1, glow: 0.8 },
  // estilhaçar: puxa o punho de trás ao peito (o jade responde) e abre a palma contra o pilar: o jade parte
  shnShatterW: { hip: [-8, -80], ln: -6, hd: 2, hF: [24, 18], hB: [6, -8], fF: [38, 0], fB: [-44, 0], spear: 1, sa: -60, sg: 112, sb: -1, glow: 0.9 },
  shnShatter: { hip: [14, -76], ln: 16, hd: -6, hF: [20, 22], hB: [62, -16], fF: [56, 0], fB: [-44, 0], spear: 1, sa: -56, sg: 112, sb: -1, glow: 1 },
  // ---- no ar ----
  shnAirCutW: { hip: [0, -90], ln: -10, hd: 2, hF: [16, -30], hB: [-10, 10], fF: [24, -30], fB: [-14, -14], spear: 1, sa: -96, sg: 104, sb: 44, sbw: 1 },
  shnAirCut: { hip: [0, -88], ln: 18, hd: 6, hF: [56, 8], hB: [20, 26], fF: [20, -36], fB: [-22, -16], spear: 1, sa: 24, sg: 98, sb: 42, sbw: 1 },
  shnAirKnW: { hip: [0, -88], ln: 10, hd: 2, hF: [26, 6], hB: [-6, 28], fF: [26, -46], fB: [-6, -30], spear: 1, sa: -50, sg: 110, sb: 50, sbw: 1 },
  shnAirKn: { hip: [0, -88], ln: -20, hd: 4, hF: [8, 4], hB: [-14, 28], fF: [86, -24], fB: [-8, -36], spear: 1, sa: -60, sg: 110, sb: 50, sbw: 1 },
  shnAirChopW: { hip: [0, -92], ln: -16, hd: -8, hF: [8, -56], hB: [26, -10], fF: [22, -30], fB: [-14, -16], spear: 1, sa: -130, sg: 104, sb: 50, sbw: 1, glow: 0.6 },
  shnAirChop: { hip: [0, -86], ln: 30, hd: 10, hF: [52, 26], hB: [24, 36], fF: [10, -36], fB: [-24, -20], spear: 1, sa: 50, sg: 96, sb: 40, sbw: 1, glow: 1 },
  shnAirThrowW: { hip: [0, -90], ln: -12, hd: -6, hF: [26, 10], hB: [-30, -24], fF: [22, -30], fB: [-14, -14], spear: 1, sa: -70, sg: 104, sb: -1, glow: 0.8 },
  shnAirThrow: { hip: [0, -90], ln: 22, hd: 8, hF: [22, 18], hB: [56, 24], fF: [22, -34], fB: [-16, -18], spear: 1, sa: -64, sg: 104, sb: -1, glow: 1 },
  shnAirDownW: { hip: [0, -92], ln: -10, hd: -4, hF: [14, -40], hB: [-8, 4], fF: [22, -32], fB: [-12, -18], spear: 1, sa: -110, sg: 100, sb: 44, sbw: 1 },
  shnAirDown: { hip: [0, -88], ln: 28, hd: 12, hF: [44, 30], hB: [12, 36], fF: [18, -38], fB: [-14, -22], spear: 1, sa: 70, sg: 96, sb: 40, sbw: 1 },
  shnAirStomp: { hip: [0, -88], ln: -28, hd: 14, hF: [-4, -20], hB: [-24, 4], fF: [62, 8], fB: [-20, -40], spear: 1, sa: -120, sg: 104, sb: -1 },
  // a lâmina que crava: cai segurando o guandao de ponta para baixo, as duas mãos no alto da haste
  shnPlungeW: { hip: [0, -94], ln: -6, hd: -8, hF: [20, -56], hB: [6, -40], fF: [24, -34], fB: [-16, -28], spear: 1, sa: 96, sg: 160, sb: 130, sbw: 1, glow: 0.6 },
  shnPlunge: { hip: [0, -90], ln: 14, hd: 14, hF: [30, 10], hB: [16, 0], fF: [12, -30], fB: [-12, -26], spear: 1, sa: 88, sg: 130, sb: 100, sbw: 1, glow: 1 },
  // queda do general: mergulha com o guandao à frente, a lâmina primeiro
  shnDiveW: { hip: [0, -92], ln: 30, hd: 14, hF: [46, 4], hB: [16, 16], fF: [-10, -50], fB: [-26, -44], spear: 1, sa: 30, sg: 100, sb: 50, sbw: 1, glow: 0.7 },
  shnDive: { hip: [0, -90], ln: 64, hd: 22, hF: [52, 30], hB: [26, 30], fF: [-34, -56], fB: [-46, -46], spear: 1, sa: 62, sg: 92, sb: 46, sbw: 1, glow: 1, gh: 0.8 },
  // ---- supremo ----
  shnXRaise: { hip: [-4, -86], ln: -6, hd: -16, hF: [24, -58], hB: [12, -30], fF: [32, 0], fB: [-34, 0], spear: 1, sa: -90, sg: 70, sb: 40, sbw: 1, glow: 1 },
  shnXStamp: { hip: [6, -56], ln: 20, hd: 6, hF: [40, 28], hB: [34, 6], fF: [52, 0], fB: [-52, 0], spear: 1, sa: -92, sg: 100, sb: 70, sbw: 1, glow: 1 },
  // na cinemática: de pé diante da gaiola, a subida pela cabeça do dragão, o corte enorme e o pouso
  shnXCall: { hip: [-2, -84], ln: -8, hd: -12, hF: [36, -22], hB: [-30, -34], fF: [30, 0], fB: [-30, 0], spear: 1, sa: -90, sg: 80, sb: -1, glow: 1 },
  shnXRun: { hip: [10, -76], ln: 26, hd: -10, hF: [30, 30], hB: [-34, 10], fF: [40, -10], fB: [-40, -20], spear: 1, sa: 170, sg: 76, sb: -1, glow: 0.8 },
  shnXLeap: { hip: [0, -92], ln: -14, hd: -22, hF: [14, -60], hB: [8, -40], fF: [24, -40], fB: [-20, -14], spear: 1, sa: -150, sg: 100, sb: 60, sbw: 1, glow: 1 },
  shnXCut: { hip: [0, -84], ln: 40, hd: 16, hF: [50, 34], hB: [24, 40], fF: [24, -20], fB: [-24, -30], spear: 1, sa: 72, sg: 96, sb: 40, sbw: 1, glow: 1, gh: 0.9 },
  shnXKneel: { hip: [2, -44], ln: 30, hd: 12, hF: [44, 34], hB: [20, 40], fF: [44, 0], fB: [-40, 0], spear: 1, sa: 60, sg: 100, sb: 44, sbw: 1, glow: 0.6 },
}));

// ---------- projéteis ----------
// a meia-lua de jade: reta, corta e empurra; atravessando um pilar dele, ressoa
PROJ.shnCrescent = {
  life: 56, hits: 1, limit: 1,
  hit: { dmg: 46, stun: 20, bstun: 12, kb: [340, 0], akb: [300, -380], stop: 5, h: 'mid', fx: 'shnCut', sfx: 'shnCrescentHit', chip: 6, g: 18 },
  init(M, P, F) { P.x = F.x + F.face * 86; P.y = F.y - 102; P.vx = F.face * SHN_CRESCENT_V; P.o.res = false; },
  step(M, P) { P.x += P.vx * DT; P.y += P.vy * DT; shnResonate(M, P); },
  box(P) { const k = P.o.res ? 1.3 : 1; return [P.x - 30 * k, P.y - 58 * k, 60 * k, 116 * k]; },
};
// o disco bi: sai girando, freia como bumerangue e volta até a mão; acerta uma vez na ida e uma na volta. De pé o oponente
// continua de pé (a ida empurra, a volta puxa para ele: o empurrão segue o sentido do disco)
PROJ.shnDisc = {
  // hits sobra de propósito: quem limita é `active` (uma na ida, uma na volta), e o disco sempre volta à mão
  life: 130, hits: 3, rehit: 1, pierce: true, limit: 1,
  hit: { dmg: 30, stun: 24, bstun: 12, kb: [240, 0], akb: [220, -320], stop: 5, h: 'mid', fx: 'shnDisc', sfx: 'shnDiscHit', chip: 4, g: 14 },
  init(M, P, F) {
    P.x = F.x + F.face * 70; P.y = F.y - 108; P.vx = F.face * SHN_DISC_V0; P.face = F.face;
    P.o.back = false; P.o.backT = 0; P.o.hitOut = false; P.o.hitBack = false; P.o.res = false; P.o.spd = 1;
  },
  step(M, P) {
    const F = M.fighters[P.owner];
    if (!P.o.back) {
      const u = Math.min(1, P.t / SHN_DISC_OUT);
      P.vx = P.face * SHN_DISC_V0 * (1 - u) * P.o.spd; P.vy = 0;
      if (u >= 1 || Math.abs(P.x) > shnLim() - 30) { P.o.back = true; P.o.backT = P.t; emit(M, 'shnDiscTurn', F, { px: P.x, py: P.y, id: P.id }); }
    } else {
      // a volta: vem ao peito dele, acelerando
      const tx = F.x, ty = F.y - 108, dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy) || 1;
      if (d < 46) { emit(M, 'shnDiscCatch', F, { px: P.x, py: P.y, id: P.id }); killProj(M, P, 'catch'); return; }
      const sp = Math.min(SHN_DISC_BACK, 200 + (P.t - P.o.backT) * 70) * P.o.spd;
      P.vx = dx / d * sp; P.vy = dy / d * sp;
    }
    P.x += P.vx * DT; P.y = Math.min(-20, P.y + P.vy * DT);
    shnResonate(M, P);
  },
  // a volta só acerta uma vez e a ida só uma vez
  active(P) { return P.o.back ? !P.o.hitBack : !P.o.hitOut; },
  onContact(M, P) { if (P.o.back) P.o.hitBack = true; else P.o.hitOut = true; },
  box(P) { const r = P.o.res ? 38 : 28; return [P.x - r, P.y - r, r * 2, r * 2]; },
};
// o leque de lascas do pilar estilhaçado: abre do pilar na direção do oponente e acerta três vezes (as duas primeiras o
// seguram de pé, a última lança)
PROJ.shnShardFan = {
  life: 26, hits: 3, rehit: 6, noReflect: true, pierce: true,
  hit: { dmg: 22, stun: 24, bstun: 11, kb: [150, 0], akb: [200, -320], stop: 5, h: 'mid', fx: 'shnShards', sfx: 'shnShatterHit', chip: 4, g: 14 },
  init(M, P, F, O, o) { P.x0 = o.x; P.x = o.x; P.y = -90; P.face = o.dir; P.vx = o.dir * 1300; P.vy = 0; },
  step(M, P) { P.x += P.vx * DT; P.vx *= 0.93; },
  onContact(M, P) { if (P.hits === 1) P.hitOverride = Object.assign({}, projHit(P), { kb: [320, -560], akb: [300, -560], stop: 7, big: 1 }); },
  box(P) {
    const L = Math.abs(P.x - P.x0) + 60, h = 80 + L * 0.45;
    return P.face > 0 ? [P.x0, -90 - h / 2, L, h] : [P.x0 - L, -90 - h / 2, L, h];
  },
};
// sem pilar: uma explosão curta de espinhos de jade à frente (baixo, derruba)
PROJ.shnSpikeBurst = {
  life: 16, hits: 2, rehit: 7, noReflect: true, noClash: true,
  hit: { dmg: 26, stun: 22, bstun: 11, kb: [200, -420], akb: [160, -460], stop: 6, h: 'low', fx: 'shnSpikeHit', sfx: 'shnSpike', chip: 3, g: 14 },
  init(M, P, F, O, o) { P.x = o.x; P.y = 0; P.face = F.face; P.vx = 0; },
  step() {},
  box(P) { return [P.x - 80, -128, 160, 128]; },
};
// raízes de jade (↓ + pesado): espinhos que correm rente ao chão
PROJ.shnRoots = {
  life: 30, hits: 1, noReflect: true,
  hit: { dmg: 64, stun: 24, bstun: 14, kb: [180, 0], kd: true, stop: 7, h: 'low', fx: 'shnSpikeHit', sfx: 'shnSpike', g: 26, chip: 6, big: 1 },
  init(M, P, F) { P.x0 = F.x + F.face * 70; P.x = P.x0; P.y = 0; P.vx = F.face * 780; P.face = F.face; },
  box(P) { return [P.x - 46, -100, 92, 100]; },
  active(P) { return P.t >= 2; },
};
// placas cadentes: três placas do traje saem em diagonal para baixo e voltam para ele
PROJ.shnPlate = {
  life: 80, hits: 1, rehit: 1, pierce: true, noReflect: true,
  hit: { dmg: 18, stun: 20, bstun: 10, kb: [160, 0], akb: [160, -280], stop: 4, h: 'high', fx: 'shnPlateHit', sfx: 'shnPlateHit', chip: 2, g: 8 },
  init(M, P, F, O, o) {
    const a = (26 + o.i * 14) * DEG;
    P.o.i = o.i; P.o.back = false; P.o.hit = false; P.face = F.face; P.o.spin = 0;
    P.x = F.x + F.face * 40; P.y = F.y - 70;
    P.vx = F.face * Math.cos(a) * 980; P.vy = Math.sin(a) * 980;
  },
  step(M, P) {
    const F = M.fighters[P.owner];
    if (!P.o.back) {
      P.vx *= 0.94; P.vy *= 0.94;
      if (P.t >= 16 + P.o.i * 3 || P.y > -14) { P.o.back = true; P.o.backT = P.t; }
    } else {
      const dx = F.x - P.x, dy = F.y - 100 - P.y, d = Math.hypot(dx, dy) || 1;
      if (d < 40) { killProj(M, P, 'catch'); return; }
      const sp = Math.min(1300, 260 + (P.t - P.o.backT) * 80);
      P.vx = dx / d * sp; P.vy = dy / d * sp;
    }
    P.x += P.vx * DT; P.y = Math.min(-10, P.y + P.vy * DT);
  },
  active(P) { return !P.o.hit; },
  onContact(M, P) { P.o.hit = true; },
  box(P) { return [P.x - 24, P.y - 24, 48, 48]; },
};
// o pouso da queda do general: espinhos de jade correm para cada lado
PROJ.shnLandSpikes = {
  life: 18, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 20, bstun: 10, kb: [300, -420], stop: 5, h: 'low', fx: 'shnSpikeHit', sfx: 'shnSpike', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.side || 1; P.x = F.x; P.y = 0; P.vx = P.face; },
  step() {},
  box(P) { const r = 54 + P.t * 13; return P.face > 0 ? [P.x, -80, r, 80] : [P.x - r, -80, r, 80]; },
};

// ---------- o estilhaçar ----------
function shnShatterCast(M, F, O) {
  const P = shnNearestPillar(M, F);
  if (P) {
    const dir = sgn(O.x - P.x) || F.face;
    emit(M, 'shnShatter', F, { px: P.x, id: P.id, dir, hp: P.hp });
    killProj(M, P, 'shatter');
    spawnProjectile(M, F, O, 'shnShardFan', { x: P.x + dir * 30, dir });
    return;
  }
  shnJadeSpend(M, F, SHN_SHATTER_COST, 'SB');
  const lim = shnLim() - 40, x = clamp(F.x + F.face * 112, -lim, lim);
  emit(M, 'shnSpikes', F, { px: x });
  spawnProjectile(M, F, O, 'shnSpikeBurst', { x });
}

Object.assign(MOVES.shen, {
  SN: {
    name: 'Lâmina Crescente', s: 13, a: 2, r: 20, special: true, jade: 10,
    desc: 'Custa 10 de jade. O guandao varre na horizontal e solta uma meia-lua de jade reta. Atravessando um pilar dele, ressoa: mais rápida e mais forte.',
    anim: [[0, 'ready'], [6, { p: 'shnSNW', gh: 0.2 }, 'o'], [13, { p: 'shnSN', gh: 0.9 }, 'snap'], [17, 'shnSN'], [25, 'shnSNEnd', 'o'], [35, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 160], [16, 0]],
    script(M, F, O, f) { if (f === 13) { shnPay(M, F, 'SN'); spawnProjectile(M, F, O, 'shnCrescent', {}); } },
    ev: [[6, 'shnGather'], [13, 'shnCrescentFx']],
    cancel: ['X'], cw: [13, 26], whiffCancel: true,
  },
  SF: {
    name: 'Disco Bi', s: 12, a: 2, r: 22, special: true, jade: 20,
    desc: 'Custa 20 de jade. Lança um anel de jade que vai e volta como bumerangue, acertando na ida e na volta (a volta puxa). Atravessando um pilar dele, ressoa: mais rápido, mais forte, e o pilar soa como pedra de sino.',
    anim: [[0, 'ready'], [6, { p: 'shnDiscW', gh: 0.2 }, 'o'], [12, { p: 'shnDisc', gh: 0.8 }, 'snap'], [16, 'shnDisc'], [24, 'shnDiscEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 140], [15, 0]],
    script(M, F, O, f) { if (f === 12) { shnPay(M, F, 'SF'); spawnProjectile(M, F, O, 'shnDisc', {}); } },
    ev: [[6, 'shnDiscGather'], [12, 'shnDiscFx']],
    cancel: ['X'], cw: [12, 26], whiffCancel: true,
  },
  SD: {
    name: 'Pilar de Jade', s: 16, a: 2, r: 22, special: true, jade: 35,
    desc: 'Custa 35 de jade. Finca o guandao e um pilar cong brota do chão embaixo do oponente (até 360; antes, a rachadura de aviso) ou à frente dele. A erupção lança. O pilar fica de pé: ninguém atravessa andando, projéteis se desfazem nele, golpes o racham (três e estilhaça) e o arremessado quica nele como numa parede. Até dois.',
    anim: [[0, 'ready'], [7, { p: 'shnStampUp', gh: 0.2 }, 'o'], [12, { p: 'shnStampUp', hip: [-4, -90] }], [16, { p: 'shnStamp', gh: 0.6 }, 'snap'], [22, 'shnStampHold'], [31, 'shnStampHold', 'sine'], [40, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 16) { shnPay(M, F, 'SD'); shnRaisePillar(M, F, O, shnPillarSpot(M, F, O)); } },
    ev: [[7, 'shnGather'], [16, 'shnStampFx']],
    cancel: ['X'], cw: [16, 30], whiffCancel: true,
  },
  SU: {
    name: 'Dragão de Jade', s: 6, a: 10, r: 24, special: true, landEnds: true, landLag: 10,
    desc: 'Anti-aéreo de graça: sobe de joelho erguido varrendo o guandao para o céu, com o dragão de jade subindo em espiral em volta dele; invulnerável no começo. Dois acertos.',
    anim: [[0, 'ready'], [3, { p: 'shnSUW', gh: 0.2 }, 'o'], [6, { p: 'shnSU', gh: 0.9 }, 'snap'], [11, { p: 'shnSU', sa: -80, hF: [36, -46], gh: 0.7 }], [16, { p: 'shnSUTop', gh: 0.4 }], [27, { p: SHN_AIR, gh: 0 }, 'o'], [40, SHN_AIR, 'sine']],
    inv: [1, 10],
    vel: [[0, 0], [3, 150], [7, 40], [9, 0]],
    impulse: [[6, -1060, 50]],
    hits: [
      { f: 6, n: 4, box: [-46, -232, 196, 238], dmg: 42, stun: 26, bstun: 13, kb: [60, -900], akb: [60, -860], stop: 6, h: 'mid', fx: 'shnDragonHit', sfx: 'shnDragonBite', chip: 2 },
      { f: 12, n: 4, box: [-52, -256, 204, 256], dmg: 48, stun: 30, bstun: 13, kb: [120, -900], akb: [120, -860], stop: 8, h: 'mid', fx: 'shnDragonHit', sfx: 'shnRoar', big: 1, chip: 2 },
    ],
    ev: [[3, 'shnDragonRise']],
    jc: true, cancel: ['X'], cw: [6, 27],
  },
  SB: {
    name: 'Estilhaçar', s: 12, a: 2, r: 22, special: true,
    desc: 'Com pilar de pé: o pilar mais perto explode num leque de lascas de jade na direção do oponente (três acertos), de graça. Sem pilar: uma explosão curta de espinhos de jade à frente, que custa 20.',
    anim: [[0, 'ready'], [5, { p: 'shnShatterW', gh: 0.2 }, 'o'], [12, { p: 'shnShatter', gh: 0.8 }, 'snap'], [17, 'shnShatter'], [26, { p: 'shnShatterW', glow: 0.2 }, 'o'], [36, 'ready', 'sine']],
    script(M, F, O, f) { if (f === 12) shnShatterCast(M, F, O); },
    ev: [[5, 'shnShatterGather']],
    cancel: ['X'], cw: [12, 26], whiffCancel: true,
  },

  // ---------- no ar ----------
  JL: {
    name: 'Corte no Ar', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, SHN_AIR], [3, 'shnAirCutW', 'o'], [5, { p: 'shnAirCut', gh: 0.5 }, 'snap'], [9, 'shnAirCut'], [20, SHN_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: SHN_ARC, pad: 18, dmg: 34, stun: 18, kb: [200, -180], akb: [180, -360], stop: 4, h: 'high', fx: 'shnCut', sfx: 'shnCut' }],
    ev: [[5, 'shnSlash']],
    cancel: ['JK', 'JH', 'JS', 'JLD', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JK: {
    name: 'Joelho de Jade', s: 6, a: 6, r: 12, air: true, landLag: 6,
    anim: [[0, SHN_AIR], [4, 'shnAirKnW', 'o'], [6, { p: 'shnAirKn', gh: 0.5 }, 'snap'], [12, 'shnAirKn'], [24, SHN_AIR, 'sine']],
    hits: [{ f: 6, n: 6, seg: SHN_KICK_HIP, pad: 20, dmg: 46, stun: 20, kb: [320, -120], akb: [280, -340], stop: 5, h: 'high', fx: 'shnKick', sfx: 'shnBoot' }],
    ev: [[6, 'shnFootArc']],
    cancel: ['JH', 'JS', 'JHD', 'JSD'], cw: [6, 18],
  },
  JH: {
    name: 'Lua que Cai', s: 9, a: 6, r: 15, air: true, landLag: 9,
    anim: [[0, SHN_AIR], [5, { p: 'shnAirChopW', gh: 0.2 }, 'o'], [9, { p: 'shnAirChop', gh: 1 }, 'snap'], [15, { p: 'shnAirChop', gh: 0.3 }], [30, SHN_AIR, 'sine']],
    hits: [{ f: 9, n: 6, seg: [SHN_CUT, ['eF', 'hF']], pad: 22, dmg: 66, stun: 22, kb: [240, -220], akb: [180, 950], gb: true, stop: 8, h: 'high', fx: 'shnJadeBig', sfx: 'shnHeavy', big: 1 }],
    ev: [[9, 'shnChopFx']],
    cancel: ['JS', 'JSD'], cw: [9, 24],
  },
  JS: {
    name: 'Placas Cadentes', s: 8, a: 3, r: 18, air: true, special: true, landLag: 8, jade: 8,
    desc: 'Custa 8 de jade. Três placas do traje voam em diagonal para baixo e voltam para ele, cada uma acertando uma vez.',
    anim: [[0, SHN_AIR], [4, { p: 'shnAirThrowW', gh: 0.2 }, 'o'], [8, { p: 'shnAirThrow', gh: 0.8 }, 'snap'], [11, 'shnAirThrow'], [29, SHN_AIR, 'sine']],
    impulse: [[8, -160, 40]],
    script(M, F, O, f) { if (f === 8) { shnPay(M, F, 'JS'); for (let i = 0; i < 3; i++) spawnProjectile(M, F, O, 'shnPlate', { i }); } },
    ev: [[4, 'shnGather'], [8, 'shnPlatesFx']],
  },
  JLD: {
    name: 'Corte que Desce', s: 5, a: 4, r: 11, air: true, landLag: 5,
    anim: [[0, SHN_AIR], [3, 'shnAirDownW', 'o'], [5, { p: 'shnAirDown', gh: 0.5 }, 'snap'], [9, 'shnAirDown'], [20, SHN_AIR, 'sine']],
    hits: [{ f: 5, n: 4, seg: SHN_ARC, pad: 20, dmg: 34, stun: 18, kb: [150, -100], akb: [150, 320], stop: 4, h: 'high', fx: 'shnCut', sfx: 'shnCut' }],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [5, 16],
  },
  JKD: {
    name: 'Pisada do General', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, SHN_AIR], [4, { p: 'shnTuck' }, 'o'], [6, { p: 'shnAirStomp', gh: 0.7 }, 'snap'], [22, { p: 'shnAirStomp', gh: 0.4 }], [32, SHN_AIR, 'sine']],
    impulse: [[6, 1150, 820]],
    hitBounce: [240, 760],
    hits: [{ f: 6, n: 16, seg: SHN_KICK, pad: 22, dmg: 46, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'shnKick', sfx: 'shnBoot' }],
  },
  // a lâmina que crava: cai com o guandao de ponta para baixo; quica o oponente no chão
  JHD: {
    name: 'Lâmina que Crava', s: 8, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, SHN_AIR], [5, { p: 'shnPlungeW', gh: 0.3 }, 'o'], [8, { p: 'shnPlunge', gh: 1 }, 'snap'], [22, { p: 'shnPlunge', gh: 0.5 }], [34, { p: SHN_AIR, gh: 0 }, 'sine']],
    impulse: [[8, 1650, 110]],
    hits: [{ f: 8, n: 14, seg: [SHN_CUT, ['hF', 'tip']], pad: 22, dmg: 64, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'shnJadeBig', sfx: 'shnHeavy', big: 1 }],
    onLand(M, F, O) { emit(M, 'mvfx', F, { name: 'shnPlungeLand', o: {}, mv: 'JHD' }); void O; },
  },
  JSD: {
    name: 'Queda do General', s: 8, a: 12, r: 12, air: true, special: true, landEnds: true, landLag: 12, jade: 8,
    desc: 'Custa 8 de jade. Mergulha com o guandao à frente; no pouso, espinhos de jade brotam e correm para os dois lados.',
    anim: [[0, SHN_AIR], [4, { p: 'shnDiveW', gh: 0.2 }, 'o'], [8, { p: 'shnDive', gh: 1 }, 'snap'], [20, { p: 'shnDive', gh: 0.6 }], [32, SHN_AIR, 'sine']],
    impulse: [[8, 1700, 220]],
    script(M, F, O, f) { if (f === 8) shnPay(M, F, 'JSD'); },
    hits: [{ f: 8, n: 12, seg: [SHN_CUT, ['hF', 'tip']], pad: 24, dmg: 52, stun: 24, bstun: 13, kb: [160, -240], akb: [120, 900], gb: true, stop: 7, h: 'high', fx: 'shnJadeBig', sfx: 'shnHeavy', big: 1, chip: 3 }],
    ev: [[8, 'shnDiveFx']],
    onLand(M, F, O) { spawnProjectile(M, F, O, 'shnLandSpikes', { side: 1 }); spawnProjectile(M, F, O, 'shnLandSpikes', { side: -1 }); emit(M, 'mvfx', F, { name: 'shnGeneralLand', o: {}, mv: 'JSD' }); },
  },

  // ---------- supremo ----------
  X: {
    name: 'Antes Jade Partido', super: true, special: true, freeze: 34,
    desc: '宁为玉碎: só com a barra cheia. Finca o guandao e o jade corre pelo chão. Se pegar: o céu escurece, quatro pilares cong prendem o oponente numa gaiola, o chão racha em veios de jade, o dragão de jade em C dá a volta e aperta, ShenHuan sobe pela cabeça dele e desce num corte enorme e o Selo Imperial carimba 玉碎. Cada pilar dele de pé no começo soma dano.',
    s: 38, a: 8, r: 26,
    anim: [
      [0, 'ready'], [10, { p: 'shnXRaise' }, 'o'], [28, { p: 'shnXRaise', hd: -22, hip: [-4, -90] }, 'sine'], [34, { p: 'shnXRaise', hip: [-6, -82] }, 'o'],
      [38, { p: 'shnXStamp', gh: 0.8 }, 'snap'], [46, 'shnXStamp'], [72, { p: 'ready', gh: 0 }, 'sine'],
    ],
    hits: [{ f: 38, n: 8, box: [10, -230, 330, 236], dmg: 28, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'shnPillarHit', sfx: 'shnGong', chip: 30, g: 60, big: 2, cine: 'shnJade', shnX: true }],
    ev: [[4, 'shnXGlow'], [38, 'shnXStampFx']],
  },
});

// ---------- cinemática do supremo: Antes Jade Partido (宁为玉碎) ----------
// o roteiro (posições, danos, golpe final) é da simulação; o desenho (céu, gaiola, veios, dragão, selo) fica em
// fx/shen-cine.js. Os pilares dele de pé quando o supremo pega são absorvidos pela gaiola (shnXAbsorb) e cada um soma um
// golpe a mais: o roteiro tem três versões (shnJade, shnJade1, shnJade2) escolhidas no contato (shnModHit).
const SHN_X_LEN = 340, SHN_X_FINAL = 288;
const SHN_X_SQUEEZE = [[132, 18], [146, 18], [160, 20], [174, 22]];
const SHN_X_CUT = 246;
const SHN_X_BONUS = [[268, 20], [276, 20]];       // as lascas dos pilares absorvidos

CHAR_DEFS.shen.anims['cine.shnJade'] = {
  k: [
    // finca o guandao e chama a gaiola com a mão aberta
    [0, { p: 'shnXStamp' }], [14, { p: 'shnXCall', hip: [-2, -86] }, 'o'], [60, { p: 'shnXCall', hd: -16 }, 'sine'], [92, { p: 'shnXCall', hB: [-36, -46], hd: -20 }, 'sine'],
    // corre, sobe pela cabeça do dragão e salta com o guandao por cima da cabeça
    [178, { p: 'shnXCall' }, 'sine'], [188, { p: 'shnXRun' }, 'o'], [204, { p: 'shnXRun', hip: [12, -80] }], [214, { p: 'shnXLeap' }, 'o'], [236, { p: 'shnXLeap', hd: -26, sa: -160 }, 'sine'],
    // o corte vertical enorme
    [SHN_X_CUT, { p: 'shnXCut' }, 'snap'], [256, { p: 'shnXKneel' }, 'o'],
    // o selo desce; ele espera ajoelhado e se levanta com o guandao
    [282, { p: 'shnXKneel', hd: -14 }, 'sine'], [SHN_X_FINAL, { p: 'shnXKneel', hd: -10, glow: 1 }, 'snap'], [312, { p: 'shnStand' }, 'o'], [SHN_X_LEN, { p: 'ready' }, 'sine'],
  ],
  blend: 2,
};

function shnXSetup(M, A, D) {
  shnInit(M, A);
  const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
  const ax = clamp(A.x, -lim + 140, lim - 420), vx = ax + f * 270;
  emit(M, 'shnXStart', A, { target: D.slot, ax, vx, bonus: A.shnXBonus || 0 });
  return {
    a: [[0, A.x, 0], [10, ax, 0], [178, ax, 0], [196, ax + f * 70, -40, 'i'], [214, ax + f * 150, -330, 'o'], [236, vx - f * 60, -470, 'sine'], [SHN_X_CUT, vx - f * 96, 0, 'i'], [SHN_X_LEN, vx - f * 120, 0]],
    v: [[0, D.x, D.y], [20, vx, 0, 'o'], [120, vx, 0], [132, vx, -60, 'o'], [180, vx, -80, 'sine'], [238, vx, -40, 'sine'], [SHN_X_CUT + 2, vx, 0, 'i'], [SHN_X_FINAL - 1, vx, 0]],
  };
}
function shnXEvents(bonus) {
  return [
    [2, 'shnXNight'], [10, 'shnXPlant'],
    ...[0, 1, 2, 3].map(i => [22 + i * 10, 'shnXPillar', { i }]),
    [64, 'shnXVeins'], [94, 'shnXDragon'], [112, 'shnXCoil'],
    ...SHN_X_SQUEEZE.map(([fr], i) => [fr - 2, 'shnXSqueeze', { i }]),
    ...SHN_X_SQUEEZE.map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'shnDragonHit', sfx: 'shnStoneCrack', big: 1 }]),
    [190, 'shnXClimb'], [214, 'shnXLeapFx'], [SHN_X_CUT - 4, 'shnXCutFx'],
    [SHN_X_CUT, 'dmg', { dmg: 46, fx: 'shnHuge', sfx: 'shnHeavy', big: 2 }],
    [252, 'shnXSeal'],
    ...SHN_X_BONUS.slice(0, bonus).map(([fr], i) => [fr, 'shnXShards', { i }]),
    ...SHN_X_BONUS.slice(0, bonus).map(([fr, dmg]) => [fr, 'dmg', { dmg, fx: 'shnShards', sfx: 'shnShatterHit', big: 1 }]),
    [SHN_X_FINAL - 6, 'shnXStampDown'], [SHN_X_FINAL, 'shnXShatter'], [304, 'shnXSettle'],
  ];
}
const SHN_X_CINE = {
  len: SHN_X_LEN, aAnim: 'cine.shnJade',
  vAnim: [[0, 'cineHit'], [20, 'shnCaged'], [124, 'shnSqueezed'], [180, 'shnCaged'], [SHN_X_CUT, 'cineFall'], [SHN_X_FINAL - 8, 'shnStamped']],
  setup: shnXSetup,
  final: { f: SHN_X_FINAL, hit: { dmg: 124, stun: 44, kb: [700, -760], akb: [700, -760], gb: true, stop: 20, h: 'high', fx: 'shnXFinal', sfx: 'shnGong', big: 2 }, impact: { ink: [8, 30, 22], paper: [214, 246, 222] } },
  cam: [[0, 'mid', 1.05], [20, 'victim', 1.0], [60, 'mid', 0.78], [94, 'mid', 0.62], [130, 'victim', 0.86], [176, 'mid', 0.7], [214, 'attacker', 0.84], [236, 'attacker', 0.7], [242, 'mid', 0.72], [SHN_X_CUT, 'victim', 1.12], [258, 'mid', 0.64], [270, 'victim', 0.6], [283, 'victim', 0.7], [SHN_X_FINAL, 'victim', 1.18], [304, 'mid', 0.72], [SHN_X_LEN, 'mid', 1.0]],
};
CINE.shnJade = Object.assign({}, SHN_X_CINE, { events: shnXEvents(0) });
CINE.shnJade1 = Object.assign({}, SHN_X_CINE, { events: shnXEvents(1) });
CINE.shnJade2 = Object.assign({}, SHN_X_CINE, { events: shnXEvents(2) });
for (const id of ['shnJade1', 'shnJade2']) CHAR_DEFS.shen.anims['cine.' + id] = CHAR_DEFS.shen.anims['cine.shnJade'];

// o supremo pega: a cinemática escolhe a versão pelos pilares de pé; no acerto, eles são absorvidos pela gaiola
const shnBaseModHit = CHAR_DEFS.shen.modHit, shnBaseOnContact = CHAR_DEFS.shen.onContact;
CHAR_DEFS.shen.modHit = (M, A, D, h, p, P) => {
  const out = shnBaseModHit(M, A, D, h, p, P);
  if (!out.shnX) return out;
  const n = Math.min(2, shnStanding(M, A).length);
  A.shnXBonus = n;
  return Object.assign({}, out, { cine: n ? 'shnJade' + n : 'shnJade' });
};
CHAR_DEFS.shen.onContact = (M, A, D, r, h, p, P) => {
  shnBaseOnContact(M, A, D, r, h, p, P);
  if (r !== 'hit' || !h.shnX) return;
  const list = shnStanding(M, A).slice(0, 2);
  if (list.length) emit(M, 'shnXAbsorb', A, { xs: list.map(W => W.x), n: list.length });
  for (const W of list) killProj(M, W, 'absorb');
};
