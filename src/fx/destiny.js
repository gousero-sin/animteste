// Efeitos de Destiny: a linguagem dos impactos é sempre a mesma peça em duas cores. Ankhs de ouro e sol na forma dourada; ankhs
// vermelhas e gotas com peso no Lado Vermelho. Em camadas (5/12/2026): tinta fina por fora para ler em palco claro, metal com
// reflexo que corre pela peça e a luz por cima (miolo quase branco, halo, poça no chão), em sprites e gradientes de cache
// (destiny-extra.js). O tempo é antecipação, contato e dissipação. Aqui ficam os golpes (`mvfx`), os impactos e os eventos
// das mecânicas. Feitiços maiores em destiny-spells.js; as duas cinemáticas em destiny-cine.js.
'use strict';

const DTN_GOLD_HEX = 0xffc93a, DTN_GOLD2_HEX = 0xfff0b0, DTN_BLOOD_HEX = 0xd8152c, DTN_BLOOD2_HEX = 0x4a0509, DTN_SAND_HEX = 0xd9b064;
const DTN_INK_GOLD = [58, 34, 4], DTN_PAPER_GOLD = [255, 226, 120], DTN_INK_RED = [18, 2, 5], DTN_PAPER_RED = [232, 28, 44];

Kairos.defineKind('dtnScarab', T => {
  const s = new T.Shape();
  s.moveTo(0, 0.95); s.quadraticCurveTo(0.76, 0.7, 0.72, -0.1); s.quadraticCurveTo(0.66, -0.78, 0.22, -0.92); s.lineTo(0.24, -1.2); s.lineTo(-0.24, -1.2); s.lineTo(-0.22, -0.92); s.quadraticCurveTo(-0.66, -0.78, -0.72, -0.1); s.quadraticCurveTo(-0.76, 0.7, 0, 0.95);
  return new T.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: false, curveSegments: 6 });
});

Object.assign(PROJ_SFX, { dtnAnkhShot: 'dtnBell', dtnColumn: 'dtnChantS', dtnDisc: 'dtnSunS', dtnScarabs: 'dtnScarabS', dtnSandWave: 'dtnSandS', dtnFurySeal: 'dtnGong' });
Object.assign(MVFX_SFX, {
  dtnSwish: ['dtnWhoosh', 0.4], dtnGather: ['dtnChantS', 0.35], dtnMonSlam: ['dtnWhoosh', 0.9], dtnSunLance: ['dtnSunS', 0.6], dtnWingBeat: ['dtnWhoosh', 0.8],
  dtnCapeSnap: ['dtnWhoosh', 0.4], dtnSandSweep: ['dtnSandS', 0.4], dtnCastFx: ['dtnBell', 0.5], dtnSandGather: ['dtnSandS', 0.7], dtnGroundFx: ['dtnColumnS', 0.5],
  dtnDiscFx: ['dtnSunS', 0.5], dtnChant: ['dtnChantS', 0.8], dtnPrint: ['dtnBell', 0.22], dtnFeathers: ['dtnWhoosh', 0.5], dtnEyeOpen: ['dtnBell', 0.7], dtnScarabBurst: ['dtnScarabS', 0.9],
  dtnOffer: ['dtnBell', 0.6], dtnTombSand: ['dtnSandS', 0.7], dtnTombLid: ['dtnColumnS', 0.6], dtnBark: ['dtnSunS', 0.4], dtnScarabWings: ['dtnScarabS', 0.6], dtnLionClaw: ['dtnWhoosh', 1], dtnFalconWings: ['dtnWhoosh', 0.8],
});

const dtnPalOf = F => dtnPal(F && F.dtnRedT > 0 ? 1 : 0);
const dtnHexOf = red => (red ? [DTN_BLOOD_HEX, DTN_BLOOD_HEX, DTN_BLOOD2_HEX] : [DTN_GOLD_HEX, DTN_GOLD_HEX, DTN_GOLD2_HEX]);
const dtnRgbOf = red => (red ? [235, 40, 55] : [255, 205, 80]);

