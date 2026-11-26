// Supremo da Astra: CARTA CELESTE. Ela crava a luneta no chão como tripé e abre a capa; o céu escurece só no alto e a capa vira
// o mapa. Ela aponta, uma a uma, cinco estrelas em volta do oponente (cada uma acende com o acerto) e as linhas vão ligando;
// a figura fecha numa constelação inteira: a ONÇA em pontos de luz, pulando sobre o Cruzeiro do Sul (o céu do Brasil). A onça
// desce do céu e atravessa o oponente: quadro de impacto azul-noite e latão. Só apresentação: o roteiro de posições e danos
// está em moves/astra-special.js (CINE.astChart).
'use strict';

// as cinco estrelas em volta do oponente (relativas ao centro do corpo dele)
const AST_X_STARS = [[-110, -90], [96, -120], [130, 40], [-30, 110], [-140, 30]];
// a onça: pontos de luz num quadro de 1 = 100 u (cabeça na frente, cauda atrás), e as linhas que a desenham
const AST_JAGUAR = [
  [2.2, -0.2], [2.5, -0.45], [2.15, -0.55], [1.7, -0.35],          // 0-3 focinho, orelha, nuca
  [1.1, -0.3], [0.2, -0.38], [-0.7, -0.3], [-1.3, -0.15],          // 4-7 dorso
  [-2.0, -0.5], [-2.6, -0.9],                                       // 8-9 cauda
  [1.6, 0.4], [2.3, 0.75], [-0.9, 0.35], [-1.5, 0.85],              // 10-13 patas da frente e de trás
  [0.3, 0.2], [1.8, 0.05],                                          // 14-15 ventre, peito
];
const AST_JAGUAR_LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [3, 15], [15, 10], [10, 11], [15, 14], [14, 12], [6, 12], [12, 13], [0, 15]];
// o Cruzeiro do Sul embaixo da onça
const AST_CRUX = [[0, -0.9], [0, 0.7], [-0.55, -0.05], [0.5, -0.2], [0.25, 0.25]];

function astXCine(M) { const c = M && M.cine; return c && c.id === 'astChart' ? c : null; }

