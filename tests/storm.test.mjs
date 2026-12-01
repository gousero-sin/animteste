// Testes da Lança da Tempestade (porte 4.5; substitui storm-v4, storm-remake e storm-fx). Rival: Koi (fora da obra).
// Identidade e corpo igual ao de antes; cada golpe sai e acerta; CÉU E TERRA (Carga, passo, corrida, freada, ponta
// erguida, regra 1 nos dois slots, espelho, Salto, Descarga Plena, guarda, Terra, Fuga, queda, histerese 67/60, os três
// dados de geometria); os dez combos fluidos; o supremo; round novo; determinismo e a mesma partida espelhada; a IA
// nos níveis 4 e 8; nomes citados; pureza da simulação; sons. A vista 4.5 e o Puppet: tests/storm-vista.test.mjs.
// Rodar: node --test tests/storm.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPorte } from './final-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadPorte('storm');
const I = S.IN;
const C = S.CHARS.storm;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// funções e constantes da simulação (o Function do próprio pacote enxerga o escopo global dele)
const sim = name => C.onTick.constructor(`return ${name}`)();
const lncSet = sim('lncSet'), lncQuemAlto = sim('lncQuemAlto'), lncChama = sim('lncChama');

function match(p2 = 'koi', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'storm', p2, seed: 3, skipIntro: true }, o));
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
const carga = (M, F, v) => { F.lncQ = 0; F.lncViva = 0; lncSet(M, F, v, 'teste'); };
// rival suspenso no ar (sem cair), para golpes aéreos e para a regra 1
const suspende = (B, y, x) => { B.st = 'juggle'; B.stunT = 9999; B.sf = 0; B.grav = 0; B.y = y; B.vy = 0; B.vx = 0; if (x !== undefined) B.x = x; };

