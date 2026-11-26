// The Ocean Dawn — Tiamara, a Voz do Leviatã: aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - O CHOCALHO: sete conchas penduradas na ponta do cajado, cada uma numa corda curta (PhysRope de 3 nós); balançam com
//    o cajado, batem umas nas outras e espalham no golpe que ela leva.
//  - O COLAR DE DENTES: corda de 8 nós presa nos dois lados do pescoço, que pende no peito e pula no pouso.
//  - A MECHA: o rabo do coque, uma corda curta presa no alto da cabeça (sai por entre as espinhas de peixe).
//  - O LEVIATÃ (LvtSerpent): corrente de 24 nós de água e espuma. A cabeça segue um ALVO que sai do estado da simulação
//    (onde ela nada, F.lvtX; o que está fazendo, F.lvtUpK e a idade da subida; ferida; mergulhando; num combo, o
//    roteiro do combo em fx/levi-combo.js) e o corpo vem atrás como "siga o líder": cada nó fica a um passo do anterior,
//    com inércia, boiando embaixo do chão e caindo com peso quando sai d'água. Quando o roteiro manda a CAUDA (a Cauda,
//    a Dança das Conchas), a corrente resolve as duas pontas (FABRIK: da cauda para a cabeça e de volta). Fora d'água só
//    aparece o trecho que subiu; embaixo, a sombra, a esteira e a barbatana (fx/levi.js).
'use strict';

const LVT_SERP_N = 24, LVT_SERP_SEG = 30;   // 24 nós, um passo de 30 (690 de serpente)
const LVT_SHELL_N = 7, LVT_SHELL_LEN = 16;  // o chocalho: sete conchas
const LVT_TEETH_N = 8, LVT_TEETH_LEN = 46;  // o colar de dentes
const LVT_DEPTH = 64;                        // a profundidade em que ela nada (embaixo do chão)
const LVT_FIN_NODE = 4;                      // a barbatana fica nas costas, quatro nós atrás da cabeça
const LVT_ANCHOR = new Set(['bite', 'up', 'spit', 'ride', 'spiral']);  // subidas em pé: a cauda fica presa no mar

// grossura de cada nó (a cabeça larga, o pescoço fino, a barriga cheia e a cauda que afina até a ponta)
function lvtSerpR(i) {
  const u = i / (LVT_SERP_N - 1);
  if (u < 0.06) return 25;
  if (u < 0.14) return lerp(19, 23, (u - 0.06) / 0.08);
  return lerp(25, 3.5, Math.pow((u - 0.14) / 0.86, 1.25));
}

