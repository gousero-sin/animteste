// The Ember Crucible — As 10 Peças Pirotécnicas Únicas dos Combos Fluidos de Hanabi, a Artífice da Pólvora.
// Nenhuma se repete e nenhuma usa pavChrys: todas são peças sólidas, grandes e com contorno de tinta #141218!
//  LC  pavTezutsuRack   — Cavalete de 3 tubos Tezutsu disparando colunas Rubra, Esmeralda e Violeta em sequência
//  LCF pavPaperDragon   — Dragão de Papel e Fogo de Festival envolvendo a corrida até a mordida explosiva
//  LCD pavPanchaoStrip  — Fita vermelha de 18 bombinhas Panchão estourando em zigue-zague no chão até a Bomba-Mãe
//  LCU pavTwinRockets   — Dois Rojões Gêmeos Listrados subindo com hélice trançada de fumaça e salgueiro no topo
//  LCB pavGiantWheel    — Roda Catarina Gigante de 6 Tubos girando entre os dois e arremessada pelo chute
//  KC  pavKamuroCanopy  — Dossel arqueado de Chuva de Ouro (Kamuro) se abrindo atrás da dança inteira
//  KCF pavImperialTripod— Morteiro em Tripé de Artilharia Imperial disparando feixe de anéis sônicos e estrelas
//  KCD pavStarMine      — Tubo de Mina Estelar (Star Mine) abrindo leque vulcânico em V de 12 caudas de cometa
//  KCU pavSkyLadder     — Escada Celeste de Fogo (Sky Ladder) acendendo degrau por degrau rumo ao céu
//  KCB pavChochinVeil   — Cordão de 5 Lanternas Chōchin Acesas + Cortina de Fumaça Colorida que explode no fim
'use strict';

Object.assign(MVFX_SFX, {
  pavComboLcFx: ['pavMortar', 0.7], pavComboLcBurst: ['pavBloom', 0.9],
  pavComboLcfFx: ['pavWhistle', 0.7], pavComboLcfBurst: ['pavBloom', 0.9],
  pavComboLcdFx: ['pavCrackle', 0.75], pavComboLcdBurst: ['pavBloom', 0.9],
  pavComboLcuFx: ['pavWhistle', 0.8], pavComboLcuBurst: ['pavBloom', 0.9],
  pavComboLcbFx: ['pavCrackle', 0.75], pavComboLcbBurst: ['pavBloom', 0.9],
  pavComboKcFx: ['pavPop', 0.65], pavComboKcBurst: ['pavBloom', 0.9],
  pavComboKcfFx: ['pavHiss', 0.6], pavComboKcfBurst: ['pavMortar', 1.0],
  pavComboKcdFx: ['pavPop', 0.65], pavComboKcdBurst: ['pavBloom', 0.95],
  pavComboKcuFx: ['pavWhistle', 0.75], pavComboKcuBurst: ['pavBloom', 0.9],
  pavComboKcbFx: ['pavCrackle', 0.7], pavComboKcbBurst: ['pavBloom', 0.95],
});

const pavVictim = (env, e) => env.M.fighters[1 - e.slot];
const pavInCombo = (env, e, id) => {
  const F = env.M.fighters[e.slot];
  return F && F.st === 'attack' && F.mv === id;
};
function pavComboFade(e, age, env, id, tail = 0.22) {
  if (e.endT === undefined && !pavInCombo(env, e, id)) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? 1 : clamp(1 - (age - e.endT) / tail, 0, 1);
}

