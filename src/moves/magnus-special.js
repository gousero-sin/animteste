// Magnus — especiais com controle real de Stage Props (SN, SF, SD, SU, SB, JS, JSD),
// projéteis ferromagnéticos (PROJ.mgn*), Supremo Colapso Magnético em 3 atos (CINE.mgnCollapse >= 295 dmg) e IA.
'use strict';

const MGN_X_OPEN = 20;
const MGN_X_LEN = 256, MGN_X_FINAL = 196;
const MGN_X_STRIKES = [[68, 38], [104, 42], [140, 46]];
const MGN_X_FINAL_DMG = 154; // 20 + 38 + 42 + 46 + 154 = 300 base (+ até 30 por estilhaços gastos!)

// ---------- ajudas seguras para Stage Props (sempre guardadas!) ----------
function mgnPullProps(M, F) {
  let grabbed = 0;
  if (typeof propsFindNear === 'function' && typeof propGrab === 'function' && typeof propsHeldBy === 'function') {
    const held = propsHeldBy(M, F.slot);
    if (held.length < 2) {
      const near = propsFindNear(M, F.x, F.y - 80, 680, pr => pr.heldBy < 0);
      // Prioriza objetos metálicos (metal: true), mantendo ordem determinística por distância
      near.sort((a, b) => (b.metal ? 1 : 0) - (a.metal ? 1 : 0));
      const slots = [[-44, -148], [52, -134]];
      for (const pr of near) {
        if (held.length + grabbed >= 2) break;
        const off = slots[(held.length + grabbed) % slots.length];
        if (propGrab(M, pr, F, off[0], off[1], 360)) {
          grabbed++;
          emit(M, 'mgnPropPull', F, { id: pr.id, kind: pr.kind, metal: pr.metal, px: pr.x, py: pr.y - pr.h * 0.5 });
        }
      }
    }
  }
  return grabbed;
}

function mgnHurlHeldProp(M, F, O, diagDown) {
  if (typeof propsHeldBy !== 'function' || typeof propLaunch !== 'function') return false;
  const held = propsHeldBy(M, F.slot);
  if (!held.length) return false;
  const pr = held[0];
  const dx = (O.x - pr.x) || (F.face * 260);
  const dy = ((O.y - 88) - (pr.y - pr.h * 0.5));
  const dist = Math.hypot(dx, dy) || 1;
  const sp = pr.metal ? 1280 : 1060;
  let vx = F.face * Math.max(760, Math.abs(dx / dist) * sp);
  let vy = diagDown ? Math.max(420, (dy / dist) * sp) : clamp((dy / dist) * sp, -320, 260);
  if (diagDown && vy < 360) { vx = F.face * sp * 0.78; vy = sp * 0.58; }
  propLaunch(M, pr, F, vx, vy, { magBoost: pr.metal ? 1.8 : 1.35, spin: 16 });
  emit(M, 'mgnPropLaunch', F, { id: pr.id, kind: pr.kind, metal: pr.metal, px: pr.x, py: pr.y - pr.h * 0.5 });
  return true;
}

function mgnRepelFrontProps(M, F) {
  if (typeof propsFindNear !== 'function' || typeof propLaunch !== 'function') return 0;
  const near = propsFindNear(M, F.x + F.face * 130, F.y - 70, 260, pr => pr.heldBy < 0);
  let count = 0;
  for (const pr of near) {
    if ((pr.x - F.x) * F.face < -25) continue;
    const sp = pr.metal ? 1140 : 880;
    propLaunch(M, pr, F, F.face * sp, -220, { magBoost: pr.metal ? 1.65 : 1.25, spin: 14 });
    emit(M, 'mgnPropLaunch', F, { id: pr.id, kind: pr.kind, metal: pr.metal, px: pr.x, py: pr.y - pr.h * 0.5 });
    count++;
  }
  return count;
}

function mgnShakeNearbyProps(M, F, O) {
  if (typeof propsFindNear !== 'function' || typeof propLaunch !== 'function') return 0;
  const near = propsFindNear(M, F.x, -40, 360, pr => pr.heldBy < 0);
  let count = 0;
  for (const pr of near) {
    const dir = sgn(O.x - pr.x) || F.face;
    propLaunch(M, pr, F, dir * (pr.metal ? 820 : 620), -460, { magBoost: pr.metal ? 1.5 : 1.2, spin: 13 });
    count++;
  }
  return count;
}

