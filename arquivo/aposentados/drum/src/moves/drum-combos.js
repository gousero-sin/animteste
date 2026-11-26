// Mestre do Compasso — sequências de leve e de chute por direção (etapa 2 e combo fluido de cada direção).
// Cada combo fluido é um toque diferente de bateria, com o corpo inteiro tocando:
// Leve: → Marcha de Ataque, três pancadas com o joelho subindo a cada passo e a estocada das duas pontas que
// arremessa. ↓ Surdo no Chão, ajoelha, duas pancadas nas canelas, o oponente salta e as duas baquetas o
// cravam no chão. ↑ Repique ao Alto, no ar, as pontas alternam em volta do oponente enquanto ele sobe, e a
// última desce reta. ← Volta do Aro, fisga, passa por baixo do braço do oponente e, do outro lado, gira e
// manda embora. Chute: parado Bumbo de Pedal, o mesmo pé bate quatro vezes como um pedal de bumbo. → Bloco
// de Rua, marcha empurrando, a joelhada, e ele vira de costas: quem bate é o arco de tambores. ↓ Pilão de
// Três, duas varridas, o pé levanta e o calcanhar desce como um pilão. ↑ Pratos Cruzados, tesoura subindo e
// os dois pés abrem lá em cima. ← Contrapé, atravessa girando e o coice sai do outro lado.
'use strict';

// atravessa o oponente até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function dcPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1;
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > dcLim() - 4) x1 = F.x;
    F.dcPass = { x0: F.x, x1 };
  }
  const V = F.dcPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.dcPass = null;
}
const dcFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

