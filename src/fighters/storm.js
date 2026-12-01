// Lança da Tempestade (MOTOR 4.5) — o para-raios da própria tempestade. Ele não solta raios: oferece um caminho. O céu
// escolhe o ponto mais alto, a lança guarda o que caiu nela e a carga só vai embora por um corpo que toque o chão.
// Lanceiro de arma longa (210), adulto jovem de ombros largos: guarda BAIXA E LONGA (a ponta a um palmo do chão, 190 à
// frente), lenço roxo em duas pontas, tiara com a crista em raio, ombreira de três lâminas no braço da frente, couraça
// lamelar curta, braçadeiras de cobre, saiote, grevas e sola de corda.
// Mecânica (moves/storm.js): CÉU E TERRA — a Carga na ponta (0 a 100), o raio que cai no ponto mais alto e a descarga
// que só sai por onde há terra. Desenho em draw-storm.js e draw-storm-rig.js; perfil de movimento em
// draw-storm-motion.js; efeitos em fx/storm*.js; sons em audio/sfx-storm.js.
// CORPO E CAIXA: `ready` mantém hip [-4, -76], ln 10 e hd 0 ao pé da letra — a caixa de pé (hurtStand) sai só daí e do
// rig, e dezenas de testes alheios medem golpes contra ela. A guarda baixa é do desenho (hooks.pre do perfil).
'use strict';

// toda pose declara lança, brilho, faísca e giro: senão o ajuste de uma chave vaza para as seguintes. Membros no
// alcance (ppFitLimbs, src/fighters/limb-fit.js): membro 100% esticado gira no corpo em cadeia
const LNC_POSE0 = { glow: 0, zap: 0, rot: 0, aux: 0, spear: 1, sa: 26, sg: 48, sb: 6 };
function lncPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = ppFitLimbs(Object.assign({}, LNC_POSE0, lib[k]));
  return out;
}

