// Equilíbrio dos itens do cenário (src/engine/itens.js): o item ajuda sem decidir a luta?
// 1. Robôs roteirizados no espelho (mesmo lutador dos dois lados): o Coletor busca, pega e usa todo item que vê; o Puro
//    nunca pega. Os dois lutam com o mesmo roteiro de golpes. Os lados trocam a cada partida.
// 2. IA de nível 6 com itens contra IA de nível 6 que ignora os itens (AI.noItems), também no espelho.
// Mostra a taxa de vitória de quem usa item, a diferença média de vida no fim dos rounds e quanto do dano veio de item.
// uso: node tools/itens-robos.mjs [partidas por lutador e cenário = 2] [--elenco monk,tide,...] [--cenarios storm,beco,...]
//      [--nivel 6] [--so robos|ia]
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from '../tests/harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = simFiles().map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
const S = vm.runInContext(code + '\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, CHARS, IN, STAGE_PROPS, itmHeld })', vm.createContext({ console }), { filename: 'itens-robos.js' });
S.buildRoster();
const I = S.IN;
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const N = Number(args.find(a => /^\d+$/.test(a)) || 2);
const roster = (opt('--elenco', 'monk,tide,ice,storm,ronin,wind,yong,destiny,hood,lava')).split(',').filter(id => S.CHARS[id]);
const stages = (opt('--cenarios', 'temple,storm,lava,beco,necropole,lunar,conves,lux')).split(',').filter(id => S.STAGE_PROPS[id]);
const level = Number(opt('--nivel', 6));
const only = opt('--so', null);
const MAX_FRAMES = 60 * 60 * 6;

// roteiro de luta comum aos dois robôs (semente fixa): chega perto, golpeia, defende e recua
function brawler(seed) {
  let s = seed >>> 0, cur = 0, hold = 0;
  const R = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) / 16777216; };
  return (M, F, O) => {
    const fwd = O.x >= F.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT, dist = Math.abs(O.x - F.x);
    if (hold-- > 0) return cur;
    const r = R();
    if (dist > 170) { cur = r < 0.08 ? fwd | I.DASH : fwd; hold = 4; return cur; }
    if (O.st === 'attack' && r < 0.45) { cur = I.BLOCK; hold = 10; return cur; }
    const T = [I.LIGHT, I.LIGHT, I.KICK, I.HEAVY, I.LIGHT | fwd, I.KICK | I.DOWN, I.HEAVY | I.UP, I.SPECIAL, back, I.BLOCK];
    cur = T[Math.floor(r * T.length) % T.length];
    hold = cur === back ? 6 : cur === I.BLOCK ? 8 : 2;
    return cur;
  };
}

// o Coletor: o mesmo roteiro, mais buscar, pegar e usar item
function collector(seed) {
  const base = brawler(seed);
  let plan = [];
  return (M, F, O) => {
    if (plan.length) return plan.shift();
    const dist = Math.abs(O.x - F.x), fwd = O.x >= F.x ? I.RIGHT : I.LEFT, back = fwd === I.RIGHT ? I.LEFT : I.RIGHT;
    const pr = S.itmHeld(M, F.slot);
    const free = ['idle', 'walk', 'run', 'brake', 'land', 'block'].includes(F.st) && F.y >= -2;
    if (!pr && free && dist > 200) {
      let best = null;
      for (const q of M.props) {
        if (q.dead || q.itmBy >= 0 || q.itmArm >= 0 || q.heldBy >= 0 || q.thrownBy >= 0 || q.y < -2 || q.age < 16) continue;
        if (!best || Math.abs(q.x - F.x) < Math.abs(best.x - F.x)) best = q;
      }
      // vai buscar o que está do seu lado da arena (mais perto dele que do rival)
      if (best && Math.abs(best.x - F.x) < 450 && Math.abs(best.x - F.x) + 80 < Math.abs(best.x - O.x)) {
        if (Math.abs(best.x - F.x) <= 40 + best.w / 2) { plan = [I.DOWN | I.BLOCK, 0, 0, 0]; return I.DOWN | I.BLOCK; }
        return best.x > F.x ? I.RIGHT : I.LEFT;
      }
    }
    if (pr && free) {
      if (pr.itmUse === 'throw' && dist > 200 && dist < 620) { plan = [I.HEAVY, 0, 0, 0, 0, 0]; return I.HEAVY; }
      if (pr.itmUse === 'trap' && dist > 260) { plan = [I.HEAVY, 0, 0, 0, 0, 0, back, back, back, back, back, back]; return I.HEAVY; }
      if (pr.itmUse === 'swing' && dist < 200) { plan = [0, 0, 0]; return dist < 120 ? I.HEAVY | I.UP : I.HEAVY; }
    }
    // armadilha própria com o rival em cima: chuta
    for (const q of M.props) if (!q.dead && q.itmArm === F.slot && Math.abs(q.x - F.x) < 120 && Math.abs(O.x - q.x) < 100 && Math.sign(q.x - F.x) === Math.sign(O.x - F.x)) return I.KICK;
    return base(M, F, O);
  };
}

