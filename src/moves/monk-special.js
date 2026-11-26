// Monge da Gravidade — especiais, ↓ e ← pesado, os especiais no ar, o supremo e a IA. Nada é atirado: o que alcança
// longe é o Ferro do Templo na ponta do mala (a junta `sigil`, pl/pa da pose).
//   especial      Ferro em Arco         solta a ponta do mala e o ferro sobe num arco de baixo para cima (230)
//   → especial    Muralha que Anda      ombro e costas (kao) avançando 160, dois acertos
//   ↓ especial    Calço                 bate a palma no pé da frente do rival: ele não sai do chão (recarga 240)
//   ↑ especial    Colher o Tornozelo    antiaéreo: a mão fecha no tornozelo de quem está no ar e o traz para baixo
//   ← especial    Balança Vazia         recua meio passo e o ferro varre em arco horizontal; puxa para 80 (recarga 180)
//   ↓ pesado      Assentar              pisão de zhenjiao: anel rente ao chão dos dois lados
//   ← pesado      Quadril que Gira      agarrão: o rival passa por cima do quadril; cobra o Prumo como dano
//   no ar         Peso Parado           fica imóvel no ar como pedra que não cai e o mala varre à frente
//   no ar ↓       Telha que Escorrega   desce em diagonal e planta quem pegar no pouso
//   supremo       O Mundo Fora do Prumo CINE.grvWorld
'use strict';

const GRV_SHIM_CD = 240, GRV_SWING_CD = 180;
const GRV_X_OPEN = 10;              // o acerto de abertura (a tabela da ficha soma 276 sem ele; com ele, 286)

