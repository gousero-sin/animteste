// Cordas, tirolesa e pêndulos (simulação pura e determinística, prefixo `crd`). Fase 2 do mapa
// (docs/cenarios-update/mapa-dinamicas.md §2.1 e §2.9):
//  - corda pendurada (cordame do Convés, cipó do Bambuzal, corrente do guindaste da Fundição, corda que rompe no
//    Abismo): no ar, segurando ↑ (ou pulo) e encostando as mãos nela, o lutador agarra e entra no estado `rope`, no molde
//    do `wall`. ←/→ balança (a corda é um pêndulo só de números), ↓ escorrega, o pulo solta com a velocidade do balanço
//    e um impulso, o golpe solta e já sai como golpe aéreo (não há golpe "da corda": quem solta vai para `air`).
//    Levar golpe solta. Pendurado tempo demais, a mão cansa e solta;
//  - tirolesa (varal diagonal do Mercado, cabo entre os beirais dos Telhados): agarra o cabo do mesmo jeito (estado
//    `zip`) e desce até a ponta baixa; o golpe no caminho sai com o dobro do empurrão;
//  - peso no pêndulo (âncora do Convés, gancho da Fundição, sino do Templo): golpe, item ou projétil no peso dá
//    impulso; rápido, ele acerta quem estiver no arco (os dois lados, quem bateu também).
// Zonas em src/palco/cordas.js (crdZonas), à parte das fichas do Bastidor. Só rodam com opts.fixtures (chave Regras de
// palco). As regras de sempre: dano pequeno com piso de 1 de vida (fixHurt), nada mexe em quem está em combo,
// agarrado ou em cinemática (FIX_SKIP), igual para os dois lados, sem sorteio. Estado em M.crdS: só números e textos.
// Apresentação: src/fx/cordas.js (2D), src/fx/relevo-cordas.js (3D), src/audio/sfx-cordas.js; IA: src/ai/ai-cordas.js.
// Ver docs/COMBOS.md §4j (Cordas, tirolesa e pêndulos).
'use strict';

// gravidade dos pêndulos (corda e peso): período de ~3 s numa corda de 500
const CRD_G = 2000;
// corda: raio da pega, escorregar (↓), pega mínima, força do balanço (←/→), amortecimentos (com e sem gente),
// ângulo máximo, quadros pendurado até cansar, quadros sem reagarrar, quadros antes de poder soltar,
// fração do pulo no salto da corda, vida da corda que rompe e quadros para ela voltar
const CRD_CORDA = { grab: 36, slide: 180, minD: 70, pump: 1700, damp: 0.3, freeDamp: 0.9, maxTh: 1.15, hang: 300, regrab: 24, minHold: 6, jumpK: 0.62, life: 150, rearm: 600, vmax: 1150 };
// mão acima do pé no estado pendurado (rig de escala 1): ombro a -140 e o braço esticado para cima
const CRD_HAND = 204;
// tirolesa: a pega fica `grip` abaixo do cabo (guidão da roldana); aceleração da descida, atrito, velocidades,
// salto ao chegar, quadros sem reagarrar e volta da roldana (fração do cabo por segundo)
const CRD_TIROLESA = { grip: 40, accel: 2000, fric: 80, max: 950, start: 220, hop: 300, regrab: 30, back: 0.7, jumpK: 0.5 };
// peso: raio, velocidade mínima para machucar, dano, lançamento, impulso do golpe leve e do forte, espera entre
// golpes no peso, amortecimento, ângulo máximo, perda de velocidade ao acertar e espera por lutador
const CRD_PENDULO = { r: 50, hitV: 400, dmg: 8, chip: 2, launch: -520, push: 460, stun: 26, light: 460, heavy: 880, strikeCd: 18, damp: 0.25, maxTh: 1.3, lose: 0.55, cd: 40, wmax: 2.3 };
// golpe saindo da tirolesa: o empurrão dobra nos quadros seguintes ao salto
const CRD_BOOST = { t: 26, k: 2, max: 1800 };
const CRD_TYPES = new Set(['corda', 'tirolesa', 'pendulo']);
// zonas por cenário (src/palco/cordas.js); validadas pelo palZone do Bastidor quando ele está carregado
const CRD_ZONES = {};

