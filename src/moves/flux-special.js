// Flux: especiais (SN Semente, SF Raio de Coroa, SD Poço, SU Zênite, SB Convergência, HD Clarão, HB Espelho da Irmã,
// JS Sol Cadente, JSD Mergulho), o supremo X (Eclipse das Irmãs, desenho em fx/flux-cine.js) e a IA.
'use strict';

Object.assign(FLX_DEF.poses, flxPoses({
  // semente estelar: o Sol em miniatura desce à concha da mão junto ao quadril e sai na palma
  flxSeedW: { hip: [-8, -82], ln: -6, hd: 2, hF: [-4, 20], hB: [14, 4], fF: [30, 0], fB: [-40, 0], glow: 0.4 },
  flxSeed: { hip: [14, -78], ln: 16, hd: -10, hF: [62, -20], hB: [-24, 8], fF: [52, 0], fB: [-38, -2], glow: 1, aux: 0.3 },
  flxSeedEnd: { hip: [10, -80], ln: 10, hd: -8, hF: [50, -10], hB: [-18, 10], fF: [50, 0], fB: [-38, 0] },
  // raio de coroa: baixa o corpo e desliza com o manto aberto atrás
  flxCoronaW: { hip: [-6, -66], ln: 24, hd: -10, hF: [30, 12], hB: [-30, 6], fF: [34, 0], fB: [-44, 0], glow: 0.5, aux: 0.4 },
  flxCorona: { hip: [20, -62], ln: 40, hd: -18, hF: [52, 4], hB: [-46, -12], fF: [62, 0], fB: [-60, -14], glow: 1, aux: 1 },
  flxCoronaEnd: { hip: [16, -70], ln: 20, hd: -10, hF: [44, -6], hB: [-36, 0], fF: [58, 0], fB: [-40, 0], aux: 0.4 },
  // poço de luz: as mãos em concha no peito, depois erguem juntas o Sol até a meia altura
  flxWellW: { hip: [-4, -84], ln: 6, hd: 10, hF: [24, 8], hB: [20, 10], fF: [28, 0], fB: [-32, 0], glow: 0.5 },
  flxWell: { hip: [0, -90], ln: -2, hd: -14, hF: [46, -36], hB: [36, -30], fF: [30, 0], fB: [-30, 0], glow: 1 },
  // zênite: agacha e o braço da frente sobe reto, a mão aberta
  flxZenW: { hip: [-4, -62], ln: 16, hd: -4, hF: [22, 26], hB: [-18, 16], fF: [36, 0], fB: [-36, 0], glow: 0.4 },
  flxZen: { hip: [4, -92], ln: -6, hd: -26, hF: [18, -62], hB: [-26, 8], fF: [32, 0], fB: [-28, -6], glow: 1 },
  // convergência: abre os braços no máximo e fecha as mãos de uma vez (a gravidade colapsa)
  flxConvOpen: { hip: [-4, -86], ln: -6, hd: -10, hF: [48, -34], hB: [-46, -32], fF: [30, 0], fB: [-32, 0], glow: 0.6, aux: 0.6 },
  flxConvClose: { hip: [6, -82], ln: 10, hd: 4, hF: [32, -14], hB: [30, -12], fF: [34, 0], fB: [-32, 0], glow: 1, aux: 0.2 },
  // clarão da alvorada: braços cruzados no peito que se abrem para os dois lados
  flxPulseW: { hip: [-2, -78], ln: 8, hd: 12, hF: [12, -6], hB: [16, -8], fF: [32, 0], fB: [-34, 0], glow: 0.6 },
  flxPulse: { hip: [0, -90], ln: -4, hd: -12, hF: [56, -12], hB: [-56, -12], fF: [36, 0], fB: [-36, 0], glow: 1, aux: 1 },
  // espelho da irmã: a mão de trás no peito, a da frente de palma aberta (o espelho); estoura em luz
  flxMirror: { hip: [-6, -84], ln: -4, hd: 2, hF: [40, -24], hB: [10, -8], fF: [30, 0], fB: [-36, 0], glow: 0.5 },
  flxMirrorBurst: { hip: [14, -80], ln: 16, hd: -8, hF: [62, -16], hB: [30, -10], fF: [50, 0], fB: [-36, -2], glow: 1 },
  // no ar: o Sol cadente sai da palma para baixo; o mergulho da coroa cai reto
  flxAirThrowW: { hip: [0, -92], ln: -10, hd: 6, hF: [-10, -40], hB: [-24, -10], fF: [20, -38], fB: [-12, -24], glow: 0.5 },
  flxAirThrow: { hip: [0, -88], ln: 28, hd: -12, hF: [52, 30], hB: [-34, -16], fF: [18, -40], fB: [-16, -22], glow: 1 },
  flxDive: { hip: [0, -86], ln: 8, hd: 12, hF: [22, -36], hB: [-20, -38], fF: [14, -30], fB: [-14, -24], glow: 1 },
  flxDiveLand: { hip: [4, -56], ln: 24, hd: 4, hF: [44, 8], hB: [-40, 6], fF: [38, 0], fB: [-38, 0], glow: 0.6, aux: 0.8 },
  // supremo
  flxXCall: { hip: [0, -92], ln: -8, hd: -22, hF: [24, -60], hB: [-20, -58], fF: [22, 0], fB: [-22, 0], glow: 1, aux: 0.7 },
  flxBeam: { hip: [-2, -90], ln: 4, hd: -10, hF: [62, -24], hB: [-30, -40], fF: [28, 0], fB: [-30, 0], glow: 1, aux: 0.5 },
  flxXShape: { hip: [0, -92], ln: -4, hd: -18, hF: [40, -50], hB: [30, -54], fF: [20, 0], fB: [-20, 0], glow: 1, aux: 0.5 },
}));

