// Zé Bunda: as peças visuais das sequências (os dez combos fluidos e as etapas 2) e o impacto de costas do Troco Errado.
// Cada combo tem o próprio desenho no mundo: a cabeçada com o carimbo das presas (Fuça a Fuça), o focinho que fuça e o
// torrão que sobe sob o pé (Raiz de Baixo), o giro de quadril que risca um arco baixo e a bunda que carimba (Troco
// Errado), a crina que sacode (Casco Duplo), o balanço do carrinho de mão (Carrinho de Mão), a cambalhota por baixo do
// rival (Porta dos Fundos) e o arco de passagem para o outro lado (zbnVault, em moves/zebunda.js).
// Usa os atalhos de fx/zebunda.js (zbnFxS, zbnFxClods, zbnFxDust, zbnFxStampAt, zbnFxTrailOf, zbnFxHitCore...).
'use strict';

// o arco de passagem: a trilha pontilhada de pegadas que sobe e desce de x0 a x1 (some em 0,5 s)
FXD.zbnFxVaultArc = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, n = 9, x0 = e.x0, x1 = e.x1, H = e.h || 120;
    ctx.globalAlpha = (1 - k) * 0.8;
    ctx.strokeStyle = 'rgba(243,223,182,0.75)'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 8]); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) { const u = i / 24; ctx.lineTo(lerp(x0, x1, u), -40 - H * 4 * u * (1 - u)); }
    ctx.stroke(); ctx.setLineDash([]);
    // as gotas de pó ao longo do arco, que caem devagar
    ctx.fillStyle = 'rgba(176,146,110,0.6)';
    for (let i = 1; i < n; i++) { const u = i / n; circle(ctx, lerp(x0, x1, u), -40 - H * 4 * u * (1 - u) + age * 60 * (1 + i % 3), 3 + (i % 2)); ctx.fill(); }
  },
};
// a cambalhota: o rolo de poeira que o corpo deixa rente ao chão
FXD.zbnFxRoll = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1;
    ctx.globalAlpha = (1 - k) * 0.7; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const r = 34 + i * 14 + k * 30, a0 = -Math.PI * 0.95, a1 = a0 + Math.PI * (0.7 + k * 0.6);
      ctx.strokeStyle = i ? 'rgba(176,146,110,0.55)' : 'rgba(243,223,182,0.85)'; ctx.lineWidth = 5 - i * 1.4;
      ctx.beginPath(); ctx.arc(e.x, -40, r, f > 0 ? a0 : -a1 - Math.PI, f > 0 ? a1 : -a0 - Math.PI); ctx.stroke();
    }
  },
};
// a crina sacudida: as cerdas soltas que giram para fora do lombo
FXD.zbnFxShake = {
  layer: 'front', life: 0.4,
  draw(ctx, e, age) {
    const k = age / e.life, [x, y] = e.p;
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(i * 1.7) * 0.1, d = 20 + k * 46 + (i % 3) * 6;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + k * k * 30;
      ctx.strokeStyle = '#170F12'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a + 0.4) * 10, py + Math.sin(a + 0.4) * 10); ctx.stroke();
      ctx.strokeStyle = i % 2 ? '#F5AC4B' : '#6B4436'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  },
};

// ---------- impactos das sequências ----------
Object.assign(FXP.hitTypes, {
  // Troco Errado: o carimbo da bunda no rival, os tufos e o anel achatado de costas
  zbnRump: (x, y, dir, big, dmg) => {
    zbnFxHitCore(x, y, dir, dmg, 1.15, Math.max(1, big), { fill: '#B8475E', squash: 0.8 });
    zbnFxStampAt(x - dir * 6, y + 4, 'rump', 26, { rot: dir * 10, life: 0.36 });
    zbnFxTag(x + dir * 40, y - 70, 'PLOFT!', '#F3DFB6', 26, dir * 8);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 140, w: 6, squash: 0.5, color: '184,71,94', life: 0.24 });
  },
});

