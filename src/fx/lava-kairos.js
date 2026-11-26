// Punhos de Lava na linguagem do Kairos (motor 4.0): basalto voando de verdade nos socos no chão, ondas de choque,
// luz de lava, o fecho dos combos fluidos e a Erupção suprema com cor do momento, tomadas e câmera lenta.
// Só apresentação: sem WebGL tudo isto vira nada (a leitura de jogo continua no desenho e na HUD).
'use strict';

const LV_K_INK = [30, 9, 3], LV_K_PAPER = [255, 196, 120];   // quadro de impacto em basalto e brasa
const LV_K_LIGHT = [255, 116, 40];
const LV_K_ROCK = { colors: [0x2c231f, 0x483a33, 0x5a463c, 0xff7428] };   // THREE.Color.set: hexadecimal (lista [r, g, b] sai branca)
const LV_K_GRADE = { sat: 0.78, tint: [1.12, 0.88, 0.72], contrast: 1.12 };   // ar quente da erupção
const LV_K_FIN = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']);

// a peça própria: lasca de coluna de basalto (prisma de seis faces)
if (typeof Kairos !== 'undefined') Kairos.defineKind('lvBasalt', T => new T.CylinderGeometry(0.42, 0.52, 1.25, 6));

function lvKRocks(x, y, n, o = {}) {
  Kairos.debris('lvBasalt', x, y, n, Object.assign({ dir: -90, spread: 120, speed: 640, size: 12, life: 1.5, z: 70, vz: 220 }, LV_K_ROCK, o));
}
function lvKWrap(table, name, extra) {
  const base = table[name];
  if (typeof base !== 'function') return;
  table[name] = function (...args) { const r = base.apply(this, args); extra(...args); return r; };
}

// socos e pisões no chão: o basalto salta, o chão ondula e a lava acende o entorno
lvKWrap(FXP.moves, 'groundPunch', (F, view) => {
  const h = view.S.hF;
  Kairos.wave(h[0], -10, { amp: 16, r: 220, life: 0.32 });
  Kairos.light(h[0], -40, LV_K_LIGHT, 320, 0.45, 0.85);
  lvKRocks(h[0], -6, 6);
  Kairos.shot('slam');
});
lvKWrap(FXP.moves, 'stompQuake', (F) => {
  const x = F.x + F.face * 60;
  Kairos.wave(x, -6, { amp: 14, r: 260, life: 0.34 });
  Kairos.light(x, -30, LV_K_LIGHT, 260, 0.35, 0.6);
  lvKRocks(x, -4, 5, { speed: 560 });
  Kairos.shot('bump');
});
lvKWrap(FXP.moves, 'suplexBlast', (F, view) => {
  const x = view.S.hF[0] + F.face * 20;
  Kairos.wave(x, -10, { amp: 26, r: 300, life: 0.36 });
  Kairos.light(x, -40, LV_K_LIGHT, 380, 0.5, 0.9);
  lvKRocks(x, -6, 9, { speed: 720 });
  Kairos.shot('slam');
});
lvKWrap(FXP.moves, 'lavaGeyser', (F) => {
  const x = F.x + F.face * 120;
  Kairos.light(x, -120, LV_K_LIGHT, 360, 0.5, 0.8);
  Kairos.wave(x, -20, { amp: 12, r: 240, life: 0.3 });
  lvKRocks(x, -6, 4, { speed: 760, spread: 60 });
});
lvKWrap(FXP.moves, 'lavaBlast', (F, view) => {
  const h = view.S.hB;
  Kairos.light(h[0], h[1], LV_K_LIGHT, 260, 0.3, 0.7);
  Kairos.wave(h[0], h[1], { amp: 10, r: 160, life: 0.26 });
});
lvKWrap(FXP.moves, 'rocketPop', (F, view) => {
  const S = view.S;
  Kairos.light((S.fF[0] + S.fB[0]) / 2, Math.max(S.fF[1], S.fB[1]), LV_K_LIGHT, 220, 0.25, 0.6);
});

// fecho dos combos fluidos: quando o último golpe conecta, o quadro em duas cores e a pedra voando
lvKWrap(FXP.moves, 'frame.lava', (F, view) => {
  if (F.st !== 'attack' || !LV_K_FIN.has(F.mv) || view.lvKClosed === F.aseq) return;
  const mv = CHARS.lava.moves[F.mv], last = mv && mv.hits[mv.hits.length - 1];
  if (!last || F.mf < last.f || !(F.hitMask & (1 << last.idx))) return;
  view.lvKClosed = F.aseq;
  const O = typeof G !== 'undefined' && G.M ? G.M.fighters[1 - F.slot] : null;
  const p = O ? [O.x, O.y - 100] : view.S.hF;
  Kairos.impactFrame(2, { ink: LV_K_INK, paper: LV_K_PAPER });
  Kairos.wave(p[0], p[1], { amp: 24, r: 260, life: 0.34 });
  Kairos.light(p[0], p[1], LV_K_LIGHT, 380, 0.45, 0.9);
  Kairos.shot('bump', { dir: F.face });
  lvKRocks(p[0], p[1], 5, { dir: F.face > 0 ? -40 : -140, spread: 90 });
  Kairos.gust(p[0], 900 * F.face, 420);
});

// a Erupção: agarra, esmaga no chão, carrega a terra e o vulcão abre embaixo do oponente
lvKWrap(Supreme.extra, 'slamFire', (e, G0, A, D) => {
  Kairos.wave(D.x, -10, { amp: 30, r: 320, life: 0.38 });
  Kairos.light(D.x, -40, LV_K_LIGHT, 420, 0.5, 0.95);
  lvKRocks(D.x, -6, 10, { speed: 760 });
  Kairos.chroma(0.4, 0.2);
  Kairos.shot('slam');
});
lvKWrap(Supreme.extra, 'throwFire', (e, G0, A, D) => {
  Kairos.shot('push', { dir: A.face });
  Kairos.light(D.x, D.y - 100, LV_K_LIGHT, 300, 0.35, 0.8);
});
lvKWrap(Supreme.extra, 'eruptionCharge', (e, G0, A, D) => {
  Kairos.grade(LV_K_GRADE, 1.6, 0.9);
  Kairos.light(D.x, -30, LV_K_LIGHT, 520, 0.9, 0.9);
  Kairos.shot({ dur: 0.5, zoom: [[0, 0], [0.5, 0.08]], dutch: [[0, 0], [0.5, -2.5]] });
  Kairos.wave(D.x, -6, { amp: 8, r: 200, life: 0.5 });
});
lvKWrap(Supreme.extra, 'eruption', (e, G0, A, D) => {
  Kairos.impactFrame(3, { ink: LV_K_INK, paper: LV_K_PAPER });
  Kairos.wave(D.x, -80, { amp: 45, r: 460, life: 0.5 });
  Kairos.bloom(0.8, 0.6);
  Kairos.chroma(0.6, 0.3);
  Kairos.light(D.x, -200, LV_K_LIGHT, 640, 0.9, 1);
  lvKRocks(D.x, -10, 18, { speed: 1100, spread: 70, size: 14, life: 1.8 });
  Kairos.shot('final');
  Kairos.ramp(0.35, 0.45);
});
