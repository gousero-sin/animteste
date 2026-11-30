// Mestre das Horas (porte 4.5): impactos, projéteis e os eventos da mecânica. Três linguagens no lugar do brilho
// genérico: TIQUE (todo corte do ponteiro desenha um SETOR DE MOSTRADOR, da hora de onde veio à hora em que parou, em aço
// azul com borda de latão; todo acerto deixa um pedaço de aro com as marcas), REBOBINAR (contornos sépia em fila,
// recolhidos de trás para a frente: o rastro encolhe em vez de sumir) e PAUSA (o que pára perde a cor para sépia dentro
// de um círculo com as doze marcas). O passado é sépia, o presente é azul. Nada de gelo, areia, bronze ou sino.
// Combos fluidos em fx/chrono-combo.js; o supremo em fx/chrono-cine.js.
'use strict';

const hrsFxK4 = () => typeof Kairos !== 'undefined';
const HRSFX_INK = '#0c0f18', HRSFX_ACCENT = '#d0a24a', HRSFX_ENAMEL = '#f2e8d2', HRSFX_ENAMEL_RGB = '242,232,210';
const HRSFX_SEPIA = '#c9a36a', HRSFX_SEPIA_RGB = '201,163,106', HRSFX_SEPIA_HI_RGB = '236,213,168', HRSFX_SEPIA_LO = '#7a5c33';
const HRSFX_STEEL = '#2f4a8a', HRSFX_STEEL_RGB = '47,74,138', HRSFX_STEEL_HI = '#9db9f2', HRSFX_STEEL_HI_RGB = '157,185,242';
const HRSFX_BRASS = '#c9a257', HRSFX_BRASS_RGB = '201,162,87', HRSFX_BRASS_HI = '#f0d596';
const HRSFX_STEEL_ARR = [157, 185, 242], HRSFX_BRASS_ARR = [201, 162, 87], HRSFX_SEPIA_ARR = [201, 163, 106];

Object.assign(PROJ_SFX, { hrsDial: 'hrsSpring', hrsRing: 'hrsTock' });
Object.assign(MVFX_SFX, {
  hrsArcFx: ['hrsWhoosh', 0.3], hrsWindFx: ['hrsRatchet', 0.3], hrsNoonFx: ['hrsWhoosh', 0.5], hrsThrustFx: ['hrsWhoosh', 0.6], hrsRewindFx: ['hrsRewind', 0.8],
  hrsSkipFx: ['hrsSkip', 0.6], hrsLidOpen: ['hrsLid', 0.5], hrsLidSnap: ['hrsLidSnap', 0.9], hrsNoonChime: ['hrsSpring', 0.4], hrsCrownFx: ['hrsRatchet', 0.4],
  hrsCastFx: ['hrsLid', 0.6], hrsKeyTurnFx: ['hrsRatchet', 0.7], hrsWheelFx: ['hrsWhoosh', 0.8], hrsPlumbLand: ['hrsTock', 0.9], hrsXCall: ['hrsXCall', 1],
  hrsSpringFx: ['hrsSpring', 0.4], hrsRatchetFx: ['hrsRatchet', 0.45],
});
Object.assign(ELEMENT_SFX, { hrsWatchHit: 'hrsLid', hrsDryHit: 'hrsDry', hrsKey: 'hrsRatchet' });

