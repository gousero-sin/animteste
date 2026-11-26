// The Ocean Dawn · Quebra-Mar, a física do cenário (id quebramar, prefixo qbm). O topo de um paredão de pedra entre o
// mar aberto (esquerda) e um porto pequeno (direita). A onda é a peça central: a cada 14 s a água recua, uma parede
// d'água sobe atrás dos tetrápodes, dobra e quebra, e um lençol de espuma cruza o chão na posição `front` da regra
// (pvvBreak, src/rules/arrebentacao.js) e escorre para o porto. Entre ondas, as ondulações batem nos tetrápodes e
// as poças tremem; golpe forte lasca a pedra, o baque na parede faz um tetrápode escorregar ou a base do farol soltar
// reboco, os barcos do porto sobem e descem e, no KO, vem a onda maior de todas.
// O cenário desenha a regra, e a regra não sabe do cenário: aqui só se LÊ G.M.ruleS e os eventos pvv*. Com a chave
// desligada (G.M.ruleS nulo) o mundo roda o próprio relógio de enfeite (a onda quebra atrás do paredão) e nada chega
// à faixa da luta. Só apresentação: nada aqui entra na simulação, e o único sorteio é a semente própria do mundo.
'use strict';

const QBM_SEED = 9137;
const QBM_STONE = 'qbmStone';
const QBM_RULE = 'pvvBreak';
// os números da onda são os da regra (o cenário carrega depois de src/rules/); sem ela (testes do desenho), os mesmos
const QBM_CYC = typeof PVV_BREAK !== 'undefined' ? PVV_BREAK : { first: 600, every: 840, warn: 120, from: -1000, to: 1000, speed: 2600 };
const QBM_IMPACT = 7;          // quadros entre pvvBreak e o lábio da onda bater nos tetrápodes
const QBM_RISE_SFX = 54;       // quadros antes da onda: o ronco de quem sobe
const QBM_SURGE_AT = 40;       // quadros depois da onda: a ressaca chega ao porto e sacode os barcos
const QBM_EBB_HOLD = 24;       // quadros depois do impacto em que o mar continua recuado (a água está na onda em pé)
const QBM_WAVE_LIFE = 170;     // quadros de espuma e névoa no fundo depois da onda
const QBM_BIG_RISE = 1.15;     // onda do KO: segundos até quebrar
const QBM_BIG_LIFE = 3.8;      // e quanto dura
const QBM_MAX_PARTS = 120;     // teto da ficha (respingos, névoa, lascas e reboco juntos)
const QBM_MAX_SCARS = 6, QBM_MAX_VEILS = 4;

// lençol d'água no chão (1D): enche atrás da frente, corre para o porto (direita) e escoa pelas juntas
const QBM_SHEET_N = 72, QBM_SHEET_X0 = -1180, QBM_SHEET_X1 = 1180;
const QBM_SHEET = { fill: 0.62, crest: 0.9, rise: 11, flow: 560, drain: 0.42, lip: 90 };

// profundidades (p de Biombo.frameOf): mar e terra ao longe, barcos do porto, a onda do KO, a onda, tetrápodes, mureta
const QBM_P = { far: 0.03, boats: 0.3, big: 0.6, wave: 0.66, tetra: 0.74, parapet: 0.86 };
const QBM_HORIZON = -450;      // linha do horizonte na camada de longe
const QBM_SWELLS = 5, QBM_SWELL_T = 6.2;   // ondulações em fila até os tetrápodes (segundos de viagem)
// poças no topo do paredão: x, raio, y no chão (perspectiva: maior y = mais perto da tela)
const QBM_PUDDLES = [[-380, 64, 30], [-110, 40, 64], [170, 84, 22], [420, 56, 56], [720, 70, 86]];
// barcos amarrados no porto (camada QBM_P.boats): x, linha d'água, tamanho, fase
const QBM_BOATS = [{ x: 250, base: -196, k: 0.8, ph: 0 }, { x: 580, base: -206, k: 1, ph: 2.1 }, { x: 980, base: -190, k: 0.9, ph: 4.2 }];
// postes de luz na mureta (camada QBM_P.parapet): x, altura do topo e chão do poste; a boia salva-vidas pende do primeiro
const QBM_LAMPS = [{ x: -330, h: 300, base: -92 }, { x: 400, h: 280, base: -36 }];
const QBM_BUOY_DX = 16, QBM_BUOY_DY = 112, QBM_BUOY_LEN = 34;
const QBM_SLIP_MAX = 3;        // o tetrápode solto da parede escorrega até três vezes por partida

