// Percorre o fluxo inteiro dos menus com teclado e com um controle simulado (navigator.getGamepads falso),
// no laço normal do jogo, e confere a tela no topo a cada passo. Roda no Chromium e no WebKit (motor do Safari).
// uso: node tools/ui-neo-nav.mjs [chromium,webkit]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import { playwrightPath } from './pw-path.mjs';

const require = createRequire(import.meta.url);
const pw = require(playwrightPath());
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const engines = (process.argv[2] || 'chromium,webkit').split(',');

// controle Xbox falso: window.__pad.press(i) segura o botão i por alguns quadros
const FAKE_PAD = () => {
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false }));
  const pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, mapping: 'standard', connected: true, buttons, axes: [0, 0, 0, 0], timestamp: 0 };
  window.__pad = {
    on: false,
    press(i, ms = 90) { this.on = true; buttons[i].pressed = true; buttons[i].value = 1; pad.timestamp++; setTimeout(() => { buttons[i].pressed = false; buttons[i].value = 0; pad.timestamp++; }, ms); },
  };
  Object.defineProperty(navigator, 'getGamepads', { value: () => (window.__pad.on ? [pad, null, null, null] : [null, null, null, null]), configurable: true });
};

const top = page => page.evaluate(() => Object.keys(SCREENS).find(k => SCREENS[k] === Screens.top()) || '?');
const wait = (page, ms) => page.waitForTimeout(ms);

