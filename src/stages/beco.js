// Beco do Pacto: rua inglesa antiga ao anoitecer, sob neblina e chuva fina. Lampiões a gás balançam com os baques, poças
// ondulam, a neblina se abre nos lutadores e uma fenda infernal racha o chão até abrir no KO e no final do supremo.
// Física e desenho em beco-phys.js, beco-art.js e beco-draw.js. Tudo é apresentação: a simulação não vê nada daqui.
'use strict';

const BECO_BIG_KICK = { 0: 70, 1: 145, 2: 270 };   // força no lampião por tamanho do golpe
const BECO_KO_KICK = 400;
const BECO_CRACK = { hit1: 0.012, hit2: 0.035, bounce: 0.05, wall: 0.03, cine: 0.012, super: 0.05 };
const BECO_BRICK_COLORS = [0x8c4f3e, 0x77402f, 0xa0634c, 0x5d3328];
const BECO_RIFT_LIGHT = [255, 44, 22];
const BECO_MIN_CRACK_ON_OPEN = 0.45;

if (typeof Kairos !== 'undefined') {
  // tijolo lascado, com um canto comido: lê como tijolo mesmo girando
  Kairos.defineKind('becoBrick', T => {
    const s = new T.Shape();
    s.moveTo(-0.8, -0.32); s.lineTo(0.5, -0.32); s.lineTo(0.8, -0.1); s.lineTo(0.72, 0.32); s.lineTo(-0.34, 0.32); s.lineTo(-0.46, 0.14); s.lineTo(-0.8, 0.2);
    s.closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.46, bevelEnabled: false });
  });
}

function becoSplash(x, n, speed) {
  if (typeof Kairos !== 'undefined') Kairos.debris('drop', x, -4, n, { speed, spread: 110, size: 5, color: 0xcfd2da, life: 0.7, vz: 120 });
}

function becoSound(name, vol) { if (typeof Sound !== 'undefined') Sound.sfx(name, vol); }

// um baque na arena: balança, sopra e empurra tudo em volta, na força dada
function becoImpact(x, y, power) {
  becoKickLamps(x, power);
  becoKickFog(x, y, power * 2.2);
  becoKickPapers(x, y, power * 1.3);
}

// o instante em que o inferno aparece: abre a fenda, apaga os lampiões e sobe a luz vermelha
function becoOpenRift(x) {
  Beco.open = 1;
  Beco.openX = clamp(x, -780, 780);
  Beco.crack = Math.max(Beco.crack, BECO_MIN_CRACK_ON_OPEN);
  Beco.pendingBlood = true;
  for (const L of Beco.lamps) L.dim = 1;
  becoImpact(x, -60, BECO_KO_KICK);
  for (const s of [0, 1]) Beco.flapV[s] += 8;
  becoEmit(30, true);
  for (let i = 0; i < BECO_HANDS_ON_OPEN; i++) becoSpawnHand(Beco.openX + (Math.random() * 2 - 1) * 480, 14 + Math.random() * 30, true);
  becoSound('thunderFar', 0.9);
  if (typeof Kairos === 'undefined') return;
  Kairos.wave(Beco.openX, -8, { amp: 36, r: 860, life: 0.9 });
  Kairos.light(Beco.openX, 10, BECO_RIFT_LIGHT, 640, 1.4, 0.6);
  Kairos.debris('becoBrick', Beco.openX, -6, 18, { dir: -90, spread: 110, speed: 1050, size: 17, colors: BECO_BRICK_COLORS, life: 2.4, z: 140, vz: 520 });
}

function becoOnHit(e, x, y) {
  if (e.ko) { becoOpenRift(x); return; }
  const big = e.big || 0;
  becoImpact(x, y, BECO_BIG_KICK[big] || BECO_BIG_KICK[2]);
  if (big >= 1) { becoLampLight(x); becoAddCrack(big >= 2 ? BECO_CRACK.hit2 : BECO_CRACK.hit1); }
}