Object.assign(MGN_DEF.poses, mgnPoses({
  // SN — Lança Magnética
  mgnRailW: { hip: [-10, -88], ln: -6, hd: -4, hF: [16, -28], hB: [-26, -12], fF: [30, 0], fB: [-34, 0], pl: 28, pa: -20, aux: 1, glow: 0.6 },
  mgnRailFire: { hip: [16, -84], ln: 18, hd: -10, hF: [60, -18], hB: [-34, 10], fF: [50, 0], fB: [-34, -2], pl: 50, pa: -4, aux: 2, glow: 1 },
  mgnRailOver: { hip: [14, -86], ln: 12, hd: -6, hF: [52, -16], hB: [-30, 12], fF: [46, 0], fB: [-34, 0], pl: 26, pa: -6, aux: 0, glow: 0.4 },
  // SF — Onda Ferromagnética
  mgnSurgeW: { hip: [-14, -80], ln: 8, hd: -6, hF: [10, -10], hB: [-34, 12], fF: [26, 0], fB: [-44, 0], pl: 28, pa: 0, aux: 2, glow: 0.65 },
  mgnSurge: { hip: [28, -76], ln: 32, hd: -14, hF: [62, -14], hB: [-22, 16], fF: [66, -2], fB: [-40, -8], pl: 56, pa: -2, aux: 1, glow: 1 },
  mgnSurgeOver: { hip: [30, -76], ln: 34, hd: -10, hF: [58, -10], hB: [-24, 18], fF: [66, 0], fB: [-40, -6], pl: 36, pa: 4, aux: 0, glow: 0.55 },
  // SD — Atração Polar / Levitar Metal
  mgnPullW: { hip: [-6, -78], ln: 10, hd: -2, hF: [52, -12], hB: [-38, -8], fF: [36, 0], fB: [-36, 0], pl: 40, pa: -18, aux: 4, glow: 0.7 },
  mgnPullIn: { hip: [-10, -90], ln: -10, hd: -10, hF: [28, -38], hB: [-26, -34], fF: [32, 0], fB: [-36, 0], pl: 34, pa: -84, aux: 4, glow: 1 },
  // SU — Vórtice Eletromagnético
  mgnVortexW: { hip: [-4, -62], ln: 24, hd: -4, hF: [24, 24], hB: [-24, 24], fF: [32, 0], fB: [-36, 0], pl: 26, pa: 50, aux: 4, glow: 0.65 },
  mgnVortexUp: { hip: [6, -98], ln: -14, hd: -22, hF: [42, -52], hB: [-38, -42], fF: [16, -32], fB: [-14, -18], pl: 46, pa: -82, aux: 4, glow: 1 },
  // SB — Escudo de Campo Polar
  mgnShieldW: { hip: [-6, -86], ln: -4, hd: 0, hF: [34, -22], hB: [18, -12], fF: [32, 0], fB: [-34, 0], pl: 34, pa: -16, aux: 3, glow: 0.75 },
  mgnShieldOut: { hip: [-4, -90], ln: -8, hd: -4, hF: [52, -24], hB: [-48, -22], fF: [34, 0], fB: [-36, 0], pl: 44, pa: -10, aux: 3, glow: 1 },
  // JS & JSD — aéreos
  mgnAirBarrageW: { hip: [0, -94], ln: -8, hd: 4, hF: [28, -34], hB: [-30, -24], fF: [18, -34], fB: [-14, -20], pl: 26, pa: -40, aux: 1, glow: 0.65 },
  mgnAirBarrage: { hip: [0, -92], ln: 18, hd: 10, hF: [52, 14], hB: [-28, -14], fF: [-10, -34], fB: [-28, -22], pl: 44, pa: 38, aux: 2, glow: 1 },
  mgnDiveW: { hip: [0, -98], ln: -18, hd: -8, hF: [30, -48], hB: [-30, -44], fF: [18, -38], fB: [-16, -24], pl: 32, pa: -86, aux: 4, glow: 0.75 },
  mgnDive: { hip: [0, -86], ln: 40, hd: 16, hF: [44, 34], hB: [-16, 26], fF: [-20, -38], fB: [-38, -24], pl: 46, pa: 68, aux: 2, glow: 1 },
  // Supremo X — Colapso Magnético
  mgnXCast: { hip: [16, -86], ln: 16, hd: -10, hF: [60, -20], hB: [-34, -10], fF: [52, 0], fB: [-36, -4], pl: 52, pa: -6, aux: 4, glow: 1 },
  mgnXFloat: { hip: [0, -112], ln: -10, hd: -14, hF: [56, -46], hB: [-54, -44], fF: [12, -24], fB: [-14, -18], pl: 44, pa: -84, aux: 4, glow: 1 },
  mgnXCrushA: { hip: [0, -108], ln: 8, hd: 4, hF: [44, -24], hB: [36, -18], fF: [14, -22], fB: [-14, -16], pl: 46, pa: -18, aux: 4, glow: 1 },
  mgnXCrushB: { hip: [0, -102], ln: 24, hd: 14, hF: [48, 22], hB: [32, 24], fF: [-10, -26], fB: [-26, -18], pl: 54, pa: 56, aux: 4, glow: 1 },
}));

