// Testes da Iara das Marés: a água se conserva (soma sempre 100, com tudo ao mesmo tempo), o fluido (poça escorre, crista viaja e
// bate na parede), deslizar e atolar, reservatório vazio, cada especial usando a água, os combos fluidos que devolvem água ao
// chão, o supremo com bônus por volume, o palco alagado, reset de round, determinismo e IA.
// Rodar: node --test tests/tide.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const CW = 2000 / 48;
const cellOf = x => Math.max(0, Math.min(47, Math.floor((x + 1000) / CW)));

function match(p2 = 'storm', dist = 110) {
  const M = S.createMatch({ p1: 'tide', p2, seed: 3, skipIntro: true });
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
const floorSum = F => F.tdeFloor.reduce((a, b) => a + b, 0);
const total = F => F.tdeHeld + floorSum(F);
const near100 = (F, msg) => assert.ok(Math.abs(total(F) - 100) < 1e-6, `${msg || 'soma'}: ${total(F)}`);
// tira do reservatório e põe no chão: é o único jeito honesto de preparar a poça num teste
function wet(F, x, n) { F.tdeHeld -= n; F.tdeFloor[cellOf(x)] += n; }
function pool(F, x, n, r = 2) { F.tdeHeld -= n; const c = cellOf(x); for (let k = -r; k <= r; k++) F.tdeFloor[c + k] += n / (2 * r + 1); }
function setFlood(F) { F.tdeHeld = 0; F.tdeFloor.fill(100 / 48); F.tdeFlux.fill(0); }

test('o round começa com 100 no reservatório e nada no chão; são 48 células', () => {
  const A = match().fighters[0];
  assert.equal(A.tdeHeld, 100);
  assert.equal(A.tdeFloor.length, 48);
  assert.equal(floorSum(A), 0);
});

test('a água nunca some: em partida inteira, a soma fica em 100 em todo quadro e o reservatório nunca fica negativo', () => {
  for (const seed of [4, 9]) {
    let worst = 0, sawFloor = false;
    playMatch(S, {
      p1: 'tide', p2: seed === 4 ? 'storm' : 'tide', s1: 'aggressive', s2: 'chaotic', seed,
      onFrame(M) {
        for (const F of M.fighters) {
          if (F.char !== 'tide' || !F.tdeFloor) continue;
          worst = Math.max(worst, Math.abs(total(F) - 100));
          assert.ok(F.tdeHeld >= -1e-9, 'reservatório negativo');
          assert.ok(F.tdeFloor.every(v => v >= -1e-9), 'célula negativa');
          if (floorSum(F) > 5) sawFloor = true;
        }
      },
    });
    assert.ok(worst < 1e-6, `perdeu água: ${worst}`);
    assert.ok(sawFloor, 'a IA deveria ter posto água no chão');
  }
});

test('jato: gasta 12, continua contado no ar e vira poça onde termina', () => {
  const M = match('storm', 900);
  const A = M.fighters[0];
  steps(M, 1, I.SPECIAL); steps(M, 14);
  const P = M.projectiles.find(q => q.type === 'tdeJet');
  assert.ok(P, 'o jato saiu');
  assert.equal(floorSum(A), 0, 'ainda no ar');
  assert.equal(A.tdeShots.length, 1);
  near100(A, 'no ar');
  const x0 = A.x;
  const ev = steps(M, 80);
  const drop = ev.find(e => e.type === 'tdeDrop' && e.why === 'shot');
  assert.ok(drop && drop.n === 12, 'caiu no chão');
  assert.ok(drop.px > x0 + 200, 'longe dela');
  assert.equal(A.tdeHeld > 87.9, true);
  near100(A, 'depois de cair');
  assert.ok(floorSum(A) > 11, 'a poça ficou');
});

test('poça escorre e se espalha, mas continua poça: não vira um filme no palco inteiro', () => {
  const M = match('storm', 900);
  const A = M.fighters[0];
  wet(A, 0, 12);
  const c = cellOf(0), h0 = A.tdeFloor[c];
  steps(M, 90);
  assert.ok(A.tdeFloor[c] < h0 * 0.5, 'baixou');
  const wetCells = A.tdeFloor.filter(v => v > 0.1).length;
  assert.ok(wetCells >= 5 && wetCells <= 30, `células molhadas: ${wetCells}`);
  near100(A);
});

test('vaga: a crista viaja de verdade no fluido, bate na parede e volta', () => {
  const M = match('storm', 460);
  const [A, B] = M.fighters;
  A.x = -240; B.x = 220;
  pool(A, A.x - 80, 50, 3);
  const free = () => { B.inv = 5; return 0; };   // o oponente não atrapalha: é a água que estamos olhando
  const peak = () => { let m = 0, c = 0; A.tdeFloor.forEach((v, i) => { if (v > m) { m = v; c = i; } }); return c; };
  steps(M, 16, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0), free);
  const P0 = M.projectiles.find(q => q.type === 'tdeCrest');
  assert.ok(P0, 'nasceu a crista');
  assert.ok(P0.o.v >= 40, `volume empurrado ${P0.o.v}`);
  const c0 = peak();
  steps(M, 30, 0, free);
  const c1 = peak();
  assert.ok(c1 > c0 + 6, `o pico andou: ${c0} → ${c1}`);
  near100(A);
  const ev = steps(M, 90, 0, free);
  assert.ok(ev.some(e => e.type === 'tdeWaveWall'), 'bateu na parede');
  const atWall = ev.findIndex(e => e.type === 'tdeWaveWall');
  assert.ok(atWall >= 0);
  const cw = peak();
  steps(M, 40, 0, free);
  assert.ok(peak() < 46 || peak() < cw, `volta da parede: ${cw} → ${peak()}`);
  near100(A);
});

