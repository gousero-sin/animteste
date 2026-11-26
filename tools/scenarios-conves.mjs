// The Ocean Dawn · capturas do cenário Convés ao Amanhecer (com lutadores antigos: tide e monk).
// uso: node tools/shot.mjs conves out/ocean/conves/reacoes.png --cols 4
//      node tools/shot.mjs convesVista out/ocean/conves/vista.png --cols 4
//      node tools/shot.mjs convesRelogio out/ocean/conves/relogio.png --cols 3
//      node tools/shot.mjs convesRegra out/ocean/conves/regra.png --cols 6
//      node tools/shot.mjs convesFilme:<wash|overboard|tilt> out/ocean/conves/filme.png --cols 4
// custo com GPU de verdade (Chromium + Metal): node tools/scenarios-conves.mjs [quadros]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

// partida no convés; o.rule = false desliga a chave das regras de palco; o.k força o momento do Relógio
const start = (o = {}) => `
  Settings.data.stageRules = ${o.rule === false ? 'false' : 'true'};
  Alvorada.fixed = ${o.k === undefined ? 0.5 : o.k === null ? 'null' : o.k};
  GAME.start({ p1: '${o.p1 || 'tide'}', p2: '${o.p2 || 'monk'}', stage: 'conves', cpu: [null, null], skipIntro: true, seed: ${o.seed || 7} });
  const G = GAME.G, [A, B] = G.M.fighters, W = ConvesWorld, S = G.M.ruleS;
  const clean = () => { HUD.ann.length = 0; };
  const ev = e => { Kairos.onEvent(Object.assign({ slot: 0, x: 0, y: 0 }, e), G); };
  // relógio da regra: põe o convés num ponto do ciclo (t em quadros de luta) e deixa o desenho alcançar
  const tiltAt = t => { if (S) S.t = t; else W.t = t; GAME.run(12); };
`;