// faíscas e grãos: ouro que flutua (riscos claros e brasas de luz que sobem devagar), sangue que cai pesado
function dtnMotes(x, y, n, dir, red, sp = 420, spread = 170) {
  if (red) {
    Particles.burst(PT.BLOOD, x, y, n, { dir, spread, speed: sp, size: 5, life: 0.6, drag: 0.8, grav: 1400, rgb: [200, 18, 40] });
    Particles.burst(PT.GLOW, x, y, Math.ceil(n / 3), { dir, spread, speed: sp * 0.3, size: 7, life: 0.4, drag: 3, alpha: 0.5, rgb: [220, 24, 44] });
    return;
  }
  Particles.burst(PT.STREAK, x, y, n, { dir, spread, speed: sp * 1.1, size: 2.2, life: 0.42, drag: 2.6, grav: 260, rgb: [255, 228, 150] });
  Particles.burst(PT.GLOW, x, y, Math.ceil(n / 2), { dir, spread, speed: sp * 0.4, size: 6, life: 0.7, drag: 2.4, grav: -70, alpha: 0.8, rgb: [255, 196, 70] });
}
// areia com volume: nuvem larga atrás, poeira miúda e rápida na frente e grãos que voam esticados pela velocidade
function dtnSand(x, y, n, dir, sp = 300, spread = 150, red = false) {
  Particles.burst(PT.DUST, x, y, Math.ceil(n * 0.6), { dir, spread, speed: sp * 0.7, size: 20, life: 0.7, alpha: 0.34, grow: 1.7, drag: 3, rgb: red ? [96, 16, 22] : [196, 150, 82] });
  Particles.burst(PT.DUST, x, y, Math.ceil(n * 0.6), { dir, spread, speed: sp * 1.2, size: 9, life: 0.45, alpha: 0.5, grow: 1.2, drag: 3.6, rgb: red ? [140, 28, 36] : [232, 196, 120] });
  Particles.burst(PT.STREAK, x, y, n, { dir, spread, speed: sp * 1.6, size: 1.8, life: 0.55, drag: 1.4, grav: 1100, rgb: red ? [176, 24, 40] : [246, 214, 142] });
  Particles.burst(PT.DEBRIS, x, y, Math.ceil(n / 3), { dir, spread, speed: sp * 1.4, size: 3, life: 0.8, drag: 0.8, grav: 1200, spin: 8, rgb: red ? [90, 12, 18] : [176, 132, 62] });
}

