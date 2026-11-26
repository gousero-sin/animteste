// Testes da Astra, a Cartógrafa do Céu (motor 4.5): FOCO E EXPOSIÇÃO. A lente tem três distâncias focais (perto 140, médio
// 300, longe 520); golpe que acerta a até 45 do foco sai nítido (×1,3, +4 de atordoamento, 1 de Exposição), fora disso
// borrado (×0,85). A Exposição (até 3) vira constelação no ← especial. Cada especial, os dez combos fluidos, o supremo
// Carta Celeste, determinismo, IA, os nomes de som/efeito/evento que ninguém confere e a vista 4.5.
// Rodar: node --test tests/astra.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCosmos, cosmosFiles, COSMOS_IDS } from './cosmos-harness.mjs';
import { playMatch } from './harness.mjs';

const S = loadCosmos('astra');
const I = S.IN;
const C = S.CHARS.astra;

function match(p2 = 'storm', dist = 110, p1 = 'astra') {
  const M = S.createMatch({ p1, p2, seed: 3, skipIntro: true });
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
const tap = bits => i => (i === 0 ? bits : 0);
const projs = ev => ev.filter(e => e.type === 'proj').map(e => e.ptype);
// um golpe isolado com a lente em `focus`, a `dist`; devolve o primeiro acerto e o atordoamento logo depois dele
function strike(bits, focus, dist, p2 = 'storm', b = 0) {
  const M = match(p2, dist), [A, B] = M.fighters;
  A.astFocus = A.astFocusTo = focus;
  const ev = [];
  let stun = null;
  for (let i = 0; i < 60; i++) {
    S.stepMatch(M, [i === 0 ? bits : 0, b]);
    const now = M.events.map(e => Object.assign({}, e));
    ev.push(...now);
    if (stun === null && now.some(e => e.type === 'hit' && e.slot === 0)) stun = B.stunT;
  }
  return { M, A, B, ev, hit: hits(ev)[0], stun };
}

test('identidade: motor 4.5, kit completo, frases nos especiais, capa de pano e perfil de movimento', () => {
  assert.equal(C.engine, 4.5);
  assert.equal(Object.keys(C.moves).length, 49);
  for (const id in C.moves) assert.ok(C.moves[id].name, `${id} sem nome`);
  assert.ok(C.look.cloth && C.look.cloth.length >= 1, 'capa');
  for (const id of ['SN', 'SF', 'SB', 'SD', 'SU', 'JS', 'JSD', 'HD', 'HB', 'X']) {
    assert.ok(C.moves[id].desc && C.moves[id].desc.length > 20, id);
    assert.doesNotMatch(C.moves[id].desc, /motor/i, id);
  }
  assert.doesNotMatch(C.desc || '', /motor/i);
  assert.match(fs.readFileSync(new URL('../src/fighters/draw-astra-motion.js', import.meta.url), 'utf8'), /defineMotion\('astra', \{/);
});

test('o round começa no foco médio e sem Exposição', () => {
  const M = match('storm', 600), A = M.fighters[0];
  assert.equal(A.astFocus, 1);
  assert.equal(A.astExpo, 0);
});

test('Ajustar o Foco: neutro gira perto → médio → longe → perto; → afasta, ← aproxima', () => {
  const M = match('storm', 700), A = M.fighters[0];
  const seq = [];
  for (let k = 0; k < 3; k++) {
    const ev = steps(M, 30, tap(I.DOWN | I.SPECIAL));
    const e = ev.find(x => x.type === 'astFocusSet');
    assert.ok(e, `troca ${k}`);
    assert.equal(e.dist, [140, 300, 520][e.focus]);
    seq.push(A.astFocus);
  }
  assert.deepEqual(seq, [2, 0, 1]);
  const dir = (from, bits) => {
    const M2 = match('storm', 700), A2 = M2.fighters[0];
    A2.astFocus = A2.astFocusTo = from;
    steps(M2, 30, i => (i < 3 ? I.DOWN | I.SPECIAL | bits : 0));
    assert.equal(A2.mv === 'SD' || A2.st !== 'attack', true);
    return A2.astFocus;
  };
  assert.equal(dir(1, I.RIGHT), 2, '→ do médio vai ao longe');
  assert.equal(dir(1, I.LEFT), 0, '← do médio vai ao perto');
  assert.equal(dir(2, I.RIGHT), 2, '→ do longe fica no longe');
  assert.equal(dir(0, I.LEFT), 0, '← do perto fica no perto');
});

test('nítido: no foco o golpe sai ×1,3 com +4 de atordoamento, evento astSharp e 1 de Exposição', () => {
  const sharp = strike(I.LIGHT, 0, 130), blur = strike(I.LIGHT, 2, 130);
  assert.ok(sharp.hit && blur.hit, 'acertou');
  assert.equal(sharp.hit.dmg, Math.round(C.moves.L1.hits[0].dmg * 1.3));
  assert.equal(blur.hit.dmg, Math.round(C.moves.L1.hits[0].dmg * 0.85));
  assert.equal(sharp.stun - blur.stun, 4, `atordoamento ${sharp.stun} x ${blur.stun}`);
  const e = sharp.ev.find(x => x.type === 'astSharp');
  assert.ok(e && !e.block && Math.abs(e.dist - 140) <= 45, JSON.stringify(e));
  assert.ok(sharp.ev.some(x => x.type === 'astExpoUp' && x.n === 1));
  assert.equal(sharp.A.astExpo, 1);
});

test('borrado: fora do foco sai ×0,85, evento astBlur e nada de Exposição', () => {
  const r = strike(I.LIGHT, 2, 130);
  assert.ok(r.ev.some(x => x.type === 'astBlur'));
  assert.ok(!r.ev.some(x => x.type === 'astSharp'));
  assert.equal(r.A.astExpo, 0);
});

test('a 300 no foco médio, a Estocada de Luneta acerta nítida duas vezes', () => {
  const r = strike(I.SPECIAL | I.RIGHT, 1, 300);
  const h = hits(r.ev).filter(e => e.mv === 'SF');
  assert.equal(h.length, 2, `${h.length} acertos`);
  assert.equal(r.ev.filter(e => e.type === 'astSharp').length, 2);
  assert.equal(h[0].dmg, Math.round(C.moves.SF.hits[0].dmg * 1.3));
});

test('bloqueado nítido rende meia Exposição: dois bloqueios, um ponto', () => {
  const M = match('storm', 130), A = M.fighters[0];
  A.astFocus = A.astFocusTo = 0;
  steps(M, 30, 0, I.BLOCK);   // guarda já segurada (apertar junto com o golpe vira aparo)
  const ev = steps(M, 80, i => (i === 0 || i === 40 ? I.LIGHT : 0), I.BLOCK);
  const blocks = ev.filter(e => e.type === 'astSharp' && e.block);
  assert.equal(blocks.length, 2, `${blocks.length} bloqueios nítidos`);
  assert.equal(A.astExpo, 1);
});

test('projétil também conta: a Estrela Guia no foco longe sai nítida', () => {
  const r = strike(I.SPECIAL, 2, 520);
  const h = hits(r.ev).find(e => e.mv === 'astGuide');
  assert.ok(h, 'a estrela acertou');
  assert.equal(h.dmg, Math.round(S.PROJ.astGuide.hit.dmg * 1.3));
  assert.equal(r.A.astExpo, 1);
});

test('a Exposição para em 3 e cai 1 a cada 480 quadros sem acerto nítido', () => {
  const r = (() => { const M = match('storm', 130), A = M.fighters[0]; A.astFocus = A.astFocusTo = 0; A.astExpo = 3; steps(M, 40, tap(I.LIGHT)); return A; })();
  assert.equal(r.astExpo, 3);
  const M = match('storm', 700), A = M.fighters[0];
  A.astExpo = 2; A.astDecay = 0;
  let ev = steps(M, 478);
  assert.equal(A.astExpo, 2);
  ev = steps(M, 4);
  assert.equal(A.astExpo, 1);
  assert.ok(ev.some(e => e.type === 'astFade' && e.n === 1));
});

function trace(lv, dist = 300, p2 = 'storm') {
  const M = match(p2, dist), [A, B] = M.fighters;
  A.astExpo = lv;
  const ev = steps(M, 90, tap(I.SPECIAL | I.LEFT));
  return { M, A, B, ev };
}
test('Traçar a Constelação: cada nível solta a sua, gasta tudo, e as constelações não rendem Exposição', () => {
  const want = { 0: ['astLoose'], 1: ['astCross'], 2: ['astScorpion'], 3: ['astOrionStar', 'astOrionStar', 'astOrionStar', 'astOrionArrow'] };
  for (const lv of [0, 1, 2, 3]) {
    const r = trace(lv);
    assert.deepEqual(projs(r.ev), want[lv], `nível ${lv}`);
    assert.equal(r.A.astExpo, 0, `nível ${lv}: sobrou Exposição`);
    const c = r.ev.find(e => e.type === 'astConstellation');
    assert.ok(c && c.lv === lv, `nível ${lv}: evento`);
    assert.equal(r.ev.some(e => e.type === 'astSpend'), lv > 0, `nível ${lv}: gasto`);
  }
});

test('sem Exposição, a recusa é a Estrela Solta: um ponto fraco e reto', () => {
  const r = trace(0, 300);
  assert.deepEqual(projs(r.ev), ['astLoose']);
  const h = hits(r.ev).filter(e => e.mv === 'astLoose');
  assert.equal(h.length, 1);
  assert.ok(h[0].dmg <= 32, `dano ${h[0].dmg}`);
});

test('Cruzeiro do Sul: quatro acertos que seguram o oponente onde ele estava', () => {
  const r = trace(1, 300);
  const h = hits(r.ev).filter(e => e.mv === 'astCross');
  assert.equal(h.length, 4, `${h.length} acertos`);
  assert.ok(Math.abs(r.B.x - 150) < 60, `ficou em ${r.B.x}`);
});

test('Escorpião: a cauda sai do chão atrás do oponente e lança na direção dela', () => {
  const M = match('storm', 260), [A, B] = M.fighters;
  A.astExpo = 2;
  let spawn = null;
  const ev = [];
  for (let i = 0; i < 60; i++) {
    S.stepMatch(M, [i === 0 ? I.SPECIAL | I.LEFT : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (!spawn && ev.some(e => e.type === 'proj' && e.ptype === 'astScorpion')) spawn = { bx: B.x };
  }
  assert.ok(spawn, 'escorpião');
  const h = hits(ev).find(e => e.mv === 'astScorpion');
  assert.ok(h && h.launch, 'lançou');
  assert.ok(h.dir < 0, `empurrou para longe dela (dir ${h.dir})`);
});

test('Órion: três estrelas e a flecha, que joga na parede', () => {
  assert.ok(S.PROJ.astOrionArrow.hit.wb);
  const r = trace(3, 300);
  const h = hits(r.ev);
  assert.ok(h.some(e => e.mv === 'astOrionArrow'), 'a flecha acertou');
  assert.ok(h.filter(e => e.mv === 'astOrionStar').length >= 2, 'as estrelas acertaram');
  assert.ok(r.ev.some(e => e.type === 'wallBounce') || r.B.wb, 'parede');
});

test('Estrela Guia: projétil reto que sai da lente', () => {
  const r = strike(I.SPECIAL, 1, 600);
  assert.deepEqual(projs(r.ev), ['astGuide']);
  assert.ok(hits(r.ev).some(e => e.mv === 'astGuide'));
});

test('Zênite: invulnerável nos quadros 1 a 6 e lança quem está no ar', () => {
  assert.deepEqual([...C.moves.SU.inv], [1, 6]);
  const M = match('storm', 600), A = M.fighters[0];
  let invSeen = 0;
  for (let i = 0; i < 12; i++) {
    S.stepMatch(M, [i === 0 ? I.SPECIAL | I.UP : 0, 0]);
    if (A.mv === 'SU' && A.mf >= 1 && A.mf <= 6) { assert.ok(A.inv > 0, `quadro ${A.mf}`); invSeen++; }
  }
  assert.ok(invSeen >= 5);
  const M2 = match('storm', 90), B2 = M2.fighters[1];
  steps(M2, 1, 0, I.UP); steps(M2, 8);
  const ev = steps(M2, 40, tap(I.SPECIAL | I.UP));
  const h = hits(ev).find(e => e.mv === 'SU');
  assert.ok(h, 'acertou no ar');
  assert.ok(B2.y < -2 || B2.st === 'juggle' || B2.st === 'down' || B2.st === 'ko', 'lançou');
});

test('Paralaxe: salta uns 90 para trás e a luneta estica até onde ela estava', () => {
  const M = match('storm', 200), A = M.fighters[0];
  const x0 = A.x;
  let min = x0;
  const ev = [];
  for (let i = 0; i < 40; i++) { S.stepMatch(M, [i === 0 ? I.DOWN | I.HEAVY : 0, 0]); ev.push(...M.events); min = Math.min(min, A.x); }
  assert.ok(x0 - min > 70 && x0 - min < 120, `recuou ${x0 - min}`);
  assert.ok(hits(ev).some(e => e.mv === 'HD'), 'a ponta alcançou');
});

test('Gancho de Sextante: engancha de longe e traz o oponente até 140', () => {
  const M = match('storm', 280), [A, B] = M.fighters;
  const ev = steps(M, 60, tap(I.LEFT | I.HEAVY));
  assert.ok(hits(ev).some(e => e.mv === 'HB'), 'pegou');
  const d = Math.abs(B.x - A.x);
  assert.ok(d > 110 && d < 175, `ficou a ${d}`);
});

test('Estrela Cadente: do alto, uma estrela em diagonal para baixo que some no chão', () => {
  const M = match('storm', 400), A = M.fighters[0];
  steps(M, 1, I.UP); steps(M, 10);
  const ev = steps(M, 60, tap(I.SPECIAL));
  assert.deepEqual(projs(ev), ['astFalling']);
  assert.ok(hits(ev).some(e => e.mv === 'astFalling') || ev.some(e => e.type === 'astStarLand'), 'acertou ou caiu no chão');
  assert.ok(A.y > -2);
});

test('Eclipse: segura a queda e a capa acerta dos dois lados', () => {
  const run = behind => {
    const M = match('storm', 200), [A, B] = M.fighters;
    steps(M, 1, I.UP); steps(M, 26);
    B.x = A.x + (behind ? -80 : 80); B.y = 0;
    const vy0 = [];
    const ev = [];
    for (let i = 0; i < 40; i++) { S.stepMatch(M, [i === 0 ? I.DOWN | I.SPECIAL : 0, 0]); ev.push(...M.events); if (A.mv === 'JSD' && A.mf >= 6 && A.mf <= 24) vy0.push(A.vy); }
    return { ev, vy: vy0 };
  };
  const front = run(false), back = run(true);
  const g = C.stats.gravity / 60;
  assert.ok(front.vy.length >= 15 && front.vy.every(v => v <= 90 + g * 1.01), `desceu rápido: ${Math.max(...front.vy)} (teto ${90 + g})`);
  assert.ok(hits(front.ev).some(e => e.mv === 'JSD'), 'na frente');
  assert.ok(hits(back.ev).some(e => e.mv === 'JSD'), 'atrás');
});

test('os dez combos fluidos conectam 3+ acertos contra storm e monk, a 90 e 110; os ← terminam do outro lado', () => {
  const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
  const fails = [];
  for (const p2 of ['storm', 'monk']) for (const dist of [90, 110]) for (const first in FIN) {
    const M = S.createMatch({ p1: 'astra', p2, seed: 3, skipIntro: true });
    const [A, B] = M.fighters;
    A.x = -dist / 2; B.x = dist / 2; A.face = 1; B.face = -1;
    const bit = first[0] === 'L' ? I.LIGHT : I.KICK, d = first.length > 1 && first !== 'L1' ? first[1] : '';
    let seen = false, n = 0, x0 = 0;
    for (let i = 0; i < 260; i++) {
      const fwd = B.x >= A.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
      const dir = d === 'F' ? fwd : d === 'B' ? back : d === 'U' ? I.UP : d === 'D' ? I.DOWN : 0;
      S.stepMatch(M, [dir | (i % 3 === 0 && !seen ? bit : 0), 0]);
      if (A.mv === FIN[first] && !seen) { seen = true; x0 = Math.sign(B.x - A.x); }
      if (seen) n += M.events.filter(e => e.type === 'hit' && e.slot === 0 && e.mv === FIN[first]).length;
    }
    if (!seen || n < 3) fails.push(`${p2} ${dist} ${FIN[first]}: ${seen ? n + ' acertos' : 'não saiu'}`);
    else if ((FIN[first] === 'LCB' || FIN[first] === 'KCB' || FIN[first] === 'KCF') && Math.sign(B.x - A.x) === x0) fails.push(`${p2} ${dist} ${FIN[first]}: não trocou de lado`);
    const mv = C.moves[FIN[first]];
    assert.ok(mv.multi && mv.cancel.includes('X'), FIN[first]);
    assert.ok(mv.hits[mv.hits.length - 1].focal, `${FIN[first]}: o último golpe fecha a figura`);
  }
  assert.deepEqual(fails, []);
});

test('o último golpe do combo fluido sai nítido mesmo fora do foco', () => {
  const M = match('storm', 100), A = M.fighters[0];
  A.astFocus = A.astFocusTo = 2;
  const ev = steps(M, 160, i => (i % 3 === 0 && A.mv !== 'LC' ? I.LIGHT : 0));
  const last = hits(ev).filter(e => e.mv === 'LC').pop();
  assert.ok(last && last.big >= 2, 'o fecho acertou');
  assert.ok(ev.some(e => e.type === 'astSharp'), 'fecho nítido');
});

function superRun(p2 = 'storm') {
  const M = match(p2, 240), [A, B] = M.fighters;
  B.hp = B.hpMax = 3000; A.meter = 100;
  let cine = false;
  const ev = [];
  for (let i = 0; i < 700; i++) {
    S.stepMatch(M, [i === 0 ? I.SUPER : 0, 0]);
    ev.push(...M.events.map(e => Object.assign({}, e)));
    if (M.cine) cine = true;
    if (cine && !M.cine) break;
  }
  return { M, A, B, cine, dmg: 3000 - B.hp, ev };
}
test('supremo Carta Celeste: cinemática completa, 250 ou mais, e a Exposição volta cheia', () => {
  for (const p2 of ['storm', 'monk']) {
    const r = superRun(p2);
    assert.ok(r.cine, `${p2}: a cinemática rodou`);
    assert.ok(r.dmg >= 250, `${p2}: dano ${r.dmg}`);
    assert.equal(r.A.astExpo, 3, `${p2}: Exposição ${r.A.astExpo}`);
    for (const n of ['astXPlant', 'astXCape', 'astXSky', 'astXPoint', 'astXLink', 'astXJaguar', 'astXLeap', 'astXStrike', 'astXFade']) assert.ok(r.ev.some(e => e.type === 'cinefx' && e.name === n), `${p2}: ${n}`);
    assert.equal(r.ev.filter(e => e.type === 'cineHit').length, 5, `${p2}: as cinco estrelas`);
    assert.ok(r.ev.some(e => e.type === 'cineFinal'), `${p2}: a onça desce`);
  }
});

test('round novo zera foco e Exposição', () => {
  const M = match('storm', 300), A = M.fighters[0];
  A.astFocus = A.astFocusTo = 2; A.astExpo = 3; A.astHalf = 1;
  M.round++;
  steps(M, 1);
  assert.equal(A.astFocus, 1);
  assert.equal(A.astExpo, 0);
  assert.equal(A.astHalf, 0);
});

test('espelho: Astra contra Astra termina, e cada uma tem a própria lente', () => {
  const r = playMatch(S, { p1: 'astra', p2: 'astra', seed: 13 });
  assert.ok(r.frames > 0);
  const M = match('astra', 700), [A, B] = M.fighters;
  steps(M, 30, tap(I.DOWN | I.SPECIAL));
  assert.equal(A.astFocus, 2);
  assert.equal(B.astFocus, 1);
});

test('determinismo: a mesma semente dá a mesma luta, com a Astra no slot 0 e no slot 1', () => {
  for (const [p1, p2] of [['astra', 'tide'], ['monk', 'astra']]) {
    const a = playMatch(S, { p1, p2, seed: 21 }), b = playMatch(S, { p1, p2, seed: 21 });
    assert.equal(a.frames, b.frames, `${p1} x ${p2}`);
    assert.deepEqual([...a.wins], [...b.wins]);   // cópia no reino do teste (o deepStrictEqual estranha arrays do vm)
  }
});

test('a IA usa a mecânica: ajusta o foco, acerta nítido e traça constelações', () => {
  const seen = {};
  for (let k = 0; k < 6; k++) {
    playMatch(S, {
      p1: k % 2 ? 'storm' : 'astra', p2: k % 2 ? 'astra' : ['ronin', 'monk', 'hood'][k % 3], s1: ['aggressive', 'defensive', 'chaotic'][k % 3], s2: 'aggressive', seed: 5 + k * 7,
      onFrame: (M) => { for (const e of M.events) { const n = e.type === 'proj' ? e.ptype : e.type; if (/^ast/.test(n)) seen[n] = (seen[n] || 0) + 1; } },
    });
  }
  for (const n of ['astFocusSet', 'astSharp', 'astConstellation']) assert.ok(seen[n] > 0, `${n}: ${JSON.stringify(seen)}`);
});

// ---------- nomes que ninguém confere em tempo de execução ----------
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const MOVE_SRC = ['astra', 'astra-special', 'astra-plus', 'astra-combos'].map(f => read(`src/moves/${f}.js`)).join('\n');
const FX_SRC = ['astra', 'astra-combo', 'astra-cine'].map(f => read(`src/fx/${f}.js`)).join('\n')
  + ['astra-rig', 'astra', 'astra-motion'].map(f => read(`src/fighters/draw-${f}.js`)).join('\n');
const SFX_SRC = read('src/audio/sfx-astra.js');

test('todo som, efeito de golpe, impacto, evento e cinemática citado existe', () => {
  const uniq = (src, re) => [...new Set([...src.matchAll(re)].map(m => m[1]))];
  for (const n of uniq(MOVE_SRC + FX_SRC, /(?:sfx: |Sound\.sfx\()'(ast\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(X, t, g\\)`).test(SFX_SRC), `som ${n}`);
  for (const n of uniq(MOVE_SRC, /\bfx: '(ast\w+)'/g)) assert.ok(new RegExp(`\\b${n}: \\(x, y`).test(FX_SRC), `impacto ${n}`);
  const evLines = MOVE_SRC.split('\n').filter(l => /^\s*ev: \[/.test(l)).join('\n');
  for (const n of uniq(evLines, /\[\d+, '(ast\w+)'\]/g).concat(uniq(MOVE_SRC, /name: '(ast\w+)', o:/g))) assert.ok(new RegExp(`\\b${n}\\(`).test(FX_SRC), `efeito de golpe ${n}`);
  for (const n of uniq(MOVE_SRC, /emit\(M, '(ast\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento ${n}`);
  for (const n of uniq(MOVE_SRC.slice(MOVE_SRC.indexOf('CINE.astChart = {')), /'(astX\w+)'/g)) assert.ok(new RegExp(`\\b${n}(\\(|: \\()`).test(FX_SRC), `cinemática ${n}`);
  for (const n of uniq(FX_SRC, /Effects\.spawn\('(ast\w+)'/g)) assert.ok(new RegExp(`FXD\\.${n} =`).test(FX_SRC), `desenho ${n}`);
  for (const id of ['astGuide', 'astLoose', 'astFalling', 'astCross', 'astScorpion', 'astOrionStar', 'astOrionArrow']) assert.ok(FX_SRC.includes(`PROJ.${id}.draw`), `desenho do projétil ${id}`);
  for (const n of uniq(MOVE_SRC, /crossUp\(M, F, O, \d+, '(ast\w+)'/g)) assert.ok(new RegExp(`\\b${n}\\(e`).test(FX_SRC), `evento de troca de lado ${n}`);
});

test('a simulação não lê apresentação nem acaso', () => {
  const src = (MOVE_SRC + read('src/fighters/astra.js')).replace(/\/\/.*$/gm, '');
  for (const bad of ['Math.random', 'Kairos', 'Date.', 'performance.', 'document.', 'Particles', 'Effects.']) assert.ok(!src.includes(bad), bad);
});

test('todos os sons tocam sem erro', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ frequency: param(), detune: {}, gain: param(), Q: {}, pan: param(), playbackRate: param(), connect() {}, start() {}, stop() {} });
  const ac = { currentTime: 0, createOscillator: node, createBufferSource: node, createGain: node, createBiquadFilter: node, createStereoPanner: node, createWaveShaper: () => Object.assign(node(), { curve: null }), createDelay: node, createDynamicsCompressor: node, createConvolver: node };
  const X = { ac, sfx: node(), nb: { duration: 4 }, bb: { duration: 4 }, R: () => 0.5 };
  const { SFX } = vm.runInNewContext(`${read('src/engine/math.js')}\n;${read('src/audio/synth.js')}\n;${read('src/audio/sfx.js')}\n;${SFX_SRC}\n;({ SFX })`);
  const names = Object.keys(SFX).filter(k => k.startsWith('ast'));
  assert.ok(names.length >= 14, `${names.length} sons`);
  for (const k of names) SFX[k](X, 0, 1);
});

// ---------- a vista 4.5 ----------
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function viewCtx() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const alien = new RegExp(`fighters/draw-(${COSMOS_IDS.filter(x => x !== 'astra').join('|')})(-[a-z]+)?\\.js$`);
  const views = all.filter(f => (/src\/(v2|v3|v4)\/(?!kairos|debris)|fighters\/(ragdoll|view|draw[a-z-]*)\.js/.test(f)) && !alien.test(f));
  const ctx = vm.createContext({ console: { log() {}, error: console.error, warn: (...a) => { throw new Error(a.join(' ')); } }, location: { search: '' },
    Particles: { spawn() {}, burst() {} }, PT: {}, Decals: new Proxy({}, { get: () => () => {} }) });
  const code = [...cosmosFiles('astra'), ...views].map(f => `// ---- ${f}\n${fs.readFileSync(path.join(root, f), 'utf8')}`).join('\n;\n');
  const K = vm.runInContext(`${code}\n;({ buildRoster, CHARS, createMatch, stepMatch, createAI, aiInput, makeFighterView, sampleAnim, sampleSkel, jointAt, startMove, NP, IN, drawFighter,
    HAT_LEN: typeof AST_HAT_LEN !== 'undefined' ? AST_HAT_LEN : 0,
    V45: typeof FighterViewV45 !== 'undefined' ? FighterViewV45 : null, MOTION45: typeof MOTION45 !== 'undefined' ? MOTION45 : null })`, ctx, { filename: 'astra-view.js' });
  K.buildRoster();
  return K;
}
function finite(view, label) {
  for (const j of ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) {
    const p = view.S[j];
    assert.ok(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 6000 && Math.abs(p[1]) < 6000, `${label}: ${j} = ${p}`);
  }
}

test('vista 4.5: perfil registrado e esqueleto finito numa partida inteira', () => {
  const K = viewCtx();
  assert.ok(K.MOTION45 && K.MOTION45.astra, 'perfil em MOTION45');
  const M = K.createMatch({ p1: 'astra', p2: 'storm', seed: 9 });
  const vs = M.fighters.map((F, i) => K.makeFighterView(F, i));
  assert.ok(vs[0] instanceof K.V45, 'vista 4.5');
  const ai = [K.createAI(0, 'aggressive', 19), K.createAI(1, 'chaotic', 23)];
  let f = 0;
  while (M.phase !== 'matchEnd' && f < 60 * 60 * 6) {
    K.stepMatch(M, [K.aiInput(ai[0], M), K.aiInput(ai[1], M)]);
    for (const e of M.events) {
      if (e.type === 'hit') vs[e.target].impulse(e, e.dmg);
      if (e.type === 'block' && vs[e.slot].onBlock) vs[e.slot].onBlock(e);
      if (e.type === 'groundBounce' && vs[e.slot].onBounce) vs[e.slot].onBounce(e);
      if (e.type === 'wallBounce' && vs[e.slot].onSplat) vs[e.slot].onSplat(e);
    }
    for (let i = 0; i < 2; i++) vs[i].step(M.fighters[i], M.hitstop > 0);
    if (f % 2 === 0) finite(vs[0], `quadro ${f} (${M.fighters[0].st} ${M.fighters[0].mv})`);
    f++;
  }
  assert.equal(M.phase, 'matchEnd');
});

for (const id of ['H', 'SF', 'L1']) {
  test(`vista 4.5: ${id} chega à pose exata nos quadros ativos`, () => {
    const K = viewCtx();
    const M = K.createMatch({ p1: 'astra', p2: 'storm', seed: 3, skipIntro: true });
    const [F, B] = M.fighters; F.x = -350; B.x = 350;
    const view = K.makeFighterView(F, 0), mv = K.CHARS.astra.moves[id], A = K.CHARS.astra.anims[mv.animId], ref = new Float32Array(K.NP);
    for (let i = 0; i < 20; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); }
    K.startMove(M, F, id, 0);
    let actives = 0;
    for (let i = 0; i < mv.total + 30; i++) {
      K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0);
      if (F.st === 'attack' && F.mv === id && F.mf >= mv.s && F.mf < mv.s + mv.a) {
        actives++;
        K.sampleAnim(A, F.af, ref);
        for (let k = 0; k < K.NP; k++) assert.equal(view.tgt[k], ref[k], `${id} f${F.mf}: canal ${k}`);
      }
      finite(view, `${id} ${i}`);
    }
    assert.ok(actives >= mv.a, `${id}: ativos não vistos (${actives})`);
  });
}

// ---------- a luneta desenhada × a colisão ----------
// A colisão usa a luneta do rig: da ocular (`butt`) à ponta (`tip`), sempre `spearLen` (120). O desenho estica e recolhe
// os gomos numa mola (`aux`), e nos quadros ativos a ponta DESENHADA tem de ser a ponta que colide. Mede-se a ponta
// visível de verdade (`view.extra.tipPt`, gravada pelo desenho da luneta dentro do `drawFighter`), não o alvo da pose.
// Tolerâncias: a ponta desenhada fica a até 1,5 u da ponta do esqueleto (arredondamento); o comprimento desenhado fica a
// até 6 u (5%) dos 120 da colisão, folga só para o amassar e esticar do corpo no 4.5 (o JHD mede 118,5) e muito abaixo do
// `pad` dos golpes de luneta (18 a 30). A distância entre o esqueleto desenhado e a pose da simulação (o atraso do corpo
// no 1º ativo, I-4 da revisão) é do motor e não entra aqui.
const AST_LEN_TOL = 6;
const NOP = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : NOP), apply: () => NOP, set: () => true });
const TUBE_J = new Set(['tip', 'mid']);
const flatSeg = s => (Array.isArray(s) ? s.flatMap(flatSeg) : [s]);
const tubeHit = h => !!h.seg && flatSeg(h.seg).some(j => TUBE_J.has(j));
// as estocadas de caixa: a caixa é o alcance da luneta aberta até o fim
const AST_REACH_IDS = ['SF', 'HD', 'LC', 'LCF', 'LCB'];
const hyp = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// roda o golpe com a vista e o desenho de verdade; chama `each` em todo quadro, com o acerto ativo (ou null)
function scopeRun(K, id, { slot = 0, dist = 700 } = {}, each) {
  const M = K.createMatch({ p1: slot ? 'storm' : 'astra', p2: slot ? 'astra' : 'storm', seed: 3, skipIntro: true });
  const F = M.fighters[slot], O = M.fighters[1 - slot], side = slot ? 1 : -1;
  F.x = side * dist / 2; O.x = -side * dist / 2; F.face = -side; O.face = side;
  const view = K.makeFighterView(F, slot), mv = K.CHARS.astra.moves[id];
  const draw = () => K.drawFighter(NOP, view, view.S, { time: 0, frame: M.frame, alpha: 1, M });
  for (let i = 0; i < 16; i++) { K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); draw(); }
  if (mv.air) { F.y = -240; F.vy = -260; }
  K.startMove(M, F, id, 0);
  for (let i = 0; i < mv.total + 60; i++) {
    K.stepMatch(M, [0, 0]); view.step(F, M.hitstop > 0); draw();
    const on = F.st === 'attack' && F.mv === id;
    const h = on ? mv.hits.find(x => F.mf >= x.f && F.mf < x.f + x.n) || null : null;
    each({ M, F, view, mv, h, on, stop: M.hitstop > 0 });
    if (!on && i > 2) break;
  }
}

test('luneta: nos ativos de luneta a ponta desenhada é a ponta da colisão (1º ativo, slots, viradas e hitstop)', () => {
  const K = viewCtx(), C = K.CHARS.astra, L0 = C.R.spearLen;
  const ids = Object.keys(C.moves).filter(id => C.moves[id].hits.some(tubeHit));
  const bad = [], seen = { n: 0, first: 0, stop: 0, slot1: 0, flip: 0 };
  for (const id of ids) for (const slot of [0, 1]) for (const dist of [700, 110]) {
    let face0 = null;
    scopeRun(K, id, { slot, dist }, ({ F, view, h, stop }) => {
      if (face0 === null && F.mv === id) face0 = F.face;
      if (!h || !tubeHit(h)) return;
      const S = view.S, V = view.extra && view.extra.tipPt;
      assert.ok(V && S.tip && S.butt, `${id}: sem luneta no ativo`);
      const dTip = hyp(V, S.tip), dLen = Math.abs(hyp(V, S.butt) - L0);
      if (dTip > 1.5 || dLen > AST_LEN_TOL) bad.push(`${id} s${slot} d${dist} f${F.mf}: ponta a ${dTip.toFixed(1)} u, comprimento ${hyp(V, S.butt).toFixed(1)} (colisão ${L0})`);
      seen.n++; if (F.mf === h.f) seen.first++; if (stop) seen.stop++; if (slot) seen.slot1++; if (F.face !== face0) seen.flip++;
    });
  }
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length} quadros fora`);
  assert.ok(seen.first >= ids.length && seen.stop > 20 && seen.slot1 > 40 && seen.flip > 0, JSON.stringify(seen));
});

test('luneta: nas estocadas de caixa a ponta desenhada chega à borda da caixa', () => {
  const K = viewCtx();
  const bad = [];
  let n = 0;
  for (const id of AST_REACH_IDS) for (const slot of [0, 1]) for (const dist of [700, 110]) {
    scopeRun(K, id, { slot, dist }, ({ F, view, h }) => {
      if (!h || !h.box) return;
      const S = view.S, V = view.extra && view.extra.tipPt;
      if (!V || Math.abs(S.tip[0] - S.butt[0]) < 0.7 * hyp(S.tip, S.butt)) return;
      const far = F.x + F.face * (h.box[0] + h.box[2]), y0 = F.y + h.box[1], y1 = y0 + h.box[3];
      n++;
      if (Math.abs(V[0] - far) > 2 || V[1] < y0 - 8 || V[1] > y1 + 8) bad.push(`${id} s${slot} d${dist} f${F.mf}: ponta (${V[0].toFixed(0)}, ${V[1].toFixed(0)}), caixa até ${far.toFixed(0)} em y ${y0.toFixed(0)}…${y1.toFixed(0)}`);
    });
  }
  assert.ok(n >= 40, `${n} quadros medidos`);
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length} quadros fora`);
});

test('luneta: fora dos ativos a mola continua (lente perto recolhida, longe aberta; preparo pela mola; sem salto ao sair)', () => {
  const K = viewCtx();
  const idleLen = focus => {
    const M = K.createMatch({ p1: 'astra', p2: 'storm', seed: 3, skipIntro: true }), F = M.fighters[0];
    F.x = -350; M.fighters[1].x = 350;
    K.stepMatch(M, [0, 0]);
    F.astFocus = F.astFocusTo = focus;   // depois do 1º quadro: o round novo devolve a lente ao médio
    const view = K.makeFighterView(F, 0);
    for (let i = 0; i < 90; i++) { K.stepMatch(M, [0, 0]); view.step(F, false); K.drawFighter(NOP, view, view.S, { time: 0, frame: M.frame, alpha: 1, M }); }
    return hyp(view.extra.tipPt, view.S.butt);
  };
  assert.ok(idleLen(2) - idleLen(0) > 30, `parado: perto ${idleLen(0).toFixed(0)}, longe ${idleLen(2).toFixed(0)}`);
  // fora dos ativos o desenho é a mola: L·(0,62 + 0,38·min(1, tel) + 0,8·max(0, tel − 1))·(1 + 0,12·estica)
  const spring = ex => { const t = Math.min(2.2, Math.max(0, ex.tel)); return (0.62 + 0.38 * Math.min(1, t) + 0.8 * Math.max(0, t - 1)) * (1 + 0.12 * ex.stretch); };
  for (const id of ['SF', 'L1', 'H', 'LCF']) {
    const prep = [];
    let prev = null, exits = 0;
    scopeRun(K, id, {}, ({ F, view, h, on, mv }) => {
      const ex = view.extra, len = ex.tipPt ? hyp(ex.tipPt, view.S.butt) : 0;
      if (on && F.mf < mv.s) {
        prep.push(len);
        assert.ok(Math.abs(len - hyp(view.S.tip, view.S.butt) * spring(ex)) < 0.5, `${id} f${F.mf}: o preparo não segue a mola`);
      }
      // cada saída de um ativo continua de onde o desenho estava (a mola parte da trava)
      if (prev && prev.active && !h && on) { exits++; assert.ok(Math.abs(len - prev.len) < 42, `${id} f${F.mf}: salto na saída ${prev.len.toFixed(0)} → ${len.toFixed(0)}`); }
      prev = { len, active: !!h };
    });
    assert.ok(Math.max(...prep) - Math.min(...prep) > 4, `${id}: os gomos não se mexem no preparo (${prep.map(x => x.toFixed(0))})`);
    assert.ok(exits >= 1, `${id}: nenhuma saída de ativo medida`);
  }
});

test('aparelho: salto de posição (troca de lado, round novo) não chicoteia o chapéu nem dá tranco no sextante e na luneta', () => {
  const K = viewCtx();
  const M = K.createMatch({ p1: 'astra', p2: 'storm', seed: 3, skipIntro: true }), F = M.fighters[0];
  F.x = -260; M.fighters[1].x = 260;
  const view = K.makeFighterView(F, 0), ex = view.extra;
  const tick = () => { K.stepMatch(M, [0, 0]); view.step(F, false); };
  tick();
  assert.ok(Math.abs(ex.sext.a) < 0.02, `sextante no primeiro quadro: ${ex.sext.a}`);
  for (let i = 0; i < 80; i++) tick();
  const rope = () => Math.max(...ex.hat.pts.map(p => hyp(p, ex.hat.pts[0])));
  for (const jump of [420, -380]) {
    K.drawFighter(NOP, view, view.S, { time: 0, frame: M.frame, alpha: 1, M });
    assert.ok(ex.tipPt, 'a luneta desenhada grava a ponta');
    F.x += jump;
    for (let i = 0; i < 8; i++) {
      tick();
      if (i === 0) assert.equal(ex.tipPt, null, `salto ${jump}: a ponta desenhada antiga ficou valendo`);
      assert.ok(rope() <= K.HAT_LEN + 4, `salto ${jump}, quadro ${i}: corda do chapéu esticada a ${rope().toFixed(0)}`);
      assert.ok(Math.abs(ex.sext.a) < 0.03, `salto ${jump}, quadro ${i}: sextante ${ex.sext.a.toFixed(3)}`);
      assert.ok(ex.stretch < 0.05, `salto ${jump}, quadro ${i}: luneta esticada ${ex.stretch.toFixed(2)}`);
    }
  }
});

// ---------- Segunda Mira (LF2): a luneta virada bate com a ocular, que está na frente ----------
// A pose astButtStep segura a luneta virada (sa 200: a ocular à frente da mão, a objetiva por cima do ombro, para trás),
// como o Cabo de Luneta (L2). O acerto tem de sair da parte que está na frente e toca o oponente: a ocular (`butt`), e
// nenhum ponto da colisão pode ir para trás da mão. Medido no 1º ativo, nos dois slots (as duas faces), contra storm e
// monk a 90 e 110, na sequência real LF › LF2 › LCF (com a entrada, não com startMove).
const WEAPON_J = new Set(['tip', 'mid', 'butt']);
test('Segunda Mira (LF2): bate com a ocular à frente da mão, nas duas faces, no 1º ativo, e a sequência chega à LCF', () => {
  const K = viewCtx(), C = K.CHARS.astra, mv = C.moves.LF2, h = mv.hits[0], A = C.anims[mv.animId];
  assert.ok(h.seg && !h.box && h.pad <= 22, 'acerto de segmento com a folga de sempre, sem caixa');
  const bad = [];
  let firsts = 0;
  for (const p2 of ['storm', 'monk']) for (const slot of [0, 1]) for (const dist of [90, 110]) {
    const M = K.createMatch({ p1: slot ? p2 : 'astra', p2: slot ? 'astra' : p2, seed: 3, skipIntro: true });
    const F = M.fighters[slot], O = M.fighters[1 - slot], side = slot ? 1 : -1;
    F.x = side * dist / 2; O.x = -side * dist / 2; F.face = -side; O.face = side;
    const view = K.makeFighterView(F, slot), tag = `${p2} s${slot} d${dist}`;
    let got = { LF: 0, LF2: 0 }, lcf = false, first = false;
    for (let i = 0; i < 220 && !lcf; i++) {
      const fwd = O.x >= F.x ? K.IN.RIGHT : K.IN.LEFT, bits = fwd | (i % 3 === 0 ? K.IN.LIGHT : 0), inp = [0, 0];
      inp[slot] = bits;
      K.stepMatch(M, inp); view.step(F, M.hitstop > 0);
      K.drawFighter(NOP, view, view.S, { time: 0, frame: M.frame, alpha: 1, M });
      for (const e of M.events) if (e.type === 'hit' && e.slot === slot && got[e.mv] !== undefined) got[e.mv]++;
      if (F.mv === 'LCF') lcf = true;
      if (first || F.st !== 'attack' || F.mv !== 'LF2' || F.mf !== h.f) continue;
      first = true; firsts++;
      // a colisão (a pose da simulação, na origem, olhando para a direita): a luneta bate, e só na frente da mão
      const Ss = K.sampleSkel(C, A, F.af), pts = flatSeg(h.seg).map(j => [j, K.jointAt(Ss, j)]);
      const front = pts.reduce((a, b) => (b[1][0] > a[1][0] ? b : a));
      if (!pts.some(([j]) => WEAPON_J.has(j))) bad.push(`${tag}: a luneta não está no acerto`);
      for (const [j, p] of pts) if (WEAPON_J.has(j) && p[0] < Ss.hF[0] + 5) bad.push(`${tag}: ${j} da colisão atrás da mão (${(p[0] - Ss.hF[0]).toFixed(0)} u)`);
      if (!WEAPON_J.has(front[0])) bad.push(`${tag}: o ponto mais à frente da colisão é ${front[0]}, não a luneta`);
      // o desenho: a ocular desenhada (S.butt) está entre a mão e o oponente; a objetiva desenhada fica para trás
      const S = view.S, dir = Math.sign(O.x - F.x), tip = view.extra.tipPt;
      if (dir * (S.butt[0] - S.hF[0]) < 10) bad.push(`${tag}: a ocular desenhada não está à frente da mão (${(dir * (S.butt[0] - S.hF[0])).toFixed(0)} u)`);
      if (tip && dir * (tip[0] - S.hF[0]) > 0) bad.push(`${tag}: a objetiva desenhada está na frente, mas não é ela que bate`);
    }
    if (!first) bad.push(`${tag}: o LF2 não saiu`);
    if (!got.LF || !got.LF2) bad.push(`${tag}: acertos LF ${got.LF}, LF2 ${got.LF2}`);
    if (!lcf) bad.push(`${tag}: a sequência não chegou à Linha de Visada`);
  }
  assert.deepEqual(bad, []);
  assert.equal(firsts, 8);
});
