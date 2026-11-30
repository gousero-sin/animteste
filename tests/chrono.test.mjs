// Testes do Mestre das Horas (porte 4.5): identidade, cada golpe, a Corda (ganhos, custos, teto, tique), o Guardado
// (taxa, teto, envelhecimento, sem cinemática, sem recuperar duas vezes), o Retrocesso e o Fora de Hora, as versões sem
// corda, a Hora Parada com as três travas, o Rebobinar, o teto de objetos, as entidades sem corpo (relógio, arrasto e
// mostrador: sólidas, longe de tudo e com o rival como dono, invisíveis para a IA; round novo e supremo), os dez combos fluidos, o supremo (270; 294 à Meia-Noite), a simetria slot 0 / slot 1 com a partida
// espelhada, determinismo, a IA, os nomes que ninguém confere, os sons e a vista 4.5 com o Puppet.
// Rodar: node --test tests/chrono.test.mjs. Rival: tide, koi ou kane (e dream no espelho: tira vida no próprio passo).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPorte, porteFiles, PORTE_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('chrono');
const I = S.IN;
const C = S.CHARS.chrono;
const sim = name => C.onTick.constructor(`return ${name}`)();
const K_ = Object.fromEntries(['HRS_BACK', 'HRS_MAX', 'HRS_START', 'HRS_TICK', 'HRS_SAVE_MAX', 'HRS_OFF_T', 'HRS_DEAD_T', 'HRS_HANG_T', 'HRS_STOP_R'].map(k => [k, sim(k)]));

function match(dist = 200, foe = 'tide', o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'chrono', p2: foe, seed: 3, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  return M;
}
function steps(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    ev.push(...M.events.map(e => Object.assign({ fr: M.frame }, e)));
  }
  return ev;
}
const hits = (ev, slot = 0) => ev.filter(e => (e.type === 'hit' || e.type === 'cineHit') && e.slot === slot);
const dmgOf = ev => hits(ev).reduce((s, e) => s + e.dmg, 0);
// as entidades sem corpo guardam o slot do Mestre em P.hrs (o dono, P.owner, é o rival)
const ents = (M, type, slot = 0) => M.projectiles.filter(P => !P.dead && (P.hrs !== undefined ? P.hrs : P.owner) === slot && P.type === type);
// passado pronto: 80 quadros parado (o Atrasado e o anel de vida existem)
const warm = (M, n = 80) => steps(M, n);
const go = (M, F, id) => S.startMoveForTest(M, F, id);

test('identidade: motor 4.5, 49 golpes com nome, frases, números da ficha e peças físicas', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Mestre das Horas'); assert.equal(C.short, 'HORAS'); assert.equal(C.glyph, '時');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
  assert.doesNotMatch(C.desc, /motor/i);
  const st = C.stats;
  assert.deepEqual([st.hp, st.walkF, st.walkB, st.run, st.dashV, st.jumpV, st.jump2V, st.gravity, st.fallMax, st.maxJumps, st.airDashes, st.weight], [930, 258, 228, 610, 1000, 1330, 1060, 3300, 1550, 2, 1, 0.95]);
  assert.equal(C.R.weapon, 'clockhand');
  assert.equal(C.look.accent, '#d0a24a'); assert.equal(C.look.glowRGB, '240,196,112'); assert.equal(C.look.smearRGB, '157,185,242');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.hrs).join(' '), 'cape:mantle waist:coat');
  assert.equal(C.look.idleFn, undefined, 'sem look.idleFn (o tique é do perfil de movimento)');
  const rig = fs.readFileSync(new URL('../src/fighters/draw-chrono-rig.js', import.meta.url), 'utf8');
  // o avental de couro é uma placa 3×6 com mola de ângulo (o pano virava prancha); ver o teste da vista
  assert.match(rig, /HRS_APRON_COLS = 3, HRS_APRON_ROWS = 6\b/); assert.match(rig, /apron: hrsApronNew\(\)/);
  assert.match(rig, /new PhysRope\(HRS_CHAIN_N,/); assert.match(rig, /HRS_CHAIN_N = 14\b/); assert.match(rig, /new OrbitSwarm\(HRS_GEAR_N,/); assert.match(rig, /HRS_GEAR_N = 4\b/);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-chrono-motion.js', import.meta.url), 'utf8'), /defineMotion\('chrono', \{/);
  // nomes dos vizinhos que não podem aparecer
  for (const id in C.moves) assert.doesNotMatch(C.moves[id].name, /sino|badalada|areia|ampulheta|eco\b/i, id);
  assert.deepEqual([K_.HRS_BACK, K_.HRS_MAX, K_.HRS_START, K_.HRS_TICK, K_.HRS_SAVE_MAX, K_.HRS_OFF_T, K_.HRS_DEAD_T, K_.HRS_HANG_T], [72, 12, 4, 150, 45, 12, 180, 26]);
});

test('sem sobra do kit velho: nada com o prefixo antigo nos arquivos dele', () => {
  const files = ['src/fighters/chrono.js', 'src/fighters/draw-chrono-rig.js', 'src/fighters/draw-chrono.js', 'src/fighters/draw-chrono-motion.js', 'src/moves/chrono.js', 'src/moves/chrono-special.js',
    'src/moves/chrono-plus.js', 'src/moves/chrono-combos.js', 'src/fx/chrono.js', 'src/fx/chrono-combo.js', 'src/fx/chrono-cine.js', 'src/audio/sfx-chrono.js'];
  for (const f of files) {
    const src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(src, /\bch[A-Z][A-Za-z]+\b|\bCH_[A-Z]|chrono[A-Z]\w+|horaFinal\b|rewindBolt|sandCloud|AI_DATA\.chrono/, f);
  }
  for (const k of ['rewindBolt', 'sandCloud', 'chDrag', 'chEchoCut', 'chQuake']) assert.equal(S.PROJ[k], undefined, k);
});

// ---------- cada golpe ----------
test('todo golpe de chão acerta o rival parado a 60, 90 e 110 (contra tide e koi)', () => {
  const skip = new Set(['SN', 'X', 'LU2', 'KU2']);   // SN não bate com corda; X é o supremo; LU2/KU2 perseguem no ar
  for (const foe of ['tide', 'koi']) for (const id in C.moves) {
    const mv = C.moves[id];
    if (mv.air || skip.has(id)) continue;
    for (const d of [60, 90, 110]) {
      const M = match(d, foe); warm(M); M.fighters[0].hrsCorda = 12;
      go(M, M.fighters[0], id);
      const ev = steps(M, mv.total + 70);
      assert.ok(hits(ev).length >= 1, `${id} contra ${foe} a ${d}`);
    }
  }
});