function crdZonas(id, zones) {
  const list = (zones || []).map((z, i) => (typeof palZone === 'function' ? palZone(id, z, i) : Object.freeze({ ...z })));
  for (const z of list) {
    if (z.kind !== 'fixture' || !CRD_TYPES.has(z.type)) throw new Error(`cordas: cenário "${id}": zona com tipo "${z.type}" desconhecido`);
  }
  CRD_ZONES[id] = Object.freeze([...(CRD_ZONES[id] || []), ...list]);
  return CRD_ZONES[id];
}

function crdExtraZones(id) { return CRD_ZONES[id] || []; }

function crdNum(z, k, d) { return typeof z[k] === 'number' ? z[k] : d; }

function crdMake(z) {
  const base = { type: z.type, look: z.look || z.type, x0: z.x0, x1: z.x1, n: 0, holder: -1, cd: [0, 0] };
  const cx = (z.x0 + z.x1) / 2;
  if (z.type === 'corda') {
    return { ...base, ax: cx, ay: crdNum(z, 'ay', -720), L: crdNum(z, 'L', 420), th: 0, w: 0, d: 0, t: 0,
      brk: z.breaks ? 1 : 0, life: crdNum(z, 'life', CRD_CORDA.life), st: 0, rt: 0 };
  }
  if (z.type === 'tirolesa') {
    const hx = crdNum(z, 'hx', z.x0), hy = crdNum(z, 'hy', -560), lx = crdNum(z, 'lx', z.x1), ly = crdNum(z, 'ly', 0);
    const dx = lx - hx, dy = ly - hy, len = Math.hypot(dx, dy);
    const stopY = crdNum(z, 'stopY', -220);
    return { ...base, hx, hy, lx, ly, len, ux: dx / len, uy: dy / len, dir: dx > 0 ? 1 : -1,
      stopU: clamp((stopY - hy) / dy, 0.1, 0.98), u: 0, s: 0 };
  }
  return { ...base, px: cx, py: crdNum(z, 'py', -660), L: crdNum(z, 'L', 500), r: crdNum(z, 'r', CRD_PENDULO.r), th: 0, w: 0,
    sCd: 0, hitCd: [0, 0], by: -1 };
}

function crdInit(M) {
  M.crdS = null;
  const o = M.opts || {};
  if (!o.fixtures || !o.stage || o.props === false) return;
  const zones = crdExtraZones(o.stage);
  if (!zones.length) return;
  M.crdS = { list: zones.map(crdMake), boost: [0, 0] };
}

// ---------- geometria ----------
function crdLim() { return ARENA.half - ARENA.wallPad; }
// mão acima do pé, pelo tamanho do lutador
function crdHand(F) { return CRD_HAND * charOf(F).R.s * sizeOf(F); }
function crdBodyS(F) { return charOf(F).R.s * sizeOf(F); }
// ponto da pega (corda): a `d` da âncora, no ângulo th (y para baixo)
function crdGrip(e, d) { return [e.ax + d * Math.sin(e.th), e.ay + d * Math.cos(e.th)]; }
function crdEnd(e) { return crdGrip(e, e.L); }
// ponto do cabo da tirolesa numa fração u
function crdCable(e, u) { return [e.hx + e.ux * e.len * u, e.hy + e.uy * e.len * u]; }
// centro do peso do pêndulo
function crdBob(e) { return [e.px + e.L * Math.sin(e.th), e.py + e.L * Math.cos(e.th)]; }
// velocidade do ponto da pega (corda) a `d` da âncora
function crdGripVel(e, d) { return [e.w * d * Math.cos(e.th), -e.w * d * Math.sin(e.th)]; }

