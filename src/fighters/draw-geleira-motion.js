// Geleira, o Monge Feiticeiro do Gelo: perfil de movimento do motor 4.5. O mesmo velho (leve para a idade, weight 0,8,
// quase sem amassar, squash 0,2), mas feiticeiro: junta o feitiço antes de soltar (antic 0,4 nos especiais), o
// espelho puxa e o corpo vem atrás (lead 'hand', follow 0,85) e SEGURA a pose do feitiço (hold 0,6).
// Ganchos: parado e sozinho, as duas mãos no cabo junto à barriga, a contemplar o reflexo (pre); a corcunda nunca se
// endireita (pre); andando, o espelho balança baixo e o mudra fica atrás (pre); o gorro pula e volta numa mola e os
// cristais da aura se espalham ao apanhar (react e o aparelho).
'use strict';

const GLR_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);
const GLR_HUNCH_MIN = 14, GLR_LEAN_DIST = 300, GLR_LEAN_WAIT = 75;

function glrBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
}
function glrPoseCache(view, name) {
  const C = view.C, cache = view.glrPoseCache || (view.glrPoseCache = {});
  if (!C.lib[name]) return null;
  return cache[name] || (cache[name] = poseOverlay(C.seed, C.lib[name]));
}
// distância ao rival (na luta, G.M; no boneco da seleção não há rival: longe)
function glrFoeDist(F) {
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || F.slot === undefined) return Infinity;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? Math.abs(O.x - F.x) : Infinity;
}
function glrMotionPre(view, F, tgt) {
  if (!view.glrM) view.glrM = { walk: 0, still: 0, lean: 0 };
  const m = view.glrM;
  // parado e sem ninguém perto, ele baixa o espelho e contempla o reflexo; qualquer coisa o tira dali
  if (view.m45Live) {
    const foe = glrFoeDist(F), calm = F.st === 'idle' && F.anim === 'idle' && foe > GLR_LEAN_DIST;
    m.still = calm ? m.still + 1 : 0;
    m.lean += ((m.still > GLR_LEAN_WAIT ? 1 : 0) - m.lean) * (calm ? 0.06 : 0.35);
  }
  // nada disto entra num golpe (os ativos são a pose exata das hitboxes) nem na cinemática
  if (F.st === 'attack' || F.st === 'cine') return;
  if (view.m45Live) m.walk += ((F.st === 'walk' ? 1 : 0) - m.walk) * 0.15;
  if (!GLR_M45_IDLE.has(F.st) && F.st !== 'run') return;
  if (m.lean > 0.01 && F.st === 'idle') glrBlendPose(tgt, glrPoseCache(view, 'glrReady'), m.lean * 0.95);
  if (m.walk > 0.01 && F.st === 'walk') glrBlendPose(tgt, glrPoseCache(view, 'glrWalk'), m.walk * 0.55);
  // a corcunda é firme: o tronco nunca passa da vertical para trás
  if (tgt[PX.ln] < GLR_HUNCH_MIN && F.st !== 'brake') tgt[PX.ln] = lerp(tgt[PX.ln], GLR_HUNCH_MIN, 0.6);
}

if (typeof defineMotion === 'function') {
  defineMotion('geleira', {
    weight: 0.8, snap: 1.4, antic: 0.35, over: 0.2, follow: 0.85, lead: 'hand', arc: 0.7, squash: 0.2, hold: 0.6,
    blend: { 'idle>walk': 6, 'walk>idle': 8, 'run>idle': 5, 'attack>idle': 11, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 7, 'idle>run': 4 },
    air: { rise: 'glrRise', apex: 'glrApex', fall: 'glrFall', apexV: 220 },
    loco: { sway: 3, bob: 2, brake: 'glrBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1, period: 3.8 },
      shift: { amp: 3, period: 8.5 },
      alert: { dist: 240, lean: -3, pose: 'glrAlert' },
      fidgets: [
        { anim: 'fid.glrBafo', every: [340, 540] }, { anim: 'fid.glrReflexo', every: [400, 600] },
        { anim: 'fid.glrGiro', every: [360, 560] }, { anim: 'fid.glrTosse', every: [440, 620] },
      ],
    },
    react: { pop: 1, arms: 0.8, guard: 1.1, splat: 1 },
    moves: {
      // o toque e a lasca estalam sem aviso; a lâmina passa e volta; os feitiços juntam antes de soltar
      L1: { snap: 1.9, antic: 0.15, lead: 'hand' },
      L2: { snap: 1.7, antic: 0.2, lead: 'hand', arc: 0.9 },
      H: { antic: 0.5, over: 0.3, lead: 'hand', arc: 1, hold: 0.7 },
      HF: { antic: 0.45, lead: 'hand', follow: 1, hold: 0.7 },
      HU: { antic: 0.35, lead: 'hand', arc: 1, hold: 0.6 },
      HD: { antic: 0.5, lead: 'hand', hold: 0.8 },
      HB: { antic: 0.3, lead: 'hip', arc: 1, over: 0.25 },
      K: { antic: 0.2, lead: 'foot', snap: 1.8 },
      KD: { antic: 0.25, lead: 'foot', arc: 0.8 },
      KB: { antic: 0.3, lead: 'foot', hold: 0.7 },
      SN: { antic: 0.5, lead: 'hand', hold: 0.8 },
      SF: { antic: 0.5, lead: 'hand', follow: 1, hold: 0.7 },
      SD: { antic: 0.5, lead: 'hand', hold: 0.8 },
      SU: { antic: 0.2, lead: 'hand', arc: 1, hold: 0.6 },
      SB: { antic: 0.4, lead: 'hand', hold: 0.7 },
      JS: { lead: 'hand', arc: 1 },
      JSD: { lead: 'hip', squash: 0.35 },
      X: { antic: 0.4, lead: 'hand', hold: 0.9 },
      LC: { follow: 1, lead: 'hand', arc: 1, over: 0.25 },
      LCF: { follow: 1, lead: 'hand', hold: 0.5 },
      LCD: { follow: 0.9, lead: 'hand', hold: 0.8 },
      LCU: { follow: 0.9, lead: 'hand', hold: 0.7 },
      LCB: { follow: 1, lead: 'hand', arc: 1 },
      KC: { follow: 1, lead: 'foot', snap: 1.8 },
      KCF: { follow: 0.9, lead: 'hip', hold: 0.5 },
      KCD: { follow: 1, lead: 'foot', hold: 0.8 },
      KCU: { follow: 1, lead: 'foot', hold: 0.9 },
      KCB: { follow: 1, lead: 'foot', arc: 1, over: 0.3 },
    },
    hooks: {
      pre(view, F, tgt) { glrMotionPre(view, F, tgt); },
      // apanhou: o gorro pula e volta numa mola; cordões, pingentes e talismãs chicoteiam (o aparelho faz o resto)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.gorro) { ex.gorro.vy -= 40 + dmg * 2; ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 120); }
      },
    },
  });
}
