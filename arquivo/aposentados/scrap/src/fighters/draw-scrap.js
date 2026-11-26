// Desenho da Sucateira: o ÍMÃ-FERRADURA (cabo com listras de perigo, punho de borracha, bobina de cobre e a cabeça
// em U, polo vermelho e polo azul; o polo ativo acende e um arco elétrico salta entre as pontas), a MOCHILA de
// bobinas com antenas que balançam e o CABO físico (verlet) que vai da mochila ao ímã. O corpo: macacão ardósia,
// avental de couro com rebites, cinto de ferramentas com chave inglesa e bolsa, mangas enroladas, luvas enormes de
// raspa, botas pesadas de biqueira de aço, joelheiras, bandana, cabelo curto bagunçado, óculos de solda na testa
// e fuligem no rosto. No mundo: as LINHAS DE CAMPO entre o ímã e o oponente magnetizado, com limalha correndo.
// A polaridade (view.extra.pol) mistura as cores: azul ATRAI, vermelho REPELE.
'use strict';

const SC_BLUE = [58, 160, 255], SC_RED = [255, 74, 58];
const SC_BLUE_HI = [190, 228, 255], SC_RED_HI = [255, 208, 196];
const SC_CABLE_N = 16;

const scMix = (a, b, t) => [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))];
// cor do polo ativo (k: 1 atrai, 0 repele), como 'r,g,b'
const scPoleRGB = k => scMix(SC_RED, SC_BLUE, k).join(',');
const scPoleHiRGB = k => scMix(SC_RED_HI, SC_BLUE_HI, k).join(',');

// referencial do tronco: u (do quadril ao pescoço), n (para a frente), f = lado
function scFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, d };
}
const scAt = (S, F, t, side) => [S.hip[0] + F.ux * F.d * t + F.nx * side * Math.max(0.35, F.fa), S.hip[1] + F.uy * F.d * t + F.ny * side * Math.max(0.35, F.fa)];

function scPath(ctx, pts, close = true) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  if (close) ctx.closePath();
}
// tubo cônico de a até b, larguras w0 e w1
function scTube(ctx, a, b, w0, w1, fill, line, lw = 1.3) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  scPath(ctx, [[a[0] + nx * w0 / 2, a[1] + ny * w0 / 2], [b[0] + nx * w1 / 2, b[1] + ny * w1 / 2], [b[0] - nx * w1 / 2, b[1] - ny * w1 / 2], [a[0] - nx * w0 / 2, a[1] - ny * w0 / 2]]);
  ctx.fillStyle = fill; ctx.fill();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// ponto ao longo de a→b (u de 0 a 1), deslocado `off` para o lado
function scOn(a, b, u, off = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [a[0] + dx * u - dy / L * off, a[1] + dy * u + dx / L * off];
}

// ---------- o aparelho: polaridade, antenas e o cabo com física ----------
class ScrapRig {
  constructor(look, view) {
    this.look = look; this.view = view;
    this.pol = 1; this.heat = 0; this.kick = 0; this.ant = 0; this.antV = 0; this.lastHipX = null;
    this.pts = null;
  }
  // os dois pontos onde o cabo prende: embaixo da mochila e no cabo do ímã, perto do punho
  anchors(S) {
    const F = scFrame(S), a = scAt(S, F, 0.42, -24 * S.R.s);
    const b = S.tip && S.butt ? [lerp(S.butt[0], S.tip[0], 0.1), lerp(S.butt[1], S.tip[1], 0.1)] : S.hF;
    return [a, b];
  }
  step(F, T, S, live) {
    this.pol = approach(this.pol, F.scPol === undefined ? 1 : F.scPol, 0.2);
    const glow = S.P ? clamp(S.P[PX.glow], 0, 1) : 0;
    this.heat = lerp(this.heat, glow, 0.2);
    this.kick = Math.max(0, this.kick - 0.08);
    // antenas: mola presa ao deslocamento do quadril
    const hx = S.hip[0], dv = this.lastHipX === null ? 0 : hx - this.lastHipX;
    this.lastHipX = hx;
    this.antV += (-this.ant * 0.16 - this.antV * 0.14) - dv * 0.05;
    this.ant = clamp(this.ant + this.antV, -1, 1);
    // cabo (verlet): gravidade, os dois lados presos, não atravessa o chão
    const [a, b] = this.anchors(S), n = SC_CABLE_N;
    if (!this.pts || Math.abs(this.pts[0][0] - a[0]) > 200) {
      this.pts = [];
      for (let i = 0; i < n; i++) { const u = i / (n - 1); const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); this.pts.push([x, y, x, y]); }
    }
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]), seg = Math.max(13, span * 1.22 / (n - 1)) * 0.92;
    if (live !== false) {
      for (let i = 1; i < n - 1; i++) {
        const p = this.pts[i], vx = (p[0] - p[2]) * 0.96, vy = (p[1] - p[3]) * 0.96;
        p[2] = p[0]; p[3] = p[1];
        p[0] += vx; p[1] += vy + 0.42;
      }
    }
    for (let k = 0; k < 6; k++) {
      this.pts[0][0] = a[0]; this.pts[0][1] = a[1];
      this.pts[n - 1][0] = b[0]; this.pts[n - 1][1] = b[1];
      for (let i = 0; i < n - 1; i++) {
        const p = this.pts[i], q = this.pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, e = (d - seg) / d * 0.5;
        const pin0 = i === 0, pin1 = i === n - 2;
        if (!pin0) { p[0] += dx * e * (pin1 ? 2 : 1); p[1] += dy * e * (pin1 ? 2 : 1); }
        if (!pin1) { q[0] -= dx * e * (pin0 ? 2 : 1); q[1] -= dy * e * (pin0 ? 2 : 1); }
      }
      for (const p of this.pts) if (p[1] > -3) p[1] = -3;
    }
  }
  hit(e, dmg) { this.antV += clamp(dmg / 200, 0, 0.5) * (e.dir || 1); this.kick = 1; }
  recoil() { this.kick = 1; }
}

