// Mestre das Horas (porte 4.5): perfil de movimento do motor 4.5.
// Ele se move EM TIQUES, como ponteiro de segundos: cada pose chega de uma vez (snap 1,9), passa um pouco do ponto
// (over 0,45, o quique do ponteiro), volta e fica imóvel até o próximo tique (hold 0,75). O preparo é DAR CORDA: o corpo
// torce ao contrário (antic 0,6). Quem puxa é a mão (lead 'hand') e tudo anda em arco de mostrador (arc 1). Quase não
// amassa (squash 0,2): é um corpo rígido, de bancada.
// Ganchos: parado, a cabeça dá UM TIQUE a cada 60 quadros (1,5° num quadro, decai em 8). Andando, quando o pé pousa o
// tronco PÁRA 3 quadros e o ponteiro salta um minuto (6°) e volta — sempre no ar, nunca no chão. Nada disso entra em
// golpe nem em cinemática, e tudo só anda com o relógio vivo (view.m45Live).
'use strict';

const HRS_M45_TICK = 60, HRS_M45_TICK_DEG = 1.5, HRS_M45_TICK_DECAY = 8;
const HRS_M45_STEP_HOLD = 3, HRS_M45_MINUTE = 6;

function hrsMotionState(view) {
  return view.hrsM || (view.hrsM = { t: 0, tick: 0, hold: 0, min: 0, sw: [false, false], frz: [0, 0, 0, 0, 0], on: false });
}
// parado: o tique da cabeça (um quadro cheio e a volta em 8)
function hrsMotionPre(view, F, tgt) {
  const m = hrsMotionState(view);
  if (F.st === 'attack' || F.st === 'cine') return;
  if (view.m45Live) {
    m.t++;
    if (m.t % HRS_M45_TICK === 0) m.tick = HRS_M45_TICK_DECAY;
    else if (m.tick > 0) m.tick--;
  }
  if (m.tick > 0 && F.anim === 'idle') tgt[PX.hd] += HRS_M45_TICK_DEG * m.tick / HRS_M45_TICK_DECAY;
}
// andando: o pé pousa, o tronco pára e o ponteiro salta um minuto
function hrsMotionPost(view, F, P) {
  const m = hrsMotionState(view), walking = F.st === 'walk' && F.y >= -1;
  const live = view.m45Live;
  if (!walking) {
    if (live) { m.hold = 0; m.min *= 0.6; m.on = false; }
    if (m.min > 0.02 && F.st !== 'attack' && F.st !== 'cine') P[PX.sa] += HRS_M45_MINUTE * m.min;
    return;
  }
  const pl = view.planter;
  if (live) {
    let fall = false;
    if (pl && pl.on && pl.feet) {
      for (let i = 0; i < 2; i++) { const sw = !!pl.feet[i].sw; if (m.on && m.sw[i] && !sw) fall = true; m.sw[i] = sw; }
      m.on = true;
    } else m.on = false;
    if (fall) {
      m.hold = HRS_M45_STEP_HOLD; m.min = 1;
      m.frz[0] = P[VI.ln]; m.frz[1] = P[VI.hy]; m.frz[2] = P[VI.hd]; m.frz[3] = P[PX['hF.0']]; m.frz[4] = P[PX['hF.1']];
    } else if (m.hold > 0) m.hold--;
    else m.min *= 0.72;
  }
  if (m.hold > 0) { P[VI.ln] = m.frz[0]; P[VI.hy] = m.frz[1]; P[VI.hd] = m.frz[2]; P[PX['hF.0']] = m.frz[3]; P[PX['hF.1']] = m.frz[4]; }
  if (m.min > 0.02) P[PX.sa] += HRS_M45_MINUTE * m.min;
}

