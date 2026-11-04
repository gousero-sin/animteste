// Motor 2.0 (só visual): o corpo é um boneco de partículas com massa e inércia, puxado para a
// pose animada por músculos (molas amortecidas). A força dos músculos muda com o estado: firme
// no impacto do golpe, solta na recuperação e na locomoção, mole ao apanhar, nenhuma no nocaute.
// Por isso o corpo acompanha, passa do ponto e volta, e desaba de verdade quando cai.
// O bastão é um corpo rígido com peso, preso às duas mãos (embalo nos giros); o bo de bambu ganha
// por cima só a flexão real do bambu durante o golpe. Na locomoção os pés ficam plantados no chão
// e dão passos em arco. Simulação, golpes e hitboxes continuam os mesmos.
'use strict';

const V2_JOINTS = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
const V2_MASS = { hip: 3, neck: 2.2, head: 1.5, eF: 0.6, hF: 0.45, eB: 0.6, hB: 0.45, kF: 1, fF: 0.8, kB: 1, fB: 0.8 };
// músculo de cada junta: frequência (Hz) e amortecimento — núcleo firme, pontas soltas
const V2_MUSCLE = {
  hip: [8.5, 0.95], neck: [7, 0.78], head: [4.4, 0.5], eF: [5.2, 0.6], hF: [4.6, 0.52], eB: [4.8, 0.6], hB: [4.2, 0.52],
  kF: [7, 0.8], fF: [9, 0.9], kB: [7, 0.8], fB: [9, 0.9],
};
// força dos músculos por estado (no golpe ela muda com a fase: preparo, impacto, recuperação)
const V2_TONE = {
  idle: 0.85, walk: 0.9, run: 0.95, block: 1.15, blockstun: 0.75, parry: 1.2, dash: 1, backdash: 1, brake: 0.9,
  air: 0.85, airdash: 1, wall: 1, prejump: 1, land: 0.8, hitstun: 0.42, gbreak: 0.4, parried: 0.5, grabbed: 0.3,
  cine: 1.5, cineVictim: 0.35, juggle: 0.16, ko: 0, koDown: 0, down: 0.06, getup: 0.7, tech: 0.9, airRecover: 0.9,
};
const V2_LOOSE = new Set(['juggle', 'ko', 'koDown', 'down']);
// bastão: as duas pontas são partículas presas por um comprimento fixo (corpo rígido com peso)
const STAFF_MASS = 0.5;
const STAFF_MUSCLE = [5, 0.56];
// flexão real do bo de bambu (só no desenho e só durante o golpe): no giro as pontas ficam um
// pouco para trás (curva em S), no impacto ele dá uma vibrada curta; nunca passa de 5% do
// comprimento. Parado, andando ou pulando ele é reto como um bambu comum.
const BO_DRAW_NODES = 9;
const BO_BEND_MAX = 0.05;       // desvio máximo da ponta (fração do comprimento)
const BO_BEND_PER_SPIN = 0.0026; // desvio (fração do comprimento) por rad/s de giro
const BO_RING_HZ = 9;           // frequência da vibração do bambu
const BO_RING_DAMP = 0.16;
const BO_FLEX_IN = 0.25;        // quão rápido a flexão entra ao começar o golpe
const BO_FLEX_OUT = 0.15;       // e some depois
const V2_SUB = 2;            // subpassos de física por quadro
const V2_GRAVITY = 2600;
const V2_TELEPORT = 140;     // o alvo pulou mais que isso num quadro: arrasta o corpo inteiro junto