Object.assign(GRV_DEF.poses, grvPoses({
  // ferro em arco: o ferro pende atrás, desce rente e sobe pela frente até o alto
  grvArcW: { hip: [-8, -62], ln: 0, hd: 8, hF: [22, 36], hB: [16, 24], fF: [42, 0], fB: [-46, 0], pl: 40, pa: 120 },
  grvArcLow: { hip: [4, -64], ln: 2, hd: 6, hF: [50, 26], hB: [-6, 26], fF: [50, 0], fB: [-44, 0], pl: 100, pa: 44, glow: 0.3 },
  grvArc: { hip: [14, -68], ln: 2, hd: -2, hF: [56, -6], hB: [-18, 26], fF: [56, 0], fB: [-40, 0], pl: 104, pa: -16, glow: 0.6 },
  grvArcHigh: { hip: [12, -70], ln: -2, hd: -10, hF: [42, -36], hB: [-20, 22], fF: [56, 0], fB: [-40, 0], pl: 100, pa: -78, glow: 0.4 },
  grvArcEnd: { hip: [8, -68], ln: 0, hd: 2, hF: [36, 6], hB: [-10, 26], fF: [52, 0], fB: [-40, 0], pl: 50, pa: 100 },
  // muralha que anda: o ombro na frente, depois as costas (kao), sempre a prumo
  grvWallW: { hip: [-10, -64], ln: -6, hd: 10, hF: [6, 30], hB: [-10, 26], fF: [40, 0], fB: [-48, 0] },
  grvWall: { hip: [26, -62], ln: 6, hd: 8, hF: [2, 32], hB: [-30, 22], fF: [66, 0], fB: [-38, -2], glow: 0.6 },
  grvWallBack: { hip: [24, -60], ln: -8, hd: 12, hF: [-22, 26], hB: [14, 24], fF: [58, 0], fB: [-42, 0], glow: 0.8 },
  // calço: agacha e a palma bate rente ao chão, no pé da frente do rival
  grvShimW: { hip: [-4, -50], ln: 10, hd: 10, hF: [30, 30], hB: [10, 36], fF: [42, 0], fB: [-42, 0] },
  grvShim: { hip: [-8, -30], ln: 6, hd: 18, hF: [56, 30], hB: [-10, 40], fF: [60, 0], fB: [-40, 0], glow: 0.3 },
  // colher o tornozelo: sobe curto, a mão aberta lá em cima; depois puxa para baixo
  grvReachW: { hip: [0, -50], ln: 4, hd: 6, hF: [26, 30], hB: [16, 34], fF: [42, 0], fB: [-42, 0] },
  grvReach: { hip: [6, -94], ln: -10, hd: -26, hF: [36, -56], hB: [20, -40], fF: [22, -26], fB: [-14, -12], glow: 0.5 },
  grvPull: { hip: [0, -90], ln: 10, hd: 12, hF: [32, 30], hB: [12, 22], fF: [18, -20], fB: [-14, -10] },
  // balança vazia: recua e o ferro varre deitado, de trás para a frente
  grvSwingW: { hip: [-16, -66], ln: -2, hd: 8, hF: [-8, 20], hB: [14, 26], fF: [34, 0], fB: [-50, 0], pl: 70, pa: 170 },
  grvSwing: { hip: [-10, -64], ln: 2, hd: 2, hF: [52, 4], hB: [-20, 22], fF: [40, 0], fB: [-50, 0], pl: 150, pa: 8, glow: 0.6 },
  grvSwingEnd: { hip: [-8, -66], ln: 0, hd: 4, hF: [32, -12], hB: [-16, 24], fF: [40, 0], fB: [-48, 0], pl: 80, pa: -60 },
  // quadril que gira: pega pelo cinto, gira no lugar e o rival passa por cima do quadril
  grvGrabW: { hip: [-2, -68], ln: 0, hd: 6, hF: [42, 8], hB: [32, 16], fF: [44, 0], fB: [-42, 0] },
  grvGrab: { hip: [6, -64], ln: 4, hd: 4, hF: [56, 2], hB: [48, 10], fF: [48, 0], fB: [-42, 0] },
  grvHipTurn: { hip: [0, -58], ln: -8, hd: -6, hF: [22, -30], hB: [-26, -20], fF: [44, 0], fB: [-44, 0], glow: 0.4 },
  grvHipEnd: { hip: [4, -62], ln: 6, hd: 10, hF: [40, 20], hB: [-24, 24], fF: [46, 0], fB: [-44, 0] },
  // peso parado: no ar, encolhido e imóvel; o mala sai varrendo à frente
  grvHangW: { hip: [0, -90], ln: 2, hd: 6, hF: [16, 20], hB: [10, 26], fF: [22, -48], fB: [-6, -42], pl: 60, pa: 150 },
  grvHang: { hip: [0, -90], ln: 4, hd: 8, hF: [50, 14], hB: [10, 26], fF: [22, -48], fB: [-6, -42], pl: 110, pa: 36, glow: 0.5 },
  grvHangEnd: { hip: [0, -90], ln: 2, hd: 6, hF: [40, -14], hB: [10, 24], fF: [22, -44], fB: [-6, -40], pl: 90, pa: -50 },
  // telha que escorrega: deitado para trás, os pés na frente, a saia aberta
  grvTileW: { hip: [0, -92], ln: -6, hd: 8, hF: [30, -10], hB: [-26, -6], fF: [24, -40], fB: [-8, -26] },
  grvTile: { hip: [0, -78], ln: -26, hd: 18, hF: [30, -22], hB: [-34, -18], fF: [62, -8], fB: [26, -2], glow: 0.3 },
  // supremo: crava o ferro no chão à frente
  grvXPlant: { hip: [10, -54], ln: 8, hd: 10, hF: [56, 30], hB: [-20, 28], fF: [52, 0], fB: [-44, 0], pl: 96, pa: 70, glow: 1 },
  grvXPalm: { hip: [16, -64], ln: 4, hd: 2, hF: [62, -10], hB: [-16, 30], fF: [58, 0], fB: [-38, 0], glow: 1 },
  grvXIron: { hip: [0, -66], ln: -6, hd: -14, hF: [40, -40], hB: [-10, 24], fF: [46, 0], fB: [-44, 0], pl: 120, pa: -96, glow: 1 },
}));