// ---------- peças de sucata ----------
const SC_RUST = ['#7e4a26', '#945a2c', '#6c3e22'];
// tipo: 0 porca, 1 engrenagem, 2 placa, 3 parafuso
function scDrawPiece(ctx, kind, x, y, rot, r, hot = 0, rgb = null, seed = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.lineJoin = 'round';
  if (hot > 0.01 && rgb) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.1);
    g.addColorStop(0, `rgba(${rgb},${0.55 * hot})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0, TAU); ctx.fill();
    ctx.restore();
  }
  const G = ctx.createLinearGradient(-r, -r, r, r);
  G.addColorStop(0, '#dfe6ec'); G.addColorStop(0.45, '#8d98a4'); G.addColorStop(1, '#444d57');
  ctx.fillStyle = G; ctx.strokeStyle = '#191b1f'; ctx.lineWidth = 1.4;
  if (kind === 0) {
    // porca sextavada
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.closePath(); ctx.moveTo(r * 0.44, 0); ctx.arc(0, 0, r * 0.44, 0, TAU, true);
    ctx.fill('evenodd'); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, -2.6, -1); ctx.stroke();
  } else if (kind === 1) {
    chGear(ctx, 0, 0, r * 1.08, 9, 0, G, '#191b1f', 0.36);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.stroke();
  } else if (kind === 2) {
    // placa amassada com rebites
    scPath(ctx, [[-r * 1.2, -r * 0.62], [r * 0.2, -r * 0.84], [r * 1.18, -r * 0.42], [r * 0.98, r * 0.66], [-r * 0.2, r * 0.82], [-r * 1.1, r * 0.46]]);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = SC_RUST[seed % 3];
    scPath(ctx, [[-r * 0.96, -r * 0.3], [-r * 0.2, -r * 0.5], [-r * 0.36, r * 0.04], [-r * 0.9, r * 0.2]]); ctx.fill();
    ctx.fillStyle = '#23262b';
    for (const [px, py] of [[-r * 0.9, -r * 0.4], [r * 0.86, -r * 0.3], [r * 0.72, r * 0.46], [-r * 0.82, r * 0.28]]) { circle(ctx, px, py, 1.6); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
    scPath(ctx, [[-r * 0.8, -r * 0.54], [r * 0.2, -r * 0.7], [r * 0.9, -r * 0.42]], false); ctx.stroke();
  } else {
    // parafuso: cabeça sextavada e haste com rosca
    ctx.fillStyle = '#8d98a4';
    ctx.fillRect(-r * 0.2, -r * 0.34, r * 1.5, r * 0.68);
    ctx.strokeRect(-r * 0.2, -r * 0.34, r * 1.5, r * 0.68);
    ctx.strokeStyle = '#30363d'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const px = r * (0.1 + i * 0.24); ctx.beginPath(); ctx.moveTo(px, -r * 0.34); ctx.lineTo(px - r * 0.1, r * 0.34); ctx.stroke(); }
    ctx.fillStyle = G; ctx.strokeStyle = '#191b1f'; ctx.lineWidth = 1.4;
    scPath(ctx, [[-r * 0.2, -r * 0.7], [-r * 0.74, -r * 0.54], [-r * 1, 0], [-r * 0.74, r * 0.54], [-r * 0.2, r * 0.7]]);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ---------- o ímã-ferradura ----------
function scFloorClip(ctx) { ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 1.5); ctx.clip(); }

function drawScrapMagnet(ctx, S, look, view, t) {
  if (!S.tip || !S.butt) return;
  const s = S.R.s, [bx, by] = S.butt, [tx, ty] = S.tip, L = Math.hypot(tx - bx, ty - by) || 1;
  const ex = view.extra, polK = ex ? clamp((ex.pol + 1) / 2, 0, 1) : 1, glow = clamp(S.P[PX.glow], 0, 1), heat = Math.max(glow, ex ? ex.kick * 0.7 : 0);
  const head = L - 62 * s, R = 16 * s, thick = 15 * s;
  const act = scPoleRGB(polK), hi = scPoleHiRGB(polK);
  ctx.save();
  scFloorClip(ctx);
  ctx.translate(bx, by);
  ctx.rotate(Math.atan2(ty - by, tx - bx));
  ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  // brilho do polo em volta da cabeça
  if (heat > 0.03) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(L - 24 * s, 0, 4, L - 24 * s, 0, 86 * s);
    g.addColorStop(0, `rgba(${act},${0.5 * heat})`); g.addColorStop(1, `rgba(${act},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L - 24 * s, 0, 86 * s, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // o cabo: tubo escuro com as listras de perigo
  const hw = 4.6 * s;
  ctx.fillStyle = '#15161a'; ctx.fillRect(0, -hw - 1, head + 2, hw * 2 + 2);
  ctx.save();
  ctx.beginPath(); ctx.rect(26 * s, -hw, head - 40 * s, hw * 2); ctx.clip();
  ctx.fillStyle = look.hazard; ctx.fillRect(26 * s, -hw, head - 40 * s, hw * 2);
  ctx.fillStyle = look.hazardLo;
  for (let x = 20 * s; x < head; x += 20 * s) {
    ctx.beginPath(); ctx.moveTo(x, hw); ctx.lineTo(x + 10 * s, hw); ctx.lineTo(x + 20 * s, -hw); ctx.lineTo(x + 10 * s, -hw); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(26 * s, -hw, head - 40 * s, hw * 0.5);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(26 * s, hw * 0.45, head - 40 * s, hw * 0.55);
  ctx.restore();
  // punho de borracha com anéis e o contrapeso
  ctx.fillStyle = '#1e1f24'; ctx.fillRect(0, -hw - 0.6, 26 * s, hw * 2 + 1.2);
  ctx.strokeStyle = '#3c3e46'; ctx.lineWidth = 1.2;
  for (let x = 4 * s; x < 26 * s; x += 4 * s) { ctx.beginPath(); ctx.moveTo(x, -hw); ctx.lineTo(x, hw); ctx.stroke(); }
  ctx.fillStyle = look.steel; ctx.strokeStyle = '#191b1f'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.rect(-5 * s, -7 * s, 7 * s, 14 * s); ctx.fill(); ctx.stroke();
  // bobina de cobre na base da cabeça
  const cx0 = head - 22 * s, cw = 22 * s, ch = 11.5 * s;
  const gc = ctx.createLinearGradient(0, -ch, 0, ch);
  gc.addColorStop(0, look.copperHi); gc.addColorStop(0.45, look.copper); gc.addColorStop(1, look.copperLo);
  ctx.fillStyle = gc; ctx.fillRect(cx0, -ch, cw, ch * 2);
  ctx.strokeStyle = '#3f2210'; ctx.lineWidth = 1.5;
  ctx.strokeRect(cx0, -ch, cw, ch * 2);
  ctx.lineWidth = 1;
  for (let x = cx0 + 3 * s; x < cx0 + cw; x += 3 * s) { ctx.beginPath(); ctx.moveTo(x, -ch); ctx.lineTo(x - 1, ch); ctx.stroke(); }
  // a ferradura: arco grosso e duas pernas; aço escuro com reflexo
  const U = () => {
    ctx.beginPath();
    ctx.moveTo(L - 15 * s, -R);
    ctx.lineTo(head + 14 * s, -R);
    ctx.arc(head + 14 * s, 0, R, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(L - 15 * s, R);
  };
  ctx.strokeStyle = '#121317'; ctx.lineWidth = thick + 3; U(); ctx.stroke();
  ctx.strokeStyle = '#59636e'; ctx.lineWidth = thick; U(); ctx.stroke();
  ctx.strokeStyle = 'rgba(214,226,238,0.55)'; ctx.lineWidth = thick * 0.26;
  ctx.beginPath(); ctx.moveTo(L - 17 * s, -R - thick * 0.22); ctx.lineTo(head + 14 * s, -R - thick * 0.22); ctx.arc(head + 14 * s, 0, R + thick * 0.22, -Math.PI / 2, -Math.PI * 0.8, true); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = thick * 0.24;
  ctx.beginPath(); ctx.moveTo(L - 17 * s, R + thick * 0.26); ctx.lineTo(head + 14 * s, R + thick * 0.26); ctx.arc(head + 14 * s, 0, R + thick * 0.26, Math.PI / 2, Math.PI * 0.8); ctx.stroke();
  // rebites do arco
  ctx.fillStyle = '#c4ced8';
  for (const a of [Math.PI * 0.68, Math.PI, Math.PI * 1.32]) { circle(ctx, head + 14 * s + Math.cos(a) * R, Math.sin(a) * R, 1.6 * s); ctx.fill(); }
  // as pontas: o polo vermelho e o azul; o ativo acende, o outro fica fosco
  const poleLen = 17 * s;
  const pole = (y, col, colHi, on, letter) => {
    const k = 0.32 + on * 0.68;
    ctx.fillStyle = '#121317'; ctx.fillRect(L - poleLen - 1, y - thick / 2 - 1.5, poleLen + 2, thick + 3);
    ctx.fillStyle = `rgb(${scMix([40, 42, 48], col, k).join(',')})`; ctx.fillRect(L - poleLen, y - thick / 2, poleLen, thick);
    ctx.fillStyle = `rgba(${colHi.join(',')},${0.2 + on * 0.7})`; ctx.fillRect(L - poleLen, y - thick / 2, poleLen, thick * 0.28);
    ctx.save();
    ctx.translate(L - poleLen * 0.5, y); ctx.rotate(Math.PI / 2);
    ctx.fillStyle = `rgba(255,255,255,${0.35 + on * 0.6})`; ctx.font = `bold ${Math.round(9 * s)}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(letter, 0, 0.5);
    ctx.restore();
  };
  pole(-R, SC_RED, SC_RED_HI, 1 - polK, 'N');
  pole(R, SC_BLUE, SC_BLUE_HI, polK, 'S');
  // arco elétrico entre as pontas
  const arcs = heat > 0.08 ? (heat > 0.6 ? 3 : 1) : (Math.floor(t * 9 + view.slot) % 7 === 0 ? 1 : 0);
  if (arcs) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const rr = rng(Math.floor(t * 30) + view.slot * 31);
    for (let k = 0; k < arcs; k++) {
      ctx.strokeStyle = k ? `rgba(${act},0.8)` : `rgba(${hi},0.95)`; ctx.lineWidth = k ? 1.4 : 2.1;
      ctx.beginPath(); ctx.moveTo(L - 3 * s, -R + thick / 2);
      for (let i = 1; i <= 5; i++) ctx.lineTo(L + (rr() - 0.3) * (6 + heat * 11) * s, lerp(-R + thick / 2, R - thick / 2, i / 6));
      ctx.lineTo(L - 3 * s, R - thick / 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

// ---------- mochila de bobinas e cabo ----------
function drawScrapPack(ctx, S, F, look, view, t) {
  const s = S.R.s, ex = view.extra, polK = ex ? clamp((ex.pol + 1) / 2, 0, 1) : 1, act = scPoleRGB(polK), heat = ex ? ex.heat : 0;
  const c = scAt(S, F, 0.7, -28 * s), ang = Math.atan2(F.uy, F.ux) + Math.PI / 2;
  const back = F.f;
  ctx.save();
  ctx.translate(c[0], c[1]); ctx.rotate(ang); ctx.scale(back, 1);
  ctx.lineJoin = 'round';
  // antenas (atrás da caixa), com mola
  const sway = ex ? ex.ant : 0;
  for (const [x0, len, off] of [[-10 * s, 56 * s, 0], [8 * s, 44 * s, 0.8]]) {
    const tipx = x0 + (sway * 26 + Math.sin(t * 3 + off) * 1.5) * s - 4 * s, tipy = -28 * s - len;
    ctx.strokeStyle = '#17181c'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, -26 * s); ctx.quadraticCurveTo(x0, -28 * s - len * 0.55, tipx, tipy); ctx.stroke();
    ctx.strokeStyle = look.steel; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(x0, -26 * s); ctx.quadraticCurveTo(x0, -28 * s - len * 0.55, tipx, tipy); ctx.stroke();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = (9 + heat * 12 + Math.sin(t * 7 + off) * 1.5) * s;
    const g = ctx.createRadialGradient(tipx, tipy, 0, tipx, tipy, r);
    g.addColorStop(0, `rgba(${act},0.85)`); g.addColorStop(1, `rgba(${act},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tipx, tipy, r, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = `rgb(${act})`; ctx.strokeStyle = '#17181c'; ctx.lineWidth = 1;
    circle(ctx, tipx, tipy, 3 * s); ctx.fill(); ctx.stroke();
  }
  // as duas bobinas de cobre, saindo por trás
  for (const [y, h] of [[-20 * s, 20 * s], [4 * s, 20 * s]]) {
    const G = ctx.createLinearGradient(0, y, 0, y + h);
    G.addColorStop(0, look.copperHi); G.addColorStop(0.5, look.copper); G.addColorStop(1, look.copperLo);
    ctx.fillStyle = G; ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(-30 * s, y, 22 * s, h); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1;
    for (let x = -28 * s; x < -9 * s; x += 3 * s) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.6, y + h); ctx.stroke(); }
    ctx.fillStyle = look.steelLo; ctx.beginPath(); ctx.ellipse(-30 * s, y + h / 2, 3 * s, h / 2, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  // a caixa de metal: painel, medidor e parafusos
  const G = ctx.createLinearGradient(-14 * s, 0, 18 * s, 0);
  G.addColorStop(0, '#5c6670'); G.addColorStop(0.5, '#3f4750'); G.addColorStop(1, '#272c32');
  ctx.fillStyle = G; ctx.strokeStyle = '#14151a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-14 * s, -30 * s, 30 * s, 62 * s, 4 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#16181c'; ctx.beginPath(); ctx.arc(1 * s, -14 * s, 7.6 * s, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#bfc8d2'; ctx.lineWidth = 1.2; ctx.stroke();
  const needle = lerp(-2.4, -0.7, polK) + Math.sin(t * 13) * 0.05 * (1 + heat * 2);
  ctx.strokeStyle = `rgb(${act})`; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1 * s, -14 * s); ctx.lineTo(1 * s + Math.cos(needle) * 6.2 * s, -14 * s + Math.sin(needle) * 6.2 * s); ctx.stroke();
  // lâmpadas e faixa de perigo
  for (let i = 0; i < 3; i++) {
    const lit = (Math.floor(t * 4) + i) % 3 === 0;
    ctx.fillStyle = lit ? `rgb(${act})` : '#2d3036';
    circle(ctx, (-7 + i * 8) * s, 2 * s, 2 * s); ctx.fill();
  }
  ctx.fillStyle = look.hazard; ctx.fillRect(-12 * s, 10 * s, 26 * s, 6 * s);
  ctx.fillStyle = look.hazardLo;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo((-12 + i * 7) * s, 16 * s); ctx.lineTo((-8 + i * 7) * s, 16 * s); ctx.lineTo((-4 + i * 7) * s, 10 * s); ctx.lineTo((-8 + i * 7) * s, 10 * s); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#c4ced8';
  for (const [x, y] of [[-11, -27], [13, -27], [-11, 29], [13, 29]]) { circle(ctx, x * s, y * s, 1.2 * s); ctx.fill(); }
  ctx.restore();
}

function drawScrapCable(ctx, S, look, view, t) {
  const ex = view.extra;
  if (!ex || !ex.pts) return;
  const s = S.R.s, pts = ex.pts, polK = clamp((ex.pol + 1) / 2, 0, 1), act = scPoleRGB(polK);
  // desarmada: o cabo fica solto, sem a parte que ia no ímã
  const n = S.tip ? pts.length : Math.ceil(pts.length * 0.6);
  const path = () => {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
  };
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0e0f12'; ctx.lineWidth = 5.6 * s; path(); ctx.stroke();
  ctx.strokeStyle = '#2b2e35'; ctx.lineWidth = 3.4 * s; path(); ctx.stroke();
  ctx.strokeStyle = `rgba(${look.hazard === '#f2b632' ? '242,182,50' : '255,255,255'},0.75)`; ctx.lineWidth = 3.2 * s; ctx.setLineDash([2 * s, 12 * s]); path(); ctx.stroke();
  ctx.setLineDash([]);
  // a corrente correndo pelo cabo
  if (ex.heat > 0.1) {
    ctx.globalCompositeOperation = 'lighter';
    const u = (t * 2.4) % 1;
    for (let k = 0; k < 3; k++) {
      const v = (u + k / 3) % 1, i = Math.floor(v * (n - 2)), q = pts[i], w = pts[i + 1], fr = v * (n - 2) - i;
      const x = lerp(q[0], w[0], fr), y = lerp(q[1], w[1], fr);
      ctx.fillStyle = `rgba(${act},${0.9 * ex.heat})`; circle(ctx, x, y, 3.4 * s); ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- pernas: macacão largo, joelheira, bota de biqueira de aço ----------
function drawScrapBoot(ctx, knee, foot, s, look, F, back) {
  const dx = foot[0] - knee[0], dy = foot[1] - knee[1], d = Math.hypot(dx, dy) || 1, sx = dx / d, sy = dy / d;
  // para a frente da bota: perpendicular à canela, para o lado que ela olha (nivela quando o pé está no chão)
  let ux = sy * F.f, uy = -sx * F.f;
  const onFloor = foot[1] > -6;
  if (onFloor) { ux = F.f; uy = 0; }
  const vx = onFloor ? 0 : sx, vy = onFloor ? 1 : sy;
  const P = (u, v) => [foot[0] + (ux * u + vx * v) * s, Math.min(1, foot[1] + (uy * u + vy * v) * s)];
  // cano e corpo
  const body = [P(-11, -24), P(-14, -2), P(-13, 4), P(27, 4), P(29, -4), P(22, -11), P(11, -14), P(9, -24)];
  scPath(ctx, body);
  ctx.fillStyle = back ? '#1f1b18' : look.boot; ctx.fill();
  ctx.strokeStyle = '#0d0c0b'; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();
  // sola grossa
  scPath(ctx, [P(-14, 1), P(-13, 6.5), P(28, 6.5), P(29, 1)]);
  ctx.fillStyle = '#0f0f12'; ctx.fill();
  // cadarço
  ctx.strokeStyle = back ? '#6d5f4c' : '#b9a684'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) { const a = P(8 - i * 1, -19 + i * 5), b = P(-3 - i * 0.3, -21 + i * 5); poly(ctx, [a, b]); ctx.stroke(); }
  // biqueira de aço, com brilho
  const cap = [P(14, -12), P(23, -10), P(29, -3.5), P(28, 2.5), P(14, 2.5)];
  scPath(ctx, cap);
  const a0 = P(14, -12), b0 = P(26, 3), g = ctx.createLinearGradient(a0[0], a0[1], b0[0], b0[1]);
  g.addColorStop(0, back ? '#7a8590' : look.steelHi); g.addColorStop(0.55, look.steel); g.addColorStop(1, look.steelLo);
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = '#191b1f'; ctx.lineWidth = 1.2; ctx.stroke();
}

function drawScrapLeg(ctx, S, F, kn, fo, back, look) {
  const s = S.R.s, hip = S.hip, knee = S[kn], foot = S[fo];
  // coxa larga e canela afunilando até a barra dobrada
  const col = back ? look.suitLo : look.suit, line = '#121a1f';
  const mid = scOn(knee, foot, 0.72);
  scTube(ctx, hip, knee, 25 * s, 19 * s, col, line, 1.5);
  scTube(ctx, knee, mid, 19 * s, 17 * s, col, line, 1.5);
  // luz na frente da perna
  if (!back) {
    ctx.strokeStyle = 'rgba(190,220,232,0.2)'; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
    poly(ctx, [scOn(hip, knee, 0.18, 6 * s * F.f), scOn(hip, knee, 0.86, 5 * s * F.f)]); ctx.stroke();
    // costura e bolso de coxa
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
    poly(ctx, [scOn(hip, knee, 0.42, -7 * s * F.f), scOn(hip, knee, 0.42, 6 * s * F.f), scOn(hip, knee, 0.7, 6 * s * F.f), scOn(hip, knee, 0.7, -7 * s * F.f)]); ctx.stroke();
  }
  // barra dobrada
  scTube(ctx, scOn(knee, foot, 0.66), scOn(knee, foot, 0.78), 19 * s, 18.5 * s, back ? '#31464f' : look.suitHi, line, 1.2);
  // joelheira de couro e aço
  const kp = scOn(knee, hip, 0.02, 2 * s * F.f);
  ctx.fillStyle = back ? '#2e1e13' : look.leather; ctx.strokeStyle = '#0d0c0b'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.ellipse(kp[0], kp[1], 8 * s, 10.5 * s, Math.atan2(foot[1] - hip[1], foot[0] - hip[0]), 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = back ? '#65707a' : look.steel; ctx.beginPath(); ctx.arc(kp[0], kp[1], 2.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
  drawScrapBoot(ctx, knee, foot, s, look, F, back);
}

// ---------- braços: manga enrolada, braço nu, luva enorme ----------
function drawScrapUpperArm(ctx, sh, e, s, look, back) {
  const col = back ? '#a27250' : look.skin, line = '#2a1a10';
  scTube(ctx, sh, e, 15 * s, 13 * s, col, line, 1.4);
  // a manga do macacão enrolada acima do bíceps
  const m = scOn(sh, e, 0.42);
  scTube(ctx, sh, m, 18 * s, 18 * s, back ? look.suitLo : look.suit, '#121a1f', 1.4);
  scTube(ctx, scOn(sh, e, 0.34), scOn(sh, e, 0.48), 19.5 * s, 19 * s, back ? '#31464f' : look.suitHi, '#121a1f', 1.2);
  ctx.fillStyle = back ? look.suitLo : look.suit;
  circle(ctx, sh[0], sh[1], 9 * s); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = line;
  circle(ctx, e[0], e[1], 6.6 * s); ctx.fill();
}
function drawScrapGlove(ctx, e, h, s, look, back, glow) {
  const line = '#2c1a08', dx = h[0] - e[0], dy = h[1] - e[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  // antebraço nu perto do cotovelo e o cano da luva, que abre
  scTube(ctx, e, scOn(e, h, 0.3), 12.5 * s, 13 * s, back ? '#a27250' : look.skin, '#2a1a10', 1.3);
  scTube(ctx, scOn(e, h, 0.22), h, 22 * s, 18 * s, back ? look.gloveLo : look.glove, line, 1.5);
  // friso escuro e a borda do cano
  scTube(ctx, scOn(e, h, 0.22), scOn(e, h, 0.34), 23.5 * s, 22 * s, look.cuff, '#0f0f12', 1.1);
  if (!back) {
    ctx.strokeStyle = look.gloveHi; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    poly(ctx, [scOn(e, h, 0.42, -5 * s), scOn(e, h, 0.86, -5 * s)]); ctx.stroke();
    // costura
    ctx.strokeStyle = 'rgba(60,34,10,0.8)'; ctx.lineWidth = 1; ctx.setLineDash([2.4, 2.4]);
    poly(ctx, [scOn(e, h, 0.42, 4.5 * s), scOn(e, h, 0.92, 4.5 * s)]); ctx.stroke();
    ctx.setLineDash([]);
  }
  // o punho fechado: grande, com os dedos marcados
  const r = 13.4 * s, a = Math.atan2(uy, ux);
  ctx.fillStyle = back ? look.gloveLo : look.glove; ctx.strokeStyle = line; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.ellipse(h[0] + ux * 3 * s, h[1] + uy * 3 * s, r, r * 0.9, a, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(44,26,8,0.8)'; ctx.lineWidth = 1.2;
  for (let i = -1; i <= 1; i++) {
    const cx = h[0] + ux * (7 + i * 0.5) * s - uy * i * 6 * s, cy = h[1] + uy * (7 + i * 0.5) * s + ux * i * 6 * s;
    ctx.beginPath(); ctx.arc(cx, cy, 3.6 * s, a - 1.3, a + 1.3); ctx.stroke();
  }
  if (!back && glow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,214,120,${0.2 * glow})`;
    circle(ctx, h[0], h[1], r * 1.4); ctx.fill();
    ctx.restore();
  }
}

// ---------- a saia do avental: couro duro do cinto até o meio das coxas, seguindo os joelhos ----------
function drawScrapApron(ctx, S, F, look) {
  const s = S.R.s, w = 19 * s, top0 = scAt(S, F, 0.1, -w * 0.3), top1 = scAt(S, F, 0.1, w * 1.14);
  // as duas pontas de baixo descem na direção dos joelhos, com o lado da frente mais aberto
  const kn0 = S.kB[0] * F.f < S.kF[0] * F.f ? S.kB : S.kF, kn1 = kn0 === S.kB ? S.kF : S.kB;
  const b0 = [lerp(S.hip[0], kn0[0], 0.72) - F.f * 2 * s, lerp(S.hip[1], kn0[1], 0.8)], b1 = [lerp(S.hip[0], kn1[0], 0.92) + F.f * 6 * s, lerp(S.hip[1], kn1[1], 0.8)];
  const mid = [lerp(b0[0], b1[0], 0.5), Math.max(b0[1], b1[1]) + 3 * s];
  const G = ctx.createLinearGradient(top0[0], top0[1], mid[0], mid[1]);
  G.addColorStop(0, look.leather); G.addColorStop(0.7, look.leatherLo); G.addColorStop(1, '#2c1a0e');
  scPath(ctx, [top0, top1, b1, mid, b0]);
  ctx.fillStyle = G; ctx.fill();
  ctx.strokeStyle = '#1e120a'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
  // pesponto e um rasgo chamuscado
  ctx.strokeStyle = 'rgba(225,190,140,0.5)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
  scPath(ctx, [[lerp(top0[0], b0[0], 0.9) + F.f * 3 * s, lerp(top0[1], b0[1], 0.9)], [lerp(mid[0], top0[0], 0.06), mid[1] - 5 * s], [lerp(top1[0], b1[0], 0.9) - F.f * 3 * s, lerp(top1[1], b1[1], 0.9)]], false); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(20,12,6,0.5)';
  const c = [lerp(b0[0], b1[0], 0.7), lerp(top1[1], b1[1], 0.62)];
  ctx.beginPath(); ctx.ellipse(c[0], c[1], 5 * s, 3 * s, 0.3, 0, TAU); ctx.fill();
}

// ---------- tronco: macacão, avental de couro, cinto de ferramentas ----------
function drawScrapTorso(ctx, S, F, look) {
  const s = S.R.s, w = 19 * s;
  // o tronco inteiro, forte, mais largo nos ombros
  const pts = [scAt(S, F, -0.06, -w * 0.95), scAt(S, F, 0.55, -w * 1.02), scAt(S, F, 0.98, -w * 1.08), scAt(S, F, 1.06, -w * 0.3), scAt(S, F, 1.06, w * 0.34), scAt(S, F, 0.98, w * 1.04), scAt(S, F, 0.55, w * 1.0), scAt(S, F, -0.06, w * 0.98)];
  const a = scAt(S, F, 0.5, -w), b = scAt(S, F, 0.5, w), G = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  G.addColorStop(0, look.suitLo); G.addColorStop(0.55, look.suit); G.addColorStop(1, look.suitHi);
  scPath(ctx, pts); ctx.fillStyle = G; ctx.fill();
  ctx.strokeStyle = '#121a1f'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
  // a regata suja aparecendo no decote
  scPath(ctx, [scAt(S, F, 0.84, -w * 0.28), scAt(S, F, 1.06, -w * 0.36), scAt(S, F, 1.06, w * 0.42), scAt(S, F, 0.84, w * 0.5)]);
  ctx.fillStyle = '#b7ae98'; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.stroke();
  // avental de couro: peitilho na frente, tiras no pescoço
  const ap = [scAt(S, F, 0.84, w * 0.02), scAt(S, F, 0.84, w * 0.86), scAt(S, F, 0.42, w * 1.06), scAt(S, F, 0.08, w * 1.1), scAt(S, F, 0.08, -w * 0.22), scAt(S, F, 0.46, -w * 0.3)];
  const c = scAt(S, F, 0.9, 0), d = scAt(S, F, 0.1, w), Ga = ctx.createLinearGradient(c[0], c[1], d[0], d[1]);
  Ga.addColorStop(0, look.leatherHi); Ga.addColorStop(0.6, look.leather); Ga.addColorStop(1, look.leatherLo);
  scPath(ctx, ap); ctx.fillStyle = Ga; ctx.fill();
  ctx.strokeStyle = '#1e120a'; ctx.lineWidth = 1.8; ctx.stroke();
  // pesponto
  ctx.strokeStyle = 'rgba(225,190,140,0.55)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
  scPath(ctx, [scAt(S, F, 0.8, w * 0.08), scAt(S, F, 0.8, w * 0.78), scAt(S, F, 0.42, w * 0.96), scAt(S, F, 0.12, w * 1.0), scAt(S, F, 0.12, -w * 0.14), scAt(S, F, 0.46, -w * 0.2)]); ctx.stroke();
  ctx.setLineDash([]);
  // rebites e a tira até o pescoço
  ctx.fillStyle = '#d8c090';
  for (const p of [scAt(S, F, 0.8, w * 0.1), scAt(S, F, 0.8, w * 0.74), scAt(S, F, 0.42, w * 0.88), scAt(S, F, 0.42, -w * 0.1)]) { circle(ctx, p[0], p[1], 1.5 * s); ctx.fill(); }
  ctx.strokeStyle = look.leatherLo; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'butt';
  poly(ctx, [scAt(S, F, 0.84, w * 0.12), scAt(S, F, 1.08, -w * 0.22)]); ctx.stroke();
  poly(ctx, [scAt(S, F, 0.84, w * 0.72), scAt(S, F, 1.08, w * 0.3)]); ctx.stroke();
  // alça da mochila
  ctx.strokeStyle = '#1c1d21'; ctx.lineWidth = 4.6 * s;
  poly(ctx, [scAt(S, F, 1.02, -w * 0.72), scAt(S, F, 0.72, w * 0.02), scAt(S, F, 0.46, -w * 0.9)]); ctx.stroke();
  // cinto: couro largo, fivela, chave inglesa, bolsa e a estopa
  const b0 = scAt(S, F, 0.12, -w * 1.06), b1 = scAt(S, F, 0.12, w * 1.12);
  ctx.strokeStyle = '#120b06'; ctx.lineWidth = 9.5 * s; poly(ctx, [b0, b1]); ctx.stroke();
  ctx.strokeStyle = '#3d2716'; ctx.lineWidth = 7 * s; poly(ctx, [b0, b1]); ctx.stroke();
  const bk = scAt(S, F, 0.12, w * 0.5);
  ctx.fillStyle = look.steel; ctx.strokeStyle = '#191b1f'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.rect(bk[0] - 5 * s, bk[1] - 5.4 * s, 10 * s, 10.8 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b2e35'; ctx.beginPath(); ctx.rect(bk[0] - 2.4 * s, bk[1] - 2.6 * s, 4.8 * s, 5.2 * s); ctx.fill();
  // bolsa de ferramentas no quadril de trás
  const po = scAt(S, F, 0.0, -w * 0.7);
  ctx.fillStyle = look.leatherLo; ctx.strokeStyle = '#120b06'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(po[0] - 9 * s, po[1] - 5 * s, 18 * s, 20 * s, 3 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = look.leather; ctx.beginPath(); ctx.roundRect(po[0] - 9.5 * s, po[1] - 6 * s, 19 * s, 8 * s, 3 * s); ctx.fill(); ctx.stroke();
  // chave inglesa pendurada
  const wr = scAt(S, F, 0.06, -w * 0.08), wa = F.f > 0 ? 1.7 : 1.44;
  ctx.save();
  ctx.translate(wr[0], wr[1]); ctx.rotate(wa);
  ctx.fillStyle = look.steel; ctx.strokeStyle = '#191b1f'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(0, -2.6 * s, 25 * s, 5.2 * s, 1.5 * s); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(25 * s, -6 * s); ctx.lineTo(33 * s, -7 * s); ctx.lineTo(33 * s, -2 * s); ctx.lineTo(29 * s, -1.6 * s); ctx.lineTo(29 * s, 1.6 * s); ctx.lineTo(33 * s, 2 * s); ctx.lineTo(33 * s, 7 * s); ctx.lineTo(25 * s, 6 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- cabeça: cabelo, bandana, óculos de solda e fuligem ----------
function drawScrapHead(ctx, S, look, view, t) {
  const hr = S.R.hr, H = S.head, f = Math.sign(S.face) || 1, fa = Math.max(0.3, Math.abs(S.face));
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const P = (u, n) => [H[0] + ux * u * hr + nx * n * hr * fa, H[1] + uy * u * hr + ny * n * hr * fa];
  const ex = view.extra, polK = ex ? clamp((ex.pol + 1) / 2, 0, 1) : 1, act = scPoleRGB(polK), heat = ex ? ex.heat : 0;
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // pescoço grosso
  scTube(ctx, S.neck, P(-0.5, -0.12), 15 * S.R.s, 13 * S.R.s, look.skinLo, '#2a1a10', 1.3);
  // o cabelo curto de trás, em tufos
  ctx.fillStyle = look.hair;
  ctx.beginPath();
  const tufts = [[0.2, -1.12], [0.62, -1.28], [0.98, -1.02], [1.32, -0.82], [1.18, -0.36], [1.46, -0.1], [1.22, 0.22], [1.3, 0.56], [0.96, 0.58]];
  const m0 = P(-0.42, -0.98); ctx.moveTo(m0[0], m0[1]);
  for (const [u, n] of tufts) { const q = P(u, n); ctx.lineTo(q[0], q[1]); }
  ctx.lineTo(...P(0.2, 0.2)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#120c08'; ctx.lineWidth = 1.2; ctx.stroke();
  // rosto
  const G = ctx.createLinearGradient(P(0, -1)[0], P(0, -1)[1], P(0, 1)[0], P(0, 1)[1]);
  G.addColorStop(0, look.skinLo); G.addColorStop(0.65, look.skin); G.addColorStop(1, '#dba274');
  ctx.fillStyle = G; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  const face = [[0.84, -0.7], [0.92, 0.1], [0.74, 0.82], [0.22, 1.02], [-0.04, 1.08], [-0.42, 0.92], [-0.8, 0.5], [-0.86, -0.12], [-0.52, -0.82]];
  const f0 = P(face[0][0], face[0][1]); ctx.moveTo(f0[0], f0[1]);
  for (let i = 1; i < face.length; i++) { const a = P(face[i][0], face[i][1]), b = P(face[(i + 1) % face.length][0], face[(i + 1) % face.length][1]); ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // fuligem na bochecha e no queixo
  ctx.fillStyle = 'rgba(30,24,20,0.42)';
  let q = P(-0.34, 0.5); ctx.beginPath(); ctx.ellipse(q[0], q[1], hr * 0.34 * fa, hr * 0.16, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  q = P(-0.68, 0.22); ctx.beginPath(); ctx.ellipse(q[0], q[1], hr * 0.2 * fa, hr * 0.12, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  if (fa > 0.45) {
    // sobrancelha grossa, olho duro, nariz e boca
    ctx.strokeStyle = '#1a120c'; ctx.lineWidth = 2.6;
    poly(ctx, [P(0.34, 0.14), P(0.22, 0.86)]); ctx.stroke();
    q = P(0.06, 0.52);
    ctx.fillStyle = '#efe9db'; ctx.beginPath(); ctx.ellipse(q[0], q[1], hr * 0.2 * fa, hr * 0.13, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#21170f'; const p2 = P(0.06, 0.62); circle(ctx, p2[0], p2[1], hr * 0.085); ctx.fill();
    ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.3;
    poly(ctx, [P(-0.04, 0.96), P(-0.28, 1.1), P(-0.34, 0.9)]); ctx.stroke();
    ctx.lineWidth = 1.8; poly(ctx, [P(-0.56, 0.34), P(-0.6, 0.86)]); ctx.stroke();
  }
  // orelha
  q = P(-0.02, -0.46);
  ctx.fillStyle = look.skinLo; ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.ellipse(q[0], q[1], hr * 0.15 * fa, hr * 0.24, Math.atan2(uy, ux) + Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
  // bandana vermelha com bolinhas
  const bandA = [P(0.86, -0.96), P(1.0, -0.2), P(0.92, 0.84), P(0.46, 1.03), P(0.42, -1.04)];
  scPath(ctx, bandA);
  ctx.fillStyle = look.band; ctx.fill(); ctx.strokeStyle = look.bandLo; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,226,0.82)';
  for (const [u, n] of [[0.7, -0.62], [0.78, 0.04], [0.68, 0.64], [0.56, -0.22], [0.54, 0.34]]) { const r = P(u, n); circle(ctx, r[0], r[1], 1.3); ctx.fill(); }
  // nó atrás
  q = P(0.6, -1.02);
  ctx.fillStyle = look.bandLo; circle(ctx, q[0], q[1], hr * 0.2); ctx.fill();
  // óculos de solda na testa: tira e duas lentes redondas com o reflexo do polo
  ctx.strokeStyle = '#17181c'; ctx.lineWidth = 3.6;
  poly(ctx, [P(0.92, -0.98), P(1.06, 0.22)]); ctx.stroke();
  const lens = (u, n, r) => {
    const c = P(u, n);
    ctx.fillStyle = '#23262b'; ctx.strokeStyle = '#0d0e11'; ctx.lineWidth = 1.5;
    circle(ctx, c[0], c[1], r); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = look.steel; ctx.lineWidth = 1.2; circle(ctx, c[0], c[1], r * 0.86); ctx.stroke();
    const g = ctx.createRadialGradient(c[0] - r * 0.2, c[1] - r * 0.2, 0, c[0], c[1], r * 0.74);
    g.addColorStop(0, `rgba(${scPoleHiRGB(polK)},0.95)`); g.addColorStop(0.55, `rgba(${act},${0.6 + heat * 0.4})`); g.addColorStop(1, 'rgba(20,24,30,0.9)');
    ctx.fillStyle = g; circle(ctx, c[0], c[1], r * 0.72); ctx.fill();
  };
  if (fa > 0.45) lens(1.05, 0.96, hr * 0.26);
  lens(1.18, 0.34, hr * 0.32);
  void t;
  ctx.restore();
}

// ---------- linhas de campo entre o ímã e o alvo com carga ----------
function drawScrapField(ctx, S, O, view, t) {
  const q = O.scMag || 0, ex = view.extra;
  if (!q || !ex) return;
  const a = S.tip || S.hF, bx = O.x, by = O.y - 104, dx = bx - a[0], dy = by - a[1], L = Math.hypot(dx, dy);
  if (L > 620 || L < 30) return;
  const pol = ex.pol, polK = clamp((pol + 1) / 2, 0, 1), rgb = scPoleRGB(polK), nx = -dy / L, ny = dx / L;
  const fade = clamp((620 - L) / 120, 0, 1) * clamp((O.scMagT || 60) / 40, 0.25, 1);
  ctx.save();
  ctx.lineCap = 'round';
  const lines = 1 + q;
  for (let k = 0; k < lines; k++) {
    const side = lines === 1 ? 1 : (k / (lines - 1)) * 2 - 1, bow = (34 + 44 * Math.abs(side)) * (side >= 0 ? 1 : -1) * (pol < 0 ? 1.7 : 1);
    const cx = a[0] + dx / 2 + nx * bow + Math.sin(t * 2.4 + k) * 6, cy = a[1] + dy / 2 + ny * bow + Math.cos(t * 2 + k) * 6;
    const pt = u => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * cx + u * u * bx, (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * cy + u * u * by];
    // em REPELE as linhas não se encontram: abrem antes de chegar
    const end = pol < 0 ? 0.72 : 1;
    ctx.strokeStyle = `rgba(${rgb},${0.62 * fade})`; ctx.lineWidth = 2.6;
    ctx.setLineDash([9, 8]); ctx.lineDashOffset = -t * 60 * pol;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const p = pt(i / 16 * end); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
    ctx.setLineDash([]);
    // limalha correndo pela linha: vem para ela em ATRAI, foge em REPELE
    for (let j = 0; j < 4 + q; j++) {
      const ph = (t * (0.5 + 0.1 * j) * -pol + j / (4 + q) + k * 0.17) % 1, u = (ph + 1) % 1 * end, p = pt(u), tan = pt(Math.min(1, u + 0.03));
      const an = Math.atan2(tan[1] - p[1], tan[0] - p[0]);
      ctx.strokeStyle = `rgba(226,232,240,${0.82 * fade})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(p[0] - Math.cos(an) * 3, p[1] - Math.sin(an) * 3); ctx.lineTo(p[0] + Math.cos(an) * 3, p[1] + Math.sin(an) * 3); ctx.stroke();
    }
  }
  ctx.restore();
}

Object.assign(CHAR_DEFS.scrap.look, {
  attach(view) { return new ScrapRig(this, view); },
  // atrás do corpo: campo, cabo e mochila
  drawBack(ctx, S, view, env) {
    if (S.P[PX.vis] < 0.3) return;
    const t = env.time, F = scFrame(S);
    if (env.M && env.M.phase === 'fight') drawScrapField(ctx, S, env.M.fighters[1 - view.slot], view, t);
    drawScrapPack(ctx, S, F, this, view, t);
    drawScrapCable(ctx, S, this, view, t);
  },
  // sobre o corpo: pernas, avental pendurado, braço de trás, tronco, ímã e cabeça
  drawBody(ctx, S, view, env) {
    if (S.P[PX.vis] < 0.3) return;
    const F = scFrame(S), s = S.R.s, t = env.time, glow = clamp(S.P[PX.glow], 0, 1);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    drawScrapLeg(ctx, S, F, 'kB', 'fB', true, this);
    drawScrapUpperArm(ctx, S.sh, S.eB, s, this, true);
    drawScrapGlove(ctx, S.eB, S.hB, s, this, true, glow * 0.6);
    drawScrapLeg(ctx, S, F, 'kF', 'fF', false, this);
    drawScrapApron(ctx, S, F, this);
    drawScrapTorso(ctx, S, F, this);
    ctx.restore();
    drawScrapMagnet(ctx, S, this, view, t);
    drawScrapHead(ctx, S, this, view, t);
  },
  // na frente: o braço forte da frente, com a luva fechada no cabo
  drawFront(ctx, S, view) {
    if (S.P[PX.vis] < 0.3) return;
    const s = S.R.s, glow = clamp(S.P[PX.glow], 0, 1);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    drawScrapUpperArm(ctx, S.sh, S.eF, s, this, false);
    drawScrapGlove(ctx, S.eF, S.hF, s, this, false, glow);
    ctx.restore();
  },
});