const LNC_DEF = {
  id: 'storm',
  name: 'Lança da Tempestade',
  short: 'TEMPESTADE',
  glyph: '雷',
  engine: 4.5,
  desc: 'O raio cai no ponto mais alto, e a carga só sai por onde há terra. Andar deslizando carrega a ponta da lança; correr a arrasta no chão e gasta. ↓ + especial chama o céu: se o rival estiver mais alto que a ponta, o raio é dele. Ponta carregada descarrega em quem pisa no chão, ou na terra.',
  stats: {
    hp: 1110, walkF: 282, walkB: 228, run: 650,
    dashV: 1040, dashF: 15, dashInv: [2, 9], bdashV: 900, bdashF: 18, bdashInv: [1, 11],
    jumpV: 1490, jump2V: 1140, jumpX: 380, airAccel: 2530, airMax: 370, jumpPre: 5,
    gravity: 3450, fallMax: 1700, maxJumps: 2, weight: 1,
    airDashes: 1, airDashV: 1180, airDashF: 12, airDashInv: [1, 6], wallJumpX: 660,
  },
  rig: { scale: 1, weapon: 'spear', spearLen: 210, staffMass: 0.7 },
  look: {
    accent: '#7b52d6', ghost: '#f5d45a', tint: '#3f7397', glowRGB: '255,225,110',
    pumpArms: false,
    // o rastro é só da ponta (FXD.lncRastro): o leque genérico do 3.0 fica desligado
    smear: 0, smearRGB: '150,120,255',
    // pano com física: as duas pontas do lenço e as duas abas do saiote (borda dourada)
    cloth: [
      { type: 'strip', lnc: 'lenco', bone: ['neck', 'head'], at: 0.08, cols: 3, rows: 11, w: 15, len: 128, color: '#6a46c4', edge: '#1b1233', line: 'rgba(27,18,51,0.45)', sheen: 'rgba(214,196,255,0.34)', tatter: 0.16, wind: 520, lift: 1.05, grav: 900, layer: 'back', seed: 23 },
      { type: 'strip', lnc: 'lenco2', bone: ['neck', 'head'], at: 0.02, cols: 2, rows: 8, w: 11, len: 86, color: '#5a3ab0', edge: '#1b1233', wind: 600, lift: 1.2, grav: 820, layer: 'back', seed: 31 },
      { type: 'strip', lnc: 'saioteB', bone: ['hip', 'neck'], at: 0.04, cols: 2, rows: 6, w: 30, len: 64, color: '#2d2740', edge: '#d3b64c', line: 'rgba(0,0,0,0)', wind: 240, lift: 0.5, flare: 1.5, grav: 1100, layer: 'back', seed: 41 },
      { type: 'strip', lnc: 'saioteF', bone: ['hip', 'neck'], at: 0.02, cols: 2, rows: 6, w: 26, len: 64, color: '#3a3154', edge: '#d3b64c', line: 'rgba(0,0,0,0)', wind: 240, lift: 0.5, flare: 1.4, grav: 1100, layer: 'front', seed: 47 },
    ],
  },
  poses: lncPoses({
    // ---- guarda ----
    // a mão de trás alta junto ao peito segura o conto, a da frente baixa na coxa; a haste desce em diagonal e a ponta
    // fica a um palmo do chão, 190 à frente. Quadril, tronco e cabeça são os de sempre (a caixa de pé sai daqui)
    ready: { hip: [-4, -76], ln: 10, hd: 0, hF: [39, 40], hB: [2, 22], fF: [38, 0], fB: [-46, 0], sa: 26, sg: 48, sb: 6 },
    // defesa: afunda atrás da haste, que sobe de pé na diagonal; o conto quase no chão
    guard: { hip: [-12, -70], ln: -2, hd: 10, hF: [34, -22], hB: [12, 40], fF: [34, 0], fB: [-46, 0], sa: -70, sg: 140, sb: 56 },
    // corrida: uma mão só, no conto, e a ponta arrasta no piso ATRÁS dele. A pose deixa a lança à frente e baixa (sa 30,
    // a ponta acima do piso: o corpo físico prende as pontas no chão e girar por dentro dele erguia a mão por cima da
    // cabeça); a volta até atrás, rente ao piso, é da vista (draw-storm-motion.js, lncArrasto)
    run: { hip: [8, -78], ln: 30, hd: -14, hF: [-18, 46], hB: [34, 8], fF: [18, 0], fB: [-18, 0], sa: 30, sg: 20, sb: -1 },
    // ---- poses assinatura ----
    // a guarda baixa e longa como o desenho a mostra (o perfil mistura sobre a `ready`): peso 60% atrás
    lncGuarda: { hip: [-8, -70], ln: 14, hd: -4, hF: [42, 38], hB: [4, 22], fF: [46, 0], fB: [-52, 0], sa: 25, sg: 48, sb: 6 },
    // alerta: a ponta sobe da canela para a garganta do rival, o calcanhar de trás levanta, a mão de trás desce ao quadril
    lncAlerta: { hip: [-10, -72], ln: 6, hd: -2, hF: [44, 14], hB: [-6, 40], fF: [40, 0], fB: [-44, -7], sa: -6, sg: 62, sb: 16 },
    // do pé de trás à ponta numa linha só (investidas)
    lncLinha: { hip: [26, -54], ln: 46, hd: -16, hF: [58, -8], hB: [-40, -22], fF: [80, 0], fB: [-40, 0], sa: -5, sg: 44, sb: -1, zap: 0.5 },
    // joelho de garça: o braço da frente estica a lança reta ao céu
    lncCeu: { hip: [-6, -88], ln: -8, hd: -28, hF: [8, -62], hB: [-44, -18], fF: [24, -42], fB: [-10, 0], sa: -90, sg: 74, sb: -1, zap: 1 },
    // cravada: o tronco por cima da haste, a ponta no chão à frente
    lncCrava: { hip: [10, -60], ln: 38, hd: -6, hF: [44, 6], hB: [6, -24], fF: [50, 0], fB: [-46, 0], sa: 56, sg: 100, sb: 56 },
    // a vara: pendurado na haste de pé, os dois pés fora do chão
    lncVara: { hip: [0, -92], ln: 26, hd: 2, hF: [34, -34], hB: [22, 4], fF: [-18, -34], fB: [-38, -22], sa: 84, sg: 62, sb: 18 },
    // ---- locomoção ----
    lncAgacha: { hip: [-6, -54], ln: 24, hd: -4, hF: [30, 6], hB: [8, 30], fF: [34, 0], fB: [-36, 0], sa: -84, sg: 150, sb: 104 },
    // subindo: lança de pé rente ao corpo, joelho da frente alto
    lncSobe: { hip: [0, -90], ln: 2, hd: -10, hF: [14, -30], hB: [8, 22], fF: [22, -42], fB: [-10, -12], sa: -86, sg: 112, sb: 60 },
    // ápice: lança na horizontal sob os joelhos encolhidos
    lncApice: { hip: [0, -90], ln: 18, hd: 6, hF: [26, 56], hB: [-22, 54], fF: [26, -58], fB: [-2, -52], sa: 2, sg: 112, sb: 62 },
    // caindo: a ponta para baixo e para a frente, procurando o chão
    lncCai: { hip: [0, -90], ln: 12, hd: 4, hF: [34, 8], hB: [4, -18], fF: [22, -14], fB: [-18, -4], sa: 54, sg: 72, sb: 24 },
    lncPouso: { hip: [2, -54], ln: 26, hd: -6, hF: [36, 20], hB: [10, -14], fF: [34, 0], fB: [-36, 0], sa: 70, sg: 118, sb: 70 },
    lncDash: { hip: [16, -62], ln: 38, hd: -16, hF: [50, 16], hB: [-44, -8], fF: [56, -4], fB: [-52, -10], sa: 8, sg: 60, sb: -1 },
    lncRecuo: { hip: [-12, -86], ln: -16, hd: 8, hF: [30, 18], hB: [-8, 30], fF: [32, -18], fB: [-28, -30], sa: 14, sg: 70, sb: 24 },
    lncArDash: { hip: [0, -88], ln: 50, hd: -24, hF: [50, 6], hB: [-40, -6], fF: [-22, -38], fB: [-46, -28], sa: 2, sg: 50, sb: -1 },
    lncParede: { hip: [-14, -74], ln: -8, hd: 6, hF: [-30, -20], hB: [-34, 14], fF: [12, -34], fB: [-34, -8], sa: 196, sg: 150, sb: 110 },
    lncParedeSai: { hip: [8, -86], ln: 32, hd: -12, hF: [40, 10], hB: [-36, 6], fF: [16, -44], fB: [-44, -10], sa: 20, sg: 70, sb: -1 },
    lncRola: { hip: [0, -86], ln: 30, hd: 14, hF: [26, 26], hB: [12, 34], fF: [28, -50], fB: [4, -40], sa: 6, sg: 105, sb: 40 },
    // ---- apanhando: a lança acompanha (sobe no golpe alto, cai no médio, é muleta no tonto e apoio na levantada) ----
    lncHitAlto: { hip: [-14, -82], ln: -30, hd: -26, hF: [30, -30], hB: [-28, 8], fF: [26, 0], fB: [-36, 0], sa: -112, sg: 104, sb: -1 },
    lncHitMeio: { hip: [2, -78], ln: 36, hd: 22, hF: [22, 40], hB: [-10, 40], fF: [26, 0], fB: [-30, 0], sa: 44, sg: 96, sb: 36 },
    lncHitBaixo: { hip: [-8, -62], ln: 34, hd: 22, hF: [30, 38], hB: [0, 46], fF: [32, 0], fB: [-26, 0], sa: 30, sg: 108, sb: 40 },
    lncVoa: { hip: [0, -88], ln: -32, hd: -24, hF: [40, -44], hB: [20, -54], fF: [36, -24], fB: [12, -44], sa: -136, sg: 100, sb: -1 },
    lncDeitado: { hip: [0, -16], ln: -88, hd: -6, hF: [36, -20], hB: [-24, 4], fF: [70, -10], fB: [50, -26], sa: -4, sg: 112, sb: -1 },
    lncAjoelha: { hip: [-4, -46], ln: 20, hd: 6, hF: [40, -4], hB: [18, 26], fF: [30, 0], fB: [-36, 0], sa: 80, sg: 62, sb: 22 },
    lncCambaleia: { hip: [-14, -80], ln: -22, hd: -12, hF: [-6, 8], hB: [-40, -8], fF: [20, 0], fB: [-36, 0], sa: -144, sg: 98, sb: -1 },
    lncTonto: { hip: [-2, -80], ln: -6, hd: 18, hF: [30, 26], hB: [-8, 50], fF: [18, 0], fB: [-20, 0], sa: 78, sg: 44, sb: -1 },
    // ---- cenas ----
    lncDePe: { hip: [0, -86], ln: 4, hd: -2, hF: [10, 56], hB: [-10, 56], fF: [14, 0], fB: [-14, 0], spear: 0 },
    // a mão da frente fecha na haste cravada (entrada) e arranca
    lncPega: { hip: [8, -80], ln: 16, hd: -6, hF: [46, -10], hB: [-24, 30], fF: [30, 0], fB: [-30, 0], sa: -92, sg: 138, sb: -1 },
    // vitória: o conto cravado, a lança de pé, a outra mão tira a tiara (aux = 1: a tiara sai da cabeça)
    lncVitoria: { hip: [0, -86], ln: 2, hd: 10, hF: [30, -6], hB: [-22, 34], fF: [16, 0], fB: [-18, 0], sa: -90, sg: 142, sb: -1, aux: 1 },
  }),
  anims: {
    // o impulso: crava o conto atrás e a haste verga
    prejump: { k: [[0, 'ready'], [5, 'lncAgacha', 'o']], blend: 2 },
    jump: { k: [[0, 'lncAgacha'], [4, 'lncSobe', 'o'], [20, 'lncSobe', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'lncAgacha'], [4, { p: 'lncSobe', ln: -12 }, 'o'], [20, { p: 'lncSobe', ln: -8 }, 'sine']], blend: 1 },
    fall: { k: [[0, 'lncApice'], [12, 'lncCai', 'sine']], blend: 5 },
    // segundo pulo: a lança gira uma volta como hélice numa mão e ele sobe atrás dela
    jump2: { k: [[0, { p: 'lncApice', sa: 0, sb: -1, sg: 105 }], [6, { p: 'lncSobe', sa: 180, sb: -1, sg: 105, hF: [26, -40] }, 'l'], [12, { sa: 360 }, 'l'], [18, { p: 'lncSobe', sa: 274, sg: 112 }, 'o'], [26, 'lncCai', 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'lncApice', sa: 0, sb: -1, sg: 105 }], [6, { p: 'lncSobe', sa: -180, sb: -1, sg: 105, hF: [26, -40], ln: -10 }, 'l'], [12, { sa: -360 }, 'l'], [18, { p: 'lncSobe', sa: -446, sg: 112 }, 'o'], [26, 'lncCai', 'sine']], blend: 1 },
    // pouso: o conto bate um quadro antes dos pés, a haste verga e ele assenta
    land: { k: [[0, { p: 'lncPouso', sq: 0.86 }], [3, { p: 'lncPouso', sq: 0.98 }, 'o'], [11, { p: 'ready', sq: 1 }, 'sine']], blend: 1 },
    dash: { k: [[0, 'ready'], [3, { p: 'lncDash', gh: 0.45 }, 'o'], [11, { p: 'lncDash', gh: 0.3, hip: [20, -60] }], [16, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    backdash: { k: [[0, 'ready'], [3, { p: 'lncRecuo', gh: 0.6 }, 'o'], [12, { p: 'lncRecuo', gh: 0.3, sa: 18 }], [19, { p: 'ready', gh: 0 }, 'sine']], blend: 2 },
    airdash: { k: [[0, { p: 'lncArDash', gh: 0.9 }], [3, { p: 'lncArDash', gh: 0.9, ln: 56 }, 'o'], [10, { p: 'lncArDash', gh: 0.4 }], [14, { p: 'lncCai', gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'lncRecuo', gh: 0.8 }], [3, { p: 'lncRecuo', gh: 0.8, ln: -26 }, 'o'], [10, { p: 'lncRecuo', gh: 0.4 }], [14, { p: 'lncCai', gh: 0 }, 'sine']], blend: 1 },
    // a ponta crava na parede e ele fica pendurado na haste
    wallSlide: { k: [[0, { p: 'lncParede', sq: 0.94 }], [4, { p: 'lncParede', sq: 1 }, 'o'], [30, { p: 'lncParede', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'lncParede'], [3, 'lncParedeSai', 'snap'], [8, { p: 'lncRola', rot: -140 }, 'o'], [14, { p: 'lncRola', rot: -330 }], [20, { p: 'lncCai', rot: -360 }, 'sine']], blend: 1 },
    // freada (10 quadros): o calcanhar da frente crava e a lança vem de trás num arco rasteiro, a ponta riscando o chão
    brake: {
      k: [[0, { p: 'run', hip: [-10, -68], ln: -6, hd: 4, fF: [50, 0], fB: [-30, 0] }], [4, { hip: [-14, -64], ln: -12, hF: [22, 44], hB: [20, 4], sa: 100, sg: 132, sb: 96, sbw: 1 }, 'o'],
        [7, { hip: [-10, -68], ln: 0, hF: [34, 42], sa: 50, sg: 80, sb: 34 }, 'l'], [9, 'ready', 'sine'], [10, 'ready']],
      blend: 2,
    },
    block: { k: [[0, 'guard']], blend: 3 },
    blockHit: { k: [[0, { p: 'guard', hip: [-22, -66], ln: -12, hd: 14, sa: -78 }], [3, { p: 'guard', hip: [-18, -68], sa: -74 }, 'o'], [12, 'guard', 'sine']], blend: 1 },
    parry: { k: [[0, { p: 'guard', ln: 6, hip: [4, -72], sa: -54 }], [3, { p: 'lncAlerta', ln: 12, hip: [8, -72] }, 'o'], [12, 'ready', 'sine']], blend: 1 },
    hitHigh: { k: [[0, { p: 'lncHitAlto', ln: -14, hd: -8 }], [4, { p: 'lncHitAlto', ln: -36, hd: -30 }, 'o'], [9, 'lncHitAlto'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'lncHitMeio', ln: 22 }], [4, { p: 'lncHitMeio', ln: 44, hd: 28 }, 'o'], [9, 'lncHitMeio'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'lncHitBaixo'], [4, { p: 'lncHitBaixo', hip: [-8, -54], ln: 40 }, 'o'], [9, 'lncHitBaixo'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    launch: { k: [[0, { p: 'lncVoa', ln: -12 }], [6, 'lncVoa', 'o'], [26, { p: 'lncVoa', rot: -55, sa: -200 }], [60, { p: 'lncVoa', rot: -110, sa: -250 }]], blend: 1 },
    airHit: { k: [[0, { p: 'lncVoa', ln: -44, hd: -30 }], [5, 'lncVoa', 'o'], [24, { p: 'lncVoa', rot: -40, sa: -190 }], [60, { p: 'lncVoa', rot: -90, sa: -230 }]], blend: 1 },
    wallSplat: { k: [[0, { p: 'lncHitMeio', sq: 0.9, ln: 50 }], [4, { p: 'lncVoa', rot: 20 }, 'o'], [30, { p: 'lncVoa', rot: -60 }]], blend: 1 },
    knockdown: { k: [[0, { p: 'lncDeitado', sq: 0.82 }], [4, { p: 'lncDeitado', sq: 1.04 }, 'o'], [9, 'lncDeitado', 'sine']], blend: 2 },
    getup: { k: [[0, 'lncDeitado'], [7, { p: 'lncAjoelha', ln: 30 }, 'o'], [15, 'lncAjoelha'], [24, 'ready', 'sine']], blend: 1 },
    tech: { k: [[0, { p: 'lncRola', rot: 0 }], [14, { p: 'lncRola', rot: -360 }, 'l'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'lncRola', rot: 0 }], [14, { p: 'lncRola', rot: 360 }, 'l'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    airRecover: { k: [[0, { p: 'lncRola', rot: 0 }], [12, { p: 'lncRola', rot: -360 }, 'o2'], [20, { p: 'lncCai', rot: -360 }, 'sine']], blend: 1 },
    dizzy: { k: [[0, 'lncTonto'], [22, { p: 'lncTonto', ln: -16, hd: 26, hip: [-8, -78] }], [44, 'lncTonto']], loop: true, len: 44, blend: 4 },
    stagger: { k: [[0, { p: 'lncCambaleia', ln: -10 }], [5, { p: 'lncCambaleia', ln: -32, hd: -20 }, 'o'], [24, 'lncCambaleia'], [34, 'ready', 'sine']], blend: 1 },
    // nocaute: a lança escapa da mão (o aparelho a mostra girando e cravando de pé ao lado dele)
    ko: { k: [[0, { p: 'lncVoa', ln: -20 }], [5, { p: 'lncVoa', spear: 1 }, 'o'], [6, { p: 'lncVoa', spear: 0 }], [30, { p: 'lncVoa', rot: -60, spear: 0 }], [70, { p: 'lncVoa', rot: -120, spear: 0 }]], blend: 1 },
    koDown: { k: [[0, { p: 'lncDeitado', sq: 0.8, spear: 0 }], [5, { p: 'lncDeitado', sq: 1.05, spear: 0 }, 'o'], [12, { p: 'lncDeitado', spear: 0 }, 'sine'], [80, { p: 'lncDeitado', hd: -12, spear: 0 }]], blend: 2 },
    timeLose: { k: [[0, 'ready'], [20, { p: 'lncAjoelha', ln: 28, hd: 20 }, 'sine']], blend: 4 },
    // ---- gestos soltos (camada aditiva sobre a guarda; o ângulo da lança entra pelo hooks.pre do perfil) ----
    // bate o conto duas vezes no chão, testando a terra
    'fid.lncConto': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [30, 4], hB: [16, 30], sa: -82, sg: 150, sb: 108 }, 'o'], [12, { p: 'ready', hF: [30, 12], hB: [16, 38], sa: -84, sg: 150, sb: 108 }, 'snap'],
        [17, { p: 'ready', hF: [30, 2], hB: [16, 28], sa: -82, sg: 150, sb: 108 }, 'o'], [21, { p: 'ready', hF: [30, 12], hB: [16, 38], sa: -84, sg: 150, sb: 108 }, 'snap'], [28, { p: 'ready', hF: [30, 6], hd: 8, sa: -82, sg: 150, sb: 108 }, 'sine'], [42, 'ready', 'sine']],
      blend: 3,
    },
    // recolhe a haste até a guarda chegar à mão, alisa a borla e sacode a mão (o choque é do aparelho, com Carga ≥ 25)
    'fid.lncBorla': {
      k: [[0, 'ready'], [10, { p: 'ready', hF: [30, 30], hB: [34, 6], sa: 10, sg: 150, sb: -1, hd: 6 }, 'o'], [18, { p: 'ready', hF: [30, 30], hB: [44, 14], sa: 10, sg: 150, sb: -1, hd: 8 }, 'sine'],
        [22, { p: 'ready', hF: [30, 30], hB: [20, -10], sa: 10, sg: 150, sb: -1, hd: -4 }, 'snap'], [26, { p: 'ready', hF: [30, 30], hB: [28, 2], sa: 10, sg: 150, sb: -1 }, 'o'], [30, { p: 'ready', hF: [30, 30], hB: [18, -8], sa: 10, sg: 150, sb: -1 }, 'snap'], [46, 'ready', 'sine']],
      blend: 3,
    },
    // uma volta da lança no pulso (o giro da entrada antiga)
    'fid.lncGiro': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [38, -6], hB: [-20, 30], sa: 0, sg: 105, sb: -1 }, 'o'], [14, { p: 'ready', hF: [34, -12], hB: [-24, 26], sa: 180, sg: 105, sb: -1 }, 'l'],
        [22, { p: 'ready', hF: [38, -4], hB: [-20, 30], sa: 360, sg: 105, sb: -1 }, 'l'], [34, { p: 'ready', sa: 386 }, 'sine']],
      blend: 3,
    },
    // olha o céu
    'fid.lncCeu': { k: [[0, 'ready'], [12, { p: 'ready', hd: -26, ln: 4, hF: [38, 34] }, 'o'], [40, { p: 'ready', hd: -30, ln: 2, hF: [38, 32] }, 'sine'], [56, 'ready', 'sine']], blend: 4 },
    // entrada: a lança está cravada onde o raio caiu (aparelho); ele chega andando, arranca e assenta
    intro: {
      k: [
        [0, { p: 'lncDePe', hip: [-180, -86], vis: 0.02 }], [16, { p: 'lncDePe', hip: [-170, -86], vis: 0.02 }], [24, { p: 'lncDePe', hip: [-150, -84], ln: 10, vis: 1 }, 'o'],
        [44, { p: 'lncDePe', hip: [-90, -86], ln: 8, hF: [16, 52], fF: [-70, 0], fB: [-104, 0] }, 'l'], [64, { p: 'lncDePe', hip: [-36, -84], ln: 10, hF: [30, 30], fF: [-14, 0], fB: [-52, 0] }, 'l'],
        [76, { p: 'lncPega', spear: 0 }, 'o'], [80, { p: 'lncPega', spear: 1 }], [88, { p: 'lncPega', hip: [4, -72], ln: 22 }, 'o'], [96, { p: 'lncCeu', hip: [-2, -88], fF: [20, 0], zap: 1 }, 'snap'],
        [112, { p: 'lncCeu', hip: [-2, -88], fF: [20, 0], hd: -30, zap: 0.6 }], [128, { p: 'lncGuarda', zap: 0.2 }, 'o'], [146, 'ready', 'sine'],
      ],
      blend: 1,
    },
    // vitória: crava o conto, tira a tiara e o último raio cai longe, atrás dele
    victory: {
      k: [[0, 'ready'], [12, { p: 'lncPega', hF: [30, -2], sa: -88, sg: 140 }, 'o'], [18, { p: 'lncVitoria', aux: 0, hB: [10, -40] }, 'snap'], [30, { p: 'lncVitoria', aux: 0, hB: [14, -52], hd: 6 }, 'o'],
        [38, { p: 'lncVitoria', aux: 1, hB: [4, -30] }, 'o'], [52, 'lncVitoria', 'sine'], [100, { p: 'lncVitoria', hd: 14 }, 'sine']],
      blend: 3,
    },
  },
};

