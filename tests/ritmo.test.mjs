// Ritmo (src/engine/ritmo.js): a resolução só cai quando o jogo perde os 60 quadros E quando cair ajuda.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const code = fs.readFileSync(new URL('../src/engine/ritmo.js', import.meta.url), 'utf8');
const fresh = () => vm.runInContext(code + '\n;Ritmo', vm.createContext({}));
const HZ60 = 1000 / 60;
// alimenta `secs` segundos de quadros; gap(i) = intervalo do quadro i; devolve as decisões tomadas
function feed(R, secs, gap, quality) {
  const out = [];
  for (let t = 0, i = 0; t < secs * 1000; i++) { const g = gap(i); t += g; const d = R.tick(g, quality.q); if (d) { quality.q = d; out.push(d); } }
  return out;
}

test('tela de 120 Hz a 95 quadros por segundo não derruba a resolução', () => {
  const R = fresh(), q = { q: 1 };
  assert.deepEqual(feed(R, 60, i => (i % 4 === 0 ? 16.7 : 8.35), q), []);
  assert.equal(q.q, 1);
});

test('60 quadros cravados não mudam nada', () => {
  const R = fresh(), q = { q: 1 };
  assert.deepEqual(feed(R, 60, () => HZ60, q), []);
});

test('uma travada isolada não conta como lentidão', () => {
  const R = fresh(), q = { q: 1 };
  assert.deepEqual(feed(R, 60, i => (i % 200 === 199 ? 250 : HZ60), q), []);
});

test('lentidão que melhora com menos pixels desce até caber e para', () => {
  const R = fresh(), q = { q: 1 };
  const seen = feed(R, 60, () => (q.q > 0.75 ? 26 : HZ60), q);
  assert.ok(seen.length >= 2, `decisões: ${seen}`);
  assert.ok(q.q <= 0.75 && q.q >= 0.6, `terminou em ${q.q}`);
});

test('lentidão que não depende de pixels devolve a nitidez e não insiste', () => {
  const R = fresh(), q = { q: 1 };
  const seen = feed(R, 120, () => 33.3, q); // navegador limitado a 30 quadros (modo de economia)
  assert.equal(q.q, 1);
  assert.ok(seen.length <= 4, `ficou trocando de resolução: ${seen}`);
});

test('a resolução volta quando a máquina folga, sem vaivém', () => {
  const R = fresh(), q = { q: 1 };
  let busy = true;
  feed(R, 20, () => (busy && q.q > 0.85 ? 26 : HZ60), q);
  assert.ok(q.q < 1);
  busy = false;
  feed(R, 90, () => HZ60, q);
  assert.equal(q.q, 1);
  // subir sempre quebra: cada nova tentativa espera mais que a anterior
  const P = fresh(), p = { q: 1 };
  const flips = feed(P, 300, () => (p.q > 0.85 ? 26 : HZ60), p);
  assert.ok(flips.length <= 12, `${flips.length} trocas em 5 minutos`);
});

test('descansar zera a janela sem mexer na qualidade', () => {
  const R = fresh(), q = { q: 1 };
  feed(R, 3, () => 30, q);
  R.rest();
  assert.deepEqual(feed(R, 1.5, () => 30, q), []);
});

test('trocar de tela descarta a prova em andamento e encurta a desistência', () => {
  const heavy = q => (q > 0.7 ? 26 : HZ60);
  const R = fresh(), q = { q: 1 };
  feed(R, 5, i => (i % 3 ? HZ60 : 26), q);            // título um pouco lento: desceu e ia conferir
  assert.ok(q.q < 1);
  R.newScreen();
  assert.equal(R.trial, null);
  feed(R, 30, () => heavy(q.q), q);                   // luta pesada: tem de descer até caber
  assert.ok(q.q <= 0.7, `ficou em ${q.q}`);
  R.hold = 60; R.newScreen();
  assert.ok(R.hold <= 3);
});
