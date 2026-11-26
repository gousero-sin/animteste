// The Ocean Dawn · capturas do cenário Recife na Maré Baixa (id recife, regra pvvTide), com lutadores antigos (tide e
// monk): reações, enquadramentos, os três momentos do Relógio e a regra Maré em seis passos.
// uso: node tools/shot.mjs recife out/ocean/recife/reacoes.png --cols 4
//      node tools/shot.mjs recifeVista out/ocean/recife/vista.png --cols 4
//      node tools/shot.mjs recifeRelogio out/ocean/recife/relogio.png --cols 3
//      node tools/shot.mjs recifeRegra out/ocean/recife/regra.png --cols 6
//      node tools/shot.mjs recifeFilme:ko out/ocean/recife/filme-ko.png --cols 4     (ko = supremo que nocauteia | aviso | parede)
// custo com GPU de verdade (Chromium + Metal): node tools/scenarios-recife.mjs [quadros]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

// partida no recife com a regra ligada; tide = quadros de luta já corridos no relógio (a maré vem dele)
const start = (o = {}) => `
  Alvorada.fixed = ${o.k === undefined ? 'null' : o.k};
  GAME.start({ p1: '${o.p1 || 'tide'}', p2: '${o.p2 || 'monk'}', stage: 'recife', cpu: [null, null], skipIntro: true, seed: ${o.seed || 7} });
  const G = GAME.G, M = G.M, [A, B] = M.fighters, W = RecifeWorld;
  if (M.ruleId !== 'pvvTide') throw new Error('a Maré não ligou: ' + M.ruleId);
  const clean = () => { HUD.ann.length = 0; };
  const ev = o => Kairos.onEvent(o, G);
  const tideAt = f => { M.timer = ROUND_TIME - f; };
  const lv = () => ' (maré ' + M.ruleS.level.toFixed(2) + ')';
`;

