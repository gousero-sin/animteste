// As peças dos dez combos fluidos do Senhor do Sono, cada uma só de um combo: mãos que sobem do chão, a duna que ele surfa, o poço que
// fecha, a escada que se forma no ar, as portas, a ampulheta, a revoada de mariposas, a pálpebra do tamanho do palco, a lua em foice e
// o duplo de areia de olhos fechados. Opacas, com contorno de tinta. Só apresentação: o dano e o tempo estão em dream-combos.js.
'use strict';

// a peça vive enquanto o combo durar e some sozinha se ele acabar antes
function snoMoveAlive(env, slot, mv) { const F = env.M.fighters[slot]; return F && F.mv === mv; }
function snoEaseOut(e, age, env, mv, tail = 0.22) {
  if (!e.gone && !snoMoveAlive(env, e.slot, mv)) { e.gone = true; e.endAt = age; e.life = age + tail; }
  return e.gone ? clamp(1 - (age - e.endAt) / tail, 0, 1) : 1;
}

// ---------- LC: mãos de areia ----------
FXD.snoHandPiece = {
  life: 1.4,
  draw(ctx, e, age, env) {
    const fade = snoEaseOut(e, age, env, 'LC'), O = env.M.fighters[1 - e.slot], x = e.side === 0 ? O.x : O.x + e.side * 42;
    const up = Ease.back(clamp(age / 0.14, 0, 1)) * fade, grip = clamp((age - 0.1) / 0.14, 0, 1);
    if (up <= 0.01) return;
    const h = (e.side === 0 ? 170 : 128) * up, rr = rng(e.seed), lean = e.side * -0.36;
    const top = [x + Math.sin(lean) * h, 2 - Math.cos(lean) * h];
    ctx.save();
    snoSandStroke(ctx, catmullPts([[x + e.side * 16, 4], [lerp(x, top[0], 0.5) + e.side * 12, -h * 0.5], top], 3), 24, 13, rr, { dots: 16 });
    snoSandHand(ctx, top[0], top[1], -Math.PI / 2 + lean, e.side === 0 ? 30 : 22, 1 - grip * 0.8, e.seed + 2);
    ctx.restore();
  },
};

// ---------- LCF: onda de dunas ----------
FXD.snoDunePiece = {
  layer: 'mid0', life: 1.2,
  draw(ctx, e, age, env) {
    const fade = snoEaseOut(e, age, env, 'LCF', 0.3), F = env.M.fighters[e.slot], f = F.face, t = env.time, grow = clamp(age / 0.24, 0, 1), rr = rng(e.seed);
    const H = (34 + age * 56) * grow * fade, x = F.x, L = 300, pts = [];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18, px = x + f * (u - 0.32) * L, wave = Math.pow(Math.sin(clamp(u * 1.14, 0, 1) * Math.PI), 1.3);
      pts.push([px, 3 - H * wave - Math.sin(t * 8 + i * 0.7) * 2.5 * wave]);
    }
    const body = pts.concat([[x + f * 0.68 * L, 4], [x - f * 0.32 * L, 4]]);
    ctx.fillStyle = SNO_C.ink; poly(ctx, body.map((p, i) => [p[0], p[1] - (i < 19 ? 4 : 0)])); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SNO_C.sand; poly(ctx, body); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SNO_C.lo; poly(ctx, pts.slice(9).map(p => [p[0], p[1] + H * 0.3]).concat([[x + f * 0.68 * L, 4], [x + f * 0.2 * L, 4]])); ctx.closePath(); ctx.fill();
    // a crista espirra para a frente
    for (let i = 0; i < 16; i++) {
      const u = rr(), v = (t * 1.8 + rr()) % 1, gx = x + f * (0.36 + u * 0.3) * L + f * v * 40, gy = 3 - H * 0.8 * (1 - v * 0.4) - v * 28;
      ctx.fillStyle = SNO_C.ink; ctx.fillRect(gx - 2.3, gy - 1.5, 4.6, 4.6);
      ctx.fillStyle = SNO_C.hi; ctx.fillRect(gx - 1.5, gy - 2.2, 3, 3);
    }
  },
};

