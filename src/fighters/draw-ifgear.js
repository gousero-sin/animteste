// Roupa e aparelho do Carcereiro do Inferno: calças de couro queimado com correias, botas de ponta de ferro, peito
// em carne preta com arreio em X, placa rebitada e cadeado, cinto de ferro, ombreira cravejada, gola de pelo
// chamuscado, máscara de grade e o molho de chaves que balança na cintura (física de verdade). O grilhão é uma
// terceira corrente que sai do cinto até o preso: frouxa, cai no chão; esticada, fica reta e esquenta.
// Só desenho: nada aqui entra na simulação.
'use strict';

const IF_LEATHER = '#3b1a11', IF_LEATHER_D = '#1c0c07', IF_LEATHER_HI = '#6d3620', IF_STRAP = '#22100a';
const IF_FLESH = '#120b0a', IF_RIVET = '#b4aeb0', IF_PLATE = '#34333a', IF_PLATE_HI = '#6c6a74', IF_PLATE_D = '#141317';
const IF_BRASS = '#9a7730', IF_BRASS_HI = '#e0bd63', IF_FUR = '#160d09';
const IF_TETHER_LINKS = 26;     // gomos da corrente do grilhão
const IF_TETHER_GRAV = 1900, IF_TETHER_DAMP = 0.965;
const IF_KEY_LINKS = 4, IF_KEY_LEN = 17;

function ifBody(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.3, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, d, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto no corpo: a ao longo do tronco (0 quadril, 1 pescoço), b à frente, em unidades do desenho
const ifOn = (S, B, a, b) => [S.hip[0] + B.ux * B.d * a + B.nx * b * B.fa, S.hip[1] + B.uy * B.d * a + B.ny * b * B.fa];

// membro grosso: um quadrilátero que afina, com as pontas redondas
function ifLimb(ctx, a, b, w0, w1, col) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(a[0] + nx * w0, a[1] + ny * w0);
  ctx.lineTo(b[0] + nx * w1, b[1] + ny * w1);
  ctx.arc(b[0], b[1], w1, Math.atan2(ny, nx), Math.atan2(-ny, -nx), false);
  ctx.lineTo(a[0] - nx * w0, a[1] - ny * w0);
  ctx.arc(a[0], a[1], w0, Math.atan2(-ny, -nx), Math.atan2(ny, nx), false);
  ctx.closePath();
  ctx.fill();
}
function ifRivet(ctx, p, r = 1.6) {
  ctx.fillStyle = IF_RIVET; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; circle(ctx, p[0] + r * 0.35, p[1] + r * 0.35, r * 0.5); ctx.fill();
}
// correia atravessada no membro, no ponto u dele
function ifStrapAcross(ctx, a, b, u, half, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
  ctx.strokeStyle = IF_STRAP; ctx.lineWidth = w; ctx.lineCap = 'butt';
  poly(ctx, [[x - nx * half, y - ny * half], [x + nx * half, y + ny * half]]); ctx.stroke();
  ifRivet(ctx, [x + nx * half * 0.45, y + ny * half * 0.45], w * 0.28);
}

