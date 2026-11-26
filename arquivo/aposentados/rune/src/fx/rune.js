// Marcas geométricas de energia: sigilos acompanham mãos, golpes e projéteis.
'use strict';

const RUNE_FX_RGB = '67,225,207';
const RUNE_GOLD_RGB = '255,205,105';
const RUNE_KICK_FINISHERS = new Set(['KC', 'KCF', 'KCD', 'KCU', 'KCB']);

// Não usa texto nem fontes externas: as runas continuam legíveis em qualquer aparelho.
function drawRuneMarkFX(ctx, variant, r) {
  ctx.beginPath();
  ctx.moveTo(0, -r); ctx.lineTo(0, r);
  switch (variant % 4) {
    case 0: ctx.moveTo(0, -r * 0.65); ctx.lineTo(r * 0.6, -r * 0.1); ctx.lineTo(0, r * 0.3); break;
    case 1: ctx.moveTo(-r * 0.55, -r * 0.65); ctx.lineTo(0, -r * 0.05); ctx.lineTo(r * 0.55, -r * 0.65); break;
    case 2: ctx.moveTo(-r * 0.55, 0); ctx.lineTo(0, -r * 0.45); ctx.lineTo(r * 0.55, 0); ctx.lineTo(0, r * 0.45); break;
    default: ctx.moveTo(0, -r * 0.6); ctx.lineTo(r * 0.6, -r); ctx.moveTo(0, r * 0.1); ctx.lineTo(-r * 0.6, r * 0.7);
  }
  ctx.stroke();
}

// Desenho sem efeitos colaterais: o mesmo selo é usado em partículas e projéteis.
function drawRuneSigilFX(ctx, x, y, radius, rotation, squash, alpha) {
  if (radius <= 0 || alpha <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);
  ctx.rotate(rotation);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.35);
  glow.addColorStop(0, `rgba(${RUNE_FX_RGB},${0.2 * alpha})`);
  glow.addColorStop(0.65, `rgba(${RUNE_FX_RGB},${0.12 * alpha})`);
  glow.addColorStop(1, `rgba(${RUNE_FX_RGB},0)`);
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, radius * 1.35, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(${RUNE_FX_RGB},${0.8 * alpha})`;
  ctx.lineWidth = Math.max(1, radius * 0.045);
  for (const f of [0.72, 1]) { ctx.beginPath(); ctx.arc(0, 0, radius * f, 0, TAU); ctx.stroke(); }
  // Trilhos interrompidos dão profundidade à inscrição sem preencher a silhueta.
  ctx.lineWidth = Math.max(0.8, radius * 0.018);
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4;
    ctx.beginPath(); ctx.arc(0, 0, radius * 1.13, a + 0.08, a + 1.05); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(${RUNE_GOLD_RGB},${0.95 * alpha})`;
  ctx.lineWidth = Math.max(1, radius * 0.035);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + Math.PI / 4;
    const px = Math.cos(a) * radius * 0.62, py = Math.sin(a) * radius * 0.62;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.stroke();
  ctx.rotate(-rotation * 1.6);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6, px = Math.cos(a) * radius * 0.39, py = Math.sin(a) * radius * 0.39;
    if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.stroke();
  ctx.rotate(rotation * 1.6);
  ctx.beginPath(); ctx.arc(0, 0, radius * 0.17, 0, TAU); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate(i * TAU / 8);
    ctx.translate(0, -radius * 0.85);
    drawRuneMarkFX(ctx, i, radius * 0.075);
    ctx.restore();
  }
  ctx.restore();
}

FXD.runeSigil = {
  life: 0.35,
  draw(ctx, e, age, env) {
    const p = e.follow ? e.follow(env) : e.p;
    if (!p) return;
    const k = clamp(age / e.life, 0, 1);
    const enter = Math.min(1, age / 0.07);
    const fade = Math.min(1, (1 - k) * 3);
    drawRuneSigilFX(ctx, p[0], p[1], (e.r || 45) * (0.5 + 0.5 * enter),
      (e.rot || 0) + age * (e.spin || 0), e.squash || 1, (e.alpha || 1) * fade);
  },
};

