// IA das cordas, tirolesas e pêndulos (src/engine/cordas.js). Chamada por aiInput (src/ai/ai.js) só quando a partida
// tem M.crdS (chave Regras de palco num cenário com corda): as outras lutas não sorteiam nada a mais.
//  - pendurada (qualquer nível): solta a mão do ↑ que a levou até lá, embala a corda no sentido do balanço e solta;
//    nos níveis 6 a 9 escolhe entre atacar por cima (embala para o rival e solta com golpe quando passa sobre ele) e
//    fugir (embala para longe e salta); na tirolesa, chuta quem estiver no caminho (golpe com o dobro do empurrão);
//  - nos níveis 6 a 9, no chão: sai do arco do peso que vem (pula por cima ou recua), golpeia o peso quando ele está
//    entre ela e o rival dentro do arco, agarra a corda para fugir ou atacar por cima e pega a tirolesa com o rival
//    lá embaixo. Uma decisão (um sorteio) por oportunidade, pela inteligência do nível.
'use strict';

const CRD_AI = {
  level: 6, ropeNear: 220, ropeOpp: 280, every: 45, hangMax: 150, letGo: 8,
  strikeMin: 30, strikeMax: 130, strikeSlow: 250, jumpT: [15, 24], horizon: 60, airQuiet: 50,
  zipNear: 320, zipDown: 140, kick: [24, 210],
};

function crdAiBobVx(e) { return e.w * e.L * Math.cos(e.th); }

// pendurada na corda
function crdAiRope(AI, M, F, O) {
  const e = crdHeldBy(M, F, 'corda');
  if (!e) return 0;
  // a mão que segurava ↑ para agarrar precisa soltar o botão antes de poder saltar
  if (F.sf < CRD_AI.letGo) return 0;
  const key = e.n * 2 + F.slot;
  if (AI.crdRopeKey !== key) {
    AI.crdRopeKey = key;
    const r = aiRand(AI);
    AI.crdMode = !AI.cfg.iq ? 'wait' : (Math.abs(O.x - F.x) < 340 && r < 0.45 + AI.cfg.iq * 0.35 ? 'attack' : 'flee');
    AI.crdWait = 40 + Math.floor(aiRand(AI) * 70);
  }
  const vx = e.w * e.d * Math.cos(e.th);
  const swing = Math.abs(vx) > 40 ? (vx > 0 ? IN.RIGHT : IN.LEFT) : (O.x > F.x ? IN.RIGHT : IN.LEFT);
  if (AI.crdMode === 'wait') return F.sf > AI.crdWait ? IN.UP | swing : swing;
  const toO = sgn(O.x - F.x), adx = Math.abs(O.x - F.x);
  if (F.sf > CRD_AI.hangMax) return IN.UP | (toO > 0 ? IN.LEFT : IN.RIGHT);
  if (AI.crdMode === 'attack') {
    // passando sobre o rival, no sentido dele: solta já golpeando (↓ + chute quando o rival está bem embaixo)
    if (vx * toO > 120 && adx < 190 && O.y > F.y) {
      const dive = adx < 90 && charOf(F).moves.JKD;
      return (M.frame & 1) ? 0 : IN.KICK | (dive ? IN.DOWN : 0);
    }
    return swing;
  }
  // fugir: embala e salta quando o balanço vai para longe do rival, rápido
  if (vx * toO < -320) return IN.UP | (toO > 0 ? IN.LEFT : IN.RIGHT);
  return swing;
}

// na tirolesa: chuta quem estiver no caminho
function crdAiZip(AI, M, F, O) {
  const e = crdHeldBy(M, F, 'tirolesa');
  if (!e || F.sf < CRD_AI.letGo) return 0;
  const ahead = (O.x - F.x) * e.dir;
  if (ahead > CRD_AI.kick[0] && ahead < CRD_AI.kick[1] && Math.abs(O.y - F.y) < 170) {
    if (AI.cfg.iq || aiRand(AI) < 0.08) return (M.frame & 1) ? 0 : IN.KICK;
  }
  return 0;
}

// quadros até o peso chegar nela (a física do peso rodada adiante, sem golpes; ela parada), ou -1
function crdAiPredict(e, F) {
  let th = e.th, w = e.w;
  const box = crdBodyBox(F);
  for (let k = 1; k <= CRD_AI.horizon; k++) {
    w += (-(CRD_G / e.L) * Math.sin(th) - CRD_PENDULO.damp * w) * DT;
    th += w * DT;
    if (Math.abs(w) * e.L < CRD_PENDULO.hitV) continue;
    if (crdCircleBox(e.px + e.L * Math.sin(th), e.py + e.L * Math.cos(th), e.r, box)) return k;
  }
  return -1;
}

