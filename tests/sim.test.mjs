// Testes da simulação: dados dos golpes, mecânicas de combate, determinismo e partidas completas.
// Rodar: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const ROSTER = Object.keys(S.CHARS);

// ---------- utilidades ----------
function freshMatch(p1 = 'ice', p2 = 'storm', extra = {}) {
  return S.createMatch(Object.assign({ p1, p2, seed: 3, skipIntro: true }, extra));
}
function run(M, n, a = 0, b = 0) {
  for (let i = 0; i < n; i++) S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
}
function runCollect(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) { S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return ev;
}
function place(M, d) {
  const [A, B] = M.fighters;
  A.x = -d / 2; B.x = d / 2; A.face = 1; B.face = -1;
}

// ---------- dados ----------
test('todos os personagens compilam golpes com hitboxes por quadro', () => {
  assert.ok(ROSTER.length >= 2);
  for (const id of ROSTER) {
    const C = S.CHARS[id];
    for (const slot of ['L1', 'L2', 'H', 'HF', 'HU', 'K', 'KD', 'JL', 'JK', 'JH', 'SN']) assert.ok(C.moves[slot], `${id} sem ${slot}`);
    for (const mv of Object.values(C.moves)) {
      assert.equal(mv.total, mv.s + mv.a + mv.r, `${id}.${mv.id} total`);
      assert.equal(mv.hurt.length, mv.total, `${id}.${mv.id} hurtboxes por quadro`);
      for (const h of mv.hits) {
        assert.equal(h.boxes.length, h.n, `${id}.${mv.id} caixas por quadro ativo`);
        for (const fr of h.boxes) {
          assert.ok(fr.length > 0, `${id}.${mv.id} quadro ativo sem caixa`);
          for (const b of fr) assert.ok(b[2] > 0 && b[3] > 0, `${id}.${mv.id} caixa vazia`);
        }
      }
    }
  }
});

test('golpes normais saem para a frente do lutador', () => {
  for (const id of ROSTER) {
    for (const slot of ['L1', 'K', 'H']) {
      const mv = S.CHARS[id].moves[slot];
      const x1 = Math.max(...mv.hits[0].boxes[0].map(b => b[0] + b[2]));
      assert.ok(x1 > 40, `${id}.${slot} deveria alcançar à frente (x1=${x1})`);
    }
  }
});

test('vantagem de quadros calculável para golpes com acerto', () => {
  const adv = S.frameAdvantage(S.CHARS.ice.moves.L1);
  assert.ok(adv && Number.isFinite(adv.hit) && Number.isFinite(adv.block));
  assert.ok(adv.hit > adv.block, 'acertar deve dar mais vantagem que bloquear');
});

// ---------- combate ----------
test('soco leve acerta, causa dano, hitstop e atordoamento', () => {
  const M = freshMatch();
  place(M, 120);
  const ev = runCollect(M, 12, (i) => (i === 0 ? S.IN.LIGHT : 0), 0);
  const hit = ev.find(e => e.type === 'hit');
  assert.ok(hit, 'deveria acertar');
  assert.ok(M.fighters[1].hp < M.fighters[1].hpMax);
  assert.ok(['hitstun', 'juggle'].includes(M.fighters[1].st) || M.hitstop > 0);
});

test('cadeia leve > leve > pesado conecta como combo', () => {
  const M = freshMatch();
  place(M, 110);
  const seq = { 0: S.IN.LIGHT, 9: S.IN.LIGHT, 19: S.IN.HEAVY };
  const ev = runCollect(M, 70, (i) => seq[i] || 0, 0);
  const hits = ev.filter(e => e.type === 'hit' && e.slot === 0);
  assert.ok(hits.length >= 3, `esperava 3 acertos, veio ${hits.length}`);
  assert.equal(Math.max(...hits.map(h => h.combo)), hits.length, 'todos no mesmo combo');
});

