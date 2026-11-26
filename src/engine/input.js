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

// Controles: DualSense/DualShock e Xbox. No mapeamento 'standard' os índices já são iguais; fora dele
// (o DualSense em alguns navegadores chega cru) cada índice padrão aponta para o botão real.
const PAD_PS_RAW = { 0: 1, 1: 2, 2: 0, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11, 16: 12 };
const PAD_PS_HAT_AXIS = 9;      // cruz digital cru: um eixo só, com um valor por direção
const PAD_HAT_STEP = 2 / 7, PAD_HAT_NEUTRAL = 1.1;
const PAD_HAT_DIRS = { 12: [7, 0, 1], 15: [1, 2, 3], 13: [3, 4, 5], 14: [5, 6, 7] }; // índices padrão: cima, direita, baixo, esquerda
const PAD_TRIGGER_MIN = 0.3;    // gatilho analógico vale a partir daqui
const PAD_STICK_MIN = 0.42;     // zona morta radial do direcional analógico
const PAD_RATIO_X = 0.38, PAD_RATIO_Y = 0.55; // o eixo vertical pede mais intenção (não pular sem querer)
const PAD_TOAST_LIFE = 2.6;
const PAD_LABELS = {
  ps: { name: 'DualSense', L: '□', H: '△', K: '✕', S: '○', X: 'R2', B: 'R1 / L2', D: 'L1' },
  xbox: { name: 'Xbox', L: 'X', H: 'Y', K: 'A', S: 'B', X: 'RT', B: 'RB / LT', D: 'LB' },
  generic: { name: 'Controle', L: '3', H: '4', K: '1', S: '2', X: 'R2', B: 'R1 / L2', D: 'L1' },
};
const KEY_LABELS = { name: 'Teclado', L: 'J', H: 'K', K: 'L', S: 'I', X: 'O', B: 'U', D: 'Shift' };

function padKind(pad) {
  const id = (pad && pad.id) || '';
  if (/054c|dualsense|dualshock|playstation|wireless controller/i.test(id)) return 'ps';
  if (/045e|xbox|xinput/i.test(id)) return 'xbox';
  return 'generic';
}

