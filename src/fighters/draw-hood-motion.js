// Chapeuzinho Verde: perfil de movimento do motor 4.5.
// A MAGIA PUXA: a palma vai primeiro (lead 'hand'), o corpo vem atrás e os cachos e a capa por último (follow 0,85). De
// perto ela é leve e um pouco desajeitada (weight 0,75, não é lutadora marcial); quando conjura (Custódia, Florescer,
// supremo) fica firme e solene (antic 0,8, hold 0,7).
// Ganchos: bloqueando com um eco vivo, ela olha de relance para trás (para o eco que está protegendo); com os cinco
// fragmentos, ergue o queixo e a palma acende; na Herdeira do Eclipse, as palmas se abrem um pouco mais e o corpo fica
// ereto. Apanhando, encolhe e o capuz cai para trás (o aparelho lê o golpe); os frascos tilintam.
'use strict';

const CHV_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function chvMotionPre(view, F, tgt) {
  if (!view.chvM) view.chvM = { glance: 0, bloom: 0, heir: 0 };
  const m = view.chvM;
  if (!F || F.st === 'attack' || F.st === 'cine') return;
  if (view.m45Live) {
    const M = typeof G !== 'undefined' && G && G.M ? G.M : null;
    const echo = !!(M && M.projectiles && M.projectiles.some(P => !P.dead && P.owner === F.slot && P.type === 'chvEcho'));
    m.glance += (((F.st === 'block' && echo) ? 1 : 0) - m.glance) * 0.2;
    m.bloom += ((((F.chvFrag || 0) >= 5) ? 1 : 0) - m.bloom) * 0.08;
    m.heir += ((((F.chvHeir || 0) > 0) ? 1 : 0) - m.heir) * 0.08;
  }
  if (!CHV_M45_IDLE.has(F.st)) return;
  // o relance para o eco: a cabeça vira para trás e o ombro acompanha um pouco
  if (m.glance > 0.01) { tgt[PX.hd] += 22 * m.glance; tgt[PX.ln] -= 4 * m.glance; }
  // cinco fragmentos: o queixo sobe e a palma da frente acende
  if (m.bloom > 0.01) { tgt[PX.hd] -= 6 * m.bloom; tgt[PX.glow] = Math.max(tgt[PX.glow], 0.5 * m.bloom); }
  // Herdeira: ereta, as duas palmas abertas para os lados, a magia acesa
  if (m.heir > 0.01) {
    tgt[PX.ln] -= 6 * m.heir; tgt[PX['hip.1']] -= 3 * m.heir;
    tgt[PX['hF.0']] += 6 * m.heir; tgt[PX['hF.1']] -= 10 * m.heir; tgt[PX['hB.0']] -= 8 * m.heir; tgt[PX['hB.1']] -= 10 * m.heir;
    tgt[PX.glow] = Math.max(tgt[PX.glow], 0.8 * m.heir);
  }
}

if (typeof defineMotion === 'function') {
  const kick = { lead: 'foot', squash: 0.45 };
  const solemn = { antic: 0.8, hold: 0.7, weight: 1 };
  defineMotion('hood', {
    weight: 0.75, snap: 1.1, antic: 0.5, over: 0.35, follow: 0.85, lead: 'hand', arc: 0.75, squash: 0.35, hold: 0.5,
    blend: { 'idle>walk': 6, 'walk>idle': 7, 'run>idle': 6, 'attack>idle': 9, '*>hitstun': 2, 'air>land': 4, 'land>idle': 6, 'idle>run': 4 },
    air: { rise: 'chvRise', apex: 'chvApex', fall: 'chvFall', apexV: 240 },
    loco: { sway: 4, bob: 3, brake: 'chvBrake', lean: 1.1 },
    idle: {
      breath: { amp: 1.2, period: 3.4 },
      shift: { amp: 4, period: 6.5 },
      alert: { dist: 250, lean: -2, pose: 'chvAlert' },
      fidgets: [
        { anim: 'fid.chvMedal', every: [280, 480] }, { anim: 'fid.chvCurl', every: [320, 560] },
        { anim: 'fid.chvAmora', every: [420, 720] }, { anim: 'fid.chvBraid', every: [360, 620] },
      ],
    },
    react: { pop: 1.2, arms: 1.15, guard: 0.9, splat: 1.1 },
    moves: {
      L1: { snap: 1.5, antic: 0.2 },
      L2: { snap: 1.3, antic: 0.3, arc: 1 },
      H: { antic: 0.8, hold: 0.6 },
      HF: { antic: 0.6, follow: 1, over: 0.5 },
      HU: { antic: 0.7, arc: 1 },
      HD: solemn,
      HB: { follow: 1, arc: 1 },
      K: kick, KD: kick, KF: kick, KU: kick, KB: kick, K2: kick, KF2: kick, KD2: kick, KU2: kick, KB2: kick,
      LF: { arc: 1 }, LU: { arc: 1 }, LD: { weight: 0.6 }, LB: { lead: 'hip', arc: 1 },
      SN: { over: 0.5 },
      SF: { antic: 0.3, follow: 1 },
      SD: { antic: 0.7, hold: 0.6 },
      SU: { antic: 0.7, lead: 'chest' },
      SB: solemn,
      JS: { arc: 1 },
      JSD: { lead: 'foot', squash: 0.5 },
      JK: kick, JKD: kick,
      X: solemn,
      // combos fluidos: quem puxa é a magia; os de bota, o pé; a capa sempre por último
      LC: { follow: 0.95, arc: 1 },
      LCF: { follow: 0.9, over: 0.45 },
      LCD: { follow: 0.9, weight: 0.65 },
      LCU: { follow: 1, lead: 'chest' },
      LCB: { follow: 1, arc: 1 },
      KC: { lead: 'foot', squash: 0.45, follow: 1, arc: 1 },
      KCF: { lead: 'foot', over: 0.5 },
      KCD: { lead: 'foot', hold: 0.6 },
      KCU: { lead: 'foot', squash: 0.5 },
      KCB: { lead: 'hip', follow: 1, arc: 1 },
    },
    hooks: {
      pre(view, F, tgt) { chvMotionPre(view, F, tgt); },
      // apanhou: o aparelho encolhe o capuz e esconde a Amora; aqui os frascos tilintam (a corda deles dá o tranco)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.vials && ex.S) for (const v of ex.vials) if (v.ready) v.kick(ex.S.hip[0], ex.S.hip[1], (e.dir || 1) * (200 + dmg * 4), -160, 60);
      },
    },
  });
}
