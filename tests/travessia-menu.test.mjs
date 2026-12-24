// Contratos do seletor e do grimório dos dois heróis da Travessia.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const read = file => fs.readFileSync(new URL("../src/ui/" + file, import.meta.url), "utf8");
const S = vm.runInNewContext(
  ["menus.js", "select.js", "movetips.js"].map(read).join("\n;\n") +
  "\n;({ ROSTER_ORDER, CHAPTER_SPEC, HOME_STAGE, MOVE_TIPS, StageScreen })",
  { SCREENS: {}, STAGE_ORDER: ["storm", "temple", "telhados"],
    Settings: { data: { stage: "storm" } }, makeFighterView: () => ({}) },
);

for (const [id, school, home] of [
  ["bianlian", "marciais", "telhados"],
  ["weiqi", "arcanos", "temple"],
]) {
  test(`${id} tem um cartão, a categoria e a arena de casa da ficha`, () => {
    assert.equal(S.ROSTER_ORDER.filter(i => i === id).length, 1);
    assert.deepEqual(Array.from(S.CHAPTER_SPEC.filter(s => s.ids?.includes(id)), s => s.id), [school]);
    assert.equal(S.HOME_STAGE[id], home);
    S.StageScreen.enter({ pick: [id, "tide"] });
    assert.equal(S.StageScreen.sel, ["storm", "temple", "telhados"].indexOf(home));
  });

  test(`${id} tem dez dicas de especiais no grimório`, () => {
    const tips = S.MOVE_TIPS[id];
    assert.deepEqual(Object.keys(tips).sort(), ["HB", "HD", "JS", "JSD", "SB", "SD", "SF", "SN", "SU", "X"]);
    assert.ok(Object.values(tips).every(tip => tip.length > 40));
  });
}
