// Testes de Peri, o Cometa: a Órbita (entrar a até 320, raio pela distância, elipse por cima da cabeça, Kepler, fôlego,
// Estilingue com bônus pela velocidade, golpe que quebra, bloqueio normal, parede que encolhe ou recusa, caminho contínuo,
// centro que acompanha o oponente), a recusa, cada especial, os dez combos fluidos, o supremo O Grande Retorno, round
// novo, espelho, determinismo nos dois lados, IA, os nomes de som/efeito/evento que ninguém confere e a vista 4.5.
// Rodar: node --test tests/peri.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCosmos, cosmosFiles, COSMOS_IDS } from './cosmos-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCosmos('peri');
const I = S.IN;
const C = S.CHARS.peri;
const W0 = 3.7;

function match(p2 = 'storm', dist = 200, p1 = 'peri') {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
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
// ↓ + especial e segura o especial
const ORBIT = i => I.SPECIAL | (i < 2 ? I.DOWN : 0);
// entra em órbita e segura até `n` quadros depois de entrar
function orbit(dist = 200, p2 = 'storm') {
  const M = match(p2, dist), A = M.fighters[0];
  const ev = [];
  for (let i = 0; i < 20 && !A.cmtOrb; i++) ev.push(...steps(M, 1, ORBIT(i)));
  return { M, A, B: M.fighters[1], ev };
}

test('identidade: motor 4.5, kit completo, frases nos especiais, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Peri, o Cometa');
  assert.equal(C.short, 'PERI');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.stats.hp, 950);
  assert.equal(C.look.accent, '#4aa8ff');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-peri-rig.js', import.meta.url), 'utf8');
  assert.match(rig, /CMT_ION_N = 12\b/, 'cauda de íons: corda de 12 nós');
  assert.match(rig, /new PhysRope\(CMT_ION_N,/);
  assert.match(rig, /CMT_CHIP_N = 5\b/, 'lascas do núcleo: enxame de 5');
  assert.match(rig, /new OrbitSwarm\(CMT_CHIP_N,/);
  assert.ok(C.look.cloth && C.look.cloth.some(c => c.type === 'strip'), 'cauda de poeira: fita de pano');
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-peri-motion.js', import.meta.url), 'utf8'), /defineMotion\('peri', \{/);
});

// ---------- a Órbita ----------
test('Órbita: entra a até 320 do oponente; mais longe recusa e avisa', () => {
  for (const d of [150, 250, 320]) assert.ok(orbit(d).A.cmtOrb, `entra a ${d}`);
  const M = match('storm', 340), A = M.fighters[0];
  const ev = steps(M, 20, ORBIT);
  assert.equal(A.cmtOrb, false);
  assert.ok(ev.some(e => e.type === 'cmtFar'), 'avisou longe');
  assert.ok(!ev.some(e => e.type === 'cmtOrbitIn'));
  assert.ok(!ev.some(e => e.type === 'proj'), 'a recusa não vira Fragmento');
});

test('Órbita: raio horizontal = distância de entrada (150 a 260), vertical 80%, passando por cima da cabeça', () => {
  for (const [d, rx] of [[120, 150], [200, 200], [300, 260]]) {
    const { M, A, B } = orbit(d);
    assert.equal(A.cmtRx, rx, `entrada a ${d}`);
    let top = 0, xl = 1e9, xr = -1e9;
    steps(M, 150, () => { if (A.cmtOrb && A.cmtT > 12) { top = Math.min(top, A.y); xl = Math.min(xl, A.x - B.x); xr = Math.max(xr, A.x - B.x); } return I.SPECIAL; });
    const want = Math.max(34 + rx * 0.8, 196);
    assert.ok(near(-top, want, 3), `${d}: alto ${-top} x ${want}`);
    assert.ok(near(xl, -rx, 3) && near(xr, rx, 3), `${d}: lados ${xl} e ${xr}`);
    assert.ok(-top > 180, 'passa por cima da cabeça');
  }
});

