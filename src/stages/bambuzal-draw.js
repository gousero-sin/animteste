// Bambuzal sob Chuva: o que se desenha a cada quadro. Colmos vivos (gomos do Biombo girados pelas molas), toco e pedaço
// cortados, poças com reflexo, respingos, shishi-odoshi, névoa rasteira, folhas, véus de chuva em ladrilho e a moldura de
// colmos de primeiro plano. Os vivos das camadas de fundo (névoa entre fileiras, lanternas, fileira de trás) também.
'use strict';

// folha do gomo: os dois de baixo são só o tubo (folha estreita); o de cima leva os ramos com folhas (folha larga)
const BMB_SEG_BOX = [-180, -BMB_SEG_LEN - 130, 360, BMB_SEG_LEN + 150];
const BMB_SEG_BOX_TUBE = [-26, -BMB_SEG_LEN - 12, 52, BMB_SEG_LEN + 32];
const BMB_SEG_RES = 1.8;                     // pixels por unidade da folha do gomo (fixo: a miniatura não refaz a folha)
const BMB_PLANE_RGB = [86, 124, 88];
const BMB_BACK_RGB = [122, 148, 126];
const BMB_REFLECT = 0.16;
const BMB_LIMBS = [['hip', 'neck'], ['sh', 'eF', 'hF'], ['sh', 'eB', 'hB'], ['hip', 'kF', 'fF'], ['hip', 'kB', 'fB']];
const BMB_TILE = 512;
const BMB_LEAF_RGB = [[178, 170, 96], [112, 138, 80], [70, 94, 62]];

function bmbSegKey(tag, k) { return `bmb:gomo${tag}${k}`; }

// um gomo pintado (folha) colocado em (x, y), girado e esticado para a largura e o comprimento do colmo
function bmbDrawSeg(ctx, tag, rgb, k, x, y, ang, w, L) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(w / BMB_SEG_W, L / BMB_SEG_LEN);
  Biombo.sprite(ctx, bmbSegKey(tag, k), k === 2 ? BMB_SEG_BOX : BMB_SEG_BOX_TUBE, 0, bmbSegPaint(k, rgb), 0, 0, 1, { fixed: BMB_SEG_RES });
  ctx.restore();
}

// colmo inteiro: três gomos encadeados pelas molas; se cortado, só o toco com o corte diagonal claro
function bmbDrawStalk(ctx, S, tag, rgb) {
  const L = S.h / 3, A = bmbSegAngles(S);
  // sombra de contato e terra revolvida no pé
  ctx.fillStyle = 'rgba(34,44,36,0.45)';
  ctx.beginPath(); ctx.ellipse(S.x, 2, S.w * 1.3, 5, 0, 0, TAU); ctx.fill();
  if (S.cut) { bmbDrawStump(ctx, S, tag, rgb, A[0]); return; }
  let x = S.x, y = 0;
  for (let k = 0; k < 3; k++) {
    bmbDrawSeg(ctx, tag, rgb, k, x, y, A[k], S.w, L + 2);
    x += Math.sin(A[k]) * L; y -= Math.cos(A[k]) * L;
  }
}

// recorte diagonal do corte (em unidades do colmo, base na origem): below = o toco, senão o pedaço de cima
function bmbCutClip(ctx, cut, dir, below) {
  const d = 200 * Math.tan(0.4) * dir;     // mesma inclinação da face do corte
  ctx.beginPath();
  if (below) { ctx.moveTo(-200, 40); ctx.lineTo(200, 40); ctx.lineTo(200, -cut - d); ctx.lineTo(-200, -cut + d); }
  else { ctx.moveTo(-200, -9000); ctx.lineTo(200, -9000); ctx.lineTo(200, -cut - d); ctx.lineTo(-200, -cut + d); }
  ctx.closePath();
  ctx.clip();
}

function bmbDrawStump(ctx, S, tag, rgb, ang) {
  const L = S.h / 3;
  ctx.save();
  ctx.translate(S.x, 0);
  ctx.rotate(ang);
  bmbCutClip(ctx, S.cut, S.cutDir, true);
  ctx.rotate(-ang); ctx.translate(-S.x, 0);
  bmbDrawSeg(ctx, tag, rgb, 0, S.x, 0, ang, S.w, L + 2);
  ctx.restore();
  // face do corte: elipse clara e úmida na diagonal, contornada a nanquim, com lascas de fibra
  const cx = S.x + Math.sin(ang) * S.cut, cy = -Math.cos(ang) * S.cut;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang - S.cutDir * 0.4);
  ctx.fillStyle = rgbStr(BMB_CUT); ctx.strokeStyle = 'rgba(24,34,26,0.9)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.ellipse(0, 0, S.w * 0.66, S.w * 0.26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(92,118,70,0.95)';
  ctx.beginPath(); ctx.ellipse(0, 0, S.w * 0.4, S.w * 0.13, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = rgbStr(BMB_CUT); ctx.lineWidth = 2;
  ctx.beginPath();
  for (const k of [-0.5, -0.15, 0.3]) { ctx.moveTo(S.w * k, -S.w * 0.1); ctx.lineTo(S.w * (k + 0.08), -S.w * 0.1 - 9 - Math.abs(k) * 8); }
  ctx.stroke();
  ctx.restore();
}