// ---------- efeitos das sequências ----------
Object.assign(FXP.moves, {
  // a poeira rente às canelas (Focinho Rasteiro, a canela e o casco avante)
  zbnDustFx(F, view) {
    const S = zbnFxS(view), x = S ? S.fF[0] : F.x + F.face * 50;
    zbnFxDustBurst(x, -4, 4, F.face > 0 ? 0 : 180, 200, { spread: 50 });
    zbnFxClods(x, -4, 3, F.face > 0 ? -40 : -140, 260, 3, { spread: 60 });
    Sound.sfx('zbnScuff', 0.4);
  },
  // Fuça a Fuça: a cabeçada com as orelhas para trás, o carimbo das presas na frente do focinho
  zbnHeadbuttFx(F, view) {
    const S = zbnFxS(view);
    if (!S) return;
    const p = zbnFxSnoutOf(F, S);
    zbnFxStampAt(p[0] + F.face * 14, p[1], 'tusk', 22, { life: 0.28 });
    zbnFxTrailOf(view, 'head', { w: 12, col: 'rgba(243,223,182,0.8)' });
    zbnFxBreathAt(F, S, F.face > 0 ? 0 : 180, { n: 2, speed: 200 });
    Sound.sfx('zbnHeadbutt', 0.5); Sound.sfx('zbnGrunt', 0.4, { pitch: 1.1 });
  },
  // Raiz de Baixo: o focinho fuça o chão e levanta uma onda curta de terra
  zbnRootFx(F, view) {
    const S = zbnFxS(view), x = S ? zbnFxSnoutOf(F, S)[0] : F.x + F.face * 60;
    zbnFxClods(x, -4, 7, F.face > 0 ? -60 : -120, 360, 4);
    zbnFxDust(x, 6, F.face, -4);
    Effects.spawn('zbnFxRipple', { p: [x, -6], face: F.face, r: 16, grow: 40, n: 2, life: 0.2 });
    Sound.sfx('zbnShovel', 0.5); Sound.sfx('zbnSnort', 0.3, { pitch: 1.2 });
  },
  // o torrão que sobe sob o pé do rival: a rachadura e o bloco de terra
  zbnClodFx(F, view) {
    const S = zbnFxS(view), x = S ? S.fF[0] + F.face * 30 : F.x + F.face * 90;
    Effects.spawn('zbnFxCrack', { x, n: 5, w: 90, life: 1.2 });
    zbnFxClods(x, -6, 10, -90, 560, 6, { spread: 50 });
    zbnFxDust(x, 8, 0, -6, { speed: 300 });
    Sound.sfx('zbnQuake', 0.45, { pitch: 1.3 });
    if (zbnFxK4()) Kairos.debris('zbnClod', x, -20, 3, { speed: 480, size: 10, spread: 50, dir: -90, color: 0x8a6440, life: 1 });
  },
  // Troco Errado: o giro de quadril risca um arco baixo (a cor do calção)
  zbnSpinFx(F, view) {
    const S = zbnFxS(view), p = S ? S.hip : [F.x, F.y - 70];
    zbnFxArcAt(p[0], p[1], F.face, 70, 160, -10, 16, { rgb: '184,71,94', life: 0.24 });
    zbnFxDustBurst(F.x, -4, 3, -90, 120, { spread: 120 });
    Sound.sfx('zbnSwish', 0.5, { pitch: 0.8 });
  },
  // Troco Errado: a bunda sai de costas (o golpe acerta no impacto zbnRump)
  zbnRumpFx(F, view) {
    zbnFxTrailOf(view, 'hip', { w: 16, n: 6, col: 'rgba(184,71,94,0.7)', life: 0.24 });
    Sound.sfx('zbnSwish', 0.45, { pitch: 0.65 });
  },
  // Casco Duplo: a joelhada sacode a crina e as cerdas voam
  zbnManeFx(F, view) {
    const S = zbnFxS(view);
    Effects.spawn('zbnFxShake', { p: zbnFxBackOf(F, S), life: 0.4 });
    zbnFxTrailOf(view, 'kF', { w: 8, col: '#A67C4E' });
    Sound.sfx('zbnBristle', 0.5, { pitch: 1.2 });
  },
  // Carrinho de Mão: as mãos no chão levantam pó e as pernas balançam num arco grande
  zbnSwingFx(F, view) {
    const S = zbnFxS(view);
    if (S) { zbnFxDust(S.hF[0], 6, 0, -4); zbnFxArcAt(S.hip[0], S.hip[1], F.face, 90, -170, -20, 14, { life: 0.26 }); }
    zbnFxTrailOf(view, 'fF', { w: 7, col: '#A67C4E' }); zbnFxTrailOf(view, 'fB', { w: 7, col: '#A67C4E' });
    Sound.sfx('zbnSwish', 0.55, { pitch: 0.7 });
  },
  // Porta dos Fundos: a cambalhota por baixo deixa o rolo de pó
  zbnRollFx(F) {
    Effects.spawn('zbnFxRoll', { x: F.x, face: F.face, life: 0.45 });
    zbnFxDust(F.x, 8, 0, -4);
    Sound.sfx('zbnScuff', 0.5); Sound.sfx('zbnSwish', 0.4, { pitch: 0.6 });
  },
  // a passagem para o outro lado do rival (zbnVault): o arco pontilhado e o pó da decolagem
  // (o evento leva { x0, x1 }, mas o FXP.move só passa o lutador: o ponto de saída e o alvo estão nele, zbnVx0 e zbnVtx)
  zbnVaultFx(F) {
    const x0 = Number.isFinite(F.zbnVx0) ? F.zbnVx0 : F.x, x1 = Number.isFinite(F.zbnVtx) ? F.zbnVtx : F.x + F.face * 120;
    Effects.spawn('zbnFxVaultArc', { x0, x1, h: 110, life: 0.5 });
    zbnFxDustBurst(x0, -4, 3, x1 > x0 ? 180 : 0, 160, { spread: 60 });
    Sound.sfx('zbnLeap', 0.4, { pitch: 1.2 });
  },
});
