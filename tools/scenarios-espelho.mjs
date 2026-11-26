// The Ocean Dawn · Espelho, Relógio da Alvorada e Molhado: capturas de demonstração e medida de custo.
// Demonstração num cenário antigo claro (o Templo Nevado) com Iara (tide) e Monge (monk): o cenário ganha, só nesta
// página, um Espelho no chão, o céu do Relógio e o Molhado nos lutadores, ligados como um cenário novo ligaria.
// uso: node tools/shot.mjs espelho out/ocean/espelho/demo.png --cols 3
//      node tools/shot.mjs espelhoRelogio out/ocean/espelho/relogio.png --cols 3
//      node tools/shot.mjs espelhoMolhado out/ocean/espelho/molhado.png --cols 3
//      node tools/shot.mjs espelhoFilme:koLand out/ocean/espelho/filme.png --cols 4
//      node tools/shot.mjs espelhoMare out/ocean/espelho/mare.png --cols 3
// custo com GPU de verdade (Chromium + Metal): node tools/scenarios-espelho.mjs [quadros] [--sw]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

// liga o Espelho, o Relógio e o Molhado no templo, como o -world.js de um cenário novo faria. o.level = nível da água,
// o.k = momento forçado do Relógio (null = o relógio da luta), o.mare = fundura por posição da regra Maré
const setup = (o = {}) => `
  Alvorada.fixed = ${o.k === undefined ? 1 : o.k === null ? 'null' : o.k};
  const T = STAGES.temple, ART0 = STAGE_ART.temple;
  const agua = Espelho.make({ x0: -1400, x1: 1400, cells: 96, y: 0, tension: 0.03, damp: 0.985, level: ${o.level === undefined ? 0.45 : o.level}${o.mare ? ", depthAt: (x, L) => STAGE_RULES.pvvTide.depth(L, x)" : ''} });
  window.ESP_AGUA = agua;
  T.ownSky = true;
  STAGE_ART.temple = (ctx, cam, V, time, st) => {
    const k = Alvorada.smooth(GAME.G);
    Alvorada.sky(ctx, V, k, { time });
    const f = Biombo.frameOf(cam, V, 0.04);
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    Alvorada.drawMoon(ctx, 160, -630, 34, k);   // acima dos picos e abaixo dos nomes da HUD (mais baixo, as montanhas e a névoa a cobrem)
    Alvorada.drawSun(ctx, -620, -330, 46, k, { rise: 300 });
    ART0(ctx, cam, V, time, st);
    const q = Math.round(k * 16) / 16, L = Alvorada.tint(q), I = Alvorada.light(q);   // uma folha por degrau de k
    Biombo.wash(ctx, V, 'esp:luz:' + q, [[0, L.map(v => v * I)], [1, L.map(v => v * I)]], 0.55 * (1 - k), 'multiply');
    // a lua passa por baixo da tinta da noite (multiply): o brilho dela volta por cima, em 'screen'
    ctx.setTransform(f.sc, 0, 0, f.sc, f.gx, f.gy);
    Biombo.glow(ctx, 160, -630, 52, [214, 226, 255], 0.55 * Math.max(0, 1 - k / 0.62), 'screen');
    Alvorada.horizon(ctx, V, V.y + V.h * 0.62, k, 260);
  };
  T.floor = (ctx, time, cam, V) => agua.drawBack(ctx, cam, V, time);
  T.front = (ctx, time, cam, V, env) => { agua.drawFront(ctx, cam, V, time, env && env.alpha); Molhado.draw(ctx); };
  T.step = (dt, G) => { const k = Alvorada.smooth(G); agua.k = k; agua.light = Alvorada.tint(k); agua.sunX = G.cam ? G.cam.x - 300 : -300; agua.glint = Math.max(0, 1 - Math.abs(k - 0.55) * 2.2); agua.step(dt, G); Molhado.step(dt, G); };
  T.onEvent = (e, G) => agua.onEvent(e, G);
  T.reset = () => { agua.reset(); Molhado.reset(); };
  Molhado.surface = agua;
  GAME.start({ p1: '${o.p1 || 'tide'}', p2: '${o.p2 || 'monk'}', stage: 'temple', cpu: [null, null], skipIntro: true, seed: 5 });
  const G = GAME.G, [A, B] = G.M.fighters;
  const clean = () => { HUD.ann.length = 0; };
`;

