// Seleção de lutadores (Menu 4.5 — Edição Crisol: abas de capítulos, grade espaçosa com rolagem
// suave para 50+ cartões, dossiê completo e prévia viva) e seleção de cenário com Palco Vivo.
'use strict';

const HOME_STAGE = { ice: 'temple', storm: 'storm', reaper: 'lava', lava: 'lava', ninja: 'storm', monk: 'temple', wind: 'temple', nevoa: 'temple', exorcist: 'temple', infernal: 'lava', capoeira: 'temple', ronin: 'storm', puppeteer: 'temple', chrono: 'temple', hex: 'storm', gate: 'temple', hood: 'temple', crown: 'abismo', constantino: 'beco', destiny: 'necropole', tide: 'storm', dream: 'abismo', spark: 'storm', ink: 'temple', zui: 'temple', jian: 'temple', huli: 'temple', smeu: 'temple', shen: 'temple', edict: 'temple', holy: 'acrecao', pulsar: 'acrecao', nauta: 'lunar', astra: 'lunar', peri: 'acrecao', alga: 'recife', koi: 'quebramar', crab: 'recife', ipu: 'quebramar', levi: 'conves', pirra: 'lava', vitra: 'abismo', merc: 'necropole', kane: 'temple', pavio: 'beco', sanctum: 'santuario', magnus: 'beco', dormam: 'abismo', samael: 'lux', decker: 'lux' };
const PLAN_LABEL = { zoner: 'CONTROLA O ESPAÇO', poke: 'ALCANCE & PRECISÃO', rush: 'PRESSÃO & COMBOS', grappler: 'AGARRÕES & ARMADURA' };
const AI_INFO = {
  aggressive: 'parte para cima, encadeia combos e usa o supremo cedo',
  defensive: 'bloqueia, apara no tempo certo e pune cada erro',
  chaotic: 'imprevisível: pula, provoca, arrisca e muda de plano',
};
const CHAPTER_SPEC = [
  { id: 'all', label: 'TODOS', short: 'TODOS', accent: '#f2b84b', all: true },
  { id: 'monges', label: 'MONGES', short: 'MONGES', accent: '#e8c27a', ids: ['wind', 'monk', 'ice', 'nevoa', 'exorcist'] },
  { id: 'marciais', label: 'MARCIAIS', short: 'MARCIAIS', accent: '#d42a3a', ids: ['storm', 'lava', 'ninja', 'ronin', 'capoeira', 'spark', 'shen', 'zui'] },
  { id: 'arcanos', label: 'ARCANOS', short: 'ARCANOS', accent: '#8f6bff', ids: ['hex', 'gate', 'chrono', 'puppeteer', 'edict', 'hood', 'ink', 'jian'] },
  { id: 'sombras', label: 'SOMBRAS', short: 'SOMBRAS', accent: '#7a1f3a', ids: ['reaper', 'infernal', 'dream', 'smeu'] },
  { id: 'mergies', label: 'MERGIES', short: 'MERGIES', accent: '#c94dff', ids: ['destiny', 'crown', 'constantino', 'sanctum', 'magnus', 'dormam', 'samael', 'decker'] },
  { id: 'lendas', label: 'LENDAS', short: 'LENDAS', accent: '#3fb58a', ids: ['tide', 'huli'] },
  { id: 'crisol', label: 'CRISOL', short: 'CRISOL', accent: '#ff6229', ids: ['pirra', 'vitra', 'merc', 'kane', 'pavio'] },
  { id: 'ocean', label: 'OCEAN DAWN', short: 'OCEANO', accent: '#5fd6d0', ids: ['alga', 'koi', 'crab', 'ipu', 'levi'] },
  { id: 'cosmos', label: 'COSMOS', short: 'COSMOS', accent: '#b48cff', ids: ['holy', 'pulsar', 'nauta', 'astra', 'peri'] },
];
const EXPANSION_SET = new Set(['pirra', 'vitra', 'merc', 'kane', 'pavio', 'alga', 'koi', 'crab', 'ipu', 'levi', 'holy', 'pulsar', 'nauta', 'astra', 'peri', 'sanctum', 'magnus', 'dormam', 'samael', 'decker']);
const SHORT_SPEC_CMD = { SN: 'ESP', SF: '→ ESP', SD: '↓ ESP', SU: '↑ ESP', SB: '← ESP', X: 'SUPREMO' };
const RANDOM_CARD = ROSTER_ORDER.length;

