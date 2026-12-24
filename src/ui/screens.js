// Gerenciador de telas (pilha com transição em pincelada de nanquim e selo), tela de luta e pausa.
'use strict';

const SCREENS = {};
const TRANS_MAX_JUMP = 0.25;  // um quadro lento avança a abertura no máximo este tanto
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
      // cortina fechada enquanto a luta nova aquece (src/v4/aquece.js): o primeiro quadro pesado não rouba a abertura
      if (tr.curtain && !Aquece.covered(tr.curtain, dtMs)) tr.curtain = null;
      if (tr.swapped && !tr.curtain) tr.t = Math.min(tr.t + dtReal, tr.t + tr.dur * TRANS_MAX_JUMP);
      else if (!tr.swapped) tr.t += dtReal;
      if (!tr.swapped && tr.t >= tr.dur) {
        tr.swapped = true; tr.t = tr.dur; tr.next();
        if (this.top() === FightScreen && typeof Aquece !== 'undefined') tr.curtain = Aquece.curtain();
      }
      if (tr.curtain) dtMs = dtReal = 0;   // a luta só começa quando dá para ver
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
    const U = UI.U || UI.K, fs = Math.max(14, 22 * U), D = Display, N = NEO.C;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(1, tt.t * 2);
    const w = NEO.measure(ctx, tt.text, fs, 'cond', '800', 0.06) + fs * 3.4, h = fs * 2.1, x = D.W / 2 - w / 2, y = fs * 0.7;
    ctx.fillStyle = N.ink; ctx.fillRect(x, y, w, h);
    NEO.seal(ctx, x + h * 0.5, y + h / 2, h * 0.62, '控');
    NEO.text(ctx, tt.text, x + h * 0.95, y + h * 0.54, fs, N.onInk, { fam: 'cond', weight: '800', track: 0.06 });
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
  exit() {
    Touch.enabled = false; Input.touchBits = 0;
    if (typeof Sound !== 'undefined' && Sound.mix) Sound.mix(0); // sai da luta sem levar o submerso junto
  },
  update(dtMs, dtReal, nav) {
    this.dtReal = dtReal;
    Touch.update();
    const away = Screens.blurred && G.M.phase === 'fight' && !this.o.demo && !(G.ai[0] && G.ai[1]);
    Screens.blurred = false;
    if (away || Input.takePause() || nav.start || Touch.consumePause()) { Screens.push(PauseScreen, { training: !!this.o.training }); return; }
    if (this.o.training) Training.update(G.M);
    this.alpha = runFight(dtMs, dtReal);
    if (typeof Som3D !== 'undefined') Som3D.frame(G); // câmera lenta e nocaute afundam efeitos e música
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
    if (typeof Sound !== 'undefined' && Sound.muffle) Sound.muffle(true); // a música fica abafada atrás da folha
    const items = [
      { label: 'CONTINUAR', seal: '續', action: () => this.resume() },
      { label: 'RECOMEÇAR DUELO', seal: '始', action: () => { Screens.pop(); Screens.go(FightScreen, FightScreen.o); } },
    ];
    if (o.training) {
      items.push(
        { label: 'HITBOXES', bool: () => !!Training.cfg.boxes, value: () => (Training.cfg.boxes ? 'VISÍVEIS' : 'OCULTAS'), change: () => { Training.cfg.boxes = !Training.cfg.boxes; }, action: () => { Training.cfg.boxes = !Training.cfg.boxes; } },
        { label: 'BONECO', value: () => Training.dummyLabel(), change: d => Training.cycleDummy(d), action: () => Training.cycleDummy(1) },
        { label: 'BARRA ESPECIAL', bool: () => !!Training.cfg.meter, value: () => (Training.cfg.meter ? 'INFINITA' : 'NORMAL'), change: () => { Training.cfg.meter = !Training.cfg.meter; }, action: () => { Training.cfg.meter = !Training.cfg.meter; } },
        { label: 'REPOSICIONAR NO CENTRO', seal: '回', action: () => { Training.reposition(G.M); this.resume(); } },
      );
    }
    items.push(
      { label: 'GRIMÓRIO DE GOLPES', seal: '譜', action: () => Screens.push(MoveListScreen, { char: G.M && mxBaseChar(G.M.fighters[0]) }) },
      { label: 'MAPA DE CONTROLES', seal: '控', action: () => Screens.push(ControlsScreen, { overlay: true }) },
      { label: 'SAIR PARA O MENU', seal: '終', action: () => { Screens.pop(); Screens.go(TitleScreen, {}); } },
    );
    this.menu = new Menu(items, { back: () => this.resume(), step: 1.1 });
    this.t = 0;
  },
  resume() { Music.duck(1, 0.3); Screens.blurred = false; Screens.pop(); },
  exit() { if (typeof Sound !== 'undefined' && Sound.muffle) Sound.muffle(false); },
  update(dtMs, dtReal, nav) {
    this.t += dtReal;
    if (Input.takePause() || nav.start) { this.resume(); return; }
    this.menu.update(nav, dtReal);
    Music.update();
  },
  // a luta congelada fica visível; a folha de papel desliza da esquerda (de baixo, no retrato)
  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K, N = NEO.C, P = D.portrait;
    const slide = 1 - Ease.o(clamp(this.t / 0.22, 0, 1));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(21,18,15,0.42)';
    ctx.fillRect(0, 0, D.W, D.H);
    const n = this.menu.items.length, footH = P ? 36 * U : Math.max(32, 46 * K);
    const head = this.o.training ? 'Dojo de treino' : 'Pausa';
    let sub = '';
    if (G.M && G.M.fighters) {
      const [A, B] = G.M.fighters, stName = G.stage ? G.stage.name.toUpperCase() : '';
      sub = `${CHARS[mxBaseChar(A)].short} × ${CHARS[mxBaseChar(B)].short}${stName ? `  ·  ${stName}` : ''}`;
    }
    if (P) {
      // o layout é medido na posição final; o deslize é só translate (as alturas não animam)
      ctx.save();
      ctx.translate(0, slide * D.H * 0.7);
      const top = D.H * 0.3, left = D.W * 0.07, hs = D.W / 9;
      NEO.tornSheet(ctx, 0, top, D.W, D.H - top, 'top', 31);
      NEO.text(ctx, head, left, top + 44 * U, hs, N.ink, { fam: 'song', weight: '900' });
      NEO.text(ctx, sub, left, top + 44 * U + hs * 0.85, 12.5 * U, N.cinnabar, { fam: 'cond', weight: '800', track: 0.1, maxW: D.W * 0.86 });
      const my = top + 44 * U + hs * 1.45, ih = Math.min(48 * U, (D.H - my - footH - 10 * U) / (n * 1.1));
      this.menu.draw(ctx, left - 8 * U, my, D.W * 0.86 + 8 * U, ih, 'left');
      ctx.restore();
    } else {
      const sw = Math.min(D.W * 0.42, 620 * K), x0 = -slide * sw * 1.1, left = x0 + sw * 0.12, hs = Math.min(86 * K, D.H * 0.12);
      NEO.tornSheet(ctx, x0, 0, sw, D.H, 'right', 29);
      NEO.text(ctx, head, left, D.H * 0.14, hs, N.ink, { fam: 'song', weight: '900' });
      NEO.brush(ctx, left, D.H * 0.14 + hs * 0.48, NEO.measure(ctx, head, hs, 'song', '900') * 0.9, Math.max(3, hs * 0.12), N.cinnabar, { seed: 9 });
      NEO.text(ctx, sub, left, D.H * 0.14 + hs * 0.95, Math.max(13, 20 * K), N.inkMid, { fam: 'cond', weight: '800', track: 0.1, maxW: sw * 0.8 });
      const my = D.H * 0.14 + hs * 1.45, ih = Math.min(56 * K, (D.H - my - footH - 16 * K) / (n * 1.1));
      this.menu.draw(ctx, left - 10 * K, my, sw * 0.78, ih, 'left');
    }
    MenuFX.footer(ctx, D, [{ key: '↑↓', label: 'Escolher' }, { key: '←→', label: 'Ajustar' }, { key: 'Enter', pad: 'A', ps: '✕', label: 'Confirmar' }, { key: 'Esc', pad: 'Start', label: 'Continuar' }], 'toque numa opção · Esc para continuar');
  },
};
SCREENS.fight = FightScreen;
if (typeof addEventListener === 'function') {
  addEventListener('blur', () => { Screens.blurred = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Screens.blurred = true; });
}
SCREENS.pause = PauseScreen;