// pedaço cortado: vara rígida girando em torno da ponta de baixo; some na névoa depois de deitar
function bmbDrawPiece(ctx, P, tag, rgb) {
  const S = P.S, L = S.h / 3, fade = P.landed ? clamp(1 - (P.rest - BMB_PIECE_REST) / BMB_PIECE_FADE, 0, 1) : 1;
  if (fade <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= fade;
  ctx.translate(P.x, P.y);
  ctx.rotate(P.a);
  ctx.translate(0, S.cut);
  bmbCutClip(ctx, S.cut, S.cutDir, false);
  for (let k = 0; k < 3; k++) if ((k + 1) * L > S.cut) bmbDrawSeg(ctx, tag, rgb, k, 0, -k * L, 0, S.w, L + 2);
  ctx.restore();
}

// ---------- poças ----------
function bmbPuddlePath(ctx) {
  ctx.beginPath();
  for (const P of Bmb.puddles) { ctx.moveTo(P.x + P.rx, P.y); ctx.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, TAU); }
}

function bmbReflectLimb(ctx, a, b, first) {
  for (let k = first ? 0 : 1; k <= 3; k++) {
    const u = k / 3, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), w = clamp(bmbWaveAt(x), -4, 4);
    const rx = x + w * 1.2, ry = 4 - y * BMB_REFLECT + w * 0.5;
    if (first && k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
  }
}

function bmbReflect(ctx, G) {
  // colmos: risco verde escuro descendo na água
  ctx.strokeStyle = 'rgba(52,76,56,0.55)';
  for (const S of Bmb.stalks) {
    const hit = Bmb.puddles.some(P => Math.abs(S.x - P.x) < P.rx + 30);
    if (!hit) continue;
    ctx.lineWidth = S.w * 0.8;
    const w = bmbWaveAt(S.x) * 1.5;
    ctx.beginPath(); ctx.moveTo(S.x, 4); ctx.lineTo(S.x + w, 4 + (S.cut || S.h) * BMB_REFLECT); ctx.stroke();
  }
  if (!G || !G.views) return;
  ctx.strokeStyle = 'rgba(16,18,20,0.78)'; ctx.fillStyle = 'rgba(16,18,20,0.78)'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const view of G.views) {
    const S = view.S;
    if (!S || !S.hip) continue;
    ctx.lineWidth = (S.R ? S.R.lw : 11) * 0.7;
    ctx.beginPath();
    for (const limb of BMB_LIMBS) for (let i = 1; i < limb.length; i++) if (S[limb[i - 1]] && S[limb[i]]) bmbReflectLimb(ctx, S[limb[i - 1]], S[limb[i]], i === 1);
    ctx.stroke();
    if (S.head) { ctx.beginPath(); ctx.ellipse(S.head[0] + clamp(bmbWaveAt(S.head[0]), -4, 4) * 1.2, 4 - S.head[1] * BMB_REFLECT, 14, 5, 0, 0, TAU); ctx.fill(); }
  }
}