test('os aéreos acertam: de cima no rival em pé, ou no ar', () => {
  const run = (id, ay, by, d) => {
    const M = match(d); const [A, B] = M.fighters; steps(M, 4);
    A.y = ay; A.st = 'air'; A.anim = 'fall'; A.vy = 0;
    if (by) { B.y = by; B.st = 'air'; B.anim = 'fall'; B.vy = -300; }
    go(M, A, id);
    return hits(steps(M, 70)).length;
  };
  for (const id of ['JL', 'JK', 'JH', 'JLD', 'JHD', 'JKD', 'JS', 'JSD']) assert.ok(run(id, -150, 0, 70) + run(id, -200, -120, 80) >= 1, id);
  // a Queda Cronometrada solta o anel de choque no pouso (um só)
  const M = match(260); const A = M.fighters[0]; steps(M, 4); A.y = -200; A.st = 'air'; A.anim = 'fall'; go(M, A, 'JSD');
  const ev = steps(M, 60);
  assert.equal(ev.filter(e => e.type === 'proj' && e.ptype === 'hrsRing').length, 1);
});

// ---------- a Corda ----------
test('Corda: começa em 4, +1 a cada 150 quadros (o tique), teto 12', () => {
  const M = match(600); const A = M.fighters[0];
  assert.equal(A.hrsCorda, 4);
  steps(M, 148); assert.equal(A.hrsCorda, 4);   // o match() já andou um quadro
  steps(M, 1); assert.equal(A.hrsCorda, 5);
  A.hrsCorda = 12; steps(M, 400); assert.equal(A.hrsCorda, 12);
});

test('Corda: +1 por leve ou chute, +2 por pesado ou especial de corpo; bloqueado e apanhar não dão nada', () => {
  const gain = (id, d = 90, b = 0) => { const M = match(d); const A = M.fighters[0]; warm(M, 20); const c = A.hrsCorda; go(M, A, id); steps(M, C.moves[id].total + 30, 0, b); return A.hrsCorda - c; };
  assert.equal(gain('L1'), 1); assert.equal(gain('K'), 1); assert.equal(gain('H'), 2); assert.equal(gain('SF'), 2); assert.equal(gain('HB'), 2);
  assert.equal(gain('L1', 90, I.BLOCK), 0, 'bloqueado'); assert.equal(gain('H', 90, I.BLOCK), 0, 'pesado bloqueado');
  assert.equal(gain('L1', 400), 0, 'no vazio');
  // apanhar não dá nada
  const M = match(90); const [A, B] = M.fighters; warm(M, 20); const c = A.hrsCorda; go(M, B, 'L1'); steps(M, 30);
  assert.ok(A.hp < A.hpMax); assert.equal(A.hrsCorda, c);
});

test('Chave de Corda: +2 no acerto ou no bloqueio (uma vez), nada no vazio', () => {
  const run = (d, b) => { const M = match(d); const A = M.fighters[0]; warm(M, 20); A.hrsCorda = 0; go(M, A, 'HD'); steps(M, 60, 0, b); return A.hrsCorda; };
  assert.equal(run(90, 0), 2); assert.equal(run(90, I.BLOCK), 2); assert.equal(run(420, 0), 0);
});

// ---------- o Guardado ----------
test('Guardado: metade do dano dos últimos 72 quadros, teto 45, taxa 0,6 com Corda 9 ou mais, e envelhece', () => {
  const M = match(600); const A = M.fighters[0]; warm(M);
  assert.equal(A.hrsSaved, 0);
  A.hp -= 51; steps(M, 2); assert.equal(A.hrsSaved, 25);
  A.hrsCorda = 9; steps(M, 2); assert.equal(A.hrsSaved, 30);
  A.hrsCorda = 4; A.hp -= 100; steps(M, 2); assert.equal(A.hrsSaved, 45, 'teto');
  steps(M, 80); assert.equal(A.hrsSaved, 0, 'o que passou de 1,2 s some');
  // a vida de 72 quadros atrás vale por inteiro até o quadro 72 e some no 73
  A.hp -= 40; steps(M, 1); assert.equal(A.hrsSaved, 20); steps(M, 70); assert.equal(A.hrsSaved, 20); steps(M, 3); assert.equal(A.hrsSaved, 0);
});

test('Guardado: dano de cinemática não entra (supremo do rival)', () => {
  const M = match(150, 'koi'); const [A, B] = M.fighters; warm(M); B.meter = 100;
  const hp0 = A.hp; go(M, B, 'X');
  let saw = false;
  for (let i = 0; i < 520; i++) { steps(M, 1); if (M.cine) saw = true; if (saw && !M.cine) break; }
  assert.ok(saw && A.hp < hp0 - 200, 'o supremo do koi entrou');
  steps(M, 3);
  assert.equal(A.hrsSaved, 0, 'nada de cinemática no Guardado');
});

// ---------- Retrocesso ----------
test('Retrocesso: custa 3, corre o próprio caminho de ré até o Atrasado, invulnerável, e devolve o Guardado uma vez só', () => {
  const M = match(700); const [A, B] = M.fighters; warm(M, 10);
  steps(M, 80, I.RIGHT);
  const past = S.histAt(A, 72), x0 = A.x;
  assert.ok(x0 - past.x > 150, 'andou');
  A.hp -= 60; steps(M, 2);
  const saved = A.hrsSaved, hp0 = A.hp, c0 = A.hrsCorda;
  assert.equal(saved, 30);
  const target = S.histAt(A, 72).x;
  go(M, A, 'SN');
  assert.equal(A.hrsCorda, c0 - 3);
  const xs = [];
  for (let i = 0; i < 12; i++) { steps(M, 1); xs.push(A.x); assert.ok(A.inv > 0, `invulnerável no quadro ${i + 1}`); }
  for (let i = 3; i < 12; i++) assert.ok(xs[i] <= xs[i - 1], 'marcha à ré');
  assert.ok(Math.abs(A.x - target) < 30, `chegou ao Atrasado (${A.x} × ${target})`);
  assert.equal(A.hp, hp0 + saved);
  assert.ok(A.hrsOffT > 0, 'Fora de Hora');
  steps(M, 3); assert.equal(A.hrsSaved, 0, 'o anel foi igualado: nada para recuperar de novo');
  // segundo Retrocesso logo depois: não devolve nada
  A.hrsCorda = 12; steps(M, 40); const hp1 = A.hp; go(M, A, 'SN'); steps(M, 30); assert.equal(A.hp, hp1);
  void B;
});

