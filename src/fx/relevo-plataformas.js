// Relevo 3D das plataformas de mão única (só apresentação; a simulação está em src/engine/plataformas.js). Para cada
// cenário com plataforma, embrulha a ficha do Relevo dele (src/relevo/<id>.js) sem mexer nela: o build monta o beiral
// com os modelos do Blender (tools/relevo/pecas/plataformas.py) na posição da zona:
//  - módulos de 110 de telhas (beiral-telhas) e de viga (beiral-viga) lado a lado de x0 a x1, com o TOPO DAS TELHAS
//    exatamente na altura do topo da simulação (o pé de quem está em cima pisa nele);
//  - as duas pontas viradas para cima (beiral-ponta, a direita girada meia volta), os esteios sob a viga
//    (beiral-esteio, esticados até ela) e uma mão-francesa em cada esteio (beiral-mao);
//  - tudo na camada de trás: o beiral nunca cobre os lutadores.
// Sem a chave Regras de palco (G.M.pltS nulo) o beiral some e o cenário fica como era. Carrega depois de todas as
// fichas de src/relevo/.
'use strict';

(() => {
  if (typeof Relevo === 'undefined' || typeof pltExtraZones !== 'function') return;

  const MOD = 110;          // largura de um módulo (tools/relevo/pecas/plataformas.py)
  const BEAM = 40;          // fundo da viga abaixo do topo
  const POST_H = 200;       // altura do esteio no Blender
  const POST_IN = 34;       // esteio a 34 da borda
  const POST_Z = 22;        // esteios na profundidade da viga (frente do plano da luta, camada de trás)
  const INK = 0x2a1610;

  // escada de incêndio do Beco: o modelo da escada de tools/relevo/pecas/mar.py (patamar de 160 com o piso de grade
  // em z = 205,2), esticado em x até a largura da zona e em altura até o topo; o lance desce para a esquerda
  const ESC_W = 160, ESC_TOP = 205.2;
  function buildEscada(R, z) {
    const root = R.group({ at: [0, 0, 0], layer: 'back' });
    const sx = (z.x1 - z.x0) / ESC_W, sy = z.h / ESC_TOP;
    R.model('escadaIncendio', { parent: root, at: [(z.x0 + z.x1) / 2, 0, 0], scale: [sx, sy, sx], ink: 1.6, inkColor: 0x1c1418 });
    return { z, root };
  }

  function build(R, z) {
    if (z.look === 'escada') return buildEscada(R, z);
    const root = R.group({ at: [0, 0, 0], layer: 'back' });
    const h = z.h, w = z.x1 - z.x0;
    const n = Math.max(1, Math.round(w / MOD));
    const k = w / (n * MOD);          // estica um pouco os módulos para fechar a largura exata
    const at = [];
    for (let i = 0; i < n; i++) at.push({ at: [z.x0 + (i + 0.5) * MOD * k, h, 0], scale: [k, 1, 1] });
    R.models('beiral-telhas', at, { parent: root, ink: 1.4, inkColor: INK });
    R.models('beiral-viga', at, { parent: root, ink: 1.4, inkColor: INK });
    R.model('beiral-ponta', { parent: root, at: [z.x0, h, 0], ink: 1.4, inkColor: INK });
    R.model('beiral-ponta', { parent: root, at: [z.x1, h, 0], rot: [0, Math.PI, 0], ink: 1.4, inkColor: INK });
    const postK = Math.max(0.2, (h - BEAM) / POST_H);
    for (const [px, s] of [[z.x0 + POST_IN, 1], [z.x1 - POST_IN, -1]]) {
      R.model('beiral-esteio', { parent: root, at: [px, 0, POST_Z], scale: [1, postK, 1], ink: 1.6, inkColor: INK });
      R.model('beiral-mao', { parent: root, at: [px, h - BEAM, POST_Z], rot: [0, s > 0 ? 0 : Math.PI, 0], ink: 1.4, inkColor: INK });
    }
    return { z, root };
  }

  function wrap(id) {
    const base = Relevo.defs[id];
    const zones = pltExtraZones(id);
    if (!base || base.pltWrapped || !zones.length) return;
    Relevo.defs[id] = Object.assign({}, base, {
      pltWrapped: true,
      build(R) {
        const st = (base.build ? base.build(R) : null) || {};
        st.pltPieces = { pieces: zones.map(z => build(R, z)), on: null };
        return st;
      },
      reset(R, st) {
        if (base.reset) base.reset(R, st);
        st.pltPieces.on = null;
      },
      step(R, st, dt, t, G) {
        if (base.step) base.step(R, st, dt, t, G);
        const S = st.pltPieces, on = !!(G && G.M && G.M.pltS);
        if (S.on === on) return;
        S.on = on;
        for (const p of S.pieces) p.root.visible = on;
      },
    });
  }

  for (const id of Object.keys(Relevo.defs)) wrap(id);
})();
