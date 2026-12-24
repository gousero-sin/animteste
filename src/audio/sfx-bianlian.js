// Mei, a Atriz das Cem Faces (id bianlian, prefixo bln) · Travessia · motor 5.0 — sons de palco de Sichuan.
// A orquestra de percussão da ópera: o GONGO pequeno seco (o sorriso), o gongo grande que vibra (os golpes pesados e
// as viradas do supremo), a MATRACA de madeira (bangzi: a face azul), o tambor de couro (bangu) e os pratos (cha).
// A seda faz o fru-fru do ar; a sola alta bate o tablado oco; o leque abre num estalo de varetas. No supremo, a
// plateia aplaude: muitas palmas curtas espalhadas no tempo, o acorde da vênia e a flauta da entrada.
'use strict';

const blnP = o => (o && o.pitch ? o.pitch : 1);
// o gongo: parciais inarmônicas com o glissando para baixo que é a voz do gongo de ópera
function blnGongCore(X, t, g, f = 420, dur = 0.6, slide = 0.86) {
  for (const [m, a, d] of [[1, 0.34, 1], [1.48, 0.16, 0.7], [2.09, 0.1, 0.5], [2.76, 0.05, 0.35]]) aTone(X, t, { f: f * m, f1: f * m * slide, ft: dur * 0.6, d: dur * d, peak: a * g, a: 0.002, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.06, { type: 'bandpass', f: f * 5, q: 1.4, a: 0.001, peak: 0.25 * g, d: 0.05 }, X.sfx);
}
// a madeira dura (matraca, tablado): clique claro e o corpo curto
function blnKnock(X, t, g, f = 900) {
  aNoise(X, t, 0.025, { type: 'bandpass', f: f * 3.6, q: 3, a: 0.0005, peak: 0.45 * g, d: 0.022 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.9, ft: 0.04, d: 0.06, peak: 0.32 * g, a: 0.0006, type: 'triangle' }, X.sfx);
}
// o ar da seda: um sopro filtrado que sobe e cai (a manga longa é mais lenta que uma espada)
function blnAir(X, t, g, f0 = 700, f1 = 2400, dur = 0.24) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.7, q: 1.1, a: dur * 0.4, peak: 0.2 * g, d: dur * 0.6 }, X.sfx);
}
// uma palma de plateia
function blnClap(X, t, g, f = 1500) {
  aNoise(X, t, 0.04, { type: 'bandpass', f, q: 1.4, a: 0.0006, peak: 0.3 * g, d: 0.035 }, X.sfx);
}