// água do Espelho neste cenário: mar de porto, verde-acinzentado
const QBM_WATER = {
  day: { top: [150, 208, 202], mid: [86, 160, 162], deep: [40, 98, 112], refl: [34, 48, 56], line: [244, 252, 250], foam: [255, 255, 255], drop: [96, 156, 162] },
  night: { top: [88, 108, 136], mid: [54, 72, 102], deep: [20, 30, 54], refl: [10, 14, 26], line: [204, 218, 240], foam: [224, 232, 248], drop: [104, 128, 172] },
};

const QuebramarWorld = { stoneKind: QBM_STONE, agua: null };

const qbmSfx = (n, g) => { if (typeof Sound !== 'undefined') Sound.sfx(n, g); };
const qbmFrac = v => v - Math.floor(v);

// ---------- água do chão (Espelho) ----------
function qbmSheetAt(W, x) {
  const h = W.sheet;
  if (!h) return 0;
  const u = (x - QBM_SHEET_X0) / (QBM_SHEET_X1 - QBM_SHEET_X0) * (QBM_SHEET_N - 1), i = Math.floor(u);
  if (i < 0 || i >= QBM_SHEET_N - 1) return 0;
  return h[i] + (h[i + 1] - h[i]) * (u - i);
}

function qbmOnSplash(x, f) {
  const W = QuebramarWorld;
  if (f >= 0.5 && W.splashT <= 0) { qbmSfx('qbmSpray', Math.min(0.8, 0.3 + f * 0.3)); W.splashT = 0.25; }
}

// sem cáusticas: o lençol é espuma rasa batida sobre granito (a renda de espuma do lençol é a textura dele), e as duas
// redes coladas em 'lighter' custavam 0,25 ms nos quadros da onda (segunda checagem, 17/11)
const QBM_FILM = 0.5;   // pedra molhada: o reflexo fraco no chão inteiro (sai enquanto o lençol cobre o chão)
function qbmMakeWater() {
  if (typeof Espelho === 'undefined') return null;
  return Espelho.make({
    x0: -1400, x1: 1400, cells: 96, y: 0, tension: 0.03, damp: 0.985, deep: 22, near: 300, film: QBM_FILM,
    depthAt: x => qbmSheetAt(QuebramarWorld, x), caustics: 0, rays: 0, key: 'qbm', seed: QBM_SEED + 3,
    palette: QBM_WATER, onSplash: qbmOnSplash,
  });
}

// ---------- construção ----------
function qbmBuildBuoy(W) {
  const L = QBM_LAMPS[0], ax = L.x + QBM_BUOY_DX, ay = -L.h + QBM_BUOY_DY;
  const rope = typeof PhysRope !== 'undefined' ? new PhysRope(5, QBM_BUOY_LEN, { grav: 1500, damp: 0.992, floor: 1e7 }) : null;
  if (rope) rope.reset(ax, ay);
  W.buoy = { rope, anchor: [ax, ay] };
}

