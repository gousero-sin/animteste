// Som 3D: posição estéreo pelo x do mundo, foley por material do chão e da parede de cada cenário, acústica por
// cenário (resposta a impulso gerada uma vez por preset), mixagem dinâmica (câmera lenta, nocaute e pausa), passos,
// coração com a vida baixa e o tic do combo. Só apresentação: a simulação nunca lê nada daqui.
// As partes puras (som3dPlace, tabelas, som3dIRData) não tocam no Web Audio e são testadas no Node.
'use strict';

const SOM3D_PAN_EDGE = 0.7;     // pan na borda da tela (meia tela a partir do centro da câmera)
const SOM3D_PAN_CAP = 0.8;      // nunca 100% de um lado
const SOM3D_FAR_FROM = 1.15;    // |x relativo| a partir do qual o som começa a se afastar (1 = borda da tela)
const SOM3D_FAR_TO = 2.4;       // a partir daqui o afastamento é máximo
const SOM3D_FAR_GAIN = 0.55;    // volume no afastamento máximo
const SOM3D_FAR_LP = 2600;      // passa-baixa no afastamento máximo (Hz)
const SOM3D_OPEN_LP = 20000;    // filtro aberto

// posição relativa à câmera → { pan, gain, lp }. cx = centro da câmera (mundo), half = meia largura visível (mundo)
function som3dPlace(x, cx, half) {
  if (!Number.isFinite(x)) return { pan: 0, gain: 1, lp: SOM3D_OPEN_LP };
  const h = Number.isFinite(half) && half > 1 ? half : 800;
  const rel = (x - (Number.isFinite(cx) ? cx : 0)) / h;
  const a = Math.abs(rel);
  const pan = Math.sign(rel) * Math.min(SOM3D_PAN_CAP, a <= 1 ? a * SOM3D_PAN_EDGE : SOM3D_PAN_EDGE + (a - 1) * 0.25);
  const far = Math.min(1, Math.max(0, (a - SOM3D_FAR_FROM) / (SOM3D_FAR_TO - SOM3D_FAR_FROM)));
  const k = far * far * (3 - 2 * far); // suave nas duas pontas
  return {
    pan,
    gain: 1 - (1 - SOM3D_FAR_GAIN) * k,
    lp: SOM3D_OPEN_LP * Math.pow(SOM3D_FAR_LP / SOM3D_OPEN_LP, k),
  };
}

