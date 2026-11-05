// Seleção de lutadores (cartões com bonecos vivos e uma prévia que mostra os golpes de cada um
// contra um boneco de treino) e seleção de cenário (os três cenários vivos, com clima).
'use strict';

const HOME_STAGE = { ice: 'temple', storm: 'storm', reaper: 'lava', lava: 'lava', ninja: 'storm', monk: 'temple', wind: 'temple', exorcist: 'temple', infernal: 'lava', capoeira: 'temple', ronin: 'storm', puppeteer: 'temple' };
const PLAN_LABEL = { zoner: 'CONTROLA O ESPAÇO', poke: 'CUTUCA DE LONGE', rush: 'PRESSÃO E COMBOS LONGOS', grappler: 'AGARRÕES E ARMADURA' };
const AI_INFO = {
  aggressive: 'parte para cima, encadeia combos e usa o supremo cedo',
  defensive: 'bloqueia, apara no tempo certo e pune cada erro',
  chaotic: 'imprevisível: pula, provoca, arrisca e muda de plano',
};
const LEVEL_INFO = {
  facil: 'reage devagar, bloqueia pouco e larga os combos no meio',
  normal: 'equilibrada: bloqueia, pune e fecha combos de vez em quando',
  dificil: 'reage rápido, apara, pune cada erro e fecha combos fluidos',
  mestre: 'quase sem brechas: aparo no tempo certo, punição máxima e as rotas de mais dano',
};
const RANDOM_CARD = ROSTER_ORDER.length; // índice do cartão "aleatório"

