// The Ocean Dawn · capturas do cenário Quebra-Mar (id quebramar, regra pvvBreak), sempre com Iara (tide) e Monge (monk).
// uso: node tools/shot.mjs quebramar out/ocean/quebramar/reacoes.png --cols 4
//      node tools/shot.mjs quebramarVista out/ocean/quebramar/vista.png --cols 4
//      node tools/shot.mjs quebramarRelogio out/ocean/quebramar/relogio.png --cols 3
//      node tools/shot.mjs quebramarRegra out/ocean/quebramar/regra.png --cols 6
//      node tools/shot.mjs quebramarFilme out/ocean/quebramar/filme.png --cols 6       (a onda quadro a quadro)
//      node tools/shot.mjs quebramarSemRegra out/ocean/quebramar/sem-regra.png --cols 4 (chave desligada: só enfeite)
//      node tools/shot.mjs quebramarKO out/ocean/quebramar/ko.png --cols 4             (a onda maior de todas)
//      node tools/shot.mjs quebramarAvisoPorto out/ocean/quebramar/aviso-porto.png --cols 3 (a luta do lado do porto)
//      node tools/shot.mjs quebramarKOMeio out/ocean/quebramar/ko-meio.png --cols 4      (KO com a onda no meio do chão)
const start = (o = {}) => `
  Alvorada.fixed = ${o.k === undefined ? 'null' : o.k};
  const keepRules = Settings.data.stageRules;
  Settings.data.stageRules = ${o.rules === false ? 'false' : 'true'};
  GAME.start({ p1: '${o.p1 || 'tide'}', p2: '${o.p2 || 'monk'}', stage: 'quebramar', cpu: [null, null], skipIntro: true, seed: 7 });
  Settings.data.stageRules = keepRules;
  const G = GAME.G, M = G.M, [A, B] = M.fighters, W = QuebramarWorld;
  const clean = () => { HUD.ann.length = 0; };
  // anda a luta até a regra estar a 'to' quadros da onda (ou 'since' quadros depois dela)
  const untilTo = to => { let n = 0; while (W.toNext !== to && n++ < 4000) GAME.run(1); };
  const pos = (a, b) => { A.x = a; B.x = b; };
  const label = () => (M.ruleS ? 't ' + M.ruleS.t + (M.ruleS.front !== null ? ' · frente em ' + Math.round(M.ruleS.front) : ' · onda em ' + (M.ruleS.next - M.ruleS.t)) : 'sem regra · ' + W.toNext);
`;