// ---------- materiais ----------
// Cada material é uma receita de camadas para o foley (src/audio/sfx-foley.js):
//  body  [Hz, ganho]        baque grave (seno que cai de tom)
//  hit   { type, f, q, g, d } ruído de contato filtrado
//  grain { n, f: [mín, máx], q, g, spread } estalinhos espalhados (neve que range, cascalho, areia)
//  ring  { f, m: [razões], d, g }  ressonâncias (metal, vidro, telha, madeira)
//  wet   { g }                  respingo e bolhas (água, lama)
//  slide { f, f1, q, g }         arrasto (freada, rolada)
//  brown                        ruído marrom no contato (pó macio, areia)
const SOM3D_MATS = {
  neve:     { body: [88, 0.3], hit: { type: 'lowpass', f: 1500, q: 0.7, g: 0.28, d: 0.1 }, grain: { n: 9, f: [1600, 4200], q: 3.5, g: 0.16, spread: 0.07 }, slide: { f: 2600, f1: 1400, q: 0.9, g: 0.3 }, brown: true },
  pedra:    { body: [120, 0.42], hit: { type: 'bandpass', f: 1900, q: 1.1, g: 0.4, d: 0.05 }, grain: { n: 3, f: [2500, 5200], q: 4, g: 0.12, spread: 0.03 }, slide: { f: 1700, f1: 700, q: 1.4, g: 0.26 } },
  madeira:  { body: [105, 0.45], hit: { type: 'bandpass', f: 900, q: 1.6, g: 0.36, d: 0.06 }, ring: { f: 210, m: [1, 2.3, 3.9], d: 0.16, g: 0.12 }, slide: { f: 1100, f1: 600, q: 1.8, g: 0.22 } },
  metal:    { body: [95, 0.34], hit: { type: 'bandpass', f: 2600, q: 1.4, g: 0.3, d: 0.04 }, ring: { f: 420, m: [1, 2.76, 5.4, 8.93], d: 0.5, g: 0.1 }, slide: { f: 3200, f1: 1800, q: 3, g: 0.2 } },
  agua:     { body: [80, 0.22], hit: { type: 'lowpass', f: 1300, q: 0.7, g: 0.2, d: 0.08 }, wet: { g: 0.42 }, slide: { f: 1500, f1: 700, q: 0.8, g: 0.3 } },
  areia:    { body: [78, 0.24], hit: { type: 'highpass', f: 2400, q: 0.6, g: 0.18, d: 0.12 }, grain: { n: 14, f: [3500, 7500], q: 1.8, g: 0.06, spread: 0.1 }, slide: { f: 4200, f1: 2400, q: 0.7, g: 0.28 }, brown: true },
  telha:    { body: [130, 0.32], hit: { type: 'bandpass', f: 2300, q: 1.6, g: 0.32, d: 0.04 }, ring: { f: 1250, m: [1, 1.48, 2.21], d: 0.09, g: 0.1 }, grain: { n: 3, f: [3000, 6000], q: 5, g: 0.1, spread: 0.05 }, slide: { f: 2200, f1: 1300, q: 2.2, g: 0.24 } },
  lama:     { body: [70, 0.34], hit: { type: 'lowpass', f: 800, q: 1, g: 0.3, d: 0.1 }, wet: { g: 0.22 }, slide: { f: 900, f1: 420, q: 1.1, g: 0.3 }, brown: true },
  vidro:    { body: [110, 0.3], hit: { type: 'highpass', f: 3000, q: 0.7, g: 0.22, d: 0.03 }, ring: { f: 1900, m: [1, 2.32, 4.25, 6.63], d: 0.35, g: 0.07 }, slide: { f: 4800, f1: 3000, q: 3.5, g: 0.16 } },
  regolito: { body: [70, 0.3], hit: { type: 'lowpass', f: 700, q: 0.7, g: 0.32, d: 0.12 }, grain: { n: 6, f: [900, 2200], q: 2, g: 0.08, spread: 0.08 }, slide: { f: 800, f1: 400, q: 0.8, g: 0.24 }, brown: true },
  marmore:  { body: [125, 0.38], hit: { type: 'bandpass', f: 3000, q: 1.3, g: 0.36, d: 0.035 }, ring: { f: 2400, m: [1, 1.9], d: 0.05, g: 0.05 }, slide: { f: 3600, f1: 2600, q: 4, g: 0.16 } },
  tijolo:   { body: [115, 0.4], hit: { type: 'bandpass', f: 1500, q: 1.2, g: 0.38, d: 0.06 }, grain: { n: 4, f: [1800, 4200], q: 3, g: 0.13, spread: 0.05 }, slide: { f: 1400, f1: 650, q: 1.3, g: 0.26 } },
  bambu:    { body: [100, 0.36], hit: { type: 'bandpass', f: 1100, q: 2, g: 0.3, d: 0.05 }, ring: { f: 520, m: [1, 2.6, 4.1], d: 0.12, g: 0.14 }, slide: { f: 1300, f1: 700, q: 2, g: 0.2 } },
};

