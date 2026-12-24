// Vista 2D das plataformas de mão única e da beirada (simulação em src/engine/plataformas.js). Três partes:
//  - o desenho de cada plataforma quando o Relevo 3D não está desenhando (sem WebGL, 3D desligado nas opções): o
//    beiral dos Telhados com telhas vitrificadas e cumeeira, viga de laca vermelha com friso de ouro, mãos-francesas de
//    madeira e os dois esteios; o topo desenhado coincide com o pé da simulação (y do topo);
//  - a sombra dos lutadores no topo (pltShadowY, lido por drawShadow em src/fighters/draw.js);
//  - os eventos (pousar, descer, agarrar a beirada, subir, prop no topo) e os passos no telhado viram partículas e som
//    (src/audio/sfx-plataformas.js), com ou sem o 3D. Nada daqui volta para a luta.
'use strict';

const PLT_INK = '#2a1610';
// cor de cada visual: telha (claro, meio, sombra), laca, friso, madeira
const PLT_LOOK2D = {
  beiral: { hi: '#fcd660', tile: '#e2a428', sh: '#96601a', lac: '#a82e24', lacSh: '#6e1e1a', gold: '#d8a83c', wood: '#7a4a24' },
};
// passos no telhado: quadros entre um passo e outro andando e correndo
const PLT_STEP_T = { walk: 18, run: 11 };

function pltRelevo3D() { return typeof Relevo !== 'undefined' && typeof Relevo.active === 'function' && Relevo.active(); }

function pltDrawBeiral(ctx, p) {
  const L = PLT_LOOK2D[p.look] || PLT_LOOK2D.beiral;
  const x0 = p.x0, x1 = p.x1, y = p.y, w = x1 - x0;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // esteios (de baixo para cima, atrás de tudo)
  for (const px of [x0 + 34, x1 - 34]) {
    ctx.fillStyle = L.lac; ctx.fillRect(px - 9, y + 40, 18, -y - 40);
    ctx.fillStyle = L.lacSh; ctx.fillRect(px + 3, y + 40, 6, -y - 40);
    ctx.strokeStyle = PLT_INK; ctx.lineWidth = 2.6; ctx.strokeRect(px - 9, y + 40, 18, -y - 40);
    // base de pedra
    ctx.fillStyle = '#8c8070'; ctx.fillRect(px - 16, -16, 32, 16); ctx.strokeRect(px - 16, -16, 32, 16);
  }
  // mãos-francesas: escoras diagonais do esteio até a viga
  ctx.strokeStyle = PLT_INK; ctx.lineWidth = 9;
  ctx.beginPath();
  for (const [px, d] of [[x0 + 34, 1], [x1 - 34, -1]]) { ctx.moveTo(px, y + 96); ctx.lineTo(px + d * 58, y + 40); ctx.moveTo(px, y + 96); ctx.lineTo(px - d * 30, y + 46); }
  ctx.stroke();
  ctx.strokeStyle = L.wood; ctx.lineWidth = 5;
  ctx.stroke();
  // viga de laca com friso de ouro
  ctx.fillStyle = L.lac; ctx.fillRect(x0 - 6, y + 22, w + 12, 20);
  ctx.fillStyle = L.lacSh; ctx.fillRect(x0 - 6, y + 34, w + 12, 8);
  ctx.fillStyle = L.gold; ctx.fillRect(x0 - 2, y + 27, w + 4, 3);
  ctx.strokeStyle = PLT_INK; ctx.lineWidth = 2.6; ctx.strokeRect(x0 - 6, y + 22, w + 12, 20);
  // cabeças de caibro (discos de bronze sob o beiral)
  ctx.fillStyle = L.gold; ctx.lineWidth = 1.6;
  for (let x = x0 + 14; x < x1 - 6; x += 26) { ctx.beginPath(); ctx.arc(x, y + 17, 4.2, 0, TAU); ctx.fill(); ctx.stroke(); }
  // telhado: placa de telha com as pontas do beiral viradas para cima; o topo plano é o chão (y)
  const curl = 26;
  const roofPath = () => {
    ctx.beginPath();
    ctx.moveTo(x0 - curl, y - 12);
    ctx.quadraticCurveTo(x0 - 6, y + 2, x0 + 10, y);
    ctx.lineTo(x1 - 10, y);
    ctx.quadraticCurveTo(x1 + 6, y + 2, x1 + curl, y - 12);
    ctx.lineTo(x1 + curl - 6, y + 14);
    ctx.lineTo(x0 - curl + 6, y + 14);
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(0, y - 4, 0, y + 14);
  g.addColorStop(0, L.hi); g.addColorStop(0.5, L.tile); g.addColorStop(1, L.sh);
  ctx.fillStyle = g; roofPath(); ctx.fill();
  // canais de telha (verticais) e testeiras redondas na beira
  ctx.save(); roofPath(); ctx.clip();
  ctx.strokeStyle = L.sh; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = x0 - curl + 8; x < x1 + curl; x += 13) { ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14); }
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = L.tile; ctx.lineWidth = 1.6; ctx.strokeStyle = PLT_INK;
  for (let x = x0 - curl + 14; x < x1 + curl - 8; x += 13) { ctx.beginPath(); ctx.arc(x, y + 14, 4.6, 0, Math.PI); ctx.fill(); ctx.stroke(); }
  ctx.lineWidth = 2.8; roofPath(); ctx.stroke();
  // cumeeira: faixa de telha mais clara no topo (é onde se pisa)
  ctx.strokeStyle = L.hi; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x0 + 10, y + 1.5); ctx.lineTo(x1 - 10, y + 1.5); ctx.stroke();
}

