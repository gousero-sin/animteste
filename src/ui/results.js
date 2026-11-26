// Resultado da partida (Edição Crisol — Menu 4.5): replay em câmera lenta com barras de cinema,
// seguido do painel heráldico do vencedor com medalhas de round e barras comparativas animadas.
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
      { label: 'REVANCHE IMEDIATA', icon: '⚔', hero: true, action: () => Screens.go(FightScreen, this.o) },
      { label: 'TROCAR LUTADORES', icon: '◈', action: () => Screens.go(SelectScreen, { mode: this.o.mode || 'cpu' }) },
    ];
    if (this.canReplay) items.push({ label: 'REVER GOLPE FINAL', icon: '▶', action: () => this.startReplay() });
    items.push({ label: 'MENU PRINCIPAL', icon: '◁', action: () => Screens.go(TitleScreen, {}) });
    this.menu = new Menu(items, { back: () => Screens.go(TitleScreen, {}), accent: '#ff6229', step: 1.13 });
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
    const dy = Display.portrait ? -V.h * 0.11 / s : 0;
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
    const D = Display, V = D.view, U = UI.U || UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bar = Math.max(40, V.h * 0.09);
    ctx.fillStyle = 'rgba(10,10,16,0.94)';
    ctx.fillRect(V.x, V.y, V.w, bar);
    ctx.fillRect(V.x, V.y + V.h - bar, V.w, bar);
    ctx.fillStyle = 'rgba(242,184,75,0.45)';
    ctx.fillRect(V.x, V.y + bar - 1.5, V.w, 1.5);
    ctx.fillRect(V.x, V.y + V.h - bar, V.w, 1.5);

    HUD.drawAnnouncements(ctx, V, Math.min(V.h / 1080, V.w / 1300));
    const fs = Math.max(14, bar * 0.40);
    if (Math.sin(this.t * 6) > -0.2) {
      ctx.fillStyle = '#ff6229';
      ctx.beginPath(); ctx.arc(V.x + fs * 1.15, V.y + bar / 2, fs * 0.28, 0, TAU); ctx.fill();
    }
    UI.text(ctx, 'REPLAY · GOLPE FINAL', V.x + fs * 1.85, V.y + bar / 2, fs, '#ffffff', {});
    const sp = G.speed * G.timeScale;
    const spText = sp < 0.6 ? `CÂMERA LENTA ${sp.toFixed(2).replace('.', ',')}×` : `${sp.toFixed(1).replace('.', ',')}×`;
    const ph = bar * 0.56;
    UI.pill(ctx, spText, V.x + V.w - fs * 10.2, V.y + (bar - ph) / 2, ph, 'rgba(30,28,42,0.92)', sp < 0.6 ? '#ffe294' : '#e0deec', {
      w: fs * 9.4, border: sp < 0.6 ? 'rgba(242,184,75,0.5)' : 'rgba(255,255,255,0.2)', fontK: 0.48,
    });
    const skipHint = typeof Touch !== 'undefined' && Touch.isTouchDevice() ? 'toque na tela para pular' : 'Enter ou Esc para pular';
    UI.text(ctx, skipHint, V.x + V.w / 2, V.y + V.h - bar / 2, fs * 0.56, '#dedce8', { align: 'center', font: FONT_UI, weight: '700' });

    if (D.portrait && D.H > V.y + V.h + 40 * U) {
      const py = V.y + V.h, ph2 = D.H - py;
      ctx.fillStyle = '#0b0b12'; ctx.fillRect(0, py, D.W, ph2);
      if (typeof MenuFX !== 'undefined') MenuFX.embers(ctx, 0, py, D.W, ph2, 0.4);
      const s = this.sum, c0 = CHARS[s.chars[0]], c1 = CHARS[s.chars[1]];
      const H = this.headline();
      UI.text(ctx, H.text, D.W / 2, py + ph2 * 0.32, 34 * U, '#ffffff', { align: 'center', stroke: INK, strokeW: 3 * U });
      UI.text(ctx, `${c0.short}  ${s.wins[0]} × ${s.wins[1]}  ${c1.short}`, D.W / 2, py + ph2 * 0.52, 16 * U, '#ffe294', { align: 'center', font: FONT_UI, weight: '800' });
      UI.button(ctx, 'PULAR REPLAY ▶', D.W * 0.2, py + ph2 * 0.66, D.W * 0.6, 38 * U, 'rgba(212,42,58,0.9)', () => { if (this.rt > 0.4) this.skipReplay(); }, { size: 0.46 });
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

  drawPanel(ctx) {
    const D = Display, K = UI.K, U = UI.U || K, s = this.sum;
    const ap = Ease.o(clamp(this.pt / 0.42, 0, 1));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const portrait = D.portrait;
    const P = portrait
      ? { x: 0, y: D.H * 0.34, w: D.W, h: D.H * 0.66 }
      : { x: D.W * 0.47, y: 0, w: D.W * 0.53, h: D.H };

    const w = s.winner, C = w >= 0 ? CHARS[s.chars[w]] : null, accent = C ? C.look.accent : '#ff6229';

    // painel oblíquo de laca com fio incandescente na borda de corte
    ctx.save();
    ctx.fillStyle = 'rgba(11,10,17,0.90)';
    ctx.beginPath();
    if (portrait) {
      const cutY = 26 * U;
      ctx.moveTo(0, P.y + cutY); ctx.lineTo(D.W, P.y); ctx.lineTo(D.W, D.H); ctx.lineTo(0, D.H);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = Math.max(2, 3 * U);
      ctx.beginPath(); ctx.moveTo(0, P.y + cutY); ctx.lineTo(D.W, P.y); ctx.stroke();
    } else {
      const sl = D.H * 0.14, x = P.x + (1 - ap) * P.w;
      ctx.moveTo(x + sl, 0); ctx.lineTo(D.W, 0); ctx.lineTo(D.W, D.H); ctx.lineTo(x - sl * 0.2, D.H);
      ctx.closePath(); ctx.fill();
      const lg = ctx.createLinearGradient(x + sl, 0, x - sl * 0.2, D.H);
      lg.addColorStop(0, accent); lg.addColorStop(0.55, '#ffe294'); lg.addColorStop(1, '#d42a3a');
      ctx.strokeStyle = lg; ctx.lineWidth = Math.max(2, 3 * K);
      ctx.beginPath(); ctx.moveTo(x + sl, 0); ctx.lineTo(x - sl * 0.2, D.H); ctx.stroke();
    }
    ctx.restore();

    if (typeof MenuFX !== 'undefined') MenuFX.embers(ctx, P.x, P.y, P.w, P.h, 0.42 * ap);

    ctx.save();
    ctx.globalAlpha = ap;
    const padL = portrait ? D.W * 0.06 : P.w * 0.13;
    const padR = portrait ? D.W * 0.06 : P.w * 0.07;
    const x0 = P.x + padL, cw = P.w - padL - padR;

    if (C) {
      ctx.save();
      ctx.globalAlpha = 0.12 * ap;
      ctx.font = `${Math.round(Math.min(P.h * 0.5, P.w * 0.65))}px ${GLYPH_FONT}`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillStyle = accent;
      ctx.fillText(C.glyph, P.x + P.w - padR * 0.4, P.y + P.h * 0.03);
      ctx.restore();
    }

    const H = this.headline();
    const ts = portrait ? 36 * U : Math.min(P.w * 0.125, 86 * K);
    let y = P.y + (portrait ? 38 * U : P.h * 0.095);
    ctx.font = `${Math.round(ts)}px ${FONT_DISPLAY}`;
    const rawW = ctx.measureText(H.text).width || 1;
    const fit = Math.min(1, cw / (rawW + ts * 0.4));
    UI.stroke(ctx, x0 - ts * 0.22, y - ts * 0.34 * fit, rawW * fit + ts * 0.55, ts * 0.64 * fit, accent, 0.38);
    UI.text(ctx, H.text, x0, y, ts * fit, '#ffffff', { stroke: INK, strokeW: ts * 0.09 });
    y += ts * 0.62 * fit + 6 * U;

    const fs = portrait ? 13.5 * U : Math.max(14, Math.min(P.w / 27, 25 * K));
    UI.text(ctx, C ? `${C.glyph}  ${H.sub}` : H.sub, x0, y, fs * 1.05, '#ffe294', { font: FONT_UI, weight: '800', maxW: cw });
    y += fs * 1.5;

    // placar central e medalhas dos rounds
    const c0 = CHARS[s.chars[0]], c1 = CHARS[s.chars[1]];
    UI.panel(ctx, x0, y - fs * 0.55, cw, fs * 2.55, { fill: 'rgba(20,19,30,0.88)', border: 'rgba(242,184,75,0.28)', cut: 7 * U, shadow: false });
    const scoreTxt = `${c0.short}   ${s.wins[0]}  ×  ${s.wins[1]}   ${c1.short}`;
    UI.text(ctx, scoreTxt, x0 + 12 * U, y + fs * 0.12, fs * 0.98, '#ffffff', { maxW: cw - 24 * U });

    let rx = x0 + 10 * U;
    const ry = y + fs * 1.05, mh = fs * 0.82;
    s.history.slice(0, 4).forEach(r => {
      const rw = r.winner < 0 ? null : CHARS[s.chars[r.winner]];
      const tag = `R${r.round}: ${rw ? rw.short : 'EMP'} · ${r.perfect ? 'PERFEITO' : r.how === 'ko' ? 'K.O.' : 'TEMPO'}`;
      const col = r.perfect ? '#ffe294' : (rw ? rw.look.accent : '#9e9ca8');
      if (rx < x0 + cw - 50 * U) {
        rx += UI.pill(ctx, tag, rx, ry, mh, 'rgba(10,10,16,0.82)', col, { border: 'rgba(255,255,255,0.16)', fontK: 0.62, padX: mh * 0.35 }) + 6 * U;
      }
    });
    y += fs * 2.55;

    // tabela comparativa com barras duplas
    const rows = [
      ['MAIOR COMBO', 'maxCombo'],
      ['DANO CAUSADO', 'dmg'],
      ['APAROS PERFEITOS', 'parries'],
      ['QUEBRAS DE GUARDA', 'gbreaks'],
      ['SUPREMOS', 'supremes'],
    ];
    const colA = x0 + cw * 0.55, colMid = x0 + cw * 0.75, colB = x0 + cw * 0.95;
    UI.text(ctx, s.labels[0], colA, y, fs * 0.72, c0.look.accent || '#5fd6d0', { align: 'center', font: FONT_UI, weight: '800', maxW: cw * 0.22 });
    UI.text(ctx, s.labels[1], colB, y, fs * 0.72, c1.look.accent || '#ff6229', { align: 'center', font: FONT_UI, weight: '800', maxW: cw * 0.22 });
    y += fs * 0.95;

    const rowStep = fs * 1.32;
    const barHalf = cw * 0.095;
    rows.forEach(([lab, key], ri) => {
      const k = Ease.o(clamp((this.pt - 0.32 - ri * STAT_STAGGER_S) / STAT_COUNT_S, 0, 1));
      const A = s.stats[0][key], B = s.stats[1][key], a = Math.round(A * k), b = Math.round(B * k);
      ctx.fillStyle = ri % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(x0, y - fs * 0.52, cw, fs * 1.12);
      UI.text(ctx, lab, x0 + 8 * U, y + fs * 0.04, fs * 0.70, '#dedce8', { font: FONT_UI, weight: '700', maxW: cw * 0.44 });
      UI.text(ctx, String(a), colA, y + fs * 0.04, fs * 0.88, k >= 1 && A > B ? '#ffe294' : '#ffffff', { align: 'center' });
      UI.text(ctx, String(b), colB, y + fs * 0.04, fs * 0.88, k >= 1 && B > A ? '#ffe294' : '#ffffff', { align: 'center' });

      // barra comparativa espelhada no centro
      const tot = Math.max(1, A + B);
      const rA = (A / tot) * k, rB = (B / tot) * k;
      const bh = Math.max(3 * U, fs * 0.26), by = y - bh / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(colMid - barHalf, by, barHalf * 2, bh);
      ctx.fillStyle = c0.look.accent || '#5fd6d0';
      ctx.fillRect(colMid - barHalf * rA, by, barHalf * rA, bh);
      ctx.fillStyle = c1.look.accent || '#ff6229';
      ctx.fillRect(colMid, by, barHalf * rB, bh);
      y += rowStep;
    });

    y += fs * 0.45;
    const nItems = this.menu.items.length;
    const remH = (P.y + P.h) - y - (portrait ? 16 * U : 22 * K);
    const ih = Math.min(portrait ? 44 * U : 50 * K, remH / (nItems * 1.13));
    this.menu.draw(ctx, x0 + cw / 2, y, cw, ih);
    ctx.restore();
  },
};
SCREENS.results = ResultsScreen;