test('Fora de Hora: apanhar nos 12 quadros da chegada zera a Corda e pára o relógio por 180 quadros (sem tique)', () => {
  const M = match(120); const [A, B] = M.fighters; warm(M); A.hrsCorda = 10;
  go(M, A, 'SN'); steps(M, 13);
  assert.ok(A.hrsOffT > 0);
  A.mv = null; A.st = 'idle'; A.inv = 0;
  go(M, B, 'L1'); const ev = steps(M, 12);
  assert.ok(ev.some(e => e.type === 'hrsBroken'));
  assert.equal(A.hrsCorda, 0); assert.ok(A.hrsDeadT > 160);
  steps(M, 170); assert.equal(A.hrsCorda, 0, 'relógio parado: sem tique');
  steps(M, 200); assert.equal(A.hrsCorda, 1, 'voltou a andar');
  // fora da janela, apanhar não zera
  const M2 = match(120); const [A2, B2] = M2.fighters; warm(M2); A2.hrsCorda = 10; go(M2, A2, 'SN'); steps(M2, 40); go(M2, B2, 'L1'); steps(M2, 14);
  assert.ok(A2.hp < A2.hpMax); assert.equal(A2.hrsCorda, 7);
});

test('sem Corda: Recuo do Relojoeiro (70 para trás, vulnerável, corte curto), só o estalo, mostrador rachado', () => {
  let M = match(60); let [A, B] = M.fighters; warm(M); A.hrsCorda = 2; const x0 = A.x;
  go(M, A, 'SN'); assert.equal(A.hrsDry, 1); assert.equal(A.hrsCorda, 2);
  steps(M, 6); assert.equal(A.inv, 0, 'sem invulnerabilidade');
  const ev = steps(M, 30, 0, I.RIGHT);
  assert.ok(Math.abs((x0 - A.x) - 70) < 6, `recuou ${x0 - A.x}`);
  assert.deepEqual(hits(ev).map(e => e.dmg), [34], 'o corte curto pega quem vem atrás');
  // Hora Parada sem corda: só o estalo de 30, sem Suspenso e sem mostrador
  M = match(150); [A, B] = M.fighters; warm(M); A.hrsCorda = 2; A.hrsTickT = 0; go(M, A, 'SD');
  const ev2 = steps(M, 40);
  assert.deepEqual(hits(ev2).map(e => e.dmg), [30]); assert.ok(!ev2.some(e => e.type === 'hrsHang')); assert.equal(ents(M, 'hrsStop').length, 0); assert.equal(A.hrsCorda, 2);
  // Rebobinar sem corda: 30, sem arrasto
  M = match(300); [A, B] = M.fighters; warm(M); A.hrsCorda = 3; A.hrsTickT = 0; go(M, A, 'SB');
  const ev3 = steps(M, 70);
  assert.deepEqual(hits(ev3).map(e => e.dmg), [30]); assert.ok(!ev3.some(e => e.type === 'hrsDragged')); assert.equal(A.hrsCorda, 3);
});

// ---------- Hora Parada ----------
test('Hora Parada: custa 3; o estalo (40) suspende o rival 26 quadros onde está, no chão e no ar, sem `frozen`', () => {
  for (const air of [false, true]) {
    const M = match(150); const [A, B] = M.fighters; warm(M); A.hrsCorda = 5;
    if (air) { B.y = -160; B.vy = -200; B.st = 'air'; B.anim = 'fall'; }
    go(M, A, 'SD'); assert.equal(A.hrsCorda, 2);
    let at = null, n = 0, freed = false;
    for (let i = 0; i < 70; i++) {
      const ev = steps(M, 1);
      if (ev.some(e => e.type === 'hrsRelease')) freed = true;
      if (ev.some(e => e.type === 'hrsHang')) { at = [B.x, B.y]; assert.deepEqual(hits(ev).map(e => e.dmg), [40]); continue; }
      if (at && !freed && B.anim === 'hrsHang') { n++; assert.deepEqual([B.x, B.y], at, 'não desliza'); assert.notEqual(B.st, 'frozen'); assert.equal(B.vx, 0); }
    }
    assert.ok(at, 'suspendeu'); assert.ok(n >= 24 && n <= 34, `suspenso ${n} quadros`);
    if (air) assert.ok(at[1] < -60, 'no ar');
  }
});

test('Hora Parada: o Suspenso não é empurrado, e vale uma vez por sequência', () => {
  const M = match(120); const [A, B] = M.fighters; warm(M); A.hrsCorda = 12;
  go(M, A, 'SD'); steps(M, 16);
  assert.equal(B.anim, 'hrsHang'); const bx = B.x;
  // o Mestre larga o golpe e anda para dentro dele: o rival não sai do lugar
  A.mv = null; A.st = 'idle'; steps(M, 14, I.RIGHT);
  assert.equal(B.x, bx);
  // de novo na mesma sequência: bate, mas não suspende
  A.mv = null; A.st = 'idle'; A.x = B.x - 120; go(M, A, 'SD'); const ev = steps(M, 20);
  assert.equal(hits(ev).length, 1); assert.ok(!ev.some(e => e.type === 'hrsHang'), 'uma vez por sequência');
  steps(M, 120); assert.equal(A.hrsPaused, 0, 'volta a valer quando o rival sai do atordoamento');
});

test('Hora Parada: o mostrador desfaz projétil fraco do rival e deixa passar o que não deve desfazer', () => {
  const M = match(700, 'koi'); const [A, B] = M.fighters; warm(M); A.hrsCorda = 12;
  go(M, A, 'SD'); steps(M, 14);
  assert.equal(ents(M, 'hrsStop').length, 1);
  const P = S.spawnProjectile(M, B, A, 'koiSquirt', {}); P.x = A.x + 120; P.x0 = P.x; P.vx = -400; P.range = 600;
  const ev = steps(M, 6);
  assert.ok(ev.some(e => e.type === 'hrsUndo'), 'desfez o esguicho'); assert.equal(ents(M, 'koiSquirt', 1).length, 0);
  // o relógio e o arrasto de um outro Mestre (entidades sem choque) não são desfeitos
  const M2 = match(120, 'chrono'); const [A2, B2] = M2.fighters; warm(M2); A2.hrsCorda = 12; go(M2, A2, 'SD'); steps(M2, 30);
  assert.equal(ents(M2, 'hrsRelogio', 1).length, 1); void B2;
});

