// Domínio da Dimensão Negra — Dormam: as 10 peças FXD sólidas e únicas dos combos fluidos!
//   1. LC  drmComboTrindade — Três Anéis Faltine convergentes + Palma Espectral
//   2. LCF drmComboCorredor — Túnel de Cubos Fraturados da Dimensão Negra avançando
//   3. LCD drmComboPrisao   — Gaiola de Obeliscos de Obsidiana esmagando o rival no solo
//   4. LCU drmComboEspiral  — Espiral Galáctica do Vazio elevando o combate aos céus
//   5. LCB drmComboEspelho  — Dois Espelhos Dimensionais invertendo os lados no ar
//   6. KC  drmComboRunas    — Matriz Hexagonal de Runas detonando em 5 pulsos
//   7. KCF drmComboAriete   — Aríete Espectral Chifrudo de Fogo Faltine
//   8. KCD drmComboFossa    — Fossa Abissal aberta no chão com garras flamejantes
//   9. KCU drmComboZenite   — Estrela Invertida do Caos disparando feixes do zênite
//  10. KCB drmComboOrbita   — Astrolábio Planar Fraturado girando 180°
'use strict';

Object.assign(MVFX_SFX, {
  drmComboLC: ['drmRiftOpen', 0.56], drmLCPulse: ['drmCast', 0.65],
  drmComboLCF: ['drmWarpOut', 0.58], drmComboLCD: ['drmCollapse', 0.68],
  drmComboLCU: ['drmPillar', 0.72], drmComboLCB: ['drmWarpIn', 0.65],
  drmComboKC: ['drmRiftEcho', 0.6], drmComboKCF: ['drmHeavy', 0.68],
  drmComboKCD: ['drmRiftOpen', 0.64], drmComboKCU: ['drmPillar', 0.7],
  drmComboKCB: ['drmCompress', 0.66],
});

const drmComboFoe = (env, e) => (env.M && env.M.fighters ? env.M.fighters[1 - e.slot] : null);
const drmInCombo = (env, e, id) => {
  const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
  return !!(F && F.st === 'attack' && F.mv === id);
};

function drmComboFade(e, age, env, id, tail = 0.22) {
  if (e.endT === undefined && !drmInCombo(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? Math.min(1, age / 0.07) : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// 1. LC — Trindade Faltine: 3 anéis arcanos convergentes + palma flamejante
FXD.drmComboTrindade = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'LC', 0.22), f = F.face || 1;
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.22);
    const mf = F.mv === 'LC' ? F.mf : 30;
    const step = mf >= 20 ? 3 : mf >= 10 ? 2 : 1;
    ctx.save();
    ctx.globalAlpha = k;
    drmGlow(ctx, x, -108, 130 + step * 28, DRM_MAG_RGB, 0.45);
    for (let i = 0; i < step; i++) {
      const r = 48 + i * 28;
      ctx.save();
      ctx.translate(x, -108);
      ctx.rotate(age * (i % 2 ? -2.8 : 2.8) + i);
      const hex = [];
      for (let c = 0; c < 6; c++) hex.push([Math.cos(c / 6 * TAU) * r, Math.sin(c / 6 * TAU) * r]);
      drmFill(ctx, hex, 'rgba(108,16,153,0.16)', i === 2 ? DRM_CORE : DRM_MAG_HI, 3.0);
      ctx.restore();
    }
    if (step === 3) {
      const palm = [[x - f * 58, -158], [x + f * 32, -172], [x + f * 64, -108], [x + f * 30, -44], [x - f * 58, -58]];
      drmInkFill(ctx, palm, DRM_MAG, 3.2);
    }
    ctx.restore();
  },
};

// 2. LCF — Corredor do Abismo: túnel de cubos dimensionais fraturados
FXD.drmComboCorredor = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'LCF', 0.22), f = F.face || 1;
    const cx = lerp(F.x, D.x, 0.5);
    ctx.save();
    ctx.globalAlpha = k;
    for (let i = 0; i < 6; i++) {
      const u = ((age * 2.4 + i / 6) % 1);
      const bx = cx + f * lerp(-110, 155, u);
      const by = -32 - ((i * 37) % 140);
      const sz = 14 + (i % 3) * 7;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(age * 3 + i);
      drmInkFill(ctx, [[-sz, -sz], [sz, -sz], [sz, sz], [-sz, sz]], i % 2 ? DRM_ARMOR_HI : DRM_MAG_DEEP, 2.8);
      ctx.strokeStyle = DRM_MAG_HI; ctx.lineWidth = 1.8;
      ctx.strokeRect(-sz * 0.6, -sz * 0.6, sz * 1.2, sz * 1.2);
      ctx.restore();
    }
    ctx.restore();
  },
};

