// The Ocean Dawn — Tiamara, a Voz do Leviatã: as peças dos dez combos fluidos. Num combo que já acertou, o Leviatã vem
// por baixo até o rival e faz a parte dele; no fim volta para onde estava (a simulação não muda lvtX: quando o roteiro
// acaba, a cabeça volta sozinha para o ponto de nado). Cada combo tem um ROTEIRO DA CABEÇA (LVT_COMBO_PATH: para onde a
// cabeça vai a cada quadro do golpe, quanto a boca abre e, quando é a cauda que bate, para onde vai a ponta da cauda) e
// as peças de água que marcam os acertos. Com a serpente ferida não há roteiro: o combo sai só de cajado.
//   LC  Três Chamadas     a cada batida, um anel do corpo rompe o chão sob o rival (arcos que entram e saem da terra)
//   LCF Esteira           a barbatana corre ao lado dela, rasgando o chão; a cabeça sai na frente dele no fim
//   LCD Boca do Chão      a boca abre no chão embaixo dele, mastiga duas vezes e o cospe para o alto
//   LCU Coluna Viva       o corpo sobe em espiral em volta dele; ela sobe pela espiral como escada
//   LCB Laço              o corpo fecha uma volta em volta dele na altura da cintura, aperta e solta
//   KC  Dança das Conchas a cada dois chutes, a ponta da cauda bate por baixo
//   KCF Arrasto de Cauda  a cauda sai do chão atrás dele e o devolve para os pés dela
//   KCD Lombada           o corpo passa por baixo e ergue o chão numa lombada
//   KCU Salto do Dorso    a coluna sobe com ela em cima; a cabeça faz a curva e crava de cima
//   KCB Troca de Margem   a boca abre ao lado dela, a engole, passa por baixo dele e a cospe do outro lado
'use strict';

const lvtSideTo = (F, O) => sgn(O.x - F.x) || F.face || 1;
const lvtHit1 = F => (F.hitMask & 1) !== 0;
// [x, y, snap, cauda, boca, tipo]
const LVT_COMBO_PATH = {
  LC(F, O, f) {
    if (!lvtHit1(F)) return null;
    const s = lvtSideTo(F, O);
    if (f >= 27) return [O.x + s * 10, f < 31 ? 30 : -400, 1, null, 1, 'bite'];
    for (const t0 of [3, 12, 21]) {
      if (f >= t0 - 1 && f < t0 + 9) {
        const u = clamp((f - t0 + 1) / 9, 0, 1);
        return [O.x - s * 80 + s * 170 * u, -Math.sin(Math.PI * u) * 190 + 30, 1, null, 0.4, 'arch'];
      }
    }
    return [O.x - s * 80, 70, 0.6, null, 0, 'swim'];
  },
  LCF(F, O, f) {
    if (!lvtHit1(F)) return null;
    const s = lvtSideTo(F, O);
    if (f >= 25) return [O.x + s * 50, f < 28 ? 20 : -330, 1, null, 1, 'bite'];
    return [F.x + s * 20, 14 + Math.sin(f * 0.8) * 4, 0.9, null, 0, 'fin'];
  },
  LCD(F, O, f) {
    if (!lvtHit1(F)) return null;
    if (f >= 21) return [O.x, f < 23 ? 10 : -360, 1, null, 1, 'bite'];
    const chew = (f >= 4 && f < 8) || (f >= 12 && f < 16);
    return [O.x, chew ? -36 : 8, 1, null, chew ? 0.3 : 1, 'mouth'];
  },
  LCU(F, O, f) {
    if (!lvtHit1(F) || f < 4) return null;
    const u = clamp((f - 4) / 26, 0, 1), a = (f - 4) * 0.5;
    return [O.x + Math.cos(a) * 100, lerp(0, -470, u) + Math.sin(a) * 30, 1, null, 0.3, 'spiral'];
  },
  LCB(F, O, f) {
    if (!lvtHit1(F)) return null;
    const s = lvtSideTo(F, O);
    if (f >= 25) return [O.x + s * 260, -60, 0.8, null, 0.6, 'arch'];
    if (f < 4) return [O.x, 20, 0.9, null, 0, 'swim'];
    const a = (f - 4) * 0.55;
    return [O.x + Math.cos(a) * 120, -110 + Math.sin(a) * 46, 1, null, 0.2, 'loop'];
  },
  KC(F, O, f) {
    if (!lvtHit1(F)) return null;
    const s = lvtSideTo(F, O);
    let tail = null;
    for (const t0 of [11, 26]) if (f >= t0 - 3 && f < t0 + 5) { const u = clamp((f - t0 + 3) / 5, 0, 1); tail = [O.x + s * 20, lerp(60, -170, Math.sin(Math.PI * u))]; }
    return [F.x - s * 120, 50, 0.5, tail, 0, 'tail'];
  },
  KCF(F, O, f) {
    if (!lvtHit1(F)) return null;
    const s = lvtSideTo(F, O);
    let tail = null;
    if (f >= 11 && f < 24) { const u = clamp((f - 11) / 12, 0, 1); tail = [O.x + s * lerp(110, 20, Ease.io(u)), -lerp(40, 150, Math.sin(Math.PI * Math.min(1, u * 1.4)))]; }
    return [F.x + s * 20, 46, 0.5, tail, 0, 'tail'];
  },
  KCD(F, O, f) {
    if (!lvtHit1(F)) return null;
    const s = lvtSideTo(F, O);
    if (f >= 22) return [O.x + s * 60, f < 25 ? 20 : -320, 1, null, 1, 'bite'];
    if (f < 9) return [F.x, 40, 0.8, null, 0, 'swim'];
    const u = clamp((f - 9) / 13, 0, 1);
    return [lerp(F.x, O.x + s * 160, u), u > 0.3 && u < 0.85 ? -46 : 12, 0.9, null, 0, 'hump'];
  },
  KCU(F, O, f) {
    if (!lvtHit1(F) || f < 4) return null;
    const s = lvtSideTo(F, O);
    if (f >= 25) { const u = clamp((f - 25) / 5, 0, 1); return [lerp(O.x - s * 30, O.x + s * 10, u), lerp(O.y - 260, O.y - 70, Ease.i2(u)), 1, null, 1, 'bite']; }
    const u = clamp((f - 4) / 20, 0, 1);
    return [O.x - s * 40, lerp(-40, -480, Ease.o(u)), 1, null, 0.2, 'up'];
  },
  KCB(F, O, f) {
    if (!lvtHit1(F) || f < 6) return null;
    if (f < 9) return [F.x, -40, 1, null, 1, 'mouth'];
    if (f < 18) return [F.x, 26, 1, null, 0.5, 'fin'];
    if (f < 23) return [F.x, -70, 1, null, 1, 'mouth'];
    return [F.x - (F.face || 1) * 160, 160, 0.5, null, 0, 'sink'];
  },
};

