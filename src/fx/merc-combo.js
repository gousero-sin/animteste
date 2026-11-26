// The Ember Crucible — Azougue, o Alquimista Líquido: DEZ ESCULTURAS SÓLIDAS ÚNICAS para os 10 combos fluidos!
// Cada combo fluido tem o próprio FXD opaco em cromo espelhado + cinábrio/ouro/bronze e contorno grosso de nanquim (#10131a):
//  1. LC  -> FXD.mrcComboScytheMaulLance (Foice de Prata -> Malho de Amálgama -> Lança Helicoidal maiores que o corpo)
//  2. LCF -> FXD.mrcComboTsunami         (Onda Tsunami de Mercúrio Espelhado eriçada de agulhas cromadas)
//  3. LCD -> FXD.mrcComboScales          (Balança Alquímica Gigante de Hermes com correntes, dois pratos e peso de chumbo)
//  4. LCU -> FXD.mrcComboThermometer     (Tubo Barométrico/Termômetro de Vidro Gigante fervendo até 100° e estourando o bulbo)
//  5. LCB -> FXD.mrcComboMirror          (Espelho Oval Vertical de Mercúrio Líquido: mergulho com ondas concêntricas e estilhaço)
//  6. KC  -> FXD.mrcComboOuroboros       (Serpente Ouroboros de Cromo e Cinábrio mordendo a cauda e girando nos 5 chutes)
//  7. KCF -> FXD.mrcComboCoil            (Serpentina de Destilação de Vidro e Bronze disparando jato pressurizado de azougue)
//  8. KCD -> FXD.mrcComboSarcophagus     (Dentes/Sarcófago de Chumbo Alquímico fechando sobre o rival e abrindo em espinhos)
//  9. KCU -> FXD.mrcComboCaduceus        (Caduceu Alado de Mercúrio: dupla hélice de serpentes + asas de prata no topo)
// 10. KCB -> FXD.mrcComboHomunculus      (Fissão de Homúnculo: clone líquido de mercúrio atacando em pinça e reabsorvendo)
'use strict';

Object.assign(MVFX_SFX, {
  mrcLCFx: ['mrcBrew', 0.55], mrcLCFFx: ['mrcWhip', 0.6], mrcLCDFx: ['mrcBrew', 0.6],
  mrcLCUFx: ['mrcBrew', 0.65], mrcLCBFx: ['mrcMirror', 0.7], mrcKCFx: ['mrcWhip', 0.6],
  mrcKCFFx: ['mrcBrew', 0.65], mrcKCDFx: ['mrcHeavy', 0.6], mrcKCUFx: ['mrcBrew', 0.65],
  mrcKCBFx: ['mrcMirror', 0.7],
  mrcThreeFormsFx: ['mrcWhip', 0.8], mrcTideStepFx: ['mrcWhip', 0.35], mrcTideCrashFx: ['mrcHeavy', 0.8],
  mrcMirrorSpikesFx: ['mrcWhip', 0.65], mrcThermBurstFx: ['mrcHeavy', 0.85], mrcMirrorShatterFx: ['mrcHeavy', 0.85],
  mrcOrbBurstFx: ['mrcHeavy', 0.75], mrcSpurFanFx: ['mrcWhip', 0.35], mrcAnvilStampFx: ['mrcHeavy', 0.55],
  mrcAnvilCrushFx: ['mrcHeavy', 0.82], mrcSublimeFx: ['mrcDrop', 0.5],
});

const mrcFoeOfF = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const mrcFoePos = F => {
  const O = mrcFoeOfF(F);
  return O ? [O.x, O.y - 104] : [F.x + F.face * 115, F.y - 104];
};

// acompanha o combo enquanto ativo e apaga suavemente em 0.18s quando o golpe termina ou é interrompido
function mrcComboState(e, age, env) {
  const M = env && env.M ? env.M : (typeof G !== 'undefined' && G ? G.M : null);
  const F = M ? M.fighters[e.slot] : null, O = M ? M.fighters[1 - e.slot] : null;
  if (F && F.st === 'attack' && F.mv === e.mv) {
    e._mf = F.mf + (env && env.alpha ? env.alpha : 0);
    e._fx = F.x; e._fy = F.y; e._face = F.face; e._rub = F.mrcRubedoT > 0 ? 1 : 0;
    if (O) { e._ox = O.x; e._oy = O.y; }
    e.life = age + 0.22;
    return { F, O, mf: e._mf, fx: e._fx, fy: e._fy, ox: e._ox ?? (e._fx + e._face * 95), oy: e._oy ?? 0, face: e._face, rub: e._rub, a: Math.min(1, age * 14) };
  }
  if (e._end === undefined) e._end = age;
  const fade = 1 - (age - e._end) / 0.18;
  if (fade <= 0.01) { e.life = age; return null; }
  return { F, O, mf: (e._mf || 10) + (age - e._end) * 60, fx: e._fx || 0, fy: e._fy || 0, ox: e._ox || 90, oy: e._oy || 0, face: e._face || 1, rub: e._rub || 0, a: fade };
}