test('bloqueio segura o golpe, gasta estamina e não tira vida', () => {
  const M = freshMatch();
  place(M, 120);
  const B = M.fighters[1];
  run(M, 3, 0, S.IN.BLOCK);
  const ev = runCollect(M, 20, (i) => (i === 0 ? S.IN.LIGHT : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'), 'deveria bloquear');
  assert.equal(B.hp, B.hpMax);
  assert.ok(B.stamina < 100);
});

test('aparo perfeito na janela curta deixa o atacante vulnerável', () => {
  const M = freshMatch();
  place(M, 120);
  // P1 dá o pesado (startup 13); P2 aperta bloqueio 3 quadros antes do impacto
  const ev = runCollect(M, 30, (i) => (i === 0 ? S.IN.HEAVY : 0), (i) => (i >= 10 && i <= 11 ? S.IN.BLOCK : 0));
  assert.ok(ev.some(e => e.type === 'parry'), 'deveria aparar');
  assert.equal(M.fighters[0].st, 'parried');
  assert.equal(M.fighters[1].hp, M.fighters[1].hpMax);
});

test('apertar bloqueio cedo demais não vira aparo (só bloqueio)', () => {
  const M = freshMatch();
  place(M, 120);
  const ev = runCollect(M, 30, (i) => (i === 0 ? S.IN.HEAVY : 0), (i) => (i >= 0 ? S.IN.BLOCK : 0));
  assert.ok(!ev.some(e => e.type === 'parry'));
  assert.ok(ev.some(e => e.type === 'block'));
});

test('guarda quebra quando a estamina acaba', () => {
  const M = freshMatch();
  place(M, 120);
  M.fighters[1].stamina = 10;
  run(M, 3, 0, S.IN.BLOCK);
  const ev = runCollect(M, 40, (i) => (i === 0 ? S.IN.HEAVY : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'guardBreak'));
  assert.equal(M.fighters[1].st, 'gbreak');
});

test('pesado carregado quebra a guarda mesmo com estamina cheia', () => {
  const M = freshMatch();
  place(M, 120);
  run(M, 3, 0, S.IN.BLOCK);
  const ev = runCollect(M, 90, (i) => (i < 60 ? S.IN.HEAVY : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'guardBreak'), 'carga total deveria quebrar a guarda');
});

test('lançador joga o oponente para o alto (juggle)', () => {
  const M = freshMatch();
  place(M, 110);
  run(M, 14, (i) => S.IN.UP | S.IN.HEAVY, 0);
  const B = M.fighters[1];
  assert.equal(B.st, 'juggle');
  assert.ok(B.vy < -500 || B.y < -40);
});

test('quique na parede com golpe que tem wall bounce', () => {
  const M = freshMatch('storm', 'ice');
  const [A, B] = M.fighters;
  A.x = 700; B.x = 900; A.face = 1; B.face = -1;
  const ev = runCollect(M, 60, (i) => (i < 2 ? S.IN.HEAVY | S.IN.RIGHT : 0), 0);
  assert.ok(ev.some(e => e.type === 'wallBounce'), 'deveria quicar na parede');
});

test('dash tem quadros de invencibilidade', () => {
  const M = freshMatch();
  place(M, 400);
  const A = M.fighters[0];
  let invSeen = false;
  run(M, 1, S.IN.RIGHT, 0); run(M, 1, 0, 0); run(M, 1, S.IN.RIGHT, 0);
  for (let i = 0; i < 12; i++) { run(M, 1, S.IN.RIGHT, 0); if (A.inv > 0) invSeen = true; }
  assert.ok(invSeen);
});

test('pulo duplo funciona e o lutador volta ao chão', () => {
  const M = freshMatch();
  const A = M.fighters[0];
  run(M, 3, S.IN.UP, 0); run(M, 8, 0, 0); run(M, 2, S.IN.UP, 0);
  assert.equal(A.jumps, 2);
  run(M, 120, 0, 0);
  assert.equal(A.y, 0);
  assert.ok(['idle', 'land'].includes(A.st));
});

test('projétil sai, viaja e acerta a distância', () => {
  const M = freshMatch();
  place(M, 600);
  const ev = runCollect(M, 70, (i) => (i === 0 ? S.IN.SPECIAL : 0), 0);
  assert.ok(ev.some(e => e.type === 'proj'));
  assert.ok(ev.some(e => e.type === 'hit' && e.proj), 'a lança de gelo deveria acertar');
});

test('KO encerra o round e dá a vitória', () => {
  const M = freshMatch();
  place(M, 120);
  M.fighters[1].hp = 10;
  const ev = runCollect(M, 300, (i) => (i === 0 ? S.IN.HEAVY : 0), 0);
  assert.ok(ev.some(e => e.type === 'roundKO'));
  assert.ok(ev.some(e => e.type === 'roundEnd' || e.type === 'matchEnd'));
  assert.equal(M.wins[0], 1);
});

test('medidor enche batendo e apanhando', () => {
  const M = freshMatch();
  place(M, 110);
  runCollect(M, 60, (i) => (i % 25 === 0 ? S.IN.LIGHT : 0), 0);
  assert.ok(M.fighters[0].meter > 0 && M.fighters[1].meter > 0);
});

// ---------- partidas completas ----------
test('simulação é determinística (mesma semente, mesmo resultado)', () => {
  const r1 = playMatch(S, { p1: 'ice', p2: 'storm', seed: 42 });
  const r2 = playMatch(S, { p1: 'ice', p2: 'storm', seed: 42 });
  assert.equal(r1.frames, r2.frames);
  assert.deepEqual(r1.wins, r2.wins);
  assert.equal(r1.M.fighters[0].hp, r2.M.fighters[0].hp);
});

test('partidas IA x IA terminam com vencedor para todos os estilos', () => {
  const styles = ['aggressive', 'defensive', 'chaotic'];
  for (const p1 of ROSTER) for (const p2 of ROSTER) {
    for (const s of styles) {
      const r = playMatch(S, { p1, p2, s1: s, s2: styles[(styles.indexOf(s) + 1) % 3], seed: p1.length * 7 + p2.length + s.length });
      assert.equal(r.M.phase, 'matchEnd', `${p1} x ${p2} (${s}) não terminou em ${r.frames} quadros`);
      assert.ok(r.counts.hit > 10, `${p1} x ${p2} (${s}) quase sem acertos`);
    }
  }
});

test('golpes corpo a corpo acertam o oponente colado e a média distância', () => {
  const melee = ['L1', 'H', 'HF', 'HU', 'K', 'KD'];
  for (const p1 of ROSTER) {
    for (const slot of melee) {
      for (const dist of [60, 110]) {
        const M = freshMatch(p1, 'storm');
        place(M, dist);
        const A = M.fighters[0];
        S.startMoveForTest(M, A, slot);
        let hit = false;
        for (let i = 0; i < 60 && !hit; i++) { S.stepMatch(M, [0, 0]); hit = M.events.some(e => e.type === 'hit' && e.slot === 0); }
        assert.ok(hit, `${p1}.${slot} deveria acertar a ${dist} de distância`);
      }
    }
  }
});

test('supremo exige barra cheia, congela o tempo e roda a cinemática até o golpe final', () => {
  for (const p1 of ROSTER) {
    const M = freshMatch(p1, 'storm');
    place(M, 260);
    const [A, B] = M.fighters;
    runCollect(M, 4, (i) => (i === 0 ? S.IN.SUPER : 0), 0);
    assert.notEqual(A.mv, 'X', `${p1}: supremo não pode sair sem barra`);
    run(M, 30);
    A.meter = 100;
    const ev = runCollect(M, 420, (i) => (i === 0 ? S.IN.SUPER : 0), 0);
    const types = new Set(ev.map(e => e.type));
    for (const t of ['superFlash', 'cineStart', 'cineFinal', 'cineEnd']) assert.ok(types.has(t), `${p1}: faltou ${t}`);
    assert.ok(B.hpMax - B.hp >= 250, `${p1}: supremo causou só ${B.hpMax - B.hp}`);
    assert.ok(A.meter < 100);
    assert.equal(M.cine, null);
  }
});

test('supremo termina em KO espetacular quando a vida acaba', () => {
  const M = freshMatch('ice', 'storm');
  place(M, 240);
  const [A, B] = M.fighters;
  A.meter = 100; B.hp = 120;
  const ev = runCollect(M, 500, (i) => (i === 0 ? S.IN.SUPER : 0), 0);
  const fin = ev.find(e => e.type === 'cineFinal');
  assert.ok(fin && fin.ko, 'o golpe final deveria nocautear');
  assert.ok(ev.some(e => e.type === 'roundKO'));
});

test('supremo bloqueado só causa dano de raspão e não entra em cinemática', () => {
  const M = freshMatch('storm', 'ice');
  place(M, 240);
  const [A, B] = M.fighters;
  run(M, 3, 0, S.IN.BLOCK);
  A.meter = 100;
  const ev = runCollect(M, 200, (i) => (i === 0 ? S.IN.SUPER : 0), S.IN.BLOCK);
  assert.ok(!ev.some(e => e.type === 'cineStart'));
  assert.ok(ev.some(e => e.type === 'block' || e.type === 'guardBreak'));
  assert.ok(B.hp > B.hpMax - 80);
});

// ---------- replay ----------
test('replay: instantâneo + entradas gravadas reproduzem o K.O. no mesmo quadro', () => {
  for (const [p1, p2, seed] of [['reaper', 'lava', 11], ['ice', 'monk', 4], ['ninja', 'storm', 8]]) {
    const M = S.createMatch({ p1, p2, seed });
    const a = S.createAI(0, 'aggressive', seed * 3 + 1), b = S.createAI(1, 'chaotic', seed * 5 + 2);
    const snaps = [], inputs = new Map();
    let ko = null;
    while (!ko && M.frame < 60 * 60 * 5) {
      if (M.frame % 60 === 0) snaps.push({ frame: M.frame, M: structuredClone(M) });
      const inp = [S.aiInput(a, M), S.aiInput(b, M)];
      inputs.set(M.frame + 1, inp);
      S.stepMatch(M, inp);
      if (M.events.some(e => e.type === 'roundKO')) ko = { frame: M.frame, state: JSON.stringify(M.fighters.map(F => [F.x, F.y, F.hp, F.st, F.meter])) };
    }
    assert.ok(ko, `${p1} x ${p2}: a partida deveria ter um K.O.`);
    const snap = snaps.filter(s => s.frame <= ko.frame - 200).pop() || snaps[0];
    const R = structuredClone(snap.M);
    while (R.frame < ko.frame) S.stepMatch(R, inputs.get(R.frame + 1));
    assert.equal(JSON.stringify(R.fighters.map(F => [F.x, F.y, F.hp, F.st, F.meter])), ko.state, `${p1} x ${p2}: o replay divergiu`);
  }
});

// ---------- golpes por direção, combo fluido e mobilidade ----------
const FULL_SET = ['L1', 'L2', 'LF', 'LU', 'LD', 'LB', 'H', 'HF', 'HU', 'HD', 'HB', 'K', 'KF', 'KU', 'KD', 'KB',
  'SN', 'SF', 'SU', 'SD', 'SB', 'JL', 'JLD', 'JH', 'JHD', 'JK', 'JKD', 'JS', 'JSD', 'LC', 'X',
  // sequências: etapa 2 e combo fluido de cada direção, no leve e no chute
  'LF2', 'LD2', 'LU2', 'LB2', 'LCF', 'LCD', 'LCU', 'LCB',
  'K2', 'KF2', 'KD2', 'KU2', 'KB2', 'KC', 'KCF', 'KCD', 'KCU', 'KCB'];
const STARTERS = ['L1', 'LF', 'LD', 'LU', 'LB', 'K', 'KF', 'KD', 'KU', 'KB'];

// aperta a mesma entrada (botão + direção mantida) a cada 3 quadros e devolve os golpes que saíram
function mashString(id, alvo, first, dist = 100) {
  const M = freshMatch(id, alvo);
  place(M, dist);
  const [A, B] = M.fighters;
  const bit = first[0] === 'L' ? S.IN.LIGHT : S.IN.KICK;
  const d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const seq = [];
  let last = null, lastMf = 0;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT, back = fwd === S.IN.RIGHT ? S.IN.LEFT : S.IN.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? S.IN.UP : d === 'D' ? S.IN.DOWN : 0;
    run(M, 1, dir | (i % 3 === 0 && i < 150 ? bit : 0), 0);
    if (A.mv && (A.mv !== last || A.mf < lastMf)) seq.push(A.mv);
    last = A.mv; lastMf = A.mf;
  }
  return seq;
}

test('todas as classes têm cada botão parado, nas quatro direções, no ar e ↓ no ar', () => {
  for (const id of ROSTER) {
    const C = S.CHARS[id];
    for (const slot of FULL_SET) assert.ok(C.moves[slot], `${id} sem ${slot}`);
    for (const slot of FULL_SET) assert.ok(C.moves[slot].name, `${id}.${slot} sem nome`);
  }
});

test('a direção apertada junto com o botão escolhe o golpe direcional', () => {
  const cases = [[S.IN.LIGHT, 'L1'], [S.IN.LIGHT | S.IN.RIGHT, 'LF'], [S.IN.LIGHT | S.IN.LEFT, 'LB'], [S.IN.LIGHT | S.IN.DOWN, 'LD'], [S.IN.LIGHT | S.IN.UP, 'LU'],
    [S.IN.KICK | S.IN.RIGHT, 'KF'], [S.IN.KICK | S.IN.LEFT, 'KB'], [S.IN.KICK | S.IN.UP, 'KU'], [S.IN.HEAVY | S.IN.DOWN, 'HD'], [S.IN.HEAVY | S.IN.LEFT, 'HB']];
  for (const [bits, want] of cases) {
    const M = freshMatch('ninja', 'monk');
    place(M, 400);
    run(M, 1, bits, 0); run(M, 3, 0, 0);
    assert.equal(M.fighters[0].mv, want, `entrada ${bits} deveria sair ${want}`);
  }
});

test('dois golpes leves acertando e mais um leve disparam o combo fluido de cada classe', () => {
  for (const id of ROSTER) {
    const M = freshMatch(id, 'monk');
    place(M, 110);
    const seen = new Set();
    for (let i = 0; i < 90; i++) { run(M, 1, i % 6 === 0 && i < 48 ? S.IN.LIGHT : 0, 0); if (M.fighters[0].mv) seen.add(M.fighters[0].mv); }
    assert.ok(seen.has('LC'), `${id}: sequência ${[...seen].join(' > ')} sem combo fluido`);
  }
});

test('a mesma entrada repetida (leve ou chute, parado ou com direção) faz as 3 etapas da sequência', () => {
  const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const id of ROSTER) {
    for (const alvo of ['storm', 'monk']) {
      for (const first of STARTERS) {
        const seq = mashString(id, alvo, first);
        const i1 = seq.indexOf(first), i2 = seq.indexOf(NEXT[first]), i3 = seq.indexOf(FIN[first]);
        if (!(i1 >= 0 && i2 > i1 && i3 > i2)) fails.push(`${id} x ${alvo} ${first}: ${seq.slice(0, 6).join(' › ')}`);
      }
    }
  }
  assert.deepEqual(fails, [], 'sequências incompletas:\n' + fails.join('\n'));
});

