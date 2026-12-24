// Testes da Flux, a Deusa do Sol (motor 5.0, MoveGo): identidade e kit; cada golpe sai e acerta; os SÓIS como corpos
// físicos de verdade (nascem, quicam no chão e nas paredes, vivem 420 q, o quarto troca o mais velho); a Convergência
// (Supernova com dois, Hipernova com três, o Chamado com um só que atravessa pelas costas); o Ofuscado e a Coroa (+15%);
// o bilhar (a Tacada dela vira Sol Branco, o golpe do rival rebate, o reflexo devolve em carmim); câmera e gerente;
// determinismo, replay (o Float64Array do mundo copiado por structuredClone) e simetria nos dois slots, também Flux contra
// Flux; os dez combos contra tide, koi e kane; supremo; IA; auditoria de efeitos e sons; a vista 5.0 numa partida
// inteira; os panos (manto e saia) e a cabeleira de chama; o boneco da seleção.
// Rodar: node --test tests/flux.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim();
const I = S.IN;
const C = S.CHARS.flux;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const mgHash = sim('mgHash');
const flxLaunch = sim('flxLaunch'), flxCount = sim('flxCount'), flxWorld = sim('flxWorld'), flxAt = sim('flxAt');
const K_COLD = sim('FLX_K_COLD'), K_WHITE = sim('FLX_K_WHITE'), K_REFL = sim('FLX_K_REFL'), K_CALL = sim('FLX_K_CALL');
const FLX_LIFE = sim('FLX_LIFE'), FLX_RAD = sim('FLX_RAD'), FLX_DAZE_T = sim('FLX_DAZE_T'), ARENA = sim('ARENA'), FLX_WALL_PAD = sim('FLX_WALL_PAD');
const VISIBLE = Object.keys(C.moves).filter(k => !C.moves[k].hidden);