test('identidade: motor 4.5, 49 golpes com nome, frases, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Lança da Tempestade'); assert.equal(C.short, 'TEMPESTADE'); assert.equal(C.glyph, '雷');
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem frase`);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.R.weapon, 'spear'); assert.equal(C.R.spearLen, 210); assert.equal(C.R.staffMass, 0.7);
  assert.equal(C.look.accent, '#7b52d6'); assert.equal(C.look.ghost, '#f5d45a'); assert.equal(C.look.tint, '#3f7397');
  assert.equal(C.look.glowRGB, '255,225,110'); assert.equal(C.look.smearRGB, '150,120,255'); assert.equal(C.look.smear, 0);
  assert.equal(C.look.cloth.map(c => c.lnc).join(' '), 'lenco lenco2 saioteB saioteF');
  const rig = read('src/fighters/draw-storm-rig.js');
  assert.match(rig, /LNC_BORLA_N = 5, LNC_BORLA_NOS = 6\b/, 'borla: 5 cordas de 6 nós');
  assert.match(rig, /new PhysRope\(LNC_BORLA_NOS,/); assert.match(rig, /new PhysRope\(LNC_FITA_NOS,/);
  assert.match(rig, /LNC_VERGA_MAX = 14\b/, 'a haste verga até 14');
  assert.doesNotMatch(rig + read('src/fighters/draw-storm.js'), /OrbitSwarm/, 'nada orbita');
  assert.match(read('src/fighters/draw-storm-motion.js'), /defineMotion\('storm', \{/);
  // nenhum projétil arremessado: os dois projéteis do kit são o raio e a Terra
  for (const id in C.moves) assert.ok(!C.moves[id].proj, `${id} lança projétil`);
  for (const id of ['SF', 'SB']) assert.ok(!C.moves[id].inv, `${id} não é invulnerável`);
});

test('corpo e caixa iguais aos de antes (rival padrão de testes alheios): hurtStand, escala, peso, gravidade, queda e vida', () => {
  const antes = read('out/porte45/storm/antes/src/fighters/storm.js');
  const m = /ready: (\{[^}]*\})/.exec(antes);
  const velho = new Function(`return ${m[1]}`)();
  const novo = C.lib.ready;
  assert.equal(novo.hip.join(), velho.hip.join()); assert.equal(novo.ln, velho.ln); assert.equal(novo.hd, velho.hd);
  // a caixa de pé da pose antiga, pelo mesmo rig e pela mesma conta do motor
  const caixa = sim('bodyBox')(sim('solvePose')(sim('poseFromObject')(velho), C.R, 0, 0, 1));
  assert.equal(C.hurtStand.map(v => Math.round(v * 1000) / 1000).join(), caixa.map(v => Math.round(v * 1000) / 1000).join());
  assert.equal(C.hurtStand.map(v => Math.round(v * 10) / 10).join(), '-24,-178.8,53.9,178.8');
  const st = k => Number(new RegExp(`\\b${k}: ([\\d.]+)`).exec(antes)[1]);
  for (const k of ['hp', 'walkF', 'walkB', 'jumpV', 'jump2V', 'jumpX', 'gravity', 'fallMax', 'maxJumps', 'weight']) assert.equal(C.stats[k], st(k), k);
  assert.equal(C.R.s, 1); assert.equal(C.R.hr, 22); assert.equal(C.R.lw, 16); assert.equal(C.R.tw, 18);
  // mudam, com motivo
  assert.equal(C.stats.run, 650); assert.equal(C.stats.dashV, 1040); assert.equal(C.stats.bdashV, 900);
});

test('cada golpe sai e acerta o rival (no chão parado; no ar e nas perseguições, suspenso)', () => {
  const falhas = [];
  for (const id of Object.keys(C.moves)) {
    const mv = C.moves[id];
    if (!mv.hits.length) continue;
    const persegue = mv.air || id === 'LU2' || id === 'KU2';
    let ok = false;
    for (let d = 60; d <= 320 && !ok; d += 20) {
      const M = match('koi', d), [A, B] = M.fighters;
      A.meter = 100;
      if (mv.air) { A.y = -260; A.vy = -200; A.st = 'air'; A.jumps = 1; A.anim = 'fall'; }
      if (persegue) suspende(B, mv.air ? -200 : -120);
      S.startMoveForTest(M, A, id);
      for (let i = 0; i < mv.total + 6 && !ok && !M.cine; i++) {
        if (persegue) { B.y = mv.air ? -200 : -120; B.vy = 0; B.vx = 0; }
        S.stepMatch(M, [0, 0]);
        ok = M.events.some(e => e.type === 'hit' && e.slot === 0);
        assert.ok(Number.isFinite(A.x) && Number.isFinite(A.y), `${id}: posição`);
      }
      ok = ok || !!M.cine;
    }
    if (!ok) falhas.push(id);
  }
  assert.deepEqual(falhas, []);
});

test('números da ficha: dano, preparo/ativo/recuperação e altura dos golpes de corpo e dos especiais', () => {
  const T = { L1: [30, 6, 3, 11, 'high'], L2: [34, 7, 3, 13, 'mid'], H: [76, 15, 4, 21, 'high'], HF: [72, 13, 5, 22, 'mid'], HU: [58, 9, 4, 24, 'mid'], K: [46, 8, 4, 15, 'mid'], KD: [50, 10, 5, 19, 'low'],
    LF: [32, 7, 3, 13, 'mid'], LU: [32, 6, 4, 14, 'high'], LD: [28, 6, 3, 13, 'low'], LB: [34, 5, 5, 14, 'mid'], KF: [52, 10, 6, 20, 'mid'], KU: [50, 8, 5, 22, 'high'], KB: [56, 9, 5, 19, 'mid'],
    LF2: [36, 6, 3, 15, 'mid'], LD2: [32, 6, 3, 15, 'low'], LU2: [38, 7, 4, 19, 'high'], LB2: [36, 8, 4, 17, 'mid'], K2: [44, 8, 4, 17, 'mid'], KF2: [48, 7, 5, 18, 'mid'], KD2: [44, 5, 4, 17, 'low'], KU2: [48, 6, 4, 18, 'high'], KB2: [50, 6, 4, 18, 'mid'],
    SF: [62, 11, 5, 24, 'mid'], SB: [44, 7, 6, 18, 'mid'], HD: [52, 14, 4, 24, 'low'], HB: [58, 13, 6, 18, 'mid'] };
  for (const id in T) {
    const mv = C.moves[id], [dmg, s, a, r, h] = T[id];
    assert.equal([mv.hits[0].dmg, mv.s, mv.a, mv.r, mv.hits[0].h].join(), [dmg, s, a, r, h].join(), id);
  }
  for (const [id, dmg, pouso] of [['JL', 34, 5], ['JK', 44, 6], ['JH', 64, 10], ['JLD', 30, 5], ['JHD', 60, 12], ['JKD', 48, 8]]) { assert.equal(C.moves[id].hits[0].dmg, dmg, id); assert.equal(C.moves[id].landLag, pouso, id); }
  assert.equal(C.moves.H.hits[0].ch.dmg, 108); assert.ok(C.moves.H.hits[0].ch.gbreak);
  assert.equal(C.moves.SN.hits.map(h => h.dmg).join(), '16,16,26'); assert.equal(C.moves.SN.reflect.join(), '4,26');
  assert.equal(C.moves.SD.total, 42); assert.equal(C.moves.SD.cd, 150); assert.equal(C.moves.SD.lncCall, 18); assert.equal(C.moves.JS.lncCall, 12);
  assert.equal(JSON.stringify(C.moves.SU.impulse), '[[8,-1180,460],[26,1300,540]]'); assert.equal(C.moves.SU.landLag, 14);
  assert.equal(C.moves.JSD.landLag, 16); assert.equal(C.moves.JS.landLag, 10);
  assert.ok(C.moves.HU.jc && C.moves.HU.cancel.includes('SD'));
  assert.equal(C.moves.LB2.hits[0].pullTo, 90);
});

// ---------- Céu e Terra: carregar e gastar ----------
test('Carga: o round começa em 20, com a ponta fria; ficar parado não rende nada', () => {
  const M = match(), A = M.fighters[0];
  assert.equal(A.lncQ, 20); assert.equal(A.lncViva, 0);
  steps(M, 120);
  assert.equal(A.lncQ, 20);
});

test('passo deslizado: +1 a cada 8 quadros, para a frente e para trás', () => {
  const M = match('koi', 700), A = M.fighters[0];
  let n = 0;
  const anda = bits => { for (let i = 0; i < 82; i++) { S.stepMatch(M, [bits, 0]); if (A.st === 'walk') n++; } };
  anda(I.RIGHT);
  assert.ok(n >= 80 && A.lncQ === 20 + Math.floor(n / 8), `para a frente: ${A.lncQ} em ${n} quadros`);
  steps(M, 20);
  const q = A.lncQ; n = 0;
  anda(I.LEFT);
  assert.ok(n >= 80 && Math.abs(A.lncQ - q - n / 8) < 1, `para trás: ${A.lncQ - q} em ${n} quadros`);
});

test('correr arrasta a ponta: −1 a cada 4 quadros; a freada custa 6 de uma vez', () => {
  const M = match('koi', 900), A = M.fighters[0];
  carga(M, A, 50);
  let q0 = null, n = 0;
  for (let i = 0; i < 60; i++) {
    S.stepMatch(M, [i === 0 || i === 3 || i > 3 ? I.RIGHT : 0, 0]);
    if (A.st === 'run') { if (q0 === null) q0 = A.lncQ; n++; }
  }
  assert.ok(n >= 24, `correu ${n} quadros`);
  assert.ok(Math.abs((q0 - A.lncQ) - Math.floor(n / 4)) <= 1, `gastou ${q0 - A.lncQ} em ${n} quadros`);
  const q1 = A.lncQ;
  const ev = steps(M, 6);
  assert.ok(ev.some(e => e.type === 'lncFreia'), 'freou');
  assert.equal(A.lncQ, q1 - 6);
});

test('ponta ao céu (lncUp): +1 a cada 2 quadros da janela, teto de 12 por golpe', () => {
  const M = match('koi', 700), A = M.fighters[0];
  steps(M, 45, i => (i === 0 ? I.HEAVY : 0));
  assert.equal(A.lncQ, 23, `malho sem segurar ${A.lncQ}`);   // janela 7..13: 7 quadros
  const M2 = match('koi', 700), A2 = M2.fighters[0];
  let max = 0;
  for (let i = 0; i < 44; i++) { S.stepMatch(M2, [i < 40 ? I.HEAVY : 0, 0]); max = Math.max(max, A2.lncQ); }
  assert.equal(max, 32, `segurando a carga: teto de 12 (${max})`);
  const M3 = match('koi', 700), A3 = M3.fighters[0];
  steps(M3, 40, i => (i === 0 ? I.HEAVY | I.UP : 0));
  assert.equal(A3.lncQ, 26, `Ponta ao Céu, janela 9..20: ${A3.lncQ}`);
});

test('histerese da Ponta Viva: entra com 67, sai abaixo de 60; viva, vaza 1 a cada 20 quadros', () => {
  const M = match('koi', 700), A = M.fighters[0];
  carga(M, A, 66); assert.equal(A.lncViva, 0);
  lncSet(M, A, 67); assert.equal(A.lncViva, 1);
  assert.ok(M.events.some(e => e.type === 'lncAcende'), 'evento ao acender');
  lncSet(M, A, 60); assert.equal(A.lncViva, 1, 'aos 60 ainda está viva');
  lncSet(M, A, 59.9); assert.equal(A.lncViva, 0);
  lncSet(M, A, 66.9); assert.equal(A.lncViva, 0, 'só volta com 67');
  carga(M, A, 80);
  steps(M, 60);
  assert.equal(A.lncQ, 77, `vazou ${80 - A.lncQ} em 60 quadros`);
  carga(M, A, 50); steps(M, 60); assert.equal(A.lncQ, 50, 'fria não vaza');
});

// ---------- regra 1: o raio cai no ponto mais alto ----------
test('Para-raios com o rival no chão: o raio cai na lança (+45 no quadro 18); recarga de 150', () => {
  const M = match('koi', 500), [A, B] = M.fighters;
  const hp = B.hp;
  const ev = steps(M, 17, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.equal(A.lncQ, 20, 'antes do quadro 18');
  ev.push(...steps(M, 3));
  assert.equal(A.lncQ, 65);
  assert.ok(ev.some(e => e.type === 'lncCai' && e.slot === 0 && e.ganho === 45), 'evento');
  assert.equal(B.hp, hp, 'o raio não persegue o rival no chão');
  steps(M, 40);
  const again = steps(M, 10, i => (i === 0 ? I.SPECIAL | I.DOWN : 0));
  assert.ok(!again.some(e => e.type === 'move' && e.id === 'SD'), 'recarga');
});

test('regra 1 pelo passado guardado: rival de pé e a 130 de altura não é o ponto mais alto; a 190, é (limiar 332 − altura)', () => {
  const M = match('koi', 400), [A, B] = M.fighters;
  const alt = -S.CHARS.koi.hurtStand[1];
  const em = y => { B.hist[B.hist.length - 1].y = -y; return lncQuemAlto(M, A, B); };
  assert.equal(em(0), 0); assert.equal(em(130), 0); assert.equal(em(190), 1);
  assert.equal(em(Math.floor(332 - alt) - 1), 0); assert.equal(em(Math.ceil(332 - alt) + 1), 1);
  assert.ok(Math.abs(332 - alt - 158) < 1, `limiar do Koi: ${332 - alt}`);
  // lê o passado, não a posição ao vivo: o resultado não muda com quem pisa primeiro no quadro
  B.y = -400; assert.equal(em(0), 0);
  // o topo dele de ponta erguida: 340, conferido com o esqueleto do quadro da chamada (±20)
  const P = new Float32Array(sim('NP'));
  sim('sampleAnim')(C.anims['mv.SD'], C.moves.SD.lncCall, P);
  const tip = sim('solvePose')(P, C.R, 0, 0, 1).tip;
  assert.ok(Math.abs(-tip[1] - sim('LNC_TOPO')) <= 20, `ponta a ${-tip[1]}`);
  // a decisão não lê o rival ao vivo (estado, invencibilidade): quem está invencível é resolvido pelo próprio raio
  B.hist[B.hist.length - 1].y = -260; B.inv = 5; assert.equal(lncQuemAlto(M, A, B), 1);
  B.inv = 0; B.st = 'juggle'; assert.equal(lncQuemAlto(M, A, B), 1);
});

// a cena da revisão: rival suspenso em malabarismo a 260, o lanceiro chama o céu e o rival aperta ↑ (recuperação no
// ar, invencível) num quadro d. Com a leitura ao vivo, no quadro da chamada o slot 0 errava o raio e o slot 1 ganhava 45
function recupera(slot, d) {
  const M = S.createMatch({ p1: slot ? 'koi' : 'storm', p2: slot ? 'storm' : 'koi', seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = slot ? 200 : -200; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
  S.stepMatch(M, [0, 0]);
  const out = { ceu: 0, cai: 0, rec: -1, raio: 0 };
  for (let i = 0; i < 40; i++) {
    if (i < d) { B.st = 'juggle'; B.anim = 'airHit'; B.y = -260; B.vy = 0; B.vx = 0; B.grav = 0; B.stunT = 0; B.inv = 0; }
    const a = i === 0 ? I.SPECIAL | I.DOWN : 0, b = i === d ? I.UP : 0;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    for (const e of M.events) {
      if (e.type === 'lncCeuDele') out.ceu = 1;
      if (e.type === 'lncCai') out.cai = 1;
      if (e.type === 'recover' && out.rec < 0) out.rec = i;
      if (e.type === 'hit' && e.mv === 'lncRaio') out.raio = e.dmg;
    }
  }
  out.q = A.lncQ; out.hp = B.hp;
  return out;
}
test('regra 1 simétrica: rival que se recupera no ar no quadro da chamada dá o mesmo resultado nos slots 0 e 1', () => {
  for (let d = 8; d <= 30; d++) assert.deepEqual(recupera(0, d), recupera(1, d), `rival aperta ↑ no quadro ${d}`);
  // no próprio quadro da chamada (18): o céu é dele, o raio cai nele invencível e erra (sem +45, sem dano)
  const r = recupera(0, 18);
  assert.equal(r.ceu, 1); assert.equal(r.cai, 0); assert.equal(r.raio, 0); assert.equal(r.q, 20);
});

// o rival pula no mesmo quadro em que ele chama: no quadro 18 é o ponto mais alto e o raio é dele
function pulando(slot) {
  const M = S.createMatch({ p1: slot ? 'koi' : 'storm', p2: slot ? 'storm' : 'koi', seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = slot ? 180 : -180; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
  S.stepMatch(M, [0, 0]);
  const hp = B.hp, ev = [];
  for (let i = 0; i < 60; i++) {
    const a = i === 0 ? I.SPECIAL | I.DOWN : 0, b = i === 0 ? I.UP : 0;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
  }
  const raio = ev.find(e => e.type === 'hit' && e.mv === 'lncRaio');
  return { q: A.lncQ, dano: hp - B.hp, raio: raio ? raio.dmg : 0, ceu: ev.some(e => e.type === 'lncCeuDele'), quica: ev.some(e => e.type === 'groundBounce') };
}
test('rival subindo no pulo: O CÉU É DELE — o raio (78) cai nele, ele quica e a ponta ganha 15; igual nos slots 0 e 1', () => {
  const a = pulando(0), b = pulando(1);
  assert.ok(a.ceu, 'o céu escolheu o rival');
  assert.equal(a.raio, 78); assert.equal(a.q, 35); assert.ok(a.quica, 'quicou no chão');
  assert.deepEqual(a, b);
});

test('espelho: no chão o empate é de quem chamou; no ar, de ponta erguida, o raio cai na lança do outro e a carga vai para ele', () => {
  // os dois chamam no mesmo quadro, no chão: cada um recebe o seu
  const M = S.createMatch({ p1: 'storm', p2: 'storm', seed: 3, skipIntro: true });
  const [A, B] = M.fighters; A.x = -250; B.x = 250; S.stepMatch(M, [0, 0]);
  for (let i = 0; i < 30; i++) S.stepMatch(M, [i === 0 ? I.SPECIAL | I.DOWN : 0, i === 0 ? I.SPECIAL | I.DOWN : 0]);
  assert.equal(A.lncQ, 65); assert.equal(B.lncQ, 65);
  // o outro estava de ponta erguida no quadro anterior e mais alto (no ar): a carga é dele
  const M2 = S.createMatch({ p1: 'storm', p2: 'storm', seed: 3, skipIntro: true });
  const [A2, B2] = M2.fighters; A2.x = -250; B2.x = 250; S.stepMatch(M2, [0, 0]);
  B2.lncErg = M2.frame - 1; B2.hist[B2.hist.length - 1].y = -200;
  assert.equal(lncQuemAlto(M2, A2, B2), 2);
  lncChama(M2, A2, B2, C.moves.SD);
  assert.equal(B2.lncQ, 65); assert.equal(A2.lncQ, 20);
  // o carimbo vale para os dois lados: quem lê depois do outro no quadro usa o carimbo anterior
  B2.lncErgAnt = M2.frame - 1; B2.lncErg = M2.frame;
  assert.equal(lncQuemAlto(M2, A2, B2), 2);
  B2.lncErgAnt = M2.frame - 5; B2.lncErg = M2.frame - 3;
  assert.equal(lncQuemAlto(M2, A2, B2), 1, 'sem a ponta erguida no quadro anterior, vale a altura do corpo');
});

test('Chamada no Alto: para no ar do quadro 8 ao 22, +30 na lança, uma vez por salto', () => {
  const M = match('koi', 600), A = M.fighters[0];
  const ys = [];
  const ev = [];
  for (let i = 0; i < 70; i++) {
    S.stepMatch(M, [i === 0 ? I.UP : i === 12 || i === 44 ? I.SPECIAL : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (A.mv === 'JS' && A.mf >= 9 && A.mf <= 22) ys.push(A.y);
  }
  assert.equal(ev.filter(e => e.type === 'move' && e.id === 'JS').length, 1, 'uma vez por salto');
  assert.ok(ys.length >= 12 && Math.max(...ys) - Math.min(...ys) < 1, `parado no ar (${Math.max(...ys) - Math.min(...ys)})`);
  assert.equal(A.lncQ, 50);
  // de volta ao chão, sai de novo
  steps(M, 40);
  const ev2 = steps(M, 30, i => (i === 0 ? I.UP : i === 12 ? I.SPECIAL : 0));
  assert.ok(ev2.some(e => e.type === 'move' && e.id === 'JS'));
});

// ---------- regra 2: a carga só sai por onde há terra ----------
test('Salto: acerto de ponta com Carga ≥ 25 em rival aterrado gasta 25 (+14 de dano); com menos, a ponta ganha 3', () => {
  const run = q => { const M = match('koi', 200), A = M.fighters[0]; carga(M, A, q); const ev = steps(M, 30, i => (i === 0 ? I.LIGHT : 0)); return { A, h: hits(ev)[0], ev, B: M.fighters[1] }; };
  const frio = run(20);
  assert.equal(frio.h.dmg, 30); assert.equal(frio.A.lncQ, 23);
  const s = run(40);
  assert.equal(s.h.dmg, 44); assert.equal(s.A.lncQ, 15);
  assert.ok(s.ev.some(e => e.type === 'lncSalto'), 'evento');
  // golpe de haste não descarrega nem carrega
  const M = match('koi', 160), A = M.fighters[0]; carga(M, A, 40);
  const ev = steps(M, 60, i => (i === 0 || i === 9 ? I.LIGHT : 0));
  const l2 = hits(ev).find(e => e.mv === 'L2');
  assert.ok(l2 && l2.dmg === 34, 'a Volta da Haste bate seco');
});

test('rival no ar é pássaro no fio: não descarrega nada e a ponta ganha 3', () => {
  const M = match('koi', 200), [A, B] = M.fighters;
  carga(M, A, 90); suspende(B, -40);
  const ev = [];
  for (let i = 0; i < 30; i++) { B.y = -40; B.vy = 0; B.vx = 0; S.stepMatch(M, [i === 0 ? I.LIGHT : 0, 0]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  const h = hits(ev)[0];
  assert.ok(h, 'acertou');
  assert.equal(h.dmg, 30); assert.equal(A.lncQ, 93 - 1, 'ganhou 3 (e vazou 1 nos 30 quadros)');
  assert.ok(!ev.some(e => e.type === 'lncSalto' || e.type === 'lncPlena'));
});

test('Descarga Plena: em Ponta Viva o acerto de ponta gasta tudo (+40% da Carga); uma por combo, a seguinte sai como Salto', () => {
  const M = match('koi', 200), [A, B] = M.fighters;
  carga(M, A, 90);
  const ev = steps(M, 12, i => (i === 0 ? I.LIGHT : 0));
  const h = hits(ev)[0];
  assert.equal(h.dmg, 30 + Math.floor(A.lncQ === 0 ? 90 * 0.4 : 0), `dano ${h.dmg}`);
  assert.equal(h.dmg, 66); assert.equal(A.lncQ, 0); assert.equal(A.lncViva, 0);
  assert.ok(ev.some(e => e.type === 'lncPlena' && e.q === 90), 'evento');
  assert.equal(B.anim, 'lncFrito', 'a reação do rival');
  // no mesmo combo, de novo em Ponta Viva: sai como Salto (+14), não outra Plena
  carga(M, A, 90);
  assert.ok(B.st === 'hitstun' && B.comboHits === 1, 'ainda no combo');
  A.lncMask = 0;                                    // (outro golpe do mesmo combo: a trava de um Salto por golpe já soltou)
  const mod = sim('lncModHit')(M, A, B, C.moves.HF.hits[0], [0, 0], null);
  assert.equal(mod.lncDesc, 1); assert.equal(mod.dmg, 72 + 14);
  // combo novo: Plena de novo
  B.comboHits = 0;
  assert.equal(sim('lncModHit')(M, A, B, C.moves.HF.hits[0], [0, 0], null).lncDesc, 2);
});

test('um Salto por golpe; o modHit não mexe em acerto de cinemática, congelante, de projétil nem em rival no ar', () => {
  const M = match('koi', 200), [A, B] = M.fighters, mod = sim('lncModHit'), h = C.moves.L1.hits[0];
  carga(M, A, 50);
  assert.equal(mod(M, A, B, h, [0, 0], null).lncDesc, 1);
  A.lncMask = 1; assert.equal(mod(M, A, B, h, [0, 0], null), h); A.lncMask = 0;
  assert.equal(mod(M, A, B, Object.assign({}, h, { cine: 'x' }), [0, 0], null).lncDesc, undefined);
  assert.equal(mod(M, A, B, Object.assign({}, h, { freeze: 30 }), [0, 0], null).lncDesc, undefined);
  assert.equal(mod(M, A, B, h, [0, 0], { type: 'lncTerra' }), h);
  B.y = -30; assert.equal(mod(M, A, B, h, [0, 0], null), h); B.y = 0;
  assert.equal(mod(M, A, B, C.moves.L2.hits[0], [0, 0], null), C.moves.L2.hits[0], 'haste');
});

test('guarda aterra: acerto de ponta bloqueado gasta 25 e vira só lasca (+6) e guarda (+10)', () => {
  const M = match('koi', 200), [A, B] = M.fighters;
  carga(M, A, 50);
  steps(M, 20, 0, I.BLOCK);
  const hp = B.hp, st = B.stamina;
  const ev = steps(M, 20, i => (i === 0 ? I.LIGHT : 0), I.BLOCK);
  assert.ok(ev.some(e => e.type === 'block'), 'bloqueou');
  assert.equal(A.lncQ, 25);
  assert.equal(hp - B.hp, 6, 'lasca');
  assert.equal(Math.round(st - B.stamina), C.moves.L1.hits[0].g + 10, 'guarda');
  assert.ok(ev.some(e => e.type === 'lncNaGuarda'));
});

test('Terra: a ponta no chão com Carga ≥ 25 gasta tudo; a onda só acerta quem está no chão e vai até 90 + 2,2 × Carga', () => {
  const run = (q, dist, pula) => {
    const M = match('koi', dist), [A, B] = M.fighters;
    carga(M, A, q);
    const ev = steps(M, 70, i => (i === 0 ? I.HEAVY : 0), i => (pula && i === 14 ? I.UP : 0));
    return { A, B, ev, terra: hits(ev).find(e => e.mv === 'lncTerra') };
  };
  const a = run(80, 420);
  const at = a.ev.find(e => e.type === 'lncAterra');
  assert.ok(at && at.q >= 82 && at.q <= 83, `aterrou com ${at && at.q} (80 + 3 da ponta erguida, menos o vazamento)`);
  assert.equal(a.A.lncQ, 0); assert.ok(a.A.lncAterraT >= 0);
  assert.equal(a.terra.dmg, 12 + Math.floor(at.q * 0.28), `dano ${a.terra.dmg}`);
  assert.equal(a.terra.h, 'mid');
  // pular passa por cima
  const p = run(80, 420, true);
  assert.ok(p.ev.some(e => e.type === 'lncAterra') && !p.terra, 'quem pulou não leva');
  // alcance: nasce na ponta (205 à frente) e corre 90 + 2,2 × 83 = 272; a 620 não chega
  assert.ok(!run(80, 620).terra, 'fora do alcance');
  // com menos de 25, nada
  const f = run(20, 420);
  assert.ok(!f.ev.some(e => e.type === 'lncAterra')); assert.equal(f.A.lncQ, 23);
  assert.equal(sim('LNC_TERRA_BASE') + sim('LNC_TERRA_K') * 25, 145); assert.equal(sim('LNC_TERRA_BASE') + sim('LNC_TERRA_K') * 100, 310);
  assert.ok(S.PROJ.lncTerra.noReflect && S.PROJ.lncRaio.noReflect && S.PROJ.lncRaio.noClash && !S.PROJ.lncTerra.noClash);
});

test('Cravar a Terra: duas ondas (a de trás com 70% do alcance) e +8 de dano; Salto da Vara e Fio de Prumo aterram no pouso', () => {
  const M = match('koi', 300), [A, B] = M.fighters;
  carga(M, A, 60);
  B.x = A.x - 200; B.face = 1;                       // o rival nas costas dele
  A.face = 1;
  const M2 = match('koi', 900), A2 = M2.fighters[0];
  carga(M2, A2, 60);
  const ev2 = steps(M2, 30, i => (i === 0 ? I.HEAVY | I.DOWN : 0));
  assert.equal(ev2.filter(e => e.type === 'proj' && e.ptype === 'lncTerra').length, 2, 'duas ondas');
  const pr = ev2.filter(e => e.type === 'proj' && e.ptype === 'lncTerra');
  assert.ok(pr[0].pvx > 0 && pr[1].pvx < 0, 'uma para cada lado');
  const M4 = match('koi', 900), A4 = M4.fighters[0];
  carga(M4, A4, 60);
  for (let i = 0; i < 16; i++) S.stepMatch(M4, [i === 0 ? I.HEAVY | I.DOWN : 0, 0]);
  const P = M4.projectiles.filter(p => p.type === 'lncTerra');
  assert.equal(P.length, 2);
  assert.ok(Math.abs(P[1].range / P[0].range - 0.7) < 1e-9);
  assert.equal(P[0].hitOverride.dmg, 12 + Math.floor(60 * 0.28) + 8);
  assert.equal(JSON.stringify(C.moves.HD.lncGndO), '{"x":150,"back":0.7,"bonus":8}');
  // pousos
  for (const [bits, id] of [[I.SPECIAL | I.UP, 'SU'], [I.SPECIAL | I.DOWN, 'JSD']]) {
    const M3 = match('koi', 900), A3 = M3.fighters[0];
    carga(M3, A3, 60);
    const ev = id === 'SU' ? steps(M3, 80, i => (i === 0 ? bits : 0)) : steps(M3, 80, i => (i === 0 ? I.UP : i === 14 ? bits : 0));
    assert.ok(ev.some(e => e.type === 'move' && e.id === id), `${id} saiu`);
    assert.ok(ev.some(e => e.type === 'lncAterra'), `${id} aterra no pouso`);
    assert.equal(A3.lncQ, 0, id);
    if (id === 'JSD') assert.equal(ev.filter(e => e.type === 'proj' && e.ptype === 'lncTerra').length, 2, 'para os dois lados');
  }
  void B;
});

test('Fuga: apanhar tira 8; golpe grande em Ponta Viva zera a Carga e soma 6 quadros ao atordoamento; ir ao chão corta pela metade', () => {
  const def = sim('lncOnDefend');
  const M = match('koi', 130), [A, B] = M.fighters;
  carga(M, A, 50);
  def(M, A, B, 'hit', { dmg: 30 });
  assert.equal(A.lncQ, 42);
  def(M, A, B, 'block', { dmg: 30, big: 1 }); assert.equal(A.lncQ, 42, 'bloqueado não tira');
  carga(M, A, 90); A.st = 'hitstun'; A.stunT = 20;
  def(M, A, B, 'hit', { dmg: 60, big: 1 });
  assert.equal(A.lncQ, 0); assert.equal(A.stunT, 26); assert.ok(A.lncFugaT > 0);
  assert.ok(M.events.some(e => e.type === 'lncFuga'));
  // de verdade: o pesado do rival acerta
  const M2 = match('koi', 110), [A2] = M2.fighters;
  carga(M2, A2, 50);
  const ev = steps(M2, 40, 0, i => (i === 0 ? I.HEAVY : 0));
  assert.ok(hits(ev, 1).length > 0, 'apanhou');
  assert.ok(A2.lncQ <= 42, `Carga ${A2.lncQ}`);
  // queda: metade
  const M3 = match('koi', 600), [A3] = M3.fighters;
  carga(M3, A3, 50);
  A3.st = 'juggle'; A3.sf = 0; A3.anim = 'airHit'; A3.y = -80; A3.vy = 0; A3.stunT = 60;
  let caiu = false;
  for (let i = 0; i < 80 && !caiu; i++) { steps(M3, 1); caiu = A3.st === 'down'; }
  steps(M3, 1);
  assert.ok(caiu); assert.equal(A3.lncQ, 25);
});

test('os três dados de geometria batem com o esqueleto compilado: lncTip termina em tip, lncUp acima de −250, lncGnd a menos de 12 do piso', () => {
  const NP = sim('NP'), sampleAnim = sim('sampleAnim'), solvePose = sim('solvePose');
  const skel = (id, f) => { const P = new Float32Array(NP); sampleAnim(C.anims['mv.' + id], f, P); return solvePose(P, C.R, 0, 0, 1); };
  let tips = 0, ups = 0, gnds = 0;
  for (const id in C.moves) {
    const mv = C.moves[id];
    for (const h of mv.hits) {
      if (!h.lncTip) continue;
      tips++;
      assert.ok(h.seg, `${id}: acerto de ponta sem segmento`);
      const linhas = typeof h.seg[0] === 'string' ? [h.seg] : h.seg;
      assert.ok(linhas.some(l => l[l.length - 1] === 'tip'), `${id}: o segmento não termina na ponta`);
    }
    if (mv.lncUp) { ups++; for (let f = mv.lncUp[0]; f <= mv.lncUp[1]; f++) assert.ok(skel(id, f).tip[1] < -250, `${id} q${f}: ponta a ${skel(id, f).tip[1]}`); }
    if (mv.lncGnd) { gnds++; const t = skel(id, mv.lncGnd).tip; assert.ok(Math.abs(t[1]) <= 12, `${id}: ponta a ${t[1]} do piso`); assert.ok(Math.abs(t[0] - mv.lncGndO.x) <= 16, `${id}: x ${t[0]}`); }
  }
  assert.ok(tips >= 20, `${tips} acertos de ponta`); assert.equal(ups, 6); assert.equal(gnds, 3);
  // nos combos fluidos só o último acerto é de ponta
  for (const id of ['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']) {
    const hs = C.moves[id].hits;
    assert.ok(hs.slice(0, -1).every(h => !h.lncTip), `${id}: acerto de ponta antes do fim`);
  }
});

// ---------- combos fluidos ----------
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
function fluid(p2, dist, first, q = 20) {
  const M = match(p2, dist), [A, B] = M.fighters;
  carga(M, A, q);
  const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
  let seen = false, n = 0, x0 = 0, q0 = 0;
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
    S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
    if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); q0 = A.lncQ; }
    if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    assert.ok(Number.isFinite(A.x + A.y + B.x + B.y), `${FIN[first]}: posição`);
  }
  return { seen, n, flipped: Math.sign(B.x - A.x) !== x0, A, q0 };
}
test('os dez combos fluidos encadeiam e conectam todos os acertos contra koi, kane e tide, a 100 e 160; a Troca de Ponta termina do outro lado', () => {
  const fails = [];
  for (const p2 of ['koi', 'kane', 'tide']) for (const dist of [100, 160]) for (const first in FIN) {
    const r = fluid(p2, dist, first), mv = C.moves[FIN[first]];
    if (!r.seen || r.n < mv.hits.length) fails.push(`${p2} ${dist} ${FIN[first]}: ${r.seen ? r.n + '/' + mv.hits.length : 'não saiu'}`);
    else if (first === 'LB' && !r.flipped) fails.push(`${p2} ${dist} LCB: não trocou de lado`);
  }
  assert.deepEqual(fails, []);
  for (const first in FIN) {
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    assert.ok(mv.hits[mv.hits.length - 1].big >= 2, `${FIN[first]}: o último golpe pesa`);
    const total = mv.hits.reduce((a, h) => a + h.dmg, 0), [lo, hi] = first[0] === 'L' ? [110, 135] : [125, 150];
    assert.ok(total >= lo && total <= hi, `${FIN[first]}: ${total}`);
  }
});

test('combo fluido: +4 de Carga por acerto, e só o último pode descarregar', () => {
  // Costura fria: cinco acertos, nenhum descarrega (o último é de ponta, mas a Carga do começo do combo é menor que 25)
  // Costura fria: a Carga de entrada (0 + 3 da Estocada Curta) soma 4 por acerto e não chega a 25: nada descarrega
  const r = fluid('koi', 140, 'L1', 0);
  assert.ok(r.seen && r.n === 5);
  assert.equal(r.q0, 3); assert.equal(r.A.lncQ, 3 + 5 * 4);
  // com 12 de entrada: quatro acertos levam a 31 e o quinto (o único de ponta) descarrega um Salto
  const s = fluid('koi', 140, 'L1', 12);
  assert.equal(s.A.lncQ, 12 + 3 + 4 * 4 - 25);
  // em Ponta Viva a Estocada Curta que abre a sequência já é a Descarga Plena; a Costura inteira devolve 20
  const v = fluid('koi', 140, 'L1', 100);
  assert.ok(v.seen && v.n === 5);
  assert.equal(v.q0, 0); assert.equal(v.A.lncQ, 20);
});

// ---------- supremo ----------
test('supremo: barra cheia, cinemática completa, 270 + um quarto da Carga no golpe final; depois, Carga 0', () => {
  const run = q => {
    const M = match('koi', 240), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000; A.meter = 100; carga(M, A, q);
    let cine = false; const ev = [];
    for (let i = 0; i < 700; i++) { S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]); ev.push(...M.events.map(e => Object.assign({}, e))); if (M.cine) cine = true; if (cine && !M.cine) break; }
    return { cine, dano: 3000 - B.hp, A, B, ev };
  };
  const a = run(0);
  assert.ok(a.cine, 'houve cinemática');
  assert.equal(a.dano, 270);
  assert.equal(a.ev.filter(e => e.type === 'cineHit').map(e => e.dmg).join(','), '30,32,34,54');
  const b = run(100);
  assert.ok(b.dano === 294 || b.dano === 295, `Ponta Viva (vaza 1 no preparo): ${b.dano}`); assert.equal(b.A.lncQ, 0);
  assert.equal(run(60).dano, 285);
  assert.equal(C.moves.X.hits[0].cine, 'lncAlto');
  // o golpe final arremessa para longe dele (a direção sai das posições, nos dois sentidos)
  const fim = a.ev.find(e => e.type === 'cineFinal');
  assert.ok(fim && a.B.x > a.A.x, 'o rival termina à frente dele');
  // a lança no slot 1, virada para a esquerda: o rival voa para a esquerda logo depois do golpe final
  const M1 = S.createMatch({ p1: 'koi', p2: 'storm', seed: 3, skipIntro: true });
  const [K1, L1] = M1.fighters;
  K1.x = -120; L1.x = 120; K1.face = 1; L1.face = -1; K1.hp = K1.hpMax = 3000; L1.meter = 100;
  S.stepMatch(M1, [0, 0]);
  let voo = null;
  for (let i = 0; i < 700 && voo === null; i++) {
    S.stepMatch(M1, [0, i === 0 ? I.SUPER : 0]);
    if (M1.events.some(e => e.type === 'cineFinal')) { S.stepMatch(M1, [0, 0]); voo = K1.vx; }
  }
  assert.ok(voo !== null && voo < -300, `slot 1: o rival sai para a esquerda (${voo})`);
  assert.equal(3000 - K1.hp, 270 + Math.floor(20 / 4), 'slot 1: 270 + um quarto da Carga inicial (20)');
  const M2 = match('koi', 240);
  steps(M2, 40, i => (i === 0 ? I.SUPER : 0));
  assert.ok(!M2.cine, 'sem barra, nada');
});

// ---------- rounds, espelho, determinismo ----------
test('round novo: a Carga volta a 20 e a ponta, fria', () => {
  const M = S.createMatch({ p1: 'storm', p2: 'koi', seed: 4 });
  const A = M.fighters[0];
  const ai = [S.createAI(0, 'aggressive', 7), S.createAI(1, 'aggressive', 8)];
  let round = M.round, checked = 0, mudou = false;
  for (let f = 0; f < 60 * 60 * 6 && M.phase !== 'matchEnd' && checked < 1; f++) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    if (A.lncQ !== undefined && A.lncQ !== 20) mudou = true;
    if (M.round !== round && M.phase === 'fight') { round = M.round; assert.equal(A.lncQ, 20); assert.equal(A.lncViva, 0); assert.equal(A.lncPlenaC, -1); checked++; }
  }
  assert.equal(checked, 1, 'não houve segundo round');
  assert.ok(mudou, 'a Carga andou no primeiro round');
});

test('espelho: lança contra lança, partida inteira, cada um com a sua Carga', () => {
  const r = playMatch(S, { p1: 'storm', p2: 'storm', seed: 13 });
  assert.equal(r.M.phase, 'matchEnd');
  for (const F of r.M.fighters) assert.ok(F.lncQ >= 0 && F.lncQ <= 100);
});

function curva(p1, p2, seed, l) {
  const out = [];
  const r = playMatch(S, { p1, p2, seed, l1: l, l2: l, onFrame: M => { for (const F of M.fighters) if (F.lncQ !== undefined) out.push(F.lncQ, F.lncViva, Math.round(F.x)); } });
  return { r, out };
}
test('determinismo: a mesma semente dá a mesma luta e a mesma curva da Carga, com ele no slot 0 e no slot 1', () => {
  const igual = (x, y, nome) => { let d = -1; for (let i = 0; i < Math.max(x.length, y.length) && d < 0; i++) if (x[i] !== y[i]) d = i; assert.equal(d, -1, `${nome}: diverge no item ${d} (${x[d]} x ${y[d]}) de ${x.length}/${y.length}`); };
  const a = curva('storm', 'koi', 21), b = curva('storm', 'koi', 21);
  assert.equal(a.r.frames, b.r.frames); assert.equal(a.r.wins.join(), b.r.wins.join()); igual(a.out, b.out, 'storm x koi');
  assert.ok(a.out.length > 300 && a.out.some((v, i) => i % 3 === 0 && v !== 20), 'a Carga andou');
  const c = curva('kane', 'storm', 22), d = curva('kane', 'storm', 22);
  assert.equal(c.r.frames, d.r.frames); igual(c.out, d.out, 'kane x storm');
});

// a mesma partida roteirizada jogada dos dois lados: anda, chama o céu, estoca, crava a Terra, apanha — os dois lutadores
// recebem as mesmas entradas espelhadas e a mecânica tem de dar exatamente a mesma coisa no slot 0 e no slot 1
function espelhada(slot) {
  const M = S.createMatch({ p1: slot ? 'koi' : 'storm', p2: slot ? 'storm' : 'koi', seed: 3, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = slot ? 230 : -230; B.x = -A.x; A.face = slot ? -1 : 1; B.face = -A.face;
  S.stepMatch(M, [0, 0]);
  const fwd = slot ? I.LEFT : I.RIGHT, back = slot ? I.RIGHT : I.LEFT, bf = slot ? I.RIGHT : I.LEFT;
  const out = [];
  for (let i = 0; i < 620; i++) {
    let a = 0, b = 0;
    if (i < 60) a = fwd;                                   // passo deslizado
    else if (i === 70) { a = I.SPECIAL | I.DOWN; b = I.UP; }  // chama o céu com o rival pulando
    else if (i > 130 && i < 170) a = back;
    else if (i === 180) a = I.SPECIAL | I.DOWN;            // recarga: não sai
    else if (i === 240) a = I.HEAVY | fwd;                  // estocada longa
    else if (i > 250 && i < 300) b = bf;                   // o rival vem
    else if (i === 300) a = I.LIGHT;
    else if (i === 309) a = I.LIGHT;
    else if (i === 318) a = I.LIGHT;
    else if (i === 400) a = I.HEAVY | I.DOWN;               // crava a Terra
    else if (i === 450) b = I.HEAVY;                        // apanha
    else if (i === 500) a = I.SPECIAL | I.UP;
    else if (i === 560) { a = I.UP; }
    else if (i === 574) a = I.SPECIAL;
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    out.push(A.lncQ, A.lncViva, Math.round((A.x * (slot ? -1 : 1)) * 100) / 100, Math.round(A.y * 100) / 100, A.hp, B.hp, Math.round((B.x * (slot ? -1 : 1)) * 100) / 100);
  }
  return out;
}
test('simetria: a mesma partida espelhada dá a mesma Carga, as mesmas posições e a mesma vida no slot 0 e no slot 1', () => {
  const a = espelhada(0), b = espelhada(1);
  assert.equal(a.length, b.length);
  let dif = -1;
  for (let i = 0; i < a.length && dif < 0; i++) if (a[i] !== b[i]) dif = i;
  assert.equal(dif, -1, dif >= 0 ? `diverge no quadro ${Math.floor(dif / 7)} (campo ${dif % 7}): ${a[dif]} x ${b[dif]}` : '');
  assert.ok(new Set(a.filter((v, i) => i % 7 === 0)).size > 6, 'a Carga variou');
  assert.ok(a[a.length - 2] < S.CHARS.koi.stats.hp, 'o rival apanhou');
});

// ---------- IA ----------
test('IA nível 4 e 8: partida inteira sem travar; chama o céu e descarrega (Terra, Salto ou Plena)', () => {
  for (const l of [4, 8]) {
    let sd = 0, desc = 0, n = 0;
    for (const [foe, seed] of [['koi', 5], ['kane', 12], ['tide', 19]]) {
      let viuSD = false, viuDesc = false;
      const r = playMatch(S, { p1: 'storm', p2: foe, seed, l1: l, l2: l, s1: ['aggressive', 'defensive', 'chaotic'][n % 3], onFrame: M => {
        for (const e of M.events) {
          if (e.slot !== 0) continue;
          if (e.type === 'move' && (e.id === 'SD' || e.id === 'JS')) viuSD = true;
          if (e.type === 'lncAterra' || e.type === 'lncPlena' || e.type === 'lncSalto') viuDesc = true;
        }
        const F = M.fighters[0];
        assert.ok(Number.isFinite(F.x) && Number.isFinite(F.y) && F.lncQ >= 0 && F.lncQ <= 100, `quadro ${M.frame}`);
      } });
      assert.equal(r.M.phase, 'matchEnd', `nível ${l} contra ${foe}`);
      n++; if (viuSD) sd++; if (viuDesc) desc++;
    }
    assert.ok(sd >= 2, `nível ${l}: Para-raios em ${sd}/3`);
    assert.ok(desc >= 2, `nível ${l}: descarga em ${desc}/3`);
  }
  const D = sim('AI_DATA').storm;
  assert.equal(D.plan, 'poke'); assert.equal(D.reflect, 'SN'); assert.equal(D.antiAir.join(), 'SD,HU,LU');
  assert.ok(!JSON.stringify(D.combos).includes('"L1","SD"'), 'a rota velha L1 › SD saiu');
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const MOVE_SRC = ['storm', 'storm-special', 'storm-plus', 'storm-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['storm', 'storm-combo', 'storm-cine'].map(f => read(`src/fx/${f}.js`)).join('\n');
const DRAW_SRC = ['storm-rig', 'storm', 'storm-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-storm.js');
const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];

test('todo som, impacto, efeito de golpe, evento e cinemática citado existe', () => {
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(lnc\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(FX_SRC, /: \['(lnc\w+)', [\d.]+\]/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som de golpe ${n}`);
  for (const n of ['lncEstoca', 'lncHaste', 'lncConto', 'lncSola', 'lncArrasta', 'lncFreio', 'lncVara', 'lncCrava', 'lncChama', 'lncRaio', 'lncSalto', 'lncPlena', 'lncTerra', 'lncZumbe', 'lncFuga', 'lncErica',
    'lncXFisga', 'lncXErgue', 'lncXCeu', 'lncXRaio', 'lncXSolta', 'lncXLinha', 'lncXFim']) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som da ficha ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(lnc\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  const evs = uniq(evLines, /\[\d+, '(lnc\w+)'[\],]/g);
  assert.ok(evs.length >= 30, `${evs.length} efeitos de golpe`);
  for (const n of evs.concat(uniq(MOVE_SRC, /name: '(lnc\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, (?:viva \? )?'(lnc\w+)'/g).concat(['lncApaga'])) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of ['lncXFisga', 'lncXErgue', 'lncXCeu', 'lncXRaio', 'lncXSolta', 'lncXLinha', 'lncXFim']) {
    assert.ok(MOVE_SRC.includes(`'${n}'`), `a cinemática cita ${n}`);
    assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC.slice(FX_SRC.indexOf('Object.assign(Supreme.extra'))), `cinemática ${n}`);
  }
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(lnc\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const n of ['lncRaio', 'lncCoroa', 'lncSalto', 'lncPlena', 'lncSulco', 'lncRastro']) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `peça da ficha ${n}`);
  for (const id of ['lncRaio', 'lncTerra']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  // poses e animações citadas no perfil e nas reações
  const perfil = read('src/fighters/draw-storm-motion.js');
  for (const n of uniq(perfil, /anim: '([\w.]+)'/g).concat(uniq(perfil, /(?:rise|apex|fall|pose): '(\w+)'/g))) assert.ok(C.anims[n] || C.lib[n], `animação/pose ${n}`);
  for (const n of ['lncGuarda', 'lncAlerta', 'lncLinha', 'lncCeu', 'lncCrava', 'lncVara']) assert.ok(C.lib[n], `pose assinatura ${n}`);
  for (const n of ['lncChoque', 'lncFrito', 'lncSusto', 'lncNoAlto']) { assert.ok(S.CHARS.koi.anims[n], `reação do rival ${n}`); assert.ok(C.anims[n]); }
  for (const n of uniq(MOVE_SRC, /playAnim\(\w+, '(\w+)'\)/g).concat(uniq(MOVE_SRC, /, '(lnc[A-Z]\w+|cine\w+|knockdown|airHit|hit\w+|dizzy)'\)/g))) assert.ok(S.CHARS.koi.anims[n], `animação do rival ${n}`);
  for (const [, n] of sim('CINE').lncAlto.vAnim) assert.ok(S.CHARS.koi.anims[n], `animação da vítima ${n}`);
  assert.equal(S.CHARS.koi.anims.lncChoque.hold, 8); assert.equal(S.CHARS.koi.anims.lncFrito.hold, 14);
});