// patamar da escada de incêndio do Beco: grade de ferro com cantoneira, guarda-corpo na frente, mãos-francesas de
// ferro na parede e o lance diagonal descendo para a esquerda até o chão
function pltDrawEscada(ctx, p) {
  const x0 = p.x0, x1 = p.x1, y = p.y;
  const ferro = '#3a3c46', claro = '#5a5e6a', ferrugem = '#6a4232';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // lance descendo para a esquerda: longarina, degraus e corrimão
  const sx = x0 - 6, ex = x0 + y * 0.95;
  ctx.strokeStyle = PLT_INK; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(sx, y + 8); ctx.lineTo(ex, 0); ctx.stroke();
  ctx.strokeStyle = ferro; ctx.lineWidth = 5; ctx.stroke();
  for (let k = 1; k < 10; k++) {
    const t = k / 10, x = sx + (ex - sx) * t, yy = (y + 8) * (1 - t);
    ctx.fillStyle = claro; ctx.fillRect(x - 12, yy - 3, 22, 4);
    ctx.strokeStyle = PLT_INK; ctx.lineWidth = 1.4; ctx.strokeRect(x - 12, yy - 3, 22, 4);
  }
  ctx.strokeStyle = PLT_INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(sx, y - 46); ctx.lineTo(ex, -54); ctx.stroke();
  ctx.strokeStyle = ferrugem; ctx.lineWidth = 2.6; ctx.stroke();
  // mãos-francesas de ferro (escoras até a parede ao fundo)
  ctx.strokeStyle = PLT_INK; ctx.lineWidth = 6;
  ctx.beginPath();
  for (const px of [x0 + 30, x1 - 30]) { ctx.moveTo(px, y + 8); ctx.lineTo(px + (px < (x0 + x1) / 2 ? 36 : -36), y + 64); }
  ctx.stroke();
  ctx.strokeStyle = ferro; ctx.lineWidth = 3; ctx.stroke();
  // piso: chapa com a grade por cima e a cantoneira da beira
  ctx.fillStyle = ferro; ctx.fillRect(x0, y, x1 - x0, 9);
  ctx.strokeStyle = claro; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = x0 + 6; x < x1; x += 10) { ctx.moveTo(x, y + 1); ctx.lineTo(x, y + 8); }
  ctx.stroke();
  ctx.strokeStyle = PLT_INK; ctx.lineWidth = 2.4; ctx.strokeRect(x0, y, x1 - x0, 9);
  // guarda-corpo: balaústres e corrimão enferrujado
  ctx.strokeStyle = PLT_INK; ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let x = x0 + 4; x <= x1 - 4; x += 24) { ctx.moveTo(x, y); ctx.lineTo(x, y - 46); }
  ctx.moveTo(x0, y - 46); ctx.lineTo(x1, y - 46);
  ctx.stroke();
  ctx.strokeStyle = ferrugem; ctx.lineWidth = 1.8; ctx.stroke();
}

