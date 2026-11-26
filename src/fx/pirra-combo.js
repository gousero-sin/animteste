// The Ember Crucible — Pirra, a Ferreira da Têmpera: as 10 peças FXD sólidas e únicas dos combos fluidos!
// Nenhuma peça se repete; todas são grandes, opacas e contornadas em tinta #121014 (padrão tide-combo.js):
//   1. LC  pirMasterAnvil   — Bigorna de Mestre + Martelo Cruzado Gigante em 3 ângulos + ondas de ferradura Rubro → Laranja → Branco
//   2. LCF pirHotRail       — Viga/Trilho Incandescente sobre dormentes em chamas + Tesoura de Fundição cortando no fim
//   3. LCD pirStampPress    — Prensa de Estamparia Pesada com correntes descendo em catraca + selo 鍛 em brasa no chão
//   4. LCU pirBlastFurnace  — Alto-Forno de Tijolo e Ferro erguendo coluna espiral de fogo até o topo
//   5. LCB pirGrindWheel    — Roda de Amolar Gigante girando em alta velocidade com leque tangencial longo de faíscas
//   6. KC  pirTwinBellows   — Dois Foles Sanfonados de Couro e Latão sob as botas soprando línguas sólidas de labareda branca
//   7. KCF pirSlagCart      — Caçamba/Cadinho de Ferro Derretido sobre Trilhos entornando onda incandescente
//   8. KCD pirCastMold      — Molde de Fundição de Pedra cheio de metal líquido dourado que estilhaça sob o calcanhar
//   9. KCU pirFoundryHoist  — Ganchos e Correntes de Talha de Fundição içando os dois até o topo
//  10. KCB pirColossalTongs — Mandíbulas Colossais de Tenaz que pinçam e giram 180° trocando de lado
'use strict';

Object.assign(MVFX_SFX, {
  pirComboLC: ['pirXAnvil', 0.48], pirLCBeat: ['pirClang', 0.65],
  pirComboLCF: ['pirSpark', 0.52], pirShoveSparksFx: ['pirSpark', 0.45], pirLCFShearFx: ['pirColossusHit', 0.82],
  pirComboLCD: ['pirChainClank', 0.6], pirLCDStep: ['pirClang', 0.58], pirLCDStampFx: ['pirColossusHit', 0.85],
  pirComboLCU: ['pirBellows', 0.72], pirLCUCrashFx: ['pirColossusHit', 0.85],
  pirComboLCB: ['pirSpark', 0.62], pirHurlBurstFx: ['pirHeavy', 0.82],
  pirComboKC: ['pirBellows', 0.55], pirKCPump: ['pirBellows', 0.62], pirKCFinalBlast: ['pirColossusHit', 0.8],
  pirComboKCF: ['pirChainClank', 0.55], pirRailTrackFx: ['pirBoot', 0.5], pirKCFSpillFx: ['pirColossusHit', 0.82],
  pirComboKCD: ['pirXAnvil', 0.5], pirKCDShatterFx: ['pirColossusHit', 0.85],
  pirComboKCU: ['pirChainClank', 0.68], pirBootSparksFx: ['pirBoot', 0.45], pirKCUDropFx: ['pirColossusHit', 0.85],
  pirComboKCB: ['pirClang', 0.6],
});

const pirComboView = slot => (typeof G !== 'undefined' && G.views ? G.views[slot] : null);
const pirComboFoe = (env, e) => (env.M && env.M.fighters ? env.M.fighters[1 - e.slot] : null);
const pirInCombo = (env, e, id) => {
  const F = env.M && env.M.fighters ? env.M.fighters[e.slot] : null;
  return !!(F && F.st === 'attack' && F.mv === id);
};

