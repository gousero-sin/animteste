// Emiscero, especiais: tudo passa pelo furacão (moves/emiscero.js). SN semeia ou manda andar; SF atravessa e sai com as
// pedras em volta; SD aperta; SU ergue a coluna; SB chama de volta e guarda; HD solta tudo; HB arranca do chão e dá a volta;
// JS surfa a borda; JSD cai e o furacão vai junto; X é o Olho (cinemática emsOlho, 295 de dano no total). E a IA.
'use strict';

Object.assign(EMS_DEF.poses, emsPoses({
  // semear: colhe o ar no quadril e solta com a palma, como quem planta
  emsSowW: { hip: [-16, -70], ln: 4, hd: 6, hF: [-14, 36], hB: [-26, 28], fF: [30, 0], fB: [-52, 0], glow: 0.4, aux: 0.3 },
  emsSow: { hip: [16, -72], ln: 20, hd: -6, hF: [58, 24], hB: [50, 34], fF: [54, 0], fB: [-48, 0], glow: 0.9, aux: 0.8 },
  emsSteer: { hip: [2, -80], ln: 4, hd: -2, hF: [62, -18], hB: [-14, 30], fF: [44, 0], fB: [-44, 0], glow: 0.7, aux: 0.5 },
  // atravessar: curvado, os braços fechados; sai girando
  emsCrossW: { hip: [-14, -62], ln: 30, hd: -16, hF: [10, 34], hB: [-20, 28], fF: [38, 0], fB: [-52, 0], glow: 0.3 },
  emsCross: { hip: [20, -72], ln: 46, hd: -24, hF: [30, 30], hB: [16, 36], fF: [50, 0], fB: [-54, -12], glow: 0.7, aux: 0.4 },
  emsCrossOut: { hip: [0, -84], ln: 2, hd: 0, hF: [60, -14], hB: [-58, -10], fF: [34, 0], fB: [-34, 0], glow: 1, aux: 1 },
  // apertar: as duas palmas fecham devagar até o quase-toque
  emsSqueezeW: { hip: [-4, -84], ln: -8, hd: 0, hF: [52, -30], hB: [-46, -30], fF: [38, 0], fB: [-40, 0], glow: 0.5, aux: 0.6 },
  emsSqueeze: { hip: [2, -72], ln: 12, hd: 10, hF: [38, 2], hB: [32, 10], fF: [46, 0], fB: [-46, 0], glow: 1, aux: 1, zap: 0.4 },
  // tromba: do chão ao céu numa linha só
  emsSpoutW: { hip: [-4, -56], ln: 34, hd: -12, hF: [26, 48], hB: [-16, 40], fF: [44, 0], fB: [-44, 0], glow: 0.4 },
  emsSpout: { hip: [6, -98], ln: -6, hd: -18, hF: [18, -64], hB: [-14, 40], fF: [20, 0], fB: [-22, 0], zap: 1, glow: 1, aux: 0.7 },
  // chamar: a mão aberta puxa o ar para o peito
  emsCallW: { hip: [6, -80], ln: 14, hd: -6, hF: [64, -8], hB: [40, 10], fF: [44, 0], fB: [-42, 0], glow: 0.4 },
  emsCall: { hip: [-16, -76], ln: -10, hd: 4, hF: [24, 10], hB: [18, 18], fF: [40, 0], fB: [-50, 0], glow: 1, aux: 1 },
  // soltar: recolhe tudo no peito e abre os braços
  emsFreeW: { hip: [-2, -62], ln: 26, hd: 18, hF: [22, 24], hB: [16, 30], fF: [44, 0], fB: [-44, 0], glow: 0.6, aux: 0, zap: 1 },
  emsFree: { hip: [0, -84], ln: -14, hd: -18, hF: [62, -20], hB: [-60, -18], fF: [42, 0], fB: [-42, 0], glow: 1, aux: 1 },
  // arrancar: o braço inteiro vai buscar; depois rege a volta com a mão erguida
  emsPluckW: { hip: [-18, -74], ln: -8, hd: 6, hF: [-20, 20], hB: [30, 0], fF: [32, 0], fB: [-52, 0], glow: 0.5, aux: 0.5 },
  emsPluck: { hip: [20, -72], ln: 24, hd: -8, hF: [66, -4], hB: [-24, 28], fF: [56, 0], fB: [-48, 0], glow: 1, aux: 1, zap: 0.7 },
  emsLeadA: { hip: [-6, -80], ln: -6, hd: -6, hF: [30, -56], hB: [22, 26], fF: [40, 0], fB: [-44, 0], glow: 0.9, aux: 0.8 },
  emsLeadB: { hip: [0, -78], ln: 2, hd: 2, hF: [54, -30], hB: [18, 28], fF: [42, 0], fB: [-44, 0], glow: 0.9, aux: 0.8 },
  emsLeadC: { hip: [6, -76], ln: 8, hd: 6, hF: [58, 8], hB: [20, 30], fF: [44, 0], fB: [-44, 0], glow: 0.9, aux: 0.8 },
  emsLeadD: { hip: [-8, -80], ln: -8, hd: -2, hF: [16, -36], hB: [26, 24], fF: [40, 0], fB: [-46, 0], glow: 0.9, aux: 0.8 },
  emsLetGo: { hip: [12, -76], ln: 12, hd: -10, hF: [64, -16], hB: [-54, -4], fF: [52, 0], fB: [-46, 0], glow: 1, aux: 1 },
  // montar o vento: de pé numa prancha que não existe
  emsSurfA: { hip: [-4, -66], ln: 16, hd: -8, hF: [58, -10], hB: [-54, -18], fF: [30, -8], fB: [-34, -2], glow: 0.6, aux: 0.4 },
  emsSurfB: { hip: [4, -70], ln: -8, hd: 4, hF: [50, 14], hB: [-58, 4], fF: [34, -2], fB: [-30, -10], glow: 0.6, aux: 0.4 },
  emsSurfKick: { hip: [0, -88], ln: -26, hd: 12, hF: [20, 10], hB: [-50, -10], fF: [84, -46], fB: [-16, -36], glow: 0.7 },
  // pressão zero: cai sentado no próprio peso, o peito aberto para baixo
  emsZeroW: { hip: [0, -92], ln: -16, hd: 10, hF: [48, -36], hB: [-48, -34], fF: [18, -46], fB: [-10, -42], glow: 0.6, aux: 1 },
  emsZero: { hip: [0, -84], ln: 30, hd: 16, hF: [52, -20], hB: [-34, -46], fF: [22, -8], fB: [-18, -12], glow: 1, aux: 1 },
  // o supremo
  emsXCallW: { hip: [-6, -78], ln: 2, hd: 14, hF: [30, 4], hB: [26, 10], fF: [40, 0], fB: [-42, 0], glow: 0.5, aux: 0 },
  emsXCall: { hip: [10, -84], ln: 6, hd: -8, hF: [66, -14], hB: [-50, -20], fF: [48, 0], fB: [-46, 0], glow: 1, aux: 1 },
  emsXFloat: { hip: [0, -92], ln: 2, hd: 6, hF: [40, 26], hB: [-34, 30], fF: [10, -8], fB: [-12, -2], glow: 1, aux: 1 },
  emsXTouchW: { hip: [-2, -92], ln: 4, hd: 6, hF: [36, 6], hB: [-30, 34], fF: [10, -8], fB: [-12, -2], glow: 1, aux: 1 },
  emsXTouch: { hip: [2, -92], ln: 8, hd: 4, hF: [66, 0], hB: [-30, 36], fF: [8, -6], fB: [-14, -4], glow: 1, aux: 1 },
}));