// cenário → { chao, parede } (ids de defineStage/defineStage2 em src/stages/)
const SOM3D_STAGE_MAT = {
  temple:    { chao: 'neve', parede: 'pedra' },       // pátio nevado; muro de pedra com neve
  storm:     { chao: 'lama', parede: 'pedra' },       // planície encharcada; rocha molhada
  lava:      { chao: 'pedra', parede: 'pedra' },      // basalto
  necropole: { chao: 'areia', parede: 'pedra' },      // areia do vale; ruína de pedra
  abismo:    { chao: 'pedra', parede: 'pedra' },      // plataforma de pedra suspensa; pilar de blocos
  beco:      { chao: 'agua', parede: 'tijolo' },      // paralelepípedo com poças sob chuva fina
  acrecao:   { chao: 'vidro', parede: 'metal' },      // rocha fundida vitrificada; pilar metálico
  lunar:     { chao: 'regolito', parede: 'pedra' },   // pó lunar abafado
  conves:    { chao: 'madeira', parede: 'madeira' },  // tábuas do convés; amurada
  recife:    { chao: 'agua', parede: 'madeira' },     // arenito com piscinas, a maré sobe
  quebramar: { chao: 'pedra', parede: 'pedra' },      // topo do paredão, pedra lavada
  santuario: { chao: 'madeira', parede: 'madeira' },  // tábuas de mogno com selo de latão
  lux:       { chao: 'marmore', parede: 'marmore' },  // mármore preto polido
  mercado:   { chao: 'pedra', parede: 'tijolo' },     // laje da rua; tijolo cinza das vielas
  telhados:  { chao: 'telha', parede: 'telha' },      // cumeeira de telha vidrada
  bambuzal:  { chao: 'lama', parede: 'bambu' },       // terra encharcada e folhas; cerca de bambu
  fundicao:  { chao: 'metal', parede: 'metal' },      // chapa rebitada
};
const SOM3D_MAT_DEFAULT = { chao: 'pedra', parede: 'pedra' };

function som3dMat(stageId, part) {
  const m = SOM3D_STAGE_MAT[stageId] || SOM3D_MAT_DEFAULT;
  return part === 'parede' ? m.parede : m.chao;
}

// ---------- acústica ----------
// size: cauda (s); decay: expoente da queda; bright: 0 escuro … 1 claro (filtro que fecha ao longo da cauda);
// pre: pré-atraso (s); er: [quantas reflexões iniciais, intervalo (s)]; mix: envio dos efeitos para a sala
// (o antigo fixo era 0,2); echo: { t, fb, g } eco curto; metal: { t, fb, g } ressonância de chapa (filtro pente);
// dryLp: passa-baixa no som direto (Hz), para o submerso
const SOM3D_ROOMS = {
  padrao:    { size: 2.2, decay: 3.2, bright: 0.6, pre: 0.01, er: [3, 0.017], mix: 0.2 },
  temple:    { size: 2.0, decay: 3.4, bright: 0.45, pre: 0.02, er: [2, 0.03], mix: 0.16, echo: { t: 0.43, fb: 0.2, g: 0.12 } },
  storm:     { size: 1.3, decay: 3.6, bright: 0.42, pre: 0.01, er: [1, 0.02], mix: 0.12 },
  lava:      { size: 2.8, decay: 2.8, bright: 0.38, pre: 0.025, er: [3, 0.035], mix: 0.2 },
  necropole: { size: 1.7, decay: 3.4, bright: 0.7, pre: 0.02, er: [2, 0.04], mix: 0.13, echo: { t: 0.31, fb: 0.16, g: 0.1 } },
  abismo:    { size: 5.6, decay: 2.1, bright: 0.18, pre: 0.06, er: [2, 0.06], mix: 0.3 },
  beco:      { size: 1.3, decay: 3.4, bright: 0.58, pre: 0.008, er: [5, 0.009], mix: 0.17, echo: { t: 0.11, fb: 0.24, g: 0.2 } },
  acrecao:   { size: 6.2, decay: 2.0, bright: 0.14, pre: 0.08, er: [1, 0.08], mix: 0.32 },
  lunar:     { size: 4.6, decay: 2.3, bright: 0.12, pre: 0.07, er: [1, 0.07], mix: 0.24, dryLp: 7000 },
  conves:    { size: 1.1, decay: 3.8, bright: 0.55, pre: 0.006, er: [3, 0.012], mix: 0.11 },
  recife:    { size: 2.1, decay: 3.0, bright: 0.16, pre: 0.03, er: [2, 0.025], mix: 0.22, dryLp: 4300 },
  quebramar: { size: 1.4, decay: 3.6, bright: 0.5, pre: 0.012, er: [2, 0.02], mix: 0.12 },
  santuario: { size: 4.3, decay: 2.6, bright: 0.74, pre: 0.035, er: [6, 0.021], mix: 0.3 },
  lux:       { size: 1.5, decay: 3.4, bright: 0.85, pre: 0.012, er: [6, 0.008], mix: 0.17 },
  mercado:   { size: 1.2, decay: 3.5, bright: 0.6, pre: 0.008, er: [4, 0.011], mix: 0.14, echo: { t: 0.085, fb: 0.2, g: 0.14 } },
  telhados:  { size: 1.8, decay: 3.4, bright: 0.6, pre: 0.015, er: [2, 0.03], mix: 0.14, echo: { t: 0.24, fb: 0.22, g: 0.15 } },
  bambuzal:  { size: 1.4, decay: 3.4, bright: 0.34, pre: 0.012, er: [4, 0.014], mix: 0.14 },
  fundicao:  { size: 3.2, decay: 2.9, bright: 0.7, pre: 0.02, er: [5, 0.016], mix: 0.26, metal: { t: 0.0071, fb: 0.62, g: 0.16 } },
};

