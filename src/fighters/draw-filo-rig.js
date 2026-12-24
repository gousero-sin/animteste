// Filó: aparelho físico (só apresentação; nada aqui toca a simulação).
//  - AS SEIS PATAS (andar procedural). Cada pata tem um APOIO travado no mundo. Quando o apoio se afasta do lugar ideal, a
//    pata dá um passo em arco até onde o lugar ideal VAI estar (previsão pela velocidade). A marcha é a dos insetos: dois
//    grupos de três (A = frente de cá, trás de cá e meio de lá; B = os outros), e um grupo só levanta com o outro inteiro
//    no chão. A cadeia é âncora (lombar) → joelho → tornozelo → alfinete, com três ossos de comprimento fixo (IK de dois
//    ossos mais a ponta orientada): se o apoio sai do alcance, a pata solta e pisa de novo; osso nenhum estica.
//  - MODOS: 'plant' (sustenta), 'strike' (o `pat` do golpe leva a ponta), 'air' (recolhe subindo, abre caindo), 'limp'
//    (mole: levou para o alto ou caiu), 'hang' (pendurada no fio). Em cima do fio, o chão das patas É a corda da simulação.
//  - CORPO: sobe um pouco a cada troca de grupo, inclina para o centro dos apoios e afunda no pouso (ex.dx, ex.dy; o gancho
//    `skel` do perfil de movimento aplica ao esqueleto).
//  - SAIA: pano verlet próprio de 7 × 4 pontos, com roda, limite de esticamento e a roda que abre com as coxas.
//  - O plantador de pés do motor fica desligado nela: os tamancos balançam, quem pisa são as patas.
'use strict';

const FIL_LA = 74, FIL_LB = 106, FIL_LC = 40, FIL_LMAX = FIL_LA + FIL_LB - 0.6;
//             frente  meio  trás | lá: frente  meio  trás (deslocamento do apoio, na direção do rosto)
const FIL_OFF = [126, 30, -118, 78, -24, -66];
const FIL_GROUP = [0, 1, 0, 1, 0, 1];
const FIL_TELE = 150, FIL_STILT = 92;
const FIL_LIMP = new Set(['juggle', 'ko', 'koDown', 'down', 'cineVictim', 'knockdown', 'airRecover']);
const FIL_SK_C = 7, FIL_SK_R = 4, FIL_SK_SEG = 12.5;

function filFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.66, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const filPt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
// de onde sai cada pata: o cubo de madeira na lombar (as da frente um pouco adiante)
const FIL_HUB = [[21, -5], [16, -9], [12, -14], [23, -3], [18, -8], [14, -13]];
const filHub = (S, fr, r) => filPt(S, fr, FIL_HUB[r][0], FIL_HUB[r][1]);

// a cadeia de uma pata: âncora, ponta e quanto o alfinete aponta (w: 0 = para baixo, 1 = na direção do alcance)
function filChain(a, tx, ty, w, side, floor = 1e9) {
  let dx = tx - a[0], dy = ty - a[1];
  const d = Math.hypot(dx, dy) || 1;
  dx = dx / d * w + side * 0.2 * (1 - w); dy = dy / d * w + (1 - w);
  const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
  const ex = tx - dx * FIL_LC, ey = ty - dy * FIL_LC, L = Math.hypot(ex - a[0], ey - a[1]) || 1e-6;
  const over = L > FIL_LMAX, k = over ? FIL_LMAX / L : L < 36 ? 36 / L : 1;
  const nx = a[0] + (ex - a[0]) * k, ny = a[1] + (ey - a[1]) * k;
  // dos dois joelhos possíveis, o mais alto (com desempate para fora): é o que faz a aranha
  const p = ik(a[0], a[1], nx, ny, FIL_LA, FIL_LB, 1), q = ik(a[0], a[1], nx, ny, FIL_LA, FIL_LB, -1);
  // (a dobra que enterraria o joelho no chão perde sempre: caída, as patas dobram para cima)
  const sp = p[1] - p[0] * side * 0.35 + Math.max(0, p[1] - floor) * 40, sq = q[1] - q[0] * side * 0.35 + Math.max(0, q[1] - floor) * 40, b = sp < sq ? p : q;
  return { a, k: [b[0], b[1]], e: [b[2], b[3]], t: [b[2] + dx * FIL_LC, b[3] + dy * FIL_LC], over };
}

// ---------- a saia ----------
class FilSkirt {
  constructor() { this.p = []; this.ready = false; for (let i = 0; i < FIL_SK_C * FIL_SK_R; i++) this.p.push([0, 0, 0, 0]); this.max = 1; }

