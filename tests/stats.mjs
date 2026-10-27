// Estatísticas de partidas IA x IA (balanceamento): node tests/stats.mjs [n_por_confronto]
import { loadSim, playMatch } from './harness.mjs';

const S = loadSim();
const N = Number(process.argv[2] || 6);
const roster = Object.keys(S.CHARS);
const styles = ['aggressive', 'defensive', 'chaotic'];
const wins = {};
const total = { frames: 0, matches: 0, hit: 0, block: 0, parry: 0, guardBreak: 0, wallBounce: 0, groundBounce: 0, tech: 0, maxCombo: 0, timeouts: 0 };
const moveUse = {};
for (const p1 of roster) for (const p2 of roster) {
  for (let k = 0; k < N; k++) {
    const s1 = styles[k % 3], s2 = styles[(k + 1) % 3];
    const r = playMatch(S, { p1, p2, s1, s2, seed: 100 + k * 13 + p1.length * 7 + p2.length });
    total.matches++; total.frames += r.frames;
    for (const key of ['hit', 'block', 'parry', 'guardBreak', 'wallBounce', 'groundBounce', 'tech']) total[key] += r.counts[key];
    total.maxCombo = Math.max(total.maxCombo, r.counts.maxCombo);
    total.timeouts += r.rounds.filter(x => x.how === 'timeup').length;
    const w = r.winner >= 0 ? [p1, p2][r.winner] + '(' + (r.winner ? s2 : s1) + ')' : 'empate';
    wins[w] = (wins[w] || 0) + 1;
    for (const [m, c] of Object.entries(r.counts.moves)) moveUse[m] = (moveUse[m] || 0) + c;
  }
}
const per = k => (total[k] / total.matches).toFixed(1);
console.log(`partidas: ${total.matches}  duração média: ${(total.frames / total.matches / 60).toFixed(1)} s  rounds por tempo: ${total.timeouts}`);
console.log(`por partida → acertos ${per('hit')}  bloqueios ${per('block')}  aparos ${per('parry')}  guardas quebradas ${per('guardBreak')}  quiques parede ${per('wallBounce')} chão ${per('groundBounce')}  techs ${per('tech')}  maior combo ${total.maxCombo}`);
console.log('vitórias:', Object.entries(wins).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join('  '));
console.log('uso de golpes:', Object.entries(moveUse).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' '));
