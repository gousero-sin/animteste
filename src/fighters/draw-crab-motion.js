// Perfil de movimento do Chama-Maré no motor 4.5: golpes retos e secos, como pinça (pouco arco, estalo rápido), o quadril
// leva o corpo e a casca vem atrás. Anda de lado com passo cruzado, na mesma velocidade para a frente e para trás.
// Parado: as hastes olham para lados diferentes (o aparelho em draw-crab-rig.js), ele acena com a garra gigante
// (fid.crbWave), limpa a garra com a pequena (fid.crbClean) e estala a gigante (fid.crbClick).
// SEM CASCA (F.crbShell = 0): o gancho `pre` puxa a guarda para a pose crbNaked (mais baixa, encolhida, as duas garras
// abertas) e soma um tremor curto de bicho assustado; o passo fica curto e rápido (a fase das patas anda mais depressa no
// aparelho). Nos quadros ativos nada disso vale (o motor desfaz o que o gancho soma ali). No hitstop fica congelado.
// Só apresentação.
'use strict';

let CRB_NAKED_POSE = null;
function crbNakedPose() {
  if (!CRB_NAKED_POSE && typeof CHARS !== 'undefined' && CHARS.crab) CRB_NAKED_POSE = poseOverlay(CHARS.crab.seed, CHARS.crab.lib.crbNaked);
  return CRB_NAKED_POSE;
}
const CRB_NAKED_CH = ['hip.0', 'hip.1', 'ln', 'hd', 'hF.0', 'hF.1', 'hB.0', 'hB.1', 'aux', 'nk', 'pa'].map(n => PX[n]);
const CRB_CALM_ANIMS = new Set(['idle', 'walk', 'block', 'land', 'brake']);

const CRB_HOOKS = {
  // sem casca: a guarda encolhe e treme
  pre(view, F, tgt) {
    const ex = view.extra;
    if (!ex || F.st === 'attack' || F.st === 'cine' || !CRB_CALM_ANIMS.has(F.anim)) return;
    const k = ex.nervous;
    if (k < 0.02) return;
    const P = crbNakedPose();
    if (!P) return;
    // parado ou defendendo, a pose inteira; andando, metade (as patas da locomoção mandam no quadril)
    const w = F.anim === 'walk' ? 0.5 : 0.92;
    for (const i of CRB_NAKED_CH) tgt[i] = i === PX.pa ? tgt[i] + (P[i] - tgt[i]) * k * w : lerp(tgt[i], P[i], k * w);
    const t = ex.t;
    // o tremor de bicho assustado: o corpo pula de leve, a cabeça vira de um lado para o outro
    tgt[PX['hip.0']] += Math.sin(t * 1.3) * 3 * k + Math.sin(t * 7.1) * 1.2 * k;
    tgt[PX['hip.1']] += Math.abs(Math.sin(t * 5.3)) * -1.6 * k;
    tgt[PX.hd] += Math.sin(t * 0.9 + 1) * 6 * k;
    tgt[PX['hF.1']] += Math.sin(t * 1.7) * 3 * k;
    tgt[PX['hB.1']] += Math.sin(t * 1.9 + 2) * 3 * k;
  },
  // o golpe levado chicoteia as hastes e gira a casca (o aparelho cuida); aqui só o susto sem casca
  react(view, e, dmg) {
    const ex = view.extra;
    if (!ex) return;
    if (ex.nervous > 0.5) ex.blink = 1;
    void e; void dmg;
  },
};

if (typeof defineMotion === 'function') {
defineMotion('crab', {
  weight: 1.0, snap: 1.4, antic: 0.6, over: 0.25, follow: 0.5, lead: 'hip', arc: 0.3, squash: 0.5, hold: 0.35,
  blend: { 'idle>walk': 5, 'walk>idle': 6, 'attack>idle': 8, '*>hitstun': 2, 'air>land': 2, 'land>idle': 7, '*>block': 3, 'attack>air': 7 },
  air: { rise: 'crbRise', apex: 'crbApex', fall: 'crbFall', apexV: 230 },
  loco: { sway: 1.2, bob: 2.6, brake: 'crbBrake', lean: 0.6 },
  idle: {
    breath: { amp: 1.1, period: 2.8 },
    shift: { amp: 3, period: 6 },
    alert: { dist: 230, lean: -3, pose: 'crbAlert' },
    fidgets: [{ anim: 'fid.crbWave', every: [300, 520] }, { anim: 'fid.crbClean', every: [380, 640] }, { anim: 'fid.crbClick', every: [220, 420] }],
  },
  react: { pop: 1.1, arms: 1.1, guard: 1.2, splat: 1.1 },
  moves: {
    // a pequena: estalo seco, sem arco
    L1: { antic: 0.3, snap: 2, lead: 'hand', arc: 0.1 },
    L2: { antic: 0.3, snap: 2, lead: 'hand', arc: 0.1 },
    LF: { antic: 0.5, lead: 'foot', arc: 0.2 },
    LU: { lead: 'hand', arc: 0.3 },
    LD: { lead: 'hand', arc: 0.2 },
    LB: { lead: 'hand', arc: 0.4, follow: 0.6 },
    // a gigante: o quadril leva, a garra chega por último e fecha seco
    H: { antic: 0.9, lead: 'hip', over: 0.35, hold: 0.7, snap: 1.8 },
    HF: { antic: 0.8, lead: 'chest', squash: 0.7, over: 0.3, snap: 1.8 },
    HU: { antic: 0.8, lead: 'hip', arc: 0.5, squash: 0.8 },
    HD: { antic: 1, weight: 1.6, squash: 0.9, hold: 0.8 },
    HB: { lead: 'foot', follow: 0.7, arc: 0.3 },
    K: { lead: 'foot', arc: 0.3 },
    KF: { lead: 'foot', antic: 0.7, squash: 0.7 },
    KU: { lead: 'hip', arc: 0.4, squash: 0.8 },
    KD: { lead: 'foot', arc: 0.6 },
    KB: { lead: 'chest', arc: 0.6, follow: 0.7 },
    SN: { antic: 0.7, hold: 0.8 },
    SF: { antic: 0.8, lead: 'hip', snap: 2, squash: 0.8 },
    SU: { antic: 0.8, squash: 1, lead: 'hand' },
    SD: { antic: 0.6, squash: 1, hold: 0.6 },
    SB: { lead: 'foot', antic: 0.9, arc: 0.6 },
    JS: { hold: 0.8 },
    JSD: { weight: 1.8, squash: 1, antic: 0.8 },
    JH: { antic: 0.9, arc: 0.4, weight: 1.4 },
    JHD: { weight: 1.6, squash: 1 },
    LC: { snap: 2, follow: 0.6, arc: 0.1 }, LCF: { lead: 'hip', squash: 0.8 }, LCD: { hold: 0.8, squash: 1 }, LCU: { arc: 0.5, lead: 'hand', over: 0.4 },
    LCB: { arc: 0.6, follow: 0.8, lead: 'hip' }, KC: { lead: 'foot', snap: 2, arc: 0.2 }, KCF: { lead: 'chest', squash: 0.9 }, KCD: { squash: 1, weight: 1.5 },
    KCU: { squash: 1, lead: 'foot', over: 0.4 }, KCB: { follow: 0.9, lead: 'hip', arc: 0.4 },
  },
  hooks: CRB_HOOKS,
});
}