// 3. LCD — Prisão de Obsidiana: obeliscos geométricos descendo sobre o rival
FXD.drmComboPrisao = {
  layer: 'front', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'LCD', 0.24);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.25);
    const mf = F.mv === 'LCD' ? F.mf : 32;
    const drop = Ease.i2(clamp((mf - 4) / 22, 0, 1));
    ctx.save();
    ctx.globalAlpha = k;
    drmGlow(ctx, x, -70, 145, DRM_MAG_RGB, 0.45);
    for (const side of [-1, 1]) {
      const ox = x + side * lerp(86, 36, drop);
      drmInkFill(ctx, [
        [ox - 16, 4], [ox + 16, 4], [ox + 12, -165], [ox, -195], [ox - 12, -165],
      ], DRM_ARMOR, 3.2);
      ctx.strokeStyle = DRM_MAG; ctx.lineWidth = 2.4;
      poly(ctx, [[ox, -18], [ox, -172]]); ctx.stroke();
    }
    // Bloco selador superior caindo
    const topY = lerp(-280, -82, drop);
    drmInkFill(ctx, [[x - 54, topY - 22], [x + 54, topY - 22], [x + 38, topY + 26], [x - 38, topY + 26]], DRM_MAG_DEEP, 3.2);
    drmFill(ctx, [[x - 24, topY - 8], [x + 24, topY - 8], [x, topY + 14]], DRM_CORE, null);
    ctx.restore();
  },
};

// 4. LCU — Espiral Galáctica: vórtice ascendente do vazio
FXD.drmComboEspiral = {
  layer: 'back', life: 1.25,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'LCU', 0.24);
    const x = lerp(F.x, D.x, 0.5), y = Math.min(F.y, D.y) - 60;
    ctx.save();
    ctx.globalAlpha = k;
    drmGlow(ctx, x, y, 180, DRM_MAG_RGB, 0.55);
    for (let i = 0; i < 6; i++) {
      const yy = lerp(0, y - 80, i / 5);
      const r = 42 + i * 18;
      ctx.save();
      ctx.translate(x, yy);
      ctx.scale(1, 0.3);
      ctx.strokeStyle = DRM_INK; ctx.lineWidth = 8;
      circle(ctx, 0, 0, r); ctx.stroke();
      ctx.strokeStyle = i % 2 ? DRM_MAG : DRM_MAG_HI; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, r, age * 6 + i, age * 6 + i + Math.PI * 1.45); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// 5. LCB — Espelho Invertido: dois portais espelho flanqueando o rival
FXD.drmComboEspelho = {
  layer: 'back', life: 1.25,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'LCB', 0.24);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.18);
    ctx.save();
    ctx.globalAlpha = k;
    for (const side of [-1, 1]) {
      const px = x + side * 98, py = -112;
      drmGlow(ctx, px, py, 95, DRM_MAG_RGB, 0.45);
      drmInkFill(ctx, [
        [px, py - 92], [px + 26, py - 42], [px + 22, py + 42], [px, py + 92], [px - 22, py + 42], [px - 26, py - 42],
      ], DRM_VOID, 3.2);
      ctx.strokeStyle = DRM_MAG_HI; ctx.lineWidth = 2.6;
      poly(ctx, [[px, py - 78], [px + 15, py], [px, py + 78], [px - 15, py], [px, py - 78]]); ctx.stroke();
    }
    ctx.restore();
  },
};

// 6. KC — Tempestade de Runas: matriz hexagonal em 5 pulsos
FXD.drmComboRunas = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'KC', 0.22);
    const x = lerp(F.x, D.x, 0.65), y = -102;
    ctx.save();
    ctx.globalAlpha = k;
    drmGlow(ctx, x, y, 140, DRM_MAG_RGB, 0.5);
    for (let i = 0; i < 5; i++) {
      const a = age * 4.5 + i * (TAU / 5);
      const rx = x + Math.cos(a) * 66, ry = y + Math.sin(a) * 52;
      drmInkFill(ctx, [[rx, ry - 18], [rx + 15, ry], [rx, ry + 18], [rx - 15, ry]], DRM_MAG, 2.4);
      ctx.fillStyle = DRM_CORE; circle(ctx, rx, ry, 5); ctx.fill();
    }
    ctx.restore();
  },
};

// 7. KCF — Aríete Planar: elmo/aríete chifrudo de chamas negras
FXD.drmComboAriete = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = drmComboFade(e, age, env, 'KCF', 0.22), f = F.face || 1;
    const x = F.x + f * 58, y = F.y - 102;
    ctx.save();
    ctx.globalAlpha = k * 0.92;
    ctx.translate(x, y);
    ctx.scale(f, 1);
    drmGlow(ctx, 20, 0, 125, DRM_MAG_RGB, 0.6);
    drmInkFill(ctx, [
      [-44, -46], [20, -64], [76, -24], [52, -6], [88, 0], [52, 6], [76, 24], [20, 64], [-44, 46], [-18, 0],
    ], DRM_MAG_DEEP, 3.4);
    drmFill(ctx, [[-12, -26], [38, -14], [64, 0], [38, 14], [-12, 26]], DRM_MAG, null);
    ctx.fillStyle = DRM_EYE;
    circle(ctx, 24, -12, 5.5); ctx.fill();
    circle(ctx, 24, 12, 5.5); ctx.fill();
    ctx.restore();
  },
};