// ---------- LCD: o poço ----------
FXD.snoPit = {
  layer: 'back', life: 1.6,
  draw(ctx, e, age, env) {
    const fade = e.closeAt ? clamp(1 - (age - e.closeAt) / 0.5, 0, 1) : 1, O = env.M.fighters[e.target];
    if (!e.closeAt) e.x = O.x;
    const r = 118 * Ease.o(clamp(age / 0.2, 0, 1)) * (0.4 + fade * 0.6);
    ctx.globalAlpha = fade;
    ctx.translate(e.x, 2); ctx.scale(1, 0.24);
    ctx.fillStyle = SNO_C.ink; circle(ctx, 0, 0, r + 9); ctx.fill();
    const g = ctx.createRadialGradient(0, 0, r * 0.05, 0, 0, r);
    g.addColorStop(0, '#2e2212'); g.addColorStop(0.5, '#8a6c3e'); g.addColorStop(1, SNO_C.sand);
    ctx.fillStyle = g; circle(ctx, 0, 0, r); ctx.fill();
    ctx.strokeStyle = 'rgba(40,28,12,0.7)'; ctx.lineWidth = 6;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(0, 0, r * (0.25 + k * 0.2), env.time * (1.4 - k * 0.2), env.time * (1.4 - k * 0.2) + 4.4); ctx.stroke(); }
  },
};
// a areia sobe em volta das pernas de quem está afundando: por cima dele
FXD.snoPitRim = {
  life: 1.6,
  draw(ctx, e, age, env) {
    const fade = snoEaseOut(e, age, env, 'LCD', 0.2), O = env.M.fighters[e.target], k = clamp(age / 0.4, 0, 1) * fade, h = 26 + k * 44, rr = rng(e.seed), pts = [];
    if (fade <= 0) return;
    for (let i = 0; i < 12; i++) { const u = i / 11; pts.push([O.x + (u - 0.5) * 120, -Math.sin(u * Math.PI) * h + 2 - rr() * 6, 13 + Math.sin(u * Math.PI) * 11]); }
    snoPuffs(ctx, pts, fade);
  },
};
// a areia fecha de uma vez: duas lâminas de duna que se encontram
FXD.snoPitShut = {
  life: 0.42,
  draw(ctx, e, age) {
    const k = age / e.life, c = Ease.o(clamp(k * 3, 0, 1)), a = 1 - Math.pow(k, 3), H = 170 * (1 - k * 0.5);
    ctx.globalAlpha = a;
    for (const s of [-1, 1]) {
      const x0 = e.x + s * (190 - c * 170), pts = [[x0 + s * 90, 4], [x0 + s * 40, -H * 0.5], [x0 - s * 12, -H], [x0 - s * 6, -H * 0.3], [x0 - s * 22, 4]];
      ctx.fillStyle = SNO_C.ink; poly(ctx, pts.map(p => [p[0] + s * 4, p[1] - 3])); ctx.closePath(); ctx.fill();
      ctx.fillStyle = SNO_C.sand; poly(ctx, pts); ctx.closePath(); ctx.fill();
      ctx.fillStyle = SNO_C.lo; poly(ctx, [[x0 + s * 90, 4], [x0 + s * 40, -H * 0.5], [x0 + s * 16, 4]]); ctx.closePath(); ctx.fill();
    }
  },
};

