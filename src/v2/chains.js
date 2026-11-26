// Correntes do Carcereiro do Inferno (motor 2.0, só visual). Cada corrente é uma fila de elos com
// massa (verlet) presa à mão do corpo físico. Solta (comprimento 0 na pose), ela pende e balança com
// o corpo; esticada pela pose (cl/ca, bl/ba), a ponta é levada com força até onde a pose manda — o
// meio da corrente vem atrás, chicoteando — e é ali que o golpe acerta (as hitboxes são da pose).
// A ponta do gancho pode ficar presa fora do corpo: no gancho voando (projétil) ou no oponente que o
// efeito mandar. Elos só esticam até o comprimento (podem embolar), como uma corrente de verdade.
'use strict';

const CHAIN_SUB = 2;          // subpassos por quadro
const CHAIN_ITERS = 7;        // iterações das restrições de comprimento
const CHAIN_GRAV = 2400;
const CHAIN_DAMP = 0.986;     // perda de velocidade dos elos por subpasso
const CHAIN_DRIVE = 0.5;      // quanto a ponta anda até o alvo da pose por subpasso
const CHAIN_REEL = 30;        // quanto a corrente recolhe por quadro ao voltar para a mão
const CHAIN_SLACK = 1.03;     // folga sobre a distância até o alvo (a corrente nunca fica reta como vara)
const CHAIN_FLOOR = -3;       // altura do chão para os elos

class HellChain {
  // n elos, comprimento solto `hang`, peso da ponta (gancho, bola) em relação a um elo
  constructor(n, hang, endMass) {
    this.n = n; this.hang = hang; this.len = hang; this.endW = 1 / endMass;
    this.x = new Float32Array(n); this.y = new Float32Array(n);
    this.px = new Float32Array(n); this.py = new Float32Array(n);
    this.ready = false; this.speed = 0; this.taut = 0;
    this.ax = 0; this.ay = 0;
  }

  reset(ax, ay) {
    const seg = this.len / (this.n - 1);
    for (let i = 0; i < this.n; i++) { this.x[i] = this.px[i] = ax; this.y[i] = this.py[i] = Math.min(CHAIN_FLOOR, ay + i * seg); }
    this.ax = ax; this.ay = ay;
    this.ready = true;
  }

  // a: âncora (a mão); tgt: alvo da ponta pela pose (ou null: solta); pin: ponta presa num ponto (ou null)
  step(a, tgt, pin) {
    if (!this.ready || Math.hypot(a[0] - this.ax, a[1] - this.ay) > V2_TELEPORT) this.reset(a[0], a[1]);
    const n = this.n, X = this.x, Y = this.y, PX_ = this.px, PY = this.py, last = n - 1;
    const end = pin || tgt;
    const want = end ? Math.max(this.hang, Math.hypot(end[0] - a[0], end[1] - a[1]) * CHAIN_SLACK) : this.hang;
    // a corrente estica na hora (o golpe sai) e recolhe aos poucos (volta chacoalhando)
    this.len = want > this.len ? want : approach(this.len, want, CHAIN_REEL);
    const seg = this.len / last;
    const ex0 = X[last], ey0 = Y[last];
    const h = DT / CHAIN_SUB, g = CHAIN_GRAV * h * h;
    for (let s = 0; s < CHAIN_SUB; s++) {
      // a mão anda em linha reta dentro do quadro
      const k = (s + 1) / CHAIN_SUB, hx = lerp(this.ax, a[0], k), hy = lerp(this.ay, a[1], k);
      for (let i = 1; i < n; i++) {
        const vx = (X[i] - PX_[i]) * CHAIN_DAMP, vy = (Y[i] - PY[i]) * CHAIN_DAMP;
        PX_[i] = X[i]; PY[i] = Y[i];
        X[i] += vx; Y[i] += vy + g;
      }
      X[0] = PX_[0] = hx; Y[0] = PY[0] = hy;
      if (pin) { X[last] = pin[0]; Y[last] = pin[1]; }
      else if (tgt) {
        // a ponta vai até a pose; parte do empurrão vira velocidade (embalo), o resto é amortecido
        const dx = (tgt[0] - X[last]) * CHAIN_DRIVE, dy = (tgt[1] - Y[last]) * CHAIN_DRIVE;
        X[last] += dx; Y[last] += dy; PX_[last] += dx * 0.75; PY[last] += dy * 0.75;
      }
      for (let it = 0; it < CHAIN_ITERS; it++) {
        for (let i = 1; i < n; i++) {
          const j = i - 1, dx = X[i] - X[j], dy = Y[i] - Y[j], d = Math.hypot(dx, dy);
          if (d <= seg || d < 1e-6) continue; // elo frouxo: pode embolar
          const wa = j === 0 ? 0 : 1, wb = i === last ? (pin ? 0 : this.endW) : 1;
          if (wa + wb === 0) continue;
          const c = (d - seg) / d / (wa + wb);
          X[j] += dx * c * wa; Y[j] += dy * c * wa;
          X[i] -= dx * c * wb; Y[i] -= dy * c * wb;
        }
        for (let i = 1; i < n; i++) if (Y[i] > CHAIN_FLOOR) { Y[i] = CHAIN_FLOOR; X[i] = lerp(X[i], PX_[i], 0.3); }
      }
    }
    this.ax = a[0]; this.ay = a[1];
    this.speed = Math.hypot(X[last] - ex0, Y[last] - ey0) / DT;
    this.taut = clamp(Math.hypot(X[last] - X[0], Y[last] - Y[0]) / (this.len || 1), 0, 1);
  }

