// Paredes vivas (F2 do update de cenários, docs/cenarios-update/plano.md §2.1 e §3). Só apresentação.
// Biblioteca de paredes por material registrada com defineWallMat (src/scene/bastidor-view.js): cada material é
// pintado uma vez em folhas do Biombo, com profundidade (face, face de dentro recuando para o fundo, sombra no chão,
// luz de recorte e traço de nanquim) e paleta tirada da tinta e do céu do cenário. A luta racha a parede:
// inteira → rachada → muito rachada, cada estado numa folha própria (chave do Biombo, nada de `time` dentro).
// Os impactos chegam pelos eventos da simulação (onEvent do cenário, encadeado pelo Bastidor): quique na parede com a
// força tirada da velocidade de volta do lutador, golpe pesado em quem está encurralado, KO e final de supremo colados
// nela. Marcas ficam até o fim do round. Supremo e KO tremem a parede, acendem a borda e derrubam pó.
// Materiais em src/scene/paredes-mats.js e paredes-mats2.js; cenários antigos em src/stages/palco-paredes.js.
// Ver docs/COMBOS.md §4j ("Paredes vivas").
'use strict';

const PAR_T = 30;             // espessura que aparece: a face de dentro recua para o fundo da arena
const PAR_RISE = 0.45;        // a face de dentro sobe tanto por unidade de fundo (projeção oblíqua, como o chão)
const PAR_TOP = -1000;        // alto da parede (some em aguada antes disso)
const PAR_FADE = [-470, -985]; // opaca até o primeiro, transparente no segundo
const PAR_BOX = [-140, -1000, 320, 1066];  // parede inteira: u (para fora da arena, 0 = face) × y
const PAR_BOX_LO = [-140, -540, 320, 606]; // folha de baixo (onde a luta acontece), na resolução da tela
const PAR_BOX_HI = [-140, -1000, 320, 462]; // folha de cima (a aguada sumindo), com metade da resolução
const PAR_HI_RES = 0.5;
const PAR_DMG_BOX = [-80, -440, 200, 486]; // folha de dano: só a faixa onde a luta bate
const PAR_RES_MAX = 2;       // teto da escala pedida ao Biombo (×1.2 de folga = 2.4 px por unidade): memória contida
const PAR_FACE_U = 170;       // até onde a face vai dentro da folha (depois, um retângulo liso; a luta mostra ~100)
const PAR_TAIL = 700;
const PAR_LIMIT = [1, 2.4];   // dano acumulado que racha e que racha muito
const PAR_MARKS = 14;         // marcas por parede (as mais velhas saem)
const PAR_SHAKE = 0.6;        // segundos de tremor
const PAR_GLOW = 0.7;         // segundos do brilho na borda
const PAR_HIDDEN = Object.freeze({ alpha: 0 });
const PAR_COMMON = new Set(['mat', 'stage', 'keep', 'edge', 'crack', 'debris', 'particles', 'dust', 'sides', 'color', 'rim', 'blend', 'res']);
const PAREDE_MATS = {};       // material → ficha { tone, blend, T, opts, palette, paint, damage, mark, burst, sound, glow }

