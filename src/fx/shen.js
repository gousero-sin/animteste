// Efeitos de ShenHuan, o Guerreiro de Jade. O jade é opaco e lustroso, do branco-esverdeado "gordura de carneiro" ao verde
// imperial, com veios por dentro, bordas de fio de ouro e contorno de tinta; quebrado, vira lascas angulosas (formas próprias
// do Kairos: placa, estilhaço e o anel bi). Aqui: o PILAR CONG (o tubo quadrado com faixas entalhadas, os rostos de olhos
// redondos nos cantos, as costuras de ouro, a gola redonda no alto, as rachaduras e o jade translúcido onde ShenHuan passa),
// a meia-lua, o disco bi, os espinhos, as placas, o dragão em C do anti-aéreo, os impactos e os eventos da mecânica.
// Combos em shen-combo.js; supremo em shen-cine.js. Nada de clarão aditivo sozinho: o brilho vai por cima do desenho opaco.
'use strict';

const SHN_INK_RGB = [8, 30, 22], SHN_PAPER_RGB = [214, 246, 222];
const SHN_COLORS = [0x86cba0, 0xc9e8c2, 0x52aa7c, 0xeef6e2, 0x27754f];
const SHN_GOLDS = [0xd9a441, 0xf6d987];

// ---------- formas do Kairos ----------
Kairos.defineKind('shnPlate', T => {
  const s = new T.Shape();
  s.moveTo(-0.7, -1); s.lineTo(0.7, -1); s.lineTo(0.75, 1); s.lineTo(-0.75, 1); s.closePath();
  for (const y of [-0.62, 0.62]) { const h = new T.Path(); h.absellipse(0, y, 0.12, 0.12, 0, TAU, true, 0); s.holes.push(h); }
  return new T.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false, curveSegments: 6 });
});
Kairos.defineKind('shnShard', T => {
  const s = new T.Shape();
  s.moveTo(0, -1.2); s.lineTo(0.55, -0.35); s.lineTo(0.42, 0.7); s.lineTo(-0.08, 1.05); s.lineTo(-0.5, 0.2); s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: false });
});
Kairos.defineKind('shnBi', T => {
  const s = new T.Shape();
  s.absellipse(0, 0, 1, 1, 0, TAU, false, 0);
  const h = new T.Path(); h.absellipse(0, 0, 0.36, 0.36, 0, TAU, true, 0); s.holes.push(h);
  return new T.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false, curveSegments: 16 });
});

Object.assign(PROJ_SFX, { shnCrescent: 'shnCrescent', shnDisc: 'shnDiscThrow', shnRoots: 'shnSpike', shnPlate: 'shnPlateThrow', shnShardFan: 'shnShatter', shnSpikeBurst: 'shnSpike', shnLandSpikes: 'shnSpike' });
Object.assign(MVFX_SFX, {
  shnSlash: ['shnSwing', 0.6], shnButtArc: ['shnSwing', 0.5], shnGather: ['shnJadeHum', 0.5], shnThrustFx: ['shnSwing', 0.8], shnChopFx: ['shnSwingHeavy', 1],
  shnLungeFx: ['shnSwingHeavy', 0.9], shnMoonRise: ['shnSwingHeavy', 0.8], shnFootArc: ['whoosh', 0.5], shnSweepFx: ['shnSwing', 0.7], shnStepFx: ['dash', 0.4],
  shnRiseArc: ['shnSwing', 0.6], shnLowArc: ['shnSwing', 0.6], shnRootsFx: ['shnStomp', 0.9], shnSpinFx: ['shnSwingHeavy', 1], shnPoleFx: ['shnStomp', 0.5],
  shnCrescentFx: ['shnSwingHeavy', 0.9], shnDiscGather: ['shnJadeHum', 0.6], shnStampFx: ['shnStomp', 1], shnDragonRise: ['shnRoar', 0.8],
  shnShatterGather: ['shnJadeHum', 0.8], shnPlatesFx: ['shnPlateThrow', 0.8], shnPlungeLand: ['shnStomp', 0.9], shnDiveFx: ['shnSwingHeavy', 0.8], shnGeneralLand: ['shnStomp', 1],
  shnXGlow: ['shnJadeHum', 1], shnXStampFx: ['shnGong', 1], shnHookFx: ['shnHook', 0.8], shnVaultLand: ['land', 0.6],
});
Object.assign(ELEMENT_SFX, { shnHuge: 'shnStoneCrack', shnXFinal: 'shnShatter', shnPillarHit: 'shnStoneCrack', shnShards: 'shnStoneChime' });