function pirComboFade(e, age, env, id, tail = 0.22) {
  if (e.endT === undefined && !pirInCombo(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? Math.min(1, age / 0.07) : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// Corrente pesada de ferro forjado entre dois pontos
function pirDrawChain(ctx, ax, ay, bx, by, lw = 7) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = PIR_INK;
  ctx.lineWidth = lw + 3.2;
  poly(ctx, [[ax, ay], [bx, by]]);
  ctx.stroke();
  ctx.strokeStyle = PIR_IRON_HI;
  ctx.lineWidth = lw;
  ctx.setLineDash([10, 7]);
  poly(ctx, [[ax, ay], [bx, by]]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// ==================== 1. LC: BIGORNA DE MESTRE + MARTELO CRUZADO GIGANTE EM 3 ÂNGULOS ====================
FXD.pirMasterAnvil = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'LC', 0.22), f = F.face || 1;
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.22);
    const mf = F.mv === 'LC' ? F.mf : 30;
    const step = mf >= 20 ? 3 : mf >= 10 ? 2 : 1;
    const stepCol = F.pirTemp > 0 ? PIR_CYAN : step === 3 ? PIR_WHITE : step === 2 ? PIR_EMBER : PIR_RUBY;

    ctx.save();
    ctx.globalAlpha = k;
    // Bigorna de Mestre maciça sob os pés do rival
    const rise = (1 - Ease.o(Math.min(1, age / 0.08))) * 28;
    ctx.save();
    ctx.translate(x, rise);
    pirInkFill(ctx, [
      [-64, 2], [64, 2], [48, -14], [36, -30], [72 * f, -42],
      [102 * f, -40], [66 * f, -54], [-62 * f, -54], [-42, -30], [-48, -14],
    ], '#221e28', 3.4);
    pirInkFill(ctx, [[-56 * f, -54], [62 * f, -54], [56 * f, -46], [-52 * f, -46]], stepCol, 2.0);
    ctx.restore();

    // Ondas em forma de ferradura (Rubro → Laranja → Branco)
    for (let s = 1; s <= step; s++) {
      const fStart = s === 1 ? 3 : s === 2 ? 11 : 22;
      const dt = clamp((mf - fStart) / 10, 0, 1);
      if (dt <= 0 || dt >= 1) continue;
      const R = 36 + Ease.o(dt) * (82 + s * 24);
      const col = F.pirTemp > 0 ? PIR_CYAN : s === 3 ? PIR_WHITE : s === 2 ? PIR_EMBER : PIR_RUBY;
      ctx.save();
      ctx.globalAlpha = k * (1 - dt);
      ctx.translate(x, -52);
      ctx.lineWidth = 10 * (1 - dt * 0.5);
      ctx.strokeStyle = PIR_INK;
      ctx.beginPath(); ctx.arc(0, 0, R, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.lineWidth = 6 * (1 - dt * 0.5);
      ctx.strokeStyle = col;
      ctx.beginPath(); ctx.arc(0, 0, R, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.restore();
    }

    // Martelo Cruzado Gigante batendo nos 3 ângulos (-0.75, +0.72, 0 vertical!)
    const baseAng = step === 1 ? -0.68 * f : step === 2 ? 0.68 * f : 0;
    const fHit = step === 1 ? 3 : step === 2 ? 11 : 22;
    const swing = Ease.i2(clamp(1 - Math.abs(mf - fHit) / 5, 0, 1));
    ctx.save();
    ctx.translate(x + baseAng * -65, -185 + swing * 82);
    ctx.rotate(baseAng * (1 - swing * 0.45));
    pirInkFill(ctx, [[-8, -110], [8, -110], [7, 22], [-7, 22]], '#522c18', 3.0);
    pirInkFill(ctx, [[-48, 8], [48, 8], [56, 24], [46, 42], [-46, 42], [-56, 24]], '#2d2836', 3.4);
    pirInkFill(ctx, [[-34, 32], [34, 32], [32, 42], [-32, 42]], stepCol, 2.0);
    ctx.restore();
    ctx.restore();
  },
};

// ==================== 2. LCF: VIGA/TRILHO INCANDESCENTE + TESOURA DE FUNDIÇÃO ====================
FXD.pirHotRail = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e), v = pirComboView(e.slot);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'LCF', 0.22), f = F.face || 1;
    const mf = F.mv === 'LCF' ? F.mf : 26;
    const temp = F.pirTemp > 0, colRail = temp ? PIR_CYAN : PIR_EMBER, colCore = temp ? '#ffffff' : PIR_WHITE;
    const hand = v && v.S ? v.S.hF : [F.x + f * 44, F.y - 92];
    const endX = D.x + f * 38;

    ctx.save();
    ctx.globalAlpha = k;
    // Dormentes de madeira e ferro em chamas no chão ao longo do avanço
    const x0 = e.x0 === undefined ? (e.x0 = F.x) : e.x0;
    const span = Math.max(80, Math.abs(endX - x0));
    const nSl = Math.min(7, Math.max(3, Math.floor(span / 42)));
    for (let i = 0; i < nSl; i++) {
      const sx = x0 + f * (i * 44);
      pirInkFill(ctx, [[sx - 12, 2], [sx + 12, 2], [sx + 9, -8], [sx - 9, -8]], '#382015', 2.4);
      pirInkFill(ctx, [[sx - 7, -8], [sx, -22 - (i % 2) * 8], [sx + 7, -8]], colRail, 1.8);
    }

    // Viga I-Beam incandescente estendida das tenazes empurrando o rival
    const yR = hand[1];
    pirInkFill(ctx, [
      [hand[0], yR - 14], [endX, yR - 16], [endX + f * 16, yR], [endX, yR + 16], [hand[0], yR + 14],
    ], colRail, 3.2);
    ctx.strokeStyle = colCore;
    ctx.lineWidth = 4.5;
    poly(ctx, [[hand[0] + f * 8, yR], [endX + f * 4, yR]]);
    ctx.stroke();

    // No fim (mf >= 19), Tesoura de Fundição gigante fecha cortando a viga!
    if (mf >= 19) {
      const cut = Ease.i2(clamp((mf - 19) / 4, 0, 1));
      const ang = lerp(0.75, 0.04, cut);
      ctx.save();
      ctx.translate(D.x, yR);
      ctx.scale(f, 1);
      for (const sgnY of [-1, 1]) {
        ctx.save();
        ctx.rotate(sgnY * ang);
        pirInkFill(ctx, [
          [-24, -sgnY * 78], [16, 0], [18, sgnY * 72], [-8, sgnY * 84], [-14, 0],
        ], sgnY > 0 ? PIR_IRON_HI : '#24202c', 3.4);
        ctx.strokeStyle = colCore;
        ctx.lineWidth = 2.4;
        poly(ctx, [[12, -sgnY * 8], [15, sgnY * 66]]);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = PIR_INK; circle(ctx, 0, 0, 10); ctx.fill();
      ctx.fillStyle = PIR_BRASS_HI; circle(ctx, 0, 0, 6.5); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ==================== 3. LCD: PRENSA DE ESTAMPARIA PESADA + SELO EM BRASA ====================
FXD.pirStampPress = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'LCD', 0.25);
    const x = e.x = e.x === undefined ? D.x : lerp(e.x, D.x, 0.25);
    const mf = F.mv === 'LCD' ? F.mf : 30;
    const temp = F.pirTemp > 0, colSeal = temp ? PIR_CYAN : PIR_EMBER;

    // Altura da mandíbula superior da prensa desce em catraca nos quadros 11, 18 e esmaga no 26!
    let ramY = -230;
    if (mf >= 26) ramY = -44;
    else if (mf >= 18) ramY = lerp(-128, -96, clamp((mf - 18) / 4, 0, 1));
    else if (mf >= 11) ramY = lerp(-185, -132, clamp((mf - 11) / 4, 0, 1));
    else ramY = lerp(-260, -185, Ease.o(clamp(age / 0.14, 0, 1)));

    ctx.save();
    ctx.globalAlpha = k;
    // Duas correntes grossas sustentando o cabeçote da prensa até fora da tela
    pirDrawChain(ctx, x - 48, -950, x - 48, ramY - 36, 7.5);
    pirDrawChain(ctx, x + 48, -950, x + 48, ramY - 36, 7.5);

    // Matriz inferior de ferro fundido no chão
    pirInkFill(ctx, [[x - 84, 2], [x + 84, 2], [x + 72, -20], [x - 72, -20]], '#1f1b26', 3.2);
    pirInkFill(ctx, [[x - 58, -18], [x + 58, -18], [x + 52, -25], [x - 52, -25]], colSeal, 2.0);

    // Cabeçote superior maciço da Prensa de Estamparia com dentes guia e rebites
    pirInkFill(ctx, [
      [x - 76, ramY - 52], [x + 76, ramY - 52], [x + 82, ramY - 14],
      [x + 64, ramY], [x - 64, ramY], [x - 82, ramY - 14],
    ], '#2c2634', 3.4);
    pirInkFill(ctx, [[x - 56, ramY], [x + 56, ramY], [x + 50, ramY + 9], [x - 50, ramY + 9]], colSeal, 2.4);
    for (const rx of [-56, -20, 20, 56]) {
      ctx.fillStyle = PIR_BRASS_HI;
      circle(ctx, x + rx, ramY - 32, 3.2);
      ctx.fill();
    }

    // Selo 鍛 incandescente estampado no impacto final
    if (mf >= 26) {
      ctx.font = '700 38px serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = PIR_INK; ctx.lineWidth = 5;
      ctx.strokeText('鍛', x, -26);
      ctx.fillStyle = temp ? '#ffffff' : PIR_WHITE;
      ctx.fillText('鍛', x, -26);
    }
    ctx.restore();
  },
};

