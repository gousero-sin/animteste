// The Ocean Dawn — Tiamara, a Voz do Leviatã: perfil de movimento do motor 4.5.
// Contida e leve (weight 0,7): passos curtos, gestos de reza, a cabeça puxa o corpo (lead 'head'), o arrasto é médio
// (follow 0,6) e quase nada amassa (squash 0,3). O cajado fica sempre de pé quando ela está parada. Todo especial de
// serpente é um GESTO DE CHAMAR — o cajado batido no chão e a mão erguida: preparo longo e quieto (antic alto), a batida
// seca (snap) e a mão que fica no alto (hold). Os golpes de corpo dela são curtos e magros (antic baixo). Parada, encosta
// a orelha no cajado e escuta (fid.lvtListen) ou sacode o chocalho baixinho (fid.lvtRattle). Com a serpente ferida, a
// postura encolhe (lvtAlone) e ela olha para o chão.
'use strict';

// com a serpente ferida e ela livre, a pose de guarda desliza para a postura encolhida (sozinha, olhando o chão)
const LVT_ALONE_ST = new Set(['idle', 'walk', 'block']);
const LVT_ALONE_POSE = { v: null };   // a pose encolhida já como vetor (feita uma vez, no primeiro uso)
function lvtAlonePost(view, F, P) {
  const want = F.lvtHurtT > 0 && LVT_ALONE_ST.has(F.st) ? 1 : 0;
  if (view.m45Live) view.lvtAloneK = (view.lvtAloneK || 0) + (want - (view.lvtAloneK || 0)) * 0.08;
  const k = view.lvtAloneK || 0;
  if (k < 0.01) return;
  if (!LVT_ALONE_POSE.v) { const C = CHARS.levi; LVT_ALONE_POSE.v = C && C.lib && C.lib.lvtAlone ? poseOverlay(C.seed, C.lib.lvtAlone) : null; }
  const pose = LVT_ALONE_POSE.v;
  if (!pose) return;
  for (const ch of ['hip.1', 'ln', 'hd', 'hF.0', 'hF.1', 'hB.0', 'hB.1', 'sa', 'sg']) {
    const i = PX[ch];
    if (i !== undefined && Number.isFinite(pose[i])) P[i] += (pose[i] - P[i]) * k * (F.st === 'walk' && ch === 'hip.1' ? 0.4 : 1);
  }
}

// correndo: o cajado deita atrás logo no começo da corrida (a mistura da locomoção leva ~20 quadros para pesar a pose
// de corrida e, saindo da arrancada, o cajado subia de pé e voltava a deitar); aqui ele vai e volta com peso próprio
const LVT_RUN_POSE = { v: null };
function lvtRunPost(view, F, P) {
  const want = (F.st === 'run' && F.anim === 'run') || F.st === 'dash' ? 1 : 0;
  if (view.m45Live) view.lvtRunK = (view.lvtRunK || 0) + (want - (view.lvtRunK || 0)) * (want ? 0.3 : 0.18);
  const k = view.lvtRunK || 0;
  if (k < 0.01) return;
  if (!LVT_RUN_POSE.v) { const C = CHARS.levi; LVT_RUN_POSE.v = C && C.runPose ? C.runPose : null; }
  const pose = LVT_RUN_POSE.v;
  if (!pose) return;
  for (const ch of ['sa', 'sg', 'hF.0', 'hF.1']) {
    const i = PX[ch];
    if (i !== undefined && Number.isFinite(pose[i])) P[i] += (pose[i] - P[i]) * k;
  }
}