  // a roda da saia abre com as coxas: cada gomo aponta entre a perna de trás e a da frente, com folga dos dois lados
  aim(S, fr) {
    const g = k => clamp(Math.atan2((k[0] - S.hip[0]) * fr.f, k[1] - S.hip[1]), -1.5, 1.7), a = g(S.kF), b = g(S.kB);
    this.a0 = Math.min(a, b) - 0.34; this.a1 = Math.max(a, b) + 0.34;
  }
  rest(S, fr, c, r) {
    const v = c / (FIL_SK_C - 1), u = v * 2 - 1, w = S.R.tw * 0.66 * u, a = lerp(this.a0, this.a1, v), l = r * FIL_SK_SEG;
    return [S.hip[0] + fr.nx * w * fr.fa + fr.ux * 4 + Math.sin(a) * fr.f * l, S.hip[1] + fr.ny * w * fr.fa * 0.6 + fr.uy * 4 + Math.cos(a) * l];
  }

  step(S, fr, live, vx) {
    const P = this.p;
    this.aim(S, fr);
    if (this.ready && Math.hypot(P[3][0] - S.hip[0], P[3][1] - S.hip[1]) > FIL_TELE) this.ready = false;
    if (!this.ready) { for (let r = 0; r < FIL_SK_R; r++) for (let c = 0; c < FIL_SK_C; c++) { const q = this.rest(S, fr, c, r), p = P[r * FIL_SK_C + c]; p[0] = p[2] = q[0]; p[1] = p[3] = q[1]; } this.ready = true; }
    for (let c = 0; c < FIL_SK_C; c++) {
      const q = this.rest(S, fr, c, 0), p = P[c]; p[0] = p[2] = q[0]; p[1] = p[3] = q[1];
    }
    if (!live) return;
    for (let r = 1; r < FIL_SK_R; r++) for (let c = 0; c < FIL_SK_C; c++) {
      const p = P[r * FIL_SK_C + c], q = this.rest(S, fr, c, r), x = p[0], y = p[1];
      p[0] += clamp((x - p[2]) * 0.86, -22, 22) + (q[0] - x) * 0.2 - clamp(vx * 0.0016, -1.2, 1.2) * r;
      p[1] += clamp((y - p[3]) * 0.86, -22, 22) + (q[1] - y) * 0.17 + 0.5;
      // o pano atrasa, mas não vira do avesso: folga máxima em volta do lugar de repouso, maior na barra
      const ex = p[0] - q[0], ey = p[1] - q[1], e = Math.hypot(ex, ey), m = 3 + r * 5;
      if (e > m) { p[0] = q[0] + ex / e * m; p[1] = q[1] + ey / e * m; }
      p[2] = x; p[3] = y;
    }
    for (let it = 0; it < 5; it++) {
      for (let r = 1; r < FIL_SK_R; r++) for (let c = 0; c < FIL_SK_C; c++) {
        const p = P[r * FIL_SK_C + c];
        this.link(P[(r - 1) * FIL_SK_C + c], p, FIL_SK_SEG, 1.06, r === 1);
        if (c) this.link(P[r * FIL_SK_C + c - 1], p, S.R.tw * (0.24 + r * 0.16), 1.3, false);
      }
    }
    this.max = 1;
    for (let r = 1; r < FIL_SK_R; r++) for (let c = 0; c < FIL_SK_C; c++) {
      const a = P[(r - 1) * FIL_SK_C + c], b = P[r * FIL_SK_C + c], d = Math.hypot(b[0] - a[0], b[1] - a[1]), lim = FIL_SK_SEG * 1.12;
      if (d > lim) { b[0] = a[0] + (b[0] - a[0]) * lim / d; b[1] = a[1] + (b[1] - a[1]) * lim / d; }
      this.max = Math.max(this.max, Math.min(d, lim) / FIL_SK_SEG);
    }
  }

  // só encurta (pano não empurra): acima de `k` vezes o repouso
  link(a, b, len, k, pin) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, m = len * k;
    if (d <= m) return;
    const q = (d - m) / d * (pin ? 1 : 0.5);
    b[0] -= dx * q; b[1] -= dy * q;
    if (!pin) { a[0] += dx * q; a[1] += dy * q; }
  }
}

