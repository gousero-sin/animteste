// Monge do Gelo — especiais, Tacada de Pá (↓ pesado), Vira-Pedra (← pesado), os especiais no ar, o supremo e a IA.
//   especial      Raspada Longa      a lâmina corre rente ao chão: alcance 240, baixo, 40 (raspa: enche a pá)
//   → especial    Pedra do Pátio     soca um punhado numa pedra que desliza (acertou: Bloco de 110); sem neve, o Pó da Pá
//   ↓ especial    Encher a Pá        duas pazadas em volta de si: +15 por pazada que pega alguém, +5 no ar
//   ↑ especial    Pá ao Céu          anti-aéreo, invulnerável de 1 a 6: a pá cheia por cima da cabeça, 28 + 40
//   ← especial    Recolher a Pedra   com Bloco a até 420, ele volta deslizando para a frente dele; sem Bloco, a borda
//                                    engancha o calcanhar e puxa para 90
//   ↓ pesado      Tacada de Pá       estocada baixa (72, derruba); no Bloco, a tacada mais forte (1100)
//   ← pesado      Vira-Pedra         agarrão: por cima do ombro para o outro lado; com punhado, cai em Bloco (100)
//   no ar         Pá do Beiral       arco da lâmina que joga pó no rosto (+8 de neve)
//   no ar ↓       Despejo            cai de lâmina cheia; o tranco do pouso manda um Bloco perto a 600
//   supremo       Inverno no Pátio   CINE.mglInverno
'use strict';

const MGL_X_LEN = 320, MGL_X_FINAL = 292, MGL_X_OPEN = 10, MGL_X_FINAL_DMG = 88, MGL_X_PUSH = 200;
// o curso do supremo: o empurrão, a parede, a tacada e as quatro raspadas (total com a abertura e o final: 280)
const MGL_X_HITS = [[46, 28, 'mglBig', 'mglStone', 1], [100, 36, 'mglKnock', 'mglKnock', 2], [122, 34, 'mglBig', 'mglTok', 1],
  [158, 18, 'mglHit', 'mglXScrape', 0], [178, 20, 'mglHit', 'mglXScrape', 0], [198, 22, 'mglHit', 'mglXScrape', 0], [218, 24, 'mglHit', 'mglXScrape', 0]];

