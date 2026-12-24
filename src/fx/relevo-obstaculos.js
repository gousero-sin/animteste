// Relevo 3D dos obstáculos sólidos (só apresentação; a simulação está em src/engine/obstaculos.js). Para cada cenário
// com obstáculo, embrulha a ficha do Relevo dele (src/relevo/<id>.js) sem mexer nela: o build monta os modelos do
// Blender (tools/relevo/pecas/obstaculos.py e o obelisco de mar.py) nas posições das zonas, e o step segue o estado lido
// em G.M.obsS: a barricada troca de inteira para rachada no 1º golpe e para destroços quando quebra; a coluna racha,
// tomba girando no pé durante a queda da simulação e fica deitada até ser reerguida; o muro baixo é fixo.
// Nada daqui volta para a simulação. Carrega depois de src/fx/relevo-fixos.js (embrulho sobre embrulho).
'use strict';

(() => {
  if (typeof Relevo === 'undefined' || typeof obsZonesOf !== 'function') return;

  const Z_LANE = -46;     // profundidade das peças na faixa da luta (atrás dos lutadores, no mesmo plano)
  const LOOKS = {
    'caixotes-beco': { tint: [176, 166, 156], ink: 0x1a1612 },
    'caixotes-mercado': { tint: [255, 236, 206], ink: 0x2a1a10 },
    'caixotes-cais': { tint: [206, 206, 196], ink: 0x1a1a1e },
    'coluna-santuario': { tint: [255, 238, 214], ink: 0x2a2218 },
    'coluna-templo': { tint: [214, 224, 240], ink: 0x1c2030 },
    obelisco: { tint: null, ink: 0x3a2416 },
    mureta: { tint: null, ink: 0x1c2030 },
    'rocha-baixa': { tint: null, ink: 0x10161a },
  };
  const OB_SCALE = 400 / 435;          // obelisco do Blender (435 de altura) na altura da coluna da simulação
  const COL_FOOT = typeof OBS_COLUNA === 'object' ? OBS_COLUNA.foot : 24;
  const COL_FALL = typeof OBS_COLUNA === 'object' ? OBS_COLUNA.fall : 36;

  const lookOf = z => LOOKS[z.look] || { tint: null, ink: 0x141418 };
  const obsOf = (G, z) => {
    const S = G && G.M && G.M.obsS;
    if (!S) return null;
    return S.list.find(f => f.type === z.type && f.cx === z.x) || null;
  };

  // rachadura desenhada (o obelisco não tem peça rachada): lâminas escuras finas na face da frente
  function cracks(R, parent, z, pts) {
    const T = R.T, grp = R.group({ parent, at: [0, 0, z] });
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0);
      R.solid(new T.BoxGeometry(2.4, L, 2), [26, 22, 18], { parent: grp, at: [(x0 + x1) / 2, (y0 + y1) / 2, 0], rot: [0, 0, -Math.atan2(x1 - x0, y1 - y0)], ink: false });
    }
    grp.visible = false;
    return grp;
  }

  function buildBarricada(R, z) {
    const L = lookOf(z), at = [z.x, 0, Z_LANE], o = { at, tint: L.tint || undefined, ink: 1.8, inkColor: L.ink };
    // a frente do modelo (ripas, diagonal, cantoneiras) olha para a câmera; não espelha (o verso não tem ripas)
    const whole = R.model('barricada', o);
    const cracked = R.model('barricada-rachada', o);
    const wreck = R.model('barricada-destrocos', o);
    cracked.visible = false; wreck.visible = false;
    return { type: 'barricada', z, whole, cracked, wreck, kick: 0, rise: 1, st: -1 };
  }

  function buildColuna(R, z) {
    const L = lookOf(z), ob = z.look === 'obelisco';
    const base = { tint: L.tint || undefined, ink: 2.0, inkColor: L.ink };
    // pivô da queda: o grupo gira em volta do pé da coluna; o modelo fica deslocado dentro dele
    const pivot = R.group({ at: [z.x, 0, Z_LANE] });
    const inner = R.group({ parent: pivot, at: [0, 0, 0] });
    let whole, cracked, fallen;
    if (ob) {
      whole = R.model('obelisco', { ...base, parent: inner, scale: OB_SCALE });
      cracked = cracks(R, inner, 30, [[-6, 60], [8, 130], [-2, 190], [10, 260], [2, 330]]);
      fallen = R.group({ at: [z.x, 0, Z_LANE] });
      R.model('obeliscoToco', { ...base, parent: fallen, scale: 0.86 });
      R.model('obeliscoTombado', { ...base, parent: fallen, at: [34, 27, 0], rot: [0, 0, -Math.PI / 2], scale: 0.92 });
    } else {
      whole = R.model('coluna', { ...base, parent: inner });
      cracked = R.model('coluna-rachada', { ...base, parent: inner });
      fallen = R.model('coluna-tombada', { ...base, at: [z.x, 0, Z_LANE], scale: [0.95, 1, 1] });
    }
    cracked.visible = false; fallen.visible = false;
    return { type: 'coluna', z, ob, pivot, inner, whole, cracked, fallen, a: 0, dir: 1, rise: 1, st: -1 };
  }

  function buildMuro(R, z) {
    const L = lookOf(z), name = z.look === 'rocha-baixa' ? 'rocha-baixa' : 'mureta';
    const g = R.model(name, { at: [z.x, 0, Z_LANE + 6], tint: L.tint || undefined, ink: 1.8, inkColor: L.ink, scale: name === 'rocha-baixa' ? 1 : [0.92, 1, 1] });
    return { type: 'muro', z, g };
  }

  const PARTS = ['whole', 'cracked', 'wreck', 'pivot', 'fallen', 'g'];
  const BUILD = { barricada: buildBarricada, coluna: buildColuna, muro: buildMuro };

  // ---------- estado da simulação → peças ----------
  function stepBarricada(p, f, dt, t) {
    const st = f ? (f.st === 1 ? 2 : f.hits > 0 ? 1 : 0) : 0;
    p.whole.visible = st === 0; p.cracked.visible = st === 1; p.wreck.visible = st === 2;
    p.kick = Math.max(0, p.kick - dt * 5);
    const live = st === 0 ? p.whole : p.cracked;
    live.position.x = p.z.x + Math.sin(t * 70) * p.kick * 3;
    live.rotation.z = Math.sin(t * 53) * p.kick * 0.02;
    // remontada: os caixotes sobem do chão em vez de aparecer de estalo
    if (p.st === 2 && st === 0) p.rise = 0;
    p.rise = Math.min(1, p.rise + dt * 3);
    p.whole.scale.y = 0.2 + 0.8 * (1 - (1 - p.rise) * (1 - p.rise));
    p.st = st;
  }

  function stepColuna(p, f, dt) {
    const st = f ? f.st : 0;
    const cracked = !!f && st === 0 && f.hits >= f.crack;
    if (st === 1) {
      // tombando: o grupo gira em volta do pé para o lado da queda, acelerando (a simulação conta os quadros)
      p.dir = f.dir;
      const k = Math.min(1, f.t / COL_FALL);
      p.a = k * k * (Math.PI / 2 - 0.08);
      p.pivot.position.x = p.z.x + p.dir * COL_FOOT;
      p.inner.position.x = -p.dir * COL_FOOT;
      p.pivot.rotation.z = -p.dir * p.a;
    } else {
      p.pivot.position.x = p.z.x; p.inner.position.x = 0; p.pivot.rotation.z = 0; p.a = 0;
    }
    if (p.st === 2 && st === 0) p.rise = 0;
    p.rise = Math.min(1, p.rise + dt * 2.2);
    p.pivot.scale.y = 0.15 + 0.85 * (1 - (1 - p.rise) * (1 - p.rise));
    p.pivot.visible = st !== 2;
    p.whole.visible = !cracked || p.ob;
    p.cracked.visible = cracked || (st === 1);
    if (!p.ob && st === 1) p.whole.visible = false;
    p.fallen.visible = st === 2;
    if (st === 2) {
      p.dir = f.dir;
      p.fallen.rotation.y = p.dir < 0 ? Math.PI : 0;
      p.fallen.position.x = p.z.x;
    }
    p.st = st;
  }

  function stepPiece(p, f, dt, t) {
    if (p.type === 'barricada') stepBarricada(p, f, dt, t);
    else if (p.type === 'coluna') stepColuna(p, f, dt);
  }

  function onObs(R, S, e) {
    for (const p of S.pieces) {
      const cx = p.z.x;
      if (Math.abs((e.x || 0) - cx) > 140 && e.type !== 'obsColumnLand') continue;
      if (p.type === 'barricada' && (e.type === 'obsCrack' || e.type === 'obsBlock')) p.kick = 1;
      if (p.type === 'barricada' && e.type === 'obsBreak') R.push(cx, 60, 260, 500);
      if (p.type === 'coluna' && e.type === 'obsColumnLand' && Math.abs(e.x - cx) < 1) {
        R.push(cx + e.dir * 200, 40, 420, 800);
        R.flash(cx + e.dir * 200, 40, [240, 220, 190], 4, 0.3);
      }
    }
  }

  function wrap(id) {
    const base = Relevo.defs[id];
    const zones = obsZonesOf(id);
    if (!base || base.obsWrapped || !zones.length) return;
    Relevo.defs[id] = Object.assign({}, base, {
      obsWrapped: true,
      build(R) {
        const st = (base.build ? base.build(R) : null) || {};
        st.obsPieces = { pieces: zones.map(z => BUILD[z.type](R, z)) };
        return st;
      },
      reset(R, st) {
        if (base.reset) base.reset(R, st);
        for (const p of st.obsPieces.pieces) { p.st = -1; p.rise = 1; p.kick = 0; }
      },
      step(R, st, dt, t, G) {
        if (base.step) base.step(R, st, dt, t, G);
        for (const p of st.obsPieces.pieces) {
          const f = obsOf(G, p.z);
          // sem a chave Regras de palco o obstáculo não existe na luta: a peça some
          if (!f) { for (const k of PARTS) if (p[k]) p[k].visible = false; continue; }
          if (p.g) p.g.visible = true;
          stepPiece(p, f, dt, t);
        }
      },
      onEvent(R, st, e, G) {
        if (base.onEvent) base.onEvent(R, st, e, G);
        if (e && typeof e.type === 'string' && e.type.startsWith('obs')) onObs(R, st.obsPieces, e);
        void G;
      },
    });
  }

  for (const id of Object.keys(Relevo.defs)) wrap(id);
})();