// ---------- ajudas ----------
function hrsFxFill(ctx, pts, fill, edge, w = 1.6) {
  poly(ctx, pts); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = w; ctx.stroke(); }
}
// ponto do mostrador: graus no eixo do `sa` (−90 meio-dia, 0 três, 90 seis), espelhado pela face
const hrsFxAt = (cx, cy, r, deg, f = 1, sq = 1) => [cx + Math.cos(deg * DEG) * r * f, cy + Math.sin(deg * DEG) * r * sq];
function hrsFxArc(cx, cy, r, a0, a1, f = 1, sq = 1) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 6)), out = [];
  for (let i = 0; i <= n; i++) out.push(hrsFxAt(cx, cy, r, lerp(a0, a1, i / n), f, sq));
  return out;
}
// traço com contorno de tinta por baixo (lê em fundo claro e escuro)
function hrsFxInked(ctx, pts, color, w, ink = 2.2) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = w + ink; poly(ctx, pts); ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
}
// as doze marcas (a do meio-dia e as de `thick` mais grossas)
function hrsFxMarks(ctx, cx, cy, r, o = {}) {
  const len = o.len || r * 0.14, f = o.f || 1, sq = o.sq || 1, rot = o.rot || 0;
  for (let h = 0; h < 12; h++) {
    const a = -90 + h * 30 + rot, big = h === 0 || (o.thick && o.thick.includes(h));
    hrsFxInked(ctx, [hrsFxAt(cx, cy, r - len * (big ? 1.5 : 1), a, f, sq), hrsFxAt(cx, cy, r, a, f, sq)], o.color || HRSFX_BRASS, (o.w || 2.2) * (big ? 1.7 : 1), o.ink === undefined ? 2 : o.ink);
  }
}
function hrsFxGear(ctx, x, y, r, teeth, rot, fill, edge) {
  if (typeof hrsGearShape === 'function') { hrsGearShape(ctx, x, y, r, teeth, rot, fill, edge); return; }
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) { const a = rot + i * Math.PI / teeth, rr = i % 2 ? r : r * 0.78; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.moveTo(x + r * 0.34, y); ctx.arc(x, y, r * 0.34, 0, TAU, true);
  ctx.fillStyle = fill; ctx.fill('evenodd');
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = Math.max(0.8, r * 0.09); ctx.stroke(); }
}
// cópia das juntas de um esqueleto (o contorno fica onde o corpo estava)
function hrsFxSnap(S) {
  if (!S || !S.hip) return null;
  const out = { R: S.R, face: S.face };
  for (const j of ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'butt', 'tip']) if (S[j]) out[j] = S[j].slice();
  return out;
}
// contorno pontilhado de um esqueleto, sem preenchimento (o do desenho do lutador, quando ele existe)
function hrsFxOutline(ctx, S, rgb, alpha, dx = 0, dy = 0) {
  if (!S || alpha <= 0.01) return;
  if (typeof hrsOutlineFig === 'function') { hrsOutlineFig(ctx, S, rgb, alpha, dx, dy); return; }
  ctx.save(); ctx.translate(dx, dy); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([5, 5]);
  for (const [w, col] of [[4.4, `rgba(12,15,24,${0.55 * alpha})`], [2.2, `rgba(${rgb},${alpha})`]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    for (const line of [['sh', 'eB', 'hB'], ['hip', 'kB', 'fB'], ['hip', 'neck'], ['hip', 'kF', 'fF'], ['sh', 'eF', 'hF'], ['butt', 'tip']]) {
      const pts = line.map(j => S[j]).filter(Boolean);
      if (pts.length > 1) { poly(ctx, pts); ctx.stroke(); }
    }
    if (S.head) { circle(ctx, S.head[0], S.head[1], S.R ? S.R.hr : 20); ctx.stroke(); }
  }
  ctx.restore();
}
const hrsFxJ = (F, view, j, dy = -110) => (view && view.S && view.S[j] ? view.S[j].slice() : [F.x, F.y + dy]);
const hrsFxWatch = (F, view) => (view && view.extra && view.extra.watch ? view.extra.watch.slice() : hrsFxJ(F, view, 'hB'));
const hrsFxFoe = F => (typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null);
const hrsFxFoeView = F => (typeof G !== 'undefined' && G && G.views ? G.views[1 - F.slot] : null);
const hrsFxPulse = view => { if (view && view.extra) view.extra.pulse = 1; };
// as opções do `ev` do golpe que está no quadro de agora (o present.js só passa o nome do efeito)
function hrsFxEvO(F, name) {
  const mv = F.st === 'attack' ? moveOf(F) : null;
  let first = null;
  for (const e of (mv && mv.ev) || []) if (e[1] === name) { if (e[0] === F.mf) return e[2] || {}; if (!first) first = e[2] || {}; }
  return first || {};
}
const hrsFxTag = (x, y, text, color, size = 24) => Effects.spawn('hrsTag', { p: [x, y], text, color, size });
const hrsFxRing = (p, r0, r1, o) => Effects.spawn('hrsMarks', Object.assign({ p, r0, r1 }, o));

// ---------- peças ----------
// TIQUE — o setor de mostrador de um corte: chega de uma vez, passa um pouco do ponto, volta, e é recolhido da hora de
// onde veio até a hora em que parou
FXD.hrsSector = {
  layer: 'front', life: 0.26,
  draw(ctx, e, age, env) {
    const k = age / e.life, [cx, cy] = fxPos(e, env), f = e.face || 1, R = e.r || 110, r0 = R * (e.w0 || 0.44), dir = Math.sign(e.a1 - e.a0) || 1;
    const u = Math.min(1, age / (e.sweep || 0.035)), t1 = age - (e.sweep || 0.035);
    const over = t1 > 0 && t1 < 0.08 ? Math.sin(Math.PI * t1 / 0.08) * 6 * dir : 0;
    const lead = lerp(e.a0, e.a1, u) + over, tail = lerp(e.a0, lead, Ease.i2(clamp((k - 0.45) / 0.55, 0, 1)));
    if (Math.abs(lead - tail) < 0.6) return;
    const rgb = e.sepia ? HRSFX_SEPIA_RGB : HRSFX_STEEL_RGB, hi = e.sepia ? HRSFX_SEPIA_HI_RGB : HRSFX_STEEL_HI_RGB;
    const outer = hrsFxArc(cx, cy, R, tail, lead, f), inner = hrsFxArc(cx, cy, r0, lead, tail, f);
    ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
    const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, R);
    g.addColorStop(0, `rgba(${rgb},0.08)`); g.addColorStop(0.7, `rgba(${rgb},0.5)`); g.addColorStop(1, `rgba(${hi},0.62)`);
    hrsFxFill(ctx, outer.concat(inner), g, null);
    // a borda de latão no aro e as marcas das horas que o corte atravessou
    hrsFxInked(ctx, outer, e.sepia ? HRSFX_SEPIA : HRSFX_BRASS, 2.4, 2.4);
    const lo = Math.min(tail, lead), hiA = Math.max(tail, lead);
    for (let a = Math.ceil(lo / 30) * 30; a <= hiA; a += 30) hrsFxInked(ctx, [hrsFxAt(cx, cy, R * 0.84, a, f), hrsFxAt(cx, cy, R, a, f)], HRSFX_BRASS_HI, 1.8, 1.6);
    // o fio de luz na hora em que o ponteiro parou
    const a = hrsFxAt(cx, cy, r0, lead, f), b = hrsFxAt(cx, cy, R * 1.04, lead, f);
    hrsFxInked(ctx, [a, b], `rgba(${hi},1)`, 3, 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; poly(ctx, [a, b]); ctx.stroke();
  },
};
// TIQUE no acerto: um pedaço de aro com as marcas, virado para onde o golpe foi; estala e é recolhido pelas pontas
FXD.hrsHitMark = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life, s = (e.s || 1) * (age < 0.034 ? 0.75 : 1), R = 54 * s, dir = e.dir || 1, [x, y] = e.p;
    const cx = x - dir * R * 0.8, span = (e.span || 26) * (1 - Ease.i2(clamp((k - 0.4) / 0.6, 0, 1)));
    if (span < 1) return;
    const rgb = e.sepia ? HRSFX_SEPIA_RGB : HRSFX_STEEL_RGB;
    const outer = hrsFxArc(cx, y, R, -span, span, dir), inner = hrsFxArc(cx, y, R * 0.72, span, -span, dir);
    hrsFxFill(ctx, outer.concat(inner), `rgba(${rgb},0.6)`, null);
    hrsFxInked(ctx, outer, e.sepia ? HRSFX_SEPIA : HRSFX_BRASS, 2.2 * s, 2.2);
    for (const a of [-20, -10, 0, 10, 20]) if (Math.abs(a) <= span) hrsFxInked(ctx, [hrsFxAt(cx, y, R * (a % 20 ? 0.9 : 0.8), a, dir), hrsFxAt(cx, y, R * (a ? 1.06 : 1.22), a, dir)], a ? HRSFX_BRASS_HI : '#ffffff', a ? 1.5 : 2.2, 1.6);
  },
};
// as doze marcas num aro que abre (ou fecha, girando para trás): batida grande, estalo da tampa, o tempo que solta
FXD.hrsMarks = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = lerp(e.r0 || 10, e.r1 || 120, Ease.o(k)), sq = e.sq || 1;
    const col = e.sepia ? HRSFX_SEPIA : e.steel ? HRSFX_STEEL_HI : HRSFX_BRASS;
    ctx.globalAlpha = (1 - k * k) * (e.alpha || 1);
    ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
    hrsFxMarks(ctx, x, y, r, { sq, color: col, len: Math.max(6, r * 0.16), rot: (e.r1 < e.r0 ? -1 : 0) * k * 60 });
  },
};
// mola: espiral de aço entre dois pontos; estica e treme (frouxa: pende e não volta)
FXD.hrsCoil = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, a = e.a, n = e.n || 7, limp = !!e.limp;
    const ext = limp ? 1 : 0.35 + 0.65 * Ease.o(Math.min(1, k * 3)) + Math.sin(k * 26) * 0.12 * (1 - k);
    const b = [lerp(a[0], e.b[0], ext), lerp(a[1], e.b[1], ext) + (limp ? 26 * Ease.o(k) : 0)];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, amp = (e.amp || 7) * (limp ? 1 - k * 0.4 : 1), pts = [a];
    for (let i = 1; i < n * 2; i++) { const u = i / (n * 2), s = (i % 2 ? 1 : -1) * amp; pts.push([a[0] + dx * u + nx * s, a[1] + dy * u + ny * s + (limp ? Math.sin(Math.PI * u) * 14 * k : 0)]); }
    pts.push(b);
    ctx.globalAlpha = 1 - k * k;
    hrsFxInked(ctx, pts, limp ? '#8d8a80' : HRSFX_STEEL_HI, 2, 2);
  },
};
// engrenagens que saltam do ponto e caem girando (com `mesh`, duas engrenadas mordendo no lugar)
FXD.hrsGearsPop = {
  layer: 'front', life: 0.55,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), n = e.n || 3;
    ctx.globalAlpha = 1 - k * k;
    if (e.mesh) {
      const r = (e.r || 13) * (1 + 0.2 * Math.sin(k * 20) * (1 - k));
      hrsFxGear(ctx, e.x - r * 0.86, e.y, r, 9, age * 16, HRSFX_BRASS, HRSFX_INK);
      hrsFxGear(ctx, e.x + r * 0.86, e.y + r * 0.2, r * 0.8, 7, -age * 20 + 0.4, HRSFX_BRASS_HI, HRSFX_INK);
      return;
    }
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * (e.spread || 150) * DEG, sp = (e.speed || 300) * (0.5 + rr() * 0.6), r = (e.r || 8) * (0.7 + rr() * 0.7);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-r, e.y + Math.sin(a) * sp * age + 900 * age * age);
      hrsFxGear(ctx, x, y, r, 8, rr() * TAU + age * (i % 2 ? 14 : -11), i % 2 ? HRSFX_BRASS_HI : HRSFX_BRASS, HRSFX_INK);
    }
  },
};
// rótulo no mundo (só quando o estado muda): chega num tique e fica parado
FXD.hrsTag = {
  layer: 'front', life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    const dy = age < 0.05 ? 8 : 0;
    ctx.font = `700 ${e.size || 24}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = HRSFX_INK; ctx.strokeText(e.text, x, y + dy);
    ctx.fillStyle = e.color || HRSFX_ENAMEL; ctx.fillText(e.text, x, y + dy);
  },
};
// a linha dos minutos: um traço reto com as marquinhas, recolhido da origem para a ponta
FXD.hrsLine = {
  layer: 'front', life: 0.22,
  draw(ctx, e, age) {
    const k = age / e.life, u0 = Ease.i2(clamp((k - 0.35) / 0.65, 0, 1)), a = [lerp(e.a[0], e.b[0], u0), lerp(e.a[1], e.b[1], u0)], b = e.b;
    const dx = b[0] - e.a[0], dy = b[1] - e.a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = e.n || 5;
    hrsFxInked(ctx, [a, b], HRSFX_STEEL_HI, 2.4, 2.2);
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      if (u < u0) continue;
      const p = [lerp(e.a[0], b[0], u), lerp(e.a[1], b[1], u)], h = i === n ? 11 : 6;
      hrsFxInked(ctx, [[p[0] - nx * h, p[1] - ny * h], [p[0] + nx * h, p[1] + ny * h]], i === n ? '#ffffff' : HRSFX_BRASS_HI, 1.8, 1.6);
    }
  },
};
// REBOBINAR — os contornos sépia de quem voltou no tempo: ficam em fila pelo caminho e são recolhidos de trás para a
// frente (o rastro encolhe até o destino); seis pontos ligam o que falta
FXD.hrsTrail = {
  layer: 'back', life: 0.6,
  draw(ctx, e, age) {
    if (!e.S) return;
    const n = e.n || 4, dur = Math.max(0.05, e.dur || 0.17), b = Math.min(1, age / dur), c = Ease.io(clamp((age - dur * 0.7) / (e.life - dur * 0.7), 0, 1));
    const at = u => [(e.x1 - e.x0) * u, (e.y1 - e.y0) * u];
    for (let i = 0; i < n; i++) {
      const p = (i + 0.5) / n;
      if (b < p) continue;                       // o corpo ainda não passou por ali
      const q = Math.max(p, c);
      if (q > 0.985) continue;
      const d = at(q);
      hrsFxOutline(ctx, e.S, e.rgb || HRSFX_SEPIA_RGB, 0.85 - 0.12 * (n - 1 - i), d[0], d[1]);
    }
    if (c < 0.97) {
      const hy = e.S.hip ? e.S.hip[1] - 20 : e.y0 - 100, hx = e.S.hip ? e.S.hip[0] : e.x0;
      for (let i = 0; i < 6; i++) {
        const u = lerp(c, Math.max(c, b), (i + 0.5) / 6), d = at(u);
        ctx.fillStyle = HRSFX_INK; circle(ctx, hx + d[0], hy + d[1], 3.4); ctx.fill();
        ctx.fillStyle = HRSFX_SEPIA; circle(ctx, hx + d[0], hy + d[1], 2.2); ctx.fill();
      }
    }
  },
};
// PAUSA — o Suspenso: dentro do círculo das doze marcas tudo perde a cor para sépia; o ponteiro do círculo está parado
FXD.hrsHangCircle = {
  life: 0.6,
  draw(ctx, e, age, env) {
    const p = e.follow ? e.follow(env) : e.p, on = !e.alive || e.alive(), out = on ? 0 : 1;
    if (!on && e.gone === undefined) e.gone = age;
    const k = e.gone !== undefined ? clamp((age - e.gone) / 0.1, 0, 1) : 0;
    if (k >= 1) { e.life = age; return; }
    const R = (e.r || 94) * (age < 0.05 ? 1.2 : 1) * (1 + k * 0.5), a = 1 - k;
    // o sépia: mistura de cor (matiz e saturação do sépia sobre a luz do que já está desenhado)
    ctx.save(); ctx.globalAlpha = 0.9 * a; ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = HRSFX_SEPIA; circle(ctx, p[0], p[1], R); ctx.fill();
    ctx.restore();
    ctx.globalAlpha = a;
    ctx.fillStyle = `rgba(${HRSFX_SEPIA_RGB},0.14)`; circle(ctx, p[0], p[1], R); ctx.fill();
    ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 5; circle(ctx, p[0], p[1], R); ctx.stroke();
    ctx.strokeStyle = HRSFX_SEPIA; ctx.lineWidth = 2.6; ctx.stroke();
    hrsFxMarks(ctx, p[0], p[1], R, { color: HRSFX_SEPIA, len: 12, w: 2.4 });
    // o ponteiro parado (treme no lugar, sem andar)
    const ang = (e.hand || -60) + Math.sin(age * 70) * 1.4 * (1 - out);
    hrsFxInked(ctx, [p, hrsFxAt(p[0], p[1], R * 0.8, ang)], HRSFX_SEPIA_LO, 2.6, 2);
    ctx.fillStyle = HRSFX_INK; circle(ctx, p[0], p[1], 4.4); ctx.fill();
  },
};
// brilho pequeno de latão (o tique no relógio de bolso)
FXD.hrsGlint = {
  layer: 'front', life: 0.16,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), r = (e.r || 9) * (1 - k * 0.5);
    ctx.globalAlpha = 1 - k;
    hrsFxFill(ctx, [[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]], e.color || HRSFX_BRASS_HI, HRSFX_INK, 1);
  },
};
// a chave de corda girando no rival: a haste, o palhetão e as duas asas, que giram em torno da haste
FXD.hrsKeyTurn = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age) {
    const k = age / e.life, f = e.face || 1, s = e.s || 1, turn = Math.cos(Math.PI * Ease.io(k) + (e.ph || 0));
    ctx.translate(e.x, e.y); ctx.scale(f * s, s);
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : 1;
    hrsFxInked(ctx, [[-30, 0], [8, 0]], HRSFX_BRASS, 4, 2.4);
    hrsFxFill(ctx, [[2, 0], [2, 7], [8, 7], [8, 0]], HRSFX_BRASS, HRSFX_INK, 1.2);
    for (const sy of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-36, sy * 9 * turn, 9, Math.max(1.2, 8 * Math.abs(turn)), 0, 0, TAU); ctx.fillStyle = sy > 0 ? HRSFX_BRASS : HRSFX_BRASS_HI; ctx.fill(); ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.4; ctx.stroke(); }
    // os dentes da catraca que a volta venceu
    for (let i = 0; i < 4; i++) { const a = (-150 + i * 22 * (1 - k)) * DEG; ctx.strokeStyle = `rgba(${HRSFX_ENAMEL_RGB},${0.9 - i * 0.2})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-36 + Math.cos(a) * 18, Math.sin(a) * 18); ctx.lineTo(-36 + Math.cos(a) * 25, Math.sin(a) * 25); ctx.stroke(); }
  },
};
// quadros saltados: os contornos dos quadros que o relógio não contou, em aço claro; somem um a um, sem esmaecer
FXD.hrsSkipFrames = {
  layer: 'back', life: 0.2,
  draw(ctx, e, age) {
    if (!e.S) return;
    const k = age / e.life, n = e.n || 3, gap = e.gap || 46, f = e.face || 1;
    for (let i = 0; i < n; i++) {
      if (k > (n - i) / (n + 0.5)) continue;     // o mais distante some primeiro
      hrsFxOutline(ctx, e.S, e.rgb || HRSFX_STEEL_HI_RGB, 0.8 - i * 0.2, -f * gap * (i + 1), 0);
      const x = (e.S.hip ? e.S.hip[0] : 0) - f * gap * (i + 0.5);
      hrsFxInked(ctx, [[x, -3], [x, -13]], HRSFX_BRASS_HI, 1.6, 1.4);
    }
  },
};
// projétil desfeito: o contorno dele fecha num ponto, girando para trás
FXD.hrsUndone = {
  layer: 'front', life: 0.3,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r || 30) * (1 - Ease.i2(k)), [x, y] = e.p;
    ctx.globalAlpha = 1 - k * k;
    ctx.setLineDash([5, 5]); ctx.lineDashOffset = age * 160;
    ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 4; circle(ctx, x, y, r); ctx.stroke();
    ctx.strokeStyle = HRSFX_SEPIA; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.setLineDash([]);
    hrsFxMarks(ctx, x, y, r * 1.5, { color: HRSFX_SEPIA, len: 5, w: 1.6, rot: -k * 120 });
  },
};