// o céu do alto, a carta, as estrelas apontadas, as linhas e a onça
FXD.astChartSky = {
  layer: 'back', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M, c = astXCine(M);
    if (!c) { e.life = age; return; }
    const f = c.f + (env.alpha || 0), A = M.fighters[c.a], D = M.fighters[1 - c.a];
    const dark = clamp((f - 20) / 30, 0, 1) * (f > 290 ? clamp((AST_X_LEN - f) / 30, 0, 1) : 1);
    // o céu escurece só no alto: um degradê azul-noite que desce até a altura da cabeça
    if (dark > 0.01) {
      const g = ctx.createLinearGradient(0, -1400, 0, -260);
      g.addColorStop(0, `rgba(10,14,40,${0.92 * dark})`); g.addColorStop(0.7, `rgba(20,28,70,${0.6 * dark})`); g.addColorStop(1, 'rgba(20,28,70,0)');
      ctx.fillStyle = g; ctx.fillRect(A.x - 1800, -1400, 3600, 1140);
      // estrelas de fundo, fixas e cintilando
      const rr = rng(e.seed || 17);
      for (let i = 0; i < 70; i++) {
        const x = A.x + (rr() - 0.5) * 2600, y = -320 - rr() * 1000, tw = 0.5 + 0.5 * Math.sin(age * (1 + rr() * 3) + i);
        ctx.fillStyle = `rgba(255,246,216,${dark * (0.25 + 0.6 * tw) * (1 - (y + 320) / -1400 * 0)})`; circle(ctx, x, y, 0.8 + rr() * 1.6); ctx.fill();
      }
    }
    // a carta: arcos de coordenadas (meridianos e paralelos) em volta do oponente, como o mapa que a capa projeta
    const cx = D.x, cy = D.y - 120, map = clamp((f - 34) / 40, 0, 1) * (f > AST_X_FINAL ? clamp((290 - f) / 20, 0, 1) : 1);
    if (map > 0.01) {
      ctx.save(); ctx.globalAlpha = map * 0.5; ctx.strokeStyle = 'rgb(199,154,59)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 8]);
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(cx, cy, 90 * i, 40 * i, 0, 0, TAU); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6 + age * 0.05; poly(ctx, [[cx + Math.cos(a) * 300, cy + Math.sin(a) * 130], [cx - Math.cos(a) * 300, cy - Math.sin(a) * 130]]); ctx.stroke(); }
      ctx.setLineDash([]); ctx.restore();
    }
    // a onça e o cruzeiro: pontos que acendem de 200 a 236; as linhas ligam; ela desce de 244 a FINAL
    const born = clamp((f - 196) / 30, 0, 1), linkK = clamp((f - 206) / 24, 0, 1), dive = clamp((f - 244) / (AST_X_FINAL - 244), 0, 1);
    if (born > 0.01 && f < AST_X_FINAL + 6) {
      const face = A.face, s = 1.1, hx = lerp(cx - face * 120, cx + face * 40, Ease.i2(dive)), hy = lerp(-560, cy, Ease.i2(dive));
      const P = AST_JAGUAR.map(([x, y]) => [hx + x * 100 * s * face * (1 + dive * 0.2), hy + y * 100 * s]);
      ctx.save();
      ctx.globalAlpha = born;
      ctx.lineCap = 'round';
      const nL = Math.floor(AST_JAGUAR_LINKS.length * linkK);
      for (let i = 0; i < nL; i++) {
        const [a, b] = AST_JAGUAR_LINKS[i];
        ctx.strokeStyle = 'rgba(13,18,48,0.7)'; ctx.lineWidth = 5; poly(ctx, [P[a], P[b]]); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,236,170,0.85)'; ctx.lineWidth = 2.2; poly(ctx, [P[a], P[b]]); ctx.stroke();
      }
      P.forEach((p, i) => { const k = clamp(born * AST_JAGUAR.length - i, 0, 1); if (k > 0) astInkStar(ctx, p[0], p[1], (i === 0 || i === 4 ? 9 : 6) * k, age + i, 0.9); });
      // o rastro da descida
      if (dive > 0) { ctx.strokeStyle = `rgba(255,246,216,${0.5 * dive})`; ctx.lineWidth = 6; poly(ctx, [[hx, hy], [hx - face * 160, hy - 360]]); ctx.stroke(); }
      // o cruzeiro do sul embaixo, que fica no céu
      const kx = cx - face * 40, ky = -420;
      AST_CRUX.forEach(([x, y], i) => astInkStar(ctx, kx + x * 70, ky + y * 70, (i === 4 ? 5 : 9) * born, age * 0.3 + i, 0.8));
      ctx.restore();
    }
    void A;
  },
};
// as cinco estrelas apontadas e as linhas que as ligam (na frente do oponente)
FXD.astChartStars = {
  layer: 'front', life: 7,
  draw(ctx, e, age, env) {
    const M = env.M, c = astXCine(M);
    if (!c) { e.life = age; return; }
    const f = c.f + (env.alpha || 0), D = M.fighters[1 - c.a], cx = D.x, cy = D.y - 120;
    const out = f >= AST_X_FINAL ? clamp(1 - (f - AST_X_FINAL) / 8, 0, 1) : 1;
    if (out <= 0) return;
    const pts = AST_X_STARS.map(([x, y]) => [cx + x, cy + y]);
    ctx.save(); ctx.globalAlpha = out; ctx.lineCap = 'round';
    AST_X_DMG.forEach(([hf], i) => {
      if (f < hf - 6) return;
      const on = clamp((f - (hf - 6)) / 6, 0, 1), p = pts[i];
      // a linha até a anterior se desenha quando esta acende
      if (i > 0 && f >= hf) {
        const q = pts[i - 1], u = clamp((f - hf) / 8, 0, 1), b = [lerp(q[0], p[0], u), lerp(q[1], p[1], u)];
        ctx.strokeStyle = 'rgba(13,18,48,0.7)'; ctx.lineWidth = 5; poly(ctx, [q, b]); ctx.stroke();
        ctx.strokeStyle = 'rgb(255,246,216)'; ctx.lineWidth = 2.4; poly(ctx, [q, b]); ctx.stroke();
      }
      astInkStar(ctx, p[0], p[1], 13 * on * (1 + 0.15 * Math.sin(age * 14 + i)), age * 0.6 + i, on);
    });
    // fecha a figura no astXLink
    if (f >= 200) { const u = clamp((f - 200) / 10, 0, 1), q = pts[4], p = pts[0]; ctx.strokeStyle = 'rgb(255,246,216)'; ctx.lineWidth = 2.4; poly(ctx, [q, [lerp(q[0], p[0], u), lerp(q[1], p[1], u)]]); ctx.stroke(); }
    ctx.restore();
  },
};

