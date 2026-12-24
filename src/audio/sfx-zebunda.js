// Zé Bunda, o Javali Lutador: sons. O corpo é PELO E BARRIGA (a pancada grave e abafada com o "fup" do pelo), o casco é
// MADEIRA OCA (o "toc" do casco fendido no chão batido), o focinho FUNGA e BUFA (ruído nasal passa-banda), o javali
// RONCA (serrilhado grave que sobe e desce), a terra é ruído marrom com pedregulhos que tiquetaqueiam, a lama CHAPA e
// borbulha. A mecânica fala em cinco sons (ficha §7): a fungada da preparação, os cascos que aceleram, o estalo seco das
// cerdas no limiar, a batida abafada da armadura gasta e a pancada oca com tilintar cômico da trombada. No supremo: as
// porteiras rangem, batem e estouram, a última abre em luz, e no fim o assobio de quem não fez nada.
'use strict';

const zbnAuP = o => (o && o.pitch ? o.pitch : 1);

// ---------- peças de som ----------
// a pancada de corpo peludo: o grave que afunda e o "fup" abafado do pelo
function zbnAuThud(X, t, g, f = 130, d = 0.18) {
  aTone(X, t, { f, f1: f * 0.38, ft: d * 0.7, d, peak: 0.8 * g, a: 0.0015 }, X.sfx);
  aNoise(X, t, d * 0.7, { type: 'lowpass', f: 1800, f1: 260, ft: d * 0.5, q: 0.7, a: 0.001, peak: 0.55 * g, d: d * 0.6 }, X.sfx);
}
// o tapa: o estalo da palma enfaixada na pele
function zbnAuSmack(X, t, g, f = 1900) {
  aNoise(X, t, 0.05, { type: 'bandpass', f, q: 0.9, a: 0.0004, peak: 0.6 * g, d: 0.045 }, X.sfx);
  aNoise(X, t, 0.02, { type: 'highpass', f: 3800, q: 0.7, a: 0.0003, peak: 0.35 * g, d: 0.018 }, X.sfx);
}
// o casco fendido: o "toc" de madeira oca com o grave do peso
function zbnAuClop(X, t, g, p = 1) {
  aNoise(X, t, 0.04, { type: 'bandpass', f: 1400 * p, q: 5, a: 0.0005, peak: 0.45 * g, d: 0.035 }, X.sfx);
  aTone(X, t, { f: 720 * p, f1: 430 * p, ft: 0.05, d: 0.06, peak: 0.22 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: 120 * p, f1: 60, ft: 0.06, d: 0.08, peak: 0.34 * g, a: 0.001 }, X.sfx);
}
// a terra: ruído marrom que espalha
function zbnAuGrit(X, t, g, dur = 0.25, f = 1400) {
  aNoise(X, t, dur, { brown: true, type: 'lowpass', f, f1: f * 0.3, ft: dur * 0.8, q: 0.7, a: 0.006, peak: 0.4 * g, d: dur * 0.85 }, X.sfx);
}
// os pedregulhos e torrões que tiquetaqueiam ao cair
function zbnAuPebbles(X, t, g, n = 5, f = 3200) {
  for (let i = 0; i < n; i++) {
    aNoise(X, t + i * 0.023 + (i % 3) * 0.011, 0.012, { type: 'bandpass', f: f * (0.8 + (i % 4) * 0.14), q: 6, a: 0.0003, peak: Math.max(0.04, 0.24 - i * 0.02) * g, d: 0.01 }, X.sfx);
  }
}
// a lama: o chape molhado e as bolhas que estouram
function zbnAuSplat(X, t, g, big = 1) {
  aNoise(X, t, 0.22 * big, { type: 'lowpass', f: 900, f1: 180, ft: 0.18 * big, q: 1.4, a: 0.002, peak: 0.6 * g, d: 0.2 * big }, X.sfx);
  aNoise(X, t + 0.01, 0.12, { type: 'bandpass', f: 600, f1: 1600, ft: 0.08, q: 3, a: 0.003, peak: 0.25 * g, d: 0.1 }, X.sfx);
  for (let i = 0; i < 4; i++) aTone(X, t + 0.05 + i * 0.045 * big, { f: 260 + i * 70, f1: 520 + i * 90, ft: 0.03, d: 0.04, peak: 0.08 * g, a: 0.002 }, X.sfx);
}
// o focinho: a fungada (dois puxões nasais curtos)
function zbnAuSniff(X, t, g, p = 1) {
  for (let i = 0; i < 2; i++) aNoise(X, t + i * 0.085, 0.07, { type: 'bandpass', f: 1100 * p, f1: 1700 * p, ft: 0.06, q: 3.5, a: 0.01, peak: 0.32 * g, d: 0.055 }, X.sfx);
}
// a bufada: o ar quente que sai pelo focinho
function zbnAuExhale(X, t, g, dur = 0.3, p = 1) {
  aNoise(X, t, dur, { type: 'bandpass', f: 800 * p, f1: 380 * p, ft: dur, q: 1.6, a: 0.015, peak: 0.36 * g, d: dur * 0.9 }, X.sfx);
  aNoise(X, t, dur * 0.6, { type: 'lowpass', f: 500, q: 0.7, a: 0.01, peak: 0.2 * g, d: dur * 0.5 }, X.sfx);
}
// o ronco do javali: o serrilhado grave que sobe e desce, com o nariz pulsando por cima
function zbnAuGrunt(X, t, g, p = 1, dur = 0.22) {
  aTone(X, t, { f: 95 * p, f1: 140 * p, ft: dur * 0.4, d: dur * 0.45, peak: 0.3 * g, a: 0.01, type: 'sawtooth', lp: 900 }, X.sfx);
  aTone(X, t + dur * 0.4, { f: 140 * p, f1: 80 * p, ft: dur * 0.6, d: dur * 0.6, peak: 0.26 * g, a: 0.005, type: 'sawtooth', lp: 700 }, X.sfx);
  for (let i = 0; i < 5; i++) aNoise(X, t + i * dur / 5, dur / 6, { type: 'bandpass', f: 520 * p, q: 2.4, a: 0.004, peak: 0.15 * g, d: dur / 7 }, X.sfx);
}
// a tábua que racha: o estalo seco e a lasca que vibra
function zbnAuCrack(X, t, g, f = 2400) {
  aNoise(X, t, 0.03, { type: 'highpass', f, q: 1, a: 0.0003, peak: 0.55 * g, d: 0.026 }, X.sfx);
  aNoise(X, t + 0.004, 0.09, { type: 'bandpass', f: f * 0.55, f1: f * 0.3, ft: 0.08, q: 2.2, a: 0.0006, peak: 0.3 * g, d: 0.08 }, X.sfx);
}
// a madeira batida: o "toc" de uma tábua solta
function zbnAuKnock(X, t, g, f = 600) {
  aTone(X, t, { f, f1: f * 0.8, ft: 0.05, d: 0.07, peak: 0.25 * g, a: 0.0008, type: 'triangle' }, X.sfx);
  aNoise(X, t, 0.03, { type: 'bandpass', f: f * 2.2, q: 4, a: 0.0004, peak: 0.25 * g, d: 0.028 }, X.sfx);
}
// o sininho das estrelinhas: parciais de sino curtas
function zbnAuTing(X, t, g, f = 2093) {
  for (const [m, a, d] of [[1, 0.1, 0.35], [2.76, 0.035, 0.2], [5.4, 0.015, 0.1]]) aTone(X, t, { f: f * m, d, peak: a * g, a: 0.001, type: 'sine' }, X.sfx);
}
// o "tóim" de mola: o tom que sobe tremendo (um LFO na frequência)
function zbnAuBoing(X, t, g, f0 = 180, f1 = 320, d = 0.32, wob = 0.12) {
  const osc = aTone(X, t, { f: f0, f1, ft: d * 0.5, d, peak: 0.34 * g, a: 0.002, type: 'triangle' }, X.sfx);
  const lfo = X.ac.createOscillator(), lg = X.ac.createGain();
  lfo.frequency.value = 17; lg.gain.value = f0 * wob;
  lfo.connect(lg); lg.connect(osc.frequency);
  lfo.start(t); lfo.stop(t + d + 0.08);
}
// uma nota do assobio: o seno com vibrato e o sopro por cima
function zbnAuWhistleNote(X, t, g, f, f1, d) {
  const osc = aTone(X, t, { f, f1, ft: d * 0.7, d, peak: 0.15 * g, a: 0.025, type: 'sine' }, X.sfx);
  const lfo = X.ac.createOscillator(), lg = X.ac.createGain();
  lfo.frequency.value = 6.2; lg.gain.value = f * 0.016;
  lfo.connect(lg); lg.connect(osc.frequency);
  lfo.start(t); lfo.stop(t + d + 0.1);
  aNoise(X, t, d, { type: 'bandpass', f: f * 1.02, q: 12, a: 0.03, peak: 0.05 * g, d: d * 0.9 }, X.sfx);
}
// o rangido da porteira: um trem de estalos de dobradiça que desacelera e o gemido da madeira por baixo
function zbnAuCreak(X, t, g, p = 1, dur = 0.4) {
  let tt = t;
  for (let i = 0; i < 16; i++) {
    const k = i / 15;
    aNoise(X, tt, 0.012, { type: 'bandpass', f: (900 + 500 * Math.sin(k * 3)) * p, q: 9, a: 0.0006, peak: (0.16 + 0.1 * Math.sin(k * Math.PI)) * g, d: 0.011 }, X.sfx);
    tt += dur / 16 * (0.6 + k * 0.9);
  }
  aTone(X, t, { f: 210 * p, f1: 160 * p, ft: dur, d: dur, peak: 0.07 * g, a: 0.04, type: 'sawtooth', lp: 1200, lq: 6 }, X.sfx);
}

