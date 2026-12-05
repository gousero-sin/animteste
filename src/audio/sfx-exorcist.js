// Monge Exorcista: sons. PAPEL, MADEIRA e FERRO MIÚDO, sem bronze grave (sino é do Kane): o estalo do papel colado, o
// farfalhar da fieira, a ponteira de ferro batendo seco, o bloco de madeira do templo (mokugyo) e as seis argolas, cada
// uma numa altura (xrcRing1 … 6, da mais grave à mais aguda, tilintar curto de ferro com um brilho dourado quando acesa).
// A luz é um zumbido morno de dois parciais; a alma, um sopro que sobe.
'use strict';

const xrcP = o => (o && o.pitch ? o.pitch : 1);
// papel: estalo seco de banda alta e o farfalhar curto
function xrcPaper(X, t, g, f = 2600, d = 0.06) {
  aNoise(X, t, d, { type: 'bandpass', f, f1: f * 0.6, ft: d, q: 1.6, a: 0.0008, peak: 0.36 * g, d: d * 0.9 }, X.sfx);
  aNoise(X, t + d * 0.6, d * 1.6, { type: 'highpass', f: 4200, q: 0.8, a: 0.004, peak: 0.12 * g, d: d * 1.4 }, X.sfx);
}
// ferro miúdo: dois parciais desafinados que batem, bem curtos (argola de ferro, não sino)
function xrcIron(X, t, g, f, d = 0.18) {
  aTone(X, t, { f, d, peak: 0.1 * g, a: 0.0008, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 1.53, d: d * 0.7, peak: 0.06 * g, a: 0.0008, type: 'sine' }, X.sfx);
  aTone(X, t + 0.012, { f: f * 2.41, d: d * 0.45, peak: 0.04 * g, a: 0.0006, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.02, { type: 'highpass', f: 5000, q: 0.7, a: 0.0004, peak: 0.08 * g, d: 0.02 }, X.sfx);
}
// madeira: o toque oco do bloco do templo e da haste
function xrcWood(X, t, g, f = 520, d = 0.12) {
  aNoise(X, t, 0.04, { type: 'bandpass', f: f * 3.6, f1: f * 1.4, ft: 0.03, q: 1.3, a: 0.0005, peak: 0.36 * g, d: 0.035 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.7, ft: d * 0.6, d, peak: 0.26 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
const XRC_RING_F = [880, 990, 1110, 1245, 1397, 1568];

Object.assign(SFX, {
  // ---- as argolas ----
  xrcRing(X, t, g, o) { const p = xrcP(o); xrcIron(X, t, g, 1180 * p); xrcIron(X, t + 0.03, 0.6 * g, 1400 * p, 0.14); },
  xrcRingBig(X, t, g, o) { const p = xrcP(o); for (let i = 0; i < 6; i++) xrcIron(X, t + i * 0.012, 0.6 * g, XRC_RING_F[i] * p, 0.24); xrcWood(X, t, 0.5 * g, 300 * p, 0.1); },
  xrcRing1(X, t, g) { xrcIron(X, t, g, XRC_RING_F[0]); }, xrcRing2(X, t, g) { xrcIron(X, t, g, XRC_RING_F[1]); }, xrcRing3(X, t, g) { xrcIron(X, t, g, XRC_RING_F[2]); },
  xrcRing4(X, t, g) { xrcIron(X, t, g, XRC_RING_F[3]); }, xrcRing5(X, t, g) { xrcIron(X, t, g, XRC_RING_F[4]); }, xrcRing6(X, t, g) { xrcIron(X, t, g, XRC_RING_F[5]); },
  xrcAro(X, t, g) { for (let i = 0; i < 4; i++) xrcIron(X, t + i * 0.05, 0.5 * g, XRC_RING_F[i + 1] * 0.8, 0.12); aNoise(X, t, 0.3, { type: 'bandpass', f: 900, q: 1.2, a: 0.02, peak: 0.12 * g, d: 0.26 }, X.sfx); },
  // ---- madeira e ferro ----
  xrcTap(X, t, g, o) { xrcWood(X, t, g, 620 * xrcP(o), 0.09); },
  xrcPonteira(X, t, g) { xrcWood(X, t, g, 360, 0.12); xrcIron(X, t, 0.5 * g, 620, 0.1); },
  xrcPilao(X, t, g) { xrcWood(X, t, g, 220, 0.18); aNoise(X, t, 0.2, { brown: true, type: 'lowpass', f: 700, q: 0.7, a: 0.002, peak: 0.34 * g, d: 0.18 }, X.sfx); },
  xrcMokugyo(X, t, g) { xrcWood(X, t, g, 760, 0.16); xrcWood(X, t + 0.16, 0.6 * g, 760, 0.12); },
  xrcSola(X, t, g) { aNoise(X, t, 0.08, { type: 'bandpass', f: 900, f1: 400, ft: 0.06, q: 1, a: 0.001, peak: 0.42 * g, d: 0.07 }, X.sfx); aTone(X, t, { f: 140, f1: 80, ft: 0.06, d: 0.1, peak: 0.22 * g, a: 0.001 }, X.sfx); },
  xrcRapa(X, t, g) { aNoise(X, t, 0.16, { type: 'bandpass', f: 1400, f1: 500, ft: 0.14, q: 0.8, a: 0.004, peak: 0.3 * g, d: 0.14 }, X.sfx); },
  xrcPasso(X, t, g) { aNoise(X, t, 0.05, { type: 'bandpass', f: 1100, q: 1, a: 0.002, peak: 0.16 * g, d: 0.05 }, X.sfx); },
  xrcPano(X, t, g) { aNoise(X, t, 0.18, { type: 'bandpass', f: 1800, f1: 900, ft: 0.16, q: 0.8, a: 0.02, peak: 0.2 * g, d: 0.16 }, X.sfx); },
  xrcGiro(X, t, g) { aNoise(X, t, 0.22, { type: 'bandpass', f: 600, f1: 1800, ft: 0.2, q: 1.4, a: 0.02, peak: 0.24 * g, d: 0.2 }, X.sfx); },
  // ---- papel ----
  xrcSlap(X, t, g, o) { const p = xrcP(o); xrcPaper(X, t, g, 2200 * p, 0.05); aTone(X, t, { f: 210 * p, f1: 120 * p, ft: 0.05, d: 0.08, peak: 0.2 * g, a: 0.001 }, X.sfx); },
  xrcFolha(X, t, g) { for (let i = 0; i < 3; i++) xrcPaper(X, t + i * 0.035, 0.5 * g, 3000 + i * 400, 0.04); },
  xrcLanca(X, t, g) { aNoise(X, t, 0.14, { type: 'bandpass', f: 1600, f1: 3600, ft: 0.12, q: 1.6, a: 0.004, peak: 0.24 * g, d: 0.12 }, X.sfx); xrcPaper(X, t, 0.4 * g); },
  xrcBurn(X, t, g) { aNoise(X, t, 0.5, { type: 'bandpass', f: 2400, q: 0.9, a: 0.04, peak: 0.16 * g, d: 0.45 }, X.sfx); for (let i = 0; i < 5; i++) aNoise(X, t + 0.05 + i * 0.07, 0.015, { type: 'highpass', f: 3500, q: 0.7, a: 0.0005, peak: 0.12 * g, d: 0.015 }, X.sfx); },
  xrcEstouro(X, t, g) { xrcWood(X, t, g, 260, 0.14); for (let i = 0; i < 4; i++) xrcPaper(X, t + 0.02 + i * 0.03, 0.6 * g, 2400 + i * 300, 0.05); SFX.xrcBurn(X, t + 0.06, 0.6 * g); },
  xrcEstica(X, t, g) { aTone(X, t, { f: 300, f1: 520, ft: 0.12, d: 0.16, peak: 0.12 * g, a: 0.004, type: 'triangle' }, X.sfx); xrcPaper(X, t + 0.08, 0.6 * g); },
  xrcRasga(X, t, g) { aNoise(X, t, 0.22, { type: 'bandpass', f: 2000, f1: 4200, ft: 0.2, q: 1.2, a: 0.002, peak: 0.42 * g, d: 0.2 }, X.sfx); SFX.xrcSola(X, t, 0.7 * g); },
  xrcLacre(X, t, g) { SFX.xrcSlap(X, t, g, { pitch: 0.8 }); xrcWood(X, t + 0.01, g, 300, 0.16); },
  xrcPrego(X, t, g) { xrcIron(X, t, 0.6 * g, 700, 0.1); xrcPaper(X, t, 0.4 * g); },
  xrcContas(X, t, g) { for (let i = 0; i < 6; i++) xrcWood(X, t + i * 0.022, 0.35 * g, 1300 + i * 70, 0.03); },
  xrcCesto(X, t, g) { aNoise(X, t, 0.1, { type: 'bandpass', f: 700, q: 0.9, a: 0.002, peak: 0.4 * g, d: 0.09 }, X.sfx); for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.02, 0.012, { type: 'highpass', f: 2600, q: 0.6, a: 0.0005, peak: 0.1 * g, d: 0.012 }, X.sfx); },
  xrcSandalia(X, t, g) { SFX.xrcCesto(X, t, 0.6 * g); aNoise(X, t, 0.12, { type: 'bandpass', f: 1600, f1: 3000, ft: 0.1, q: 1.4, a: 0.002, peak: 0.16 * g, d: 0.1 }, X.sfx); },
  // ---- a alma ----
  xrcArranco(X, t, g) {
    aNoise(X, t, 0.45, { type: 'bandpass', f: 600, f1: 3200, ft: 0.4, q: 2.2, a: 0.02, peak: 0.3 * g, d: 0.42 }, X.sfx);
    aTone(X, t, { f: 420, f1: 880, ft: 0.4, d: 0.46, peak: 0.12 * g, a: 0.04, type: 'sine' }, X.sfx);
  },
  xrcToque(X, t, g, o) { const p = xrcP(o); xrcIron(X, t, 0.8 * g, 1600 * p, 0.2); aTone(X, t, { f: 660 * p, d: 0.3, peak: 0.08 * g, a: 0.01, type: 'sine' }, X.sfx); },
  xrcAtar(X, t, g) { SFX.xrcFolha(X, t, g); SFX.xrcRingBig(X, t + 0.06, 0.8 * g); xrcWood(X, t + 0.1, g, 240, 0.2); },
  xrcReaver(X, t, g) { [523, 659, 784].forEach((f, i) => aTone(X, t + i * 0.05, { f, f1: f * 1.03, ft: 0.2, d: 0.3, peak: 0.1 * g, a: 0.004 }, X.sfx)); xrcPaper(X, t, 0.6 * g); },
  // ---- a luz ----
  xrcLuz(X, t, g) { aTone(X, t, { f: 220, f1: 330, ft: 0.5, d: 0.9, peak: 0.16 * g, a: 0.08, type: 'triangle', lp: 1200 }, X.sfx); aTone(X, t, { f: 330, f1: 495, ft: 0.5, d: 0.8, peak: 0.1 * g, a: 0.1, type: 'sine' }, X.sfx); SFX.xrcRingBig(X, t, 0.5 * g); },
  xrcLuzHum(X, t, g) { aTone(X, t, { f: 165, d: 0.7, peak: 0.08 * g, a: 0.2, type: 'triangle', lp: 700 }, X.sfx); aTone(X, t, { f: 247.5, d: 0.6, peak: 0.05 * g, a: 0.2, type: 'sine' }, X.sfx); },
  xrcClarao(X, t, g) { aNoise(X, t, 0.3, { type: 'bandpass', f: 1200, f1: 400, ft: 0.28, q: 0.9, a: 0.004, peak: 0.28 * g, d: 0.28 }, X.sfx); },
  xrcApagado(X, t, g) { for (let i = 0; i < 6; i++) xrcIron(X, t + i * 0.06, 0.5 * g, XRC_RING_F[5 - i] * 0.7, 0.2); aTone(X, t, { f: 330, f1: 110, ft: 0.5, d: 0.6, peak: 0.12 * g, a: 0.01, type: 'triangle' }, X.sfx); },
  // ---- supremo ----
  xrcXAbre(X, t, g) { SFX.xrcPonteira(X, t, g); SFX.xrcMokugyo(X, t + 0.05, 0.7 * g); },
  xrcXPapel(X, t, g) { for (let i = 0; i < 4; i++) SFX.xrcSlap(X, t + i * 0.06, 0.6 * g, { pitch: 0.9 + i * 0.1 }); },
  xrcXArgola(X, t, g, o) { const p = xrcP(o); xrcIron(X, t, g, 1100 * p, 0.3); aTone(X, t, { f: 300 * p, f1: 600 * p, ft: 0.2, d: 0.3, peak: 0.1 * g, a: 0.01, type: 'sine' }, X.sfx); },
  xrcXLuz(X, t, g) { SFX.xrcLuz(X, t, g); aNoise(X, t, 0.8, { type: 'highpass', f: 2400, q: 0.6, a: 0.1, peak: 0.12 * g, d: 0.7 }, X.sfx); },
  xrcXPuxar(X, t, g) { aTone(X, t, { f: 180, f1: 90, ft: 0.4, d: 0.5, peak: 0.2 * g, a: 0.02, type: 'triangle' }, X.sfx); },
  xrcXEscreve(X, t, g) { for (let i = 0; i < 6; i++) aNoise(X, t + 0.08 + i * 0.05, 0.05, { type: 'bandpass', f: 1500 + i * 120, q: 2, a: 0.004, peak: 0.16 * g, d: 0.05 }, X.sfx); },
  xrcXSelo(X, t, g) { SFX.xrcLacre(X, t, g); SFX.xrcRingBig(X, t + 0.04, g); xrcWood(X, t, g, 180, 0.3); },
});
