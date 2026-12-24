// Testes da Perseguida, a Feiticeira do Perfume (motor 5.0, Travessia, docs/travessia/ficha-perseguida.md): identidade e
// kit; cada golpe sai e acerta; TRÊS NOTAS (pétalas só na confirmação positiva, renovação e expiração em quadros vivos,
// uma por ação, dois beijos em trânsito, absorção, reflexão, invulnerabilidade, nuvem que não marca); o CONVITE (pulso de
// 360 u que aproxima até 110 u com teto de 250 u, sem atravessar, sem trocar de lado, sem tocar em quem saltou ou está
// em juggle, nada na guarda, canto, cruzamento no preparo, limite 360/361, controle a 90 e 110 u); espelho com duas
// feiticeiras; clone com o beijo em voo e o Convite pago; troca de round; supremo; IA; auditoria; a vista 5.0 numa
// partida inteira, o véu e o vestido que não esticam, o aviso do pulso sem som e o boneco da seleção.
// Os testes cruzados com o Zé Bunda e o Pujithy só rodam quando eles existem em CHARS (senão, t.skip com o motivo).
// Rodar: node --test tests/perseguida.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.perseguida;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sim = name => (C && C.onTick ? C.onTick.constructor(`return ${name}`)() : undefined);
const VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];
const PETAL_T = 240, PULSE_R = 360, PULL_TO = 110, PULL_MAX = 250, PREP = 16;

function match(p2 = 'storm', dist = 200, p1 = 'perseguida', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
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
const hitsOf = (ev, slot = 0) => ev.filter(e => e.type === 'hit' && e.slot === slot);
const kisses = M => M.projectiles.filter(P => !P.dead && P.type === 'psgBeijo');
// o Convite com 3 pétalas: a feiticeira em A (slot 0), o alvo em B a `dist`; devolve as linhas por quadro
function convite(dist, o = {}) {
  const M = o.M || match(o.foe || 'storm', dist);
  const [A, B] = M.fighters;
  A.psgN = 3; A.psgT = PETAL_T;
  if (o.before) o.before(M, A, B);
  S.startMoveForTest(M, A, 'SD');
  const rows = [], ev = M.events.map(e => Object.assign({}, e));
  for (let i = 0; i < (o.n || 120); i++) {
    S.stepMatch(M, [o.a ? o.a(i, M) : 0, o.b ? o.b(i, M) : 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    rows.push({ i, d: B.x - A.x, ax: A.x, bx: B.x, by: B.y, st: B.st, mv: A.mv, mf: A.mf });
    if (o.each) o.each(i, M, A, B);
  }
  return { M, A, B, rows, ev, pulse: ev.filter(e => e.type === 'psgPulse' && e.slot === 0) };
}
const minSide = rows => Math.min(...rows.map(r => Math.sign(r.d) || 1));

test('existe: CHARS.perseguida carrega com o motor 5.0', () => {
  assert.ok(C, 'CHARS.perseguida ausente');
  assert.equal(C.engine, 5);
});

// ---------- identidade ----------
test('identidade: nome, glifo, 49 golpes visíveis com nome, status da ficha, variante oculta e perfil de movimento', () => {
  assert.equal(C.name, 'Perseguida, a Feiticeira do Perfume');
  assert.equal(C.short, 'PERSEGUIDA');
  assert.equal(C.glyph, '香');
  assert.equal(VISIBLE.length, 49, `visíveis: ${VISIBLE.length}`);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity, s.weight], [930, 245, 215, 565, 1310, 2, 3400, 0.9]);
  assert.equal(C.R.s, 1);
  assert.ok(C.moves['SD~P'] && C.moves['SD~P'].hidden, 'SD~P oculta');
  assert.equal(C.moves['SD~P'].s, PREP);
  assert.match(read('src/fighters/draw-perseguida-motion.js'), /defineMotion\('perseguida', \{/);
  assert.match(read('src/moves/perseguida-extra.js').trim().split('\n').pop(), /^CHAR_DEFS\.perseguida = PSG_DEF;$/);
});

// ---------- pulo duplo (pedido do usuário, 15/12/2026) ----------
test('pulo duplo: o segundo pulo sai no ar com a pirueta própria, sobe mais e o chute aéreo acerta depois dele', () => {
  const M = match('storm', 260);
  const [A, B] = M.fighters;
  const ev = [];
  for (const [b, n] of [[I.UP | I.RIGHT, 3], [I.RIGHT, 9], [I.UP | I.RIGHT, 3], [0, 4]]) ev.push(...steps(M, n, b));
  const jumps = ev.filter(e => e.type === 'jump' && e.slot === 0).map(e => e.n);
  assert.deepEqual(jumps, [1, 2], `pulos: ${jumps}`);
  assert.equal(A.jumps, 2);
  assert.match(String(A.anim), /^jump2/);
  // a pirueta: o véu abre em roda (aux) e o corpo dá a volta inteira (turn 0 → 2) dentro do segundo pulo
  const k = C.anims.jump2.keys || C.anims.jump2.k;
  assert.ok(Array.isArray(k) && k.length >= 5, 'jump2 com chaves próprias');
  assert.ok(C.poses.psgPirouette && C.poses.psgPirouetteW, 'poses da pirueta');
  // o terceiro ↑ não pula de novo
  ev.length = 0; ev.push(...steps(M, 3, I.UP), ...steps(M, 2));
  assert.equal(ev.filter(e => e.type === 'jump' && e.slot === 0).length, 0, 'sem terceiro pulo');
  // depois do segundo pulo, o chute aéreo ainda sai e acerta quem está embaixo
  let hit = false, pressed = -1;
  for (let i = 0; i < 90 && A.y < 0 && !hit; i++) {
    B.x = A.x + 70; B.vx = 0;
    const go = pressed < 0 && A.vy > 0 && A.y > -190;
    if (go) pressed = i;
    hit = hitsOf(steps(M, 1, go || (pressed >= 0 && i - pressed < 2) ? I.KICK : 0)).length > 0;
  }
  assert.ok(hit, 'o chute aéreo acerta depois do segundo pulo');
});

// ---------- cada golpe ----------
const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos)', () => {
  assert.equal(VISIBLE.length, 49, 'kit carregado');
  const miss = [];
  for (const id of VISIBLE) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36, 40] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 110)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});
