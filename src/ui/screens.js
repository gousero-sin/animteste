// Gerenciador de telas (pilha com transição em pincelada de nanquim), tela de luta e pausa.
'use strict';

const SCREENS = {};
const NO_NAV = { up: false, down: false, left: false, right: false, ok: false, back: false, start: false, alt: false, any: false };

const Screens = {
  stack: [],
  trans: null,
  taps: [], // ponteiros do quadro atual (os controles de toque também leem)

  go(screen, opts) {
    if (!this.stack.length) { this.swap(screen, opts); return; }
    if (this.trans && !this.trans.swapped) return; // já está saindo: a primeira troca vale
    this.trans = { t: 0, dur: 0.24, swapped: false, next: () => this.swap(screen, opts) };
  },
  swap(screen, opts) {
    while (this.stack.length) { const s = this.stack.pop(); if (s.exit) s.exit(); }
    this.stack.push(screen);
    if (screen.enter) screen.enter(opts || {});
  },
  push(screen, opts) { this.stack.push(screen); if (screen.enter) screen.enter(opts || {}); },
  pop() { const s = this.stack.pop(); if (s && s.exit) s.exit(); },
  top() { return this.stack[this.stack.length - 1]; },

  frame(dtMs, dtReal, noDraw) {
    let nav = Input.menu();
    const taps = Input.takePointers();
    this.taps = taps;
    if (this.trans) {
      const tr = this.trans;
      tr.t += dtReal;
      if (!tr.swapped && tr.t >= tr.dur) { tr.swapped = true; tr.next(); }
      if (tr.t >= tr.dur * 2) this.trans = null;
      nav = NO_NAV;
    }
    const top = this.top();
    if (top) top.update(dtMs, dtReal, nav);
    Input.pauseLatch = false; // só a tela de cima pode usar a pausa deste quadro
    if (!noDraw) this.draw(Display.ctx);
    else ScreenFX.frameTick(); // sem desenho (automação), o impact frame ainda conta quadros
    if (!this.trans && taps.length) UI.handleTaps(taps);
  },

  draw(ctx) {
    UI.rects = [];
    UI.scale(Display.view);
    for (const s of this.stack) s.draw(ctx);
    if (this.trans) {
      const tr = this.trans, D = Display;
      const k = tr.t < tr.dur ? Ease.i2(tr.t / tr.dur) : 1 - Ease.o2((tr.t - tr.dur) / tr.dur);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#121216';
      const w = D.W * 1.5 * k, sl = D.H * 0.35;
      ctx.beginPath();
      if (tr.t < tr.dur) { ctx.moveTo(-sl, 0); ctx.lineTo(w, 0); ctx.lineTo(w - sl, D.H); ctx.lineTo(-sl, D.H); }
      else { ctx.moveTo(D.W + sl, 0); ctx.lineTo(D.W - w + sl, 0); ctx.lineTo(D.W - w, D.H); ctx.lineTo(D.W + sl, D.H); }
      ctx.closePath(); ctx.fill();
    }
  },
};

// ---------- luta ----------
const FightScreen = {
  enter(o) {
    this.o = o;
    this.endT = 0;
    this.alpha = 1;
    this.dtReal = 0;
    Sound.sfxMuted = false;
    if (o.training) Training.start(o);
    startMatch(Object.assign({}, o, o.training ? { dummy: Training.dummy, winsNeeded: 99 } : {}));
    Touch.enabled = true;
    Touch.layout();
  },
  exit() { Touch.enabled = false; Input.touchBits = 0; },
  update(dtMs, dtReal, nav) {
    this.dtReal = dtReal;
    Touch.update();
    if (Input.takePause() || nav.start || Touch.consumePause()) { Screens.push(PauseScreen, { training: !!this.o.training }); return; }
    if (this.o.training) Training.update(G.M);
    this.alpha = runFight(dtMs, dtReal);
    Music.intensity = musicIntensity(G.M);
    Music.update();
    ScreenFX.step(dtReal);
    HUD.step(G.M, dtReal);
    if (G.M.phase === 'matchEnd' && !this.o.training) {
      this.endT += dtReal;
      if (this.endT > 3.4) Screens.go(this.o.demo ? TitleScreen : ResultsScreen, this.o);
    }
  },
  draw(ctx) {
    renderWorld(ctx, G, this.alpha);
    if (this.o.training) Training.draw(ctx, this.alpha);
    HUD.draw(ctx, G.M);
    Touch.draw(ctx, G.M);
    if (!this.o.training) drawControlsHint(ctx, this.dtReal);
    ScreenFX.frameTick();
  },
};

// ---------- pausa ----------
const PauseScreen = {
  enter(o) {
    this.o = o;
    Music.duck(0.35, 0.3);
    const items = [
      { label: 'CONTINUAR', action: () => this.resume() },
      { label: 'RECOMEÇAR', action: () => { Screens.pop(); Screens.go(FightScreen, FightScreen.o); } },
    ];
    if (o.training) {
      items.push(
        { label: 'HITBOXES', value: () => (Training.cfg.boxes ? 'VISÍVEIS' : 'OCULTAS'), change: () => { Training.cfg.boxes = !Training.cfg.boxes; }, action: () => { Training.cfg.boxes = !Training.cfg.boxes; } },
        { label: 'BONECO', value: () => Training.dummyLabel(), change: d => Training.cycleDummy(d), action: () => Training.cycleDummy(1) },
        { label: 'ESPECIAL', value: () => (Training.cfg.meter ? 'INFINITO' : 'NORMAL'), change: () => { Training.cfg.meter = !Training.cfg.meter; }, action: () => { Training.cfg.meter = !Training.cfg.meter; } },
        { label: 'REPOSICIONAR', action: () => { Training.reposition(G.M); this.resume(); } },
      );
    }
    items.push(
      { label: 'CONTROLES', action: () => Screens.push(ControlsScreen, { overlay: true }) },
      { label: 'SAIR PARA O MENU', action: () => { Screens.pop(); Screens.go(TitleScreen, {}); } },
    );
    this.menu = new Menu(items, { back: () => this.resume() });
  },
  resume() { Music.duck(1, 0.3); Screens.pop(); },
  update(dtMs, dtReal, nav) {
    if (Input.takePause() || nav.start) { this.resume(); return; }
    this.menu.update(nav, dtReal);
    Music.update();
  },
  draw(ctx) {
    const D = Display, V = D.view, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(12,12,18,0.62)';
    ctx.fillRect(0, 0, D.W, D.H);
    const cx = V.x + V.w / 2;
    if (D.portrait) {
      // no celular o menu ocupa a tela toda (a faixa da luta é estreita demais)
      UI.title(ctx, this.o.training ? 'TREINO' : 'PAUSA', cx, D.H * 0.1, D.W / 9);
      this.menu.draw(ctx, cx, D.H * 0.18, D.W * 0.84, D.W / 11.5);
      return;
    }
    UI.title(ctx, this.o.training ? 'TREINO' : 'PAUSA', cx, V.y + V.h * 0.2, 120 * K);
    const ih = 62 * K, w = Math.min(V.w * 0.8, 620 * K);
    const total = this.menu.items.length * ih * 1.18;
    this.menu.draw(ctx, cx, Math.max(V.y + V.h * 0.3, V.y + V.h / 2 - total / 2 + 40 * K), w, ih);
  },
};
SCREENS.fight = FightScreen;
SCREENS.pause = PauseScreen;
