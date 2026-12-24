// Receitas de efeitos compostos: impactos por elemento, bloqueio, aparo, quebra de guarda,
// quiques, quedas, poeira de movimento e efeitos dos golpes especiais.
'use strict';

const DUST_RGB = [118, 118, 118];
const BLOOD_RGB = [186, 12, 30];
const ICE_RGB = '140,225,255';
const STORM_RGB = '255,215,90';

function sparks(x, y, n, rgb, dir, speed = 700, spread = 130) {
  Particles.burst(PT.SPARK, x, y, n, { dir: dir > 0 ? 0 : 180, spread, speed, size: 2.6, life: 0.36, drag: 5, grav: 900, rgb });
}
// cor de sangue com variação (arterial mais vivo, venoso mais escuro)
function bloodRGB() {
  const k = Math.random();
  return [(150 + k * 55) | 0, (4 + k * 14) | 0, (18 + k * 16) | 0];
}
// alvo sem sangue (look.bloodless: barro, pedra, metal): enquanto o efeito de um golpe nele roda, é a cor [r, g, b]
// das lascas e do pó que substituem o sangue; null no resto do tempo (fxBloodlessFor, em src/fx/present.js)
let FX_BLOODLESS = null;
// spray realista em camadas: névoa fina e rápida, gotas, gotas grandes (que viram poças) e,
// nos golpes fortes, um jato estreito na direção do golpe
function bloodSpray(x, y, n, dir, speed = 480, spread = 70) {
  if (FX_BLOODLESS) { chipSpray(x, y, n, dir, speed, spread, FX_BLOODLESS); return; }
  const base = (dir > 0 ? -15 : 195) * DEG, sp = spread * DEG;
  const emit = (count, o) => {
    for (let k = 0; k < count; k++) {
      const a = base + (Math.random() - 0.5) * sp * (o.spread || 1);
      const v = speed * o.v * (0.35 + Math.random() * 0.65);
      Particles.spawn(PT.BLOOD, x + (Math.random() - 0.5) * 8, y + (Math.random() - 0.5) * 8,
        Math.cos(a) * v, Math.sin(a) * v - (o.rise || 0),
        { life: o.life, size: o.size * (0.6 + Math.random() * 0.8), drag: o.drag, grav: o.grav, rgb: bloodRGB() });
    }
  };
  emit(Math.round(n * 1.6), { v: 1.35, size: 1.7, life: 0.9, drag: 2.6, grav: 1100 });         // névoa
  emit(n, { v: 1, size: 3.6, life: 3, drag: 0.45, grav: 1550 });                              // gotas
  emit(Math.max(1, Math.round(n / 4)), { v: 0.6, size: 6.2, life: 3, drag: 0.3, grav: 1750, spread: 0.6 }); // gotas grandes
  if (n >= 6) emit(Math.round(n / 2), { v: 1.7, size: 2.6, life: 2.4, drag: 0.6, grav: 1350, spread: 0.18 }); // jato
}
// o lugar do sangue num alvo sem sangue: lascas que quicam e um pó na cor do material
function chipSpray(x, y, n, dir, speed, spread, rgb) {
  const d = dir > 0 ? -15 : 195;
  Particles.burst(PT.SHARD, x, y, Math.max(2, Math.round(n * 1.2)), { dir: d, spread: spread + 40, speed: speed * 0.9, size: 5, life: 1.1, drag: 0.4, grav: 1450, spin: 24, w: 9, h: 7, rgb });
  Particles.burst(PT.DUST, x, y, Math.max(2, Math.round(n * 0.8)), { dir: d, spread: spread + 60, speed: speed * 0.35, size: 14, life: 0.7, alpha: 0.4, grow: 1.6, drag: 3, rgb });
}
function shards(x, y, n, dir, speed = 560, spread = 130, size = 8) {
  Particles.burst(PT.SHARD, x, y, n, { dir, spread, speed, size, life: 1.1, drag: 0.4, grav: 1350, spin: 26, w: 12, h: 10 });
}
function frostPuff(x, y, n, size = 16) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 360, speed: 220, size, life: 0.6, alpha: 0.5, grow: 1.6, drag: 3.5, rgb: [225, 246, 255] });
}

