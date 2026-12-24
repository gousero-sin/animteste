// Seleção de lutadores (abas de capítulos, grade com rolagem suave para 50+ cartões, dossiê e prévia viva)
// e seleção de cenário com Palco Vivo. Só a lógica: o desenho fica em neo-select.js e neo-stage.js.
'use strict';

const HOME_STAGE = { ice: 'temple', geleira: 'temple', storm: 'storm', reaper: 'lava', lava: 'lava', ninja: 'storm', monk: 'temple', monolito: 'temple', wind: 'temple', vendaval: 'temple', nevoa: 'temple', cerracao: 'temple', exorcist: 'temple', infernal: 'lava', capoeira: 'temple', ronin: 'storm', puppeteer: 'temple', chrono: 'temple', hex: 'storm', gate: 'temple', hood: 'temple', crown: 'abismo', constantino: 'beco', destiny: 'necropole', tide: 'storm', dream: 'abismo', vesper: 'abismo', spark: 'storm', ink: 'temple', zui: 'temple', jian: 'temple', huli: 'temple', yong: 'necropole', smeu: 'temple', shen: 'temple', edict: 'temple', holy: 'acrecao', pulsar: 'acrecao', nauta: 'lunar', astra: 'lunar', peri: 'acrecao', sigma: 'acrecao', alga: 'recife', koi: 'quebramar', crab: 'recife', ipu: 'quebramar', levi: 'conves', pirra: 'lava', vitra: 'abismo', merc: 'necropole', kane: 'temple', pavio: 'beco', sanctum: 'santuario', magnus: 'beco', dormam: 'abismo', samael: 'lux', decker: 'lux', flux: 'acrecao', ikra: 'lunar', ann: 'abismo', roux: 'lux', emiscero: 'storm', vivia: 'santuario', delirio: 'lunar', zebunda: 'mercado', perseguida: 'telhados', bento: 'conves', lina: 'storm', pujithy: 'bambuzal', bianlian: 'telhados', weiqi: 'temple', filo: 'mercado', sibila: 'santuario', lentera: 'telhados', samra: 'necropole', micelia: 'bambuzal' };
const PLAN_LABEL = { zoner: 'CONTROLA O ESPAÇO', poke: 'ALCANCE & PRECISÃO', rush: 'PRESSÃO & COMBOS', grappler: 'AGARRÕES & ARMADURA' };
const AI_INFO = {
  aggressive: 'parte para cima, encadeia combos e usa o supremo cedo',
  defensive: 'bloqueia, apara no tempo certo e pune cada erro',
  chaotic: 'imprevisível: pula, provoca, arrisca e muda de plano',
};
const CHAPTER_SPEC = [
  { id: 'all', label: 'TODOS', short: 'TODOS', accent: '#f2b84b', all: true },
  { id: 'monges', label: 'MONGES', short: 'MONGES', accent: '#e8c27a', ids: ['wind', 'vendaval', 'monk', 'monolito', 'ice', 'geleira', 'nevoa', 'cerracao', 'exorcist'] },
  { id: 'marciais', label: 'MARCIAIS', short: 'MARCIAIS', accent: '#d42a3a', ids: ['storm', 'lava', 'ninja', 'ronin', 'capoeira', 'spark', 'shen', 'zui', 'zebunda', 'bianlian'] },
  { id: 'arcanos', label: 'ARCANOS', short: 'ARCANOS', accent: '#8f6bff', ids: ['hex', 'gate', 'chrono', 'puppeteer', 'edict', 'hood', 'ink', 'jian', 'pujithy', 'weiqi'] },
  { id: 'sombras', label: 'SOMBRAS', short: 'SOMBRAS', accent: '#7a1f3a', ids: ['reaper', 'infernal', 'dream', 'vesper', 'smeu', 'perseguida'] },
  { id: 'mergies', label: 'MERGIES', short: 'MERGIES', accent: '#c94dff', ids: ['destiny', 'crown', 'constantino', 'sanctum', 'magnus', 'dormam', 'samael', 'decker'] },
  { id: 'lendas', label: 'LENDAS', short: 'LENDAS', accent: '#3fb58a', ids: ['tide', 'huli', 'yong', 'lina'] },
  { id: 'crisol', label: 'CRISOL', short: 'CRISOL', accent: '#ff6229', ids: ['pirra', 'vitra', 'merc', 'kane', 'pavio'] },
  { id: 'ocean', label: 'OCEAN DAWN', short: 'OCEANO', accent: '#5fd6d0', ids: ['alga', 'koi', 'crab', 'ipu', 'levi', 'bento'] },
  { id: 'cosmos', label: 'COSMOS', short: 'COSMOS', accent: '#b48cff', ids: ['holy', 'pulsar', 'nauta', 'astra', 'peri', 'sigma'] },
  { id: 'multigods', label: 'MULTIGODS', short: 'MULTIGODS', accent: '#3d8bff', ids: ['flux', 'ikra', 'ann', 'roux', 'emiscero', 'vivia', 'delirio'] },
  { id: 'fenomenos', label: 'FENÔMENOS', short: 'FENÔMENOS', accent: '#d98a3d', ids: ['filo', 'sibila', 'lentera', 'samra', 'micelia'] },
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
    const mx = typeof MatrixView !== 'undefined';   // peças 3D do lutador (máscaras, hidra), atrás e na frente do corpo
    if (mx) { MatrixView.drawPuppet(ctx, this.view, this.F, S, x, y, k, 'back'); ctx.setTransform(k, 0, 0, k, x, y); }
    drawFighter(ctx, this.view, S, { time: t, frame: this.view.t, alpha: 1, M: null });
    if (mx) MatrixView.drawPuppet(ctx, this.view, this.F, S, x, y, k, 'front');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}

