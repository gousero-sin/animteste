// Qiu caminha sobre o calcanhar. O quadril conduz as passadas; quando coloca uma
// pedra, o punho sobe antes e os dedos terminam a ação junto à tampa.
'use strict';

if (typeof defineMotion === 'function') defineMotion('weiqi', {
  weight: 1.15, snap: 1.22, antic: 0.61, over: 0.31, follow: 0.71,
  lead: 'hip', arc: 0.68, squash: 0.33, hold: 0.38,
  blend: {
    'idle>walk': 8, 'walk>idle': 9, 'idle>run': 5, 'run>brake': 4, 'walk>run': 6,
    'attack>idle': 8, 'attack>block': 4, 'air>land': 4, 'land>idle': 8,
    'block>idle': 6, '*>hitstun': 2, '*>cine': 3,
  },
  air: { rise: 'wqiRise', apex: 'wqiFloat', fall: 'wqiFall', apexV: 270 },
  loco: { sway: 2.5, bob: 2.8, brake: 'wqiBrake', lean: 0.82 },
  idle: {
    breath: { amp: 1.15, period: 4.3 }, shift: { amp: 3.4, period: 8.9 },
    alert: { dist: 259, lean: -5, pose: 'wqiAlert' },
    fidgets: [{ anim: 'fid.wqiRoll', every: [250, 450] }, { anim: 'fid.wqiLid', every: [410, 710] }],
  },
  react: { pop: 1.03, arms: 0.85, guard: 0.94, splat: 1.03 },
  moves: {
    L1: { lead: 'hand', snap: 1.68, antic: 0.26, over: 0.13 },
    L2: { lead: 'chest', snap: 1.42, arc: 0.50 },
    H: { lead: 'chest', weight: 1.42, antic: 0.86, hold: 0.61 },
    HF: { lead: 'hip', weight: 1.33, over: 0.38, arc: 0.52 },
    HU: { lead: 'hand', arc: 0.84, over: 0.38 },
    K: { lead: 'foot', snap: 1.40, arc: 0.52 },
    KD: { lead: 'foot', arc: 0.84, hold: 0.42 },
    LF: { lead: 'hand', arc: 0.55 },
    LU: { lead: 'hand', arc: 0.8 },
    LD: { lead: 'hip', snap: 1.35, squash: 0.37 },
    LB: { lead: 'chest', antic: 0.83 },
    KF: { lead: 'foot', arc: 0.68, over: 0.4 },
    KU: { lead: 'foot', arc: 0.82 },
    KB: { lead: 'hip', antic: 0.81 },
    SN: { lead: 'hand', snap: 1.65, over: 0.15, hold: 0.35 },
    SF: { lead: 'chest', antic: 0.8, arc: 0.89, over: 0.38, follow: 0.82 },
    SD: { lead: 'hand', squash: 0.48, over: 0.29 },
    'SD~C': { lead: 'chest', antic: 0.79, snap: 1.51, hold: 0.64 },
    SB: { lead: 'hip', antic: 0.46, over: 0.39, follow: 0.82 },
    SU: { lead: 'chest', arc: 0.88, over: 0.31 },
    HD: { lead: 'foot', arc: 0.88, squash: 0.43, antic: 0.71 },
    HB: { lead: 'hip', antic: 0.84, over: 0.42 },
    JS: { lead: 'hand', arc: 0.91, follow: 0.75 },
    JSD: { lead: 'hip', antic: 0.76, hold: 0.57, squash: 0.51 },
    X: { lead: 'hand', snap: 1.69, antic: 0.81, hold: 0.64 },
    LC: { lead: 'hand', snap: 1.53, over: 0.20 },
    LCF: { lead: 'hip', snap: 1.25, arc: 0.67 },
    LCD: { lead: 'chest', squash: 0.42, arc: 0.84 },
    LCU: { lead: 'hand', arc: 0.88, over: 0.35 },
    LCB: { lead: 'hip', follow: 0.83, hold: 0.42 },
    KC: { lead: 'foot', arc: 0.63 },
    KCF: { lead: 'foot', arc: 0.89, over: 0.43 },
    KCD: { lead: 'hip', arc: 0.8, squash: 0.5 },
    KCU: { lead: 'foot', arc: 0.87, follow: 0.79 },
    KCB: { lead: 'hip', antic: 0.71, over: 0.37 },
    // a segunda batida de cada linha: mais curta, o corpo já embalado pela primeira
    LF2: { lead: 'hand', snap: 1.46, antic: 0.3, over: 0.22 },
    LU2: { lead: 'chest', arc: 0.76, antic: 0.32 },
    LD2: { lead: 'hip', squash: 0.44, antic: 0.28, hold: 0.36 },
    LB2: { lead: 'chest', follow: 0.78, antic: 0.4 },
    K2: { lead: 'foot', snap: 1.38, arc: 0.58, antic: 0.34 },
    KF2: { lead: 'foot', over: 0.42, arc: 0.62, antic: 0.36 },
    KD2: { lead: 'foot', arc: 0.86, squash: 0.4, hold: 0.4 },
    KU2: { lead: 'foot', arc: 0.8, squash: 0.36, antic: 0.38 },
    KB2: { lead: 'hip', arc: 0.84, over: 0.4, antic: 0.5 },
    // no ar: o velho não gira; os golpes saem da manga e da sola com o tronco quieto
    JL: { lead: 'hand', snap: 1.52, antic: 0.2 },
    JK: { lead: 'foot', arc: 0.56, antic: 0.3 },
    JH: { lead: 'hand', arc: 0.9, follow: 0.8, antic: 0.52 },
    JLD: { lead: 'hand', hold: 0.48, antic: 0.3 },
    JHD: { lead: 'hand', squash: 0.58, antic: 0.62, hold: 0.5 },
    JKD: { lead: 'foot', arc: 0.58, hold: 0.46 },
  },
  hooks: {
    post(view, F, pose) {
      // Flexiona o joelho no apoio para sobrar alcance ao tornozelo plantado.
      if (F.st === 'walk') pose[VI.hy] += 3;
    },
    pre(view, F, target) {
      // correndo: o tronco inclina pouco (é um velho), a mão de trás segura a tigela contra a faixa
      if (F.st === 'run') { target[PX.ln] += 4; target[PX['hB.0']] = Math.min(target[PX['hB.0']], 6); target[PX['hB.1']] = 30; return; }
      // defendendo: a manga larga sobe diante do rosto como um biombo, a pedra recolhida na mão da frente
      if (F.st === 'block') { target[PX['hB.0']] += 8; target[PX['hB.1']] -= 10; target[PX.aux] = Math.min(target[PX.aux], 0.3); return; }
      // no segundo pulo, a sola de trás continua estendida mais um instante (o passo no ponto)
      if (F.st === 'air' && F.anim === 'jump2' && F.af < 10) { target[PX['fF.1']] += 4; return; }
      if (F.st !== 'walk') return;
      // A perna dianteira sonda o piso, enquanto a mão de trás mantém a tigela junto à cintura.
      // Os tornozelos continuam nas âncoras do plantador do motor.
      const phase = view.gait !== undefined ? view.gait : 0;
      const direction = Math.sign((F.vx || 0) * F.face);
      target[PX.ln] += direction * (2.5 - Math.abs(Math.sin(phase)) * 2.5);
      target[PX.hd] -= direction * 1.6;
      target[PX['hB.0']] -= direction * 3;
      target[PX['hB.1']] += 3;
    },
  },
});