// recomeça o mundo inteiro a partir da semente (começo de cada partida e carregamento do arquivo)
function qbmWorldReset() {
  const W = QuebramarWorld;
  W.rr = rng(QBM_SEED); W.t = 0; W.ct = 0; W.ruled = false;
  W.toNext = QBM_CYC.first; W.since = Infinity; W.front = null; W.n = 0; W.coast = null; W.ruleT = -1; W.waveT = Infinity;
  W.sheet = new Float32Array(QBM_SHEET_N); W.spill = 0; W.sheetOn = 0; W.dryT = -1;
  W.parts = []; W.veils = []; W.scars = [];
  W.swellZ = Array.from({ length: QBM_SWELLS }, (_, j) => j / QBM_SWELLS);
  W.pud = QBM_PUDDLES.map(() => ({ fill: 1, rip: 0 }));
  W.ebb = 0; W.surge = 0;
  W.boats = QBM_BOATS.map(() => ({ y: 0, vy: 0, a: 0, va: 0 }));
  W.slip = { n: 0, u: 0, v: 0 };
  W.big = null; W.bigFront = null;
  W.splashT = 0; W.sprayT = 0;
  W.warnDrawn = 0;
  qbmBuildBuoy(W);
  if (W.agua) W.agua.reset(); else W.agua = qbmMakeWater();
  if (typeof Molhado !== 'undefined') { Molhado.reset(); Molhado.surface = W.agua; }
}

// ---------- relógio da onda ----------
// com a regra: o estado dela (G.M.ruleS). Sem regra: o relógio de enfeite, com os mesmos números, contando a luta.
// No fim do round (KO ou tempo) a regra para de contar (sim.js só a roda na luta): o que estava no meio do caminho
// não pode congelar no chão. Aí o mundo continua sozinho a partir do último estado dela (W.coast), com as mesmas contas
// do tick da regra, só no desenho (a regra não acerta mais ninguém). Na cinemática do supremo e no super flash a regra
// também para, mas volta de onde parou: ali a frente desenhada espera com ela (é sempre onde ela acerta), e só a parede
// d'água, que não acerta ninguém, continua desmanchando no tempo do mundo (W.waveT, quadros desde a quebra).
function qbmClock(W, G) {
  const M = G && G.M, S = M && M.ruleId === QBM_RULE ? M.ruleS : null;
  W.ruled = !!S;
  if (S) {
    const over = M.phase === 'ko' || M.phase === 'timeup';
    if (!over || S.t !== W.ruleT) { W.coast = null; W.ruleT = S.t; qbmReadRule(W, S); return; }
    const C = W.coast || (W.coast = { t: S.t, next: S.next, front: S.front, n: S.n });
    C.t++;
    if (C.t === C.next) { C.front = QBM_CYC.from; C.n++; C.next += QBM_CYC.every; qbmOnBreak(W, G); }
    if (C.front !== null) { C.front = Math.min(QBM_CYC.to, C.front + QBM_CYC.speed * DT); if (C.front >= QBM_CYC.to) C.front = null; }
    qbmReadRule(W, C);
    return;
  }
  W.coast = null;
  if (!M || M.phase === 'fight') W.ct++;
  const C = QBM_CYC, ct = W.ct;
  W.front = null;
  if (ct < C.first) { W.toNext = C.first - ct; W.since = Infinity; W.n = 0; return; }
  const k = Math.floor((ct - C.first) / C.every), last = C.first + k * C.every;
  W.since = ct - last; W.toNext = last + C.every - ct; W.n = k + 1;
}

function qbmReadRule(W, S) {
  W.toNext = S.next - S.t; W.since = S.n > 0 ? S.t - (S.next - QBM_CYC.every) : Infinity; W.front = S.front; W.n = S.n;
}

const qbmWarnOn = W => W.toNext > 0 && W.toNext <= QBM_CYC.warn;
// 0 → 1 nos dois segundos do aviso (a parede d'água subindo)
const qbmRise = W => (qbmWarnOn(W) ? 1 - W.toNext / QBM_CYC.warn : 0);