// ==================== 4. LCU: ALTO-FORNO DE TIJOLO E FERRO ====================
FXD.pirBlastFurnace = {
  layer: 'back', life: 1.2,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'LCU', 0.25);
    const up = Ease.o(clamp(age / 0.14, 0, 1));
    const x = e.x === undefined ? (e.x = (F.x + D.x) / 2) : lerp(e.x, (F.x + D.x) / 2, 0.12);
    const H = 390 * up, wb = 96, wt = 66;
    const temp = F.pirTemp > 0, colFire = temp ? PIR_CYAN : PIR_EMBER, colCore = temp ? '#ffffff' : PIR_WHITE;

    ctx.save();
    ctx.globalAlpha = k;
    // Corpo cônico do Alto-Forno de tijolo refratário e ferro
    pirInkFill(ctx, [[x - wb, 2], [x + wb, 2], [x + wt, -H], [x - wt, -H]], '#3b211c', 3.6);
    // Fiadas de tijolos e 3 cintas horizontais de ferro rebitado
    ctx.strokeStyle = PIR_INK;
    ctx.lineWidth = 2.0;
    for (let i = 1; i < 7; i++) {
      const u = i / 7, y = -H * u, w = lerp(wb, wt, u);
      poly(ctx, [[x - w + 3, y], [x + w - 3, y]]);
      ctx.stroke();
    }
    for (const u of [0.22, 0.56, 0.92]) {
      const y = -H * u, w = lerp(wb, wt, u) + 5;
      pirInkFill(ctx, [[x - w, y - 6], [x + w, y - 6], [x + w, y + 6], [x - w, y + 6]], PIR_IRON_HI, 2.4);
    }

    // Boca arqueada da fornalha na base + coluna espiral de fogo subindo pela chaminé!
    pirInkFill(ctx, [[x - 48, 2], [x - 48, -64], [x, -92], [x + 48, -64], [x + 48, 2]], PIR_INK, 2.4);
    const fH = H + 95;
    const L = [], R = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, y = -u * fH, sw = Math.sin(u * 8 - env.time * 18) * 14;
      const w = lerp(42, 26, u);
      L.push([x - w + sw, y]);
      R.push([x + w + sw, y]);
    }
    pirInkFill(ctx, L.concat([[x, -fH - 24]], R.reverse()), colFire, 2.8);
    ctx.strokeStyle = colCore;
    ctx.lineWidth = 6;
    poly(ctx, [[x, -12], [x + Math.sin(env.time * 16) * 10, -fH * 0.55], [x, -fH * 0.92]]);
    ctx.stroke();
    ctx.restore();
  },
};

