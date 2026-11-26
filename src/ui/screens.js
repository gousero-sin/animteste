// Gerenciador de telas (pilha com transição em lâmina de nanquim e brasa), tela de luta e pausa.
'use strict';

const SCREENS = {};
const NO_NAV = { up: false, down: false, left: false, right: false, ok: false, back: false, start: false, alt: false, any: false };

const Screens = {
  stack: [],
  blurred: false,
  trans: null,
  taps: [],

  go(screen, opts) {
    if (!this.stack.length) { this.swap(screen, opts); return; }
    if (this.trans && !this.trans.swapped) return;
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
    if (nav.any && UI.mouse) UI.mouse.moved = false;
    const taps = Input.takePointers();
    this.taps = taps;
    if (typeof MenuFX !== 'undefined') MenuFX.step(dtReal);
    if (this.trans) {
      const tr = this.trans;
      tr.t += dtReal;
      if (!tr.swapped && tr.t >= tr.dur) { tr.swapped = true; tr.next(); }
      if (tr.t >= tr.dur * 2) this.trans = null;
      nav = NO_NAV;
    }
    const top = this.top();
    if (top) top.update(dtMs, dtReal, nav);
    Input.pauseLatch = false;
    if (typeof Kairos !== 'undefined') Kairos.frameEnd(dtReal);
    Biombo.tick();
    if (!noDraw) this.draw(Display.ctx);
    else ScreenFX.frameTick();
    if (!this.trans && taps.length) UI.handleTaps(taps);
  },

  draw(ctx) {
    UI.beginFrame();
    for (const s of this.stack) s.draw(ctx);
    if (!this.trans) UI.finishFrame();
    if (this.trans) {
      if (typeof MenuFX !== 'undefined') MenuFX.drawTransition(ctx, Display, this.trans);
      else {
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
    }
    this.drawPadToast(ctx);
  },

  drawPadToast(ctx) {
    const tt = Input.toast;
    if (!tt) return;
    tt.t -= DT;
    if (tt.t <= 0) { Input.toast = null; return; }
    const U = UI.U || UI.K, fs = Math.max(14, 20 * U), D = Display;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(1, tt.t * 2);
    ctx.font = `700 ${Math.round(fs)}px ${FONT_UI}`;
    const w = ctx.measureText(tt.text).width + fs * 2.4, h = fs * 2.1;
    UI.panel(ctx, D.W / 2 - w / 2, fs * 0.7, w, h, { accent: '#f2b84b', border: 'rgba(242,184,75,0.55)' });
    UI.text(ctx, tt.text, D.W / 2, fs * 1.78, fs, '#ffffff', { align: 'center', font: FONT_UI, weight: '700' });
    ctx.restore();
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
    else if (!o.demo) { Settings.data.hintFights = (Settings.data.hintFights || 0) + 1; Settings.save(); }
    Screens.blurred = false;
    startMatch(Object.assign({}, o, o.training ? { dummy: Training.dummy, winsNeeded: 99 } : {}));
    Touch.enabled = true;
    Touch.layout();
  },
  exit() { Touch.enabled = false; Input.touchBits = 0; },
  update(dtMs, dtReal, nav) {
    this.dtReal = dtReal;
    Touch.update();
    const away = Screens.blurred && G.M.phase === 'fight' && !this.o.demo && !(G.ai[0] && G.ai[1]);
    Screens.blurred = false;
    if (away || Input.takePause() || nav.start || Touch.consumePause()) { Screens.push(PauseScreen, { training: !!this.o.training }); return; }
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
      { label: 'CONTINUAR', icon: '▶', action: () => this.resume() },
      { label: 'RECOMEÇAR DUELO', icon: '↻', action: () => { Screens.pop(); Screens.go(FightScreen, FightScreen.o); } },
    ];
    if (o.training) {
      items.push(
        { label: 'HITBOXES', bool: () => !!Training.cfg.boxes, value: () => (Training.cfg.boxes ? 'VISÍVEIS' : 'OCULTAS'), change: () => { Training.cfg.boxes = !Training.cfg.boxes; }, action: () => { Training.cfg.boxes = !Training.cfg.boxes; } },
        { label: 'BONECO', value: () => Training.dummyLabel(), change: d => Training.cycleDummy(d), action: () => Training.cycleDummy(1) },
        { label: 'BARRA ESPECIAL', bool: () => !!Training.cfg.meter, value: () => (Training.cfg.meter ? 'INFINITA' : 'NORMAL'), change: () => { Training.cfg.meter = !Training.cfg.meter; }, action: () => { Training.cfg.meter = !Training.cfg.meter; } },
        { label: 'REPOSICIONAR NO CENTRO', icon: '⌖', action: () => { Training.reposition(G.M); this.resume(); } },
      );
    }
    items.push(
      { label: 'GRIMÓRIO DE GOLPES', icon: '❖', action: () => Screens.push(MoveListScreen, { char: G.M && G.M.fighters[0].char }) },
      { label: 'MAPA DE CONTROLES', icon: '⌨', action: () => Screens.push(ControlsScreen, { overlay: true }) },
      { label: 'SAIR PARA O MENU', icon: '◁', action: () => { Screens.pop(); Screens.go(TitleScreen, {}); } },
    );
    this.menu = new Menu(items, { back: () => this.resume(), accent: '#ff6229', step: 1.13 });
  },
  resume() { Music.duck(1, 0.3); Screens.blurred = false; Screens.pop(); },
  update(dtMs, dtReal, nav) {
    if (Input.takePause() || nav.start) { this.resume(); return; }
    this.menu.update(nav, dtReal);
    Music.update();
  },
  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(8,8,14,0.74)';
    ctx.fillRect(0, 0, D.W, D.H);
    if (typeof MenuFX !== 'undefined') MenuFX.embers(ctx, 0, 0, D.W, D.H, 0.45);

    const n = this.menu.items.length;
    const cx = D.W / 2;
    const w = D.portrait ? D.W * 0.86 : Math.min(D.W * 0.54, 640 * K);
    const ih = D.portrait
      ? Math.min(D.W / 12.2, (D.H * 0.62) / (n * 1.13))
      : Math.min(54 * K, (D.H * 0.58) / (n * 1.13));
    const listH = n * ih * 1.13 - ih * 0.13;
    const headS = D.portrait ? D.W / 10 : Math.min(82 * K, D.H * 0.105);
    const pad = D.portrait ? 20 * U : 26 * K;
    const boxH = headS * 1.35 + listH + pad * 2.1;
    const boxY = Math.max(20 * U, (D.H - boxH) / 2 - 12 * U);

    UI.panel(ctx, cx - w / 2 - pad, boxY, w + pad * 2, boxH, {
      accent: '#ff6229', border: 'rgba(242,184,75,0.38)', cut: 14 * U,
    });
    UI.title(ctx, this.o.training ? 'DOJO DE TREINO' : 'PAUSA', cx, boxY + pad + headS * 0.36, headS, '#d42a3a');
    if (G.M && G.M.fighters) {
      const [A, B] = G.M.fighters;
      const stName = G.stage ? G.stage.name.toUpperCase() : '';
      const sub = `${CHARS[A.char].short}  ×  ${CHARS[B.char].short}${stName ? `  ·  ${stName}` : ''}`;
      UI.text(ctx, sub, cx, boxY + pad + headS * 0.96, Math.max(12, headS * 0.25), '#ffe294', { align: 'center', font: FONT_UI, weight: '700' });
    }
    this.menu.draw(ctx, cx, boxY + pad + headS * 1.35, w, ih);
    if (typeof MenuFX !== 'undefined') {
      MenuFX.footer(ctx, D, [['↑↓', 'Escolher'], ['←→', 'Ajustar'], ['Enter', 'Confirmar'], ['Esc', 'Continuar']], 'toque numa opção · Esc para continuar');
    }
  },
};
SCREENS.fight = FightScreen;
if (typeof addEventListener === 'function') {
  addEventListener('blur', () => { Screens.blurred = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Screens.blurred = true; });
}
SCREENS.pause = PauseScreen;