export default {
  // reações: golpe forte (lascas), parede do mar (tetrápode escorrega), parede da terra (reboco), quique, onda no lutador
  quebramar: `
    ${start({ k: 0.55 })}
    A.x = -170; B.x = 170; GAME.run(90); clean(); shot('inicial');
    const ev = o => Kairos.onEvent(o, G);
    ev({ type: 'hit', px: 120, py: -120, big: 2, dir: 1 }); GAME.run(5); shot('golpe forte +5: lascas de pedra');
    GAME.run(25); shot('+30: poças tremendo');
    A.x = -700; B.x = -880; GAME.run(30);
    ev({ type: 'wallBounce', side: -1, x: -950, y: -140 }); GAME.run(8); shot('parede do mar: tetrápode escorrega');
    ev({ type: 'wallBounce', side: -1, x: -950, y: -100 }); GAME.run(30); shot('segundo baque');
    A.x = 700; B.x = 880; GAME.run(30);
    ev({ type: 'wallBounce', side: 1, x: 950, y: -120 }); GAME.run(6); shot('parede da terra: reboco do farol');
    ev({ type: 'wallBounce', side: 1, x: 950, y: -60 }); GAME.run(40); shot('marcas no tambor');
    A.x = -170; B.x = 170; GAME.run(40);
    ev({ type: 'groundBounce', x: 170, y: 0, v: 1400 }); GAME.run(4); shot('quique no chão');
    untilTo(1); GAME.run(18); clean(); shot('a onda acerta os dois');
    GAME.run(16); clean(); shot('lençol escorrendo, encharcados');
  `,
  // enquadramentos: de sempre, plano aberto, cada parede e o cartão do cenário com o nome da regra
  quebramarVista: `
    ${start({ k: 0.55 })}
    GAME.run(120); clean(); shot('enquadramento de sempre');
    A.x = -480; B.x = 480; GAME.run(60); clean(); shot('plano aberto');
    A.x = -760; B.x = -940; GAME.run(60); clean(); shot('parede do mar');
    A.x = 760; B.x = 940; GAME.run(60); clean(); shot('parede do farol');
    Alvorada.fixed = null;
    GAME.screen('stage', { mode: 'cpu', pick: ['tide', 'monk'] });
    Settings.data.stageRules = true;
    for (let i = 0; i < STAGE_ORDER.length; i++) { if (STAGE_ORDER[StageScreen.sel] === 'quebramar') break; StageScreen.sel = (StageScreen.sel + 1) % STAGE_ORDER.length; }
    GAME.frames(40); shot('cartão do cenário');
    StageScreen.toggleRules(); GAME.frames(10); shot('cartão, regra desligada');
    StageScreen.toggleRules();
  `,
  // os três momentos do Relógio (e os dois do meio), com a onda subindo em cada um
  quebramarRelogio: `
    ${start({ k: 0 })}
    for (const [k, nome] of [[0, 'noite (k 0)'], [0.25, 'antes da aurora (k 0,25)'], [0.5, 'aurora (k 0,5)'], [0.75, 'manhã (k 0,75)'], [1, 'dia (k 1)']]) {
      Alvorada.fixed = k; A.x = -170; B.x = 170; GAME.run(40); clean(); shot(nome);
    }
    Alvorada.fixed = 0; untilTo(50); A.x = -170; B.x = 170; GAME.run(1); clean(); shot('noite: onda subindo');
  `,
  // a regra em seis passos: calmo, aviso (água recua), 1 s antes, a quebra, o lençol cruzando, escorrendo
  quebramarRegra: `
    ${start({ k: 0.5 })}
    A.x = -200; B.x = 160; untilTo(140); clean(); shot('calmo: ' + label());
    untilTo(110); clean(); shot('aviso: a água recua · ' + label());
    untilTo(60); clean(); shot('1 s antes · ' + label());
    untilTo(1); GAME.run(QBM_IMPACT); clean(); shot('quebra · ' + label());
    GAME.run(14); clean(); shot('lençol · ' + label());
    GAME.run(50); clean(); shot('escorre para o porto · ' + label());
  `,
  // a onda quadro a quadro, com a regra ligada
  quebramarFilme: `
    ${start({ k: 0.6 })}
    A.x = -200; B.x = 160;
    for (const to of [120, 90, 60, 30, 10, 1]) { untilTo(to); clean(); shot('faltam ' + to); }
    GAME.run(1); let t = 0;
    for (const s of [3, 7, 12, 18, 26, 40]) { GAME.run(s - t); t = s; clean(); shot('+' + W.since + ' ' + label()); }
  `,
  // chave desligada: a onda só quebra atrás do paredão, nada chega à faixa da luta
  quebramarSemRegra: `
    ${start({ k: 0.5, rules: false })}
    if (M.ruleId) throw new Error('a regra devia estar desligada');
    A.x = -200; B.x = 160;
    for (const to of [100, 40]) { untilTo(to); clean(); shot(label()); }
    let n = 0; while (W.since !== QBM_IMPACT + 4 && n++ < 2000) GAME.run(1); clean(); shot('quebra atrás do paredão');
    GAME.run(30); clean(); shot('+30');
  `,
  // KO: a onda maior de todas, que cobre o farol
  quebramarKO: `
    ${start({ k: 0.8 })}
    A.x = 400; B.x = 560; A.face = 1; B.face = -1; GAME.run(60); B.hp = 1; GAME.run(1, IN.HEAVY);
    let n = 0; while (M.phase === 'fight' && n++ < 80) GAME.run(1);
    let t = 0; for (const f of [10, 40, 70, 90, 120, 180]) { GAME.run(f - t); t = f; shot('KO +' + f); }
  `,
  // a luta do lado do porto (Iara em 600, Monge em 820): a parede d'água fica fora da tela, à esquerda. O aviso tem de
  // estar no que se vê: o chão molhando com a água correndo para o mar, o borrifo cruzando o céu e os barcos descendo
  quebramarAvisoPorto: `
    ${start({ k: 0.5 })}
    pos(600, 820); GAME.run(60);
    untilTo(110); pos(600, 820); clean(); shot('porto · aviso · ' + label());
    untilTo(60); pos(600, 820); clean(); shot('porto · 1 s antes · ' + label());
    untilTo(20); pos(600, 820); clean(); shot('porto · 20 quadros antes · ' + label());
    untilTo(1); GAME.run(QBM_IMPACT); clean(); shot('porto · quebra · ' + label());
    GAME.run(20); clean(); shot('porto · +20 · ' + label());
    GAME.run(12); clean(); shot('porto · +32 · ' + label());
  `,
  // KO quando a frente está no meio do chão: ela segue até o porto, e a onda do KO vem por cima
  quebramarKOMeio: `
    ${start({ k: 0.6 })}
    pos(640, 800); A.face = 1; B.face = -1; GAME.run(30);
    untilTo(1); let n = 0; while (!(M.ruleS.front !== null && M.ruleS.front > -700) && n++ < 200) GAME.run(1);
    pos(640, 800); B.hp = 1; GAME.run(1, IN.HEAVY);
    n = 0; while (M.phase === 'fight' && n++ < 80) GAME.run(1);
    let t = 0; for (const f of [2, 12, 24, 50, 80, 110]) { GAME.run(f - t); t = f; clean(); shot('KO +' + f + ' · regra parada em ' + (M.ruleS.front === null ? '—' : Math.round(M.ruleS.front)) + ' · desenhada ' + (W.drawnFront === null ? '—' : Math.round(W.drawnFront))); }
  `,
};