// ---------- Rebobinar ----------
test('Rebobinar: 4 de Corda pagos ao soltar; quem o mostrador acerta volta para onde estava 72 quadros antes; bloqueado não arrasta', () => {
  const M = match(300); const [A, B] = M.fighters; warm(M, 10);
  steps(M, 70, 0, I.RIGHT);    // o rival recua (para a direita dele é para longe)
  const far = B.x; A.hrsCorda = 6;
  go(M, A, 'SB'); steps(M, 8); assert.equal(A.hrsCorda, 6, 'ainda não pagou'); steps(M, 2); assert.equal(A.hrsCorda, 2, 'pago ao soltar');
  let ev = [], back = null;
  for (let i = 0; i < 90 && !back; i++) { ev = ev.concat(steps(M, 1)); if (ev.some(e => e.type === 'hrsDragged')) back = S.histAt(B, 72); }
  assert.ok(back, 'arrastou'); assert.deepEqual(hits(ev).map(e => e.dmg), [44]);
  steps(M, 14);
  assert.ok(Math.abs(B.x - far) > 60, `voltou (${far} → ${B.x})`);
  assert.equal(A.hrsCorda, 3, '+1 pelo acerto do mostrador');
  // bloqueado: sem arrasto
  const M2 = match(300); const [A2] = M2.fighters; warm(M2); A2.hrsCorda = 6; go(M2, A2, 'SB');
  const ev2 = steps(M2, 80, 0, I.BLOCK);
  assert.ok(ev2.some(e => e.type === 'block')); assert.ok(!ev2.some(e => e.type === 'hrsDragged'));
});

test('teto de objetos: no máximo um mostrador de Hora Parada e um do Rebobinar; as entidades sem corpo ficam fora do palco', () => {
  const M = match(900); const [A] = M.fighters; warm(M); A.hrsCorda = 12;
  for (let k = 0; k < 2; k++) { A.mv = null; A.st = 'idle'; go(M, A, 'SD'); steps(M, 16); A.hrsCorda = 12; }
  assert.equal(ents(M, 'hrsStop').length, 1);
  for (let k = 0; k < 2; k++) { A.mv = null; A.st = 'idle'; go(M, A, 'SB'); steps(M, 14); A.hrsCorda = 12; }
  assert.equal(ents(M, 'hrsDial').length, 1);
  for (const P of ents(M, 'hrsRelogio')) { assert.ok(P.y < -5000); assert.equal(S.PROJ.hrsRelogio.active(P), false); }
  assert.equal(ents(M, 'hrsRelogio').length, 1);
});

// a IA do motor (src/ai/ai.js) e a de vários kits procuram "projétil do rival" só pelo dono e pela distância
test('entidades sem corpo (relógio, arrasto e mostrador): sólidas, longe de tudo, com o rival como dono; nenhuma busca de tiro as acha', () => {
  const M = match(150); const [A, B] = M.fighters; warm(M); A.hrsCorda = 12;
  go(M, A, 'SD'); steps(M, 14);
  const P = ents(M, 'hrsStop')[0];
  assert.ok(P, 'mostrador'); assert.ok(P.t > 1000 && P.t < 1060, `mostrador velho de nascença (${P.t})`); assert.ok(Math.abs(P.hx - A.x) < 80, 'o centro de verdade fica em hx');
  // o arrasto de um combo
  C.onTick.constructor('P', 's', 'return hrsGhost(P, s)')(S.spawnProjectile(M, A, B, 'hrsDrag', { pts: [[B.x, 0, 30]] }), 0);
  const ghosts = M.projectiles.filter(Q => !Q.dead && Q.hrs !== undefined);
  assert.deepEqual([...new Set(ghosts.map(Q => Q.type))].sort(), ['hrsDrag', 'hrsRelogio', 'hrsStop']);
  for (const Q of ghosts) {
    assert.ok(S.PROJ[Q.type].solid, `${Q.type} sólido`); assert.equal(Q.owner, 1 - Q.hrs, `${Q.type}: o dono é o rival`);
    assert.ok(Q.x > 1e5 && Q.y < -5000, `${Q.type} longe de tudo`);
  }
  // as buscas de tiro que existem no jogo (ai.js:288, wind-special, ice-special, dormam/magnus/sanctum/vitra-special)
  const O = A, F = B;
  assert.ok(!M.projectiles.some(Q => !Q.dead && Q.owner === O.slot && Q.hrs !== undefined), 'dono = Mestre');
  assert.ok(!ghosts.some(Q => Q.owner !== F.slot && Math.abs(Q.x - F.x) < 340), 'perto do rival');
  assert.ok(!ghosts.some(Q => Q.owner === F.slot && !S.PROJ[Q.type].solid), 'projétil próprio do rival (ownProjectiles)');
  // o estalo vive 3 quadros; o mostrador, 60
  const M2 = match(150); const [A2] = M2.fighters; warm(M2); A2.hrsCorda = 12; go(M2, A2, 'SD');
  let snap = 0, stop = 0;
  for (let i = 0; i < 90; i++) { steps(M2, 1); if (ents(M2, 'hrsSnap').length) snap++; if (ents(M2, 'hrsStop').length) stop++; }
  // (a pausa do acerto não conta: o projStep não anda nela)
  assert.equal(S.PROJ.hrsSnap.life, 3); assert.ok(snap >= 1 && snap <= 6, `estalo ${snap} quadros`);
  assert.equal(S.PROJ.hrsStop.life, 1060); assert.ok(stop >= 59 && stop <= 64, `mostrador ${stop}`);
});

test('entidade do relógio: uma por round, recriada no round novo; atravessa o supremo dele (sólida) e o anel é igualado; a Corda volta a 4', () => {
  const M = match(200); const [A, B] = M.fighters; warm(M);
  assert.equal(ents(M, 'hrsRelogio').length, 1);
  A.meter = 100; A.hrsCorda = 9; go(M, A, 'X');
  let saw = false;
  for (let i = 0; i < 520; i++) { steps(M, 1); if (M.cine) { saw = true; assert.equal(ents(M, 'hrsRelogio').length, 1, 'na cena'); } if (saw && !M.cine) break; }
  steps(M, 3);
  assert.equal(ents(M, 'hrsRelogio').length, 1, 'depois do supremo'); assert.equal(A.hrsCorda, 4);
  assert.ok(A.hrsLog.every(v => v === A.hp), 'anel igualado depois da cena');
  // round novo
  steps(M, 240);
  B.hp = 1; A.x = B.x - 90 * A.face; A.mv = null; A.st = 'idle'; A.hrsCorda = 11; go(M, A, 'L1'); steps(M, 20);
  for (let i = 0; i < 600 && M.round === 1; i++) steps(M, 1);
  assert.equal(M.round, 2);
  for (let i = 0; i < 400 && M.phase !== 'fight'; i++) steps(M, 1);
  steps(M, 2);
  assert.equal(A.hrsCorda, 4); assert.equal(ents(M, 'hrsRelogio').length, 1); assert.equal(A.hrsSaved, 0);
});

