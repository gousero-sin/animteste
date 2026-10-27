// Compila o elenco: rig, postura base e todas as animações (genéricas + próprias) de cada personagem.
'use strict';

function poseOverlay(seed, obj) {
  const out = Float32Array.from(seed);
  if (!obj) return out;
  const r = resolvePose(obj, null);
  for (let i = 0; i < NP; i++) if (!Number.isNaN(r.v[i])) out[i] = r.v[i];
  return out;
}

function buildRoster() {
  for (const id in CHAR_DEFS) {
    const D = CHAR_DEFS[id];
    const lib = D.poses;
    const seed = poseFromObject(lib.ready);
    const stats = Object.assign({ jumpPre: 3, airDashes: 1, airDashV: 1000, airDashF: 14, airDashInv: null, wallJumpX: 640 }, D.stats);
    const C = Object.assign({}, D, { stats, R: makeRig(D.rig), seed, lib, anims: {} });
    C.runPose = poseOverlay(seed, lib.run);
    C.guardPose = poseOverlay(seed, lib.guard);
    const defs = Object.assign({}, GENERIC_ANIMS, D.anims);
    for (const a in defs) C.anims[a] = compileAnim(defs[a], lib, seed, id + '.' + a);
    CHARS[id] = C;
    if (typeof compileMoves === 'function') compileMoves(C);
  }
  return CHARS;
}
