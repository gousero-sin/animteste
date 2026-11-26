// The Ember Crucible — Vitra, a Sopradora de Vidro: síntese sonora.
// Sopro oco em cana de latão, tinido puro de taça de cristal de Murano (parciais inarmônicos 1 : 2,32 : 3,86), estilhaço
// cristalino em cascata, chiado de sílica incandescente (Rubi), refração harmônica (Cobalto), sino dourado (Âmbar),
// fole e têmpera dos golpes carregados, Orbe Real de Murano e a acústica reverberante do Vitral da Catedral.
'use strict';

const vtrPitch = o => (o && o.pitch ? o.pitch : 1);

function vtrCrystalBell(X, t, g, f0 = 1480, dur = 0.28) {
  aTone(X, t, { f: f0, d: dur, peak: 0.16 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f0 * 2.32, d: dur * 0.72, peak: 0.08 * g, a: 0.001, type: 'sine' }, X.sfx);
  aTone(X, t, { f: f0 * 3.86, d: dur * 0.45, peak: 0.04 * g, a: 0.001, type: 'sine' }, X.sfx);
}

function vtrShardCascade(X, t, g, n = 5, fBase = 2100) {
  for (let i = 0; i < n; i++) {
    const dt = i * 0.022 + (i % 2) * 0.008;
    const f = fBase * (0.85 + ((i * 7) % 5) * 0.18);
    aTone(X, t + dt, { f, f1: f * 0.92, ft: 0.05, d: 0.11, peak: 0.09 * g, a: 0.0008, type: 'sine' }, X.sfx);
  }
  aNoise(X, t, 0.09, { type: 'highpass', f: 4200, q: 1.1, a: 0.0008, peak: 0.26 * g, d: 0.08 }, X.sfx);
}

function vtrPipeBreath(X, t, g, f0 = 520, dur = 0.24) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0 * 2, f1: f0 * 3.2, ft: dur * 0.6, q: 3.4, a: 0.015, peak: 0.24 * g, d: dur * 0.85 }, X.sfx);
  aTone(X, t, { f: f0, f1: f0 * 1.18, ft: dur * 0.7, d: dur, peak: 0.11 * g, a: 0.02, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f0 * 3, d: dur * 0.75, peak: 0.04 * g, a: 0.02, type: 'sine' }, X.sfx);
}