test('aberturas acertam a 90 e 110 contra storm e monk; L1 H HF HU K KD a 60 e 110', () => {
  const fails = [];
  for (const foe of ['storm', 'monk']) {
    for (const [ids, ds] of [[['L1', 'K'], [90, 110]], [['L1', 'H', 'HF', 'HU', 'K', 'KD'], [60, 110]]]) {
      for (const id of ids) for (const d of ds) {
        const M = match(foe, d), [A] = M.fighters;
        S.startMoveForTest(M, A, id);
        if (!hitsOf(steps(M, 60)).length) fails.push(`${id} a ${d} contra ${foe}`);
      }
    }
  }
  assert.deepEqual(fails, []);
});
test('danos de referência: aberturas, etapas 2, combos fluidos e supremo', () => {
  const dmg = id => C.moves[id].hits.reduce((t, h) => t + h.dmg, 0);
  assert.ok(dmg('L1') >= 30 && dmg('L1') <= 40);
  for (const id of ['K', 'KF', 'KU', 'KB']) assert.ok(dmg(id) >= 46 && dmg(id) <= 62, `${id} ${dmg(id)}`);
  for (const id of ['L2', 'LF2', 'LD2', 'LU2', 'LB2']) assert.ok(dmg(id) >= 26 && dmg(id) <= 34, `${id} ${dmg(id)}`);
  for (const id of ['K2', 'KF2', 'KD2', 'KU2', 'KB2']) assert.ok(dmg(id) >= 36 && dmg(id) <= 46, `${id} ${dmg(id)}`);
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB']) assert.ok(dmg(id) >= 110 && dmg(id) <= 135, `${id} ${dmg(id)}`);
  for (const id of ['KC', 'KCF', 'KCD', 'KCU', 'KCB']) assert.ok(dmg(id) >= 125 && dmg(id) <= 150, `${id} ${dmg(id)}`);
});

// ---------- Três Notas ----------
test('round começa sem pétalas; cada beijo confirmado dá 1 (0/1/2/3), a quarta só renova para 240', () => {
  const M = match('storm', 300), [A, B] = M.fighters;
  assert.equal(A.psgN, 0); assert.equal(A.psgT, 0);
  for (const want of [1, 2, 3, 3]) {
    B.x = A.x + 300; B.hp = B.hpMax; A.psgT = Math.min(A.psgT, 100);
    S.startMoveForTest(M, A, 'SN');
    let got = null;
    for (let i = 0; i < 90 && !got; i++) { const ev = steps(M, 1); got = ev.find(e => e.type === 'psgPetal' && e.slot === 0); }
    assert.ok(got, `pétala ${want}`);
    assert.equal(A.psgN, want);
    assert.equal(A.psgT, PETAL_T, 'renovou para 240');
    steps(M, 50);
  }
});
test('expiração: 240 quadros vivos sem nova pétala derrubam todas; o impacto (hitstop) não conta', () => {
  const add = sim('psgAddPetal');
  const M = match('storm', 500), [A] = M.fighters;
  add(M, A, 9001); add(M, A, 9002);
  assert.equal(A.psgN, 2); assert.equal(A.psgT, PETAL_T);
  M.hitstop = 20;
  steps(M, 20);
  assert.equal(A.psgT, PETAL_T, 'congelada no impacto');
  steps(M, PETAL_T - 1);
  assert.equal(A.psgN, 2);
  const ev = steps(M, 1);
  assert.equal(A.psgN, 0);
  assert.ok(ev.some(e => e.type === 'psgExpire' && e.slot === 0));
});
test('ação com vários impactos dá no máximo 1 pétala (combo fluido de 3 acertos)', () => {
  for (const fin of ['LC', 'KC', 'LCD']) {
    const M = match('storm', 90), [A] = M.fighters;
    S.startMoveForTest(M, A, fin);
    const ev = steps(M, 80);
    assert.ok(hitsOf(ev).length >= 3, `${fin}: ${hitsOf(ev).length} acertos`);
    assert.equal(A.psgN, 1, `${fin}: pétalas`);
    assert.equal(ev.filter(e => e.type === 'psgPetal').length, 1);
  }
});
test('dois beijos em trânsito: cada um é uma execução e dá a sua pétala', () => {
  const M = match('storm', 520), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SN');
  steps(M, C.moves.SN.s + C.moves.SN.a + C.moves.SN.r + 1);
  S.startMoveForTest(M, A, 'SN');
  steps(M, C.moves.SN.s + 1);
  assert.equal(kisses(M).length, 2, 'dois em voo');
  const acts = kisses(M).map(P => P.o.act);
  assert.notEqual(acts[0], acts[1], 'ações diferentes');
  const ev = steps(M, 160, 0, 0);
  assert.equal(ev.filter(e => e.type === 'psgPetal' && e.slot === 0).length, 2);
  assert.equal(A.psgN, 2);
  void B;
});
test('não marcam: guarda, absorção, reflexão, invulnerabilidade e a nuvem comum', () => {
  // guarda
  { const M = match('storm', 300), [A] = M.fighters; S.startMoveForTest(M, A, 'SN'); const ev = steps(M, 80, 0, I.BLOCK); assert.ok(ev.some(e => e.type === 'block')); assert.equal(A.psgN, 0, 'guarda'); }
  // absorção: o rival absorve tudo (barreira)
  {
    const St = S.CHARS.storm, old = St.absorbHit;
    St.absorbHit = () => true;
    try {
      const M = match('storm', 300), [A] = M.fighters; S.startMoveForTest(M, A, 'SN'); steps(M, 80);
      assert.equal(A.psgN, 0, 'beijo absorvido');
      const M2 = match('storm', 90), [A2] = M2.fighters; S.startMoveForTest(M2, A2, 'LC'); steps(M2, 80);
      assert.equal(A2.psgN, 0, 'combo absorvido');
    } finally { if (old) St.absorbHit = old; else delete St.absorbHit; }
  }
  // reflexão: o Sanctum devolve o beijo
  {
    const Sc = S.CHARS.sanctum, rid = Object.keys(Sc.moves).find(k => Sc.moves[k].reflect);
    const M = match('sanctum', 360), [A, B] = M.fighters;
    S.startMoveForTest(M, A, 'SN');
    let reflected = false;
    for (let i = 0; i < 120; i++) {
      const P = kisses(M)[0];
      if (P && !reflected && Math.abs(P.x - B.x) < 170 && B.st !== 'attack') S.startMoveForTest(M, B, rid);
      const ev = steps(M, 1);
      if (ev.some(e => e.type === 'reflect')) reflected = true;
    }
    assert.ok(reflected, 'refletiu');
    assert.equal(A.psgN, 0, 'beijo refletido não marca');
    assert.equal(B.psgN || 0, 0);
  }
  // invulnerabilidade
  { const M = match('storm', 300), [A, B] = M.fighters; S.startMoveForTest(M, A, 'SN'); const ev = steps(M, 60, 0, 0); void ev; B.inv = 0; }
  {
    const M = match('storm', 300), [A, B] = M.fighters;
    S.startMoveForTest(M, A, 'SN');
    const ev = [];
    for (let i = 0; i < 80; i++) { B.inv = 5; ev.push(...steps(M, 1)); }
    assert.ok(!hitsOf(ev).length, 'passou sem acertar');
    assert.equal(A.psgN, 0, 'invulnerável');
  }
  // a nuvem comum (menos de 3): acerta, preserva e não renova
  {
    const add = sim('psgAddPetal');
    const M = match('storm', 90), [A] = M.fighters;
    add(M, A, 9001);
    steps(M, 30);
    const t0 = A.psgT;
    S.startMoveForTest(M, A, 'SD');
    const ev = steps(M, 30);
    assert.equal(A.mv === 'SD~P', false);
    assert.ok(hitsOf(ev).length, 'a nuvem acertou');
    assert.equal(A.psgN, 1, 'preservou');
    assert.ok(A.psgT < t0, 'não renovou');
    assert.ok(!ev.some(e => e.type === 'psgPetal'));
  }
});

