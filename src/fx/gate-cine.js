// Arcanos — supremo do Mestre dos Portais: A CASA DE MIL PORTAS (só apresentação; o roteiro de posições e danos está
// em moves/gate-special.js, CINE.prtHall).
//   0   ele gira a chave no ar e a tela se fecha numa FECHADURA de luz em volta dele
//   30  a fechadura abre num CORREDOR SEM FIM de portas em perspectiva; o rival despenca pelo primeiro alçapão (só no
//       desenho: a vítima fica presa acima do chão pelo cineStep; a queda é o corredor que corre na direção dele)
//   60–210 cinco travessias: a cada saída o céu troca entre Dia e Noite, as linhas de velocidade crescem, e o Porteiro já
//       está na porta seguinte e rebate
//   220 as portas batem em cascata, da mais longe para a mais perto
//   244 o rival sai da última escotilha e cai dentro da fechadura da chave erguida; 260 a chave gira: CLAC
//   fim: uma porta fechada com luz por baixo, no fundo da cena (os dois ficam na frente dela)
'use strict';

const prtXOn = M => M && M.cine && M.cine.id === 'prtHall';
const prtXF = env => env.M.cine.f + (env.alpha || 0);
const PRT_X_DEPTH = 9;

// a fechadura: o caminho (círculo em cima, trapézio embaixo) com o centro do círculo em (x, y) e raio r
function prtKeyholePath(ctx, x, y, r) {
  ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
  ctx.moveTo(x - r * 0.42, y + r * 0.6); ctx.lineTo(x + r * 0.42, y + r * 0.6); ctx.lineTo(x + r * 0.78, y + r * 2.5); ctx.lineTo(x - r * 0.78, y + r * 2.5); ctx.closePath();
}
// escurece tudo fora da fechadura (máscara)
function prtKeyholeMask(ctx, x, y, r, a, ink = '7,6,12') {
  if (a < 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.rect(x - 6000, y - 6000, 12000, 12000); prtKeyholePath(ctx, x, y, r);
  ctx.fillStyle = `rgb(${ink})`; ctx.fill('evenodd');
  // a borda de luz da fechadura
  ctx.beginPath(); prtKeyholePath(ctx, x, y, r);
  ctx.strokeStyle = `rgba(${PRT_DAY_RGB},0.95)`; ctx.lineWidth = Math.max(3, r * 0.05); ctx.stroke();
  ctx.strokeStyle = `rgba(${PRT_BRASS_RGB},0.9)`; ctx.lineWidth = Math.max(1.5, r * 0.02); ctx.stroke();
  ctx.restore();
}

// ---------- o corredor sem fim ----------
// molduras de porta em perspectiva, do fundo para a frente; o corredor anda na direção de quem olha (a queda)
function prtXCorridor(ctx, cx, cy, f, passes, slam, on) {
  const speed = 0.012 + passes * 0.006, ph = (f * speed) % 1;
  ctx.save(); ctx.globalAlpha *= on;
  // o fundo: o céu da vez (troca a cada travessia)
  const night = passes % 2 === 1;
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 1300);
  if (night) { g.addColorStop(0, PRT_NIGHT); g.addColorStop(0.25, '#3b2a8a'); g.addColorStop(1, '#0a0716'); }
  else { g.addColorStop(0, '#fff6d6'); g.addColorStop(0.25, PRT_DAY); g.addColorStop(1, '#3a2414'); }
  ctx.fillStyle = g; ctx.fillRect(cx - 3000, cy - 2400, 6000, 4800);
  // linhas de velocidade que crescem com as travessias
  ctx.lineCap = 'round';
  const rr = rng(77);
  for (let i = 0; i < 26 + passes * 10; i++) {
    const a = rr() * TAU, r0 = 120 + ((rr() * 900 + f * (18 + passes * 10)) % 1100), L = 60 + passes * 40 + rr() * 80;
    ctx.strokeStyle = night ? 'rgba(220,210,255,0.5)' : 'rgba(255,250,230,0.6)'; ctx.lineWidth = 1.5 + rr() * 2;
    poly(ctx, [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.7], [cx + Math.cos(a) * (r0 + L), cy + Math.sin(a) * (r0 + L) * 0.7]]); ctx.stroke();
  }
  // as molduras: do fundo (pequena) para a frente (grande)
  for (let i = PRT_X_DEPTH - 1; i >= 0; i--) {
    const z = i + 1 - ph, sc = 3.2 / (z + 0.35), W = 120 * sc, H = 230 * sc, x = cx - W / 2, y = cy - H * 0.52;
    const kind = (i + passes) % 2, fade = clamp(z / 1.2, 0, 1) * clamp((PRT_X_DEPTH - z) / 2, 0, 1);
    if (fade < 0.02) continue;
    ctx.globalAlpha = on * fade;
    const fw = 10 * sc;
    // as folhas: abertas, ou batendo em cascata (do fundo para a frente) depois do 220
    const shut = slam > 0 ? clamp((slam - (PRT_X_DEPTH - i) * 2.2) / 6, 0, 1) : 0;
    for (const s of [-1, 1]) {
      const hx = cx + s * W / 2, vis = W / 2 * lerp(0.12, 1, shut), fx = hx - s * vis;
      prtFill(ctx, [[hx, y], [fx, y - (1 - shut) * 6 * sc], [fx, y + H + (1 - shut) * 6 * sc], [hx, y + H]], s < 0 ? PRT_WOOD_HI : PRT_WOOD, PRT_INK, Math.max(1, 2 * sc));
      if (shut > 0.6) prtLockPlate(ctx, fx + s * 5 * sc, y + H * 0.5, 6 * sc, kind, 0, false, f / 60);
    }
    ctx.fillStyle = PRT_WOOD_LO; ctx.strokeStyle = PRT_INK; ctx.lineWidth = Math.max(1, 2.4 * sc);
    ctx.beginPath(); ctx.rect(x - fw, y - fw, W + fw * 2, H + fw); ctx.rect(x, y, W, H); ctx.fill('evenodd'); ctx.stroke();
    ctx.fillStyle = kind ? PRT_NIGHT : PRT_DAY; ctx.fillRect(cx - 8 * sc, y - fw * 0.8, 16 * sc, fw * 0.6);
  }
  ctx.restore();
}