// ==================== 5. LCB: RODA DE AMOLAR GIGANTE ====================
FXD.pirGrindWheel = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'LCB', 0.24);
    const up = Ease.o(clamp(age / 0.1, 0, 1));
    const x = e.x === undefined ? (e.x = (F.x + D.x) / 2) : e.x;
    const cy = -74 * up, R = 68 * up, dir = e.dir || (F.face || 1);
    const temp = F.pirTemp > 0, colSpk = temp ? PIR_CYAN : PIR_EMBER;

    ctx.save();
    ctx.globalAlpha = k;
    // Roda de pedra de amolar girando em alta velocidade
    ctx.save();
    ctx.translate(x, cy);
    ctx.rotate(env.time * 18 * dir);
    ctx.fillStyle = PIR_INK; circle(ctx, 0, 0, R + 3.5); ctx.fill();
    ctx.fillStyle = '#736b67'; circle(ctx, 0, 0, R); ctx.fill();
    ctx.strokeStyle = '#9c928c'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.72, i * Math.PI / 2, i * Math.PI / 2 + 0.75);
      ctx.stroke();
    }
    // Cubo central e cruzeta de ferro + pino de latão
    pirInkFill(ctx, [[-16, -16], [16, -16], [16, 16], [-16, 16]], PIR_IRON_HI, 2.6);
    ctx.fillStyle = PIR_BRASS_HI; circle(ctx, 0, 0, 7); ctx.fill();
    ctx.restore();

    // Cavalete pesado de madeira e ferro ancorado no chão
    pirInkFill(ctx, [[x - 82, 2], [x - 56, 2], [x - 10, cy - 6], [x + 10, cy - 6], [x + 56, 2], [x + 82, 2], [x + 14, cy + 14], [x - 14, cy + 14]], '#472817', 3.0);

    // Leque tangencial longo de faíscas voando da pedra!
    if (F.mv === 'LCB' && F.mf >= 5 && F.mf <= 22) {
      for (let i = 0; i < 7; i++) {
        const a = (-0.25 - i * 0.14) * dir + (dir < 0 ? Math.PI : 0);
        const L = 75 + ((i * 29 + Math.floor(env.time * 90)) % 75);
        const sx = x + dir * 16, sy = cy - R * 0.86;
        ctx.strokeStyle = PIR_INK; ctx.lineWidth = 5.2;
        poly(ctx, [[sx, sy], [sx + Math.cos(a) * L, sy + Math.sin(a) * L]]); ctx.stroke();
        ctx.strokeStyle = i % 2 ? '#ffffff' : colSpk; ctx.lineWidth = 2.8;
        poly(ctx, [[sx, sy], [sx + Math.cos(a) * L, sy + Math.sin(a) * L]]); ctx.stroke();
      }
    }
    ctx.restore();
  },
};