  // corrente esticada de uma vez da mão até um ponto (no congelamento do impacto, sem física)
  snapTo(a, p) {
    if (!this.ready) this.reset(a[0], a[1]);
    const last = this.n - 1, L = Math.hypot(p[0] - a[0], p[1] - a[1]);
    this.len = Math.max(this.len, L * CHAIN_SLACK);
    for (let i = 0; i <= last; i++) {
      const u = i / last, sag = Math.sin(Math.PI * u) * L * 0.04;
      this.x[i] = this.px[i] = lerp(a[0], p[0], u);
      this.y[i] = this.py[i] = Math.min(CHAIN_FLOOR, lerp(a[1], p[1], u) + sag);
    }
    this.ax = a[0]; this.ay = a[1];
  }

  // shift: tremor do impacto (aplicado só no desenho)
  points(shift) {
    const out = [];
    for (let i = 0; i < this.n; i++) out.push([this.x[i] + shift, this.y[i]]);
    return out;
  }
}

// o conjunto do carcereiro: gancho (mão da frente), bola de ferro (mão de trás) e as correntes de
// enfeite (a gola quebrada e a da cintura)
class HellChains {
  constructor(cfg, R) {
    const s = R.s;
    this.hook = new HellChain(cfg.hook.links, cfg.hook.hang * s, 3.2);
    this.ball = new HellChain(cfg.ball.links, cfg.ball.hang * s, 5.5);
    this.extras = [new HellChain(7, 30 * s, 1.6), new HellChain(6, 24 * s, 1.3)];
    this.pinF = null;           // () => [x, y] | null: o gancho preso fora (projétil, oponente no grilhão)
    this.frozen = false;        // estava congelado no quadro anterior (o encaixe do impacto só acontece uma vez)
    this.heatF = 0; this.heatB = 0;
  }

  // pontos presos das correntes de enfeite: frente da gola de ferro e lado da cintura
  extraAnchors(S) {
    const f = Math.sign(S.face) || 1;
    let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
    const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
    const nk = [lerp(S.neck[0], S.head[0], 0.14), lerp(S.neck[1], S.head[1], 0.14)];
    return [
      [nk[0] - uy * f * 9, nk[1] + ux * f * 9],
      [lerp(S.hip[0], S.neck[0], 0.08) - f * 12, lerp(S.hip[1], S.neck[1], 0.08)],
    ];
  }

  // T: esqueleto da pose (alvos), S: esqueleto do corpo físico (onde as correntes ficam presas)
  step(F, T, S, live, shakeX) {
    const glow = T.P[PX.glow];
    if (live) {
      let pin = null;
      if (this.pinF) { pin = this.pinF(); if (!pin) this.pinF = null; }
      this.hook.step([S.hF[0] - shakeX, S.hF[1]], T.tip || null, pin);
      this.ball.step([S.hB[0] - shakeX, S.hB[1]], T.swTip || null, null);
      const ex = this.extraAnchors(S);
      this.extras.forEach((c, i) => c.step([ex[i][0] - shakeX, ex[i][1]], null, null));
      // brasa: as correntes esquentam nos golpes de fogo e quando chicoteiam rápido
      const hot = v => clamp((v - 900) / 2200, 0, 1);
      this.heatF = approach(this.heatF, Math.max(glow, hot(this.hook.speed), pin ? 0.6 : 0), 0.08);
      this.heatB = approach(this.heatB, Math.max(glow, hot(this.ball.speed)), 0.08);
    } else if (this.pinF) {
      // congelado no impacto: a corrente que acabou de prender aparece esticada até o alvo
      const pin = this.pinF();
      if (pin) this.hook.snapTo([S.hF[0] - shakeX, S.hF[1]], pin); else this.pinF = null;
    } else if (!this.frozen && F.st === 'attack') {
      // primeiro quadro congelado do golpe: a ponta chega onde a pose está batendo (é onde a hitbox está)
      if (T.tip) this.hook.snapTo([S.hF[0] - shakeX, S.hF[1]], T.tip);
      if (T.swTip) this.ball.snapTo([S.hB[0] - shakeX, S.hB[1]], T.swTip);
    }
    this.frozen = !live;
    S.chainF = this.hook.points(shakeX);
    S.chainB = this.ball.points(shakeX);
    S.chainX = this.extras.map(c => c.points(shakeX));
    // esticadas pela pose: as pontas também valem para os rastros e o sangue na arma
    if (T.tip) { S.butt = S.hF; S.tip = S.chainF[S.chainF.length - 1]; }
    if (T.swTip) { S.swBase = S.hB; S.swTip = S.chainB[S.chainB.length - 1]; }
  }
}
