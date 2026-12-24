// Grimório de golpes: boneco vivo demonstrando os movimentos, abas de categoria, comandos adaptados
// ao teclado/controle ativo e explicações reais da simulação (tema de papel e nanquim).
'use strict';

const ENGINE_VERSION = '4.5';
const ENGINE_NAME = 'Kinesis';

const MOVE_GROUPS = [
  ['LEVES', /^L[123FDUB]$/],
  ['CHUTES', /^K[FDUB]?$/],
  ['PESADOS', /^H[FDUB]?$/],
  ['ESPECIAIS', /^S[NFDUB]$/],
  ['FRASES', mv => !!mv.frase],   // golpe de duas entradas com `cmd` próprio (frases do Constantino)
  ['NO AR', /^J/],
  ['SEQUÊNCIAS', /^[LK][FDUB]?2$/],
  ['COMBOS FLUIDOS', /^[LK]C[FDUB]?$/],
  ['SUPREMO', /^X/],
];
const MOVE_TABS = [
  { id: 'all', label: 'TODOS', short: 'TODOS', keep: null },
  { id: 'normais', label: 'NORMAIS', short: 'NORMAIS', keep: new Set(['LEVES', 'CHUTES', 'PESADOS', 'SEQUÊNCIAS', 'OUTROS']) },
  { id: 'especiais', label: 'ESPECIAIS', short: 'ESPECIAIS', keep: new Set(['ESPECIAIS', 'FRASES']) },
  { id: 'ar', label: 'NO AR', short: 'NO AR', keep: new Set(['NO AR']) },
  { id: 'combos', label: 'COMBOS FLUIDOS', short: 'COMBOS', keep: new Set(['COMBOS FLUIDOS']) },
  { id: 'supremo', label: 'SUPREMO', short: 'SUPREMO', keep: new Set(['SUPREMO']) },
];
const MOVE_ARROWS = { F: '→ ', B: '← ', U: '↑ ', D: '↓ ', N: '' };
const LAUNCH_VY = -380;
const FAST_STARTUP = 6, SLOW_STARTUP = 13;
const FAR_DASH = 300;

function moveCommand(id, L, mv) {
  const btn = c => L[c] || c;
  let m;
  // comando escrito pelo próprio golpe (`mv.cmd`, ex.: 'S › → S'): só as letras dos botões trocam pelas do aparelho
  if (mv && mv.cmd) return mv.cmd.replace(/\b[LKHSX]\b/g, btn);
  if (id === 'L1') return btn('L');
  if (id === 'L2') return `${btn('L')} › ${btn('L')}`;
  if (id === 'L3') return `${btn('L')} › ${btn('L')} › ${btn('L')}`;
  if ((m = /^([LK])C([FDUB])?$/.exec(id))) return `${MOVE_ARROWS[m[2] || 'N']}${btn(m[1])} ×3`;
  if ((m = /^([LK])([FDUB])?2$/.exec(id))) { const one = `${MOVE_ARROWS[m[2] || 'N']}${btn(m[1])}`; return `${one} › ${one}`; }
  if ((m = /^([LKH])([FDUB])?$/.exec(id))) return `${MOVE_ARROWS[m[2] || 'N']}${btn(m[1])}`;
  if ((m = /^S([NFDUB])$/.exec(id))) return `${MOVE_ARROWS[m[1]]}${btn('S')}`;
  if ((m = /^J([LKHS])(D)?$/.exec(id))) return `no ar: ${m[2] ? '↓ ' : ''}${btn(m[1])}`;
  if (id === 'X') return btn('X');
  if (/^X./.test(id)) return `${btn('X')} de novo`;
  return id;
}

