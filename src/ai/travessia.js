// Decisões da CPU para as mecânicas de Mei e Qiu. Todas passam pela entrada normal.
"use strict";

function travessiaAiPrep(AI, F, O, dist) {
  if (F.char !== "bianlian" || F.st !== "attack" || F.mv !== "SN" ||
      F.blnMask?.ready !== 0 || F.mf < 4 || F.mf > 5) return;
  if (F.mf === 4) return 0; // solta antes da nova borda, mesmo se o plano ainda segurava especial
  if (dist > 138 || O.y < -70 || inAt(F, 0) & IN.SPECIAL) return;
  const looksForParry = AI.model.parried > 0 || AI.blnParries > 0;
  if (aiRand(AI) < (looksForParry ? 0.78 : 0.45)) return IN.SPECIAL;
}

function wqiAiRespond(AI, F, O) {
  if (O.char !== "weiqi" || O.st !== "attack" || O.mv !== "SD~C" || !aiFree(F)) return;
  const trap = O.wqiIntent;
  if (trap?.kind !== "capture" || F.x <= trap.min || F.x >= trap.max) return;
  if (O.mf < AI.cfg.react || O.mf >= WQI_CAPTURE_FRAME || F.y < 0) return;
  if (AI.wqiWarning !== O.aseq) {
    AI.wqiWarning = O.aseq;
    const roll = aiRand(AI);
    AI.wqiResponse = roll < AI.cfg.evade + 0.22 ? "jump" :
      roll < AI.cfg.evade + 0.22 + AI.cfg.block ? "block" : "";
  }
  if (AI.wqiResponse === "jump") return IN.UP;
  if (AI.wqiResponse === "block") return IN.DOWN | IN.BLOCK;
}