const EV = {};
function itemDmg(e) { return e.type === 'hit' && typeof e.mv === 'string' && /^(itm_|prp_)/.test(e.mv); }

function play(p, stage, seed, mk) {
  const M = S.createMatch({ p1: p, p2: p, seed, stage, skipIntro: true, items: true });
  const ctl = mk(M);
  const tally = { dmg: [0, 0], itemDmg: [0, 0], picks: [0, 0], hpDiff: 0, rounds: 0 };
  let f = 0;
  while (M.phase !== 'matchEnd' && f++ < MAX_FRAMES) {
    S.stepMatch(M, [ctl[0](M, M.fighters[0], M.fighters[1]), ctl[1](M, M.fighters[1], M.fighters[0])]);
    for (const e of M.events) {
      if (e.type === 'hit') { tally.dmg[e.slot] += e.dmg; if (itemDmg(e)) { tally.itemDmg[e.slot] += e.dmg; const k = 'acerto:' + e.mv.replace(/^prp_.*/, 'arremesso'); EV[k] = (EV[k] || 0) + 1; } }
      if (e.type === 'itmPick') tally.picks[e.slot]++;
      if (/^itm|prpBreak/.test(e.type)) { const k = e.type + (e.why ? ':' + e.why : '') + (e.use ? ':' + e.use : ''); EV[k] = (EV[k] || 0) + 1; }
    }
  }
  return { M, tally };
}

function report(title, rows) {
  let wins = 0, games = 0, dmgItem = 0, dmgAll = 0, picks = 0, hpd = 0, rounds = 0;
  for (const r of rows) { games++; wins += r.win; dmgItem += r.itemDmg; dmgAll += r.dmg; picks += r.picks; hpd += r.hpd; rounds++; }
  console.log(`\n${title}: ${games} partidas`);
  console.log(`  vitórias de quem usa item: ${(wins / games * 100).toFixed(1)}%`);
  console.log(`  itens pegos por partida: ${(picks / games).toFixed(2)}   dano de item / dano total de quem usa: ${(dmgItem / Math.max(1, dmgAll) * 100).toFixed(1)}%`);
  console.log(`  vida no fim (quem usa − quem não usa), média por partida: ${(hpd / games).toFixed(0)}`);
  const by = {};
  for (const r of rows) { const k = r.p; by[k] = by[k] || [0, 0]; by[k][0] += r.win; by[k][1]++; }
  console.log('  por lutador: ' + Object.entries(by).map(([k, v]) => `${k} ${Math.round(v[0] / v[1] * 100)}%`).join('  '));
  if (args.includes('--eventos')) console.log('  eventos: ' + Object.entries(EV).sort().map(([k, v]) => `${k} ${v}`).join('  '));
  for (const k in EV) delete EV[k];
}

function series(kind) {
  const rows = [];
  for (const p of roster) for (const stage of stages) for (let k = 0; k < N; k++) {
    const side = k % 2; // lado de quem usa item
    const seed = 900 + k * 37 + p.length * 11 + stage.length * 7;
    const mk = M => {
      if (kind === 'robos') return side === 0 ? [collector(seed), brawler(seed + 1)] : [brawler(seed + 1), collector(seed)];
      const a = S.createAI(0, 'aggressive', seed, level), b = S.createAI(1, 'aggressive', seed + 1, level);
      (side === 0 ? b : a).noItems = true;
      return [(Mx) => S.aiInput(a, Mx), (Mx) => S.aiInput(b, Mx)];
    };
    const { M, tally } = play(p, stage, seed, mk);
    const win = M.winner === side ? 1 : M.winner === 1 - side ? 0 : 0.5;
    rows.push({ p, stage, win, dmg: tally.dmg[side], itemDmg: tally.itemDmg[side], picks: tally.picks[side], hpd: M.fighters[side].hp - M.fighters[1 - side].hp });
  }
  return rows;
}

console.log(`elenco ${roster.join(',')}  cenários ${stages.join(',')}  ${N} por combinação`);
if (only !== 'ia') report('Robôs: Coletor x Puro (espelho)', series('robos'));
if (only !== 'robos') report(`IA nível ${level} com itens x IA nível ${level} sem itens (espelho)`, series('ia'));
