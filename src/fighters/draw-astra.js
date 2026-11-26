// Desenho da Astra, a Cartógrafa do Céu: magra e ereta, pele clara, cabelo escuro preso num coque baixo; casaca vinho justa
// com botões de latão e abas até a coxa, calça azul-noite, botas altas de couro. O CHAPÉU é um cone alto de feltro azul-noite
// com fita de latão e aba larga; a ponta mole cai para trás (a corda do aparelho) com uma estrela pendurada. A LUNETA de latão
// tem três gomos que abrem e recolhem (a mola do aparelho estica os gomos com a velocidade da ponta), ocular escura atrás e a
// objetiva de vidro na frente, que brilha no nítido. O SEXTANTE pende do cinto (ou sobe na mão de trás quando ela mede).
// No chão, dois arcos finos marcam a distância focal dos dois lados dela (visíveis para os dois jogadores). HUD: três lentes
// (a ativa acesa) e três estrelas de Exposição. O parado muda com o foco: perto encolhida, médio ereta, longe na ponta do pé.
'use strict';

const AST_INK = '#0d1230', AST_NIGHT = '#1b2450', AST_NIGHT_HI = '#33417e', AST_BRASS = '#c79a3b', AST_BRASS_HI = '#f1d58a';
const AST_BRASS_SH = '#7e5c1c', AST_STAR = '#fff6d8', AST_WINE = '#7a2740', AST_WINE_HI = '#a8405c', AST_WINE_SH = '#521628';
const AST_SKIN = '#e8c9a8', AST_SKIN_SH = '#bf9c7a', AST_HAIR = '#2a1c22', AST_BOOT = '#4a2e1e', AST_BOOT_HI = '#7a5034';
const AST_FOCUS_TXT = ['FOCO PERTO', 'FOCO MÉDIO', 'FOCO LONGE'];
const AST_FOCUS_X = [140, 300, 520];   // espelho de AST_FOCUS_D (a simulação manda; aqui só desenha)

function astFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
function astSide(a, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; }
// trapézio de um osso (a → b) com meias larguras wa e wb
function astLimb(a, b, wa, wb) {
  const n0 = astSide(a, b, wa), n1 = astSide(a, b, wb);
  return [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
}
// estrela de quatro pontas (as da capa, do HUD, das constelações)
function astStar4(ctx, x, y, r, col, a = 0) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = a + i * Math.PI / 4, d = i % 2 ? r * 0.32 : r;
    const px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function astGlow(ctx, x, y, r, rgb, a) {
  if (a < 0.02) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill(); ctx.restore();
}

// ---------- pernas: calça azul-noite justa e bota alta de couro ----------
function astLeg(ctx, hip, knee, foot, s, f, R, back) {
  const w0 = R.lw * 0.6, w1 = R.lw * 0.5, w2 = R.lw * 0.44;
  const boot = [lerp(knee[0], foot[0], 0.18), lerp(knee[1], foot[1], 0.18)];
  astFill(ctx, astLimb(hip, knee, w0, w1), back ? '#0c1028' : '#141a36', AST_INK, 2.4);
  ctx.fillStyle = back ? '#0c1028' : '#141a36'; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  // bota: cano alto com a dobra de latão
  astFill(ctx, astLimb(boot, foot, w2 * 1.15, w2), back ? '#3a2416' : AST_BOOT, AST_INK, 2.4);
  ctx.strokeStyle = AST_BRASS; ctx.lineWidth = 2.2 * s;
  const q = astSide(boot, foot, w2 * 1.15); poly(ctx, [[boot[0] + q[0], boot[1] + q[1]], [boot[0] - q[0], boot[1] - q[1]]]); ctx.stroke();
  if (!back) { ctx.strokeStyle = AST_BOOT_HI; ctx.lineWidth = 1.4; const m = [lerp(boot[0], foot[0], 0.2), lerp(boot[1], foot[1], 0.2)], e = [lerp(boot[0], foot[0], 0.8), lerp(boot[1], foot[1], 0.8)]; poly(ctx, [[m[0] + q[0] * 0.4, m[1] + q[1] * 0.4], [e[0] + q[0] * 0.4, e[1] + q[1] * 0.4]]); ctx.stroke(); }
  // pé: bico fino, salto curto
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save(); ctx.translate(foot[0], Math.min(foot[1], -1)); ctx.rotate(up); ctx.scale(f * s, s);
  astFill(ctx, [[-9, -12], [-10, 0], [-4, 1], [22, 1], [24, -2], [12, -7], [6, -12]], back ? '#3a2416' : AST_BOOT, AST_INK, 2);
  ctx.fillStyle = AST_INK; ctx.fillRect(-10, -1, 7, 3);
  ctx.restore();
}

// ---------- braços: manga vinho, punho claro, luva de couro ----------
function astArm(ctx, sh, e, h, s, R, back) {
  const w0 = R.lw * 0.52, w1 = R.lw * 0.44, w2 = R.lw * 0.38, col = back ? AST_WINE_SH : AST_WINE;
  const wrist = [lerp(e[0], h[0], 0.86), lerp(e[1], h[1], 0.86)];
  const upper = astLimb(sh, e, w0, w1), fore = astLimb(e, wrist, w1, w2);
  astFill(ctx, upper, null, AST_INK, 3); astFill(ctx, fore, null, AST_INK, 3);
  ctx.fillStyle = AST_INK; circle(ctx, e[0], e[1], w1 + 1.4); ctx.fill(); circle(ctx, sh[0], sh[1], w0 + 1.4); ctx.fill();
  astFill(ctx, upper, col, null); astFill(ctx, fore, col, null);
  ctx.fillStyle = col; circle(ctx, e[0], e[1], w1); ctx.fill(); circle(ctx, sh[0], sh[1], w0); ctx.fill();
  if (!back) { ctx.strokeStyle = AST_WINE_HI; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; const a = astSide(sh, e, w0 * 0.5); poly(ctx, [[lerp(sh[0], e[0], 0.15) + a[0], lerp(sh[1], e[1], 0.15) + a[1]], [lerp(sh[0], e[0], 0.8) + a[0], lerp(sh[1], e[1], 0.8) + a[1]]]); ctx.stroke(); }
  // punho de renda clara
  const c = astSide(e, wrist, w2 * 1.3), p0 = [lerp(e[0], wrist[0], 0.82), lerp(e[1], wrist[1], 0.82)];
  astFill(ctx, [[p0[0] + c[0], p0[1] + c[1]], [wrist[0] + c[0] * 1.1, wrist[1] + c[1] * 1.1], [wrist[0] - c[0] * 1.1, wrist[1] - c[1] * 1.1], [p0[0] - c[0], p0[1] - c[1]]], back ? '#cfc4a8' : AST_STAR, AST_INK, 1.4);
}
// mão de luva: punho fechado em volta da luneta, ou aberta (apontando), ou segurando a aba
function astHand(ctx, e, h, s, f, open, back) {
  const a = Math.atan2(h[1] - e[1], h[0] - e[0]);
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(a); ctx.scale(s, s * f);
  const col = back ? '#3a2416' : AST_BOOT;
  if (open) {
    astFill(ctx, [[-3, -6], [8, -6], [10, 4], [-3, 6]], col, AST_INK, 1.6);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const y = -4.4 + i * 3.6; ctx.strokeStyle = AST_INK; ctx.lineWidth = 4.4; poly(ctx, [[8, y], [17, y - 0.5]]); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2.6; poly(ctx, [[8, y], [17, y - 0.5]]); ctx.stroke(); }
  } else {
    astFill(ctx, [[-3, -7], [7, -7.5], [11, -3], [11, 5], [6, 7.5], [-3, 6.5]], col, AST_INK, 1.8);
    ctx.strokeStyle = AST_INK; ctx.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) { poly(ctx, [[7, -4 + i * 3.6], [11, -4 + i * 3.6]]); ctx.stroke(); }
  }
  ctx.restore();
}

