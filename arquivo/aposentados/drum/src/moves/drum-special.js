// Mestre do Compasso — especiais, aéreos de especial, o supremo Batuque Final e os projéteis próprios.
// Rufar (S): rufada parada de seis toques que prende o oponente no lugar. Bumbo Viajante (→ S): uma pancada no
// tambor do arco solta um anel no chão, que anda em SALTOS só nas batidas e meias-batidas do dono e acerta
// ao pousar: é o golpe que sempre chega na batida. Contratempo (↓ S): postura de contra-golpe; quem bate
// nele toma o troco, e se o ataque chegou na batida o troco entra no tempo. Prato ao Alto (↑ S): anti-aéreo,
// invulnerável na subida. VIRADA (← S): gasta um nível, muda o tempo para 180 BPM por 5 s e repõe a fase (a
// próxima batida é logo em seguida): é como ele retoma o ritmo. No ar: Pulso no Ar (anel em diagonal) e
// Bumbo Cadente (cai de joelhos com as duas baquetas e o pouso solta duas ondas).
'use strict';

Object.assign(CHAR_DEFS.drum.poses, dcPoses({
  // rufar: cotovelos colados, as pontas alternam muito perto
  dcRollA: { hip: [6, -66], ln: 12, hd: -4, hF: [56, -14], hB: [34, -32], fF: [50, 0], fB: [-46, 0], swa: 18, ba: -44, glow: 0.5 },
  dcRollB: { hip: [8, -64], ln: 14, hd: -2, hF: [38, -30], hB: [56, -8], fF: [50, 0], fB: [-46, 0], swa: -44, ba: 16, glow: 0.5 },
  dcRollW: { hip: [-4, -72], ln: -2, hd: -6, hF: [26, -40], hB: [8, -40], fF: [44, 0], fB: [-46, 0], swa: -90, ba: -90, glow: 0.3 },
  dcRollEnd: { hip: [14, -58], ln: 24, hd: 2, hF: [58, 4], hB: [50, 14], fF: [58, 0], fB: [-48, 0], swa: 18, ba: 26, glow: 1 },
  // bumbo viajante: puxa o arco para a frente do corpo (aux) e bate nele com a baqueta da frente
  dcBumboW: { hip: [-10, -72], ln: -8, hd: -6, hF: [16, -56], hB: [10, -26], fF: [42, 0], fB: [-48, 0], swa: -140, ba: -40, aux: 1, glow: 0.5 },
  dcBumbo: { hip: [12, -60], ln: 22, hd: 2, hF: [50, 8], hB: [36, -8], fF: [54, 0], fB: [-48, 0], swa: 44, ba: 0, aux: 1, glow: 1 },
  // contratempo: uma perna à frente, as baquetas abertas, esperando
  dcCounterW: { hip: [-8, -70], ln: -4, hd: 0, hF: [34, -34], hB: [-34, -36], fF: [34, 0], fB: [-46, 0], swa: -130, ba: -50, glow: 0.3 },
  dcCounter: { hip: [-10, -66], ln: -8, hd: 6, hF: [34, -30], hB: [-36, -30], fF: [38, 0], fB: [-46, 0], swa: -146, ba: -34, glow: 0.8 },
  dcCounterHit: { hip: [20, -56], ln: 30, hd: 0, hF: [60, -6], hB: [52, 8], fF: [66, 0], fB: [-50, 0], swa: -4, ba: 12, glow: 1 },
  // prato ao alto: cruza as baquetas embaixo e abre lá em cima, como quem bate pratos
  dcCymbalW: { hip: [-2, -48], ln: 22, hd: 0, hF: [30, 26], hB: [22, 26], fF: [42, 0], fB: [-42, 0], swa: 112, ba: 70, glow: 0.4 },
  dcCymbal1: { hip: [6, -78], ln: 4, hd: -14, hF: [46, -26], hB: [40, -18], fF: [40, 0], fB: [-34, 0], swa: -58, ba: -44, glow: 0.9 },
  dcCymbal2: { hip: [6, -92], ln: -10, hd: -24, hF: [26, -58], hB: [16, -58], fF: [34, -4], fB: [-26, 0], swa: -116, ba: -60, glow: 1 },
  // virada: as duas baquetas varrem o arco de ponta a ponta (de lado, olhando para trás)
  dcFillA: { hip: [-4, -72], ln: -6, hd: -12, hF: [-14, -50], hB: [-44, -24], fF: [42, 0], fB: [-44, 0], swa: -150, ba: -160, glow: 0.5 },
  dcFillB: { hip: [-6, -74], ln: -10, hd: -14, hF: [-30, -44], hB: [-24, -48], fF: [42, 0], fB: [-44, 0], swa: 190, ba: -120, glow: 0.7 },
  dcFillC: { hip: [-2, -70], ln: -4, hd: -8, hF: [-40, -28], hB: [-6, -54], fF: [42, 0], fB: [-44, 0], swa: 160, ba: -80, glow: 0.9 },
  dcFillEnd: { hip: [4, -62], ln: 14, hd: 2, hF: [40, -40], hB: [-20, -46], fF: [46, 0], fB: [-46, 0], swa: -48, ba: -128, glow: 1 },
  // pulso no ar
  dcAirPulseW: { hip: [0, -88], ln: -14, hd: -6, hF: [12, -50], hB: [-8, -46], fF: [16, -30], fB: [-14, -18], swa: -130, ba: -110, glow: 0.7 },
  dcAirPulse: { hip: [0, -88], ln: 20, hd: 6, hF: [52, 6], hB: [40, 16], fF: [14, -34], fB: [-24, -16], swa: 30, ba: 44, glow: 1 },
  // bumbo cadente: as duas baquetas para o alto e cai de joelhos
  dcFallW: { hip: [0, -92], ln: -16, hd: -10, hF: [14, -58], hB: [-8, -58], fF: [12, -48], fB: [-14, -36], swa: -130, ba: -60, glow: 0.7 },
  dcFallDive: { hip: [0, -84], ln: 28, hd: 6, hF: [46, 26], hB: [30, 34], fF: [10, -46], fB: [-24, -40], swa: 70, ba: 84, glow: 1 },
  dcFallLand: { hip: [6, -40], ln: 34, hd: 10, hF: [46, 30], hB: [28, 32], fF: [50, 0], fB: [-46, 0], swa: 78, ba: 92, glow: 0.5 },
  // supremo: chama, sobe as baquetas, e o batuque
  dcXW: { hip: [-10, -76], ln: -10, hd: -14, hF: [18, -58], hB: [-4, -58], fF: [42, 0], fB: [-48, 0], swa: -110, ba: -70, glow: 1 },
  dcXStrike: { hip: [24, -58], ln: 28, hd: -6, hF: [62, -8], hB: [52, 4], fF: [76, 0], fB: [-52, 0], swa: -2, ba: 4, glow: 1 },
  dcXHitA: { hip: [10, -60], ln: 18, hd: 0, hF: [58, 2], hB: [10, -44], fF: [58, 0], fB: [-48, 0], swa: 26, ba: -120, glow: 1 },
  dcXHitB: { hip: [12, -60], ln: 20, hd: 0, hF: [10, -44], hB: [58, 2], fF: [58, 0], fB: [-48, 0], swa: -120, ba: 26, glow: 1 },
  dcXRaise: { hip: [-4, -84], ln: -14, hd: -20, hF: [14, -60], hB: [-8, -60], fF: [46, 0], fB: [-48, 0], swa: -130, ba: -60, glow: 1 },
  dcXFinal: { hip: [18, -44], ln: 42, hd: 10, hF: [52, 30], hB: [40, 36], fF: [64, 0], fB: [-52, 0], swa: 40, ba: 54, glow: 1 },
}));

