// Motor 3.0 (só visual): corpo em cadeia com músculos angulares + boneco de pano parcial.
// Sobre o corpo físico do motor 2.0 (partículas com massa, ossos de comprimento fixo), cada osso
// passa a mirar a pose NO REFERENCIAL DO OSSO-PAI: o alvo da mão é "tantos graus a partir do
// antebraço que está aí agora", não um ponto fixo no mundo. Quando o quadril gira, o tronco
// demora um pouco, o ombro mais, o cotovelo mais, a mão e a arma por último — o movimento corre
// pelo corpo como um chicote (antecipação, chicoteada, continuação). No impacto do golpe a mira
// volta a ser no mundo (a pose bate na hora e onde as hitboxes estão).
// Boneco de pano parcial: todo golpe recebido amolece os músculos perto do impacto (não o corpo
// inteiro), e no atordoamento os membros ganham gravidade; lançado ou nocauteado é pano por inteiro,
// com cotovelos e joelhos que só dobram para o lado certo.
'use strict';

// osso de cada junta: [pai, avô] — o avô dá a orientação do osso-pai (referencial local)
const V3_TREE = {
  neck: ['hip', null], head: ['neck', 'hip'],
  eF: ['neck', 'hip'], hF: ['eF', 'neck'], eB: ['neck', 'hip'], hB: ['eB', 'neck'],
  kF: ['hip', 'neck'], fF: ['kF', 'hip'], kB: ['hip', 'neck'], fB: ['kB', 'hip'],
};
// quanto cada junta mira no referencial do pai (0 = no mundo, como no 2.0; 1 = só local)
const V3_CHAIN = { hip: 0, neck: 0, head: 0.8, eF: 0.55, hF: 0.92, eB: 0.55, hB: 0.92, kF: 0.45, fF: 0.85, kB: 0.45, fB: 0.85 };
const V3_ARMS = new Set(['eF', 'hF', 'eB', 'hB', 'head']);
const V3_LEGS = new Set(['kF', 'fF', 'kB', 'fB']);
// músculos mais soltos nas pontas do que no 2.0 (o chicote precisa de folga para aparecer)
const V3_MUSCLE = {
  hip: [8.5, 0.95], neck: [7.4, 0.8], head: [4, 0.42], eF: [5.4, 0.55], hF: [4.4, 0.42], eB: [5, 0.55], hB: [4, 0.42],
  kF: [7, 0.8], fF: [8.5, 0.85], kB: [7, 0.8], fB: [8.5, 0.85],
};
// estados em que os pés ficam plantados (as pernas miram no mundo para não deslizar)
const V3_PLANTED = new Set(['idle', 'walk', 'run', 'block', 'brake', 'land', 'blockstun', 'dash', 'backdash', 'prejump', 'parry', 'getup', 'intro', 'victory', 'timeLose']);
// atordoado em pé: membros ganham gravidade (braços caem) e o corpo vira chicote puro
const V3_DAZED = new Set(['hitstun', 'blockstun', 'gbreak', 'parried', 'thaw', 'grabbed', 'cineVictim']);
const V3_SAG_G = 0.32;        // fração da gravidade nos membros do atordoado
const V3_HIT_SOFT = 0.22;     // tônus mínimo da junta atingida
const V3_HIT_RADIUS = 95;     // raio (unidades) em que o golpe amolece as juntas
const V3_RECOVER = 0.032;     // recuperação do tônus por quadro
const V3_IMPACT_CHAIN = 0.3;  // mira local durante o impacto do golpe (a pose bate onde as hitboxes estão)
const V3_AIM_WEAPONS = new Set(['scythe', 'spear', 'magnet', 'shakujo']);
const V3_WEAPON_HIT = new Set(['butt', 'tip', 'blade', 'mid']);

class ChainBody extends ActiveBody {
  constructor(R) {
    super(R);
    for (const j of V2_JOINTS) this.mus[j] = V3_MUSCLE[j];
    this.jt = {};                       // tônus por junta (golpe recebido amolece só a região)
    this.x = {}; this.xv = {};          // alvo em cadeia de cada junta e a velocidade dele
    for (const j of this.names) { this.jt[j] = 1; this.x[j] = [0, 0]; this.xv[j] = [0, 0]; }
    this.elbow = { eF: 1, eB: 1 };
    this.whip = 1;                      // 0..1: quanto o corpo mira no referencial local agora
    this.wasLive = false;
  }

  reset(T) {
    super.reset(T);
    for (const j of this.names) { const q = this.target(T, j); this.x[j][0] = q[0]; this.x[j][1] = q[1]; this.xv[j][0] = this.xv[j][1] = 0; }
  }

