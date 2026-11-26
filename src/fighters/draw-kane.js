// The Ember Crucible — Kane, o Fundidor de Sinos: desenho do corpo, Grande Sino Rachado, jugo, cordas, trave-badalo e HUD.
// Tudo opaco com contorno de tinta #141210 e fios de luz para leitura nítida a 100% e a 30% em fundo claro ou escuro,
// funcionando tanto em luta quanto no boneco Puppet da seleção/grimório (env.M === null).
'use strict';

function knbFill(ctx, pts, fill, edge, w = 1.8) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}

function knbSide(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [-dy / L * w, dx / L * w];
}

function knbLimb(a, b, wa, wb) {
  const n0 = knbSide(a, b, wa), n1 = knbSide(a, b, wb);
  return [[a[0] + n0[0], a[1] + n0[1]], [b[0] + n1[0], b[1] + n1[1]], [b[0] - n1[0], b[1] - n1[1]], [a[0] - n0[0], a[1] - n0[1]]];
}

const knbMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

function knbGlow(ctx, x, y, r, rgb, a) {
  if (a < 0.02 || r < 1) return;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${clamp(a * 0.65, 0, 0.55)})`);
  g.addColorStop(0.55, `rgba(${rgb},${clamp(a * 0.25, 0, 0.25)})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.restore();
}