function match(p2 = 'tide', dist = 200, p1 = 'flux', o = {}) {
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
const ofType = (ev, t) => ev.filter(e => e.type === t);
const sunAt = (F, b) => flxAt(flxWorld(F), b, [0, 0]);
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status, Sóis físicos e perfil de movimento', () => {
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Flux, a Deusa do Sol');
  assert.equal(C.short, 'FLUX');
  assert.equal(C.glyph, '日');
  assert.equal(VISIBLE.length, 49);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.maxJumps, s.weight], [960, 245, 210, 585, 2, 0.94]);
  assert.equal(C.R.s, 1.03);
  assert.ok(C.moves.HBX && C.moves.HBX.hidden, 'o estouro do Espelho existe, escondido');
  assert.match(read('src/fighters/draw-flux-motion.js'), /defineMotion\('flux', \{/);
  assert.match(read('src/moves/flux-extra.js'), /new MoveGoWorld\(FLX_NB, 0/);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais que lançam Sol e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  // X tem teste próprio; HB é o Espelho (contra-golpe: só estoura quando o rival bate nele, teste do bilhar)
  for (const id of VISIBLE) {
    if (id === 'X' || id === 'HB') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [6, 10, 16, 20, 26, 30, 36, 40] : [0]) {
        const M = match('kane', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        // a Convergência pede um Sol em campo: um atrás do rival
        if (id === 'SB') flxLaunch(M, A, K_COLD, B.x + 120, -110, 0, 0);
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 130)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// ---------- os Sóis ----------
test('Sol físico: nasce, cai, quica no chão e na parede, conserva o raio e vive 420 quadros', () => {
  const M = match('tide', 200), [A, B] = M.fighters;
  B.x = -ARENA.half + 120; A.x = -ARENA.half + 40; A.face = 1; B.face = -1;
  const ev0 = [];
  const b = flxLaunch(M, A, K_COLD, ARENA.half - 300, -300, 900, 0);
  ev0.push(...M.events.map(e => Object.assign({}, e)));
  assert.equal(b, 0);
  assert.equal(flxCount(A), 1);
  let floor = 0, wall = 0, lastVy = 0, lastVx = 900, minY = -1e9, maxX = -1e9, ended = null, frames = 0;
  const W = () => flxWorld(A), lim = ARENA.half - FLX_WALL_PAD - FLX_RAD;
  for (let i = 0; i < FLX_LIFE + 30; i++) {
    S.stepMatch(M, [0, 0]);
    for (const e of M.events) if (e.type === 'flxSunEnd' && e.slot === 0) ended = e;
    if (ended) break;
    frames++;
    const q = sunAt(A, b), vx = W().bget(b, sim('MG_B_VX')), vy = W().bget(b, sim('MG_B_VY'));
    if (lastVy > 60 && vy < 0) floor++;
    if (lastVx > 60 && vx < 0) wall++;
    lastVy = vy; lastVx = vx; minY = Math.max(minY, q[1]); maxX = Math.max(maxX, q[0]);
    assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]));
  }
  assert.ok(floor >= 1, `quicou no chão ${floor} vezes`);
  assert.ok(wall >= 1, `quicou na parede ${wall} vezes`);
  assert.ok(minY <= -FLX_RAD + 2, `o Sol não afunda no chão (y máximo ${minY.toFixed(1)})`);
  assert.ok(maxX <= lim + 2, `não atravessa a parede (${maxX.toFixed(1)} > ${lim})`);
  assert.ok(ended && ended.why === 'life', `apagou de velho (${ended && ended.why})`);
  assert.ok(Math.abs(frames - FLX_LIFE) <= 2, `viveu ${frames} quadros`);
  assert.equal(flxCount(A), 0);
  assert.equal(ofType(ev0, 'flxSunBorn').length, 1);
});

test('três Sóis no máximo: o quarto apaga o mais velho', () => {
  const M = match('tide', 600), [A] = M.fighters;
  const ev = [];
  for (let i = 0; i < 4; i++) { flxLaunch(M, A, K_COLD, -200 + i * 60, -200, 0, 0); ev.push(...M.events.map(e => Object.assign({}, e))); M.events.length = 0; }
  assert.equal(flxCount(A), 3);
  const end = ev.filter(e => e.type === 'flxSunEnd');
  assert.equal(end.length, 1);
  assert.equal(end[0].why, 'replace');
  assert.equal(end[0].i, 0, 'o mais velho (o primeiro) saiu');
  assert.equal(Math.round(sunAt(A, 0)[0]), -200 + 3 * 60, 'o novo ocupou a vaga do mais velho');
});

test('Semente Estelar: o Sol sai da mão, cruza a tela e acerta de longe; o acerto conta e o Sol quica para trás', () => {
  for (const dist of [200, 340, 500]) {
    const M = match('kane', dist), [A, B] = M.fighters;
    const ev = run(M, A, 'SN', 120);
    const h = hitsOf(ev);
    assert.equal(h.length, 1, `SN a ${dist}: ${h.length} acertos`);
    assert.ok(h[0].dmg >= 44 && h[0].dmg <= 60, `dano ${h[0].dmg}`);
    assert.equal(ofType(ev, 'flxStrike').length, 1);
    assert.equal(A.flxSunHits, 1);
    assert.equal(flxCount(A), 1, 'o Sol esfriou mas segue em campo');
    assert.equal(A.flxK[0], K_COLD);
    assert.ok(sunAt(A, 0)[0] < B.x, 'quicou para trás');
  }
});

test('Convergência: dois Sóis viram Supernova, três viram Hipernova; a nova deixa o rival Ofuscado', () => {
  const res = {};
  for (const n of [2, 3]) {
    const M = match('kane', 240), [A, B] = M.fighters;
    B.hp = B.hpMax = 5000;
    const pts = [[B.x - 90, -110], [B.x + 90, -110], [B.x, -260]];
    for (let i = 0; i < n; i++) flxLaunch(M, A, K_COLD, pts[i][0], pts[i][1], 0, 0);
    S.startMoveForTest(M, A, 'SB');
    const conv = ofType(M.events, 'flxConverge');
    const ev = steps(M, 50);
    const fu = ofType(ev, 'flxFusion');
    assert.equal(fu.length, 1, `${n} Sóis: uma Fusão`);
    assert.equal(fu[0].kind, n === 3 ? 2 : 1, `${n} Sóis: tipo ${fu[0].kind}`);
    assert.equal(ofType(ev, 'flxSunEnd').filter(e => e.why === 'fuse').length, n, 'todos se fundiram');
    assert.equal(ofType(ev, 'flxDazed').length, 1, 'Ofuscado');
    assert.ok(A.flxDazeT > 0);
    res[n] = 5000 - B.hp;
    assert.equal(conv.length, 1, 'o início da Convergência');
    assert.equal(conv[0].n, n);
  }
  assert.ok(res[2] >= 70 && res[2] <= 90, `Supernova ${res[2]}`);
  assert.ok(res[3] >= 90 && res[3] > res[2], `Hipernova ${res[3]}`);
});

test('Ofuscado: o próximo golpe dela leva +15% e acende a Coroa; sem acertar, some em 150 quadros', () => {
  const base = () => { const M = match('kane', 90), [A, B] = M.fighters; B.hp = B.hpMax = 5000; return hitsOf(run(M, A, 'L1', 40))[0].dmg; };
  const d0 = base();
  const M = match('kane', 90), [A, B] = M.fighters;
  B.hp = B.hpMax = 5000;
  A.flxDazeT = FLX_DAZE_T;
  const ev = run(M, A, 'L1', 40);
  assert.equal(hitsOf(ev)[0].dmg, Math.round(d0 * 1.15), `${d0} → ${hitsOf(ev)[0].dmg}`);
  assert.equal(ofType(ev, 'flxCrown').length, 1, 'a Coroa acende');
  assert.equal(A.flxDazeT, 0, 'o bônus é de um golpe só');
  assert.equal(A.flxDazeHits, 1);
  // sem golpe, o tempo corre
  const M2 = match('kane', 400), [A2] = M2.fighters;
  A2.flxDazeT = FLX_DAZE_T;
  steps(M2, FLX_DAZE_T - 1);
  assert.equal(A2.flxDazeT, 1);
  steps(M2, 2);
  assert.equal(A2.flxDazeT, 0);
});

test('Chamado: com um Sol só, a Convergência o traz de volta e ele atravessa o rival pelas costas (não se defende)', () => {
  for (const guard of [false, true]) {
    const M = match('kane', 240), [A, B] = M.fighters;
    B.hp = B.hpMax = 5000;
    flxLaunch(M, A, K_COLD, B.x + 120, -110, 0, 0);
    // o rival em guarda (para trás = para a direita, longe da Flux)
    const ev = run(M, A, 'SB', 1).concat(steps(M, 100, 0, guard ? I.RIGHT : 0));
    const h = hitsOf(ev);
    assert.equal(h.length, 1, `guarda ${guard}: ${h.length} acertos`);
    assert.equal(ofType(ev, 'flxStrike')[0].r, 'hit', `guarda ${guard}: pelas costas acerta`);
    assert.equal(ofType(ev, 'flxStrike')[0].kind, K_CALL);
    assert.ok(ofType(ev, 'flxSunEnd').some(e => e.why === 'absorb'), 'volta para a mão');
    assert.equal(flxCount(A), 0);
  }
});

test('bilhar: o H dela rebate o próprio Sol em Sol Branco, que cruza a tela e acerta o rival longe', () => {
  const M = match('kane', 500), [A, B] = M.fighters;
  B.hp = B.hpMax = 5000;
  S.startMoveForTest(M, A, 'H');
  steps(M, 9);
  flxLaunch(M, A, K_COLD, A.x + 62, -118, 0, 0, { bat: 1 });
  const ev = steps(M, 70);
  const bat = ofType(ev, 'flxBat');
  assert.equal(bat.length, 1, 'Tacada');
  assert.equal(bat[0].kind, K_WHITE);
  assert.equal(A.flxBats, 1);
  const h = hitsOf(ev).filter(e => e.fx === 'flxWhite');
  assert.equal(h.length, 1, 'o Sol Branco acertou');
  assert.ok(h[0].dmg >= 55, `dano ${h[0].dmg}`);
});

test('bilhar do rival: o golpe dele rebate o Sol para longe e o esfria; o Espelho de quem reflete o devolve em carmim', () => {
  {
    const M = match('kane', 300), [A, B] = M.fighters;
    flxLaunch(M, A, sim('FLX_K_SEED'), B.x - 60, -100, 0, 0);
    const ev = run(M, B, 'H', 40);
    const k = ofType(ev, 'flxKnocked');
    assert.equal(k.length, 1, 'rebatido');
    assert.equal(A.flxK[0], K_COLD);
    assert.ok(sunAt(A, 0)[0] < B.x - 60, 'saiu para longe do rival');
    assert.equal(hitsOf(ev).length, 0, 'o Sol rebatido não acerta o rival');
  }
  {
    const M = match('flux', 420), [A, B] = M.fighters;
    A.hp = A.hpMax = B.hp = B.hpMax = 5000;
    S.startMoveForTest(M, A, 'SN'); steps(M, 14);
    const ev = [];
    for (let i = 0; i < 60; i++) { if (i === 4) S.startMoveForTest(M, B, 'HB'); S.stepMatch(M, [0, 0]); ev.push(...M.events.map(e => Object.assign({}, e))); }
    assert.equal(ofType(ev, 'flxReflected').length, 1, 'refletido');
    assert.equal(A.flxRefl, 1);
    assert.equal(5000 - B.hp, 0, 'quem refletiu não leva');
    assert.ok(5000 - A.hp >= 35, `o Sol carmim volta nela: ${5000 - A.hp}`);
    const s = ofType(ev, 'flxStrike')[0];
    assert.equal(s.target, 0);
    assert.equal(s.kind, K_REFL);
  }
});

test('câmera: os Sóis acesos viram pontos para enquadrar (cameraPoints)', () => {
  const M = match('kane', 300), [A] = M.fighters;
  const none = C.cameraPoints(A);
  assert.ok(!none || none.length === 0);
  flxLaunch(M, A, K_COLD, A.x + 300, -40, 0, 0);
  steps(M, 20);
  const pts = C.cameraPoints(A), q = sunAt(A, 0);
  assert.ok(pts && pts.length === 1);
  assert.ok(Math.abs(pts[0][0] - q[0]) < 1e-9 && Math.abs(pts[0][1] - q[1]) < 1e-9);
});

test('o gerente (projétil longe do palco) não muda a decisão da IA rival', () => {
  const runAI = hide => {
    const M = match('kane', 300), out = [];
    const ai = S.createAI(1, 'aggressive', 31, 8);
    for (let i = 0; i < 600; i++) {
      let saved = null;
      if (hide) { saved = M.projectiles; M.projectiles = saved.filter(P => P.type !== 'flxMestre'); }
      const b = S.aiInput(ai, M);
      if (hide) M.projectiles = saved;
      out.push(b);
      S.stepMatch(M, [0, b]);
    }
    return out;
  };
  assert.deepEqual(runAI(true), runAI(false));
});

// ---------- determinismo, replay, simetria ----------
const suns = (F, k) => (F.flxOn ? [0, 1, 2].map(b => (F.flxOn[b] ? `${F.flxK[b]}:${Math.round(sunAt(F, b)[0] * k * 100)}:${Math.round(sunAt(F, b)[1] * 100)}` : '0')).join('|') + `/${F.flxDazeT}` : '-');
// a Semente, o Zênite, o Poço, a Convergência, o Raio de Coroa, o Clarão, o Sol Cadente, o H (Tacada) e jabs no fim
const PLAN = (i, f, b) => (i === 2 ? I.SPECIAL : i === 60 ? I.SPECIAL | I.UP : i === 120 ? I.SPECIAL | I.DOWN : i === 190 ? I.SPECIAL | b
  : i === 260 ? I.SPECIAL : i === 300 ? I.SPECIAL | f : i === 350 ? I.HEAVY | I.DOWN : i === 400 ? I.UP | f : i === 412 ? I.SPECIAL
    : i === 470 ? I.SPECIAL | I.DOWN : i === 492 ? I.HEAVY : i > 540 && i % 9 === 0 ? I.LIGHT : 0);
function mechScript(slot, foe, k, foePlan = () => 0, p1 = 'flux') {
  const M = S.createMatch({ p1: slot ? foe : p1, p2: slot ? p1 : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -170 * k; B.x = 170 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  for (let i = 0; i < 600 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    const a = PLAN(i, fa, ba), b = foePlan(i, fb, bb);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([Math.round(A.x * k * 100), Math.round(A.y * 100), A.hp, A.st, A.mv, A.mf, suns(A, k), Math.round(B.x * k * 100), Math.round(B.y * 100), B.hp, B.st, B.mv, B.mf, suns(B, k)].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.equal(a.length, b.length);
  }
});

test('Flux contra Flux: o mesmo resultado com as duas em qualquer slot, quadro a quadro (um gerente, dois mundos)', () => {
  const guarda = (i, f, b) => (i % 90 === 45 ? I.HEAVY | b : i % 90 === 70 ? I.KICK | I.DOWN : b);
  const lanca = (i, f, b) => (i % 60 === 10 ? I.SPECIAL : i % 60 === 40 ? I.SPECIAL | b : i % 60 === 50 ? I.HEAVY : 0);
  for (const [name, foe] of [['mecânica × guarda e espelho', guarda], ['mecânica × lança e converge', lanca]]) {
    const a = mechScript(0, 'flux', 1, foe), b = mechScript(1, 'flux', -1, foe);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${name}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.equal(a.length, b.length, `${name}: duração`);
    if (foe === lanca) assert.ok(a.some(r => r.split(',')[13] !== '0|0|0/0'), `${name}: a rival também acendeu Sóis`);
  }
});

const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'flux', p2: slot ? 'flux' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const [bit, d] = FIRST[fin], rows = [];
  let seen = false, dmg = 0, hits = 0;
  for (let i = 0; i < 260; i++) {
    const fwd = (B.x - A.x) >= 0 ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d, a = A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    if (A.mv === fin) seen = true;
    for (const e of M.events) if (seen && e.type === 'hit' && e.slot === slot) { dmg += e.dmg; hits++; }
    rows.push({ key: [A.mv, A.mf, A.flxOn.join(''), suns(A, k), B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const fin in FIRST) {
      const a = comboRun(0, foe, fin), b = comboRun(1, foe, fin);
      assert.ok(a.seen, `${fin} x ${foe}: o combo fluido saiu`);
      assert.ok(a.hits >= 3, `${fin} x ${foe}: ${a.hits} acertos`);
      assert.equal(a.rows.length, b.rows.length, `${fin} x ${foe}: duração`);
      const i = a.rows.findIndex((r, k) => r.key !== b.rows[k].key);
      assert.equal(i, -1, `${fin} x ${foe}: slot 1 difere no quadro ${i}\n${i >= 0 && a.rows[i].key}\n${i >= 0 && b.rows[i].key}`);
      const dpos = Math.max(...a.rows.map((r, k) => Math.max(Math.abs(r.dx - b.rows[k].dx), Math.abs(r.y - b.rows[k].y))));
      assert.ok(dpos < 0.01, `${fin} x ${foe}: posição do rival difere ${dpos.toFixed(2)} u`);
      if (fin === 'LCB' || fin === 'KCB') assert.equal(a.side, -1, `${fin} x ${foe}: termina com o rival do outro lado`);
    }
  }
});

test('determinismo e replay: a cópia por structuredClone (com o Float64Array dos Sóis) segue bit a bit igual', () => {
  const M = match('tide', 300), [A] = M.fighters;
  run(M, A, 'SN', 8);
  steps(M, 6);
  assert.equal(flxCount(A), 1, 'o Sol está voando');
  const copy = structuredClone(M);
  assert.equal(Object.prototype.toString.call(copy.fighters[0].flxW), '[object Float64Array]');
  const plan = i => (i === 20 ? I.SPECIAL | I.UP : i === 60 ? I.SPECIAL | I.LEFT : i === 120 ? I.SPECIAL | I.DOWN : i % 7 === 0 ? I.LIGHT : 0);
  const hashes = MM => { const out = []; for (let i = 0; i < 220; i++) { S.stepMatch(MM, [plan(i), i % 11 === 0 ? I.KICK : 0]); out.push(mgHash(MM.fighters[0].flxW) + ':' + MM.fighters[1].hp + ':' + MM.fighters[0].flxOn.join('')); } return out; };
  assert.deepEqual(hashes(copy), hashes(M));
  const r1 = playMatch(S, { p1: 'flux', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'flux', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
  assert.equal(mgHash(r1.M.fighters[0].flxW), mgHash(r2.M.fighters[0].flxW));
});

// ---------- supremo ----------
test('supremo Eclipse das Irmãs: 260 ou mais, com a cinemática própria, e os Sóis apagados na cena', () => {
  const M = match('kane', 220), [A, B] = M.fighters;
  run(M, A, 'SN', 70);
  assert.equal(A.st, 'idle', 'livre para o supremo');
  A.meter = 100;
  const hp0 = B.hp;
  const ev = steps(M, 1, I.SUPER).concat(steps(M, 420));
  assert.ok(ev.some(e => e.type === 'cineStart'), 'cinemática');
  assert.ok(ev.some(e => e.type === 'flxXSetup'), 'a cena das irmãs');
  assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp}`);
  assert.ok(C.anims['cine.flxEclipse'], 'a animação da cena');
});

// ---------- IA ----------
test('IA usa os Sóis em partidas reais e termina partidas nos níveis 4 e 8', () => {
  let used = 0, n = 0;
  for (const level of [4, 8]) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, { p1: 'flux', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && (e.type === 'flxSunBorn' || e.type === 'flxConverge' || e.type === 'flxBat')) mech++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used >= 3, `mecânica em ${used} de ${n} partidas`);
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['flux', 'flux-special', 'flux-plus', 'flux-combos', 'flux-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['flux', 'flux-combo', 'flux-cine', 'flux-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-flux.js') + read('src/fighters/draw-flux-extra.js');
const SFX_SRC = read('src/audio/sfx-flux.js');
test('todos os sons, impactos, mvfx, eventos e cinefx referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(flx\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(flx\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(flx\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(flx\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(flx\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const ev of ['flxXDark', 'flxXMirror', 'flxXSun', 'flxXMoon', 'flxXBeam', 'flxXCollide', 'flxXEclipse', 'flxXBurst', 'flxXFade', 'flxXSettle']) {
    assert.match(MOVE_SRC, new RegExp(`'${ev}'`), `cinefx sem uso: ${ev}`);
    assert.ok(new RegExp(`\\b${ev}\\(`).test(FX_SRC), `cinefx ausente: ${ev}`);
  }
  for (const n of ['fid.flxSpin', 'fid.flxCrown', 'fid.flxHalo', 'cine.flxEclipse', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem Math.random, trigonometria do JS no mundo dos Sóis, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/flux.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const world = MOVE_SRC.replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.sin', 'Math.cos', 'Math.atan2', 'Math.hypot', 'Math.exp', 'Math.pow', '**']) assert.ok(!world.includes(bad), `simulação: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(flx|FLX)/, `global sem prefixo: ${n}`);
  // CHAR_DEFS.flux fecha o último arquivo de golpes na ordem do index.html
  const html = read('index.html'), order = [...html.matchAll(/src="(src\/moves\/flux[^"]*)"/g)].map(m => m[1]);
  assert.ok(order.length === 5, `arquivos de golpes no index: ${order.length}`);
  assert.match(read(order[order.length - 1]).trim().split('\n').pop(), /^CHAR_DEFS\.flux = FLX_DEF;?$/);
});
test('todos os sons SFX.flx* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('flx'));
  assert.ok(names.length >= 20, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- a vista 5.0 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...simFiles(), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'flux-view.js' });
  K.buildRoster();
  return K;
}
function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); assert.ok(c >= 0 && f >= 0, `raio do gradiente ${c} ${f}`); return grad(); },
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const fl of [ex.cape, ...ex.skirt]) for (let i = 0; i < fl.n; i++) assert.ok(Number.isFinite(fl.x[i]) && Number.isFinite(fl.y[i]), `${label}: pano`);
  for (const R of ex.hair) for (const q of R.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: cabeleira`);
}

// os panos como abas de verdade (molde: out/multigods/flux/pano.mjs): o elo (nada estica), as fileiras que não cruzam
// (a ordem das colunas ao longo da normal do corpo não se inverte), o cone (cada coluna, do pino ao nó de baixo, fica no
// cone da aba em relação ao "para baixo" do corpo e nunca sobe para o pescoço) e, com os pés no chão fora de giro, nenhum
// segmento apontando para cima no mundo (a aba não vira prancha; deitada, fica rente ao chão)
const GROUNDED = new Set(['idle', 'walk', 'run', 'crouch', 'block', 'dash', 'attack', 'land', 'hitstun', 'koDown', 'victory']);
function clothMeter() {
  const names = ['manto', 'saia da frente', 'saia de trás'], cone = [86.5, 40.5, 40.5];
  const acc = names.map(() => ({ n: 0, cross: 0, up: 0, neck: 0, cone: 0, stretch: 0 }));
  const ang = [];
  acc.measure = view => {
    const ex = view.extra, fr = view.S, F = ex.F, f = Math.sign(fr.face) || 1;
    let ux = fr.neck[0] - fr.hip[0], uy = fr.neck[1] - fr.hip[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const nx = -uy * f, ny = ux * f, ground = F && GROUNDED.has(F.st) && F.y > -4;
    [ex.cape, ex.skirt[0], ex.skirt[1]].forEach((fl, k) => {
      const a = acc[k];
      if (!fl.ready) return;
      a.n++;
      a.stretch = Math.max(a.stretch, fl.stretch());
      const C2 = fl.cols, top = Math.sign((fl.x[C2 - 1] - fl.x[0]) * nx + (fl.y[C2 - 1] - fl.y[0]) * ny);
      let crossed = 0;
      for (let r = 1; r < fl.rows && !crossed; r++) for (let c = 1; c < C2; c++) {
        const p = r * C2 + c, s = Math.sign((fl.x[p] - fl.x[p - 1]) * nx + (fl.y[p] - fl.y[p - 1]) * ny);
        if (s && top && s !== top) { crossed = 1; break; }
      }
      a.cross += crossed;
      for (let c = 0; c < C2; c++) {
        const i1 = (fl.rows - 1) * C2 + c, dx = fl.x[i1] - fl.x[c], dy = fl.y[i1] - fl.y[c];
        const cos = -(dx * ux + dy * uy) / (Math.hypot(dx, dy) || 1);
        a.cone = Math.max(a.cone, Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI);
        if (dx * ux + dy * uy > 0) a.neck++;
      }
      if (ground && fl.worldAngles(ang).some(t => Math.abs(t) > 100 * Math.PI / 180)) a.up++;
    });
  };
  acc.check = label => acc.forEach((a, k) => {
    const who = `${label}, ${names[k]}`;
    assert.ok(a.stretch <= 1.01, `${who}: elo ${a.stretch.toFixed(3)}`);
    assert.equal(a.cross, 0, `${who}: fileiras cruzadas em ${a.cross} quadros`);
    assert.ok(a.cone <= cone[k], `${who}: coluna a ${a.cone.toFixed(1)}° do "para baixo" do corpo (cone de ${cone[k] - 0.5}°)`);
    assert.equal(a.neck, 0, `${who}: coluna subindo para o pescoço em ${a.neck} quadros`);
    assert.ok(a.up <= 30, `${who}: no chão, segmento apontando para cima em ${a.up} quadros`);
  });
  return acc;
}

test('panos e cabeleira: manto e saia sem esticar, sem cruzar e sem subir (andar 1500 q, parado, pulo, golpes)', () => {
  const K = viewCtx(), I2 = K.IN;
  const M = K.createMatch({ p1: 'flux', p2: 'kane', seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -500; B.x = 700;
  const v = K.makeFighterView(A, 0), acc = clothMeter();
  const go = (n, inp) => { for (let i = 0; i < n; i++) { K.stepMatch(M, [typeof inp === 'function' ? inp(i) : inp, 0]); v.step(A, M.hitstop > 0); acc.measure(v); } };
  const plan = i => { const k = i % 300; return k < 90 ? I2.RIGHT : k < 120 ? 0 : k < 210 ? I2.LEFT : k < 230 ? 0 : k < 232 ? I2.RIGHT : k < 236 ? 0 : I2.RIGHT; };
  for (let i = 0; i < 1500; i++) { go(1, plan(i)); if (A.x > 400) A.x = -500; }
  A.x = -300; go(240, 0);
  for (const dir of [0, I2.RIGHT, I2.LEFT, I2.RIGHT]) { go(1, I2.UP | dir); go(70, dir); A.x = Math.max(-500, Math.min(300, A.x)); }
  B.x = A.x + 180; B.face = -1;
  for (const inp of [I2.HEAVY, I2.KICK, I2.KICK | I2.LEFT, I2.KICK | I2.DOWN, I2.KICK | I2.UP, I2.HEAVY | I2.RIGHT, I2.KICK | I2.RIGHT, I2.LIGHT, I2.HEAVY | I2.UP, I2.SPECIAL | I2.RIGHT, I2.SPECIAL | I2.DOWN, I2.HEAVY | I2.DOWN]) {
    go(1, inp); go(60, 0); B.x = A.x + 180; B.hp = B.hpMax;
  }
  go(1, I2.UP | I2.RIGHT); go(8, 0); go(1, I2.KICK); go(60, 0);
  go(1, I2.UP); go(14, 0); go(1, I2.SPECIAL | I2.DOWN); go(80, 0);
  acc.check('andar, parar, pular e golpear');
  assert.ok(acc[0].n > 2000 && acc[1].n > 2000);
  assert.equal(v.extra.clothResets, 0, 'pano nunca disparou');
  assert.equal(v.extra.hairResets, 0, 'cabeleira nunca disparou');
});

test('vista 5.0: partida inteira contra a IA com esqueleto, panos, cabeleira e HUD finitos', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.flux, 'perfil registrado');
  const M = K.createMatch({ p1: 'flux', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 8), K.createAI(1, 'chaotic', 23, 8)];
  const ctx = mockCtx(), L = K.CHARS.flux.look;
  let f = 0, sunsSeen = 0;
  const meter = clothMeter();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0];
    if (F.flxOn && F.flxOn.some(Boolean)) sunsSeen++;
    meter.measure(vs[0]);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(L.hudLabel(M, F));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(sunsSeen > 0, 'a IA acendeu Sóis');
  meter.check('partida contra a IA');
  assert.equal(vs[0].extra.clothResets, 0, 'pano nunca disparou');
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha a Flux em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'flux', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.flxSpin', 'fid.flxCrown', 'fid.flxHalo']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});

test('tamanho: a Flux entre 160 e 260 KB, o desenho com 26 KB ou mais, arquivos até 800 linhas', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]).filter(f => /flux/.test(f));
  assert.equal(files.length, 15, files.join(' '));
  const size = f => fs.statSync(path.join(root, f)).size;
  const total = files.reduce((s, f) => s + size(f), 0), draw = files.filter(f => f.includes('/draw-flux')).reduce((s, f) => s + size(f), 0);
  assert.ok(total >= 160 * 1024 && total <= 260 * 1024, `total ${(total / 1024).toFixed(1)} KB`);
  assert.ok(draw >= 26 * 1024, `desenho ${(draw / 1024).toFixed(1)} KB`);
  for (const f of files) assert.ok(read(f).split('\n').length <= 800, `${f}: mais de 800 linhas`);
});