// ==================== 1. LC — TRÊS FORMAS (Foice de Prata, Malho de Amálgama, Lança Helicoidal) ====================
FXD.mrcComboScytheMaulLance = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, fy, face: f, rub, a } = st;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(fx + f * 24, fy - 110);
    ctx.scale(f, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    if (mf < 8.5) {
      // FORMA 1: FOICE DE PRATA COLOSSAL (210u de envergadura)
      const u = clamp((mf - 1) / 4.5, 0, 1), ang = lerp(-1.35, 0.55, Ease.o(u));
      ctx.rotate(ang);
      // haste longa de bronze e mercúrio
      mrcFill(ctx, [[-48, -5], [96, -7], [96, 7], [-48, 5]], MRC_BRONZE, MRC_INK, 2.8);
      // lâmina crescente gigantesca espelhada
      const blade = [[62, -12], [116, -34], [156, 22], [136, 98], [92, 134], [108, 76], [112, 18], [68, 8]];
      mrcFill(ctx, blade, mrcMetalGrad(ctx, 62, -34, 156, 134, rub), MRC_INK, 3.2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
      poly(ctx, [[112, -26], [148, 22], [130, 92]]); ctx.stroke();
      ctx.fillStyle = MRC_CINNABAR; circle(ctx, 88, -4, 9); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();
    } else if (mf < 16.8) {
      // FORMA 2: MALHO DE AMÁLGAMA COLOSSAL (martelo de guerra hexagonal espinhoso)
      const u = clamp((mf - 8.5) / 4.0, 0, 1), ang = lerp(-1.65, 0.32, Ease.o(u));
      ctx.rotate(ang);
      mrcFill(ctx, [[-36, -6], [88, -8], [88, 8], [-36, 6]], MRC_DEEP, MRC_INK, 2.8);
      const head = [[68, -56], [126, -64], [144, -22], [144, 22], [126, 64], [68, 56], [56, 0]];
      mrcFill(ctx, head, mrcMetalGrad(ctx, 56, -64, 144, 64, rub), MRC_INK, 3.4);
      // espigões frontais + cintas de ouro/bronze
      for (const sy of [-36, 0, 36]) mrcFill(ctx, [[142, sy - 10], [168, sy], [142, sy + 10]], MRC_CHROME_HI, MRC_INK, 2.2);
      ctx.strokeStyle = MRC_GOLD; ctx.lineWidth = 3.2;
      poly(ctx, [[86, -56], [86, 56]]); ctx.stroke();
      poly(ctx, [[118, -60], [118, 60]]); ctx.stroke();
      ctx.fillStyle = MRC_CINNABAR; circle(ctx, 102, 0, 12); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.2; ctx.stroke();
    } else {
      // FORMA 3: LANÇA HELICOIDAL DE 250u (broca espiralada de cromo e cinábrio)
      const u = clamp((mf - 17) / 4.5, 0, 1), L = lerp(95, 248, Ease.o(u));
      const cone = [[-22, -10], [28, -32], [L, 0], [28, 32], [-22, 10]];
      mrcFill(ctx, cone, mrcMetalGrad(ctx, -22, -32, L, 32, rub), MRC_INK, 3.2);
      // 4 aletas helicoidais espiraladas ao longo da lança
      for (let i = 0; i < 4; i++) {
        const x0 = 26 + i * (L - 44) / 4, x1 = x0 + (L - 44) / 4.3, w = 28 * (1 - i * 0.2);
        const sgnY = i % 2 ? 1 : -1;
        mrcFill(ctx, [[x0, -w * sgnY], [x1, w * 0.85 * sgnY], [x1 - 8, 0], [x0 + 8, 0]], i % 2 ? MRC_CINNABAR : '#ffffff', MRC_INK, 2.0);
      }
      mrcFill(ctx, [[14, -38], [28, -38], [28, 38], [14, 38]], MRC_BRONZE, MRC_INK, 2.4);
    }
    ctx.restore();
  },
};

// ==================== 2. LCF — MARÉ DE CROMO (Onda Tsunami eriçada de agulhas cromadas) ====================
FXD.mrcComboTsunami = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, face: f, rub, a } = st;
    const crash = clamp((mf - 23) / 6, 0, 1);
    const H = (178 + Math.sin(mf * 0.5) * 10 + crash * 36) * (1 - crash * 0.22);
    const W = 162 + crash * 54;
    const x0 = fx - f * 26;

    ctx.save();
    ctx.globalAlpha = a * (1 - crash * 0.35);
    ctx.translate(x0, -3);
    ctx.scale(f, 1);
    ctx.lineJoin = 'round';
    // corpo opaco da onda tsunami curvando sobre o rival (estritamente y <= -3)
    const wave = [
      [-34, 0], [-10, -H * 0.36], [26, -H * 0.82], [82, -H], [136, -H * 0.86],
      [112, -H * 0.58], [134, -H * 0.38], [W, -6], [42, 0],
    ];
    mrcFill(ctx, wave, mrcMetalGrad(ctx, -20, -H, W, 0, rub), MRC_INK, 3.4);
    // banda escura interna de reflexo líquido + crista branca especular
    mrcFill(ctx, [[16, -12], [44, -H * 0.65], [88, -H * 0.82], [96, -H * 0.52], [68, -12]], MRC_DEEP, null);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2;
    poly(ctx, [[22, -H * 0.78], [82, -H * 0.96], [132, -H * 0.84]]); ctx.stroke();

    // 9 agulhas cromadas eriçadas saltando da crista e da frente da onda!
    for (let i = 0; i < 9; i++) {
      const v = i / 8, by = lerp(-H * 0.94, -22, v), bx = lerp(88, W - 18, Math.sin(v * Math.PI * 0.85));
      const ang = lerp(-0.28, 0.16, v), L = (46 + (i % 3) * 16 + crash * 34);
      const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
      mrcFill(ctx, [
        [bx + nx * 7, by + ny * 7], [bx + ux * L, by + uy * L], [bx - nx * 7, by - ny * 7],
      ], i % 3 === 0 ? MRC_CINNABAR : MRC_CHROME_HI, MRC_INK, 2.2);
    }
    ctx.restore();
  },
};