class ActiveBody {
  constructor(R) {
    this.R = R;
    this.staff = LONG_WEAPONS.has(R.weapon) ? R.spearLen : 0;
    this.sm = R.staffMass || STAFF_MASS; // massa de cada ponta do bastão
    this.bo = R.weapon === 'bo';
    // pontas do bastão: s0 (de trás) e s1 (da frente)
    this.nodes = this.staff ? ['s0', 's1'] : [];
    this.names = V2_JOINTS.concat(this.nodes);
    this.mus = {};
    for (const j of V2_JOINTS) this.mus[j] = V2_MUSCLE[j];
    for (const n of this.nodes) this.mus[n] = STAFF_MUSCLE;
    this.bend = { th: null, s: 0, vs: 0, c: 0, vc: 0 }; // curva em S (giro) e vibração (impacto)
    this.p = {}; this.v = {}; this.o = {}; this.t = {}; this.tv = {};
    for (const j of this.names) { this.p[j] = [0, 0]; this.v[j] = [0, 0]; this.o[j] = [0, 0]; this.t[j] = [0, 0]; this.tv[j] = [0, 0]; }
    this.ready = false;
    this.hitTone = 1;        // cai no golpe recebido e volta aos poucos
    this.flex = 0;           // 1 = bambu pode vergar (golpeando), 0 = reto
    this.grips = [];         // mãos presas ao bastão: [mão, distância desde a ponta de trás]
    this.knee = { kF: 1, kB: 1 };
    this.bones = [
      ['hip', 'neck', R.torso], ['neck', 'head', R.hr + 2],
      ['neck', 'eF', R.ua], ['eF', 'hF', R.fa], ['neck', 'eB', R.ua], ['eB', 'hB', R.fa],
      ['hip', 'kF', R.th], ['kF', 'fF', R.sh], ['hip', 'kB', R.th], ['kB', 'fB', R.sh],
    ];
    const lw = R.lw / 2;
    this.rad = { hip: lw + 2, neck: R.tw / 2, head: R.hr, eF: lw, hF: lw, eB: lw, hB: lw, kF: lw, fF: 0, kB: lw, fB: 0 };
    for (const n of this.nodes) this.rad[n] = 3;
  }

  target(T, j) {
    if (j === 's0') return T.butt || T.hF;
    if (j === 's1') return T.tip || T.hF;
    return T[j];
  }
  mass(j) { return j[0] === 's' ? this.sm : V2_MASS[j]; }

  reset(T) {
    for (const j of this.names) {
      const q = this.target(T, j);
      this.p[j][0] = this.t[j][0] = q[0]; this.p[j][1] = this.t[j][1] = q[1];
      this.v[j][0] = this.v[j][1] = this.tv[j][0] = this.tv[j][1] = 0;
    }
    this.ready = true;
  }

  // arrasta tudo junto (teleporte, troca de round, reposicionamento do treino)
  shift(dx, dy) {
    for (const j of this.names) { this.p[j][0] += dx; this.p[j][1] += dy; this.t[j][0] += dx; this.t[j][1] += dy; }
  }

  // golpe recebido: as juntas perto do impacto ganham velocidade e os músculos amolecem
  hit(px, py, vx, vy) {
    if (!this.ready) return;
    for (const j of this.names) {
      const d = Math.hypot(this.p[j][0] - px, this.p[j][1] - py);
      const w = clamp(1.3 - d / 110, 0.1, 1.3) / Math.sqrt(this.mass(j));
      this.v[j][0] += vx * w; this.v[j][1] += vy * w;
    }
    this.hitTone = Math.min(this.hitTone, 0.35);
  }

