// ShenHuan — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Cada combo fluido tem uma peça de jade
// própria (desenhada em fx/shen-combo.js) e arte de guandao de verdade: cortes em oito, estocadas, varridas, o gancho do
// crescente que puxa, o salto apoiado na haste, o guandao girando por cima da cabeça como estandarte.
// Leve: → Marcha da Muralha (pilares pequenos sobem atrás dele no avanço; a varrida do meio joga o oponente contra um pilar
// ou a parede, se houver, e o gancho o pega na volta; o último golpe arremessa); ↓ Raízes nas Canelas (espinhos de jade
// prendem as canelas e o golpe de cima quica no chão); ↑ Dragão que Sobe (o dragão em C lança e ele crava de cima);
// ← Selo do Outro Lado (salta por cima apoiado na haste e o selo de jade carimba do outro lado).
// Chute: parado Discos em Órbita (discos bi giram em volta dele e saem a cada chute); → Escudo de Placas (placas do traje
// viram escudo no avanço; o golpe do escudo joga contra o pilar ou a parede, se houver); ↓ Mortalha de Jade (placas do traje
// funerário costuradas com ouro prendem as pernas, o calcanhar as parte); ↑ Escada de Placas (degraus de placa no ar);
// ← Estandarte Giratório (o guandao gira por cima da cabeça como estandarte enquanto ele passa por baixo e vira o lado).
'use strict';