Object.assign(MOVES.magnus, {
  SN: {
    name: 'Lança Magnética', s: 9, a: 4, r: 17, special: true,
    desc: 'Arremessa em alta velocidade um objeto de cenário levitado (com bônus metálico!) junto a um raio polar. Sem objeto, consome 1 estilhaço de aço para disparar lança perfurante ou dispara pulso metálico.',
    anim: [[0, 'ready'], [4, 'mgnRailW', 'o'], [9, { p: 'mgnRailFire', gh: 0.75 }, 'snap'], [13, { p: 'mgnRailOver', gh: 0.25 }, 'o'], [30, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 9) return;
      mgnInit(M, F);
      if (mgnHurlHeldProp(M, F, O, false)) {
        spawnProjectile(M, F, O, 'mgnRailBolt');
      } else if (F.mgnShards > 0) {
        F.mgnShards--;
        spawnProjectile(M, F, O, 'mgnSteelSpike');
      } else {
        spawnProjectile(M, F, O, 'mgnIronBolt');
      }
    },
    ev: [[5, 'mgnGlintFx'], [9, 'mgnRailFx']],
    cancel: ['X'], cw: [9, 24],
  },
  SF: {
    name: 'Onda Ferromagnética', s: 9, a: 10, r: 17, special: true,
    desc: 'Avança numa investida de lâmina magnética, repelindo qualquer objeto solto à sua frente diretamente contra o adversário.',
    anim: [
      [0, 'ready'], [4, { p: 'mgnSurgeW', gh: 0.35 }, 'o'], [9, { p: 'mgnSurge', gh: 1 }, 'snap'],
      [19, { p: 'mgnSurgeOver', gh: 0.45 }, 'o'], [36, 'ready', 'sine'],
    ],
    vel: [[0, 0], [8, 0], [9, 920], [16, 420], [21, 0]],
    script(M, F, O, f) {
      if (f === 9) mgnRepelFrontProps(M, F);
      void O;
    },
    hits: [{ f: 9, n: 10, seg: MGN_REACH, pad: 26, dmg: 60, stun: 28, bstun: 15, kb: [580, -140], akb: [560, -260], wb: true, stop: 8, h: 'mid', fx: 'mgnCrush', sfx: 'mgnCrush', big: 1, chip: 4, mgnMag: true }],
    ev: [[5, 'mgnStepFx'], [9, 'mgnSurgeFx']],
    cancel: ['X'], cw: [11, 28],
  },
  SD: {
    name: 'Atração Polar', s: 8, a: 6, r: 16, special: true, cd: 65,
    desc: 'Puxa objetos próximos do cenário (priorizando metais em até 680px) para levitar em órbita ao seu redor ou arranca placas de aço do solo (+1 a +2 cargas), puxando rivais próximos.',
    anim: [[0, 'ready'], [4, 'mgnPullW', 'o'], [8, { p: 'mgnPullIn', gh: 0.7 }, 'snap'], [14, { p: 'mgnPullIn', glow: 0.6 }, 'sine'], [30, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 8) return;
      const grabbed = mgnPullProps(M, F);
      const gain = grabbed > 0 ? 1 : 2;
      const added = mgnAddShards(M, F, gain, grabbed > 0 ? 'pull' : 'rip');
      if (grabbed === 0) emit(M, 'mgnRipMetal', F, { added, shards: F.mgnShards });
      void O;
    },
    hits: [{ f: 8, n: 6, box: [10, -185, 225, 175], dmg: 30, stun: 24, bstun: 12, kb: [0, 0], pullTo: 102, stop: 6, h: 'mid', fx: 'mgnPulse', sfx: 'mgnPull', chip: 2, mgnMag: true }],
    ev: [[4, 'mgnGlintFx'], [8, 'mgnPullFx']],
    cancel: ['X'], cw: [9, 22],
  },
  SU: {
    name: 'Vórtice Eletromagnético', s: 5, a: 12, r: 17, special: true, landEnds: true, landLag: 8,
    desc: 'Antiaéreo invulnerável na saída: ergue-se em um vórtice polar que rasga metal para o alto, prepara a levitação aérea e gera +1 carga de aço ao acertar.',
    anim: [[0, 'ready'], [3, 'mgnVortexW', 'o'], [5, { p: 'mgnVortexUp', gh: 1 }, 'snap'], [17, { p: 'mgnGlide', gh: 0.5 }, 'o'], [34, 'mgnFall', 'sine']],
    inv: [1, 6],
    impulse: [[5, -1140, 120]],
    hits: [{ f: 5, n: 12, box: [-55, -210, 190, 210], dmg: 58, stun: 30, bstun: 14, kb: [95, -960], akb: [100, -980], stop: 8, h: 'mid', fx: 'mgnSteel', sfx: 'mgnVortex', big: 1, chip: 4, mgnMag: true, mgnGainShard: true }],
    ev: [[5, 'mgnVortexFx']],
    cancel: ['X'], cw: [8, 24],
  },
  SB: {
    name: 'Escudo de Campo Polar', s: 5, a: 8, r: 15, special: true, cd: 120,
    desc: 'Projeta uma cúpula eletromagnética que reflete projéteis, absorve ataques, repele rivais próximos e gera +1 carga de aço a cada golpe absorvido.',
    anim: [[0, 'ready'], [3, 'mgnShieldW', 'o'], [5, { p: 'mgnShieldOut', gh: 0.8 }, 'snap'], [13, { p: 'mgnShieldOut', glow: 0.7 }, 'sine'], [28, 'ready', 'sine']],
    reflect: [4, 18],
    reflectBox: [-75, -210, 195, 210],
    hits: [{ f: 5, n: 8, box: [-70, -185, 210, 185], dmg: 26, stun: 22, bstun: 12, kb: [560, -140], akb: [520, -260], stop: 6, h: 'mid', fx: 'mgnPulse', sfx: 'mgnShield', mgnMag: true }],
    ev: [[5, 'mgnShieldFx']],
    cancel: ['X'], cw: [8, 22],
  },
  JS: {
    name: 'Chuva de Estilhaços', s: 7, a: 5, r: 14, air: true, special: true, landLag: 5,
    desc: 'No ar, arremessa um objeto levitado na diagonal para baixo ou dispara estilhaços magnetizados em leque (consome 1 carga para 3 lâminas perfurantes).',
    anim: [[0, 'mgnFall'], [4, 'mgnAirBarrageW', 'o'], [7, { p: 'mgnAirBarrage', gh: 0.7 }, 'snap'], [12, { p: 'mgnGlide', gh: 0.25 }, 'o'], [26, 'mgnFall', 'sine']],
    impulse: [[7, -320, -90]],
    script(M, F, O, f) {
      if (f !== 7) return;
      mgnInit(M, F);
      if (mgnHurlHeldProp(M, F, O, true)) {
        spawnProjectile(M, F, O, 'mgnAirShard', { ang: 40 });
      } else if (F.mgnShards > 0) {
        F.mgnShards--;
        spawnProjectile(M, F, O, 'mgnAirShard', { ang: 24, boost: 1 });
        spawnProjectile(M, F, O, 'mgnAirShard', { ang: 42, boost: 1 });
        spawnProjectile(M, F, O, 'mgnAirShard', { ang: 58, boost: 1 });
      } else {
        spawnProjectile(M, F, O, 'mgnAirShard', { ang: 30, boost: 0 });
        spawnProjectile(M, F, O, 'mgnAirShard', { ang: 50, boost: 0 });
      }
    },
    ev: [[4, 'mgnGlintFx'], [7, 'mgnAirBarrageFx']],
  },
  JSD: {
    name: 'Queda Magnética', s: 7, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 9,
    desc: 'Desaba em mergulho eletromagnético que quica ao acertar e libera uma onda metálica ao tocar o chão, arremessando objetos próximos do cenário.',
    anim: [[0, 'mgnFall'], [4, 'mgnDiveW', 'o'], [7, { p: 'mgnDive', gh: 1 }, 'snap'], [25, { p: 'mgnDive', gh: 0.5 }], [37, 'mgnFall', 'sine']],
    impulse: [[7, 1540, 150]],
    hitBounce: [240, 820],
    hits: [{ f: 7, n: 18, seg: MGN_REACH, pad: 26, dmg: 56, stun: 24, bstun: 14, kb: [240, -240], akb: [200, 820], gb: true, stop: 8, h: 'high', fx: 'mgnCrush', sfx: 'mgnCrush', big: 1, chip: 4, mgnMag: true }],
    ev: [[4, 'mgnGlintFx'], [7, 'mgnDiveFx']],
    onLand(M, F) {
      const O = M.fighters[1 - F.slot];
      const shook = mgnShakeNearbyProps(M, F, O);
      emit(M, 'mvfx', F, { name: 'mgnQuakeFx', o: { r: 110, shook }, mv: 'JSD' });
    },
  },
  X: {
    name: 'Colapso Magnético', super: true, special: true, freeze: 20,
    desc: 'Dispara uma onda de singularidade polar. Ao acertar, Magnus levita aos céus, arranca vigas colossais, vergalhões e objetos da arena numa esfera metálica giratória e esmaga o rival contra o solo!',
    s: 15, a: 8, r: 24,
    anim: [
      [0, 'ready'], [5, { p: 'mgnCrushW', glow: 1, gh: 0.4 }, 'o'], [11, { p: 'mgnCrushW', hip: [-14, -96], glow: 1, gh: 0.8 }],
      [15, { p: 'mgnXCast', gh: 1, glow: 1 }, 'snap'], [23, { p: 'mgnXCast', gh: 0.65 }], [35, 'mgnBrake', 'o'], [47, 'ready', 'sine'],
    ],
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 22) chaseTo(F, O, 96, 1360);
      else F.vx *= 0.8;
    },
    hits: [{ f: 15, n: 8, box: [10, -210, 290, 200], dmg: MGN_X_OPEN, stun: 40, bstun: 26, kb: [50, -180], stop: 10, h: 'mid', fx: 'mgnPolarBurst', sfx: 'mgnXCall', big: 2, chip: 24, g: 60, cine: 'mgnCollapse' }],
    ev: [[2, 'mgnXCallFx'], [15, 'mgnXWaveFx']],
  },
});

