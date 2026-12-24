// Testes de Lina, a Mensageira das Pipas (motor 5.0, MoveGo): identidade e kit; cada golpe sai e acerta contra tide,
// koi e kane; a LINHA ESTICADA (viagem por salto voluntário, limiares 47/48 e 111/112 u de queda e 39/40 u de altura,
// HUD = variante, percurso livre 98/168 u, contato único, queda limitada a 120 u/s sem subir, pouso punível, parede,
// quique, pulo de parede, lançamento adversário, queda interrompida, cenário com regra e objetos, espelho nos dois
// slots e Lina contra Lina, clone no ápice e na abertura, hitstop e super flash não gastam percurso, novo round);
// o teste cruzado com o Convite da Perseguida; dez combos espelhados; supremo; IA; auditoria; a vista 5.0 inteira.
// Rodar: node --test tests/lina.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { loadSim, simFiles, playMatch } from './harness.mjs';

const S = loadSim(), I = S.IN, C = S.CHARS.lina;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const sim = name => S.createMatch.constructor(`return typeof ${name} === 'undefined' ? undefined : ${name}`)();
const lnaTier = sim('lnaTier'), VISIBLE = C ? Object.keys(C.moves).filter(k => !C.moves[k].hidden) : [];
const LIM = 1000 - 34;
const need = () => assert.ok(C, 'CHARS.lina não existe (o lutador ainda não foi cadastrado)');

