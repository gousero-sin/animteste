// 10. Mestre da Ginga (MOTOR 4.5, prefixo `gng`). Um mestre de roda que não disputa força: pergunta. Uns 40 anos, magro
// e seco, tronco nu, calça de abadá branca de boca larga, cordão trançado verde e amarelo com duas pontas longas, dreads
// grossos presos por uma faixa amarela, um patuá no pescoço e os pés descalços. Nunca fica parado: a ginga é a guarda.
// Mecânica (moves/capoeira.js): a MALÍCIA e a PERGUNTA — a finta olha o rival num quadro marcado e o golpe que sai é a
// resposta ao que ele estava fazendo. Aparelho físico em draw-capoeira-rig.js, desenho em draw-capoeira.js, perfil de
// movimento (a ginga e o apoio de mão) em draw-capoeira-motion.js; efeitos em fx/capoeira*.js; sons em
// audio/sfx-capoeira.js. Os golpes entram em MOVES.capoeira nos quatro arquivos de moves/.
'use strict';

// limites de membro: perna 92 e braço 66 no rig; toda pose dobra um pouco (o corpo em cadeia gira membro esticado)
const GNG_LEG_MAX = 88, GNG_ARM_MAX = 63;
function gngFit(p) {
  const q = Object.assign({}, p);
  if (q.hip) {
    let hy = q.hip[1];
    // pé no chão abaixa o quadril (só de pé: de ponta-cabeça quem manda é o giro)
    if (!q.rot) for (const f of ['fF', 'fB']) {
      if (!q[f] || q[f][1] < -2) continue;
      const dx = q[f][0] - q.hip[0], need = q[f][1] - Math.sqrt(Math.max(0, GNG_LEG_MAX * GNG_LEG_MAX - dx * dx));
      if (hy < need) hy = need;
    }
    q.hip = [q.hip[0], hy];
    for (const f of ['fF', 'fB']) {
      if (!q[f]) continue;
      const dx = q[f][0] - q.hip[0], dy = q[f][1] - q.hip[1], d = Math.hypot(dx, dy);
      if (d > GNG_LEG_MAX) q[f] = [q.hip[0] + dx / d * GNG_LEG_MAX, q.hip[1] + dy / d * GNG_LEG_MAX];
    }
  }
  for (const h of ['hF', 'hB']) {
    if (!q[h]) continue;
    const d = Math.hypot(q[h][0], q[h][1]);
    if (d > GNG_ARM_MAX) q[h] = [q[h][0] / d * GNG_ARM_MAX, q[h][1] / d * GNG_ARM_MAX];
  }
  return q;
}
// toda pose declara brilho (glow), giro (rot) e a boca da calça (aux): senão o ajuste de uma chave vaza para as seguintes
function gngPoses(lib) {
  const out = {};
  for (const k in lib) out[k] = gngFit(Object.assign({ glow: 0, rot: 0, aux: 0 }, lib[k]));
  return out;
}

// vida 1000 (a ficha dizia 950): desvio aprovado pelo usuário em 30/11/2026, junto com +15% nos golpes visíveis
// (moves/capoeira-combos.js, no fim). Medido: com os números da ficha ele ficava em 25% no nível 8
const GNG_STATS = {
  hp: 1000, walkF: 300, walkB: 270, run: 680,
  dashV: 1150, dashF: 14, dashInv: [3, 10], bdashV: 1000, bdashF: 16, bdashInv: [2, 11],
  jumpV: 1400, jump2V: 1100, jumpX: 420, airAccel: 3200, airMax: 430, jumpPre: 3,
  gravity: 3400, fallMax: 1500, maxJumps: 2, weight: 0.95,
  airDashes: 1, airDashV: 1120, airDashF: 14, airDashInv: [1, 6], wallJumpX: 700,
};