function bmbDrawRings(ctx) {
  ctx.lineWidth = 1.4;
  for (const P of Bmb.puddles) {
    for (const R of P.rings) {
      const k = R.age / R.life, r = 5 + k * (34 + R.amp * 80);
      ctx.strokeStyle = `rgba(244,248,246,${(1 - k) * (0.4 + R.amp * 0.5)})`;
      ctx.beginPath(); ctx.ellipse(R.x, P.y, r, r * (P.ry / P.rx) * 1.4, 0, 0, TAU); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(244,248,246,0.5)';
    ctx.beginPath();
    for (let i = 1; i < BMB_WAVE_COLS - 1; i++) {
      if (Math.abs(P.h[i]) < 1.1) continue;
      const x = P.x + (i / (BMB_WAVE_COLS - 1) * 2 - 1) * P.rx, s = Math.sqrt(Math.max(0, 1 - Math.pow((x - P.x) / P.rx, 2)));
      ctx.moveTo(x - 4, P.y + P.h[i] * 0.5 * s); ctx.lineTo(x + 4, P.y + P.h[i] * 0.5 * s);
    }
    ctx.stroke();
  }
}

function bmbDrawPuddles(ctx, G) {
  const fl = StageFX.flash || 0;
  const g = ctx.createLinearGradient(0, 8, 0, 48);
  g.addColorStop(0, rgbStr([lerp(176, 240, fl), lerp(188, 244, fl), lerp(184, 246, fl)]));
  g.addColorStop(1, rgbStr([lerp(108, 200, fl), lerp(124, 206, fl), lerp(120, 214, fl)]));
  ctx.save();
  bmbPuddlePath(ctx);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  bmbReflect(ctx, G);
  bmbDrawRings(ctx);
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,52,44,0.55)'; ctx.lineWidth = 1.8;
  bmbPuddlePath(ctx);
  ctx.stroke();
}

// coroas de respingo da chuva no chão
function bmbDrawSplashes(ctx) {
  ctx.strokeStyle = 'rgba(226,234,232,0.7)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
  ctx.beginPath();
  for (const s of Bmb.splashes) {
    const k = s.age / s.life, r = (4 + k * 10) * s.s, up = Math.sin(k * Math.PI) * 9 * s.s;
    ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x - r * 1.3, s.y - up);
    ctx.moveTo(s.x + r, s.y); ctx.lineTo(s.x + r * 1.3, s.y - up);
    ctx.moveTo(s.x, s.y - 1); ctx.lineTo(s.x, s.y - up * 1.4);
  }
  ctx.stroke();
  ctx.fillStyle = 'rgba(214,226,232,0.9)';
  for (const d of Bmb.drips) ctx.fillRect(d.x - 1.5, d.y - 3, 3, 6);
}

// ---------- shishi-odoshi ----------
function bmbDrawShishi(ctx, time) {
  bmbShishiFrame(ctx);
  const S = Bmb.shishi, [px, py] = BMB_SHISHI.pivot, ca = Math.cos(S.a), sa = Math.sin(S.a);
  const bx = px - ca * 40, by = py - sa * 40, sx = px + ca * 64, sy = py + sa * 64;
  ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgb(112,138,84)'; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(sx, sy); ctx.stroke();
  ctx.strokeStyle = 'rgba(190,206,140,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx - sa * 4, by + ca * -4); ctx.lineTo(sx - sa * 4, sy - ca * 4); ctx.stroke();
  ctx.strokeStyle = 'rgb(54,72,46)'; ctx.lineWidth = 3;
  const nx = px + ca * 14, ny = py + sa * 14;
  ctx.beginPath(); ctx.moveTo(nx - sa * 8, ny + ca * 8); ctx.lineTo(nx + sa * 8, ny - ca * 8); ctx.stroke();
  // boca cortada em bisel e o fio d'água caindo do cano
  ctx.fillStyle = 'rgb(206,220,150)';
  ctx.beginPath(); ctx.ellipse(sx, sy, 4, 8, S.a, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgb(58,74,52)';
  ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fill();
  const fx = BMB_SHISHI.x + 64, wob = Math.sin(time * 30) * 0.8;
  ctx.strokeStyle = 'rgba(214,230,236,0.75)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(fx, -108); ctx.quadraticCurveTo(fx - 2 + wob, -90, fx - 3, Math.min(sy - 4, -40)); ctx.stroke();
}

// ---------- névoa ----------
const BMB_PUFF_BOX = [-1, -1, 2, 2];
function bmbPuffPaint(c) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, 'rgba(226,234,228,0.95)'); g.addColorStop(0.5, 'rgba(222,230,224,0.45)'); g.addColorStop(1, 'rgba(220,228,222,0)');
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
}

function bmbDrawPuff(ctx, q, a) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(q.x, q.y + q.dy);
  ctx.scale(q.w, q.h);
  Biombo.sprite(ctx, 'bmb:puff', BMB_PUFF_BOX, 0, bmbPuffPaint, 0, 0, 1, { fixed: 64 });
  ctx.restore();
}

function bmbDrawFog(ctx, front, F) {
  for (const q of Bmb.fog) {
    if (q.front !== front) continue;
    let a = q.a * (q.thin === undefined ? 1 : q.thin);
    if (front && F) for (const f of F) a *= clamp((Math.hypot(q.x - f.x, (q.y + q.dy - (f.y - 70)) * 0.7) - 60) / 180, 0, 1);
    if (a > 0.01) bmbDrawPuff(ctx, q, a);
  }
}