// a porta fechada do fim, no centro da cena (não segue ninguém: o rival voa para a parede no CLAC)
function prtXShutDoor(ctx, x, f, slot) {
  const k = clamp((f - 266) / 8, 0, 1) * clamp((300 - f) / 10, 0, 1);
  if (k < 0.01) return;
  ctx.save(); ctx.globalAlpha *= k;
  prtDrawUpright(ctx, { x, n: 1, a: 0, kind: 1, t: f / 60, slot, warm: 0, locked: false, ghost: false });
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, `rgba(${PRT_DAY_RGB},0.9)`); g.addColorStop(1, `rgba(${PRT_DAY_RGB},0)`);
  ctx.fillStyle = g; poly(ctx, [[x - 42, 0], [x + 42, 0], [x + 120, 40], [x - 120, 40]]); ctx.closePath(); ctx.fill();
  ctx.restore();
}

FXD.prtXScene = {
  layer: 'back', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!prtXOn(M)) { e.life = age; return; }
    const f = prtXF(env), on = clamp((f - 28) / 8, 0, 1) * (1 - clamp((f - 268) / 14, 0, 1));
    // o fim: uma porta fechada com luz por baixo, ATRÁS dos dois (o rival caído e o Porteiro ficam na frente da folha)
    if (f > 266) prtXShutDoor(ctx, e.cx, f, M.fighters[M.cine.a].slot);
    if (on < 0.01) return;
    prtXCorridor(ctx, e.cx, -150, f, e.passes || 0, f > 220 ? f - 220 : 0, on);
    // o primeiro alçapão, aberto sob o rival (a queda é só no desenho)
    const D = M.fighters[1 - M.cine.a], tr = clamp((f - 30) / 6, 0, 1) * clamp((64 - f) / 8, 0, 1);
    if (tr > 0.01) { ctx.save(); ctx.globalAlpha *= tr; prtDrawTrap(ctx, { x: D.x, y0: 0, up: 1, a: 1, kind: 0, t: f / 60, slot: 0, warm: 0, locked: false, ghost: false }); ctx.restore(); }
  },
};
FXD.prtXFront = {
  layer: 'front', life: 6,
  draw(ctx, e, age, env) {
    const M = env.M;
    if (!prtXOn(M)) { e.life = age; return; }
    const f = prtXF(env), A = M.fighters[M.cine.a], D = M.fighters[1 - M.cine.a];
    // 0–34: a tela se fecha numa fechadura de luz em volta dele e abre no corredor
    if (f < 36) {
      const r = f < 12 ? lerp(900, 120, Ease.o(f / 12)) : f < 26 ? 120 + Math.sin(f) * 2 : lerp(120, 1200, Ease.i((f - 26) / 10));
      prtKeyholeMask(ctx, A.x, A.y - 170, r, 1);
    }
    // cada travessia: a escotilha por onde o rival sai, acima dele, e a porta de onde o Porteiro aparece
    for (const p of e.pops || []) {
      const k = (f - p.f) / 14;
      if (k < 0 || k > 1) continue;
      ctx.save(); ctx.globalAlpha *= 1 - k * k;
      prtDrawTrap(ctx, { x: p.x, y0: p.y, up: -1, a: Ease.o(Math.min(1, k * 3)), kind: p.kind, t: f / 60, slot: 0, warm: 0, locked: false, ghost: false });
      ctx.restore();
    }
    // 244–266: a fechadura gigante da chave erguida; o rival cai dentro dela; 260 gira (CLAC)
    if (f > 240 && f < 272) {
      const tip = e.tipAt ? e.tipAt() : [A.x, A.y - 200], k = clamp((f - 240) / 8, 0, 1) * clamp((272 - f) / 4, 0, 1);
      const r = f < 258 ? lerp(220, 90, Ease.io(clamp((f - 244) / 14, 0, 1))) : lerp(90, 30, clamp((f - 258) / 8, 0, 1));
      ctx.save(); ctx.translate(D.x, D.y - 120); ctx.rotate(f >= 258 ? clamp((f - 258) / 4, 0, 1) * Math.PI / 2 : 0); ctx.translate(-D.x, -(D.y - 120));
      prtKeyholeMask(ctx, D.x, D.y - 150, r, 0.85 * k, '12,8,4');
      ctx.restore();
      void tip;
    }
  },
};