// ==================== 3. LCD — POÇA ESPELHADA (Balança Alquímica Gigante de Hermes) ====================
FXD.mrcComboScales = {
  layer: 'front', life: 1.5,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, ox, face: f, rub, a } = st;
    const cx = lerp(fx, ox, 0.45), rise = Ease.o(clamp((mf - 2) / 10, 0, 1));
    // inclinação do travessão: ergue o prato do rival (mf 15..29) e despenca no golpe 31!
    const tilt = mf < 15 ? lerp(0, -0.26, clamp((mf - 4) / 10, 0, 1))
      : mf < 30 ? lerp(-0.26, -0.44, Ease.o(clamp((mf - 15) / 10, 0, 1)))
      : lerp(-0.44, 0.48, Ease.o(clamp((mf - 30) / 4, 0, 1)));
    const topY = -275 * rise, arm = 118;

    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineJoin = 'round';
    // pilar central de bronze e cromo com base piramidal seca (y <= -3)
    mrcFill(ctx, [[cx - 24, -3], [cx - 8, topY], [cx + 8, topY], [cx + 24, -3]], mrcMetalGrad(ctx, cx - 24, topY, cx + 24, -3, rub), MRC_INK, 3.0);
    mrcFill(ctx, [[cx - 34, -3], [cx - 22, -20], [cx + 22, -20], [cx + 34, -3]], MRC_BRONZE, MRC_INK, 2.4);

    // travessão de bronze ornamentado de Hermes
    const lx = cx - f * arm * Math.cos(tilt), ly = topY - arm * Math.sin(tilt);
    const rx = cx + f * arm * Math.cos(tilt), ry = topY + arm * Math.sin(tilt);
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 11; poly(ctx, [[lx, ly], [rx, ry]]); ctx.stroke();
    ctx.strokeStyle = MRC_BRONZE; ctx.lineWidth = 6.5; poly(ctx, [[lx, ly], [rx, ry]]); ctx.stroke();
    ctx.strokeStyle = MRC_GOLD_HI; ctx.lineWidth = 2.0; poly(ctx, [[lx, ly - 1.5], [rx, ry - 1.5]]); ctx.stroke();

    // olho central de cinábrio no fulcro
    ctx.fillStyle = MRC_CINNABAR; circle(ctx, cx, topY, 15); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.fillStyle = MRC_GOLD; circle(ctx, cx, topY, 6); ctx.fill();

    // função que desenha corrente + prato de mercúrio (hasWeight desenha o Peso de Chumbo Alquímico!)
    const drawPan = (px, py, chainL, hasWeight) => {
      const panY = Math.min(-8, py + chainL);
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.6;
      poly(ctx, [[px, py], [px - 34, panY]]); ctx.stroke();
      poly(ctx, [[px, py], [px + 34, panY]]); ctx.stroke();
      ctx.strokeStyle = MRC_CHROME; ctx.lineWidth = 1.6;
      poly(ctx, [[px, py], [px - 34, panY]]); ctx.stroke();
      poly(ctx, [[px, py], [px + 34, panY]]); ctx.stroke();
      // prato côncavo espelhado
      mrcFill(ctx, [[px - 44, panY], [px + 44, panY], [px + 30, panY + 14], [px - 30, panY + 14]], mrcMetalGrad(ctx, px - 44, panY, px + 44, panY + 14, rub), MRC_INK, 2.8);
      if (hasWeight) {
        // grande Peso Trapezoidal de Chumbo Alquímico com anel superior
        const wy = panY - (mf >= 30 ? 28 : 0);
        mrcFill(ctx, [[px - 26, wy], [px - 18, wy - 44], [px + 18, wy - 44], [px + 26, wy]], MRC_DEEP, MRC_INK, 2.8);
        ctx.strokeStyle = MRC_GOLD; ctx.lineWidth = 2.4;
        circle(ctx, px, wy - 50, 8); ctx.stroke();
        // cruz/foice de Saturno (chumbo) gravada no peso
        poly(ctx, [[px, wy - 36], [px, wy - 12]]); ctx.stroke();
        poly(ctx, [[px - 9, wy - 28], [px + 9, wy - 28]]); ctx.stroke();
      }
    };
    drawPan(lx, ly, 118, true);
    drawPan(rx, ry, 118, false);
    ctx.restore();
  },
};