const scenarios = {
  // reações do mundo: golpe forte (lascas, gaivotas, barris), paredes, quique, KO com a onda lavando o convés
  conves: `
    ${start({ k: 0.55 })}
    A.x = -170; B.x = 170; tiltAt(0); clean(); shot('início: convés nivelado');
    tiltAt(100); GAME.run(150); clean(); shot('balanço: barris rolam para o lado baixo');
    A.x = -140; B.x = 60; A.face = 1; B.face = -1;
    ev({ type: 'hit', px: 60, py: -120, big: 2, dir: 1 }); GAME.run(8); clean(); shot('golpe forte +8: lascas e gaivotas');
    GAME.run(40); clean(); shot('+48: gaivotas no ar');
    A.x = 760; B.x = 940; GAME.run(30);
    ev({ type: 'wallBounce', slot: 1, side: 1, x: 950, y: -160 }); GAME.run(6); clean(); shot('parede direita +6');
    A.x = -760; B.x = -940; GAME.run(30);
    ev({ type: 'wallBounce', slot: 1, side: -1, x: -950, y: -200 }); GAME.run(6); clean(); shot('parede esquerda +6');
    A.x = -150; B.x = 150; GAME.run(30);
    ev({ type: 'groundBounce', slot: 1, x: 150, y: 0, v: 1400 }); GAME.run(6); clean(); shot('quique no chão +6');
    B.hp = 1; A.x = B.x - 120; A.face = 1; GAME.run(1, IN.HEAVY);
    let n = 0; while (G.M.phase === 'fight' && n++ < 90) GAME.run(1);
    GAME.run(14); shot('KO +14: a onda entra');
    GAME.run(22); shot('+36: lava o convés');
    GAME.run(40); shot('+76: escorre');
    GAME.run(120); shot('+196');
  `,
  // enquadramentos e o cartão do cenário (com a chave ligada e desligada)
  convesVista: `
    ${start({ k: 0.5 })}
    GAME.run(120); clean(); shot('enquadramento de sempre');
    A.x = -480; B.x = 480; GAME.run(60); clean(); shot('plano aberto');
    A.x = -760; B.x = -940; GAME.run(60); clean(); shot('na amurada esquerda');
    A.x = 760; B.x = 940; GAME.run(60); clean(); shot('na amurada direita');
    A.x = -170; B.x = 170; GAME.run(40); B.vy = -1500; B.y = -10; GAME.run(28); clean(); shot('pulo: cabos e velas no alto');
    GAME.screen('stage', { mode: 'cpu', pick: ['tide', 'monk'] });
    for (let i = 0; i < STAGE_ORDER.length; i++) { if (STAGE_ORDER[StageScreen.sel] === 'conves') break; StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; }
    GAME.frames(40); shot('cartão do cenário (regra ligada)');
    Settings.data.stageRules = false; GAME.frames(10); shot('cartão (regra desligada)');
    Settings.data.stageRules = true;
  `,
  // os três momentos do Relógio (noite, aurora, dia), com a luta e encostado na amurada
  convesRelogio: `
    ${start({ k: 0 })}
    for (const [k, nome] of [[0, 'noite (k 0)'], [0.5, 'aurora (k 0,5)'], [1, 'dia (k 1)']]) {
      Alvorada.fixed = k; A.x = -170; B.x = 170; A.face = 1; B.face = -1; GAME.run(50); clean(); shot(nome);
    }
    for (const [k, nome] of [[0, 'noite, plano aberto'], [0.5, 'aurora, plano aberto'], [1, 'dia, plano aberto']]) {
      Alvorada.fixed = k; A.x = -480; B.x = 480; GAME.run(50); clean(); shot(nome);
    }
    Alvorada.fixed = null; G.M.round = 1; G.M.timer = ROUND_TIME * 0.35; A.x = -170; B.x = 170; GAME.run(2); clean(); shot('relógio real: fim do round 1');
  `,
  // a regra em seis passos: inclinação, o aviso 1 s antes da virada, a virada, a amurada rachando, quebrada e o Homem ao Mar
  convesRegra: `
    ${start({ k: 0.45 })}
    A.x = -170; B.x = 170; A.face = 1; B.face = -1;
    tiltAt(120); GAME.run(20); clean(); shot('1. inclinado: escorregam para a direita');
    tiltAt(198); clean(); shot('2. primeiro quadro do aviso, 1 s antes da virada');
    tiltAt(300); GAME.run(10); clean(); shot('3. virou: o lado baixo é a esquerda');
    A.x = 640; B.x = 900; S.rail[1] = 1; ev({ type: 'pvvRailCrack', slot: 1, side: 1, rail: 1, x: 950 }); GAME.run(10); clean(); shot('4. amurada rachada (1 balaústre)');
    S.rail[1] = 0; ev({ type: 'pvvRailCrack', slot: 1, side: 1, rail: 0, x: 950 }); ev({ type: 'pvvRailBreak', slot: 1, side: 1, x: 950 }); GAME.run(30); clean(); shot('5. amurada quebrada: o vão');
    G.M.events = []; pvvListOverboard(G.M, S, B, 1); for (const e of G.M.events.splice(0)) Present.handle(e, G);
    GAME.run(16); shot('6. Homem ao Mar: volta pelo cabo');
  `,
  // um quadro só (inspeção de perto): convesUm:<k>:<x de A>:<x de B>:<t da regra>
  convesUm: (k = '0.5', ax = '-170', bx = '170', t = '0', hp = '3') => `
    ${start({ k: Number(k) })}
    A.x = ${ax}; B.x = ${bx}; A.face = 1; B.face = -1; tiltAt(${t});
    for (let h = 2; h >= ${hp}; h--) { S.rail[1] = h; ev({ type: 'pvvRailCrack', slot: 1, side: 1, rail: h, x: 950 }); }
    if (${hp} === 0) ev({ type: 'pvvRailBreak', slot: 1, side: 1, x: 950 });
    GAME.run(40); clean(); shot('k ${k}');
  `,
  // quadro a quadro: a onda do KO, o Homem ao Mar ou a virada
  convesFilme: (kind = 'wash') => `
    ${start({ k: 0.5 })}
    A.x = -260; B.x = 200; A.face = 1; B.face = -1; GAME.run(30); clean();
    if ('${kind}' === 'wash') ConvesWorld.parts.length = 0, cnvStartWash(ConvesWorld, 1);
    if ('${kind}' === 'overboard') { A.x = 640; B.x = 900; S.rail[1] = 0; ev({ type: 'pvvRailBreak', slot: 1, side: 1, x: 950 }); GAME.run(10); G.M.events = []; pvvListOverboard(G.M, S, B, 1); for (const e of G.M.events.splice(0)) Present.handle(e, G); }
    if ('${kind}' === 'tilt') tiltAt(150);
    let t = 0; for (const f of [4, 12, 22, 34, 48, 62, 80, 110]) { GAME.run(f - t); t = f; clean(); shot('${kind} +' + f); }
  `,
};

export default scenarios;