// forma da parede d'água na camada QBM_P.wave, em três tempos: subir (r, no aviso), quebrar (c, até o impacto) e
// desmanchar (f, depois). Com a regra ela sobe bem acima das cabeças; no enfeite mal passa dos tetrápodes
const QBM_WAVE_H = { rule: 420, decor: 200 };
function qbmWaveShape(W) {
  let r = qbmRise(W), c = 0, f = 0;
  const s = W.waveT;
  if (s < QBM_WAVE_LIFE) { r = 1; c = clamp(s / (QBM_IMPACT + 4), 0, 1); f = clamp((s - QBM_IMPACT) / 60, 0, 1); }
  if (r <= 0 || f >= 1) return null;
  const e = 1 - (1 - r) * (1 - r), H = (W.ruled ? QBM_WAVE_H.rule : QBM_WAVE_H.decor) * (0.1 + 0.9 * e) * (1 - 0.85 * f);
  return { r, c, f, H, xc: -660 + 240 * e + 80 * c, since: s };
}

// a onda do KO: mais larga e mais alta que tudo (camada QBM_P.big)
function qbmBigShape(W) {
  const B = W.big;
  if (!B) return null;
  const u = clamp(B.t / QBM_BIG_RISE, 0, 1), c = clamp((B.t - QBM_BIG_RISE) / 0.35, 0, 1), f = clamp((B.t - QBM_BIG_RISE - 0.2) / 1.6, 0, 1);
  if (f >= 1) return null;
  const e = u * u * (3 - 2 * u);
  return { r: u, c, f, H: 490 * (0.15 + 0.85 * e) * (1 - 0.9 * f), xc: -760 + 560 * e + 260 * c, t: B.t };
}

// ---------- partículas ----------
// kind 0 gota, 1 névoa, 2 lasca de pedra, 3 reboco; p = camada (1 = plano da luta)
function qbmPart(W, kind, p, x, y, vx, vy, s, life) {
  W.parts.push({ kind, p, x, y, vx, vy, s, life, age: 0, rot: W.rr() * TAU, w: (W.rr() - 0.5) * 12 });
  while (W.parts.length > QBM_MAX_PARTS) W.parts.shift();
}

function qbmSpray(W, p, x, y, n, sp, dir, spread, mist) {
  const rr = W.rr;
  for (let i = 0; i < n; i++) {
    const a = (dir + (rr() - 0.5) * spread) * Math.PI / 180, v = sp * (0.45 + 0.55 * rr());
    qbmPart(W, 0, p, x + (rr() - 0.5) * 40, y, Math.cos(a) * v, Math.sin(a) * v, 2 + rr() * 4, 0.7 + rr() * 0.6);
  }
  for (let i = 0; i < (mist || 0); i++) qbmPart(W, 1, p, x + (rr() - 0.5) * 120, y - rr() * 60, (rr() - 0.2) * 90, -40 - rr() * 60, 40 + rr() * 50, 1.6 + rr());
}

function qbmStepParts(W, dt) {
  const L = W.parts;
  for (let i = L.length - 1; i >= 0; i--) {
    const q = L[i];
    q.age += dt;
    if (q.age >= q.life) { L.splice(i, 1); continue; }
    if (q.kind === 1) { q.vx *= 1 - dt * 0.6; q.vy *= 1 - dt * 0.8; q.s += dt * 30; }
    else q.vy += (q.kind === 0 ? 1500 : 2000) * dt;
    q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.w * dt;
    // lascas e reboco quicam uma vez no chão da luta e assentam
    if (q.kind >= 2 && q.p === 1 && q.y > 0 && q.vy > 0) { q.y = 0; q.vy *= -0.3; q.vx *= 0.5; q.w *= 0.5; if (q.vy > -40) { q.vy = 0; q.vx = 0; q.w = 0; } }
  }
}

// ---------- lençol ----------
const qbmFronts = W => [W.front, W.bigFront].filter(f => f !== null);