// ---------- mão plantada na pose ----------
// O apoio de mão é de verdade: nas janelas em que a mão fica no chão, a própria pose a mantém num ponto fixo do mundo
// (o gancho do perfil 4.5 só acerta o resto e dobra o cotovelo). gngPlant devolve o deslocamento da mão (relativo ao
// ombro) que a põe em (wx, wy) no referencial do golpe, para um quadril, um tronco e um giro; nunca passa do braço.
const GNG_TORSO_SH = RIG0.torso * 0.93;
function gngOmbro(hip, ln) { const a = ln * DEG; return [hip[0] + Math.sin(a) * GNG_TORSO_SH, hip[1] - Math.cos(a) * GNG_TORSO_SH]; }
function gngPlant(hip, ln, rot, wx, wy = 0) {
  const th = -rot * DEG, c = Math.cos(th), sn = Math.sin(th), rx = wx - hip[0], ry = wy - hip[1];
  const px = hip[0] + rx * c - ry * sn, py = hip[1] + rx * sn + ry * c, sh = gngOmbro(hip, ln);
  let ox = px - sh[0], oy = py - sh[1];
  const d = Math.hypot(ox, oy);
  if (d > GNG_ARM_MAX) { ox *= GNG_ARM_MAX / d; oy *= GNG_ARM_MAX / d; }
  return [Math.round(ox * 10) / 10, Math.round(oy * 10) / 10];
}
// chaves quadro a quadro de um trecho com mão plantada. o = { f0, f1, base (pose das pernas e da cabeça), rot(f), hip(f),
// ln(f)?, travel(f)? (quanto a raiz já andou, para a frente positivo), F: [a, b, wx], B: [a, b, wx], extra(f)? }
function gngPlantKeys(o) {
  const out = [];
  for (let f = o.f0; f <= o.f1; f += o.step || 1) {
    const hip = o.hip(f), rot = o.rot(f), ln = o.ln ? o.ln(f) : 0, tr = o.travel ? o.travel(f) : 0;
    const k = Object.assign({ p: o.base, hip, rot, ln }, o.extra ? o.extra(f) : null);
    for (const h of ['F', 'B']) { const w = o[h]; if (w && f >= w[0] && f <= w[1]) k['h' + h] = gngPlant(hip, ln, rot, w[2] - tr); }
    out.push([f, k, 'l']);
  }
  return out;
}
// quanto a raiz anda no dash e no dash para trás até o quadro f (a mesma conta de ST.dash e ST.backdash)
function gngDashTravel(f) {
  let x = 0;
  for (let k = 1; k <= Math.min(f, GNG_STATS.dashF); k++) x += (GNG_STATS.dashV * (1 - Ease.i2(clamp(k / GNG_STATS.dashF, 0, 1))) + GNG_STATS.walkF * 0.4) * DT;
  return x;
}
function gngBdashTravel(f) {
  let x = 0;
  for (let k = 1; k <= Math.min(f, GNG_STATS.bdashF); k++) x -= GNG_STATS.bdashV * (1 - Ease.o2(clamp(k / GNG_STATS.bdashF, 0, 1))) * DT;
  return x;
}
const gngArco = (f, f0, f1) => Math.sin(Math.PI * clamp((f - f0) / (f1 - f0), 0, 1));