// ---------- peças de desenho ----------
function shnInk(ctx, pts, fill, w = 2.4, close = true) {
  poly(ctx, pts); if (close) ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = w; ctx.stroke();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
// uma lasca de jade: polígono anguloso, contorno de tinta, a face clara de um lado e o veio
function shnChip(ctx, x, y, r, rot, tone, rr) {
  const n = 4 + ((rr() * 2) | 0), pts = [];
  for (let i = 0; i < n; i++) { const a = rot + i / n * TAU + (rr() - 0.5) * 0.6, d = r * (0.6 + rr() * 0.6); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
  shnInk(ctx, pts, tone, Math.max(1, r * 0.22));
  ctx.fillStyle = 'rgba(240,255,244,0.7)'; poly(ctx, [pts[0], pts[1], [x, y]]); ctx.closePath(); ctx.fill();
}
const SHN_CHIP_TONES = ['#dcefd3', '#a9d8b2', '#86cba0', '#5bac80', '#27754f'];
// estrela de impacto de jade: facetas angulosas em tinta, jade e o miolo claro
function shnFacetStar(ctx, x, y, R, n, rot, rr, k = 1) {
  const shape = (rad, inn) => {
    const q = [];
    for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, d = i % 2 ? rad * inn : rad * (0.7 + rr() * 0.55); q.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    return q;
  };
  poly(ctx, shape(R, 0.34)); ctx.closePath(); ctx.fillStyle = SHN_PAL.ink; ctx.fill();
  poly(ctx, shape(R * 0.78, 0.42)); ctx.closePath(); ctx.fillStyle = k > 0.5 ? SHN_PAL.jade : SHN_PAL.jadeMd; ctx.fill();
  poly(ctx, shape(R * 0.42, 0.5)); ctx.closePath(); ctx.fillStyle = SHN_PAL.jadeHi; ctx.fill();
}
// meia-lua de jade (a lâmina que sai do guandao): convexa para `ang`, afinando nas pontas; borda clara e miolo branco
function shnMoon(ctx, x, y, r, ang, w, alpha = 1, res = false) {
  const pts = [], inner = [];
  for (let i = 0; i <= 18; i++) {
    const a = ang - Math.PI / 2 + i / 18 * Math.PI, k = Math.sin(i / 18 * Math.PI);
    pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    inner.push([x + Math.cos(a) * (r - w * k) - Math.cos(ang) * w * 0.4 * k, y + Math.sin(a) * (r - w * k) - Math.sin(ang) * w * 0.4 * k]);
  }
  ctx.save(); ctx.globalAlpha *= alpha;
  shnInk(ctx, pts.concat(inner.slice().reverse()), res ? SHN_PAL.jade : SHN_PAL.jadeLt, Math.max(2, w * 0.18));
  ctx.strokeStyle = res ? SHN_PAL.goldHi : '#ffffff'; ctx.lineWidth = Math.max(1.2, w * 0.16); ctx.lineCap = 'round';
  poly(ctx, pts.slice(3, 16).map((p, i) => [lerp(p[0], inner[i + 3][0], 0.3), lerp(p[1], inner[i + 3][1], 0.3)])); ctx.stroke();
  ctx.strokeStyle = 'rgba(39,117,79,0.6)'; ctx.lineWidth = Math.max(1, w * 0.08);
  poly(ctx, pts.slice(5, 14).map((p, i) => [lerp(p[0], inner[i + 5][0], 0.7), lerp(p[1], inner[i + 5][1], 0.7)])); ctx.stroke();
  ctx.restore();
}
// o disco bi girando: anel de jade com furo e borda de ouro; `spin` achata o disco como moeda rodando
function shnBiSpin(ctx, x, y, r, spin, res = false, alpha = 1) {
  const rx = r * Math.max(0.14, Math.abs(Math.cos(spin))), ry = r;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y);
  ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(0, 0, rx + 2.4, ry + 2.4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = res ? SHN_PAL.goldHi : SHN_PAL.gold; ctx.beginPath(); ctx.ellipse(0, 0, rx + 1, ry + 1, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = res ? SHN_PAL.jadeLt : SHN_PAL.jade; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = SHN_PAL.jadeDk; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.72, ry * 0.72, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = SHN_PAL.jadeDk;
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + spin; if (Math.cos(a) * Math.cos(spin) < -0.2) continue; circle(ctx, Math.sin(a) * rx * 0.86, Math.cos(a) * ry * 0.86, 1.1); ctx.fill(); }
  ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.34, ry * 0.34, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.8, ry * 0.8, 0, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  ctx.restore();
}
// espinho de jade: cristal opaco de quatro faces que brota do chão, com o veio e a ponta clara
function shnSpike(ctx, x, h, w, lean, tone = SHN_PAL.jade) {
  if (h < 3) return;
  const tip = [x + lean, -h];
  shnInk(ctx, [[x - w, 2], [x - w * 0.5, -h * 0.55], tip, [x + w * 0.55, -h * 0.5], [x + w, 2]], tone, 2.2);
  ctx.fillStyle = SHN_PAL.jadeHi; poly(ctx, [[x - w * 0.5, -h * 0.55], tip, [x - w * 0.05, -h * 0.2], [x - w * 0.35, 0]]); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(18,69,47,0.35)'; poly(ctx, [[x + w * 0.55, -h * 0.5], tip, [x + w * 0.2, -h * 0.25], [x + w * 0.7, 0]]); ctx.closePath(); ctx.fill();
}
// placa do traje voando (retângulo de jade com os dois furos e o fio de ouro)
function shnFlyPlate(ctx, x, y, s, rot, tone = SHN_PAL.jadeLt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  shnInk(ctx, [[-s * 0.7, -s], [s * 0.7, -s], [s * 0.75, s], [-s * 0.75, s]], tone, 2.2);
  ctx.fillStyle = SHN_PAL.ink; circle(ctx, 0, -s * 0.62, s * 0.14); ctx.fill(); circle(ctx, 0, s * 0.62, s * 0.14); ctx.fill();
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = Math.max(1, s * 0.12); poly(ctx, [[0, -s * 0.62], [0, s * 0.62]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = Math.max(1, s * 0.1); poly(ctx, [[-s * 0.55, -s * 0.8], [s * 0.5, -s * 0.8]]); ctx.stroke();
  ctx.restore();
}

// ---------- o pilar cong ----------
// um tubo quadrado de jade (琮) em três quartos, montado como caixa: a face da frente clara, a de lado escura e o tampo.
// Cada face tem o canal liso no meio; os blocos de canto sobem em andares e o rosto de olhos redondos dobra a quina (um
// olho em cada face). Costuras de ouro só nos sulcos dos andares, a gola redonda (射) saindo do tampo com o furo, as
// rachaduras (uma por golpe) e o brilho do jade aceso. Os andares contam do tampo para baixo, então ao subir ele SAI do
// chão em vez de esticar. `h` é a altura visível agora; `ring` faz o pilar soar (pedra de sino)
const SHN_CONG_TIER = 40;
function shnCong(ctx, x, h, o = {}) {
  if (h < 2) return;
  const W = SHN_PILLAR_W + 4, f = o.face || 1, rr = rng(o.seed || 7);
  const front = W * 0.7, side = W - front, dz = Math.min(11, 2 + h * 0.06);
  const xl = x - W / 2, top = -h;
  // f>0: a face de lado aparece à esquerda (de onde ele veio), recuando para cima; a da frente à direita
  const xf = f > 0 ? xl + side : xl, xf1 = xf + front;
  const xq = f > 0 ? xf : xf1, xb = f > 0 ? xl : xl + W, ox = xb - xq;
  const sideFace = [[xq, 2], [xq, top], [xb, top - dz], [xb, 2]];
  const frontFace = [[xf, 2], [xf, top], [xf1, top], [xf1, 2]];
  const topFace = [[xf, top], [xf1, top], [xf1 + ox, top - dz], [xf + ox, top - dz]];
  const gs = ctx.createLinearGradient(xb, 0, xq, 0);
  gs.addColorStop(0, '#2f7553'); gs.addColorStop(1, '#4f9c74');
  shnInk(ctx, sideFace, gs, 2.6);
  const gf = ctx.createLinearGradient(xf, 0, xf1, 0);
  const near = f > 0 ? 0 : 1;
  gf.addColorStop(near, o.lit ? '#e0fae4' : '#cdebcb'); gf.addColorStop(0.5, '#a8dab2'); gf.addColorStop(1 - near, '#78bd90');
  shnInk(ctx, frontFace, gf, 2.6);
  shnInk(ctx, topFace, '#e3f6df', 2.6);
  // jade de verdade: nuvens mais escuras e veios claros, presos dentro de cada face
  ctx.save(); poly(ctx, frontFace); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(30,96,64,0.13)';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(xf + front * rr(), -h * rr(), 8 + rr() * 14, 14 + rr() * 26, rr() - 0.5, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = 'rgba(242,253,242,0.6)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) { const vx = xf + front * (0.25 + i * 0.45); poly(ctx, catmullPts([[vx, 0], [vx + 5 - rr() * 10, -h * 0.4], [vx - 3 + rr() * 6, -h * 0.75], [vx + 2, top]], 3)); ctx.stroke(); }
  ctx.restore();
  // o canal liso do meio de cada face (a face da frente e a de lado, encurtada)
  const chF = front * 0.2, cmF = (xf + xf1) / 2, cmS = xq + ox / 2, chS = Math.abs(ox) * 0.22;
  const chan = (cm, ch, dzk, tone) => {
    ctx.fillStyle = tone;
    poly(ctx, [[cm - ch / 2, 2], [cm - ch / 2, top - dz * dzk], [cm + ch / 2, top - dz * dzk], [cm + ch / 2, 2]]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(13,27,21,0.55)'; ctx.lineWidth = 1.3;
    for (const s of [-1, 1]) { poly(ctx, [[cm + s * ch / 2, 2], [cm + s * ch / 2, top - dz * dzk]]); ctx.stroke(); }
  };
  chan(cmF, chF, 0, 'rgba(120,190,145,0.55)');
  chan(cmS, chS, 0.5, 'rgba(22,70,48,0.45)');
  // os andares: sulco escuro com a costura de ouro, só nos blocos de canto (o canal fica inteiro)
  const tiers = Math.ceil(h / SHN_CONG_TIER);
  const runs = [[xf, cmF - chF / 2, 0], [cmF + chF / 2, xf1, 0]];
  const sideRun = [xq, cmS - Math.sign(ox) * chS / 2];
  for (let k = 1; k <= tiers; k++) {
    const y = top + k * SHN_CONG_TIER - 6;
    if (y > -6) break;
    for (const [a, b] of runs) {
      ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 3; poly(ctx, [[a + 1, y], [b - 1, y]]); ctx.stroke();
      ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.4; poly(ctx, [[a + 2, y - 2.2], [b - 2, y - 2.2]]); ctx.stroke();
    }
    // no lado, o sulco desce acompanhando a perspectiva
    const ys = y - dz * Math.abs(sideRun[1] - xq) / Math.abs(ox);
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 2.6; poly(ctx, [[sideRun[0], y], [sideRun[1], ys]]); ctx.stroke();
    ctx.strokeStyle = SHN_PAL.goldLo; ctx.lineWidth = 1.2; poly(ctx, [[sideRun[0], y - 2], [sideRun[1], ys - 2]]); ctx.stroke();
  }
  // o rosto de cada andar dobra a quina: um olho na frente, outro (encurtado) no lado, a boca em barra atravessando
  for (let k = 0; k < tiers; k++) {
    const y0 = top + k * SHN_CONG_TIER, cy = y0 + SHN_CONG_TIER * 0.42;
    if (cy > -10) break;
    const fx = xq + (f > 0 ? 8 : -8), sx = xq + ox * 0.36, sy = cy - dz * 0.36;
    const eye = (ex, ey, rx) => {
      ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(ex, ey, rx + 1.2, 4.4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = SHN_PAL.gold; ctx.beginPath(); ctx.ellipse(ex, ey, rx, 3.3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = SHN_PAL.jadeDeep; ctx.beginPath(); ctx.ellipse(ex, ey, rx * 0.48, 1.6, 0, 0, TAU); ctx.fill();
    };
    eye(fx, cy, 3.3); eye(sx, sy, 2.1);
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 2.6; ctx.lineCap = 'butt';
    poly(ctx, [[sx - 1, sy + 9], [xq, cy + 9], [fx + (f > 0 ? 6 : -6), cy + 9]]); ctx.stroke();
    // o rosto do canto de lá da face da frente (só um olho aparece)
    eye(f > 0 ? xf1 - 8 : xf + 8, cy, 3.3);
  }
  // a quina viva entre as faces: uma luz fina que separa o claro do escuro
  ctx.strokeStyle = 'rgba(236,252,236,0.85)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  poly(ctx, [[xq + (f > 0 ? 1.6 : -1.6), 0], [xq + (f > 0 ? 1.6 : -1.6), top + 2]]); ctx.stroke();
  // a gola redonda (射) saindo do tampo, com o furo
  const gx = (xf + xf1) / 2 + ox / 2, gy = top - dz / 2, gr = front * 0.36, gh = 7, gry = Math.max(3, dz * 0.5 + 1.6);
  ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(gx, gy - gh, gr + 2.4, gry + 2.4, 0, 0, TAU); ctx.fill();
  ctx.fillRect(gx - gr - 2.4, gy - gh, (gr + 2.4) * 2, gh); ctx.beginPath(); ctx.ellipse(gx, gy, gr + 2.4, gry + 2.4, 0, 0, Math.PI); ctx.fill();
  const gc = ctx.createLinearGradient(gx - gr, 0, gx + gr, 0);
  gc.addColorStop(0, f > 0 ? '#4f9c74' : '#bfe5c4'); gc.addColorStop(1, f > 0 ? '#bfe5c4' : '#4f9c74');
  ctx.fillStyle = gc; ctx.fillRect(gx - gr, gy - gh, gr * 2, gh);
  ctx.beginPath(); ctx.ellipse(gx, gy, gr, gry, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#e9f8e4'; ctx.beginPath(); ctx.ellipse(gx, gy - gh, gr, gry, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = SHN_PAL.gold; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(gx, gy - gh, gr, gry, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = SHN_PAL.jadeDeep; ctx.beginPath(); ctx.ellipse(gx, gy - gh, gr * 0.48, gry * 0.5, 0, 0, TAU); ctx.fill();
  // rachaduras: uma leva por golpe que ele levou, presas na silhueta; da segunda em diante, lascas faltando nos cantos
  const cracks = o.cracks || 0;
  if (cracks > 0) {
    const r2 = rng((o.seed || 7) * 13 + 5);
    ctx.save(); ctx.beginPath();
    for (const fc of [sideFace, frontFace, topFace]) { ctx.moveTo(fc[0][0], fc[0][1]); for (const p of fc.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); }
    ctx.clip();
    ctx.lineCap = 'round';
    for (let i = 0; i < cracks * 3; i++) {
      const cp = [x + (r2() - 0.5) * W * 0.7, -h * (0.15 + r2() * 0.75)], ang = r2() * TAU, L = 18 + r2() * 30;
      const path = jagged(cp, [cp[0] + Math.cos(ang) * L, cp[1] + Math.sin(ang) * L], r2, 4, 5);
      ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 2.6; poly(ctx, path); ctx.stroke();
      ctx.strokeStyle = '#eefcf0'; ctx.lineWidth = 0.9; poly(ctx, path.map(p => [p[0] + 1, p[1] + 1])); ctx.stroke();
    }
    ctx.restore();
    if (cracks >= 2) {
      const xo = f > 0 ? xf1 : xf, s = f > 0 ? -1 : 1;
      ctx.fillStyle = SHN_PAL.ink;
      poly(ctx, [[xo, top], [xo + s * 13, top], [xo, top + 15]]); ctx.closePath(); ctx.fill();
      poly(ctx, [[xq, -h * 0.52], [xq - s * 8, -h * 0.47], [xq, -h * 0.41]]); ctx.closePath(); ctx.fill();
    }
  }
  // soando: anéis de jade em volta e a luz por cima
  if (o.ring > 0) {
    const k = o.ring;
    ctx.save(); ctx.globalAlpha *= k;
    for (let i = 0; i < 3; i++) {
      const R = W * (0.7 + (1 - k) * 1.6 + i * 0.35);
      ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, -h * 0.5, R, h * 0.62 + R * 0.2, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = i % 2 ? SHN_PAL.goldHi : SHN_PAL.jadeHi; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, -h * 0.5, R, h * 0.62 + R * 0.2, 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  if (o.lit) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(xl, 0, xl + W, 0);
    g.addColorStop(0, 'rgba(120,230,160,0)'); g.addColorStop(0.5, `rgba(170,255,195,${0.22 * o.lit})`); g.addColorStop(1, 'rgba(120,230,160,0)');
    ctx.fillStyle = g; ctx.fillRect(xl, top, W, h);
    ctx.restore();
  }
}
// a rachadura de aviso no chão: veios de jade que correm do ponto e acendem antes da erupção
function shnGroundCrack(ctx, x, k, seed, w = 90) {
  const rr = rng(seed);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? 1 : -1, L = w * (0.4 + rr() * 0.6) * k;
    const path = jagged([x, -1], [x + dir * L, -1 + (rr() - 0.5) * 6], rr, 5, 5);
    ctx.strokeStyle = SHN_PAL.ink; ctx.lineWidth = 4.4; poly(ctx, path); ctx.stroke();
    ctx.strokeStyle = k > 0.5 ? SHN_PAL.lit : SHN_PAL.jade; ctx.lineWidth = 2.2; poly(ctx, path); ctx.stroke();
  }
  ctx.fillStyle = SHN_PAL.ink; ctx.beginPath(); ctx.ellipse(x, 0, 30 * k, 5 * k, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = SHN_PAL.jadeMd; ctx.beginPath(); ctx.ellipse(x, 0, 24 * k, 3.4 * k, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
// lascas de jade (2D, sempre; as do Kairos vão por cima quando há WebGL)
function shnBurst(x, y, n, o = {}) {
  Effects.spawn('shnChips', { x, y, n, dir: o.dir !== undefined ? o.dir : -90, spread: o.spread || 140, speed: o.speed || 520, size: o.size || 7, life: o.life || 1.1 });
  if (typeof Kairos !== 'undefined' && Kairos.gl && o.k3 !== false) Kairos.debris(o.kind || 'shnShard', x, y, Math.max(2, Math.round(n / 2)), { dir: o.dir !== undefined ? o.dir : -90, spread: o.spread || 140, speed: (o.speed || 520) * 1.1, size: (o.size || 7) * 1.4, life: 1.8, colors: SHN_COLORS, z: 30, vz: 120 });
}
function shnDust(x, n = 8, k = 1) {
  Particles.burst(PT.DUST, x, -3, n, { dir: -90, spread: 170, speed: 240 * k, size: 15, life: 0.6, alpha: 0.34, grow: 1.6, drag: 3, flat: 0.4, rgb: [196, 196, 186] });
}
FXD.shnChips = {
  life: 1.1,
  draw(ctx, e, age) {
    const rr = rng(e.seed), k = age / e.life;
    for (let i = 0; i < e.n; i++) {
      const a = (e.dir + (rr() - 0.5) * e.spread) * DEG, sp = e.speed * (0.4 + rr() * 0.7), drag = Math.exp(-age * 1.2);
      const x = e.x + Math.cos(a) * sp * age * drag, y = Math.min(-2, e.y + Math.sin(a) * sp * age * drag + 900 * age * age);
      const r = e.size * (0.5 + rr() * 0.8) * (k > 0.75 ? (1 - k) / 0.25 : 1);
      if (r > 0.6) shnChip(ctx, x, y, r, rr() * TAU + age * (rr() - 0.5) * 18, SHN_CHIP_TONES[(rr() * 5) | 0], rr);
    }
  },
};
FXD.shnStar = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed);
    const R = e.size * (0.6 + 0.55 * Ease.o(Math.min(1, k * 3))) * (k > 0.6 ? 1 - (k - 0.6) * 1.8 : 1);
    shnFacetStar(ctx, x, y, R, e.spikes || 8, rr() * TAU, rr, 1 - k);
  },
};
// rastro de corte do guandao: uma faixa de jade em arco com a borda clara
FXD.shnArc = {
  life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), f = e.face || 1;
    const a0 = e.a0 * DEG, a1 = e.a1 * DEG, u = Ease.o(Math.min(1, k * 2.4)), n = 18;
    const out = [], inn = [];
    for (let i = 0; i <= n; i++) {
      const a = lerp(a0, lerp(a0, a1, u), i / n), w = e.w * Math.sin(Math.PI * i / n) * (1 - k * 0.7);
      out.push([x + Math.cos(a) * e.r * f, y + Math.sin(a) * e.r]); inn.push([x + Math.cos(a) * (e.r - w) * f, y + Math.sin(a) * (e.r - w)]);
    }
    ctx.globalAlpha = 1 - k * k;
    shnInk(ctx, out.concat(inn.reverse()), e.color || SHN_PAL.jadeLt, 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; poly(ctx, out.slice(4, n - 3)); ctx.stroke();
  },
};
FXD.shnTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#0d1b15'; ctx.lineJoin = 'round';
    ctx.strokeText(e.text, x, y - k * 34);
    ctx.fillStyle = e.color || '#c9f5d2';
    ctx.fillText(e.text, x, y - k * 34);
  },
};
// anel achatado no chão (onda de jade)
FXD.shnRing = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 90) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = 1 - k * k;
    ctx.translate(e.x, (e.y || 0) + 3); ctx.scale(1, e.flat || 0.16);
    ctx.lineWidth = (e.w || 7) * (1 - k * 0.6);
    ctx.strokeStyle = SHN_PAL.ink; circle(ctx, 0, 0, r); ctx.stroke();
    ctx.lineWidth *= 0.5; ctx.strokeStyle = e.gold ? SHN_PAL.goldHi : SHN_PAL.jadeLt; circle(ctx, 0, 0, r); ctx.stroke();
  },
};
// a rachadura de aviso do pilar (antes da erupção) e o pé do pilar
FXD.shnCrack = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = Math.min(1, age / 0.18), fade = age > e.life - 0.15 ? (e.life - age) / 0.15 : 1;
    ctx.globalAlpha = fade;
    shnGroundCrack(ctx, e.x, k, e.seed, e.w || 90);
  },
};
// espinhos de jade que sobem e somem (raízes, pouso, explosão curta)
FXD.shnSpikesFx = {
  layer: 'back', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, rr = rng(e.seed), up = k < 0.2 ? Ease.back(k / 0.2) : 1 - Ease.i2((k - 0.2) / 0.8);
    for (let i = 0; i < e.n; i++) {
      const x = e.x + e.face * (i - (e.center ? (e.n - 1) / 2 : 0)) * (e.gap || 30) + (rr() - 0.5) * 8;
      const H = (e.h || 90) * (0.55 + rr() * 0.6) * up * (e.center ? 1 - Math.abs(i - (e.n - 1) / 2) / e.n * 0.6 : 1);
      shnSpike(ctx, x, H, 9 + rr() * 6, e.face * (rr() - 0.3) * 18, SHN_CHIP_TONES[1 + ((rr() * 3) | 0)]);
    }
  },
};

