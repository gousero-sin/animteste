// Sigma: perfil de movimento (motor 4.5 herdado pelo 5.0 MoveGo) e fratura de fase na queda.
// Elegante e preciso (weight 1,05, snap 1,35, lead 'chest', arc 0,65): golpes de palma e chutes em arco limpo, com
// antecipação clara e acompanhamento do giroscópio e do sobretudo.
// Ganchos próprios:
//  - skel: ao cair (down/koDown), os antebraços e a cabeça se desacoplam brevemente em micro-gravidade (body.detach)
//    ligados por fios de lente gravitacional e reencaixam em rampa (body.rejoin) ao levantar.
//  - post: na Dilatação Temporal (HD) e no Salto do Buraco Branco (SB), flutua sutilmente sobre o próprio centro.
//  - react: pulso no giroscópio ao levar golpe.
'use strict';

const SGM_V_PARTS = [MG_UAF, MG_UAB, MG_HEAD];
const SGM_V_DOWN = new Set(['down', 'koDown']);
const SGM_V_RAMP = 0.26;

function sgmVState() {
  return { down: 0, ramp: [0, 0, 0], pc: [null, null, null], lastTp: -1, round: -1, lastX: null, lastHp: 9999 };
}
function sgmSnapRejoin(view, V) {
  const body = view.body, mg = !!(body && body.detach && body.rig && body.rig.ready);
  for (let i = 0; i < 3; i++) {
    if (mg && body.isFree(SGM_V_PARTS[i])) body.rejoin(SGM_V_PARTS[i], 1);
    V.ramp[i] = 0; V.pc[i] = null;
  }
  V.down = 0;
}