Object.assign(CHAR_DEFS.shen.poses, shnPoses({
  // ---------- etapas 2 ----------
  shnLF2W: { hip: [-6, -72], ln: 6, hd: 4, hF: [14, 12], hB: [-14, 22], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 172, sg: 72, sb: 32, sbw: 1 },
  shnLF2: { hip: [24, -66], ln: 24, hd: -4, hF: [56, -4], hB: [30, 6], fF: [74, 0], fB: [-46, 0], spear: 1, sa: 176, sg: 60, sb: 30, sbw: 1 },
  shnLD2W: { hip: [-6, -58], ln: 24, hd: 6, hF: [22, 30], hB: [-4, 36], fF: [42, 0], fB: [-46, 0], spear: 1, sa: 120, sg: 80, sb: 36, sbw: 1 },
  shnLD2: { hip: [14, -48], ln: 32, hd: -6, hF: [48, 34], hB: [20, 40], fF: [60, 0], fB: [-52, 0], spear: 1, sa: 200, sg: 64, sb: 30, sbw: 1 },
  shnLU2: { hip: [0, -90], ln: -8, hd: -18, hF: [40, -42], hB: [12, -4], fF: [24, -34], fB: [-14, -16], spear: 1, sa: -72, sg: 100, sb: 44, sbw: 1 },
  // o gancho do crescente: a lâmina passa por trás dele e o puxa
  shnHookW: { hip: [-4, -80], ln: 2, hd: 2, hF: [32, -16], hB: [-4, 14], fF: [36, 0], fB: [-44, 0], spear: 1, sa: -26, sg: 116, sb: 54, sbw: 1 },
  shnHook: { hip: [-6, -78], ln: 8, hd: 0, hF: [54, -8], hB: [18, 12], fF: [38, 0], fB: [-46, 0], spear: 1, sa: 8, sg: 120, sb: 56, sbw: 1, glow: 0.8 },
  shnReel: { hip: [-18, -78], ln: -8, hd: 6, hF: [24, 6], hB: [-12, 20], fF: [28, 0], fB: [-52, 0], spear: 1, sa: 14, sg: 150, sb: 84, sbw: 1, glow: 0.6 },
  shnSwitch: { hip: [8, -86], ln: -26, hd: 10, hF: [14, 6], hB: [-12, 26], fF: [10, 0], fB: [98, -70], spear: 1, sa: -96, sg: 104, sb: 44, sbw: 1 },
  shnFly2W: { hip: [8, -70], ln: 22, hd: -4, hF: [24, 10], hB: [-14, 26], fF: [36, 0], fB: [-40, -10], spear: 1, sa: -40, sg: 110, sb: 50, sbw: 1 },
  shnFly2: { hip: [22, -104], ln: -36, hd: 14, hF: [-6, 6], hB: [-20, 18], fF: [108, -92], fB: [82, -78], spear: 1, sa: -150, sg: 100, sb: 44, sbw: 1 },
  shnScoopW: { hip: [-2, -52], ln: 24, hd: 2, hF: [28, 26], hB: [-8, 30], fF: [30, 0], fB: [-36, 0], spear: 1, sa: 190, sg: 64, sb: 26, sbw: 1 },
  shnScoop: { hip: [6, -62], ln: 18, hd: -12, hF: [44, 4], hB: [12, 14], fF: [82, -56], fB: [-42, 0], spear: 1, sa: 150, sg: 60, sb: 26, sbw: 1 },
  shnAirUp: { hip: [0, -88], ln: -28, hd: -14, hF: [18, -20], hB: [-6, 4], fF: [54, -152], fB: [-8, -40], spear: 1, sa: -110, sg: 104, sb: -1 },
  shnHookKick: { hip: [8, -90], ln: 26, hd: 10, hF: [16, 14], hB: [-6, 24], fF: [22, 0], fB: [-104, -92], spear: 1, sa: -40, sg: 104, sb: 44, sbw: 1 },

  // ---------- leve →: Marcha da Muralha ----------
  shnMarchRun: { hip: [18, -70], ln: 26, hd: -6, hF: [44, 6], hB: [6, 18], fF: [48, 0], fB: [-44, 0], spear: 1, sa: 0, sg: 118, sb: 56, sbw: 1, glow: 0.6 },
  shnMarchThrust: { hip: [26, -66], ln: 28, hd: -8, hF: [62, -2], hB: [26, 8], fF: [72, 0], fB: [-48, 0], spear: 1, sa: -2, sg: 92, sb: 40, sbw: 1, glow: 0.8 },
  shnMarchButt: { hip: [24, -70], ln: 22, hd: -4, hF: [52, -8], hB: [26, 4], fF: [66, 0], fB: [-46, 0], spear: 1, sa: 178, sg: 62, sb: 28, sbw: 1, glow: 0.8 },
  shnMarchSweepW: { hip: [-4, -72], ln: -6, hd: 4, hF: [-6, -8], hB: [-26, 10], fF: [44, 0], fB: [-48, 0], spear: 1, sa: 192, sg: 100, sb: 44, sbw: 1, glow: 0.9 },
  shnMarchSweep: { hip: [22, -66], ln: 22, hd: -4, hF: [60, -6], hB: [24, 6], fF: [66, 0], fB: [-50, 0], spear: 1, sa: 6, sg: 70, sb: 28, sbw: 1, glow: 1 },
  shnMarchCatch: { hip: [16, -76], ln: 8, hd: -8, hF: [50, -24], hB: [16, 4], fF: [58, 0], fB: [-44, 0], spear: 1, sa: -48, sg: 104, sb: 44, sbw: 1, glow: 0.9 },
  shnMarchWind: { hip: [-10, -72], ln: -8, hd: 4, hF: [8, 6], hB: [-24, 18], fF: [40, 0], fB: [-52, 0], spear: 1, sa: -8, sg: 160, sb: 96, sbw: 1, glow: 1 },
  shnMarchFin: { hip: [34, -62], ln: 32, hd: -8, hF: [64, -4], hB: [28, 4], fF: [86, 0], fB: [-54, 0], spear: 1, sa: -2, sg: 84, sb: 34, sbw: 1, glow: 1 },

  // ---------- leve ↓: Raízes nas Canelas ----------
  shnRootOn: { hip: [10, -56], ln: 32, hd: 6, hF: [56, 28], hB: [22, 38], fF: [50, 0], fB: [-44, 0], spear: 1, sa: 30, sg: 96, sb: 42, sbw: 1, glow: 0.8 },
  shnRootPull: { hip: [-4, -62], ln: 18, hd: 8, hF: [32, 30], hB: [0, 36], fF: [46, 0], fB: [-48, 0], spear: 1, sa: 52, sg: 108, sb: 48, sbw: 1, glow: 1 },
  shnRootPullB: { hip: [-10, -66], ln: 10, hd: 6, hF: [22, 24], hB: [-8, 32], fF: [44, 0], fB: [-50, 0], spear: 1, sa: 60, sg: 112, sb: 50, sbw: 1, glow: 1 },
  shnRootLift: { hip: [0, -94], ln: -10, hd: -6, hF: [12, -58], hB: [28, -12], fF: [38, 0], fB: [-36, 0], spear: 1, sa: -128, sg: 108, sb: 52, sbw: 1, glow: 1 },
  shnRootDrop: { hip: [16, -46], ln: 50, hd: 14, hF: [56, 36], hB: [30, 42], fF: [50, 0], fB: [-48, 0], spear: 1, sa: 50, sg: 96, sb: 42, sbw: 1, glow: 1 },

  // ---------- leve ↑: Dragão que Sobe ----------
  shnLCUOn: { hip: [0, -90], ln: -6, hd: -14, hF: [38, -44], hB: [10, -6], fF: [24, -36], fB: [-12, -16], spear: 1, sa: -70, sg: 100, sb: 44, sbw: 1, glow: 0.8 },
  shnLCUA: { hip: [0, -88], ln: 6, hd: -12, hF: [54, -20], hB: [18, 4], fF: [20, -40], fB: [-16, -18], spear: 1, sa: 10, sg: 98, sb: 42, sbw: 1, glow: 0.9 },
  shnLCUB: { hip: [0, -88], ln: -8, hd: -18, hF: [40, -30], hB: [16, -10], fF: [28, -34], fB: [-12, -24], spear: 1, sa: 168, sg: 64, sb: 30, sbw: 1, glow: 0.9 },
  shnLCUW: { hip: [0, -92], ln: -18, hd: -10, hF: [10, -58], hB: [26, -14], fF: [20, -30], fB: [-14, -12], spear: 1, sa: -130, sg: 104, sb: 50, sbw: 1, glow: 1 },
  shnLCUSpike: { hip: [0, -86], ln: 36, hd: 12, hF: [52, 34], hB: [22, 40], fF: [14, -36], fB: [-22, -20], spear: 1, sa: 62, sg: 96, sb: 42, sbw: 1, glow: 1 },

  // ---------- leve ←: Selo do Outro Lado ----------
  shnSealHook: { hip: [-6, -78], ln: 8, hd: 0, hF: [56, -6], hB: [18, 14], fF: [40, 0], fB: [-46, 0], spear: 1, sa: 6, sg: 118, sb: 54, sbw: 1, glow: 0.8 },
  shnVaultPlant: { hip: [8, -74], ln: 18, hd: -10, hF: [40, -30], hB: [30, -10], fF: [44, 0], fB: [-40, 0], spear: 1, sa: 60, sg: 60, sb: 30, sbw: 1, glow: 0.7 },
  shnVaultOver: { hip: [0, -92], ln: 40, hd: 20, hF: [30, 40], hB: [22, 46], fF: [-24, -40], fB: [-40, -30], spear: 1, sa: 92, sg: 96, sb: 70, sbw: 1, glow: 0.8, gh: 0.6 },
  shnVaultLand: { hip: [-6, -56], ln: 18, hd: 4, hF: [36, 22], hB: [6, 34], fF: [36, 0], fB: [-42, 0], spear: 1, sa: 20, sg: 104, sb: 46, sbw: 1, glow: 0.6 },
  shnSealCut: { hip: [16, -74], ln: 18, hd: -4, hF: [56, -14], hB: [20, 8], fF: [56, 0], fB: [-42, 0], spear: 1, sa: -10, sg: 98, sb: 42, sbw: 1, glow: 1 },
  shnSealShoveW: { hip: [-12, -74], ln: -10, hd: 6, hF: [10, -6], hB: [-6, 4], fF: [32, 0], fB: [-50, 0], spear: 1, sa: -84, sg: 120, sb: 40, sbw: 1, glow: 1 },
  shnSealShove: { hip: [30, -68], ln: 28, hd: -6, hF: [62, -14], hB: [58, 10], fF: [76, 0], fB: [-52, 0], spear: 1, sa: -88, sg: 110, sb: 30, sbw: 1, glow: 1 },

  // ---------- chute parado: Discos em Órbita ----------
  shnOrbA: { hip: [2, -82], ln: 6, hd: 6, hF: [30, -8], hB: [-20, -24], fF: [36, 0], fB: [-30, 0], spear: 1, sa: -96, sg: 96, sb: -1, glow: 0.7 },
  shnOrbKick: { hip: [8, -84], ln: -18, hd: 8, hF: [20, 4], hB: [-24, -16], fF: [92, -62], fB: [-10, 0], spear: 1, sa: -112, sg: 100, sb: -1, glow: 0.8 },
  shnOrbB: { hip: [4, -80], ln: 14, hd: 10, hF: [-20, 2], hB: [26, -22], fF: [32, 0], fB: [-34, 0], spear: 1, sa: -84, sg: 96, sb: -1, glow: 0.8 },
  shnOrbLow: { hip: [6, -52], ln: 30, hd: 8, hF: [36, 22], hB: [-16, 20], fF: [44, 0], fB: [-40, 0], spear: 1, sa: -60, sg: 96, sb: -1, glow: 1 },
  shnOrbFinW: { hip: [-10, -86], ln: -12, hd: 6, hF: [26, -14], hB: [-20, -10], fF: [24, -56], fB: [-20, 0], spear: 1, sa: -100, sg: 96, sb: -1, glow: 1 },
  shnOrbFin: { hip: [14, -88], ln: -34, hd: 12, hF: [-2, 12], hB: [-26, 4], fF: [108, -84], fB: [-16, -2], spear: 1, sa: -150, sg: 100, sb: -1, glow: 1 },

  // ---------- chute →: Escudo de Placas ----------
  shnShieldOn: { hip: [12, -92], ln: 8, hd: -2, hF: [26, -10], hB: [40, -18], fF: [34, -22], fB: [-30, -18], spear: 1, sa: -100, sg: 96, sb: -1, glow: 0.6 },
  shnShieldKick: { hip: [16, -92], ln: -18, hd: 6, hF: [16, -4], hB: [24, -16], fF: [104, -56], fB: [-28, -18], spear: 1, sa: -116, sg: 96, sb: -1 },
  shnShieldKnee: { hip: [18, -92], ln: 10, hd: 2, hF: [26, -8], hB: [44, -16], fF: [58, -60], fB: [-26, -20], spear: 1, sa: -96, sg: 96, sb: -1 },
  shnShieldBashW: { hip: [-6, -76], ln: -8, hd: 6, hF: [22, 4], hB: [-8, -14], fF: [34, 0], fB: [-50, 0], spear: 1, sa: -96, sg: 96, sb: -1, glow: 1 },
  shnShieldBash: { hip: [28, -68], ln: 26, hd: -6, hF: [24, 16], hB: [62, -10], fF: [72, 0], fB: [-50, 0], spear: 1, sa: -84, sg: 96, sb: -1, glow: 1 },
  shnShieldCrouch: { hip: [6, -68], ln: 26, hd: -4, hF: [10, 14], hB: [-20, 4], fF: [34, -16], fB: [-40, -14], spear: 1, sa: -110, sg: 96, sb: -1, glow: 0.8 },
  shnShieldFly: { hip: [20, -112], ln: -44, hd: 16, hF: [-10, 8], hB: [-24, -4], fF: [112, -96], fB: [90, -80], spear: 1, sa: -160, sg: 96, sb: -1, glow: 1 },
  shnShieldLand: { hip: [10, -48], ln: 24, hd: 6, hF: [32, 30], hB: [-10, 32], fF: [42, 0], fB: [-44, 0], spear: 1, sa: -60, sg: 104, sb: -1 },

  // ---------- chute ↓: Mortalha de Jade ----------
  shnShroudOn: { hip: [8, -60], ln: 26, hd: 10, hF: [30, 34], hB: [40, 0], fF: [52, 0], fB: [-40, 0], spear: 1, sa: -70, sg: 90, sb: -1, glow: 1 },
  shnShroudA: { hip: [-2, -66], ln: 6, hd: 8, hF: [26, 12], hB: [-12, 6], fF: [96, -10], fB: [-30, 0], spear: 1, sa: -84, sg: 100, sb: -1 },
  shnShroudB: { hip: [-2, -62], ln: 8, hd: 8, hF: [26, 12], hB: [-12, 6], fF: [20, 0], fB: [92, -12], spear: 1, sa: -84, sg: 100, sb: -1 },
  shnAxeUp: { hip: [-4, -92], ln: -24, hd: -6, hF: [30, -16], hB: [-20, -20], fF: [70, -146], fB: [-14, 0], spear: 1, sa: -120, sg: 100, sb: -1, glow: 1 },
  shnAxeDown: { hip: [10, -68], ln: 26, hd: 12, hF: [18, 12], hB: [-10, 16], fF: [92, -14], fB: [-30, 0], spear: 1, sa: -70, sg: 100, sb: -1, glow: 1 },

  // ---------- chute ↑: Escada de Placas ----------
  shnStairOn: { hip: [2, -86], ln: 2, hd: -10, hF: [44, -30], hB: [-10, -20], fF: [28, -24], fB: [-16, -6], spear: 1, sa: -110, sg: 96, sb: -1, glow: 0.8 },
  shnStairA: { hip: [0, -88], ln: -18, hd: -6, hF: [16, -20], hB: [-24, -16], fF: [84, -82], fB: [-12, -30], spear: 1, sa: -130, sg: 96, sb: -1, glow: 0.9 },
  shnStairB: { hip: [0, -88], ln: -22, hd: -8, hF: [14, -22], hB: [-24, -12], fF: [-6, -34], fB: [84, -96], spear: 1, sa: -136, sg: 96, sb: -1, glow: 0.9 },
  shnStairAxeW: { hip: [0, -92], ln: -26, hd: -14, hF: [30, -28], hB: [-28, -24], fF: [56, -156], fB: [-8, -36], spear: 1, sa: -120, sg: 96, sb: -1, glow: 1 },
  shnStairAxe: { hip: [4, -84], ln: 24, hd: 12, hF: [24, 2], hB: [-14, 6], fF: [86, -26], fB: [-14, -30], spear: 1, sa: -70, sg: 96, sb: -1, glow: 1 },

  // ---------- chute ←: Estandarte Giratório ----------
  shnBannerSlideW: { hip: [-4, -48], ln: 30, hd: 0, hF: [24, 30], hB: [-20, 30], fF: [50, 0], fB: [-40, 0], spear: 1, sa: -80, sg: 118, sb: -1, glow: 0.6 },
  shnBannerSlide: { hip: [10, -26], ln: -56, hd: 22, hF: [10, -56], hB: [-24, 30], fF: [98, -12], fB: [40, -2], spear: 1, sa: 90, sg: 118, sb: -1, glow: 0.9 },
  shnBannerUp: { hip: [0, -66], ln: 12, hd: 10, hF: [16, -58], hB: [-16, 22], fF: [30, 0], fB: [-44, 0], spear: 1, sa: 270, sg: 118, sb: -1, glow: 1 },
  shnBannerKick: { hip: [2, -84], ln: -6, hd: 8, hF: [14, -58], hB: [-18, 14], fF: [84, -24], fB: [-20, 0], spear: 1, sa: 450, sg: 118, sb: -1, glow: 1 },
  shnBannerBack: { hip: [6, -86], ln: 26, hd: 10, hF: [20, -50], hB: [-4, 24], fF: [22, 0], fB: [-100, -80], spear: 1, sa: 630, sg: 118, sb: -1, glow: 1 },
}));

