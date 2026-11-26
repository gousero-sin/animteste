// The Cosmos Upgrade — Peri, o Cometa: sons.
// Tudo nele PASSA: um assobio que sobe ao chegar e desce ao sair (efeito Doppler; o tom segue a velocidade angular, e
// quem chama pode mandar `o.pitch`), o GELO que estala seco e brilhante, o CHIADO DE GÁS da cauda (ruído agudo que
// sopra) e SININHOS DE CRISTAL nas lascas. No supremo: o assobio que some ao longe, os sininhos do ponto de luz, as
// passagens cada vez mais perto (mais alto e mais agudo) e o estrondo do cometa inteiro; por fim, a chuva de cristais.
'use strict';

const cmtP = o => (o && o.pitch ? o.pitch : 1);
// o assobio que passa: sobe chegando, desce indo (Doppler)
function cmtDoppler(X, t, g, dur, f0, peak, p = 1) {
  aTone(X, t, { f: f0 * 0.7 * p, f1: f0 * 1.25 * p, ft: dur * 0.45, d: dur * 0.5, peak: peak * g, a: dur * 0.4, type: 'sine' }, X.sfx);
  aTone(X, t + dur * 0.45, { f: f0 * 1.2 * p, f1: f0 * 0.55 * p, ft: dur * 0.55, d: dur * 0.55, peak: peak * 0.9 * g, a: 0.004, type: 'sine' }, X.sfx);
  aNoise(X, t, dur, { type: 'bandpass', f: 1400 * p, f1: 3200 * p, ft: dur * 0.45, q: 2.2, a: dur * 0.4, peak: 0.16 * g, d: dur * 0.5 }, X.sfx);
}
// gelo estalando: dois cliques agudos e um tom de vidro curto
function cmtCrack(X, t, g, bright = 1) {
  aNoise(X, t, 0.03, { type: 'highpass', f: 3800 * bright, q: 0.9, a: 0.0005, peak: 0.36 * g, d: 0.03 }, X.sfx);
  aNoise(X, t + 0.022, 0.04, { type: 'bandpass', f: 5200 * bright, q: 1.4, a: 0.0005, peak: 0.24 * g, d: 0.04 }, X.sfx);
  aTone(X, t, { f: 2100 * bright, f1: 1500 * bright, ft: 0.06, d: 0.09, peak: 0.1 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
// chiado de gás: o sopro agudo da cauda
function cmtHiss(X, t, g, dur, f0 = 4200, f1 = 2400) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur, q: 1.1, a: dur * 0.2, peak: 0.24 * g, d: dur * 0.7 }, X.sfx);
}
// sininhos de cristal: notas altas de vidro, uma depois da outra
function cmtBells(X, t, g, notes, gap = 0.06, ring = 0.5) {
  notes.forEach((f, i) => {
    aTone(X, t + i * gap, { f, d: ring, peak: 0.09 * g, a: 0.002, type: 'sine' }, X.sfx);
    aTone(X, t + i * gap, { f: f * 2.76, d: ring * 0.4, peak: 0.03 * g, a: 0.002, type: 'sine' }, X.sfx);
  });
}

