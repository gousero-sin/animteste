// Ceifador de Sangue — especiais, aéreos e supremo (com cinemática). Todos giram em volta da Sangria e do Cálice (reaper.js).
// Especiais: a Corrente Ceifadora (a foice voa na corrente, corta e volta puxando quem pegou: o puxão colhe metade da sangria),
// o Turbilhão Rubro (avança girando a foice: cinco cortes), a Colheita (↓: crava a foice no chão; perto, a lâmina colhe a
// sangria inteira; longe, a ferida aberta do oponente vira espinhos de sangue sob os pés dele), a Lua de Sangue (anti-aéreo
// invencível no começo) e o Passo da Névoa (← : some numa névoa de sangue e reaparece atrás do oponente com o gancho).
// No ar: o corte, a bota, a Foice Cadente, a corrente aérea, o gancho descendente, o Empalar, o pisão e a Roda da Morte.
// Supremo: Colheita Rubra — a corrente fisga o oponente, ele fica pendurado na lâmina, seis cortes abrem a ferida, a foice
// colhe tudo e o ceifador bebe o Cálice inteiro (dano por gota bebida) antes da ceifada final.
'use strict';

Object.assign(CHAR_DEFS.reaper.poses, cfPoses({
  // ---- corrente ceifadora: gira a foice atrás e arremessa (a mão fica vazia: a foice está na corrente)
  cfThrowW: { hip: [-16, -76], ln: -16, hd: 8, hF: [-30, -30], hB: [-20, 22], fF: [34, 0], fB: [-48, 0], sa: -200, sg: 40 },
  cfThrow: { hip: [16, -70], ln: 24, hd: -2, hF: [58, -6], hB: [-10, 26], fF: [58, 0], fB: [-44, 0], spear: 0 },
  cfPull: { hip: [-18, -70], ln: -22, hd: 10, hF: [30, 8], hB: [-40, -6], fF: [36, 0], fB: [-52, 0], spear: 0 },
  // ---- turbilhão: o cabo atravessado na cintura, o corpo inclinado, a lâmina girando em volta
  cfSpinW: { hip: [-12, -70], ln: 10, hd: 6, hF: [-30, 10], hB: [-40, 20], fF: [34, 0], fB: [-50, 0], sa: 170, sg: 84 },
  cfSpin: { hip: [10, -68], ln: 24, hd: -4, hF: [44, 2], hB: [-20, 18], fF: [52, 0], fB: [-44, 0], sa: 0, sg: 84 },
  cfSpinEnd: { hip: [16, -72], ln: 14, hd: -6, hF: [50, -26], hB: [-26, 12], fF: [56, 0], fB: [-44, 0], sa: -60, sg: 84 },
  // ---- colheita: a foice sobe por trás e é cravada no chão à frente, as duas mãos no cabo
  cfReapW: { hip: [-14, -84], ln: -18, hd: -8, hF: [0, -60], hB: [-24, -24], fF: [36, 0], fB: [-46, 0], sa: -140, sg: 120, sbw: 1, sb: 70 },
  cfReapPlant: { hip: [16, -52], ln: 38, hd: 18, hF: [50, 30], hB: [16, 20], fF: [58, 0], fB: [-48, 0], sa: 66, sg: 120, sbw: 1, sb: 70 },
  cfReapPull: { hip: [-10, -60], ln: 18, hd: 24, hF: [40, 26], hB: [6, 16], fF: [48, 0], fB: [-52, 0], sa: 70, sg: 116, sbw: 1, sb: 66 },
  // ---- lua de sangue: afunda torcido e sobe girando
  cfSUW: { hip: [-6, -46], ln: 30, hd: 10, hF: [26, 32], hB: [-20, 30], fF: [40, 0], fB: [-44, 0], sa: 80, sg: 100, aux: 1 },
  cfSU: { hip: [4, -92], ln: -12, hd: -16, hF: [30, -50], hB: [-26, 10], fF: [24, -30], fB: [-16, -6], sa: -96, sg: 100, aux: 1 },
  cfSUSpin: { hip: [0, -90], ln: 20, hd: 4, hF: [40, -6], hB: [-30, 10], fF: [24, -36], fB: [-16, -20], sa: 0, sg: 84 },
  // ---- passo da névoa: recolhe tudo, some e reaparece já com a foice em gancho
  cfMist: { hip: [-6, -60], ln: 30, hd: 26, hF: [10, 30], hB: [-14, 34], fF: [30, 0], fB: [-40, 0], sa: -60, sg: 60 },
  cfHookW: { hip: [-14, -80], ln: -14, hd: 6, hF: [-10, -50], hB: [-34, 4], fF: [36, 0], fB: [-46, 0], sa: -170, sg: 80 },
  cfHook: { hip: [14, -70], ln: 22, hd: 0, hF: [54, -10], hB: [-24, 20], fF: [54, 0], fB: [-44, 0], sa: 6, sg: 80 },
  cfHookPull: { hip: [-12, -72], ln: -14, hd: 10, hF: [16, 10], hB: [-34, 10], fF: [40, 0], fB: [-50, 0], sa: 30, sg: 80 },
  // ---- no ar
  cfAirThrowW: { hip: [0, -92], ln: -20, hd: 4, hF: [-26, -40], hB: [-30, 10], fF: [24, -40], fB: [-16, -16], sa: -200, sg: 40 },
  cfAirThrow: { hip: [0, -88], ln: 30, hd: 10, hF: [54, 26], hB: [-12, 20], fF: [22, -40], fB: [-18, -20], spear: 0 },
  cfAirDownW: { hip: [0, -92], ln: -16, hd: 0, hF: [10, -56], hB: [-30, -10], fF: [26, -40], fB: [-16, -18], sa: -110, sg: 100 },
  cfAirDown: { hip: [0, -88], ln: 34, hd: 14, hF: [40, 30], hB: [-10, 28], fF: [20, -40], fB: [-20, -24], sa: 100, sg: 100 },
  cfImpaleW: { hip: [0, -96], ln: -6, hd: -10, hF: [16, -64], hB: [-6, -40], fF: [24, -34], fB: [-16, -28], sa: -94, sg: 110, sbw: 1, sb: 60 },
  cfImpale: { hip: [0, -96], ln: 10, hd: 16, hF: [26, 24], hB: [10, 4], fF: [12, -30], fB: [-12, -26], sa: 92, sg: 110, sbw: 1, sb: 60 },
  cfDiveKick: { hip: [0, -88], ln: -30, hd: 14, hF: [-10, -30], hB: [-26, -14], fF: [62, 10], fB: [-20, -40], sa: -150, sg: 60 },
  cfWheel: { hip: [0, -88], ln: 40, hd: 20, hF: [30, 20], hB: [10, 26], fF: [24, -46], fB: [4, -40], sa: 30, sg: 70, sbw: 1, sb: 30 },
  // ---- supremo e cinemática
  cfXRaise: { hip: [-6, -84], ln: -14, hd: -22, hF: [20, -56], hB: [-30, 20], fF: [30, 0], fB: [-38, 0], sa: -100, sg: 60 },
  cfXSlashA: { hip: [18, -68], ln: 30, hd: 4, hF: [56, 10], hB: [-24, 22], fF: [60, 0], fB: [-44, 0], sa: 40, sg: 110 },
  cfXSlashB: { hip: [-10, -80], ln: -16, hd: 0, hF: [30, -44], hB: [-30, 6], fF: [40, 0], fB: [-50, 0], sa: -150, sg: 110 },
  cfXHold: { hip: [-6, -82], ln: -10, hd: -6, hF: [40, -40], hB: [-20, -20], fF: [38, 0], fB: [-44, 0], sa: -70, sg: 96, sbw: 1, sb: 40 },
  cfXDrink: { hip: [-6, -84], ln: -14, hd: -26, hF: [40, -40], hB: [8, -40], fF: [34, 0], fB: [-40, 0], sa: -70, sg: 96 },
}));