// ---------- 1. LC: Cavalete Tezutsu de 3 Tubos (Rubro, Esmeralda, Violeta) ----------
FXD.pavTezutsuRack = {
  layer: 'front', life: 0.95,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], k = pavComboFade(e, age, env, 'LC', 0.22);
    if (k <= 0.02) return;
    const f = e.face || F.face, mf = F.mv === 'LC' ? F.mf : 28;
    const x0 = e.x, up = Ease.back(Math.min(1, age / 0.08));

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(x0, -2);
    ctx.scale(f, up);

    // Colunas de fogo sólido disparadas em sequência (tubo 0 f>=3, tubo 1 f>=11, tubo 2 f>=21)
    const triggers = [3, 11, 21];
    const angles = [-0.28, -0.18, -0.08];
    for (let i = 0; i < 3; i++) {
      if (mf < triggers[i]) continue;
      const dt = Math.max(0, (mf - triggers[i]) / 12), burstK = 1 - clamp((mf - triggers[i] - 8) / 14, 0, 0.7);
      const S0 = PAV_SALTS[i], tx = -12 + i * 20, ty = -38 - i * 4;
      const len = (135 + i * 28) * Math.min(1, dt * 3.2) * burstK, w = (15 + i * 4) * burstK;
      ctx.save();
      ctx.translate(tx, ty); ctx.rotate(angles[i]);
      pavInkPoly(ctx, [
        [0, -9], [len * 0.65, -w], [len, -w * 0.4], [len * 1.08, 0], [len, w * 0.4], [len * 0.65, w], [0, 9],
      ], S0.hex, 2.8);
      pavInkPoly(ctx, [[6, -4], [len * 0.72, -w * 0.36], [len * 0.88, 0], [len * 0.72, w * 0.36], [6, 4]], '#fff4b8', 0);
      pavStar(ctx, len * 0.95, 0, 11 + i * 2, 6, 0.38, '#ffffff', env.time * 14 + i);
      ctx.restore();
    }

    // Cavalete de madeira escura + 3 tubos Tezutsu envoltos em corda trançada
    pavInkPoly(ctx, [[-28, 2], [-18, -28], [40, -28], [50, 2], [40, 2], [32, -18], [-10, -18], [-18, 2]], '#5c3c24', 2.6);
    for (let i = 0; i < 3; i++) {
      const tx = -14 + i * 20, ty = -14 - i * 3;
      ctx.save();
      ctx.translate(tx, ty); ctx.rotate(angles[i] - Math.PI / 2);
      pavInkPoly(ctx, [[-9, -30], [9, -30], [8, 8], [-8, 8]], '#c89b54', 2.4);
      // Aros de corda preta e boca de ferro da cor do Sal
      for (const yy of [-22, -10, 0]) {
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 3.2;
        poly(ctx, [[-8.5, yy], [8.5, yy]]); ctx.stroke();
      }
      pavInkPoly(ctx, [[-10, -32], [10, -32], [10, -26], [-10, -26]], PAV_SALTS[i].hex, 2.0);
      ctx.restore();
    }
    ctx.restore();
  },
};

// ---------- 2. LCF: Dragão de Papel e Fogo de Festival ----------
FXD.pavPaperDragon = {
  layer: 'front', life: 1.0,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'LCF', 0.22);
    if (k <= 0.02) return;
    const f = F.face, t = env.time, mf = F.mv === 'LCF' ? F.mf : 25;
    const bite = mf >= 21 ? Ease.o(Math.min(1, (mf - 20) / 4)) : 0;
    const hx = (D ? lerp(F.x + f * 68, D.x, 0.55) : F.x + f * 84) + f * bite * 24;
    const hy = F.y - 92 + Math.sin(t * 18) * 8;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Corpo ondulante de 9 gomos de papel festivo e chamas tricolores envolvendo Hanabi
    const spine = [];
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      spine.push([
        hx - f * u * 185,
        hy + Math.sin(t * 20 - u * 5.2) * (18 * (1 - u * 0.3)) + u * 12,
      ]);
    }
    for (let i = 8; i >= 0; i--) {
      const p = spine[i], r = (22 - i * 1.4) * (1 + bite * 0.18);
      const col = i % 3 === 0 ? '#e83845' : i % 3 === 1 ? '#2ce8a2' : '#ffe596';
      // Crista dorsal de chama
      pavInkPoly(ctx, [
        [p[0] - f * r * 0.6, p[1] - r * 0.4],
        [p[0] - f * r * 1.2, p[1] - r * 1.45],
        [p[0] + f * r * 0.3, p[1] - r * 0.7],
      ], '#ff9eb0', 2.0);
      pavInkCircle(ctx, p[0], p[1], r, col, 2.6);
      ctx.strokeStyle = '#fff4b8'; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(p[0], p[1], r * 0.58, -0.8, 0.8); ctx.stroke();
    }

    // Cabeça pintada do Dragão de Festival (abre e fecha a mandíbula na mordida f=22!)
    const jaw = bite > 0 ? (1 - bite) * 0.52 + 0.05 : 0.32 + 0.16 * Math.sin(t * 22);
    ctx.save();
    ctx.translate(hx, hy); ctx.scale(f * (1 + bite * 0.25), 1 + bite * 0.25);
    // Chifres de latão e papel dourado
    pavInkPoly(ctx, [[-12, -16], [-42, -40], [-18, -32], [-2, -20]], '#ffe596', 2.5);
    // Maxilar superior vermelho-laca
    ctx.save(); ctx.rotate(-jaw);
    pavInkPoly(ctx, [[-18, -18], [20, -24], [46, -10], [38, 0], [-14, 0]], '#e83845', 2.8);
    for (let i = 0; i < 4; i++) pavInkPoly(ctx, [[6 + i * 8, 0], [10 + i * 8, 9], [14 + i * 8, 0]], '#ffffff', 1.6);
    pavInkCircle(ctx, 8, -13, 6.2, '#2ce8a2', 2.0);
    ctx.fillStyle = PAV_INK; circle(ctx, 9.5, -13, 2.3); ctx.fill();
    ctx.restore();
    // Maxilar inferior esmeralda/ouro
    ctx.save(); ctx.rotate(jaw);
    pavInkPoly(ctx, [[-14, 2], [36, 2], [40, 12], [12, 20], [-16, 14]], '#d9a543', 2.8);
    for (let i = 0; i < 3; i++) pavInkPoly(ctx, [[8 + i * 8, 2], [12 + i * 8, -7], [16 + i * 8, 2]], '#ffffff', 1.6);
    ctx.restore();
    ctx.restore();
    ctx.restore();
  },
};