// reações do rival (valem para o elenco inteiro; só usam poses da biblioteca comum). `bz` é o estalo no corpo
Object.assign(GENERIC_ANIMS, {
  // Salto: o choque sobe do chão pelas pernas — o corpo estica de uma vez, os braços abrem (8 quadros)
  lncChoque: {
    k: [[0, { p: 'hit', ln: -8, hd: -12, hF: [34, -38], hB: [-30, -34], bz: 1 }], [3, { p: 'hit', ln: -18, hd: -22, hF: [40, -30], hB: [-36, -28], bz: 0.8 }, 'o'], [8, { p: 'hitFwd', bz: 0.2 }, 'sine'], [18, { p: 'ready', bz: 0 }, 'sine']],
    blend: 1, hold: 8,
  },
  // Descarga Plena: rígido, tremendo, a cabeça para trás (14 quadros)
  lncFrito: {
    k: [[0, { p: 'hit', ln: -26, hd: -30, hF: [44, -44], hB: [-38, -40], bz: 1 }], [3, { p: 'hit', ln: -20, hd: -22, hF: [38, -50], hB: [-32, -46], bz: 1 }], [6, { p: 'hit', ln: -28, hd: -32, hF: [46, -42], hB: [-40, -38], bz: 1 }],
      [9, { p: 'hit', ln: -20, hd: -24, hF: [38, -48], hB: [-34, -44], bz: 0.9 }], [14, { p: 'hitFwd', ln: 30, bz: 0.4 }, 'o'], [24, { p: 'ready', bz: 0 }, 'sine']],
    blend: 1, hold: 14,
  },
  // o conto desce de pé ao lado da cabeça de quem está caído: o susto
  lncSusto: { k: [[0, { p: 'lie', sq: 0.9 }], [3, { p: 'lie', hip: [0, -22], hd: -30, hF: [30, -44], hB: [-20, -30], fF: [66, -34], fB: [44, -44] }, 'snap'], [10, { p: 'lie', hd: -14 }, 'o']], blend: 1 },
  // equilibrado de barriga na asa da guarda, lá em cima: braços e pernas pendem e balançam
  lncNoAlto: {
    k: [[0, { p: 'lieFace', hip: [0, -30], ln: 80, hd: 20, hF: [30, 44], hB: [-6, 48], fF: [-46, 10], fB: [-30, 18], rot: 0 }], [14, { p: 'lieFace', hip: [0, -30], ln: 86, hd: 28, hF: [36, 40], hB: [0, 50], fF: [-52, 6], fB: [-34, 20], rot: 0 }, 'sine'],
      [28, { p: 'lieFace', hip: [0, -30], ln: 80, hd: 20, hF: [30, 44], hB: [-6, 48], fF: [-46, 10], fB: [-30, 18], rot: 0 }, 'sine']],
    loop: true, len: 28, blend: 2,
  },
});

// parado: a ponta nunca fica imóvel — desenha um oito, buscando; o peso troca sem tirar a sola do chão
LNC_DEF.look.idleFn = (out, t) => {
  out[PX.sa] += Math.sin(t * 1.9) * 1.1;
  out[PX.sg] += Math.sin(t * 3.8 + 0.6) * 2.2;
  out[PX['hF.1']] += Math.sin(t * 1.9 + 1.2) * 1.6;
  out[PX.hd] -= Math.sin(t * 0.9) * 1.4;
};

CHAR_DEFS.storm = LNC_DEF;
