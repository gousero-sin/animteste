// Samra: a DUNA na tela, a onda, os impactos e os eventos da areia.
//  - A duna que se vê é um autômato celular de areia que cai (grade de 400 × 48 células de 5 × 4 u, uma por lutadora): cada
//    grão solto desce uma célula, ou escorrega para a diagonal livre do lado mais baixo, ou assenta. O leito persegue a
//    altura da simulação (F.smrS.h): onde a simulação sobe, os grãos que chegam assentam; onde desce, o leito solta grãos
//    que escorrem encosta abaixo. A vista só lê o estado; nunca escreve nele.
//  - O desenho por cima do leito: crista de luz, face de sombra própria do lado de sotavento, marolas do vento, granulado e
//    o fio de areia que o vento arranca da crista. Uma faixa baixa passa na frente dos lutadores (no máximo 20 u: canela).
//  - AVISO: se uma pisada já derruba a encosta, a crista racha e escorre grão daquele lado; cantando, a duna treme e setas
//    de areia correm encosta abaixo no sentido da queda (forma e movimento, além da cor e do som).
'use strict';

const smrK4 = () => typeof Kairos !== 'undefined';
const SMR_DUST = [214, 178, 122], SMR_SAND_RGB = '240,210,150', SMR_TURQ_RGB = '116,192,180';
const SMR_CX = 400, SMR_CY = 48, SMR_CW = 5, SMR_CH = 4, SMR_GMAX = 460;
const SMR_PALS = [
  { hi: '#ffedb4', mid: '#eeb25a', deep: '#b5662c', shade: 'rgba(120,48,28,0.72)', line: '#38160e', grain: ['#fff3cf', '#f0cd8c', '#a8743a'] },
  { hi: '#f6c7a0', mid: '#cf7f55', deep: '#8c4429', shade: 'rgba(84,28,22,0.6)', line: '#33130f', grain: ['#ffe0c4', '#e69a70', '#7a3522'] },
];
if (smrK4()) Kairos.defineKind('smrClod', T => new T.DodecahedronGeometry(1, 0));