// ---------- peças ----------
// a boca que abre no chão: um buraco escuro com o anel de dentes brancos e a espuma na borda
FXD.lvtMaw = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, open = Math.sin(Math.PI * Math.min(1, k * 1.4)), R = (e.r || 90) * open;
    if (R < 2) return;
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#04191a'; ctx.beginPath(); ctx.ellipse(e.x, 3, R, R * 0.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = LVT_INK; ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, x = e.x + Math.cos(a) * R * 0.92, y = 3 + Math.sin(a) * R * 0.2 * 0.92, up = Math.sin(a) < 0 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x, y + up * 10 * open); ctx.lineTo(x + 5, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, 3, R * 1.08, R * 0.24, 0, 0, TAU); ctx.stroke();
  },
};
// a fita d'água em espiral em volta do rival (Coluna Viva)
FXD.lvtSpiral = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age, env) {
    const M = env.M, O = M ? M.fighters[e.target] : null;
    if (!O) return;
    const k = age / e.life, top = -420 * Ease.o(Math.min(1, k * 1.6));
    ctx.globalAlpha = (1 - k) * 0.8; ctx.lineCap = 'round';
    const pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * TAU * 2.5 + age * 8; if (Math.sin(a) < 0) { if (pts.length) { lvtRibbon(ctx, pts); pts.length = 0; } continue; } pts.push([O.x + Math.cos(a) * 92, u * top + Math.sin(a) * 26]); }
    if (pts.length) lvtRibbon(ctx, pts);
  },
};
function lvtRibbon(ctx, pts) {
  if (pts.length < 2) return;
  ctx.strokeStyle = `rgba(${LVT_SCALE_RGB},0.6)`; ctx.lineWidth = 12; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; poly(ctx, pts); ctx.stroke();
}
// o laço: a volta de espuma em volta da cintura dele (a metade de trás antes, a da frente depois do corpo dele)
FXD.lvtLoopRing = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age, env) {
    const M = env.M, O = M ? M.fighters[e.target] : null;
    if (!O) return;
    const k = age / e.life, R = lerp(150, 70, Ease.io(k)), y = O.y - 92;
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(${LVT_SCALE_RGB},0.7)`; ctx.lineWidth = 14;
    ctx.beginPath(); ctx.ellipse(O.x, y, R, R * 0.3, 0, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(O.x, y, R, R * 0.3, 0, 0, Math.PI); ctx.stroke();
  },
};
// a lombada: o chão que estufa e racha embaixo dele
FXD.lvtHump = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    const k = age / e.life, h = 46 * Math.sin(Math.PI * Math.min(1, k * 1.3)), w = 120;
    if (h < 1) return;
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#5e8f86'; ctx.strokeStyle = LVT_INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(e.x - w, 2); ctx.quadraticCurveTo(e.x, -h * 2, e.x + w, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.6;
    for (const u of [-0.4, 0, 0.35]) { poly(ctx, [[e.x + w * u, -h * (1 - u * u) * 0.95], [e.x + w * u + 8, -h * 0.4]]); ctx.stroke(); }
  },
};

// ---------- efeitos dos golpes ----------
const lvtFoe = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
Object.assign(FXP.moves, {
  // LC: o anel do corpo rompe o chão sob o rival
  lvtRingFx(F) {
    const O = lvtFoe(F);
    if (!O || F.lvtHurtT > 0) return;
    lvtBurst(O.x - F.face * 50, 0.5, 160); lvtBurst(O.x + F.face * 50, 0.4, 120);
    Sound.sfx('lvtWake', 0.6);
  },
  // o fim dos combos: o corpo inteiro sai do chão embaixo dele
  lvtEruptFx(F) {
    const O = lvtFoe(F);
    if (!O) return;
    if (F.lvtHurtT > 0) { lvtFoam(O.x, -3, 6, 260); return; }
    lvtBurst(O.x, 1.2, 380);
    if (lvtK4()) Kairos.debris('lvtScale', O.x, -80, 4, { speed: 640, size: 10, spread: 160, dir: -90, color: 0xbfeee6, life: 1.4 });
    Sound.sfx('lvtBite', 0.9);
  },
  // LCF: a barbatana rasgando o chão ao lado dela
  lvtFinFx(F) {
    if (F.lvtHurtT > 0) return;
    Particles.burst(PT.SHARD, F.x + F.face * 40, -6, 6, { dir: F.face > 0 ? -150 : -30, spread: 40, speed: 420, size: 4, life: 0.5, drag: 0.5, grav: 1400, rgb: LVT_WATER_ARR });
    Effects.spawn('lvtFoamRing', { x: F.x + F.face * 40, r1: 60, w: 4, life: 0.25 });
  },
  // LCD / KCB: a boca no chão
  lvtMouthFx(F) {
    const O = lvtFoe(F);
    if (!O || F.lvtHurtT > 0) return;
    Effects.spawn('lvtMaw', { x: O.x, r: 92, life: 0.45 });
    lvtFoam(O.x, -3, 5, 220);
    Sound.sfx('lvtBite', 0.6);
  },
  lvtSpiralFx(F) { const O = lvtFoe(F); if (O && !(F.lvtHurtT > 0)) { Effects.spawn('lvtSpiral', { target: O.slot, life: 0.8 }); Sound.sfx('lvtXRing', 0.5); } },
  lvtLoopFx(F) { const O = lvtFoe(F); if (O && !(F.lvtHurtT > 0)) { Effects.spawn('lvtLoopRing', { target: O.slot, life: 0.6 }); lvtBurst(O.x, 0.5, 140); } },
  lvtSlipFx(F, view) { Effects.spawn('speedlines', { dir: F.face, life: 0.18, n: 6, alpha: 0.25 }); lvtFoam(F.x, -3, 4, 240); if (view.extra) view.extra.shake(0.8); },
  // KC / KCF: a ponta da cauda sai do chão embaixo dele
  lvtTailFx(F) {
    const O = lvtFoe(F);
    if (!O || F.lvtHurtT > 0) return;
    Effects.spawn('lvtCrown', { x: O.x, y: 0, r: 40, n: 12, life: 0.5 });
    lvtDrops(O.x, -10, 5, 480);
  },
  lvtHumpFx(F) { const O = lvtFoe(F); if (O && !(F.lvtHurtT > 0)) { Effects.spawn('lvtHump', { x: O.x, life: 0.7 }); Decals.crack(O.x, 60, 6, 2); Sound.sfx('lvtTail', 0.6); } },
  lvtRideFx(F) { if (!(F.lvtHurtT > 0)) { lvtBurst(F.x, 0.7, 260); Sound.sfx('lvtWake', 0.7); } },
  // KCU: a cabeça crava de cima
  lvtStabFx(F) {
    const O = lvtFoe(F);
    if (!O) return;
    if (lvtK4() && !(F.lvtHurtT > 0)) { Kairos.wave(O.x, O.y - 80, { amp: 16, r: 260, life: 0.3 }); Kairos.light(O.x, O.y - 80, [255, 242, 168], 240, 0.3, 0.6); }
    lvtDrops(O.x, O.y - 80, 8, 500);
  },
  // KCB: a boca a engole ao lado dela e a cospe do outro lado
  lvtGulpFx(F, view) {
    if (F.lvtHurtT > 0) { lvtFoam(F.x, -3, 6, 260); return; }
    Effects.spawn('lvtMaw', { x: F.x, r: 70, life: 0.4 });
    lvtBurst(F.x, 0.5, 160);
    if (view.extra) view.extra.shake(1);
    Sound.sfx('lvtSink', 0.8);
  },
  lvtEmergeFx(F) { if (!(F.lvtHurtT > 0)) { lvtBurst(F.x, 0.7, 220); Sound.sfx('lvtWake', 0.8); } },
});