// ---------- projéteis ferromagnéticos ----------
PROJ.mgnIronBolt = {
  life: 44, hits: 1, w: 62, h: 26, noReflect: false,
  hit: { dmg: 36, stun: 19, bstun: 12, kb: [290, 0], akb: [260, -280], stop: 5, h: 'mid', fx: 'mgnPulse', sfx: 'mgnRail', chip: 3, mgnMag: true },
  init(M, P, F) {
    P.x = F.x + F.face * 72;
    P.y = F.y - 108;
    P.vx = F.face * 1020;
    P.vy = 0;
    P.seed = 13 + (P.id % 19);
    void M;
  },
  step(M, P) { P.x += P.vx * DT; void M; },
};

PROJ.mgnRailBolt = {
  life: 40, hits: 1, w: 72, h: 28, noClash: true, noReflect: false,
  hit: { dmg: 26, stun: 20, bstun: 12, kb: [310, 0], akb: [280, -280], stop: 5, h: 'mid', fx: 'mgnPulse', sfx: 'mgnRail', chip: 3, mgnMag: true },
  init(M, P, F) {
    P.x = F.x + F.face * 76;
    P.y = F.y - 110;
    P.vx = F.face * 1240;
    P.vy = 0;
    P.seed = 17 + (P.id % 17);
    void M;
  },
  step(M, P) { P.x += P.vx * DT; void M; },
};