  shift(dx, dy) {
    super.shift(dx, dy);
    for (const j of this.names) { this.x[j][0] += dx; this.x[j][1] += dy; }
  }

  // golpe recebido: velocidade nas juntas perto do impacto e tônus da região cai (o resto aguenta)
  hit(px, py, vx, vy) {
    if (!this.ready) return;
    for (const j of this.names) {
      const d = Math.hypot(this.p[j][0] - px, this.p[j][1] - py);
      const near = clamp(1 - d / V3_HIT_RADIUS, 0, 1);
      const w = clamp(1.4 - d / 120, 0.08, 1.4) / Math.sqrt(this.mass(j));
      this.v[j][0] += vx * w; this.v[j][1] += vy * w;
      if (near > 0) this.jt[j] = Math.min(this.jt[j], lerp(0.75, V3_HIT_SOFT, near));
    }
    this.hitTone = Math.min(this.hitTone, 0.6);
  }

  // tranco sem amolecer (o próprio golpe acertou: a arma e o braço recuam um pouco)
  jolt(px, py, vx, vy) {
    if (!this.ready) return;
    for (const j of this.names) {
      const d = Math.hypot(this.p[j][0] - px, this.p[j][1] - py);
      const w = clamp(1.2 - d / 90, 0, 1.2) / Math.sqrt(this.mass(j));
      this.v[j][0] += vx * w; this.v[j][1] += vy * w;
    }
  }

  // lado em que cotovelos e joelhos dobram na pose-alvo
  kneeSides(T) {
    super.kneeSides(T);
    for (const [e, h] of [['eF', 'hF'], ['eB', 'hB']]) {
      const rx = T.neck[0], ry = T.neck[1];
      const c = (T[h][0] - rx) * (T[e][1] - ry) - (T[h][1] - ry) * (T[e][0] - rx);
      if (Math.abs(c) > 20) this.elbow[e] = Math.sign(c);
    }
  }

