// Inicialização e laço principal: simulação em passo fixo de 60 Hz separada da renderização,
// câmera lenta por escala de tempo, interpolação entre passos e telas do jogo.
'use strict';

const STEP_MS = 1000 / 60;
// o Kairos é só apresentação: os testes de simulação rodam este arquivo sem ele
const K4 = typeof Kairos !== 'undefined' ? Kairos : { init() {}, reset() {}, step() {}, tickReal() {} };

// contexto da luta (usado pela partida, pelo fundo do título, pela prévia da seleção e pelo replay)
const G = {
  M: null, views: [], stage: STAGES.temple,
  time: 0, frame: 0, timeScale: 1, slow: null, koCam: null, acc: 0,
  ai: [null, null], dummy: null, record: true, replaying: false,
  drawOrder: [1, 0], superUser: -1,
  debug: /[?&]debug/.test(location.search),
  perf: { avg: 16.7, fps: 60, t0: 0, frames: 0, work: 0, workMax: 0 },
  stats: null, hintT: 0, matchOpts: null,
};

// was = vista anterior: se só a resolução mudou, a câmera acompanha; se a forma mudou, enquadra de novo
function onDisplayResize(was) {
  const V = Display.view, same = was && was.h > 1 && Math.abs(was.w / was.h - V.w / V.h) < 0.01;
  if (G.M && same) Camera.rescale(V.h / was.h); else if (G.M) Camera.ready = false;
  if (typeof Touch !== 'undefined') { Touch.layout(); if (was && was.W && was.H) Touch.rescale(Display.W / was.W, Display.H / was.H); }
}

function newStats() { return [0, 1].map(() => ({ maxCombo: 0, dmg: 0, parries: 0, gbreaks: 0, supremes: 0 })); }

// Palco Vivo: a regra do cenário, se ele tem uma e a chave "Regras de palco" está ligada (padrão). No endereço,
// ?regra=0 desliga e ?regra=<id> força uma regra em qualquer cenário (capturas e testes)
function stageRuleOf(stage, query, data) {
  const q = query.get('regra');
  if (q === '0') return null;
  if (q && STAGE_RULES[q]) return q;
  return stage && stage.rule && data.stageRules !== false ? stage.rule : null;
}

// elementos fixos do cenário (lustre, barril, gêiser): seguem a chave Regras de palco; ?fixos=0 / ?fixos=1 forçam
// itens do cenário na mão (src/engine/itens.js): ligados junto com a chave "Regras de palco" (modo competitivo = sem
// itens). No endereço, ?itens=0 desliga e ?itens=1 liga mesmo com a chave desligada; ?regra=0 também desliga
function stageItemsOf(query, data) {
  const q = query.get('itens');
  if (q === '0') return false;
  if (q === '1') return true;
  if (query.get('regra') === '0') return false;
  return data.stageRules !== false;
}

function fixturesOn(query, data) {
  const q = query.get('fixos');
  if (q === '0' || q === '1') return q === '1';
  return data.stageRules !== false;
}

