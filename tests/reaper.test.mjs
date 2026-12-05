// Testes do Ceifador de Sangue (porte 4.5; substitui o kit da Sangria). Rivais: tide, koi e kane (fora da obra).
// Identidade e corpo igual ao de antes (é rival padrão de muitos testes alheios); cada golpe sai e acerta; SANGUE NO
// GUME (pagar, recusas e piso, alcance pela face e não através de parede, beber, Farto, derramar, tombo, coalho,
// colher, crescente); os dez combos fluidos; o supremo; round novo; slots 0 e 1 (inclusive na troca de golpes),
// determinismo e a mesma partida espelhada; a IA nos níveis 4 e 8; nomes; pureza; sons. A vista e o desenho:
// tests/reaper-visual.test.mjs.
// Rodar: node --test tests/reaper.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPorte } from './final-harness.mjs';

const S = loadPorte('reaper');
const I = S.IN;
const C = S.CHARS.reaper;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const sim = name => C.onTick.constructor(`return ${name}`)();
const go = sim('go');
const FOES = ['tide', 'koi', 'kane'];

function match(p2 = 'tide', dist = 200, o = {}) {
  const M = S.createMatch(Object.assign({ p1: 'reaper', p2, seed: 3, skipIntro: true }, o));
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
const gume = (F, g) => { F.cefGume = g; F.cefGumeQ = g; F.cefSecoT = 0; };
const suspende = (B, y, x) => { B.st = 'juggle'; B.stunT = 9999; B.sf = 0; B.grav = 0; B.y = y; B.vy = 0; B.vx = 0; if (x !== undefined) B.x = x; };
// passa o hitstop e o quadro seguinte (as contas do contato são aplicadas no onTick seguinte)
const assenta = M => { let k = 0; while (M.hitstop > 0 && k++ < 40) S.stepMatch(M, [0, 0]); S.stepMatch(M, [0, 0]); S.stepMatch(M, [0, 0]); };

// o corpo de antes, medido com o kit antigo (out/porte45/reaper/corpo-antes.json): igualdade exata
const HURT_ANTES = [-31.200000000000003, -177.0013477838169, 70.28639486210164, 177.0013477838169];
const STATS_ANTES = {
  hp: 1000, walkF: 272, walkB: 226, run: 690, dashV: 1100, dashF: 16, dashInv: [2, 9], bdashV: 960, bdashF: 18, bdashInv: [1, 11],
  jumpV: 1350, jump2V: 1150, jumpX: 340, airAccel: 2530, airMax: 375, jumpPre: 4, gravity: 3450, fallMax: 1700, maxJumps: 2, weight: 1,
  airDashes: 1, airDashV: 1060, airDashF: 14, airDashInv: [1, 6], wallJumpX: 650,
};

test('identidade: motor 4.5, 49 golpes com nome, frases, peças físicas e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(C.name, 'Ceifador de Sangue'); assert.equal(C.short, 'CEIFADOR'); assert.equal(C.glyph, '血');
  assert.equal(Object.keys(C.moves).length, 49);
  assert.ok(!C.moves.L3, 'não existe L3');
  for (const id in C.moves) {
    assert.ok(C.moves[id].name, `${id} sem nome`);
    assert.doesNotMatch(C.moves[id].name, /gancho|lua/i, `${id}: nada de gancho nem lua`);
  }
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'HD', 'JS', 'JSD', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, `${id} sem frase`);
  assert.doesNotMatch(C.desc, /motor/i);
  assert.equal(C.R.weapon, 'scythe'); assert.equal(C.rig.spearLen, 168);
  assert.equal(C.look.accent, '#c8102e'); assert.equal(C.look.glowRGB, '255,46,72'); assert.equal(C.look.smearRGB, '190,14,36'); assert.equal(C.look.smear, 0.4);
  assert.equal(C.look.cloth.map(c => c.cef).join(' '), 'manto sobrecapa saia');
  const rig = read('src/fighters/draw-reaper-rig.js');
  assert.match(rig, /CEF_FIOS = 5, CEF_FIO_NOS = 5, CEF_FIO_MAX = 34\b/, 'fios: 5 cordas de 5 nós, até 34');
  assert.match(rig, /CEF_CAPUZ_NOS = 7, CEF_CAPUZ_LEN = 70\b/); assert.match(rig, /CEF_ATAD_NOS = 5\b/); assert.match(rig, /CEF_PEDRA_NOS = 4\b/);
  assert.match(rig, /new VecSpring\(1, CEF_MOLA_HZ/, 'a cabeça da lâmina em mola'); assert.match(rig, /new VecSpring\(5,/, 'superfície líquida em 5 molas');
  assert.doesNotMatch(rig + read('src/fighters/draw-reaper.js'), /OrbitSwarm/, 'nada orbita o Ceifador');
  assert.match(read('src/fighters/draw-reaper-motion.js'), /defineMotion\('reaper', \{/);
  // nenhuma pose de golpe estica membro além do limite (63 no braço, 89 na perna)
  for (const k in C.lib) {
    const p = C.lib[k];
    if (p.hF) assert.ok(Math.hypot(p.hF[0], p.hF[1]) <= 63.01, `${k}: braço`);
    if (p.hip && p.fF) assert.ok(Math.hypot(p.fF[0] - p.hip[0], p.fF[1] - p.hip[1]) <= 89.01, `${k}: perna`);
  }
});

test('corpo e caixas iguais aos de antes (rival padrão): stats, rig, hurtStand e as caixas de juggle, grabbed e frozen', () => {
  // (os objetos vêm de outro contexto: Array.from antes de comparar)
  assert.deepEqual(Array.from(C.hurtStand), HURT_ANTES);
  for (const k in STATS_ANTES) assert.deepEqual(JSON.parse(JSON.stringify(C.stats[k])), STATS_ANTES[k], k);
  assert.deepEqual([C.rig.scale, C.rig.lw, C.rig.tw, C.rig.hr, C.rig.spearLen], [1.04, 14, 15, 21, 168]);
  const r = C.lib.ready;
  assert.deepEqual(JSON.parse(JSON.stringify([r.hip, r.ln, r.hd, r.fF, r.fB])), [[-10, -74], 16, 16, [36, 0], [-40, 0]]);
  const M = match('tide', 460), A = M.fighters[0], q = b => Array.from(b, v => Math.round(v * 1000) / 1000);
  const caixa = st => { A.st = st; return q(S.hurtboxes(A)[0].map((v, i) => (i === 0 ? v - A.x : v))); };
  assert.deepEqual(caixa('juggle'), [-47.84, -166.4, 95.68, 156]);
  assert.deepEqual(caixa('grabbed'), [-47.84, -166.4, 95.68, 156]);
  assert.deepEqual(caixa('frozen'), [-41.6, -197.6, 83.2, 197.6]);
  assert.deepEqual(caixa('idle'), q([HURT_ANTES[0], HURT_ANTES[1], HURT_ANTES[2], HURT_ANTES[3]]));
});

test('cada golpe sai e acerta o rival (no chão parado; no ar e nas perseguições, suspenso)', () => {
  const falhas = [];
  for (const id of Object.keys(C.moves)) {
    const mv = C.moves[id];
    if (!mv.hits.length || (sim('FIN_IDS').has(id))) continue;
    let ok = false;
    for (const p2 of FOES) for (const d of [80, 110, 140, 170, 200, 240]) {
      if (ok) break;
      const M = match(p2, d), [A, B] = M.fighters;
      A.meter = 100; A.hp = 900;
      if (mv.air) { A.y = -170; A.st = 'air'; suspende(B, -120); }
      if (id === 'LU2' || id === 'KU2') suspende(B, -200);
      if (id === 'KD2') suspende(B, -40);
      S.startMoveForTest(M, A, id);
      for (let i = 0; i < mv.total + 4 && !ok; i++) { S.stepMatch(M, [0, 0]); if (M.events.some(e => e.type === 'hit' && e.slot === 0) || M.cine) ok = true; }
    }
    if (!ok) falhas.push(id);
  }
  assert.deepEqual(falhas, []);
});

test('abrir a veia: paga 40 no quadro 8, uma vez; recusa com vida < 200 (EXANGUE) e com gume > 80; piso de 160; interrompido não paga', () => {
  const corre = (hp, g, f) => {
    const M = match('tide', 520), A = M.fighters[0];
    A.hp = hp; gume(A, g);
    S.startMoveForTest(M, A, 'SD');
    const ev = [];
    while (A.st === 'attack' && A.mf < (f || 30)) { S.stepMatch(M, [0, 0]); ev.push(...M.events); if (A.mf === 7) assert.equal(A.hp, hp, 'nada antes do quadro 8'); }
    return { M, A, ev };
  };
  let r = corre(900, 0);
  assert.equal(r.A.hp, 860); assert.equal(Math.round(r.A.cefGume), 40);
  assert.equal(r.ev.filter(e => e.type === 'cefPaga').length, 1, 'um pagamento por golpe');
  r = corre(200, 0);
  assert.equal(r.A.hp, 160, 'piso: a vida nunca fica abaixo de 160');
  r = corre(199, 0);
  assert.equal(r.A.hp, 199); assert.equal(r.A.cefGume, 0); assert.equal(r.ev.filter(e => e.type === 'cefPunho' && e.exangue === 1).length, 1, 'EXANGUE: Punho Cerrado');
  r = corre(900, 81);
  assert.equal(r.A.hp, 900); assert.equal(r.ev.filter(e => e.type === 'cefPunho').length, 1, 'gume cheio');
  // o leque de gotas só sai quando paga
  for (const [hp, sai] of [[900, true], [150, false]]) {
    const M = match('tide', 110), A = M.fighters[0];
    A.hp = hp;
    S.startMoveForTest(M, A, 'SD');
    const ev = steps(M, 20);
    assert.equal(hits(ev).length > 0, sai, `leque com vida ${hp}`);
  }
  // interrompido antes do quadro 8: nada é pago
  const M = match('tide', 520), A = M.fighters[0];
  A.hp = 900;
  S.startMoveForTest(M, A, 'SD');
  steps(M, 4);
  go(A, 'hitstun'); A.stunT = 20; A.mv = null;
  steps(M, 20);
  assert.equal(A.hp, 900); assert.equal(A.cefGume, 0);
});

test('alcance: o golpe de lâmina estica round(0,5 × Gume) pela face; seco não alcança; a lâmina de sangue não passa por parede sólida', () => {
  const acerta = (g, d, foe = 'tide', parede) => {
    const M = match(foe, d), [A, B] = M.fighters;
    gume(A, g);
    // o pilar de jade do rival (parede sólida): já de pé, entre a lâmina seca e o corpo dele
    if (parede) { S.spawnProjectile(M, B, A, 'shnPillar', { x: B.x - 64, warn: 0 }); steps(M, 10); }
    S.startMoveForTest(M, A, 'L1');
    const ev = steps(M, 14);
    return { n: hits(ev).length, M };
  };
  let d0 = -1;
  for (let d = 150; d <= 300; d += 6) if (!acerta(0, d).n && acerta(120, d).n) { d0 = d; break; }
  assert.ok(d0 > 0, 'há distância em que só a lâmina molhada alcança');
  assert.ok(acerta(80, d0 + 6).n || acerta(120, d0 + 6).n, 'mais sangue, mais alcance');
  // de costas para o lado de lá: o alcance é pela face (espelhado)
  const M = match('tide', d0), [A, B] = M.fighters;
  A.x = -A.x; B.x = -B.x; A.face = -1; B.face = 1; gume(A, 120);
  S.startMoveForTest(M, A, 'L1');
  assert.ok(hits(steps(M, 14)).length, 'espelhado');
  // golpe que não é de lâmina não estica
  assert.ok(!C.moves.K.hits[0].cefLam && !C.moves.L2.hits[0].cefLam);
  // a parede (pilar de jade do rival) para a lâmina de sangue: o rival atrás dela não é cortado e a parede não leva dano
  assert.ok(acerta(120, d0, 'tide').n, 'sem a parede, alcança');
  assert.equal(acerta(120, d0, 'tide', true).n, 0, 'não atravessa a parede');
});

test('beber: lâmina com Gume ≥ 20 soma 10% do dano aplicado (14% com ≥ 80, e o Farto +6%); nada abaixo de 20, nada no bloqueio', () => {
  // bloqueia: o rival já está na guarda há 20 quadros (bloqueio, não aparo); apara: aperta a guarda no quadro do corte
  const bebe = (g, defesa) => {
    const M = match('tide', 150), [A, B] = M.fighters;
    if (defesa === 'bloqueia') steps(M, 20, 0, I.BLOCK);
    gume(A, g);
    const hp0 = B.hp;
    S.startMoveForTest(M, A, 'L1');
    const ev = steps(M, 8, 0, defesa ? I.BLOCK : 0);
    assenta(M);
    return { dano: hp0 - B.hp, g: A.cefGume, ev, B };
  };
  // dano do L1 lido do golpe (os +13% de dano aprovados pelo usuário em 05/12/2026 mudaram os números)
  const L1 = C.moves.L1.hits[0].dmg;
  let r = bebe(40);
  assert.equal(r.dano, L1); assert.ok(Math.abs(r.g - (40 + L1 * 0.1)) < 0.15, `10%: ${r.g}`);
  r = bebe(90);
  assert.equal(r.dano, Math.round(L1 * 1.06), 'Farto: +6%'); assert.ok(Math.abs(r.g - (90 + r.dano * 0.14)) < 0.15, `14%: ${r.g}`);
  r = bebe(19);
  assert.ok(Math.abs(r.g - 19) < 0.15, 'abaixo de 20 não bebe');
  r = bebe(40, 'bloqueia');
  assert.equal(r.dano, 0); assert.ok(r.ev.some(e => e.type === 'block')); assert.ok(Math.abs(r.g - 35) < 0.15, `bloqueado: derrama 5 e não bebe (${r.g})`);
  r = bebe(40, 'apara');
  assert.ok(r.ev.some(e => e.type === 'parry')); assert.ok(Math.abs(r.g - 25) < 0.15, `aparado: derrama 15 (${r.g})`);
  // o último corte do combo fluido bebe em dobro
  const M = match('tide', 100), [A, B] = M.fighters;
  gume(A, 40);
  const ev = [];
  for (let i = 0; i < 160; i++) { S.stepMatch(M, [A.mv === 'LC' ? 0 : (i % 3 === 0 ? I.LIGHT : 0), 0]); ev.push(...M.events.map(e => Object.assign({}, e))); }
  const fim = ev.filter(e => e.type === 'cefBebe' && e.fim === 1);
  assert.equal(fim.length, 1, 'um corte final');
  const hitFim = ev.find(e => e.type === 'hit' && e.slot === 0 && e.mv === 'LC' && Math.abs(e.dmg * 0.2 - fim[0].n) < 0.2);
  assert.ok(hitFim, `dobro: ${fim[0].n}`);
});

test('derramar: apanhou −(0,25 × Gume + 0,10 × dano) com mínimo 4; caiu −10; coalho de 300 quadros; projétil também derrama', () => {
  // apanhou
  const M = match('tide', 140), [A, B] = M.fighters;
  gume(A, 60);
  const ev = steps(M, 30, 0, i => (i === 0 ? I.HEAVY : 0));
  const h = hits(ev, 1)[0];
  assert.ok(h, 'o rival acertou');
  assenta(M);
  const espera = 60 - Math.max(4, sim('CEF_DERR_K') * 60 + 0.1 * S.CHARS.tide.moves.H.hits[0].dmg);
  assert.ok(Math.abs(A.cefGume - espera) < 0.6, `derramou: ${A.cefGume} (esperado ${espera})`);
  // mínimo 4
  const M2 = match('tide', 140), A2 = M2.fighters[0];
  gume(A2, 6);
  steps(M2, 20, 0, i => (i === 0 ? I.LIGHT : 0));
  assenta(M2);
  assert.ok(A2.cefGume <= 2.01, `mínimo 4: ${A2.cefGume}`);
  // caiu
  const M3 = match('tide', 400), A3 = M3.fighters[0];
  gume(A3, 50);
  go(A3, 'down'); A3.stunT = 30;
  steps(M3, 2);
  assert.ok(Math.abs(A3.cefGume - 40) < 0.2, `tombo: ${A3.cefGume}`);
  // coalho: 300 quadros sem contato de lâmina e seca 0,05 por quadro
  const M4 = match('tide', 600), A4 = M4.fighters[0];
  gume(A4, 50);
  steps(M4, 300);
  assert.ok(Math.abs(A4.cefGume - 50) < 0.06, 'ainda não coalha');
  steps(M4, 100);
  assert.ok(Math.abs(A4.cefGume - (50 - 0.05 * 100)) < 0.2, `coalho: ${A4.cefGume}`);
});

test('colher: 100% no acerto (o que não cabe fica no gume), 50% bloqueado, nada no vazio; a Poda colhe metade', () => {
  const colhe = (g, hp, golpe = 'SB', d = 200, bloq = false) => {
    const M = match('tide', d), [A, B] = M.fighters;
    gume(A, g); A.hp = hp;
    S.startMoveForTest(M, A, golpe);
    const ev = steps(M, 22, 0, bloq ? I.BLOCK | I.RIGHT : 0);
    assenta(M);
    return { A, B, ev, acertou: hits(ev).length > 0 };
  };
  let r = colhe(60, 800);
  assert.ok(r.acertou);
  const bebeu = C.moves.SB.hits[0].dmg * 0.1;
  assert.ok(Math.abs(r.A.hp - (800 + Math.round(60 + bebeu))) <= 1, `colheu tudo: vida ${r.A.hp}`);
  assert.ok(r.A.cefGume < 0.01, 'gume seco');
  r = colhe(60, 980);
  assert.equal(r.A.hp, 1000); assert.ok(Math.abs(r.A.cefGume - (60 + bebeu - 20)) < 0.2, `sobra no gume: ${r.A.cefGume}`);
  r = colhe(60, 800, 'SB', 200, true);
  assert.ok(!r.acertou);
  assert.ok(Math.abs(r.A.hp - (800 + Math.round(0.5 * (60 - 5)))) <= 1, `bloqueado colhe 50%: ${r.A.hp}`);
  r = colhe(60, 800, 'SB', 700);
  assert.equal(r.A.hp, 800); assert.equal(Math.round(r.A.cefGume), 60, 'no vazio, nada volta');
  r = colhe(60, 800, 'HB', 160);
  assert.ok(r.acertou);
  const bebeuHB = C.moves.HB.hits[0].dmg * 0.1;
  assert.ok(Math.abs(r.A.hp - (800 + Math.round(0.5 * (60 + bebeuHB)))) <= 1, `Poda colhe metade: ${r.A.hp}`);
});

test('crescente: SN e JS com Gume ≥ 30 gastam 30 e soltam o Crescente (34 + Gume/8); abaixo de 30 só cortam; não bebe', () => {
  const M = match('tide', 480), [A, B] = M.fighters;
  gume(A, 50);
  S.startMoveForTest(M, A, 'SN');
  const ev = steps(M, 40);
  const P = ev.find(e => e.type === 'proj' && e.ptype === 'cefCrescente');
  assert.ok(P, 'soltou');
  const h = hits(ev).find(e => e.mv === 'cefCrescente');
  assert.ok(h && h.dmg === 34 + Math.floor(50 / 8), `dano ${h && h.dmg}`);
  assenta(M);
  assert.ok(Math.abs(A.cefGume - 20) < 0.2, `gastou 30 e não bebeu: ${A.cefGume}`);
  const M2 = match('tide', 480), A2 = M2.fighters[0];
  gume(A2, 29);
  S.startMoveForTest(M2, A2, 'SN');
  assert.ok(!steps(M2, 40).some(e => e.type === 'proj'), 'abaixo de 30 não solta');
  // no ar, desce a 40°
  const M3 = match('tide', 480), A3 = M3.fighters[0];
  gume(A3, 40); A3.y = -260; A3.st = 'air';
  S.startMoveForTest(M3, A3, 'JS');
  steps(M3, 10);
  const Q = M3.projectiles.find(p => p.type === 'cefCrescente');
  assert.ok(Q && Q.vy > 0 && Math.abs(Math.atan2(Q.vy, Math.abs(Q.vx)) * 180 / Math.PI - 40) < 1, 'desce a 40°');
});

test('os dez combos fluidos encadeiam contra os três rivais; o último acerto é big 2; todos cortam de lâmina', () => {
  const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
  for (const fin in FIRST) {
    const mv = C.moves[fin];
    assert.ok(mv.multi && mv.cancel.includes('X'), `${fin}: multi e cancela no supremo`);
    assert.equal(mv.hits[mv.hits.length - 1].big, 2, `${fin}: último big 2`);
    assert.ok(mv.hits.some(h => h.cefLam), `${fin}: corte de lâmina`);
    assert.equal(mv.hits.filter(h => h.cefFim).length, 1, `${fin}: um corte final`);
    assert.ok(!mv.hits.some(h => h.cefColhe), `${fin}: não colhe sozinho`);
    for (const foe of FOES) {
      const M = match(foe, 100), [A, B] = M.fighters, [bit, d] = FIRST[fin];
      let hitsFin = 0, seen = false;
      for (let i = 0; i < 220; i++) {
        const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT, dir = d === 'F' ? fwd : d === 'B' ? back : d;
        S.stepMatch(M, [A.mv === fin ? 0 : dir | (i % 3 === 0 ? bit : 0), 0]);
        if (A.mv === fin) { seen = true; hitsFin += M.events.filter(e => e.type === 'hit' && e.slot === 0).length; }
        if (seen && A.mv !== fin && A.st !== 'attack') break;
      }
      assert.ok(seen, `${fin} x ${foe}: saiu`);
      assert.equal(hitsFin, mv.hits.length, `${fin} x ${foe}: todos os acertos`);
    }
  }
});

test('supremo Safra Rubra: 283 do neutro (abertura 23 com os +13%), mais Gume/6 (até 20); colhe o gume; o rival sai voando para longe dele', () => {
  for (const foe of FOES) for (const g of [0, 60, 120]) {
    const M = match(foe, 200), [A, B] = M.fighters;
    A.meter = 100; A.hp = 600; gume(A, g);
    const hp0 = B.hp;
    S.stepMatch(M, [I.SUPER, 0]);
    let k = 0;
    while (!M.cine && k++ < 80) S.stepMatch(M, [0, 0]);
    assert.ok(M.cine && M.cine.id === 'cefSafra', `${foe}: entrou na cinemática`);
    while (M.cine && k++ < 600) S.stepMatch(M, [0, 0]);
    const dano = hp0 - B.hp, bonus = Math.min(20, Math.floor(g / 6));
    assert.ok(dano >= 283 + bonus - 1, `${foe} g${g}: dano ${dano}`);
    assert.ok(A.cefGume < 0.5, `${foe} g${g}: gume seco depois (${A.cefGume})`);
    if (g) assert.ok(A.hp > 600, 'colheu');
    assert.ok(Math.abs(B.x - A.x) > 150, 'o rival foi embora');
  }
});

test('round novo zera o gume; fora da luta o gume é zero', () => {
  const M = match('tide', 300), A = M.fighters[0];
  gume(A, 90);
  M.fighters[1].hp = 1;
  S.startMoveForTest(M, A, 'SN');
  for (let i = 0; i < 400 && M.round === 1; i++) S.stepMatch(M, [0, 0]);
  assert.ok(M.round === 2 || M.phase !== 'fight');
  steps(M, 3);
  assert.equal(A.cefGume, 0);
});

// ---------- simetria ----------
// resultado (golpe, quadro, estado, Gume, vidas, estado do rival) e posição relativa do rival iguais (posição ao centésimo)
function linha(A, B, k) { return { r: [A.mv, A.mf, A.st, Math.round(A.cefGume * 10), A.hp, B.st, B.hp].join(','), x: (B.x - A.x) * k, y: B.y }; }
function corre(slot, foe, dist, bits, n, g = 60) {
  const M = S.createMatch({ p1: slot ? foe : 'reaper', p2: slot ? 'reaper' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot], k = slot ? -1 : 1;
  A.x = -dist / 2 * k; B.x = dist / 2 * k; A.face = k; B.face = -k; A.hp = 700; gume(A, g);
  S.stepMatch(M, [0, 0]);
  const tr = [];
  for (let i = 0; i < n; i++) {
    const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const [a, b] = bits(i, fwd, back, A);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    tr.push(linha(A, B, k));
  }
  return tr;
}
test('simetria: a mesma sequência no slot 0 e no slot 1 dá o mesmo resultado (especiais, combos fluidos e troca de golpes)', () => {
  const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
  const casos = [];
  for (const fin in FIRST) {
    const [bit, d] = FIRST[fin];
    casos.push([fin, 100, (i, f, b, A) => [A.mv === fin ? 0 : (d === 'F' ? f : d === 'B' ? b : d) | (i % 3 === 0 ? bit : 0), 0], 180]);
  }
  for (const [id, bits, dist] of [['SN', I.SPECIAL, 420], ['SF', 'F', 300], ['SD', I.SPECIAL | I.DOWN, 400], ['SU', I.SPECIAL | I.UP, 130], ['SB', 'B', 200], ['HD', I.HEAVY | I.DOWN, 180], ['HB', 'HB', 160]]) {
    casos.push([id, dist, (i, f, b) => [i === 0 ? (bits === 'F' ? I.SPECIAL | f : bits === 'B' ? I.SPECIAL | b : bits === 'HB' ? I.HEAVY | b : bits) : 0, 0], 90]);
  }
  // troca de golpes: os dois acertam no mesmo quadro (o rival bate enquanto ele colhe e enquanto corta molhado)
  casos.push(['troca L1', 120, i => [i === 0 ? I.LIGHT : 0, i === 0 ? I.LIGHT : 0], 60]);
  casos.push(['troca SB', 180, (i, f, b) => [i === 0 ? I.SPECIAL | b : 0, i === 9 ? I.LIGHT : 0], 70]);
  const difs = [];
  for (const [nome, dist, bits, n] of casos) for (const foe of FOES) {
    const a = corre(0, foe, dist, bits, n), b = corre(1, foe, dist, bits, n);
    const i = a.findIndex((x, j) => x.r !== b[j].r || Math.abs(x.x - b[j].x) > 0.01 || Math.abs(x.y - b[j].y) > 0.01);
    if (i >= 0) difs.push(`${nome} x ${foe} q${i}: ${a[i].r} ${a[i].x.toFixed(1)},${a[i].y.toFixed(1)} | ${b[i].r} ${b[i].x.toFixed(1)},${b[i].y.toFixed(1)}`);
  }
  assert.deepEqual(difs, []);
});

test('determinismo: a mesma semente dá a mesma partida; e a partida espelhada (slots trocados) é a mesma, quadro a quadro, do lado de cada um', () => {
  const ia = (M, seed) => { const ai = [S.createAI(0, 'aggressive', seed + 1, 'normal'), S.createAI(1, 'defensive', seed + 2, 'normal')]; return () => [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]; };
  const corre = (seed) => {
    const M = S.createMatch({ p1: 'reaper', p2: 'koi', seed }), f = ia(M, seed), tr = [];
    for (let q = 0; q < 2400 && M.phase !== 'matchEnd'; q++) { S.stepMatch(M, f()); tr.push(M.fighters.map(F => [F.st, F.mv, F.hp, Math.round(F.x * 100), Math.round((F.cefGume || 0) * 100)].join(',')).join('|')); }
    return tr;
  };
  assert.deepEqual(corre(21), corre(21), 'mesma semente, mesma partida');
  // espelho: a CPU do motor não é simétrica entre slots (Koi × Kane diverge no quadro 150), então cada lutador segue um
  // roteiro de entradas próprio, sorteado por semente e relativo à face dele (frente, trás, ↑, ↓ e os botões), igual em
  // qualquer slot; a partida inteira tem de sair igual do lado de cada um
  // o ceifador usa tudo (golpes, sequências, especiais, supremo); o rival só anda, pula, defende e cutuca de leve ou de
  // chute, espaçado (sem sequências): os roteiros dos combos de Koi, Kane e Iara não são exatos entre slots (o LCB deles e
  // o ↓ especial da Iara movem o ceifador no meio do quadro), e isso é do kit deles
  const roteiro = (seed, BOT, n0, n1) => { let r = seed >>> 0; const rnd = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296); const out = [];
    for (let q = 0; q < 4000; q++) { const d = Math.floor(rnd() * 6), b = BOT[Math.floor(rnd() * BOT.length)], n = n0 + Math.floor(rnd() * n1); for (let k = 0; k < n; k++) out.push([d, k === 0 ? b : (b === I.BLOCK ? b : 0)]); } return out; };
  const BOT_CEF = [I.LIGHT, I.KICK, I.HEAVY, I.SPECIAL, I.BLOCK, I.SUPER, 0, 0], BOT_RIVAL = [I.LIGHT, I.KICK, I.BLOCK, 0, 0, 0];
  const bits = (F, [d, b]) => (d === 1 ? (F.face > 0 ? I.RIGHT : I.LEFT) : d === 2 ? (F.face > 0 ? I.LEFT : I.RIGHT) : d === 3 ? I.UP : d === 4 ? I.DOWN : 0) | b;
  const espelho = (slotCef, foe) => {
    const M = S.createMatch({ p1: slotCef ? foe : 'reaper', p2: slotCef ? 'reaper' : foe, seed: 33, skipIntro: true });
    const A = M.fighters[slotCef], B = M.fighters[1 - slotCef], k = slotCef ? -1 : 1, ra = roteiro(7, BOT_CEF, 2, 10), rb = roteiro(91, BOT_RIVAL, 24, 20), tr = [];
    A.meter = B.meter = 100;
    for (let q = 0; q < 3600 && M.phase !== 'matchEnd'; q++) {
      const a = bits(A, ra[q]), b = bits(B, rb[q]);
      S.stepMatch(M, slotCef ? [b, a] : [a, b]);
      tr.push([A.st, A.mv, A.hp, Math.round(A.cefGume * 100), B.st, B.mv, B.hp, Math.round(A.x * k * 100), Math.round(B.x * k * 100), Math.round(A.y * 100), Math.round(B.y * 100)].join(','));
    }
    return { tr, w: M.winner === slotCef ? 'ceifador' : M.winner < 0 ? '-' : 'rival' };
  };
  for (const foe of ['koi', 'kane', 'tide']) {
    const x = espelho(0, foe), y = espelho(1, foe), i = x.tr.findIndex((r, j) => r !== y.tr[j]);
    assert.equal(i, -1, `${foe}: espelho diverge no quadro ${i}: ${x.tr[i]} | ${y.tr[i]}`);
    assert.equal(x.tr.length, y.tr.length); assert.equal(x.w, y.w);
  }
});

test('IA nos níveis 4 e 8: partida inteira sem travar, e ela abre a veia', () => {
  for (const lv of [4, 8]) {
    let pagou = 0;
    for (const foe of FOES) {
      const M = S.createMatch({ p1: 'reaper', p2: foe, seed: 40 + lv });
      const ai = [S.createAI(0, 'aggressive', 3, lv), S.createAI(1, 'chaotic', 4, lv)];
      let f = 0, pg = 0;
      while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) { S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]); f++; if (M.events.some(e => e.type === 'cefPaga')) pg++; }
      assert.equal(M.phase, 'matchEnd', `nível ${lv} x ${foe}: terminou`);
      if (pg) pagou++;
    }
    assert.ok(pagou >= 2, `nível ${lv}: pagou em ${pagou} de 3`);
  }
});