// perna: coxa de couro com remendos e correias, joelheira de ferro e bota de bico de ferro
function drawIfLeg(ctx, S, hip, k, ft, back, s) {
  const dim = back ? 0.62 : 1, leather = back ? IF_LEATHER_D : IF_LEATHER;
  ctx.save();
  ifLimb(ctx, hip, k, 13.5 * s, 10.5 * s, leather);
  if (!back) {
    ctx.strokeStyle = IF_LEATHER_HI; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
    poly(ctx, [[lerp(hip[0], k[0], 0.12) + 5 * s, lerp(hip[1], k[1], 0.12)], [lerp(hip[0], k[0], 0.86) + 4 * s, lerp(hip[1], k[1], 0.86)]]); ctx.stroke();
    ctx.setLineDash([]);
  }
  ifStrapAcross(ctx, hip, k, 0.42, 13 * s, 4.5 * s);
  ifStrapAcross(ctx, hip, k, 0.72, 11.5 * s, 3.6 * s);
  // canela: cano da bota
  ifLimb(ctx, k, ft, 10 * s, 8.5 * s, back ? '#0d0806' : '#1a0d08');
  const dx = ft[0] - k[0], dy = ft[1] - k[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  // joelheira: placa de ferro com cravo
  const f = Math.sign(S.face) || 1, nx = -uy * f, ny = ux * f;
  const pl = (a, b) => [k[0] + ux * a * s + nx * b * s, k[1] + uy * a * s + ny * b * s];
  ctx.fillStyle = IF_PLATE_D;
  poly(ctx, [pl(-13, 2), pl(-10, 12), pl(2, 15), pl(16, 10), pl(18, 2), pl(4, -6)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = back ? '#232227' : IF_PLATE;
  poly(ctx, [pl(-11, 3), pl(-8, 10), pl(2, 13), pl(14, 9), pl(15, 3), pl(4, -4)]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = IF_PLATE_D;
  poly(ctx, [pl(-4, 12), pl(2, 22), pl(6, 12)]); ctx.closePath(); ctx.fill();
  if (!back) { ctx.strokeStyle = IF_PLATE_HI; ctx.lineWidth = 1; poly(ctx, [pl(-9, 9), pl(2, 12), pl(13, 8)]); ctx.stroke(); }
  // bota: sola grossa e bico de ferro
  const heel = [ft[0] - f * 9 * s, ft[1] + 2 * s], toe = [ft[0] + f * 21 * s, ft[1] + 2 * s];
  ctx.fillStyle = back ? '#0d0806' : '#1a0d08';
  poly(ctx, [[ft[0] - f * 10 * s, ft[1] - 12 * s], [ft[0] + f * 10 * s, ft[1] - 12 * s], [toe[0], toe[1] - 5 * s], toe, heel]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = IF_PLATE_D; ctx.fillRect(Math.min(heel[0], toe[0]), ft[1] + 0.5 * s, Math.abs(toe[0] - heel[0]), 3.4 * s);
  ctx.fillStyle = back ? '#232227' : IF_PLATE;
  poly(ctx, [[ft[0] + f * 9 * s, ft[1] - 7 * s], [toe[0], toe[1] - 4 * s], toe, [ft[0] + f * 9 * s, ft[1] + 1 * s]]); ctx.closePath(); ctx.fill();
  ifStrapAcross(ctx, k, ft, 0.62, 9 * s, 3.2 * s);
  ctx.restore();
  return dim;
}

// tronco: largo em cima, carne preta com arreio em X, placa de ferro rebitada, cadeado no peito e cinto de ferro
function drawIfTorso(ctx, S, s, heat, t) {
  const B = ifBody(S), P = (a, b) => ifOn(S, B, a, b * s);
  ctx.save();
  ctx.fillStyle = IF_FLESH;
  poly(ctx, [P(-0.05, -15), P(0.42, -20), P(0.94, -21), P(1.03, -12), P(1.03, 14), P(0.92, 24), P(0.46, 20), P(-0.05, 16)]);
  ctx.closePath(); ctx.fill();
  // arreio em X
  ctx.lineCap = 'butt'; ctx.strokeStyle = IF_STRAP; ctx.lineWidth = 7 * s;
  poly(ctx, [P(0.98, 18), P(0.1, -14)]); ctx.stroke();
  poly(ctx, [P(0.98, -16), P(0.1, 15)]); ctx.stroke();
  ctx.strokeStyle = IF_LEATHER; ctx.lineWidth = 4.4 * s;
  poly(ctx, [P(0.98, 18), P(0.1, -14)]); ctx.stroke();
  poly(ctx, [P(0.98, -16), P(0.1, 15)]); ctx.stroke();
  for (const u of [0.22, 0.78]) { ifRivet(ctx, P(lerp(0.98, 0.1, u), lerp(18, -14, u))); ifRivet(ctx, P(lerp(0.98, 0.1, u), lerp(-16, 15, u))); }
  // placa de ferro no peito, com a borda amassada
  const plate = [P(0.82, -6), P(0.84, 14), P(0.62, 21), P(0.42, 15), P(0.42, -4)];
  ctx.fillStyle = IF_PLATE_D; poly(ctx, plate.map(p => [p[0] + 1.5, p[1] + 1.5])); ctx.closePath(); ctx.fill();
  ctx.fillStyle = IF_PLATE; poly(ctx, plate); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = IF_PLATE_HI; ctx.lineWidth = 1.2; poly(ctx, [plate[0], plate[1], plate[2]]); ctx.stroke();
  for (const q of [P(0.78, 0), P(0.79, 11), P(0.48, 12), P(0.47, -1)]) ifRivet(ctx, q, 1.5);
  // o cadeado: é ele que tranca o arreio e esquenta nos golpes
  const L = P(0.6, 7), r = 5.6 * s, hot = clamp(heat, 0, 1);
  ctx.strokeStyle = IF_BRASS; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.arc(L[0], L[1] - r * 0.9, r * 0.72, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = hot > 0.1 ? mixHex(IF_BRASS, '#ff8a3a', hot) : IF_BRASS;
  ctx.fillRect(L[0] - r, L[1] - r * 0.8, r * 2, r * 1.8);
  ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 1; ctx.strokeRect(L[0] - r, L[1] - r * 0.8, r * 2, r * 1.8);
  ctx.fillStyle = IF_BRASS_HI; ctx.fillRect(L[0] - r + 1, L[1] - r * 0.8 + 1, r * 2 - 2, 1.2);
  ctx.fillStyle = `rgb(${Math.round(30 + 225 * hot)},${Math.round(14 + 110 * hot)},${Math.round(10 + 30 * hot)})`;
  circle(ctx, L[0], L[1], 1.5 * s); ctx.fill();
  ctx.fillRect(L[0] - 0.8, L[1], 1.6, 3.2 * s);
  // cinto de ferro largo, com a fivela
  const belt = [P(0.2, -17), P(0.2, 18), P(0.04, 18), P(0.04, -17)];
  ctx.fillStyle = IF_LEATHER_D; poly(ctx, belt); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = IF_PLATE_HI; ctx.lineWidth = 1; poly(ctx, [belt[0], belt[1]]); ctx.stroke();
  for (let i = -2; i <= 2; i++) ifRivet(ctx, P(0.12, i * 7), 1.3);
  const bk = P(0.12, 9);
  ctx.fillStyle = IF_PLATE; ctx.fillRect(bk[0] - 7 * s, bk[1] - 6 * s, 14 * s, 12 * s);
  ctx.strokeStyle = IF_PLATE_D; ctx.lineWidth = 1.6; ctx.strokeRect(bk[0] - 7 * s, bk[1] - 6 * s, 14 * s, 12 * s);
  ctx.fillStyle = `rgba(255,${Math.round(110 + 60 * Math.sin(t * 3))},40,${0.5 + 0.5 * hot})`;
  ctx.fillRect(bk[0] - 3 * s, bk[1] - 1.5 * s, 6 * s, 3 * s);
  ctx.restore();
}

// ombreira cravejada no ombro da frente e a gola de pelo chamuscado (por cima do manto)
function drawIfPauldron(ctx, S, s, heat) {
  const B = ifBody(S), sh = S.sh, f = B.f;
  const dx = S.eF[0] - sh[0], dy = S.eF[1] - sh[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy * f, ny = ux * f;
  const K = 0.62 * s, P = (a, b) => [sh[0] + ux * a * K + nx * b * K, sh[1] + uy * a * K + ny * b * K];
  ctx.save();
  // cravos
  ctx.fillStyle = IF_PLATE_D;
  for (const [a, b] of [[-14, 12], [-4, 18], [8, 19]]) {
    poly(ctx, [P(a - 5, b - 4), P(a + 1, b + 15), P(a + 6, b - 4)]); ctx.closePath(); ctx.fill();
  }
  const shell = [P(-18, -10), P(-20, 8), P(-10, 18), P(8, 20), P(24, 12), P(26, -4), P(14, -14), P(-6, -15)];
  ctx.fillStyle = IF_PLATE_D; poly(ctx, shell.map(p => [p[0] + 1.6, p[1] + 1.6])); ctx.closePath(); ctx.fill();
  ctx.fillStyle = heat > 0.1 ? mixHex(IF_PLATE, '#7a3218', clamp(heat, 0, 1)) : IF_PLATE;
  poly(ctx, shell); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = IF_PLATE_HI; ctx.lineWidth = 1.3; poly(ctx, shell.slice(1, 5)); ctx.stroke();
  ctx.strokeStyle = IF_PLATE_D; ctx.lineWidth = 1.6; poly(ctx, [P(-13, 6), P(19, 6)]); ctx.stroke();
  for (const q of [P(-12, 12), P(2, 14), P(16, 10)]) ifRivet(ctx, q, 1.7);
  ctx.restore();
}
function drawIfFur(ctx, S, s) {
  const B = ifBody(S), rr = rng(5);
  ctx.save();
  ctx.fillStyle = IF_FUR;
  ctx.beginPath();
  const n = 13;
  for (let i = 0; i <= n; i++) {
    const u = i / n, b = lerp(-24, 22, u), tuft = i % 2 ? 1 : 0.3, a = 0.97 - tuft * (0.12 + rr() * 0.1);
    const p = ifOn(S, B, a, b * s);
    if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
  }
  for (const [a, b] of [[1.05, 16], [1.1, 0], [1.05, -18]]) { const p = ifOn(S, B, a, b * s); ctx.lineTo(p[0], p[1]); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// máscara de grade sobre a boca: barras de ferro presas numa tira que dá a volta na cabeça
function drawIfMask(ctx, S, s) {
  const H = S.head, hr = S.R.hr, f = Math.sign(S.face) || 1;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f, fa = clamp(Math.abs(S.face), 0.25, 1);
  const P = (a, b) => [H[0] + fx * a * hr * fa + ux * b * hr, H[1] + fy * a * hr * fa + uy * b * hr];
  ctx.save();
  ctx.lineCap = 'round';
  // tira
  ctx.strokeStyle = IF_PLATE_D; ctx.lineWidth = 4.4 * s;
  poly(ctx, [P(-0.86, -0.14), P(-0.1, -0.2), P(0.92, -0.12)]); ctx.stroke();
  ctx.strokeStyle = IF_PLATE; ctx.lineWidth = 2.4 * s;
  poly(ctx, [P(-0.86, -0.14), P(-0.1, -0.2), P(0.92, -0.12)]); ctx.stroke();
  // grade
  const jaw = [P(0.18, -0.16), P(0.98, -0.1), P(0.9, -0.66), P(0.5, -0.98), P(0.14, -0.86)];
  ctx.fillStyle = 'rgba(16,14,18,0.92)'; poly(ctx, jaw); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = IF_PLATE_HI; ctx.lineWidth = 1.5 * s;
  poly(ctx, jaw); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = IF_PLATE; ctx.lineWidth = 1.5 * s;
  for (let i = 1; i <= 3; i++) { const u = i / 4; poly(ctx, [P(lerp(0.18, 0.98, u), -0.15), P(lerp(0.2, 0.84, u), lerp(-0.88, -0.78, u))]); ctx.stroke(); }
  poly(ctx, [P(0.14, -0.52), P(0.94, -0.46)]); ctx.stroke();
  ifRivet(ctx, P(0.2, -0.16), 1.4 * s);
  ctx.restore();
}

// molho de chaves: argola e três chaves que seguem a corda física presa no cinto
function drawIfKey(ctx, x, y, ang, s, len) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.strokeStyle = '#1c1408'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
  poly(ctx, [[0, 0], [0, len * s]]); ctx.stroke();
  ctx.strokeStyle = IF_BRASS; ctx.lineWidth = 2.2 * s;
  poly(ctx, [[0, 0], [0, len * s]]); ctx.stroke();
  ctx.fillStyle = IF_BRASS;
  ctx.fillRect(0, (len - 5) * s, 5 * s, 2 * s); ctx.fillRect(0, (len - 1.5) * s, 6.5 * s, 2 * s);
  ctx.strokeStyle = IF_BRASS_HI; ctx.lineWidth = 1.5 * s;
  circle(ctx, 0, -3 * s, 3.2 * s); ctx.stroke();
  ctx.restore();
}
function drawIfKeys(ctx, rig, s) {
  const P = rig.keys.pts, a = P[P.length - 1], b = P[P.length - 2];
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = IF_PLATE_D; ctx.lineWidth = 2.4 * s;
  poly(ctx, P); ctx.stroke();
  ctx.strokeStyle = IF_RIVET; ctx.lineWidth = 1 * s;
  poly(ctx, P); ctx.stroke();
  const base = Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.PI / 2;
  drawIfKey(ctx, a[0], a[1], base - 0.5 - rig.keySwing, s, 18);
  drawIfKey(ctx, a[0], a[1], base + 0.5 + rig.keySwing, s, 15);
  drawIfKey(ctx, a[0], a[1], base + rig.keySwing * 0.4, s, 22);
  ctx.strokeStyle = IF_RIVET; ctx.lineWidth = 1.8 * s;
  circle(ctx, a[0], a[1], 5.6 * s); ctx.stroke();
  ctx.restore();
}

// o aparelho do carcereiro: chaves e a corrente do grilhão, presas no corpo físico
class IfRig {
  constructor(view) {
    this.view = view;
    this.keys = new PhysRope(IF_KEY_LINKS, IF_KEY_LEN, { grav: 1500, damp: 0.975 });
    this.keySwing = 0; this.keyPrev = 0; this.jingleCd = 0;
    this.tether = new PhysRope(IF_TETHER_LINKS, IF_CHAIN_LEN, { grav: IF_TETHER_GRAV, damp: IF_TETHER_DAMP, floor: -3 });
    this.holdT = 0;       // quadros que a corrente segue presa depois do puxão (o tranco, até trazer o preso)
    this.heat = 0;        // brasa da corrente do grilhão
    this.taut = 0;        // 0 frouxa, 1 reta
    this.on = false;
    this.belt = [0, 0];
    this.prey = null;     // ponto da cintura de quem está preso
  }

  beltPoint(S) {
    const B = ifBody(S);
    return ifOn(S, B, 0.12, -16 * S.R.s);
  }

  step(F, T, S, live, shakeX) {
    const v = this.view;
    this.belt = this.beltPoint(S);
    // chaves: presas atrás no cinto
    const kb = [this.belt[0] - shakeX, this.belt[1] + 4];
    this.keys.step(kb, null, live);
    if (live) {
      const a = this.keys.pts[this.keys.n - 1], sway = clamp((a[0] - this.keyPrev) * 0.05, -0.7, 0.7);
      this.keySwing = lerp(this.keySwing, Math.abs(sway), 0.2);
      this.jingleCd = Math.max(0, this.jingleCd - 1);
      if (Math.abs(sway) > 0.4 && !this.jingleCd && typeof Sound !== 'undefined') { Sound.sfx('chain', 0.14); this.jingleCd = 18; }
      this.keyPrev = a[0];
    }
    // grilhão
    const M = typeof G !== 'undefined' ? G.M : null, O = M ? M.fighters[1 - v.slot] : null, ov = M && G.views ? G.views[1 - v.slot] : null;
    const bound = !!O && O.boundT > 0 && O.boundBy === F.slot;
    if (this.holdT > 0 && live) this.holdT--;
    const holding = bound || this.holdT > 0;
    if (!holding || !ov || !ov.S) { this.on = false; this.heat = Math.max(0, this.heat - 0.06); return; }
    const wp = ifWaist(ov.S), to = [wp[0] - shakeX, wp[1]];
    const dist = Math.hypot(to[0] - kb[0], to[1] - kb[1]);
    const len = bound ? Math.max(O.boundLen, dist + 6) : dist * 1.02 + 2;
    if (!this.on) { this.tether.ready = false; this.on = true; }
    this.tether.seg = len / (IF_TETHER_LINKS - 1);
    if (!this.tether.ready) {
      // nasce esticada da mão ao preso: a corrente que acabou de prender
      this.tether.step(kb, to, false);
      for (let i = 0; i < IF_TETHER_LINKS; i++) {
        const u = i / (IF_TETHER_LINKS - 1), p = this.tether.pts[i], o = this.tether.old[i];
        p[0] = o[0] = lerp(kb[0], to[0], u); p[1] = o[1] = Math.min(-3, lerp(kb[1], to[1], u));
      }
    }
    this.tether.step(kb, to, live);
    this.prey = wp;
    this.taut = clamp(dist / len, 0, 1);
    const hot = Math.max(clamp((F.ifStrain || 0) / IF_STRAIN_MAX, 0, 1), this.taut > 0.97 ? 0.35 : 0);
    if (live) this.heat = approach(this.heat, hot, 0.03);
    // esticada, a corrente solta faíscas e o corpo faz força para o lado dela
    if (live && this.taut > 0.97 && typeof Particles !== 'undefined' && v.t % 5 === 0) {
      const q = this.tether.pts[3 + (v.t >> 2) % (IF_TETHER_LINKS - 6)];
      Particles.spawn(PT.EMBER, q[0], q[1], (v.t % 7 - 3) * 16, -60 - (v.t % 5) * 24, { life: 0.5, size: 2.4, drag: 1.2, grav: 300, alpha: 1, rgb: [255, 150, 60] });
    }
  }

  // tranco: a corrente ricocheteou
  whip(side, power) { if (this.on) this.tether.kick(this.tether.pts[13][0], this.tether.pts[13][1], side * power * 0.2, -power, 360); }

  draw(ctx, s) {
    if (!this.on) return;
    drawChainLinks(ctx, this.tether.pts, s, Math.max(this.heat, 0.08));
  }
}
