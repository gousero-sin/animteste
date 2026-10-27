// Entrada: teclado (1 ou 2 jogadores), gamepad e toque -> máscara de bits por jogador e por quadro.
'use strict';

const IN = {
  LEFT: 1, RIGHT: 2, UP: 4, DOWN: 8,
  LIGHT: 16, HEAVY: 32, KICK: 64, SPECIAL: 128,
  BLOCK: 256, SUPER: 512, DASH: 1024, START: 2048, JUMP: 4096,
};
const IN_DIRS = IN.LEFT | IN.RIGHT | IN.UP | IN.DOWN;
const IN_ATK = IN.LIGHT | IN.HEAVY | IN.KICK | IN.SPECIAL | IN.SUPER;

// grupo A (lado esquerdo do teclado) e grupo B (lado direito)
const KEYS_A = {
  KeyW: IN.UP, KeyA: IN.LEFT, KeyS: IN.DOWN, KeyD: IN.RIGHT,
  KeyF: IN.LIGHT, KeyG: IN.HEAVY, KeyH: IN.KICK,
  KeyR: IN.BLOCK, KeyT: IN.SPECIAL, KeyY: IN.SUPER, KeyV: IN.DASH, KeyC: IN.DASH,
};
const KEYS_B = {
  ArrowUp: IN.UP, ArrowLeft: IN.LEFT, ArrowDown: IN.DOWN, ArrowRight: IN.RIGHT,
  KeyJ: IN.LIGHT, KeyK: IN.HEAVY, KeyL: IN.KICK,
  KeyU: IN.BLOCK, KeyI: IN.SPECIAL, KeyO: IN.SUPER, KeyM: IN.DASH, KeyN: IN.DASH,
  Numpad1: IN.LIGHT, Numpad2: IN.HEAVY, Numpad3: IN.KICK,
  Numpad4: IN.BLOCK, Numpad5: IN.SPECIAL, Numpad6: IN.SUPER, Numpad0: IN.DASH,
};
const KEYS_SOLO_EXTRA = { Space: IN.BLOCK, ShiftLeft: IN.DASH, ShiftRight: IN.DASH };