// ---------- formas ----------
const DTN_NEEDLE_A = new Float32Array(24), DTN_NEEDLE_L = new Float32Array(24);   // rascunho das agulhas (sem alocar por quadro)
// o clarão do impacto, em três tempos: o contato acende (miolo quase branco e halo), as agulhas finas marcam o ponto e se
// soltam para fora, e o brilho de quatro pontas gira e some. A tinta fina das agulhas segura a leitura em palco claro
FXD.dtnStar = {
  life: 0.2, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 11, red = !!e.red, pal = dtnPal(red ? 1 : 0), a0 = e.rot !== undefined ? e.rot : rr() * TAU;
    const pop = Ease.o(Math.min(1, age / 0.04)), R = e.r * pop, fade = Math.min(1, (1 - k) * 2.2);
    ctx.globalAlpha = fade;
    // clarão grande demais vira uma mancha no quadro de impacto: a luz cresce menos que a estrela
    dtnLight(ctx, e.x, e.y, R * 1.3 * (1 + k * 0.5), red, (0.85 - k * 0.5) * Math.min(1, 55 / Math.max(1, e.r)));
    ctx.translate(e.x, e.y);
    // agulhas: as maiores alternam com as menores, e elas se afastam do centro enquanto apagam
    const m = Math.min(n, DTN_NEEDLE_A.length);
    for (let i = 0; i < m; i++) { DTN_NEEDLE_A[i] = a0 + i / m * TAU + (rr() - 0.5) * 0.25; DTN_NEEDLE_L[i] = (i % 2 ? 0.72 : 1.15) * (0.8 + rr() * 0.45); }
    const needles = (grow, w) => {
      ctx.beginPath();
      for (let i = 0; i < m; i++) {
        const a = DTN_NEEDLE_A[i], len = R * DTN_NEEDLE_L[i] * (1 + k * 0.3) * grow;
        const r0 = R * (0.12 + k * 0.55), ww = R * w * (i % 2 ? 0.7 : 1) * (1 - k * 0.6), c = Math.cos(a), s = Math.sin(a);
        ctx.moveTo(c * r0 - s * ww, s * r0 + c * ww); ctx.lineTo(c * len, s * len); ctx.lineTo(c * r0 + s * ww, s * r0 - c * ww); ctx.closePath();
      }
    };
    ctx.lineJoin = 'round';
    needles(1, 0.07);
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = pal.ankh; ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    needles(0.86, 0.03);
    ctx.fillStyle = dtnLitOf(red).hot; ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    dtnGlint(ctx, 0, 0, R * 1.3 * (1 - k * 0.5), red, 1 - k, a0 + k * 0.7);
  },
};
// anel de choque de luz: banda larga e fraca (aditiva), fio de ouro e tinta fina por fora; deitável no chão
FXD.dtnRing = {
  life: 0.3, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, r = lerp(e.r0, e.r1, Ease.o(k)), red = !!e.red, pal = dtnPal(red ? 1 : 0), L = dtnLitOf(red), w = (e.w || 6) * (1 - k * 0.75);
    ctx.translate(e.x, e.y); ctx.scale(1, e.squash || 1);
    const fade = Math.pow(1 - k, 1.3);
    ctx.globalAlpha = fade * 0.55;
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(1, w * 0.3); ctx.beginPath(); ctx.arc(0, 0, r + w * 0.6, 0, TAU); ctx.stroke();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = pal.ankh; ctx.lineWidth = w * 0.55; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${L.halo},${0.32 * Math.min(1, 6 / Math.max(1, e.w || 6))})`; ctx.lineWidth = w * 3.4; ctx.stroke();
    ctx.strokeStyle = L.hot; ctx.lineWidth = Math.max(0.8, w * 0.22); ctx.stroke();
  },
};
// ankhs soltas que saem do ponto do impacto: metal que gira (o reflexo corre por ele) e um risco de luz atrás de cada uma
FXD.dtnBits = {
  life: 0.7, layer: 'front',
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread !== undefined ? e.spread : 360) * DEG, sp = e.speed || 420, grav = e.grav !== undefined ? e.grav : 700, red = !!e.red, pal = dtnPal(red ? 1 : 0), L = dtnLitOf(red);
    const fade = Math.min(1, (1 - k) * 2.4);
    ctx.lineCap = 'round';
    for (let i = 0; i < e.n; i++) {
      const a = dir + (rr() - 0.5) * spread, v = sp * (0.45 + rr() * 0.75), drag = 2.4 + rr(), spin = (rr() - 0.5) * 12, s = (e.size || 9) * (0.7 + rr() * 0.6);
      const at = t => { const q = (1 - Math.exp(-drag * t)) / drag; return [e.x + Math.cos(a) * v * q, e.y + Math.sin(a) * v * q + grav * t * t * 0.5]; };
      const p = at(age), b = at(Math.max(0, age - 0.05));
      ctx.globalAlpha = fade;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(${L.halo},0.5)`; ctx.lineWidth = s * 0.5; poly(ctx, [b, p]); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      drawDtnAnkhLit(ctx, p[0], p[1], s * (1 - k * 0.3), spin * age, pal, 0.5 * (1 - k));
    }
  },
};
// gotas de sangue com peso: esticam com a velocidade (lágrima com brilho úmido), batem no chão e viram mancha que se espalha
FXD.dtnDrops = {
  life: 0.7, layer: 'front',
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread !== undefined ? e.spread : 200) * DEG, sp = e.speed || 520, G2 = 750;
    const fade = Math.min(1, (1 - k) * 3);
    for (let i = 0; i < e.n; i++) {
      const a = dir + (rr() - 0.5) * spread, v = sp * (0.4 + rr() * 0.8), s = (e.size || 6) * (0.6 + rr() * 0.8), vx = Math.cos(a) * v, vy0 = Math.sin(a) * v;
      // quando bate no chão (y = -2): raiz de G2 t² + vy0 t + (y0 + 2) = 0
      const c0 = e.y + 2, disc = vy0 * vy0 - 4 * G2 * c0, tL = c0 < 0 && disc > 0 ? (-vy0 + Math.sqrt(disc)) / (2 * G2) : 0;
      ctx.globalAlpha = fade;
      if (age < tL) {
        const x = e.x + vx * age, y = e.y + vy0 * age + G2 * age * age, vy = vy0 + 2 * G2 * age, spd = Math.hypot(vx, vy), st = clamp(spd / 520, 1, 2.6);
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(vy, vx));
        const drop = (q) => { ctx.beginPath(); ctx.arc(0, 0, s * q, -Math.PI / 2, Math.PI / 2); ctx.quadraticCurveTo(-s * q * 0.7, s * q, -s * q * st * 1.6, 0); ctx.quadraticCurveTo(-s * q * 0.7, -s * q, 0, -s * q); ctx.closePath(); };
        ctx.fillStyle = '#240306'; drop(1.22); ctx.fill();
        ctx.fillStyle = '#c4122a'; drop(1); ctx.fill();
        ctx.fillStyle = '#7a0816'; ctx.beginPath(); ctx.ellipse(-s * 0.2, s * 0.42, s * 0.8, s * 0.32, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffd6cc'; ctx.beginPath(); ctx.ellipse(s * 0.3, -s * 0.36, s * 0.34, s * 0.16, -0.3, 0, TAU); ctx.fill();
        ctx.restore();
      } else if (tL > 0) {
        // a mancha: abre rápido, fica e escurece
        const q = Math.min(1, (age - tL) * 9), x = e.x + vx * tL, w = s * (1.4 + q * 1.6);
        ctx.fillStyle = '#3c040c'; ctx.beginPath(); ctx.ellipse(x, -1.5, w * 1.15, s * 0.42, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#a80e24'; ctx.beginPath(); ctx.ellipse(x, -1.8, w, s * 0.3, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,190,180,0.7)'; ctx.beginPath(); ctx.ellipse(x - w * 0.3, -2.2, w * 0.25, s * 0.08, 0, 0, TAU); ctx.fill();
        if (q < 1) { ctx.fillStyle = '#c4122a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * w * (0.6 + q * 0.6), -2 - Math.sin(q * Math.PI) * s * 1.6, s * 0.3, 0, TAU); ctx.fill(); } }
      }
    }
  },
};
// a ankh gravada no chão: o contorno se escreve em luz, a peça acende com a poça de luz embaixo e afunda devagar no chão
FXD.dtnFloorAnkh = {
  life: 1.3, layer: 'back',
  draw(ctx, e, age) {
    const k = age / e.life, inn = Ease.back(Math.min(1, age / 0.14)), a = Math.min(1, (1 - k) * 2.2), red = !!e.red, pal = dtnPal(red ? 1 : 0), s = (e.size || 26) * inn, u = clamp(age / 0.16, 0, 1);
    dtnPool(ctx, e.x, s * 2.4, red, a * (0.4 + 0.6 * (1 - k)));
    ctx.translate(e.x, -3); ctx.scale(1, 0.3);
    ctx.globalAlpha = a;
    ctx.save();
    ctx.rotate(Math.PI / 2 * (e.flip || 1));
    ctx.beginPath(); dtnAnkhPath(ctx, s, 0.15);
    ctx.lineJoin = 'round';
    if (u < 1) ctx.setLineDash([s * 7.5 * u, s * 7.5]);
    else { ctx.fillStyle = pal.ankh; ctx.globalAlpha = a * (1 - k * 0.6); ctx.fill(); ctx.globalAlpha = a; }
    ctx.strokeStyle = pal.ankhInk; ctx.lineWidth = Math.max(2, s * 0.14); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = dtnLitOf(red).hot; ctx.lineWidth = Math.max(1, s * 0.06); ctx.stroke();
    ctx.restore();
  },
};
// penas de ouro: planam girando, com o reflexo do metal na pena e um ponto de luz na ponta
FXD.dtnPlumes = {
  life: 1, layer: 'front',
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life, red = !!e.red, pal = dtnPal(red ? 1 : 0);
    for (let i = 0; i < e.n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * 2.2, v = (e.speed || 320) * (0.4 + rr() * 0.8), drag = 3 + rr(), ph = rr() * TAU, q = (1 - Math.exp(-drag * age)) / drag;
      const x = e.x + Math.cos(a) * v * q + Math.sin(age * 4 + ph) * 12 * k, y = e.y + Math.sin(a) * v * q + 110 * age * age, r = (e.size || 10) * (0.8 + rr() * 0.5), turn = Math.sin(age * 3 + ph);
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.2);
      ctx.save(); ctx.translate(x, y); ctx.rotate(ph + turn * 0.8);
      drawDtnFeather(ctx, 0, 0, r, pal);
      ctx.restore();
      if (turn > 0.7) dtnGlint(ctx, x, y - r * 0.6, r * 1.4, red, (turn - 0.7) * 3 * (1 - k), ph);
    }
  },
};