Object.assign(Supreme.extra, {
  // crava o tripé: o chão estala e o latão canta
  astXPlant(e, G, A) {
    const x = A.x + A.face * 60;
    Effects.spawn('astChartSky', { seed: 17 });
    Effects.spawn('astChartStars', {});
    Effects.spawn('ring', { p: [x, -4], r0: 10, r1: 140, w: 5, color: AST_BRASS_RGB, life: 0.4 });
    astDust(x, 8, 300); Decals.crack(x, 40, 5, 2);
    Sound.sfx('astXPlant', 1);
    if (astK()) Kairos.shot({ dur: 0.6, zoom: [[0, 0], [0.6, 0.06]] }, { dir: A.face });
  },
  // abre a capa: vira o mapa
  astXCape(e, G, A, D, av) {
    Sound.sfx('astCape', 1);
    if (av && av.extra) av.extra.flash = 1;
    Effects.spawn('astEclipse', { p: [A.x, A.y - 130], life: 0.6 });
  },
  // o céu escurece só no alto
  astXSky(e, G, A) {
    Sound.sfx('astZenith', 0.7);
    if (astK()) { Kairos.grade({ sat: 0.7, tint: [0.86, 0.9, 1.18], contrast: 1.1 }, 4, 0.9); Kairos.shot({ dur: 1.2, zoom: [[0, 0], [1.2, -0.08]], panY: [[0, 0], [1.2, -80]] }, { dir: A.face }); }
    if (typeof Music !== 'undefined') Music.duck(0.35, 0.6);
  },
  // aponta a estrela (o acerto vem 6 quadros depois)
  astXPoint(e, G, A, D, av) {
    const S = av && av.S;
    if (S) Effects.spawn('astFixed', { p: S.hB.slice(), size: 7, life: 0.2 });
    if (astK()) Kairos.chroma(0.2, 0.15);
  },
  // as linhas ligam: a constelação inteira se desenha
  astXLink(e, G, A, D) {
    Sound.sfx('astXLink', 1);
    Effects.spawn('ring', { p: [D.x, D.y - 120], r0: 40, r1: 360, w: 3, color: AST_STAR_RGB, life: 0.6 });
  },
  // a onça acende no céu
  astXJaguar(e, G, A) {
    Sound.sfx('astXJaguar', 0.8);
    if (astK()) Kairos.shot({ dur: 1, zoom: [[0, 0], [1, -0.1]], panY: [[0, 0], [1, -160]] }, { dir: A.face });
  },
  // ela chama e a onça salta
  astXLeap(e, G, A, D) {
    Effects.spawn('speedlines', { dir: A.face, life: 0.3, n: 16, alpha: 0.5 });
    if (astK()) Kairos.ramp(0.5, 0.25);
    void D;
  },
  // a onça atravessa o oponente
  astXStrike(e, G, A, D) {
    if (astK()) { Kairos.impactFrame(3, { ink: [27, 36, 80], paper: [241, 213, 138] }); Kairos.shot('final', { dir: A.face }); Kairos.chroma(0.7, 0.5); }
    for (let i = 0; i < 4; i++) Effects.spawn('astMeteor', { a: [D.x - A.face * (120 + i * 40), D.y - 520 - i * 30], b: [D.x + A.face * (40 + i * 30), -6], life: 0.18 + i * 0.04 });
    astBurst(D.x, D.y - 110, 24, 700);
  },
  // fim: o céu volta, o chapéu se ergue
  astXFade(e, G, A) {
    if (typeof Music !== 'undefined') Music.duck(1, 1.2);
    if (astK()) Kairos.grade({ sat: 1, tint: [1, 1, 1], contrast: 1 }, 1, 0.8);
    astDust(A.x, 4, 160);
  },
});