// colher o tornozelo: a mão fechou — o rival vem para junto dele e desce com 1400
function grvAnkleHit(M, A, D) {
  if (D.hp <= 0 || D.y > -30) return;
  D.x = clamp(A.x + A.face * 44, -grvLim(), grvLim());
  D.vx = 0; D.vy = 1400; D.gb = true;
  emit(M, 'grvAnkle', A, { target: D.slot });
}
// calço: pegou — o pé dele fica calçado e o tronco vai para trás: os dois corpos se afastam já no quadro do toque
function grvShimHit(M, A, D) {
  if (D.hp <= 0 || D.y < -2) return;
  grvSpace(A, D, 100, 1);
  if (D.anim === 'hitLow') playAnim(D, 'hitHigh');
}
// quadril que gira: pegou — o rival fica preso (grabbed) e o monge não sai do lugar
function grvGrabHit(M, A, D) {
  if (D.hp <= 0) return;
  setState(D, 'grabbed');
  D.vx = 0; D.vy = 0; D.grvBy = A.slot; D.noPush = 1;
  playAnim(D, 'cineHeld');
  emit(M, 'grvGrab', A, { target: D.slot });
}
function grvHipScript(M, F, O, f) {
  // não pegou: o arremesso não sai
  if (f === 12 && !(F.hitMask & 1)) F.hitMask |= 2;
  if (f < 12 || f > 30 || O.st !== 'grabbed' || O.grvBy !== F.slot) return;
  // por cima do quadril: meia volta em arco, da frente para trás dele
  const u = Ease.io((f - 11) / 19), a = Math.PI * u;
  O.x = clamp(F.x + F.face * 62 * Math.cos(a), -grvLim(), grvLim());
  O.y = -10 - Math.sin(a) * 126;
  O.vx = 0; O.vy = 0; O.noPush = 1; O.face = -F.face * (u < 0.5 ? 1 : -1);
  if (f === 30) O.noPush = 0;
}
// peso parado: imóvel no ar (a gravidade é anulada quadro a quadro)
function grvHangScript(M, F, O, f) {
  if (f >= 4 && f <= 16) { F.vx = 0; F.vy = -statsOf(F).gravity * F.grav * DT; }
}
// telha que escorrega: quem é pego desce junto, rente aos pés dele
function grvTileScript(M, F, O, f) {
  if (f < 6 || !(F.hitMask & 1) || O.st !== 'juggle' || O.hp <= 0) return;
  O.x = clamp(F.x + F.face * 58, -grvLim(), grvLim()); O.y = Math.min(-2, F.y - 4);
  O.vx = F.vx; O.vy = Math.max(O.vy, F.vy); O.noPush = 1;
}

