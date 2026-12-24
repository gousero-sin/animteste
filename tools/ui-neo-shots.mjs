// Capturas tela a tela da interface (redesenho neochinês), uma imagem por tela, em paisagem e retrato.
// uso: node tools/ui-neo-shots.mjs <pasta-de-saída> [tela1,tela2,...] [--only-landscape | --only-portrait] [--mac]
//   ex.: node tools/ui-neo-shots.mjs out/ui-neo/antes
//        node tools/ui-neo-shots.mjs out/ui-neo/depois titulo,selecao --only-landscape
// --mac acrescenta a janela 1512×945 com densidade 2 (a do MacBook no Safari);
// --webkit usa o motor do Safari (Playwright WebKit) em vez do Chromium e põe "-webkit" no nome.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { playwrightPath } from './pw-path.mjs';

const require = createRequire(import.meta.url);
const pw = require(playwrightPath());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// corpo JS executado na página (modo ?manual) antes da captura; GAME, Screens etc. são globais
const SCREENS_BODY = {
  titulo: `GAME.screen('title'); GAME.frames(90);`,
  'titulo-foco': `GAME.screen('title'); GAME.frames(40); TitleScreen.menu.sel = 3; GAME.frames(30);`,
  selecao: `GAME.screen('select', { mode: 'cpu' }); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('monk'); GAME.frames(80);`,
  'selecao-aba': `GAME.screen('select', { mode: 'cpu' }); SelectScreen.setTab('monges'); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('wind'); GAME.frames(80);`,
  'selecao-cpu': `GAME.screen('select', { mode: 'cpu' }); SelectScreen.cursor[0] = ROSTER_ORDER.indexOf('ice'); SelectScreen.confirm(); GAME.frames(20);
    SelectScreen.cursor[1] = ROSTER_ORDER.indexOf('storm'); SelectScreen.confirm(); GAME.frames(20); SelectScreen.aiMenu.sel = 5; GAME.frames(20);`,
  cenario: `Settings.data.stageRules = true; GAME.screen('stage', { mode: 'cpu', pick: ['monk', 'storm'], ai: 'aggressive' });
    StageScreen.sel = STAGE_ORDER.indexOf('temple'); GAME.frames(50);`,
  versus: `const o = { p1: 'monk', p2: 'storm', stage: 'temple', cpu: [null, 'aggressive'], mode: 'cpu', labels: ['J1', 'CPU 5 · VETERANO'], seed: 3 };
    if (typeof VersusScreen !== 'undefined') { GAME.screen('versus', o); GAME.frames(70); } else { GAME.screen('fight', o); GAME.frames(40); }`,
  'luta-intro': `GAME.screen('fight', { p1: 'monk', p2: 'storm', stage: 'temple', cpu: [null, 'aggressive'], mode: 'cpu', labels: ['J1', 'CPU 5'], seed: 3 }); GAME.frames(40);`,
  hud: `GAME.start({ p1: 'monk', p2: 'storm', stage: 'temple', cpu: ['aggressive', 'aggressive'], mode: 'cpu', labels: ['J1', 'CPU 5'], skipIntro: true, seed: 11 });
    let n = 0; while (n++ < 900 && !(HUD.combo[0] && HUD.combo[0].hits >= 3) && !(HUD.combo[1] && HUD.combo[1].hits >= 3)) GAME.run(1);
    GAME.run(4); HUD.ann.length = 0;`,
  pausa: `GAME.start({ p1: 'monk', p2: 'storm', stage: 'temple', cpu: [null, 'aggressive'], mode: 'cpu', labels: ['J1', 'CPU 5'], skipIntro: true, seed: 7 });
    GAME.run(50); HUD.ann.length = 0; Screens.push(PauseScreen, { training: false }); GAME.frames(24);`,
  'pausa-treino': `GAME.screen('fight', { p1: 'monk', p2: 'storm', stage: 'temple', training: true, skipIntro: true, mode: 'training', labels: ['J1', 'BONECO'], cpu: [null, null] });
    GAME.frames(40); HUD.ann.length = 0; Screens.push(PauseScreen, { training: true }); PauseScreen.menu.sel = 2; GAME.frames(24);`,
  golpes: `GAME.screen('moves', { char: 'monk' }); MoveListScreen.applyTab('especiais'); MoveListScreen.move(1); GAME.frames(40);`,
  resultado: `GAME.start({ p1: 'monk', p2: 'storm', stage: 'temple', cpu: ['aggressive', 'aggressive'], mode: 'cpu', labels: ['J1', 'CPU 5'], skipIntro: true, seed: 19 });
    GAME.run(240); G.M.wins[0] = G.M.winsNeeded - 1; G.M.fighters[1].hp = 1;
    let g = 0; while (Screens.top() !== ResultsScreen && g++ < 6000) GAME.frames(1);
    if (ResultsScreen.phase === 'replay') ResultsScreen.skipReplay();
    GAME.frames(90);`,
  opcoes: `GAME.screen('options'); OptionsScreen.menu.sel = 1; GAME.frames(30);`,
  controles: `GAME.screen('controls'); GAME.frames(24);`,
};

const VIEWS = {
  paisagem: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  retrato: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true },
  mac: { viewport: { width: 1512, height: 945 }, deviceScaleFactor: 2 },
};

const args = process.argv.slice(2);
const outDir = path.resolve(root, args[0] || 'out/ui-neo/antes');
const pick = args[1] && !args[1].startsWith('--') ? args[1].split(',') : Object.keys(SCREENS_BODY);
const views = args.includes('--only-landscape') ? ['paisagem'] : args.includes('--only-portrait') ? ['retrato'] : ['paisagem', 'retrato'];
if (args.includes('--mac')) views.push('mac');
if (args.includes('--only-mac')) views.splice(0, views.length, 'mac');
const engine = args.includes('--webkit') ? 'webkit' : 'chromium';

const unknown = pick.filter(n => !SCREENS_BODY[n]);
if (unknown.length) { console.error('telas desconhecidas:', unknown.join(', '), '\nconhecidas:', Object.keys(SCREENS_BODY).join(', ')); process.exit(1); }

fs.mkdirSync(outDir, { recursive: true });
const browser = await pw[engine].launch();
let failures = 0;
for (const view of views) {
  for (const name of pick) {
    const page = await browser.newPage(VIEWS[view]);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('file://' + path.join(root, 'index.html') + '?manual=1');
    await page.waitForFunction(() => window.GAME);
    // as fontes do tema carregam por FontFace; espera todas antes de desenhar
    await page.evaluate(() => (document.fonts ? document.fonts.ready : null));
    const data = await page.evaluate(async body => {
      const fn = new Function(`return (async () => { ${body} })();`);
      await fn();
      if (document.fonts) await document.fonts.ready;
      window.GAME.render(1);
      const cv = document.getElementById('game');
      cv.getContext('2d').getImageData(0, 0, 1, 1);
      return cv.toDataURL('image/png');
    }, SCREENS_BODY[name]).catch(e => { errors.push(String(e)); return null; });
    await page.close();
    const file = path.join(outDir, `${name}-${view}${engine === 'webkit' ? '-webkit' : ''}.png`);
    if (data) fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
    if (errors.length) { failures++; console.error(`ERROS em ${name}/${view}:\n  ${errors.join('\n  ')}`); }
    console.log(data ? 'ok' : 'FALHOU', path.relative(root, file));
  }
}
await browser.close();
process.exit(failures ? 1 : 0);