// distância de P ao segmento A→B: [distância, fração t]
function crdSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 > 0 ? clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1) : 0;
  return [Math.hypot(px - (ax + dx * t), py - (ay + dy * t)), t];
}

function crdFree(F) { return F.hp > 0 && !FIX_SKIP.has(F.st); }
// quem pode agarrar: no ar por vontade própria (pulo, dash no ar), segurando ↑ ou pulo, fora da espera
function crdCanGrab(M, F, e) {
  if (!crdFree(F) || (F.st !== 'air' && F.st !== 'airdash') || e.cd[F.slot] > 0) return false;
  if (M.crdS.list.some(g => g.holder === F.slot)) return false;
  return held(F, IN.UP | IN.JUMP);
}

function crdHeldBy(M, F, type) {
  const S = M.crdS;
  if (!S) return null;
  for (const e of S.list) if (e.holder === F.slot && e.type === type) return e;
  return null;
}

function crdEv(M, type, e, slot, x, y, o) {
  M.events.push(Object.assign({ type, slot: Math.max(0, slot), look: e.look, x, y, kind: e.type, i: M.crdS.list.indexOf(e) }, o));
}

// ---------- corda ----------
function crdCordaGrab(M, e) {
  let best = null, bestD = Infinity;
  const end = crdEnd(e);
  for (const F of M.fighters) {
    if (!crdCanGrab(M, F, e)) continue;
    const hy = F.y - crdHand(F);
    const [dist, t] = crdSegDist(F.x, hy, e.ax, e.ay, end[0], end[1]);
    if (dist > CRD_CORDA.grab || t * e.L < CRD_CORDA.minD) continue;
    // empate: a mais perto vence; empate exato alterna pelo quadro (nenhum lado tem preferência)
    if (dist < bestD - 1e-6 || (Math.abs(dist - bestD) <= 1e-6 && M.frame % 2 === F.slot)) { best = F; bestD = dist; }
  }
  if (!best) return;
  const F = best, hy = F.y - crdHand(F);
  // a corda vai até a mão: o ângulo passa a ser o da mão e a pega fica onde ela encostou
  const dx = F.x - e.ax, dy = Math.max(1, hy - e.ay);
  e.th = clamp(Math.atan2(dx, dy), -CRD_CORDA.maxTh, CRD_CORDA.maxTh);
  e.d = clamp(Math.hypot(dx, dy), CRD_CORDA.minD, e.L);
  // o embalo do pulo vira balanço (só a parte que corre em volta da âncora)
  const vt = F.vx * Math.cos(e.th) - F.vy * Math.sin(e.th);
  e.w = clamp(e.w * 0.3 + vt / e.d * 0.8, -3, 3);
  e.holder = F.slot; e.t = 0; e.n++;
  consume(M, F, IN.UP | IN.JUMP);
  F.vx = 0; F.vy = 0; F.airDash = 0; F.mv = null;
  go(F, 'rope', 'ropeHang');
  crdPlace(M, e, F);
  crdEv(M, 'crdGrab', e, F.slot, F.x, F.y - crdHand(F), { d: Math.round(e.d) });
}

// põe o lutador pendurado na pega (os pés a crdHand abaixo da mão)
function crdPlace(M, e, F) {
  const lim = crdLim();
  let [gx, gy] = crdGrip(e, e.d);
  if (Math.abs(gx) > lim) {
    // a parede segura o balanço
    const side = sgn(gx);
    e.th = Math.asin(clamp((side * lim - e.ax) / e.d, -1, 1));
    if (e.w * side > 0) e.w = 0;
    [gx, gy] = crdGrip(e, e.d);
  }
  F.x = clamp(gx, -lim, lim);
  F.y = Math.min(gy + crdHand(F), -2);
}