// ---------- tronco: casaca vinho com abas, botões de latão, cinto e gola clara ----------
function astTorso(ctx, S, Fr, s) {
  const R = S.R, tw = R.tw * 0.62, k = Math.max(0.55, Fr.fa);
  const at = (a, b) => astBodyAt(S, Fr, a, b * k);
  const T = R.torso;
  const coat = [at(T * 0.98, -tw * 0.85), at(T * 0.98, tw * 0.95), at(T * 0.45, tw * 0.82), at(0, tw * 1.05), at(-T * 0.42, tw * 1.3), at(-T * 0.5, tw * 0.2), at(-T * 0.42, -tw * 0.5), at(-T * 0.46, -tw * 1.3), at(0, -tw * 1.1), at(T * 0.45, -tw * 0.95)];
  astFill(ctx, coat, AST_WINE, AST_INK, 3);
  // a fenda das abas
  ctx.strokeStyle = AST_INK; ctx.lineWidth = 2; poly(ctx, [at(-T * 0.05, tw * 0.12), at(-T * 0.5, tw * 0.2)]); ctx.stroke();
  // luz no peito
  astFill(ctx, [at(T * 0.9, tw * 0.6), at(T * 0.92, tw * 0.88), at(T * 0.2, tw * 0.9), at(T * 0.25, tw * 0.62)], AST_WINE_HI, null);
  // botões de latão
  for (let i = 0; i < 4; i++) { const p = at(T * (0.78 - i * 0.18), tw * 0.42); ctx.fillStyle = AST_INK; circle(ctx, p[0], p[1], 2.8 * s); ctx.fill(); ctx.fillStyle = AST_BRASS; circle(ctx, p[0], p[1], 1.8 * s); ctx.fill(); }
  // gola clara alta
  astFill(ctx, [at(T * 0.92, -tw * 0.6), at(T * 1.08, -tw * 0.3), at(T * 1.06, tw * 0.75), at(T * 0.88, tw * 0.9), at(T * 0.82, tw * 0.2)], AST_STAR, AST_INK, 1.8);
  // cinto de couro e fivela
  astFill(ctx, [at(T * 0.1, -tw * 1.08), at(T * 0.1, tw * 1.08), at(-T * 0.02, tw * 1.1), at(-T * 0.02, -tw * 1.12)], AST_BOOT, AST_INK, 1.8);
  const b = at(T * 0.04, tw * 0.55);
  ctx.strokeStyle = AST_BRASS; ctx.lineWidth = 2.2 * s; ctx.strokeRect(b[0] - 4 * s, b[1] - 3.6 * s, 8 * s, 7.2 * s);
}

// ---------- cabeça: rosto, olho, coque baixo ----------
function astHead(ctx, S, s, ex, Hp) {
  const R = S.R, hr = R.hr + 1, H = astHeadFrame(S), f = H.f, k = Math.max(0.55, H.fa);
  const P = (lx, ly) => astHeadPt(S, H, lx, ly);
  // coque na nuca (some quando o chapéu está na cabeça? não: aparece embaixo da aba)
  const bun = P(-0.95, -0.15);
  ctx.fillStyle = AST_INK; circle(ctx, bun[0], bun[1], hr * 0.52); ctx.fill();
  ctx.fillStyle = AST_HAIR; circle(ctx, bun[0], bun[1], hr * 0.44); ctx.fill();
  ctx.fillStyle = AST_INK; circle(ctx, S.head[0], S.head[1], hr + 1.6); ctx.fill();
  ctx.fillStyle = AST_SKIN; circle(ctx, S.head[0], S.head[1], hr); ctx.fill();
  // cabelo: a metade de trás, com a franja presa
  ctx.save(); ctx.beginPath(); circle(ctx, S.head[0], S.head[1], hr); ctx.clip();
  astFill(ctx, [P(-1.3, 1.3), P(0.55, 1.3), P(0.62, 0.55), P(0.1, 0.42), P(-0.35, 0.05), P(-0.55, -0.6), P(-1.3, -0.9)], AST_HAIR, null);
  // sombra do queixo
  astFill(ctx, [P(-0.2, -0.75), P(0.9, -0.55), P(1.2, -1.2), P(-0.2, -1.2)], AST_SKIN_SH, null);
  ctx.restore();
  // olho: um traço fino; aberto e claro no nítido, apertado na mira (luneta no olho)
  const sight = ex && ex.S === S && S.tip && Math.hypot(S.butt[0] - S.head[0], S.butt[1] - S.head[1]) < hr * 2.2;
  const eye = P(0.55, 0.05);
  ctx.strokeStyle = AST_INK; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  if (sight) { poly(ctx, [[eye[0] - 3 * f * s, eye[1]], [eye[0] + 3 * f * s * k, eye[1] + 0.6]]); ctx.stroke(); }
  else {
    ctx.fillStyle = AST_INK; circle(ctx, eye[0], eye[1], 2.3 * s); ctx.fill();
    if (ex && ex.flash > 0.2) { ctx.fillStyle = AST_STAR; circle(ctx, eye[0] + f * 0.6, eye[1] - 0.6, 1 * s); ctx.fill(); }
  }
  // sobrancelha
  const b0 = P(0.3, 0.42), b1 = P(0.85, 0.36);
  ctx.lineWidth = 1.8 * s; poly(ctx, [b0, b1]); ctx.stroke();
  // nariz fino
  const n0 = P(0.92, 0.1), n1 = P(1.08, -0.18), n2 = P(0.88, -0.24);
  ctx.lineWidth = 1.4 * s; poly(ctx, [n0, n1, n2]); ctx.stroke();
  void Hp;
}