// ---------- o Convite ----------
test('Convite com 3 pétalas: gasta as três no início, trava a variante e o pulso sai depois de 16 quadros de preparo', () => {
  const r = convite(240, { n: 40 });
  assert.equal(r.A.psgN, 0, 'gastou tudo');
  assert.ok(r.ev.some(e => e.type === 'psgConvite' && e.slot === 0));
  const first = r.rows.findIndex(x => x.mv === 'SD~P');
  assert.ok(first >= 0 && first <= 1, 'variante travada');
  const hit = r.ev.find(e => e.type === 'hit' && e.slot === 0);
  assert.ok(hit, 'o pulso acertou');
  assert.equal(hit.dmg, 24);
  assert.equal(r.pulse.length, 1, 'um pulso');
  assert.equal(r.pulse[0].mf, PREP, 'no quadro 16');
  assert.ok(!r.ev.some(e => e.type === 'psgPetal'), 'o Convite não cria pétalas');
});
test('aproximação: 160, 240 e 360 u terminam entre 95 e 125 u, no máximo 250 u e sem trocar de lado', () => {
  for (const d0 of [160, 240, 360]) {
    const r = convite(d0);
    assert.ok(r.pulse.length && r.pulse[0].r === 'hit', `${d0}: acertou`);
    const dEnd = Math.abs(r.rows[r.rows.length - 1].d);
    assert.ok(dEnd >= 95 && dEnd <= 125, `${d0}: terminou a ${dEnd.toFixed(1)} u`);
    assert.ok(d0 - dEnd <= PULL_MAX + 0.5, `${d0}: aproximou ${(d0 - dEnd).toFixed(1)} u`);
    assert.equal(minSide(r.rows), 1, `${d0}: trocou de lado`);
    assert.ok(Math.abs(r.rows[r.rows.length - 1].ax - r.rows[0].ax) < 0.5, `${d0}: a feiticeira ficou no lugar`);
    assert.ok(!r.rows.some(x => x.by < -2), `${d0}: sem lançamento`);
    assert.ok(!r.rows.some(x => x.st === 'juggle' || x.st === 'down'), `${d0}: sem derrubada`);
  }
});
test('a 90 e 110 u: no máximo 2 u de deslocamento extra frente ao controle sem puxão', () => {
  const H = sim('PSG_PULSE_HIT');
  for (const d0 of [90, 110]) {
    const a = convite(d0);
    const keep = { onHit: H.onHit, pullTo: H.pullTo };
    H.onHit = null; delete H.pullTo;
    let b;
    try { b = convite(d0); } finally { H.onHit = keep.onHit; H.pullTo = keep.pullTo; }
    assert.ok(a.pulse.length && b.pulse.length, `${d0}: os dois acertaram`);
    const ex = Math.max(...a.rows.map((x, k) => Math.abs(x.bx - b.rows[k].bx)));
    assert.ok(ex <= 2, `${d0}: deslocamento extra ${ex.toFixed(2)} u`);
    assert.equal(minSide(a.rows), 1, `${d0}: não atravessa`);
  }
});
test('limite entre raízes: 360 acerta, 361 não', () => {
  const a = convite(360), b = convite(361);
  assert.ok(a.pulse.some(e => e.r === 'hit'), '360 acerta');
  assert.ok(!b.ev.some(e => e.type === 'hit' && e.slot === 0), '361 não acerta');
  assert.equal(b.A.psgN, 0, 'a tentativa foi paga');
});
test('quem saltou escapa: trajetória idêntica à do controle, sem puxão, lançamento nem derrubada', () => {
  const jump = i => (i === 4 ? I.UP : 0);
  const a = convite(240, { b: jump, n: 60 });
  // controle: o mesmo pulo sem o Convite
  const M = match('storm', 240), [A, B] = M.fighters, ctl = [];
  for (let i = 0; i < 60; i++) { S.stepMatch(M, [0, jump(i)]); ctl.push([B.x, B.y]); }
  assert.ok(a.rows.some(x => x.by < -40), 'saltou');
  assert.ok(!a.ev.some(e => e.type === 'hit' && e.slot === 0), 'não acertou');
  const dev = Math.max(...a.rows.map((x, k) => Math.hypot(x.bx - ctl[k][0], x.by - ctl[k][1])));
  assert.ok(dev < 0.01, `trajetória desviou ${dev}`);
  void A;
});
test('alvo em juggle: sem contato, sem pullTo e a trajetória segue igual', () => {
  const setJ = (M, A, B) => { B.st = 'juggle'; B.anim = 'airHit'; B.y = -120; B.vy = -900; B.vx = 0; B.stunT = 90; B.sf = 0; };
  const a = convite(240, { before: setJ, n: 40 });
  assert.ok(!a.ev.some(e => e.type === 'hit' && e.slot === 0), 'não acertou');
  const M = match('storm', 240), [A, B] = M.fighters;
  setJ(M, A, B);
  const ctl = [];
  for (let i = 0; i < 40; i++) { S.stepMatch(M, [0, 0]); ctl.push([B.x, B.y]); }
  const dev = Math.max(...a.rows.map((x, k) => Math.hypot(x.bx - ctl[k][0], x.by - ctl[k][1])));
  assert.ok(dev < 0.01, `juggle desviou ${dev}`);
});
test('na guarda: nenhuma aproximação, nenhuma pétala, e a tentativa se perde', () => {
  const r = convite(240, { b: () => I.BLOCK });
  assert.ok(r.ev.some(e => e.type === 'block' && e.slot === 1), 'bloqueou');
  const dEnd = Math.abs(r.rows[r.rows.length - 1].d);
  assert.ok(dEnd >= 240 - 0.5, `aproximou na guarda: ${dEnd}`);
  assert.equal(r.A.psgN, 0);
});
test('canto: alvo encurralado vem até 110; feiticeira de costas para a parede não sai do lugar', () => {
  const lim = 1000 - 34;
  const a = convite(300, { before: (M, A, B) => { B.x = lim; A.x = lim - 300; } });
  assert.ok(Math.abs(Math.abs(a.rows[a.rows.length - 1].d) - PULL_TO) <= 15, `encurralado: ${a.rows[a.rows.length - 1].d}`);
  const b = convite(300, { before: (M, A, B) => { A.x = -lim; B.x = -lim + 300; } });
  assert.ok(Math.abs(b.A.x + lim) < 0.5, 'a feiticeira ficou no canto');
  assert.ok(Math.abs(Math.abs(b.rows[b.rows.length - 1].d) - PULL_TO) <= 15, `do canto: ${b.rows[b.rows.length - 1].d}`);
});
test('cruzamento durante o preparo: o rival que passou para trás não é puxado (sem atravessar)', () => {
  const r = convite(200, { each: (i, M, A, B) => { if (i === 8) { B.x = A.x - 160; B.face = 1; } } });
  assert.ok(!r.ev.some(e => e.type === 'hit' && e.slot === 0), 'não acertou pelas costas');
  assert.ok(r.rows.slice(10).every(x => x.d < 0), 'ficou do outro lado sem ser puxado através');
});
test('interrupção antes do pulso: a tentativa paga se perde, sem pulso', () => {
  const r = convite(300, { each: (i, M, A, B) => { if (i === 3) { B.x = A.x + 80; S.startMoveForTest(M, B, 'L1'); } }, n: 60 });
  assert.ok(r.ev.some(e => e.type === 'hit' && e.slot === 1), 'apanhou no preparo');
  assert.equal(r.pulse.length, 0, 'sem pulso');
  assert.equal(r.A.psgN, 0, 'pétalas gastas');
});
test('invulnerável no pulso: sem contato e sem aproximação', () => {
  const r = convite(240, { each: (i, M, A, B) => { B.inv = 4; } });
  assert.ok(!r.ev.some(e => e.type === 'hit' && e.slot === 0));
  assert.ok(Math.abs(r.rows[r.rows.length - 1].d - 240) < 0.5);
});
test('nenhuma entrada invertida: no slot 1 (virada para a esquerda) o Convite e o beijo dão o mesmo resultado espelhado', () => {
  const run = (slot) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'perseguida', p2: slot ? 'perseguida' : 'storm', seed: 5, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
    A.x = -120 * k; B.x = 120 * k; A.face = k; B.face = -k;
    S.stepMatch(M, [0, 0]);
    A.psgN = 3; A.psgT = PETAL_T;
    const inp = i => (i === 0 ? I.SPECIAL | I.DOWN : 0), rows = [];
    for (let i = 0; i < 90; i++) { S.stepMatch(M, slot ? [0, inp(i)] : [inp(i), 0]); rows.push([A.mv, A.mf, B.st, Math.round((B.x - A.x) * k * 100), B.hp].join(',')); }
    return rows;
  };
  const a = run(0), b = run(1);
  assert.ok(a.some(r => r.startsWith('SD~P')), 'saiu o pulso pela entrada ↓ + especial');
  assert.deepEqual(b, a);
});
test('espelho: duas feiticeiras em cargas distintas; cada flor fica com a dona certa', () => {
  const M = match('perseguida', 240), [A, B] = M.fighters;
  A.psgN = 3; A.psgT = PETAL_T; B.psgN = 1; B.psgT = 60; B.psgTgt = 0;
  S.startMoveForTest(M, A, 'SD'); S.startMoveForTest(M, B, 'SD');
  const ev = M.events.map(e => Object.assign({}, e)).concat(steps(M, 90));
  assert.ok(ev.some(e => e.type === 'psgConvite' && e.slot === 0), 'A pagou o Convite');
  assert.ok(!ev.some(e => e.type === 'psgConvite' && e.slot === 1), 'B só tinha uma pétala');
  assert.ok(ev.some(e => e.type === 'psgPulse' && e.slot === 0 && e.r === 'hit'), 'A puxou');
  assert.ok(!ev.some(e => e.type === 'psgPulse' && e.slot === 1), 'B só soltou a nuvem');
  assert.equal(A.psgN, 0);
  assert.equal(B.psgN, 0, 'a pétala de B expirou sozinha');
  assert.ok(ev.some(e => e.type === 'psgExpire' && e.slot === 1), 'expirou na dona');
  assert.ok(Math.abs(Math.abs(B.x - A.x) - PULL_TO) <= 15, `B veio até ${Math.abs(B.x - A.x).toFixed(1)}`);
  // e as duas pagas no mesmo quadro: troca simétrica, ninguém atravessa
  const M2 = match('perseguida', 240), [P, Q] = M2.fighters;
  P.psgN = Q.psgN = 3; P.psgT = Q.psgT = PETAL_T;
  S.startMoveForTest(M2, P, 'SD'); S.startMoveForTest(M2, Q, 'SD');
  const ev2 = steps(M2, 90);
  assert.equal(ev2.filter(e => e.type === 'psgPulse' && e.r === 'hit').length, 2, 'troca');
  assert.ok(Math.abs(P.x + Q.x) < 0.01, `simétrico: ${P.x} ${Q.x}`);
  assert.ok(P.x < Q.x, 'ninguém atravessou');
  // pétalas: cada beijo marca só a dona
  const M3 = match('perseguida', 300), [E, W] = M3.fighters;
  S.startMoveForTest(M3, E, 'SN');
  steps(M3, 80);
  assert.equal(E.psgN, 1); assert.equal(W.psgN, 0);
  assert.equal(E.psgTgt, 1, 'a flor está no rival da dona');
});
test('clone: o beijo em voo e o Convite pago seguem bit a bit iguais depois do structuredClone', () => {
  const M = match('storm', 420), [A] = M.fighters;
  S.startMoveForTest(M, A, 'SN');
  steps(M, 20);
  assert.ok(kisses(M).length === 1, 'beijo em voo');
  const plan = i => (i === 50 ? I.SPECIAL | I.DOWN : i % 9 === 0 ? I.LIGHT : 0);
  const hashes = MM => { const out = []; for (let i = 0; i < 160; i++) { if (i === 45) { MM.fighters[0].psgN = 3; MM.fighters[0].psgT = PETAL_T; } S.stepMatch(MM, [plan(i), i % 13 === 0 ? I.KICK : 0]); out.push(JSON.stringify([MM.fighters.map(F => [F.x, F.y, F.hp, F.st, F.mv, F.psgN, F.psgT]), MM.projectiles.map(P => [P.type, P.x, P.o])])); } return out; };
  const copy = structuredClone(M);
  assert.deepEqual(hashes(copy), hashes(M));
  // clone no meio do preparo do Convite pago
  const M2 = match('storm', 260), [A2] = M2.fighters;
  A2.psgN = 3; A2.psgT = PETAL_T;
  S.startMoveForTest(M2, A2, 'SD');
  steps(M2, 6);
  const c2 = structuredClone(M2);
  const tail = MM => { const out = []; for (let i = 0; i < 60; i++) { S.stepMatch(MM, [0, 0]); out.push(JSON.stringify(MM.fighters.map(F => [F.x, F.hp, F.st, F.mv, F.psgN]))); } return out; };
  assert.deepEqual(tail(c2), tail(M2));
  const r1 = playMatch(S, { p1: 'perseguida', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'perseguida', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
});
test('troca de round: sem carga, sem flores, sem alvo e sem marcas de ação', () => {
  const M = match('storm', 90), [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'LC');
  steps(M, 60);
  assert.equal(A.psgN, 1);
  assert.ok(A.psgActs.length > 0 && A.psgTgt === 1);
  const r0 = M.round;
  B.hp = 100; M.timer = 2;
  for (let i = 0; i < 900 && M.round === r0; i++) S.stepMatch(M, [0, 0]);
  assert.ok(M.round > r0, 'round seguinte');
  steps(M, 2);
  assert.equal(A.psgN, 0); assert.equal(A.psgT, 0);
  assert.equal(A.psgActs.length, 0);
  assert.equal(A.psgTgt, -1);
  assert.equal(A.psgPulseAt, -1);
  assert.equal(kisses(M).length, 0);
});

// ---------- combos e sequências ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'perseguida', p2: slot ? 'perseguida' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) hits++;
    rows.push({ key: [A.mv, A.mf, A.psgN, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, hits, side: Math.sign(B.x - A.x) * k, petals: A.psgN };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane; ← termina do outro lado', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      assert.equal(a.petals, 1, `${fin} x ${foe}: uma pétala`);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição difere ${dpos.toFixed(2)} u`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: termina com o rival do outro lado`);
    }
  }
});
test('a mesma entrada repetida faz as 3 etapas das dez sequências (contra storm e lava)', () => {
  const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const alvo of ['storm', 'lava']) for (const first in NEXT) {
    const M = match(alvo, 100), [A, B] = M.fighters, bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    const seq = []; let last = null, lastMf = 0;
    for (let i = 0; i < 240; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && i < 150 ? bit : 0), 0]);
      if (A.mv && (A.mv !== last || A.mf < lastMf)) seq.push(A.mv);
      last = A.mv; lastMf = A.mf;
    }
    const i1 = seq.indexOf(first), i2 = seq.indexOf(NEXT[first]), i3 = seq.indexOf(FIN[first]);
    if (!(i1 >= 0 && i2 > i1 && i3 > i2)) fails.push(`${alvo} ${first}: ${seq.slice(0, 6).join(' › ')}`);
  }
  assert.deepEqual(fails, []);
});