// ---------- 3. LCD: Fita Vermelha de 18 Bombinhas Panchão + Bomba-Mãe Octogonal ----------
FXD.pavPanchaoStrip = {
  layer: 'front', life: 1.05,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'LCD', 0.24);
    if (k <= 0.02) return;
    const f = e.face || F.face, mf = F.mv === 'LCD' ? F.mf : 32;
    const unroll = Ease.o(Math.min(1, age / 0.14));
    const xStart = e.x, xEnd = D ? lerp(e.x + f * 175, D.x + f * 45, 0.65) : e.x + f * 185;
    const n = 18, poppedTo = Math.floor(clamp((mf - 3) / 24, 0, 1) * n);

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round';

    // Pavio central vermelho desenrolado rente ao chão
    const fusePts = [];
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * unroll;
      fusePts.push([lerp(xStart, xEnd, u), -8 - Math.sin(i * 1.4) * 3]);
    }
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6.2; poly(ctx, fusePts); ctx.stroke();
    ctx.strokeStyle = '#d9a543'; ctx.lineWidth = 3.0; poly(ctx, fusePts); ctx.stroke();

    // As 18 bombinhas vermelhas em zigue-zague: inteiras à frente da brasa, estourando na brasa!
    for (let i = 0; i < n; i++) {
      if (i / n > unroll) break;
      const cx = lerp(xStart, xEnd, (i + 0.5) / n), side = i % 2 ? 1 : -1;
      const cy = -10 - (side > 0 ? 10 : 2);
      if (i < poppedTo - 1) {
        // Papel picado vermelho no chão onde já estourou
        ctx.fillStyle = '#981b27';
        ctx.fillRect(cx - 4, -5, 8, 3);
      } else if (i === poppedTo || i === poppedTo - 1) {
        // Estouro dentado da bombinha da vez!
        pavStar(ctx, cx, cy - 6, 19, 7, 0.36, PAV_INK, i);
        pavStar(ctx, cx, cy - 6, 15, 7, 0.34, i % 2 ? '#ff3b5c' : '#c45cff', i);
        pavStar(ctx, cx, cy - 6, 8, 5, 0.4, '#fff4b8', -i);
      } else {
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(side * 0.48 * f);
        pavInkPoly(ctx, [[-4.5, -10], [4.5, -10], [4.5, 10], [-4.5, 10]], '#e83845', 1.8);
        ctx.fillStyle = '#ffe596'; ctx.fillRect(-3.5, -8, 7, 3); ctx.fillRect(-3.5, 5, 7, 3);
        ctx.restore();
      }
    }

    // Bomba-Mãe Octogonal no fim da fita (explode no quadro 29!)
    const mx = lerp(xStart, xEnd, unroll), my = -22;
    if (mf < 29) {
      const pulse = mf > 22 ? 1 + 0.16 * Math.sin(env.time * 40) : 1;
      ctx.save(); ctx.translate(mx, my); ctx.scale(pulse, pulse);
      const oct = [];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + Math.PI / 8;
        oct.push([Math.cos(a) * 18, Math.sin(a) * 18]);
      }
      pavInkPoly(ctx, oct, '#e83845', 2.6);
      pavInkCircle(ctx, 0, 0, 9, '#ffe596', 2.0);
      ctx.restore();
    } else {
      const boomK = clamp((mf - 29) / 10, 0, 1), R = 86 * Ease.o(Math.min(1, boomK * 2.2));
      pavStar(ctx, mx, -38, R, 10, 0.42, PAV_INK, 0.2);
      pavStar(ctx, mx, -38, R * 0.88, 10, 0.38, '#ff3b5c', 0.2);
      pavStar(ctx, mx, -38, R * 0.52, 8, 0.44, '#fff4b8', -0.2);
    }
    ctx.restore();
  },
};