function qbmStepSheet(W, dt) {
  const h = W.sheet, n = QBM_SHEET_N, S = QBM_SHEET, dx = (QBM_SHEET_X1 - QBM_SHEET_X0) / (n - 1);
  // as duas frentes enchem (a da onda e a da onda do KO, que podem cruzar o chão ao mesmo tempo)
  const k = Math.min(1, S.rise * dt);
  for (const front of qbmFronts(W)) {
    for (let i = 0; i < n; i++) {
      const x = QBM_SHEET_X0 + i * dx;
      if (x >= front) break;
      const target = front - x < S.lip ? S.crest : S.fill;   // a borda da frente é mais alta
      h[i] += (target - h[i]) * k;
    }
  }
  // corre para o porto (advecção para a direita, contra o vento) e escoa pelas juntas
  const c = clamp(S.flow * dt / dx, 0, 0.9), keep = Math.exp(-S.drain * dt);
  W.spill = h[n - 1] * c;
  for (let i = n - 1; i > 0; i--) h[i] -= (h[i] - h[i - 1]) * c;
  h[0] *= 1 - c;
  for (let i = 0; i < n; i++) { h[i] *= keep; if (h[i] < 0.003) h[i] = 0; }
}

function qbmSheetMax(W) { let m = 0; for (const v of W.sheet) if (v > m) m = v; return m; }

// ---------- mar, poças, barcos, tetrápode e boia ----------
// as ondulações chegam aos tetrápodes (uma batida a cada QBM_SWELL_T / QBM_SWELLS s); no aviso e na onda, o mar recua
function qbmStepSwells(W, dt) {
  const calm = qbmRise(W) > 0 || W.waveT < QBM_WAVE_LIFE || !!W.big;
  for (let j = 0; j < QBM_SWELLS; j++) {
    const z = qbmFrac(W.t / QBM_SWELL_T + j / QBM_SWELLS);
    if (z < W.swellZ[j] && !calm) qbmSwellHit(W, j);
    W.swellZ[j] = z;
  }
  void dt;
}

function qbmSwellHit(W, j) {
  const rr = W.rr, x = -620 - rr() * 520;
  qbmSpray(W, QBM_P.tetra, x, -200 - rr() * 60, 6 + (j % 3) * 2, 520 + rr() * 260, -80 + (rr() - 0.5) * 30, 50, 1);
  for (const p of W.pud) p.rip = Math.max(p.rip, 0.35);
  if (W.sprayT <= 0) { qbmSfx('qbmSpray', 0.22 + rr() * 0.12); W.sprayT = 0.8; }
}

function qbmStepPuddles(W, dt) {
  // a água das poças recua no aviso (só com a regra: sem ela, nada avisa na faixa da luta) e volta cheia depois do lençol
  const ebb = W.ruled ? qbmRise(W) : 0, wet = qbmSheetMax(W);
  W.pud.forEach((p, i) => {
    const target = ebb > 0 ? 1 - 0.75 * ebb : 1 + 0.25 * Math.min(1, qbmSheetAt(W, QBM_PUDDLES[i][0]) * 3);
    p.fill += (target - p.fill) * Math.min(1, dt * (ebb > 0 ? 3 : 5));
    p.rip *= Math.exp(-dt * 1.6);
    if (wet > 0.05) p.rip = Math.max(p.rip, 0.25);
  });
  // o mar recuado (ondulações afundadas, barcos baixos) fica assim enquanto a água está na onda em pé, até ela desmanchar
  // (terceira checagem, 17/11: antes ele voltava 4 quadros depois da quebra e as ondulações reapareciam no mar atrás da
  // parede d'água, o que também custava os traços delas nos quadros mais caros)
  const held = W.waveT < QBM_IMPACT + QBM_EBB_HOLD ? 1 : 0;
  W.ebb += ((qbmRise(W) > 0 ? qbmRise(W) : held) - W.ebb) * Math.min(1, dt * 4);
}

function qbmTremble(W, x, amt) {
  QBM_PUDDLES.forEach(([px], i) => { const k = clamp(1 - Math.abs(px - x) / 700, 0, 1); W.pud[i].rip = Math.max(W.pud[i].rip, amt * k); });
}