// o peso vindo nela: pula por cima na hora certa (no ar ela passa por cima dele), espera parada até a hora
// (sem começar golpe longo) ou, sem tempo, defende
function crdAiDodge(AI, M, F) {
  for (const e of M.crdS.list) {
    if (e.type !== 'pendulo') continue;
    const k = crdAiPredict(e, F);
    if (k < 0) continue;
    const key = e.n * 4 + M.crdS.list.indexOf(e) * 1000 + (e.w > 0 ? 1 : 2);
    if (AI.crdDodgeKey !== key) { AI.crdDodgeKey = key; AI.crdDodgeGo = aiRand(AI) < 0.3 + AI.cfg.iq * 0.65; }
    if (!AI.crdDodgeGo) return undefined;
    AI.combo = null;
    if (k >= CRD_AI.jumpT[0] && k <= CRD_AI.jumpT[1]) { AI.plan = [{ bits: IN.UP, n: 3 }]; AI.crdAirUntil = M.frame + CRD_AI.airQuiet; return IN.UP; }
    AI.plan = [];
    return k > CRD_AI.jumpT[1] ? 0 : IN.BLOCK;
  }
  return undefined;
}

// o peso parado entre ela e o rival, o rival dentro do arco: golpe forte no peso e recua (ele volta)
function crdAiStrike(AI, M, F, O) {
  for (const e of M.crdS.list) {
    if (e.type !== 'pendulo' || e.sCd > 0 || Math.abs(e.w) * e.L > CRD_AI.strikeSlow) continue;
    const [bx] = crdBob(e);
    const dx = bx - F.x, side = sgn(dx);
    if (side !== F.face || (O.x - bx) * side < 20 || Math.abs(O.x - bx) > e.L * 0.75 || O.y < -150) continue;
    if (Math.abs(dx) > CRD_AI.strikeMax + 140) continue;
    const key = e.n * 2 + F.slot + M.crdS.list.indexOf(e) * 1000;
    if (AI.crdStrikeKey !== key) { AI.crdStrikeKey = key; AI.crdStrikeGo = aiRand(AI) < 0.25 + AI.cfg.iq * 0.6; }
    if (!AI.crdStrikeGo) return undefined;
    const fwd = side > 0 ? IN.RIGHT : IN.LEFT, back = side > 0 ? IN.LEFT : IN.RIGHT;
    if (Math.abs(dx) > CRD_AI.strikeMax) return fwd;
    if (Math.abs(dx) < CRD_AI.strikeMin) return back;
    AI.plan = [{ bits: IN.HEAVY, n: 2 }, { bits: 0, n: 14 }, { bits: back, n: 26 }];
    return IN.HEAVY;
  }
  return undefined;
}

// x do cabo da tirolesa que a mão alcança no alto de um pulo simples
function crdAiZipX(F, e) {
  const s = statsOf(F);
  const reach = -(crdHand(F) + s.jumpV * s.jumpV / (2 * s.gravity) * 0.8) - CRD_TIROLESA.grip;
  const u = clamp((reach - e.hy) / (e.uy * e.len), 0.04, e.stopU - 0.12);
  return crdCable(e, u)[0];
}

// pega a corda (fugir ou atacar por cima) ou a tirolesa (rival lá embaixo): anda até o ponto e pula segurando ↑
function crdAiUse(AI, M, F, O, dist) {
  const key = Math.floor(M.frame / CRD_AI.every);
  for (const e of M.crdS.list) {
    if (e.holder >= 0 || e.cd[F.slot] > 0) continue;
    let tx = null;
    if (e.type === 'corda' && e.st === 0 && Math.abs(F.x - e.ax) < CRD_AI.ropeNear && dist < CRD_AI.ropeOpp) tx = e.ax;
    if (e.type === 'tirolesa') {
      const gx = crdAiZipX(F, e);
      if (Math.abs(F.x - gx) < CRD_AI.zipNear && (O.x - gx) * e.dir > CRD_AI.zipDown) tx = gx;
    }
    if (tx === null) continue;
    const k = key * 16 + M.crdS.list.indexOf(e);
    if (AI.crdUseKey !== k) { AI.crdUseKey = k; AI.crdUseGo = aiRand(AI) < 0.12 + AI.cfg.iq * 0.25; }
    if (!AI.crdUseGo) continue;
    const toward = (G, X) => (Math.abs(X - G.x) > 16 ? (X > G.x ? IN.RIGHT : IN.LEFT) : 0);
    if (Math.abs(F.x - tx) > 90) return toward(F, tx);
    AI.combo = null;
    AI.plan = [{ bits: Ff => IN.UP | toward(Ff, tx), n: 42 }];
    return IN.UP | toward(F, tx);
  }
  return undefined;
}

function crdAi(AI, M, F, O, dist) {
  if (!M.crdS) return undefined;
  if (F.st === 'rope') { AI.plan = []; AI.combo = null; return crdAiRope(AI, M, F, O); }
  if (F.st === 'zip') { AI.plan = []; AI.combo = null; return crdAiZip(AI, M, F, O); }
  // no ar por cima do peso: nada de dash nem golpe que a jogue de volta no arco
  if (AI.crdAirUntil > M.frame && (F.st === 'air' || F.st === 'prejump')) { AI.plan = []; AI.combo = null; return 0; }
  if (AI.cfg.level < CRD_AI.level || !AI.cfg.iq || !aiFree(F) || F.y < -2) return undefined;
  const d = crdAiDodge(AI, M, F);
  if (d !== undefined) return d;
  if (AI.combo || AI.plan.length) return undefined;
  const s = crdAiStrike(AI, M, F, O);
  if (s !== undefined) return s;
  return crdAiUse(AI, M, F, O, dist);
}