test('vaga: dano e tamanho vêm do volume; quase seca, é só borrifo', () => {
  const dmgOf = (n) => {
    const M = match('storm', 420);
    const A = M.fighters[0];
    if (n) pool(A, A.x - 40, n, 2);
    const ev = steps(M, 80, i => (i === 0 ? I.SPECIAL | I.RIGHT : 0));
    const h = hits(ev)[0];
    return { dmg: h ? h.dmg : 0, crest: ev.some(e => e.type === 'tdeVaga'), spray: ev.some(e => e.type === 'tdeVagaEnd' && e.spray) };
  };
  const dry = dmgOf(0), small = dmgOf(10), big = dmgOf(60);
  assert.ok(dry.spray && !dry.crest, 'seca: borrifo');
  assert.ok(small.crest && big.crest, 'com água: crista');
  assert.ok(big.dmg > small.dmg * 1.5, `grande ${big.dmg}, pequena ${small.dmg}`);
  assert.ok(small.dmg >= 20);
});

test('olho-d\'água: nasce sob o oponente, dano pelo volume; sem água, sai colado nela e fraco', () => {
  const run = (n) => {
    const M = match('storm', 460);
    const [A, B] = M.fighters;
    if (n === 100) setFlood(A); else if (n) pool(A, B.x, n, 1);
    const ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
    return { M, A, B, ev, born: ev.find(e => e.type === 'tdeGeyserNew'), h: hits(ev)[0] };
  };
  const dry = run(0), wetRun = run(100);
  assert.ok(dry.born.weak);
  assert.ok(Math.abs(dry.born.px - dry.A.x) < 200, 'colado nela');
  assert.ok(!dry.h, 'não alcança quem está longe');
  assert.ok(!wetRun.born.weak);
  assert.ok(Math.abs(wetRun.born.px - wetRun.B.x) < 40, 'sob o oponente');
  assert.ok(wetRun.h && wetRun.h.dmg >= 66, `dano ${wetRun.h && wetRun.h.dmg}`);
  // mais água, mais dano
  const small = run(6);
  assert.ok(small.h.dmg < wetRun.h.dmg);
});