// barco: mola de altura e de giro, puxada pela ondulação do porto e pela ressaca
function qbmStepBoats(W, dt) {
  const w = TAU * 0.55;
  W.surge *= Math.exp(-dt * 0.5);
  W.boats.forEach((b, i) => {
    const B = QBM_BOATS[i], drive = Math.sin(W.t * 0.9 + B.ph) * (3 + 14 * W.surge);
    b.vy += (-w * w * b.y - 2 * 0.25 * w * b.vy + drive * 8) * dt; b.y += b.vy * dt;
    b.va += (-w * w * b.a - 2 * 0.3 * w * b.va + Math.cos(W.t * 0.7 + B.ph) * (0.03 + 0.2 * W.surge)) * dt; b.a += b.va * dt;
  });
}

function qbmKickBoats(W, amt) {
  W.surge = Math.min(2, W.surge + amt);
  W.boats.forEach((b, i) => { b.vy -= (40 + i * 12) * amt; b.va += (i % 2 ? 0.3 : -0.3) * amt; });
}

function qbmStepSlip(W, dt) {
  const s = W.slip, w = TAU * 2.2;
  s.v += (-w * w * (s.u - s.n) - 2 * 0.35 * w * s.v) * dt;
  s.u += s.v * dt;
}

function qbmStepBuoy(W) {
  const B = W.buoy;
  if (!B.rope) return;
  B.rope.step(B.anchor, null, true);
}

function qbmKickBuoy(W, power) {
  const B = W.buoy;
  if (!B.rope) return;
  const P = B.rope.pts[B.rope.n - 1];
  B.rope.kick(P[0], P[1], power, -power * 0.2, 200);
}

// ---------- a onda ----------
function qbmOnWarn(W) {
  qbmSfx('qbmEbb', W.ruled ? 0.8 : 0.45);
  qbmSfx('qbmHorn', W.ruled ? 0.7 : 0.4);
}

function qbmOnBreak(W, G) {
  W.lastBreak = W.n;
  if (W.ruled) { W.sheetOn = 1; qbmSfx('qbmSheet', 0.8); }
  void G;
}

// o lábio bate nos tetrápodes: explosão branca, névoa, onda de choque no mundo e a boia sacudida
function qbmImpact(W) {
  const big = W.ruled, p = QBM_P.tetra, rr = W.rr;
  qbmSpray(W, p, -760, -300, big ? 30 : 16, big ? 1300 : 900, -80, 70, big ? 6 : 4);
  qbmSpray(W, p, -420, -240, big ? 14 : 8, 900, -60, 60, 2);
  qbmSfx('qbmBreak', big ? 1 : 0.55);
  qbmKickBuoy(W, big ? 260 : 120);
  // o pós do Kairos fica ligado enquanto houver efeito vivo, e ligado ele custa o mesmo qualquer que seja o tamanho
  // (medido: ~1 ms a mais no quadro e ~0,4 ms a mais no fundo de qualquer cenário, o Templo Nevado também). Por isso o
  // baque é curto: 0,35 s, o tempo do estouro, e não 0,6 s, que o levava para dentro do lençol
  if (typeof Kairos !== 'undefined') {
    Kairos.wave(-900, big ? -260 : -420, { amp: big ? 26 : 12, r: big ? 640 : 420, life: 0.35 });
    if (big) Kairos.light(-860, -320, [236, 248, 255], 520, 0.35, 0.45);
  }
  void rr;
}

function qbmStartBig(W) {
  if (W.big) return;
  W.big = { t: 0, hit: false };
  qbmSfx('qbmBig', 1);
}

function qbmStepBig(W, dt) {
  const B = W.big;
  if (B) {
    B.t += dt;
    if (!B.hit && B.t >= QBM_BIG_RISE) {
      B.hit = true; W.bigFront = QBM_CYC.from;
      qbmSpray(W, QBM_P.tetra, -900, -380, 34, 1500, -75, 80, 8);
      qbmSpray(W, QBM_P.tetra, 200, -420, 20, 1200, -95, 70, 6);
      qbmKickBoats(W, 1.6); qbmKickBuoy(W, 320);
      if (typeof Kairos !== 'undefined') Kairos.wave(-200, -380, { amp: 34, r: 900, life: 0.9 });
    }
    if (B.t >= QBM_BIG_LIFE) W.big = null;
  }
  if (W.bigFront !== null) {
    W.bigFront += QBM_CYC.speed * dt;
    if (W.bigFront >= QBM_CYC.to) W.bigFront = null;
  }
}