test('↑ junto com chute durante o ↑ + chute segue a sequência; ↑ sozinho ainda cancela em superpulo', () => {
  const M = freshMatch('ninja', 'storm');
  place(M, 100);
  const A = M.fighters[0];
  run(M, 1, S.IN.KICK | S.IN.UP, 0);
  let k = 0;
  while (!A.confirmed && k++ < 30) run(M, 1, S.IN.UP, 0);
  while (M.hitstop > 0) run(M, 1, S.IN.UP, 0);
  run(M, 1, 0, 0);
  run(M, 1, S.IN.UP, 0);
  assert.equal(A.st, 'prejump', 'só ↑ depois de acertar o ↑ + chute: superpulo');
});

test('níveis da IA: a Mestre vence a Fácil e a Normal na maioria das partidas', () => {
  const duel = (hi, lo, n) => {
    let w = 0;
    for (let k = 0; k < n; k++) {
      const [p1, p2] = [ROSTER[k % ROSTER.length], ROSTER[(k + 2) % ROSTER.length]];
      // troca de lado a cada partida para não favorecer o P1
      const hiFirst = k % 2 === 0;
      const r = playMatch(S, { p1, p2, s1: 'aggressive', s2: 'aggressive', l1: hiFirst ? hi : lo, l2: hiFirst ? lo : hi, seed: 40 + k * 13 });
      if (r.winner === (hiFirst ? 0 : 1)) w++;
    }
    return w;
  };
  const mf = duel('mestre', 'facil', 8), mn = duel('mestre', 'normal', 12);
  assert.ok(mf >= 7, `Mestre venceu só ${mf}/8 contra a Fácil`);
  assert.ok(mn >= 8, `Mestre venceu só ${mn}/12 contra a Normal`);
});

