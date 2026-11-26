// Samael / Lúcifer — as 10 peças FXD únicas e sólidas dos 10 combos fluidos (adaptam-se a Samael Ouro/Branco e Lúcifer Fogo Carmesim!):
//   1. LC  smlChoirBlade      — Três alabardas celestes/infernais cruzando em tríade
//   2. LCF smlGoldenCarpet    — Tapete aristocrático carmesim-e-ouro / passarela de magma com candelabros
//   3. LCD smlMorningstarSeal — Selo solar da Estrela da Manhã / pentagrama de fogo descendo sobre o rival
//   4. LCU smlJacobLadder     — Escada monumental de mármore e ouro / degraus de obsidiana em chamas
//   5. LCB smlChandelierSpin  — Lustre de cristal de gala / roda de enxofre girando na valsa
//   6. KC  smlWingTempest     — Asas colossais alternando rajadas de plumas/labaredas
//   7. KCF smlHellChariot     — Roda flamejante de carruagem da Estrela da Manhã avançando
//   8. KCD smlThronePillar    — Pedestal do Trono de mármore/obsidiana que estilhaça sob o calcanhar
//   9. KCU smlSeraphGeyser    — Coluna espiral de plumas douradas / chamas carmesim içando os dois
//  10. KCB smlEclipseRing     — Grande anel de eclipse solar girando 180° na passagem pelas costas
'use strict';

Object.assign(MVFX_SFX, {
  smlComboLC: ['smlChoir', 0.55], smlLCBeat: ['smlLightS', 0.65],
  smlComboLCF: ['smlBell', 0.55], smlComboLCD: ['smlChoir', 0.6],
  smlComboLCU: ['smlWingS', 0.72], smlComboLCB: ['smlBell', 0.62],
  smlComboKC: ['smlWingS', 0.68], smlComboKCF: ['smlFireS', 0.62],
  smlComboKCD: ['smlPillar', 0.58], smlComboKCU: ['smlWingS', 0.72],
  smlComboKCB: ['smlBell', 0.64], smlComboFinFx: ['smlLightB', 0.85],
});

const smlComboFoe = (env, e) => (env.M && env.M.fighters ? env.M.fighters[1 - e.slot] : null);
const smlInCombo = (env, e, id) => {
  const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
  return !!(F && F.st === 'attack' && F.mv === id);
};

function smlComboFade(e, age, env, id, tail = 0.22) {
  if (e.endT === undefined && !smlInCombo(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? Math.min(1, age / 0.07) : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// ==================== 1. LC: TRÍADE DE ALABARDAS DA ESTRELA DA MANHÃ ====================
FXD.smlChoirBlade = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'LC', 0.22), f = F.face || 1, demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.22);
    const mf = F.mv === 'LC' ? F.mf : 30;
    const count = mf >= 20 ? 3 : mf >= 10 ? 2 : 1;

    ctx.save();
    ctx.globalAlpha = k;
    const angs = [-0.58 * f, 0.58 * f, 0];
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.translate(x + angs[i] * -42, -125);
      ctx.rotate(angs[i]);
      smlFill(ctx, [[-6, -130], [6, -130], [9, 60], [0, 118], [-9, 60]], pal.spell, pal.ink, 2.8);
      smlFill(ctx, [[-2.5, -110], [2.5, -110], [3, 60], [0, 96], [-3, 60]], pal.spellHi, null);
      smlDrawStar(ctx, 0, -118, 16, env.time * 3 + i, pal.spellHi, pal.ink);
      ctx.restore();
    }
    ctx.restore();
  },
};

// ==================== 2. LCF: TAPETE DE GALA & CANDELABROS / PASSARELA DE MAGMA ====================
FXD.smlGoldenCarpet = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'LCF', 0.22), f = F.face || 1, demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const x0 = e.x0 === undefined ? (e.x0 = F.x - f * 24) : e.x0;
    const x1 = D.x + f * 64;

    ctx.save();
    ctx.globalAlpha = k;
    // Tapete real carmesim com borda dourada (ou rio de magma incandescente em Lúcifer)
    smlFill(ctx, [[x0, 2], [x1, 2], [x1 + f * 18, -14], [x0 - f * 10, -14]], demon ? '#c41820' : '#8f1224', pal.ink, 2.8);
    ctx.strokeStyle = pal.spell; ctx.lineWidth = 3.2;
    poly(ctx, [[x0, -6], [x1 + f * 8, -6]]); ctx.stroke();

    // Três candelabros aristocráticos dourados (ou tochas de enxofre) erguendo-se ao longo da investida
    for (let i = 0; i < 3; i++) {
      const cx = lerp(x0, x1, (i + 0.5) / 3);
      smlFill(ctx, [[cx - 5, 0], [cx + 5, 0], [cx + 3, -95], [cx - 3, -95]], demon ? '#2b060c' : pal.gold, pal.ink, 2.2);
      smlFill(ctx, [[cx - 22, -92], [cx + 22, -92], [cx + 18, -100], [cx - 18, -100]], pal.spell, pal.ink, 2.0);
      smlDrawStar(ctx, cx, -112, 12, env.time * 4 + i, pal.spellHi, pal.ink);
    }
    ctx.restore();
  },
};

