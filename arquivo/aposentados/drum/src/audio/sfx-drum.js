// Sons do Mestre do Compasso: o taiko grave (pele pesada, corpo de madeira e um estouro de ar), o aro seco
// (madeira contra madeira), o prato, o rufar, o surdo da batida, o sino do nível que sobe e o estrondo final
// do Batuque. Tudo sintetizado, como o resto do jogo.
'use strict';

Object.assign(SFX, {
  // aro seco: o "kara" do taiko, a baqueta na borda de madeira
  dcRim(X, t, g) {
    aNoise(X, t, 0.03, { type: 'bandpass', f: 2600, q: 2.4, a: 0.0004, peak: 0.42 * g, d: 0.028 }, X.sfx);
    aTone(X, t, { f: 1760, f1: 1180, ft: 0.03, d: 0.05, peak: 0.16 * g, a: 0.0004, type: 'triangle' }, X.sfx);
    aTone(X, t + 0.001, { f: 620, f1: 420, ft: 0.05, d: 0.07, peak: 0.16 * g, a: 0.0006, type: 'triangle' }, X.sfx);
  },
  // taiko: o "don", a pele afunda e o corpo ressoa
  dcTaiko(X, t, g) {
    aTone(X, t, { f: 168, f1: 62, ft: 0.11, d: 0.42, peak: 0.72 * g, a: 0.002 }, X.sfx);
    aTone(X, t, { f: 92, f1: 54, ft: 0.2, d: 0.56, peak: 0.42 * g, a: 0.004, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 2200, f1: 500, ft: 0.05, q: 0.9, a: 0.0008, peak: 0.42 * g, d: 0.05 }, X.sfx);
    aNoise(X, t + 0.01, 0.22, { type: 'lowpass', f: 420, f1: 160, ft: 0.2, q: 0.8, a: 0.003, peak: 0.28 * g, d: 0.2 }, X.sfx);
    aNoise(X, t, 0.02, { type: 'highpass', f: 3400, q: 1, a: 0.0003, peak: 0.16 * g, d: 0.018 }, X.sfx);
  },
  // o odaiko inteiro: pele enorme, chão tremendo e o ar saindo do corpo
  dcTaikoBig(X, t, g) {
    SFX.dcTaiko(X, t, g);
    aTone(X, t, { f: 110, f1: 34, ft: 0.28, d: 0.9, peak: 0.68 * g, a: 0.003 }, X.sfx);
    aTone(X, t + 0.004, { f: 58, f1: 30, ft: 0.4, d: 1.1, peak: 0.34 * g, a: 0.006, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 700, f1: 90, ft: 0.46, q: 0.7, a: 0.004, peak: 0.42 * g, d: 0.46 }, X.sfx);
  },
  // surdo da batida: discreto, fica no fundo da luta; o nível engrossa
  dcBeat(X, t, g, o) {
    const lv = (o && o.lv) || 0;
    aTone(X, t, { f: 120 - lv * 4, f1: 58, ft: 0.08, d: 0.2 + lv * 0.03, peak: (0.26 + lv * 0.06) * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.018, { type: 'bandpass', f: 1800 + lv * 200, q: 2, a: 0.0004, peak: (0.08 + lv * 0.03) * g, d: 0.016 }, X.sfx);
    if (lv >= 3) aTone(X, t + 0.002, { f: 240, f1: 110, ft: 0.06, d: 0.14, peak: 0.1 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // o contratempo: um toque seco fora da pancada, com um clique de madeira
  dcTick(X, t, g) {
    aTone(X, t, { f: 2100, f1: 1500, ft: 0.02, d: 0.03, peak: 0.12 * g, a: 0.0003, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.012, { type: 'highpass', f: 3800, q: 1, a: 0.0002, peak: 0.12 * g, d: 0.01 }, X.sfx);
  },
  // prato: chiado metálico longo que abre
  dcCymbal(X, t, g) {
    aNoise(X, t, 0.7, { type: 'highpass', f: 5200, q: 0.8, a: 0.002, peak: 0.42 * g, d: 0.62 }, X.sfx);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 3100, q: 1.2, a: 0.001, peak: 0.26 * g, d: 0.26 }, X.sfx);
    [2110, 3370, 4720, 5840].forEach((f, i) => aTone(X, t, { f, f1: f * 0.992, ft: 0.5, d: 0.5 - i * 0.07, peak: 0.05 * g, a: 0.001, type: 'square', lp: 8000 }, X.sfx));
    aTone(X, t, { f: 240, f1: 90, ft: 0.1, d: 0.2, peak: 0.26 * g, a: 0.002 }, X.sfx);
  },
  // rufada: uma rajada de toques cada vez mais perto
  dcRoll(X, t, g) {
    for (let i = 0; i < 8; i++) {
      const u = i / 8, dt = 0.2 * (1 - Math.pow(1 - u, 1.6));
      aTone(X, t + dt, { f: 130 + i * 8, f1: 72, ft: 0.05, d: 0.08, peak: (0.16 + 0.03 * i) * g, a: 0.001 }, X.sfx);
      aNoise(X, t + dt, 0.014, { type: 'bandpass', f: 2200, q: 2, a: 0.0003, peak: 0.14 * g, d: 0.012 }, X.sfx);
    }
  },
  // o nível sobe: um "don" curto e um sino de latão, mais agudo a cada nível
  dcLevel(X, t, g, o) {
    const lv = (o && o.lv) || 1, f = 520 * Math.pow(1.26, lv);
    aTone(X, t, { f: 110, f1: 62, ft: 0.08, d: 0.22, peak: 0.34 * g, a: 0.002 }, X.sfx);
    [1, 2.01, 3.03].forEach((m, i) => aTone(X, t + 0.006, { f: f * m, d: 0.36 - i * 0.1, peak: 0.08 * g / (1 + i), a: 0.001 }, X.sfx));
  },
  // perdeu o compasso: um toque abafado e torto
  dcOff(X, t, g) {
    aTone(X, t, { f: 196, f1: 118, ft: 0.08, d: 0.16, peak: 0.24 * g, a: 0.002, type: 'triangle', detune: -40 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 900, f1: 300, ft: 0.05, q: 0.8, a: 0.001, peak: 0.16 * g, d: 0.05 }, X.sfx);
  },
  // virada: o rufo que atravessa o arco, sobe de altura e fecha no prato
  dcFill(X, t, g) {
    [196, 174, 155, 138, 118, 98].forEach((f, i) => {
      const dt = i * 0.042;
      aTone(X, t + dt, { f, f1: f * 0.55, ft: 0.07, d: 0.12, peak: 0.34 * g, a: 0.001 }, X.sfx);
      aNoise(X, t + dt, 0.016, { type: 'bandpass', f: 2200, q: 1.8, a: 0.0003, peak: 0.16 * g, d: 0.014 }, X.sfx);
    });
    SFX.dcCymbal(X, t + 0.27, 0.5 * g);
  },
  // o coro do Transe: um grito curto de hayashi, feito de vogal filtrada
  dcTrance(X, t, g) {
    aTone(X, t, { f: 300, f1: 440, ft: 0.16, d: 0.34, peak: 0.13 * g, a: 0.02, type: 'sawtooth', lp: 1500, lq: 3 }, X.sfx);
    aTone(X, t, { f: 302, f1: 446, ft: 0.16, d: 0.34, peak: 0.09 * g, a: 0.02, type: 'sawtooth', lp: 900, lq: 5 }, X.sfx);
    SFX.dcTaiko(X, t + 0.01, 0.7 * g);
  },
  // o estrondo final do Batuque: tudo junto e a sala inteira
  dcBoom(X, t, g) {
    SFX.dcTaikoBig(X, t, 1.2 * g);
    SFX.dcCymbal(X, t + 0.01, 0.9 * g);
    aTone(X, t + 0.04, { f: 74, f1: 24, ft: 0.8, d: 1.8, peak: 0.6 * g, a: 0.01 }, X.sfx);
    aNoise(X, t + 0.02, 1.2, { type: 'lowpass', f: 1200, f1: 70, ft: 1.1, q: 0.6, a: 0.01, peak: 0.42 * g, d: 1.1 }, X.sfx);
  },
});