// ==================== 6. KC: DOIS FOLES SANFONADOS DE COURO E LATÃO SOB AS BOTAS ====================
FXD.pirTwinBellows = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot];
    if (!F) return;
    const k = pirComboFade(e, age, env, 'KC', 0.2), f = F.face || 1;
    const mf = F.mv === 'KC' ? F.mf : 30;
    const temp = F.pirTemp > 0, colFire = temp ? PIR_CYAN : PIR_EMBER, colCore = temp ? '#ffffff' : PIR_WHITE;

    ctx.save();
    ctx.globalAlpha = k;
    for (let s = 0; s < 2; s++) {
      const bx = F.x + f * (s === 0 ? 34 : -8), by = -18 - s * 16;
      const hitF = s === 0 ? (mf >= 23 ? 24 : mf >= 12 ? 13 : 3) : (mf >= 17 ? 18 : 8);
      const comp = clamp(1 - Math.abs(mf - hitF) / 4, 0, 1);
      pirDrawBellowsBody(ctx, bx, by, f, 1.05, comp, colCore);
      if (comp > 0.15) {
        const L = (120 + (mf >= 23 ? 75 : 0)) * comp, W = (22 + (mf >= 23 ? 16 : 0)) * comp;
        const ox = bx + f * 34;
        pirInkFill(ctx, [
          [ox, by - 5], [ox + f * L * 0.5, by - W], [ox + f * L, by - 4],
          [ox + f * L * 0.55, by + W * 0.8], [ox, by + 5],
        ], colFire, 2.6);
        pirFill(ctx, [[ox + f * 4, by - 2], [ox + f * L * 0.55, by - W * 0.4], [ox + f * L * 0.8, by], [ox + f * L * 0.5, by + W * 0.35]], colCore, null);
      }
    }
    ctx.restore();
  },
};

