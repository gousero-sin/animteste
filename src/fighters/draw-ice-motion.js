// Monge do Gelo (versão final): perfil de movimento do motor 4.5. O velho não avisa: quase sem antecipação (antic
// 0,25), estala de repente (snap 1,6) e SEGURA a pose depois do golpe (hold 0,6); a pá puxa e o corpo vem atrás (lead
// 'hand', follow 0,9). Leve para a idade (weight 0,8) e quase sem amassar (squash 0,2): é osso e nó.
// Ganchos: parado e sozinho, finca a pá e se apoia no T (pre); a corcunda nunca se endireita (pre); andando, os passos curtos arrastam e a lâmina raspa atrás (pre);
// raspando à frente do Bloco ele vai na pose mglScrape (pre); o gorro pula e volta numa mola (react e o aparelho).
'use strict';

const MGL_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);
const MGL_HUNCH_MIN = 14;

function mglBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
}
function mglPoseCache(view, name) {
  const C = view.C, cache = view.mglPoseCache || (view.mglPoseCache = {});
  if (!C.lib[name]) return null;
  return cache[name] || (cache[name] = poseOverlay(C.seed, C.lib[name]));
}
const MGL_LEAN_DIST = 300, MGL_LEAN_WAIT = 75;
// distância ao rival (na luta, G.M; no boneco da seleção não há rival: longe)
function mglFoeDist(F) {
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || F.slot === undefined) return Infinity;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? Math.abs(O.x - F.x) : Infinity;
}
function mglMotionPre(view, F, tgt) {
  if (!view.mglM) view.mglM = { scrape: 0, walk: 0, still: 0, lean: 0 };
  const m = view.mglM;
  // parado e sem ninguém perto, ele finca a pá e se apoia no T (o queixo nas mãos); qualquer coisa o tira dali
  if (view.m45Live) {
    const foe = mglFoeDist(F), calm = F.st === 'idle' && F.anim === 'idle' && foe > MGL_LEAN_DIST;
    m.still = calm ? m.still + 1 : 0;
    m.lean += ((m.still > MGL_LEAN_WAIT ? 1 : 0) - m.lean) * (calm ? 0.06 : 0.35);
  }
  // nada disto entra num golpe (os ativos são a pose exata das hitboxes) nem na cinemática
  if (F.st === 'attack' || F.st === 'cine') return;
  if (view.m45Live) {
    // raspando à frente do Bloco (o monge empurra a neve com a lâmina rente): a simulação marca F.mglRasp
    m.scrape += ((F.mglRasp ? 1 : 0) - m.scrape) * 0.2;
    m.walk += ((F.st === 'walk' ? 1 : 0) - m.walk) * 0.15;
  }
  if (!MGL_M45_IDLE.has(F.st) && F.st !== 'run') return;
  if (m.lean > 0.01 && F.st === 'idle') mglBlendPose(tgt, mglPoseCache(view, 'mglReady'), m.lean * 0.95);
  if (m.scrape > 0.01) mglBlendPose(tgt, mglPoseCache(view, 'mglScrape'), m.scrape * 0.9);
  else if (m.walk > 0.01 && F.st === 'walk') mglBlendPose(tgt, mglPoseCache(view, 'mglWalk'), m.walk * 0.55);
  // a corcunda é firme: o tronco nunca passa da vertical para trás
  if (tgt[PX.ln] < MGL_HUNCH_MIN && F.st !== 'brake') tgt[PX.ln] = lerp(tgt[PX.ln], MGL_HUNCH_MIN, 0.6);
}

if (typeof defineMotion === 'function') {
  defineMotion('ice', {
    weight: 0.8, snap: 1.6, antic: 0.25, over: 0.15, follow: 0.9, lead: 'hand', arc: 0.7, squash: 0.2, hold: 0.6,
    blend: { 'idle>walk': 6, 'walk>idle': 8, 'run>idle': 5, 'attack>idle': 11, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 7, 'idle>run': 4 },
    air: { rise: 'mglRise', apex: 'mglApex', fall: 'mglFall', apexV: 220 },
    loco: { sway: 3, bob: 2, brake: 'mglBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1, period: 3.8 },
      shift: { amp: 3, period: 8.5 },
      alert: { dist: 230, lean: -3, pose: 'mglAlert' },
      fidgets: [
        { anim: 'fid.mglPazinha', every: [320, 520] }, { anim: 'fid.mglGorro', every: [400, 600] },
        { anim: 'fid.mglMaos', every: [360, 560] }, { anim: 'fid.mglTosse', every: [420, 600] },
      ],
    },
    react: { pop: 1, arms: 0.8, guard: 1.1, splat: 1 },
    moves: {
      // o cabo e o T estalam sem aviso; a pazada passa e volta; a lâmina puxa o resto
      L1: { snap: 2, antic: 0.15, lead: 'hand' },
      L2: { snap: 1.8, antic: 0.2, lead: 'hand', arc: 0.9 },
      H: { over: 0.3, lead: 'hand', arc: 0.9, hold: 0.7 },
      HD: { over: 0.3, lead: 'hand', hold: 0.8 },
      HF: { antic: 0.35, lead: 'hand', follow: 1, hold: 0.7 },
      HU: { antic: 0.3, lead: 'hand', arc: 1, hold: 0.6 },
      HB: { antic: 0.3, lead: 'hip', arc: 1, over: 0.25 },
      K: { antic: 0.2, lead: 'foot', snap: 1.8 },
      KD: { antic: 0.25, lead: 'hand', arc: 0.8 },
      KB: { antic: 0.3, lead: 'foot', hold: 0.7 },
      SN: { antic: 0.25, lead: 'hand', hold: 0.8 },
      SF: { antic: 0.4, lead: 'hand', follow: 1, hold: 0.7 },
      SD: { antic: 0.2, lead: 'hand', arc: 0.9 },
      SU: { antic: 0.2, lead: 'hand', arc: 1, hold: 0.6 },
      SB: { antic: 0.2, lead: 'hip', hold: 0.6 },
      JS: { lead: 'hand', arc: 1 },
      JSD: { lead: 'hand', squash: 0.35 },
      X: { antic: 0.3, lead: 'hand', hold: 0.9 },
      LC: { follow: 1, lead: 'hand', arc: 1, over: 0.25 },
      LCF: { follow: 1, lead: 'hand', hold: 0.5 },
      LCD: { follow: 1, lead: 'hand', arc: 0.9 },
      LCU: { follow: 0.9, lead: 'hand', hold: 0.7 },
      LCB: { follow: 1, lead: 'hand', arc: 1 },
      KC: { follow: 1, lead: 'foot', snap: 1.8 },
      KCF: { follow: 0.9, lead: 'hip', hold: 0.5 },
      KCD: { follow: 1, lead: 'foot', hold: 0.8 },
      KCU: { follow: 1, lead: 'foot', hold: 0.9 },
      // a hélice: a ficha pede follow 1,2; o motor limita a 1 (o atraso máximo)
      KCB: { follow: 1, lead: 'hand', arc: 1, over: 0.3 },
    },
    hooks: {
      pre(view, F, tgt) { mglMotionPre(view, F, tgt); },
      // apanhou: o gorro pula e volta numa mola; cordões e pingentes chicoteiam (o aparelho faz o resto)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.gorro) { ex.gorro.vy -= 40 + dmg * 2; ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 120); }
      },
    },
  });
}