const GNG_DEF = CHAR_DEFS.capoeira = {
  id: 'capoeira',
  name: 'Mestre da Ginga',
  short: 'GINGA',
  glyph: '舞',
  engine: 4.5,
  desc: 'Nunca fica parado: a ginga é a guarda dele. A finta faz uma pergunta e a resposta depende de você: guarda fechada leva rasteira, golpe solto passa no vazio e volta em chute. Cada resposta gasta Malícia; esquivar de verdade a devolve. Bloquear o deixa sem malícia.',
  stats: GNG_STATS,
  rig: { scale: 1, weapon: null, lw: 15, tw: 17, hr: 21 },
  look: {
    accent: '#ffcf3d', ghost: '#fff1c2', tint: '#2f9e5b', glowRGB: '255,215,90', smearRGB: '255,220,120', smear: 0.9,
    gng: {
      pants: '#f1ebdc', pantsShade: '#d4cbb8', pantsFold: 'rgba(70,62,48,0.42)', ink: '#14110d',
      cordG: '#2f9e5b', cordY: '#ffcf3d', band: '#ffcf3d', bandDark: '#c99a16',
      dread: '#2a1a12', dreadHi: '#6b4a34', bead: '#a9713f', patua: '#9a3b2a', leather: '#c9a57a', dust: '#c9a36b',
      skin: '#8a5a3c', skinShade: '#6a4129', skinHi: '#a9764f', skinLine: '#2b160c', sole: '#d9b08c',
    },
    // a barra da calça: um pano em cada canela, que abre em sino nos giros e escorre para o chão do mundo de ponta-cabeça.
    // O pano é só a física; o desenho da boca de sino (com contorno de tinta) é do draw-capoeira.js
    cloth: [
      { type: 'strip', gng: 'barraB', bone: ['kB', 'fB'], at: 0.55, cols: 3, rows: 4, w: 30, len: 26, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, flare: 0.45, grav: 1400, wind: 90, lift: 0.25, layer: 'back', seed: 5 },
      { type: 'strip', gng: 'barraF', bone: ['kF', 'fF'], at: 0.55, cols: 3, rows: 4, w: 30, len: 26, color: 'rgba(0,0,0,0)', line: 'rgba(0,0,0,0)', tatter: 0, flare: 0.45, grav: 1400, wind: 90, lift: 0.25, layer: 'front', seed: 9 },
    ],
  },
  poses: gngPoses({
    // ---- a ginga: duas bases que se espelham e o meio do passo. A guarda (`ready`) é a base A ----
    ready: { hip: [-6, -66], ln: 10, hd: -4, hF: [14, 30], hB: [30, -16], fF: [40, 0], fB: [-46, 0] },
    gngBaseA: { hip: [-6, -66], ln: 10, hd: -4, hF: [14, 30], hB: [30, -16], fF: [40, 0], fB: [-46, 0] },
    gngMeioA: { hip: [0, -60], ln: 15, hd: -7, hF: [26, 8], hB: [22, 2], fF: [14, 0], fB: [-14, 0] },
    gngBaseB: { hip: [-6, -66], ln: 10, hd: -4, hF: [30, -18], hB: [-10, 30], fF: [-46, 0], fB: [40, 0] },
    gngMeioB: { hip: [0, -60], ln: 15, hd: -7, hF: [22, 2], hB: [26, 8], fF: [-14, 0], fB: [14, 0] },
    // bloqueio: a ginga para e os antebraços cruzam na frente do rosto; parece desconfortável de propósito
    guard: { hip: [-12, -72], ln: -4, hd: 8, hF: [26, -30], hB: [20, -22], fF: [34, 0], fB: [-38, 0] },
    // correndo: tronco a 35 graus, os braços soltos para trás
    run: { hip: [10, -66], ln: 35, hd: -16, hF: [-28, 26], hB: [-44, 12], fF: [22, 0], fB: [-24, 0] },
    // alerta (o rival ataca perto): base mais baixa, as duas mãos abertas à frente
    gngAlert: { hip: [-8, -56], ln: 14, hd: -8, hF: [42, -8], hB: [34, 8], fF: [44, 0], fB: [-48, 0] },
    // ---- locomoção ----
    // cocorinha: agachado sobre os calcanhares, uma mão no rosto
    gngCoco: { hip: [0, -42], ln: 24, hd: -6, hF: [28, 34], hB: [28, -12], fF: [24, 0], fB: [-24, 0] },
    // subida: joelhos no peito e os braços em cruz
    gngRise: { hip: [0, -92], ln: 8, hd: -8, hF: [52, -10], hB: [-52, -8], fF: [22, -52], fB: [2, -46] },
    // ápice: deitado de lado no ar, as pernas em tesoura
    gngApex: { hip: [0, -90], ln: 64, hd: -22, hF: [40, 12], hB: [-34, -22], fF: [-62, -72], fB: [-52, -112], aux: 0.6 },
    // queda: pernas afastadas e uma mão buscando o chão
    gngFall: { hip: [0, -90], ln: 22, hd: -4, hF: [28, 46], hB: [-42, -14], fF: [36, -24], fB: [-38, -12], aux: 0.3 },
    // mortal grupado (pulo duplo)
    gngTuck: { hip: [0, -88], ln: 28, hd: 10, hF: [26, 20], hB: [14, 26], fF: [26, -50], fB: [6, -42] },
    // pouso em três apoios: os dois pés e a mão da frente no chão
    gngLand: { hip: [-4, -34], ln: 60, hd: -22, hF: [4, 59], hB: [-34, -6], fF: [44, 0], fB: [-44, 0] },
    // freada: escorrega até a negativa, a perna da frente esticada e a mão de trás presa no chão
    gngBrake: { hip: [-22, -30], ln: -52, hd: 34, hF: [38, -12], hB: [-6, 60], fF: [62, 0], fB: [-16, 0] },
    // aú (dash): entra com as mãos indo ao chão e vira estrela por cima delas (valores antes do giro)
    gngAuW: { hip: [8, -58], ln: 58, hd: -8, hF: [34, 42], hB: [10, 30], fF: [26, 0], fB: [-40, 0] },
    gngAu: { hip: [0, -84], ln: 0, hd: 0, hF: [20, -40], hB: [-20, -40], fF: [40, -44], fB: [-40, -44], aux: 1 },
    // macaco (dash para trás): senta no calcanhar, a mão de trás planta atrás e o corpo passa por cima dela
    gngMacacoW: { hip: [-10, -30], ln: -56, hd: 30, hF: [30, -30], hB: [-10, 58], fF: [34, 0], fB: [-6, 0] },
    gngMacaco: { hip: [0, -84], ln: -18, hd: -14, hF: [-16, -52], hB: [-24, -50], fF: [30, -40], fB: [8, -36], aux: 0.8 },
    // parafuso (dash no ar): o corpo reto, girando no próprio eixo
    gngParafuso: { hip: [0, -88], ln: 62, hd: -24, hF: [30, -40], hB: [20, -46], fF: [-56, -70], fB: [-66, -86], aux: 0.7 },
    gngWall: { hip: [-14, -74], ln: -10, hd: 8, hF: [30, 6], hB: [-36, -30], fF: [12, -34], fB: [-34, -8] },
    gngWallKick: { hip: [8, -86], ln: 30, hd: -12, hF: [-30, 20], hB: [-46, 6], fF: [16, -44], fB: [-44, -10] },
    // rolê de ombro (levantar): enrolado no chão
    gngRole: { hip: [0, -30], ln: 70, hd: 30, hF: [10, 44], hB: [-10, 40], fF: [30, -8], fB: [8, -4] },
    // ---- poses assinatura ----
    // negativa: baixo, a perna da frente esticada rente ao chão, a mão de trás no chão, a da frente guardando o rosto
    gngNegativa: { hip: [-16, -28], ln: -50, hd: 34, hF: [36, -14], hB: [-8, 60], fF: [70, 0], fB: [-12, 0] },
    // bananeira: parada de mão, corpo reto, pernas abertas (usada com rot 180; valores antes do giro)
    gngBananeira: { hip: [0, -92], ln: 0, hd: 0, hF: [10, -38], hB: [-10, -38], fF: [30, -18], fB: [-30, -18], aux: 1 },
    // queda de rins: de costas para o rival, o peso nos braços dobrados (as duas mãos no chão), o quadril no ar e as pernas
    // recolhidas do lado dele
    gngQuedaRins: { hip: [-2, -48], ln: -94, hd: 20, hF: [14, 46], hB: [-6, 46], fF: [40, -70], fB: [30, -56], aux: 0.5 },
    // chamada de Angola: para de gingar, de pé, os braços abertos e as palmas para o rival
    gngChamada: { hip: [0, -80], ln: -4, hd: -6, hF: [46, -22], hB: [-40, -30], fF: [20, 0], fB: [-22, 0] },
    // ---- apanhando: o corpo dobra em volta do golpe e os dreads vão depois ----
    gngHitHi: { hip: [-12, -74], ln: -26, hd: -28, hF: [28, 28], hB: [-36, 8], fF: [34, 0], fB: [-40, 0] },
    gngHitMid: { hip: [-16, -62], ln: 44, hd: 24, hF: [14, 40], hB: [-8, 44], fF: [34, 0], fB: [-44, 0] },
    gngHitLow: { hip: [-8, -52], ln: 30, hd: -8, hF: [40, 26], hB: [-30, 16], fF: [18, -16], fB: [-44, 0] },
    // ---- cenas ----
    // ao pé do berimbau: agachado, uma mão no chão e a outra indo à testa
    gngPe: { hip: [-6, -34], ln: 58, hd: -30, hF: [6, 60], hB: [-16, 10], fF: [40, 0], fB: [-34, 0] },
    gngStand: { hip: [0, -84], ln: 2, hd: -2, hF: [12, 54], hB: [-8, 54], fF: [14, 0], fB: [-14, 0] },
    // a mão estendida no fim do jogo (o aperto de mão)
    gngMaoDada: { hip: [4, -76], ln: 12, hd: -6, hF: [58, 8], hB: [-14, 34], fF: [34, 0], fB: [-30, 0] },
  }),
  anims: {
    prejump: { k: [[0, 'ready'], [3, 'gngCoco', 'o']], blend: 2 },
    jump: { k: [[0, 'gngCoco'], [4, 'gngRise', 'o'], [20, 'gngFall', 'sine']], blend: 1 },
    jumpB: { k: [[0, 'gngCoco'], [4, { p: 'gngRise', ln: -10 }, 'o'], [20, 'gngFall', 'sine']], blend: 1 },
    fall: { k: [[0, 'gngFall'], [14, { p: 'gngFall', hd: 6, hF: [30, 52] }, 'sine']], blend: 5 },
    // pulo duplo: mortal para trás grupado
    jump2: { k: [[0, { p: 'gngRise', gh: 0.4 }], [4, { p: 'gngTuck', rot: -100 }, 'i2'], [12, { p: 'gngTuck', rot: -300 }, 'l'], [19, { p: 'gngFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    jump2b: { k: [[0, { p: 'gngRise', gh: 0.4 }], [4, { p: 'gngTuck', rot: -110, ln: 18 }, 'i2'], [12, { p: 'gngTuck', rot: -310 }, 'l'], [19, { p: 'gngFall', rot: -360, gh: 0 }, 'sine']], blend: 1 },
    // pouso em três apoios, e dali para a ginga
    land: { k: [[0, { p: 'gngLand', sq: 0.9 }], [4, { p: 'gngLand', sq: 1 }, 'o'], [8, { p: 'gngCoco', hF: [30, 40] }, 'sine'], [14, 'ready', 'sine']], blend: 1 },
    // aú: as mãos vão ao chão uma depois da outra (quadros 4 a 7 e 5 a 10) e o corpo passa por cima delas. A volta
    // inteira fecha DENTRO do dash (quadro 12, que ele dura 14) e o tronco já chega em pé: o giro que sobrava (25° por
    // quadro no último quadro) passava para a ginga pela inércia da mistura e dobrava o tronco a 66° por 7 quadros
    dash: {
      k: [[0, 'ready'], [3, { p: 'gngAuW', gh: 0.5 }, 'o'],
        ...gngPlantKeys({ f0: 4, f1: 11, base: 'gngAu', travel: gngDashTravel, rot: f => lerp(96, 318, (f - 4) / 7), hip: f => [0, -60 - 26 * gngArco(f, 4, 11)], F: [4, 7, 139], B: [5, 10, 150], extra: () => ({ gh: 0.9 }) }),
        // (o corpo físico ainda vem embalado do giro: o tronco chega um pouco para trás e a ginga o endireita)
        [12, { p: 'gngCoco', rot: 360, hip: [0, -54], ln: -8, hd: 4, gh: 0.3 }, 'o'], [13, { p: 'gngCoco', rot: 360, hip: [0, -56], ln: -6, hd: 2, gh: 0.2 }, 'sine'], [19, { p: 'ready', rot: 360, gh: 0 }, 'sine']],
      blend: 1,
    },
    // macaco: a mão de trás planta atrás e o corpo passa por cima dela, de costas
    backdash: {
      k: [[0, 'ready'], [3, { p: 'gngMacacoW', gh: 0.4, hB: gngPlant([-10, -30], -56, 0, -98 - gngBdashTravel(3)) }, 'o'],
        ...gngPlantKeys({ f0: 4, f1: 12, base: 'gngMacaco', travel: gngBdashTravel, rot: f => lerp(-30, -300, (f - 4) / 8), hip: f => [lerp(-14, -26, (f - 4) / 8), -34 - 46 * gngArco(f, 4, 12)],
          ln: f => lerp(-50, -10, (f - 4) / 8), B: [4, 10, -98], F: [6, 10, -118], extra: () => ({ gh: 0.8 }) }),
        [15, { p: 'gngCoco', rot: -360, gh: 0.3 }, 'o'], [20, { p: 'ready', rot: -360, gh: 0 }, 'sine']],
      blend: 1,
    },
    // parafuso: o corpo deitado gira no próprio eixo (turn 0 → 2)
    airdash: { k: [[0, { p: 'gngParafuso', turn: 0, gh: 1 }], [5, { p: 'gngParafuso', turn: 0.8, gh: 1 }, 'l'], [11, { p: 'gngParafuso', turn: 2, gh: 0.6 }, 'o'], [16, { p: 'gngFall', turn: 2, gh: 0 }, 'sine']], blend: 1 },
    airdashB: { k: [[0, { p: 'gngParafuso', ln: -50, hd: 14, turn: 0, gh: 1 }], [5, { p: 'gngParafuso', ln: -50, turn: 0.8, gh: 1 }, 'l'], [11, { p: 'gngParafuso', ln: -40, turn: 2, gh: 0.6 }, 'o'], [16, { p: 'gngFall', turn: 2, gh: 0 }, 'sine']], blend: 1 },
    wallSlide: { k: [[0, { p: 'gngWall', sq: 0.94 }], [4, { p: 'gngWall', sq: 1 }, 'o'], [30, { p: 'gngWall', hd: 12 }, 'sine']], blend: 2 },
    wallJump: { k: [[0, 'gngWall'], [2, 'gngWallKick', 'snap'], [7, { p: 'gngTuck', rot: -130 }, 'o'], [14, { p: 'gngTuck', rot: -320 }], [20, { p: 'gngFall', rot: -360 }, 'sine']], blend: 1 },
    // freada: escorrega até a negativa, a mão de trás riscando o chão
    brake: { k: [[0, { p: 'gngBrake', sq: 0.95 }], [5, { p: 'gngBrake', hip: [-24, -28], sq: 1 }, 'o'], [10, 'gngCoco', 'sine'], [15, 'ready', 'sine']], blend: 2 },
    block: { k: [[0, 'guard']], blend: 3 },
    blockHit: { k: [[0, { p: 'guard', hip: [-20, -72], ln: -12, hd: 12 }], [3, { p: 'guard', hip: [-16, -72] }, 'o'], [12, 'guard', 'sine']], blend: 1 },
    // levantar: rolê de ombro até a cocorinha
    getup: { k: [[0, 'lie'], [6, { p: 'gngRole', rot: 0 }, 'o'], [14, { p: 'gngRole', rot: 250, hip: [0, -34] }, 'l'], [18, { p: 'gngCoco', rot: 360 }, 'o'], [24, { p: 'ready', rot: 360 }, 'sine']], blend: 1 },
    // rolamento: aú curto, as duas mãos passando pelo chão
    tech: { k: [[0, { p: 'gngAuW', rot: 0 }], [5, { p: 'gngAu', rot: -120, hip: [0, -60] }, 'l'], [12, { p: 'gngAu', rot: -260, hip: [0, -60] }, 'l'], [17, { p: 'gngCoco', rot: -360 }, 'o'], [22, { p: 'ready', rot: -360 }, 'sine']], blend: 2 },
    techF: { k: [[0, { p: 'gngAuW', rot: 0 }], [5, { p: 'gngAu', rot: 120, hip: [0, -60] }, 'l'], [12, { p: 'gngAu', rot: 260, hip: [0, -60] }, 'l'], [17, { p: 'gngCoco', rot: 360 }, 'o'], [22, { p: 'ready', rot: 360 }, 'sine']], blend: 2 },
    hitHigh: { k: [[0, { p: 'gngHitHi', hd: -12 }], [3, 'gngHitHi', 'o'], [9, { p: 'gngHitHi', hd: -20 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitMid: { k: [[0, { p: 'gngHitMid', ln: 26 }], [3, 'gngHitMid', 'o'], [9, { p: 'gngHitMid', hd: 16 }], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    hitLow: { k: [[0, 'gngHitLow'], [3, { p: 'gngHitLow', hip: [-10, -46], ln: 36 }, 'o'], [9, 'gngHitLow'], [18, 'ready', 'sine']], blend: 1, hold: 9 },
    // ---- gestos soltos (camada aditiva sobre a guarda: animados a partir de 'ready') ----
    // duas palmas no tempo, olhando o rival
    'fid.gngPalma': {
      k: [[0, 'ready'], [6, { p: 'ready', hF: [34, -6], hB: [22, -22], hd: -8 }, 'o'], [9, { p: 'ready', hF: [30, -16], hB: [30, -14], hd: -8 }, 'snap'], [15, { p: 'ready', hF: [38, -4], hB: [18, -24], hd: -8 }, 'o'],
        [18, { p: 'ready', hF: [30, -16], hB: [30, -14], hd: -8 }, 'snap'], [24, { p: 'ready', hF: [34, -8], hB: [24, -20] }, 'o'], [34, 'ready', 'sine']],
      blend: 3,
    },
    // aperta o nó do cordão na cintura
    'fid.gngCordao': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [10, 44], hB: [16, 42], hd: 14, ln: 16 }, 'o'], [14, { p: 'ready', hF: [4, 46], hB: [22, 40], hd: 16, ln: 16 }, 'snap'], [20, { p: 'ready', hF: [12, 44], hB: [14, 44], hd: 14, ln: 16 }, 'o'],
        [26, { p: 'ready', hF: [2, 46], hB: [24, 40], hd: 16, ln: 16 }, 'snap'], [34, { p: 'ready', hF: [12, 38], hd: 4 }, 'o'], [44, 'ready', 'sine']],
      blend: 3,
    },
    // agacha, pega terra, esfrega nas mãos e sopra
    'fid.gngTerra': {
      k: [[0, 'ready'], [10, { p: 'ready', hip: [-2, -34], ln: 56, hd: -10, hF: [4, 60], hB: [20, 20] }, 'o'], [18, { p: 'ready', hip: [-2, -34], ln: 58, hd: -8, hF: [-2, 60], hB: [20, 24] }, 'sine'],
        [28, { p: 'ready', hip: [-4, -60], ln: 14, hd: -2, hF: [26, 4], hB: [28, 2] }, 'o'], [33, { p: 'ready', hip: [-4, -60], ln: 14, hF: [30, 0], hB: [24, 6] }, 'snap'], [38, { p: 'ready', hip: [-4, -60], ln: 14, hF: [24, 6], hB: [30, 0] }, 'snap'],
        [46, { p: 'ready', hip: [-6, -64], ln: 6, hd: -10, hF: [30, -16], hB: [28, -14] }, 'o'], [54, { p: 'ready', ln: 12, hd: 2, hF: [36, -10], hB: [34, -6] }, 'snap'], [66, 'ready', 'sine']],
      blend: 3,
    },
    // dois dedos chamando o rival
    'fid.gngVem': {
      k: [[0, 'ready'], [8, { p: 'ready', hF: [52, -8], hd: -8, ln: 6 }, 'o'], [12, { p: 'ready', hF: [44, -20], hd: -8, ln: 6 }, 'snap'], [17, { p: 'ready', hF: [54, -8], hd: -10, ln: 6 }, 'o'],
        [21, { p: 'ready', hF: [44, -20], hd: -10, ln: 6 }, 'snap'], [28, { p: 'ready', hF: [50, -4], hd: -4 }, 'o'], [40, 'ready', 'sine']],
      blend: 3,
    },
    // entrada: ao pé do berimbau, duas notas, a mão no chão e na testa, um aú e a ginga
    intro: {
      k: [
        [0, { p: 'gngPe', hip: [-150, -34], hd: 26 }], [18, { p: 'gngPe', hip: [-150, -34], hB: [34, 20] }, 'sine'], [24, { p: 'gngPe', hip: [-150, -34], hB: [40, 12] }, 'snap'], [40, { p: 'gngPe', hip: [-150, -34], hB: [34, 20] }, 'sine'],
        [46, { p: 'gngPe', hip: [-150, -34], hB: [40, 12] }, 'snap'], [60, { p: 'gngPe', hip: [-150, -34], hB: [-10, 58], hd: -10 }, 'o'], [72, { p: 'gngPe', hip: [-150, -34], hB: [22, -26], hd: -34 }, 'o'],
        [84, { p: 'gngAuW', hip: [-130, -58], gh: 0.4 }, 'o'], [90, { p: 'gngAu', hip: [-96, -66], rot: 110, gh: 1 }, 'l'], [96, { p: 'gngAu', hip: [-60, -84], rot: 180, gh: 1 }, 'l'], [102, { p: 'gngAu', hip: [-24, -70], rot: 262, gh: 0.8 }, 'l'],
        [108, { p: 'gngCoco', hip: [0, -46], rot: 360, gh: 0.3 }, 'o'], [120, { p: 'gngBaseB', rot: 360, gh: 0 }, 'sine'], [136, { p: 'ready', rot: 360 }, 'sine'],
      ],
      blend: 1,
    },
    // vitória: bananeira, as pernas abrem e fecham, desce na cocorinha e toca o chão e a testa
    victory: {
      k: [
        [0, 'ready'], [8, { p: 'gngAuW', gh: 0.4 }, 'o'], [16, { p: 'gngBananeira', rot: 180, gh: 0.8 }, 'o'], [30, { p: 'gngBananeira', rot: 180, fF: [48, -30], fB: [-48, -30], gh: 0 }, 'sine'],
        [44, { p: 'gngBananeira', rot: 180, fF: [12, -14], fB: [-12, -14] }, 'sine'], [58, { p: 'gngBananeira', rot: 180, fF: [48, -30], fB: [-48, -30] }, 'sine'],
        [70, { p: 'gngAu', rot: 290, hip: [0, -66], gh: 0.5 }, 'o'], [78, { p: 'gngCoco', rot: 360, gh: 0 }, 'o'], [90, { p: 'gngPe', rot: 360 }, 'sine'], [104, { p: 'gngPe', rot: 360, hB: [22, -26], hd: 4 }, 'o'], [130, { p: 'gngPe', rot: 360, hB: [22, -26], hd: 8 }],
      ],
      blend: 3,
    },
  },
};

// reações do rival nas respostas e nos combos (valem para o elenco inteiro; só usam poses da biblioteca comum)
Object.assign(GENERIC_ANIMS, {
  // derrubado de lado pela banda: as pernas saem debaixo dele e o corpo deita no ar
  gngBanda: { k: [[0, { p: 'hitLow', rot: 0 }], [5, { p: 'flyBack', rot: 50, ln: 10, hd: 10, fF: [50, -50], fB: [30, -70] }, 'o'], [16, { p: 'flyBack', rot: 84, ln: 6 }, 'sine'], [40, { p: 'flyBack', rot: 90 }]], blend: 1 },
  // puxado pelas pernas no arrastão: de costas, as pernas na frente, os braços para trás
  gngPuxado: { k: [[0, { p: 'hitLow', rot: 0 }], [5, { p: 'lie', hip: [0, -24], ln: -70, hd: 14, hF: [-40, -14], hB: [-50, 4], fF: [72, -22], fB: [60, -34] }, 'o'], [20, { p: 'lie', hip: [0, -18], hF: [-44, -6], hB: [-52, 10] }, 'sine']], blend: 1 },
  // tonto, de pé, estende a mão (o aperto de mão do supremo)
  gngMao: { k: [[0, 'dizzy'], [12, { p: 'dizzy', ln: 6, hd: 10, hF: [52, 12], hB: [-10, 50] }, 'o'], [30, { p: 'dizzy', ln: 2, hd: 14, hF: [54, 10], hB: [-12, 52] }, 'sine'], [48, { p: 'dizzy', ln: 6, hd: 10, hF: [52, 12], hB: [-10, 50] }, 'sine']], loop: true, len: 48, blend: 4 },
});