Object.assign(SFX, {
  // ================= acertos dos golpes =================
  // tapa de casco, tapa torto, cotovelada: a palma enfaixada estala no pelo
  zbnSlap(X, t, g, o) { zbnAuSmack(X, t, g, 1900 * zbnAuP(o)); zbnAuThud(X, t, 0.55 * g, 160, 0.12); },
  // o pilão de cocho: os dois punhos descem como pilão no cocho de madeira
  zbnHeavy(X, t, g) {
    zbnAuThud(X, t, g, 100, 0.3);
    zbnAuKnock(X, t, 0.8 * g, 260); zbnAuSmack(X, t, 0.5 * g, 1400);
    zbnAuGrit(X, t + 0.03, 0.45 * g, 0.25, 900);
  },
  // a ombrada: o tranco do ombro, o pano do calção e o "hum" do esforço
  zbnShove(X, t, g) {
    zbnAuThud(X, t, g, 115, 0.22);
    aNoise(X, t, 0.12, { type: 'bandpass', f: 700, f1: 400, ft: 0.1, q: 1, a: 0.002, peak: 0.25 * g, d: 0.1 }, X.sfx);
    zbnAuGrunt(X, t + 0.02, 0.45 * g, 1.1, 0.14);
  },
  // o gancho de pernil: o ar que sobe com o punho e o baque
  zbnUp(X, t, g) {
    aNoise(X, t - 0.02, 0.14, { type: 'bandpass', f: 500, f1: 2600, ft: 0.1, q: 1.3, a: 0.02, peak: 0.25 * g, d: 0.1 }, X.sfx);
    zbnAuThud(X, t, g, 150, 0.2); zbnAuSmack(X, t, 0.5 * g, 2200);
  },
  // o casco: o toc de madeira e o peso da perna
  zbnHoof(X, t, g, o) { const p = zbnAuP(o); zbnAuClop(X, t, g, 1.05 * p); zbnAuThud(X, t, 0.6 * g, 140, 0.14); },
  // a rasteira de lama: o arrasto molhado e o chape
  zbnSweep(X, t, g) {
    aNoise(X, t - 0.03, 0.16, { type: 'bandpass', f: 900, f1: 380, ft: 0.14, q: 1.4, a: 0.01, peak: 0.3 * g, d: 0.13 }, X.sfx);
    zbnAuSplat(X, t, 0.75 * g, 0.8); zbnAuThud(X, t, 0.5 * g, 120, 0.14);
  },
  // a Disparada curta: a cabeça baixa bate como um saco de feijão
  zbnBump(X, t, g) { zbnAuThud(X, t, g, 120, 0.22); zbnAuBoing(X, t + 0.01, 0.25 * g, 120, 170, 0.14, 0.08); zbnAuGrit(X, t, 0.3 * g, 0.16, 1000); },
  // a Disparada longa: o trem de carne, as presas que estalam e o ronco
  zbnRam(X, t, g) {
    aTone(X, t, { f: 82, f1: 30, ft: 0.3, d: 0.42, peak: 0.95 * g, a: 0.001 }, X.sfx);
    zbnAuThud(X, t, g, 140, 0.24);
    aTone(X, t, { f: 2600, d: 0.08, peak: 0.1 * g, a: 0.0005, type: 'square', lp: 5000 }, X.sfx);
    aTone(X, t + 0.012, { f: 3400, d: 0.06, peak: 0.07 * g, a: 0.0005, type: 'square', lp: 6000 }, X.sfx);
    zbnAuGrunt(X, t + 0.05, 0.7 * g, 1, 0.26);
    zbnAuGrit(X, t + 0.02, 0.6 * g, 0.4, 1200); zbnAuPebbles(X, t + 0.12, 0.6 * g, 6);
  },
  // a fuçada: o torrão que espirra na cara do rival
  zbnDirt(X, t, g) { zbnAuGrit(X, t, g, 0.32, 1700); zbnAuPebbles(X, t + 0.04, 0.9 * g, 7, 3000); zbnAuThud(X, t, 0.45 * g, 150, 0.12); },
  // o breque de barro: os dois cascos arrastando e a lama nas canelas
  zbnSkid(X, t, g) {
    aNoise(X, t - 0.05, 0.36, { type: 'bandpass', f: 1300, f1: 450, ft: 0.32, q: 1.5, a: 0.01, peak: 0.34 * g, d: 0.32 }, X.sfx);
    zbnAuSplat(X, t, 0.8 * g, 1); zbnAuThud(X, t, 0.5 * g, 110, 0.16);
  },
  // presas ao alto: o osso das presas estala e o ar sobe
  zbnTusk(X, t, g) {
    aNoise(X, t - 0.02, 0.18, { type: 'bandpass', f: 600, f1: 3200, ft: 0.14, q: 1.5, a: 0.02, peak: 0.28 * g, d: 0.14 }, X.sfx);
    for (const [f, a] of [[2400, 0.12], [3150, 0.08], [4200, 0.05]]) aTone(X, t, { f, d: 0.11, peak: a * g, a: 0.0004, type: 'triangle' }, X.sfx);
    zbnAuThud(X, t, g, 150, 0.22); zbnAuGrunt(X, t + 0.04, 0.4 * g, 1.2, 0.16);
  },
  // o coice: os dois cascos (um logo atrás do outro) e o tranco grave
  zbnBuck(X, t, g) {
    zbnAuClop(X, t, g, 0.95); zbnAuClop(X, t + 0.045, 0.9 * g, 0.85);
    aTone(X, t, { f: 95, f1: 34, ft: 0.25, d: 0.34, peak: 0.9 * g, a: 0.001 }, X.sfx);
    zbnAuGrit(X, t + 0.02, 0.4 * g, 0.22, 1100);
  },
  // o quebra-torrão: o ombro enterrado racha o chão
  zbnQuake(X, t, g) {
    aTone(X, t, { f: 72, f1: 26, ft: 0.35, d: 0.5, peak: 0.95 * g, a: 0.001 }, X.sfx);
    zbnAuCrack(X, t, 0.6 * g, 1300);
    aNoise(X, t, 0.45, { brown: true, type: 'lowpass', f: 800, f1: 150, ft: 0.4, q: 0.7, a: 0.003, peak: 0.6 * g, d: 0.42 }, X.sfx);
    zbnAuPebbles(X, t + 0.1, 0.8 * g, 8, 2600);
  },
  // o abraço de urso: o pelo amassando o pano e o "rup!" de quem agarra
  zbnGrab(X, t, g) {
    aNoise(X, t, 0.16, { type: 'bandpass', f: 900, f1: 500, ft: 0.14, q: 1.2, a: 0.005, peak: 0.34 * g, d: 0.14 }, X.sfx);
    zbnAuThud(X, t, 0.6 * g, 140, 0.14);
    zbnAuGrunt(X, t + 0.03, 0.55 * g, 1.25, 0.12);
  },
  // a barrigada: o tambor da barriga com a mola que treme
  zbnBelly(X, t, g) {
    aTone(X, t, { f: 72, f1: 112, ft: 0.18, d: 0.3, peak: 0.85 * g, a: 0.002 }, X.sfx);
    zbnAuBoing(X, t + 0.01, 0.5 * g, 140, 260, 0.3, 0.14);
    aNoise(X, t, 0.12, { type: 'lowpass', f: 700, f1: 200, ft: 0.1, q: 1, a: 0.002, peak: 0.4 * g, d: 0.1 }, X.sfx);
  },
  // o banho de lama: o traseiro despenca na poça
  zbnSplash(X, t, g) { zbnAuSplat(X, t, g, 1.6); aTone(X, t, { f: 88, f1: 32, ft: 0.3, d: 0.4, peak: 0.8 * g, a: 0.002 }, X.sfx); zbnAuPebbles(X, t + 0.18, 0.35 * g, 5, 1600); },
  // o focinho: o "fup" macio do nariz e a fungada que sai junto
  zbnSnout(X, t, g) { zbnAuThud(X, t, 0.7 * g, 180, 0.12); zbnAuSniff(X, t + 0.02, 0.5 * g, 1.2); },
  // o pisão de tamanco: os dois cascos batem juntos como tamancos e o chão responde
  zbnClog(X, t, g) {
    zbnAuKnock(X, t, g, 520); zbnAuKnock(X, t + 0.018, 0.8 * g, 640);
    aTone(X, t, { f: 100, f1: 36, ft: 0.25, d: 0.32, peak: 0.85 * g, a: 0.001 }, X.sfx);
    zbnAuGrit(X, t + 0.02, 0.4 * g, 0.2, 1000);
  },
  // a cabeçada: o crânio oco ressoa
  zbnHeadbutt(X, t, g) {
    aTone(X, t, { f: 330, f1: 210, ft: 0.12, d: 0.2, peak: 0.36 * g, a: 0.0008, type: 'triangle' }, X.sfx);
    aNoise(X, t, 0.05, { type: 'bandpass', f: 1100, q: 5, a: 0.0005, peak: 0.4 * g, d: 0.045 }, X.sfx);
    zbnAuThud(X, t, g, 130, 0.24);
  },
  // a bunda: o "pof" grande e fofo, o calção que estala e a mola grave
  zbnRump(X, t, g) {
    zbnAuThud(X, t, g, 95, 0.3);
    zbnAuBoing(X, t + 0.02, 0.45 * g, 90, 150, 0.36, 0.16);
    aNoise(X, t, 0.07, { type: 'bandpass', f: 1500, q: 1, a: 0.0005, peak: 0.35 * g, d: 0.06 }, X.sfx);
  },
  // o arranque do supremo que conecta: o trem de carne e a madeira que chacoalha
  zbnXHit(X, t, g) {
    SFX.zbnRam(X, t, g);
    for (let i = 0; i < 4; i++) zbnAuKnock(X, t + 0.06 + i * 0.04, (0.45 - i * 0.08) * g, 420 + i * 70);
  },
  // o abraço termina: a barriga desaba em cima do rival
  zbnFlop(X, t, g) {
    aTone(X, t, { f: 70, f1: 24, ft: 0.4, d: 0.55, peak: 1 * g, a: 0.001 }, X.sfx);
    zbnAuThud(X, t, g, 120, 0.3);
    zbnAuSplat(X, t + 0.02, 0.6 * g, 1.2);
    zbnAuExhale(X, t + 0.05, 0.5 * g, 0.3, 0.8);
    zbnAuPebbles(X, t + 0.15, 0.5 * g, 6, 2200);
  },
  // a porteira estoura: a tábua racha, o tranco e as tábuas caindo em volta
  zbnGate(X, t, g, o) {
    const p = zbnAuP(o);
    zbnAuThud(X, t, g, 110 * p, 0.22);
    zbnAuCrack(X, t, g, 2200 * p); zbnAuCrack(X, t + 0.018, 0.7 * g, 1500 * p);
    for (let i = 0; i < 6; i++) zbnAuKnock(X, t + 0.07 + i * 0.05 + (i % 2) * 0.02, (0.4 - i * 0.05) * g, 500 + (i % 3) * 180);
  },
  // a última porteira abre em lascas de luz: o estrondo, o grave e o brilho que sobe
  zbnXFinal(X, t, g) {
    aTone(X, t, { f: 90, f1: 24, ft: 0.5, d: 0.7, peak: 1 * g, a: 0.002 }, X.sfx);
    zbnAuCrack(X, t, g, 2600); zbnAuCrack(X, t + 0.02, 0.8 * g, 1700);
    for (let i = 0; i < 6; i++) zbnAuKnock(X, t + 0.05 + i * 0.04, (0.4 - i * 0.05) * g, 560 + (i % 3) * 200);
    SFX.zbnLight(X, t + 0.03, 0.8 * g);
  },

  // ================= a mecânica =================
  // a fungada da preparação (zbnInicio): dois puxões de ar e o bufo curto
  zbnSnort(X, t, g, o) { const p = zbnAuP(o); zbnAuSniff(X, t, g, p); zbnAuExhale(X, t + 0.19, 0.7 * g, 0.16, 1.1 * p); },
  // um casco da corrida; o pitch sobe a cada passada (ritmo crescente)
  zbnClop(X, t, g, o) { const p = zbnAuP(o); zbnAuClop(X, t, g, p); aNoise(X, t, 0.06, { brown: true, type: 'lowpass', f: 900, q: 0.7, a: 0.002, peak: 0.2 * g, d: 0.05 }, X.sfx); },
  // o estalo seco das cerdas no limiar de 120 u: o crepitar da escova que eriça e o estalo
  zbnBristle(X, t, g, o) {
    const p = zbnAuP(o);
    for (let i = 0; i < 7; i++) aNoise(X, t + i * 0.007, 0.008, { type: 'highpass', f: 4200 * p + i * 160, q: 1.2, a: 0.0002, peak: (0.16 + i * 0.03) * g, d: 0.007 }, X.sfx);
    aNoise(X, t + 0.05, 0.03, { type: 'bandpass', f: 3000 * p, q: 1.6, a: 0.0002, peak: 0.6 * g, d: 0.025 }, X.sfx);
    aTone(X, t + 0.05, { f: 1900 * p, f1: 900, ft: 0.04, d: 0.05, peak: 0.12 * g, a: 0.0005, type: 'square', lp: 4000 }, X.sfx);
  },
  // a batida abafada da armadura gasta: grave fechado, sem estalo nenhum
  zbnMuffle(X, t, g) {
    aTone(X, t, { f: 95, f1: 48, ft: 0.14, d: 0.22, peak: 0.85 * g, a: 0.002 }, X.sfx);
    aNoise(X, t, 0.16, { type: 'lowpass', f: 420, f1: 140, ft: 0.12, q: 1.2, a: 0.002, peak: 0.55 * g, d: 0.15 }, X.sfx);
    aTone(X, t + 0.01, { f: 180, f1: 120, ft: 0.08, d: 0.1, peak: 0.2 * g, a: 0.003, type: 'triangle', lp: 500 }, X.sfx);
  },
  // a trombada na parede: a pancada oca da cabeça, o pó do tijolo e o tilintar cômico das estrelinhas
  zbnBonk(X, t, g) {
    aTone(X, t, { f: 520, f1: 300, ft: 0.18, d: 0.32, peak: 0.4 * g, a: 0.001, type: 'triangle' }, X.sfx);
    aTone(X, t, { f: 260, f1: 150, ft: 0.2, d: 0.28, peak: 0.38 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.06, { type: 'bandpass', f: 1200, q: 6, a: 0.0005, peak: 0.45 * g, d: 0.05 }, X.sfx);
    zbnAuThud(X, t, 0.7 * g, 90, 0.22);
    zbnAuGrit(X, t + 0.03, 0.4 * g, 0.35, 900);
    zbnAuBoing(X, t + 0.06, 0.35 * g, 200, 340, 0.3, 0.1);
    [2637, 2349, 2093, 3136].forEach((f, i) => zbnAuTing(X, t + 0.18 + i * 0.075, (0.8 - i * 0.08) * g, f));
  },
  // as estrelinhas girando em volta da cabeça tonta
  zbnTinkle(X, t, g, o) { const p = zbnAuP(o); [2093, 2637, 3136].forEach((f, i) => zbnAuTing(X, t + i * 0.06, (0.5 - i * 0.1) * g, f * p)); },

  // ================= gestos =================
  // o pé que empurra o chão
  zbnScuff(X, t, g) { aNoise(X, t, 0.1, { type: 'bandpass', f: 1200, f1: 600, ft: 0.08, q: 1.2, a: 0.004, peak: 0.25 * g, d: 0.08 }, X.sfx); },
  // as faixas creme que estalam no ar com o punho
  zbnWrap(X, t, g, o) {
    const p = zbnAuP(o);
    aNoise(X, t, 0.09, { type: 'bandpass', f: 1600 * p, f1: 800 * p, ft: 0.07, q: 2, a: 0.004, peak: 0.24 * g, d: 0.07 }, X.sfx);
    aNoise(X, t + 0.05, 0.03, { type: 'highpass', f: 3000, q: 1, a: 0.0006, peak: 0.12 * g, d: 0.025 }, X.sfx);
  },
  // a bufada de esforço
  zbnHuff(X, t, g, o) { zbnAuExhale(X, t, g, 0.24, zbnAuP(o)); },
  // o ar que o corpo corta (golpe que mergulha, presa que sobe)
  zbnSwish(X, t, g, o) {
    const p = zbnAuP(o);
    aNoise(X, t, 0.22, { type: 'bandpass', f: 420 * p, f1: 1800 * p, ft: 0.16, q: 1.4, a: 0.03, peak: 0.3 * g, d: 0.18 }, X.sfx);
  },
  // o casco que raspa o chão como touro
  zbnScrape(X, t, g) {
    aNoise(X, t, 0.2, { type: 'bandpass', f: 1500, f1: 700, ft: 0.18, q: 1.3, a: 0.01, peak: 0.34 * g, d: 0.18 }, X.sfx);
    zbnAuPebbles(X, t + 0.06, 0.6 * g, 4, 2800);
  },
  // a lama que gruda no pé
  zbnSquelch(X, t, g) { aNoise(X, t, 0.14, { type: 'bandpass', f: 500, f1: 1300, ft: 0.1, q: 3, a: 0.004, peak: 0.34 * g, d: 0.12 }, X.sfx); zbnAuSplat(X, t + 0.02, 0.35 * g, 0.6); },
  // a pá de terra que o focinho joga
  zbnShovel(X, t, g) { aNoise(X, t, 0.18, { brown: true, type: 'bandpass', f: 700, f1: 1500, ft: 0.15, q: 1, a: 0.01, peak: 0.36 * g, d: 0.16 }, X.sfx); zbnAuPebbles(X, t + 0.12, 0.55 * g, 6, 2600); },
  // o arranque da Disparada: o casco de trás explode, o ar rasga e o ronco sai junto
  zbnLaunch(X, t, g) {
    zbnAuClop(X, t, g, 0.8);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 400, f1: 2400, ft: 0.14, q: 1.2, a: 0.01, peak: 0.42 * g, d: 0.26 }, X.sfx);
    zbnAuGrit(X, t, 0.5 * g, 0.3, 1100);
    zbnAuGrunt(X, t + 0.03, 0.45 * g, 0.95, 0.2);
  },
  // o chão que leva a pancada (golpe no chão, pouso pesado)
  zbnSlam(X, t, g) {
    aTone(X, t, { f: 86, f1: 30, ft: 0.28, d: 0.38, peak: 0.9 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.3, { brown: true, type: 'lowpass', f: 900, f1: 180, ft: 0.25, q: 0.7, a: 0.002, peak: 0.5 * g, d: 0.28 }, X.sfx);
    zbnAuPebbles(X, t + 0.08, 0.5 * g, 5, 2400);
  },
  // o ronco solto (vitória, chamado do supremo)
  zbnGrunt(X, t, g, o) { zbnAuGrunt(X, t, g, zbnAuP(o), 0.3); },
  // os dois punhos enfaixados que se batem (entrada)
  zbnKnuckle(X, t, g) { zbnAuSmack(X, t, 0.8 * g, 1300); zbnAuThud(X, t, 0.6 * g, 170, 0.12); },
  // o tapa na própria bunda (vitória): a palma e a mola cômica
  zbnPat(X, t, g, o) { zbnAuSmack(X, t, g, 2100 * zbnAuP(o)); zbnAuBoing(X, t + 0.015, 0.28 * g, 150 * zbnAuP(o), 230 * zbnAuP(o), 0.18, 0.12); },

  // ================= cinemáticas =================
  // abraço: ergue o rival (o "hnnng" do esforço)
  zbnLift(X, t, g) {
    zbnAuGrunt(X, t, 0.8 * g, 0.9, 0.36);
    aNoise(X, t, 0.3, { type: 'bandpass', f: 600, f1: 900, ft: 0.28, q: 1.4, a: 0.03, peak: 0.2 * g, d: 0.26 }, X.sfx);
  },
  // abraço: o aperto; cada um mais agudo, com o estalo de quem não aguenta mais
  zbnSqueeze(X, t, g, o) {
    const p = zbnAuP(o);
    aNoise(X, t, 0.2, { type: 'bandpass', f: 500 * p, f1: 1500 * p, ft: 0.18, q: 3, a: 0.01, peak: 0.36 * g, d: 0.18 }, X.sfx);
    zbnAuCreak(X, t, 0.6 * g, 1.6 * p, 0.18);
    zbnAuThud(X, t, 0.6 * g, 130 * p, 0.16);
    zbnAuExhale(X, t + 0.06, 0.4 * g, 0.18, 1.5 * p);
  },
  // abraço: o pulo de barriga
  zbnLeap(X, t, g) { SFX.zbnSwish(X, t, g, { pitch: 0.8 }); zbnAuGrunt(X, t, 0.55 * g, 1.1, 0.18); zbnAuClop(X, t, 0.5 * g, 0.8); },
  // supremo: o mercado vira corredor (o tropel que sobe e as tábuas que se erguem em fila)
  zbnCorridor(X, t, g) {
    aNoise(X, t, 1.2, { brown: true, type: 'lowpass', f: 220, f1: 600, ft: 1, q: 0.8, a: 0.25, peak: 0.45 * g, d: 0.9 }, X.sfx);
    for (let i = 0; i < 8; i++) zbnAuKnock(X, t + 0.04 + i * 0.03, (0.35 - i * 0.02) * g, 380 + (i % 4) * 90);
    aTone(X, t, { f: 70, f1: 50, ft: 0.6, d: 0.7, peak: 0.4 * g, a: 0.05 }, X.sfx);
  },
  // supremo: a porteira fecha na frente (o rangido e a tranca que bate)
  zbnCreak(X, t, g, o) {
    const p = zbnAuP(o);
    zbnAuCreak(X, t, g, p, 0.3);
    zbnAuKnock(X, t + 0.13, 0.9 * g, 300 * p); zbnAuThud(X, t + 0.13, 0.4 * g, 150 * p, 0.1);
    aTone(X, t + 0.14, { f: 1900 * p, d: 0.12, peak: 0.06 * g, a: 0.001, type: 'triangle' }, X.sfx); // o trinco de ferro
  },
  // supremo: a luz por trás da última porteira, o brilho de vidro que se espalha
  zbnLight(X, t, g) {
    [1318, 1760, 2093, 2637, 3520].forEach((f, i) => aTone(X, t + i * 0.035, { f, d: 1 - i * 0.12, peak: 0.09 * g, a: 0.004, type: 'sine', pan: i % 2 ? 0.35 : -0.35 }, X.sfx));
    aNoise(X, t, 0.8, { type: 'highpass', f: 3000, f1: 7000, ft: 0.6, q: 0.6, a: 0.05, peak: 0.18 * g, d: 0.7 }, X.sfx);
  },
  // supremo: a luz cresce atrás da última porteira (zbnXLast)
  zbnGlow(X, t, g) {
    aTone(X, t, { f: 220, f1: 440, ft: 0.4, d: 0.45, peak: 0.12 * g, a: 0.15, type: 'sine' }, X.sfx);
    aTone(X, t, { f: 330, f1: 660, ft: 0.4, d: 0.45, peak: 0.08 * g, a: 0.15, type: 'sine' }, X.sfx);
    zbnAuCreak(X, t, 0.7 * g, 0.7, 0.4);
  },
  // supremo: freia sentado (o traseiro no chão e o arrasto)
  zbnSit(X, t, g) {
    aNoise(X, t - 0.15, 0.3, { type: 'bandpass', f: 1100, f1: 420, ft: 0.25, q: 1.3, a: 0.01, peak: 0.3 * g, d: 0.26 }, X.sfx);
    zbnAuThud(X, t, g, 100, 0.24); zbnAuBoing(X, t + 0.02, 0.22 * g, 110, 160, 0.2, 0.12);
  },
  // supremo: a cabeça que vira rápido para um lado (o olhar de quem disfarça)
  zbnLook(X, t, g, o) {
    const p = zbnAuP(o);
    aNoise(X, t, 0.08, { type: 'bandpass', f: 1800 * p, f1: 3200 * p, ft: 0.06, q: 2, a: 0.004, peak: 0.2 * g, d: 0.06 }, X.sfx);
    aTone(X, t + 0.03, { f: 1500 * p, d: 0.05, peak: 0.05 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // supremo: o assobio disfarçado ("fiu-fiuuu"), de quem não tem nada com isso
  zbnWhistle(X, t, g) {
    zbnAuWhistleNote(X, t, g, 1568, 1760, 0.16);
    zbnAuWhistleNote(X, t + 0.24, g, 1760, 1320, 0.42);
    zbnAuWhistleNote(X, t + 0.78, 0.8 * g, 1480, 1580, 0.16);
    zbnAuWhistleNote(X, t + 0.98, 0.8 * g, 1320, 1175, 0.36);
  },
});
