// Resultado da partida: replay em câmera lenta do golpe final (re-simulado a partir do último
// instantâneo com as entradas gravadas), depois o painel com o vencedor, estatísticas e opções.
'use strict';

const REPLAY_LEAD = 110;  // quadros mostrados antes do golpe final
const REPLAY_TAIL = 100;  // quadros depois dele
// velocidade do replay conforme a distância (em quadros) até o golpe final
function replaySpeed(d) { return d < -45 ? 0.8 : d < 30 ? 0.35 : 0.6; }

const ResultsScreen = {
  enter(o) {
    this.o = o;
    const M = G.M;
    this.sum = {
      winner: M.winner,
      chars: M.fighters.map(F => F.char),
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
      { label: 'REVANCHE', action: () => Screens.go(FightScreen, this.o) },
      { label: 'TROCAR LUTADORES', action: () => Screens.go(SelectScreen, { mode: this.o.mode || 'cpu' }) },
    ];
    if (this.canReplay) items.push({ label: 'VER REPLAY', action: () => this.startReplay() });
    items.push({ label: 'MENU PRINCIPAL', action: () => Screens.go(TitleScreen, {}) });
    this.menu = new Menu(items, { back: () => Screens.go(TitleScreen, {}) });
    if (!(this.canReplay && this.startReplay())) this.toPanel();
  },

  exit() { G.speed = 1; G.replaying = false; Sound.sfxMuted = false; },

  // restaura o instantâneo e avança em silêncio até pouco antes do golpe final
  startReplay() {
    const target = Replay.koFrame;
    const sup = Replay.superFrame;
    // golpe final dentro de um supremo: começa antes do super flash para mostrar a cinemática toda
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

  // pula o resto do replay: avança sem som até o fim do trecho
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
    // o mundo continua atrás do painel (pose de vitória)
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
    const V = Display.view, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bar = V.h * 0.09;
    ctx.fillStyle = '#0c0c10';
    ctx.fillRect(V.x, V.y, V.w, bar);
    ctx.fillRect(V.x, V.y + V.h - bar, V.w, bar);
    HUD.drawAnnouncements(ctx, V, Math.min(V.h / 1080, V.w / 1300));
    const fs = Math.max(16, bar * 0.42);
    if (Math.sin(this.t * 6) > -0.2) { ctx.fillStyle = '#ff3040'; ctx.beginPath(); ctx.arc(V.x + fs * 1.2, V.y + bar / 2, fs * 0.32, 0, TAU); ctx.fill(); }
    UI.text(ctx, 'REPLAY', V.x + fs * 1.9, V.y + bar / 2, fs, '#ffffff', {});
    const sp = G.speed * G.timeScale;
    UI.text(ctx, sp < 0.6 ? `câmera lenta ${sp.toFixed(2).replace('.', ',')}×` : `${sp.toFixed(1).replace('.', ',')}×`, V.x + V.w - fs, V.y + bar / 2, fs * 0.62, sp < 0.6 ? '#ffe14d' : '#d0d0d8', { align: 'right', font: FONT_UI, weight: '700' });
    UI.text(ctx, Touch.isTouchDevice() ? 'toque para pular' : 'Enter para pular', V.x + V.w / 2, V.y + V.h - bar / 2, fs * 0.55, 'rgba(230,230,236,0.8)', { align: 'center', font: FONT_UI, weight: '600' });
    UI.hit(V.x, V.y, V.w, V.h, () => { if (this.rt > 0.4) this.skipReplay(); });
    void K;
  },

  headline() {
    const s = this.sum, w = s.winner;
    if (w < 0) return { text: 'EMPATE', sub: 'ninguém cedeu' };
    const name = CHARS[s.chars[w]].name.toUpperCase();
    if (this.o.mode === 'cpu' || (this.o.cpu && this.o.cpu[1] && !this.o.cpu[0])) return { text: w === 0 ? 'VITÓRIA!' : 'DERROTA', sub: `${name} VENCE` };
    return { text: `${s.labels[w]} VENCE!`, sub: name };
  },

  drawPanel(ctx) {
    const D = Display, K = UI.K, s = this.sum;
    const ap = Ease.o(clamp(this.pt / 0.45, 0, 1));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const portrait = D.portrait;
    const P = portrait
      ? { x: 0, y: D.H * 0.36, w: D.W, h: D.H * 0.64 }
      : { x: D.W * 0.5, y: 0, w: D.W * 0.5, h: D.H };
    // véu escuro em pincelada
    ctx.fillStyle = 'rgba(12,12,16,0.82)';
    ctx.beginPath();
    if (portrait) { ctx.moveTo(0, P.y + 40 * K); ctx.lineTo(D.W, P.y); ctx.lineTo(D.W, D.H); ctx.lineTo(0, D.H); }
    else { const sl = D.H * 0.18, x = P.x + (1 - ap) * P.w; ctx.moveTo(x + sl, 0); ctx.lineTo(D.W, 0); ctx.lineTo(D.W, D.H); ctx.lineTo(x - sl * 0.2, D.H); }
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = ap;
    const w = s.winner, C = w >= 0 ? CHARS[s.chars[w]] : null, accent = C ? C.look.accent : '#d42a3a';
    const pad = portrait ? D.W * 0.06 : P.w * 0.1;
    const x0 = P.x + pad, cw = P.w - pad * 1.6;
    // glifo gigante do vencedor
    if (C) {
      ctx.save();
      ctx.globalAlpha = 0.14 * ap;
      ctx.font = `${Math.round(Math.min(P.h * 0.55, P.w * 0.7))}px ${GLYPH_FONT}`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillStyle = accent;
      ctx.fillText(C.glyph, P.x + P.w - pad * 0.3, P.y + P.h * 0.02);
      ctx.restore();
    }
    const H = this.headline();
    const ts = portrait ? D.W / 9 : Math.min(P.w / 7, 120 * K);
    let y = P.y + (portrait ? ts * 0.95 : P.h * 0.14);
    ctx.font = `${Math.round(ts)}px ${FONT_DISPLAY}`;
    const tw = Math.min(cw, ctx.measureText(H.text).width);
    UI.stroke(ctx, x0 - ts * 0.3, y - ts * 0.34, tw + ts * 0.7, ts * 0.66, accent, 0.4);
    UI.text(ctx, H.text, x0, y, ts * Math.min(1, cw / ctx.measureText(H.text).width), '#ffffff', { stroke: INK, strokeW: ts * 0.09 });
    y += ts * 0.78;
    const fs = portrait ? D.W / 26 : Math.min(P.w / 26, 30 * K + 6);
    UI.text(ctx, H.sub, x0, y, fs * 1.15, accent, { font: FONT_DISPLAY });
    y += fs * 1.7;
    // placar e rounds
    const n0 = CHARS[s.chars[0]].short, n1 = CHARS[s.chars[1]].short;
    UI.text(ctx, `${n0}  ${s.wins[0]} × ${s.wins[1]}  ${n1}`, x0, y, fs * 1.1, '#ffffff', {});
    y += fs * 1.35;
    const rounds = s.history.map(r => `R${r.round}: ${r.winner < 0 ? 'empate' : CHARS[s.chars[r.winner]].short}${r.how === 'ko' ? ' (K.O.)' : ' (tempo)'}${r.perfect ? ' PERFEITO' : ''}`).join('   ');
    UI.text(ctx, rounds, x0, y, fs * 0.72, '#b8b8c2', { font: FONT_UI, weight: '700' });
    y += fs * 1.6;
    // estatísticas lado a lado
    const rows = [['MAIOR COMBO', 'maxCombo'], ['DANO CAUSADO', 'dmg'], ['APAROS PERFEITOS', 'parries'], ['QUEBRAS DE GUARDA', 'gbreaks'], ['SUPREMOS', 'supremes']];
    const cA = x0 + cw * 0.62, cB = x0 + cw * 0.86;
    UI.text(ctx, s.labels[0], cA, y, fs * 0.8, CHARS[s.chars[0]].look.accent, { align: 'center' });
    UI.text(ctx, s.labels[1], cB, y, fs * 0.8, CHARS[s.chars[1]].look.accent, { align: 'center' });
    y += fs * 1.15;
    for (const [lab, key] of rows) {
      const a = s.stats[0][key], b = s.stats[1][key];
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x0, y - fs * 0.6, cw, fs * 1.2);
      UI.text(ctx, lab, x0 + fs * 0.4, y, fs * 0.75, '#d6d6de', { font: FONT_UI, weight: '700' });
      UI.text(ctx, String(a), cA, y, fs * 0.95, a > b ? '#ffe14d' : '#ffffff', { align: 'center' });
      UI.text(ctx, String(b), cB, y, fs * 0.95, b > a ? '#ffe14d' : '#ffffff', { align: 'center' });
      y += fs * 1.32;
    }
    y += fs * 0.6;
    const ih = portrait ? Math.min(D.W / 12, (D.H - y - 20) / (this.menu.items.length * 1.18)) : Math.min(56 * K + 8, (P.h - (y - P.y) - 30 * K) / (this.menu.items.length * 1.18));
    this.menu.draw(ctx, x0 + cw / 2, y, cw, ih);
    ctx.globalAlpha = 1;
  },
};
SCREENS.results = ResultsScreen;
