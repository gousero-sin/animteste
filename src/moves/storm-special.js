// Lança da Tempestade — especiais, ↓ e ← pesado, os especiais no ar, o supremo e a IA.
//   especial      Giro de Guarda              gira a lança na frente do corpo: rebate projéteis e bate três vezes de haste
//   → especial    Investida de Corpo Inteiro  do pé de trás à ponta: atravessa a distância e PARA na ponta, a 180 do rival
//   ↓ especial    Para-raios                  ergue a lança ao céu: o raio cai no ponto mais alto (recarga 150)
//   ↑ especial    Salto da Vara               crava o conto, sobe pela haste e desce de ponta; o pouso aterra a carga
//   ← especial    Estocada de Parada          recua um passo e deixa o ferro onde estava
//   ↓ pesado      Cravar a Terra              finca a ponta: toda a carga corre pelo piso, para a frente e para trás
//   ← pesado      Volta do Conto              a haste gira por trás: pega quem está colado ou nas costas
//   no ar         Chamada no Alto             ergue a lança no salto e para no ar um instante: o céu escolhe de novo
//   no ar ↓       Fio de Prumo                desce reto de ponta e crava: o pouso aterra a carga para os dois lados
//   supremo       O Ponto Mais Alto           CINE.lncAlto
'use strict';

const LNC_SF_PARA = 180;       // a Investida para com a ponta no rival: ele nunca passa desta distância
const LNC_X_ABRE = 20;         // o acerto de abertura do supremo (conta no total de 270)
const LNC_X_LEN = 300, LNC_X_FIM = 250, LNC_X_LINHA = 230;
const LNC_X_RAIOS = [[100, 30], [130, 32], [160, 34]];
const LNC_X_LINHA_DMG = 54, LNC_X_FIM_DMG = 100, LNC_X_FIM_KB = 900;

Object.assign(LNC_DEF.poses, lncPoses({
  // giro: uma mão no meio da haste, a lança rodando na frente do corpo
  lncGiro: { hip: [-4, -80], ln: 6, hd: 0, hF: [36, -16], hB: [-34, 6], fF: [34, 0], fB: [-36, 0], sa: 0, sg: 105, sb: -1 },
  // estocada de parada: ele recuou e o braço deixa o ferro lá na frente, a mão no conto
  lncParada: { hip: [12, -64], ln: 32, hd: -10, hF: [58, 0], hB: [-36, -10], fF: [60, 0], fB: [-44, 0], sa: -2, sg: 22, sb: -1, zap: 0.4 },
  // fio de prumo: o corpo encolhido em cima da lança, que desce reta
  lncPrumo: { hip: [0, -90], ln: 8, hd: 10, hF: [20, 40], fF: [-14, -40], fB: [-30, -56], sa: 88, sg: 100, sb: 44, zap: 0.6 },
  // supremo: a alavanca (agachado sob a haste, que sobe com o rival na ponta) e a mão aberta para o céu
  lncAlavanca: { hip: [14, -50], ln: 30, hd: -22, hF: [50, -30], fF: [52, 0], fB: [-40, 0], sa: -58, sg: 96, sb: 40 },
  lncMaoCeu: { hip: [-4, -86], ln: -8, hd: -28, hF: [14, -60], hB: [-30, 30], fF: [18, 0], fB: [-22, 0], spear: 0 },
  lncSemLanca: { hip: [-6, -80], ln: 4, hd: -8, hF: [30, 20], hB: [-24, 34], fF: [26, 0], fB: [-30, 0], spear: 0 },
}));

// a Investida para na ponta: não passa de 180 do rival (e não atravessa)
function lncInvestida(M, F, O, f) {
  if (f > 12) return;
  const sobra = lncGap(F, O) - LNC_SF_PARA;
  F.vx = F.face * clamp(sobra / DT, 0, Math.abs(F.vx));
}
// parado no ar: a gravidade do quadro é devolvida (a Chamada no Alto segura o salto do quadro 8 ao 22)
function lncPairar(M, F, O, f) {
  if (f < 8 || f > 22) return;
  F.vy = -statsOf(F).gravity * F.grav * DT;
  F.vx *= 0.8;
}

