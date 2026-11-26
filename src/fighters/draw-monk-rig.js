// Monge da Gravidade: aparelho físico (só apresentação).
//  - MALA DE CHUMBO: doze contas do tamanho de um punho (raio 7) num PhysRope de 12 nós, preso nas duas pontas: do
//    ombro de trás, cruzando o peito em diagonal, até o quadril da frente (grav 3000, damp 0,985). O fio é pesado: as
//    contas assentam rápido e batem umas nas outras no tranco.
//  - A PONTA SOLTA (5 nós, 46 u) termina no FERRO DO TEMPLO: com pl 0 ela pende do quadril da frente e o ferro balança
//    pela física; com pl > 0,5 a mão segura a ponta e a corda vai da mão até S.sigil (o ferro bate em arco).
//  - A saia pesada, a aba da kasaya, as mangas e as pontas da faixa são look.cloth (física do pano); os pesos de chumbo
//    da barra da saia freiam o balanço (o desenho é do draw-monk.js).
//  - Os olhos: quase fechados; abrem no Tombo (evento grvTopple) e na vitória (aux da pose).
'use strict';

const GRV_MALA_N = 12, GRV_TAIL_N = 6, GRV_TAIL_LEN = 46, GRV_BEAD_R = 7;
const GRV_INK = '#0c0b10', GRV_AMA = '#c2337a', GRV_AMA_DEEP = '#7a1d4c', GRV_AMA_RGB = '194,51,122', GRV_GLOW_RGB = '255,140,200';
const GRV_LEAD_RGB = '74,72,86', GRV_IRON_C = '#24252b', GRV_IRON_HI = '#a3a9b6', GRV_BRASS = '#d2a64a';

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function grvFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// um ponto no tronco: a ao longo do eixo (do quadril), b para a frente (largura)
const grvAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
// as pontas do mala no corpo: o ombro de trás e o quadril da frente
function grvMalaEnds(S, fr) {
  const tw = S.R.tw, T = fr.T;
  return [grvAt(S, fr, T * 0.9, -tw * 0.42), grvAt(S, fr, T * 0.06, tw * 0.5)];
}
const grvFinite = p => Number.isFinite(p[0]) && Number.isFinite(p[1]);

function grvAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, jolt: 0, eye: 0, clack: 0, ironSpin: 0, ironV: 0, held: 0,
    mala: new PhysRope(GRV_MALA_N, 150, { grav: 3000, damp: 0.985, floor: 0 }),
    tail: new PhysRope(GRV_TAIL_N, GRV_TAIL_LEN, { grav: 3000, damp: 0.985, floor: 0 }),
    iron: [0, 0], ironA: 0, plant: null, clothResets: 0, ropeResets: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = grvFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; ex.clack *= 0.86; if (ex.eye > 0) ex.eye--; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    grvStepMala(ex, S, s, fr, live);
    grvSigil(S, T);
    grvStepTail(ex, S, s, fr, live);
    // rede de segurança: pano ou corda que perdeu a forma (valor não finito ou longe demais) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !grvClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: as contas batem, o ferro chicoteia e a saia pesada balança (pouco: ela é de chumbo)
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    if (ex.S) {
      const c = [lerp(ex.S.hip[0], ex.S.neck[0], 0.5), lerp(ex.S.hip[1], ex.S.neck[1], 0.5)];
      ex.mala.kick(c[0], c[1], d * m * 0.6, -m * 0.3, 140);
      ex.tail.kick(ex.S.hip[0], ex.S.hip[1], d * m, -m * 0.5, 160);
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
    ex.clack = Math.min(1, v / 1400);
  };
  return ex;
}

// o mala no peito: preso no ombro de trás e no quadril da frente; o comprimento sobra um pouco (ele pende em arco)
function grvStepMala(ex, S, s, fr, live) {
  const [a, b] = grvMalaEnds(S, fr);
  if (!grvFinite(a) || !grvFinite(b)) return;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  ex.mala.seg = Math.max(4, L * 1.12 / (GRV_MALA_N - 1));
  ex.mala.step(a, b, live);
  if (!ex.mala.pts.every(grvFinite)) { ex.mala.ready = false; ex.ropeResets++; ex.mala.step(a, b, false); }
}
// o esqueleto desenhado (do corpo físico) não traz a junta do sigilo: ela vem da pose resolvida (T), presa à mão
// desenhada pelo mesmo vetor mão → sigilo
function grvSigil(S, T) {
  if (!T || !T.sigil || !T.hF || !S.hF || !(S.P[PX.pl] > 0.5)) { S.sigil = null; return; }
  const p = [S.hF[0] + T.sigil[0] - T.hF[0], S.hF[1] + T.sigil[1] - T.hF[1]];
  S.sigil = grvFinite(p) ? p : null;
}
// a ponta solta e o ferro: presa no quadril (pl 0) ou esticada da mão até o sigilo (pl > 0,5)
function grvStepTail(ex, S, s, fr, live) {
  const hip = grvMalaEnds(S, fr)[1];
  // no supremo o ferro fica cravado no chão (ex.plant, posto pelo evento grvXSetup) e a corda vai da mão até ele
  const F = ex.F, plant = ex.plant && F && F.st === 'cine' ? ex.plant : null;
  if (ex.plant && F && F.st !== 'cine') ex.plant = null;
  const held = !!plant || !!(S.sigil && S.P[PX.pl] > 0.5);
  ex.held += ((held ? 1 : 0) - ex.held) * 0.5;
  const a = held ? S.hF : hip, b = plant || (held ? S.sigil : null);
  if (!grvFinite(a) || (b && !grvFinite(b))) return;
  if (held) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    ex.tail.seg = Math.max(3, L / (GRV_TAIL_N - 1));
  } else ex.tail.seg += (GRV_TAIL_LEN * s / (GRV_TAIL_N - 1) - ex.tail.seg) * 0.35;
  const px = ex.iron[0], py = ex.iron[1];
  ex.tail.step(a, b, live);
  const P = ex.tail.pts;
  if (!P.every(grvFinite)) { ex.tail.ready = false; ex.ropeResets++; ex.tail.step(a, b, false); }
  const tip = P[GRV_TAIL_N - 1], pre = P[GRV_TAIL_N - 2];
  ex.iron[0] = tip[0]; ex.iron[1] = tip[1];
  // o ferro pende do fio: o ângulo segue o último trecho; no golpe, gira um pouco com a velocidade
  const ang = plant ? 0 : Math.atan2(tip[1] - pre[1], tip[0] - pre[0]) - Math.PI / 2;
  if (live) {
    const v = Math.hypot(tip[0] - px, tip[1] - py) / DT;
    ex.ironV += (v - ex.ironV) * 0.3;
    ex.ironSpin += (Math.sin(ex.t * 0.07) * 0.05 + clamp(ex.ironV / 2000, 0, 1) * 0.4 - ex.ironSpin) * 0.2;
  }
  ex.ironA = Number.isFinite(ang) ? ang : 0;
}
// medido em relação à fixação do próprio pano
function grvClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