// ---------- supremo ----------
test('supremo Jardim ao Luar: 264 de dano, não exige nem gasta pétalas, a duração congela durante a cena', () => {
  const M = match('kane', 220), [A, B] = M.fighters;
  const add = sim('psgAddPetal');
  add(M, A, 9001);
  const t0 = A.psgT;
  A.meter = 100;
  const hp0 = B.hp;
  const ev = [];
  let tDuring = null;
  for (let i = 0; i < 420; i++) { ev.push(...steps(M, 1, i === 0 ? I.SUPER : 0)); if (M.cine && M.cine.f === 100) tDuring = A.psgT; }
  assert.ok(ev.some(e => e.type === 'cineStart'), 'cinemática');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  assert.equal(A.psgN, 1, 'não gastou a pétala');
  assert.ok(tDuring !== null && t0 - tDuring <= 40, `a duração andou na cena: ${t0} → ${tDuring}`);
  const M2 = match('kane', 220), [A2, B2] = M2.fighters;
  A2.meter = 100; const h2 = B2.hp;
  steps(M2, 1, I.SUPER); steps(M2, 420);
  assert.ok(h2 - B2.hp >= 260, 'sem pétalas também');
});

// ---------- IA ----------
test('IA: busca o beijo, completa as três notas e tenta o Convite em partidas reais nos níveis 4 e 8', () => {
  let used = 0, n = 0, tries = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, { p1: 'perseguida', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && (e.type === 'psgPetal' || e.type === 'psgConvite')) { mech++; if (e.type === 'psgConvite') tries++; } } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used >= 3, `mecânica em ${used} de ${n} partidas`);
  assert.ok(tries >= 1, `Convites fortes tentados: ${tries}`);
});