Object.assign(MOVES.reaper, {
  // a foice voa na corrente, corta (sangria) e volta puxando quem pegou
  SN: {
    name: 'Corrente Ceifadora', s: 12, a: 2, r: 30, special: true,
    desc: 'A foice voa na corrente, corta e volta puxando o oponente para perto.',
    anim: [[0, 'ready'], [7, { p: 'cfThrowW', rot: -8, gh: 0.3 }, 'o'], [12, { p: 'cfThrow', rot: 0, gh: 0.6 }, 'snap'], [28, { p: 'cfThrow', gh: 0 }], [34, { p: 'cfPull' }, 'o'], [44, { p: 'ready' }, 'sine']],
    proj: [[12, 'cfSickle']],
    ev: [[7, 'cfChainSpin']],
  },
  // avança girando a foice em volta do corpo: quatro cortes e o quinto lança
  SF: {
    name: 'Turbilhão Rubro', s: 8, a: 24, r: 18, special: true, multi: true,
    desc: 'Avança girando a foice: cinco cortes que abrem sangria; o último lança.',
    anim: [
      [0, 'ready'], [5, { p: 'cfSpinW', gh: 0.2 }, 'o'], [8, { p: 'cfSpin', sa: 0, gh: 1 }, 'snap'],
      [14, { p: 'cfSpin', sa: 360, gh: 1 }, 'l'], [20, { p: 'cfSpin', sa: 720, gh: 1 }, 'l'], [26, { p: 'cfSpin', sa: 1080, gh: 1 }, 'l'], [32, { p: 'cfSpinEnd', sa: 1380, gh: 0.7 }, 'l'],
      [38, { p: 'cfSpinEnd', sa: 1380, gh: 0 }], [50, { p: 'ready', sa: 1339 }, 'sine'],
    ],
    vel: [[0, 0], [7, 0], [8, 720], [30, 600], [34, 0]],
    hits: [9, 14, 19, 24].map(f => ({ f, n: 4, seg: CF_SCL, pad: 16, dmg: 16, stun: 20, bstun: 9, kb: [150, 0], stop: 3, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', chip: 3, cut: 5 }))
      .concat([{ f: 29, n: 4, seg: CF_SCL, pad: 18, dmg: 32, stun: 26, bstun: 12, kb: [460, -440], akb: [460, -460], stop: 7, h: 'mid', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, chip: 4, cut: 9 }]),
    ev: [[8, 'cfWhirl']],
    cancel: ['X'], cw: [29, 40],
  },
  // crava a foice no chão: perto, a lâmina colhe a sangria inteira; longe, a ferida do oponente vira espinhos de sangue
  SD: {
    name: 'Colheita', s: 16, a: 5, r: 24, special: true,
    desc: 'Crava a foice e colhe toda a sangria. Longe, a ferida aberta brota em espinhos de sangue sob o oponente.',
    anim: [
      [0, 'ready'], [8, { p: 'cfReapW', gh: 0.2 }, 'o'], [13, { p: 'cfReapW', hip: [-16, -88], gh: 0.4 }], [16, { p: 'cfReapPlant', gh: 1 }, 'snap'],
      [21, { p: 'cfReapPlant', gh: 0.5 }], [30, { p: 'cfReapPull', gh: 0.2 }, 'o'], [45, { p: 'ready', gh: 0 }, 'sine'],
    ],
    vel: [[0, 0], [13, 0], [15, 300], [18, 0]],
    hits: [{ f: 16, n: 5, seg: CF_SCL, pad: 22, dmg: 62, stun: 30, bstun: 16, kb: [120, -900], akb: [120, -900], stop: 9, h: 'mid', fx: 'cfReap', sfx: 'cfHeavy', big: 1, chip: 6, reap: 1 }],
    script(M, F, O, f) {
      cfInitFoe(M, O);
      if (f === 18 && !(F.hitMask & 1) && O.cfBleed >= 8 && Math.abs(O.x - F.x) > 150) spawnProjectile(M, F, O, 'cfThorns', {});
    },
    ev: [[8, 'cfRaise'], [16, 'cfPlant']],
    cancel: ['X'], cw: [16, 30],
  },
  // anti-aéreo: afunda e sobe girando (invencível no começo)
  SU: {
    name: 'Lua de Sangue', s: 4, a: 18, r: 20, special: true, multi: true, landEnds: true, landLag: 14,
    desc: 'Sobe girando a foice, invencível no começo: anti-aéreo que lança.',
    anim: [
      [0, 'cfSUW'], [4, { p: 'cfSU', gh: 1 }, 'snap'], [10, { p: 'cfSUSpin', sa: 0, rot: -20, gh: 1 }, 'l'], [16, { p: 'cfSUSpin', sa: 360, rot: -40, gh: 1 }, 'l'],
      [22, { p: 'cfSUSpin', sa: 720, rot: -60, gh: 0.6 }, 'l'], [34, { p: CF_AIR, sa: 641, rot: 0, gh: 0 }, 'sine'],
    ],
    impulse: [[4, -1020, 110]],
    inv: [1, 8],
    hits: [
      { f: 4, n: 6, seg: CF_TW, pad: 20, dmg: 34, stun: 22, bstun: 12, kb: [100, -900], stop: 5, h: 'mid', fx: 'cfCut', sfx: 'cfSlash', cut: 8 },
      { f: 12, n: 8, seg: CF_SC, pad: 18, dmg: 42, stun: 26, bstun: 12, kb: [300, -760], akb: [300, -760], stop: 7, h: 'high', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, cut: 10 },
    ],
    ev: [[4, 'cfRiseArc']],
    cancel: ['X'], cw: [12, 26],
  },
  // some numa névoa de sangue e reaparece atrás do oponente, cravando o gancho e puxando
  SB: {
    name: 'Passo da Névoa', s: 14, a: 4, r: 18, special: true,
    desc: 'Some numa névoa de sangue e reaparece atrás do oponente com o gancho da foice.',
    anim: [
      [0, 'ready'], [4, { p: 'cfMist', gh: 0.2 }, 'o'], [6, { p: 'cfMist', vis: 0 }, 'snap'], [10, { p: 'cfHookW', vis: 0 }],
      [11, { p: 'cfHookW', vis: 1, gh: 0.6 }, 'snap'], [14, { p: 'cfHook', gh: 1 }, 'snap'], [18, { p: 'cfHook', gh: 0.4 }], [24, { p: 'cfHookPull', gh: 0 }, 'o'], [36, 'ready', 'sine'],
    ],
    inv: [4, 12], noPush: [5, 12],
    script(M, F, O, f) {
      if (f === 8) {
        const x0 = F.x;
        if (Math.abs(O.x - F.x) < 420) crossUp(M, F, O, 92);
        else { F.x = clamp(O.x - F.face * 92, -cfLim(), cfLim()); F.face = sgn(O.x - F.x) || F.face; }
        emit(M, 'mvfx', F, { name: 'cfMistOut', o: { x0, x1: F.x }, mv: F.mv });
      }
    },
    hits: [{ f: 14, n: 4, seg: CF_SCL, pad: 20, dmg: 56, stun: 26, bstun: 14, kb: [140, 0], pullTo: 80, stop: 7, h: 'mid', fx: 'cfHook', sfx: 'cfHook', big: 1, chip: 4, cut: 12 }],
    ev: [[5, 'cfMistIn']],
    cancel: ['X'], cw: [14, 26],
  },

  // ---------- no ar ----------
  JS: {
    name: 'Corrente Aérea', s: 9, a: 2, r: 24, air: true, special: true, landLag: 8,
    desc: 'Lança a foice na corrente em diagonal para baixo.',
    anim: [[0, CF_AIR], [5, { p: 'cfAirThrowW', gh: 0.2 }, 'o'], [9, { p: 'cfAirThrow', gh: 0.6 }, 'snap'], [26, { p: 'cfAirThrow', gh: 0 }], [35, CF_AIR, 'sine']],
    proj: [[9, 'cfSickle', { vy: 900, dy: 40 }]],
    ev: [[5, 'cfChainSpin']],
  },
  JLD: {
    name: 'Gancho Descendente', s: 6, a: 4, r: 12, air: true, landLag: 5,
    anim: [[0, CF_AIR], [3, { p: 'cfAirDownW', gh: 0.2 }, 'o'], [6, { p: 'cfAirDown', gh: 0.9 }, 'snap'], [10, { p: 'cfAirDown', gh: 0.4 }], [22, { p: CF_AIR, gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 4, seg: CF_SC, pad: 18, dmg: 40, stun: 20, kb: [150, -100], akb: [150, 340], stop: 4, h: 'high', fx: 'cfCut', sfx: 'cfSlash', cut: 9 }],
    ev: [[6, 'cfSwing']],
    cancel: ['JK', 'JH', 'JS', 'JKD', 'JHD', 'JSD'], cw: [6, 17],
  },
  // mergulha com a lâmina apontada para baixo e crava o oponente no chão
  JHD: {
    name: 'Empalar', s: 10, a: 14, r: 12, air: true, landEnds: true, landLag: 12,
    anim: [[0, CF_AIR], [6, { p: 'cfImpaleW', gh: 0.3 }, 'o'], [10, { p: 'cfImpale', gh: 1 }, 'snap'], [24, { p: 'cfImpale', gh: 0.5 }], [36, { p: CF_AIR, gh: 0 }, 'sine']],
    impulse: [[10, 1600, 120]],
    hits: [{ f: 10, n: 14, seg: [CF_SC, CF_LEG], pad: 22, dmg: 70, stun: 24, bstun: 16, kb: [200, -300], akb: [120, 1100], gb: true, stop: 8, h: 'high', fx: 'cfCutBig', sfx: 'cfHeavy', big: 1, cut: 16 }],
    ev: [[6, 'cfRaise']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'cfImpaleLand', o: {}, mv: 'JHD' }); },
  },
  JKD: {
    name: 'Pisão do Coveiro', s: 6, a: 16, r: 10, air: true, landEnds: true, landLag: 8,
    anim: [[0, CF_AIR], [4, { p: 'cfTuck' }, 'o'], [6, { p: 'cfDiveKick', gh: 0.7 }, 'snap'], [22, { p: 'cfDiveKick', gh: 0.4 }], [32, CF_AIR, 'sine']],
    impulse: [[6, 1150, 860]],
    hitBounce: [240, 780],
    hits: [{ f: 6, n: 16, seg: CF_LEG, pad: 22, dmg: 48, stun: 22, bstun: 14, kb: [300, -160], akb: [260, 600], stop: 5, h: 'high', fx: 'cfKick', sfx: 'cfKick' }],
  },
  // roda da morte: enrola o corpo na foice e desce girando como uma roda de lâminas
  JSD: {
    name: 'Roda da Morte', s: 6, a: 22, r: 12, air: true, special: true, multi: true, landEnds: true, landLag: 12,
    desc: 'Desce girando enrolado na foice: quatro cortes até o chão.',
    anim: [
      [0, CF_AIR], [4, { p: 'cfTuck', gh: 0.3 }, 'o'], [6, { p: 'cfWheel', rot: 0, gh: 1 }, 'snap'], [12, { p: 'cfWheel', rot: 180, gh: 1 }, 'l'],
      [18, { p: 'cfWheel', rot: 360, gh: 1 }, 'l'], [24, { p: 'cfWheel', rot: 540, gh: 1 }, 'l'], [30, { p: 'cfWheel', rot: 720, gh: 0.5 }, 'l'], [40, { p: CF_AIR, rot: 720, gh: 0 }, 'sine'],
    ],
    impulse: [[6, 820, 320]],
    hits: [6, 11, 16, 21].map((f, i) => ({ f, n: 4, seg: [CF_SC, ['hip', 'neck']], pad: 22, dmg: i === 3 ? 30 : 16, stun: 22, bstun: 10, kb: [120, -200], akb: i === 3 ? [200, 700] : [120, 160], gb: i === 3, stop: i === 3 ? 7 : 3, h: 'high', fx: i === 3 ? 'cfCutBig' : 'cfCut', sfx: 'cfSlash', big: i === 3 ? 1 : 0, cut: 5 })),
    ev: [[6, 'cfWhirl']],
  },

  // ---------- supremo ----------
  // ergue a foice, ela bebe a luz; a corrente sai e, se fisgar, abre a cinemática
  X: {
    name: 'Colheita Rubra', super: true, special: true, freeze: 44,
    desc: 'A corrente fisga e pendura o oponente na lâmina; seis cortes, a colheita de toda a sangria e o Cálice bebido inteiro viram dano.',
    s: 54, a: 4, r: 36,
    anim: [[0, 'ready'], [10, { p: 'cfXRaise', gh: 0.2 }, 'o'], [42, { p: 'cfXRaise', hd: -30, glow: 1 }, 'sine'], [48, { p: 'cfThrowW', gh: 0.3 }, 'o'], [54, { p: 'cfThrow', gh: 0.8 }, 'snap'], [80, 'cfThrow'], [94, { p: 'ready' }, 'sine']],
    proj: [[54, 'cfXChain']],
    ev: [[10, 'cfXCall'], [48, 'cfChainSpin']],
  },
});

// ---------- projéteis ----------
// a foice na corrente: vai, volta e puxa quem acertar (o puxão colhe metade da sangria)
PROJ.cfSickle = {
  life: 40, hits: 99, w: 80, h: 64, noReflect: true, pierce: true, limit: 1, cfChain: true,
  hit: { dmg: 36, stun: 34, bstun: 12, kb: [0, 0], pullTo: 95, stop: 6, h: 'mid', fx: 'cfHook', sfx: 'cfChainHit', chip: 4, g: 14, cut: 10, reap: 0.5 },
  init(M, P, F, O, o) { P.x = F.x + F.face * 60; P.y = F.y - 110 + (o.dy || 0); P.vx = F.face * 1550; P.vy = o.vy || 0; P.out = true; P.spin = 0; },
  step(M, P) {
    const F = M.fighters[P.owner];
    P.spin += 0.55 * P.face;
    if (P.out && P.t >= 16) P.out = false;
    if (P.out) {
      P.x += P.vx * DT; P.y += P.vy * DT;
      if (P.y > -12) { P.y = -12; P.vy = 0; }
      return;
    }
    const tx = F.x + F.face * 40, ty = F.y - 110;
    const dx = tx - P.x, dy = ty - P.y, d = Math.hypot(dx, dy);
    const sp = 2300 * DT;
    if (d <= sp) { killProj(M, P, 'return'); return; }
    P.vx = dx / d * 2300; P.vy = dy / d * 2300;
    P.x += P.vx * DT; P.y += P.vy * DT;
  },
  active(P) { return P.out; },
  cfEnd(P) { return [P.x, P.y]; },
  onContact(M, P) { P.out = false; },
};
// a corrente do supremo (fisgar abre a cinemática)
PROJ.cfXChain = Object.assign({}, PROJ.cfSickle, {
  life: 44, limit: 1,
  hit: { dmg: 50, stun: 40, bstun: 26, kb: [0, 0], stop: 10, h: 'mid', fx: 'cfCutHuge', sfx: 'cfChainHit', chip: 40, g: 70, big: 2, cine: 'cfBloodMoon', cut: 10 },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 110; P.vx = F.face * 1800; P.vy = 0; P.out = true; P.spin = 0; P.blood = true; },
});
// espinhos de sangue: a ferida aberta do oponente brota sob os pés dele e colhe a sangria inteira (não se bloqueia)
PROJ.cfThorns = {
  life: 26, hits: 1, noClash: true, noReflect: true,
  hit: { dmg: 26, stun: 28, bstun: 0, kb: [60, -880], akb: [60, -880], stop: 8, h: 'low', fx: 'cfReap', sfx: 'cfThorns', unblock: true, big: 1, chip: 0, g: 0, reap: 1 },
  init(M, P, F, O) { P.x = O.x; P.y = 0; P.face = F.face; },
  box(P) { return [P.x - 46, -150, 92, 150]; },
  active(P) { return P.t >= 7 && P.t < 15; },
};
// o Crescente de Sangue: a Ceifada carregada com o Cálice solta uma onda em meia-lua que viaja rente ao chão
PROJ.cfCrescent = {
  life: 34, hits: 1, noReflect: true,
  hit: { dmg: 46, stun: 26, bstun: 14, kb: [420, -300], akb: [420, -380], stop: 7, h: 'mid', fx: 'cfCutBig', sfx: 'cfSlash', chip: 6, g: 30, big: 1, cut: 16 },
  init(M, P, F) { P.x = F.x + F.face * 120; P.y = -70; P.vx = F.face * 1250; },
  box(P) { return [P.x - 40, -150, 80, 150]; },
};

// ---------- cinemática do supremo ----------
const CF_X_SLASH = [30, 40, 50, 60, 70, 80];
const CF_X_DRINK = 102;

CHAR_DEFS.reaper.anims['cine.cfBloodMoon'] = {
  k: [
    // puxa a corrente: o oponente vem e fica pendurado na lâmina erguida
    [0, { p: 'cfPull' }], [8, { p: 'cfXHold', gh: 0.4 }, 'o'], [24, { p: 'cfXHold', hd: -10 }, 'sine'],
    // seis cortes alternados
    [28, { p: 'cfXSlashB', gh: 0.3 }, 'o'], [30, { p: 'cfXSlashA', gh: 1 }, 'snap'], [38, { p: 'cfXSlashB', gh: 0.3 }, 'o'], [40, { p: 'cfXSlashA', sa: 60, gh: 1 }, 'snap'],
    [48, { p: 'cfXSlashB', gh: 0.3 }, 'o'], [50, { p: 'cfXSlashA', gh: 1 }, 'snap'], [58, { p: 'cfXSlashB', gh: 0.3 }, 'o'], [60, { p: 'cfXSlashA', sa: 60, gh: 1 }, 'snap'],
    [68, { p: 'cfXSlashB', gh: 0.3 }, 'o'], [70, { p: 'cfXSlashA', gh: 1 }, 'snap'], [78, { p: 'cfXSlashB', gh: 0.3 }, 'o'], [80, { p: 'cfXSlashA', sa: 70, gh: 1 }, 'snap'],
    // ergue o oponente na lâmina e bebe o sangue que escorre pelo cabo
    [90, { p: 'cfXHold', glow: 1 }, 'o'], [96, { p: 'cfXDrink', glow: 1 }, 'o'], [CF_X_DRINK + 10, { p: 'cfXDrink', hd: -32, glow: 1 }, 'sine'],
    // a ceifada final
    [120, { p: 'cfHW', glow: 1 }, 'o'], [126, { p: 'cfHHit', gh: 1, glow: 1 }, 'snap'], [140, { p: 'cfHEnd', gh: 0.3 }], [180, { p: 'cfShoulder', gh: 0 }, 'sine'],
  ],
  blend: 1,
};

CINE.cfBloodMoon = {
  len: 180, aAnim: 'cine.cfBloodMoon',
  vAnim: [[0, 'cineHit'], [8, 'cfHung'], [124, 'cineHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const ax = clamp(A.x, -lim + 130, lim - 130);
    const vx = ax + f * 120;
    return {
      a: [[0, A.x, 0], [8, ax, 0], [180, ax, 0]],
      v: [[0, D.x, D.y], [10, vx, -40, 'o'], [88, vx, -40], [100, vx + f * 10, -90, 'o'], [126, vx + f * 10, -90]],
    };
  },
  events: CF_X_SLASH.map(f => [f, 'dmg', { dmg: 18, fx: 'cfCut', sfx: 'cfSlash' }])
    .concat(CF_X_SLASH.map(f => [f, 'cfXSlash']))
    .concat([[8, 'cfXHook'], [96, 'cfXDrinkFx'], [120, 'cfXRaiseFx']]),
  // dentro da cinemática: cada corte abre sangria; no gole, colhe tudo e bebe o Cálice inteiro (dano por gota)
  step(M, A, D, f) {
    // a corrente que fisgou volta para a mão (o projétil não fica pendurado no ar durante a cena)
    if (f <= 2) M.projectiles = M.projectiles.filter(P => P.owner !== A.slot || !PROJ[P.type].cfChain);
    if (CF_X_SLASH.includes(f)) cfAddBleed(M, A, D, 14);
    if (f !== CF_X_DRINK) return;
    cfInit(M, A); cfInitFoe(M, D);
    const bleed = D.cfBleed, drunk = A.cfBlood;
    const dmg = Math.round(bleed * CF_REAP_DMG + drunk * 0.8);
    const heal = Math.round(bleed * CF_REAP_HEAL);
    D.cfBleed = 0; A.cfBlood = 0;
    A.hp = Math.min(A.hpMax, A.hp + heal);
    if (dmg > 0) {
      D.hp = Math.max(1, D.hp - dmg);
      D.comboHits++; D.comboDmg += dmg;
      emit(M, 'cineHit', A, { target: D.slot, px: D.x, py: D.y - 110, dmg, fx: 'cfReap', sfx: 'cfDrink', big: 1, combo: D.comboHits, dir: A.face, ls: heal });
    }
    emit(M, 'cfDrink', A, { target: D.slot, bleed: Math.round(bleed), drunk: Math.round(drunk), dmg, heal });
  },
  final: { f: 126, hit: { dmg: 112, stun: 44, kb: [420, -980], stop: 16, h: 'mid', fx: 'cfCutHuge', sfx: 'cfHeavy', big: 2 } },
  cam: [[0, 'mid', 1.05], [10, 'victim', 1.3], [84, 'victim', 1.18], [96, 'attacker', 1.4], [116, 'mid', 1.15], [126, 'victim', 1.3], [150, 'mid', 1.0]],
};

// a IA cutuca com a corrente de longe, abre sangria com cortes perto e colhe com a Colheita (de longe também, quando há
// ferida aberta); a Lua de Sangue é o anti-aéreo
Object.assign(AI_DATA.reaper, {
  far: ['SN', 'SN', 'SD'], mid: ['SN', 'SF', 'HF', 'SD'], antiAir: ['SU', 'HU'], approach: ['SB', 'SF', 'HF'],
  combos: AI_DATA.reaper.combos.concat([['L1', 'L2', 'SU'], ['K', 'SF'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'L3', 'SD'], ['HF', 'SD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JSD']]),
  punish: AI_DATA.reaper.punish.concat([['L1', 'L2', 'SF'], ['SB'], ['L1', 'L2', 'L3', 'SD']]),
});
