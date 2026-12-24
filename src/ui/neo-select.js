// Desenho da seleção de lutador no tema "Papel de arroz e selo": cabeçalho com passos e confronto,
// palco à esquerda com o lutador em foco renderizado grande (demonstrando os especiais), dossiê, abas
// por categoria (Q/E, LB/RB) e a lista de nomes. A lógica (cursor, abas, rolagem, confirmar) fica em select.js.
'use strict';

// atalhos extras: Q/E e PageUp/PageDown trocam de aba, R sorteia, Esc volta (no versus); LB/RB/B no controle.
// Só registra com a seleção ou o versus no topo e fora de transição: o R é o bloqueio do J1 na luta.
const NEO_NAV_EMPTY = { prevTab: false, nextTab: false, random: false, back: false };
const NeoNav = {
  latch: { ...NEO_NAV_EMPTY },
  padPrev: 0,
  active() {
    if (typeof Screens === 'undefined' || Screens.trans) return false;
    const top = Screens.top();
    return top === SelectScreen || (typeof VersusScreen !== 'undefined' && top === VersusScreen);
  },
  init() {
    if (this.ready || typeof addEventListener !== 'function') return;
    this.ready = true;
    addEventListener('keydown', e => {
      if (e.repeat || !this.active()) return;
      if (e.code === 'KeyQ' || e.code === 'PageUp') this.latch.prevTab = true;
      else if (e.code === 'KeyE' || e.code === 'PageDown') this.latch.nextTab = true;
      else if (e.code === 'KeyR') this.latch.random = true;
      else if (e.code === 'Escape' || e.code === 'Backspace') this.latch.back = true;
    });
  },
  // borda de subida de B (1), LB (4) e RB (5); navegador que recusa controles não pode travar a tela
  pollPads() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    let pads = [];
    try { pads = navigator.getGamepads() || []; } catch (err) { return; }
    let held = 0;
    for (const p of pads) {
      if (!p || !p.buttons) continue;
      if (p.buttons[4] && p.buttons[4].pressed) held |= 1;
      if (p.buttons[5] && p.buttons[5].pressed) held |= 2;
      if (p.buttons[1] && p.buttons[1].pressed) held |= 4;
    }
    const edge = held & ~this.padPrev;
    this.padPrev = held;
    if (!this.active()) return;
    if (edge & 1) this.latch.prevTab = true;
    if (edge & 2) this.latch.nextTab = true;
    if (edge & 4) this.latch.back = true;
  },
  clear() { this.latch = { ...NEO_NAV_EMPTY }; },
  take() {
    this.pollPads();
    const out = { ...this.latch };
    this.clear();
    return out;
  },
};
NeoNav.init();

// o lutador em foco, renderizado grande no palco à esquerda, mostra os especiais um a um
const SELECT_HERO_FIRST_S = 0.8;   // espera antes da primeira demonstração
const SELECT_HERO_GAP_S = 1.1;     // pausa parado entre uma demonstração e a próxima
const SELECT_HERO_STEP_S = 1 / 60;
const SELECT_HERO_SHOW = { SN: 'ESP', SF: '→ ESP', SD: '↓ ESP', SU: '↑ ESP', SB: '← ESP', HF: '→ PESADO', KF: '→ CHUTE', X: 'SUPREMO' };

const SelectHero = {
  id: undefined, puppet: null, shows: [], idx: -1, wait: 0, acc: 0, cap: null, capT: 0,
  reset() { this.id = undefined; this.puppet = null; this.cap = null; },
  focus(id) {
    if (id === this.id) return;
    this.id = id; this.idx = -1; this.wait = SELECT_HERO_FIRST_S; this.cap = null; this.acc = 0;
    const C = id ? CHARS[id] : null;
    this.puppet = C && typeof Puppet === 'function' ? new Puppet(id, 0, 1) : null;
    this.shows = C ? Object.keys(SELECT_HERO_SHOW).map(slot => {
      const mv = C.moves[slot], anim = mv && (mv.animId || mv.anim);
      return mv && typeof anim === 'string' && C.anims[anim] ? { anim, name: mv.name || slot, how: SELECT_HERO_SHOW[slot] } : null;
    }).filter(Boolean) : [];
  },
  step(S, dt) {
    const i = S.curIndex();
    this.focus(i < ROSTER_ORDER.length ? ROSTER_ORDER[i] : null);
    if (!this.puppet) return;
    this.acc += Math.min(0.1, dt || 0);
    while (this.acc >= SELECT_HERO_STEP_S - 1e-6) { this.puppet.step(); this.acc -= SELECT_HERO_STEP_S; }
    this.capT += dt || 0;
    if (this.puppet.F.anim !== 'idle') return;
    this.wait -= dt || 0;
    if (this.wait > 0 || !this.shows.length) return;
    this.idx = (this.idx + 1) % this.shows.length;
    this.cap = this.shows[this.idx];
    this.capT = 0;
    this.wait = SELECT_HERO_GAP_S;
    this.puppet.play(this.cap.anim);
  },
  cheer(id) {
    if (!this.puppet || id !== this.id) return;
    this.puppet.play('victory');
    this.cap = null;
    this.wait = SELECT_HERO_GAP_S * 2;
  },
};