// ---------- testes cruzados (primeira prova da etapa 3) ----------
test('cruzado: Convite contra o Zé Bunda no chão', (t) => {
  if (!S.CHARS.zebunda) { t.skip('CHARS.zebunda ausente (o Zé Bunda ainda não carrega)'); return; }
  for (const d0 of [160, 240, 360]) {
    const r = convite(d0, { foe: 'zebunda' });
    assert.ok(r.pulse.some(e => e.r === 'hit'), `${d0}: acertou o Zé`);
    const dEnd = Math.abs(r.rows[r.rows.length - 1].d);
    assert.ok(dEnd >= 95 && dEnd <= 125, `${d0}: Zé terminou a ${dEnd.toFixed(1)}`);
    assert.equal(minSide(r.rows), 1, 'sem trocar de lado');
  }
});
test('cruzado: Convite contra o Pujithy em defesa', (t) => {
  if (!S.CHARS.pujithy) { t.skip('CHARS.pujithy ausente (o Pujithy ainda não carrega)'); return; }
  const r = convite(240, { foe: 'pujithy', b: () => I.BLOCK });
  assert.ok(r.ev.some(e => e.type === 'block' && e.slot === 1), 'o Pujithy defendeu');
  assert.ok(Math.abs(r.rows[r.rows.length - 1].d) >= 240 - 0.5, 'sem aproximação na guarda');
  assert.equal(r.A.psgN, 0);
  assert.ok(!r.ev.some(e => e.type === 'psgPetal'));
});