// ==================== 4. LCU — TERMÔMETRO VIVO (Tubo Barométrico até 100° + estouro do bulbo!) ====================
FXD.mrcComboThermometer = {
  layer: 'front', life: 1.5,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, ox, face: f, a } = st;
    if (e._tx === undefined) e._tx = lerp(fx, ox, 0.72);
    const cx = lerp(e._tx, ox, 0.35), W = 68, H = 375;
    const boil = clamp((mf - 3) / 19, 0, 1), burst = clamp((mf - 27.5) / 6, 0, 1);

    ctx.save();
    ctx.globalAlpha = a * (1 - burst * 0.45);
    ctx.lineJoin = 'round';
    // tubo cilíndrico de vidro alquímico espesso
    ctx.fillStyle = 'rgba(215,240,255,0.28)';
    ctx.fillRect(cx - W / 2, -H, W, H - 14);
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 4.2;
    ctx.strokeRect(cx - W / 2, -H, W, H - 14);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
    poly(ctx, [[cx - W * 0.36, -24], [cx - W * 0.36, -H + 16]]); ctx.stroke();

    // coluna fervente interna de mercúrio vermelho-prata subindo até 100°!
    const mercH = lerp(42, H - 16, Ease.o(boil));
    const mg = ctx.createLinearGradient(cx - W * 0.3, 0, cx + W * 0.3, 0);
    mg.addColorStop(0, MRC_CINNABAR);
    mg.addColorStop(0.45, '#ff6d59');
    mg.addColorStop(0.75, MRC_CHROME_HI);
    mg.addColorStop(1, MRC_SHADE);
    ctx.fillStyle = mg;
    ctx.fillRect(cx - W * 0.28, -16 - mercH, W * 0.56, mercH);
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.4;
    ctx.strokeRect(cx - W * 0.28, -16 - mercH, W * 0.56, mercH);

    // bulbo inferior de bronze e cinábrio (acima do chão)
    mrcFill(ctx, [[cx - W * 0.62, -16], [cx + W * 0.62, -16], [cx + W * 0.5, -4], [cx - W * 0.5, -4]], MRC_BRONZE, MRC_INK, 2.6);
    ctx.fillStyle = MRC_CINNABAR; circle(ctx, cx, -26, W * 0.44); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.8; ctx.stroke();

    // escala graduada lateral (20° .. 100°)
    ctx.font = '700 13px "Bebas Neue", sans-serif';
    ctx.textAlign = 'left';
    for (let i = 1; i <= 5; i++) {
      const ty = -26 - i * ((H - 46) / 5);
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.2;
      poly(ctx, [[cx + W * 0.12, ty], [cx + W * 0.48, ty]]); ctx.stroke();
      ctx.strokeStyle = i === 5 && boil > 0.85 ? MRC_GOLD : MRC_CINNABAR; ctx.lineWidth = 1.8;
      poly(ctx, [[cx + W * 0.12, ty], [cx + W * 0.48, ty]]); ctx.stroke();
      if (i === 5 || i === 3) {
        const lbl = (i * 20) + '°';
        ctx.lineWidth = 3.5; ctx.strokeStyle = MRC_INK; ctx.strokeText(lbl, cx + W * 0.56, ty + 4);
        ctx.fillStyle = i === 5 ? MRC_GOLD : MRC_CHROME_HI; ctx.fillText(lbl, cx + W * 0.56, ty + 4);
      }
    }

    // bulbo superior: incha incandescente a 100° e ESTOURA em cacos no quadro 28!
    const topY = -H - 18;
    if (burst <= 0.02) {
      const bR = W * (0.52 + boil * 0.28 + Math.sin(mf * 1.1) * 0.04 * boil);
      mrcGlow(ctx, [cx, topY], bR * 2.1, boil * 0.9, MRC_CINN_RGB);
      ctx.fillStyle = boil > 0.8 ? MRC_CINNABAR : 'rgba(220,242,255,0.55)';
      circle(ctx, cx, topY, bR); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.2; ctx.stroke();
      ctx.fillStyle = '#ffffff'; circle(ctx, cx - bR * 0.32, topY - bR * 0.32, bR * 0.24); ctx.fill();
    } else {
      for (let i = 0; i < 10; i++) {
        const ang = i * TAU / 10 + 0.2, d = burst * 155;
        const sx = cx + Math.cos(ang) * d, sy = topY + Math.sin(ang) * d;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang + burst * 4);
        mrcFill(ctx, [[-14, -7], [14, 0], [-6, 11]], i % 2 ? '#dcf2ff' : MRC_GOLD, MRC_INK, 2.2);
        ctx.restore();
      }
      void f;
    }
    ctx.restore();
  },
};

// ==================== 5. LCB — PASSAGEM LÍQUIDA (Espelho Oval Vertical + ondas + estilhaço!) ====================
FXD.mrcComboMirror = {
  layer: 'front', life: 1.5,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, ox, rub, a } = st;
    if (e._mx === undefined) e._mx = lerp(fx, ox, 0.52);
    const mx = e._mx, my = -118, rx = 38, ry = 112;
    const shatter = clamp((mf - 23.5) / 6.5, 0, 1);

    ctx.save();
    ctx.globalAlpha = a;
    if (shatter <= 0.02) {
      const pop = Ease.o(clamp(mf / 4, 0, 1));
      ctx.translate(mx, my);
      ctx.scale(pop, pop);
      // moldura barroca alquímica de bronze e nanquim
      ctx.fillStyle = MRC_BRONZE;
      ctx.beginPath(); ctx.ellipse(0, 0, rx + 10, ry + 12, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 4.0; ctx.stroke();
      // coroamento superior do espelho
      mrcFill(ctx, [[-20, -ry - 6], [0, -ry - 32], [20, -ry - 6]], MRC_GOLD, MRC_INK, 2.6);
      ctx.fillStyle = MRC_CINNABAR; circle(ctx, 0, -ry - 14, 6.5); ctx.fill();

      // lâmina líquida espelhada oval
      const mg = mrcMetalGrad(ctx, -rx, -ry, rx, ry, rub);
      ctx.fillStyle = mg;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.8; ctx.stroke();

      // reflexos diagonais + ONDAS CONCÊNTRICAS quando Azougue mergulha dentro do espelho (mf 5..18)!
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, rx - 2, ry - 2, 0, 0, TAU); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 8;
      poly(ctx, [[-rx, -48], [rx, -88]]); ctx.stroke();
      poly(ctx, [[-rx, 42], [rx, 2]]); ctx.stroke();
      if (mf >= 5 && mf <= 22) {
        for (let i = 0; i < 4; i++) {
          const rk = ((mf * 0.11 + i * 0.25) % 1);
          ctx.strokeStyle = i % 2 ? MRC_CINNABAR : '#ffffff';
          ctx.lineWidth = 3.0 * (1 - rk * 0.5);
          ctx.beginPath(); ctx.ellipse(0, 8, rx * rk * 1.15, ry * rk * 0.92, 0, 0, TAU); ctx.stroke();
        }
      }
      ctx.restore();
    } else {
      // estilhaçamento completo do espelho oval em 12 fragmentos espelhados!
      ctx.globalAlpha = a * (1 - shatter * 0.75);
      for (let i = 0; i < 12; i++) {
        const ang = i * TAU / 12 + 0.3, sp = (85 + (i % 3) * 45) * Ease.o(shatter);
        const sx = mx + Math.cos(ang) * sp, sy = my + Math.sin(ang) * sp * 1.15;
        if (sy > -8) continue;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang + shatter * 5);
        mrcFill(ctx, [[-18, -10], [16, -4], [6, 16], [-12, 8]], i % 3 === 0 ? MRC_GOLD : MRC_CHROME_HI, MRC_INK, 2.4);
        ctx.restore();
      }
    }
    ctx.restore();
  },
};