// ---------- impactos ----------
function hrsFxHitCore(x, y, dir, dmg, s, big = 0, o = {}) {
  Effects.spawn('impact', { p: [x, y], size: 28 * s, color: o.sepia ? HRSFX_SEPIA_RGB : HRSFX_STEEL_HI_RGB, spikeColor: HRSFX_ENAMEL_RGB, spikes: 5, dir: dir > 0 ? 0 : 180, spread: 130, life: 0.16 });
  if (!o.dry) bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  Effects.spawn('hrsHitMark', { p: [x, y], dir, s, sepia: o.sepia, span: o.span || 26 });
  sparks(x, y, Math.round(3 + 4 * s), o.brass ? HRSFX_BRASS_ARR : o.sepia ? HRSFX_SEPIA_ARR : HRSFX_STEEL_ARR, dir, 480 * s, 90);
  // fim de combo fluido: dois quadros em tinta e esmalte, e as doze marcas abrem inteiras
  if (big >= 2) {
    if (hrsFxK4()) { Kairos.impactFrame(2, { ink: [12, 15, 24], paper: [242, 232, 210] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); }
    hrsFxRing([x, y], 34, 190, { life: 0.38, steel: !o.sepia, sepia: o.sepia });
    Camera.shake(10, 0.3);
  }
}
// o impacto de cada hora da Hora Final (o nome é citado em CINE.hrsHoraFinal): sépia, pequeno, com a marca
function hrsXHourHit(x, y, dir, big, dmg) {
  hrsFxHitCore(x, y, dir, dmg, 0.9 + big * 0.5, 0, { sepia: true, span: 34 });
  hrsFxRing([x, y], 90, 24, { life: 0.22, sepia: true });
}
Object.assign(FXP.hitTypes, {
  hrsCut: (x, y, dir, big, dmg) => { hrsFxHitCore(x, y, dir, dmg, 0.85 + big * 0.2, big); },
  hrsCutBig: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 1.3 + big * 0.2, big, { span: 34 });
    if (big < 2) hrsFxRing([x, y], 20, 96 + big * 24, { life: 0.24, steel: true });
    if (hrsFxK4() && big) Kairos.light(x, y, [157, 185, 242], 240, 0.2, 0.5);
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // o contrapeso em anel, a bota: batida seca de latão
  hrsButt: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 1 + big * 0.2, big, { brass: true });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 44 + big * 14, w: 5, color: HRSFX_BRASS_RGB, life: 0.16 });
    Particles.burst(PT.DUST, x, y, 3, { dir: dir > 0 ? 0 : 180, spread: 80, speed: 180, size: 10, life: 0.3, alpha: 0.25, grow: 1.4, drag: 4, rgb: [214, 204, 184] });
  },
  hrsKey: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 0.9, big, { brass: true });
    Effects.spawn('hrsKeyTurn', { x: x - dir * 10, y, face: dir, s: 1.1 });
    Effects.spawn('hrsGearsPop', { x, y, n: 2, dir: dir > 0 ? -50 : -130, spread: 80, speed: 260 });
  },
  hrsGear: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 0.8, big, { brass: true });
    Effects.spawn('hrsGearsPop', { x, y, mesh: 1, r: 14, life: 0.22 });
  },
  // o mostrador do Rebobinar pega: as marcas fecham girando para trás, em sépia
  hrsDialHit: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 1, big, { sepia: true, span: 34 });
    hrsFxRing([x, y], 130, 26, { life: 0.3, sepia: true });
    if (hrsFxK4()) Kairos.wave(x, y, { amp: 9, r: 200, life: 0.22 });
  },
  // sem corda: batida chocha, a mola pende
  hrsDryHit: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 0.7, 0, { brass: true, dry: true, span: 16 });
    Effects.spawn('hrsCoil', { a: [x, y], b: [x - dir * 34, y + 10], limp: 1, n: 5, amp: 5, life: 0.4 });
  },
  // o estalo da tampa: sem clarão; as doze marcas em sépia abrem do ponto
  hrsStopHit: (x, y, dir, big, dmg) => {
    Effects.spawn('hrsHitMark', { p: [x, y], dir, s: 1.1, sepia: true, span: 30 });
    hrsFxRing([x, y], 16, 112, { life: 0.26, sepia: true });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 26)), dir);
  },
  hrsRingHit: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 0.9, big, { brass: true });
    sparks(x, -6, 6, HRSFX_BRASS_ARR, dir, 420, 60);
  },
  // o relógio de bolso sobe na corrente e acerta o queixo
  hrsWatchHit: (x, y, dir, big, dmg) => {
    hrsFxHitCore(x, y, dir, dmg, 1.4, Math.max(2, big), { brass: true, span: 36 });
    Effects.spawn('ring', { p: [x, y], r0: 9, r1: 60, w: 6, color: HRSFX_BRASS_RGB, life: 0.2 });
    Effects.spawn('hrsGearsPop', { x, y, n: 3, dir: -90, spread: 120, speed: 340 });
  },
  hrsXHourHit,
});