// ---------- corda grossa trançada com borla vermelha e dourada ----------
function knbDrawRope(ctx, rope, s, look) {
  if (!rope || !rope.ready || rope.pts.length < 3) return;
  const K = look.knb;
  const raw = rope.pts.map(p => [p[0], p[1]]);
  const pts = catmullPts(raw, 2), n = pts.length;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Contorno escuro e miolo de cânhamo
  ctx.fillStyle = K.ink; taper(ctx, pts, 8.6 * s, 5.4 * s); ctx.fill();
  ctx.fillStyle = K.rope; taper(ctx, pts, 5.8 * s, 3.4 * s); ctx.fill();
  // Trama diagonal da corda de santuário
  ctx.strokeStyle = K.ropeLo; ctx.lineWidth = 1.2 * s;
  for (let i = 2; i < n - 2; i += 2) {
    const w = knbSide(pts[i - 1], pts[i + 1], lerp(2.5, 1.5, i / n) * s);
    poly(ctx, [[pts[i][0] + w[0], pts[i][1] + w[1]], [pts[i + 1][0] - w[0], pts[i + 1][1] - w[1]]]);
    ctx.stroke();
  }
  // Nó dourado e borla escarlate na ponta
  const a = pts[n - 2], b = pts[n - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const tassel = [
    [b[0] + nx * 3.2 * s, b[1] + ny * 3.2 * s],
    [b[0] + ux * 13 * s + nx * 6.4 * s, b[1] + uy * 13 * s + ny * 6.4 * s],
    [b[0] + ux * 15 * s, b[1] + uy * 15 * s],
    [b[0] + ux * 13 * s - nx * 6.4 * s, b[1] + uy * 13 * s - ny * 6.4 * s],
    [b[0] - nx * 3.2 * s, b[1] - ny * 3.2 * s],
  ];
  knbFill(ctx, tassel, K.tassel, K.ink, 1.6 * s);
  ctx.strokeStyle = K.tasselHi; ctx.lineWidth = 1.1 * s;
  poly(ctx, [[b[0] + ux * 3 * s, b[1] + uy * 3 * s], [b[0] + ux * 12 * s, b[1] + uy * 12 * s]]); ctx.stroke();
  ctx.fillStyle = K.bronzeHi; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.3 * s;
  circle(ctx, b[0], b[1], 3.5 * s); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- O Grande Sino Rachado de Bronze (Bonshō) nas costas ----------
function knbDrawBell(ctx, S, fr, ex, look) {
  const K = look.knb, s = S.R.s;
  const Y = knbYokePts(S, fr, ex);
  const vibK = ex ? ex.vibK : 0, resK = ex ? ex.resK : 0, dblK = ex ? ex.dblK : 0, muteK = ex ? ex.muteK : 0;
  const t = ex ? ex.t : 0;
  const buzz = resK > 0.05 ? Math.sin(t * 2.1) * (1.2 + vibK * 2.4) * resK * s : 0;
  const ang = (ex ? ex.bellAng : -fr.f * 0.08);

  ctx.save();
  ctx.translate(Y.hook[0] + buzz, Y.hook[1]);
  ctx.rotate(ang);
  ctx.scale(fr.f, 1);

  const W = 22.5 * s, H = 58 * s;

  // Ondas estacionárias douradas/verdigris quando knbVib >= 30
  if (resK > 0.04) {
    const layers = dblK > 0.1 ? 2 : 1;
    for (let lv = 0; lv < layers; lv++) {
      const a = (lv === 0 ? resK : dblK) * (0.65 + 0.25 * Math.sin(t * 0.35 + lv * 1.8));
      const pad = (8 + lv * 10 + Math.sin(t * 0.7 + lv) * 2.5) * s;
      for (const side of [-1, 1]) {
        const wavePts = [];
        for (let i = 0; i <= 10; i++) {
          const u = i / 10, y = lerp(10 * s, H + 4 * s, u);
          const stand = Math.sin(u * Math.PI * 3 + t * 0.85) * (2.2 + vibK * 2.2) * s * Math.sin(u * Math.PI);
          const x = side * (lerp(W * 0.72, W * 1.12, u) + pad + stand);
          wavePts.push([x, y]);
        }
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(20,18,16,${0.55 * a})`; ctx.lineWidth = 4.2 * s;
        poly(ctx, wavePts); ctx.stroke();
        ctx.strokeStyle = lv === 1 || dblK > 0.5 ? `rgba(${KNB_WAVE_RGB},${0.92 * a})` : `rgba(${KNB_PATINA_RGB},${0.9 * a})`;
        ctx.lineWidth = 2.1 * s;
        poly(ctx, wavePts); ctx.stroke();
      }
    }
  }

  // Elo de ferro e alça esculpida do topo (ryūzu)
  ctx.strokeStyle = K.ink; ctx.lineWidth = 5.2 * s;
  poly(ctx, [[0, -3 * s], [0, 8 * s]]); ctx.stroke();
  ctx.strokeStyle = K.ironHi; ctx.lineWidth = 2.6 * s;
  poly(ctx, [[0, -3 * s], [0, 8 * s]]); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 9 * s, 7.5 * s, Math.PI, TAU);
  ctx.lineWidth = 5.4 * s; ctx.strokeStyle = K.ink; ctx.stroke();
  ctx.lineWidth = 3 * s; ctx.strokeStyle = K.patina; ctx.stroke();

  // Silhueta da campânula do Grande Sino (ombro arredondado, parede cônica, boca reforçada)
  const bellOutline = [
    [-W * 0.58, 9 * s], [W * 0.58, 9 * s],
    [W * 0.82, 16 * s], [W * 0.94, 34 * s], [W * 1.08, H - 5 * s], [W * 1.16, H],
    [W * 0.35, H + 2 * s], [W * 0.18, H - 3 * s], // dente da rachadura na boca
    [-W * 0.2, H + 2 * s], [-W * 1.16, H], [-W * 1.08, H - 5 * s],
    [-W * 0.94, 34 * s], [-W * 0.82, 16 * s],
  ];
  const grd = ctx.createLinearGradient(-W, 12 * s, W, H);
  grd.addColorStop(0, K.bronzeLo);
  grd.addColorStop(0.42, K.bronze);
  grd.addColorStop(0.75, K.bronzeHi);
  grd.addColorStop(1, K.bronzeLo);
  knbFill(ctx, bellOutline, grd, null);

  // Camadas de pátina verdigris oxidada na coroa, faixas e boca
  ctx.save();
  poly(ctx, bellOutline); ctx.closePath(); ctx.clip();
  knbFill(ctx, [[-W * 0.95, 8 * s], [W * 0.95, 8 * s], [W * 0.92, 21 * s], [W * 0.2, 18 * s], [-W * 0.4, 24 * s], [-W * 0.95, 19 * s]], K.patina, null);
  knbFill(ctx, [[-W * 1.2, H - 8 * s], [W * 1.2, H - 8 * s], [W * 1.2, H + 4 * s], [-W * 1.2, H + 4 * s]], K.patinaLo, null);
  ctx.fillStyle = K.patinaHi;
  ctx.fillRect(-W * 0.8, 10 * s, W * 1.5, 2.4 * s);

  // Faixas horizontais e verticais em relevo (kesa-dasuki)
  ctx.strokeStyle = K.bronzeDeep; ctx.lineWidth = 2.6 * s;
  poly(ctx, [[-W, 22 * s], [W, 22 * s]]); ctx.stroke();
  poly(ctx, [[-W * 1.04, 39 * s], [W * 1.04, 39 * s]]); ctx.stroke();
  ctx.strokeStyle = K.patinaHi; ctx.lineWidth = 1.2 * s;
  poly(ctx, [[-W, 20.6 * s], [W, 20.6 * s]]); ctx.stroke();
  poly(ctx, [[-W * 1.04, 37.6 * s], [W * 1.04, 37.6 * s]]); ctx.stroke();

  // Tetinas acústicas (chichi) nos painéis superiores
  ctx.fillStyle = K.bronzeHi;
  for (let r = 0; r < 2; r++) {
    for (let c = -2; c <= 2; c++) {
      if (c === 0) continue;
      circle(ctx, c * 5.2 * s, (26.5 + r * 6) * s, 1.5 * s);
      ctx.fill();
    }
  }

  // Medalhão de batida em lótus (tsuki-za)
  ctx.fillStyle = K.patina; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.3 * s;
  circle(ctx, -W * 0.34, 45 * s, 4.5 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = K.bronzeHi; circle(ctx, -W * 0.34, 45 * s, 1.9 * s); ctx.fill();
  ctx.restore();

  // Contorno externo grosso de tinta no sino inteiro
  knbFill(ctx, bellOutline, null, K.ink, 2.5 * s);
  // Fio de luz especular na lateral
  ctx.strokeStyle = 'rgba(255,235,190,0.45)'; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
  poly(ctx, [[W * 0.56, 15 * s], [W * 0.78, 36 * s], [W * 0.88, H - 9 * s]]); ctx.stroke();

  // A FENDA INCANDESCENTE (brilha conforme F.knbVib!)
  const crackPts = [[W * 0.24, H - 1 * s], [W * 0.08, 43 * s], [W * 0.3, 34 * s], [W * 0.12, 24 * s], [W * 0.22, 17 * s]];
  const glowAmt = clamp(0.22 + vibK * 0.88 - muteK * 0.5, 0.08, 1);
  if (glowAmt > 0.25) knbGlow(ctx, W * 0.18, 36 * s, (18 + vibK * 24) * s, dblK > 0.4 ? KNB_WAVE_RGB : KNB_CRACK_RGB, glowAmt * 0.75);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = K.ink; ctx.lineWidth = (4.8 + vibK * 1.8) * s;
  poly(ctx, crackPts); ctx.stroke();
  ctx.strokeStyle = vibK > 0.6 ? K.crackHi : K.crack; ctx.lineWidth = (2.2 + vibK * 1.8) * s;
  poly(ctx, crackPts); ctx.stroke();
  if (vibK > 0.25) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = (0.9 + vibK * 0.9) * s;
    poly(ctx, crackPts.slice(0, 4)); ctx.stroke();
  }

  // Véu abafado quando SB (Mão no Bronze) acabou de calar o sino
  if (muteK > 0.08) {
    ctx.strokeStyle = `rgba(126,234,208,${0.7 * muteK})`; ctx.lineWidth = 2.4 * s;
    poly(ctx, bellOutline); ctx.closePath(); ctx.stroke();
  }

  ctx.restore();
}

// ---------- Jugo pesado de madeira escura e ferro sobre os ombros ----------
function knbDrawYoke(ctx, S, fr, ex, look) {
  const K = look.knb, s = S.R.s, Y = knbYokePts(S, fr, ex);
  const beam = knbLimb(Y.backEnd, Y.fwdEnd, 6.2 * s, 5.2 * s);
  knbFill(ctx, beam, K.wood, K.ink, 2.3 * s);
  // Luz superior da madeira talhada
  const n = knbSide(Y.backEnd, Y.fwdEnd, 2.4 * s);
  ctx.strokeStyle = K.woodHi; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
  poly(ctx, [[Y.backEnd[0] + n[0], Y.backEnd[1] + n[1]], [Y.fwdEnd[0] + n[0], Y.fwdEnd[1] + n[1]]]); ctx.stroke();
  // Cintas e ponteiras de ferro com rebites
  for (const u of [0.08, 0.52, 0.92]) {
    const p = knbMix(Y.backEnd, Y.fwdEnd, u), w = knbSide(Y.backEnd, Y.fwdEnd, 6.8 * s);
    ctx.strokeStyle = K.ink; ctx.lineWidth = 5.4 * s;
    poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0], p[1] - w[1]]]); ctx.stroke();
    ctx.strokeStyle = K.ironHi; ctx.lineWidth = 2.8 * s;
    poly(ctx, [[p[0] + w[0], p[1] + w[1]], [p[0] - w[0], p[1] - w[1]]]); ctx.stroke();
  }
}

// ---------- Harmônicos flutuantes (OrbitSwarm) ----------
function knbDrawMotes(ctx, ex, front, s) {
  if (!ex || !ex.motes.ready || ex.resK < 0.06) return;
  for (let i = 0; i < ex.motes.items.length; i++) {
    const q = ex.motes.items[i];
    if ((q.depth >= 0) !== front) continue;
    const r = (3.2 + ex.dblK * 1.6) * s;
    ctx.save();
    ctx.globalAlpha *= ex.resK * (front ? 0.95 : 0.7);
    ctx.translate(q.x, q.y);
    ctx.rotate(ex.t * 0.06 + i);
    const col = ex.dblK > 0.4 || i % 2 === 0 ? KNB_WAVE : KNB_PATINA_HI;
    knbFill(ctx, [[0, -r * 1.3], [r, 0], [0, r * 1.3], [-r, 0]], col, KNB_INK, 1.3 * s);
    ctx.restore();
  }
}

// ---------- Pernas, grevas de bronze patinado e botas ferradas ----------
function knbDrawLeg(ctx, S, knee, foot, s, back, look) {
  const K = look.knb, hip = S.hip;
  const w0 = S.R.lw * 0.82, w1 = S.R.lw * 0.68, w2 = S.R.lw * 0.56;
  // Calça grossa escura de fundidor na coxa
  knbFill(ctx, knbLimb(hip, knee, w0, w1), back ? '#1b1614' : K.leather, K.ink, 2.3);
  ctx.fillStyle = back ? '#1b1614' : K.leather; circle(ctx, knee[0], knee[1], w1); ctx.fill();
  // Caneleira chanfrada de bronze fundido com pátina verdigris
  const shinTop = knbMix(knee, foot, 0.12), ank = knbMix(knee, foot, 0.88);
  knbFill(ctx, knbLimb(shinTop, ank, w1 * 1.06, w2), back ? K.bronzeLo : K.bronze, K.ink, 2.3);
  const sn = knbSide(shinTop, ank, w1 * 0.55);
  if (!back) {
    ctx.strokeStyle = K.patina; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
    poly(ctx, [[shinTop[0] - sn[0] * 0.5, shinTop[1] - sn[1] * 0.5], [ank[0] - sn[0] * 0.4, ank[1] - sn[1] * 0.4]]); ctx.stroke();
    ctx.strokeStyle = K.bronzeHi; ctx.lineWidth = 1.5 * s;
    poly(ctx, [[shinTop[0] + sn[0] * 0.45, shinTop[1] + sn[1] * 0.45], [ank[0] + sn[0] * 0.38, ank[1] + sn[1] * 0.38]]); ctx.stroke();
  }
  // Joelheira redonda de bronze
  ctx.fillStyle = back ? K.bronzeLo : K.patina; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.8;
  circle(ctx, knee[0], knee[1], w1 * 0.62); ctx.fill(); ctx.stroke();
  // Bota pesada de sola ferrada
  const f = Math.sign(S.face) || 1;
  const up = foot[1] < -4 ? Math.atan2(foot[1] - knee[1], foot[0] - knee[0]) - f * Math.PI / 2 : 0;
  ctx.save();
  ctx.translate(foot[0], Math.min(foot[1], -1));
  ctx.rotate(up);
  ctx.scale(f * s, s);
  knbFill(ctx, [[-10, -13], [-12, 0], [-4, 1.5], [22, 1.5], [25, -3], [19, -9], [7, -13]], back ? '#1d1815' : K.leather, K.ink, 2);
  // Biqueira de bronze e sola de ferro
  knbFill(ctx, [[12, -8.5], [22, -6], [25, -2.5], [14, -1], [11, -5]], back ? K.bronzeLo : K.bronzeHi, K.ink, 1.3);
  ctx.strokeStyle = K.ironHi; ctx.lineWidth = 1.8;
  poly(ctx, [[-10, 0.5], [23, 0.5]]); ctx.stroke();
  ctx.restore();
}

// ---------- Decoração sobre o saiote e o avental físicos ----------
function knbDecorateCloth(ctx, view, kind, s, vis, look) {
  const cl = (view.cloths || []).find(c => c.cfg.knb === kind);
  if (!cl || !cl.ready) return;
  const K = look.knb, sx = view.shakeX || 0;
  const rLast = cl.rows - 1;
  const bot = [];
  for (let c = 0; c < cl.cols; c++) {
    const idx = cl.idx(c, rLast);
    bot.push([cl.x[idx] + sx, cl.y[idx]]);
  }
  if (bot.length < 2) return;
  ctx.save();
  ctx.globalAlpha = vis;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Barra dupla de verdigris e ouro na bainha do saiote/avental
  ctx.strokeStyle = K.ink; ctx.lineWidth = 5 * s; poly(ctx, bot); ctx.stroke();
  ctx.strokeStyle = kind === 'apron' ? K.patinaHi : K.bronzeHi; ctx.lineWidth = 2.4 * s; poly(ctx, bot); ctx.stroke();
  ctx.restore();
}

// ---------- Tronco colossal de fundidor ----------
function knbDrawTorso(ctx, S, fr, ex, look) {
  const K = look.knb, sk = look.skin, s = S.R.s, T = fr.T, tw = S.R.tw * 1.08, ka = fr.fa;
  const at = (a, b) => knbBodyAt(S, fr, a, b * ka);

  // Peito largo em barril
  const torso = [
    at(T * 1.02, -tw * 0.78), at(T * 0.84, -tw * 1.06), at(T * 0.45, -tw * 0.88), at(-4 * s, -tw * 0.78),
    at(-4 * s, tw * 0.78), at(T * 0.45, tw * 0.92), at(T * 0.84, tw * 1.08), at(T * 1.02, tw * 0.72),
  ];
  const tg = ctx.createLinearGradient(at(T * 0.5, -tw)[0], at(T * 0.5, -tw)[1], at(T * 0.5, tw)[0], at(T * 0.5, tw)[1]);
  tg.addColorStop(0, sk.shade); tg.addColorStop(0.55, sk.base); tg.addColorStop(1, sk.hi);
  knbFill(ctx, torso, tg, sk.line, 2.4);

  // Traços anatômicos de peitoral
  ctx.strokeStyle = 'rgba(20,18,16,0.45)'; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
  poly(ctx, [at(T * 0.74, tw * 0.82), at(T * 0.64, tw * 0.16), at(T * 0.78, -tw * 0.25)]); ctx.stroke();
  poly(ctx, [at(T * 0.62, tw * 0.18), at(T * 0.24, tw * 0.16)]); ctx.stroke();

  // Almofada acolchoada de couro escuro sobre os ombros (assento do jugo)
  const padPts = [
    at(T * 1.06, -tw * 0.92), at(T * 1.06, tw * 0.86),
    at(T * 0.78, tw * 0.96), at(T * 0.74, 0), at(T * 0.78, -tw * 0.98),
  ];
  knbFill(ctx, padPts, K.leather, K.ink, 2.1);
  ctx.strokeStyle = K.bronze; ctx.lineWidth = 1.6 * s;
  poly(ctx, [at(T * 0.81, -tw * 0.9), at(T * 0.77, 0), at(T * 0.81, tw * 0.88)]); ctx.stroke();

  // Correias peitorais cruzadas que prendem o jugo ao peito + medalhão de bronze
  ctx.strokeStyle = K.ink; ctx.lineWidth = 7 * s;
  poly(ctx, [at(T * 0.92, -tw * 0.7), at(T * 0.16, tw * 0.65)]); ctx.stroke();
  poly(ctx, [at(T * 0.92, tw * 0.65), at(T * 0.16, -tw * 0.7)]); ctx.stroke();
  ctx.strokeStyle = K.leatherHi; ctx.lineWidth = 4.2 * s;
  poly(ctx, [at(T * 0.92, -tw * 0.7), at(T * 0.16, tw * 0.65)]); ctx.stroke();
  poly(ctx, [at(T * 0.92, tw * 0.65), at(T * 0.16, -tw * 0.7)]); ctx.stroke();

  const ch = at(T * 0.54, tw * 0.08);
  ctx.fillStyle = ex && ex.resK > 0.3 ? K.patinaHi : K.patina;
  ctx.strokeStyle = K.ink; ctx.lineWidth = 1.8 * s;
  circle(ctx, ch[0], ch[1], 6.2 * s); ctx.fill(); ctx.stroke();
  ctx.fillStyle = K.bronzeHi; circle(ctx, ch[0], ch[1], 2.6 * s); ctx.fill();

  // Cinto largo de fundidor na cintura com placa hexagonal
  const belt = [at(10 * s, -tw * 0.88), at(10 * s, tw * 0.88), at(-7 * s, tw * 0.88), at(-7 * s, -tw * 0.88)];
  knbFill(ctx, belt, K.bronzeLo, K.ink, 2.2);
  ctx.strokeStyle = K.bronzeHi; ctx.lineWidth = 1.6 * s;
  poly(ctx, [at(8 * s, -tw * 0.84), at(8 * s, tw * 0.84)]); ctx.stroke();
  const buckle = at(1.5 * s, tw * 0.36);
  const br = 6.5 * s;
  const hex = [];
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; hex.push([buckle[0] + Math.cos(a) * br, buckle[1] + Math.sin(a) * br * 0.85]); }
  knbFill(ctx, hex, K.patina, K.ink, 1.7);
  ctx.fillStyle = K.wave; circle(ctx, buckle[0], buckle[1], 2 * s); ctx.fill();
}

// ---------- Braços enormes com braçadeiras de bronze fundido ----------
function knbDrawArm(ctx, S, sh, el, hand, s, back, openPalm, look, ex) {
  const K = look.knb, sk = look.skin;
  const col = back ? sk.shade : sk.base;
  const w0 = S.R.lw * 0.68, w1 = S.R.lw * 0.62, w2 = S.R.lw * 0.56, w3 = S.R.lw * 0.48;
  // Bíceps musculoso
  knbFill(ctx, knbLimb(sh, el, w0, w1), col, sk.line, 2.3);
  ctx.fillStyle = col; ctx.strokeStyle = sk.line; ctx.lineWidth = 2;
  circle(ctx, sh[0], sh[1], w0 * 1.02); ctx.fill(); ctx.stroke();
  circle(ctx, el[0], el[1], w1 * 0.92); ctx.fill();

  // Antebraço: pele perto do cotovelo + pesada braçadeira de bronze patinado até o punho
  const brTop = knbMix(el, hand, 0.24), wrist = knbMix(el, hand, 0.9);
  knbFill(ctx, knbLimb(el, brTop, w1, w2), col, sk.line, 2.1);
  knbFill(ctx, knbLimb(brTop, wrist, w2 * 1.16, w3 * 1.15), back ? K.bronzeLo : K.bronze, K.ink, 2.3);
  const bn = knbSide(brTop, wrist, w2 * 0.6);
  ctx.strokeStyle = back ? K.patinaLo : K.patinaHi; ctx.lineWidth = 2 * s; ctx.lineCap = 'round';
  poly(ctx, [[brTop[0] + bn[0] * 0.5, brTop[1] + bn[1] * 0.5], [wrist[0] + bn[0] * 0.45, wrist[1] + bn[1] * 0.45]]); ctx.stroke();

  // Mão (punho fechado em volta da trave ou palma aberta no Mão no Bronze)
  const ang = Math.atan2(hand[1] - el[1], hand[0] - el[0]), f = Math.sign(S.face) || 1;
  ctx.save();
  ctx.translate(hand[0], hand[1]);
  ctx.rotate(ang);
  ctx.scale(s, s * f);
  if (openPalm) {
    knbFill(ctx, [[-4, -8], [10, -9], [16, -4], [16, 5], [9, 9], [-4, 7]], col, K.ink, 1.9);
    if (ex && ex.muteK > 0.1) knbGlow(ctx, 6, 0, 20, KNB_PATINA_RGB, ex.muteK * 0.65);
  } else {
    knbFill(ctx, [[-4, -8.5], [8, -9], [12, -4], [12, 5.5], [7, 8.5], [-4, 7.5]], col, K.ink, 2);
    ctx.strokeStyle = 'rgba(20,18,16,0.5)'; ctx.lineWidth = 1.1;
    poly(ctx, [[7, -5], [7, 5]]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- Cabeça: barba cerrada, faixa de fundidor verdigris e coque baixo ----------
function knbDrawHead(ctx, S, ex, look) {
  const K = look.knb, sk = look.skin, hr = S.R.hr, H = S.head, s = S.R.s;
  const f = Math.sign(S.face) || 1, fa = Math.max(0.3, Math.abs(S.face));
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f;
  const P = (u, n) => [H[0] + ux * u * hr + nx * n * hr, H[1] + uy * u * hr + ny * n * hr];

  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // Pescoço grosso de touro
  ctx.strokeStyle = K.ink; ctx.lineWidth = 13 * s;
  poly(ctx, [S.neck, knbMix(S.neck, H, 0.58)]); ctx.stroke();
  ctx.strokeStyle = sk.shade; ctx.lineWidth = 9.5 * s;
  poly(ctx, [S.neck, knbMix(S.neck, H, 0.58)]); ctx.stroke();

  // Coque baixo de artesão na nuca
  const bun = P(0.18, -1.08);
  ctx.fillStyle = K.ink; circle(ctx, bun[0], bun[1], hr * 0.42); ctx.fill();
  ctx.fillStyle = '#221c18'; circle(ctx, bun[0], bun[1], hr * 0.34); ctx.fill();
  ctx.strokeStyle = K.bronze; ctx.lineWidth = 2.2 * s;
  poly(ctx, [P(0.32, -0.88), P(0.04, -0.96)]); ctx.stroke();

  // Crânio
  ctx.fillStyle = sk.base; ctx.strokeStyle = K.ink; ctx.lineWidth = 2.3;
  circle(ctx, H[0], H[1], hr); ctx.fill(); ctx.stroke();

  // Cabelo escuro e barba cerrada forte no maxilar
  knbFill(ctx, [P(0.45, 0.8), P(1.02, 0.35), P(1.04, -0.55), P(0.42, -1.02), P(-0.35, -0.98), P(-0.2, -0.35), P(0.35, 0.1)], '#1f1a17', null);
  if (fa > 0.22) {
    knbFill(ctx, [P(-0.12, 0.94), P(-0.66, 0.98), P(-1.05, 0.45), P(-0.96, -0.25), P(-0.42, -0.32), P(-0.46, 0.35), P(-0.22, 0.68)], '#241e1a', K.ink, 1.2);
    // Nariz largo e sobrancelha espessa
    ctx.strokeStyle = K.ink; ctx.lineWidth = 1.6 * s;
    poly(ctx, [P(0.05, 0.96), P(-0.16, 1.08), P(-0.24, 0.9)]); ctx.stroke();
    ctx.lineWidth = 2.8 * s;
    poly(ctx, [P(0.28, 0.32), P(0.2, 0.9)]); ctx.stroke();
    // Olho (acende em ouro quando em Sino Dobrado)
    const eye = P(0.06, 0.62), dbl = ex ? ex.dblK : 0;
    ctx.fillStyle = dbl > 0.35 ? K.wave : '#f4efe6';
    circle(ctx, eye[0], eye[1], 2.5 * s); ctx.fill();
    if (dbl < 0.5) { ctx.fillStyle = K.ink; circle(ctx, eye[0] + nx * 0.8 * s, eye[1] + ny * 0.8 * s, 1.3 * s); ctx.fill(); }
    else knbGlow(ctx, eye[0], eye[1], 10 * s, KNB_WAVE_RGB, dbl * 0.7);
  }

  // Faixa de fundidor em verdigris na testa com placa de bronze
  const hb0 = P(0.48, -1.0), hb1 = P(0.56, 0.94);
  ctx.lineCap = 'butt';
  ctx.strokeStyle = K.ink; ctx.lineWidth = hr * 0.42; poly(ctx, [hb0, hb1]); ctx.stroke();
  ctx.strokeStyle = K.patina; ctx.lineWidth = hr * 0.28; poly(ctx, [hb0, hb1]); ctx.stroke();
  ctx.strokeStyle = K.patinaHi; ctx.lineWidth = 1.2 * s; poly(ctx, [P(0.56, -0.96), P(0.64, 0.9)]); ctx.stroke();
  if (fa > 0.22) {
    const pl = P(0.54, 0.72);
    ctx.fillStyle = K.bronzeHi; ctx.strokeStyle = K.ink; ctx.lineWidth = 1.3;
    circle(ctx, pl[0], pl[1], hr * 0.14); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ---------- A Trave-Badalo Hexagonal de Bronze Fundido (look.drawSpear) ----------
function knbDrawSpear(ctx, S, view) {
  const A = knbSpearAxis(S);
  if (!A) return;
  const K = KNB_DEF.look.knb, s = A.s, L = A.L;
  const ex = view && view.extra ? view.extra : null;
  const vibK = ex ? ex.vibK : 0, glow = clamp(S.P[PX.glow], 0, 1);
  const lit = clamp(vibK * 0.75 + glow * 0.7, 0, 1);
  const P = A.P;

  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';

  // Halo ressonante na ponta de impacto quando energizada
  if (lit > 0.12) {
    const hc = P(L - 16 * s);
    knbGlow(ctx, hc[0], hc[1], (28 + lit * 30) * s, vibK >= 0.65 ? KNB_WAVE_RGB : KNB_PATINA_RGB, 0.5 * lit);
  }

  // Argola pesada de ferro/bronze articulada perto da ponta (desenhada antes da viga)
  const rBase = P(L - 22 * s, 6.5 * s);
  const rAng = Math.PI / 2 + (ex ? ex.ringAng : 0);
  const rCx = rBase[0] + Math.cos(rAng) * 9.5 * s, rCy = rBase[1] + Math.sin(rAng) * 9.5 * s;
  ctx.strokeStyle = K.ink; ctx.lineWidth = 5.4 * s; circle(ctx, rCx, rCy, 7.6 * s); ctx.stroke();
  ctx.strokeStyle = K.ironHi; ctx.lineWidth = 2.6 * s; circle(ctx, rCx, rCy, 7.6 * s); ctx.stroke();

  // Corpo hexagonal maciço da trave-badalo (conto chanfrado -> fuste -> cabeçote alargado)
  const wShaft = 6.2 * s, wHead = 8.8 * s, head0 = L - 28 * s;
  const body = [
    P(-4 * s, 0), P(4 * s, -wShaft * 0.95), P(head0, -wShaft),
    P(head0 + 5 * s, -wHead), P(L - 3 * s, -wHead * 0.92), P(L + 2 * s, 0),
    P(L - 3 * s, wHead * 0.92), P(head0 + 5 * s, wHead),
    P(head0, wShaft), P(4 * s, wShaft * 0.95),
  ];
  knbFill(ctx, body, K.bronze, null);

  // Facetas superior (luz) e inferior (sombra) do prisma hexagonal
  knbFill(ctx, [P(4 * s, -wShaft * 0.95), P(head0, -wShaft), P(L - 3 * s, -wHead * 0.92), P(L, -wHead * 0.25), P(4 * s, -wShaft * 0.22)], K.bronzeHi, null);
  knbFill(ctx, [P(4 * s, wShaft * 0.25), P(L, wHead * 0.25), P(L - 3 * s, wHead * 0.92), P(head0, wShaft), P(4 * s, wShaft * 0.95)], K.bronzeLo, null);

  // Enfaixamento de couro nas áreas de pega das mãos
  for (const [u0, u1] of [[0.09, 0.24], [0.34, 0.48]]) {
    const a0 = u0 * L, a1 = u1 * L;
    knbFill(ctx, [P(a0, -wShaft * 1.02), P(a1, -wShaft * 1.02), P(a1, wShaft * 1.02), P(a0, wShaft * 1.02)], K.leather, K.ink, 1.5 * s);
  }

  // Inscrições de pátina verdigris ao longo da metade dianteira (acendem em ouro-verdigris com Vibração)
  const inscCol = lit > 0.55 ? K.wave : K.patinaHi;
  ctx.strokeStyle = inscCol; ctx.lineWidth = (1.8 + lit * 0.9) * s;
  const i0 = L * 0.54, i1 = head0 - 4 * s;
  poly(ctx, [P(i0, 0), P(i1, 0)]); ctx.stroke();
  for (let k = 0; k < 3; k++) {
    const x = lerp(i0 + 4 * s, i1 - 4 * s, k / 2);
    poly(ctx, [P(x, -wShaft * 0.58), P(x, wShaft * 0.58)]); ctx.stroke();
  }
  // Ranhura de verdigris no cabeçote de impacto
  knbFill(ctx, [P(head0 + 8 * s, -wHead * 0.72), P(L - 6 * s, -wHead * 0.68), P(L - 6 * s, wHead * 0.68), P(head0 + 8 * s, wHead * 0.72)], K.patina, K.ink, 1.4 * s);
  if (lit > 0.2) {
    ctx.strokeStyle = K.crackHi; ctx.lineWidth = 1.6 * s;
    poly(ctx, [P(head0 + 11 * s, 0), P(L - 8 * s, 0)]); ctx.stroke();
  }

  // Cintas de ferro reforçadas e contorno final de nanquim #141210
  for (const pos of [6 * s, head0 + 2 * s, L - 4 * s]) {
    ctx.strokeStyle = K.ink; ctx.lineWidth = 4.6 * s;
    poly(ctx, [P(pos, -wHead * 0.98), P(pos, wHead * 0.98)]); ctx.stroke();
    ctx.strokeStyle = K.ironHi; ctx.lineWidth = 2.2 * s;
    poly(ctx, [P(pos, -wHead * 0.95), P(pos, wHead * 0.95)]); ctx.stroke();
  }
  knbFill(ctx, body, null, K.ink, 2.5 * s);
  ctx.restore();
}

// ---------- HUD: Ícone do Sino Rachado + Anéis Acústicos + Barra de Vibração ----------
function knbHudIcon(ctx, x, y, K, vib, muteT, frame) {
  const res = vib >= 30, dbl = vib >= 65, mute = muteT > 0;
  const jit = res && !mute ? Math.sin(frame * 1.4) * 1.1 * K : 0;
  ctx.save();
  ctx.translate(x + jit, y);
  ctx.scale(K, K);
  // Anéis acústicos ao lado do sino
  if (vib >= 12 && !mute) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = dbl ? KNB_WAVE : KNB_PATINA_HI;
    ctx.lineWidth = 1.5;
    for (const sgnX of [-1, 1]) {
      ctx.beginPath(); ctx.arc(sgnX * 3, 1, 9.5, sgnX > 0 ? -0.65 : Math.PI - 0.65, sgnX > 0 ? 0.65 : Math.PI + 0.65); ctx.stroke();
      if (dbl) {
        ctx.beginPath(); ctx.arc(sgnX * 3, 1, 12.8, sgnX > 0 ? -0.55 : Math.PI - 0.55, sgnX > 0 ? 0.55 : Math.PI + 0.55); ctx.stroke();
      }
    }
  }
  // Mini campânula rachada
  knbFill(ctx, [[-4.5, -6], [4.5, -6], [6.5, 4], [7.5, 7], [-7.5, 7], [-6.5, 4]], dbl ? KNB_BRONZE_HI : KNB_PATINA, KNB_INK, 1.3);
  ctx.strokeStyle = dbl ? KNB_CRACK_HI : vib >= 20 ? KNB_CRACK : KNB_BRONZE_DEEP;
  ctx.lineWidth = 1.4;
  poly(ctx, [[1.5, 6.5], [0, 1], [2, -3]]); ctx.stroke();
  ctx.restore();
}

Object.assign(KNB_DEF.look, {
  attach: knbAttach,
  drawSpear: knbDrawSpear,

  hudLabel(M, F) {
    if (F.knbVib === undefined) return null;
    if (F.knbMuteT > 0) return { text: 'ABAFADO', color: KNB_PATINA_HI };
    if (F.knbVib >= 65) return { text: 'SINO DOBRADO', color: KNB_WAVE };
    const n = Math.round(F.knbVib);
    if (n >= 1) return { text: `VIBRAÇÃO ${n}`, color: F.knbVib >= 30 ? '#ffab5e' : KNB_PATINA_HI };
    void M;
    return { text: 'SILÊNCIO', color: '#cfc8be' };
  },

  hudDraw(ctx, M, F, B) {
    if (F.knbVib === undefined) return;
    const K = B.K, left = B.side === 0, w = Math.min(B.w * 0.64, 196 * K), h = 7.5 * K;
    const ix = left ? B.x + 15 * K : B.x + B.w - 15 * K, iy = B.y + B.h + 13 * K;
    const bx = left ? ix + 18 * K : ix - 18 * K - w, by = iy - h / 2;
    ctx.fillStyle = 'rgba(14,12,10,0.82)';
    ctx.fillRect(Math.min(ix - 15 * K, bx) - 3 * K, iy - 11 * K, w + 37 * K, 22 * K);
    knbHudIcon(ctx, ix, iy, K, F.knbVib || 0, F.knbMuteT || 0, M ? M.frame : 0);

    ctx.fillStyle = 'rgba(220,210,190,0.14)';
    ctx.fillRect(bx, by, w, h);
    const k = clamp((F.knbVib || 0) / 100, 0, 1), fw = w * k;
    const col = F.knbMuteT > 0 ? KNB_PATINA_LO : F.knbVib >= 65 ? KNB_WAVE : F.knbVib >= 30 ? KNB_CRACK : KNB_PATINA;
    ctx.fillStyle = col;
    ctx.fillRect(left ? bx : bx + w - fw, by, fw, h);
    if (F.knbVib >= 30) {
      ctx.fillStyle = 'rgba(255,248,215,0.45)';
      ctx.fillRect(left ? bx : bx + w - fw, by, fw, h * 0.34);
    }
    // Marcas de limiar: 20 (Mão no Bronze), 30 (Ressonância), 65 (Sino Dobrado)
    const X = v => (left ? bx + w * v / 100 : bx + w - w * v / 100);
    for (const [v, hi] of [[20, 'rgba(255,255,255,0.55)'], [30, 'rgba(255,190,120,0.85)'], [65, KNB_WAVE]]) {
      ctx.fillStyle = hi;
      ctx.fillRect(X(v) - 0.7 * K, by - 2 * K, 1.4 * K, h + 4 * K);
    }
  },

  // Atrás do corpo: harmônicos de fundo, corda traseira, o Grande Sino Rachado e barra do saiote
  drawBack(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = view.extra, s = S.R.s, look = KNB_DEF.look, fr = knbFrame(S);
    ctx.save();
    ctx.globalAlpha = vis;
    knbDrawMotes(ctx, ex, false, s);
    if (ex) knbDrawRope(ctx, ex.ropeA, s, look);
    knbDrawBell(ctx, S, fr, ex, look);
    knbDecorateCloth(ctx, view, 'skirt', s, 1, look);
    ctx.restore();
  },

  // Sobre o corpo (antes de look.drawSpear e do braço da frente): braço de trás, pernas, tronco, jugo, avental e cabeça
  drawBody(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = view.extra, s = S.R.s, look = KNB_DEF.look, fr = knbFrame(S);
    const muteOpen = !!(ex && ex.F && ex.F.st === 'attack' && ex.F.mv === 'SB');
    ctx.save();
    ctx.globalAlpha = vis;
    knbDrawArm(ctx, S, S.sh, S.eB, S.hB, s, true, muteOpen, look, ex);
    knbDrawLeg(ctx, S, S.kB, S.fB, s, true, look);
    knbDrawLeg(ctx, S, S.kF, S.fF, s, false, look);
    knbDrawTorso(ctx, S, fr, ex, look);
    ctx.restore();
    for (const cl of view.cloths || []) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, view.shakeX || 0, vis);
    ctx.save();
    ctx.globalAlpha = vis;
    knbDecorateCloth(ctx, view, 'apron', s, 1, look);
    knbDrawYoke(ctx, S, fr, ex, look);
    if (ex) knbDrawRope(ctx, ex.ropeB, s, look);
    knbDrawHead(ctx, S, ex, look);
    ctx.restore();
  },

  // Na frente do braço da frente (depois de drawSpear): antebraço blindado da frente e harmônicos frontais
  drawFront(ctx, S, view) {
    const vis = S.P[PX.vis];
    if (vis <= 0.01) return;
    const ex = view.extra, s = S.R.s, look = KNB_DEF.look;
    ctx.save();
    ctx.globalAlpha = vis;
    knbDrawArm(ctx, S, S.sh, S.eF, S.hF, s, false, false, look, ex);
    knbDrawMotes(ctx, ex, true, s);
    ctx.restore();
  },
});