Object.assign(SFX, {
  // Sopro oco pela cana de latão inflando vidro quente
  vtrBlow(X, t, g, o) {
    const p = vtrPitch(o);
    vtrPipeBreath(X, t, g, 480 * p, 0.26);
    vtrCrystalBell(X, t + 0.12, 0.65 * g, 1320 * p, 0.24);
  },
  // Tinido agudo e limpo da cana e do cristal
  vtrTing(X, t, g, o) {
    const p = vtrPitch(o);
    aNoise(X, t, 0.035, { type: 'highpass', f: 3400, q: 0.9, a: 0.0005, peak: 0.28 * g, d: 0.03 }, X.sfx);
    aTone(X, t, { f: 310 * p, f1: 160 * p, ft: 0.04, d: 0.06, peak: 0.28 * g, a: 0.001 }, X.sfx);
    vtrCrystalBell(X, t, 0.85 * g, 1680 * p, 0.2);
  },
  // Vidro estilhaçando em harmônicos brilhantes
  vtrShatter(X, t, g, o) {
    const p = vtrPitch(o);
    aTone(X, t, { f: 160 * p, f1: 58 * p, ft: 0.1, d: 0.18, peak: 0.55 * g, a: 0.001 }, X.sfx);
    vtrShardCascade(X, t, g, 6, 2200 * p);
    vtrCrystalBell(X, t + 0.01, 0.9 * g, 1520 * p, 0.28);
  },
  // Rubi: vidro incandescente chiando + estilhaço quente
  vtrRuby(X, t, g) {
    aNoise(X, t, 0.24, { type: 'bandpass', f: 1800, f1: 900, ft: 0.2, q: 1.2, a: 0.003, peak: 0.34 * g, d: 0.2 }, X.sfx);
    aTone(X, t, { f: 220, f1: 95, ft: 0.12, d: 0.2, peak: 0.52 * g, a: 0.001 }, X.sfx);
    vtrShardCascade(X, t, 0.85 * g, 5, 1850);
  },
  // Cobalto: acorde refratado azul profundo
  vtrCobalt(X, t, g) {
    vtrCrystalBell(X, t, g, 1175, 0.38);
    vtrCrystalBell(X, t + 0.025, 0.8 * g, 1760, 0.36);
    vtrShardCascade(X, t, 0.7 * g, 4, 2400);
  },
  // Âmbar: carrilhão dourado energético
  vtrAmber(X, t, g) {
    vtrCrystalBell(X, t, 0.95 * g, 1568, 0.32);
    vtrCrystalBell(X, t + 0.04, 0.9 * g, 1976, 0.3);
    vtrShardCascade(X, t + 0.02, 0.75 * g, 4, 2650);
  },
  // Rosa de Catedral: explosão radial das três cores em harmonia
  vtrRose(X, t, g) {
    aTone(X, t, { f: 130, f1: 52, ft: 0.18, d: 0.32, peak: 0.65 * g, a: 0.002 }, X.sfx);
    vtrCrystalBell(X, t, 0.9 * g, 1046, 0.45);
    vtrCrystalBell(X, t + 0.03, 0.85 * g, 1318, 0.45);
    vtrCrystalBell(X, t + 0.06, 0.85 * g, 1568, 0.48);
    vtrShardCascade(X, t + 0.02, g, 7, 2300);
  },
  // Bolha Iridescente: estouro oco delicado
  vtrBubble(X, t, g) {
    aTone(X, t, { f: 540, f1: 1240, ft: 0.06, d: 0.09, peak: 0.22 * g, a: 0.001, type: 'sine' }, X.sfx);
    vtrCrystalBell(X, t + 0.02, 0.7 * g, 1860, 0.22);
  },
  // Carga: fôlego contínuo aquecendo e inflando o vidro na ponta da cana
  vtrCharge(X, t, g, o) {
    const p = vtrPitch(o);
    vtrPipeBreath(X, t, 0.85 * g, 440 * p, 0.32);
    aTone(X, t + 0.04, { f: 880 * p, f1: 1320 * p, ft: 0.26, d: 0.28, peak: 0.12 * g, a: 0.02, type: 'sine' }, X.sfx);
  },
  // Impacto de Lança/Sino de Vitral Gótico (chargeLv === 2)
  vtrChargeImpact(X, t, g) {
    aTone(X, t, { f: 150, f1: 42, ft: 0.22, d: 0.4, peak: 0.82 * g, a: 0.001 }, X.sfx);
    aNoise(X, t, 0.26, { brown: true, type: 'lowpass', f: 1100, f1: 280, ft: 0.22, q: 0.8, a: 0.002, peak: 0.42 * g, d: 0.24 }, X.sfx);
    vtrCrystalBell(X, t, g, 987.8, 0.52);
    vtrCrystalBell(X, t + 0.03, 0.9 * g, 1480, 0.48);
    vtrShardCascade(X, t + 0.01, 1.05 * g, 8, 2150);
  },
  // Orbe Real de Murano: sopro majestoso e impacto de coroa de vitral
  vtrGrandOrb(X, t, g) {
    vtrPipeBreath(X, t, g, 370, 0.42);
    vtrCrystalBell(X, t + 0.08, 0.85 * g, 880, 0.48);
    vtrCrystalBell(X, t + 0.16, 0.8 * g, 1318, 0.46);
  },
  vtrGrandOrbHit(X, t, g) {
    aTone(X, t, { f: 210, f1: 74, ft: 0.14, d: 0.24, peak: 0.58 * g, a: 0.001 }, X.sfx);
    vtrCrystalBell(X, t, 0.9 * g, 1175, 0.4);
    vtrCrystalBell(X, t + 0.04, 0.85 * g, 1760, 0.42);
    vtrShardCascade(X, t + 0.01, 0.95 * g, 6, 2350);
  },
  // Clique oco de latão quando tenta Rosa sem ampola
  vtrDry(X, t, g) {
    aTone(X, t, { f: 680, f1: 420, ft: 0.04, d: 0.07, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx);
  },
  // ---- Supremo: Vitral da Catedral ----
  vtrXDome(X, t, g) {
    vtrPipeBreath(X, t, g, 392, 0.75);
    aTone(X, t + 0.05, { f: 196, d: 1.1, peak: 0.28 * g, a: 0.06, type: 'triangle' }, X.sfx);
    vtrCrystalBell(X, t + 0.15, 0.8 * g, 784, 0.9);
    vtrCrystalBell(X, t + 0.28, 0.75 * g, 1175, 0.9);
  },
  vtrXLight(X, t, g) {
    vtrCrystalBell(X, t, 0.95 * g, 1046, 0.8);
    vtrCrystalBell(X, t + 0.05, 0.9 * g, 1568, 0.8);
    vtrCrystalBell(X, t + 0.1, 0.85 * g, 2093, 0.85);
    aNoise(X, t, 0.55, { type: 'bandpass', f: 3200, q: 2.2, a: 0.05, peak: 0.14 * g, d: 0.45 }, X.sfx);
  },
  vtrXCrack(X, t, g) {
    vtrCrystalBell(X, t, 0.95 * g, 2637, 0.34);
    for (let i = 0; i < 6; i++) {
      const dt = i * 0.036;
      aNoise(X, t + dt, 0.032, { type: 'highpass', f: 4800 - i * 320, q: 1.6, a: 0.0005, peak: 0.28 * g, d: 0.028 }, X.sfx);
      aTone(X, t + dt, { f: 2400 - i * 180, f1: 1500 - i * 110, ft: 0.03, d: 0.05, peak: 0.14 * g, a: 0.0005, type: 'sine' }, X.sfx);
    }
  },
  vtrXBreak(X, t, g) {
    // Toque seco de cristal seguido do colapso inteiro da catedral de vitral
    vtrCrystalBell(X, t, g, 2637, 0.22);
    aTone(X, t + 0.04, { f: 120, f1: 32, ft: 0.35, d: 0.65, peak: 0.92 * g, a: 0.002 }, X.sfx);
    aNoise(X, t + 0.04, 0.55, { brown: true, type: 'lowpass', f: 950, f1: 220, ft: 0.45, q: 0.7, a: 0.003, peak: 0.52 * g, d: 0.5 }, X.sfx);
    vtrShardCascade(X, t + 0.04, 1.1 * g, 10, 2100);
    vtrCrystalBell(X, t + 0.08, 0.9 * g, 1318, 0.65);
    vtrCrystalBell(X, t + 0.14, 0.8 * g, 1976, 0.65);
  },
});