const FXP = {
  landDust(x, v) {
    const big = clamp(v / 1300, 0.5, 1.4);
    for (const dir of [180, 0]) {
      Particles.burst(PT.DUST, x, -2, Math.round(5 * big), { dir, spread: 36, speed: 260 * big, size: 13 * big, flat: 0.25, rise: 12, life: 0.65, alpha: 0.34, grow: 1.5, drag: 3.2, rgb: DUST_RGB });
    }
  },
  jumpDust(x, y, n) {
    if (n === 1) Particles.burst(PT.DUST, x, -2, 6, { dir: -90, spread: 160, speed: 180, size: 11, flat: 0.3, rise: 10, life: 0.5, alpha: 0.3, grow: 1.4, drag: 3, rgb: DUST_RGB });
    else {
      Particles.burst(PT.DUST, x, y - 10, 7, { dir: 90, spread: 140, speed: 220, size: 10, life: 0.4, alpha: 0.32, grow: 1.6, drag: 4, rgb: [235, 235, 240] });
      Effects.spawn('ring', { p: [x, y - 6], r0: 8, r1: 60, squash: 0.25, w: 3, color: '255,255,255', life: 0.25, alpha: 0.6 });
    }
  },
  dashDust(x, dir) {
    Particles.burst(PT.DUST, x - dir * 20, -2, 8, { dir: dir > 0 ? 180 : 0, spread: 30, speed: 340, size: 13, flat: 0.25, rise: 14, life: 0.55, alpha: 0.32, grow: 1.6, drag: 3.6, rgb: DUST_RGB });
    Decals.skid(x - dir * 10, 50, -dir);
  },
  // eventos de locomoção com assinatura de cada classe (pulo, pouso, dash, parede)
  charFx(type, F, view, e) {
    const fn = FXP.moves[type + '.' + F.char];
    if (fn) fn(F, view, e);
  },
  // dash no ar: anel de ar comprimido atrás e poeira fina (cada classe soma o próprio efeito)
  airDash(F, view, dx) {
    const S = view.S, x = S.hip[0] - dx * 30, y = S.hip[1];
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90, squash: 0.55, w: 4, color: '255,255,255', life: 0.25, alpha: 0.7 });
    Particles.burst(PT.DUST, x, y, 7, { dir: dx > 0 ? 180 : 0, spread: 50, speed: 260, size: 12, life: 0.4, alpha: 0.28, grow: 1.5, drag: 4, rgb: [235, 235, 240] });
    if (FXP.moves['airdash.' + F.char]) FXP.moves['airdash.' + F.char](F, view, dx);
  },
  // poeira e lascas na face da parede (agarrar, deslizar, pular)
  wallDust(side, y, k = 1) {
    const x = side * WALL_FACE;
    Particles.burst(PT.DUST, x - side * 6, y, Math.round(6 * k), { dir: side > 0 ? 180 : 0, spread: 80, speed: 200 * k, size: 12, life: 0.5, alpha: 0.32, grow: 1.5, drag: 3.4, rgb: DUST_RGB });
    if (k > 1) Particles.burst(PT.DEBRIS, x - side * 4, y, 5, { dir: side > 0 ? 180 : 0, spread: 70, speed: 380, size: 4, life: 1, drag: 0.5, grav: 1500, spin: 12, rgb: [90, 90, 96] });
  },
  skid(x, face) {
    Particles.burst(PT.DUST, x + face * 26, -2, 6, { dir: face > 0 ? 0 : 180, spread: 40, speed: 220, size: 10, flat: 0.25, rise: 8, life: 0.45, alpha: 0.3, grow: 1.4, drag: 4, rgb: DUST_RGB });
    Decals.skid(x, 70, face);
  },

  hitTypes: {},   // impactos extras registrados pelos personagens
  moves: {},      // eventos de golpe extras registrados pelos personagens
  events: {},     // tipos de evento novos da simulação (ex.: 'seal')

  // ---------- impactos por elemento ----------
  hit(type, x, y, dir, big, dmg) {
    if (FXP.hitTypes[type]) { FXP.hitTypes[type](x, y, dir, big, dmg); return; }
    const k = 1 + big * 0.45;
    const blood = Math.round(2 + dmg / (type.startsWith('ice') ? 18 : 11));
    switch (type) {
      case 'ice': case 'iceBig': case 'iceHuge': case 'iceUp': {
        const s = type === 'iceHuge' ? 1.6 : type === 'iceBig' ? 1.25 : 1;
        Effects.spawn('impact', { p: [x, y], size: 46 * s * k, color: ICE_RGB, spikes: 10, life: 0.2 });
        shards(x, y, Math.round(9 * s * k), type === 'iceUp' ? -90 : (dir > 0 ? -25 : 205), 520 * s, 120, 8 * s);
        Effects.spawn('ring', { p: [x, y], r0: 8, r1: 92 * s * k, w: 5, color: '200,245,255', life: 0.3, squash: type === 'iceUp' ? 0.35 : 1 });
        sparks(x, y, 10, [225, 250, 255], dir, 650 * s);
        frostPuff(x, y, Math.round(5 * s));
        bloodSpray(x, y, Math.max(1, Math.round(blood * 0.5)), dir);
        if (s > 1) Decals.frost(x, 90 * s);
        break;
      }
      case 'iceSlash':
        Effects.spawn('slash', { p: [x, y], r: 80, face: dir, a0: -80, a1: 60, color: '215,248,255', life: 0.2 });
        Effects.spawn('impact', { p: [x, y], size: 40 * k, color: ICE_RGB, spikes: 8, life: 0.18 });
        shards(x, y, 8, dir > 0 ? -20 : 200, 520, 100, 7);
        bloodSpray(x, y, blood, dir, 520);
        break;
      case 'pierce':
        Effects.spawn('impact', { p: [x, y], size: 42 * k, color: '255,255,255', spikes: 9, dir: dir > 0 ? 0 : 180, spread: 70, life: 0.18 });
        sparks(x, y, 12, [255, 240, 200], dir, 820, 50);
        bloodSpray(x, y, blood + 2, dir, 620, 40);
        break;
      case 'slash':
        Effects.spawn('slash', { p: [x, y], r: 86, face: dir, a0: -100, a1: 40, life: 0.2 });
        Effects.spawn('impact', { p: [x, y], size: 38 * k, spikes: 8, life: 0.16 });
        sparks(x, y, 10, [255, 245, 220], dir, 700);
        bloodSpray(x, y, blood + 2, dir, 540, 90);
        break;
      case 'storm': case 'stormBig': case 'stormHuge': {
        const s = type === 'stormHuge' ? 1.6 : type === 'stormBig' ? 1.3 : 1;
        Effects.spawn('impact', { p: [x, y], size: 50 * s * k, color: STORM_RGB, spikes: 11, life: 0.2 });
        sparks(x, y, Math.round(16 * s), [255, 232, 120], dir, 820 * s, 150);
        Effects.spawn('ring', { p: [x, y], r0: 8, r1: 100 * s * k, w: 5, color: '255,240,170', life: 0.28 });
        const nb = Math.round(3 * s);
        for (let i = 0; i < nb; i++) {
          const a = ((dir > 0 ? 0 : 180) + (i - (nb - 1) / 2) * 45) * DEG;
          Effects.spawn('stmBolt', { a: [x, y], b: [x + Math.cos(a) * 95 * s, y + Math.sin(a) * 95 * s], life: 0.16, w: 0.6, branches: 1 });
        }
        bloodSpray(x, y, Math.max(1, Math.round(blood * 0.6)), dir);
        if (type === 'stormHuge') { Effects.spawn('stmSky', { p: [x, 0], life: 0.32, w: 2 }); Decals.scorch(x, 110); }
        break;
      }
      default:
        Effects.spawn('impact', { p: [x, y], size: (40 + 14 * big) * k, spikes: 9, life: 0.2 });
        sparks(x, y, 9, [255, 240, 190], dir, 640);
        if (big) Effects.spawn('ring', { p: [x, y], r0: 8, r1: 80 * k, w: 4, life: 0.26 });
        bloodSpray(x, y, blood, dir);
    }
  },

  block(x, y, dir, dmg) {
    const s = clamp(dmg / 60, 0.6, 1.6);
    Effects.spawn('impact', { p: [x, y], size: 34 * s, spikes: 7, life: 0.15, color: '255,250,220' });
    sparks(x, y, Math.round(12 * s), [255, 236, 160], -dir, 760 * s, 100);
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 50 * s, w: 4, life: 0.2, color: '255,255,255' });
  },
  parry(x, y) {
    Effects.spawn('impact', { p: [x, y], size: 92, spikes: 16, life: 0.3, color: '170,235,255', spikeColor: '235,250,255' });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 170, w: 7, life: 0.35, color: '255,255,255' });
    Effects.spawn('ring', { p: [x, y], r0: 4, r1: 110, w: 4, life: 0.45, color: '140,220,255' });
    Particles.burst(PT.SPARK, x, y, 32, { spread: 360, speed: 900, size: 3, life: 0.45, drag: 4.5, grav: 500, rgb: [235, 250, 255] });
    Particles.burst(PT.GLOW, x, y, 6, { spread: 360, speed: 120, size: 26, life: 0.35, drag: 4, alpha: 0.8, rgb: [150, 220, 255] });
    Effects.spawn('popText', { p: [x, y - 70], text: 'APARO!', color: '170,235,255', size: 46, life: 0.9 });
  },
  guardBreak(x, y) {
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 200, w: 8, life: 0.4, color: '255,255,255' });
    Effects.spawn('impact', { p: [x, y], size: 80, spikes: 14, life: 0.26, color: '255,200,140' });
    shards(x, y, 22, -90, 640, 240, 7);
    Effects.spawn('popText', { p: [x, y - 80], text: 'GUARDA QUEBRADA!', color: '255,170,90', size: 40, life: 1.1 });
  },
  armor(x, y) {
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 90, w: 6, life: 0.24, color: '255,150,70' });
    Particles.burst(PT.EMBER, x, y, 10, { spread: 360, speed: 300, size: 4, life: 0.5, drag: 3, alpha: 1, rgb: [255, 150, 60] });
  },
  wallBounce(side, y) {
    const x = side * WALL_FACE;
    Effects.spawn('wallCrack', { p: [x, y], side, life: 2.4 });
    Particles.burst(PT.DEBRIS, x, y, 12, { dir: side > 0 ? 180 : 0, spread: 90, speed: 520, size: 6, life: 1.4, drag: 0.4, grav: 1500, spin: 14, rgb: [96, 96, 100] });
    Particles.burst(PT.DUST, x, y, 10, { dir: side > 0 ? 180 : 0, spread: 120, speed: 260, size: 20, life: 0.7, alpha: 0.4, grow: 1.6, drag: 3, rgb: DUST_RGB });
  },
  groundBounce(x, v) {
    Decals.crack(x, 70, 8, 4);
    Effects.spawn('ring', { p: [x, 0], r0: 10, r1: 170, squash: 0.18, w: 6, life: 0.4, color: '255,255,255' });
    Particles.burst(PT.DEBRIS, x, -4, 10, { dir: -90, spread: 120, speed: 500, size: 6, life: 1.3, drag: 0.4, grav: 1500, spin: 14, rgb: [96, 96, 100] });
    FXP.landDust(x, v + 600);
  },
  knockdown(x, v) {
    FXP.landDust(x, v + 300);
    if (v > 900) Decals.crack(x, 50, 6, 2);
  },

  // ---------- eventos dos golpes especiais ----------
  move(name, F, view) {
    const S = view.S, face = F.face;
    switch (name) {
      case 'frostBurst':
        for (const h of [S.hF, S.hB]) { frostPuff(h[0], h[1], 4, 13); shards(h[0], h[1], 4, face > 0 ? -10 : 190, 380, 90, 6); }
        Effects.spawn('ring', { p: S.hF.slice(), r0: 6, r1: 70, w: 4, color: '200,245,255', life: 0.25 });
        break;
      case 'iceGather':
        Effects.spawn('charge', { follow: () => view.S.hF, life: 0.35, r: 90, n: 18, color: '200,245,255' });
        break;
      case 'iceShot':
        frostPuff(S.hF[0] + face * 20, S.hF[1], 5, 14);
        break;
      case 'swordForm':
        Effects.spawn('charge', { follow: () => view.S.hF, life: 0.3, r: 80, n: 16, color: '220,250,255' });
        break;
      case 'swordBreak':
        if (S.swTip) shards((S.swTip[0] + S.swBase[0]) / 2, (S.swTip[1] + S.swBase[1]) / 2, 12, -90, 420, 260, 6);
        break;
      case 'stompFrost':
        Effects.spawn('ring', { p: [F.x + face * 40, 0], r0: 20, r1: 230, squash: 0.16, w: 6, color: '170,235,255', life: 0.45 });
        Decals.frost(F.x + face * 80, 150);
        frostPuff(F.x + face * 40, -6, 8, 18);
        break;
      case 'groundSlamIce':
        Decals.crack(F.x + face * 50, 60, 7, 3);
        Effects.spawn('ring', { p: [F.x + face * 50, 0], r0: 10, r1: 150, squash: 0.18, w: 5, color: '200,245,255', life: 0.35 });
        shards(F.x + face * 50, -4, 8, -90, 420, 140, 6);
        break;
      case 'iceRise':
        shards(F.x, -6, 10, -90, 520, 70, 7);
        frostPuff(F.x, -6, 6);
        break;
      case 'spearSlam': {
        const tip = S.tip;
        const landed = F.st === 'land' && F.y >= -1;
        // O corpo 3.0 pode continuar com a arma no ar quando a janela ativa começa.
        // A descarga acompanha a ponta; a rachadura só aparece no contato ou pouso.
        if (tip) Effects.spawn('stmBolt', { a: tip.slice(), b: [tip[0] + face * 38, tip[1] - 32], life: 0.16, w: 0.6, branches: 1 });
        if (!landed && (!tip || tip[1] < -28)) return false;
        const gx = landed ? F.x : tip[0];
        Particles.burst(PT.SPARK, gx, -4, 20, { dir: -90, spread: 160, speed: 700, size: 2.6, life: 0.45, drag: 4, grav: 900, rgb: [255, 236, 140] });
        Decals.crack(gx, 60, 6, 2);
        Effects.spawn('ring', { p: [gx, 0], r0: 10, r1: 190, squash: 0.16, w: 5, color: '255,240,160', life: 0.4 });
        Effects.spawn('stmBolt', { a: [gx, -4], b: [gx + face * 120, -10], life: 0.2, w: 0.7, branches: 2 });
        break;
      }
      case 'twirlWind':
        Effects.spawn('wind', { follow: () => view.S.hF, r: 120, squash: 0.95, n: 7, spin: 14, life: 0.5, alpha: 0.75, w: 3 });
        break;
      case 'lightningDash':
        Effects.spawn('speedlines', { dir: -face, life: 0.3, alpha: 0.5 });
        Effects.spawn('stmBolt', { a: [F.x - face * 40, F.y - 100], b: [F.x + face * 360, F.y - 110], life: 0.3, w: 1.1, branches: 4, grow: 0.08 });
        break;
      case 'spearPlant':
        FXP.landDust(F.x + face * 60, 700);
        break;
      case 'skyCall':
        Effects.spawn('charge', { follow: () => view.S.tip || view.S.hF, life: 0.45, r: 130, n: 22, color: '255,235,140' });
        StageFX.flash = Math.max(StageFX.flash, 0.3);
        break;
      case 'zapCast':
        Effects.spawn('stmBolt', { a: S.hF.slice(), b: [S.hF[0] + face * 90, S.hF[1] + 60], life: 0.15, w: 0.6, branches: 1 });
        break;
      default:
        if (FXP.moves[name]) return FXP.moves[name](F, view);
        break;
    }
  },
};