if (typeof defineMotion === 'function') {
  defineMotion('chrono', {
    weight: 0.95, snap: 1.9, antic: 0.6, over: 0.45, follow: 0.3, lead: 'hand', arc: 1, squash: 0.2, hold: 0.75,
    blend: { 'idle>walk': 4, 'walk>idle': 3, 'attack>idle': 7, '*>hitstun': 2, 'air>land': 3, 'idle>run': 5, 'run>idle': 4, 'land>idle': 5 },
    air: { rise: 'hrsRise', apex: 'hrsApex', fall: 'hrsFall', apexV: 240 },
    loco: { sway: 2, bob: 1.5, lean: 0.5, brake: 'hrsBrake' },
    idle: {
      breath: { amp: 0.6, period: 4 },
      shift: { amp: 2, period: 12 },
      alert: { dist: 230, lean: -2, pose: 'hrsAlert' },
      fidgets: [{ anim: 'fid.hrsCheck', every: [300, 520] }, { anim: 'fid.hrsWind', every: [420, 700] }, { anim: 'fid.hrsLoupe', every: [480, 800] }, { anim: 'fid.hrsSet', every: [360, 600] }],
    },
    react: { pop: 0.9, arms: 0.7, guard: 1, splat: 0.9 },
    moves: {
      // os cortes leves: quase sem preparo, o ponteiro pára na hora em ponto e quica
      L1: { antic: 0.2, snap: 2.2 },
      L2: { antic: 0.3, snap: 2.2, over: 0.5 },
      LF: { antic: 0.3, snap: 2.1 },
      LU: { antic: 0.5, snap: 2 },
      LD: { antic: 0.3, snap: 2.1, weight: 0.8 },
      LB: { antic: 0.5, lead: 'chest', over: 0.3 },
      // os pesados dão corda de verdade: o corpo torce inteiro para trás e solta
      H: { antic: 1, over: 0.55, hold: 0.8 },
      HF: { antic: 0.9, over: 0.5, lead: 'chest', follow: 0.5 },
      HU: { antic: 0.8, over: 0.5, squash: 0.4 },
      HD: { antic: 0.9, lead: 'chest', over: 0.2, hold: 0.9 },
      HB: { antic: 0.8, lead: 'hand', follow: 0.2, over: 0.2 },
      // chutes: secos, sem balanço; quem puxa é o pé
      K: { antic: 0.4, lead: 'foot', over: 0.4 },
      KD: { antic: 0.5, lead: 'foot', weight: 1.1 },
      KF: { antic: 0.6, lead: 'foot', over: 0.55 },
      KU: { antic: 0.9, lead: 'foot', squash: 0.5 },
      KB: { antic: 0.7, lead: 'hip', over: 0.5 },
      // especiais: o Retrocesso não tem preparo (já aconteceu); a tampa e a coroa são gestos de mão, parados
      SN: { antic: 0, snap: 2.4, hold: 0.9 },
      SF: { antic: 0.2, snap: 2.6, lead: 'chest', over: 0.2 },
      SD: { antic: 0.3, snap: 2.4, hold: 0.9, over: 0.15 },
      SU: { antic: 0.8, over: 0.5, squash: 0.4 },
      SB: { antic: 0.4, snap: 2, hold: 0.85 },
      JS: { antic: 0.2, snap: 2.4, lead: 'hand' },
      JSD: { antic: 0.5, lead: 'hip', hold: 0.9 },
      X: { antic: 0.5, lead: 'hand', hold: 0.9 },
      // combos fluidos: cada tique é uma pose inteira; quase sem arrasto
      LC: { follow: 0.2, snap: 2.2, over: 0.5 },
      LCF: { follow: 0.1, snap: 2.6, over: 0.2, hold: 0.9 },
      LCD: { follow: 0.3, weight: 1.1 },
      LCU: { follow: 0.3, squash: 0.4 },
      LCB: { follow: 0.2, hold: 0.9 },
      KC: { follow: 0.1, snap: 2.6, lead: 'foot', over: 0.3, hold: 0.9 },
      KCF: { follow: 0.2, snap: 2.4, lead: 'foot' },
      KCD: { follow: 0.6, lead: 'foot', arc: 1, snap: 1.2, over: 0.5 },
      KCU: { follow: 0.3, lead: 'hand', hold: 0.8 },
      KCB: { follow: 0.3, lead: 'hip' },
    },
    hooks: {
      pre(view, F, tgt) { hrsMotionPre(view, F, tgt); },
      post(view, F, P) { hrsMotionPost(view, F, P); },
      // apanhou: rígido; o relógio salta da mão e as lentes batem (o aparelho cuida)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
      },
    },
  });
}