// ==================== 3. LCD: SELO SOLAR DA ESTRELA DA MANHÃ ====================
FXD.smlMorningstarSeal = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'LCD', 0.24), demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.24);
    const mf = F.mv === 'LCD' ? F.mf : 30;
    const ySeal = mf >= 26 ? -18 : mf >= 18 ? lerp(-140, -90, clamp((mf - 18) / 5, 0, 1)) : lerp(-240, -140, Ease.o(clamp(age / 0.16, 0, 1)));

    ctx.save();
    ctx.globalAlpha = k;
    // Selo no chão
    ctx.save();
    ctx.translate(x, -2); ctx.scale(1, 0.26);
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 9; circle(ctx, 0, 0, 88); ctx.stroke();
    ctx.strokeStyle = pal.spell; ctx.lineWidth = 4.5; circle(ctx, 0, 0, 88); ctx.stroke();
    ctx.restore();
    // Grande disco estrelado descendo para selar o rival
    ctx.save();
    ctx.translate(x, ySeal); ctx.scale(1, 0.34);
    ctx.fillStyle = demon ? 'rgba(130,12,20,0.86)' : 'rgba(255,244,205,0.88)';
    circle(ctx, 0, 0, 76); ctx.fill();
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 6; circle(ctx, 0, 0, 76); ctx.stroke();
    ctx.strokeStyle = pal.spell; ctx.lineWidth = 3.2; circle(ctx, 0, 0, 76); ctx.stroke();
    smlDrawStar(ctx, 0, 0, 62, env.time * 2.5, pal.spell, pal.ink, pal.spellHi);
    ctx.restore();
    ctx.restore();
  },
};

// ==================== 4. LCU: ESCADA DO PARAÍSO / DEGRAUS DA GEENA ====================
FXD.smlJacobLadder = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'LCU', 0.24), demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const up = Ease.o(clamp(age / 0.14, 0, 1));
    const x = e.x === undefined ? (e.x = (F.x + D.x) / 2) : lerp(e.x, (F.x + D.x) / 2, 0.12);
    const H = 410 * up;

    ctx.save();
    ctx.globalAlpha = k;
    // Duas colunas laterais de luz / obsidiana
    for (const sgnX of [-1, 1]) {
      const px = x + sgnX * 68;
      smlFill(ctx, [[px - 10, 2], [px + 10, 2], [px + 7, -H], [px - 7, -H]], demon ? '#2b060c' : '#f4efe6', pal.ink, 2.8);
      ctx.strokeStyle = pal.spell; ctx.lineWidth = 2.4;
      poly(ctx, [[px, 0], [px, -H]]); ctx.stroke();
    }
    // 7 degraus luminosos subindo até o céu
    for (let i = 1; i <= 7; i++) {
      const u = i / 7, y = -H * u, w = lerp(74, 58, u);
      smlFill(ctx, [[x - w, y - 6], [x + w, y - 6], [x + w, y + 6], [x - w, y + 6]], pal.spell, pal.ink, 2.4);
      ctx.strokeStyle = pal.spellHi; ctx.lineWidth = 2.0;
      poly(ctx, [[x - w + 8, y], [x + w - 8, y]]); ctx.stroke();
    }
    ctx.restore();
  },
};

// ==================== 5. LCB: LUSTRE DE CRISTAL DE GALA / RODA DE ENXOFRE ====================
FXD.smlChandelierSpin = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'LCB', 0.24), demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const x = e.x === undefined ? (e.x = (F.x + D.x) / 2) : e.x;
    const cy = -112, R = 82 * Ease.o(clamp(age / 0.1, 0, 1));

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(x, cy);
    ctx.rotate(env.time * 7 * (e.dir || 1));
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 9; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = pal.spell; ctx.lineWidth = 4.6; circle(ctx, 0, 0, R); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      ctx.strokeStyle = pal.spellHi; ctx.lineWidth = 2.4;
      poly(ctx, [[0, 0], [Math.cos(a) * R, Math.sin(a) * R]]); ctx.stroke();
      smlDrawStar(ctx, Math.cos(a) * R, Math.sin(a) * R, 13, a, pal.spellHi, pal.ink);
    }
    smlDrawStar(ctx, 0, 0, 22, 0, pal.spell, pal.ink, '#ffffff');
    ctx.restore();
  },
};

