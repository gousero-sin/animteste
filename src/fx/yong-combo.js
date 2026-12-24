// Yǒng: as peças de efeito dos dez combos fluidos (manobras do exército de barro). O tambor de guerra (zhangu) marca os
// chutes dos Tambores; as rodas do carro riscam o chão na Carga; o cordão vermelho estica no Cordão de Seda; a cova
// rasa abre o chão com a brasa no fundo.
'use strict';

// o tambor: um anel achatado no chão a cada batida, com o couro vibrando (duas elipses que se abrem)
FXD.yngDrumBeat = {
  layer: 'back', life: 0.35,
  draw(ctx, e, age) {
    const k = age / e.life, x = e.x;
    ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 2; i++) {
      const r = (30 + i * 26) * (0.5 + Ease.o(k));
      ctx.strokeStyle = i ? 'rgba(200,40,46,0.8)' : 'rgba(243,210,180,0.9)'; ctx.lineWidth = 4 - i * 1.5;
      ctx.beginPath(); ctx.ellipse(x, -3, r, r * 0.22, 0, 0, TAU); ctx.stroke();
    }
  },
};
// as rodas do carro: dois arcos raiados que giram rente ao chão
FXD.yngWheel = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = 34 * (0.8 + k * 0.4), rot = age * 30 * (e.dir || 1);
    ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, R, rot, rot + 4); ctx.stroke();
    ctx.strokeStyle = 'rgba(208,138,98,0.95)'; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; ctx.strokeStyle = 'rgba(26,15,10,0.6)'; ctx.lineWidth = 1.6; poly(ctx, [[x, y], [x + Math.cos(a) * R, y + Math.sin(a) * R]]); ctx.stroke(); }
  },
};
Object.assign(FXP.hitTypes, {
  yngChariot: (x, y, dir, big, dmg) => {
    yngHitCore(x, y, dir, dmg, 1.5, big);
    Effects.spawn('yngWheel', { p: [x - dir * 30, y + 20], dir, life: 0.3 });
    yngDustAt(x, 14, dir, -6);
  },
});
Object.assign(FXP.moves, {
  yngTocoFx(F, view) { const s = view.S.sh; Effects.spawn('yngEmbers', { p: [s[0] + F.face * 10, s[1]], n: 5, dir: F.face > 0 ? -10 : -170, spread: 50, speed: 260, life: 0.3 }); },
  yngVaultFx(F, view, e) { Effects.spawn('yngCordSnap', { a: view.S.sh.slice(), b: [F.x + F.face * 220, -40], life: 0.3 }); yngDustAt(F.x, 8, 0); },
  yngCordFx(F, view) { Effects.spawn('yngCordSnap', { a: view.S.sh.slice(), b: [F.x + F.face * 260, -30], life: 0.25 }); },
  yngRamFx(F) { yngDustAt(F.x - F.face * 30, 12, -F.face); Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 8, alpha: 0.3 }); },
  yngHeadbuttFx(F, view) { Effects.spawn('yngEmbers', { p: view.S.head.slice(), n: 8, dir: F.face > 0 ? 0 : 180, spread: 70, speed: 260, life: 0.35 }); },
  yngGraveFx(F) { Effects.spawn('yngGroundCrack', { x: F.x + F.face * 60, n: 7, w: 200, life: 1.6 }); yngDustAt(F.x + F.face * 60, 16, 0); Camera.shake(8, 0.3); },
  yngThrowUpFx(F, view) { Effects.spawn('yngCordSnap', { a: view.S.sh.slice(), b: [view.S.sh[0], view.S.sh[1] - 220], life: 0.25 }); },
  yngDrumFx(F) { Effects.spawn('yngDrumBeat', { x: F.x - F.face * 14, life: 0.32 }); },
  yngSpinFx(F) { yngDustAt(F.x, 10, 0); },
  yngWheelFx(F, view) { Effects.spawn('yngWheel', { p: [view.S.fF[0], view.S.fF[1] - 10], dir: F.face, life: 0.26 }); },
  yngChariotFx(F) { yngDustAt(F.x - F.face * 40, 14, -F.face); Effects.spawn('speedlines', { dir: F.face, life: 0.22, n: 10, alpha: 0.35 }); },
  yngMuleFx(F) { yngDustAt(F.x, 10, 0); },
});
