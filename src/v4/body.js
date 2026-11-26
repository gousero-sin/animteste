// Motor 4.0 (Kairos): corpo em cadeia do 3.0 com boneco de pano de verdade. O golpe tem braço de alavanca (acertar
// longe do centro de massa faz o corpo girar); as juntas quicam e arrastam no chão e batem na parede; o pescoço e as
// pernas têm limite de abertura. Continua só visual: as hitboxes vêm da pose.
'use strict';

const K4_SPIN = 0.0016;        // quanto o braço de alavanca do golpe vira giro
const K4_SPIN_MAX = 14;        // giro máximo (rad/s)
const K4_BOUNCE_MIN = 240;     // velocidade de queda a partir da qual a junta quica
const K4_BOUNCE = 0.34;        // restituição no chão
const K4_WALL_BOUNCE = 0.42;   // restituição na parede
const K4_NECK_MAX = 58 * DEG;  // abertura máxima da cabeça em relação ao tronco
const K4_LEG_SPREAD = 1.75;    // abertura máxima das pernas (em comprimentos de coxa)
const K4_SLAM_MIN = 420;       // queda que conta como baque visível
const K4_HEAVY_JOINTS = new Set(['hip', 'neck', 'head']);

class KairosBody extends ChainBody {
  constructor(R) {
    super(R);
    this.slam = 0; this.slamX = 0;  // maior baque deste passo (a vista transforma em poeira e peso)
    this.wallFace = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 1e9;
    this.looseNow = false;
  }

  hit(px, py, vx, vy) {
    super.hit(px, py, vx, vy);
    if (!this.ready) return;
    // braço de alavanca: golpe longe do centro de massa vira rotação do corpo inteiro
    const [cx, cy] = this.com();
    const spin = clamp(((px - cx) * vy - (py - cy) * vx) * K4_SPIN, -K4_SPIN_MAX, K4_SPIN_MAX);
    for (const j of this.names) {
      const P = this.p[j];
      this.v[j][0] += -(P[1] - cy) * spin;
      this.v[j][1] += (P[0] - cx) * spin;
    }
  }

  step(F, T, live) {
    this.slam = 0;
    this.looseNow = V2_LOOSE.has(F.st);
    super.step(F, T, live);
  }

  solve(F, loose, grounded, last) {
    super.solve(F, loose, grounded, last);
    if (loose) {
      this.link('kF', 'kB', this.R.th * K4_LEG_SPREAD, 1);
      this.limitNeck();
    }
  }

  // só afasta quem passou do limite (mode > 0): a junta anda livre até lá
  link(a, b, L, mode = 0) {
    if (mode > 0) {
      const pa = this.p[a], pb = this.p[b];
      if (Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) <= L) return;
      return super.link(a, b, L, 0);
    }
    return super.link(a, b, L, mode);
  }

  limitNeck() {
    const H = this.p.hip, N = this.p.neck, A = this.p.head;
    const torso = Math.atan2(N[1] - H[1], N[0] - H[0]);
    const cur = Math.atan2(A[1] - N[1], A[0] - N[0]);
    const d = wrap180((cur - torso) / DEG) * DEG;
    if (Math.abs(d) <= K4_NECK_MAX) return;
    const L = Math.hypot(A[0] - N[0], A[1] - N[1]);
    const a = torso + Math.sign(d) * K4_NECK_MAX;
    A[0] = N[0] + Math.cos(a) * L; A[1] = N[1] + Math.sin(a) * L;
  }

  // chão com quique e arrasto; parede com batida (só no corpo solto: em pé os passos plantam os pés)
  ground(friction) {
    const h = DT / V2_SUB;
    for (const j of this.names) {
      const P = this.p[j], O = this.o[j], lim = -this.rad[j];
      if (P[1] > lim) {
        const fall = (P[1] - O[1]) / h;
        P[1] = lim;
        if (friction > 0) {
          P[0] = lerp(P[0], O[0], friction * 0.5);
          if (fall > K4_BOUNCE_MIN) O[1] = lim + fall * K4_BOUNCE * h;
          if (fall > this.slam && K4_HEAVY_JOINTS.has(j)) { this.slam = fall; this.slamX = P[0]; }
        }
      }
      if (this.looseNow && Math.abs(P[0]) > this.wallFace) {
        const s = Math.sign(P[0]), hit = (P[0] - O[0]) / h;
        P[0] = s * this.wallFace;
        O[0] = P[0] + hit * K4_WALL_BOUNCE * h;
      }
    }
  }
}
