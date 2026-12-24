// Tema "Papel de arroz e selo": desenho da escolha de arena (carrossel de pinturas com moldura de
// nanquim e Palco Vivo) e a tela de VERSUS (对决), que entra entre a arena e a luta.
'use strict';

const VERSUS_HOLD_S = 2.3;     // quanto tempo a tela de versus fica antes de abrir a luta
const VERSUS_SKIP_AFTER_S = 0.35;
const VERSUS_SEAL = '對決';

const StageNeo = {
  draw(T, ctx) {
    const D = Display, K = UI.K, U = UI.U || K, N = NEO.C, P = D.portrait;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    MenuFX.backdrop(ctx, D, { emberAlpha: 0.35 });
    const hh = P ? 28 * U : Math.max(28, 40 * K), hy = P ? 14 * U : 18 * K;
    const bw = UI.back(ctx, P ? D.W * 0.045 : D.W * 0.03, hy, hh, () => T.back());
    const ts = P ? 21 * U : Math.min(D.H / 15.5, D.W / 27) * 0.9;
    const tx = (P ? D.W * 0.045 : D.W * 0.03) + bw + (P ? 12 * U : 26 * K);
    NEO.text(ctx, 'Escolha a arena', tx, hy + hh * 0.55, ts, N.ink, { fam: 'song', weight: '900', maxW: P ? D.W - tx - 10 * U : D.W * 0.4 });
    const steps = T.o.mode === 'cpu' ? 4 : 3;
    const kick = `PASSO ${steps} DE ${steps} · ARENA`;
    if (P) NEO.text(ctx, kick, tx, hy + hh * 0.55 + ts * 0.95, 11.5 * U, N.cinnabar, { fam: 'cond', weight: '800', track: 0.14 });
    else NEO.text(ctx, kick, tx + NEO.measure(ctx, 'Escolha a arena', ts, 'song', '900') + 18 * K, hy + hh * 0.62, ts * 0.42, N.cinnabar, { fam: 'cond', weight: '800', track: 0.16 });
    this.rules(T, ctx, D, K, U);
    this.dots(T, ctx, D, P ? D.H * 0.118 : D.H * 0.155, U);
    const rs = T.rects();
    rs.forEach(R => this.card(T, ctx, R, R.i, U));
    // retrato: a lista do Palco Vivo da arena do meio ocupa o vão entre as cartas e a placa do confronto
    if (P && typeof StageDin !== 'undefined') {
      const last = rs[rs.length - 1], top = last.y + last.h + 10 * U, plateTop = D.H - 36 * U - 50 * U - 10 * U;
      StageDin.strip(ctx, last.x, top, last.w, plateTop - top - 8 * U, STAGE_ORDER[T.sel], T.rulesOn(), U);
    }
    this.plate(T, ctx, D, K, U);
    MenuFX.footer(ctx, D, [{ key: '←→', label: 'Arena' }, { key: '↑↓', label: 'Palco vivo' }, { key: 'Enter', pad: 'A', ps: '✕', label: 'Lutar' }, { key: 'Esc', pad: 'B', ps: '○', label: 'Voltar' }], 'toque na arena do meio para lutar');
  },

  // chave do Palco Vivo no canto direito: rótulo + interruptor
  rules(T, ctx, D, K, U) {
    const N = NEO.C, P = D.portrait, on = T.rulesOn(), h = P ? 24 * U : Math.max(24, 34 * K);
    const label = 'PALCO VIVO', fs = h * 0.5, lw = NEO.measure(ctx, label, fs, 'cond', '800', 0.1);
    // no retrato a chave desce para a linha dos losangos (no topo ela encostaria no título)
    const pw = h * 2.5, x = D.W - (P ? D.W * 0.045 : D.W * 0.03) - pw, y = P ? D.H * 0.118 - h / 2 : 21 * K;
    NEO.text(ctx, label, x - 10 * U, y + h * 0.54, fs, N.ink, { fam: 'cond', weight: '800', track: 0.1, align: 'right' });
    UI.togglePill(ctx, x, y, pw, h, on, 'SIM', 'NÃO');
    UI.hit(x - lw - 14 * U, y, lw + pw + 14 * U, h, () => T.toggleRules());
  },

  dots(T, ctx, D, y, U) {
    const N = NEO.C, n = STAGE_ORDER.length, gap = D.portrait ? 12 * U : 16 * U, label = `${T.sel + 1} / ${n}`;
    const fs = D.portrait ? 12.5 * U : Math.max(13, 20 * UI.K), lw = NEO.measure(ctx, label, fs, 'cond', '800') + 16 * U;
    let x = D.portrait ? D.W * 0.045 : (D.W - (lw + n * gap)) / 2;
    NEO.text(ctx, label, x, y, fs, N.ink, { fam: 'cond', weight: '800' });
    x += lw;
    for (let i = 0; i < n; i++) {
      const cx = x + i * gap, on = i === T.sel, r = (on ? 5.5 : 3.2) * U;
      ctx.save(); ctx.translate(cx, y); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = on ? N.cinnabar : 'rgba(21,18,15,0.3)'; ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
      UI.hit(cx - 8 * U, y - 9 * U, 16 * U, 18 * U, () => { T.sel = i; Sound.sfx('uiMove', 1); });
    }
  },

  // pintura da arena: fundo vivo do cenário, moldura de nanquim, faixa de papel com selo e nome
  card(T, ctx, R, i, U) {
    const N = NEO.C, st = STAGES[STAGE_ORDER[i]], sel = i === T.sel, s = R.h / 620;
    const cam = { x: Math.sin(T.t * 0.12 + i * 2) * 160, y: -(0.3 * R.h) / s, s, ox: 0, oy: 0, rot: 0 };
    ctx.save();
    if (sel) { ctx.fillStyle = 'rgba(21,18,15,0.25)'; ctx.fillRect(R.x + 6 * U, R.y + 9 * U, R.w, R.h); }
    ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
    drawStageBack(ctx, st, cam, R, T.t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const fy = R.y + R.h / 2 + (0 - cam.y) * s;
    if (sel) T.pp.forEach((p, k) => p.draw(ctx, R.x + R.w * (k === 0 ? 0.32 : 0.68), fy, s, T.t));
    Weather.drawFront(ctx, st, cam, R, T.t);
    if (!sel) { ctx.fillStyle = 'rgba(236,227,207,0.55)'; ctx.fillRect(R.x, R.y, R.w, R.h); }
    ctx.restore();
    const line = sel ? Math.max(2.5, 3.5 * U) : Math.max(1.2, 1.5 * U);
    ctx.strokeStyle = sel ? N.ink : 'rgba(21,18,15,0.5)'; ctx.lineWidth = line;
    ctx.strokeRect(R.x - line / 2, R.y - line / 2, R.w + line, R.h + line);
    if (sel) { ctx.lineWidth = Math.max(1, 1.2 * U); ctx.strokeStyle = 'rgba(21,18,15,0.45)'; ctx.strokeRect(R.x - 9 * U, R.y - 9 * U, R.w + 18 * U, R.h + 18 * U); }
    const fs = Math.max(14 * U, Math.min(R.h * 0.09, R.w * 0.06)), bandH = fs * 2.1;
    const name = st.name, nw = NEO.measure(ctx, name, fs, sel ? 'song' : 'cond', sel ? '900' : '800') + bandH * 1.5;
    ctx.fillStyle = sel ? 'rgba(245,238,221,0.96)' : N.ink;
    ctx.fillRect(R.x, R.y + R.h - bandH, Math.min(R.w, nw), bandH);
    if (sel) NEO.seal(ctx, R.x + bandH * 0.55, R.y + R.h - bandH / 2, bandH * 0.7, st.glyph || '場');
    else NEO.text(ctx, st.glyph || '', R.x + bandH * 0.5, R.y + R.h - bandH * 0.47, bandH * 0.55, N.onInk, { fam: 'brush', align: 'center' });
    NEO.text(ctx, name, R.x + bandH * 1.05, R.y + R.h - bandH * 0.47, fs, sel ? N.ink : N.onInk, { fam: sel ? 'song' : 'cond', weight: sel ? '900' : '800', maxW: R.w - bandH * 1.2 });
    this.ruleTag(T, ctx, R, st, fs, sel, U);
    // o que o Palco Vivo põe neste cenário (src/ui/stage-dinamicas.js): coluna na carta escolhida, selos nas outras
    if (typeof StageDin !== 'undefined') {
      if (sel && !Display.portrait) StageDin.panel(ctx, R, STAGE_ORDER[i], T.rulesOn(), U);
      else StageDin.badges(ctx, R, STAGE_ORDER[i], T.rulesOn(), U, sel);
    }
    UI.hit(R.x, R.y, R.w, R.h, () => { if (T.sel === i) T.start(); else { T.sel = i; Sound.sfx('uiMove', 1); } });
  },

  ruleTag(T, ctx, R, st, fs, sel, U) {
    const rule = st.rule && typeof STAGE_RULES !== 'undefined' ? STAGE_RULES[st.rule] : null;
    if (!rule) return;
    const N = NEO.C, on = T.rulesOn(), th = Math.max(18 * U, fs * 0.78);
    const label = `PALCO VIVO · ${rule.name.toUpperCase()}${on ? '' : ' (DESLIGADO)'}`;
    const tw = UI.pill(ctx, label, R.x, R.y, th, on ? N.jade : N.ink, on ? N.paperHi : N.onInkSoft, { fontK: 0.56, weight: '800' });
    if (!(sel && on && rule.desc && !Display.portrait)) return;
    const dfs = Math.max(13, fs * 0.46), maxW = R.w * (typeof StageDin !== 'undefined' ? 0.5 : 0.7);
    ctx.font = NEO.font('body', '600', dfs);
    const line = UI.wrap(ctx, `${rule.desc.split('.')[0]}.`, maxW)[0], dh = dfs * 1.7;
    const dw = Math.min(maxW, NEO.measure(ctx, line, dfs, 'body', '600') + dfs * 1.4);
    ctx.fillStyle = 'rgba(245,238,221,0.94)'; ctx.fillRect(R.x, R.y + th, Math.max(dw, tw), dh);
    NEO.text(ctx, line, R.x + dfs * 0.7, R.y + th + dh * 0.53, dfs, N.ink2, { fam: 'body', weight: '600', maxW: maxW - dfs });
  },

  // placa do confronto: selo A · nome · 對 · nome · selo B
  plate(T, ctx, D, K, U) {
    const N = NEO.C, A = CHARS[T.o.pick[0]], B = CHARS[T.o.pick[1]];
    const w = D.portrait ? D.W * 0.9 : Math.min(D.W * 0.64, 820 * K), h = D.portrait ? 50 * U : Math.max(44, 62 * K);
    const x = (D.W - w) / 2, footH = D.portrait ? 36 * U : Math.max(32, 46 * K), y = D.H - footH - h - (D.portrait ? 10 * U : 14 * K);
    ctx.fillStyle = N.ink; ctx.fillRect(x, y, w, h);
    const mid = x + w / 2, cy = y + h / 2, side = Math.max(40, w * 0.5 - h * 1.5), fs = h * 0.4;
    NEO.seal(ctx, x + h * 0.55, cy, h * 0.66, A.glyph, { fill: A.look.accent || N.cinnabar, ink: N.ink });
    NEO.text(ctx, A.name.toUpperCase(), x + h * 1.05, cy, fs, N.onInk, { fam: 'cond', weight: '800', track: 0.05, maxW: side });
    NEO.seal(ctx, mid, cy, h * 0.82, '對', { rot: -0.06 });
    NEO.text(ctx, B.name.toUpperCase(), x + w - h * 1.05, cy, fs, N.onInk, { fam: 'cond', weight: '800', track: 0.05, align: 'right', maxW: side });
    NEO.seal(ctx, x + w - h * 0.55, cy, h * 0.66, B.glyph, { fill: B.look.accent || N.cinnabar, ink: N.ink });
    UI.hit(x, y, w, h, () => T.start());
  },
};

// ---------- tela de versus ----------
const VersusScreen = {
  enter(o) {
    this.o = o;
    this.t = 0;
    this.left = false;
    this.pp = [new Puppet(o.p1, 0, 1), new Puppet(o.p2, 1, -1)];
    if (typeof NeoNav !== 'undefined') NeoNav.clear();
    Sound.sfx('uiOk', 0.6);
  },
  // Esc / B: volta para a escolha de arena com o mesmo confronto
  backToStage() {
    if (this.left) return;
    this.left = true;
    Sound.sfx('uiBack', 1);
    const o = this.o;
    Screens.go(StageScreen, { mode: o.mode || 'cpu', pick: [o.p1, o.p2], ai: (o.cpu && o.cpu[1]) || Settings.data.ai });
  },
  go() {
    if (this.left) return;
    this.left = true;
    Screens.go(FightScreen, this.o);
  },
  update(dtMs, dtReal, nav) {
    this.t += dtReal;
    for (const p of this.pp) p.step();
    Music.update();
    const extra = typeof NeoNav !== 'undefined' ? NeoNav.take() : null;
    if (this.t > VERSUS_HOLD_S) this.go();
    else if (this.t > VERSUS_SKIP_AFTER_S && extra && extra.back) this.backToStage();
    else if (this.t > VERSUS_SKIP_AFTER_S && (nav.ok || nav.start)) this.go();
  },
  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K, N = NEO.C, P = D.portrait, o = this.o;
    const A = CHARS[o.p1], B = CHARS[o.p2], W = D.W, H = D.H;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    NEO.paperBG(ctx, D, { hills: false });
    const enter = Ease.o(clamp(this.t / 0.42, 0, 1));
    // metades lavadas com a cor de cada mestre, cortadas por uma pincelada diagonal de nanquim
    const half = (C, sx) => {
      ctx.save();
      ctx.beginPath();
      if (P) { ctx.rect(0, sx ? H / 2 : 0, W, H / 2); } else {
        const tilt = H * 0.12;
        if (!sx) { ctx.moveTo(0, 0); ctx.lineTo(W / 2 + tilt, 0); ctx.lineTo(W / 2 - tilt, H); ctx.lineTo(0, H); }
        else { ctx.moveTo(W / 2 + tilt, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W / 2 - tilt, H); }
      }
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = hexA(C.look.accent || N.cinnabar, 0.16); ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.075 * enter;
      const gx = P ? W * 0.72 : (sx ? W * 0.78 : W * 0.22), gy = P ? (sx ? H * 0.74 : H * 0.26) : H * 0.46;
      NEO.text(ctx, C.glyph, gx, gy, P ? H * 0.3 : H * 0.78, N.ink, { fam: 'brush', align: 'center' });
      ctx.restore();
    };
    half(A, 0); half(B, 1);
    ctx.save();
    if (P) NEO.brush(ctx, -W * 0.05, H / 2 - 10 * U, W * 1.15 * enter, 20 * U, N.ink, { seed: 91 });
    else { ctx.translate(W / 2, H / 2); ctx.rotate(Math.atan2(H, -H * 0.24)); NEO.brush(ctx, -H * 0.62, -10 * K, H * 1.24 * enter, Math.max(10, 18 * K), N.ink, { seed: 91 }); }
    ctx.restore();
    // bonecos entrando pelos lados
    const k = P ? (H * 0.26) / 230 : (H * 0.5) / 230, slide = (1 - enter) * W * 0.35;
    if (P) {
      this.pp[0].draw(ctx, W * 0.3 - slide, H * 0.44, k, this.t);
      this.pp[1].draw(ctx, W * 0.7 + slide, H * 0.87, k, this.t);
    } else {
      this.pp[0].draw(ctx, W * 0.27 - slide, H * 0.82, k, this.t);
      this.pp[1].draw(ctx, W * 0.73 + slide, H * 0.82, k, this.t);
    }
    // nomes e rótulos
    const labels = o.labels || ['J1', 'J2'];
    const ns = P ? 24 * U : Math.min(64 * K, W * 0.045), ks = P ? 12 * U : Math.max(13, 20 * K);
    const nameBlock = (C, label, x, y, align) => {
      ctx.globalAlpha = enter;
      NEO.text(ctx, label, x, y - ns * 0.85, ks, N.cinnabar, { fam: 'cond', weight: '800', track: 0.18, align });
      NEO.text(ctx, C.name, x, y, ns, N.ink, { fam: 'song', weight: '900', align, maxW: P ? W * 0.86 : W * 0.4 });
      ctx.globalAlpha = 1;
    };
    if (P) { nameBlock(A, labels[0], W * 0.07, H * 0.09, 'left'); nameBlock(B, labels[1], W * 0.93, H * 0.615, 'right'); }
    else { nameBlock(A, labels[0], W * 0.05, H * 0.13, 'left'); nameBlock(B, labels[1], W * 0.95, H * 0.13, 'right'); }
    // selo 對決 carimbado no meio (cai grande e assenta)
    const st = clamp((this.t - 0.38) / 0.22, 0, 1);
    if (st > 0) {
      const sc = 1 + (1 - Ease.o(st)) * 0.7, base = P ? W * 0.3 : Math.min(H * 0.26, W * 0.16);
      NEO.seal(ctx, W / 2, H / 2, base, VERSUS_SEAL, { rot: -0.07, alpha: Math.min(1, st * 1.6), scale: sc });
    }
    // arena e dica
    const stg = STAGES[o.stage];
    if (stg) {
      const fs = P ? 13 * U : Math.max(13, 22 * K), label = `ARENA · ${stg.name.toUpperCase()}`;
      const y = P ? H - 36 * U - 22 * U : H - Math.max(32, 46 * K) - 34 * K;
      const lw = NEO.measure(ctx, label, fs, 'cond', '800', 0.16) + fs * 3;
      ctx.fillStyle = N.ink; ctx.fillRect(W / 2 - lw / 2, y - fs * 0.95, lw, fs * 1.9);
      NEO.text(ctx, stg.glyph || '場', W / 2 - lw / 2 + fs * 1.1, y + fs * 0.05, fs * 1.2, N.onInk, { fam: 'brush', align: 'center' });
      NEO.text(ctx, label, W / 2 + fs * 0.7, y + fs * 0.05, fs, N.onInk, { fam: 'cond', weight: '800', align: 'center', track: 0.16 });
      // Palco Vivo ligado: o que este cenário traz, numa linha em cima da faixa
      const live = Settings.data.stageRules !== false && typeof StageDin !== 'undefined' ? StageDin.summary(o.stage, P ? 3 : 5) : '';
      if (live) {
        const ls = fs * 0.74, txt = `PALCO VIVO · ${live}`, tw = Math.min(W * 0.9, NEO.measure(ctx, txt, ls, 'cond', '700', 0.08) + ls * 2), ly = y - fs * 1.85;
        ctx.save(); ctx.globalAlpha = enter;
        ctx.fillStyle = 'rgba(245,238,221,0.94)'; ctx.fillRect(W / 2 - tw / 2, ly - ls * 0.85, tw, ls * 1.7);
        ctx.fillStyle = N.jade; ctx.fillRect(W / 2 - tw / 2, ly - ls * 0.85, Math.max(3, ls * 0.22), ls * 1.7);
        ctx.restore();
        NEO.text(ctx, txt, W / 2, ly, ls, N.ink2, { fam: 'cond', weight: '700', align: 'center', track: 0.08, alpha: enter, maxW: tw - ls });
      }
    }
    MenuFX.footer(ctx, D, [{ key: 'Enter', pad: 'A', ps: '✕', label: 'Começar já' }, { key: 'Esc', pad: 'B', ps: '○', label: 'Trocar arena' }], 'toque para começar');
    UI.hit(0, 0, W, H, () => { if (this.t > VERSUS_SKIP_AFTER_S) this.go(); });
  },
};
SCREENS.versus = VersusScreen;