Object.assign(MOVES.storm, {
  SN: {
    name: 'Giro de Guarda', s: 4, a: 24, r: 14, special: true, multi: true,
    desc: 'Gira a lança na frente do corpo: rebate projéteis e bate três vezes com a haste.',
    anim: [
      [0, 'ready'], [4, { p: 'lncGiro', sa: 0, gh: 0.4 }, 'o'], [10, { sa: 360, hF: [32, -24] }, 'l'], [16, { sa: 720, hF: [30, -14] }, 'l'],
      [22, { sa: 1080, hF: [34, -22] }, 'l'], [28, { sa: 1440, hF: [30, -18] }, 'l'], [31, { sa: 1466, gh: 0.2 }, 'o'], [42, { p: 'ready', sa: 1466, gh: 0 }, 'sine'],
    ],
    reflect: [4, 26], reflectBox: [-30, -240, 220, 240], pinv: [4, 26],
    hits: [
      { f: 6, n: 3, seg: LNC_TODA, pad: 12, dmg: 16, stun: 16, bstun: 9, kb: [80, 0], stop: 3, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste', chip: 2 },
      { f: 14, n: 3, seg: LNC_TODA, pad: 12, dmg: 16, stun: 16, bstun: 9, kb: [80, 0], stop: 3, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste', chip: 2 },
      { f: 23, n: 4, seg: LNC_TODA, pad: 14, dmg: 26, stun: 22, bstun: 12, kb: [400, -340], stop: 6, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste', chip: 3, big: 1 },
    ],
    ev: [[4, 'lncGiroFx']],
  },
  SF: {
    name: 'Investida de Corpo Inteiro', s: 11, a: 5, r: 24, special: true,
    desc: 'Do pé de trás à ponta numa linha só: atravessa a distância e para na ponta.',
    anim: [[0, 'ready'], [4, { p: 'lncRecolhe', hip: [-24, -58], ln: -20, zap: 0.5 }, 'o'], [9, { p: 'lncRecolhe', hip: [-20, -58], ln: -10, zap: 0.8 }], [11, { p: 'lncLinha', gh: 0.6, zap: 1 }, 'snap'],
      [16, { p: 'lncLinha', gh: 0.6 }], [24, { p: 'lncLinha', hip: [16, -60], ln: 32, gh: 0, zap: 0.2 }, 'o'], [40, 'ready', 'sine']],
    vel: [[0, 0], [1, 1500], [12, 1500], [13, 0]],
    script: lncInvestida,
    hits: [{ f: 11, n: 5, seg: LNC_PONTA, pad: 16, dmg: 62, stun: 26, bstun: 15, kb: [760, -120], stop: 8, wb: true, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', big: 1, chip: 4, lncTip: true }],
    ev: [[1, 'lncArrancaFx'], [11, 'lncRiscoFx']],
    cancel: ['X'], cw: [11, 24],
  },
  // a regra 1 no quadro 18: o raio cai nele (+45 na lança) ou no rival que estiver mais alto que a ponta
  SD: {
    name: 'Para-raios', s: 18, a: 2, r: 22, special: true, cd: 150,
    desc: 'Ergue a lança ao céu. O raio cai no ponto mais alto: na lança, ou no rival que estiver acima dela.',
    anim: [[0, 'ready'], [5, { p: 'lncBaixa', hip: [-8, -58], ln: 20, sa: 60, zap: 0.3 }, 'o'], [10, { p: 'lncCeu', zap: 1 }, 'o'], [18, { p: 'lncCeu', hip: [-6, -92], hd: -32, zap: 1 }], [24, { p: 'lncCeu', zap: 0.6 }],
      [32, { p: 'lncCeu', hip: [-4, -84], hF: [14, -40], fF: [30, -10], sa: -70, zap: 0.2 }, 'o'], [42, 'ready', 'sine']],
    hits: [],
    lncUp: [10, 24], lncCall: 18, lncGanho: LNC_SD,
    ev: [[5, 'lncChamaFx'], [8, 'lncCoroaFx']],
  },
  SU: {
    name: 'Salto da Vara', s: 8, a: 30, r: 16, special: true, landEnds: true, landLag: 14, keepMomentum: true,
    desc: 'Crava o conto, sobe pela haste e desce de ponta: o pouso aterra a carga.',
    anim: [[0, 'ready'], [6, { p: 'lncCrava', hip: [-10, -54], ln: 40, hF: [24, 28] }, 'o'], [8, 'lncVara', 'o'], [20, { p: 'lncVara', rot: 40 }], [26, { p: 'lncArCrava', rot: 0, zap: 1, gh: 0.45 }, 'o'],
      [38, { p: 'lncArCrava', zap: 1, gh: 0.4 }], [54, { p: 'ready', gh: 0 }, 'sine']],
    impulse: [[8, -1180, 460], [26, 1300, 540]],
    hits: [{ f: 26, n: 12, seg: LNC_PONTA, pad: 20, dmg: 64, stun: 24, bstun: 16, kb: [210, -400], akb: [190, 880], gb: true, stop: 7, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', big: 1, chip: 6, lncTip: true }],
    onLand(M, F, O) { const t = lncTerra(M, F, O, { x: 70 }); emit(M, 'mvfx', F, { name: 'lncPousoFx', o: { x: 70, terra: t ? 1 : 0 }, mv: 'SU' }); },
    ev: [[6, 'lncContoFx'], [8, 'lncVaraFx']],
  },
  SB: {
    name: 'Estocada de Parada', s: 7, a: 6, r: 18, special: true,
    desc: 'Recua um passo deixando a ponta onde estava: quem vinha, encontra o ferro.',
    anim: [[0, 'ready'], [3, { p: 'lncRecuo', gh: 0.5 }, 'o'], [6, { p: 'lncRecolhe', hip: [-16, -70] }, 'o'], [7, { p: 'lncParada', gh: 0.6, zap: 0.7 }, 'snap'], [13, 'lncParada'],
      [20, { p: 'lncParada', hip: [2, -70], ln: 16, hF: [46, 14], sg: 40, gh: 0, zap: 0 }, 'o'], [31, 'ready', 'sine']],
    vel: [[0, 0], [1, -1500], [6, -1500], [7, 0]],
    hits: [{ f: 7, n: 6, seg: LNC_PONTA, pad: 14, dmg: 44, stun: 22, bstun: 13, kb: [520, 0], stop: 6, h: 'mid', fx: 'lncFuro', sfx: 'lncEstoca', lncTip: true }],
    ev: [[1, 'lncDeslizaFx'], [7, 'lncRiscoFx']],
    cancel: ['X'], cw: [7, 20],
  },
  // a estaca: a ponta entra no chão a 150 e, com Carga ≥ 25, a Terra corre para os dois lados (a de trás, 70%)
  HD: {
    name: 'Cravar a Terra', s: 14, a: 4, r: 24,
    desc: 'Finca a ponta no chão: toda a carga corre pelo piso, para a frente e para trás.',
    anim: [[0, 'ready'], [6, { p: 'lncAlto', hip: [-8, -82], ln: -12, hF: [10, -58], sa: -70, zap: 0.6 }, 'o'], [11, { p: 'lncAlto', hip: [-6, -84], ln: -8, hF: [14, -60], sa: -60, zap: 1 }],
      [14, { p: 'lncCrava', gh: 0.6, zap: 1 }, 'snap'], [18, { p: 'lncCrava', hip: [12, -57], ln: 41 }], [30, { p: 'lncCrava', zap: 0.2, gh: 0 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [13, 200], [15, 0]],
    hits: [{ f: 14, n: 4, seg: LNC_PONTA, pad: 16, dmg: 52, stun: 22, bstun: 13, kb: [220, 0], stop: 7, h: 'low', fx: 'lncFuro', sfx: 'lncCrava', big: 1, chip: 3 }],
    lncGnd: 14, lncGndO: { x: 150, back: 0.7, bonus: 8 },
    ev: [[6, 'lncErgueFx'], [14, 'lncCravaFx']],
    cancel: ['X'], cw: [14, 26],
  },
  HB: {
    name: 'Volta do Conto', s: 13, a: 6, r: 18,
    anim: [[0, 'ready'], [6, { p: 'lncVolta', hip: [-6, -74], ln: -8, hF: [20, -10], sa: -96 }, 'o'], [13, { p: 'lncVolta', hip: [4, -72], ln: 14, sa: -200, gh: 0.6 }, 'snap'], [19, { p: 'lncVolta', sa: -214, gh: 0.3 }],
      [27, { p: 'lncVolta', sa: -170, gh: 0 }, 'o'], [37, { p: 'ready', sa: 26 }, 'sine']],
    vel: [[0, 0], [8, 80], [14, 0]],
    hits: [{ f: 13, n: 6, box: [-90, -150, 210, 130], dmg: 58, stun: 24, bstun: 15, kb: [420, -80], stop: 7, h: 'mid', fx: 'lncPancada', sfx: 'lncHaste', big: 1 }],
    ev: [[13, 'lncHasteFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Chamada no Alto', s: 12, a: 10, r: 12, air: true, special: true, landLag: 10,
    desc: 'Ergue a lança no meio do salto e fica um instante parado no ar: o céu escolhe de novo.',
    anim: [[0, 'lncCai'], [6, { p: 'lncArAlto', zap: 0.6 }, 'o'], [8, { p: 'lncCeu', hip: [0, -90], fB: [-10, -20], zap: 1 }, 'o'], [22, { p: 'lncCeu', hip: [0, -92], fB: [-10, -20], hd: -32, zap: 1 }], [34, { p: 'lncCai', zap: 0 }, 'sine']],
    script: lncPairar,
    hits: [],
    lncUp: [8, 22], lncCall: 12, lncGanho: LNC_JS,
    ev: [[6, 'lncChamaFx'], [8, 'lncCoroaFx']],
  },
  JSD: {
    name: 'Fio de Prumo', s: 9, a: 20, r: 12, air: true, special: true, landEnds: true, landLag: 16,
    desc: 'Desce reto com a ponta para baixo e crava: o pouso aterra a carga.',
    anim: [[0, 'lncCai'], [5, { p: 'lncArAlto', zap: 0.5 }, 'o'], [9, { p: 'lncPrumo', gh: 0.5, zap: 1 }, 'snap'], [29, { p: 'lncPrumo', gh: 0.5 }], [41, { p: 'lncCai', gh: 0 }, 'sine']],
    impulse: [[9, 1500, 0]],
    hits: [{ f: 9, n: 20, seg: LNC_PONTA, pad: 18, dmg: 56, stun: 22, bstun: 14, kb: [200, -240], akb: [160, 820], gb: true, stop: 7, h: 'high', fx: 'lncFuro', sfx: 'lncEstoca', big: 1, chip: 4, lncTip: true }],
    onLand(M, F, O) { const t = lncTerra(M, F, O, { x: 14, fwd: 0.6, back: 0.6 }); emit(M, 'mvfx', F, { name: 'lncPousoFx', o: { x: 14, terra: t ? 1 : 0 }, mv: 'JSD' }); },
    ev: [[9, 'lncRiscoFx']],
  },
  // ---------- supremo ----------
  X: {
    name: 'O Ponto Mais Alto', super: true, special: true, freeze: 20,
    desc: 'Ergue o rival na ponta da lança e chama a tempestade inteira.',
    s: 18, a: 8, r: 24,
    anim: [[0, 'ready'], [6, { p: 'lncRecolhe', hip: [-22, -62], ln: -16, zap: 1 }, 'o'], [16, { p: 'lncRecolhe', hip: [-24, -60], ln: -20, zap: 1 }], [18, { p: 'lncLinha', gh: 0.6, zap: 1 }, 'snap'],
      [26, 'lncLinha'], [36, { p: 'lncLonga', gh: 0, zap: 0.2 }, 'o'], [50, 'ready', 'sine']],
    // recolhe no flash e dispara ainda com o tempo parado; para com a ponta no rival
    script(M, F, O, f) {
      if (f < 8) F.vx = 0;
      else if (f <= 24) chaseTo(F, O, 200, 1400);
      else F.vx *= 0.8;
    },
    hits: [{ f: 18, n: 8, seg: LNC_PONTA, pad: 24, dmg: LNC_X_ABRE, stun: 40, bstun: 26, kb: [60, -160], stop: 10, h: 'mid', fx: 'lncFuro', sfx: 'lncXFisga', chip: 24, g: 60, big: 2, cine: 'lncAlto' }],
    ev: [[2, 'lncXChama'], [18, 'lncRiscoFx']],
  },
});

// ---------- cinemática do supremo: O Ponto Mais Alto ----------
// A estocada prende; a asa da guarda fisga o cinto; ele faz alavanca, crava o conto e põe a lança DE PÉ com o rival
// pendurado lá em cima (o ponto mais alto do palco); recua dois passos deslizados; três raios descem pelo rival, pela
// haste e saem pelo conto (regra 2 na tela); ele arranca a lança, o rival cai; a linha inteira do corpo o atravessa e o
// quarto raio cai NA PONTA no instante do contato. A lança solta e o céu são do fx/storm-cine.js.
LNC_DEF.anims['cine.lncAlto'] = {
  k: [
    [0, { p: 'lncLinha', zap: 1 }], [18, { p: 'lncLinha', hip: [22, -56], zap: 0.6 }], [22, { p: 'lncLonga', sa: 8, zap: 0.4 }, 'snap'],
    // a alavanca: o conto desce, a ponta sobe com ele em cima
    [30, { p: 'lncAlavanca', sa: -30 }, 'o'], [36, { p: 'lncAlavanca', sa: -64 }, 'sine'], [44, { p: 'lncPega', sa: -90, sg: 128 }, 'o'], [46, { p: 'lncPega', sa: -90, sg: 128, spear: 0 }],
    // dois passos deslizados para trás, sem a lança
    [52, 'lncSemLanca', 'o'], [60, { p: 'lncSemLanca', hip: [-10, -78] }, 'sine'], [70, { p: 'lncMaoCeu' }, 'o'], [98, { p: 'lncMaoCeu', hd: -32 }, 'sine'],
    [100, { p: 'lncMaoCeu', hip: [-8, -84], ln: -14 }, 'snap'], [128, { p: 'lncMaoCeu' }, 'sine'], [130, { p: 'lncMaoCeu', hip: [-8, -84], ln: -16 }, 'snap'], [158, { p: 'lncMaoCeu' }, 'sine'],
    [160, { p: 'lncMaoCeu', hip: [-10, -82], ln: -20 }, 'snap'], [180, 'lncSemLanca', 'sine'],
    // volta, fecha a mão na haste e arranca
    [194, { p: 'lncPega', spear: 0 }, 'o'], [196, { p: 'lncPega', spear: 1, zap: 1 }], [204, { p: 'lncAlto', zap: 1 }, 'o'], [216, { p: 'lncRecolhe', hip: [-22, -62], ln: -16, zap: 1 }, 'o'],
    [228, { p: 'lncRecolhe', hip: [-26, -58], ln: -22, zap: 1 }], [LNC_X_LINHA, { p: 'lncLinha', gh: 0.6, zap: 1 }, 'snap'], [LNC_X_FIM, { p: 'lncLinha', hip: [28, -52], zap: 1, glow: 1 }],
    [LNC_X_FIM + 16, { p: 'lncLinha', zap: 0.6, glow: 0 }], [LNC_X_LEN - 12, { p: 'lncLonga', zap: 0, gh: 0 }, 'o'], [LNC_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.lncAlto = {
  len: LNC_X_LEN, aAnim: 'cine.lncAlto',
  vAnim: [[0, 'cineHit'], [20, 'cinePinned'], [44, 'lncNoAlto'], [196, 'cineFall'], [212, 'dizzy']],
  setup(M, A, D) {
    lncInit(M, A);
    const f = A.face, lim = lncLim() - 40;
    // o lugar em que a lança fica de pé: onde o rival estava, com folga das paredes para a linha final
    const px = clamp(D.x, -lim + 320, lim - 320);
    emit(M, 'lncXSetup', A, { target: D.slot, px, side: f });
    return {
      a: [
        [0, A.x, 0], [20, px - f * 200, 0, 'o'], [36, px - f * 110, 0, 'sine'], [44, px - f * 46, 0, 'o'],
        // os dois passos deslizados para trás
        [52, px - f * 100, 0, 'o'], [56, px - f * 100, 0], [64, px - f * 160, 0, 'o'], [180, px - f * 160, 0],
        [194, px - f * 46, 0, 'io'], [200, px - f * 46, 0], [216, px - f * 250, 0, 'o'], [228, px - f * 260, 0],
        [LNC_X_LINHA + 2, px - f * 185, 0, 'o'], [LNC_X_LEN, px - f * 185, 0],
      ],
      v: [[0, D.x, D.y], [20, px, -40, 'o'], [30, px - f * 6, -60, 'sine'], [44, px, -176, 'o'], [196, px, -176], [212, px + f * 8, 0, 'i2'], [LNC_X_FIM - 1, px + f * 8, 0]],
    };
  },
  events: [
    [20, 'lncXFisga'], [36, 'lncXErgue'], [60, 'lncXCeu'],
    ...LNC_X_RAIOS.map(([f], i) => [f, 'lncXRaio', { n: i }]),
    ...LNC_X_RAIOS.map(([f, dmg]) => [f, 'dmg', { dmg, fx: 'lncRaioHit', sfx: 'lncXRaio', big: 1 }]),
    [196, 'lncXSolta'], [LNC_X_LINHA, 'lncXLinha'], [LNC_X_LINHA, 'dmg', { dmg: LNC_X_LINHA_DMG, fx: 'lncFuro', sfx: 'lncEstoca', big: 1 }],
    [LNC_X_FIM, 'lncXFim'],
  ],
  // o golpe final leva um quarto da Carga a mais (até 25); depois, Carga 0. A direção do golpe final sai das posições
  // (o rival está à frente da ponta): se o motor não a der, o rival sai para esse lado mesmo assim
  step(M, A, D, f) {
    if (f === LNC_X_FIM + 1 && !(Number.isFinite(D.vx) && D.vx * A.lncXLado > 0)) D.vx = A.lncXLado * LNC_X_FIM_KB;
    if (f !== LNC_X_FIM) return;
    A.lncXLado = sgn(D.x - A.x) || A.face;
    const extra = Math.floor((A.lncQ || 0) / 4);
    if (extra > 0 && D.hp > 1) { D.hp = Math.max(1, D.hp - extra); D.comboDmg += extra; emit(M, 'lncXCarga', A, { target: D.slot, dmg: extra, px: D.x, py: D.y - 110 }); }
    lncSet(M, A, 0, 'supremo');
  },
  final: { f: LNC_X_FIM, hit: { dmg: LNC_X_FIM_DMG, stun: 44, kb: [LNC_X_FIM_KB, -520], akb: [LNC_X_FIM_KB, -520], wb: true, stop: 16, h: 'mid', fx: 'lncXHit', sfx: 'lncXFim', big: 2 }, impact: { ink: [20, 12, 42], paper: [245, 212, 90] } },
  cam: [[0, 'victim', 1.1], [20, 'victim', 1.2], [44, 'victim', 0.86], [64, 'mid', 0.74], [100, 'victim', 0.8], [160, 'victim', 0.76], [196, 'mid', 0.9], [226, 'mid', 1.0],
    [LNC_X_LINHA, 'victim', 1.25], [LNC_X_FIM, 'victim', 1.45], [LNC_X_FIM + 20, 'mid', 0.9], [LNC_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// Lê as duas coisas que o kit pede: QUEM ESTÁ MAIS ALTO (chama o céu quando o rival sai do chão subindo, ou de longe,
// com o rival parado) e QUEM ESTÁ ATERRADO (com Carga, crava a Terra em quem pisa no chão; em Ponta Viva procura o
// acerto de ponta). Anda em vez de correr quando tem carga, e responde corrida e dash com a Estocada de Parada.
function lncAiHook(AI, M, F, O, dist) {
  if (F.lncRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), q = F.lncQ, chao = O.y >= -1;
  if (!(F.cd.SD > 0)) {
    // o rival saiu do chão subindo: no quadro 18 ele é o ponto mais alto
    if (O.y < -30 && O.vy < -200 && dist < 520 && O.st !== 'juggle' && R() < 0.6) return aiPress(AI, F, 'SD');
    // de longe, com o rival parado: o raio cai na lança (+45)
    if (dist > 400 && chao && O.st !== 'attack' && O.st !== 'run' && O.st !== 'dash' && q < 60 && R() < 0.1) return aiPress(AI, F, 'SD');
  }
  // corrida e dash vindo: recua e deixa o ferro
  if ((O.st === 'run' || O.st === 'dash') && dist > 130 && dist < 340 && R() < 0.22) return aiPress(AI, F, 'SB');
  // a Terra: com Carga, em quem pisa no chão, dentro do alcance da onda
  if (q >= 35 && chao && dist > 170 && dist < 480 && R() < 0.26) {
    const alcance = LNC_TERRA_BASE + LNC_TERRA_K * q;
    if (dist < 185 + alcance && dist < 300 && R() < 0.4) return aiPress(AI, F, 'H');
    if (dist < 130 + alcance) return aiPress(AI, F, 'HD');
    // longe demais para a estaca: vai de vara e aterra no pouso
    if (dist > 300 && dist < 440 && R() < 0.5) return aiPress(AI, F, 'SU');
  }
  // Ponta Viva: procura o acerto de ponta no rival aterrado (a Descarga Plena)
  if (F.lncViva && chao) {
    if (dist > 140 && dist < 250 && R() < 0.14) return aiPress(AI, F, R() < 0.5 ? 'HF' : 'LF');
    if (dist >= 250 && dist < 470 && R() < 0.09) return aiPress(AI, F, 'SF');
  }
  // com carga, anda em vez de correr (correr arrasta a ponta); sem carga, o passo deslizado é que carrega
  if (F.st !== 'run' && O.st !== 'attack' && dist > 250 && dist < 620 && R() < (q >= LNC_SALTO ? 0.12 : 0.06)) {
    AI.plan = [{ bits: fwdBit(F), n: 12 + Math.floor(R() * 16) }];
    return fwdBit(F);
  }
  if (F.st !== 'run' && O.st !== 'attack' && dist > 170 && dist <= 250 && q < LNC_VIVA && R() < 0.04) {
    AI.plan = [{ bits: backBit(F), n: 8 + Math.floor(R() * 10) }];
    return backBit(F);
  }
  return undefined;
}

// todas as chaves declaradas: o AI_PLUS só sobrescreve o que declara, e o AI_DATA.storm de src/ai/ai.js ainda tem a
// rota do kit antigo
AI_PLUS.storm = {
  plan: 'poke', range: 220, keep: 240,
  poke: ['L1', 'LF', 'LD', 'HF'], antiAir: ['SD', 'HU', 'LU'], far: ['SD', 'HD'], mid: ['SF', 'HF', 'SB'], approach: ['LF', 'SF'], reflect: 'SN',
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['K', 'K2', 'KC'], ['L1', 'L2', 'HF'], ['HU', 'SD']],
  punish: [['L1', 'L2', 'HF'], ['H']],
  aiHook: lncAiHook,
};