// ---------- passo ----------
function qbmWorldStep(dt, G) {
  const W = QuebramarWorld, A = W.agua;
  if (A && typeof Alvorada !== 'undefined') {
    const k = Alvorada.smooth(G);
    A.k = k; A.light = Alvorada.tint(k);
  }
  if (typeof Molhado !== 'undefined') Molhado.surface = A;
  if (G && G.M && G.M.hitstop > 0) { if (A) A.step(dt, G); if (typeof Molhado !== 'undefined') Molhado.step(dt, G); return; }
  W.t += dt; W.splashT -= dt; W.sprayT -= dt;
  const prevTo = W.toNext, prevSince = W.waveT, prevRule = W.since;
  qbmClock(W, G);
  // quadros desde a quebra, no tempo do mundo: anda com a regra e continua quando ela pausa (cinemática, super flash)
  W.waveT = W.since === Infinity ? Infinity : W.since < prevRule || W.waveT === Infinity ? W.since : W.waveT + 1;
  if (!W.ruled) {
    if (prevTo > QBM_CYC.warn && W.toNext <= QBM_CYC.warn) qbmOnWarn(W);
    if (W.since < prevRule) qbmOnBreak(W, G);
  }
  if (prevTo > QBM_RISE_SFX && W.toNext <= QBM_RISE_SFX) qbmSfx('qbmRise', W.ruled ? 0.9 : 0.5);
  if (prevSince < QBM_IMPACT && W.waveT >= QBM_IMPACT) qbmImpact(W);
  if (prevSince < QBM_SURGE_AT && W.waveT >= QBM_SURGE_AT) qbmKickBoats(W, W.ruled ? 1 : 0.5);
  qbmStepSheet(W, dt);
  qbmStepSwells(W, dt);
  qbmStepParts(W, dt);
  qbmStepPuddles(W, dt);
  qbmStepBoats(W, dt);
  qbmStepSlip(W, dt);
  qbmStepBuoy(W);
  qbmStepBig(W, dt);
  for (let i = W.veils.length - 1; i >= 0; i--) if ((W.veils[i].age += dt) > 0.9) W.veils.splice(i, 1);
  if (A) A.step(dt, G);
  if (typeof Molhado !== 'undefined') Molhado.step(dt, G);
}

// ---------- reações ----------
function qbmBigHit(W, x) {
  const rr = W.rr;
  for (let i = 0; i < 7; i++) qbmPart(W, 2, 1, x + (rr() - 0.5) * 40, -4, (rr() - 0.5) * 520, -260 - rr() * 380, 2 + rr() * 3, 1.6);
  qbmTremble(W, x, 1);
  qbmSfx('qbmStone', 0.6);
  if (typeof Kairos !== 'undefined') Kairos.debris(QBM_STONE, x, -6, 5, { dir: -90, spread: 110, speed: 420, size: 6, life: 1.6, colors: [0x9a958a, 0x7c776e, 0xb2ac9f] });
}