test('talismã do exorcista sela: sem especiais enquanto durar o selo, e depois volta ao normal', () => {
  const M = freshMatch('exorcist', 'storm');
  place(M, 300);
  const B = M.fighters[1];
  run(M, 1, S.IN.SPECIAL, 0);
  let k = 0;
  while (B.sealT === 0 && k++ < 60) run(M, 1, 0, 0);
  assert.ok(B.sealT > 0, 'o talismã deveria selar');
  while (B.st !== 'idle' && k++ < 200) run(M, 1, 0, 0);
  run(M, 1, 0, S.IN.SPECIAL); run(M, 3, 0, 0);
  assert.ok(!B.mv || !S.CHARS.storm.moves[B.mv].special, 'selado não solta especial');
  run(M, B.sealT + 5, 0, 0);
  run(M, 1, 0, S.IN.SPECIAL); run(M, 3, 0, 0);
  assert.ok(B.mv && S.CHARS.storm.moves[B.mv].special, 'sem selo o especial sai');
});

test('dash no ar, deslizar na parede e pulo na parede', () => {
  const M = freshMatch('storm', 'monk');
  const [A, B] = M.fighters;
  A.x = 820; B.x = 400;
  run(M, 1, S.IN.UP | S.IN.RIGHT, 0);
  let k = 0;
  while (A.st !== 'wall' && k++ < 90) run(M, 1, S.IN.RIGHT, 0);
  assert.equal(A.st, 'wall', 'deveria agarrar na parede');
  run(M, 1, S.IN.UP, 0);
  assert.equal(A.st, 'air');
  assert.ok(A.vx < -300 && A.vy < -900, 'o pulo na parede joga para longe dela');
  run(M, 6, 0, 0);
  run(M, 1, S.IN.DASH | S.IN.LEFT, 0);
  assert.equal(A.st, 'airdash');
  assert.ok(A.vx < -800);
});

