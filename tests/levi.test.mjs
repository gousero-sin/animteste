// Testes de Tiamara, a Voz do Leviatã: a Serpente (onde está, para onde vai, 300 por segundo, bate na ponta e volta, nunca
// para, sai de trás dela), cada regra com os números da ficha (Mordida 14 + 30 quadros, 90 × 420, 62; Arco a 1500 por
// segundo, 50; Rédea 520/120 por 3 s e recarga 60; Dorso 110 e 380, invulnerável 1 a 8; Chamar para Perto 50 quadros,
// 260 atrás, recarga 420; Cauda 200 para cada lado; Olhar de Cima 600 e 36; Queda no Dorso), a serpente ferida (300
// quadros, recusa, combos 20% mais fracos, volta por trás), os dez combos fluidos, o supremo O Leviatã Inteiro, round
// novo, espelho, determinismo nos dois lados, a regra igual nos dois slots, IA, uma partida em cada cenário novo com a
// regra ligada, os nomes de som/efeito/evento que ninguém confere e a vista 4.5.
// Rodar: node --test tests/levi.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadOcean, oceanFiles, OCEAN_IDS, OCEAN_RULES } from './ocean-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadOcean('levi');
const I = S.IN;
const C = S.CHARS.levi;

function match(p2 = 'storm', dist = 200, p1 = 'levi', opts = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 3, skipIntro: true }, opts));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;
// põe a serpente num ponto, indo para um lado (e mantém a velocidade de base)
function serp(A, x, dir = 1) { A.lvtX = x; A.lvtDir = dir; A.lvtV = 300; A.lvtReinT = 0; }
// aperta um golpe (bits) e segue n quadros
const press = (M, bits, n) => steps(M, n, i => (i === 0 ? bits : 0));

test('identidade: motor 4.5, kit completo, frases nos especiais, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Tiamara, a Voz do Leviatã');
  assert.equal(C.short, 'TIAMARA');
  assert.equal(C.glyph, '蛟');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 1030);
  assert.equal(C.stats.weight, 0.85);
  assert.equal(C.look.accent, '#7fd1c1');
  assert.equal(C.look.glowRGB, '190,240,230');
  assert.equal(C.look.cloth.filter(c => c.type === 'strip').length, 3, 'túnica e mangas: três tiras');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-levi-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /LVT_SERP_N = 24\b/, 'o Leviatã: corrente de 24 nós');
  assert.match(rig, /class LvtSerpent\b/);
  assert.match(rig, /LVT_SHELL_N = 7\b/, 'chocalho: 7 conchas');
  assert.match(rig, /new PhysRope\(LVT_TEETH_N,/, 'colar de dentes: corda');
  assert.match(rig, /LVT_TEETH_N = 8\b/);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-levi-motion.js', import.meta.url), 'utf8'), /defineMotion\('levi', \{/);
});

