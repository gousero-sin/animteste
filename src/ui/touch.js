// Controles por toque: alavanca flutuante à esquerda, botões de golpe à direita e pausa.
// Em retrato ficam na faixa de baixo (sem cobrir a luta); em paisagem ficam por cima da arena.
'use strict';

const TOUCH_BUTTONS = [
  { id: 'L', label: 'LEVE', bits: IN.LIGHT, main: true },
  { id: 'H', label: 'PESADO', bits: IN.HEAVY, main: true },
  { id: 'K', label: 'CHUTE', bits: IN.KICK, main: true },
  { id: 'S', label: 'ESPECIAL', bits: IN.SPECIAL, main: true },
  { id: 'B', label: 'BLOQUEAR', bits: IN.BLOCK },
  { id: 'J', label: 'PULAR', bits: IN.JUMP },
  { id: 'D', label: 'DASH', bits: IN.DASH },
  { id: 'X', label: 'SUPREMO', bits: IN.SUPER },
  // botão de contexto dos itens do cenário (src/engine/itens.js): ↓ + Defesa num toque só; aparece só quando há
  // um item perto do pé (PEGAR) ou na mão (SOLTAR)
  { id: 'I', label: 'PEGAR', bits: IN.DOWN | IN.BLOCK, ctx: true },
];
const TOUCH_DEAD = 0.32; // zona morta da alavanca (fração do raio)

