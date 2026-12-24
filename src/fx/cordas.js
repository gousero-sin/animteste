// Vista 2D das cordas, tirolesas e pêndulos (simulação em src/engine/cordas.js). Duas partes:
//  - o desenho de cada elemento quando o Relevo 3D não está desenhando (sem WebGL, 3D desligado nas opções): corda
//    em catenária (solta) ou esticada até as mãos de quem está pendurado, cabo com roldana, corrente com o peso;
//    tudo lido do estado da simulação a cada quadro, com o contorno de tinta do resto do jogo;
//  - os eventos (agarrar, soltar, romper, golpe no peso, peso acertando) viram partículas, tremor e som
//    (src/audio/sfx-cordas.js), com ou sem o 3D. Nada daqui volta para a luta.
'use strict';

const CRD_INK = '#141418';
// cor de cada visual: [corda, detalhe]
const CRD_LOOK2D = {
  cordame: ['#b08a5a', '#7a5a34'], cipo: ['#5f7d3a', '#3d5424'], corrente: ['#6c6f78', '#3c3e46'],
  'corda-abismo': ['#9a8ab8', '#5a4a78'], 'varal-tirolesa': ['#cdbb94', '#8a744c'], 'cabo-telhado': ['#5d5f66', '#33353b'],
  ancora: ['#4d535c', '#2a2e35'], gancho: ['#c59a3e', '#5a4a2a'], sino: ['#b98a3a', '#6e4e1c'],
};

function crdRelevo3D() { return typeof Relevo !== 'undefined' && typeof Relevo.active === 'function' && Relevo.active(); }

function crdLook(e) { return CRD_LOOK2D[e.look] || CRD_LOOK2D.cordame; }

// traço com contorno: primeiro a tinta larga, depois a cor por cima
function crdInkLine(ctx, pts, color, w) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [c, lw] of [[CRD_INK, w + 4], [color, w]]) {
    ctx.strokeStyle = c; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
}

// curva de A a B com barriga `sag` para baixo (corda folgada), em n pontos
function crdSagPts(ax, ay, bx, by, sag, n = 14) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([ax + (bx - ax) * t, ay + (by - ay) * t + sag * 4 * t * (1 - t)]);
  }
  return pts;
}

// mãos de quem segura: o meio das duas mãos do esqueleto resolvido, ou o ponto da simulação
function crdHandsOf(G, slot, fallback) {
  const v = G.views && G.views[slot];
  if (v && v.S && v.S.hF && v.S.hB) return [(v.S.hF[0] + v.S.hB[0]) / 2, (v.S.hF[1] + v.S.hB[1]) / 2];
  return fallback;
}

function crdDrawCorda(ctx, G, e, time) {
  const [c, d] = crdLook(e);
  const top = [e.ax, e.ay];
  if (e.st === 1) {
    // rompida: só o toco balançando lá em cima
    const k = Math.min(1, e.rt / 30);
    const tip = [e.ax + Math.sin(time * 3) * 10 * (1 - k * 0.5), e.ay + 90];
    crdInkLine(ctx, crdSagPts(top[0], top[1], tip[0], tip[1], 6, 6), c, 5);
    return;
  }
  const end = crdEnd(e);
  if (e.holder < 0) {
    // solta: um pouco de barriga para o lado de onde veio o balanço
    const sag = clamp(-e.w * 30, -40, 40);
    const pts = crdSagPts(top[0], top[1], end[0], end[1], 0, 16).map(([x, y], i, a) => {
      const t = i / (a.length - 1);
      return [x + sag * Math.sin(Math.PI * t), y];
    });
    crdInkLine(ctx, pts, e.look === 'corrente' ? d : c, e.look === 'corrente' ? 5 : 6);
    if (e.look === 'cipo') for (let i = 3; i < pts.length; i += 4) crdLeaf(ctx, pts[i], i);
    return;
  }
  // segurada: reta até as mãos, o resto pendurado abaixo delas
  const grip = crdGrip(e, e.d);
  const hands = crdHandsOf(G, e.holder, grip);
  crdInkLine(ctx, [top, hands], e.look === 'corrente' ? d : c, e.look === 'corrente' ? 5 : 6);
  const rest = e.L - e.d;
  if (rest > 8) {
    const tail = [hands[0] - Math.sin(e.th) * rest * 0.3, hands[1] + rest * 0.92];
    crdInkLine(ctx, crdSagPts(hands[0], hands[1], tail[0], tail[1], 0, 6), c, 5);
  }
}