// ---------- custo com GPU de verdade ----------
// node tools/scenarios-quebramar.mjs [quadros] [--cpu] [--stage temple] [--detalhe] [--lados N] [--relogio] [--reps N] [--sem-pos]
// Chromium com Metal (o padrão do Playwright rasteriza por software e mede ao contrário). Luta IA × IA com a regra
// ligada, Iara × Monge, 1920×1080, mais 240 quadros de cada KO (a onda maior de todas).
// Depois, a câmera parada em cada lado (segunda checagem, 17/11: a IA leva a câmera para onde quer, e a onda custa mais
// quando está na tela): os dois lutadores presos no lado do mar (-760/-560), no enquadramento de sempre (-200/160) e no
// lado do porto (600/820), N ondas inteiras em cada (padrão 4), da calma até o lençol escoar. A quebra sai em duas
// partes: antes do lábio bater (0 a 6 quadros) e depois (7 a 18), que é onde está o pico. --lados 0 pula esta parte.
// --sem-pos: o baque do Kairos (Kairos.wave/light) vira nada, para separar o que é o pós-processamento do motor (que,
// ligado, encarece o quadro e o fundo de qualquer cenário) do que é desenho do cenário.
// Dois cuidados que a primeira versão desta medida não tinha (revisão de 17/11):
//  1. o canvas da luta tem de estar na GPU. Com ?manual o jogo cria o contexto com willReadFrequently (pensado para as
//     capturas); aqui ele é trocado por um canvas novo sem essa opção, e uma sonda confere: um desfoque de 16 px na tela
//     inteira custa menos de 2 ms na GPU e uns 15 ms rasterizado na CPU (medido nesta máquina com
//     --disable-accelerated-2d-canvas). --cpu lança o Chromium com essa opção, para comparar com software.
//  2. o custo é a diferença entre desenhar o MESMO quadro com e sem o cenário (três vezes por quadro: com tudo, sem o
//     fundo, sem o cenário inteiro; a ordem gira), cada vez fechada pela GPU. Assim não há fecho no meio do desenho
//     para descontar. --detalhe mede peça por peça (cada uma com o seu fecho: serve para achar a cara, não como total).
//     O fecho NÃO é getImageData (que traz o quadro para a CPU e, repetido, faz o Chromium rebaixar o
//     canvas para software): o canvas é copiado para uma textura WebGL de 1×1 lida com readPixels, o que obriga a GPU
//     a terminar o que foi pedido sem tirar o canvas dela. O custo do próprio fecho é medido e descontado.
//  3. a chamada embrulhada é a que o render usa de fato: STAGE_ART[id] e WALL_ART[id] (o defineStage copia def.art
//     para STAGE_ART; trocar STAGES[id].art depois não muda nada).
async function measure() {
  const { createRequire } = await import('module');
  const path = await import('path');
  const { fileURLToPath, pathToFileURL } = await import('url');
  const { playwrightPath } = await import('./pw-path.mjs');
  const require = createRequire(import.meta.url);
  const { chromium } = require(playwrightPath());
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const li = process.argv.indexOf('--lados'), sides = li >= 0 ? Number(process.argv[li + 1]) : 4;
  const ri = process.argv.indexOf('--reps'), reps = ri >= 0 ? Math.max(1, Number(process.argv[ri + 1])) : 1;
  const frames = Number(process.argv.find((a, i) => /^\d+$/.test(a) && i !== li + 1 && i !== ri + 1) || 1800);
  const cpu = process.argv.includes('--cpu'), detail = process.argv.includes('--detalhe'), noPost = process.argv.includes('--sem-pos'), clock = process.argv.includes('--relogio');
  const si = process.argv.indexOf('--stage'), stage = si >= 0 ? process.argv[si + 1] : 'quebramar';
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', ...(cpu ? ['--disable-accelerated-2d-canvas'] : [])], timeout: 600000 });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href + '?manual=1');
  await page.waitForFunction(() => window.GAME);
  const res = await page.evaluate(new Function('o', `return (async () => { ${PERF_BODY} })();`), { n: frames, cpu, stage, detail, noPost, clock, reps, sides: li >= 0 || stage === 'quebramar' ? sides : 0 }).catch(e => ({ error: String(e) }));
  await browser.close();
  console.log(JSON.stringify({ stage, ...res }, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v), 1));
  if (errors.length) console.log('ERROS:', errors.slice(0, 5));
}