Object.assign(SFX, {
  // a palma da mão: estalo curto de pele e o ar
  blnTap(X, t, g, o) { const p = blnP(o); blnClap(X, t, 0.9 * g, 1700 * p); aTone(X, t, { f: 210 * p, f1: 150 * p, ft: 0.05, d: 0.07, peak: 0.3 * g, a: 0.001, type: 'triangle' }, X.sfx); },
  // a manga-d'água: o fru-fru da seda e a batida mole do pano
  blnSilk(X, t, g, o) { const p = blnP(o); blnAir(X, t, g, 650 * p, 2600 * p, 0.26); aNoise(X, t + 0.12, 0.08, { type: 'lowpass', f: 900 * p, q: 0.7, a: 0.004, peak: 0.12 * g, d: 0.06 }, X.sfx); },
  // a sola alta no tablado: o oco da madeira do palco
  blnHeel(X, t, g, o) {
    const p = blnP(o);
    aTone(X, t, { f: 170 * p, f1: 105 * p, ft: 0.07, d: 0.1, peak: 0.45 * g, a: 0.001, type: 'triangle' }, X.sfx);
    blnKnock(X, t, 0.4 * g, 520 * p);
  },
  // o gongo pequeno seco (xiaoluo): o sorriso e os golpes pesados
  blnGong(X, t, g, o) { const p = blnP(o); blnGongCore(X, t, g, 420 * p, 0.55, 1.08); },
  // a matraca de madeira (bangzi): duas batidas secas e altas, a voz da face azul
  blnWood(X, t, g, o) { const p = blnP(o); blnKnock(X, t, g, 1250 * p); blnKnock(X, t + 0.07, 0.75 * g, 1180 * p); },
  // o acorde de cordas dedilhadas (a vênia, o dourado)
  blnChord(X, t, g, o) {
    const p = blnP(o);
    [392, 523.3, 659.3, 784].forEach((f, i) => aTone(X, t + i * 0.035, { f: f * p, d: 0.7 - i * 0.08, peak: 0.12 * g, a: 0.003, type: 'triangle', lp: 2400 }, X.sfx));
  },
  // o leque que abre: o estalo das varetas em cascata
  blnFan(X, t, g, o) { const p = blnP(o); for (let i = 0; i < 5; i++) blnKnock(X, t + i * 0.018, (0.35 - i * 0.04) * g, (2100 + i * 140) * p); blnAir(X, t, 0.5 * g, 1200, 3600, 0.12); },
  // o tambor de couro (bangu): o rufo curto que abre a cena
  blnDrum(X, t, g, o) {
    const p = blnP(o);
    for (let i = 0; i < 4; i++) aTone(X, t + i * 0.06, { f: 260 * p, f1: 180 * p, ft: 0.05, d: 0.08, peak: (0.3 + i * 0.05) * g, a: 0.001, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.25, { type: 'bandpass', f: 1400, q: 1, a: 0.002, peak: 0.12 * g, d: 0.2 }, X.sfx);
  },
  // os pratos (cha): o chiado metálico largo da virada de máscara
  blnCymbal(X, t, g, o) {
    const p = blnP(o);
    aNoise(X, t, 0.7, { type: 'highpass', f: 4200 * p, f1: 2600 * p, ft: 0.6, q: 0.6, a: 0.002, peak: 0.24 * g, d: 0.65 }, X.sfx);
    for (const m of [1, 1.41, 1.93]) aTone(X, t, { f: 1500 * p * m, d: 0.3, peak: 0.04 * g, a: 0.001, type: 'square', lp: 6000 }, X.sfx);
  },
  // o sino fino do silêncio (antes do aplauso)
  blnBell(X, t, g, o) { const p = blnP(o); for (const [m, a, d] of [[1, 0.14, 1.2], [2.76, 0.05, 0.6], [5.4, 0.02, 0.3]]) aTone(X, t, { f: 1320 * p * m, d, peak: a * g, a: 0.002, type: 'sine' }, X.sfx); },
  // a flauta da entrada (dizi): duas notas com vibrato
  blnFlute(X, t, g, o) {
    const p = blnP(o);
    aTone(X, t, { f: 880 * p, f1: 988 * p, ft: 0.25, d: 0.42, peak: 0.1 * g, a: 0.05, type: 'sine', detune: 8 }, X.sfx);
    aTone(X, t + 0.38, { f: 1175 * p, f1: 1046 * p, ft: 0.3, d: 0.5, peak: 0.09 * g, a: 0.04, type: 'sine', detune: -6 }, X.sfx);
    aNoise(X, t, 0.8, { type: 'bandpass', f: 2200, q: 4, a: 0.05, peak: 0.03 * g, d: 0.7 }, X.sfx);
  },
  // as lanternas acendem: o sopro morno do fogo de papel
  blnLantern(X, t, g, o) { const p = blnP(o); aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 600 * p, f1: 1400 * p, ft: 0.3, q: 0.8, a: 0.08, peak: 0.2 * g, d: 0.4 }, X.sfx); },
  // a vênia: a seda desce e o gongo grande soa uma vez, longe
  blnBow(X, t, g, o) { const p = blnP(o); blnAir(X, t, 0.6 * g, 500, 1200, 0.3); blnGongCore(X, t + 0.15, 0.5 * g, 210 * p, 1.2, 0.8); },
  // o silêncio da derrota no tempo: a corda solta, o ar parado
  blnHush(X, t, g, o) { const p = blnP(o); aTone(X, t, { f: 294 * p, f1: 262 * p, ft: 0.8, d: 0.9, peak: 0.08 * g, a: 0.02, type: 'triangle', lp: 1400 }, X.sfx); blnAir(X, t, 0.4 * g, 400, 700, 0.5); },
  // a máscara troca: o estalo de papel encerado que vira, com o ar da manga que passa
  blnMask(X, t, g, o) {
    const p = blnP(o);
    aNoise(X, t, 0.05, { type: 'highpass', f: 2600 * p, q: 0.8, a: 0.0008, peak: 0.36 * g, d: 0.045 }, X.sfx);
    aTone(X, t + 0.01, { f: 620 * p, f1: 980 * p, ft: 0.06, d: 0.08, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    blnAir(X, t, 0.5 * g, 900, 2800, 0.14);
  },
  // o aplauso: o gongo grande do golpe final e a plateia inteira batendo palmas (determinístico pelo X.R)
  blnAplauso(X, t, g) {
    blnGongCore(X, t, 1.1 * g, 180, 1.6, 0.78);
    SFX.blnCymbal(X, t + 0.02, 0.7 * g);
    for (let i = 0; i < 46; i++) {
      const dt = 0.15 + X.R() * 1.6, f = 1100 + X.R() * 1400, k = 1 - dt / 2.2;
      blnClap(X, t + dt, 0.5 * g * k, f);
    }
  },
});

Object.assign(SFX, {
  // o deslize de palco (Entrada em Cena, Saída de Lado): a sola de feltro raspando o tablado e a seda atrás
  blnSlide(X, t, g, o) {
    const p = blnP(o);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 900 * p, f1: 1500 * p, ft: 0.2, q: 1.4, a: 0.02, peak: 0.22 * g, d: 0.2 }, X.sfx);
    blnAir(X, t + 0.06, 0.5 * g, 800, 2200, 0.18);
  },
  // a cortina que corre rente ao chão: o pano pesado arrastado e o anel das argolas no varão
  blnCurtain(X, t, g, o) {
    const p = blnP(o);
    aNoise(X, t, 0.35, { brown: true, type: 'lowpass', f: 700 * p, f1: 1400 * p, ft: 0.3, q: 0.9, a: 0.03, peak: 0.3 * g, d: 0.3 }, X.sfx);
    for (let i = 0; i < 3; i++) aTone(X, t + 0.04 + i * 0.05, { f: 2400 * p + i * 160, d: 0.08, peak: 0.05 * g, a: 0.001, type: 'sine' }, X.sfx);
  },
  // a subida (Pluma ao Céu): o arco curto da flauta que sobe e o ar da manga
  blnRise(X, t, g, o) {
    const p = blnP(o);
    aTone(X, t, { f: 660 * p, f1: 1320 * p, ft: 0.18, d: 0.24, peak: 0.1 * g, a: 0.01, type: 'sine', detune: 6 }, X.sfx);
    blnAir(X, t, 0.6 * g, 600, 3000, 0.2);
  },
});
