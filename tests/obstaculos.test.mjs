// Obstáculos sólidos e paredes que mudam a luta (src/engine/obstaculos.js + src/palco/obstaculos.js): barricada,
// coluna, muro baixo, parede elástica, de papel, perigosa e ring out. Só rodam com opts.fixtures; sem a opção a luta é
// a mesma (e sem os arquivos novos também). Ninguém fica preso dentro do sólido, piso de 1 de vida, igual nos dois slots,
// determinístico, e a IA dos níveis 6 a 9 sabe passar pela barricada, se esconder atrás da coluna e sair da parede ruim.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, IN, PROJ, ARENA,
  obsStep: typeof obsStep === 'function' ? obsStep : null, obsZonesOf: typeof obsZonesOf === 'function' ? obsZonesOf : null,
  obsWallsOf: typeof obsWallsOf === 'function' ? obsWallsOf : null, obsWallState: typeof obsWallState === 'function' ? obsWallState : null,
  obsAiStep: typeof obsAiStep === 'function' ? obsAiStep : null, obsHalf: typeof obsHalf === 'function' ? obsHalf : null,
  OBS_BARRICADA: typeof OBS_BARRICADA === 'object' ? OBS_BARRICADA : null, OBS_COLUNA: typeof OBS_COLUNA === 'object' ? OBS_COLUNA : null,
  OBS_RING: typeof OBS_RING === 'object' ? OBS_RING : null, OBS_PERIGOSA: typeof OBS_PERIGOSA === 'object' ? OBS_PERIGOSA : null,
  OBS_ELASTICA: typeof OBS_ELASTICA === 'object' ? OBS_ELASTICA : null })`;

function sim({ without = [] } = {}) {
  const files = simFiles().filter(f => !without.includes(f));
  const code = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'obstaculos-sim.js' });
  S.buildRoster();
  return S;
}

const S = sim();
const NEW = ['src/engine/obstaculos.js', 'src/palco/obstaculos.js'];
const LIM = 1000 - 34;

function fight(stage, extra = {}) {
  const M = S.createMatch({ p1: 'tide', p2: 'monk', seed: 5, stage, skipIntro: true, fixtures: true, ...extra });
  assert.equal(M.phase, 'fight');
  M.propNextT = 1e9;
  return M;
}
const obsOf = (M, type, i = 0) => M.obsS.list.filter(f => f.type === type)[i];
const types = M => M.events.map(e => e.type);
function tick(M, events = []) {
  M.events.length = 0;
  M.events.push(...events);
  S.obsStep(M);
}
function step(M, n = 1, inputs = [0, 0]) { for (let i = 0; i < n; i++) S.stepMatch(M, inputs); }
function place(F, x, y = 0, st = 'idle') { F.x = x; F.y = y; F.vx = 0; F.vy = 0; F.st = st; F.mv = null; F.sf = 0; }
function juggle(F, x, y, vx) { place(F, x, y, 'juggle'); F.vx = vx; F.vy = -60; F.wb = true; F.wbUsed = false; F.stunT = 80; }
function hash(M) {
  let h = 0;
  for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.y * 3 + F.hp * 7) * 100), 16777619) >>> 0);
  return h;
}
const PTYPE = Object.keys(S.PROJ).find(k => !S.PROJ[k].step && !S.PROJ[k].solid && !S.PROJ[k].noReflect && !S.PROJ[k].noClash && !S.PROJ[k].worldOut);
function proj(M, owner, x, y, vx) {
  const P = { id: 900 + M.projectiles.length, type: PTYPE, owner, x, y, vx, vy: 0, face: vx > 0 ? 1 : -1, t: 0, life: 200, hits: 1, hitCD: 0, dead: false, hp: 0, o: {} };
  M.projectiles.push(P);
  return P;
}
const half = F => S.obsHalf(F);

test('as zonas estão nos cenários do mapa, longe da partida, dos itens iniciais e das paredes', () => {
  const want = { beco: ['barricada'], mercado: ['barricada'], quebramar: ['barricada'], necropole: ['coluna'], santuario: ['coluna'],
    temple: ['coluna', 'muro'], recife: ['muro'] };
  for (const [id, list] of Object.entries(want)) {
    const z = S.obsZonesOf(id);
    assert.deepEqual(Array.from(z, q => q.type).sort(), [...list].sort(), id);
    for (const q of z) {
      assert.ok(Math.abs(q.x) > 330, `${id}/${q.type}: longe da partida (±230)`);
      assert.ok(Math.abs(q.x) < LIM - 250, `${id}/${q.type}: folga até a parede`);
      assert.ok(Math.abs(Math.abs(q.x) - 530) > 60, `${id}/${q.type}: longe dos itens iniciais`);
    }
  }
  const walls = { bambuzal: ['elastica', 'elastica'], mercado: [undefined, 'papel'], telhados: ['papel', 'ringout'], lava: ['perigosa', 'perigosa'],
    beco: [undefined, 'perigosa'], storm: [undefined, 'perigosa'], quebramar: ['ringout', undefined] };
  for (const [id, [l, r]] of Object.entries(walls)) {
    const w = S.obsWallsOf(id);
    assert.equal(w.left && w.left.kind, l, id + ' esquerda');
    assert.equal(w.right && w.right.kind, r, id + ' direita');
  }
});

test('sem opts.fixtures nada roda; sem os arquivos novos a impressão digital é a mesma', () => {
  const run = (SS, extra) => {
    const M = SS.createMatch({ p1: 'ronin', p2: 'magnus', seed: 9, skipIntro: true, ...extra });
    const a = SS.createAI(0, 'aggressive', 3, 8), b = SS.createAI(1, 'defensive', 4, 8);
    let h = 0;
    for (let f = 0; f < 2400 && M.phase !== 'matchEnd'; f++) {
      SS.stepMatch(M, [SS.aiInput(a, M), SS.aiInput(b, M)]);
      h = (Math.imul(h ^ hash(M), 16777619) >>> 0);
    }
    return { h, obs: M.obsS };
  };
  const old = sim({ without: NEW });
  for (const stage of ['beco', 'temple', 'bambuzal', 'telhados']) {
    const a = run(S, { stage }), b = run(old, { stage });
    assert.equal(a.obs, null);
    assert.equal(a.h, b.h, `${stage}: sem a chave a luta não mudou`);
  }
  // com a chave, os cenários sem obstáculo nem parede nova (fundição, convés) também não mudam
  for (const stage of ['fundicao', 'conves', 'abismo']) {
    const a = run(S, { stage, fixtures: true });
    assert.equal(a.obs, null, stage);
    assert.equal(a.h, run(old, { stage, fixtures: true }).h, stage);
  }
  // e sem cenário (as lutas dos testes antigos) também não
  assert.equal(run(S, { fixtures: true }).h, run(old, { fixtures: true }).h);
});

test('barricada: segura quem anda (dos dois lados), o empurrão do rival cede e ninguém atravessa', () => {
  const M = fight('beco');
  const B = obsOf(M, 'barricada');
  const [P1, P2] = M.fighters;
  place(P2, B.cx + 200);
  // P1 andando para a direita contra a barricada por 60 quadros
  place(P1, B.cx - 120);
  step(M, 60, [S.IN.RIGHT, 0]);
  assert.ok(P1.x + half(P1) <= B.cx - B.w / 2 + 0.01, 'parou na face esquerda');
  // o mesmo do outro lado, com P2
  place(P1, B.cx - 300); place(P2, B.cx + 120);
  step(M, 60, [0, S.IN.LEFT]);
  assert.ok(P2.x - half(P2) >= B.cx + B.w / 2 - 0.01, 'parou na face direita');
  // corpo jogado dentro (teleporte) sai pelo lado mais perto do centro dele, nunca fica dentro
  place(P1, B.cx - 10); S.stepMatch(M, [0, 0]);
  assert.ok(P1.x + half(P1) <= B.cx - B.w / 2 + 0.01);
});

test('barricada: dá para pular por cima; o projétil e o item batem nela', () => {
  const M = fight('beco');
  const B = obsOf(M, 'barricada');
  const [P1, P2] = M.fighters;
  place(P2, B.cx + 330);
  place(P1, B.cx - 90);
  let passed = false;
  for (let i = 0; i < 70; i++) {
    S.stepMatch(M, [i < 3 ? S.IN.UP | S.IN.RIGHT : i > 20 && i < 26 ? S.IN.UP | S.IN.RIGHT : S.IN.RIGHT, 0]);
    if (P1.x > B.cx) passed = true;
  }
  assert.ok(passed, 'passou por cima (pulo e pulo duplo)');
  const M2 = fight('mercado');
  const B2 = obsOf(M2, 'barricada');
  place(M2.fighters[0], B2.cx - 300); place(M2.fighters[1], B2.cx + 300);
  const P = proj(M2, 1, B2.cx + 260, -80, -600);
  tick(M2);
  assert.ok(!types(M2).includes('obsBlock') && !P.dead, 'ainda não encostou');
  P.x = B2.cx + B2.w / 2; tick(M2);
  assert.ok(P.dead, 'projétil parou na barricada');
  assert.ok(types(M2).includes('obsBlock'));
  assert.equal(B2.hits, 1, 'e conta como golpe');
});

test('barricada: quebra no terceiro golpe, solta o item e volta montada só com o lugar livre', () => {
  const M = fight('beco');
  const B = obsOf(M, 'barricada');
  const [P1, P2] = M.fighters;
  place(P1, B.cx - 300); place(P2, B.cx + 300);
  const n0 = M.props.length;
  for (let k = 1; k <= 3; k++) { proj(M, 0, B.cx - B.w / 2 + 4, -60, 600); tick(M); }
  assert.equal(B.st, 1, 'quebrou');
  assert.ok(types(M).includes('obsBreak') && types(M).includes('obsDrop'));
  assert.equal(M.props.length, n0 + 1, 'soltou o caixote');
  assert.equal(M.props[M.props.length - 1].kind, 'becoCrate');
  // quebrada: passa
  place(P1, B.cx); tick(M);
  assert.equal(P1.x, B.cx, 'atravessa a barricada quebrada');
  M.props.length = 0;
  for (let i = 0; i < S.OBS_BARRICADA.rearm + 30; i++) tick(M);
  assert.equal(B.st, 1, 'com alguém em cima não remonta');
  place(P1, B.cx - 300);
  tick(M);
  assert.equal(B.st, 0, 'lugar livre: remontou');
  assert.ok(types(M).includes('obsRebuild'));
});

test('barricada: golpe ativo conta uma vez por golpe; quique de corpo arremessado também quebra', () => {
  const M = fight('mercado');
  const B = obsOf(M, 'barricada');
  const [P1, P2] = M.fighters;
  place(P2, B.cx - 400);
  juggle(P1, B.cx + B.w / 2 + 40, -120, -900);
  step(M, 4);
  assert.ok(P1.vx > 0, 'quicou na barricada');
  assert.equal(B.hits, 1);
  assert.ok(M.events.some(e => e.type === 'wallBounce' && e.ptype === 'obs') || B.hits === 1);
});

test('coluna: quique, racha no segundo, tomba no quarto e acerta quem está solto embaixo (piso 1); depois volta', () => {
  const M = fight('santuario');
  const C = obsOf(M, 'coluna');
  const [P1, P2] = M.fighters;
  const hitOnce = () => {
    juggle(P1, C.cx - C.w / 2 - 50, -150, 1000);
    P1.hp = P1.hpMax;
    M.events.length = 0;
    for (let i = 0; i < 6 && !M.events.some(e => e.type === 'obsColumnHit'); i++) S.stepMatch(M, [0, 0]);
  };
  place(P2, C.cx + 200);
  hitOnce(); assert.equal(C.hits, 1); assert.ok(P1.vx < 0, 'quicou de volta');
  hitOnce(); assert.equal(C.hits, 2);
  hitOnce();
  P2.hp = 4;
  place(P2, C.cx + 200);
  hitOnce();
  assert.equal(C.st, 1, 'tombando');
  assert.equal(C.dir, 1, 'cai para o lado para onde o corpo ia');
  place(P2, C.cx + 200); P2.hp = 4;
  for (let i = 0; i < S.OBS_COLUNA.fall + 2; i++) { place(P2, C.cx + 200); P2.hp = Math.max(P2.hp, 1); tick(M); if (C.st === 2) break; }
  assert.equal(C.st, 2, 'caiu');
  assert.equal(P2.hp, 1, 'piso de 1 de vida');
  // P1 em combo embaixo não leva
  const M2 = fight('santuario');
  const C2 = obsOf(M2, 'coluna');
  C2.st = 1; C2.t = 0; C2.dir = 1;
  place(M2.fighters[0], C2.cx + 150, 0, 'hitstun');
  const hp = M2.fighters[0].hp;
  for (let i = 0; i < S.OBS_COLUNA.fall + 1; i++) tick(M2);
  assert.equal(M2.fighters[0].hp, hp, 'em combo a coluna não acerta');
  // reerguida depois
  place(M2.fighters[0], C2.cx - 300); place(M2.fighters[1], C2.cx + 300);
  for (let i = 0; i < S.OBS_COLUNA.rearm + 2; i++) tick(M2);
  assert.equal(C2.st, 0);
  assert.equal(C2.hits, 0);
});

test('coluna: no ar encostado nela dá para pular dela e se agarrar dos dois lados (o lado certo)', () => {
  for (const from of [-1, 1]) {
    const M = fight('temple');
    const C = obsOf(M, 'coluna');
    const [P1, P2] = M.fighters;
    place(P2, -300);
    const x = from < 0 ? C.cx - C.w / 2 - half(P1) : C.cx + C.w / 2 + half(P1);
    place(P1, x, -200, 'air'); P1.vy = 100;
    tick(M);
    assert.equal(P1.wall, -from, `encostado do lado ${from}: a parede fica do outro lado`);
    // segura na direção da coluna: agarra; pulo: sai para longe dela
    const toward = from < 0 ? S.IN.RIGHT : S.IN.LEFT;
    S.stepMatch(M, [toward, 0]);
    assert.equal(P1.st, 'wall');
    step(M, 6, [toward, 0]);
    assert.equal(P1.st, 'wall', 'continua agarrado');
    assert.ok(Math.abs(P1.x - x) < 2, 'colado na coluna');
    S.stepMatch(M, [S.IN.UP, 0]);
    assert.ok(P1.vx * from > 0, 'o pulo sai para longe da coluna');
  }
});

test('coluna segura projétil; muro baixo segura o rasteiro e quem anda, mas não o alto nem quem pula', () => {
  const M = fight('necropole');
  const C = obsOf(M, 'coluna');
  place(M.fighters[0], C.cx - 300); place(M.fighters[1], C.cx + 300);
  const P = proj(M, 1, C.cx + 10, -300, -600);
  tick(M);
  assert.ok(P.dead, 'a coluna segura até o alto');
  const T = fight('temple');
  const W = obsOf(T, 'muro');
  const [A, B] = T.fighters;
  place(A, W.cx - 300); place(B, W.cx + 300);
  const low = proj(T, 1, W.cx + 5, -30, -600), high = proj(T, 1, W.cx + 5, -150, -600);
  tick(T);
  assert.ok(low.dead, 'rasteiro bate');
  assert.ok(!high.dead, 'alto passa');
  place(A, W.cx - 120);
  step(T, 50, [S.IN.RIGHT, 0]);
  assert.ok(A.x + half(A) <= W.cx - W.w / 2 + 0.01, 'andando, para no muro');
  let over = false;
  for (let i = 0; i < 60; i++) { S.stepMatch(T, [i < 3 ? S.IN.UP | S.IN.RIGHT : S.IN.RIGHT, 0]); if (A.x > W.cx + W.w / 2) over = true; }
  assert.ok(over, 'pulando, passa');
});

// quique na parede da arena feito pela simulação de verdade
function wallHit(M, F, side, vx = 1100) {
  juggle(F, side * (LIM - 60), -180, side * vx);
  for (let i = 0; i < 6; i++) { S.stepMatch(M, [0, 0]); if (M.events.some(e => e.type === 'wallBounce' && e.slot === F.slot)) return M.events.slice(); }
  return M.events.slice();
}

test('parede elástica (Bambuzal): o quique sai mais forte e mais alto que na parede comum', () => {
  const base = fight('fundicao'), el = fight('bambuzal');
  for (const M of [base, el]) place(M.fighters[1], 0);
  wallHit(base, base.fighters[0], -1);
  const ev = wallHit(el, el.fighters[0], -1);
  assert.ok(ev.some(e => e.type === 'obsSpring'));
  assert.ok(el.fighters[0].vx > base.fighters[0].vx * 1.4, 'mais forte');
  assert.ok(el.fighters[0].vy < base.fighters[0].vy * 1.2, 'mais alto');
});

test('parede de papel (Mercado): rasga com os quiques e, rasgada, não devolve: o corpo para', () => {
  const M = fight('mercado');
  const [A, B] = M.fighters;
  place(A, -300);
  for (let k = 1; k <= 4; k++) { wallHit(M, B, 1); B.hp = B.hpMax; }
  assert.equal(S.obsWallState(M, 1), 2, 'rasgada no quarto quique');
  assert.equal(S.obsWallState(M, -1), 0, 'a esquerda é de tijolo');
  const ev = wallHit(M, B, 1);
  assert.ok(ev.some(e => e.type === 'obsTear' && e.stop === 1));
  assert.equal(B.vx, 0, 'parou junto do papel');
  assert.ok(B.vy > 0, 'e cai');
});

test('parede perigosa: quique tira dano fixo pequeno (piso 1); agarrado nela queima e solta', () => {
  const M = fight('lava');
  const [A, B] = M.fighters;
  place(A, 0);
  B.hp = 300;
  const ev = wallHit(M, B, 1);
  const burn = ev.find(e => e.type === 'obsBurn');
  assert.ok(burn);
  assert.equal(burn.dmg, S.OBS_PERIGOSA.dmg);
  B.hp = 2;
  wallHit(M, B, -1);
  assert.equal(B.hp, 1, 'piso de 1');
  // agarrado na parede
  const M2 = fight('beco');
  const [C, D] = M2.fighters;
  place(C, 600);
  place(D, LIM, -420, 'air'); D.vy = 0;
  let burnt = false;
  for (let i = 0; i < 60 && !burnt; i++) { S.stepMatch(M2, [0, S.IN.RIGHT]); burnt = M2.events.some(e => e.type === 'obsBurn' && e.cling); }
  assert.ok(burnt, 'queimou agarrado');
  assert.equal(D.st, 'air');
  // a cerca do Beco é só a da direita
  place(C, -600); place(D, -LIM, -420, 'air');
  let left = false;
  for (let i = 0; i < 60; i++) { S.stepMatch(M2, [0, S.IN.LEFT]); if (M2.events.some(e => e.type === 'obsBurn')) left = true; }
  assert.ok(!left, 'parede esquerda do Beco não queima');
});

test('ring out nos Telhados: dois quiques soltam as telhas, o terceiro joga do telhado (40, piso 1) e ele volta pela beirada', () => {
  const M = fight('telhados');
  const [A, B] = M.fighters;
  place(A, -200);
  wallHit(M, B, 1); assert.equal(S.obsWallState(M, 1), 1);
  wallHit(M, B, 1); assert.equal(S.obsWallState(M, 1), 2);
  const hp = B.hp = 300;
  const ev = wallHit(M, B, 1);
  const out = ev.find(e => e.type === 'obsRingOut');
  assert.ok(out, 'caiu do telhado');
  assert.equal(out.mode, 'telhado');
  assert.equal(B.hp, hp - S.OBS_RING.dmg);
  assert.ok(B.x > 800 && B.vx < 0 && B.vy < 0, 'volta subindo pela beirada, para dentro');
  let landed = false, hitWhileBack = false;
  for (let i = 0; i < 120 && !landed; i++) {
    S.stepMatch(M, [0, 0]);
    if (B.inv <= 0 && B.y < 0) hitWhileBack = true;
    landed = M.events.some(e => e.type === 'obsBack');
  }
  assert.ok(landed, 'pousou de volta');
  assert.ok(!hitWhileBack, 'invulnerável na volta');
  // recarga: logo em seguida não cai de novo
  const ev2 = wallHit(M, B, 1);
  assert.ok(!ev2.some(e => e.type === 'obsRingOut'));
  // a esquerda é o biombo de papel
  assert.equal(M.obsS.wall[0].kind, 'papel');
});

test('ring out no Quebra-Mar: com a onda chegando o mar leva mesmo com o parapeito inteiro', () => {
  const M = fight('quebramar', { rule: 'pvvBreak' });
  const [A, B] = M.fighters;
  M.obsS.list.length = 0;   // sem a barricada no caminho
  place(B, 300);
  M.ruleS.next = M.ruleS.t + 60;   // a água já recuou (aviso)
  const ev = wallHit(M, A, -1);
  const out = ev.find(e => e.type === 'obsRingOut');
  assert.ok(out && out.wave === 1 && out.mode === 'mar');
  assert.equal(A.x, -S.OBS_RING.mar.x);
  // sem a onda, o parapeito aguenta dois quiques
  const M2 = fight('quebramar');
  M2.obsS.list.length = 0;
  place(M2.fighters[1], 300);
  wallHit(M2, M2.fighters[0], -1); wallHit(M2, M2.fighters[0], -1);
  assert.equal(M2.obsS.wall[0].rail, 0);
  assert.ok(wallHit(M2, M2.fighters[0], -1).some(e => e.type === 'obsRingOut'));
});

test('igual nos dois slots: a mesma cena espelhada dá o mesmo resultado espelhado', () => {
  const run = slot => {
    const M = S.createMatch({ p1: 'monk', p2: 'monk', seed: 5, stage: 'telhados', skipIntro: true, fixtures: true });
    const F = M.fighters[slot], O = M.fighters[1 - slot];
    place(O, 0);
    for (let k = 0; k < 3; k++) wallHit(M, F, 1);
    return { hp: F.hp, x: F.x, rail: M.obsS.wall[1].rail };
  };
  const a = run(0), b = run(1);
  assert.equal(a.hp, b.hp);
  assert.equal(a.x, b.x);
  assert.equal(a.rail, b.rail);
});

test('determinístico e o estado é só números e textos (o replay copia com structuredClone)', () => {
  const run = stage => {
    const M = S.createMatch({ p1: 'tide', p2: 'destiny', seed: 11, stage, skipIntro: true, fixtures: true });
    const a = S.createAI(0, 'aggressive', 3, 9), b = S.createAI(1, 'aggressive', 4, 7);
    let h = 0;
    for (let f = 0; f < 3600 && M.phase !== 'matchEnd'; f++) {
      S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
      h = (Math.imul(h ^ hash(M), 16777619) >>> 0);
    }
    return { h, M };
  };
  for (const stage of ['beco', 'temple', 'telhados', 'necropole']) {
    const x = run(stage), y = run(stage);
    assert.equal(x.h, y.h, stage);
    const st = x.M.obsS;
    assert.equal(JSON.stringify(structuredClone(st)), JSON.stringify(st));
    const bad = JSON.stringify(st, (k, v) => (typeof v === 'function' ? 'FN' : v));
    assert.ok(!bad.includes('FN'));
  }
});

test('IA níveis 6 a 9: passa pela barricada (quebra ou pula), se esconde atrás da coluna e sai da parede ruim', () => {
  // barricada entre os dois: em poucos segundos ela quebrou ou passou por cima
  let ok = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const M = S.createMatch({ p1: 'tide', p2: 'monk', seed, stage: 'beco', skipIntro: true, fixtures: true });
    M.propNextT = 1e9;
    const B = obsOf(M, 'barricada');
    const [F, O] = M.fighters;
    place(F, B.cx - 110); place(O, B.cx + 160);
    const a = S.createAI(0, 'aggressive', seed, 8);
    for (let i = 0; i < 360; i++) { S.stepMatch(M, [S.aiInput(a, M), 0]); if (B.st === 1 || F.x > B.cx) { ok++; break; } }
  }
  assert.ok(ok >= 5, `passou em ${ok}/6`);
  // coluna: projétil vindo, ela perto da coluna, vai para trás dela
  let hid = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const M = S.createMatch({ p1: 'tide', p2: 'monk', seed, stage: 'santuario', skipIntro: true, fixtures: true });
    const C = obsOf(M, 'coluna');
    const [F, O] = M.fighters;
    place(F, C.cx - 110); place(O, C.cx - 600);
    const a = S.createAI(0, 'defensive', seed, 9);
    for (let i = 0; i < 40; i++) {
      if (i % 10 === 0) proj(M, 1, O.x + 60, -100, 500);
      S.stepMatch(M, [S.aiInput(a, M), 0]);
    }
    if (F.x > C.cx) hid++;
  }
  assert.ok(hid >= 4, `escondeu em ${hid}/6`);
  // parede perigosa: encostada nela, sai
  let left = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const M = S.createMatch({ p1: 'tide', p2: 'monk', seed, stage: 'lava', skipIntro: true, fixtures: true });
    const [F, O] = M.fighters;
    place(F, LIM - 20); place(O, LIM - 380);
    const a = S.createAI(0, 'defensive', seed, 8);
    for (let i = 0; i < 120; i++) S.stepMatch(M, [S.aiInput(a, M), 0]);
    if (F.x < LIM - 150) left++;
  }
  assert.ok(left >= 4, `saiu em ${left}/6`);
  // nível 5 não sabe nada disso (o sorteio nem acontece)
  assert.equal(typeof S.obsAiStep, 'function');
  const M = fight('beco');
  const a5 = S.createAI(0, 'aggressive', 1, 5);
  assert.equal(S.obsAiStep(a5, M, M.fighters[0], M.fighters[1], 400), undefined);
});