// ---------- as patas ----------
class FilLegs {
  constructor() {
    this.L = FIL_OFF.map((_, i) => ({ i, x: 0, y: 0, mode: 'plant', sw: null, w: 0.12, vx: 0, vy: 0, c: null, hit: 0, still: 0 }));
    this.on = false; this.lastX = 0; this.lastY = 0; this.face = 1; this.last = 1; this.taps = []; this.idle = 0; this.air = false; this.swing = 0;
  }

  // o papel (0 a 5) da pata i: ao virar, a da frente passa a ser a de trás sem sair do lugar
  role(i) { return this.face > 0 || i === 1 || i === 4 ? i : i === 0 ? 2 : i === 2 ? 0 : i === 3 ? 5 : 3; }

  ground(F, x) {
    if (F.filRun >= 0 && typeof filLive === 'function' && filLive(F, F.filRun)) return filYAt(F, F.filRun, x);
    return pisoY(F);
  }

  ideal(F, r, hub, gy) {
    const h = Math.max(20, gy - hub), reach = Math.sqrt(Math.max(400, 206 * 206 - h * h)), wide = h < 84 ? 1.16 : 1;
    // agachada ou se levantando: as do meio também abrem, senão o joelho dobraria para dentro do chão
    const out = 112 * clamp((96 - h) / 60, 0, 1), o = clamp(Math.sign(FIL_OFF[r]) * Math.max(Math.abs(FIL_OFF[r]) * wide, out), -reach * 0.92, reach * 0.92);
    let x = F.x + this.face * o;
    if (F.filRun >= 0 && typeof filLive === 'function' && filLive(F, F.filRun)) { const q = filPins(F, F.filRun); x = clamp(F.x + this.face * o * 0.6, Math.min(q[0], q[2]), Math.max(q[0], q[2])); }
    return clamp(x, -ARENA.half - 30, ARENA.half + 30);
  }

  strikeOf(F, r) {
    if (F.st !== 'attack' || !F.mv) return null;
    const mv = moveOf(F);
    if (mv && mv.id === 'JS' && F.mf <= 20 && (r === 1 || r === 4)) return { t0: 0, t1: 6, x: r === 1 ? 5 : -5, y: r === 1 ? -236 : -262, f: F.mf };
    if (!mv || !mv.pat) return null;
    for (const p of mv.pat) if (p[0] === r && F.mf >= p[1] && F.mf <= p[3]) return { t0: p[1], t1: p[2], x: p[4], y: p[5], f: F.mf };
    return null;
  }

  mode(F) {
    if (FIL_LIMP.has(F.st)) return 'limp';
    if (F.filRun >= 0) return 'plant';
    const h = pisoY(F) - F.y;
    if (h < 3) return 'plant';
    // de pé nas próprias patas: golpe de chão que sobe pouco e a saída do pulo ainda empurram o chão
    if (h < FIL_STILT && F.st === 'attack' && moveOf(F) && !moveOf(F).air) return 'plant';
    if (h < 46 && F.vy < 0 && F.st === 'air') return 'push';
    return 'air';
  }

  seat(F, S, fr) {
    for (const l of this.L) {
      const r = this.role(l.i), a = filHub(S, fr, r), gy = this.ground(F, F.x);
      l.x = this.ideal(F, r, a[1], gy); l.y = this.ground(F, l.x); l.sw = null; l.mode = 'plant'; l.vx = l.vy = 0;
      if (gy - F.y > FIL_STILT) { l.x = F.x + this.face * FIL_OFF[r] * 0.55; l.y = F.y + 4; l.mode = 'air'; }
    }
    this.on = true;
  }

  step(F, S, fr, live) {
    const f = F.face || 1;
    this.taps.length = 0;
    if (!this.on || Math.hypot(F.x - this.lastX, F.y - this.lastY) > FIL_TELE) { this.face = f; this.seat(F, S, fr); }
    this.lastX = F.x; this.lastY = F.y;
    if (live) {
      this.face = f;
      const mode = this.mode(F), sp = Math.abs(F.vx || 0);
      this.idle = sp < 40 && mode === 'plant' ? this.idle + 1 : 0;
      if (mode === 'plant' && this.air) this.touch(F, S, fr);
      this.air = mode === 'air' || mode === 'limp';
      for (const l of this.L) this.leg(F, S, fr, l, mode);
      if (mode === 'plant') this.gait(F, S, fr);
    }
    this.solve(S, fr, pisoY(F) - 3);
  }