// ==================== 7. KCF: CAÇAMBA/CADINHO DE FERRO DERRETIDO SOBRE TRILHOS ====================
FXD.pirSlagCart = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'KCF', 0.24), f = F.face || 1;
    const mf = F.mv === 'KCF' ? F.mf : 28;
    const temp = F.pirTemp > 0, colMolten = temp ? PIR_CYAN : PIR_EMBER, colCore = temp ? '#ffffff' : PIR_WHITE;
    const x0 = e.x0 === undefined ? (e.x0 = F.x - f * 24) : e.x0;
    const cx = F.x + f * 56;
    const tilt = mf >= 22 ? Ease.o(clamp((mf - 22) / 5, 0, 1)) * 0.82 : 0;

    ctx.save();
    ctx.globalAlpha = k;
    // Trilho de aço incandescente no chão
    pirInkFill(ctx, [[x0, 2], [cx + f * 96, 2], [cx + f * 96, -6], [x0, -6]], PIR_IRON_HI, 2.4);
    ctx.strokeStyle = colMolten; ctx.lineWidth = 2.2;
    poly(ctx, [[x0, -5], [cx + f * 92, -5]]); ctx.stroke();

    // Onda incandescente entornada no impacto final (mf >= 22)!
    if (tilt > 0.05) {
      const L = 165 * (tilt / 0.82), H = 88 * (tilt / 0.82);
      pirInkFill(ctx, [
        [cx + f * 18, -42], [cx + f * (48 + L * 0.5), -42 - H], [cx + f * (56 + L), -24],
        [cx + f * (44 + L), 2], [cx + f * 14, 2],
      ], colMolten, 3.2);
      pirFill(ctx, [[cx + f * 24, -36], [cx + f * (44 + L * 0.5), -36 - H * 0.55], [cx + f * (38 + L * 0.75), -8]], colCore, null);
    }

    // Caçamba/Cadinho rebitado sobre rodas flangeadas
    ctx.save();
    ctx.translate(cx, -14);
    for (const wx of [-22, 22]) {
      ctx.fillStyle = PIR_INK; circle(ctx, wx, 4, 12); ctx.fill();
      ctx.fillStyle = PIR_IRON_HI; circle(ctx, wx, 4, 8.5); ctx.fill();
      ctx.fillStyle = PIR_BRASS_HI; circle(ctx, wx, 4, 3.2); ctx.fill();
    }
    ctx.translate(f * 14, -8);
    ctx.rotate(f * tilt);
    pirInkFill(ctx, [[-44, 8], [22, 8], [34, -36], [-52, -36]], '#2b2533', 3.2);
    pirInkFill(ctx, [[-48, -34], [30, -34], [26, -42], [-44, -42]], colCore, 2.0);
    ctx.restore();
    ctx.restore();
  },
};

// ==================== 8. KCD: MOLDE DE FUNDIÇÃO DE PEDRA + ESTILHAÇO ====================
FXD.pirCastMold = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'KCD', 0.24);
    const x = e.x === undefined ? (e.x = D.x) : lerp(e.x, D.x, 0.15);
    const mf = F.mv === 'KCD' ? F.mf : 26;
    const temp = F.pirTemp > 0, colGold = temp ? PIR_CYAN : '#ffb938';

    ctx.save();
    ctx.globalAlpha = k;
    if (mf < 22) {
      // Molde retangular de pedra entalhada enchendo de metal líquido dourado!
      const fillK = clamp((mf - 2) / 14, 0, 1);
      pirInkFill(ctx, [[x - 68, 2], [x + 68, 2], [x + 62, -46], [x - 62, -46]], '#4a4347', 3.4);
      pirInkFill(ctx, [[x - 50, -8], [x + 50, -8], [x + 48, -8 - 34 * fillK], [x - 48, -8 - 34 * fillK]], colGold, 2.4);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
      poly(ctx, [[x - 40, -8 - 32 * fillK], [x + 40, -8 - 32 * fillK]]); ctx.stroke();
    } else {
      // Estilhaça em blocos sólidos de pedra e metal sob o calcanhar de Pirra!
      const sh = Ease.o(clamp((mf - 22) / 12, 0, 1));
      for (let i = 0; i < 6; i++) {
        const sgnX = i % 2 ? 1 : -1, tier = Math.floor(i / 2);
        const bx = x + sgnX * (28 + tier * 24 + sh * (55 + tier * 35));
        const by = -16 - Math.sin(Math.PI * sh) * (46 + tier * 28);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(sgnX * sh * (1.2 + tier * 0.5));
        pirInkFill(ctx, [[-14, -10], [12, -12], [16, 8], [-10, 12]], i < 2 ? colGold : '#4a4347', 2.6);
        ctx.restore();
      }
    }
    ctx.restore();
  },
};