// ---------- impactos ----------
function dtnHitAnkh(red, x, y, dir, big, scale) {
  Effects.spawn('dtnStar', { x, y, r: 40 * scale, red, n: 8 + Math.round(scale * 2), rot: dir > 0 ? 0.2 : 2.9 });
  Effects.spawn('dtnRing', { x, y, r0: 8 * scale, r1: 62 * scale, w: 4 + scale * 1.6, red, life: 0.24 });
  Effects.spawn('dtnBits', { x, y, n: Math.round(2 + scale * 3), dir: dir > 0 ? -35 : 215, spread: 170, speed: 320 + scale * 160, size: 8 + scale * 3, red });
  dtnMotes(x, y, Math.round(6 + scale * 6), dir > 0 ? -30 : 210, red, 500 * scale);
  if (red) {
    Effects.spawn('dtnDrops', { x, y, n: Math.round(5 + scale * 6), dir: dir > 0 ? -35 : 215, spread: 150, speed: 420 + scale * 200, size: 4 + scale * 2 });
    bloodSpray(x, y, Math.round(6 + scale * 8), dir, 620);
    // a magia de sangue bebe: o fio volta do acerto para o peito dele
    dtnSiphonFrom(x, y, dir, scale > 2 ? 4 : scale > 1.2 ? 3 : 2);
  } else bloodSpray(x, y, Math.round(2 + scale * 2), dir, 460);
}
const dtnHitFamily = (red) => ({
  fx(x, y, dir, big) { dtnHitAnkh(red, x, y, dir, big, 1); },
  big(x, y, dir, big) {
    dtnHitAnkh(red, x, y, dir, big, 1.5);
    Kairos.debris('ankh', x, y, 7, { dir: dir > 0 ? -40 : 220, spread: 150, speed: 680, size: 13, colors: dtnHexOf(red), life: 1.5, vz: 460 });
  },
  huge(x, y, dir, big) {
    dtnHitAnkh(red, x, y, dir, big, 2.3);
    // o fim do combo: o quadro de impacto sai nas cores dele (ouro ou sangue), e a luz cai no chão
    Kairos.impactFrame(2, red ? { ink: DTN_INK_RED, paper: DTN_PAPER_RED } : { ink: DTN_INK_GOLD, paper: DTN_PAPER_GOLD });
    Effects.spawn('dtnRing', { x, y, r0: 26, r1: 260, w: 9, red, life: 0.38 });
    Kairos.debris('ankh', x, y, 16, { spread: 300, speed: 900, size: 17, colors: dtnHexOf(red), life: 1.8, vz: 620 });
    if (red) Kairos.debris('drop', x, y, 10, { spread: 280, speed: 760, size: 8, color: DTN_BLOOD_HEX, life: 1 });
    Kairos.light(x, y, red ? [255, 40, 50] : [255, 210, 110], 460, 0.45, 0.8);
    Decals.crack(x, 90, 8, 4);
  },
});
const dtnFamG = dtnHitFamily(false), dtnFamR = dtnHitFamily(true);
function dtnSandImpact(red, x, y, dir, big) {
  dtnSand(x, y, 12 + big * 6, dir > 0 ? -30 : 210, 420, 170, red);
  Effects.spawn('dtnStar', { x, y, r: 34 + big * 10, red, n: 8 });
  Effects.spawn('dtnBits', { x, y, n: 2, dir: -90, spread: 200, speed: 300, size: 8, red });
  Kairos.debris('rock', x, y, 5 + big * 3, { speed: 460, size: 7, color: red ? 0x6a1218 : DTN_SAND_HEX, life: 1.1 });
  bloodSpray(x, y, red ? 8 : 2, dir, 460);
  if (red) dtnSiphonFrom(x, y, dir, 2);
}
// o chute: o arco da sandália risca o ar no sentido do golpe e a centelha marca o contato
function dtnBootImpact(red, x, y, dir, big) {
  Effects.spawn('dtnStar', { x, y, r: 36 + big * 10, red, n: 7, rot: dir > 0 ? 0 : Math.PI });
  Effects.spawn('dtnArc', { x, y, f: dir > 0 ? 1 : -1, r: 58 + big * 14, red, life: 0.16 });
  dtnMotes(x, y, 8, dir > 0 ? -20 : 200, red, 480);
  bloodSpray(x, y, red ? 8 : 3, dir, 520);
}
function dtnScarabImpact(red, x, y, dir) {
  Effects.spawn('dtnStar', { x, y, r: 28, red, n: 6 });
  Effects.spawn('dtnFlash', { x, y, r: 26, red, life: 0.12 });
  Kairos.debris('dtnScarab', x, y, 5, { spread: 240, speed: 520, size: 8, color: red ? 0x7a0a18 : 0x1e5cb8, life: 1 });
  bloodSpray(x, y, red ? 6 : 2, dir, 420);
}
function dtnEyeImpact(red, x, y, dir, big) {
  Effects.spawn('dtnEyeFlash', { x, y, r: 62, red });
  Effects.spawn('dtnRing', { x, y, r0: 16, r1: 120, w: 5, red, life: 0.3 });
  bloodSpray(x, y, red ? 6 : 2, dir, 420);
  if (red) dtnSiphonFrom(x, y, dir, 3);
  void big;
}
function dtnSunImpact(red, x, y, dir, big) {
  dtnHitAnkh(red, x, y, dir, big, 1.4);
  Kairos.light(x, y, red ? [255, 50, 50] : [255, 225, 130], 340, 0.3, 0.7);
  Kairos.wave(x, y, { amp: 7, r: 180, life: 0.26 });   // o calor do sol no contato
  Effects.spawn('dtnRays', { x, y, r: 120, red, life: 0.24 });
}
// o arco do chute: crescente de luz que se abre e afina, com tinta fina na borda de fora
FXD.dtnArc = {
  life: 0.16, layer: 'front',
  draw(ctx, e, age) {
    const k = age / e.life, red = !!e.red, pal = dtnPal(red ? 1 : 0), R = e.r * (0.7 + Ease.o(k) * 0.45), a0 = -1.25, a1 = 1.05, th = R * 0.22 * (1 - k);
    ctx.translate(e.x - e.f * R * 0.85, e.y); ctx.scale(e.f, 1);
    ctx.globalAlpha = 1 - k * k;
    const moon = (q) => { ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.arc(th * q * 0.6, 0, R - th * q, a1, a0, true); ctx.closePath(); };
    ctx.fillStyle = pal.ankhInk; moon(1.25); ctx.fill();
    ctx.fillStyle = pal.ankh; moon(1); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = dtnLitOf(red).hot; moon(0.4); ctx.fill();
  },
};
Object.assign(FXP.hitTypes, {
  dtnAnkhFx: dtnFamG.fx, dtnAnkhBig: dtnFamG.big, dtnAnkhHuge: dtnFamG.huge,
  dtnBloodFx: dtnFamR.fx, dtnBloodBig: dtnFamR.big, dtnBloodHuge: dtnFamR.huge,
  dtnSandFx: (x, y, d, b) => dtnSandImpact(false, x, y, d, b), dtnBloodSand: (x, y, d, b) => dtnSandImpact(true, x, y, d, b),
  dtnBootFx: (x, y, d, b) => dtnBootImpact(false, x, y, d, b), dtnBootRed: (x, y, d, b) => dtnBootImpact(true, x, y, d, b),
  dtnScarabFx: (x, y, d) => dtnScarabImpact(false, x, y, d), dtnScarabRed: (x, y, d) => dtnScarabImpact(true, x, y, d),
  dtnEyeFx: (x, y, d, b) => dtnEyeImpact(false, x, y, d, b), dtnEyeRed: (x, y, d, b) => dtnEyeImpact(true, x, y, d, b),
  dtnSunFx: (x, y, d, b) => dtnSunImpact(false, x, y, d, b), dtnSunRed: (x, y, d, b) => dtnSunImpact(true, x, y, d, b),
});

