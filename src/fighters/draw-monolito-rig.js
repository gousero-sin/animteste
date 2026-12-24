// Monge Feiticeiro da Gravidade: aparelho físico (só apresentação).
//  - MALA DE PEDRA: doze contas num PhysRope de 12 nós, preso do ombro de trás, cruzando o peito, até o quadril da frente
//    (grav 3000, damp 0,985). Nove são de basalto; as três CONTAS-MESTRAS (nós 3, 6 e 9) são de arenito, maiores, com o
//    glifo 磐. Cada laje no palco é uma conta-mestra fora do mala: o nó fica vazio (só o fio) enquanto ela existe.
//  - A PONTA SOLTA (4 nós, 40 u) pende do quadril da frente e termina no SINETE: uma estela pequena de pedra.
//  - DOIS TALISMÃS de papel (PhysRope de 4 nós, 34 u cada) pendem da frente da faixa; o desenho estica um papel ao longo
//    de cada corda (o comprimento é o da corda: não estica).
//  - A AURA: seis seixos em órbita achatada na cintura (OrbitSwarm); correm mais rápido e abrem quando ele conjura.
//  - A PEDRA DA PALMA: um seixo que flutua um palmo acima da palma da frente, numa mola; com pl > 0,5 (golpe) ela vai
//    para o ponto do feitiço (S.sigil).
//  - Os olhos: quase fechados; abrem na Queda e na vitória (aux da pose).
'use strict';

const MLT_MALA_N = 12, MLT_TAIL_N = 4, MLT_TAIL_LEN = 40, MLT_BEAD_R = 7, MLT_MASTER_R = 11.5;
const MLT_MASTER_IDX = [3, 6, 9];
const MLT_TALI_N = 4, MLT_TALI_LEN = 42, MLT_PEBBLES = 8;
const MLT_INK = '#0c0b10', MLT_AMA = '#c2337a', MLT_AMA_DEEP = '#7a1d4c', MLT_AMA_RGB = '194,51,122', MLT_GLOW_RGB = '255,140,200';
const MLT_STONE_RGB = '141,132,120', MLT_SAND_RGB = '180,154,118';

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function mltFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// um ponto no tronco: a ao longo do eixo (do quadril), b para a frente (largura)
const mltAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
function mltMalaEnds(S, fr) {
  const tw = S.R.tw, T = fr.T;
  return [mltAt(S, fr, T * 0.9, -tw * 0.42), mltAt(S, fr, T * 0.06, tw * 0.5)];
}
const mltFinite = p => !!p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
// quantas contas-mestras estão fora do mala (as lajes do dono no palco); no Puppet, nenhuma
function mltBeadsOut(F) {
  const M = typeof G !== 'undefined' && G && G.M ? G.M : null;
  if (!M || !F || !M.fighters || M.fighters[F.slot] !== F || !M.projectiles) return 0;
  let n = 0;
  for (const P of M.projectiles) if (!P.dead && (P.type === 'mltLaje' || P.type === 'mltLajeP') && (P.o && P.o.by !== undefined ? P.o.by : P.owner) === F.slot) n++;
  return Math.min(3, n);
}

function mltAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, jolt: 0, eye: 0, clack: 0, cast: 0, out: 0,
    mala: new PhysRope(MLT_MALA_N, 150, { grav: 3000, damp: 0.985, floor: 0 }),
    tail: new PhysRope(MLT_TAIL_N, MLT_TAIL_LEN, { grav: 3000, damp: 0.985, floor: 0 }),
    tali: [new PhysRope(MLT_TALI_N, MLT_TALI_LEN, { grav: 1600, damp: 0.97, floor: 0 }), new PhysRope(MLT_TALI_N, MLT_TALI_LEN, { grav: 1600, damp: 0.97, floor: 0 })],
    aura: new OrbitSwarm(MLT_PEBBLES, { radius: 82, flat: 0.3, speed: 0.9, hz: 2.2, zeta: 0.6 }), auraC: [0, 0],
    stone: [0, 0], stoneV: [0, 0], stoneOk: false, sealA: 0, clothResets: 0, ropeResets: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    // o pano não estica: depois de cada passo da física, cada fileira fica a no máximo 1,08 × o comprimento do trecho, e a
    // fixação guardada acompanha a fileira presa também no congelamento do impacto (sem tranco de aceleração na volta)
    for (const cl of view.cloths || []) if (!cl.mltTied) { const step = cl.step.bind(cl); cl.step = (...a) => { step(...a); mltClothTie(cl); if (cl.ready) { cl.ax = cl.x[0]; cl.ay = cl.y[0]; } }; cl.mltTied = true; }
    const s = S.R.s, fr = mltFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; ex.clack *= 0.86; if (ex.eye > 0) ex.eye--; ex.cast *= 0.93; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.out = mltBeadsOut(F);
    // troca de round (o corpo salta de lugar num quadro): as cordas recomeçam penduradas, sem um quadro esticado
    if (ex.hip0 && Math.hypot(S.hip[0] - ex.hip0[0], S.hip[1] - ex.hip0[1]) > MLT_JUMP) for (const r of [ex.mala, ex.tail, ...ex.tali]) r.ready = false;
    ex.hip0 = [S.hip[0], S.hip[1]];
    mltStepMala(ex, S, fr, live);
    mltSigil(S, T);
    mltStepTail(ex, S, s, fr, live);
    mltStepTalis(ex, S, s, fr, live);
    mltStepAura(ex, S, fr, live);
    mltStepStone(ex, S, s, live);
    // rede de segurança: pano ou corda que perdeu a forma volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !mltClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: as contas batem, o sinete chicoteia, os talismãs voam, os seixos abrem
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    if (ex.S) {
      const c = [lerp(ex.S.hip[0], ex.S.neck[0], 0.5), lerp(ex.S.hip[1], ex.S.neck[1], 0.5)];
      ex.mala.kick(c[0], c[1], d * m * 0.6, -m * 0.3, 140);
      ex.tail.kick(ex.S.hip[0], ex.S.hip[1], d * m, -m * 0.5, 160);
      for (const r of ex.tali) r.kick(ex.S.hip[0], ex.S.hip[1], d * m * 0.7, -m * 0.6, 160);
      ex.aura.kick(ex.S.hip[0], ex.S.hip[1], 120 + dmg);
    }
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.35, -m * 0.1);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    ex.clack = 1;
  };
  ex.recoil = () => { ex.clack = 1; };
  ex.land = (v) => {
    if (!ex.S) return;
    ex.mala.kick(ex.S.hip[0], ex.S.hip[1] - 60, 0, v * 0.25, 160);
    ex.tail.kick(ex.S.hip[0], ex.S.hip[1], 0, v * 0.3, 160);
    for (const r of ex.tali) r.kick(ex.S.hip[0], ex.S.hip[1], 0, v * 0.3, 160);
    ex.clack = Math.min(1, v / 1400);
  };
  // conjurou: os seixos abrem e correm, as marcas acendem
  ex.spell = (k = 1) => { ex.cast = Math.min(1.4, ex.cast + k); if (ex.S) ex.aura.kick(ex.S.hip[0], ex.S.hip[1] - 20, 60 * k); };
  return ex;
}