const PLT_DRAW2D = { beiral: pltDrawBeiral, escada: pltDrawEscada };

// ---------- sombra no topo ----------
// a lista da partida em curso, lida a cada quadro pelo desenho (a tela de seleção não usa: fica velha e é ignorada)
let PLT_SHADOW = { list: null, at: 0 };
const PLT_SHADOW_STALE = 250;

function pltNow() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); }

// y do chão sob x para quem tem o ponto mais baixo do corpo em `low`: o topo mais alto abaixo dele, ou 0
function pltShadowY(x, low) {
  const S = PLT_SHADOW;
  if (!S.list || pltNow() - S.at > PLT_SHADOW_STALE) return 0;
  let g = 0;
  for (const p of S.list) if (x >= p.x0 - 4 && x <= p.x1 + 4 && p.y >= low - 6 && p.y < g) g = p.y;
  return g;
}

// ---------- passos no telhado ----------
const PLT_STEPS = { frame: -1, last: [-99, -99] };
function pltSteps(M) {
  if (PLT_STEPS.frame === M.frame) return;
  if (M.frame < PLT_STEPS.frame) PLT_STEPS.last = [-99, -99];
  PLT_STEPS.frame = M.frame;
  for (const F of M.fighters) {
    const T = PLT_STEP_T[F.st];
    if (!T || M.pltS.on[F.slot] < 0) continue;
    if (M.frame - PLT_STEPS.last[F.slot] < T) continue;
    PLT_STEPS.last[F.slot] = M.frame;
    Sound.sfx('pltStep', F.st === 'run' ? 0.5 : 0.35);
  }
}

// embrulha o desenho dos elementos fixos: mesma assinatura, chamado pelo render.js nas duas camadas
{
  const pltBaseDraw = typeof drawFixtures === 'function' ? drawFixtures : null;
  drawFixtures = function (ctx, G, env, layer) {
    if (pltBaseDraw) pltBaseDraw(ctx, G, env, layer);
    const S = G && G.M && G.M.pltS;
    if (layer !== 'back') return;
    PLT_SHADOW = { list: S ? S.list : null, at: pltNow() };
    if (!S) return;
    pltSteps(G.M);
    if (pltRelevo3D()) return;
    ctx.save();
    for (const p of S.list) (PLT_DRAW2D[p.look] || pltDrawBeiral)(ctx, p);
    ctx.restore();
  };
}

// ---------- eventos da simulação → partículas e som ----------
const PLT_TILE_RGB = [226, 180, 90];

Object.assign(FXP.events, {
  pltLand(e) {
    const k = clamp((e.v || 0) / 900, 0.25, 1);
    Particles.burst(PT.DUST, e.x, e.ey, Math.round(4 + k * 6), { dir: -90, spread: 160, speed: 80 + k * 90, size: 8, life: 0.45, alpha: 0.28, grow: 1.4, drag: 2.2, rgb: PLT_TILE_RGB });
    Sound.sfx('pltTile', 0.35 + k * 0.5);
  },
  pltDrop(e) {
    Particles.burst(PT.DEBRIS, e.x, e.ey + 10, 4, { dir: 90, spread: 60, speed: 120, size: 3.4, life: 0.6, grav: 1400, spin: 10, rgb: [200, 140, 40] });
    Sound.sfx('pltCreak', 0.6);
  },
  pltEdge(e) { Sound.sfx('pltStep', 0.4); },
  pltLedge(e) {
    Particles.burst(PT.DUST, e.ex, e.ey, 5, { dir: -90, spread: 120, speed: 70, size: 6, life: 0.4, alpha: 0.3, grow: 1.3, drag: 2, rgb: PLT_TILE_RGB });
    Sound.sfx('pltGrab', 0.7);
  },
  pltClimb(e) { Sound.sfx('pltClimb', 0.6); },
  pltClimbed(e) { Sound.sfx('pltStep', 0.5); },
  pltLedgeOff(e) { if (e.how === 'jump') Sound.sfx('pltStep', 0.5); },
  pltProp(e) {
    Particles.burst(PT.DUST, e.x, e.y, 4, { dir: -90, spread: 140, speed: 70, size: 6, life: 0.35, alpha: 0.25, grow: 1.3, drag: 2, rgb: PLT_TILE_RGB });
    Sound.sfx('pltTile', 0.4);
  },
});