function crdLeaf(ctx, p, i) {
  ctx.save();
  ctx.translate(p[0], p[1]); ctx.rotate((i % 2 ? 1 : -1) * 0.9);
  ctx.fillStyle = '#6f9444'; ctx.strokeStyle = CRD_INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(10, 0, 11, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function crdDrawTirolesa(ctx, G, e) {
  const [c, d] = crdLook(e);
  const [sx, sy] = crdCable(e, e.stopU);
  // cabo esticado da ponta alta à estaca, batente no fim do trecho útil
  crdInkLine(ctx, [[e.hx, e.hy], [e.lx, e.ly]], c, 4);
  ctx.fillStyle = d; ctx.strokeStyle = CRD_INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx, sy, 11, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.rect(e.lx - 14, e.ly - 34, 28, 34); ctx.fill(); ctx.stroke();
  // roldana com o guidão
  const [rx, ry] = crdCable(e, e.u);
  const hands = e.holder >= 0 ? crdHandsOf(G, e.holder, [rx, ry + CRD_TIROLESA.grip]) : [rx, ry + CRD_TIROLESA.grip];
  crdInkLine(ctx, [[rx, ry], hands], d, 3);
  ctx.fillStyle = '#8d8f96';
  ctx.beginPath(); ctx.arc(rx, ry, 12, 0, TAU); ctx.fill(); ctx.stroke();
  crdInkLine(ctx, [[hands[0] - 18, hands[1]], [hands[0] + 18, hands[1]]], '#3a3a40', 5);
}

function crdDrawPendulo(ctx, e) {
  const [c, d] = crdLook(e);
  const [bx, by] = crdBob(e);
  const n = Math.max(6, Math.round(e.L / 26));
  // corrente: elos alternados ao longo da linha
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 0.85) / n;
    const p0 = [e.px + (bx - e.px) * t0, e.py + (by - e.r - e.py) * t0], p1 = [e.px + (bx - e.px) * t1, e.py + (by - e.r - e.py) * t1];
    crdInkLine(ctx, [p0, p1], i % 2 ? d : '#7a7d86', i % 2 ? 3 : 6);
  }
  ctx.save();
  ctx.translate(bx, by); ctx.rotate(-e.th);
  ctx.fillStyle = c; ctx.strokeStyle = CRD_INK; ctx.lineWidth = 4;
  const r = e.r;
  ctx.beginPath();
  if (e.look === 'sino') {
    ctx.moveTo(-r * 0.55, -r); ctx.quadraticCurveTo(-r * 0.7, r * 0.2, -r, r * 0.8); ctx.lineTo(r, r * 0.8);
    ctx.quadraticCurveTo(r * 0.7, r * 0.2, r * 0.55, -r); ctx.closePath();
  } else if (e.look === 'gancho') {
    ctx.rect(-r * 0.45, -r, r * 0.9, r * 0.8);
    ctx.moveTo(0, -r * 0.2); ctx.arc(-r * 0.1, r * 0.35, r * 0.5, -Math.PI / 2, Math.PI * 0.9);
  } else {
    // âncora: haste, cepo e os dois braços
    ctx.rect(-r * 0.12, -r, r * 0.24, r * 1.6);
    ctx.moveTo(-r * 0.5, -r * 0.7); ctx.lineTo(r * 0.5, -r * 0.7);
    ctx.moveTo(-r, r * 0.2); ctx.quadraticCurveTo(-r * 0.6, r * 1.05, 0, r * 0.75); ctx.quadraticCurveTo(r * 0.6, r * 1.05, r, r * 0.2);
  }
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

// embrulha o desenho dos elementos fixos: mesma assinatura, chamado pelo render.js nas duas camadas
{
  const crdBaseDraw = typeof drawFixtures === 'function' ? drawFixtures : null;
  drawFixtures = function (ctx, G, env, layer) {
    if (crdBaseDraw) crdBaseDraw(ctx, G, env, layer);
    const S = G && G.M && G.M.crdS;
    if (!S || layer !== 'back' || crdRelevo3D()) return;
    ctx.save();
    for (const e of S.list) {
      if (e.type === 'corda') crdDrawCorda(ctx, G, e, G.time || 0);
      else if (e.type === 'tirolesa') crdDrawTirolesa(ctx, G, e);
      else crdDrawPendulo(ctx, e);
    }
    ctx.restore();
  };
}

// ---------- eventos da simulação → partículas, tremor e som ----------
const CRD_METAL = new Set(['corrente', 'ancora', 'gancho', 'cabo-telhado']);

Object.assign(FXP.events, {
  crdGrab(e) {
    Particles.burst(PT.DUST, e.x, e.y, 5, { dir: 90, spread: 60, speed: 90, size: 8, life: 0.5, alpha: 0.3, grow: 1.3, drag: 2, rgb: [190, 170, 140] });
    Sound.sfx(CRD_METAL.has(e.look) ? 'crdChain' : 'crdCreak', 0.6);
  },
  crdRelease(e) {
    if (e.how === 'jump') Particles.burst(PT.DUST, e.x, e.y, 6, { dir: 90, spread: 50, speed: 160, size: 9, life: 0.45, alpha: 0.28, grow: 1.4, drag: 2, rgb: [200, 190, 170] });
    Sound.sfx(CRD_METAL.has(e.look) ? 'crdChain' : 'crdCreak', e.how === 'jump' ? 0.5 : 0.35);
  },
  crdDrop(e) { Sound.sfx(CRD_METAL.has(e.look) ? 'crdChain' : 'crdCreak', 0.45); },
  crdSnap(e) {
    Particles.burst(PT.DEBRIS, e.x, e.y, 12, { dir: -90, spread: 200, speed: 380, size: 4, life: 0.6, grav: 1200, spin: 14, rgb: [170, 150, 200] });
    Particles.burst(PT.SPARK, e.x, e.y, 10, { dir: -90, spread: 360, speed: 260, size: 2.4, life: 0.4, rgb: [200, 180, 255] });
    Camera.shake(5, 0.25);
    Sound.sfx('crdSnap', 0.9);
  },
  crdMend(e) { Sound.sfx('crdCreak', 0.3); },
  crdZipOn(e) { Sound.sfx('crdZip', 0.7); },
  crdZipOff(e) {
    if (e.how === 'end') Sound.sfx('crdZipStop', 0.7);
    Particles.burst(PT.SPARK, e.x, e.y - 20, 6, { dir: -90, spread: 120, speed: 200, size: 2.2, life: 0.3, grav: 600, rgb: [255, 230, 170] });
  },
  crdZipKick(e) {
    Particles.burst(PT.DUST, e.x, e.y, 10, { dir: (e.dir || 1) > 0 ? 0 : 180, spread: 25, speed: 700, size: 12, life: 0.5, alpha: 0.35, grow: 1.8, drag: 2.4, rgb: [220, 220, 228] });
    Camera.shake(7, 0.25);
  },
  crdStrike(e) {
    const metal = e.look !== 'sino';
    Particles.burst(PT.SPARK, e.x, e.y, metal ? 10 : 6, { dir: (e.dir || 1) > 0 ? 0 : 180, spread: 90, speed: 340, size: 2.6, life: 0.35, grav: 500, rgb: [255, 220, 160] });
    Sound.sfx(e.look === 'sino' ? 'crdBell' : 'crdChain', e.power >= 1 ? 0.95 : 0.65);
    if (e.look === 'sino') Particles.burst(PT.GLOW, e.x, e.y, 1, { speed: 0, size: 160, life: 0.4, alpha: 0.35, grow: 1.8, rgb: [255, 226, 160] });
  },
  crdSwingHit(e) {
    Particles.burst(PT.DEBRIS, e.x, e.y, 8, { dir: (e.dir || 1) > 0 ? 0 : 180, spread: 70, speed: 420, size: 5, life: 0.55, grav: 1300, spin: 12, rgb: [90, 90, 98] });
    Camera.shake(e.block ? 4 : 9, 0.3);
    Sound.sfx(e.look === 'sino' ? 'crdBell' : 'fixMetalCrash' in SFX ? 'fixMetalCrash' : 'crdChain', e.block ? 0.5 : 0.85);
    Sound.sfx('crdSwoosh', 0.5);
  },
});