// ---------- a Serpente ----------
test('Serpente: começa atrás dela indo para o rival, anda 300 por segundo e atravessa o palco em 6 s', () => {
  const M = S.createMatch({ p1: 'levi', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  steps(M, 1);
  assert.equal(Math.sign(A.x - A.lvtX), Math.sign(B.x - A.x), 'atrás dela');
  assert.equal(A.lvtDir, Math.sign(B.x - A.x), 'indo para o rival');
  const x0 = A.lvtX;
  steps(M, 60);
  assert.ok(near(A.lvtX - x0, 300, 0.5), `andou ${A.lvtX - x0}`);
  // de ponta a ponta: 1800 a 300/s = 6 s
  serp(A, -900, 1);
  steps(M, 359);
  assert.ok(A.lvtX > 890 && A.lvtX <= 900, `em 6 s está em ${A.lvtX}`);
});

test('Serpente: bate na ponta e volta; nunca para (mínimo 120)', () => {
  const M = match('storm', 200), A = M.fighters[0];
  serp(A, 880, 1);
  const ev = steps(M, 10);
  assert.equal(A.lvtDir, -1, 'voltou');
  assert.ok(A.lvtX < 900 && A.lvtX > 820);
  assert.ok(ev.some(e => e.type === 'lvtTurn'));
  A.lvtV = 10;
  const x = A.lvtX;
  steps(M, 30);
  assert.ok(near(Math.abs(A.lvtX - x), 60, 0.6), `com velocidade 10 andou ${Math.abs(A.lvtX - x)} (mínimo 120/s)`);
});

// ---------- Mordida ----------
test('Mordida: a esteira avisa 14 quadros antes, a coluna sobe em lvtX (90 × 420), dá 62 e lança; fica 30 quadros exposta', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  serp(A, B.x - 20, 1); A.lvtV = 120;
  const ev = [];
  ev.push(...press(M, I.SPECIAL, 1));
  let warnAt = -1, hitAt = -1, x = 0;
  for (let i = 1; i < 60; i++) {
    const e = steps(M, 1);
    ev.push(...e);
    if (warnAt < 0 && e.some(q => q.type === 'lvtWarn')) { warnAt = i; x = e.find(q => q.type === 'lvtWarn').px; }
    if (hitAt < 0 && e.some(q => q.type === 'hit' && q.slot === 0)) hitAt = i;
  }
  assert.ok(warnAt > 0 && hitAt > 0);
  assert.equal(hitAt - warnAt, 14, 'a esteira ferve 14 quadros e ela sobe');
  const h = hits(ev)[0];
  assert.equal(h.dmg, 62);
  assert.equal(h.mv, 'lvtBite');
  assert.equal(B.st, 'juggle', 'lançou');
  assert.equal(PROJ_BOX('lvtBite', x).join(), [x - 45, -420, 90, 420].join());
  // exposta: 30 quadros depois da subida
  const M2 = match('storm', 400), A2 = M2.fighters[0];
  serp(A2, 0, 1);
  press(M2, I.SPECIAL, 9);
  assert.equal(A2.lvtUpK, 'bite');
  assert.equal(A2.lvtUpN, 44, '14 de aviso + 30 exposta');
  let n = 0;
  while (A2.lvtUpT > 0 && n < 99) { steps(M2, 1); n++; }
  assert.ok(n >= 42 && n <= 44, `fora d'água por ${n}`);
});
function PROJ_BOX(type, x) { return S.PROJ[type].box({ x, y: 0 }); }

test('Mordida: pega quem está em cima da serpente e erra quem está longe dela', () => {
  for (const [off, want] of [[0, true], [40, true], [130, false]]) {
    const M = match('storm', 300), [A, B] = M.fighters;
    serp(A, B.x - off, 1); A.lvtV = 120;
    // a serpente anda 120/s até a mordida sair (quadro 8): compensa
    A.lvtX -= 120 * 8 / 60;
    const ev = press(M, I.SPECIAL, 50);
    assert.equal(hits(ev).length > 0, want, `rival a ${off} da serpente`);
  }
});

// ---------- Arco ----------
test('Arco: salta de lvtX até a Tiamara a 1500 por segundo e dá 50 em quem está no caminho', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  serp(A, B.x + 300, -1);
  const ev = press(M, I.SPECIAL | I.RIGHT, 70);
  const pr = ev.find(e => e.type === 'proj' && e.ptype === 'lvtArc');
  assert.ok(pr, 'saltou');
  const h = hits(ev).find(e => e.mv === 'lvtArc');
  assert.ok(h && h.dmg === 50, 'acertou 50 no caminho');
  const sink = ev.find(e => e.type === 'lvtSink' && e.k === 'arc');
  assert.ok(sink && near(sink.px, A.x, 30), `terminou nela (${sink && sink.px} x ${A.x})`);
  // e volta por baixo d'água até onde estava: o Arco não muda a posição dela
  const home = ev.find(e => e.type === 'lvtHome');
  assert.ok(home && near(home.px, pr.px, 2), `voltou para onde estava (${home && home.px} x ${pr.px})`);
  // de longe demora mais: 600 de distância = 24 quadros
  const M2 = match('storm', 700), A2 = M2.fighters[0];
  serp(A2, A2.x + 600, -1);
  press(M2, I.SPECIAL | I.RIGHT, 11);
  assert.equal(A2.lvtUpK, 'arc');
  const d = Math.abs(A2.lvtUpX1 - A2.lvtUpX);
  assert.ok(d > 500);
  assert.equal(A2.lvtUpN, Math.round(d / 1500 * 60), 'dura a distância a 1500 por segundo');
});

