import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('a seleção vertical mantém os cartões legíveis com mais de 16 opções', () => {
  const setup = `while (ROSTER_ORDER.length < 16) ROSTER_ORDER.push('test-' + ROSTER_ORDER.length);`;
  const api = `;({ SelectScreen, RANDOM_CARD })`;
  const S = vm.runInNewContext(`${read('src/ui/menus.js')}\n;${setup}\n${read('src/ui/select.js')}\n${api}`,
    { SCREENS: {}, Display: { W: 390, H: 844, portrait: true } });
  const cards = S.SelectScreen.layout().cards;
  const rows = Math.ceil((S.RANDOM_CARD + 1) / cards.cols);
  const gap = Math.max(6, cards.w * 0.012);
  const height = (cards.h - gap * (rows - 1)) / rows;
  assert.ok(height >= 45, `os cartões devem ter ao menos 45 px, mas têm ${height.toFixed(1)}`);
});
