// Os fechos dos combos fluidos do Smeu: cada combo termina com o seu efeito no último acerto (lanterna que estoura, gêiser de
// lama, pétalas e brasas, porta em tiras, espiral de notas, rio que espirra, pássaros, nuvem de vapor). O quadro de impacto
// em tinta e papel dourado fica só nas Três Mordidas (smuHuge, em smeu.js) e na Ficha de Madeira. Só apresentação; carrega
// depois de fx/smeu.js (usa as cores, as moedas e as notas de lá).
'use strict';

// ---------- os fechos dos combos fluidos: cada um com o seu (o quadro de impacto em tinta fica só nas Três Mordidas e na
// Ficha de Madeira) ----------
function smuFinishCore(x, y, dir, big, dmg, shake = 11) {
  // o golpe final é big 2 (o tranco, o clarão e as linhas de velocidade genéricos ficam), mas o quadro de impacto em duas
  // cores que o Kairos marca para todo big 2 (o evento chega nele antes de chegar aqui) sai: este fecho tem cara própria.
  // No nocaute o quadro do KO fica.
  const ko = typeof G !== 'undefined' && G && G.M && G.M.fighters.some(F => F.hp <= 0);
  if (!ko && typeof Kairos !== 'undefined') Kairos.impactT = 0;
  if (!ko && typeof ScreenFX !== 'undefined') ScreenFX.invertT = 0;
  Effects.spawn('smuStar', { p: [x, y], size: 96, spikes: 12 });
  bloodSpray(x, y, Math.max(4, Math.round(dmg / 9)), dir, 560, 160);
  Kairos.wave(x, y, { amp: 20, r: 340, life: 0.4 });
  Camera.shake(shake, 0.34);
}
// anel de papel claro que abre
FXD.smuPaperRing = {
  life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 20) + ((e.r1 || 220) - (e.r0 || 20)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.lineWidth = (e.w || 14) * (1 - k * 0.7);
    ctx.strokeStyle = SMU_INKC; circle(ctx, e.x, e.y, r + 2); ctx.stroke();
    ctx.lineWidth *= 0.7; ctx.strokeStyle = e.color || '#f3e6c4'; circle(ctx, e.x, e.y, r); ctx.stroke();
  },
};
// clarão de lanterna: um globo de papel aceso que estoura em tiras vermelhas e douradas
FXD.smuLanternPop = {
  life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), R = 40 + 60 * Ease.o(Math.min(1, k * 2));
    if (k < 0.35) {
      const a = 1 - k / 0.35;
      ctx.globalAlpha = a;
      ctx.fillStyle = SMU_INKC; ctx.beginPath(); ctx.ellipse(e.x, e.y, R * 0.9 + 3, R * 1.1 + 3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.ellipse(e.x, e.y, R * 0.9, R * 1.1, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#c8202c'; ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(e.x, e.y + i * R * 0.4, R * 0.9 * Math.sqrt(1 - (i * 0.4 / 1.1) ** 2), 3, 0, 0, TAU); ctx.stroke(); }
    }
    ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
    for (let i = 0; i < 18; i++) {
      const a = rr() * TAU, sp = 260 + rr() * 380, d = sp * age, x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d + 300 * age * age;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + age * 9 * (rr() - 0.5));
      ctx.fillStyle = SMU_INKC; ctx.fillRect(-7, -2.6, 14, 5.2);
      ctx.fillStyle = i % 3 ? '#c8202c' : SMU_GOLD; ctx.fillRect(-6, -1.6, 12, 3.2);
      ctx.restore();
    }
  },
};
Object.assign(FXP.hitTypes, {
  // Ponte Vermelha: as lanternas da ponte estouram num clarão quente
  smuLanternFlash: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg);
    Effects.spawn('smuLanternPop', { x, y, life: 0.5 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 260, w: 9, color: '242,176,74', life: 0.4 });
    Kairos.light(x, y, [255, 196, 110], 560, 0.5, 1);
    Kairos.bloom(0.8, 0.45);
    Kairos.grade({ sat: 1.1, tint: [1.12, 0.98, 0.84], contrast: 1.06 }, 0.5, 0.6);
  },
  // Lodo do Rio: a lama explode para cima num gêiser preto
  smuMudGeyser: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg, 13);
    for (let i = 0; i < 12; i++) Effects.spawn('smuMudSplat', { x: x + (i - 5.5) * 18, y: -10 - (i % 4) * 34 - Math.abs(i - 5.5) * 6, r: 16 + (i % 3) * 6, life: 0.7 });
    Particles.burst(PT.BLOOD, x, -10, 26, { dir: -90, spread: 60, speed: 900, size: 6, life: 1.1, drag: 0.3, grav: 1700, rgb: [16, 18, 30] });
    Effects.spawn('smuRing', { x, r1: 260, w: 10 });
    Effects.spawn('smuCoins', { x, y: -20, n: 10, dir: -90, spread: 1.2, speed: 780, life: 1.2, size: 5.4 });
  },
  // Lanternas que Sobem: as lanternas de lótus estouram em pétalas e brasas
  smuLotusBurst: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg);
    Particles.burst(PT.DEBRIS, x, y, 22, { dir: -90, spread: 360, speed: 520, size: 7, life: 1.3, drag: 0.9, grav: 380, spin: 10, rgb: [245, 196, 198] });
    smuGoldMotes(x, y, 30, -90, 520, 360, 4);
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 230, w: 8, color: '245,196,198', life: 0.42 });
    Kairos.light(x, y, [255, 200, 190], 420, 0.45, 0.8);
  },
  // Porta de Papel: a porta inteira vira tiras de papel e lascas de madeira
  smuPaperBurst: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg);
    Effects.spawn('smuPaperRing', { x, y, r1: 240, w: 16 });
    Effects.spawn('smuNotes', { x, y, n: 22, dir: dir > 0 ? -20 : -160, spread: 6.2, speed: 560, life: 1.3, size: 11 });
    Particles.burst(PT.DEBRIS, x, y, 14, { dir: dir > 0 ? -20 : 200, spread: 120, speed: 640, size: 5, life: 1, drag: 0.5, grav: 1500, spin: 16, rgb: [74, 42, 18] });
    smuNotesKairos(x, y, 12, { spread: 360, speed: 620 });
  },
  // Redemoinho de Notas: o redemoinho de papel-moeda estoura em espiral de notas e moedas
  smuNoteStorm: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg);
    Effects.spawn('smuPaperRing', { x, y, r1: 250, w: 14, color: SMU_GOLD });
    Effects.spawn('smuNotes', { x, y, n: 28, dir: -90, spread: 6.2, speed: 640, life: 1.4, size: 10 });
    Effects.spawn('smuCoins', { x, y, n: 14, dir: -90, spread: 3.4, speed: 620, life: 1.2, size: 5.4 });
    smuCoinsKairos(x, y, 12, { spread: 360, speed: 760 });
    Kairos.grade({ sat: 1.05, tint: [1.08, 1.02, 0.86], contrast: 1.05 }, 0.45, 0.6);
  },
  // Balsa de Lanternas: a balsa bate e o rio espirra
  smuWaterBurst: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg);
    Particles.burst(PT.BLOOD, x, y, 34, { dir: dir > 0 ? -30 : 210, spread: 120, speed: 820, size: 5, life: 1, drag: 0.4, grav: 1500, rgb: [96, 132, 196] });
    Particles.burst(PT.SPARK, x, y, 16, { dir: -90, spread: 200, speed: 520, size: 3.6, life: 0.7, drag: 1, grav: 900, rgb: [210, 228, 255] });
    Effects.spawn('smuRing', { x, r1: 280, w: 10, gold: true });
    Effects.spawn('ring', { p: [x, y], r0: 18, r1: 240, w: 8, color: '150,180,235', life: 0.4 });
  },
  // Ficha de Madeira: a ficha desce como um carimbo; aqui fica o quadro de impacto em tinta, com lascas de madeira
  smuTokenHuge: (x, y, dir, big, dmg) => {
    FXP.hitTypes.smuHuge(x, y, dir, big, dmg);
    Particles.burst(PT.DEBRIS, x, y, 18, { dir: -90, spread: 200, speed: 620, size: 6, life: 1.2, drag: 0.5, grav: 1500, spin: 16, rgb: [201, 143, 82] });
  },
  // Revoada que Bica: os pássaros de papel explodem para todos os lados
  smuBirdStorm: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg);
    Effects.spawn('smuBirds', { x, y, n: 18, dir: -90, spread: 6.2, speed: 620, life: 1.2, size: 13 });
    if (Kairos.gl) Kairos.debris('smuBird', x, y, 12, { dir: -90, spread: 360, speed: 900, size: 13, life: 1.8, colors: SMU_BIRD_COLORS, z: 50, vz: 120, floats: true });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 220, w: 6, color: '243,234,210', life: 0.36 });
  },
  // Vapor do Banho: o vapor estoura numa nuvem quente que sobe
  smuSteamBlast: (x, y, dir, big, dmg) => {
    smuFinishCore(x, y, dir, big, dmg, 9);
    Effects.spawn('smuSteamPuff', { x, y: y + 20, n: 16, life: 1.2, big: true });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 260, w: 12, color: '232,238,244', life: 0.45 });
    Kairos.light(x, y, [255, 236, 220], 420, 0.4, 0.6);
  },
});