// ---------- Rédea ----------
test('Rédea: sem direção inverte; → acelera para 520 por 3 s; ← freia para 120 por 3 s; recarga 60', () => {
  const run = (dir) => {
    const M = match('storm', 400), A = M.fighters[0];
    serp(A, 0, 1);
    const ev = steps(M, 12, i => (i === 0 ? I.SPECIAL | I.DOWN | dir : dir));
    return { M, A, ev };
  };
  const t = run(0);
  assert.equal(t.A.lvtDir, -1, 'inverteu');
  assert.ok(t.ev.some(e => e.type === 'lvtRein' && e.mode === 'turn'));
  const f = run(I.RIGHT);
  assert.equal(f.A.lvtV, 520);
  assert.equal(f.A.lvtDir, 1);
  steps(f.M, 178);
  assert.equal(f.A.lvtV, 300, 'depois de 3 s volta a 300');
  const s = run(I.LEFT);
  assert.equal(s.A.lvtV, 120);
  // recarga 60: logo depois, não sai de novo (nem vira Mordida)
  const ev = steps(t.M, 10, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(!ev.some(e => e.type === 'lvtRein'), 'em recarga');
  assert.ok(!ev.some(e => e.type === 'proj'), 'a recusa não vira Mordida');
  steps(t.M, 60);
  const ev2 = steps(t.M, 12, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev2.some(e => e.type === 'lvtRein'), 'depois da recarga sai');
});

// ---------- Dorso ----------
test('Dorso: com a serpente a 110 ou menos sobe 380 em cima dela, invulnerável de 1 a 8, e de lá usa o aéreo', () => {
  const M = match('storm', 400), A = M.fighters[0];
  serp(A, A.x + 100, 1); A.lvtV = 120;
  let top = 0, inv = 0;
  const ev = steps(M, 40, i => { top = Math.min(top, A.y); if (i >= 1 && i <= 8 && A.inv > 0) inv++; return i === 0 ? I.SPECIAL | I.UP : 0; });
  assert.ok(ev.some(e => e.type === 'lvtRide'), 'subiu no dorso');
  assert.ok(near(-top, 380, 25), `altura ${-top}`);
  assert.ok(inv >= 7, `invulnerável ${inv} quadros`);
  // lá em cima, o golpe aéreo sai
  const M2 = match('storm', 400), A2 = M2.fighters[0];
  serp(A2, A2.x, 1); A2.lvtV = 120;
  const ev2 = steps(M2, 30, i => (i === 0 ? I.SPECIAL | I.UP : i === 14 ? I.HEAVY : 0));
  assert.ok(ev2.some(e => e.type === 'move' && e.slot === 0 && e.id === 'JH'), 'golpe aéreo do alto');
  // longe: só o cajado sobe, ela não sai do chão
  const M3 = match('storm', 400), A3 = M3.fighters[0];
  serp(A3, A3.x - 300, -1);
  let top3 = 0;
  const ev3 = steps(M3, 30, i => { top3 = Math.min(top3, A3.y); return i === 0 ? I.SPECIAL | I.UP : 0; });
  assert.ok(!ev3.some(e => e.type === 'lvtRide'));
  assert.ok(top3 > -5, 'não subiu');
});

// ---------- Chamar para Perto ----------
test('Chamar para Perto: ela mergulha e reaparece 260 atrás da Tiamara 50 quadros depois; recarga 420', () => {
  const M = match('storm', 300), A = M.fighters[0];
  serp(A, 700, 1);
  const ev = press(M, I.SPECIAL | I.LEFT, 12);
  assert.ok(ev.some(e => e.type === 'lvtCall'));
  assert.ok(A.lvtDiveT > 0);
  const ev2 = steps(M, 50);
  const back = ev2.find(e => e.type === 'lvtBack');
  assert.ok(back, 'voltou');
  assert.ok(near(back.px, back.x - back.face * 260, 0.01), `${back.px} x ${back.x}`);
  assert.equal(C.moves.SB.cd, 420);
  const ev3 = press(M, I.SPECIAL | I.LEFT, 12);
  assert.ok(!ev3.some(e => e.type === 'lvtCall'), 'em recarga');
});

// ---------- serpente ferida ----------
// a serpente sobe na frente do rival e ele bate nela
// (a coluna sobe a 130 dele: a mordida erra; ele bate no corpo exposto depois da janela da mordida)
function woundSerpent() {
  const M = match('storm', 340), [A, B] = M.fighters;
  serp(A, B.x - 148, 1); A.lvtV = 120;
  const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL : 0), i => (i === 26 ? I.HEAVY | I.LEFT : 0));
  return { M, A, B, ev };
}
test('serpente ferida: acertada fora d\'água some por 300 quadros e avisa', () => {
  const { A, ev } = woundSerpent();
  const hurt = ev.find(e => e.type === 'lvtHurt');
  assert.ok(hurt, 'ferida');
  assert.ok(A.lvtHurtT > 250 && A.lvtHurtT <= 300);
  assert.equal(A.lvtUpT, 0, 'afundou');
  // embaixo d'água (só a esteira) ninguém a fere
  const M = match('storm', 340), [A2, B2] = M.fighters;
  serp(A2, B2.x - 90, 1); A2.lvtV = 120;
  const ev2 = steps(M, 40, 0, i => (i === 2 ? I.HEAVY | I.LEFT : 0));
  assert.ok(!ev2.some(e => e.type === 'lvtHurt'), 'sem subir, sem ferida');
});

