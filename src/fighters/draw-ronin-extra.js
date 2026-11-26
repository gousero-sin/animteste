// Rōnin da Lâmina Guiada — a lâmina guiada (ōdachi com cabo, tsuba e hamon), o rastro branco-aço com borda escura
// (latão no Fluxo, entrecortado com faíscas no Freio), o fio da mente e o HUD: a tsuba pequena com a agulha de latão
// (ângulo e comprimento = Ímpeto) e as três marcas (0,2 · 0,5 · 0,85). A lâmina voando (Saque) usa o mesmo desenho
// (fx/ronin.js chama rlnBladeShape).
'use strict';

const RLN_HUD_MARKS = [0.2, 0.5, 0.85];
const RLN_ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];

// a ōdachi inteira entre o fim do cabo (b) e a ponta (t): cabo trançado, kashira, tsuba de latão, habaki, a lâmina de
// leve curvatura com a borda escura de 2 px e a linha do hamon
function rlnBladeShape(ctx, b, t, s, alpha, o = {}) {
  if (!rlnFin(b) || !rlnFin(t) || alpha < 0.02) return;
  const P = RLN_DEF.look.rln, dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const nx = -uy, ny = ux, k = L / (RLN_LEN * s || 1), tsu = RLN_TSUKA * s * k;
  const at = (d, w) => [b[0] + ux * d + nx * w, b[1] + uy * d + ny * w];
  ctx.save(); ctx.globalAlpha *= clamp(alpha, 0, 1); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // a lâmina: dorso (mune) e fio (ha) com a curvatura (sori) para o lado do dorso
  const edge = [], back = [], n = 12, bl = L - tsu;
  for (let i = 0; i <= n; i++) {
    const u = i / n, d = tsu + bl * u, sori = Math.sin(Math.PI * u * 0.9) * 5 * s;
    const w = (3.8 - 1.2 * u) * s * (u > 0.88 ? Math.max(0.05, (1 - u) / 0.12) : 1);
    edge.push(at(d, -sori + w)); back.push(at(d, -sori - w * 0.7));
  }
  const tip = at(L + 2 * s, -Math.sin(Math.PI * 0.9) * 5 * s - 1.5 * s);
  const outline = edge.concat([tip], back.slice().reverse());
  const g = ctx.createLinearGradient(edge[0][0], edge[0][1], back[0][0], back[0][1]);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, P.blade); g.addColorStop(1, P.bladeDk);
  rlnDFill(ctx, outline, g, null);
  ctx.strokeStyle = RLN_INK; ctx.lineWidth = 2; poly(ctx, outline); ctx.closePath(); ctx.stroke();
  // o hamon: a linha ondulada de têmpera perto do fio
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1;
  const ham = [];
  for (let i = 1; i < n; i++) { const u = i / n; ham.push(rlnDMix(edge[i], back[i], 0.28 + Math.sin(u * 23) * 0.08)); }
  poly(ctx, ham); ctx.stroke();
  // o brilho do aço (com o Fluxo, o latão; no golpe, a lâmina acende)
  if (o.heat > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${o.flow > 0.5 ? RLN_BRASS_RGB : RLN_STEEL_RGB},${0.55 * o.heat})`; ctx.lineWidth = 5 * s; poly(ctx, edge); ctx.stroke(); ctx.restore(); }
  // a habaki (latão) e a tsuba (disco de latão visto de quina)
  rlnDFill(ctx, [at(tsu, 4.4 * s), at(tsu + 7 * s, 4.2 * s), at(tsu + 7 * s, -4.6 * s), at(tsu, -4.8 * s)], P.brass, RLN_INK, 1.2);
  ctx.save(); ctx.translate(at(tsu, 0)[0], at(tsu, 0)[1]); ctx.rotate(Math.atan2(uy, ux));
  ctx.beginPath(); ctx.ellipse(0, 0, 2.6 * s, 10 * s, 0, 0, TAU); ctx.fillStyle = P.brass; ctx.fill(); ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = P.brassHi; ctx.lineWidth = 1; poly(ctx, [[-0.6 * s, -8 * s], [-0.6 * s, 6 * s]]); ctx.stroke();
  ctx.restore();
  // o cabo: tecido escuro em losango claro e a kashira de latão
  rlnDStroke(ctx, [at(1.5 * s, 0), at(tsu - 1 * s, 0)], 6.4 * s, P.tsuka, RLN_INK, 2);
  ctx.strokeStyle = P.tsukaHi; ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const d0 = 4 * s + (tsu - 8 * s) * i / 6, d1 = 4 * s + (tsu - 8 * s) * (i + 1) / 6;
    poly(ctx, [at(d0, 3 * s), at(d1, -3 * s)]); ctx.stroke(); poly(ctx, [at(d0, -3 * s), at(d1, 3 * s)]); ctx.stroke();
  }
  ctx.fillStyle = P.brass; circle(ctx, b[0], b[1], 3.2 * s); ctx.fill(); ctx.strokeStyle = RLN_INK; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

// a lâmina guiada no lugar dela (o rig decide onde)
function rlnDrawBlade(ctx, ex, s) {
  if (!ex.blade || !ex.bladeOn || ex.bladeAlpha < 0.03) return;
  const mid = rlnDMix(ex.blade.b, ex.blade.t, 0.55);
  if (ex.heat > 0.2) rlnDGlow(ctx, mid, 70 * s, ex.heat * 0.5, ex.flow > 0.5 ? RLN_BRASS_RGB : RLN_STEEL_RGB);
  rlnBladeShape(ctx, ex.blade.b, ex.blade.t, s, ex.bladeAlpha, { heat: ex.heat, flow: ex.flow });
}

// o rastro: leque entre o caminho da ponta e o do meio, branco-aço com borda escura; latão no Fluxo; no Freio sai
// entrecortado e solta faíscas
const RLN_TRAIL_JUMP = 60, RLN_TRAIL_TURN = 35 * Math.PI / 180;
function rlnDrawTrail(ctx, ex, s) {
  const T = ex.trail;
  if (!T || T.length < 3) return;
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const n = T.length;
  for (let k = 0; k < n - 1; k++) {
    const a = T[k], b = T[k + 1];
    if (a.on < 0.3 || b.on < 0.3 || !rlnFin(a.t) || !rlnFin(b.t) || !rlnFin(a.m) || !rlnFin(b.m)) continue;
    // só o caminho de um corte de verdade (quadros ativos, ou o quadro que entra nele); o salto da lâmina de uma pose para
    // outra não vira painel
    if (!a.cut && !b.cut) continue;
    const mv = Math.hypot(a.t[0] - b.t[0], a.t[1] - b.t[1]), mm = Math.hypot(a.m[0] - b.m[0], a.m[1] - b.m[1]);
    if (mv < 5 * s || mv > RLN_TRAIL_JUMP * s || mm > RLN_TRAIL_JUMP * 0.7 * s) continue;
    // a lâmina que salta de uma pose de acerto para outra (giro grande num quadro) não vira painel: o polígono se corta
    const aa = Math.atan2(a.t[1] - a.m[1], a.t[0] - a.m[0]), ab = Math.atan2(b.t[1] - b.m[1], b.t[0] - b.m[0]);
    const turn = Math.abs(Math.atan2(Math.sin(aa - ab), Math.cos(aa - ab)));
    if (turn > RLN_TRAIL_TURN) continue;
    if (a.brake > 0.5 && k % 2 === 1) continue;
    const f = 1 - k / (n - 1), al = 0.62 * f * Math.min(a.on, b.on);
    // o leque só quando a lâmina gira (o meio anda bem menos que a ponta); a lâmina que translada de lado (estocada, o
    // corpo levando a lâmina de pé) deixa só o risco da ponta: preencher ali faz um painel claro reto ao lado dela
    if (mm < mv * 0.55) rlnDFill(ctx, [a.t, b.t, b.m, a.m], `rgba(${RLN_STEEL_RGB},${al})`, null);
    ctx.strokeStyle = `rgba(10,11,13,${al})`; ctx.lineWidth = 2; poly(ctx, [a.t, b.t]); ctx.stroke();
    if (a.flow > 0.5) { ctx.strokeStyle = `rgba(${RLN_BRASS_RGB},${0.95 * f})`; ctx.lineWidth = 2.4 * s; poly(ctx, [rlnDMix(a.t, a.m, 0.08), rlnDMix(b.t, b.m, 0.08)]); ctx.stroke(); }
    if (a.brake > 0.5 && k < 3) {
      ctx.strokeStyle = `rgba(255,214,150,${0.9 * f})`; ctx.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) { const q = rlnDMix(a.t, b.t, i / 3), ang = (k * 3 + i) * 2.1; poly(ctx, [q, [q[0] + Math.cos(ang) * 9 * s, q[1] + Math.sin(ang) * 9 * s - 4 * s]]); ctx.stroke(); }
    }
  }
  ctx.restore();
}

// o fio da mente: dos dois dedos até a tsuba (ou até a lâmina voando), curvado pela mola do meio
function rlnDrawThread(ctx, ex, S, s) {
  if (!(ex.armW > 0.2) || !ex.threadBow || !ex.pointDir) return;
  const a = [S.hF[0] + ex.pointDir[0] * 16 * s, S.hF[1] + ex.pointDir[1] * 16 * s], b = ex.flying ? ex.armTarget : ex.tsuba, c = ex.threadBow;
  if (!rlnFin(a) || !rlnFin(b) || !rlnFin(c)) return;
  ctx.save(); ctx.lineCap = 'round';
  const al = Math.min(1, ex.armW) * (0.45 + 0.4 * ex.heat);
  ctx.strokeStyle = `rgba(10,11,13,${0.35 * al})`; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = `rgba(${RLN_STEEL_RGB},${al})`; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke();
  rlnDGlow(ctx, a, 9 * s, al * 0.8);
  ctx.restore();
}

// ---------- HUD ----------
// o Ímpeto em tela para o HUD: x para o lado do rival
function rlnHudVec(M, F) {
  const I = F.rlnI || { x: 0, y: 0 }, O = M && M.fighters ? M.fighters[1 - F.slot] : null;
  const d = O ? (Math.sign(O.x - F.x) || F.face || 1) : (F.face || 1);
  return { x: I.x * d, y: I.y, m: Math.hypot(I.x, I.y) };
}
function rlnHudTsuba(ctx, x, y, R, v, K) {
  const P = RLN_DEF.look.rln;
  ctx.fillStyle = P.brassDk; circle(ctx, x, y, R + 1.6 * K); ctx.fill();
  ctx.fillStyle = '#16181b'; circle(ctx, x, y, R); ctx.fill();
  ctx.strokeStyle = P.brass; ctx.lineWidth = 1.6 * K; circle(ctx, x, y, R); ctx.stroke();
  // as três marcas: anéis finos no raio de cada limiar (Silêncio, Fluxo, quase cheio)
  for (const m of RLN_HUD_MARKS) {
    ctx.strokeStyle = m === 0.5 ? 'rgba(230,196,140,0.75)' : 'rgba(214,228,242,0.4)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, y, R * m, 0, TAU); ctx.stroke();
  }
  // a agulha
  const a = v.m > 0.02 ? Math.atan2(v.y, v.x) : -Math.PI / 2, L = R * clamp(v.m, 0, 1);
  if (L > 0.5) {
    ctx.strokeStyle = RLN_INK; ctx.lineWidth = 3.4 * K; ctx.lineCap = 'round'; poly(ctx, [[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L]]); ctx.stroke();
    ctx.strokeStyle = P.brassHi; ctx.lineWidth = 2 * K; poly(ctx, [[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L]]); ctx.stroke();
  }
  ctx.fillStyle = P.brass; circle(ctx, x, y, 2 * K); ctx.fill();
}

Object.assign(RLN_DEF.look, {
  hudLabel(M, F) {
    if (!F.rlnI) return null;
    // a cena do supremo fica limpa (o rótulo volta quando a cinemática acaba)
    if (M && M.cine && M.cine.id === 'rlnX') return null;
    if (F.rlnFora > 0) return { text: 'CORTE NO AR', color: '#dfe7ee' };
    if (F.st === 'attack' && F.rlnFluxo) return { text: 'FLUXO', color: '#e6c48c' };
    if (F.st === 'attack' && F.rlnFreio) return { text: 'FREIO', color: '#e08a5c' };
    const v = rlnHudVec(M, F);
    if (v.m < 0.2) return { text: 'SILÊNCIO', color: '#c9d3dc' };
    const k = ((Math.round(Math.atan2(v.y, v.x) / (Math.PI / 4)) % 8) + 8) % 8;
    return { text: `ÍMPETO ${RLN_ARROWS[k]} ${Math.round(v.m * 100)}%`, color: '#e6c48c' };
  },
  // a tsuba do HUD e uma régua fina com as três marcas
  hudDraw(ctx, M, F, B) {
    if (!F.rlnI || (M && M.cine && M.cine.id === 'rlnX')) return;
    const K = B.K, left = B.side === 0, R = 11 * K, w = Math.min(B.w * 0.5, 130 * K), h = 5 * K;
    const ix = left ? B.x + 14 * K : B.x + B.w - 14 * K, iy = B.y + B.h + 15 * K;
    const v = rlnHudVec(M, F), vs = { x: left ? v.x : -v.x, y: v.y, m: v.m };
    const bx = left ? ix + 18 * K : ix - 18 * K - w, by = iy - h / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.78)';
    ctx.fillRect(Math.min(ix - 14 * K, bx) - 3 * K, iy - 14 * K, w + 38 * K, 28 * K);
    rlnHudTsuba(ctx, ix, iy, R, vs, K);
    ctx.fillStyle = 'rgba(214,228,242,0.14)'; ctx.fillRect(bx, by, w, h);
    const fw = w * clamp(v.m, 0, 1);
    ctx.fillStyle = F.rlnFora > 0 ? '#8d969e' : v.m < 0.2 ? '#c9d3dc' : '#b8925a';
    ctx.fillRect(left ? bx : bx + w - fw, by, fw, h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const m of RLN_HUD_MARKS) { const X = left ? bx + w * m : bx + w - w * m; ctx.fillRect(X - 0.6 * K, by - 2 * K, 1.2 * K, h + 4 * K); }
  },
});
