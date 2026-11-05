// Desenho do Rōnin da Lâmina Longa: a ōdachi (cabo enrolado em losangos vermelho e preto, tsuba,
// lâmina longa com fio claro, lado fosco, linha de têmpera e um reflexo que corre pela lâmina), a
// bainha de laca preta com o cordão vermelho — pendurada na cintura como uma tachi quando a arma está
// embainhada, vazia quando a lâmina está fora, ou na mão de trás como arma curta —, a hakama larga
// com pregas, o obi, o quimono com a gola em V, as mangas do haori (o haori em si é o pano com física
// do motor 3.0), o chonmage e o olhar com a cicatriz.
'use strict';

const RN_TSUKA_LEN = 58;   // cabo (do pomo à tsuba)
const RN_SAYA_LEN = 150;   // bainha pendurada
const RN_SAYA_HAND = 92;   // bainha na mão (comprimento desenhado)

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado
function rnFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto da cintura onde a bainha fica presa (um pouco à frente do quadril, na altura do obi)
function rnBelt(S, R) {
  const s = S.R.s;
  return [S.hip[0] + R.nx * 7 * s + R.ux * 9 * s, S.hip[1] + R.ny * 7 * s + R.uy * 9 * s];
}
// eixo da arma embainhada: da cintura para trás e um pouco para cima. Segue o tronco físico (gira
// junto nos mortais e no boneco de pano) mas só um terço da inclinação da pose, para a bainha não
// ficar de pé quando ele se curva; achata no giro do corpo (turn). Com `aux` o cabo acompanha a mão.
function rnSheathAxis(S, R, B) {
  const k = clamp(S.P[PX.aux], 0, 1);
  const beta = (-65 - 0.65 * S.P[PX.ln]) * DEG, fa = Math.max(0.06, R.fa);
  let dx = Math.cos(beta) * R.ux + Math.sin(beta) * R.nx * fa, dy = Math.cos(beta) * R.uy + Math.sin(beta) * R.ny * fa;
  { const L0 = Math.hypot(dx, dy) || 1; dx /= L0; dy /= L0; }
  if (k > 0.01) {
    let hx = B[0] - S.hF[0], hy = B[1] - S.hF[1];
    const L = Math.hypot(hx, hy) || 1; hx /= L; hy /= L;
    dx = lerp(dx, hx, k); dy = lerp(dy, hy, k);
    const L2 = Math.hypot(dx, dy) || 1; dx /= L2; dy /= L2;
  }
  // a bainha nunca desce mais que uns 6° (com 150 de comprimento, atravessaria o chão)
  if (dy > 0.1) { dy = 0.1; dx = (Math.sign(dx) || -R.f) * Math.sqrt(1 - dy * dy); }
  return [dx, dy];
}
// a arma embainhada inteira: a tsuba fica na cintura; quando a mão leva o cabo para longe (pancada
// com o pomo), a bainha desliza para a frente junto, como quem empurra a saya pelo obi
function rnSheathGeom(S, R) {
  const s = S.R.s, belt = rnBelt(S, R), [dx, dy] = rnSheathAxis(S, R, belt);
  const k = clamp(S.P[PX.aux], 0, 1);
  let tsuba = belt;
  if (k > 0.01) {
    const t = -(S.hF[0] - belt[0]) * dx - (S.hF[1] - belt[1]) * dy;
    const slide = clamp(t - RN_TSUKA_LEN * s, 0, 64 * s) * k;
    tsuba = [belt[0] - dx * slide, belt[1] - dy * slide];
  }
  return { tsuba, dx, dy };
}
// recorte do chão para peças que podem encostar nele
function rnClipFloor(ctx) { ctx.beginPath(); ctx.rect(-1e5, -1e5, 2e5, 1e5 + 1.5); ctx.clip(); }

