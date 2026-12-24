// Testes do Monge do Vento (versão final, motor 4.5): identidade e kit, cada golpe sai e acerta, a mecânica Rumo do
// Vento (sopro, a favor, Virada, Vento Cruzado, Vela, Contravento, Calmaria e desgaste, Ancorar), a conta do KCB e do LCB
// nos dois slots e dos dois lados, os dez combos fluidos, o supremo Cavalo do Vento, simetria e determinismo, a IA, a
// auditoria de sons e efeitos, a pureza da simulação, a vista 4.5 e o boneco da seleção.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFinal, finalFiles, FINAL_IDS } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadFinal('wind');
const I = S.IN;
const C = S.CHARS.wind;
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');

function match(p2 = 'storm', dist = 200, p1 = 'wind', o = {}) {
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
const sim = name => C.onTick.constructor(`return ${name}`)();
const vntSetForca = sim('vntSetForca');
// põe Força e rumo sem mexer no resto (o round já começou: vntInit rodou no primeiro quadro)
const wind = (F, forca, rumo) => { F.vntForca = forca; if (rumo) F.vntRumo = rumo; F.vntIdleT = 0; F.vntCrossT = 0; F.vntMask = -1; };
// golpe roteirizado: começa o golpe e roda n quadros
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }

// ---------- identidade ----------
test('identidade: motor 4.5, 49 golpes nomeados, frases, rig sigil, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Monge do Vento');
  assert.equal(C.short, 'VENTO');
  assert.equal(C.glyph, '風');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 30, `${id} sem desc`);
    assert.match(C.moves[id].desc, /empurra|puxa|ergue/i, `${id}: o sopro dito em palavras`);
  }
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  assert.doesNotMatch(C.desc, /motor/i);
  const s = C.stats;
  assert.deepEqual([s.hp, s.walkF, s.walkB, s.run, s.dashV, s.maxJumps, s.airDashes, s.gravity, s.weight], [1030, 280, 245, 680, 940, 2, 1, 2900, 0.95]);
  assert.ok(!s.glide, 'sem planar');
  assert.equal(C.R.weapon, 'sigil');
  assert.equal(C.R.s, 1.08);
  assert.equal(C.look.accent, '#ec8a1f');
  assert.equal(C.look.glowRGB, '255,190,110');
  assert.equal(C.look.smearRGB, '236,138,31');
  assert.equal(C.look.cloth.map(c => c.type + ':' + c.vnt).join(' '), 'strip:sleeveB strip:sashA strip:sashB strip:sleeveF');
  const rig = read('src/fighters/draw-wind-rig.js');
  assert.match(rig, /new PhysRope\(VNT_ROPE_N/, 'cordão de bandeiras com física');
  assert.match(rig, /new PhysRope\(VNT_MALA_N/, 'mala com física');
  assert.match(rig, /VNT_ROPE_N = 14, VNT_ROPE_LEN = 150, VNT_MALA_N = 21/);
  assert.match(read('src/fighters/draw-wind-motion.js'), /defineMotion\('wind', \{/);
  // nada do kit antigo: sem Térmicas, planar, bo ou garça; prefixos antigos fora
  const all = ['wind', 'wind-special', 'wind-plus', 'wind-combos'].map(f => read(`src/moves/${f}.js`)).join('\n') + read('src/fighters/wind.js');
  assert.doesNotMatch(all.replace(/\/\/.*$/gm, ''), /\bwd[A-Z]\w*|\bWD_|thermal|térmica/i);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar e combos)', () => {
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const id in C.moves) {
    if (id === 'X') continue;
    let ok = false;
    for (const dist of [80, 120, 170, 240, 340]) {
      if (ok) break;
      for (const w of AIR[id] ? [10, 30, 38, 42, 46] : [0]) {
        const M = match('storm', dist), [A, B] = M.fighters;
        B.hp = B.hpMax = 3000;
        if (AIR[id]) { steps(M, 1, I.UP); steps(M, w); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
        if (hitsOf(steps(M, 90)).length) { ok = true; break; }
      }
    }
    if (!ok) miss.push(id);
  }
  assert.deepEqual(miss, []);
});

// ---------- Rumo do Vento ----------
test('o round começa com Força 3 e o rumo do monge para o rival, nos dois lados', () => {
  const M = match('storm', 200), A = M.fighters[0];
  assert.equal(A.vntForca, 3); assert.equal(A.vntRumo, 1);
  const M2 = S.createMatch({ p1: 'storm', p2: 'wind', seed: 5, skipIntro: true });
  M2.fighters[0].x = 100; M2.fighters[1].x = -100;
  S.stepMatch(M2, [0, 0]);
  assert.equal(M2.fighters[1].vntRumo, 1, 'o rival à direita');
  const M3 = S.createMatch({ p1: 'storm', p2: 'wind', seed: 5, skipIntro: true });
  S.stepMatch(M3, [0, 0]);
  assert.equal(M3.fighters[1].vntRumo, -1, 'o rival à esquerda');
});

test('a favor: leve +1, pesado +2, combo fluido +2 só uma vez; bloqueado não soma', () => {
  const M = match('storm', 110), A = M.fighters[0];
  wind(A, 3, 1);
  run(M, A, 'L1', 30);
  assert.equal(A.vntForca, 4, 'leve +1');
  const M2 = match('storm', 140), A2 = M2.fighters[0];
  wind(A2, 3, 1);
  run(M2, A2, 'H', 50);
  assert.equal(A2.vntForca, 5, 'pesado +2');
  const M3 = match('storm', 100), A3 = M3.fighters[0];
  wind(A3, 3, 1);
  const ev3 = run(M3, A3, 'LC', 90);
  assert.ok(hitsOf(ev3).length >= 3, 'três acertos');
  assert.equal(A3.vntForca, 5, 'combo fluido +2, uma vez só');
  const M4 = match('storm', 110), A4 = M4.fighters[0];
  wind(A4, 3, 1);
  steps(M4, 30, i => (i === 0 ? I.LIGHT : 0), I.BLOCK | I.RIGHT);
  assert.equal(A4.vntForca, 3, 'bloqueado: nada');
  assert.equal(A4.vntRumo, 1);
});

test("sopro 'up' não soma e não vira; projétil a favor soma +1", () => {
  const M = match('storm', 120), A = M.fighters[0];
  wind(A, 4, -1);
  run(M, A, 'HU', 40);
  assert.equal(A.vntForca, 4); assert.equal(A.vntRumo, -1);
  const M2 = match('storm', 320), A2 = M2.fighters[0];
  wind(A2, 3, 1);
  const ev = run(M2, A2, 'SN', 70);
  assert.ok(hitsOf(ev).length, 'a Lufada acertou');
  assert.equal(A2.vntForca, 4, 'projétil +1');
});

test('Virada: o sopro contrário inverte o rumo e corta a Força ao meio (mínimo 1)', () => {
  const M = match('storm', 110), A = M.fighters[0];
  wind(A, 4, -1);
  const ev = run(M, A, 'L1', 30);
  assert.equal(A.vntRumo, 1);
  assert.equal(A.vntForca, 2);
  assert.ok(ev.some(e => e.type === 'vntTurn' && e.rumo === 1));
  assert.ok(!ev.some(e => e.type === 'vntCross'), 'Força 4: sem Cruzado');
  const M2 = match('storm', 110), A2 = M2.fighters[0];
  wind(A2, 1, -1);
  run(M2, A2, 'L1', 30);
  assert.equal(A2.vntForca, 1, 'mínimo 1');
  // Bordada: 'in' (kb negativo) vira o rumo para o monge
  const M3 = match('storm', 110), A3 = M3.fighters[0];
  wind(A3, 4, 1);
  const ev3 = run(M3, A3, 'HB', 40);
  assert.ok(hitsOf(ev3).length, 'Bordada acertou');
  assert.equal(A3.vntRumo, -1, 'o rumo vem para o monge');
});

test('Vento Cruzado: Força 5+ na Virada soma 2×Força de dano e o rival rodopia; recarga 120', () => {
  const dmgAt = (forca, rumo, cross = 0) => {
    const M = match('storm', 110), [A, B] = M.fighters;
    wind(A, forca, rumo); A.vntCrossT = cross;
    const ev = run(M, A, 'L1', 30);
    return { dmg: hitsOf(ev)[0].dmg, ev, A, B };
  };
  const base = dmgAt(8, 1), cross = dmgAt(8, -1);
  assert.equal(cross.dmg, base.dmg + 16);
  assert.ok(cross.ev.some(e => e.type === 'vntCross'));
  assert.equal(cross.B.anim, 'vntSpun', 'rodopio');
  assert.ok(cross.A.vntCrossT > 80 && cross.A.vntCrossT < 120, `recarga ${cross.A.vntCrossT}`);
  assert.equal(cross.A.vntForca, 4);
  const cd = dmgAt(8, -1, 50);
  assert.equal(cd.dmg, base.dmg, 'em recarga: Virada sem Cruzado');
  assert.ok(!cd.ev.some(e => e.type === 'vntCross'));
});

test('Calmaria e desgaste: 180 quadros sem acertar, −1 a cada 90 até 3; ancorado não cai', () => {
  const M = match('storm', 700), A = M.fighters[0];
  wind(A, 6, 1);
  steps(M, 178);
  assert.equal(A.vntForca, 6);
  steps(M, 4);
  assert.equal(A.vntForca, 5);
  steps(M, 90);
  assert.equal(A.vntForca, 4);
  steps(M, 400);
  assert.equal(A.vntForca, 3, 'não passa de 3');
  const M2 = match('storm', 700), A2 = M2.fighters[0];
  wind(A2, 6, 1); A2.vntHoldT = 400;
  steps(M2, 300);
  assert.equal(A2.vntForca, 6, 'ancorado');
});

test('desgaste ao apanhar: leve −1, pesado −2; o supremo do rival zera', () => {
  const M = match('storm', 110), A = M.fighters[0];
  wind(A, 6, 1);
  steps(M, 30, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.equal(A.vntForca, 5, 'leve −1');
  const M2 = match('storm', 140), A2 = M2.fighters[0];
  wind(A2, 6, 1);
  steps(M2, 40, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.equal(A2.vntForca, 4, 'pesado −2');
  const M3 = match('storm', 160), [A3, B3] = M3.fighters;
  wind(A3, 9, 1); B3.meter = 100; A3.hp = A3.hpMax = 3000;
  let zero = false;
  for (let i = 0; i < 500; i++) { S.stepMatch(M3, [0, i === 0 ? I.SUPER : 0]); if (M3.cine && A3.vntForca === 0) zero = true; }
  assert.ok(zero, 'pego pelo supremo: Força 0');
});

test('Vela: a favor, dash +Força×12 e corrida +Força×6 (Força 12 corre a 752 < 760); nunca andando nem contra', () => {
  const speeds = (forca, rumo) => {
    const M = S.createMatch({ p1: 'wind', p2: 'storm', seed: 3, skipIntro: true }), [A, B] = M.fighters;
    A.x = -760; B.x = 760; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
    A.vntRumo = rumo;
    const xs = [];
    for (let i = 0; i < 70; i++) { S.stepMatch(M, [i === 1 ? 0 : I.RIGHT, 0]); A.vntForca = forca; A.vntIdleT = 0; xs.push([A.st, A.x]); }
    const v = st => xs.map((z, i) => [z[0], i ? (z[1] - xs[i - 1][1]) * 60 : 0]).filter(z => z[0] === st).map(z => z[1]);
    return { run: v('run').slice(-5), dash: v('dash').slice(1, 6), walk: v('walk').slice(-3) };
  };
  const calm = speeds(0, 1), fav = speeds(12, 1), contra = speeds(12, -1);
  for (const x of calm.run) assert.ok(Math.abs(x - 680) < 0.5);
  for (const x of fav.run) assert.ok(Math.abs(x - 752) < 0.5, `corrida ${x}`);
  for (let i = 0; i < 5; i++) assert.ok(Math.abs(fav.dash[i] - calm.dash[i] - 144) < 0.5, `dash ${fav.dash[i]} ${calm.dash[i]}`);
  for (let i = 0; i < 5; i++) assert.ok(Math.abs(contra.dash[i] - calm.dash[i]) < 0.5, 'contra: nada');
  const walk = forca => { const M = match('storm', 600), A = M.fighters[0]; wind(A, forca, 1); const x0 = A.x; steps(M, 30, () => { A.vntForca = forca; return I.RIGHT; }); assert.equal(A.st, 'walk'); return A.x - x0; };
  assert.equal(walk(12), walk(0), 'andando: nada');
});

test('Vela nos golpes de avanço e parada na parede; o rival nunca é deslocado pelo vento', () => {
  const dx = forca => { const M = match('storm', 700), A = M.fighters[0]; wind(A, forca, 1); const x0 = A.x; run(M, A, 'LF', 40); return A.x - x0; };
  assert.ok(dx(12) > dx(0) + 10, `LF com vento ${dx(12)} x ${dx(0)}`);
  const M = match('storm', 600), [A, B] = M.fighters;
  wind(A, 12, 1);
  const bx = B.x;
  steps(M, 120);
  assert.equal(B.x, bx, 'o rival parado não anda');
  // a parede: dashes seguidos a favor contra a parede nunca passam do limite
  const ARENA = sim('ARENA'), lim = ARENA.half - ARENA.wallPad;
  const M2 = S.createMatch({ p1: 'wind', p2: 'storm', seed: 3, skipIntro: true }), [A2, B2] = M2.fighters;
  S.stepMatch(M2, [0, 0]);
  A2.x = lim - 200; B2.x = lim - 600; A2.face = 1; wind(A2, 12, 1);
  let maxX = -1e9;
  steps(M2, 200, i => { A2.vntForca = 12; maxX = Math.max(maxX, A2.x); return i % 20 === 0 || i % 20 === 2 ? I.RIGHT : 0; });
  assert.ok(maxX <= lim + 1e-6, `parede: ${maxX} > ${lim}`);
});

test('Contravento: a favor acelera até 880, contra emperra até ×0,6; idempotente por 100 quadros e depois do reflexo', () => {
  const shoot = (forca, rumo, owner = 1, v0 = 720) => {
    const M = match('storm', 1200), [A, B] = M.fighters;
    wind(A, forca, rumo);
    const F = owner ? B : A, O = owner ? A : B;
    const P = S.spawnProjectile(M, F, O, 'vntGust', {});
    P.vx = Math.sign(P.vx) * v0; P.life = 400; P.x = 0; P.y = -400;
    const vs = [];
    for (let i = 0; i < 100; i++) { S.stepMatch(M, [0, 0]); A.vntForca = forca; A.vntIdleT = 0; vs.push(P.vx); }
    return { vs, P, M, A };
  };
  // tiro do rival (voa para −x) contra o rumo +1, Força 12: ×0,604 (o piso de 0,6 só pega com Força 12,2)
  const r1 = shoot(12, 1, 1, 900);
  for (const v of r1.vs) assert.ok(Math.abs(Math.abs(v) - 900 * 0.604) < 1e-6, `contra ${v}`);
  // tiro do monge a favor: 720 × 1,24 = 892,8 → teto 880
  const r2 = shoot(12, 1, 0, 720);
  for (const v of r2.vs) assert.ok(Math.abs(v - 880) < 1e-6, `a favor ${v}`);
  // tiro rápido a favor nunca é freado
  const r3 = shoot(12, 1, 0, 1000);
  for (const v of r3.vs) assert.ok(Math.abs(v - 1000) < 1e-6, `rápido ${v}`);
  // Força 3 contra: 1 − 0,099
  const r4 = shoot(3, 1, 1, 720);
  for (const v of r4.vs) assert.ok(Math.abs(Math.abs(v) - 720 * 0.901) < 1e-6);
  // Calmaria: nada
  const r5 = shoot(0, 1, 1, 720);
  for (const v of r5.vs) assert.ok(Math.abs(Math.abs(v) - 720) < 1e-6);
  // reflexo do motor (vx = −vx × 1,15): a velocidade crua passa a 1,15 e o fator segue o novo sentido
  const { P, M, A } = shoot(12, 1, 1, 720);
  P.vx = -P.vx * 1.15;
  for (let i = 0; i < 30; i++) { S.stepMatch(M, [0, 0]); A.vntForca = 12; A.vntIdleT = 0; }
  // 720 × 1,15 = 828 voa agora a favor (+x, rumo +1): acelera até o teto de 880, e fica
  assert.ok(Math.abs(P.vx - 880) < 1e-6, `depois do reflexo ${P.vx}`);
  // projétil preso ou de passo próprio fica de fora
  assert.ok(C.onTick.constructor('return vntCounterwind')().toString().includes('def.step'));
});

test('Ancorar: a armadura segura um golpe, Força +2 e ancorado; o tessen sai do chão mais forte e quica', () => {
  const M = match('storm', 140), [A, B] = M.fighters;
  wind(A, 4, 1);
  S.startMoveForTest(M, A, 'SD');
  const ev = steps(M, 50, 0, i => (i === 2 ? I.LIGHT : 0));
  assert.ok(ev.some(e => e.type === 'vntAnchorHold'), 'segurou');
  assert.ok(A.vntHoldT > 100, 'ancorado');
  const h = hitsOf(ev).find(e => e.mv === 'SD');
  assert.ok(h && h.dmg === 50, `ancorado: 50 (${h && h.dmg})`);
  assert.ok(A.vntForca >= 6, `Força ${A.vntForca}`);
  assert.equal(A.vntRumo, 1, 'não vira');
  assert.equal(C.moves.SD.cd, 150);
  void B;
  const M2 = match('storm', 140), A2 = M2.fighters[0];
  wind(A2, 4, -1);
  const ev2 = run(M2, A2, 'SD', 50);
  const h2 = hitsOf(ev2).find(e => e.mv === 'SD');
  assert.ok(h2 && h2.dmg === 30, 'sem segurar: 30');
  assert.equal(A2.vntRumo, -1, 'o Ancorar nunca vira o rumo');
});

test('Âncora que Cai: a rajada rasteira só pega do lado do rumo', () => {
  const box = S.PROJ.vntFloorGust.box({ rumo: 1, x: 0 }), boxL = S.PROJ.vntFloorGust.box({ rumo: -1, x: 0 });
  assert.equal(JSON.stringify(box), '[0,-60,160,60]');
  assert.equal(JSON.stringify(boxL), '[-160,-60,160,60]');
  // o pouso a 90 do rival: com o rumo para ele a rajada pega; com o rumo para trás não
  const land = rumo => {
    const M = match('storm', 600), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    wind(A, 4, rumo);
    A.x = B.x - 90; A.y = -40; A.vy = 0; A.st = 'air';
    steps(M, 1, I.SPECIAL | I.DOWN);
    const ev = steps(M, 40, () => { A.vntForca = 4; A.vntRumo = rumo; return 0; });
    return { all: ev.some(e => e.type === 'proj' && e.ptype === 'vntFloorGust'), gust: hitsOf(ev).filter(e => e.mv === 'vntFloorGust' || e.ptype === 'vntFloorGust').length, mv: ev.filter(e => e.type === 'move' && e.slot === 0).map(e => e.id) };
  };
  const fav = land(1), back = land(-1);
  assert.ok(fav.all && back.all, `a rajada sai no pouso (${fav.mv} ${back.mv})`);
  assert.ok(fav.gust > 0, `a favor pega (${fav.gust})`);
  assert.equal(back.gust, 0, 'do lado contrário ao rumo não pega');
});

// ---------- KCB e LCB ----------
function fluidOnce(slot, side, id, rumo, forca = 5) {
  const p1 = slot ? 'storm' : 'wind', p2 = slot ? 'wind' : 'storm';
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = 0; B.x = 100 * side; A.face = side; B.face = -side;
  const bits = b => (slot ? [0, b] : [b, 0]);
  S.stepMatch(M, bits(0));
  wind(A, forca, rumo * side);
  B.hp = B.hpMax = 3000;
  S.startMoveForTest(M, A, id);
  const ev = [];
  for (let i = 0; i < 160; i++) { S.stepMatch(M, bits(0)); ev.push(...M.events.map(e => Object.assign({}, e))); }
  return { M, A, B, ev };
}
test('Esteira de Popa (KCB): os giros puxam até 70 sem cruzar e o coice empurra; os sopros têm sinais opostos (slots 0 e 1, dois lados)', () => {
  for (const slot of [0, 1]) for (const side of [1, -1]) {
    // rumo para o monge (−side): os giros são a favor e o coice é a Virada com Cruzado
    const r = fluidOnce(slot, side, 'KCB', -1, 5);
    const h = hitsOf(r.ev, slot).filter(e => e.mv === 'KCB');
    assert.ok(h.length >= 3, `slot ${slot} lado ${side}: ${h.length} acertos`);
    assert.ok(r.ev.some(e => e.type === 'vntCross' && e.slot === slot), `slot ${slot} lado ${side}: Cruzado no coice`);
    assert.equal(r.A.vntRumo, side, 'termina com o rumo para o rival');
    assert.ok(Math.sign(r.B.x - r.A.x) === side, 'nunca cruza');
    // rumo para o rival: o primeiro giro vira (Cruzado) e o coice vira de novo, já sem Cruzado
    const q = fluidOnce(slot, side, 'KCB', 1, 5);
    assert.equal(q.ev.filter(e => e.type === 'vntCross' && e.slot === slot).length, 1, 'um Cruzado só');
    assert.equal(q.A.vntRumo, side);
  }
});
test('Barlavento (LCB): termina com o rumo para o monge, sem cruzar, nos dois slots e lados', () => {
  for (const slot of [0, 1]) for (const side of [1, -1]) {
    const r = fluidOnce(slot, side, 'LCB', 1, 4);
    const h = hitsOf(r.ev, slot).filter(e => e.mv === 'LCB');
    assert.ok(h.length >= 3, `slot ${slot} lado ${side}: ${h.length}`);
    assert.equal(r.A.vntRumo, -side, `slot ${slot} lado ${side}: rumo para o monge`);
    assert.ok(Math.sign(r.B.x - r.A.x) === side, 'nunca cruza');
  }
  // pullTo só no KCB e no LCB, sempre 70
  for (const id in C.moves) for (const h of C.moves[id].hits || []) {
    if (h.pullTo !== undefined) { assert.ok(id === 'KCB' || id === 'LCB', `pullTo em ${id}`); assert.equal(h.pullTo, 70); }
  }
});

// ---------- combos fluidos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function runFluid(p2, dist, first, forca = 3) {
  const M = S.createMatch({ p1: 'wind', p2, seed: 3, skipIntro: true });
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
  S.stepMatch(M, [0, 0]);
  wind(A, forca, 1);
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let seen = false, n = 0;
  for (let i = 0; i < 230; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
    if (A.mv === FIN[first] && !seen) seen = true;
    if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
  }
  return { seen, n };
}
test('os dez combos fluidos encadeiam 3+ acertos contra storm e tide a 90 e 110', () => {
  const fails = [];
  for (const p2 of ['storm', 'tide']) for (const dist of [90, 110]) for (const first in FIN) {
    const r = runFluid(p2, dist, first);
    if (!r.seen || r.n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + ' acertos' : 'não saiu'}`);
  }
  assert.deepEqual(fails, []);
  for (const first in FIN) {
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]} big 2`);
  }
});
test('combos fluidos: dano nas faixas (leves 110–135, chutes 125–150) e íntegros com Força 12', () => {
  for (const first in FIN) {
    const mv = C.moves[FIN[first]], total = mv.hits.reduce((s, h) => s + h.dmg, 0);
    const [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
    const r = runFluid('storm', 100, first, 12);
    assert.ok(r.seen && r.n >= 3, `${FIN[first]} com Força 12`);
  }
});

// ---------- supremo ----------
function runSuper(forca) {
  const M = match('storm', 200), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  wind(A, forca, 1);
  let cine = false;
  const cineEvs = new Set();
  let counted = 0;
  for (let i = 0; i < 700; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    // o que o contador de dano do HUD soma: 'hit' e 'cineHit' do monge
    for (const e of M.events) if ((e.type === 'hit' || e.type === 'cineHit') && e.slot === 0) counted += e.dmg;
    if (M.cine) { cine = true; for (const e of M.events) if (e.type === 'cinefx') cineEvs.add(e.name); }
    if (cine && !M.cine) break;
  }
  return { cine, cineEvs, dmg: 3000 - B.hp, counted, A, B };
}
test('supremo Cavalo do Vento: 268 de base, +4 por ponto de Força, quatro rajadas e o cavalo; depois rumo para o rival e Força 6', () => {
  const r0 = runSuper(0);
  assert.ok(r0.cine, 'cinemática');
  for (const n of ['vntXFlags', 'vntXSky', 'vntXGust', 'vntXHorse', 'vntXCharge']) assert.ok(r0.cineEvs.has(n), `evento ${n}`);
  assert.equal(r0.dmg, 268);
  const r12 = runSuper(12);
  assert.equal(r12.dmg, 268 + 48);
  assert.equal(r12.counted, r12.dmg, 'o contador do HUD soma o bônus da Força');
  assert.equal(r0.counted, r0.dmg);
  assert.ok(r12.dmg >= 260);
  assert.equal(r12.A.vntForca, 6);
  assert.equal(r12.A.vntRumo, Math.sign(r12.B.x - r12.A.x));
  assert.equal(C.moves.X.hits[0].cine, 'vntLungta');
  assert.equal(S.CHARS.wind.anims['cine.vntLungta'] !== undefined, true);
});

// ---------- rounds, espelho, simetria, determinismo ----------
test('round novo zera o estado: Força 3 e o rumo para o rival', () => {
  const M = S.createMatch({ p1: 'wind', p2: 'storm', seed: 7 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, maxF = 0;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    maxF = Math.max(maxF, A.vntForca || 0);
    if (M.round !== round && M.phase === 'fight') {
      round = M.round;
      assert.equal(A.vntForca, 3);
      assert.equal(A.vntRumo, Math.sign(M.fighters[1].x - A.x) || A.face);
      checked++;
    }
  }
  assert.equal(checked, 1);
  assert.ok(maxF > 3, 'ganhou Força no round 1');
});

test('espelho: cada Vela no dono, o Contravento dos dois se compõe nos projéteis', () => {
  const r = playMatch(S, { p1: 'wind', p2: 'wind', seed: 17 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.vntForca >= 0 && F.vntForca <= 12);
  const M = match('wind', 1200, 'wind'), [A, B] = M.fighters;
  wind(A, 12, 1); wind(B, 12, 1);
  const P = S.spawnProjectile(M, B, A, 'vntGust', {});
  P.vx = -720; P.life = 300; P.y = -400; P.x = 0;
  for (let i = 0; i < 20; i++) { S.stepMatch(M, [0, 0]); A.vntForca = 12; B.vntForca = 12; A.vntIdleT = B.vntIdleT = 0; }
  assert.ok(Math.abs(P.vx + 720 * 0.604 * 0.604) < 1e-6, `composto ${P.vx}`);
});

test('simetria: o mesmo roteiro no slot 0 e no slot 1, dos dois lados, dá a mesma curva de Força e rumo', () => {
  const trace = (slot, side) => {
    const M = S.createMatch({ p1: slot ? 'storm' : 'wind', p2: slot ? 'wind' : 'storm', seed: 3, skipIntro: true });
    const A = M.fighters[slot], B = M.fighters[1 - slot];
    A.x = -110 * side; B.x = 110 * side; A.face = side; B.face = -side;
    S.stepMatch(M, [0, 0]);
    const fwd = side > 0 ? I.RIGHT : I.LEFT, back = side > 0 ? I.LEFT : I.RIGHT;
    const plan = { 0: I.LIGHT, 22: I.LIGHT, 60: I.HEAVY | back, 110: I.KICK, 140: I.KICK | fwd, 200: I.SPECIAL };
    const out = [];
    for (let i = 0; i < 280; i++) {
      const bits = plan[i] || 0;
      S.stepMatch(M, slot ? [0, bits] : [bits, 0]);
      out.push(A.vntForca, A.vntRumo * side, Math.round((A.x * side) * 100), B.hp);
    }
    return out;
  };
  const t00 = trace(0, 1);
  assert.deepEqual(trace(1, 1), t00);
  assert.deepEqual(trace(0, -1), t00);
  assert.deepEqual(trace(1, -1), t00);
});

test('determinismo: a mesma semente dá a mesma partida inteira', () => {
  const tr = (p1, p2, seed) => { const out = []; const r = playMatch(S, { p1, p2, seed, onFrame: M => { for (const F of M.fighters) if (F.vntForca !== undefined) out.push(F.vntForca, F.vntRumo); } }); return { r, out }; };
  const a = tr('wind', 'tide', 23), b = tr('wind', 'tide', 23);
  // cópias no reino do teste: o deepStrictEqual estranha arrays vindos do vm (falha intermitente na suíte inteira)
  assert.equal(a.r.frames, b.r.frames); assert.deepEqual([...a.r.wins], [...b.r.wins]); assert.deepEqual(a.out, b.out);
  const c = tr('koi', 'wind', 29), d = tr('koi', 'wind', 29);
  assert.equal(c.r.frames, d.r.frames); assert.deepEqual(c.out, d.out);
});

// ---------- IA ----------
test('IA usa o Rumo do Vento em lutas reais e termina partidas nos níveis 4 e 8', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: 'wind', p2: ['storm', 'reaper', 'kane'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 9 + k * 11,
      onFrame: M => { for (const e of M.events) { const key = e.type === 'move' && e.slot === 0 ? 'mv:' + e.id : e.type; if (/^(vnt|mv:)/.test(key)) seen[key] = (seen[key] || 0) + 1; } },
    });
  }
  assert.ok(seen.vntGain > 0 && seen.vntTurn > 0, 'somou e virou');
  assert.ok(seen['mv:SN'] > 0 || seen['mv:SF'] > 0, 'especiais');
  assert.ok(seen['mv:SD'] > 0 || seen['mv:SB'] > 0 || seen['mv:HB'] > 0, 'Ancorar, Vela à Ré ou Bordada');
  for (const lv of [4, 8]) {
    const r = playMatch(S, { p1: 'wind', p2: 'storm', seed: 41 + lv, l1: lv, l2: lv });
    assert.equal(r.M.phase, 'matchEnd', `nível ${lv}`);
  }
});

// ---------- auditoria de sons, efeitos e pureza ----------
const MOVE_SRC = ['wind', 'wind-special', 'wind-plus', 'wind-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['wind', 'wind-combo', 'wind-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['wind-rig', 'wind', 'wind-motion', 'wind-extra'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-wind.js');

test('todos os sons, impactos, mvfx, eventos, projéteis e animações referenciados existem', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(vnt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of ['vntFan', 'vntSnap', 'vntGust', 'vntSail', 'vntHeavy', 'vntSweep', 'vntAnchor', 'vntTurn', 'vntCross', 'vntBell', 'vntBand', 'vntCalm', 'vntXFlags', 'vntXGust', 'vntXHorse', 'vntXHit']) {
    assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ausente: ${n}`);
  }
  assert.doesNotMatch(SFX_SRC.replace(/\/\/.*$/gm, ''), /chuva|rain/i);
  for (const n of uniq(MOVE_SRC, /\bfx: '(vnt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\b`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(vnt\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(vnt\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(vnt\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const id of ['vntGust', 'vntGustShort', 'vntGustAir', 'vntFloorGust']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `draw de projétil: ${id}`);
  for (const id of ['vntGust', 'vntGustAir']) assert.match(FX_SRC, new RegExp(`${id}: `), `PROJ_SFX ${id}`);
  // poses e animações de ar e de parado do perfil
  for (const n of ['fid.vntWet', 'fid.vntFan', 'fid.vntBell', 'cine.vntLungta', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
  for (const n of ['vntReady', 'vntGuard', 'vntAlert', 'vntRise', 'vntApex', 'vntFall', 'vntBrake', 'vntLand', 'vntDash', 'vntHop', 'vntAirDash', 'vntAnchor', 'vntBow']) assert.ok(C.lib[n], `pose ${n}`);
  assert.ok(S.CHARS.storm && C.onTick.constructor('return GENERIC_ANIMS')().vntSpun, 'vntSpun no elenco');
  // as peças dos dez combos
  for (const fxd of ['vntKiteLine', 'vntBubble', 'vntBladeTrail', 'vntSheet', 'vntSwirl', 'vntBowWave', 'vntXScene', 'vntXWrap', 'vntXGustLine', 'vntXHorse']) assert.ok(FX_SRC.includes(`FXD.${fxd} =`), `FXD ${fxd}`);
  assert.match(FX_SRC, /Kairos\.grade\(/, 'céu de altitude');
});

test('pureza da simulação: sem Math.random, DOM nem apresentação; nada fora do prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/wind.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const tops = [...src.matchAll(/^(?:function|const|let) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(vnt|VNT)/, `global sem prefixo: ${n}`);
});

test('todos os sons SFX.vnt* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('vnt'));
  assert.ok(names.length >= 16, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.4 }); }
});

// ---------- vista 4.5 e boneco da seleção ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${FINAL_IDS.filter(x => x !== 'wind').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...finalFiles('wind'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, startMove, NP, IS_WRAP, PX, IN, drawFighter, drawShadow,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null, vntRopeSpan, vntSetForca })`, ctx, { filename: 'wind-view.js' });
  K.buildRoster();
  return K;
}
function mockCtx() {
  const check = (...v) => { for (const x of v) assert.ok(Number.isFinite(x), `canvas recebeu valor não finito: ${x}`); };
  const grad = () => ({ addColorStop(o) { check(o); } });
  const target = {
    canvas: { width: 1280, height: 720 }, measureText: () => ({ width: 10 }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 640, f: 520 }), createPattern: () => null,
    createLinearGradient(a, b, c, d) { check(a, b, c, d); return grad(); }, createRadialGradient(a, b, c, d, e, f) { check(a, b, c, d, e, f); return grad(); },
    moveTo(x, y) { check(x, y); }, lineTo(x, y) { check(x, y); }, quadraticCurveTo(...a) { check(...a); }, bezierCurveTo(...a) { check(...a); },
    arc(x, y, r, a0, a1) { check(x, y, r, a0, a1); assert.ok(r >= 0, `raio ${r}`); }, ellipse(x, y, rx, ry, ...o) { check(x, y, rx, ry, ...o); assert.ok(rx >= 0 && ry >= 0, `elipse ${rx} ${ry}`); },
    translate(x, y) { check(x, y); }, rotate(a) { check(a); }, scale(x, y) { check(x, y); }, fillRect(...a) { check(...a); }, rect(...a) { check(...a); },
  };
  return new Proxy(target, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? (() => {}) : undefined), set: (o, k, v) => { o[k] = v; return true; } });
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'sigil']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  assert.ok(ex, `${label}: aparelho`);
  for (const r of [ex.rope, ex.mala]) if (r.ready) for (const q of r.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: corda`);
  for (const k of ['fan', 'forca', 'sail', 'heat']) assert.ok(Number.isFinite(ex[k]), `${label}: ${k}`);
  for (const q of [ex.mast.base, ex.mast.top, ex.mast.ya, ex.mast.yb]) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: mastro`);
  for (const cl of view.cloths || []) if (cl.ready) for (let i = 0; i < cl.x.length; i++) assert.ok(Number.isFinite(cl.x[i]) && Number.isFinite(cl.y[i]), `${label}: pano`);
}