test('tromba: anti-aéreo com a água sob os pés dela; mais água, mais alto e mais forte', () => {
  const height = (n) => {
    const M = match('storm', 700);
    const A = M.fighters[0];
    if (n) pool(A, A.x, n, 1);
    let top = 0;
    steps(M, 40, i => { top = Math.min(top, A.y); return i === 0 ? I.SPECIAL | I.UP : 0; });
    return top;
  };
  assert.ok(height(24) < height(0), `alturas ${height(24)} e ${height(0)}`);
  const hit = (n) => {
    const M = match('storm', 110);
    const [A, B] = M.fighters;
    if (n) pool(A, A.x, n, 1);
    B.y = -170; B.vy = -300;
    return hits(steps(M, 50, i => (i === 0 ? I.SPECIAL | I.UP : 0))).reduce((a, e) => a + e.dmg, 0);
  };
  const a = hit(0), b = hit(40);
  assert.ok(a > 0, 'a tromba acerta quem está no ar');
  assert.ok(b > a, `mais forte com água: ${b} e ${a}`);
});

test('ressaca: chama a água, enche o reservatório, arrasta quem está dentro e acerta ao chegar', () => {
  const M = match('storm', 640);
  const [A, B] = M.fighters;
  A.tdeHeld = 0; A.tdeFloor.fill(100 / 48);
  const d0 = Math.abs(B.x - A.x);
  const ev = steps(M, 170, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.ok(ev.some(e => e.type === 'tdeRecall'));
  assert.ok(ev.some(e => e.type === 'tdeRecallStrike'), 'acertou ao chegar');
  assert.ok(hits(ev).length >= 1);
  assert.ok(Math.abs(B.x - A.x) < d0 - 150 || B.y < 0, 'arrastou');
  assert.ok(A.tdeHeld >= 90, `reservatório ${A.tdeHeld}`);
  near100(A);
});

test('ressaca contra quem absorve golpes (a barreira da Chapeuzinho) não quebra nada', () => {
  for (const foe of ['hood', 'crown', 'monk']) {
    const M = match(foe, 640);
    const A = M.fighters[0];
    A.tdeHeld = 0; A.tdeFloor.fill(100 / 48);
    steps(M, 170, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
    near100(A, foe);
  }
});

test('ressaca em chão seco não arrasta ninguém; e apanhar corta o fluxo', () => {
  let M = match('storm', 600);
  let [A, B] = M.fighters;
  const x0 = B.x;
  let ev = steps(M, 90, i => (i === 0 ? I.SPECIAL | I.LEFT : 0));
  assert.equal(B.x, x0, 'seco: ninguém se mexe');
  assert.ok(!ev.some(e => e.type === 'tdeRecallStrike'));
  M = match('storm', 100);
  [A, B] = M.fighters;
  A.tdeHeld = 0; A.tdeFloor.fill(100 / 48);
  ev = steps(M, 60, i => (i === 0 ? I.SPECIAL | I.LEFT : 0), i => (i === 16 ? I.HEAVY : 0));
  assert.ok(ev.some(e => e.type === 'tdeRecallEnd' && e.cut), 'cortou');
  assert.ok(A.tdeHeld < 80);
  near100(A);
  void B;
});

test('reservatório vazio: Jato e Chuva não saem, e a recusa aparece; os outros continuam', () => {
  const M = match('storm', 600);
  const A = M.fighters[0];
  A.tdeHeld = 8; A.tdeFloor[0] = 92;
  let ev = steps(M, 20, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'tdeDry'), 'avisou');
  assert.ok(!ev.some(e => e.type === 'move' && e.id === 'SN'), 'não saiu');
  assert.ok(!M.projectiles.some(q => q.type === 'tdeJet'));
  ev = steps(M, 1, I.UP | I.RIGHT);
  steps(M, 14);
  ev = steps(M, 12, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'tdeDry'), 'no ar também');
  assert.ok(!ev.some(e => e.type === 'move' && e.id === 'JS'));
  steps(M, 60);
  ev = steps(M, 20, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(ev.some(e => e.type === 'move' && e.id === 'SD'), 'olho-d\'água não depende da mão');
});

test('com o reservatório quase no fim, o Jato no ar já reservou: não dá para atirar duas vezes com água de uma', () => {
  const M = match('storm', 900);
  const A = M.fighters[0];
  A.tdeHeld = 13; A.tdeFloor[0] = 87;
  steps(M, 1, I.SPECIAL); steps(M, 15);
  assert.equal(A.tdeShots.length, 1);
  assert.ok(A.tdeHeld > 12.9, 'o reservatório só baixa quando cai');
  // ela continua atirando? não: resta 1 disponível
  steps(M, 24);
  const ev = steps(M, 20, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(!ev.some(e => e.type === 'move' && e.id === 'SN'));
});

test('andar: ela desliza mais rápido na água funda; o oponente atola até 72%, e o dash encurta', () => {
  const walkDist = (setup, who) => {
    const M = match('storm', 700);
    const F = M.fighters[who], [A] = M.fighters;
    setup(A, F);
    steps(M, 2);
    const x0 = F.x;
    const dir = who === 0 ? I.LEFT : I.RIGHT;
    steps(M, 30, who === 0 ? dir : 0, who === 1 ? dir : 0);
    return Math.abs(F.x - x0);
  };
  const dry = walkDist(() => {}, 0), glide = walkDist(A => setFlood(A), 0);
  assert.ok(glide > dry * 1.15, `ela: seco ${dry}, água ${glide}`);
  const foeDry = walkDist(() => {}, 1), foeWet = walkDist(A => { A.tdeHeld = 0; A.tdeFloor.fill(100 / 48); }, 1);
  assert.ok(foeWet < foeDry * 0.9, `oponente: seco ${foeDry}, água ${foeWet}`);

  // a lentidão cheia, em água funda de verdade
  const M = match('storm', 500);
  const [A, B] = M.fighters;
  A.tdeHeld = 0; A.tdeFloor.fill(100 / 48);
  A.tdeFloor[cellOf(B.x)] += 0; 
  for (let i = 0; i < 48; i++) A.tdeFloor[i] = 0;
  A.tdeFloor.fill(100 / 48);
  const c = cellOf(B.x);
  for (let k = -6; k <= 6; k++) { A.tdeFloor[c + k] += 1.2; A.tdeFloor[0] -= 1.2; }
  S.stepMatch(M, [0, 0]);
  assert.ok(B.moveK < 0.82 && B.moveK >= 0.72, `moveK ${B.moveK}`);

  const dashLen = (flood) => {
    const Q = match('storm', 900);
    const [a, b] = Q.fighters;
    if (flood) setFlood(a);
    steps(Q, 2);
    const x0 = b.x;
    steps(Q, 1, 0, I.LEFT); steps(Q, 2); steps(Q, 1, 0, I.LEFT); steps(Q, 22);
    return Math.abs(b.x - x0);
  };
  assert.ok(dashLen(true) < dashLen(false) * 0.92, `dash ${dashLen(true)} e ${dashLen(false)}`);
});

test('ela bebe a poça onde pisa: é o jeito de buscar água a pé', () => {
  const M = match('storm', 700);
  const A = M.fighters[0];
  A.tdeHeld = 0; A.tdeFloor.fill(100 / 48);
  steps(M, 120);
  assert.ok(A.tdeHeld > 4, `bebeu ${A.tdeHeld}`);
  near100(A);
});

test('encharcado: quem apanha em água funda toma mais', () => {
  const dmg = (flood) => {
    const M = match('storm', 110);
    if (flood) setFlood(M.fighters[0]);
    return hits(steps(M, 20, i => (i === 0 ? I.LIGHT : 0)))[0].dmg;
  };
  assert.ok(dmg(true) > dmg(false));
});

test('↓ pesado arranca água do fundo para o reservatório e bate mais forte com ela', () => {
  const run = (n) => {
    const M = match('storm', 130);
    const A = M.fighters[0];
    if (n) pool(A, A.x, n, 2);
    const held0 = A.tdeHeld;
    const ev = steps(M, 34, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
    return { dmg: hits(ev)[0].dmg, gained: A.tdeHeld - held0, A };
  };
  const dry = run(0), wetRun = run(30);
  assert.ok(wetRun.gained >= 15, `ganhou ${wetRun.gained}`);
  assert.ok(wetRun.dmg > dry.dmg);
  near100(wetRun.A);
});

test('← pesado levanta a cortina: gasta água, segura o projétil do oponente e desaba em poça', () => {
  const M = match('storm', 500);
  const [A, B] = M.fighters;
  const ev0 = steps(M, 24, i => (i === 0 ? I.HEAVY | I.LEFT : 0));
  assert.ok(ev0.some(e => e.type === 'tdeCurtainNew'));
  assert.ok(M.projectiles.some(q => q.type === 'tdeCurtain'));
  near100(A, 'de pé');
  steps(M, 160);
  assert.ok(!M.projectiles.some(q => q.type === 'tdeCurtain'), 'desabou');
  assert.ok(floorSum(A) > 9, 'virou poça');
  near100(A, 'depois');
  void B;
});

test('chuva de gotas: gasta 15 no ar, cinco gotas, cada uma vira poça', () => {
  const M = match('storm', 300);
  const A = M.fighters[0];
  steps(M, 1, I.UP); steps(M, 12);
  const ev = steps(M, 110, i => (i === 0 ? I.SPECIAL : 0));
  assert.ok(ev.some(e => e.type === 'move' && e.id === 'JS'));
  assert.equal(ev.filter(e => e.type === 'proj' && e.ptype === 'tdeRainDrop').length, 5);
  assert.ok(ev.filter(e => e.type === 'tdeDrop' && e.why === 'shot').length === 5, 'as cinco caíram');
  near100(A);
});

test('mergulho: na água, some na poça e reaparece na água perto do oponente; no seco, só bate a cara', () => {
  const run = (water) => {
    const M = match('storm', 500);
    const [A, B] = M.fighters;
    if (water) { A.tdeHeld = 40; A.tdeFloor.fill(60 / 48); }
    steps(M, 1, I.UP); steps(M, 14);
    const ev = steps(M, 120, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
    return { ev, A, B };
  };
  const wetR = run(true), dry = run(false);
  assert.ok(wetR.ev.some(e => e.type === 'tdeDiveIn'));
  assert.ok(wetR.ev.some(e => e.type === 'tdeDiveOut'));
  const out = wetR.ev.find(e => e.type === 'tdeDiveOut');
  assert.ok(Math.abs(out.px - wetR.B.x) < 200, 'perto do oponente');
  assert.ok(dry.ev.some(e => e.type === 'tdeDiveDry'));
  assert.ok(!dry.ev.some(e => e.type === 'tdeDiveOut'));
});

test('os dez combos fluidos fecham, cada um devolve água ao chão, e o ← termina do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  for (const first in FIN) {
    const M = S.createMatch({ p1: 'tide', p2: 'storm', seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -50; B.x = 50; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK;
    const d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0, floor0 = 0, spilled = 0;
    for (let i = 0; i < 220; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first]) { if (!seen) { x0 = Math.sign(B.x - A.x); floor0 = floorSum(A); } seen = true; }
      if (seen) {
        n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
        spilled += M.events.filter(e => e.type === 'tdeDrop' && e.why === 'combo').reduce((a, e) => a + e.n, 0);
      }
      assert.ok(Math.abs(total(A) - 100) < 1e-6, `${FIN[first]} soma ${total(A)}`);
    }
    assert.ok(seen, `${first}: não chegou em ${FIN[first]}`);
    assert.ok(n >= 3, `${FIN[first]}: só ${n} acertos`);
    assert.ok(spilled >= 8, `${FIN[first]}: não devolveu água (${spilled})`);
    if (d === 'B') assert.notEqual(Math.sign(B.x - A.x), x0, `${FIN[first]} deveria terminar do outro lado`);
    const mv = S.CHARS.tide.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'));
    assert.ok(mv.hits[mv.hits.length - 1].spill > 0);
    void floor0;
  }
});

test('supremo: cinemática completa, 250 ou mais, bônus pelo volume no chão, e o palco fica alagado', () => {
  const run = (floorN) => {
    const M = match('storm', 240);
    const [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    A.meter = 100;
    if (floorN) pool(A, 0, floorN, 8);
    const hp = B.hp;
    let cine = false, duringFloor = -1;
    for (let i = 0; i < 520; i++) {
      S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
      if (M.cine) { cine = true; if (M.cine.f === 60) duringFloor = floorSum(A); near100(A, 'na cinemática'); }
      if (cine && !M.cine) { S.stepMatch(M, [0, 0]); break; }
    }
    assert.ok(cine, 'abriu a cinemática');
    assert.equal(duringFloor, 0, 'toda a água voltou');
    assert.equal(A.tdeHeld, 0, 'caiu tudo');
    near100(A, 'depois');
    const cells = A.tdeFloor.filter(v => v > 0.8).length;
    assert.ok(cells >= 40, `alagou ${cells} células`);
    return hp - B.hp;
  };
  const base = run(0), rich = run(80);
  assert.ok(base >= 250, `dano ${base}`);
  assert.ok(rich - base >= 60, `bônus ${rich - base}`);
});

test('round novo: tudo volta ao começo', () => {
  const M = S.createMatch({ p1: 'tide', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  S.stepMatch(M, [0, 0]);
  A.tdeHeld = 30; A.tdeFloor[10] = 70; A.tdeRecallT = 40; A.tdeShots = [{ id: 999, amt: 5, x: 0 }]; A.tdeSuck = 9;
  B.hp = 1;
  for (let i = 0; i < 700 && M.round === 1; i++) { if (i === 3) B.hp = 0; S.stepMatch(M, [0, 0]); }
  assert.equal(M.round, 2);
  for (let i = 0; i < 4; i++) S.stepMatch(M, [0, 0]);
  assert.equal(A.tdeHeld, 100);
  assert.equal(floorSum(A), 0);
  assert.equal(A.tdeRecallT, 0);
  assert.equal(A.tdeShots.length, 0);
  assert.equal(A.tdeSuck, 0);
});

test('determinístico com a água correndo', () => {
  const play = () => {
    const r = playMatch(S, { p1: 'tide', p2: 'ronin', s1: 'aggressive', s2: 'chaotic', seed: 11 });
    return JSON.stringify([r.frames, r.winner, r.M.fighters.map(F => [F.x, F.y, F.hp, F.meter]), r.M.fighters[0].tdeFloor, r.M.fighters[0].tdeHeld]);
  };
  assert.equal(play(), play());
});

test('espelho: duas Iaras têm água separada, e cada uma atola na água da outra', () => {
  const M = S.createMatch({ p1: 'tide', p2: 'tide', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -300; B.x = 300; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  A.tdeHeld = 0; A.tdeFloor.fill(100 / 48);
  S.stepMatch(M, [0, 0]);
  assert.equal(B.tdeHeld, 100, 'a dela é dela');
  assert.equal(floorSum(B), 0);
  assert.ok(B.moveK < 1, 'atola na água da outra');
  assert.ok(A.moveK > 1, 'desliza na própria');
  near100(A); near100(B);
});

test('a IA usa a água: gasta, empurra, chama de volta', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'tide', p2: ['ronin', 'storm', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) if (/^tde/.test(e.type) || (e.type === 'move' && e.char === 'tide')) { const n = e.type === 'move' ? e.id : e.type; seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  assert.ok(seen.tdeDrop > 0, 'gasta água');
  assert.ok(seen.tdeVaga > 0, 'empurra a vaga');
  assert.ok(seen.tdeRecall > 0, 'chama a Ressaca');
  assert.ok(seen.tdeGeyserNew > 0, 'sobe o gêiser');
});

// ---------- nomes que ninguém confere em tempo de execução: som, efeito e evento que não existem somem em silêncio ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['tide', 'tide-special', 'tide-plus', 'tide-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = read('src/fx/tide.js') + read('src/fx/tide-combo.js') + read('src/fx/tide-mae.js');
const SFX_SRC = read('src/audio/sfx-tide.js');

test('todo som, efeito de golpe, impacto e evento citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(tde\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(tde\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(tde\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(tde\w+)', o:/g))) {
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  }
  for (const n of uniq(MOVE_SRC, /emit\(M, '(tde\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.tdeMae')), /'(tdeX\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(tde\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['tdeJet', 'tdeCrest', 'tdeSpray', 'tdeRainDrop', 'tdeGeyser', 'tdeTromba', 'tdeCurtain', 'tdeLandWave', 'tdeUndertow']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/tide.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('tde'));
  assert.ok(names.length > 25);
  for (const k of names) SFX[k](X, 0, 1);
});