// ---------- LCU: escada de areia ----------
FXD.snoStair = {
  life: 1.1,
  draw(ctx, e, age, env) {
    const k = age / e.life, up = Ease.back(clamp(age / 0.1, 0, 1)), fade = k > 0.65 ? (1 - k) / 0.35 : 1, rr = rng(e.seed), w = 74 * up;
    if (w < 1) return;
    const x = e.x, y = e.y;
    ctx.globalAlpha = fade;
    const box = [[x - w, y - 7], [x + w, y - 7], [x + w * 0.86, y + 15], [x - w * 0.86, y + 15]];
    ctx.fillStyle = SNO_C.ink; poly(ctx, [[x - w - 3, y - 10], [x + w + 3, y - 10], [x + w * 0.86 + 3, y + 18], [x - w * 0.86 - 3, y + 18]]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SNO_C.sand; poly(ctx, box); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SNO_C.hi; ctx.fillRect(x - w, y - 7, w * 2, 4);
    ctx.fillStyle = SNO_C.lo; ctx.fillRect(x - w * 0.86, y + 8, w * 1.72, 7);
    // o degrau esfarela embaixo
    for (let i = 0; i < 10; i++) {
      const gx = x + (rr() - 0.5) * w * 1.8, gy = y + 16 + ((age * 240 + rr() * 60) % 120);
      ctx.fillStyle = SNO_C.ink; ctx.fillRect(gx - 2, gy - 1.4, 4, 4);
      ctx.fillStyle = SNO_C.sand; ctx.fillRect(gx - 1.3, gy - 2, 2.6, 2.6);
    }
  },
};

// ---------- LCB: as portas ----------
// uma porta de pé: batente de osso, folha que abre em perspectiva, luz clara lá dentro. open de 0 a 1
function snoDrawDoor(ctx, x, y, h, open, f, a = 1) {
  const w = h * 0.46;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.lineJoin = 'round';
  ctx.fillStyle = SNO_C.deep; ctx.fillRect(x - w / 2 - 12, y - h - 12, w + 24, h + 14);
  ctx.fillStyle = SNO_C.bone; ctx.fillRect(x - w / 2 - 8, y - h - 8, w + 16, h + 10);
  ctx.fillStyle = '#99917c'; ctx.fillRect(x + (w / 2 + 2) * f - (f > 0 ? 0 : 6), y - h - 8, 6, h + 10);
  // dentro: o céu do sonho, de cima para baixo
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, '#191a50'); g.addColorStop(0.55, '#7a63b0'); g.addColorStop(1, '#fbe9c0');
  ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h, w, h);
  ctx.fillStyle = SNO_C.star;
  for (let i = 0; i < 8; i++) { const sx = x + (Math.sin(i * 12.9) * 0.46) * w, sy = y - h + ((i * 37) % 60) / 100 * h; ctx.fillRect(sx, sy, 2.4, 2.4); }
  // a folha: gira na dobradiça, escura
  const open1 = clamp(open, 0, 1), fw = w * Math.cos(open1 * 1.35), hx = x - f * w / 2;
  if (fw > 0.5) {
    const skew = open1 * h * 0.12;
    ctx.fillStyle = '#231f4e'; ctx.strokeStyle = SNO_C.deep; ctx.lineWidth = 3;
    poly(ctx, [[hx, y - h], [hx + f * fw, y - h - skew], [hx + f * fw, y + skew * 0.3], [hx, y]]); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#4b4390'; ctx.lineWidth = 2;
    poly(ctx, [[hx + f * fw * 0.2, y - h * 0.86], [hx + f * fw * 0.8, y - h * 0.88 - skew * 0.6], [hx + f * fw * 0.8, y - h * 0.54 - skew * 0.3], [hx + f * fw * 0.2, y - h * 0.54]]); ctx.closePath(); ctx.stroke();
    poly(ctx, [[hx + f * fw * 0.2, y - h * 0.42], [hx + f * fw * 0.8, y - h * 0.42 - skew * 0.3], [hx + f * fw * 0.8, y - h * 0.08], [hx + f * fw * 0.2, y - h * 0.08]]); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = SNO_C.sand; circle(ctx, hx + f * fw * 0.86, y - h * 0.48, 3.6); ctx.fill();
  }
  ctx.restore();
}
FXD.snoDoorPiece = {
  layer: 'back', life: 0.8,
  draw(ctx, e, age) {
    const k = age / e.life, op = Ease.o(clamp(age / 0.16, 0, 1)), shut = e.slam ? Ease.i2(clamp((age - 0.05) / 0.08, 0, 1)) : 0;
    const grow = Ease.back(clamp(age / 0.1, 0, 1)), fade = k > 0.72 ? (1 - k) / 0.28 : 1;
    snoDrawDoor(ctx, e.x, 2, 250 * grow, e.slam ? 1 - shut : op, e.f, fade);
  },
};