Object.assign(MOVES.monk, {
  SN: {
    name: 'Ferro em Arco', s: 10, a: 4, r: 20, special: true,
    desc: 'Solta a ponta do mala e o Ferro do Templo sobe num arco de baixo para cima, alcance 230. Tira muito do prumo do rival.',
    anim: [[0, 'ready'], [5, { p: 'grvArcW', gh: 0.1 }, 'o'], [8, { p: 'grvArcLow', gh: 0.3 }, 'i2'], [10, { p: 'grvArc', gh: 0.8 }, 'snap'], [13, { p: 'grvArcHigh', gh: 0.5 }, 'o'], [22, { p: 'grvArcEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [8, 120], [11, 0]],
    hits: [{ f: 10, n: 4, seg: GRV_IRON, pad: 30, dmg: 48, stun: 24, bstun: 14, kb: [300, -240], akb: [280, -380], stop: 8, h: 'mid', fx: 'grvIron', sfx: 'grvIron', big: 1, grv: 22, chip: 3 }],
    ev: [[5, 'grvCordFx'], [10, 'grvArcFx']],
    cancel: ['X'], cw: [10, 26],
  },
  SF: {
    name: 'Muralha que Anda', s: 9, a: 15, r: 16, special: true,
    desc: 'Ombro e costas (kao) avançando 160, a prumo como uma muralha que anda: dois acertos, o segundo de costas.',
    anim: [
      [0, 'ready'], [5, { p: 'grvWallW', gh: 0.2 }, 'o'], [9, { p: 'grvWall', gh: 0.8 }, 'snap'], [14, { p: 'grvWall', gh: 0.6 }], [17, { p: 'grvWallBack', turn: 0.7, gh: 0.6 }, 'i2'],
      [19, { p: 'grvWallBack', turn: 0.85, gh: 1 }, 'snap'], [24, { p: 'grvWallBack', turn: 0.9, gh: 0.4 }], [32, { p: 'grvRoot', turn: 2, gh: 0 }, 'o'], [40, { p: 'ready', turn: 2 }, 'sine'],
    ],
    vel: [[0, 0], [8, 0], [9, 900], [18, 700], [26, 0]],
    hits: [
      { f: 9, n: 7, seg: GRV_BODY, pad: 28, dmg: 24, stun: 26, bstun: 12, kb: [160, 0], stop: 5, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', grv: 10 },
      { f: 19, n: 5, box: [-10, -175, 130, 175], dmg: 44, stun: 28, bstun: 15, kb: [600, -140], akb: [560, -320], stop: 9, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 1, grv: 18, chip: 4 },
    ],
    ev: [[5, 'grvStepFx'], [9, 'grvShoulderFx'], [19, 'grvKaoFx']],
    cancel: ['X'], cw: [12, 30],
  },
  SD: {
    name: 'Calço', s: 9, a: 4, r: 21, special: true, cd: GRV_SHIM_CD,
    desc: 'Agacha e bate a palma no pé da frente do rival, como quem calça uma porta: baixo, tira o prumo e o pé pesa — ele não sai do chão por 60 a 120 quadros. Bloqueado, só cansa a guarda. Recarga longa.',
    anim: [[0, 'ready'], [5, { p: 'grvShimW', gh: 0.2 }, 'o'], [9, { p: 'grvShim', gh: 0.6, sq: 0.92 }, 'snap'], [13, { p: 'grvShim', sq: 1 }], [22, 'grvShimW', 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [5, 150], [10, 0]],
    hits: [{ f: 9, n: 4, box: [20, -56, 90, 56], dmg: 30, stun: 22, bstun: 12, kb: [90, 0], g: 30, stop: 7, h: 'low', fx: 'grvShim', sfx: 'grvShim', grv: 11.2, grvShim: true, onHit: grvShimHit }],
    // depois do toque, os dois corpos ficam a 108 (a palma no pé dele, as cabeças longe) e o rival, com o pé calçado,
    // joga o tronco para trás em vez de dobrar por cima do monge
    script(M, F, O, f) {
      if (f < 9 || f > 20 || !(F.hitMask & 1) || O.y < -2 || O.hp <= 0) return;
      grvSpace(F, O, 108, 0.4);
      if (O.st === 'hitstun' && O.anim === 'hitLow') playAnim(O, 'hitHigh');
    },
    ev: [[9, 'grvShimFx']],
    cancel: ['X'], cw: [9, 24],
  },
  SU: {
    name: 'Colher o Tornozelo', s: 5, a: 7, r: 18, special: true, landEnds: true, landLag: 8,
    desc: 'Antiaéreo: um salto curto e a mão fecha no tornozelo de quem está no ar (invulnerável no começo). O rival vem para junto dele e desce de uma vez; quica no chão.',
    anim: [[0, 'ready'], [3, { p: 'grvReachW', gh: 0.2 }, 'o'], [5, { p: 'grvReach', gh: 0.9 }, 'snap'], [12, { p: 'grvReach', gh: 0.4 }], [18, { p: 'grvPull', gh: 0.2 }, 'o'], [30, 'grvFall', 'sine']],
    inv: [1, 5],
    impulse: [[5, -880, 60]],
    hits: [{ f: 5, n: 7, box: [-10, -300, 130, 230], dmg: 60, stun: 30, bstun: 14, kb: [80, -520], akb: [0, 1400], gb: true, stop: 9, h: 'mid', fx: 'grvHeavy', sfx: 'grvHeavy', big: 1, grv: 18, onHit: grvAnkleHit }],
    ev: [[3, 'grvSinkFx'], [5, 'grvReachFx']],
    cancel: ['X'], cw: [6, 24],
  },
  SB: {
    name: 'Balança Vazia', s: 10, a: 4, r: 20, special: true, cd: GRV_SWING_CD,
    desc: 'Recua meio passo e o Ferro do Templo varre em arco deitado (220): quem estava na ponta é puxado para perto dele. Recarga.',
    anim: [[0, 'ready'], [3, { p: 'grvSwingW', gh: 0.2 }, 'o'], [8, { p: 'grvSwingW', hF: [-14, 16] }, 'sine'], [10, { p: 'grvSwing', gh: 0.9 }, 'snap'], [14, { p: 'grvSwing', gh: 0.4 }], [22, { p: 'grvSwingEnd', gh: 0 }, 'o'], [34, 'ready', 'sine']],
    vel: [[0, 0], [2, -360], [8, -60], [10, 0]],
    hits: [{ f: 10, n: 4, seg: GRV_IRON, pad: 30, dmg: 50, stun: 26, bstun: 14, kb: [0, 0], pullTo: 80, stop: 8, h: 'mid', fx: 'grvIron', sfx: 'grvIron', big: 1, grv: 26, chip: 3 }],
    ev: [[3, 'grvCordFx'], [10, 'grvSwingFx']],
    cancel: ['X'], cw: [10, 26],
  },
  // ↓ pesado: o pisão de zhenjiao — o chão inteiro assenta, dos dois lados
  HD: {
    name: 'Assentar', s: 12, a: 3, r: 22,
    desc: 'Pisão de zhenjiao: o pé de trás bate e um anel rente ao chão corre 170 para os dois lados. Baixo. Contra quem está fora do prumo, a guarda sofre o dobro.',
    anim: [[0, 'ready'], [6, { p: 'grvStompW', gh: 0.2 }, 'o'], [10, { p: 'grvStompW', hip: [-4, -86] }, 'sine'], [12, { p: 'grvStomp', gh: 0.6, sq: 0.86 }, 'snap'], [16, { p: 'grvStomp', sq: 1 }, 'o'], [26, 'grvStomp'], [37, 'ready', 'sine']],
    hits: [{ f: 12, n: 3, box: [-170, -48, 340, 48], dmg: 60, stun: 24, bstun: 14, kb: [240, 0], g: 30, stop: 8, h: 'low', fx: 'grvStomp', sfx: 'grvStomp', big: 1, grv: 24 }],
    ev: [[6, 'grvGatherFx'], [12, 'grvStompFx']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // ← pesado: o agarrão — ele não sai do lugar; o rival passa por cima do quadril e cai do outro lado
  HB: {
    name: 'Quadril que Gira', s: 8, a: 4, r: 30, multi: true,
    desc: 'Agarrão: pega pelo cinto e gira o quadril sem sair do lugar; o rival passa por cima dele e cai do outro lado. Cobra o Prumo como dano (70 a 110) e o zera.',
    anim: [
      [0, 'ready'], [4, { p: 'grvGrabW', gh: 0.2 }, 'o'], [8, { p: 'grvGrab', gh: 0.5 }, 'snap'], [12, { p: 'grvGrab', hip: [2, -62] }], [18, { p: 'grvHipTurn', turn: 0.35, gh: 0.6 }, 'io'],
      [26, { p: 'grvHipTurn', turn: 0.75, gh: 0.8 }, 'io'], [31, { p: 'grvHipEnd', turn: 1, gh: 0.4, sq: 0.9 }, 'snap'], [36, { p: 'grvHipEnd', turn: 1, sq: 1 }, 'o'], [42, { p: 'ready', turn: 1 }, 'sine'],
    ],
    hits: [
      { f: 8, n: 4, box: [16, -160, 74, 160], grab: true, unblock: true, dmg: 10, stun: 60, kb: [0, 0], stop: 6, h: 'mid', fx: 'grvPalm', sfx: 'grvThrow', grv: 0, grvNoTombo: true, onHit: grvGrabHit },
      { f: 31, n: 3, box: [-160, -190, 160, 190], unblock: true, dmg: 60, stun: 30, kb: [460, -420], akb: [460, -420], kd: true, stop: 11, h: 'mid', fx: 'grvTake', sfx: 'grvTopBack', big: 1, grvTake: true },
    ],
    script: grvHipScript,
    ev: [[8, 'grvGrabFx'], [18, 'grvHipFx'], [31, 'grvThrowFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Peso Parado', s: 6, a: 10, r: 16, air: true, special: true, landEnds: true, landLag: 8,
    desc: 'No ar, fica imóvel como pedra que não cai e o mala varre à frente na altura dele (170).',
    anim: [[0, 'grvFall'], [3, { p: 'grvHangW', gh: 0.2 }, 'o'], [7, { p: 'grvHang', gh: 0.8 }, 'snap'], [12, { p: 'grvHangEnd', gh: 0.4 }, 'o'], [20, { p: 'grvHangEnd', pl: 40, pa: 100, gh: 0 }, 'sine'], [32, 'grvFall', 'sine']],
    script: grvHangScript,
    hits: [{ f: 7, n: 6, seg: GRV_IRON, pad: 28, dmg: 44, stun: 22, bstun: 13, kb: [260, -150], akb: [260, -300], stop: 7, h: 'high', fx: 'grvIron', sfx: 'grvIron', big: 1, grv: 16 }],
    ev: [[3, 'grvHangFx'], [7, 'grvArcFx']],
  },
  JSD: {
    name: 'Telha que Escorrega', s: 6, a: 18, r: 12, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Desce em diagonal de 45° à frente com a saia aberta, como telha deslizando do telhado; quem é pego desce junto e é plantado no pouso.',
    anim: [[0, 'grvFall'], [3, { p: 'grvTileW', gh: 0.3 }, 'o'], [6, { p: 'grvTile', gh: 0.9 }, 'snap'], [24, { p: 'grvTile', gh: 0.5 }], [36, { p: 'grvFall', gh: 0 }, 'sine']],
    impulse: [[6, 900, 900]],
    script: grvTileScript,
    hits: [{ f: 6, n: 18, seg: [GRV_LEG_HIP, GRV_HEEL_HIP], pad: 28, dmg: 50, stun: 26, bstun: 14, kb: [200, -200], akb: [100, 1000], gb: true, stop: 7, h: 'high', fx: 'grvHeavy', sfx: 'grvHeavy', big: 1, grv: 20, chip: 3 }],
    ev: [[3, 'grvSkirtFx'], [6, 'grvTileFx']],
    onLand(M, F) { emit(M, 'mvfx', F, { name: 'grvTileLandFx', o: { r: 90 }, mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'O Mundo Fora do Prumo', super: true, special: true, freeze: 20,
    desc: 'Crava o Ferro do Templo no chão e gira o mala como manivela: o “baixo” do rival muda quatro vezes — a parede de trás, a diagonal até a palma dele, a outra parede por cima do ferro — e volta ao chão, triplicado, no pisão final.',
    s: 14, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'grvArcW', gh: 0.3, glow: 1 }, 'o'], [12, { p: 'grvArcLow', gh: 0.6, glow: 1 }, 'i2'], [14, { p: 'grvXPlant', gh: 1 }, 'snap'], [22, { p: 'grvXPlant', gh: 0.6 }], [32, { p: 'grvArcEnd', gh: 0 }, 'o'], [46, 'ready', 'sine']],
    vel: [[0, 0], [10, 260], [15, 0]],
    hits: [{ f: 14, n: 8, box: [0, -180, 210, 180], dmg: GRV_X_OPEN, stun: 40, bstun: 26, kb: [60, -120], stop: 10, h: 'mid', fx: 'grvIron', sfx: 'grvXNail', chip: 24, g: 60, big: 2, cine: 'grvWorld' }],
    ev: [[2, 'grvXCall'], [14, 'grvArcFx']],
  },
});

// ---------- cinemática do supremo: O Mundo Fora do Prumo ----------
// O "baixo" do rival muda quatro vezes (de lado ou na diagonal, nunca para cima). Os danos da ficha: 28 na parede de
// trás (52), 32 na palma (96), 36 no ferro de passagem (128), 40 na outra parede (150) e o final (200). Com a abertura
// de 10, o total é 286 (a ficha soma 276 sem a abertura); mais 0,5 × o Prumo que havia, até 50, logo antes do final.
const GRV_X_LEN = 300, GRV_X_FINAL = 200, GRV_X_FINAL_DMG = 140;
// as paredes da cena ficam 120 para dentro do limite do palco: o rival bate nelas sem sair do quadro
const GRV_X_WALL_IN = 120;
const GRV_X_HITS = [[52, 28, 'grvHeavy', 'grvXTurn'], [96, 32, 'grvPalm', 'grvPalm'], [128, 36, 'grvIron', 'grvIron'], [150, 40, 'grvHeavy', 'grvXCross']];

GRV_DEF.anims['cine.grvWorld'] = {
  k: [
    // crava o ferro no chão com um clangor e assenta em cavalo
    [0, { p: 'grvXPlant', gh: 0.6 }], [10, { p: 'grvXPlant', sq: 0.9 }, 'snap'], [20, { p: 'grvXPlant', sq: 1 }, 'o'],
    // gira o mala como manivela (o ferro preso no chão; a mão faz a volta)
    [26, { p: 'grvCrank', pa: -40 }, 'o'], [34, { p: 'grvCrank', hF: [36, 8], pa: 40 }, 'sine'], [42, { p: 'grvCrank', hF: [44, -20], pa: -40 }, 'sine'],
    [52, { p: 'grvCrank', hF: [36, 8], pa: 40 }, 'sine'], [64, { p: 'grvCrank', hF: [44, -20], pa: -40 }, 'sine'],
    // a diagonal: o rival desce a rampa e encontra a palma
    [84, { p: 'grvPalmW', gh: 0.3 }, 'o'], [96, { p: 'grvXPalm', gh: 1 }, 'snap'], [104, { p: 'grvXPalm', gh: 0.4 }],
    // a outra parede: o rival passa por cima e o ferro sobe de passagem
    [118, { p: 'grvArcLow', gh: 0.3, glow: 1 }, 'o'], [128, { p: 'grvXIron', gh: 1 }, 'snap'], [140, { p: 'grvXIron', gh: 0.4 }],
    // o baixo volta ao chão: cavalo baixo esperando
    [156, { p: 'grvCrouch', gh: 0 }, 'o'], [176, { p: 'grvStompW', gh: 0.2 }, 'o'], [196, { p: 'grvStompW', hip: [-4, -86] }, 'sine'],
    [GRV_X_FINAL, { p: 'grvStomp', gh: 1, sq: 0.82, glow: 1 }, 'snap'], [GRV_X_FINAL + 10, { p: 'grvStomp', sq: 1 }, 'o'],
    // o ferro volta à ponta do mala, ele assenta e a saia pesada balança e para
    [236, { p: 'grvReady', pl: 50, pa: 100 }, 'o'], [262, { p: 'grvBow', aux: 1 }, 'sine'], [286, { p: 'grvReady', aux: 1 }, 'sine'], [GRV_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.grvWorld = {
  len: GRV_X_LEN, aAnim: 'cine.grvWorld',
  vAnim: [[0, 'cineHit'], [24, 'grvSideFall'], [52, 'wallSplat'], [70, 'grvSideFall'], [96, 'cineHit'], [110, 'grvSideFall'], [128, 'cineSpin'], [150, 'wallSplat'], [160, 'airHit'], [176, 'grvTopFront']],
  setup(M, A, D) {
    grvInit(M, D);
    const f = A.face, lim = grvLim();
    const cx = clamp(D.x, -lim + 320, lim - 320), ax = cx - f * 110;
    const wallB = f * (lim - GRV_X_WALL_IN), wallF = -f * (lim - GRV_X_WALL_IN); // a parede de trás do rival e a do lado do monge
    A.grvXBonus = Math.min(50, Math.round(0.5 * (D.grvPrumo || 0)));
    emit(M, 'grvXSetup', A, { target: D.slot, cx, ax, side: f, bonus: A.grvXBonus });
    return {
      a: [[0, A.x, 0], [12, ax, 0, 'o'], [GRV_X_LEN, ax, 0]],
      v: [
        [0, D.x, D.y], [20, ax + f * 150, -30, 'o'],
        // o baixo vira a parede de trás: cai de lado pelo palco e bate nela
        [24, ax + f * 160, -60, 'sine'], [52, wallB, -120, 'i2'], [68, wallB, -150, 'sine'],
        // a diagonal do canto alto até o pé do monge
        [78, wallB - f * 30, -460, 'o'], [96, ax + f * 76, -40, 'i2'], [108, ax + f * 84, -60, 'sine'],
        // a outra parede: cruza por cima dele e bate do outro lado
        [128, ax, -240, 'i'], [150, wallF, -160, 'o'], [160, wallF + f * 20, -200, 'sine'],
        // o baixo volta ao chão, triplicado: sobe alto e despenca diante dele
        // cai a 130 dele (diante do pisão, fora do corpo dele: levanta-se ali, não dentro do monge)
        [176, ax + f * 130, -600, 'o'], [GRV_X_FINAL - 1, ax + f * 130, -10, 'i2'],
      ],
    };
  },
  events: [
    [1, 'grvXNail'], [24, 'grvXTurn'], [70, 'grvXDiag'], [110, 'grvXCross'], [170, 'grvXDrop'], [GRV_X_FINAL, 'grvXCrash'], [230, 'grvXSettle'],
    ...GRV_X_HITS.map(([f, dmg, fx, sfx]) => [f, 'dmg', { dmg, fx, sfx, big: 1 }]),
  ],
  // o Prumo que havia vira dano logo antes do final; no fim o Prumo dele vai a 0
  step(M, A, D, f) {
    if (f === GRV_X_FINAL - 1 && A.grvXBonus > 0 && D.hp > 1) {
      const b = Math.min(A.grvXBonus, D.hp - 1);
      D.hp -= b; D.comboDmg += b;
      emit(M, 'grvXBonus', A, { target: D.slot, dmg: b, px: D.x, py: D.y - 110 });
    }
    if (f === 230) { grvInit(M, D); grvSet(M, D, 0, 'super'); D.grvRest = 0; A.grvXBonus = 0; }
  },
  final: { f: GRV_X_FINAL, hit: { dmg: GRV_X_FINAL_DMG, stun: 44, kb: [140, 900], akb: [140, 1100], gb: true, stop: 20, h: 'high', fx: 'grvXHit', sfx: 'grvXCrash', big: 2 } },
  // as paredes e o alto vão com o rival ('victim'); a palma e o ferro de passagem enquadram os dois ('mid')
  cam: [[0, 'mid', 1.05], [20, 'mid', 0.9], [30, 'victim', 0.8], [70, 'victim', 0.78], [88, 'victim', 0.8], [100, 'mid', 0.82], [120, 'mid', 0.8],
    [140, 'victim', 0.8], [162, 'victim', 0.8], [178, 'victim', 0.92], [190, 'victim', 1.0], [GRV_X_FINAL, 'mid', 1.2], [232, 'mid', 0.92], [GRV_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// constrói o Prumo de perto com golpes baixos; com o rival ≥ 70 no chão busca o golpe rápido (o Tombo sai sozinho);
// quem pula muito leva o Calço e o Colher o Tornozelo; perto, com Prumo ≥ 40 e o rival parado, o Quadril que Gira; no
// pouso preso do rival, Assentar ou Tirar o Centro.
const GRV_AI_JUMPY = 3;
function grvAiHook(AI, M, F, O, dist) {
  if (!aiFree(F)) return undefined;
  grvInit(M, O);
  const R = () => aiRand(AI), P = O.grvPrumo || 0, onGround = O.y >= -2;
  if (F.meter >= 100 && dist < 240 && R() < 0.05) return IN.SUPER;
  // anti-aéreo: a mão fecha no tornozelo
  if (O.y < -90 && O.vy > -200 && dist < 190 && R() < 0.16) return aiPress(AI, F, 'SU');
  // conta os pulos do rival: quem pula muito leva o Calço
  if (O.st === 'prejump' && AI.grvJumpSeq !== O.aseq) { AI.grvJumpSeq = O.aseq; AI.grvJumps = (AI.grvJumps || 0) + 1; }
  if ((AI.grvJumps || 0) >= GRV_AI_JUMPY && onGround && dist < 150 && !(F.cd.SD > 0) && R() < 0.2) { AI.grvJumps = 0; return aiPress(AI, F, 'SD'); }
  // pouso preso: castiga
  if (O.st === 'land' && O.landLag > 6 && dist < 200 && R() < 0.5) return aiPress(AI, F, dist < 120 ? 'LD' : 'HD');
  // fora do prumo e no chão: o golpe rápido mais seguro (o Tombo sai sozinho)
  if (P >= GRV_FORA && onGround && dist < 140 && R() < 0.3) return aiPress(AI, F, dist < 100 ? 'L1' : 'K');
  // perto, com Prumo, rival parado: o agarrão cobra
  if (P >= GRV_VACILA && dist < 110 && onGround && (O.st === 'idle' || O.st === 'walk' || O.st === 'block') && R() < 0.12) return aiPress(AI, F, 'HB');
  // golpes baixos para construir
  if (dist < 140 && onGround && R() < 0.05) return aiPress(AI, F, R() < 0.5 ? 'LD' : 'KD');
  if (dist > 170 && dist < 230 && R() < 0.035) return aiPress(AI, F, 'SN');
  if (dist > 150 && dist < 260 && !(F.cd.SB > 0) && R() < 0.02) return aiPress(AI, F, 'SB');
  if (dist > 160 && dist < 330 && R() < 0.02) return aiPress(AI, F, 'SF');
  // pesado e lento: anda para a frente, sem pressa
  if (dist > 150 && dist < 420 && O.st !== 'attack' && R() < 0.05) {
    AI.plan = [{ bits: fwdBit(F), n: 10 + Math.floor(R() * 14) }];
    return fwdBit(F);
  }
  return undefined;
}

AI_PLUS.monk = {
  plan: 'rush', range: 130, keep: 170,
  poke: ['L1', 'LD', 'K', 'KD', 'LF'], far: ['SN', 'SF'], mid: ['SN', 'SF', 'HF', 'SB'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['HF'], ['L1', 'L2', 'H'], ['LD', 'LD2', 'LCD'], ['HB']],
  aiHook: grvAiHook,
};