// ---------- 4. LCU: Dois Rojões Gêmeos Listrados + Hélice Trançada + Salgueiro ----------
FXD.pavTwinRockets = {
  layer: 'front', life: 1.05,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'LCU', 0.26);
    if (k <= 0.02) return;
    const mf = F.mv === 'LCU' ? F.mf : 28, cx = D ? (F.x + D.x) / 2 : F.x + F.face * 34;
    const topY = Math.min(-80, (D ? Math.min(F.y, D.y) : F.y) - 68);

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round';

    // Hélice dupla trançada de fumaça branca opaca e estrelas coloridas desde o chão até o topo
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16, yy = lerp(-12, topY, u);
        const xx = cx + Math.sin(u * 7.5 - env.time * 16 + sIdx * Math.PI) * 38;
        pts.push([xx, yy]);
      }
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 11; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = sIdx === 0 ? '#f7efe2' : '#ffe596'; ctx.lineWidth = 6.5; poly(ctx, pts); ctx.stroke();
      for (let j = 2; j < 15; j += 4) {
        const q = pts[j];
        pavStar(ctx, q[0], q[1], 7.5, 4, 0.36, PAV_SALTS[(j + sIdx) % 3].hex, env.time * 10 + j);
      }
      // Os 2 Rojões Gêmeos Listrados no topo da hélice (até explodirem no quadro 25)
      if (mf < 25) {
        const tip = pts[16];
        ctx.save();
        ctx.translate(tip[0], tip[1]);
        pavInkPoly(ctx, [[-9, -18], [9, -18], [9, 14], [-9, 14]], '#f7efe2', 2.2);
        ctx.strokeStyle = sIdx === 0 ? '#e83845' : '#2ce8a2'; ctx.lineWidth = 4.2;
        poly(ctx, [[-8, -8], [8, -14]]); ctx.stroke();
        poly(ctx, [[-8, 6], [8, 0]]); ctx.stroke();
        pavInkPoly(ctx, [[-12, -18], [0, -36], [12, -18]], sIdx === 0 ? '#e83845' : '#2ce8a2', 2.2);
        pavInkPoly(ctx, [[-6, 14], [0, 34], [6, 14]], '#fff4b8', 1.8);
        ctx.restore();
      }
    }

    // No quadro 25: copa chorona de salgueiro dourado no topo!
    if (mf >= 25) {
      const wk = clamp((mf - 25) / 14, 0, 1);
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI + (i / 11) * Math.PI;
        const x1 = cx + Math.cos(a) * 135 * Ease.o(wk);
        const y1 = topY + Math.sin(a) * 55 + wk * wk * 145;
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6.2 * (1 - wk * 0.4);
        ctx.beginPath(); ctx.moveTo(cx, topY); ctx.quadraticCurveTo((cx + x1) / 2, topY - 35, x1, y1); ctx.stroke();
        ctx.strokeStyle = i % 2 ? '#ffe596' : '#2ce8a2'; ctx.lineWidth = 3.4 * (1 - wk * 0.4);
        ctx.beginPath(); ctx.moveTo(cx, topY); ctx.quadraticCurveTo((cx + x1) / 2, topY - 35, x1, y1); ctx.stroke();
        pavStar(ctx, x1, y1, 7.5, 4, 0.36, '#ffffff', i);
      }
    }
    ctx.restore();
  },
};