// ---------- KC: a ampulheta ----------
function snoDrawHourglass(ctx, x, y, r, angle, flow, t, look) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  const W = r * 0.62, H = r;
  const glass = () => { ctx.beginPath(); ctx.moveTo(-W, -H); ctx.lineTo(W, -H); ctx.bezierCurveTo(W, -H * 0.45, W * 0.1, -H * 0.2, W * 0.1, 0); ctx.bezierCurveTo(W * 0.1, H * 0.2, W, H * 0.45, W, H); ctx.lineTo(-W, H); ctx.bezierCurveTo(-W, H * 0.45, -W * 0.1, H * 0.2, -W * 0.1, 0); ctx.bezierCurveTo(-W * 0.1, -H * 0.2, -W, -H * 0.45, -W, -H); ctx.closePath(); };
  // o vidro e o que vaza pelo vidro
  glass(); ctx.fillStyle = 'rgba(214,226,246,0.58)'; ctx.fill();
  ctx.save(); glass(); ctx.clip();
  // areia em cima (acabando) e em baixo (subindo)
  const top = (1 - flow) * H * 0.82, bot = flow * H * 0.82;
  ctx.fillStyle = look.sand;
  ctx.fillRect(-W, -top - H * 0.02, W * 2, top);
  ctx.beginPath(); ctx.moveTo(-W, H); ctx.lineTo(W, H); ctx.lineTo(W, H - bot * 0.5); ctx.quadraticCurveTo(0, H - bot * 1.5, -W, H - bot * 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.sandLo; ctx.fillRect(-W * 0.14, -H * 0.04, W * 0.28, H * 0.92);
  ctx.fillStyle = look.sandHi;
  for (let i = 0; i < 8; i++) ctx.fillRect(-1.6, ((i * 22 + t * 300) % (H * 0.9)), 3.2, 4);
  ctx.restore();
  glass(); ctx.strokeStyle = look.ink; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.4;
  poly(ctx, [[-W * 0.72, -H * 0.9], [-W * 0.64, -H * 0.46]]); ctx.stroke();
  // os suportes de osso, em cima e embaixo
  for (const s of [-1, 1]) {
    ctx.fillStyle = look.ink; ctx.fillRect(-W * 1.28, s * H - 9 - (s < 0 ? 4 : -4), W * 2.56, 18);
    ctx.fillStyle = look.bone; ctx.fillRect(-W * 1.22, s * H - 6 - (s < 0 ? 4 : -4), W * 2.44, 12);
    ctx.fillStyle = look.boneLo; ctx.fillRect(-W * 1.22, s * H + 2 - (s < 0 ? 4 : -4), W * 2.44, 4);
  }
  ctx.fillStyle = look.ink; ctx.fillRect(-W * 1.1 - 4, -H, 8, H * 2); ctx.fillRect(W * 1.1 - 4, -H, 8, H * 2);
  ctx.fillStyle = look.bone; ctx.fillRect(-W * 1.1 - 2.2, -H, 4.4, H * 2); ctx.fillRect(W * 1.1 - 2.2, -H, 4.4, H * 2);
  ctx.restore();
}
FXD.snoHourPiece = {
  layer: 'back', life: 1.5,
  draw(ctx, e, age, env) {
    const fade = e.flipAt ? clamp(1 - (age - e.flipAt - 0.25) / 0.25, 0, 1) : snoEaseOut(e, age, env, 'KC', 0.2), O = env.M.fighters[1 - e.slot], F = env.M.fighters[e.slot];
    const look = snoLook(), grow = Ease.back(clamp(age / 0.16, 0, 1));
    e.x = e.flipAt ? e.x : lerp(F.x, O.x, 0.72);
    let ang = (e.tilt || 0) * 0.17 * F.face;
    if (e.flipAt) ang += Ease.o(clamp((age - e.flipAt) / 0.25, 0, 1)) * Math.PI * F.face;
    ctx.globalAlpha = fade;
    snoDrawHourglass(ctx, e.x + F.face * 40, -170, 132 * grow, ang, clamp(age / 0.8, 0, 1), env.time, look);
  },
};

// ---------- KCF: revoada ----------
FXD.snoSwarmPiece = {
  life: 1.4,
  step(e, age, env) {
    const F = env.M.fighters[e.slot], O = env.M.fighters[1 - e.slot], f = F.face, on = F.mv === 'KCF';
    if (!on && !e.gone) { e.gone = true; e.life = age + 0.4; e.endAt = age; }
    if (!e.q) { e.q = []; const rr = rng(e.seed); for (let i = 0; i < 26; i++) e.q.push({ x: F.x, y: F.y - 100 - rr() * 60, vx: 0, vy: 0, p: rr() * TAU, r: 5 + rr() * 6, k: 0.4 + rr() }); }
    const charge = e.charge || 0, tx = charge ? O.x : F.x + f * 56, ty = charge ? O.y - 110 : F.y - 110;
    for (const m of e.q) {
      const a = age * (3 + m.k * 2) + m.p, R = (charge ? 40 : 90) * (0.6 + m.k * 0.5);
      const gx = tx + Math.cos(a) * R, gy = ty + Math.sin(a * 1.3) * R * 0.7;
      m.vx += (gx - m.x) * (charge ? 3.4 : 1.7) * DT * 60 * DT * 6; m.vy += (gy - m.y) * (charge ? 3.4 : 1.7) * DT * 60 * DT * 6;
      m.vx *= 0.9; m.vy *= 0.9;
      m.x += m.vx * DT * 60 * 0.5; m.y += m.vy * DT * 60 * 0.5;
    }
  },
  draw(ctx, e, age, env) {
    if (!e.q) return;
    const look = snoLook(), fade = e.gone ? clamp(1 - (age - e.endAt) / 0.4, 0, 1) : 1;
    for (const m of e.q) snoDrawMoth(ctx, m.x, m.y, Math.atan2(m.vy, m.vx), Math.abs(Math.sin(env.time * 16 + m.p)), m.r, look, fade);
  },
};

