// Perseguida: os desenhos dos projéteis dela. O BEIJO AO VENTO é um par de lábios de perfume (rosa com contorno de tinta)
// que flutua em onda deixando o rastro verde-claro. O GERENTE das Três Notas (projétil sólido fora do palco, que não
// desenha a si mesmo) desenha a FLOR no ombro de cada alvo marcado, com as três casas nas posições fixas (alto, frente,
// baixo: as mesmas do HUD) e o aro de expiração; no espelho, o aro de fora tem a cor do contorno da dona (âmbar no lado
// 0, menta no lado 1), então cada flor diz de quem é. No preparo do Convite pago desenha o AVISO, legível sem som: o aro
// de 360 u no chão em volta dela e a seta de perfume que sai do rival e aponta para ela (a origem do puxão); fora do
// alcance, no ar ou por trás, a seta fica apagada e tracejada.
'use strict';

const PSG_FX_PETAL_T = 240, PSG_FX_R = 360;
const PSG_FX_OWNER_RGB = ['255,214,160', '159,242,200'];
const PSG_FX_ANG = [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6];

// o ombro do alvo (a vista se existir; senão a altura do ombro sobre a raiz)
const PSG_FX_SH_BACK = 24, PSG_FX_SH_DOWN = 12;
function psgFxShoulder(G, slot) {
  const v = G && G.views ? G.views[slot] : null, F = G && G.M ? G.M.fighters[slot] : null;
  // a flor fica pousada no ombro, um pouco para as costas (não cobre o rosto do rival, que olha para a dona)
  const back = F ? -(F.face || 1) * PSG_FX_SH_BACK : 0;
  if (v && v.S && v.S.sh) return [v.S.sh[0] + back, v.S.sh[1] + PSG_FX_SH_DOWN];
  return F ? [F.x + back, F.y - 124] : [0, -132];
}
// a flor da carga: três casas (cheias até n), o miolo e o aro de expiração na cor da dona
function psgFxFlower(ctx, x, y, n, k, owner, face, t) {
  const r = 13, f = face || 1;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.strokeStyle = PSG_INK; ctx.lineWidth = 4.5; psgFxCircle(ctx, x, y, r * 1.55); ctx.stroke();
  ctx.strokeStyle = `rgba(${PSG_FX_OWNER_RGB[owner === 1 ? 1 : 0]},0.95)`; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r * 1.55, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1)); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = f > 0 ? PSG_FX_ANG[i] : Math.PI - PSG_FX_ANG[i], on = i < n;
    const px = x + Math.cos(a) * r * 0.62, py = y + Math.sin(a) * r * 0.62;
    if (on) psgFxPetal(ctx, px, py, r * 0.62, a, n >= 3 ? '#9ff2c8' : '#d77fa5', PSG_INK);
    else { ctx.strokeStyle = 'rgba(246,220,200,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(px, py, r * 0.58, r * 0.34, a, 0, TAU); ctx.stroke(); }
  }
  ctx.fillStyle = '#ffb74a'; psgFxCircle(ctx, x, y, 3.2); ctx.fill();
  if (n >= 3) { ctx.strokeStyle = `rgba(159,242,200,${0.5 + 0.4 * Math.sin(t * 0.3)})`; ctx.lineWidth = 1.6; psgFxCircle(ctx, x, y, r * 2.1); ctx.stroke(); }
  ctx.restore();
}
// o aviso do preparo: o aro de 360 u e a seta de perfume do rival até ela
function psgFxWarn(ctx, A, T, ok, k, t) {
  const a = 0.45 + 0.5 * k;
  ctx.save();
  // o aro de alcance, achatado no chão (o limite medido entre as raízes)
  ctx.strokeStyle = PSG_INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(A.x, -4, PSG_FX_R, PSG_FX_R * 0.12, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = `rgba(159,242,200,${a})`; ctx.lineWidth = 3; ctx.stroke();
  // as marcas do aro (onde o rival vai parar: 110 u à frente dela)
  ctx.fillStyle = `rgba(159,242,200,${a})`;
  for (const s of [-1, 1]) { psgFxCircle(ctx, A.x + s * 110, -4, 4); ctx.fill(); }
  // a seta: do rival até ela, rente ao chão, ondulando como perfume
  const x0 = T.x, x1 = A.x + Math.sign(T.x - A.x || A.face || 1) * 110, d = x1 - x0, pts = [];
  for (let i = 0; i <= 14; i++) { const v = i / 14; pts.push([x0 + d * v, -34 + Math.sin(v * 8 - t * 0.4) * 5 * (1 - v)]); }
  ctx.lineCap = 'round';
  ctx.strokeStyle = PSG_INK; ctx.lineWidth = 7; psgFxPoly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = ok ? `rgba(159,242,200,${0.6 + 0.4 * k})` : 'rgba(246,220,200,0.45)'; ctx.lineWidth = 3.6;
  if (!ok && ctx.setLineDash) ctx.setLineDash([8, 8]);
  ctx.stroke();
  if (ctx.setLineDash) ctx.setLineDash([]);
  const tip = pts[pts.length - 1], s = Math.sign(d) || 1;
  psgFxPoly(ctx, [[tip[0] - s * 16, tip[1] - 11], tip, [tip[0] - s * 16, tip[1] + 11]]);
  ctx.strokeStyle = PSG_INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = ok ? '#9ff2c8' : 'rgba(246,220,200,0.6)'; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.restore();
}

if (PROJ.psgBeijo) {
  PROJ.psgBeijo.draw = (ctx, P, x, y) => {
    const t = P.t || 0, f = Math.sign(P.vx) || 1, wob = Math.sin(t * 0.25) * 0.15, s = 1 + Math.sin(t * 0.5) * 0.05;
    ctx.save();
    // o rastro de perfume atrás dos lábios
    ctx.lineCap = 'round';
    for (let j = 0; j < 2; j++) {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const v = i / 10; pts.push([x - f * (14 + v * 70), y + Math.sin(v * 7 + t * 0.3 + j * 2) * 6 * v + (j - 0.5) * 6]); }
      ctx.strokeStyle = `rgba(159,242,200,${0.55 - j * 0.2})`; ctx.lineWidth = 2.4 - j; psgFxPoly(ctx, pts); ctx.stroke();
    }
    // o brilho macio
    const g = ctx.createRadialGradient(x, y, 2, x, y, 30);
    g.addColorStop(0, 'rgba(255,200,225,0.55)'); g.addColorStop(1, 'rgba(255,200,225,0)');
    ctx.fillStyle = g; psgFxCircle(ctx, x, y, 30); ctx.fill();
    // os lábios: o arco de cima em dois lobos e o de baixo cheio
    ctx.translate(x, y); ctx.rotate(wob * f); ctx.scale(s * f, s);
    ctx.beginPath();
    ctx.moveTo(-15, 0); ctx.bezierCurveTo(-11, -9, -4, -9, 0, -4); ctx.bezierCurveTo(4, -9, 11, -9, 15, 0);
    ctx.bezierCurveTo(9, 10, -9, 10, -15, 0); ctx.closePath();
    ctx.fillStyle = '#c4365e'; ctx.fill(); ctx.strokeStyle = PSG_INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#7d1f3c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(0, 2.5, 13, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,230,240,0.85)'; ctx.beginPath(); ctx.ellipse(-4, 4.5, 3.4, 1.4, 0, 0, TAU); ctx.fill();
    ctx.restore();
    // uma estrela de vidro pisca de vez em quando
    if (t % 16 < 5) psgFxStar(ctx, x + f * 8, y - 14, 6, t * 0.1);
  };
}