class LvtSerpent {
  constructor(n = LVT_SERP_N, seg = LVT_SERP_SEG) {
    this.n = n; this.seg = seg;
    this.pts = Array.from({ length: n }, () => [0, LVT_DEPTH]);
    this.old = Array.from({ length: n }, () => [0, LVT_DEPTH]);
    this.ready = false;
    this.head = [0, LVT_DEPTH]; this.hv = [0, 0];
    this.mouth = 0; this.alpha = 1; this.glow = 0; this.t = 0; this.dir = 1; this.kind = 'swim';
  }
  reset(x, y, dir) {
    for (let i = 0; i < this.n; i++) {
      const px = x - dir * i * this.seg, py = y + Math.sin(i * 0.6) * 8;
      this.pts[i][0] = this.old[i][0] = px; this.pts[i][1] = this.old[i][1] = py;
    }
    this.head[0] = x; this.head[1] = y; this.hv[0] = this.hv[1] = 0;
    this.ready = true;
  }
  // a cabeça vai ao alvo como mola criticamente amortecida (nada de teleporte); `snap` 0..1 deixa mais dura
  steer(tx, ty, snap, live) {
    if (!live) return;
    const k = lerp(0.06, 0.5, clamp(snap, 0, 1)), d = lerp(0.62, 0.3, clamp(snap, 0, 1));
    this.hv[0] = this.hv[0] * d + (tx - this.head[0]) * k;
    this.hv[1] = this.hv[1] * d + (ty - this.head[1]) * k;
    const sp = Math.hypot(this.hv[0], this.hv[1]), max = lerp(70, 170, clamp(snap, 0, 1));
    if (sp > max) { this.hv[0] *= max / sp; this.hv[1] *= max / sp; }
    this.head[0] += this.hv[0]; this.head[1] += this.hv[1];
  }
  // tail: [x, y] para a cauda ir até lá (resolve as duas pontas), ou null
  step(tail, live) {
    const P = this.pts, O = this.old, n = this.n, seg = this.seg;
    if (live) {
      this.t++;
      for (let i = 1; i < n; i++) {
        const vx = (P[i][0] - O[i][0]) * 0.86, vy = (P[i][1] - O[i][1]) * 0.86;
        O[i][0] = P[i][0]; O[i][1] = P[i][1];
        P[i][0] += vx; P[i][1] += vy;
        // fora d'água cai com peso; embaixo, boia para a profundidade de nado e ondula
        if (P[i][1] < 0) P[i][1] += 0.9;
        else P[i][1] += (LVT_DEPTH + Math.sin(this.t * 0.07 - i * 0.55) * 10 - P[i][1]) * 0.05;
      }
    }
    P[0][0] = this.head[0]; P[0][1] = this.head[1];
    for (let it = 0; it < 3; it++) {
      if (tail) {
        P[n - 1][0] = tail[0]; P[n - 1][1] = tail[1];
        for (let i = n - 2; i >= 1; i--) lvtKeep(P[i], P[i + 1], seg);
      }
      P[0][0] = this.head[0]; P[0][1] = this.head[1];
      for (let i = 1; i < n; i++) lvtKeep(P[i], P[i - 1], seg);
    }
  }
  // o ponto onde o corpo cruza a linha d'água (para a espuma), na ordem da cabeça para a cauda
  crossings(out) {
    out.length = 0;
    const P = this.pts;
    for (let i = 1; i < this.n; i++) {
      const a = P[i - 1], b = P[i];
      if ((a[1] < 0) !== (b[1] < 0)) { const u = a[1] / (a[1] - b[1]); out.push([lerp(a[0], b[0], u), i]); }
    }
    return out;
  }
}
// mantém p a `len` de q (o nó de trás segue o da frente)
function lvtKeep(p, q, len) {
  const dx = p[0] - q[0], dy = p[1] - q[1], d = Math.hypot(dx, dy) || 1e-6, k = len / d;
  p[0] = q[0] + dx * k; p[1] = q[1] + dy * k;
}

// onde está o rival (na luta, G.M; na vitrine, view.foe); null fora disso
function lvtFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined) return null;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? O : null;
}
const lvtMatchOf = () => (typeof G !== 'undefined' && G && G.M ? G.M : null);