// solta: how = 'jump' (pulo, com impulso), 'attack' (golpe aéreo saindo), 'drop' (escorregou até o fim),
// 'tired' (cansou), 'snap' (a corda rompeu), 'end' (o lutador saiu da luta: fim de round)
function crdRopeRelease(M, e, F, how) {
  const [vx, vy] = crdGripVel(e, e.d);
  const V = CRD_CORDA.vmax;
  e.holder = -1; e.cd[F.slot] = CRD_CORDA.regrab; e.t = 0;
  F.vx = clamp(vx, -V, V); F.vy = clamp(vy, -V, V);
  F.jumps = 1; F.airDash = 0;
  if (how === 'jump') {
    const s = statsOf(F);
    const dir = held(F, IN.LEFT) ? -1 : held(F, IN.RIGHT) ? 1 : 0;
    F.vy = Math.min(F.vy, 0) - s.jumpV * CRD_CORDA.jumpK;
    if (dir) F.vx = clamp(F.vx + dir * s.jumpX * 0.6, -V, V);
    go(F, 'air', 'jump');
  } else go(F, 'air', 'fall');
  // a corda sem o peso do lutador: o ângulo fica, a velocidade da ponta se divide pelo comprimento livre
  e.w = clamp(e.w * e.d / (e.L * 0.67), -3, 3);
  crdEv(M, 'crdRelease', e, F.slot, F.x, F.y - crdHand(F), { how, vx: Math.round(F.vx), vy: Math.round(F.vy) });
}

function crdSnap(M, e) {
  e.st = 1; e.rt = 0;
  const [x, y] = crdGrip(e, e.holder >= 0 ? e.d : e.L * 0.5);
  if (e.holder >= 0) crdRopeRelease(M, e, M.fighters[e.holder], 'snap');
  crdEv(M, 'crdSnap', e, -1, x, y, { th: e.th });
}

function crdCordaStep(M, e) {
  if (e.st === 1) {
    if (++e.rt >= CRD_CORDA.rearm) { e.st = 0; e.th = 0; e.w = 0; crdEv(M, 'crdMend', e, -1, e.ax, e.ay); }
    return;
  }
  if (e.holder >= 0) {
    const F = M.fighters[e.holder];
    // levou golpe, foi agarrado, cinemática...: a mão abre (a corda leva um tranco para o lado do golpe)
    if (F.st !== 'rope') {
      e.holder = -1; e.cd[F.slot] = CRD_CORDA.regrab; e.t = 0;
      e.w = clamp(e.w * e.d / (e.L * 0.67) + sgn(F.vx) * 0.6, -3, 3);
      crdEv(M, 'crdDrop', e, F.slot, F.x, F.y, { st: F.st });
    }
  }
  const on = e.holder >= 0;
  const Lp = on ? e.d : e.L * 0.67;
  e.w += (-(CRD_G / Lp) * Math.sin(e.th) - (on ? CRD_CORDA.damp : CRD_CORDA.freeDamp) * e.w) * DT;
  e.th += e.w * DT;
  if (Math.abs(e.th) > CRD_CORDA.maxTh) { e.th = sgn(e.th) * CRD_CORDA.maxTh; e.w *= -0.25; }
  if (on) {
    const F = M.fighters[e.holder];
    e.t++;
    crdPlace(M, e, F);
    if (e.brk && e.t >= e.life) { crdSnap(M, e); return; }
    if (e.t >= CRD_CORDA.hang) { crdRopeRelease(M, e, F, 'tired'); return; }
    // pés no chão (corda baixa, lutador grande escorregando): solta de pé
    if (crdGrip(e, e.d)[1] + crdHand(F) >= -2) { crdRopeRelease(M, e, F, 'drop'); return; }
  } else crdCordaGrab(M, e);
  // a corda que rompe também arrebenta com golpe forte nela (o lutador que estiver nela cai junto)
  if (e.brk) {
    const s = crdStruckRope(M, e);
    if (s && s.power >= 1) crdSnap(M, e);
  }
}

