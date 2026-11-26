// Leva das Mergies — Detetive Decker: as 10 peças FXD sólidas e exclusivas dos combos fluidos!
//   1. LC  dckComboLamp    — Luminária de Interrogatório balançando sob holofote noir + 3 golpes
//   2. LCF dckComboSiren   — Barra de Sirene LAPD azul/vermelha pulsando durante a perseguição
//   3. LCD dckComboTape    — Fita policial amarela "CENA DO CRIME" isolando o suspeito no solo
//   4. LCU dckComboChopper — Holofote de Helicóptero LAPD varrendo para o alto na subida
//   5. LCB dckComboCuffs   — Corrente e Algemas Monumentais girando 180° na troca de lado
//   6. KC  dckComboShield  — Brasão Dourado LAPD gigante pulsando atrás dos 5 chutes táticos
//   7. KCF dckComboRam     — Aríete Tático e onda de arrombamento de mandado policial
//   8. KCD dckComboMarker  — Placas amarelas numeradas de Evidência Forense (01, 02, 03) no chão
//   9. KCU dckComboBeacon  — Grade de Radar Tático vertical azul-dourada na escolta aérea
//  10. KCB dckComboReticle — Mira Forense Giratória travando nas costas do suspeito
'use strict';

Object.assign(MVFX_SFX, {
  dckComboLC: ['dckBadgeChime', 0.42], dckLCBeat: ['dckBaton', 0.58], dckLCShot: ['dckGunshot', 0.85],
  dckComboLCF: ['dckSiren', 0.45],
  dckComboLCD: ['dckCuffSnap', 0.55],
  dckComboLCU: ['dckSiren', 0.48],
  dckComboLCB: ['dckCuffSnap', 0.62],
  dckComboKC: ['dckBadgeChime', 0.5],
  dckComboKCF: ['dckBatonHeavy', 0.58],
  dckComboKCD: ['dckBadgeChime', 0.45],
  dckComboKCU: ['dckBadgeChime', 0.48],
  dckComboKCB: ['dckReload', 0.55],
});

const dckComboFoe = (env, e) => (env.M && env.M.fighters ? env.M.fighters[1 - e.slot] : null);
const dckInCombo = (env, e, id) => {
  const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
  return !!(F && F.st === 'attack' && F.mv === id);
};

function dckComboFade(e, age, env, id, tail = 0.22) {
  if (e.endT === undefined && !dckInCombo(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? Math.min(1, age / 0.06) : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// 1. LC: Luminária de Interrogatório + cone de luz noir
FXD.dckComboLamp = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const D = dckComboFoe(env, e);
    if (!D) return;
    const k = dckComboFade(e, age, env, 'LC', 0.22);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.2);
    const sway = Math.sin(age * 9) * 12;
    ctx.save();
    ctx.globalAlpha = k;
    // Cone de luz dura de sala de interrogatório
    const g = ctx.createLinearGradient(x + sway, -270, x, 0);
    g.addColorStop(0, 'rgba(255,244,195,0.48)');
    g.addColorStop(1, 'rgba(255,244,195,0.03)');
    ctx.fillStyle = g;
    poly(ctx, [[x + sway - 26, -260], [x + sway + 26, -260], [x + 125, 4], [x - 125, 4]]);
    ctx.closePath(); ctx.fill();
    // Fio e cúpula metálica da luminária
    ctx.strokeStyle = DCK_INK; ctx.lineWidth = 3.5;
    poly(ctx, [[x, -420], [x + sway, -276]]); ctx.stroke();
    dckInkFill(ctx, [[x + sway - 14, -280], [x + sway + 14, -280], [x + sway + 34, -256], [x + sway - 34, -256]], '#242b38', 2.8);
    ctx.fillStyle = '#fff9d6';
    circle(ctx, x + sway, -256, 8); ctx.fill();
    ctx.restore();
  },
};

// 2. LCF: Barra de Sirene LAPD azul e vermelha
FXD.dckComboSiren = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = dckComboFade(e, age, env, 'LCF', 0.22);
    const flip = Math.floor(age * 14) % 2 === 0;
    const x = F.x + F.face * 36, y = -206;
    ctx.save();
    ctx.globalAlpha = k;
    // Halos alternados azul/vermelho
    dckGlow(ctx, x - 34, y, flip ? 96 : 48, DCK_BLUE_RGB, flip ? 0.62 : 0.22);
    dckGlow(ctx, x + 34, y, flip ? 48 : 96, DCK_RED_RGB, flip ? 0.22 : 0.62);
    // Giroflex sólido com contorno
    dckInkFill(ctx, [[x - 56, y - 11], [x + 56, y - 11], [x + 52, y + 11], [x - 52, y + 11]], '#1a1f2b', 3.0);
    dckInkFill(ctx, [[x - 50, y - 8], [x - 6, y - 8], [x - 6, y + 8], [x - 48, y + 8]], flip ? DCK_BLUE_HI : DCK_BLUE, 1.8);
    dckInkFill(ctx, [[x + 6, y - 8], [x + 50, y - 8], [x + 48, y + 8], [x + 6, y + 8]], flip ? DCK_RED : DCK_RED_HI, 1.8);
    ctx.restore();
  },
};