// ---------- KCD: a pálpebra ----------
FXD.snoLid = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const k = e.hitAt ? clamp((age - e.hitAt) / 0.5, 0, 1) : 0, O = env.M.fighters[e.target];
    if (!e.hitAt) e.x = O.x;
    const down = e.hitAt ? 1 : Ease.i2(clamp(age / e.fall, 0, 1));
    const W = 320, x = e.x, yEdge = lerp(-640, -8, down), fade = 1 - k, sag = 66;
    ctx.globalAlpha = fade;
    // a massa de areia da pálpebra, vinda do céu, com a borda em arco e cílios de areia
    const pts = [[x - W, yEdge - 900], [x + W, yEdge - 900], [x + W, yEdge - sag * 0.2]];
    for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([x + W - u * W * 2, yEdge - sag * (1 - Math.sin(u * Math.PI))]); }
    ctx.fillStyle = SNO_C.deep; poly(ctx, pts.map(p => [p[0], p[1] + 6])); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, yEdge - 300, 0, yEdge);
    g.addColorStop(0, SNO_C.lo); g.addColorStop(0.7, SNO_C.sand); g.addColorStop(1, SNO_C.hi);
    ctx.fillStyle = g; poly(ctx, pts); ctx.closePath(); ctx.fill();
    // dobras da pele
    ctx.strokeStyle = 'rgba(90,68,36,0.7)'; ctx.lineWidth = 4;
    for (const dy of [40, 96]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12, px = x - W + u * W * 2, py = yEdge - dy - sag * (1 - Math.sin(u * Math.PI)); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); }
    // cílios
    ctx.lineCap = 'round';
    for (let i = 1; i < 14; i++) {
      const u = i / 14, px = x - W + u * W * 2, py = yEdge - sag * (1 - Math.sin(u * Math.PI)), bend = (u - 0.5) * 34;
      ctx.strokeStyle = SNO_C.deep; ctx.lineWidth = 7; poly(ctx, [[px, py], [px + bend, py + 34]]); ctx.stroke();
      ctx.strokeStyle = SNO_C.sand; ctx.lineWidth = 3; poly(ctx, [[px, py], [px + bend, py + 34]]); ctx.stroke();
    }
  },
};

// ---------- KCU: a lua crescente ----------
function snoDrawCrescent(ctx, x, y, r, rot, look) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  const shape = () => { ctx.beginPath(); ctx.arc(0, 0, r, 0.35 * Math.PI, 1.65 * Math.PI, false); ctx.quadraticCurveTo(-r * 1.5, 0, Math.cos(0.35 * Math.PI) * r, Math.sin(0.35 * Math.PI) * r); ctx.closePath(); };
  shape(); ctx.strokeStyle = look.sandInk; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
  const g = ctx.createLinearGradient(-r, 0, r, 0);
  g.addColorStop(0, look.sandHi); g.addColorStop(0.6, look.sand); g.addColorStop(1, look.sandLo);
  ctx.fillStyle = g; shape(); ctx.fill();
  ctx.fillStyle = look.sandLo;
  for (let i = 0; i < 6; i++) { const a = 0.62 * Math.PI + i * 0.3, q = r * 0.84; circle(ctx, Math.cos(a) * q, Math.sin(a) * q, 2.4 + (i % 3) * 1.6); ctx.fill(); }
  ctx.restore();
}
FXD.snoMoonPiece = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], look = snoLook(), grow = Ease.back(clamp(age / 0.14, 0, 1));
    const fade = e.offAt ? clamp(1 - (age - e.offAt) / 0.2, 0, 1) : snoEaseOut(e, age, env, 'KCU', 0.2);
    if (!e.offAt) { e.x = F.x + F.face * 34; e.y = F.y - 16; }
    ctx.globalAlpha = fade;
    // ele pisa na curva dela: a foice fica de pé sob os dois
    snoDrawCrescent(ctx, e.x, e.y - 40, 104 * grow, F.face > 0 ? -Math.PI / 2 : -Math.PI / 2, look);
  },
};

