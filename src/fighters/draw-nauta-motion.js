// Perfil de movimento da Nauta no motor 4.5: dois corpos no mesmo traje, num só defineMotion('nauta').
// TRAVADA (o perfil registrado): pesada e presa ao chão pelos ímãs. Segura mais o preparo, assenta devagar, amassa forte no estalo das
// botas; o passo tem três tempos (descola, voa, estala: o aparelho em draw-nauta-rig.js cuida do pé) e o corpo balança a
// partir do tornozelo, como alga.
// À DERIVA (NAU_DRIFT_MOTION, resolvido aqui com as regras do m45Profile): sem chão nada para de uma vez. Entra devagar, sai devagar, passa do ponto e volta; o arrasto é
// inteiro e a pausa viva segura a pose. Quando o braço vai, o tronco gira para o outro lado (ação e reação na própria
// pose); apanhando, ela roda em volta do centro e se endireita com dois sopros; parada, boia girando devagar e se corrige.
// O gancho `pre` troca o perfil pelo estado da simulação (F.nauDrift); `post` soma os giros, que soltam antes do golpe e
// valem zero nos quadros ativos; no hitstop ficam congelados.
// Só apresentação.
'use strict';

let NAU_DRIFT_POSE = null;
function nauDriftPose() {
  if (!NAU_DRIFT_POSE && typeof CHARS !== 'undefined' && CHARS.nauta) NAU_DRIFT_POSE = poseOverlay(CHARS.nauta.seed, CHARS.nauta.lib.nauDrift);
  return NAU_DRIFT_POSE;
}
const NAU_FLOAT_CH = ['hip.1', 'ln', 'hd', 'hF.0', 'hF.1', 'hB.0', 'hB.1', 'fF.0', 'fF.1', 'fB.0', 'fB.1'].map(n => PX[n]);
const NAU_AIR_ANIMS = new Set(['jump', 'jumpB', 'fall', 'jump2', 'jump2b']);

// preparo do golpe a 3 quadros ou menos do primeiro ativo
function nauStrikeNear(F) {
  if (F.st !== 'attack' || !F.mv) return false;
  const mv = moveOf(F);
  return !!mv && F.mf < mv.s && mv.s - F.mf <= 3;
}

const NAU_HOOKS = {
  // troca de corpo pelo estado da simulação; à deriva e solta, ela encolhe e boia
  pre(view, F, tgt) {
    const key = F.st === 'attack' ? F.mv : null;
    view.m45Base = F.nauDrift ? nauDriftProfile(null) : m45Profile('nauta');
    view.m45Prof = F.nauDrift ? nauDriftProfile(key) : m45Profile('nauta', key);
    if (!F.nauDrift || F.st !== 'air' || !NAU_AIR_ANIMS.has(F.anim)) return;
    const P = nauDriftPose(), ex = view.extra;
    if (!P) return;
    const t = ex ? ex.t : 0, k = clamp((F.af || 0) / 14, 0, 1) * 0.6;
    for (const i of NAU_FLOAT_CH) tgt[i] = lerp(tgt[i], P[i], k);
    // boiando: o corpo sobe e desce devagar e as luvas sentem o vazio
    tgt[PX['hip.1']] += Math.sin(t * 0.045) * 3 * k;
    tgt[PX['hF.1']] += Math.sin(t * 0.06 + 1) * 6 * k;
    tgt[PX['hB.1']] += Math.sin(t * 0.05 + 2.4) * 6 * k;
    tgt[PX['fF.0']] += Math.sin(t * 0.04 + 0.7) * 4 * k;
  },
  // ação e reação, o rodopio do golpe levado e o giro lento de quem boia
  post(view, F, P) {
    const ex = view.extra;
    if (!ex) return;
    const active = view.m45Active(F), cine = F.st === 'cine';
    // o giro solta nos 3 quadros antes do primeiro ativo e é zero nos ativos (a pose das hitboxes); só anda com o
    // relógio vivo, então o hitstop congela o que ele soma
    if (view.m45Live) ex.gate = approach(ex.gate, active || cine || nauStrikeNear(F) ? 0 : 1, nauStrikeNear(F) ? 0.34 : 0.2);
    if (active) ex.gate = 0;
    const hx = P[PX['hF.0']] + P[PX['hB.0']] * 0.5, fx = P[PX['fF.0']] + P[PX['fB.0']] * 0.5;
    if (view.m45Live) {
      const dh = clamp(hx - ex.prevHF, -30, 30), df = clamp(fx - ex.prevFF, -30, 30);
      if (F.nauDrift && F.st !== 'cine') {
        // o braço vai para a frente, o tronco vai para trás (e o chute para a frente puxa o alto do corpo para a frente)
        ex.twist.v += -dh * 0.34 + df * 0.16;
        nauSpringStep(ex.twist, 0, 0.03, 0.9, 32);
        // boiando parada: gira devagar; nas viradas, um sopro corrige
        const want = F.st === 'air' ? Math.sin(ex.t * 0.012) * 9 : 0;
        const before = ex.float.v;
        nauSpringStep(ex.float, want, 0.004, 0.97, 14);
        if (F.st === 'air' && Math.sign(before) !== Math.sign(ex.float.v) && Math.abs(ex.float.a) > 4) ex.jet('puff', 0.5, [0, Math.sign(ex.float.a) || 1]);
      } else {
        nauSpringStep(ex.twist, 0, 0.12, 0.7, 32);
        nauSpringStep(ex.float, 0, 0.08, 0.7, 14);
      }
      // rodopio: volta devagar e dois sopros endireitam
      if (ex.spinT !== undefined) {
        ex.spinT++;
        if (ex.spinPuffs > 0 && (ex.spinT === 16 || ex.spinT === 32)) {
          ex.spinPuffs--; ex.spin.v *= 0.35; ex.spin.a *= 0.75;
          ex.jet('puff', 0.9, [-Math.sign(ex.spin.a) || 1, 0]);
        }
      }
      nauSpringStep(ex.spin, 0, F.nauDrift ? 0.006 : 0.05, F.nauDrift ? 0.965 : 0.8, 400);
    }
    ex.prevHF = hx; ex.prevFF = fx;
    const g = ex.gate;
    if (g < 0.001) return;
    P[PX.rot] += (ex.twist.a + ex.spin.a + ex.float.a) * g;
    P[PX.ln] += ex.twist.a * 0.35 * g;
    P[PX.hd] -= ex.twist.a * 0.25 * g;
  },
  // apanhando à deriva: o golpe a faz rodar em volta do centro de massa
  react(view, e, dmg) {
    const ex = view.extra, F = view.m45F;
    if (!ex) return;
    const fs = Math.sign(view.face) || 1, d = (e.dir || 1) * fs;
    if (F && F.nauDrift) {
      ex.spin.v += d * (5 + Math.min(dmg, 120) * 0.12) * (e.h === 'low' ? -1 : 1);
      ex.spinT = 0; ex.spinPuffs = 2;
    } else ex.spin.v += d * 0.6;
  },
};