// ---------- folhas ----------
function bmbDrawLeaves(ctx, cam) {
  for (let t = 0; t < 3; t++) {
    ctx.fillStyle = rgbStr(BMB_LEAF_RGB[t]);
    ctx.beginPath();
    for (const p of Bmb.leaves) {
      if ((p.tone * 3 | 0) !== t) continue;
      const x = cam.x + (p.x - cam.x) * p.z, y = cam.y + (p.y - cam.y) * p.z, s = p.s * p.z;
      const flip = 0.3 + 0.7 * Math.abs(Math.cos(p.a * 1.7 + p.ph));
      bmbLeaf(ctx, x, y, p.a, 22 * s, 3.4 * s * flip);
    }
    ctx.fill();
  }
}

// ---------- véus de chuva em ladrilho (tela) ----------
const BMB_RAIN = {
  far: { key: 'bmb:chuva0', paint: bmbRainPaint(150, 22, 40, 1.1, [208, 218, 216], 61), tile: 300, speed: 900, slant: 0.2, par: 0.15, a: 0.55 },
  mid: { key: 'bmb:chuva1', paint: bmbRainPaint(80, 44, 76, 1.7, [196, 208, 212], 62), tile: 460, speed: 1500, slant: 0.2, par: 0.4, a: 0.62 },
  near: { key: 'bmb:chuva2', paint: bmbRainPaint(22, 100, 170, 2.8, [224, 232, 236], 63), tile: 720, speed: 2300, slant: 0.2, par: 0.9, a: 0.5 },
};

function bmbVeil(ctx, V, cam, time, R, alpha, op) {
  if (alpha <= 0.01) return;
  const e = Biombo.want(R.key, [0, 0, BMB_TILE, BMB_TILE], 1, R.paint, {});
  if (!e || !e.cv) return;
  const K = V.h / 1080, T = R.tile * K, slow = 1 - Bmb.still * 0.93;
  if (!R.t) R.t = 0;
  // tempo próprio do véu: no supremo a chuva quase para (fios de prata parados no ar)
  R.t += Math.max(0, time - (R.last === undefined ? time : R.last)) * slow;
  R.last = time;
  const fall = R.t * R.speed * K;
  const ox = ((-fall * R.slant - cam.x * cam.s * R.par) % T + T) % T, oy = (fall % T + T) % T;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const prevA = ctx.globalAlpha, prevOp = ctx.globalCompositeOperation;
  ctx.globalAlpha = prevA * alpha;
  if (op) ctx.globalCompositeOperation = op;
  for (let x = V.x + ox - T; x < V.x + V.w; x += T) for (let y = V.y + oy - T; y < V.y + V.h; y += T) ctx.drawImage(e.cv, x, y, T, T);
  ctx.globalAlpha = prevA; ctx.globalCompositeOperation = prevOp;
}

// ---------- colmos de primeiro plano (moldura) ----------
function bmbFrontStalkPaint(c) {
  const rr = rng(808);
  bmbStalk(c, rr, 0, 1180, 70, 10, [26, 38, 30], { node: 170, leaves: false });
  for (const [y, dir] of [[-980, 1], [-860, 1], [-720, 1], [-1040, -1]]) bmbSpray(c, rr, 0, y, dir, 2.4, [24, 36, 28], 1);
  // quina de luz verde do lado de dentro
  c.strokeStyle = 'rgba(150,176,120,0.35)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(30, 0); c.lineTo(36, -1180); c.stroke();
}