// 3. LCD: Fita amarela policial "CENA DO CRIME" isolando o perímetro
FXD.dckComboTape = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const D = dckComboFoe(env, e);
    if (!D) return;
    const k = dckComboFade(e, age, env, 'LCD', 0.24);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.22);
    const ext = Ease.o(Math.min(1, age / 0.12)) * 135;
    ctx.save();
    ctx.globalAlpha = k;
    for (const [y0, tilt] of [[-46, -0.09], [-96, 0.08]]) {
      ctx.save();
      ctx.translate(x, y0);
      ctx.rotate(tilt);
      dckInkFill(ctx, [[-ext, -10], [ext, -10], [ext, 10], [-ext, 10]], '#f4c830', 2.4);
      ctx.fillStyle = DCK_INK;
      for (let s = -ext + 14; s < ext - 12; s += 26) {
        poly(ctx, [[s, -9], [s + 11, -9], [s + 4, 9], [s - 7, 9]]);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  },
};

// 4. LCU: Holofote de Helicóptero LAPD acompanhando a subida
FXD.dckComboChopper = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = dckComboFade(e, age, env, 'LCU', 0.22);
    const x = F.x + F.face * 44;
    ctx.save();
    ctx.globalAlpha = k;
    const g = ctx.createLinearGradient(x, -520, x, 0);
    g.addColorStop(0, 'rgba(166,220,255,0.68)');
    g.addColorStop(1, 'rgba(43,140,255,0.08)');
    ctx.fillStyle = g;
    poly(ctx, [[x - 36, -540], [x + 36, -540], [x + 130, 4], [x - 130, 4]]);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = DCK_BLUE_HI; ctx.lineWidth = 2.4;
    poly(ctx, [[x - 36, -540], [x - 130, 4]]); ctx.stroke();
    poly(ctx, [[x + 36, -540], [x + 130, 4]]); ctx.stroke();
    ctx.restore();
  },
};

// 5. LCB: Algemas Monumentais girando 180° na troca de lado
FXD.dckComboCuffs = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = dckComboFoe(env, e);
    if (!F || !D) return;
    const k = dckComboFade(e, age, env, 'LCB', 0.22);
    const cx = (F.x + D.x) / 2, cy = -98;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(cx, cy);
    ctx.rotate(age * 6.5);
    for (const sgnX of [-1, 1]) {
      ctx.strokeStyle = DCK_INK; ctx.lineWidth = 11;
      circle(ctx, sgnX * 52, 0, 34); ctx.stroke();
      ctx.strokeStyle = DCK_STEEL_HI; ctx.lineWidth = 6;
      circle(ctx, sgnX * 52, 0, 34); ctx.stroke();
    }
    ctx.strokeStyle = DCK_INK; ctx.lineWidth = 9;
    poly(ctx, [[-18, 0], [18, 0]]); ctx.stroke();
    ctx.strokeStyle = DCK_GOLD_HI; ctx.lineWidth = 4;
    poly(ctx, [[-18, 0], [18, 0]]); ctx.stroke();
    ctx.restore();
  },
};

// 6. KC: Brasão Dourado LAPD pulsando atrás dos 5 chutes táticos
FXD.dckComboShield = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = dckComboFade(e, age, env, 'KC', 0.22);
    const sc = 0.85 + Math.sin(age * 16) * 0.08;
    ctx.save();
    ctx.globalAlpha = k * 0.86;
    ctx.translate(F.x + F.face * 34, -108);
    ctx.scale(sc, sc);
    dckGlow(ctx, 0, 0, 118, DCK_GOLD_RGB, 0.36);
    ctx.fillStyle = DCK_JACKET_SH; ctx.strokeStyle = DCK_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 76, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = DCK_GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 48, 66, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = DCK_GOLD_HI;
    ctx.font = '700 44px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('警', 0, 2);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  },
};

// 7. KCF: Aríete Tático e onda de arrombamento policial
FXD.dckComboRam = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = dckComboFade(e, age, env, 'KCF', 0.22), f = F.face || 1;
    const x = F.x + f * 72, y = -98;
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(x, y);
    ctx.scale(f, 1);
    // Chevrons táticos azuis de arrombamento
    for (let i = 0; i < 3; i++) {
      const ox = -18 + i * 24 + ((age * 120) % 24);
      ctx.strokeStyle = DCK_INK; ctx.lineWidth = 8;
      poly(ctx, [[ox - 16, -42], [ox + 12, 0], [ox - 16, 42]]); ctx.stroke();
      ctx.strokeStyle = i === 2 ? DCK_GOLD_HI : DCK_BLUE_HI; ctx.lineWidth = 4;
      poly(ctx, [[ox - 16, -42], [ox + 12, 0], [ox - 16, 42]]); ctx.stroke();
    }
    ctx.restore();
  },
};