// ==================== 6. KC — CHUTES DE AMÁLGAMA (Serpente Ouroboros de Cromo e Cinábrio) ====================
FXD.mrcComboOuroboros = {
  layer: 'front', life: 1.5,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, ox, oy, rub, a } = st;
    const cx = ox, cy = oy - 102;
    const snap = clamp((mf - 25.5) / 6, 0, 1);
    const R = (104 + snap * 48), spin = mf * 0.34;

    ctx.save();
    ctx.globalAlpha = a * (1 - snap * 0.55);
    ctx.translate(cx, cy);
    // 16 escamas articuladas da Serpente Ouroboros mordendo a própria cauda!
    const segs = 16;
    for (let i = segs - 1; i >= 0; i--) {
      const u = i / segs, ang = spin - u * TAU * (0.94 - snap * 0.22);
      const px = Math.cos(ang) * R, py = Math.sin(ang) * R * 0.62;
      const sz = lerp(20, 8, u);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang + Math.PI / 2);
      // espinho dorsal de cinábrio/ouro
      if (i % 2 === 0) mrcFill(ctx, [[-5, -sz * 0.6], [0, -sz * 1.45], [5, -sz * 0.6]], rub ? MRC_GOLD : MRC_CINNABAR, MRC_INK, 1.8);
      // placa escamosa espelhada
      mrcFill(ctx, [[-sz, 0], [0, -sz * 0.85], [sz * 1.15, 0], [0, sz * 0.85]], i % 3 === 0 ? MRC_CINNABAR : MRC_CHROME_HI, MRC_INK, 2.4);
      ctx.restore();
    }
    // cabeça coroada da Serpente Ouroboros com presas abertas mordendo a ponta da cauda!
    const hx = Math.cos(spin) * R, hy = Math.sin(spin) * R * 0.62;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(spin + Math.PI / 2);
    const jaw = 8 + snap * 16;
    mrcFill(ctx, [[-20, -14], [12, -18 - jaw * 0.4], [34, -jaw], [10, -4]], MRC_CHROME_HI, MRC_INK, 2.8);
    mrcFill(ctx, [[-20, 14], [12, 18 + jaw * 0.4], [34, jaw], [10, 4]], MRC_SHADE, MRC_INK, 2.8);
    // presas brancas + olho rubro
    mrcFill(ctx, [[22, -jaw], [28, -jaw + 11], [17, -jaw + 2]], '#ffffff', MRC_INK, 1.6);
    mrcFill(ctx, [[22, jaw], [28, jaw - 11], [17, jaw - 2]], '#ffffff', MRC_INK, 1.6);
    ctx.fillStyle = MRC_CINNABAR; circle(ctx, 4, -9, 5.5); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
    ctx.restore();
  },
};

// ==================== 7. KCF — MERCÚRIO LANÇADO (Serpentina de Destilação de Vidro e Bronze) ====================
FXD.mrcComboCoil = {
  layer: 'front', life: 1.5,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, fy, face: f, rub, a } = st;
    const blast = clamp((mf - 21.5) / 5.5, 0, 1);
    const x0 = fx + f * 18, y0 = fy - 104, L = 186;

    ctx.save();
    ctx.globalAlpha = a * (1 - blast * 0.4);
    ctx.translate(x0, y0);
    ctx.scale(f, 1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // trilho estrutural de bronze sustentando a serpentina
    mrcFill(ctx, [[-12, -38], [L, -26], [L, -18], [-12, -30]], MRC_BRONZE, MRC_INK, 2.2);
    mrcFill(ctx, [[-12, 30], [L, 18], [L, 26], [-12, 38]], MRC_BRONZE, MRC_INK, 2.2);

    // tubo helicoidal de vidro/cromo (4 espiras completas)
    const coil = [];
    const N = 48;
    for (let i = 0; i <= N; i++) {
      const u = i / N, a0 = u * TAU * 4;
      coil.push([u * (L - 22), Math.sin(a0) * lerp(34, 22, u)]);
    }
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 15; poly(ctx, coil); ctx.stroke();
    ctx.strokeStyle = '#dcf2ff'; ctx.lineWidth = 10; poly(ctx, coil); ctx.stroke();

    // pulso pressurizado de azougue e cinábrio correndo pelas espiras rumo à ponteira!
    const prog = clamp((mf - 2) / 19.5, 0, 1);
    const i1 = Math.max(2, Math.round(prog * N)), i0 = Math.max(0, i1 - 14);
    const slug = coil.slice(i0, i1 + 1);
    if (slug.length > 1) {
      ctx.strokeStyle = rub ? MRC_GOLD : MRC_CINNABAR; ctx.lineWidth = 8.5; poly(ctx, slug); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; poly(ctx, slug); ctx.stroke();
    }

    // bocal canhão de bronze na ponteira direita
    mrcFill(ctx, [[L - 26, -24], [L + 12, -32], [L + 12, 32], [L - 26, 24]], MRC_BRONZE, MRC_INK, 2.8);
    // jato explosivo pressurizado na ponteira no quadro 22!
    if (blast > 0.01) {
      const jL = 175 * Ease.o(blast);
      mrcFill(ctx, [[L + 10, -14], [L + 10 + jL, -34], [L + 34 + jL, 0], [L + 10 + jL, 34], [L + 10, 14]], mrcMetalGrad(ctx, L, -34, L + jL, 34, rub), MRC_INK, 3.0);
    }
    ctx.restore();
  },
};

