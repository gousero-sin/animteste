// Boneco de pano (só visual): lançado, nocauteado ou caído, o corpo vira partículas ligadas por
// ossos de comprimento fixo. No ar o centro de massa segue a trajetória da simulação e o resto é
// inércia pura (gira, chicoteia, sacode); no chão entra a gravidade e o corpo desaba de verdade.
'use strict';

const RAG_JOINTS = ['hip', 'neck', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'];
const RAG_MASS = { hip: 3, neck: 2.2, head: 1.6, eF: 0.6, hF: 0.4, eB: 0.6, hB: 0.4, kF: 1, fF: 0.7, kB: 1, fB: 0.7 };
const RAG_STATES = new Set(['juggle', 'ko', 'koDown', 'down']);
const RAG_GRAVITY = 2600;

class Ragdoll {
  constructor(R) {
    this.R = R;
    this.p = {}; this.q = {};
    for (const j of RAG_JOINTS) { this.p[j] = [0, 0]; this.q[j] = [0, 0]; }
    this.on = false;
    this.fade = 0;     // 1 = só boneco de pano; desce até 0 ao levantar
    this.last = null;  // último esqueleto produzido (para misturar na saída)
    this.bones = [
      ['hip', 'neck', R.torso], ['neck', 'head', R.hr + 2],
      ['neck', 'eF', R.ua], ['eF', 'hF', R.fa], ['neck', 'eB', R.ua], ['eB', 'hB', R.fa],
      ['hip', 'kF', R.th], ['kF', 'fF', R.sh], ['hip', 'kB', R.th], ['kB', 'fB', R.sh],
    ];
    const lw = R.lw / 2;
    this.rad = { hip: lw + 2, neck: R.tw / 2, head: R.hr, eF: lw, hF: lw, eB: lw, hB: lw, kF: lw, fF: lw, kB: lw, fB: lw };
  }

  // começa a partir do esqueleto atual (posição) e do anterior (velocidade)
  start(S, Sprev) {
    for (const j of RAG_JOINTS) {
      const a = S[j], b = (Sprev && Sprev[j]) || a;
      this.p[j][0] = a[0]; this.p[j][1] = a[1];
      this.q[j][0] = b[0]; this.q[j][1] = b[1];
    }
    // arma presa ao antebraço com o ângulo do momento
    const fa = Math.atan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]);
    this.spear = S.tip ? {
      a: Math.atan2(S.tip[1] - S.butt[1], S.tip[0] - S.butt[0]) - fa,
      grip: Math.hypot(S.hF[0] - S.butt[0], S.hF[1] - S.butt[1]),
      len: Math.hypot(S.tip[0] - S.butt[0], S.tip[1] - S.butt[1]),
    } : null;
    this.blade = S.swTip ? {
      a: Math.atan2(S.swTip[1] - S.swBase[1], S.swTip[0] - S.swBase[0]) - fa,
      len: Math.hypot(S.swTip[0] - S.swBase[0], S.swTip[1] - S.swBase[1]),
    } : null;
    this.on = true;
    this.fade = 1;
    this.simPrev = null;
    this.wasGrounded = false;
  }

  // empurrão num ponto (golpe): as juntas perto do impacto ganham velocidade
  hit(px, py, vx, vy) {
    if (!this.on) return;
    for (const j of RAG_JOINTS) {
      const d = Math.hypot(this.p[j][0] - px, this.p[j][1] - py);
      const k = clamp(1.25 - d / 120, 0.15, 1.25) * DT;
      this.q[j][0] -= vx * k; this.q[j][1] -= vy * k;
    }
  }

  com() {
    let x = 0, y = 0, m = 0;
    for (const j of RAG_JOINTS) { const w = RAG_MASS[j]; x += this.p[j][0] * w; y += this.p[j][1] * w; m += w; }
    return [x / m, y / m];
  }
  shift(dx, dy) {
    for (const j of RAG_JOINTS) { this.p[j][0] += dx; this.p[j][1] += dy; this.q[j][0] += dx; this.q[j][1] += dy; }
  }

  // distância fixa entre duas juntas (com as massas dividindo a correção)
  link(a, b, L, mode = 0) {
    const pa = this.p[a], pb = this.p[b];
    const dx = pb[0] - pa[0], dy = pb[1] - pa[1];
    const d = Math.hypot(dx, dy) || 1e-6;
    if (mode < 0 && d >= L) return; // só impede de chegar perto demais
    const wa = 1 / RAG_MASS[a], wb = 1 / RAG_MASS[b], k = (d - L) / d / (wa + wb);
    pa[0] += dx * k * wa; pa[1] += dy * k * wa;
    pb[0] -= dx * k * wb; pb[1] -= dy * k * wb;
  }

  // joelho dobra para a frente do corpo, cotovelo para trás (espelha se inverter)
  hinge(root, mid, end, fwd, sign) {
    const r = this.p[root], m = this.p[mid], e = this.p[end];
    const dx = e[0] - r[0], dy = e[1] - r[1], L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L;
    const cx = (r[0] + e[0]) / 2, cy = (r[1] + e[1]) / 2;
    const kx = m[0] - cx, ky = m[1] - cy;
    const along = kx * ux + ky * uy, px = kx - along * ux, py = ky - along * uy;
    if ((px * fwd[0] + py * fwd[1]) * sign >= -2) return;
    m[0] = cx + along * ux - px; m[1] = cy + along * uy - py;
  }

  ground(friction) {
    for (const j of RAG_JOINTS) {
      const p = this.p[j], q = this.q[j], r = this.rad[j];
      if (p[1] > -r) {
        const vy = p[1] - q[1];
        p[1] = -r;
        q[1] = p[1] + vy * 0.18;               // quase sem quique
        q[0] = p[0] - (p[0] - q[0]) * friction; // atrito no chão
      }
    }
  }

  // velocidade média (por quadro) do centro de massa
  comVel() {
    let x = 0, y = 0, m = 0;
    for (const j of RAG_JOINTS) { const w = RAG_MASS[j]; x += (this.p[j][0] - this.q[j][0]) * w; y += (this.p[j][1] - this.q[j][1]) * w; m += w; }
    return [x / m, y / m];
  }
  // troca a velocidade do centro de massa (mantém só o giro e o chacoalhar internos)
  setComVel(vx, vy) {
    const [cx, cy] = this.comVel();
    for (const j of RAG_JOINTS) { this.q[j][0] += cx - vx; this.q[j][1] += cy - vy; }
  }

  // tônus muscular: puxa os membros para a pose animada, girada para a orientação real do corpo
  // (o lutador vivo se encolhe e se protege; o nocauteado fica mole)
  tone(A, k) {
    if (!A || k <= 0) return;
    const p = this.p;
    const ar = Math.atan2(p.neck[1] - p.hip[1], p.neck[0] - p.hip[0]);
    const aa = Math.atan2(A.neck[1] - A.hip[1], A.neck[0] - A.hip[0]);
    const c = Math.cos(ar - aa), sn = Math.sin(ar - aa);
    for (const j of RAG_JOINTS) {
      if (j === 'hip' || j === 'neck') continue;
      const dx = A[j][0] - A.hip[0], dy = A[j][1] - A.hip[1];
      const tx = p.hip[0] + c * dx - sn * dy, ty = p.hip[1] + sn * dx + c * dy;
      p[j][0] += (tx - p[j][0]) * k; p[j][1] += (ty - p[j][1]) * k;
    }
  }

  step(F, A) {
    const s = this.R.s;
    const grounded = F.st === 'down' || F.st === 'koDown';
    // velocidade real da simulação (para herdar ao tocar o chão)
    const sv = this.simPrev ? [F.x - this.simPrev[0], F.y - this.simPrev[1]] : [0, 0];
    this.simPrev = [F.x, F.y];
    if (grounded && !this.wasGrounded) this.setComVel(sv[0], Math.max(sv[1], 4));
    this.wasGrounded = grounded;
    const damp = grounded ? 0.95 : 0.985;
    const g = grounded ? RAG_GRAVITY : 0;
    for (const j of RAG_JOINTS) {
      const p = this.p[j], q = this.q[j];
      const vx = (p[0] - q[0]) * damp, vy = (p[1] - q[1]) * damp;
      q[0] = p[0]; q[1] = p[1];
      p[0] += vx; p[1] += vy + g * DT * DT;
    }
    const R = this.R;
    const up = [this.p.neck[0] - this.p.hip[0], this.p.neck[1] - this.p.hip[1]];
    const ul = Math.hypot(up[0], up[1]) || 1;
    const face = this.face || 1;
    const fwd = [-up[1] / ul * face, up[0] / ul * face];
    for (let it = 0; it < 6; it++) {
      // no ar o centro de massa fica na trajetória da simulação; no chão só acompanha o deslize
      const c = this.com();
      if (!grounded) this.shift(F.x - c[0], Math.min(F.y - 78 * s, -34 * s) - c[1]);
      else this.shift((F.x - c[0]) * 0.06, 0);
      for (const [a, b, L] of this.bones) this.link(a, b, L);
      this.link('hip', 'head', R.torso + R.hr * 0.6, -1);           // pescoço não dobra até o peito
      this.link('hip', 'fF', (R.th + R.sh) * 0.35, -1);
      this.link('hip', 'fB', (R.th + R.sh) * 0.35, -1);
      this.link('neck', 'hF', (R.ua + R.fa) * 0.4, -1);
      this.link('neck', 'hB', (R.ua + R.fa) * 0.4, -1);
      this.hinge('hip', 'kF', 'fF', fwd, 1);
      this.hinge('hip', 'kB', 'fB', fwd, 1);
      this.ground(grounded ? 0.55 : 0.85);
      if (it === 0) this.tone(A, F.st === 'juggle' ? 0.09 : F.st === 'down' ? 0.025 : 0);
    }
    // as correções não podem virar velocidade acumulada: no ar a trajetória é sempre da simulação
    if (!grounded) this.setComVel(0, 0);
  }

  skel(base, shakeX) {
    const p = this.p, R = this.R;
    const S = { face: base.face, X: base.X, Y: base.Y, P: base.P, R };
    for (const j of RAG_JOINTS) S[j] = [p[j][0] + shakeX, p[j][1]];
    S.sh = [lerp(S.neck[0], S.hip[0], 0.07), lerp(S.neck[1], S.hip[1], 0.07)];
    const fa = Math.atan2(S.hF[1] - S.eF[1], S.hF[0] - S.eF[0]);
    if (this.spear && base.tip) {
      const a = fa + this.spear.a, ux = Math.cos(a), uy = Math.sin(a);
      S.butt = [S.hF[0] - ux * this.spear.grip, S.hF[1] - uy * this.spear.grip];
      S.tip = [S.butt[0] + ux * this.spear.len, S.butt[1] + uy * this.spear.len];
    }
    if (this.blade && base.swTip) {
      const a = fa + this.blade.a;
      S.swBase = S.hF.slice();
      S.swTip = [S.hF[0] + Math.cos(a) * this.blade.len, S.hF[1] + Math.sin(a) * this.blade.len];
    }
    this.last = S;
    return S;
  }
}