// o supremo: o roteiro (quadros) e os danos
const FLX_X_LEN = 300, FLX_X_FINAL = 244, FLX_X_OPEN = 28, FLX_X_FINAL_DMG = 142;
const FLX_X_BEAMS = [[96, 18], [112, 18], [128, 20], [144, 20], [158, 22], [170, 22]];

Object.assign(MOVES.flux, {
  SN: {
    name: 'Semente Estelar', special: true, s: 12, a: 3, r: 18,
    desc: 'O Sol em miniatura desce à mão e sai num arco longo: quica no chão e nas paredes e acerta quem estiver no caminho; mais rápido, mais forte.',
    anim: [[0, 'ready'], [5, { p: 'flxSeedW', gh: 0.2 }, 'o'], [10, { p: 'flxSeedW', hF: [-8, 24] }, 'sine'], [12, { p: 'flxSeed', gh: 0.8 }, 'snap'], [16, 'flxSeed'], [24, 'flxSeedEnd', 'o'], [33, 'ready', 'sine']],
    vel: [[0, 0], [11, 60], [14, 0]],
    hits: [],
    ev: [[5, 'flxGatherFx'], [12, 'flxSeedFx']],
    script(M, F, O, f) { if (f === 12) flxLaunch(M, F, FLX_K_SEED, F.x + F.face * 50, F.y - 128, F.face * 760, -280); },
  },
  SF: {
    name: 'Raio de Coroa', special: true, s: 10, a: 8, r: 18,
    desc: 'Desliza rente ao chão envolta em chama de coroa, atravessando o espaço num raio; os Sóis que estiverem no caminho saem rebatidos em Sol Branco.',
    anim: [[0, 'ready'], [5, { p: 'flxCoronaW', gh: 0.3 }, 'o'], [10, { p: 'flxCorona', gh: 1 }, 'snap'], [18, { p: 'flxCorona', gh: 0.6 }], [26, { p: 'flxCoronaEnd', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [10, 1040], [17, 640], [21, 0]],
    hits: [{ f: 10, n: 8, seg: [FLX_BODY, FLX_ARM_F], pad: 30, dmg: 66, stun: 24, bstun: 15, kb: [520, -80], akb: [480, -380], stop: 8, h: 'mid', fx: 'flxFlare', sfx: 'flxFlare', big: 1, chip: 5 }],
    flxBat: [1250, -200],
    ev: [[5, 'flxGatherFx'], [10, 'flxCoronaFx']],
  },
  SD: {
    name: 'Poço de Luz', special: true, s: 14, a: 3, r: 18,
    desc: 'Ergue com as duas mãos um Sol que sobe até a meia altura à frente dela e fica parado no ar, queimando quem encostar; é a bola de bilhar esperando o chute.',
    anim: [[0, 'ready'], [6, { p: 'flxWellW', gh: 0.2 }, 'o'], [12, { p: 'flxWellW', hd: 14 }, 'sine'], [14, { p: 'flxWell', gh: 0.7 }, 'o'], [20, 'flxWell'], [26, { p: 'flxWell', gh: 0 }, 'sine'], [35, 'ready', 'sine']],
    hits: [],
    ev: [[6, 'flxGatherFx'], [14, 'flxWellFx']],
    script(M, F, O, f) { if (f === 14) flxLaunch(M, F, FLX_K_WELL, F.x + F.face * 42, F.y - 136, 0, 0, { goTo: [F.x + F.face * 150, -150, 14] }); },
  },
  SU: {
    name: 'Zênite', special: true, s: 10, a: 3, r: 20,
    desc: 'O braço sobe reto e um Sol dispara para o alto, acertando quem estiver pulando na frente; lá em cima ele para e paira, e depois cai devagar sobre o palco.',
    anim: [[0, 'ready'], [4, { p: 'flxZenW', gh: 0.2 }, 'o'], [10, { p: 'flxZen', gh: 0.9 }, 'snap'], [15, 'flxZen'], [24, { p: 'flxZen', gh: 0 }, 'sine'], [33, 'ready', 'sine']],
    vel: [[0, 0], [4, 120], [10, 0]],
    hits: [],
    ev: [[4, 'flxGatherFx'], [10, 'flxZenFx']],
    script(M, F, O, f) { if (f === 10) flxLaunch(M, F, FLX_K_ZEN, F.x + F.face * 34, F.y - 160, F.face * 140, -1250); },
  },
  SB: {
    name: 'Convergência Solar', special: true, s: 8, a: 4, r: 16, cd: 80,
    desc: 'Fecha as mãos e colapsa a gravidade: os Sóis em campo disparam uns contra os outros até se fundirem em Supernova; com um Sol só, ele volta para ela atravessando o rival.',
    anim: [[0, 'ready'], [4, { p: 'flxConvOpen', gh: 0.2 }, 'o'], [8, { p: 'flxConvClose', gh: 0.8 }, 'snap'], [12, 'flxConvClose'], [20, { p: 'flxConvClose', gh: 0 }, 'sine'], [28, 'ready', 'sine']],
    hits: [],
    ev: [[4, 'flxGatherFx'], [8, 'flxConvFx']],
    script(M, F, O, f) { if (f === 8) F.flxConv = FLX_SB_T; },
  },
  // clarão da alvorada: o pulso dos dois lados; os Sóis perto saem empurrados para fora
  HD: {
    name: 'Clarão da Alvorada', special: true, s: 9, a: 5, r: 18,
    desc: 'Cruza os braços e os abre num pulso de luz dos dois lados do corpo: afasta quem estiver colado e empurra para fora os Sóis perto dela, acesos em Sol Branco.',
    anim: [[0, 'ready'], [4, { p: 'flxPulseW', gh: 0.2 }, 'o'], [9, { p: 'flxPulse', gh: 1 }, 'snap'], [14, 'flxPulse'], [21, { p: 'flxPulse', gh: 0 }, 'o'], [32, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, box: [-120, -210, 240, 210], dmg: 42, stun: 22, bstun: 14, kb: [460, -220], akb: [420, -420], stop: 7, h: 'mid', fx: 'flxFlare', sfx: 'flxPulse', chip: 4 }],
    ev: [[4, 'flxGatherFx'], [9, 'flxPulseFx']],
    script(M, F, O, f) { if (f === 9) flxPulse(M, F, 240, 1050); },
  },
  // espelho da irmã: o reflexo de Ikra guarda o peito; projétil volta em ouro, golpe leva o contra-ataque
  HB: {
    name: 'Espelho da Irmã', special: true, s: 14, a: 4, r: 18,
    desc: 'O reflexo prateado de Ikra aparece diante do peito dela: devolve projétil com luz dourada e, se um golpe bater no espelho, ele estoura no atacante; sem nada, estoura sozinho.',
    reflect: [3, 14], reflectBox: [-10, -210, 150, 210],
    counter: [3, 12], counterStay: true, counterMove: 'HBX', counterInv: 12,
    anim: [[0, 'ready'], [3, { p: 'flxMirror', gh: 0.3 }, 'o'], [12, { p: 'flxMirror', hF: [42, -26] }, 'sine'], [14, { p: 'flxMirrorBurst', gh: 0.8 }, 'snap'], [18, 'flxMirrorBurst'], [26, { p: 'flxPalmEnd', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    hits: [{ f: 14, n: 4, box: [10, -200, 130, 200], dmg: 44, stun: 22, bstun: 14, kb: [520, -160], akb: [480, -400], stop: 8, h: 'mid', fx: 'flxMirror', sfx: 'flxMirror', chip: 4 }],
    ev: [[3, 'flxMirrorFx'], [14, 'flxMirrorBurstFx']],
  },
  // o contra-ataque do espelho (escondido): o vidro estoura em luz no atacante
  HBX: {
    name: 'Espelho que Estoura', special: true, hidden: true, s: 3, a: 4, r: 16,
    anim: [[0, 'flxMirror'], [3, { p: 'flxMirrorBurst', gh: 1 }, 'snap'], [7, 'flxMirrorBurst'], [14, { p: 'flxPalmEnd', gh: 0 }, 'o'], [22, 'ready', 'sine']],
    hits: [{ f: 3, n: 4, box: [-10, -210, 160, 210], dmg: 44, stun: 26, bstun: 14, kb: [560, -200], akb: [520, -420], stop: 9, h: 'mid', fx: 'flxMirror', sfx: 'flxMirror', unblock: true, chip: 4 }],
    ev: [[3, 'flxMirrorBurstFx']],
  },
  JS: {
    name: 'Sol Cadente', special: true, s: 7, a: 3, r: 16, air: true, landLag: 6,
    desc: 'No ar, leva a mão acima da cabeça e arremessa um Sol em diagonal para baixo; ele quica no chão e segue rolando em chama até perder a força.',
    anim: [[0, 'flxFall'], [3, { p: 'flxAirThrowW', gh: 0.3 }, 'o'], [7, { p: 'flxAirThrow', gh: 0.9 }, 'snap'], [11, 'flxAirThrow'], [26, { p: 'flxFall', gh: 0 }, 'sine']],
    hits: [],
    ev: [[3, 'flxGatherFx'], [7, 'flxSeedFx']],
    script(M, F, O, f) { if (f === 7) flxLaunch(M, F, FLX_K_FALL, F.x + F.face * 44, F.y - 100, F.face * 560, 640); },
  },
  JSD: {
    name: 'Mergulho da Coroa', special: true, s: 7, a: 24, r: 14, air: true, landEnds: true, landLag: 12,
    desc: 'Encolhe o corpo e cai reta como um raio de sol, a coroa acesa na frente; quem estiver embaixo é cravado no chão e a coroa estala em onda quando ela pousa.',
    anim: [[0, 'flxFall'], [4, { p: 'flxAirThrowW', gh: 0.4 }, 'o'], [7, { p: 'flxDive', gh: 1 }, 'snap'], [29, { p: 'flxDive', gh: 0.7 }], [35, { p: 'flxDiveLand', gh: 0 }, 'o'], [45, 'ready', 'sine']],
    impulse: [[7, 1650, 60]],
    hits: [{ f: 7, n: 24, seg: [FLX_BODY, FLX_LEG_HIP], pad: 28, dmg: 52, stun: 24, bstun: 14, kb: [240, 0], akb: [160, 720], gb: true, stop: 8, h: 'high', fx: 'flxFlare', sfx: 'flxDive', big: 1, chip: 4 }],
    ev: [[4, 'flxGatherFx'], [7, 'flxDiveFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'flxCrownWaveFx', mv: 'JSD' }); },
  },
  X: {
    name: 'Eclipse das Irmãs', super: true, special: true, freeze: 18, s: 16, a: 8, r: 24,
    desc: 'O céu escurece num cosmos e, do outro lado do rival, um espelho lunar se rasga: Ikra, a Irmã Prateada, aparece. Flux molda o Grande Sol, Ikra ergue a Lua Crescente, os feixes de ouro e prata prendem o rival em órbita e os dois astros se sobrepõem sobre ele num Eclipse Total que explode.',
    anim: [[0, 'ready'], [6, { p: 'flxXCall', gh: 0.3 }, 'o'], [16, { p: 'flxBeam', gh: 0.8 }, 'snap'], [24, 'flxBeam'], [34, { p: 'flxOffer', gh: 0 }, 'o'], [48, 'ready', 'sine']],
    hits: [{ f: 16, n: 8, box: [-40, -200, 300, 200], dmg: FLX_X_OPEN, stun: 40, bstun: 26, kb: [60, -200], stop: 10, h: 'mid', fx: 'flxFlare', sfx: 'flxChoir', chip: 24, g: 60, big: 2, cine: 'flxEclipse' }],
    ev: [[2, 'flxXCallFx'], [16, 'flxXBeamFx']],
  },
});

FLX_DEF.anims['cine.flxEclipse'] = {
  k: [
    [0, { p: 'flxBeam', gh: 0.4 }], [12, { p: 'flxXCall', sq: 0.97 }, 'o'], [24, { p: 'flxXCall', sq: 1 }, 'sine'],
    [50, { p: 'flxXShape', gh: 0.3 }, 'o'], [80, { p: 'flxXShape', hd: -22 }, 'sine'],
    // um feixe de ouro a cada batida
    ...FLX_X_BEAMS.flatMap(([f], k) => [[f - 6, { p: 'flxXShape', hd: -16 }, 'o'], [f, { p: 'flxBeam', hF: [62, -20 - (k % 2) * 8] }, 'snap']]),
    [190, { p: 'flxXShape', gh: 0.4 }, 'o'], [226, { p: 'flxConvOpen', hd: -20 }, 'sine'], [FLX_X_FINAL - 4, { p: 'flxConvClose', gh: 1 }, 'snap'],
    [FLX_X_FINAL + 6, { p: 'flxOpen', gh: 1 }, 'o'], [270, { p: 'flxCupped', gh: 0.3 }, 'sine'], [286, { p: 'flxBow', gh: 0 }, 'o'], [FLX_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.flxEclipse = {
  len: FLX_X_LEN, aAnim: 'cine.flxEclipse',
  vAnim: [[0, 'cineHit'], [30, 'flxOrbit'], [FLX_X_FINAL - 4, 'airHit']],
  setup(M, A, D) {
    flxInit(M, A);
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const cx = clamp(D.x, -lim + 250, lim - 250), ax = cx - f * 230;
    emit(M, 'flxXSetup', A, { target: D.slot, cx, side: f, ax, ix: cx + f * 230 });
    return {
      a: [[0, A.x, 0], [14, ax, -16, 'o'], [80, ax, -54, 'sine'], [FLX_X_FINAL + 8, ax, -54], [278, ax, 0, 'sine'], [FLX_X_LEN, ax, 0]],
      v: [[0, D.x, D.y], [30, cx, -110, 'o'], [80, cx, -170, 'sine'],
        ...FLX_X_BEAMS.map(([g], k) => [g, cx + f * (k % 2 ? -12 : 12), -172 - k * 3, 'o']),
        [200, cx, -184, 'sine'], [FLX_X_FINAL - 1, cx, -180, 'sine']],
    };
  },
  events: [
    [2, 'flxXDark'], [24, 'flxXMirror'], [50, 'flxXSun'], [64, 'flxXMoon'],
    ...FLX_X_BEAMS.map(([f], k) => [f - 4, 'flxXBeam', { k }]),
    ...FLX_X_BEAMS.map(([f, dmg], k) => [f, 'dmg', { dmg, fx: k % 2 ? 'flxSilver' : 'flxSun', sfx: k % 2 ? 'flxMoonHit' : 'flxSunHit', big: 0 }]),
    [190, 'flxXCollide'], [FLX_X_FINAL - 12, 'flxXEclipse'], [FLX_X_FINAL, 'flxXBurst'], [258, 'flxXFade'], [286, 'flxXSettle'],
  ],
  final: { f: FLX_X_FINAL, hit: { dmg: FLX_X_FINAL_DMG, stun: 44, kb: [820, -560], akb: [820, -600], wb: true, stop: 20, h: 'high', fx: 'flxXFinal', sfx: 'flxXFinal', big: 2 } },
  // a câmera fica no rival (entre as irmãs), larga o bastante para o espelho e os dois astros no céu
  cam: [[0, 'mid', 1.05], [20, 'victim', 0.76], [80, 'victim', 0.8], [176, 'victim', 0.76], [FLX_X_FINAL - 14, 'victim', 1.05], [FLX_X_FINAL, 'victim', 1.15],
    [264, 'mid', 0.86], [FLX_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// os Sóis acesos dela: quantos, quantos rápidos, se cercam o rival e onde a Fusão nasceria (fuseD)
function flxAiSuns(F, O) {
  const out = { n: 0, fast: 0, around: false, near: -1, nearD: 1e9, slowNear: -1, fuseD: 1e9 };
  if (!F.flxOn || !F.flxW) return out;
  const W = flxWorld(F), q = [0, 0];
  let left = 0, right = 0, cx = 0, cy = 0, m = 0;
  for (let b = 0; b < FLX_NB; b++) {
    if (!F.flxOn[b] || F.flxK[b] === FLX_K_REFL) continue;
    out.n++;
    flxAt(W, b, q);
    if (F.flxK[b] !== FLX_K_CALL) { cx += q[0]; cy += q[1]; m++; }
    const v = flxVel(W, b)[2];
    if (v >= FLX_DANGER_V) out.fast++;
    if (q[0] < O.x) left++; else right++;
    const d = Math.abs(q[0] - F.x) + Math.abs(q[1] + 90) * 0.6;
    if (d < out.nearD) { out.nearD = d; out.near = b; }
    if (v < 300 && Math.abs(q[0] - F.x) < 130 && q[1] > -220 && (q[0] - F.x) * F.face > 0) out.slowNear = b;
  }
  out.around = left > 0 && right > 0 && Math.abs(O.x - F.x) < 640;
  // a Fusão nasce no centro dos Sóis: a distância dele ao rival daqui a ~0,4 s (o preparo e o voo da Convergência)
  if (m >= 2) { const dx = cx / m - O.x - (O.vx || 0) * 0.4, dy = cy / m - O.y + 90; out.fuseD = Math.sqrt(dx * dx + dy * dy); }
  return out;
}
// a vontade de usar os Sóis (probabilidade por quadro livre), medida no equilíbrio (out/multigods/flux/equilibrio.mjs)
const FLX_AI = { plant: 0.035, sd: 0.03, su: 0.1, conv: 0.3, conv2: 0.12, bat: 0.45, pulse: 0.05, js: 0.03, low: 1.6 };
// Planta Sóis de longe; rebate o Sol parado no rival; a Convergência quando a Fusão o pega; Zênite contra quem pula;
// Clarão quando o rival cola com Sóis perto
function flxAiHook(AI, M, F, O, dist) {
  if (!F.flxOn || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), S = flxAiSuns(F, O), sbReady = !(F.cd && F.cd.SB > 0);
  const k = (AI.cfg && AI.cfg.level) <= 5 ? FLX_AI.low : 1; // até o nível 5 ela planta mais (a zona é a defesa dela)
  if (F.meter >= 100 && dist < 260 && R() < 0.06) return IN.SUPER;
  // a assinatura: a Convergência quando a Fusão vai nascer em cima do rival; com o rival entre os Sóis, às vezes antes
  if (S.n >= 2 && sbReady && S.fuseD < 130 && R() < FLX_AI.conv) return aiPress(AI, F, 'SB');
  if (S.n >= 2 && sbReady && S.around && S.fuseD < 260 && R() < FLX_AI.conv2) return aiPress(AI, F, 'SB');
  // bilhar: um Sol parado à frente dela e o rival na linha
  if (S.slowNear >= 0 && dist < 560 && R() < FLX_AI.bat) {
    if (dist > 230) return aiPress(AI, F, 'H');
    return aiPress(AI, F, 'K');
  }
  // zênite contra quem pula
  if (O.y < -80 && O.vy < 400 && dist > 90 && dist < 420 && R() < FLX_AI.su) return aiPress(AI, F, 'SU');
  // clarão: rival colado com Sóis perto
  if (dist < 120 && S.n && S.nearD < 200 && R() < FLX_AI.pulse) { AI.plan = [{ bits: IN.HEAVY | IN.DOWN, n: 2 }]; return IN.HEAVY | IN.DOWN; }
  // plantar: um Sol de cada vez a meia e longa distância
  if (S.n < 2 && dist > 260 && dist < 700 && O.y >= -2 && R() < FLX_AI.plant * k) return aiPress(AI, F, 'SN');
  if (S.n < 2 && dist > 200 && dist < 520 && R() < FLX_AI.sd * k) return aiPress(AI, F, 'SD');
  if (F.y < -80 && S.n < 3 && dist > 160 && dist < 520 && R() < FLX_AI.js) return aiPress(AI, F, 'JS');
  return undefined;
}

AI_PLUS.flux = {
  plan: 'zoner', range: 150, keep: 300,
  poke: ['L1', 'LF', 'K', 'KD', 'LD'], far: ['SN', 'SD'], mid: ['SN', 'SU', 'HF', 'SF'], approach: ['HF', 'SF', 'LF', 'KF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK'], ['K', 'HF'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['KB', 'KB2', 'KCB'], ['HF'], ['L1', 'L2', 'H'], ['LF', 'LF2', 'LCF']],
  aiHook: flxAiHook,
};
