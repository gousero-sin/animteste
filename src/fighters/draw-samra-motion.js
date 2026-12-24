// Samra: perfil de movimento (corpo MoveGo do 5.0). Pesada e paciente: preparo longo e claro, a força sai do quadril e do
// ombro, o corpo chega antes da mão e as mãos terminam o gesto como quem larga um fardo. Os braços fazem arcos largos;
// os chutes são passos (o calcanhar assenta). Parada, balança como quem anda de camelo e escuta o chão; em alerta, a palma
// da frente desce e a areia já começa a correr entre os dedos.
'use strict';

if (typeof defineMotion === 'function') {
  defineMotion('samra', {
    weight: 1.12, snap: 1.05, antic: 0.75, over: 0.4, follow: 0.85, lead: 'hip', arc: 0.8, squash: 0.36, hold: 0.45,
    blend: { 'idle>walk': 9, 'walk>idle': 10, 'attack>idle': 11, '*>hitstun': 2, 'air>land': 3, 'land>idle': 9, 'run>brake': 4, 'idle>run': 7 },
    air: { rise: 'smrRise', apex: 'smrApex', fall: 'smrFall', apexV: 230 },
    loco: { sway: 5, bob: 3, brake: 'smrBrake', lean: 0.75 },
    idle: {
      breath: { amp: 1.3, period: 3.9 },
      shift: { amp: 5, period: 7 },
      alert: { dist: 260, lean: 3, pose: 'smrAlert' },
      fidgets: [{ anim: 'fid.smrSift', every: [260, 480] }, { anim: 'fid.smrStrap', every: [320, 600] }, { anim: 'fid.smrWind', every: [380, 680] }],
    },
    react: { pop: 0.9, arms: 1.05, guard: 1.1, splat: 1.15 },
    moves: {
      L1: { antic: 0.35, snap: 1.35, lead: 'hand' }, L2: { antic: 0.4, lead: 'chest', follow: 0.9 },
      H: { antic: 1, lead: 'chest', over: 0.55, follow: 1, squash: 0.45 }, HF: { antic: 0.95, lead: 'chest', over: 0.5, follow: 1 }, HU: { antic: 0.85, lead: 'hand', arc: 0.95, squash: 0.45 },
      K: { antic: 0.55, lead: 'hip', over: 0.45 }, KD: { antic: 0.6, lead: 'foot', arc: 0.95 }, KF: { antic: 0.7, lead: 'hip', over: 0.5 }, KU: { antic: 0.75, lead: 'hip', squash: 0.45 }, KB: { antic: 0.7, lead: 'hip', arc: 0.85 },
      LF: { antic: 0.5, lead: 'hip', follow: 0.9 }, LU: { antic: 0.45, lead: 'hand', arc: 0.9 }, LD: { antic: 0.45, lead: 'chest' }, LB: { antic: 0.5, lead: 'hand', follow: 1, arc: 1 },
      SN: { antic: 0.8, lead: 'hand', follow: 1, arc: 1 }, SF: { antic: 1, lead: 'chest', over: 0.5, hold: 0.7 }, SD: { antic: 1, lead: 'foot', squash: 0.5, over: 0.5 },
      SU: { antic: 0.8, lead: 'hand', arc: 1 }, SB: { antic: 0.5, lead: 'hand', follow: 1 }, HD: { antic: 0.7, lead: 'hand', squash: 0.4 }, 'HD~R': { lead: 'hip', over: 0.5, follow: 1 }, 'HD~F': { lead: 'hip', over: 0.5, follow: 1 }, HB: { antic: 0.6, lead: 'hip', arc: 1, follow: 1 },
      JS: { antic: 0.6, arc: 0.9 }, JSD: { antic: 0.6, lead: 'hip' }, JL: { antic: 0.35, lead: 'hand' }, JK: { antic: 0.5, lead: 'hip' }, JH: { antic: 0.8, lead: 'chest', arc: 1 },
      X: { antic: 1, lead: 'chest', arc: 1, follow: 1 },
      LC: { follow: 0.85, lead: 'chest', over: 0.45 }, LCF: { follow: 0.9, lead: 'chest', over: 0.55 }, LCD: { follow: 0.8, lead: 'chest', squash: 0.45 }, LCU: { follow: 0.9, lead: 'hand', arc: 1 }, LCB: { follow: 0.95, lead: 'hip', arc: 1 },
      KC: { follow: 0.8, snap: 1.2, lead: 'hip' }, KCF: { follow: 0.9, lead: 'hip', over: 0.5 }, KCD: { follow: 0.8, lead: 'foot', squash: 0.5 }, KCU: { follow: 0.85, lead: 'foot', arc: 1 }, KCB: { follow: 0.95, lead: 'hip', arc: 0.9 },
    },
    hooks: {
      // o tranco continua no pano e no odre depois de o corpo parar
      react(view, e, dmg) {
        const ex = view.extra;
        if (!ex || !ex.panels) return;
        ex.mantle.puff(Math.min(0.1, dmg / 1200)); ex.od.jig = Math.min(1, ex.od.jig + dmg / 160);
      },
    },
  });
}
