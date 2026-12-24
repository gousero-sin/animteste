// Qiu: sons. A PEDRA no tabuleiro é o centro de tudo: o estalo seco de porcelana sobre madeira (um clique de
// ruído agudo curtíssimo, um tom de madeira oca e o zumbido breve da tábua de kaya). A primeira pedra de um par
// estala seco; a segunda, mais aguda e com o brilho do vidrado. A TIGELA de laca preta é um toque oco e grave; a
// TAMPA girando na boca da tigela é um raspar circular (ruído em passa-banda que oscila). O LINHO da manga é um
// farfalhar macio; a SANDÁLIA de cedro, um baque de madeira; a NEVE do pátio, um ruído claro e abafado. O cerco
// que fecha são dois estalos quase juntos e o grave da tábua inteira; o cerco que falha, o chiado da pedra que
// volta para a tigela. O supremo é o tabuleiro inteiro: cada interseção um estalo, o silêncio e o golpe final.
'use strict';

const wqiPitch = o => (o && o.pitch ? o.pitch : 1);
// o estalo da pedra na tábua: clique agudo, madeira oca e o zumbido curto do kaya
function wqiClickNoise(X, t, g, f = 2600) {
  aNoise(X, t, 0.018, { type: 'highpass', f: f * 1.6, q: 0.8, a: 0.0002, peak: 0.5 * g, d: 0.014 }, X.sfx);
  aTone(X, t, { f, f1: f * 0.9, ft: 0.03, d: 0.045, peak: 0.26 * g, a: 0.0003, type: 'triangle' }, X.sfx);
  aTone(X, t + 0.002, { f: f * 0.31, d: 0.11, peak: 0.12 * g, a: 0.001, type: 'sine' }, X.sfx);
}
// a tigela: toque oco e grave da laca
function wqiBowlNoise(X, t, g, f = 330) {
  aTone(X, t, { f, f1: f * 0.94, ft: 0.2, d: 0.32, peak: 0.24 * g, a: 0.002, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f * 2.76, d: 0.14, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
  aNoise(X, t, 0.04, { type: 'bandpass', f: f * 4, q: 3, a: 0.0005, peak: 0.12 * g, d: 0.035 }, X.sfx);
}
// o baque do corpo: grave curto
function wqiThud(X, t, g, f = 150) {
  aTone(X, t, { f, f1: f * 0.45, ft: 0.08, d: 0.12, peak: 0.55 * g, a: 0.001 }, X.sfx);
  aNoise(X, t, 0.06, { type: 'lowpass', f: 1300, q: 0.8, a: 0.001, peak: 0.22 * g, d: 0.05 }, X.sfx);
}
// o linho que estala e farfalha
function wqiLinen(X, t, g, dur = 0.08) { aNoise(X, t, dur, { type: 'bandpass', f: 1300, f1: 800, ft: dur, q: 1.1, a: 0.001, peak: 0.24 * g, d: dur * 0.8 }, X.sfx); }
// a madeira de cedro da sandália
function wqiCedarNoise(X, t, g, f = 520) {
  aTone(X, t, { f, f1: f * 0.8, ft: 0.05, d: 0.08, peak: 0.3 * g, a: 0.0006, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.035, { type: 'bandpass', f: f * 2.2, q: 3.5, a: 0.0005, peak: 0.18 * g, d: 0.03 }, X.sfx);
}
// a tampa raspando a boca da tigela: passa-banda que oscila em volta da borda
function wqiLidTurn(X, t, g, dur = 0.3) {
  for (let i = 0; i < 4; i++) aNoise(X, t + i * dur / 4, dur / 3, { type: 'bandpass', f: 1900 + (i % 2) * 600, f1: 1500 + (i % 2) * 500, ft: dur / 4, q: 5, a: 0.01, peak: 0.1 * g, d: dur / 4 }, X.sfx);
}

Object.assign(SFX, {
  // ---- os contatos (famílias da ficha) ----
  wqiIvory(X, t, g, o) { wqiThud(X, t, 0.7 * g, 200 * wqiPitch(o)); wqiClickNoise(X, t, 0.45 * g, 3000 * wqiPitch(o)); },
  wqiLacquer(X, t, g, o) { wqiThud(X, t, 0.85 * g, 160 * wqiPitch(o)); wqiBowlNoise(X, t + 0.004, 0.55 * g, 300 * wqiPitch(o)); },
  wqiSilk(X, t, g, o) { wqiLinen(X, Math.max(0, t - 0.02), 0.9 * g, 0.12); wqiThud(X, t, 0.75 * g, 170 * wqiPitch(o)); },
  wqiSnow(X, t, g, o) {
    wqiThud(X, t, 0.8 * g, 140 * wqiPitch(o));
    aNoise(X, t, 0.16, { type: 'lowpass', f: 3200, f1: 900, ft: 0.14, q: 0.7, a: 0.002, peak: 0.3 * g, d: 0.14 }, X.sfx);
  },
  wqiCedar(X, t, g, o) { wqiCedarNoise(X, t, g, 520 * wqiPitch(o)); wqiThud(X, t + 0.003, 0.7 * g, 150); },
  wqiCopper(X, t, g, o) {
    wqiThud(X, t, 1 * g, 130 * wqiPitch(o));
    aTone(X, t, { f: 1240 * wqiPitch(o), f1: 1180, ft: 0.3, d: 0.4, peak: 0.12 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 1860 * wqiPitch(o), d: 0.24, peak: 0.06 * g, a: 0.001 }, X.sfx);
  },
  // o cerco que fecha: dois estalos quase juntos e a tábua inteira que ressoa por baixo
  wqiCapture(X, t, g) {
    wqiClickNoise(X, t, 1 * g, 2400); wqiClickNoise(X, t + 0.045, 1.1 * g, 3300);
    wqiThud(X, t + 0.05, 1.3 * g, 110);
    aTone(X, t + 0.05, { f: 82, f1: 52, ft: 0.3, d: 0.42, peak: 0.42 * g, a: 0.004 }, X.sfx);
    aNoise(X, t + 0.05, 0.3, { brown: true, type: 'lowpass', f: 800, f1: 260, ft: 0.28, q: 0.7, a: 0.004, peak: 0.3 * g, d: 0.26 }, X.sfx);
  },
  // ---- as pedras no piso ----
  wqiPlace(X, t, g, o) { wqiClickNoise(X, t, g, 2500 * wqiPitch(o)); },
  wqiPlace2(X, t, g, o) { wqiClickNoise(X, t, 1.1 * g, 3400 * wqiPitch(o)); aTone(X, t + 0.01, { f: 5200, d: 0.08, peak: 0.05 * g, a: 0.001 }, X.sfx); },
  wqiLift(X, t, g) { aNoise(X, t, 0.06, { type: 'bandpass', f: 2200, f1: 3200, ft: 0.05, q: 2, a: 0.004, peak: 0.12 * g, d: 0.05 }, X.sfx); },
  wqiCrack(X, t, g) {
    aNoise(X, t, 0.05, { type: 'highpass', f: 2800, q: 1, a: 0.0003, peak: 0.36 * g, d: 0.04 }, X.sfx);
    aNoise(X, t + 0.03, 0.12, { type: 'bandpass', f: 1600, f1: 700, ft: 0.1, q: 2, a: 0.001, peak: 0.16 * g, d: 0.1 }, X.sfx);
  },
  wqiFade(X, t, g) { aTone(X, t, { f: 1500, f1: 900, ft: 0.25, d: 0.26, peak: 0.05 * g, a: 0.02 }, X.sfx); },
  // o preparo do cerco: a tampa gira; o pulso: o estalo duplo; a falha: a pedra que volta para a tigela
  wqiLid(X, t, g) { wqiLidTurn(X, t, g, 0.3); wqiBowlNoise(X, t + 0.28, 0.4 * g, 360); },
  wqiDouble(X, t, g) { wqiClickNoise(X, t, 0.9 * g, 2500); wqiClickNoise(X, t + 0.05, 1.1 * g, 3500); },
  wqiFizzle(X, t, g) {
    aNoise(X, t, 0.22, { type: 'bandpass', f: 3000, f1: 1200, ft: 0.2, q: 2.5, a: 0.01, peak: 0.16 * g, d: 0.2 }, X.sfx);
    wqiBowlNoise(X, t + 0.2, 0.35 * g, 380);
  },
  wqiRecall(X, t, g) { SFX.wqiLift(X, t, g); wqiBowlNoise(X, t + 0.12, 0.5 * g, 360); wqiClickNoise(X, t + 0.14, 0.35 * g, 2900); },
  // ---- o corpo e o tecido ----
  wqiSwipe(X, t, g) { wqiLinen(X, t, 0.8 * g, 0.14); },
  wqiGather(X, t, g) { wqiLinen(X, t, 0.4 * g, 0.06); wqiBowlNoise(X, t + 0.02, 0.25 * g, 420); },
  wqiStep(X, t, g) { wqiCedarNoise(X, t, 0.45 * g, 460); aNoise(X, t, 0.08, { type: 'lowpass', f: 2600, q: 0.7, a: 0.002, peak: 0.1 * g, d: 0.07 }, X.sfx); },
  wqiLidKnock(X, t, g) { wqiBowlNoise(X, t, 0.6 * g, 390); wqiClickNoise(X, t + 0.03, 0.25 * g, 2000); },
  wqiAirStep(X, t, g) { wqiClickNoise(X, t, 0.5 * g, 3100); wqiLinen(X, t, 0.5 * g, 0.1); },
  // ---- o supremo: o tabuleiro inteiro ----
  wqiBoardOpen(X, t, g) {
    wqiLidTurn(X, t, 0.8 * g, 0.4);
    aNoise(X, t + 0.1, 0.6, { brown: true, type: 'lowpass', f: 400, f1: 1600, ft: 0.5, q: 0.8, a: 0.2, peak: 0.24 * g, d: 0.4 }, X.sfx);
  },
  wqiBoardGrid(X, t, g) { for (let i = 0; i < 5; i++) aNoise(X, t + i * 0.035, 0.05, { type: 'highpass', f: 3000 + i * 300, q: 1, a: 0.001, peak: 0.12 * g, d: 0.04 }, X.sfx); },
  wqiBoardStep(X, t, g, o) { wqiClickNoise(X, t, 1.1 * g, 2600 * wqiPitch(o)); wqiThud(X, t + 0.01, 1 * g, 140); },
  wqiBoardSilence(X, t, g) { aTone(X, t, { f: 2800, d: 0.6, peak: 0.04 * g, a: 0.08 }, X.sfx); },
  wqiBoardFinal(X, t, g) {
    SFX.wqiCapture(X, t, 1.2 * g);
    aTone(X, t + 0.05, { f: 55, f1: 36, ft: 0.5, d: 0.7, peak: 0.5 * g, a: 0.004 }, X.sfx);
    aTone(X, t + 0.05, { f: 880, f1: 860, ft: 0.8, d: 0.9, peak: 0.06 * g, a: 0.002, type: 'triangle' }, X.sfx);
  },

  // ---------- apresentação: entrada, vitória, nocaute, passos e paredes ----------
  // a entrada: o polegar risca o piso de cedro (um arranhado seco e comprido) e a primeira pedra encontra o tabuleiro
  wqiIntroLine(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 2400, f1: 1500, ft: 0.45, q: 2.2, a: 0.04, peak: 0.12 * g, d: 0.4 }, X.sfx);
    aNoise(X, t, 0.5, { brown: true, type: 'lowpass', f: 500, q: 0.7, a: 0.05, peak: 0.08 * g, d: 0.4 }, X.sfx);
  },
  wqiIntroStone(X, t, g) {
    wqiClickNoise(X, t, 1.2 * g, 2900);
    wqiBowlNoise(X, t + 0.01, 0.5 * g, 520);
    aTone(X, t + 0.06, { f: 1320, d: 0.9, peak: 0.035 * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // a reverência: o pano inteiro dobra (linho grosso e seda da faixa)
  wqiBow(X, t, g) { wqiLinen(X, t, 0.7 * g, 0.22); aNoise(X, t + 0.12, 0.2, { type: 'bandpass', f: 3600, f1: 2600, ft: 0.18, q: 3, a: 0.02, peak: 0.05 * g, d: 0.16 }, X.sfx); },
  // a vitória: as pedras voltam à tigela uma a uma, cada clique mais baixo; por fim a tampa assenta girando
  wqiGatherHome(X, t, g) {
    for (let i = 0; i < 6; i++) wqiClickNoise(X, t + i * 0.085 + (i % 2) * 0.012, (0.75 - i * 0.07) * g, 3100 - i * 130);
    wqiBowlNoise(X, t + 0.55, 0.7 * g, 300);
    wqiLidTurn(X, t + 0.62, 0.6 * g, 0.28);
  },
  // o nocaute: a tigela vira; pedras batem no piso em cascata e rolam, cada vez mais espaçadas
  wqiSpill(X, t, g) {
    wqiThud(X, t, 0.8 * g, 120);
    let dt = 0;
    for (let i = 0; i < 11; i++) {
      dt += 0.028 + i * 0.012;
      wqiClickNoise(X, t + dt, (0.9 - i * 0.065) * g, 2300 + ((i * 7) % 5) * 260);
    }
    aNoise(X, t + 0.15, 0.7, { type: 'bandpass', f: 3200, f1: 2200, ft: 0.6, q: 1.5, a: 0.05, peak: 0.05 * g, d: 0.6 }, X.sfx);
  },
  // passos: a sandália de cedro no chão (no correr, mais seca e baixa)
  wqiSandal(X, t, g, o) { wqiCedarNoise(X, t, 0.6 * g, 470 * wqiPitch(o)); },
  // aterrissagem: o pé chega, a túnica assenta um instante depois
  wqiLand(X, t, g) { wqiThud(X, t, 0.5 * g, 130); wqiCedarNoise(X, t, 0.4 * g, 430); wqiLinen(X, t + 0.05, 0.5 * g, 0.12); },
  // defesa: a manga larga recebe o golpe como um biombo de seda
  wqiSleeveGuard(X, t, g) { wqiLinen(X, t, 0.9 * g, 0.06); aTone(X, t, { f: 210, f1: 150, ft: 0.05, d: 0.08, peak: 0.2 * g, a: 0.001 }, X.sfx); },
  // parede: a mão espalmada no reboco e o impulso
  wqiWallPalm(X, t, g) { wqiThud(X, t, 0.6 * g, 190); wqiLinen(X, t + 0.02, 0.6 * g, 0.1); },
});