// A coluna continua visível quando o projétil é consumido no contato.
FXD.runePillarEcho = {
  life: 16 / 60,
  draw(ctx, e, age, env) {
    if (env.M.projectiles.some(P => P.id === e.pid)) return;
    const frame = Math.max(2, age * 60);
    drawRunePillarFX(ctx, { t: frame, life: 16 }, e.p[0], e.p[1]);
  },
};

// Rastro afilado entre amostras do membro físico; desenhar não cria partículas.
FXD.runeTrail = {
  life: 0.16,
  draw(ctx, e, age) {
    const fade = clamp(1 - age / e.life, 0, 1);
    const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1];
    const length = Math.hypot(dx, dy) || 1, nx = -dy / length, ny = dx / length;
    const width = Math.min(13, 4 + length * 0.12) * fade;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(${RUNE_FX_RGB},${fade * 0.32})`;
    ctx.beginPath(); ctx.moveTo(e.a[0], e.a[1]);
    ctx.lineTo(e.b[0] + nx * width, e.b[1] + ny * width);
    ctx.lineTo(e.b[0], e.b[1]);
    ctx.lineTo(e.b[0] - nx * width, e.b[1] - ny * width);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(${RUNE_GOLD_RGB},${fade * 0.8})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(e.a[0], e.a[1]); ctx.lineTo(e.b[0], e.b[1]); ctx.stroke();
    ctx.restore();
  },
};

function runeMarkCountFX(M, owner, target) {
  return M && typeof runeMarks === 'function' ? clamp(runeMarks(M, owner, target), 0, 3) : 0;
}

function runeTargetCenterFX(M, target) {
  const F = M.fighters[target], view = G.M === M && G.views && G.views[target];
  const hip = view && view.S && view.S.hip;
  return hip ? [hip[0], hip[1] - 50] : [F.x, F.y - 120];
}

// Um indicador por par atacante/alvo: a simulação é a fonte de verdade da duração.
function runeEnsureMarkAuraFX(F) {
  const M = G.M, owner = F.slot, target = 1 - owner;
  if (!M || !M.fighters || M.fighters[owner] !== F || !runeMarkCountFX(M, owner, target)) return;
  const present = Effects.list.some(e => e.type === 'runeMarkAura' && e.match === M && e.owner === owner && e.target === target);
  if (!present) Effects.spawn('runeMarkAura', { match: M, owner, target });
}

FXD.runeMarkAura = {
  layer: 'front', life: Infinity,
  step(e, age, env) {
    if (env.M !== e.match || !runeMarkCountFX(env.M, e.owner, e.target)) e.life = -1;
  },
  draw(ctx, e, age, env) {
    if (env.M !== e.match || G.M !== e.match) return;
    const count = runeMarkCountFX(env.M, e.owner, e.target);
    if (!count) return;
    const target = env.M.fighters[e.target], view = G.views && G.views[e.target];
    const head = view && view.S && view.S.head;
    const x = head ? head[0] : target.x, y = head ? head[1] : target.y - 190;
    const scale = view && view.S && view.S.R ? view.S.R.s : 1;
    ctx.save(); ctx.translate(x, y - 28 * scale); ctx.scale(scale, scale);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const dx = (i - 1) * 17;
      ctx.strokeStyle = `rgba(${RUNE_FX_RGB},${i < count ? 0.95 : 0.25})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(dx, -6); ctx.lineTo(dx + 5, 0); ctx.lineTo(dx, 6); ctx.lineTo(dx - 5, 0); ctx.lineTo(dx, -6); ctx.stroke();
      if (i < count) {
        ctx.fillStyle = `rgba(${RUNE_GOLD_RGB},${0.8 + 0.15 * Math.sin(age * 5 + i)})`;
        ctx.beginPath(); ctx.moveTo(dx, -3.5); ctx.lineTo(dx + 2.7, 0); ctx.lineTo(dx, 3.5); ctx.lineTo(dx - 2.7, 0); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  },
};

