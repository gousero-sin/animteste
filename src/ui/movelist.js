// Grimório de golpes (Menu 4.5): boneco vivo demonstrando os movimentos, abas de categoria,
// pílulas de comando adaptadas ao teclado/controle ativo e explicações reais da simulação.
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
  const dmg = hits.reduce((a, h) => a + (h.dmg || 0), 0);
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

function moveBadge(mv) {
  const hits = mv.hits || [];
  const dmg = hits.reduce((a, h) => a + (h.dmg || 0), 0);
  if (mv.super) return { text: dmg ? `SUPREMO · ${dmg}` : 'SUPREMO', col: '#ffe294', bg: 'rgba(242,184,75,0.22)' };
  if (hits.some(h => h.grab || h.unblock)) return { text: dmg ? `INBLOQ · ${dmg}` : 'AGARRÃO', col: '#ffb38a', bg: 'rgba(255,98,41,0.22)' };
  if (mv.inv) return { text: dmg ? `INVUL · ${dmg}` : 'INVULNERÁVEL', col: '#8ee8ff', bg: 'rgba(95,214,208,0.18)' };
  if (mv.armor) return { text: dmg ? `ARMADURA · ${dmg}` : 'ARMADURA', col: '#f2b84b', bg: 'rgba(242,184,75,0.16)' };
  if (mv.proj) return { text: dmg ? `PROJÉTIL · ${dmg}` : 'PROJÉTIL', col: '#c9b3ff', bg: 'rgba(180,140,255,0.18)' };
  if (dmg > 0) return { text: `DANO ${dmg}`, col: '#d8d6e4', bg: 'rgba(255,255,255,0.09)' };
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
    const D = Display, K = UI.K, U = UI.U || K;
    const C = CHARS[this.order[this.i]], L = Input.labels();
    const accent = C.look.accent || '#d42a3a';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (typeof MenuFX !== 'undefined') MenuFX.backdrop(ctx, D, { accent, emberAlpha: 0.45 });
    else { ctx.fillStyle = '#0c0c12'; ctx.fillRect(0, 0, D.W, D.H); }

    const px = D.portrait ? D.W * 0.04 : D.W * 0.045, W = D.W - px * 2;
    // marca d'água caligráfica contida
    ctx.save();
    ctx.globalAlpha = 0.07;
    UI.text(ctx, C.glyph, D.W - px * 0.6, D.H * 0.58, D.H * 0.62, accent, { align: 'right', font: GLYPH_FONT });
    ctx.restore();

    const topBarY = D.portrait ? 12 * U : 12 * K;
    const btnH = D.portrait ? 28 * U : Math.max(26, 36 * K);
    UI.button(ctx, '◀ VOLTAR', px, topBarY, btnH * 3.7, btnH, 'rgba(32,30,44,0.92)', () => { Sound.sfx('uiBack', 1); Screens.pop(); }, { size: 0.46 });
    const countStr = `GRIMÓRIO  ·  MESTRE ${this.i + 1}/${this.order.length}  ·  ${L.name.toUpperCase()}`;
    if (!D.portrait) {
      UI.text(ctx, countStr, D.W / 2, topBarY + btnH * 0.52, Math.max(12, 16 * K), '#c8c6d6', { align: 'center', font: FONT_UI, weight: '700' });
    }
    const navW = btnH * 1.45;
    UI.button(ctx, '◀', D.W - px - navW * 2 - 8 * U, topBarY, navW, btnH, 'rgba(32,30,44,0.92)', () => this.cycle(-1), { size: 0.52 });
    UI.button(ctx, '▶', D.W - px - navW, topBarY, navW, btnH, 'rgba(32,30,44,0.92)', () => this.cycle(1), { size: 0.52 });

    // painel do mestre com vitrine viva do Puppet
    const cardY = topBarY + btnH + (D.portrait ? 8 * U : 8 * K);
    const cardH = D.portrait ? 104 * U : Math.max(96, 134 * K);
    UI.panel(ctx, px, cardY, W, cardH, { accent, border: 'rgba(242,184,75,0.3)', cut: 10 * U });

    const boxW = D.portrait ? 96 * U : Math.max(116, 162 * K);
    ctx.save();
    const vx = px + 6 * U, vy = cardY + 6 * U, vw = boxW - 12 * U, vh = cardH - 12 * U;
    UI.chamfer(ctx, vx, vy, vw, vh, 7 * U);
    const vg = ctx.createRadialGradient(vx + vw * 0.5, vy + vh * 0.58, vh * 0.06, vx + vw * 0.5, vy + vh * 0.55, Math.max(vw, vh) * 0.72);
    vg.addColorStop(0, 'rgba(68,62,84,0.92)');
    vg.addColorStop(0.6, 'rgba(30,28,42,0.94)');
    vg.addColorStop(1, 'rgba(14,13,22,0.96)');
    ctx.fillStyle = vg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,184,75,0.32)';
    ctx.lineWidth = Math.max(1, 1.2 * U);
    ctx.stroke();
    ctx.clip();
    ctx.fillStyle = 'rgba(242,184,75,0.22)';
    ctx.fillRect(vx + 8 * U, cardY + cardH * 0.89, vw - 16 * U, Math.max(1, 1.5 * U));
    if (this.puppet) {
      if (!this.puppet.view.S) this.puppet.step();
      const pk = Math.min((cardH * 0.76) / 210, (boxW * 0.78) / 140);
      this.puppet.draw(ctx, px + boxW / 2, cardY + cardH * 0.89, pk, this.t);
    }
    ctx.restore();
    UI.hit(px, cardY, boxW, cardH, () => { this.previewSelected(); Sound.sfx('uiMove', 0.7); });

    const tx = px + boxW + (D.portrait ? 10 * U : 16 * K);
    const tw = W - boxW - (D.portrait ? 18 * U : 28 * K);
    const ns = D.portrait ? 21 * U : Math.max(24, 42 * K);
    UI.text(ctx, C.name.toUpperCase(), tx, cardY + cardH * 0.27, ns, '#ffffff', { stroke: INK, strokeW: ns * 0.09, maxW: tw * (D.portrait ? 0.98 : 0.68) });

    if (!D.portrait && C.engine >= 2) {
      const engTxt = `MOTOR ${Number.isInteger(C.engine) ? `${C.engine}.0` : C.engine}`;
      const eh = Math.max(18, 24 * K);
      UI.pill(ctx, engTxt, px + W - eh * 4.8 - 12 * K, cardY + 12 * K, eh, C.engine === 4.5 ? 'rgba(111,211,255,0.2)' : 'rgba(242,184,75,0.18)', C.engine === 4.5 ? '#6fd3ff' : '#ffe294', { w: eh * 4.8, border: 'rgba(255,255,255,0.22)' });
    }

    const dfs = D.portrait ? 11.2 * U : Math.max(12.5, 18.5 * K);
    ctx.font = `600 ${Math.round(dfs)}px ${FONT_UI}`;
    const about = UI.wrap(ctx, (C.desc || '').replace(/^Motor \d\.\d:\s*/, ''), tw).slice(0, D.portrait ? 3 : 2);
    about.forEach((line, k) => {
      UI.text(ctx, line, tx, cardY + cardH * (D.portrait ? 0.54 : 0.60) + k * dfs * 1.28, dfs, '#d8d6e4', { font: FONT_UI, weight: '600', maxW: tw });
    });

    // abas de categoria
    const tabY = cardY + cardH + (D.portrait ? 7 * U : 8 * K);
    const tabH = D.portrait ? 25 * U : Math.max(24, 34 * K);
    this.drawTabs(ctx, px, tabY, W, tabH, accent, D.portrait, U);

    const fs = D.portrait ? 12.2 * U : Math.max(13.5, 20 * K);
    const listY = tabY + tabH + (D.portrait ? 6 * U : 8 * K);
    this.drawRows(ctx, C, L, accent, px, W, listY, fs, U);

    if (typeof MenuFX !== 'undefined') {
      MenuFX.footer(ctx, D, [['←→', 'Mestre'], ['↑↓', 'Golpe'], ['Tab', 'Categoria'], ['Esc', 'Voltar']], 'toque num golpe para demonstrar · Voltar no topo');
    }
  },

  drawTabs(ctx, x, y, w, h, accent, portrait, U) {
    const gap = portrait ? 4 * U : 6 * U;
    const cw = (w - gap * (MOVE_TABS.length - 1)) / MOVE_TABS.length;
    MOVE_TABS.forEach((t, idx) => {
      const tx = x + idx * (cw + gap), on = this.tab === t.id;
      ctx.save();
      UI.chamfer(ctx, tx, y, cw, h, Math.min(6, h * 0.28));
      ctx.fillStyle = on ? accent : 'rgba(20,19,30,0.88)';
      ctx.fill();
      ctx.strokeStyle = on ? '#ffe294' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = Math.max(1, (on ? 1.8 : 1) * U);
      ctx.stroke();
      const lab = portrait ? t.short : t.label;
      UI.text(ctx, lab, tx + cw / 2, y + h * 0.53, Math.min(h * 0.46, cw * 0.16), on ? '#ffffff' : '#b8b6c8', {
        align: 'center', font: FONT_UI, weight: '800', maxW: cw - 6,
      });
      ctx.restore();
      UI.hit(tx, y, cw, h, () => { if (this.tab !== t.id) { this.applyTab(t.id); Sound.sfx('uiMove', 1); } });
    });
  },

  drawRows(ctx, C, L, accent, px, W, y0, fs, U) {
    const D = Display;
    const footerH = D.portrait ? 38 * U : Math.max(34, 48 * UI.K);
    const bottom = D.H - footerH;
    const rowH = fs * (D.portrait ? 3.55 : 2.38), headH = fs * 1.55;
    const fit = Math.max(3, Math.floor((bottom - y0) / rowH));
    if (this.sel < this.top + 1) this.top = Math.max(0, this.sel - 1);
    if (this.sel >= this.top + fit) this.top = this.sel - fit + 1;

    const listW = W - 12 * U;
    const cmdW = D.portrait ? listW * 0.28 : listW * 0.165;
    const nameW = D.portrait ? 0 : listW * 0.285;
    let y = y0;

    for (let i = this.top; i < this.rows.length && y + headH < bottom; i++) {
      const r = this.rows[i];
      if (r.header) {
        UI.text(ctx, `◆  ${r.header}`, px + 2 * U, y + headH * 0.56, fs * 0.92, '#ffe294', { font: FONT_UI, weight: '800' });
        ctx.fillStyle = 'rgba(242,184,75,0.22)';
        ctx.fillRect(px, y + headH - Math.max(1, 1.2 * U), listW, Math.max(1, 1.2 * U));
        y += headH;
        continue;
      }
      if (y + rowH > bottom + rowH * 0.22) break;
      const sel = i === this.sel;
      ctx.save();
      UI.chamfer(ctx, px, y + 1, listW, rowH - 3 * U, 6 * U);
      ctx.fillStyle = sel ? 'rgba(255,98,41,0.18)' : 'rgba(18,17,26,0.62)';
      ctx.fill();
      if (sel) {
        ctx.strokeStyle = '#ffe294';
        ctx.lineWidth = Math.max(1, 1.5 * U);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.fillRect(px, y + rowH * 0.14, Math.max(3, 4 * U), rowH * 0.7);
      }
      ctx.restore();

      const mid = y + rowH * 0.5;
      const cmd = moveCommand(r.id, L, r.mv);
      const pillH = Math.min(rowH * 0.62, fs * 1.48);
      UI.pill(ctx, cmd, px + 8 * U, mid - pillH / 2, pillH, sel ? accent : 'rgba(34,32,48,0.95)', sel ? '#ffffff' : '#ffe294', {
        w: cmdW - 16 * U, border: sel ? '#ffe294' : 'rgba(242,184,75,0.3)', fontK: 0.56,
      });

      const tip = moveTip(C.id, r.id) || moveExplain(r.mv);
      const name = r.mv.name || r.id;
      const badge = moveBadge(r.mv);

      if (nameW) {
        UI.text(ctx, name, px + cmdW, badge ? mid - fs * 0.36 : mid, fs * 0.96, '#ffffff', { font: FONT_UI, weight: '700', maxW: nameW - 10 * U });
        if (badge) {
          UI.pill(ctx, badge.text, px + cmdW, mid + fs * 0.14, fs * 0.92, badge.bg, badge.col, { fontK: 0.62, padX: fs * 0.35 });
        }
        this.tipText(ctx, tip, px + cmdW + nameW, mid, listW - cmdW - nameW - 8 * U, fs * 0.82, sel);
      } else {
        const rightW = listW - cmdW - 8 * U;
        let bW = 0;
        if (badge) {
          bW = UI.pill(ctx, badge.text, px + listW - 6 * U - fs * 4.4, y + rowH * 0.1, fs * 0.95, badge.bg, badge.col, { w: fs * 4.4, fontK: 0.58 });
        }
        UI.text(ctx, name, px + cmdW, y + rowH * 0.25, fs * 0.92, '#ffffff', { font: FONT_UI, weight: '700', maxW: rightW - bW - 6 * U });
        this.tipText(ctx, tip, px + cmdW, y + rowH * 0.67, rightW, fs * 0.74, sel);
      }

      const at = i;
      UI.hover(px, y, listW, rowH, () => { if (this.sel !== at) { this.sel = at; this.previewSelected(); } });
      UI.hit(px, y, listW, rowH, () => { this.sel = at; this.previewSelected(); Sound.sfx('uiMove', 1); });
      y += rowH;
    }

    // trilha de rolagem lateral
    const total = Math.max(1, this.rows.length), trackH = Math.max(20, bottom - y0);
    const sx = px + W - 5 * U;
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fillRect(sx, y0, 4 * U, trackH);
    ctx.fillStyle = '#f2b84b';
    ctx.fillRect(sx, y0 + trackH * (this.top / total), 4 * U, Math.max(18 * U, trackH * Math.min(1, fit / total)));
  },

  tipText(ctx, tip, x, mid, w, fs, sel) {
    ctx.font = `600 ${Math.round(fs)}px ${FONT_UI}`;
    const lines = UI.wrap(ctx, tip, w).slice(0, 2);
    const off = lines.length > 1 ? fs * 0.56 : 0;
    lines.forEach((t, k) => UI.text(ctx, t, x, mid - off + k * fs * 1.14, fs, sel ? '#f7f5fc' : '#c6c4d4', { font: FONT_UI, weight: '600', maxW: w }));
  },
};
SCREENS.moves = MoveListScreen;
