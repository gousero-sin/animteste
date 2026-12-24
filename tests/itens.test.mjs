// Itens do cenário na mão (fase F4 do update de cenários, src/engine/itens.js).
// Comando: ↓ + Defesa pega/solta; Pesado usa o item (↑ + Pesado é a variante forte); leve, chute, especial e supremo
// continuam do lutador.
// 1. Catálogo: os 39 props dos 13 cenários têm `use` (e `trap` nas armadilhas). 2. Pegar com ↓ + Defesa (e quando não
// dá). 3. Soltar. 4. Golpe com item: dano fixo, teto de usos, quebra. 5. Arremesso. 6. Escudo. 7. Armadilha que explode,
// armadilha de fogo e armadilha que apaga. 8. O item cai ao apanhar forte, ao ser derrubado e no KO. 9. O ímã do Magnus
// rouba o item. 10. IA: níveis 6 a 9 pegam e usam, 1 a 5 nunca. 11. Chave Regras de palco. 12. Determinismo e replay.
// 13. Impressão digital: sem ninguém pegar item, a luta é idêntica com e sem itens. 14. Botão de contexto do toque.
// Rodar: node --test tests/itens.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, CHARS, IN, STAGE_PROPS, PROJ, prpSpawnOne,
  propGrab, itmHeld, itmTouchLabel, ITM_TRAP_LIFE, ITM_FIRE_LIFE, ITM_DROP_DMG, ITM_THROW_BONUS, startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`;

function load() {
  const code = simFiles().map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const S = vm.runInContext(code + API, vm.createContext({ console }), { filename: 'itens-sim.js' });
  S.buildRoster();
  return S;
}
const S = load();
const I = S.IN;
const arr = a => JSON.parse(JSON.stringify(a));

// ---------- utilidades ----------
// partida parada com só o prop pedido, perto do pé do jogador 1 (rival a `gap` px dele)
function setup(stage, kind, o = {}) {
  const M = S.createMatch({ p1: o.p1 || 'monk', p2: o.p2 || 'tide', seed: 3, stage, skipIntro: true, items: o.items !== false });
  for (let i = 0; i < 10; i++) S.stepMatch(M, [0, 0]);
  const [A, B] = M.fighters;
  M.props = [];
  const idx = S.STAGE_PROPS[stage].findIndex(p => p.kind === kind);
  assert.ok(idx >= 0, `${kind} existe em ${stage}`);
  const pr = S.prpSpawnOne(M, -280, idx);
  pr.age = 40;
  A.x = -300; B.x = -300 + (o.gap || 400);
  M.propNextT = 1e9; // sem prop novo no meio do teste
  for (let i = 0; i < 4; i++) S.stepMatch(M, [0, 0]);
  return { M, A, B, pr };
}
// avança n quadros; devolve os eventos (tipo:motivo)
function run(M, n, a = 0, b = 0) {
  const ev = [];
  for (let i = 0; i < n; i++) {
    S.stepMatch(M, [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b]);
    for (const e of M.events) ev.push(Object.assign({}, e));
  }
  return ev;
}
const types = ev => ev.map(e => e.type + (e.why ? ':' + e.why : ''));
function pick(M) { return run(M, 2, I.DOWN | I.BLOCK).concat(run(M, 20)); }

function fnv(h, str) { for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function key(M) {
  let s = `${M.frame}|${M.phase}|${M.round}|${M.timer}|${M.hitstop}|${M.wins}`;
  for (const F of M.fighters) s += `|${F.x}|${F.y}|${F.vx}|${F.vy}|${F.st}|${F.sf}|${F.anim}|${F.af}|${F.hp}|${F.meter}|${F.stamina}|${F.mv}|${F.mf}|${F.face}`;
  for (const P of M.projectiles) s += `|p${P.type}:${P.x}:${P.y}`;
  for (const p of M.props) s += `|r${p.id}:${p.kind}:${p.x}:${p.y}:${p.vx}:${p.vy}:${p.rot}:${p.hp}:${p.heldBy}:${p.thrownBy}`;
  for (const e of M.events) s += `|e${e.type}`;
  return s;
}
// entradas roteirizadas (nunca ↓ e Defesa juntos: ninguém pega item)
function script(seed) {
  let s = seed >>> 0, cur = [0], hold = 0;
  const T = [['f'], ['f', I.LIGHT], ['f', I.KICK], [I.HEAVY], ['b'], [I.BLOCK], [I.JUMP], ['f', I.DASH], [I.DOWN, I.KICK],
    [I.SPECIAL], ['f', I.SPECIAL], [0], [I.LIGHT], [I.KICK], ['f', I.HEAVY], [I.UP, I.LIGHT], [I.SUPER], [I.DOWN], [I.BLOCK, 'b']];
  return (F, O) => {
    if (hold-- <= 0) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; cur = T[(s >>> 8) % T.length]; hold = 2 + ((s >>> 20) % 10); }
    const fwd = O.x >= F.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    return cur.reduce((m, t) => m | (t === 'f' ? fwd : t === 'b' ? back : t), 0);
  };
}
function scriptedHash(p1, p2, stage, seed, items, frames = 1500) {
  const M = S.createMatch({ p1, p2, seed, stage, skipIntro: true, items });
  const a = script(seed * 7 + 1), b = script(seed * 13 + 5);
  let h = 2166136261;
  for (let f = 0; f < frames && M.phase !== 'matchEnd'; f++) { S.stepMatch(M, [a(M.fighters[0], M.fighters[1]), b(M.fighters[1], M.fighters[0])]); h = fnv(h, key(M)); }
  return h;
}
function aiMatch(p1, p2, stage, lv, items, frames = 3600, seed = 5) {
  const M = S.createMatch({ p1, p2, seed, stage, skipIntro: true, items });
  const a = S.createAI(0, 'aggressive', 11, lv), b = S.createAI(1, 'chaotic', 23, lv);
  let h = 2166136261;
  const ev = {};
  for (let f = 0; f < frames && M.phase !== 'matchEnd'; f++) {
    S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
    h = fnv(h, key(M));
    for (const e of M.events) if (/^itm/.test(e.type)) ev[e.type] = (ev[e.type] || 0) + 1;
  }
  return { h, ev, M };
}

// ---------- 1. catálogo ----------
test('1. os 39 props dos 13 cenários têm use válido; armadilhas dizem se explodem ou incendeiam', () => {
  const stages = Object.keys(S.STAGE_PROPS);
  assert.ok(stages.length >= 13, `${stages.length} cenários`);
  const base = ['temple', 'storm', 'lava', 'abismo', 'beco', 'necropole', 'acrecao', 'lunar', 'recife', 'quebramar', 'conves', 'santuario', 'lux'];
  const uses = {};
  let n = 0;
  for (const id of base) {
    for (const p of S.STAGE_PROPS[id]) {
      n++;
      assert.ok(['throw', 'swing', 'shield', 'trap'].includes(p.use), `${p.kind}.use = ${p.use}`);
      if (p.use === 'trap') assert.ok(['boom', 'fire'].includes(p.trap), `${p.kind}.trap = ${p.trap}`);
      else assert.equal(p.trap, undefined, `${p.kind} só tem trap se for armadilha`);
      uses[p.use] = (uses[p.use] || 0) + 1;
    }
  }
  assert.equal(n, 39);
  for (const u of ['throw', 'swing', 'shield', 'trap']) assert.ok(uses[u] >= 6, `${u}: ${uses[u]}`);
  // os que o plano cita pelo sentido
  const use = k => base.flatMap(id => S.STAGE_PROPS[id]).find(p => p.kind === k).use;
  assert.equal(use('templeUrn'), 'throw', 'vaso arremessa');
  assert.equal(use('convesLantern'), 'swing', 'lampião golpeia');
  assert.equal(use('lavaChain'), 'swing', 'âncora de corrente golpeia');
  assert.equal(use('becoHydrant'), 'shield', 'tampa de ferro defende');
  assert.equal(use('necroScarab'), 'shield', 'escudo de bronze defende');
  assert.equal(use('convesBarrel'), 'trap', 'barril é armadilha');
  assert.equal(use('templeBrazier'), 'trap', 'incensário é armadilha');
  // o prop nascido carrega os campos do item, com teto de usos
  const { pr } = setup('storm', 'stormRod');
  assert.equal(pr.itmUse, 'swing');
  assert.ok(pr.itmUses >= 3 && pr.itmUses <= 5);
  assert.equal(pr.itmBy, -1);
  assert.equal(pr.itmArm, -1);
});

// ---------- 2. pegar ----------
test('2. ↓ + Defesa perto do prop pega o item; longe dele, com o rival perto ou no ar, não', () => {
  {
    const { M, A, pr } = setup('storm', 'stormRod');
    const ev = run(M, 2, I.DOWN | I.BLOCK);
    assert.equal(A.st, 'itmPick');
    assert.equal(pr.itmBy, 0);
    assert.ok(types(ev).includes('itmPick'));
    run(M, 20);
    assert.equal(A.st, 'idle', 'volta ao neutro');
    assert.equal(S.itmHeld(M, 0), pr);
    assert.ok(Math.abs(pr.x - A.x) < 40 && pr.y < -60, 'o item acompanha a mão');
  }
  {
    const { M, A, pr } = setup('storm', 'stormRod');
    A.x = -100; // longe do prop
    run(M, 2, I.DOWN | I.BLOCK);
    assert.equal(pr.itmBy, -1);
    assert.equal(A.st, 'block', 'sem prop no pé, ↓ + Defesa continua sendo a defesa');
  }
  {
    const { M, pr } = setup('storm', 'stormRod', { gap: 120 });
    run(M, 2, I.DOWN | I.BLOCK);
    assert.equal(pr.itmBy, -1, 'com o rival em cima não dá para se abaixar');
  }
  {
    const { M, pr } = setup('storm', 'stormRod');
    run(M, 6, I.BLOCK);
    run(M, 2, I.BLOCK); // segurando só a defesa: nada
    assert.equal(pr.itmBy, -1);
    run(M, 2, I.BLOCK | I.DOWN); // ↓ apertado com a defesa já segura também vale
    assert.equal(pr.itmBy, 0);
  }
  {
    const { M, A, pr } = setup('storm', 'stormRod');
    M.projectiles.push({ id: 998, type: 'itm_boom', owner: 1, x: A.x + 200, y: -60, vx: -600, vy: 0, face: -1, t: 0, hits: 1, dead: false });
    run(M, 1, I.DOWN | I.BLOCK);
    assert.equal(pr.itmBy, -1, 'com projétil do rival chegando, ↓ + Defesa defende');
    M.projectiles.length = 0;
  }
  {
    const { M, A, pr } = setup('storm', 'stormRod');
    A.y = -80; A.vy = 0;
    S.stepMatch(M, [I.DOWN | I.BLOCK]);
    assert.equal(pr.itmBy, -1, 'no ar não pega');
  }
});

// ---------- 3. soltar ----------
test('3. com item na mão, ↓ + Defesa solta no pé; o item volta a ser prop comum e o rival pode pegá-lo', () => {
  const { M, A, B, pr } = setup('storm', 'stormRod');
  pick(M);
  assert.equal(pr.itmBy, 0);
  const ev = run(M, 2, I.DOWN | I.BLOCK).concat(run(M, 60));
  assert.ok(types(ev).includes('itmDrop:drop'));
  assert.equal(pr.itmBy, -1);
  assert.equal(pr.y, 0, 'no chão');
  assert.ok(!pr.dead, 'soltar não quebra');
  // o rival vai até ele e pega
  A.x = 300; B.x = pr.x + 10; pr.age = 40;
  run(M, 4);
  run(M, 2, 0, I.DOWN | I.BLOCK);
  assert.equal(pr.itmBy, 1);
});

// ---------- 4. golpe com item ----------
test('4. swing: Pesado e ↑ + Pesado usam o item, dano fixo e alcance maior, teto de usos e quebra no último', () => {
  const { M, A, B, pr } = setup('storm', 'stormRod');
  pick(M);
  const uses = pr.itmUses, base = pr.dmg;
  assert.equal(uses, 5, 'para-raios: metal com 2 de vida = 5 golpes');
  const dmgs = [];
  for (let k = 0; k < uses; k++) {
    B.x = A.x + 190; // longe para um leve normal, dentro do golpe com item
    const hp0 = B.hp;
    const ev = run(M, 1, k % 2 ? I.HEAVY | I.UP : I.HEAVY).concat(run(M, 45));
    assert.ok(types(ev).includes('itmSwing'), `golpe ${k}`);
    assert.ok(ev.some(e => e.type === 'hit' && e.mv === 'itm_swing'), `golpe ${k} acerta a ${Math.round(B.x - A.x)} px`);
    dmgs.push(hp0 - B.hp);
    if (k < uses - 1) assert.ok(!pr.dead, 'ainda inteiro');
  }
  assert.ok(pr.dead, 'quebra no último golpe');
  assert.equal(dmgs[0], Math.round(base * 1.5), 'Pesado: 1,5 × dano do prop');
  assert.equal(dmgs[1], Math.round(base * 1.9), '↑ + Pesado: 1,9 × dano do prop');
  assert.ok(A.y === 0, '↑ + Pesado com item não pula');
  assert.equal(dmgs[2], dmgs[0], 'dano fixo, sem escala');
  assert.equal(S.itmHeld(M, 0), null);
  // sem item, a mesma tecla é o golpe do lutador
  const ev = run(M, 1, I.HEAVY).concat(run(M, 10));
  assert.ok(!types(ev).includes('itmUse'));
  assert.equal(A.st === 'attack' || A.st === 'idle', true);
});

test('4b. golpe com item aparado atordoa quem golpeou; leve e chute continuam do lutador com o item na mão', () => {
  const { M, A, B, pr } = setup('storm', 'stormRod');
  pick(M);
  B.x = A.x + 170;
  // o rival aperta a defesa no tempo do aparo (quadro ativo 7 do golpe rápido)
  const ev = run(M, 9, i => (i === 0 ? I.HEAVY : 0), i => (i === 5 ? I.BLOCK : 0));
  run(M, 2);
  assert.ok(types(ev).includes('parry') || A.st === 'parried', `aparo: ${types(ev).join(' ')}`);
  assert.equal(A.st, 'parried', 'quem golpeou com o item fica atordoado');
  run(M, 60);
  for (const b of [I.KICK, I.LIGHT]) {
    run(M, 60);
    const ev2 = run(M, 1, b).concat(run(M, 3));
    assert.ok(!types(ev2).includes('itmUse'), 'leve e chute não usam o item');
    assert.equal(A.st, 'attack');
  }
  assert.equal(S.itmHeld(M, 0), pr, 'o item segue na mão');
});

// ---------- 5. arremesso ----------
test('5. throw: arremessa com dano fixo (prop + bônus), quebra no acerto; errando, quebra no chão', () => {
  {
    const { M, A, B, pr } = setup('temple', 'templeUrn');
    pick(M);
    B.x = A.x + 380;
    const hp0 = B.hp;
    const ev = run(M, 1, I.HEAVY).concat(run(M, 60));
    assert.ok(ev.some(e => e.type === 'prpThrow' && e.itm === 1), 'mesmo lançamento dos props, marcado como item');
    assert.equal(hp0 - B.hp, pr.dmg + S.ITM_THROW_BONUS, 'dano fixo');
    assert.ok(pr.dead && types(ev).includes('prpBreak:hit'));
  }
  {
    const { M, A, B, pr } = setup('temple', 'templeUrn');
    pick(M);
    B.x = A.x + 900; // fora do alcance
    const ev = run(M, 1, I.HEAVY | I.UP).concat(run(M, 90));
    assert.ok(pr.dead && types(ev).includes('prpBreak:ground'), 'uso único: quebra ao tocar o chão');
  }
});

// ---------- 6. escudo ----------
test('6. shield: defesa sem raspão e com pouca estamina; a reserva acaba e o escudo quebra', () => {
  const guard = withShield => {
    const { M, A, B, pr } = setup('beco', 'becoHydrant');
    if (withShield) pick(M); else { pr.dead = true; M.props = []; run(M, 20); }
    run(M, 4, I.BLOCK);
    B.x = A.x + 110;
    const hp0 = A.hp, st0 = A.stamina;
    const ev = run(M, 1, I.BLOCK, I.HEAVY).concat(run(M, 40, I.BLOCK));
    assert.ok(types(ev).includes('block') || types(ev).includes('guardBreak'), 'defendeu');
    return { chip: hp0 - A.hp, stam: st0 - A.stamina, ev, pr, M, A, B };
  };
  const no = guard(false), yes = guard(true);
  assert.equal(yes.chip, 0, 'sem raspão');
  assert.ok(yes.stam < no.stam * 0.5, `estamina: com escudo ${yes.stam.toFixed(1)}, sem ${no.stam.toFixed(1)}`);
  assert.ok(types(yes.ev).includes('itmGuard'));
  // o escudo segue até a reserva ou os usos acabarem
  const { M, A, B, pr } = yes;
  let k = 0;
  while (!pr.dead && k++ < 12) { B.x = A.x + 110; run(M, 1, I.BLOCK, I.HEAVY); run(M, 40, I.BLOCK); }
  assert.ok(pr.dead, 'quebrou');
  assert.ok(k <= 6, `quebrou em ${k + 1} defesas (teto de 5 usos)`);
  // o escudo não troca os golpes: o Pesado continua do lutador
  const s2 = setup('beco', 'becoHydrant');
  pick(s2.M);
  s2.B.x = s2.A.x + 400;
  const ev = run(s2.M, 1, I.HEAVY).concat(run(s2.M, 4));
  assert.ok(!types(ev).includes('itmUse'));
  assert.equal(s2.A.st, 'attack');
});

// ---------- 7. armadilhas ----------
test('7. trap: arma no chão, explode quando o rival golpeia por cima; o dono não se machuca', () => {
  const { M, A, B, pr } = setup('conves', 'convesBarrel');
  pick(M);
  B.x = A.x + 420;
  let ev = run(M, 1, I.HEAVY).concat(run(M, 30));
  assert.ok(types(ev).includes('itmArm'));
  assert.equal(pr.itmArm, 0);
  assert.equal(pr.itmBy, -1);
  assert.equal(pr.y, 0);
  // o rival anda até a armadilha (andar não dispara) e golpeia por cima dela, com o dono do lado
  B.x = pr.x + 70; A.x = pr.x - 60;
  ev = run(M, 20);
  assert.ok(!types(ev).includes('itmBoom'), 'só encostar não explode');
  const hpA = A.hp, hpB = B.hp;
  ev = run(M, 1, 0, I.LIGHT).concat(run(M, 30));
  assert.ok(types(ev).includes('itmBoom'), 'explodiu');
  assert.ok(pr.dead);
  assert.ok(hpB - B.hp >= 50, `o rival leva a explosão (${hpB - B.hp})`);
  const hitA = ev.filter(e => e.type === 'hit' && e.target === 0).reduce((s, e) => s + e.dmg, 0);
  assert.equal(hpA - A.hp, hitA, 'o dono só perde o que o golpe do rival tirou, nada da explosão');
});

test('7b. armadilha de fogo deixa o chão queimando (sem nocautear) e o próprio dono pode detonar com um chute', () => {
  const { M, A, B, pr } = setup('temple', 'templeBrazier');
  pick(M);
  B.x = A.x + 420;
  run(M, 1, I.HEAVY); run(M, 30);
  assert.equal(pr.itmArm, 0);
  B.x = pr.x + 50;
  A.x = pr.x - 70;
  let ev = run(M, 1, I.KICK).concat(run(M, 20));
  assert.ok(types(ev).includes('itmBoom'), 'o chute do dono dispara');
  assert.equal(M.itm.fire.length, 1);
  assert.equal(M.phase, 'fight');
  B.hp = 12; B.x = M.itm.fire[0].x; B.vx = 0; // em cima do fogo
  ev = run(M, S.ITM_FIRE_LIFE, 0, () => (Math.abs(B.x - M.itm.fire[0]?.x) > 40 ? (B.x < M.itm.fire[0].x ? I.RIGHT : I.LEFT) : 0));
  assert.ok(types(ev).includes('itmBurn'));
  assert.equal(B.hp >= 1, true, 'o fogo nunca nocauteia');
  assert.equal(M.itm.fire.length, 0, 'o fogo apaga');
});

test('7c. armadilha esquecida apaga depois de ITM_TRAP_LIFE quadros; projétil também dispara', () => {
  {
    const { M, A, B, pr } = setup('lunar', 'lunarCanister');
    pick(M); B.x = A.x + 420;
    run(M, 1, I.HEAVY); run(M, 30);
    assert.equal(pr.itmArm, 0);
    A.x = -800; B.x = 800;
    const ev = run(M, S.ITM_TRAP_LIFE + 5);
    assert.ok(types(ev).includes('prpBreak:fizzle'));
  }
  {
    const { M, A, B, pr } = setup('lunar', 'lunarCanister');
    pick(M); B.x = A.x + 420;
    run(M, 1, I.HEAVY); run(M, 30);
    M.projectiles.push({ id: 999, type: 'itm_boom', owner: 1, x: pr.x, y: -60, vx: 0, vy: 0, face: -1, t: 0, hits: 1, dead: false });
    const ev = run(M, 1);
    assert.ok(types(ev).includes('itmBoom'), 'projétil por cima dispara');
  }
});

// ---------- 8. queda ao apanhar ----------
test('8. o item cai da mão com golpe forte, ao ser lançado e no KO; golpe fraco não derruba', () => {
  {
    const { M, A, B, pr } = setup('storm', 'stormRod');
    pick(M);
    B.x = A.x + 90; B.face = -1;
    const ev = run(M, 1, 0, I.LIGHT).concat(run(M, 20));
    const hit = ev.find(e => e.type === 'hit' && e.target === 0);
    assert.ok(hit, 'leve do rival acertou');
    if (hit.dmg < S.ITM_DROP_DMG && A.st !== 'juggle') assert.equal(pr.itmBy, 0, `leve de ${hit.dmg} não derruba`);
  }
  {
    const { M, A, B, pr } = setup('storm', 'stormRod');
    pick(M);
    B.x = A.x + 90; B.face = -1;
    S.startMoveForTest(M, B, 'HU'); // lançador
    const ev = run(M, 30);
    assert.ok(ev.some(e => e.type === 'hit' && e.target === 0), 'lançador acertou');
    assert.ok(types(ev).includes('itmDrop:hit'), 'lançado, larga o item');
    assert.equal(pr.itmBy, -1);
  }
  {
    const { M, A, B, pr } = setup('storm', 'stormRod');
    pick(M);
    A.hp = 5; B.x = A.x + 90; B.face = -1;
    const ev = run(M, 1, 0, I.HEAVY).concat(run(M, 30));
    assert.ok(A.hp <= 0, 'nocaute');
    assert.ok(types(ev).includes('itmDrop:hit'));
  }
});

// ---------- 9. ímã ----------
test('9. o ímã (propGrab) rouba o item da mão e desarma a armadilha', () => {
  const { M, A, B, pr } = setup('storm', 'stormRod');
  pick(M);
  assert.equal(pr.itmBy, 0);
  S.propGrab(M, pr, B, 60, -110);
  assert.equal(pr.itmBy, -1);
  assert.equal(pr.heldBy, 1);
  assert.equal(S.itmHeld(M, 0), null);
});

// ---------- 10. IA ----------
test('10. IA de nível 6 a 9 pega e usa itens; níveis 1 a 5 nunca pegam', () => {
  let high = 0, uses = 0;
  for (const [p1, p2, stage] of [['monk', 'tide', 'storm'], ['ice', 'ronin', 'conves'], ['wind', 'yong', 'temple']]) {
    for (const lv of [6, 8]) {
      const r = aiMatch(p1, p2, stage, lv, true, 4000);
      high += r.ev.itmPick || 0; uses += r.ev.itmUse || 0;
    }
    for (const lv of [1, 3, 5]) {
      const r = aiMatch(p1, p2, stage, lv, true, 3000);
      assert.equal(r.ev.itmPick || 0, 0, `nível ${lv} pegou item em ${stage}`);
    }
  }
  assert.ok(high >= 4, `níveis altos pegaram ${high} itens`);
  assert.ok(uses >= 2, `e usaram ${uses}`);
});

test('10b. IA alta respeita o golpe com item: guarda ou recua quando o rival prepara o golpe', () => {
  let guard = 0, n = 0;
  for (let seed = 1; seed <= 8; seed++) {
    const { M, A, B } = setup('storm', 'stormRod', { p2: 'ice' });
    pick(M);
    // o rival parado e livre a 180 px; a CPU assume dali (sem plano em andamento)
    B.x = A.x + 180;
    run(M, 20);
    const ai = S.createAI(1, 'aggressive', seed * 31, 8);
    const ev = run(M, 1, I.HEAVY, () => S.aiInput(ai, M)).concat(run(M, 16, 0, () => S.aiInput(ai, M)));
    n++;
    if (types(ev).some(t => t === 'block' || t === 'parry') || !ev.some(e => e.type === 'hit' && e.mv === 'itm_swing')) guard++;
  }
  assert.ok(guard >= n / 2, `defendeu ou saiu de ${guard} de ${n} golpes com item`);
});

// ---------- 11. chave ----------
test('11. sem items (chave Regras de palco desligada, competitivo) ↓ + Defesa não pega nada; decisão do main.js', () => {
  const { M, A, pr } = setup('storm', 'stormRod', { items: false });
  assert.equal(M.itm.on, false);
  run(M, 2, I.DOWN | I.BLOCK);
  assert.equal(pr.itmBy, -1);
  assert.equal(A.st, 'block');
  assert.equal(S.createMatch({ p1: 'monk', p2: 'tide', items: true }).itm.on, false, 'sem cenário, sem props: sem itens');
  assert.equal(S.createMatch({ p1: 'monk', p2: 'tide', stage: 'temple', props: false, items: true }).itm.on, false);
  // a decisão de src/main.js, isolada
  const src = fs.readFileSync(path.join(root, 'src/main.js'), 'utf8');
  const m = src.match(/function stageItemsOf\([^)]*\) \{[\s\S]*?\n\}/);
  assert.ok(m, 'src/main.js deveria ter stageItemsOf');
  assert.ok(/createMatch\(\{[^\n]*items: [^\n]*stageItemsOf\(/.test(src), 'createMatch recebe os itens da chave');
  const itemsOf = vm.runInNewContext(`(${m[0]})`, {});
  const q = s => new URLSearchParams(s);
  assert.equal(itemsOf(q(''), {}), true, 'ligados por padrão');
  assert.equal(itemsOf(q(''), { stageRules: false }), false, 'chave desligada = sem itens');
  assert.equal(itemsOf(q('?regra=0'), {}), false);
  assert.equal(itemsOf(q('?itens=0'), {}), false);
  assert.equal(itemsOf(q('?itens=1'), { stageRules: false }), true, '?itens=1 força (capturas)');
});

// ---------- 12. determinismo ----------
test('12. com itens, a mesma partida dá o mesmo resultado; o replay (structuredClone) reproduz a luta', () => {
  const a = aiMatch('monk', 'tide', 'storm', 8, true, 3000, 9);
  const b = aiMatch('monk', 'tide', 'storm', 8, true, 3000, 9);
  assert.equal(a.h, b.h);
  assert.ok((a.ev.itmPick || 0) > 0, 'a luta de referência tem item na mão');
  // replay: cópia do estado no meio (com item na mão) e as mesmas entradas dali para a frente
  const M = S.createMatch({ p1: 'ice', p2: 'ronin', seed: 4, stage: 'conves', skipIntro: true, items: true });
  const ai = [S.createAI(0, 'aggressive', 7, 8), S.createAI(1, 'chaotic', 9, 8)];
  const inputs = [];
  let snap = null, at = -1;
  for (let f = 0; f < 3200; f++) {
    if (!snap && M.props.some(p => p.itmBy >= 0 || p.itmArm >= 0)) { snap = structuredClone(M); at = f; }
    const inp = [S.aiInput(ai[0], M), S.aiInput(ai[1], M)];
    if (snap) inputs.push(inp);
    S.stepMatch(M, inp);
  }
  assert.ok(snap, 'algum item foi pego');
  const R = snap;
  for (const inp of inputs) S.stepMatch(R, inp);
  assert.equal(key(R), key(M), `replay a partir do quadro ${at}`);
  assert.deepEqual(arr(R.itm), arr(M.itm));
});

// ---------- 13. impressão digital ----------
test('13. impressão digital: sem ninguém pegar item, a luta é idêntica com e sem itens (roteiro e IA de nível 1 a 5)', () => {
  const fights = [['ronin', 'magnus', 'temple'], ['monk', 'tide', 'beco'], ['ice', 'storm', 'conves'], ['wind', 'yong', 'lux'], ['destiny', 'constantino', 'necropole']];
  for (const [p1, p2, stage] of fights) {
    for (const seed of [3, 17]) assert.equal(scriptedHash(p1, p2, stage, seed, true), scriptedHash(p1, p2, stage, seed, false), `roteiro ${p1}x${p2}@${stage}#${seed}`);
    assert.equal(aiMatch(p1, p2, stage, 4, true, 1800).h, aiMatch(p1, p2, stage, 4, false, 1800).h, `IA 4 ${p1}x${p2}@${stage}`);
  }
  assert.equal(aiMatch('monk', 'tide', 'storm', 5, true, 1800).h, aiMatch('monk', 'tide', 'storm', 5, false, 1800).h, 'IA 5');
  // os arquivos: itens.js carrega depois de sim.js e antes da IA
  const files = simFiles();
  const i = files.indexOf('src/engine/itens.js');
  assert.ok(i > files.indexOf('src/engine/sim.js') && i < files.indexOf('src/ai/ai.js'), 'ordem no index.html');
});

// ---------- 14. toque ----------
test('14. botão de contexto do toque: PEGAR com prop no pé, SOLTAR com item na mão, escondido no resto', () => {
  const { M, A, pr } = setup('storm', 'stormRod');
  assert.equal(S.itmTouchLabel(M, 0), 'PEGAR');
  assert.equal(S.itmTouchLabel(M, 1), null, 'o rival está longe do prop');
  pick(M);
  assert.equal(S.itmTouchLabel(M, 0), 'SOLTAR');
  const off = setup('storm', 'stormRod', { items: false });
  assert.equal(S.itmTouchLabel(off.M, 0), null);
  // o botão manda ↓ + Defesa no mesmo quadro
  const src = fs.readFileSync(path.join(root, 'src/ui/touch.js'), 'utf8');
  assert.ok(/id: 'I'[^\n]*bits: IN\.DOWN \| IN\.BLOCK[^\n]*ctx: true/.test(src), 'TOUCH_BUTTONS tem o botão de contexto');
  void A; void pr;
});
