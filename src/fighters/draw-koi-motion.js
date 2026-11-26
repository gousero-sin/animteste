// The Ocean Dawn — Koi, a Carpa que Sobe a Cachoeira: perfil de movimento do motor 4.5.
// Tudo em arcos de nado (arc 0,9): nenhuma mão anda em linha reta. Quem puxa é o quadril (lead 'hips' na ficha, 'hip' no
// motor), como o peixe que dobra o corpo a partir do meio; o resto vem atrás (follow 0,7). O golpe estala (snap 1,2) e
// tem antecipação média (antic 0,5).
// Ganchos: cada forma tem a sua postura sobre a guarda — Carpa (koiReady), Dourada (koiGold, o peito aberto) e Dragão
// (koiDragon, os braços como garras) — e a troca de forma é um gesto de 12 quadros (o peito sobe e as mãos abrem na
// subida; o corpo afunda na descida) que nunca entra num golpe. Andando para trás ele encolhe (koiShrink): quem vê sabe
// que ele está perdendo.
'use strict';

const KOI_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);
const KOI_FORM_POSE = [null, 'koiGold', 'koiDragon'];

// mistura um alvo de pose sobre o alvo atual (só os canais de posição; os de segurar ficam)
function koiBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
}
function koiMotionPre(view, F, tgt) {
  if (!view.koiM) view.koiM = { w: [0, 0, 0], back: 0, gest: 0, dir: 0, form: F.koiForm || 0 };
  const m = view.koiM, C = view.C, form = F.koiForm || 0;
  // nada disto entra num golpe (os ativos são a pose exata das hitboxes) nem na cinemática
  if (F.st === 'attack' || F.st === 'cine') return;
  if (view.m45Live) {
    for (let k = 1; k < 3; k++) m.w[k] += ((form === k ? 1 : 0) - m.w[k]) * 0.1;
    const back = F.st === 'walk' && F.wdir < 0 ? 1 : 0;
    m.back += (back - m.back) * 0.18;
    if (form !== m.form) { m.dir = form > m.form ? 1 : -1; m.gest = 12; m.form = form; }
    if (m.gest > 0) m.gest--;
  }
  const idle = KOI_M45_IDLE.has(F.st);
  if (idle) {
    for (let k = 1; k < 3; k++) {
      const name = KOI_FORM_POSE[k], A = name && C.lib[name] ? (view.koiPoseCache || (view.koiPoseCache = {}))[name] || (view.koiPoseCache[name] = poseOverlay(C.seed, C.lib[name])) : null;
      koiBlendPose(tgt, A, m.w[k] * 0.75);
    }
    if (m.back > 0.01) {
      const cache = view.koiPoseCache || (view.koiPoseCache = {});
      const A = cache.koiShrink || (cache.koiShrink = poseOverlay(C.seed, C.lib.koiShrink));
      koiBlendPose(tgt, A, m.back * 0.85);
    }
  }
  // o gesto de troca de forma: 12 quadros, por cima de qualquer coisa que não seja golpe
  if (m.gest > 0) {
    const u = 1 - m.gest / 12, env = Math.sin(Math.PI * u);
    if (m.dir > 0) {
      tgt[PX.ln] -= 10 * env; tgt[PX.hd] -= 12 * env; tgt[PX['hip.1']] -= 6 * env;
      tgt[PX['hF.0']] += 10 * env; tgt[PX['hF.1']] -= 16 * env; tgt[PX['hB.0']] -= 12 * env; tgt[PX['hB.1']] -= 14 * env;
      tgt[PX.aux] = Math.max(tgt[PX.aux], env); tgt[PX.glow] = Math.max(tgt[PX.glow], env);
    } else {
      tgt[PX.ln] += 12 * env; tgt[PX.hd] += 14 * env; tgt[PX['hip.1']] += 8 * env;
      tgt[PX['hF.1']] += 10 * env; tgt[PX['hB.1']] += 10 * env;
    }
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('koi', {
    weight: 0.9, lead: 'hip', follow: 0.7, antic: 0.5, snap: 1.2, arc: 0.9, squash: 0.5, over: 0.35, hold: 0.35,
    blend: { 'idle>walk': 5, 'walk>idle': 7, 'run>idle': 6, 'attack>idle': 9, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 6, 'idle>run': 4 },
    air: { rise: 'koiRise', apex: 'koiApex', fall: 'koiFall', apexV: 260 },
    loco: { sway: 5, bob: 3.5, brake: 'koiBrake', lean: 1.3 },
    idle: {
      breath: { amp: 1.1, period: 2.8 },
      shift: { amp: 5, period: 5.5 },
      alert: { dist: 240, lean: -4, pose: 'koiAlert' },
      fidgets: [{ anim: 'fid.koiFlick', every: [260, 460] }, { anim: 'fid.koiCarp', every: [340, 620] }],
    },
    react: { pop: 1.15, arms: 1.1, guard: 1, splat: 1.1 },
    moves: {
      // a nadadeira estala: quase sem preparo, a mão chega antes do corpo
      L1: { antic: 0.25, snap: 1.6, lead: 'hand', arc: 1 },
      L2: { antic: 0.35, lead: 'hand', arc: 1, over: 0.45 },
      // o ombro e a cabeçada: o corpo inteiro vem de trás, o quadril puxa
      H: { antic: 0.9, snap: 1.4, lead: 'hip', over: 0.55, squash: 0.7 },
      HF: { antic: 0.8, lead: 'head', over: 0.55, follow: 0.9, squash: 0.7 },
      HU: { antic: 0.9, lead: 'foot', arc: 1, squash: 0.8 },
      HD: { antic: 1, weight: 1.1, lead: 'head', squash: 0.9 },
      HB: { antic: 0.8, lead: 'hip', arc: 1, over: 0.6 },
      K: { antic: 0.45, lead: 'foot', over: 0.5 },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      KF: { antic: 0.7, lead: 'hip', arc: 1, over: 0.6 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.8 },
      KB: { antic: 0.6, lead: 'hip', arc: 1, over: 0.6 },
      LF: { antic: 0.4, lead: 'hand', arc: 1, follow: 0.9 },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.4, lead: 'hand', weight: 0.7 },
      LB: { antic: 0.5, lead: 'hip', arc: 1, over: 0.6 },
      // especiais: o esguicho sai da mão; a investida e a subida puxam pela cabeça; a rabanada pelo quadril
      SN: { antic: 0.7, lead: 'hand', hold: 0.5, arc: 1 },
      SF: { antic: 0.6, lead: 'head', follow: 1, over: 0.6, squash: 0.7 },
      SD: { antic: 0.7, lead: 'hip', arc: 1 },
      SU: { antic: 1, lead: 'head', squash: 0.9, hold: 0.6 },
      SB: { antic: 0.8, weight: 1.3, lead: 'hip', squash: 0.6, hold: 0.8 },
      JS: { antic: 0.5, lead: 'hip', arc: 1, squash: 0.7 },
      JSD: { antic: 0.6, lead: 'head', squash: 0.9 },
      X: { antic: 0.9, lead: 'head', squash: 0.8, follow: 1 },
      // combos fluidos: o corpo inteiro é uma onda; quem bate é quem puxa
      LC: { follow: 0.9, lead: 'hand', arc: 1, over: 0.5 },
      LCF: { follow: 0.9, lead: 'hand', arc: 1 },
      LCD: { follow: 1, lead: 'head', weight: 0.7 },
      LCU: { follow: 1, lead: 'head', squash: 0.7 },
      LCB: { follow: 1, lead: 'hip', arc: 1 },
      KC: { follow: 0.9, snap: 1.6, lead: 'hip', arc: 1 },
      KCF: { follow: 0.9, lead: 'foot', over: 0.6 },
      KCD: { follow: 1, lead: 'foot', hold: 0.5 },
      KCU: { follow: 1, lead: 'foot', squash: 0.8 },
      KCB: { follow: 1, lead: 'hip', arc: 1 },
    },
    hooks: {
      pre(view, F, tgt) { koiMotionPre(view, F, tgt); },
      // apanhou: a cabeça vai primeiro; o rabo de cabelo e as mangas chicoteiam e as carpas espalham (aparelho)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
      },
    },
  });
}
