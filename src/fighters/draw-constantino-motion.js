// Constantino (motor 4.5): perfil de movimento. Desleixado: quem puxa é o quadril, pano, gravata e fumaça chegam por
// último; quase não avisa o golpe. Parado curvado, mão no bolso; alerta com o isqueiro; anda preguiçoso; corre com a mão na
// gola. Ganchos: apagado, a mão do cigarro vai ao bolso; andando, a cabeça balança no passo; apanhando, a brasa sacode.
'use strict';

const TRQ_M45_FREE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

// parado, andando e freando, os pés vão 14 u para trás, sob o quadril recuado (−18): senão o pé plantado escorrega
const TRQ_M45_BASE = new Set(['idle', 'walk', 'brake', 'land']), TRQ_M45_PES = 14;

function trqMotionPre(view, F, tgt) {
  const m = view.trqMo || (view.trqMo = { apag: 0, step: 0, sw: [false, false], nod: 0, base: 0 });
  if (view.m45Live) m.base += ((TRQ_M45_BASE.has(F.st) && F.y >= -1 ? 1 : 0) - m.base) * 0.25;
  if (m.base > 0.01 && F.st !== 'attack' && F.st !== 'cine') { tgt[PX['fF.0']] -= TRQ_M45_PES * m.base; tgt[PX['fB.0']] -= TRQ_M45_PES * m.base; }
  if (F.st === 'attack' || F.st === 'cine' || F.trqRound === undefined) return;
  if (view.m45Live) m.apag += ((F.trqLit === 0 && TRQ_M45_FREE.has(F.st) ? 1 : 0) - m.apag) * 0.12;
  if (m.apag < 0.01 || F.anim === 'run') return;
  // sem cigarro, a mão da frente vai para o bolso do sobretudo (o canal da mão troca na metade)
  tgt[PX['hF.0']] = lerp(tgt[PX['hF.0']], 6, m.apag);
  tgt[PX['hF.1']] = lerp(tgt[PX['hF.1']], 52, m.apag);
  if (m.apag > 0.5 && Math.round(tgt[PX.aux]) === 2) { tgt[PX.aux] = 7; tgt[PX.pl] = 0; }
}
function trqMotionPost(view, F, P) {
  const m = view.trqMo;
  if (!m || F.st === 'attack' || F.st === 'cine') return;
  const pl = view.planter, walking = F.st === 'walk' && F.y >= -1;
  if (view.m45Live) {
    if (walking && pl && pl.on && pl.feet) {
      for (let i = 0; i < 2; i++) { const sw = !!pl.feet[i].sw; if (m.sw[i] && !sw) { m.step++; m.nod = 1; } m.sw[i] = sw; }
    }
    m.nod *= 0.84;
  }
  if (m.nod > 0.02) P[PX.hd] += 3 * m.nod;
}

if (typeof defineMotion === 'function') {
  defineMotion('constantino', {
    weight: 0.9, snap: 1.1, antic: 0.45, over: 0.35, follow: 0.85, lead: 'hip', arc: 0.55, squash: 0.25, hold: 0.35,
    blend: { 'idle>walk': 10, 'walk>idle': 9, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 4, 'run>brake': 5, 'idle>run': 7, 'run>idle': 6 },
    air: { rise: 'trqRise', apex: 'trqApex', fall: 'trqFall', apexV: 240 },
    loco: { sway: 3, bob: 2, lean: 0.6, brake: 'trqBrake' },
    idle: {
      breath: { amp: 1.1, period: 4.2 },
      shift: { amp: 5, period: 8 },
      alert: { dist: 230, lean: -2, pose: 'trqAlert' },
      fidgets: [{ anim: 'fid.trqTraga', every: [300, 520] }, { anim: 'fid.trqTosse', every: [520, 900] }, { anim: 'fid.trqTampa', every: [360, 640] },
        { anim: 'fid.trqRecibo', every: [600, 900] }, { anim: 'fid.trqOmbro', every: [700, 1100] }],
    },
    react: { pop: 1.1, arms: 1.2, guard: 0.9, splat: 1.2 },
    moves: {
      // o jab sai do bolso sem aviso; o soco do isqueiro arma e passa do ponto
      L1: { antic: 0.15, snap: 1.6, lead: 'hand' },
      L2: { antic: 0.3, snap: 1.4, lead: 'hand' },
      LF: { antic: 0.3, lead: 'hand' },
      LB: { antic: 0.4, lead: 'hand', hold: 0.6 },
      H: { antic: 0.7, over: 0.5, lead: 'hand' },
      HF: { antic: 0.6, lead: 'chest', over: 0.45 },
      HU: { antic: 0.5, lead: 'hand', squash: 0.35 },
      HD: { hold: 0.9 },
      HB: { antic: 0.3, hold: 0.8 },
      // chutes: quem puxa é o pé
      K: { lead: 'foot' }, KF: { lead: 'foot' }, KD: { lead: 'foot', weight: 1 }, KU: { lead: 'foot', squash: 0.35 }, KB: { lead: 'foot', over: 0.45 },
      K2: { lead: 'foot' }, KF2: { lead: 'foot' }, KD2: { lead: 'foot' }, KU2: { lead: 'foot' }, KB2: { lead: 'foot' },
      // as palavras: pouco aviso e a pose do feitiço segurada
      SN: { antic: 0.3, hold: 0.7 }, SF: { antic: 0.3, hold: 0.7 }, SU: { antic: 0.3, hold: 0.7 }, SB: { antic: 0.3, hold: 0.7 }, SD: { antic: 0.3, hold: 0.7 },
      JS: { antic: 0.3, hold: 0.6 }, JSD: { antic: 0.3, hold: 0.7, lead: 'hip' },
      X: { antic: 0.4, lead: 'hand', hold: 0.9 },
      // combos fluidos: briga de bar, e as pausas de vigarista seguradas
      LC: { follow: 0.5, lead: 'hand', hold: 0.6 }, LCF: { follow: 0.5, lead: 'chest' }, LCD: { follow: 0.5, weight: 1 }, LCU: { follow: 0.4, squash: 0.35 },
      LCB: { follow: 0.7, lead: 'hip', hold: 0.7 }, KC: { follow: 0.4, lead: 'foot' }, KCF: { follow: 0.5, lead: 'hand', hold: 0.8 }, KCD: { follow: 0.4, lead: 'foot' },
      KCU: { follow: 0.5, lead: 'hand', hold: 0.7 }, KCB: { follow: 0.5, lead: 'foot', hold: 0.6 },
    },
    hooks: {
      pre(view, F, tgt) { trqMotionPre(view, F, tgt); },
      post(view, F, P) { trqMotionPost(view, F, P); },
      // apanhou: a brasa sacode (cinza solta no fx); as mechas e a gravata chicoteiam no aparelho
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.ember) { ex.ember.kick(0, 4 + dmg / 20); ex.jolt = Math.min(1.4, (ex.jolt || 0) + 0.2 + dmg / 120); }
      },
    },
  });
}
