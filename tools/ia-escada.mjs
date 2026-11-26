// Escada da IA: cada nível contra o de baixo e contra níveis bem mais fracos, em pares variados do
// elenco, trocando de lado a cada partida. Serve para conferir que subir de nível vence de verdade.
// uso: node tools/ia-escada.mjs [partidas por confronto = 24] [--matriz]
import { loadSim, playMatch } from '../tests/harness.mjs';

const S = loadSim();
const args = process.argv.slice(2);
const N = Number(args.find(a => /^\d+$/.test(a)) || 24);
const roster = Object.keys(S.CHARS), styles = ['aggressive', 'defensive', 'chaotic'];

function duel(hi, lo, n) {
  let won = 0, draws = 0;
  for (let k = 0; k < n; k++) {
    const p1 = roster[k % roster.length], p2 = roster[(k * 7 + 3) % roster.length];
    const hiFirst = k % 2 === 0;
    const r = playMatch(S, {
      p1, p2: p2 === p1 ? roster[(k + 1) % roster.length] : p2, s1: styles[k % 3], s2: styles[(k + 1) % 3],
      l1: hiFirst ? hi : lo, l2: hiFirst ? lo : hi, seed: 900 + k * 13 + hi * 101 + lo,
    });
    if (r.winner < 0) draws++;
    else if (r.winner === (hiFirst ? 0 : 1)) won++;
  }
  return { won, draws, n };
}

const pct = r => `${String(Math.round(r.won / r.n * 100)).padStart(3)}%`;
if (args.includes('--matriz')) {
  console.log('vitórias do nível da linha contra o da coluna\n     ' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => String(l).padStart(4)).join(' '));
  for (let a = 9; a >= 2; a--) {
    const row = [];
    for (let b = 1; b < a; b++) row.push(pct(duel(a, b, N)));
    console.log(`  ${a}  ${row.join(' ')}`);
  }
} else {
  for (let lv = 2; lv <= 9; lv++) console.log(`nível ${lv} contra ${lv - 1}: ${pct(duel(lv, lv - 1, N))}`);
  for (const [a, b] of [[9, 1], [9, 4], [9, 6], [8, 4], [7, 3], [6, 2]]) console.log(`nível ${a} contra ${b}: ${pct(duel(a, b, N))}`);
}