// ==================== 6. KC: TEMPESTADE DE ASAS GIGANTES ====================
FXD.smlWingTempest = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = smlComboFade(e, age, env, 'KC', 0.22), f = F.face || 1, demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const mf = F.mv === 'KC' ? F.mf : 28;
    const phase = Math.sin(mf * 0.7);

    ctx.save();
    ctx.globalAlpha = k * 0.92;
    for (let s = 0; s < 2; s++) {
      const sy = -115 + (s === 0 ? -24 : 24) * phase;
      const sx = F.x + f * (56 + s * 28);
      for (let i = 0; i < 4; i++) {
        const a = (f > 0 ? 0 : Math.PI) + (i - 1.5) * 0.24 + (s ? 0.14 : -0.14);
        smlDrawFeatherShape(ctx, sx, sy, 68 + i * 10, 12, a, pal, demon ? '#ff521c' : '#ffffff', pal.ink);
      }
    }
    ctx.restore();
  },
};

// ==================== 7. KCF: CARRUAGEM DA ESTRELA DA MANHÃ ====================
FXD.smlHellChariot = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = smlComboFade(e, age, env, 'KCF', 0.24), f = F.face || 1, demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const cx = F.x + f * 58, cy = -52, R = 48;

    ctx.save();
    ctx.globalAlpha = k;
    // Roda de carruagem celestial/infernal girando veloz
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(env.time * 16 * f);
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 10; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = pal.spell; ctx.lineWidth = 5.2; circle(ctx, 0, 0, R); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      ctx.strokeStyle = pal.spellHi; ctx.lineWidth = 3;
      poly(ctx, [[0, 0], [Math.cos(a) * R, Math.sin(a) * R]]); ctx.stroke();
    }
    smlDrawStar(ctx, 0, 0, 16, 0, pal.spellHi, pal.ink);
    ctx.restore();
    // Cauda de luz / fogo atrás da roda
    smlFill(ctx, [[cx - f * 18, cy - 34], [cx - f * 145, cy - 10], [cx - f * 130, 0], [cx - f * 10, 0]], pal.spell, pal.ink, 2.4);
    ctx.restore();
  },
};

// ==================== 8. KCD: PEDESTAL DO TRONO QUE ESTILHAÇA ====================
FXD.smlThronePillar = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'KCD', 0.24), demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const x = e.x === undefined ? (e.x = D.x) : lerp(e.x, D.x, 0.16);
    const mf = F.mv === 'KCD' ? F.mf : 26;

    ctx.save();
    ctx.globalAlpha = k;
    if (mf < 22) {
      smlFill(ctx, [[x - 66, 2], [x + 66, 2], [x + 56, -48], [x - 56, -48]], demon ? '#2b060c' : '#efeae0', pal.ink, 3.2);
      smlFill(ctx, [[x - 48, -46], [x + 48, -46], [x + 42, -56], [x - 42, -56]], pal.spell, pal.ink, 2.2);
      smlDrawStar(ctx, x, -24, 15, 0, pal.spellHi, pal.ink);
    } else {
      const sh = Ease.o(clamp((mf - 22) / 12, 0, 1));
      for (let i = 0; i < 6; i++) {
        const sgnX = i % 2 ? 1 : -1, tier = Math.floor(i / 2);
        const bx = x + sgnX * (26 + tier * 24 + sh * (56 + tier * 34));
        const by = -18 - Math.sin(Math.PI * sh) * (48 + tier * 26);
        ctx.save(); ctx.translate(bx, by); ctx.rotate(sgnX * sh * (1.2 + tier * 0.5));
        smlFill(ctx, [[-14, -10], [12, -12], [16, 8], [-10, 12]], i < 2 ? pal.spell : (demon ? '#3b0910' : '#efeae0'), pal.ink, 2.4);
        ctx.restore();
      }
    }
    ctx.restore();
  },
};