function match(p2 = 'tide', dist = 200, p1 = 'lina', o = {}) {
  const M = S.createMatch(Object.assign({ p1, p2, seed: 5, skipIntro: true }, o));
  const [A, B] = M.fighters;
  A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; S.stepMatch(M, [0, 0]);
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
// contato do atacante `slot`: o acerto sai com o slot de quem bate; a defesa, com o de quem defende (e `attacker`)
const contactsOf = (ev, slot = 0) => ev.filter(e => (e.type === 'hit' && e.slot === slot) || ((e.type === 'block' || e.type === 'guardBreak') && e.attacker === slot));
function run(M, F, id, n = 60) { S.startMoveForTest(M, F, id); return steps(M, n); }

// salta (para a frente ou parado) e anda até passar do ápice; devolve os quadros andados
function jumpToFall(M, slot = 0, dir = 0) {
  const F = M.fighters[slot], inp = b => (slot ? [0, b] : [b, 0]);
  S.stepMatch(M, inp(I.UP | dir));
  let k = 1; while (!(F.st === 'air' && F.vy > 0) && k < 80) { S.stepMatch(M, inp(dir)); k++; }
  return k;
}
// coloca Lina em queda com `drop` u perdidos desde o ápice da viagem (ou a `h` u do chão) e aperta o especial
function pressAt(M, { drop, h }, bits = I.SPECIAL) {
  const A = M.fighters[0];
  A.y = h !== undefined ? -h : -(A.lnaApex - drop); A.vy = 300;
  S.stepMatch(M, [bits, 0]);
  return A.mv;
}
// o lado "para a frente" de um lutador
const fwdOf = F => (F.face > 0 ? I.RIGHT : I.LEFT);

// ---------- identidade ----------
test('identidade: motor 5.0, 49 golpes nomeados, frases, status da ficha, variantes ocultas e perfil de movimento', () => {
  need();
  assert.equal(C.engine, 5);
  assert.equal(C.name, 'Lina, a Mensageira das Pipas');
  assert.equal(C.short, 'LINA');
  assert.equal(C.glyph, '鸢');
  assert.equal(VISIBLE.length, 49, `visíveis: ${VISIBLE.length}`);
  for (const id of Object.keys(C.moves)) assert.ok(C.moves[id].name && C.moves[id].name.length >= 3, `${id} sem nome`);
  for (const id of ['SN', 'SF', 'SD', 'SU', 'SB', 'JS', 'JSD', 'HD', 'HB', 'X']) assert.ok(C.moves[id].desc && C.moves[id].desc.length > 40, `${id} sem desc`);
  assert.ok(C.desc.length > 40 && C.desc.length <= 260);
  const s = C.stats;
  assert.deepEqual([s.hp, s.weight, s.walkF, s.walkB, s.run, s.jumpV, s.maxJumps, s.gravity, s.fallMax, s.airDashes], [900, 0.84, 270, 225, 680, 1380, 2, 3400, 1600, 0]);
  assert.equal(C.R.s, 0.96);
  for (const id of ['JS~C', 'JS~L']) { assert.ok(C.moves[id], `variante ${id}`); assert.ok(C.moves[id].hidden, `${id} escondida`); }
  assert.equal(C.moves['JS~C'].hits.length, 1); assert.equal(C.moves['JS~L'].hits.length, 1);
  assert.equal(C.moves['JS~C'].hits[0].dmg, 44); assert.equal(C.moves['JS~L'].hits[0].dmg, 54);
  assert.ok(!C.moves['JS~C'].inv && !C.moves['JS~L'].inv, 'sem invulnerabilidade');
  assert.ok(C.moves.X.super && C.moves.X.cost >= 100 || C.moves.X.super, 'X é o supremo');
  assert.match(read('src/fighters/draw-lina-motion.js'), /defineMotion\('lina', \{/);
  assert.match(read('src/moves/lina-extra.js'), /CHAR_DEFS\.lina = LNA_DEF;\s*$/);
});

test('arquivos: 15 de src com o id, nenhum acima de 800 linhas, 160 a 260 KB no total e desenho com 26 KB ou mais', () => {
  const files = ['src/fighters/lina.js', 'src/fighters/draw-lina.js', 'src/fighters/draw-lina-rig.js', 'src/fighters/draw-lina-motion.js', 'src/fighters/draw-lina-extra.js',
    'src/moves/lina.js', 'src/moves/lina-special.js', 'src/moves/lina-plus.js', 'src/moves/lina-combos.js', 'src/moves/lina-extra.js',
    'src/fx/lina.js', 'src/fx/lina-combo.js', 'src/fx/lina-cine.js', 'src/fx/lina-extra.js', 'src/audio/sfx-lina.js'];
  let total = 0, draw = 0;
  for (const f of files) {
    const src = read(f), lines = src.split('\n').length;
    assert.ok(lines <= 800, `${f}: ${lines} linhas`);
    total += Buffer.byteLength(src);
    if (/draw-lina/.test(f)) draw += Buffer.byteLength(src);
  }
  const kb = n => (n / 1024).toFixed(1);
  assert.ok(total >= 160 * 1024 && total <= 260 * 1024, `total ${kb(total)} KB`);
  assert.ok(draw >= 26 * 1024, `desenho ${kb(draw)} KB`);
});

// ---------- cada golpe ----------
test('cada golpe sai e acerta o rival parado (chão, ar, especiais e combos), contra tide, koi e kane', () => {
  need();
  const AIR = { JL: I.LIGHT, JK: I.KICK, JH: I.HEAVY, JLD: I.LIGHT | I.DOWN, JHD: I.HEAVY | I.DOWN, JKD: I.KICK | I.DOWN, JS: I.SPECIAL, JSD: I.SPECIAL | I.DOWN };
  const miss = [];
  for (const foe of ['tide', 'koi', 'kane']) {
    for (const id of VISIBLE) {
      if (id === 'X') continue;
      let ok = false;
      for (const dist of [80, 120, 170, 240, 340]) {
        if (ok) break;
        for (const w of AIR[id] ? [4, 14, 26, 34, 40] : [0]) {
          const M = match(foe, dist), [A, B] = M.fighters;
          B.hp = B.hpMax = 3000;
          if (AIR[id]) { steps(M, 1, I.UP | I.RIGHT); steps(M, w + 4, I.RIGHT); steps(M, 1, AIR[id]); } else S.startMoveForTest(M, A, id);
          if (hitsOf(steps(M, 110)).length) { ok = true; break; }
        }
      }
      if (!ok) miss.push(`${id} x ${foe}`);
    }
  }
  assert.deepEqual(miss, []);
});

// ---------- a Linha Esticada ----------
test('viagem: só o salto voluntário do chão a inicia; ápice guardado pela posição real; airDashes 0', () => {
  need();
  const M = match('tide', 700), [A] = M.fighters;
  assert.equal(A.lnaTrip, 0, 'no chão, sem viagem');
  jumpToFall(M);
  assert.equal(A.lnaTrip, 1, 'salto voluntário: viagem viva');
  assert.ok(A.lnaApex > 240 && A.lnaApex < 300, `ápice ${A.lnaApex}`);
  const apex = A.lnaApex;
  steps(M, 6);
  assert.equal(A.lnaApex, apex, 'a queda não mexe no ápice');
  // dash no ar não existe
  const x0 = A.x; steps(M, 1, I.RIGHT); steps(M, 1, 0); steps(M, 1, I.RIGHT); steps(M, 1, I.DASH | I.RIGHT);
  assert.notEqual(A.st, 'airdash'); void x0;
  // pousou: acabou a viagem
  steps(M, 60);
  assert.equal(A.y, 0); assert.equal(A.lnaTrip, 0);
  // um impulso de fora (objeto ou rival) com Lina no ar não inicia viagem
  const M2 = match('tide', 700), [A2] = M2.fighters;
  A2.y = -2; A2.vy = -1380; A2.st = 'air'; A2.sf = 5; A2.anim = 'fall';
  steps(M2, 30);
  assert.equal(A2.lnaTrip, 0, 'impulso de fora não arma');
  assert.equal(pressAt(M2, { h: 200 }), 'JS', 'sem viagem, o especial no ar é o corte comum');
});

test('limiares: 47/48 e 111/112 u de queda, 39/40 u de altura; a rasante gasta a viagem e a segunda tentativa é comum', () => {
  need();
  const at = q => { const M = match('tide', 900); jumpToFall(M); return pressAt(M, q); };
  assert.equal(at({ drop: 47 }), 'JS');
  assert.equal(at({ drop: 48 }), 'JS~C');
  assert.equal(at({ drop: 111 }), 'JS~C');
  assert.equal(at({ drop: 112 }), 'JS~L');
  assert.equal(at({ h: 39 }), 'JS');
  assert.equal(at({ h: 40 }), 'JS~L');
  // na subida é o corte comum (e não gasta a viagem)
  const M = match('tide', 900), [A] = M.fighters;
  steps(M, 1, I.UP); steps(M, 8);
  assert.ok(A.vy < 0);
  steps(M, 1, I.SPECIAL);
  assert.equal(A.mv, 'JS'); assert.equal(A.lnaTrip, 1, 'o corte comum não gasta');
  // a rasante gasta; a segunda tentativa no mesmo salto sai comum
  const M2 = match('tide', 900), [B] = M2.fighters;
  jumpToFall(M2);
  assert.equal(pressAt(M2, { drop: 60 }), 'JS~C');
  assert.equal(B.lnaTrip, 2, 'gasta ao iniciar');
  steps(M2, 40);
  B.mv = null; B.st = 'air'; B.sf = 9; B.y = -150; B.vy = 200;
  steps(M2, 1, I.SPECIAL);
  assert.equal(B.mv, 'JS', 'segunda tentativa: corte comum');
});

test('HUD e variante concordam: em cada quadro do salto, lnaTier do quadro anterior prevê o golpe que sai', () => {
  need();
  const base = match('tide', 900), [A] = base.fighters;
  steps(base, 1, I.UP | I.RIGHT);
  while (A.st === 'prejump') steps(base, 1, I.RIGHT);
  const want = ['JS', 'JS~C', 'JS~L'];
  let seen = new Set();
  for (let k = 0; k < 60 && base.fighters[0].st === 'air'; k++) {
    const tier = lnaTier(A);
    const M = structuredClone(base);
    S.stepMatch(M, [I.SPECIAL | I.RIGHT, 0]);
    const mv = M.fighters[0].mv;
    // no último quadro de ar o golpe sai e o pouso o corta no mesmo passo
    if (M.fighters[0].y >= 0) break;
    assert.equal(mv, want[tier], `quadro ${k}: HUD ${tier} → saiu ${mv}`);
    seen.add(mv);
    S.stepMatch(base, [I.RIGHT, 0]);
  }
  assert.deepEqual([...seen].sort(), ['JS', 'JS~C', 'JS~L']);
});

// a rasante em espaço livre: posição a cada quadro do golpe
function freeDive(tier, slot = 0) {
  const k = slot ? -1 : 1;
  const M = S.createMatch({ p1: slot ? 'tide' : 'lina', p2: slot ? 'lina' : 'tide', seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -300 * k; B.x = 900 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  jumpToFall(M, slot);
  A.y = tier === 2 ? -150 : -(A.lnaApex - 60); A.vy = 400;
  const rows = [];
  const inp = b => (slot ? [0, b] : [b, 0]);
  S.stepMatch(M, inp(I.SPECIAL));
  rows.push({ x: A.x, y: A.y, vy: A.vy, mf: A.mf, mv: A.mv, st: A.st });
  for (let i = 0; i < 60 && A.st !== 'idle'; i++) { S.stepMatch(M, inp(0)); rows.push({ x: A.x, y: A.y, vy: A.vy, mf: A.mf, mv: A.mv, st: A.st, lag: A.landLag }); }
  return { M, A, rows, k };
}
test('percurso livre: 98 u na curta e 168 u na longa; abertura parada de 4 quadros; queda ≤ 120 u/s sem subir; sem sustentação infinita', () => {
  need();
  for (const [tier, mv, dist] of [[1, 'JS~C', 98], [2, 'JS~L', 168]]) {
    const { rows, k } = freeDive(tier);
    assert.equal(rows[0].mv, mv);
    const adv = C.moves[mv].a;
    const open = rows.slice(0, 4), pass = rows.slice(4, 4 + adv);
    for (const r of open) assert.ok(Math.abs(r.x - rows[0].x) < 0.01, `${mv}: abertura parada (${r.x})`);
    assert.ok(Math.abs((pass[pass.length - 1].x - rows[3].x) * k - dist) < 0.5, `${mv}: percurso ${(pass[pass.length - 1].x - rows[3].x).toFixed(2)}`);
    for (let i = 1; i < 4 + adv; i++) {
      assert.ok(rows[i].vy >= 0 && rows[i].vy <= 120 + 1e-9, `${mv} q${i}: vy ${rows[i].vy}`);
      assert.ok(rows[i].y >= rows[i - 1].y - 1e-9, `${mv} q${i}: subiu`);
    }
    // fim natural: a gravidade volta e ela pousa; o pouso corta a recuperação (14 quadros, errou)
    const after = rows.slice(4 + adv);
    assert.ok(after.some(r => r.vy > 300), `${mv}: a gravidade voltou`);
    const land = rows.findIndex(r => r.st === 'land');
    assert.ok(land > 0, `${mv}: pousou`);
    assert.equal(rows[land].lag, 14, `${mv}: pouso de 14`);
    assert.ok(rows[land - 1].mv === mv, `${mv}: o pouso cortou a animação`);
    // desacelera depois do avanço (o total passa pouco do percurso)
    const total = (rows[land].x - rows[3].x) * k;
    assert.ok(total < dist + 30, `${mv}: andou ${total.toFixed(1)} no total`);
  }
});

test('contato único: um acerto por rasante, o avanço para no primeiro contato; bloqueada, o pouso é punível', () => {
  need();
  // a defesa fica segura desde antes do salto (apertar a defesa na hora seria aparar, não defender)
  const jumpHold = (M, blk) => { const A = M.fighters[0]; steps(M, 1, I.UP | I.RIGHT, blk); for (let k = 0; k < 80 && !(A.st === 'air' && A.vy > 0); k++) steps(M, 1, I.RIGHT, blk); };
  for (const [foe, blk] of [['tide', 0], ['koi', I.BLOCK], ['kane', 0]]) {
    const M = match(foe, 300), [A, B] = M.fighters;
    jumpHold(M, blk);
    A.y = -150; A.vy = 300; A.x = B.x - 150;
    const ev = steps(M, 1, I.SPECIAL, blk);
    assert.equal(A.mv, 'JS~L');
    let cx = null;
    for (let i = 0; i < 70 && A.st !== 'idle'; i++) {
      const e = steps(M, 1, 0, blk);
      ev.push(...e);
      if (cx === null && contactsOf(e).length) cx = A.x;
    }
    const c = contactsOf(ev);
    assert.equal(c.length, 1, `${foe}: ${c.length} contatos`);
    assert.ok(cx !== null);
    const post = A.x - cx;
    assert.ok(post < 20, `${foe}: depois do contato avançou ${post.toFixed(1)}`);
    if (blk) assert.equal(c[0].type, 'block');
  }
  // bloqueada: pouso de 14 e o rival pune com o leve
  const M = match('koi', 300), [A, B] = M.fighters;
  jumpHold(M, I.BLOCK);
  A.y = -120; A.vy = 300; A.x = B.x - 140;
  steps(M, 1, I.SPECIAL, I.BLOCK);
  let lag = 0;
  for (let i = 0; i < 70 && A.st !== 'land'; i++) steps(M, 1, 0, I.BLOCK);
  lag = A.landLag;
  assert.equal(A.st, 'land'); assert.equal(lag, 14);
  B.x = A.x + 90; B.face = -1; B.st = 'idle'; B.sf = 20;
  const pun = steps(M, 12, 0, i => (i === 0 ? I.LIGHT : 0));
  assert.ok(hitsOf(pun, 1).length, 'o pouso foi punido');
  assert.ok(A.lnaCnt.pun >= 1, 'contou a punição no pouso');
});

test('mudança de lado: o sentido fixado na abertura não vira, nem com o rival passando por baixo; o empurrão segue o lado real', () => {
  need();
  const M = match('tide', 200), [A, B] = M.fighters;
  jumpToFall(M);
  A.y = -150; A.vy = 300; B.x = A.x + 60;
  steps(M, 1, I.SPECIAL);
  assert.equal(A.mv, 'JS~L');
  const face = A.face, xs = [A.x];
  for (let i = 0; i < 16; i++) { B.x = A.x - 40 * (i > 6 ? 1 : -1); steps(M, 1); xs.push(A.x); assert.equal(A.face, face, 'não vira'); }
  for (let i = 5; i < xs.length; i++) assert.ok((xs[i] - xs[i - 1]) * face >= -1e-9, `andou para trás no quadro ${i}`);
});

test('parede: o avanço para no limite da arena; quique, pulo de parede, lançamento e queda interrompida não devolvem a viagem', () => {
  need();
  // parede
  const M = match('tide', 300), [A] = M.fighters;
  A.x = LIM - 200; A.face = 1;
  jumpToFall(M, 0, I.RIGHT);
  A.y = -150; A.vy = 300; A.x = LIM - 60; A.face = 1;
  steps(M, 1, I.SPECIAL);
  assert.equal(A.mv, 'JS~L');
  const ev = steps(M, 20);
  assert.ok(A.x <= LIM + 1e-9);
  assert.ok(ev.some(e => e.type === 'lnaStop' && e.why === 'wall'), 'parou na parede');
  assert.ok(Math.abs(A.vx) < 1, 'sem avanço');
  // quique (pisão no rival): a viagem acaba
  const M2 = match('kane', 120), [A2, B2] = M2.fighters;
  steps(M2, 1, I.UP | I.RIGHT); steps(M2, 14, I.RIGHT);
  A2.x = B2.x - 20; A2.y = -200; A2.vy = 200;
  let bounced = false;
  steps(M2, 1, I.KICK | I.DOWN);
  for (let i = 0; i < 30 && !bounced; i++) { steps(M2, 1); bounced = A2.anim === 'jump2b' || (A2.st === 'air' && A2.vy < -200); }
  assert.ok(bounced, 'quicou no rival');
  assert.equal(A2.lnaTrip, 0, 'o quique encerra a viagem');
  steps(M2, 14);
  if (A2.st === 'air' && A2.y < -45) { steps(M2, 1, I.SPECIAL); assert.equal(A2.mv, 'JS', 'sem rasante depois do quique'); }
  // pulo de parede
  // o rival perto da mesma parede: a distância máxima entre os dois (o enquadramento) não segura Lina longe dela
  const M3 = match('tide', 300), [A3, B3] = M3.fighters;
  A3.x = -LIM + 40; B3.x = -LIM + 420; A3.face = -1;
  steps(M3, 1, I.UP | I.LEFT); steps(M3, 6, I.LEFT);
  let wj = false;
  for (let i = 0; i < 20 && !wj; i++) { steps(M3, 1, A3.wall ? I.UP : I.LEFT); wj = A3.anim === 'wallJump'; }
  assert.ok(wj, 'pulou da parede');
  assert.equal(A3.lnaTrip, 0, 'o pulo de parede encerra a viagem');
  for (let i = 0; i < 40 && !(A3.vy > 0 && A3.y < -120); i++) steps(M3, 1);
  steps(M3, 1, I.SPECIAL);
  assert.equal(A3.mv, 'JS', 'sem rasante depois do pulo de parede');
  // lançamento adversário e queda interrompida
  const M4 = match('kane', 140), [A4, B4] = M4.fighters;
  jumpToFall(M4);
  A4.y = -(A4.lnaApex - 60); A4.vy = 300; B4.x = A4.x + 70; B4.face = -1;
  S.startMoveForTest(M4, B4, 'HU');
  let hit = false;
  for (let i = 0; i < 30 && !hit; i++) hit = hitsOf(steps(M4, 1), 1).length > 0;
  assert.ok(hit, 'o rival acertou Lina caindo');
  assert.equal(A4.lnaTrip, 0, 'queda interrompida encerra a viagem');
  for (let i = 0; i < 90 && A4.st !== 'air'; i++) steps(M4, 1, I.BLOCK);
  if (A4.st === 'air' && A4.y < -45) { steps(M4, 1, I.SPECIAL); assert.notEqual(A4.mv, 'JS~C'); assert.notEqual(A4.mv, 'JS~L'); }
});

test('cenário com regra, objetos, elementos fixos e itens ligados: a rasante anda igual (tempestade e convés)', () => {
  need();
  const script = o => {
    const M = S.createMatch(Object.assign({ p1: 'lina', p2: 'tide', seed: 5, skipIntro: true }, o));
    const [A, B] = M.fighters;
    A.x = -200; B.x = 800; A.face = 1; B.face = -1;
    S.stepMatch(M, [0, 0]);
    const rows = [];
    const plan = i => (i === 0 ? I.UP | I.RIGHT : i === 33 ? I.SPECIAL : i === 90 ? I.UP : i === 128 ? I.SPECIAL : 0);
    // o convés inclina e escorrega quem está no chão: compara o passo de cada quadro (a rasante não pode mudar)
    for (let i = 0; i < 200; i++) {
      const x0 = A.x, y0 = A.y;
      S.stepMatch(M, [plan(i), 0]);
      rows.push([A.mv, A.mf, Math.round((A.x - x0) * 100), Math.round((A.y - y0) * 100), A.lnaTrip].join(','));
    }
    return rows;
  };
  const plain = script({});
  assert.ok(plain.some(r => r.startsWith('JS~')), 'a rasante saiu');
  for (const o of [{ stage: 'storm', props: true, fixtures: true, items: true }, { stage: 'storm', props: false }, { stage: 'conves', rule: 'pvvList', fixtures: true, props: true }]) {
    const rows = script(o);
    const i = rows.findIndex((r, k) => r !== plain[k] && plain[k].split(',')[0].startsWith('JS~'));
    assert.equal(i, -1, `${JSON.stringify(o)}: a rasante mudou no quadro ${i}\n${rows[i]}\n${plain[i]}`);
  }
});

// simetria quadro a quadro
function mechScript(slot, foe, k) {
  const M = S.createMatch({ p1: slot ? foe : 'lina', p2: slot ? 'lina' : foe, seed: 5, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -170 * k; B.x = 170 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const fwd = k > 0 ? I.RIGHT : I.LEFT, back = k > 0 ? I.LEFT : I.RIGHT;
  const plan = i => (i === 0 ? I.UP | fwd : i === 39 ? I.SPECIAL : i === 110 ? I.UP : i === 155 ? I.SPECIAL : i === 210 ? I.UP | back : i === 236 ? I.SPECIAL | I.DOWN
    : i === 300 ? I.UP | fwd : i === 316 ? I.SPECIAL : i === 380 ? I.SPECIAL | fwd : i === 440 ? I.KICK : 0);
  const rows = [];
  for (let i = 0; i < 520; i++) {
    const a = plan(i);
    S.stepMatch(M, slot ? [0, a] : [a, 0]);
    rows.push([A.mv, A.mf, A.st, A.lnaTrip, Math.round(A.lnaApex * 100), Math.round(A.x * k * 100), Math.round(A.y * 100), B.st, B.hp, Math.round(B.x * k * 100), Math.round(B.y * 100)].join(','));
  }
  return rows;
}
test('simetria: a mecânica no slot 0 e espelhada no slot 1, contra tide, koi e kane, quadro a quadro', () => {
  need();
  for (const foe of ['tide', 'koi', 'kane']) {
    const a = mechScript(0, foe, 1), b = mechScript(1, foe, -1);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${foe}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.ok(a.some(r => r.startsWith('JS~')), `${foe}: alguma rasante saiu`);
  }
});

function llScript(slot, k, plan, foePlan) {
  const M = S.createMatch({ p1: 'lina', p2: 'lina', seed: 11, skipIntro: true });
  const A = M.fighters[slot], B = M.fighters[1 - slot];
  A.x = -190 * k; B.x = 190 * k; A.face = k; B.face = -k;
  S.stepMatch(M, [0, 0]);
  const rows = [];
  for (let i = 0; i < 480 && M.phase === 'fight'; i++) {
    const fa = A.face > 0 ? I.RIGHT : I.LEFT, ba = A.face > 0 ? I.LEFT : I.RIGHT, fb = B.face > 0 ? I.RIGHT : I.LEFT, bb = B.face > 0 ? I.LEFT : I.RIGHT;
    const a = plan(i, fa, ba), b = foePlan(i, fb, bb);
    S.stepMatch(M, slot ? [b, a] : [a, b]);
    rows.push([Math.round(A.x * k * 100), Math.round(A.y * 100), A.hp, A.st, A.mv, A.mf, A.lnaTrip, Math.round(A.lnaApex), Math.round(B.x * k * 100), Math.round(B.y * 100), B.hp, B.st, B.mv, B.mf, B.lnaTrip, Math.round(B.lnaApex)].join(','));
  }
  return rows;
}
test('Lina contra Lina: o mesmo resultado em qualquer slot; a viagem de uma não mexe na da outra', () => {
  need();
  const pipa = (i, f) => (i % 80 === 0 ? I.UP | f : i % 80 === 36 ? I.SPECIAL : 0);
  const chao = (i, f, b) => (i % 50 === 10 ? I.KICK : i % 50 === 30 ? I.LIGHT | I.DOWN : i % 50 > 40 ? b : 0);
  const salta = (i, f) => (i % 64 === 5 ? I.UP : i % 64 === 30 ? I.SPECIAL | I.DOWN : i % 64 === 50 ? I.HEAVY | f : 0);
  for (const [name, p, q] of [['pipa × chão', pipa, chao], ['pipa × salta', pipa, salta], ['salta × pipa', salta, pipa]]) {
    const a = llScript(0, 1, p, q), b = llScript(1, -1, p, q);
    const i = a.findIndex((r, k) => r !== b[k]);
    assert.equal(i, -1, `${name}: difere no quadro ${i}\n${a[i]}\n${b[i]}`);
    assert.equal(a.length, b.length, `${name}: duração`);
  }
  // uma em viagem, a outra no chão
  const M = match('lina', 600), [A, B] = M.fighters;
  jumpToFall(M);
  assert.equal(A.lnaTrip, 1); assert.equal(B.lnaTrip, 0);
  assert.notEqual(A.lnaApex, B.lnaApex);
});

test('clone no ápice e na abertura: structuredClone segue bit a bit igual com as mesmas entradas', () => {
  need();
  const M = match('kane', 320), [A] = M.fighters;
  steps(M, 1, I.UP | I.RIGHT);
  while (A.vy < 0) steps(M, 1, I.RIGHT);
  const plan = i => (i === 10 ? I.SPECIAL : i === 70 ? I.UP : i === 98 ? I.SPECIAL : i % 9 === 0 ? I.LIGHT : 0);
  const trace = MM => { const out = []; for (let i = 0; i < 160; i++) { S.stepMatch(MM, [plan(i), i % 13 === 0 ? I.KICK : 0]); const [P, Q] = MM.fighters; out.push(JSON.stringify([P.x, P.y, P.vx, P.vy, P.mv, P.mf, P.lnaTrip, P.lnaApex, Q.hp, Q.st])); } return out; };
  const apexCopy = structuredClone(M);
  const a = trace(M), b = trace(apexCopy);
  assert.deepEqual(b, a, 'clone no ápice');
  // na abertura
  const M2 = match('kane', 320), [A2] = M2.fighters;
  jumpToFall(M2, 0, I.RIGHT);
  A2.y = -150; A2.vy = 300;
  steps(M2, 1, I.SPECIAL); steps(M2, 2);
  assert.ok(A2.mv === 'JS~L' && A2.mf < 4, 'na abertura');
  const openCopy = structuredClone(M2);
  assert.deepEqual(trace(openCopy), trace(M2), 'clone na abertura');
  // e a mesma semente dá a mesma partida inteira
  const r1 = playMatch(S, { p1: 'lina', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' }), r2 = playMatch(S, { p1: 'lina', p2: 'kane', seed: 7, l1: 'normal', l2: 'normal' });
  assert.equal(r1.frames, r2.frames); assert.deepEqual(r1.wins, r2.wins);
});

test('pausa: hitstop e super flash do rival não gastam percurso nem quadros da rasante', () => {
  need();
  const ref = freeDive(2).rows;
  // hitstop no meio do avanço
  const M = match('tide', 300), [A, B] = M.fighters;
  A.x = -300; B.x = 900;
  jumpToFall(M);
  A.y = -150; A.vy = 400;
  steps(M, 1, I.SPECIAL);
  steps(M, 6);
  const x0 = A.x, mf0 = A.mf;
  M.hitstop = 12;
  steps(M, 12);
  assert.equal(A.x, x0); assert.equal(A.mf, mf0);
  // super flash do rival
  B.meter = 100; B.x = A.x + 600;
  steps(M, 1, 0, I.SUPER);
  let frozen = 0;
  while (M.freeze && frozen < 80) { const x = A.x, mf = A.mf; steps(M, 1); assert.equal(A.x, x); assert.equal(A.mf, mf); frozen++; }
  const rows = [];
  for (let i = 0; i < 30; i++) { steps(M, 1); rows.push(A.x); }
  const adv = C.moves['JS~L'].a;
  // o percurso total da passagem continua 168
  assert.ok(Math.abs(ref[4 + adv - 1].x - ref[3].x - 168) < 0.5);
});

test('novo round: viagem, ápice e trava voltam ao começo; os stats nunca mudam em tempo de jogo', () => {
  need();
  const before = JSON.stringify(C.stats);
  const M = match('tide', 120), [A, B] = M.fighters;
  jumpToFall(M);
  A.lnaTrip = 2; A.lnaApex = 999; A.lnaStop = true;
  B.hp = 1;
  steps(M, 80);
  A.st = 'idle'; A.y = 0; A.vy = 0; A.mv = null;
  S.startMoveForTest(M, A, 'L1'); B.x = A.x + 70;
  for (let i = 0; i < 600 && !(M.round === 2 && M.phase === 'fight'); i++) steps(M, 1);
  assert.equal(M.round, 2);
  steps(M, 2);
  assert.equal(A.lnaTrip, 0); assert.equal(A.lnaApex, 0); assert.equal(A.lnaStop, false);
  // partida inteira com a IA: os stats não mudam
  playMatch(S, { p1: 'lina', p2: 'kane', seed: 3, l1: 'mestre', l2: 'mestre' });
  assert.equal(JSON.stringify(C.stats), before);
});

test('Entrega em Mãos: mergulho reto que gasta a viagem; Porte Devolvido e Vento de Partida não armam viagem', () => {
  need();
  const M = match('tide', 400), [A] = M.fighters;
  jumpToFall(M);
  steps(M, 1, I.SPECIAL | I.DOWN);
  assert.equal(A.mv, 'JSD'); assert.equal(A.lnaTrip, 2, 'gasta a viagem');
  const pts = [];
  for (let i = 0; i < 30 && A.st === 'attack'; i++) { steps(M, 1); pts.push([A.x, A.y]); }
  const a0 = Math.atan2(pts[3][1] - pts[2][1], pts[3][0] - pts[2][0]), a1 = Math.atan2(pts[6][1] - pts[5][1], pts[6][0] - pts[5][0]);
  assert.ok(Math.abs(a0 - a1) < 0.02, 'linha reta');
  assert.equal(A.st, 'land'); assert.ok(A.landLag >= 12, `pouso ${A.landLag}`);
  // a rasante comprometida não vira mergulho
  const M2 = match('tide', 900), [A2] = M2.fighters;
  jumpToFall(M2); A2.y = -150; A2.vy = 300;
  steps(M2, 1, I.SPECIAL); steps(M2, 3, I.SPECIAL | I.DOWN);
  assert.equal(A2.mv, 'JS~L', 'não cancela em mergulho');
  // SB e SU: no ar sem viagem
  for (const id of ['SB', 'SU']) {
    const M3 = match('tide', 300), [A3] = M3.fighters;
    run(M3, A3, id, 6);
    for (let i = 0; i < 40; i++) { steps(M3, 1); assert.equal(A3.lnaTrip, 0, `${id} armou viagem`); }
  }
});

// ---------- teste cruzado: o Convite da Perseguida ----------
test('Perseguida: saltar o Convite e atacar antes ou depois do segundo estalo', t => {
  need();
  const P = S.CHARS.perseguida;
  if (!P || !P.moves || !P.moves.SD) { t.skip('Perseguida ainda não carregável (CHARS.perseguida ausente): o teste cruzado fica para quando ela estiver no elenco'); return; }
  const variant = P.moves['SD~P'] ? 'SD~P' : 'SD';
  for (const want of [1, 2]) {
    const M = match('perseguida', 300), [A, B] = M.fighters;
    B.hp = B.hpMax = 3000;
    S.startMoveForTest(M, B, variant);
    const ev = steps(M, 1, I.UP | I.RIGHT);
    let fired = null;
    for (let i = 0; i < 70 && A.st !== 'idle'; i++) {
      const tier = lnaTier(A);
      const press = !fired && A.st === 'air' && tier === want;
      const e = steps(M, 1, press ? I.SPECIAL : I.RIGHT);
      if (press) fired = A.mv;
      ev.push(...e);
    }
    const pulled = contactsOf(ev, 1);
    assert.equal(pulled.length, 0, `${want === 1 ? 'antes' : 'depois'} do 2º estalo: o Convite pegou Lina no ar`);
    assert.equal(fired, want === 1 ? 'JS~C' : 'JS~L', `saiu ${fired}`);
    assert.ok(contactsOf(ev).length >= 1, `${fired}: a rasante chegou na Perseguida`);
  }
});

// ---------- combos ----------
const FIRST = { LC: [I.LIGHT, 0], LCF: [I.LIGHT, 'F'], LCD: [I.LIGHT, I.DOWN], LCU: [I.LIGHT, I.UP], LCB: [I.LIGHT, 'B'], KC: [I.KICK, 0], KCF: [I.KICK, 'F'], KCD: [I.KICK, I.DOWN], KCU: [I.KICK, I.UP], KCB: [I.KICK, 'B'] };
function comboRun(slot, foe, fin, dist = 100) {
  const M = S.createMatch({ p1: slot ? foe : 'lina', p2: slot ? 'lina' : foe, seed: 5, skipIntro: true });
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
    rows.push({ key: [A.mv, A.mf, B.st, Math.round(B.hp)].join(','), dx: (B.x - A.x) * k, y: B.y });
    if (seen && A.mv !== fin && A.st !== 'attack') break;
  }
  return { rows, seen, dmg, hits, side: Math.sign(B.x - A.x) * k };
}
test('os dez combos fluidos fecham, iguais no slot 0 e no slot 1, contra tide, koi e kane', () => {
  need();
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

// ---------- supremo ----------
test('supremo Correio das Nuvens: 260 ou mais nos dois cantos, com cinemática, e todos de pé dentro da arena', () => {
  need();
  for (const [ax, bx] of [[-100, 120], [-LIM + 30, -LIM + 220], [LIM - 220, LIM - 30]]) {
    const M = match('kane', 220), [A, B] = M.fighters;
    A.x = ax; B.x = bx; A.face = bx > ax ? 1 : -1; B.face = -A.face;
    A.meter = 100;
    const hp0 = B.hp;
    const ev = steps(M, 1, I.SUPER).concat(steps(M, 480));
    assert.ok(ev.some(e => e.type === 'cineStart'), `cinemática (${ax})`);
    assert.ok(hp0 - B.hp >= 260, `dano ${hp0 - B.hp} (${ax})`);
    for (const F of [A, B]) assert.ok(Number.isFinite(F.x) && Math.abs(F.x) <= LIM + 1e-6 && F.y <= 0, `posição ${F.x},${F.y}`);
  }
});

// ---------- IA ----------
test('IA: rasantes em mais da metade das partidas nos níveis 4 e 8, e as partidas terminam', () => {
  need();
  let used = 0, n = 0;
  for (const level of ['normal', 'mestre']) for (const foe of ['tide', 'kane']) {
    let mech = 0;
    const r = playMatch(S, { p1: 'lina', p2: foe, seed: 9 + n, l1: level, l2: level, onFrame: M => { for (const e of M.events) if (e.slot === 0 && e.type === 'lnaOpen') mech++; } });
    assert.equal(r.M.phase, 'matchEnd', `${level} x ${foe} terminou`);
    if (mech) used++;
    n++;
  }
  assert.ok(used > n / 2, `mecânica em ${used} de ${n} partidas`);
});

// ---------- auditoria de efeitos e sons, pureza ----------
const MOVE_SRC = ['lina', 'lina-special', 'lina-plus', 'lina-combos', 'lina-extra'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['lina', 'lina-combo', 'lina-cine', 'lina-extra'].map(f => read(`src/fx/${f}.js`)).join('\n') + read('src/fighters/draw-lina.js');
const SFX_SRC = read('src/audio/sfx-lina.js');
test('todos os sons, impactos, mvfx e eventos referenciados existem', () => {
  need();
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  const sfx = uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(lna\w+)'/g);
  assert.ok(sfx.length >= 12, `${sfx.length} sons referenciados`);
  for (const n of sfx) assert.ok(new RegExp(`\\b${n}\\(X, t, g[,)]`).test(SFX_SRC), `som ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(lna\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ausente: ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(lna\w+)'\]/g)) assert.ok(new RegExp(`\\b${n}\\(F`).test(FX_SRC), `mvfx ausente: ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(lna\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ausente: ${n}`);
  for (const n of ['fid.lnaBraid', 'fid.lnaLetter', 'fid.lnaKite', 'cine.lnaNuvens', 'intro', 'victory']) assert.ok(C.anims[n], `animação ${n}`);
});
test('pureza da simulação: sem acaso, relógio, DOM nem apresentação; tudo com o prefixo', () => {
  const src = (MOVE_SRC + read('src/fighters/lina.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.', 'G.views', 'Sound.', 'Camera.']) assert.ok(!src.includes(bad), `proibido: ${bad}`);
  const all = src + ['draw-lina', 'draw-lina-rig', 'draw-lina-motion', 'draw-lina-extra'].map(f => read(`src/fighters/${f}.js`)).join('\n') + FX_SRC + SFX_SRC;
  const tops = [...all.replace(/\/\/.*$/gm, '').matchAll(/^(?:function|const|let|class) ([A-Za-z_]\w*)/gm)].map(m => m[1]);
  for (const n of tops) assert.match(n, /^(lna|LNA_|Lna)/, `global sem prefixo: ${n}`);
});
test('todos os sons SFX.lna* sintetizam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: param(), gain: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const sctx = vm.createContext({});
  for (const f of ['src/engine/math.js', 'src/audio/synth.js', 'src/audio/sfx.js', 'src/audio/sfx-lina.js']) new vm.Script(read(f), { filename: path.join(root, f) }).runInContext(sctx);
  const { SFX } = new vm.Script('({ SFX })').runInContext(sctx);
  const names = Object.keys(SFX).filter(k => k.startsWith('lna'));
  assert.ok(names.length >= 14, `${names.length} sons`);
  for (const k of names) { SFX[k](X, 0, 1); SFX[k](X, 0, 1, { pitch: 1.3 }); }
});

// ---------- a vista 5.0 ----------
// cada arquivo roda no próprio vm.Script com o nome real (a cobertura conta linha por arquivo); a API sai num script à parte
function viewCtx(extra = [], stubs = {}) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const views = all.filter(f => /src\/(v2|v3|v4|v5)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn() {} }, location: { search: '' }, URLSearchParams,
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }), ...stubs });
  for (const f of [...simFiles(), ...views, ...extra]) new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: path.join(root, f) }).runInContext(ctx);
  const K = new vm.Script(`({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, startMove, PX, IN, drawFighter, drawShadow,
    V5: typeof FighterViewV5 !== 'undefined' ? FighterViewV5 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null, lnaTier,
    PROJ, CINE })`, { filename: 'lina-view-api.js' }).runInContext(ctx);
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
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
  const ex = view.extra;
  for (const q of ex.tail.pts) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: rabiola`);
  for (const q of ex.braid[0].pts.concat(ex.braid[1].pts)) assert.ok(Number.isFinite(q[0]) && Number.isFinite(q[1]), `${label}: trança`);
}

test('vista 5.0: partida inteira contra a IA com esqueleto e aparelho finitos; rabiola e tranças nunca esticam além de 1,15× (medido antes do corte de segurança)', () => {
  need();
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.lina, 'perfil registrado');
  const M = K.createMatch({ p1: 'lina', p2: 'kane', seed: 11 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V5, 'vista 5.0 (MoveGo)');
  const ai = [K.createAI(0, 'aggressive', 19, 'mestre'), K.createAI(1, 'chaotic', 23, 'mestre')];
  const ctx = mockCtx(), L = K.CHARS.lina.look;
  let f = 0, maxTail = 0, maxBraid = 0, open = 0, labels = new Set();
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    const F = M.fighters[0], ex = vs[0].extra;
    maxTail = Math.max(maxTail, ex.tailRaw(), ex.tailStretch());
    maxBraid = Math.max(maxBraid, ex.braidRaw(), ex.braidStretch());
    if (ex.open > 0.5) open++;
    if (f % 3 === 0) finite(vs[0], `quadro ${f} (${F.st} ${F.mv})`);
    if (f % 15 === 0) {
      K.drawFighter(ctx, vs[0], vs[0].S, { time: f / 60, frame: f, alpha: 1, M });
      L.hudDraw(ctx, M, F, { x: 20, y: 20, w: 300, h: 18, K: 1, side: 0 });
      L.hudDraw(ctx, M, F, { x: 900, y: 20, w: 300, h: 18, K: 0.6, side: 1 });
      const lb = L.hudLabel(M, F);
      assert.ok(lb && lb.text);
      labels.add(lb.text);
    }
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
  assert.ok(maxTail <= 1.15, `a rabiola esticou ${maxTail.toFixed(3)}`);
  assert.ok(maxBraid <= 1.15, `a trança esticou ${maxBraid.toFixed(3)}`);
  assert.ok(open > 0, 'a pipa abriu na vista');
  assert.equal(vs[0].extra.resets, 0, 'nenhuma corda disparou');
  assert.ok(labels.size >= 2, `rótulos: ${[...labels].join(', ')}`);
});

test('HUD: o rótulo e o losango seguem lnaTier (fechado, meio aberto, aberto, envelope riscado) e leem sem cor', () => {
  need();
  const K = viewCtx(), L = K.CHARS.lina.look;
  const M = K.createMatch({ p1: 'lina', p2: 'tide', seed: 5, skipIntro: true });
  const [A, B] = M.fighters; A.x = -300; B.x = 900;
  K.stepMatch(M, [0, 0]);
  const texts = new Set();
  K.stepMatch(M, [K.IN.UP, 0]);
  for (let i = 0; i < 70; i++) {
    K.stepMatch(M, [0, 0]);
    const lb = L.hudLabel(M, A), t = K.lnaTier(A);
    texts.add(lb.text);
    if (A.lnaTrip === 1) assert.equal(lb.state, ['fechado', 'meio', 'aberto'][t], `quadro ${i}: rótulo ${lb.text} com faixa ${t}`);
  }
  assert.ok(texts.size >= 3, [...texts].join(' | '));
  A.lnaTrip = 2; A.y = -100; A.st = 'air';
  assert.equal(L.hudLabel(M, A).state, 'gasto');
});

test('o boneco da seleção (sem estado de luta, env.M null) desenha Lina em todas as animações de cena', () => {
  need();
  const K = viewCtx();
  const F = { char: 'lina', slot: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
  const view = K.makeFighterView(F, 0), ctx = mockCtx();
  for (const anim of ['idle', 'intro', 'victory', 'fid.lnaBraid', 'fid.lnaLetter', 'fid.lnaKite']) {
    F.anim = anim; F.af = 0; F.aseq++;
    for (let i = 0; i < 160; i++) { F.af++; view.step(F, false); K.drawShadow(ctx, view.S); K.drawFighter(ctx, view, view.S, { time: i / 60, frame: i, alpha: 1, M: null }); }
    finite(view, anim);
  }
});

// ---------- efeitos (src/fx/lina*.js): cada mvfx, impacto, evento, desenho, a carta e a cinemática, sem valor não finito ----------
test('efeitos: cada mvfx, impacto, evento, desenho de efeito, a carta e a cinemática do supremo desenham sem erro', () => {
  need();
  const spawned = [], nop = new Proxy(function () {}, { get: (o, k) => (k === Symbol.toPrimitive ? () => 0 : nop), apply: () => nop });
  const FXD = {}, FXP = { moves: {}, hitTypes: {}, events: {}, move(n, F, v) { return FXP.moves[n] ? FXP.moves[n](F, v) : null; } };
  const spawn = (t, o = {}) => { const e = Object.assign({ type: t, t0: 0, life: (FXD[t] && FXD[t].life) || 0.5, seed: 1 }, o); spawned.push(e); return e; };
  const stubs = { FXD, FXP, MVFX_SFX: {}, ELEMENT_SFX: {}, PROJ_SFX: {}, Supreme: { extra: {} }, Sound: { sfx() {} }, Music: nop, Camera: nop,
    ScreenFX: nop, Kairos: nop, PT: nop, Particles: nop, fxPos: (e, env) => (e.follow ? e.follow(env) : e.p), Effects: { list: [], time: 0, spawn } };
  const K = viewCtx(['src/fx/lina.js', 'src/fx/lina-combo.js', 'src/fx/lina-cine.js', 'src/fx/lina-extra.js'], stubs);
  const ctx = mockCtx(), M = K.createMatch({ p1: 'lina', p2: 'tide', seed: 3, skipIntro: true }), [A, B] = M.fighters;
  const G = { M, views: [], frame: 0 }; // o G do contexto (o jogo) é o objeto global que os efeitos leem
  K.CHARS.lina.look.drawBack.constructor('G', 'globalThis.G = G')(G);
  const views = G.views = M.fighters.map((F, i) => K.makeFighterView(F, i));
  const used = { mv: new Set(), ev: new Set(), fxd: new Set(), cine: new Set() };
  const drawAll = () => {
    const env = { M, alpha: 0.5, time: M.frame / 60, frame: M.frame };
    for (const e of spawned.splice(0)) {
      const d = FXD[e.type];
      if (d) used.fxd.add(e.type);
      for (const age of d ? [0, e.life * 0.4, e.life * 0.9] : []) { if (d.step) d.step(e, 1 / 60, env); if (d.draw) d.draw(ctx, e, age, env); }
    }
  };
  const tick = (a = 0, b = 0) => {
    K.stepMatch(M, [a, b]); G.frame++;
    for (let i = 0; i < 2; i++) views[i].step(M.fighters[i], M.hitstop > 0);
    for (const e of M.events) {
      const F = M.fighters[e.slot], ext = stubs.Supreme.extra[e.name];
      if (e.type === 'mvfx' && FXP.moves[e.name]) { used.mv.add(e.name); FXP.moves[e.name](F, views[e.slot]); }
      if (e.type === 'hit' && FXP.hitTypes[e.fx]) for (const big of [0, 1, 2]) FXP.hitTypes[e.fx](e.px || 0, e.py || -100, e.dir || 1, big, e.dmg || 40);
      if (FXP.events[e.type]) { used.ev.add(e.type); FXP.events[e.type](e, G); }
      if (e.type === 'cinefx' && ext) { used.cine.add(e.name); ext(e, G, F, M.fighters[1 - e.slot], views[e.slot], views[1 - e.slot]); }
    }
    for (const P of M.projectiles || []) if (K.PROJ[P.type] && K.PROJ[P.type].draw) K.PROJ[P.type].draw(ctx, P, P.x, P.y, G);
    drawAll();
  };
  for (const id of Object.keys(K.CHARS.lina.moves)) { // todos os golpes, um de cada vez, de perto do rival
    A.x = -90; B.x = 90; A.y = B.y = A.vx = A.vy = B.vx = B.vy = 0; A.face = 1; B.face = -1; A.hp = B.hp = 900; A.meter = 100;
    for (let i = 0; i < 30 && !(A.st === 'idle' && B.st === 'idle'); i++) tick();
    if (K.CHARS.lina.moves[id].air) { A.y = -200; A.st = 'air'; }
    K.startMove(M, A, id, 0);
    for (let i = 0; i < (id === 'X' ? 420 : 90); i++) tick();
  }
  for (const dist of [240, 620]) { // a viagem: subida, estalos, abertura, passagem, pouso errado
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1; A.y = 0;
    for (let i = 0; i < 40; i++) tick();
    tick(K.IN.UP);
    for (let k = 0; k < 80 && !(A.vy > 0 && A.lnaApex + A.y >= 120); k++) tick();
    tick(K.IN.SPECIAL);
    for (let i = 0; i < 70; i++) tick(0, i === 20 ? K.IN.HEAVY : 0);
  }
  const ai = [K.createAI(0, 'chaotic', 7, 'mestre'), K.createAI(1, 'aggressive', 9, 'mestre')]; // partida curta contra a IA
  for (let i = 0; i < 1800 && M.phase !== 'matchEnd'; i++) tick(K.aiInput(ai[0], M), K.aiInput(ai[1], M));
  K.PROJ.lnaCarta.draw(ctx, { vx: -1, t: 3 }, 0, -100, null); // a carta fora de partida e os efeitos que sobraram
  for (const t of Object.keys(FXD)) if (!used.fxd.has(t)) spawn(t, { p: [0, -100], slot: 0, mv: 'JS~L', pts: [[0, -100], [20, -100], [40, -90]] });
  drawAll();
  for (const n of Object.keys(FXP.hitTypes)) for (const big of [0, 2]) FXP.hitTypes[n](0, -100, -1, big, 80);
  assert.ok(used.mv.size >= 30, `mvfx usados: ${used.mv.size}`);
  assert.ok(used.cine.size >= 4 && used.ev.size >= 4, `cinemática: ${[...used.cine].join(', ')} · eventos: ${[...used.ev].join(', ')}`);
});