// estado do lutador na corda
ST.rope = (M, F, O) => {
  const e = crdHeldBy(M, F, 'corda');
  F.vx = 0; F.vy = 0;
  if (!e) { go(F, 'air', 'fall'); return; }
  if (M.phase !== 'fight') { crdRopeRelease(M, e, F, 'end'); return; }
  faceOpponent(F, O);
  if (F.sf > CRD_CORDA.minHold) {
    if (pressed(M, F, IN.UP | IN.JUMP, 3)) { crdRopeRelease(M, e, F, 'jump'); return; }
    const r = moveInput(M, F, true);
    if (r && charOf(F).moves[r.id].air) { crdRopeRelease(M, e, F, 'attack'); startMove(M, F, r.id, r.mask, r.k); return; }
  }
  // ←/→ embala a corda (a força vale na direção do arco); ↓ escorrega até a ponta e solta
  const dir = held(F, IN.RIGHT) ? 1 : held(F, IN.LEFT) ? -1 : 0;
  if (dir) e.w += dir * CRD_CORDA.pump * Math.cos(e.th) / e.d * DT;
  if (held(F, IN.DOWN)) {
    e.d += CRD_CORDA.slide * DT;
    if (e.d >= e.L) { e.d = e.L; crdRopeRelease(M, e, F, 'drop'); return; }
  }
  // pernas seguem o balanço: indo para a frente, elas vêm atrás; voltando, vão à frente
  const vx = e.w * Math.cos(e.th);
  const a = Math.abs(vx) < 0.35 ? 'ropeHang' : (vx * F.face > 0 ? 'ropeSwingF' : 'ropeSwingB');
  if (F.anim !== a) playAnim(F, a);
};

// ---------- tirolesa ----------
function crdZipGrab(M, e) {
  let best = null, bestD = Infinity, bestT = 0;
  const [sx, sy] = crdCable(e, e.stopU);
  for (const F of M.fighters) {
    if (!crdCanGrab(M, F, e)) continue;
    // a mão pega o guidão, que corre `grip` abaixo do cabo
    const hy = F.y - crdHand(F) - CRD_TIROLESA.grip;
    const [dist, t] = crdSegDist(F.x, hy, e.hx, e.hy, sx, sy);
    if (dist > CRD_CORDA.grab || t * e.stopU > e.stopU - 0.03) continue;
    if (dist < bestD - 1e-6 || (Math.abs(dist - bestD) <= 1e-6 && M.frame % 2 === F.slot)) { best = F; bestD = dist; bestT = t; }
  }
  if (!best) return;
  const F = best;
  e.u = bestT * e.stopU;
  e.s = Math.max(CRD_TIROLESA.start, F.vx * e.ux + F.vy * e.uy);
  e.holder = F.slot; e.n++;
  consume(M, F, IN.UP | IN.JUMP);
  F.vx = 0; F.vy = 0; F.airDash = 0; F.mv = null;
  F.face = e.dir;
  go(F, 'zip', 'zipRide');
  crdZipPlace(M, e, F);
  crdEv(M, 'crdZipOn', e, F.slot, F.x, F.y - crdHand(F), { u: e.u });
}

function crdZipPlace(M, e, F) {
  const [gx, gy] = crdCable(e, e.u);
  F.x = clamp(gx, -crdLim(), crdLim());
  F.y = Math.min(gy + CRD_TIROLESA.grip + crdHand(F), -2);
}

