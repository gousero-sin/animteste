// Exercita os comandos da CPU sem depender de aleatoriedade ou de estado visual.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const IN = { SPECIAL: 256, DOWN: 4, LEFT: 1, RIGHT: 2, JUMP: 1024, UP: 8, BLOCK: 512 };
const read = name => fs.readFileSync(new URL("../src/ai/" + name, import.meta.url), "utf8");

function hooks() {
  const ctx = {
    IN,
    WQI_CAPTURE_FRAME: 18,
    inAt: F => F.held || 0,
    aiRand: () => 0,
    aiFree: F => F.st === "idle",
  };
  return vm.runInNewContext(read("travessia.js") + ";({ travessiaAiPrep, wqiAiRespond })", ctx);
}

test("Mei solta especial e depois reaperta uma vez dentro da janela humana", () => {
  const S = hooks();
  const AI = { plan: [], cfg: { react: 6 }, model: { parried: 0 } };
  const F = { char: "bianlian", st: "attack", mv: "SN", mf: 4, held: IN.SPECIAL, blnMask: { ready: 0 } };
  const O = { x: 100, y: 0 };
  assert.equal(S.travessiaAiPrep(AI, F, O, 100), 0);
  assert.equal(S.travessiaAiPrep(AI, { ...F, mf: 5, held: 0 }, O, 100), IN.SPECIAL);
  assert.equal(S.travessiaAiPrep(AI, { ...F, mf: 5, blnMask: { ready: 149 } }, O, 100), undefined);
  assert.equal(S.travessiaAiPrep(AI, { ...F, mf: 9 }, O, 100), undefined);
});

test("CPU rival reage à linha de Qiu depois do atraso de leitura", () => {
  const { wqiAiRespond } = hooks();
  const AI = { cfg: { react: 6, evade: 0.2, block: 0.5 } };
  const F = { st: "idle", x: 250, y: 0 };
  const O = { char: "weiqi", aseq: 1, st: "attack", mv: "SD~C", mf: 5, wqiIntent: { kind: "capture", min: 120, max: 360, at: 249 } };
  assert.equal(wqiAiRespond(AI, F, O), undefined);
  assert.equal(wqiAiRespond(AI, F, { ...O, mf: 8 }), IN.UP);
  assert.equal(wqiAiRespond(AI, F, { ...O, mf: 18 }), undefined);
});