  tone(F) {
    let k = V2_TONE[F.st] !== undefined ? V2_TONE[F.st] : 1;
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F);
      // preparo firme, impacto duro (a pose bate na hora certa), recuperação solta (embalo)
      if (mv) k = F.mf < mv.s ? 1.35 : F.mf < mv.s + mv.a + 2 ? 2.1 : 1;
    }
    return k * this.hitTone;
  }

  // lado em que o joelho da pose-alvo dobra (para o corpo não inverter a articulação)
  kneeSides(T) {
    for (const [k, f] of [['kF', 'fF'], ['kB', 'fB']]) {
      const hx = T.hip[0], hy = T.hip[1];
      const c = (T[f][0] - hx) * (T[k][1] - hy) - (T[f][1] - hy) * (T[k][0] - hx);
      if (Math.abs(c) > 20) this.knee[k] = Math.sign(c);
    }
  }

  // impacto do bastão: o bambu dá uma vibrada (só aparece se estiver golpeando)
  staffHit(dir, power) {
    if (this.bo) this.bend.vc += dir * power;
  }

  // flexão do bambu: a curva em S segue a velocidade de giro do bastão; a vibração é uma mola rápida
  stepBend() {
    const a = this.p.s0, b = this.p.s1, B = this.bend;
    const th = Math.atan2(b[1] - a[1], b[0] - a[0]);
    let om = 0;
    if (B.th !== null) om = Math.atan2(Math.sin(th - B.th), Math.cos(th - B.th)) / DT;
    B.th = th;
    const max = BO_BEND_MAX * this.staff;
    const eq = clamp(om * BO_BEND_PER_SPIN * this.staff, -max, max);
    const w = TAU * BO_RING_HZ, z = BO_RING_DAMP, h = DT / 2;
    for (let i = 0; i < 2; i++) {
      B.vs += (w * w * (eq - B.s) - 2 * z * w * B.vs) * h; B.s += B.vs * h;
      B.vc += (-w * w * B.c - 2 * z * w * B.vc) * h; B.c += B.vc * h;
    }
    B.s = clamp(B.s, -max, max); B.c = clamp(B.c, -max, max);
  }

  // curva desenhada do bambu: reta entre as pontas físicas + desvio perpendicular (no máximo 5%)
  staffCurve(shakeX) {
    const a = this.p.s0, b = this.p.s1, B = this.bend, L = this.staff;
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    // a curva gira em volta das mãos (onde o bastão é segurado)
    const c = this.grips.length ? this.grips.reduce((acc, g) => acc + g[1], 0) / this.grips.length / L : 0.5;
    const ext = Math.max(c, 1 - c) || 1;
    const k = this.flex;
    const pts = [];
    for (let i = 0; i < BO_DRAW_NODES; i++) {
      const u = i / (BO_DRAW_NODES - 1), r = (u - c) / ext, r2 = r * r;
      const off = k * (-B.s * Math.sign(r) * r2 + B.c * r2); // pontas para trás no giro; vibração nas duas pontas
      pts.push([a[0] + dx * u + nx * off + shakeX, a[1] + dy * u + ny * off]);
    }
    return pts;
  }

  // mãos no bastão: a distância de cada pegada medida na pose-alvo
  gripsFrom(T) {
    this.grips.length = 0;
    if (!this.staff || !T.tip) return;
    const dx = T.tip[0] - T.butt[0], dy = T.tip[1] - T.butt[1], L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L;
    for (const h of ['hF', 'hB']) {
      const rx = T[h][0] - T.butt[0], ry = T[h][1] - T.butt[1];
      const along = rx * ux + ry * uy, off = Math.abs(rx * uy - ry * ux);
      if (off < 9 && along > -4 && along < L + 4) this.grips.push([h, along]);
    }
  }

  step(F, T, live) {
    // primeiro quadro ou reposicionamento (round novo, treino, teleporte): recomeça na pose-alvo
    if (!this.ready || Math.hypot(T.hip[0] - this.t.hip[0], T.hip[1] - this.t.hip[1]) > V2_TELEPORT) this.reset(T);
    for (const j of this.names) {
      const q = this.target(T, j);
      this.tv[j][0] = (q[0] - this.t[j][0]) / DT; this.tv[j][1] = (q[1] - this.t[j][1]) / DT;
      this.t[j][0] = q[0]; this.t[j][1] = q[1];
    }
    if (!live) return; // pausa de impacto: o corpo congela junto com a luta
    this.kneeSides(T);
    this.gripsFrom(T);
    this.hitTone = approach(this.hitTone, 1, 0.03);
    const attacking = F.st === 'attack' || F.st === 'cine';
    this.flex = approach(this.flex, attacking ? 1 : 0, attacking ? BO_FLEX_IN : BO_FLEX_OUT);
    const tone = Math.max(0, this.tone(F));
    const loose = V2_LOOSE.has(F.st);
    const grounded = F.st === 'down' || F.st === 'koDown';
    const g = loose ? V2_GRAVITY : V2_GRAVITY * 0.06;
    const h = DT / V2_SUB;
    const tc = loose && !grounded ? this.targetCom() : null;
    for (let s = 0; s < V2_SUB; s++) {
      const back = 1 - (s + 1) / V2_SUB; // o alvo anda em linha reta dentro do quadro
      for (const j of this.names) {
        const [f, z] = this.mus[j];
        const w = TAU * f * tone;
        const P = this.p[j], V = this.v[j], O = this.o[j], Tj = this.t[j], TV = this.tv[j];
        const tx = Tj[0] - TV[0] * DT * back, ty = Tj[1] - TV[1] * DT * back;
        V[0] += (w * w * (tx - P[0]) + 2 * z * w * (TV[0] - V[0])) * h;
        V[1] += (w * w * (ty - P[1]) + 2 * z * w * (TV[1] - V[1]) + g) * h;
        if (tone < 0.05) { V[0] *= 0.997; V[1] *= 0.997; }
        O[0] = P[0]; O[1] = P[1];
        P[0] += V[0] * h; P[1] += V[1] * h;
      }
      for (let it = 0; it < 6; it++) this.solve(F, loose, grounded, it === 5);
      // no ar o centro de massa segue a trajetória da simulação; caído, só acompanha o deslize
      if (tc) this.moveCom(tc[0], tc[1], 1);
      else if (grounded) { const c = this.com(), t2 = this.targetCom(); this.moveCom(t2[0], c[1], 0.06); }
      for (const j of this.names) {
        this.v[j][0] = (this.p[j][0] - this.o[j][0]) / h;
        this.v[j][1] = (this.p[j][1] - this.o[j][1]) / h;
      }
    }
    // as correções do centro de massa não viram velocidade acumulada
    if (tc) this.matchComVel();
    if (this.bo) this.stepBend();
  }

  solve(F, loose, grounded, last) {
    const R = this.R;
    for (const [a, b, L] of this.bones) this.link(a, b, L);
    this.link('hip', 'head', R.torso + R.hr * 0.6, -1);
    this.link('hip', 'fF', (R.th + R.sh) * 0.32, -1);
    this.link('hip', 'fB', (R.th + R.sh) * 0.32, -1);
    this.link('neck', 'hF', (R.ua + R.fa) * 0.35, -1);
    this.link('neck', 'hB', (R.ua + R.fa) * 0.35, -1);
    if (this.staff) {
      this.link('s0', 's1', this.staff);
      for (const [hand, along] of this.grips) this.grip(hand, along);
      // braços de novo depois das pegadas: a mão fica no bastão sem esticar o braço
      for (const [a, b, L] of this.bones.slice(2, 6)) this.link(a, b, L);
      this.link('s0', 's1', this.staff);
    }
    this.ground(loose ? (grounded ? 0.5 : 0.8) : 0);
    if (!last) return;
    this.hinge('hip', 'kF', 'fF', this.knee.kF);
    this.hinge('hip', 'kB', 'fB', this.knee.kB);
  }

  // distância fixa entre duas partículas (mode < 0: só impede de chegarem perto demais)
  link(a, b, L, mode = 0) {
    const pa = this.p[a], pb = this.p[b];
    const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
    const d = Math.hypot(dx, dy) || 1e-6;
    if (mode < 0 && d >= L) return;
    const wa = 1 / this.mass(a), wb = 1 / this.mass(b), k = (d - L) / d / (wa + wb);
    pa[0] += dx * k * wa; pa[1] += dy * k * wa;
    pb[0] -= dx * k * wb; pb[1] -= dy * k * wb;
  }

  // mão presa num ponto do bastão: mão e bastão se puxam (o bastão pesa mais que a mão)
  grip(hand, along) {
    const t = along / this.staff;
    const A = this.p.s0, B = this.p.s1, H = this.p[hand];
    const qx = A[0] + (B[0] - A[0]) * t, qy = A[1] + (B[1] - A[1]) * t;
    const wH = 1 / V2_MASS[hand], wA = 1 / this.sm, wB = 1 / this.sm;
    const W = wH + (1 - t) * (1 - t) * wA + t * t * wB;
    const lx = (H[0] - qx) / W, ly = (H[1] - qy) / W;
    H[0] -= wH * lx; H[1] -= wH * ly;
    A[0] += (1 - t) * wA * lx; A[1] += (1 - t) * wA * ly;
    B[0] += t * wB * lx; B[1] += t * wB * ly;
  }

  // o joelho fica do mesmo lado da linha quadril–pé que na pose-alvo
  hinge(root, mid, end, side) {
    const r = this.p[root], m = this.p[mid], e = this.p[end];
    const c = (e[0] - r[0]) * (m[1] - r[1]) - (e[1] - r[1]) * (m[0] - r[0]);
    if (Math.sign(c) === side || Math.abs(c) < 1) return;
    const dx = e[0] - r[0], dy = e[1] - r[1], L2 = dx * dx + dy * dy || 1;
    const u = ((m[0] - r[0]) * dx + (m[1] - r[1]) * dy) / L2;
    const px = r[0] + dx * u, py = r[1] + dy * u;
    m[0] = 2 * px - m[0]; m[1] = 2 * py - m[1];
  }

  ground(friction) {
    for (const j of this.names) {
      const P = this.p[j], O = this.o[j], lim = -this.rad[j];
      if (P[1] > lim) {
        P[1] = lim;
        // atrito só no corpo solto (caído arrasta no chão); em pé os passos já plantam os pés
        if (friction > 0) P[0] = lerp(P[0], O[0], friction * 0.5);
      }
    }
  }

  com() {
    let x = 0, y = 0, m = 0;
    for (const j of V2_JOINTS) { const w = V2_MASS[j]; x += this.p[j][0] * w; y += this.p[j][1] * w; m += w; }
    return [x / m, y / m];
  }
  targetCom() {
    let x = 0, y = 0, m = 0;
    for (const j of V2_JOINTS) { const w = V2_MASS[j]; x += this.t[j][0] * w; y += this.t[j][1] * w; m += w; }
    return [x / m, y / m];
  }
  // leva o centro de massa até (x, y) sem criar velocidade (move também a posição anterior)
  moveCom(x, y, k) {
    const c = this.com(), dx = (x - c[0]) * k, dy = (y - c[1]) * k;
    for (const j of this.names) { this.p[j][0] += dx; this.p[j][1] += dy; this.o[j][0] += dx; this.o[j][1] += dy; }
  }
  // no ar, a velocidade do conjunto é a da simulação; sobra só o giro e o chacoalhar internos
  matchComVel() {
    let vx = 0, vy = 0, tx = 0, ty = 0, m = 0;
    for (const j of V2_JOINTS) { const w = V2_MASS[j]; vx += this.v[j][0] * w; vy += this.v[j][1] * w; tx += this.tv[j][0] * w; ty += this.tv[j][1] * w; m += w; }
    const dx = (tx - vx) / m, dy = (ty - vy) / m;
    for (const j of this.names) { this.v[j][0] += dx; this.v[j][1] += dy; }
  }

  skel(T, shakeX) {
    const p = this.p;
    const S = { face: T.face, X: T.X, Y: T.Y, P: T.P, R: this.R };
    for (const j of V2_JOINTS) S[j] = [p[j][0] + shakeX, p[j][1]];
    S.sh = [lerp(S.neck[0], S.hip[0], 0.07), lerp(S.neck[1], S.hip[1], 0.07)];
    if (this.staff && T.tip) {
      if (this.bo) {
        S.staffPts = this.staffCurve(shakeX);
        S.butt = S.staffPts[0]; S.tip = S.staffPts[S.staffPts.length - 1];
      } else { S.butt = [p.s0[0] + shakeX, p.s0[1]]; S.tip = [p.s1[0] + shakeX, p.s1[1]]; }
    }
    return S;
  }
}