test('recusa: com a serpente ferida os golpes de serpente não saem (SOZINHA); depois ela volta por trás da Tiamara', () => {
  const { M, A } = woundSerpent();
  steps(M, 60);
  let warned = 0;
  for (const bits of [I.SPECIAL, I.SPECIAL | I.RIGHT, I.SPECIAL | I.DOWN, I.SPECIAL | I.LEFT, I.HEAVY | I.DOWN]) {
    const ev = press(M, bits, 30);
    assert.ok(!ev.some(e => e.type === 'proj' || e.type === 'lvtRein' || e.type === 'lvtCall'), `saiu com ${bits}`);
    warned += ev.filter(e => e.type === 'lvtNo' && e.why === 'hurt').length;
  }
  assert.ok(warned >= 4, `avisou SOZINHA ${warned} vezes`);
  // sem apertar nada, nada de aviso
  assert.ok(!steps(M, 30).some(e => e.type === 'lvtNo'), 'aviso só no toque');
  assert.ok(A.lvtHurtT > 0);
  const ev = steps(M, A.lvtHurtT + 1);
  const ret = ev.find(e => e.type === 'lvtReturn');
  assert.ok(ret, 'voltou');
  assert.equal(Math.sign(A.x - A.lvtX), A.face, 'atrás dela');
  assert.equal(A.lvtDir, A.face, 'indo para o rival');
  const ev2 = press(M, I.SPECIAL, 30);
  assert.ok(ev2.some(e => e.type === 'proj' && e.ptype === 'lvtBite'), 'voltou a morder');
});