// rachadura vertical na borda da arena (quique na parede)
FXD.wallCrack = {
  layer: 'back', life: 2.4,
  draw(ctx, e, age) {
    const [x, y] = e.p;
    const k = Ease.o(Math.min(1, age / 0.1));
    const fade = Math.min(1, (e.life - age) / 0.8);
    const rr = rng(e.seed);
    ctx.strokeStyle = `rgba(60,60,66,${0.85 * fade})`;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * TAU + rr() * 0.5;
      const L = (40 + rr() * 70) * k;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y);
      let px = x, py = y;
      for (let j = 1; j <= 4; j++) {
        const a2 = ang + (rr() - 0.5) * 0.7;
        px = x + Math.cos(a2) * L * j / 4 * 0.25; py = y + Math.sin(a2) * L * j / 4;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    void e.side;
  },
};

// poça de sangue crescendo sob um corpo caído; no fim fica gravada no chão
FXD.bloodPool = {
  layer: 'back', life: 3.6,
  step(e, age) { if (!e.baked && age >= e.life - 0.06) { e.baked = true; Decals.pool(e.p[0], e.w); } },
  draw(ctx, e, age) {
    const k = Ease.o(clamp((age - (e.delay || 0)) / (e.life - (e.delay || 0)), 0, 1)), w = e.w * k;
    if (w < 1.5) return;
    const x = e.p[0];
    ctx.fillStyle = 'rgba(105,2,12,0.92)';
    ctx.beginPath(); ctx.ellipse(x, 2, w, w * 0.07 + 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(150,8,22,0.9)';
    ctx.beginPath(); ctx.ellipse(x - w * 0.08, 1.6, w * 0.78, w * 0.05 + 1.4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,140,150,0.16)';
    ctx.beginPath(); ctx.ellipse(x - w * 0.25, 1.1, w * 0.3, w * 0.015 + 0.6, 0, 0, TAU); ctx.fill();
  },
};
