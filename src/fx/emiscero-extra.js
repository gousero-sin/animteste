// Emiscero: os eventos da mecânica (nascer, crescer, volta, pedrada, soltar, apertar) e os ganchos do corpo. Cada um diz
// em uma palavra o que o jogador precisa saber. O vento contínuo é um som só, repetido em grãos: o tom desce conforme o
// furacão cresce, e cala de repente quando alguém entra no olho.
'use strict';

FXD.emsTag = {
  layer: 'front', life: 0.8,
  draw(ctx, e, age) {
    const u = age / e.life, k = Ease.back(clamp(u * 5, 0, 1)), a = 1 - clamp((u - 0.7) / 0.3, 0, 1);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(e.p[0], e.p[1] - 22 * u); ctx.scale(k, k); ctx.font = `900 ${e.size || 22}px "Arial Black", Arial, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.strokeStyle = EMS_FX.ink; ctx.lineWidth = 7; ctx.strokeText(e.text, 0, 0); ctx.fillStyle = e.color || EMS_FX.pale; ctx.fillText(e.text, 0, 0); ctx.restore();
  },
};
const emsTag = (x, y, text, color, size) => Effects.spawn('emsTag', { p: [x, y], text, color, size });

Object.assign(FXP.events, {
  emsNivel(e) {
    const up = e.lvl > e.from;
    if (up) {
      Effects.spawn('emsBrushB', { p: [e.px, -30 - e.lvl * 12], dir: 1, r: 60 + e.lvl * 22, a0: -190, a1: 10, w: 10 + e.lvl * 2, squash: 0.3, life: 0.34 }); emsSpawnBrush([e.px, -30 - e.lvl * 12], 1, 60 + e.lvl * 22, 0, 170, 5, { squash: 0.3, life: 0.4, thin: true });
      emsSpawnRoll(e.px, 80 + e.lvl * 26, 0, { n: 4 + e.lvl }); Sound.sfx('emsGrow', 0.45 + e.lvl * 0.1, { pitch: 1.15 - e.lvl * 0.09, x: e.px });
      if (e.lvl === 5) { emsTag(e.px, -250, 'FURACÃO CHEIO', EMS_FX.bolt, 26); Camera.shake(7, 0.3); }
    } else Sound.sfx('emsFade', 0.5, { pitch: 0.8 + e.lvl * 0.08, x: e.px });
  },
  emsSemear(e) { emsSpawnEye([e.px, -4], 90, { sx: 1, w: 9, life: 0.4 }); },
  emsMandar(e) { emsSpawnGust([e.px - e.dir * 40, -70], e.dir, 150, 3, { w: 9, gap: 34, curl: 17, life: 0.36 }); },
  emsVolta(e) { emsTag(e.px, -236, 'ARRANCADO', EMS_FX.pale, 24); emsSpawnRoll(e.px, 150, 0, { n: 6 }); Sound.sfx('emsLap', 0.9); if (emsK4()) Kairos.shot('dash', { dir: 1 }); },
  emsPedrada(e) { emsSpawnChips([e.px, e.py], 5, -90, { size: 9, v: 480, spread: 220 }); Sound.sfx('emsRock', 0.9, { x: e.px }); if (typeof MatrixView !== 'undefined' && MatrixView.active && MatrixView.active()) MatrixView.flash(e.px, e.py, e.pz || 0, [255, 233, 168], 0.6, 0.18); },
  emsLargar(e) { emsSpawnGust([e.px - e.dir * 50, e.py - 20], e.dir, 170, 3 + (e.rocks || 0), { w: 11, gap: 30, curl: 19, life: 0.36 }); emsSpawnEye([e.px, e.py], 100, { w: 11 }); Sound.sfx('emsBurst', 0.8, { x: e.px }); },
  emsDesvio(e) { emsSpawnBrush([e.px, e.py], 1, 44, -160, 90, 9); emsTag(e.px, e.py - 44, 'DESVIADO', EMS_FX.light, 18); Sound.sfx('emsWhiffBig', 0.5, { pitch: 1.4 }); },
  emsSoltar(e) { emsSpawnEye([e.px, -110], 170 + e.n * 20, { w: 15, sx: 0.9, life: 0.4 }); for (const s of [-1, 1]) emsSpawnBrush([e.px, -110], s, 110 + e.n * 14, -120, 80, 18, { life: 0.36 }); Sound.sfx('emsRock', 0.6 + e.n * 0.08, { pitch: 0.8 }); if (e.n >= 4) { Camera.shake(12, 0.35); if (emsK4()) Kairos.impactFrame(1, { ink: [11, 16, 22], paper: [220, 233, 242] }); } },
  emsAtravessar(e) { Effects.spawn('emsBrushB', { p: [e.px, -96], dir: 1, r: 116, a0: -200, a1: 120, w: 18, squash: 0.4, life: 0.34 }); Sound.sfx('emsLap', 0.6, { pitch: 1.4 }); },
  emsAperto(e) { emsSpawnEye([e.px, -80 - e.lvl * 14], 34, { r0: 150, w: 6, sx: 1, life: 0.34 }); emsTag(e.px, -210, 'PRESSÃO', EMS_FX.light, 20); Sound.sfx('emsSqueeze', 0.8, { x: e.px }); },
  emsTrombaFx(e) { emsSpawnRoll(e.px, 130, 0, { n: 6 }); Sound.sfx('emsRise', 0.8, { pitch: 0.8, x: e.px }); },
  emsChamar(e) { emsSpawnRoll(e.px, 110, 0, { n: 5 }); },
  emsMontar(e) { emsSpawnBrush([e.px, -110], 1, 100, 170, 10, 13, { squash: 0.3 }); Sound.sfx('emsLap', 0.5, { pitch: 1.6 }); },
  emsSair() { Sound.sfx('emsWhiffBig', 0.6, { pitch: 1.2 }); },
  emsPular(e) { emsSpawnRoll(e.px, 120, e.tx > e.px ? 1 : -1, { n: 6 }); emsSpawnRoll(e.tx, 90, 0); },
  emsQueda(e) { emsSpawnRoll(e.px, 190, 0, { n: 7, size: 24 }); emsSpawnEye([e.px, -4], 150, { sx: 1, w: 13, life: 0.4 }); emsSpawnChips([e.px, -8], 6, -90, { size: 9 }); Sound.sfx('emsStepBig', 1); Camera.shake(9, 0.25); },
});

// o vento: um grão a cada 34 quadros, com o tom do nível; quando alguém entra no olho, cala
function emsWindVoice(F, view) {
  const M = typeof G !== 'undefined' && G ? G.M : null, E = M ? emsTor(M, F.slot) : null, w = view.emsW || (view.emsW = { t: 0, eye: false });
  if (!E) { w.t = 0; w.eye = false; return; }
  const inEye = M.fighters.some(Q => Math.abs(Q.x - E.x) < EMS_EYE && !E.lap);
  if (inEye && !w.eye) { Sound.sfx('emsHush', 0.5, { x: E.x }); w.t = 0; }
  w.eye = inEye;
  if (inEye) return;
  if (w.t++ % 34 === 0) Sound.sfx('emsWind', 0.13 + E.lvl * 0.055, { pitch: 1.5 - E.lvl * 0.16, x: E.x });
}
Object.assign(FXP.moves, {
  'frame.emiscero'(F, view) { emsWindVoice(F, view); },
  'land.emiscero'(F, view, e) { const v = (e && e.v) || 700; Sound.sfx('emsStepBig', clamp(v / 1700, 0.3, 0.8)); emsSpawnRoll(F.x, clamp(v / 12, 60, 130), 0, { n: 4, p: [F.x, F.y] }); if (v > 1100) Camera.shake(4, 0.14); },
  'jump.emiscero'(F) { Sound.sfx('emsPuff', 0.5); emsSpawnRoll(F.x, 64, 0, { n: 3, size: 13, p: [F.x, F.y] }); },
  'dash.emiscero'(F) { Sound.sfx('emsWhiff', 0.4); emsSpawnRoll(F.x, 90, -F.face, { n: 4, size: 14, p: [F.x, F.y] }); },
});