FXD.runeInscribeFX = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const p = e.follow(), k = clamp(age / e.life, 0, 1), fade = Math.min(1, (1 - k) * 3);
    drawRuneSigilFX(ctx, p[0], p[1], 48 * (0.55 + 0.45 * Ease.o(k)), -age * 3, 0.9, fade * 0.85);
    drawRuneSigilFX(ctx, p[0], p[1], 28 * (0.55 + 0.45 * Ease.o(k)), age * 5, 0.9, fade * 0.65);
  },
};

FXD.runeDetonateFX = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const k = clamp(age / e.life, 0, 1), fade = (1 - k) * (1 - k);
    const r = 35 + 95 * Ease.o(k);
    drawRuneSigilFX(ctx, e.p[0], e.p[1], r, age * 3, 0.85, fade * 0.9);
    ctx.save(); ctx.translate(e.p[0], e.p[1]); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${RUNE_GOLD_RGB},${fade * 0.8})`; ctx.lineWidth = 2.5 * fade + 0.5;
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + age * 0.7, inner = r * 0.55, outer = r * (1.1 + (i % 3) * 0.15);
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner * 0.8);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer * 0.8); ctx.stroke();
    }
    ctx.restore();
  },
};

// O vórtice e os selos orbitais existem como efeitos separados para acompanhar
// a vítima durante toda a trajetória, inclusive quando a câmera se aproxima.
FXD.runeVortex = {
  layer: 'back', life: 2.1,
  draw(ctx, e, age) {
    const p = e.follow(), k = clamp(age / e.life, 0, 1);
    const fade = Math.min(1, age * 6, (1 - k) * 4);
    ctx.save(); ctx.translate(p[0], p[1]);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const r = 80 + i * 28 + Math.sin(age * 3 + i) * 8;
      ctx.save(); ctx.rotate(age * (i % 2 ? -0.5 : 0.7) + i * 0.55);
      ctx.strokeStyle = `rgba(${i % 2 ? RUNE_GOLD_RGB : RUNE_FX_RGB},${fade * (0.38 - i * 0.04)})`;
      ctx.lineWidth = 3 - i * 0.4;
      ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.42, 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

FXD.runeOrbit = {
  layer: 'front', life: 2.1,
  draw(ctx, e, age) {
    const p = e.follow(), k = clamp(age / e.life, 0, 1);
    const fade = Math.min(1, age * 6, (1 - k) * 4);
    for (let i = 0; i < 6; i++) {
      const a = age * 1.8 + i * TAU / 6;
      const x = p[0] + Math.cos(a) * 150, y = p[1] + Math.sin(a) * 70;
      drawRuneSigilFX(ctx, x, y, 24 + 4 * Math.sin(age * 5 + i), -a, 0.86, fade * 0.75);
    }
  },
};

function runeFlashFX(x, y, radius, life = 0.35, o = {}) {
  return Effects.spawn('runeSigil', { p: [x, y], r: radius, life, spin: 1.5, ...o });
}

function runeHitFX(x, y, dir, big, dmg, scale) {
  const power = scale * (1 + big * 0.25);
  runeFlashFX(x, y, 36 * power, 0.3 + scale * 0.05, { spin: dir * 2.5 });
  Effects.spawn('impact', { p: [x, y], size: 35 * power, spikes: 8, color: RUNE_FX_RGB, spikeColor: RUNE_GOLD_RGB, life: 0.2 });
  Effects.spawn('ring', { p: [x, y], r0: 5, r1: 82 * power, w: 3.5, color: RUNE_GOLD_RGB, life: 0.28 });
  Particles.burst(PT.GLOW, x, y, Math.round(4 * power), { spread: 360, speed: 180 * power, size: 13 * power, life: 0.35, drag: 4, alpha: 0.7, rgb: [67, 225, 207] });
  sparks(x, y, Math.round(6 * power), [255, 220, 140], dir, 560 * power);
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 22)), dir, 400);
}

Object.assign(FXP.hitTypes, {
  runeHit: (x, y, dir, big, dmg) => runeHitFX(x, y, dir, big, dmg, 1),
  runeHitBig: (x, y, dir, big, dmg) => runeHitFX(x, y, dir, big, dmg, 1.35),
  runeHitHuge(x, y, dir, big, dmg) {
    runeHitFX(x, y, dir, big, dmg, 1.8);
    ScreenFX.doFlash(0.18, RUNE_FX_RGB);
  },
});

function runeHandTrailFX(F, view) {
  runeEnsureMarkAuraFX(F);
  if (G.M && G.M.hitstop > 0) return;
  if (F.st !== 'attack' && F.st !== 'cine') return;
  const frame = F.st === 'cine' ? F.af : F.mf;
  if (!Number.isFinite(frame) || frame % 2 !== 0) return;
  const S = view.S, previous = view.Sprev;
  if (!S || !previous || !S.hip || !previous.hip) return;
  if ((S.P && S.P[PX.vis] < 0.5) || (previous.P && previous.P[PX.vis] < 0.5)) return;
  const last = view.runeTrailFrame;
  if (last && last.seq === F.aseq && last.anim === F.anim && last.frame === frame) return;
  const hx = S.hip[0] - previous.hip[0], hy = S.hip[1] - previous.hip[1];
  let limb = null, fastest = 12;
  for (const name of ['hF', 'hB', 'fF', 'fB']) {
    if (!S[name] || !previous[name]) continue;
    const dx = S[name][0] - previous[name][0], dy = S[name][1] - previous[name][1];
    const speed = Math.hypot(dx - hx, dy - hy);
    if (speed > fastest && Math.hypot(dx, dy) <= 120) { limb = name; fastest = speed; }
  }
  if (!limb) return;
  view.runeTrailFrame = { seq: F.aseq, anim: F.anim, frame };
  const scale = S.R ? S.R.s : 1;
  const p = S[limb];
  Effects.spawn('runeTrail', { a: previous[limb].slice(), b: p.slice(), layer: 'mid' + F.slot });
  runeFlashFX(p[0], p[1], 20 * scale, 0.18, { layer: 'mid' + F.slot, alpha: 0.8, spin: F.face * 2 || 2 });
}

Object.assign(FXP.moves, {
  'frame.rune': runeHandTrailFX,
  runeInscribe(F) {
    const M = G.M, target = 1 - F.slot;
    if (!M || !M.fighters || !M.fighters[target]) return;
    runeEnsureMarkAuraFX(F);
    Effects.spawn('runeInscribeFX', { follow: () => runeTargetCenterFX(M, target) });
    const p = runeTargetCenterFX(M, target);
    Particles.burst(PT.GLOW, p[0], p[1], 7, { spread: 360, speed: 130, size: 13, life: 0.35, drag: 4, alpha: 0.65, rgb: [67, 225, 207] });
  },
  runeDetonate(F) {
    const M = G.M, target = 1 - F.slot;
    if (!M || !M.fighters || !M.fighters[target]) return;
    const p = runeTargetCenterFX(M, target);
    Effects.spawn('runeDetonateFX', { p });
    Effects.spawn('impact', { p: p.slice(), size: 85, spikes: 12, color: RUNE_FX_RGB, spikeColor: RUNE_GOLD_RGB, life: 0.24 });
    Particles.burst(PT.SPARK, p[0], p[1], 16, { spread: 360, speed: 600, size: 2.4, life: 0.4, drag: 4, grav: 500, rgb: [255, 205, 105] });
  },
  runeCast(F, view) {
    const scale = view.S.R ? view.S.R.s : 1;
    Effects.spawn('runeSigil', { follow: () => view.S.hF, r: 42 * scale, life: 0.35, spin: -F.face * 2, layer: 'mid' + F.slot });
    Effects.spawn('charge', { follow: () => view.S.hF, life: 0.28, r: 58 * scale, n: 12, color: RUNE_FX_RGB });
  },
  runeRush(F, view) {
    const p = view.S.hip;
    runeFlashFX(p[0] - F.face * 30, p[1], 48, 0.25, { squash: 0.75, spin: F.face * 4 });
    Effects.spawn('speedlines', { dir: -F.face, life: 0.2, alpha: 0.35 });
  },
  runePillar(F) {
    runeFlashFX(F.x + F.face * 90, F.y - 3, 100, 0.45, { squash: 0.2 });
    Particles.burst(PT.SPARK, F.x + F.face * 90, F.y - 5, 12, { dir: -90, spread: 70, speed: 450, size: 2, life: 0.4, drag: 4, grav: 500, rgb: [255, 205, 105] });
    if ((F.mv || F.lastMv) === 'SU') {
      const pillar = G.M.projectiles.find(P => P.type === 'runePillar' && P.owner === F.slot);
      if (pillar) Effects.spawn('runePillarEcho', { pid: pillar.id, p: [pillar.x, pillar.y] });
    }
  },
  runeGuard(F, view) {
    Effects.spawn('runeSigil', { follow: () => view.S.hF, r: 65, life: 0.42, spin: -F.face * 2, layer: 'mid' + F.slot });
    Effects.spawn('ring', { follow: () => view.S.hF, r0: 8, r1: 80, w: 3, color: RUNE_FX_RGB, life: 0.3 });
  },
  runeFinish(F, view) {
    // Os finalizadores de chute acertam com a perna dianteira; os demais usam as mãos.
    // lastMv preserva a origem quando o lutador pousa no mesmo quadro do evento.
    const move = F.mv || F.lastMv;
    const p = RUNE_KICK_FINISHERS.has(move) ? view.S.fF : view.S.hF;
    runeFlashFX(p[0], p[1], 78, 0.4, { spin: F.face * 3 });
    Effects.spawn('impact', { p: p.slice(), size: 55, spikes: 11, color: RUNE_FX_RGB, spikeColor: RUNE_GOLD_RGB, life: 0.24 });
  },
  runeLand(F) {
    runeFlashFX(F.x, 0, 95, 0.4, { squash: 0.18, spin: F.face * 2 });
    Effects.spawn('impact', { p: [F.x, 0], size: 65, spikes: 10, color: RUNE_FX_RGB, spikeColor: RUNE_GOLD_RGB, life: 0.24 });
    Particles.burst(PT.SPARK, F.x, -4, 10, { dir: -90, spread: 130, speed: 440, size: 2, life: 0.35, drag: 4, grav: 600, rgb: [255, 205, 105] });
  },
  'jump.rune'(F, view, e) {
    const p = e.n === 1 ? [F.x, 0] : view.S.hip;
    runeFlashFX(p[0], p[1], e.n === 1 ? 58 : 38, 0.28, { squash: e.n === 1 ? 0.2 : 0.65 });
  },
  'land.rune'(F) { runeFlashFX(F.x, 0, 54, 0.25, { squash: 0.2 }); },
  'dash.rune'(F) { runeFlashFX(F.x - F.face * 15, F.y - 75, 34, 0.22, { spin: -F.face * 3 }); },
  'airdash.rune'(F, view, dx) {
    runeFlashFX(view.S.hip[0] - dx * 30, view.S.hip[1], 38, 0.24, { spin: dx * 3 });
  },
  'wallGrab.rune'(F, view, e) { runeFlashFX(e.side * WALL_FACE, F.y - 85, 30, 0.22, { squash: 0.7 }); },
  'wallJump.rune'(F, view, e) { runeFlashFX(e.side * WALL_FACE, F.y - 85, 48, 0.25, { squash: 0.7 }); },
});

PROJ.runeBolt.draw = (ctx, P, x, y) => {
  const face = P.face || 1, fade = clamp((P.life - P.t) / 8, 0, 1);
  const speed = Math.hypot(P.vx || 0, P.vy || 0);
  const dx = speed ? P.vx / speed : face, dy = speed ? P.vy / speed : 0;
  const tailX = x - dx * 100, tailY = y - dy * 100;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const tail = ctx.createLinearGradient(tailX, tailY, x, y);
  tail.addColorStop(0, `rgba(${RUNE_FX_RGB},0)`); tail.addColorStop(1, `rgba(${RUNE_FX_RGB},${0.65 * fade})`);
  ctx.strokeStyle = tail; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(tailX, tailY); ctx.lineTo(x, y); ctx.stroke();
  ctx.restore();
  drawRuneSigilFX(ctx, x, y, 32, P.t * 0.16 * face, 0.8, fade);
};

PROJ.runeSeal.draw = (ctx, P, x, y) => {
  const grow = clamp(P.t / 6, 0, 1), fade = clamp((P.life - P.t) / 8, 0, 1);
  drawRuneSigilFX(ctx, x, y, 80 * grow, P.t * 0.025 * P.face, 0.2, fade);
  // Mostra a janela ativa da armadilha na mesma altura da área que acerta.
  if (P.t >= 22 && P.t <= 28) {
    const alpha = Math.min(1, (29 - P.t) / 2);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const burst = ctx.createLinearGradient(x - 65, 0, x + 65, 0);
    burst.addColorStop(0, `rgba(${RUNE_FX_RGB},0)`); burst.addColorStop(0.5, `rgba(${RUNE_FX_RGB},${0.5 * alpha})`); burst.addColorStop(1, `rgba(${RUNE_FX_RGB},0)`);
    ctx.fillStyle = burst; ctx.fillRect(x - 65, y - 180, 130, 180);
    ctx.restore();
    drawRuneSigilFX(ctx, x, y - 110, 48, -P.t * 0.08, 1, alpha);
  }
};

function drawRunePillarFX(ctx, P, x, y) {
  // A coluna ocupa toda a altura da hitbox quando a janela ativa começa, no quadro 2.
  const grow = clamp(P.t / 2, 0, 1), fade = clamp((P.life - P.t) / 6, 0, 1);
  const height = 240 * grow;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(x - 45, 0, x + 45, 0);
  beam.addColorStop(0, `rgba(${RUNE_FX_RGB},0)`); beam.addColorStop(0.5, `rgba(${RUNE_FX_RGB},${0.5 * fade})`); beam.addColorStop(1, `rgba(${RUNE_FX_RGB},0)`);
  ctx.fillStyle = beam; ctx.fillRect(x - 45, y - height, 90, height);
  ctx.strokeStyle = `rgba(${RUNE_GOLD_RGB},${0.8 * fade})`; ctx.lineWidth = 2;
  for (const dx of [-24, 24]) { ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(x + dx * 0.55, y - height); ctx.stroke(); }
  ctx.restore();
  drawRuneSigilFX(ctx, x, y, 68 * grow, -P.t * 0.08, 0.2, fade);
  drawRuneSigilFX(ctx, x, y - height * 0.7, 38 * grow, P.t * 0.08, 0.8, fade);
}
PROJ.runePillar.draw = drawRunePillarFX;

PROJ.runeSuper.draw = (ctx, P, x, y) => {
  const grow = clamp(P.t / 5, 0, 1), fade = clamp((P.life - P.t) / 5, 0, 1);
  drawRuneSigilFX(ctx, x, y, 95 * grow, P.t * 0.09, 1, fade);
  drawRuneSigilFX(ctx, x, y, 52 * grow, -P.t * 0.16, 1, fade);
};

Object.assign(Supreme.extra, {
  runeCineMark(e, G, A, D) {
    const follow = () => [D.x, D.y - 100];
    Effects.spawn('runeVortex', { follow });
    Effects.spawn('runeOrbit', { follow });
    Effects.spawn('runeSigil', { follow: () => [D.x, D.y - 100], r: 130, life: 1.3, spin: 1.5, layer: 'front' });
    runeFlashFX(D.x, D.y - 4, 145, 1, { squash: 0.18, layer: 'back' });
    Sound.sfx('runeCast', 0.7);
  },
  runeCineBreak(e, G, A, D) {
    const x = D.x, y = D.y - 100;
    runeHitFX(x, y, A.face, 1, 40, 1.6);
    runeFlashFX(x, y, 150, 0.5, { spin: -3 });
    ScreenFX.doFlash(0.22, '210,255,240');
    Camera.shake(16, 0.4);
    Sound.sfx('runeBurst', 0.9);
  },
});

Object.assign(PROJ_SFX, { runeBolt: 'runeCast', runeSeal: 'runeCast', runePillar: 'runeBurst', runeSuper: 'runeCast' });
Object.assign(MVFX_SFX, { runeCast: ['runeCast', 0.45], runeRush: ['whoosh', 0.65], runePillar: ['runeBurst', 0.7], runeGuard: ['runeCast', 0.4], runeFinish: ['runeBurst', 0.8], runeLand: ['runeBurst', 0.8], runeInscribe: ['runeInscribe', 0.7], runeDetonate: ['runeDetonate', 0.9] });
