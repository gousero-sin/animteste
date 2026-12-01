// Mestre das Marionetes: perfil de movimento do motor 4.5.
// Quem manda é a mão (lead 'hand'): a cruzeta vai primeiro e o corpo vem depois (follow 0,7), em arcos de regente (arc
// 0,8). Ele é leve e seco (weight 0,8, snap 1,5), amassa pouco (squash 0,2: fraque não é borracha) e segura a pose do
// gesto (hold 0,6). Parado, mal se mexe, para o boneco não balançar; anda como quem leva um copo cheio (quadril plano).
// Ganchos: com o boneco NO PALCO a guarda vira regência (mrnRege: o braço da cruzeta aponta sempre para o boneco, mesmo
// atrás dele; a cabeça continua no rival); em Agudo, mrnPuxa (tronco para trás, as duas mãos na cruz, o queixo erguido de
// quem escuta a nota); com o fio cortado, mrnOrfao. Nos golpes que o boneco dá de longe, o mestre fica no lugar e o
// gesto é só do pulso: recua antes, estala na hora do acerto e segura.
'use strict';

const MRN_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);

function mrnPoseOf(view, name) {
  const cache = view.mrnPoseCache || (view.mrnPoseCache = {});
  return cache[name] || (cache[name] = poseOverlay(view.C.seed, view.C.lib[name]));
}
function mrnBlendPose(tgt, P, w) {
  if (!P || w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = lerp(tgt[i], P[i], w);
}
// aponta a mão da cruzeta para o boneco (no referencial da pose: x para a frente do mestre), sem baixar do peito
function mrnAimHand(tgt, F, P, reach, w, back = 0) {
  const dx = (P.x - F.x) * F.face, dy = (P.y - 150) - (F.y - 136), d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = clamp(dy / d, -0.9, 0.12), r = reach - back;
  tgt[PX['hF.0']] = lerp(tgt[PX['hF.0']], ux * r, w);
  tgt[PX['hF.1']] = lerp(tgt[PX['hF.1']], uy * r - 22, w);
  return ux;
}
function mrnMotionPre(view, F, tgt) {
  if (!view.mrnMo) view.mrnMo = { rege: 0, puxa: 0, orfao: 0 };
  const m = view.mrnMo, M = mrnMatchOf(view, F);
  if (F.st === 'cine' || !M || F.mrnRound === undefined) return;
  const P = mrnDollOf(M, F), stage = !!P && P.mode !== 'heap', T = stage ? mrnT(M, F, P) : 0;
  if (view.m45Live) {
    m.rege += ((stage ? 1 : 0) - m.rege) * 0.14;
    m.puxa += ((stage && T >= MRN_T_AGUDO ? 1 : 0) - m.puxa) * 0.1;
    m.orfao += ((F.mrnCut ? 1 : 0) - m.orfao) * 0.1;
  }
  // golpe do boneco de longe: o mestre rege no lugar (os acertos não moram na pose dele)
  if (F.st === 'attack') {
    const mv = moveOf(F);
    if (!mv || !mv.mrnDoll || !stage || F.mvAt !== F.mrnRem) return;
    let first = mv.s;
    for (const h of mv.hits) if (h.dbox) { first = h.f; break; }
    const t = F.mf - (first + (F.mrnLag || 0)), antic = t < 0 ? clamp(1 + t / 7, 0, 1) : 0, flick = t >= 0 ? Math.exp(-t / 5) : 0, heavy = mv.hits.some(h => h.mrnHeavy);
    if (!mv.air) {
      const base = mrnPoseOf(view, heavy ? 'mrnPuxa' : 'mrnRege');
      for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.vis && i !== PX.turn) tgt[i] = base[i];
      tgt[PX.pl] = 0; tgt[PX.aux] = 0;
    }
    const ux = mrnAimHand(tgt, F, P, 54, 1, antic * (heavy ? 22 : 12) - flick * 8);
    tgt[PX['hF.1']] -= antic * (heavy ? 16 : 8) - flick * (heavy ? 18 : 6);
    tgt[PX.ln] += (flick * (heavy ? 10 : 4) - antic * (heavy ? 8 : 3)) * (ux >= 0 ? 1 : -1);
    tgt[PX.glow] = Math.max(tgt[PX.glow], flick);
    return;
  }
  if (!MRN_M45_IDLE.has(F.st)) return;
  if (m.orfao > 0.01) mrnBlendPose(tgt, mrnPoseOf(view, 'mrnOrfao'), m.orfao * 0.85);
  if (m.rege > 0.01 && P) {
    mrnBlendPose(tgt, mrnPoseOf(view, 'mrnRege'), m.rege * 0.8 * (1 - m.puxa));
    mrnBlendPose(tgt, mrnPoseOf(view, 'mrnPuxa'), m.rege * m.puxa * 0.85);
    if (stage) mrnAimHand(tgt, F, P, 54 - m.puxa * 10, m.rege * 0.9);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('puppeteer', {
    weight: 0.8, snap: 1.5, antic: 0.6, over: 0.3, follow: 0.7, lead: 'hand', arc: 0.8, squash: 0.2, hold: 0.6,
    blend: { 'idle>walk': 9, 'walk>idle': 9, 'attack>idle': 13, '*>hitstun': 2, 'air>land': 4, 'land>idle': 7, 'idle>run': 5, 'run>idle': 8 },
    air: { rise: 'mrnRise', apex: 'mrnApex', fall: 'mrnFall', apexV: 250 },
    loco: { bob: 1, sway: 3, lean: 0.5, brake: 'mrnBrake' },
    idle: {
      breath: { amp: 0.9, period: 3.8 },
      shift: { amp: 3, period: 9 },
      alert: { dist: 240, lean: -3, pose: 'mrnAlert' },
      fidgets: [{ anim: 'fid.mrnAfina', every: [300, 520] }, { anim: 'fid.mrnCartola', every: [420, 700] }, { anim: 'fid.mrnDesembaraca', every: [520, 900] }],
    },
    react: { pop: 1.1, arms: 1.3, guard: 1, splat: 1 },
    moves: {
      // gesto seco de pulso e pose segurada
      L1: { antic: 0.2, snap: 2, hold: 0.8 }, L2: { antic: 0.2, snap: 2, hold: 0.8 }, LF: { antic: 0.2, snap: 2, hold: 0.8 }, LD: { antic: 0.2, snap: 2, hold: 0.8 },
      LU: { antic: 0.3, snap: 1.8, hold: 0.7 }, LB: { antic: 0.3, snap: 1.8, follow: 0.9 },
      // o pesado arma de verdade: a cruzeta sobe e o corpo vem atrás
      H: { antic: 0.9, over: 0.5 }, HF: { antic: 0.9, over: 0.5 }, HU: { antic: 0.9, over: 0.5 },
      HD: { antic: 0.5, hold: 0.8, arc: 1 }, HB: { antic: 1, over: 0.5, snap: 1.8 },
      // chutes: quem puxa é o pé, a cruzeta nem balança
      K: { lead: 'foot', snap: 1.3 }, KF: { lead: 'foot', snap: 1.3 }, KU: { lead: 'foot', snap: 1.3 }, KB: { lead: 'foot', snap: 1.3 },
      KD: { lead: 'foot', snap: 1.3, arc: 1 }, K2: { lead: 'foot', snap: 1.4 }, KF2: { lead: 'foot', arc: 1 }, KD2: { lead: 'foot' }, KU2: { lead: 'foot' }, KB2: { lead: 'foot', arc: 1 },
      SN: { antic: 0.9, over: 0.5, arc: 1 }, SF: { antic: 0.3, snap: 2, follow: 1 }, SD: { antic: 0.4, hold: 0.7 }, SU: { antic: 0.6, arc: 1, follow: 0.9 }, SB: { antic: 0.7, over: 0.5 },
      JS: { antic: 0.6, arc: 1 }, JSD: { antic: 0.5, lead: 'foot' }, X: { antic: 1, over: 0.5, hold: 0.8 },
      // combos: regência (a mão manda, o corpo segura)
      LC: { follow: 0.8, hold: 0.8 }, LCF: { follow: 0.8, hold: 0.6 }, LCD: { follow: 0.8, hold: 0.8 }, LCU: { follow: 0.9, weight: 1.1 }, LCB: { follow: 1 },
      KC: { lead: 'foot', snap: 1.8, follow: 0.6 }, KCF: { lead: 'foot', over: 0.5 }, KCD: { lead: 'foot', hold: 0.7 }, KCU: { lead: 'foot', follow: 1, arc: 1 }, KCB: { lead: 'head', hold: 0.8 },
    },
    hooks: { pre(view, F, tgt) { mrnMotionPre(view, F, tgt); } },
  });
}