// ---------- 5. LCB: Roda Catarina Gigante de 6 Tubos ----------
FXD.pavGiantWheel = {
  layer: 'front', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'LCB', 0.24);
    if (k <= 0.02) return;
    const mf = F.mv === 'LCB' ? F.mf : 28;
    // Fica girando no eixo do rival enquanto Hanabi dá a estrela por cima; no f>=24 voa junto com o chute!
    if (mf < 24 && D) e.wx = lerp(e.wx, D.x, 0.35);
    else if (mf >= 24 && D) e.wx = lerp(e.wx, D.x, 0.55);
    const wx = e.wx, wy = -96, R = 74 * Ease.back(Math.min(1, age / 0.1));
    const spin = age * 20 * (e.face || 1);

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(wx, wy);
    ctx.rotate(spin);

    // 6 raios de madeira + aro duplo de bambu e latão
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 7.5;
      poly(ctx, [[Math.cos(a) * -R, Math.sin(a) * -R], [Math.cos(a) * R, Math.sin(a) * R]]); ctx.stroke();
      ctx.strokeStyle = '#c89b54'; ctx.lineWidth = 3.8;
      poly(ctx, [[Math.cos(a) * -R, Math.sin(a) * -R], [Math.cos(a) * R, Math.sin(a) * R]]); ctx.stroke();
    }
    ctx.strokeStyle = PAV_INK; ctx.lineWidth = 11; circle(ctx, 0, 0, R); ctx.stroke();
    ctx.strokeStyle = '#ffe596'; ctx.lineWidth = 5.6; circle(ctx, 0, 0, R); ctx.stroke();

    // 6 tubos tangenciais cuspindo línguas de fogo nas 3 cores de Sal Metálico
    for (let i = 0; i < 6; i++) {
      const S0 = PAV_SALTS[i % 3];
      ctx.save();
      ctx.rotate((i / 6) * TAU);
      pavInkPoly(ctx, [[R - 7, -14], [R + 9, -14], [R + 9, 14], [R - 7, 14]], '#e83845', 2.2);
      pavInkPoly(ctx, [[R - 3, -14], [R + 18, -48], [R - 14, -34]], S0.hex, 2.2);
      pavInkPoly(ctx, [[R, -14], [R + 10, -34], [R - 6, -26]], '#fff4b8', 0);
      pavStar(ctx, R + 16, -46, 8.2, 4, 0.36, '#ffffff', -spin + i);
      ctx.restore();
    }
    pavInkCircle(ctx, 0, 0, 15, '#e83845', 2.8);
    pavInkCircle(ctx, 0, 0, 6.5, '#fff4b8', 1.8);
    ctx.restore();
  },
};

// ---------- 6. KC: Dossel Arqueado de Chuva de Ouro (Kamuro) ----------
FXD.pavKamuroCanopy = {
  layer: 'back', life: 1.1,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'KC', 0.28);
    if (k <= 0.02) return;
    const mf = F.mv === 'KC' ? F.mf : 30, cx = D ? (F.x + D.x) / 2 : F.x + F.face * 45;
    const shells = [[3, -80, -215], [8, -28, -245], [13, 28, -245], [18, 80, -215]];

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round';
    // Cortina arqueada de fios chorões de ouro (Kamuro) atrás de toda a dança!
    for (let s = 0; s < shells.length; s++) {
      const [trigF, ox, oy] = shells[s];
      if (mf < trigF) continue;
      const u = clamp((mf - trigF) / 18, 0, 1), sx = cx + ox, sy = oy;
      pavGlow(ctx, sx, sy, 85, '255,215,110', 0.45 * k);
      const strands = 7;
      for (let i = 0; i < strands; i++) {
        const spread = ((i / (strands - 1)) - 0.5) * 96;
        const x1 = sx + spread * Ease.o(u);
        const y1 = sy - 18 * Math.sin(Math.PI * (i / (strands - 1))) + u * 185;
        const mx = sx + spread * 0.55, my = sy - 32;
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6.2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
        ctx.strokeStyle = i % 2 ? '#ffe596' : '#ff9eb0'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
        pavStar(ctx, x1, y1, 6.8, 4, 0.36, '#fff4b8', env.time * 9 + i + s);
      }
      pavInkCircle(ctx, sx, sy, 8.5, '#fff4b8', 2.2);
    }
    ctx.restore();
  },
};

// ---------- 7. KCF: Morteiro em Tripé de Artilharia Imperial + Anéis Sônicos ----------
FXD.pavImperialTripod = {
  layer: 'front', life: 0.95,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], k = pavComboFade(e, age, env, 'KCF', 0.24);
    if (k <= 0.02) return;
    const mf = F.mv === 'KCF' ? F.mf : 28, f = F.face;
    if (mf < 13) return;
    const setK = Ease.back(clamp((mf - 13) / 4, 0, 1));
    const bx = F.x + f * 32, by = -58;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Feixe de anéis sônicos concêntricos e estrelas no disparo (f >= 22)
    if (mf >= 22) {
      const fk = clamp((mf - 22) / 12, 0, 1), beamLen = 250 * Ease.o(Math.min(1, fk * 2.5));
      ctx.save();
      ctx.translate(bx + f * 36, by - 8);
      // Raio central opaco
      pavInkPoly(ctx, [[0, -14], [f * beamLen, -26], [f * (beamLen + 26), 0], [f * beamLen, 26], [0, 14]], '#2ce8a2', 2.8);
      pavInkPoly(ctx, [[0, -6], [f * beamLen * 0.92, 0], [0, 6]], '#fff4b8', 0);
      // 4 anéis sônicos concêntricos verticais ao longo do feixe
      for (let i = 1; i <= 4; i++) {
        const rx = f * beamLen * (i / 4.2), ry = 18 + i * 9;
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 7.2;
        ctx.beginPath(); ctx.ellipse(rx, 0, 11, ry, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = i % 2 ? '#ffe596' : '#ff3b5c'; ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.ellipse(rx, 0, 11, ry, 0, 0, TAU); ctx.stroke();
        pavStar(ctx, rx, -ry, 7.5, 4, 0.36, '#ffffff', i + age * 14);
      }
      ctx.restore();
    }

    // Tripé de Artilharia Imperial cravado no chão sob o morteiro
    ctx.save();
    ctx.translate(bx, 0); ctx.scale(f, setK);
    for (const lx of [-34, 4, 38]) {
      pavInkPoly(ctx, [[-4, by], [4, by], [lx + 6, -2], [lx - 6, -2]], '#3d3a4d', 2.4);
      pavInkPoly(ctx, [[lx - 9, -6], [lx + 9, -6], [lx + 11, 0], [lx - 11, 0]], '#d9a543', 2.0);
    }
    // Berço de latão com brasão imperial
    pavInkPoly(ctx, [[-18, by - 10], [22, by - 12], [18, by + 10], [-16, by + 10]], '#d9a543', 2.6);
    pavInkCircle(ctx, 2, by, 7.5, '#e83845', 2.0);
    ctx.restore();
    ctx.restore();
  },
};

