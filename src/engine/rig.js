// Rig do boneco: quadril, tronco, cabeça, braços e pernas com IK de dois ossos (de src/engine.js),
// agora com proporções por personagem e armas genéricas (arma longa e lâmina curta).
'use strict';

const RIG0 = { torso: 56, ua: 33, fa: 33, th: 46, sh: 46, hr: 22, lw: 16, tw: 18 };

function makeRig(o = {}) {
  const s = o.scale || 1;
  return {
    s,
    torso: RIG0.torso * s, ua: RIG0.ua * s, fa: RIG0.fa * s, th: RIG0.th * s, sh: RIG0.sh * s,
    hr: (o.hr || RIG0.hr) * s, lw: (o.lw || RIG0.lw) * s, tw: (o.tw || RIG0.tw) * s,
    weapon: o.weapon || null,
    spearLen: (o.spearLen || 0) * s,
    swordLen: (o.swordLen || 104) * s,
    // motor 2.0/3.0: massa do bastão (por ponta) e configuração livre da arma (ex.: marionete)
    staffMass: o.staffMass || 0.5,
    weaponCfg: o.weaponCfg || null,
  };
}

function ik(sx, sy, tx, ty, l1, l2, sign) {
  let dx = tx - sx, dy = ty - sy;
  let d = Math.hypot(dx, dy);
  if (d < 1e-4) { dx = 0; dy = 1; d = 1e-4; }
  const ux = dx / d, uy = dy / d;
  const max = l1 + l2;
  if (d >= max * 0.999) {
    const r = l1 / max;
    return [sx + dx * r, sy + dy * r, sx + ux * max, sy + uy * max];
  }
  const mind = Math.abs(l1 - l2) + 2;
  const dd = Math.max(d, mind);
  const c = clamp((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1);
  const a = Math.acos(c) * (sign >= 0 ? 1 : -1);
  const ca = Math.cos(a), sa = Math.sin(a);
  return [sx + l1 * (ux * ca - uy * sa), sy + l1 * (ux * sa + uy * ca), sx + ux * dd, sy + uy * dd];
}

const RI = {
  rot: PX.rot, sq: PX.sq, hx: PX['hip.0'], hy: PX['hip.1'], ln: PX.ln, hd: PX.hd,
  hFx: PX['hF.0'], hFy: PX['hF.1'], hBx: PX['hB.0'], hBy: PX['hB.1'],
  fFx: PX['fF.0'], fFy: PX['fF.1'], fBx: PX['fB.0'], fBy: PX['fB.1'],
  sF: PX.sF, sB: PX.sB, kF: PX.kF, kB: PX.kB,
  sa: PX.sa, sg: PX.sg, sb: PX.sb, sbw: PX.sbw, spear: PX.spear, sw: PX.sw, swa: PX.swa, turn: PX.turn,
  cl: PX.cl, ca: PX.ca, bl: PX.bl, ba: PX.ba, pl: PX.pl, pa: PX.pa,
};
// armas longas (lança, foice, bo, shakujō, arco, ōdachi, ponteiro de bronze, ímã): ponta de trás → ponta da frente pelos parâmetros sa/sg/sb
const LONG_WEAPONS = new Set(['spear', 'scythe', 'bo', 'shakujo', 'bow', 'odachi', 'clockhand', 'magnet']);
// abaixo deste comprimento a corrente está solta (sem ponta na pose: só a física a desenha)
const CHAIN_ON = 12;

// pose (vetor plano) -> juntas no mundo. X,Y = âncora no chão; face = ±1 (contínuo durante o giro)
function solvePose(P, R, X, Y, faceIn) {
  const s = R.s;
  // giro vertical: o corpo achata e espelha (chutes e cortes giratórios)
  const tc = Math.cos(Math.PI * P[RI.turn]);
  const face = faceIn * (Math.abs(tc) < 0.06 ? 0.06 * (Math.sign(tc) || 1) : tc);
  const hx = P[RI.hx] * s, hy = P[RI.hy] * s;
  const lnD = P[RI.ln], ln = lnD * DEG;
  const nx = hx + Math.sin(ln) * R.torso, ny = hy - Math.cos(ln) * R.torso;
  const shx = lerp(nx, hx, 0.07), shy = lerp(ny, hy, 0.07);
  const ha = (lnD + P[RI.hd]) * DEG;
  const headx = nx + Math.sin(ha) * (R.hr + 2), heady = ny - Math.cos(ha) * (R.hr + 2);
  const hFx = shx + P[RI.hFx] * s, hFy = shy + P[RI.hFy] * s;
  let hBx = shx + P[RI.hBx] * s, hBy = shy + P[RI.hBy] * s;
  const rot = P[RI.rot] * DEG, cr = Math.cos(rot), sr = Math.sin(rot), sq = P[RI.sq];
  const W = (px, py) => {
    const rx = px - hx, ry = py - hy;
    return [X + face * (hx + rx * cr - ry * sr), Y + (hy + rx * sr + ry * cr) * sq];
  };
  let spear = null;
  if (LONG_WEAPONS.has(R.weapon) && P[RI.spear] > 0.5) {
    const a = P[RI.sa] * DEG, ux = Math.cos(a), uy = Math.sin(a), sg = P[RI.sg] * s;
    const bx = hFx - ux * sg, by = hFy - uy * sg;
    spear = [bx, by, bx + ux * R.spearLen, by + uy * R.spearLen];
    const w = P[RI.sbw];
    if (w > 0.001) {
      const sb = P[RI.sb] * s;
      hBx = lerp(hBx, bx + ux * sb, w);
      hBy = lerp(hBy, by + uy * sb, w);
    }
  }
  const aF = ik(shx, shy, hFx, hFy, R.ua, R.fa, P[RI.sF]);
  const aB = ik(shx, shy, hBx, hBy, R.ua, R.fa, P[RI.sB]);
  const lF = ik(hx, hy, P[RI.fFx] * s, P[RI.fFy] * s, R.th, R.sh, P[RI.kF]);
  const lB = ik(hx, hy, P[RI.fBx] * s, P[RI.fBy] * s, R.th, R.sh, P[RI.kB]);
  const S = {
    hip: W(hx, hy), neck: W(nx, ny), sh: W(shx, shy), head: W(headx, heady),
    eF: W(aF[0], aF[1]), hF: W(aF[2], aF[3]), eB: W(aB[0], aB[1]), hB: W(aB[2], aB[3]),
    kF: W(lF[0], lF[1]), fF: W(lF[2], lF[3]), kB: W(lB[0], lB[1]), fB: W(lB[2], lB[3]),
    face, X, Y, P, R,
  };
  if (spear) { S.butt = W(spear[0], spear[1]); S.tip = W(spear[2], spear[3]); }
  if ((R.weapon === 'ice' || R.weapon === 'dagger' || R.weapon === 'bachi') && P[RI.sw] > 0.01) {
    const a = P[RI.swa] * DEG, len = R.swordLen * P[RI.sw];
    S.swBase = W(aF[2], aF[3]);
    S.swTip = W(aF[2] + Math.cos(a) * len, aF[3] + Math.sin(a) * len);
  }
  // baquetas (Mestre do Compasso): a da frente vem de sw/swa, como lâmina curta; a de trás sai da mão de
  // trás por bl/ba e usa os nomes butt e tip (assim os golpes e os rastros largos a enxergam)
  if (R.weapon === 'bachi' && P[RI.bl] > CHAIN_ON) {
    const a = P[RI.ba] * DEG, l = P[RI.bl] * s;
    S.butt = S.hB; S.tip = W(aB[2] + Math.cos(a) * l, aB[3] + Math.sin(a) * l);
  }
  // marionete (motor 3.0): o boneco fica a pl/pa da mão da frente; com pl 0 ele só pende da física
  if (R.weapon === 'puppet' && P[RI.pl] > 0.5) {
    const a = P[RI.pa] * DEG, l = P[RI.pl] * s;
    S.puppet = W(aF[2] + Math.cos(a) * l, aF[3] + Math.sin(a) * l);
  }
  // sigilo (Mestre dos Portais): o ponto do feitiço fica a pl/pa da mão da frente; pl 0 = nada conjurado
  if (R.weapon === 'sigil' && P[RI.pl] > 0.5) {
    const a = P[RI.pa] * DEG, l = P[RI.pl] * s;
    S.sigil = W(aF[2] + Math.cos(a) * l, aF[3] + Math.sin(a) * l);
  }
  // arco: a mão da frente segura o arco e a de trás pode empunhar uma flecha (golpes de estocada);
  // ōdachi: a mão de trás pode empunhar a bainha (saya) como arma curta
  if ((R.weapon === 'bow' || R.weapon === 'odachi') && P[RI.sw] > 0.01) {
    const a = P[RI.swa] * DEG, len = R.swordLen * P[RI.sw];
    S.swBase = W(aB[2], aB[3]);
    S.swTip = W(aB[2] + Math.cos(a) * len, aB[3] + Math.sin(a) * len); S.arrow = S.swTip;
  }
  // correntes esticadas: o gancho sai da mão da frente (butt → tip) e a bola de ferro da de trás
  // (swBase → swTip), no comprimento e ângulo da pose; os golpes usam os apelidos hook e ball
  if (R.weapon === 'chains') {
    if (P[RI.cl] > CHAIN_ON) {
      const a = P[RI.ca] * DEG, l = P[RI.cl] * s;
      S.butt = S.hF; S.tip = W(aF[2] + Math.cos(a) * l, aF[3] + Math.sin(a) * l); S.hook = S.tip;
    }
    if (P[RI.bl] > CHAIN_ON) {
      const a = P[RI.ba] * DEG, l = P[RI.bl] * s;
      S.swBase = S.hB; S.swTip = W(aB[2] + Math.cos(a) * l, aB[3] + Math.sin(a) * l); S.ball = S.swTip;
    }
  }
  return S;
}

const SKEL_JOINTS = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip', 'swBase', 'swTip', 'puppet', 'sigil'];
// curvas desenhadas pelo motor 2.0 (bambu que verga, correntes): interpoladas ponto a ponto
const SKEL_CURVES = ['staffPts', 'chainF', 'chainB', 'chainX', 'strings'];

// interpolação entre dois esqueletos (renderização entre passos da simulação)
function lerpSkel(a, b, t) {
  if (!a || t >= 1) return b;
  const S = { face: lerp(a.face, b.face, t), X: lerp(a.X, b.X, t), Y: lerp(a.Y, b.Y, t), P: b.P, R: b.R };
  for (const j of SKEL_JOINTS) {
    const pa = a[j], pb = b[j];
    if (!pb) continue;
    S[j] = pa ? [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t] : pb;
  }
  // bastão flexível e correntes (motor 2.0): a curva inteira também é interpolada
  const mix = (A, B) => (A && A.length === B.length ? B.map((q, i) => [A[i][0] + (q[0] - A[i][0]) * t, A[i][1] + (q[1] - A[i][1]) * t]) : B);
  for (const k of SKEL_CURVES) {
    if (!b[k]) continue;
    // chainX: lista de correntes enfeite (cada uma é uma curva)
    S[k] = k === 'chainX' ? b[k].map((c, i) => mix(a[k] && a[k][i], c)) : mix(a[k], b[k]);
  }
  return S;
}

// caixa que envolve juntas do esqueleto (usada para derivar hitboxes dos golpes)
function skelBox(S, joints, pad) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const j of joints) {
    let p = S[j];
    if (j === 'mid' && S.tip) p = [lerp(S.butt[0], S.tip[0], 0.55), lerp(S.butt[1], S.tip[1], 0.55)];
    if (j === 'chest') p = [lerp(S.hip[0], S.neck[0], 0.6), lerp(S.hip[1], S.neck[1], 0.6)];
    if (!p) continue;
    x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
  }
  if (x0 === Infinity) return null;
  return [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2];
}
