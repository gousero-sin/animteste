// The Ember Crucible — Kane, o Fundidor de Sinos: artes visuais sólidas de especiais e golpes carregados.
// Tudo opaco em bronze fundido (#b87a3d), pátina verdigris (#3ca88e), ouro acústico (#ffe082) e contorno grosso #141210:
//   - Carga viva (H, HF, HD, SN): Sino de Templo Fantasma crescendo + Mandalas Cimáticas girando + Tora Shumoku no lv 2;
//   - SN: Anel Entalhado 3D com glifos girando e Mandala Acústica Real dupla (PROJ.knbGrandRing);
//   - SF: Cabeça de Dragão/Carneiro de Bronze na ponta do aríete + rastro de placas segmentadas;
//   - SD: Ondas estacionárias duplas brotando da fenda incandescente do sino das costas;
//   - SU: Pilar acústico de campanário de madeira escura e verdigris;
//   - SB: Palma dourada selando o sino + halo curativo verdigris;
//   - JS / JSD: Medalhão aéreo diagonal e Campânula Gigante envolvendo Kane na queda + cratera de bronze.
'use strict';

const knbViewOf = slot => (typeof G !== 'undefined' && G && G.views ? G.views[slot] : null);
const knbFighterOf = (env, slot) => (env && env.M && env.M.fighters ? env.M.fighters[slot] : null);