PROJ.mgnSteelSpike = {
  life: 46, hits: 1, w: 86, h: 32, noClash: true, pierce: true, noReflect: false,
  hit: { dmg: 52, stun: 24, bstun: 15, kb: [410, -80], akb: [360, -320], stop: 7, h: 'mid', fx: 'mgnSteel', sfx: 'mgnSteel', big: 1, chip: 5, mgnMag: true },
  init(M, P, F) {
    P.x = F.x + F.face * 76;
    P.y = F.y - 108;
    P.vx = F.face * 1380;
    P.vy = 0;
    P.seed = 29 + (P.id % 23);
    void M;
  },
  step(M, P) {
    P.x += P.vx * DT;
    const box = projBox(P);
    for (const Q of M.projectiles) {
      if (Q.dead || Q.hold || Q.owner === P.owner) continue;
      const d = projDef(Q);
      if (d.solid || d.noClash) continue;
      if (overlapBox(box, projBox(Q))) {
        killProj(M, Q, 'pierced');
        emit(M, 'clash', M.fighters[P.owner], { px: Q.x, py: Q.y });
      }
    }
  },
};

PROJ.mgnAirShard = {
  life: 38, hits: 1, w: 42, h: 36, noReflect: false,
  hit: { dmg: 24, stun: 19, bstun: 10, kb: [230, 0], akb: [210, -260], stop: 4, h: 'mid', fx: 'mgnSteel', sfx: 'mgnRail', chip: 2, mgnMag: true },
  init(M, P, F, O, o) {
    const ang = ((o && o.ang) || 38) * DEG;
    const sp = (o && o.boost) ? 1140 : 940;
    P.boost = (o && o.boost) ? 1 : 0;
    if (P.boost) P.hitOverride = Object.assign({}, projHit(P), { dmg: 28, stop: 5 });
    P.x = F.x + F.face * 56;
    P.y = F.y - 92;
    P.vx = F.face * Math.cos(ang) * sp;
    P.vy = Math.sin(ang) * sp;
    P.ang = ang;
    void M; void O;
  },
  step(M, P) {
    P.x += P.vx * DT;
    P.y += P.vy * DT;
    if (P.y >= -4) {
      emit(M, 'mgnShardLand', M.fighters[P.owner], { px: P.x, py: -2, boost: P.boost });
      killProj(M, P, 'floor');
    }
  },
};