// ---------- gestos dos golpes ----------
const dtnEx = (view, key, v) => { if (view.extra) view.extra[key] = Math.max(view.extra[key] || 0, v); };
const dtnRed = F => F.dtnRedT > 0;
FXP.moves.dtnSwish = (F, view) => { dtnEx(view, 'snap', 0.3); };
FXP.moves.dtnCapeSnap = (F, view) => { dtnEx(view, 'snap', 1); };
// antecipação: os sinais convergem em espiral para a mão e se escrevem no caminho
FXP.moves.dtnGather = (F, view) => {
  Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 90, n: 12, color: dtnPalOf(F).rgb });
  Effects.spawn('dtnGatherGlyphs', { follow: () => view.S.hF, red: dtnRed(F), n: 4, r: 96, life: 0.3 });
  dtnEx(view, 'flare', 0.25);
};
FXP.moves.dtnCastFx = (F, view) => {
  const S = view.S;
  Effects.spawn('dtnRing', { x: S.hF[0], y: S.hF[1], r0: 8, r1: 50, w: 4, red: dtnRed(F), life: 0.2 });
  Effects.spawn('dtnFlash', { x: S.hF[0], y: S.hF[1], r: 40, red: dtnRed(F) });
  dtnMotes(S.hF[0], S.hF[1], 7, F.face > 0 ? 0 : 180, dtnRed(F), 360, 60);
  if (view.extra) view.extra.swarm.kick(S.hF[0], S.hF[1], 240);
};
FXP.moves.dtnMonSlam = (F, view) => {
  dtnEx(view, 'flare', 0.5);
  dtnEx(view, 'snap', 0.6);
  Kairos.gust(F.x, 500, 400);
  const x = F.x + F.face * 90;
  Particles.burst(PT.DUST, x, -4, 8, { dir: -90, spread: 170, speed: 220, size: 15, life: 0.5, alpha: 0.4, grow: 1.5, drag: 3.2, rgb: DUST_RGB });
  Particles.burst(PT.STREAK, x, -4, 8, { dir: -90, spread: 140, speed: 520, size: 1.8, life: 0.5, drag: 1.4, grav: 1100, rgb: dtnRed(F) ? [176, 24, 40] : [246, 214, 142] });
  Effects.spawn('dtnFloorAnkh', { x, red: dtnRed(F), size: 26, life: 0.7 });
};
FXP.moves.dtnSunLance = (F, view) => {
  dtnEx(view, 'snap', 1);
  const S = view.S;
  Kairos.light(S.hF[0] + F.face * 120, S.hF[1], dtnRgbOf(dtnRed(F)), 320, 0.3, 0.6);
  Kairos.wave(S.hF[0] + F.face * 110, S.hF[1], { amp: 6, r: 200, life: 0.3 });   // o ar ferve ao longo da lança
  Effects.spawn('dtnFlash', { x: S.hF[0], y: S.hF[1], r: 52, red: dtnRed(F) });
  Effects.spawn('dtnBits', { x: S.hF[0], y: S.hF[1], n: 4, dir: F.face > 0 ? 0 : 180, spread: 60, speed: 620, size: 9, red: dtnRed(F), grav: 300 });
};
FXP.moves.dtnWingBeat = (F, view) => {
  dtnEx(view, 'flare', 0.8);
  Effects.spawn('dtnWing', { F, view, life: 0.36, side: 1, red: dtnRed(F), up: true });
  Effects.spawn('dtnPlumes', { x: F.x + F.face * 60, y: F.y - 100, n: 7, red: dtnRed(F), speed: 420 });
};
FXP.moves.dtnSandSweep = (F) => { dtnSand(F.x + F.face * 60, -6, 8, -90, 300, 170, dtnRed(F)); };
FXP.moves.dtnPrint = (F) => {
  Effects.spawn('dtnFloorAnkh', { x: F.x + F.face * 10, red: dtnRed(F), size: 20 });
  dtnSand(F.x, -3, 3, F.face > 0 ? 180 : 0, 180, 40, dtnRed(F));
};
FXP.moves.dtnFeathers = (F, view) => {
  const S = view.S;
  Effects.spawn('dtnPlumes', { x: S.hip[0], y: S.hip[1] - 20, n: 6, red: dtnRed(F), speed: 340 });
};
FXP.moves.dtnSandGather = (F) => {
  dtnSand(F.x, F.y - 60, 10, -90, 240, 300, dtnRed(F));
  Effects.spawn('dtnBits', { x: F.x, y: F.y - 90, n: 4, speed: 200, size: 7, red: dtnRed(F), grav: 200 });
};
FXP.moves.dtnGroundFx = (F, view) => {
  const S = view.S, x = S.hF[0];
  Effects.spawn('dtnRing', { x, y: -3, r0: 14, r1: 110, w: 6, squash: 0.24, red: dtnRed(F), life: 0.3 });
  dtnSand(x, -5, 10, -90, 360, 150, dtnRed(F));
  Decals.crack(x, 60, 6, 2);
};
FXP.moves.dtnDiscFx = (F, view) => {
  dtnEx(view, 'flare', 0.6);
  const S = view.S;
  Effects.spawn('dtnRays', { x: S.hF[0], y: S.hF[1] - 40, r: 110, red: dtnRed(F), life: 0.26 });
  Effects.spawn('dtnFlash', { x: S.hF[0], y: S.hF[1] - 40, r: 56, red: dtnRed(F) });
};
FXP.moves.dtnChant = (F, view) => {
  Effects.spawn('charge', { follow: () => view.S.neck, life: 0.26, r: 110, n: 10, color: dtnPalOf(F).rgb });
  Effects.spawn('dtnGatherGlyphs', { follow: () => view.S.neck, red: dtnRed(F), n: 5, r: 120, size: 9, life: 0.26 });
};
FXP.moves.dtnEyeOpen = (F, view) => {
  const S = view.S, x = S.sigil ? S.sigil[0] : S.hF[0], y = S.sigil ? S.sigil[1] : S.hF[1];
  Effects.spawn('dtnEyeFlash', { x, y, r: 78, red: dtnRed(F), life: 0.42 });
  Kairos.light(x, y, dtnRgbOf(dtnRed(F)), 280, 0.3, 0.5);
};
FXP.moves.dtnScarabBurst = (F) => {
  const x = F.x + F.face * 80;
  Kairos.debris('dtnScarab', x, -10, 8, { dir: F.face > 0 ? -30 : 210, spread: 110, speed: 620, size: 8, color: dtnRed(F) ? 0x7a0a18 : 0x1e5cb8, life: 1 });
  dtnSand(x, -6, 8, -90, 280, 140, dtnRed(F));
};

