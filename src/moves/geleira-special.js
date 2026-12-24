// Geleira, o Monge Feiticeiro do Gelo — especiais (SN SF SD SU SB), Chuva de Estalactites (HD), Abraço da Nevasca (HB),
// Raio Cadente (JS), Iceberg (JSD), o supremo (CINE.glrFlor) e a IA. A tabela dos comandos está na ficha.
'use strict';

const GLR_X_LEN = 300, GLR_X_FINAL = 270, GLR_X_OPEN = 10, GLR_X_FINAL_DMG = 114, GLR_X_DIST = 300, GLR_X_RECUO = 80;
// os seis passes do raio pelo rival (hexagrama) e a flor que fecha: 16+18+20+22+24+26+30 = 156; abertura 10, final 114
const GLR_X_HITS = [[52, 16], [70, 18], [88, 20], [106, 22], [124, 24], [142, 26]];
const GLR_X_FLOR = 190, GLR_X_FLOR_DMG = 30;
const GLR_COSTAS_PERTO = 40;

Object.assign(GLR_DEF.poses, glrPoses({
  // raio de frio: junta a geada no disco com o mudra e aponta o espelho
  glrRaioW: { hip: [-10, -70], ln: 18, hd: -14, hF: [14, 6], hB: [6, 4], fF: [30, 0], fB: [-36, 0], sa: -40, glow: 0.6, aux: 1 },
  glrRaioP: { hip: [14, -68], ln: 22, hd: -20, hF: [52, -4], hB: [-24, -22], fF: [50, 0], fB: [-34, -2], sa: -2, glow: 1, aux: 1 },
  glrRaioEnd: { hip: [10, -70], ln: 18, hd: -18, hF: [44, 4], hB: [-20, -20], fF: [48, 0], fB: [-34, 0], sa: -14, glow: 0.4, aux: 1 },
  // lanças do chão: o disco desce até o chão e a geada corre dele
  glrLancasW: { hip: [-6, -56], ln: 36, hd: -14, hF: [30, 36], hB: [-14, -10], fF: [30, 0], fB: [-38, 0], sa: 70, glow: 0.6, aux: 1 },
  glrLancas: { hip: [12, -50], ln: 44, hd: -20, hF: [46, 40], hB: [-20, -20], fF: [52, 0], fB: [-40, 0], sa: 84, glow: 1, aux: 1 },
  // espelho de geada: o espelho no alto e o mudra que aponta o lugar onde a lâmina vai nascer
  glrErgueW: { hip: [-6, -74], ln: 8, hd: -18, hF: [18, -40], hB: [30, -14], fF: [28, 0], fB: [-32, 0], sa: -100, glow: 0.6, aux: 1 },
  glrErgue: { hip: [6, -70], ln: 18, hd: -22, hF: [40, -30], hB: [-20, -26], fF: [40, 0], fB: [-32, 0], sa: -60, glow: 1, aux: 1 },
  // flor de gelo: as duas mãos no espelho junto ao chão, depois ao céu
  glrFlorW: { hip: [-2, -52], ln: 30, hd: -12, hF: [30, 36], hB: [10, 34], fF: [32, 0], fB: [-36, 0], sa: 90, sg: 6, sb: 2, sbw: 1, glow: 0.6 },
  glrFlor: { hip: [6, -88], ln: -10, hd: -30, hF: [22, -54], hB: [8, -46], fF: [30, 0], fB: [-28, -8], sa: -92, sg: 6, sb: 2, sbw: 1, glow: 1 },
  glrFlorTop: { hip: [2, -86], ln: -18, hd: -34, hF: [8, -58], hB: [-6, -50], fF: [28, 0], fB: [-30, -8], sa: -110, sg: 6, sb: 2, sbw: 1, glow: 0.6 },
  // espelho às costas: o espelho por cima do ombro, virado para trás
  glrCostasW: { hip: [-4, -70], ln: 14, hd: -6, hF: [-6, -40], hB: [26, -10], fF: [30, 0], fB: [-32, 0], sa: -150, glow: 0.6, aux: 1 },
  glrCostas: { hip: [-2, -72], ln: 6, hd: 4, hF: [-14, -36], hB: [30, -6], fF: [30, 0], fB: [-32, 0], sa: -176, glow: 1, aux: 1 },
  // chuva de estalactites: o espelho ao céu, o mudra apontando o rival
  glrChuvaW: { hip: [-4, -76], ln: 0, hd: -32, hF: [16, -52], hB: [-22, -26], fF: [28, 0], fB: [-32, 0], sa: -90, glow: 0.6, aux: 1 },
  glrChuva: { hip: [0, -80], ln: -8, hd: -36, hF: [20, -56], hB: [30, -26], fF: [28, 0], fB: [-32, 0], sa: -100, glow: 1, aux: 1 },
  // abraço da nevasca: abre os braços, agarra e gira com o espelho ao alto
  glrAbracoW: { hip: [4, -56], ln: 40, hd: -18, hF: [44, 20], hB: [30, 24], fF: [44, 0], fB: [-36, 0], sa: -20 },
  glrAbraco: { hip: [-6, -80], ln: -10, hd: -16, hF: [20, -40], hB: [-26, -30], fF: [30, 0], fB: [-36, 0], sa: -120, glow: 1, aux: 1 },
  glrAbracoEnd: { hip: [-8, -72], ln: 6, hd: -10, hF: [30, -10], hB: [-20, -16], fF: [30, 0], fB: [-36, 0], sa: -70, glow: 0.3, aux: 1 },
  // raio cadente: no ar, o disco aponta 45° para baixo
  glrCadenteW: { hip: [0, -90], ln: -10, hd: -6, hF: [20, -20], hB: [-18, -24], fF: [22, -40], fB: [-10, -22], sa: -60, glow: 0.6, aux: 1 },
  glrCadente: { hip: [0, -88], ln: 24, hd: 6, hF: [40, 26], hB: [-24, -16], fF: [26, -40], fB: [-14, -16], sa: 45, glow: 1, aux: 1 },
  // iceberg: agachado em cima da laje que desce
  glrIcebergW: { hip: [0, -92], ln: -18, hd: 0, hF: [10, -48], hB: [-6, -40], fF: [20, -40], fB: [-12, -26], sa: -90, glow: 0.6 },
  glrIceberg: { hip: [0, -62], ln: 30, hd: -12, hF: [30, 30], hB: [-20, 18], fF: [24, 0], fB: [-24, 0], sa: 90, glow: 1, aux: 1 },
  // supremo
  glrXMudra: { hip: [-4, -74], ln: 10, hd: -14, hF: [40, -20], hB: [16, -36], fF: [30, 0], fB: [-32, 0], sa: -40, glow: 1, aux: 1 },
  glrXFecha: { hip: [0, -72], ln: 16, hd: -8, hF: [30, -12], hB: [26, -10], fF: [30, 0], fB: [-32, 0], sa: -90, sg: 6, sb: 2, sbw: 1, glow: 0.8 },
  glrXVira: { hip: [6, -74], ln: 12, hd: -16, hF: [46, -14], hB: [-14, -30], fF: [36, 0], fB: [-30, 0], sa: -20, glow: 1, aux: 1 },
}));