function som3dRoom(stageId) {
  return SOM3D_ROOMS[stageId] ? stageId : 'padrao';
}

// energia da sala antiga (makeIR de 2,2 s): os dados saem nessa escala (o ConvolverNode ainda normaliza por cima)
const SOM3D_IR_ENERGY = 2.2 / (3 * 7.4);

// resposta a impulso em dois canais (Float32Array), sem Web Audio: ruído com queda, cauda que escurece, pré-atraso
// e reflexões iniciais diferentes em cada ouvido. R = gerador de 0 a 1
function som3dIRData(P, SR, R) {
  const pre = Math.round((P.pre || 0) * SR);
  const len = pre + Math.round(P.size * SR);
  const out = [];
  for (let c = 0; c < 2; c++) {
    const d = new Float32Array(len);
    let lp = 0, e = 0;
    for (let i = pre; i < len; i++) {
      const k = (i - pre) / (len - pre);
      // o filtro fecha ao longo da cauda: o claro fica claro no começo, o escuro abafa logo
      const a = Math.min(0.98, Math.max(0.02, P.bright * (1 - 0.7 * k) + 0.03));
      lp += ((R() * 2 - 1) - lp) * a;
      const v = lp * Math.pow(1 - k, P.decay) * (i - pre < 220 ? (i - pre) / 220 : 1);
      d[i] = v;
    }
    const er = P.er || [0, 0];
    for (let j = 0; j < er[0]; j++) {
      const at = pre + Math.round(er[1] * (j + 1) * (0.85 + R() * 0.3 + c * 0.07) * SR);
      if (at < len) d[at] += (R() < 0.5 ? -1 : 1) * 0.9 * (1 - j / (er[0] + 1));
    }
    for (let i = 0; i < len; i++) e += d[i] * d[i];
    out.push({ d, e });
  }
  const want = SOM3D_IR_ENERGY * SR;
  for (const ch of out) {
    const s = ch.e > 0 ? Math.sqrt(want / ch.e) : 0;
    for (let i = 0; i < ch.d.length; i++) ch.d[i] *= s;
  }
  return out.map(ch => ch.d);
}

// ---------- passos, coração e combo (por passo da simulação, na apresentação) ----------
const SOM3D_STRIDE_WALK = 78;    // unidades do mundo por passo andando
const SOM3D_STRIDE_RUN = 90;     // correndo
const SOM3D_HEART_HP = 0.2;      // vida abaixo disto faz o coração bater
const SOM3D_HEART_SLOW = 1.05;   // intervalo (s) logo abaixo do limite
const SOM3D_HEART_FAST = 0.5;    // intervalo (s) quase sem vida
const SOM3D_COMBO_FROM = 3;      // o tic começa no 3º acerto seguido

// intervalo do coração para a fração de vida (null = não bate)
function som3dHeartGap(frac) {
  if (!(frac > 0) || frac >= SOM3D_HEART_HP) return null;
  const u = 1 - frac / SOM3D_HEART_HP;
  return SOM3D_HEART_SLOW + (SOM3D_HEART_FAST - SOM3D_HEART_SLOW) * u;
}

