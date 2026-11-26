// Monge do Vento: perfil de movimento do motor 4.5. Leve e comprido (weight 0,8), o golpe estala (snap 1,35) e quem puxa
// é a mão do tessen (lead 'hand'): o leque desenha meias-luas largas de escota (arc 0,9) e o quadril vem depois
// (follow 0,9).
// Gancho próprio: INCLINADO NO VENTO. O tronco tomba 4° + 0,5° por ponto de Força para o lado do rumo no mundo (com o rumo
// às costas ele se inclina para trás, como quem segura uma vela); na Calmaria fica reto e parece menor. Nos golpes e na
// cinemática a inclinação sai (a pose do golpe é a das hitboxes).
'use strict';

const VNT_LEAN_ST = new Set(['idle', 'walk', 'run', 'block', 'land', 'brake', 'air', 'dash', 'backdash', 'airdash', 'prejump', 'intro']);

function vntMotionPost(view, F, P) {
  if (view.vntLean === undefined) { view.vntLean = 0; view.vntSmall = 0; }
  const forca = F.vntForca !== undefined ? F.vntForca : 3, rumo = F.vntRumo || F.face || 1, face = Math.sign(F.face) || 1;
  const on = VNT_LEAN_ST.has(F.st) ? 1 : 0;
  // o alvo da inclinação, no referencial do corpo (ln positivo é para a frente)
  const want = on * (forca > 0 ? rumo * face * (4 + 0.5 * forca) : 0), small = on * (forca > 0 ? 0 : 1);
  if (view.m45Live) {
    view.vntLean += (want - view.vntLean) * 0.12;
    view.vntSmall += (small - view.vntSmall) * 0.1;
  }
  P[PX.ln] += view.vntLean;
  // a cabeça compensa metade (ele olha o rival, não o chão)
  P[PX.hd] -= view.vntLean * 0.5;
  // na calmaria: os ombros caem, o quadril desce um pouco
  if (view.vntSmall > 0.01) { P[PX['hip.1']] += 3 * view.vntSmall; P[PX.hd] += 3 * view.vntSmall; }
}

if (typeof defineMotion === 'function') {
  defineMotion('wind', {
    weight: 0.8, snap: 1.35, antic: 0.6, over: 0.45, follow: 0.9, lead: 'hand', arc: 0.9, squash: 0.25, hold: 0.55,
    blend: { 'idle>walk': 8, 'walk>idle': 8, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 3, 'land>idle': 6, 'run>brake': 4, 'idle>run': 5 },
    air: { rise: 'vntRise', apex: 'vntApex', fall: 'vntFall', apexV: 300 },
    loco: { sway: 3, bob: 2, brake: 'vntBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1.4, period: 3.6 },
      shift: { amp: 4, period: 8 },
      alert: { dist: 260, lean: -3, pose: 'vntAlert' },
      fidgets: [{ anim: 'fid.vntWet', every: [260, 480] }, { anim: 'fid.vntFan', every: [320, 600] }, { anim: 'fid.vntBell', every: [400, 700] }],
    },
    react: { pop: 1.1, arms: 1.25, guard: 0.9, splat: 1.0 },
    moves: {
      // a palma de proa: o peito entra pesado; o toque do tessen quase sem preparo
      H: { antic: 0.9, over: 0.5, hold: 0.7 },
      L1: { antic: 0.2, snap: 1.8 },
      L2: { antic: 0.35, arc: 1, over: 0.5 },
      HF: { antic: 0.8, lead: 'hand', over: 0.55, follow: 1 },
      HU: { antic: 0.9, arc: 1, squash: 0.4 },
      HD: { antic: 0.7, lead: 'hand', arc: 1 },
      HB: { antic: 0.8, lead: 'hip', arc: 1, over: 0.6 },
      K: { antic: 0.45, lead: 'foot', over: 0.5 },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      KF: { antic: 0.7, lead: 'hip', arc: 1, over: 0.6 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.4 },
      KB: { antic: 0.6, lead: 'hip', arc: 1, over: 0.6 },
      LF: { antic: 0.4, follow: 1 },
      LB: { antic: 0.5, lead: 'hip', arc: 1, over: 0.6 },
      // ancorar: a âncora desce com o peso todo
      SD: { antic: 1, lead: 'hip', squash: 0.4 },
      SN: { antic: 0.7, arc: 1, hold: 0.6 },
      SF: { antic: 0.6, follow: 1, over: 0.6 },
      SU: { antic: 0.6, arc: 1, over: 0.5 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.7 },
      JS: { antic: 0.5, arc: 1 },
      JSD: { antic: 0.7, lead: 'hand', squash: 0.5 },
      X: { antic: 0.9, follow: 1, squash: 0.4 },
      // combos fluidos: manobras de vela, quem bate é quem puxa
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
      post(view, F, P) { vntMotionPost(view, F, P); },
      // apanhou: as mangas chicoteiam e o cordão dá um tranco (aparelho)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
      },
    },
  });
}