// ==================== 8. KCD — BIGORNA DE CHUMBO (Dentes/Sarcófago de Chumbo Alquímico) ====================
FXD.mrcComboSarcophagus = {
  layer: 'front', life: 1.5,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, ox, rub, a } = st;
    if (e._sx === undefined) e._sx = ox;
    const cx = lerp(e._sx, ox, 0.5), H = 192;
    // abre (mf 1..8) -> fecha trancando com dentes (mf 9..18) -> explode abrindo em espinhos cromados (mf >= 19)!
    const rise = Ease.o(clamp(mf / 5, 0, 1));
    const gap = mf < 9 ? lerp(72, 4, Ease.o(clamp((mf - 4) / 5, 0, 1)))
      : mf < 18.8 ? 2 + Math.sin(mf * 1.8) * 2
      : lerp(2, 108, Ease.o(clamp((mf - 18.8) / 5, 0, 1)));
    const burst = clamp((mf - 18.8) / 5.5, 0, 1);

    ctx.save();
    ctx.globalAlpha = a * (1 - clamp((mf - 26) / 6, 0, 1));
    ctx.lineJoin = 'round';

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(cx + side * gap, -3);
      ctx.rotate(side * burst * 0.42);
      const hh = H * rise;
      // metade blindada do Sarcófago de Chumbo com 4 dentes internos de cromo!
      const half = [
        [side * 54, 0], [side * 62, -hh * 0.68], [side * 34, -hh], [0, -hh * 0.96],
        [side * 16, -hh * 0.78], [-side * 6, -hh * 0.62], [side * 16, -hh * 0.46],
        [-side * 6, -hh * 0.3], [side * 14, -hh * 0.14], [0, 0],
      ];
      mrcFill(ctx, half, side < 0 ? MRC_DEEP : MRC_SHADE, MRC_INK, 3.2);
      // dentes cromados brilhantes + rebites de ouro alquímico
      for (const ky of [0.3, 0.62, 0.92]) {
        mrcFill(ctx, [[side * 14, -hh * (ky + 0.07)], [-side * 8, -hh * ky], [side * 14, -hh * (ky - 0.07)]], MRC_CHROME_HI, MRC_INK, 2.0);
        ctx.fillStyle = MRC_GOLD; circle(ctx, side * 38, -hh * ky, 4.5); ctx.fill();
        ctx.strokeStyle = MRC_INK; ctx.lineWidth = 1.5; ctx.stroke();
      }
      ctx.restore();
    }

    // estouro central de espinhos cromados gigantes quando o sarcófago se abre no quadro 19!
    if (burst > 0.02) {
      for (let i = -3; i <= 3; i++) {
        const ang = (-90 + i * 19) * DEG, sL = (145 + (3 - Math.abs(i)) * 26) * Ease.o(burst);
        const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
        mrcFill(ctx, [
          [cx + nx * 10, -8 + ny * 10], [cx + ux * sL, -8 + uy * sL], [cx - nx * 10, -8 - ny * 10],
        ], i === 0 ? (rub ? MRC_GOLD : MRC_CINNABAR) : MRC_CHROME_HI, MRC_INK, 2.6);
      }
    }
    ctx.restore();
  },
};

