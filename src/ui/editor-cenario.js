// Editor de cenário (?editor=cenario[&stage=<id>]): painel por cima de uma luta de treino parada, para montar e ajustar
// uma ficha do Bastidor sem editar código às cegas. Camadas (paralaxe e transparência ao vivo), material da parede,
// zonas desenhadas no chão e arrastáveis com o mouse, catálogo de props com miniatura, mixer do áudio gravado (ganhos,
// evento na hora, forçar o tema tenso) e exportação do trecho da ficha para colar em src/stages/<id>.js e
// src/palco/<id>.js. Só apresentação: as zonas editadas ficam numa cópia local e nunca entram na luta.
'use strict';

const EDC_ZONE_RGB = { hazard: [210, 60, 40], ledge: [60, 120, 210], water: [40, 150, 190], fixture: [200, 150, 40] };
const EDC_GRAB_PX = 10;          // distância em pixels de tela para pegar a borda de uma zona
const EDC_ZONE_TOP = -260;       // altura das faixas de zona desenhadas (unidades do mundo, acima do chão)
const EDC_PREVIEW = 56;          // lado da miniatura de prop

const EditorCenario = {
  id: null, el: null, zones: [], sel: -1, drag: null, forceTense: false, hidden: false,

  boot(q) {
    this.q = q;
    const want = q.get('stage');
    this.css();
    this.wrapAudio();
    this.open(want && STAGES[want] ? want : STAGE_ORDER[0]);
    const cv = Display.canvas;
    // eventos de ponteiro: o toque do jogo cancela o pointerdown, e aí o navegador nem gera mousedown
    cv.addEventListener('pointerdown', e => this.down(e), true);
    addEventListener('pointermove', e => this.move(e));
    addEventListener('pointerup', () => { this.drag = null; });
    addEventListener('keydown', e => {
      if (e.code === 'Escape') { this.hidden = !this.hidden; this.el.style.display = this.hidden ? 'none' : ''; }
    });
  },

  // luta de treino sem CPU no cenário escolhido
  open(id) {
    this.id = id;
    GAME.start({ p1: this.q.get('p1') || 'monk', p2: this.q.get('p2') || 'ronin', stage: id, cpu: [null, null], training: true, skipIntro: true, seed: 7 });
    const P = typeof palcoOf === 'function' ? palcoOf(id) : null;
    this.zones = P ? P.zones.map(z => ({ ...z })) : [];
    this.sel = -1;
    G.overlay = (ctx, env) => this.overlay(ctx, env);
    this.build();
  },

  css() {
    const s = document.createElement('style');
    s.textContent = `
#edc{position:fixed;top:12px;right:12px;bottom:12px;width:330px;overflow:auto;z-index:50;background:${NEO_C.paperHi};
  color:${NEO_C.ink};font:13px ${NEO_F.body};border:2px solid ${NEO_C.ink};box-shadow:6px 6px 0 ${NEO_C.shade};padding:12px 14px}
#edc h1{font:900 22px ${NEO_F.song};margin:0 0 2px}#edc h2{font:700 13px ${NEO_F.cond};letter-spacing:.08em;text-transform:uppercase;
  margin:14px 0 6px;padding-top:8px;border-top:1px solid ${NEO_C.paperEdge};color:${NEO_C.cinnabarLo}}
#edc .row{display:grid;grid-template-columns:96px 1fr 40px;gap:6px;align-items:center;margin:3px 0}
#edc .tip{color:${NEO_C.inkSoft};font-size:12px;margin:2px 0 6px}
#edc select,#edc textarea,#edc input[type=number]{width:100%;box-sizing:border-box;font:12px ui-monospace,monospace;
  background:${NEO_C.paper};border:1px solid ${NEO_C.inkSoft};color:${NEO_C.ink}}
#edc input[type=range]{width:100%;accent-color:${NEO_C.cinnabar}}
#edc button{font:700 12px ${NEO_F.cond};background:${NEO_C.ink};color:${NEO_C.onInk};border:0;padding:5px 9px;margin:2px 4px 2px 0;cursor:pointer}
#edc button:hover{background:${NEO_C.cinnabar}}#edc button.on{background:${NEO_C.cinnabar}}
#edc .zone{padding:4px 6px;margin:3px 0;border-left:4px solid;cursor:pointer}#edc .zone.sel{background:${NEO_C.paperLo}}
#edc .props{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#edc .props div{text-align:center;font-size:11px}
#edc .props canvas{display:block;margin:0 auto 3px}#edc canvas{background:${NEO_C.paper};border:1px solid ${NEO_C.paperEdge}}#edc textarea{height:170px}`;
    document.head.appendChild(s);
  },

  build() {
    if (this.el) this.el.remove();
    const el = document.createElement('div');
    el.id = 'edc';
    el.addEventListener('keydown', e => e.stopPropagation());
    el.addEventListener('pointerdown', e => e.stopPropagation());
    this.el = el;
    const st = STAGES[this.id];
    el.innerHTML = `<h1>${st.glyph} Editor de cenário</h1><div class="tip">Esc esconde o painel. Arraste as zonas no chão.</div>`;
    el.appendChild(this.stageSection(st));
    el.appendChild(this.layerSection(st));
    el.appendChild(this.wallSection(st));
    el.appendChild(this.zoneSection());
    el.appendChild(this.propSection());
    el.appendChild(this.audioSection());
    el.appendChild(this.exportSection());
    document.body.appendChild(el);
  },

  section(title, tip) {
    const box = document.createElement('div');
    box.innerHTML = `<h2>${title}</h2>${tip ? `<div class="tip">${tip}</div>` : ''}`;
    return box;
  },

  slider(label, value, min, max, step, onInput) {
    const row = document.createElement('div');
    row.className = 'row';
    row.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"><b>${(+value).toFixed(2)}</b>`;
    const [input, out] = [row.querySelector('input'), row.querySelector('b')];
    input.addEventListener('input', () => { out.textContent = (+input.value).toFixed(2); onInput(+input.value); this.refreshExport(); });
    return row;
  },

  button(label, fn, on) {
    const b = document.createElement('button');
    b.textContent = label;
    if (on) b.className = 'on';
    b.addEventListener('click', () => fn(b));
    return b;
  },

  stageSection(st) {
    const box = this.section('Cenário');
    const sel = document.createElement('select');
    for (const id of STAGE_ORDER) {
      const o = document.createElement('option');
      o.value = id; o.textContent = `${STAGES[id].glyph} ${STAGES[id].name} (${id})${STAGES[id].bastidor ? ' · Bastidor' : ''}`;
      if (id === st.id) o.selected = true;
      sel.appendChild(o);
    }
    sel.addEventListener('change', () => this.open(sel.value));
    box.appendChild(sel);
    return box;
  },

  layerSection(st) {
    const L = st.layerSpecs || [];
    const box = this.section('Camadas', L.length ? 'p: 0 longe, 1 plano da luta.' : 'Cenário antigo: o fundo é código próprio, sem camadas editáveis.');
    for (const layer of L) {
      const name = layer.key.split(':').pop();
      box.appendChild(this.slider(`${name} · p`, layer.p, 0, 1, 0.01, v => { layer.p = v; }));
      const a0 = layer.o.alpha === undefined ? 1 : layer.o.alpha;
      if (typeof a0 === 'number') box.appendChild(this.slider(`${name} · alpha`, a0, 0, 1, 0.01, v => { layer.o.alpha = v; }));
    }
    return box;
  },

  wallSection(st) {
    const box = this.section('Parede', 'Material da biblioteca (defineWallMat).');
    const sel = document.createElement('select');
    const cur = st.wallMat || '';
    sel.innerHTML = `<option value="">(arte própria do cenário)</option>` + Object.keys(WALL_LIB).map(m => `<option${m === cur ? ' selected' : ''}>${m}</option>`).join('');
    sel.addEventListener('change', () => {
      if (!sel.value) return;
      extendStage(this.id, { walls: { mat: sel.value } });
      st.wallMat = sel.value;
      this.refreshExport();
    });
    box.appendChild(sel);
    return box;
  },

  zoneSection() {
    const box = this.section('Zonas', 'Cópia local: a luta não muda. Clique numa zona para editar.');
    const list = document.createElement('div');
    this.zoneList = list;
    box.appendChild(list);
    for (const kind of Object.keys(EDC_ZONE_RGB)) {
      box.appendChild(this.button(`+ ${kind}`, () => {
        const x = Math.round(G.cam ? G.cam.x : 0);
        this.zones.push(kind === 'fixture' ? { kind, type: 'geiser', x0: x - 70, x1: x + 70 } : { kind, x0: x - 80, x1: x + 80 });
        this.sel = this.zones.length - 1;
        this.renderZones();
      }));
    }
    this.renderZones();
    return box;
  },

  renderZones() {
    const list = this.zoneList;
    if (!list) return;
    list.innerHTML = '';
    this.zones.forEach((z, i) => {
      const d = document.createElement('div');
      d.className = 'zone' + (i === this.sel ? ' sel' : '');
      d.style.borderColor = rgbStr(EDC_ZONE_RGB[z.kind] || [90, 90, 90], 1);
      d.textContent = `${z.kind}${z.name ? ' ' + z.name : ''}: ${Math.round(z.x0)} a ${Math.round(z.x1)}`;
      d.addEventListener('click', () => { this.sel = i; this.renderZones(); });
      if (i === this.sel) d.appendChild(this.button('apagar', () => { this.zones.splice(i, 1); this.sel = -1; this.renderZones(); }));
      list.appendChild(d);
    });
    this.refreshExport();
  },

  propSection() {
    const cat = (typeof STAGE_PROPS !== 'undefined' && STAGE_PROPS[this.id]) || [];
    const box = this.section('Props', cat.length ? '' : 'Cenário sem catálogo de props.');
    const grid = document.createElement('div');
    grid.className = 'props';
    for (const p of cat) {
      const cell = document.createElement('div');
      const cv = document.createElement('canvas');
      cv.width = cv.height = EDC_PREVIEW * 2;
      cv.style.width = cv.style.height = EDC_PREVIEW + 'px';
      this.drawProp(cv, p);
      cell.appendChild(cv);
      cell.appendChild(document.createTextNode(`${p.name} · ${p.use || 'throw'} · ${p.mat}`));
      grid.appendChild(cell);
    }
    box.appendChild(grid);
    return box;
  },

  // miniatura pelo mesmo desenho do jogo (sprite do Blender quando houver, senão PRP_ART)
  drawProp(cv, p) {
    const ctx = cv.getContext('2d');
    const k = (cv.width * 0.8) / Math.max(p.w, p.h);
    ctx.setTransform(k, 0, 0, k, cv.width / 2, cv.height * 0.92);
    try {
      if (typeof drawPropArt === 'function') drawPropArt(ctx, p.kind, 0, { w: p.w, h: p.h });
      else if (PRP_ART[p.kind]) PRP_ART[p.kind](ctx, 0);
    } catch (err) { console.warn(`Editor: miniatura de ${p.kind} falhou`, err); }
  },

  audioSection() {
    const t = StageAudio.tracks[this.id];
    const box = this.section('Áudio gravado', t ? 'Ganhos ao vivo. Os efeitos seguem o volume de efeitos do menu.' : 'Cenário sem áudio gravado (toca a síntese).');
    if (!t) return box;
    const edit = { music: t.music, intense: t.intense, musicGain: t.musicGain,
      ambience: t.ambience.map(a => ({ ...a })), events: t.events.map(e => ({ ...e, src: e.src.slice(), every: e.every.slice() })) };
    this.audioEdit = edit;
    const apply = () => {
      StageAudio.register(this.id, edit);
      const c = StageAudio.cur;
      if (!c || c.id !== this.id) return;
      c.amb.forEach((n, i) => { if (edit.ambience[i]) n.gain = edit.ambience[i].gain; });
      const fresh = StageAudio.tracks[this.id].events;
      c.events.forEach((ev, i) => { if (fresh[i]) ev.spec = fresh[i]; });
    };
    if (t.music) box.appendChild(this.slider('tema', edit.musicGain, 0, 2, 0.01, v => { edit.musicGain = v; apply(); }));
    edit.ambience.forEach(a => box.appendChild(this.slider(this.short(a.src), a.gain, 0, 2, 0.01, v => { a.gain = v; apply(); })));
    edit.events.forEach(e => {
      box.appendChild(this.slider(this.short(e.src[0]), e.gain, 0, 2, 0.01, v => { e.gain = v; apply(); }));
      box.appendChild(this.button(`tocar ${this.short(e.src[0])}`, () => {
        const c = StageAudio.cur;
        const src = e.src.find(s => StageAudio.buffers.has(s));
        if (c && src) StageAudio.shot(c, src, e.gain);
      }));
    });
    if (t.intense) box.appendChild(this.button('forçar tema tenso', b => { this.forceTense = !this.forceTense; b.className = this.forceTense ? 'on' : ''; }, this.forceTense));
    return box;
  },

  short(src) {
    return src.split('/').pop().replace(/\.(ogg|m4a|mp3|wav)$/, '');
  },

  wrapAudio() {
    const orig = StageAudio.update;
    StageAudio.update = intensity => orig.call(StageAudio, this.forceTense ? 2 : intensity);
  },

  exportSection() {
    const box = this.section('Exportar', 'Trecho da ficha para colar no código.');
    const ta = document.createElement('textarea');
    ta.readOnly = true;
    this.exportArea = ta;
    box.appendChild(ta);
    box.appendChild(this.button('copiar', () => {
      ta.select();
      if (navigator.clipboard) navigator.clipboard.writeText(ta.value).catch(() => document.execCommand('copy'));
      else document.execCommand('copy');
    }));
    this.refreshExport();
    return box;
  },

  refreshExport() {
    if (!this.exportArea) return;
    const st = STAGES[this.id];
    const n = v => Math.round(v * 100) / 100;
    const out = [`// ${st.name} (${this.id})`];
    if (st.layerSpecs && st.layerSpecs.length) {
      out.push('// defineStage2 layers: p e alpha', ...st.layerSpecs.map(L => `{ key: '${L.key.split(':').pop()}', p: ${n(L.p)}${L.o.alpha !== undefined ? `, alpha: ${n(L.o.alpha)}` : ''} },`));
    }
    if (st.wallMat) out.push(`walls: { mat: '${st.wallMat}' },`);
    if (this.audioEdit) {
      const a = this.audioEdit;
      out.push(`audio: ${JSON.stringify({ music: a.music || undefined, intense: a.intense || undefined, musicGain: n(a.musicGain), ambience: a.ambience.map(x => ({ src: x.src, gain: n(x.gain) })), events: a.events.map(e => ({ src: e.src, every: e.every, gain: n(e.gain) })) }, null, 1).replace(/\n\s*/g, ' ')},`);
    }
    out.push(`// src/palco/${this.id}.js (definePalco)`, `zones: [`, ...this.zones.map(z => `  ${JSON.stringify({ ...z, x0: Math.round(z.x0), x1: Math.round(z.x1) }).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'")},`), `],`);
    this.exportArea.value = out.join('\n');
  },

  // faixas das zonas no plano da luta (o render já aplicou a câmera)
  overlay(ctx) {
    this.zones.forEach((z, i) => {
      const rgb = EDC_ZONE_RGB[z.kind] || [90, 90, 90];
      ctx.fillStyle = rgbStr(rgb, i === this.sel ? 0.32 : 0.18);
      ctx.fillRect(z.x0, EDC_ZONE_TOP, z.x1 - z.x0, -EDC_ZONE_TOP + 6);
      ctx.strokeStyle = rgbStr(rgb, 0.95);
      ctx.lineWidth = i === this.sel ? 4 : 2;
      ctx.strokeRect(z.x0, EDC_ZONE_TOP, z.x1 - z.x0, -EDC_ZONE_TOP + 6);
      ctx.fillStyle = rgbStr(rgb, 1);
      ctx.font = `700 22px ${NEO_F.cond}`;
      ctx.fillText(z.kind + (z.name ? ' · ' + z.name : ''), z.x0 + 8, EDC_ZONE_TOP + 26);
    });
  },

  // mouse em coordenadas do mundo (a câmera do último quadro; a rotação de tremor é desprezada)
  worldX(e) {
    const cam = G.cam, V = Display.view, cv = Display.canvas;
    if (!cam) return null;
    const r = cv.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (cv.width / r.width);
    return { x: cam.x + (sx - V.x - V.w / 2 - cam.ox) / cam.s, px: cam.s * r.width / cv.width };
  },

  down(e) {
    const w = this.worldX(e);
    if (!w) return;
    const grab = EDC_GRAB_PX / w.px;
    for (let i = this.zones.length - 1; i >= 0; i--) {
      const z = this.zones[i];
      const edge = Math.abs(w.x - z.x0) < grab ? 'x0' : Math.abs(w.x - z.x1) < grab ? 'x1' : (w.x > z.x0 && w.x < z.x1 ? 'move' : null);
      if (!edge) continue;
      this.sel = i;
      this.drag = { i, edge, from: w.x, x0: z.x0, x1: z.x1 };
      this.renderZones();
      e.stopPropagation();
      return;
    }
  },

  move(e) {
    const d = this.drag;
    if (!d) return;
    const w = this.worldX(e);
    if (!w) return;
    const z = this.zones[d.i];
    const dx = w.x - d.from;
    if (d.edge === 'move') { z.x0 = d.x0 + dx; z.x1 = d.x1 + dx; }
    else if (d.edge === 'x0') z.x0 = Math.min(d.x0 + dx, z.x1 - 10);
    else z.x1 = Math.max(d.x1 + dx, z.x0 + 10);
    this.renderZones();
  },
};

if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('editor') === 'cenario' && typeof GAME !== 'undefined') {
  EditorCenario.boot(new URLSearchParams(location.search));
}
