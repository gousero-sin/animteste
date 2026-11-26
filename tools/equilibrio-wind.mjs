// Equilíbrio só do Monge do Vento (versão final): IA x elenco (fora da obra), nível normal, os dois lados (slot 0 e
// slot 1) e estilos alternados. O vencedor é M.winner comparado ao slot em que o Monge jogou naquela partida. Mostra a
// tabela inteira por rival e a mecânica (Força média, viradas, Vento Cruzado e Calmarias por partida).
// uso: node tools/equilibrio-wind.mjs [partidas por lado = 4] [semente = 300] [nivel = normal]
import { loadFinal } from '../tests/final-harness.mjs';
import { playMatch } from '../tests/harness.mjs';

const S = loadFinal('wind');
const N = Number(process.argv[2] || 4), SEED = Number(process.argv[3] || 300), level = process.argv[4] || 'normal';
const styles = ['aggressive', 'defensive', 'chaotic'];
const roster = Object.keys(S.CHARS).filter(k => k !== 'wind');
let w = 0, g = 0;
const per = {}, mech = { forca: 0, frames: 0, turns: 0, cross: 0, calm: 0 };
for (const foe of roster) {
  per[foe] = [0, 0];
  for (let k = 0; k < N; k++) for (const side of [0, 1]) {
    const p = side === 0 ? ['wind', foe] : [foe, 'wind'];
    const sw = styles[k % 3], sf = styles[(k + 1) % 3];
    const r = playMatch(S, {
      p1: p[0], p2: p[1], s1: side === 0 ? sw : sf, s2: side === 0 ? sf : sw, l1: level, l2: level,
      seed: SEED + k * 37 + foe.length * 7 + side * 3,
      onFrame: M => {
        const F = M.fighters[side];
        if (M.phase === 'fight') { mech.forca += F.vntForca || 0; mech.frames++; }
        for (const e of M.events) {
          if (e.slot !== side) continue;
          if (e.type === 'vntTurn') mech.turns++;
          else if (e.type === 'vntCross') mech.cross++;
          else if (e.type === 'vntCalm') mech.calm++;
        }
      },
    });
    g++; per[foe][1]++;
    if (r.winner === side) { w++; per[foe][0]++; }
  }
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : '0') + '%';
console.log(`wind ${level} (semente ${SEED}, ${N} por lado): ${w}/${g} = ${pct(w, g)}`);
const rows = Object.entries(per).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]);
for (let i = 0; i < rows.length; i += 6) console.log('  ' + rows.slice(i, i + 6).map(([k, v]) => `${k.padEnd(9)} ${v[0]}/${v[1]}`).join('  '));
console.log(`mecânica por partida: Força média ${(mech.forca / Math.max(1, mech.frames)).toFixed(2)}, viradas ${(mech.turns / g).toFixed(2)}, Vento Cruzado ${(mech.cross / g).toFixed(2)}, Calmarias ${(mech.calm / g).toFixed(2)}`);