test('vista 4.5: perfil registrado; esqueleto e aparelho finitos numa partida inteira contra a IA; HUD e desenho sem erro', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.wind, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'wind', p2: 'storm', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  const ctx = mockCtx(), L = K.CHARS.wind.look;
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    if (f === 400) M.fighters[0].vntForca = 12;
    if (f === 900) M.fighters[0].vntForca = 0;
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    if (f % 20 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, M.fighters[0], { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      assert.ok(L.hudLabel(M, M.fighters[0]));
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.equal(vs[0].extra.clothResets, 0, 'pano nunca disparou');
});

test('o boneco da seleção (sem F.ib, env.M null) desenha o Monge do Vento em todas as animações de cena', () => {
  const K = viewCtx();
  const F = { char: 'wind', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.vntWet', 'fid.vntFan', 'fid.vntBell']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow && K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
  const L = K.CHARS.wind.look;
  assert.ok(L.hudDraw && L.hudLabel && L.attach);
});

test('caído, o mastro deita paralelo ao chão e o topo fica acima do piso', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'wind', p2: 'storm', seed: 3, skipIntro: true });
  const [F, B] = M.fighters; F.x = -60; B.x = 60;
  const view = K.makeFighterView(F, 0);
  for (let i = 0; i < 10; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); }
  // a Ceifa do Conto derruba (o HD da Tempestade refeita, Cravar a Terra, só empurra)
  assert.ok(K.CHARS.storm.moves.KD.hits.some(h => h.kd), 'o golpe do teste precisa derrubar');
  K.startMove(M, B, 'KD', 0);
  let down = 0, floored = 0;
  for (let i = 0; i < 120; i++) {
    K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
    if (F.st === 'down') floored++;
    if (view.extra.mast.down > 0.95) { down++; const top = Math.min(view.extra.mast.top[1], view.extra.mast.ya[1], view.extra.mast.yb[1]); assert.ok(top >= -60, `deitado: topo em ${top}`); }
  }
  assert.ok(floored > 0, 'ele foi ao chão');
  assert.ok(down > 0, 'deitou');
  const { base, top } = view.extra.mast;
  assert.ok(view.extra.mast.down < 0.5 && base[1] - top[1] > 60, 'de pé de novo, o mastro volta a subir');
});