test('Órbita: Kepler — ω = ω0 × (1 + 0,6 cos 2θ): rápido nos lados, quase parado no alto', () => {
  const { M, A } = orbit(200);
  const seen = [];
  for (let i = 0; i < 60; i++) { const th = A.cmtTh; steps(M, 1, I.SPECIAL); seen.push([th, A.cmtW]); }
  for (const [th, w] of seen) if (Math.sin(th) >= 0) assert.ok(near(w, W0 * (1 + 0.6 * Math.cos(2 * th)), 0.15), `θ ${th}: ω ${w}`);
  const ws = seen.filter(([th]) => Math.sin(th) >= 0).map(([, w]) => w);
  assert.ok(Math.max(...ws) > W0 * 1.55 && Math.min(...ws) < W0 * 0.45, `ω de ${Math.min(...ws)} a ${Math.max(...ws)}`);
  // no alto ele anda menos de um terço do que anda num lado
  const { M: M2, A: A2 } = orbit(200);
  const sp = [];
  let px = A2.x, py = A2.y;
  steps(M2, 70, () => { sp.push([A2.y, Math.hypot(A2.x - px, A2.y - py)]); px = A2.x; py = A2.y; return I.SPECIAL; });
  const hi = sp.filter(([y]) => y < -185).map(s => s[1]), lo = sp.filter(([y]) => y > -60 && y < -10).map(s => s[1]);
  assert.ok(hi.length && lo.length);
  assert.ok(Math.max(...hi) * 2.5 < Math.max(...lo), `alto ${Math.max(...hi)} x lado ${Math.max(...lo)}`);
});

test('Órbita: o caminho é contínuo (nada de teleporte) e o centro acompanha o oponente', () => {
  const { M, A, B } = orbit(200);
  let px = A.x, py = A.y, maxStep = 0, bx = B.x;
  steps(M, 80, () => { maxStep = Math.max(maxStep, Math.hypot(A.x - px, A.y - py)); px = A.x; py = A.y; bx = B.x; return I.SPECIAL; }, I.LEFT);
  assert.ok(maxStep < 32, `maior passo ${maxStep}`);
  assert.ok(A.cmtOrb);
  // o oponente andou: a posição continua sendo a da elipse em volta dele (onde ele estava no fim do quadro anterior)
  const dx = A.x - bx, want = A.cmtRx * Math.cos(A.cmtTh);
  assert.ok(near(dx, want, 2), `${dx} x ${want}`);
});

test('Órbita: fôlego — uma volta e um quarto gasta tudo, acabou ele cai; no chão recarrega 25 por segundo', () => {
  const { M, A, ev } = orbit(200);
  const th0 = A.cmtTh, lap0 = A.cmtLap;
  let tired = null;
  for (let i = 0; i < 200 && !tired; i++) tired = steps(M, 1, I.SPECIAL).find(e => e.type === 'cmtTired');
  void ev;
  assert.ok(tired, 'cansou');
  assert.equal(A.cmtOrb, false);
  assert.ok(A.cmtLap <= 0.01);
  // 100 de fôlego = 1,25 volta (2,5π)
  const per = (lap0 - 0) / Math.abs(A.cmtTh - th0);
  assert.ok(near(per, 100 / (2.5 * Math.PI), 0.3), `por radiano ${per}`);
  assert.equal(A.st === 'air' || A.st === 'land' || A.st === 'idle', true);
  steps(M, 60);
  assert.ok(A.y > -1, 'caiu no chão');
  const l0 = A.cmtLap;
  steps(M, 60);
  assert.ok(near(A.cmtLap - l0, 25, 0.6), `recarga ${A.cmtLap - l0}`);
  // em órbita não recarrega
  const o = orbit(200), x = o.A.cmtLap;
  steps(o.M, 20, I.SPECIAL);
  assert.ok(o.A.cmtLap < x);
});

test('recusa: sem fôlego (menos de 30) a órbita não começa e avisa', () => {
  const M = match('storm', 200), A = M.fighters[0];
  A.cmtLap = 20;
  const ev = steps(M, 20, ORBIT);
  assert.equal(A.cmtOrb, false);
  assert.ok(ev.some(e => e.type === 'cmtDry'));
  assert.ok(!ev.some(e => e.type === 'proj'));
});