test('serpente ferida: os combos fluidos saem só de cajado, com os mesmos acertos e 20% menos dano', () => {
  const lc = (hurt) => {
    const M = match('monk', 100), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    if (hurt) A.lvtHurtT = 299;
    const ev = steps(M, 120, i => (i % 6 === 0 && i < 48 ? I.LIGHT : 0));
    return hits(ev).filter(e => e.mv === 'LC');
  };
  const a = lc(false), b = lc(true);
  assert.ok(a.length >= 3 && a.length === b.length, `${a.length} x ${b.length}`);
  const da = a.reduce((s, e) => s + e.dmg, 0), db = b.reduce((s, e) => s + e.dmg, 0);
  assert.ok(Math.abs(db / da - 0.8) < 0.05, `${db} / ${da}`);
});

test('Arco: na volta por baixo d\'água ela não aceita ordem (VOLTANDO) e ninguém a fere', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  serp(A, B.x + 300, -1);
  press(M, I.SPECIAL | I.RIGHT, 8);
  for (let i = 0; i < 80 && !(A.lvtHomeT > 0); i++) steps(M, 1);
  assert.ok(A.lvtHomeT > 6, `voltando (${A.lvtHomeT})`);
  const ev = press(M, I.SPECIAL, 6);
  assert.ok(!ev.some(e => e.type === 'proj'), 'não mordeu no meio da volta');
  assert.ok(ev.some(e => e.type === 'lvtNo' && e.why === 'home'));
  steps(M, 40);
  assert.equal(A.lvtHomeT, 0);
  assert.ok(press(M, I.SPECIAL, 12).some(e => e.type === 'proj' && e.ptype === 'lvtBite'), 'depois da volta obedece');
});

test('hurtbox desde o primeiro quadro que bate: golpe do rival na janela da Mordida é troca (os dois acertam)', () => {
  let trades = 0;
  for (let at = 14; at <= 24; at += 2) {
    // versão final: o Rōnin foi refeito (L1 com outro tempo); a Iara é o rival estável
    const M = S.createMatch({ p1: 'levi', p2: 'tide', seed: 3, skipIntro: true });
    const [A, B] = M.fighters; A.x = -400; B.x = 0; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
    let up = false, hurt = false, col = false;
    for (let i = 0; i < 60; i++) {
      A.lvtV = 120; if (!up) A.lvtX = B.x - 120;
      S.stepMatch(M, [i === 0 ? I.SPECIAL : 0, i === at ? I.LIGHT : 0]);
      for (const e of M.events) { if (e.type === 'proj' && e.ptype === 'lvtBite') up = true; if (e.type === 'lvtHurt') hurt = true; if (e.type === 'hit' && e.slot === 0) col = true; }
    }
    if (hurt && col) trades++;
  }
  assert.ok(trades >= 2, `trocas ${trades}`);
});

test('recusa: com a serpente fora d\'água, outra ordem não sai', () => {
  const M = match('storm', 400), A = M.fighters[0];
  serp(A, 0, 1);
  press(M, I.SPECIAL, 12);
  assert.equal(A.lvtUpK, 'bite');
  steps(M, 20);
  const ev = press(M, I.SPECIAL | I.RIGHT, 8);
  assert.ok(!ev.some(e => e.type === 'proj'));
  assert.ok(ev.some(e => e.type === 'lvtNo' && e.why === 'busy'));
});

// ---------- Cauda, Olhar de Cima, Queda no Dorso ----------
test('Cauda: varre 200 para cada lado do ponto da serpente, baixo, e quica', () => {
  for (const [off, want] of [[150, true], [-150, true], [270, false]]) {
    const M = match('storm', 500), [A, B] = M.fighters;
    serp(A, B.x - off, 1); A.lvtV = 120;
    A.lvtX -= 120 * 14 / 60;
    const ev = press(M, I.HEAVY | I.DOWN, 40);
    const h = hits(ev).find(e => e.mv === 'lvtTail');
    assert.equal(!!h, want, `rival a ${off} da serpente`);
    if (h) { assert.equal(h.h, 'low'); assert.ok(B.gb || B.st === 'juggle' || ev.some(e => e.type === 'groundBounce')); }
  }
});