// ---------- custo com GPU de verdade ----------
// Chromium com Metal; a mesma luta IA × IA (mesmas sementes, mesmos golpes fortes e a onda a cada 400 quadros) no convés
// e no templo, em blocos alternados. O custo do cenário é a diferença do QUADRO INTEIRO (render + getImageData, que força
// a GPU a terminar: a rasterização das folhas entra), não só o tempo de CPU das chamadas. A memória do Biombo é medida
// depois de passar pelos cinco momentos do Relógio (noite → dia), o pior caso.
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
  Settings.data.stageRules = true;
  const cv = Display.ctx, flush = () => cv.getImageData(0, 0, 1, 1);
  const sorted = a => a.slice().sort((x, y) => x - y), avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const f = a => ({ avg: avg(a), med: sorted(a)[a.length >> 1], p95: sorted(a)[Math.floor(a.length * 0.95)], max: Math.max(...a) });
  const MB = b => b / 1048576, cnvBytes = () => [...Biombo.cache.entries()].filter(([k]) => k.startsWith('cnv')).reduce((s, [, e]) => s + e.bytes, 0);
  const st = STAGES.conves, cpu = { ms: 0 };
  for (const fn of ['art', 'wall', 'floor', 'front', 'step']) { const g = st[fn]; st[fn] = (...a) => { const t0 = performance.now(); const r = g(...a); cpu.ms += performance.now() - t0; return r; }; }
  STAGE_ART.conves = st.art; WALL_ART.conves = st.wall;
  const out = { conves: [], temple: [], cpu: [] };
  let peak = 0, peakCnv = 0, bakes = 0;
  const block = async (stage, seed, len, keep) => {
    GAME.start({ p1: 'tide', p2: 'monk', stage, cpu: [null, null], skipIntro: true, seed });
    GAME.G.ai = [createAI(0, 'aggressive', 3, 6), createAI(1, 'chaotic', 4, 6)];
    let s = seed; const rr = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const b0 = Biombo.bakes;
    for (let i = 0; i < len; i++) {
      if (GAME.G.M.phase !== 'fight') { GAME.start({ p1: 'tide', p2: 'monk', stage, cpu: [null, null], skipIntro: true, seed: seed + i }); GAME.G.ai = [createAI(0, 'aggressive', 3, 6), createAI(1, 'chaotic', 4, 6)]; }
      if (rr() < 0.02) Kairos.onEvent({ type: 'hit', px: (rr() - 0.5) * 800, py: -120, big: 2, dir: 1, slot: 0 }, GAME.G);
      if (i % 400 === 200) Kairos.onEvent({ type: 'cineFinal', px: 0, py: -100, dir: 1, slot: 0 }, GAME.G);
      cpu.ms = 0;
      GAME.run(1);
      const t0 = performance.now();
      GAME.render(); flush();
      const dt = performance.now() - t0;
      if (keep && i >= 30) { out[stage].push(dt); if (stage === 'conves') out.cpu.push(cpu.ms); }
      peak = Math.max(peak, Biombo.bytes); peakCnv = Math.max(peakCnv, cnvBytes());
      if (i % 30 === 0) await new Promise(r => setTimeout(r, 0));
    }
    if (keep && stage === 'conves') bakes += Biombo.bakes - b0;
  };
  // os cinco momentos do Relógio primeiro (todas as folhas pintadas uma vez), depois o relógio de verdade
  for (const k of [0, 0.25, 0.5, 0.75, 1]) { Alvorada.fixed = k; await block('conves', 3, 40, false); }
  const memRelogio = { pico: MB(peak), picoConves: MB(peakCnv), agora: MB(Biombo.bytes), conves: MB(cnvBytes()) };
  Alvorada.fixed = null;
  await block('temple', 5, 60, false); await block('conves', 5, 60, false);
  const len = Math.max(150, Math.round(n / 4));
  for (let r = 0; r < 4; r++) { await block('temple', 7 + r, len, true); await block('conves', 7 + r, len, true); }
  const q = f(out.conves), t = f(out.temple);
  return {
    frames: out.conves.length, canvas: [Display.W, Display.H],
    quadro: { conves: q, templo: t, custoDoCenario: { avg: q.avg - t.avg, med: q.med - t.med, p95: q.p95 - t.p95 } },
    cpuDasChamadas: f(out.cpu), pinturasNaMedida: bakes,
    biombo: { orcamentoMB: BIOMBO_BUDGET / 1048576, depoisDosCincoMomentos: memRelogio, picoTotalMB: MB(peak), picoConvesMB: MB(peakCnv), info: Biombo.info(),
      maiores: [...Biombo.cache.entries()].filter(([k]) => k.startsWith('cnv')).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 10).map(([k, e]) => k + ' ' + MB(e.bytes).toFixed(1) + ' MB ' + e.cv.width + 'x' + e.cv.height) },
    partes: ConvesWorld.parts.length,
  };
`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await measure();