  // tocou o chão: as seis abrem e fincam em três quadros
  touch(F, S, fr) {
    for (const l of this.L) {
      const r = this.role(l.i), x = this.ideal(F, r, filHub(S, fr, r)[1], pisoY(F));
      l.mode = 'plant'; l.sw = { x0: l.x, y0: l.y, u: 0, n: 3, h: 0, off: (x - F.x) * 0.1 };
    }
  }

  leg(F, S, fr, l, mode) {
    const r = this.role(l.i), a = filHub(S, fr, r), st = this.strikeOf(F, r), side = Math.sign(FIL_OFF[r]) * this.face;
    if (st) {
      if (l.mode !== 'strike') { l.mode = 'strike'; l.sx = l.x - F.x; l.sy = l.y - F.y; l.sw = null; }
      const gx = this.face * st.x, gy = st.y, n = Math.max(1, st.t1 - st.t0), u = clamp((st.f - st.t0) / n, 0, 1);
      // arma (recolhe e sobe) na primeira metade; na segunda, estala até o alvo
      const cx = a[0] - F.x + (gx - a[0] + F.x) * 0.42, cy = Math.min(gy, a[1] - F.y) - 34;
      let x, y;
      if (u < 0.55) { const k = Ease.o(u / 0.55); x = lerp(l.sx, cx, k); y = lerp(l.sy, cy, k); } else { const k = Ease.i2((u - 0.55) / 0.45); x = lerp(cx, gx, k); y = lerp(cy, gy, k); }
      if (st.f > st.t1) { const q = st.f - st.t1; x += Math.sin(q * 1.9) * 4 / q * this.face; y += Math.sin(q * 1.9 + 1) * 3 / q; }
      l.x = F.x + x; l.y = Math.min(F.y + y, pisoY(F)); l.w += ((u > 0.5 ? 0.86 : 0.4) - l.w) * 0.5;
      return;
    }
    if (l.mode === 'strike') {
      if (mode === 'plant') { l.mode = 'plant'; l.sw = { x0: l.x, y0: l.y, u: 0, n: 7, h: 14, off: 0 }; } else l.mode = mode;
    }
    if (mode === 'plant') { l.w += (0.14 - l.w) * 0.4; if (l.mode !== 'plant') { l.mode = 'plant'; l.sw = { x0: l.x, y0: l.y, u: 0, n: 4, h: 4, off: 0 }; } return; }
    if (mode === 'push') { l.w += (0.3 - l.w) * 0.3; l.mode = 'air'; l.sw = null; if (Math.hypot(l.x - a[0], l.y - a[1]) < 206) return; }
    if (mode === 'limp') { this.limp(F, a, l, side, r); return; }
    // no ar: recolhidas na subida, abertas na queda; perto do chão já procuram o apoio
    l.sw = null;
    if (l.mode !== 'air') l.mode = 'air';
    const o = FIL_OFF[r], vy = F.vy || 0, open = F.st === 'cine' ? 0.8 : clamp((vy + 260) / 700, 0, 1), wave = Math.sin(this.idleT(F) * 0.32 + l.i * 1.7);
    let tx = this.face * o * lerp(0.46, 0.86, open), ty = lerp(-46 + Math.abs(o) * 0.1, -6 - Math.abs(o) * 0.16, open) + wave * 4;
    if (F.st === 'cine') { const k = Math.sin((F.sf || 0) * 0.9 + (FIL_GROUP[l.i] ? Math.PI : 0)); tx += k * 26 * this.face; ty -= Math.max(0, k) * 26; }
    if (F.st === 'wall') { const s = Math.sign(F.x) || 1; tx = s * 30 - (l.i % 2) * s * 8; ty = -190 + l.i * 34; }
    const gap = pisoY(F) - F.y;
    if (vy > 0 && gap < vy * 0.11) { const k = 1 - gap / (vy * 0.11); tx = lerp(tx, this.face * o * 1.06, k); ty = lerp(ty, gap, k); }
    const k = vy > 0 ? 0.34 : 0.26;
    l.x += F.x - (l.px === undefined ? F.x : l.px); l.y += F.y - (l.py === undefined ? F.y : l.py);
    l.x += (F.x + tx - l.x) * k; l.y += (F.y + ty - l.y) * k; l.w += (0.34 - l.w) * 0.2;
    l.y = Math.min(l.y, pisoY(F));
  }

  idleT(F) { return (F.sf || 0); }