// o segundo corpo: o perfil à deriva. Não é registrado (o elenco tem um perfil por lutador); o gancho `pre` o resolve por
// cima do perfil travado, com as mesmas regras de mescla e de limite do m45Profile, e guarda o resultado por golpe.
const NAU_DRIFT_MOTION = {
  weight: 0.6, snap: 0.7, antic: 0.5, over: 0.6, follow: 1, lead: 'hand', arc: 0.7, squash: 0.35, hold: 1,
  blend: { '*>air': 14, 'attack>air': 16, 'air>attack': 5, '*>hitstun': 4, 'hitstun>air': 18, 'air>land': 4 },
  air: { rise: 'nauRise', apex: 'nauApex', fall: 'nauFall', apexV: 140 },
  loco: { sway: 2, bob: 1, brake: 'nauBrake', lean: 1 },
  idle: {
    breath: { amp: 2, period: 5 },
    shift: { amp: 5, period: 11 },
    alert: { dist: 260, lean: -4, pose: 'nauAlert' },
    fidgets: [{ anim: 'fid.nauDriftPuff', every: [240, 420] }],
  },
  react: { pop: 1.6, arms: 1.5, guard: 0.8, splat: 1.4 },
  moves: {
    // à deriva o golpe pesado arrasta o corpo inteiro e o recuo passa do ponto
    H: { lead: 'hand', over: 0.6, follow: 1 },
    HD: { lead: 'foot', arc: 1, follow: 1, over: 0.5 },
    HF: { lead: 'chest', over: 0.6 },
    K: { lead: 'foot', arc: 0.9 },
    SN: { hold: 1, over: 0.6 },
    JS: { hold: 1, over: 0.6, follow: 1 },
    SB: { lead: 'hand', follow: 1, hold: 1 },
  },
};
const NAU_DRIFT_CACHE = new Map();
function nauDriftProfile(moveId) {
  const key = moveId || '';
  let P = NAU_DRIFT_CACHE.get(key);
  if (P) return P;
  const base = m45Profile('nauta'), D = NAU_DRIFT_MOTION, out = Object.assign({}, base);
  for (const k in D) {
    if (k === 'moves' || k === 'idle' || k === 'blend') continue;
    out[k] = M45_NESTED[k] ? m45Merge(base[k], D[k]) : D[k];
  }
  const idle = Object.assign({}, base.idle);
  for (const n in D.idle) idle[n] = M45_IDLE_NESTED[n] ? m45Merge(base.idle[n], D.idle[n]) : D.idle[n];
  out.idle = Object.freeze(idle);
  out.blend = Object.freeze(Object.assign({}, D.blend));
  const mv = moveId && D.moves[moveId];
  if (mv) for (const k in mv) if (M45_MOVE_KEYS.has(k)) out[k] = mv[k];
  out.weight = clamp(+out.weight || 1, 0.4, 2);
  for (const k of ['antic', 'follow', 'arc', 'squash', 'hold']) out[k] = clamp(+out[k] || 0, 0, 1);
  out.over = clamp(+out.over || 0, 0, 0.6);
  out.snap = clamp(+out.snap || 1, 0.3, 3);
  P = Object.freeze(out);
  NAU_DRIFT_CACHE.set(key, P);
  return P;
}

