// Relevo 3D das cordas, tirolesas e pêndulos (só apresentação; a simulação está em src/engine/cordas.js). Para cada
// cenário com zona de corda, embrulha a ficha do Relevo dele (src/relevo/<id>.js) sem mexer nela: o build monta os
// modelos do Blender (tools/relevo/pecas/cordas.py) nas posições das zonas e o step lê G.M.crdS a cada quadro:
//  - a corda é feita de gomos (corda-gomo, cipo-gomo, corrente-elo) instanciados ao longo da linha: solta, segue o
//    ângulo da simulação com uma barriga leve; segurada, vai reta da âncora até as mãos do esqueleto resolvido e o
//    resto pende abaixo delas;
//  - a tirolesa tem a âncora alta, o cabo em gomos, o batente, a estaca e a roldana que corre na fração da simulação;
//  - o pêndulo gira em volta do pivô no ângulo da simulação, com a corrente de elos e o peso (âncora, gancho, sino).
// Sem a chave Regras de palco (G.M.crdS nulo) nada disso aparece e o cenário fica como era (a âncora decorativa do
// Convés volta). Carrega depois de todas as fichas de src/relevo/ (o embrulho precisa da ficha pronta).
'use strict';

(() => {
  if (typeof Relevo === 'undefined' || typeof crdExtraZones !== 'function') return;

  const Z_ROPE = -14;           // profundidade das cordas: logo atrás dos lutadores, que pegam nelas
  const Z_PEND = -30;           // o pêndulo um pouco mais atrás (passa por trás de quem ele acerta)
  const MAX_SEG = 72;           // gomos por corda (o comprimento máximo é ~45 gomos; sobra para a cauda)
  // gomo de cada visual: modelo, passo ao longo da linha e cor por cima da textura
  const SEG = {
    cordame: { name: 'corda-gomo', pitch: 20, scale: 1.5 },
    cipo: { name: 'cipo-gomo', pitch: 20, scale: 1.4 },
    corrente: { name: 'corrente-elo', pitch: 14, twist: true, scale: 1.3 },
    'corda-abismo': { name: 'corda-gomo', pitch: 20, tint: [196, 182, 236], scale: 1.5 },
    'varal-tirolesa': { name: 'corda-gomo', pitch: 20, tint: [236, 226, 204], scale: 0.34, ink: 0.9 },
    'cabo-telhado': { name: 'corda-gomo', pitch: 20, tint: [120, 124, 134], scale: 0.28, ink: 0.9 },
  };
  // topo de cada corda: o que segura a âncora da simulação
  const TOP = { cordame: 'moitao', cipo: 'cipo-galho', corrente: 'guindaste-carro', 'corda-abismo': 'ancora-rocha' };
  // peso de cada pêndulo: modelo, escala, altura do modelo (o centro do peso fica no centro da simulação), topo
  const BOB = {
    ancora: { name: 'ancora', scale: 0.62, h: 182, fromTop: false, top: 'moitao' },
    gancho: { name: 'gancho-guindaste', scale: 0.85, h: 139, fromTop: true, top: 'guindaste-carro' },
    sino: { name: 'sino-templo', scale: 0.82, h: 140, fromTop: true, top: 'sino-trave' },
  };

  let TMP = null;
  const tmp = R => TMP || (TMP = new R.T.Object3D());

  // gomos instanciados de um visual (count muda a cada quadro)
  function segMesh(R, look, parent) {
    const s = SEG[look] || SEG.cordame;
    const list = Array.from({ length: MAX_SEG }, () => ({ at: [0, -9999, 0], scale: 0.001 }));
    const g = R.models(s.name, list, { parent, tint: s.tint, ink: s.ink || 1.8, inkColor: 0x14120e });
    const parts = [];
    g.traverse(o => { if (o.isInstancedMesh) { o.frustumCulled = false; parts.push(o); } });
    return { g, parts, s };
  }

  // espalha gomos ao longo da linha pts (coordenadas do Relevo: y para cima), a partir do gomo i0; devolve o próximo
  function lay(R, seg, pts, z, i0) {
    const o = tmp(R), pitch = seg.s.pitch, sc = seg.s.scale || 1;
    let i = i0;
    o.rotation.order = 'ZYX';
    for (let k = 0; k + 1 < pts.length && i < MAX_SEG; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1];
      const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy);
      if (len < 0.5) continue;
      const n = Math.max(1, Math.round(len / pitch)), piece = len / n, a = Math.atan2(-dx, dy);
      for (let j = 0; j < n && i < MAX_SEG; j++, i++) {
        o.position.set(ax + dx * j / n, ay + dy * j / n, z);
        o.rotation.set(0, seg.s.twist ? (i % 2) * Math.PI / 2 : (i * 2.1) % TAU, a);
        o.scale.set(sc, piece / pitch, sc);
        o.updateMatrix();
        for (const p of seg.parts) p.setMatrixAt(i, o.matrix);
      }
    }
    return i;
  }
  function finish(seg, n) {
    for (const p of seg.parts) { p.count = n; p.instanceMatrix.needsUpdate = true; }
  }

  // pontos da corda solta: da âncora à ponta no ângulo da simulação, com barriga para trás do balanço
  function freePts(e, n = 10) {
    const pts = [], sag = Math.max(-36, Math.min(36, -e.w * 26));
    for (let i = 0; i <= n; i++) {
      const t = i / n, d = e.L * t;
      const x = e.ax + d * Math.sin(e.th) + sag * Math.sin(Math.PI * t) * Math.cos(e.th);
      const y = e.ay + d * Math.cos(e.th);
      pts.push([x, -y]);
    }
    return pts;
  }

  function handsOf(G, slot) {
    const v = G && G.views && G.views[slot];
    if (!v || !v.S || !v.S.hF || !v.S.hB) return null;
    return [(v.S.hF[0] + v.S.hB[0]) / 2, (v.S.hF[1] + v.S.hB[1]) / 2];
  }

  // ---------- montagem ----------
  function buildCorda(R, z) {
    const root = R.group({ at: [0, 0, 0], layer: 'back' });
    const cx = (z.x0 + z.x1) / 2, ay = -(typeof z.ay === 'number' ? z.ay : -720);
    const top = TOP[z.look] || 'moitao';
    // o moitão e o carro do guindaste têm a corda saindo da base; o galho e a rocha, de baixo do meio
    R.model(top, { parent: root, at: [cx, ay + (top === 'cipo-galho' ? -6 : top === 'ancora-rocha' ? -4 : 0), Z_ROPE - (top === 'guindaste-carro' ? 4 : 0)] });
    if (top === 'moitao') R.solid(new R.T.CylinderGeometry(3, 3, 900, 6), [70, 62, 54], { parent: root, at: [cx, ay + 80 + 450, Z_ROPE], ink: 1 });
    const seg = segMesh(R, z.look, root);
    return { type: 'corda', z, root, seg, tail: 0 };
  }

  function buildTirolesa(R, z) {
    const root = R.group({ at: [0, 0, 0], layer: 'back' });
    const hx = z.hx, hy = -z.hy, lx = z.lx, ly = -z.ly, dir = lx > hx ? 1 : -1;
    R.model('tirolesa-ancora', { parent: root, at: [hx, hy, Z_ROPE], rot: [0, dir > 0 ? 0 : Math.PI, 0] });
    R.model('tirolesa-estaca', { parent: root, at: [lx, ly, Z_ROPE], rot: [0, dir > 0 ? Math.PI : 0, 0] });
    const len = Math.hypot(lx - hx, ly - hy), ux = (lx - hx) / len, uy = (ly - hy) / len;
    const stopU = Math.max(0.1, Math.min(0.98, ((typeof z.stopY === 'number' ? z.stopY : -220) - z.hy) / (z.ly - z.hy)));
    R.model('tirolesa-batente', { parent: root, at: [hx + ux * len * stopU, hy + uy * len * stopU, Z_ROPE], rot: [0, 0, Math.atan2(uy, ux)] });
    // o cabo é fixo: gomos espalhados uma vez só
    const seg = segMesh(R, z.look, root);
    const end = [lx, ly + 24];
    finish(seg, lay(R, seg, [[hx, hy], end], Z_ROPE, 0));
    const trolley = R.group({ parent: root, at: [hx, hy, Z_ROPE + 2] });
    R.model('tirolesa-roldana', { parent: trolley });
    return { type: 'tirolesa', z, root, trolley, hx, hy, ux, uy, len };
  }

  function buildPendulo(R, z) {
    const B = BOB[z.look] || BOB.ancora;
    const cx = (z.x0 + z.x1) / 2, py = -(typeof z.py === 'number' ? z.py : -660), L = typeof z.L === 'number' ? z.L : 500;
    const root = R.group({ at: [0, 0, 0], layer: 'back' });
    R.model(B.top, { parent: root, at: [cx, py + (B.top === 'sino-trave' ? -6 : 0), Z_PEND - 6] });
    const piv = R.group({ parent: root, at: [cx, py, Z_PEND] });
    // corrente de elos do pivô até o topo do peso
    const h = B.h * B.scale, topY = -L + h / 2;
    const seg = segMesh(R, 'corrente', piv);
    finish(seg, lay(R, seg, [[0, 0], [0, topY]], 0, 0));
    if (B.fromTop) R.model(B.name, { parent: piv, at: [0, topY, 0], scale: B.scale, rot: [0, 0.4, 0] });
    else R.model(B.name, { parent: piv, at: [0, -L - h / 2, 0], scale: B.scale, rot: [0, -0.5, 0], ink: 2, inkColor: 0x10141c });
    const glow = z.look === 'sino' ? R.glow([255, 220, 150], 180, { parent: piv, at: [0, -L, 20], opacity: 0 }) : null;
    return { type: 'pendulo', z, root, piv, glow, ring: 0 };
  }

  const BUILD = { corda: buildCorda, tirolesa: buildTirolesa, pendulo: buildPendulo };

  // ---------- quadro a quadro ----------
  function elemOf(G, z) {
    const S = G && G.M && G.M.crdS;
    if (!S) return null;
    return S.list.find(e => e.type === z.type && e.x0 === z.x0) || null;
  }

  function stepCorda(R, p, e, G) {
    if (e.st === 1) {
      // rompida: o toco lá em cima
      const pts = [[e.ax, -e.ay], [e.ax + 6, -e.ay - 80]];
      finish(p.seg, lay(R, p.seg, pts, Z_ROPE, 0));
      return;
    }
    if (e.holder < 0) { finish(p.seg, lay(R, p.seg, freePts(e), Z_ROPE, 0)); return; }
    const sim = crdGrip(e, e.d);
    const h = handsOf(G, e.holder) || sim;
    // até as mãos, reto; o resto pende de lá (um pouco para trás do balanço)
    let n = lay(R, p.seg, [[e.ax, -e.ay], [h[0], -h[1]]], Z_ROPE, 0);
    const rest = e.L - e.d;
    if (rest > 10) {
      const tail = [h[0] - Math.sin(e.th) * rest * 0.25 - e.w * 18, h[1] + rest * 0.95];
      n = lay(R, p.seg, [[h[0], -h[1]], [(h[0] + tail[0]) / 2 + e.w * 6, -(h[1] + tail[1]) / 2], [tail[0], -tail[1]]], Z_ROPE - 2, n);
    }
    finish(p.seg, n);
  }

  function stepTirolesa(R, p, e) {
    const u = e.u;
    p.trolley.position.set(p.hx + p.ux * p.len * u, p.hy + p.uy * p.len * u, Z_ROPE + 2);
    p.trolley.rotation.z = Math.atan2(p.uy, p.ux) * 0.15 + (e.holder >= 0 ? Math.sin(e.u * 60) * 0.03 : 0);
  }

  function stepPendulo(R, p, e, dt) {
    p.piv.rotation.z = e.th;
    if (p.glow) { p.ring = Math.max(0, p.ring - dt * 1.2); p.glow.material.opacity = p.ring * 0.3; }
  }

  function onCrd(R, S, e) {
    for (const p of S.pieces) {
      const z = p.z;
      if (p.type === 'pendulo' && (e.type === 'crdStrike' || e.type === 'crdSwingHit') && e.kind === 'pendulo') {
        if (Math.abs(e.x - (z.x0 + z.x1) / 2) > (z.L || 600) + 80) continue;
        if (z.look === 'sino') { p.ring = 1; R.sfx('bellToll', e.power >= 1 ? 0.7 : 0.45, e.x); }
        else R.sfx('chainRattle', 0.45, e.x);
        R.flash(e.x, -e.y, z.look === 'sino' ? [255, 220, 150] : [255, 210, 160], e.type === 'crdSwingHit' ? 6 : 3, 0.25);
      }
      if (p.type === 'corda' && e.type === 'crdSnap' && e.kind === 'corda') R.flash(e.x, -e.y, [210, 190, 255], 5, 0.35);
    }
  }

  function wrap(id) {
    const base = Relevo.defs[id];
    const zones = crdExtraZones(id);
    if (!base || base.crdWrapped || !zones.length) return;
    Relevo.defs[id] = Object.assign({}, base, {
      crdWrapped: true,
      build(R) {
        const st = (base.build ? base.build(R) : null) || {};
        st.crdPieces = { pieces: zones.map(z => (BUILD[z.type] ? BUILD[z.type](R, z) : null)).filter(Boolean), on: null };
        return st;
      },
      reset(R, st) {
        if (base.reset) base.reset(R, st);
        st.crdPieces.on = null;
        for (const p of st.crdPieces.pieces) if (p.type === 'pendulo') p.ring = 0;
      },
      step(R, st, dt, t, G) {
        if (base.step) base.step(R, st, dt, t, G);
        const S = st.crdPieces, on = !!(G && G.M && G.M.crdS);
        if (S.on !== on) {
          S.on = on;
          for (const p of S.pieces) p.root.visible = on;
          // a âncora decorativa do Convés sai quando a de verdade (pêndulo) entra
          if (st.anchorPivot) st.anchorPivot.visible = !on;
        }
        if (!on) return;
        for (const p of S.pieces) {
          const e = elemOf(G, p.z);
          if (!e) continue;
          if (p.type === 'corda') stepCorda(R, p, e, G);
          else if (p.type === 'tirolesa') stepTirolesa(R, p, e);
          else stepPendulo(R, p, e, dt);
        }
      },
      onEvent(R, st, e, G) {
        if (base.onEvent) base.onEvent(R, st, e, G);
        if (st.crdPieces.on && e && typeof e.type === 'string' && e.type.startsWith('crd')) onCrd(R, st.crdPieces, e);
      },
    });
  }

  for (const id of Object.keys(Relevo.defs)) wrap(id);
})();