test('Olhar de Cima: no ar, o jato vertical sobe de onde a serpente está (600 de altura, 36)', () => {
  const M = match('storm', 500), [A, B] = M.fighters;
  serp(A, B.x, 1); A.lvtV = 120;
  B.y = -380; B.vy = -200;
  const ev = steps(M, 40, i => (i === 0 ? I.UP : i === 8 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'lvtSpit'));
  const box = S.PROJ.lvtSpit.box({ x: 0, y: 0 });
  assert.equal(box[1], -600);
  const h = hits(ev).find(e => e.mv === 'lvtSpit');
  assert.ok(h && h.dmg === 36, 'acertou no alto');
});

test('Queda no Dorso: com a serpente embaixo quica nela, ganha outro pulo e a cabeça bate; sem ela, pisão', () => {
  const M = match('storm', 400), A = M.fighters[0];
  serp(A, A.x, 1); A.lvtV = 120;
  let ev = steps(M, 12, i => (i === 0 ? I.UP : 0));
  A.lvtX = A.x;
  ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  const b = ev.find(e => e.type === 'lvtBounce');
  assert.ok(b, 'quicou');
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'lvtHead'), 'a cabeça bateu');
  const M2 = match('storm', 400), A2 = M2.fighters[0];
  serp(A2, A2.x - 400, -1);
  steps(M2, 12, i => (i === 0 ? I.UP : 0));
  const ev2 = steps(M2, 40, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(!ev2.some(e => e.type === 'lvtBounce'), 'sem serpente não quica');
});

