// The Cosmos Upgrade: carrega a simulação como o loadSim (tests/harness.mjs), mas sem os arquivos de simulação dos
// OUTROS lutadores novos. Assim o teste de um lutador em obra não cai por causa de um arquivo alheio também em obra.
// uso: import { loadCosmos } from './cosmos-harness.mjs'; const S = loadCosmos('holy');
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const COSMOS_IDS = ['holy', 'pulsar', 'nauta', 'astra', 'peri'];

// arquivos de simulação do index.html, tirando os dos lutadores novos que não são `id`
export function cosmosFiles(id) {
  const others = COSMOS_IDS.filter(x => x !== id);
  const alien = new RegExp(`^src/(fighters|moves)/(${others.join('|')})(-[a-z]+)?\\.js$`);
  return simFiles().filter(f => !alien.test(f));
}

export function loadCosmos(id, extra = '') {
  const ctx = vm.createContext({ console });
  const code = cosmosFiles(id).map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const api = `\n;${extra}\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, aiConfig, aiLevelKey, CHARS, MOVES, PROJ, IN, AI_STYLES, AI_LEVELS, AI_LEVEL_ORDER, frameAdvantage, moveReach, hurtboxes, worldBox, spawnProjectile, holdProj, releaseHold, histAt, histPush, startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`;
  const S = vm.runInContext(code + api, ctx, { filename: `cosmos-${id}-bundle.js` });
  S.buildRoster();
  return S;
}