// ---------- cor ----------
const parMix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const parRgb = (c, a) => (a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`);
const PAR_INK = [16, 14, 20];
const PAR_WHITE = [255, 255, 255];

// paleta comum: face, luz, sombra, fundo de buraco, face de dentro, traço, recorte, pó. O material completa a dele.
function parPalette(st, spec, o) {
  const sky = st.sky || [[160, 170, 190], [220, 220, 228]], ink = st.ink || [120, 120, 130];
  const face = o.color || parMix(spec.tone, ink, o.blend !== undefined ? o.blend : spec.blend);
  const light = parMix(sky[1], PAR_WHITE, 0.4);
  const P = {
    face,
    hi: parMix(face, light, 0.3 * face[0] + 0.59 * face[1] + 0.11 * face[2] < 80 ? 0.5 : 0.34), // parede escura: lábio mais claro
    lo: parMix(face, PAR_INK, 0.3),
    deep: parMix(face, PAR_INK, 0.72),
    side: parMix(parMix(face, PAR_INK, 0.2), sky[0], 0.12),
    line: parMix(PAR_INK, ink, 0.2),
    rim: o.rim || parMix(sky[1], PAR_WHITE, 0.6),
    shadow: parMix(PAR_INK, ink, 0.25),
    dust: parMix(face, [210, 206, 200], 0.35),
    sky, ink,
  };
  return spec.palette ? spec.palette(P, st, o) : P;
}

// ---------- traço ----------
function parPoly(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
}

function parLine(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
}

// polilinha quebrada de rachadura: de (x, y) na direção ang, len de comprimento
function parCrackPts(rr, x, y, ang, len, jag = 0.55) {
  const n = Math.max(3, Math.round(len / 11)), pts = [[x, y]];
  let a = ang;
  for (let i = 1; i <= n; i++) {
    a += (rr() - 0.5) * jag;
    x += Math.cos(a) * len / n;
    y += Math.sin(a) * len / n;
    pts.push([x, y]);
  }
  return pts;
}

// árvore de rachaduras: tronco e galhos (lista de polilinhas com espessura)
function parCrackTree(rr, x, y, ang, len, depth = 2, w = 2.8) {
  const out = [];
  const grow = (x0, y0, a, L, d, wd) => {
    const pts = parCrackPts(rr, x0, y0, a, L);
    out.push({ pts, w: wd });
    if (d <= 0) return;
    const nb = 1 + (rr() < 0.55 ? 1 : 0);
    for (let k = 0; k < nb; k++) {
      const p = pts[1 + ((rr() * (pts.length - 2)) | 0)];
      grow(p[0], p[1], a + (rr() < 0.5 ? -1 : 1) * (0.5 + rr() * 0.7), L * (0.35 + rr() * 0.3), d - 1, wd * 0.62);
    }
  };
  grow(x, y, ang, len, depth, w);
  return out;
}

// desenha rachaduras: lábio claro embaixo e à direita (a luz pega a borda de baixo), nanquim por cima, afinando
function parCracks(c, list, P, a = 1) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = parRgb(P.hi, 0.55 * a);
  for (const k of list) {
    c.lineWidth = Math.max(0.8, k.w * 0.55);
    c.save(); c.translate(0.9, 1.3); parLine(c, k.pts); c.stroke(); c.restore();
  }
  c.strokeStyle = parRgb(P.crack || P.line, 0.88 * a);
  for (const k of list) {
    const n = k.pts.length;
    for (let i = 1; i < n; i++) {
      c.lineWidth = Math.max(0.7, k.w * (1 - 0.55 * i / n));
      c.beginPath(); c.moveTo(k.pts[i - 1][0], k.pts[i - 1][1]); c.lineTo(k.pts[i][0], k.pts[i][1]); c.stroke();
    }
  }
}

// buraco na parede: fundo escuro, sombra de dentro no alto, lábio claro embaixo, contorno de nanquim
function parHole(c, pts, P, o = {}) {
  parPoly(c, pts);
  c.fillStyle = parRgb(o.fill || P.deep);
  c.fill();
  c.save();
  parPoly(c, pts); c.clip();
  let y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  // cratera: a parede de dentro do alto e da esquerda fica à sombra (dá as costas para a luz), o fundo é pedra nova
  // mais clara, deslocada para baixo e para a direita, com lascas riscadas
  if (o.crater) {
    let cx = 0, cy = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= pts.length; cy /= pts.length;
    const k = o.crater.k || 0.8, dx = o.crater.dx === undefined ? 4 : o.crater.dx, dy = o.crater.dy === undefined ? 6 : o.crater.dy;
    const floor = pts.map(p => [cx + (p[0] - cx) * k + dx, cy + (p[1] - cy) * k + dy]);
    parPoly(c, floor); c.fillStyle = parRgb(o.crater.floor || P.face); c.fill();
    const k2 = k * 0.55, core = pts.map(p => [cx + (p[0] - cx) * k2 + dx * 1.6, cy + (p[1] - cy) * k2 + dy * 1.6]);
    parPoly(c, core); c.fillStyle = parRgb(o.crater.floor || P.face, 0.9); c.fill();
    c.fillStyle = parRgb(PAR_WHITE, 0.12); c.fill();
    c.strokeStyle = parRgb(P.line, 0.32); c.lineWidth = 1;
    for (let i = 0; i < pts.length; i += 2) {
      const a = floor[i], b = core[(i + 1) % core.length];
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo((a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2 - 1); c.lineTo(b[0], b[1]); c.stroke();
    }
  }
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, parRgb(PAR_INK, 0.55)); g.addColorStop(0.55, parRgb(PAR_INK, 0)); g.addColorStop(1, parRgb(o.lit || P.hi, 0.28));
  c.fillStyle = g;
  c.fillRect(-400, y0, 800, y1 - y0);
  c.restore();
  c.lineJoin = 'round';
  c.strokeStyle = parRgb(o.lip || P.hi, 0.7); c.lineWidth = 1.6;
  c.save(); c.translate(1, 1.4); parPoly(c, pts); c.stroke(); c.restore();
  c.strokeStyle = parRgb(P.line, 0.9); c.lineWidth = o.w || 2.4;
  parPoly(c, pts); c.stroke();
}

// polígono irregular em volta de (x, y): raio r, achatado por sy
function parBlob(rr, x, y, r, n = 9, sy = 1, jag = 0.45) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (rr() - 0.5) * 0.4, k = 1 - jag / 2 + rr() * jag;
    pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * sy]);
  }
  return pts;
}

// entulho no pé da parede (no chão, y ≈ 0)
function parRubble(c, rr, P, n, u0, u1, cols) {
  for (let i = 0; i < n; i++) {
    const u = u0 + rr() * (u1 - u0), r = 3 + rr() * 7, col = cols[(rr() * cols.length) | 0];
    const pts = parBlob(rr, u, -r * 0.55 + 2, r, 6, 0.65, 0.6);
    parPoly(c, pts);
    c.fillStyle = parRgb(col); c.fill();
    c.strokeStyle = parRgb(P.line, 0.85); c.lineWidth = 1.6; c.stroke();
    c.strokeStyle = parRgb(P.hi, 0.6); c.lineWidth = 1;
    c.beginPath(); c.moveTo(pts[3][0], pts[3][1]); c.lineTo(pts[4][0], pts[4][1]); c.lineTo(pts[5][0], pts[5][1]); c.stroke();
  }
}

// ---------- corpo da parede (comum aos materiais) ----------
// face de dentro: paralelogramo de u = 0 (quina) a u = -T, recuando para cima
function parSidePath(c, K, top = PAR_TOP) {
  const T = K.T, r = T * PAR_RISE;
  c.beginPath();
  c.moveTo(0, 0.5); c.lineTo(0, top); c.lineTo(-T, top - r); c.lineTo(-T, -r); c.closePath();
}

// linha oblíqua na face de dentro, na altura y da quina (junta, viga...)
function parSideJoint(c, K, y) {
  c.beginPath(); c.moveTo(0, y); c.lineTo(-K.T, y - K.T * PAR_RISE); c.stroke();
}

// sombra no chão: poça macia no pé da parede e cunha para dentro da arena
function parGroundShadow(c, K) {
  const P = K.P, T = K.T;
  c.save();
  c.translate(-T * 0.4, -2); c.scale(1, 0.16);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 150);
  g.addColorStop(0, parRgb(P.shadow, 0.46)); g.addColorStop(0.5, parRgb(P.shadow, 0.2)); g.addColorStop(1, parRgb(P.shadow, 0));
  c.fillStyle = g;
  c.fillRect(-150, -150, 300, 300);
  c.restore();
  const w = c.createLinearGradient(-T, 0, -T - 110, 0);
  w.addColorStop(0, parRgb(P.shadow, 0.26)); w.addColorStop(1, parRgb(P.shadow, 0));
  c.fillStyle = w;
  c.beginPath(); c.moveTo(-T, -T * PAR_RISE); c.lineTo(-T - 110, -T * PAR_RISE - 8); c.lineTo(-T - 120, 8); c.lineTo(0, 8); c.closePath(); c.fill();
}

// sombreamento de volume: a face escurece no pé (oclusão) e perto da quina pega luz; a de dentro escurece para o fundo
function parShade(c, K, faceTop = PAR_TOP) {
  const P = K.P, T = K.T;
  let g = c.createLinearGradient(0, 0, 0, -120);
  g.addColorStop(0, parRgb(P.shadow, 0.34)); g.addColorStop(1, parRgb(P.shadow, 0));
  c.fillStyle = g;
  c.fillRect(0, -120, PAR_FACE_U, 120);
  g = c.createLinearGradient(0, 0, 46, 0);
  g.addColorStop(0, parRgb(P.rim, 0.16)); g.addColorStop(1, parRgb(P.rim, 0));
  c.fillStyle = g;
  c.fillRect(0, faceTop, 46, -faceTop);
  c.save(); parSidePath(c, K); c.clip();
  g = c.createLinearGradient(0, 0, -T, 0);
  g.addColorStop(0, parRgb(P.shadow, 0.05)); g.addColorStop(1, parRgb(P.shadow, 0.26));
  c.fillStyle = g;
  c.fillRect(-T - 2, PAR_TOP - T, T + 4, -PAR_TOP + T + 4);
  g = c.createLinearGradient(0, 0, 0, -90);
  g.addColorStop(0, parRgb(P.shadow, 0.3)); g.addColorStop(1, parRgb(P.shadow, 0));
  c.fillStyle = g;
  c.fillRect(-T - 2, -90 - T, T + 4, 94 + T);
  c.restore();
}

// contorno: silhueta de nanquim na borda de dentro, quina fina, pé da parede e a luz de recorte
function parEdges(c, K, o = {}) {
  const P = K.P, T = K.T, r = T * PAR_RISE;
  c.lineCap = 'round'; c.lineJoin = 'round';
  // recorte: a luz da arena pega a borda de dentro
  if (o.rim !== false) {
    const g = c.createLinearGradient(0, 0, 0, -640);
    g.addColorStop(0, parRgb(P.rim, 0.8)); g.addColorStop(1, parRgb(P.rim, 0.25));
    c.strokeStyle = g; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-T + 3, -r - 4); c.lineTo(-T + 3, PAR_TOP - r); c.stroke();
  }
  c.strokeStyle = parRgb(P.line, 0.92); c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(-T, PAR_TOP - r); c.lineTo(-T, -r); c.lineTo(0, 0); c.lineTo(PAR_FACE_U, 0); c.stroke();
  c.strokeStyle = parRgb(P.line, 0.7); c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, PAR_TOP); c.stroke();
  // fio de luz na quina, do lado da face
  c.strokeStyle = parRgb(P.rim, 0.35); c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(2.2, -3); c.lineTo(2.2, -700); c.stroke();
}

// aguada: a parede some para o alto como nanquim diluído (só alfa; nada de tempo). Um retângulo só: com
// destination-in, cada preenchimento apaga tudo o que fica fora dele (o gradiente se estende opaco abaixo do fim)
function parFade(c, box) {
  c.save();
  c.globalCompositeOperation = 'destination-in';
  const g = c.createLinearGradient(0, PAR_FADE[1], 0, PAR_FADE[0]);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.28, 'rgba(0,0,0,0.3)'); g.addColorStop(0.65, 'rgba(0,0,0,0.78)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = g;
  c.fillRect(box[0], box[1], box[2], box[3]);
  c.restore();
}

// ---------- partículas e sons ----------
// as partículas só existem depois de Particles.init() (o jogo chama na partida; pacotes de teste podem não chamar)
function parParticlesReady() { return typeof Particles !== 'undefined' && typeof PT !== 'undefined' && !!Particles.type; }
function parBurst(type, x, y, n, o) {
  if (!parParticlesReady() || n < 1) return;
  // type chega como nome ('DUST', 'EMBER'...): PT só existe com as partículas carregadas
  Particles.burst(typeof type === 'string' ? PT[type] : type, x, y, Math.round(n), o);
}
function parDebris3d(K, kind, x, y, n, o) {
  if (K.o.debris === false || typeof Kairos === 'undefined' || n < 1) return;
  Kairos.debris(kind, x, y, Math.round(n), o);
}
function parSound(name, g) {
  if (typeof Sound !== 'undefined' && typeof SFX !== 'undefined' && SFX[name]) Sound.sfx(name, g);
}

// ---------- marcas (riscadas ao vivo onde a luta bateu: poucas linhas, custo desprezível) ----------
function parMarkStar(rr, u, y, big) {
  const r = (6 + rr() * 5) * big, rays = [];
  const n = 5 + ((rr() * 3) | 0);
  for (let i = 0; i < n; i++) rays.push(parCrackPts(rr, u, y, (i / n) * TAU + rr() * 0.6, (12 + rr() * 18) * big, 0.7));
  return { type: 'star', pit: parBlob(rr, u, y, r, 7, 0.8, 0.6), rays };
}

function parDrawMark(ctx, m, P) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (m.type) {
    case 'star': case 'split': case 'tear': {
      if (m.pit) { parPoly(ctx, m.pit); ctx.fillStyle = parRgb(m.pitCol || (m.type === 'tear' ? P.deep : P.lo), 0.9); ctx.fill(); }
      ctx.strokeStyle = parRgb(P.hi, 0.5); ctx.lineWidth = 1;
      for (const r of m.rays) { ctx.save(); ctx.translate(0.8, 1.1); parLine(ctx, r); ctx.stroke(); ctx.restore(); }
      ctx.strokeStyle = parRgb(P.crack || P.line, 0.85); ctx.lineWidth = 1.7;
      for (const r of m.rays) { parLine(ctx, r); ctx.stroke(); }
      if (m.pit) { ctx.lineWidth = 2; parPoly(ctx, m.pit); ctx.stroke(); }
      if (m.flap) { parPoly(ctx, m.flap); ctx.fillStyle = parRgb(P.hi, 0.95); ctx.fill(); ctx.lineWidth = 1.3; ctx.stroke(); }
      break;
    }
    case 'dent': {
      ctx.save(); ctx.translate(m.u, m.y); ctx.rotate(m.rot); ctx.scale(1, m.sy);
      ctx.fillStyle = parRgb(P.lo, 0.55);
      ctx.beginPath(); ctx.arc(0, 0, m.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = parRgb(PAR_INK, 0.5); ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, m.r * 0.92, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.strokeStyle = parRgb(P.hi, 0.85); ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, m.r * 0.86, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = parRgb(P.hi, 0.7); ctx.lineWidth = 1;
      for (const r of m.rays) { parLine(ctx, r); ctx.stroke(); }
      break;
    }
    case 'web': {
      ctx.strokeStyle = parRgb(PAR_INK, 0.35); ctx.lineWidth = 1.4;
      for (const r of m.rays) { ctx.save(); ctx.translate(0.7, 0.9); parLine(ctx, r); ctx.stroke(); ctx.restore(); }
      ctx.strokeStyle = parRgb(P.glint || PAR_WHITE, 0.9); ctx.lineWidth = 1.2;
      for (const r of m.rays) { parLine(ctx, r); ctx.stroke(); }
      for (const r of m.rings) { parLine(ctx, r); ctx.stroke(); }
      ctx.fillStyle = parRgb(PAR_WHITE, 0.5);
      ctx.beginPath(); ctx.arc(m.u, m.y, 3.2, 0, TAU); ctx.fill();
      break;
    }
    default: break;
  }
}

// ---------- estado vivo ----------
function parSideState() {
  return { dmg: 0, n: 0, marks: [], shakeAt: -9, shakeK: 0, glowAt: -9, glowK: 0, dust: 0, dustK: 0, K: null, seed: 1 };
}

const PAR_OIDS = new WeakMap();
let PAR_OID = 0;

const Paredes = {
  id: null,
  w: [parSideState(), parSideState()],  // [esquerda (s = -1), direita (s = 1)]
  kits: new Map(),
  active: new Map(),  // cenário e lado → chave do kit em uso
  previewOf: null,
  paints: 0,

  side(s) { return this.w[s > 0 ? 1 : 0]; },
  stateOf(s) { return this.side(s).n; },

  reset(id) {
    if (id) this.id = id;
    let k = 0;
    for (const W of this.w) {
      W.dmg = 0; W.n = 0; W.marks.length = 0; W.shakeK = 0; W.glowK = 0; W.dust = 0;
      W.seed = (k++ * 7919 + (this.id ? this.id.length * 131 : 0)) | 0;
    }
  },

  // capturas e testes: põe a parede no estado n sem impacto
  setState(s, n) {
    const W = this.side(s);
    W.n = clamp(n | 0, 0, 2);
    W.dmg = W.n ? PAR_LIMIT[W.n - 1] : 0;
  },

  // impacto no lado s, altura y (mundo); o: { k força, mark, burst, time, ko }
  hit(s, y, amount, o = {}) {
    const W = this.side(s), K = W.K, k = o.k || 1;
    const crack = !K || (K.o.crack !== false && K.sides(s));
    if (crack) {
      W.dmg += amount;
      const n = W.dmg >= PAR_LIMIT[1] ? 2 : W.dmg >= PAR_LIMIT[0] ? 1 : 0;
      if (n > W.n) {
        // muito rachada não volta a rachada neste round: a folha do meio sai da memória
        if (n === 2 && K && typeof Biombo !== 'undefined') Biombo.clear(K.key + ':d1');
        W.n = n;
        if (K) parSound(K.spec.sound || 'prpBreakStone', n === 2 ? 0.85 : 0.6);
      }
      if (o.mark && K && K.spec.mark) {
        const rr = rng((W.seed + W.marks.length * 977 + Math.round(y)) | 0);
        W.marks.push(K.spec.mark(rr, 5 + rr() * 30, clamp(y, -560, -24), clamp(k, 0.6, 1.4), K));
        if (W.marks.length > PAR_MARKS) W.marks.shift();
      }
    }
    if (o.time !== undefined && k > 0.6) { W.shakeAt = o.time; W.shakeK = Math.max(0.35, Math.min(1, k * 0.6)); }
    if (o.burst && K && K.o.particles !== false && K.sides(s) && K.spec.burst) {
      const face = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
      K.spec.burst(s * face, clamp(y, -600, -12), s > 0 ? 180 : 0, k, K, s);
      if (K.spec.hitSound) parSound(K.spec.hitSound, 0.35 + 0.25 * Math.min(1, k));
    }
  },

  // supremo, KO: as duas paredes tremem, a borda acende e cai pó do alto
  react(k, dustSecs, time) {
    for (const W of this.w) {
      if (time !== undefined) { W.shakeAt = time; W.shakeK = Math.max(W.shakeK, k); W.glowAt = time; W.glowK = k; }
      W.dust = Math.max(W.dust, dustSecs); W.dustK = Math.max(W.dustK, k);
    }
  },

  onEvent(e, G, id) {
    if (id !== this.id) this.reset(id);
    const time = G && Number.isFinite(G.time) ? G.time : undefined;
    const face = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
    switch (e.type) {
      case 'roundStart': this.reset(id); break;
      case 'wallBounce': {
        if (e.ptype !== undefined) break; // parede de projétil (gelo, papel colado): não é a da arena
        const F = G && G.M ? G.M.fighters[e.slot] : null;
        // a simulação devolve 42% da velocidade de chegada (mínimo 260): dá para estimar a força do baque
        const vin = F && Math.abs(F.vx) > 262 ? Math.abs(F.vx) / 0.42 : 760;
        const k = clamp(vin / 1300, 0.5, 1.5);
        this.hit(e.side || 1, (e.y || 0) - 100, 0.5 + 0.5 * k, { k, mark: true, burst: true, time }); // forte racha na hora
        break;
      }
      case 'hit': {
        const D = G && G.M ? G.M.fighters[e.target] : null;
        if (!D || typeof ARENA === 'undefined' || Math.abs(D.x) < ARENA.half - ARENA.wallPad - 10) break;
        const s = sgn(D.x), big = e.big || 0, y = Number.isFinite(e.py) ? e.py : D.y - 100;
        if (e.ko) { this.hit(s, y, 1.1, { k: 1.4, mark: true, burst: true, time }); this.react(0.6, 1.4, time); }
        else if (big >= 1 || (e.dmg || 0) >= 10) this.hit(s, y, 0.06 + 0.1 * big + (e.dmg || 0) * 0.004, { k: 0.4 + 0.3 * big, mark: big >= 2, burst: big >= 1, time });
        break;
      }
      case 'cineHit': if (Number.isFinite(e.px) && Math.abs(e.px) > face - 160) this.hit(sgn(e.px), e.py, 0.18, { k: 0.6, burst: true, time }); break;
      case 'cineFinal':
        if (Number.isFinite(e.px) && Math.abs(e.px) > face - 240) this.hit(sgn(e.px), e.py, 1.1, { k: 1.4, mark: true, burst: true, time });
        this.react(0.8, 1.4, time);
        break;
      case 'superFlash': this.react(1, 1.1, time); break;
      case 'roundKO': this.react(0.7, 1.6, time); break;
      case 'koLand': if (Number.isFinite(e.x) && Math.abs(e.x) > face - 140) { const W = this.side(e.x); W.dust = Math.max(W.dust, 0.6); W.dustK = 0.6; } break;
      default: break;
    }
  },

  // pó caindo do alto depois de supremo e KO (só partículas leves)
  step(dt, G, id) {
    if (id !== this.id) this.reset(id);
    if (!parParticlesReady()) return;
    const face = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 986;
    for (let i = 0; i < 2; i++) {
      const W = this.w[i], K = W.K;
      if (W.dust <= 0) continue;
      W.dust -= dt;
      if (!K || K.o.dust === false || !K.sides(i ? 1 : -1) || Math.random() > 0.55 * W.dustK) continue;
      const s = i ? 1 : -1, u = -K.T + Math.random() * (K.T + 70), x = s * (face + u), y = -280 - Math.random() * 380;
      const col = K.P.dust;
      Particles.spawn(PT.DUST, x, y, (Math.random() - 0.5) * 30, 40 + Math.random() * 60, { life: 1.1, size: 7 + Math.random() * 8, grow: 1.3, drag: 1.2, grav: 160, alpha: 0.28, rgb: col });
      if (Math.random() < 0.45) Particles.spawn(PT.DEBRIS, x, y, (Math.random() - 0.5) * 60, 60, { life: 1.4, size: 1.6 + Math.random() * 2.2, drag: 0.4, grav: 1400, vr: 8, rgb: K.P.lo });
    }
  },

  // capturas: mostra um material qualquer num cenário (cor e opções padrão); preview(null) devolve a ficha do cenário
  preview(id, mat, extra) {
    if (id === null) {
      if (this.previewOf && typeof PAREDES_PALCO !== 'undefined' && PAREDES_PALCO[this.previewOf]) extendStage(this.previewOf, { walls: PAREDES_PALCO[this.previewOf] });
      this.previewOf = null;
      return;
    }
    this.previewOf = id;
    extendStage(id, { walls: Object.assign({ mat }, extra || {}) });
    this.reset(id);
  },

  // kit de desenho de um material num cenário e lado: paleta, sementes e as funções de pintar das folhas
  kit(st, mat, o, s) {
    let oid = PAR_OIDS.get(o);
    if (oid === undefined) { oid = ++PAR_OID; PAR_OIDS.set(o, oid); this.check(o, mat); }
    const key = `parede:${st.id}:${mat}:${oid}:${s > 0 ? 'd' : 'e'}`;
    let K = this.kits.get(key);
    if (K) return K;
    // ficha trocada (extendStage de novo, prévia): as folhas da anterior saem da memória na hora
    const slot = st.id + (s > 0 ? ':d' : ':e'), old = this.active.get(slot);
    if (old) { this.kits.delete(old); if (typeof Biombo !== 'undefined') Biombo.clear(old + ':'); }
    this.active.set(slot, key);
    const spec = PAREDE_MATS[mat];
    const seed = (oid * 131 + (s > 0 ? 17 : 3) + st.id.length * 7 + st.id.charCodeAt(0)) | 0;
    const sides = o.sides === undefined ? () => true : t => (Array.isArray(o.sides) ? o.sides.includes(t) : o.sides === t);
    K = { key, st, spec, o, s, seed, sides, T: spec.T || PAR_T, P: parPalette(st, spec, o), paint: {}, keep: !!o.keep };
    K.rr = tag => rng(seed * 31 + tag);
    if (spec.layout) spec.layout(K);
    K.paint.base = c => { this.paints++; parGroundShadow(c, K); spec.paint(c, K); parFade(c, PAR_BOX); }; // pinta nas duas folhas
    // parede própria mantida: o dano não pinta a face de dentro (ela não existe ali), só a face e o chão
    const dmg = n => c => {
      this.paints++;
      if (K.keep) { c.save(); c.beginPath(); c.rect(0, PAR_DMG_BOX[1], PAR_DMG_BOX[2], -PAR_DMG_BOX[1] - 14); c.rect(PAR_DMG_BOX[0], -14, PAR_DMG_BOX[2], 60); c.clip(); }
      spec.damage(c, K, n);
      if (K.keep) c.restore();
      parFade(c, PAR_DMG_BOX);
    };
    K.paint.d1 = dmg(1);
    K.paint.d2 = dmg(2);
    if (spec.glow && o.glow) K.paint.glow = c => { this.paints++; spec.glow(c, K); parFade(c, PAR_BOX); };
    this.kits.set(key, K);
    return K;
  },

  check(o, mat) {
    const spec = PAREDE_MATS[mat], ok = new Set([...PAR_COMMON, ...(spec.opts || [])]);
    const bad = Object.keys(o).filter(k => !ok.has(k));
    if (bad.length) console.warn(`Paredes: opção desconhecida em "${mat}" (${o.stage}): ${bad.join(', ')}`);
  },

  // a parede de um lado, no plano da luta (a câmera já aplicada)
  draw(ctx, s, x0, time, ink, o, own, mat) {
    const st = typeof STAGES !== 'undefined' ? STAGES[o.stage] : null;
    if (!st) { if (own) own(ctx, s, x0, time, ink); return; }
    if (this.id !== st.id) this.reset(st.id);
    const W = this.side(s), K = this.kit(st, mat, o, s);
    W.K = K;
    if (!K.sides(s)) { if (own) own(ctx, s, x0, time, ink); return; }
    const m = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
    const sc = m ? Math.hypot(m.a, m.b) || 1 : 1, res = Math.min(sc, PAR_RES_MAX) * (o.res || 1);
    let dx = 0, dy = 0;
    const tk = time >= W.shakeAt ? clamp(1 - (time - W.shakeAt) / PAR_SHAKE, 0, 1) : 0;
    if (tk > 0 && W.shakeK > 0) {
      const a = W.shakeK * 5 * tk * tk;
      dx = Math.sin(time * 58 + s) * a; dy = Math.sin(time * 41 + 1.3 * s) * a * 0.45;
    }
    if (K.keep && own) {
      if (dx || dy) { ctx.save(); ctx.translate(dx, dy); own(ctx, s, x0, time, ink); ctx.restore(); }
      else own(ctx, s, x0, time, ink);
    }
    ctx.save();
    ctx.translate(x0 + dx, dy);
    ctx.scale(s, 1);
    if (!K.keep) {
      this.tail(ctx, K);
      Biombo.sprite(ctx, K.key + ':alto', PAR_BOX_HI, res * PAR_HI_RES, K.paint.base);
      Biombo.sprite(ctx, K.key + ':base', PAR_BOX_LO, res, K.paint.base);
      if (K.paint.glow) this.glowLayer(ctx, K, res, time);
    }
    const n = K.o.crack === false ? 0 : W.n;
    if (n >= 1) Biombo.sprite(ctx, K.key + ':d' + n, PAR_DMG_BOX, res, K.paint['d' + n]);
    // a próxima folha de dano fica pronta antes de precisar (a pintura nunca cai no quadro do baque)
    if (n < 2 && K.o.crack !== false) Biombo.sprite(ctx, K.key + ':d' + (n + 1), PAR_DMG_BOX, res, K.paint['d' + (n + 1)], 0, 0, 1, PAR_HIDDEN);
    for (const mk of W.marks) parDrawMark(ctx, mk, K.P);
    const gk = time >= W.glowAt ? clamp(1 - (time - W.glowAt) / PAR_GLOW, 0, 1) * W.glowK : 0;
    if (gk > 0.01) this.rimFlash(ctx, K, gk);
    ctx.restore();
  },

  // a face continua lisa além da folha (a câmera quase nunca chega lá; só em tomada girada)
  tail(ctx, K) {
    if (!K.tailG) {
      const g = ctx.createLinearGradient(0, 0, 0, PAR_FADE[1]);
      g.addColorStop(0, parRgb(K.P.face, 1)); g.addColorStop(0.2, parRgb(K.P.face, 1)); g.addColorStop(1, parRgb(K.P.face, 0));
      K.tailG = g;
    }
    ctx.fillStyle = K.tailG;
    ctx.fillRect(PAR_BOX[0] + PAR_BOX[2] - 2, PAR_FADE[1], PAR_TAIL, -PAR_FADE[1]);
  },

  // luz que muda (lava nas veias): outra folha, colada com alfa
  glowLayer(ctx, K, res, time) {
    const gl = K.o.glow, pulse = gl.pulse === undefined ? 0.45 : gl.pulse;
    const a = (gl.a === undefined ? 1 : gl.a) * (1 - pulse + pulse * (0.5 + 0.5 * Math.sin(time * (gl.speed || 2.4) + K.s)));
    Biombo.sprite(ctx, K.key + ':glow', PAR_BOX, res * 0.6, K.paint.glow, 0, 0, 1, { alpha: a }); // brilho é macio
  },

  // brilho da borda no supremo e no KO: a silhueta acende como um fio (aditivo), com um véu leve na face de dentro
  rimFlash(ctx, K, a) {
    if (!K.rimG) {
      const g = ctx.createLinearGradient(0, 0, 0, -640);
      g.addColorStop(0, parRgb(K.P.rim, 1)); g.addColorStop(0.55, parRgb(K.P.rim, 0.5)); g.addColorStop(1, parRgb(K.P.rim, 0));
      K.rimG = g;
    }
    const prevA = ctx.globalAlpha, prevOp = ctx.globalCompositeOperation;
    const u = K.keep ? 0 : -K.T + 1, r = K.keep ? 0 : K.T * PAR_RISE;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = K.rimG; ctx.lineCap = 'round';
    ctx.globalAlpha = prevA * a * 0.35; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(u, -r - 2); ctx.lineTo(u, -640 - r); ctx.stroke();
    ctx.globalAlpha = prevA * a * 0.9; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(u, -r - 2); ctx.lineTo(u, -640 - r); ctx.stroke();
    if (!K.keep) { ctx.globalAlpha = prevA * a * 0.12; ctx.fillStyle = K.rimG; ctx.fillRect(-K.T, -640, K.T, 640); }
    ctx.globalAlpha = prevA;
    ctx.globalCompositeOperation = prevOp;
  },
};

// material novo da biblioteca: a ficha vira um material da WALL_LIB com estado vivo
function defineParede(name, spec) {
  for (const k of ['tone', 'paint', 'damage', 'mark']) if (spec[k] === undefined) throw new Error(`Paredes: material "${name}" sem ${k}`);
  PAREDE_MATS[name] = spec;
  const fn = (ctx, s, x0, time, ink, o, own) => Paredes.draw(ctx, s, x0, time, ink, o, own, name);
  fn.live = Paredes;
  fn.ownEdge = true;
  fn.keeps = true;
  defineWallMat(name, fn);
}