// o CLAC: a fechadura que gira em volta do rival, lascas de latão e a luz do Dia por inteiro
function prtXHit(x, y, dir, dmg) {
  prtHitCore(x, y, dir, dmg, 2.2, 2);
  Effects.spawn('ring', { p: [x, y], r0: 30, r1: 420, w: 12, color: PRT_DAY_RGB, life: 0.5 });
  Effects.spawn('prtArc', { p: [x, y], r: 160, face: dir, a0: -180, a1: 170, w: 30, rgb: PRT_DAY_RGB, life: 0.4 });
  prtSparks(x, y, 30, -90, 360, 900);
  if (prtK4()) { Kairos.wave(x, y, { amp: 40, r: 600, life: 0.5 }); Kairos.bloom(0.8, 0.5); }
  Camera.shake(18, 0.45);
}
Object.assign(FXP.hitTypes, { prtXHit: (x, y, dir, big, dmg) => prtXHit(x, y, dir, dmg) });

Object.assign(FXP.moves, {
  // chama o supremo: a chave acende inteira e o molho abre em leque
  prtXCall(F, view) {
    const p = prtTipOf(view);
    Effects.spawn('ring', { p, r0: 150, r1: 10, w: 5, color: PRT_DAY_RGB, life: 0.3 });
    prtSparks(p[0], p[1], 12, -90, 360, 380);
    if (view.extra) { view.extra.jolt = 1.4; view.extra.ringSpinV += 1; }
  },
});