// Desenha polígono regular ou estrela cimática sólida/vazada com contorno grosso #141210
function knbRegPoly(n, r, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

function knbDrawCymaticMandala(ctx, r, rot, gold, spokes = 8, fillAlpha = 0.24) {
  const main = gold ? KNB_WAVE : KNB_PATINA_HI;
  const mid = gold ? KNB_BRONZE_HI : KNB_PATINA;
  // Anel externo octogonal/estrelado com pétalas acústicas
  const outer = [];
  const N = spokes * 4;
  for (let i = 0; i <= N; i++) {
    const a = rot + (i / N) * TAU;
    const rr = r * (1 + 0.1 * Math.cos(a * spokes));
    outer.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  if (fillAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= fillAlpha;
    knbFill(ctx, outer, gold ? KNB_BRONZE : KNB_PATINA_LO, null);
    ctx.restore();
  }
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6.2; poly(ctx, outer); ctx.stroke();
  ctx.strokeStyle = mid; ctx.lineWidth = 3.4; poly(ctx, outer); ctx.stroke();
  ctx.strokeStyle = main; ctx.lineWidth = 1.5; poly(ctx, outer); ctx.stroke();

  // Polígono interno contra-rotacionado
  const inner = knbRegPoly(spokes, r * 0.68, -rot * 1.3);
  ctx.strokeStyle = KNB_INK; ctx.lineWidth = 5; poly(ctx, inner); ctx.closePath(); ctx.stroke();
  ctx.strokeStyle = main; ctx.lineWidth = 2.4; poly(ctx, inner); ctx.closePath(); ctx.stroke();

  // Raios harmônicos e pinos (chichi)
  for (let i = 0; i < spokes; i++) {
    const a = rot + (i / spokes) * TAU;
    const x0 = Math.cos(a) * r * 0.26, y0 = Math.sin(a) * r * 0.26;
    const x1 = Math.cos(a) * r * 0.92, y1 = Math.sin(a) * r * 0.92;
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 4.2; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
    ctx.strokeStyle = i % 2 ? main : mid; ctx.lineWidth = 2; poly(ctx, [[x0, y0], [x1, y1]]); ctx.stroke();
    ctx.fillStyle = main; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 1.4;
    circle(ctx, Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, 3.2); ctx.fill(); ctx.stroke();
  }
}

// Corrente pesada de ferro com elos alternados e contorno #141210
function knbDrawChain(ctx, x0, y0, x1, y1, linkLen = 15, w = 5.5) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const n = Math.max(2, Math.floor(L / linkLen)), ang = Math.atan2(dy, dx);
  ctx.save();
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    if (i % 2 === 0) {
      ctx.fillStyle = KNB_INK; ctx.beginPath(); ctx.ellipse(0, 0, linkLen * 0.56, w, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#7e8696'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(0, 0, linkLen * 0.4, w * 0.58, 0, 0, TAU); ctx.stroke();
    } else {
      ctx.fillStyle = KNB_INK; ctx.fillRect(-linkLen * 0.42, -w * 0.48, linkLen * 0.84, w * 0.96);
      ctx.fillStyle = '#535864'; ctx.fillRect(-linkLen * 0.3, -w * 0.24, linkLen * 0.6, w * 0.48);
    }
    ctx.restore();
  }
  ctx.restore();
}

// Tora suspensa de santuário (Shumoku) sólida em madeira escura, cintas de bronze e cabeçote de impacto
function knbDrawShumokuLog(ctx, len = 128, r = 17, glow = 0.5) {
  const hw = len * 0.5;
  const body = [[-hw, -r * 0.88], [hw - 10, -r], [hw + 6, -r * 0.55], [hw + 6, r * 0.55], [hw - 10, r], [-hw, r * 0.88], [-hw - 5, 0]];
  const grd = ctx.createLinearGradient(0, -r, 0, r);
  grd.addColorStop(0, '#6b452d');
  grd.addColorStop(0.48, '#3b2518');
  grd.addColorStop(1, '#21130b');
  knbFill(ctx, body, grd, KNB_INK, 3.2);

  // Cabeçote frontal revestido em bronze e verdigris
  const cap = [[hw - 22, -r * 1.03], [hw - 4, -r * 1.05], [hw + 7, -r * 0.58], [hw + 7, r * 0.58], [hw - 4, r * 1.05], [hw - 22, r * 1.03]];
  knbFill(ctx, cap, glow > 0.6 ? KNB_BRONZE_HI : KNB_BRONZE, KNB_INK, 2.6);
  knbFill(ctx, [[hw - 17, -r * 0.65], [hw - 6, -r * 0.65], [hw - 6, r * 0.65], [hw - 17, r * 0.65]], glow > 0.7 ? KNB_WAVE : KNB_PATINA, KNB_INK, 1.6);

  // Cintas de ferro e argolas de suspensão
  for (const x of [-hw + 18, 0, hw - 28]) {
    ctx.fillStyle = '#5a606e'; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 2.2;
    ctx.fillRect(x - 4, -r * 1.04, 8, r * 2.08);
    ctx.strokeRect(x - 4, -r * 1.04, 8, r * 2.08);
  }
}

// ============================================================================
// 1. CARGA VIVA (H, HF, HD, SN): Sino de Templo Fantasma + Mandalas Cimáticas
// ============================================================================
function knbChargeRatio(F) {
  if (!F || F.st !== 'attack' || !(F.chargeT > 0) || F.chargeDone) return 0;
  const mv = CHARS.kane && CHARS.kane.moves ? CHARS.kane.moves[F.mv] : null;
  const max = mv && mv.charge ? mv.charge.max : 40;
  return clamp(F.chargeT / max, 0.05, 1);
}

FXD.knbChargePhantomBell = {
  layer: 'back', life: 1.6,
  draw(ctx, e, age, env) {
    const F = knbFighterOf(env, e.slot);
    const u = knbChargeRatio(F);
    if (u <= 0) { if (e.endT === undefined) { e.endT = age; e.life = Math.min(e.life, age + 0.16); } }
    const fade = e.endT === undefined ? 1 : clamp(1 - (age - e.endT) / 0.16, 0, 1);
    if (fade <= 0.02 || !F) return;
    const lv = e.lastU = Math.max(e.lastU || 0.1, u);
    const gold = lv >= 0.88, midLv = lv >= 0.38;
    const sc = lerp(0.54, 1.16, Ease.o(lv));
    const W = 74 * sc, H = 178 * sc;
    const jit = midLv ? Math.sin(age * 46) * 2.5 * lv : 0;

    ctx.save();
    ctx.translate(F.x + jit, F.y);
    ctx.globalAlpha = fade * lerp(0.55, 0.9, lv);

    // Campânula de Templo Fantasma sólida-translúcida crescendo ao redor de Kane
    const bell = [
      [-W * 0.54, -H], [W * 0.54, -H],
      [W * 0.8, -H + 26 * sc], [W * 0.95, -H * 0.46], [W * 1.1, -12 * sc], [W * 1.16, 0],
      [-W * 1.16, 0], [-W * 1.1, -12 * sc], [-W * 0.95, -H * 0.46], [-W * 0.8, -H + 26 * sc],
    ];
    const grd = ctx.createLinearGradient(-W, -H, W, 0);
    grd.addColorStop(0, gold ? KNB_BRONZE : KNB_PATINA_LO);
    grd.addColorStop(0.5, gold ? KNB_BRONZE_HI : KNB_PATINA);
    grd.addColorStop(1, KNB_BRONZE_DEEP);
    ctx.save();
    ctx.globalAlpha *= 0.44;
    knbFill(ctx, bell, grd, null);
    ctx.restore();

    // Alça ryūzu no topo e faixas de relevo
    ctx.beginPath(); ctx.arc(0, -H - 2 * sc, 16 * sc, Math.PI, TAU);
    ctx.lineWidth = 6 * sc; ctx.strokeStyle = KNB_INK; ctx.stroke();
    ctx.lineWidth = 3.2 * sc; ctx.strokeStyle = gold ? KNB_WAVE : KNB_PATINA_HI; ctx.stroke();

    ctx.strokeStyle = gold ? KNB_WAVE : KNB_PATINA_HI; ctx.lineWidth = 2.6 * sc;
    poly(ctx, [[-W * 0.9, -H * 0.64], [W * 0.9, -H * 0.64]]); ctx.stroke();
    poly(ctx, [[-W * 1.02, -H * 0.28], [W * 1.02, -H * 0.28]]); ctx.stroke();
    knbFill(ctx, bell, null, KNB_INK, 4 * sc);
    knbFill(ctx, bell, null, gold ? KNB_WAVE : KNB_PATINA_HI, 1.6 * sc);

    // Fenda incandescente acendendo no centro
    if (midLv) {
      const cr = [[4 * sc, -4], [-7 * sc, -H * 0.3], [8 * sc, -H * 0.56], [-4 * sc, -H * 0.82]];
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6 * sc; poly(ctx, cr); ctx.stroke();
      ctx.strokeStyle = gold ? KNB_CRACK_HI : KNB_CRACK; ctx.lineWidth = 3 * sc; poly(ctx, cr); ctx.stroke();
    }
    ctx.restore();
  },
};

FXD.knbChargeMandalas = {
  layer: 'front', life: 1.6,
  draw(ctx, e, age, env) {
    const F = knbFighterOf(env, e.slot), v = knbViewOf(e.slot);
    const u = knbChargeRatio(F);
    if (u <= 0) { if (e.endT === undefined) { e.endT = age; e.life = Math.min(e.life, age + 0.14); } }
    const fade = e.endT === undefined ? 1 : clamp(1 - (age - e.endT) / 0.14, 0, 1);
    if (fade <= 0.02 || !F) return;
    const lv = e.lastU = Math.max(e.lastU || 0.1, u);
    const gold = lv >= 0.88, spin = age * (2.4 + lv * 4.2) * F.face;

    // 1. Mandala Cimática no chão sob os pés
    ctx.save();
    ctx.globalAlpha = fade * 0.92;
    ctx.translate(F.x, 2);
    ctx.scale(1, 0.24);
    knbDrawCymaticMandala(ctx, lerp(62, 132, lv), spin, gold, 8, 0.2);
    ctx.restore();

    // 2. Mandala vertical girando nas mãos / cabeçote da trave
    const hp = v && v.S && v.S.hF ? v.S.hF : [F.x + F.face * 24, F.y - 110];
    ctx.save();
    ctx.globalAlpha = fade * 0.9;
    ctx.translate(hp[0], hp[1]);
    ctx.scale(0.62, 1);
    knbDrawCymaticMandala(ctx, lerp(28, 62, lv), -spin * 1.35, gold, 6, 0.18);
    ctx.restore();
  },
};

// Tora de Cerco Suspensa (Shumoku) que bate junto quando chargeLv === 2 é liberado!
FXD.knbShumokuStrike = {
  layer: 'front', life: 0.56,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1;
    const swing = k < 0.28 ? Ease.i2(k / 0.28) : 1 + Ease.o((k - 0.28) / 0.72) * 0.12;
    const pivotX = e.x + f * 36, pivotY = e.y - 310;
    const ang = lerp(-f * 0.72, f * 0.18, Math.min(1.12, swing));
    const L = 215;
    const logX = pivotX + Math.sin(ang) * L, logY = pivotY + Math.cos(ang) * L;
    const fade = k > 0.68 ? (1 - k) / 0.32 : Math.min(1, k * 8);

    ctx.save();
    ctx.globalAlpha = fade;
    // Duas correntes de ferro descendo do teto até a tora
    knbDrawChain(ctx, pivotX - f * 34, pivotY, logX - f * 34, logY - 14, 14, 5);
    knbDrawChain(ctx, pivotX + f * 28, pivotY, logX + f * 28, logY - 14, 14, 5);

    ctx.translate(logX, logY);
    ctx.rotate(-ang * 0.35);
    ctx.scale(f, 1);
    knbDrawShumokuLog(ctx, 134, 18, 0.95);
    ctx.restore();
  },
};