// queda no chão: onda na poça, respingo se molhou, tremor nos fios e mais uma rachadura
function becoOnFall(x, v, crack) {
  const k = clamp(v / 1400, 0.4, 1.5);
  if (becoRipple(x, 5 * k)) becoSplash(x, 7, 340 * k);
  becoImpact(x, -20, 150 * k);
  becoLampLight(x);
  becoAddCrack(crack);
}

function becoOnWall(e) {
  const side = e.side || 1, wall = (typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986) * side, y = Number.isFinite(e.y) ? e.y - 100 : -100;
  becoImpact(wall, y, 210);
  becoAddCrack(BECO_CRACK.wall);
  Beco.flapV[side > 0 ? 1 : 0] += 16;
  if (typeof Kairos !== 'undefined') Kairos.debris('becoBrick', wall, y, 7, { dir: side > 0 ? 180 : 0, spread: 80, speed: 560, size: 13, colors: BECO_BRICK_COLORS, life: 1.6 });
}

// supremo cujo final pede `semFenda: true` (o Recibo Trocado do Constantino termina em giz-ouro, não em vermelho).
// Só fora do KO: no KO a fenda abre como em qualquer luta no beco
function becoSemFenda(e) {
  const M = Beco.G && Beco.G.M, c = M && M.cine;
  const S = c && typeof CINE !== 'undefined' ? CINE[c.id] : null;
  return !e.ko && !!(S && S.final && S.final.semFenda);
}

function becoOnEvent(e, G) {
  Beco.ready();
  Beco.G = G || Beco.G;
  const x = Number.isFinite(e.px) ? e.px : Number.isFinite(e.x) ? e.x : 0;
  const y = Number.isFinite(e.py) ? e.py : Number.isFinite(e.y) ? e.y : -100;
  switch (e.type) {
    case 'hit': becoOnHit(e, x, y); break;
    case 'block': becoImpact(x, y, 55); break;
    case 'parry': becoImpact(x, y, 90); break;
    case 'guardBreak': becoImpact(x, y, 200); becoLampLight(x); becoAddCrack(BECO_CRACK.hit2); break;
    case 'land': { const v = e.v || 500; if (becoRipple(x, clamp(v / 500, 1.5, 5)) && v > 900) becoSplash(x, 4, 240); break; }
    case 'dash': becoRipple(x, 2); break;
    case 'knockdown': case 'groundBounce': becoOnFall(x, e.v || 900, BECO_CRACK.bounce); break;
    case 'koLand': becoOnFall(x, (e.v || 900) + 500, BECO_CRACK.bounce); break;
    case 'wallBounce': becoOnWall(e); break;
    case 'superFlash': for (const L of Beco.lamps) L.dim = Math.max(L.dim, 0.75); becoKickLamps(x, 110); becoAddCrack(BECO_CRACK.super); break;
    case 'cineHit': becoImpact(x, y, 120); becoAddCrack(BECO_CRACK.cine); break;
    case 'cineFinal': if (!becoSemFenda(e)) becoOpenRift(x); break;
    default: break;
  }
}

defineStage({
  id: 'beco', name: 'Beco do Pacto', glyph: '契',
  sky: [[34, 27, 36], [194, 190, 188]],
  ink: [112, 78, 68],   // tijolo: colore as pedras do Kairos
  weather: null,        // a chuva fina é desenhada no primeiro plano, sem relâmpago
  ownSky: true,         // o fundo em meia resolução já traz o céu: o céu padrão do Biombo ficaria escondido
  wind: -34,
  music: 'beco',
  art: becoArt,
  wall: becoWall,
  floor: becoFloor,
  front: becoFront,
  step: becoStep,
  onEvent: becoOnEvent,
  reset() { Beco.reset(); },
  // leitura para os testes e as capturas
  debug() {
    return {
      lamps: Beco.lamps.map(L => ({ i: L.i, x: L.x, y: L.y })),
      puddles: Beco.puddles.map(P => ({ x: P.x, rings: P.rings.length, energy: P.h.reduce((s, h, i) => s + h * h + P.v[i] * P.v[i], 0) })),
      crack: Beco.crack, open: Beco.open, hands: Beco.hands.length, embers: Beco.embers.length,
      fogGap: x => Beco.fog.reduce((m, q) => Math.min(m, Math.hypot(q.x - x, (q.y + q.dy + 90) * 0.7)), Infinity),
      paperSpeed: Beco.papers.reduce((s, p) => s + Math.hypot(p.vx, p.vy), 0) / Math.max(1, Beco.papers.length),
    };
  },
});