const scenarios = {
  // reações: passos e pegadas, golpe forte, as duas paredes, corpo jogado na água, KO com a água recuando e voltando
  recife: `
    ${start()}
    A.x = -200; B.x = 200; GAME.run(90); clean(); shot('início: banco seco' + lv());
    GAME.run(50, IN.RIGHT); GAME.run(8); clean(); shot('andou: pegadas na areia');
    A.x = -150; B.x = 150; GAME.run(20);
    ev({ type: 'hit', px: 150, py: -120, big: 2, dir: 1 }); GAME.run(6); clean(); shot('golpe forte +6: areia e caranguejos');
    GAME.run(24); clean(); shot('+30: caranguejos nas tocas');
    tideAt(1300); A.x = 640; B.x = 900; GAME.run(60);
    ev({ type: 'wallBounce', side: 1, x: 950, y: -170 }); GAME.run(6); clean(); shot('parede direita +6: cracas' + lv());
    A.x = -640; B.x = -900; GAME.run(30);
    ev({ type: 'wallBounce', side: -1, x: -950, y: -260 }); GAME.run(10); clean(); shot('parede esquerda +10');
    A.x = -420; B.x = -650; GAME.run(30);
    ev({ type: 'groundBounce', slot: 1, x: -650, y: 0, v: 1500 }); GAME.run(5); clean(); shot('quique na água +5: peixes fogem');
    GAME.run(30); clean(); shot('+35: molhado');
    A.x = -40; B.x = 70; A.face = 1; B.face = -1; GAME.run(30); B.hp = 1; A.x = B.x - 110; GAME.run(1, IN.HEAVY);
    let n = 0; while (M.phase === 'fight' && n++ < 80) GAME.run(1);
    if (M.phase === 'fight') throw new Error('o golpe do KO não entrou');
    GAME.run(14); shot('KO +14: a água recua');
    GAME.run(70); shot('+84: seco');
    GAME.run(50); shot('+134: volta a onda mansa');
    GAME.run(110); shot('+244: de volta');
  `,
  // enquadramentos: de sempre, plano aberto, nas duas paredes, maré cheia e o cartão do cenário (com a regra)
  recifeVista: `
    ${start()}
    tideAt(600);
    A.x = -200; B.x = 200; GAME.run(120); clean(); shot('enquadramento de sempre' + lv());
    A.x = -480; B.x = 480; GAME.run(60); clean(); shot('plano aberto');
    A.x = -760; B.x = -930; GAME.run(60); clean(); shot('na parede esquerda');
    A.x = 760; B.x = 930; GAME.run(60); clean(); shot('na parede direita');
    tideAt(3600); A.x = -480; B.x = 480; GAME.run(120); clean(); shot('maré alta, plano aberto' + lv());
    A.x = -150; B.x = 150; GAME.run(60); clean(); shot('maré alta, de perto');
    Alvorada.fixed = null;
    GAME.screen('stage', { mode: 'cpu', pick: ['tide', 'monk'] });
    for (let i = 0; i < STAGE_ORDER.length; i++) { if (STAGE_ORDER[StageScreen.sel] === 'recife') break; StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; }
    GAME.frames(30); shot('cartão do cenário');
  `,
  // os três momentos do Relógio, com a maré baixa e com a maré alta
  recifeRelogio: `
    ${start({ k: 0 })}
    for (const [tide, nome] of [[300, 'baixa'], [3400, 'alta']]) {
      for (const [k, m] of [[0, 'noite'], [0.5, 'aurora'], [1, 'dia']]) {
        Alvorada.fixed = k; tideAt(tide); A.x = -220; B.x = 220; GAME.run(70); clean(); shot(m + ' (k ' + k + '), maré ' + nome);
      }
    }
    Alvorada.fixed = null;
  `,
  // a regra em seis passos: seco, o aviso um segundo antes da primeira marca, a marca, o centro coberto, andando na
  // água funda e a cheia (a régua no alto mostra o nível e a seta de onde ela vai chegar)
  recifeRegra: `
    ${start({ k: 0.6 })}
    A.x = -300; B.x = 300; GAME.run(60); clean(); shot('1. começo: seco' + lv());
    tideAt(1050 - 140); GAME.run(100); clean(); shot('2. aviso: 1 s antes da marca' + lv());
    GAME.run(46); clean(); shot('3. primeira marca' + lv());
    tideAt(2160); A.x = -200; B.x = 200; GAME.run(100); clean(); shot('4. centro coberto' + lv());
    tideAt(3150); A.x = -600; B.x = 300; GAME.run(90); for (let i = 0; i < 36; i++) GAME.run(1, IN.RIGHT); clean(); shot('5. andando na água funda' + lv());
    tideAt(4300); GAME.run(100); clean(); shot('6. cheia' + lv());
  `,
  // de perto, para conferir detalhe (use --scale 1): pegadas e caranguejos no seco, peixes e esteira na água rasa
  recifeDetalhe: (p1 = 'tide') => `
    ${start({ k: 1, p1 })}
    tideAt(700); A.x = -260; B.x = 160; GAME.run(60);
    for (let i = 0; i < 30; i++) GAME.run(1, IN.RIGHT); GAME.run(20); clean(); shot('seco: pegadas e caranguejos' + lv());
    A.x = -560; B.x = -380; GAME.run(90); clean(); shot('água rasa: peixes' + lv());
    tideAt(1050 - 75); A.x = -200; B.x = 200; GAME.run(30); clean(); shot('aviso: a areia escurece' + lv());
  `,
  // quadro a quadro: ko (a água recua e volta), aviso (a ondulação de antes da marca) ou parede (as cracas)
  recifeFilme: (kind = 'ko') => `
    ${start({ k: 0.7 })}
    tideAt('${kind}' === 'aviso' ? 2100 - 200 : 2400); A.x = -260; B.x = 200; GAME.run(120); clean();
    if ('${kind}' === 'ko') { ev({ type: 'cineFinal', target: 1, ko: true, px: B.x, py: B.y - 110, dir: 1 }); }
    if ('${kind}' === 'parede') { A.x = 700; B.x = 920; GAME.run(20); ev({ type: 'wallBounce', side: 1, x: 950, y: -200 }); }
    let t = 0; for (const f of [4, 14, 30, 50, 80, 110, 150, 200]) { GAME.run(f - t); t = f; clean(); shot('${kind} +' + f + lv() + (W.warn > 0 ? ' AVISO' : '')); }
  `,
};

export default scenarios;