const scenarios = {
  // a demonstração da §7.2: reflexo, passo, esteira, pulo, queda, corpo jogado no KO e o pano pingando
  espelho: `
    ${setup({ level: 0.5 })}
    A.x = -170; B.x = 170; GAME.run(90); clean(); shot('água parada: reflexo');
    agua.level = 0.12; GAME.run(4); for (let i = 0; i < 26; i++) GAME.run(1, IN.RIGHT); clean(); shot('água rasa: passos');
    agua.level = 0.9; A.x = -520; B.x = 380; GAME.run(30);
    for (let i = 0; i < 45; i++) GAME.run(1, IN.RIGHT); clean(); shot('água funda: esteira');
    GAME.run(40); GAME.run(1, IN.UP); let n = 0;
    while (A.y >= 0 && n++ < 30) GAME.run(1);              // espera sair do chão (prejump)
    n = 0; while (A.y < 0 && n++ < 120) GAME.run(1);       // e voltar
    GAME.run(3); clean(); shot('pouso +3');
    A.x = -140; B.x = 30; A.face = 1; B.face = -1; GAME.run(60); B.hp = 1; GAME.run(1, IN.HEAVY);
    n = 0; while (G.M.phase === 'fight' && n++ < 80) GAME.run(1);
    n = 0; while (!G.M.events.some(e => e.type === 'koLand') && n++ < 120) GAME.run(1);
    GAME.run(3); shot('KO: corpo jogado +3'); GAME.run(9); shot('+12');
    GAME.run(40); shot('+52: espuma e anéis');
    Molhado.wet(0, 1); GAME.run(50); shot('molhado: pano pingando');
  `,
  // os três momentos do Relógio (k 0, 0,5 e 1), com a água tingida pela luz de cada um
  espelhoRelogio: `
    ${setup({ level: 0.55, k: 0 })}
    for (const [k, nome] of [[0, 'noite (k 0)'], [0.25, 'antes da aurora (k 0,25)'], [0.5, 'aurora (k 0,5)'], [0.75, 'manhã (k 0,75)'], [1, 'dia (k 1)']]) {
      Alvorada.fixed = k; A.x = -170; B.x = 170; GAME.run(40); agua.splash(B.x + 40, 0.7); GAME.run(6); clean(); shot(nome);
    }
    Alvorada.fixed = null; G.M.round = 3; G.M.wins = [1, 1]; G.M.timer = ROUND_TIME * 0.7; GAME.run(2); clean(); shot('round decisivo (relógio real)');
  `,
  // pano molhado e seco: a Iara (faixas) e o Monge encharcados, pingando, e 7 s depois secos
  espelhoMolhado: `
    ${setup({ level: 0.3 })}
    A.x = -150; B.x = 150; GAME.run(60); clean(); shot('seco');
    Molhado.wet(0, 1); Molhado.wet(1, 1); GAME.run(20); clean(); shot('encharcado +20');
    for (let i = 0; i < 30; i++) GAME.run(1, IN.RIGHT, IN.RIGHT); clean(); shot('andando molhado');
    GAME.run(120); shot('3 s: secando');
    GAME.run(240); shot('7 s: seco');
  `,
  // quadro a quadro de um respingo: koLand (corpo jogado), land (pouso) ou step (passo)
  espelhoFilme: (kind = 'koLand') => `
    ${setup({ level: 0.7 })}
    A.x = -260; B.x = 120; GAME.run(60); clean();
    const x = 40, ev = { koLand: { type: 'koLand', x, v: 1800, slot: 1 }, land: { type: 'land', x, v: 1500, slot: 1 }, step: null }['${kind}'];
    if (ev) agua.onEvent(ev, G); else agua.splash(x, 0.2, { kind: 'step' });
    let t = 0; for (const f of [1, 3, 6, 10, 15, 22, 32, 48]) { GAME.run(f - t); t = f; shot('${kind} +' + f); }
  `,
  // fundura por posição (a curva d(x) da Maré): as pontas enchem antes do centro
  espelhoMare: `
    ${setup({ level: 0.1, mare: true })}
    A.x = -480; B.x = 480; GAME.run(30);
    for (const L of [0.1, 0.3, 0.45, 0.6, 0.8, 1]) { agua.level = L; GAME.run(20); clean(); shot('maré ' + L); }
  `,
};

