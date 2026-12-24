// Carrega a simulação (sem DOM) num contexto isolado do Node para testes determinísticos.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// a mesma ordem do index.html, só com os módulos de simulação e dados
export function simFiles() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const all = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const presentation = /src\/(fx|audio|ui|v2|v3|v4|v5|vendor|stages|scene|relevo)\/|matrix\/mx-(view|kit|shader|host-view|draw)[a-z-]*\.js|assets\/relevo\/|fighters\/(view|draw|draw-[a-z-]+|ragdoll)\.js|engine\/(camera|display|stage|render)\.js|main\.js/;
  return all.filter(f => !presentation.test(f));
}

export function loadSim() {
  const ctx = vm.createContext({ console });
  const files = simFiles();
  const code = files.map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const api = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, aiConfig, aiLevelKey, CHARS, MOVES, PROJ, IN, AI_STYLES, AI_LEVELS, AI_LEVEL_ORDER, frameAdvantage, moveReach, hurtboxes, worldBox, spawnProjectile, holdProj, releaseHold, histAt, histPush, startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`;
  const S = vm.runInContext(code + api, ctx, { filename: 'sim-bundle.js' });
  S.buildRoster();
  return S;
}

// partida completa IA x IA; devolve resumo
export function playMatch(S, { p1, p2, s1 = 'aggressive', s2 = 'defensive', l1, l2, seed = 1, maxFrames = 60 * 60 * 8, onFrame } = {}) {
  const M = S.createMatch({ p1, p2, seed });
  const a = S.createAI(0, s1, seed * 3 + 1, l1), b = S.createAI(1, s2, seed * 5 + 2, l2);
  const counts = { hit: 0, block: 0, parry: 0, guardBreak: 0, ko: 0, proj: 0, wallBounce: 0, groundBounce: 0, tech: 0, maxCombo: 0, moves: {} };
  let f = 0;
  while (M.phase !== 'matchEnd' && f < maxFrames) {
    S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
    for (const e of M.events) {
      if (counts[e.type] !== undefined && typeof counts[e.type] === 'number') counts[e.type]++;
      if (e.type === 'hit') counts.maxCombo = Math.max(counts.maxCombo, e.combo);
      if (e.type === 'move') counts.moves[e.char + '.' + e.id] = (counts.moves[e.char + '.' + e.id] || 0) + 1;
    }
    if (onFrame) onFrame(M);
    f++;
  }
  return { M, frames: f, counts, winner: M.winner, wins: Array.from(M.wins), rounds: M.history }; // Array.from: cópia no contexto do teste (o .slice() devolveria um array do contexto vm, que o deepStrictEqual recusa)
}