class Puppet {
  constructor(id, slot, face = 1) {
    this.F = { char: id, slot, x: 0, y: 0, vx: 0, vy: 0, face, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
    this.view = makeFighterView(this.F, slot);
  }
  play(anim) { const F = this.F; if (CHARS[F.char].anims[anim]) { F.anim = anim; F.af = 0; F.aseq++; } }
  step() {
    const F = this.F;
    if (F.anim !== 'idle') { F.af++; const A = CHARS[F.char].anims[F.anim]; if (!A || (!A.loop && F.af >= A.len + 40)) { F.anim = 'idle'; F.af = 0; F.aseq++; } }
    this.view.step(F, false);
  }
  draw(ctx, x, y, k, t) {
    const S = this.view.S;
    ctx.setTransform(k, 0, 0, k, x, y); drawShadow(ctx, S);
    drawFighter(ctx, this.view, S, { time: t, frame: this.view.t, alpha: 1, M: null });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}

function pickId(i) { return i >= ROSTER_ORDER.length ? ROSTER_ORDER[(Math.random() * ROSTER_ORDER.length) | 0] : ROSTER_ORDER[i]; }

let ROSTER_BARS = null, ROSTER_BARS_LEN = 0;
function rosterBars() {
  if (ROSTER_BARS && ROSTER_BARS_LEN === ROSTER_ORDER.length) return ROSTER_BARS;
  const valid = ROSTER_ORDER.filter(id => CHARS[id]), raw = {};
  for (const id of valid) {
    const C = CHARS[id], s = C.stats;
    const hits = ['H', 'HF', 'K'].map(m => C.moves[m]).filter(Boolean).flatMap(mv => mv.hits.map(h => h.dmg));
    raw[id] = {
      hp: s.hp,
      power: hits.length ? hits.reduce((a, b) => a + b, 0) / hits.length : 50,
      speed: s.walkF * 0.4 + s.run * 0.6,
      mobility: s.jumpV / 1000 + (s.maxJumps - 2) * 0.4 + s.dashV / 2000,
    };
  }
  ROSTER_BARS = {}; ROSTER_BARS_LEN = ROSTER_ORDER.length;
  for (const id of valid) {
    ROSTER_BARS[id] = {};
    for (const k of ['hp', 'power', 'speed', 'mobility']) {
      const vals = valid.map(c => raw[c][k]), lo = Math.min(...vals), hi = Math.max(...vals);
      ROSTER_BARS[id][k] = 0.22 + 0.78 * (hi > lo ? (raw[id][k] - lo) / (hi - lo) : 0.5);
    }
  }
  return ROSTER_BARS;
}

// ---------- prévia viva ----------
const Preview = {
  id: null, rect: null, list: [], idx: -1, cur: null, ki: 0, t: 0, phase: 'keys', capT: 0,

  start(id, rect) {
    this.id = id; this.rect = rect;
    startMatch({
      p1: id, p2: id === 'ninja' ? 'ice' : 'ninja', stage: HOME_STAGE[id] || 'temple',
      training: true, skipIntro: true, silent: true, record: false, keepInputMode: true, view: rect, cpu: [null, null],
    });
    G.M.opts.infiniteMeter = true;
    this.list = this.buildList(CHARS[id]);
    this.idx = -1;
    this.next();
  },

  buildList(C) {
    const has = s => !!C.moves[s], nm = s => (C.moves[s] && C.moves[s].name) || s, L = [];
    if (has('LC')) L.push({ name: `Combo fluido: ${nm('LC')}`, how: 'LEVE › LEVE › LEVE (acertando)', keys: ['L1', 'L2', 'LC'], long: true, dist: 120 });
    L.push({ name: 'Pulo da classe', how: '↑ (e ↑ de novo no ar)', keys: ['J', 'w14', 'J', 'w20'] });
    for (const s of ['LF', 'K', 'LU', 'KD', 'LB', 'KF', 'LD', 'KU', 'KB']) {
      const fin = STRING_FIN[s];
      if (has(fin) && has(STRING_NEXT[s])) L.push({ name: `Combo fluido: ${nm(fin)}`, how: moveNotation(fin), keys: [s, STRING_NEXT[s], fin], long: true, dist: 110 });
    }
    for (const s of ['HB', 'HD']) if (has(s)) L.push({ name: nm(s), how: moveNotation(s), keys: [s] });
    if (has('HU')) L.push({ name: `${nm('HU')} + perseguição`, how: '↑ + PESADO › PULAR › CHUTE', keys: ['HU', 'J', 'w6', 'JK'] });
    for (const s of ['SN', 'SF', 'SD', 'SU', 'SB']) if (has(s)) L.push({ name: nm(s), how: moveNotation(s), keys: [s] });
    for (const s of ['JSD', 'JHD', 'JS']) if (has(s)) L.push({ name: nm(s), how: moveNotation(s), keys: ['J', 'w10', s] });
    if (has('X')) L.push({ name: nm('X'), how: moveNotation('X'), keys: ['X'], long: true });
    return L;
  },

  next() {
    this.idx = (this.idx + 1) % this.list.length;
    this.cur = this.list[this.idx];
    this.ki = 0; this.t = 0; this.phase = 'keys'; this.capT = 0;
    const M = G.M, C = CHARS[this.id];
    const first = this.cur.keys.find(k => C.moves[k]);
    const grab = first && C.moves[first].hits.some(h => h.grab);
    const reach = first ? moveReach(C, first) : 200;
    const dist = this.cur.dist || (grab ? 150 : this.cur.long ? 260 : clamp(reach * 0.7 + 70, 190, 430));
    Training.reposition(M, dist, this.idx === 0);
  },

  inputs() {
    const M = G.M, A = M.fighters[0], B = M.fighters[1];
    this.t++;
    const tap = bits => [this.t % 6 < 2 ? bits : 0, 0];
    if (this.phase === 'keys') {
      const k = this.cur.keys[this.ki];
      if (k === undefined) { this.phase = 'settle'; this.t = 0; return [0, 0]; }
      if (k[0] === 'w') { if (this.t >= Number(k.slice(1))) this.advance(); return [0, 0]; }
      if (k === 'J') {
        if (this.t === 1) this.j0 = A.y < 0 ? A.jumps : 0;
        if ((A.y < 0 && A.jumps > this.j0) || this.t > 40) { this.advance(); return [0, 0]; }
        return tap(IN.JUMP);
      }
      if ((A.st === 'attack' && A.mv === k) || this.t > 50) { this.advance(); return [0, 0]; }
      return tap(slotBits(A, k));
    }
    const calm = F => ['idle', 'walk', 'block'].includes(F.st) && F.y >= 0;
    if ((calm(A) && calm(B) && !M.cine && !M.freeze && this.t > 28) || this.t > (this.cur.long ? 560 : 280)) this.next();
    return [0, 0];
  },
  advance() { this.ki++; this.t = 0; },

  update(dtMs, dtReal) {
    this.capT += dtReal;
    return runFight(dtMs, dtReal, this.rect, v => stepPresented(this.inputs(), v));
  },

  draw(ctx, alpha) {
    const R = this.rect, U = UI.U || UI.K;
    ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
    renderWorld(ctx, G, alpha, R);
    ctx.restore();
    ScreenFX.frameTick();
    ctx.strokeStyle = 'rgba(242,184,75,0.38)';
    ctx.lineWidth = Math.max(1.5, 2 * U);
    ctx.strokeRect(R.x, R.y, R.w, R.h);

    const stObj = STAGES[HOME_STAGE[this.id] || 'temple'];
    if (stObj) {
      const th = Math.max(18, Math.min(R.h * 0.085, 26 * U));
      UI.pill(ctx, `ARENA · ${stObj.name.toUpperCase()}`, R.x + 8 * U, R.y + 8 * U, th, 'rgba(10,10,16,0.78)', '#e4e2ee', { border: 'rgba(242,184,75,0.3)', fontK: 0.52 });
    }
    const cur = this.cur;
    if (!cur) return;
    const fs = Math.max(12, Math.min(R.h * 0.068, 26 * U)), barH = fs * 2.35;
    const y = R.y + R.h - barH - 6 * U, barW = Math.min(R.w - 12 * U, Math.max(R.w * 0.62, fs * 20));
    ctx.save();
    ctx.globalAlpha = clamp(this.capT / 0.2, 0, 1);
    UI.panel(ctx, R.x + 6 * U, y, barW, barH, { fill: 'rgba(11,10,17,0.88)', accent: '#ff6229', sideBar: true, border: 'rgba(242,184,75,0.35)', shadow: false });
    UI.text(ctx, cur.name.toUpperCase(), R.x + 18 * U, y + barH * 0.34, fs * 0.92, '#ffffff', { maxW: barW - 26 * U });
    UI.text(ctx, cur.how, R.x + 18 * U, y + barH * 0.74, fs * 0.64, '#ffe294', { font: FONT_UI, weight: '700', maxW: barW - 26 * U });
    ctx.restore();
  },
};

// ---------- seleção de lutadores ----------
const SelectScreen = {
  enter(o) {
    this.o = o || {}; this.mode = this.o.mode || 'cpu'; this.step = this.o.step || 'p1';
    this.pick = this.o.pick ? this.o.pick.slice() : [null, null];
    const idx = id => Math.max(0, ROSTER_ORDER.indexOf(id));
    this.cursor = [idx(this.pick[0] || Settings.data.p1), idx(this.pick[1] || Settings.data.p2)];
    this.tab = 'all'; this.scrollRow = 0; this.targetRow = 0; this.lastCur = -1;
    this.t = 0; this.alpha = 1; this.aiMenu = null; this.previewId = null;
    this.puppets = ROSTER_ORDER.map(id => new Puppet(id, 0));
    Sound.sfxMuted = true;
    if (this.step === 'ai') this.openAI();
    this.onWheel = e => { if (!this.aiMenu && e.deltaY) this.targetRow = clamp(this.targetRow + Math.sign(e.deltaY), 0, this.gridState(this.layout().cards).maxRow); };
    if (typeof addEventListener === 'function') addEventListener('wheel', this.onWheel, { passive: true });
  },
  exit() { Sound.sfxMuted = false; if (typeof removeEventListener === 'function' && this.onWheel) removeEventListener('wheel', this.onWheel); },
  slot() { return this.step === 'p2' || this.step === 'ai' ? 1 : 0; },
  curIndex() { return this.cursor[this.slot()]; },

  layout() {
    const D = Display, W = D.W, H = D.H, totalCards = Math.max(RANDOM_CARD, ROSTER_ORDER.length) + 1;
    if (D.portrait) {
      const m = W * 0.04;
      return {
        title: { x: W * 0.55, y: H * 0.036, s: W / 18.5 },
        preview: { x: m, y: H * 0.070, w: W - m * 2, h: H * 0.276 },
        info: { x: m, y: H * 0.354, w: W - m * 2, h: H * 0.304 },
        tabs: { x: m, y: H * 0.666, w: W - m * 2, h: H * 0.031 },
        cards: { x: m, y: H * 0.704, w: W - m * 2, h: H * 0.274, cols: totalCards > 24 ? Math.ceil(totalCards / 4) : totalCards > 20 ? 6 : totalCards > 16 ? 5 : 4, viewCols: 5, viewRows: 3 },
      };
    }
    const m = W * 0.03, pw = W * 0.555;
    return {
      title: { x: W / 2, y: H * 0.055, s: Math.min(H / 14.5, W / 26) },
      ...(totalCards > 16 ? {
        preview: { x: m, y: H * 0.105, w: pw, h: H * 0.512 },
        info: { x: m + pw + W * 0.018, y: H * 0.105, w: W - (m + pw + W * 0.018) - m, h: H * 0.512 },
        tabs: { x: m, y: H * 0.629, w: W - m * 2, h: H * 0.042 },
        cards: { x: m, y: H * 0.680, w: W - m * 2, h: H * 0.294, cols: Math.ceil(totalCards / 2), viewCols: 10, viewRows: 2 },
      } : {
        preview: { x: m, y: H * 0.115, w: pw, h: H * 0.56 },
        info: { x: m + pw + W * 0.018, y: H * 0.115, w: W - (m + pw + W * 0.018) - m, h: H * 0.56 },
        tabs: { x: m, y: H * 0.695, w: W - m * 2, h: H * 0.042 },
        cards: { x: m, y: H * 0.75, w: W - m * 2, h: H * 0.21, cols: totalCards, viewCols: totalCards, viewRows: 1, row: true },
      }),
    };
  },

  chapters() {
    const n = ROSTER_ORDER.length, ok = id => typeof CHARS === 'undefined' || !!CHARS[id], out = [];
    for (const spec of CHAPTER_SPEC) {
      const indices = [];
      if (spec.all) {
        for (let i = 0; i < n; i++) if (ok(ROSTER_ORDER[i])) indices.push(i);
        indices.push(n);
      } else if (spec.ids) {
        for (const id of spec.ids) { const ix = ROSTER_ORDER.indexOf(id); if (ix >= 0 && ok(id)) indices.push(ix); }
      } else if (spec.rest) {
        for (let i = 0; i < n; i++) { const id = ROSTER_ORDER[i]; if (!EXPANSION_SET.has(id) && ok(id)) indices.push(i); }
      }
      if (indices.length > 0) out.push({ ...spec, indices });
    }
    return out;
  },

  gridState(R) {
    const tabs = this.chapters();
    let active = tabs.find(t => t.id === this.tab) || tabs[0];
    const cur = this.curIndex();
    if (!active.indices.includes(cur)) { this.tab = 'all'; active = tabs[0]; }
    const vCols = Math.min(R.viewCols || (Display.portrait ? 5 : 10), Math.max(1, active.indices.length));
    const vRows = R.viewRows || (Display.portrait ? 3 : 2);
    const totalRows = Math.max(1, Math.ceil(active.indices.length / vCols));
    const maxRow = Math.max(0, totalRows - vRows);
    const pos = Math.max(0, active.indices.indexOf(cur));
    return { tabs, active, list: active.indices, vCols, vRows, totalRows, maxRow, pos, curRow: Math.floor(pos / vCols) };
  },

  syncScroll(R, dtReal, snap = false) {
    const st = this.gridState(R);
    if (this.curIndex() !== this.lastCur) {
      if (st.curRow < this.targetRow) this.targetRow = st.curRow;
      if (st.curRow >= this.targetRow + st.vRows) this.targetRow = st.curRow - st.vRows + 1;
      if (this.lastCur < 0 || snap) this.scrollRow = this.targetRow;
      this.lastCur = this.curIndex();
    }
    this.targetRow = clamp(this.targetRow, 0, st.maxRow);
    const k = snap ? 1 : 1 - Math.exp(-28 * Math.min(0.1, dtReal || 0.016));
    this.scrollRow += (this.targetRow - this.scrollRow) * k;
    if (Math.abs(this.targetRow - this.scrollRow) < 0.004) this.scrollRow = this.targetRow;
    return st;
  },

  setTab(tabId) {
    const next = this.chapters().find(t => t.id === tabId);
    if (!next) return;
    this.tab = next.id;
    if (!next.indices.includes(this.curIndex())) this.cursor[this.slot()] = next.indices[0];
    this.targetRow = 0; this.scrollRow = 0; this.lastCur = this.curIndex();
    Sound.sfx('uiMove', 1);
  },

  cycleTab(d = 1) {
    const tabs = this.chapters(), ix = Math.max(0, tabs.findIndex(t => t.id === this.tab));
    this.setTab(tabs[(ix + d + tabs.length) % tabs.length].id);
  },

  focusPreview(L) {
    while (this.puppets.length < ROSTER_ORDER.length) this.puppets.push(new Puppet(ROSTER_ORDER[this.puppets.length], 0));
    const i = this.curIndex();
    const id = i >= ROSTER_ORDER.length ? (this.previewId || ROSTER_ORDER[0]) : ROSTER_ORDER[i];
    const r = L.preview;
    const moved = !Preview.rect || Preview.rect.w !== r.w || Preview.rect.h !== r.h || Preview.rect.x !== r.x || Preview.rect.y !== r.y;
    if (id !== this.previewId || moved) { this.previewId = id; Preview.start(id, r); }
  },

  move(d) {
    const s = this.slot(), n = ROSTER_ORDER.length + 1;
    this.cursor[s] = (this.cursor[s] + d + n) % n;
    Sound.sfx('uiMove', 1);
  },

  moveGrid(dx, dy, R) {
    const st = this.gridState(R), m = st.list.length;
    if (!m) return;
    let np = st.pos;
    if (dx !== 0) np = (st.pos + dx + m) % m;
    else if (dy !== 0) {
      const col = st.pos % st.vCols, row = Math.floor(st.pos / st.vCols);
      np = Math.min(m - 1, ((row + dy + st.totalRows) % st.totalRows) * st.vCols + col);
    }
    this.cursor[this.slot()] = st.list[np];
    Sound.sfx('uiMove', 1);
  },

  confirm() {
    const s = this.slot(), id = pickId(this.cursor[s]);
    this.pick[s] = id;
    Sound.sfx('uiOk', 1);
    const p = this.puppets[ROSTER_ORDER.indexOf(id)];
    if (p) p.play('victory');
    if (s === 0) {
      Settings.data.p1 = id; this.step = 'p2';
      if (this.cursor[1] === this.cursor[0]) this.cursor[1] = (this.cursor[0] + 1) % ROSTER_ORDER.length;
      this.lastCur = -1;
    } else {
      Settings.data.p2 = id;
      if (this.mode === 'cpu') { this.step = 'ai'; this.openAI(); } else this.toStage();
    }
    Settings.save();
  },

  openAI() {
    const styles = ['aggressive', 'defensive', 'chaotic'];
    this.aiMenu = new LevelMenu(AI_LEVEL_ORDER.map(lv => ({ label: AI_LEVELS[lv].name.toUpperCase(), st: lv, action: () => { Settings.data.level = lv; Settings.save(); this.toStage(); } })), {
      back: () => { this.aiMenu = null; this.step = 'p2'; },
      styles: {
        ids: styles,
        get: () => (styles.includes(Settings.data.ai) ? Settings.data.ai : styles[0]),
        set: st => { Settings.data.ai = st; Settings.save(); },
      },
    });
    this.aiMenu.sel = Math.max(0, AI_LEVEL_ORDER.indexOf(aiLevelKey(Settings.data.level, AI_LEVEL_DEFAULT)));
  },

  toStage() { Screens.go(StageScreen, { mode: this.mode, pick: this.pick.slice(), ai: Settings.data.ai }); },

  back() {
    Sound.sfx('uiBack', 1);
    if (this.step === 'p2') { this.step = 'p1'; this.pick[0] = null; this.lastCur = -1; } else Screens.go(TitleScreen, {});
  },

  update(dtMs, dtReal, nav) {
    this.t += dtReal;
    const L = this.layout();
    this.focusPreview(L);
    this.alpha = Preview.update(dtMs, dtReal);
    ScreenFX.step(dtReal);
    for (const p of this.puppets) p.step();
    Music.update();
    if (this.aiMenu) { this.aiMenu.update(nav, dtReal); return; }
    if (nav.alt) this.cycleTab(1);
    if (nav.left) this.moveGrid(-1, 0, L.cards);
    if (nav.right) this.moveGrid(1, 0, L.cards);
    if (nav.up) this.moveGrid(0, L.cards.row ? 0 : -1, L.cards);
    if (nav.down) this.moveGrid(0, L.cards.row ? 0 : 1, L.cards);
    this.syncScroll(L.cards, dtReal);
    if (nav.ok) this.confirm();
    else if (nav.back) this.back();
  },

  title() {
    if (this.step === 'p1') return this.mode === 'versus' ? 'JOGADOR 1: ESCOLHA' : 'ESCOLHA SEU LUTADOR';
    if (this.mode === 'versus') return 'JOGADOR 2: ESCOLHA';
    if (this.mode === 'training') return 'ESCOLHA O BONECO DE TREINO';
    return 'ESCOLHA O ADVERSÁRIO';
  },

  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K, L = this.layout();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const curI = this.curIndex(), curC = curI < ROSTER_ORDER.length ? CHARS[ROSTER_ORDER[curI]] : null;
    const accent = curC ? curC.look.accent : '#ff6229';
    if (typeof MenuFX !== 'undefined') MenuFX.backdrop(ctx, D, { accent, emberAlpha: 0.45 });
    else { ctx.fillStyle = '#14141c'; ctx.fillRect(0, 0, D.W, D.H); }

    UI.title(ctx, this.title(), L.title.x, L.title.y, L.title.s, '#d42a3a');
    this.drawMatchupPill(ctx, D, L);
    Preview.draw(ctx, this.alpha);
    this.drawInfo(ctx, L.info, U);
    const st = this.syncScroll(L.cards, 0);
    if (L.tabs) this.drawTabs(ctx, L.tabs, st, U);
    this.drawCards(ctx, L.cards, st, U);

    const bs = D.portrait ? 26 * U : Math.max(26, L.title.s * 0.72);
    UI.button(ctx, '◀ VOLTAR', L.preview.x, L.title.y - bs / 2, bs * 3.8, bs, 'rgba(32,30,44,0.92)', () => { if (this.aiMenu) this.aiMenu.o.back(); else this.back(); }, { size: 0.46 });
    if (this.aiMenu) this.drawAI(ctx);
  },

  drawMatchupPill(ctx, D, L) {
    if (D.portrait) return;
    const p1Id = this.pick[0] || (this.step === 'p1' && this.curIndex() < ROSTER_ORDER.length ? ROSTER_ORDER[this.curIndex()] : null);
    const p2Id = this.pick[1] || (this.step !== 'p1' && this.curIndex() < ROSTER_ORDER.length ? ROSTER_ORDER[this.curIndex()] : null);
    const s1 = p1Id ? CHARS[p1Id].short : 'ALEATÓRIO';
    const s2 = this.step === 'p1' ? '...' : (p2Id ? CHARS[p2Id].short : 'ALEATÓRIO');
    const tag2 = this.mode === 'cpu' ? 'CPU' : this.mode === 'training' ? 'BONECO' : 'J2';
    const txt = `J1: ${s1}   ×   ${tag2}: ${s2}`, h = Math.max(24, L.title.s * 0.66);
    ctx.font = `700 ${Math.round(h * 0.46)}px ${FONT_UI}`;
    const w = Math.ceil(ctx.measureText(txt).width + h * 1.3);
    UI.pill(ctx, txt, L.info.x + L.info.w - w, L.title.y - h / 2, h, 'rgba(18,17,26,0.9)', '#ffe294', { w, border: 'rgba(242,184,75,0.35)', fontK: 0.46 });
  },

  drawInfo(ctx, R, U) {
    const i = this.curIndex(), rand = i >= ROSTER_ORDER.length;
    const C = rand ? null : CHARS[ROSTER_ORDER[i]], accent = C ? C.look.accent : '#ff6229';
    UI.panel(ctx, R.x, R.y, R.w, R.h, { accent, border: 'rgba(242,184,75,0.3)', cut: 10 * U });

    const pad = Math.max(8 * U, R.w * 0.036), portrait = Display.portrait;
    ctx.save(); ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
    ctx.globalAlpha = 0.11; ctx.font = `${Math.round(R.h * 0.56)}px ${GLYPH_FONT}`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = accent;
    ctx.fillText(C ? C.glyph : '?', R.x + R.w - pad * 0.4, R.y + pad * 0.5);
    ctx.restore();

    const btnH = portrait ? 25 * U : Math.max(26, R.h * 0.088), btnW = btnH * 3.85;
    UI.button(ctx, 'CONFIRMAR ▶', R.x + R.w - pad - btnW, R.y + pad * 0.85, btnW, btnH, accent, () => { if (!this.aiMenu) this.confirm(); }, { size: 0.44, border: '#ffe294' });

    const medS = portrait ? 32 * U : Math.min(R.h * 0.145, 52 * U);
    UI.panel(ctx, R.x + pad, R.y + pad * 0.8, medS, medS, { fill: 'rgba(8,8,14,0.85)', border: accent, cut: 5 * U, shadow: false });
    UI.text(ctx, C ? C.glyph : '?', R.x + pad + medS / 2, R.y + pad * 0.8 + medS * 0.54, medS * 0.64, accent, { align: 'center', font: GLYPH_FONT });

    const nameX = R.x + pad + medS + 8 * U, nameMaxW = Math.max(60, R.w - pad * 2 - medS - btnW - 16 * U);
    const ns = portrait ? 18.5 * U : Math.min(R.h * 0.095, 34 * U);
    UI.text(ctx, C ? C.name.toUpperCase() : 'ESCOLHA ALEATÓRIA', nameX, R.y + pad * 0.8 + medS * 0.34, ns, '#ffffff', { stroke: INK, strokeW: ns * 0.09, maxW: nameMaxW });

    if (C) {
      const plan = AI_DATA[C.id] && PLAN_LABEL[AI_DATA[C.id].plan];
      const subTag = plan ? `ESTILO: ${plan}` : `MOTOR ${Number.isInteger(C.engine) ? `${C.engine}.0` : C.engine}`;
      UI.text(ctx, subTag, nameX, R.y + pad * 0.8 + medS * 0.80, portrait ? 9.6 * U : Math.max(10.5, ns * 0.36), '#ffe294', { font: FONT_UI, weight: '800', maxW: nameMaxW });
    }

    let y = R.y + pad * 0.8 + medS + (portrait ? 7 * U : 9 * U);
    const dfs = portrait ? 10.6 * U : Math.max(11.5, Math.min(R.w / 34, R.h * 0.043));
    ctx.font = `600 ${Math.round(dfs)}px ${FONT_UI}`;
    const desc = C ? C.desc : `Deixa o destino sortear qualquer um dos ${ROSTER_ORDER.length} mestres na arena.`;
    for (const line of UI.wrap(ctx, desc, R.w - pad * 2).slice(0, 3)) {
      UI.text(ctx, line, R.x + pad, y + dfs * 0.45, dfs, '#e8e6f2', { font: FONT_UI, weight: '600', maxW: R.w - pad * 2 });
      y += dfs * 1.24;
    }
    if (!C) return;

    y += portrait ? 4 * U : 6 * U;
    const bars = rosterBars()[C.id];
    if (bars) {
      const labels = [['VIDA', bars.hp], ['FORÇA', bars.power], ['VELOCIDADE', bars.speed], ['MOBILIDADE', bars.mobility]];
      const bw = (R.w - pad * 3) / 2, bfs = portrait ? 9.2 * U : Math.max(10, dfs * 0.78);
      const bh = Math.max(4 * U, bfs * 0.56), rowStep = bfs * 1.95;
      labels.forEach(([lab, v], k) => {
        const bx = R.x + pad + (k % 2) * (bw + pad), by = y + (k >> 1) * rowStep;
        UI.text(ctx, lab, bx, by, bfs, '#c8c6d6', { font: FONT_UI, weight: '700' });
        UI.segmentedBar(ctx, bx, by + bfs * 0.58, bw, bh, v, accent, 8);
      });
      y += 2 * rowStep + (portrait ? 5 * U : 7 * U);
    }

    const specs = ['SN', 'SF', 'SD', 'SU', 'SB', 'X'].filter(s => C.moves[s]);
    const remH = R.y + R.h - y - pad * 0.55;
    if (remH < 18 * U || !specs.length) return;
    ctx.fillStyle = 'rgba(242,184,75,0.18)'; ctx.fillRect(R.x + pad, y - 2 * U, R.w - pad * 2, 1);
    const cellW = (R.w - pad * 3) / 2, cellH = Math.min(portrait ? 18 * U : 24 * U, remH / Math.ceil(specs.length / 2));
    const sfs = Math.min(cellH * 0.56, portrait ? 9.8 * U : 12.5 * U);
    specs.forEach((s, idx) => {
      const cx = R.x + pad + (idx % 2) * (cellW + pad), cy = y + (idx >> 1) * cellH + cellH * 0.54;
      const sup = s === 'X', ph = cellH * 0.76;
      const pw = UI.pill(ctx, SHORT_SPEC_CMD[s] || s, cx, cy - ph / 2, ph, sup ? 'rgba(242,184,75,0.24)' : 'rgba(34,32,48,0.92)', sup ? '#ffe294' : '#c8c6d8', {
        fontK: 0.55, padX: ph * 0.32, border: sup ? 'rgba(242,184,75,0.5)' : 'rgba(255,255,255,0.12)',
      });
      UI.text(ctx, C.moves[s].name, cx + pw + 5 * U, cy, sfs, sup ? '#ffe294' : '#f2f0fa', { font: FONT_UI, weight: '700', maxW: Math.max(24, cellW - pw - 6 * U) });
    });
  },

  drawTabs(ctx, R, st, U) {
    const tabs = st.tabs, portrait = Display.portrait, gap = portrait ? 4 * U : 6 * U;
    const hintW = !portrait && !(typeof Touch !== 'undefined' && Touch.isTouchDevice()) ? R.h * 3.1 : 0;
    const availW = R.w - (hintW ? hintW + gap : 0), cw = (availW - gap * (tabs.length - 1)) / tabs.length;
    tabs.forEach((t, idx) => {
      const x = R.x + idx * (cw + gap), on = st.active.id === t.id;
      const count = t.all ? t.indices.length - 1 : t.indices.length;
      const label = portrait ? `${t.short} ${count}` : `${t.label} (${count})`;
      ctx.save();
      UI.chamfer(ctx, x, R.y, cw, R.h, Math.min(6, R.h * 0.28));
      ctx.fillStyle = on ? t.accent : 'rgba(20,19,30,0.88)'; ctx.fill();
      ctx.strokeStyle = on ? '#ffe294' : 'rgba(255,255,255,0.13)';
      ctx.lineWidth = Math.max(1, (on ? 1.8 : 1) * U); ctx.stroke();
      UI.text(ctx, label, x + cw / 2, R.y + R.h * 0.53, Math.min(R.h * 0.46, cw * 0.15), on ? '#ffffff' : '#bdbbc9', { align: 'center', font: FONT_UI, weight: '800', maxW: cw - 6 });
      ctx.restore();
      UI.hit(x, R.y, cw, R.h, () => { if (!this.aiMenu) this.setTab(t.id); });
    });
    if (hintW) {
      const hx = R.x + R.w - hintW;
      UI.keycap(ctx, 'Tab', hx, R.y + R.h * 0.1, R.h * 0.8, { w: hintW * 0.46 });
      UI.text(ctx, 'Coleção', hx + hintW * 0.52, R.y + R.h * 0.52, R.h * 0.40, '#b8b6c8', { font: FONT_UI, weight: '700', maxW: hintW * 0.48 });
      UI.hit(hx, R.y, hintW, R.h, () => { if (!this.aiMenu) this.cycleTab(1); });
    }
  },

  drawCards(ctx, R, st, U) {
    const list = st.list, m = list.length, vCols = st.vCols, vRows = st.vRows, totalRows = st.totalRows;
    const gap = Math.max(5 * U, R.w * 0.008), hasScroll = totalRows > vRows;
    const barW = hasScroll ? Math.max(14 * U, R.w * 0.018) : 0;
    const gridW = R.w - (hasScroll ? barW + gap : 0);
    const cw = (gridW - gap * (vCols - 1)) / vCols, ch = (R.h - gap * (vRows - 1)) / vRows;

    ctx.save();
    ctx.beginPath(); ctx.rect(R.x - 3 * U, R.y - 5 * U, gridW + 6 * U, R.h + 10 * U); ctx.clip();
    const rMin = Math.max(0, Math.floor(this.scrollRow) - 1), rMax = Math.min(totalRows - 1, Math.ceil(this.scrollRow + vRows));
    for (let row = rMin; row <= rMax; row++) {
      const rowStart = row * vCols, rowN = Math.min(vCols, m - rowStart);
      const offX = totalRows === 1 ? (vCols - rowN) * (cw + gap) / 2 : 0;
      const y0 = R.y + (row - this.scrollRow) * (ch + gap);
      for (let col = 0; col < rowN; col++) {
        this.drawCardCell(ctx, R, list[rowStart + col], R.x + offX + col * (cw + gap), y0, cw, ch, U);
      }
    }
    ctx.restore();
    if (hasScroll) this.drawScrollRail(ctx, R.x + gridW + gap, R.y, barW, R.h, st, U);
  },

  drawCardCell(ctx, R, realIdx, x, y0, cw, ch, U) {
    const sel = realIdx === this.curIndex(), s = this.slot();
    const id = realIdx < ROSTER_ORDER.length ? ROSTER_ORDER[realIdx] : null, C = id ? CHARS[id] : null;
    const locked = s === 1 && this.pick[0] && id === this.pick[0];
    const y = y0 - (sel ? Math.min(4 * U, ch * 0.04) : 0), accent = C ? C.look.accent : '#ff6229';

    ctx.save();
    UI.chamfer(ctx, x, y, cw, ch, Math.min(7 * U, ch * 0.12));
    if (sel) {
      const cg = ctx.createLinearGradient(x, y, x, y + ch);
      cg.addColorStop(0, accent); cg.addColorStop(0.72, 'rgba(30,26,38,0.96)'); cg.addColorStop(1, '#100f18');
      ctx.fillStyle = cg;
    } else {
      const cg = ctx.createRadialGradient(x + cw * 0.5, y + ch * 0.48, ch * 0.06, x + cw * 0.5, y + ch * 0.48, ch * 0.68);
      cg.addColorStop(0, 'rgba(56,52,72,0.95)'); cg.addColorStop(1, 'rgba(22,21,31,0.96)');
      ctx.fillStyle = cg;
    }
    ctx.fill(); ctx.clip();

    ctx.globalAlpha = sel ? 0.30 : 0.15;
    ctx.font = `${Math.round(ch * 0.58)}px ${GLYPH_FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = sel ? '#ffffff' : accent;
    ctx.fillText(C ? C.glyph : '?', x + cw / 2, y + ch * 0.40);
    ctx.globalAlpha = 1;

    const bandH = ch * 0.22;
    if (C && this.puppets[realIdx]) {
      const pk = Math.min((ch * 0.54) / 230, (cw * 0.68) / 150);
      this.puppets[realIdx].draw(ctx, x + cw / 2, y + ch - bandH * 0.52, pk, this.t);
    } else {
      UI.text(ctx, '?', x + cw / 2, y + ch * 0.42, ch * 0.44, '#ffe294', { align: 'center', stroke: INK, strokeW: ch * 0.05 });
    }

    ctx.fillStyle = sel ? 'rgba(10,9,16,0.86)' : 'rgba(10,10,16,0.78)';
    ctx.fillRect(x, y + ch - bandH, cw, bandH);
    ctx.fillStyle = sel ? '#ffe294' : accent;
    ctx.fillRect(x, y + ch - bandH, cw, Math.max(1, 1.3 * U));
    const label = C ? C.short : 'ALEATÓRIO', ls = Math.min(bandH * 0.64, cw / (label.length * 0.52 + 1.1));
    UI.text(ctx, label, x + cw / 2, y + ch - bandH * 0.46, ls, '#ffffff', { align: 'center', maxW: cw - 6 });
    ctx.restore();

    ctx.save();
    UI.chamfer(ctx, x, y, cw, ch, Math.min(7 * U, ch * 0.12));
    ctx.lineWidth = sel ? Math.max(2, 2.6 * U) : Math.max(1, 1.1 * U);
    ctx.strokeStyle = sel ? '#ffe294' : (locked ? '#5fd6d0' : 'rgba(255,255,255,0.14)');
    ctx.stroke();
    ctx.restore();

    if (C && C.engine >= 2) {
      const bs = Math.max(9.5 * U, Math.min(ch * 0.135, cw * 0.17));
      ctx.fillStyle = C.engine === 4.5 ? '#6fd3ff' : C.engine >= 4 ? '#b48cff' : C.engine >= 3 ? '#ff6a4d' : '#ffe14d';
      ctx.fillRect(x + 3 * U, y + 3 * U, bs * 2.25, bs * 1.22);
      UI.text(ctx, Number.isInteger(C.engine) ? `${C.engine}.0` : `${C.engine}`, x + 3 * U + bs * 1.125, y + 3 * U + bs * 0.65, bs * 0.92, INK, { align: 'center' });
    }
    if (locked || sel) {
      const tag = locked ? 'J1' : (s === 0 ? 'J1' : this.mode === 'cpu' ? 'CPU' : this.mode === 'training' ? 'BONECO' : 'J2');
      const ts = Math.max(9 * U, Math.min(ch * 0.13, cw * 0.16));
      const tw = ts * (tag.length * 0.62 + 1.15), th = ts * 1.25;
      UI.pill(ctx, tag, x + cw - tw - 3 * U, y + 3 * U, th, locked && !sel ? '#1e2c3a' : '#ffe294', locked && !sel ? '#6fd3ff' : INK, { w: tw, fontK: 0.72 });
    }
    if (y + ch > R.y + 4 && y < R.y + R.h - 4) {
      const hitY = Math.max(R.y, y), hitH = Math.min(R.y + R.h, y + ch) - hitY;
      UI.hover(x, hitY, cw, hitH, () => {
        if (!this.aiMenu && this.curIndex() !== realIdx) { this.cursor[this.slot()] = realIdx; this.lastCur = realIdx; Sound.sfx('uiMove', 0.4); }
      });
      UI.hit(x, hitY, cw, hitH, () => {
        if (this.aiMenu) return;
        if (this.curIndex() === realIdx) this.confirm();
        else { this.cursor[this.slot()] = realIdx; Sound.sfx('uiMove', 1); }
      });
    }
  },

  drawScrollRail(ctx, x, y, w, h, st, U) {
    const btnH = Math.min(w * 1.2, h * 0.2);
    UI.button(ctx, '▲', x, y, w, btnH, 'rgba(28,26,40,0.92)', () => { if (!this.aiMenu) this.moveGrid(0, -1, this.layout().cards); }, { size: 0.48 });
    UI.button(ctx, '▼', x, y + h - btnH, w, btnH, 'rgba(28,26,40,0.92)', () => { if (!this.aiMenu) this.moveGrid(0, 1, this.layout().cards); }, { size: 0.48 });
    const trackY = y + btnH + 4 * U, trackH = Math.max(12, h - btnH * 2 - 8 * U);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fillRect(x + w * 0.28, trackY, w * 0.44, trackH);
    const thumbH = Math.max(14 * U, trackH * (st.vRows / st.totalRows));
    const ratio = st.maxRow > 0 ? clamp(this.scrollRow / st.maxRow, 0, 1) : 0;
    ctx.fillStyle = '#f2b84b';
    ctx.fillRect(x + w * 0.2, trackY + (trackH - thumbH) * ratio, w * 0.6, thumbH);
  },

  drawAI(ctx) {
    const D = Display, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(8,8,14,0.82)';
    ctx.fillRect(0, 0, D.W, D.H);
    UI.title(ctx, 'CPU: ESTILO E NÍVEL', D.W / 2, D.portrait ? D.H * 0.095 : D.H * 0.115, D.portrait ? D.W / 12.5 : Math.min(72 * K, D.H * 0.095), '#ff6229');
    this.aiMenu.drawPanel(ctx, D, K);
  },
};

function matchOptions(mode, p1, p2, stage, ai) {
  const lvN = aiLevelKey(Settings.data.level, AI_LEVEL_DEFAULT), lv = AI_LEVELS[lvN];
  const labels = mode === 'cpu' ? ['J1', `CPU ${lvN} ${lv.name.toUpperCase()}`] : mode === 'training' ? ['J1', 'BONECO'] : ['J1', 'J2'];
  return { p1, p2, stage, mode, labels, cpu: [null, mode === 'cpu' ? (ai || 'aggressive') : null], training: mode === 'training', skipIntro: mode === 'training' };
}

function quickPick() {
  const S = Settings.data, ok = id => (CHARS[id] ? id : null);
  return { p1: ok(S.p1) || 'ice', p2: ok(S.p2) || 'storm', stage: STAGES[S.stage] ? S.stage : 'temple' };
}
function quickFight() {
  const q = quickPick();
  Screens.go(FightScreen, matchOptions('cpu', q.p1, q.p2, q.stage, Settings.data.ai));
}

// ---------- seleção de cenário ----------
const StageScreen = {
  enter(o) {
    this.o = o; this.sel = Math.max(0, STAGE_ORDER.indexOf(Settings.data.stage));
    this.t = 0; this.lastSel = -1;
    this.pp = [new Puppet(o.pick[0], 0, 1), new Puppet(o.pick[1], 1, -1)];
  },
  update(dtMs, dtReal, nav) {
    this.t += dtReal;
    for (const p of this.pp) p.step();
    if (this.sel !== this.lastSel) { this.lastSel = this.sel; Music.start(STAGE_ORDER[this.sel]); }
    Music.update();
    StageFX.flash *= Math.exp(-6 * dtReal);
    const count = STAGE_ORDER.length;
    if (nav.left) { this.sel = (this.sel + count - 1) % count; Sound.sfx('uiMove', 1); }
    if (nav.right) { this.sel = (this.sel + 1) % count; Sound.sfx('uiMove', 1); }
    if (nav.up || nav.down) this.toggleRules();
    if (nav.ok) this.start();
    else if (nav.back) this.back();
  },
  rulesOn() { return Settings.data.stageRules !== false; },
  toggleRules() { Settings.data.stageRules = !this.rulesOn(); Settings.save(); Sound.sfx('uiMove', 1); },
  back() {
    Sound.sfx('uiBack', 1);
    const cpu = this.o.mode === 'cpu';
    Screens.go(SelectScreen, { mode: this.o.mode, step: cpu ? 'ai' : 'p2', pick: cpu ? this.o.pick.slice() : [this.o.pick[0], null] });
  },
  start() {
    Sound.sfx('uiOk', 1);
    const stage = STAGE_ORDER[this.sel];
    Settings.data.stage = stage; Settings.save();
    Screens.go(FightScreen, matchOptions(this.o.mode, this.o.pick[0], this.o.pick[1], stage, this.o.ai));
  },
  drawRulesSwitch(ctx, D, K, U) {
    const on = this.rulesOn(), h = D.portrait ? 26 * U : Math.max(26, 36 * K);
    const label = D.portrait ? `REGRAS: ${on ? 'SIM' : 'NÃO'}` : `REGRAS DE PALCO: ${on ? 'LIGADAS' : 'DESLIGADAS'}`, w = D.portrait ? h * 5.2 : h * 8.6;
    UI.button(ctx, label, D.W - w - 14 * U, 12 * U, w, h, on ? 'rgba(26,108,136,0.95)' : 'rgba(42,40,56,0.92)', () => this.toggleRules(), { size: 0.44, border: on ? '#6fd3ff' : 'rgba(255,255,255,0.2)' });
  },
  drawRuleTag(ctx, R, st, fs, sel, U) {
    const rule = st.rule && typeof STAGE_RULES !== 'undefined' ? STAGE_RULES[st.rule] : null;
    if (!rule) return;
    const on = this.rulesOn(), th = Math.max(16 * U, fs * 0.72), ty = R.y + 8 * U;
    UI.pill(ctx, `PALCO VIVO · REGRA: ${rule.name.toUpperCase()}${on ? '' : ' (DESLIGADA)'}`, R.x + 8 * U, ty, th, on ? 'rgba(22,96,124,0.94)' : 'rgba(20,20,28,0.88)', on ? '#ffffff' : '#a8a6b8', { border: on ? '#6fd3ff' : 'rgba(255,255,255,0.2)', fontK: 0.52 });
    if (sel && on && rule.desc && !Display.portrait) {
      const dfs = Math.max(11, fs * 0.40); ctx.font = `600 ${Math.round(dfs)}px ${FONT_UI}`;
      const shortDesc = rule.desc.split('.')[0] + '.';
      const maxDescW = R.w - fs * 2.3;
      const line = UI.wrap(ctx, shortDesc, maxDescW)[0], dw = Math.min(maxDescW, ctx.measureText(line).width + 20 * U), dh = dfs * 1.65;
      ctx.fillStyle = 'rgba(10,12,18,0.82)'; ctx.fillRect(R.x + 8 * U, ty + th + 4 * U, dw, dh);
      UI.text(ctx, line, R.x + 16 * U, ty + th + 4 * U + dh * 0.54, dfs, '#d8f3ff', { font: FONT_UI, weight: '600', maxW: maxDescW - 14 * U });
    }
  },

  rects() {
    const D = Display, W = D.W, H = D.H, n = STAGE_ORDER.length;
    const ids = [(this.sel + n - 1) % n, this.sel, (this.sel + 1) % n], out = [];
    if (D.portrait) {
      const m = W * 0.05, smallH = H * 0.175, bigH = H * 0.255, gap = H * 0.018;
      let y = H * 0.135;
      ids.forEach((i, k) => { const h = k === 1 ? bigH : smallH; out.push({ i, x: m, y, w: W - m * 2, h }); y += h + gap; });
    } else {
      const m = W * 0.035, gap = W * 0.018, big = W * 0.46, small = (W - m * 2 - big - gap * 2) / 2;
      let x = m;
      ids.forEach(i => {
        const w = i === this.sel ? big : small, h = i === this.sel ? H * 0.56 : H * 0.42;
        out.push({ i, x, y: H * 0.195 + (H * 0.56 - h) / 2, w, h });
        x += w + gap;
      });
    }
    return out;
  },

  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (typeof MenuFX !== 'undefined') MenuFX.backdrop(ctx, D, { emberAlpha: 0.48 });
    else { ctx.fillStyle = '#14141c'; ctx.fillRect(0, 0, D.W, D.H); }

    const titleY = D.portrait ? D.H * 0.072 : D.H * 0.082;
    const titleS = D.portrait ? D.W / 13.5 : Math.min(D.H / 13.5, D.W / 24);
    UI.title(ctx, 'ESCOLHA O CENÁRIO', D.W / 2, titleY, titleS, '#d42a3a');
    this.drawDots(ctx, D, D.portrait ? D.H * 0.112 : D.H * 0.152, U);
    this.rects().forEach(R => this.drawCard(ctx, R, R.i, U));
    this.drawVersusPlate(ctx, D, K, U);

    const bh = D.portrait ? 26 * U : Math.max(26, 36 * K);
    UI.button(ctx, '◀ VOLTAR', 14 * U, 12 * U, bh * 3.7, bh, 'rgba(32,30,44,0.92)', () => this.back(), { size: 0.46 });
    this.drawRulesSwitch(ctx, D, K, U);
    if (typeof MenuFX !== 'undefined') {
      MenuFX.footer(ctx, D, [['←→', 'Arena'], ['↑↓', 'Regras de palco'], ['Enter', 'Iniciar luta'], ['Esc', 'Voltar']], 'toque na arena central para lutar');
    }
  },

  drawDots(ctx, D, y, U) {
    const n = STAGE_ORDER.length, gap = 14 * U, label = `${this.sel + 1} / ${n}`;
    const fs = D.portrait ? 11.5 * U : Math.max(12, 16 * UI.K);
    ctx.font = `700 ${Math.round(fs)}px ${FONT_UI}`;
    const lw = ctx.measureText(label).width + 14 * U, totalW = lw + n * gap;
    let x = (D.W - totalW) / 2;
    UI.text(ctx, label, x, y, fs, '#ffe294', { font: FONT_UI, weight: '800' });
    x += lw;
    for (let i = 0; i < n; i++) {
      const cx = x + i * gap, on = i === this.sel;
      ctx.fillStyle = on ? '#ff6229' : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(cx, y, (on ? 4.5 : 2.8) * U, 0, TAU); ctx.fill();
      UI.hit(cx - 7 * U, y - 8 * U, 14 * U, 16 * U, () => { this.sel = i; Sound.sfx('uiMove', 1); });
    }
  },

  drawVersusPlate(ctx, D, K, U) {
    const o = this.o, A = CHARS[o.pick[0]], B = CHARS[o.pick[1]];
    const w = D.portrait ? D.W * 0.9 : Math.min(D.W * 0.64, 780 * K), h = D.portrait ? 48 * U : Math.max(44, 58 * K);
    const x = (D.W - w) / 2, footH = D.portrait ? 40 * U : Math.max(34, 46 * K), y = D.H - footH - h - (D.portrait ? 8 * U : 10 * K);
    UI.panel(ctx, x, y, w, h, { fill: 'rgba(14,13,22,0.92)', border: 'rgba(242,184,75,0.38)', cut: 10 * U });
    const mid = x + w / 2, cy = y + h / 2, aCol = A.look.accent || '#5fd6d0', bCol = B.look.accent || '#ff6229';
    const sideMaxW = Math.max(40, w * 0.5 - h * 1.85);
    ctx.fillStyle = aCol; ctx.fillRect(x, y + h * 0.16, 4 * U, h * 0.68);
    ctx.fillStyle = bCol; ctx.fillRect(x + w - 4 * U, y + h * 0.16, 4 * U, h * 0.68);
    UI.text(ctx, A.glyph, x + h * 0.55, cy + 1, h * 0.54, aCol, { align: 'center', font: GLYPH_FONT });
    UI.text(ctx, A.name.toUpperCase(), x + h * 1.02, cy, h * 0.38, '#ffffff', { maxW: sideMaxW });
    UI.pill(ctx, 'VS', mid - h * 0.62, y + h * 0.16, h * 0.68, '#ff6229', '#ffffff', { w: h * 1.24, border: '#ffe294', fontK: 0.58 });
    UI.text(ctx, B.name.toUpperCase(), x + w - h * 1.02, cy, h * 0.38, '#ffffff', { align: 'right', maxW: sideMaxW });
    UI.text(ctx, B.glyph, x + w - h * 0.55, cy + 1, h * 0.54, bCol, { align: 'center', font: GLYPH_FONT });
    UI.hit(x, y, w, h, () => this.start());
  },

  drawCard(ctx, R, i, U) {
    const st = STAGES[STAGE_ORDER[i]], sel = i === this.sel, s = R.h / 620;
    const cam = { x: Math.sin(this.t * 0.12 + i * 2) * 160, y: -(0.3 * R.h) / s, s, ox: 0, oy: 0, rot: 0 };
    ctx.save();
    UI.chamfer(ctx, R.x, R.y, R.w, R.h, 12 * U); ctx.clip();
    drawStageBack(ctx, st, cam, R, this.t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const fy = R.y + R.h / 2 + (0 - cam.y) * s;
    ctx.fillStyle = 'rgba(40,40,48,0.10)'; ctx.fillRect(R.x, fy + 4 * s, R.w, R.h);
    if (sel) this.pp.forEach((p, k) => p.draw(ctx, R.x + R.w * (k === 0 ? 0.32 : 0.68), fy, s, this.t));
    Weather.drawFront(ctx, st, cam, R, this.t);
    if (!sel) { ctx.fillStyle = 'rgba(10,10,16,0.52)'; ctx.fillRect(R.x, R.y, R.w, R.h); }
    const bg = ctx.createLinearGradient(0, R.y + R.h * 0.65, 0, R.y + R.h);
    bg.addColorStop(0, 'rgba(10,10,16,0)'); bg.addColorStop(1, 'rgba(10,10,16,0.86)');
    ctx.fillStyle = bg; ctx.fillRect(R.x, R.y + R.h * 0.65, R.w, R.h * 0.35);
    ctx.restore();

    ctx.save();
    UI.chamfer(ctx, R.x, R.y, R.w, R.h, 12 * U);
    ctx.lineWidth = sel ? Math.max(2.5, 3.5 * U) : Math.max(1, 1.4 * U);
    ctx.strokeStyle = sel ? '#ffe294' : 'rgba(255,255,255,0.22)';
    ctx.stroke();
    ctx.restore();

    const fs = Math.max(14 * U, Math.min(R.h * 0.105, R.w * 0.072));
    UI.stroke(ctx, R.x - 3 * U, R.y + R.h - fs * 1.65, Math.min(R.w * 0.88, fs * (st.name.length * 0.52 + 2.4)), fs * 1.4, sel ? '#d42a3a' : 'rgba(14,14,20,0.88)', 0.28);
    UI.text(ctx, st.name.toUpperCase(), R.x + fs * 0.58, R.y + R.h - fs * 0.92, fs, '#ffffff', { maxW: R.w * 0.8 });
    this.drawRuleTag(ctx, R, st, fs, sel, U);

    ctx.save();
    ctx.font = `${Math.round(fs * 1.45)}px ${GLYPH_FONT}`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillStyle = sel ? 'rgba(255,226,148,0.85)' : 'rgba(255,255,255,0.35)';
    ctx.fillText(st.glyph, R.x + R.w - fs * 0.42, R.y + fs * 0.28);
    ctx.restore();
    UI.hit(R.x, R.y, R.w, R.h, () => { if (this.sel === i) this.start(); else { this.sel = i; Sound.sfx('uiMove', 1); } });
  },
};

SCREENS.select = SelectScreen;
SCREENS.stage = StageScreen;
