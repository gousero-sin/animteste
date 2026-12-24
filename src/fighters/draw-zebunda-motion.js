// Zé Bunda: perfil de movimento (motor 4.5, herdado pelo 5.0). Brigão pesado e atarracado (weight 1,3): o golpe sai do
// quadril (lead 'hip': o quadril inicia a virada e o ombro vem atrás), a cabeça acompanha o peito, pouco arco nos
// tapas (são curtos e retos) e muito peso no pouso. Anda com os ombros à frente (loco.lean), corre em passadas curtas
// com o focinho balançando no compasso e freia com os dois pés (zbnBrake).
// Ganchos próprios (só apresentação; a simulação nunca lê nada daqui):
//  - post: o focinho acompanha a passada (andar, correr e a Disparada fora dos ativos), a cabeça treme na tontura da
//    trombada e, no Abraço de Urso, os punhos apertam no compasso das três espremidas.
//  - react: a barriga e as orelhas sentem o golpe recebido (o aparelho em draw-zebunda-rig.js), mais forte no tonto.
'use strict';

const ZBN_M_NOD = 2.6;      // o balanço do focinho por passada (graus)
const ZBN_M_DAZE = 3.2;     // o tremor da cabeça tonta (graus)

// o focinho acompanha a passada: no andar e na corrida a cabeça desce no apoio e sobe no voo
function zbnMotionNod(view, F, P) {
  const speed = Math.abs(F.vx || 0);
  if (F.st !== 'walk' && F.st !== 'run') return;
  const k = clamp(speed / 300, 0, 1.4), ph = (view.m45Gait || 0) * TAU * 2;
  P[PX.hd] += Math.sin(ph) * ZBN_M_NOD * k;
  P[PX.ln] += Math.abs(Math.sin(ph * 0.5)) * 1.4 * k;
}
// a tontura: a cabeça tremelica de lado e o tronco vai e volta sem compasso
function zbnMotionDaze(view, F, P) {
  if (F.st !== 'parried' || F.anim !== 'zbnTonto') return;
  const t = (F.af || 0) + (view.t || 0) * 0.1;
  P[PX.hd] += Math.sin(t * 1.9) * ZBN_M_DAZE + Math.sin(t * 5.3) * 1.2;
  P[PX.ln] += Math.sin(t * 0.8) * 2.2;
}
// o abraço: os dois punhos apertam juntos (fora dos ativos, só a cinemática)
function zbnMotionHug(F, P) {
  if (F.st !== 'cine' || F.anim !== 'cine.zbnAbraco') return;
  const af = F.af || 0;
  if (af < 18 || af > 44) return;
  const q = Math.max(0, Math.sin((af - 18) * 0.62));
  P[PX['hF.0']] -= q * 4; P[PX['hB.0']] -= q * 4;
  P[PX['hF.1']] += q * 2; P[PX['hB.1']] += q * 2;
}

if (typeof defineMotion === 'function') {
  defineMotion('zebunda', {
    weight: 1.3, snap: 1.15, antic: 0.65, over: 0.3, follow: 0.6, lead: 'hip', arc: 0.4, squash: 0.45, hold: 0.4,
    blend: { 'idle>walk': 7, 'walk>idle': 8, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 4, 'land>idle': 7, 'run>brake': 3, 'idle>run': 5 },
    air: { rise: 'zbnRise', apex: 'zbnApex', fall: 'zbnFall', apexV: 250 },
    loco: { sway: 2.4, bob: 3.6, brake: 'zbnBrake', lean: 1.35 },
    idle: {
      breath: { amp: 1.2, period: 3.6 },
      shift: { amp: 3.5, period: 8 },
      alert: { dist: 260, lean: -4, pose: 'zbnAlert' },
      fidgets: [{ anim: 'fid.zbnSniff', every: [260, 480] }, { anim: 'fid.zbnScrape', every: [340, 600] }, { anim: 'fid.zbnScratch', every: [420, 760] }],
    },
    react: { pop: 0.9, arms: 0.8, guard: 0.85, splat: 1.2 },
    moves: {
      L1: { antic: 0.3, snap: 1.4, arc: 0.25 },
      L2: { antic: 0.45, arc: 0.6, lead: 'hip' },
      H: { antic: 1, over: 0.45, hold: 0.7, weight: 1.8, lead: 'chest' },
      HF: { antic: 0.85, lead: 'chest', over: 0.4, follow: 0.85 },
      HU: { antic: 0.9, lead: 'hand', squash: 0.5 },
      K: { antic: 0.5, lead: 'foot', over: 0.35 },
      KD: { antic: 0.55, lead: 'foot', arc: 0.6 },
      JL: { antic: 0.3, snap: 1.3 },
      JK: { antic: 0.4, lead: 'foot' },
      JH: { antic: 0.8, squash: 0.5, weight: 1.6 },
      JLD: { antic: 0.4, lead: 'hand' },
      JHD: { antic: 0.7, squash: 0.55, weight: 1.7 },
      JKD: { antic: 0.5, lead: 'foot', arc: 0.6 },
      LF: { antic: 0.5, follow: 0.8, lead: 'chest' },
      LU: { antic: 0.4, lead: 'head' },
      LD: { antic: 0.35, lead: 'hip' },
      LB: { antic: 0.6, lead: 'hip', arc: 0.7 },
      KF: { antic: 0.6, lead: 'hip', over: 0.45 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.45 },
      KB: { antic: 0.6, lead: 'hip', arc: 0.75, over: 0.45 },
      SN: { antic: 0.9, lead: 'head', hold: 0.55 },
      SF: { antic: 0.6, lead: 'head', follow: 0.9, over: 0.5, squash: 0.5 },
      SD: { antic: 0.7, lead: 'hip', squash: 0.45 },
      SU: { antic: 0.9, lead: 'head', arc: 0.7, squash: 0.5 },
      SB: { antic: 0.8, lead: 'hip', arc: 0.8, weight: 1.7 },
      HD: { antic: 1, lead: 'chest', squash: 0.55, weight: 1.9, hold: 0.7 },
      HB: { antic: 0.6, lead: 'chest', hold: 0.6 },
      JS: { antic: 0.6, lead: 'chest', squash: 0.45 },
      JSD: { antic: 0.6, lead: 'hip', squash: 0.6, weight: 1.8 },
      X: { antic: 1, lead: 'head', squash: 0.5, weight: 1.8 },
      LC: { follow: 0.7, over: 0.4, lead: 'head' },
      LCF: { follow: 0.8, lead: 'chest' },
      LCD: { follow: 0.8, lead: 'hip', weight: 1.4 },
      LCU: { follow: 0.7, lead: 'head', hold: 0.6 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.7 },
      KC: { follow: 0.7, snap: 1.3, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.8, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.8, lead: 'foot', squash: 0.45 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.7 },
    },
    hooks: {
      post(view, F, P) {
        zbnMotionNod(view, F, P);
        zbnMotionDaze(view, F, P);
        zbnMotionHug(F, P);
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (!ex || !ex.belly) return;
        const k = ex.dizzy > 0.3 ? 1.6 : 1;
        ex.belly.v += Math.min(0.06, dmg / 2400) * k;
        for (const E of ex.ears) E.v += Math.min(0.3, dmg / 300) * k;
      },
    },
  });
}