function moveEffects(hits) {
  const any = fn => hits.some(fn);
  const out = [];
  if (any(h => h.unblock)) out.push('não pode ser bloqueado');
  if (any(h => h.h === 'low')) out.push('golpe baixo');
  if (any(h => h.bind)) out.push('prende o oponente');
  if (any(h => h.freeze)) out.push('congela');
  if (any(h => h.pull || h.pullTo)) out.push('puxa o oponente');
  if (any(h => h.grab)) out.push('agarra');
  if (any(h => h.gb)) out.push('crava no chão com quique');
  else if (any(h => h.kd)) out.push('derruba');
  if (any(h => h.wb)) out.push('arremessa contra a parede');
  if (any(h => h.kb && h.kb[1] <= LAUNCH_VY)) out.push('lança para o alto');
  if (any(h => h.ls > 0)) out.push('rouba vida');
  if (any(h => h.mark || h.mk || h.ppMark || h.seal)) out.push('deixa uma marca');
  return out;
}

function moveExplain(mv) {
  const hits = mv.hits || [];
  const dmg = moveDisplayDamage(mv);
  const parts = [];
  if (mv.super) parts.push('Gasta a barra cheia e abre a cinemática');
  else if (mv.counter) parts.push('Postura de contra-ataque: revida se for atingido');
  else if (mv.reflect) parts.push('Rebate projéteis');
  else if (mv.proj) parts.push('Lança um ataque à distância');
  else if (hits.length >= 2) parts.push(`Sequência de ${hits.length} golpes`);
  else if (!hits.length) parts.push('Técnica de movimento ou preparo');
  else if (mv.s <= FAST_STARTUP) parts.push('Golpe rápido');
  else if (mv.s >= SLOW_STARTUP) parts.push('Golpe lento e forte');
  else parts.push('Golpe de alcance médio');
  const vel = mv.vel || [];
  if (vel.some(k => Math.abs(k[1]) >= FAR_DASH)) parts.push('avança');
  if ((mv.impulse || []).some(k => k[1] < 0)) parts.push('sobe');
  parts.push(...moveEffects(hits));
  if (mv.armor) parts.push('aguenta golpes durante o movimento');
  if (mv.inv) parts.push('fica invulnerável no início');
  if (mv.charge) parts.push('segure para carregar');
  if (mv.cd) parts.push('tem recarga');
  return `${parts.join(', ')}.${dmg ? ` Dano ${dmg}.` : ''}`;
}

function moveDisplayDamage(mv) {
  return mv.displayDamage ?? (mv.hits || []).reduce((a, h) => a + (h.dmg || 0), 0);
}

function moveTip(charId, id) {
  const def = MOVES[charId] && MOVES[charId][id];
  if (def && def.desc) return def.desc;
  const table = typeof MOVE_TIPS !== 'undefined' ? MOVE_TIPS[charId] : null;
  return table && table[id] ? table[id] : null;
}

function moveListRows(C) {
  const rows = [], used = new Set();
  const push = (title, ids) => {
    if (!ids.length) return;
    rows.push({ header: title });
    for (const id of ids) { used.add(id); rows.push({ id, mv: C.moves[id], group: title }); }
  };
  const visible = Object.keys(C.moves).filter(id => !C.moves[id].hidden);
  for (const [title, re] of MOVE_GROUPS) {
    // grupo por id (expressão) ou pelo golpe (função); frase só entra no grupo dela
    const fits = typeof re === 'function' ? id => re(C.moves[id]) : id => !C.moves[id].frase && re.test(id);
    push(title, visible.filter(id => fits(id) && !used.has(id)));
  }
  push('OUTROS', visible.filter(id => !used.has(id)));
  return rows;
}

