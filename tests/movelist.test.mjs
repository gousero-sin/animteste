// A lista de golpes cobre todo golpe visível com comando e frase, e os controles Xbox/DualSense
// chegam ao mesmo botão do jogo, mesmo fora do mapeamento padrão.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stubs = 'const Sound = { sfx() {} }, Music = { update() {} }, Settings = { data: {} }, Display = {}, Touch = {}, SCREENS = {}, UI = {}, GLYPH_FONT = "", FONT_UI = "";\nconst ROSTER_ORDER = Object.keys(CHAR_DEFS);';
const code = [...simFiles().map(f => fs.readFileSync(path.join(root, f), 'utf8')), stubs, fs.readFileSync(path.join(root, 'src/ui/movelist.js'), 'utf8')].join('\n;\n');
const pads = [];
const ctx = vm.createContext({ console, navigator: { getGamepads: () => pads }, addEventListener() {}, removeEventListener() {} });
const S = vm.runInContext(`${code}\n;({ buildRoster, CHARS, IN, Input, moveListRows, moveCommand, moveExplain, moveTip, KEY_LABELS, PAD_LABELS, ENGINE_VERSION, ENGINE_NAME })`, ctx);
S.buildRoster();

test('versão e nome do motor aparecem definidos', () => {
  assert.equal(S.ENGINE_VERSION, '4.5');
  assert.ok(S.ENGINE_NAME.length > 2);
});

for (const id of Object.keys(S.CHARS)) {
  test(`${id}: todo golpe visível entra na lista com comando e frase`, () => {
    const C = S.CHARS[id];
    const rows = S.moveListRows(C).filter(r => !r.header);
    const visible = Object.keys(C.moves).filter(k => !C.moves[k].hidden);
    assert.equal(rows.length, visible.length);
    assert.equal(new Set(rows.map(r => r.id)).size, rows.length, 'golpe repetido na lista');
    for (const r of rows) {
      assert.ok(S.moveCommand(r.id, S.KEY_LABELS, r.mv).length > 0, r.id);
      assert.ok((S.moveTip(id, r.id) || S.moveExplain(r.mv)).length > 5, r.id);
    }
  });
}

test('comandos saem na notação certa e com os botões do aparelho', () => {
  assert.equal(S.moveCommand('LF', S.KEY_LABELS), '→ J');
  assert.equal(S.moveCommand('KCB', S.KEY_LABELS), '← L ×3');
  assert.equal(S.moveCommand('LD2', S.KEY_LABELS), '↓ J › ↓ J');
  assert.equal(S.moveCommand('SN', S.PAD_LABELS.ps), '○');
  assert.equal(S.moveCommand('JHD', S.PAD_LABELS.xbox), 'no ar: ↓ Y');
  assert.equal(S.moveCommand('X', S.PAD_LABELS.xbox), 'RT');
});

test('golpe com comando próprio (frase) troca só os botões e entra no grupo FRASES', () => {
  assert.equal(S.moveCommand('SIV', S.PAD_LABELS.ps, { cmd: 'S › → S' }), '○ › → ○');
  assert.equal(S.moveCommand('SAR', S.PAD_LABELS.xbox, { cmd: 'no ar: ↓ S › ← S' }), 'no ar: ↓ B › ← B');
  const rows = S.moveListRows(S.CHARS.constantino).filter(r => !r.header && r.mv.frase);
  assert.equal(rows.length, 13, 'as 13 frases do Constantino aparecem');
  for (const r of rows) assert.equal(r.group, 'FRASES', r.id);
});

function pad(index, id, mapping, pressed = [], axes = [0, 0, 0, 0]) {
  const buttons = Array.from({ length: 18 }, (_, i) => ({ pressed: pressed.includes(i), value: pressed.includes(i) ? 1 : 0 }));
  return { index, id, mapping, connected: true, buttons, axes, vibrationActuator: null };
}

test('Xbox e DualSense no mapeamento padrão dão o mesmo golpe', () => {
  const { Input, IN } = S;
  const x = pad(0, 'Xbox Wireless Controller (045e)', 'standard', [2, 7]);
  const d = pad(1, 'DualSense Wireless Controller (054c)', 'standard', [2, 7]);
  assert.equal(Input.padBits(x), IN.LIGHT | IN.SUPER);
  assert.equal(Input.padBits(d), IN.LIGHT | IN.SUPER);
});

test('DualSense cru: quadrado é leve, xis é chute e a cruz vem do eixo', () => {
  const { Input, IN } = S;
  const raw = pad(0, '054c-0ce6-Wireless Controller', '', [0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.71]);
  assert.equal(Input.padBits(raw), IN.LIGHT | IN.LEFT);
  const k = pad(0, '054c-0ce6-Wireless Controller', '', [1], [0, 0, 0, 0, 0, 0, 0, 0, 0, 9]);
  assert.equal(Input.padBits(k), IN.KICK);
});

test('DualSense cru: as diagonais da cruz digital valem as duas direções', () => {
  const { Input, IN } = S;
  const at = v => Input.padBits(pad(0, '054c-0ce6-Wireless Controller', '', [], [0, 0, 0, 0, 0, 0, 0, 0, 0, v]));
  assert.equal(at(-1), IN.UP);
  assert.equal(at(-0.714), IN.UP | IN.RIGHT);
  assert.equal(at(-0.143), IN.DOWN | IN.RIGHT);
  assert.equal(at(0.143), IN.DOWN);
  assert.equal(at(0.428), IN.DOWN | IN.LEFT);
  assert.equal(at(1), IN.UP | IN.LEFT);
  assert.equal(at(1.286), 0);
});

test('cada controle fica com um jogador e desconectar não troca os lados', () => {
  const { Input, IN } = S;
  Input.mode = 'versus'; Input.slots = [null, null];
  const a = pad(0, 'Xbox 045e', 'standard', [0]), b = pad(1, 'DualSense 054c', 'standard', [1]);
  pads.length = 0; pads.push(a, b);
  let r = Input.poll();
  assert.equal(r[0], IN.KICK); assert.equal(r[1], IN.SPECIAL);
  pads.length = 0; pads.push(b); // o Xbox caiu: o DualSense continua sendo o P2
  r = Input.poll();
  assert.equal(r[0], 0); assert.equal(r[1], IN.SPECIAL);
  pads.length = 0; pads.push(a, b); // voltou no mesmo lugar
  Input.swapPads();
  r = Input.poll();
  assert.equal(r[0], IN.SPECIAL); assert.equal(r[1], IN.KICK);
  pads.length = 0; Input.mode = 'solo'; Input.slots = [null, null];
});

test('analógico: zona morta ignora tremido e diagonal não pula sem querer', () => {
  const { Input, IN } = S;
  assert.equal(Input.padBits(pad(0, 'Xbox', 'standard', [], [0.3, 0.2, 0, 0])), 0);
  assert.equal(Input.padBits(pad(0, 'Xbox', 'standard', [], [0.9, -0.3, 0, 0])), IN.RIGHT);
  assert.equal(Input.padBits(pad(0, 'Xbox', 'standard', [], [0, -0.9, 0, 0])), IN.UP);
});