// ---------- 8. KCD: Tubo de Mina Estelar (Star Mine) em Leque Vulcânico em V ----------
FXD.pavStarMine = {
  layer: 'front', life: 1.0,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'KCD', 0.26);
    if (k <= 0.02) return;
    const mf = F.mv === 'KCD' ? F.mf : 24;
    if (mf < 19 && D) e.mx = lerp(e.mx, D.x, 0.4);
    const mx = e.mx;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round';

    // Erupção vulcânica em V de 12 caudas grossas de cometa coloridas (f >= 19, e faíscas nos pisões f=11,15)
    if (mf >= 11 && mf < 19) {
      const mini = mf >= 15 ? 6 : 4;
      for (let i = 0; i < mini; i++) {
        const a = -Math.PI / 2 + ((i / (mini - 1)) - 0.5) * 1.3;
        const x1 = mx + Math.cos(a) * 62, y1 = -28 + Math.sin(a) * 62;
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 6; poly(ctx, [[mx, -26], [x1, y1]]); ctx.stroke();
        ctx.strokeStyle = '#fff4b8'; ctx.lineWidth = 3; poly(ctx, [[mx, -26], [x1, y1]]); ctx.stroke();
      }
    } else if (mf >= 19) {
      const vk = Ease.o(clamp((mf - 19) / 10, 0, 1));
      for (let i = 0; i < 12; i++) {
        const u = (i / 11) - 0.5, a = -Math.PI / 2 + u * 1.28;
        const len = (175 + (i % 2) * 42) * vk;
        const x1 = mx + Math.cos(a) * len, y1 = -28 + Math.sin(a) * len;
        const S0 = PAV_SALTS[i % 3];
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 9.2;
        poly(ctx, [[mx + u * 18, -28], [x1, y1]]); ctx.stroke();
        ctx.strokeStyle = S0.hex; ctx.lineWidth = 5.2;
        poly(ctx, [[mx + u * 18, -28], [x1, y1]]); ctx.stroke();
        pavInkCircle(ctx, x1, y1, 7.5, '#fff4b8', 2.0);
        pavStar(ctx, x1, y1, 11, 4, 0.36, '#ffffff', i + age * 12);
      }
    }

    // Pote largo de ferro e latão da Mina Estelar cravado no chão
    pavInkPoly(ctx, [[mx - 26, 2], [mx - 22, -32], [mx + 22, -32], [mx + 26, 2]], '#1d1c24', 2.8);
    pavInkPoly(ctx, [[mx - 25, -34], [mx + 25, -34], [mx + 25, -26], [mx - 25, -26]], '#d9a543', 2.2);
    pavInkPoly(ctx, [[mx - 26, -12], [mx + 26, -12], [mx + 26, -5], [mx - 26, -5]], '#e83845', 2.0);
    ctx.restore();
  },
};

