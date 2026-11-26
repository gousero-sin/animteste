// Sons do Mestre do Traço: nada de lâmina. Pincel molhado batendo no chão, pelo arrastando em papel de arroz, o cabo de bambu seco,
// a sandália de palha, a pedra de tinta sendo moída, o carimbo de pedra na madeira. Os ideogramas: fogo que respira, montanha que
// sobe, enxurrada, raiz estalando, trovão seco, a lua que assobia, porta pesada, fantasma de vozes em nanquim. E a Obra-Prima: cada
// pincelada longa tem o próprio tempo, o silêncio antes do olho e o dragão.
'use strict';

// pincel molhado arrastando: ruído que sobe e desce, com um pouco de chiado de pelo no papel
function trcBrushNoise(X, t, g, dur, f0, f1, q = 2.4, pan = 0) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.9, q, a: dur * 0.12, peak: 0.34 * g, d: dur * 0.82, pan }, X.sfx);
  aNoise(X, t + dur * 0.1, dur * 0.8, { type: 'highpass', f: 4800, q: 0.6, a: dur * 0.2, peak: 0.07 * g, d: dur * 0.6, pan }, X.sfx);
}
// tapa molhado: um baque curto e a água espalhando
function trcSplat(X, t, g, body = 150) {
  aTone(X, t, { f: body, f1: body * 0.42, ft: 0.08, d: 0.13, peak: 0.55 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.11, { type: 'bandpass', f: 1100, f1: 420, ft: 0.1, q: 1.2, a: 0.001, peak: 0.5 * g, d: 0.1 }, X.sfx);
  aNoise(X, t + 0.02, 0.2, { type: 'highpass', f: 2800, q: 0.7, a: 0.004, peak: 0.13 * g, d: 0.18 }, X.sfx);
}

Object.assign(SFX, {
  // o cabo: bambu seco, oco
  trcWood(X, t, g) {
    aTone(X, t, { f: 620, f1: 330, ft: 0.03, d: 0.06, peak: 0.34 * g, a: 0.0006 }, X.sfx);
    aTone(X, t, { f: 210, f1: 110, ft: 0.05, d: 0.09, peak: 0.4 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.03, { type: 'bandpass', f: 2200, q: 2, a: 0.0006, peak: 0.26 * g, d: 0.03 }, X.sfx);
  },
  // o pincel que acerta: pelo molhado no pano
  trcWet(X, t, g) { trcSplat(X, t, g, 170); },
  trcDab(X, t, g) { trcSplat(X, t, 0.7 * g, 210); },
  trcWetBig(X, t, g) {
    trcSplat(X, t, g, 118);
    aTone(X, t + 0.01, { f: 84, f1: 42, ft: 0.16, d: 0.26, peak: 0.5 * g, a: 0.003 }, X.sfx);
    aNoise(X, t + 0.03, 0.3, { type: 'bandpass', f: 720, f1: 280, ft: 0.28, q: 1, a: 0.01, peak: 0.26 * g, d: 0.26 }, X.sfx);
  },
  trcWetHuge(X, t, g) {
    SFX.trcWetBig(X, t, 1.1 * g);
    [0.05, 0.1, 0.16, 0.24].forEach((d, i) => aNoise(X, t + d, 0.05, { type: 'bandpass', f: 900 + i * 240, q: 4, a: 0.001, peak: 0.16 * g, d: 0.045 }, X.sfx));
  },
  // sandália de palha
  trcKick(X, t, g) {
    aTone(X, t, { f: 140, f1: 62, ft: 0.08, d: 0.13, peak: 0.55 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1500, f1: 600, ft: 0.05, q: 0.9, a: 0.001, peak: 0.32 * g, d: 0.055 }, X.sfx);
  },
  // o traço sendo feito: curto, longo, pesado; sobe se o gesto é para cima
  trcStrokeL(X, t, g) { trcBrushNoise(X, t, 0.8 * g, 0.16, 2400, 1300); },
  trcStrokeH(X, t, g) { trcBrushNoise(X, t, 1.1 * g, 0.3, 1500, 620, 1.8); aTone(X, t, { f: 110, f1: 70, ft: 0.2, d: 0.26, peak: 0.16 * g, a: 0.02 }, X.sfx); },
  trcStrokeDry(X, t, g) { aNoise(X, t, 0.2, { type: 'highpass', f: 3400, q: 0.8, a: 0.01, peak: 0.26 * g, d: 0.17 }, X.sfx); },
  trcDrop(X, t, g) { aTone(X, t, { f: 920, f1: 1500, ft: 0.03, d: 0.05, peak: 0.1 * g, a: 0.001 }, X.sfx); },
  trcFling(X, t, g) {
    trcBrushNoise(X, t, g, 0.14, 1800, 3800, 1.4);
    [0.05, 0.11].forEach(d => SFX.trcDrop(X, t + d, 0.8 * g));
  },
  // mergulha as cerdas na pedra; a tinta sobe
  trcDunk(X, t, g) {
    aNoise(X, t, 0.18, { type: 'lowpass', f: 900, f1: 280, ft: 0.15, q: 2, a: 0.01, peak: 0.32 * g, d: 0.15 }, X.sfx);
    [0.06, 0.13, 0.21, 0.32].forEach((d, i) => aTone(X, t + d, { f: 460 + i * 170, f1: 760 + i * 240, ft: 0.04, d: 0.06, peak: 0.1 * g, a: 0.001 }, X.sfx));
  },
  trcShake(X, t, g) { [0, 0.07, 0.14].forEach((d, i) => aNoise(X, t + d, 0.05, { type: 'bandpass', f: 2600 - i * 300, q: 2, a: 0.001, peak: 0.16 * g, d: 0.045 }, X.sfx)); },
  trcSpill(X, t, g) {
    trcSplat(X, t, g, 130);
    [0.1, 0.17, 0.26, 0.38].forEach((d, i) => aTone(X, t + d, { f: 780 - i * 80, f1: 1200, ft: 0.03, d: 0.05, peak: 0.1 * g, a: 0.001 }, X.sfx));
  },
  // a pedra moendo (a entrada)
  trcGrind(X, t, g) { aNoise(X, t, 0.5, { type: 'bandpass', f: 520, f1: 780, ft: 0.45, q: 1.4, a: 0.06, peak: 0.2 * g, d: 0.4 }, X.sfx); },
  // a pedra de tinta batendo: pedra em osso, sem eco
  trcStone(X, t, g) {
    aTone(X, t, { f: 180, f1: 66, ft: 0.07, d: 0.16, peak: 0.86 * g, a: 0.0008 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1300, f1: 500, ft: 0.06, q: 1.2, a: 0.0006, peak: 0.42 * g, d: 0.065 }, X.sfx);
    trcSplat(X, t + 0.02, 0.6 * g, 120);
  },
  // o carimbo: pedra na madeira, seco e definitivo
  trcStamp(X, t, g) {
    aTone(X, t, { f: 240, f1: 92, ft: 0.05, d: 0.12, peak: 0.8 * g, a: 0.0008 }, X.sfx);
    aTone(X, t, { f: 1250, d: 0.03, peak: 0.16 * g, a: 0.0005 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 2400, f1: 500, ft: 0.04, q: 1, a: 0.0006, peak: 0.5 * g, d: 0.045 }, X.sfx);
  },
  trcStampBig(X, t, g) {
    SFX.trcStamp(X, t, 1.1 * g);
    aTone(X, t + 0.005, { f: 62, f1: 30, ft: 0.5, d: 0.9, peak: 0.9 * g, a: 0.004 }, X.sfx);
    aNoise(X, t + 0.01, 0.5, { type: 'lowpass', f: 520, f1: 120, ft: 0.45, q: 0.8, a: 0.004, peak: 0.42 * g, d: 0.46 }, X.sfx);
  },
  trcFizzle(X, t, g) { SFX.trcStamp(X, t, 0.55 * g); aNoise(X, t + 0.04, 0.2, { type: 'bandpass', f: 800, f1: 300, ft: 0.18, q: 1.6, a: 0.01, peak: 0.16 * g, d: 0.17 }, X.sfx); },
  // a fila formou: uma nota de papel esticado, e o carimbo espera
  trcReady(X, t, g) {
    aTone(X, t, { f: 830, d: 0.12, peak: 0.1 * g, a: 0.004 }, X.sfx);
    aTone(X, t + 0.07, { f: 1245, d: 0.24, peak: 0.1 * g, a: 0.006 }, X.sfx);
  },
  // o ideograma ganha vida: a tinta do palco inteiro se move de uma vez
  trcCast(X, t, g) {
    SFX.trcStamp(X, t, g);
    aNoise(X, t + 0.03, 0.44, { type: 'bandpass', f: 500, f1: 2600, ft: 0.4, q: 1.6, a: 0.06, peak: 0.3 * g, d: 0.34 }, X.sfx);
    aTone(X, t + 0.04, { f: 196, f1: 392, ft: 0.34, d: 0.46, peak: 0.16 * g, a: 0.04 }, X.sfx);
  },
  // 火
  trcFire(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 420, f1: 1100, ft: 0.28, q: 0.8, a: 0.04, peak: 0.4 * g, d: 0.42 }, X.sfx);
    [0.08, 0.17, 0.3].forEach(d => aNoise(X, t + d, 0.03, { type: 'highpass', f: 3600, q: 1, a: 0.001, peak: 0.16 * g, d: 0.025 }, X.sfx));
    aTone(X, t, { f: 80, f1: 54, ft: 0.3, d: 0.36, peak: 0.3 * g, a: 0.02 }, X.sfx);
  },
  // 山
  trcMount(X, t, g) {
    aTone(X, t, { f: 58, f1: 92, ft: 0.2, d: 0.44, peak: 0.8 * g, a: 0.02 }, X.sfx);
    aNoise(X, t, 0.46, { type: 'lowpass', f: 300, f1: 900, ft: 0.25, q: 1.2, a: 0.03, peak: 0.5 * g, d: 0.4 }, X.sfx);
    [0.16, 0.26, 0.38].forEach((d, i) => aNoise(X, t + d, 0.06, { type: 'bandpass', f: 500 + i * 260, q: 2, a: 0.002, peak: 0.2 * g, d: 0.05 }, X.sfx));
  },
  // 水
  trcWater(X, t, g) {
    aNoise(X, t, 0.56, { type: 'bandpass', f: 1900, f1: 760, ft: 0.5, q: 0.8, a: 0.04, peak: 0.38 * g, d: 0.48 }, X.sfx);
    aNoise(X, t, 0.56, { type: 'lowpass', f: 400, q: 1.4, a: 0.06, peak: 0.28 * g, d: 0.46 }, X.sfx);
  },
  // 木
  trcRoots(X, t, g) {
    [0, 0.05, 0.12, 0.2, 0.26].forEach((d, i) => {
      aNoise(X, t + d, 0.04, { type: 'bandpass', f: 1500 - i * 150, q: 5, a: 0.001, peak: 0.26 * g, d: 0.035 }, X.sfx);
      aTone(X, t + d, { f: 180 - i * 14, f1: 90, ft: 0.03, d: 0.05, peak: 0.2 * g, a: 0.001 }, X.sfx);
    });
  },
  // 雷
  trcThunder(X, t, g) {
    aNoise(X, t, 0.04, { type: 'highpass', f: 2600, q: 0.7, a: 0.0006, peak: 0.6 * g, d: 0.04 }, X.sfx);
    aTone(X, t, { f: 110, f1: 40, ft: 0.34, d: 0.5, peak: 0.6 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.03, 0.6, { type: 'lowpass', f: 500, f1: 120, ft: 0.55, q: 0.9, a: 0.006, peak: 0.46 * g, d: 0.55 }, X.sfx);
  },
  trcFork(X, t, g) { aNoise(X, t, 0.06, { type: 'bandpass', f: 5200, f1: 2200, ft: 0.05, q: 2.4, a: 0.001, peak: 0.34 * g, d: 0.055 }, X.sfx); },
  // 月
  trcMoon(X, t, g) {
    SFX.trcWet(X, t, 0.8 * g);
    aTone(X, t, { f: 1500, f1: 780, ft: 0.2, d: 0.24, peak: 0.16 * g, a: 0.004 }, X.sfx);
  },
  trcMoonFly(X, t, g) {
    aNoise(X, t, 0.42, { type: 'bandpass', f: 1400, f1: 3200, ft: 0.2, q: 7, a: 0.05, peak: 0.26 * g, d: 0.34 }, X.sfx);
    aTone(X, t, { f: 980, f1: 1560, ft: 0.3, d: 0.36, peak: 0.07 * g, a: 0.05 }, X.sfx);
  },
  // 門
  trcDoor(X, t, g) {
    aNoise(X, t - 0.02, 0.12, { type: 'bandpass', f: 720, f1: 340, ft: 0.11, q: 6, a: 0.01, peak: 0.26 * g, d: 0.1 }, X.sfx);
    aTone(X, t + 0.02, { f: 118, f1: 58, ft: 0.08, d: 0.2, peak: 0.86 * g, a: 0.001 }, X.sfx);
    aNoise(X, t + 0.02, 0.09, { type: 'lowpass', f: 1500, f1: 420, ft: 0.08, q: 0.8, a: 0.001, peak: 0.44 * g, d: 0.08 }, X.sfx);
  },
  // 鬼
  trcGhost(X, t, g) {
    aNoise(X, t, 0.7, { type: 'bandpass', f: 720, f1: 480, ft: 0.65, q: 8, a: 0.14, peak: 0.26 * g, d: 0.54 }, X.sfx);
    aNoise(X, t + 0.06, 0.7, { type: 'bandpass', f: 1500, f1: 2100, ft: 0.6, q: 11, a: 0.16, peak: 0.16 * g, d: 0.52 }, X.sfx);
  },
  trcGhostHit(X, t, g) {
    SFX.trcWetBig(X, t, 0.9 * g);
    aNoise(X, t, 0.4, { type: 'bandpass', f: 1500, f1: 480, ft: 0.38, q: 8, a: 0.006, peak: 0.32 * g, d: 0.36 }, X.sfx);
  },
  // ---------- a Obra-Prima ----------
  trcPaper(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 3400, f1: 900, ft: 0.46, q: 0.9, a: 0.05, peak: 0.34 * g, d: 0.42 }, X.sfx);
    aTone(X, t, { f: 164, d: 1.1, peak: 0.12 * g, a: 0.1 }, X.sfx);
  },
  // pincelada larga e longa, com o peso do braço inteiro
  trcLongStroke(X, t, g) {
    trcBrushNoise(X, t, 1.25 * g, 0.72, 620, 1600, 1.2, -0.3);
    trcBrushNoise(X, t + 0.22, 0.9 * g, 0.5, 1600, 520, 1.4, 0.3);
    aTone(X, t, { f: 92, f1: 74, ft: 0.6, d: 0.7, peak: 0.16 * g, a: 0.08 }, X.sfx);
  },
  trcFlickStroke(X, t, g) { trcBrushNoise(X, t, g, 0.12, 1400, 3200, 1.4); },
  // o olho: um toque só, depois do silêncio
  trcEye(X, t, g) {
    SFX.trcDrop(X, t, 2.2 * g);
    aTone(X, t + 0.05, { f: 1046, d: 1.2, peak: 0.12 * g, a: 0.004 }, X.sfx);
    aTone(X, t + 0.05, { f: 1568, d: 0.8, peak: 0.05 * g, a: 0.004 }, X.sfx);
  },
  // o dragão descola do papel: papel rasgando e o rugido em tinta
  trcDragon(X, t, g) {
    aNoise(X, t, 0.34, { type: 'highpass', f: 2200, q: 0.7, a: 0.01, peak: 0.34 * g, d: 0.3 }, X.sfx);
    aTone(X, t + 0.1, { f: 96, f1: 190, ft: 0.36, d: 1.0, peak: 0.6 * g, a: 0.06, type: 'sawtooth' }, X.sfx);
    aNoise(X, t + 0.12, 1.0, { type: 'bandpass', f: 540, f1: 260, ft: 0.9, q: 3, a: 0.08, peak: 0.3 * g, d: 0.86 }, X.sfx);
  },
  trcDragonHit(X, t, g) {
    SFX.trcWetBig(X, t, g);
    aNoise(X, t - 0.02, 0.2, { type: 'bandpass', f: 800, f1: 2800, ft: 0.18, q: 1.4, a: 0.005, peak: 0.36 * g, d: 0.17 }, X.sfx);
  },
  trcSealDrop(X, t, g) {
    aTone(X, t, { f: 70, f1: 130, ft: 0.34, d: 0.36, peak: 0.34 * g, a: 0.1 }, X.sfx);
    aNoise(X, t, 0.34, { type: 'bandpass', f: 400, f1: 1500, ft: 0.33, q: 1.4, a: 0.18, peak: 0.26 * g, d: 0.15 }, X.sfx);
  },
});