// ---------- projéteis ----------
// Transe: o anel que sai do corpo a cada batida
PROJ.dcPulse = {
  life: 5, hits: 1, limit: 1, noClash: true, noReflect: true,
  hit: { dmg: 14, stun: 12, bstun: 6, kb: [150, 0], akb: [130, -220], stop: 2, h: 'mid', fx: 'dcPulse', sfx: 'dcRim', g: 6 },
  init(M, P, F) { P.x = F.x; P.y = F.y - 90; P.face = F.face; },
  step(M, P) { const F = M.fighters[P.owner]; P.x = F.x; P.y = F.y - 90; },
  box(P) { return [P.x - 150, P.y - 90, 300, 180]; },
};
// eco: a onda rasteira do nível 3; só encosta em quem já foi empurrado para longe (não atrapalha o combo colado)
const DC_ECHO_MIN = 150;
PROJ.dcEchoWave = {
  life: 30, hits: 1, limit: 1, noClash: true, noReflect: true,
  hit: { dmg: 16, stun: 22, bstun: 8, kb: [50, 0], akb: [50, -260], stop: 3, h: 'low', fx: 'dcWave', sfx: 'dcRim', g: 6 },
  init(M, P, F, O) { P.face = sgn(O.x - F.x) || F.face; P.x = F.x + P.face * 60; P.y = -30; P.vx = P.face * 1150; P.tooClose = true; },
  active(P) { return !P.tooClose; },
  step(M, P) {
    P.x += P.vx * DT;
    const F = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    P.tooClose = Math.abs(D.x - F.x) < DC_ECHO_MIN;
  },
  box(P) { return [P.x - 44, -76, 88, 76]; },
};
// bumbo viajante: anda em saltos só nas batidas e meias-batidas do dono e acerta ao pousar
const DC_HOP_DX = 150, DC_HOP_N = 6, DC_HOP_LAND = 3, DC_HOP_H = 84;
PROJ.dcBumbo = {
  life: 120, hits: 1, limit: 1, noClash: true, noReflect: true, onBeat: true,
  hit: { dmg: 54, stun: 24, bstun: 13, kb: [240, 0], akb: [220, -340], stop: 6, h: 'mid', fx: 'dcBum', sfx: 'dcTaiko', big: 1, chip: 5, g: 18 },
  init(M, P, F) { P.x = F.x + F.face * 74; P.y = 0; P.face = F.face; P.jt = 0; P.land = 0; P.x0 = P.x; P.x1 = P.x; },
  active(P) { return P.land > 0; },
  step(M, P) {
    const A = M.fighters[P.owner], half = Math.max(1, Math.round(A.dcP / 2));
    if (P.jt > 0) {
      P.jt--;
      const u = 1 - P.jt / DC_HOP_N;
      P.x = lerp(P.x0, P.x1, u);
      P.y = -Math.sin(u * Math.PI) * DC_HOP_H;
      if (P.jt === 0) { P.y = 0; P.land = DC_HOP_LAND; emit(M, 'drumHopLand', A, { px: P.x, id: P.id }); }
      return;
    }
    if (P.land > 0) P.land--;
    if (P.t > 2 && A.dcT % half === 0) {
      P.x0 = P.x; P.x1 = P.x + P.face * DC_HOP_DX; P.jt = DC_HOP_N;
      if (Math.abs(P.x1) > ARENA.half) killProj(M, P, 'wall');
    }
  },
  box(P) { return [P.x - 92, -110, 184, 110]; },
};
// pulso no ar: um anel em diagonal
PROJ.dcAirRing = {
  life: 40, hits: 1, limit: 1, noClash: true,
  hit: { dmg: 48, stun: 22, bstun: 12, kb: [260, -220], akb: [280, -260], stop: 5, h: 'high', fx: 'dcWave', sfx: 'dcTaiko', chip: 4, g: 16 },
  init(M, P, F) { P.x = F.x + F.face * 66; P.y = F.y - 86; P.vx = F.face * 960; P.vy = 640; P.face = F.face; },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    if (P.y >= -18) { emit(M, 'drumHopLand', M.fighters[P.owner], { px: P.x, id: P.id, soft: true }); killProj(M, P, 'ground'); }
  },
  box(P) { return [P.x - 50, P.y - 46, 100, 92]; },
};
// as duas ondas do pouso do Bumbo Cadente
PROJ.dcDropWave = {
  life: 26, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 20, bstun: 9, kb: [260, 0], akb: [220, -300], stop: 4, h: 'low', fx: 'dcWave', sfx: 'dcRim', chip: 3, g: 10 },
  init(M, P, F, O, o) { P.face = o.dir; P.x = F.x + o.dir * 44; P.y = -24; P.vx = o.dir * 880; },
  box(P) { return [P.x - 40, -70, 80, 70]; },
};

