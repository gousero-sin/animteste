// Alcance das caixas de acerto do Ninja da Sombra, golpe a golpe, comparado entre duas cópias do jogo.
// Para cada acerto, junta as caixas de todos os quadros ativos (no referencial do lutador: x para a frente,
// y para baixo, pés em y = 0) e mede a frente (alcance), o topo e o fundo. Também mede a caixa de corpo em pé.
// uso: node tools/alcance-ninja.mjs [--base <raiz da cópia de referência>] [--md] [--lim 10]
// Sem --base, só imprime as medidas desta cópia. Com --md, imprime a tabela em Markdown.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const baseRoot = opt('--base', null);
const md = args.includes('--md');
const LIM = Number(opt('--lim', 10));
const ID = opt('--id', 'ninja');

// carrega só a simulação (a mesma seleção de tests/harness.mjs) da cópia em `root`
function load(root) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const presentation = /src\/(fx|audio|ui|v2|v3|v4|vendor|stages|scene)\/|fighters\/(view|draw|draw-[a-z-]+|ragdoll)\.js|engine\/(camera|display|stage|render)\.js|main\.js/;
  const code = all.filter(f => !presentation.test(f)).map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const S = vm.runInContext(code + '\n;({ buildRoster, CHARS })', vm.createContext({ console }));
  S.buildRoster();
  return S.CHARS[ID];
}

// extensão de um acerto: união das caixas de todos os quadros ativos
function extent(h) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const fr of h.boxes) for (const [x, y, w, hh] of fr) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x + w); y0 = Math.min(y0, y); y1 = Math.max(y1, y + hh);
  }
  return { front: x1, back: x0, top: y0, bottom: y1, fixed: !!h.box };
}

function measure(C) {
  const out = {};
  for (const id of Object.keys(C.moves).sort()) C.moves[id].hits.forEach((h, i) => { out[`${id}#${i + 1}`] = extent(h); });
  const [x, y, w, hh] = C.hurtStand;
  out['corpo em pé'] = { front: x + w, back: x, top: y, bottom: y + hh, body: true };
  return out;
}

const pct = (a, b) => (b === 0 ? 0 : (a - b) / Math.abs(b) * 100);
const r1 = v => Math.round(v * 10) / 10;
const cur = measure(load(here));
const ref = baseRoot ? measure(load(path.resolve(baseRoot))) : null;

const rows = [];
let worst = 0, fails = [], warns = [];
const SHORT = 60;
for (const k of Object.keys(cur)) {
  const a = cur[k], b = ref && ref[k];
  if (!b) { rows.push([k, '—', r1(a.front), '—', '—', r1(a.top), '—']); continue; }
  const df = pct(a.front, b.front), dt = pct(-a.top, -b.top);
  if (!b.body) {
    // golpes que acertam por cima ou atrás (frente < 60: mortal sobre o oponente, subida vertical): a porcentagem da
    // frente não diz nada; vale a altura (10%) e a frente em unidades (no máximo 10)
    if (b.front >= SHORT) {
      worst = Math.max(worst, Math.abs(df));
      if (Math.abs(df) > LIM) fails.push(`${k}: frente ${r1(b.front)} → ${r1(a.front)} (${r1(df)}%)`);
    } else {
      if (Math.abs(a.front - b.front) > LIM) fails.push(`${k}: frente ${r1(b.front)} → ${r1(a.front)} (curta: mais de ${LIM} unidades)`);
      if (Math.abs(dt) > LIM) fails.push(`${k}: altura ${r1(b.top)} → ${r1(a.top)} (${r1(dt)}%)`);
    }
    if (Math.abs(dt) > LIM) warns.push(`${k}: altura ${r1(b.top)} → ${r1(a.top)} (${r1(dt)}%)`);
  }
  rows.push([k, r1(b.front), r1(a.front), (df >= 0 ? '+' : '') + r1(df) + '%', r1(b.top), r1(a.top), (dt >= 0 ? '+' : '') + r1(dt) + '%' + (b.fixed ? ' (caixa fixa)' : '')]);
}

if (md) {
  console.log('| golpe#acerto | frente antes | frente depois | Δ frente | topo antes | topo depois | Δ altura |');
  console.log('|---|---:|---:|---:|---:|---:|---:|');
  for (const r of rows) console.log('| ' + r.join(' | ') + ' |');
} else {
  for (const r of rows) console.log(r.map(String).map((s, i) => (i ? s.padStart(10) : s.padEnd(14))).join(''));
}
if (ref) {
  console.log(`\nmaior variação de alcance (frente): ${r1(worst)}% (limite ${LIM}%)`);
  if (warns.length) console.log('altura mudou mais de ' + LIM + '% (aviso):\n' + warns.join('\n'));
  if (fails.length) { console.log('FORA DO LIMITE:\n' + fails.join('\n')); process.exitCode = 1; } else console.log('todos os golpes dentro do limite');
}