// ---------- KCB: o duplo de areia ----------
function snoDrawDouble(ctx, x, f, a, t, look) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.translate(x, 0); ctx.scale(f, 1);
  const rr = rng(6);
  // a mesma silhueta alta, de areia, com o rosto de olhos fechados
  const body = [[-34, 2], [-26, -70], [-16, -150], [-20, -196], [18, -200], [20, -150], [36, -70], [46, 2]];
  ctx.fillStyle = look.sandInk; poly(ctx, body.map(p => [p[0] * 1.12, p[1] - 3])); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.sand; poly(ctx, body); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.sandLo; poly(ctx, [[-34, 2], [-26, -70], [-16, -150], [-6, -150], [-8, -60], [-8, 2]]); ctx.closePath(); ctx.fill();
  // braços estendidos para a frente: sonâmbulo
  ctx.strokeStyle = look.sandInk; ctx.lineWidth = 15; ctx.lineCap = 'round'; poly(ctx, [[8, -172], [70, -158]]); ctx.stroke();
  ctx.strokeStyle = look.sand; ctx.lineWidth = 10; poly(ctx, [[8, -172], [70, -158]]); ctx.stroke();
  // cabeça
  ctx.fillStyle = look.sandInk; ctx.beginPath(); ctx.ellipse(4, -222, 21, 28, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = look.sandHi; ctx.beginPath(); ctx.ellipse(4, -222, 17, 24, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = look.sandInk; ctx.lineWidth = 2.6;
  for (const ex of [-3, 11]) { ctx.beginPath(); ctx.arc(ex, -226, 4, 0.1, Math.PI - 0.1); ctx.stroke(); }
  // as espinhas do elmo, também de areia, e o resto da capa escorrendo atrás
  ctx.lineCap = 'round';
  for (const [dx, dy] of [[-40, -14], [-46, 6], [-34, -34], [-16, -44]]) {
    ctx.strokeStyle = look.sandInk; ctx.lineWidth = 6; poly(ctx, [[-6, -232], [dx, -232 + dy]]); ctx.stroke();
    ctx.strokeStyle = look.sand; ctx.lineWidth = 3; poly(ctx, [[-6, -232], [dx, -232 + dy]]); ctx.stroke();
  }
  const trail = [[-22, -180], [-44, -110], [-78, -40], [-112, 2], [-26, 2]];
  ctx.fillStyle = look.sandInk; poly(ctx, trail.map(p => [p[0] - 3, p[1] - 3])); ctx.closePath(); ctx.fill();
  ctx.fillStyle = look.sandLo; poly(ctx, trail); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const px = (rr() - 0.5) * 80, py = -rr() * 230, q = 1.4 + rr() * 2;
    ctx.fillStyle = rr() < 0.5 ? look.sandLo : look.sandHi; ctx.fillRect(px, py, q, q);
  }
  void t;
  ctx.restore();
}
FXD.snoDoublePiece = {
  layer: 'back', life: 0.9,
  draw(ctx, e, age, env) {
    const fade = snoEaseOut(e, age, env, 'KCB', 0.26), O = env.M.fighters[e.target], up = Ease.o(clamp(age / 0.14, 0, 1));
    const f = sgn(O.x - e.xfrom) || 1;
    snoDrawDouble(ctx, O.x + f * 66, -f, fade * up, env.time, snoLook());
  },
};
// o rastro de areia de quem atravessa de olhos fechados
FXD.snoWalkTrail = {
  life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), out = [];
    for (let i = 0; i < 24; i++) { const u = rr(); out.push([e.x + (rr() - 0.5) * 46, lerp(-14 - u * 180, -6, k * k), (2.6 + rr() * 4.4) * (1 - k * 0.4)]); }
    snoPuffs(ctx, out, 1 - k);
  },
};