// Espelho de Geada: o ângulo é a direção segurada no quadro 9 (↑ alto, → baixo, o resto reto); no 12 a lâmina nasce
// atrás do rival (a posição dele do fim do quadro anterior), entre 200 e 760 do monge
function glrErgueScript(M, F, O, f) {
  if (f === 9) { F.glrKind = held(F, IN.UP) ? 1 : held(F, fwdBit(F)) ? 2 : 0; F.glrDiante = held(F, backBit(F)) ? 1 : 0; }
  if (f !== 12) return;
  const q = glrFoe(O), dir = sgn(q.x - F.x) || F.face;
  // ← segurado: o Espelho Diante, a lente entre os dois (o raio dele atravessa e esfria; o que volta reflete)
  // com uma lente já de pé, a nova nasce 110 além dela (duas lentes: o raio sai com Frio 2)
  if (F.glrDiante) {
    const ja = glrEspelhos(F).filter(m => m.lente && (m.x - F.x) * dir > 0 && (q.x - m.x) * dir > 150).map(m => (m.x - F.x) * dir);
    glrErgue(M, F, F.x + dir * (ja.length ? Math.max(...ja) + 110 : GLR_ESP_DIANTE), 0, dir, 'diante', 1);
    return;
  }
  const d = clamp(Math.abs(q.x - F.x) + GLR_ESP_ATRAS, GLR_ESP_MIN, GLR_ESP_LONGE);
  glrErgue(M, F, F.x + dir * d, F.glrKind || 0, -dir, 'sd');
}
// Espelho às Costas: a lâmina nasce atrás (95) no quadro 10 e o raio sai para trás no 15; encostado na parede (o
// espelho a menos de 40), o raio já sai refletido, com Frio 1, para a frente
function glrCostasScript(M, F, O, f) {
  if (f === 10) { const m = glrErgue(M, F, F.x - F.face * GLR_ESP_COSTAS, 0, F.face, 'sb'); F.glrCostas = m.id; }
  if (f !== 15) return;
  const m = glrEspelhos(F).find(e => e.id === F.glrCostas);
  if (m && Math.abs(m.x - F.x) >= GLR_COSTAS_PERTO) spawnProjectile(M, F, O, 'glrRaio', { tras: 1 });
  else spawnProjectile(M, F, O, 'glrRaio', { frio: 1 });
}
// Chuva de Estalactites: três pingentes sobre o rival (posição do fim do quadro anterior), em alturas diferentes
function glrChuvaScript(M, F, O, f) {
  if (f !== 16) return;
  const q = glrFoe(O);
  [[-70, -620], [0, -760], [70, -900]].forEach(([dx, y], i) => spawnProjectile(M, F, O, 'glrEstalactite', { x: q.x + dx * F.face, y, i }));
}