Object.assign(CHAR_DEFS.drum.poses, dcPoses({
  // marcha: a pancada desce e o joelho de trás sobe junto
  dcMarchA: { hip: [18, -74], ln: 12, hd: -6, hF: [60, -10], hB: [-14, -36], fF: [58, 0], fB: [6, -40], swa: 10, ba: -130, glow: 0.5 },
  dcMarchB: { hip: [20, -74], ln: 14, hd: -6, hF: [-4, -40], hB: [60, -8], fF: [10, -40], fB: [-40, 0], swa: -130, ba: 10, glow: 0.5 },
  dcMarchW: { hip: [8, -76], ln: 2, hd: -4, hF: [18, -48], hB: [4, -50], fF: [34, 0], fB: [-30, 0], swa: -112, ba: -100 },
  dcLungeW: { hip: [-20, -66], ln: -12, hd: 2, hF: [-10, -20], hB: [-24, -10], fF: [40, 0], fB: [-54, 0], swa: 172, ba: 178, glow: 1 },
  dcLunge: { hip: [34, -56], ln: 34, hd: -10, hF: [62, -6], hB: [56, 6], fF: [92, 0], fB: [-54, 0], swa: 0, ba: 6, glow: 1 },
  // surdo no chão: ajoelhado, como quem toca um tambor deitado
  dcKneelW: { hip: [-2, -42], ln: 24, hd: 4, hF: [26, -28], hB: [-2, -22], fF: [44, 0], fB: [-44, -2], swa: -110, ba: -70 },
  dcKneelA: { hip: [10, -36], ln: 36, hd: -6, hF: [58, 22], hB: [8, -6], fF: [56, 0], fB: [-44, -2], swa: 22, ba: -70, glow: 0.4 },
  dcKneelB: { hip: [12, -36], ln: 36, hd: -6, hF: [8, -6], hB: [58, 24], fF: [56, 0], fB: [-44, -2], swa: -70, ba: 24, glow: 0.4 },
  dcPop: { hip: [10, -66], ln: 6, hd: -16, hF: [54, -26], hB: [46, -20], fF: [50, 0], fB: [-44, 0], swa: -56, ba: -48, glow: 0.8 },
  dcPinW: { hip: [-6, -84], ln: -14, hd: -18, hF: [20, -58], hB: [2, -60], fF: [46, 0], fB: [-48, 0], swa: -112, ba: -92, glow: 1 },
  dcPin: { hip: [16, -40], ln: 38, hd: 4, hF: [58, 12], hB: [48, 20], fF: [60, 0], fB: [-52, 0], swa: 24, ba: 32, glow: 1 },
  // repique no ar: as duas pontas em volta dele
  dcAirA: { hip: [0, -88], ln: -6, hd: -10, hF: [56, -22], hB: [-6, -40], fF: [24, -36], fB: [-16, -20], swa: -24, ba: -110, glow: 0.6 },
  dcAirB: { hip: [0, -88], ln: 0, hd: -8, hF: [-2, -42], hB: [56, -14], fF: [28, -24], fB: [-18, -26], swa: -110, ba: -10, glow: 0.6 },
  dcAirW: { hip: [0, -92], ln: -18, hd: -14, hF: [16, -58], hB: [-4, -58], fF: [18, -36], fB: [-18, -18], swa: -138, ba: -116, glow: 1 },
  dcAirSpike: { hip: [0, -84], ln: 28, hd: 8, hF: [54, 18], hB: [42, 26], fF: [20, -46], fB: [-26, -10], swa: 62, ba: 72, glow: 1 },
  dcLeapUp: { hip: [0, -90], ln: -8, hd: -14, hF: [46, -38], hB: [-16, -34], fF: [22, -40], fB: [-12, -14], swa: -70, ba: -120, glow: 0.3 },
  // volta do aro: passa por baixo e gira de braços abertos
  dcSlip: { hip: [12, -48], ln: 30, hd: -4, hF: [36, 20], hB: [-24, 8], fF: [34, -4], fB: [-44, -6], swa: 40, ba: 160, glow: 0.6 },
  dcUnder: { hip: [6, -52], ln: 26, hd: 0, hF: [56, -10], hB: [-30, 2], fF: [36, 0], fB: [-46, 0], swa: 2, ba: 170, glow: 0.6 },
  dcSpinOpen: { hip: [-4, -70], ln: -4, hd: 0, hF: [42, -34], hB: [-42, -34], fF: [40, 0], fB: [-44, 0], swa: -40, ba: -140, glow: 0.8 },
  dcSpinHit: { hip: [24, -58], ln: 26, hd: -6, hF: [62, -8], hB: [50, 2], fF: [72, 0], fB: [-50, 0], swa: -2, ba: 6, glow: 1 },
  // bumbo de pedal: o pé da frente bate seco várias vezes, com o corpo quase parado
  dcPedalUp: { hip: [0, -80], ln: -10, hd: 2, hF: [36, -38], hB: [-24, -36], fF: [40, -60], fB: [-24, 0], swa: -60, ba: -120 },
  dcPedalHit: { hip: [8, -80], ln: -20, hd: 6, hF: [28, -44], hB: [-26, -30], fF: [96, -56], fB: [-20, 0], swa: -50, ba: -130, glow: 0.3 },
  dcPedalLow: { hip: [6, -78], ln: -12, hd: 4, hF: [32, -42], hB: [-26, -34], fF: [90, -24], fB: [-20, 0], swa: -50, ba: -130, glow: 0.3 },
  dcPedalHigh: { hip: [6, -80], ln: -28, hd: 8, hF: [24, -46], hB: [-28, -26], fF: [86, -96], fB: [-20, 0], swa: -46, ba: -136, glow: 0.3 },
  dcHeelW: { hip: [-8, -86], ln: 2, hd: -6, hF: [26, -46], hB: [-22, -40], fF: [40, -116], fB: [-22, 0], swa: -70, ba: -120, glow: 1 },
  dcHeelDown: { hip: [14, -60], ln: 20, hd: 8, hF: [36, -30], hB: [-26, -28], fF: [76, -10], fB: [-40, 0], swa: -30, ba: -140, glow: 1 },
  // bloco de rua: marcha, joelhada e o arco de tambores de costas
  dcBlockA: { hip: [14, -80], ln: 14, hd: -6, hF: [40, -32], hB: [-24, -26], fF: [66, -40], fB: [-30, 0], swa: -50, ba: -130, glow: 0.3 },
  dcBlockKnee: { hip: [18, -84], ln: 2, hd: -8, hF: [30, -38], hB: [-24, -32], fF: [50, -74], fB: [-26, 0], swa: -60, ba: -120, glow: 0.5 },
  dcBlockStep: { hip: [12, -76], ln: 8, hd: -4, hF: [36, -34], hB: [-22, -28], fF: [40, 0], fB: [-34, 0], swa: -60, ba: -120 },
  dcHoopW: { hip: [-4, -70], ln: 16, hd: 2, hF: [30, -10], hB: [24, -6], fF: [34, 0], fB: [-44, 0], swa: 40, ba: 60, glow: 0.8 },
  dcHoopSlam: { hip: [-10, -72], ln: 28, hd: 12, hF: [26, 10], hB: [18, 16], fF: [40, 0], fB: [-66, 0], swa: 70, ba: 90, glow: 1 },
  // pilão de três
  dcPilSweepA: { hip: [2, -36], ln: 26, hd: -8, hF: [28, 26], hB: [-26, 18], fF: [96, -4], fB: [-36, 0], swa: 86, ba: 120, glow: 0.3 },
  dcPilSweepB: { hip: [4, -44], ln: 24, hd: -8, hF: [34, 22], hB: [-22, 20], fF: [36, 0], fB: [94, -26], swa: 90, ba: 120, glow: 0.3 },
  dcPilLift: { hip: [8, -68], ln: -16, hd: -12, hF: [36, -30], hB: [-20, -24], fF: [76, -84], fB: [-24, 0], swa: -40, ba: -130, glow: 0.6 },
  dcPilHigh: { hip: [-4, -84], ln: -4, hd: -8, hF: [24, -44], hB: [-22, -40], fF: [36, -130], fB: [-22, 0], swa: -70, ba: -120, glow: 1 },
  dcPilDown: { hip: [18, -56], ln: 26, hd: 10, hF: [40, -24], hB: [-20, -24], fF: [78, 0], fB: [-44, 0], swa: -20, ba: -140, glow: 1 },
  // pratos cruzados: tesoura no ar
  dcScisA: { hip: [0, -88], ln: -22, hd: -8, hF: [22, -44], hB: [-14, -40], fF: [84, -126], fB: [-24, -28], swa: -60, ba: -120, glow: 0.4 },
  dcScisB: { hip: [0, -88], ln: -26, hd: -8, hF: [14, -44], hB: [-14, -40], fF: [-10, -38], fB: [78, -136], swa: -80, ba: -100, glow: 0.4 },
  dcPratoW: { hip: [0, -92], ln: 10, hd: 4, hF: [16, -30], hB: [-10, -28], fF: [24, -60], fB: [10, -66], swa: 170, ba: 10, glow: 0.8 },
  dcPrato: { hip: [0, -84], ln: -40, hd: -16, hF: [24, -40], hB: [-22, -14], fF: [86, -158], fB: [64, -150], swa: 170, ba: 10, glow: 1 },
  // contrapé: atravessa girando
  dcCrossW: { hip: [-6, -56], ln: 24, hd: 0, hF: [26, 6], hB: [-20, 8], fF: [40, 0], fB: [-44, 0], swa: 70, ba: 130, glow: 0.4 },
  dcCrossAir: { hip: [8, -86], ln: 14, hd: 2, hF: [34, -22], hB: [-30, -20], fF: [40, -46], fB: [-30, -44], swa: -20, ba: -150, glow: 0.7 },
  dcKnee: { hip: [12, -82], ln: 2, hd: -4, hF: [34, -36], hB: [-22, -30], fF: [32, -52], fB: [-24, 0], swa: -60, ba: -120 },
  dcHookKick: { hip: [8, -86], ln: 26, hd: 10, hF: [20, -22], hB: [-8, -6], fF: [22, 0], fB: [-106, -90], swa: -40, ba: 60, glow: 1 },
  dcScoop: { hip: [6, -58], ln: 20, hd: -12, hF: [38, -8], hB: [-16, -4], fF: [84, -56], fB: [-42, 0], swa: -30, ba: 150, glow: 0.3 },
  dcAirKickUp: { hip: [0, -88], ln: -28, hd: -14, hF: [22, -44], hB: [-16, -36], fF: [54, -154], fB: [-8, -40], swa: -60, ba: -120, glow: 0.3 },
}));