// pés procedurais: na locomoção cada pé fica plantado onde pisou e dá um passo em arco quando o
// corpo se afasta demais da postura (sem deslizar). O quadril sobe um pouco a cada passada.
const V2_PLANT = new Set(['idle', 'walk', 'run', 'block', 'brake', 'land', 'blockstun']);
const V2_UPPER = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'butt', 'tip'];

class FootPlanter {
  constructor() { this.on = false; this.feet = [{ x: 0, sw: null }, { x: 0, sw: null }]; this.last = 1; this.hipX = 0; }

  update(F, T, body, R) {
    // reposicionamento (início de round, treino, cinemática): os pés plantados vão junto
    if (this.on && Math.abs(T.hip[0] - this.hipX) > V2_TELEPORT) for (const ft of this.feet) { ft.x += T.hip[0] - this.hipX; if (ft.sw) { ft.sw.from += T.hip[0] - this.hipX; } }
    this.hipX = T.hip[0];
    if (!V2_PLANT.has(F.st) || F.y < -1) { this.on = false; return; }
    const keys = [['fF', 'kF'], ['fB', 'kB']];
    if (!this.on) {
      // começa plantando onde os pés estão agora (sem pulo de pose)
      keys.forEach(([f], i) => { this.feet[i].x = body.ready ? body.p[f][0] : T[f][0]; this.feet[i].sw = null; });
      this.on = true;
    }
    const speed = Math.abs(F.vx), run = F.st === 'run' || speed > 480, moving = speed > 40;
    // em movimento a base fecha (passada natural); parado volta à base larga da guarda
    const narrow = run ? 0.3 : moving ? 0.5 : 1;
    const lead = clamp(F.vx * (run ? 0.07 : 0.09), -60, 60);
    const goals = keys.map(([f]) => T.hip[0] + (T[f][0] - T.hip[0]) * narrow + lead);
    let bob = 0;
    keys.forEach(([f], i) => {
      const ft = this.feet[i];
      if (ft.sw) {
        const sw = ft.sw;
        sw.u = Math.min(1, sw.u + DT / sw.dur);
        sw.to = goals[i] + lead * 0.35; // o destino acompanha o corpo enquanto o pé está no ar
        const e = Ease.sine(sw.u);
        T[f] = [lerp(sw.from, sw.to, e), -sw.h * Math.sin(Math.PI * sw.u)];
        bob = Math.max(bob, Math.sin(Math.PI * sw.u));
        if (sw.u >= 1) { ft.x = sw.to; ft.sw = null; }
      } else T[f] = [ft.x, 0];
    });
    // próximo passo: o pé mais longe da postura, alternando, só com o outro no chão
    if (!this.feet[0].sw && !this.feet[1].sw) {
      const d = this.feet.map((ft, i) => Math.abs(ft.x - goals[i]));
      const th = run ? 26 : moving ? 16 : 22;
      let i = d[0] >= d[1] ? 0 : 1;
      if (moving && d[1 - i] > th * 0.7 && this.last === i) i = 1 - i; // alterna as pernas
      if (d[i] > th) {
        this.feet[i].sw = { from: this.feet[i].x, to: goals[i], u: 0, dur: run ? 0.13 : moving ? 0.19 : 0.15, h: run ? 26 : moving ? 13 : 7 };
        this.last = i;
      }
    }
    // a passada levanta o tronco (e tudo o que ele carrega)
    const lift = bob * (run ? 6 : 3);
    for (const j of V2_UPPER) if (T[j]) T[j] = [T[j][0], T[j][1] - lift];
    // joelhos de novo por IK, sempre dobrando para a frente do corpo (mesmo com o pé atrás do quadril)
    const side = -(Math.sign(F.face) || 1);
    for (const [f, k] of keys) {
      let r = ik(T.hip[0], T.hip[1], T[f][0], T[f][1], R.th, R.sh, 1);
      const c = (T[f][0] - T.hip[0]) * (r[1] - T.hip[1]) - (T[f][1] - T.hip[1]) * (r[0] - T.hip[0]);
      if ((c >= 0 ? 1 : -1) !== side) r = ik(T.hip[0], T.hip[1], T[f][0], T[f][1], R.th, R.sh, -1);
      T[k] = [r[0], r[1]];
    }
  }
}