Object.assign(MOVES.geleira, {
  SN: {
    name: 'Raio de Frio', s: 13, a: 3, r: 22, special: true,
    desc: 'O raio sai reto do disco. Bate nos seus espelhos e volta, cada reflexão mais fria: Frio 1 e 2 deixam as pernas pesadas, Frio 3 cristaliza.',
    anim: [[0, 'ready'], [6, { p: 'glrRaioW', gh: 0.2 }, 'o'], [11, { p: 'glrRaioW', hip: [-12, -68] }], [13, { p: 'glrRaioP', gh: 0.6 }, 'snap'], [17, 'glrRaioP'], [24, 'glrRaioEnd', 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [13, -120], [16, 0]],
    hits: [], proj: [[13, 'glrRaio', {}]],
    ev: [[6, 'glrCarregaFx'], [13, 'glrDisparoFx']],
    cancel: ['X'], cw: [13, 28],
  },
  SF: {
    name: 'Lanças do Chão', s: 15, a: 3, r: 24, special: true,
    desc: 'O disco toca o chão e a geada corre à frente: três lanças de gelo nascem em fila, a 110, 190 e 270. Cada uma lança e deixa a geada nas pernas (Frio 1).',
    anim: [[0, 'ready'], [6, { p: 'glrLancasW', gh: 0.2 }, 'o'], [13, { p: 'glrLancasW', hip: [-8, -54] }], [15, { p: 'glrLancas', gh: 0.6 }, 'snap'], [22, 'glrLancas'], [30, { p: 'glrLancasW', gh: 0 }, 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [14, 0], [15, 140], [18, 0]],
    hits: [], proj: [[15, 'glrLanca', { dx: 110, atraso: 3, frio: 1, base: 22 }], [15, 'glrLanca', { dx: 190, atraso: 9, frio: 1, base: 22 }], [15, 'glrLanca', { dx: 270, atraso: 15, frio: 1, base: 22 }]],
    ev: [[6, 'glrCarregaFx'], [15, 'glrGeadaCorreFx']],
    cancel: ['X'], cw: [15, 30],
  },
  SD: {
    name: 'Espelho de Geada', s: 12, a: 2, r: 22, special: true, cd: 30,
    desc: 'Ergue uma lâmina de gelo espelhado atrás do rival (até 3 no palco). Segure ↑: devolve o raio para o alto; →: para o chão, onde nasce uma lança; ←: a lente entre os dois, que o raio atravessa e sai mais frio.',
    anim: [[0, 'ready'], [5, { p: 'glrErgueW', gh: 0.2 }, 'o'], [10, { p: 'glrErgueW', hip: [-8, -76] }], [12, { p: 'glrErgue', gh: 0.6 }, 'snap'], [18, 'glrErgue'], [26, { p: 'glrAlert', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    hits: [], script: glrErgueScript,
    ev: [[5, 'glrCarregaFx'], [12, 'glrApontaFx']],
    cancel: ['X'], cw: [12, 26], whiffCancel: false,
  },
  SU: {
    name: 'Flor de Gelo', s: 5, a: 8, r: 26, special: true,
    desc: 'Anti-aéreo: pétalas de gelo nascem do chão em volta dele e se abrem para o alto. Invulnerável do 1º ao 6º quadro; dois acertos que lançam.',
    anim: [[0, 'ready'], [3, { p: 'glrFlorW', gh: 0.2 }, 'o'], [5, { p: 'glrFlor', gh: 1 }, 'snap'], [9, { p: 'glrFlor', gh: 0.7 }], [13, { p: 'glrFlorTop', gh: 0.5 }, 'o'], [24, { p: 'glrAlert', gh: 0 }, 'o'], [39, 'ready', 'sine']],
    inv: [1, 6],
    hits: [
      { f: 5, n: 4, box: [-30, -230, 150, 230], dmg: 28, stun: 26, bstun: 12, kb: [40, -700], akb: [50, -760], stop: 5, h: 'mid', fx: 'glrPingente', sfx: 'glrLanca' },
      { f: 9, n: 4, box: [-50, -300, 190, 220], dmg: 40, stun: 30, bstun: 14, kb: [60, -1000], akb: [70, -1040], stop: 7, h: 'mid', fx: 'glrFlorHit', sfx: 'glrTilin', big: 1 },
    ],
    ev: [[3, 'glrCarregaFx'], [5, 'glrFlorFx']],
    cancel: ['X'], cw: [8, 26],
  },
  SB: {
    name: 'Espelho às Costas', s: 10, a: 5, r: 22, special: true, cd: 30,
    desc: 'Ergue um espelho logo atrás de si e dispara o raio nele: o raio volta refletido, com Frio 1, atravessa o monge e segue para o rival.',
    anim: [[0, 'ready'], [5, { p: 'glrCostasW', gh: 0.2 }, 'o'], [10, { p: 'glrCostas', gh: 0.6 }, 'snap'], [15, { p: 'glrCostas', glow: 1 }], [24, { p: 'glrAlert', gh: 0 }, 'o'], [37, 'ready', 'sine']],
    hits: [], script: glrCostasScript,
    ev: [[5, 'glrCarregaFx'], [10, 'glrApontaFx'], [15, 'glrDisparoFx']],
    cancel: ['X'], cw: [15, 30],
  },
  // chuva de estalactites: o espelho ao céu; três pingentes caem sobre o rival, um atrás do outro
  HD: {
    name: 'Chuva de Estalactites', s: 16, a: 3, r: 26,
    desc: 'Ergue o espelho ao céu e três estalactites caem sobre o rival, uma atrás da outra: golpes altos que derrubam de cima e deixam a geada (Frio 1).',
    anim: [[0, 'ready'], [7, { p: 'glrChuvaW', gh: 0.1 }, 'o'], [14, { p: 'glrChuvaW', hip: [-6, -78] }, 'sine'], [16, { p: 'glrChuva', gh: 0.6 }, 'snap'], [24, 'glrChuva'], [32, { p: 'glrAlert', gh: 0 }, 'o'], [45, 'ready', 'sine']],
    hits: [], script: glrChuvaScript,
    ev: [[7, 'glrCarregaFx'], [16, 'glrCeuFx']],
    cancel: ['S', 'X'], cw: [16, 32],
  },
  // abraço da nevasca: agarrão; o redemoinho joga o rival por cima, para o outro lado
  HB: {
    name: 'Abraço da Nevasca', s: 8, a: 4, r: 30,
    desc: 'Agarrão que não se defende: a nevasca envolve os dois, o rival dá a volta por cima e cai do outro lado com as pernas pesadas de geada.',
    anim: [[0, 'ready'], [4, { p: 'glrAbracoW', gh: 0.2 }, 'o'], [8, { p: 'glrAbracoW', hF: [50, 20], gh: 0.5 }, 'snap'], [14, { p: 'glrAbraco', gh: 0.8 }, 'o'], [22, 'glrAbraco'], [32, 'glrAbracoEnd', 'o'], [42, 'ready', 'sine']],
    vel: [[0, 0], [4, 220], [8, 0]],
    hits: [{ f: 8, n: 4, box: [10, -160, 130, 160], dmg: 60, stun: 40, bstun: 0, kb: [0, 0], stop: 8, h: 'mid', grab: true, unblock: true, fx: 'glrNevascaHit', sfx: 'glrNevasca', big: 1 }],
    ev: [[4, 'glrCarregaFx'], [14, 'glrNevascaFx']],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Raio Cadente', s: 9, a: 3, r: 18, air: true, special: true, landLag: 6,
    desc: 'No ar, o raio sai do disco a 45° para baixo. Reflete nos espelhos; onde bate no chão, nasce uma lança.',
    anim: [[0, 'glrFall'], [4, { p: 'glrCadenteW', gh: 0.2 }, 'o'], [9, { p: 'glrCadente', gh: 0.8 }, 'snap'], [14, { p: 'glrCadente', gh: 0.3 }], [30, { p: 'glrFall', gh: 0 }, 'sine']],
    impulse: [[4, -260]],
    hits: [], proj: [[9, 'glrRaio', { diag: 1 }]],
    ev: [[4, 'glrCarregaFx'], [9, 'glrDisparoFx']],
  },
  JSD: {
    name: 'Iceberg', s: 10, a: 30, r: 16, air: true, special: true, landEnds: true, landLag: 12,
    desc: 'Uma laje de gelo nasce sob os pés e desce com ele sobre o rival (quica no chão). O pouso solta um anel de espinhos rente ao chão.',
    anim: [[0, 'glrFall'], [5, { p: 'glrIcebergW', gh: 0.3 }, 'o'], [10, { p: 'glrIceberg', gh: 1 }, 'snap'], [26, { p: 'glrIceberg', gh: 0.6 }], [44, { p: 'glrFall', gh: 0 }, 'sine']],
    impulse: [[10, 1500, 60]],
    hits: [{ f: 10, n: 30, box: [-56, -50, 132, 70], dmg: 52, stun: 24, bstun: 14, kb: [220, -260], akb: [140, 1000], gb: true, stop: 8, h: 'high', fx: 'glrLancaHit', sfx: 'glrRacha', big: 1, chip: 4 }],
    ev: [[5, 'glrCarregaFx'], [10, 'glrIcebergFx']],
    onLand(M, F, O) {
      spawnProjectile(M, F, O, 'glrEspinhos', {});
      emit(M, 'mvfx', F, { name: 'glrTremorFx', o: { r: 120 }, mv: 'JSD' });
    },
  },
  // ---------- supremo ----------
  X: {
    name: 'Flor dos Mil Espelhos', super: true, special: true, freeze: 40,
    desc: 'O tempo para e seis espelhos sobem em anel em volta do rival. Um raio só ricocheteia entre eles num hexagrama, seis passes cada vez mais frios; os espelhos fecham numa flor de gelo, o velho limpa o espelho de mão, vira o reflexo para ela e a flor estilhaça.',
    s: 40, a: 6, r: 22,
    anim: [[0, 'ready'], [6, { p: 'glrCeu', glow: 0.6 }, 'o'], [12, { p: 'glrCeu', glow: 1 }, 'snap'], [30, { p: 'glrCeu', glow: 0.8 }, 'sine'],
      [36, { p: 'glrRaioW', gh: 0.4 }, 'o'], [40, { p: 'glrRaioP', gh: 1, glow: 1 }, 'snap'], [46, 'glrRaioP'], [56, { p: 'glrRaioEnd', gh: 0 }, 'o'], [68, 'ready', 'sine']],
    script(M, F, O, f) { if (f < 36) F.vx = 0; else F.vx *= 0.8; },
    hits: [{ f: 40, n: 6, box: [30, -150, 300, 110], dmg: GLR_X_OPEN, stun: 40, bstun: 24, kb: [60, 0], stop: 10, h: 'mid', fx: 'glrRaioFrio', sfx: 'glrRaio', chip: 20, g: 60, big: 2, cine: 'glrFlor' }],
    ev: [[2, 'glrXChama'], [12, 'glrXTalisma'], [40, 'glrDisparoFx']],
  },
});

// ---------- cinemática do supremo: Flor dos Mil Espelhos ----------
GLR_DEF.anims['cine.glrFlor'] = {
  k: [
    // o raio pega; ele recua um passo e ergue o espelho (os seis sobem)
    [0, 'glrRaioP'], [8, { p: 'glrCeu', glow: 1 }, 'o'], [18, { p: 'glrHop', gh: 0.3 }, 'o'], [24, { p: 'glrCeu', glow: 1 }, 'o'],
    // aponta o disco para o primeiro espelho e dispara: o mudra conduz o raio pelo hexagrama
    [36, 'glrRaioW', 'o'], [44, { p: 'glrRaioP', gh: 0.6 }, 'snap'], [52, 'glrXMudra', 'o'], [70, { p: 'glrXMudra', hB: [20, -40] }, 'sine'], [88, { p: 'glrXMudra', hB: [10, -32] }, 'sine'],
    [106, { p: 'glrXMudra', hB: [22, -42] }, 'sine'], [124, { p: 'glrXMudra', hB: [12, -34] }, 'sine'], [142, { p: 'glrXMudra', hB: [24, -44] }, 'sine'],
    // os espelhos fecham numa flor: as mãos se juntam no cabo
    [160, 'glrXFecha', 'o'], [190, { p: 'glrXFecha', glow: 1 }, 'snap'], [200, 'glrStand', 'sine'],
    // silêncio: bafeja no espelho e o limpa na manga, olha o reflexo
    [210, 'glrBafo', 'o'], [222, { p: 'glrBafo', hd: 12 }, 'sine'], [228, 'glrLimpa', 'o'], [233, { p: 'glrLimpa', hB: [26, 0] }, 'sine'], [238, { p: 'glrLimpa', hB: [18, 8] }, 'sine'],
    [243, { p: 'glrLimpa', hB: [26, 0] }, 'sine'], [250, 'glrMira', 'o'],
    // vira o reflexo para a flor: ela estilhaça
    [262, 'glrXVira', 'o'], [GLR_X_FINAL, { p: 'glrXVira', glow: 1, gh: 0.6 }, 'snap'], [284, { p: 'glrBow', ln: 30, hd: 12, gh: 0 }, 'o'], [GLR_X_LEN, 'ready', 'sine'],
  ],
  blend: 2,
};

CINE.glrFlor = {
  len: GLR_X_LEN, aAnim: 'cine.glrFlor',
  vAnim: [[0, 'cineHit'], [22, 'glrSuspenso'], [GLR_X_FLOR - 2, 'glrCristal']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 60;
    // a flor fica a 300 à frente do lugar onde ele estará (ele recua 80); perto da parede, ele vem para o centro
    const ax = clamp(A.x - f * GLR_X_RECUO, -lim + 40, lim - 40);
    const cx = clamp(ax + f * GLR_X_DIST, -lim, lim), bx = cx - f * GLR_X_DIST;
    emit(M, 'glrXSetup', A, { target: D.slot, cx, cy: -150, side: f });
    return {
      a: [[0, A.x, 0], [18, bx, 0, 'o'], [GLR_X_FINAL - 10, bx, 0], [GLR_X_FINAL - 4, bx + f * 16, 0, 'o'], [GLR_X_LEN, bx + f * 16, 0]],
      v: [[0, D.x, D.y], [22, cx, -70, 'o'], [150, cx, -80, 'sine'], [GLR_X_FLOR, cx, -50, 'o'], [GLR_X_FINAL - 1, cx, -50]],
    };
  },
  events: [
    [2, 'glrXGela'], [22, 'glrXErgue'], [44, 'glrXDispara'],
    ...GLR_X_HITS.map(([f, dmg], i) => [f, 'dmg', { dmg, fx: i >= 3 ? 'glrRaioFrio' : 'glrRaioHit', sfx: 'glrReflexo', big: i === 5 ? 1 : 0 }]),
    ...GLR_X_HITS.map(([f], i) => [f - 2, 'glrXPasse', { i }]),
    [160, 'glrXFecha'], [GLR_X_FLOR, 'dmg', { dmg: GLR_X_FLOR_DMG, fx: 'glrCristalHit', sfx: 'glrCristal', big: 1 }], [GLR_X_FLOR, 'glrXFlor'],
    [204, 'glrXSilencio'], [214, 'glrXBafo'], [250, 'glrXReflexo'], [262, 'glrXVira'], [GLR_X_FINAL, 'glrXEstouro'],
  ],
  // o cristal e o degelo de antes não sobram; depois do estouro, o rival fica em degelo (sem cristal por 300 quadros)
  step(M, A, D, f) {
    if (f === 1) { D.glrCristal = 0; }
    if (f === GLR_X_FINAL) { D.glrCristal = 0; D.glrDegeloT = GLR_DEGELO; }
  },
  final: { f: GLR_X_FINAL, hit: { dmg: GLR_X_FINAL_DMG, stun: 44, kb: [260, -950], akb: [260, -950], gb: true, stop: 18, h: 'high', fx: 'glrXHit', sfx: 'glrXEstouro', big: 2 } },
  cam: [[0, 'mid', 1.05], [22, 'victim', 0.95], [44, 'mid', 0.82], [150, 'victim', 1.0], [GLR_X_FLOR, 'victim', 1.15], [204, 'mid', 1.1], [250, 'mid', 1.15],
    [262, 'mid', 1.0], [GLR_X_FINAL, 'mid', 0.95], [286, 'mid', 0.9], [GLR_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// A IA joga os Espelhos de Geada em três tempos (o gancho só é ouvido quando ela está livre e sem plano):
//  1. ERGUER. Com distância e sem espelho atrás do rival, ergue um (alto contra quem pula muito, baixo às vezes).
//  2. DISPARAR. Com o espelho atrás do rival, o raio: se ele pula, o raio volta de trás (Frio 1) e o pega na queda.
//  3. ESPELHO ÀS COSTAS. Com o espelho atrás do rival e nenhum atrás de si, o Espelho às Costas manda um raio de Frio 1,
//     que vira Frio 2 no de trás do rival e volta. O cristal vem do terceiro passe.
// Rival cristalizado: corre e emenda. Média distância: Lanças do Chão; longe: estalactites; guarda parada: o abraço.
const GLR_AI_CRISTAL = [['L1', 'L2', 'H'], ['K', 'HF'], ['L1', 'L2', 'LC'], ['K', 'K2', 'KC']];
const GLR_AI_ERGUE = 220, GLR_AI_RAIO = 180, GLR_AI_COSTAS = 250, GLR_AI_ATRAS = 420;
const glrAiK = AI => 0.5 + AI.cfg.zone * 0.8;
// espelho atrás do rival (do lado dele oposto ao monge, a até 420 dele)
function glrAtras(F, O) {
  const dir = sgn(O.x - F.x) || F.face;
  return glrEspelhos(F).find(m => (m.x - O.x) * dir > 18 && (m.x - O.x) * dir < GLR_AI_ATRAS);
}
function glrCostasDe(F, O) {
  const dir = sgn(O.x - F.x) || F.face;
  return glrEspelhos(F).find(m => (F.x - m.x) * dir > 18 && (F.x - m.x) * dir < 260);
}
const glrRaioVivo = (M, F) => M.projectiles.some(P => !P.dead && P.type === 'glrRaio' && P.glrDono === F.slot);
// ergue segurando a direção do ângulo até o quadro 9
function glrAiErgue(AI, F, kind) {
  const bits = IN.SPECIAL | IN.DOWN, hold = kind === 1 ? IN.UP : kind === 2 ? fwdBit(F) : kind === 3 ? backBit(F) : 0;
  AI.plan = [{ bits, n: 2 }, { bits: hold, n: 12 }, { bits: 0, n: 4 }];
  return bits;
}
function glrAiCristal(AI, M, F, O, dist) {
  if (dist < 130) return aiStartCombo(AI, M, F, O, aiPick(AI, GLR_AI_CRISTAL));
  AI.plan = [{ bits: IN.DASH | fwdBit(F), n: 2 }, { bits: fwdBit(F), n: 8 }];
  return IN.DASH | fwdBit(F);
}
// a lente entre os dois (o Espelho Diante, ainda à frente do rival)
function glrLenteDe(F, O) { const dir = sgn(O.x - F.x) || F.face; return glrEspelhos(F).find(m => m.lente && (m.x - F.x) * dir > 20 && (O.x - m.x) * dir > 40); }
function glrAiEspelhos(AI, M, F, O, dist, R) {
  const atras = glrAtras(F, O), lente = glrLenteDe(F, O), raio = glrRaioVivo(M, F), k = glrAiK(AI);
  // a lente primeiro (o raio sai com Frio 1 mesmo contra quem defende); com ela de pé, o espelho atrás do rival (o raio
  // que ele pula volta pela face da lente e esfria de novo)
  if (!(F.cd.SD > 0) && dist >= GLR_AI_ERGUE) {
    if (!lente && R() < 0.07 * k) return glrAiErgue(AI, F, 3);
    if (lente && (O.x - lente.x) * (sgn(O.x - F.x) || F.face) > 190 && glrEspelhos(F).filter(m => m.lente).length < 2 && R() < 0.05 * k) return glrAiErgue(AI, F, 3);
    if (lente && !atras && dist >= 300 && R() < 0.04 * k) return glrAiErgue(AI, F, R() < 0.3 ? 1 : 0);
  }
  if (raio || (!atras && !lente)) return undefined;
  // a geada já está nas pernas dele: o raio que atravessa a lente fecha o cristal
  if (O.glrGeloT > 0 && dist >= 140 && R() < 0.45 * k) return aiPress(AI, F, 'SN');
  if (atras && !glrCostasDe(F, O) && dist >= GLR_AI_COSTAS && !(F.cd.SB > 0) && R() < 0.05 * k) return aiPress(AI, F, 'SB');
  if (dist >= GLR_AI_RAIO && R() < 0.07 * k) return aiPress(AI, F, 'SN');
  return undefined;
}
function glrAiHook(AI, M, F, O, dist) {
  if (F.glrRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI);
  const preso = O.st === 'frozen' || O.st === 'hitstun' || (O.st === 'attack' && O.mv && O.mf > 6);
  if (F.meter >= 100 && dist < 320 && preso && R() < 0.5) return IN.SUPER;
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.3) return aiPress(AI, F, 'SU');
  if (O.glrCristal && O.st === 'frozen') return glrAiCristal(AI, M, F, O, dist);
  const bits = glrAiEspelhos(AI, M, F, O, dist, R);
  if (bits !== undefined) return bits;
  const chao = O.y >= -4;
  if (dist >= 150 && dist <= 300 && chao && (oppRecovering(O) || O.st === 'walk') && R() < 0.06) return aiPress(AI, F, 'SF');
  if (dist >= 340 && R() < 0.015) return aiPress(AI, F, 'HD');
  if (dist < 120 && O.st === 'block' && R() < 0.25) return aiPress(AI, F, 'HB');
  return undefined;
}

AI_PLUS.geleira = {
  plan: 'poke', range: 175, keep: 260, wall: undefined, reflect: undefined,
  poke: ['L1', 'LD', 'K', 'KD', 'L1'], far: ['SN', 'HD', 'SF'], mid: ['SF', 'SN', 'HF', 'H'], approach: ['HF', 'LF', 'KF', 'SF'],
  antiAir: ['SU', 'SU', 'LU', 'KU'],
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'],
    ['L1', 'L2', 'H'], ['K', 'HF'], ['HB'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HF']],
  punish: [['L1', 'L2', 'LC'], ['KD', 'KD2', 'KCD'], ['L1', 'L2', 'H'], ['K', 'K2', 'KC'], ['LF', 'LF2', 'LCF']],
  aiHook: glrAiHook,
};

// ---------- projéteis dos especiais ----------
// a estalactite: cai do alto sobre o rival, acelerando; estoura no chão
PROJ.glrEstalactite = {
  life: 90, hits: 1, w: 34, h: 70, noReflect: true, noClash: true, worldOut: true,
  hit: { dmg: 26, stun: 22, bstun: 12, kb: [40, 400], akb: [60, 800], stop: 6, h: 'high', fx: 'glrEstalactiteHit', sfx: 'glrEstalactite', chip: 3 },
  init(M, P, F, O, o) { P.x = clamp(o.x, -glrLim(), glrLim()); P.y = o.y; P.vx = 0; P.vy = 700; P.face = F.face; P.glrI = o.i || 0; },
  step(M, P) {
    P.vy = Math.min(2400, P.vy + 2600 * DT);
    P.y += P.vy * DT;
    if (P.y >= -30) { emit(M, 'glrEstalactiteChao', M.fighters[P.owner], { px: P.x, py: -10 }); killProj(M, P, 'chao'); }
  },
};
// o anel de espinhos do pouso do Iceberg: baixo, raio 120
PROJ.glrEspinhos = {
  life: 5, hits: 1, noReflect: true, noClash: true,
  hit: { dmg: 22, stun: 20, bstun: 9, kb: [300, -300], stop: 4, h: 'low', fx: 'glrPingente', sfx: 'glrLanca' },
  init(M, P, F) { P.x = F.x; P.y = -25; P.face = F.face; },
  box(P) { return [P.x - 120, -70, 240, 70]; },
  step() {},
};