// 8. KCD — Fossa Dimensional: fenda no solo com garras flamejantes
FXD.drmComboFossa = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'KCD', 0.24);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.22);
    ctx.save();
    ctx.globalAlpha = k;
    drmGlow(ctx, x, -10, 150, DRM_MAG_RGB, 0.55);
    ctx.save();
    ctx.translate(x, 2);
    ctx.scale(1, 0.25);
    ctx.fillStyle = DRM_VOID; circle(ctx, 0, 0, 96); ctx.fill();
    ctx.strokeStyle = DRM_MAG_HI; ctx.lineWidth = 7; circle(ctx, 0, 0, 96); ctx.stroke();
    ctx.restore();
    // Garras flamejantes erguendo-se da fossa
    for (const sgnX of [-1, 0, 1]) {
      const gx = x + sgnX * 42;
      const h = 88 + Math.sin(age * 16 + sgnX) * 18;
      drmInkFill(ctx, [[gx - 12, 2], [gx - 6, -h], [gx + 10, -h - 22], [gx + 14, 2]], DRM_MAG, 2.6);
    }
    ctx.restore();
  },
};

// 9. KCU — Zênite do Caos: estrela negra invertida e feixes descendentes
FXD.drmComboZenite = {
  layer: 'back', life: 1.25,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'KCU', 0.24);
    const x = lerp(F.x, D.x, 0.5), y = Math.min(F.y, D.y) - 180;
    ctx.save();
    ctx.globalAlpha = k;
    drmGlow(ctx, x, y, 165, DRM_MAG_RGB, 0.6);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-age * 3.2);
    const star = [];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU, r = i % 2 ? 32 : 76;
      star.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    drmInkFill(ctx, star, DRM_VOID, 3.2);
    ctx.strokeStyle = DRM_MAG_HI; ctx.lineWidth = 2.6;
    poly(ctx, star); ctx.closePath(); ctx.stroke();
    ctx.restore();
    // Feixe vertical do zênite
    drmFill(ctx, [[x - 16, y + 20], [x + 16, y + 20], [x + 28, 4], [x - 28, 4]], 'rgba(232,56,255,0.34)', null);
    ctx.restore();
  },
};

// 10. KCB — Órbita Quebrada: astrolábio planar gigante girando 180°
FXD.drmComboOrbita = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = drmComboFoe(env, e);
    if (!F || !D) return;
    const k = drmComboFade(e, age, env, 'KCB', 0.24);
    const x = lerp(F.x, D.x, 0.5), y = -112;
    ctx.save();
    ctx.globalAlpha = k;
    drmGlow(ctx, x, y, 165, DRM_MAG_RGB, 0.48);
    ctx.translate(x, y);
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.rotate(age * (i ? -4.2 : 3.2));
      ctx.scale(1, i ? 0.45 : 0.72);
      ctx.strokeStyle = DRM_INK; ctx.lineWidth = 10;
      circle(ctx, 0, 0, 118 - i * 20); ctx.stroke();
      ctx.strokeStyle = i ? DRM_CORE : DRM_MAG; ctx.lineWidth = 5;
      circle(ctx, 0, 0, 118 - i * 20); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ---------- Gatilhos de evento dos 10 combos ----------
Object.assign(FXP.moves, {
  drmComboLC(F) { Effects.spawn('drmComboTrindade', { slot: F.slot }); },
  drmLCPulse(F, view, e) {
    const st = (e && e.o && e.o.step) || 1;
    Effects.spawn('ring', { p: [F.x + F.face * 86, F.y - 108], r0: 14, r1: 88 + st * 28, w: 5.5, color: st === 3 ? DRM_CORE_RGB : DRM_MAG_RGB, life: 0.24 });
    void view;
  },
  drmComboLCF(F) { Effects.spawn('drmComboCorredor', { slot: F.slot }); },
  drmComboLCD(F) { Effects.spawn('drmComboPrisao', { slot: F.slot }); },
  drmComboLCU(F) { Effects.spawn('drmComboEspiral', { slot: F.slot }); },
  drmComboLCB(F) { Effects.spawn('drmComboEspelho', { slot: F.slot }); },
  drmComboKC(F) { Effects.spawn('drmComboRunas', { slot: F.slot }); },
  drmComboKCF(F) { Effects.spawn('drmComboAriete', { slot: F.slot }); },
  drmComboKCD(F) { Effects.spawn('drmComboFossa', { slot: F.slot }); },
  drmComboKCU(F) { Effects.spawn('drmComboZenite', { slot: F.slot }); },
  drmComboKCB(F) { Effects.spawn('drmComboOrbita', { slot: F.slot }); },
});