// ---------- impactos ----------
Object.assign(FXP.hitTypes, {
  shnCut: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 30 + big * 10, spikes: 7 });
    Effects.spawn('shnArc', { p: [x - dir * 20, y], r: 70, w: 14, face: dir, a0: -70, a1: 60, life: 0.18 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 13)), dir, 460, 80);
    shnBurst(x, y, 3 + Math.round(dmg / 20), { dir: dir > 0 ? -30 : 210, speed: 380, size: 5, k3: false });
  },
  shnPierce: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 34 + big * 10, spikes: 6 });
    Effects.spawn('impact', { p: [x, y], size: 36, spikes: 8, dir: dir > 0 ? 0 : 180, spread: 60, life: 0.16, color: '150,235,170' });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 11)), dir, 600, 40);
  },
  shnBlunt: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 30 + big * 10, spikes: 6 });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 60 + big * 20, w: 4, color: '217,164,65', life: 0.22 });
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 80, speed: 220, size: 12, life: 0.4, alpha: 0.3, grow: 1.5, drag: 4, rgb: [214, 214, 200] });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir, 360, 100);
  },
  shnKick: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 32 + big * 12, spikes: 6 });
    Particles.burst(PT.DUST, x, y, 4, { dir: dir > 0 ? 0 : 180, spread: 70, speed: 220, size: 12, life: 0.4, alpha: 0.3, grow: 1.5, drag: 4, rgb: [214, 214, 200] });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 18)), dir, 380, 90);
  },
  shnJadeBig: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 56 + big * 14, spikes: 10 });
    Effects.spawn('shnArc', { p: [x - dir * 30, y], r: 110, w: 22, face: dir, a0: -80, a1: 80, life: 0.24 });
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 10)), dir, 560, 110);
    shnBurst(x, y, 8 + Math.round(dmg / 14), { dir: dir > 0 ? -30 : 210, speed: 560, size: 7 });
    Kairos.wave(x, y, { amp: 12, r: 250, life: 0.28 });
    Camera.shake(7 + big * 2, 0.24);
  },
  shnJadeUp: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 54 + big * 12, spikes: 9 });
    Effects.spawn('shnArc', { p: [x, y + 30], r: 100, w: 20, face: dir, a0: 60, a1: -100, life: 0.24 });
    shnBurst(x, y, 10, { dir: -90, speed: 620, size: 7 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 12)), dir, 480, 120);
    Kairos.wave(x, y, { amp: 11, r: 220, life: 0.26 });
  },
  shnPillarHit: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 64 + big * 10, spikes: 10 });
    shnBurst(x, y + 40, 14, { dir: -90, speed: 760, spread: 80, size: 8 });
    shnDust(x, 10, 1.4);
    bloodSpray(x, y, Math.max(3, Math.round(dmg / 12)), dir, 420, 160);
    Kairos.wave(x, y, { amp: 16, r: 300, life: 0.3 });
    Camera.shake(9, 0.28);
  },
  shnDisc: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 36 + big * 10, spikes: 8 });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 70, w: 5, color: '217,164,65', life: 0.24 });
    shnBurst(x, y, 4, { dir: dir > 0 ? -20 : 200, speed: 400, size: 5, k3: false });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 14)), dir, 400, 100);
  },
  shnShards: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 40 + big * 10, spikes: 9 });
    shnBurst(x, y, 9, { dir: dir > 0 ? 0 : 180, speed: 600, spread: 90, size: 6 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 10)), dir, 480, 90);
  },
  shnSpikeHit: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 40 + big * 12, spikes: 9 });
    shnBurst(x, -10, 8, { dir: -90, speed: 600, spread: 60, size: 6 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 12)), dir, 420, 140);
  },
  shnPlateHit: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 36 + big * 12, spikes: 7 });
    if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('shnPlate', x, y, 2 + big, { dir: dir > 0 ? -30 : 210, spread: 120, speed: 420, size: 8, life: 1.4, colors: SHN_COLORS, z: 20, vz: 60 });
    Effects.spawn('ring', { p: [x, y], r0: 6, r1: 64, w: 4, color: '217,164,65', life: 0.22 });
    bloodSpray(x, y, Math.max(1, Math.round(dmg / 14)), dir, 380, 100);
  },
  shnDragonHit: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 52 + big * 14, spikes: 11 });
    shnBurst(x, y, 8, { dir: -90, speed: 560, size: 6 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 10)), dir, 520, 140);
    Kairos.wave(x, y, { amp: 12, r: 240, life: 0.26 });
  },
  shnSealHit: (x, y, dir, big, dmg) => {
    Effects.spawn('shnSealMark', { p: [x, y], r: 30, life: 0.5 });
    Effects.spawn('shnStar', { p: [x, y], size: 40 + big * 10, spikes: 8 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 12)), dir, 420, 100);
  },
  // o jade que ressoou no pilar: maior, com o anel de ouro
  shnResHit: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 62 + big * 12, spikes: 12 });
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 120, w: 6, color: '246,217,135', life: 0.3 });
    shnBurst(x, y, 10, { dir: dir > 0 ? 0 : 180, speed: 640, spread: 100, size: 7 });
    bloodSpray(x, y, Math.max(2, Math.round(dmg / 10)), dir, 520, 100);
    Kairos.wave(x, y, { amp: 14, r: 280, life: 0.3 });
    Camera.shake(8, 0.24);
  },
  // fim de combo: quadro de impacto em tinta verde-escura e papel de jade, lascas para todo lado
  shnHuge: (x, y, dir, big, dmg) => {
    Kairos.impactFrame(3, { ink: SHN_INK_RGB, paper: SHN_PAPER_RGB });
    Kairos.grade({ sat: 0.86, tint: [0.92, 1.06, 0.98], contrast: 1.1 }, 0.5, 0.7);
    Effects.spawn('shnStar', { p: [x, y], size: 118, spikes: 13 });
    Effects.spawn('shnArc', { p: [x - dir * 40, y], r: 150, w: 28, face: dir, a0: -90, a1: 90, life: 0.3 });
    Effects.spawn('ring', { p: [x, y], r0: 16, r1: 220, w: 7, color: '13,27,21', life: 0.32 });
    bloodSpray(x, y, Math.max(4, Math.round(dmg / 9)), dir, 580, 160);
    shnBurst(x, y, 22, { dir: dir > 0 ? -20 : 200, speed: 760, spread: 160, size: 8 });
    Kairos.wave(x, y, { amp: 22, r: 360, life: 0.4 });
    Camera.shake(12, 0.34);
  },
  shnXFinal: (x, y, dir, big, dmg) => {
    Effects.spawn('shnStar', { p: [x, y], size: 170, spikes: 15 });
    Effects.spawn('ring', { p: [x, y], r0: 20, r1: 420, w: 10, color: '134,203,160', life: 0.5 });
    shnBurst(x, y, 40, { dir: -90, speed: 980, spread: 360, size: 9 });
    bloodSpray(x, y, Math.max(6, Math.round(dmg / 10)), dir, 700, 220);
    Kairos.wave(x, y, { amp: 45, r: 720, life: 0.6 });
    Camera.shake(22, 0.5);
  },
});
FXD.shnSealMark = {
  life: 0.5,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = 1 - k * k;
    shnSeal(ctx, x, y, e.r * (0.7 + 0.5 * Ease.o(Math.min(1, k * 3))), 0, '玉');
  },
};
// o selo de jade: quadrado de borda grossa com o ideograma em vermelho (carimbo)
function shnSeal(ctx, x, y, r, rot, ch) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = SHN_PAL.ink; ctx.fillRect(-r - 3, -r - 3, r * 2 + 6, r * 2 + 6);
  ctx.fillStyle = '#c0242e'; ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.strokeStyle = '#f4e7d0'; ctx.lineWidth = Math.max(1.4, r * 0.1); ctx.strokeRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
  ctx.fillStyle = '#f4e7d0'; ctx.font = `700 ${Math.round(r * 1.3)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch, 0, r * 0.06);
  ctx.restore();
}

// ---------- projéteis ----------
// o pilar: aviso no chão, erupção, de pé (racha, soa, fica translúcido onde ShenHuan passa) e afunda no fim
PROJ.shnPillar.draw = (ctx, P, x, y, G) => {
  const M = G.M, A = M.fighters[P.owner], warn = P.o.warn;
  // morto (estilhaçado, absorvido pela gaiola do supremo): durante a cinemática a lista de projéteis não é limpa
  if (P.dead || P.t <= warn) return;     // o aviso é a rachadura (efeito no chão)
  let h = shnPillarH(P);
  const sink = P.life - P.t < 18 ? (P.life - P.t) / 18 : 1;
  h *= Ease.o(sink);
  const ring = clamp(1 - (M.frame - P.o.ring) / 34, 0, 1);
  const o = { face: sgn(P.x - A.x) || A.face, t: G.frame, seed: P.id * 7 + 3, cracks: (PROJ.shnPillar.wallHp || 3) - P.hp, ring, lit: ring > 0 ? ring : (A.shnJade >= 100 ? 0.5 : 0) };
  // ShenHuan dentro do pilar: o jade fica translúcido em volta dele (o resto continua opaco)
  const V = G.views && G.views[P.owner], S = V && V.S;
  const inside = S && Math.abs(S.hip[0] - P.x) < SHN_PILLAR_W / 2 + 40 && S.hip[1] > -h - 40;
  if (!inside) { shnCong(ctx, P.x, h, o); return; }
  const cx = S.hip[0], cy = (S.hip[1] + S.head[1]) / 2, rx = 46, ry = 108;
  ctx.save();
  ctx.beginPath(); ctx.rect(P.x - 200, -h - 200, 400, h + 220); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.clip('evenodd');
  shnCong(ctx, P.x, h, o);
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.clip();
  ctx.globalAlpha *= 0.32; shnCong(ctx, P.x, h, o);
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(220,255,230,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.restore();
  void y;
};
// a meia-lua: o arco convexo para a frente, rastro de três sombras; ressoada, maior e com borda de ouro
PROJ.shnCrescent.draw = (ctx, P, x, y) => {
  const f = sgn(P.vx) || P.face, res = !!P.o.res, r = res ? 70 : 56;
  for (let i = 3; i >= 1; i--) shnMoon(ctx, x - P.vx * DT * i * 1.6, y, r, f > 0 ? 0 : Math.PI, res ? 22 : 17, 0.22 * (4 - i), res);
  shnMoon(ctx, x, y, r, f > 0 ? 0 : Math.PI, res ? 22 : 17, 1, res);
};
PROJ.shnDisc.draw = (ctx, P, x, y, G) => {
  const res = !!P.o.res, spin = G.frame * 0.55 + P.id;
  // o rastro: dois discos fantasmas atrás
  for (let i = 2; i >= 1; i--) shnBiSpin(ctx, x - P.vx * DT * i * 1.4, y - P.vy * DT * i * 1.4, res ? 34 : 26, spin - i * 0.4, res, 0.25 * (3 - i));
  shnBiSpin(ctx, x, y, res ? 34 : 26, spin, res);
};
// o leque de lascas: dezenas de lascas que abrem do pilar na direção dele
PROJ.shnShardFan.draw = (ctx, P, x, y, G) => {
  const rr = rng(P.id * 31 + 1), L = Math.abs(P.x - P.x0) + 60;
  for (let i = 0; i < 26; i++) {
    const u = rr(), sp = (rr() - 0.5) * (40 + L * 0.5), px = P.x0 + P.face * L * (0.15 + u * 0.85), py = -90 + sp * u;
    shnChip(ctx, px, py, 4 + rr() * 6, rr() * TAU + G.frame * 0.3, SHN_CHIP_TONES[(rr() * 5) | 0], rr);
  }
};
PROJ.shnSpikeBurst.draw = (ctx, P) => {
  const k = P.t / P.life, rr = rng(P.id * 5 + 2), up = k < 0.3 ? Ease.back(k / 0.3) : 1 - Ease.i2((k - 0.3) / 0.7);
  for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; shnSpike(ctx, P.x + u * 150 + (rr() - 0.5) * 10, (70 + (0.5 - Math.abs(u)) * 120) * up, 11, u * 30, SHN_CHIP_TONES[1 + ((rr() * 3) | 0)]); }
};
PROJ.shnRoots.draw = (ctx, P) => {
  const rr = rng(P.id), n = Math.max(1, Math.floor(Math.abs(P.x - P.x0) / 36) + 1);
  for (let i = 0; i < n; i++) {
    const x = P.x0 + P.face * i * 36 + (rr() - 0.5) * 8, age = (n - 1 - i) * 1.8, up = Math.min(1, age / 4 + 0.3) * (P.t > P.life - 8 ? (P.life - P.t) / 8 : 1);
    shnSpike(ctx, x, (52 + rr() * 50 + Math.min(30, i * 4)) * up, 10 + rr() * 5, P.face * (8 + rr() * 16), SHN_CHIP_TONES[1 + ((rr() * 3) | 0)]);
  }
};
PROJ.shnPlate.draw = (ctx, P, x, y, G) => {
  const rot = G.frame * 0.4 + P.o.i;
  for (let i = 2; i >= 1; i--) { ctx.save(); ctx.globalAlpha = 0.25 * (3 - i); shnFlyPlate(ctx, x - P.vx * DT * i * 1.5, y - P.vy * DT * i * 1.5, 11, rot - i * 0.3); ctx.restore(); }
  shnFlyPlate(ctx, x, y, 12, rot);
};
PROJ.shnLandSpikes.draw = (ctx, P) => {
  const k = P.t / P.life, r = 54 + P.t * 13, rr = rng(P.id);
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.6) / 5, xx = P.x + P.face * r * u;
    shnSpike(ctx, xx, (60 - u * 26) * (1 - k * 0.7) * Math.min(1, P.t / 3 + 0.3), 9, P.face * 10, SHN_CHIP_TONES[1 + ((rr() * 3) | 0)]);
  }
};
// a parede do pilar rachando (golpe ou projétil do oponente)
PROJ.shnPillar.wallFx = (e, G) => {
  shnBurst(e.px, -90, 8, { dir: -90, spread: 200, speed: 420, size: 6 });
  Effects.spawn('shnStar', { p: [e.px, -100], size: 40, spikes: 8 });
  Sound.sfx('shnPillarCrack', 0.9);
  Camera.shake(4, 0.18);
  void G;
};

// o dragão (cabeça, corpo, patas, o C do combo e a hélice do anti-aéreo) fica em fx/shen-dragon.js

// ---------- golpes ----------
const shnView = F => (typeof G !== 'undefined' && G.views ? G.views[F.slot] : null);
function shnArcAt(F, view, a0, a1, r, w, dy = -110, dx = 40, life = 0.2) {
  const S = view.S;
  Effects.spawn('shnArc', { p: [S.hip[0] + F.face * dx, S.hip[1] + dy + 76], r, w, face: F.face, a0, a1, life });
}
Object.assign(FXP.moves, {
  // a cada quadro: jade cheio solta faíscas verdes do disco; a rachadura de aviso de cada pilar novo
  'frame.shen'(F, view) {
    if (!view || !view.S) return;
    shnSceneFrame(F, view);
    if (F.shnJade >= 100 && view.t % 7 === 0) {
      const S = view.S, c = shnAt(S, shnFrame(S), S.R.torso * 0.52, -S.R.tw * 0.12);
      Particles.spawn(PT.SPARK, c[0], c[1], (Math.random() - 0.5) * 80, -80 - Math.random() * 60, { life: 0.5, size: 2.6, drag: 1.6, grav: -120, rgb: [170, 255, 195] });
    }
  },
  shnSlash(F, view) { shnArcAt(F, view, -60, 50, 120, 16); },
  shnButtArc(F, view) { shnArcAt(F, view, 80, -40, 90, 10, -100, 30); },
  shnGather(F, view) {
    const S = view.S, A = shnAxis(S), p = A ? A.P(A.L - 40 * A.s) : S.hF;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; Particles.spawn(PT.SPARK, p[0] + Math.cos(a) * 60, p[1] + Math.sin(a) * 60, -Math.cos(a) * 280, -Math.sin(a) * 280, { life: 0.22, size: 3.2, drag: 2, rgb: [170, 255, 195] }); }
  },
  shnThrustFx(F, view) { Effects.spawn('speedlines', { dir: -F.face, life: 0.2, alpha: 0.3 }); shnBurst(view.S.hF[0] + F.face * 60, view.S.hF[1], 3, { dir: F.face > 0 ? 0 : 180, speed: 300, spread: 40, size: 4, k3: false }); },
  shnChopFx(F, view) { shnArcAt(F, view, -100, 70, 160, 26, -120, 50, 0.24); shnDust(view.S.hip[0] + F.face * 150, 8, 1.2); Camera.shake(5, 0.2); },
  shnLungeFx(F, view) { Effects.spawn('speedlines', { dir: -F.face, life: 0.28, alpha: 0.4 }); shnDust(view.S.fB[0], 6); },
  shnMoonRise(F, view) { shnArcAt(F, view, 80, -110, 130, 22, -100, 50, 0.24); },
  shnFootArc(F, view) { Effects.spawn('slash', { p: [view.S.hip[0] + F.face * 30, view.S.hip[1] - 20], r: 70, face: F.face, a0: 50, a1: -40, color: '214,246,222', life: 0.12 }); },
  shnSweepFx(F, view) { Particles.burst(PT.DUST, view.S.fF[0], -4, 7, { dir: F.face > 0 ? 0 : 180, spread: 40, speed: 280, size: 13, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3, rgb: [214, 214, 200] }); },
  shnStepFx(F, view) { Particles.burst(PT.DUST, view.S.fB[0], -4, 6, { dir: F.face > 0 ? 180 : 0, spread: 40, speed: 260, size: 12, life: 0.4, alpha: 0.28, grow: 1.5, drag: 3.5, rgb: [214, 214, 200] }); },
  shnRiseArc(F, view) { shnArcAt(F, view, 70, -100, 110, 16, -110, 40); },
  shnLowArc(F, view) { shnArcAt(F, view, -20, 40, 120, 14, -40, 40); },
  shnRootsFx(F, view) { shnDust(F.x + F.face * 80, 10, 1.3); Effects.spawn('shnCrack', { x: F.x + F.face * 80, w: 120, life: 0.6 }); Camera.shake(6, 0.2); void view; },
  shnSpinFx(F, view) { Effects.spawn('shnArc', { p: [view.S.hip[0], view.S.hip[1] - 30], r: 150, w: 24, face: F.face, a0: -190, a1: 10, life: 0.3 }); },
  shnPoleFx(F, view) { shnDust(view.S.butt ? view.S.butt[0] : F.x, 6); },
  shnCrescentFx(F, view) { shnArcAt(F, view, -90, 90, 120, 18, -110, 60, 0.18); },
  shnDiscGather(F, view) {
    const S = view.S, c = shnAt(S, shnFrame(S), S.R.torso * 0.52, -S.R.tw * 0.12);
    Effects.spawn('ring', { p: c, r0: 30, r1: 6, w: 4, color: '150,235,170', life: 0.25 });
  },
  shnDiscFx(F, view) { Effects.spawn('ring', { p: view.S.hB.slice(), r0: 6, r1: 60, w: 4, color: '217,164,65', life: 0.2 }); },
  shnStampFx(F, view) { const p = view.S.butt || [F.x + F.face * 40, 0]; shnDust(p[0], 12, 1.4); Effects.spawn('shnRing', { x: p[0], r1: 160, w: 7 }); Kairos.wave(p[0], -10, { amp: 12, r: 260, life: 0.3 }); Camera.shake(7, 0.24); },
  shnDragonRise(F) { Effects.spawn('shnDragonRiseBack', { slot: F.slot, life: 0.7 }); Effects.spawn('shnDragonRise', { slot: F.slot, life: 0.7 }); Kairos.light(F.x, -140, [140, 240, 170], 320, 0.5, 0.6); },
  shnShatterGather(F, view) {
    const S = view.S;
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; Particles.spawn(PT.SPARK, S.hB[0] + Math.cos(a) * 70, S.hB[1] + Math.sin(a) * 70, -Math.cos(a) * 320, -Math.sin(a) * 320, { life: 0.22, size: 3.4, drag: 2, rgb: [170, 255, 195] }); }
  },
  shnPlatesFx(F, view) { Effects.spawn('ring', { p: view.S.hB.slice(), r0: 6, r1: 70, w: 4, color: '150,235,170', life: 0.22 }); },
  shnPlungeLand(F) { Effects.spawn('shnRing', { x: F.x, r1: 200, w: 8 }); shnDust(F.x, 12, 1.4); Kairos.wave(F.x, -20, { amp: 14, r: 280, life: 0.3 }); Camera.shake(9, 0.3); },
  shnDiveFx(F, view) { Effects.spawn('speedlines', { dir: -F.face, life: 0.3, alpha: 0.35 }); void view; },
  shnGeneralLand(F) { Effects.spawn('shnRing', { x: F.x, r1: 230, w: 9 }); Effects.spawn('shnCrack', { x: F.x, w: 150, life: 0.7 }); shnDust(F.x, 14, 1.5); Camera.shake(10, 0.3); },
  shnXGlow(F, view) { Effects.spawn('charge', { follow: () => view.S.hF, life: 0.6, r: 170, n: 26, color: '150,235,170' }); Kairos.grade({ sat: 0.75, tint: [0.88, 1.06, 0.96], contrast: 1.12 }, 0.8, 0.6); },
  shnXStampFx(F, view) { const p = view.S.butt || [F.x, 0]; Effects.spawn('shnRing', { x: p[0], r1: 320, w: 10 }); Effects.spawn('shnCrack', { x: p[0] + F.face * 120, w: 240, life: 0.8 }); shnDust(p[0], 18, 1.6); Kairos.wave(p[0], -10, { amp: 22, r: 420, life: 0.4 }); Camera.shake(12, 0.34); },
  shnHookFx(F, view) { shnArcAt(F, view, 30, 160, 140, 14, -100, 60, 0.2); },
  shnVaultLand(F) { shnDust(F.x, 8); },
});

// ---------- eventos da simulação ----------
Object.assign(FXP.events, {
  shnJadeSpend(e, G) {
    const v = G.views[e.slot], S = v && v.S;
    if (!S) return;
    const c = shnAt(S, shnFrame(S), S.R.torso * 0.52, -S.R.tw * 0.12);
    Effects.spawn('ring', { p: c, r0: 8, r1: 54, w: 4, color: '150,235,170', life: 0.24 });
    Effects.spawn('shnTag', { p: [S.hip[0], S.head[1] - 60], text: `−${Math.round(e.n)} JADE`, color: '#c9f5d2', size: 18, life: 0.6 });
  },
  shnJadeFull(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('shnTag', { p: [F.x, F.y - 236], text: 'JADE CHEIO', color: '#c9f5d2', size: 26, life: 0.9 });
    Sound.sfx('shnStoneChime', 0.7);
  },
  shnDeny(e, G) {
    const F = G.M.fighters[e.slot];
    Effects.spawn('shnTag', { p: [F.x, F.y - 236], text: `FALTA JADE (${e.have}/${e.need})`, color: '#ffb36a', size: 26 });
    Sound.sfx('shnDeny', 0.9);
  },
  shnAbsorb(e, G) {
    const v = G.views[e.slot], S = v && v.S;
    if (!S) return;
    const c = shnAt(S, shnFrame(S), S.R.torso * 0.52, -S.R.tw * 0.12);
    Effects.spawn('ring', { p: c, r0: 40, r1: 8, w: 4, color: '150,235,170', life: 0.22 });
  },
  shnPillarMark(e) { Effects.spawn('shnCrack', { x: e.px, w: 100, life: e.warn / 60 + 0.25 }); Sound.sfx('shnPillarWarn', 0.7); },
  shnPillarRise(e) {
    shnDust(e.px, 14, 1.6);
    shnBurst(e.px, -20, 10, { dir: -90, speed: 620, spread: 80, size: 7, kind: 'rock' });
    Effects.spawn('shnRing', { x: e.px, r1: 150, w: 7 });
    Kairos.wave(e.px, -60, { amp: 14, r: 280, life: 0.3 });
    Camera.shake(8, 0.26);
    Sound.sfx('shnPillarRise', 1);
  },
  shnPillarSink(e) { shnDust(e.px, 10, 1); Sound.sfx('shnPillarSink', 0.6); },
  // o jade passou pelo pilar: o pilar soa como pedra de sino
  shnResonate(e) {
    Effects.spawn('shnTag', { p: [e.px, -230], text: '共鳴 RESSOA', color: '#f6d987', size: 24, life: 0.7 });
    Kairos.light(e.px, -100, [150, 240, 175], 300, 0.4, 0.7);
    Kairos.wave(e.px, -100, { amp: 10, r: 260, life: 0.3 });
    Sound.sfx('shnStoneChime', 1);
  },
  shnShatter(e) {
    Effects.spawn('shnStar', { p: [e.px, -90], size: 110, spikes: 12 });
    shnBurst(e.px, -90, 28, { dir: e.dir > 0 ? 0 : 180, speed: 900, spread: 120, size: 9 });
    if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('shnPlate', e.px, -110, 6, { dir: -90, spread: 200, speed: 700, size: 10, life: 2, colors: SHN_COLORS, z: 60, vz: 200 });
    Effects.spawn('shnTag', { p: [e.px, -250], text: '玉碎', color: '#c9f5d2', size: 34, life: 0.7 });
    Kairos.wave(e.px, -90, { amp: 20, r: 340, life: 0.34 });
    Kairos.chroma(0.4, 0.2);
    Camera.shake(10, 0.3);
    Sound.sfx('shnShatter', 1);
  },
  shnSpikes(e) { Effects.spawn('shnCrack', { x: e.px, w: 110, life: 0.4 }); shnDust(e.px, 8, 1.2); },
  shnDiscTurn(e) { Effects.spawn('ring', { p: [e.px, e.py], r0: 6, r1: 50, w: 3, color: '217,164,65', life: 0.2 }); },
  shnDiscCatch(e) { Effects.spawn('ring', { p: [e.px, e.py], r0: 30, r1: 4, w: 4, color: '150,235,170', life: 0.2 }); Sound.sfx('shnDiscCatch', 0.7); },
  shnXAbsorb(e) { for (const x of e.xs) { shnBurst(x, -100, 16, { dir: -90, spread: 120, speed: 500, size: 8 }); Effects.spawn('shnRing', { x, r1: 140, w: 7, gold: true }); } Sound.sfx('shnStoneChime', 1); },
});

// ---------- o que o present.js não manda para os eventos: o quique no pilar e o fim do pilar ----------
// o quique na face do pilar (wallBounce com wx): efeito no pilar, não na parede da arena (nem o cenário reage como parede)
function shnPresent(e, G) {
  if (e.type === 'wallBounce' && e.ptype === 'shnPillar') {
    const x = e.wx, y = e.y - 100;
    Effects.spawn('shnStar', { p: [x, y], size: 80, spikes: 11 });
    shnBurst(x, y, 16, { dir: e.side > 0 ? 180 : 0, spread: 100, speed: 620, size: 8 });
    Kairos.wave(x, y, { amp: 20, r: 340 });
    Kairos.shot('bump', { dir: e.side });
    Sound.sfx('H', 0.9); Sound.sfx('shnStoneCrack', 0.9);
    Camera.shake(14, 0.35);
    return true;
  }
  if (e.type === 'projEnd' && e.ptype === 'shnPillar') {
    const x = e.px;
    if (e.why === 'break' || e.why === 'replace' || e.why === 'absorb') {
      shnBurst(x, -90, e.why === 'break' ? 30 : 16, { dir: -90, spread: 220, speed: e.why === 'break' ? 760 : 480, size: 9 });
      if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('shnPlate', x, -110, e.why === 'break' ? 6 : 3, { dir: -90, spread: 200, speed: 620, size: 10, life: 2, colors: SHN_COLORS, z: 60, vz: 160 });
      shnDust(x, 12, 1.3);
      if (e.why === 'break') { Effects.spawn('shnTag', { p: [x, -250], text: 'O PILAR ESTILHAÇA', color: '#c9f5d2', size: 24, life: 0.7 }); Sound.sfx('shnShatter', 0.9); Camera.shake(8, 0.26); }
    } else if (e.why === 'life') shnDust(x, 8, 0.9);
  }
  return false;
}
if (typeof Present !== 'undefined') {
  const shnBaseHandle = Present.handle;
  Present.handle = function (e, G) {
    if (shnPresent(e, G)) { HUD.onEvent(e, G.M); return; }
    shnBaseHandle.call(this, e, G);
  };
}