// atravessa o oponente rente ao chão até ficar a `gap` do outro lado, sem virar (encurralado na parede, fica do lado de cá)
function shnPassThrough(M, F, O, f, f0, n, gap) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = shnLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.shnPass = { x0: F.x, x1 };
  }
  const V = F.shnPass;
  if (!V || f < f0 || f >= f0 + n) return;
  F.vx = (lerp(V.x0, V.x1, Ease.i2((f - f0 + 1) / n)) - F.x) / DT;
  if (f === f0 + n - 1) F.shnPass = null;
}
// salto apoiado na haste por cima do oponente: um arco de `h` de altura até ficar a `gap` do outro lado
function shnVault(M, F, O, f, f0, n, gap, h) {
  if (f === f0) {
    const side = O.x >= F.x ? 1 : -1, lim = shnLim();
    let x1 = O.x + side * gap;
    if (Math.abs(x1) > lim - 4) x1 = F.x;
    F.shnVaultP = { x0: F.x, x1 };
  }
  const V = F.shnVaultP;
  if (!V || f < f0 || f >= f0 + n) return;
  const u = (f - f0 + 1) / n, x = lerp(V.x0, V.x1, Ease.io(u)), y = -Math.sin(u * Math.PI) * h;
  const g = statsOf(F).gravity * F.grav;
  F.vx = (x - F.x) / DT;
  F.vy = (y - F.y) / DT - g * DT;
  if (f === f0 + n - 1) F.shnVaultP = null;
}
const shnFaceOpp = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };
// no caminho da parede (o golpe do meio achou pilar ou parede atrás dele), a pegada solta até a volta
const shnWallOn = F => F.shnWallPath >= F.mvAt;