// selo de tipo do golpe (cores do tema de papel: cinábrio, nanquim, jade, ouro)
function moveBadge(mv) {
  const hits = mv.hits || [];
  const dmg = moveDisplayDamage(mv);
  if (mv.super) return { text: dmg ? `SUPREMO · ${dmg}` : 'SUPREMO', col: '#f5eedd', bg: '#b3261e' };
  if (hits.some(h => h.grab || h.unblock)) return { text: dmg ? `INBLOQ · ${dmg}` : 'AGARRÃO', col: '#f5eedd', bg: '#15120f' };
  if (mv.inv) return { text: dmg ? `INVUL · ${dmg}` : 'INVULNERÁVEL', col: '#f5eedd', bg: '#2f6b5a' };
  if (mv.armor) return { text: dmg ? `ARMADURA · ${dmg}` : 'ARMADURA', col: '#15120f', bg: '#e3bf6a' };
  if (mv.proj) return { text: dmg ? `PROJÉTIL · ${dmg}` : 'PROJÉTIL', col: '#15120f', bg: 'rgba(21,18,15,0.14)' };
  if (dmg > 0) return { text: `DANO ${dmg}`, col: '#4a4137', bg: 'rgba(21,18,15,0.08)' };
  return null;
}

const MoveListScreen = {
  enter(o) {
    this.order = ROSTER_ORDER.filter(id => CHARS[id]);
    this.i = Math.max(0, this.order.indexOf((o && o.char) || Settings.data.p1));
    this.tab = 'all';
    this.allRows = [];
    this.rows = [];
    this.sel = 0;
    this.top = 0;
    this.t = 0;
    this.pAcc = 0;
    this.puppet = null;
    this.load();
    this.onWheel = e => { if (e.deltaY) this.move(Math.sign(e.deltaY)); };
    if (typeof addEventListener === 'function') addEventListener('wheel', this.onWheel, { passive: true });
  },
  exit() {
    if (typeof removeEventListener === 'function' && this.onWheel) removeEventListener('wheel', this.onWheel);
  },

  load() {
    const id = this.order[this.i], C = CHARS[id];
    this.allRows = moveListRows(C);
    this.idleWait = 0;
    if (typeof Puppet === 'function' && typeof makeFighterView === 'function') {
      this.puppet = new Puppet(id, 0, 1);
      this.puppet.step();
    } else this.puppet = null;
    this.applyTab(this.tab);
  },

  applyTab(tabId) {
    const T = MOVE_TABS.find(t => t.id === tabId) || MOVE_TABS[0];
    this.tab = T.id;
    if (!T.keep) {
      this.rows = this.allRows.slice();
    } else {
      this.rows = this.allRows.filter(r => (r.header ? T.keep.has(r.header) : T.keep.has(r.group)));
      if (!this.rows.some(r => !r.header)) this.rows = this.allRows.slice();
    }
    this.sel = Math.max(0, this.rows.findIndex(r => !r.header));
    this.top = 0;
    this.previewSelected();
  },

  previewSelected() {
    if (!this.puppet) return;
    const r = this.rows[this.sel];
    const anim = r && r.mv && (r.mv.animId || r.mv.anim);
    if (typeof anim === 'string') {
      this.puppet.play(anim);
      this.idleWait = 0;
    }
  },

  move(d) {
    let s = this.sel + d;
    const step = Math.sign(d) || 1;
    while (this.rows[s] && this.rows[s].header) s += step;
    if (this.rows[s]) {
      this.sel = s;
      this.previewSelected();
      Sound.sfx('uiMove', 1);
    }
  },

  cycle(d) {
    this.i = (this.i + d + this.order.length) % this.order.length;
    this.load();
    Sound.sfx('uiMove', 1);
  },

  cycleTab(d = 1) {
    const idx = MOVE_TABS.findIndex(t => t.id === this.tab);
    const next = MOVE_TABS[(idx + d + MOVE_TABS.length) % MOVE_TABS.length];
    this.applyTab(next.id);
    Sound.sfx('uiMove', 1);
  },

  update(dtMs, dtReal, nav) {
    this.t += dtReal || 0;
    if (this.puppet) {
      this.pAcc += Math.min(0.1, dtReal || 0);
      while (this.pAcc >= 1 / 60 - 1e-6) {
        this.puppet.step();
        if (this.puppet.F.anim === 'idle' && ++this.idleWait > 55) this.previewSelected();
        this.pAcc = Math.max(0, this.pAcc - 1 / 60);
      }
    }
    Music.update();
    if (nav.left) this.cycle(-1);
    if (nav.right) this.cycle(1);
    if (nav.up) this.move(-1);
    if (nav.down) this.move(1);
    if (nav.alt) this.cycleTab(1);
    if (nav.back || nav.ok || nav.start) { Sound.sfx('uiBack', 1); Screens.pop(); }
  },

  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K, N = NEO.C, P = D.portrait;
    const C = CHARS[this.order[this.i]], L = Input.labels();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    MenuFX.backdrop(ctx, D, { accent: C.look.accent, emberAlpha: 0.25, hills: false });
    const px = P ? D.W * 0.045 : D.W * 0.045, W = D.W - px * 2;
    ctx.save();
    ctx.globalAlpha = 0.06;
    NEO.text(ctx, C.glyph, D.W - px * 0.6, D.H * 0.6, D.H * 0.62, N.ink, { align: 'right', fam: 'brush' });
    ctx.restore();

    const topBarY = P ? 12 * U : 16 * K, btnH = P ? 28 * U : Math.max(28, 40 * K);
    UI.back(ctx, px, topBarY, btnH, () => { Sound.sfx('uiBack', 1); Screens.pop(); });
    if (!P) NEO.text(ctx, `GRIMÓRIO  ·  MESTRE ${this.i + 1} DE ${this.order.length}  ·  ${L.name.toUpperCase()}`, D.W / 2, topBarY + btnH * 0.55, Math.max(13, 19 * K), N.inkMid, { fam: 'cond', weight: '800', align: 'center', track: 0.14 });
    const navW = btnH * 1.3;
    UI.button(ctx, '‹', D.W - px - navW * 2 - 6 * U, topBarY, navW, btnH, N.ink, () => this.cycle(-1), { size: 0.7 });
    UI.button(ctx, '›', D.W - px - navW, topBarY, navW, btnH, N.ink, () => this.cycle(1), { size: 0.7 });

    // ficha do mestre: boneco vivo num quadro de papel, selo, nome e resumo
    const cardY = topBarY + btnH + (P ? 10 * U : 14 * K), cardH = P ? 104 * U : Math.max(100, 140 * K);
    const boxW = P ? 92 * U : Math.max(120, 168 * K);
    NEO.paperRect(ctx, px, cardY, boxW, cardH, { border: N.ink, lineW: Math.max(1.5, 2 * U) });
    ctx.save();
    ctx.beginPath(); ctx.rect(px, cardY, boxW, cardH); ctx.clip();
    ctx.fillStyle = 'rgba(21,18,15,0.18)'; ctx.fillRect(px + 8 * U, cardY + cardH * 0.88, boxW - 16 * U, Math.max(1, 1.5 * U));
    if (this.puppet) {
      if (!this.puppet.view.S) this.puppet.step();
      const pk = Math.min((cardH * 0.76) / 210, (boxW * 0.78) / 140);
      this.puppet.draw(ctx, px + boxW / 2, cardY + cardH * 0.88, pk, this.t);
    }
    ctx.restore();
    UI.hit(px, cardY, boxW, cardH, () => { this.previewSelected(); Sound.sfx('uiMove', 0.7); });
    const tx = px + boxW + (P ? 12 * U : 22 * K), tw = W - boxW - (P ? 12 * U : 22 * K);
    const ss = P ? 30 * U : Math.max(30, 50 * K), ns = P ? 20 * U : Math.max(22, 44 * K);
    NEO.seal(ctx, tx + ss / 2, cardY + ss * 0.6, ss, C.glyph);
    NEO.text(ctx, C.name, tx + ss + 12 * U, cardY + ss * 0.6, ns, N.ink, { fam: 'song', weight: '900', maxW: tw - ss - (P ? 12 * U : 140 * K) });
    if (!P && C.engine >= 2) {
      const e = engineSeal(C);
      UI.pill(ctx, `MOTOR ${e.label}`, px + W - 120 * K, cardY + 6 * K, Math.max(18, 26 * K), N.ink, N.paperHi, { w: 120 * K, weight: '800' });
    }
    const dfs = P ? 12 * U : Math.max(13.5, 20 * K);
    ctx.font = NEO.font('body', '500', dfs);
    UI.wrap(ctx, (C.desc || '').replace(/^Motor \d\.\d:\s*/, ''), tw).slice(0, P ? 3 : 2).forEach((line, k) => {
      NEO.text(ctx, line, tx, cardY + ss * 1.3 + dfs * 0.6 + k * dfs * 1.32, dfs, N.ink2, { fam: 'body', weight: '500' });
    });

    const tabY = cardY + cardH + (P ? 10 * U : 16 * K), tabH = P ? 26 * U : Math.max(26, 38 * K);
    this.drawTabs(ctx, px, tabY, W, tabH, N.cinnabar, P, U);
    const fs = P ? 12.5 * U : Math.max(15, 25 * K), listY = tabY + tabH + (P ? 8 * U : 12 * K);
    this.drawRows(ctx, C, L, N.cinnabar, px, W, listY, fs, U);
    MenuFX.footer(ctx, D, [{ key: '←→', label: 'Mestre' }, { key: '↑↓', label: 'Golpe' }, { key: 'Tab', pad: 'Y', ps: '△', label: 'Categoria' }, { key: 'Esc', pad: 'B', ps: '○', label: 'Voltar' }], 'toque num golpe para demonstrar · Voltar no topo');
  },

  drawTabs(ctx, x, y, w, h, accent, portrait, U) {
    const N = NEO.C, gap = portrait ? 4 * U : 8 * U, cw = (w - gap * (MOVE_TABS.length - 1)) / MOVE_TABS.length;
    MOVE_TABS.forEach((t, idx) => {
      const tx = x + idx * (cw + gap), on = this.tab === t.id, lab = portrait ? t.short : t.label;
      if (on) NEO.brush(ctx, tx - h * 0.05, y, cw + h * 0.35, h, accent, { seed: 80 + idx, tail: (cw + h * 0.05) / (cw + h * 0.35), bands: 4 });
      else { ctx.fillStyle = 'rgba(21,18,15,0.32)'; ctx.fillRect(tx, y + h - Math.max(1.5, 2 * U), cw, Math.max(1.5, 2 * U)); }
      NEO.text(ctx, lab, tx + cw / 2, y + h * 0.55, Math.min(h * 0.5, cw * 0.15), on ? N.paperHi : N.ink, { fam: 'cond', weight: '800', align: 'center', track: 0.08, maxW: cw - 6 });
      UI.hit(tx, y, cw, h, () => { if (this.tab !== t.id) { this.applyTab(t.id); Sound.sfx('uiMove', 1); } });
    });
  },

  drawRows(ctx, C, L, accent, px, W, y0, fs, U) {
    const D = Display, N = NEO.C;
    const footerH = D.portrait ? 38 * U : Math.max(34, 48 * UI.K), bottom = D.H - footerH;
    const rowH = fs * (D.portrait ? 3.7 : 2.6), headH = fs * 1.7;
    const fit = Math.max(3, Math.floor((bottom - y0) / rowH));
    if (this.sel < this.top + 1) this.top = Math.max(0, this.sel - 1);
    if (this.sel >= this.top + fit) this.top = this.sel - fit + 1;
    const listW = W - 14 * U, cmdW = D.portrait ? listW * 0.3 : listW * 0.16, nameW = D.portrait ? 0 : listW * 0.27;
    let y = y0;
    for (let i = this.top; i < this.rows.length && y + headH < bottom; i++) {
      const r = this.rows[i];
      if (r.header) {
        ctx.fillStyle = N.cinnabar; ctx.fillRect(px, y + headH * 0.42, fs * 0.42, fs * 0.42);
        NEO.text(ctx, r.header, px + fs * 0.8, y + headH * 0.58, fs * 0.9, N.ink, { fam: 'cond', weight: '800', track: 0.14 });
        ctx.fillStyle = 'rgba(21,18,15,0.28)'; ctx.fillRect(px, y + headH - Math.max(1, 1.2 * U), listW, Math.max(1, 1.2 * U));
        y += headH;
        continue;
      }
      if (y + rowH > bottom + rowH * 0.22) break;
      const sel = i === this.sel, mid = y + rowH * 0.5;
      if (sel) {
        ctx.fillStyle = 'rgba(245,238,221,0.92)'; ctx.fillRect(px, y + 2 * U, listW, rowH - 4 * U);
        ctx.strokeStyle = N.ink; ctx.lineWidth = Math.max(1.5, 2 * U); ctx.strokeRect(px, y + 2 * U, listW, rowH - 4 * U);
        ctx.fillStyle = accent; ctx.fillRect(px, y + 2 * U, Math.max(4, 5 * U), rowH - 4 * U);
      }
      const cmd = moveCommand(r.id, L), pillH = Math.min(rowH * 0.6, fs * 1.55);
      UI.pill(ctx, cmd, px + 12 * U, mid - pillH / 2, pillH, sel ? accent : N.ink, N.paperHi, { w: cmdW - 20 * U, fontK: 0.58, weight: '800' });
      const tip = moveTip(C.id, r.id) || moveExplain(r.mv), name = r.mv.name || r.id, badge = moveBadge(r.mv);
      if (nameW) {
        NEO.text(ctx, name, px + cmdW, badge ? mid - fs * 0.4 : mid, fs * 0.98, N.ink, { fam: 'cond', weight: '800', track: 0.02, maxW: nameW - 12 * U });
        if (badge) UI.pill(ctx, badge.text, px + cmdW, mid + fs * 0.18, fs * 0.92, badge.bg, badge.col, { fontK: 0.64, padX: fs * 0.35, weight: '800' });
        this.tipText(ctx, tip, px + cmdW + nameW, mid, listW - cmdW - nameW - 10 * U, fs * 0.84, sel);
      } else {
        const rightW = listW - cmdW - 8 * U;
        let bW = 0;
        if (badge) bW = UI.pill(ctx, badge.text, px + listW - 6 * U - fs * 4.6, y + rowH * 0.12, fs * 0.95, badge.bg, badge.col, { w: fs * 4.6, fontK: 0.6, weight: '800' });
        NEO.text(ctx, name, px + cmdW, y + rowH * 0.27, fs * 0.95, N.ink, { fam: 'cond', weight: '800', maxW: rightW - bW - 6 * U });
        this.tipText(ctx, tip, px + cmdW, y + rowH * 0.68, rightW, fs * 0.76, sel);
      }
      const at = i;
      UI.hover(px, y, listW, rowH, () => { if (this.sel !== at) { this.sel = at; this.previewSelected(); } });
      UI.hit(px, y, listW, rowH, () => { this.sel = at; this.previewSelected(); Sound.sfx('uiMove', 1); });
      y += rowH;
    }
    const total = Math.max(1, this.rows.length), trackH = Math.max(20, bottom - y0), sx = px + W - 5 * U;
    ctx.fillStyle = 'rgba(21,18,15,0.14)'; ctx.fillRect(sx, y0, 4 * U, trackH);
    ctx.fillStyle = N.cinnabar; ctx.fillRect(sx, y0 + trackH * (this.top / total), 4 * U, Math.max(18 * U, trackH * Math.min(1, fit / total)));
  },

  tipText(ctx, tip, x, mid, w, fs, sel) {
    const N = NEO.C;
    ctx.font = NEO.font('body', '500', fs);
    const lines = NEO.clampLines(ctx, tip, w, 2);
    const off = lines.length > 1 ? fs * 0.6 : 0;
    lines.forEach((t, k) => NEO.text(ctx, t, x, mid - off + k * fs * 1.22, fs, sel ? N.ink : N.ink2, { fam: 'body', weight: '500', maxW: w }));
  },
};
SCREENS.moves = MoveListScreen;
