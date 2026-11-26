// Equilíbrio só da Chapeuzinho Verde (versão final): IA x elenco (fora da obra), nível normal, dos dois lados e nos três
// estilos, e a mecânica medida: ecos nascidos/firmados/quebrados por round, quantos o rival quebra, Herdeiras por
// partida. No fim, contra três robôs roteirizados: o que só ataca de frente, o que dá a volta por cima dela e o que abre
// com golpe limpo rápido.
// uso: node tools/equilibrio-hood.mjs [partidas por lado = 2] [nivel = normal]
import { loadFinal } from '../tests/final-harness.mjs';
import { playMatch } from '../tests/harness.mjs';

const S = loadFinal('hood');
const N = Number(process.argv[2] || 2), level = process.argv[3] || 'normal';
const styles = ['aggressive', 'defensive', 'chaotic'];
const roster = Object.keys(S.CHARS).filter(k => k !== 'hood');
let w = 0, g = 0, rounds = 0;
const per = {}, mech = { born: 0, kept: 0, broken: 0, heirs: 0, offers: 0 };
const tally = (F, M) => { for (const k of ['born', 'kept', 'broken']) mech[k] += F['chv' + k[0].toUpperCase() + k.slice(1)] || 0; mech.heirs += F.chvHeirs || 0; mech.offers += F.chvOffers || 0; rounds += M.history ? M.history.length : 1; };
for (const foe of roster) {
  per[foe] = [0, 0];
  for (let k = 0; k < N; k++) for (const side of [0, 1]) {
    const p = side === 0 ? ['hood', foe] : [foe, 'hood'];
    const r = playMatch(S, { p1: p[0], p2: p[1], s1: styles[k % 3], s2: styles[(k + 1) % 3], l1: level, l2: level, seed: 900 + k * 31 + foe.length * 7 + side });
    g++; per[foe][1]++;
    if (r.winner === side) { w++; per[foe][0]++; }
    tally(r.M.fighters[side], r.M);
  }
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : '0') + '%';
console.log(`hood ${level}: ${w}/${g} = ${pct(w, g)}`);
console.log(Object.entries(per).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join('  '));
console.log(`por round: ecos nascidos ${(mech.born / rounds).toFixed(2)}, firmados ${(mech.kept / rounds).toFixed(2)}, quebrados ${(mech.broken / rounds).toFixed(2)} (o rival quebra ${pct(mech.broken, mech.born)}); Herdeiras por partida ${(mech.heirs / g).toFixed(2)}, Oferendas ${(mech.offers / g).toFixed(2)}`);

// robôs roteirizados (sem IA do lado dele): 'frente' anda até ela e alterna leve, pesado e chute; 'volta' pula por cima
// dela para bater do outro lado (onde o eco está) e 'limpo' entra correndo e abre com o leve mais rápido, sem esperar
const bots = {
  frente: (A, B, f, S) => { const toward = A.x < B.x ? S.IN.LEFT : S.IN.RIGHT, near = Math.abs(A.x - B.x) < 150; return near ? (f % 24 === 0 ? [S.IN.LIGHT, S.IN.HEAVY, S.IN.KICK][(f / 24) % 3] : 0) : toward; },
  volta: (A, B, f, S) => {
    const toward = A.x < B.x ? S.IN.LEFT : S.IN.RIGHT, d = Math.abs(A.x - B.x);
    if (B.y < -20) return toward | (f % 6 === 0 ? S.IN.KICK : 0);
    if (d < 200 && f % 40 < 3) return S.IN.UP | toward;
    return d < 110 ? (f % 10 === 0 ? S.IN.HEAVY : 0) : toward;
  },
  limpo: (A, B, f, S) => { const toward = A.x < B.x ? S.IN.LEFT : S.IN.RIGHT, d = Math.abs(A.x - B.x); return d < 120 ? (f % 9 === 0 ? S.IN.LIGHT : 0) : (f % 30 < 2 ? 0 : toward); },
};
for (const [name, bot] of Object.entries(bots)) {
  let rw = 0, rg = 0, rb = 0, rk = 0, rbr = 0;
  for (const foe of ['storm', 'kane', 'koi', 'tide', 'reaper']) for (let k = 0; k < 2; k++) {
    const M = S.createMatch({ p1: 'hood', p2: foe, seed: 70 + k });
    const ai = S.createAI(0, styles[k % 3], 11 + k, level);
    let f = 0;
    while (M.phase !== 'matchEnd' && f < 60 * 60 * 8) {
      const [A, B] = M.fighters;
      S.stepMatch(M, [S.aiInput(ai, M), bot(A, B, f, S)]);
      f++;
    }
    rg++; if (M.winner === 0) rw++;
    rb += M.fighters[0].chvBorn; rk += M.fighters[0].chvKept; rbr += M.fighters[0].chvBroken;
  }
  console.log(`robô ${name}: ${rw}/${rg} = ${pct(rw, rg)}; ecos ${rb} nascidos, ${rk} firmados, ${rbr} quebrados`);
}