// ---------- cinemática do supremo em 3 atos: Colapso Magnético ----------
MGN_DEF.anims['cine.mgnCollapse'] = {
  k: [
    [0, { p: 'mgnXCast', gh: 1, glow: 1 }],
    [18, { p: 'mgnHoverOpen', gh: 0.6, glow: 1 }, 'o'],
    [46, { p: 'mgnXFloat', gh: 0.5, glow: 1 }, 'sine'],
    [66, { p: 'mgnXCrushA', gh: 0.9, glow: 1 }, 'snap'], [78, 'mgnXFloat', 'o'],
    [102, { p: 'mgnXCrushA', gh: 0.95, glow: 1 }, 'snap'], [114, 'mgnXFloat', 'o'],
    [138, { p: 'mgnXCrushA', gh: 1, glow: 1 }, 'snap'], [152, 'mgnHoverOpen', 'o'],
    [176, { p: 'mgnDominion', gh: 0.95, glow: 1 }, 'sine'],
    [MGN_X_FINAL, { p: 'mgnXCrushB', gh: 1, glow: 1, sq: 0.86 }, 'snap'],
    [MGN_X_FINAL + 18, { p: 'mgnXCrushB', sq: 1, gh: 0.3 }, 'o'],
    [232, 'mgnClench', 'io'],
    [MGN_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.mgnCollapse = {
  len: MGN_X_LEN,
  aAnim: 'cine.mgnCollapse',
  vAnim: [[0, 'cineHit'], [16, 'mgnHeld'], [68, 'mgnCrushed'], [MGN_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    mgnInit(M, A);
    A.mgnXBonus = (A.mgnShards || 0) * 10;
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 70;
    const cx = clamp(D.x, -lim + 240, lim - 240);
    emit(M, 'mgnXSetup', A, { target: D.slot, cx, side: f, shards: A.mgnShards || 0 });
    return {
      a: [
        [0, A.x, A.y], [22, cx - f * 175, -140, 'o'], [52, cx - f * 185, -240, 'sine'],
        [152, cx - f * 185, -250], [180, cx - f * 110, -290, 'o'],
        [MGN_X_FINAL, cx - f * 125, -220, 'i2'], [224, cx - f * 165, 0, 'o'], [MGN_X_LEN, cx - f * 165, 0],
      ],
      v: [
        [0, D.x, D.y], [20, cx, -135, 'o'], [54, cx, -185, 'sine'],
        [156, cx, -185], [184, cx, -220, 'o'], [MGN_X_FINAL - 1, cx, -48, 'i2'],
      ],
    };
  },
  events: [
    [6, 'mgnXField'],
    [46, 'mgnXGirders'],
    ...MGN_X_STRIKES.map(([f], idx) => [f - 2, 'mgnXCrush', { step: idx + 1 }]),
    ...MGN_X_STRIKES.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'mgnCrush', sfx: 'mgnXCrush', big: 1 }]),
    [156, 'mgnXSphere'],
    [182, 'mgnXFinalPre'],
    [232, 'mgnXSettle'],
  ],
  step(M, A, D, f) {
    // No ato 1, puxa e detona visualmente qualquer Stage Prop ativo na arena para o colapso!
    if (f === 48 && typeof propDetonate === 'function' && M.props && M.props.length) {
      for (const pr of M.props.slice()) propDetonate(M, pr, A);
    }
    if (f === MGN_X_FINAL - 1 && A.mgnXBonus > 0 && D.hp > 1) {
      const extra = Math.min(A.mgnXBonus, D.hp - 1);
      D.hp -= extra;
      D.comboDmg += extra;
      emit(M, 'mgnXBonusDmg', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 100 });
    }
    if (f === MGN_X_LEN - 2) {
      A.mgnShards = 1;
      A.mgnXBonus = 0;
    }
  },
  final: {
    f: MGN_X_FINAL,
    hit: { dmg: MGN_X_FINAL_DMG, stun: 44, kb: [420, 960], akb: [420, 1140], gb: true, stop: 20, h: 'high', fx: 'mgnXFinal', sfx: 'mgnXFinal', big: 2 },
  },
  cam: [
    [0, 'mid', 1.04], [20, 'victim', 1.12], [50, 'mid', 0.84], [68, 'victim', 1.16], [104, 'victim', 1.2], [140, 'victim', 1.26],
    [160, 'mid', 0.86], [184, 'attacker', 0.82], [MGN_X_FINAL, 'victim', 1.34], [226, 'mid', 0.92], [MGN_X_LEN, 'mid', 1.0],
  ],
};