// leitura uniforme de um controle: botões e eixos sempre no layout padrão
function padRead(pad) {
  const raw = pad.mapping !== 'standard' && padKind(pad) === 'ps';
  const hat = raw && pad.axes.length > PAD_PS_HAT_AXIS ? pad.axes[PAD_PS_HAT_AXIS] : 9;
  const pos = hat > PAD_HAT_NEUTRAL ? -1 : Math.round((hat + 1) / PAD_HAT_STEP); // 0 cima, em sentido horário até 7
  const b = i => {
    if (raw && i >= 12 && i <= 15) return pos >= 0 && PAD_HAT_DIRS[i].includes(pos);
    const bt = pad.buttons[raw ? PAD_PS_RAW[i] : i];
    return !!bt && (bt.pressed || (bt.value || 0) > PAD_TRIGGER_MIN);
  };
  return { b, ax: pad.axes[0] || 0, ay: pad.axes[1] || 0 };
}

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
  slots: [null, null], // índice do controle de cada jogador (fixo: desconectar outro não troca os lados)
  lastPad: null,
  toast: null,
  rumbleOn: true,

  init(canvas) {
    addEventListener('gamepadconnected', e => { this.assignPads(); const s = this.slots.indexOf(e.gamepad.index); this.toast = { text: `${PAD_LABELS[padKind(e.gamepad)].name} conectado${s >= 0 ? ` · P${s + 1}` : ''}`, t: PAD_TOAST_LIFE }; });
    addEventListener('gamepaddisconnected', e => { this.toast = { text: `${PAD_LABELS[padKind(e.gamepad)].name} desconectado`, t: PAD_TOAST_LIFE }; });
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
    const { b, ax, ay } = padRead(pad);
    const mag = Math.hypot(ax, ay);
    let bits = 0;
    if (mag > PAD_STICK_MIN) {
      if (ax < -mag * PAD_RATIO_X) bits |= IN.LEFT;
      if (ax > mag * PAD_RATIO_X) bits |= IN.RIGHT;
      if (ay < -mag * PAD_RATIO_Y) bits |= IN.UP;
      if (ay > mag * PAD_RATIO_Y) bits |= IN.DOWN;
    }
    if (b(14)) bits |= IN.LEFT;
    if (b(15)) bits |= IN.RIGHT;
    if (b(12)) bits |= IN.UP;
    if (b(13)) bits |= IN.DOWN;
    if (b(2)) bits |= IN.LIGHT;
    if (b(3)) bits |= IN.HEAVY;
    if (b(0)) bits |= IN.KICK;
    if (b(1)) bits |= IN.SPECIAL;
    if (b(5) || b(6)) bits |= IN.BLOCK;
    if (b(7)) bits |= IN.SUPER;
    if (b(4)) bits |= IN.DASH;
    if (b(9) || b(8)) bits |= IN.START;
    if (bits) { this.lastDevice = 'pad'; this.lastPad = pad; }
    return bits;
  },

  pads() {
    const out = [];
    let list = [];
    // aberto por http na rede local, alguns navegadores recusam controles: o jogo segue no teclado
    try { if (typeof navigator !== 'undefined' && navigator.getGamepads) list = navigator.getGamepads() || []; } catch (err) { list = []; }
    for (const p of list) if (p && p.connected) out.push(p);
    return out;
  },

  // cada controle novo fica com o primeiro lado livre; quem desconecta guarda o lugar até outro precisar dele
  assignPads(list = this.pads()) {
    const live = new Set(list.map(p => p.index));
    for (const p of list) {
      if (this.slots.includes(p.index)) continue;
      let i = this.slots.indexOf(null);
      if (i < 0) i = this.slots.findIndex(ix => !live.has(ix));
      if (i >= 0) this.slots[i] = p.index;
    }
    return list;
  },
  padOf(slot, list = this.pads()) { return list.find(p => p.index === this.slots[slot]) || null; },
  swapPads() { this.slots = [this.slots[1], this.slots[0]]; },

  // nomes dos botões do jogador: o último aparelho usado manda (na lista de golpes e nos controles)
  labels() {
    if (this.lastDevice === 'pad' && this.lastPad) return PAD_LABELS[padKind(this.lastPad)];
    return KEY_LABELS;
  },
  // linhas para a tela de controles
  status() {
    const list = this.pads();
    return list.map(p => {
      const s = this.slots.indexOf(p.index);
      return `${s >= 0 ? `P${s + 1}` : '--'}: ${PAD_LABELS[padKind(p)].name}`;
    });
  },

  // vibração, onde o aparelho e o navegador suportam (quem não suporta só ignora)
  rumble(slot, strong, weak, ms) {
    if (!this.rumbleOn) return;
    const list = this.pads();
    const targets = this.mode === 'solo' ? (slot === 0 ? list : []) : [this.padOf(slot, list)];
    for (const p of targets) {
      const act = p && p.vibrationActuator;
      if (!act || !act.playEffect) continue;
      const done = act.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak });
      if (done && done.catch) done.catch(() => { /* aparelho recusou: sem vibração, a luta segue */ });
    }
  },

  // estado de cada jogador neste quadro (teclado + gamepad + toque)
  poll() {
    const res = [this.latch[0], this.latch[1]];
    this.latch[0] = 0; this.latch[1] = 0;
    for (const code of this.down) {
      res[0] |= this.keyBits(0, code);
      res[1] |= this.keyBits(1, code);
    }
    const pads = this.assignPads();
    if (this.mode === 'solo') { for (const p of pads) res[0] |= this.padBits(p); }
    else { res[0] |= this.padBits(this.padOf(0, pads)); res[1] |= this.padBits(this.padOf(1, pads)); }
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
    for (const p of this.assignPads()) {
      const { b, ax, ay } = padRead(p);
      if (ay < -0.6 || b(12)) held |= 1;
      if (ay > 0.6 || b(13)) held |= 2;
      if (ax < -0.6 || b(14)) held |= 4;
      if (ax > 0.6 || b(15)) held |= 8;
      if (b(0)) held |= 16;
      if (b(1)) held |= 32;
      if (b(9)) held |= 64;
      if (b(3) || b(2)) held |= 128;
    }
    if (held) this.lastDevice = 'pad';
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