if (PROJ.psgMestre) {
  PROJ.psgMestre.draw = (ctx, P, x, y, G) => {
    const M = G && G.M;
    if (!M || !M.fighters) return;
    const t = M.frame || 0;
    for (const A of M.fighters) {
      if (A.psgN === undefined) continue;
      const tg = A.psgTgt, n = A.psgN || 0;
      if (n > 0 && tg >= 0 && M.fighters[tg]) {
        const p = psgFxShoulder(G, tg), T = M.fighters[tg];
        // a flor fica do lado de fora do ombro (o lado de onde ela olha o rival) e a mais alta é da dona do lado 0
        psgFxFlower(ctx, p[0] - (T.face || 1) * 18, p[1] - 22 - A.slot * 4, n, (A.psgT || 0) / PSG_FX_PETAL_T, A.slot, T.face, t);
      }
      // o preparo do Convite pago
      if (A.st === 'attack' && A.mv === 'SD~P' && A.mf < PSG_FX_PREP) {
        const O = M.fighters[1 - A.slot], d = (O.x - A.x) * (A.face || 1);
        const ok = d > 0 && Math.abs(O.x - A.x) <= PSG_FX_R && O.y >= -2 && O.st !== 'juggle';
        psgFxWarn(ctx, A, O, ok, clamp(A.mf / PSG_FX_PREP, 0, 1), t);
      }
    }
  };
}
