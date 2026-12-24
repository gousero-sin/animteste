// Resultado da partida: replay em câmera lenta com barras de cinema em nanquim, seguido da folha de papel
// com o veredito em selo (勝/敗/和), placar de rounds e barras comparativas animadas.
'use strict';

const REPLAY_LEAD = 110;
const REPLAY_TAIL = 100;
const RESULTS_ZOOM = 1.15;
const STAT_COUNT_S = 0.6;
const STAT_STAGGER_S = 0.09;
function replaySpeed(d) { return d < -45 ? 0.8 : d < 30 ? 0.35 : 0.6; }

const ResultsScreen = {
  enter(o) {
    this.o = o;
    const M = G.M;
    this.sum = {
      winner: M.winner,
      chars: M.fighters.map(F => mxBaseChar(F)),
      wins: M.wins.slice(),
      history: M.history.slice(),
      stats: G.stats ? G.stats.map(s => ({ ...s })) : newStats(),
      labels: M.opts.labels || ['J1', 'J2'],
    };
    this.t = 0;
    this.alpha = 1;
    this.rep = null;
    const last = this.sum.history[this.sum.history.length - 1];
    this.canReplay = !!last && last.how === 'ko' && Replay.koFrame >= 0;
    const items = [
      { label: 'REVANCHE IMEDIATA', seal: '戰', action: () => Screens.go(FightScreen, this.o) },
      { label: 'TROCAR LUTADORES', seal: '選', action: () => Screens.go(SelectScreen, { mode: this.o.mode || 'cpu' }) },
    ];
    if (this.canReplay) items.push({ label: 'REVER GOLPE FINAL', seal: '回', action: () => this.startReplay() });
    items.push({ label: 'MENU PRINCIPAL', seal: '終', action: () => Screens.go(TitleScreen, {}) });
    this.menu = new Menu(items, { back: () => Screens.go(TitleScreen, {}), step: 1.1 });
    if (!(this.canReplay && this.startReplay())) this.toPanel();
  },

  exit() { G.speed = 1; G.replaying = false; Sound.sfxMuted = false; },

  startReplay() {
    const target = Replay.koFrame;
    const sup = Replay.superFrame;
    const lead = sup >= 0 && target - sup >= 0 && target - sup < 420 ? target - sup + 40 : REPLAY_LEAD;
    const R = Replay.build(target, lead);
    if (!R) return false;
    G.M = R.M;
    G.record = false; G.replaying = true;
    G.ai = [null, null]; G.dummy = null;
    const from = target - lead;
    while (G.M.frame < from) stepMatch(G.M, R.inputs.get(G.M.frame + 1) || [0, 0]);
    G.views = G.M.fighters.map((F, i) => makeFighterView(F, i));
    Particles.clear(); Effects.clear(); ScreenFX.reset(); ProjView.reset(); Present.reset();
    if (typeof Kairos !== 'undefined') Kairos.reset();
    HUD.reset(G.M);
    G.slow = null; G.koCam = null; G.timeScale = 1; G.acc = 0; G.superUser = -1; G.speed = replaySpeed(from - target);
    Camera.over = null;
    Camera.reset(Display.view, G.M);
    Music.stop(true);
    Sound.sfxMuted = false;
    this.rep = R;
    this.phase = 'replay';
    this.rt = 0;
    return true;
  },

  replayStep(view) {
    stepPresented(this.rep ? this.rep.inputs.get(G.M.frame + 1) || [0, 0] : [0, 0], view);
  },

  skipReplay() {
    Sound.sfxMuted = true;
    let n = 0;
    while (G.M.frame < this.rep.target + REPLAY_TAIL && n++ < 900) this.replayStep();
    Sound.sfxMuted = false;
    G.slow = null; G.koCam = null; G.timeScale = 1; Camera.over = null;
    this.toPanel();
  },

  toPanel() {
    this.phase = 'panel';
    this.pt = 0;
    G.speed = 1;
    if (G.stage) { Music.duck(0.55, 0.01); Music.start(G.stage.id); }
    this.focusWinner();
  },

  focusWinner() {
    const W = G.M && G.M.fighters[this.sum.winner];
    if (!W) return;
    const V = Display.view, z = RESULTS_ZOOM, s = V.h / 520 * z;
    const dx = Display.portrait ? 0 : V.w * 0.25 / s;
    const dy = Display.portrait ? V.h * 0.12 / s : 0;
    G.koCam = null;
    Camera.over = { x: W.x + dx, y: W.y - 150 + dy, z, w: 1 };
  },

  update(dtMs, dtReal, nav) {
    this.t += dtReal;
    if (this.phase === 'replay') {
      this.rt += dtReal;
      G.speed = replaySpeed(G.M.frame - this.rep.target);
      this.alpha = runFight(dtMs, dtReal, undefined, v => this.replayStep(v));
      HUD.step(G.M, dtReal);
      ScreenFX.step(dtReal);
      Music.update();
      if (G.M.frame >= this.rep.target + REPLAY_TAIL) { G.slow = null; G.timeScale = 1; this.toPanel(); }
      else if (this.rt > 0.4 && (nav.ok || nav.back || nav.start)) this.skipReplay();
      return;
    }
    this.pt += dtReal;
    this.alpha = runFight(dtMs, dtReal, undefined, v => this.replayStep(v));
    ScreenFX.step(dtReal);
    Music.update();
    if (this.pt > 0.35) this.menu.update(nav, dtReal);
  },

  draw(ctx) {
    renderWorld(ctx, G, this.alpha);
    ScreenFX.frameTick();
    if (this.phase === 'replay') this.drawReplay(ctx);
    else this.drawPanel(ctx);
  },

  drawReplay(ctx) {
    const D = Display, V = D.view, U = UI.U || UI.K, N = NEO.C;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bar = Math.max(40, V.h * 0.09);
    ctx.fillStyle = N.ink;
    ctx.fillRect(V.x, V.y, V.w, bar);
    ctx.fillRect(V.x, V.y + V.h - bar, V.w, bar);
    HUD.drawAnnouncements(ctx, V, Math.min(V.h / 1080, V.w / 1300));
    const fs = Math.max(14, bar * 0.4);
    NEO.seal(ctx, V.x + fs * 1.2, V.y + bar / 2, bar * 0.62, '回');
    NEO.text(ctx, 'REPLAY · GOLPE FINAL', V.x + fs * 2.1, V.y + bar / 2, fs, N.onInk, { fam: 'cond', weight: '800', track: 0.12 });
    if (Math.sin(this.t * 6) > -0.2) { ctx.fillStyle = N.cinnabarHi; ctx.beginPath(); ctx.arc(V.x + V.w - fs * 10.8, V.y + bar / 2, fs * 0.22, 0, TAU); ctx.fill(); }
    const sp = G.speed * G.timeScale;
    const spText = sp < 0.6 ? `CÂMERA LENTA ${sp.toFixed(2).replace('.', ',')}×` : `${sp.toFixed(1).replace('.', ',')}×`;
    const ph = bar * 0.56;
    UI.pill(ctx, spText, V.x + V.w - fs * 10.2, V.y + (bar - ph) / 2, ph, sp < 0.6 ? N.cinnabar : 'rgba(243,235,216,0.14)', N.paperHi, { w: fs * 9.4, fontK: 0.5, weight: '800' });
    const skipHint = typeof Touch !== 'undefined' && Touch.isTouchDevice() ? 'toque na tela para pular' : 'Enter ou Esc para pular';
    NEO.text(ctx, skipHint, V.x + V.w / 2, V.y + V.h - bar / 2, fs * 0.66, N.onInkSoft, { fam: 'body', weight: '600', align: 'center' });

    if (D.portrait && D.H > V.y + V.h + 40 * U) {
      const py = V.y + V.h, ph2 = D.H - py, s = this.sum, c0 = CHARS[s.chars[0]], c1 = CHARS[s.chars[1]];
      NEO.paperRect(ctx, 0, py, D.W, ph2);
      const H = this.headline();
      NEO.text(ctx, H.text, D.W / 2, py + ph2 * 0.3, 34 * U, N.ink, { fam: 'song', weight: '900', align: 'center' });
      NEO.text(ctx, `${c0.short}  ${s.wins[0]} × ${s.wins[1]}  ${c1.short}`, D.W / 2, py + ph2 * 0.5, 16 * U, N.cinnabar, { fam: 'cond', weight: '800', align: 'center', track: 0.08 });
      UI.button(ctx, 'PULAR REPLAY', D.W * 0.2, py + ph2 * 0.64, D.W * 0.6, 40 * U, N.ink, () => { if (this.rt > 0.4) this.skipReplay(); }, { size: 0.46 });
    }
    UI.hit(0, 0, D.W, D.H, () => { if (this.rt > 0.4) this.skipReplay(); });
  },

  headline() {
    const s = this.sum, w = s.winner;
    if (w < 0) return { text: 'EMPATE', sub: 'NENHUM MESTRE CEDEU' };
    const name = CHARS[s.chars[w]].name.toUpperCase();
    if (this.o.mode === 'cpu' || (this.o.cpu && this.o.cpu[1] && !this.o.cpu[0])) return { text: w === 0 ? 'VITÓRIA!' : 'DERROTA', sub: `${name} TRIUNFA` };
    return { text: `${s.labels[w]} VENCE!`, sub: name };
  },

  // veredito: selo grande (勝 vitória, 敗 derrota, 和 empate), título em Song, placar e estatísticas
  verdict() {
    const s = this.sum, w = s.winner;
    if (w < 0) return '和';
    const vsCpu = this.o.mode === 'cpu' || (this.o.cpu && this.o.cpu[1] && !this.o.cpu[0]);
    return vsCpu && w !== 0 ? '敗' : '勝';
  },

  drawPanel(ctx) {
    const D = Display, K = UI.K, U = UI.U || K, N = NEO.C, s = this.sum, P = D.portrait;
    const ap = Ease.o(clamp(this.pt / 0.42, 0, 1));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const R = P ? { x: 0, y: D.H * 0.43, w: D.W, h: D.H * 0.57 } : { x: D.W * 0.48, y: 0, w: D.W * 0.52, h: D.H };
    if (P) NEO.tornSheet(ctx, 0, R.y + (1 - ap) * R.h, D.W, R.h, 'top', 41);
    else {
      ctx.save(); ctx.translate(R.x + R.w, 0); ctx.scale(-1, 1);
      NEO.tornSheet(ctx, -(1 - ap) * R.w * 1.1, 0, R.w, D.H, 'right', 43);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = ap;
    const padL = P ? D.W * 0.07 : R.w * 0.12, padR = P ? D.W * 0.07 : R.w * 0.08;
    const x0 = R.x + padL, cw = R.w - padL - padR;
    const H = this.headline(), V = this.verdict();
    const ss = P ? 58 * U : Math.min(R.w * 0.2, 128 * K);
    let y = R.y + (P ? 22 * U : R.h * 0.07);
    NEO.seal(ctx, x0 + ss / 2, y + ss / 2, ss, V, { fill: V === '敗' ? N.ink : N.cinnabar, rot: -0.06 });
    const ts = P ? 36 * U : Math.min(R.w * 0.11, 84 * K), hx = x0 + ss + (P ? 14 * U : 22 * K);
    NEO.text(ctx, H.text, hx, y + ss * 0.42, ts, N.ink, { fam: 'song', weight: '900', maxW: x0 + cw - hx });
    NEO.text(ctx, H.sub, hx, y + ss * 0.42 + ts * 0.78, P ? 12.5 * U : Math.max(13, 20 * K), N.cinnabar, { fam: 'cond', weight: '800', track: 0.1, maxW: x0 + cw - hx });
    y += ss + (P ? 16 * U : 22 * K);

    // placar e selos de round
    const fs = P ? 12.5 * U : Math.max(15, Math.min(R.w / 22, 30 * K)), c0 = CHARS[s.chars[0]], c1 = CHARS[s.chars[1]];
    NEO.text(ctx, `${c0.short}  ${s.wins[0]} × ${s.wins[1]}  ${c1.short}`, x0, y, fs * 1.25, N.ink, { fam: 'cond', weight: '800', track: 0.06, maxW: cw });
    let rx = x0;
    const ry = y + fs * 1.05, mh = fs * 1.05;
    s.history.slice(0, 4).forEach(r => {
      const rw = r.winner < 0 ? null : CHARS[s.chars[r.winner]];
      const tag = `R${r.round} · ${rw ? rw.short : 'EMPATE'} · ${r.perfect ? 'PERFEITO' : r.how === 'ko' ? 'K.O.' : 'TEMPO'}`;
      if (rx < x0 + cw - 60 * U) rx += UI.pill(ctx, tag, rx, ry, mh, r.perfect ? N.cinnabar : N.ink, N.paperHi, { fontK: 0.6, padX: mh * 0.4, weight: '800' }) + 6 * U;
    });
    y = ry + mh + fs * 1.2;

    // tabela comparativa: J1 em nanquim, rival em cinábrio
    const rows = [['MAIOR COMBO', 'maxCombo'], ['DANO CAUSADO', 'dmg'], ['APAROS PERFEITOS', 'parries'], ['QUEBRAS DE GUARDA', 'gbreaks'], ['SUPREMOS', 'supremes']];
    const colA = x0 + cw * 0.56, colMid = x0 + cw * 0.76, colB = x0 + cw * 0.96, barHalf = cw * 0.1;
    NEO.text(ctx, s.labels[0], colA, y, fs * 0.78, N.ink, { fam: 'cond', weight: '800', align: 'center', track: 0.08, maxW: cw * 0.2 });
    NEO.text(ctx, s.labels[1], colB, y, fs * 0.78, N.cinnabar, { fam: 'cond', weight: '800', align: 'center', track: 0.08, maxW: cw * 0.2 });
    y += fs * 1.05;
    const rowStep = fs * 1.42;
    rows.forEach(([lab, key], ri) => {
      const k = Ease.o(clamp((this.pt - 0.32 - ri * STAT_STAGGER_S) / STAT_COUNT_S, 0, 1));
      const A = s.stats[0][key], B = s.stats[1][key];
      ctx.fillStyle = 'rgba(21,18,15,0.16)'; ctx.fillRect(x0, y + fs * 0.62, cw, Math.max(1, U));
      NEO.text(ctx, lab, x0, y, fs * 0.8, N.ink2, { fam: 'cond', weight: '700', track: 0.08, maxW: cw * 0.44 });
      NEO.text(ctx, String(Math.round(A * k)), colA, y, fs, N.ink, { fam: 'cond', weight: '800', align: 'center' });
      NEO.text(ctx, String(Math.round(B * k)), colB, y, fs, N.cinnabar, { fam: 'cond', weight: '800', align: 'center' });
      const tot = Math.max(1, A + B), bh = Math.max(4 * U, fs * 0.3), by = y - bh / 2;
      ctx.fillStyle = 'rgba(21,18,15,0.1)'; ctx.fillRect(colMid - barHalf, by, barHalf * 2, bh);
      ctx.fillStyle = N.ink; ctx.fillRect(colMid - barHalf * (A / tot) * k, by, barHalf * (A / tot) * k, bh);
      ctx.fillStyle = N.cinnabar; ctx.fillRect(colMid, by, barHalf * (B / tot) * k, bh);
      y += rowStep;
    });
    y += fs * 0.5;
    const nItems = this.menu.items.length, footH = P ? 0 : 20 * K;
    const ih = Math.min(P ? 40 * U : 62 * K, (R.y + R.h - y - footH - 10 * U) / (nItems * 1.1));
    this.menu.draw(ctx, x0 - 10 * U, y, cw + 10 * U, ih, 'left');
    ctx.restore();
  },
};
SCREENS.results = ResultsScreen;