const emsLimHalf = v => clamp(v, -emsLim(), emsLim());
// leva o corpo dele a um ponto neste quadro (compensa a gravidade do integrate)
function emsGo(F, x, y) {
  F.vx = (emsLimHalf(x) - F.x) / DT;
  F.vy = (Math.min(0, y) - F.y) / DT - (y < 0 || F.y < 0 ? statsOf(F).gravity * F.grav * DT : 0);
}
const emsHeldDir = F => (held(F, IN.RIGHT) ? 1 : held(F, IN.LEFT) ? -1 : 0);

function emsSow(M, F, O) {
  const E = emsTor(M, F.slot), dir = emsHeldDir(F) || F.face;
  if (E) {
    if (!E.lap) { E.guard = 0; emsSend(E, E.x + dir * EMS_WALK, 9); mxSpawn(M, F, O, 'emsVarrida', { dmg: 40, x: E.x, sd: dir }); }
    emit(M, 'emsMandar', F, { dir, px: E.x });
    return;
  }
  const T = emsPlant(M, F, O, F.x + F.face * 76, 1);
  emsSend(T, F.x + F.face * 250, 9);
  mxSpawn(M, F, O, 'emsVarrida', { dmg: 40, x: T.x, sd: F.face });
  emit(M, 'emsSemear', F, { px: T.x });
}
function emsRelease(M, F, O) {
  const E = emsTor(M, F.slot);
  if (!E) return;
  for (const P of mxOf(M, F.slot, 'emsPedra')) {
    const Q = EMS_ROCKS[P.idx];
    mxSpawn(M, F, O, 'emsSolta', { idx: P.idx, cx: E.x, a: E.ph + Q[2] * MG_TAU, r: Math.max(30, E.R * Q[0]), y: P.y, dir: E.dir });
  }
  E.tight = 0; E.guard = 0;
  emit(M, 'emsSoltar', F, { px: E.x, n: E.lvl });
  emsSetLevel(M, F, O, E, 1);
}
// surfar: a borda do furacão, por trás ou pela frente, até 40 quadros; a saída é de quem joga
const EMS_RIDE0 = 7, EMS_RIDE1 = 46;
function emsRide(M, F, O, f) {
  if (f < EMS_RIDE0 || f > EMS_RIDE1) return;
  const E = emsTor(M, F.slot);
  if (f === EMS_RIDE0) {
    const d = E ? E.x - F.x : 0;
    if (!E || d > 460 || d < -460 || E.lap) { F.mf = F.af = EMS_RIDE1; F.vy = -260; F.vx = F.face * 520; return; }
    F.emsRide = 1; F.emsSide = emsSign(F.x - E.x, -F.face); F.emsX0 = F.x; F.emsY0 = F.y;
    emit(M, 'emsMontar', F, { px: E.x });
  }
  if (!F.emsRide) return;
  if (!E) { F.emsRide = 0; F.mf = F.af = EMS_RIDE1; return; }
  const n = f - EMS_RIDE0, a = n * 0.155, k = mgClamp(n / 8, 0, 1), r = Math.max(64, E.R * 0.8);
  const x = E.x + F.emsSide * r * mgCos(a), z = F.emsSide * E.dir * r * mgSin(a);
  emsGo(F, F.emsX0 + (x - F.emsX0) * k, F.emsY0 + (-104 - 26 * mgSin(a * 1.5) - F.emsY0) * k);
  F.mxZ = z * k;
  const dir = emsHeldDir(F);
  if ((n >= 14 && dir && !(held(F, IN.DOWN))) || n >= 38) {
    const go = dir || F.face;
    F.face = go; F.emsRide = 0; F.mf = F.af = EMS_RIDE1; F.vx = go * 640; F.vy = -240; F.mxZ = 0;
    emit(M, 'emsSair', F, { dir: go });
  }
}