// ---------- eventos das mecânicas ----------
FXP.events.dtnAnkhGain = (e, G) => {
  const v = G.views[e.slot], ex = v && v.extra;
  if (ex) ex.litPop = 1;
  const c = v.S.neck;
  Effects.spawn('dtnBits', { x: c[0], y: c[1], n: 2, speed: 140, size: 8, grav: 0, life: 0.4 });
  Effects.spawn('dtnFlash', { x: c[0], y: c[1], r: e.full ? 70 : 34, life: e.full ? 0.24 : 0.14 });
  Sound.sfx('dtnBell', e.full ? 0.8 : 0.28);
  if (e.full) Effects.spawn('popText', { p: [c[0], c[1] - 120], text: 'SEIS ANKHS', color: '255,226,120', size: 30, life: 0.9 });
};
FXP.events.dtnAnkhLost = (e, G) => {
  const F = G.M.fighters[e.slot];
  Kairos.debris('ankh', F.x, F.y - 110, 1, { speed: 520, size: 14, color: DTN_GOLD_HEX, life: 1.6, vz: 180 });
  Effects.spawn('dtnBits', { x: F.x, y: F.y - 110, n: 1, speed: 340, size: 11 });
  Sound.sfx('dtnBell', 0.2);
};
FXP.events.dtnStack = (e, G) => {
  const v = G.views[e.slot], ex = v && v.extra, c = v.S.neck;
  if (ex) ex.litPop = 1;
  // o stack é um batimento: o anel úmido abre do peito e respinga
  Effects.spawn('dtnRing', { x: c[0], y: c[1], r0: 8, r1: 56, w: 4, red: true, life: 0.22 });
  Effects.spawn('dtnDrops', { x: c[0], y: c[1], n: 3, spread: 160, speed: 260, size: 3.2, life: 0.5 });
  Sound.sfx('dtnHeartS', e.full ? 1 : 0.36);
  if (e.full) {
    Effects.spawn('popText', { p: [c[0], c[1] - 120], text: 'FÚRIA PRONTA', color: '255,190,120', size: 34, life: 1.2 });
    Kairos.grade('blood', 0.5, 0.6);
    Kairos.wave(c[0], c[1], { amp: 12, r: 260, life: 0.4 });
    ScreenFX.doFlash(0.14, '255,120,110');
  }
};
FXP.events.dtnBleed = (e, G) => {
  const v = G.views[e.slot], h = v.S.hF;
  Effects.spawn('dtnDrops', { x: h[0], y: h[1], n: 4, dir: 90, spread: 80, speed: 140, size: 3.4 });
  Effects.spawn('dtnFlash', { x: h[0], y: h[1], r: 26, red: true, life: 0.12 });
  Sound.sfx('dtnBloodS', 0.22);
};
FXP.events.dtnEyeOn = (e, G) => {
  const v = G.views[e.slot];
  Effects.spawn('dtnEyeMark', { O: G.M.fighters[e.slot], view: v, red: e.red });
};
FXP.events.dtnPinEnd = () => { Sound.sfx('dtnSandS', 0.3); };
FXP.events.dtnScaleOn = (e, G) => {
  const v = G.views[e.slot], F = G.M.fighters[e.slot];
  if (v.extra) v.extra.flare = 0.5;
  Effects.spawn('dtnRing', { x: F.x, y: F.y - 96, r0: 30, r1: 150, w: 5, red: e.red, life: 0.28 });
  Sound.sfx('dtnScaleS', 0.8);
};
FXP.events.dtnScaleHit = (e, G) => {
  const v = G.views[e.slot];
  if (v.extra) v.extra.scaleHit = 1;
  Effects.spawn('dtnStar', { x: e.px, y: e.py, r: 34, red: e.red, n: 7 });
  Effects.spawn('dtnBits', { x: e.px, y: e.py, n: 3, speed: 260, size: 8, red: e.red });
  Sound.sfx('dtnScaleS', 0.9);
  Camera.shake(4, 0.14);
};
FXP.events.dtnScaleEnd = (e) => { if (e.why === 'broke') Sound.sfx('dtnGong', 0.5); };
FXP.events.dtnSandLand = (e) => {
  Effects.spawn('dtnSandBand', { x: e.px, red: e.red, life: 0.32 });
  dtnSand(e.px, -6, 14, -90, 460, 170, e.red);
  Decals.crack(e.px, 80, 6, 3);
  Camera.shake(7, 0.2);
  Sound.sfx('dtnColumnS', 0.6);
};