// bainha de laca preta: da boca (a) ao fundo (b), com o cordão vermelho enrolado perto da boca
function drawSayaRod(ctx, a, b, s, look, cord = true) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const sy = look.saya;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#06060a'; ctx.lineWidth = 9.5 * s;
  poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = sy.lacquer; ctx.lineWidth = 7.4 * s;
  poly(ctx, [a, b]); ctx.stroke();
  // brilho da laca
  ctx.strokeStyle = sy.hi; ctx.lineWidth = 1.5 * s;
  poly(ctx, [[a[0] + ux * 10 * s + nx * 2 * s, a[1] + uy * 10 * s + ny * 2 * s], [b[0] - ux * 8 * s + nx * 2 * s, b[1] - uy * 8 * s + ny * 2 * s]]); ctx.stroke();
  // boca (koiguchi) e ponteira (kojiri)
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#2b2b36'; ctx.lineWidth = 8.6 * s;
  poly(ctx, [a, [a[0] + ux * 5 * s, a[1] + uy * 5 * s]]); ctx.stroke();
  poly(ctx, [[b[0] - ux * 6 * s, b[1] - uy * 6 * s], b]); ctx.stroke();
  if (cord) {
    ctx.strokeStyle = sy.cord; ctx.lineWidth = 1.8 * s;
    for (let i = 0; i < 3; i++) {
      const t = 14 * s + i * 5.5 * s;
      poly(ctx, [[a[0] + ux * t - nx * 4.6 * s, a[1] + uy * t - ny * 4.6 * s], [a[0] + ux * (t + 3.5 * s) + nx * 4.6 * s, a[1] + uy * (t + 3.5 * s) + ny * 4.6 * s]]); ctx.stroke();
    }
  }
  ctx.restore();
}

// cabo (tsuka): da tsuba (a) ao pomo (b) — enrolado em losangos vermelho e preto, pomo de ferro escuro
function drawTsuka(ctx, a, b, s, look) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, T = look.tsuka;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#06060a'; ctx.lineWidth = 9.6 * s;
  poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = T.wrap2; ctx.lineWidth = 7.6 * s;
  poly(ctx, [a, b]); ctx.stroke();
  // losangos do enrolado
  ctx.fillStyle = T.wrap;
  const step = 7.2 * s, w = 3.6 * s;
  for (let t = 7 * s; t < L - 6 * s; t += step) {
    const cx = a[0] + ux * t, cy = a[1] + uy * t;
    const side = ((t / step) | 0) % 2 ? 1 : -1;
    poly(ctx, [[cx - ux * w * 0.9, cy - uy * w * 0.9], [cx + nx * side * w, cy + ny * side * w], [cx + ux * w * 0.9, cy + uy * w * 0.9], [cx - nx * side * w * 0.35, cy - ny * side * w * 0.35]]);
    ctx.closePath(); ctx.fill();
  }
  // pomo (kashira)
  ctx.lineCap = 'butt';
  ctx.strokeStyle = T.kashira; ctx.lineWidth = 8.8 * s;
  poly(ctx, [[b[0] - ux * 5 * s, b[1] - uy * 5 * s], b]); ctx.stroke();
  ctx.strokeStyle = '#8a8296'; ctx.lineWidth = 1.2;
  poly(ctx, [[b[0] - ux * 2 * s - nx * 4 * s, b[1] - uy * 2 * s - ny * 4 * s], [b[0] - ux * 2 * s + nx * 4 * s, b[1] - uy * 2 * s + ny * 4 * s]]); ctx.stroke();
  ctx.restore();
}

// tsuba: guarda oval de ferro escuro com bordas de latão, perpendicular ao eixo
function drawTsuba(ctx, p, ux, uy, s, look) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#141216'; ctx.lineWidth = 5.4 * s;
  poly(ctx, [[p[0] + uy * 10 * s, p[1] - ux * 10 * s], [p[0] - uy * 10 * s, p[1] + ux * 10 * s]]); ctx.stroke();
  ctx.strokeStyle = look.tsuka.tsuba; ctx.lineWidth = 3.4 * s;
  poly(ctx, [[p[0] + uy * 9.5 * s, p[1] - ux * 9.5 * s], [p[0] - uy * 9.5 * s, p[1] + ux * 9.5 * s]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,160,0.55)'; ctx.lineWidth = 1;
  poly(ctx, [[p[0] + uy * 8 * s + ux * 1.4, p[1] - ux * 8 * s + uy * 1.4], [p[0] - uy * 8 * s + ux * 1.4, p[1] + ux * 8 * s + uy * 1.4]]); ctx.stroke();
  ctx.restore();
}