// ---------- o autômato ----------
class SmrDuneView {
  constructor(slot) {
    this.slot = slot; this.t = 0; this.n = 0; this.seed = 97 + slot * 31; this.arm = [0, 0]; this.sing = 0; this.pal = SMR_PALS[0]; this.max = 0; this.round = -1; this.crest = 0;
    this.bed = new Float32Array(SMR_CX); this.tgt = new Float32Array(SMR_CX); this.occ = new Uint8Array(SMR_CX * SMR_CY);
    this.gx = new Int16Array(SMR_GMAX); this.gy = new Int16Array(SMR_GMAX); this.gr = new Uint8Array(SMR_GMAX); this.gl = new Int16Array(SMR_GMAX); this.gw = new Int8Array(SMR_GMAX); this.gc = new Uint8Array(SMR_GMAX);
  }
  rnd() { this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff; return this.seed / 0x7fffffff; }
  // solta um grão na célula (i, linha); wind ≠ 0: vai carregado pelo vento
  grain(i, row, wind = 0) {
    if (i < 1 || i >= SMR_CX - 1 || row < 0 || row >= SMR_CY || this.occ[row * SMR_CX + i] || this.n >= SMR_GMAX) return;
    const k = this.n++; this.gx[k] = i; this.gy[k] = row; this.gr[k] = 0; this.gl[k] = 90; this.gw[k] = wind; this.gc[k] = Math.floor(this.rnd() * 3); this.occ[row * SMR_CX + i] = 1;
  }
  drop(k) {
    this.occ[this.gy[k] * SMR_CX + this.gx[k]] = 0; const z = --this.n;
    if (k !== z) { this.gx[k] = this.gx[z]; this.gy[k] = this.gy[z]; this.gr[k] = this.gr[z]; this.gl[k] = this.gl[z]; this.gw[k] = this.gw[z]; this.gc[k] = this.gc[z]; }
  }
  // despeja n grãos do alto em volta de x (um jorro)
  rain(x, n, top, wide) { const c = Math.floor((x + 1000) / SMR_CW); for (let i = 0; i < n; i++) this.grain(c + Math.round((this.rnd() - 0.5) * wide / SMR_CW), clamp(Math.floor((top + this.rnd() * 30) / SMR_CH), 0, SMR_CY - 1)); }
  row(i) { return Math.floor(this.bed[i] / SMR_CH); }
  step(S, round, foe) {
    this.t++;
    if (round !== this.round) { this.round = round; this.bed.fill(0); this.occ.fill(0); this.n = 0; this.arm = [0, 0]; }
    this.pal = SMR_PALS[foe && foe.char === 'samra' && this.slot === 1 ? 1 : 0];
    // o alvo: a altura da simulação entre os centros das colunas
    let top = 0;
    for (let i = 0; i < SMR_CX; i++) {
      const c = (i + 0.5) / 5 - 0.5, a = Math.max(0, Math.floor(c)), b = Math.min(SMR_N - 1, a + 1), u = clamp(c - a, 0, 1);
      this.tgt[i] = lerp(S.h[a], S.h[b], u) * SMR_U;
      const d = this.tgt[i] - this.bed[i];
      if (d > 0.05) this.bed[i] += Math.min(d, 0.9 + d * 0.14);
      else if (d < -0.05) {
        if (d < -1.2 && (i + this.t) % 3 === 0) this.grain(i, Math.min(SMR_CY - 1, this.row(i) + 1));
        this.bed[i] += Math.max(d, -0.9 - Math.abs(d) * 0.16);
      }
      if (this.bed[i] > top) { top = this.bed[i]; this.crest = i; }
    }
    this.max = top; this.sing = S.sing > 0 ? 1 - S.sing / SMR_SING : 0;
    this.sR = S.sR; this.sL = S.sL;
    if (this.t % 8 === 0) this.predict(S);
    this.trickle(top, S);
    this.automaton(); this.automaton();
  }
  // uma pisada agora derrubaria a encosta? (mesma conta que ela faz ao pisar)
  predict(S) {
    const k = clamp(Math.round((this.crest + 0.5) / 5 - 0.5), 0, SMR_N - 1), on = this.max >= 24 && S.sk >= 12;
    for (let d = 0; d < 2; d++) { const w = on && smrAiFall(S, k, d ? -1 : 1) >= SMR_AVAL ? 1 : 0; this.arm[d] += (w - this.arm[d]) * 0.5; }
  }
  trickle(top, S) {
    if (top < 6) return;
    const c = this.crest, r = this.row(c) + 1;
    // o vento arranca um fio da crista
    if (this.t % 4 === 0) this.grain(c - 1 - (this.t >> 2) % 3, r + 1, -1);
    // encosta armada: escorre grão daquele lado, sem parar
    for (let d = 0; d < 2; d++) if (this.arm[d] > 0.4 && this.t % 3 === d) { const i = c + (d ? -1 : 1) * (1 + Math.floor(this.rnd() * 5)); if (i > 0 && i < SMR_CX) this.grain(i, this.row(i) + 1); }
    if (S.sing > 0) for (let k = 0; k < 4; k++) { const dir = S.sR >= SMR_AVAL && (S.sL < SMR_AVAL || k % 2) ? 1 : -1, i = c + dir * Math.floor(this.rnd() * 14); if (i > 0 && i < SMR_CX) this.grain(i, this.row(i) + 1 + (k & 1)); }
  }
  // uma varredura: cai, ou escorrega para a diagonal livre do lado mais baixo, ou assenta
  automaton() {
    const occ = this.occ, W = SMR_CX;
    for (let k = this.n - 1; k >= 0; k--) {
      let x = this.gx[k], y = this.gy[k];
      if (--this.gl[k] <= 0) { this.drop(k); continue; }
      const free = (i, r) => i > 0 && i < W - 1 && r >= 0 && r >= this.row(i) && !occ[r * W + i];
      let nx = x, ny = y;
      if (this.gw[k] && this.gl[k] > 40) { if (free(x + this.gw[k], y)) nx = x + this.gw[k]; if ((this.gl[k] & 3) === 0 && free(nx, y - 1)) ny = y - 1; }
      else if (free(x, y - 1)) ny = y - 1;
      else {
        const d = this.bed[Math.min(W - 1, x + 1)] < this.bed[Math.max(0, x - 1)] ? 1 : -1;
        if (free(x + d, y - 1)) { nx = x + d; ny = y - 1; } else if (free(x - d, y - 1)) { nx = x - d; ny = y - 1; }
        else if (y > 0 && free(x + d, y) && this.bed[clamp(x + d * 2, 0, W - 1)] < this.bed[x] - 1) nx = x + d;
      }
      if (nx === x && ny === y) { if (++this.gr[k] > 5) this.drop(k); continue; }
      occ[y * W + x] = 0; occ[ny * W + nx] = 1; this.gx[k] = nx; this.gy[k] = ny; this.gr[k] = 0;
    }
  }
  // os trechos contínuos de areia, em pontos de 10 u
  spans() {
    const out = []; let a = -1;
    for (let i = 0; i <= SMR_CX; i++) {
      const on = i < SMR_CX && this.bed[i] > 0.9;
      if (on && a < 0) a = i;
      if (!on && a >= 0) { if (i - a > 3) out.push([a, i - 1]); a = -1; }
    }
    return out;
  }
}
const SMR_VIEWS = [null, null];
const smrCellX = i => -1000 + (i + 0.5) * SMR_CW;