// ---------- chapéu: cone de feltro com fita de latão, aba larga e a ponta mole com a estrela ----------
function astHat(ctx, S, ex, s) {
  const Hp = astHatPose(S), at = (a, b) => astHatAt(S, Hp, a, b), k = Math.max(0.5, Hp.fa);
  // aba: elipse fina presa à base da copa
  const c = at(0, 0), ang = Math.atan2(Hp.ny, Hp.nx), hr = S.R.hr;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang);
  ctx.fillStyle = AST_INK; ctx.beginPath(); ctx.ellipse(hr * 0.15, 0, hr * 2.25 * k + 2, hr * 0.42 + 2, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = AST_NIGHT; ctx.beginPath(); ctx.ellipse(hr * 0.15, 0, hr * 2.25 * k, hr * 0.42, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = AST_NIGHT_HI; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(hr * 0.15, 0, hr * 2.0 * k, hr * 0.28, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
  // copa: cone que sobe e entorta para trás até a dobra
  const cone = [at(0.05, -0.92 * k), at(1.4, -0.66 * k), at(2.7, -0.45), at(2.75, -0.2), at(1.5, 0.5 * k), at(0.05, 0.9 * k)];
  astFill(ctx, cone, AST_NIGHT, AST_INK, 3);
  astFill(ctx, [at(0.2, 0.25 * k), at(1.5, 0.2 * k), at(2.6, -0.3), at(1.5, 0.45 * k), at(0.2, 0.82 * k)], AST_NIGHT_HI, null);
  // fita de latão com a fivela-estrela
  astFill(ctx, [at(0.18, -0.9 * k), at(0.18, 0.88 * k), at(0.55, 0.8 * k), at(0.55, -0.82 * k)], AST_BRASS, AST_INK, 1.4);
  const st = at(0.36, 0.3 * k);
  astStar4(ctx, st[0], st[1], 5 * s, AST_STAR, 0.2);
  // estrelinhas bordadas no feltro
  for (const [a, b] of [[1.1, -0.3], [1.8, 0.1], [2.3, -0.3]]) { const p = at(a, b * k); ctx.fillStyle = AST_STAR; circle(ctx, p[0], p[1], 1.3 * s); ctx.fill(); }
  // a ponta mole: afina da dobra até o fim, com a estrela de latão pendurada
  if (ex && ex.hat.ready) {
    const pts = [at(2.7, -0.32)].concat(ex.hat.pts.slice(1).map(p => [p[0], p[1]]));
    for (let i = 0; i < pts.length - 1; i++) {
      const w = lerp(hr * 0.24, hr * 0.06, i / (pts.length - 1));
      astFill(ctx, astLimb(pts[i], pts[i + 1], w, w * 0.8), AST_NIGHT, AST_INK, 2.2);
    }
    for (let i = 1; i < pts.length - 1; i++) { const w = lerp(hr * 0.24, hr * 0.06, i / (pts.length - 1)); ctx.fillStyle = AST_NIGHT; circle(ctx, pts[i][0], pts[i][1], w * 0.85); ctx.fill(); }
    const q = pts[pts.length - 1], spin = ex.t * 0.05 + (ex.hat.pts[4][0] - ex.hat.pts[3][0]) * 0.05;
    ctx.strokeStyle = AST_BRASS_SH; ctx.lineWidth = 1.2; poly(ctx, [q, [q[0], q[1] + 6 * s]]); ctx.stroke();
    astGlow(ctx, q[0], q[1] + 10 * s, 16 * s, '255,236,170', 0.25 + ex.flash * 0.5);
    astStar4(ctx, q[0], q[1] + 10 * s, 7.5 * s, AST_INK, spin);
    astStar4(ctx, q[0], q[1] + 10 * s, 5.6 * s, AST_BRASS_HI, spin);
  }
}

// ---------- sextante: no cinto (pêndulo) ou na mão de trás (medindo) ----------
function astSextant(ctx, S, ex, s, inHand) {
  const Fr = astFrame(S), f = Fr.f;
  let p, a;
  if (inHand) { p = S.hB; a = -Math.PI / 2 + 0.4 * f; }
  else { p = astBodyAt(S, Fr, S.R.torso * 0.02, -S.R.tw * 0.55 * Math.max(0.55, Fr.fa)); a = Math.PI / 2 + (ex ? ex.sext.a : 0); }
  const L = 22 * s;
  ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
  if (!inHand) { ctx.strokeStyle = AST_BOOT; ctx.lineWidth = 2; poly(ctx, [[0, 0], [6 * s, 0]]); ctx.stroke(); ctx.translate(6 * s, 0); }
  // o setor de 60°: dois raios e o arco graduado, a alidade no meio
  ctx.lineJoin = 'round';
  const r0 = [L * Math.cos(-0.52), L * Math.sin(-0.52)], r1 = [L * Math.cos(0.52), L * Math.sin(0.52)];
  ctx.strokeStyle = AST_INK; ctx.lineWidth = 5; poly(ctx, [r0, [0, 0], r1]); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, L, -0.52, 0.52); ctx.stroke();
  ctx.strokeStyle = AST_BRASS; ctx.lineWidth = 2.6; poly(ctx, [r0, [0, 0], r1]); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, L, -0.52, 0.52); ctx.stroke();
  ctx.strokeStyle = AST_BRASS_HI; ctx.lineWidth = 1.4; const al = 0.3 * Math.sin((ex ? ex.t : 0) * 0.03); poly(ctx, [[0, 0], [L * 1.08 * Math.cos(al), L * 1.08 * Math.sin(al)]]); ctx.stroke();
  ctx.fillStyle = AST_STAR; circle(ctx, 0, 0, 2.2 * s); ctx.fill();
  ctx.restore();
}