// ---------- sequências e combos fluidos ----------
const SEQ = [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'], ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB']];
function chain(seq, d, foe) {
  const M = match(d, foe); const [A, B] = M.fighters; warm(M, 20); A.hrsTickT = -9999; const side0 = Math.sign(B.x - A.x), c0 = A.hrsCorda;
  let i = 0; const nh = [0, 0, 0]; let dmg = 0;
  go(M, A, seq[0]);
  for (let t = 0; t < 280; t++) {
    S.stepMatch(M, [0, 0]);
    for (const e of M.events) if (e.type === 'hit' && e.slot === 0) { nh[i]++; dmg += e.dmg; }
    if (A.st === 'attack' && A.mv === seq[i] && i < 2 && A.confirmed && !M.hitstop) {
      const mv = C.moves[A.mv];
      if (A.mf >= mv.cw[0] + 1 && A.mf <= mv.cw[1]) { i++; go(M, A, seq[i]); }
    }
  }
  return { nh, dmg, swapped: Math.sign(B.x - A.x) !== side0, corda: A.hrsCorda - c0, A, B };
}
test('as dez sequências encadeiam as 3 etapas e todos os acertos do combo fluido entram (tide, koi e kane; 90 e 110)', () => {
  for (const foe of ['tide', 'koi', 'kane']) for (const d of [90, 110]) for (const seq of SEQ) {
    const r = chain(seq, d, foe), need = C.moves[seq[2]].hits.length;
    assert.deepEqual(r.nh, [1, 1, need], `${seq.join('›')} contra ${foe} a ${d}`);
    assert.ok(Number.isFinite(r.A.x) && Number.isFinite(r.B.x) && Number.isFinite(r.A.y));
  }
});
test('combos fluidos: dano de tabela nas faixas (leve 110–135, chute 125–150), não gastam Corda e dão +1 por acerto até 3', () => {
  for (const seq of SEQ) {
    const mv = C.moves[seq[2]], total = mv.hits.reduce((s, h) => s + h.dmg, 0), kick = seq[2][0] === 'K';
    assert.ok(total >= (kick ? 125 : 110) && total <= (kick ? 150 : 135), `${seq[2]}: ${total}`);
    assert.ok(mv.multi && mv.cancel.includes('X'), seq[2]);
    const r = chain(seq, 90, 'tide');
    // etapa 1 e 2 dão +1 cada; o combo dá no máximo 3
    assert.equal(r.corda, 2 + Math.min(3, mv.hits.length), `${seq[2]}: Corda +${r.corda}`);
  }
});
test('Volta do Ponteiro, Segundo Perdido e Hora Trocada terminam com o rival do outro lado', () => {
  for (const id of ['LCB', 'KCF', 'KCB']) assert.ok(chain(SEQ.find(s => s[2] === id), 90, 'tide').swapped, id);
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'KC', 'KCD', 'KCU']) assert.ok(!chain(SEQ.find(s => s[2] === id), 90, 'tide').swapped, id);
});

// ---------- supremo ----------
test('supremo Hora Final: 270 de dano; à Meia-Noite (Corda 12) 294; leva toda a Corda e ela volta a 4', () => {
  for (const [corda, want] of [[0, 270], [5, 280], [12, 294]]) {
    const M = match(220); const [A, B] = M.fighters; warm(M); A.meter = 100; A.hrsCorda = corda;
    const hp = B.hp; go(M, A, 'X');
    let saw = false, mid = null;
    for (let i = 0; i < 520; i++) { steps(M, 1); if (M.cine) { saw = true; if (M.cine.f === 100) mid = A.hrsCorda; } if (saw && !M.cine) break; }
    assert.ok(saw, 'cinemática'); assert.equal(hp - B.hp, want, `Corda ${corda}`);
    assert.equal(mid, 0, 'a cena leva a Corda'); assert.equal(A.hrsCorda, 4);
    assert.ok(Number.isFinite(B.x) && Math.abs(B.x) <= 1000);
  }
  assert.ok(C.moves.X.super && C.moves.X.freeze === 22 && C.moves.X.s === 26);
});