// how: 'end' (chegou ao batente ou os pés tocaram o chão), 'jump', 'attack', 'drop' (↓), 'out' (fim de round)
function crdZipRelease(M, e, F, how) {
  const s = e.s;
  e.holder = -1; e.cd[F.slot] = CRD_TIROLESA.regrab;
  F.vx = s * e.ux; F.vy = s * e.uy;
  F.jumps = 1; F.airDash = 0;
  if (how === 'end') F.vy = Math.min(F.vy, 0) - CRD_TIROLESA.hop;
  if (how === 'jump') F.vy = Math.min(F.vy, 0) - statsOf(F).jumpV * CRD_TIROLESA.jumpK;
  if (how === 'attack') M.crdS.boost[F.slot] = CRD_BOOST.t;
  go(F, 'air', how === 'jump' || how === 'end' ? 'jump' : 'fall');
  crdEv(M, 'crdZipOff', e, F.slot, F.x, F.y - crdHand(F), { how, s: Math.round(s) });
}

function crdZipStep(M, e) {
  if (e.holder >= 0) {
    const F = M.fighters[e.holder];
    if (F.st !== 'zip') {
      e.holder = -1; e.cd[F.slot] = CRD_TIROLESA.regrab;
      crdEv(M, 'crdDrop', e, F.slot, F.x, F.y, { st: F.st });
    }
  }
  if (e.holder < 0) {
    // a roldana volta sozinha para a ponta de cima
    if (e.u > 0) e.u = Math.max(0, e.u - CRD_TIROLESA.back * DT);
    e.s = 0;
    crdZipGrab(M, e);
    return;
  }
  const F = M.fighters[e.holder];
  e.s = Math.min(CRD_TIROLESA.max, e.s + (CRD_TIROLESA.accel * e.uy - CRD_TIROLESA.fric) * DT);
  e.s = Math.max(e.s, CRD_TIROLESA.start * 0.5);
  e.u += e.s * DT / e.len;
  const [, gy] = crdCable(e, Math.min(e.u, e.stopU));
  const feet = gy + CRD_TIROLESA.grip + crdHand(F);
  if (e.u >= e.stopU || feet >= -6) {
    e.u = Math.min(e.u, e.stopU);
    crdZipPlace(M, e, F);
    crdZipRelease(M, e, F, 'end');
    return;
  }
  crdZipPlace(M, e, F);
}

ST.zip = (M, F) => {
  const e = crdHeldBy(M, F, 'tirolesa');
  F.vx = 0; F.vy = 0;
  if (!e) { go(F, 'air', 'fall'); return; }
  if (M.phase !== 'fight') { crdZipRelease(M, e, F, 'out'); return; }
  F.face = e.dir;
  if (F.sf > CRD_CORDA.minHold) {
    if (pressed(M, F, IN.UP | IN.JUMP, 3)) { crdZipRelease(M, e, F, 'jump'); return; }
    const r = moveInput(M, F, true);
    if (r && charOf(F).moves[r.id].air) { crdZipRelease(M, e, F, 'attack'); startMove(M, F, r.id, r.mask, r.k); return; }
    if (held(F, IN.DOWN)) { crdZipRelease(M, e, F, 'drop'); return; }
  }
};

// golpe saindo da tirolesa: quem ele acertar nos quadros seguintes vai com o dobro do empurrão
function crdBoostStep(M) {
  const B = M.crdS.boost;
  for (const ev of M.events) {
    if (ev.type !== 'hit' || ev.proj || !(B[ev.slot] > 0)) continue;
    const D = M.fighters[ev.target];
    if (!D || D.st === 'ko') continue;
    D.vx = clamp(D.vx * CRD_BOOST.k, -CRD_BOOST.max, CRD_BOOST.max);
    B[ev.slot] = 0;
    const A = M.fighters[ev.slot];
    M.events.push({ type: 'crdZipKick', slot: ev.slot, look: 'tirolesa', x: D.x, y: D.y - 100, dir: sgn(D.vx) || A.face });
  }
  for (let s = 0; s < 2; s++) if (B[s] > 0) B[s]--;
}

