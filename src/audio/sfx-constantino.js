// Sons do Constantino: soco seco de briga, testada, sapato, a garrafa quebrando, o isqueiro, o cigarro. E a demonologia:
// o nanquim riscando, o corte na palma, o gotejar, sussurros (ruído em formantes que parecem vozes), mãos arranhando o
// chão, o grito do rosto de sombra, o osso apertado, a mordida, e o Credor: um grave que se sente mais do que se ouve.
'use strict';

// uma "voz" sussurrada: ruído filtrado em dois formantes que escorregam, como sílabas sem sentido
function ctnWhisperVoice(X, t, g, f1, f2, dur, pan) {
  aNoise(X, t, dur, { type: 'bandpass', f: f1, f1: f1 * 0.72, ft: dur, q: 7, a: dur * 0.3, peak: 0.13 * g, d: dur * 0.7, pan }, X.sfx);
  aNoise(X, t + dur * 0.1, dur, { type: 'bandpass', f: f2, f1: f2 * 1.25, ft: dur, q: 9, a: dur * 0.25, peak: 0.08 * g, d: dur * 0.7, pan }, X.sfx);
}

Object.assign(SFX, {
  // soco de briga: seco, sem brilho
  ctnPunch(X, t, g) {
    aTone(X, t, { f: 190, f1: 70, ft: 0.07, d: 0.11, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.05, { type: 'lowpass', f: 1800, f1: 400, ft: 0.04, q: 0.8, a: 0.001, peak: 0.45 * g, d: 0.05 }, X.sfx);
  },
  ctnPunchBig(X, t, g) {
    SFX.ctnPunch(X, t, g);
    aTone(X, t + 0.01, { f: 96, f1: 40, ft: 0.16, d: 0.24, peak: 0.55 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.14, { type: 'lowpass', f: 900, f1: 200, ft: 0.12, q: 1.2, a: 0.002, peak: 0.3 * g, d: 0.12 }, X.sfx);
  },
  // testada: osso contra osso
  ctnHeadbutt(X, t, g) {
    SFX.ctnPunchBig(X, t, 0.8 * g);
    [1, 2.3].forEach((m, i) => aTone(X, t, { f: 620 * m, d: 0.07, peak: 0.12 * g / (1 + i), a: 0.0006 }, X.sfx));
  },
  ctnKick(X, t, g) {
    aTone(X, t, { f: 150, f1: 60, ft: 0.09, d: 0.14, peak: 0.6 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1200, f1: 400, ft: 0.05, q: 1, a: 0.001, peak: 0.35 * g, d: 0.06 }, X.sfx);
  },
  ctnStomp(X, t, g) {
    SFX.ctnKick(X, t, g);
    SFX.stomp(X, t, 0.5 * g);
  },
  ctnGrab(X, t, g) {
    aNoise(X, t, 0.09, { type: 'bandpass', f: 2200, f1: 800, ft: 0.08, q: 1.4, a: 0.002, peak: 0.3 * g, d: 0.08 }, X.sfx);
    aTone(X, t, { f: 120, f1: 70, ft: 0.06, d: 0.09, peak: 0.3 * g, a: 0.001 }, X.sfx);
  },
  // garrafa quebrando na cabeça: baque, depois vidro em cacos
  ctnGlass(X, t, g) {
    SFX.ctnPunchBig(X, t, 0.8 * g);
    [3100, 4300, 5600, 6900, 8200].forEach((f, i) => aTone(X, t + 0.008 + i * 0.012, { f, f1: f * 0.92, ft: 0.08, d: 0.12 + i * 0.03, peak: 0.1 * g, a: 0.0005 }, X.sfx));
    aNoise(X, t + 0.005, 0.26, { type: 'highpass', f: 3800, q: 0.7, a: 0.001, peak: 0.38 * g, d: 0.24 }, X.sfx);
    [0.13, 0.2, 0.28].forEach((d, i) => aTone(X, t + d, { f: 5200 - i * 700, d: 0.05, peak: 0.05 * g, a: 0.0004 }, X.sfx));
  },
  ctnBottleOut(X, t, g) {
    aNoise(X, t, 0.1, { type: 'bandpass', f: 900, q: 1.2, a: 0.01, peak: 0.14 * g, d: 0.09 }, X.sfx);
    aTone(X, t + 0.06, { f: 1400, d: 0.1, peak: 0.05 * g, a: 0.001 }, X.sfx);
  },
  // o isqueiro: tampa, faísca, chama
  ctnLighter(X, t, g) {
    aTone(X, t, { f: 3200, f1: 1800, ft: 0.02, d: 0.03, peak: 0.16 * g, a: 0.0004 }, X.sfx);
    aNoise(X, t + 0.09, 0.04, { type: 'highpass', f: 4200, q: 1, a: 0.0006, peak: 0.26 * g, d: 0.03 }, X.sfx);
    aNoise(X, t + 0.12, 0.42, { type: 'bandpass', f: 520, f1: 340, ft: 0.4, q: 0.8, a: 0.03, peak: 0.13 * g, d: 0.36 }, X.sfx);
  },
  // tragada e a fumaça saindo
  ctnDrag(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 1200, f1: 2200, ft: 0.45, q: 1.2, a: 0.14, peak: 0.07 * g, d: 0.3 }, X.sfx);
    aNoise(X, t + 0.5, 0.7, { type: 'bandpass', f: 1800, f1: 700, ft: 0.65, q: 0.9, a: 0.1, peak: 0.08 * g, d: 0.55 }, X.sfx);
  },
  // peteleco e a brasa zumbindo
  ctnFlick(X, t, g) {
    aTone(X, t, { f: 1900, f1: 900, ft: 0.03, d: 0.04, peak: 0.18 * g, a: 0.0005 }, X.sfx);
    aNoise(X, t + 0.01, 0.2, { type: 'bandpass', f: 2400, f1: 4200, ft: 0.18, q: 2, a: 0.01, peak: 0.1 * g, d: 0.17 }, X.sfx);
  },
  ctnBurn(X, t, g) {
    aNoise(X, t, 0.3, { type: 'highpass', f: 2600, q: 0.8, a: 0.003, peak: 0.26 * g, d: 0.28 }, X.sfx);
    SFX.ctnPunch(X, t, 0.6 * g);
  },
  // o corte na palma: fino, molhado, com o ar puxado entre os dentes
  ctnCut(X, t, g) {
    aNoise(X, t, 0.09, { type: 'bandpass', f: 4200, f1: 7200, ft: 0.07, q: 3, a: 0.003, peak: 0.34 * g, d: 0.07 }, X.sfx);
    aNoise(X, t + 0.05, 0.3, { type: 'bandpass', f: 1500, f1: 2600, ft: 0.28, q: 2.2, a: 0.1, peak: 0.08 * g, d: 0.2 }, X.sfx);
  },
  // o pagamento: o sangue caindo e um grave respondendo debaixo do chão
  ctnPay(X, t, g) {
    SFX.ctnCut(X, t, 0.8 * g);
    aTone(X, t + 0.04, { f: 74, f1: 38, ft: 0.5, d: 0.65, peak: 0.55 * g, a: 0.02 }, X.sfx);
    [0.12, 0.2, 0.31].forEach(d => aNoise(X, t + d, 0.04, { type: 'bandpass', f: 900, q: 5, a: 0.001, peak: 0.16 * g, d: 0.035 }, X.sfx));
    ctnWhisperVoice(X, t + 0.1, 0.8 * g, 1400, 2500, 0.5, -0.4);
  },
  // gota no chão
  ctnDrip(X, t, g) {
    aTone(X, t, { f: 980, f1: 1500, ft: 0.03, d: 0.05, peak: 0.08 * g, a: 0.001 }, X.sfx);
  },
  // nanquim riscando: pena arranhando papel
  ctnInk(X, t, g) {
    aNoise(X, t, 0.09, { type: 'bandpass', f: 3400, f1: 1600, ft: 0.08, q: 3, a: 0.002, peak: 0.3 * g, d: 0.08 }, X.sfx);
    SFX.ctnPunch(X, t, 0.8 * g);
    aTone(X, t, { f: 210, f1: 140, ft: 0.2, d: 0.26, peak: 0.16 * g, type: 'sawtooth', lp: 900, a: 0.003 }, X.sfx);
  },
  ctnScratch(X, t, g) {
    for (let i = 0; i < 4; i++) aNoise(X, t + i * 0.055, 0.05, { type: 'bandpass', f: 2800 + (i % 2) * 900, q: 4, a: 0.003, peak: 0.18 * g, d: 0.045 }, X.sfx);
  },
  // sussurros: várias vozes baixas, cada uma de um lado
  ctnWhisper(X, t, g) {
    ctnWhisperVoice(X, t, g, 1250, 2300, 0.55, -0.7);
    ctnWhisperVoice(X, t + 0.22, 0.9 * g, 1600, 2800, 0.5, 0.6);
    ctnWhisperVoice(X, t + 0.46, g, 1050, 2000, 0.7, -0.2);
    ctnWhisperVoice(X, t + 0.72, 0.8 * g, 1450, 2600, 0.6, 0.8);
  },
  // o círculo nasceu sob os pés: batida grave e uma nota que desce
  ctnDemand(X, t, g) {
    aTone(X, t, { f: 58, f1: 34, ft: 0.8, d: 1.0, peak: 0.6 * g, a: 0.04 }, X.sfx);
    aTone(X, t, { f: 233, f1: 110, ft: 0.8, d: 0.9, peak: 0.08 * g, type: 'sawtooth', lp: 700, a: 0.12 }, X.sfx);
    SFX.ctnWhisper(X, t + 0.05, 0.7 * g);
  },
  // as mãos saindo do chão: pedra rachando e unhas
  ctnClaim(X, t, g) {
    aTone(X, t, { f: 110, f1: 36, ft: 0.28, d: 0.4, peak: 0.75 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.26, { type: 'lowpass', f: 1300, f1: 240, ft: 0.22, q: 1.4, a: 0.002, peak: 0.45 * g, d: 0.24 }, X.sfx);
    for (let i = 0; i < 5; i++) aNoise(X, t + 0.02 + i * 0.038, 0.035, { type: 'bandpass', f: 3000 + i * 300, q: 6, a: 0.002, peak: 0.16 * g, d: 0.03 }, X.sfx);
  },
  // escapou: as mãos fecham no vazio e um rosnado curto
  ctnMiss(X, t, g) {
    aTone(X, t, { f: 88, f1: 52, ft: 0.3, d: 0.36, peak: 0.34 * g, type: 'sawtooth', lp: 420, a: 0.02 }, X.sfx);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 400, f1: 220, ft: 0.18, q: 2, a: 0.01, peak: 0.2 * g, d: 0.18 }, X.sfx);
  },
  // o rosto de sombra: grito sem garganta
  ctnScream(X, t, g) {
    aNoise(X, t, 0.42, { type: 'bandpass', f: 1300, f1: 2500, ft: 0.25, q: 5, a: 0.02, peak: 0.34 * g, d: 0.4 }, X.sfx);
    aTone(X, t, { f: 420, f1: 880, ft: 0.25, d: 0.42, peak: 0.1 * g, type: 'sawtooth', lp: 2400, a: 0.03 }, X.sfx);
    aTone(X, t, { f: 433, f1: 830, ft: 0.25, d: 0.42, peak: 0.08 * g, type: 'sawtooth', lp: 2400, a: 0.03 }, X.sfx);
    SFX.ctnPunch(X, t, 0.5 * g);
  },
  ctnFaceFly(X, t, g) {
    aNoise(X, t, 0.5, { type: 'bandpass', f: 800, f1: 2100, ft: 0.46, q: 6, a: 0.06, peak: 0.2 * g, d: 0.42 }, X.sfx);
    ctnWhisperVoice(X, t, g, 1500, 2700, 0.5, 0.3);
  },
  // carta cortando o ar
  ctnCard(X, t, g) {
    aNoise(X, t, 0.07, { type: 'bandpass', f: 3800, f1: 6800, ft: 0.06, q: 2.2, a: 0.002, peak: 0.34 * g, d: 0.06 }, X.sfx);
    aNoise(X, t + 0.02, 0.1, { type: 'lowpass', f: 1400, f1: 500, ft: 0.08, q: 1, a: 0.002, peak: 0.26 * g, d: 0.09 }, X.sfx);
  },
  // o aperto de mão: pele molhada, e um sino rachado de negócio fechado
  ctnPact(X, t, g) {
    SFX.ctnGrab(X, t, g);
    [1, 2.14, 2.76].forEach((m, i) => aTone(X, t + 0.03, { f: 330 * m, d: 1.1 - i * 0.28, peak: 0.13 * g / (1 + i * 0.6), a: 0.003 }, X.sfx));
    aTone(X, t + 0.03, { f: 62, f1: 34, ft: 0.6, d: 0.8, peak: 0.5 * g, a: 0.02 }, X.sfx);
  },
  // a dívida mudou de dono: várias vozes indo embora
  ctnTransfer(X, t, g) {
    SFX.ctnWhisper(X, t, g);
    aNoise(X, t, 0.9, { type: 'bandpass', f: 500, f1: 2400, ft: 0.85, q: 3, a: 0.2, peak: 0.14 * g, d: 0.6 }, X.sfx);
  },
  // abateu a dívida: uma moeda caindo
  ctnCoin(X, t, g) {
    [2200, 3400].forEach((f, i) => aTone(X, t + i * 0.015, { f, d: 0.3 - i * 0.08, peak: 0.1 * g, a: 0.0006 }, X.sfx));
    aTone(X, t + 0.12, { f: 2500, d: 0.16, peak: 0.05 * g, a: 0.0006 }, X.sfx);
  },
  // a dívida subiu de faixa: um ar pesado, e a tela escurece junto
  ctnDread(X, t, g) {
    aTone(X, t, { f: 46, f1: 30, ft: 1.1, d: 1.3, peak: 0.6 * g, a: 0.06 }, X.sfx);
    aTone(X, t, { f: 138.6, d: 1.2, peak: 0.05 * g, type: 'sawtooth', lp: 500, a: 0.2 }, X.sfx);
    aTone(X, t, { f: 147, d: 1.2, peak: 0.05 * g, type: 'sawtooth', lp: 500, a: 0.2 }, X.sfx);
    SFX.ctnWhisper(X, t + 0.1, 0.7 * g);
  },
  // osso apertado: estalos
  ctnBone(X, t, g) {
    for (let i = 0; i < 6; i++) aNoise(X, t + i * 0.024, 0.02, { type: 'bandpass', f: 1800 + i * 240, q: 5, a: 0.0006, peak: 0.26 * g, d: 0.018 }, X.sfx);
    aTone(X, t, { f: 120, f1: 58, ft: 0.15, d: 0.24, peak: 0.55 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.02, 0.2, { type: 'lowpass', f: 700, f1: 240, ft: 0.18, q: 1.4, a: 0.002, peak: 0.28 * g, d: 0.18 }, X.sfx);
  },
  // a mordida: maxilar fechando, carne e o trovão
  ctnBite(X, t, g) {
    SFX.ctnBone(X, t, g);
    SFX.boom(X, t, 0.9 * g);
    aNoise(X, t, 0.5, { type: 'lowpass', f: 1500, f1: 200, ft: 0.45, q: 2, a: 0.002, peak: 0.45 * g, d: 0.46 }, X.sfx);
  },
  // o Credor sobe: um grave longo, pedra rangendo e um coro sem palavras
  ctnRise(X, t, g) {
    aTone(X, t, { f: 28, f1: 42, ft: 2.2, d: 2.6, peak: 0.85 * g, a: 0.5 }, X.sfx);
    aTone(X, t, { f: 55, f1: 74, ft: 2.2, d: 2.5, peak: 0.28 * g, type: 'sawtooth', lp: 320, a: 0.6 }, X.sfx);
    aNoise(X, t, 2.2, { type: 'lowpass', f: 320, f1: 640, ft: 2.0, q: 1, a: 0.5, peak: 0.34 * g, d: 1.6 }, X.sfx);
    [110, 116.5, 164.8, 174.6, 233].forEach((f, i) => aTone(X, t + 0.6 + i * 0.12, { f, d: 1.9 - i * 0.1, peak: 0.05 * g, type: 'sawtooth', lp: 900, a: 0.5 }, X.sfx));
  },
  // os olhos abrem: um estalo seco no silêncio
  ctnEyes(X, t, g) {
    aTone(X, t, { f: 3600, f1: 900, ft: 0.05, d: 0.08, peak: 0.16 * g, a: 0.0004 }, X.sfx);
    aTone(X, t, { f: 40, f1: 28, ft: 0.8, d: 1.0, peak: 0.8 * g, a: 0.003 }, X.sfx);
    SFX.ctnScream(X, t + 0.08, 0.5 * g);
  },
  // rugido: o fim da conversa
  ctnRoar(X, t, g) {
    aTone(X, t, { f: 72, f1: 44, ft: 1.1, d: 1.2, peak: 0.8 * g, type: 'sawtooth', lp: 620, a: 0.05 }, X.sfx);
    aTone(X, t, { f: 76, f1: 40, ft: 1.1, d: 1.2, peak: 0.6 * g, type: 'sawtooth', lp: 520, a: 0.05 }, X.sfx);
    aNoise(X, t, 1.1, { type: 'bandpass', f: 520, f1: 240, ft: 1, q: 2.2, a: 0.04, peak: 0.5 * g, d: 1.05 }, X.sfx);
  },
});