// sem o motor 4.5 carregado (pacotes de teste antigos), o perfil simplesmente não se registra
if (typeof defineMotion === 'function') {
  defineMotion('levi', {
    weight: 0.7, snap: 1.1, antic: 0.5, over: 0.3, follow: 0.6, lead: 'head', arc: 0.7, squash: 0.3, hold: 0.45,
    blend: { 'idle>walk': 6, 'walk>idle': 8, 'run>idle': 6, 'attack>idle': 9, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 7, 'idle>run': 4 },
    air: { rise: 'lvtRise', apex: 'lvtApex', fall: 'lvtFall', apexV: 240 },
    loco: { sway: 2.5, bob: 2, brake: 'lvtBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1, period: 3.8 },
      shift: { amp: 3, period: 8 },
      alert: { dist: 230, lean: -2, pose: 'lvtAlert' },
      fidgets: [{ anim: 'fid.lvtListen', every: [360, 620] }, { anim: 'fid.lvtRattle', every: [240, 460] }],
    },
    react: { pop: 1.15, arms: 1.1, guard: 0.9, splat: 1.1 },
    moves: {
      // os toques de cajado: quase sem preparo, a ponta chega antes do corpo
      L1: { antic: 0.2, snap: 1.5, lead: 'hand', over: 0.25 },
      L2: { antic: 0.4, lead: 'hand', arc: 1, over: 0.4 },
      LF: { antic: 0.3, lead: 'hand' },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.3, lead: 'hand', weight: 0.6 },
      LB: { antic: 0.4, lead: 'chest', arc: 1 },
      // o cajado de duas mãos: o único golpe com peso, preparo alto e a passagem do ponto
      H: { antic: 1, snap: 1.4, lead: 'hand', over: 0.5, weight: 1.1, hold: 0.5 },
      HF: { antic: 0.8, lead: 'chest', over: 0.45 },
      HU: { antic: 0.8, lead: 'hand', arc: 1, squash: 0.5 },
      HB: { antic: 0.8, lead: 'chest', arc: 1, over: 0.5 },
      K: { antic: 0.4, lead: 'foot', over: 0.35 },
      KD: { antic: 0.5, lead: 'foot', arc: 1 },
      KF: { antic: 0.6, lead: 'foot', over: 0.45 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.5 },
      KB: { antic: 0.6, lead: 'foot', arc: 1, over: 0.45 },
      // os gestos de chamar: preparo longo e quieto, a batida seca e a mão que fica no alto
      SN: { antic: 1, snap: 1.6, lead: 'hand', hold: 0.8, over: 0.2 },
      SF: { antic: 0.9, lead: 'hand', hold: 0.7, arc: 1 },
      SD: { antic: 0.8, snap: 1.6, lead: 'hand', hold: 0.6 },
      SB: { antic: 0.9, lead: 'head', hold: 0.7 },
      HD: { antic: 0.9, lead: 'hand', arc: 1, hold: 0.6 },
      SU: { antic: 0.7, lead: 'head', squash: 0.5 },
      JS: { antic: 0.5, lead: 'hand', hold: 0.6 },
      JSD: { antic: 0.5, lead: 'foot', squash: 0.6 },
      X: { antic: 1, lead: 'head', hold: 0.9, follow: 0.8 },
      // combos fluidos: ela marca o tempo, a serpente faz o resto
      LC: { follow: 0.8, lead: 'hand', hold: 0.6 },
      LCF: { follow: 0.9, lead: 'chest' },
      LCD: { follow: 0.8, lead: 'hand', hold: 0.6 },
      LCU: { follow: 0.9, lead: 'head', arc: 1 },
      LCB: { follow: 0.9, lead: 'chest', arc: 1 },
      KC: { follow: 0.8, snap: 1.6, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.8, lead: 'hand', hold: 0.6 },
      KCU: { follow: 0.9, lead: 'foot', squash: 0.5 },
      KCB: { follow: 0.9, lead: 'head', arc: 1 },
    },
    hooks: {
      post(view, F, P) { lvtRunPost(view, F, P); lvtAlonePost(view, F, P); },
      // apanhou: as conchas espalham, o colar pula e a mecha chicoteia (o aparelho faz o resto)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
      },
    },
  });
}