Object.assign(MGL_DEF.poses, mglPoses({
  // raspada longa: o corpo vai rente, o cabo escorre pelas mãos e a lâmina corre no chão
  mglLongaW: { hip: [-10, -60], ln: 26, hd: -16, hF: [10, 46], hB: [-12, 42], fF: [30, 0], fB: [-40, 0], sa: 10, sg: 92, sb: 22 },
  mglLonga: { hip: [26, -46], ln: 46, hd: -32, hF: [54, 30], hB: [28, 34], fF: [72, 0], fB: [-40, 0], sa: 12, sg: 20, sb: 8, aux: 1 },
  mglLongaEnd: { hip: [22, -50], ln: 40, hd: -28, hF: [48, 34], hB: [22, 36], fF: [68, 0], fB: [-40, 0], sa: 14, sg: 40, sb: 10, aux: 0.3 },
  // pedra do pátio: junta a neve, soca com a mão e solta a pedra rente ao chão
  mglJunta: { hip: [2, -48], ln: 44, hd: -20, hF: [42, 46], hB: [14, 50], fF: [30, 0], fB: [-36, 0], sa: 26, sg: 70, sb: 14, aux: 0.6 },
  mglSoca: { hip: [-2, -56], ln: 36, hd: -10, hF: [28, 50], hB: [36, 30], fF: [28, 0], fB: [-36, 0], sa: 150, sg: 18, sb: 0, sbw: 0 },
  mglLanca: { hip: [24, -44], ln: 50, hd: -34, hF: [-6, 50], hB: [58, 30], fF: [64, 0], fB: [-46, -4], sa: 160, sg: 24, sb: 0, sbw: 0, glow: 0.4 },
  // encher a pá: a pazada no chão à frente e a de trás
  mglCavaW: { hip: [-6, -76], ln: 0, hd: -10, hF: [16, -16], hB: [-2, -8], fF: [26, 0], fB: [-32, 0], sa: -70, sg: 70, sb: 16 },
  mglCava: { hip: [8, -52], ln: 44, hd: -20, hF: [40, 48], hB: [14, 44], fF: [40, 0], fB: [-38, 0], sa: 62, sg: 74, sb: 16, aux: 1 },
  mglCavaB: { hip: [-8, -52], ln: 40, hd: -22, hF: [36, 48], hB: [10, 44], fF: [38, 0], fB: [-40, 0], sa: 66, sg: 74, sb: 16, aux: 1, turn: 1 },
  // pá ao céu: joga a pá cheia por cima da cabeça, o chafariz de neve
  mglCeuW: { hip: [-2, -52], ln: 30, hd: -12, hF: [30, 48], hB: [6, 46], fF: [32, 0], fB: [-36, 0], sa: 30, sg: 74, sb: 14 },
  mglCeu: { hip: [6, -88], ln: -10, hd: -30, hF: [22, -54], hB: [8, -46], fF: [30, 0], fB: [-28, -8], sa: -92, sg: 40, sb: 10, aux: 1, glow: 0.6 },
  mglCeuTop: { hip: [2, -86], ln: -18, hd: -34, hF: [8, -58], hB: [-6, -50], fF: [28, 0], fB: [-30, -8], sa: -120, sg: 40, sb: 10, aux: 0.6 },
  // recolher a pedra: passo atrás, a borda puxa
  mglPuxaW: { hip: [-2, -66], ln: 24, hd: -14, hF: [44, 34], hB: [18, 36], fF: [42, 0], fB: [-30, 0], sa: 14, sg: 40, sb: 12 },
  mglPuxa: { hip: [-18, -64], ln: 8, hd: -8, hF: [24, 40], hB: [0, 40], fF: [30, 0], fB: [-46, 0], sa: 14, sg: 90, sb: 22, aux: 0.6 },
  // tacada de pá: as duas mãos no cabo, a estocada baixa
  mglTacW: { hip: [-16, -56], ln: 30, hd: -14, hF: [14, 50], hB: [-12, 46], fF: [32, 0], fB: [-42, 0], sa: 12, sg: 96, sb: 20 },
  mglTacada: { hip: [26, -48], ln: 44, hd: -30, hF: [56, 34], hB: [30, 40], fF: [70, 0], fB: [-44, -4], sa: 16, sg: 50, sb: 14, aux: 1, glow: 0.5 },
  mglTacadaEnd: { hip: [22, -52], ln: 38, hd: -26, hF: [50, 38], hB: [24, 40], fF: [66, 0], fB: [-44, 0], sa: 18, sg: 56, sb: 14, aux: 0.4 },
  // vira-pedra: a lâmina entra atrás dos joelhos e joga por cima do ombro
  mglViraW: { hip: [4, -50], ln: 40, hd: -18, hF: [44, 48], hB: [18, 46], fF: [44, 0], fB: [-36, 0], sa: 34, sg: 70, sb: 16 },
  mglVira: { hip: [-6, -80], ln: -18, hd: -16, hF: [-4, -48], hB: [-18, -36], fF: [30, 0], fB: [-36, 0], sa: -150, sg: 66, sb: 14, aux: 1 },
  mglViraEnd: { hip: [-8, -72], ln: -4, hd: -8, hF: [6, -24], hB: [-12, -16], fF: [30, 0], fB: [-36, 0], sa: -120, sg: 60, sb: 12 },
  // pá do beiral: arco no ar
  mglBeiralW: { hip: [0, -90], ln: -14, hd: 0, hF: [-6, -36], hB: [-20, -24], fF: [22, -40], fB: [-10, -22], sa: -150, sg: 60, sb: 12 },
  mglBeiral: { hip: [0, -88], ln: 30, hd: -16, hF: [44, 20], hB: [20, 22], fF: [26, -40], fB: [-14, -16], sa: 30, sg: 70, sb: 14, aux: 1 },
  // despejo: de lâmina cheia sobre a cabeça, desce
  mglDespW: { hip: [0, -92], ln: -18, hd: 0, hF: [10, -48], hB: [-6, -40], fF: [20, -40], fB: [-12, -26], sa: -80, sg: 30, sb: 6 },
  mglDesp: { hip: [0, -86], ln: 30, hd: -12, hF: [36, 42], hB: [12, 40], fF: [14, -10], fB: [-8, -6], sa: 84, sg: 30, sb: 8, aux: 1, glow: 0.4 },
  // supremo
  mglXTap: { hip: [4, -74], ln: 22, hd: -10, hF: [36, 20], hB: [14, 24], fF: [32, 0], fB: [-30, 0], sa: 40, sg: 52, sb: 10, glow: 0.8 },
  mglXRaise: { hip: [-2, -80], ln: 8, hd: -18, hF: [26, -24], hB: [8, -16], fF: [26, 0], fB: [-30, 0], sa: 20, sg: 60, sb: 12, glow: 0.4 },
}));

// Encher a Pá: a pazada que pegou só o ar rende +5 (conferido logo depois da janela de cada pazada)
function mglEncherScript(M, F, O, f) {
  if (f === 17 && !(F.hitMask & 1)) mglAddNeve(M, F, MGL_G_AR, 'ar');
  if (f === 33 && !(F.hitMask & 2)) mglAddNeve(M, F, MGL_G_AR, 'ar');
}
// Pedra do Pátio: um punhado vira pedra (gasto no lançamento; em degelo ou contra o próprio Bloco não gasta); sem neve,
// o pó da pá
function mglPedraScript(M, F, O, f) {
  if (f !== 18) return;
  if (F.mglNeve < MGL_PUNHADO) { spawnProjectile(M, F, O, 'mglPo', {}); return; }
  const gasta = !(O.mglDegeloT > 0) && !O.mglBloco;
  if (gasta) mglAddNeve(M, F, -MGL_PUNHADO, 'pedra');
  spawnProjectile(M, F, O, 'mglPedra', { carga: gasta ? 1 : 0 });
}
// Recolher a Pedra: com o Bloco perto, ele volta deslizando e para à frente dele
function mglRecolheScript(M, F, O, f) {
  if (f !== 14 || !F.mglRecolhe) return;
  F.mglRecolhe = 0;
  if (!O.mglBloco || O.st !== 'frozen') return;
  O.mglDir = sgn(F.x - O.x) || -F.face; O.mglVel = 600; O.mglAlvo = MGL_RECOLHE_ALVO;
  emit(M, 'mglRecolhe', F, { target: O.slot, px: O.x, py: O.y - 60 });
}

