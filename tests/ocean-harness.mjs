// The Ocean Dawn: carrega a simulação como o loadSim (tests/harness.mjs), mas sem os arquivos de simulação dos OUTROS
// lutadores em obra nesta atualização (os cinco novos e a hex, que está sendo refeita). Assim o teste de um lutador em
// obra não cai por causa de um arquivo alheio também em obra. As regras de palco (src/rules/) entram sempre.
// uso: import { loadOcean } from './ocean-harness.mjs'; const S = loadOcean('alga');
//      S.createMatch({ p1: 'alga', p2: 'monk', seed: 3, skipIntro: true, rule: 'pvvTide' })   // com a Maré ligada
// Fora da obra (loadOcean() sem id), todos os seis ficam de fora. Atenção: sem a hex no pacote, CHARS.hex não existe.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OCEAN_IDS = ['alga', 'koi', 'crab', 'ipu', 'levi', 'hex'];
export const OCEAN_RULES = ['pvvList', 'pvvTide', 'pvvBreak'];
export const OCEAN_STAGES = { conves: 'pvvList', recife: 'pvvTide', quebramar: 'pvvBreak' };

// arquivos de simulação do index.html, tirando os dos lutadores em obra que não são `id`
export function oceanFiles(id) {
  const others = OCEAN_IDS.filter(x => x !== id);
  const alien = new RegExp(`^src/(fighters|moves)/(${others.join('|')})(-[a-z]+)?\\.js$`);
  return simFiles().filter(f => !alien.test(f));
}

export function loadOcean(id, extra = '') {
  const ctx = vm.createContext({ console });
  const code = oceanFiles(id).map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const api = `\n;${extra}\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, aiConfig, aiLevelKey, CHARS, MOVES, PROJ, IN, AI_STYLES, AI_LEVELS, AI_LEVEL_ORDER, frameAdvantage, moveReach, hurtboxes, worldBox, spawnProjectile, holdProj, releaseHold, histAt, histPush, STAGE_RULES, startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`;
  const S = vm.runInContext(code + api, ctx, { filename: `ocean-${id || 'base'}-bundle.js` });
  S.buildRoster();
  return S;
}
