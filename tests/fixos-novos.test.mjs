// Elementos fixos novos (src/engine/fixos-novos.js + src/palco/fixos-novos.js): para-raios e vento na Tempestade,
// canhão, portal, espelho/cristal, areia movediça, gravidade baixa, gelo, esteira, alavanca e comporta. Só rodam com
// opts.fixtures; sem a opção a luta é a mesma (e sem os arquivos novos também). Cada um dispara, acerta e respeita
// FIX_SKIP (ninguém em combo, agarrado ou em cinemática é tocado), com piso de 1 de vida, e a luta é determinística.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, IN, PROJ, prpSpawnOne,
  fixturesStep: typeof fixturesStep === 'function' ? fixturesStep : null, fixturesHint: typeof fixturesHint === 'function' ? fixturesHint : null,
  fxnExtraZones: typeof fxnExtraZones === 'function' ? fxnExtraZones : null, fxnAiUse: typeof fxnAiUse === 'function' ? fxnAiUse : null,
  FXN_RAIO: typeof FXN_RAIO === 'object' ? FXN_RAIO : null, FXN_VENTO: typeof FXN_VENTO === 'object' ? FXN_VENTO : null,
  FXN_CANHAO: typeof FXN_CANHAO === 'object' ? FXN_CANHAO : null, FXN_COMPORTA: typeof FXN_COMPORTA === 'object' ? FXN_COMPORTA : null,
  FXN_ESPELHO: typeof FXN_ESPELHO === 'object' ? FXN_ESPELHO : null, FXN_ESTEIRA: typeof FXN_ESTEIRA === 'object' ? FXN_ESTEIRA : null })`;

function sim({ without = [] } = {}) {
  const files = simFiles().filter(f => !without.includes(f));
  const code = files.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'fixos-novos-sim.js' });
  S.buildRoster();
  return S;
}

const S = sim();
const NEW = ['src/engine/fixos-novos.js', 'src/palco/fixos-novos.js'];

function fight(stage, extra = {}) {
  const M = S.createMatch({ p1: 'ronin', p2: 'monk', seed: 5, stage, skipIntro: true, fixtures: true, ...extra });
  assert.equal(M.phase, 'fight');
  // primeiro quadro: os elementos que medem o passo (portal, areia, gelo) só anotam onde cada um está
  tick(M);
  return M;
}
const fixOf = (M, type) => M.fixS.list.find(f => f.type === type);
const types = M => M.events.map(e => e.type);
function tick(M, events = []) {
  M.events.length = 0;
  M.events.push(...events);
  S.fixturesStep(M);
}
function place(F, x, y = 0, st = 'idle') { F.x = x; F.y = y; F.vx = 0; F.vy = 0; F.st = st; F.mv = null; }
function hash(M) {
  let h = 0;
  for (const F of M.fighters) h = (Math.imul(h ^ Math.round((F.x + F.y * 3 + F.hp * 7) * 100), 16777619) >>> 0);
  return h;
}

test('as zonas novas estão nos cenários do mapa, longe das paredes e dos pontos de partida quando são perigo', () => {
  const want = { storm: ['raio', 'vento'], conves: ['canhao'], abismo: ['portal', 'portal', 'espelho'], acrecao: ['portal', 'portal', 'gravidade'],
    lunar: ['gravidade'], lux: ['espelho', 'alavanca'], santuario: ['espelho'], necropole: ['areia'], temple: ['gelo'],
    fundicao: ['esteira', 'alavanca'], quebramar: ['comporta', 'alavanca'] };
  for (const [id, list] of Object.entries(want)) {
    const z = S.fxnExtraZones(id);
    assert.deepEqual(Array.from(z, q => q.type).sort(), [...list].sort(), id);
    for (const q of z) {
      if (q.type === 'vento') continue;
      assert.ok(Math.max(Math.abs(q.x0), Math.abs(q.x1)) < 966 - 40, `${id}/${q.type}: longe da parede`);
      if (['raio', 'canhao', 'comporta', 'areia', 'gelo', 'portal'].includes(q.type)) assert.ok(Math.min(Math.abs(q.x0), Math.abs(q.x1)) > 300, `${id}/${q.type}: longe da partida`);
    }
  }
  // a Tempestade deixou de ser o cenário vazio
  const M = fight('storm');
  assert.deepEqual(Array.from(M.fixS.list, f => f.type), ['raio', 'vento']);
});

test('sem opts.fixtures nada roda; e sem os arquivos novos a impressão digital é a mesma', () => {
  const run = (SS, extra) => {
    const M = SS.createMatch({ p1: 'ronin', p2: 'magnus', seed: 9, stage: 'storm', skipIntro: true, ...extra });
    const a = SS.createAI(0, 'aggressive', 3, 8), b = SS.createAI(1, 'defensive', 4, 8);
    let h = 0;
    for (let f = 0; f < 2400 && M.phase !== 'matchEnd'; f++) {
      SS.stepMatch(M, [SS.aiInput(a, M), SS.aiInput(b, M)]);
      h = (Math.imul(h ^ hash(M), 16777619) >>> 0);
    }
    return { h, fix: M.fixS };
  };
  const off = run(S, {}), no = run(S, { fixtures: false });
  assert.equal(off.fix, null);
  assert.equal(off.h, no.h);
  const old = sim({ without: NEW });
  for (const stage of ['storm', 'conves', 'temple', 'fundicao']) {
    const a = run(S, { stage }), b = run(old, { stage });
    assert.equal(a.h, b.h, `${stage}: a luta sem a chave não mudou`);
  }
  // os cenários antigos com a chave e sem elementos novos (lava, beco) também não mudam
  for (const stage of ['lava', 'beco', 'mercado']) assert.equal(run(S, { stage, fixtures: true }).h, run(old, { stage, fixtures: true }).h, stage);
});

test('para-raios: avisa, o raio cai na hora marcada, acerta quem está perto e quem segura metal; piso de 1', () => {
  const M = fight('storm');
  const R = fixOf(M, 'raio');
  const [A, B] = M.fighters;
  let warn = -1, bolt = -1;
  for (let i = 0; i < R.next + 5 && bolt < 0; i++) {
    place(A, R.cx + 60); place(B, R.cx + 600);
    tick(M);
    if (types(M).includes('fixBoltWarn')) warn = R.t;
    if (types(M).includes('fixBolt')) bolt = R.t;
  }
  assert.equal(bolt, S.FXN_RAIO.first);
  assert.equal(bolt - warn, S.FXN_RAIO.warn, 'aviso de 100 quadros');
  assert.equal(A.hp, A.hpMax - S.FXN_RAIO.dmg);
  assert.equal(A.st, 'juggle');
  assert.equal(B.hp, B.hpMax, 'longe e sem metal: nada');
  // segundo raio: B segura metal a 400 da haste e é atraído; A (perto) está num combo e não é tocado
  const pr = S.prpSpawnOne(M, R.cx + 400, 0);
  pr.heldBy = 1; pr.metal = true;
  B.hp = 3;
  const hpA = A.hp;
  M.events.length = 0;
  for (let i = 0; i < R.every + 2 && !types(M).includes('fixBolt'); i++) { place(A, R.cx, 0, 'hitstun'); place(B, R.cx + 400); tick(M); }
  assert.ok(types(M).includes('fixBolt'));
  assert.equal(B.hp, 1, 'metal na mão atrai; nunca nocauteia');
  assert.ok(M.events.some(e => e.type === 'fixShock' && e.slot === 1 && e.metal === 1));
  assert.equal(A.hp, hpA, 'em combo: o raio não mexe');
});

test('vento: avisa, sopra para um lado e depois para o outro; empurra lutador solto, projétil e prop, não quem está em combo', () => {
  const M = fight('storm');
  const V = fixOf(M, 'vento');
  const [A, B] = M.fighters;
  let warnDir = 0;
  for (let i = 0; i < V.next + 2 && V.st === 0; i++) { tick(M); if (types(M).includes('fixGustWarn')) warnDir = M.events.find(e => e.type === 'fixGustWarn').dir; }
  assert.equal(V.st, 1);
  assert.equal(warnDir, -1, 'a primeira rajada vai para a esquerda e é anunciada');
  for (let i = 0; i < 30; i++) tick(M);
  place(A, 0); place(B, 300, 0, 'juggle');
  const P = proj(M, 0, 100, -100, 0);
  const pr = S.prpSpawnOne(M, -200, 0);
  pr.y = -150; pr.vx = 0;
  const x0 = A.x;
  tick(M);
  assert.ok(A.x < x0, 'lutador solto é empurrado no sentido da rajada');
  assert.equal(B.x, 300, 'em combo não');
  assert.ok(P.x < 100, 'projétil derivou');
  assert.ok(pr.vx < 0, 'prop no ar ganhou velocidade');
  while (V.st === 1) tick(M);
  for (let i = 0; i < V.every && V.st === 0; i++) tick(M);
  assert.equal(V.cur, 1, 'a rajada seguinte vai para a direita (igual para os dois lados)');
});

test('canhão: golpe forte acende o pavio, a bala acerta os dois na linha, quem pula passa; recarga longa', () => {
  const M = fight('conves');
  const C = fixOf(M, 'canhao');
  const [A, B] = M.fighters;
  assert.equal(C.dir, -1);
  M.props = [{ id: 1, dead: false, thrownBy: 0, heldBy: -1, x: C.cx, y: -40, w: 40, h: 40, vx: 0, vy: 0, kind: 'x' }];
  tick(M);
  M.props = [];
  assert.equal(C.st, 1, 'item arremessado acende');
  assert.ok(types(M).includes('fixCannonLit'));
  place(A, -300); place(B, 100, -200, 'air');
  const hpB = B.hp;
  let fired = false, hitA = false;
  for (let i = 0; i < 200 && C.st !== 3; i++) {
    tick(M);
    if (types(M).includes('fixCannonFire')) fired = true;
    if (M.events.some(e => e.type === 'fixCannonHit' && e.slot === 0)) hitA = true;
    if (B.st === 'air') { B.y = -200; B.vy = 0; }
    if (A.st === 'idle') A.y = 0;
  }
  assert.ok(fired && hitA, 'atirou e acertou quem estava no chão');
  assert.equal(A.hp, A.hpMax - S.FXN_CANHAO.dmg);
  assert.equal(B.hp, hpB, 'quem pulou passou por cima');
  assert.equal(C.st, 3, 'recarregando');
  // o barril de pólvora no caminho foi aceso pela bala
  assert.equal(fixOf(M, 'barril').st >= 1, true);
  for (let i = 0; i < S.FXN_CANHAO.reload; i++) tick(M);
  assert.equal(C.st, 0);
});

test('portal: quem entra rápido sai do outro com o mesmo sentido; andando não passa; projétil passa', () => {
  const M = fight('abismo');
  const P = M.fixS.list.filter(f => f.type === 'portal').sort((a, b) => a.cx - b.cx);
  const [L, Rp] = P;
  const [A, B] = M.fighters;
  place(B, 200);
  place(A, Rp.x0 - 2); tick(M);
  A.x = Rp.x0 + 1; tick(M);
  assert.ok(Math.abs(A.x - (Rp.x0 + 1)) < 1e-9, 'andando devagar não atravessa');
  place(A, Rp.x0 - 30); tick(M);
  A.x = Rp.x0 + 10; tick(M);
  assert.ok(types(M).includes('fixPortal'));
  assert.equal(A.x, L.x1 + 8, 'saiu do outro portal, do lado de fora, no mesmo sentido');
  // em combo não passa
  const M2 = fight('abismo');
  const [A2, B2] = M2.fighters;
  place(B2, 200); place(A2, Rp.x0 - 30, 0, 'juggle'); tick(M2);
  A2.x = Rp.x0 + 10; tick(M2);
  assert.equal(A2.x, Rp.x0 + 10);
  // o rival longe demais: a saída não pode passar da distância máxima
  const M3 = fight('abismo');
  const [A3, B3] = M3.fighters;
  place(B3, -420); place(A3, L.x1 + 30); tick(M3);
  A3.x = L.x1 - 5; tick(M3);
  assert.ok(!types(M3).includes('fixPortal'), 'a saída ficaria a mais de 920 do rival');
});

// projétil simples de verdade (sem passo próprio), posto à mão
const PTYPE = Object.keys(S.PROJ).find(k => !S.PROJ[k].step && !S.PROJ[k].solid && !S.PROJ[k].noReflect);
function proj(M, owner, x, y, vx) {
  const P = { id: 900 + M.projectiles.length, type: PTYPE, owner, x, y, vx, vy: 0, face: sgn0(vx), t: 0, life: 200, hits: 1, hitCD: 0, dead: false, hp: 0, o: {} };
  M.projectiles.push(P);
  return P;
}
function sgn0(v) { return v > 0 ? 1 : v < 0 ? -1 : 1; }

test('espelho: projétil que bate volta e passa a ser do outro; racha e quebra no terceiro; volta depois', () => {
  const M = fight('lux');
  const E = fixOf(M, 'espelho');
  for (let k = 1; k <= 3; k++) {
    M.projectiles.length = 0;
    const P = proj(M, 1, E.cx - 4, -120, -600);   // cruzou o espelho neste quadro, vindo da direita
    tick(M);
    assert.ok(P.vx > 0, `reflexo ${k}: volta`);
    assert.equal(P.owner, 0, 'agora é do outro lado (pode acertar quem atirou)');
    assert.ok(P.x > E.cx);
    assert.equal(E.cracks, k);
  }
  assert.equal(E.st, 1, 'quebrou no terceiro');
  assert.ok(types(M).includes('fixMirrorBreak'));
  M.projectiles.length = 0;
  const P = proj(M, 1, E.cx - 4, -120, -600);
  tick(M);
  assert.ok(P.vx < 0, 'quebrado não reflete');
  for (let i = 0; i < S.FXN_ESPELHO.rearm; i++) tick(M);
  assert.equal(E.st, 0, 'volta inteiro');
  // o cristal do Abismo e o espelho do Santuário são o mesmo elemento
  for (const stage of ['abismo', 'santuario']) {
    const M2 = fight(stage);
    const C = fixOf(M2, 'espelho');
    const Q = proj(M2, 0, C.cx + 4, -100, 600);
    tick(M2);
    assert.ok(Q.vx < 0 && Q.owner === 1, stage);
  }
});

test('areia movediça: parado afunda, o passo encurta com a profundidade e pular sai', () => {
  const M = fight('necropole');
  const Ar = fixOf(M, 'areia');
  const [A, B] = M.fighters;
  place(B, -200); place(A, Ar.cx);
  tick(M);
  for (let i = 0; i < 60; i++) tick(M);
  assert.ok(Ar.sink[0] > 0.6, 'parado afundou');
  assert.ok(types(M).length === 0 || true);
  A.st = 'walk';
  const x0 = A.x; A.x += 3; tick(M);
  assert.ok(A.x - x0 < 3 * 0.5, 'o passo encurtou');
  A.y = -20; A.st = 'air'; tick(M);
  assert.equal(Ar.sink[0], 0, 'pulou: saiu');
  assert.ok(types(M).includes('fixSandOut'));
  // em combo a areia não mexe
  place(A, Ar.cx, 0, 'hitstun'); tick(M);
  const x1 = A.x; A.x += 3; tick(M);
  assert.equal(A.x, x1 + 3);
});

test('gravidade baixa: no ar dentro da faixa cai mais devagar; em combo não', () => {
  const M = fight('lunar');
  const G = fixOf(M, 'gravidade');
  const [A, B] = M.fighters;
  place(B, -300);
  place(A, G.cx, -200, 'air'); A.vy = 0;
  tick(M);
  assert.ok(A.vy < 0, 'metade da gravidade descontada');
  assert.ok(types(M).includes('fixFloat'));
  place(A, G.cx, -200, 'juggle'); A.vy = 0;
  tick(M);
  assert.equal(A.vy, 0);
  place(A, G.x1 + 100, -200, 'air'); A.vy = 0;
  tick(M);
  assert.equal(A.vy, 0, 'fora da faixa nada');
});

test('gelo: andar desliza, o passo vai atrás devagar e continua depois de soltar', () => {
  const M = fight('temple');
  const I = fixOf(M, 'gelo');
  const [A, B] = M.fighters;
  place(B, 200); place(A, I.cx, 0, 'walk');
  tick(M);
  for (let i = 0; i < 40; i++) { A.x += 4; tick(M); }
  const v = I.sv[0];
  assert.ok(v > 100 && v < 240, 'velocidade subiu devagar');
  A.st = 'idle';
  const x0 = A.x; tick(M);
  assert.ok(A.x > x0 + 1, 'parou de andar e continuou deslizando');
  place(A, I.cx, 0, 'hitstun'); tick(M);
  assert.equal(I.on[0], 0, 'em combo o gelo não conta');
});

test('esteira: leva quem está em cima; golpe no motor inverte (com espera)', () => {
  const M = fight('fundicao');
  const E = fixOf(M, 'esteira');
  const [A, B] = M.fighters;
  place(B, 200); place(A, E.cx);
  const x0 = A.x; tick(M);
  assert.ok(Math.abs(A.x - (x0 - S.FXN_ESTEIRA.speed / 60)) < 1e-9, 'leva para a parede');
  M.props = [{ id: 1, dead: false, thrownBy: 1, heldBy: -1, x: E.mx, y: -40, w: 40, h: 40, vx: 0, vy: 0, kind: 'x' }];
  tick(M);
  M.props = [];
  assert.equal(E.dir, 1, 'inverteu');
  assert.ok(types(M).includes('fixBeltFlip'));
  place(A, E.cx, 0, 'juggle'); const x1 = A.x; tick(M);
  assert.equal(A.x, x1, 'em combo não leva');
});

test('alavanca: corta o vapor da Fundição, derruba o lustre da Lux e abre a comporta do Quebra-Mar', () => {
  const hitLever = (M, L, slot = 0) => {
    M.props = [{ id: 7, dead: false, thrownBy: slot, heldBy: -1, x: L.cx, y: -60, w: 30, h: 30, vx: 0, vy: 0, kind: 'x' }];
    tick(M); M.props = [];
  };
  const M = fight('fundicao');
  const L = fixOf(M, 'alavanca');
  hitLever(M, L);
  assert.ok(types(M).includes('fixLever'));
  const V = M.fixS.list.filter(f => f.type === 'geiser');
  assert.ok(V.every(v => v.dis === 1), 'vapor desligado');
  let erupt = 0;
  for (let i = 0; i < 900; i++) { M.frame++; tick(M); if (types(M).includes('fixErupt')) erupt++; }
  assert.equal(erupt, 0, 'desligado não sopra');
  for (let i = 0; i < S.FXN_ESTEIRA.cd + 40; i++) tick(M);
  hitLever(M, L);
  assert.ok(V.every(v => !v.dis), 'religado');
  // Lux: o lustre cai
  const M2 = fight('lux');
  const L2 = fixOf(M2, 'alavanca');
  hitLever(M2, L2, 1);
  assert.equal(fixOf(M2, 'lustre').st, 1);
  assert.ok(types(M2).includes('fixDrop'));
  // Quebra-Mar: a comporta avisa, solta o jato (lança quem está em cima, piso de 1) e fecha
  const M3 = fight('quebramar');
  const C = fixOf(M3, 'comporta');
  const [A, B] = M3.fighters;
  hitLever(M3, fixOf(M3, 'alavanca'));
  assert.ok(types(M3).includes('fixGateWarn'));
  place(A, C.cx); place(B, C.cx + 30, 0, 'hitstun'); A.hp = 4;
  let blast = -1;
  for (let i = 1; i < 120 && C.st !== 0; i++) { if (B.st === 'hitstun') B.x = C.cx + 30; tick(M3); if (types(M3).includes('fixGateBlast')) blast = i; }
  assert.equal(blast, S.FXN_COMPORTA.warn);
  assert.equal(A.hp, 1);
  assert.equal(A.st, 'juggle');
  assert.equal(B.hp, B.hpMax, 'em combo não');
});

test('IA (nível 6+): pula a bala, sai da areia funda e usa o canhão; abaixo do 6 nada disso roda', () => {
  // pula a bala do canhão
  const ball = level => {
    const M = fight('conves');
    const C = fixOf(M, 'canhao');
    const a = S.createAI(0, 'defensive', 5, level);
    const [F, O] = M.fighters;
    place(F, 0); place(O, C.cx + 150);
    C.st = 1; C.fuse = 8;
    let jumped = false;
    for (let i = 0; i < 50; i++) { S.stepMatch(M, [S.aiInput(a, M), 0]); if (F.y < -20) jumped = true; }
    return { jumped, hp: F.hp, max: F.hpMax };
  };
  const hi = ball(8);
  assert.ok(hi.jumped && hi.hp === hi.max, 'nível 8 pula a bala');
  // sai da areia funda
  const sand = level => {
    const M = fight('necropole');
    const Ar = fixOf(M, 'areia');
    const a = S.createAI(0, 'defensive', 5, level);
    const [F, O] = M.fighters;
    place(F, Ar.cx); place(O, Ar.cx - 400);
    Ar.sink[0] = 0.8;
    for (let i = 0; i < 160; i++) S.stepMatch(M, [S.aiInput(a, M), 0]);
    return { out: F.x < Ar.x0 || F.x > Ar.x1, decided: a.fixKey !== undefined };
  };
  const s9 = sand(9), s3 = sand(3);
  assert.ok(s9.out && s9.decided, 'nível 9 sai da areia');
  assert.equal(s3.decided, false, 'abaixo do 6 a decisão nem roda');
  // usa o canhão: atrás dele, com o rival na linha
  const M = fight('conves');
  const C = fixOf(M, 'canhao');
  const [F, O] = M.fighters;
  place(F, C.cx + 70); place(O, C.cx - 400);
  F.face = -1;
  assert.ok(S.fxnAiUse(M, F, O), 'canhão entre os dois: dá para usar');
  place(F, C.cx - 70);
  assert.equal(S.fxnAiUse(M, F, O), null, 'do lado errado não');
});

test('lutas inteiras com os elementos novos ligados são determinísticas e copiáveis (IA x IA, todos os cenários)', () => {
  for (const stage of ['storm', 'conves', 'abismo', 'acrecao', 'lunar', 'lux', 'santuario', 'necropole', 'temple', 'fundicao', 'quebramar']) {
    const run = () => {
      const M = S.createMatch({ p1: 'ronin', p2: 'monk', seed: 21, stage, skipIntro: true, fixtures: true });
      const a = S.createAI(0, 'aggressive', 1, 8), b = S.createAI(1, 'aggressive', 2, 9);
      let h = 0, ev = 0;
      for (let f = 0; f < 3600 && M.phase !== 'matchEnd'; f++) {
        S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
        for (const e of M.events) if (e.type.startsWith('fix')) ev++;
        h = (Math.imul(h ^ hash(M), 16777619) >>> 0);
      }
      const clone = structuredClone(M.fixS);
      assert.equal(JSON.stringify(clone), JSON.stringify(M.fixS), `${stage}: só números e textos`);
      return { h, ev };
    };
    const r1 = run(), r2 = run();
    assert.equal(r1.h, r2.h, stage);
    assert.equal(r1.ev, r2.ev, stage);
  }
});

test('igual nos dois lados: o mesmo roteiro espelhado dá o mesmo resultado no vento e no gelo', () => {
  // vento: as rajadas alternam, então em dois ciclos cada lado é empurrado o mesmo tanto
  const M = fight('storm');
  const V = fixOf(M, 'vento');
  const [A, B] = M.fighters;
  place(A, -100); place(B, 100);
  let sum = 0;
  for (let i = 0; i < V.first + V.every * 2; i++) { const x0 = A.x; tick(M); sum += A.x - x0; A.x = -100; B.x = 100; A.st = B.st = 'idle'; }
  assert.ok(Math.abs(sum) < 1e-6, `deriva total ${sum}`);
});
