// Onde está o Playwright das ferramentas (shot, teclado, perf).
// Ordem: a variável PLAYWRIGHT; depois, subindo a partir desta pasta, `pystickmagery/node_modules/playwright`
// (a pasta irmã do projeto) ou um `node_modules/playwright` comum. Assim o caminho acompanha a pasta
// "Abiente Dev" quando ela muda de lugar, e vale também nas cópias de trabalho em .claude/worktrees.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export function playwrightPath() {
  if (process.env.PLAYWRIGHT) return process.env.PLAYWRIGHT;
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (;;) {
    const found = [
      path.join(dir, 'pystickmagery', 'node_modules', 'playwright'),
      path.join(dir, 'node_modules', 'playwright'),
    ].find(c => fs.existsSync(path.join(c, 'package.json')));
    if (found) return found;
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  throw new Error('Playwright não encontrado. Defina PLAYWRIGHT=/caminho/para/node_modules/playwright');
}