// ---------- peso no pêndulo ----------
// quem bateu na caixa neste quadro: { slot, dir, power } (golpe ativo, item arremessado ou projétil) ou null
function crdStruck(M, box) {
  for (const A of M.fighters) {
    if (A.st !== 'attack') continue;
    const mv = moveOf(A);
    if (!mv || !mv.hits) continue;
    for (const h of mv.hits) {
      const k = A.mf - h.f;
      if (k < 0 || k >= h.n) continue;
      for (const b of h.boxes[k]) {
        if (!overlapBox(worldBox(A, b), box)) continue;
        const strong = h.big || (h.stop || 0) >= 7 || (h.dmg || 0) >= 14;
        return { slot: A.slot, dir: A.face, power: strong ? 1 : 0.55 };
      }
    }
  }
  for (const pr of M.props || []) {
    if (pr.dead || pr.thrownBy < 0 || pr.heldBy >= 0) continue;
    if (overlapBox(prpBox(pr), box)) return { slot: pr.thrownBy, dir: sgn(pr.vx) || 1, power: 0.8 };
  }
  for (const P of M.projectiles || []) {
    const def = typeof projDef === 'function' ? projDef(P) : null;
    if (P.dead || !def || def.solid || !P.vx) continue;
    if (P.x < box[0] || P.x > box[0] + box[2] || P.y < box[1] || P.y > box[1] + box[3]) continue;
    return { slot: P.owner, dir: sgn(P.vx), power: 0.7 };
  }
  return null;
}

// golpe na corda (só a que rompe): pontos ao longo dela dentro de algum golpe ativo
function crdStruckRope(M, e) {
  const n = 8;
  for (let i = 2; i <= n; i++) {
    const [x, y] = crdGrip(e, e.L * i / n);
    const s = crdStruck(M, [x - 10, y - 10, 20, 20]);
    if (s) return s;
  }
  return null;
}

function crdCircleBox(cx, cy, r, b) {
  const nx = clamp(cx, b[0], b[0] + b[2]), ny = clamp(cy, b[1], b[1] + b[3]);
  return (cx - nx) * (cx - nx) + (cy - ny) * (cy - ny) <= r * r;
}

function crdBodyBox(F) {
  const s = crdBodyS(F);
  return [F.x - 28 * s, F.y - 190 * s, 56 * s, 190 * s];
}

function crdPenduloStep(M, e) {
  for (let s = 0; s < 2; s++) if (e.hitCd[s] > 0) e.hitCd[s]--;
  let [bx, by] = crdBob(e);
  if (e.sCd > 0) e.sCd--;
  else {
    const s = crdStruck(M, [bx - e.r, by - e.r, e.r * 2, e.r * 2]);
    if (s) {
      const v = s.power >= 1 ? CRD_PENDULO.heavy : CRD_PENDULO.light * (s.power / 0.55);
      e.w = clamp(e.w + s.dir * v / e.L, -CRD_PENDULO.wmax, CRD_PENDULO.wmax);
      e.sCd = CRD_PENDULO.strikeCd; e.by = s.slot; e.n++;
      crdEv(M, 'crdStrike', e, s.slot, bx, by, { dir: s.dir, power: s.power });
    }
  }
  e.w += (-(CRD_G / e.L) * Math.sin(e.th) - CRD_PENDULO.damp * e.w) * DT;
  e.th += e.w * DT;
  if (Math.abs(e.th) > CRD_PENDULO.maxTh) { e.th = sgn(e.th) * CRD_PENDULO.maxTh; e.w *= -0.3; }
  [bx, by] = crdBob(e);
  const speed = Math.abs(e.w) * e.L;
  if (speed < CRD_PENDULO.hitV) return;
  const dir = sgn(e.w * Math.cos(e.th)) || sgn(e.w);
  for (const F of M.fighters) {
    if (e.hitCd[F.slot] > 0 || !crdCircleBox(bx, by, e.r, crdBodyBox(F))) continue;
    const r = fixReach(F);
    if (!r) continue;
    e.hitCd[F.slot] = CRD_PENDULO.cd;
    if (r === 2) {
      const k = Math.min(1.5, speed / 700);
      const dmg = fixHurt(F, Math.round(CRD_PENDULO.dmg * k));
      fixLaunch(F, dir * CRD_PENDULO.push * k, CRD_PENDULO.launch, CRD_PENDULO.stun);
      e.w *= CRD_PENDULO.lose;
      crdEv(M, 'crdSwingHit', e, F.slot, bx, by, { dmg, dir, by: e.by });
    } else {
      const dmg = fixHurt(F, CRD_PENDULO.chip);
      F.x = clamp(F.x + dir * 70, -crdLim(), crdLim());
      e.w *= 0.7;
      crdEv(M, 'crdSwingHit', e, F.slot, bx, by, { dmg, dir, block: true, by: e.by });
    }
  }
}