// ---------- 9. KCU: Escada Celeste de Fogo (Sky Ladder) ----------
FXD.pavSkyLadder = {
  layer: 'back', life: 1.05,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'KCU', 0.26);
    if (k <= 0.02) return;
    const mf = F.mv === 'KCU' ? F.mf : 28;
    const lx = D ? lerp(e.x, (F.x + D.x) / 2, 0.25) : e.x;
    e.x = lx;
    const refTop = Math.min(-280, (D ? Math.min(F.y, D.y) : F.y) - 48);
    e.topY = e.topY === undefined ? refTop : lerp(e.topY, refTop, 0.35);
    const yBot = Math.min(-24, e.topY + 290);
    const trigFs = [2, 6, 10, 14, 18];
    let maxY = yBot;
    for (let i = 0; i < 5; i++) {
      if (mf >= trigFs[i]) maxY = lerp(yBot - 20, e.topY, i / 4) - 26;
    }

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round';
    const W = 62;

    // Dois cabos verticais flamejantes da Escada Celeste acompanhando a subida aérea
    for (const s of [-1, 1]) {
      const rx = lx + s * W;
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 8.8;
      poly(ctx, [[rx, Math.min(-4, yBot + 40)], [rx, maxY]]); ctx.stroke();
      ctx.strokeStyle = '#d9a543'; ctx.lineWidth = 4.4;
      poly(ctx, [[rx, Math.min(-4, yBot + 40)], [rx, maxY]]); ctx.stroke();
    }

    // Os 5 degraus horizontais em chamas que se acendem um acima do outro rumo ao céu!
    for (let i = 0; i < 5; i++) {
      const rf = trigFs[i], ry = lerp(yBot - 20, e.topY, i / 4);
      if (mf < rf) continue;
      const S0 = PAV_SALTS[i % 3], pop = Ease.o(Math.min(1, (mf - rf + 1) / 4));
      const rw = W * pop;
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 10.8;
      poly(ctx, [[lx - rw, ry], [lx + rw, ry]]); ctx.stroke();
      ctx.strokeStyle = S0.hex; ctx.lineWidth = 6.2;
      poly(ctx, [[lx - rw, ry], [lx + rw, ry]]); ctx.stroke();
      ctx.strokeStyle = '#fff4b8'; ctx.lineWidth = 2.4;
      poly(ctx, [[lx - rw * 0.85, ry], [lx + rw * 0.85, ry]]); ctx.stroke();
      for (let j = -2; j <= 2; j++) {
        const fx = lx + j * 22 * pop, fh = 15 + ((i + j + 4) % 3) * 6 + Math.sin(env.time * 24 + j) * 4;
        pavInkPoly(ctx, [[fx - 5, ry - 2], [fx, ry - fh], [fx + 5, ry - 2]], '#fff4b8', 1.6);
      }
      pavStar(ctx, lx - rw, ry, 9.0, 4, 0.36, '#ffffff', env.time * 12 + i);
      pavStar(ctx, lx + rw, ry, 9.0, 4, 0.36, '#ffffff', -env.time * 12 + i);
    }
    ctx.restore();
  },
};

// ---------- 10. KCB: Cordão de Lanternas Chōchin Acesas + Cortina de Fumaça Colorida ----------
FXD.pavChochinVeil = {
  layer: 'front', life: 1.15,
  draw(ctx, e, age, env) {
    const F = env.M.fighters[e.slot], D = pavVictim(env, e);
    const k = pavComboFade(e, age, env, 'KCB', 0.26);
    if (k <= 0.02) return;
    const mf = F.mv === 'KCB' ? F.mf : 34;
    const cx = D ? lerp(e.cx, D.x, 0.25) : e.cx;
    e.cx = cx;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.lineCap = 'round';

    // Cortina de fumaça colorida opaca onde Hanabi some para cruzar às costas (quadros 8..28)
    if (mf >= 7) {
      const sk = mf < 27 ? Math.min(1, (mf - 7) / 5) : clamp(1 - (mf - 27) / 10, 0, 1);
      if (sk > 0.03) {
        const puffs = [[-54, -42, 26, '#ffd6df'], [0, -56, 32, '#d4fff0'], [54, -44, 26, '#eed6ff'], [-26, -92, 24, '#f7efe2'], [28, -94, 24, '#f7efe2']];
        ctx.save(); ctx.globalAlpha = k * sk * 0.88;
        for (let i = 0; i < puffs.length; i++) {
          const [ox, oy, r, col] = puffs[i];
          const wob = Math.sin(env.time * 10 + i) * 6;
          pavCloudBlob(ctx, cx + ox + wob, oy, r * sk, col, '#ffffff', 2.4);
        }
        ctx.restore();
      }
    }

    // Cordão arqueado de 5 Lanternas Chōchin festivas sobre o rival
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const u = i / 4 - 0.5;
      pts.push([cx + u * 168, -155 + u * u * 70 + Math.sin(env.time * 9 + i) * 4]);
    }
    if (mf < 31) {
      ctx.strokeStyle = PAV_INK; ctx.lineWidth = 5.0; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = '#d9a543'; ctx.lineWidth = 2.4; poly(ctx, pts); ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const [lx, ly] = pts[i], S0 = PAV_SALTS[i % 3];
        pavGlow(ctx, lx, ly + 14, 34, S0.rgb, 0.55 * k);
        ctx.save();
        ctx.translate(lx, ly + 14);
        ctx.fillStyle = i % 2 === 0 ? '#e83845' : '#fff4b8';
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 13, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // Costelas horizontais e tampas de madeira preta da lanterna Chōchin
        ctx.strokeStyle = PAV_INK; ctx.lineWidth = 1.4;
        for (const ry of [-6, 0, 6]) { poly(ctx, [[-11, ry], [11, ry]]); ctx.stroke(); }
        ctx.fillStyle = PAV_INK;
        ctx.fillRect(-7, -19, 14, 4); ctx.fillRect(-7, 15, 14, 4);
        // Borla vermelha embaixo
        ctx.strokeStyle = S0.hex; ctx.lineWidth = 3.0;
        poly(ctx, [[0, 19], [Math.sin(env.time * 12 + i) * 4, 28]]); ctx.stroke();
        ctx.restore();
      }
    } else {
      // No quadro 31: todas as 5 lanternas detonam numa cadeia de estrelas tricolores!
      for (let i = 0; i < 5; i++) {
        const [lx, ly] = pts[i], S0 = PAV_SALTS[i % 3];
        pavStar(ctx, lx, ly + 10, 36, 8, 0.38, PAV_INK, i * 0.4);
        pavStar(ctx, lx, ly + 10, 30, 8, 0.35, S0.hex, i * 0.4);
        pavStar(ctx, lx, ly + 10, 16, 6, 0.42, '#fff4b8', -i * 0.4);
      }
    }
    ctx.restore();
  },
};