test('mergulho em diagonal (↓ + chute no ar) quica no alvo e devolve o atacante ao ar', () => {
  const M = freshMatch('ice', 'monk');
  place(M, 160);
  const [A] = M.fighters;
  run(M, 1, S.IN.UP, 0); run(M, 10, 0, 0);
  const ev = runCollect(M, 30, (i) => (i === 0 ? S.IN.KICK | S.IN.DOWN : 0), 0);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o mergulho deveria acertar');
  assert.ok(A.st === 'air' || A.st === 'land' || A.st === 'idle');
});

test('gancho infernal prende no grilhão: o preso não se afasta além da corrente e se solta quando o tempo acaba', () => {
  const M = freshMatch('infernal', 'storm');
  place(M, 360);
  const [A, B] = M.fighters;
  run(M, 1, S.IN.SPECIAL, 0);
  let k = 0;
  while (B.boundT === 0 && k++ < 60) run(M, 1, 0, 0);
  assert.ok(B.boundT > 0 && B.boundBy === 0, 'o gancho deveria prender no grilhão');
  while (B.st !== 'idle' && k++ < 200) run(M, 1, 0, 0);
  assert.ok(Math.abs(B.x - A.x) < 200, 'o gancho deveria arrastar o oponente para perto');
  // o preso corre para longe e a corrente segura
  const away = B.x > A.x ? S.IN.RIGHT : S.IN.LEFT;
  for (let i = 0; i < 60; i++) { run(M, 1, 0, away); assert.ok(Math.abs(B.x - A.x) <= B.boundLen + 1, 'a corrente deveria segurar'); }
  run(M, B.boundT + 2, 0, 0);
  assert.equal(B.boundT, 0, 'o grilhão deveria soltar com o tempo');
  run(M, 40, 0, away);
  assert.ok(Math.abs(B.x - A.x) > 300, 'solto, o oponente se afasta à vontade');
});