Object.assign(MOVES.ice, {
  SN: {
    name: 'Raspada Longa', s: 13, a: 4, r: 20, special: true, mglRaspa: true,
    desc: 'A lâmina corre rente ao chão até 240 à frente: golpe baixo. Raspar enche a pá (+12 se acerta, +8 bloqueado).',
    anim: [[0, 'ready'], [6, { p: 'mglLongaW', gh: 0.2 }, 'o'], [11, { p: 'mglLongaW', hip: [-12, -58] }], [13, { p: 'mglLonga', gh: 0.8 }, 'snap'], [17, 'mglLonga'], [24, 'mglLongaEnd', 'o'], [37, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 300], [16, 60], [18, 0]],
    hits: [{ f: 13, n: 4, box: [40, -64, 200, 64], dmg: 40, stun: 20, bstun: 12, kb: [260, 0], stop: 6, h: 'low', fx: 'mglHit', sfx: 'mglScrape', chip: 3 }],
    ev: [[6, 'mglLoadFx'], [13, 'mglScrapeLine']],
    cancel: ['X'], cw: [13, 26],
  },
  SF: {
    name: 'Pedra do Pátio', s: 18, a: 3, r: 26, special: true,
    desc: 'Gasta um punhado: a pedra congela quem acerta num bloco que desliza (110 quadros). Sem neve, sai só o pó da pá, que empurra.',
    anim: [[0, 'ready'], [5, { p: 'mglJunta', gh: 0.2 }, 'o'], [10, 'mglSoca', 'o'], [12, { p: 'mglSoca', hip: [-2, -60], hF: [28, 44] }, 'snap'], [14, { p: 'mglSoca', hF: [28, 52] }, 'snap'],
      [18, { p: 'mglLanca', gh: 0.6 }, 'snap'], [26, 'mglLanca'], [36, { p: 'mglLongaEnd', gh: 0 }, 'o'], [47, 'ready', 'sine']],
    vel: [[0, 0], [16, 0], [18, 240], [22, 0]],
    hits: [],
    script: mglPedraScript,
    ev: [[5, 'mglScoopFx'], [12, 'mglPackFx'], [18, 'mglThrowFx']],
    cancel: ['X'], cw: [18, 34],
  },
  SD: {
    name: 'Encher a Pá', s: 10, a: 24, r: 22, special: true, multi: true,
    desc: 'Duas pazadas no chão em volta de si: cada uma enche a pá (+15 se pega alguém, +5 no ar) e dá um toque baixo em quem estiver colado.',
    anim: [[0, 'ready'], [6, { p: 'mglCavaW', gh: 0.1 }, 'o'], [14, { p: 'mglCava', gh: 0.4 }, 'snap'], [20, { p: 'mglCava', hF: [30, 30], sa: 20 }, 'o'],
      [24, { p: 'mglCavaW', turn: 0.5 }, 'o'], [30, { p: 'mglCavaB', gh: 0.4 }, 'snap'], [36, { p: 'mglCavaB', hF: [30, 30], sa: 20 }, 'o'], [44, { p: 'mglShovelOut', turn: 1 }, 'o'], [56, { p: 'ready', turn: 2 }, 'sine']],
    hits: [
      { f: 14, n: 3, box: [-110, -54, 220, 54], dmg: 14, stun: 16, bstun: 9, kb: [160, 0], stop: 3, h: 'low', fx: 'mglHit', sfx: 'mglPack' },
      { f: 30, n: 3, box: [-110, -54, 220, 54], dmg: 14, stun: 16, bstun: 9, kb: [160, 0], stop: 3, h: 'low', fx: 'mglHit', sfx: 'mglPack' },
    ],
    script: mglEncherScript,
    ev: [[14, 'mglDigFx'], [30, 'mglDigFx']],
    cancel: ['X'], cw: [14, 46],
  },
  SU: {
    name: 'Pá ao Céu', s: 5, a: 8, r: 26, special: true,
    desc: 'Anti-aéreo: joga a pá cheia por cima da cabeça num chafariz de neve. Invulnerável do 1º ao 6º quadro; dois acertos que lançam.',
    anim: [[0, 'ready'], [3, { p: 'mglCeuW', gh: 0.2 }, 'o'], [5, { p: 'mglCeu', gh: 1 }, 'snap'], [9, { p: 'mglCeu', gh: 0.7 }], [13, { p: 'mglCeuTop', gh: 0.5 }, 'o'], [24, { p: 'mglAlert', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    inv: [1, 6],
    hits: [
      { f: 5, n: 4, seg: MGL_SEG_PA, pad: 34, dmg: 28, stun: 26, bstun: 12, kb: [40, -700], akb: [50, -760], stop: 5, h: 'mid', fx: 'mglHit', sfx: 'mglCrunch' },
      { f: 9, n: 4, box: [-40, -280, 170, 200], dmg: 40, stun: 30, bstun: 14, kb: [60, -1000], akb: [70, -1040], stop: 7, h: 'mid', fx: 'mglBig', sfx: 'mglCrunch', big: 1 },
    ],
    ev: [[3, 'mglScoopFx'], [5, 'mglFountain']],
    cancel: ['X'], cw: [8, 26],
  },
  SB: {
    name: 'Recolher a Pedra', s: 14, a: 2, r: 20, special: true,
    desc: 'Com o bloco a até 420: ele volta deslizando e para à frente do monge. Sem bloco: passo atrás e a borda engancha o calcanhar, trazendo o rival para 90.',
    anim: [[0, 'ready'], [6, { p: 'mglPuxaW', gh: 0.2 }, 'o'], [14, { p: 'mglPuxa', gh: 0.6 }, 'snap'], [18, 'mglPuxa'], [26, { p: 'mglAlert', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [6, 120], [10, -60], [14, -260], [18, 0]],
    hits: [{ f: 14, n: 2, box: [40, -70, 170, 70], dmg: 34, stun: 24, bstun: 12, kb: [0, 0], pullTo: 90, stop: 6, h: 'low', fx: 'mglHit', sfx: 'mglScrape' }],
    script: mglRecolheScript,
    ev: [[14, 'mglHookFx']],
    cancel: ['X'], cw: [14, 28],
  },
  // tacada de pá: a estocada baixa de duas mãos; no Bloco, a tacada mais forte
  HD: {
    name: 'Tacada de Pá', s: 15, a: 5, r: 24, mglRaspa: true,
    desc: 'Estocada baixa com a lâmina, as duas mãos no cabo: derruba. No bloco é a tacada mais forte (1100 u/s) e racha uma vez.',
    anim: [[0, 'ready'], [7, { p: 'mglTacW', gh: 0.1 }, 'o'], [13, { p: 'mglTacW', hip: [-18, -54] }, 'sine'], [15, { p: 'mglTacada', gh: 1 }, 'snap'], [20, 'mglTacada'], [30, 'mglTacadaEnd', 'o'], [44, 'ready', 'sine']],
    vel: [[0, 0], [12, -30], [14, 520], [19, 120], [22, 0]],
    hits: [{ f: 15, n: 5, seg: MGL_SEG_PA, pad: 26, dmg: 72, stun: 26, bstun: 15, kb: [520, 0], kd: true, stop: 9, h: 'low', fx: 'mglBig', sfx: 'mglKnock', big: 1, chip: 3, mglVel: 1100 }],
    ev: [[7, 'mglLoadFx'], [15, 'mglTacadaFx']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  // vira-pedra: agarrão; o rival vai por cima do ombro como uma pazada de neve
  HB: {
    name: 'Vira-Pedra', s: 8, a: 4, r: 30,
    desc: 'Agarrão que não se defende: a lâmina entra atrás dos joelhos e o rival vai por cima do ombro para o outro lado. Com um punhado, ele cai em bloco (100).',
    anim: [[0, 'ready'], [4, { p: 'mglViraW', gh: 0.2 }, 'o'], [8, { p: 'mglViraW', hF: [50, 52], gh: 0.5 }, 'snap'], [14, { p: 'mglVira', gh: 0.8 }, 'o'], [22, 'mglVira'], [32, 'mglViraEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [8, 0]],
    hits: [{ f: 8, n: 4, box: [10, -160, 130, 160], dmg: 60, stun: 40, bstun: 0, kb: [0, 0], stop: 8, h: 'mid', grab: true, unblock: true, fx: 'mglBig', sfx: 'mglCrunch', big: 1 }],
    ev: [[4, 'mglScoopFx'], [14, 'mglSnowArc']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Pá do Beiral', s: 9, a: 5, r: 16, air: true, special: true, landLag: 6,
    desc: 'No ar, a lâmina faz um arco e joga pó de neve no rosto do rival. Acertou: +8 de neve.',
    anim: [[0, 'mglFall'], [4, { p: 'mglBeiralW', gh: 0.2 }, 'o'], [9, { p: 'mglBeiral', gh: 0.8 }, 'snap'], [14, { p: 'mglBeiral', gh: 0.3 }], [30, { p: 'mglFall', gh: 0 }, 'sine']],
    hits: [{ f: 9, n: 5, seg: MGL_SEG_PA, pad: 30, dmg: 34, stun: 22, bstun: 12, kb: [260, -160], akb: [260, -300], stop: 5, h: 'high', fx: 'mglPowder', sfx: 'mglScrape' }],
    ev: [[4, 'mglLoadFx'], [9, 'mglPowderFx']],
  },
  JSD: {
    name: 'Despejo', s: 12, a: 30, r: 18, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Cai de lâmina cheia sobre a cabeça do rival e despeja tudo de cima (quica no chão). O tranco do pouso empurra um bloco perto a 600 u/s.',
    anim: [[0, 'mglFall'], [5, { p: 'mglDespW', gh: 0.3 }, 'o'], [12, { p: 'mglDesp', gh: 1 }, 'snap'], [26, { p: 'mglDesp', gh: 0.6 }], [44, { p: 'mglFall', gh: 0 }, 'sine']],
    impulse: [[12, 1500, 80]],
    hits: [{ f: 12, n: 30, seg: MGL_SEG_PA, pad: 32, dmg: 54, stun: 24, bstun: 14, kb: [220, -260], akb: [140, 1000], gb: true, stop: 8, h: 'high', fx: 'mglBig', sfx: 'mglCrunch', big: 1, chip: 4 }],
    ev: [[5, 'mglLoadFx'], [12, 'mglDumpFx']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'mglTranco', {});
      emit(M, 'mvfx', F, { name: 'mglQuakeFx', o: { r: 110 }, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Inverno no Pátio', super: true, special: true, freeze: 40,
    desc: 'O cabo bate no chão e o sino do templo soa: o rival vira uma pedra de gelo com alça. O velho a faz deslizar, raspa o caminho, a pedra bate na parede, volta, para no centro da mandala e estoura num floco de seis braços.',
    s: 44, a: 6, r: 22,
    // o tempo para por 40 quadros (super flash): o cabo bate no chão e o sino soa; a tacada sai logo depois
    anim: [[0, 'ready'], [6, { p: 'mglStand', hF: [24, -16], sg: 16, glow: 0.6 }, 'o'], [12, { p: 'mglStand', glow: 1 }, 'snap'], [30, { p: 'mglStand', glow: 0.8 }, 'sine'],
      [38, { p: 'mglTacW', gh: 0.6 }, 'o'], [44, { p: 'mglTacada', gh: 1, glow: 1 }, 'snap'], [50, 'mglTacada'], [60, { p: 'mglTacadaEnd', gh: 0 }, 'o'], [72, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f < 38) F.vx = 0;
      else if (f <= 49) chaseTo(F, O, 70, 1200);
      else F.vx *= 0.8;
    },
    hits: [{ f: 44, n: 6, seg: MGL_SEG_PA, pad: 30, dmg: MGL_X_OPEN, stun: 40, bstun: 24, kb: [60, 0], stop: 10, h: 'mid', fx: 'mglBig', sfx: 'mglTok', chip: 20, g: 60, big: 2, cine: 'mglInverno' }],
    ev: [[2, 'mglXCall'], [12, 'mglXCabo'], [44, 'mglTacadaFx']],
  },
});

// ---------- cinemática do supremo: Inverno no Pátio ----------
MGL_DEF.anims['cine.mglInverno'] = {
  k: [
    // o cabo bate no chão; o sino soa longe
    [0, 'ready'], [4, { p: 'mglStand', hF: [24, -18], sg: 18, glow: 0.6 }, 'o'], [8, { p: 'mglStand', glow: 1 }, 'snap'], [24, 'mglStand', 'sine'],
    // vai até a pedra e dá o primeiro empurrão
    [36, { p: 'mglDash', gh: 0.4 }, 'o'], [42, 'mglEmpW', 'o'], [46, { p: 'mglEmp', gh: 0.8 }, 'snap'], [56, 'mglEmpEnd', 'o'],
    // corre à frente raspando o caminho
    [62, { p: 'mglScrape', gh: 0.4 }, 'o'], [68, { p: 'mglScrape', hF: [40, 46], sa: 4 }, 'snap'], [74, 'mglScrape', 'o'], [80, { p: 'mglScrape', hF: [40, 46], sa: 4 }, 'snap'], [86, 'mglScrape', 'o'],
    // salta por cima da pedra que vem (mortal para trás) e recebe a pedra com a tacada
    [92, 'mglCrouch', 'o'], [96, { p: 'mglRise', rot: -60 }, 'o'], [102, { p: 'mglApex', rot: -250 }, 'l'], [106, { p: 'mglFall', rot: -360 }, 'o'],
    [108, { p: 'mglLand', rot: -360, sq: 0.86 }, 'snap'], [109, { p: 'mglLand', sq: 0.9 }, 'h'],
    [112, 'ready', 'sine'], [118, 'mglTacW', 'o'], [122, { p: 'mglTacada', gh: 1, glow: 0.8 }, 'snap'], [132, { p: 'mglTacadaEnd', gh: 0 }, 'o'],
    // passa a pedra outra vez e raspa à frente dela: quatro raspadas ritmadas
    [136, 'mglCrouch', 'o'], [140, { p: 'mglRise', rot: -150 }, 'o'], [146, { p: 'mglFall', rot: -360 }, 'o'], [148, { p: 'mglLand', rot: -360, sq: 0.88 }, 'snap'], [149, { p: 'mglLand', sq: 0.92 }, 'h'],
    [152, 'mglScrape', 'o'], [158, { p: 'mglScrape', hF: [42, 48], sa: 2, gh: 0.5 }, 'snap'], [168, 'mglScrape', 'o'], [178, { p: 'mglScrape', hF: [42, 48], sa: 2, gh: 0.5 }, 'snap'],
    [188, 'mglScrape', 'o'], [198, { p: 'mglScrape', hF: [42, 48], sa: 2, gh: 0.5 }, 'snap'], [208, 'mglScrape', 'o'], [218, { p: 'mglScrape', hF: [42, 48], sa: 2, gh: 0.5 }, 'snap'],
    // salta para o lado de cá por cima da pedra e pousa antes de 236: daí em diante, silêncio e parado
    [221, 'mglCrouch', 'o'], [224, { p: 'mglRise', rot: -120 }, 'o'], [228, { p: 'mglApex', rot: -250 }, 'l'], [232, { p: 'mglFall', rot: -360 }, 'o'],
    [234, { p: 'mglLand', rot: -360, sq: 0.88 }, 'snap'], [235, { p: 'mglLand', sq: 0.92 }, 'h'],
    // 240 a 266: parado, a câmera baixa e perto; bate a neve do gorro (pingentes tilintam)
    [242, 'mglStand', 'sine'], [250, 'mglStand'], [253, { p: 'mglStand', hB: [6, -48], sbw: 0, hd: -24 }, 'o'], [256, { p: 'mglStand', hB: [10, -42], sbw: 0, hd: -16 }, 'snap'],
    [259, { p: 'mglStand', hB: [6, -48], sbw: 0, hd: -24 }, 'o'], [262, { p: 'mglStand', hB: [10, -42], sbw: 0, hd: -16 }, 'snap'], [268, 'mglStand', 'sine'], [274, 'mglStand'],
    // ergue a pá e toca a pedra com o canto da lâmina
    [282, 'mglXRaise', 'o'], [288, 'mglXTap', 'snap'], [MGL_X_FINAL, { p: 'mglXTap', glow: 1 }], [302, 'mglStand', 'o'], [MGL_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.mglInverno = {
  len: MGL_X_LEN, aAnim: 'cine.mglInverno',
  vAnim: [[0, 'cineHit'], [20, 'mglPreso']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 30, W = f * lim;
    const dist = clamp((W - D.x) * f, 560, 1100), sx = W - f * dist, mx = W - f * 300;
    emit(M, 'mglXSetup', A, { target: D.slot, wall: W, sx, mx, side: f });
    return {
      a: [
        [0, A.x, 0], [24, A.x, 0], [40, sx - f * 120, 0, 'o'], [48, sx - f * 70, 0, 'o'], [60, sx - f * 20, 0],
        [70, sx + f * 170, 0, 'i2'], [88, W - f * 190, 0, 'l'], [92, W - f * 200, 0], [100, W - f * 320, -230, 'o'], [106, W - f * 500, 0, 'i2'],
        [118, W - f * 520, 0], [122, W - f * 500, 0, 'o'], [134, W - f * 490, 0],
        [140, W - f * 400, -180, 'o'], [148, W - f * 270, 0, 'i2'], [221, W - f * 205, 0, 'sine'],
        [228, W - f * 305, -180, 'o'], [234, W - f * 410, 0, 'i2'], [MGL_X_LEN, W - f * 410, 0],
      ],
      v: [[0, D.x, D.y], [20, sx, 0, 'o'], [44, sx, 0], [50, sx + f * 36, 0, 'o'], [60, sx + f * 70, 0, 'sine'], [100, W - f * 60, 0, 'i2'],
        [122, W - f * 430, 0, 'o'], [124, W - f * 440, 0], [150, W - f * 360, 0, 'o'], [240, mx, 0, 'sine'], [MGL_X_FINAL - 1, mx, 0]],
    };
  },
  events: [
    [2, 'mglXCabo'], [6, 'mglXBell'], [24, 'mglXPedra'], [28, 'mglXSnow'], [56, 'mglXSheet'], [64, 'mglXMandala'], [64, 'mglXRun'],
    ...MGL_X_HITS.map(([f, dmg, fx, sfx, big]) => [f, 'dmg', { dmg, fx, sfx, big }]),
    [96, 'mglXHop'], [100, 'mglXWall'], [122, 'mglXTacada'], [124, 'mglXGlide'], [138, 'mglXHop'],
    [158, 'mglXScrape'], [178, 'mglXScrape'], [198, 'mglXScrape'], [218, 'mglXScrape'],
    [222, 'mglXHop'], [238, 'mglXHush'], [252, 'mglXGorro'], [288, 'mglXTap'], [MGL_X_FINAL, 'mglXBurst'],
  ],
  // o Bloco de antes não sobra; depois do estouro, o rival fica com o degelo
  step(M, A, D, f) {
    if (f === 1) mglLimpa(D);
    if (f === MGL_X_FINAL) { mglLimpa(D); D.mglDegeloT = MGL_DEGELO; }
  },
  // o estouro sobe o rival e o afasta um pouco (MGL_X_PUSH): sem o kb x ele caía sobre o monge
  final: { f: MGL_X_FINAL, hit: { dmg: MGL_X_FINAL_DMG, stun: 44, kb: [MGL_X_PUSH, -950], akb: [MGL_X_PUSH, -950], gb: true, stop: 18, h: 'high', fx: 'mglXHit', sfx: 'mglXBurst', big: 2 } },
  cam: [[0, 'mid', 1.05], [24, 'victim', 0.95], [60, 'mid', 0.72], [100, 'mid', 0.78], [150, 'mid', 0.85], [226, 'mid', 0.95], [238, 'victim', 1.4],
    [MGL_X_FINAL, 'victim', 1.3], [300, 'mid', 0.9], [MGL_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// A IA joga a Pedra e Pá em três tempos, sempre escolhendo a hora (as chances são por consulta: o gancho só é ouvido
// quando a IA está livre e sem plano, quase todo quadro do neutro):
//  1. ENCHER. No corpo a corpo, as sequências que raspam o chão (Raspar o Pé, Rasteira de Cabo, a Tacada de Pá no fim
//     do leve) dão neve sem gastar tempo nenhum. Fora dele, a pá só enche quando o rival não pode castigar: caído,
//     preso no fim de um golpe longe, ou muito longe e sem projétil no ar. (Encher a esmo, a 420 u, custava 12 pontos
//     de vitória: o rival corria e castigava as 56 quadros da pazada.)
//  2. GASTAR. Com punhado, o Bloco sai confirmado: leve ou chute, a Pazada que empurra e a Pedra do Pátio cancelada
//     nela (o rival ainda está atordoado quando a pedra chega, e o Bloco nasce a 90 u ou mais, fora do corpo do monge);
//     a média distância, a pedra sai em quem se recupera, pousa ou levanta, e mais solta com a pá cheia ou no fim do
//     round (a neve não passa para o próximo). Quem fica na guarda leva o Vira-Pedra (a CPU quase sempre dá tech no
//     pouso, e aí o punhado não sai: contra ela os Blocos vêm da Pedra).
// Medido no laço IA x elenco (nível normal, 1568 partidas por base): antes, 0,19 Bloco por partida e punhado em 5% do
// tempo; agora, 0,7 Bloco e punhado em 22%, com 1,15 tacada, 0,27 parede e 0,14 estilhaço por partida.
//  3. JOGAR COM O BLOCO. Tacada forte para a parede quando ela está ao alcance (a batida racha e devolve), corrida
//     raspando atrás dele para não perder velocidade, nova tacada quando ele fica lento ou volta da parede (a
//     terceira racha estilhaça), Recolher a Pedra quando ele para longe.
const MGL_AI_ROTA_RACHA = ['L1', 'L2', 'HF'], MGL_AI_ROTA_RACHA2 = ['K', 'HF'];
const MGL_AI_ROTA_RASPA = [['LD', 'LD2', 'LCD'], ['KD', 'KD2', 'KCD'], ['L1', 'L2', 'HD']];
// a rota da pedra conforme a distância (o leve alcança 127, o chute 114, a Pazada 168)
const MGL_AI_ROTA_PEDRA = [['K', 'H', 'SF'], ['L1', 'H', 'SF']], MGL_AI_ROTA_PEDRA2 = [['L1', 'H', 'SF'], ['H', 'SF']], MGL_AI_ROTA_PEDRA3 = [['H', 'SF']];
const MGL_AI_PEDRA_MIN = 80, MGL_AI_PEDRA_MAX = 165, MGL_AI_ROTA_K = 1.7, MGL_AI_PEDRA_K = 3, MGL_AI_FIM = 0.35;
const MGL_AI_CORRE = 260, MGL_AI_ALCANCE = 170, MGL_AI_COLADO = 86, MGL_AI_PERTO = 128, MGL_AI_LENTO = 450, MGL_AI_PAREDE_HD = 760;
// longe do Bloco ele corre: o arranque com a frente segura por uns quadros vira corrida (no arranque a IA não é
// consultada; sem segurar a frente ele parava a cada arranque), e correr atrás dele, a até 220, é raspar
function mglAiCorre(AI, F, dist) {
  if (dist <= MGL_AI_CORRE || F.st === 'run') return fwdBit(F);
  AI.plan = [{ bits: IN.DASH | fwdBit(F), n: 2 }, { bits: fwdBit(F), n: 10 }];
  return IN.DASH | fwdBit(F);
}
// a tacada: com espaço e a parede ao alcance, a Tacada de Pá (1100), que bate e volta (uma racha a mais); perto ou
// com a parede longe, as rachas rápidas (leve, leve, empurra-neve: cada golpe racha uma vez e a terceira estilhaça)
function mglAiTacada(AI, M, F, O, R, dist) {
  const lado = sgn(O.x - F.x) || F.face, parede = mglLim() - O.x * lado;
  if (dist >= MGL_AI_PERTO && parede < MGL_AI_PAREDE_HD && O.mglRachas < 2) return aiPress(AI, F, 'HD');
  return aiStartCombo(AI, M, F, O, R() < 0.5 ? MGL_AI_ROTA_RACHA : MGL_AI_ROTA_RACHA2);
}
function mglAiBloco(AI, M, F, O, dist, R) {
  const foge = sgn(O.x - F.x) === O.mglDir;
  if (O.mglVel > 0) {
    // voltando da parede (ou do Recolher): espera e rebate quando chega ao alcance
    if (!foge) return dist < MGL_AI_ALCANCE ? mglAiTacada(AI, M, F, O, R, dist) : 0;
    // fugindo devagar e ao alcance: outra tacada (outra racha) antes que pare
    if (O.mglVel < MGL_AI_LENTO && dist < MGL_AI_ALCANCE - 20) return mglAiTacada(AI, M, F, O, R, dist);
    return mglAiCorre(AI, F, dist);
  }
  // colado demais, a tacada não desliza (o empurrão de corpos o seguraria): um passo largo para trás antes
  if (dist < MGL_AI_COLADO && O.frozenT > 30) {
    AI.plan = [{ bits: IN.DASH | backBit(F), n: 2 }, { bits: 0, n: 12 }];
    return IN.DASH | backBit(F);
  }
  if (dist < MGL_AI_ALCANCE) return mglAiTacada(AI, M, F, O, R, dist);
  if (dist > 240 && dist <= MGL_RECOLHE && R() < 0.12) return aiPress(AI, F, 'SB');
  return mglAiCorre(AI, F, dist);
}
// a chance de abrir uma rota própria colado segue a do estilo (a do neutro: agressão × combo, aqui × 1,7): o defensivo
// continua mais paciente que o agressivo; contra golpe vindo, quem decide é a defesa comum. A IA fica mais forte com a
// mecânica, e a vida do monge (880) compensa
const mglAiRota = AI => AI.cfg.aggr * 0.15 * AI.cfg.combo * MGL_AI_ROTA_K;
// o rival não castiga agora: caído, preso no fim de um golpe, em degelo, ou longe e sem nada vindo
function mglAiFolga(M, F, O, dist) {
  if (O.st === 'down' || O.st === 'thaw') return dist > 150;
  if (oppRecovering(O)) return dist > 260;
  if (dist < 520 || M.projectiles.some(P => P.owner === O.slot)) return false;
  return O.st === 'idle' || O.st === 'block' || (O.st === 'walk' && sgn(O.vx) !== sgn(F.x - O.x));
}
function mglAiEncher(AI, M, F, O, dist, R, chao) {
  // colado em quem se recupera, as duas pazadas pegam (+15 cada): um punhado inteiro numa pazada só
  if (dist < 105 && chao && (oppRecovering(O) || O.st === 'getup') && R() < 0.35) return aiPress(AI, F, 'SD');
  if (F.mglNeve < MGL_NEVE_MAX - 10 && mglAiFolga(M, F, O, dist) && R() < (dist > 520 ? 0.05 : 0.5)) return aiPress(AI, F, 'SD');
  if (!chao) return undefined;
  if (dist < 140 && O.st !== 'attack' && R() < mglAiRota(AI)) return aiStartCombo(AI, M, F, O, aiPick(AI, MGL_AI_ROTA_RASPA));
  if (dist > 160 && dist < 250 && R() < 0.05) return aiPress(AI, F, 'SN');
  return undefined;
}
function mglAiGastar(AI, M, F, O, dist, R, chao) {
  if (!chao) return undefined;
  // quem fica na guarda leva o Vira-Pedra (o punhado só sai se ele cair sem tech)
  if (dist < 120 && O.st === 'block' && R() < 0.3) return aiPress(AI, F, 'HB');
  // pá cheia, ou o round perto do fim (a neve não passa para o próximo): a pedra sai mais solta
  const solta = F.mglNeve >= 2 * MGL_PUNHADO || Math.min(F.hp / charOf(F).stats.hp, O.hp / charOf(O).stats.hp) < MGL_AI_FIM;
  // a rota passa pela Pazada, que empurra: o Bloco nasce a 90 u ou mais (colado, o desenho do gelo cobriria o monge e a
  // tacada não deslizaria). Mais perto que 80, meio passo para trás antes
  const livre = O.st !== 'attack' && O.st !== 'blockstun' && O.st !== 'block';
  if (dist >= MGL_AI_PEDRA_MIN && dist < MGL_AI_PEDRA_MAX && livre && R() < mglAiRota(AI) * MGL_AI_PEDRA_K * (solta ? 1.5 : 1)) {
    return aiStartCombo(AI, M, F, O, aiPick(AI, dist < 112 ? MGL_AI_ROTA_PEDRA : dist < 127 ? MGL_AI_ROTA_PEDRA2 : MGL_AI_ROTA_PEDRA3));
  }
  if (dist < MGL_AI_PEDRA_MIN && livre && R() < mglAiRota(AI)) {
    AI.plan = [{ bits: backBit(F), n: 8 }];
    return backBit(F);
  }
  // a média distância: em quem se recupera ou pousa, e no rival caído (a pedra chega quando ele acaba de levantar)
  const levanta = O.st === 'down' && O.sf >= 6 && O.sf <= 16;
  if (dist >= 230 && dist <= 480 && (oppRecovering(O) || O.st === 'land' || levanta) && R() < 0.5) return aiPress(AI, F, 'SF');
  if (dist >= 260 && dist <= 520 && R() < (solta ? 0.06 : 0.03)) return aiPress(AI, F, 'SF');
  return undefined;
}
function mglAiHook(AI, M, F, O, dist) {
  if (F.mglRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  // o supremo só sai em quem não pode se defender (preso no Bloco, atordoado ou preso no fim de um golpe): solto de
  // qualquer jeito, um terço errava e a barra cheia ia embora (medido no laço IA x elenco)
  const preso = O.st === 'frozen' || O.st === 'hitstun' || (O.st === 'attack' && O.mv && O.mf > 6);
  if (F.meter >= 100 && dist < 220 && preso && R() < 0.5) return IN.SUPER;
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.3) return aiPress(AI, F, 'SU');
  if (O.mglBloco && O.st === 'frozen') return mglAiBloco(AI, M, F, O, dist, R);
  const chao = O.y >= -4, gasta = F.mglNeve >= MGL_PUNHADO && !(O.mglDegeloT > 0);
  const bits = gasta ? mglAiGastar(AI, M, F, O, dist, R, chao) : undefined;
  if (bits !== undefined) return bits;
  // com um punhado só, ainda vale juntar o segundo (a pá cheia aguenta o golpe grande que derrama 15)
  if (F.mglNeve < 2 * MGL_PUNHADO || !gasta) return mglAiEncher(AI, M, F, O, dist, R, chao);
  return undefined;
}

AI_PLUS.ice = {
  plan: 'poke', range: 160, keep: 230, wall: undefined, reflect: undefined,
  // os golpes que raspam o chão (LD, KD, SN, HD) pesam mais nas cutucadas, nas rotas e nas punições: é assim que a pá
  // enche no meio da luta, sem gastar tempo
  poke: ['LD', 'KD', 'SN', 'L1', 'KD'], far: ['SF', 'SN'], mid: ['SN', 'HF', 'SF', 'HD'], approach: ['HF', 'LF', 'KF', 'SN'],
  antiAir: ['SU', 'HU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'HD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HB'],
    ['LD', 'LD2', 'LCD'], ['KD', 'KD2', 'KCD'], ['L1', 'L2', 'HD'], ['LD', 'LD2', 'LCD'], ['KD', 'KD2', 'KCD']],
  punish: [['L1', 'L2', 'LC'], ['KD', 'KD2', 'KCD'], ['HD'], ['L1', 'L2', 'HD'], ['LD', 'LD2', 'LCD'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH']],
  aiHook: mglAiHook,
};
