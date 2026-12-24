// Versão final (Edição 4.5): carrega a simulação como o loadSim (tests/harness.mjs), mas sem os arquivos de simulação
// dos OUTROS lutadores em obra (os oito refeitos do zero). Assim o teste de um lutador em obra não cai por causa de um
// arquivo alheio também em obra.
// uso: import { loadFinal } from './final-harness.mjs'; const S = loadFinal('monk');
//      S.createMatch({ p1: 'monk', p2: 'storm', seed: 3, skipIntro: true })
// Oponente dos testes em obra: um lutador fora da obra (storm, reaper, tide, koi, kane). loadFinal() sem id deixa os
// oito de fora.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FINAL_IDS = ['hex', 'gate', 'hood', 'monk', 'ice', 'wind', 'ronin', 'nevoa'];

// arquivos de simulação do index.html, tirando os dos lutadores em obra que não são `id`
export function finalFiles(id) {
  const others = FINAL_IDS.filter(x => x !== id);
  const alien = new RegExp(`^src/(fighters|moves)/(${others.join('|')})(-[a-z]+)?\\.js$`);
  return simFiles().filter(f => !alien.test(f));
}

// Porte 4.5 dos nove clássicos (docs/Next-plan.md): mesma ideia, para os nove em obra.
// uso: import { loadPorte } from './final-harness.mjs'; const S = loadPorte('storm');
// Oponente dos testes em obra: só tide, koi ou kane.
export const PORTE_IDS = ['capoeira', 'chrono', 'puppeteer', 'storm', 'lava', 'ninja', 'reaper', 'infernal', 'exorcist'];

export function porteFiles(id) {
  const others = PORTE_IDS.filter(x => x !== id);
  const alien = new RegExp(`^src/(fighters|moves)/(${others.join('|')})(-[a-z]+)?\\.js$`);
  return simFiles().filter(f => !alien.test(f));
}

export function loadPorte(id, extra = '') { return loadFiles(porteFiles(id), `porte-${id || 'base'}`, extra); }

// Variantes feiticeiras dos monges (docs/plano-monges-feiticeiros.md, 5/12/2026): mesma ideia, para os quatro em obra.
// uso: import { loadMago } from './final-harness.mjs'; const S = loadMago('vendaval');
// Oponente dos testes em obra: tide, koi ou kane.
export const MAGO_IDS = ['vendaval', 'monolito', 'geleira', 'cerracao'];

export function magoFiles(id) {
  const others = MAGO_IDS.filter(x => x !== id);
  const alien = new RegExp(`^src/(fighters|moves)/(${others.join('|')})(-[a-z]+)?\\.js$`);
  return simFiles().filter(f => !alien.test(f));
}

export function loadMago(id, extra = '') { return loadFiles(magoFiles(id), `mago-${id || 'base'}`, extra); }

export function loadFinal(id, extra = '') { return loadFiles(finalFiles(id), `final-${id || 'base'}`, extra); }

function loadFiles(files, tag, extra) {
  const ctx = vm.createContext({ console });
  const code = files.map(f => `// ---- ${f}\n` + fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
  const api = `\n;${extra}\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, aiConfig, aiLevelKey, CHARS, MOVES, PROJ, IN, AI_STYLES, AI_LEVELS, AI_LEVEL_ORDER, frameAdvantage, moveReach, hurtboxes, worldBox, spawnProjectile, holdProj, releaseHold, histAt, histPush, STAGE_RULES, startMoveForTest: (M, F, id) => startMove(M, F, id, 0) })`;
  const S = vm.runInContext(code + api, ctx, { filename: `${tag}-bundle.js` });
  S.buildRoster();
  return S;
}
