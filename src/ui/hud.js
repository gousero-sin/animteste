// HUD da luta no tema "Papel de arroz e selo": vida em nanquim com miolo de papel e rastro de dano,
// estamina, medidor especial, cronômetro em ensō, vitórias em losangos, combo e anúncios em pincelada.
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
        this.announce(W ? `${CHARS[mxBaseChar(W)].short} VENCE!` : 'EMPATE', { dur: 3, size: 150, color: '#ffffff', delay: 0.2 });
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
    // no retrato a faixa da luta é estreita: a escala mínima segue o tamanho do toque (UI.U), não a largura
    const K = Display.portrait ? Math.max(Math.min(V.h / 1080, V.w / 1300), (UI.U || 1) * 0.55) : Math.min(V.h / 1080, V.w / 1300);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const top = V.y + 30 * K;
    const barW = Math.min(V.w * 0.39, 740 * K, V.w / 2 - 66 * K - 58 * K * 1.3 - 6 * K), barH = 30 * K;
    const cx = V.x + V.w / 2;
    for (let i = 0; i < 2; i++) this.drawBar(ctx, M, i, cx, top, barW, barH, K);
    this.drawTimer(ctx, M, cx, top, K);
    this.drawMeters(ctx, M, V, K);
    this.drawCombos(ctx, M, V, K, top + barH * 5.6); // abaixo do selo e do nome, mesmo no salto do número
    this.drawAnnouncements(ctx, V, K);
  },

  // barra de vida: moldura de nanquim, miolo de papel, rastro de dano em cinábrio, filete na cor do mestre
  drawBar(ctx, M, i, cx, top, w, h, K) {
    const F = M.fighters[i], C = CHARS[mxBaseChar(F)], N = NEO.C;
    const dir = i === 0 ? -1 : 1, gap = 66 * K, inner = cx + dir * gap, outer = inner + dir * w;
    const xL = Math.min(inner, outer), pad = 4 * K;
    const hp = clamp(F.hp / F.hpMax, 0, 1), tr = clamp(this.trail[i], 0, 1);
    // u mede do centro para fora; a vida fica ancorada na ponta de fora (junto do selo) e o rastro perto do relógio
    const span = (u0, u1) => (i === 0 ? [inner - w * u1, w * (u1 - u0)] : [inner + w * u0, w * (u1 - u0)]);
    ctx.fillStyle = 'rgba(21,18,15,0.9)';
    ctx.fillRect(xL - pad, top - pad, w + pad * 2, h + pad * 2);
    NEO.brush(ctx, i === 0 ? outer - 22 * K : outer - 6 * K, top - pad, 28 * K, h + pad * 2, 'rgba(21,18,15,0.9)', { seed: 70 + i, tail: 0.4, bands: 4 });
    ctx.fillStyle = 'rgba(243,235,216,0.12)';
    ctx.fillRect(xL, top, w, h);
    let [x, ww] = span(1 - tr, 1);
    ctx.fillStyle = N.cinnabar; ctx.fillRect(x, top, ww, h);
    const low = hp < 0.25, blink = low && Math.sin(this.pulse * 14) > 0;
    [x, ww] = span(1 - hp, 1);
    ctx.fillStyle = blink ? '#f2b8a8' : N.onInk; ctx.fillRect(x, top, ww, h);
    ctx.fillStyle = C.look.accent; ctx.fillRect(x, top + h * 0.8, ww, h * 0.2);
    // estamina logo abaixo, mais curta
    const sy = top + h + pad + 4 * K, sh = 7 * K, sw = w * 0.62, st = clamp(F.stamina / 100, 0, 1);
    // estamina na parte de fora da barra, ancorada junto do selo como a vida
    const sx = i === 0 ? outer : outer - sw;
    ctx.fillStyle = 'rgba(21,18,15,0.88)'; ctx.fillRect(sx - 3 * K, sy - 2 * K, sw + 6 * K, sh + 4 * K);
    ctx.fillStyle = F.st === 'gbreak' ? (Math.sin(this.pulse * 20) > 0 ? N.cinnabarHi : '#5a120c') : st < 0.3 ? N.goldHi : N.onInkSoft;
    ctx.fillRect(i === 0 ? outer : outer - sw * st, sy, sw * st, sh);
    // selo do mestre na ponta e ficha com o nome
    const ss = 58 * K;
    NEO.seal(ctx, outer + dir * (ss * 0.62), top + h * 0.5, ss, C.glyph, { rot: i === 0 ? -0.05 : 0.05 });
    // no retrato a faixa é estreita: nome curto para a ficha não sair da tela
    const label = (Display.portrait ? C.short : C.name).toUpperCase(), tag = M.opts.labels ? M.opts.labels[i] : '';
    const fs = 22 * K, ny = sy + sh + 8 * K, nh = fs * 1.5;
    const nw = NEO.measure(ctx, label, fs, 'cond', '800', 0.06) + fs * 1.1, tw = tag ? NEO.measure(ctx, tag, fs * 0.8, 'cond', '800', 0.08) + fs * 0.9 : 0;
    const nx = i === 0 ? inner - nw - tw : inner;
    ctx.fillStyle = 'rgba(21,18,15,0.88)'; ctx.fillRect(nx, ny, nw, nh);
    NEO.text(ctx, label, nx + fs * 0.55, ny + nh * 0.54, fs, N.onInk, { fam: 'cond', weight: '800', track: 0.06 });
    if (tag) {
      ctx.fillStyle = N.cinnabar; ctx.fillRect(nx + nw, ny, tw, nh);
      NEO.text(ctx, tag, nx + nw + tw / 2, ny + nh * 0.54, fs * 0.8, N.paperHi, { fam: 'cond', weight: '800', align: 'center', track: 0.08 });
    }
    // vitórias de round em losangos (o treino não tem rounds)
    for (let k = 0; k < (M.training ? 0 : M.winsNeeded); k++) {
      const px = cx + dir * (gap - 16 * K - k * 24 * K), py = top + h + 34 * K, r = 7.5 * K;
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(21,18,15,0.9)'; ctx.fillRect(-r - 2 * K, -r - 2 * K, (r + 2 * K) * 2, (r + 2 * K) * 2);
      ctx.fillStyle = k < M.wins[i] ? N.cinnabarHi : 'rgba(243,235,216,0.25)'; ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    }
  },

  // cronômetro: disco de papel com o círculo de pincel (ensō) e o número em nanquim
  drawTimer(ctx, M, cx, top, K) {
    const N = NEO.C, r = 42 * K, y = top + 14 * K;
    ctx.fillStyle = N.paperHi;
    ctx.beginPath(); ctx.arc(cx, y, r, 0, TAU); ctx.fill();
    NEO.enso(ctx, cx, y, r * 0.98, N.ink, 9 * K, { seed: 3 });
    const secs = Math.ceil(M.timer / 60);
    const urgent = M.phase === 'fight' && secs <= 10 && !M.training;
    const s = urgent ? 1 + 0.12 * Math.max(0, Math.sin(this.pulse * 10)) : 1;
    NEO.text(ctx, M.training ? '∞' : String(secs), cx, y + 2 * K, 46 * K * s, urgent ? N.cinnabar : N.ink, { fam: 'cond', weight: '800', align: 'center' });
  },

  // medidor especial no pé da tela: rótulo na mesma linha (não colide com a dica de controles)
  drawMeters(ctx, M, V, K) {
    const N = NEO.C, w = Math.min(V.w * 0.25, 420 * K, V.w / 2 - 34 * K - 150 * K), h = 16 * K, y = V.y + V.h - 40 * K;
    M.fighters.forEach((F, i) => {
      const C = CHARS[mxBaseChar(F)], full = F.meter >= 100, fs = 20 * K;
      const label = full ? 'SUPREMO PRONTO' : 'ESPECIAL';
      const lw = NEO.measure(ctx, label, fs, 'cond', '800', 0.1) + fs * 0.9, lh = h + 10 * K;
      // medidor na borda (os ganchos hudDraw dos lutadores desenham do lado de fora dele) e rótulo do lado de dentro
      const x = i === 0 ? V.x + 34 * K : V.x + V.w - 34 * K - w;
      const lx = i === 0 ? x + w : x - lw;
      ctx.fillStyle = full ? N.cinnabar : 'rgba(21,18,15,0.9)';
      ctx.fillRect(lx, y - 5 * K, lw, lh);
      NEO.text(ctx, label, lx + lw / 2, y - 5 * K + lh * 0.54, fs, full ? N.paperHi : N.onInk, { fam: 'cond', weight: '800', align: 'center', track: 0.1 });
      ctx.fillStyle = 'rgba(21,18,15,0.9)'; ctx.fillRect(x, y - 5 * K, w, lh);
      ctx.fillStyle = 'rgba(243,235,216,0.14)'; ctx.fillRect(x + 4 * K, y, w - 8 * K, h);
      const fw = (w - 8 * K) * clamp(F.meter / 100, 0, 1);
      ctx.fillStyle = full ? N.goldHi : N.gold;
      if (i === 0) ctx.fillRect(x + 4 * K, y, fw, h); else ctx.fillRect(x + w - 4 * K - fw, y, fw, h);
      if (full) { ctx.fillStyle = `rgba(255,248,230,${0.2 + 0.3 * (0.5 + 0.5 * Math.sin(this.pulse * 9))})`; ctx.fillRect(x + 4 * K, y, w - 8 * K, h); }
      for (let k = 1; k < 4; k++) { ctx.fillStyle = 'rgba(21,18,15,0.9)'; ctx.fillRect(x + 4 * K + (w - 8 * K) * k / 4 - 1.5 * K, y, 3 * K, h); }
      // barra própria do lutador, junto do medidor (a mana da Chapeuzinho Verde)
      if (C.look.hudDraw) C.look.hudDraw(ctx, M, F, { x: x + 4 * K, y, w: w - 8 * K, h, K, side: i });
      // rótulo da mecânica do lutador, acima da ponta interna do medidor: look.hudLabel(M, F, O) → { text, color }
      const label2 = C.look.hudLabel && C.look.hudLabel(M, F, M.fighters[1 - i]);
      if (label2) {
        const f2 = 18 * K, w2 = NEO.measure(ctx, label2.text, f2, 'cond', '800', 0.08) + f2;
        const x2 = i === 0 ? lx + lw - w2 : lx;
        ctx.fillStyle = 'rgba(21,18,15,0.86)'; ctx.fillRect(x2, y - 5 * K - f2 * 1.45, w2, f2 * 1.4);
        NEO.text(ctx, label2.text, x2 + w2 / 2, y - 5 * K - f2 * 0.72, f2, label2.color, { fam: 'cond', weight: '800', align: 'center', track: 0.08 });
      }
    });
  },

  drawCombos(ctx, M, V, K, y) {
    const N = NEO.C;
    for (let i = 0; i < 2; i++) {
      const c = this.combo[i];
      if (!c || c.hidden || c.hits < 2) continue;
      const a = clamp((1.6 - c.t) / 0.4, 0, 1), pop = 1 + 0.35 * Math.max(0, 1 - c.t * 8);
      const x = i === 0 ? V.x + 52 * K : V.x + V.w - 52 * K, align = i === 0 ? 'left' : 'right', sgn = i === 0 ? 1 : -1;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(x, y);
      ctx.rotate(sgn * -3 * DEG);
      ctx.scale(pop, pop);
      const ns = 104 * K, nw = NEO.measure(ctx, String(c.hits), ns, 'cond', '800');
      NEO.text(ctx, String(c.hits), 0, 0, ns, N.cinnabarHi, { fam: 'cond', weight: '800', align, base: 'alphabetic', halo: N.ink, haloW: ns * 0.12 });
      const lx = sgn * (nw + 10 * K), lab = 'GOLPES', lf = 28 * K, lw = NEO.measure(ctx, lab, lf, 'cond', '800', 0.12) + lf * 0.8;
      ctx.fillStyle = N.ink; ctx.fillRect(i === 0 ? lx : lx - lw, -ns * 0.62, lw, lf * 1.35);
      NEO.text(ctx, lab, i === 0 ? lx + lf * 0.4 : lx - lf * 0.4, -ns * 0.62 + lf * 0.7, lf, N.onInk, { fam: 'cond', weight: '800', align, track: 0.12 });
      NEO.text(ctx, `${c.dmg} de dano`, lx, -ns * 0.62 + lf * 2.1, lf * 0.82, N.onInk, { fam: 'cond', weight: '700', align, halo: N.ink, haloW: lf * 0.28 });
      if (c.fin) {
        NEO.text(ctx, c.fin.title, 0, 40 * K, 30 * K, c.fin.color, { fam: 'cond', weight: '800', align, track: 0.06, halo: N.ink, haloW: 9 * K });
        NEO.text(ctx, c.fin.name, 0, 74 * K, 24 * K, N.onInk, { fam: 'body', weight: '600', align, halo: N.ink, haloW: 7 * K });
      }
      ctx.restore();
    }
  },

  // anúncios: pincelada larga de nanquim (ou cinábrio no K.O.) com a palavra em serifada Song
  drawAnnouncements(ctx, V, K) {
    const N = NEO.C;
    for (const a of this.ann) {
      const t = a.t - (a.delay || 0);
      if (t < 0) continue;
      const inK = Ease.o(clamp(t / 0.18, 0, 1)), outK = clamp((a.dur - t) / 0.25, 0, 1);
      const s = (a.size * K * 0.82) * (1.35 - 0.35 * inK);
      const ko = a.color === '#ff3b47', gold = a.color === '#ffe14d';
      ctx.save();
      ctx.globalAlpha = outK;
      ctx.translate(V.x + V.w / 2, V.y + V.h * (a.y || 0.42));
      ctx.rotate(-2.5 * DEG);
      const base = a.size * K * 0.82, tw = NEO.measure(ctx, a.text, base, 'song', '900') * (s / base), bw = (tw + s * 2.2) * inK, bh = s * 1.05;
      const tail = clamp((bw / 2 + tw / 2 + s * 0.25) / Math.max(1, bw), 0.6, 0.95);
      NEO.brush(ctx, -bw / 2, -bh / 2, bw, bh, ko ? N.cinnabar : 'rgba(21,18,15,0.92)', { seed: a.text.length * 7, tail, bands: 6, wobble: 0.04 });
      NEO.text(ctx, a.text, 0, s * 0.04, s, gold ? N.goldHi : N.paperHi, { fam: 'song', weight: '900', align: 'center' });
      ctx.restore();
    }
  },
};