const Input = {
  mode: 'solo', // 'solo' = jogador 1 usa o teclado inteiro; 'versus' = grupos A e B separados
  down: new Set(),
  latch: [0, 0],
  touchBits: 0,
  touchLatch: 0,     // toques curtos que começaram e terminaram entre dois passos
  lastDevice: 'keyboard',
  pointers: [],      // eventos de ponteiro pendentes para a interface
  active: new Map(), // ponteiros ativos (toque) id -> {x, y, sx, sy} (sx/sy = onde o toque começou)
  menuPrev: 0,
  menuLatch: 0,
  pauseLatch: false, // Esc / P (na luta, "voltar" do menu não serve: K e G também voltam)
  padPrev: [],

  init(canvas) {
    const block = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);
    addEventListener('keydown', e => {
      if (block.has(e.code)) e.preventDefault();
      this.lastDevice = 'keyboard';
      if (e.repeat) return;
      this.down.add(e.code);
      for (let p = 0; p < 2; p++) this.latch[p] |= this.keyBits(p, e.code);
      this.menuLatch |= this.menuKey(e.code);
      if (e.code === 'Escape' || e.code === 'KeyP') this.pauseLatch = true;
    });
    addEventListener('keyup', e => { this.down.delete(e.code); });
    addEventListener('blur', () => { this.down.clear(); this.active.clear(); });
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    };
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (e.pointerType === 'touch') this.lastDevice = 'touch';
      const p = pos(e);
      this.active.set(e.pointerId, { x: p.x, y: p.y, sx: p.x, sy: p.y });
      this.pointers.push({ type: 'down', id: e.pointerId, x: p.x, y: p.y, touch: e.pointerType === 'touch' });
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* sem captura em alguns navegadores */ }
    });
    canvas.addEventListener('pointermove', e => {
      const a = this.active.get(e.pointerId);
      if (!a) return;
      const p = pos(e);
      a.x = p.x; a.y = p.y;
    });
    const up = e => {
      if (!this.active.has(e.pointerId)) return;
      const p = pos(e);
      this.active.delete(e.pointerId);
      this.pointers.push({ type: 'up', id: e.pointerId, x: p.x, y: p.y });
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  },

  keyBits(player, code) {
    if (this.mode === 'solo') {
      if (player !== 0) return 0;
      return (KEYS_A[code] || 0) | (KEYS_B[code] || 0) | (KEYS_SOLO_EXTRA[code] || 0);
    }
    return (player === 0 ? KEYS_A[code] : KEYS_B[code]) || 0;
  },

  padBits(pad) {
    if (!pad || !pad.connected) return 0;
    const b = i => pad.buttons[i] && pad.buttons[i].pressed;
    const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0, dz = 0.45;
    let bits = 0;
    if (ax < -dz || b(14)) bits |= IN.LEFT;
    if (ax > dz || b(15)) bits |= IN.RIGHT;
    if (ay < -dz * 1.3 || b(12)) bits |= IN.UP;
    if (ay > dz * 1.3 || b(13)) bits |= IN.DOWN;
    if (b(2)) bits |= IN.LIGHT;
    if (b(3)) bits |= IN.HEAVY;
    if (b(0)) bits |= IN.KICK;
    if (b(1)) bits |= IN.SPECIAL;
    if (b(5) || b(6)) bits |= IN.BLOCK;
    if (b(7)) bits |= IN.SUPER;
    if (b(4)) bits |= IN.DASH;
    if (b(9) || b(8)) bits |= IN.START;
    if (bits) this.lastDevice = 'pad';
    return bits;
  },

  pads() {
    const out = [];
    const list = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads() : [];
    for (const p of list) if (p && p.connected) out.push(p);
    return out;
  },

  // estado de cada jogador neste quadro (teclado + gamepad + toque)
  poll() {
    const res = [this.latch[0], this.latch[1]];
    this.latch[0] = 0; this.latch[1] = 0;
    for (const code of this.down) {
      res[0] |= this.keyBits(0, code);
      res[1] |= this.keyBits(1, code);
    }
    const pads = this.pads();
    if (this.mode === 'solo') { for (const p of pads) res[0] |= this.padBits(p); }
    else { res[0] |= this.padBits(pads[0]); res[1] |= this.padBits(pads[1]); }
    res[0] |= this.touchBits | this.touchLatch;
    this.touchLatch = 0;
    return res;
  },

  menuKey(code) {
    switch (code) {
      case 'ArrowUp': case 'KeyW': return 1;
      case 'ArrowDown': case 'KeyS': return 2;
      case 'ArrowLeft': case 'KeyA': return 4;
      case 'ArrowRight': case 'KeyD': return 8;
      case 'Enter': case 'Space': case 'KeyJ': case 'KeyF': case 'NumpadEnter': return 16;
      case 'Escape': case 'Backspace': case 'KeyK': case 'KeyG': return 32;
      case 'KeyP': return 64;
      case 'Tab': case 'KeyL': case 'KeyH': return 128;
      default: return 0;
    }
  },

  // bordas de navegação de menu vindas de qualquer dispositivo
  menu() {
    let held = 0;
    for (const p of this.pads()) {
      const b = i => p.buttons[i] && p.buttons[i].pressed;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (ay < -0.6 || b(12)) held |= 1;
      if (ay > 0.6 || b(13)) held |= 2;
      if (ax < -0.6 || b(14)) held |= 4;
      if (ax > 0.6 || b(15)) held |= 8;
      if (b(0)) held |= 16;
      if (b(1)) held |= 32;
      if (b(9)) held |= 64;
      if (b(3) || b(2)) held |= 128;
    }
    const edge = (held & ~this.menuPrev) | this.menuLatch;
    this.menuPrev = held;
    this.menuLatch = 0;
    return {
      up: !!(edge & 1), down: !!(edge & 2), left: !!(edge & 4), right: !!(edge & 8),
      ok: !!(edge & 16), back: !!(edge & 32), start: !!(edge & 64), alt: !!(edge & 128), any: edge !== 0,
    };
  },

  takePause() { const p = this.pauseLatch; this.pauseLatch = false; return p; },

  takePointers() {
    const p = this.pointers;
    this.pointers = [];
    return p;
  },
};
