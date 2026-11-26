// Monge da Névoa — perfil de movimento do motor 4.5. Tudo como água: o golpe estala sem preparo longo (antic 0,45,
// snap 1,15), a sombrinha conduz (lead 'hand') e o resto do corpo vem atrás escorrendo (follow 0,85), as mãos andam em
// arco (0,85), a gota amassa no pouso (squash 0,35) e a pose segurada continua escorrendo (hold 0,55).
// Ganchos:
//  - pre: no Vapor o alvo é exatamente a pose encolhida da nuvem (nvoCloud) — é dela que sai a caixa de dano do NVV, e a
//    nuvem desenhada (draw-nevoa-extra.js) tem o tamanho dessa caixa. Parado: Corpo Frio encolhe os ombros e treme de
//    leve; Fervura abre o peito.
//  - skel: na Chuva, o corpo estica no sentido da queda (teto de 14%).
//  - react: apanhou, a copa solta gotas.
'use strict';

const NVO_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);
const NVO_STRETCH_MAX = 0.14;

function nvoMotionPre(view, F, tgt) {
  // no Vapor: a pose da nuvem, inteira (só os canais de posição; visibilidade e giro ficam)
  if (F.st === 'attack' && F.mv === 'NVV') {
    const C = view.C, cache = view.nvoPoseCache || (view.nvoPoseCache = {});
    const P = cache.nvoCloud || (cache.nvoCloud = poseOverlay(C.seed, C.lib.nvoCloud));
    for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn && i !== PX.gh && i !== PX.glow) tgt[i] = P[i];
    return;
  }
  if (!NVO_M45_IDLE.has(F.st)) return;
  if (!view.nvoM) view.nvoM = { cold: 0, boil: 0, t: 0 };
  const m = view.nvoM, heat = nvoHeatOf(F);
  if (view.m45Live) {
    m.t++;
    m.cold += ((heat < 35 ? 1 : 0) - m.cold) * 0.08;
    m.boil += ((F.nvoBoil ? 1 : 0) - m.boil) * 0.08;
  }
  // Corpo Frio: os ombros sobem, a cabeça afunda, um tremor fino
  if (m.cold > 0.01) {
    tgt[PX.hd] += 6 * m.cold + Math.sin(m.t * 1.7) * 1.2 * m.cold;
    tgt[PX.ln] += 4 * m.cold;
    tgt[PX['hB.1']] -= 6 * m.cold;
  }
  // Fervura: o peito abre e a cabeça sobe
  if (m.boil > 0.01) {
    tgt[PX.ln] -= 5 * m.boil; tgt[PX.hd] -= 6 * m.boil;
    tgt[PX['hip.1']] -= 2 * m.boil;
  }
}
// na Chuva, o corpo estica no sentido da queda, preso pelo quadril (teto de 14%)
function nvoMotionSkel(view, F, S) {
  if (nvoFormOf(F) !== 'chuva' || !(F.vy > 200)) return;
  const k = 1 + Math.min(NVO_STRETCH_MAX, F.vy / 9000), cx = S.hip[0], cy = S.hip[1], inv = 1 / Math.sqrt(k);
  const seen = [];
  for (const j of ['neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip']) {
    const p = S[j];
    if (!p || seen.includes(p)) continue;
    seen.push(p);
    const nx = cx + (p[0] - cx) * inv, ny = cy + (p[1] - cy) * k;
    if (Number.isFinite(nx) && Number.isFinite(ny)) { p[0] = nx; p[1] = ny; }
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('nevoa', {
    weight: 0.85, snap: 1.15, antic: 0.45, over: 0.35, follow: 0.85, lead: 'hand', arc: 0.85, squash: 0.35, hold: 0.55,
    blend: { 'idle>walk': 8, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 3, 'walk>idle': 9, 'land>idle': 7 },
    air: { rise: 'nvoRise', apex: 'nvoApex', fall: 'nvoFall', apexV: 260 },
    loco: { sway: 5, bob: 2, lean: 0.6, brake: 'nvoBrake' },
    idle: {
      breath: { amp: 1.4, period: 4.2 },
      shift: { amp: 5, period: 8 },
      alert: { dist: 240, lean: -3, pose: 'nvoAlert' },
      fidgets: [{ anim: 'fid.nvoTwirl', every: [280, 480] }, { anim: 'fid.nvoBeads', every: [420, 700] }, { anim: 'fid.nvoWring', every: [360, 600] }],
    },
    react: { pop: 1, arms: 1.1, guard: 1, splat: 0.8 },
    moves: {
      L1: { antic: 0.2, snap: 1.6 },
      L2: { antic: 0.3, arc: 1 },
      H: { antic: 0.8, lead: 'hand', over: 0.5 },
      HF: { antic: 0.7, lead: 'hand', follow: 1, over: 0.5 },
      HU: { antic: 0.8, lead: 'hand', squash: 0.6 },
      HD: { antic: 0.6, weight: 1.2, lead: 'chest', hold: 0.9 },
      HB: { snap: 1.4, lead: 'hand' },
      K: { antic: 0.4, lead: 'foot', over: 0.45 },
      KD: { antic: 0.5, lead: 'foot', arc: 1 },
      KF: { antic: 0.6, lead: 'hip', arc: 1, over: 0.5 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.6 },
      KB: { antic: 0.6, lead: 'hip', arc: 1, over: 0.5 },
      LF: { antic: 0.4, lead: 'hip', follow: 1 },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.3, lead: 'hand', weight: 0.7 },
      LB: { antic: 0.5, lead: 'hand', arc: 1, over: 0.5 },
      SN: { antic: 0.6, lead: 'hand', hold: 0.6 },
      SF: { lead: 'hip', follow: 1 },
      SD: { antic: 0.6, lead: 'chest', squash: 0.6 },
      SU: { antic: 0.8, lead: 'hand', squash: 0.7 },
      SB: { antic: 0.5, weight: 1.1, lead: 'hand', hold: 0.8 },
      JS: { antic: 0.4, lead: 'hand', arc: 1 },
      JSD: { antic: 0.5, lead: 'chest' },
      NCL: { antic: 0.3, lead: 'hand', squash: 0.6 },
      NCK: { antic: 0.4, lead: 'foot', squash: 0.6 },
      NCH: { antic: 1, hold: 0.8, lead: 'hand', squash: 0.7 },
      X: { antic: 0.9, lead: 'hand', follow: 1 },
      LC: { follow: 0.9, lead: 'hand', arc: 1 },
      LCF: { follow: 0.9, lead: 'hand', hold: 0.7 },
      LCD: { follow: 1, lead: 'hand', weight: 0.8 },
      LCU: { follow: 1, lead: 'chest', squash: 0.6 },
      LCB: { follow: 1, lead: 'hand', arc: 1 },
      KC: { follow: 0.9, snap: 1.5, lead: 'foot' },
      KCF: { follow: 0.9, lead: 'foot', over: 0.5 },
      KCD: { follow: 1, lead: 'hand', hold: 0.7 },
      KCU: { follow: 1, lead: 'hand', hold: 0.7 },
      KCB: { follow: 1, lead: 'hip', arc: 1 },
    },
    hooks: {
      pre(view, F, tgt) { nvoMotionPre(view, F, tgt); },
      skel(view, F, S) { nvoMotionSkel(view, F, S); },
      // apanhou: a copa solta gotas (as suspensas caem duas)
      react(view, e, dmg) {
        const ex = view.extra;
        if (!ex) return;
        if (ex.dropN !== undefined) ex.dropN = Math.max(0, ex.dropN - (dmg > 40 ? 2 : 1));
        ex.jolt = Math.min(1.4, (ex.jolt || 0) + 0.3 + dmg / 120);
      },
    },
  });
}