// ---------- luneta: três gomos de latão, ocular escura, objetiva de vidro ----------
function astTelescope(ctx, S, ex, s, glow) {
  const sc = ex && ex.scope;
  if (!sc) return;
  // comprimento: a mola fora dos ativos; nos ativos de luneta, exatamente a colisão (astTubeLen, em draw-astra-rig.js)
  const str = ex ? ex.stretch : 0;
  const L = sc.L, total = astTubeLen(ex, sc);
  const e1 = L * 0.42, e2 = e1 + (total - e1) * 0.52, ov = 6 * s;
  const P = d => [sc.x + sc.ux * d, sc.y + sc.uy * d];
  // esticada pela velocidade: os gomos afinam um pouco (o esticar da arma)
  const thin = 1 - 0.14 * str;
  const segs = [[e2 - ov, total, 5.2 * s * thin], [e1 - ov, e2, 6.6 * s * thin], [-4 * s, e1, 8.2 * s]];
  // rastro de velocidade: linhas finas atrás da ponta
  if (str > 0.25) {
    ctx.save(); ctx.globalAlpha = str * 0.5; ctx.strokeStyle = `rgb(${CHARS.astra.look.smearRGB})`; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) { const a = P(total * 0.5), b = P(total); poly(ctx, [[a[0] - sc.uy * i * 7 * s - sc.ux * 30, a[1] + sc.ux * i * 7 * s - sc.uy * 30], [b[0] - sc.uy * i * 7 * s - sc.ux * 60, b[1] + sc.ux * i * 7 * s - sc.uy * 60]]); ctx.stroke(); }
    ctx.restore();
  }
  // borrado: um fantasma deslocado da luneta, fora de foco
  if (ex && ex.blur > 0.05) {
    ctx.save(); ctx.globalAlpha = ex.blur * 0.35;
    for (const [a, b, w] of segs) astFill(ctx, astLimb(P(a), P(b), w + 3, w + 3).map(p => [p[0] + 4, p[1] - 3]), '#9aa6d8', null);
    ctx.restore();
  }
  for (const [a, b, w] of segs) {
    const pa = P(a), pb = P(b);
    astFill(ctx, astLimb(pa, pb, w, w), AST_BRASS, AST_INK, 2.6);
    // brilho do latão: faixa clara de um lado, sombra do outro
    const n = astSide(pa, pb, w * 0.45);
    ctx.strokeStyle = AST_BRASS_HI; ctx.lineWidth = Math.max(1.2, w * 0.35); ctx.lineCap = 'butt';
    poly(ctx, [[pa[0] - n[0] + sc.ux * 3, pa[1] - n[1] + sc.uy * 3], [pb[0] - n[0] - sc.ux * 3, pb[1] - n[1] - sc.uy * 3]]); ctx.stroke();
    ctx.strokeStyle = AST_BRASS_SH; ctx.lineWidth = Math.max(1, w * 0.3);
    poly(ctx, [[pa[0] + n[0] * 1.3 + sc.ux * 3, pa[1] + n[1] * 1.3 + sc.uy * 3], [pb[0] + n[0] * 1.3 - sc.ux * 3, pb[1] + n[1] * 1.3 - sc.uy * 3]]); ctx.stroke();
    // anel escuro na boca do gomo
    const r = astSide(pa, pb, w + 1.4), q = P(b - 2 * s);
    ctx.strokeStyle = AST_INK; ctx.lineWidth = 3.4 * s; poly(ctx, [[q[0] + r[0], q[1] + r[1]], [q[0] - r[0], q[1] - r[1]]]); ctx.stroke();
  }
  // anel do foco no gomo de trás: três marcas, a do foco ativo em branco-estrela
  const fr = ex ? ex.lens : 1;
  for (let i = 0; i < 3; i++) {
    const q = P(e1 * (0.3 + i * 0.16)), r = astSide(P(0), P(e1), 8.2 * s), on = 1 - Math.min(1, Math.abs(fr - i));
    ctx.strokeStyle = on > 0.5 ? AST_STAR : AST_BRASS_SH; ctx.lineWidth = 1.6 + on * 1.4;
    poly(ctx, [[q[0] + r[0] * 0.9, q[1] + r[1] * 0.9], [q[0] + r[0] * 0.2, q[1] + r[1] * 0.2]]); ctx.stroke();
  }
  // ocular: tampa escura atrás
  const oc = P(-6 * s), on = astSide(P(-6 * s), P(0), 4.6 * s);
  astFill(ctx, [[oc[0] + on[0], oc[1] + on[1]], [sc.x + on[0], sc.y + on[1]], [sc.x - on[0], sc.y - on[1]], [oc[0] - on[0], oc[1] - on[1]]], AST_INK, null);
  // objetiva: aro largo e o vidro que brilha (o nítido acende)
  const tip = P(total), hood = astSide(P(total - 8 * s), tip, 7.4 * s);
  const hb = P(total - 8 * s);
  astFill(ctx, [[hb[0] + hood[0], hb[1] + hood[1]], [tip[0] + hood[0] * 1.1, tip[1] + hood[1] * 1.1], [tip[0] - hood[0] * 1.1, tip[1] - hood[1] * 1.1], [hb[0] - hood[0], hb[1] - hood[1]]], AST_BRASS, AST_INK, 2.4);
  const lit = clamp((ex ? ex.flash : 0) + glow * 0.8, 0, 1);
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(Math.atan2(sc.uy, sc.ux));
  ctx.fillStyle = lit > 0.1 ? AST_STAR : '#6f88c8'; ctx.beginPath(); ctx.ellipse(0, 0, 2.6 * s, 7.6 * s, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = AST_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
  if (lit > 0.05) { astGlow(ctx, tip[0], tip[1], 34 * s * (0.6 + lit), '255,236,170', 0.55 * lit); astStar4(ctx, tip[0], tip[1], 14 * s * lit, `rgba(255,246,216,${lit})`, ex ? ex.t * 0.03 : 0); }
  if (ex) ex.tipPt = tip;
}