// ---------- custo com GPU de verdade ----------
// Chromium com Metal: luta IA × IA no recife com a maré subindo; mede por quadro o tempo das chamadas do cenário (art,
// wall, floor, front, step) e o quadro inteiro, contra a mesma luta no templo. Saída em JSON.
async function measure() {
  const { playwrightPath } = await import('./pw-path.mjs');
  const require = createRequire(import.meta.url);
  const { chromium } = require(playwrightPath());
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const frames = Number(process.argv.find(a => /^\d+$/.test(a)) || 600);
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '?manual=1');
  await page.waitForFunction(() => window.GAME);
  const res = await page.evaluate(new Function('n', `return (async () => { ${PERF_BODY} })();`), frames).catch(e => ({ error: String(e) }));
  const gpu = await page.evaluate(() => {
    const c = document.createElement('canvas').getContext('webgl');
    const d = c && c.getExtension('WEBGL_debug_renderer_info');
    return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'desconhecido';
  });
  await browser.close();
  console.log(JSON.stringify({ gpu, ...res }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1));
  if (errors.length) console.log('ERROS:', errors.slice(0, 5));
}

const PERF_BODY = `
  const cv = Display.ctx, flush = () => cv.getImageData(0, 0, 1, 1);
  const sorted = a => a.slice().sort((x, y) => x - y), avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const p95 = a => sorted(a)[Math.floor(a.length * 0.95)];
  const f = a => ({ avg: avg(a), p95: p95(a), max: Math.max(...a) });
  const run = (stage, n) => {
    const st = STAGES[stage], cpu = { ms: 0 }, keep = {};
    const wrap = (obj, fn) => { if (!obj[fn]) return; keep[fn] = obj[fn]; const g = obj[fn]; obj[fn] = (...a) => { const t0 = performance.now(); const r = g.apply(obj, a); cpu.ms += performance.now() - t0; return r; }; };
    ['art', 'wall', 'floor', 'front', 'step'].forEach(fn => wrap(st, fn));
    const artKeep = STAGE_ART[stage], wallKeep = WALL_ART[stage];
    STAGE_ART[stage] = st.art; WALL_ART[stage] = st.wall ? (ctx, s, x0, t, ink) => st.wall(ctx, s, x0, t, ink) : wallKeep;
    const frame = [], stageMs = [];
    let i = 0, seed = 5;
    const fight = () => { GAME.start({ p1: 'tide', p2: 'monk', stage, cpu: [null, null], skipIntro: true, seed: seed++ }); GAME.G.ai = [createAI(0, 'aggressive', 3, 6), createAI(1, 'chaotic', 4, 6)]; GAME.G.M.timer = ROUND_TIME - 1200; };
    fight();
    for (; i < n; i++) {
      if (GAME.G.M.phase !== 'fight') fight();
      cpu.ms = 0;
      GAME.run(1);
      const t0 = performance.now();
      GAME.render(); flush();
      frame.push(performance.now() - t0); stageMs.push(cpu.ms);
    }
    for (const fn in keep) st[fn] = keep[fn];
    STAGE_ART[stage] = artKeep; WALL_ART[stage] = wallKeep;
    return { frame: f(frame), stage: f(stageMs) };
  };
  run('recife', 60);
  const b0 = Biombo.bakes, recife = run('recife', n), b1 = Biombo.bakes, temple = run('temple', n), recife2 = run('recife', n);
  return { frames: n, canvas: [Display.W, Display.H], recife, recife2, temple, extra: recife.frame.avg - temple.frame.avg, agua: RecifeWorld.agua.count(), peixes: RecifeWorld.fish.length, pegadas: RecifeWorld.prints.length,
    biombo: { folhas: Biombo.cache.size, mb: Biombo.bytes / 1048576, pinturasNaMedida: b1 - b0, recifeFolhas: [...Biombo.cache.keys()].filter(k => k.startsWith('rcf')).length,
      recifeMb: [...Biombo.cache.entries()].filter(([k]) => k.startsWith('rcf')).reduce((a, [, e]) => a + e.bytes, 0) / 1048576,
      maiores: [...Biombo.cache.entries()].filter(([k]) => k.startsWith('rcf')).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 8).map(([k, e]) => k + ' ' + (e.bytes / 1048576).toFixed(1) + ' MB ' + e.cv.width + 'x' + e.cv.height) } };
`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await measure();
