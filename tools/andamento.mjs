// Mede se a luta é dinâmica, sem navegador: CPU contra CPU, três partidas por lutador. Mostra quem tem tempo morto (nenhum
// golpe, bloqueio, projétil ou troca), rounds decididos no relógio e partidas longas demais.
// uso: node tools/andamento.mjs [--nivel 6] [--segundos 50] [--fatia 0/1]
import { loadSim } from '../tests/harness.mjs';

const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const level = Number(opt('nivel', 6)), budget = Number(opt('segundos', 50)) * 1000, [part, parts] = opt('fatia', '0/1').split('/').map(Number);
const DEAD = 150;                                              // 2,5 s sem nada acontecer já é tempo morto
const CONTACT = new Set(['hit', 'block', 'parry', 'guardBreak', 'ko', 'super', 'superHit']);
const S = loadSim(), R = Object.keys(S.CHARS), styles = ['aggressive', 'defensive', 'chaotic'], per = {}, t0 = performance.now();
let games = 0;
for (let k = 0; k < 3; k++) for (const [i, p1] of R.entries()) {
  if (i % parts !== part || performance.now() - t0 > budget) continue;
  const p2 = R[(i + 7 + k * 23) % R.length], M = S.createMatch({ p1, p2, seed: 11 + i * 3 + k, skipIntro: true });
  const ai = [S.createAI(0, styles[k], i + 1, level), S.createAI(1, styles[(k + 1) % 3], i + 5, level)];
  let quiet = 0, dead = 0, worst = 0, fight = 0, hits = 0, moves = 0, time = 0, f = 0, was = M.phase;
  while (M.phase !== 'matchEnd' && f++ < 40000) {
    S.stepMatch(M, [S.aiInput(ai[0], M), S.aiInput(ai[1], M)]);
    let live = false;
    for (const e of M.events) { if (CONTACT.has(e.type)) { live = true; hits += e.type === 'hit'; } if (e.type === 'move') moves++; if (e.type === 'timeout' || e.type === 'timeUp') time++; }
    if (was === 'fight' && M.phase !== 'fight' && M.timer <= 0) time++;
    was = M.phase;
    if (M.phase !== 'fight' || M.cine) { quiet = 0; continue; }   // a cinemática do supremo não é tempo morto
    fight++; quiet = live ? 0 : quiet + 1; if (quiet > DEAD) dead++; worst = Math.max(worst, quiet);
  }
  games++;
  for (const p of [p1, p2]) { const q = per[p] ??= { n: 0, fight: 0, dead: 0, worst: 0, hits: 0, moves: 0, time: 0, rounds: 0 }; q.n++; q.fight += fight; q.dead += dead; if (worst > q.worst) { q.worst = worst; q.with = p === p1 ? p2 : p1; } q.hits += hits; q.moves += moves; q.time += time; q.rounds += M.wins ? M.wins[0] + M.wins[1] : 0; }
}
const rows = Object.entries(per).map(([id, q]) => ({ id, morto: 100 * q.dead / q.fight, pior: q.worst / 60, com: q.with, round: q.fight / 60 / Math.max(1, q.rounds), acertos: q.hits / (q.fight / 60), relogio: q.time }));
const avg = k => rows.reduce((a, r) => a + r[k], 0) / rows.length, f1 = v => v.toFixed(1);
console.log(`${games} partidas, nível ${level}, ${((performance.now() - t0) / 1000).toFixed(0)} s · tempo morto ${f1(avg('morto'))}% · round ${f1(avg('round'))} s · ${avg('acertos').toFixed(2)} acertos/s · rounds no relógio ${rows.reduce((a, r) => a + r.relogio, 0) / 2}`);
const show = (title, list) => console.log(title + '\n  ' + list.map(r => `${r.id} morto ${f1(r.morto)}% pior ${f1(r.pior)} s (${r.com}) round ${f1(r.round)} s ${r.acertos.toFixed(2)}/s`).join('\n  '));
show('mais tempo morto:', [...rows].sort((a, b) => b.morto - a.morto).slice(0, 14));
show('rounds mais longos:', [...rows].sort((a, b) => b.round - a.round).slice(0, 8));
show('rounds mais curtos:', [...rows].sort((a, b) => a.round - b.round).slice(0, 6));