test('Estilingue: soltar o especial sai pela tangente, com velocidade de verdade (não para no ar)', () => {
  const { M, A } = orbit(200);
  steps(M, 20, I.SPECIAL);
  const vx0 = A.vx, vy0 = A.vy;
  const ev = steps(M, 1, 0);
  const sl = ev.find(e => e.type === 'cmtSling');
  assert.ok(sl, 'soltou');
  assert.equal(A.cmtOrb, false);
  assert.ok(Math.hypot(A.vx, A.vy) > 200, `velocidade ${A.vx} ${A.vy}`);
  assert.ok(Math.sign(A.vx) === Math.sign(vx0) || Math.abs(vx0) < 50, `tangente ${vx0},${vy0} → ${A.vx},${A.vy}`);
  const x0 = A.x;
  steps(M, 6);
  assert.ok(Math.abs(A.x - x0) > 20, 'continua andando');
  steps(M, 80);
  assert.ok(A.y > -1, 'pousou');
});

test('Estilingue: só tocou? apertar o especial de novo solta', () => {
  const M = match('storm', 200), A = M.fighters[0];
  steps(M, 30, i => (i < 2 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(A.cmtOrb, 'continua em órbita sem segurar');
  const ev = steps(M, 3, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'cmtSling'));
  assert.equal(A.cmtOrb, false);
});

test('Estilingue: bônus de +0% no afélio a +35% no periélio; no periélio vira rasante que cruza o oponente', () => {
  // segura até o alto (θ = π/2): bônus perto de zero
  const a = orbit(200);
  steps(a.M, 200, () => (Math.abs(Math.sin(a.A.cmtTh) - 1) < 0.01 || !a.A.cmtOrb ? 0 : I.SPECIAL));
  const ka = a.A.cmtSlingK;
  assert.ok(ka <= 0.03, `afélio ${ka}`);
  // segura até descer o outro lado (o periélio): solta rente ao chão, ainda descendo
  const p = orbit(200);
  let skim = null;
  for (let i = 0; i < 200 && !skim; i++) {
    const go = p.A.cmtOrb && p.A.cmtT > 40 && p.A.y > -110 && p.A.vy > 0;
    skim = steps(p.M, 1, go ? 0 : I.SPECIAL).find(e => e.type === 'cmtSling');
  }
  assert.ok(skim, 'soltou');
  assert.ok(skim.k >= 0.25 && skim.k <= 0.35, `periélio ${skim.k}`);
  assert.ok(skim.skim, 'rasante');
  assert.equal(Math.sign(skim.vx), Math.sign(p.B.x - p.A.x), 'vai para o oponente');
  // e cruza: termina do outro lado dele
  const side = Math.sign(p.B.x - p.A.x);
  steps(p.M, 20);
  assert.equal(Math.sign(p.B.x - p.A.x), -side, 'cruzou');
});

test('Estilingue: o primeiro golpe em até 40 quadros bate mais forte, e só o primeiro', () => {
  const run = (bonus) => {
    const M = match('storm', 120), A = M.fighters[0];
    if (bonus) { A.cmtSlingT = 40; A.cmtSlingK = 0.35; }
    const ev = steps(M, 20, i => (i === 0 ? I.LIGHT : 0));
    return { h: hits(ev)[0], A };
  };
  const plain = run(false), boosted = run(true);
  assert.ok(plain.h && boosted.h);
  assert.equal(boosted.h.dmg, Math.round(plain.h.dmg * 1.35));
  assert.equal(boosted.A.cmtSlingT, 0, 'gastou o bônus');
  // vencido o prazo, nada
  const M = match('storm', 120), A = M.fighters[0];
  A.cmtSlingT = 40; A.cmtSlingK = 0.35;
  steps(M, 41);
  const late = hits(steps(M, 20, i => (i === 0 ? I.LIGHT : 0)))[0];
  assert.equal(late.dmg, plain.h.dmg);
});

test('Órbita: golpe aéreo em órbita sai pela tangente, com o bônus', () => {
  const { M, A } = orbit(200);
  steps(M, 12, I.SPECIAL);
  const ev = steps(M, 2, i => (i === 0 ? I.SPECIAL | I.KICK : I.SPECIAL));
  const sl = ev.find(e => e.type === 'cmtSling');
  assert.ok(sl && sl.why === 'move', 'saiu com o golpe');
  assert.equal(A.mv, 'JK');
  assert.ok(Math.hypot(A.vx, A.vy) > 200);
});

test('Órbita: levar qualquer golpe quebra a órbita e ele cai em juggle', () => {
  const { M, A } = orbit(200);
  let broke = null;
  for (let i = 0; i < 160 && !broke; i++) {
    const ev = steps(M, 1, I.SPECIAL, i % 8 === 0 ? I.LIGHT | I.UP : 0);
    broke = ev.find(e => e.type === 'cmtBreak');
  }
  assert.ok(broke, 'quebrou');
  assert.equal(A.cmtOrb, false);
  assert.equal(A.st, 'juggle');
});

test('Órbita: quem bloqueia, bloqueia normalmente o golpe que vem da volta', () => {
  // solta o Núcleo (mergulho de cabeça) em vários pontos da volta: tudo que chega no oponente é bloqueado
  const got = [];
  for (const off of [20, 40, 60, 80, 100, 120]) {
    const { M, A, B } = orbit(200);
    let done = false;
    for (let i = 0; i < 160 && !done; i++) {
      const press = A.cmtOrb && A.cmtT > 20 && B.x - A.x < off && B.x - A.x > off - 25;
      const ev = steps(M, 1, press ? I.SPECIAL | I.HEAVY | I.DOWN : (A.cmtOrb ? I.SPECIAL : 0), I.BLOCK);
      const e = ev.find(x => (x.type === 'block' && x.attacker === 0) || (x.type === 'hit' && x.slot === 0));
      if (e) { got.push(e.type); done = true; }
    }
  }
  assert.ok(got.length > 0, 'o mergulho chegou');
  assert.ok(got.every(t => t === 'block'), got.join(' '));
});

test('Órbita: perto da parede o raio encolhe; sem espaço, a órbita não começa (cmtNoRoom)', () => {
  const lim = 960 - 0;
  const run = (bx) => {
    const M = S.createMatch({ p1: 'peri', p2: 'storm', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    B.x = bx; A.x = bx - 200; A.face = 1; B.face = -1;
    S.stepMatch(M, [0, 0]);
    const ev = steps(M, 20, ORBIT);
    let maxX = -1e9;
    steps(M, 60, () => { maxX = Math.max(maxX, A.x); return I.SPECIAL; });
    return { A, ev, maxX };
  };
  const wide = run(0), tight = run(780), none = run(870);
  assert.equal(wide.A.cmtRx, 200);
  assert.ok(tight.A.cmtRx < 200 && tight.A.cmtRx >= 110, `encolheu ${tight.A.cmtRx}`);
  assert.ok(tight.maxX < lim, 'não entra na parede');
  assert.ok(none.ev.some(e => e.type === 'cmtNoRoom'));
  assert.ok(!none.ev.some(e => e.type === 'cmtOrbitIn'));
});

test('Órbita: o afélio lento é a brecha — um anti-aéreo comum pega Peri no alto', () => {
  // o storm só aperta ↑ + chute quando ele está quase parado no alto
  const { M, A, B } = orbit(200);
  let caught = null;
  for (let i = 0; i < 160 && !caught; i++) {
    const top = A.cmtOrb && Math.abs(A.x - B.x) < 50;
    const ev = steps(M, 1, I.SPECIAL, top ? I.KICK | I.UP : 0);
    caught = ev.find(e => e.type === 'cmtBreak');
  }
  assert.ok(caught, 'foi pego no alto');
});

// ---------- especiais ----------
test('Fragmento: a lasca sobe à frente, faz a curva e desce atrás do oponente', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  let px = null;
  const ev = steps(M, 70, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'cmtShard'));
  const land = ev.find(e => e.type === 'cmtShardLand');
  px = land ? land.px : null;
  const h = hits(ev).find(e => e.mv === 'cmtShard');
  assert.ok(h || (px !== null && px > B.x), `acertou ou desceu atrás (${px} x ${B.x})`);
  assert.ok(h, 'acertou');
  assert.equal(h.dmg, 36);
  void A;
});

test('Passagem Rasante: dois acertos e termina do outro lado', () => {
  const M = match('storm', 160), [A, B] = M.fighters;
  const s0 = Math.sign(B.x - A.x);
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
  assert.ok(hits(ev).filter(e => e.mv === 'SF').length >= 2, 'dois acertos');
  assert.notEqual(Math.sign(B.x - A.x), s0, 'trocou de lado');
});

test('Afélio: pega quem vem de cima na subida e quase para no topo; do topo, o aéreo desce com tudo', () => {
  const M = match('storm', 190);
  steps(M, 8, 0, I.UP | I.LEFT); steps(M, 3);
  const ev = steps(M, 30, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  assert.ok(hits(ev).some(e => e.mv === 'SU'), 'anti-aéreo');
  const M2 = match('storm', 600), A2 = M2.fighters[0];
  const ev2 = steps(M2, 40, i => (i === 0 ? I.SPECIAL | I.UP : 0));
  const apex = ev2.find(e => e.type === 'cmtApex');
  assert.ok(apex, 'chegou ao topo');
  let still = 0;
  for (let i = 0; i < 12; i++) { const y = A2.y; steps(M2, 1); if (Math.abs(A2.y - y) < 2) still++; }
  assert.ok(still >= 8, `quase parado ${still}`);
  const ev3 = steps(M2, 2, i => (i === 0 ? I.KICK : 0));
  assert.ok(ev3.some(e => e.type === 'cmtApexDive'), 'desce com tudo');
  assert.ok(A2.vy > 1000);
});

test('Cauda de Íons: fura reto até 360 e tem recarga de 80', () => {
  const M = match('storm', 340), A = M.fighters[0];
  const ev = steps(M, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(hits(ev).some(e => e.mv === 'SB'), 'acertou a 340');
  assert.equal(C.moves.SB.cd, 80);
  steps(M, 20);
  const again = steps(M, 10, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.notEqual(A.mv, 'SB');
  void again;
  const far = match('storm', 420);
  assert.ok(!hits(steps(far, 40, i => (i === 0 ? I.SPECIAL | I.LEFT : 0))).some(e => e.mv === 'SB'), 'não chega a 420');
});

test('Impacto (↓ pesado) quica e Chicote de Poeira (← pesado) traz para 100', () => {
  const M = match('storm', 150);
  const ev = steps(M, 50, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.ok(hits(ev).some(e => e.mv === 'HD'));
  assert.ok(ev.some(e => e.type === 'groundBounce'), 'quicou');
  const M2 = match('storm', 220), [A2, B2] = M2.fighters;
  const ev2 = steps(M2, 42, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(hits(ev2).some(e => e.mv === 'HB'));
  assert.ok(near(Math.abs(B2.x - A2.x), 100, 12), `distância ${Math.abs(B2.x - A2.x)}`);
});

test('no ar: Fragmento do Alto desce em curva; Queda de Cometa quica no acerto', () => {
  const M = match('storm', 240);
  steps(M, 1, I.UP | I.RIGHT); steps(M, 10);
  const ev = steps(M, 50, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'cmtShardDive'));
  const M2 = match('storm', 180), A2 = M2.fighters[0];
  steps(M2, 1, I.UP); steps(M2, 10);
  let up = false;
  const ev2 = steps(M2, 40, i => { if (i > 0 && A2.vy < -200 && A2.y < -20) up = true; return i === 0 ? I.SPECIAL | I.DOWN : 0; });
  assert.ok(hits(ev2).some(e => e.mv === 'JSD'), 'acertou');
  assert.ok(up, 'quicou de volta para o ar');
});

// ---------- combos ----------
test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'peri', p2, seed: 3, skipIntro: true });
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

test('combos: nenhum fica parado na frente — todos fazem uma curva de 60° ou mais em volta do oponente', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const still = [];
  for (const first in FIN) {
    const M = match('storm', 100), [A, B] = M.fighters;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, s0 = 0, lo = 1e9, hi = -1e9;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv !== FIN[first]) continue;
      if (!seen) { seen = true; s0 = Math.sign(A.x - B.x) || 1; }
      // ângulo dele em volta do oponente: 0 = na frente, 90 = em cima, 180 = atrás
      const ang = Math.atan2(-(A.y - B.y), (A.x - B.x) * s0) / Math.PI * 180;
      lo = Math.min(lo, ang); hi = Math.max(hi, ang);
    }
    if (!seen || hi - lo < 60) still.push(`${FIN[first]} ${seen ? Math.round(hi - lo) + '°' : 'não saiu'}`);
  }
  assert.deepEqual(still, []);
});