Object.assign(MOVES.drum, {
  // ---------- leve → : avanço ----------
  LF2: {
    name: 'Segundo Passo', s: 6, a: 3, r: 15,
    anim: [[0, 'dcStep'], [2, { p: 'dcMarchW', gh: 0.3 }, 'o'], [6, { p: 'dcJab2', hip: [26, -62], gh: 0.9 }, 'snap'], [9, { p: 'dcJab2', gh: 0.3 }], [16, { p: 'dcJab2End', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: DC_BACK, pad: 16, dmg: 30, stun: 21, bstun: 11, kb: [190, 0], stop: 4, h: 'mid', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[2, 'dcStep']],
  },
  // marcha de ataque: três pancadas com o joelho subindo a cada passo e a estocada das duas que arremessa
  LCF: {
    name: 'Marcha de Ataque', s: 3, a: 22, r: 28, multi: true,
    anim: [
      [0, 'dcStep'], [1, { p: 'dcMarchW', gh: 0.2 }, 'o'], [3, { p: 'dcMarchA', gh: 1 }, 'snap'], [5, { p: 'dcMarchW', gh: 0.2 }, 'o'],
      [8, { p: 'dcMarchB', gh: 1 }, 'snap'], [10, { p: 'dcMarchW', gh: 0.2 }, 'o'], [13, { p: 'dcMarchA', hip: [26, -72], gh: 1 }, 'snap'],
      [16, { p: 'dcLungeW', gh: 0.2 }, 'o'], [20, { p: 'dcLungeW', hip: [-24, -62] }], [22, { p: 'dcLunge', gh: 1 }, 'snap'], [28, { p: 'dcLunge', gh: 0.3 }],
      [40, { p: 'dcJabEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 320], [12, 260], [15, 0], [20, 0], [21, 960], [26, 300], [29, 0]],
    hits: [
      { f: 3, n: 2, seg: DC_FRONT, pad: 18, dmg: 18, stun: 22, bstun: 9, kb: [130, 0], stop: 3, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 8, n: 2, seg: DC_BACK, pad: 18, dmg: 18, stun: 22, bstun: 9, kb: [130, 0], stop: 3, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 13, n: 2, seg: DC_FRONT, pad: 18, dmg: 18, stun: 28, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 22, n: 4, seg: DC_BOTH, pad: 22, dmg: 68, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[1, 'dcStep'], [5, 'dcStep'], [10, 'dcStep'], [16, 'dcWhoosh'], [22, 'dcAirRing']],
    cancel: ['X'], cw: [23, 50],
  },

  // ---------- leve ↓ : rasteira ----------
  LD2: {
    name: 'Segundo Rasteiro', s: 6, a: 3, r: 15,
    anim: [[0, 'dcLow'], [3, { p: 'dcKneelW', gh: 0.3 }, 'o'], [6, { p: 'dcKneelB', gh: 0.8 }, 'snap'], [9, { p: 'dcKneelB', gh: 0.3 }], [16, { p: 'dcLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 280], [7, 0]],
    hits: [{ f: 6, n: 3, seg: DC_BACK, pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [120, 0], stop: 4, h: 'low', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[3, 'dcWhoosh']],
  },
  // surdo no chão: ajoelhado bate nas canelas com as duas, levanta o oponente e o crava no chão
  LCD: {
    name: 'Surdo no Chão', s: 4, a: 23, r: 29, multi: true,
    anim: [
      [0, 'dcKneelB'], [2, { p: 'dcKneelW', gh: 0.2 }, 'o'], [4, { p: 'dcKneelA', gh: 1 }, 'snap'],
      [6, { p: 'dcKneelW', gh: 0.2 }, 'o'], [9, { p: 'dcKneelB', gh: 1 }, 'snap'],
      [11, { p: 'dcRiseW', gh: 0.2 }, 'o'], [13, { p: 'dcPop', gh: 0.9 }, 'snap'],
      [16, { p: 'dcPinW', gh: 0.3 }, 'o'], [20, { p: 'dcPinW', hip: [-8, -88] }],
      [22, { p: 'dcPin', gh: 1 }, 'snap'], [28, { p: 'dcPin', gh: 0.4 }], [38, { p: 'dcHeavyEnd', gh: 0 }, 'o'], [56, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [10, 170], [12, 40], [20, 30], [22, 260], [25, 0]],
    hits: [
      { f: 4, n: 2, seg: DC_FRONT, pad: 18, dmg: 18, stun: 22, bstun: 9, kb: [60, 0], stop: 3, h: 'low', fx: 'dcTok', sfx: 'dcRim' },
      { f: 9, n: 2, seg: DC_BACK, pad: 18, dmg: 18, stun: 24, bstun: 10, kb: [50, 0], stop: 3, h: 'low', fx: 'dcTok', sfx: 'dcRim' },
      { f: 13, n: 3, seg: DC_BOTH, pad: 20, dmg: 20, stun: 28, bstun: 10, kb: [20, -470], akb: [20, -470], stop: 4, h: 'mid', fx: 'dcBum', sfx: 'dcRim' },
      { f: 22, n: 5, seg: DC_BOTH, pad: 28, dmg: 66, stun: 36, bstun: 16, kb: [80, -300], akb: [80, 1000], gb: true, stop: 10, h: 'high', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[2, 'dcDust'], [13, 'dcWhoosh'], [22, 'dcFloorRing']],
    cancel: ['X'], cw: [27, 50],
  },

  // ---------- leve ↑ : lançador ----------
  LU2: {
    name: 'Repique de Salto', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'dcUpHigh'], [2, { p: 'dcCrouch', gh: 0.2 }, 'o'], [4, { p: 'dcLeapUp', gh: 0.6 }, 'o'], [7, { p: 'dcAirA', gh: 0.9 }, 'snap'], [11, { p: 'dcLeapUp', gh: 0.3 }], [20, { p: 'dcFall', gh: 0 }, 'sine'], [30, 'dcFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 76, 520);
    },
    hits: [{ f: 7, n: 4, seg: DC_FRONT, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[3, 'dcStep']],
  },
  // repique ao alto: no ar, as pontas alternam em volta do oponente, sobe e a última desce reta
  LCU: {
    name: 'Repique ao Alto', s: 3, a: 24, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'dcLeapUp'], [1, { p: 'dcAirTapW', gh: 0.2 }, 'o'], [3, { p: 'dcAirA', gh: 1 }, 'snap'],
      [5, { p: 'dcLeapUp', gh: 0.2 }, 'o'], [7, { p: 'dcAirB', gh: 1 }, 'snap'],
      [9, { p: 'dcAirTapW', gh: 0.2 }, 'o'], [11, { p: 'dcAirA', gh: 1 }, 'snap'],
      [14, { p: 'dcAirW', gh: 0.2 }, 'o'], [19, { p: 'dcAirW', hip: [0, -96] }], [21, { p: 'dcAirSpike', gh: 1 }, 'snap'], [26, { p: 'dcAirSpike', gh: 0.4 }],
      [34, { p: 'dcFallDive', gh: 0.2 }, 'o'], [51, 'dcFall', 'sine'],
    ],
    impulse: [[1, -640, 40], [14, -640, 30], [24, 1300, 30]],
    hits: [
      { f: 3, n: 2, seg: DC_FRONT, pad: 22, dmg: 18, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 7, n: 2, seg: DC_BACK, pad: 22, dmg: 20, stun: 26, kb: [30, -480], akb: [30, -480], stop: 3, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 11, n: 2, seg: DC_FRONT, pad: 22, dmg: 20, stun: 30, kb: [30, -560], akb: [30, -560], stop: 3, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 21, n: 5, seg: DC_BOTH, pad: 28, dmg: 62, stun: 36, kb: [60, -300], akb: [60, 1100], gb: true, stop: 10, h: 'high', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[1, 'dcWhoosh'], [5, 'dcWhoosh'], [9, 'dcWhoosh'], [14, 'dcWhoosh'], [21, 'dcAirRing']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'dcSlamLand', o: {}, mv: 'LCU' }); },
    cancel: ['X'], cw: [22, 36],
  },

  // ---------- leve ← : contra-giro ----------
  // gira e fisga de volta com as duas
  LB2: {
    name: 'Fisga de Volta', s: 8, a: 4, r: 17,
    anim: [[0, 'dcHookPull'], [2, { p: 'dcWheelW', turn: 0.15 }, 'o'], [5, { p: 'dcWheelMid', turn: 0.85, gh: 0.6 }, 'i2'], [8, { p: 'dcHook', turn: 2, gh: 0.9 }, 'o'], [11, { p: 'dcHook', turn: 2, gh: 0.3 }], [15, { p: 'dcHookPull', turn: 2, gh: 0.5 }, 'o'], [29, { p: 'ready', turn: 2, gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 420], [8, 140], [10, 0]],
    hits: [{ f: 8, n: 4, seg: DC_BOTH, pad: 22, dmg: 30, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'dcTok', sfx: 'dcRim' }],
    ev: [[3, 'dcWhoosh']],
  },
  // volta do aro: fisga, passa por baixo do braço do oponente e, do outro lado, gira e manda embora
  LCB: {
    name: 'Volta do Aro', s: 3, a: 22, r: 27, multi: true,
    anim: [
      [0, 'dcHookPull'], [2, { p: 'dcSlip', gh: 0.2 }, 'o'], [4, { p: 'dcUnder', gh: 1 }, 'snap'], [8, { p: 'dcSlip', gh: 0.8 }],
      [10, { p: 'dcSpinOpen', turn: 0.8, gh: 0.5 }, 'o'], [12, { p: 'dcSpinOpen', turn: 1.1, gh: 0.8 }], [15, { p: 'dcSpinOpen', turn: 1.6, gh: 0.5 }],
      [18, { p: 'dcLungeW', turn: 2, gh: 0.2 }, 'o'], [20, { p: 'dcLungeW', turn: 2, hip: [-24, -62] }], [22, { p: 'dcSpinHit', turn: 2, gh: 1 }, 'snap'], [28, { p: 'dcSpinHit', turn: 2, gh: 0.3 }],
      [40, { p: 'dcJabEnd', turn: 2, gh: 0 }, 'o'], [52, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [20, 0], [21, 300], [26, 0]],
    noPush: [3, 17],
    script(M, F, O, f) {
      dcPassThrough(M, F, O, f, 4, 6, 92);
      if (f === 14) dcFaceOpp(F, O);
    },
    hits: [
      { f: 4, n: 3, seg: DC_FRONT, pad: 24, dmg: 26, stun: 46, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'dcTok', sfx: 'dcRim' },
      { f: 12, n: 4, seg: DC_BOTH, pad: 30, dmg: 26, stun: 40, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'dcBum', sfx: 'dcRim' },
      { f: 22, n: 4, seg: DC_BOTH, pad: 22, dmg: 68, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[2, 'dcDust'], [10, 'dcHoopWhirl'], [22, 'dcAirRing']],
    cancel: ['X'], cw: [23, 44],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Segunda Pisada', s: 6, a: 4, r: 15,
    anim: [[0, 'dcKick'], [2, { p: 'dcPedalUp', gh: 0.2 }, 'o'], [6, { p: 'dcPedalLow', gh: 0.7 }, 'snap'], [10, 'dcPedalLow'], [17, 'dcKickEnd', 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 6, n: 4, seg: DC_SHIN, pad: 22, dmg: 40, stun: 20, bstun: 12, kb: [190, 0], stop: 5, h: 'mid', fx: 'dcKick', sfx: 'K' }],
  },
  // bumbo de pedal: o mesmo pé bate quatro vezes como um pedal e o calcanhar desce no fim
  KC: {
    name: 'Bumbo de Pedal', s: 3, a: 24, r: 26, multi: true,
    anim: [
      [0, 'dcPedalLow'], [1, { p: 'dcPedalUp', gh: 0.2 }, 'o'], [3, { p: 'dcPedalHit', gh: 1 }, 'snap'], [5, { p: 'dcPedalUp', gh: 0.2 }, 'o'],
      [8, { p: 'dcPedalLow', gh: 1 }, 'snap'], [10, { p: 'dcPedalUp', gh: 0.2 }, 'o'], [13, { p: 'dcPedalHigh', gh: 1 }, 'snap'], [15, { p: 'dcPedalUp', gh: 0.2 }, 'o'],
      [18, { p: 'dcHeelW', gh: 0.4 }, 'o'], [23, { p: 'dcHeelW', hip: [-10, -88] }], [25, { p: 'dcHeelDown', gh: 1 }, 'snap'], [31, { p: 'dcHeelDown', gh: 0.3 }],
      [40, { p: 'dcKickEnd', gh: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 200], [14, 130], [18, 60], [24, 300], [27, 0]],
    hits: [
      { f: 3, n: 2, seg: DC_SHIN, pad: 24, dmg: 20, stun: 22, bstun: 9, kb: [80, 0], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 8, n: 2, seg: DC_SHIN, pad: 24, dmg: 20, stun: 22, bstun: 9, kb: [80, 0], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 13, n: 2, seg: DC_SHIN, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [50, 0], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 25, n: 5, seg: DC_LEG, pad: 28, dmg: 72, stun: 36, bstun: 16, kb: [120, -320], akb: [120, 1000], gb: true, stop: 10, h: 'high', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[1, 'dcWhoosh'], [18, 'dcWhoosh'], [25, 'dcFloorRing']],
    cancel: ['X'], cw: [26, 48],
  },

  // ---------- chute → : avanço ----------
  KF2: {
    name: 'Joelho de Bloco', s: 5, a: 4, r: 17,
    anim: [[0, 'dcFlyKick'], [2, { p: 'dcBlockStep', gh: 0.3 }, 'o'], [5, { p: 'dcBlockKnee', gh: 0.8 }, 'snap'], [9, 'dcBlockKnee'], [16, 'dcKickEnd', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 640], [6, 240], [9, 0]],
    hits: [{ f: 5, n: 4, seg: [DC_LEG, ['hip', 'neck']], pad: 24, dmg: 40, stun: 21, bstun: 12, kb: [190, 0], stop: 5, h: 'mid', fx: 'dcKick', sfx: 'K' }],
    ev: [[2, 'dcStep']],
  },
  // bloco de rua: marcha empurrando, a joelhada e, de costas, quem bate é o arco de tambores
  KCF: {
    name: 'Bloco de Rua', s: 3, a: 23, r: 27, multi: true,
    anim: [
      [0, 'dcBlockKnee'], [1, { p: 'dcBlockStep', gh: 0.2 }, 'o'], [3, { p: 'dcBlockA', gh: 1 }, 'snap'], [5, { p: 'dcBlockStep', gh: 0.2 }, 'o'], [8, { p: 'dcBlockKnee', gh: 1 }, 'snap'],
      [10, { p: 'dcBlockStep', gh: 0.2 }, 'o'], [13, { p: 'dcBlockA', hip: [24, -78], gh: 1 }, 'snap'],
      [16, { p: 'dcHoopW', turn: 0.4, gh: 0.3 }, 'o'], [20, { p: 'dcHoopW', turn: 0.85, gh: 0.5 }], [23, { p: 'dcHoopSlam', turn: 1, gh: 1 }, 'snap'], [29, { p: 'dcHoopSlam', turn: 1, gh: 0.4 }],
      [38, { p: 'dcBlockStep', turn: 1.6, gh: 0 }, 'o'], [53, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [2, 340], [13, 280], [16, 80], [21, 60], [22, 760], [26, 200], [29, 0]],
    hits: [
      { f: 3, n: 2, seg: DC_SHIN, pad: 24, dmg: 20, stun: 22, bstun: 9, kb: [130, 0], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 8, n: 2, seg: [DC_LEG, ['hip', 'neck']], pad: 24, dmg: 20, stun: 22, bstun: 9, kb: [130, 0], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 13, n: 2, seg: DC_SHIN, pad: 24, dmg: 22, stun: 30, bstun: 10, kb: [90, 0], stop: 4, h: 'mid', fx: 'dcKick', sfx: 'K' },
      // o arco de tambores acerta: uma caixa em volta do tronco, de costas
      { f: 23, n: 4, seg: [['hip', 'neck', 'head']], pad: 66, dmg: 74, stun: 36, bstun: 16, kb: [1060, -240], akb: [1060, -260], wb: true, stop: 10, h: 'mid', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[1, 'dcStep'], [5, 'dcStep'], [10, 'dcStep'], [16, 'dcHoopWhirl'], [23, 'dcHoopHit']],
    cancel: ['X'], cw: [24, 50],
  },

  // ---------- chute ↓ : rasteira ----------
  // pega o oponente antes de cair do KD
  KD2: {
    name: 'Segunda Varrida', s: 5, a: 5, r: 16,
    anim: [[0, 'dcSweep'], [2, { p: 'dcPilSweepA', fB: [-30, 0], gh: 0.3 }, 'o'], [5, { p: 'dcPilSweepB', gh: 0.8 }, 'snap'], [10, 'dcPilSweepB'], [18, 'dcSweepW', 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 240], [6, 0]],
    hits: [{ f: 5, n: 5, seg: [DC_HEEL, DC_LEG], pad: 26, dmg: 38, stun: 24, bstun: 12, kb: [70, -360], akb: [70, -420], stop: 5, h: 'low', fx: 'dcKick', sfx: 'K' }],
    ev: [[5, 'dcDust']],
  },
  // pilão de três: duas varridas, o pé levanta o oponente e o calcanhar desce como um pilão
  KCD: {
    name: 'Pilão de Três', s: 3, a: 24, r: 28, multi: true,
    anim: [
      [0, 'dcPilSweepB'], [1, { p: 'dcSweepW', gh: 0.2 }, 'o'], [3, { p: 'dcPilSweepA', gh: 1 }, 'snap'], [5, { p: 'dcSweepW', gh: 0.2 }, 'o'], [8, { p: 'dcPilSweepB', gh: 1 }, 'snap'],
      [10, { p: 'dcSweepW', gh: 0.2 }, 'o'], [13, { p: 'dcPilLift', gh: 1 }, 'snap'],
      [17, { p: 'dcPilHigh', gh: 0.5 }, 'o'], [22, { p: 'dcPilHigh', hip: [-8, -88], glow: 1 }], [25, { p: 'dcPilDown', gh: 1 }, 'i2'], [31, { p: 'dcPilDown', gh: 0.3 }],
      [42, { p: 'dcSweepW', gh: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    vel: [[0, 0], [2, 240], [10, 200], [12, 110], [22, 80], [24, 380], [27, 0]],
    hits: [
      { f: 3, n: 3, seg: [DC_LEG, DC_HEEL], pad: 26, dmg: 22, stun: 26, bstun: 9, kb: [40, 0], akb: [40, -340], stop: 3, h: 'low', fx: 'dcKick', sfx: 'K' },
      { f: 8, n: 4, seg: [DC_LEG, DC_HEEL], pad: 40, dmg: 22, stun: 26, bstun: 9, kb: [30, 0], akb: [30, -360], stop: 3, h: 'low', fx: 'dcKick', sfx: 'K' },
      { f: 13, n: 3, seg: DC_LEG, pad: 28, dmg: 22, stun: 32, bstun: 10, kb: [20, -440], akb: [20, -440], stop: 4, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 24, n: 6, seg: DC_LEG, pad: 42, dmg: 70, stun: 36, bstun: 16, kb: [100, -300], akb: [100, 1040], gb: true, stop: 10, h: 'high', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[3, 'dcDust'], [8, 'dcDust'], [17, 'dcWhoosh'], [25, 'dcFloorRing']],
    cancel: ['X'], cw: [26, 50],
  },

  // ---------- chute ↑ : lançador ----------
  KU2: {
    name: 'Crescente no Ar', s: 7, a: 5, r: 18, landEnds: true, landLag: 6,
    anim: [[0, 'dcCrescent'], [2, { p: 'dcCrouch', gh: 0.2 }, 'o'], [4, { p: 'dcTuck', gh: 0.4 }, 'o'], [7, { p: 'dcAirKickUp', gh: 0.9 }, 'snap'], [12, 'dcAirKickUp'], [22, { p: 'dcFall', gh: 0 }, 'sine'], [30, 'dcFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -860, 420);
      if (f >= 3 && f <= 11) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 5, seg: DC_LEG, pad: 26, dmg: 38, stun: 26, kb: [60, -760], akb: [50, -780], stop: 5, h: 'mid', fx: 'dcKick', sfx: 'K' }],
    ev: [[3, 'dcStep']],
  },
  // pratos cruzados: tesoura subindo, abre os dois pés lá em cima e lança alto
  KCU: {
    name: 'Pratos Cruzados', s: 3, a: 23, r: 25, multi: true, landEnds: true, landLag: 8,
    anim: [
      [0, 'dcAirKickUp'], [1, { p: 'dcTuck', gh: 0.2 }, 'o'], [3, { p: 'dcScisA', gh: 1 }, 'snap'], [5, { p: 'dcTuck', gh: 0.2 }, 'o'], [7, { p: 'dcScisB', gh: 1 }, 'snap'],
      [9, { p: 'dcTuck', gh: 0.2 }, 'o'], [11, { p: 'dcScisA', gh: 1 }, 'snap'],
      [14, { p: 'dcPratoW', gh: 0.3 }, 'o'], [20, { p: 'dcPratoW', hip: [0, -96] }], [22, { p: 'dcPrato', gh: 1 }, 'snap'], [28, { p: 'dcPrato', gh: 0.4 }],
      [38, { p: 'dcFall', gh: 0 }, 'sine'], [51, 'dcFall'],
    ],
    impulse: [[1, -620, 40], [14, -560, 20]],
    hits: [
      { f: 3, n: 2, seg: DC_LEG, pad: 26, dmg: 22, stun: 26, kb: [30, -520], akb: [30, -520], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 7, n: 2, seg: DC_HEEL, pad: 26, dmg: 22, stun: 26, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 11, n: 2, seg: DC_LEG, pad: 26, dmg: 24, stun: 30, kb: [30, -560], akb: [30, -560], stop: 3, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 22, n: 5, seg: [DC_LEG, DC_HEEL], pad: 30, dmg: 68, stun: 40, kb: [120, -1100], akb: [120, -1100], stop: 10, h: 'mid', fx: 'dcCymbal', sfx: 'dcCymbal', big: 2 },
    ],
    ev: [[1, 'dcWhoosh'], [5, 'dcWhoosh'], [9, 'dcWhoosh'], [22, 'dcCymbalFx']],
    cancel: ['X'], cw: [23, 38],
  },

  // ---------- chute ← : contra-giro ----------
  KB2: {
    name: 'Calcanhar de Volta', s: 7, a: 5, r: 18,
    anim: [[0, { p: 'dcBackKick', turn: 1.15 }], [3, { p: 'dcKnee', turn: 1.5, gh: 0.3 }, 'o'], [7, { p: 'dcHookKick', turn: 2, gh: 0.9 }, 'snap'], [12, { p: 'dcHookKick', turn: 2 }], [19, { p: 'dcKickEnd', turn: 2, gh: 0 }, 'o'], [30, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [3, 380], [8, 140], [10, 0]],
    hits: [{ f: 7, n: 5, seg: [DC_HEEL, DC_LEG], pad: 24, dmg: 40, stun: 26, bstun: 12, kb: [0, 0], pullTo: 80, stop: 5, h: 'high', fx: 'dcKick', sfx: 'K' }],
    ev: [[3, 'dcWhoosh']],
  },
  // contrapé: varre, salta por cima do oponente girando e, do outro lado, o coice o manda embora
  KCB: {
    name: 'Contrapé', s: 3, a: 23, r: 27, multi: true,
    anim: [
      [0, { p: 'dcHookKick', turn: 2 }], [1, { p: 'dcCrossW', gh: 0.2 }, 'o'], [3, { p: 'dcScoop', gh: 1 }, 'snap'],
      [6, { p: 'dcCrossAir', rot: -60, gh: 0.7 }, 'o'], [10, { p: 'dcCrossAir', rot: -200, gh: 0.9 }], [13, { p: 'dcKnee', rot: -300, gh: 0.5 }],
      [16, { p: 'dcKnee', rot: -360, turn: 1, gh: 0.3 }, 'o'], [20, { p: 'dcChamber', rot: -360, turn: 1.5, glow: 1 }, 'o'], [23, { p: 'dcHookKick', rot: -360, turn: 2, gh: 1 }, 'snap'], [29, { p: 'dcHookKick', rot: -360, turn: 2, gh: 0.3 }],
      [40, { p: 'dcKickEnd', rot: -360, turn: 2, gh: 0 }, 'o'], [53, { p: 'ready', rot: -360, turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [20, 0], [21, 300], [26, 0]],
    noPush: [3, 19],
    script(M, F, O, f) {
      dcPassThrough(M, F, O, f, 5, 8, 88);
      if (f === 15) dcFaceOpp(F, O);
    },
    hits: [
      { f: 3, n: 3, seg: DC_LEG, pad: 26, dmg: 26, stun: 48, bstun: 12, kb: [0, 0], stop: 4, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 13, n: 4, seg: [DC_LEG, DC_HEEL], pad: 40, dmg: 28, stun: 42, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'dcKick', sfx: 'K' },
      { f: 23, n: 4, seg: [DC_HEEL, DC_LEG], pad: 28, dmg: 76, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'dcBoom', sfx: 'dcTaikoBig', big: 2 },
    ],
    ev: [[1, 'dcDust'], [6, 'dcHoopWhirl'], [23, 'dcAirRing']],
    cancel: ['X'], cw: [24, 46],
  },
});