  // moles: a ponta é um peso na ponta da cadeia, com chão e atrito; no chão elas escorregam para fora e se deitam
  limp(F, a, l, side, r) {
    if (l.mode !== 'limp') { l.mode = 'limp'; l.vx = clamp((F.vx || 0) / 60 * 0.4, -8, 8); l.vy = clamp((F.vy || 0) / 60 * 0.4, -8, 4); l.sw = null; l.flop = null; }
    const low = pisoY(F) - a[1] < 60, out = 150 - (r % 3) * 26;
    if (!low) l.flop = null;
    // caiu com a pata do lado errado: ela tomba por cima do corpo e bate no chão do seu lado (três para cada lado)
    if (low && !l.flop && (l.x - a[0]) * side < 40) l.flop = { x: l.x - a[0], y: l.y - a[1], u: 0, n: 13 + l.i * 2 };
    if (l.flop && l.flop.u < 1) {
      const p = l.flop; p.u = Math.min(1, p.u + 1 / p.n);
      const e = Ease.i2(p.u), t = pisoY(F) - a[1];
      l.x = a[0] + lerp(p.x, side * out, e); l.y = a[1] + lerp(p.y, t, e) - Math.sin(Math.PI * p.u) * 150;
      l.w += (0.8 - l.w) * 0.2; l.vx = side * 1.5; l.vy = 0;
      return;
    }
    l.vy += 0.85; l.vx *= 0.97; l.vy *= 0.97;
    l.vx += clamp((a[0] + side * (low ? out : 46) - l.x) * 0.012, -0.9, 0.9);
    l.x += l.vx; l.y += l.vy;
    const dx = l.x - a[0], dy = l.y - a[1], d = Math.hypot(dx, dy) || 1, max = low ? 196 : 178;
    if (d > max) { const nx = a[0] + dx / d * max, ny = a[1] + dy / d * max; l.vx += (nx - l.x) * 0.5; l.vy += (ny - l.y) * 0.5; l.x = nx; l.y = ny; }
    const gy = pisoY(F);
    if (l.y > gy) { l.y = gy; l.vy *= -0.2; l.vx *= 0.72; }
    l.w += ((low ? 0.8 : 0.5) - l.w) * 0.15;
  }

  // a marcha: passos em arco, um grupo por vez
  gait(F, S, fr) {
    const vx = F.vx || 0, sp = Math.abs(vx), run = sp > 420, moving = sp > 40;
    const n = F.filRun >= 0 ? 4 : run ? 5 : moving ? 8 : 11, h = run ? 34 : moving ? 24 : 15, lead = clamp(vx * DT * n * 0.5, -52, 52);
    const th = run ? 20 : moving ? 24 : this.idle > 14 ? 9 : 26, up = [0, 0], want = [0, 0];
    this.swing = 0;
    for (const l of this.L) {
      if (l.mode !== 'plant') continue;
      const r = this.role(l.i), g = FIL_GROUP[l.i], a = filHub(S, fr, r), gx = this.ideal(F, r, a[1], this.ground(F, F.x));
      l.goal = gx + lead; l.a = a;
      if (l.sw) {
        const s = l.sw; s.u = Math.min(1, s.u + 1 / s.n);
        const to = l.goal + (s.off || 0) + vx * DT * s.n * (1 - s.u), e = Ease.sine(s.u);
        l.x = lerp(s.x0, to, e); l.y = lerp(s.y0, this.ground(F, l.x), e) - s.h * Math.sin(Math.PI * s.u);
        this.swing = Math.max(this.swing, Math.sin(Math.PI * s.u) * (run ? 1 : 0.6));
        if (s.u >= 1) { l.sw = null; l.y = this.ground(F, l.x); this.taps.push([l.x, l.y, s.h]); } else up[g]++;
        continue;
      }
      if (F.filRun >= 0) l.y = this.ground(F, l.x);
      const c = filChain(a, l.x, l.y, l.w, Math.sign(l.x - a[0]) || 1);
      l.err = Math.abs(l.x - l.goal);
      // fora do alcance: solta já, com ou sem vez (é o que garante que nada estica)
      if (c.over) { l.sw = { x0: l.x, y0: l.y, u: 0, n: Math.min(n, 5), h: h * 0.7, off: 0 }; up[g]++; } else if (l.err > th) want[g] = Math.max(want[g], l.err);
    }
    if (up[0] || up[1] || !(want[0] || want[1])) return;
    let g = want[0] >= want[1] ? 0 : 1;
    if (moving && want[1 - g] > 0 && this.last === g) g = 1 - g;
    this.last = g;
    // o grupo inteiro anda junto (as que já estão no lugar ficam)
    for (const l of this.L) if (l.mode === 'plant' && !l.sw && FIL_GROUP[l.i] === g && l.err > th * 0.35) l.sw = { x0: l.x, y0: l.y, u: 0, n, h, off: 0 };
  }