// ==================== 9. KCU — SUBLIMAÇÃO (Caduceu Alado de Mercúrio: dupla hélice + asas de prata!) ====================
FXD.mrcComboCaduceus = {
  layer: 'front', life: 1.6,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, ox, rub, a } = st;
    const cx = lerp(fx, ox, 0.52);
    const grow = Ease.o(clamp((mf - 1) / 14, 0, 1));
    const wings = Ease.o(clamp((mf - 14) / 7, 0, 1));
    const slam = clamp((mf - 25.5) / 6, 0, 1);
    const H = 365 * grow;

    ctx.save();
    ctx.globalAlpha = a * (1 - slam * 0.45);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // 1. Bastão central de ouro/bronze de Hermes coroado por esfera solar
    mrcFill(ctx, [[cx - 7, -4], [cx - 5, -H], [cx + 5, -H], [cx + 7, -4]], MRC_BRONZE, MRC_INK, 2.8);
    ctx.strokeStyle = MRC_GOLD_HI; ctx.lineWidth = 2.0; poly(ctx, [[cx, -8], [cx, -H]]); ctx.stroke();

    // 2. ASAS COLOSSAIS DE PRATA ESPELHADA no topo do Caduceu (300u de envergadura!)
    if (wings > 0.02) {
      const wy = -H + 26;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + side * 8, wy);
        ctx.scale(side * wings, wings);
        ctx.rotate(-0.18 + slam * 0.42);
        // 5 penas metálicas longas escalonadas
        for (let p = 4; p >= 0; p--) {
          const pa = -0.34 + p * 0.22, pL = 152 - p * 18, pw = 18;
          ctx.save(); ctx.rotate(pa);
          mrcFill(ctx, [[0, -pw * 0.5], [pL * 0.68, -pw], [pL, -2], [pL * 0.72, pw * 0.7], [0, pw * 0.4]], p === 0 ? '#ffffff' : mrcMetalGrad(ctx, 0, -pw, pL, pw, rub), MRC_INK, 2.5);
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // 3. Duas serpentes líquidas cromadas subindo em dupla hélice em torno do bastão!
    for (let s = 0; s < 2; s++) {
      const pts = [];
      for (let i = 0; i <= 22; i++) {
        const u = i / 22, ang = u * TAU * 2.2 + mf * 0.22 + s * Math.PI;
        pts.push([cx + Math.sin(ang) * lerp(58, 28, u), -8 - u * (H - 28)]);
      }
      const rb = mrcRibbon(pts, 15, 9, 4);
      mrcFill(ctx, rb.outline, s === 0 ? MRC_CHROME_HI : (rub ? MRC_GOLD : MRC_CHROME), MRC_INK, 2.4);
      // cabeça da serpente no topo olhando para o bastão
      const head = pts[pts.length - 1], side = s === 0 ? -1 : 1;
      mrcFill(ctx, [[head[0], head[1] - 10], [cx + side * 14, head[1] - 4], [head[0], head[1] + 8], [head[0] + side * 12, head[1]]], MRC_CINNABAR, MRC_INK, 2.2);
    }

    // orbe dourado no ápice do Caduceu
    ctx.fillStyle = MRC_GOLD; circle(ctx, cx, -H - 12, 16); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.0; ctx.stroke();
    ctx.fillStyle = '#ffffff'; circle(ctx, cx - 5, -H - 17, 5); ctx.fill();
    ctx.restore();
  },
};