// semitons do tic do combo (null antes do 3º acerto)
function som3dComboStep(n) {
  if (!(n >= SOM3D_COMBO_FROM)) return null;
  return Math.min(14, n - SOM3D_COMBO_FROM);
}

// fração de "submerso" pela escala de tempo (1 = normal; 0,16 = nocaute)
function som3dSubmerge(timeScale, ko) {
  const s = Number.isFinite(timeScale) ? timeScale : 1;
  const u = Math.min(1, Math.max(0, (1 - s) / 0.75));
  return ko ? Math.max(u, 0.85) : u;
}

const Som3D = {
  stage: null,
  walk: [null, null],   // { acc, stride, foot } por lutador
  lastX: [0, 0],
  heart: 0,

  ok() { return typeof Sound !== 'undefined' && Sound.ready; },

  // começo da partida: acústica do cenário, passos zerados
  matchStart(G) {
    this.stage = G && G.stage ? G.stage.id : null;
    this.walk = [null, null];
    this.heart = 0;
    if (G && G.M) this.lastX = G.M.fighters.map(F => F.x);
    if (typeof Sound !== 'undefined' && Sound.setRoom) Sound.setRoom(this.stage);
  },

  mat(part) { return som3dMat(this.stage, part); },

  // camada do material: kind = Step, Land, Jump, Slide, Fall, Wall
  foley(kind, x, gain, part) {
    if (typeof Sound === 'undefined') return;
    Sound.sfx('foley' + kind, gain, { x, mat: this.mat(part || (kind === 'Wall' ? 'parede' : 'chao')) });
  },

  // por passo de 60 Hz (Present.frame): passos e coração
  step(G) {
    const M = G && G.M;
    if (!M) return;
    M.fighters.forEach((F, i) => this.steps(F, i));
    this.heartbeat(M);
  },

  steps(F, i) {
    const dx = Math.abs(F.x - this.lastX[i]);
    this.lastX[i] = F.x;
    const moving = (F.st === 'walk' || F.st === 'run') && F.y > -2;
    if (!moving) { this.walk[i] = null; return; }
    const run = F.st === 'run';
    let w = this.walk[i];
    const stride = (run ? SOM3D_STRIDE_RUN : SOM3D_STRIDE_WALK) * (0.92 + Math.random() * 0.16);
    // o primeiro passo vem logo: começa com mais da metade da passada andada
    if (!w) w = this.walk[i] = { acc: stride * 0.55, stride, foot: 0 };
    w.acc += Math.min(dx, 40); // teleporte ou reposição não vira rajada de passos
    if (w.acc < w.stride) return;
    w.acc -= w.stride;
    w.stride = stride;
    w.foot ^= 1;
    if (typeof Sound !== 'undefined') Sound.sfx('foleyStep', (run ? 0.5 : 0.32) * (0.85 + Math.random() * 0.3), { x: F.x + (w.foot ? 6 : -6), mat: this.mat('chao'), foot: w.foot, run });
  },

  heartbeat(M) {
    if (M.phase !== 'fight') { this.heart = 0; return; }
    const low = Math.min(...M.fighters.map(F => (F.hpMax > 0 ? F.hp / F.hpMax : 1)));
    const gap = som3dHeartGap(low);
    if (gap === null) { this.heart = 0; return; }
    this.heart -= DT;
    if (this.heart > 0) return;
    this.heart = gap;
    if (typeof Sound !== 'undefined') Sound.sfx('heartbeat', 0.3 + 0.25 * (1 - low / SOM3D_HEART_HP), { rate: SOM3D_HEART_SLOW / gap });
  },

  // acerto que a HUD conta como combo (e.combo): tic subindo de tom a partir do 3º
  comboTick(e) {
    const st = som3dComboStep(e && e.combo);
    if (st === null || typeof Sound === 'undefined') return;
    Sound.sfx('comboTick', 0.55, { step: st });
  },

  // por quadro real (FightScreen): câmera lenta e nocaute afundam efeitos e música
  frame(G) {
    if (!this.ok()) return;
    const ko = !!(G && G.koCam);
    Sound.mix(som3dSubmerge(G ? G.timeScale : 1, ko && G.slow));
  },
};