// vista do motor 2.0: a mesma mistura de animações vira só o ALVO; quem desenha é o corpo físico
class FighterViewV2 extends FighterView {
  setChar(F) {
    this.body = new ActiveBody(CHARS[F.char].R);
    this.planter = new FootPlanter();
    this.rings = CHARS[F.char].R.weapon === 'shakujo' ? new StaffRings() : null;
    // correntes do carcereiro: elos com física presos às mãos
    this.chains = CHARS[F.char].R.weapon === 'chains' ? new HellChains(CHARS[F.char].look.chains, CHARS[F.char].R) : null;
    super.setChar(F);
  }

  // golpe do próprio bastão acertou (ou foi bloqueado): o bambu vibra na mão
  staffHit(e) {
    const B = this.body;
    if (!B.bo) return;
    // só se o contato foi no bastão (chute não faz o bambu vibrar)
    const a = B.p.s0, b = B.p.s1, dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    const u = clamp(((e.px - a[0]) * dx + (e.py - a[1]) * dy) / L2, 0, 1);
    if (Math.hypot(e.px - (a[0] + dx * u), e.py - (a[1] + dy * u)) < 60) B.staffHit(e.dir || 1, 160 + Math.min(e.dmg || 30, 120) * 2.5);
  }

  impulse(e, dmg) {
    super.impulse(e, dmg);
    const m = 260 + Math.min(dmg, 160) * 7;
    this.body.hit(e.px, e.py, (e.dir || 1) * m, -m * (e.launch ? 0.9 : 0.3));
  }

