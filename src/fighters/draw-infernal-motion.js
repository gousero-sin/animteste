// Carcereiro do Inferno — perfil de movimento do motor 4.5.
// Passo de ronda: quem anda é o quadril (lead 'hip'); o tronco fica quieto e O FERRO É QUE ATRASA (follow 1: as mãos, a
// gaiola e tudo que pende chegam depois). Pesado (weight 1,4): segura a pose, antecipa bastante (antic 0,7), passa pouco
// do ponto (over 0,15) e amassa pouco (squash 0,2: é ferro). Anda ereto do quadril para cima, sem quique.
// Ganchos: com alguém preso e fora de golpe, a guarda se mistura com crcHold (a mão de trás fechada na corrente do
// cinturão, peso 0,7) e a tensão acima de 50 inclina o tronco para trás até 6°. A gaiola da cabeça atrasa nas viradas
// (a mola está no aparelho; o gancho `skel` entrega a virada da vista).
'use strict';

const CRC_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function crcBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn && i !== PX.cl && i !== PX.bl && i !== PX.ca && i !== PX.ba) tgt[i] = lerp(tgt[i], P[i], w);
}
function crcMotionPre(view, F, tgt) {
  if (!view.crcM) view.crcM = { hold: 0, lean: 0, pose: null };
  const m = view.crcM;
  if (F.st === 'attack' || F.st === 'cine') return;
  const O = crcFoeOf(view, F), bound = !!(O && F.crcAct && O.boundT > 0 && O.boundBy === F.slot);
  if (view.m45Live) {
    m.hold += ((bound ? 1 : 0) - m.hold) * 0.14;
    m.lean += ((bound ? clamp(((F.crcTens || 0) - 50) / 50, 0, 1) : 0) - m.lean) * 0.2;
  }
  if (!CRC_M45_IDLE.has(F.st) || m.hold < 0.01) return;
  if (!m.pose) m.pose = poseOverlay(view.C.seed, view.C.lib.crcHold);
  crcBlendPose(tgt, m.pose, m.hold * 0.7);
  // a corrente esticada pelo preso: o tronco vai para trás, o quadril senta
  tgt[PX.ln] -= 6 * m.lean; tgt[PX['hip.0']] -= 4 * m.lean; tgt[PX['hip.1']] += 2 * m.lean;
}

if (typeof defineMotion === 'function') {
  defineMotion('infernal', {
    weight: 1.4, snap: 0.75, antic: 0.7, over: 0.15, follow: 1, lead: 'hip', arc: 0.5, squash: 0.2, hold: 0.55,
    blend: { 'idle>walk': 9, 'walk>idle': 11, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 5 },
    air: { rise: 'crcRise', apex: 'crcApex', fall: 'crcFall', apexV: 190 },
    loco: { sway: 3, bob: 1, lean: 0.3, brake: 'crcBrake' },
    idle: {
      breath: { amp: 1.2, period: 5.4 },
      shift: { amp: 2, period: 11 },
      alert: { dist: 230, lean: -2, pose: 'crcLampUp' },
      fidgets: [{ anim: 'fid.crcKeys', every: [300, 520] }, { anim: 'fid.crcTally', every: [380, 640] }, { anim: 'fid.crcChain', every: [420, 700] }],
    },
    react: { pop: 0.8, arms: 0.7, guard: 1.1, splat: 1.1 },
    moves: {
      L1: { antic: 0.3, snap: 1.3, lead: 'hand' },
      L2: { antic: 0.4, lead: 'hand', over: 0.25 },
      H: { antic: 1, hold: 0.7 },
      HF: { follow: 1, over: 0.35, lead: 'hand' },
      HU: { antic: 0.9, lead: 'hand', hold: 0.6 },
      HD: { hold: 0.8, antic: 0.9, lead: 'foot' },
      HB: { antic: 0.8, lead: 'hand', hold: 0.7 },
      K: { antic: 0.5, lead: 'foot' },
      KD: { antic: 0.6, lead: 'hand' },
      KF: { antic: 0.8, lead: 'foot', over: 0.3 },
      KU: { antic: 0.7, lead: 'foot' },
      KB: { antic: 0.7, lead: 'foot', arc: 0.8 },
      LF: { antic: 0.5, lead: 'hand' },
      LU: { antic: 0.5, lead: 'hand', arc: 0.8 },
      LD: { antic: 0.4, lead: 'hand' },
      LB: { antic: 0.6, lead: 'hand', over: 0.3 },
      SN: { antic: 0.9, lead: 'hand', hold: 0.6 },
      SNR: { antic: 0.6, lead: 'hand', hold: 0.7 },
      SF: { antic: 1, lead: 'hip', over: 0.3 },
      SFR: { lead: 'head', follow: 1, antic: 0.8 },
      SD: { antic: 0.8, lead: 'hand', arc: 0.9 },
      SDR: { antic: 0.9, lead: 'foot', hold: 0.7 },
      SU: { antic: 0.7, lead: 'hand', arc: 0.9 },
      SUR: { antic: 0.8, lead: 'hand', hold: 0.8 },
      SB: { antic: 0.6, lead: 'hand', arc: 1 },
      SBR: { antic: 0.9, lead: 'hip', hold: 0.6 },
      JS: { antic: 0.6, lead: 'hand' },
      JSD: { antic: 0.5, lead: 'hand', arc: 1 },
      X: { antic: 1, lead: 'hand', hold: 0.7, follow: 1 },
      LC: { lead: 'hand', follow: 0.9 },
      LCF: { lead: 'hip', follow: 1, hold: 0.6 },
      LCD: { lead: 'hand', follow: 1 },
      LCU: { lead: 'hand', follow: 1, hold: 0.6 },
      LCB: { lead: 'hip', follow: 1, arc: 0.8 },
      KC: { lead: 'foot', snap: 1.1 },
      KCF: { lead: 'hip', follow: 1, weight: 1.6, hold: 0.7 },
      KCD: { lead: 'foot', follow: 0.9 },
      KCU: { lead: 'hand', follow: 1, hold: 0.6 },
      KCB: { lead: 'hand', follow: 0.9, snap: 1.2 },
    },
    hooks: {
      pre(view, F, tgt) { crcMotionPre(view, F, tgt); },
      // a virada da cabeça (a vista vira a cabeça antes do corpo): a gaiola de ferro recebe esse giro com atraso
      skel(view, F, S, live) {
        const ex = view.extra;
        if (!live || !ex || !ex.cage || !view.m45Turn) return;
        const k = view.m45Turn.x[0];
        if (Number.isFinite(k) && Math.abs(k) > 0.5) ex.cage.v -= clamp(k * 0.02, -0.6, 0.6);
      },
      // apanhou: o corpo dobra pouco; o ferro chacoalha (aparelho)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
      },
    },
  });
}
