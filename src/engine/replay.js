// Replay do golpe final: grava as entradas de cada quadro e um instantâneo do estado a cada
// segundo. Como a simulação é determinística, basta restaurar o instantâneo e re-simular.
'use strict';

const Replay = {
  inputs: [],   // { frame, a, b }
  snaps: [],    // { frame, M }
  maxInputs: 60 * 22,
  maxSnaps: 20,
  koFrame: -1,     // quadro do golpe final do último K.O. confirmado
  pendingKO: -1,   // golpe que zerou a vida (o K.O. só é confirmado no fim do quadro/cinemática)
  superFrame: -1,  // último super flash (para mostrar a cinemática inteira)
  failed: false,

  reset() {
    this.inputs.length = 0; this.snaps.length = 0;
    this.koFrame = -1; this.pendingKO = -1; this.superFrame = -1;
  },

  // chamado antes de cada passo da simulação
  record(M, inputs) {
    if (M.frame % 60 === 0) {
      try {
        this.snaps.push({ frame: M.frame, M: structuredClone(M) });
        if (this.snaps.length > this.maxSnaps) this.snaps.shift();
      } catch (err) {
        if (!this.failed) { this.failed = true; console.warn('replay: instantâneo falhou', err); }
      }
    }
    this.inputs.push({ frame: M.frame + 1, a: inputs[0] | 0, b: inputs[1] | 0 });
    if (this.inputs.length > this.maxInputs) this.inputs.shift();
  },

  markKO(frame) {
    this.koFrame = this.pendingKO >= 0 && this.pendingKO <= frame && frame - this.pendingKO < 600 ? this.pendingKO : frame;
    this.pendingKO = -1;
  },

  // estado restaurado alguns segundos antes do quadro alvo, com as entradas a reaplicar
  build(target, lead = 150) {
    if (target < 0 || !this.snaps.length || target < this.snaps[0].frame) return null;
    let snap = null;
    for (const s of this.snaps) if (s.frame <= target - lead) snap = s;
    if (!snap) snap = this.snaps[0];
    const byFrame = new Map(this.inputs.map(r => [r.frame, [r.a, r.b]]));
    if (!byFrame.has(snap.frame + 1)) return null;
    return { M: structuredClone(snap.M), start: snap.frame, target, inputs: byFrame };
  },
};