// ---------- o granulado, assado uma vez ----------
let SMR_TEX = null;
function smrTexture() {
  if (SMR_TEX || typeof document === 'undefined') return SMR_TEX;
  const c = document.createElement('canvas'); c.width = 160; c.height = 96;
  const x = c.getContext('2d'); if (!x || !x.fillRect) return null;
  const r = rng(4242);
  for (let i = 0; i < 620; i++) { x.fillStyle = i % 5 < 2 ? `rgba(255,240,196,${0.25 + r() * 0.4})` : `rgba(96,40,18,${0.2 + r() * 0.32})`; x.fillRect(r() * 160, r() * 96, 1 + r() * 1.4, 1 + r() * 0.8); }
  SMR_TEX = c; return c;
}

// ---------- o desenho da duna ----------
function smrDunePts(V, a, b, f) { const o = []; for (let i = a; i < b; i += 2) o.push(f(i)); o.push(f(b)); return o; }
function smrDuneBack(ctx, V) {
  const P = V.pal, tex = smrTexture(), t = V.t;
  for (const [a, b] of V.spans()) {
    let m = a; for (let i = a; i <= b; i++) if (V.bed[i] > V.bed[m]) m = i;
    const H = V.bed[m], shake = V.sing > 0 ? 1.4 + V.sing * 2.2 : 0;
    // a superfície desenhada: a média de 7 células arredonda a crista, e uma ondulação curta tira a reta de régua
    const soft = i => { let v = 0; for (let k = -3; k <= 3; k++) v += V.bed[clamp(i + k, a, b)]; v /= 7; return Math.max(0.5, v + (Math.sin(i * 0.23 + 1.3) * 1.1 + Math.sin(i * 0.61) * 0.5) * Math.min(1, v / 14) - Math.min(v, H - v) * 0.1); };
    const surf = i => [smrCellX(i) + (shake ? Math.sin(t * 1.9 + i * 0.7) * shake * 0.5 : 0), -soft(i) - (shake ? Math.abs(Math.sin(t * 2.3 + i * 0.5)) * shake * V.bed[i] / H : 0)];
    const pts = smrDunePts(V, a, b, surf), x0 = smrCellX(a) - 16, x1 = smrCellX(b) + 16, xm = smrCellX(m);
    const body = [[x0, 5], [smrCellX(a) - 6, -0.5]].concat(pts, [[smrCellX(b) + 6, -0.5], [x1, 5]]);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    poly(ctx, body); ctx.closePath();
    const g = ctx.createLinearGradient(0, -Math.max(14, H), 0, 3); g.addColorStop(0, P.hi); g.addColorStop(0.42, P.mid); g.addColorStop(1, P.deep);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    if (H > 7) {
      // a face de sombra: da crista desce uma linha em S até o pé, e dela para sotavento é sombra própria
      const lee = pts.filter(p => p[0] >= xm), foot = xm - H * 0.75;
      ctx.beginPath(); ctx.moveTo(xm, -H - 4); ctx.bezierCurveTo(xm + H * 0.5, -H * 0.62, xm - H * 0.5, -H * 0.4, foot, 4); ctx.lineTo(x1, 4); for (let i = lee.length - 1; i >= 0; i--) ctx.lineTo(lee[i][0], lee[i][1] - 2); ctx.closePath();
      ctx.fillStyle = P.shade; ctx.fill();
      ctx.strokeStyle = P.hi; ctx.lineWidth = 1.6; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(xm, -H); ctx.bezierCurveTo(xm + H * 0.5, -H * 0.62, xm - H * 0.5, -H * 0.4, foot, 4); ctx.stroke(); ctx.globalAlpha = 1;
    }
    // as marolas do vento, que andam devagar
    ctx.strokeStyle = 'rgba(120,70,30,0.4)'; ctx.lineWidth = 1.2;
    for (let q = 1; q < 5; q++) { const k = q * 0.19, l = []; for (let i = a; i <= b; i += 3) if (V.bed[i] > 9 + q * 3) l.push([smrCellX(i), -V.bed[i] * (1 - k) + Math.sin(i * 0.5 + q * 1.7 - t * 0.02) * 1.6]); else if (l.length > 2) break; else l.length = 0; if (l.length > 2) { poly(ctx, l); ctx.stroke(); } }
    if (tex) { ctx.fillStyle = ctx.createPattern(tex, 'repeat'); ctx.fillRect(x0, -H - 8, x1 - x0, H + 14); }
    ctx.restore();
    // a tinta da silhueta e a crista de luz
    ctx.strokeStyle = P.line; ctx.lineWidth = 4.2; poly(ctx, body.slice(1, -1)); ctx.stroke();
    const lit = pts.filter(p => p[0] <= xm + 4).map(p => [p[0], p[1] + 3]); if (lit.length > 1 && H > 5) { ctx.strokeStyle = P.hi; ctx.lineWidth = 2.2; poly(ctx, lit); ctx.stroke(); }
    if (m === V.crest) smrDuneWarn(ctx, V, a, b, m, H);
    ctx.restore();
  }
  smrDuneGrains(ctx, V);
}
// a rachadura da encosta armada e as setas de areia do canto
function smrDuneWarn(ctx, V, a, b, m, H) {
  const P = V.pal, t = V.t;
  for (let d = 0; d < 2; d++) {
    const dir = d ? -1 : 1, arm = V.arm[d], live = V.sing > 0 && (d ? V.sL : V.sR) >= SMR_AVAL;
    if (arm < 0.3 && !live) continue;
    const len = Math.min(26, (dir > 0 ? b - m : m - a));
    if (!live) {
      // rachaduras curtas e tortas logo abaixo da crista, só do lado que cairia
      ctx.globalAlpha = clamp(arm, 0, 1) * 0.9; ctx.strokeStyle = P.line;
      for (let q = 0; q < 3; q++) {
        const k = 2 + q * 4, i = clamp(m + dir * k, 0, SMR_CX - 1); if (k > len || V.bed[i] < 14) break;
        const x = smrCellX(i), y = -V.bed[i] + 7 + q * 1.5; ctx.lineWidth = 2.6 - q * 0.4;
        poly(ctx, [[x - dir * 9, y + (q % 2) * 5], [x - dir * 3, y + 3], [x + dir * 1, y + 1 + q], [x + dir * (6 + q * 2), y + 6]]); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // três setas que descem a encosta: baixas e lentas quando armada; altas, com contorno, quando canta
    const n = live ? 4 : 2;
    for (let q = 0; q < n; q++) {
      const u = (q / n + t * (live ? 0.055 : 0.014)) % 1, k = Math.round(2 + u * (len - 2)), i = clamp(m + dir * k, 0, SMR_CX - 1), j = clamp(i + dir * 3, 0, SMR_CX - 1);
      const x = smrCellX(i), y = -V.bed[i] - (live ? 17 : 9), an = Math.atan2(-(V.bed[j] - V.bed[i]), (j - i) * SMR_CW), s = live ? 13 : 7, al = Math.sin(Math.PI * u) * (live ? 1 : 0.75 * arm);
      ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(an);
      for (const [w, c] of [[live ? 9 : 5.4, P.line], [live ? 4.8 : 2.6, live ? '#fff3cf' : P.hi]]) { ctx.strokeStyle = c; ctx.lineWidth = w; poly(ctx, [[-s * 0.6, -s * 0.75], [s * 0.45, 0], [-s * 0.6, s * 0.75]]); ctx.stroke(); }
      ctx.restore();
    }
  }
}
function smrDuneGrains(ctx, V) {
  for (let c = 0; c < 3; c++) { ctx.fillStyle = V.pal.grain[c]; for (let k = 0; k < V.n; k++) if (V.gc[k] === c) { const x = -1000 + V.gx[k] * SMR_CW + (k * 7 % 5) * 0.5, y = -(V.gy[k] + 1) * SMR_CH; ctx.fillRect(x, y, 2.8, 2.8); } }
}
// a faixa da frente: baixa (até 20 u) e translúcida; os pés continuam à vista
function smrDuneFront(ctx, V) {
  const P = V.pal, f = i => [smrCellX(i), -Math.min(20, V.bed[i] * 0.4)];
  for (const [a, b] of V.spans()) {
    let hi = 0; for (let i = a; i <= b; i++) hi = Math.max(hi, V.bed[i]);
    if (hi < 10) continue;
    const pts = smrDunePts(V, a, b, f), top = Math.min(20, hi * 0.4);
    ctx.save(); poly(ctx, [[smrCellX(a), 7]].concat(pts, [[smrCellX(b), 7]])); ctx.closePath();
    const g = ctx.createLinearGradient(0, -top, 0, 3); g.addColorStop(0, P.mid); g.addColorStop(1, P.deep);
    ctx.globalAlpha = 0.66; ctx.fillStyle = g; ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = P.hi; ctx.lineWidth = 1.6; poly(ctx, pts); ctx.stroke(); ctx.restore();
  }
}
const smrDuneOf = (e, env) => { const F = env.M && env.M.fighters[e.slot]; return F && F.char === 'samra' && F.smrS ? SMR_VIEWS[e.slot] : null; };
FXD.smrDune = { layer: 'back', life: 1e9, draw(ctx, e, age, env) { const V = smrDuneOf(e, env); if (V && !(env.M.cine && env.M.cine.id === 'smrDeserto')) smrDuneBack(ctx, V); } };
FXD.smrDuneF = { layer: 'front', life: 1e9, draw(ctx, e, age, env) { const V = smrDuneOf(e, env); if (V && !(env.M.cine && env.M.cine.id === 'smrDeserto')) smrDuneFront(ctx, V); } };
// chamada uma vez por quadro de jogo: anda o autômato e garante os dois desenhos na lista
function smrDuneFrame(F) {
  if (!F.smrS || typeof G === 'undefined' || !G || !G.M || G.M.fighters[F.slot] !== F) return;
  const V = SMR_VIEWS[F.slot] || (SMR_VIEWS[F.slot] = new SmrDuneView(F.slot));
  V.step(F.smrS, G.M.round + ':' + (G.M.seed || 0), G.M.fighters[1 - F.slot]);
  for (const type of ['smrDune', 'smrDuneF']) if (!Effects.list.some(e => e.type === type && e.slot === F.slot)) { const e = Effects.spawn(type, { slot: F.slot }); if (e) { const i = Effects.list.indexOf(e); Effects.list.splice(i, 1); Effects.list.unshift(e); } }
}

// ---------- a onda ----------
PROJ.smrMestre.draw = () => {};
PROJ.smrOnda.draw = (ctx, P, x) => {
  const V = SMR_VIEWS[P.owner], C = V ? V.pal : SMR_PALS[0], d = P.face, k = clamp(Math.abs(P.x - P.smrX0) / 34, 0.25, 1), end = clamp(Math.abs(P.smrX1 - P.x) / 70, 0.25, 1), H = (42 + Math.min(18, P.smrN * 0.25)) * k * end, t = V ? V.t : 0, L = 92 + P.smrN * 0.6;
  if (H < 3) return;
  const px = P.x, q = (a, b) => [px + d * a, -b * H], r = rng((t * 13 + 5) | 0);
  void x;
  ctx.save(); ctx.lineJoin = 'round';
  const out = catmullPts([q(-L, 0), q(-L * 0.55, 0.34), q(-L * 0.2, 0.8), q(4, 1), q(30, 0.84), q(38, 0.52), q(24, 0.46), q(26, 0.2), q(48, 0)], 3);
  poly(ctx, out.concat([q(48, -0.06), q(-L, -0.06)])); ctx.closePath();
  const g = ctx.createLinearGradient(0, -H, 0, 2); g.addColorStop(0, C.hi); g.addColorStop(0.5, C.mid); g.addColorStop(1, C.deep); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 3.8; poly(ctx, out); ctx.stroke();
  ctx.strokeStyle = 'rgba(122,72,34,0.7)'; ctx.lineWidth = 2; for (const b of [0.3, 0.55]) { poly(ctx, catmullPts([q(-L * 0.6, b * 0.3), q(-L * 0.15, b), q(20, b * 1.05)], 3)); ctx.stroke(); }
  // a frente que se desfaz: torrões e grãos atirados
  for (let i = 0; i < 26; i++) { const a = 18 + r() * 52, b = r() * 1.25, s = 1.6 + r() * 3.4, p = q(a, b * (1 - (a - 18) / 90)); ctx.fillStyle = C.grain[i % 3]; if (i % 6 === 0) { const z = s + 2; ctx.fillStyle = C.mid; poly(ctx, [[p[0] - z, p[1] + z * 0.3], [p[0] - z * 0.4, p[1] - z], [p[0] + z * 0.8, p[1] - z * 0.6], [p[0] + z, p[1] + z * 0.5], [p[0], p[1] + z]]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.6; ctx.stroke(); } else ctx.fillRect(p[0], p[1], s, s); }
  ctx.restore();
};
