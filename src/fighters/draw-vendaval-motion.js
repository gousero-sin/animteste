// Vendaval: perfil de movimento do motor 4.5. Leve e comprido como o Monge do Vento (weight 0,85), o golpe estala (snap
// 1,3) e quem puxa é a mão do bambu (lead 'hand'): o bambu desenha arcos largos (arc 0,95) e o quadril vem depois
// (follow 0,85). Os feitiços seguram a pose um pouco mais (hold), como quem espera o vento responder.
// Gancho próprio: SURFANDO. Andando ou correndo dentro de uma faixa dele (F.vdvRideF, escrito pela simulação), ele
// abaixa o quadril e deita o tronco para a frente, como quem desce uma onda; fora dela, volta à guarda. Nos golpes e na
// cinemática não mexe (a pose do golpe é a das hitboxes).
'use strict';

const VDV_SURF_POSE_ST = new Set(['idle', 'walk', 'run', 'dash', 'brake', 'land']);

function vdvMotionPost(view, F, P) {
  if (view.vdvSurf === undefined) view.vdvSurf = 0;
  const frame = typeof G !== 'undefined' && G && G.M ? G.M.frame : -99;
  const on = VDV_SURF_POSE_ST.has(F.st) && F.vdvRideF !== undefined && frame - F.vdvRideF <= 3 ? 1 : 0;
  if (view.m45Live) view.vdvSurf += (on - view.vdvSurf) * 0.15;
  if (view.vdvSurf < 0.01) return;
  P[PX.ln] += 10 * view.vdvSurf;
  P[PX.hd] -= 6 * view.vdvSurf;
  P[PX['hip.1']] += 8 * view.vdvSurf;
}

if (typeof defineMotion === 'function') {
  defineMotion('vendaval', {
    weight: 0.85, snap: 1.3, antic: 0.6, over: 0.45, follow: 0.85, lead: 'hand', arc: 0.95, squash: 0.25, hold: 0.5,
    blend: { 'idle>walk': 8, 'walk>idle': 8, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 3, 'land>idle': 6, 'run>brake': 4, 'idle>run': 5 },
    air: { rise: 'vdvRise', apex: 'vdvApex', fall: 'vdvFall', apexV: 300 },
    loco: { sway: 3, bob: 2, brake: 'vdvBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1.4, period: 3.8 },
      shift: { amp: 4, period: 8 },
      alert: { dist: 260, lean: -3, pose: 'vdvAlert' },
      fidgets: [{ anim: 'fid.vdvFlute', every: [300, 520] }, { anim: 'fid.vdvTwirl', every: [280, 560] }, { anim: 'fid.vdvTalisman', every: [380, 680] }],
    },
    react: { pop: 1.1, arms: 1.2, guard: 0.9, splat: 1.0 },
    moves: {
      L1: { antic: 0.2, snap: 1.8 },
      L2: { antic: 0.35, arc: 1, over: 0.5 },
      H: { antic: 0.9, over: 0.3, lead: 'head', hold: 0.8 },
      HF: { antic: 0.8, lead: 'hand', over: 0.55, follow: 1 },
      HU: { antic: 0.9, arc: 1, squash: 0.4 },
      HD: { antic: 0.7, lead: 'hand', arc: 1, hold: 0.7 },
      HB: { antic: 0.8, lead: 'hip', arc: 1, over: 0.6 },
      K: { antic: 0.45, lead: 'foot', over: 0.5 },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      KF: { antic: 0.7, lead: 'hip', arc: 1, over: 0.6 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.4 },
      KB: { antic: 0.6, lead: 'hip', arc: 1, over: 0.6 },
      LF: { antic: 0.4, follow: 1 },
      LB: { antic: 0.5, lead: 'hip', arc: 1, over: 0.6 },
      SN: { antic: 0.8, arc: 1, hold: 0.6 },
      SF: { antic: 0.7, follow: 1, over: 0.6, hold: 0.7 },
      SD: { antic: 1, lead: 'hip', squash: 0.4, hold: 0.8 },
      SU: { antic: 0.6, arc: 1, over: 0.5, hold: 0.7 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.7 },
      JS: { antic: 0.5, lead: 'head' },
      JSD: { antic: 0.7, lead: 'hand', squash: 0.5 },
      X: { antic: 0.9, follow: 1, squash: 0.4 },
      LC: { follow: 0.9, arc: 1, over: 0.5 },
      LCF: { follow: 1, arc: 1 },
      LCD: { follow: 1, lead: 'hip', weight: 0.7 },
      LCU: { follow: 1, lead: 'hand', hold: 0.6 },
      LCB: { follow: 1, lead: 'hand', arc: 1 },
      KC: { follow: 0.9, snap: 1.6, lead: 'foot', arc: 1 },
      KCF: { follow: 0.9, lead: 'foot', over: 0.6 },
      KCD: { follow: 1, lead: 'foot', hold: 0.5 },
      KCU: { follow: 1, lead: 'foot', squash: 0.4 },
      KCB: { follow: 1, lead: 'hip', arc: 1 },
    },
    hooks: {
      post(view, F, P) { vdvMotionPost(view, F, P); },
      // apanhou: as mangas chicoteiam e o cordão dos talismãs dá um tranco (aparelho)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
      },
    },
  });
}