// ---------- capa: estrelas bordadas que acendem (por cima do pano, que o motor desenha atrás) ----------
const AST_STAR_SPOTS = [[1, 1], [2, 2], [0, 3], [3, 3], [1, 4], [2, 5], [0, 5], [3, 1], [1, 2]];
function astCapeStars(ctx, view, ex, s) {
  const cl = view.cloths && view.cloths.find(c => c.cfg.type === 'cape');
  if (!cl || !cl.ready || !ex) return;
  AST_STAR_SPOTS.forEach(([c, r], i) => {
    if (c >= cl.cols || r >= cl.rows) return;
    const j = cl.idx(c, r), x = cl.x[j], y = cl.y[j], a = clamp(ex.stars[i], 0, 1);
    if (a > 0.45) astGlow(ctx, x, y, 14 * s, '255,236,170', (a - 0.4) * 0.7);
    astStar4(ctx, x, y, (3.4 + a * 3.6) * s, `rgba(255,246,216,${0.55 + a * 0.45})`, i);
  });
}

// ---------- arcos focais no chão: os dois lados dela; acesos quando o oponente está na faixa nítida ----------
function astFocalArcs(ctx, env, F, ex) {
  const M = env && env.M;
  if (!M || !M.fighters || F.astFocus === undefined || M.cine || F.hp <= 0) return;
  const O = M.fighters[1 - F.slot], d = AST_FOCUS_X[F.astFocus], tol = 45;
  const inBand = O && Math.abs(Math.abs(O.x - F.x) - d) <= tol;
  const sharp = ex ? ex.flash : 0, pulse = 0.5 + 0.5 * Math.sin((ex ? ex.t : 0) * 0.12);
  ctx.save();
  ctx.lineCap = 'round';
  // o chão em perspectiva: o arco é um pedaço de elipse em volta dela, achatada (ry pequeno), visto como um ")" deitado
  const ry = 16, span = 0.55;
  const arc = (rx, side) => { ctx.beginPath(); ctx.ellipse(F.x, 4, rx, ry, 0, side > 0 ? -span : Math.PI - span, side > 0 ? span : Math.PI + span); };
  for (const side of [-1, 1]) {
    const x = F.x + side * d, front = side === (sgn(O ? O.x - F.x : F.face) || 1), lit = front && inBand;
    ctx.globalAlpha = clamp((lit ? 0.8 + 0.2 * pulse : 0.55) + sharp * 0.3, 0, 1);
    // a faixa nítida (tolerância): uma tira entre os dois arcos de d − 45 e d + 45
    ctx.fillStyle = lit ? 'rgba(255,246,216,0.28)' : 'rgba(199,154,59,0.16)';
    ctx.beginPath(); ctx.ellipse(F.x, 4, d + tol, ry, 0, side > 0 ? -span : Math.PI - span, side > 0 ? span : Math.PI + span);
    ctx.ellipse(F.x, 4, Math.max(8, d - tol), ry, 0, side > 0 ? span : Math.PI + span, side > 0 ? -span : Math.PI - span, true);
    ctx.closePath(); ctx.fill();
    // a linha focal: contorno escuro e o traço de latão (estrela quando o oponente está dentro)
    ctx.strokeStyle = 'rgba(13,18,48,0.75)'; ctx.lineWidth = 6; arc(d, side); ctx.stroke();
    ctx.strokeStyle = lit ? AST_STAR : AST_BRASS; ctx.lineWidth = 2.8; arc(d, side); ctx.stroke();
    // o tique da medida, de pé no meio do arco
    ctx.strokeStyle = 'rgba(13,18,48,0.75)'; ctx.lineWidth = 5; poly(ctx, [[x, -12], [x, 6]]); ctx.stroke();
    ctx.strokeStyle = lit ? AST_STAR : AST_BRASS; ctx.lineWidth = 2.4; poly(ctx, [[x, -12], [x, 6]]); ctx.stroke();
    if (lit) astStar4(ctx, x, -20, 5 + 2 * pulse, AST_STAR, 0);
  }
  ctx.restore();
}