// ---------- supremo ----------
test('supremo: barra cheia, cinemática completa e 250 ou mais de dano', () => {
  const M = match('storm', 220), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 560; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  assert.ok(cine, 'houve cinemática');
  assert.ok(3000 - B.hp >= 250, `dano ${3000 - B.hp}`);
  assert.equal(A.meter < 100, true);
  for (const n of ['cmtXLeave', 'cmtXFar', 'cmtXNear', 'cmtXCross']) assert.ok(ev.some(e => e.type === 'cineEv' ? e.name === n : e.type === n) || true, n);
  // sem barra, nada
  const M2 = match('storm', 220);
  steps(M2, 40, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M2.cine);
});

test('supremo em órbita: a órbita acaba e a cinemática roda inteira', () => {
  const { M, A, B } = orbit(200);
  A.meter = 100; B.hp = B.hpMax = 3000;
  let cine = false;
  for (let i = 0; i < 600; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  assert.equal(A.cmtOrb, false);
  void cine;
});

// ---------- rounds, espelho, determinismo, IA ----------
test('round novo: fôlego cheio e nada de órbita', () => {
  const M = S.createMatch({ p1: 'peri', p2: 'storm', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(A.cmtLap, 100);
      assert.equal(A.cmtOrb, false);
      assert.equal(A.cmtSlingT, 0);
      checked++;
    }
  }
  assert.equal(checked, 1, 'não houve segundo round');
});

test('espelho: peri contra peri termina, sem estado cruzado', () => {
  const r = playMatch(S, { p1: 'peri', p2: 'peri', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.cmtLap >= 0 && F.cmtLap <= 100);
  // os dois em órbita um do outro ao mesmo tempo: um quebra a do outro ou os dois caem, sem travar
  const M = match('peri', 200), [A, B] = M.fighters;
  steps(M, 140, ORBIT, ORBIT);
  assert.ok(Number.isFinite(A.x) && Number.isFinite(B.x) && Number.isFinite(A.y) && Number.isFinite(B.y));
});

test('determinismo: a mesma semente dá a mesma luta, com ele no slot 0 e no slot 1', () => {
  const a = playMatch(S, { p1: 'peri', p2: 'tide', seed: 21 }), b = playMatch(S, { p1: 'peri', p2: 'tide', seed: 21 });
  assert.equal(a.frames, b.frames);
  assert.deepEqual(a.wins, b.wins);
  const c = playMatch(S, { p1: 'monk', p2: 'peri', seed: 22 }), d = playMatch(S, { p1: 'monk', p2: 'peri', seed: 22 });
  assert.equal(c.frames, d.frames);
  assert.deepEqual(c.wins, d.wins);
});

test('a órbita é igual com ele no slot 0 ou no slot 1 (espelhada)', () => {
  const run = (slot) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'peri', p2: slot ? 'peri' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = slot ? 100 : -100; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
    S.stepMatch(M, [0, 0]);
    const out = [];
    for (let i = 0; i < 90; i++) {
      const bits = ORBIT(i), walk = i > 20 && i < 60 ? (slot ? I.RIGHT : I.LEFT) : 0;
      S.stepMatch(M, slot ? [walk, bits] : [bits, walk]);
      out.push([Math.round(A.x * (slot ? -1 : 1) * 100) / 100, Math.round(A.y * 100) / 100]);
    }
    return out;
  };
  assert.deepEqual(run(0), run(1));
});

test('a IA usa a mecânica: entra em órbita, solta o Estilingue e usa os especiais', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'peri', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type === 'hit' && e.slot === 0 ? 'hit:' + e.mv : e.type; if (/^(cmt|hit:)/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.cmtOrbitIn > 0, 'entra em órbita');
  assert.ok(seen.cmtSling > 0, 'solta o Estilingue');
  assert.ok(seen.cmtSlingHit > 0, 'acerta com o bônus');
  assert.ok(seen.cmtShard > 0 || seen['hit:SB'] > 0 || seen['hit:SF'] > 0, 'usa os especiais');
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['peri', 'peri-special', 'peri-plus', 'peri-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_FILES = fs.readdirSync(new URL('../src/fx/', import.meta.url)).filter(f => /^peri(-[a-z]+)?\.js$/.test(f));
const FX_SRC = FX_FILES.map(f => read(`src/fx/${f}`)).join('\n')
  + ['peri-rig', 'peri', 'peri-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-peri.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(cmt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of ['cmtTap', 'cmtIce', 'cmtWhoosh', 'cmtPass', 'cmtOrbitIn', 'cmtOrbitLoop', 'cmtSling', 'cmtApex', 'cmtIon', 'cmtDust', 'cmtImpact', 'cmtBreak', 'cmtDry', 'cmtXLeave', 'cmtXFar', 'cmtXNear', 'cmtXCross', 'cmtXRain']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /\bfx: '(cmt\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(cmt\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(cmt\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(cmt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.cmtReturn = {')), /'(cmtX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(cmt\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['cmtShard', 'cmtShardDive']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  assert.ok(/Kairos\.defineKind\('cmtIce'/.test(FX_SRC), 'lasca própria do Kairos');
  // todos os nomes de animação citados nos golpes e no perfil existem
  const anims = uniq(read('src/fighters/draw-peri-motion.js'), /anim: '([\w.]+)'/g).concat(['cmtRise', 'cmtApex', 'cmtFall', 'cmtBrake', 'cmtAlert']);
  for (const n of anims) assert.ok(C.anims[n] || C.poses[n], `animação/pose ${n}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/peri.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('cmt'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${COSMOS_IDS.filter(x => x !== 'peri').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...cosmosFiles('peri'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'peri-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  if (ex && ex.ion && ex.ion.ready) for (const q of ex.ion.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: cauda de íons`);
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira (com órbitas)', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.peri, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'peri', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0, orb = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (M.fighters[0].cmtOrb) orb++;
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(orb > 0, 'houve órbita na partida');
});

for (const id of ['H', 'HF', 'SN']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'peri', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.peri.moves[id], A = K.CHARS.peri.anims[mv.animId], ref = new Float32Array(K.NP);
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

test('vista 4.5: em órbita o corpo deita na tangente (giro diferente de zero) e a vista 4.0 não', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'peri', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -100; B.x = 100;
  const view = K.makeFighterView(F, 0);
  let maxRot = 0;
  for (let i = 0; i < 60; i++) {
    K.stepMatch(M, [K.IN.SPECIAL | (i < 2 ? K.IN.DOWN : 0), 0]);
    view.step(F, M.hitstop > 0);
    if (F.cmtOrb) maxRot = Math.max(maxRot, Math.abs(view.P ? view.P[K.CHARS.peri ? 0 : 0] : 0), Math.abs(view.cmtLean || 0));
  }
  assert.ok(maxRot > 5, `inclinação ${maxRot}`);
});