// ---------- simetria e determinismo ----------
// a mesma luta roteirizada com os slots trocados e o palco espelhado: Corda, Guardado, caminho e vida iguais quadro a
// quadro, com os três verbos no meio. Roteiro 1: o Retrocesso devolve vida (contra kane e dream) e o Rebobinar arrasta.
// Roteiro 2: a Hora Parada suspende no chão (depois de dois leves) e no ar (o rival pulou sozinho), a Chave rende e o
// Rebobinar arrasta de novo. Os roteiros não erguem o rival com golpe (limite do motor, item A1 da ficha)
const ROBOS = {
  1: [[[10, 50, 'F'], [70, 1, 'L'], [82, 1, 'L'], [110, 1, 'S'], [150, 30, 'B'], [190, 1, 'SD'], [240, 1, 'SB'], [300, 40, 'F'], [350, 1, 'K'], [362, 1, 'K'], [374, 1, 'K'], [420, 1, 'HD'], [470, 1, 'S'], [520, 1, 'SB'], [560, 1, 'SD']],
    [[5, 40, 'F'], [95, 1, 'H'], [130, 1, 'L'], [200, 1, 'U'], [215, 1, 'K'], [280, 1, 'S'], [330, 20, 'B'], [400, 1, 'H'], [440, 1, 'SF'], [500, 1, 'L'], [540, 1, 'S']]],
  2: [[[0, 40, 'F'], [40, 1, 'L'], [52, 1, 'L'], [64, 1, 'SD'], [110, 1, 'S'], [150, 30, 'B'], [190, 1, 'SB'], [250, 40, 'F'], [296, 1, 'SD'], [360, 1, 'HD'], [420, 1, 'S'], [470, 1, 'SB']],
    [[5, 30, 'F'], [100, 1, 'H'], [150, 1, 'U'], [230, 40, 'F'], [290, 1, 'U'], [340, 10, 'F'], [352, 1, 'H'], [380, 1, 'L'], [400, 1, 'H'], [440, 1, 'SF']]],
};
function roboBits(script, f, right) {
  let bits = 0;
  for (const [f0, n, k] of script) {
    if (f < f0 || f >= f0 + n) continue;
    const fwd = right ? I.RIGHT : I.LEFT, back = right ? I.LEFT : I.RIGHT;
    for (const c of k.match(/SD|SB|SF|HD|[FBULKHS]/g)) bits |= { F: fwd, B: back, U: I.UP, L: I.LIGHT, K: I.KICK, H: I.HEAVY, S: I.SPECIAL, SD: I.SPECIAL | I.DOWN, SB: I.SPECIAL | back, SF: I.SPECIAL | fwd, HD: I.HEAVY | I.DOWN }[c];
  }
  return bits;
}
function mirrorRun(foe, slot, robo, n = 600) {
  const M = S.createMatch({ p1: slot ? foe : 'chrono', p2: slot ? 'chrono' : foe, seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], side = slot ? -1 : 1, out = [], seen = new Set();
  const [RA, RB] = ROBOS[robo];
  for (let f = 0; f < n; f++) {
    if (f === 60) A.hrsCorda = 12;
    const a = roboBits(RA, f, !slot), b = roboBits(RB, f, !!slot);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    for (const e of M.events) if (e.slot === slot) seen.add(e.type === 'hrsHang' ? (e.py < -60 ? 'hangAr' : 'hangChao') : e.type === 'hrsArrive' && e.heal > 0 ? 'cura' : e.type);
    out.push([A.hrsCorda, A.hrsSaved, A.hp, Math.round(A.x * side * 100), Math.round(A.y * 100), A.st, A.hrsOffT, A.hrsPaused, B.hp, Math.round(B.x * side * 100), Math.round(B.y * 100), B.st, B.anim].join(' '));
  }
  return { out, A, used: A.hrsUsed, seen };
}
for (const robo of [1, 2]) for (const foe of ['tide', 'koi', 'kane', 'dream']) {
  test(`simetria: a mesma luta roteirizada (roteiro ${robo}), espelhada (slot 0 × slot 1), é igual quadro a quadro contra ${foe}`, () => {
    const a = mirrorRun(foe, 0, robo), b = mirrorRun(foe, 1, robo);
    for (let f = 0; f < a.out.length; f++) assert.equal(b.out[f], a.out[f], `quadro ${f}`);
    assert.ok(a.used >= 6, `a Corda foi gasta (${a.used})`);
    for (const k of ['hrsRewind', 'hrsDragged']) assert.ok(a.seen.has(k), `${k} no roteiro`);
    if (robo === 1 && (foe === 'kane' || foe === 'dream')) assert.ok(a.seen.has('cura'), 'o Retrocesso devolveu vida');
    if (robo === 2) for (const k of ['hangChao', 'hangAr', 'hrsRelease']) assert.ok(a.seen.has(k), `${k} no roteiro`);
  });
}
test('determinismo: duas partidas IA × IA com a mesma semente terminam iguais, com ele nos dois slots', () => {
  for (const [p1, p2] of [['chrono', 'tide'], ['kane', 'chrono']]) {
    const tr = () => { const o = []; const r = playMatch(S, { p1, p2, seed: 21, onFrame: M => { for (const F of M.fighters) if (F.hrsCorda !== undefined) o.push(F.hrsCorda, F.hrsSaved, F.hp); } }); return { r, o }; };
    const a = tr(), b = tr();
    assert.equal(a.r.frames, b.r.frames); assert.equal(a.r.wins.join(), b.r.wins.join()); assert.equal(a.o.join(), b.o.join());
    assert.ok(a.o.length > 3000 && a.o.every(Number.isFinite));
  }
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar, e a Corda é gasta (Retrocesso, Rebobinar ou Hora Parada)', () => {
  for (const lv of [4, 8]) {
    let spent = 0, games = 0;
    const seen = {};
    for (let k = 0; k < 4; k++) {
      let used = 0;
      const r = playMatch(S, {
        p1: 'chrono', p2: ['tide', 'koi', 'kane', 'tide'][k], s1: ['aggressive', 'defensive', 'chaotic', 'defensive'][k], s2: 'aggressive', l1: lv, l2: lv, seed: 40 + k * 9 + lv,
        onFrame: M => { used = Math.max(used, M.fighters[0].hrsUsed || 0); for (const e of M.events) if (e.type === 'move' && e.slot === 0) seen[e.id] = (seen[e.id] || 0) + 1; },
      });
      assert.equal(r.M.phase, 'matchEnd', `nível ${lv}, partida ${k}`);
      games++; if (used > 0) spent++;
    }
    assert.ok(spent * 2 > games, `nível ${lv}: Corda gasta em ${spent} de ${games}`);
    assert.ok((seen.SN || 0) + (seen.SB || 0) + (seen.SD || 0) > 0, `nível ${lv}: usou os verbos`);
  }
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['chrono', 'chrono-special', 'chrono-plus', 'chrono-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['chrono', 'chrono-combo', 'chrono-cine'].map(f => read(`src/fx/${f}.js`)).join('\n');
const DRAW_SRC = ['chrono-rig', 'chrono', 'chrono-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-chrono.js');

test('todo som, efeito de golpe, impacto, evento, cinemática e projétil citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC + DRAW_SRC, /(?:sfx: |Sound\.sfx\()'(hrs\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(FX_SRC, /: \['(hrs\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som de efeito ${n}`);
  for (const n of ['hrsTick', 'hrsTock', 'hrsCut', 'hrsSpring', 'hrsRatchet', 'hrsLid', 'hrsRewind', 'hrsStop', 'hrsXTick', 'hrsXFall']) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  assert.doesNotMatch(SFX_SRC.replace(/\/\/.*$/gm, ''), /sino|bell/i, 'sem sino (é do Kane)');
  for (const n of uniq(MOVE_SRC, /[ {]fx: '(hrs\w+)'/g)) assert.ok(new RegExp(`\\b${n}(: \\(x, y|,\\n|\\(x, y)`).test(FX_SRC), `impacto ${n}`);
  const evNames = uniq(MOVE_SRC, /\[[\w +-]+, '(hrs\w+)'(?:, \{[^}]*\})?\]/g).filter(n => !C.lib[n] && !C.anims[n] && !/^hrsX(Stop|Open|Hour|Noon|Fall|Land|Done)$/.test(n));
  assert.ok(evNames.length >= 30, `${evNames.length} efeitos de golpe`);
  for (const n of evNames.concat(uniq(MOVE_SRC, /name: '(hrs\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(hrs\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of ['hrsXStop', 'hrsXOpen', 'hrsXHour', 'hrsXNoon', 'hrsXFall', 'hrsXLand', 'hrsXDone']) { assert.ok(MOVE_SRC.includes(`'${n}'`)); assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `cinemática ${n}`); }
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(hrs\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['hrsDial', 'hrsSnap', 'hrsStop', 'hrsRing', 'hrsRelogio', 'hrsDrag']) { assert.ok(S.PROJ[id], id); assert.ok(new RegExp(`PROJ\\.${id}\\.draw\\b`).test(FX_SRC), `desenho do projétil ${id}`); }
  const anims = uniq(read('src/fighters/draw-chrono-motion.js'), /(?:anim|rise|apex|fall|brake|pose): '([\w.]+)'/g);
  assert.ok(anims.length >= 9);
  for (const n of anims) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
  for (const id in C.moves) for (const h of C.moves[id].hits) assert.ok(h.fx.startsWith('hrs') && h.sfx.startsWith('hrs'), `${id}: efeito e som próprios`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/chrono.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('hrs'));
  assert.ok(names.length >= 18, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 0.5, { pitch: 1.2 }); }
});

// ---------- a vista 4.5 e o Puppet ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${PORTE_IDS.filter(x => x !== 'chrono').join('|')})(-[a-z0-9]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z0-9-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error('aviso: ' + a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...porteFiles('chrono'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IN, PX, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'chrono-view.js' });
  K.buildRoster();
  return K;
}
function mockCanvas2D() {
  const check = (...nums) => { for (const v of nums) assert.ok(Number.isFinite(v), `o canvas recebeu valor não finito: ${v}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', font: '12px sans-serif', textAlign: 'left', textBaseline: 'alphabetic', lineDashOffset: 0,
    save() {}, restore() {}, beginPath() {}, closePath() {}, clip() {}, fill() {}, stroke() {}, setLineDash() {},
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); },
    quadraticCurveTo(a, b, c, d) { check(a, b, c, d); }, bezierCurveTo(a, b, c, d, e, f) { check(a, b, c, d, e, f); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0); },
    ellipse(x, y, rx, ry, rot, a0, a1) { check(x, y, rx, ry, rot, a0, a1); assert.ok(rx >= 0 && ry >= 0); },
    rect(x, y, w, h) { check(x, y, w, h); }, fillRect(x, y, w, h) { check(x, y, w, h); }, strokeRect(x, y, w, h) { check(x, y, w, h); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, transform(...a) { check(...a); }, setTransform(...a) { check(...a); },
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }; }, canvas: { width: 1280, height: 720 },
    fillText(t, x, y) { check(x, y); }, strokeText(t, x, y) { check(x, y); }, measureText() { return { width: 40 }; },
  };
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex, `${label}: aparelho`);
  for (const rope of [ex.chain, ex.ribbon]) if (rope && rope.ready) for (const q of rope.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  if (ex.gears && ex.gears.ready) for (const q of ex.gears.items) assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${label}: engrenagens`);
  if (ex.watch) assert.ok(Number.isFinite(ex.watch[0]) && Number.isFinite(ex.watch[1]), `${label}: relógio`);
  for (const cl of [...(view.cloths || []), ex.apron]) if (cl && cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano ${cl.cfg.hrs}`);
}
// o avental (placa do aparelho): prancha é ele espetado para fora do corpo contra o peso (no ar, a mais de 45° do eixo
// quadril-joelho, do tronco e do "para baixo"); de pé, ele fica a no máximo 41° do eixo; as fileiras ficam em ordem
function apronCheck(view, label, upright) {
  const ap = view.extra.apron, S = view.S, row = r => { let x = 0, y = 0; for (let c = 0; c < ap.cols; c++) { x += ap.x[ap.idx(c, r)]; y += ap.y[ap.idx(c, r)]; } return [x / ap.cols, y / ap.cols]; };
  const top = row(0), bot = row(ap.rows - 1), ax = [bot[0] - top[0], bot[1] - top[1]];
  const deg = (a, b) => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / ((Math.hypot(...a) || 1) * (Math.hypot(...b) || 1))))) * 180 / Math.PI;
  const ang = deg(ax, [(S.kF[0] + S.kB[0]) / 2 - S.hip[0], (S.kF[1] + S.kB[1]) / 2 - S.hip[1]]), angT = deg(ax, [S.neck[0] - S.hip[0], S.neck[1] - S.hip[1]]), vert = deg(ax, [0, 1]);
  const onFloor = [0, 1, 2].some(c => ap.y[ap.idx(c, ap.rows - 1)] > -3);
  if (!onFloor) assert.ok(!(ang > 45 && angT > 45 && vert > 45), `${label}: prancha (${ang.toFixed(0)}° do eixo quadril-joelho, ${angT.toFixed(0)}° do tronco)`);
  if (upright && !onFloor) assert.ok(ang <= 41, `${label}: de pé, avental a ${ang.toFixed(0)}° do eixo quadril-joelho`);
  const t0 = [ap.x[ap.idx(ap.cols - 1, 0)] - ap.x[ap.idx(0, 0)], ap.y[ap.idx(ap.cols - 1, 0)] - ap.y[ap.idx(0, 0)]];
  for (let r = 1; r < ap.rows; r++) {
    const t = [ap.x[ap.idx(ap.cols - 1, r)] - ap.x[ap.idx(0, r)], ap.y[ap.idx(ap.cols - 1, r)] - ap.y[ap.idx(0, r)]];
    assert.ok(t[0] * t0[0] + t[1] * t0[1] > 0, `${label}: a fileira ${r} do avental cruzou`);
  }
}
function feed(vs, M) {
  for (const e of M.events) {
    if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
    if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
    if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
  }
}

test('vista 4.5: perfil registrado; o Puppet (sem F.ib, env.M null) desenha parado, na entrada e na vitória', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.chrono, 'perfil em MOTION45');
  const P = K.MOTION45.chrono;
  assert.deepEqual([P.weight, P.snap, P.antic, P.over, P.follow, P.lead, P.arc, P.squash, P.hold], [0.95, 1.9, 0.6, 0.45, 0.3, 'hand', 1, 0.2, 0.75]);
  const ctx2d = mockCanvas2D();
  for (const anim of ['idle', 'intro', 'victory', 'walk']) {
    const F = { char: 'chrono', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: anim === 'idle' ? 'idle' : anim, anim, af: 0, aseq: 0, armorT: 0 };
    const v = K.makeFighterView(F, 0);
    assert.ok(v instanceof K.V45, 'vista 4.5');
    for (let i = 0; i < 160; i++) { F.af = i; v.step(F, false); K.drawShadow(ctx2d, v.S); K.drawFighter(ctx2d, v, v.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(v, `Puppet ${anim}`);
  }
});

test('vista 4.5: esqueleto, aparelho e pano finitos e desenho sem erro numa partida inteira contra a IA (com HUD)', () => {
  const K = viewCtx(), ctx2d = mockCanvas2D();
  const M = K.createMatch({ p1: 'chrono', p2: 'tide', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    feed(vs, M);
    if (f === 500) M.fighters[0].hrsCorda = 12;
    if (f === 900) M.fighters[0].meter = 100;
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 9 === 0) {
      K.drawFighter(ctx2d, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      K.CHARS.chrono.look.hudDraw(ctx2d, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(K.CHARS.chrono.look.hudLabel(M, M.fighters[0]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  // com ele no slot 1 (HUD do lado direito)
  const M2 = K.createMatch({ p1: 'kane', p2: 'chrono', seed: 5, skipIntro: true }); const v2 = K.makeFighterView(M2.fighters[1], 1), ai2 = [K.createAI(0, 'aggressive', 3), K.createAI(1, 'defensive', 4)];
  for (let i = 0; i < 900 && M2.phase !== 'matchEnd'; i++) {
    K.stepMatch(M2, [K.aiInput(ai2[0], M2), K.aiInput(ai2[1], M2)]); for (const e of M2.events) if (e.type === 'hit' && e.target === 1) v2.impulse(e, e.dmg);
    v2.step(M2.fighters[1], M2.hitstop > 0); finite(v2, `slot 1 ${i}`);
    if (i % 11 === 0) { K.drawFighter(ctx2d, v2, v2.S, { time: i / 60, frame: i, alpha: 1, M: M2 }); K.CHARS.chrono.look.hudDraw(ctx2d, M2, M2.fighters[1], { x: 900, y: 20, w: 300, h: 18, K: 1, side: 1 }); }
  }
});

for (const id of ['L1', 'H', 'HF', 'HB', 'SF', 'LCF']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'chrono', p2: 'tide', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.chrono.moves[id], A = K.CHARS.chrono.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        // o ângulo do ponteiro dá a volta: 180 e −180 são a mesma hora
        for (let k = 0; k < K.NP; k++) assert.ok(view.tgt[k] === ref[k] || (k === K.PX.sa && Math.abs((((view.tgt[k] - ref[k]) % 360) + 540) % 360 - 180) < 1e-3), `${id} f${F.mf}: canal ${k} (${view.tgt[k]} × ${ref[k]})`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos (${actives})`);
  });
}

test('vista 4.5: o avental de couro pende da cintura (placa com mola): andando 1500 quadros a no máximo 41° do eixo quadril-joelho; apanhando e no KO, nunca prancha; nenhuma fileira cruzada', () => {
  const K = viewCtx();
  const pat = [[K.IN.RIGHT, 110], [0, 26], [K.IN.LEFT, 110], [0, 14], [K.IN.RIGHT, 9], [0, 7], [K.IN.LEFT, 60], [0, 30], [K.IN.RIGHT, 1], [0, 2], [K.IN.RIGHT, 40], [0, 24]];
  const M = K.createMatch({ p1: 'chrono', p2: 'tide', seed: 3, skipIntro: true }); const [F, B] = M.fighters; F.x = -350; B.x = 350;
  const view = K.makeFighterView(F, 0);
  let f = 0;
  while (f < 1500) for (const [bits, n] of pat) for (let i = 0; i < n && f < 1500; i++, f++) { K.stepMatch(M, [bits, 0]); view.step(F, M.hitstop > 0); if (f > 4) apronCheck(view, `andando ${f}`, true); }
  for (const bits of [K.IN.HEAVY, K.IN.KICK | K.IN.DOWN, K.IN.HEAVY | K.IN.UP, K.IN.HEAVY | K.IN.LEFT]) {
    const M2 = K.createMatch({ p1: 'chrono', p2: 'tide', seed: 3, skipIntro: true }); const [A2, B2] = M2.fighters; A2.x = -60; B2.x = 60;
    const v2 = K.makeFighterView(A2, 0);
    for (let i = 0; i < 20; i++) { K.stepMatch(M2, [0, 0]); v2.step(A2, false); }
    if (bits === (K.IN.HEAVY | K.IN.LEFT)) A2.hp = 20;
    for (let i = 0; i < 160; i++) { K.stepMatch(M2, [0, i === 0 ? bits : 0]); for (const e of M2.events) if (e.type === 'hit' && e.target === 0) v2.impulse(e, e.dmg); v2.step(A2, M2.hitstop > 0); apronCheck(v2, `apanhando ${bits} ${i} ${A2.st}`); }
  }
});

test('vista 4.5: parado, andando, correndo e freando o ponteiro nunca toca o chão; o alerta muda a postura', () => {
  const K = viewCtx();
  const run = (bitsOf, n, foeBits = 0) => {
    const M = K.createMatch({ p1: 'chrono', p2: 'tide', seed: 3, skipIntro: true }); const [F, B] = M.fighters; F.x = -400; B.x = 400;
    const view = K.makeFighterView(F, 0); let low = -1e9;
    for (let i = 0; i < n; i++) { K.stepMatch(M, [bitsOf(i), foeBits]); view.step(F, M.hitstop > 0); if (i > 6) low = Math.max(low, view.S.tip[1], view.S.butt[1]); }
    return { low, tgt: Array.from(view.tgt), F, B };
  };
  assert.ok(run(() => 0, 200).low < -6, 'parado');
  assert.ok(run(() => K.IN.RIGHT, 120).low < -6, 'andando');
  assert.ok(run(i => (i === 1 || i >= 4 ? K.IN.RIGHT : 0), 90).low < -6, 'correndo');
  assert.ok(run(i => (i === 1 || (i >= 4 && i < 50) ? K.IN.RIGHT : 0), 80).low < -6, 'freando');
  const M = K.createMatch({ p1: 'chrono', p2: 'tide', seed: 3, skipIntro: true }); const [F, B] = M.fighters; F.x = -90; B.x = 90;
  const view = K.makeFighterView(F, 0); view.foe = B;
  for (let i = 0; i < 40; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  const calm = view.tgt[K.PX.sa];
  K.startMove(M, B, 'H', 0);
  for (let i = 0; i < 8; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  assert.ok(Math.abs(view.tgt[K.PX.sa] - calm) > 10, 'alerta: o ponteiro cai das onze');
});