// cordão e mala nunca esticam: o comprimento do caminho fica perto do nominal nas descidas rápidas (LCU, KCU, JSD)
function viewMatch(K, dist, forca, rumo) {
  const M = K.createMatch({ p1: 'wind', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -dist / 2; B.x = dist / 2;
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const st = (a = 0, b = 0) => { K.stepMatch(M, [a, b]); for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg); vs[0].step(A, M.hitstop > 0); vs[1].step(B, M.hitstop > 0); };
  for (let i = 0; i < 14; i++) st();
  if (forca !== undefined) { A.vntRumo = rumo; A.vntIdleT = 0; K.vntSetForca(M, A, forca, 'teste'); }
  return { M, A, B, v: vs[0], st };
}
test('cordão e mala não esticam (LCU, KCU, JSD): caminho até 1,15 × o comprimento, sem reset', () => {
  const K = viewCtx(), I = K.IN;
  const measure = (label, v, span) => {
    span.rope = Math.max(span.rope, K.vntRopeSpan(v.extra.rope)); span.mala = Math.max(span.mala, K.vntRopeSpan(v.extra.mala));
    span.label = label;
  };
  for (const [fin, first, dir] of [['LCU', I.LIGHT, I.UP], ['KCU', I.KICK, I.UP]]) {
    const { A, v, st } = viewMatch(K, 110), span = { rope: 0, mala: 0 };
    let inFin = false;
    for (let i = 0; i < 240; i++) {
      st(dir | (!inFin && i % 3 === 0 ? first : 0));
      if (A.mv === fin) inFin = true;
      if (inFin && A.mv !== fin) break;
      measure(fin, v, span);
    }
    assert.ok(inFin, `${fin} saiu`);
    assert.ok(span.rope <= 150 * 1.15 && span.mala <= 112 * 1.15, `${fin}: cordão ${span.rope.toFixed(0)}, mala ${span.mala.toFixed(0)}`);
    assert.equal(v.extra.ropeResets, 0, `${fin}: sem reset`);
  }
  const { v, st } = viewMatch(K, 200, 6, 1), span = { rope: 0, mala: 0 };
  st(I.UP); for (let i = 0; i < 12; i++) st(); st(I.SPECIAL | I.DOWN);
  for (let i = 0; i < 60; i++) { st(); measure('JSD', v, span); }
  assert.ok(span.rope <= 150 * 1.15 && span.mala <= 112 * 1.15, `JSD: cordão ${span.rope.toFixed(0)}, mala ${span.mala.toFixed(0)}`);
});

test('o cordão fica do lado do rumo andando, correndo e no dash a favor (o amortecimento não vira arrasto)', () => {
  const K = viewCtx(), I = K.IN;
  const tip = v => { const P = v.extra.rope.pts; return P[P.length - 1][0] - v.S.hip[0]; };
  // andando para o rival com Força 3 e o rumo para o rival: depois de assentar, a ponta sai 60+ u para o lado do rumo
  { const { v, st } = viewMatch(K, 700, 3, 1); for (let i = 0; i < 40; i++) st(I.RIGHT); let lo = 1e9; for (let i = 0; i < 20; i++) { st(I.RIGHT); lo = Math.min(lo, tip(v)); } assert.ok(lo > 60, `andando: ${lo.toFixed(0)}`); }
  // recuando com o rumo às costas (Força 6, rumo −1): a ponta à esquerda
  { const { v, st } = viewMatch(K, 700, 6, -1); for (let i = 0; i < 40; i++) st(I.LEFT); let hi = -1e9; for (let i = 0; i < 20; i++) { st(I.LEFT); hi = Math.max(hi, tip(v)); } assert.ok(hi < -60, `recuando: ${hi.toFixed(0)}`); }
  // dash a favor e corrida com Força 12: nunca para trás do quadril
  { const { v, st } = viewMatch(K, 1100, 12, 1); for (let i = 0; i < 30; i++) st(); st(I.RIGHT); st(); st(I.RIGHT); let lo = 1e9; for (let i = 0; i < 40; i++) { st(I.RIGHT); if (i > 4) lo = Math.min(lo, tip(v)); } assert.ok(lo > 30, `dash e corrida: ${lo.toFixed(0)}`); }
  // a Força sobe e ele dá o dash na hora (a captura da Vela): a ponta passa à frente da verga, do lado do rumo
  { const { v, st } = viewMatch(K, 700, 12, 1); st(I.RIGHT); st(); st(I.RIGHT); for (let i = 0; i < 4; i++) st();
    for (let i = 0; i < 8; i++) { st(); const P = v.extra.rope.pts; assert.ok(P[P.length - 1][0] > v.extra.mast.ya[0], `dash imediato, quadro ${i}: a ponta atrás da verga`); } }
});

for (const id of ['H', 'HU', 'SF', 'SU', 'LC', 'KCB']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'wind', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.wind.moves[id], A = K.CHARS.wind.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) {
          const d = view.tgt[k] - ref[k], w = K.IS_WRAP[k] ? ((d % 360) + 540) % 360 - 180 : k === K.PX.turn ? ((d % 2) + 3) % 2 - 1 : d;
          assert.ok(Math.abs(w) < 1e-6, `${id} f${F.mf}: canal ${k} ${view.tgt[k]} x ${ref[k]}`);
        }
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= Math.min(mv.a, 6), `${id}: ativos (${actives})`);
  });
}
