// Câmera dinâmica: segue os dois lutadores, aproxima em trocas curtas, abre em saltos,
// treme nos impactos, dá "soco" de zoom e aceita enquadramentos cinematográficos.
'use strict';

const CAM_MARGIN = 250;      // folga de cada lado dos lutadores (unidades do mundo)
const CAM_MARGIN_TALL = 165; // a mesma folga na vista alta do celular em pé
const CAM_HEADROOM = 225;    // folga acima do lutador mais alto (unidades do mundo)
const CAM_EXTRA = 420;       // pontos extras de um lutador (cameraPoints) contam até essa distância dele

// folga acima de um lutador. Opcional por personagem: CHARS[id].cameraHeadroom vale no ar (rampa nos primeiros 60 u de
// altura); no chão, e para quem não declara o campo, é sempre CAM_HEADROOM.
function camHeadroom(F) {
  const C = typeof CHARS !== 'undefined' && F && CHARS[F.char];
  const h = C && C.cameraHeadroom;
  if (!h) return CAM_HEADROOM;
  return CAM_HEADROOM + (h - CAM_HEADROOM) * clamp(-F.y / 60, 0, 1);
}

const Camera = {
  x: 0, y: -160, s: 1,
  px: 0, py: -160, ps: 1,
  shakes: [],
  punch: 0,
  tilt: 0,
  over: null,   // { x, y, z (multiplicador de zoom relativo à altura), w (peso 0..1) }
  ready: false,

  // a tela mudou de resolução com a mesma forma: o zoom (em pixels) acompanha e o enquadramento não pula
  rescale(k) { this.s *= k; this.ps *= k; },

  frameFor(view, M) {
    const [A, B] = M.fighters;
    let minX = Math.min(A.x, B.x), maxX = Math.max(A.x, B.x);
    // antecipa a subida dos saltos para a câmera abrir antes de o lutador chegar ao topo
    const ya = A.y + Math.min(0, A.vy) * 0.2, yb = B.y + Math.min(0, B.vy) * 0.2;
    let top = Math.min(ya - camHeadroom(A), yb - camHeadroom(B));
    // pontos extras que um lutador pede para enquadrar (CHAR_DEFS.<id>.cameraPoints(F) → [[x, y], ...]: uma peça que voou
    // longe), até CAM_EXTRA além dele
    for (const F of M.fighters) {
      const C = CHARS[F.char], pts = C && C.cameraPoints ? C.cameraPoints(F) : null;
      if (!pts) continue;
      for (const p of pts) {
        const x = clamp(p[0], F.x - CAM_EXTRA, F.x + CAM_EXTRA);
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        top = Math.min(top, Math.max(p[1], F.y - CAM_EXTRA) - 60);
      }
    }
    // vista alta (celular em pé): a faixa é estreita, então a folga dos lados encolhe e os lutadores crescem
    const margin = view.h > view.w ? CAM_MARGIN_TALL : CAM_MARGIN;
    const reqW = (maxX - minX) + margin * 2;
    const reqH = Math.max(-top + 100, 400);
    // a câmera mostra um pedaço das paredes quando a luta encosta nelas
    const edge = ARENA.half + 70;
    const sMax = view.h / 370, sMin = Math.min(view.h / 920, view.w / (edge * 2));
    const s = clamp(Math.min(view.w / reqW, view.h / reqH), sMin, sMax);
    const halfW = view.w / 2 / s;
    const x = halfW >= edge ? 0 : clamp((minX + maxX) / 2, -edge + halfW, edge - halfW);
    let y = -(0.3 * view.h) / s;
    const visTop = y - view.h / 2 / s;
    if (top - 50 < visTop) y = top - 50 + view.h / 2 / s;
    return { x, y, s };
  },

  reset(view, M) {
    const t = this.frameFor(view, M);
    this.x = this.px = t.x; this.y = this.py = t.y; this.s = this.ps = t.s;
    this.shakes.length = 0; this.punch = 0; this.over = null; this.ready = true;
  },

  update(view, M) {
    if (!this.ready) this.reset(view, M);
    this.px = this.x; this.py = this.y; this.ps = this.s;
    let t = this.frameFor(view, M);
    if (this.over && this.over.w > 0) {
      const o = this.over, base = view.h / 520;
      t = { x: lerp(t.x, o.x, o.w), y: lerp(t.y, o.y, o.w), s: lerp(t.s, base * (o.z || 1), o.w) };
    }
    const k = r => 1 - Math.exp(-r * DT);
    const fast = this.over ? 10 : 7;
    this.x += (t.x - this.x) * k(fast);
    this.y += (t.y - this.y) * k(this.over ? 10 : t.y < this.y ? 9 : 5);
    const zr = t.s < this.s ? 9 : 2.6; // abre rápido, fecha devagar
    this.s += (t.s - this.s) * k(this.over ? 9 : zr);
    this.punch *= Math.exp(-7 * DT);
    for (const sh of this.shakes) sh.age += DT;
    this.shakes = this.shakes.filter(sh => sh.age < sh.life);
  },

  shake(amp, life = 0.32, freq = 34) {
    this.shakes.push({ amp, life, freq, age: 0, seed: Math.random() * 100 });
    if (this.shakes.length > 8) this.shakes.shift();
  },
  kick(amount) { this.punch = Math.min(0.25, this.punch + amount); },

  // instantâneo interpolado para desenhar entre passos
  snap(view, alpha) {
    const x = lerp(this.px, this.x, alpha), y = lerp(this.py, this.y, alpha);
    const s = lerp(this.ps, this.s, alpha) * (1 + this.punch);
    let ox = 0, oy = 0, rot = this.tilt;
    const K = view.h / 1080;
    for (const e of this.shakes) {
      const d = Math.pow(1 - e.age / e.life, 2) * e.amp * K;
      ox += d * Math.sin(e.age * e.freq * TAU + e.seed);
      oy += d * Math.cos(e.age * e.freq * 5.1 * 1.13 + e.seed * 2.7);
      rot += d * 0.0009 * Math.sin(e.age * e.freq * 3.7 + e.seed) / Math.max(0.3, K);
    }
    const out = { x, y, s, ox, oy, rot };
    if (typeof Kairos !== 'undefined' && (typeof Display === 'undefined' || view === Display.view)) Kairos.applyCamera(out);
    return out;
  },

  apply(ctx, view, c) {
    const mx = view.x + view.w / 2 + c.ox, my = view.y + view.h / 2 + c.oy;
    const a = Math.cos(c.rot) * c.s, b = Math.sin(c.rot) * c.s;
    ctx.setTransform(a, b, -b, a, mx - (a * c.x - b * c.y), my - (b * c.x + a * c.y));
  },

  toScreen(view, c, wx, wy) {
    return [view.x + view.w / 2 + c.ox + (wx - c.x) * c.s, view.y + view.h / 2 + c.oy + (wy - c.y) * c.s];
  },
};