// ==================== 9. KCU: GÊISER ESPIRAL DE SERAFIM ====================
FXD.smlSeraphGeyser = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'KCU', 0.24), demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const x = (F.x + D.x) / 2, H = Math.max(280, -Math.min(F.y, D.y) + 120);

    ctx.save();
    ctx.globalAlpha = k * 0.92;
    const L = [], R = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, y = -u * H, sw = Math.sin(u * 9 - env.time * 16) * 18;
      const w = lerp(52, 24, u);
      L.push([x - w + sw, y]); R.push([x + w + sw, y]);
    }
    smlFill(ctx, L.concat([[x, -H - 28]], R.reverse()), pal.spell, pal.ink, 2.8);
    ctx.strokeStyle = pal.spellHi; ctx.lineWidth = 5;
    poly(ctx, [[x, -8], [x + Math.sin(env.time * 14) * 12, -H * 0.55], [x, -H * 0.92]]); ctx.stroke();
    ctx.restore();
  },
};

// ==================== 10. KCB: ANEL DE ECLIPSE SOLAR ====================
FXD.smlEclipseRing = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = smlComboFoe(env, e);
    if (!F || !D) return;
    const k = smlComboFade(e, age, env, 'KCB', 0.22), demon = smlIsDemon(F), pal = smlPal(demon ? 1 : 0);
    const mf = F.mv === 'KCB' ? F.mf : 28;
    const rot = Ease.io(clamp((mf - 5) / 14, 0, 1)) * Math.PI * (e.dir || 1);

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(D.x, D.y - 96);
    ctx.rotate(rot);
    ctx.fillStyle = demon ? '#180306' : '#16141f';
    circle(ctx, 0, 0, 56); ctx.fill();
    ctx.strokeStyle = pal.spell; ctx.lineWidth = 7;
    circle(ctx, 0, 0, 62); ctx.stroke();
    ctx.strokeStyle = pal.spellHi; ctx.lineWidth = 2.6;
    circle(ctx, 0, 0, 74); ctx.stroke();
    smlDrawStar(ctx, 64, 0, 18, rot, pal.spellHi, pal.ink);
    smlDrawStar(ctx, -64, 0, 18, -rot, pal.spellHi, pal.ink);
    ctx.restore();
  },
};

// ==================== GATILHOS MVFX DOS 10 COMBOS FLUIDOS ====================
function smlFinisherImpact(F, view) {
  const O = typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null;
  const p = O ? [O.x, O.y - 94] : [F.x + F.face * 100, F.y - 94];
  const demon = smlIsDemon(F);
  Effects.spawn('smlFloorRing', { x: p[0], r1: 210, w: 9, demon });
  Effects.spawn('smlStarBurst', { x: p[0], y: p[1], r: 74, demon });
  Effects.spawn('smlFeathers', { x: p[0], y: p[1], n: 18, spread: 360, speed: 560, demon });
  Decals.crack(p[0], 64, 6, 3);
  for (const cl of (view && view.cloths) || []) if (cl.ready) clothGust(cl, F.face * 850, -380);
  if (smlK4()) {
    Kairos.wave(p[0], -24, { amp: 24, r: 340, life: 0.34 });
    Kairos.impactFrame(2, demon ? { ink: [18, 2, 5], paper: [255, 86, 48] } : { ink: [22, 16, 28], paper: [255, 246, 210] });
  }
  Camera.shake(11, 0.28);
}

Object.assign(FXP.moves, {
  smlComboLC(F) { Effects.spawn('smlChoirBlade', { slot: F.slot }); },
  smlLCBeat(F, view, e) {
    const step = (e && e.o && e.o.step) || 1;
    const O = typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null;
    const p = O ? [O.x, O.y - 94] : [F.x + F.face * 92, F.y - 94];
    Effects.spawn('smlStarBurst', { x: p[0], y: p[1], r: 36 + step * 14, demon: smlIsDemon(F) });
    if (step === 3) smlFinisherImpact(F, view);
  },
  smlComboLCF(F) { Effects.spawn('smlGoldenCarpet', { slot: F.slot }); },
  smlComboLCD(F) { Effects.spawn('smlMorningstarSeal', { slot: F.slot }); },
  smlComboLCU(F) { Effects.spawn('smlJacobLadder', { slot: F.slot }); },
  smlComboLCB(F) { Effects.spawn('smlChandelierSpin', { slot: F.slot, dir: F.face }); },
  smlComboKC(F) { Effects.spawn('smlWingTempest', { slot: F.slot }); },
  smlComboKCF(F) { Effects.spawn('smlHellChariot', { slot: F.slot }); },
  smlComboKCD(F) { Effects.spawn('smlThronePillar', { slot: F.slot }); },
  smlComboKCU(F) { Effects.spawn('smlSeraphGeyser', { slot: F.slot }); },
  smlComboKCB(F) { Effects.spawn('smlEclipseRing', { slot: F.slot, dir: F.face }); },
  smlComboFinFx(F, view) { smlFinisherImpact(F, view); },
});