// parede: do lado do mar um tetrápode escorrega; do lado da terra a base do farol solta reboco
function qbmWall(W, s, y) {
  const rr = W.rr, face = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) * s, h = clamp(y || -120, -300, -30);
  qbmTremble(W, face, 0.8);
  if (s < 0) {
    if (W.slip.n < QBM_SLIP_MAX) W.slip.n++;
    W.slip.v += 2.5;
    for (let i = 0; i < 8; i++) qbmPart(W, 2, 1, face + 20 + rr() * 60, -40 - rr() * 120, 80 + rr() * 260, -200 - rr() * 260, 3 + rr() * 5, 1.4);
    qbmSfx('qbmTetra', 0.9);
    return;
  }
  W.scars.push({ y: h - 40 + (rr() - 0.5) * 50, r: 26 + rr() * 22, seed: (rr() * 1000) | 0 });
  while (W.scars.length > QBM_MAX_SCARS) W.scars.shift();
  for (let i = 0; i < 12; i++) qbmPart(W, 3, 1, face - 8 - rr() * 30, h - 60 + (rr() - 0.5) * 80, -60 - rr() * 240, -120 - rr() * 200, 2.5 + rr() * 4, 1.6);
  qbmSfx('qbmStone', 0.8);
}

// a onda acertou um lutador (pvvBreakHit): respingo nele e na água, pano encharcado
function qbmWaveHit(W, e, G) {
  const F = G && G.M && G.M.fighters ? G.M.fighters[e.slot] : null, x = F ? F.x : e.x || 0, block = !!e.block;
  if (W.agua) W.agua.splash(x, block ? 0.7 : 1.25, { slot: e.slot, wide: 1.6, dir: 1, force: true });
  if (typeof Molhado !== 'undefined') Molhado.wet(e.slot, block ? 0.7 : 1);
  W.veils.push({ x, age: 0, block });
  while (W.veils.length > QBM_MAX_VEILS) W.veils.shift();
  qbmSpray(W, 1, x - 20, -30, block ? 6 : 12, block ? 500 : 800, -70, 70, 0);
  qbmSfx('qbmHit', block ? 0.55 : 1);
}

function qbmWorldEvent(e, G) {
  const W = QuebramarWorld;
  if (W.agua) W.agua.onEvent(e, G);
  const ruled = !!(G && G.M && G.M.ruleId === QBM_RULE && G.M.ruleS);
  switch (e.type) {
    case 'hit':
      if (e.ko) { qbmBigHit(W, e.px || 0); qbmStartBig(W); }
      else if ((e.big || 0) >= 2) qbmBigHit(W, e.px || 0);
      break;
    case 'cineFinal': qbmBigHit(W, e.px || 0); qbmStartBig(W); break;
    case 'wallBounce': qbmWall(W, e.side || 1, e.y); break;
    case 'groundBounce': case 'koLand': case 'knockdown': qbmTremble(W, e.x || 0, 0.9); break;
    case 'roundStart': W.ct = 0; break;
    case 'pvvBreakWarn': if (ruled) { W.ruled = true; qbmOnWarn(W); } break;
    case 'pvvBreak': if (ruled) { W.ruled = true; qbmOnBreak(W, G); } break;
    case 'pvvBreakHit': qbmWaveHit(W, e, G); break;
    default: break;
  }
}

// impressão digital do estado (testes: reset devolve o começo; hitstop não mexe em nada)
function qbmFingerprint() {
  const W = QuebramarWorld, r = v => (Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : String(v));
  return JSON.stringify({
    t: r(W.t), ct: W.ct, to: W.toNext, since: r(W.since), wt: r(W.waveT), front: W.front === null ? null : r(W.front), n: W.n,
    sheet: Array.from(W.sheet, r), parts: W.parts.map(q => [q.kind, r(q.x), r(q.y), r(q.vy), r(q.age)]),
    pud: W.pud.map(p => [r(p.fill), r(p.rip)]), ebb: r(W.ebb), surge: r(W.surge),
    boats: W.boats.map(b => [r(b.y), r(b.a)]), slip: [W.slip.n, r(W.slip.u)], scars: W.scars.map(s => [r(s.y), r(s.r)]),
    veils: W.veils.map(v => [r(v.x), r(v.age)]), big: W.big ? [r(W.big.t), W.big.hit] : null, bigFront: W.bigFront === null ? null : r(W.bigFront),
    buoy: W.buoy.rope ? W.buoy.rope.pts.map(p => [r(p[0]), r(p[1])]) : null,
  });
}

qbmWorldReset();