const MLT_JUMP = 120;
// o mala no peito: preso no ombro de trás e no quadril da frente; o comprimento sobra um pouco (pende em arco)
function mltStepMala(ex, S, fr, live) {
  const [a, b] = mltMalaEnds(S, fr);
  if (!mltFinite(a) || !mltFinite(b)) return;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  ex.mala.seg = Math.max(4, L * 1.12 / (MLT_MALA_N - 1));
  ex.mala.step(a, b, live);
  mltRopeTie(ex.mala, true);
  if (!ex.mala.pts.every(mltFinite)) { ex.mala.ready = false; ex.ropeResets++; ex.mala.step(a, b, false); }
}
// o ponto do feitiço vem da pose resolvida (T), preso à mão desenhada pelo mesmo vetor mão → sigilo
function mltSigil(S, T) {
  if (!T || !T.sigil || !T.hF || !S.hF || !(S.P[PX.pl] > 0.5)) { S.sigil = null; return; }
  const p = [S.hF[0] + T.sigil[0] - T.hF[0], S.hF[1] + T.sigil[1] - T.hF[1]];
  S.sigil = mltFinite(p) ? p : null;
}
// a ponta solta: pende do quadril da frente, com o sinete na ponta
function mltStepTail(ex, S, s, fr, live) {
  const hip = mltMalaEnds(S, fr)[1];
  if (!mltFinite(hip)) return;
  ex.tail.seg += (MLT_TAIL_LEN * s / (MLT_TAIL_N - 1) - ex.tail.seg) * 0.35;
  ex.tail.step(hip, null, live);
  mltRopeTie(ex.tail, false);
  const P = ex.tail.pts;
  if (!P.every(mltFinite)) { ex.tail.ready = false; ex.ropeResets++; ex.tail.step(hip, null, false); return; }
  const tip = P[MLT_TAIL_N - 1], pre = P[MLT_TAIL_N - 2], a = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]) - Math.PI / 2;
  ex.sealA = Number.isFinite(a) ? a : 0;
}
// os talismãs: dois pontos na frente da faixa, um palmo um do outro
function mltTaliAnchors(S, fr) {
  const tw = S.R.tw * 1.08;
  return [mltAt(S, fr, 2 * S.R.s, tw * 0.34), mltAt(S, fr, 0, tw * 0.62)];
}
function mltStepTalis(ex, S, s, fr, live) {
  const A = mltTaliAnchors(S, fr);
  for (let i = 0; i < 2; i++) {
    const r = ex.tali[i];
    if (!mltFinite(A[i])) continue;
    r.seg = MLT_TALI_LEN * s * (i ? 0.86 : 1) / (MLT_TALI_N - 1);
    r.step(A[i], null, live);
    mltRopeTie(r, false);
    if (!r.pts.every(mltFinite)) { r.ready = false; ex.ropeResets++; r.step(A[i], null, false); }
  }
}
// a aura de seixos: um anel em volta do peito, como o anel de um planeta; conjurando, abre e corre
function mltStepAura(ex, S, fr, live) {
  const c = mltAt(S, fr, fr.T * 0.58, 0);
  if (!mltFinite(c)) return;
  ex.auraC = c;
  ex.aura.speed = 0.9 + ex.cast * 2.4 + ex.heat * 0.8;
  ex.aura.radius = (82 + ex.cast * 22) * S.R.s;
  ex.aura.step(c[0], c[1], ex.t / 60, live);
  for (const q of ex.aura.items) if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) { ex.aura.ready = false; ex.ropeResets++; break; }
}
// a pedra da palma: um palmo acima da palma da frente, com uma mola; no golpe, no ponto do feitiço
function mltStepStone(ex, S, s, live) {
  if (!mltFinite(S.hF)) return;
  const bob = Math.sin(ex.t * 0.07) * 3 * s;
  const tgt = S.sigil ? S.sigil : [S.hF[0] + 2 * s, S.hF[1] - 28 * s + bob];
  if (!ex.stoneOk) { ex.stone = tgt.slice(); ex.stoneV = [0, 0]; ex.stoneOk = true; }
  if (!live) return;
  const k = S.sigil ? 0.6 : 0.3;
  ex.stoneV[0] = ex.stoneV[0] * 0.55 + (tgt[0] - ex.stone[0]) * k;
  ex.stoneV[1] = ex.stoneV[1] * 0.55 + (tgt[1] - ex.stone[1]) * k;
  ex.stone[0] += ex.stoneV[0]; ex.stone[1] += ex.stoneV[1];
  if (!mltFinite(ex.stone) || Math.hypot(ex.stone[0] - tgt[0], ex.stone[1] - tgt[1]) > 300) { ex.stone = tgt.slice(); ex.stoneV = [0, 0]; }
}
// a corda não estica: cada trecho fica a no máximo 1,05 × o comprimento dele, da ponta presa para a solta (e, presa nas
// duas, também de volta); o ponto puxado leva junto a posição anterior (a velocidade dele não muda)
function mltRopeTie(r, both) {
  if (!r.ready) return;
  const P = r.pts, O = r.old, n = P.length, L = r.seg * 1.05;
  const pull = (i, j) => {
    const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy);
    if (!(d > L)) return;
    const k = (d - L) / d, mx = dx * k, my = dy * k;
    P[i][0] -= mx; P[i][1] -= my; O[i][0] -= mx; O[i][1] -= my;
  };
  for (let pass = 0; pass < (both ? 3 : 1); pass++) {
    for (let i = 1; i < (both ? n - 1 : n); i++) pull(i, i - 1);
    if (both) for (let i = n - 2; i >= 1; i--) pull(i, i + 1);
  }
}
// o pano não estica: cada ponto fica a no máximo 1,08 × o trecho do ponto de cima da mesma coluna
function mltClothTie(cl) {
  if (!cl.ready) return;
  const L = cl.segH * (cl.k || 1) * 1.08;
  for (let c = 0; c < cl.cols; c++) {
    for (let r = 1; r < cl.rows; r++) {
      const i = cl.idx(c, r), j = cl.idx(c, r - 1), dx = cl.x[i] - cl.x[j], dy = cl.y[i] - cl.y[j], d = Math.hypot(dx, dy);
      if (!(d > L)) continue;
      const k = (d - L) / d, mx = dx * k, my = dy * k;
      cl.x[i] -= mx; cl.y[i] -= my; cl.px[i] -= mx; cl.py[i] -= my;
    }
  }
}
// medido em relação à fixação do próprio pano
function mltClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