Object.assign(FXP.events, {
  // a cena nasce aqui
  prtXSetup(e, G) {
    const A = G.M.fighters[e.slot], av = G.views[e.slot];
    Effects.spawn('prtXScene', { life: 6, cx: e.cx, passes: 0 });
    Effects.spawn('prtXFront', { life: 6, pops: [], tipAt: () => (av && av.S && av.S.tip ? av.S.tip : [A.x, A.y - 200]) });
  },
});

const prtXScene = () => Effects.list.find(x => x.type === 'prtXScene');
const prtXFront = () => Effects.list.find(x => x.type === 'prtXFront');
Object.assign(Supreme.extra, {
  // a fechadura de luz
  prtXLock() {
    if (typeof Music !== 'undefined') Music.duck(0.3, 0.8);
    Sound.sfx('prtXLock', 1);
    if (prtK4()) Kairos.grade({ sat: 0.85, tint: [1.08, 1.0, 0.86], contrast: 1.1 }, 4.6, 0.8);
  },
  // o corredor abre: o rival despenca pelo primeiro alçapão
  prtXHall(e, G, A, D) {
    Sound.sfx('prtXHall', 1); Sound.sfx('prtOpen', 0.8, { pitch: 0.8 });
    Effects.spawn('prtMouth', { x: D.x, surf: 'floor', kind: 0, life: 0.4 });
    if (prtK4()) Kairos.shot('bump', { dir: 1 });
  },
  // cada travessia: o céu troca, a escotilha se abre acima dele e o sininho sobe de tom
  prtXPass(e, G, A, D) {
    const S = prtXScene(), Fr = prtXFront();
    if (S) S.passes = (S.passes || 0) + 1;
    const n = S ? S.passes : 1;
    if (Fr) Fr.pops.push({ f: G.M.cine.f, x: D.x, y: Math.min(-200, D.y - 210), kind: n % 2 });
    Sound.sfx('prtBell', 0.8, { pitch: 1 + n * 0.18 }); Sound.sfx('prtWhoosh', 0.7);
    Effects.spawn('prtStreaks', { x: D.x, y: D.y - 100, vx: 0, vy: 1600 + n * 200, n: 8 + n * 2, kind: n % 2 });
  },
  // as portas batem em cascata
  prtXSlams() { Sound.sfx('prtXSlams', 1); Camera.shake(6, 0.6); },
  // o rival sai da última escotilha
  prtXDrop(e, G, A, D) {
    const Fr = prtXFront();
    if (Fr) Fr.pops.push({ f: G.M.cine.f, x: D.x, y: Math.min(-260, D.y - 200), kind: 1 });
    Sound.sfx('prtCreak', 0.9, { pitch: 0.7 }); Sound.sfx('prtWhoosh', 0.8, { pitch: 0.8 });
  },
  // a chave gira: CLAC
  prtXTurn(e, G, A, D) {
    Sound.sfx('prtXTurn', 1);
    ScreenFX.doFlash(0.35, '255,236,190');
    if (prtK4()) { Kairos.impactFrame(3, { ink: [13, 15, 22], paper: [255, 236, 190] }); Kairos.shot('final', { dir: A.face }); Kairos.chroma(0.3, 0.3); }
    void D;
  },
  // a porta se fecha
  prtXClose(e, G, A, D) { Sound.sfx('prtSlam', 1, { pitch: 0.75 }); prtSplinters((A.x + D.x) / 2, -60, 10); },
  // fim: a música volta
  prtXEnd() {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (prtK4()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
  },
});
