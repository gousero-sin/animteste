// The Ember Crucible: carrega a simulação como o loadSim (tests/harness.mjs), mas sem os arquivos de simulação dos
// OUTROS lutadores em obra nesta atualização (pirra, vitra, merc, kane, pavio). Assim o teste de um lutador em obra não
// cai por causa de um arquivo alheio também em obra. As regras de palco (src/rules/) entram sempre.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const CRUCIBLE_IDS = ['pirra', 'vitra', 'merc', 'kane', 'pavio'];

export function crucibleFiles(id) {
  const others = CRUCIBLE_IDS.filter(x => x !== id);
  const alien = new RegExp(`^src/(fighters|moves)/(${others.join('|')})(-[a-z]+)?\\.js$`);
  return simFiles().filter(f => !alien.test(f));
}

export function loadCrucible(id, extra = '') {
  const ctx = vm.createContext({ console });
  const code = crucibleFiles(id).map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const api = `\n;${extra}\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, aiConfig, aiLevelKey, CHARS, MOVES, PROJ, IN, AI_STYLES, AI_LEVELS, AI_LEVEL_ORDER, frameAdvantage, moveReach, hurtboxes, worldBox, spawnProjectile, holdProj, releaseHold, histAt, histPush, STAGE_RULES, startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`;
  const S = vm.runInContext(code + api, ctx, { filename: `crucible-${id || 'base'}-bundle.js` });
  S.buildRoster();
  return S;
}