async function run(name) {
  const browser = await pw[name].launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(FAKE_PAD);
  await page.goto('file://' + path.join(root, 'index.html'));
  await page.waitForFunction(() => window.GAME && Screens.top());
  await page.focus('#game').catch(() => {});
  const log = [];
  const expect = async (want, label) => {
    let got = await top(page);
    for (let i = 0; i < 20 && got !== want; i++) { await wait(page, 100); got = await top(page); }
    log.push(`${got === want ? 'ok ' : 'ERRO'} ${label}: ${got}${got === want ? '' : ` (esperado ${want})`}`);
  };
  const key = async (k, ms = 260) => { await page.keyboard.press(k); await wait(page, ms); };
  const pad = async (b, ms = 320) => { await page.evaluate(i => window.__pad.press(i), b); await wait(page, ms); };

  // ---- teclado: título → CPU → seleção (abas Q/E) → rival → nível → arena → versus → luta → pausa → menu
  await wait(page, 600);
  await expect('title', 'abre no título');
  await key('ArrowDown'); await key('Enter', 700);
  await expect('select', 'Enter em "Contra a CPU" abre a seleção');
  const tab0 = await page.evaluate(() => SelectScreen.tab);
  await key('KeyE'); const tab1 = await page.evaluate(() => SelectScreen.tab);
  await key('KeyQ'); const tab2 = await page.evaluate(() => SelectScreen.tab);
  log.push(`${tab1 !== tab0 && tab2 === tab0 ? 'ok ' : 'ERRO'} E/Q trocam de aba: ${tab0} → ${tab1} → ${tab2}`);
  await key('ArrowRight'); await key('Enter', 400);
  const step = await page.evaluate(() => SelectScreen.step);
  log.push(`${step === 'p2' ? 'ok ' : 'ERRO'} Enter escolhe o J1 e passa ao rival: ${step}`);
  await key('Enter', 400);
  log.push(`${(await page.evaluate(() => !!SelectScreen.aiMenu)) ? 'ok ' : 'ERRO'} Enter no rival abre o painel de nível`);
  const lv0 = await page.evaluate(() => SelectScreen.aiMenu.sel);
  await key('ArrowRight');
  const lv1 = await page.evaluate(() => SelectScreen.aiMenu.sel);
  log.push(`${lv1 !== lv0 ? 'ok ' : 'ERRO'} → move o nível na grade: ${lv0 + 1} → ${lv1 + 1}`);
  await key('Enter', 700);
  await expect('stage', 'Enter no nível abre as arenas');
  await key('ArrowRight'); await key('Enter', 700);
  await expect('versus', 'Enter na arena abre o VERSUS');
  await key('Escape', 700);
  await expect('stage', 'Esc no versus volta à arena');
  await key('Enter', 700);
  await expect('versus', 'Enter abre o versus de novo');
  await key('Enter', 900);
  await expect('fight', 'Enter pula o versus e abre a luta');
  await wait(page, 600);
  await key('KeyR', 200); // R é o bloqueio do J1: não pode vazar para a seleção depois
  await key('Escape', 500);
  await expect('pause', 'Esc pausa');
  await key('ArrowDown'); await key('ArrowUp'); await key('Enter', 500);
  await expect('fight', 'Enter em "Continuar" volta à luta');
  await key('Escape', 500);
  for (let i = 0; i < 4; i++) await key('ArrowDown', 150);
  await key('Enter', 900);
  await expect('title', '"Sair para o menu" volta ao título');
  for (let i = 0; i < 5; i++) await key('ArrowDown', 150);
  await key('Enter', 600);
  await expect('options', 'Enter em "Opções"');
  const vol0 = await page.evaluate(() => Settings.data.musicVol);
  await key('ArrowDown'); await key('ArrowLeft');
  const vol1 = await page.evaluate(() => Settings.data.musicVol);
  log.push(`${vol1 < vol0 ? 'ok ' : 'ERRO'} ← baixa o volume da música: ${vol0} → ${vol1}`);
  await key('ArrowRight'); await key('Escape', 600);
  await expect('title', 'Esc sai das opções');
  await key('ArrowDown', 150); await key('Enter', 600);
  await expect('controls', 'Enter em "Controles"');
  await key('Escape', 600);
  await expect('title', 'Esc sai dos controles');
  await key('ArrowUp', 150); await key('ArrowUp', 150); await key('Enter', 600);
  await expect('moves', 'Enter em "Lista de golpes"');
  const m0 = await page.evaluate(() => MoveListScreen.i);
  await key('ArrowRight'); await key('Tab');
  const m1 = await page.evaluate(() => [MoveListScreen.i, MoveListScreen.tab]);
  log.push(`${m1[0] !== m0 && m1[1] !== 'all' ? 'ok ' : 'ERRO'} → troca o mestre e Tab a categoria: ${m0} → ${m1.join(' · ')}`);
  await key('Escape', 600);
  await expect('title', 'Esc sai do grimório');

  // ---- controle: ↓ (13), A (0), RB (5), LB (4), B (1)
  for (let i = 0; i < 3; i++) await pad(12);
  await pad(0, 800);
  await expect('select', 'controle: ↑ ↑ ↑ + A abre a seleção');
  const st0 = await page.evaluate(() => SelectScreen.step);
  log.push(`${st0 === 'p1' ? 'ok ' : 'ERRO'} o R apertado na luta não sorteou o J1: passo ${st0}`);
  const t0 = await page.evaluate(() => SelectScreen.tab);
  await pad(5); const t1 = await page.evaluate(() => SelectScreen.tab);
  await pad(4); const t2 = await page.evaluate(() => SelectScreen.tab);
  log.push(`${t1 !== t0 && t2 === t0 ? 'ok ' : 'ERRO'} controle: RB/LB trocam de aba: ${t0} → ${t1} → ${t2}`);
  const lab = await page.evaluate(() => NEO.keyLabel({ key: 'Enter', pad: 'A', ps: '✕' }));
  log.push(`${lab === 'A' ? 'ok ' : 'ERRO'} rodapé mostra as teclas do controle: Enter → ${lab}`);
  await key('KeyR', 400);
  const st1 = await page.evaluate(() => [SelectScreen.step, SelectScreen.pick[0]]);
  log.push(`${st1[0] === 'p2' && st1[1] ? 'ok ' : 'ERRO'} R na seleção sorteia o J1: ${st1.join(' · ')}`);
  await pad(1, 500);
  const st2 = await page.evaluate(() => SelectScreen.step);
  log.push(`${st2 === 'p1' ? 'ok ' : 'ERRO'} controle: B volta do rival para o J1: ${st2}`);
  await pad(1, 800);
  await expect('title', 'controle: B volta ao título');

  await browser.close();
  return { log, errors };
}

let bad = 0;
for (const name of engines) {
  const { log, errors } = await run(name);
  console.log(`\n== ${name}`);
  for (const l of log) { console.log(l); if (l.startsWith('ERRO')) bad++; }
  if (errors.length) { bad++; console.log('erros na página:\n  ' + errors.slice(0, 8).join('\n  ')); }
}
process.exit(bad ? 1 : 0);
