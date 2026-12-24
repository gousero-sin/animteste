// Nitidez: teto de pixels da tela (src/engine/display.js) e degraus do pós-processamento (src/v4/kairos.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
function load() {
  const ctx = vm.createContext({ console, performance, innerWidth: 1512, innerHeight: 982, devicePixelRatio: 2, clamp: (v, a, b) => Math.min(b, Math.max(a, v)), lerp: (a, b, t) => a + (b - a) * t, addEventListener() {} });
  ctx.self = ctx.window = ctx;
  for (const f of ['src/vendor/three.min.js', 'src/engine/display.js', 'src/v4/kairos.js']) vm.runInContext(read(f), ctx);
  const [Display, Kairos] = vm.runInContext('[Display, Kairos]', ctx);
  Display.init({ width: 0, height: 0, getContext: () => ({ fillRect() {} }) });
  return { Display, Kairos };
}
const megapixels = D => D.W * D.H / 1e6;

test('a tela Retina começa em 2,4 MP e vai a 3,6 MP quando a placa tem folga', () => {
  const { Display } = load();
  assert.ok(Math.abs(megapixels(Display) - 2.4) < 0.01);
  Display.sharpen();
  assert.ok(Math.abs(megapixels(Display) - 3.6) < 0.01);
  Display.setQuality(0.8);
  assert.ok(Math.abs(megapixels(Display) - 3.6 * 0.64) < 0.01, 'a qualidade baixa a partir do teto');
});

test('pós lento desce por degraus e só no fim se desliga; quadro lento isolado não conta', () => {
  const { Kairos } = load();
  const slow = () => { for (let i = 0; i < 10; i++) Kairos.watchCost(30); };
  for (let i = 0; i < 9; i++) Kairos.watchCost(30);
  Kairos.watchCost(2);
  assert.equal(Kairos.scale, 1);
  slow(); assert.equal(Kairos.scale, 0.75);
  slow(); assert.equal(Kairos.scale, 0.55);
  assert.equal(Kairos.postOff, false);
  slow(); assert.equal(Kairos.postOff, true);
});

test('com o pós reduzido a tela é copiada já no tamanho menor; em escala cheia, direto do canvas do jogo', () => {
  const { Display, Kairos } = load();
  const drawn = [];
  Kairos.renderer = { setSize() {} };
  Kairos.tex = { image: null, needsUpdate: false, dispose() {} };
  Kairos.shrunk = { width: 0, height: 0 };
  Kairos.shrunkCtx = { drawImage: (...a) => drawn.push(a) };
  Kairos.sizeTo(1000, 600); Kairos.copyScreen();
  assert.equal(Kairos.tex.image, Display.canvas);
  assert.equal(drawn.length, 0);
  Kairos.scale = 0.55; Kairos.sizeTo(1000, 600); Kairos.copyScreen();
  assert.equal(Kairos.tex.image, Kairos.shrunk);
  assert.deepEqual([Kairos.shrunk.width, Kairos.shrunk.height, ...drawn[0].slice(1)], [550, 330, 0, 0, 550, 330]);
});

test('mesmo tamanho final com outra escala ainda troca a origem da cópia', () => {
  const { Kairos } = load();
  Kairos.renderer = { setSize() {} };
  Kairos.tex = { image: null, dispose() {} };
  Kairos.shrunk = { width: 0, height: 0 };
  Kairos.sizeTo(600, 300);
  Kairos.scale = 0.75; Kairos.sizeTo(800, 400);
  assert.equal(Kairos.tex.image, Kairos.shrunk);
});

test('a resolução muda com o dedo na alavanca: a direção continua a mesma', () => {
  const ctx = vm.createContext({ IN: { UP: 1, DOWN: 2, LEFT: 4, RIGHT: 8, LIGHT: 16, HEAVY: 32, KICK: 64, SPECIAL: 128, SUPER: 256, BLOCK: 512, DASH: 1024, ITEM: 2048 }, Input: { active: new Map(), touchBits: 0, touchLatch: 0 }, Screens: { taps: [] }, Math });
  const Touch = vm.runInContext(read('src/ui/touch.js') + '\n;Touch', ctx);
  Touch.visible = () => true;
  Touch.buttons = []; Touch.pause = { x: -999, y: -999, r: 1 };
  Touch.zone = { x: 0, y: 0, w: 500, h: 800 };
  Touch.stick = { ...Touch.stick, r: 62, cx: 120, cy: 600 };
  ctx.Input.active.set(1, { x: 160, y: 600, sx: 120, sy: 600 });
  Touch.update();
  assert.equal(ctx.Input.touchBits, 8);
  Touch.stick = { ...Touch.stick, r: 62 * 0.8, cx: 96, cy: 480 };
  Touch.rescale(0.8, 0.8);
  const p = ctx.Input.active.get(1);
  ctx.Input.active.set(1, { ...p, x: p.x + 1 });
  Touch.update();
  assert.equal(ctx.Input.touchBits, 8, 'continua só para a direita');
});