// 8. KCD: Placas amarelas numeradas de Evidência Forense (01, 02, 03)
FXD.dckComboMarker = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const D = dckComboFoe(env, e);
    if (!D) return;
    const k = dckComboFade(e, age, env, 'KCD', 0.24);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.16);
    ctx.save();
    ctx.globalAlpha = k;
    const markers = [[-78, '01', 0.02], [0, '02', 0.14], [78, '03', 0.26]];
    for (const [dx, num, born] of markers) {
      if (age < born) continue;
      const pop = Ease.back(Math.min(1, (age - born) / 0.1));
      ctx.save();
      ctx.translate(x + dx, 0);
      ctx.scale(pop, pop);
      dckInkFill(ctx, [[-15, 0], [15, 0], [11, -30], [-11, -30]], '#f4c830', 2.4);
      ctx.fillStyle = DCK_INK; ctx.font = '700 15px Impact, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(num, 0, -9);
      ctx.restore();
    }
    ctx.restore();
  },
};

// 9. KCU: Grade de Radar Tático vertical azul-dourada na escolta aérea
FXD.dckComboBeacon = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = dckComboFade(e, age, env, 'KCU', 0.22);
    const x = F.x + F.face * 32;
    ctx.save();
    ctx.globalAlpha = k * 0.85;
    for (let i = 0; i < 4; i++) {
      const y = -48 - i * 84 + ((age * 210) % 84);
      ctx.strokeStyle = i % 2 ? DCK_GOLD_HI : DCK_BLUE_HI;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, y, 62, 13, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  },
};

// 10. KCB: Mira Forense Giratória na Contra-Emboscada
FXD.dckComboReticle = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const D = dckComboFoe(env, e);
    if (!D) return;
    const k = dckComboFade(e, age, env, 'KCB', 0.22);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(D.x, D.y - 96);
    ctx.rotate(age * 4.5);
    ctx.strokeStyle = DCK_INK; ctx.lineWidth = 6;
    circle(ctx, 0, 0, 62); ctx.stroke();
    ctx.strokeStyle = DCK_RED_HI; ctx.lineWidth = 3;
    circle(ctx, 0, 0, 62); ctx.stroke();
    ctx.strokeStyle = DCK_GOLD_HI; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      poly(ctx, [[Math.cos(a) * 44, Math.sin(a) * 44], [Math.cos(a) * 78, Math.sin(a) * 78]]); ctx.stroke();
    }
    ctx.restore();
  },
};

Object.assign(FXP.moves, {
  dckComboLC(F) { Effects.spawn('dckComboLamp', { slot: F.slot }); },
  dckLCBeat(F, view, e) {
    const tip = dckTipOf(F, view);
    dckSparks(tip[0], tip[1], 8, { spread: 160, speed: 440, rgb: e && e.o && e.o.step === 2 ? DCK_GOLD_RGB : DCK_BLUE_RGB });
  },
  dckLCShot(F, view) {
    const tip = dckTipOf(F, view);
    Effects.spawn('dckShellCasing', { x: tip[0] - F.face * 10, y: tip[1], vx: -F.face * 160, vy: -260, spin: -22, life: 0.9 });
    dckSparks(tip[0], tip[1], 14, { dir: F.face > 0 ? 0 : 180, spread: 70, speed: 620, rgb: DCK_GOLD_RGB });
    if (view && view.extra && view.extra.recoil) view.extra.recoil();
  },
  dckComboLCF(F) { Effects.spawn('dckComboSiren', { slot: F.slot }); },
  dckComboLCD(F) { Effects.spawn('dckComboTape', { slot: F.slot }); },
  dckComboLCU(F) { Effects.spawn('dckComboChopper', { slot: F.slot }); },
  dckComboLCB(F) { Effects.spawn('dckComboCuffs', { slot: F.slot }); },
  dckComboKC(F) { Effects.spawn('dckComboShield', { slot: F.slot }); },
  dckComboKCF(F) { Effects.spawn('dckComboRam', { slot: F.slot }); },
  dckComboKCD(F) { Effects.spawn('dckComboMarker', { slot: F.slot }); },
  dckComboKCU(F) { Effects.spawn('dckComboBeacon', { slot: F.slot }); },
  dckComboKCB(F) { Effects.spawn('dckComboReticle', { slot: F.slot }); },
});
