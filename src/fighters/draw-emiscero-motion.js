// Emiscero: perfil de movimento. Um colosso que não tem pressa: o golpe de mão é empurrão (a palma chega e só então o
// corpo pesa), o chute é peso que cai, e entre um e outro ele volta ao mesmo centro. Parado, respira fundo e devagar; às
// vezes abre a palma para sentir o ar, encosta dois dedos no olho do peito ou solta um suspiro. Em alerta só endireita as
// costas e abre as mãos. Quando a palma acerta, o olho do peito acende (react); a simulação não sabe disso.
'use strict';

if (typeof defineMotion === 'function') {
  defineMotion('emiscero', {
    weight: 1.45, snap: 1.15, antic: 0.8, over: 0.3, follow: 0.7, lead: 'hip', arc: 0.6, squash: 0.35, hold: 0.55,
    blend: { 'idle>walk': 9, 'walk>idle': 11, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 6, 'land>idle': 10, 'run>brake': 8, 'idle>run': 7 },
    air: { rise: 'emsRise', apex: 'emsApex', fall: 'emsFall', apexV: 300 },
    loco: { sway: 3, bob: 3, brake: 'emsBrake', lean: 0.5 },
    idle: {
      breath: { amp: 1.4, period: 5.6 },
      shift: { amp: 3, period: 12 },
      alert: { dist: 250, lean: -2, pose: 'emsAlert' },
      fidgets: [{ anim: 'fid.emsPalm', every: [340, 600] }, { anim: 'fid.emsTouch', every: [460, 780] }, { anim: 'fid.emsSigh', every: [520, 900] }],
    },
    react: { pop: 0.65, arms: 0.6, guard: 0.7, splat: 1.15 },
    moves: {
      L1: { antic: 0.3, snap: 1.4, lead: 'hand' }, L2: { antic: 0.4, lead: 'chest', arc: 0.7 },
      LF: { antic: 0.5, lead: 'hip', follow: 0.85 }, LD: { antic: 0.5, lead: 'hand', squash: 0.45 }, LU: { antic: 0.6, lead: 'hand', arc: 0.8 }, LB: { antic: 0.5, lead: 'hip', arc: 0.9 },
      K: { antic: 0.55, lead: 'hip', over: 0.35 }, KF: { antic: 0.65, lead: 'hip', over: 0.45 }, KD: { antic: 0.5, lead: 'foot', arc: 0.8 }, KU: { antic: 0.7, lead: 'foot', squash: 0.4 }, KB: { antic: 0.6, lead: 'hip', arc: 0.9 },
      H: { antic: 1, lead: 'hip', over: 0.45, hold: 0.8, weight: 1.9 }, HF: { antic: 0.9, lead: 'chest', follow: 0.9, weight: 1.8 }, HU: { antic: 0.9, lead: 'hip', squash: 0.45 }, HD: { antic: 1, lead: 'chest', hold: 0.9, weight: 1.9, squash: 0.5 }, HB: { antic: 0.9, lead: 'hand', hold: 0.8 },
      SN: { antic: 0.9, lead: 'hip', arc: 0.9, hold: 0.7 }, SF: { antic: 0.7, lead: 'chest', follow: 1 }, SD: { antic: 0.8, lead: 'hand', hold: 0.9 }, SU: { antic: 0.7, lead: 'hip', squash: 0.5 }, SB: { antic: 0.7, lead: 'hand', hold: 0.7 },
      JS: { antic: 0.4, arc: 0.9 }, JSD: { antic: 0.6, lead: 'hip', squash: 0.55 }, JHD: { antic: 0.6, squash: 0.5 }, X: { antic: 1, squash: 0.4, weight: 2.2, hold: 0.8 },
      LC: { follow: 0.8, lead: 'chest', hold: 0.7 }, LCF: { follow: 0.9, lead: 'chest' }, LCD: { follow: 0.8, lead: 'hip', weight: 1.7 }, LCU: { follow: 0.7, lead: 'hand', hold: 0.6 }, LCB: { follow: 0.9, lead: 'hip', arc: 0.9 },
      KC: { follow: 0.8, lead: 'hip', weight: 1.7 }, KCF: { follow: 0.9, lead: 'foot', over: 0.45 }, KCD: { follow: 0.8, lead: 'foot', hold: 0.6 }, KCU: { follow: 0.8, lead: 'foot', squash: 0.45 }, KCB: { follow: 0.9, lead: 'hip', arc: 0.9 },
    },
    hooks: {
      react(view, e, dmg) { const ex = view.extra; if (ex && ex.flash !== undefined) ex.flash = Math.min(1, ex.flash + 0.25 + dmg / 180); },
    },
  });
}