// ---------- Gatilhos em FXP.moves dos 10 Combos Fluidos ----------
function pavComboBoom(F, saltIdx = 0) {
  const x = F.x + F.face * 92, y = F.y - 96;
  pavSparks(x, y, 14, saltIdx, { spread: 240, speed: 540 });
  pavSmoke(x, y, 8, 260);
  if (pavK4()) {
    Kairos.wave(x, y, { amp: 20, r: 300, life: 0.3 });
    Kairos.light(x, y, PAV_SALTS[saltIdx % 3].arr, 280, 0.35, 0.7);
  }
}

Object.assign(FXP.moves, {
  pavComboLcFx(F) { Effects.spawn('pavTezutsuRack', { slot: F.slot, x: F.x + F.face * 48, face: F.face }); },
  pavComboLcBurst(F) { pavComboBoom(F, 2); },

  pavComboLcfFx(F) { Effects.spawn('pavPaperDragon', { slot: F.slot }); },
  pavComboLcfBurst(F) { pavComboBoom(F, 0); },

  pavComboLcdFx(F) { Effects.spawn('pavPanchaoStrip', { slot: F.slot, x: F.x + F.face * 24, face: F.face }); },
  pavComboLcdBurst(F) { pavComboBoom(F, 0); },

  pavComboLcuFx(F) { Effects.spawn('pavTwinRockets', { slot: F.slot }); },
  pavComboLcuBurst(F) { pavComboBoom(F, 1); },

  pavComboLcbFx(F) {
    const D = G.M.fighters[1 - F.slot];
    Effects.spawn('pavGiantWheel', { slot: F.slot, wx: D ? D.x : F.x + F.face * 86, face: F.face });
  },
  pavComboLcbBurst(F) { pavComboBoom(F, 1); },

  pavComboKcFx(F) { Effects.spawn('pavKamuroCanopy', { slot: F.slot }); },
  pavComboKcBurst(F) { pavComboBoom(F, 0); },

  pavComboKcfFx(F) { Effects.spawn('pavImperialTripod', { slot: F.slot }); },
  pavComboKcfBurst(F) { pavComboBoom(F, 1); },

  pavComboKcdFx(F) {
    const D = G.M.fighters[1 - F.slot];
    Effects.spawn('pavStarMine', { slot: F.slot, mx: D ? D.x : F.x + F.face * 80 });
  },
  pavComboKcdBurst(F) { pavComboBoom(F, 2); },

  pavComboKcuFx(F) {
    const D = G.M.fighters[1 - F.slot];
    Effects.spawn('pavSkyLadder', { slot: F.slot, x: D ? (F.x + D.x) / 2 : F.x + F.face * 50 });
  },
  pavComboKcuBurst(F) { pavComboBoom(F, 0); },

  pavComboKcbFx(F) {
    const D = G.M.fighters[1 - F.slot];
    Effects.spawn('pavChochinVeil', { slot: F.slot, cx: D ? D.x : F.x + F.face * 84 });
  },
  pavComboKcbBurst(F) { pavComboBoom(F, 2); },
});