// ---------- o alvo da cabeça, pelo estado da simulação ----------
// devolve [x, y, snap, cauda|null, boca 0..1, kind]
function lvtSerpTarget(F, O, ex) {
  const dir = F.lvtDir || 1, t = ex.t, sw = Math.sin(t * 0.09) * 8;
  const swim = () => [F.lvtX + dir * 26, LVT_DEPTH - 6 + sw, 0.35, null, 0, 'swim'];
  if (F.lvtX === undefined) return [F.x - (F.face || 1) * 90, LVT_DEPTH, 0.3, null, 0, 'swim'];
  // ferida: some para o fundo, longe dela
  if (F.lvtHurtT > 0) return [F.lvtX + dir * 260, 300, 0.25, null, 0.6, 'hurt'];
  // mergulhando para trás dela
  if (F.lvtDiveT > 0) {
    const to = F.x - (F.face || 1) * 260, u = 1 - F.lvtDiveT / 50;
    return [lerp(F.lvtX, to, Ease.io(clamp(u, 0, 1))), 240 - Math.sin(Math.PI * u) * 40, 0.3, null, 0, 'dive'];
  }
  // num combo fluido: o roteiro do combo (fx/levi-combo.js); sem roteiro, ela vem por baixo até o rival
  if (F.st === 'attack' && typeof LVT_COMBO_PATH !== 'undefined' && LVT_COMBO_PATH[F.mv] && O && !(F.lvtHurtT > 0)) {
    const r = LVT_COMBO_PATH[F.mv](F, O, F.mf, ex);
    if (r) return r;
  }
  // voltando do Arco por baixo d'água, depressa, até onde estava
  if (F.lvtHomeT > 0) {
    const s = sgn(F.lvtHomeX1 - F.lvtX) || dir;
    return [F.lvtX + s * 40, LVT_DEPTH + 10, 0.55, null, 0, 'swim'];
  }
  const k = F.lvtUpK;
  if (k && F.lvtUpN > 0) {
    const a = F.lvtUpN - F.lvtUpT, x = F.lvtUpX;
    if (k === 'bite') {
      // sobe junto com a janela do golpe (o acerto congela a imagem: ela já tem de estar fora d'água)
      if (a < 11) return [x, lerp(LVT_DEPTH, 30, a / 11), 0.5, null, 0.2, 'boil'];
      if (a < 22) return [x + Math.sin(a) * 3, lerp(30, -440, Ease.o(clamp((a - 11) / 5, 0, 1))), 1, null, 1, 'bite'];
      if (a < 37) return [x + Math.sin(t * 0.2) * 10, -420 + Math.sin(t * 0.15) * 12, 0.5, null, 0.4, 'up'];
      return [x + dir * 140 * (a - 37) / 7, lerp(-400, 200, (a - 37) / 7), 0.6, null, 0, 'sink'];
    }
    if (k === 'arc') {
      const u = clamp(a / F.lvtUpN, 0, 1), x1 = F.lvtUpX1, s = sgn(x1 - x) || dir;
      if (u < 1) return [lerp(x, x1, u) + s * 40, -(40 + Math.sin(Math.PI * u) * F.lvtUpH) - 30, 1, null, 0.7, 'arc'];
      return [x1 + s * 120, 220, 0.6, null, 0, 'sink'];
    }
    if (k === 'ride') {
      if (a < 16) return [F.x, Math.min(F.y + 14, -30), 1, null, 0.1, 'ride'];
      return [F.x + dir * 160, 220, 0.4, null, 0, 'sink'];
    }
    if (k === 'tail') {
      // a cabeça fica embaixo e a cauda sai varrendo de um lado ao outro do ponto
      const u = clamp((a - 2) / 14, 0, 1), sweep = lerp(-1, 1, Ease.io(u)) * dir;
      const tail = a < 22 ? [x + sweep * 210, -50 - Math.sin(Math.PI * u) * 70] : null;
      return [x - dir * 40, 50, 0.4, tail, 0, 'tail'];
    }
    if (k === 'spit') {
      if (a < 20) return [x, lerp(30, -92, Ease.o(clamp(a / 6, 0, 1))), 0.8, null, a > 6 && a < 14 ? 1 : 0.3, 'spit'];
      return [x + dir * 80, 200, 0.5, null, 0, 'sink'];
    }
    if (k === 'head') {
      if (a < 10) return [x, lerp(20, -230, Ease.o(clamp(a / 3, 0, 1))), 1, null, 1, 'bite'];
      return [x + dir * 100, 220, 0.5, null, 0, 'sink'];
    }
  }
  // vitória: o Leviatã passa em arco atrás dela
  if (F.st === 'victory' && F.af >= 16 && F.af < 110) {
    const u = (F.af - 16) / 94, f = F.face || 1;
    return [F.x - f * 520 + f * 1040 * u, -Math.sin(Math.PI * u) * 360 + 40, 0.5, null, 0.3, 'arch'];
  }
  return swim();
}

function lvtAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, jolt: 0, pulse: 0, cross: [], foe: null,
    serp: new LvtSerpent(),
    shells: Array.from({ length: LVT_SHELL_N }, (_, i) => new PhysRope(3, LVT_SHELL_LEN + (i % 3) * 3, { grav: 1700, damp: 0.92, floor: 0 })),
    teeth: new PhysRope(LVT_TEETH_N, LVT_TEETH_LEN, { grav: 1300, damp: 0.9, floor: 0 }),
    lock: new PhysRope(5, 36, { grav: 900, damp: 0.92, floor: 0 }),
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, f = Math.sign(S.face) || 1;
    if (live) { ex.t++; ex.jolt *= 0.9; ex.pulse *= 0.9; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    // o chocalho: sete cordas curtas espalhadas em volta da ponta do cajado
    if (S.tip && S.butt) {
      const ux = S.tip[0] - S.butt[0], uy = S.tip[1] - S.butt[1], L = Math.hypot(ux, uy) || 1, nx = -uy / L, ny = ux / L;
      for (let i = 0; i < LVT_SHELL_N; i++) {
        const k = (i - (LVT_SHELL_N - 1) / 2) / LVT_SHELL_N, back = 6 + (i % 2) * 7;
        const a = [S.tip[0] - ux / L * back * s + nx * k * 22 * s, S.tip[1] - uy / L * back * s + ny * k * 22 * s];
        ex.shells[i].step(a, null, live);
      }
    }
    // o colar: preso dos dois lados do pescoço, pende no peito
    const nk = S.neck, sh = S.sh, hw = S.R.tw * 0.55, tx = nk[0] - sh[0], ty = nk[1] - sh[1], tl = Math.hypot(tx, ty) || 1;
    const px = -ty / tl * hw * f, py = tx / tl * hw * f, base = [lerp(sh[0], nk[0], 0.25), lerp(sh[1], nk[1], 0.25)];
    ex.teeth.step([base[0] + px, base[1] + py], [base[0] - px * 0.6, base[1] - py * 0.6], live);
    // a mecha do coque
    const hux = S.head[0] - S.neck[0], huy = S.head[1] - S.neck[1], hl = Math.hypot(hux, huy) || 1;
    ex.lock.step([S.head[0] + hux / hl * S.R.hr * 0.95 - f * S.R.hr * 0.25, S.head[1] + huy / hl * S.R.hr * 0.95], null, live);
    // o Leviatã
    lvtSerpStep(view, ex, F, live);
  };
  // apanhou: as conchas espalham, o colar pula
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    for (const r of ex.shells) r.kick(e.px !== undefined ? e.px : 0, e.py !== undefined ? e.py : -150, d * m, -m * 0.6, 260);
    ex.teeth.kick(ex.S ? ex.S.neck[0] : 0, ex.S ? ex.S.neck[1] : -120, d * m * 0.6, -m * 0.4, 200);
    ex.lock.kick(ex.S ? ex.S.head[0] : 0, ex.S ? ex.S.head[1] : -150, d * m * 0.6, -m * 0.4, 200);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.7, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => {
    ex.teeth.kick(ex.S ? ex.S.neck[0] : 0, ex.S ? ex.S.neck[1] : -100, 0, v * 0.35, 200);
    for (const r of ex.shells) r.kick(ex.S && ex.S.tip ? ex.S.tip[0] : 0, ex.S && ex.S.tip ? ex.S.tip[1] : -150, 0, v * 0.3, 120);
  };
  // um sacolejo no chocalho (gestos, chamadas)
  ex.shake = (k = 1) => {
    const S = ex.S;
    if (!S || !S.tip) return;
    ex.shells.forEach((r, i) => r.kick(S.tip[0], S.tip[1], (i % 2 ? 1 : -1) * 500 * k, -300 * k, 80));
  };
  return ex;
}
// a serpente: alvo pelo estado, mola na cabeça, corpo atrás; a boca, o brilho e o some-e-aparece
function lvtSerpStep(view, ex, F, live) {
  const sp = ex.serp, O = lvtFoeOf(view, F), M = lvtMatchOf();
  ex.foe = O;
  const tg = lvtSerpTarget(F, O, ex);
  if (!sp.ready) sp.reset(tg[0], LVT_DEPTH, F.lvtDir || 1);
  // no supremo a serpente gigante é desenhada pela cena (fx/levi-cine.js): esta afunda
  const cine = M && M.cine && M.cine.id === 'lvtWhole' && M.fighters[M.cine.a] === F;
  const hide = cine || tg[5] === 'hurt';
  if (live) {
    sp.alpha += ((hide ? 0 : 1) - sp.alpha) * (hide ? 0.12 : 0.08);
    sp.mouth += (tg[4] - sp.mouth) * 0.35;
    sp.glow += ((tg[5] === 'swim' ? 0.3 : 1) - sp.glow) * 0.1;
    sp.kind = tg[5];
    sp.dir = Math.sign(sp.head[0] - sp.pts[2][0]) || F.lvtDir || 1;
  }
  sp.steer(tg[0], tg[1], tg[2], live);
  // quando o alvo está embaixo do chão (nadando, mergulhando, voltando), a cabeça não fura o chão por embalo
  if (tg[1] >= 20 && sp.head[1] < 20) { sp.head[1] = 20; sp.hv[1] = Math.max(0, sp.hv[1]); }
  // de pé fora d'água, o resto do corpo continua no mar: a cauda fica presa embaixo do chão, atrás de onde ela saiu (senão
  // o corpo inteiro sairia atrás da cabeça, como corda)
  let tail = tg[3];
  if (!tail && LVT_ANCHOR.has(tg[5]) && sp.head[1] < -30) tail = [sp.head[0] - (F.lvtDir || 1) * 230, 120];
  sp.step(tail, live);
  sp.crossings(ex.cross);
}