test('puxão do grilhão traz o oponente preso de longe (não se bloqueia) e golpear o carcereiro solta a corrente', () => {
  const M = freshMatch('infernal', 'storm');
  place(M, 300);
  const [A, B] = M.fighters;
  B.boundT = 120; B.boundBy = 0; B.boundLen = 300;
  run(M, 2, 0, S.IN.BLOCK);
  const back = B.x > A.x ? S.IN.LEFT : S.IN.RIGHT;
  const ev = runCollect(M, 30, (i) => (i === 0 ? S.IN.SPECIAL | back : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o puxão deveria acertar mesmo bloqueando');
  assert.equal(B.boundT, 0, 'o puxão consome o grilhão');
  assert.ok(Math.abs(B.x - A.x) < 140, `o puxão deveria trazer o oponente para perto (${Math.round(Math.abs(B.x - A.x))})`);
  // preso de novo: um golpe no carcereiro solta a corrente
  const M2 = freshMatch('infernal', 'storm');
  place(M2, 110);
  const [A2, B2] = M2.fighters;
  B2.boundT = 120; B2.boundBy = 0; B2.boundLen = 300;
  runCollect(M2, 20, 0, (i) => (i === 0 ? S.IN.LIGHT : 0));
  assert.ok(A2.st === 'hitstun' || A2.st === 'juggle', 'o oponente deveria acertar o carcereiro');
  assert.equal(B2.boundT, 0, 'golpear quem prendeu solta a corrente');
});

// ---------- Mestre da Ginga (capoeira): esquivas, vingativa e o supremo que procura o oponente ----------
test('vingativa do mestre da ginga: esquiva, passa para as costas do oponente e derruba do outro lado', () => {
  for (const dist of [100, 130, 160]) {
    const M = freshMatch('capoeira', 'storm');
    place(M, dist);
    const [A, B] = M.fighters;
    const ev = runCollect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.LEFT : 0), 0);
    assert.ok(ev.some(e => e.type === 'move' && e.id === 'SB'), `${dist}: ← especial deveria sair a vingativa`);
    assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SB'), `${dist}: a vingativa deveria acertar`);
    assert.ok(B.x < A.x, `${dist}: o mestre deveria terminar do outro lado do oponente`);
  }
});