// selo do motor no canto do cartão: cor por versão e rótulo "4.5" / "3.0"
function engineSeal(C) {
  return {
    color: C.engine >= 5 ? '#ffb347' : C.engine === 4.5 ? '#6fd3ff' : C.engine >= 4 ? '#b48cff' : C.engine >= 3 ? '#ff6a4d' : '#ffe14d',
    label: Number.isInteger(C.engine) ? `${C.engine}.0` : `${C.engine}`,
  };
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

// ---------- seleção de lutadores ----------
const SelectScreen = {
  enter(o) {
    this.o = o || {}; this.mode = this.o.mode || 'cpu'; this.step = this.o.step || 'p1';
    this.pick = this.o.pick ? this.o.pick.slice() : [null, null];
    const idx = id => Math.max(0, ROSTER_ORDER.indexOf(id));
    this.cursor = [idx(this.pick[0] || Settings.data.p1), idx(this.pick[1] || Settings.data.p2)];
    this.tab = 'all'; this.scrollRow = 0; this.targetRow = 0; this.lastCur = -1;
    this.t = 0; this.aiMenu = null;
    if (typeof SelectHero !== 'undefined') SelectHero.reset();
    if (typeof NeoNav !== 'undefined') NeoNav.clear();
    Sound.sfxMuted = true;
    if (this.step === 'ai') this.openAI();
    this.onWheel = e => { if (!this.aiMenu && e.deltaY) this.targetRow = clamp(this.targetRow + Math.sign(e.deltaY), 0, this.gridState(this.layout().cards).maxRow); };
    if (typeof addEventListener === 'function') addEventListener('wheel', this.onWheel, { passive: true });
  },
  exit() { Sound.sfxMuted = false; if (typeof removeEventListener === 'function' && this.onWheel) removeEventListener('wheel', this.onWheel); },
  slot() { return this.step === 'p2' || this.step === 'ai' ? 1 : 0; },
  curIndex() { return this.cursor[this.slot()]; },

  // paisagem: 'preview' é o palco do lutador em foco (coluna inteira à esquerda); à direita, dossiê, abas e
  // a lista de nomes (7 colunas × 8 linhas cabem o elenco inteiro sem rolar). Retrato: palco em cima.
  layout() {
    const D = Display, W = D.W, H = D.H, totalCards = Math.max(RANDOM_CARD, ROSTER_ORDER.length) + 1;
    if (D.portrait) {
      const m = W * 0.045;
      return {
        title: { x: W * 0.55, y: H * 0.034, s: W / 18.5 },
        preview: { x: m, y: H * 0.072, w: W - m * 2, h: H * 0.262 },
        info: { x: m, y: H * 0.344, w: W - m * 2, h: H * 0.252 },
        tabs: { x: m, y: H * 0.606, w: W - m * 2, h: H * 0.036 },
        cards: { x: m, y: H * 0.652, w: W - m * 2, h: H * 0.284, cols: totalCards > 24 ? Math.ceil(totalCards / 4) : totalCards > 20 ? 6 : totalCards > 16 ? 5 : 4, viewCols: 5, viewRows: 3 },
      };
    }
    const m = W * 0.03, hw = W * 0.37, gx = W * 0.025, rx = m + hw + gx, rw = W - rx - m;
    return {
      title: { x: W / 2, y: H * 0.062, s: Math.min(H / 15.5, W / 27) },
      preview: { x: m, y: H * 0.12, w: hw, h: H * 0.815 },
      info: { x: rx, y: H * 0.12, w: rw, h: H * 0.37 },
      tabs: { x: rx, y: H * 0.505, w: rw, h: H * 0.05 },
      cards: { x: rx, y: H * 0.57, w: rw, h: H * 0.365, cols: 7, viewCols: 7, viewRows: 8 },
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
    if (typeof SelectHero !== 'undefined') SelectHero.cheer(id);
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
    if (typeof SelectHero !== 'undefined') SelectHero.step(this, dtReal);
    Music.update();
    const extra = typeof NeoNav !== 'undefined' ? NeoNav.take() : null;
    if (this.aiMenu) { this.aiMenu.update(nav, dtReal); return; }
    if (nav.alt || (extra && extra.nextTab)) this.cycleTab(1);
    if (extra && extra.prevTab) this.cycleTab(-1);
    if (extra && extra.random) { this.cursor[this.slot()] = RANDOM_CARD; this.confirm(); return; }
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

  draw(ctx) { SelectNeo.draw(this, ctx); },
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
  Screens.go(typeof VersusScreen !== 'undefined' ? VersusScreen : FightScreen, matchOptions('cpu', q.p1, q.p2, q.stage, Settings.data.ai));
}

// ---------- seleção de cenário ----------
const StageScreen = {
  enter(o) {
    this.o = o;
    const p1 = o.pick[0];
    const home = p1 === 'bianlian' || p1 === 'weiqi' ? HOME_STAGE[p1] : null;
    const homeIndex = STAGE_ORDER.indexOf(home);
    this.sel = homeIndex >= 0 ? homeIndex : Math.max(0, STAGE_ORDER.indexOf(Settings.data.stage));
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
    Screens.go(typeof VersusScreen !== 'undefined' ? VersusScreen : FightScreen, matchOptions(this.o.mode, this.o.pick[0], this.o.pick[1], stage, this.o.ai));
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

  draw(ctx) { StageNeo.draw(this, ctx); },
};

SCREENS.select = SelectScreen;
SCREENS.stage = StageScreen;
