// Verificador das sequências por direção: para cada botão (leve, chute) e direção (parado, → ↓ ↑ ←)
// aperta a mesma entrada várias vezes contra um boneco parado e mostra os golpes que saíram,
// quantos acertos cada um teve e se a sequência chegou ao combo fluido.
// uso: node tools/strings.mjs [classe] [--alvo monk] [--dist 110] [--parede] [--v] [--regra pvvList|pvvTide|pvvBreak]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSim } from '../tests/harness.mjs';

const S = loadSim();
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const only = args[0] && !args[0].startsWith('--') ? args[0] : null;
const target = opt('--alvo', 'monk');
const dist = Number(opt('--dist', 110));
const wall = args.includes('--parede');
const verbose = args.includes('--v');
const rule = opt('--regra', undefined); // Palco Vivo: regra de palco ligada (sem --regra, nada muda)
const NEXT = { L1: 'L2', LF: 'LF2', LD: 'LD2', LU: 'LU2', LB: 'LB2', K: 'K2', KF: 'KF2', KD: 'KD2', KU: 'KU2', KB: 'KB2' };
const FIN = { L1: 'LC', LF: 'LCF', LD: 'LCD', LU: 'LCU', LB: 'LCB', K: 'KC', KF: 'KCF', KD: 'KCD', KU: 'KCU', KB: 'KCB' };
const DIRS = [['', 0], ['F', 'f'], ['D', S.IN.DOWN], ['U', S.IN.UP], ['B', 'b']];
const BTNS = [['L', S.IN.LIGHT, 'L1'], ['K', S.IN.KICK, 'K']];

export function runString(cls, first, opts = {}) {
  const bit = first[0] === 'L' ? S.IN.LIGHT : S.IN.KICK;
  const d = first.length > 1 && first !== 'L1' ? first[1] : '';
  const dirBit = (DIRS.find(x => x[0] === d) || DIRS[0])[1];
  const M = S.createMatch({ p1: cls, p2: opts.target || target, seed: 3, skipIntro: true, rule: opts.rule || rule });
  const [A, B] = M.fighters;
  const gap = opts.dist || dist;
  if (opts.wall || wall) { B.x = 960; A.x = 960 - gap; } else { A.x = -gap / 2; B.x = gap / 2; }
  A.face = 1; B.face = -1;
  const seq = [];
  let dmg = 0, maxCombo = 0, lastMv = null, lastMf = 0;
  const trace = [];
  for (let i = 0; i < 240; i++) {
    const fwd = B.x >= A.x ? S.IN.RIGHT : S.IN.LEFT, back = fwd === S.IN.RIGHT ? S.IN.LEFT : S.IN.RIGHT;
    const dir = dirBit === 'f' ? fwd : dirBit === 'b' ? back : dirBit;
    const press = i % 3 === 0 && i < 150;
    S.stepMatch(M, [dir | (press ? bit : 0), 0]);
    if (A.mv && (A.mv !== lastMv || A.mf < lastMf)) seq.push({ id: A.mv, f: i, hits: 0 });
    lastMv = A.mv; lastMf = A.mf;
    for (const e of M.events) {
      if (e.type === 'hit' && e.slot === 0) { dmg += e.dmg; maxCombo = Math.max(maxCombo, e.combo); if (seq.length) seq[seq.length - 1].hits++; }
    }
    if (verbose || opts.verbose) trace.push(`${i} A:${A.st}/${A.mv || '-'}@${A.mf} x${Math.round(A.x)} y${Math.round(A.y)}  B:${B.st} x${Math.round(B.x)} y${Math.round(B.y)} hits${B.comboHits}`);
  }
  const ids = seq.map(s => s.id);
  const i1 = ids.indexOf(first), i2 = ids.indexOf(NEXT[first], i1), i3 = ids.indexOf(FIN[first]);
  const ok = i1 >= 0 && i3 > i1 && (i2 < 0 || i2 < i3);
  return { ok, full: ok && i2 > i1, seq, dmg, maxCombo, trace, endB: { st: B.st, x: Math.round(B.x), side: Math.sign(B.x - A.x) } };
}

const isMain = fileURLToPath(import.meta.url) === path.resolve(process.argv[1] || '');
if (isMain) {
  const classes = only ? [only] : Object.keys(S.CHARS);
  let bad = 0;
  for (const cls of classes) {
    console.log(`== ${cls}`);
    for (const [b, , neutral] of BTNS) {
      for (const [d] of DIRS) {
        const first = d ? b + d : neutral;
        const r = runString(cls, first);
        if (!r.full) bad++;
        const path = r.seq.map(s => `${s.id}(${s.hits})`).join(' › ');
        console.log(`  ${(r.full ? 'ok ' : r.ok ? '~  ' : 'XX ')}${first.padEnd(3)} ${path}  | combo ${r.maxCombo} dano ${r.dmg} | alvo ${r.endB.st} lado ${r.endB.side > 0 ? 'frente' : 'trás'}`);
        if (verbose) console.log(r.trace.join('\n'));
      }
    }
  }
  console.log(bad ? `${bad} sequência(s) sem as 3 etapas` : 'todas as sequências chegam ao combo fluido');
}