if (typeof defineMotion === 'function') {
defineMotion('nauta', {
  weight: 1.4, snap: 1.4, antic: 0.7, over: 0.2, follow: 0.45, lead: 'hip', arc: 0.45, squash: 0.7, hold: 0.4,
  blend: { 'idle>walk': 7, 'walk>idle': 9, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 2, 'land>idle': 9, '*>block': 3, 'attack>air': 8 },
  air: { rise: 'nauRise', apex: 'nauApex', fall: 'nauFall', apexV: 220 },
  loco: { sway: 1.4, bob: 3.4, brake: 'nauBrake', lean: 0.8 },
  idle: {
    breath: { amp: 1.4, period: 4.2 },
    shift: { amp: 2.4, period: 9 },
    alert: { dist: 240, lean: -2, pose: 'nauAlert' },
    fidgets: [{ anim: 'fid.nauGauge', every: [320, 560] }, { anim: 'fid.nauTap', every: [420, 720] }],
  },
  react: { pop: 0.8, arms: 1.2, guard: 1.1, splat: 1.2 },
  moves: {
    // luva: curta e seca; o braço puxa
    L1: { antic: 0.35, snap: 1.8, lead: 'hand', arc: 0.2 },
    L2: { antic: 0.4, lead: 'hand', arc: 0.3 },
    LF: { antic: 0.6, lead: 'foot', squash: 0.9 },
    LU: { lead: 'hand', arc: 0.6 },
    LD: { lead: 'foot', arc: 0.6 },
    LB: { lead: 'hand', arc: 0.7, follow: 0.6 },
    // o soco de traje: o quadril leva, o braço chega por último
    H: { antic: 0.9, lead: 'hip', over: 0.3, hold: 0.8 },
    HF: { antic: 0.9, lead: 'chest', squash: 0.9, over: 0.3 },
    HU: { antic: 0.8, lead: 'head', arc: 0.6, squash: 0.9 },
    HD: { antic: 1, weight: 1.7, squash: 1, hold: 0.9 },
    HB: { antic: 0.7, lead: 'chest', arc: 0.8, follow: 0.8 },
    // botas: pesadas, em arco
    K: { lead: 'foot', arc: 0.6 },
    KF: { lead: 'foot', antic: 0.8, squash: 0.9 },
    KU: { lead: 'hip', arc: 0.6, squash: 0.8 },
    KD: { lead: 'foot', arc: 0.9 },
    KB: { lead: 'chest', arc: 0.8, follow: 0.8 },
    // jatos: o preparo é o bipe do painel; a pose segura enquanto o gás sai
    SN: { antic: 0.6, hold: 1, over: 0.1 },
    SF: { antic: 1, lead: 'chest', snap: 2, squash: 1 },
    SU: { antic: 0.9, squash: 1, lead: 'foot' },
    SD: { antic: 0.5, hold: 1 },
    SB: { lead: 'hand', arc: 0.8, follow: 0.8 },
    JS: { hold: 1, over: 0.4 },
    JSD: { weight: 2, squash: 1, antic: 0.8 },
    JH: { antic: 0.9, arc: 0.7, weight: 1.6 },
    JHD: { weight: 1.8, squash: 1 },
    LC: { follow: 0.7, over: 0.4 }, LCF: { squash: 1, lead: 'foot' }, LCD: { antic: 0.8, hold: 1 }, LCU: { arc: 0.8, follow: 0.9 },
    LCB: { arc: 0.9, follow: 0.9, lead: 'hand' }, KC: { arc: 0.7, lead: 'foot' }, KCF: { over: 0.5, follow: 0.9 }, KCD: { squash: 1, weight: 1.8 },
    KCU: { squash: 1, lead: 'foot' }, KCB: { arc: 1, follow: 1, lead: 'hip' },
  },
  hooks: NAU_HOOKS,
});
}