// o parado lido pelo foco: perto encolhida, médio ereta, longe esticada (poses astFocus0/1/2 sobre a guarda)
let AST_IDLE_POSES = null;
function astIdlePoses() {
  if (AST_IDLE_POSES) return AST_IDLE_POSES;
  const C = typeof CHARS !== 'undefined' && CHARS.astra;
  if (!C || !C.lib) return null;
  AST_IDLE_POSES = [0, 1, 2].map(i => poseOverlay(C.seed, C.lib['astFocus' + i]));
  return AST_IDLE_POSES;
}

Object.assign(CHAR_DEFS.astra.look, {
  attach: astAttach,
  // parado: a pose do foco (o jogador lê o foco pela silhueta), a luneta pesando na mão e, de vez em quando, olhar para o céu
  idleFn(out, t, view) {
    const Pz = astIdlePoses(), C = CHARS.astra;
    const F = view && view.m45F, ex = view && view.extra;
    if (Pz && C) {
      const lens = ex ? clamp(ex.lens, 0, 2) : (F && F.astFocus !== undefined ? F.astFocus : 1);
      const i0 = Math.min(1, Math.floor(lens)), u = lens - i0, A = Pz[i0], B = Pz[i0 + 1];
      for (let i = 0; i < NP; i++) if (!IS_HOLD[i] && i !== PX.rot && i !== PX.turn && i !== PX.vis) out[i] += lerp(A[i], B[i], u) - C.seed[i];
    }
    // a luneta pesa: a mão da frente sobe e desce devagar, fora de fase com a respiração
    out[PX['hF.1']] += Math.sin(t * 0.9 + 0.6) * 2.2;
    out[PX.sa] += Math.sin(t * 0.9) * 3;
    // olhar para o céu: a cada ~9 s a cabeça sobe e fica um instante
    const look = Math.max(0, Math.sin(t * 0.7 - 1.2)) ** 6;
    out[PX.hd] -= look * 18;
    out[PX.ln] -= look * 4;
  },
  hudLabel(M, F) {
    if (F.astFocus === undefined) return null;
    if (F.astSharpT > 0) return { text: 'NÍTIDO', color: AST_STAR };
    if (F.astExpo >= 3) return { text: `${AST_FOCUS_TXT[F.astFocus]} · ÓRION PRONTO`, color: AST_BRASS_HI };
    return { text: AST_FOCUS_TXT[F.astFocus], color: F.astFocus === 1 ? '#c9d4ff' : F.astFocus === 0 ? '#ffcf9a' : '#9fd8ff' };
  },
  // três lentes (a ativa acesa) e três estrelas de Exposição, abaixo do medidor
  hudDraw(ctx, M, F, B) {
    if (F.astFocus === undefined) return;
    const K = B.K, y = B.y + B.h + 6 * K, left = B.side === 0, step = Math.min(B.w / 8, 24 * K), r = step * 0.36;
    const width = step * 6.6;
    const x0 = left ? B.x : B.x + B.w - width;
    ctx.fillStyle = 'rgba(13,18,48,0.85)'; ctx.fillRect(x0 - 3 * K, y - 3 * K, width + 6 * K, step + 4 * K);
    for (let i = 0; i < 3; i++) {
      const cx = x0 + step * (i + 0.5), cy = y + step * 0.5, on = i === F.astFocus;
      ctx.fillStyle = AST_INK; circle(ctx, cx, cy, r + 2 * K); ctx.fill();
      ctx.fillStyle = on ? AST_BRASS : '#3b3420'; circle(ctx, cx, cy, r + 0.6 * K); ctx.fill();
      ctx.fillStyle = on ? (F.astSharpT > 0 ? AST_STAR : '#8fb4ff') : '#253058'; circle(ctx, cx, cy, r * (0.4 + i * 0.18)); ctx.fill();
    }
    for (let i = 0; i < 3; i++) {
      const cx = x0 + step * (3.6 + i + 0.5), cy = y + step * 0.5, on = i < F.astExpo;
      if (on) astStar4(ctx, cx, cy, r * 1.25, AST_STAR, 0);
      else { ctx.strokeStyle = 'rgba(255,246,216,0.4)'; ctx.lineWidth = 1.2 * K; circle(ctx, cx, cy, r * 0.5); ctx.stroke(); }
    }
    if (F.astExpo >= 3 && Math.sin(M.frame * 0.25) > 0) { ctx.strokeStyle = AST_BRASS_HI; ctx.lineWidth = 2 * K; ctx.strokeRect(x0 - 2 * K, y - 2 * K, width + 4 * K, step + 2 * K); }
  },
  // atrás: os arcos focais no chão e as estrelas da capa
  drawBack(ctx, S, view, env) {
    const ex = view.extra;
    if (ex && ex.F) astFocalArcs(ctx, env, ex.F, ex);
    ctx.save(); ctx.globalAlpha = S.P[PX.vis];
    astCapeStars(ctx, view, ex, S.R.s);
    ctx.restore();
  },
  // o corpo: braço de trás, pernas, casaca, faixa, sextante, cabeça e chapéu. A luneta do motor (bambu) fica escondida
  // até o drawFront, que desenha a de latão por cima e devolve a ponta para quem vem depois (sangue, rastros)
  drawBody(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, Fr = astFrame(S), vis = S.P[PX.vis], ex = view.extra;
    const nk = Math.round(S.P[PX.nk]), Hp = astHatPose(S);
    if (ex) { ex.scope = S.P[PX.spear] > 0.5 ? astScope(S) : null; ex.hidTip = S.tip; ex.hidS = S; S.tip = null; if (!ex.scope) ex.tipPt = null; }
    ctx.save();
    ctx.globalAlpha = vis;
    astArm(ctx, S.sh, S.eB, S.hB, s, R, true);
    if (!Hp.held) astHand(ctx, S.eB, S.hB, s, f, nk === 0 && S.hB[1] < S.neck[1], true);
    astLeg(ctx, S.hip, S.kB, S.fB, s, f, R, true);
    astLeg(ctx, S.hip, S.kF, S.fF, s, f, R, false);
    astTorso(ctx, S, Fr, s);
    ctx.restore();
    for (const cl of view.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    if (nk !== 1) astSextant(ctx, S, ex, s, false);
    astHead(ctx, S, s, ex, Hp);
    astHat(ctx, S, ex, s);
    if (Hp.held) astHand(ctx, S.eB, S.hB, s, f, false, true);
    if (nk === 1) astSextant(ctx, S, ex, s, true);
    ctx.restore();
    void env;
  },
  // na frente: a luneta de latão, o braço e a mão da frente fechada nela
  drawFront(ctx, S, view, env) {
    const R = S.R, s = R.s, f = Math.sign(S.face) || 1, vis = S.P[PX.vis], ex = view.extra, glow = clamp(S.P[PX.glow], 0, 1);
    if (ex && ex.hidS === S) { S.tip = ex.hidTip; ex.hidS = null; }
    ctx.save();
    ctx.globalAlpha = vis;
    astTelescope(ctx, S, ex, s, glow);
    astArm(ctx, S.sh, S.eF, S.hF, s, R, false);
    astHand(ctx, S.eF, S.hF, s, f, !(ex && ex.scope), false);
    ctx.restore();
    void env;
  },
});