// ---------- combos ----------
test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; LCB e KCB terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'levi', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    }
    if (!seen || n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${seen ? n + ' acertos' : 'não saiu'}`);
    else if (d === 'B' && Math.sign(B.x - A.x) === x0) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'));
    assert.ok(mv.hits[mv.hits.length - 1].big >= 1, `${FIN[first]}: o último golpe pesa`);
  }
  assert.deepEqual(fails, []);
});

test('combos: a serpente vem por baixo e volta para o mesmo lugar (lvtX não muda no combo)', () => {
  const M = match('monk', 100), A = M.fighters[0];
  serp(A, -700, 1);
  let x = null, moved = false;
  for (let i = 0; i < 120; i++) {
    S.stepMatch(M, [i % 6 === 0 && i < 48 ? I.LIGHT : 0, 0]);
    if (A.mv === 'LC') { if (x === null) x = A.lvtX; else if (A.lvtX !== x) moved = true; }
  }
  assert.ok(x !== null, 'saiu o LC');
  assert.ok(!moved, 'lvtX parada no combo');
});

test('danos dentro das faixas: golpes de corpo 15% abaixo da tabela, combos fluidos na faixa', () => {
  const sum = id => C.moves[id].hits.reduce((s, h) => s + h.dmg, 0);
  for (const id of ['L1', 'LF', 'LD', 'LU', 'LB']) assert.ok(C.moves[id].hits[0].dmg >= 25 && C.moves[id].hits[0].dmg <= 34, id);
  for (const id of ['K', 'KF', 'KD', 'KU', 'KB']) assert.ok(C.moves[id].hits[0].dmg >= 39 && C.moves[id].hits[0].dmg <= 53, id);
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB']) assert.ok(sum(id) >= 110 && sum(id) <= 135, `${id} ${sum(id)}`);
  for (const id of ['KC', 'KCF', 'KCD', 'KCU', 'KCB']) assert.ok(sum(id) >= 125 && sum(id) <= 150, `${id} ${sum(id)}`);
});

// ---------- supremo ----------
test('supremo: barra cheia, cinemática completa, total 288 (com a abertura) e a serpente volta inteira 200 atrás dela', () => {
  const M = match('storm', 260), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100; A.lvtHurtT = 200;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 600; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  assert.ok(cine, 'houve cinemática');
  assert.equal(3000 - B.hp, 288, 'total da ficha, já com os 30 da abertura');
  const cd = S.CINE || null; void cd;
  const fin = ev.find(e => e.type === 'cineFinal');
  assert.ok(fin);
  for (const n of ['lvtXSing', 'lvtXSwell', 'lvtXHead', 'lvtXRing', 'lvtXDive', 'lvtXSpit']) assert.ok(ev.some(e => e.type === 'cinefx' && e.name === n), n);
  assert.equal(A.lvtHurtT, 0, 'curou a ferida');
  assert.ok(ev.some(e => e.type === 'lvtXHome'));
  const M2 = match('storm', 220);
  steps(M2, 40, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M2.cine, 'sem barra, nada');
});

// ---------- rounds, espelho, determinismo, IA ----------
test('round novo: a serpente volta atrás dela, inteira, na velocidade de base', () => {
  const M = S.createMatch({ p1: 'levi', p2: 'storm', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.round !== round && M.phase === 'intro') {
      round = M.round;
      S.stepMatch(M, [0, 0]);
      assert.equal(A.lvtHurtT, 0);
      assert.equal(A.lvtUpT, 0);
      assert.equal(A.lvtDiveT, 0);
      assert.equal(A.lvtV, 300);
      assert.equal(Math.sign(A.x - A.lvtX), A.face);
      checked++;
    }
  }
  assert.equal(checked, 1, 'não houve segundo round');
});

test('espelho: levi contra levi termina, sem estado cruzado', () => {
  const r = playMatch(S, { p1: 'levi', p2: 'levi', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(Math.abs(F.lvtX) <= 900 && F.lvtV >= 120);
});

test('determinismo: a mesma semente dá a mesma luta, com ela no slot 0 e no slot 1', () => {
  const a = playMatch(S, { p1: 'levi', p2: 'tide', seed: 21 }), b = playMatch(S, { p1: 'levi', p2: 'tide', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  const c = playMatch(S, { p1: 'monk', p2: 'levi', seed: 22 }), d = playMatch(S, { p1: 'monk', p2: 'levi', seed: 22 });
  assert.equal(c.frames, d.frames);
  assert.deepEqual(c.wins, d.wins);
});

test('a serpente é igual com ela no slot 0 ou no slot 1 (espelhada), inclusive a ferida', () => {
  const run = (slot) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'levi', p2: slot ? 'levi' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], m = slot ? -1 : 1;
    A.x = -170 * m; B.x = 170 * m; A.face = m; B.face = -m;
    S.stepMatch(M, [0, 0]);
    serp(A, 60 * m, m); A.lvtV = 120;
    const out = [];
    for (let i = 0; i < 120; i++) {
      const mine = i === 0 ? I.SPECIAL : i === 60 ? I.SPECIAL | I.DOWN : 0, foe = i === 20 ? I.HEAVY | (slot ? I.RIGHT : I.LEFT) : 0;
      S.stepMatch(M, slot ? [foe, mine] : [mine, foe]);
      out.push([Math.round(A.lvtX * m * 100) / 100, A.lvtDir * m, A.lvtUpT, A.lvtHurtT, M.events.filter(e => e.slot === slot && /^lvt/.test(e.type)).map(e => e.type).join()]);
    }
    return out;
  };
  assert.deepEqual(run(0), run(1));
});

test('a IA usa a mecânica: Mordida no ponto, Rédea para alinhar e acertos da serpente', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'levi', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type === 'hit' && e.slot === 0 ? 'hit:' + e.mv : e.type; if (/^(lvt|hit:)/.test(n) && (e.slot === 0 || e.type === 'proj')) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.lvtBite > 0, 'morde');
  assert.ok(seen['hit:lvtBite'] > 0, 'a mordida acerta');
  assert.ok(seen.lvtRein > 0, 'usa a Rédea');
  assert.ok((seen.lvtArc || 0) + (seen.lvtTail || 0) + (seen.lvtRide || 0) > 0, 'usa os outros');
});

test('uma partida inteira em cada cenário novo, com a regra ligada, sem erro e sem valor não finito', () => {
  for (const [k, rule] of OCEAN_RULES.entries()) {
    const M = S.createMatch({ p1: k % 2 ? 'monk' : 'levi', p2: k % 2 ? 'levi' : 'tide', seed: 30 + k, rule });
    assert.equal(M.ruleId, rule);
    const ai = [S.createAI(0, 'aggressive', 11 + k), S.createAI(1, 'chaotic', 17 + k)];
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
      if (f % 30 === 0) for (const F of M.fighters) for (const v of [F.x, F.y, F.vx, F.vy, F.hp, F.lvtX, F.lvtV].filter(q => q !== undefined)) assert.ok(Number.isFinite(v), `${rule} quadro ${f}`);
      f++;
    }
    assert.equal(M.phase, 'matchEnd', `${rule} terminou`);
  }
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['levi', 'levi-special', 'levi-plus', 'levi-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_FILES = fs.readdirSync(new URL('../src/fx/', import.meta.url)).filter(f => /^levi(-[a-z]+)?\.js$/.test(f));
const FX_SRC = FX_FILES.map(f => read(`src/fx/${f}`)).join('\n')
  + ['levi-rig', 'levi', 'levi-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-levi.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(lvt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of ['lvtTap', 'lvtRattle', 'lvtStaff', 'lvtWake', 'lvtWarn', 'lvtBite', 'lvtArc', 'lvtRein', 'lvtBack', 'lvtTail', 'lvtSpit', 'lvtHurt', 'lvtReturn', 'lvtAlone', 'lvtXSing', 'lvtXSwell', 'lvtXHead', 'lvtXRing', 'lvtXDive', 'lvtXSpit']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(lvt\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(lvt\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(lvt\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(lvt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.lvtWhole = {')), /'(lvtX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(lvt\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['lvtBite', 'lvtArc', 'lvtRide', 'lvtTail', 'lvtSpit', 'lvtHead']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  assert.ok(/Kairos\.defineKind\('lvtScale'/.test(FX_SRC), 'lasca própria do Kairos');
  const anims = uniq(read('src/fighters/draw-levi-motion.js'), /anim: '([\w.]+)'/g).concat(['lvtRise', 'lvtApex', 'lvtFall', 'lvtBrake', 'lvtAlert', 'lvtAlone']);
  for (const n of anims) assert.ok(C.anims[n] || C.poses[n], `animação/pose ${n}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/levi.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'G.M']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('lvt'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${OCEAN_IDS.filter(x => x !== 'levi').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...oceanFiles('levi'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'levi-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex && ex.serp) for (const q of ex.serp.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]) && Math.abs(q[0]) < 8000, `${label}: serpente ${q}`);
  if (ex && ex.teeth && ex.teeth.ready) for (const q of ex.teeth.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: colar`);
}

test('vista 4.5: perfil registrado e esqueleto (e serpente) finitos numa partida inteira', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.levi, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'levi', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0, up = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (M.fighters[0].lvtUpT > 0) up++;
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(up > 0, 'a serpente subiu na partida');
  // fora d'água, o corpo dela sobe de verdade: algum nó acima do chão durante a Mordida
  const M2 = K.createMatch({ p1: 'levi', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M2.fighters; F.x = -200; B.x = 200;
  const v = K.makeFighterView(F, 0);
  let peak = 0;
  for (let i = 0; i < 50; i++) { K.stepMatch(M2, [i === 1 ? K.IN.SPECIAL : 0, 0]); v.step(F, M2.hitstop > 0); if (v.extra && v.extra.serp) peak = Math.min(peak, ...v.extra.serp.pts.map(p => p[1])); }
  assert.ok(peak < -250, `a cabeça subiu até ${peak}`);
});

for (const id of ['H', 'HF', 'SN']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'levi', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.levi.moves[id], A = K.CHARS.levi.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf}: canal ${k}`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos (${actives})`);
  });
}