function knbSpellFrame(F, view) {
  if (F.st === 'attack' && F.chargeT > 0 && !F.chargeDone) {
    if (!view.knbChargeFx || view.knbChargeFx.life <= 0 || view.knbChargeMv !== F.mv) {
      view.knbChargeMv = F.mv;
      view.knbChargeFx = Effects.spawn('knbChargePhantomBell', { slot: F.slot, life: 1.8 });
      Effects.spawn('knbChargeMandalas', { slot: F.slot, life: 1.8 });
    }
    if (F.chargeT % 8 === 0) knbSparks(F.x, F.y - 95, 4, F.chargeT > 24 ? KNB_GOLD_ARR : KNB_PATINA_ARR, 260);
  } else {
    view.knbChargeMv = null;
  }
}

// ============================================================================
// 2. PROJÉTEIS ENTALHADOS DE SN, JS E SINO DOBRADO + MANDALA REAL (knbGrandRing)
// ============================================================================
function knbDrawCarvedRingProj(ctx, P, x, y, tilt, gold) {
  const f = P.face || Math.sign(P.vx || 1) || 1, t = P.t || 0;
  const rx = 24, ry = gold ? 58 : 54;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt * f);

  // Rastro de anéis harmônicos sólidos
  for (let r = 2; r >= 1; r--) {
    const dx = -f * r * 16, sc = 1 - r * 0.16;
    ctx.globalAlpha = 0.42 / r;
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(dx, 0, rx * sc, ry * sc, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = gold ? KNB_WAVE : KNB_PATINA_HI; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(dx, 0, rx * sc, ry * sc, 0, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Parede traseira 3D do aro entalhado de bronze
  ctx.lineWidth = 12; ctx.strokeStyle = KNB_INK;
  ctx.beginPath(); ctx.ellipse(-f * 6, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = 7.5; ctx.strokeStyle = gold ? KNB_BRONZE_LO : KNB_PATINA_LO;
  ctx.beginPath(); ctx.ellipse(-f * 6, 0, rx, ry, 0, 0, TAU); ctx.stroke();

  // Dentes/entalhes giratórios ao redor do aro
  for (let i = 0; i < 8; i++) {
    const a = t * 0.14 * f + (i / 8) * TAU;
    const px = Math.cos(a) * rx, py = Math.sin(a) * ry;
    const nx = Math.cos(a) * 8, ny = Math.sin(a) * 10;
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6.5; poly(ctx, [[px, py], [px + nx, py + ny]]); ctx.stroke();
    ctx.strokeStyle = gold ? KNB_WAVE : KNB_BRONZE_HI; ctx.lineWidth = 3.2; poly(ctx, [[px, py], [px + nx, py + ny]]); ctx.stroke();
  }

  // Aro frontal chanfrado com glifo central 鐘
  ctx.lineWidth = 10.5; ctx.strokeStyle = KNB_INK;
  ctx.beginPath(); ctx.ellipse(f * 3, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = 6; ctx.strokeStyle = gold ? KNB_BRONZE_HI : KNB_PATINA;
  ctx.beginPath(); ctx.ellipse(f * 3, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  ctx.lineWidth = 2.2; ctx.strokeStyle = gold ? '#ffffff' : KNB_PATINA_HI;
  ctx.beginPath(); ctx.ellipse(f * 4, 0, rx * 0.96, ry * 0.96, 0, f > 0 ? -1.1 : Math.PI - 1.1, f > 0 ? 1.1 : Math.PI + 1.1); ctx.stroke();

  ctx.font = '700 24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = KNB_INK; ctx.strokeText('鐘', 0, 1);
  ctx.fillStyle = gold ? KNB_WAVE : KNB_PATINA_HI; ctx.fillText('鐘', 0, 1);
  ctx.restore();
}

PROJ.knbRing.draw = (ctx, P, x, y) => knbDrawCarvedRingProj(ctx, P, x, y, 0, false);
PROJ.knbAirRing.draw = (ctx, P, x, y) => knbDrawCarvedRingProj(ctx, P, x, y, 0.68, false);
PROJ.knbEcho.draw = (ctx, P, x, y) => {
  const tilt = P.kind === 'SU' ? -1.45 : P.kind === 'JS' ? 0.68 : 0;
  knbDrawCarvedRingProj(ctx, P, x, y, tilt, true);
};

// Mandala Acústica Real (SN carregado lv 2 — PROJ.knbGrandRing)
PROJ.knbGrandRing.draw = (ctx, P, x, y) => {
  const f = P.face || 1, t = P.t || 0;
  ctx.save();
  ctx.translate(x, y);
  // Rastro duplo de aros sônicos
  for (let r = 3; r >= 1; r--) {
    ctx.globalAlpha = 0.35 / r;
    ctx.save();
    ctx.translate(-f * r * 20, 0);
    ctx.scale(0.62 * (1 - r * 0.1), 1 - r * 0.1);
    knbDrawCymaticMandala(ctx, 74, t * 0.16 * f, r % 2 === 1, 8, 0);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.scale(0.68, 1);
  knbDrawCymaticMandala(ctx, 78, t * 0.2 * f, true, 8, 0.3);
  knbDrawCymaticMandala(ctx, 50, -t * 0.28 * f, false, 6, 0.25);
  ctx.restore();

  // Medalhão central de bronze fundido com glifo 鐘 incandescente
  ctx.fillStyle = KNB_BRONZE_DEEP; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 3;
  circle(ctx, 0, 0, 20); ctx.fill(); ctx.stroke();
  ctx.font = '700 26px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = KNB_WAVE; ctx.fillText('鐘', 0, 1);
  ctx.restore();
};

// ============================================================================
// 3. PEÇAS SÓLIDAS DE CADA ESPECIAL (SF, SD, SU, SB, JS, JSD)
// ============================================================================

// SF (Aríete de Fundição): Cabeça de Dragão/Carneiro de Bronze + Rastro de Placas
FXD.knbRamDragon = {
  layer: 'front', life: 0.42,
  draw(ctx, e, age, env) {
    const F = knbFighterOf(env, e.slot), v = knbViewOf(e.slot);
    if (!F) return;
    const k = age / e.life, f = F.face;
    const tip = knbTipOf(F, v);
    const fade = k > 0.72 ? (1 - k) / 0.28 : Math.min(1, k * 10);

    ctx.save();
    ctx.globalAlpha = fade;
    // Rastro de 4 placas de armadura de bronze e verdigris atrás do cabeçote
    for (let i = 4; i >= 1; i--) {
      const px = tip[0] - f * (24 + i * 24), py = tip[1] + Math.sin(age * 30 + i) * 2;
      const h = 28 - i * 3;
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(f, 1);
      ctx.globalAlpha = fade * (0.92 - i * 0.16);
      knbFill(ctx, [[-10, -h], [8, -h * 0.8], [14, 0], [8, h * 0.8], [-10, h], [-4, 0]], i % 2 ? KNB_PATINA : KNB_BRONZE, KNB_INK, 2.4);
      ctx.restore();
    }

    // Cabeça escultural de Dragão/Carneiro de Bronze na ponta do aríete
    ctx.translate(tip[0] + f * 6, tip[1]);
    ctx.scale(f, 1);
    // Chifres curvos de carneiro/dragão em verdigris
    const hornTop = [[-8, -12], [-28, -32], [-46, -24], [-38, -8], [-16, -6]];
    const hornBot = [[-8, 12], [-28, 32], [-46, 24], [-38, 8], [-16, 6]];
    knbFill(ctx, hornTop, KNB_PATINA, KNB_INK, 2.8);
    knbFill(ctx, hornBot, KNB_PATINA_LO, KNB_INK, 2.8);
    // Crânio chanfrado de bronze fundido
    const skull = [[-22, -20], [12, -22], [34, -9], [40, 0], [34, 9], [12, 22], [-22, 20], [-14, 0]];
    knbFill(ctx, skull, KNB_BRONZE, KNB_INK, 3.2);
    knbFill(ctx, [[-14, -18], [12, -19], [32, -8], [10, -4], [-12, -6]], KNB_BRONZE_HI, null);
    // Goela de fornalha acesa e olho dourado
    knbFill(ctx, [[8, -7], [31, -4], [35, 0], [31, 4], [8, 7]], KNB_CRACK_HI, KNB_INK, 1.8);
    ctx.fillStyle = KNB_WAVE; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 1.6;
    circle(ctx, 6, -12, 4.2); ctx.fill(); ctx.stroke();
    ctx.restore();
  },
};

// SD (Tocar o Bronze): Jato incandescente da fenda + ondas estacionárias sólidas duplas
FXD.knbSelfBellWaves = {
  layer: 'front', life: 0.44,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(k);
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, e.y);

    // Labareda sólida dourada saindo da fenda do sino
    const flare = [[-8, 36], [-18 * (1 - k * 0.4), -48 * u], [0, -78 * u], [18 * (1 - k * 0.4), -44 * u], [8, 36]];
    knbFill(ctx, flare, KNB_WAVE, KNB_INK, 2.6);

    // Duas meias-luas esculpidas de ondas estacionárias expandindo para frente e para trás
    for (const side of [-1, 1]) {
      for (let lv = 0; lv < 2; lv++) {
        const R = lerp(28, 138 - lv * 32, u);
        const outer = [], inner = [];
        for (let i = 0; i <= 16; i++) {
          const a = lerp(-0.95, 0.95, i / 16) + (side < 0 ? Math.PI : 0);
          const wv = Math.sin(i * 1.3 + age * 36) * 5 * (1 - k);
          const th = (13 - lv * 4) * (1 - k * 0.5) * Math.sin((i / 16) * Math.PI);
          outer.push([Math.cos(a) * (R + wv + th), Math.sin(a) * (R * 0.9 + wv)]);
          inner.push([Math.cos(a) * (R + wv - th), Math.sin(a) * (R * 0.9 + wv)]);
        }
        knbFill(ctx, outer.concat(inner.reverse()), lv === 0 ? KNB_PATINA_HI : KNB_WAVE, KNB_INK, 2.6);
      }
    }
    ctx.restore();
  },
};

// SU (Jugo Ascendente): Pilar Acústico de Campanário erguendo-se ao céu
FXD.knbBelfryPillar = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(Math.min(1, k * 2.4));
    const H = 265 * up, W = 68 * (1 - k * 0.15);
    ctx.save();
    ctx.globalAlpha = k > 0.62 ? (1 - k) / 0.38 : 1;
    ctx.translate(e.x, 0);

    // Coluna central de ressonância verdigris/ouro
    const g = ctx.createLinearGradient(0, -H, 0, 0);
    g.addColorStop(0, KNB_WAVE); g.addColorStop(0.55, KNB_PATINA); g.addColorStop(1, KNB_BRONZE_LO);
    ctx.save(); ctx.globalAlpha *= 0.45;
    ctx.fillStyle = g; ctx.fillRect(-W * 0.72, -H, W * 1.44, H);
    ctx.restore();

    // Vigas laterais de madeira escura do campanário e travessas de bronze
    for (const sx of [-1, 1]) {
      knbFill(ctx, [[sx * W, 0], [sx * (W + 11), 0], [sx * (W * 0.88 + 9), -H], [sx * W * 0.88, -H]], '#3b2518', KNB_INK, 2.8);
    }
    // Telhado/arquitrave de santuário no topo do pilar
    const roofY = -H;
    const roof = [[-W * 1.32, roofY + 12], [-W * 0.95, roofY - 14], [W * 0.95, roofY - 14], [W * 1.32, roofY + 12], [W * 1.05, roofY + 20], [-W * 1.05, roofY + 20]];
    knbFill(ctx, roof, KNB_PATINA, KNB_INK, 3);
    // Três aros ascendentes
    for (let i = 0; i < 3; i++) {
      const yy = -H * ((i + 0.6) / 3.2);
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, yy, W * 0.95, 13, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = i === 2 ? KNB_WAVE : KNB_PATINA_HI; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, yy, W * 0.95, 13, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  },
};

// SB (Mão no Bronze): Palma Dourada selando o sino + Halo Curativo Verdigris
FXD.knbGoldenPalmSeal = {
  layer: 'front', life: 0.58,
  draw(ctx, e, age) {
    const k = age / e.life, sc = k < 0.2 ? lerp(1.6, 1.0, Ease.o(k / 0.2)) : 1 + (k - 0.2) * 0.08;
    const fade = k > 0.65 ? (1 - k) / 0.35 : 1;
    ctx.save();
    ctx.globalAlpha = fade;

    // Halo curativo verdigris no chão com pétalas subindo
    ctx.save();
    ctx.translate(e.fx, 2);
    ctx.scale(1, 0.24);
    knbDrawCymaticMandala(ctx, lerp(120, 88, Ease.o(k)), -age * 2.2, false, 6, 0.28);
    ctx.restore();

    for (let i = 0; i < 6; i++) {
      const a = age * 2.5 + (i / 6) * TAU;
      const px = e.fx + Math.cos(a) * 56, py = -18 - ((age * 150 + i * 26) % 135);
      knbFill(ctx, [[px, py - 8], [px + 6, py], [px, py + 8], [px - 6, py]], KNB_PATINA_HI, KNB_INK, 1.6);
    }

    // Palma Dourada Aberta estampada sobre o sino
    ctx.translate(e.x, e.y);
    ctx.scale(sc, sc);
    const palm = [
      [-18, 26], [-24, 6], [-32, -8], [-24, -14], [-17, -4],
      [-17, -32], [-9, -34], [-8, -10],
      [-5, -38], [4, -38], [4, -10],
      [7, -34], [15, -32], [14, -8],
      [18, -24], [25, -20], [22, 8], [16, 26],
    ];
    knbFill(ctx, palm, KNB_WAVE, KNB_INK, 3.2);
    ctx.fillStyle = KNB_BRONZE; circle(ctx, 0, 8, 10); ctx.fill();
    ctx.font = '700 15px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = KNB_INK; ctx.fillText('鐘', 0, 9);
    ctx.restore();
  },
};

// JS (Dobrar do Alto): Medalhão Tsuki-za aéreo + chevrons diagonais
FXD.knbAirMandalaCast = {
  layer: 'front', life: 0.34,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1;
    ctx.save();
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, e.y);
    ctx.rotate(0.68 * f);
    ctx.scale(0.65, 1);
    knbDrawCymaticMandala(ctx, lerp(24, 58, Ease.o(k)), age * 5 * f, false, 6, 0.25);
    ctx.restore();
  },
};

// JSD (Queda do Sino): Campânula Gigante envolvendo Kane na descida + Cratera no impacto
FXD.knbDiveBellShell = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age, env) {
    const F = knbFighterOf(env, e.slot);
    if (!F || !(F.st === 'attack' && F.mv === 'JSD')) {
      if (e.endT === undefined) { e.endT = age; e.life = Math.min(e.life, age + 0.12); }
    }
    const fade = e.endT === undefined ? Math.min(1, age * 12) : clamp(1 - (age - e.endT) / 0.12, 0, 1);
    if (!F || fade <= 0.02) return;
    const W = 68, H = 152;
    ctx.save();
    ctx.globalAlpha = fade * 0.88;
    ctx.translate(F.x, F.y - 8);
    ctx.rotate(-F.face * 0.12);

    const shell = [
      [-W * 0.55, -H], [W * 0.55, -H], [W * 0.86, -H + 26], [W * 1.06, -18], [W * 1.15, 4],
      [-W * 1.15, 4], [-W * 1.06, -18], [-W * 0.86, -H + 26],
    ];
    const grd = ctx.createLinearGradient(-W, -H, W, 0);
    grd.addColorStop(0, KNB_BRONZE_LO); grd.addColorStop(0.5, KNB_BRONZE_HI); grd.addColorStop(1, KNB_BRONZE_DEEP);
    ctx.save(); ctx.globalAlpha *= 0.72; knbFill(ctx, shell, grd, null); ctx.restore();
    ctx.fillStyle = KNB_PATINA; ctx.fillRect(-W * 0.82, -H + 4, W * 1.64, 15);
    knbFill(ctx, shell, null, KNB_INK, 3.6);
    // Rachadura incandescente e linhas de queda
    const cr = [[6, 0], [-8, -48], [10, -92], [-4, -H + 22]];
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 7; poly(ctx, cr); ctx.stroke();
    ctx.strokeStyle = KNB_CRACK_HI; ctx.lineWidth = 3.4; poly(ctx, cr); ctx.stroke();
    ctx.restore();
  },
};