  solve(S, fr, floor) {
    for (const l of this.L) {
      const r = this.role(l.i), a = filHub(S, fr, r), side = Math.abs(l.x - a[0]) > 14 ? Math.sign(l.x - a[0]) : Math.sign(FIL_OFF[r]) * this.face;
      l.c = filChain(a, l.x, l.y, l.w, side, floor);
      // ainda assim enterrado (corpo rente ao chão): a ponta abre para fora até o joelho sair
      for (let i = 1; i <= 14 && l.c.k[1] > floor + 5; i++) l.c = filChain(a, l.x + side * i * 11, l.y, l.w, side, floor);
      l.role = r;
      if (l.mode !== 'plant' || l.sw) { l.x = l.c.t[0]; l.y = l.c.t[1]; }
    }
  }
}

// o plantador do motor desligado (os tamancos dela não pisam: balançam)
function filNoPlanter() {
  return { on: false, feet: [{ x: 0, sw: null }, { x: 0, sw: null }], last: 1, hipX: 0, update() { this.on = false; } };
}

function filLookAttach(view) {
  view.planter = filNoPlanter();
  const ex = { F: null, legs: new FilLegs(), skirt: new FilSkirt(), dx: 0, dy: 0, sink: 0, sinkV: 0, bun: 0, bunV: 0, puff: 0, puffV: 0, vx: 0, hipX: null, t: 0, chat: 0 };
  ex.step = (F, T, S, live) => {
    const fr = filFrame(S);
    ex.F = F; ex.S = S;
    const vx = ex.hipX === null || Math.abs(S.hip[0] - ex.hipX) > FIL_TELE ? 0 : S.hip[0] - ex.hipX, acc = clamp(vx - ex.vx, -9, 9);
    ex.hipX = S.hip[0]; ex.vx = vx;
    for (const l of ex.legs.L) { l.px = ex.px; l.py = ex.py; }
    ex.legs.step(F, S, fr, live);
    ex.px = F.x; ex.py = F.y;
    ex.skirt.step(S, fr, live, vx * 60);
    if (!live) return;
    ex.t++;
    // corpo pendurado entre as patas: afunda no pouso e volta; vai para o centro dos apoios
    ex.sinkV = (ex.sinkV - ex.sink * 0.2) * 0.76; ex.sink += ex.sinkV;
    let sx = 0, n = 0;
    for (const l of ex.legs.L) if (l.mode === 'plant' && !l.sw) { sx += l.x; n++; }
    const still = F.st === 'attack' || F.st === 'cine', goal = n > 1 && !still ? clamp((sx / n - F.x) * 0.16, -7, 7) : 0;
    ex.dx += (goal - ex.dx) * 0.22;
    ex.dy += ((still ? 0 : ex.sink - ex.legs.swing * 4) - ex.dy) * 0.5;
    ex.bunV = (ex.bunV - acc * 0.02 * fr.f - ex.bun * 0.18) * 0.85; ex.bun = clamp(ex.bun + ex.bunV, -0.5, 0.5);
    ex.puffV = (ex.puffV + Math.abs(acc) * 0.012 - ex.puff * 0.2) * 0.8; ex.puff = clamp(ex.puff + ex.puffV, -0.25, 0.4);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, k = Math.min(1, dmg / 90);
    ex.sinkV += 2 + k * 3; ex.bunV -= d * 0.1 * k; ex.puffV += 0.12;
    for (const l of ex.legs.L) if (l.mode === 'limp') { l.vx += d * (4 + 6 * k); l.vy -= 3 + 5 * k; }
    for (const p of ex.skirt.p) p[2] -= d * 3 * k;
  };
  ex.recoil = () => { ex.sinkV += 0.8; };
  ex.land = v => { ex.sinkV += clamp(v / 260, 1, 6); ex.puffV += 0.1; };
  ex.offset = S => {
    if (!ex.dx && !ex.dy) return;
    for (const j of V2_JOINTS) if (S[j]) { S[j][0] += ex.dx; S[j][1] += ex.dy; }
    // o ombro vai junto (e só uma vez, se ele for a mesma lista do pescoço)
    if (S.sh && !V2_JOINTS.some(j => S[j] === S.sh)) { S.sh[0] += ex.dx; S.sh[1] += ex.dy; }
  };
  return ex;
}