// partida: p1/p2 = personagens; cpu = [estilo P1 | null, estilo P2 | null]
function startMatch(o) {
  // teclado inteiro para o jogador 1 quando o outro lado é CPU ou boneco de treino
  if (!o.keepInputMode) Input.mode = (o.cpu && o.cpu[1]) || o.training || o.dummy ? 'solo' : 'versus';
  G.stage = STAGES[o.stage] || STAGES.temple;
  G.M = createMatch({ p1: o.p1, p2: o.p2, stage: G.stage.id, props: o.props, fixtures: o.fixtures !== undefined ? o.fixtures : fixturesOn(new URLSearchParams(location.search), Settings.data), seed: o.seed || ((Math.random() * 1e9) | 0), training: o.training, skipIntro: o.skipIntro, labels: o.labels, winsNeeded: o.winsNeeded, rule: stageRuleOf(G.stage, new URLSearchParams(location.search), Settings.data), items: o.items !== undefined ? !!o.items : stageItemsOf(new URLSearchParams(location.search), Settings.data) });
  G.views = G.M.fighters.map((F, i) => makeFighterView(F, i));
  G.ai = (o.cpu || [null, null]).map((s, i) => (s ? createAI(i, s, (Math.random() * 1e6) | 0, o.level || Settings.data.level) : null));
  G.dummy = o.dummy || null;
  G.matchOpts = o;
  G.slow = null; G.koCam = null; G.timeScale = 1; G.acc = 0; G.hintT = 0; G.superUser = -1; G.speed = 1;
  G.record = o.record !== undefined ? o.record : !o.training; G.replaying = false;
  G.stats = newStats();
  Particles.clear(); Decals.clear(); Effects.clear(); ScreenFX.reset(); ProjView.reset(); Present.reset();
  Replay.reset();
  K4.reset();
  if (G.stage.reset) G.stage.reset();
  HUD.reset(G.M);
  Camera.reset(o.view || Display.view, G.M);
  // som 3D: acústica do cenário, passos e coração zerados (só apresentação)
  if (typeof Som3D !== 'undefined') Som3D.matchStart(G);
  if (!o.silent) { Music.stop(true); Music.start(G.stage.id); }
  for (const e of G.M.events) Present.handle(e, G);
  if (typeof Aquece !== 'undefined') Aquece.match(!!o.keepInputMode);
}

// um passo de 60 Hz da luta inteira (simulação + apresentação)
function update(view) {
  const raw = Input.poll();
  const inputs = [0, 1].map(i => (G.ai[i] ? aiInput(G.ai[i], G.M) : raw[i]));
  if (G.dummy) inputs[1] = G.dummy(G.M, inputs[1]);
  stepPresented(inputs, view);
}

// Estes impactos dependem da posição física da arma ou do membro no quadro recém-simulado.
function weaponContactFx(e) {
  return e.type === 'mvfx' && (e.name === 'spearSlam' || e.name === 'scytheChop' || e.name === 'runeFinish' || e.name === 'hexFinish');
}

function stepPresented(inputs, view) {
  if (G.record) Replay.record(G.M, inputs);
  stepMatch(G.M, inputs);
  if (typeof mxSyncViews === 'function') mxSyncViews(G);   // golpe emprestado: desenha o corpo do dono
  for (const e of G.M.events) if (!weaponContactFx(e)) Present.handle(e, G);
  const frozen = G.M.hitstop > 0;
  for (let i = 0; i < 2; i++) G.views[i].step(G.M.fighters[i], frozen);
  for (const e of G.M.events) if (weaponContactFx(e)) Present.handle(e, G);
  const [A, B] = G.M.fighters;
  if (A.st === 'attack' && B.st !== 'attack') G.drawOrder = [1, 0];
  else if (B.st === 'attack' && A.st !== 'attack') G.drawOrder = [0, 1];
  Present.frame(G);
  K4.step(DT);
  if (G.stage.step) G.stage.step(DT, G);
  ProjView.step(G.M);
  Particles.step();
  Effects.step(DT, { M: G.M, alpha: 1, frame: G.frame });
  Weather.update(G.stage, G.time);
  Camera.update(view || Display.view, G.M);
  G.time += DT;
  G.frame++;
}

// avança a luta pelo tempo real decorrido (com câmera lenta) e devolve a fração para interpolar
function runFight(dtMs, dtReal, view, stepFn) {
  if (G.slow) {
    G.slow.t -= dtReal;
    const u = 1 - Math.max(0, G.slow.t) / G.slow.total;
    G.timeScale = u < 0.7 ? G.slow.scale : lerp(G.slow.scale, 1, Ease.sine((u - 0.7) / 0.3));
    if (G.slow.t <= 0) { G.slow = null; G.timeScale = 1; }
  }
  Present.camera(G, dtReal);
  K4.tickReal(dtReal);
  G.acc += dtMs * G.timeScale * (G.speed || 1);
  let steps = 0;
  while (G.acc >= STEP_MS && steps < 4) { (stepFn || update)(view); G.acc -= STEP_MS; steps++; }
  if (steps >= 4) G.acc = 0;
  return clamp(G.acc / STEP_MS, 0, 1);
}