Object.assign(MVFX_SFX, {
  snoHandRiseA: ['snoHiss', 0.7], snoHandRiseB: ['snoHiss', 0.7], snoHandsHold: ['snoGrip', 1], snoHandsCrush: ['snoSlam', 0.6], snoDuneOn: ['snoZone', 0.8], snoDuneBreak: ['snoSweep', 0.9],
  snoPitOpen: ['snoZone', 1], snoPitClose: ['snoSlam', 0.7], snoStairStep: ['snoStep', 1], snoStairTop: ['snoHiss', 0.8], snoDoorIn: ['snoDoorOpen', 1], snoDoorOut: ['snoDoorOpen', 1], snoDoorSlamFx: ['snoHiss', 0.5],
  snoHourOn: ['snoChime', 0.7], snoHourTilt: ['snoGlassTick', 0.8], snoHourFlip: ['snoHiss', 0.9], snoSwarmOn: ['snoMoth', 1], snoSwarmHit: ['snoMoth', 0.6], snoSwarmCharge: ['snoMoth', 1], snoLidOn: ['snoYawn', 0.9], snoLidCrush: ['stomp', 1],
  snoCloudStep: ['snoStep', 0.8], snoMoonOn: ['snoChime', 0.9], snoMoonOff: ['snoHiss', 0.5], snoWalkerOn: ['snoSnore', 0.8], snoDoubleHold: ['snoGrip', 0.8],
});
const snoOpp = F => 1 - F.slot;
Object.assign(FXP.moves, {
  // LC
  snoHandRiseA(F) { const O = G.M.fighters[snoOpp(F)]; Effects.spawn('snoHandPiece', { slot: F.slot, side: -1, life: 1.4, layer: 'mid' + O.slot }); snoDust(O.x - 42, -4, 6, { flat: 0.4 }); },
  snoHandRiseB(F) { const O = G.M.fighters[snoOpp(F)]; Effects.spawn('snoHandPiece', { slot: F.slot, side: 1, life: 1.4, layer: 'mid' + O.slot }); snoDust(O.x + 42, -4, 6, { flat: 0.4 }); },
  snoHandsHold(F) { const O = G.M.fighters[snoOpp(F)]; Effects.spawn('snoHandPiece', { slot: F.slot, side: 0, life: 1.4, layer: 'mid' + O.slot }); Decals.scorch(O.x, 44, '150,120,70', 0.5); },
  snoHandsCrush(F, view) { const p = view.S.sigil || view.S.hF; snoSpray(p[0], p[1], 20, { spread: 340, speed: 640 }); Kairos.gust(F.x, 600, 240); },
  // LCF
  snoDuneOn(F) { Effects.spawn('snoDunePiece', { slot: F.slot, life: 1.2, layer: 'mid' + F.slot }); },
  snoDuneBreak(F) {
    const x = F.x + F.face * 90;
    snoSpray(x, -80, 34, { dir: F.face > 0 ? -18 : 198, spread: 60, speed: 860, size: 3.6 });
    snoDust(x, -40, 12, { dir: F.face > 0 ? 0 : 180, spread: 60, speed: 480, size: 24 });
    Kairos.wave(x, -60, { amp: 22, r: 360, life: 0.36 });
    Kairos.shot('push', { dir: F.face });
  },
  // LCD
  snoPitOpen(F) { const O = G.M.fighters[snoOpp(F)]; const pit = Effects.spawn('snoPit', { target: O.slot, slot: F.slot, x: O.x, life: 1.6 }); F.snoPit = pit; Effects.spawn('snoPitRim', { slot: F.slot, target: O.slot, life: 1.6, layer: 'mid' + O.slot }); },
  snoPitClose(F) {
    const O = G.M.fighters[snoOpp(F)], q = Effects.list.find(k => k.type === 'snoPit' && k.slot === F.slot);
    if (q) { q.closeAt = Effects.time - q.t0; q.life = q.closeAt + 0.5; }
    Effects.spawn('snoPitShut', { x: O.x, life: 0.42 });
    snoSpray(O.x, -70, 26, { spread: 320, speed: 700 });
    Kairos.wave(O.x, -40, { amp: 20, r: 320, life: 0.34 });
    Camera.shake(12, 0.3);
  },
  // LCU
  snoStairStep(F) { Effects.spawn('snoStair', { x: F.x + F.face * 14, y: F.y + 2, life: 1.1 }); snoSpray(F.x, F.y, 6, { dir: 90, spread: 120, speed: 160 }); },
  snoStairTop(F, view) { Effects.spawn('snoStair', { x: F.x + F.face * 8, y: F.y + 2, life: 1 }); const p = view.S.sigil || view.S.hF; snoSpray(p[0], p[1], 20, { dir: -90, spread: 80, speed: 760 }); },
  // LCB
  snoDoorIn(F) { Effects.spawn('snoDoorPiece', { x: F.x + F.face * 46, f: F.face, life: 0.5 }); },
  snoDoorOut(F) { Effects.spawn('snoDoorPiece', { x: F.x - F.face * 10, f: -F.face, life: 0.72 }); snoDust(F.x, -4, 6, { flat: 0.4 }); },
  snoDoorSlamFx(F) { Effects.spawn('snoDoorPiece', { x: F.x + F.face * 40, f: F.face, life: 0.34, slam: true }); Kairos.wave(F.x + F.face * 40, -120, { amp: 18, r: 300, life: 0.3 }); },
  // KC
  snoHourOn(F) { Effects.spawn('snoHourPiece', { slot: F.slot, life: 1.5, tilt: 0 }); },
  snoHourTilt(F) { const q = Effects.list.find(k => k.type === 'snoHourPiece' && k.slot === F.slot); if (q) q.tilt = (q.tilt || 0) + 1; },
  snoHourFlip(F) {
    const q = Effects.list.find(k => k.type === 'snoHourPiece' && k.slot === F.slot);
    if (q) { q.flipAt = Effects.time - q.t0; q.life = q.flipAt + 0.5; }
    Kairos.wave(F.x + F.face * 90, -170, { amp: 24, r: 400, life: 0.4 });
    Kairos.ramp(0.5, 0.16);
    snoSpray(F.x + F.face * 100, -170, 28, { spread: 340, speed: 640 });
  },
  // KCF
  snoSwarmOn(F) { Effects.spawn('snoSwarmPiece', { slot: F.slot, life: 1.4 }); },
  snoSwarmHit(F, view) { const q = Effects.list.find(k => k.type === 'snoSwarmPiece' && k.slot === F.slot); if (q && q.q) for (const m of q.q) { m.vx += F.face * 28; } const p = view.S.sigil || view.S.hF; snoSpray(p[0], p[1], 8, { dir: F.face > 0 ? 0 : 180, spread: 90, speed: 340 }); },
  snoSwarmCharge(F, view) { const q = Effects.list.find(k => k.type === 'snoSwarmPiece' && k.slot === F.slot); if (q) q.charge = 1; for (const cl of view.cloths) clothGust(cl, -F.face * 1000, -380); Kairos.gust(F.x, 700, 260); },
  // KCD
  snoLidOn(F) { const O = G.M.fighters[snoOpp(F)]; Effects.spawn('snoLid', { target: O.slot, slot: F.slot, x: O.x, fall: 0.17, life: 1.2 }); Kairos.shot({ dur: 0.4, zoom: [[0, 0], [0.18, -0.05], [0.4, 0]], panY: [[0, 0], [0.18, -60], [0.4, 0]] }); },
  snoLidCrush(F) {
    const O = G.M.fighters[snoOpp(F)], q = Effects.list.find(k => k.type === 'snoLid' && k.slot === F.slot);
    if (q) { q.hitAt = Effects.time - q.t0; q.life = q.hitAt + 0.5; }
    snoDust(O.x, -6, 22, { spread: 170, speed: 540, size: 28, flat: 0.5 });
    snoSpray(O.x, -10, 30, { spread: 160, speed: 780 });
    Decals.crack(O.x, 80, 8, 3);
    Kairos.wave(O.x, -20, { amp: 28, r: 520, life: 0.44 });
    Camera.shake(18, 0.42);
  },
  // KU2 / KCU
  snoCloudStep(F) { Effects.spawn('snoStair', { x: F.x, y: F.y + 2, life: 0.5 }); },
  snoMoonOn(F) { Effects.spawn('snoMoonPiece', { slot: F.slot, x: F.x, y: F.y, life: 1.2 }); },
  snoMoonOff(F) { const q = Effects.list.find(k => k.type === 'snoMoonPiece' && k.slot === F.slot); if (q) { q.offAt = Effects.time - q.t0; q.life = q.offAt + 0.2; snoSpray(q.x, q.y - 40, 24, { spread: 340, speed: 520 }); } },
  // KCB
  snoWalkerOn(F) { for (let i = 0; i < 3; i++) Effects.spawn('snoWalkTrail', { x: F.x + F.face * i * 34, life: 0.5 + i * 0.08 }); },
  snoDoubleHold(F) { const O = G.M.fighters[snoOpp(F)]; Effects.spawn('snoDoublePiece', { slot: F.slot, target: O.slot, xfrom: F.x, life: 0.9 }); snoDust(O.x, -4, 6, { flat: 0.4, size: 15 }); },
});