// boneco de vitrine: a vista de um lutador sem partida, respirando ou fazendo uma pose
class Puppet {
  constructor(id, slot, face = 1) {
    this.F = { char: id, slot, x: 0, y: 0, vx: 0, vy: 0, face, st: 'idle', anim: 'idle', af: 0, aseq: 0, armorT: 0 };
    this.view = makeFighterView(this.F, slot);
  }
  play(anim) {
    const F = this.F;
    if (!CHARS[F.char].anims[anim]) return;
    F.anim = anim; F.af = 0; F.aseq++;
  }
  step() {
    const F = this.F;
    if (F.anim !== 'idle') {
      F.af++;
      const A = CHARS[F.char].anims[F.anim];
      if (!A || (!A.loop && F.af >= A.len + 40)) { F.anim = 'idle'; F.af = 0; F.aseq++; }
    }
    this.view.step(F, false);
  }
  // pés em (x, y); k = pixels por unidade do mundo
  draw(ctx, x, y, k, t) {
    const S = this.view.S;
    ctx.setTransform(k, 0, 0, k, x, y);
    drawShadow(ctx, S);
    drawFighter(ctx, this.view, S, { time: t, frame: this.view.t, alpha: 1, M: null });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}

function pickId(i) { return i >= RANDOM_CARD ? ROSTER_ORDER[(Math.random() * ROSTER_ORDER.length) | 0] : ROSTER_ORDER[i]; }

// barras comparativas do elenco (0..1)
let ROSTER_BARS = null;
function rosterBars() {
  if (ROSTER_BARS) return ROSTER_BARS;
  const raw = {};
  for (const id of ROSTER_ORDER) {
    const C = CHARS[id], s = C.stats;
    const hits = ['H', 'HF', 'K'].map(m => C.moves[m]).filter(Boolean).flatMap(mv => mv.hits.map(h => h.dmg));
    raw[id] = {
      hp: s.hp,
      power: hits.length ? hits.reduce((a, b) => a + b, 0) / hits.length : 50,
      speed: s.walkF * 0.4 + s.run * 0.6,
      mobility: s.jumpV / 1000 + (s.maxJumps - 2) * 0.4 + s.dashV / 2000,
    };
  }
  ROSTER_BARS = {};
  for (const id of ROSTER_ORDER) {
    ROSTER_BARS[id] = {};
    for (const k of ['hp', 'power', 'speed', 'mobility']) {
      const vals = ROSTER_ORDER.map(c => raw[c][k]);
      const lo = Math.min(...vals), hi = Math.max(...vals);
      ROSTER_BARS[id][k] = 0.22 + 0.78 * (hi > lo ? (raw[id][k] - lo) / (hi - lo) : 0.5);
    }
  }
  return ROSTER_BARS;
}

// ---------- prévia: o lutador mostra os golpes contra um boneco parado ----------
const Preview = {
  id: null, rect: null, list: [], idx: -1, cur: null, ki: 0, t: 0, phase: 'keys', capT: 0,

  start(id, rect) {
    this.id = id;
    this.rect = rect;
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
    const has = s => !!C.moves[s], nm = s => (C.moves[s] && C.moves[s].name) || s;
    const L = [];
    if (has('LC')) L.push({ name: `Combo fluido: ${nm('LC')}`, how: 'LEVE › LEVE › LEVE (acertando)', keys: ['L1', 'L2', 'LC'], long: true, dist: 120 });
    L.push({ name: 'Pulo da classe', how: '↑ (e ↑ de novo no ar)', keys: ['J', 'w14', 'J', 'w20'] });
    // sequências: a mesma entrada três vezes, cada direção com o seu combo fluido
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

  // entradas do quadro: aperta cada golpe da sequência até ele sair (ou desiste e segue)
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
    const R = this.rect, K = UI.K;
    renderWorld(ctx, G, alpha, R);
    ScreenFX.frameTick();
    // legenda com o nome do golpe e como fazer
    const cur = this.cur;
    if (!cur) return;
    const fs = Math.max(15, Math.min(R.h * 0.07, 40 * K));
    const a = clamp(this.capT / 0.2, 0, 1);
    const y = R.y + R.h - fs * 2.7;
    ctx.globalAlpha = a;
    UI.stroke(ctx, R.x - 4, y, Math.min(R.w * 0.86, fs * 22), fs * 2.35, 'rgba(14,14,20,0.82)', 0.22);
    UI.text(ctx, cur.name.toUpperCase(), R.x + fs * 0.8, y + fs * 0.78, fs, '#ffffff', {});
    UI.text(ctx, cur.how, R.x + fs * 0.8, y + fs * 1.75, fs * 0.62, '#ffe14d', { font: FONT_UI, weight: '700' });
    ctx.globalAlpha = 1;
  },
};

// ---------- seleção de lutadores ----------
const SelectScreen = {
  enter(o) {
    this.o = o;
    this.mode = o.mode || 'cpu';
    this.step = o.step || 'p1';
    this.pick = o.pick ? o.pick.slice() : [null, null];
    const idx = id => Math.max(0, ROSTER_ORDER.indexOf(id));
    this.cursor = [idx(this.pick[0] || Settings.data.p1), idx(this.pick[1] || Settings.data.p2)];
    this.t = 0;
    this.alpha = 1;
    this.puppets = ROSTER_ORDER.map(id => new Puppet(id, 0));
    this.aiMenu = null;
    this.previewId = null;
    Sound.sfxMuted = true;
    if (this.step === 'ai') this.openAI();
  },
  exit() { Sound.sfxMuted = false; },

  slot() { return this.step === 'p2' || this.step === 'ai' ? 1 : 0; },
  curIndex() { return this.cursor[this.slot()]; },

  layout() {
    const D = Display, W = D.W, H = D.H;
    if (D.portrait) {
      const m = W * 0.04;
      return {
        title: { x: W * 0.58, y: H * 0.045, s: W / 17 },
        preview: { x: m, y: H * 0.085, w: W - m * 2, h: H * 0.32 },
        info: { x: m, y: H * 0.42, w: W - m * 2, h: H * 0.27 },
        cards: { x: m, y: H * 0.705, w: W - m * 2, h: H * 0.255, cols: 4 },
      };
    }
    const m = W * 0.03, pw = W * 0.57;
    return {
      title: { x: W / 2, y: H * 0.075, s: Math.min(H / 13, W / 24) },
      preview: { x: m, y: H * 0.145, w: pw, h: H * 0.6 },
      info: { x: m + pw + W * 0.025, y: H * 0.145, w: W - (m + pw + W * 0.025) - m, h: H * 0.6 },
      cards: { x: m, y: H * 0.78, w: W - m * 2, h: H * 0.19, cols: RANDOM_CARD + 1, row: true },
    };
  },

  focusPreview(L) {
    const i = this.curIndex();
    const id = i >= RANDOM_CARD ? (this.previewId || ROSTER_ORDER[0]) : ROSTER_ORDER[i];
    const r = L.preview;
    const moved = !Preview.rect || Preview.rect.w !== r.w || Preview.rect.h !== r.h || Preview.rect.x !== r.x || Preview.rect.y !== r.y;
    if (id !== this.previewId || moved) { this.previewId = id; Preview.start(id, r); }
  },

  move(d) {
    const s = this.slot(), n = RANDOM_CARD + 1;
    this.cursor[s] = (this.cursor[s] + d + n) % n;
    Sound.sfx('uiMove', 1);
  },

  confirm() {
    const s = this.slot();
    const id = pickId(this.cursor[s]);
    this.pick[s] = id;
    Sound.sfx('uiOk', 1);
    const p = this.puppets[ROSTER_ORDER.indexOf(id)];
    if (p) p.play('victory');
    if (s === 0) {
      Settings.data.p1 = id;
      this.step = 'p2';
      if (this.cursor[1] === this.cursor[0]) this.cursor[1] = (this.cursor[0] + 1) % ROSTER_ORDER.length;
    } else {
      Settings.data.p2 = id;
      if (this.mode === 'cpu') { this.step = 'ai'; this.openAI(); } else this.toStage();
    }
    Settings.save();
  },

  openAI() {
    const styles = ['aggressive', 'defensive', 'chaotic'];
    this.aiKind = 'style';
    this.aiMenu = new Menu(styles.map(st => ({ label: AI_STYLES[st].name.toUpperCase(), st, action: () => { Settings.data.ai = st; Settings.save(); this.openLevel(); } })),
      { back: () => { this.aiMenu = null; this.step = 'p2'; } });
    this.aiMenu.sel = Math.max(0, styles.indexOf(Settings.data.ai));
  },

  // depois do estilo, o nível de dificuldade da CPU
  openLevel() {
    this.aiKind = 'level';
    this.aiMenu = new Menu(AI_LEVEL_ORDER.map(lv => ({ label: AI_LEVELS[lv].name.toUpperCase(), st: lv, action: () => { Settings.data.level = lv; Settings.save(); this.toStage(); } })),
      { back: () => this.openAI() });
    this.aiMenu.sel = Math.max(0, AI_LEVEL_ORDER.indexOf(Settings.data.level));
  },

  toStage() {
    Screens.go(StageScreen, { mode: this.mode, pick: this.pick.slice(), ai: Settings.data.ai });
  },

  back() {
    Sound.sfx('uiBack', 1);
    if (this.step === 'p2') { this.step = 'p1'; this.pick[0] = null; } else Screens.go(TitleScreen, {});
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
    const cols = L.cards.cols;
    if (nav.left) this.move(-1);
    if (nav.right) this.move(1);
    if (nav.up) this.move(L.cards.row ? -1 : -cols);
    if (nav.down) this.move(L.cards.row ? 1 : cols);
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
    const D = Display, K = UI.K, L = this.layout();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#16161b';
    ctx.fillRect(0, 0, D.W, D.H);
    // pinceladas de fundo
    UI.stroke(ctx, -D.W * 0.1, D.H * 0.6, D.W * 0.75, D.H * 0.1, 'rgba(212,42,58,0.12)', 0.6);
    UI.stroke(ctx, D.W * 0.4, D.H * 0.1, D.W * 0.7, D.H * 0.05, 'rgba(255,255,255,0.04)', 0.6);
    UI.title(ctx, this.title(), L.title.x, L.title.y, L.title.s);
    // prévia
    const R = L.preview;
    ctx.fillStyle = INK;
    ctx.fillRect(R.x - 6, R.y - 6, R.w + 12, R.h + 12);
    Preview.draw(ctx, this.alpha);
    this.drawInfo(ctx, L.info);
    this.drawCards(ctx, L.cards);
    // voltar (toque)
    const bs = Math.max(26, L.title.s * 0.62);
    UI.button(ctx, '‹ VOLTAR', 14, L.title.y - bs / 2, bs * 4.2, bs, 'rgba(70,70,84,0.9)', () => { if (this.aiMenu) this.aiMenu.o.back(); else this.back(); }, { size: 0.5 });
    if (this.aiMenu) this.drawAI(ctx);
    void K;
  },

  drawInfo(ctx, R) {
    const i = this.curIndex(), K = UI.K;
    const rand = i >= RANDOM_CARD;
    const C = rand ? null : CHARS[ROSTER_ORDER[i]];
    const accent = C ? C.look.accent : '#d42a3a';
    ctx.fillStyle = 'rgba(10,10,14,0.55)';
    ctx.fillRect(R.x, R.y, R.w, R.h);
    ctx.fillStyle = accent;
    ctx.fillRect(R.x, R.y, R.w, Math.max(4, 6 * K));
    const pad = Math.max(10, R.w * 0.05);
    const ns = Math.min(R.w / 9, R.h / 6.2, 84 * K + 20);
    // glifo grande ao fundo
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.font = `${Math.round(R.h * 0.62)}px ${GLYPH_FONT}`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillStyle = accent;
    ctx.fillText(C ? C.glyph : '?', R.x + R.w - pad * 0.4, R.y + pad * 0.6);
    ctx.restore();
    const name = C ? C.name.toUpperCase() : 'ALEATÓRIO';
    ctx.font = `${Math.round(ns)}px ${FONT_DISPLAY}`;
    const fit = Math.min(1, (R.w - pad * 2) / ctx.measureText(name).width);
    let y = R.y + pad + ns * 0.55 * fit;
    UI.stroke(ctx, R.x + pad * 0.5, y - ns * 0.1 * fit, Math.min(R.w * 0.8, ctx.measureText(name).width * fit + pad), ns * 0.5 * fit, accent, 0.4);
    UI.text(ctx, name, R.x + pad, y, ns * fit, '#ffffff', { stroke: INK, strokeW: ns * 0.08 });
    y += ns * 0.75;
    const fs = Math.max(12, Math.min(R.w / 30, ns * 0.36));
    ctx.font = `600 ${Math.round(fs)}px ${FONT_UI}`;
    const desc = C ? C.desc : `Deixa a sorte escolher qualquer um dos ${ROSTER_ORDER.length} mestres.`;
    for (const line of UI.wrap(ctx, desc, R.w - pad * 2).slice(0, 3)) {
      UI.text(ctx, line, R.x + pad, y, fs, '#e8e8ec', { font: FONT_UI, weight: '600' });
      y += fs * 1.35;
    }
    // confirmar (útil no toque)
    const bh2 = Math.max(30, fs * 2.1), bw2 = Math.min(R.w - pad * 2, bh2 * 6);
    UI.button(ctx, 'CONFIRMAR', R.x + R.w - pad - bw2, R.y + R.h - bh2 - pad * 0.6, bw2, bh2, accent, () => { if (!this.aiMenu) this.confirm(); }, { size: 0.52 });
    if (!C) return;
    const plan = AI_DATA[C.id] && PLAN_LABEL[AI_DATA[C.id].plan];
    if (plan) { y += fs * 0.2; UI.text(ctx, `ESTILO: ${plan}`, R.x + pad, y, fs * 0.9, accent, { font: FONT_UI, weight: '800' }); y += fs * 1.5; }
    // barras do elenco
    const bars = rosterBars()[C.id];
    const labels = [['VIDA', bars.hp], ['FORÇA', bars.power], ['VELOCIDADE', bars.speed], ['MOBILIDADE', bars.mobility]];
    const two = Display.portrait;
    const bw = two ? (R.w - pad * 3) / 2 : R.w - pad * 2;
    const bh = Math.max(6, fs * 0.5);
    labels.forEach(([lab, v], k) => {
      const col = two ? k % 2 : 0, row = two ? (k >> 1) : k;
      const bx = R.x + pad + col * (bw + pad), by = y + row * fs * 1.9;
      UI.text(ctx, lab, bx, by, fs * 0.78, '#bfbfc8', { font: FONT_UI, weight: '700' });
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(bx, by + fs * 0.55, bw, bh);
      ctx.fillStyle = accent;
      ctx.fillRect(bx, by + fs * 0.55, bw * v, bh);
    });
    y += (two ? 2 : 4) * fs * 1.9 + fs * 0.3;
    // especiais
    const list = ['SN', 'SF', 'SD', 'SU', 'SB', 'X'].filter(s => C.moves[s]);
    const room = Math.floor((R.y + R.h - y - fs * 2.6) / (fs * 1.28));
    list.slice(0, Math.max(0, room)).forEach((s, k) => {
      const yy = y + k * fs * 1.28;
      const sup = s === 'X';
      UI.text(ctx, moveNotation(s).replace(' (barra cheia)', ''), R.x + pad, yy, fs * 0.8, sup ? '#ffe14d' : '#9fa3b0', { font: FONT_UI, weight: '800' });
      UI.text(ctx, C.moves[s].name, R.x + pad + fs * 8.2, yy, fs * 0.86, sup ? '#ffe14d' : '#ffffff', { font: FONT_UI, weight: '700' });
    });
  },

  drawCards(ctx, R) {
    const K = UI.K, n = RANDOM_CARD + 1, cols = R.cols, rows = Math.ceil(n / cols);
    const gap = Math.max(6, R.w * 0.012);
    const cw = (R.w - gap * (cols - 1)) / cols, ch = (R.h - gap * (rows - 1)) / rows;
    const cur = this.curIndex(), s = this.slot();
    for (let i = 0; i < n; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const rowN = Math.min(cols, n - row * cols);
      const off = (cols - rowN) * (cw + gap) / 2; // última linha centralizada
      const x = R.x + off + col * (cw + gap), y0 = R.y + row * (ch + gap);
      const sel = i === cur;
      const id = i < RANDOM_CARD ? ROSTER_ORDER[i] : null;
      const C = id ? CHARS[id] : null;
      const locked = s === 1 && this.pick[0] && id === this.pick[0];
      const y = y0 - (sel ? ch * 0.06 : 0);
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, cw, ch); ctx.clip();
      ctx.fillStyle = sel ? (C ? C.look.accent : '#d42a3a') : 'rgba(30,30,38,0.95)';
      ctx.fillRect(x, y, cw, ch);
      if (sel) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, y + ch * 0.62, cw, ch * 0.38); }
      ctx.globalAlpha = sel ? 0.35 : 0.18;
      ctx.font = `${Math.round(ch * 0.7)}px ${GLYPH_FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = sel ? '#ffffff' : (C ? C.look.accent : '#ffffff');
      ctx.fillText(C ? C.glyph : '?', x + cw / 2, y + ch * 0.42);
      ctx.globalAlpha = 1;
      if (C) {
        const k = Math.min(ch * 0.74 / 230, cw * 0.9 / 150);
        this.puppets[i].draw(ctx, x + cw / 2, y + ch * 0.84, k, this.t);
      } else {
        UI.text(ctx, '?', x + cw / 2, y + ch * 0.45, ch * 0.5, '#ffffff', { align: 'center', stroke: INK, strokeW: ch * 0.04 });
      }
      ctx.restore();
      const label = C ? C.short : 'ALEATÓRIO';
      const ls = Math.min(ch * 0.15, cw / (label.length * 0.55 + 1));
      UI.text(ctx, label, x + cw / 2, y + ch - ls * 0.75, ls, '#ffffff', { align: 'center', stroke: INK, strokeW: ls * 0.18 });
      ctx.lineWidth = sel ? Math.max(3, 5 * K) : 2;
      ctx.strokeStyle = sel ? '#ffffff' : 'rgba(255,255,255,0.14)';
      ctx.strokeRect(x, y, cw, ch);
      // selo do motor (2.0: corpo com física; 3.0: corpo em cadeia, pano e boneco de pano)
      if (C && C.engine >= 2) {
        const bs = Math.max(11, ch * 0.13);
        ctx.fillStyle = C.engine >= 3 ? '#ff6a4d' : '#ffe14d';
        ctx.fillRect(x + 3, y + 3, bs * 2.3, bs * 1.25);
        UI.text(ctx, `${C.engine}.0`, x + 3 + bs * 1.15, y + 3 + bs * 0.66, bs, INK, { align: 'center' });
      }
      if (locked || (s === 1 && sel)) {
        const tag = locked ? 'J1' : this.mode === 'cpu' ? 'CPU' : this.mode === 'training' ? 'BONECO' : 'J2';
        const ts = Math.max(12, ch * 0.13);
        UI.stroke(ctx, x + 2, y + 2, ts * (tag.length * 0.62 + 1.2), ts * 1.3, locked ? '#141418' : '#ffe14d', 0.3);
        UI.text(ctx, tag, x + ts * 0.6, y + 2 + ts * 0.7, ts, locked ? '#ffffff' : INK, {});
      }
      UI.hit(x, y, cw, ch, () => {
        if (this.aiMenu) return;
        if (this.curIndex() === i) this.confirm();
        else { this.cursor[this.slot()] = i; Sound.sfx('uiMove', 1); }
      });
    }
  },

  drawAI(ctx) {
    const D = Display, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(10,10,14,0.78)';
    ctx.fillRect(0, 0, D.W, D.H);
    const ts = D.portrait ? D.W / 13 : 90 * K;
    const level = this.aiKind === 'level';
    UI.title(ctx, level ? 'DIFICULDADE' : 'ESTILO DA CPU', D.W / 2, D.H * 0.24, ts);
    const ih = D.portrait ? D.W / 11 : 66 * K, w = D.portrait ? D.W * 0.8 : Math.min(D.W * 0.5, 620 * K);
    const y0 = D.H * 0.36;
    this.aiMenu.draw(ctx, D.W / 2, y0, w, ih);
    const st = this.aiMenu.items[this.aiMenu.sel].st;
    const fs = Math.max(14, ih * 0.36);
    ctx.font = `600 ${Math.round(fs)}px ${FONT_UI}`;
    const rows = this.aiMenu.items.length;
    UI.wrap(ctx, (level ? LEVEL_INFO : AI_INFO)[st], w).forEach((line, k) => UI.text(ctx, line, D.W / 2, y0 + ih * (rows + 0.9) + k * fs * 1.4, fs, '#ffe14d', { align: 'center', font: FONT_UI, weight: '600' }));
  },
};

// ---------- seleção de cenário ----------
const StageScreen = {
  enter(o) {
    this.o = o;
    this.sel = Math.max(0, STAGE_ORDER.indexOf(Settings.data.stage));
    this.t = 0;
    this.pp = [new Puppet(o.pick[0], 0, 1), new Puppet(o.pick[1], 1, -1)];
    this.lastSel = -1;
  },

  update(dtMs, dtReal, nav) {
    this.t += dtReal;
    for (const p of this.pp) p.step();
    if (this.sel !== this.lastSel) { this.lastSel = this.sel; Music.start(STAGE_ORDER[this.sel]); }
    Music.update();
    StageFX.flash *= Math.exp(-6 * dtReal);
    if (nav.left || nav.up) { this.sel = (this.sel + 2) % 3; Sound.sfx('uiMove', 1); }
    if (nav.right || nav.down) { this.sel = (this.sel + 1) % 3; Sound.sfx('uiMove', 1); }
    if (nav.ok) this.start();
    else if (nav.back) this.back();
  },

  back() {
    Sound.sfx('uiBack', 1);
    const cpu = this.o.mode === 'cpu';
    Screens.go(SelectScreen, { mode: this.o.mode, step: cpu ? 'ai' : 'p2', pick: cpu ? this.o.pick.slice() : [this.o.pick[0], null] });
  },

  start() {
    Sound.sfx('uiOk', 1);
    const stage = STAGE_ORDER[this.sel];
    Settings.data.stage = stage; Settings.save();
    const o = this.o;
    const lv = AI_LEVELS[Settings.data.level] || AI_LEVELS.dificil;
    const labels = o.mode === 'cpu' ? ['J1', `CPU ${lv.name.toUpperCase()}`] : o.mode === 'training' ? ['J1', 'BONECO'] : ['J1', 'J2'];
    Screens.go(FightScreen, {
      p1: o.pick[0], p2: o.pick[1], stage, mode: o.mode, labels,
      cpu: [null, o.mode === 'cpu' ? (o.ai || 'aggressive') : null], training: o.mode === 'training', skipIntro: o.mode === 'training',
    });
  },

  rects() {
    const D = Display, W = D.W, H = D.H;
    const out = [];
    if (D.portrait) {
      const m = W * 0.05, h = H * 0.22, gap = H * 0.025;
      for (let i = 0; i < 3; i++) out.push({ x: m, y: H * 0.13 + i * (h + gap), w: W - m * 2, h });
    } else {
      const m = W * 0.04, gap = W * 0.02;
      const big = W * 0.42, small = (W - m * 2 - big - gap * 2) / 2;
      let x = m;
      for (let i = 0; i < 3; i++) {
        const w = i === this.sel ? big : small;
        const h = i === this.sel ? H * 0.58 : H * 0.44;
        out.push({ x, y: H * 0.2 + (H * 0.58 - h) / 2, w, h });
        x += w + gap;
      }
    }
    return out;
  },

  draw(ctx) {
    const D = Display, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#16161b';
    ctx.fillRect(0, 0, D.W, D.H);
    UI.title(ctx, 'ESCOLHA O CENÁRIO', D.W / 2, D.portrait ? D.H * 0.06 : D.H * 0.1, D.portrait ? D.W / 13 : Math.min(D.H / 13, D.W / 24));
    this.rects().forEach((R, i) => this.drawCard(ctx, R, i));
    const o = this.o, A = CHARS[o.pick[0]], B = CHARS[o.pick[1]];
    const fs = D.portrait ? D.W / 22 : 40 * K;
    const vy = D.portrait ? D.H * 0.93 : D.H * 0.88;
    UI.text(ctx, `${A.name.toUpperCase()}   vs   ${B.name.toUpperCase()}`, D.W / 2, vy, fs, '#ffffff', { align: 'center', stroke: INK, strokeW: fs * 0.12 });
    UI.text(ctx, Touch.isTouchDevice() ? 'toque no cenário para lutar' : '← → escolher · Enter lutar · Esc voltar', D.W / 2, vy + fs * 1.2, Math.max(13, fs * 0.5), 'rgba(240,240,240,0.75)', { align: 'center', font: FONT_UI, weight: '600' });
    const bs = Math.max(26, fs * 0.9);
    UI.button(ctx, '‹ VOLTAR', 14, 14, bs * 4.2, bs, 'rgba(70,70,84,0.9)', () => this.back(), { size: 0.5 });
  },

  drawCard(ctx, R, i) {
    const st = STAGES[STAGE_ORDER[i]], sel = i === this.sel, K = UI.K;
    const s = R.h / 620;
    const cam = { x: Math.sin(this.t * 0.12 + i * 2) * 160, y: -(0.3 * R.h) / s, s, ox: 0, oy: 0, rot: 0 };
    ctx.save();
    ctx.beginPath(); ctx.rect(R.x, R.y, R.w, R.h); ctx.clip();
    drawStageBack(ctx, st, cam, R, this.t);
    // o chão só existe pela sombra: uma faixa de manchas leves
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const fy = R.y + R.h / 2 + (0 - cam.y) * s;
    ctx.fillStyle = 'rgba(60,60,60,0.08)';
    ctx.fillRect(R.x, fy + 4 * s, R.w, R.h);
    if (sel) this.pp.forEach((p, k) => p.draw(ctx, R.x + R.w * (k === 0 ? 0.3 : 0.7), fy, s, this.t));
    Weather.drawFront(ctx, st, cam, R, this.t);
    if (!sel) { ctx.fillStyle = 'rgba(14,14,20,0.45)'; ctx.fillRect(R.x, R.y, R.w, R.h); }
    ctx.restore();
    ctx.lineWidth = sel ? Math.max(4, 6 * K) : 2;
    ctx.strokeStyle = sel ? '#ffffff' : 'rgba(255,255,255,0.25)';
    ctx.strokeRect(R.x, R.y, R.w, R.h);
    const fs = Math.max(16, Math.min(R.h * 0.11, R.w * 0.075));
    UI.stroke(ctx, R.x - 4, R.y + R.h - fs * 1.7, Math.min(R.w * 0.9, fs * (st.name.length * 0.52 + 2.4)), fs * 1.45, sel ? '#d42a3a' : 'rgba(14,14,20,0.85)', 0.3);
    UI.text(ctx, st.name.toUpperCase(), R.x + fs * 0.6, R.y + R.h - fs * 0.95, fs, '#ffffff', {});
    ctx.font = `${Math.round(fs * 1.6)}px ${GLYPH_FONT}`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillStyle = sel ? 'rgba(20,20,26,0.75)' : 'rgba(20,20,26,0.4)';
    ctx.fillText(st.glyph, R.x + R.w - fs * 0.4, R.y + fs * 0.3);
    UI.hit(R.x, R.y, R.w, R.h, () => { if (this.sel === i) this.start(); else { this.sel = i; Sound.sfx('uiMove', 1); } });
  },
};
SCREENS.select = SelectScreen;
SCREENS.stage = StageScreen;