  // locomoção: o tronco usa a pose base (ou a de corrida) inclinada pela velocidade; os pés e o
  // balanço dos braços vêm da física
  locoPose(F, run, out) {
    out.set(run ? this.C.runPose : this.C.seed);
    const dir = F.vx * F.face >= 0 ? 1 : -1;
    out[VI.ln] += clamp(Math.abs(F.vx) / 60, 0, run ? 6 : 4) * dir + this.hurt * 8;
    out[VI.hy] += this.hurt * 6;
    const g = this.C.look.gait && this.C.look.gait[run ? 'run' : 'walk'];
    if (g && g.fn) g.fn(out, (this.t / 60) % 1, dir, this);
  }

  step(F, frozen) {
    const C = this.C;
    this.t++;
    this.hurt = F.hpMax ? clamp(1 - (F.hp / F.hpMax) * 2.2, 0, 1) : 0;
    this.outline = F.armorT ? '#ff8a2a' : null;
    if (frozen && this.hitShake > 0) { this.hitShake--; this.shakeX = (this.t % 2 ? 1 : -1) * (this.hitAmp || 4); }
    else { this.shakeX = 0; if (!frozen) this.hitShake = 0; }
    this.flash = Math.max(0, this.flash - 0.14);
    const ice = F.st === 'frozen';
    if (ice) this.disp[PX.tint] = Math.min(1, this.disp[PX.tint] + 0.25);
    else {
      if (F.anim !== this.curAnim || F.aseq !== this.curSeq) {
        this.from.set(this.disp);
        const A = C.anims[F.anim];
        this.blendN = A ? Math.max(1, A.blend) : (F.anim === 'idle' ? 8 : 6);
        this.blendT = 0;
        this.curAnim = F.anim; this.curSeq = F.aseq;
      }
      const tgt = this.tgt;
      if (F.anim === 'idle') this.idlePose(tgt);
      else if (F.anim === 'walk' || F.anim === 'run') this.locoPose(F, F.anim === 'run', tgt);
      else {
        const A = C.anims[F.anim];
        if (A) sampleAnim(A, F.af, tgt);
        else tgt.set(C.seed);
      }
      for (let i = 0; i < NP; i++) if (IS_WRAP[i]) tgt[i] = unwrapNear(tgt[i], this.disp[i]);
      tgt[PX.turn] = unwrapTurn(tgt[PX.turn], this.disp[PX.turn]);
      if (this.blendT < this.blendN) {
        this.blendT++;
        blendPose(this.from, tgt, Ease.sine(this.blendT / this.blendN), this.raw);
      } else this.raw.set(tgt);
      this.disp.set(this.raw);
      this.face = approach(this.face, F.face, 0.28);
    }
    this.lastX = F.x;
    const fx = Math.abs(this.face) < 0.06 ? 0.06 * sgn(this.face || F.face) : this.face;
    const T = solvePose(this.disp, this.R, F.x, F.y, fx);
    T.P = Float32Array.from(this.disp);
    if (!ice) this.planter.update(F, T, this.body, this.R);
    this.body.step(F, T, !frozen && !ice);
    const S = this.body.skel(T, this.shakeX);
    // lâmina ou flecha curta da pose: vai na mão física, com a direção e o comprimento da pose
    if (T.swTip && T.swBase) {
      const h = Math.hypot(T.swBase[0] - T.hB[0], T.swBase[1] - T.hB[1]) < 1 ? S.hB : S.hF;
      S.swBase = h; S.swTip = [h[0] + T.swTip[0] - T.swBase[0], h[1] + T.swTip[1] - T.swBase[1]];
    }
    if (this.chains) this.chains.step(F, T, S, !frozen && !ice, this.shakeX);
    this.Sprev = this.S;
    const trailTo = F.st === 'attack' || F.st === 'cine' ? 1 : (C.anims[F.anim] || {}).trail || TRAIL_LOCO;
    this.trailK = approach(this.trailK, trailTo, 0.12);
    S.trail = this.trailK;
    this.S = S;
    if (!this.Sprev) this.Sprev = S;
    this.hist.unshift(S);
    if (this.hist.length > 16) this.hist.pop();
    this.stepAccessories(F, S);
    if (!frozen) this.bleed(F, S);
    // shakujō: as argolas balançam e tilintam quando o bastão sacode
    if (this.rings && S.tip && !frozen) {
      const shake = this.rings.step(S.tip);
      if (shake > 22 && this.rings.cool === 0 && typeof Sound !== 'undefined') { Sound.sfx('jingle', clamp(shake / 60, 0.25, 0.9)); this.rings.cool = 9; }
    }
    if (this.rings) S.rings = this.rings.a;
  }
}