// ---------- locomoção com assinatura ----------
FXP.moves['jump.destiny'] = (F, view, e) => {
  if (e.n === 2) {
    Effects.spawn('dtnFloorAnkh', { x: F.x, red: dtnRed(F), size: 24, life: 0.6 });
    Effects.spawn('dtnRing', { x: F.x, y: F.y - 6, r0: 10, r1: 58, w: 4, squash: 0.3, red: dtnRed(F), life: 0.26 });
  }
};
FXP.moves['land.destiny'] = (F, view, e) => {
  if ((e.v || 0) > 900) Effects.spawn('dtnFloorAnkh', { x: F.x, red: dtnRed(F), size: 30 });
};
FXP.moves['dash.destiny'] = (F) => { dtnSand(F.x, -3, 8, F.face > 0 ? 180 : 0, 300, 50, dtnRed(F)); };
// correndo, cada passada deixa uma ankh no chão; no sangue, gotas. A entrada e a vitória têm o sol nascendo atrás
FXP.moves['frame.destiny'] = (F, view) => {
  const ex = view.extra;
  if (!ex || G.M.hitstop > 0) return;
  if (F.st === 'run' && (ex.printT = (ex.printT || 0) + 1) % 11 === 0) Effects.spawn('dtnFloorAnkh', { x: F.x, red: F.dtnRedT > 0, size: 15, life: 0.8 });
  if (F.dtnRedT > 0 && ex.t % 8 === 0) {
    const S = view.S;
    Particles.burst(PT.BLOOD, S.hF[0], S.hF[1], 1, { dir: 90, spread: 30, speed: 40, size: 4, life: 0.5, grav: 1300, rgb: [190, 16, 36] });
    Particles.burst(PT.SMOKE, S.hip[0], S.hip[1], 1, { dir: -90, spread: 60, speed: 60, size: 22, life: 0.5, alpha: 0.24, grow: 1.4, rgb: [40, 6, 10], w: 40, h: 90 });
  }
  if ((F.st === 'intro' || F.st === 'victory') && F.sf === 80) Effects.spawn('dtnRiseSun', { F, x: F.x, y: F.y - 150, red: F.dtnRedT > 0 });
};