test('pureza: a simulação não sorteia, não lê relógio nem apresentação; sem sobra do kit antigo', () => {
  for (const f of ['src/fighters/reaper.js', 'src/moves/reaper.js', 'src/moves/reaper-special.js', 'src/moves/reaper-plus.js', 'src/moves/reaper-combos.js']) {
    const s = read(f);
    assert.doesNotMatch(s, /Math\.random|Date\.now|performance\.|Kairos|Effects\.|Sound\.|view\.|Camera\./, f);
    assert.doesNotMatch(s, /\b(cf[A-Z]\w*|CF_[A-Z_]+)\b/, `${f}: prefixo antigo`);
  }
});

test('sons e efeitos citados existem', () => {
  const sfx = read('src/audio/sfx-reaper.js'), fx = read('src/fx/reaper.js') + read('src/fx/reaper-combo.js') + read('src/fx/reaper-cine.js');
  const sons = new Set([...sfx.matchAll(/^\s{2}(cef\w+)\(X, t, g/gm)].map(m => m[1]));
  const fxs = new Set([...fx.matchAll(/^\s{2}(cef\w+)(?:: \(|\(F|\(e)/gm)].map(m => m[1]).concat([...fx.matchAll(/FXD\.(cef\w+)/g)].map(m => m[1])));
  for (const id in C.moves) {
    const mv = C.moves[id];
    for (const h of mv.hits) {
      if (h.sfx) assert.ok(sons.has(h.sfx), `${id}: som ${h.sfx}`);
      if (h.fx) assert.ok(fxs.has(h.fx) || h.fx === 'cefXHit', `${id}: efeito ${h.fx}`);
    }
    for (const e of mv.ev || []) assert.ok(fxs.has(e[1]), `${id}: evento ${e[1]}`);
  }
  for (const s of ['cefCorte', 'cefCorteGrande', 'cefSilvo', 'cefPisa', 'cefVeia', 'cefBebe', 'cefDerrama', 'cefColhe', 'cefCoalha', 'cefCrescente', 'cefPoda', 'cefTerra', 'cefCal', 'cefPalha', 'cefAmolar', 'cefExangue', 'cefXVeia', 'cefXSeara', 'cefXEito', 'cefXFeixe', 'cefXCorte']) assert.ok(sons.has(s), s);
});