const selectPortraits = new Map();

function drawSelectPortrait(ctx, C, x, y, size) {
  if (!C || (C.id !== 'bianlian' && C.id !== 'weiqi')) return false;
  let portrait = selectPortraits.get(C.id);
  if (!portrait) {
    portrait = document.createElement('canvas');
    portrait.width = portrait.height = 128;
    const brush = portrait.getContext('2d');
    if (!brush) return false;
    const actor = new Puppet(C.id, 0, 1);
    for (let i = 0; i < 24; i++) actor.step();
    const S = actor.view.S, k = 108 / (S.R.hr * 3.6);
    const paper = brush.createRadialGradient(64, 49, 8, 64, 62, 77);
    paper.addColorStop(0, '#fff1d7');
    paper.addColorStop(1, C.look.accent);
    brush.beginPath(); brush.arc(64, 64, 62, 0, TAU); brush.clip();
    brush.fillStyle = paper; brush.fillRect(0, 0, 128, 128);
    actor.draw(brush, 64 - S.head[0] * k, 62 - S.head[1] * k, k, 0);
    brush.strokeStyle = '#fff0cc'; brush.lineWidth = 3;
    brush.beginPath(); brush.arc(64, 64, 59, 0, TAU); brush.stroke();
    selectPortraits.set(C.id, portrait);
  }
  ctx.drawImage(portrait, x - size / 2, y - size / 2, size, size);
  return true;
}