test('sem sobra do kit velho: o prefixo antigo só aparece no bloco de legado em uso', () => {
  const velho = /\b(stm[A-Z]\w*|STM_\w+|SP_LINE|SV_\w+|STV_\w+|stormVault|skyStrike|boltDown|stormShock|stormGust|stormLine|boltBeam|CINE\.thunderSpear)\b/;
  for (const f of ['src/fighters/storm.js', 'src/fighters/draw-storm.js', 'src/fighters/draw-storm-rig.js', 'src/fighters/draw-storm-motion.js', 'src/moves/storm.js', 'src/moves/storm-special.js',
    'src/moves/storm-plus.js', 'src/moves/storm-combos.js', 'src/fx/storm-combo.js', 'src/fx/storm-cine.js', 'src/audio/sfx-storm.js']) {
    const src = read(f).replace(/\/\/.*$/gm, '');
    assert.ok(!velho.test(src), `${f}: ${(velho.exec(src) || [])[0]}`);
    assert.doesNotMatch(src, /'(sp|st)[A-Z]\w+'/, `${f}: pose antiga`);
  }
  const fx = read('src/fx/storm.js'), corte = fx.indexOf('LEGADO EM USO (kit antigo');
  assert.ok(corte > 0, 'bloco de legado marcado');
  assert.ok(!velho.test(fx.slice(0, corte).replace(/\/\/.*$/gm, '')), 'fx/storm.js: sobra fora do bloco de legado');
  assert.match(fx.slice(corte), /FXD\.stmBolt =/); assert.match(fx.slice(corte), /FXD\.stmSky =/);
  assert.ok(S.PROJ.thunderSpear, 'PROJ.thunderSpear (src/fx/supreme.js o usa no carregamento)');
  for (const n of ['skyStrike', 'boltDown', 'stormShock', 'stormGust', 'stormLine', 'boltBeam']) assert.ok(!S.PROJ[n], `PROJ.${n} saiu`);
  assert.ok(!sim('CINE').thunderSpear);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/moves/storm-extra.js') + read('src/fighters/storm.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'view.', 'Sound.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('lnc'));
  assert.ok(names.length >= 23, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 0.5, { pitch: 1.3 }); }
});
