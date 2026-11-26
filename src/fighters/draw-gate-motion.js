// Arcanos — Mestre dos Portais: perfil de movimento do motor 4.5.
// Formal e rígido no parado, súbito no golpe: o tronco não balança (quem tem vida é o molho de chaves e o fraque, no
// aparelho). Quem puxa o golpe é a mão da chave (lead 'hand'); o Arrombo puxa pelo peito. Antecipação média (0,6), estalo
// seco (snap 1,35), e a pausa de porteiro no fim de cada golpe (hold 0,55).
// Ganchos: no pre, o parado fica mais firme (a inclinação da corrida é cortada pela metade fora do golpe); no skel, a
// SAÍDA DE PORTA estica o corpo 10% ao longo da normal de saída por 4 quadros (fora dos ativos); no react, o quepe tomba.
'use strict';

const PRT_M45_STILL = new Set(['idle', 'block', 'land']);

// o corpo esticado ao sair de uma porta (ex.exitN, posto pelo efeito da travessia)
function prtExitStretch(view, F, S) {
  const ex = view.extra;
  if (!ex || !(ex.exitT > 0) || !ex.exitN) return;
  if (F.st === 'attack' && F.mv) {
    const mv = CHARS[F.char].moves[F.mv];
    if (mv && F.mf >= mv.s && F.mf < mv.s + mv.a) return;
  }
  const k = 0.1 * ex.exitT / 4, nx = ex.exitN[0], ny = ex.exitN[1], ox = S.hip[0], oy = S.hip[1];
  for (const j of ['neck', 'head', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'tip', 'butt']) {
    const p = S[j];
    if (!p) continue;
    const d = (p[0] - ox) * nx + (p[1] - oy) * ny;
    S[j] = [p[0] + nx * d * k, p[1] + ny * d * k];
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('gate', {
    weight: 1.1, snap: 1.35, antic: 0.6, over: 0.35, follow: 0.55, lead: 'hand', arc: 0.75, squash: 0.3, hold: 0.55,
    blend: { 'idle>walk': 5, 'walk>idle': 6, 'attack>idle': 8, '*>hitstun': 1.5, 'air>land': 3 },
    air: { rise: 'prtRise', apex: 'prtApex', fall: 'prtFall', apexV: 250 },
    loco: { sway: 2, bob: 2, lean: 0.8, brake: 'prtBrake' },
    idle: {
      breath: { amp: 1, period: 3.8 },
      shift: { amp: 3, period: 6.5 },
      alert: { dist: 240, lean: -2, pose: 'prtAlert' },
      fidgets: [{ anim: 'fid.prtJingle', every: [280, 480] }, { anim: 'fid.prtPeek', every: [400, 700] }, { anim: 'fid.prtCap', every: [340, 600] }],
    },
    react: { pop: 0.9, arms: 0.8, guard: 1, splat: 1 },
    moves: {
      HU: { antic: 1, over: 0.5, hold: 0.7 },
      SN: { antic: 0.8, snap: 1.6 },
      H: { antic: 0.9, lead: 'chest' },
      L1: { antic: 0.2, snap: 1.7 },
      SF_out: { antic: 0, snap: 1.8, over: 0.6 },
      JSD_out: { antic: 0, snap: 1.8 },
      L2: { antic: 0.3, lead: 'hand', arc: 1 },
      HF: { antic: 0.8, lead: 'hand', over: 0.5 },
      K: { antic: 0.5, lead: 'foot' },
      KD: { antic: 0.6, lead: 'foot' },
      KF: { antic: 0.6, lead: 'foot', over: 0.5 },
      KU: { antic: 0.7, lead: 'foot' },
      KB: { antic: 0.6, lead: 'hip', arc: 1 },
      HB: { antic: 0.7, lead: 'hip', arc: 1, over: 0.5 },
      HD: { antic: 0.7, lead: 'hand' },
      SD: { antic: 0.9, lead: 'hand', hold: 0.7 },
      SU: { antic: 0.3, lead: 'hand', over: 0.5 },
      SB: { antic: 0.8, lead: 'hip', arc: 1 },
      SF: { antic: 0.5, lead: 'chest', follow: 0.8 },
      JS: { antic: 0.6, snap: 1.6 },
      JSD: { antic: 0.6, lead: 'foot', squash: 0.6 },
      JK: { antic: 0.4, lead: 'foot', arc: 1 },
      JH: { antic: 0.8, lead: 'hand', over: 0.5 },
      X: { antic: 1, lead: 'hand', hold: 0.8 },
      LC: { follow: 0.8, lead: 'hand', arc: 1 },
      LCF: { follow: 0.8, lead: 'chest' },
      LCD: { follow: 0.8, lead: 'foot' },
      LCU: { follow: 0.9, lead: 'hand', over: 0.5 },
      LCB: { follow: 0.8, lead: 'hip', arc: 1 },
      KC: { follow: 0.8, snap: 1.6, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.9, lead: 'foot', hold: 0.6 },
      KCU: { follow: 0.9, lead: 'foot', squash: 0.6 },
      KCB: { follow: 0.8, lead: 'hip', arc: 1 },
    },
    hooks: {
      // rígido no parado: o balanço do tronco que sobra da caminhada é cortado pela metade
      pre(view, F, tgt) {
        if (F.st === 'attack' || F.st === 'cine') return;
        if (PRT_M45_STILL.has(F.st)) tgt[PX.ln] *= 0.85;
      },
      skel(view, F, S) { prtExitStretch(view, F, S); },
      // apanhou: o quepe tomba e volta (a mola é do aparelho); o molho chicoteia
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.capV !== undefined) ex.capV -= 0.4 + Math.min(dmg, 120) / 160;
      },
    },
  });
}
