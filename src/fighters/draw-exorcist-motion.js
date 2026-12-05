// Monge Exorcista (porte 4.5): perfil de movimento do motor 4.5.
// O cesto pesado vai primeiro (lead 'head'), como numa reverência, e o corpo comprido chega depois (follow 0,75); os
// irmãos da Ordem puxam pela mão, ele não. Arcos largos (arc 0,6), pouco amasso (squash 0,3) e cada golpe termina numa
// pose de rito segurada (hold 0,6). Parado é o passo suspenso, com respiração lenta; com o rival perto, a ponteira sai
// do chão e o bastão deita atravessado (xrcAlert).
// Ganchos: no Corpo de Luz, fora de golpe e de cinemática, a guarda vira xrcLuzReady (a haste nua atrás das costas, a
// palma aberta para o rival). Andando, a ponteira bate no chão a cada dois passos e as argolas respondem (o aparelho
// sacode as argolas no pouso do pé). Apanhando: dois papéis saem da fieira e as argolas chacoalham.
'use strict';

const XRC_M45_FREE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function xrcPoseOf(view, name) {
  const cache = view.xrcPoseCache || (view.xrcPoseCache = {});
  return cache[name] || (cache[name] = poseOverlay(view.C.seed, view.C.lib[name]));
}
function xrcBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = i === PX.sa ? tgt[i] + wrap180(P[i] - tgt[i]) * w : lerp(tgt[i], P[i], w);
}
function xrcMotionPre(view, F, tgt) {
  const m = view.xrcMo || (view.xrcMo = { luz: 0, step: 0, sw: [false, false], tap: 0 });
  if (F.st === 'attack' || F.st === 'cine' || F.xrcRound === undefined) return;
  if (view.m45Live) m.luz += ((F.xrcLuz && XRC_M45_FREE.has(F.st) ? 1 : 0) - m.luz) * 0.12;
  if (m.luz > 0.01 && F.anim !== 'walk' && F.anim !== 'run') xrcBlendPose(tgt, xrcPoseOf(view, 'xrcLuzReady'), m.luz);
}
// andando: a ponteira bate no chão a cada dois passos (o bastão desce um palmo e volta) e as argolas sacodem
function xrcMotionPost(view, F, P) {
  const m = view.xrcMo;
  if (!m || F.st === 'attack' || F.st === 'cine') return;
  const pl = view.planter, walking = F.st === 'walk' && F.y >= -1;
  if (view.m45Live) {
    if (walking && pl && pl.on && pl.feet) {
      for (let i = 0; i < 2; i++) {
        const sw = !!pl.feet[i].sw;
        if (m.sw[i] && !sw) { m.step++; if (m.step % 2 === 0) { m.tap = 1; if (view.extra) view.extra.land(420); } }
        m.sw[i] = sw;
      }
    } else m.tap *= 0.7;
    m.tap *= 0.82;
  }
  if (m.tap > 0.02 && !F.xrcLuz) P[PX.sg] += 10 * m.tap;
}

if (typeof defineMotion === 'function') {
  defineMotion('exorcist', {
    weight: 0.75, snap: 1.25, antic: 0.55, over: 0.4, follow: 0.75, lead: 'head', arc: 0.6, squash: 0.3, hold: 0.6,
    blend: { 'idle>walk': 9, 'walk>idle': 8, 'attack>idle': 11, '*>hitstun': 2, 'air>land': 3, 'run>brake': 4, 'idle>run': 6, 'run>idle': 5 },
    air: { rise: 'xrcRise', apex: 'xrcApex', fall: 'xrcFall', apexV: 250 },
    loco: { sway: 2, bob: 1.5, lean: 0.4, brake: 'xrcBrake' },
    idle: {
      breath: { amp: 0.9, period: 4.6 },
      shift: { amp: 3, period: 9 },
      alert: { dist: 250, lean: -2, pose: 'xrcAlert' },
      fidgets: [{ anim: 'fid.xrcCesto', every: [260, 460] }, { anim: 'fid.xrcContar', every: [340, 600] }, { anim: 'fid.xrcOuvir', every: [400, 700] }],
    },
    react: { pop: 1.2, arms: 1.3, guard: 0.9, splat: 1.1 },
    moves: {
      // os dois dedos: quase sem preparo, quem puxa é a mão
      L1: { antic: 0.2, snap: 1.7, lead: 'hand' },
      L2: { antic: 0.4, snap: 1.5, lead: 'hand' },
      LB: { antic: 0.5, lead: 'hand', hold: 0.7 },
      // os pesados: o bastão inteiro antecipa; a reverência das Seis Argolas segura
      H: { antic: 0.9, over: 0.5, lead: 'hand' },
      HF: { antic: 0.8, over: 0.45, lead: 'chest' },
      HU: { antic: 0.7, over: 0.4, squash: 0.4 },
      HB: { antic: 0.7, hold: 0.9 },
      HD: { antic: 1, hold: 1 },
      // chutes de sola: seco, quem puxa é o pé
      K: { antic: 0.4, lead: 'foot' },
      KD: { antic: 0.5, lead: 'foot', weight: 0.9 },
      KF: { antic: 0.5, lead: 'foot', over: 0.5 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.45 },
      KB: { antic: 0.7, lead: 'hip', over: 0.5 },
      // especiais: o papel e o selo são gestos de mão; o Céu de Argolas gira sem parar
      SN: { antic: 0.6, lead: 'hand', hold: 0.8 },
      SF: { antic: 0.7, lead: 'hand', hold: 0.8 },
      SD: { snap: 1.6, lead: 'head', hold: 0.9 },
      SU: { antic: 0.5, follow: 0.3, arc: 1 },
      SB: { antic: 0.9, lead: 'head', hold: 1 },
      JS: { antic: 0.3, lead: 'hand' },
      JSD: { antic: 0.6, lead: 'hip', hold: 0.9 },
      X: { antic: 0.7, lead: 'chest', hold: 0.9 },
      // combos fluidos: cerimônia; a Reverência e o Cesto seguram de verdade
      LC: { follow: 0.4, snap: 1.6, lead: 'hand' },
      LCF: { follow: 0.5, lead: 'head', hold: 0.8 },
      LCD: { follow: 0.5, weight: 1 },
      LCU: { follow: 0.4, squash: 0.4 },
      LCB: { follow: 0.8, lead: 'head', hold: 0.9 },
      KC: { follow: 0.4, lead: 'foot' },
      KCF: { follow: 0.4, lead: 'foot', squash: 0.4 },
      KCD: { follow: 0.3, arc: 1, snap: 1.1 },
      KCU: { follow: 0.5, lead: 'hand', hold: 0.8 },
      KCB: { follow: 0.4, lead: 'hip', hold: 0.8 },
    },
    hooks: {
      pre(view, F, tgt) { xrcMotionPre(view, F, tgt); },
      post(view, F, P) { xrcMotionPost(view, F, P); },
      // apanhou: dois papéis saem da fieira, as argolas sacodem (o aparelho cuida do resto)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.dropPaper) { ex.ring = 1; ex.jolt = Math.min(1.4, (ex.jolt || 0) + 0.2 + dmg / 120); }
      },
    },
  });
}