// ---------- projéteis ----------
// as entidades sem corpo (o relógio que escreve o passado e o arrasto) não têm desenho; elas moram em x = 1e6
PROJ.hrsRelogio.draw = () => {};
PROJ.hrsDrag.draw = () => {};
// Rebobinar: mostrador pequeno de esmalte, aro de tinta e borda no accent, os ponteiros girando AO CONTRÁRIO; atrás
// dele, os contornos sépia de onde já passou. Sem corda: rachado, um ponteiro caído, bamboleando
PROJ.hrsDial.draw = (ctx, P, x, y) => {
  const f = Math.sign(P.vx) || P.face || 1, full = !P.o || P.o.full, r = 30, t = P.t || 0;
  ctx.save(); ctx.lineCap = 'round';
  if (full) {
    for (let i = 3; i >= 1; i--) {
      ctx.globalAlpha = 0.7 - i * 0.17; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t * 3;
      ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 3.6; circle(ctx, x - f * i * 22, y, r - i * 3); ctx.stroke();
      ctx.strokeStyle = HRSFX_SEPIA; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  ctx.translate(x, y);
  if (!full) ctx.rotate(Math.sin(t * 0.5) * 0.22);
  ctx.fillStyle = HRSFX_INK; circle(ctx, 0, 0, r + 5); ctx.fill();
  ctx.fillStyle = HRSFX_ACCENT; circle(ctx, 0, 0, r + 2.6); ctx.fill();
  ctx.fillStyle = full ? HRSFX_ENAMEL : '#cfc6b2'; circle(ctx, 0, 0, r - 1); ctx.fill();
  ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.2; circle(ctx, 0, 0, r - 1); ctx.stroke();
  hrsFxMarks(ctx, 0, 0, r - 3, { color: HRSFX_INK, len: 5, w: 1.6, ink: 0 });
  // os ponteiros de aço azulado: o dos minutos corre para trás, o das horas vem atrás dele
  const am = -90 - t * 26 * f, ah = -30 - t * 26 / 12 * f;
  if (full) hrsFxInked(ctx, [[0, 0], hrsFxAt(0, 0, r * 0.78, am)], HRSFX_STEEL, 2.6, 1.4);
  else hrsFxInked(ctx, [[0, 0], hrsFxAt(0, 0, r * 0.4, 70 + Math.sin(t * 0.7) * 16)], HRSFX_STEEL, 2.6, 1.4);
  hrsFxInked(ctx, [[0, 0], hrsFxAt(0, 0, r * 0.5, ah)], HRSFX_STEEL, 3.2, 1.4);
  ctx.fillStyle = HRSFX_BRASS; circle(ctx, 0, 0, 3.2); ctx.fill();
  if (full) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, r - 5, -2.5, -1.5); ctx.stroke(); }
  else { ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 1.5; poly(ctx, [[-4, -r + 2], [2, -10], [-6, 2], [5, 14], [0, r - 2]]); ctx.stroke(); poly(ctx, [[2, -10], [14, -16]]); ctx.stroke(); }
  ctx.restore();
};
// o estalo da Hora Parada: com corda quem desenha é o mostrador; sem corda, só o anel cinza do estalo (3 quadros)
PROJ.hrsSnap.draw = (ctx, P, x) => {
  if (!P.o || P.o.full) return;
  const k = clamp((P.t || 0) / 3, 0, 1), r = 60 + 80 * Ease.o(k), sq = 0.2;
  ctx.save(); ctx.globalAlpha = 1 - k * 0.8;
  ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, -2, r, r * sq, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#8d8a80'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
};
// Hora Parada: o mostrador de luz deitado no chão (raio 190), aro de tinta com borda no accent, as doze marcas e o
// ponteiro PARADO. Enquanto há alguém suspenso o ponteiro treme no lugar. É uma entidade sem corpo: o centro de verdade
// está em P.hx e a idade conta de P.t 1000 (HRS_STOP_T0)
PROJ.hrsStop.draw = (ctx, P) => {
  const t = (P.t || HRS_STOP_T0) - HRS_STOP_T0, x = P.hx, R = HRS_STOP_R, sq = 0.2;
  if (!Number.isFinite(x)) return;
  ctx.save(); ctx.lineCap = 'round';
  const a = clamp(t / 3, 0, 1) * clamp((HRS_STOP_LIFE - t) / 10, 0, 1), grow = 0.6 + 0.4 * Ease.o(clamp(t / 4, 0, 1)), r = R * grow;
  // a luz sépia que sobe do chão dentro do mostrador
  ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, -150, 0, 0);
  g.addColorStop(0, `rgba(${HRSFX_SEPIA_HI_RGB},0)`); g.addColorStop(1, `rgba(${HRSFX_SEPIA_HI_RGB},0.2)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, -150, r * 2, 150);
  ctx.save(); ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.55 * a;
  ctx.fillStyle = HRSFX_SEPIA; ctx.beginPath(); ctx.ellipse(x, -2, r, r * sq, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = `rgba(${HRSFX_SEPIA_HI_RGB},0.16)`; ctx.beginPath(); ctx.ellipse(x, -2, r, r * sq, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 6.5; ctx.stroke();
  ctx.strokeStyle = HRSFX_ACCENT; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = `rgba(${HRSFX_STEEL_HI_RGB},0.9)`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x, -2, r * 0.9, r * 0.9 * sq, 0, 0, TAU); ctx.stroke();
  hrsFxMarks(ctx, x, -2, r * 0.9, { sq, color: HRSFX_SEPIA_HI_RGB ? `rgb(${HRSFX_SEPIA_HI_RGB})` : HRSFX_SEPIA, len: 22, w: 2.6 });
  // o ponteiro parado onde a tampa fechou
  const ang = -52 * (P.face || 1) - 90 + (P.hang ? Math.sin(t * 2.4) * 1.6 : 0);
  hrsFxInked(ctx, [[x, -2], hrsFxAt(x, -2, r * 0.78, ang, 1, sq)], HRSFX_STEEL_HI, 3.4, 2.4);
  hrsFxInked(ctx, [[x, -2], hrsFxAt(x, -2, r * 0.46, ang + 104, 1, sq)], HRSFX_STEEL_HI, 4, 2.4);
  ctx.fillStyle = HRSFX_INK; ctx.beginPath(); ctx.ellipse(x, -2, 8, 3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = HRSFX_BRASS; ctx.beginPath(); ctx.ellipse(x, -2.4, 5, 1.8, 0, 0, TAU); ctx.fill();
  ctx.restore();
};
// anel de choque da Queda Cronometrada: um aro de latão que corre pelo chão com as marcas de pé na borda
PROJ.hrsRing.draw = (ctx, P, x) => {
  const t = P.t || 0, r = Math.min(200, 40 + t * 14), k = clamp(t / 12, 0, 1), sq = 0.16;
  ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
  ctx.strokeStyle = HRSFX_INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, -2, r, r * sq, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = HRSFX_BRASS; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = HRSFX_STEEL_HI; ctx.lineWidth = 1.4; ctx.stroke();
  for (let h = 0; h < 12; h++) {
    const p = hrsFxAt(x, -2, r, h * 30, 1, sq), up = (h % 3 ? 9 : 16) * (1 - k);
    hrsFxInked(ctx, [p, [p[0], p[1] - up]], h % 3 ? HRSFX_BRASS_HI : '#ffffff', 2, 1.8);
  }
  ctx.restore();
};

// ---------- movimento base e golpes ----------
function hrsFxSkip(F, view, n = 3, gap = 46, rgb) {
  const S = view && view.S ? hrsFxSnap(view.S) : null;
  if (S) Effects.spawn('hrsSkipFrames', { S, face: F.face, n, gap, rgb });
}
Object.assign(FXP.moves, {
  // a cada quadro: os sons da entrada e da vitória (dar corda, a tampa)
  'frame.chrono'(F, view) {
    if (!view || !view.S) return;
    if (F.anim === 'intro') {
      if (F.af === 73) { Sound.sfx('hrsSkip', 0.5); hrsFxRing(hrsFxJ(F, view, 'hip'), 70, 16, { life: 0.26, sepia: true }); }
      if (F.af === 137 || F.af === 145) { Sound.sfx('hrsLid', 0.5); Effects.spawn('hrsGlint', { p: hrsFxWatch(F, view) }); }
    } else if (F.anim === 'victory') {
      if (F.af >= 8 && F.af <= 38 && (F.af - 8) % 6 === 0) { Sound.sfx('hrsTick', 0.5, { pitch: 0.9 + (F.af - 8) / 120 }); Effects.spawn('hrsGlint', { p: hrsFxWatch(F, view), r: 7 }); }
      if (F.af === 50) Sound.sfx('hrsLid', 0.5);
      if (F.af > 56 && F.af < 100 && F.af % 20 === 0) Sound.sfx(F.af % 40 ? 'hrsTock' : 'hrsTick', 0.25);
    }
  },
  'land.chrono'(F, view, e) { if (view && view.extra && typeof view.extra.land === 'function') view.extra.land(e && e.v ? e.v : 600); },
  // o dash é um passo que o relógio não contou
  'dash.chrono'(F, view) { hrsFxSkip(F, view, 2, 40); },

  // o corte: o setor de mostrador em volta da mão, da hora a0 à hora a1
  hrsArcFx(F, view) {
    const o = hrsFxEvO(F, 'hrsArcFx'), h = hrsFxJ(F, view, 'hF'), tip = view && view.S && view.S.tip;
    const r = (tip ? Math.max(70, Math.hypot(tip[0] - h[0], tip[1] - h[1])) : 110) * (o.r || 1);
    Effects.spawn('hrsSector', { p: h, r, a0: o.a0 !== undefined ? o.a0 : -90, a1: o.a1 !== undefined ? o.a1 : 0, face: F.face });
  },
  // dar corda: o preparo torce ao contrário — três dentes de catraca no relógio
  hrsWindFx(F, view) { const w = hrsFxWatch(F, view); Effects.spawn('hrsSector', { p: w, r: 26, w0: 0.6, a0: 40, a1: -110, face: F.face, sepia: true, sweep: 0.1, life: 0.22 }); hrsFxPulse(view); },
  // meio-dia de chapa: o ponteiro de pé e a marca do doze no alto
  hrsNoonFx(F, view) {
    const h = hrsFxJ(F, view, 'hF'), tip = hrsFxJ(F, view, 'tip', -240), butt = hrsFxJ(F, view, 'butt', -80);
    Effects.spawn('hrsSector', { p: h, r: Math.max(80, Math.abs(tip[1] - h[1])), a0: -150, a1: -89, face: F.face });
    Effects.spawn('hrsLine', { a: butt, b: tip, n: 3, life: 0.2 });
    hrsFxRing(tip, 8, 34, { life: 0.2, steel: true });
  },
  // a estocada: a linha dos minutos, da mão à ponta
  hrsThrustFx(F, view) {
    const h = hrsFxJ(F, view, 'hF'), tip = hrsFxJ(F, view, 'tip');
    Effects.spawn('hrsLine', { a: [h[0] - F.face * 60, h[1]], b: tip, n: 7, life: 0.24 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.14, n: 6, alpha: 0.22 });
  },
  // Retrocesso: as marcas fecham no relógio (o rastro de contornos nasce no evento hrsRewind)
  hrsRewindFx(F, view) { if (F.hrsDry) return false; hrsFxRing(hrsFxWatch(F, view), 86, 12, { life: 0.22, sepia: true }); hrsFxPulse(view); },
  // chegou (ou, sem corda, o corte curto do Recuo do Relojoeiro)
  hrsArriveFx(F, view) {
    if (F.hrsDry) { const h = hrsFxJ(F, view, 'hF'); Effects.spawn('hrsSector', { p: h, r: 84, a0: -128, a1: -30, face: F.face }); Sound.sfx('hrsWhoosh', 0.3); return; }
    hrsFxRing(hrsFxJ(F, view, 'hip'), 30, 96, { life: 0.24, sepia: true });
    Sound.sfx('hrsTock', 0.5);
  },
  hrsSkipFx(F, view) { hrsFxSkip(F, view, 3, 50); },
  // a tampa abre: um brilho; a tampa fecha: as doze marcas abrem do relógio até o raio da Hora Parada
  hrsLidOpen(F, view) { Effects.spawn('hrsGlint', { p: hrsFxWatch(F, view), r: 12 }); hrsFxPulse(view); },
  hrsLidSnap(F, view) {
    const w = hrsFxWatch(F, view), dry = !!F.hrsDry;
    hrsFxRing(w, 12, dry ? 70 : HRS_STOP_R, { life: dry ? 0.16 : 0.26, sepia: !dry });
    Effects.spawn('hrsGlint', { p: w, r: 14 });
    if (!dry && hrsFxK4()) { Kairos.grade({ sat: 0.82, tint: [1.05, 1, 0.9], contrast: 1.04 }, 0.5, 0.35); Kairos.shot('tap', { dir: F.face }); }
  },
  hrsNoonChime(F, view) { const tip = hrsFxJ(F, view, 'tip', -260); hrsFxRing(tip, 8, 46, { life: 0.22, steel: true }); },
  hrsCrownFx(F, view) { const w = hrsFxWatch(F, view); Effects.spawn('hrsSector', { p: w, r: 24, w0: 0.6, a0: 0, a1: -150, face: F.face, sepia: true, sweep: 0.08, life: 0.2 }); hrsFxPulse(view); },
  hrsCastFx(F, view) { const w = hrsFxWatch(F, view); hrsFxRing([w[0] + F.face * 30, w[1]], 40, 12, { life: 0.16, sepia: !F.hrsDry }); },
  // a Chave de Corda dá a volta: a chave gira no rival e a corda entra no relógio
  hrsKeyTurnFx(F, view) {
    const hb = hrsFxJ(F, view, 'hB');
    Effects.spawn('hrsKeyTurn', { x: hb[0] + F.face * 14, y: hb[1], face: F.face, ph: F.mf % 2 ? Math.PI : 0 });
    Effects.spawn('hrsGlint', { p: hrsFxWatch(F, view), r: 8 });
  },
  // Doze Horas: a volta inteira, das nove às nove, com as doze marcas
  hrsWheelFx(F, view) {
    const h = hrsFxJ(F, view, 'hF', -190);
    Effects.spawn('hrsSector', { p: h, r: 112, a0: 180, a1: 540, face: F.face, sweep: 0.1, life: 0.34 });
    hrsFxRing(h, 104, 118, { life: 0.3, steel: true });
  },
  // a Queda Cronometrada pousa: o contrapeso bate no chão (o anel de choque é o projétil)
  hrsPlumbLand(F) {
    Particles.burst(PT.DUST, F.x, -4, 8, { dir: -90, spread: 170, speed: 260, size: 13, flat: 0.4, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3.4, rgb: [214, 204, 184] });
    if (hrsFxK4()) Kairos.wave(F.x, -10, { amp: 12, r: 220, life: 0.26 });
    Camera.shake(7, 0.2);
  },
  hrsSpringFx(F, view) { const hip = hrsFxJ(F, view, 'hip', -60); Effects.spawn('hrsCoil', { a: [hip[0], -2], b: [hip[0], hip[1] + 14], n: 6, amp: 9, life: 0.24 }); },
  hrsRatchetFx(F, view) { const hip = hrsFxJ(F, view, 'hip', -80); Effects.spawn('hrsSector', { p: hip, r: 40, w0: 0.7, a0: 150, a1: 30, face: F.face, sweep: 0.08, life: 0.2 }); },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // a Corda muda: o tique (discreto, com um brilho no relógio), a corda que entra, a corda que sai
  hrsCorda(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], w = hrsFxWatch(F, v);
    if (e.why === 'super') return;
    if (e.why === 'tick') { Sound.sfx('hrsTick', 0.22); Effects.spawn('hrsGlint', { p: w, r: 8 }); }
    else if (e.corda > e.from) { Effects.spawn('hrsGlint', { p: w, r: e.why === 'key' ? 14 : 10 }); if (e.why !== 'key') Sound.sfx('hrsTick', 0.3, { pitch: 0.8 + e.corda * 0.03 }); }
    else Effects.spawn('hrsGearsPop', { x: w[0], y: w[1], n: Math.min(3, e.from - e.corda), r: 5, speed: 150, life: 0.4 });
    hrsFxPulse(v);
  },
  hrsMidnight(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], h = hrsFxJ(F, v, 'head', -170);
    hrsFxTag(F.x, h[1] - 54, 'MEIA-NOITE', HRSFX_STEEL_HI, 28);
    hrsFxRing([F.x, F.y - 110], 30, 150, { life: 0.4, steel: true });
    if (hrsFxK4()) Kairos.light(F.x, F.y - 120, [157, 185, 242], 300, 0.4, 0.6);
    Sound.sfx('hrsMidnight', 0.8);
  },
  // o relógio volta a andar depois de parado
  hrsRestart(e, G) { const F = G.M.fighters[e.slot], v = G.views[e.slot]; Effects.spawn('hrsGlint', { p: hrsFxWatch(F, v), r: 13 }); Sound.sfx('hrsTick', 0.5); Sound.sfx('hrsTock', 0.35); },
  // sem corda: a mola pende do relógio
  hrsDry(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], w = hrsFxWatch(F, v);
    Effects.spawn('hrsCoil', { a: w, b: [w[0] + F.face * 8, w[1] + 34], limp: 1, n: 5, amp: 5, life: 0.5 });
    hrsFxTag(F.x, hrsFxJ(F, v, 'head', -170)[1] - 50, 'SEM CORDA', '#b9b4a6', 20);
    Sound.sfx('hrsDry', 0.7);
  },
  // Fora de Hora: apanhou ao chegar — a Corda zera, as engrenagens caem e o Relógio Pára
  hrsBroken(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot], w = hrsFxWatch(F, v), sh = hrsFxJ(F, v, 'sh', -130);
    hrsFxTag(F.x, hrsFxJ(F, v, 'head', -170)[1] - 56, 'FORA DE HORA', '#ff9a6a', 28);
    Effects.spawn('hrsGearsPop', { x: sh[0], y: sh[1], n: Math.max(2, Math.min(4, Math.ceil((e.lost || 0) / 3))), r: 9, speed: 320, spread: 200, life: 0.8 });
    Effects.spawn('hrsCoil', { a: w, b: [w[0], w[1] + 40], limp: 1, n: 6, amp: 6, life: 0.6 });
    if (hrsFxK4()) Kairos.grade('ash', 0.4, 0.4);
    Sound.sfx('hrsBroken', 1);
  },
  // Retrocesso: os contornos sépia pelo caminho, recolhidos de trás para a frente
  hrsRewind(e, G) {
    const v = G.views[e.slot], S = v && v.S ? hrsFxSnap(v.S) : null;
    if (S) Effects.spawn('hrsTrail', { S, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, n: 4, dur: (e.n || 10) / 60, life: (e.n || 10) / 60 + 0.34 });
  },
  hrsArrive(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (e.heal > 0) { hrsFxTag(F.x, F.y - 236, '+' + e.heal, `rgb(${HRSFX_SEPIA_HI_RGB})`, 26); Sound.sfx('hrsTick', 0.5, { pitch: 1.3 }); }
    hrsFxPulse(v);
  },
  // o rival arrastado: a fila de contornos sépia dele (os arrastos curtos dos combos, sem passado, só deixam dois)
  hrsDragged(e, G) {
    const dv = G.views[e.target], S = dv && dv.S ? hrsFxSnap(dv.S) : null, d = Math.hypot(e.x1 - e.x0, e.y1 - e.y0);
    if (!S || d < 36) return;
    Effects.spawn('hrsTrail', { S, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, n: e.past ? 4 : 2, dur: (e.n || 8) / 60, life: (e.n || 8) / 60 + (e.past ? 0.34 : 0.2) });
    if (e.past && hrsFxK4()) Kairos.grade({ sat: 0.85, tint: [1.05, 1, 0.9], contrast: 1.03 }, 0.4, 0.3);
  },
  hrsRewound(e, G) {
    const D = G.M.fighters[e.target];
    hrsFxRing([D.x, D.y - 100], 120, 30, { life: 0.3, sepia: true });
  },
  // o Suspenso: o círculo das doze marcas em volta do rival, por cima dele (a camada dele)
  hrsHang(e, G) {
    const D = G.M.fighters[e.target], dv = G.views[e.target];
    const follow = () => (dv && dv.S && dv.S.hip && dv.S.neck ? [lerp(dv.S.hip[0], dv.S.neck[0], 0.55), lerp(dv.S.hip[1], dv.S.neck[1], 0.55)] : [D.x, D.y - 100]);
    Effects.spawn('hrsHangCircle', { follow, alive: () => D.anim === 'hrsHang' && (D.st === 'hitstun' || D.st === 'juggle'), life: (e.t || 26) / 60 + 0.4, layer: 'mid' + e.target, hand: -60 + ((G.frame || 0) % 12) * 30 });
    if (hrsFxK4()) Kairos.grade({ sat: 0.8, tint: [1.06, 1, 0.9], contrast: 1.04 }, 0.45, 0.3);
  },
  // o tempo solta o rival: as marcas abrem e o taque volta
  hrsRelease(e, G) { hrsFxRing([e.px, e.py - 100], 90, 150, { life: 0.2, sepia: true }); Sound.sfx('hrsTock', 0.45); },
  // projétil desfeito pelo mostrador
  hrsUndo(e) { Effects.spawn('hrsUndone', { p: [e.px, e.py], r: 34 }); Sound.sfx('hrsRewind', 0.35); },
});