// a ōdachi desembainhada: cabo, tsuba e a lâmina longa (fio claro do lado do corte, lado fosco,
// linha de têmpera ondulada); brilha quando o golpe carrega
// lâmina no chão: a parte que entra no chão some (parece cravada) e fica uma fenda escura na entrada
function rnBladeFloor(ctx, S) {
  rnClipFloor(ctx);
  const [bx, by] = S.butt, [tx, ty] = S.tip;
  if (ty <= 1.5 || by >= 0) return;
  const u = -by / (ty - by), x = lerp(bx, tx, u);
  ctx.fillStyle = 'rgba(18,18,24,0.75)';
  ctx.beginPath(); ctx.ellipse(x, 1, 11 * S.R.s, 2.6, 0, 0, TAU); ctx.fill();
}

function drawOdachi(ctx, S, look, view) {
  if (!S.tip || !S.butt) return;
  ctx.save();
  rnBladeFloor(ctx, S);
  drawOdachiBlade(ctx, S, look, view);
  ctx.restore();
}
function drawOdachiBlade(ctx, S, look, view) {
  const s = S.R.s, f = Math.sign(S.face) || 1;
  const [bx, by] = S.butt, [tx, ty] = S.tip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  // lado do fio: perpendicular virada para onde a lâmina corta (para baixo quando aponta à frente)
  const ex = -uy * f, ey = ux * f;
  const P = t => [bx + ux * t, by + uy * t];
  const tsubaAt = RN_TSUKA_LEN * s, b0 = tsubaAt + 4 * s, kiss = L - 26 * s;
  const glow = S.P[PX.glow];
  const B = look.blade;
  drawTsuka(ctx, P(tsubaAt), P(0), s, look);
  if (glow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${look.glowRGB},${0.32 * glow})`; ctx.lineWidth = 12 * s + 16 * glow;
    poly(ctx, [P(b0), P(L)]); ctx.stroke();
    ctx.strokeStyle = `rgba(255,235,235,${0.35 * glow})`; ctx.lineWidth = 4 * s;
    poly(ctx, [P(b0), P(L)]); ctx.stroke();
    ctx.restore();
  }
  // perfil da lâmina: leve curvatura (sori) para o lado das costas (mune)
  const w0 = 8.6 * s, w1 = 6.2 * s, sori = 3.2 * s;
  const mune = [], edge = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8, t = lerp(b0, kiss, k), w = lerp(w0, w1, k), c = Math.sin(k * Math.PI) * sori;
    const p = P(t);
    mune.push([p[0] - ex * (w * 0.5 + c), p[1] - ey * (w * 0.5 + c)]);
    edge.push([p[0] + ex * (w * 0.5 - c), p[1] + ey * (w * 0.5 - c)]);
  }
  const tip = [tx, ty], pk = P(kiss);
  const outline = mune.concat([[pk[0] - ex * (w1 * 0.3), pk[1] - ey * (w1 * 0.3)], tip], edge.slice().reverse());
  const g = ctx.createLinearGradient(bx - ex * 6, by - ey * 6, bx + ex * 6, by + ey * 6);
  g.addColorStop(0, B.dark); g.addColorStop(0.45, B.flat); g.addColorStop(1, '#dde3f2');
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = g;
  poly(ctx, outline); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1a1c26'; ctx.lineWidth = 1.3; ctx.stroke();
  // linha do shinogi (aresta no meio do lado fosco)
  ctx.strokeStyle = 'rgba(40,44,60,0.55)'; ctx.lineWidth = 1;
  poly(ctx, mune.map((m, i) => [lerp(m[0], edge[i][0], 0.38), lerp(m[1], edge[i][1], 0.38)])); ctx.stroke();
  // hamon: linha de têmpera ondulada perto do fio
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const k = i / 24, t = lerp(b0, kiss, k), p = P(t), w = lerp(w0, w1, k);
    const off = w * (0.22 + 0.1 * Math.sin(k * 19 + 1.3));
    const x = p[0] + ex * off, y = p[1] + ey * off;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.stroke();
  // o fio
  ctx.strokeStyle = B.edge; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
  poly(ctx, edge.concat([tip])); ctx.stroke();
  drawTsuba(ctx, P(tsubaAt + 1.5 * s), ux, uy, s, look);
  ctx.restore();
  void view;
}

// reflexo correndo pela lâmina (por cima de tudo): uma faixa clara que desliza do cabo à ponta
function drawBladeGlint(ctx, S, look, view) {
  if (!S.tip || !S.butt) return;
  const s = S.R.s, [bx, by] = S.butt, [tx, ty] = S.tip;
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  const glow = S.P[PX.glow];
  const k = ((view.t * 0.024 + view.slot * 0.5) % 1.6);
  if (k > 1) return;
  const t0 = RN_TSUKA_LEN * s + 6 * s, t1 = L - 8 * s;
  const c = lerp(t0, t1, k), half = 22 * s + 20 * glow;
  const a = [bx + ux * Math.max(t0, c - half), by + uy * Math.max(t0, c - half)];
  const b = [bx + ux * Math.min(t1, c + half), by + uy * Math.min(t1, c + half)];
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.55 + 0.35 * glow})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save();
  rnClipFloor(ctx);
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = g; ctx.lineWidth = 5.5 * s; ctx.lineCap = 'round';
  poly(ctx, [a, b]); ctx.stroke();
  ctx.restore();
}

// hakama: pernas largas com pregas, uma por perna (a de trás primeiro), e o obi com o nó
function drawHakama(ctx, S, look) {
  const R = S.R, s = R.s, H = look.hakama, hip = S.hip, F = rnFrame(S);
  ctx.save();
  ctx.lineJoin = 'round';
  for (const [k, f] of [['kB', 'fB'], ['kF', 'fF']]) {
    const knee = S[k], foot = S[f];
    const bot = [lerp(knee[0], foot[0], 0.58), lerp(knee[1], foot[1], 0.58)];
    const side = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L * w, dx / L * w]; };
    const n1 = side(hip, knee, R.tw * 0.62), n2 = side(knee, bot, R.lw * 1.05), n3 = side(knee, bot, R.lw * 1.25);
    const top = [hip[0] + F.ux * 6 * s, hip[1] + F.uy * 6 * s];
    const pts = [
      [top[0] + n1[0], top[1] + n1[1]], [knee[0] + n2[0] * 1.6, knee[1] + n2[1] * 1.6], [bot[0] + n3[0] * 1.9, bot[1] + n3[1] * 1.9],
      [bot[0] - n3[0] * 1.9, bot[1] - n3[1] * 1.9], [knee[0] - n2[0] * 1.6, knee[1] - n2[1] * 1.6], [top[0] - n1[0], top[1] - n1[1]],
    ];
    ctx.fillStyle = k === 'kB' ? H.fold : H.base;
    poly(ctx, pts); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = H.hem; ctx.lineWidth = 1.6; ctx.stroke();
    // pregas
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.4;
    for (const u of [-0.45, 0.1, 0.55]) {
      poly(ctx, [[lerp(pts[5][0], pts[0][0], 0.5 + u * 0.5), lerp(pts[5][1], pts[0][1], 0.5 + u * 0.5)], [knee[0] + n2[0] * u * 1.3, knee[1] + n2[1] * u * 1.3], [bot[0] + n3[0] * u * 1.7, bot[1] + n3[1] * u * 1.7]]);
      ctx.stroke();
    }
  }
  // obi: faixa larga na cintura, com o nó atrás
  const ox = F.ux * 10 * s, oy = F.uy * 10 * s, hw = R.tw * 0.68;
  ctx.lineCap = 'butt';
  ctx.strokeStyle = H.obi; ctx.lineWidth = 9 * s;
  poly(ctx, [[hip[0] + ox - F.nx * hw, hip[1] + oy - F.ny * hw], [hip[0] + ox + F.nx * hw, hip[1] + oy + F.ny * hw]]); ctx.stroke();
  ctx.strokeStyle = H.obi2; ctx.lineWidth = 2 * s;
  poly(ctx, [[hip[0] + ox - F.nx * hw + F.ux * 2.4 * s, hip[1] + oy - F.ny * hw + F.uy * 2.4 * s], [hip[0] + ox + F.nx * hw + F.ux * 2.4 * s, hip[1] + oy + F.ny * hw + F.uy * 2.4 * s]]); ctx.stroke();
  ctx.fillStyle = H.obi;
  const kx = hip[0] + ox - F.nx * (hw + 3 * s), ky = hip[1] + oy - F.ny * (hw + 3 * s);
  ctx.beginPath(); ctx.ellipse(kx, ky, 5 * s, 4 * s, Math.atan2(F.ny, F.nx), 0, TAU); ctx.fill();
  ctx.restore();
}

// quimono: peito com a gola em V e as mangas largas do haori nos braços
function drawKimono(ctx, S, look) {
  const R = S.R, s = R.s, F = rnFrame(S), hip = S.hip, neck = S.neck;
  const w = R.tw * 0.78;
  const t0 = [hip[0] + F.ux * 12 * s, hip[1] + F.uy * 12 * s], t1 = [lerp(hip[0], neck[0], 1.0), lerp(hip[1], neck[1], 1.0)];
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = look.tint;
  poly(ctx, [[t0[0] - F.nx * w * 1.05, t0[1] - F.ny * w * 1.05], [t1[0] - F.nx * w * 0.95, t1[1] - F.ny * w * 0.95], [t1[0] + F.nx * w * 0.95, t1[1] + F.ny * w * 0.95], [t0[0] + F.nx * w * 1.05, t0[1] + F.ny * w * 1.05]]);
  ctx.closePath(); ctx.fill();
  // gola em V (a da frente por cima)
  const chest = [lerp(hip[0], neck[0], 0.5), lerp(hip[1], neck[1], 0.5)];
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#d9d2c6'; ctx.lineWidth = 5 * s;
  poly(ctx, [[t1[0] - F.nx * w * 0.7, t1[1] - F.ny * w * 0.7], [chest[0] + F.nx * 2 * s, chest[1] + F.ny * 2 * s]]); ctx.stroke();
  ctx.strokeStyle = '#efe8dc';
  poly(ctx, [[t1[0] + F.nx * w * 0.75, t1[1] + F.ny * w * 0.75], [chest[0] - F.nx * 1 * s, chest[1] - F.ny * 1 * s]]); ctx.stroke();
  ctx.restore();
}
// (nome próprio: os scripts dividem o escopo global e draw.js já tem um drawSleeve para os mantos)
function rnSleeve(ctx, S, e, look) {
  const R = S.R, s = R.s, sh = S.sh, el = S[e];
  const dx = el[0] - sh[0], dy = el[1] - sh[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L;
  const w0 = R.lw * 0.9, w1 = R.lw * 1.35, drop = 16 * s;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.fillStyle = look.cloth[0].color;
  poly(ctx, [[sh[0] + nx * w0, sh[1] + ny * w0], [el[0] - ux * 4 * s + nx * w1, el[1] - uy * 4 * s + ny * w1], [el[0] + nx * w1 * 0.7, el[1] + ny * w1 * 0.7 + drop], [el[0] - nx * w1 * 0.6, el[1] - ny * w1 * 0.6 + drop], [el[0] - ux * 4 * s - nx * w1, el[1] - uy * 4 * s - ny * w1], [sh[0] - nx * w0, sh[1] - ny * w0]]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.cloth[0].edge; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.strokeStyle = look.cloth[0].sheen; ctx.lineWidth = 2.2;
  poly(ctx, [[sh[0] + nx * w0 * 0.6, sh[1] + ny * w0 * 0.6], [el[0] + nx * w1 * 0.5, el[1] + ny * w1 * 0.5]]); ctx.stroke();
  ctx.restore();
}

// cabeça: o coque do chonmage, o olho estreito com o brilho vermelho e a cicatriz na bochecha
function drawRoninHead(ctx, S, look, t) {
  const R = S.R, hr = R.hr, F = rnFrame(S), H = S.head;
  ctx.save();
  // coque no alto da cabeça
  const bun = [H[0] + F.ux * hr * 0.92 - F.nx * hr * 0.1, H[1] + F.uy * hr * 0.92 - F.ny * hr * 0.1];
  ctx.fillStyle = look.acc.color;
  ctx.beginPath(); ctx.ellipse(bun[0], bun[1], hr * 0.34, hr * 0.22, Math.atan2(F.ny, F.nx), 0, TAU); ctx.fill();
  ctx.strokeStyle = look.acc.color; ctx.lineWidth = hr * 0.5; ctx.lineCap = 'round';
  poly(ctx, [[H[0] + F.ux * hr * 0.62, H[1] + F.uy * hr * 0.62], [H[0] + F.ux * hr * 0.8 - F.nx * hr * 0.12, H[1] + F.uy * hr * 0.8 - F.ny * hr * 0.12]]); ctx.stroke();
  // faixa fina de pano na testa
  ctx.strokeStyle = look.accent; ctx.lineWidth = 2.4;
  poly(ctx, [[H[0] + F.nx * hr * 0.98 * F.fa + F.ux * hr * 0.36, H[1] + F.ny * hr * 0.98 * F.fa + F.uy * hr * 0.36], [H[0] - F.nx * hr * 0.9 * F.fa + F.ux * hr * 0.4, H[1] - F.ny * hr * 0.9 * F.fa + F.uy * hr * 0.4]]); ctx.stroke();
  // olho: fenda clara inclinada, com a pupila e um brilho vermelho
  const E = [H[0] + F.nx * hr * 0.5 + F.ux * hr * 0.06, H[1] + F.ny * hr * 0.5 + F.uy * hr * 0.06];
  const blink = Math.sin(t * 0.9 + 1.7) > 0.985 ? 0.25 : 1;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#f2f1f6'; ctx.lineWidth = 2.6 * blink;
  poly(ctx, [[E[0] - F.nx * 5 + F.ux * 2, E[1] - F.ny * 5 + F.uy * 2], [E[0] + F.nx * 5.5 - F.ux * 1.2, E[1] + F.ny * 5.5 - F.uy * 1.2]]); ctx.stroke();
  ctx.fillStyle = '#1a0608';
  circle(ctx, E[0] + F.nx * 1.5, E[1] + F.ny * 1.5, 1.4 * blink); ctx.fill();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(E[0], E[1], 0, E[0], E[1], 9);
  g.addColorStop(0, `rgba(${look.glowRGB},0.35)`); g.addColorStop(1, 'rgba(255,60,60,0)');
  ctx.fillStyle = g; circle(ctx, E[0], E[1], 9); ctx.fill();
  ctx.restore();
  // o outro olho, quase escondido
  if (F.fa < 0.75) {
    const E2 = [H[0] + F.nx * hr * 0.12 + F.ux * hr * 0.08, H[1] + F.ny * hr * 0.12 + F.uy * hr * 0.08];
    ctx.strokeStyle = 'rgba(242,241,246,0.7)'; ctx.lineWidth = 2;
    poly(ctx, [[E2[0] - F.nx * 3, E2[1] - F.ny * 3], [E2[0] + F.nx * 3, E2[1] + F.ny * 3]]); ctx.stroke();
  }
  // cicatriz: um corte antigo que desce pela bochecha, cruzado por dois pontos
  const c0 = [E[0] + F.nx * hr * 0.1 - F.ux * hr * 0.2, E[1] + F.ny * hr * 0.1 - F.uy * hr * 0.2];
  const c1 = [E[0] + F.nx * hr * 0.34 - F.ux * hr * 0.62, E[1] + F.ny * hr * 0.34 - F.uy * hr * 0.62];
  ctx.strokeStyle = look.scar; ctx.lineWidth = 2.2;
  poly(ctx, [c0, c1]); ctx.stroke();
  ctx.lineWidth = 1.4;
  for (const u of [0.35, 0.7]) {
    const px = lerp(c0[0], c1[0], u), py = lerp(c0[1], c1[1], u);
    poly(ctx, [[px - F.nx * 2.4, py + F.ny * 1], [px + F.nx * 2.4, py - F.ny * 1]]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- a ōdachi física (aparelho do motor 3.0) ----------
// O motor mira a ponta da arma na mão da frente quando ela não está na pose (embainhada): as duas
// pontas do corpo rígido se juntariam na mão. Aqui, embainhada, a lâmina fica presa na bainha (o
// desembainhe sai de lá); perto de cada acerto a lâmina física é girada até o ângulo da pose (o corte
// bate onde a hitbox está, inclusive no quadro congelado do impacto); e um giro grande num quadro só
// ganha quadros intermediários no histórico, para o rastro largo sair em arco (o rastro do iai).
const RN_ARC_MIN = 40 * DEG;   // giro por quadro a partir do qual o rastro ganha quadros em arco
const RN_ARC_STEP = 28 * DEG;  // abertura de cada quadro intermediário
const RN_ARC_MAX = 6;          // no máximo tantos quadros intermediários

const rnWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const rnAng = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);

// quanto a lâmina física é levada até a pose neste quadro: cheio da véspera ao fim de cada acerto e
// enquanto a pose crava a ponta no chão (o corpo rígido não entra no chão: sem isso ela escorregaria)
function rnAssist(F, T) {
  if (T.tip && T.tip[1] > 2 && F.y > -4 && (F.st === 'attack' || F.st === 'victory' || F.st === 'intro')) return 1;
  if (F.st !== 'attack' || !F.mv) return 0;
  const mv = moveOf(F);
  if (!mv || !mv.hits.length) return 0;
  let k = 0;
  for (const h of mv.hits) {
    if (F.mf >= h.f - 1 && F.mf <= h.f + h.n) return 1;
    if (F.mf === h.f - 2) k = 0.6;
  }
  return k;
}

function rnAttach(view) {
  let prev = null;      // { ang, pivot, off } da lâmina no quadro anterior
  let prevSa = null, wasSheathed = true;
  const setNode = (B, n, p, v) => { B.p[n][0] = p[0]; B.p[n][1] = p[1]; B.v[n][0] = v[0]; B.v[n][1] = v[1]; };
  // sentido do giro: o mais curto, a não ser num giro de quase meia volta (aí vale o sentido da pose)
  const turnDir = (d, pref) => {
    let x = rnWrap(d);
    if (pref && Math.abs(x) > 150 * DEG && Math.sign(x) !== pref) x += pref * TAU;
    return x;
  };
  return {
    step(F, T, S, live) {
      const B = view.body;
      if (!B || !B.ready || !B.p.s0) return;
      const s = S.R.s, L = view.R.spearLen, Fr = rnFrame(S);
      // ---- embainhada: a lâmina física fica dentro da bainha ----
      if (!S.tip || !S.butt) {
        const { tsuba: belt, dx, dy } = rnSheathGeom(S, Fr), off = RN_TSUKA_LEN * s;
        const pom = [belt[0] - dx * off, belt[1] - dy * off];
        if (live) {
          setNode(B, 's0', pom, [0, 0]);
          setNode(B, 's1', [pom[0] + dx * L, pom[1] + dy * L], [0, 0]);
          // o clique da tsuba na boca da bainha (a cinemática do supremo tem o próprio)
          if (!wasSheathed && F.st !== 'cine' && F.hpMax && typeof Effects !== 'undefined') {
            Effects.spawn('impact', { p: belt, size: 18, spikes: 5, color: '255,255,255', life: 0.16 });
            Sound.sfx('sheathClick', 0.4);
          }
        }
        wasSheathed = true; prevSa = null;
        prev = { ang: Math.atan2(dy, dx), pivot: belt, off };
        return;
      }
      const sa = S.P[PX.sa], pref = prevSa === null ? 0 : Math.sign(sa - prevSa) * (Math.sign(S.face) || 1);
      prevSa = sa;
      let ang = rnAng(S.butt, S.tip), off = Math.hypot(S.hF[0] - S.butt[0], S.hF[1] - S.butt[1]);
      if (live) {
        // ---- perto do acerto: a lâmina vai para o ângulo da pose, girando na mão da frente ----
        const k = rnAssist(F, T);
        if (k > 0 && T.tip && T.butt) {
          ang += turnDir(rnAng(T.butt, T.tip) - ang, pref) * k;
          off = lerp(off, Math.hypot(T.hF[0] - T.butt[0], T.hF[1] - T.butt[1]), k);
          const ux = Math.cos(ang), uy = Math.sin(ang), h = S.hF;
          const butt = [h[0] - ux * off, h[1] - uy * off], tip = [butt[0] + ux * L, butt[1] + uy * L];
          S.butt = butt; S.tip = tip;
          const v0 = B.v.s0, v1 = B.v.s1, t0 = B.tv.s0, t1 = B.tv.s1;
          setNode(B, 's0', butt, [lerp(v0[0], t0[0], k), lerp(v0[1], t0[1], k)]);
          setNode(B, 's1', tip, [lerp(v1[0], t1[0], k), lerp(v1[1], t1[1], k)]);
        }
        // ---- giro grande num quadro só: quadros intermediários em arco no histórico ----
        if (prev) {
          const total = turnDir(ang - prev.ang, pref);
          if (Math.abs(total) > RN_ARC_MIN) {
            const n = Math.min(RN_ARC_MAX, Math.floor(Math.abs(total) / RN_ARC_STEP));
            for (let i = 1; i <= n; i++) {
              const u = i / (n + 1), a = prev.ang + total * u, o = lerp(prev.off, off, u);
              const px = lerp(prev.pivot[0], S.hF[0], u), py = lerp(prev.pivot[1], S.hF[1], u);
              const ux = Math.cos(a), uy = Math.sin(a), butt = [px - ux * o, py - uy * o];
              view.hist.unshift(Object.assign({}, S, { butt, tip: [butt[0] + ux * L, butt[1] + uy * L] }));
            }
            while (view.hist.length > 15) view.hist.pop();
          }
        }
        // saiu da bainha: um brilho na boca da bainha
        if (wasSheathed && F.hpMax && typeof Effects !== 'undefined') Effects.spawn('ring', { p: rnBelt(S, Fr), r0: 4, r1: 40, w: 3, color: '255,240,240', life: 0.16, alpha: 0.8 });
      }
      wasSheathed = false;
      prev = { ang, pivot: S.hF.slice(), off };
    },
  };
}

Object.assign(CHAR_DEFS.ronin.look, {
  attach: rnAttach,
  // atrás do corpo: a bainha pendurada na cintura (com a lâmina dentro ou vazia) e a manga de trás
  drawBack(ctx, S) {
    const s = S.R.s, P = S.P;
    if (P[PX.sw] >= 0.5) return;
    // embainhada ou vazia: a bainha sai da tsuba (na cintura) para trás; o cabo vai por cima do corpo
    const { tsuba: B, dx, dy } = rnSheathGeom(S, rnFrame(S));
    ctx.save();
    rnClipFloor(ctx);
    drawSayaRod(ctx, B, [B[0] + dx * RN_SAYA_LEN * s, B[1] + dy * RN_SAYA_LEN * s], s, this);
    ctx.restore();
  },
  // sobre o corpo: hakama, obi, quimono, manga de trás, a bainha na mão de trás, o cabo da arma
  // embainhada, a ōdachi desembainhada e a cabeça
  drawBody(ctx, S, view, env) {
    const s = S.R.s, P = S.P, F = rnFrame(S);
    drawHakama(ctx, S, this);
    drawKimono(ctx, S, this);
    rnSleeve(ctx, S, 'eB', this);
    const sheathed = P[PX.spear] < 0.5, inHand = P[PX.sw] >= 0.5;
    if (inHand && S.swBase && S.swTip) {
      // bainha empunhada: sai da mão de trás com a direção da pose e o comprimento fixo
      const dx = S.swTip[0] - S.swBase[0], dy = S.swTip[1] - S.swBase[1], L = Math.hypot(dx, dy) || 1;
      ctx.save();
      rnClipFloor(ctx);
      drawSayaRod(ctx, S.swBase, [S.swBase[0] + dx / L * RN_SAYA_HAND * s, S.swBase[1] + dy / L * RN_SAYA_HAND * s], s, this);
      ctx.restore();
    }
    if (sheathed) {
      const { tsuba: B, dx, dy } = rnSheathGeom(S, F);
      const kash = [B[0] - dx * RN_TSUKA_LEN * s, B[1] - dy * RN_TSUKA_LEN * s];
      drawTsuka(ctx, [B[0] - dx * 2 * s, B[1] - dy * 2 * s], kash, s, this);
      drawTsuba(ctx, [B[0] - dx * 1.5 * s, B[1] - dy * 1.5 * s], -dx, -dy, s, this);
    } else drawOdachi(ctx, S, this, view);
    drawRoninHead(ctx, S, this, env.time);
  },
  // na frente: a manga do braço da frente e o reflexo correndo pela lâmina
  drawFront(ctx, S, view) {
    rnSleeve(ctx, S, 'eF', this);
    if (S.P[PX.spear] >= 0.5) drawBladeGlint(ctx, S, this, view);
  },
});