  // quanto cada grupo mira no referencial local neste estado
  chainWeights(F) {
    let arms = 1, legs = 1, impact = 1;
    if (V3_PLANTED.has(F.st) && F.y >= -1) { legs = 0.12; arms = 0.85; }
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F);
      if (mv) {
        const f0 = mv.hits.length ? Math.min(...mv.hits.map(h => h.f)) : mv.s;
        const f1 = mv.hits.length ? Math.max(...mv.hits.map(h => h.f + h.n)) : mv.s + mv.a;
        // antecipação em cadeia, impacto no mundo, continuação em cadeia de novo
        if (F.mf >= f0 - 1 && F.mf <= f1 + 1) impact = V3_IMPACT_CHAIN;
        legs = Math.max(legs, 0.5);
      }
    }
    if (V3_DAZED.has(F.st) || V2_LOOSE.has(F.st)) { arms = 1; legs = 1; impact = 1; }
    return { arms: arms * impact, legs: legs * impact };
  }

  // alvos em cadeia: cada osso mira o ângulo da pose medido a partir do osso-pai REAL
  chainTargets(T, F) {
    const cw = this.chainWeights(F);
    this.whip = approach(this.whip, Math.max(cw.arms, cw.legs), 0.2);
    for (const j of this.names) {
      const q = this.target(T, j);
      const X = this.x[j], XV = this.xv[j];
      const tree = V3_TREE[j];
      let tx = q[0], ty = q[1];
      if (tree && tree[1]) {
        const k = V3_CHAIN[j] * (V3_LEGS.has(j) ? cw.legs : cw.arms);
        if (k > 0.001) {
          const [p, gp] = tree;
          const tp = T[p], tgp = T[gp], pp = this.p[p], pgp = this.p[gp];
          const tv0 = q[0] - tp[0], tv1 = q[1] - tp[1];
          const L = Math.hypot(tv0, tv1);
          const aT = Math.atan2(tv1, tv0) - Math.atan2(tp[1] - tgp[1], tp[0] - tgp[0]);
          const aP = Math.atan2(pp[1] - pgp[1], pp[0] - pgp[0]);
          const cx = pp[0] + Math.cos(aP + aT) * L, cy = pp[1] + Math.sin(aP + aT) * L;
          tx = lerp(q[0], cx, k); ty = lerp(q[1], cy, k);
        }
      }
      XV[0] = (tx - X[0]) / DT; XV[1] = (ty - X[1]) / DT;
      X[0] = tx; X[1] = ty;
    }
  }

  // Pega um ponto alcançável do cabo, preservando o comprimento do braço.
  impactGrip(hand, elbow, along) {
    const A = this.p.s0, B = this.p.s1, N = this.p.neck, L = this.staff;
    const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
    const nx = N[0] - A[0], ny = N[1] - A[1], center = nx * ux + ny * uy;
    const perp = nx * uy - ny * ux, reach = this.R.ua + this.R.fa - 0.1;
    const span = Math.sqrt(Math.max(0, reach * reach - perp * perp));
    const lo = Math.max(0, center - span), hi = Math.min(L, center + span);
    const u = lo <= hi ? clamp(along, lo, hi) : clamp(center, 0, L);
    const [ex, ey, hx, hy] = ik(N[0], N[1], A[0] + ux * u, A[1] + uy * u,
      this.R.ua, this.R.fa, this.elbow[elbow]);
    this.p[elbow][0] = ex; this.p[elbow][1] = ey;
    this.p[hand][0] = hx; this.p[hand][1] = hy;
  }

  // A mola não consegue alcançar alguns impactos rápidos a tempo. Nos quadros em que a
  // arma tem hitbox, acompanha a pose usada pelo combate, mas sem atravessar o chão.
  alignImpactWeapon(F, T) {
    if (!V3_AIM_WEAPONS.has(this.R.weapon) || !T.tip || F.st !== 'attack' || !F.mv) return;
    const mv = moveOf(F);
    if (!mv || !mv.hits.some(h => F.mf >= h.f && F.mf < h.f + h.n && h.seg &&
      h.seg.some(part => Array.isArray(part) ? part.some(j => V3_WEAPON_HIT.has(j)) : V3_WEAPON_HIT.has(part)))) return;
    const C = charOf(F), anim = C.anims[mv.animId];
    if (!anim) return;
    if (!this.impactPose) this.impactPose = new Float32Array(NP);
    sampleAnim(anim, F.mf, this.impactPose);
    const S = solvePose(this.impactPose, this.R, F.x, F.y, F.face);
    if (!S.tip) return;
    const L = this.staff, floor = -this.rad.s1;
    let dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1];
    const d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    const tx = S.tip[0], ty = Math.min(floor, S.tip[1]);
    // Se a outra ponta atravessaria o chão, gira o cabo em torno da ponta de ataque.
    if (ty - dy * L > floor) {
      dy = clamp((ty - floor) / L, -1, 1);
      dx = (Math.sign(dx) || F.face) * Math.sqrt(Math.max(0, 1 - dy * dy));
    }
    const B = this.p.s1, A = this.p.s0, N = this.p.neck;
    B[0] = tx; B[1] = ty; A[0] = tx - dx * L; A[1] = ty - dy * L;
    // A pose antiga pode estar fora do alcance real do braço; aproxima só o necessário.
    const u = clamp((N[0] - A[0]) * dx + (N[1] - A[1]) * dy, 0, L);
    const nx = N[0] - (A[0] + dx * u), ny = N[1] - (A[1] + dy * u);
    const dist = Math.hypot(nx, ny), reach = this.R.ua + this.R.fa - 0.2;
    if (dist > reach) {
      const k = (dist - reach) / dist;
      const x = nx * k, y = Math.min(ny * k, floor - Math.max(A[1], B[1]));
      A[0] += x; B[0] += x; A[1] += y; B[1] += y;
    }
    this.impactGrip('hF', 'eF', S.P[PX.sg] * this.R.s);
    if (S.P[PX.sbw] > 0.5) this.impactGrip('hB', 'eB', S.P[PX.sb] * this.R.s);
  }

  // Nas armas curtas a lâmina é desenhada a partir da mão física. No contato,
  // acompanha a pose de colisão sem desconectar cotovelo e ombro.
  alignShortImpact(F) {
    this.shortImpact = null;
    if (!['ice', 'dagger', 'bachi'].includes(this.R.weapon) || F.st !== 'attack' || !F.mv) return;
    const mv = moveOf(F);
    if (!mv || !mv.hits.some(h => F.mf >= h.f && F.mf < h.f + h.n && h.seg && h.seg.flat().includes('swTip'))) return;
    const anim = charOf(F).anims[mv.animId];
    if (!anim) return;
    if (!this.impactPose) this.impactPose = new Float32Array(NP);
    sampleAnim(anim, F.mf, this.impactPose);
    const target = solvePose(this.impactPose, this.R, F.x, F.y, F.face);
    if (!target.swTip || !target.swBase) return;
    const neck = this.p.neck;
    const dx = target.swBase[0] - neck[0], dy = target.swBase[1] - neck[1];
    const distance = Math.hypot(dx, dy) || 1;
    const scale = Math.min(1, (this.R.ua + this.R.fa - 0.1) / distance);
    const [ex, ey, hx, hy] = ik(neck[0], neck[1], neck[0] + dx * scale, neck[1] + dy * scale, this.R.ua, this.R.fa, this.elbow.eF);
    this.p.eF[0] = ex; this.p.eF[1] = ey;
    this.p.hF[0] = hx; this.p.hF[1] = hy;
    this.shortImpact = [target.swTip[0] - target.swBase[0], target.swTip[1] - target.swBase[1]];
  }

  step(F, T, live) {
    if (!this.ready || Math.hypot(T.hip[0] - this.t.hip[0], T.hip[1] - this.t.hip[1]) > V2_TELEPORT) this.reset(T);
    const freezeStarted = this.wasLive && !live;
    this.wasLive = live;
    for (const j of this.names) {
      const q = this.target(T, j);
      this.tv[j][0] = (q[0] - this.t[j][0]) / DT; this.tv[j][1] = (q[1] - this.t[j][1]) / DT;
      this.t[j][0] = q[0]; this.t[j][1] = q[1];
    }
    // O acerto já coloca o motor em hitstop no quadro ativo. Atualiza a arma uma vez
    // nesse quadro, antes de congelar, sem fazer outro passo de física nem perder o shake.
    if (!live) { if (freezeStarted) { this.alignImpactWeapon(F, T); this.alignShortImpact(F); } return; }
    this.kneeSides(T);
    this.gripsFrom(T);
    this.hitTone = approach(this.hitTone, 1, 0.03);
    for (const j of this.names) this.jt[j] = approach(this.jt[j], 1, V3_RECOVER);
    const attacking = F.st === 'attack' || F.st === 'cine';
    this.flex = approach(this.flex, attacking ? 1 : 0, attacking ? BO_FLEX_IN : BO_FLEX_OUT);
    const tone = Math.max(0, this.tone(F));
    const loose = V2_LOOSE.has(F.st);
    const grounded = F.st === 'down' || F.st === 'koDown';
    const dazed = V3_DAZED.has(F.st);
    const g0 = loose ? V2_GRAVITY : V2_GRAVITY * 0.06;
    const h = DT / V2_SUB;
    const tc = loose && !grounded ? this.targetCom() : null;
    this.chainTargets(T, F);
    for (let s = 0; s < V2_SUB; s++) {
      const back = 1 - (s + 1) / V2_SUB;
      for (const j of this.names) {
        const [f, z] = this.mus[j];
        const w = TAU * f * tone * this.jt[j];
        const P = this.p[j], V = this.v[j], O = this.o[j], X = this.x[j], XV = this.xv[j];
        const tx = X[0] - XV[0] * DT * back, ty = X[1] - XV[1] * DT * back;
        // atordoado: braços, cabeça e pernas sentem a gravidade (caem e balançam)
        const g = dazed && j !== 'hip' && j !== 'neck' && j[0] !== 's' ? V2_GRAVITY * V3_SAG_G : g0;
        V[0] += (w * w * (tx - P[0]) + 2 * z * w * (XV[0] - V[0])) * h;
        V[1] += (w * w * (ty - P[1]) + 2 * z * w * (XV[1] - V[1]) + g) * h;
        if (tone * this.jt[j] < 0.05) { V[0] *= 0.997; V[1] *= 0.997; }
        O[0] = P[0]; O[1] = P[1];
        P[0] += V[0] * h; P[1] += V[1] * h;
      }
      for (let it = 0; it < 6; it++) this.solve(F, loose, grounded, it === 5);
      if (tc) this.moveCom(tc[0], tc[1], 1);
      else if (grounded) { const c = this.com(), t2 = this.targetCom(); this.moveCom(t2[0], c[1], 0.06); }
      for (const j of this.names) {
        this.v[j][0] = (this.p[j][0] - this.o[j][0]) / h;
        this.v[j][1] = (this.p[j][1] - this.o[j][1]) / h;
      }
    }
    if (tc) this.matchComVel();
    if (this.bo) this.stepBend();
    this.alignImpactWeapon(F, T);
    this.alignShortImpact(F);
  }

  solve(F, loose, grounded, last) {
    super.solve(F, loose, grounded, last);
    if (!last) return;
    // cotovelos dobram para o lado da pose (o pano não inverte a articulação)
    this.hinge('neck', 'eF', 'hF', this.elbow.eF);
    this.hinge('neck', 'eB', 'hB', this.elbow.eB);
  }
}