Object.assign(MOVES.drum, {
  // rufar: parado, seis toques alternados que prendem o oponente; o último o solta
  SN: {
    name: 'Rufar', s: 7, a: 26, r: 16, special: true, multi: true,
    anim: [[0, 'ready'], [4, 'dcRollW', 'o'], [7, { p: 'dcRollA', gh: 0.8 }, 'snap'], [11, { p: 'dcRollB', gh: 0.8 }, 'snap'], [15, { p: 'dcRollA', gh: 0.8 }, 'snap'], [19, { p: 'dcRollB', gh: 0.8 }, 'snap'], [23, { p: 'dcRollA', gh: 0.8 }, 'snap'], [28, { p: 'dcRollW', gh: 0.3 }, 'o'], [31, { p: 'dcRollEnd', gh: 1 }, 'snap'], [36, 'dcRollEnd'], [49, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [8, 60], [28, 40], [31, 220], [34, 0]],
    hits: [
      { f: 7, n: 2, seg: DC_FRONT, pad: 22, dmg: 12, stun: 22, bstun: 8, kb: [50, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim', g: 4 },
      { f: 11, n: 2, seg: DC_BACK, pad: 22, dmg: 12, stun: 22, bstun: 8, kb: [50, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim', g: 4 },
      { f: 15, n: 2, seg: DC_FRONT, pad: 22, dmg: 12, stun: 22, bstun: 8, kb: [50, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim', g: 4 },
      { f: 19, n: 2, seg: DC_BACK, pad: 22, dmg: 12, stun: 22, bstun: 8, kb: [50, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim', g: 4 },
      { f: 23, n: 2, seg: DC_FRONT, pad: 22, dmg: 12, stun: 24, bstun: 8, kb: [40, 0], stop: 2, h: 'mid', fx: 'dcTok', sfx: 'dcRim', g: 4 },
      { f: 31, n: 3, seg: DC_BOTH, pad: 24, dmg: 40, stun: 26, bstun: 14, kb: [520, -120], wb: true, stop: 8, h: 'mid', fx: 'dcBum', sfx: 'dcTaiko', big: 1, g: 18, chip: 3 },
    ],
    ev: [[3, 'dcRollFx'], [31, 'dcFloorRing']],
    cancel: ['X'], cw: [31, 42],
  },
  // bumbo viajante: bate no tambor do arco e solta o anel que caminha pela batida
  SF: {
    name: 'Bumbo Viajante', s: 11, a: 4, r: 18, special: true,
    anim: [[0, 'ready'], [6, { p: 'dcBumboW', gh: 0.2 }, 'o'], [11, { p: 'dcBumbo', gh: 1 }, 'snap'], [15, 'dcBumbo'], [24, { p: 'dcBumbo', glow: 0.2, hip: [8, -64] }, 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [8, 60], [12, 0]],
    proj: [[11, 'dcBumbo', {}]],
    ev: [[6, 'dcWhoosh'], [11, 'dcDrumSlap']],
    cancel: ['X'], cw: [14, 28], whiffCancel: false,
  },
  // contratempo: espera; quem bate nele toma o troco. O troco é o SDX
  SD: {
    name: 'Contratempo', s: 3, a: 26, r: 16, special: true, counter: [3, 28], counterMove: 'SDX', counterStay: true, counterInv: 12,
    anim: [[0, 'ready'], [3, 'dcCounterW', 'o'], [6, { p: 'dcCounter', gh: 0.3 }, 'o'], [28, { p: 'dcCounter', hd: 8 }, 'sine'], [45, 'ready', 'sine']],
    ev: [[3, 'dcCounterStance']],
  },
  SDX: {
    name: 'Troco no Contratempo', s: 4, a: 5, r: 18, special: true,
    anim: [[0, 'dcCounter'], [2, { p: 'dcCounter', hip: [-14, -62] }, 'o'], [4, { p: 'dcCounterHit', gh: 1 }, 'snap'], [9, 'dcCounterHit'], [18, { p: 'dcJabEnd', gh: 0.2 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 780], [6, 300], [9, 0]],
    hits: [{ f: 4, n: 5, seg: DC_BOTH, pad: 28, dmg: 74, stun: 30, bstun: 14, kb: [600, -180], akb: [600, -240], wb: true, stop: 9, h: 'mid', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2, unblock: true, g: 24 }],
    ev: [[2, 'dcStep'], [4, 'dcAirRing']],
    cancel: ['X'], cw: [4, 20],
  },
  // prato ao alto: invulnerável na subida, as baquetas sobem cruzadas e abrem lá em cima
  SU: {
    name: 'Prato ao Alto', s: 6, a: 7, r: 26, special: true, multi: true, inv: [1, 8],
    anim: [[0, 'ready'], [3, 'dcCymbalW', 'o'], [6, { p: 'dcCymbal1', gh: 0.9 }, 'snap'], [10, { p: 'dcCymbal2', gh: 0.9 }], [14, { p: 'dcCymbal2', gh: 0.4 }], [26, { p: 'dcFall', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 40], [10, 0]],
    hits: [
      { f: 6, n: 4, seg: DC_BOTH, pad: 28, dmg: 34, stun: 34, bstun: 13, kb: [40, -740], akb: [40, -660], stop: 5, h: 'high', fx: 'dcBum', sfx: 'dcRim', g: 10 },
      { f: 10, n: 3, seg: DC_BOTH, pad: 34, dmg: 52, stun: 34, bstun: 13, kb: [100, -1120], akb: [100, -1100], stop: 8, h: 'high', fx: 'dcCymbal', sfx: 'dcCymbal', big: 1, g: 14 },
    ],
    ev: [[3, 'dcWhoosh'], [10, 'dcCymbalFx']],
    cancel: ['X'], cw: [10, 26],
  },
  // virada: as baquetas varrem o arco de ponta a ponta; muda o tempo e repõe a fase
  SB: {
    name: 'Virada', s: 4, a: 8, r: 10, special: true, cd: 360,
    anim: [[0, 'ready'], [2, 'dcFillA', 'o'], [4, { p: 'dcFillB', gh: 0.7 }, 'o'], [6, { p: 'dcFillC', gh: 0.7 }, 'o'], [8, { p: 'dcFillEnd', gh: 1 }, 'snap'], [14, 'dcFillEnd'], [22, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 8) return;
      dcSetLv(M, F, F.dcLv - 1, 'virada');
      F.dcP = DC_VIR_BEAT; F.dcVirT = DC_VIR_T; F.dcT = DC_VIR_BEAT - DC_VIR_PHASE; F.dcMiss = 0;
      emit(M, 'drumVirada', F, { t: DC_VIR_T });
    },
    ev: [[1, 'dcFillFx']],
    cancel: ['L1', 'LF', 'LD', 'K', 'KF', 'KD', 'H', 'HF', 'SF', 'SN', 'X'], cw: [9, 20], whiffCancel: true,
  },

  // ---------- no ar ----------
  // pulso no ar: as duas baquetas descem e o anel vai em diagonal
  JS: {
    name: 'Pulso no Ar', s: 7, a: 4, r: 16, air: true, special: true, landLag: 7,
    anim: [[0, 'dcFall'], [4, 'dcAirPulseW', 'o'], [7, { p: 'dcAirPulse', gh: 0.8 }, 'snap'], [11, 'dcAirPulse'], [27, 'dcFall', 'sine']],
    proj: [[7, 'dcAirRing', {}]],
    impulse: [[7, -160]],
    ev: [[4, 'dcWhoosh'], [7, 'dcAirRing']],
    cancel: ['JSD'], cw: [7, 22], whiffCancel: true,
  },
  // bumbo cadente: cai de joelhos com as duas baquetas; o pouso solta duas ondas; quica se acertar
  JSD: {
    name: 'Bumbo Cadente', s: 8, a: 22, r: 8, air: true, special: true, landEnds: true, landLag: 10, hitBounce: [160, 740],
    anim: [[0, 'dcFall'], [5, 'dcFallW', 'o'], [8, { p: 'dcFallDive', gh: 1 }, 'snap'], [30, { p: 'dcFallDive', gh: 0.8 }], [38, 'dcFall', 'sine']],
    impulse: [[8, 1500, 260]],
    hits: [{ f: 8, n: 22, seg: [DC_BOTH[0], DC_BOTH[1], ['hip', 'neck']], pad: 22, dmg: 58, stun: 26, bstun: 14, kb: [140, -420], akb: [120, 900], gb: true, stop: 8, h: 'high', fx: 'dcBum', sfx: 'dcTaiko', big: 1, g: 22 }],
    ev: [[5, 'dcWhoosh']],
    onLand(M, F, O) {
      for (const dir of [-1, 1]) spawnProjectile(M, F, O, 'dcDropWave', { dir });
      emit(M, 'mvfx', F, { name: 'dcSlamLand', o: {}, mv: 'JSD' });
    },
  },

  // ---------- supremo: Batuque Final ----------
  X: {
    name: 'Batuque Final', super: true, special: true, freeze: 44, s: 48, a: 5, r: 28,
    // o tempo para durante a chamada: as baquetas sobem, o arco cresce e o golpe sai logo depois
    anim: [[0, 'ready'], [14, { p: 'dcXW', gh: 0.2 }, 'o'], [40, { p: 'dcXW', hd: -20, gh: 0.4 }, 'sine'], [48, { p: 'dcXStrike', gh: 1 }, 'snap'], [53, 'dcXStrike'], [66, { p: 'dcJabEnd', gh: 0 }, 'o'], [81, 'ready', 'sine']],
    vel: [[0, 0], [44, 0], [46, 680], [50, 120], [53, 0]],
    hits: [{ f: 48, n: 5, seg: DC_BOTH, pad: 34, dmg: 36, stun: 40, bstun: 26, kb: [100, -200], stop: 10, h: 'mid', fx: 'dcBoom', sfx: 'dcTaikoBig', chip: 30, g: 60, big: 2, cine: 'dcBatuque' }],
    ev: [[3, 'dcXCharge'], [48, 'dcAirRing']],
  },
});

CHAR_DEFS.drum.anims['cine.dcBatuque'] = {
  k: [
    [0, { p: 'dcXStrike', glow: 1 }], [10, { p: 'dcXRaise', gh: 0.4 }, 'o'],
    // oito pancadas no tempo: alterna as baquetas, o corpo inteiro acompanha
    [18, { p: 'dcXHitA', gh: 1 }, 'snap'], [26, { p: 'dcXRaise', gh: 0.3 }, 'o'], [33, { p: 'dcXHitB', gh: 1 }, 'snap'], [41, { p: 'dcXRaise', gh: 0.3 }, 'o'],
    [48, { p: 'dcXHitA', gh: 1 }, 'snap'], [56, { p: 'dcXRaise', gh: 0.3 }, 'o'], [63, { p: 'dcXHitB', gh: 1 }, 'snap'], [71, { p: 'dcXRaise', gh: 0.3 }, 'o'],
    [78, { p: 'dcXHitA', gh: 1 }, 'snap'], [86, { p: 'dcXRaise', gh: 0.3 }, 'o'], [93, { p: 'dcXHitB', gh: 1 }, 'snap'], [101, { p: 'dcXRaise', gh: 0.3 }, 'o'],
    [108, { p: 'dcXHitA', gh: 1 }, 'snap'], [116, { p: 'dcXRaise', gh: 0.3 }, 'o'], [123, { p: 'dcXHitB', gh: 1 }, 'snap'],
    // ergue as duas lá no alto, segura e desce no estrondo
    [132, { p: 'dcXRaise', hd: -24, hip: [-6, -92] }, 'o'], [156, { p: 'dcXRaise', hd: -28, hip: [-8, -96] }, 'sine'],
    [160, { p: 'dcXFinal', gh: 1 }, 'snap'], [178, { p: 'dcXFinal', gh: 0.2 }], [200, { p: 'dcLand', glow: 0.4, gh: 0 }, 'sine'], [216, { p: 'ready', glow: 0 }, 'sine'],
  ],
  blend: 2,
};

// a vítima fica presa num tambor de ar à frente dele, sacudindo a cada pancada; no estrondo voa dali
const DC_X_BEATS = [18, 33, 48, 63, 78, 93, 108, 123];
const DC_X_LV_BONUS = 14; // dano por nível do Compasso gasto no supremo
CINE.dcBatuque = {
  len: 216, aAnim: 'cine.dcBatuque',
  vAnim: [[0, 'cineHit'], [10, 'cineHitLoop'], [132, 'cineHit'], [156, 'cineFall']],
  setup(M, A, D) {
    dcEnsure(M, A);
    // o Compasso inteiro vira dano: gasta todos os níveis
    const bonus = A.dcLv * DC_X_LV_BONUS;
    if (bonus > 0) { D.hp = Math.max(1, D.hp - bonus); D.comboDmg += bonus; }
    emit(M, 'drumBurn', A, { lv: A.dcLv, bonus });
    A.dcLv = 0; A.dcMiss = 0;
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const ax = clamp(A.x, -lim + 160, lim - 160), vx = ax + f * 128;
    const v = [[0, D.x, D.y], [10, vx, -40, 'o']];
    DC_X_BEATS.forEach((b, i) => { v.push([b, vx + f * (10 + i), -30 - i * 6, 'o']); v.push([b + 7, vx + f * (2 + i), -34 - i * 8, 'sine']); });
    v.push([140, vx, -150, 'o'], [156, vx, -170, 'sine'], [160, vx, -30, 'i2']);
    return { a: [[0, A.x, 0], [10, ax, 0], [216, ax, 0]], v };
  },
  events: [
    [2, 'dcXRingOpen'],
    ...DC_X_BEATS.flatMap((b, i) => [[b, 'dmg', { dmg: 20, fx: 'dcBum', sfx: 'dcTaiko', big: i > 5 ? 2 : 1 }], [b, 'dcXBeat', { i }]]),
    [132, 'dcXHold'], [160, 'dcXBoom'],
  ],
  final: { f: 160, hit: { dmg: 100, stun: 44, kb: [760, -520], wb: true, stop: 18, h: 'mid', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 } },
  cam: [[0, 'victim', 1.15], [12, 'mid', 1.0], [120, 'mid', 1.08], [132, 'mid', 0.9], [156, 'mid', 0.86], [162, 'victim', 1.2], [186, 'mid', 1.0]],
};

// IA: de perto começa a rota quando o primeiro acerto vai cair na batida; do meio usa o Bumbo Viajante e o
// empurrão; usa o Contratempo como resposta e a Virada para retomar o ritmo quando o nível vai cair
function dcAiHook(AI, M, F, O, dist) {
  if (!F.dcP) return undefined;
  const data = AI_DATA.drum, cfg = AI.cfg, C = charOf(F);
  // retoma o ritmo: mais de metade do caminho para perder um nível
  if (F.dcLv >= 1 && !(F.cd.SB > 0) && F.dcMiss >= 5 && aiRand(AI) < 0.03) return aiPress(AI, F, 'SB');
  if (dist < data.range + 20 && M.frame >= (AI.dcNext || 0)) {
    const t = dcToBeat(F);
    const fits = data.combos.filter(r => { const m = C.moves[r[0]]; return m && !m.air && Math.abs(t - m.s) <= 3; });
    if (fits.length && aiRand(AI) < 0.08 + cfg.aggr * 0.16) {
      AI.dcNext = M.frame + 10;
      return aiStartCombo(AI, M, F, O, aiRoute(AI, F, fits));
    }
  }
  return undefined;
}
// perto do oponente, fora da batida ele segura o ataque
function dcAiHold(AI, M, F) {
  if (!F.dcP) return false;
  return !dcOnBeatNow(F) && dcToBeat(F) > 9 && aiRand(AI) < 0.8;
}
AI_DATA.drum = {
  plan: 'poke', range: 150, keep: 240,
  poke: ['L1', 'LF', 'K', 'L1', 'KD', 'HF'], far: ['SF', 'SF', 'HF'], mid: ['SF', 'HF', 'KF', 'LF'], approach: ['KF', 'LF', 'SF'],
  antiAir: ['SU', 'HU', 'LU'], counter: 'SD', aiHook: dcAiHook, holdAttack: dcAiHold,
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['L1', 'L2', 'SN'], ['K', 'SF'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['KD', 'KD2', 'KCD'], ['LB', 'LB2', 'LCB'], ['KU', 'KU2', 'KCU'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
};