function crdStep(M) {
  const S = M.crdS;
  if (!S || M.phase !== 'fight') return;
  for (const e of S.list) {
    for (let s = 0; s < 2; s++) if (e.cd[s] > 0) e.cd[s]--;
    if (e.type === 'corda') crdCordaStep(M, e);
    else if (e.type === 'tirolesa') crdZipStep(M, e);
    else crdPenduloStep(M, e);
  }
  crdBoostStep(M);
}

// entra no começo de cada round e no fim de cada quadro de luta, depois dos elementos fixos (src/engine/fixos.js);
// sem a chave Regras de palco (ou sem o fixos.js no pacote) nada daqui roda
if (typeof fixturesInit === 'function') {
  const crdBaseInit = fixturesInit;
  fixturesInit = function (M) { crdBaseInit(M); crdInit(M); };
}
if (typeof fixturesStep === 'function') {
  const crdBaseStep = fixturesStep;
  fixturesStep = function (M) { crdBaseStep(M); crdStep(M); };
}

// ---------- poses: pendurado (corda), balançando para a frente e para trás, e na tirolesa ----------
// As mãos ficam juntas logo acima da cabeça (a mão a CRD_HAND do pé), o resto segue a postura de cada lutador
Object.assign(POSES, {
  crdHang: { rot: 0, hip: [0, -88], ln: 2, hd: -8, hF: [5, -63], hB: [-4, -63], fF: [7, -3], fB: [-7, 0], kF: -1, kB: -1, sF: 1, sB: 1 },
  crdSwingF: { rot: 0, hip: [-2, -88], ln: 8, hd: -4, hF: [5, -63], hB: [-4, -63], fF: [-16, -8], fB: [-28, -2] },
  crdSwingB: { rot: 0, hip: [2, -88], ln: -10, hd: -12, hF: [5, -63], hB: [-4, -63], fF: [32, -20], fB: [20, -10] },
  crdZip: { rot: 0, hip: [-2, -86], ln: -6, hd: -6, hF: [9, -63], hB: [-9, -63], fF: [36, -38], fB: [22, -26] },
});
Object.assign(GENERIC_ANIMS, {
  ropeHang: { k: [[0, { p: 'crdHang', sq: 0.94 }], [5, { p: 'crdHang', sq: 1 }, 'o'], [40, { p: 'crdHang', hd: -2, fF: [4, -6], fB: [-10, -2] }, 'sine'], [80, 'crdHang', 'sine']], loop: true, len: 80, blend: 4 },
  ropeSwingF: { k: [[0, 'crdHang'], [10, 'crdSwingF', 'sine'], [30, { p: 'crdSwingF', fF: [-12, -10] }, 'sine']], blend: 7 },
  ropeSwingB: { k: [[0, 'crdHang'], [10, 'crdSwingB', 'sine'], [30, { p: 'crdSwingB', fF: [36, -24] }, 'sine']], blend: 7 },
  zipRide: { k: [[0, { p: 'crdZip', sq: 0.92 }], [5, { p: 'crdZip', sq: 1 }, 'o'], [24, { p: 'crdZip', fF: [40, -44], hd: -10 }, 'sine'], [48, 'crdZip', 'sine']], loop: true, len: 48, blend: 3 },
});
