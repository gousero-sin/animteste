// Desenho de ShenHuan, o Guerreiro de Jade (motor 4.0). Armadura LAMELAR: fileiras de placas retangulares de jade ligadas
// por fio de ouro no peito e nas costas, nas braçadeiras e na saia de placas sobre as coxas, por cima da túnica de batalha
// carmesim (as abas longas são pano físico) e da calça escura; botas altas com biqueira de jade; ombreiras em cabeça de fera
// de jade (吞肩), de cuja boca sai o braço. No peito, o DISCO BI de jade, o coração da magia, que acende com a barra de jade
// (as placas também acendem, da cintura para o peito). Rosto sério de perfil, sobrancelhas fortes, olhos que acendem em
// verde-jade quando ele conjura; coque com a coroa de jade (guan) atravessada por um grampo de ouro e as duas fitas vermelhas.
// O GUANDAO "Crescente de Jade" (gancho look.drawSpear): ponteira de bronze, haste escura laqueada com anéis de ouro, a boca
// de dragão de ouro (吞口) mordendo a lâmina crescente de jade com a nuvem entalhada e o entalhe nas costas, e a borla
// vermelha. Com a vida baixa, placas trincam e caem. Tudo opaco com contorno de tinta; o brilho aditivo só vai por cima.
'use strict';

const SHN_TONES = ['#c8e5c0', '#9fd2aa', '#7cc496', '#5bac80'];   // do branco "gordura de carneiro" ao verde
const SHN_LIT = '#9ff2b8';                                          // placa acesa: o jade com luz por dentro
const shnMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function shnFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function shnSideV(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }

// ---------- placas de jade ----------
// uma placa: quadrilátero (canto de cima à frente, de cima atrás, de baixo atrás, de baixo à frente), contorno de tinta,
// a borda de cima clara (luz), acesa puxa para o verde-claro; trincada leva o risco; o fio de ouro fica para quem chama
function shnPlate(ctx, q, base, lit, crack, s) {
  poly(ctx, q); ctx.closePath();
  ctx.fillStyle = lit > 0.02 ? mixHex(base, SHN_LIT, Math.min(1, lit) * 0.8) : base; ctx.fill();
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1.05 * s; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = lit > 0.5 ? SHN_PAL.litCore : 'rgba(250,255,245,0.7)'; ctx.lineWidth = 0.85 * s; ctx.lineCap = 'round';
  poly(ctx, [shnMix(q[0], q[3], 0.2), shnMix(q[1], q[2], 0.2)]); ctx.stroke();
  // acesa: a luz vem de dentro da placa (o miolo mais claro)
  if (lit > 0.45) {
    const c = shnMix(shnMix(q[0], q[1], 0.5), shnMix(q[2], q[3], 0.5), 0.55), k = 0.42;
    poly(ctx, q.map(p => shnMix(c, p, k))); ctx.closePath();
    ctx.fillStyle = `rgba(236,255,240,${(lit - 0.45) * 1.4})`; ctx.fill();
  }
  if (crack > 0) {
    // a trinca lê na distância da luta: o traço escuro grosso e a borda clara do jade partido ao lado
    const c = shnMix(shnMix(q[0], q[2], 0.5), q[1], 0.15), path = [shnMix(q[0], q[1], 0.25), c, shnMix(q[2], q[3], 0.62)], br = [c, shnMix(q[1], q[2], 0.55)];
    ctx.strokeStyle = '#effff2'; ctx.lineWidth = 1.1 * s; ctx.lineJoin = 'miter';
    poly(ctx, path.map(p => [p[0] + 0.9 * s, p[1] + 0.9 * s])); ctx.stroke();
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1.5 * s;
    poly(ctx, path); ctx.stroke(); poly(ctx, br); ctx.stroke();
  }
}
// a placa que caiu: o pano escuro aparece, com a borda esfiapada e o fio de ouro arrebentado pendurado
function shnLostPlate(ctx, q, s) {
  poly(ctx, q); ctx.closePath(); ctx.fillStyle = '#170f12'; ctx.fill();
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1 * s; ctx.stroke();
  ctx.strokeStyle = '#d8b48a'; ctx.lineWidth = 1 * s;
  const n = 4, top = [];
  for (let i = 0; i <= n; i++) { const p = shnMix(q[0], q[1], i / n), d = shnMix(q[3], q[2], i / n); top.push(shnMix(p, d, i % 2 ? 0.22 : 0.08)); }
  poly(ctx, top); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.goldHi; ctx.lineWidth = 0.9 * s; ctx.lineCap = 'round';
  const a = shnMix(q[0], q[1], 0.5), b = shnMix(a, shnMix(q[3], q[2], 0.5), 0.5);
  poly(ctx, [a, [b[0] + 1.5 * s, b[1]]]); ctx.stroke();
}
// grade de placas entre quatro bordas que vêm de uma função: pt(u, v) com u ao longo das fileiras (0 = de baixo) e v através
// (0 = atrás, 1 = à frente). O fio de ouro corre entre as fileiras e prende cada placa no alto.
function shnLamellar(ctx, pt, rows, cols, o) {
  const s = o.s, gap = 0.06, N = rows * cols;
  const wear = o.wear || { crack: 0, lost: 0 };
  // o forro escuro por baixo (aparece onde a placa caiu)
  const outline = [];
  for (let i = 0; i <= cols; i++) outline.push(pt(0, i / cols));
  for (let i = 0; i <= rows; i++) outline.push(pt(i / rows, 1));
  for (let i = cols; i >= 0; i--) outline.push(pt(1, i / cols));
  for (let i = rows; i >= 0; i--) outline.push(pt(i / rows, 0));
  shnFill(ctx, outline, o.under || SHN_PAL.leather, SHN_PAL.ink, 2.2 * s);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = o.id + r * 31 + c * 7, h = shnHash(String(id));
      const u0 = r / rows, u1 = Math.min(1, (r + 1.12) / rows), v0 = (c + gap) / cols, v1 = (c + 1 - gap) / cols;
      const q = [pt(u1, v1), pt(u1, v0), pt(u0, v0), pt(u0, v1)];
      if (h < wear.lost) { shnLostPlate(ctx, q, s); continue; }
      // luz: o lado da frente mais claro, o de trás no verde fundo
      let base = SHN_TONES[Math.floor(shnHash('t' + id) * SHN_TONES.length)];
      const side = (c + 0.5) / cols;
      if (side < 0.34) base = mixHex(base, SHN_PAL.jadeDk, (0.34 - side) * (o.back ? 2.2 : 1.6));
      if (o.back) base = mixHex(base, SHN_PAL.jadeDk, 0.35);
      const k = (r * cols + c + 0.5) / N, lit = o.lit !== undefined ? clamp((o.lit - k) * N * 0.8 + 0.5, 0, 1) : 0;
      shnPlate(ctx, q, base, lit * (o.back ? 0.6 : 1), h < wear.crack ? 1 : 0, s);
    }
  }
  // o fio de ouro entre as fileiras e os pontos de costura
  ctx.lineCap = 'round';
  for (let r = 1; r < rows; r++) {
    const line = [];
    for (let i = 0; i <= cols; i++) line.push(pt(r / rows + 0.02, i / cols));
    ctx.strokeStyle = SHN_PAL.goldLo; ctx.lineWidth = 1.5 * s; poly(ctx, line); ctx.stroke();
    ctx.strokeStyle = o.back ? SHN_PAL.gold : SHN_PAL.goldHi; ctx.lineWidth = 0.7 * s; poly(ctx, line); ctx.stroke();
  }
  ctx.fillStyle = o.back ? SHN_PAL.goldLo : SHN_PAL.gold;
  for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) {
    const p = pt((r + 0.86) / rows, c / cols);
    circle(ctx, p[0], p[1], 0.8 * s); ctx.fill();
  }
}