const PERF_BODY = `
  const { n, cpu, stage, detail, sides, noPost, clock, reps } = o;
  if (noPost) { Kairos.wave = () => {}; Kairos.light = () => {}; }
  const old = Display.canvas;
  {
    const c = document.createElement('canvas');
    c.width = old.width; c.height = old.height; c.style.cssText = old.style.cssText; c.className = old.className;
    old.replaceWith(c); Display.canvas = c; Display.ctx = c.getContext('2d', { alpha: false });
  }
  const cv = Display.ctx;
  // fecho pela GPU: canvas → textura 1×1 (via texImage2D do canvas inteiro) → readPixels
  const glc = document.createElement('canvas'); glc.width = glc.height = 1;
  const gl = glc.getContext('webgl'), tex = gl.createTexture(), fb = gl.createFramebuffer(), px = new Uint8Array(4);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  const flush = () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, Display.canvas);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  };
  const d = gl.getExtension('WEBGL_debug_renderer_info'), gpuName = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?';
  // sonda: desfoque de 16 px na tela inteira. Na GPU, menos de 2 ms; rasterizado na CPU, uns 15 ms
  const probe = () => {
    const s = document.createElement('canvas'); s.width = Display.W; s.height = Display.H;
    const sc = s.getContext('2d'); sc.fillStyle = '#579'; sc.fillRect(0, 0, s.width, s.height);
    flush(); const t0 = performance.now();
    cv.filter = 'blur(16px)'; for (let i = 0; i < 4; i++) cv.drawImage(s, 0, 0); cv.filter = 'none';
    flush();
    return (performance.now() - t0) / 4;
  };
  probe(); const probeMs = probe();
  // fecho de uma chamada que desenha pouco (um ponto): é o que cada embrulho custa a mais, e é descontado
  let over = 0;
  for (let i = 0; i < 80; i++) { flush(); const t0 = performance.now(); cv.fillRect(0, 0, 1, 1); flush(); over += (performance.now() - t0) / 80; }
  const T = STAGES[stage], W = stage === 'quebramar' ? QuebramarWorld : null;
  const orig = { art: STAGE_ART[stage], wall: WALL_ART[stage], floor: T.floor, front: T.front };
  const noop = () => {};
  // três versões do mesmo quadro: com tudo, sem o fundo (art + paredes) e sem o cenário inteiro (+ chão e frente).
  // A diferença de tempo (render + fecho pela GPU) é o custo; a ordem gira a cada quadro para não favorecer ninguém
  const setMode = m => {
    STAGE_ART[stage] = m === 'full' ? orig.art : noop;
    if (orig.wall) WALL_ART[stage] = m === 'full' ? orig.wall : noop;
    T.floor = m === 'noScene' ? (orig.floor ? noop : undefined) : orig.floor;
    T.front = m === 'noScene' ? (orig.front ? noop : undefined) : orig.front;
  };
  const acc = {};
  const timed = (f, key) => (...a) => {
    flush();
    const t0 = performance.now(), r = f(...a);
    flush();
    acc[key] = (acc[key] || 0) + Math.max(0, performance.now() - t0 - over);
    return r;
  };
  if (detail) {
    // por peça, cada uma com seu fecho (só para achar a cara; a soma não vale como total)
    const names = Object.keys(window).filter(k => /^qbm(Draw|Layer)/.test(k) && typeof window[k] === 'function' && !/^qbmDraw(Back|Floor|Front)$/.test(k));
    for (const name of names) window[name] = timed(window[name], 'd:' + name);
    if (W && W.agua) for (const fn of ['drawBack', 'drawFront']) { const A = W.agua, g = A[fn].bind(A); A[fn] = timed(g, 'd:agua.' + fn); }
  }
  const begin = seed => { GAME.start({ p1: 'tide', p2: 'monk', stage, cpu: [null, null], skipIntro: true, seed }); GAME.G.ai = [createAI(0, 'aggressive', 3, 6), createAI(1, 'chaotic', 4, 6)]; };
  begin(5);
  const rows = { calmo: [], aviso: [], quebra: [], lencol: [], ko: [] }, modes = ['full', 'noBack', 'noScene'];
  let koT = 0;
  for (let i = 0; i < n; i++) {
    const M = GAME.G.M;
    if (M.phase !== 'fight') { if (M.phase !== 'ko' || ++koT > 240) { begin(5 + i); koT = 0; } }
    GAME.run(1);
    const t = {};
    for (const k in acc) acc[k] = 0;
    // (--reps: nos quadros da quebra, a mediana de reps desenhos de cada versão, como na câmera parada)
    const nr = !detail && W && W.since < QBM_IMPACT + 12 ? reps : 1, tt = { full: [], noBack: [], noScene: [] };
    for (let rp = 0; rp < nr; rp++) for (let j = 0; j < 3; j++) {
      const m = modes[(i + j + rp) % 3];
      if (detail && m !== 'full') continue;
      setMode(m); flush();
      const t0 = performance.now();
      GAME.render(); flush();
      tt[m].push(performance.now() - t0);
    }
    for (const m in tt) if (tt[m].length) { const v = tt[m].sort((x, y) => x - y); t[m] = v[v.length >> 1]; }
    setMode('full');
    const r = detail ? { ...acc, frame: t.full } : { back: t.full - t.noBack, scene: t.full - t.noScene, frame: t.full };
    let g = 'calmo';
    if (W) {
      if (W.big || GAME.G.M.phase === 'ko') g = 'ko';
      else if (W.since < QBM_IMPACT + 12) g = 'quebra';
      else if (W.since < 90) g = 'lencol';
      else if (W.toNext <= QBM_CYC.warn) g = 'aviso';
    }
    rows[g].push(r);
  }
  const sorted = a => a.slice().sort((x, y) => x - y), avg = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
  // média aparada (tira os 5% de cada ponta: um quadro em que o navegador recolhe lixo ou pinta uma folha nova não
  // decide nada), mediana e p95
  const st = (a, k) => {
    const v = sorted(a.map(r => r[k] || 0));
    if (!v.length) return null;
    const cut = Math.floor(v.length * 0.05), mid = v.slice(cut, v.length - cut);
    return { avg: avg(mid.length ? mid : v), med: v[Math.floor(v.length / 2)], p95: v[Math.floor(v.length * 0.95)] };
  };
  // câmera parada em cada lado (ver o cabeçalho de measure): mesmo método, três desenhos por quadro
  // --relogio: a mesma medida com o Relógio forçado em cada um dos três momentos (noite k 0, aurora 0,5, dia 1); sem ela,
  // o Relógio anda como na luta
  function fixedSides(cycles) {
    const res = {};
    const ks = clock ? [0, 0.5, 1] : [null];
    for (const kk of ks) for (const [side0, a, b] of [['mar', -760, -560], ['enquadramento', -200, 160], ['porto', 600, 820]]) {
      const side = kk === null ? side0 : side0 + ' k' + kk;
      Alvorada.fixed = kk;
      const R = { calmo: [], aviso: [], 'quebra 0-6': [], 'quebra 7-18': [], lencol: [] };
      // uma onda inteira de aquecimento em cada lado/momento, fora da conta (terceira checagem: o primeiro lado medido
      // pagava a pintura e a subida para a GPU das folhas daquele momento e da câmera dele, e saía mais caro que os outros)
      for (let cy = -1; cy < cycles; cy++) {
        const warm = cy < 0;
        GAME.start({ p1: 'tide', p2: 'monk', stage, cpu: [null, null], skipIntro: true, seed: 7 + Math.max(0, cy) });
        const [A, B] = GAME.G.M.fighters;
        let m = 0; while (W.toNext !== 150 && m++ < 4000) GAME.run(1);
        for (let i = 0; i < 260; i++) {
          A.x = a; B.x = b; A.vx = B.vx = 0;
          GAME.run(1);
          if (GAME.G.M.phase !== 'fight') break;
          // nos quadros da quebra o mesmo quadro é desenhado reps vezes (três versões cada, a ordem girando) e vale a
          // mediana de cada versão: um quadro em que outro processo tomou a máquina não decide a conta (--reps N)
          const nr = !warm && W.since < QBM_IMPACT + 12 ? reps : 1, tt = { full: [], noBack: [], noScene: [] };
          for (let rp = 0; rp < nr; rp++) for (let j = 0; j < 3; j++) { const md = modes[(i + j + rp) % 3]; setMode(md); flush(); const t0 = performance.now(); GAME.render(); flush(); tt[md].push(performance.now() - t0); }
          const t = {};
          for (const md in tt) { const v = tt[md].sort((x, y) => x - y); t[md] = v[v.length >> 1]; }
          setMode('full');
          let g = 'calmo';
          if (W.since < QBM_IMPACT) g = 'quebra 0-6'; else if (W.since < QBM_IMPACT + 12) g = 'quebra 7-18'; else if (W.since < 90) g = 'lencol'; else if (W.toNext <= QBM_CYC.warn) g = 'aviso';
          if (!warm) R[g].push({ back: t.full - t.noBack, scene: t.full - t.noScene, frame: t.full });
        }
      }
      R.quebra = R['quebra 0-6'].concat(R['quebra 7-18']);
      res[side] = {};
      for (const g of ['calmo', 'aviso', 'quebra', 'quebra 0-6', 'quebra 7-18', 'lencol']) if (R[g].length) res[side][g] = { n: R[g].length, back: st(R[g], 'back'), scene: st(R[g], 'scene'), frame: st(R[g], 'frame') };
    }
    Alvorada.fixed = null;
    // resumo: o pior lado/momento de cada janela (média aparada e p95)
    const worst = {};
    for (const side in res) for (const g in res[side]) for (const m of ['back', 'scene']) {
      const s = res[side][g][m], w = worst[g + ' ' + m] || (worst[g + ' ' + m] = { avg: 0, p95: 0 });
      if (s.avg > w.avg) { w.avg = s.avg; w.ondeAvg = side; }
      if (s.p95 > w.p95) { w.p95 = s.p95; w.ondeP95 = side; }
    }
    res.pior = worst;
    res.sondaDesfoqueFimMs = probe();
    return res;
  }
  const out = { gpu: gpuName, canvasNaGPU: probeMs < 5, sondaDesfoqueMs: probeMs, fecho: over, quadros: n, repsQuebra: reps, canvas: [Display.W, Display.H], semPos: !!noPost, metodo: detail ? 'por peça, com fecho em cada uma' : 'mesmo quadro desenhado com e sem o cenário (diferença de render + fecho pela GPU)' };
  for (const g in rows) {
    if (!rows[g].length) continue;
    const keys = new Set(detail ? ['frame'] : ['back', 'scene', 'frame']);
    if (detail) for (const r of rows[g]) for (const k in r) if (k.startsWith('d:')) keys.add(k);
    out[g] = { n: rows[g].length };
    for (const k of keys) { const s = st(rows[g], k); if (s) out[g][k] = s; }
  }
  if (W && sides > 0 && !detail) out.cameraParada = fixedSides(sides);
  if (typeof Biombo !== 'undefined') {
    out.biombo = Biombo.info();
    out.folhasMB = Object.fromEntries([...Biombo.cache.entries()].map(([k, e]) => [k, Math.round(e.bytes / 1048576 * 10) / 10]).sort((x, y) => y[1] - x[1]).slice(0, 30));
  }
  return out;
`;

if (process.argv[1] && import.meta.url === (await import('url')).pathToFileURL(process.argv[1]).href) await measure();