Object.assign(SFX, {
  // a lasca: toque seco e um estalo fino
  cmtTap(X, t, g) {
    aTone(X, t, { f: 260, f1: 150, ft: 0.04, d: 0.06, peak: 0.4 * g, a: 0.001 }, X.sfx);
    cmtCrack(X, t, 0.5 * g, 1.1);
  },
  // gelo: o estalo cheio, com o grave do impacto por baixo
  cmtIce(X, t, g) {
    cmtCrack(X, t, g, 0.9);
    aTone(X, t, { f: 180, f1: 70, ft: 0.08, d: 0.12, peak: 0.5 * g, a: 0.001 }, X.sfx);
    cmtBells(X, t + 0.03, 0.6 * g, [2637, 3520], 0.035, 0.3);
  },
  // o pé passando: um sopro curto que sobe e cai
  cmtWhoosh(X, t, g, o) {
    const p = cmtP(o);
    aNoise(X, t, 0.16, { type: 'bandpass', f: 600 * p, f1: 2400 * p, ft: 0.08, q: 1.3, a: 0.03, peak: 0.32 * g, d: 0.12 }, X.sfx);
    aTone(X, t, { f: 140 * p, f1: 90 * p, ft: 0.1, d: 0.12, peak: 0.22 * g, a: 0.002 }, X.sfx);
  },
  // a passagem rente: o assobio Doppler inteiro e o chiado da cauda atrás
  cmtPass(X, t, g, o) {
    cmtDoppler(X, t, 0.9 * g, 0.32, 900, 0.14, cmtP(o));
    cmtHiss(X, t + 0.12, 0.6 * g, 0.24);
    aTone(X, t + 0.14, { f: 200, f1: 90, ft: 0.08, d: 0.12, peak: 0.36 * g, a: 0.001 }, X.sfx);
  },
  // poeira: um baque abafado e a areia que sopra
  cmtDust(X, t, g) {
    aNoise(X, t, 0.26, { brown: true, type: 'lowpass', f: 900, f1: 260, ft: 0.22, q: 0.7, a: 0.004, peak: 0.42 * g, d: 0.24 }, X.sfx);
    aNoise(X, t + 0.02, 0.2, { type: 'bandpass', f: 2600, f1: 1200, ft: 0.18, q: 0.9, a: 0.01, peak: 0.12 * g, d: 0.18 }, X.sfx);
    aTone(X, t, { f: 120, f1: 60, ft: 0.08, d: 0.12, peak: 0.36 * g, a: 0.001 }, X.sfx);
  },
  // cauda de íons: um fio elétrico fino que rasga reto
  cmtIon(X, t, g) {
    aTone(X, t, { f: 2400, f1: 900, ft: 0.18, d: 0.22, peak: 0.12 * g, a: 0.002, type: 'sawtooth', lp: 6200 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'highpass', f: 3000, q: 0.7, a: 0.002, peak: 0.2 * g, d: 0.18 }, X.sfx);
    aTone(X, t, { f: 90, f1: 60, ft: 0.1, d: 0.14, peak: 0.3 * g, a: 0.002 }, X.sfx);
  },
  // impacto: o meteoro no chão — grave fundo, terra e gelo
  cmtImpact(X, t, g) {
    aTone(X, t, { f: 110, f1: 36, ft: 0.18, d: 0.3, peak: 0.8 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.4, { brown: true, type: 'lowpass', f: 600, f1: 120, ft: 0.35, q: 0.7, a: 0.003, peak: 0.6 * g, d: 0.36 }, X.sfx);
    cmtCrack(X, t + 0.02, 0.8 * g, 0.8);
  },
  // entra em órbita: o assobio começa a subir e o gás sopra em volta
  cmtOrbitIn(X, t, g) {
    aTone(X, t, { f: 420, f1: 1100, ft: 0.35, d: 0.4, peak: 0.12 * g, a: 0.05, type: 'sine' }, X.sfx);
    cmtHiss(X, t, 0.7 * g, 0.4, 2600, 5200);
    cmtBells(X, t + 0.1, 0.5 * g, [1760, 2349], 0.08, 0.35);
  },
  // um quarto de volta: o assobio no tom da velocidade (o.pitch: alto no periélio, baixo no afélio)
  cmtOrbitLoop(X, t, g, o) { cmtDoppler(X, t, g, 0.26, 700, 0.11, cmtP(o)); },
  // o Estilingue: um chicote de ar que sobe de tom e o gás que estoura
  cmtSling(X, t, g, o) {
    const p = cmtP(o);
    aTone(X, t, { f: 300 * p, f1: 1400 * p, ft: 0.14, d: 0.2, peak: 0.16 * g, a: 0.004, type: 'sine' }, X.sfx);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 900 * p, f1: 4200 * p, ft: 0.12, q: 1.2, a: 0.005, peak: 0.34 * g, d: 0.18 }, X.sfx);
    aTone(X, t, { f: 160, f1: 80, ft: 0.08, d: 0.12, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // o alto da volta: quase silêncio, um sininho e o ar parado
  cmtApex(X, t, g) {
    cmtBells(X, t, 0.8 * g, [3136, 2637], 0.09, 0.45);
    aNoise(X, t, 0.3, { type: 'lowpass', f: 600, q: 0.6, a: 0.08, peak: 0.06 * g, d: 0.2 }, X.sfx);
  },
  // a órbita quebra: o cristal estoura e as lascas caem
  cmtBreak(X, t, g) {
    cmtCrack(X, t, g, 1);
    cmtCrack(X, t + 0.05, 0.7 * g, 0.7);
    cmtBells(X, t + 0.06, 0.6 * g, [2093, 1568, 1319, 1047], 0.04, 0.25);
    aTone(X, t, { f: 600, f1: 140, ft: 0.25, d: 0.28, peak: 0.14 * g, a: 0.002, type: 'sine' }, X.sfx);
  },
  // sem fôlego / longe / sem espaço: o assobio tenta e morre, duas notas que caem
  cmtDry(X, t, g) {
    aTone(X, t, { f: 880, f1: 660, ft: 0.08, d: 0.1, peak: 0.08 * g, a: 0.005, type: 'sine' }, X.sfx);
    aTone(X, t + 0.11, { f: 660, f1: 440, ft: 0.12, d: 0.14, peak: 0.07 * g, a: 0.005, type: 'sine' }, X.sfx);
    cmtHiss(X, t, 0.3 * g, 0.18, 1800, 900);
  },
  // ---- supremo ----
  // vai embora: o assobio que desce e some ao longe
  cmtXLeave(X, t, g) {
    aTone(X, t, { f: 1500, f1: 260, ft: 1.1, d: 1.2, peak: 0.16 * g, a: 0.01, type: 'sine' }, X.sfx);
    cmtHiss(X, t, 0.7 * g, 1.0, 4400, 1200);
  },
  // o ponto de luz: sininhos de cristal, longe e frios
  cmtXStar(X, t, g) { cmtBells(X, t, g, [2637, 3136, 3951, 3136, 4699], 0.12, 0.9); },
  // passagem longe: o assobio baixo, ainda fraco
  cmtXFar(X, t, g) { cmtDoppler(X, t, 0.7 * g, 0.55, 520, 0.12); cmtHiss(X, t + 0.2, 0.4 * g, 0.4); },
  // passagem perto: mais alto, mais agudo, o gás rasga
  cmtXNear(X, t, g) {
    cmtDoppler(X, t, g, 0.4, 1100, 0.18);
    cmtHiss(X, t + 0.15, 0.8 * g, 0.3, 5200, 2000);
    aTone(X, t + 0.18, { f: 140, f1: 50, ft: 0.15, d: 0.2, peak: 0.5 * g, a: 0.001 }, X.sfx);
  },
  // o cometa inteiro atravessa: o rasgo, o grave que cai e o cristal estourando
  cmtXCross(X, t, g) {
    cmtDoppler(X, t, g, 0.3, 1600, 0.2);
    aNoise(X, t, 0.5, { type: 'bandpass', f: 6000, f1: 400, ft: 0.4, q: 1.2, a: 0.004, peak: 0.42 * g, d: 0.45 }, X.sfx);
    aTone(X, t + 0.08, { f: 120, f1: 24, ft: 0.4, d: 0.5, peak: 0.85 * g, a: 0.002 }, X.sfx);
    cmtCrack(X, t + 0.1, g, 0.7);
  },
  // a chuva de lascas: sininhos caindo, cada vez mais baixos
  cmtXRain(X, t, g) {
    const notes = [4186, 3729, 3136, 2794, 2349, 2093, 1760, 1568];
    notes.forEach((f, i) => cmtBells(X, t + i * 0.09 + (i % 3) * 0.02, 0.7 * g, [f], 0, 0.4));
    aNoise(X, t, 0.9, { type: 'highpass', f: 5000, q: 0.6, a: 0.2, peak: 0.06 * g, d: 0.6 }, X.sfx);
  },
});