// ---------- pernas: calça escura, joelheira de jade, bota alta com biqueira de jade ----------
function shnBoot(ctx, k, foot, s, f, back) {
  const up = foot[1] < -4 ? Math.atan2(foot[1] - k[1], foot[0] - k[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  // sola, cano e biqueira de jade
  shnFill(ctx, [[-10, -24], [-11, -6], [-9, 1], [17, 1], [23, -2], [22, -8], [10, -11], [7, -24]], back ? '#1a1416' : SHN_PAL.boot, SHN_PAL.ink, 1.6);
  shnFill(ctx, [[9, -10], [22, -8], [23, -2], [17, 1], [9, 0]], back ? SHN_PAL.jadeDk : SHN_PAL.jadeMd, SHN_PAL.ink, 1.2);
  ctx.strokeStyle = back ? SHN_PAL.jadeMd : SHN_PAL.jadeHi; ctx.lineWidth = 0.9; poly(ctx, [[11, -8], [20, -6]]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.4; poly(ctx, [[-10, -2], [16, -2]]); ctx.stroke();
  ctx.strokeStyle = back ? '#3a2e31' : SHN_PAL.bootHi; ctx.lineWidth = 1; poly(ctx, [[-7, -20], [-8, -6]]); ctx.stroke();
  ctx.restore();
}
function shnLeg(ctx, hip, knee, foot, s, f, R, back) {
  const w0 = R.lw * 0.76, w1 = R.lw * 0.58, w2 = R.lw * 0.5;
  const n0 = shnSideV(hip, knee, w0), n1 = shnSideV(hip, knee, w1), n2 = shnSideV(knee, foot, w1), n3 = shnSideV(knee, foot, w2);
  const ank = shnMix(knee, foot, 0.86);
  const pts = [[hip[0] + n0[0], hip[1] + n0[1]], [knee[0] + n1[0], knee[1] + n1[1]], [knee[0] + n2[0], knee[1] + n2[1]], [ank[0] + n3[0], ank[1] + n3[1]], [ank[0] - n3[0], ank[1] - n3[1]], [knee[0] - n2[0], knee[1] - n2[1]], [knee[0] - n1[0], knee[1] - n1[1]], [hip[0] - n0[0], hip[1] - n0[1]]];
  const col = back ? '#211b1e' : SHN_PAL.trousers;
  shnFill(ctx, pts, SHN_PAL.ink, SHN_PAL.ink, 2.6);
  ctx.fillStyle = SHN_PAL.ink; circle(ctx, knee[0], knee[1], w1 + 1.3); ctx.fill();
  shnFill(ctx, pts, col, null);
  ctx.fillStyle = col; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  // dobras da calça
  ctx.strokeStyle = back ? 'rgba(80,70,74,0.5)' : SHN_PAL.trousersHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  for (const u of [0.3, 0.62]) { const p = shnMix(hip, knee, u); poly(ctx, [[p[0] + n0[0] * 0.7, p[1] + n0[1] * 0.7], [p[0] - n0[0] * 0.2, p[1] - n0[1] * 0.2 + 3]]); ctx.stroke(); }
  // cano da bota: do meio da canela ao pé, com a faixa de ouro em cima
  const b0 = shnMix(knee, foot, 0.36), nb = shnSideV(knee, foot, w1 * 1.08);
  shnFill(ctx, [[b0[0] + nb[0], b0[1] + nb[1]], [ank[0] + nb[0] * 0.92, ank[1] + nb[1] * 0.92], [ank[0] - nb[0] * 0.92, ank[1] - nb[1] * 0.92], [b0[0] - nb[0], b0[1] - nb[1]]], back ? '#1a1416' : SHN_PAL.boot, SHN_PAL.ink, 1.8);
  ctx.strokeStyle = back ? SHN_PAL.goldLo : SHN_PAL.gold; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'butt';
  poly(ctx, [[b0[0] + nb[0] * 1.05, b0[1] + nb[1] * 1.05], [b0[0] - nb[0] * 1.05, b0[1] - nb[1] * 1.05]]); ctx.stroke();
  shnBoot(ctx, knee, foot, s, f, back);
  // joelheira: placa oval de jade presa por fio de ouro, deitada ao longo da canela, na frente do joelho
  const kd = shnSideV(knee, foot, 1), ka2 = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]);
  const kp = [knee[0] - kd[0] * f * w1 * 0.55, knee[1] - kd[1] * f * w1 * 0.55];
  ctx.save(); ctx.translate(kp[0], kp[1]); ctx.rotate(ka2);
  ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(2 * s, 0, w1 * 0.95 + 1.4, w1 * 0.62 + 1.4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = back ? SHN_PAL.jadeDk : SHN_PAL.jadeMd; ctx.beginPath(); ctx.ellipse(2 * s, 0, w1 * 0.95, w1 * 0.62, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = back ? SHN_PAL.goldLo : SHN_PAL.gold; ctx.lineWidth = 1; poly(ctx, [[-w1 * 0.6, 0], [w1 * 0.9, 0]]); ctx.stroke();
  ctx.fillStyle = back ? SHN_PAL.jade : SHN_PAL.jadeHi; ctx.beginPath(); ctx.ellipse(0, -w1 * 0.24, w1 * 0.36, 1.1 * s, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

// saia de placas sobre a coxa: um painel que desce do cinto acompanhando a coxa e se abre um pouco
function shnTasset(ctx, S, Fr, hipJ, kneeJ, s, wear, lit, back) {
  const R = S.R, tw = R.tw, ka = Math.max(0.55, Fr.fa);
  const hip = S[hipJ] || S.hip, knee = S[kneeJ];
  const top0 = shnAt(S, Fr, 6 * s, -tw * (back ? 1.05 : 0.2) * ka), top1 = shnAt(S, Fr, 6 * s, tw * (back ? 0.35 : 1.08) * ka);
  const m = shnMix(hip, knee, 0.68), nd = shnSideV(hip, knee, R.lw * 1.05);
  const flare = 1.14, fo = Fr.f;
  // o lado de fora do painel (a frente, para a perna da frente) abre mais
  const bot0 = [m[0] + nd[0] * flare * fo * (back ? 1 : 0.9), m[1] + nd[1] * flare * fo * (back ? 1 : 0.9)], bot1 = [m[0] - nd[0] * flare * fo, m[1] - nd[1] * flare * fo];
  const pt = (u, v) => {
    const a = shnMix(top0, top1, v), b = shnMix(bot0, bot1, v);
    // a barra de baixo arredonda: os cantos sobem um pouco
    const k = 1 - u, bow = Math.sin(v * Math.PI) * 3 * s * k;
    const p = shnMix(b, a, u);
    return [p[0], p[1] + bow];
  };
  shnLamellar(ctx, pt, 3, 3, { s, id: back ? 900 : 700, wear, lit, back, under: '#2e2119' });
  // a barra de ouro embaixo
  const hem = [];
  for (let i = 0; i <= 8; i++) hem.push(pt(0, i / 8));
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 3.2 * s; ctx.lineCap = 'round'; poly(ctx, hem); ctx.stroke();
  ctx.strokeStyle = back ? SHN_PAL.goldLo : SHN_PAL.gold; ctx.lineWidth = 1.8 * s; poly(ctx, hem); ctx.stroke();
}

// ---------- o tronco: a couraça lamelar, a gola da túnica, o cinto com o gancho de jade e o disco bi ----------
function shnCuirass(ctx, S, Fr, ex, wear) {
  const R = S.R, s = R.s, tw = R.tw, T = R.torso, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => shnAt(S, Fr, a, b * ka);
  // borda de trás e da frente ao longo do tronco (o peito estufa)
  const bF = a => tw * (0.82 + 0.3 * Math.sin(Math.PI * clamp(a / T, 0, 1) * 0.9)), bB = a => -tw * (0.9 + 0.08 * Math.sin(Math.PI * clamp(a / T, 0, 1)));
  const a0 = 10 * s, a1 = T * 0.9;
  // túnica por baixo: aparece no pescoço e onde a placa caiu
  shnFill(ctx, [at(a0 - 4 * s, bB(a0)), at(a1 + 6 * s, bB(a1) * 0.8), at(a1 + 6 * s, bF(a1) * 0.7), at(a0 - 4 * s, bF(a0))], SHN_PAL.crimson, SHN_PAL.ink, 2.4 * s);
  const pt = (u, v) => { const a = lerp(a0, a1, u); return at(a, lerp(bB(a), bF(a), v)); };
  shnLamellar(ctx, pt, 6, 5, { s, id: 100, wear, lit: ex ? ex.jade : 0.5, under: SHN_PAL.crimsonLo });
  // a borda dos ombros: placa larga com o friso de ouro
  const sh = [at(a1 - 3 * s, bB(a1) * 1.02), at(a1 + 7 * s, bB(a1) * 0.8), at(a1 + 9 * s, bF(a1) * 0.4), at(a1 + 5 * s, bF(a1) * 0.92), at(a1 - 3 * s, bF(a1))];
  shnFill(ctx, sh, SHN_PAL.jadeMd, SHN_PAL.ink, 2 * s);
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.4 * s; poly(ctx, [at(a1 - 1 * s, bB(a1) * 0.96), at(a1 + 3 * s, bF(a1) * 0.6)]); ctx.stroke();
  // gola da túnica: a carmesim cruzada e o forro claro por dentro
  const n0 = at(T * 1.0, -tw * 0.2), n1 = at(T * 1.02, tw * 0.4);
  shnFill(ctx, [at(a1 + 2 * s, -tw * 0.5), n0, n1, at(a1 + 3 * s, tw * 0.62), at(a1 - 2 * s, tw * 0.3)], SHN_PAL.crimson, SHN_PAL.ink, 1.6 * s);
  shnFill(ctx, [at(a1 + 4 * s, -tw * 0.1), at(T * 1.0, tw * 0.02), at(T * 1.0, tw * 0.3), at(a1 + 4 * s, tw * 0.42)], SHN_PAL.white, SHN_PAL.ink, 1.2 * s);
  // o disco bi no peito, como o espelho que guarda o coração (护心镜): o coração da magia, acende com o jade
  const ang = Math.atan2(Fr.uy, Fr.ux) + Math.PI / 2;
  // maior e no lado de trás do peito, abaixo da linha do ombro: de perfil o braço da frente passa à frente dele sem cobrir
  shnBiDisc(ctx, at(T * 0.47, -tw * 0.34), 14.5 * s, lerp(1, 0.86, ka), ex ? ex.jade : 0.5, ex ? ex.glow : 0, ex ? ex.t / 60 : 0, ex ? ex.pulse : 0, ang);
  // placas penduradas pelo fio de ouro (vida baixa): uma na frente da barra da couraça, outra atrás
  if (wear.lost > 0.05) shnHangPlate(ctx, at(a0 + 3 * s, bF(a0) * 0.55), s, ex ? ex.t / 60 : 0, 0);
  if (wear.lost > 0.16) shnHangPlate(ctx, at(a0 + 5 * s, bB(a0) * 0.6), s, ex ? ex.t / 60 : 0, 1.7);
  // a luz do jade cheio sobre a couraça (reforço por cima; o desenho já acende as placas)
  const L = ex ? ex.jade : 0;
  if (L > 0.55) {
    const c = at(T * 0.5, tw * 0.3), R = T * 0.9;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R);
    g.addColorStop(0, `rgba(150,240,175,${(L - 0.55) * 0.5})`); g.addColorStop(1, 'rgba(120,220,150,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], R); ctx.fill();
    ctx.restore();
  }
}
// uma placa solta, pendurada pelo fio de ouro e balançando
function shnHangPlate(ctx, anchor, s, t, ph) {
  const sw = Math.sin(t * 3.1 + ph) * 0.35 + 0.15, L = 14 * s;
  const top = [anchor[0] + Math.sin(sw) * L, anchor[1] + Math.cos(sw) * L];
  ctx.strokeStyle = SHN_PAL.goldHi; ctx.lineWidth = 1 * s; ctx.lineCap = 'round'; poly(ctx, [anchor, top]); ctx.stroke();
  const w = 7.5 * s, h = 14 * s, c = Math.cos(sw), sn = Math.sin(sw);
  const P = (x, y) => [top[0] + x * c + y * sn, top[1] - x * sn + y * c];
  shnPlate(ctx, [P(w, h), P(-w, h), P(-w, 0), P(w, 0)], SHN_TONES[2], 0, 1, s);
}
// o bi: disco de jade com o furo, anéis entalhados, a borda de ouro; a luz vem do miolo. squash = quanto ele aparece de
// lado (o disco está de frente para o oponente; de perfil vira uma elipse estreita)
function shnBiDisc(ctx, c, r, squash, jade, glow, t, pulse, rot = 0) {
  const rx = r * squash, ry = r;
  const heat = clamp(jade * 0.8 + glow * 0.6 + pulse * 0.4, 0, 1);
  ctx.save();
  ctx.translate(c[0], c[1]); ctx.rotate(rot - Math.PI / 2);
  ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(0, 0, rx + 1.8, ry + 1.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = SHN_PAL.gold; ctx.beginPath(); ctx.ellipse(0, 0, rx + 0.8, ry + 0.8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = mixHex(SHN_PAL.jadeMd, SHN_PAL.lit, heat * 0.8); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
  // anéis entalhados (o padrão de grãos do bi)
  ctx.strokeStyle = mixHex(SHN_PAL.jadeDk, SHN_PAL.jadeMd, heat); ctx.lineWidth = 0.9;
  for (const k of [0.78, 0.6]) { ctx.beginPath(); ctx.ellipse(0, 0, rx * k, ry * k, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = mixHex(SHN_PAL.jadeDk, SHN_PAL.jadeHi, heat * 0.6);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.4; circle(ctx, Math.cos(a) * rx * 0.69, Math.sin(a) * ry * 0.69, 0.75); ctx.fill(); }
  // o furo, com a luz saindo
  ctx.fillStyle = heat > 0.55 ? SHN_PAL.litCore : SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.3, ry * 0.3, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-rx * 0.15, -ry * 0.2, rx * 0.62, ry * 0.62, 0, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  ctx.restore();
  // brilho por cima (some em palco claro, por isso o disco já é claro por si)
  if (heat > 0.3) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const R = r * (2.4 + heat * 1.6), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], R);
    g.addColorStop(0, `rgba(190,255,205,${0.42 * heat})`); g.addColorStop(1, 'rgba(120,230,160,0)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], R); ctx.fill();
    ctx.restore();
  }
}
// cinto largo de couro com tachas de ouro e o gancho de jade (带钩) na frente
function shnBelt(ctx, S, Fr) {
  const R = S.R, s = R.s, tw = R.tw, ka = Math.max(0.5, Fr.fa);
  const at = (a, b) => shnAt(S, Fr, a, b * ka);
  shnFill(ctx, [at(2 * s, -tw * 0.98), at(2 * s, tw * 1.0), at(13 * s, tw * 0.96), at(13 * s, -tw * 0.96)], SHN_PAL.leather, SHN_PAL.ink, 2 * s);
  ctx.strokeStyle = SHN_PAL.leatherHi; ctx.lineWidth = 1.2 * s; poly(ctx, [at(11 * s, -tw * 0.9), at(11 * s, tw * 0.92)]); ctx.stroke();
  ctx.fillStyle = SHN_PAL.gold;
  for (let i = 0; i < 5; i++) { const p = at(7.5 * s, lerp(-tw * 0.82, tw * 0.5, i / 4)); circle(ctx, p[0], p[1], 1.4 * s); ctx.fill(); }
  // o gancho: um S de jade com a cabeça de dragão na ponta
  const k = at(7.5 * s, tw * 0.82), d = [Fr.nx, Fr.ny], u = [Fr.ux, Fr.uy];
  const H = (x, y) => [k[0] + d[0] * x * s + u[0] * y * s, k[1] + d[1] * x * s + u[1] * y * s];
  ctx.lineCap = 'round';
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 5.4 * s; poly(ctx, catmullPts([H(-7, 1), H(-2, 3), H(3, 1), H(7, 3)], 2)); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.jade; ctx.lineWidth = 3.4 * s; poly(ctx, catmullPts([H(-7, 1), H(-2, 3), H(3, 1), H(7, 3)], 2)); ctx.stroke();
  ctx.fillStyle = SHN_PAL.jadeMd; ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1.2;
  circle(ctx, H(8, 2)[0], H(8, 2)[1], 2.6 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SHN_PAL.gold; circle(ctx, H(-7, 1)[0], H(-7, 1)[1], 2 * s); ctx.fill();
}
// os cordões de ouro com o pingente (um bi pequeno) e a borla vermelha
function shnCords(ctx, ex, s) {
  if (!ex) return;
  for (const r of ex.cords) {
    if (!r.ready) continue;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = SHN_PAL.ink; taper(ctx, pts, 3.4 * s, 2.4 * s); ctx.fill();
    ctx.fillStyle = SHN_PAL.gold; taper(ctx, pts, 2 * s, 1.2 * s); ctx.fill();
  }
  const r = ex.cords[0];
  if (r.ready) {
    const q = r.pts[r.pts.length - 1];
    ctx.fillStyle = SHN_PAL.ink; circle(ctx, q[0], q[1] + 3 * s, 5.6 * s); ctx.fill();
    ctx.fillStyle = SHN_PAL.jade; circle(ctx, q[0], q[1] + 3 * s, 4.4 * s); ctx.fill();
    ctx.fillStyle = SHN_PAL.ink; circle(ctx, q[0], q[1] + 3 * s, 1.4 * s); ctx.fill();
    ctx.strokeStyle = SHN_PAL.tassel; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { poly(ctx, [[q[0] + i * 1.1, q[1] + 8 * s], [q[0] + i * 1.6, q[1] + 15 * s]]); ctx.stroke(); }
  }
}

// ---------- braços: manga carmesim, braçadeira de placas, punho; a ombreira em cabeça de fera ----------
function shnArm(ctx, S, e, h, s, R, back, wear, lit) {
  const sh = S.sh, w0 = R.lw * 0.66, w1 = R.lw * 0.54, w2 = R.lw * 0.46;
  const wrist = shnMix(e, h, 0.86);
  const a = shnSideV(sh, e, w0), b = shnSideV(sh, e, w1), c = shnSideV(e, wrist, w1 * 1.05), d = shnSideV(e, wrist, w2);
  // manga da túnica no braço
  shnFill(ctx, [[sh[0] + a[0], sh[1] + a[1]], [e[0] + b[0], e[1] + b[1]], [e[0] - b[0], e[1] - b[1]], [sh[0] - a[0], sh[1] - a[1]]], back ? SHN_PAL.crimsonLo : SHN_PAL.crimson, SHN_PAL.ink, 2.2);
  ctx.fillStyle = SHN_PAL.ink; circle(ctx, e[0], e[1], w1 + 1.2); ctx.fill();
  ctx.fillStyle = back ? SHN_PAL.crimsonLo : SHN_PAL.crimson; circle(ctx, e[0], e[1], w1); ctx.fill();
  if (!back) { ctx.strokeStyle = SHN_PAL.crimsonHi; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; poly(ctx, [[lerp(sh[0], e[0], 0.3) + a[0] * 0.5, lerp(sh[1], e[1], 0.3) + a[1] * 0.5], [lerp(sh[0], e[0], 0.85) + b[0] * 0.5, lerp(sh[1], e[1], 0.85) + b[1] * 0.5]]); ctx.stroke(); }
  // braçadeira: duas fileiras de placas ao longo do antebraço, com as faixas de ouro nas pontas
  const e1 = shnMix(e, wrist, 0.12);
  const pt = (u, v) => { const p = shnMix(e1, wrist, u), k = lerp(1.1, 0.9, u); return [p[0] + lerp(-c[0], c[0], v) * k, p[1] + lerp(-c[1], c[1], v) * k]; };
  shnLamellar(ctx, (u, v) => pt(v, u), 2, 3, { s, id: back ? 300 : 400, wear, lit, back, under: '#2e2119' });
  for (const u of [0.02, 1]) { const p = shnMix(e1, wrist, u); ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'butt'; poly(ctx, [[p[0] + d[0] * 1.3, p[1] + d[1] * 1.3], [p[0] - d[0] * 1.3, p[1] - d[1] * 1.3]]); ctx.stroke(); ctx.strokeStyle = back ? SHN_PAL.goldLo : SHN_PAL.gold; ctx.lineWidth = 2 * s; poly(ctx, [[p[0] + d[0] * 1.2, p[1] + d[1] * 1.2], [p[0] - d[0] * 1.2, p[1] - d[1] * 1.2]]); ctx.stroke(); }
}
// punho: fechado na haste (alinhado com ela) ou solto
function shnFist(ctx, S, h, e, s, back, onShaft) {
  const A = onShaft ? shnAxis(S) : null;
  const ang = A ? Math.atan2(A.uy, A.ux) : Math.atan2(h[1] - e[1], h[0] - e[0]);
  const f = Math.sign(S.face) || 1;
  ctx.save();
  ctx.translate(h[0], h[1]); ctx.rotate(ang); ctx.scale(s, s * (A ? (Math.cos(ang) * f >= 0 ? 1 : -1) : 1));
  ctx.fillStyle = back ? SHN_PAL.skinShade : SHN_PAL.skin; ctx.strokeStyle = SHN_PAL.skinLine; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(-6, -7, 12, 13, 4.2); ctx.fill(); ctx.stroke();
  // os nós dos dedos fechados por cima da haste e o polegar
  ctx.strokeStyle = SHN_PAL.skinLine; ctx.lineWidth = 0.9;
  for (let i = -1; i <= 1; i++) { poly(ctx, [[i * 3.4, -6.4], [i * 3.4, -2]]); ctx.stroke(); }
  ctx.fillStyle = back ? SHN_PAL.skinShade : SHN_PAL.skin; ctx.beginPath(); ctx.ellipse(-4, 4, 4, 2.8, 0.4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// a ombreira: cabeça de fera de jade (吞肩) sobre o ombro; o braço sai da boca, os dentes de ouro mordem a manga
function shnPauldron(ctx, S, e, s, back, lit) {
  const sh = S.sh;
  let ax = e[0] - sh[0], ay = e[1] - sh[1];
  const d = Math.hypot(ax, ay) || 1; ax /= d; ay /= d;
  let px = -ay, py = ax;
  if (py > 0) { px = -px; py = -py; }      // o lado de fora (de cima) da cabeça de fera
  const k = 0.78;
  const A = (t, o) => [sh[0] + (ax * (t - 2) + px * (o + 2)) * s * k, sh[1] + (ay * (t - 2) + py * (o + 2)) * s * k];
  const body = back ? SHN_PAL.jadeDeep : mixHex(SHN_PAL.jadeDk, SHN_PAL.jadeMd, 0.35 + lit * 0.4), mask = back ? SHN_PAL.jadeMd : SHN_PAL.jadeHi;
  // juba em cachos atrás da cabeça da fera
  for (let i = 0; i < 4; i++) {
    const c = A(-5 + i * 4.5, 14 + (i % 2) * 2.5);
    ctx.fillStyle = SHN_PAL.ink; circle(ctx, c[0], c[1], 6 * s * k); ctx.fill();
    ctx.fillStyle = back ? SHN_PAL.jadeDeep : SHN_PAL.jadeDk; circle(ctx, c[0], c[1], 4.8 * s * k); ctx.fill();
    ctx.strokeStyle = back ? SHN_PAL.jadeDk : SHN_PAL.jadeMd; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(c[0], c[1], 2.4 * s * k, 0.4, 4.4); ctx.stroke();
  }
  // o crânio e o focinho, apontando ao longo do braço; a maxila de baixo fica aberta em volta da manga
  shnFill(ctx, catmullPts([A(-8, -1), A(-7, 9), A(2, 16), A(13, 15), A(21, 11), A(28, 7), A(29, 2), A(24, 0), A(14, 0), A(5, -3)], 2), body, SHN_PAL.ink, 2.4);
  shnFill(ctx, [A(8, -4), A(14, -11), A(24, -9), A(26, -5), A(17, -5)], back ? SHN_PAL.jadeDeep : SHN_PAL.jadeDk, SHN_PAL.ink, 1.8);
  // a máscara clara do focinho, a boca escura e as presas de ouro mordendo a manga
  shnFill(ctx, catmullPts([A(13, 2), A(18, 8), A(26, 7), A(28, 3), A(22, 1.5)], 2), mask, null);
  shnFill(ctx, [A(13, 0), A(27, 1), A(25, -5), A(15, -5)], SHN_PAL.ink, null);
  ctx.fillStyle = '#fff3cf'; ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 0.8;
  for (const [t0, o0, d] of [[16, 0, -1], [21, 0.6, -1], [18, -5, 1], [23, -4.6, 1]]) { poly(ctx, [A(t0, o0), A(t0 + 1.8, o0 + d * 4.4), A(t0 + 3.6, o0)]); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // sobrancelha em voluta, o olho de ouro em fenda e a narina
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  poly(ctx, catmullPts([A(5, 12), A(11, 15.5), A(17, 13.5), A(16.5, 10)], 2)); ctx.stroke();
  const eye = A(14, 8.5);
  ctx.fillStyle = SHN_PAL.goldHi; ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(eye[0], eye[1], 3.6 * s * k, 2.6 * s * k, Math.atan2(ay, ax), 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(eye[0], eye[1], 0.8 * s, 2.3 * s * k, Math.atan2(ay, ax), 0, TAU); ctx.fill();
  ctx.fillStyle = SHN_PAL.ink; const nose = A(27.5, 5); circle(ctx, nose[0], nose[1], 1.2 * s); ctx.fill();
  ctx.strokeStyle = back ? SHN_PAL.jadeMd : SHN_PAL.jadeHi; ctx.lineWidth = 1.2; poly(ctx, catmullPts([A(-4, 7), A(2, 12), A(9, 13)], 2)); ctx.stroke();
  // o friso de ouro na nuca da fera
  ctx.strokeStyle = back ? SHN_PAL.goldLo : SHN_PAL.gold; ctx.lineWidth = 1.8;
  poly(ctx, catmullPts([A(-6, 0), A(-5.5, 8), A(1, 14)], 2)); ctx.stroke();
}

// ---------- cabeça ----------
function shnHead(ctx, S, ex, env, wear) {
  const R = S.R, hr = R.hr, H = shnHeadFrame(S), t = env.time;
  const k = Math.max(0.5, H.fa), P = (x, y) => [x * hr, y * hr];
  ctx.save();
  ctx.transform(H.nx * k, H.ny * k, -H.ux, -H.uy, S.head[0], S.head[1]);
  // a massa do cabelo puxada para cima, atrás
  shnFill(ctx, catmullPts([P(0.1, -0.95), P(-0.4, -1.02), P(-0.9, -0.7), P(-1.08, -0.1), P(-0.98, 0.5), P(-0.74, 0.8), P(-0.4, 0.62), P(-0.2, -0.2)], 2), SHN_PAL.hair, SHN_PAL.ink, 2);
  // o rosto de perfil: testa reta, arco da sobrancelha, nariz reto e firme, boca fechada, queixo quadrado e mandíbula larga
  const face = [P(-0.7, -0.56), P(-0.42, -0.9), P(0.2, -0.98), P(0.68, -0.74), P(0.84, -0.42), P(0.92, -0.3), P(0.88, -0.2), P(0.98, 0.06), P(1.1, 0.18), P(0.98, 0.26), P(0.96, 0.36), P(0.98, 0.46), P(0.92, 0.52), P(0.94, 0.66), P(0.9, 0.84), P(0.62, 0.98), P(0.18, 0.96), P(-0.24, 0.72), P(-0.58, 0.42), P(-0.72, 0.0)];
  shnFill(ctx, face, SHN_PAL.skin, SHN_PAL.skinLine, 1.8);
  // sombra da mandíbula e da bochecha, e a barba rente
  shnFill(ctx, [P(-0.72, 0.0), P(-0.58, 0.42), P(-0.24, 0.72), P(0.18, 0.96), P(0.3, 0.74), P(0.06, 0.48), P(-0.16, 0.12), P(-0.56, -0.12)], SHN_PAL.skinShade, null);
  shnFill(ctx, [P(0.2, 0.62), P(0.6, 0.6), P(0.9, 0.66), P(0.9, 0.84), P(0.62, 0.98), P(0.2, 0.94)], SHN_PAL.stubble, null);
  // maçã do rosto marcada
  ctx.strokeStyle = SHN_PAL.skinShade; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(0.26, 0.12), P(0.46, 0.3), P(0.5, 0.48)], 2)); ctx.stroke();
  // orelha
  shnFill(ctx, catmullPts([P(-0.2, -0.16), P(-0.38, -0.2), P(-0.42, 0.06), P(-0.3, 0.24), P(-0.16, 0.14)], 2), SHN_PAL.skin, SHN_PAL.skinLine, 1.4);
  ctx.strokeStyle = SHN_PAL.skinShade; ctx.lineWidth = 1; poly(ctx, catmullPts([P(-0.24, -0.08), P(-0.32, 0.02), P(-0.24, 0.14)], 2)); ctx.stroke();
  // o olho: estreito e firme; conjurando, acende em verde-jade
  const blink = Math.sin(t * 0.9 + 1.3) > 0.985 ? 0.15 : 1, eye = ex ? ex.eye : 0;
  ctx.fillStyle = '#f4ecdc'; ctx.beginPath(); ctx.ellipse(0.6 * hr, -0.26 * hr, 5.4, 2.6 * blink, -0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = eye > 0.2 ? mixHex('#3a2a1c', SHN_PAL.lit, eye) : '#3a2a1c'; circle(ctx, 0.66 * hr, -0.26 * hr, 2.5 * blink); ctx.fill();
  ctx.fillStyle = eye > 0.5 ? SHN_PAL.litCore : '#0c0806'; circle(ctx, 0.67 * hr, -0.26 * hr, 1.2 * blink); ctx.fill();
  ctx.strokeStyle = SHN_PAL.skinLine; ctx.lineWidth = 1.8; poly(ctx, [P(0.4, -0.3), P(0.6, -0.36), P(0.84, -0.3)]); ctx.stroke();
  ctx.lineWidth = 1; poly(ctx, [P(0.46, -0.18), P(0.74, -0.18)]); ctx.stroke();
  // sobrancelha forte, grossa, descendo para o nariz (sério)
  ctx.fillStyle = SHN_PAL.hair;
  poly(ctx, [P(0.24, -0.54), P(0.52, -0.6), P(0.86, -0.46), P(0.84, -0.38), P(0.54, -0.46), P(0.26, -0.44)]); ctx.closePath(); ctx.fill();
  // ruga entre as sobrancelhas e o vinco do nariz
  ctx.strokeStyle = SHN_PAL.skinShade; ctx.lineWidth = 1.1;
  poly(ctx, [P(0.9, -0.5), P(0.92, -0.38)]); ctx.stroke();
  poly(ctx, catmullPts([P(0.86, 0.22), P(0.76, 0.3), P(0.66, 0.36)], 2)); ctx.stroke();
  // boca firme, o canto caído
  ctx.strokeStyle = SHN_PAL.lip; ctx.lineWidth = 1.6;
  poly(ctx, [P(0.98, 0.5), P(0.86, 0.52), P(0.74, 0.56)]); ctx.stroke();
  // a linha do cabelo: costeleta e a testa limpa, tudo puxado para o coque
  shnFill(ctx, catmullPts([P(0.5, -0.88), P(0.2, -1.0), P(-0.4, -1.02), P(-0.84, -0.66), P(-0.56, -0.36), P(-0.2, -0.36), P(-0.06, -0.06), P(0.04, -0.4), P(0.22, -0.72)], 2), SHN_PAL.hair, SHN_PAL.ink, 1.8);
  ctx.strokeStyle = SHN_PAL.hairHi; ctx.lineWidth = 1.2;
  for (const o of [-0.2, 0, 0.2]) { poly(ctx, catmullPts([P(0.36 + o * 0.2, -0.86), P(-0.1 + o, -0.9), P(-0.5 + o * 0.6, -0.86)], 2)); ctx.stroke(); }
  // o coque e a coroa de jade (guan) atravessada pelo grampo de ouro
  shnFill(ctx, catmullPts([P(-0.42, -0.94), P(-0.6, -1.2), P(-0.34, -1.42), P(-0.04, -1.3), P(-0.06, -0.98)], 2), SHN_PAL.hair, SHN_PAL.ink, 1.8);
  // a coroa (guan): a capa curva de jade que veste o coque, inclinada para a frente, a crista no alto e o friso de ouro
  const lit = ex ? ex.jade : 0.5, jc = mixHex(SHN_PAL.jadeMd, SHN_LIT, lit * 0.45);
  const guan = catmullPts([P(-0.62, -0.98), P(-0.72, -1.22), P(-0.6, -1.48), P(-0.3, -1.62), P(0.04, -1.58), P(0.22, -1.38), P(0.18, -1.12), P(0.06, -0.96)], 2);
  shnFill(ctx, guan, jc, SHN_PAL.ink, 2.2);
  // a crista: três ondas de jade no alto, como nuvem
  shnFill(ctx, catmullPts([P(-0.46, -1.52), P(-0.4, -1.74), P(-0.22, -1.7), P(-0.14, -1.86), P(0.02, -1.74), P(0.16, -1.8), P(0.18, -1.56), P(-0.06, -1.56)], 2), SHN_PAL.jadeDk, SHN_PAL.ink, 1.7);
  ctx.strokeStyle = SHN_PAL.jadeHi; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
  poly(ctx, catmullPts([P(-0.5, -1.38), P(-0.24, -1.5), P(0.04, -1.46)], 2)); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.9; poly(ctx, catmullPts([P(-0.62, -1.04), P(-0.26, -1.02), P(0.08, -1.0)], 2)); ctx.stroke();
  // os veios do jade
  ctx.strokeStyle = 'rgba(232,248,232,0.6)'; ctx.lineWidth = 0.9; poly(ctx, catmullPts([P(-0.56, -1.14), P(-0.3, -1.26), P(-0.12, -1.2)], 2)); ctx.stroke();
  // o grampo de ouro atravessado, com a conta de jade na ponta
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; poly(ctx, [P(-1.08, -1.14), P(0.44, -1.32)]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 2; poly(ctx, [P(-1.08, -1.14), P(0.44, -1.32)]); ctx.stroke();
  ctx.fillStyle = SHN_PAL.jade; ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1; circle(ctx, 0.48 * hr, -1.33 * hr, 2.9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SHN_PAL.goldHi; circle(ctx, -1.1 * hr, -1.14 * hr, 1.9); ctx.fill();
  ctx.restore();
  // olho aceso: um brilho verde pequeno por cima, só no olho (some em palco claro, por isso o olho já é claro por si;
  // grande demais, o aditivo lava o rosto inteiro de branco)
  if (ex && ex.eye > 0.2) {
    const e = shnHeadPt(S, H, 0.66, -0.26), r = 8 * ex.eye;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], r);
    g.addColorStop(0, `rgba(130,235,165,${0.5 * ex.eye})`); g.addColorStop(1, 'rgba(80,200,130,0)');
    ctx.fillStyle = g; circle(ctx, e[0], e[1], r); ctx.fill();
    ctx.restore();
  }
  void wear;
}
// as duas fitas vermelhas da coroa: pano chato que torce, com a barra de ouro
function shnRibbons(ctx, ex, s, t) {
  if (!ex) return;
  ex.ribbons.forEach((r, i) => {
    if (!r.ready) return;
    const pts = catmullPts(r.pts.map(p => [p[0], p[1]]), 2), n = pts.length;
    const L = [], Rr = [];
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const tw = Math.cos(k * 0.45 + t * 3 + i * 2), w = lerp(5.6, 4, k / (n - 1)) * s * (0.35 + 0.65 * Math.abs(tw));
      L.push([pts[k][0] - dy * w, pts[k][1] + dx * w]); Rr.push([pts[k][0] + dy * w, pts[k][1] - dx * w]);
    }
    // rabo de andorinha na ponta
    const e = pts[n - 1], q = pts[n - 2], ex2 = e[0] - q[0], ey2 = e[1] - q[1], el = Math.hypot(ex2, ey2) || 1;
    const tip = [e[0] - ex2 / el * 3 * s, e[1] - ey2 / el * 3 * s];
    const outl = L.concat([[L[n - 1][0] + ex2 / el * 6 * s, L[n - 1][1] + ey2 / el * 6 * s], tip, [Rr[n - 1][0] + ex2 / el * 6 * s, Rr[n - 1][1] + ey2 / el * 6 * s]], Rr.slice().reverse());
    shnFill(ctx, outl, i ? SHN_PAL.crimsonLo : SHN_PAL.tassel, SHN_PAL.ink, 2.2);
    ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round'; poly(ctx, L); ctx.stroke();
  });
}

// ---------- o guandao "Crescente de Jade" ----------
// a lâmina (偃月): fio convexo largo que varre até a ponta; nas costas o entalhe e o esporão; nuvem entalhada perto da boca
function shnBladeShape(A) {
  const s = A.s, L = A.L, t0 = L - SHN_BLADE * s;
  const T = (u, o) => A.P(t0 + u * SHN_BLADE * s, o * s);
  // o fio sobe largo e a ponta se curva para as costas: a lua deitada
  const edge = catmullPts([T(0, 6), T(0.14, 16), T(0.34, 25), T(0.54, 28), T(0.72, 24), T(0.86, 14), T(0.96, 2), T(1.02, -9)], 3);
  const spine = [T(1.02, -9), T(0.95, -11), T(0.84, -10), T(0.74, -9), T(0.71, -3.5), T(0.65, -4.5), T(0.6, -13), T(0.54, -9), T(0.32, -7), T(0.08, -6.5), T(0, -6)];
  return { edge, spine, T, t0 };
}
function shnDrawBlade(ctx, A, heat, alpha = 1) {
  const s = A.s, B = shnBladeShape(A), T = B.T;
  const outline = B.edge.concat(B.spine.slice(1));
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 4 * s; poly(ctx, outline); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = mixHex(SHN_PAL.jadeMd, SHN_PAL.lit, heat * 0.55); ctx.fill();
  // o fio: faixa clara ao longo da borda convexa (o jade polido)
  const bevel = catmullPts([T(0.04, 4), T(0.16, 11), T(0.34, 19), T(0.54, 21.5), T(0.72, 18), T(0.86, 9), T(0.95, -2), T(1.0, -8)], 3);
  ctx.fillStyle = mixHex(SHN_PAL.jadeHi, SHN_PAL.litCore, heat);
  poly(ctx, B.edge.concat(bevel.slice().reverse())); ctx.closePath(); ctx.fill();
  // veios por dentro do jade
  ctx.strokeStyle = 'rgba(232,248,232,0.7)'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
  poly(ctx, catmullPts([T(0.12, -2), T(0.36, 4), T(0.6, 2), T(0.82, 6)], 2)); ctx.stroke();
  ctx.strokeStyle = 'rgba(18,69,47,0.45)';
  poly(ctx, catmullPts([T(0.2, 8), T(0.42, 12), T(0.62, 9)], 2)); ctx.stroke();
  // a nuvem entalhada (voluta) perto da boca de dragão
  ctx.strokeStyle = SHN_PAL.jadeDeep; ctx.lineWidth = 1.4 * s;
  const c = T(0.24, 3);
  ctx.beginPath();
  for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU * 1.3, r = (1.2 + i * 0.32) * s, x = c[0] + (A.ux * Math.cos(a) + A.nx * Math.sin(a)) * r, y = c[1] + (A.uy * Math.cos(a) + A.ny * Math.sin(a)) * r; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
  poly(ctx, catmullPts([T(0.3, 7), T(0.38, 11), T(0.46, 8)], 2)); ctx.stroke();
  // contorno de ouro fino nas costas (o reforço da lâmina)
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.2 * s; poly(ctx, B.spine.slice(5)); ctx.stroke();
  ctx.restore();
  if (heat > 0.25) {
    // aceso: o jade brilha por cima (aditivo, só reforço)
    const m = T(0.5, 12);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const R = (40 + 30 * heat) * s, g = ctx.createRadialGradient(m[0], m[1], 0, m[0], m[1], R);
    g.addColorStop(0, `rgba(200,255,215,${0.45 * heat * alpha})`); g.addColorStop(1, 'rgba(110,220,150,0)');
    ctx.fillStyle = g; circle(ctx, m[0], m[1], R); ctx.fill();
    ctx.restore();
  }
}
// a boca de dragão de ouro mordendo a base da lâmina, a crina voltada para a haste
function shnDragonMouth(ctx, A) {
  const s = A.s, L = A.L, m0 = L - (SHN_BLADE + SHN_MOUTH) * s;
  const T = (t, o) => A.P(m0 + t * s, o * s);
  ctx.lineJoin = 'round';
  // crina em chamas para trás
  shnFill(ctx, catmullPts([T(-6, -3), T(-2, -9), T(4, -7), T(6, -12), T(11, -8)], 2).concat([T(11, -4), T(-4, -2)]), SHN_PAL.goldLo, SHN_PAL.ink, 1.6 * s);
  // a cabeça: maxilar de cima e de baixo abertos sobre a lâmina
  shnFill(ctx, [T(-2, -5.5), T(6, -7), T(13, -6.5), T(17, -3), T(16, 0), T(17, 3.5), T(12, 6.5), T(5, 7), T(-2, 5.5)], SHN_PAL.gold, SHN_PAL.ink, 2 * s);
  ctx.fillStyle = SHN_PAL.goldHi; poly(ctx, [T(1, -4.4), T(9, -5.6), T(13, -4)]); ctx.lineWidth = 1.4 * s; ctx.strokeStyle = SHN_PAL.goldHi; ctx.stroke();
  // olho e dentes
  ctx.fillStyle = SHN_PAL.ink; const e = T(9, -3.6); circle(ctx, e[0], e[1], 1.4 * s); ctx.fill();
  ctx.fillStyle = SHN_PAL.jadeHi; circle(ctx, e[0] - 0.3 * s, e[1] - 0.3 * s, 0.6 * s); ctx.fill();
  ctx.fillStyle = '#fff6dc';
  for (let i = 0; i < 2; i++) { poly(ctx, [T(13 + i * 2, -2.6), T(14 + i * 2, 0), T(15 + i * 2, -2.4)]); ctx.closePath(); ctx.fill(); }
  // o colar de ouro que prende a lâmina
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'butt';
  poly(ctx, [T(-3, -6.4), T(-3, 6.4)]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.goldHi; ctx.lineWidth = 1.2 * s; poly(ctx, [T(-3, -5.6), T(-3, 5.6)]); ctx.stroke();
}
function shnShaft(ctx, A, up) {
  const s = A.s, L = A.L, m0 = L - (SHN_BLADE + SHN_MOUTH) * s;
  ctx.lineCap = 'round';
  // haste laqueada escura, o reflexo do verniz do lado de cima
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 8.6 * s; poly(ctx, [A.P(12 * s), A.P(m0)]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.lacquer; ctx.lineWidth = 6 * s; poly(ctx, [A.P(12 * s), A.P(m0)]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.lacquerHi; ctx.lineWidth = 1.4 * s; poly(ctx, [A.P(16 * s, up * 1.5 * s), A.P(m0 - 4 * s, up * 1.5 * s)]); ctx.stroke();
  // anéis de ouro
  ctx.lineCap = 'butt';
  for (const u of [0.18, 0.4, 0.62]) {
    const t = u * L;
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 9.6 * s; poly(ctx, [A.P(t - 2.2 * s), A.P(t + 2.2 * s)]); ctx.stroke();
    ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 7.6 * s; poly(ctx, [A.P(t - 1.6 * s), A.P(t + 1.6 * s)]); ctx.stroke();
    ctx.strokeStyle = SHN_PAL.goldHi; ctx.lineWidth = 1 * s; poly(ctx, [A.P(t - 1.4 * s, up * 2 * s), A.P(t + 1.4 * s, up * 2 * s)]); ctx.stroke();
  }
  // enrolamento de cordão vermelho na pega de cima
  const w0 = 0.46 * L, w1 = 0.56 * L;
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 8.4 * s; poly(ctx, [A.P(w0), A.P(w1)]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.tasselLo; ctx.lineWidth = 6.6 * s; poly(ctx, [A.P(w0), A.P(w1)]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.tassel; ctx.lineWidth = 1.4 * s;
  for (let t = w0; t < w1 - 2 * s; t += 3.6 * s) { poly(ctx, [A.P(t, -3.2 * s), A.P(t + 2.6 * s, 3.2 * s)]); ctx.stroke(); }
  // a ponteira de bronze (鐏): colar e o espigão
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 9 * s; poly(ctx, [A.P(10 * s), A.P(16 * s)]); ctx.stroke();
  ctx.strokeStyle = SHN_PAL.bronze; ctx.lineWidth = 7 * s; poly(ctx, [A.P(10.6 * s), A.P(15.4 * s)]); ctx.stroke();
  shnFill(ctx, [A.P(11 * s, 4.4 * s), A.P(-7 * s, 0), A.P(11 * s, -4.4 * s)], SHN_PAL.bronze, SHN_PAL.ink, 2 * s);
  ctx.strokeStyle = SHN_PAL.bronzeHi; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round'; poly(ctx, [A.P(9 * s, up * 2.4 * s), A.P(-3 * s, up * 0.6 * s)]); ctx.stroke();
}
// a borla de crina vermelha: tufo de fios presos num nó de ouro
function shnTassel(ctx, A, rope) {
  const s = A.s, tie = A.P(A.L - (SHN_BLADE + SHN_MOUTH + 2) * s, -3 * s);
  if (rope && rope.ready) {
    const pts = catmullPts(rope.pts.map(p => [p[0], p[1]]), 2);
    ctx.fillStyle = SHN_PAL.ink; taper(ctx, pts, 7 * s, 12 * s); ctx.fill();
    ctx.fillStyle = SHN_PAL.tasselLo; taper(ctx, pts, 5.4 * s, 10 * s); ctx.fill();
    ctx.strokeStyle = SHN_PAL.tasselHi; ctx.lineWidth = 0.9 * s; ctx.lineCap = 'round';
    for (const o of [-2.4, 0, 2.4]) {
      poly(ctx, pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / d * o * s * (0.5 + i / pts.length), p[1] + (b[0] - a[0]) / d * o * s * (0.5 + i / pts.length)]; }));
      ctx.stroke();
    }
  }
  ctx.fillStyle = SHN_PAL.gold; ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1.4;
  circle(ctx, tie[0], tie[1], 3.8 * s); ctx.fill(); ctx.stroke();
}
// o guandao inteiro; X = aparelho (borla com física); sem ele (guandao solto nas cenas) a borla pende reta
function shnGuandao(ctx, A, X, heat, alpha = 1) {
  const up = A.ny < 0 ? 1 : -1;
  ctx.save();
  ctx.globalAlpha *= alpha;
  shnShaft(ctx, A, up);
  shnTassel(ctx, A, X ? X.tassel : null);
  shnDragonMouth(ctx, A);
  ctx.restore();
  shnDrawBlade(ctx, A, heat, alpha);
}
function shnDrawSpear(ctx, S, view) {
  const A = shnAxis(S);
  if (!A) return;
  const X = view && view.extra && view.extra.shn ? view.extra : null;
  const heat = clamp(Math.max(S.P[PX.glow], X ? X.glow : 0), 0, 1);
  shnGuandao(ctx, A, X, heat, S.P[PX.vis]);
}
// guandao solto (cenas, efeitos): base, ponta e o lado do fio
const SHN_FREE_P = typeof NP !== 'undefined' ? new Float32Array(NP) : null;
function shnFreeGuandao(ctx, butt, tip, face, heat = 0, alpha = 1) {
  const S = { butt, tip, face, P: SHN_FREE_P, R: CHARS.shen.R };
  const A = shnAxis(S);
  if (A) shnGuandao(ctx, A, null, heat, alpha);
}

// ---------- o corpo inteiro em camadas ----------
function shnDrawBodyLayer(ctx, S, view, env) {
  const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = shnFrame(S), ex = view && view.extra && view.extra.shn ? view.extra : null;
  const wear = shnArmorWear(ex && ex.F);
  const lit = ex ? ex.jade : 0.5;
  // braço de trás (por trás da haste): manga, braçadeira, punho e a fera de trás
  shnArm(ctx, S, S.eB, S.hB, s, R, true, wear, lit);
  shnFist(ctx, S, S.hB, S.eB, s, true, S.P[PX.sbw] > 0.5 && !!S.tip);
  shnPauldron(ctx, S, S.eB, s, true, lit);
  // pernas, a aba da frente da túnica e a saia de placas
  shnLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true);
  shnTasset(ctx, S, Fr, 'hip', 'kB', s, wear, lit, true);
  shnLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false);
  if (view && view.cloths) for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, S.P[PX.vis]);
  shnTasset(ctx, S, Fr, 'hip', 'kF', s, wear, lit, false);
  // tronco, cinto e cordões
  shnCuirass(ctx, S, Fr, ex, wear);
  shnBelt(ctx, S, Fr);
  shnCords(ctx, ex, s);
  shnHead(ctx, S, ex, env, wear);
}
function shnDrawFrontLayer(ctx, S, view) {
  const R = S.R, s = R.s, ex = view && view.extra && view.extra.shn ? view.extra : null;
  const wear = shnArmorWear(ex && ex.F), lit = ex ? ex.jade : 0.5;
  shnArm(ctx, S, S.eF, S.hF, s, R, false, wear, lit);
  shnFist(ctx, S, S.hF, S.eF, s, false, !!S.tip);
  shnPauldron(ctx, S, S.eF, s, false, lit);
  // vida baixa: uma placa do braço solta, pendurada pelo fio de ouro na frente de tudo (lê na distância da luta)
  if (wear.lost > 0.1) shnHangPlate(ctx, shnMix(S.sh, S.eF, 0.55), s, ex ? ex.t / 60 : 0, 0.9);
}

// ---------- HUD: a fileira de placas de jade com fio de ouro e os pilares de pé ----------
function shnHudLabel(M, F) {
  if (F.shnJade === undefined) return null;
  const n = Math.floor(F.shnJade), k = M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'shnPillar').length;
  if (F.meter >= 100 && k > 0) return { text: `宁为玉碎 · ${k} PILAR${k > 1 ? 'ES' : ''} SOMA${k > 1 ? 'M' : ''}`, color: '#f6d987' };
  if (n < 10) return { text: 'SEM JADE: DEFENDA E ACERTE', color: '#ffb36a' };
  return { text: `JADE ${n}${k ? ` · PILARES ${k}/2` : ''}`, color: '#c9f5d2' };
}
function shnHudDraw(ctx, M, F, B) {
  if (F.shnJade === undefined) return;
  const K = B.K, left = B.side === 0, jade = clamp(F.shnJade / 100, 0, 1), N = 10;
  const step = Math.min(B.w / 13, 22 * K), pw = step * 0.78, ph = 15 * K, y = B.y + B.h + 6 * K;
  const pillars = M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'shnPillar');
  const total = step * N + step * 2.2;
  const x0 = left ? B.x : B.x + B.w - total;
  ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(x0 - 3 * K, y - 3 * K, total + 6 * K, ph + 6 * K);
  // o fio de ouro que liga as placas
  ctx.strokeStyle = SHN_PAL.goldLo; ctx.lineWidth = 2 * K; ctx.beginPath(); ctx.moveTo(x0, y + ph * 0.22); ctx.lineTo(x0 + step * N, y + ph * 0.22); ctx.stroke();
  for (let i = 0; i < N; i++) {
    const idx = left ? i : N - 1 - i, cx = x0 + step * (idx + 0.5), k = clamp(jade * N - i, 0, 1);
    const px = cx - pw / 2;
    ctx.fillStyle = '#123026'; ctx.fillRect(px, y, pw, ph);
    if (k > 0) {
      ctx.fillStyle = k >= 1 ? (jade >= 1 && Math.sin(M.frame * 0.25) > 0 ? '#dcffe6' : '#86cba0') : '#52aa7c';
      ctx.fillRect(px, y + ph * (1 - k), pw, ph * k);
      if (k >= 1) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(px + pw * 0.15, y + ph * 0.12, pw * 0.7, 1.4 * K); }
    }
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 1.4 * K; ctx.strokeRect(px, y, pw, ph);
    ctx.fillStyle = SHN_PAL.gold; ctx.fillRect(cx - 1 * K, y + ph * 0.22 - 1 * K, 2 * K, 2 * K);
  }
  // os pilares de pé: dois cong pequenos, acesos quando estão no palco
  for (let j = 0; j < 2; j++) {
    const cx = left ? x0 + step * (N + 0.7 + j * 0.8) : x0 + step * (0.7 + j * 0.8) - step * 0.2, on = j < pillars.length;
    const w = step * 0.5, h = ph;
    ctx.fillStyle = on ? '#9fd6ad' : 'rgba(150,180,160,0.25)'; ctx.fillRect(cx - w / 2, y, w, h);
    ctx.strokeStyle = on ? SHN_PAL.ink : 'rgba(200,230,210,0.4)'; ctx.lineWidth = 1.4 * K; ctx.strokeRect(cx - w / 2, y, w, h);
    if (on) { ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1 * K; ctx.beginPath(); ctx.moveTo(cx - w / 2, y + h * 0.5); ctx.lineTo(cx + w / 2, y + h * 0.5); ctx.stroke(); }
  }
}

// ---------- o rastro da lâmina ----------
// uma faixa em arco só na lâmina (de 58% da arma até a ponta), com as bordas seguindo o caminho real da ponta: grossa e
// clara na frente, afinando e sumindo atrás, miolo de jade e o fio branco na borda (opaco o bastante para palco claro)
function shnTrailPts(H, sub) {
  const tips = [], roots = [];
  for (let i = 0; i < H.length; i++) {
    const a = H[i], b = H[i + 1];
    const m = b ? sub : 1;
    for (let j = 0; j < m; j++) {
      const u = j / sub;
      let da = b ? b.a - a.a : 0;
      while (da > Math.PI) da -= TAU;
      while (da < -Math.PI) da += TAU;
      const ang = a.a + da * u, hx = b ? lerp(a.hx, b.hx, u) : a.hx, hy = b ? lerp(a.hy, b.hy, u) : a.hy;
      const lt = b ? lerp(a.lt, b.lt, u) : a.lt, lr = b ? lerp(a.lr, b.lr, u) : a.lr, c = Math.cos(ang), sn = Math.sin(ang);
      tips.push([hx + c * lt, hy + sn * lt]); roots.push([hx + c * lr, hy + sn * lr]);
    }
  }
  return { tips, roots };
}
function shnDrawTrail(ctx, ex) {
  if (!ex || !ex.trail || ex.trail.length < 2 || ex.trailA < 0.04) return;
  const a = ex.trailA, { tips, roots } = shnTrailPts(ex.trail, 5), n = tips.length;
  if (n < 3) return;
  // a borda de dentro encosta na de fora para trás: a faixa afina até sumir
  const inner = tips.map((p, i) => { const k = Math.pow(1 - i / (n - 1), 1.3); return [lerp(p[0], roots[i][0], k), lerp(p[1], roots[i][1], k)]; });
  // faixas empilhadas: mais claras e opacas junto da borda de fora e na frente, transparentes para dentro e para trás
  const band = (len, depth, fill) => {
    const m = Math.max(2, Math.min(n, Math.round(n * len)));
    const inn = tips.slice(0, m).map((p, i) => [lerp(p[0], inner[i][0], depth), lerp(p[1], inner[i][1], depth)]);
    ctx.fillStyle = fill; poly(ctx, tips.slice(0, m).concat(inn.reverse())); ctx.closePath(); ctx.fill();
  };
  ctx.save();
  band(1, 1, `rgba(110,206,146,${0.13 * a})`);
  band(0.8, 0.6, `rgba(136,226,168,${0.22 * a})`);
  band(0.65, 0.32, `rgba(184,246,206,${0.42 * a})`);
  band(0.45, 0.14, `rgba(228,255,236,${0.6 * a})`);
  // o fio branco na borda, afinando para trás
  const edge = tips.slice(0, Math.round(n * 0.8));
  if (edge.length > 1) {
    ctx.fillStyle = `rgba(40,120,80,${0.35 * a})`; taper(ctx, edge, 5.2, 0.6); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${0.95 * a})`; taper(ctx, edge, 3.2, 0.3); ctx.fill();
  }
  ctx.restore();
}

Object.assign(CHAR_DEFS.shen.look, {
  attach: shnAttach,
  drawSpear: shnDrawSpear,
  hudLabel: shnHudLabel,
  hudDraw: shnHudDraw,
  drawBack(ctx, S, view, env) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = view && view.extra && view.extra.shn ? view.extra : null;
    ctx.save(); ctx.globalAlpha *= vis;
    shnDrawTrail(ctx, ex);
    shnRibbons(ctx, ex, S.R.s, env.time);
    ctx.restore();
  },
  drawBody(ctx, S, view, env) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= vis;
    shnDrawBodyLayer(ctx, S, view, env);
    ctx.restore();
  },
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= vis;
    shnDrawFrontLayer(ctx, S, view);
    ctx.restore();
  },
});
