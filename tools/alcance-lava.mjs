// Alcance das caixas de acerto dos Punhos de Lava, golpe a golpe, comparando duas cópias do jogo.
// Para cada acerto desenhado pela pose (seg/j; os de `box` fixo não dependem dela) mede, nos quadros ativos:
//   frente = maior x da borda da frente das caixas (o alcance), alto/baixo = faixa vertical coberta.
// O alcance de cada golpe é o maior "frente" entre os seus acertos.
// uso: node tools/alcance-lava.mjs <cópia antes> <cópia depois> [--md] [--lim 10]
import path from 'node:path';

const args = process.argv.slice(2);
const roots = args.filter(a => !a.startsWith('--') && !/^\d+$/.test(a));
const lim = Number(args[args.indexOf('--lim') + 1]) || 10;
if (roots.length < 1) { console.error('uso: node tools/alcance-lava.mjs <cópia antes> [<cópia depois>] [--md]'); process.exit(1); }

async function measure(root) {
  const { loadSim } = await import(path.join(path.resolve(root), 'tests/harness.mjs'));
  const S = loadSim(), C = S.CHARS.lava, out = {};
  for (const [id, mv] of Object.entries(C.moves)) {
    const hits = [];
    for (const h of mv.hits) {
      if (h.box) continue;
      let front = -1e9, back = 1e9, top = 1e9, bot = -1e9;
      for (const fr of h.boxes) for (const b of fr) {
        front = Math.max(front, b[0] + b[2]); back = Math.min(back, b[0]);
        top = Math.min(top, b[1]); bot = Math.max(bot, b[1] + b[3]);
      }
      hits.push({ f: h.f, front, back, top, bot });
    }
    if (hits.length) out[id] = { name: mv.name, reach: Math.max(...hits.map(h => h.front)), hits };
  }
  return out;
}

const A = await measure(roots[0]);
const B = roots[1] ? await measure(roots[1]) : null;
const r = v => Math.round(v);
let worst = 0, bad = [], warn = [];
const rows = [];
for (const id of Object.keys(A)) {
  const a = A[id], b = B && B[id];
  if (!b) { rows.push([id, a.name, r(a.reach), '-', '-', '']); continue; }
  const d = (b.reach - a.reach) / a.reach * 100;
  worst = Math.max(worst, Math.abs(d));
  if (Math.abs(d) > lim) bad.push(id);
  // cada acerto de um combo também precisa chegar onde chegava (senão a sequência pode soltar)
  a.hits.forEach((h, i) => { const g = b.hits[i], dh = (g.front - h.front) / Math.max(1, Math.abs(h.front)) * 100; if (Math.abs(dh) > lim) warn.push(`${id}#${i} ${dh.toFixed(1)}%`); });
  // por acerto: a faixa vertical também, para ver se o golpe mudou de altura
  const per = a.hits.map((h, i) => {
    const g = b.hits[i];
    return `${r(h.front)}→${r(g.front)} (y ${r(h.top)}..${r(h.bot)} → ${r(g.top)}..${r(g.bot)})`;
  }).join('; ');
  rows.push([id, a.name, r(a.reach), r(b.reach), (d >= 0 ? '+' : '') + d.toFixed(1) + '%', per]);
}
if (args.includes('--md')) {
  console.log('| golpe | nome | alcance antes | depois | dif. | por acerto: frente antes→depois (faixa vertical) |');
  console.log('|---|---|---:|---:|---:|---|');
  for (const x of rows) console.log(`| ${x.join(' | ')} |`);
} else for (const x of rows) console.log(x.slice(0, 5).map(String).join('\t'), x[5] ? '\n    ' + x[5] : '');
if (B) {
  console.log(`\npior diferença: ${worst.toFixed(1)}% (limite ${lim}%)` + (bad.length ? ` — FORA: ${bad.join(', ')}` : ' — todos dentro'));
  if (warn.length) console.log('acertos isolados fora do limite (atenção): ' + warn.join(', '));
  process.exitCode = bad.length ? 1 : 0;
}