// ==================== 9. KCU: GANCHOS E CORRENTES DE TALHA DE FUNDIÇÃO ====================
FXD.pirFoundryHoist = {
  layer: 'back', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'KCU', 0.22);
    const temp = F.pirTemp > 0, colHook = temp ? PIR_CYAN : PIR_EMBER;

    ctx.save();
    ctx.globalAlpha = k;
    const pts = [[F.x, F.y - 96], [D.x, D.y - 84]];
    for (let i = 0; i < 2; i++) {
      const [hx, hy] = pts[i];
      // Corrente grossa vinda do teto da fundição (fora da tela) + moitão + gancho curvo
      pirDrawChain(ctx, hx, -1250, hx, hy - 26, 9);
      ctx.save();
      ctx.translate(hx, hy - 22);
      // Moitão/bloco da talha com roda de latão
      pirInkFill(ctx, [[-18, -26], [18, -26], [20, 6], [-20, 6]], '#2d2736', 3.2);
      ctx.fillStyle = PIR_BRASS_HI; circle(ctx, 0, -10, 6.5); ctx.fill();
      // Gancho pesado de ferro forjado com ponta incandescente
      pirInkFill(ctx, [[-6, 6], [6, 6], [22, 26], [12, 44], [-10, 42], [-20, 28], [-10, 25], [3, 32], [9, 22]], PIR_IRON_HI, 3.0);
      ctx.fillStyle = colHook; circle(ctx, -14, 27, 4.2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ==================== 10. KCB: MANDÍBULAS COLOSSAIS DE TENAZ GIRANDO 180° ====================
FXD.pirColossalTongs = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pirComboFoe(env, e);
    if (!F || !D) return;
    const k = pirComboFade(e, age, env, 'KCB', 0.22);
    const mf = F.mv === 'KCB' ? F.mf : 28;
    const rot = Ease.io(clamp((mf - 5) / 14, 0, 1)) * Math.PI * (e.dir || 1);
    const open = mf >= 23 ? Ease.o(clamp((mf - 23) / 6, 0, 1)) * 0.55 : 0.08;
    const temp = F.pirTemp > 0, colTip = temp ? PIR_CYAN : PIR_EMBER;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(D.x, D.y - 88);
    ctx.rotate(rot);
    for (const sgnY of [-1, 1]) {
      ctx.save();
      ctx.rotate(sgnY * open);
      pirInkFill(ctx, [
        [-92, -sgnY * 18], [-22, -sgnY * 8], [32, sgnY * 44], [78, sgnY * 28],
        [86, sgnY * 8], [62, sgnY * 6], [26, sgnY * 24], [-20, sgnY * 6], [-88, -sgnY * 6],
      ], sgnY > 0 ? PIR_IRON_HI : '#262130', 3.4);
      pirInkFill(ctx, [[60, sgnY * 6], [86, sgnY * 8], [78, sgnY * 26], [56, sgnY * 18]], colTip, 2.0);
      ctx.restore();
    }
    ctx.fillStyle = PIR_INK; circle(ctx, -20, 0, 11); ctx.fill();
    ctx.fillStyle = PIR_BRASS_HI; circle(ctx, -20, 0, 7.2); ctx.fill();
    ctx.restore();
  },
};

// ==================== GATILHOS MVFX DOS 10 COMBOS FLUIDOS ====================
function pirFinisherImpact(F, view) {
  const O = typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null;
  const p = O ? [O.x, O.y - 92] : [F.x + F.face * 100, F.y - 92];
  const rgb = pirRgbOf(F);
  Effects.spawn('pirAnvilRing', { x: p[0], r1: 195, w: 8.5, rgb, life: 0.45 });
  pirSparks(p[0], Math.min(-8, p[1] + 40), 20, { dir: -90, spread: 165, speed: 650, size: 4.2, rgb });
  Decals.crack(p[0], 62, 6, 3);
  for (const cl of (view && view.cloths) || []) if (cl.ready) clothGust(cl, F.face * 850, -380);
  if (pirK4()) {
    Kairos.wave(p[0], -24, { amp: 22, r: 320, life: 0.32 });
    Kairos.impactFrame(2, { ink: [18, 16, 20], paper: F.pirTemp > 0 ? [220, 250, 255] : [255, 238, 190] });
  }
  Camera.shake(11, 0.28);
}

