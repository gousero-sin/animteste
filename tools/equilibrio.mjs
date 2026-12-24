// Equilíbrio do elenco: partidas IA x IA entre todos os pares, com os três estilos.
// Mostra a taxa de vitória de cada classe, os combos fluidos que a IA fechou e a mobilidade.
// uso: node tools/equilibrio.mjs [partidas por par = 2] [--nivel dificil] [--regra pvvList|pvvTide|pvvBreak]
//      [--palco <cenário>] [--itens <cenário>] [--elenco monk,tide,...]
// --palco: as partidas no cenário (com os props soltos, sem itens na mão); --itens: idem com os itens na mão ligados
// (src/engine/itens.js; a IA de nível 6 a 9 pega e usa); --elenco: só esses lutadores
import { loadSim, playMatch } from '../tests/harness.mjs';

const S = loadSim();
const args = process.argv.slice(2);
const N = Number(args.find(a => /^\d+$/.test(a)) || 2);
const level = (args.indexOf('--nivel') >= 0 && args[args.indexOf('--nivel') + 1]) || 'normal';
// Palco Vivo: todas as partidas com a regra de palco (sem --regra, nada muda)
const rule = args.indexOf('--regra') >= 0 ? args[args.indexOf('--regra') + 1] : null;
if (rule) {
  const base = S.createMatch;
  S.createMatch = o => base(Object.assign({}, o, { rule }));
  if (base({ p1: 'monk', p2: 'monk', rule }).ruleId !== rule) { console.error('regra desconhecida:', rule); process.exit(1); }
  console.log(`regra de palco: ${rule}`);
}
// cenário com props (e itens na mão, com --itens): sem as duas opções, nada muda
const palco = args.indexOf('--itens') >= 0 ? args[args.indexOf('--itens') + 1] : args.indexOf('--palco') >= 0 ? args[args.indexOf('--palco') + 1] : null;
if (palco) {
  const items = args.indexOf('--itens') >= 0, base = S.createMatch;
  S.createMatch = o => base(Object.assign({}, o, { stage: palco, items }));
  console.log(`cenário ${palco}, itens na mão ${items ? 'ligados' : 'desligados'}`);
}
const only = args.indexOf('--elenco') >= 0 ? args[args.indexOf('--elenco') + 1].split(',') : null;
const roster = Object.keys(S.CHARS).filter(id => !only || only.includes(id)), styles = ['aggressive', 'defensive', 'chaotic'];
const FIN = new Set(['LC', 'LCF', 'LCD', 'LCU', 'LCB', 'KC', 'KCF', 'KCD', 'KCU', 'KCB']);
const wins = {}, games = {}, fins = {}, mob = { airdash: 0, wallJump: 0, itmPick: 0, itmUse: 0 };
for (const id of roster) { wins[id] = 0; games[id] = 0; fins[id] = 0; }
let matches = 0;
for (const p1 of roster) for (const p2 of roster) {
  if (p1 === p2) continue;
  for (let k = 0; k < N; k++) {
    const r = playMatch(S, {
      p1, p2, s1: styles[k % 3], s2: styles[(k + 1) % 3], l1: level, l2: level, seed: 300 + k * 17 + p1.length * 5 + p2.length * 3,
      onFrame: (M) => {
        for (const e of M.events) {
          if (mob[e.type] !== undefined) mob[e.type]++;
          if (e.type === 'move' && FIN.has(e.id)) fins[e.char]++;
        }
      },
    });
    games[p1]++; games[p2]++; matches++;
    if (r.winner >= 0) wins[[p1, p2][r.winner]]++;
  }
}
console.log(`${matches} partidas (nível ${level})`);
for (const id of roster) {
  console.log(`  ${id.padEnd(7)} vitórias ${String(Math.round(wins[id] / games[id] * 100)).padStart(3)}%   combos fluidos por partida ${(fins[id] / games[id]).toFixed(1)}`);
}
console.log(`mobilidade por partida: dash no ar ${(mob.airdash / matches).toFixed(1)}  pulo na parede ${(mob.wallJump / matches).toFixed(1)}`);
if (palco) console.log(`itens por partida: pegos ${(mob.itmPick / matches).toFixed(2)}  usados ${(mob.itmUse / matches).toFixed(2)}`);
