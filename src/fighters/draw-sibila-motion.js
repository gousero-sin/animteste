// Sibila, o Oráculo dos Hábitos: perfil de movimento (motor 4.5, herdado pelo 5.0). Ela já sabe: quase não prepara (antic
// baixo), sai de uma vez (snap alto) e para exata, com uma pausa no fim do golpe em vez de balanço (over baixo, hold
// alto). A coluna não curva; quem se mexe são as mãos, o casaco e as cartas. O peso só aparece nos carimbos.
// Ganchos:
//  - post: a cabeça acompanha o rival que pula (as lentes apontam para ele), a mão da carta sobe um palmo enquanto há selo
//    em cima dele, e na janela de Contradição os ombros caem e a mão treme de leve.
//  - react: as cartas espalham (a física faz) e o tambor das lentes desalinha.
'use strict';

const SBL_M_CALM = new Set(['idle', 'walk', 'block']);

if (typeof defineMotion === 'function') {
  defineMotion('sibila', {
    weight: 0.95, snap: 1.25, antic: 0.55, over: 0.22, follow: 0.6, lead: 'hand', arc: 0.6, squash: 0.2, hold: 0.75,
    blend: {
      'idle>walk': 8, 'walk>idle': 9, 'attack>idle': 11, '*>hitstun': 2, 'hitstun>idle': 13, 'hitstun>walk': 11, 'dash>idle': 12,
      'tech>idle': 13, 'block>idle': 9, 'air>land': 4, 'land>idle': 10, 'run>brake': 4, 'idle>run': 6,
    },
    air: { rise: 'sblRise', apex: 'sblApex', fall: 'sblFall', apexV: 290 },
    loco: { sway: 1.6, bob: 1.8, brake: 'sblBrake', lean: 0.45 },
    idle: {
      breath: { amp: 0.8, period: 4.2 },
      shift: { amp: 1.6, period: 9 },
      alert: { dist: 250, lean: -2.5, pose: 'sblAlert' },
      fidgets: [{ anim: 'fid.sblLens', every: [280, 520] }, { anim: 'fid.sblFlip', every: [340, 620] }, { anim: 'fid.sblNote', every: [400, 700] }],
    },
    react: { pop: 1, arms: 0.9, guard: 0.8, splat: 1 },
    moves: {
      L1: { antic: 0.25, snap: 1.5, lead: 'hand', arc: 0.25 },
      L2: { antic: 0.3, lead: 'hand', arc: 0.6 },
      LF: { antic: 0.4, lead: 'hand', follow: 0.7 },
      LU: { antic: 0.35, lead: 'hand', arc: 1 },
      LD: { antic: 0.4, lead: 'hip', squash: 0.26 },
      LB: { antic: 0.4, lead: 'hand', arc: 0.9 },
      H: { antic: 1, lead: 'hand', over: 0.35, hold: 0.9, weight: 1.45, arc: 1.05 },
      HF: { antic: 0.8, lead: 'hand', hold: 0.9, arc: 0.2 },
      HU: { antic: 0.75, lead: 'hand', arc: 1.1, squash: 0.28 },
      HD: { antic: 0.8, lead: 'hand', arc: 0.9, hold: 0.7 },
      HB: { antic: 0.8, lead: 'chest', hold: 0.8, over: 0.4 },
      K: { antic: 0.4, lead: 'foot', arc: 0.7 },
      KD: { antic: 0.45, lead: 'foot', arc: 0.9, squash: 0.28 },
      KF: { antic: 0.6, lead: 'foot', over: 0.35 },
      KU: { antic: 0.65, lead: 'foot', arc: 1.1, squash: 0.3 },
      KB: { antic: 0.6, lead: 'hip', arc: 0.95, over: 0.35 },
      JL: { antic: 0.25, lead: 'hand', arc: 0.6 },
      JK: { antic: 0.3, lead: 'foot', arc: 0.8 },
      JH: { antic: 0.55, lead: 'hand', arc: 1.1, over: 0.4 },
      JLD: { antic: 0.3, lead: 'hand' },
      JHD: { antic: 0.6, lead: 'hand', squash: 0.34, weight: 1.4 },
      JKD: { antic: 0.35, lead: 'foot', squash: 0.28 },
      SN: { antic: 0.8, lead: 'hand', hold: 0.9, arc: 0.4 },
      SF: { antic: 0.6, lead: 'hip', follow: 0.9, over: 0.35 },
      SU: { antic: 0.7, lead: 'hand', arc: 0.9, hold: 0.9 },
      SD: { antic: 0.5, lead: 'hand', hold: 1, arc: 0.4 },
      SB: { antic: 0.7, lead: 'hand', follow: 0.8, arc: 1 },
      JS: { antic: 0.55, lead: 'hand', arc: 1 },
      JSD: { antic: 0.6, lead: 'foot', squash: 0.38 },
      X: { antic: 0.9, lead: 'hand', hold: 1 },
      LC: { follow: 0.7, lead: 'hand', hold: 0.8 },
      LF2: { follow: 0.75, lead: 'hand', arc: 0.6 },
      LCF: { follow: 0.8, lead: 'hand', arc: 0.3 },
      LD2: { follow: 0.7, lead: 'hand', squash: 0.28 },
      LCD: { follow: 0.75, lead: 'hip', weight: 1.2 },
      LU2: { follow: 0.75, lead: 'hand', arc: 1.1 },
      LCU: { follow: 0.8, lead: 'hand', arc: 1.15 },
      LB2: { follow: 0.8, lead: 'chest', arc: 0.8 },
      LCB: { follow: 0.95, lead: 'chest', arc: 1 },
      K2: { follow: 0.7, lead: 'foot', snap: 1.35 },
      KC: { follow: 0.75, lead: 'foot', snap: 1.3 },
      KF2: { follow: 0.75, lead: 'foot', over: 0.35 },
      KCF: { follow: 0.85, lead: 'foot', over: 0.45, arc: 0.6 },
      KD2: { follow: 0.75, lead: 'foot', arc: 0.9 },
      KCD: { follow: 0.8, lead: 'foot', arc: 1.15 },
      KU2: { follow: 0.8, lead: 'foot', squash: 0.3 },
      KCU: { follow: 0.8, lead: 'foot', arc: 1.1 },
      KB2: { follow: 0.8, lead: 'hip', arc: 0.9 },
      KCB: { follow: 0.9, lead: 'hip', arc: 1 },
    },
    hooks: {
      post(view, F, P) {
        const ex = view.extra, t = view.t || 0;
        if (!SBL_M_CALM.has(F.st)) return;
        // a cabeça sobe com o rival que pula
        if (ex && ex.S && Number.isFinite(ex.look[1])) P[PX.hd] += clamp(ex.look[1], -0.6, 0.6) * 16;
        // com o selo em cima dele, a carta da mão sobe: ela está esperando
        if (F.sblSealT > 0) { P[PX['hF.1']] -= 7; P[PX.cl] = Math.max(P[PX.cl], 0.4); }
        // a Contradição: ombros caídos e a mão que treme
        if (F.sblTornT > 0) {
          const k = Math.min(1, F.sblTornT / 20);
          P[PX.ln] += 5 * k; P[PX['hF.1']] += 10 * k; P[PX['hF.0']] += Math.sin(t * 1.9) * 1.2 * k; P[PX['hB.1']] += 5 * k;
        }
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && Number.isFinite(ex.lensV)) ex.lensV += (e.dir || 1) * Math.min(0.5, dmg / 120);
      },
    },
  });
}