const SelectNeo = {
  sentence(str) { const s = String(str || '').toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); },

  steps(S) {
    const second = S.mode === 'versus' ? 'JOGADOR 2' : S.mode === 'training' ? 'BONECO' : 'RIVAL';
    const list = [['p1', S.mode === 'versus' ? 'JOGADOR 1' : 'LUTADOR'], ['p2', second]];
    if (S.mode === 'cpu') list.push(['ai', 'NÍVEL']);
    list.push(['stage', 'ARENA']);
    return list;
  },

  draw(S, ctx) {
    const D = Display, K = UI.K, U = UI.U || K, L = S.layout(), N = NEO.C;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const curI = S.curIndex(), curC = curI < ROSTER_ORDER.length ? CHARS[ROSTER_ORDER[curI]] : null;
    MenuFX.backdrop(ctx, D, { accent: curC ? curC.look.accent : N.cinnabar, emberAlpha: 0.3, hills: false });
    this.header(S, ctx, D, L, U);
    this.hero(S, ctx, L.preview, U);
    this.info(S, ctx, L.info, U);
    const st = S.syncScroll(L.cards, 0);
    this.tabs(S, ctx, L.tabs, st, U);
    this.cards(S, ctx, L.cards, st, U);
    if (S.aiMenu) this.ai(S, ctx);
    const touchHint = S.aiMenu ? 'toque no nível para escolher' : 'toque num mestre; toque de novo para escolher';
    const pairs = S.aiMenu
      ? [{ key: '←→↑↓', label: 'Nível' }, { key: '↑', label: 'Estilo' }, { key: 'Enter', pad: 'A', ps: '✕', label: 'Confirmar' }, { key: 'Esc', pad: 'B', ps: '○', label: 'Voltar' }]
      : [{ key: '←→↑↓', label: 'Mestre' }, { key: 'Q  E', pad: 'LB  RB', ps: 'L1  R1', label: 'Categoria' }, { key: 'Enter', pad: 'A', ps: '✕', label: 'Escolher' }, ...(NEO.padMode() ? [] : [{ key: 'R', label: 'Aleatório' }]), { key: 'Esc', pad: 'B', ps: '○', label: 'Voltar' }];
    MenuFX.footer(ctx, D, pairs, touchHint);
  },

  // voltar · título com o passo · confronto em duas fichas
  header(S, ctx, D, L, U) {
    const N = NEO.C, P = D.portrait, h = P ? 28 * U : Math.max(28, 40 * UI.K), y = L.title.y - h / 2;
    const bw = UI.back(ctx, L.preview.x, y, h, () => { if (S.aiMenu) S.aiMenu.o.back(); else S.back(); });
    const steps = this.steps(S), cur = Math.max(0, steps.findIndex(([id]) => id === S.step));
    const ts = P ? 21 * U : L.title.s * 0.9, tx = L.preview.x + bw + (P ? 14 * U : 26 * UI.K);
    const title = this.sentence(S.title());
    const tw = NEO.measure(ctx, title, ts, 'song', '900');
    NEO.text(ctx, title, tx, L.title.y, ts, N.ink, { fam: 'song', weight: '900', maxW: P ? D.W - tx - 12 * U : D.W * 0.42 });
    const kick = `PASSO ${cur + 1} DE ${steps.length} · ${steps[cur][1]}`;
    if (P) NEO.text(ctx, kick, tx, L.title.y + ts * 0.95, 11.5 * U, N.cinnabar, { fam: 'cond', weight: '800', track: 0.14 });
    else NEO.text(ctx, kick, tx + Math.min(tw, D.W * 0.42) + 18 * UI.K, L.title.y + ts * 0.12, ts * 0.42, N.cinnabar, { fam: 'cond', weight: '800', track: 0.16 });
    if (!P) this.matchup(S, ctx, D, L);
  },

  matchup(S, ctx, D, L) {
    const N = NEO.C, K = UI.K, h = Math.max(26, 38 * K), fs = h * 0.5, y = L.title.y - h / 2;
    const idOf = slot => S.pick[slot] || (S.slot() === slot && S.curIndex() < ROSTER_ORDER.length ? ROSTER_ORDER[S.curIndex()] : null);
    const tag2 = S.mode === 'cpu' ? 'CPU' : S.mode === 'training' ? 'BONECO' : 'J2';
    const chip = (slot, right) => {
      const id = idOf(slot), C = id ? CHARS[id] : null;
      const label = C ? C.short : (S.slot() === slot ? 'ALEATÓRIO' : `${slot ? tag2 : 'J1'} · ?`);
      const w = NEO.measure(ctx, label, fs, 'cond', '800', 0.06) + h * (C ? 1.5 : 0.8);
      const x = right - w, done = !!S.pick[slot];
      if (done) { ctx.fillStyle = N.ink; ctx.fillRect(x, y, w, h); } else { ctx.strokeStyle = N.ink; ctx.lineWidth = Math.max(1.5, 2 * K); ctx.strokeRect(x, y, w, h); }
      if (C) NEO.text(ctx, C.glyph, x + h * 0.52, y + h * 0.55, h * 0.62, done ? N.onInk : N.ink, { fam: 'brush', align: 'center' });
      NEO.text(ctx, label, x + (C ? h * 1.05 : h * 0.4), y + h * 0.55, fs, done ? N.onInk : N.ink, { fam: 'cond', weight: '800', track: 0.06 });
      return w;
    };
    const right = L.info.x + L.info.w;
    const w2 = chip(1, right);
    NEO.text(ctx, '×', right - w2 - h * 0.45, y + h * 0.52, h * 0.7, N.cinnabar, { fam: 'cond', weight: '800', align: 'center' });
    chip(0, right - w2 - h * 0.9);
  },

  // palco: aguada na cor do mestre, sol de cinábrio, glifo enorme em pincel, o boneco grande e o nome
  hero(S, ctx, R, U) {
    const N = NEO.C, P = Display.portrait, i = S.curIndex(), C = i < ROSTER_ORDER.length ? CHARS[ROSTER_ORDER[i]] : null;
    const accent = C ? C.look.accent || N.cinnabar : N.cinnabar;
    ctx.save();
    ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
    const cx = R.x + R.w * (P ? 0.62 : 0.5), cy = R.y + R.h * (P ? 0.46 : 0.4), rad = Math.max(R.w, R.h) * 0.55;
    const wash = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    wash.addColorStop(0, hexA(accent, 0.24)); wash.addColorStop(1, hexA(accent, 0));
    ctx.fillStyle = wash; ctx.fillRect(R.x, R.y, R.w, R.h);
    ctx.globalAlpha = 0.13; ctx.fillStyle = N.cinnabar;
    ctx.beginPath(); ctx.arc(cx + R.w * 0.08, R.y + R.h * (P ? 0.36 : 0.3), Math.min(R.w, R.h) * (P ? 0.3 : 0.26), 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.1;
    NEO.text(ctx, C ? C.glyph : '?', R.x + R.w * (P ? 0.8 : 0.72), R.y + R.h * (P ? 0.5 : 0.42), P ? R.h * 0.95 : R.w * 0.95, N.ink, { fam: 'brush', align: 'center' });
    ctx.restore();
    const feet = R.y + R.h * (P ? 0.9 : 0.77);
    NEO.brush(ctx, R.x + R.w * 0.04, feet - 4 * U, R.w * 0.92, Math.max(5, 9 * U), 'rgba(21,18,15,0.55)', { seed: 23, tail: 0.75, bands: 4 });
    if (SelectHero.puppet && C) {
      const k = (R.h * (P ? 0.66 : 0.6)) / 230;
      SelectHero.puppet.draw(ctx, R.x + R.w * (P ? 0.6 : 0.48), feet, k, S.t);
    } else NEO.seal(ctx, R.x + R.w * 0.5, R.y + R.h * 0.42, Math.min(R.w, R.h) * 0.34, '?', { rot: -0.05 });
    // demonstração em curso: nome do golpe e comando
    const cap = SelectHero.cap;
    if (cap) {
      const fs = P ? 12 * U : Math.max(13, 20 * UI.K), h = fs * 1.7, a = clamp(SelectHero.capT / 0.15, 0, 1);
      const cw = NEO.measure(ctx, cap.how, fs, 'cond', '800', 0.06) + fs * 1.2, nw = NEO.measure(ctx, cap.name, fs, 'cond', '800', 0.03) + fs * 1.2;
      const y = P ? R.y + R.h - h - 4 * U : feet + 14 * U;
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = N.cinnabar; ctx.fillRect(R.x, y, cw, h);
      NEO.text(ctx, cap.how, R.x + cw / 2, y + h * 0.54, fs, N.paperHi, { fam: 'cond', weight: '800', align: 'center', track: 0.06 });
      ctx.fillStyle = N.ink; ctx.fillRect(R.x + cw, y, Math.min(nw, R.w - cw), h);
      NEO.text(ctx, cap.name, R.x + cw + fs * 0.6, y + h * 0.54, fs, N.onInk, { fam: 'cond', weight: '800', track: 0.03, maxW: R.w - cw - fs });
      ctx.restore();
    }
    // nome grande, estilo e selo do motor
    const plan = C && AI_DATA[C.id] && PLAN_LABEL[AI_DATA[C.id].plan];
    const tag = C ? (plan || 'MESTRE') : 'O DESTINO SORTEIA';
    const ns = P ? 22 * U : Math.min(R.w * 0.105, 56 * UI.K), ts = P ? 11.5 * U : Math.max(13, 19 * UI.K);
    const ny = P ? R.y + ns * 1.55 : R.y + R.h - ns * 0.62;
    NEO.text(ctx, tag, R.x + (P ? 10 * U : 0), ny - ns * 0.92, ts, N.cinnabar, { fam: 'cond', weight: '800', track: 0.16 });
    NEO.text(ctx, C ? C.name : 'Escolha aleatória', R.x + (P ? 10 * U : 0), ny, ns, N.ink, { fam: 'song', weight: '900', maxW: R.w - (P ? 20 * U : 0) });
    if (!P) NEO.brush(ctx, R.x, ny + ns * 0.42, Math.min(R.w * 0.8, NEO.measure(ctx, C ? C.name : 'Escolha aleatória', ns, 'song', '900')), Math.max(3, ns * 0.12), accent, { seed: 31 });
    if (C && C.engine >= 2) {
      const e = engineSeal(C), eh = P ? 18 * U : Math.max(18, 26 * UI.K), ew = eh * 3.9;
      UI.pill(ctx, `MOTOR ${e.label}`, R.x + R.w - ew, R.y + (P ? 6 * U : 0), eh, N.ink, e.color, { w: ew, weight: '800', fontK: 0.56 });
    }
    UI.hit(R.x, R.y, R.w, R.h, () => { if (!S.aiMenu) { SelectHero.wait = 0; Sound.sfx('uiMove', 0.6); } });
  },

  // dossiê: selo-glifo, nome, estilo, 3 linhas de descrição, atributos numerados, especiais e "Escolher"
  info(S, ctx, R, U) {
    const N = NEO.C, P = Display.portrait, i = S.curIndex(), rand = i >= ROSTER_ORDER.length;
    const C = rand ? null : CHARS[ROSTER_ORDER[i]];
    NEO.brushV(ctx, R.x, R.y + R.h * 0.02, Math.max(3, 4 * U), R.h * 0.94, N.ink, 12);
    const pad = P ? 14 * U : Math.max(14 * U, R.w * 0.035), x = R.x + pad, w = R.w - pad * 1.3;
    const ks = P ? 11.5 * U : Math.max(13, 18 * UI.K);
    NEO.text(ctx, 'DOSSIÊ', x, R.y + ks * 0.7, ks, N.inkMid, { fam: 'cond', weight: '800', track: 0.22 });
    let y = R.y + ks * 1.9;
    const dfs = P ? 12.5 * U : Math.max(13, Math.min(R.w / 30, R.h * 0.047));
    ctx.font = NEO.font('body', '500', dfs);
    const desc = C ? C.desc : `Deixa o destino sortear qualquer um dos ${ROSTER_ORDER.length} mestres na arena.`;
    for (const line of NEO.clampLines(ctx, desc, w, 3)) { NEO.text(ctx, line, x, y + dfs * 0.5, dfs, N.ink2, { fam: 'body', weight: '500' }); y += dfs * 1.32; }
    const btnH = P ? 30 * U : Math.max(28, Math.min(R.h * 0.1, 42 * U));
    if (C) {
      y += dfs * 1.05;
      const bars = rosterBars()[C.id];
      if (bars) {
        const labels = [['VIDA', bars.hp], ['FORÇA', bars.power], ['VELOCIDADE', bars.speed], ['MOBILIDADE', bars.mobility]];
        const gx = pad * 1.2, bw = (w - gx) / 2, bfs = P ? 11 * U : Math.max(12, dfs * 0.86), bh = Math.max(5, bfs * 0.5), rowStep = bfs * 2.35;
        labels.forEach(([lab, v], k) => {
          const bx = x + (k % 2) * (bw + gx), by = y + (k >> 1) * rowStep;
          NEO.text(ctx, lab, bx, by, bfs, N.ink, { fam: 'cond', weight: '800', track: 0.12 });
          NEO.text(ctx, String(Math.round(v * 100)), bx + bw, by, bfs, N.ink, { fam: 'cond', weight: '800', align: 'right' });
          NEO.meter(ctx, bx, by + bfs * 0.62, bw, bh, v, N.ink, 'rgba(21,18,15,0.13)', 60 + k);
        });
        y += 2 * rowStep + bfs * 0.3;
      }
      const specs = ['SN', 'SF', 'SD', 'SU', 'SB', 'X'].filter(s => C.moves[s]);
      const remH = R.y + R.h - btnH - 10 * U - y;
      const cellH = Math.min(P ? 24 * U : 36 * U, remH / Math.ceil(specs.length / 2));
      if (specs.length && cellH > 12 * U) {
        const cellW = (w - pad) / 2, sfs = Math.min(cellH * 0.58, P ? 12.5 * U : 20 * U);
        specs.forEach((s, idx) => {
          const cx = x + (idx % 2) * (cellW + pad), cy = y + (idx >> 1) * cellH + cellH * 0.5, sup = s === 'X', ph = cellH * 0.74;
          const pw = UI.pill(ctx, SHORT_SPEC_CMD[s] || s, cx, cy - ph / 2, ph, sup ? N.cinnabar : 'rgba(0,0,0,0)', sup ? N.paperHi : N.ink, { fontK: 0.6, padX: ph * 0.32, border: sup ? null : N.ink, w: Math.max(ph * 2.6, NEO.measure(ctx, SHORT_SPEC_CMD[s] || s, ph * 0.6, 'cond', '700', 0.04) + ph * 0.64) });
          NEO.text(ctx, C.moves[s].name, cx + pw + 6 * U, cy, sfs, sup ? N.cinnabar : N.ink2, { fam: 'body', weight: '600', maxW: Math.max(24, cellW - pw - 8 * U) });
        });
      }
    }
    // botão de escolher com a tecla desenhada
    const label = 'ESCOLHER', kl = NEO.keyLabel({ key: 'Enter', pad: 'A', ps: '✕' });
    const bw = NEO.measure(ctx, label, btnH * 0.5, 'cond', '800', 0.1) + NEO.measure(ctx, kl, btnH * 0.4, 'cond', '700') + btnH * 1.7;
    const bx = R.x + R.w - bw, by = R.y + R.h - btnH, hov = UI.over(bx, by, bw, btnH);
    ctx.fillStyle = hov ? N.cinnabarHi : N.cinnabar; ctx.fillRect(bx, by, bw, btnH);
    const kw = NEO.key(ctx, kl, bx + btnH * 0.3, by + btnH * 0.2, btnH * 0.6, { bg: N.paperHi, fg: N.cinnabar });
    NEO.text(ctx, label, bx + btnH * 0.5 + kw, by + btnH * 0.55, btnH * 0.5, N.paperHi, { fam: 'cond', weight: '800', track: 0.1 });
    UI.hit(bx, by, bw, btnH, () => { if (!S.aiMenu) S.confirm(); });
  },

  // abas: [Q] TODOS 54 · MONGES 9 · … [E]; no retrato a faixa rola para manter a aba ativa à vista
  tabs(S, ctx, R, st, U) {
    const N = NEO.C, P = Display.portrait, tabs = st.tabs, fs = Math.min(R.h * 0.5, P ? 12.5 * U : 22 * U);
    const keyH = R.h * 0.7, padX = fs * 0.55, gap = P ? 2 * U : 4 * U;
    const showKeys = !(typeof Touch !== 'undefined' && Touch.isTouchDevice());
    const kq = NEO.keyLabel({ key: 'Q', pad: 'LB', ps: 'L1' }), ke = NEO.keyLabel({ key: 'E', pad: 'RB', ps: 'R1' });
    const kw = showKeys ? Math.max(keyH * 1.05, NEO.measure(ctx, kq, keyH * 0.62, 'cond', '700') + keyH * 0.62) : 0;
    const count = t => (t.all ? t.indices.length - 1 : t.indices.length);
    const inner = R.w - (showKeys ? (kw + 10 * U) * 2 : 0);
    const measureAll = lab => tabs.map(t => NEO.measure(ctx, lab(t), fs, 'cond', '800', 0.08) + NEO.measure(ctx, String(count(t)), fs * 0.68, 'cond', '700') + padX * 2.3);
    // rótulo longo quando cabe; senão o curto (OCEANO em vez de OCEAN DAWN) antes de espremer
    let label = t => (P ? t.short : t.label), widths = measureAll(label);
    if (!P && widths.reduce((a, b) => a + b, 0) + gap * (tabs.length - 1) > inner) { label = t => t.short; widths = measureAll(label); }
    let total = widths.reduce((a, b) => a + b, 0) + gap * (tabs.length - 1);
    // sem espremer: se não couber, a faixa rola para manter a aba ativa no meio (letra legível)
    const squeeze = 1;
    const x0 = R.x + (showKeys ? kw + 10 * U : 0);
    const activeIx = Math.max(0, tabs.indexOf(st.active));
    let off = 0;
    if (total > inner) {
      const before = widths.slice(0, activeIx).reduce((a, b) => a + b + gap, 0);
      off = clamp(before + widths[activeIx] / 2 - inner / 2, 0, total - inner);
    } else off = -(inner - total) / 2;
    if (showKeys) {
      NEO.key(ctx, kq, R.x, R.y + (R.h - keyH) / 2, keyH);
      NEO.key(ctx, ke, R.x + R.w - kw, R.y + (R.h - keyH) / 2, keyH);
      UI.hit(R.x, R.y, kw, R.h, () => { if (!S.aiMenu) S.cycleTab(-1); });
      UI.hit(R.x + R.w - kw, R.y, kw, R.h, () => { if (!S.aiMenu) S.cycleTab(1); });
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(x0 - 2, R.y - 4, inner + 4, R.h + 8); ctx.clip();
    let x = x0 - off;
    tabs.forEach((t, idx) => {
      const w = widths[idx] * squeeze, on = t === st.active;
      if (on) NEO.brush(ctx, x - fs * 0.1, R.y, w + fs * 0.5, R.h, N.cinnabar, { seed: 50 + idx, tail: (w + fs * 0.1) / (w + fs * 0.5), wobble: 0.05, bands: 4 });
      const lw = NEO.measure(ctx, label(t), fs * squeeze, 'cond', '800', 0.08);
      NEO.text(ctx, label(t), x + padX * squeeze, R.y + R.h * 0.55, fs * squeeze, on ? N.paperHi : N.ink, { fam: 'cond', weight: '800', track: 0.08 });
      NEO.text(ctx, String(count(t)), x + padX * squeeze + lw + fs * 0.25, R.y + R.h * 0.42, fs * 0.68 * squeeze, on ? N.paperHi : N.inkSoft, { fam: 'cond', weight: '700' });
      if (!on) { ctx.fillStyle = t.accent; ctx.fillRect(x + padX * squeeze, R.y + R.h - Math.max(2, 3 * U), lw * 0.4, Math.max(2, 3 * U)); }
      const hx = Math.max(x, x0), hw = Math.min(x + w, x0 + inner) - hx;
      if (hw > 4) UI.hit(hx, R.y, hw, R.h, () => { if (!S.aiMenu) S.setTab(t.id); });
      x += w + gap;
    });
    // esmaecimento nas bordas quando há abas fora da faixa
    if (total > inner) {
      const fw = Math.min(inner * 0.08, 40 * U);
      for (const [ex, dir] of [[x0, 1], [x0 + inner, -1]]) {
        const g = ctx.createLinearGradient(ex, 0, ex + dir * fw, 0);
        g.addColorStop(0, 'rgba(236,227,207,0.95)'); g.addColorStop(1, 'rgba(236,227,207,0)');
        ctx.fillStyle = g; ctx.fillRect(dir > 0 ? ex - 2 : ex - fw, R.y - 4, fw + 2, R.h + 8);
      }
    }
    ctx.restore();
  },

  cards(S, ctx, R, st, U) {
    const list = st.list, m = list.length, vCols = st.vCols, vRows = st.vRows, totalRows = st.totalRows;
    const gap = Math.max(5 * U, R.w * 0.007), hasScroll = totalRows > vRows;
    const railW = hasScroll ? Math.max(14 * U, R.w * 0.016) : 0;
    const gridW = R.w - (hasScroll ? railW + gap : 0);
    const cw = (gridW - gap * (vCols - 1)) / vCols, ch = (R.h - gap * (vRows - 1)) / vRows;
    ctx.save();
    ctx.beginPath(); ctx.rect(R.x - 3 * U, R.y - 8 * U, gridW + 6 * U, R.h + 12 * U); ctx.clip();
    const rMin = Math.max(0, Math.floor(S.scrollRow) - 1), rMax = Math.min(totalRows - 1, Math.ceil(S.scrollRow + vRows));
    for (let row = rMin; row <= rMax; row++) {
      const rowStart = row * vCols, rowN = Math.min(vCols, m - rowStart);
      const offX = totalRows === 1 ? (vCols - rowN) * (cw + gap) / 2 : 0;
      const y0 = R.y + (row - S.scrollRow) * (ch + gap);
      for (let col = 0; col < rowN; col++) this.card(S, ctx, R, list[rowStart + col], R.x + offX + col * (cw + gap), y0, cw, ch, U);
    }
    ctx.restore();
    if (hasScroll) this.rail(S, ctx, R.x + gridW + gap, R.y, railW, R.h, st, U);
  },

  // ficha de nome: glifo em pincel + nome; foco em cinábrio, J1 travado em jade; no retrato o glifo vai em cima
  card(S, ctx, R, realIdx, x, y0, cw, ch, U) {
    const N = NEO.C, P = Display.portrait, sel = realIdx === S.curIndex(), s = S.slot();
    const id = realIdx < ROSTER_ORDER.length ? ROSTER_ORDER[realIdx] : null, C = id ? CHARS[id] : null;
    const locked = s === 1 && S.pick[0] && id === S.pick[0];
    const y = y0 - (sel ? Math.min(3 * U, ch * 0.08) : 0);
    const fill = sel ? N.cinnabar : locked ? N.jade : 'rgba(245,238,221,0.92)', fg = sel || locked ? N.paperHi : N.ink;
    if (sel) { ctx.fillStyle = 'rgba(21,18,15,0.25)'; ctx.fillRect(x + 2 * U, y + 3 * U, cw, ch); }
    ctx.fillStyle = fill; ctx.fillRect(x, y, cw, ch);
    if (!sel && !locked) {
      ctx.strokeStyle = 'rgba(21,18,15,0.26)'; ctx.lineWidth = Math.max(1, U); ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
      ctx.fillStyle = C ? C.look.accent || N.gold : N.cinnabar; ctx.fillRect(x, y, Math.max(3, 3.5 * U), ch);
    }
    const label = C ? C.short : 'ALEATÓRIO', glyph = C ? C.glyph : '?';
    if (P) {
      if (!drawSelectPortrait(ctx, C, x + cw / 2, y + ch * 0.38, Math.min(ch * 0.68, cw * 0.75))) {
        NEO.text(ctx, glyph, x + cw / 2, y + ch * 0.4, ch * 0.44, fg, { fam: 'brush', align: 'center' });
      }
      NEO.text(ctx, label, x + cw / 2, y + ch * 0.8, Math.min(ch * 0.2, 12 * U), fg, { fam: 'cond', weight: '800', align: 'center', track: 0.03, maxW: cw - 6 * U });
    } else {
      const gs = ch * 0.66, tag = locked ? 'J1' : sel ? (s === 0 ? 'J1' : S.mode === 'cpu' ? 'CPU' : S.mode === 'training' ? 'BONECO' : 'J2') : '';
      const tw = tag && cw > ch * 4.4 ? NEO.measure(ctx, tag, ch * 0.36, 'cond', '800', 0.06) + ch * 0.3 : 0;
      if (!drawSelectPortrait(ctx, C, x + ch * 0.52, y + ch * 0.5, ch * 0.81)) {
        NEO.text(ctx, glyph, x + ch * 0.52, y + ch * 0.55, gs, fg, { fam: 'brush', align: 'center' });
      }
      NEO.text(ctx, label, x + ch * 0.98, y + ch * 0.55, Math.min(ch * 0.56, 23 * U), fg, { fam: 'cond', weight: '800', track: 0.03, maxW: cw - ch * 1.1 - tw });
      if (tw) NEO.text(ctx, tag, x + cw - ch * 0.18, y + ch * 0.55, ch * 0.36, sel ? 'rgba(245,238,221,0.8)' : N.paperHi, { fam: 'cond', weight: '800', align: 'right', track: 0.06 });
    }
    if (y + ch > R.y + 2 && y < R.y + R.h - 2) {
      const hitY = Math.max(R.y, y), hitH = Math.min(R.y + R.h, y + ch) - hitY;
      UI.hover(x, hitY, cw, hitH, () => { if (!S.aiMenu && S.curIndex() !== realIdx) { S.cursor[S.slot()] = realIdx; S.lastCur = realIdx; Sound.sfx('uiMove', 0.4); } });
      UI.hit(x, hitY, cw, hitH, () => {
        if (S.aiMenu) return;
        if (S.curIndex() === realIdx) S.confirm(); else { S.cursor[S.slot()] = realIdx; Sound.sfx('uiMove', 1); }
      });
    }
  },

  rail(S, ctx, x, y, w, h, st, U) {
    const N = NEO.C, btnH = Math.min(w * 1.3, h * 0.2);
    UI.button(ctx, '▲', x, y, w, btnH, N.ink, () => { if (!S.aiMenu) S.moveGrid(0, -1, S.layout().cards); }, { size: 0.46 });
    UI.button(ctx, '▼', x, y + h - btnH, w, btnH, N.ink, () => { if (!S.aiMenu) S.moveGrid(0, 1, S.layout().cards); }, { size: 0.46 });
    const trackY = y + btnH + 4 * U, trackH = Math.max(12, h - btnH * 2 - 8 * U);
    ctx.fillStyle = 'rgba(21,18,15,0.16)'; ctx.fillRect(x + w * 0.42, trackY, w * 0.16, trackH);
    const thumbH = Math.max(14 * U, trackH * (st.vRows / st.totalRows)), ratio = st.maxRow > 0 ? clamp(S.scrollRow / st.maxRow, 0, 1) : 0;
    ctx.fillStyle = N.cinnabar; ctx.fillRect(x + w * 0.25, trackY + (trackH - thumbH) * ratio, w * 0.5, thumbH);
  },

  // painel do nível da CPU por cima da seleção, numa folha de papel
  ai(S, ctx) {
    const D = Display, K = UI.K, U = UI.U || K, N = NEO.C;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(236,227,207,0.88)';
    ctx.fillRect(0, 0, D.W, D.H);
    const ty = D.portrait ? D.H * 0.09 : D.H * 0.12, ts = D.portrait ? D.W / 13 : Math.min(64 * K, D.H * 0.085);
    UI.title(ctx, 'Nível e estilo da CPU', D.W / 2, ty, ts);
    const rival = S.pick[1] && CHARS[S.pick[1]];
    if (rival) NEO.text(ctx, `RIVAL: ${rival.name.toUpperCase()}`, D.W / 2, ty + ts * 0.95, Math.max(12, ts * 0.3), N.cinnabar, { fam: 'cond', weight: '800', align: 'center', track: 0.16 });
    S.aiMenu.drawPanel(ctx, D, K);
  },
};
