// HUD da luta em traço de nanquim: vida com rastro de dano, estamina, medidor do especial,
// relógio, vitórias por round, contador de combo e anúncios grandes no centro.
'use strict';

const FONT_DISPLAY = 'Impact, Haettenschweiler, "Arial Narrow Bold", "Arial Black", sans-serif';
const FONT_UI = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';
const INK = '#141418';

const HUD = {
  trail: [1, 1],
  trailHold: [0, 0],
  combo: [null, null], // { hits, dmg, t, fin }
  pendingFin: [null, null], // combo fluido que começou antes do primeiro acerto contar
  ann: [],             // anúncios na fila
  pulse: 0,

  reset(M) {
    this.trail = M.fighters.map(F => F.hp / F.hpMax);
    this.trailHold = [0, 0];
    this.combo = [null, null];
    this.pendingFin = [null, null];
    this.ann = [];
  },

  announce(text, o = {}) {
    this.ann.push(Object.assign({ text, t: 0, dur: 1.2, size: 150, color: '#ffffff' }, o));
  },

  onEvent(e, M) {
    switch (e.type) {
      case 'roundStart': {
        const last = M.wins[0] === M.winsNeeded - 1 && M.wins[1] === M.winsNeeded - 1;
        this.announce(last ? 'ROUND FINAL' : `ROUND ${e.round}`, { dur: 1.5, delay: 0.35, sub: last ? '' : '' });
        break;
      }
      case 'fight': this.announce('LUTEM!', { dur: 0.9, size: 190, color: '#ffe14d' }); break;
      case 'roundKO':
        this.announce(e.winner < 0 ? 'DUPLO K.O.' : 'K.O.', { dur: 2.2, size: 260, color: '#ff3b47', delay: 0.05 });
        if (e.perfect) this.announce('PERFEITO!', { dur: 1.6, size: 110, color: '#ffe14d', delay: 0.9, y: 0.62 });
        break;
      case 'timeUp': this.announce('TEMPO!', { dur: 1.8, size: 200, color: '#ffe14d' }); break;
      case 'matchEnd': {
        const W = M.fighters[e.winner];
        this.announce(W ? `${CHARS[W.char].short} VENCE!` : 'EMPATE', { dur: 3, size: 150, color: '#ffffff', delay: 0.2 });
        break;
      }
      case 'move': {
        // combo fluido de uma direção: o nome aparece embaixo do contador de golpes
        if (!FIN_IDS.has(e.id)) break;
        const C = CHARS[e.char], c = this.combo[e.slot];
        const arrow = { F: ' →', D: ' ↓', U: ' ↑', B: ' ←' }[STRING_SLOT[e.id].slice(1)] || '';
        const fin = { title: `COMBO FLUIDO${arrow}`, name: C.moves[e.id].name, color: C.look.accent };
        if (c) { c.fin = fin; c.t = 0; } else this.pendingFin[e.slot] = fin;
        break;
      }
      case 'hit': {
        const c = this.combo[e.slot];
        if (e.combo >= 2) this.combo[e.slot] = { hits: e.combo, dmg: (c ? c.dmg : 0) + e.dmg, t: 0, counter: e.counter, fin: (c && c.fin) || this.pendingFin[e.slot] };
        else this.combo[e.slot] = { hits: 1, dmg: e.dmg, t: 0, hidden: true };
        this.pendingFin[e.slot] = null;
        if (e.counter) Effects.spawn('popText', { p: [e.px, e.py - 60], text: 'CONTRA!', color: '255,90,70', size: 36, life: 0.8 });
        break;
      }
      default: break;
    }
  },

  step(M, dt) {
    this.pulse += dt;
    M.fighters.forEach((F, i) => {
      const hp = F.hp / F.hpMax;
      if (hp > this.trail[i]) this.trail[i] = hp;
      // o rastro vermelho só desce quando o combo acaba
      if (F.comboHits === 0) {
        this.trailHold[i] += dt;
        if (this.trailHold[i] > 0.35) this.trail[i] = Math.max(hp, this.trail[i] - dt * 0.6);
      } else this.trailHold[i] = 0;
      const c = this.combo[i];
      if (c) { c.t += dt; if (c.t > 1.6) this.combo[i] = null; }
    });
    for (const a of this.ann) a.t += dt;
    this.ann = this.ann.filter(a => a.t < (a.delay || 0) + a.dur);
  },

  draw(ctx, M) {
    const V = Display.view;
    const K = Math.min(V.h / 1080, V.w / 1300);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const top = V.y + 26 * K;
    const barW = Math.min(V.w * 0.4, 760 * K), barH = 34 * K;
    const cx = V.x + V.w / 2;
    for (let i = 0; i < 2; i++) this.drawBar(ctx, M, i, cx, top, barW, barH, K);
    this.drawTimer(ctx, M, cx, top, K);
    this.drawMeters(ctx, M, V, K);
    this.drawCombos(ctx, M, V, K, top + barH * 5.4); // abaixo do emblema e do nome, mesmo no salto do número
    this.drawAnnouncements(ctx, V, K);
  },

  drawBar(ctx, M, i, cx, top, w, h, K) {
    const F = M.fighters[i], C = CHARS[F.char];
    const dir = i === 0 ? -1 : 1;           // P1 cresce para a esquerda a partir do centro
    const gap = 70 * K;
    const x0 = cx + dir * gap;               // borda interna
    const sl = h * 0.6;                      // inclinação
    const hp = F.hp / F.hpMax, tr = this.trail[i];
    const quad = (u0, u1, y, hh, inset) => {
      const xa = x0 + dir * w * u0, xb = x0 + dir * w * u1;
      ctx.beginPath();
      ctx.moveTo(xa, y + inset);
      ctx.lineTo(xb, y + inset);
      ctx.lineTo(xb + dir * -sl * 0 - dir * sl, y + hh - inset);
      ctx.lineTo(xa - dir * sl, y + hh - inset);
      ctx.closePath();
    };
    // moldura
    ctx.fillStyle = INK;
    quad(-0.012, 1.02, top - 5 * K, h + 10 * K, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    quad(0, 1, top, h, 0); ctx.fill();
    // rastro de dano (vermelho) e vida
    const lo = 1 - tr, lh = 1 - hp;
    ctx.fillStyle = '#d42a3a';
    quad(lo, 1, top, h, 0); ctx.fill();
    const low = hp < 0.25;
    const blink = low && Math.sin(this.pulse * 14) > 0;
    const g = ctx.createLinearGradient(0, top, 0, top + h);
    g.addColorStop(0, blink ? '#ffd0d0' : '#fbf6e9');
    g.addColorStop(1, blink ? '#ff5a5a' : '#e4dccb');
    ctx.fillStyle = g;
    quad(lh, 1, top, h, 0); ctx.fill();
    // faixa de cor do personagem
    ctx.fillStyle = C.look.accent;
    quad(lh, 1, top + h * 0.78, h * 0.22, 0); ctx.fill();
    // estamina
    const sy = top + h + 9 * K, sh = 8 * K;
    ctx.fillStyle = INK;
    quad(0.35, 1.02, sy - 2 * K, sh + 4 * K, 0); ctx.fill();
    const st = clamp(F.stamina / 100, 0, 1);
    ctx.fillStyle = F.st === 'gbreak' ? (Math.sin(this.pulse * 20) > 0 ? '#ff4040' : '#601010') : st < 0.3 ? '#ff9a3a' : '#cfd8e2';
    quad(0.35 + 0.65 * (1 - st), 1, sy, sh, 0); ctx.fill();
    // nome e emblema
    ctx.font = `${Math.round(30 * K)}px ${FONT_DISPLAY}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = i === 0 ? 'right' : 'left';
    const nx = x0 + dir * 4 * K;
    ctx.lineWidth = 6 * K; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    const label = `${C.name.toUpperCase()}${M.opts.labels ? ' · ' + M.opts.labels[i] : ''}`;
    ctx.strokeText(label, nx, sy + sh + 8 * K);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, nx, sy + sh + 8 * K);
    const ex = x0 + dir * (w + 34 * K), ey = top + h / 2;
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(ex, ey, 30 * K, 0, TAU); ctx.fill();
    ctx.fillStyle = C.look.accent;
    ctx.beginPath(); ctx.arc(ex, ey, 25 * K, 0, TAU); ctx.fill();
    ctx.font = `${Math.round(36 * K)}px ${GLYPH_FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = C.look.glyphInk || '#ffffff';   // glyphInk: lutador de acento quase branco (Constantino)
    ctx.fillText(C.glyph, ex, ey + 2 * K);
    // vitórias de round (o treino não tem rounds)
    for (let k = 0; k < (M.training ? 0 : M.winsNeeded); k++) {
      const px = cx + dir * (gap - 14 * K - k * 22 * K), py = top + h + 30 * K;
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(px, py, 8 * K, 0, TAU); ctx.fill();
      if (k < M.wins[i]) { ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(px, py, 5.5 * K, 0, TAU); ctx.fill(); }
    }
  },

  drawTimer(ctx, M, cx, top, K) {
    const r = 44 * K, y = top + 14 * K;
    ctx.fillStyle = INK;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + TAU / 12; ctx.lineTo(cx + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    const secs = Math.ceil(M.timer / 60);
    const urgent = M.phase === 'fight' && secs <= 10 && !M.training;
    const s = urgent ? 1 + 0.12 * Math.max(0, Math.sin(this.pulse * 10)) : 1;
    ctx.font = `${Math.round(56 * K * s)}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = urgent ? '#ff4b55' : '#ffffff';
    ctx.fillText(M.training ? '∞' : String(secs), cx, y + 3 * K);
  },

  drawMeters(ctx, M, V, K) {
    const w = Math.min(V.w * 0.26, 440 * K), h = 18 * K;
    const y = V.y + V.h - 46 * K;
    M.fighters.forEach((F, i) => {
      const C = CHARS[F.char];
      const x = i === 0 ? V.x + 34 * K : V.x + V.w - 34 * K - w;
      const full = F.meter >= 100;
      ctx.fillStyle = INK;
      ctx.fillRect(x - 4 * K, y - 4 * K, w + 8 * K, h + 8 * K);
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(x, y, w, h);
      const fw = w * clamp(F.meter / 100, 0, 1);
      ctx.fillStyle = C.look.accent;
      if (i === 0) ctx.fillRect(x, y, fw, h); else ctx.fillRect(x + w - fw, y, fw, h);
      if (full) {
        const p = 0.5 + 0.5 * Math.sin(this.pulse * 9);
        ctx.fillStyle = `rgba(255,255,255,${0.25 + p * 0.35})`;
        ctx.fillRect(x, y, w, h);
      }
      for (let k = 1; k < 4; k++) { ctx.fillStyle = INK; ctx.fillRect(x + w * k / 4 - 1.5 * K, y, 3 * K, h); }
      // barra própria do lutador, junto do medidor (a mana da Chapeuzinho Verde)
      if (C.look.hudDraw) C.look.hudDraw(ctx, M, F, { x, y, w, h, K, side: i });
      ctx.font = `${Math.round(26 * K)}px ${FONT_DISPLAY}`;
      ctx.textBaseline = 'bottom';
      ctx.textAlign = i === 0 ? 'left' : 'right';
      const tx = i === 0 ? x : x + w;
      const label = full ? 'SUPREMO PRONTO!' : 'ESPECIAL';
      ctx.lineWidth = 5 * K; ctx.strokeStyle = INK; ctx.strokeText(label, tx, y - 8 * K);
      ctx.fillStyle = full ? '#ffe14d' : '#ffffff';
      ctx.fillText(label, tx, y - 8 * K);
      // rótulo da mecânica do lutador, ao lado do medidor: look.hudLabel(M, F, O) → { text, color }
      const label2 = C.look.hudLabel && C.look.hudLabel(M, F, M.fighters[1 - i]);
      if (label2) {
        const mx = i === 0 ? x + w : x;
        ctx.font = `${Math.round(22 * K)}px ${FONT_DISPLAY}`;
        ctx.textAlign = i === 0 ? 'right' : 'left';
        ctx.lineWidth = 4 * K; ctx.strokeStyle = INK;
        ctx.strokeText(label2.text, mx, y - 8 * K);
        ctx.fillStyle = label2.color;
        ctx.fillText(label2.text, mx, y - 8 * K);
      }
    });
  },

  drawCombos(ctx, M, V, K, y) {
    for (let i = 0; i < 2; i++) {
      const c = this.combo[i];
      if (!c || c.hidden || c.hits < 2) continue;
      const a = clamp((1.6 - c.t) / 0.4, 0, 1);
      const pop = 1 + 0.35 * Math.max(0, 1 - c.t * 8);
      const x = i === 0 ? V.x + 50 * K : V.x + V.w - 50 * K;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(x, y);
      ctx.rotate((i === 0 ? -4 : 4) * DEG);
      ctx.scale(pop, pop);
      ctx.textAlign = i === 0 ? 'left' : 'right';
      ctx.textBaseline = 'alphabetic';
      ctx.lineJoin = 'round';
      ctx.font = `${Math.round(96 * K)}px ${FONT_DISPLAY}`;
      ctx.lineWidth = 12 * K; ctx.strokeStyle = INK; ctx.strokeText(String(c.hits), 0, 0);
      ctx.fillStyle = '#ffe14d'; ctx.fillText(String(c.hits), 0, 0);
      ctx.font = `${Math.round(34 * K)}px ${FONT_DISPLAY}`;
      const off = (i === 0 ? 1 : -1) * ctx.measureText('0').width * 0;
      ctx.lineWidth = 7 * K;
      ctx.strokeText('GOLPES', off, 38 * K); ctx.fillStyle = '#ffffff'; ctx.fillText('GOLPES', off, 38 * K);
      ctx.font = `600 ${Math.round(24 * K)}px ${FONT_UI}`;
      ctx.lineWidth = 5 * K;
      ctx.strokeText(`${c.dmg} de dano`, off, 70 * K); ctx.fillStyle = '#ffd0d0'; ctx.fillText(`${c.dmg} de dano`, off, 70 * K);
      if (c.fin) {
        ctx.font = `${Math.round(30 * K)}px ${FONT_DISPLAY}`;
        ctx.lineWidth = 7 * K;
        ctx.strokeText(c.fin.title, off, 108 * K); ctx.fillStyle = c.fin.color; ctx.fillText(c.fin.title, off, 108 * K);
        ctx.font = `600 ${Math.round(22 * K)}px ${FONT_UI}`;
        ctx.lineWidth = 5 * K;
        ctx.strokeText(c.fin.name, off, 136 * K); ctx.fillStyle = '#ffffff'; ctx.fillText(c.fin.name, off, 136 * K);
      }
      ctx.restore();
    }
  },

  drawAnnouncements(ctx, V, K) {
    for (const a of this.ann) {
      const t = a.t - (a.delay || 0);
      if (t < 0) continue;
      const inK = Ease.o(clamp(t / 0.18, 0, 1));
      const outK = clamp((a.dur - t) / 0.25, 0, 1);
      const s = (a.size * K) * (1.6 - 0.6 * inK);
      ctx.save();
      ctx.globalAlpha = outK;
      ctx.translate(V.x + V.w / 2, V.y + V.h * (a.y || 0.42));
      ctx.rotate(-3 * DEG);
      // pincelada atrás do texto
      ctx.fillStyle = 'rgba(14,14,20,0.82)';
      const bw = V.w * 0.7 * inK, bh = s * 0.72;
      ctx.beginPath();
      ctx.moveTo(-bw / 2, -bh / 2); ctx.lineTo(bw / 2 + 30 * K, -bh / 2 + 10 * K);
      ctx.lineTo(bw / 2, bh / 2); ctx.lineTo(-bw / 2 - 30 * K, bh / 2 - 8 * K);
      ctx.closePath(); ctx.fill();
      ctx.font = `${Math.round(s)}px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = s * 0.08; ctx.strokeStyle = INK;
      ctx.strokeText(a.text, 0, 4 * K);
      ctx.fillStyle = a.color;
      ctx.fillText(a.text, 0, 4 * K);
      ctx.restore();
    }
  },
};