// ==================== 10. KCB — INVERSÃO DO ESPELHO (Fissão de Homúnculo em pinça + reabsorção!) ====================
FXD.mrcComboHomunculus = {
  layer: 'front', life: 1.6,
  draw(ctx, e, age, env) {
    const st = mrcComboState(e, age, env);
    if (!st) return;
    const { mf, fx, fy, ox, oy, rub, a } = st;
    if (mf < 4) return;
    // fissão (mf 4..9) -> pinça do lado oposto ao de Azougue (mf 9..25) -> reabsorção no peito de Azougue (mf 26..32)!
    const split = Ease.o(clamp((mf - 4) / 5, 0, 1));
    const reabsorb = Ease.i2(clamp((mf - 25) / 6.5, 0, 1));
    const mirrorX = ox + (ox - fx);
    const cx = lerp(lerp(fx, mirrorX, split), fx, reabsorb);
    const cy = lerp(oy, fy, reabsorb);
    const cFace = sgn(ox - cx) || 1;
    const sc = (1 - reabsorb * 0.65) * (0.65 + split * 0.35);
    const slash = (mf >= 11 && mf <= 15) || (mf >= 18 && mf <= 22);

    ctx.save();
    ctx.globalAlpha = a * (1 - reabsorb * 0.75);

    // cordão duplo de fissão de mercúrio ligando Azougue ao clone através do rival!
    for (const dy of [-118, -76]) {
      const midY = dy + Math.sin(mf * 0.7 + dy) * 18;
      const tether = catmullPts([[fx, fy + dy], [ox, oy + midY], [cx, cy + dy]], 3);
      ctx.strokeStyle = MRC_INK; ctx.lineWidth = 6.5; poly(ctx, tether); ctx.stroke();
      ctx.strokeStyle = rub ? MRC_GOLD : MRC_CHROME_HI; ctx.lineWidth = 3.0; poly(ctx, tether); ctx.stroke();
    }

    // silhueta articulada opaca do CLONE DE HOMÚNCULO LÍQUIDO (172u de altura, contorno grosso #10131a!)
    ctx.translate(cx, cy - 3);
    ctx.scale(cFace * sc, sc);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const g = mrcMetalGrad(ctx, -38, -172, 96, 0, rub);

    // manto líquido e tronco do Homúnculo
    const coat = [[-42, -2], [-24, -76], [-18, -134], [14, -136], [24, -76], [32, -8], [4, -22], [-18, -4]];
    mrcFill(ctx, coat, g, MRC_INK, 3.2);
    // gola alta + cabeça lisa espelhada + olho de cinábrio
    mrcFill(ctx, [[-20, -132], [-26, -154], [10, -148], [14, -132]], MRC_BRONZE, MRC_INK, 2.2);
    ctx.fillStyle = '#ffffff'; circle(ctx, 2, -152, 17); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 3.0; ctx.stroke();
    ctx.fillStyle = MRC_CINNABAR;
    ctx.beginPath(); ctx.ellipse(9, -152, 6.5, 3.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = MRC_GOLD; circle(ctx, 4, -108, 9); ctx.fill();
    ctx.strokeStyle = MRC_INK; ctx.lineWidth = 2.0; ctx.stroke();

    // braço-lâmina de mercúrio estocando em pinça contra as costas do rival!
    const bL = slash ? 128 : 66;
    const armBlade = [[6, -124], [38, -132], [bL, slash ? -104 : -114], [42, -104], [6, -108]];
    mrcFill(ctx, armBlade, '#ffffff', MRC_INK, 2.8);
    ctx.strokeStyle = MRC_CINNABAR; ctx.lineWidth = 2.2;
    poly(ctx, [[18, -118], [bL * 0.85, slash ? -106 : -114]]); ctx.stroke();
    ctx.restore();
  },
};

// ---------- gatilhos FXP.moves dos 10 combos fluidos ----------
function mrcSpawnCombo(name, mv, F, life = 1.5) {
  Effects.spawn(name, { slot: F.slot, mv, life });
}

Object.assign(FXP.moves, {
  mrcLCFx(F) { mrcSpawnCombo('mrcComboScytheMaulLance', 'LC', F, 1.45); },
  mrcLCFFx(F) { mrcSpawnCombo('mrcComboTsunami', 'LCF', F, 1.45); },
  mrcLCDFx(F) { mrcSpawnCombo('mrcComboScales', 'LCD', F, 1.55); },
  mrcLCUFx(F) { mrcSpawnCombo('mrcComboThermometer', 'LCU', F, 1.55); },
  mrcLCBFx(F) { mrcSpawnCombo('mrcComboMirror', 'LCB', F, 1.55); },
  mrcKCFx(F) { mrcSpawnCombo('mrcComboOuroboros', 'KC', F, 1.55); },
  mrcKCFFx(F) { mrcSpawnCombo('mrcComboCoil', 'KCF', F, 1.55); },
  mrcKCDFx(F) { mrcSpawnCombo('mrcComboSarcophagus', 'KCD', F, 1.55); },
  mrcKCUFx(F) { mrcSpawnCombo('mrcComboCaduceus', 'KCU', F, 1.6); },
  mrcKCBFx(F) { mrcSpawnCombo('mrcComboHomunculus', 'KCB', F, 1.65); },

  mrcThreeFormsFx(F, view) {
    const p = mrcHandPos(F, view), fp = mrcFoePos(F);
    Effects.spawn('mrcSpikes', { p, r: 125, n: 7, dir: F.face > 0 ? 0 : 180, spread: 42, w: 7 });
    Effects.spawn('mrcSigil', { p: fp, r0: 18, r1: 120, color: MRC_GOLD, life: 0.36 });
  },
  mrcTideStepFx(F, view) {
    const p = mrcHandPos(F, view);
    mrcBeads(p[0], p[1], 5, { dir: F.face > 0 ? -25 : -155, spread: 65, speed: 340, size: 3.4 });
  },
  mrcTideCrashFx(F) {
    const p = mrcFoePos(F);
    Effects.spawn('mrcSpikes', { p: [p[0] - F.face * 24, p[1]], r: 120, n: 10, dir: F.face > 0 ? 0 : 180, spread: 150 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.35 });
    if (mrcK4()) Kairos.gust(F.x, F.face * 680, 260);
    Camera.shake(9, 0.24);
  },
  mrcMirrorSpikesFx(F) {
    Effects.spawn('mrcSpikes', { p: [F.x + F.face * 64, -10], r: 145, n: 9, dir: -90, spread: 75, w: 8 });
  },
  mrcThermBurstFx(F) {
    const p = mrcFoePos(F);
    mrcBeads(p[0], p[1] - 40, 16, { fill: MRC_CINNABAR, spread: 360, speed: 520, size: 4.5 });
    Effects.spawn('mrcSigil', { p, r0: 20, r1: 145, color: MRC_GOLD, life: 0.38 });
    Camera.shake(10, 0.25);
  },
  mrcMirrorShatterFx(F) {
    const p = mrcFoePos(F);
    mrcBeads(p[0], p[1], 14, { fill: '#ffffff', spread: 360, speed: 500, size: 4.2 });
    if (mrcK4()) { Kairos.wave(p[0], p[1], { amp: 20, r: 300, life: 0.3 }); Kairos.chroma(0.22, 0.15); }
    Camera.shake(10, 0.25);
  },
  mrcOrbBurstFx(F) {
    const p = mrcFoePos(F);
    Effects.spawn('mrcSpikes', { p, r: 125, n: 12, spread: 360, fill: MRC_GOLD });
    Effects.spawn('mrcSigil', { p, r0: 24, r1: 165, color: MRC_GOLD, life: 0.4 });
    if (mrcK4()) { Kairos.wave(p[0], p[1], { amp: 20, r: 300, life: 0.3 }); Kairos.chroma(0.22, 0.15); }
  },
  mrcSpurFanFx(F, view) {
    const f = view && view.S && view.S.fF ? view.S.fF : [F.x, F.y - 60];
    Effects.spawn('mrcArc', { p: f.slice(), r: 80, face: F.face, a0: -70, a1: 50, w: 14, life: 0.18 });
  },
  mrcAnvilStampFx(F) {
    Effects.spawn('mrcSigil', { p: [F.x, -6], r0: 14, r1: 88, flat: 0.25, color: MRC_CHROME, life: 0.28 });
    Camera.shake(4, 0.12);
  },
  mrcAnvilCrushFx(F) {
    Effects.spawn('mrcSpikes', { p: [F.x + F.face * 36, -8], r: 124, n: 11, dir: -90, spread: 165 });
    Decals.crack(F.x + F.face * 36, 58, 6, 3);
    if (mrcK4()) Kairos.wave(F.x + F.face * 36, -10, { amp: 18, r: 260, life: 0.3 });
    Camera.shake(9, 0.24);
  },
  mrcSublimeFx(F, view) {
    const c = mrcChestPos(F, view);
    mrcBeads(c[0], c[1], 8, { fill: MRC_GOLD, spread: 360, speed: 360, size: 3.8 });
  },
});