test('negativa rasteira do mestre da ginga: abaixa invulnerável, o golpe passa e a varrida derruba', () => {
  for (const dist of [90, 120]) {
    const M = freshMatch('capoeira', 'storm');
    place(M, dist);
    const ev = runCollect(M, 40, (i) => (i === 0 ? S.IN.SPECIAL | S.IN.DOWN : 0), (i) => (i === 0 ? S.IN.LIGHT : 0));
    assert.ok(!ev.some(e => e.type === 'hit' && e.slot === 1), `${dist}: o leve do oponente deveria passar pela negativa`);
    assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0 && e.mv === 'SD'), `${dist}: a varrida deveria acertar`);
    assert.ok(['juggle', 'down'].includes(M.fighters[1].st), `${dist}: a varrida derruba`);
  }
});

test('aú do mestre da ginga: o dash é uma esquiva (o leve que pega quem anda passa por ele)', () => {
  const hitBy = (dash) => {
    const M = freshMatch('capoeira', 'storm');
    place(M, 260);
    const ev = runCollect(M, 40, (i) => (dash ? ([0, 2].includes(i) ? S.IN.RIGHT : 0) : S.IN.RIGHT), (i) => (i === 2 ? S.IN.LIGHT : 0));
    return ev.some(e => e.type === 'hit' && e.slot === 1);
  };
  assert.ok(hitBy(false), 'andando, o leve deveria acertar');
  assert.ok(!hitBy(true), 'no aú, o leve deveria passar');
});

test('roda da madrugada: o aú do supremo procura o oponente e conecta de média distância', () => {
  for (const dist of [140, 300, 420]) {
    const M = freshMatch('capoeira', 'storm');
    place(M, dist);
    M.fighters[0].meter = 100;
    const ev = runCollect(M, 420, (i) => (i === 0 ? S.IN.SUPER : 0), 0);
    assert.ok(ev.some(e => e.type === 'cineStart' && e.slot === 0), `${dist}: o supremo deveria conectar`);
    const B = M.fighters[1];
    assert.ok(B.hpMax - B.hp >= 250, `${dist}: o supremo causou só ${B.hpMax - B.hp}`);
  }
});

// ---------- Rōnin da Lâmina Longa ----------
test('passo da lua cortada: o rōnin atravessa o oponente sem acertar e o corte entra depois, pelas costas', () => {
  const M = freshMatch('ronin', 'storm');
  place(M, 200);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SF');
  let hit = null, passed = -1;
  for (let i = 0; i < 60 && !hit; i++) {
    S.stepMatch(M, [0, 0]);
    if (passed < 0 && A.x > B.x) passed = A.mf;
    hit = M.events.find(e => e.type === 'hit' && e.slot === 0) || null;
    if (hit) assert.ok(A.mf >= 20, `o corte só entra no fim do passo (acertou no quadro ${A.mf})`);
  }
  assert.ok(passed >= 0 && passed < 20, 'o rōnin deveria passar para o outro lado antes do corte');
  assert.ok(hit, 'o corte atrasado deveria acertar');
  assert.ok(A.x > B.x, 'no acerto o oponente fica atrás do rōnin');
  assert.ok(B.hp < B.hpMax);
});

test('postura da bainha: atingido na janela, o rōnin responde com o iai; sem golpe, bate com o pomo', () => {
  const M = freshMatch('ronin', 'storm');
  place(M, 120);
  const [A, B] = M.fighters;
  S.startMoveForTest(M, A, 'SB');
  const ev = runCollect(M, 50, 0, (i) => (i === 2 ? S.IN.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'counterTeleport' && e.slot === 0), 'o golpe na postura deveria disparar o contra-golpe');
  assert.ok(ev.some(e => e.type === 'move' && e.slot === 0 && e.id === 'SB2'), 'o contra-golpe é o iai');
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o iai do contra-golpe deveria acertar');
  assert.equal(A.hp, A.hpMax, 'o contra-golpe não deixa o golpe do oponente entrar');
  // ninguém ataca: no fim da postura ele bate com o pomo
  const M2 = freshMatch('ronin', 'storm');
  place(M2, 90);
  S.startMoveForTest(M2, M2.fighters[0], 'SB');
  const ev2 = runCollect(M2, 45, 0, 0);
  assert.ok(!ev2.some(e => e.type === 'counterTeleport'), 'sem golpe não há contra-golpe');
  assert.ok(ev2.some(e => e.type === 'hit' && e.slot === 0), 'sem golpe a postura termina com a pancada do pomo');
});