export default scenarios;

// ---------- custo com GPU de verdade ----------
// Chromium com Metal (o padrão do Playwright rasteriza por software e mede ao contrário). Mede, quadro a quadro, com o
// canvas forçado a terminar o quadro (getImageData): o quadro inteiro com e sem a camada d'água, e o tempo de CPU das
// chamadas (step + drawBack + drawFront + Molhado). Saída em JSON.
async function measure() {
  const { playwrightPath } = await import('./pw-path.mjs');
  const require = createRequire(import.meta.url);
  const { chromium } = require(playwrightPath());
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const frames = Number(process.argv.find(a => /^\d+$/.test(a)) || 600);
  const sw = process.argv.includes('--sw');
  const browser = await chromium.launch(sw ? {} : { channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '?manual=1');
  await page.waitForFunction(() => window.GAME);
  const body = setup({ level: 0.6, k: null }) + PERF_BODY;
  const res = await page.evaluate(new Function('n', `return (async () => { ${body} })();`), frames).catch(e => ({ error: String(e) }));
  const gpu = await page.evaluate(() => {
    const c = document.createElement('canvas').getContext('webgl');
    const d = c && c.getExtension('WEBGL_debug_renderer_info');
    return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'desconhecido';
  });
  await browser.close();
  console.log(JSON.stringify({ gpu, sw, ...res }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1));
  if (errors.length) console.log('ERROS:', errors.slice(0, 5));
}

// corpo da medida (roda na página, depois do setup): luta IA × IA, respingos de semente fixa, A/B da camada d'água
const PERF_BODY = `
  G.ai = [createAI(0, 'aggressive', 3, 6), createAI(1, 'chaotic', 4, 6)];
  const cv = Display.ctx, flush = () => cv.getImageData(0, 0, 1, 1);
  const wrap = (obj, fn, acc) => { const f = obj[fn].bind(obj); obj[fn] = (...a) => { const t0 = performance.now(); const r = f(...a); acc.ms += performance.now() - t0; return r; }; };
  const cpu = { ms: 0 };
  ['drawBack', 'drawFront', 'step'].forEach(f => wrap(agua, f, cpu));
  ['draw', 'step'].forEach(f => wrap(Molhado, f, cpu));
  const sorted = a => a.slice().sort((x, y) => x - y), avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const p95 = a => sorted(a)[Math.floor(a.length * 0.95)];
  let seed = 7; const rr = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const run = (on, n) => {
    const T = STAGES.temple, keep = [T.floor, T.front];
    if (!on) { T.floor = null; T.front = (ctx) => Molhado.draw(ctx); }
    const frame = [], water = [];
    for (let i = 0; i < n; i++) {
      if (G.M.phase !== 'fight') GAME.start({ p1: 'tide', p2: 'monk', stage: 'temple', cpu: [null, null], skipIntro: true, seed: 5 + i }), G.ai = [createAI(0, 'aggressive', 3, 6), createAI(1, 'chaotic', 4, 6)];
      if (rr() < 0.06) agua.splash((rr() - 0.5) * 900, rr(), { slot: rr() < 0.5 ? 0 : 1 });
      if (i % 90 === 0) Molhado.wet(i % 180 ? 0 : 1, 1);
      cpu.ms = 0;
      GAME.run(1);
      const t0 = performance.now();
      GAME.render(); flush();
      frame.push(performance.now() - t0); water.push(cpu.ms);
    }
    T.floor = keep[0]; T.front = keep[1];
    return { frame, water };
  };
  run(true, 60);
  const on = run(true, n), off = run(false, n), on2 = run(true, n);
  const f = a => ({ avg: avg(a), p95: p95(a), max: Math.max(...a) });
  return {
    frames: n, canvas: [Display.W, Display.H],
    quadroComAgua: f(on.frame.concat(on2.frame)), quadroSemAgua: f(off.frame),
    custoAgua: avg(on.frame.concat(on2.frame)) - avg(off.frame),
    cpuChamadas: f(on.water.concat(on2.water)),
    contagem: agua.count(),
  };
`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await measure();