Object.assign(FXP.moves, {
  pirComboLC(F) { Effects.spawn('pirMasterAnvil', { slot: F.slot }); },
  pirLCBeat(F, view, e) {
    const step = (e && e.o && e.o.step) || 1;
    const O = typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null;
    const p = O ? [O.x, O.y - 90] : pirTipOf(F, view);
    const rgb = F.pirTemp > 0 ? PIR_CYAN_RGB : step === 3 ? PIR_WHITE_RGB : step === 2 ? PIR_EMBER_RGB : PIR_RUBY_RGB;
    pirSparks(p[0], p[1], 8 + step * 4, { spread: 165, speed: 440 + step * 70, size: 3.6 + step * 0.3, rgb });
    if (step === 3) pirFinisherImpact(F, view);
  },

  pirComboLCF(F) { Effects.spawn('pirHotRail', { slot: F.slot }); },
  pirShoveSparksFx(F, view) {
    const tip = pirTipOf(F, view);
    pirSparks(tip[0], tip[1], 8, { dir: F.face > 0 ? -25 : -155, spread: 70, speed: 440, rgb: pirRgbOf(F) });
    Decals.skid(F.x, 44, F.face);
  },
  pirLCFShearFx(F, view) { pirFinisherImpact(F, view); },

  pirComboLCD(F) { Effects.spawn('pirStampPress', { slot: F.slot }); },
  pirLCDStep(F) {
    const x = F.x + F.face * 74;
    pirSparks(x, -36, 9, { spread: 160, speed: 420, rgb: pirRgbOf(F) });
  },
  pirLCDStampFx(F, view) { pirFinisherImpact(F, view); },

  pirComboLCU(F) { Effects.spawn('pirBlastFurnace', { slot: F.slot }); },
  pirLCUCrashFx(F, view) { pirFinisherImpact(F, view); },

  pirComboLCB(F) { Effects.spawn('pirGrindWheel', { slot: F.slot, dir: F.face }); },
  pirHurlBurstFx(F, view) {
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 12, alpha: 0.38 });
    pirFinisherImpact(F, view);
  },

  pirComboKC(F) { Effects.spawn('pirTwinBellows', { slot: F.slot }); },
  pirKCPump(F) {
    pirSparks(F.x + F.face * 68, -32, 7, { dir: F.face > 0 ? -15 : -165, spread: 60, speed: 460, rgb: pirRgbOf(F) });
  },
  pirKCFinalBlast(F, view) { pirFinisherImpact(F, view); },

  pirComboKCF(F) { Effects.spawn('pirSlagCart', { slot: F.slot }); },
  pirRailTrackFx(F) {
    const x = F.x + F.face * 44;
    pirSparks(x, -4, 8, { dir: F.face > 0 ? -30 : -150, spread: 60, speed: 400, rgb: PIR_EMBER_RGB });
    Decals.skid(F.x, 54, F.face);
  },
  pirKCFSpillFx(F, view) { pirFinisherImpact(F, view); },

  pirComboKCD(F) { Effects.spawn('pirCastMold', { slot: F.slot }); },
  pirKCDShatterFx(F, view) {
    const x = F.x + F.face * 72;
    if (pirK4()) Kairos.debris('pirIngot', x, -20, 8, { speed: 620, size: 9, spread: 170, dir: -90, color: 0xffb938, life: 1.1 });
    pirFinisherImpact(F, view);
  },

  pirComboKCU(F) { Effects.spawn('pirFoundryHoist', { slot: F.slot }); },
  pirBootSparksFx(F, view) {
    const f = view && view.S && view.S.fF ? view.S.fF : [F.x + F.face * 65, F.y - 45];
    pirSparks(f[0], f[1], 7, { dir: F.face > 0 ? -25 : -155, spread: 80, speed: 400, rgb: PIR_EMBER_RGB });
  },
  pirKCUDropFx(F, view) { pirFinisherImpact(F, view); },

  pirComboKCB(F) { Effects.spawn('pirColossalTongs', { slot: F.slot, dir: F.face }); },
});