FXD.knbBellCrater = {
  layer: 'mid0', life: 0.52,
  draw(ctx, e, age) {
    const k = age / e.life, u = Ease.o(Math.min(1, k * 2.5));
    ctx.save();
    ctx.globalAlpha = k > 0.58 ? (1 - k) / 0.42 : 1;
    ctx.translate(e.x, 0);
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const sx = Math.sign(i), d = Math.abs(i);
      const px = sx * (24 + d * 28) * u, h = (44 - d * 8) * u * (1 - k * 0.3);
      knbFill(ctx, [[px - sx * 12, 2], [px + sx * 10, -h], [px + sx * 22, -h * 0.45], [px + sx * 16, 2]], d % 2 ? KNB_BRONZE : KNB_PATINA, KNB_INK, 2.4);
    }
    ctx.restore();
  },
};

// ---------- Sobrescritas ricas de FXP.moves e FXP.events ----------
Object.assign(FXP.moves, {
  knbRingCastFx(F, view) {
    const p = knbTipOf(F, view), grand = F.chargeLv === 2;
    Effects.spawn('knbAcousticRing', { p, r0: 12, r1: grand ? 128 : 84, w: grand ? 7 : 5, gold: grand, sx: 0.62, sy: 1.12, lobes: 8, life: 0.28 });
    knbSparks(p[0], p[1], grand ? 14 : 6, grand ? KNB_GOLD_ARR : KNB_PATINA_ARR, 380);
  },
  knbRamFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbRamDragon', { slot: F.slot, life: 0.34 });
    Effects.spawn('knbSwingArc', { p: [p[0] - F.face * 24, p[1]], r: 72, face: F.face, a0: -55, a1: 55, w: 22, gold: true, life: 0.24 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.2, n: 10, alpha: 0.36 });
    knbDust(F.x - F.face * 28, -4, 7, 300);
  },
  knbSelfTollFx(F, view) {
    const c = view && view.extra && view.extra.bellCenter ? view.extra.bellCenter.slice() : [F.x - F.face * 18, F.y - 115];
    Effects.spawn('knbSelfBellWaves', { x: c[0], y: c[1], life: 0.44 });
    Effects.spawn('knbAcousticRing', { p: c, r0: 20, r1: 175, w: 7, gold: true, lobes: 8, life: 0.38 });
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 165, rings: 3, life: 0.44 });
    knbSparks(c[0], c[1], 12, KNB_EMBER_ARR, 420);
    if (knbK4()) Kairos.wave(c[0], c[1], { amp: 18, r: 300, life: 0.3 });
    Camera.shake(8, 0.24);
  },
  knbYokeUpFx(F) {
    Effects.spawn('knbBelfryPillar', { x: F.x + F.face * 18, life: 0.5 });
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 145, rings: 2, life: 0.38 });
    knbSparks(F.x + F.face * 18, F.y - 120, 10, KNB_GOLD_ARR, 400);
  },
  knbMuteWaveFx(F, view) {
    const c = view && view.extra && view.extra.bellCenter ? view.extra.bellCenter.slice() : [F.x - F.face * 18, F.y - 115];
    Effects.spawn('knbGoldenPalmSeal', { x: c[0], y: c[1], fx: F.x, life: 0.58 });
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 145, rings: 2, life: 0.38 });
  },
  knbAirRingFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbAirMandalaCast', { x: p[0], y: p[1], face: F.face, life: 0.34 });
  },
  knbDropStartFx(F) {
    if (F.mv === 'JSD') Effects.spawn('knbDiveBellShell', { slot: F.slot, life: 0.55 });
    Effects.spawn('knbAcousticRing', { p: [F.x, F.y - 95], r0: 14, r1: 92, w: 5, gold: true, life: 0.26 });
  },
  knbBellCrashFx(F) {
    Effects.spawn('knbBellCrater', { x: F.x, life: 0.52 });
    Effects.spawn('knbFloorQuake', { x: F.x, r1: 205, rings: 3, life: 0.52 });
    Effects.spawn('knbAcousticRing', { p: [F.x, -28], r0: 22, r1: 165, w: 7, gold: true, life: 0.38 });
    Decals.crack(F.x, 62, 7, 3);
    if (knbK4()) Kairos.wave(F.x, -20, { amp: 20, r: 320, life: 0.34 });
    Camera.shake(10, 0.28);
  },
});

Object.assign(FXP.events, {
  knbChargeMax(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('knbShumokuStrike', { x: F.x + F.face * 48, y: F.y - 108, face: F.face, life: 0.56 });
    Effects.spawn('knbAcousticRing', { p: [F.x + F.face * 42, F.y - 108], r0: 20, r1: 185, w: 7.5, gold: true, lobes: 8, life: 0.4 });
    if (e.heavy) knbTag(F.x, F.y - 255, '+14 VIBRAÇÃO!', KNB_WAVE, 24);
    else knbTag(F.x, F.y - 255, 'MANDALA REAL!', KNB_WAVE, 24);
    if (knbK4()) {
      Kairos.wave(F.x + F.face * 42, F.y - 108, { amp: 24, r: 380, life: 0.36 });
      Kairos.light(F.x, F.y - 115, [255, 224, 130], 320, 0.38, 0.75);
    }
    Sound.sfx('knbDeep', 0.95);
    Camera.shake(9, 0.24);
  },
});
