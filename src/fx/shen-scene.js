// Entrada e vitória de ShenHuan. Só apresentação: os efeitos seguem o quadro da animação (F.af) e saem do gancho por
// quadro ('frame.shen', só na luta: o boneco da seleção faz a mesma animação sem efeitos).
// Entrada: um cong brota do chão em volta dele, treme, racha e estoura em lascas; ele sai de dentro, gira o guandao e o
// finca com o conto no chão (anel de jade), e só então faz a saudação.
// Vitória: o floreio do guandao por cima da cabeça, o conto bate no chão, sobe o anel de jade e três pilarzinhos cong atrás
// dele; a pose final com o disco bi aceso e as fitas no vento (o vento está em draw-shen-rig.js).
'use strict';

const SHN_IN_BURST = 37, SHN_IN_PLANT = 94, SHN_VIC_SLAM = 66;

// o cong da entrada: maior que o do combate (cobre o corpo inteiro), sobe, treme, racha e soa antes de estourar
FXD.shnIntroCong = {
  layer: 'front', life: 1.2,
  draw(ctx, e) {
    const F = e.F;
    if (!F || F.anim !== 'intro' || F.af > SHN_IN_BURST) return;
    const f = F.af, h = 236 * Ease.back(clamp(f / 12, 0, 1));
    const cracks = f < 14 ? 0 : Math.min(3, 1 + Math.floor((f - 14) / 8));
    const shake = f > 22 ? Math.sin(f * 2.3) * Math.min(6, (f - 22) * 0.6) : 0;
    ctx.save();
    ctx.translate(F.x + shake, 0); ctx.scale(1.5, 1); ctx.translate(-F.x, 0);
    shnCong(ctx, F.x, h, { face: F.face, seed: 77, cracks, lit: f > 24 ? 0.4 + 0.3 * Math.sin(f * 0.8) : 0.15, ring: f > 28 ? clamp((f - 28) / 8, 0, 1) : 0 });
    ctx.restore();
  },
};
// os pilarzinhos da vitória: três cong pequenos atrás dele, um depois do outro, acesos, até o fim da cena
FXD.shnVicPillars = {
  layer: 'back', life: 2.8,
  draw(ctx, e, age) {
    const fade = age > e.life - 0.4 ? (e.life - age) / 0.4 : 1;
    for (let i = 0; i < 3; i++) {
      const a = age - i * 0.1;
      if (a < 0) continue;
      const up = a < 0.12 ? Ease.back(a / 0.12) : 1, x = e.x - e.face * (70 + i * 56), h = (78 + i * 18) * up;
      ctx.save(); ctx.globalAlpha *= fade;
      ctx.translate(x, 0); ctx.scale(0.55, 1); ctx.translate(-x, 0);
      shnCong(ctx, x, h, { face: -e.face, seed: 90 + i, lit: 0.5 + 0.3 * Math.sin(age * 4 + i) });
      ctx.restore();
    }
  },
};

function shnSceneFrame(F, view) {
  if (!view || !view.S) return;
  const ex = view.extra;
  if (F.anim === 'intro') {
    if (ex && ex.introSeq !== F.aseq) {
      ex.introSeq = F.aseq;
      Effects.spawn('shnIntroCong', { F, life: 1.2 });
      shnDust(F.x, 14, 1.4);
      Sound.sfx('shnPillarRise', 0.8);
    }
    if (F.af === 20) Sound.sfx('shnPillarCrack', 0.7);
    if (F.af === SHN_IN_BURST) {
      shnBurst(F.x, -120, 34, { dir: -90, spread: 360, speed: 760, size: 9 });
      if (Kairos.gl) Kairos.debris('shnShard', F.x, -130, 26, { spread: 360, speed: 900, size: 10, life: 1.8, colors: SHN_COLORS, z: 80, vz: 200 });
      Kairos.wave(F.x, -110, { amp: 20, r: 420, life: 0.4 });
      Kairos.light(F.x, -120, [140, 240, 175], 380, 0.5, 0.7);
      Camera.shake(8, 0.25);
      Sound.sfx('shnShatter', 0.9);
    }
    if (F.af === SHN_IN_PLANT) {
      Effects.spawn('shnRing', { x: F.x + F.face * 30, r0: 20, r1: 200, w: 8, life: 0.5, gold: true });
      shnDust(F.x + F.face * 30, 10, 1.2);
      Kairos.wave(F.x, -10, { amp: 12, r: 300, life: 0.3 });
      Sound.sfx('shnStomp', 0.9); Sound.sfx('shnStoneChime', 0.6);
    }
  }
  if (F.anim === 'victory' && F.af === SHN_VIC_SLAM) {
    Effects.spawn('shnRing', { x: F.x, r0: 20, r1: 260, w: 10, life: 0.6, gold: true });
    Effects.spawn('shnRing', { x: F.x, r0: 10, r1: 160, w: 6, life: 0.45 });
    Effects.spawn('shnVicPillars', { x: F.x, face: F.face, life: 2.8 });
    shnDust(F.x, 14, 1.4);
    Kairos.wave(F.x, -10, { amp: 18, r: 420, life: 0.4 });
    Kairos.light(F.x, -100, [140, 240, 175], 420, 0.8, 0.6);
    Camera.shake(6, 0.2);
    Sound.sfx('shnStomp', 1); Sound.sfx('shnGong', 0.7);
  }
}