// ---------- auditoria e pureza ----------
const MOVE_SRC = ['perseguida', 'perseguida-special', 'perseguida-plus', 'perseguida-combos', 'perseguida-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['perseguida', 'perseguida-combo', 'perseguida-cine', 'perseguida-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-perseguida.js') + read('src/fighters/draw-perseguida-extra.js');
const SFX_SRC = read('src/audio/sfx-perseguida.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(psg\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(psg\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(psg\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(psg\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  const cine = MOVE_SRC.match(/CINE\.psg\w+ = \{[\s\S]*?\n\};/)[0], evs = cine.slice(cine.indexOf('events: ['), cine.indexOf('final: {'));
  for (const n of uniq(evs, /, '(psg\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinefx ausente: ${n}`);
  for (const n of ['cine.psgJardim', 'intro', 'victory', 'timeLose']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, DOM nem apresentação; todo global com o prefixo psg/PSG', () => {
  const src = (MOVE_SRC + read('src/fighters/perseguida.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const all = src + FX_SRC.replace(/\/\/.*$/gm, '') + SFX_SRC + read('src/fighters/draw-perseguida-rig.js') + read('src/fighters/draw-perseguida-motion.js');
  const tops = [...all.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(psg|PSG|Psg)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.psg* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  // cada arquivo com o caminho real (a cobertura do som sai por arquivo)
  const sctx = vm.createContext({ console });
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-perseguida.js']) new vm.Script(read(f), { filename: path.join(ROOT, f) }).runInContext(sctx);
  const { SFX } = new vm.Script('({ SFX })', { filename: 'perseguida-sfx-api.js' }).runInContext(sctx);
  const names = Object.keys(SFX).filter(k => k.startsWith('psg'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- os efeitos (só apresentação) ----------
// cada impacto, evento, mvfx, peça de cena e extra do supremo roda num contexto com stubs; tudo o que nasce de efeito
// psg* é desenhado em três idades com um canvas que recusa valor não finito. Não precisa da vista do elenco.
test('efeitos: impactos, eventos, mvfx, cena do supremo, beijo e gerente desenham valores finitos', () => {
  const born = [], calls = { sound: 0, shake: 0 };
  const stub = new Proxy({}, { get: () => () => {} });
  const ctx = vm.createContext({ console, Math, PROJ: S.PROJ, FXD: {}, FXP: { moves: {}, hitTypes: {}, events: {} }, MVFX_SFX: {}, ELEMENT_SFX: {}, PROJ_SFX: {},
    Supreme: { extra: {} }, Particles: { burst() {}, spawn() {} }, PT: {}, ScreenFX: stub, Decals: stub,
    Camera: { shake() { calls.shake++; } }, Sound: { sfx() { calls.sound++; } }, Music: { duck() {} },
    Kairos: stub, G: null, DT: 1 / 60 });
  ctx.Effects = { spawn(type, o) { const d = ctx.FXD[type]; const e = Object.assign({ type, life: d ? d.life : 0.3 }, o); born.push(e); return e; } };
  for (const f of ['src/engine/math.js', 'src/fx/perseguida.js', 'src/fx/perseguida-combo.js', 'src/fx/perseguida-cine.js', 'src/fx/perseguida-extra.js']) {
    new vm.Script(read(f), { filename: path.join(ROOT, f) }).runInContext(ctx);
  }
  const FX = new vm.Script('({ FXD, FXP, Supreme })', { filename: 'perseguida-fx-api.js' }).runInContext(ctx);
  const Sk = { hip: [0, -90], neck: [0, -150], sh: [4, -140], head: [6, -172], eF: [24, -120], hF: [46, -112], fistF: [50, -112], eB: [-20, -120],
    hB: [-40, -110], fistB: [-44, -110], kF: [12, -46], fF: [18, 0], kB: [-10, -46], fB: [-16, 0] };
  const view = { S: Sk, extra: { t: 6, glow: 1, land() {} } };
  const A = { slot: 0, x: -100, y: 0, face: 1, anim: 'intro', af: 10, st: 'attack', mv: 'SD~P', mf: 6, psgN: 2, psgT: 120, psgTgt: 1 };
  const D = { slot: 1, x: 100, y: 0, face: -1, st: 'idle', psgN: 3, psgT: 200, psgTgt: 0 };
  const M = { fighters: [A, D], cine: { id: 'psgJardim', f: 0, a: 0 }, frame: 30 };
  const G = { M, views: [view, view], frame: 30 };
  // impactos
  for (const [k, fn] of Object.entries(FX.FXP.hitTypes)) if (k.startsWith('psg')) for (const big of [0, 1]) fn(10, -120, big ? -1 : 1, big, 40 + big * 80);
  // eventos da simulação
  const evs = [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 3, renew: true }, { n: 2, target: -1, px: 0, py: -100 }, { r: 'miss', why: 'air' }, { r: 'miss', why: 'behind' },
    { r: 'miss', why: 'inv' }, { r: 'miss', why: 'far' }, { r: 'blocked' }, { r: 'hit' }, { tgt: -1, px: 0, py: -100 }];
  for (const [k, fn] of Object.entries(FX.FXP.events)) if (k.startsWith('psg')) for (const o of evs) fn(Object.assign({ slot: 0, target: 1, tgt: 1, px: 90, py: -120, x0: 100, x1: -20, cx: 0, side: 1, ax: -100 }, o), G);
  // mvfx dos golpes, quadro a quadro dos gestos de cena, pouso, salto e corrida
  for (const [k, fn] of Object.entries(FX.FXP.moves)) {
    if (!k.startsWith('psg') && !k.endsWith('.perseguida')) continue;
    for (const [anim, af] of [['intro', 10], ['intro', 46], ['victory', 20], ['idle', 3]]) { A.anim = anim; A.af = af; fn(A, view, { v: 900 }); }
    fn(A, { S: null, extra: null }, { v: 100 });
  }
  // extras do supremo
  for (const [k, fn] of Object.entries(FX.Supreme.extra)) if (k.startsWith('psg')) for (const kk of [0, 1, 2]) fn({ o: { k: kk } }, G, A, D);
  const kinds = new Set(born.map(e => e.type).filter(t => t.startsWith('psg')));
  assert.ok(kinds.size >= 14, `efeitos psg* nascidos: ${[...kinds].join(' ')}`);
  // desenha tudo o que nasceu em três idades; a cena do supremo em vários quadros da cinemática
  const c2d = mockCtx();
  for (const e of born) {
    const d = FX.FXD[e.type];
    if (!d || !e.type.startsWith('psg')) continue;
    for (const k of [0, 0.5, 0.95]) {
      for (const cf of e.type.startsWith('psgX') ? [0, 40, 80, 120, 160, 200, 214, 230] : [0]) {
        M.cine.f = cf; e.life = d.life || 0.3;
        d.draw(c2d, e, e.life * k, { M, alpha: 0.5 });
      }
    }
  }
  // fora da cena, as peças do supremo se apagam
  M.cine = null;
  for (const t of ['psgXScene', 'psgXFront']) { const e = { type: t, life: 6, cx: 0, side: 1 }; FX.FXD[t].draw(c2d, e, 1, { M, alpha: 0 }); assert.equal(e.life, 1, `${t} encerra fora da cena`); }
  // o beijo em voo e o gerente (flor dos dois lados e o aviso do Convite pago)
  for (const t of [0, 7, 30]) S.PROJ.psgBeijo.draw(c2d, { t, vx: t % 2 ? -400 : 400 }, 0, -120);
  for (const mf of [0, 8, 15]) { A.mf = mf; S.PROJ.psgMestre.draw(c2d, { x: 1e6, y: 0 }, 1e6, 0, G); }
  D.x = -300; S.PROJ.psgMestre.draw(c2d, { x: 1e6, y: 0 }, 1e6, 0, G);
  S.PROJ.psgMestre.draw(c2d, {}, 0, 0, { M: null });
  assert.ok(calls.sound > 20, `sons pedidos: ${calls.sound}`);
  assert.ok(calls.shake >= 1, 'o pulso sacode a câmera');
});

// ---------- a vista 5.0 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// cada arquivo roda como vm.Script próprio com o caminho real (a cobertura sai por arquivo); a API num script à parte
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  for (const f of [...simFiles(), ...views]) new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, PROJ, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, { filename: 'perseguida-view-api.js' }).runInContext(ctx);
  K.buildRoster();
  return K;
}
// o desenho do jogo roda com FX (efeitos, partículas, som) que não existem no contexto da vista: carrega os fx da
// Perseguida num contexto com stubs para medir o desenho do projétil, do gerente e dos efeitos
function fxCtx(K) {
  const calls = { sound: 0 };
  const stub = new Proxy({}, { get: () => () => {} });
  const ctx = vm.createContext({ console, Math, PROJ: K.PROJ, FXD: {}, FXP: { moves: {}, hitTypes: {}, events: {} }, MVFX_SFX: {}, ELEMENT_SFX: {}, PROJ_SFX: {},
    Supreme: { extra: {} }, Effects: { spawn() { return {}; } }, Particles: { burst() {}, spawn() {} }, PT: {}, Camera: { shake() {} }, ScreenFX: stub, Decals: stub,
    Sound: { sfx() { calls.sound++; } }, Music: { duck() {} }, G: null, DEG: Math.PI / 180, TAU: Math.PI * 2, DT: 1 / 60 });
  for (const f of ['src/engine/math.js', 'src/fx/perseguida.js', 'src/fx/perseguida-combo.js', 'src/fx/perseguida-cine.js', 'src/fx/perseguida-extra.js']) {
    new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: path.join(root, f) }).runInContext(ctx);
  }
  return { ctx, calls };
}
function mockCtx(log) {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const rec = n => { if (log) log.push(n); };
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    moveTo(x, y) { check(x, y); rec('moveTo'); }, lineTo(x, y) { check(x, y); rec('lineTo'); }, quadraticCurveTo(...a) { check(...a); rec('quad'); }, bezierCurveTo(...a) { check(...a); rec('bez'); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); rec('arc'); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); rec('ellipse'); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); rec('fillRect'); }, rect(...a) { check(...a); }, stroke() { rec('stroke'); }, fill() { rec('fill'); },
    fillText(s, x, y) { check(x, y); rec('text'); }, strokeText(s, x, y) { check(x, y); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex && ex.sane(), `${label}: aparelho (véu, contas, vestido) com valor não finito`);
}
test('vista 5.0: partida inteira contra a IA; esqueleto, véu, contas e vestido finitos; o pano não estica além de 1,15×', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.perseguida, 'perfil registrado');
  const M = K.createMatch({ p1: 'perseguida', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.perseguida.look;
  let f = 0, maxStretch = 0, labels = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0];
    maxStretch = Math.max(maxStretch, vs[0].extra.stretch());
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      L.hudDraw(ctx, M, F, { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 });
      const lb = L.hudLabel(M, F, M.fighters[1]);
      assert.ok(lb && lb.text, 'rótulo');
      labels.add(lb.text);
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(maxStretch <= 1.15, `o pano esticou ${maxStretch.toFixed(3)}`);
  assert.equal(vs[0].extra.resets, 0, 'o aparelho nunca disparou');
  assert.ok(labels.size >= 2, `rótulos ${[...labels].join(' / ')}`);
});
test('o pano anda 1500 quadros sem esticar, com as fileiras do vestido sem cruzar', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'perseguida', p2: 'kane', seed: 3, skipIntro: true });
  const v = K.makeFighterView(M.fighters[0], 0);
  let maxS = 0, cross = 0;
  for (let i = 0; i < 1500; i++) {
    const bits = (i % 400) < 180 ? K.IN.RIGHT : (i % 400) < 300 ? K.IN.LEFT : (i % 400) === 330 ? K.IN.UP : 0;
    K.stepMatch(M, [bits, 0]);
    v.step(M.fighters[0], M.hitstop > 0);
    maxS = Math.max(maxS, v.extra.stretch());
    cross += v.extra.crossed();
  }
  assert.ok(maxS <= 1.15, `esticou ${maxS.toFixed(3)}`);
  assert.equal(cross, 0, 'fileiras cruzadas');
});
test('aviso do pulso legível sem som: o gerente desenha a seta e o aro só no preparo, sem chamar som', () => {
  const K = viewCtx(), X = fxCtx(K);
  const M = K.createMatch({ p1: 'perseguida', p2: 'storm', seed: 5, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -120; B.x = 120; A.face = 1; B.face = -1;
  K.stepMatch(M, [0, 0]);
  const P = M.projectiles.find(p => p.type === 'psgMestre');
  assert.ok(P, 'gerente');
  assert.equal(typeof K.PROJ.psgMestre.draw, 'function');
  const G = { M, frame: M.frame, views: M.fighters.map((F, i) => K.makeFighterView(F, i)) };
  const draw = () => { const log = []; K.PROJ.psgMestre.draw(mockCtx(log), P, P.x, P.y, G); return log.filter(n => n === 'stroke' || n === 'fill').length; };
  const idle = draw();
  A.psgN = 3; A.psgT = PETAL_T;
  K.startMove(M, A, 'SD', 0);
  K.stepMatch(M, [0, 0]); K.stepMatch(M, [0, 0]);
  assert.equal(A.mv, 'SD~P');
  const s0 = X.calls.sound;
  const prep = draw();
  assert.ok(prep > idle + 6, `seta e aro desenhados (${idle} → ${prep})`);
  assert.equal(X.calls.sound, s0, 'o aviso não depende de som');
  assert.ok(X.ctx.FXP.moves.psgConviteFx, 'mvfx do Convite');
  // com pétalas, a flor aparece no ombro do alvo
  A.mv = null; A.st = 'idle'; A.psgN = 2; A.psgTgt = 1;
  assert.ok(draw() > idle, 'flor no ombro do alvo');
});
test('o boneco da seleção (sem estado de luta, env.M null) desenha a Perseguida em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'perseguida', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  const fids = Object.keys(K.CHARS.perseguida.anims).filter(k => k.startsWith('fid.'));
  assert.ok(fids.length >= 3, 'três gestos soltos');
  for (const anim of ['idle', 'intro', 'victory', 'timeLose', ...fids]) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});