// a música esquenta quando a vida de alguém fica baixa
function musicIntensity(M) {
  if (M.phase !== 'fight') return M.phase === 'intro' ? 0 : Music.intensity;
  const low = Math.min(...M.fighters.map(F => F.hp / F.hpMax));
  return low < 0.3 ? 2 : 1;
}

function drawDebug(ctx) {
  const p = G.perf, V = Display.view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const K = Math.min(V.h / 1080, V.w / 1300);
  ctx.font = `${Math.round(20 * K)}px ui-monospace, Menlo, Consolas, monospace`;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(V.x + 10 * K, V.y + V.h - 170 * K, 1180 * K, 100 * K);
  ctx.fillStyle = '#e8ffe8';
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${p.fps.toFixed(0)} fps  quadro ${p.avg.toFixed(1)} ms  CPU ${p.work.toFixed(1)} ms (pico ${p.workMax.toFixed(1)})  q=${Display.quality.toFixed(2)}  ${Display.W}x${Display.H}`, V.x + 20 * K, V.y + V.h - 140 * K);
  if (G.M) {
    const [A, B] = G.M.fighters;
    ctx.fillText(`partículas ${Particles.n}  efeitos ${Effects.list.length}  projéteis ${G.M.projectiles.length}  ·  ${Biombo.info()}`, V.x + 20 * K, V.y + V.h - 112 * K);
    ctx.fillText(`P1 ${A.st}/${A.mv || '-'}:${A.mf}  P2 ${B.st}/${B.mv || '-'}:${B.mf}  fase ${G.M.phase}${typeof Relevo !== 'undefined' ? '  ·  ' + Relevo.info() : ''}${typeof MatrixView !== 'undefined' ? '  ·  ' + MatrixView.info() : ''}`, V.x + 20 * K, V.y + V.h - 84 * K);
  }
}

// dica de controles nos primeiros segundos das primeiras partidas (depois ela fica só em CONTROLES)
const HINT_FIGHTS = 3;  // em quantas lutas a dica aparece
const HINT_SECS = 9;    // por quanto tempo em cada uma
function drawControlsHint(ctx, dtReal) {
  G.hintT += dtReal;
  if ((Settings.data.hintFights || 0) > HINT_FIGHTS) return;
  if (G.hintT > HINT_SECS || Input.lastDevice === 'touch' || Touch.visible()) return;
  const V = Display.view, K = Math.min(V.h / 1080, V.w / 1500);
  const a = Math.min(1, (HINT_SECS - G.hintT) / 1.5);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = a * 0.92;
  const text = Input.mode === 'solo'
    ? 'WASD mover/pular · J leve · K pesado (segure: carga) · L chute · I especial (+direção) · U/Espaço bloquear (toque no tempo = aparo) · O supremo · Esc pausa'
    : 'P1: WASD · F leve · G pesado · H chute · T especial · R bloquear · Y supremo     P2: setas · J K L · I especial · U bloquear · O supremo';
  ctx.font = `600 ${Math.round(19 * K)}px ${FONT_UI}`;
  const w = ctx.measureText(text).width + 40 * K;
  ctx.fillStyle = 'rgba(14,14,20,0.8)';
  ctx.fillRect(V.x + V.w / 2 - w / 2, V.y + V.h - 112 * K, w, 40 * K);
  ctx.fillStyle = '#f2f2f2';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, V.x + V.w / 2, V.y + V.h - 92 * K);
  ctx.globalAlpha = 1;
}

let lastTs = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!lastTs) lastTs = ts;
  let dt = ts - lastTs;
  lastTs = ts;
  if (dt > 100) dt = 100;
  const p = G.perf;
  p.avg = p.avg * 0.95 + dt * 0.05;
  p.frames++;
  if (ts - p.t0 >= 500) { p.fps = p.frames * 1000 / (ts - p.t0); p.frames = 0; p.t0 = ts; }
  // resolução adaptativa: só quando faltam quadros para os 60 e menos pixels resolvem
  if (!G.fixedQuality && ts > 4000 && !Screens.trans) {
    const q = Ritmo.tick(dt, Display.quality);
    if (q) Display.setQuality(q);
  } else if (Screens.trans) Ritmo.newScreen(); else Ritmo.rest();
  const t0 = performance.now();
  Screens.frame(dt, dt / 1000);
  const work = performance.now() - t0;
  p.work = p.work * 0.95 + work * 0.05;
  p.workMax = Math.max(p.workMax * 0.995, work);
  if (G.debug) drawDebug(Display.ctx);
}

function boot() {
  const canvas = document.getElementById('game');
  Display.init(canvas);
  Input.init(canvas);
  Particles.init();
  K4.init();
  Decals.init();
  buildRoster();
  Settings.load();
  Touch.layout();
  const q = new URLSearchParams(location.search);
  if (q.has('q')) { G.fixedQuality = true; Display.quality = clamp(Number(q.get('q')) || 1, 0.3, 1); Display.resize(); }
  addEventListener('keydown', e => { if (e.code === 'Backquote' || e.code === 'F2') G.debug = !G.debug; });
  // atalhos de URL: ?luta=1 entra direto numa partida; ?demo=1 IA x IA
  if (q.has('demo') || q.has('luta') || q.has('p1')) {
    Screens.go(FightScreen, {
      p1: q.get('p1') || 'ice', p2: q.get('p2') || 'storm', stage: q.get('stage') || 'temple',
      cpu: [q.has('demo') ? (q.get('ai1') || 'chaotic') : null, q.get('p2cpu') === '0' ? null : (q.get('ai') || 'aggressive')],
      level: q.get('nivel') || undefined,
      training: q.has('training'), skipIntro: q.has('skip'),
    });
  } else Screens.go(TitleScreen, {});
  // modo manual (?manual): a automação controla o tempo quadro a quadro
  window.GAME = {
    G,
    // trocas imediatas (sem a transição de nanquim) para a automação contar quadros exatos
    start(o) { Screens.trans = null; Screens.swap(FightScreen, o); },
    reset(p1, p2, stageId) {
      Screens.trans = null;
      Screens.swap(FightScreen, { p1, p2, stage: stageId, cpu: [null, null], skipIntro: true });
      HUD.ann.length = 0; // capturas de golpes sem o "LUTEM!" por cima
    },
    screen(name, o) { Screens.trans = null; Screens.swap(SCREENS[name], o || {}); },
    run(n, a = 0, b = 0) {
      for (let i = 0; i < n; i++) {
        if (Screens.top() !== FightScreen) { Screens.frame(STEP_MS, DT, true); continue; }
        const raw = [typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b];
        const inputs = [0, 1].map(k => (G.ai[k] ? aiInput(G.ai[k], G.M) : raw[k]));
        stepPresented(inputs);
        K4.tickReal(DT);
        HUD.step(G.M, DT); ScreenFX.step(DT); ScreenFX.frameTick();
      }
    },
    frames(n) { for (let i = 0; i < n; i++) Screens.frame(STEP_MS, DT, true); },
    render() { Screens.draw(Display.ctx, 1); if (G.debug) drawDebug(Display.ctx); },
    state() { return G.M.fighters.map(F => ({ st: F.st, mv: F.mv, mf: F.mf, x: Math.round(F.x), y: Math.round(F.y), hp: F.hp })); },
  };
  if (!/[?&]manual/.test(location.search)) requestAnimationFrame(frame);
  else window.GAME.render();
  // só agora: se algo acima falhar, o aviso de carregamento continua na tela mostrando o erro
  const loading = document.getElementById('boot');
  if (loading) loading.remove();
}

boot();
