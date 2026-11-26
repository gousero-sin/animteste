// Equilíbrio do Rōnin da Lâmina Guiada contra o elenco fora da obra da versão final (IA x IA, nível normal, os três
// estilos, os dois lados). Mostra a taxa de vitória, o placar por rival e os combos fluidos que a IA dele fechou.
// uso: node tools/equilibrio-ronin.mjs [partidas por rival e lado = 2] [--nivel normal] [--ficha]
//   --ficha  roda com os números de base da ficha (hp 1000 e os danos/stun da tabela de golpes de corpo), para comparar
import { loadFinal, FINAL_IDS } from '../tests/final-harness.mjs';
import { playMatch } from '../tests/harness.mjs';

const args = process.argv.slice(2);
const N = Number(args.find(a => /^\d+$/.test(a)) || 2);
const level = (args.indexOf('--nivel') >= 0 && args[args.indexOf('--nivel') + 1]) || 'normal';
const S = loadFinal('ronin');
// a tabela da ficha (docs/final45/ficha-ronin.md): golpe → [dano, stun] (null = não muda)
const FICHA = {
  L1: [26, 15], L2: [30, 16], H: [70, 22], HU: [56, 24], LF: [40, 18], LU: [38, 18], LD: [34, 17], LB: [40, 18],
  K: [28, 15], KD: [36, null], KF: [44, 20], KU: [40, 22], KB: [46, 20],
};
if (args.includes('--ficha')) {
  const C = S.CHARS.ronin;
  C.stats.hp = 1000; C.moves.H.r = 22;
  for (const [id, [dmg, stun]] of Object.entries(FICHA)) for (const h of C.moves[id].hits) { h.dmg = dmg; if (stun !== null) h.stun = stun; }
  console.log('números da ficha');
}
const roster = Object.keys(S.CHARS).filter(id => id !== 'ronin' && !FINAL_IDS.includes(id));
const styles = ['aggressive', 'defensive', 'chaotic'];
const FIN = /^(LC|KC)[FDUB]?$/;
let w = 0, g = 0;
const per = {}, fins = {}, skip = {};
for (const o of roster) for (let k = 0; k < N; k++) for (const side of [0, 1]) {
  const p1 = side ? o : 'ronin', p2 = side ? 'ronin' : o;
  // um rival que outro agente está reescrevendo agora pode quebrar no meio: a partida sai da conta e o rival é anotado
  let r;
  try { r = playMatch(S, {
    p1, p2, s1: styles[k % 3], s2: styles[(k + 1) % 3], l1: level, l2: level, seed: 300 + k * 17 + o.length * 5 + side,
    onFrame: M => { for (const e of M.events) if (e.type === 'move' && e.char === 'ronin' && FIN.test(e.id)) fins[e.id] = (fins[e.id] || 0) + 1; },
  }); } catch (err) { skip[o] = String(err.message || err).slice(0, 60); continue; }
  g++; per[o] = per[o] || [0, 0]; per[o][1]++;
  if (r.winner === side) { w++; per[o][0]++; }
}
console.log(`RŌNIN ${(100 * w / g).toFixed(1)}% (${w}/${g}, nível ${level})`);
console.log(Object.entries(per).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(' · '));
console.log('combos fluidos fechados:', JSON.stringify(fins));
if (Object.keys(skip).length) console.log('rivais fora da conta (quebraram no meio):', JSON.stringify(skip));