function sgmViewFracture(view, F, S, live) {
  const V = view.sgmV || (view.sgmV = sgmVState());
  const body = view.body, mg = !!(body && body.detach && body.rig && body.rig.ready);
  const f = Math.sign(F.face) || 1;
  const down = SGM_V_DOWN.has(F.st);
  if (mg && live && down && !V.down) {
    V.down = 1;
    const vel = [[f * 95, -230, f * 6], [-f * 115, -190, -f * 5], [f * 40, -280, f * 8]];
    for (let i = 0; i < 3; i++) body.detach(SGM_V_PARTS[i], vel[i][0], vel[i][1], vel[i][2]);
  } else if (V.down && !down && F.st !== 'ko') {
    V.down = 0;
    for (let i = 0; i < 3; i++) if (mg && body.isFree(SGM_V_PARTS[i])) V.ramp[i] = 1;
  }
  if (mg && live && !V.down) {
    for (let i = 0; i < 3; i++) if (V.ramp[i] && body.rejoin(SGM_V_PARTS[i], SGM_V_RAMP)) V.ramp[i] = 0;
  }
  // guarda as coordenadas reais das peças soltas para draw-sigma.js e recolhe S para drawFigure/drawFrontArm
  // nunca riscarem barras pretas grossas ligando o ombro ou o pescoço às peças desacopladas
  const freeF = mg && body.isFree(MG_UAF), freeB = mg && body.isFree(MG_UAB), freeH = mg && body.isFree(MG_HEAD);
  V.pc[0] = freeF ? { st: ((S.starts && S.starts[MG_UAF]) || S.sh).slice(), e: S.eF.slice(), h: S.hF.slice() } : null;
  V.pc[1] = freeB ? { st: ((S.starts && S.starts[MG_UAB]) || S.sh).slice(), e: S.eB.slice(), h: S.hB.slice() } : null;
  V.pc[2] = freeH ? { st: ((S.starts && S.starts[MG_HEAD]) || S.neck).slice(), head: S.head.slice() } : null;
  if (V.pc[0]) { S.eF = S.sh.slice(); S.hF = S.sh.slice(); }
  if (V.pc[1]) { S.eB = S.sh.slice(); S.hB = S.sh.slice(); }
  if (V.pc[2]) {
    if (!view.sgmNoHead || view.sgmNoHead.base !== S.R) view.sgmNoHead = { base: S.R, R: Object.assign({}, S.R, { hr: 0.01 }) };
    S.R = view.sgmNoHead.R;
    S.head = S.neck.slice();
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('sigma', {
    weight: 1.05, snap: 1.35, antic: 0.65, over: 0.28, follow: 0.58, lead: 'chest', arc: 0.65, squash: 0.34, hold: 0.48,
    blend: {
      'idle>walk': 7, 'walk>idle': 8, 'attack>idle': 10, '*>hitstun': 2,
      'air>land': 4, 'land>idle': 7, 'run>brake': 4, 'idle>run': 5,
    },
    air: { rise: 'sgmRise', apex: 'sgmApex', fall: 'sgmFall', apexV: 250 },
    loco: { sway: 2, bob: 1.6, brake: 'sgmBrake', lean: 0.75 },
    idle: {
      breath: { amp: 1.0, period: 3.6 },
      shift: { amp: 3.5, period: 8 },
      alert: { dist: 250, lean: -2, pose: 'sgmAlert' },
      fidgets: [
        { anim: 'fid.sgmPinch', every: [280, 500] },
        { anim: 'fid.sgmClock', every: [350, 620] },
        { anim: 'fid.sgmHalo', every: [420, 740] },
      ],
    },
    react: { pop: 0.9, arms: 0.85, guard: 0.85, splat: 1.0 },
    moves: {
      L1: { antic: 0.28, snap: 1.6, arc: 0.7 },
      L2: { antic: 0.35, snap: 1.5, arc: 0.75 },
      H: { antic: 0.95, over: 0.45, hold: 0.65, weight: 1.4 },
      HF: { antic: 0.85, lead: 'chest', over: 0.45, follow: 0.8 },
      HU: { antic: 0.85, lead: 'hand', arc: 0.8 },
      HD: { antic: 0.7, lead: 'hand', hold: 0.8 },
      HB: { antic: 0.6, lead: 'hand', snap: 1.5, hold: 0.7 },
      K: { antic: 0.5, lead: 'foot', arc: 0.75, over: 0.35 },
      KD: { antic: 0.6, lead: 'foot', arc: 0.8 },
      KF: { antic: 0.65, lead: 'hip', over: 0.45 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.4 },
      KB: { antic: 0.65, lead: 'hip', arc: 0.85, over: 0.45 },
      LF: { antic: 0.45, follow: 0.75 },
      LB: { antic: 0.5, lead: 'hip', arc: 0.8 },
      SN: { antic: 0.8, lead: 'hand', hold: 0.6 },
      SF: { antic: 0.75, lead: 'hand', snap: 1.5 },
      SD: { antic: 0.8, lead: 'hand', squash: 0.4 },
      SU: { antic: 0.7, lead: 'chest', squash: 0.45 },
      SB: { antic: 0.7, lead: 'chest', snap: 1.6 },
      JS: { antic: 0.55, arc: 0.75 },
      JSD: { antic: 0.55, lead: 'hand', snap: 1.4 },
      JHD: { antic: 0.65, squash: 0.45 },
      X: { antic: 1.0, hold: 0.7, weight: 1.5 },
      LC: { follow: 0.7, over: 0.4 },
      LCF: { follow: 0.8, lead: 'chest' },
      LCD: { follow: 0.75, lead: 'hip' },
      LCU: { follow: 0.75, lead: 'hand', hold: 0.6 },
      LCB: { follow: 0.85, lead: 'chest', snap: 1.5 },
      KC: { follow: 0.75, snap: 1.35, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.45 },
      KCD: { follow: 0.75, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.8, lead: 'foot', squash: 0.4 },
      KCB: { follow: 0.85, lead: 'hip', arc: 0.8 },
    },
    hooks: {
      skel(view, F, S, live) { sgmViewFracture(view, F, S, live); },
      post(view, F, P) {
        const V = view.sgmV || (view.sgmV = sgmVState());
        const M = typeof G !== 'undefined' && G ? G.M : null;
        const curRound = F.sgmRound !== undefined ? F.sgmRound : (M ? M.round : 0);
        // troca de round, introdução ou teleporte grande: reencaixa imediatamente todas as peças antes de body.step
        const jumped = V.lastX !== null && Math.abs(F.x - V.lastX) > 140;
        const revRound = F.hp > V.lastHp + 100 || (V.down && F.st === 'idle');
        if (V.round !== curRound || revRound || F.st === 'intro' || (jumped && !SGM_V_DOWN.has(F.st))) {
          sgmSnapRejoin(view, V);
          if (V.round !== curRound || revRound) {
            V.round = curRound;
            V.lastTp = -1;
            if (view.body) view.body.ready = false;
            if (view.hist) view.hist.length = 0;
            view.face = F.face;
          }
        }
        V.lastX = F.x; V.lastHp = F.hp;
        // irrupção do Buraco Branco (SB / LCB): vira view.face na hora (sem esmagar no hitstop), limpa fantasma antigo e reseta o corpo na pose aberta
        if (F.sgmTpAt >= 0 && F.sgmTpAt !== V.lastTp) {
          V.lastTp = F.sgmTpAt;
          view.face = F.face;
          if (view.hist) view.hist.length = 0;
          if (view.body) view.body.ready = false;
          if (view.extra) view.extra.wbFlash = 1.2;
        }
        // leve levitação durante a conjuração do Domo Temporal (HD)
        if (F.st === 'attack' && F.mv === 'HD' && F.mf >= 4 && F.mf <= 18) {
          P[PX['hip.1']] -= 6 * Math.sin(((F.mf - 4) / 14) * Math.PI);
        }
        // na irrupção do Buraco Branco (SB f≥13 / LCB f≥16), a visibilidade e a face ficam 100% nítidas mesmo no hitstop
        if (F.st === 'attack' && ((F.mv === 'SB' && F.mf >= 13) || (F.mv === 'LCB' && F.mf >= 16))) {
          P[PX.vis] = 1;
          view.face = F.face;
        }
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.pulse !== undefined) ex.pulse = Math.min(1.5, ex.pulse + 0.45 + dmg / 90);
      },
    },
  });
}