function bmbDrawFrontStalks(ctx, cam, V) {
  const K = V.h / 1080, par = -cam.x * cam.s * 0.05;
  for (const s of [0, 1]) {
    const x = s ? V.x + V.w * 0.975 + par : V.x + V.w * 0.022 + par;
    ctx.setTransform(K * (s ? -1 : 1), 0, 0, K, x, V.y + V.h + 20 * K);
    ctx.rotate((s ? -1 : 1) * (0.03 + Bmb.fgShake[s] * 0.02));
    Biombo.sprite(ctx, 'bmb:frente', [-260, -1200, 520, 1220], 0, bmbFrontStalkPaint, 0, 0, 1, { fixed: 0.75 });
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// ---------- vivos das camadas de fundo ----------
const BMB_MIST_BOX = [-700, -90, 1400, 180];

function bmbMistBand(ctx, time, y, speed, k, a) {
  const span = 2800, off = ((time * speed) % span + span) % span;
  ctx.save();
  ctx.globalAlpha *= a * (1 - Bmb.still * 0.5);
  for (let i = -2; i <= 1; i++) {
    ctx.save();
    ctx.translate(off + i * span * 0.5, y);
    ctx.scale(k, k * 0.8);
    Biombo.sprite(ctx, 'bmb:nevoa', BMB_MIST_BOX, 0, bmbMistPaint, 0, 0, 1, { fixed: 0.5 });
    ctx.restore();
  }
  ctx.restore();
}

function bmbFlicker(time, ph) { return 0.82 + 0.1 * Math.sin(time * 9 + ph) + 0.08 * Math.sin(time * 23 + ph * 2); }

function bmbLiveLonge2(ctx, f, time) { bmbMistBand(ctx, time, -120, -18, 1.3, 0.85); }

function bmbLiveMeio(ctx, f, time) {
  const [lx, ly] = BMB_HUT.lamp, k = bmbFlicker(time, 1);
  Biombo.glow(ctx, lx, ly, 150, [255, 184, 110], 0.5 * k, 'lighter');
  Biombo.glow(ctx, BMB_HUT.x, -120, 120, [255, 214, 150], 0.25 * k, 'lighter');
  bmbMistBand(ctx, time, -60, -26, 1.1, 0.75);
}

function bmbLivePerto2(ctx, f, time, st, cam, V) {
  bmbVeil(ctx, V, cam, time, BMB_RAIN.far, BMB_RAIN.far.a);
}

function bmbLiveLanterna(ctx, f, time) {
  Bmb.ready();
  for (const S of Bmb.back) bmbDrawStalk(ctx, S, 'B', BMB_BACK_RGB);
  const [fx, fy] = BMB_LANTERN.flame, k = bmbFlicker(time, 0) * (1 + Bmb.glow);
  Biombo.glow(ctx, fx, fy, 240, [255, 176, 96], 0.42 * k, 'lighter');
  Biombo.glow(ctx, fx, fy, 60, [255, 226, 170], 0.7 * k, 'lighter');
  Biombo.glow(ctx, fx, 6, 160, [255, 190, 120], 0.16 * k, 'lighter');
}

// ---------- ganchos do cenário ----------
function bmbFloor(ctx, time, cam, V) {
  Bmb.ready();
  const G = Bmb.G;
  // a névoa rasteira fica atrás dos colmos do plano: o toco e o pé do colmo leem nítidos contra ela
  bmbDrawFog(ctx, false, null);
  bmbDrawShishi(ctx, time);
  for (const S of Bmb.stalks) bmbDrawStalk(ctx, S, 'P', BMB_PLANE_RGB);
  for (const P of Bmb.pieces) bmbDrawPiece(ctx, P, 'P', BMB_PLANE_RGB);
  bmbDrawPuddles(ctx, G);
  bmbDrawSplashes(ctx);
  void V;
}

function bmbFront(ctx, time, cam, V, env) {
  Bmb.ready();
  const F = env && env.M ? env.M.fighters : null;
  bmbDrawFog(ctx, true, F);
  bmbDrawLeaves(ctx, cam);
  ctx.save();
  bmbVeil(ctx, V, cam, time, BMB_RAIN.mid, BMB_RAIN.mid.a);
  bmbVeil(ctx, V, cam, time, BMB_RAIN.near, BMB_RAIN.near.a);
  // supremo: a chuva parada brilha em prata
  if (Bmb.still > 0.02) {
    bmbVeil(ctx, V, cam, time, BMB_RAIN.mid, Bmb.still * 0.8, 'lighter');
    Biombo.wash(ctx, V, 'bmb:prata', [[0, [200, 214, 230], 0.0], [0.5, [200, 214, 230], 0.16], [1, [200, 214, 230], 0.04]], Bmb.still);
  }
  bmbDrawFrontStalks(ctx, cam, V);
  const fl = StageFX.flash || 0;
  if (fl > 0.02) Biombo.wash(ctx, V, 'bmb:clarao', [[0, [226, 234, 255], 0.3], [1, [226, 234, 255], 0.08]], fl * 0.25);
  Biombo.vignette(ctx, V, 0.38, [14, 22, 20]);
  ctx.restore();
}

// depois das camadas: copa escura no alto e o halo das lanternas na chuva
function bmbArt(ctx, cam, V) {
  Biombo.wash(ctx, V, 'bmb:copa', [[0, [14, 24, 20], 0.62], [0.22, [18, 30, 24], 0.22], [0.45, [18, 30, 24], 0], [1, [18, 30, 24], 0]]);
  Biombo.vignette(ctx, V, 0.3, [16, 26, 22]);
}