Object.assign(MOVES.emiscero, {
  SN: {
    name: 'Semente do Vento', special: true, s: 14, a: 4, r: 24,
    desc: 'Solta o furacão à frente. Se ele já está no palco, manda o furacão andar até 260 unidades para o lado que você segura; a parede dele fere quem estiver no caminho.',
    anim: [[0, 'ready'], [9, 'emsSowW', 'o'], [14, { p: 'emsSow', gh: 0.3 }, 'snap'], [22, 'emsSteer', 'sine'], [38, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [10, 0], [13, 120], [17, 0]],
    hits: [],
    ev: [[5, 'emsGatherFx'], [14, 'emsSowFx']], cancel: ['X'], cw: [14, 34],
    script(M, F, O, f) { if (f === 14) emsSow(M, F, O); },
  },
  SF: {
    name: 'Atravessar', special: true, s: 12, a: 10, r: 22,
    desc: 'Investida curvada. Se passa pelo furacão, sai do outro lado girando, com as pedras em volta do corpo: um segundo acerto que pega dos dois lados.',
    anim: [[0, 'ready'], [6, 'emsCrossW', 'o'], [12, { p: 'emsCross', gh: 0.8 }, 'snap'], [22, 'emsCross'], [27, { p: 'emsCrossOut', gh: 0.3 }, 'o'], [40, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [7, 0], [8, 780], [20, 660], [25, 0]], noPush: [10, 24],
    hits: [{ f: 12, n: 9, box: [-10, -160, 118, 144], dmg: 60, stun: 28, bstun: 17, kb: [300, 0], stop: 8, h: 'mid', fx: 'emsGale', sfx: 'emsGale', big: 1, chip: 5 }],
    ev: [[8, 'emsStepFx'], [12, 'emsCrossFx']], cancel: ['X'], cw: [12, 30],
    script(M, F, O, f) {
      if (f < 8 || f > 24 || F.emsPass) return;
      const E = emsTor(M, F.slot);
      if (!E || E.lap) return;
      const d = (E.x - F.x) * F.face;
      if (d < 26 && d > -60) { F.emsPass = 1; mxSpawn(M, F, O, 'emsRodopio'); emit(M, 'emsAtravessar', F, { px: E.x }); }
    },
  },
  SD: {
    name: 'Apertar', special: true, s: 12, a: 4, r: 24,
    desc: 'Fecha as mãos e o furacão fecha junto: por 90 quadros o raio cai pela metade e as pedras giram com o dobro da pressa. De perto, a pressão das palmas também fere.',
    anim: [[0, 'ready'], [7, 'emsSqueezeW', 'o'], [12, { p: 'emsSqueeze', sq: 0.96 }, 'snap'], [20, { p: 'emsSqueeze', sq: 1 }], [36, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [11, 180], [14, 0]],
    hits: [{ f: 12, n: 4, box: [-10, -176, 134, 150], dmg: 46, stun: 28, bstun: 16, kb: [120, 0], stop: 8, h: 'mid', fx: 'emsGale', sfx: 'emsGale', big: 1, chip: 4 }],
    ev: [[12, 'emsSqueezeFx']], cancel: ['X'], cw: [12, 30],
    script(M, F, O, f) { if (f !== 12) return; const E = emsTor(M, F.slot); if (E) { E.tight = EMS_TIGHT; emit(M, 'emsAperto', F, { px: E.x, lvl: E.lvl }); } },
  },
  SU: {
    name: 'Tromba', special: true, s: 8, a: 7, r: 30, inv: [1, 9],
    desc: 'Soco do chão ao céu, invulnerável no começo: tira do ar quem vem por cima. Com o furacão no palco, uma coluna de vento também sobe debaixo do rival.',
    anim: [[0, 'ready'], [5, 'emsSpoutW', 'o'], [8, { p: 'emsSpout', gh: 0.6 }, 'snap'], [18, 'emsSpout'], [41, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [4, 220], [9, 0]],
    hits: [{ f: 8, n: 7, box: [-26, -290, 134, 262], dmg: 64, stun: 40, bstun: 17, kb: [60, -960], akb: [60, -900], stop: 9, h: 'mid', fx: 'emsGale', sfx: 'emsHeavy', big: 1, chip: 5 }],
    ev: [[8, 'emsSpoutFx']], jc: true, cancel: ['X'], cw: [8, 26],
    script(M, F, O, f) {
      if (f !== 8) return;
      const E = emsTor(M, F.slot), Q = emsFoe(O);
      if (E && Q.x - E.x < 420 && Q.x - E.x > -420) { mxSpawn(M, F, O, 'emsTromba', { x: Q.x }); emit(M, 'emsTrombaFx', F, { px: Q.x }); }
    },
  },
  SB: {
    name: 'Chamar de Volta', special: true, s: 9, a: 4, r: 25,
    desc: 'Puxa o ar para o peito: uma rajada curta à frente e o furacão volta correndo, varrendo o caminho, e fica em volta dele como guarda por 60 quadros.',
    anim: [[0, 'ready'], [5, 'emsCallW', 'o'], [9, { p: 'emsCall', gh: 0.3 }, 'snap'], [18, 'emsCall'], [34, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [7, 0], [9, -260], [15, 0]],
    hits: [{ f: 9, n: 4, box: [0, -166, 150, 120], dmg: 42, stun: 24, bstun: 15, kb: [260, 0], stop: 7, h: 'mid', fx: 'emsGale', sfx: 'emsGale', chip: 4 }],
    ev: [[9, 'emsCallFx']], cancel: ['X'], cw: [9, 26],
    script(M, F, O, f) {
      if (f !== 9) return;
      const E = emsTor(M, F.slot);
      if (!E || E.lap) return;
      E.guard = EMS_GUARD; E.dx = emsSign(F.x - E.x, 1) * 9;
      mxSpawn(M, F, O, 'emsVarrida', { dmg: 56, x: E.x, sd: emsSign(F.x - E.x, 1) });
      emit(M, 'emsChamar', F, { px: E.x });
    },
  },
  HD: {
    name: 'Soltar', s: 18, a: 5, r: 28, armor: [6, 18],
    desc: 'Recolhe tudo no peito e abre os braços: as pedras do furacão saem de uma vez, em espiral, por trás e pela frente. São 30 de dano mais 14 por pedra, e o furacão volta ao nível 1.',
    anim: [[0, 'ready'], [8, 'emsFreeW', 'o'], [15, { p: 'emsFreeW', sq: 0.95 }, 'sine'], [18, { p: 'emsFree', gh: 0.5, sq: 1 }, 'snap'], [26, 'emsFree'], [47, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]],
    hits: [{ f: 18, n: 5, box: [-140, -190, 290, 190], dmg: 30, stun: 30, bstun: 18, kb: [180, 0], stop: 9, h: 'mid', fx: 'emsGale', sfx: 'emsHeavy', big: 1, chip: 5 }],
    ev: [[6, 'emsGatherFx', { big: 1 }], [18, 'emsFreeFx']], cancel: ['S', 'X'], cw: [18, 36],
    script(M, F, O, f) { if (f === 18) emsRelease(M, F, O); },
  },
  HB: {
    name: 'Arrancar do Chão', s: 16, a: 4, r: 28,
    desc: 'O vento agarra o rival e dá uma volta inteira com ele, por trás e pela frente, contra até três pedras. Segure um lado para escolher onde ele sai. Sem furacão é só um puxão curto.',
    anim: [[0, 'ready'], [10, 'emsPluckW', 'o'], [14, { p: 'emsPluckW', hip: [-20, -72] }, 'sine'], [16, { p: 'emsPluck', gh: 0.5 }, 'snap'], [22, 'emsPluck'], [44, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [13, 0], [15, 260], [18, 0]],
    hits: [{ f: 16, n: 4, box: [0, -176, 176, 160], dmg: 40, stun: 34, bstun: 17, kb: [60, 0], akb: [40, -300], stop: 9, h: 'mid', fx: 'emsGale', sfx: 'emsGrab', big: 1, chip: 5,
      onHit(M, A, D, p, P) { if (!P && A.mv === 'HB' && emsStartLap(M, A, D)) startMove(M, A, 'HB~V', 0); } }],
    ev: [[4, 'emsGatherFx'], [16, 'emsPluckFx']], cancel: ['X'], cw: [16, 30],
  },
  // rege a volta: a mão erguida acompanha o rival por trás e pela frente
  'HB~V': {
    name: 'Arrancar do Chão', hidden: true, tier: 3, tierCancel: false, s: 1, a: 54, r: 20,
    anim: [[0, 'emsPluck'], [8, 'emsLeadD', 'sine'], [18, 'emsLeadA', 'sine'], [29, 'emsLeadB', 'sine'], [40, 'emsLeadC', 'sine'], [49, 'emsLeadD', 'sine'], [54, { p: 'emsLetGo', gh: 0.4 }, 'snap'], [71, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0]], hits: [], jc: true, cancel: ['S', 'X'], cw: [55, 69],
  },
  JS: {
    name: 'Montar o Vento', special: true, air: true, multi: true, s: 7, a: 52, r: 22, landLag: 8,
    desc: 'No ar, sobe na borda do furacão e surfa por até 40 quadros, por trás e pela frente. Aperte um lado para escolher a saída: ele sai chutando. Sem furacão perto, só o chute.',
    anim: [[0, 'emsFall'], [6, 'emsSurfA', 'o'], [16, 'emsSurfB', 'sine'], [27, 'emsSurfA', 'sine'], [38, 'emsSurfB', 'sine'], [46, 'emsSurfA', 'sine'], [48, { p: 'emsSurfKick', gh: 0.7 }, 'snap'], [58, 'emsSurfKick'], [77, { p: 'emsFall', gh: 0 }, 'sine']],
    hits: [{ f: 48, n: 10, box: [-6, -150, 126, 124], dmg: 60, stun: 26, bstun: 16, kb: [320, -200], akb: [280, -340], stop: 8, h: 'high', fx: 'emsSole', sfx: 'emsHeavy', big: 1, chip: 5 }],
    ev: [[48, 'emsSurfFx']], cancel: ['X'], cw: [48, 66], noPush: [7, 47],
    script: emsRide,
  },
  JSD: {
    name: 'Pressão Zero', special: true, air: true, s: 10, a: 26, r: 10, landLag: 12,
    desc: 'Abre o olho do peito e cai reto, com todo o peso do céu. O furacão pula para o ponto da queda; quem é pego no ar quica no chão.',
    anim: [[0, 'emsFall'], [6, 'emsZeroW', 'o'], [10, { p: 'emsZero', gh: 0.8 }, 'snap'], [42, { p: 'emsZero', gh: 0.4 }]],
    impulse: [[1, -240, 0], [10, 1500, 40]],
    hits: [{ f: 10, n: 26, box: [-64, -130, 132, 150], dmg: 74, stun: 28, bstun: 18, kb: [240, -260], akb: [180, 900], gb: true, stop: 9, h: 'high', fx: 'emsGale', sfx: 'emsHeavy', big: 1, chip: 6 }],
    ev: [[10, 'emsZeroFx']],
    script(M, F, O, f) { if (f === 10) { const E = emsTor(M, F.slot); if (E && !E.lap) { E.guard = 0; emsSend(E, F.x, 34); emit(M, 'emsPular', F, { px: E.x, tx: F.x }); } } },
    onLand(M, F) { const E = emsTor(M, F.slot); if (E && !E.lap) emsSend(E, F.x, 34); emit(M, 'emsQueda', F, { px: F.x }); },
  },
  X: {
    name: 'O Olho', super: true, special: true, freeze: 18, s: 20, a: 6, r: 38, inv: [0, 21],
    desc: 'O furacão engole o palco e a câmera entra pela parede de nuvem até o silêncio do olho. Ele encosta um dedo no peito do rival, a parede fecha, e o rival desce do céu com o que sobrou.',
    anim: [[0, 'ready'], [8, { p: 'emsXCallW', glow: 0.8 }, 'o'], [16, { p: 'emsXCallW', hip: [-10, -76], glow: 1 }, 'sine'], [20, { p: 'emsXCall', gh: 0.8 }, 'snap'], [30, 'emsXCall'], [60, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [17, 0], [18, 720], [25, 160], [28, 0]],
    hits: [{ f: 20, n: 6, box: [-10, -186, 210, 176], dmg: 30, stun: 40, bstun: 24, kb: [60, -160], stop: 10, h: 'mid', fx: 'emsGale', sfx: 'emsGale', chip: 18, g: 60, big: 2, cine: 'emsOlho' }],
    ev: [[1, 'emsXCallFx'], [20, 'emsXOpenFx']],
  },
});

// ---------- a cinemática: O Olho ----------
const EMS_X = Object.freeze({ in: 26, eye: 84, touch: 142, close: 160, out: 190, final: 226, len: 268, up: 168 });
EMS_DEF.anims['cine.emsOlho'] = {
  k: [[0, 'emsXCall'], [18, 'emsArms', 'sine'], [48, { p: 'emsArms', fF: [16, -10], fB: [-16, -6], hip: [0, -92] }, 'sine'], [80, 'emsXFloat', 'sine'], [116, { p: 'emsXFloat', hd: 12, hip: [0, -94] }, 'sine'], [130, 'emsXTouchW', 'sine'], [EMS_X.touch, 'emsXTouch', 'o'],
    [158, 'emsXTouch'], [172, { p: 'emsXFloat', hd: -4 }, 'sine'], [EMS_X.out + 10, { p: 'emsPray', fF: [22, 0], fB: [-24, 0] }, 'sine'], [EMS_X.final, { p: 'emsPray', hd: 16 }, 'sine'], [246, { p: 'emsPray', hd: 6 }, 'sine'], [EMS_X.len, 'ready', 'sine']],
  blend: 3,
};
CINE.emsOlho = {
  len: EMS_X.len, aAnim: 'cine.emsOlho',
  vAnim: [[0, 'cineHit'], [20, 'emsCarried'], [EMS_X.eye, 'emsAdrift'], [EMS_X.touch, 'cineHit'], [EMS_X.close, 'emsCarried'], [EMS_X.out, 'airHit']],
  setup(M, A, D) {
    const f = A.face, l = emsLim() - 190, cx = clamp((A.x + D.x) / 2, -l, l), E = emsTor(M, A.slot), lvl = E ? E.lvl : 0;
    for (const Q of mxOf(M, A.slot)) mxKill(M, Q, 'olho');        // ele inteiro vira a parede do supremo
    emit(M, 'emsXSetup', A, { target: D.slot, cx, side: f, lvl });
    const up = -EMS_X.up;
    return {
      a: [[0, A.x, A.y], [20, cx - f * 96, 0, 'sine'], [40, cx - f * 96, -20, 'sine'], [EMS_X.eye, cx - f * 74, up, 'sine'], [EMS_X.touch, cx - f * 66, up - 6, 'sine'], [EMS_X.out - 6, cx - f * 74, up, 'sine'], [EMS_X.out + 14, cx - f * 110, 0, 'i2'], [EMS_X.len, cx - f * 110, 0]],
      v: [[0, D.x, D.y], [20, cx + f * 70, -40, 'o'], [36, cx - f * 60, -90, 'sine'], [52, cx + f * 90, -130, 'sine'], [68, cx - f * 30, -170, 'sine'], [EMS_X.eye, cx + f * 58, up - 4, 'sine'], [EMS_X.touch, cx + f * 56, up - 10, 'sine'],
        [EMS_X.close, cx + f * 76, up - 24, 'o'], [EMS_X.out - 4, cx + f * 90, -620, 'i2'], [EMS_X.out + 2, cx + f * 90, -980], [EMS_X.final - 1, cx + f * 90, -8, 'i2']],
    };
  },
  events: [
    [4, 'emsXGrow'], [EMS_X.in, 'emsXEnter'],
    [38, 'dmg', { dmg: 25, fx: 'emsRock', sfx: 'emsRock' }], [52, 'dmg', { dmg: 25, fx: 'emsRock', sfx: 'emsRock' }], [66, 'dmg', { dmg: 25, fx: 'emsRock', sfx: 'emsRock', big: 1 }],
    [EMS_X.eye, 'emsXEye'], [EMS_X.touch, 'emsXTouch'], [EMS_X.touch, 'dmg', { dmg: 60, fx: 'emsTouch', sfx: 'emsTouch', big: 1 }],
    [EMS_X.close, 'emsXClose'], [EMS_X.close + 8, 'dmg', { dmg: 20, fx: 'emsRock', sfx: 'emsRock' }], [EMS_X.close + 18, 'dmg', { dmg: 20, fx: 'emsRock', sfx: 'emsRock' }],
    [EMS_X.out, 'emsXOut'], [EMS_X.final - 1, 'emsXFall'],
  ],
  final: { f: EMS_X.final, hit: { dmg: 90, stun: 44, kb: [300, -520], akb: [300, -520], kd: true, stop: 18, h: 'high', fx: 'emsGale', sfx: 'emsXFinal', big: 2 } },
  cam: [[0, 'mid', 1], [20, 'mid', 0.8], [EMS_X.in, 'mid', 0.74], [60, 'mid', 1.05], [EMS_X.eye, 'mid', 1.16], [EMS_X.touch - 14, 'mid', 1.2], [EMS_X.touch, 'mid', 1.5], [EMS_X.close, 'mid', 1.46], [EMS_X.out, 'attacker', 0.86], [EMS_X.final, 'attacker', 0.92], [EMS_X.len, 'attacker', 1]],
};

// ---------- IA ----------
function emsAiHook(AI, M, F, O, dist) {
  if (!aiFree(F) || F.y < pisoY(F) || M.phase !== 'fight') return undefined;
  const E = emsTor(M, F.slot), R = aiRand(AI), ground = O.y > pisoY(O) - 10, busy = O.st === 'down' || O.st === 'getup';
  const to = (O.x - F.x) * F.face > 0;
  // semeia cedo, com espaço ou com o rival no chão
  if (!E) return (dist > 190 || busy) && to && R < 0.07 ? aiPress(AI, F, 'SN') : undefined;
  const d = O.x - E.x, a = d < 0 ? -d : d, inR = a < E.R + 20;
  if (E.lap) return undefined;
  // o salto por cima encontra a coluna
  if (!ground && O.vy > 0 && dist < 150 && O.y < -80 && R < 0.07) return aiPress(AI, F, 'SU');
  // de perto e com pedra na órbita: arranca do chão
  if (E.lvl >= 2 && !E.volta && ground && !busy && dist < 165 && to && R < 0.15) return aiPress(AI, F, 'HB');
  // cheio e com o rival no caminho da espiral: solta
  if (E.lvl >= 4 && a < E.R + 90 && ground && !busy && R < 0.05) return aiPress(AI, F, 'HD');
  // rival dentro do raio e fora do olho: aperta
  if (inR && a > EMS_EYE && a < 96 && !E.tight && dist < 260 && R < 0.05) return aiPress(AI, F, 'SD');
  // sob pressão: chama de volta
  if (dist < 130 && O.st === 'attack' && (E.x - F.x > 170 || E.x - F.x < -170) && R < 0.06) return aiPress(AI, F, 'SB');
  // longe do rival: manda o furacão para ele, ou passa por dentro
  if (!inR && !E.go && !E.guard && dist > 170 && R < 0.02) return aiPress(AI, F, (d > 0) === (F.face > 0) ? 'SN' : 'SB');
  if ((E.x - F.x) * F.face > 30 && (E.x - F.x) * F.face < 190 && dist > 110 && dist < 260 && to && R < 0.035) return aiPress(AI, F, 'SF');
  return undefined;
}
AI_PLUS.emiscero = {
  plan: 'rush', range: 122, keep: 170, poke: ['L1', 'LF', 'K', 'KD', 'KF'], far: ['SN', 'SF', 'HF'], mid: ['KF', 'LF', 'HF', 'SF'], approach: ['HF', 'SF'], antiAir: ['SU', 'HU', 'LU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'HB'], ['L1', 'L2', 'SD'], ['L1', 'K', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK']],
  punish: [['K', 'K2', 'KC'], ['L1', 'L2', 'LC'], ['H', 'SD'], ['L1', 'L2', 'HB'], ['LF', 'LF2', 'LCF']],
  aiHook: emsAiHook,
};