// argolas do shakujō: cada uma é um pêndulo preso na ponta do bastão, sacudido pela aceleração
// dela (no referencial da ponta); quando batem forte, tilintam
const RING_N = 6;
const RING_LEN = 10;
class StaffRings {
  constructor() { this.a = new Float32Array(RING_N); this.w = new Float32Array(RING_N); this.prev = null; this.vel = [0, 0]; this.cool = 0; }
  step(tip) {
    if (!this.prev) { this.prev = tip.slice(); return 0; }
    const vx = (tip[0] - this.prev[0]) / DT, vy = (tip[1] - this.prev[1]) / DT;
    let ax = (vx - this.vel[0]) / DT, ay = (vy - this.vel[1]) / DT;
    const am = Math.hypot(ax, ay);
    if (am > 60000 || Math.hypot(vx, vy) > 6000) { ax = ay = 0; } // teleporte: não chacoalha
    this.prev = tip.slice(); this.vel = [vx, vy];
    let shake = 0;
    const h = DT / 2, g = V2_GRAVITY;
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < RING_N; i++) {
        const a = this.a[i];
        const acc = -((g + ay) * Math.sin(a) + ax * Math.cos(a)) / RING_LEN - 5 * this.w[i];
        this.w[i] += acc * h; this.a[i] += this.w[i] * h;
        shake = Math.max(shake, Math.abs(this.w[i]));
      }
    }
    if (this.cool > 0) this.cool--;
    return shake;
  }
}

// cada personagem escolhe o motor da vista (2 = corpo físico)
function makeFighterView(F, slot) {
  return CHARS[F.char] && CHARS[F.char].engine === 2 ? new FighterViewV2(F, slot) : new FighterView(F, slot);
}