// ---------- música: lenta, pesada, tensa. Batida de coração, sino da igreja e o canto do Dies Irae no grave ----------
const BECO_BPM = 66;
const becoSemi = n => NOTE.D3 * Math.pow(2, n / 12);
const BECO_DIES = [3, 2, 3, 0, 2, -2, 0, 0];         // domínio público, gregoriano
const BECO_ANSWER = [0, 1, 0, -6, -5, -6, -7, -7];   // segunda menor e trítono
const BECO_BELL = [0.5, 1, 1.19, 1.5, 2, 2.51, 3.01]; // parciais desafinados de sino
const BECO_BELL_F = 196;

function becoSongBell(X, t, g, d) {
  BECO_BELL.forEach((m, i) => aTone(X, t, { f: BECO_BELL_F * m, a: 0.002, d: 4.6 / (1 + i * 0.45), peak: (g * 0.14) / (1 + i * 0.5), pan: -0.25 }, d));
}

// vento que sobe no fim da frase, quase uma voz
function becoSongWind(X, t, d) {
  aNoise(X, t, 3, { type: 'bandpass', f: 420, f1: 1500, ft: 2.2, q: 5, a: 1.1, peak: 0.1, d: 1.8, pan: 0.3 }, d);
}

function becoSongStep(X, t, i, bar, I, d) {
  const hot = I >= 2, barDur = (60 / BECO_BPM) * 4;
  if (i === 0 && bar % 4 === 0) Music.drone(t, barDur * 4, [NOTE.D2, NOTE.D2 * 1.06, NOTE.A2], hot ? 0.13 : 0.09);
  // coração: duas batidas juntas, depois silêncio
  if (i === 0) don(X, t, 0.95, true, d);
  if (i === 3) don(X, t, 0.5, false, d);
  if (hot && (i === 8 || i === 11)) don(X, t, i === 8 ? 0.7 : 0.4, false, d);
  if (hot && i % 4 === 2) ka(X, t, 0.22, d);
  if (i === 0 && bar % 2 === 0) becoSongBell(X, t, bar % 4 === 0 ? 1 : 0.6, d);
  if (i === 8 && bar % 4 === 3) becoSongWind(X, t, d);
  if (I >= 1 && i % 2 === 0 && bar % 4 !== 0) {
    const ph = SONGS.beco.melody[bar % SONGS.beco.melody.length];
    pluck(X, t, ph[i / 2], (hot ? 0.13 : 0.1), { dur: 1.2, bright: 0.35, pan: i % 4 ? 0.2 : -0.2, bend: i === 14 ? -1 : 0, dest: d });
  }
  // cordas em trêmulo quando alguém está para cair
  if (hot) aTone(X, t, { f: becoSemi(-12) * (bar % 2 ? 1.06 : 1), type: 'sawtooth', lp: 620, a: 0.01, d: 0.1, peak: 0.05, pan: i % 2 ? 0.3 : -0.3 }, d);
}

SONGS.beco = {
  bpm: BECO_BPM, root: NOTE.D2,
  drone: [NOTE.D2, NOTE.A2],
  bass: [], don: [], ka: [], kaHot: [],
  melody: [BECO_DIES.map(becoSemi), BECO_ANSWER.map(becoSemi), BECO_DIES.map(n => becoSemi(n - 12)), BECO_ANSWER.map(n => becoSemi(n + 12))],
  voice: becoSongStep,
};