Object.assign(MOVES.shen, {
  // ---------- leve → ----------
  LF2: {
    name: 'Conto que Avança', s: 6, a: 3, r: 15,
    anim: [[0, 'shnLF'], [2, { p: 'shnLF2W', gh: 0.3 }, 'o'], [6, { p: 'shnLF2', gh: 0.8 }, 'snap'], [9, { p: 'shnLF2', gh: 0.3 }], [16, { p: 'shnLF2', hip: [14, -70], gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 660], [7, 260], [10, 0]],
    hits: [{ f: 6, n: 3, seg: [['sh', 'eF', 'hF', 'butt']], pad: 18, dmg: 28, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'shnBlunt', sfx: 'shnBronze' }],
    ev: [[2, 'shnStepFx']],
  },
  // marcha da muralha: pilares pequenos de jade sobem atrás dele a cada passo; a varrida do meio joga contra o pilar (ou a
  // parede) se houver um logo atrás do oponente, o gancho o pega na volta, e a estocada final arremessa
  LCF: {
    name: 'Marcha da Muralha', s: 3, a: 33, r: 24, multi: true,
    anim: [
      [0, 'shnLF2'], [1, { p: 'shnMarchRun', gh: 0.4 }, 'o'], [3, { p: 'shnMarchThrust', gh: 0.7 }, 'snap'], [7, 'shnMarchRun', 'sine'], [10, { p: 'shnMarchButt', gh: 0.6 }, 'snap'],
      [13, { p: 'shnMarchSweepW', gh: 0.3 }, 'o'], [17, { p: 'shnMarchSweep', gh: 1 }, 'snap'], [22, 'shnMarchSweep'], [27, { p: 'shnMarchCatch', gh: 0.7 }, 'snap'],
      [30, { p: 'shnMarchWind', gh: 0.3 }, 'o'], [33, { p: 'shnMarchWind', hip: [-14, -70] }], [35, { p: 'shnMarchFin', gh: 1 }, 'snap'], [40, 'shnMarchFin'], [48, { p: 'shnHFEnd', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 220], [4, 300], [16, 300], [18, 0], [26, 0], [27, 120], [30, 0], [33, 0], [34, 480], [38, 120], [40, 0]],
    hits: [
      { f: 3, n: 3, seg: SHN_THRUST, pad: 20, dmg: 16, stun: 24, bstun: 9, kb: [70, 0], stop: 3, h: 'mid', fx: 'shnPierce', sfx: 'shnThrust' },
      { f: 10, n: 2, seg: [['sh', 'eF', 'hF', 'butt']], pad: 22, dmg: 16, stun: 24, bstun: 9, kb: [60, 0], stop: 3, h: 'mid', fx: 'shnBlunt', sfx: 'shnBronze' },
      { f: 17, n: 3, seg: [SHN_WHOLE, SHN_ARC], pad: 22, dmg: 20, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'shnJadeBig', sfx: 'shnHeavy',
        shnWall: { kb: [880, -150], akb: [880, -170], wb: true, stun: 40, big: 1 } },
      { f: 27, n: 3, seg: SHN_ARC, pad: 26, dmg: 18, stun: 30, bstun: 10, kb: [30, 0], akb: [30, -200], stop: 4, h: 'mid', fx: 'shnCut', sfx: 'shnCut' },
      { f: 35, n: 4, seg: SHN_THRUST, pad: 26, dmg: 54, stun: 36, bstun: 16, kb: [1050, -240], akb: [1050, -260], wb: true, stop: 10, h: 'mid', fx: 'shnHuge', sfx: 'shnGong', big: 2,
        shnOver: { kb: [60, -1450], akb: [60, -1450], wb: false } },
    ],
    ev: [[1, 'shnMarchPillars'], [17, 'shnSweepWall'], [30, 'shnGather'], [35, 'shnMarchBurst']],
    script(M, F, O, f) { shnGrip(M, F, O, f, 3, 34, { gap: 128, k: 0.5, ground: true, wall: [18, 26] }); },
    cancel: ['X'], cw: [36, 54],
  },

  // ---------- leve ↓ ----------
  LD2: {
    name: 'Conto nas Canelas', s: 6, a: 3, r: 15,
    anim: [[0, 'shnLD'], [3, { p: 'shnLD2W', gh: 0.3 }, 'o'], [6, { p: 'shnLD2', gh: 0.8 }, 'snap'], [9, { p: 'shnLD2', gh: 0.3 }], [16, { p: 'shnLD2W', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 260], [7, 0]],
    hits: [{ f: 6, n: 3, seg: [SHN_POMMEL_F, ['eF', 'hF']], pad: 20, dmg: 26, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'shnBlunt', sfx: 'shnBronze' }],
  },
  // raízes nas canelas: o corte baixo crava e espinhos de jade brotam do chão em volta das canelas dele; ele puxa duas vezes,
  // ergue o guandao e racha de cima: o oponente quica no chão
  LCD: {
    name: 'Raízes nas Canelas', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'shnLD2'], [1, { p: 'shnLDW', gh: 0.2 }, 'o'], [3, { p: 'shnRootOn', gh: 0.7 }, 'snap'], [8, { p: 'shnRootPull', gh: 0.2 }, 'sine'],
      [12, { p: 'shnRootPullB', gh: 0.7 }, 'snap'], [15, 'shnRootPull', 'sine'], [18, { p: 'shnRootPullB', gh: 0.7 }, 'snap'], [22, 'shnRootPull', 'sine'],
      [27, { p: 'shnRootLift', gh: 0.3 }, 'o'], [31, { p: 'shnRootLift', hip: [0, -98] }], [33, { p: 'shnRootDrop', gh: 1 }, 'snap'], [39, 'shnRootDrop'], [50, { p: 'shnCrouch', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 240], [5, 40], [8, 0]],
    hits: [
      { f: 3, n: 4, seg: SHN_ARC, pad: 22, dmg: 16, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'low', fx: 'shnCut', sfx: 'shnCut' },
      { f: 12, n: 2, box: [20, -150, 180, 150], dmg: 20, stun: 26, bstun: 9, kb: [10, 0], stop: 4, h: 'low', fx: 'shnSpikeHit', sfx: 'shnSpike' },
      { f: 18, n: 2, box: [20, -150, 180, 150], dmg: 22, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'shnSpikeHit', sfx: 'shnSpike' },
      { f: 33, n: 4, box: [10, -200, 210, 200], dmg: 62, stun: 36, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'shnHuge', sfx: 'shnGong', big: 2 },
    ],
    ev: [[3, 'shnRootTrap'], [27, 'shnGather'], [33, 'shnRootSlam']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 96, 720);
      shnGrip(M, F, O, f, 4, 32, { gap: 112, k: 0.36, ground: true, anim: 'hitLow' });
    },
    cancel: ['X'], cw: [34, 54],
  },

  // ---------- leve ↑ ----------
  LU2: {
    name: 'Salto atrás da Lua', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'shnLUTop'], [2, { p: 'shnCrouch', gh: 0.2 }, 'o'], [4, { p: 'shnTuck', gh: 0.6 }, 'o'], [7, { p: 'shnLU2', gh: 0.8 }, 'snap'], [11, { p: 'shnLU2', gh: 0.3 }], [20, { p: 'shnFall', gh: 0 }, 'sine'], [30, 'shnFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -780, 420);
      if (f >= 3 && f <= 10) chaseTo(F, O, 70, 520);
    },
    hits: [{ f: 7, n: 4, seg: SHN_ARC, pad: 22, dmg: 28, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'shnCut', sfx: 'shnCut' }],
    ev: [[3, 'shnStepFx']],
  },
  // dragão que sobe: o dragão de jade em C enrola os dois e sobe com eles; dois cortes e o conto no ar, e no alto ele crava
  // de cima para baixo
  LCU: {
    name: 'Dragão que Sobe', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'shnLU2'], [1, { p: 'shnLCUOn' }, 'o'], [3, { p: 'shnLCUOn', gh: 0.7 }, 'snap'], [7, 'shnLCUOn'],
      [9, { p: 'shnLCUA', gh: 0.7 }, 'snap'], [12, 'shnLCUA'], [14, { p: 'shnLCUB', gh: 0.7 }, 'snap'], [18, 'shnLCUB'],
      [21, { p: 'shnLCUW', gh: 0.3 }, 'o'], [27, { p: 'shnLCUW', hip: [0, -96] }], [30, { p: 'shnLCUSpike', gh: 1 }, 'snap'], [36, 'shnLCUSpike'], [44, { p: 'shnFall', gh: 0 }, 'o'], [52, 'shnFall', 'sine'],
    ],
    impulse: [[1, -700, 30], [9, -420, 10], [14, -380, 10], [22, -300, 0], [31, 900, 0]],
    hits: [
      { f: 3, n: 3, seg: SHN_ARC, pad: 28, dmg: 18, stun: 28, kb: [30, -500], akb: [30, -500], stop: 3, h: 'mid', fx: 'shnDragonHit', sfx: 'shnDragonBite' },
      { f: 9, n: 2, seg: SHN_ARC, pad: 24, dmg: 20, stun: 28, kb: [10, -440], akb: [10, -440], stop: 3, h: 'mid', fx: 'shnCut', sfx: 'shnCut' },
      { f: 14, n: 2, seg: [SHN_POMMEL_F, ['eF', 'hF']], pad: 24, dmg: 22, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'shnBlunt', sfx: 'shnBronze' },
      { f: 30, n: 4, seg: [SHN_CUT, SHN_ARC], pad: 30, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'shnHuge', sfx: 'shnRoar', big: 2 },
    ],
    ev: [[1, 'shnDragonCoil'], [30, 'shnDragonDive']],
    script(M, F, O, f) { shnGrip(M, F, O, f, 4, 29, { gap: 104, dy: 34, air: true, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- leve ← ----------
  LB2: {
    name: 'Gancho do Crescente', s: 8, a: 4, r: 17,
    anim: [[0, 'shnLBHop'], [3, { p: 'shnHookW', gh: 0.2 }, 'o'], [8, { p: 'shnHook', gh: 0.8 }, 'snap'], [11, { p: 'shnHook', gh: 0.3 }], [16, { p: 'shnReel', gh: 0.5 }, 'o'], [29, { p: 'ready', gh: 0 }, 'sine']],
    vel: [[0, 0], [3, 430], [8, 140], [10, 0], [14, -120], [18, 0]],
    hits: [{ f: 8, n: 4, seg: SHN_CUT, pad: 24, dmg: 28, stun: 26, bstun: 12, kb: [0, 0], pullTo: 84, stop: 4, h: 'mid', fx: 'shnCut', sfx: 'shnHook' }],
    ev: [[8, 'shnHookFx']],
  },
  // selo do outro lado: o crescente engancha, ele finca o guandao e salta por cima apoiado na haste; do outro lado o selo de
  // jade carimba as costas dele e a haste o empurra de volta, para longe
  LCB: {
    name: 'Selo do Outro Lado', s: 3, a: 30, r: 24, multi: true,
    anim: [
      [0, 'shnReel'], [1, { p: 'shnHookW', gh: 0.2 }, 'o'], [3, { p: 'shnSealHook', gh: 0.7 }, 'snap'], [6, { p: 'shnVaultPlant' }, 'o'], [10, { p: 'shnVaultOver', rot: 40 }, 'o'], [14, { p: 'shnVaultLand', rot: 0 }],
      [16, { p: 'shnVaultLand', gh: 0.5 }, 'o'], [19, { p: 'shnSealCut', gh: 0.9 }, 'snap'], [23, { p: 'shnSealCut' }],
      [27, { p: 'shnSealShoveW', gh: 0.2 }, 'o'], [30, { p: 'shnSealShoveW', hip: [-16, -72] }], [32, { p: 'shnSealShove', gh: 1 }, 'snap'], [38, { p: 'shnSealShove' }], [46, { p: 'shnStampHold', gh: 0 }, 'o'], [57, { p: 'ready' }, 'sine'],
    ],
    vel: [[0, 0], [31, 0], [32, 300], [36, 0]],
    noPush: [4, 24],
    inv: [6, 15],
    script(M, F, O, f) {
      shnVault(M, F, O, f, 6, 9, 76, 150);
      if (f === 15) { shnFaceOpp(F, O); emit(M, 'mvfx', F, { name: 'shnVaultLand', o: {}, mv: 'LCB' }); }
      if (F.hitMask & 1) O.vx = 0;
    },
    hits: [
      { f: 3, n: 3, seg: SHN_CUT, pad: 22, dmg: 18, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'high', fx: 'shnCut', sfx: 'shnHook' },
      { f: 19, n: 3, seg: SHN_ARC, pad: 26, dmg: 28, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'high', fx: 'shnSealHit', sfx: 'shnSeal' },
      { f: 32, n: 4, box: [6, -196, 176, 196], dmg: 70, stun: 34, bstun: 16, kb: [960, -240], akb: [960, -260], wb: true, stop: 10, h: 'mid', fx: 'shnHuge', sfx: 'shnGong', big: 2 },
    ],
    ev: [[3, 'shnHookFx'], [6, 'shnVaultFx'], [19, 'shnSealStamp'], [27, 'shnGather'], [32, 'shnSealBurst']],
    cancel: ['X'], cw: [33, 50],
  },

  // ---------- chute parado ----------
  K2: {
    name: 'Bota Trocada', s: 7, a: 4, r: 17,
    anim: [[0, 'shnK'], [3, { p: 'shnKW', fB: [20, -40], fF: [30, 0] }, 'o'], [7, { p: 'shnSwitch', gh: 0.7 }, 'snap'], [11, { p: 'shnSwitch', gh: 0.3 }], [18, { p: 'shnKW', gh: 0 }, 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [3, 300], [8, 140], [11, 0]],
    hits: [{ f: 7, n: 4, seg: SHN_HEEL, pad: 22, dmg: 38, stun: 23, bstun: 13, kb: [340, 0], stop: 5, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' }],
  },
  // discos em órbita: três discos bi giram em volta dele; a cada chute um sai e acerta, e o último chute leva todos
  KC: {
    name: 'Discos em Órbita', s: 3, a: 31, r: 20, multi: true,
    anim: [
      [0, 'shnSwitch'], [1, { p: 'shnOrbA', turn: 0.3, gh: 0.2 }, 'o'], [3, { p: 'shnOrbB', turn: 1, gh: 0.7 }, 'snap'], [5, { p: 'shnOrbA', turn: 1.6 }, 'o'],
      [8, { p: 'shnOrbKick', turn: 2, gh: 0.7 }, 'snap'], [10, { p: 'shnOrbA', turn: 2.4 }, 'o'],
      [13, { p: 'shnOrbB', turn: 3, gh: 0.7 }, 'snap'], [18, { p: 'shnOrbLow', turn: 3.6 }], [20, { p: 'shnOrbA', turn: 4 }, 'o'], [23, { p: 'shnOrbKick', turn: 4, gh: 0.8 }, 'snap'], [25, 'shnOrbKick'],
      [29, { p: 'shnOrbFinW', turn: 4.5, gh: 0.2 }, 'o'], [31, { p: 'shnOrbFinW', turn: 5, hip: [-14, -84] }], [33, { p: 'shnOrbFin', turn: 6, gh: 1 }, 'snap'], [38, { p: 'shnOrbFin', turn: 6 }], [46, { p: 'shnKFW', turn: 6, gh: 0 }, 'o'], [54, { p: 'ready', turn: 6 }, 'sine'],
    ],
    vel: [[0, 0], [1, 200], [8, 110], [10, 0], [11, 160], [14, 0], [21, 80], [24, 0], [31, 0], [32, 420], [36, 100], [38, 0]],
    hits: [
      { f: 3, n: 2, box: [-10, -170, 180, 170], dmg: 20, stun: 22, bstun: 10, kb: [90, 0], stop: 3, h: 'mid', fx: 'shnDisc', sfx: 'shnDiscHit' },
      { f: 8, n: 2, seg: SHN_KICK_HIP, pad: 24, dmg: 22, stun: 24, bstun: 10, kb: [80, 0], stop: 4, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 13, n: 3, box: [-10, -170, 180, 170], dmg: 22, stun: 30, bstun: 10, kb: [10, 0], stop: 5, h: 'mid', fx: 'shnDisc', sfx: 'shnDiscHit' },
      { f: 23, n: 2, seg: SHN_KICK_HIP, pad: 26, dmg: 26, stun: 28, bstun: 10, kb: [30, 0], stop: 4, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 33, n: 4, box: [-6, -190, 226, 190], dmg: 56, stun: 36, bstun: 16, kb: [900, -380], akb: [900, -400], wb: true, stop: 10, h: 'mid', fx: 'shnHuge', sfx: 'shnStoneChime', big: 2 },
    ],
    ev: [[1, 'shnOrbitDiscs'], [33, 'shnOrbitBurst']],
    script(M, F, O, f) { shnHoldStand(F, O, f, 4, 32, 'hitMid'); },
    cancel: ['X'], cw: [34, 48],
  },

  // ---------- chute → ----------
  KF2: {
    name: 'Voadora do Estribo', s: 7, a: 5, r: 18,
    anim: [[0, 'shnKF'], [3, { p: 'shnFly2W', gh: 0.3 }, 'o'], [7, { p: 'shnFly2', gh: 0.8 }, 'snap'], [12, { p: 'shnFly2', gh: 0.3 }], [19, { p: 'shnLand', gh: 0 }, 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [3, 780], [10, 520], [14, 0]],
    impulse: [[4, -420]],
    hits: [{ f: 7, n: 5, seg: [SHN_KICK, SHN_HEEL], pad: 22, dmg: 40, stun: 22, bstun: 13, kb: [380, 0], akb: [380, -200], stop: 5, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' }],
    ev: [[3, 'shnStepFx']],
  },
  // escudo de placas: placas do traje voam para a frente dele e viram escudo; dois chutes atrás do escudo, o escudo bate
  // (contra o pilar ou a parede, se houver logo atrás), o chute pega na volta e a voadora arremessa
  KCF: {
    name: 'Escudo de Placas', s: 3, a: 31, r: 26, multi: true,
    anim: [
      [0, 'shnFly2'], [1, { p: 'shnShieldOn', gh: 0.2 }, 'o'], [3, { p: 'shnShieldKick', gh: 0.7 }, 'snap'], [6, { p: 'shnShieldOn', gh: 0.2 }, 'o'],
      [9, { p: 'shnShieldKnee', gh: 0.7 }, 'snap'], [12, 'shnShieldKnee'], [14, { p: 'shnShieldBashW', gh: 0.2 }, 'o'], [17, { p: 'shnShieldBash', gh: 0.9 }, 'snap'], [21, 'shnShieldBash'],
      [24, { p: 'shnShieldKick', gh: 0.7 }, 'snap'], [27, { p: 'shnShieldCrouch', gh: 0.2 }, 'o'], [30, { p: 'shnShieldCrouch', hip: [2, -64] }], [33, { p: 'shnShieldFly', gh: 1 }, 'snap'], [38, { p: 'shnShieldFly', gh: 0.4 }], [46, { p: 'shnShieldLand', gh: 0 }, 'o'], [60, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 300], [13, 280], [14, 120], [17, 240], [19, 0], [23, 0], [24, 140], [26, 0], [31, 0], [32, 980], [37, 600], [41, 0]],
    impulse: [[32, -480]],
    hits: [
      { f: 3, n: 2, seg: SHN_KICK_HIP, pad: 22, dmg: 22, stun: 24, bstun: 10, kb: [120, 0], stop: 4, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 9, n: 3, seg: ['hip', 'kF'], pad: 26, dmg: 24, stun: 24, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 17, n: 3, box: [20, -176, 160, 176], dmg: 24, stun: 30, bstun: 10, kb: [40, 0], stop: 5, h: 'mid', fx: 'shnPlateHit', sfx: 'shnPlateBash',
        shnWall: { kb: [860, -150], akb: [860, -170], wb: true, stun: 40, big: 1 } },
      { f: 24, n: 3, seg: SHN_KICK_HIP, pad: 26, dmg: 22, stun: 30, bstun: 10, kb: [30, 0], akb: [30, -200], stop: 4, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 33, n: 4, seg: [SHN_KICK, SHN_HEEL], pad: 26, dmg: 56, stun: 36, bstun: 16, kb: [1100, -260], akb: [1100, -280], wb: true, stop: 10, h: 'mid', fx: 'shnHuge', sfx: 'shnPlateBash', big: 2,
        shnOver: { kb: [60, -1450], akb: [60, -1450], wb: false } },
    ],
    ev: [[1, 'shnShieldPlates'], [17, 'shnShieldBash'], [33, 'shnShieldBurst']],
    script(M, F, O, f) { shnGrip(M, F, O, f, 3, 32, { gap: 104, k: 0.5, ground: true, wall: [18, 23] }); },
    cancel: ['X'], cw: [34, 50],
  },

  // ---------- chute ↓ ----------
  KD2: {
    name: 'Pá do Conto', s: 5, a: 4, r: 17,
    anim: [[0, 'shnKD'], [2, { p: 'shnScoopW', gh: 0.2 }, 'o'], [5, { p: 'shnScoop', gh: 0.8 }, 'snap'], [9, { p: 'shnScoop', gh: 0.3 }], [16, { p: 'shnScoopW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 340], [6, 60], [8, 0]],
    hits: [{ f: 5, n: 4, seg: [SHN_KICK, SHN_POMMEL_F], pad: 24, dmg: 36, stun: 26, bstun: 12, kb: [80, -460], akb: [70, -440], stop: 5, h: 'low', fx: 'shnBlunt', sfx: 'shnBronze' }],
  },
  // mortalha de jade: placas do traje funerário, costuradas com fio de ouro, voam e fecham em volta das pernas dele; dois
  // chutes baixos e o calcanhar de cima parte a mortalha e o crava no chão
  KCD: {
    name: 'Mortalha de Jade', s: 3, a: 28, r: 28, multi: true,
    anim: [
      [0, 'shnScoop'], [1, { p: 'shnKDW', gh: 0.2 }, 'o'], [3, { p: 'shnShroudOn', gh: 0.8 }, 'snap'], [8, 'shnShroudOn'],
      [11, { p: 'shnKFW' }, 'o'], [13, { p: 'shnShroudA', gh: 0.7 }, 'snap'], [16, { p: 'shnKDW' }, 'o'], [19, { p: 'shnShroudB', gh: 0.7 }, 'snap'],
      [23, { p: 'shnKFW', gh: 0.2 }, 'o'], [27, { p: 'shnAxeUp', gh: 0.4 }, 'o'], [29, { p: 'shnAxeUp', hip: [-4, -94] }], [31, { p: 'shnAxeDown', gh: 1 }, 'snap'], [37, 'shnAxeDown'], [47, { p: 'shnCrouch', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    vel: [[0, 0], [1, 260], [4, 0], [11, 80], [14, 0]],
    hits: [
      { f: 3, n: 4, box: [10, -190, 180, 190], dmg: 24, stun: 34, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'shnPlateHit', sfx: 'shnShroud' },
      { f: 13, n: 2, seg: SHN_KICK, pad: 24, dmg: 26, stun: 28, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 19, n: 2, seg: SHN_HEEL, pad: 24, dmg: 26, stun: 30, bstun: 10, kb: [10, 0], stop: 4, h: 'low', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 31, n: 4, seg: SHN_KICK, pad: 28, dmg: 64, stun: 34, bstun: 16, kb: [80, 950], akb: [80, 1050], kd: true, gb: true, stop: 10, h: 'high', fx: 'shnHuge', sfx: 'shnStoneCrack', big: 2 },
    ],
    ev: [[3, 'shnShroudWrap'], [31, 'shnShroudBreak']],
    script(M, F, O, f) {
      if (f <= 6 && !(F.hitMask & 1)) chaseTo(F, O, 76, 720);
      shnGrip(M, F, O, f, 4, 30, { gap: 86, k: 0.34, ground: true, anim: 'hitLow' });
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ---------- chute ↑ ----------
  KU2: {
    name: 'Degrau na Haste', s: 6, a: 4, r: 18, landEnds: true, landLag: 8,
    anim: [[0, 'shnKUTop'], [2, { p: 'shnTuck', gh: 0.3 }, 'o'], [6, { p: 'shnAirUp', gh: 0.8 }, 'snap'], [10, { p: 'shnAirUp', gh: 0.3 }], [18, { p: 'shnFall', gh: 0 }, 'o'], [28, 'shnFall']],
    script(M, F, O, f) { if (f === 2) leapAfter(F, O, -1150, 260); },
    hits: [{ f: 6, n: 4, seg: SHN_KICK, pad: 24, dmg: 38, stun: 30, kb: [60, -760], akb: [60, -820], stop: 5, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' }],
    ev: [[2, 'shnPoleFx']],
  },
  // escada de placas: placas de jade param no ar como degraus; ele sobe chutando, um degrau a cada chute, e o calcanhar crava
  KCU: {
    name: 'Escada de Placas', s: 3, a: 27, r: 22, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'shnAirUp'], [1, { p: 'shnStairOn', hF: [34, -12] }, 'o'], [3, { p: 'shnStairOn', gh: 0.7 }, 'snap'], [8, { p: 'shnStairOn' }],
      [10, { p: 'shnStairA', gh: 0.7 }, 'snap'], [14, { p: 'shnStairOn' }, 'o'], [17, { p: 'shnStairB', gh: 0.7 }, 'snap'], [21, { p: 'shnStairOn', gh: 0.2 }, 'o'],
      [25, { p: 'shnStairAxeW', gh: 0.4 }, 'o'], [28, { p: 'shnStairAxeW', hip: [0, -96] }], [30, { p: 'shnStairAxe', gh: 1 }, 'snap'], [36, { p: 'shnStairAxe' }], [44, { p: 'shnFall', gh: 0 }, 'o'], [52, { p: 'shnFall' }, 'sine'],
    ],
    impulse: [[1, -700, 30], [10, -420, 10], [17, -360, 10], [24, -300, 0], [32, 900, 0]],
    hits: [
      { f: 3, n: 3, box: [-30, -200, 190, 200], dmg: 22, stun: 28, kb: [20, -460], akb: [20, -460], stop: 3, h: 'mid', fx: 'shnPlateHit', sfx: 'shnPlateHit' },
      { f: 10, n: 2, seg: SHN_KICK, pad: 26, dmg: 26, stun: 28, kb: [10, -420], akb: [10, -420], stop: 4, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 17, n: 2, seg: SHN_HEEL, pad: 26, dmg: 28, stun: 28, kb: [10, -400], akb: [10, -400], stop: 4, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 30, n: 4, seg: SHN_KICK, pad: 28, dmg: 62, stun: 36, kb: [80, 950], akb: [80, 1150], gb: true, stop: 10, h: 'high', fx: 'shnHuge', sfx: 'shnStoneChime', big: 2 },
    ],
    ev: [[3, 'shnStairsFx'], [30, 'shnStairsDrop']],
    script(M, F, O, f) { shnGrip(M, F, O, f, 4, 29, { gap: 96, dy: 60, air: true, k: 0.5 }); },
    cancel: ['X'], cw: [31, 44],
  },

  // ---------- chute ← ----------
  KB2: {
    name: 'Gancho de Calcanhar', s: 8, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 2 }], [3, { p: 'shnKBW', turn: 2.5 }, 'i2'], [8, { p: 'shnHookKick', turn: 3, gh: 0.7 }, 'snap'], [12, { p: 'shnHookKick', turn: 3.1, gh: 0.3 }], [20, { p: 'ready', turn: 4, gh: 0 }, 'o'], [30, { p: 'ready', turn: 4 }]],
    vel: [[0, 0], [3, 640], [8, 120], [10, 0]],
    hits: [{ f: 8, n: 4, seg: SHN_HEEL, pad: 26, dmg: 36, stun: 24, bstun: 15, kb: [0, 0], pullTo: 86, stop: 5, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' }],
  },
  // estandarte giratório: a rasteira o levanta; ele passa por baixo dele com o guandao girando acima da cabeça como estandarte
  // (a borla e as fitas voando), chuta do outro lado e o coice o manda embora
  KCB: {
    name: 'Estandarte Giratório', s: 3, a: 28, r: 26, multi: true,
    anim: [
      [0, { p: 'ready', turn: 0 }], [2, { p: 'shnBannerSlideW', gh: 0.2 }, 'o'], [5, { p: 'shnBannerSlide', gh: 0.9 }, 'snap'], [9, { p: 'shnBannerSlide', sa: 270 }], [12, { p: 'shnBannerSlide', sa: 450, gh: 0.6 }],
      [15, { p: 'shnBannerUp', sa: 630, gh: 0.3 }, 'o'], [18, { p: 'shnBannerKick', sa: 810, gh: 0.8 }, 'snap'], [21, { p: 'shnBannerUp', sa: 900 }, 'o'],
      [25, { p: 'shnBannerUp', sa: 1000, turn: 0.5 }, 'i2'], [31, { p: 'shnBannerBack', sa: 1170, turn: 1, gh: 1 }, 'snap'], [36, { p: 'shnBannerBack', sa: 1200, turn: 1.15, gh: 0.3 }], [44, { p: 'ready', turn: 2, sa: 1040, gh: 0 }, 'o'], [57, { p: 'ready', turn: 2, sa: 1040 }, 'sine'],
    ],
    vel: [[0, 0], [30, 0], [31, 240], [35, 0]],
    noPush: [3, 16],
    script(M, F, O, f) {
      shnPassThrough(M, F, O, f, 4, 8, 80);
      if (f === 14) shnFaceOpp(F, O);
      if (f >= 6 && f <= 30 && (F.hitMask & 1) && SHN_HELD_ST.has(O.st) && O.hp > 0) {
        if (O.st === 'hitstun' || O.y > -44) { setState(O, 'juggle'); O.stunT = 12; }
        O.y = lerp(O.y, -44, 0.3); O.vx = 0; O.vy = 0; O.grav = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
        if (O.anim !== 'airHit') playAnim(O, 'airHit');
      }
    },
    hits: [
      { f: 5, n: 4, seg: SHN_KICK_HIP, pad: 24, dmg: 26, stun: 44, bstun: 12, kb: [0, 0], stop: 4, h: 'low', fx: 'shnKick', sfx: 'shnSweep' },
      { f: 18, n: 3, seg: SHN_KICK_HIP, pad: 28, dmg: 30, stun: 34, bstun: 12, kb: [0, 0], stop: 5, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' },
      { f: 31, n: 4, seg: SHN_HEEL_HIP, pad: 30, dmg: 74, stun: 34, bstun: 16, kb: [1020, -280], akb: [1020, -300], wb: true, stop: 10, h: 'mid', fx: 'shnHuge', sfx: 'shnGong', big: 2 },
    ],
    ev: [[5, 'shnBannerSpin'], [31, 'shnBannerBurst']],
    cancel: ['X'], cw: [32, 48],
  },
});
