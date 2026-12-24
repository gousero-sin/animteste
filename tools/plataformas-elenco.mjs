// Medição do elenco em cima da plataforma (fase 5, src/engine/plataformas.js): cada golpe de cada lutador roda duas
// vezes, no chão (fora da plataforma) e em cima do beiral dos Telhados, com a mesma geometria (atacante virado para o
// monge parado a 110). Compara acertos e dano e procura o que quebra em cima: corpo abaixo do chão, queda para o chão
// sem cair (teleporte), lutador preso no estado do ar em pé no topo, projétil rasteiro que foi parar no chão, exceção.
// uso: node tools/plataformas-elenco.mjs [id1,id2,...] [--json saida.json] [--todos]
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from '../tests/harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = `\n;({ buildRoster, createMatch, stepMatch, CHARS, IN, startMove, pisoY, PROJ })`;
const code = simFiles().map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + API;
const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'plt-elenco.js' });
S.buildRoster();

const args = process.argv.slice(2);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const only = args[0] && !args[0].startsWith('--') ? args[0].split(',') : null;
const ids = only || Object.keys(S.CHARS);
const FRAMES = 220;
const TOP = -240;   // beiral dos Telhados (src/palco/plataformas.js)
const GEO = { plat: [-330, -220], chao: [-40, 70] };

function place(F, x, y, face) {
  F.x = x; F.y = y; F.vx = 0; F.vy = 0; F.face = face; F.st = 'idle'; F.sf = 10; F.mv = null; F.anim = 'idle';
  if (y < 0) F.pltG = y;
}

function trial(id, mvId, where) {
  const M = S.createMatch({ p1: id, p2: 'monk', seed: 11, stage: 'telhados', skipIntro: true, fixtures: true });
  M.propNextT = 1e9;
  M.props = [];
  const [A, B] = M.fighters;
  const [ax, bx] = GEO[where], lvl = where === 'plat' ? TOP : 0;
  // um quadro parado para o chão de cada um (F.pltG) ficar certo
  place(A, ax, lvl, 1); place(B, bx, lvl, -1);
  S.stepMatch(M, [0, 0]);
  place(A, ax, lvl, 1); place(B, bx, lvl, -1);
  A.meter = 100; A.hp = A.hpMax; B.hp = B.hpMax = 5000;
  const mv = S.CHARS[id].moves[mvId];
  if (mv.air) { A.y = lvl - 130; A.st = 'air'; A.anim = 'fall'; A.vy = 0; }
  const r = { cineMode: '', cineEndY: null, off: 0, hits: 0, dmg: 0, cine: 0, below: 0, tele: 0, stuck: 0, projGround: 0, err: null, endA: '', endB: '', yA: 0, yB: 0 };
  const hp0 = B.hp;
  const prevY = [A.y, B.y];
  try {
    S.startMove(M, A, mvId, 0);
    let stuck = [0, 0];
    for (let f = 0; f < FRAMES; f++) {
      S.stepMatch(M, [0, 0]);
      for (const e of M.events) {
        if (e.type === 'hit' && e.slot === 0) r.hits++;
        if (e.type === 'cineStart') r.cine++;
        if (e.type === 'pltCine') r.cineMode = e.mode;
      }
      if (r.cine && !M.cine && r.cineEndY === null) r.cineEndY = Math.round(A.y);
      for (const F of M.fighters) {
        if (F.y > 0.5) r.below++;
        // descer do topo ao chão num quadro só, sem estar caindo (golpe que põe y = 0)
        if (where === 'plat' && prevY[F.slot] <= TOP + 60 && F.y > -8 && F.x >= -440 && F.x <= -110 && !M.cine) r.tele++;
        prevY[F.slot] = F.y;
        if (where === 'plat' && (F.x > -110 || F.x < -440)) r.off = 1;
        const air = F.st === 'air' || F.st === 'juggle';
        stuck[F.slot] = air && F.vy === 0 && F.y === S.pisoY(F) ? stuck[F.slot] + 1 : 0;
        if (stuck[F.slot] > 20) r.stuck = 1;
      }
      if (where === 'plat') for (const P of M.projectiles) if (P.owner === 0 && !P.dead && P.y > -4 && P.x >= -430 && P.x <= -120 && P.pltB === undefined && S.PROJ[P.type] && !S.PROJ[P.type].solid) r.projGround = 1;
    }
  } catch (err) { r.err = String(err && err.message || err).slice(0, 120); }
  r.dmg = hp0 - B.hp;
  r.endA = A.st; r.endB = B.st; r.yA = Math.round(A.y); r.yB = Math.round(B.y);
  return r;
}

const report = [];
const cineModes = {};
let total = 0;
const t0 = Date.now();
for (const id of ids) {
  const C = S.CHARS[id];
  if (!C) { console.error('sem lutador', id); continue; }
  for (const mvId of Object.keys(C.moves)) {
    const g = trial(id, mvId, 'chao'), p = trial(id, mvId, 'plat');
    total++;
    if (p.cineMode) cineModes[p.cineMode] = (cineModes[p.cineMode] || 0) + 1;
    const issues = [];
    if (p.err) issues.push('erro: ' + p.err);
    // a vítima empurrada além da borda cai (o resto da sequência não alcança): é o palco, não defeito
    if (g.hits > 0 && p.hits === 0 && !p.off) issues.push('não acerta em cima');
    else if (g.dmg > 0 && p.dmg < g.dmg * 0.75 && !p.off) issues.push(`dano ${p.dmg} contra ${g.dmg}`);
    if (g.cine && !p.cine) issues.push('cinemática não dispara');
    if (p.below) issues.push('abaixo do chão');
    if (p.cine && !p.cineMode) issues.push('cinemática sem ajuste de nível');
    if (p.cineMode === 'level' && p.cineEndY !== null && p.cineEndY > TOP + 40) issues.push(`cinemática no nível terminou em y ${p.cineEndY}`);
    if (p.tele) issues.push('desce ao chão sem cair');
    if (p.stuck) issues.push('preso no ar em pé no topo');
    if (p.projGround) issues.push('projétil rasteiro no chão de baixo');
    if (issues.length) report.push({ id, mv: mvId, issues, chao: g, plat: p });
  }
}
const byChar = {};
for (const r of report) (byChar[r.id] = byChar[r.id] || []).push(`${r.mv}: ${r.issues.join('; ')}`);
for (const [id, list] of Object.entries(byChar)) console.log(`${id} (${list.length})\n  ` + list.join('\n  '));
const kinds = {};
for (const r of report) for (const i of r.issues) { const k = i.replace(/\d+/g, 'n').replace(/erro: .*/, 'erro'); kinds[k] = (kinds[k] || 0) + 1; }
console.log(`\ngolpes medidos: ${total}; cinemáticas em cima: ${JSON.stringify(cineModes)}`);
console.log('resumo:', JSON.stringify(kinds), `(${ids.length} lutadores, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
const out = opt('--json');
if (out) fs.writeFileSync(out, JSON.stringify(report, null, 1));