const Touch = {
  enabled: false,
  forced: typeof location !== 'undefined' && /[?&]touch/.test(location.search),
  owners: new Map(), // id do ponteiro -> 'stick' | botão | 'pause'
  stick: { x: 0, y: 0, r: 60, cx: 0, cy: 0, kx: 0, ky: 0, id: null },
  buttons: [],
  pause: { x: 0, y: 0, r: 20 },
  zone: { x: 0, y: 0, w: 0, h: 0 },
  pressed: new Set(),
  pauseReq: false,
  itemLabel: null, // rótulo do botão de contexto (null = escondido)

  isTouchDevice() {
    return typeof navigator !== 'undefined' && (navigator.maxTouchPoints > 0 || 'ontouchstart' in window);
  },
  visible() {
    return this.enabled && (this.forced || Display.portrait || Input.lastDevice === 'touch');
  },

  // posições em pixels do canvas; tamanhos pensados em px de CSS (dedo)
  layout() {
    const D = Display;
    if (!D.canvas) return;
    const u = D.W / Math.max(1, D.cssW);
    const at = (id, x, y, r) => ({ ...TOUCH_BUTTONS.find(b => b.id === id), x, y, r });
    if (D.portrait) {
      const P = D.pad;
      const r = Math.min(P.w * 0.075, P.h * 0.12, 46 * u);
      const c1 = P.x + P.w * 0.56, c2 = P.x + P.w * 0.72, c3 = P.x + P.w * 0.88;
      const r1 = P.y + P.h * 0.24, r2 = P.y + P.h * 0.52, r3 = P.y + P.h * 0.8;
      this.buttons = [
        at('D', c1, r1, r * 0.82), at('J', c2, r1, r * 0.9), at('X', c3, r1, r * 0.9),
        at('H', c2, r2, r), at('S', c3, r2, r), at('L', c2, r3, r), at('K', c3, r3, r),
        at('B', c1, (r2 + r3) / 2, r * 1.05), at('I', c1, P.y + P.h * 0.43, r * 0.78),
      ];
      const sr = Math.min(P.w * 0.15, P.h * 0.28, 84 * u);
      this.stick = { ...this.stick, r: sr, cx: P.x + P.w * 0.22, cy: P.y + P.h * 0.56 };
      this.zone = { x: P.x, y: P.y + 50 * u, w: P.w * 0.46, h: P.h - 50 * u };
      this.pause = { x: P.x + 30 * u, y: P.y + 28 * u, r: 18 * u };
    } else {
      const W = D.W, H = D.H, r = 34 * u, g = 84 * u;
      const bx = W - 70 * u, by = H - 62 * u;
      this.buttons = [
        at('L', bx - g, by, r), at('K', bx, by, r), at('H', bx - g, by - g, r), at('S', bx, by - g, r),
        at('B', bx - g * 2, by, r * 0.92), at('J', bx - g * 2, by - g, r * 0.88),
        at('D', bx - g * 2.9, by, r * 0.78), at('X', bx, by - g * 2, r * 0.92),
        at('I', bx - g * 2.9, by - g, r * 0.78),
      ];
      this.stick = { ...this.stick, r: 62 * u, cx: 120 * u, cy: H - 118 * u };
      this.zone = { x: 0, y: H * 0.28, w: W * 0.42, h: H * 0.72 };
      // logo abaixo do relógio, longe dos contadores de combo
      const K = Math.min(D.view.h / 1080, D.view.w / 1300);
      this.pause = { x: W / 2, y: 84 * K + 28 * u, r: 20 * u };
    }
    this.stick.kx = this.stick.cx; this.stick.ky = this.stick.cy;
  },

  // a resolução mudou com o dedo na tela: os pontos guardados estão em pixels do canvas antigo e, sem converter, segurar
  // para o lado viraria outra direção
  rescale(kx, ky) {
    for (const [id, p] of Input.active) Input.active.set(id, { x: p.x * kx, y: p.y * ky, sx: (p.sx ?? p.x) * kx, sy: (p.sy ?? p.y) * ky });
    if (this.stick.id !== null && this.stick.id !== undefined) this.stick = { ...this.stick, ox: this.stick.ox * kx, oy: this.stick.oy * ky };
  },

  // dono de um toque, decidido pelo ponto onde ele começou
  classify(x, y) {
    const hit = (p, k = 1.25) => Math.hypot(x - p.x, y - p.y) <= p.r * k;
    if (hit(this.pause, 1.6)) return 'pause';
    let best = null, bd = Infinity;
    for (const b of this.buttons) {
      if (b.ctx && !this.itemLabel) continue;
      const d = Math.hypot(x - b.x, y - b.y) / b.r;
      if (d < 1.3 && d < bd) { bd = d; best = b.id; }
    }
    if (best) return best;
    const z = this.zone;
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return 'stick';
    return null;
  },

  buttonBits(id) { const b = TOUCH_BUTTONS.find(t => t.id === id); return b ? b.bits : 0; },

  // lê os ponteiros ativos e monta os bits do jogador 1
  update() {
    if (!this.visible()) { Input.touchBits = 0; this.owners.clear(); this.pressed.clear(); this.itemLabel = null; return; }
    this.itemLabel = typeof itmTouchLabel === 'function' && typeof G !== 'undefined' ? itmTouchLabel(G.M, 0) : null;
    // toques rápidos (desceram e subiram entre dois quadros) ainda contam como um aperto
    for (const t of Screens.taps) {
      if (t.type !== 'down') continue;
      const own = this.classify(t.x, t.y);
      if (own === 'pause') this.pauseReq = true;
      else if (own && own !== 'stick') Input.touchLatch |= this.buttonBits(own);
    }
    for (const id of [...this.owners.keys()]) if (!Input.active.has(id)) this.owners.delete(id);
    let bits = 0;
    const st = this.stick;
    let stickId = null;
    this.pressed.clear();
    for (const [id, p] of Input.active) {
      if (!this.owners.has(id)) this.owners.set(id, this.classify(p.sx ?? p.x, p.sy ?? p.y));
      const own = this.owners.get(id);
      if (own === 'stick') stickId = id;
      else if (own && own !== 'pause') { bits |= this.buttonBits(own); this.pressed.add(own); }
    }
    if (stickId !== null) {
      const p = Input.active.get(stickId);
      if (st.id !== stickId) { st.id = stickId; st.ox = p.sx ?? p.x; st.oy = p.sy ?? p.y; }
      let dx = p.x - st.ox, dy = p.y - st.oy;
      const d = Math.hypot(dx, dy);
      // a base acompanha o dedo quando ele passa do raio (alavanca flutuante)
      if (d > st.r) { st.ox += dx * (1 - st.r / d); st.oy += dy * (1 - st.r / d); dx = p.x - st.ox; dy = p.y - st.oy; }
      const nx = dx / st.r, ny = dy / st.r;
      if (nx < -TOUCH_DEAD) bits |= IN.LEFT;
      if (nx > TOUCH_DEAD) bits |= IN.RIGHT;
      if (ny < -0.6) bits |= IN.UP;
      if (ny > 0.5) bits |= IN.DOWN;
      st.kx = st.ox + dx; st.ky = st.oy + dy;
    } else {
      st.id = null; st.ox = st.cx; st.oy = st.cy;
      st.kx = st.cx; st.ky = st.cy;
    }
    Input.touchBits = bits;
  },

  consumePause() { const r = this.pauseReq; this.pauseReq = false; return r; },

  draw(ctx, M) {
    if (!this.visible()) return;
    const D = Display, u = D.W / Math.max(1, D.cssW);
    const F = M.fighters[0], C = CHARS[mxBaseChar(F)];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (D.portrait) {
      // faixa dos controles: papel de arroz com uma pincelada da cor do lutador no topo
      const P = D.pad;
      NEO.paperRect(ctx, P.x, P.y, P.w, P.h);
      NEO.brush(ctx, P.x - 10 * u, P.y, P.w * 0.55, 7 * u, C.look.accent, { seed: 5 });
    }
    const st = this.stick, live = st.id !== null;
    const bx = live ? st.ox : st.cx, by = live ? st.oy : st.cy;
    ctx.globalAlpha = live ? 0.9 : 0.6;
    ctx.fillStyle = D.portrait ? 'rgba(21,18,15,0.12)' : 'rgba(21,18,15,0.45)';
    ctx.beginPath(); ctx.arc(bx, by, st.r, 0, TAU); ctx.fill();
    ctx.lineWidth = 3 * u; ctx.strokeStyle = D.portrait ? NEO.C.ink : 'rgba(243,235,216,0.6)';
    ctx.stroke();
    // marcas das quatro direções
    ctx.fillStyle = D.portrait ? 'rgba(21,18,15,0.6)' : 'rgba(243,235,216,0.55)';
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      const tx = bx + Math.cos(a) * st.r * 0.78, ty = by + Math.sin(a) * st.r * 0.78;
      ctx.beginPath();
      ctx.moveTo(tx + Math.cos(a) * 9 * u, ty + Math.sin(a) * 9 * u);
      ctx.lineTo(tx + Math.cos(a + 2.2) * 7 * u, ty + Math.sin(a + 2.2) * 7 * u);
      ctx.lineTo(tx + Math.cos(a - 2.2) * 7 * u, ty + Math.sin(a - 2.2) * 7 * u);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = live ? C.look.accent : (D.portrait ? NEO.C.ink : 'rgba(243,235,216,0.8)');
    ctx.beginPath(); ctx.arc(st.kx, st.ky, st.r * 0.46, 0, TAU); ctx.fill();
    ctx.lineWidth = 4 * u; ctx.strokeStyle = INK; ctx.stroke();
    const full = F.meter >= 100;
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 120);
    for (const b of this.buttons) {
      if (b.ctx && !this.itemLabel) continue;
      const on = this.pressed.has(b.id);
      const s = on ? 0.9 : 1;
      const isX = b.id === 'X';
      ctx.globalAlpha = isX && !full ? 0.38 : D.portrait ? 1 : 0.82;
      if (isX && full) {
        ctx.fillStyle = `rgba(227,191,106,${0.25 + pulse * 0.35})`;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1.25 + pulse * 0.12), 0, TAU); ctx.fill();
      }
      ctx.fillStyle = on ? NEO.C.cinnabar : isX && full ? NEO.C.goldHi : (D.portrait ? NEO.C.ink : 'rgba(21,18,15,0.66)');
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * s, 0, TAU); ctx.fill();
      ctx.lineWidth = (b.main ? 3.5 : 2.5) * u;
      ctx.strokeStyle = on ? NEO.C.paperHi : (D.portrait ? NEO.C.ink : 'rgba(243,235,216,0.7)');
      ctx.stroke();
      const label = b.ctx ? this.itemLabel : b.label;
      const fs = b.r * (label.length > 6 ? 0.36 : 0.42);
      NEO.text(ctx, label, b.x, b.y + 1 * u, fs, isX && full ? NEO.C.ink : NEO.C.onInk, { fam: 'cond', weight: '800', align: 'center', track: 0.04 });
    }
    ctx.globalAlpha = 1;
    // pausa
    const p = this.pause;
    ctx.fillStyle = D.portrait ? NEO.C.ink : 'rgba(21,18,15,0.66)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    ctx.fillStyle = NEO.C.onInk;
    ctx.fillRect(p.x - p.r * 0.38, p.y - p.r * 0.42, p.r * 0.26, p.r * 0.84);
    ctx.fillRect(p.x + p.r * 0.12, p.y - p.r * 0.42, p.r * 0.26, p.r * 0.84);
  },
};