// ---------- IA ----------
function mgnAiHook(AI, M, F, O, dist) {
  if (F.mgnRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  const held = typeof propsHeldBy === 'function' ? propsHeldBy(M, F.slot).length : 0;
  if (F.meter >= 100 && dist < 270 && R() < 0.05) return IN.SUPER;
  if (O.y < -85 && O.vy < 320 && dist < 195 && R() < 0.15) return aiPress(AI, F, 'SU');
  if (held > 0 && dist > 180 && dist < 640 && R() < 0.14) return aiPress(AI, F, 'SN');
  const incoming = M.projectiles.some(P => !P.dead && P.owner !== F.slot && Math.abs(P.x - F.x) < 220);
  if (incoming && !F.mgnShield && !(F.cd.SB > 0) && R() < 0.28) return aiPress(AI, F, 'SB');
  const nearProp = typeof propsFindNear === 'function' && propsFindNear(M, F.x, F.y - 80, 560, pr => pr.heldBy < 0).length > 0;
  if ((nearProp || (F.mgnShards || 0) < 2) && held === 0 && !(F.cd.SD > 0) && dist > 150 && R() < 0.07) return aiPress(AI, F, 'SD');
  if (dist > 250 && dist < 580 && R() < 0.05) return aiPress(AI, F, 'SN');
  if (dist > 155 && dist < 310 && R() < 0.045) return aiPress(AI, F, 'SF');
  return undefined;
}

AI_PLUS.magnus = AI_DATA.magnus = {
  plan: 'zoner', range: 170, keep: 245,
  poke: ['L1', 'LF', 'LD', 'K', 'KD', 'KF'],
  far: ['SN', 'SD', 'SF'],
  mid: ['SF', 'SN', 'HF', 'SD', 'HB'],
  approach: ['LF', 'KF', 'SF', 'HF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  reflect: 'SB',
  combos: [
    ['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'],
    ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['K', 'HF'], ['HB'], ['HD'],
  ],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'H']],
  aiHook: mgnAiHook,
};