// ---------- Mestre das Marionetes ----------
test('fio fantasma do titereiro puxa o oponente e o deixa preso nos fios (não se afasta além do fio)', () => {
  const M = freshMatch('puppeteer', 'storm');
  place(M, 260);
  const [A, B] = M.fighters;
  const back = B.x > A.x ? S.IN.LEFT : S.IN.RIGHT;
  run(M, 1, S.IN.SPECIAL | back, 0);
  let k = 0;
  while (B.boundT === 0 && k++ < 40) run(M, 1, 0, 0);
  assert.ok(B.boundT > 0 && B.boundBy === 0, 'os fios deveriam prender o oponente');
  while (B.st !== 'idle' && k++ < 200) run(M, 1, 0, 0);
  assert.ok(Math.abs(B.x - A.x) < 170, `o fio deveria puxar o oponente para perto (${Math.round(Math.abs(B.x - A.x))})`);
  const away = B.x > A.x ? S.IN.RIGHT : S.IN.LEFT;
  for (let i = 0; i < 60 && B.boundT > 0; i++) { run(M, 1, 0, away); assert.ok(Math.abs(B.x - A.x) <= B.boundLen + 1, 'o fio deveria segurar'); }
});

test('com o oponente preso nos fios, o fio fantasma o traz de longe e não se bloqueia', () => {
  const M = freshMatch('puppeteer', 'storm');
  place(M, 300);
  const [A, B] = M.fighters;
  B.boundT = 120; B.boundBy = 0; B.boundLen = 300;
  run(M, 2, 0, S.IN.BLOCK);
  const back = B.x > A.x ? S.IN.LEFT : S.IN.RIGHT;
  const ev = runCollect(M, 30, (i) => (i === 0 ? S.IN.SPECIAL | back : 0), S.IN.BLOCK);
  assert.ok(ev.some(e => e.type === 'hit' && e.slot === 0), 'o puxão deveria acertar mesmo bloqueando');
  assert.equal(B.boundT, 0, 'o puxão consome os fios');
  assert.ok(Math.abs(B.x - A.x) < 140, `o puxão deveria trazer o oponente para perto (${Math.round(Math.abs(B.x - A.x))})`);
});

test('a marionete lançada voa presa aos fios, acerta de longe e volta para a mão', () => {
  const M = freshMatch('puppeteer', 'storm');
  place(M, 320);
  const ev = runCollect(M, 70, (i) => (i === 0 ? S.IN.SPECIAL : 0), 0);
  assert.ok(ev.some(e => e.type === 'proj' && e.ptype === 'puppetThrow'), 'a marionete deveria ser lançada');
  assert.ok(ev.some(e => e.type === 'hit' && e.proj && e.mv === 'puppetThrow'), 'a marionete deveria acertar a distância');
  assert.ok(ev.some(e => e.type === 'projEnd' && e.ptype === 'puppetThrow' && e.why === 'back'), 'os fios deveriam recolher a marionete');
});

test('teatro das almas: os fios erguem o oponente na cinemática e o largam no golpe final', () => {
  const M = freshMatch('puppeteer', 'storm');
  place(M, 260);
  const [A, B] = M.fighters;
  A.meter = 100;
  let lifted = 0, fin = null;
  for (let i = 0; i < 420 && !fin; i++) {
    S.stepMatch(M, [i === 0 ? S.IN.SUPER : 0, 0]);
    if (M.cine && B.st === 'cineVictim') lifted = Math.max(lifted, -B.y);
    fin = M.events.find(e => e.type === 'cineFinal') || null;
  }
  assert.ok(fin, 'a cinemática deveria chegar ao golpe final');
  assert.ok(lifted > 100, `o oponente deveria ser erguido pelos fios (subiu ${Math.round(lifted)})`);
  assert.ok(B.hpMax - B.hp >= 250, `o supremo deveria causar ≥ 250 (${B.hpMax - B.hp})`);
});
