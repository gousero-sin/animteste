// Desenho do Telecinético e a MÃO INVISÍVEL (motor 3.0, `look.attach`): a mão espectral é um seguidor físico
// (mola) preso ao corpo. Com `pl`/`pa` na pose (T.puppet) ela vai até lá quase sem atraso, porque é de lá
// que saem as hitboxes; solta, flutua respirando ao lado dele. Ela também vai até o que está segurando, até a
// mão do oponente no desarme e até a própria posição dos golpes em que ela é o projétil (peso, fantasma).
// A forma vem de `aux`: aberta, punho, garra, pinça e palma, misturadas aos poucos. A mão é desenhada
// opaca num canvas à parte e depois colada translúcida, para os dedos não escurecerem onde se sobrepõem;
// por cima, uma segunda colagem em modo aditivo faz o brilho.
// Por cima do stickman: cabelo que flutua para cima (sobe mais quando ele canaliza), venda com o selo aceso,
// túnica ardósia sem mangas com gola alta e costuras rosa, faixa na cintura, calças largas amarradas nos
// joelhos, canelas e antebraços enfaixados. As pontas da venda e os painéis da túnica são pano com física.
'use strict';

const TK_RGB = '255,122,217';
// forma da mão: [dobra do indicador, médio, anelar, mínimo, polegar, abertura dos dedos, ângulo do polegar (rad)]
const TK_SHAPES = [
  [0.1, 0.06, 0.08, 0.14, 0.12, 1, 1.02],    // 0 aberta
  [0.94, 0.96, 0.96, 0.94, 0.62, 0.08, 0.2], // 1 punho
  [0.5, 0.46, 0.46, 0.52, 0.42, 0.85, 0.86], // 2 garra
  [0.34, 0.72, 0.86, 0.9, 0.26, 0.3, 0.42],  // 3 pinça
  [0, 0, 0, 0.02, 0.05, 0.28, 0.66],         // 4 palma
];
// dedos: base (x ao longo da mão, y na largura), comprimento e largura (o polegar sai do lado do pulso)
const TK_FINGERS = [[23, -18, 50, 11.5], [26, -6, 56, 12], [25, 6, 52, 11.5], [21, 17, 40, 10]];
const TK_THUMB = [-6, -23, 44, 13];
const TK_CV_SIZE = 340, TK_CV_RES = 1.5;

let tkHandCv = null;
function tkHandCanvas() {
  if (!tkHandCv) {
    tkHandCv = document.createElement('canvas');
    tkHandCv.width = tkHandCv.height = TK_CV_SIZE;
  }
  return tkHandCv;
}

// a linha de um dedo, em três falanges: quanto mais dobrado, mais curta (foreshortening) e mais fecha
function tkFingerPts(bx, by, len, curl, fan, side) {
  const out = [[bx, by]];
  let a = fan, x = bx, y = by;
  const cuts = [0.44, 0.32, 0.24];
  for (let i = 0; i < 3; i++) {
    const L = len * cuts[i] * (1 - curl * (0.5 + i * 0.16));
    x += Math.cos(a) * L; y += Math.sin(a) * L;
    out.push([x, y]);
    a += side * curl * 0.95;
  }
  return out;
}
function tkPath(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); }

// pinta a mão opaca no canvas à parte (forma = shape), centrada na palma
function tkPaintHand(shape, heat) {
  const cv = tkHandCanvas(), c = cv.getContext('2d');
  const R = TK_CV_RES, C0 = TK_CV_SIZE / 2 / R;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, TK_CV_SIZE, TK_CV_SIZE);
  c.setTransform(R, 0, 0, R, (C0 - 6) * R, C0 * R);
  c.lineCap = 'round'; c.lineJoin = 'round';
  const fingers = TK_FINGERS.map((d, i) => {
    const fan = ((i - 1.5) * 0.17 + (i === 0 ? -0.05 : 0)) * shape[5];
    return { pts: tkFingerPts(d[0], d[1], d[2], shape[i], fan, d[1] < 0 ? 1 : -1), w: d[3], curl: shape[i] };
  });
  const thA = -shape[6];
  const thumb = { pts: tkFingerPts(TK_THUMB[0], TK_THUMB[1], TK_THUMB[2], shape[4], thA, 1).slice(0, 3), w: TK_THUMB[3], curl: shape[4] };
  const all = fingers.concat([thumb]);
  const palm = [[-30, -19], [-8, -27], [24, -24], [31, -8], [31, 8], [25, 23], [-10, 25], [-31, 16]];
  const round = () => {
    c.beginPath();
    for (let i = 0; i < palm.length; i++) {
      const a = palm[i], b = palm[(i + 1) % palm.length];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (i === 0) c.moveTo(m[0], m[1]);
      else c.quadraticCurveTo(a[0], a[1], m[0], m[1]);
    }
    const a = palm[0], b = palm[1];
    c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    c.closePath();
  };
  // o pulso que some: um toco que afina para trás
  const wrist = c.createLinearGradient(-66, 0, -26, 0);
  wrist.addColorStop(0, 'rgba(255,122,217,0)'); wrist.addColorStop(1, 'rgba(255,122,217,1)');
  c.fillStyle = wrist;
  c.beginPath(); c.moveTo(-70, -9); c.lineTo(-26, -18); c.lineTo(-26, 16); c.lineTo(-70, 9); c.closePath(); c.fill();
  // contorno claro
  c.strokeStyle = '#ffd2f1'; c.fillStyle = '#ffd2f1';
  for (const d of all) { c.lineWidth = d.w + 3.2; tkPath(c, d.pts); c.stroke(); }
  c.lineWidth = 3.6; round(); c.fill(); c.stroke();
  // corpo: rosa, mais quente com o calor do golpe
  const g = c.createRadialGradient(4, 0, 4, 2, 0, 46);
  g.addColorStop(0, '#ff8fe0'); g.addColorStop(0.6, '#f457c6'); g.addColorStop(1, '#b92f8c');
  c.fillStyle = g; round(); c.fill();
  c.strokeStyle = '#f252c3';
  for (const d of all) { c.lineWidth = d.w; tkPath(c, d.pts); c.stroke(); }
  // miolo claro em cada dedo
  c.strokeStyle = `rgba(255,214,243,${0.5 + heat * 0.35})`;
  for (const d of all) { c.lineWidth = Math.max(1.5, d.w * 0.3); tkPath(c, d.pts.slice(1)); c.stroke(); }
  // unhas em ponta quando a mão vira garra
  c.fillStyle = '#fff4fc';
  for (const d of all) {
    const k = clamp((d.curl - 0.25) / 0.3, 0, 1) * clamp((0.8 - d.curl) / 0.2, 0, 1);
    if (k <= 0.02) continue;
    const a = d.pts[d.pts.length - 2], b = d.pts[d.pts.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, w = d.w * 0.5;
    c.beginPath(); c.moveTo(b[0] - uy * w, b[1] + ux * w); c.lineTo(b[0] + ux * 13 * k, b[1] + uy * 13 * k); c.lineTo(b[0] + uy * w, b[1] - ux * w); c.closePath(); c.fill();
  }
  // nós dos dedos e linhas da palma
  c.strokeStyle = 'rgba(150,30,110,0.55)'; c.lineWidth = 1.4;
  for (const d of fingers) {
    const p = d.pts[1], q = d.pts[0], L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, nx = -(p[1] - q[1]) / L, ny = (p[0] - q[0]) / L;
    c.beginPath(); c.moveTo(p[0] - nx * d.w * 0.36, p[1] - ny * d.w * 0.36); c.lineTo(p[0] + nx * d.w * 0.36, p[1] + ny * d.w * 0.36); c.stroke();
  }
  c.beginPath(); c.moveTo(-16, -15); c.quadraticCurveTo(4, -6, 22, -15); c.stroke();
  c.beginPath(); c.moveTo(-20, 8); c.quadraticCurveTo(0, -2, 16, 15); c.stroke();
  // o selo no meio da palma
  const seal = c.createRadialGradient(0, 0, 0, 0, 0, 15);
  seal.addColorStop(0, `rgba(255,235,249,${0.55 + heat * 0.35})`); seal.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = seal; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.2;
  c.beginPath(); c.arc(0, 0, 8.5, 0, TAU); c.stroke();
  c.setTransform(1, 0, 0, 1, 0, 0);
  return cv;
}

// cola a mão no mundo: x, y = centro da palma; ang = para onde os dedos apontam; f = lado (polegar para cima)
function drawTkHand(ctx, x, y, ang, f, sc, shape, alpha, heat) {
  if (alpha <= 0.01) return;
  const cv = tkPaintHand(shape, heat), Z = sc / TK_CV_RES, half = TK_CV_SIZE / 2;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang); ctx.scale(Z, Z * f);
  ctx.globalAlpha = alpha;
  ctx.drawImage(cv, -half, -half);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = alpha * (0.05 + heat * 0.12);
  const b = 1.1;
  ctx.scale(b, b);
  ctx.drawImage(cv, -half, -half);
  ctx.restore();
}

// só as silhuetas antigas (o canvas já está pintado): rastro da mão
function drawTkHandGhost(ctx, x, y, ang, f, sc, alpha) {
  if (alpha <= 0.01 || !tkHandCv) return;
  const Z = sc / TK_CV_RES, half = TK_CV_SIZE / 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y); ctx.rotate(ang); ctx.scale(Z, Z * f);
  ctx.drawImage(tkHandCv, -half, -half);
  ctx.restore();
}

// a mão espectral: aparelho preso ao corpo físico
class TkSpectralHand {
  constructor(look, view) {
    this.view = view;
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.ready = false;
    this.ang = -1.2; this.face = 1;
    this.shape = Float32Array.from(TK_SHAPES[0]);
    this.sc = 0.8; this.alpha = 0.6; this.heat = 0.2; this.t = 0; this.off = 0;
    this.pin = null;   // o desarme: { fn: () => [x, y], t }
    this.kick = 0;     // o peteleco da devolução e o recuo do impacto
    this.trail = [];
    this.lock = 0;
  }

  // o que a mão tem de fazer agora: alvo, firmeza, ângulo, forma, escala
  decide(F, T, S) {
    const f = Math.sign(S.face) || 1, t = this.t / 60;
    const M = typeof G !== 'undefined' && G.M ? G.M : null;
    let flying = null, holding = null;
    if (M) {
      for (const P of M.projectiles) {
        if (P.dead) continue;
        if (P.owner === F.slot && PROJ[P.type].handPin) flying = P;
        else if (P.hold && P.hold.by === F.slot && !holding) holding = P;
      }
    }
    const aux = clamp(Math.round(T.P[PX.aux] || 0), 0, TK_SHAPES.length - 1);
    const poseA = (T.P[PX.pa] || 0) * DEG, poseAng = f > 0 ? poseA : Math.PI - poseA;
    if (flying) {
      const weight = flying.type === 'tkWeight';
      return {
        x: flying.x, y: flying.y, stiff: 1,
        ang: weight ? Math.PI / 2 : Math.atan2(flying.vy, flying.vx),
        shape: weight ? 4 : 1, sc: weight ? 1.55 : 1.15, alpha: 0.96, flip: f,
      };
    }
    if (this.pin) {
      const p = this.pin.fn();
      if (p && this.pin.t > 0) return { x: p[0], y: p[1], stiff: 0.55, ang: Math.atan2(p[1] - S.hF[1], p[0] - S.hF[0]), shape: 2, sc: 1.05, alpha: 0.96, flip: f };
      this.pin = null;
    }
    // acabou de pegar: a mão já vai até o que segura, mesmo com a pose da pinça ainda esticada
    if (holding && F.mv === 'SN') return { x: holding.x, y: holding.y, stiff: 0.4, ang: f > 0 ? -0.3 : Math.PI + 0.3, shape: 3, sc: 0.95, alpha: 0.92, flip: f };
    if (T.puppet) return { x: T.puppet[0], y: T.puppet[1], stiff: 0.62, ang: poseAng, shape: aux, sc: 0.92 + T.P[PX.glow] * 0.14, alpha: 0.84, flip: f };
    if (holding) {
      return { x: holding.x, y: holding.y, stiff: 0, ang: f > 0 ? -0.3 : Math.PI + 0.3, shape: holding.type === 'telekineticBlade' ? 2 : 3, sc: 0.92, alpha: 0.9, flip: f };
    }
    // solta: flutua à frente do ombro, respirando; a ponta dos dedos para cima
    const stun = F.st === 'hitstun' || F.st === 'juggle' || F.st === 'down' || F.st === 'ko' || F.st === 'koDown';
    return {
      x: S.sh[0] + f * (104 + Math.sin(t * 1.3) * 7), y: S.sh[1] - 12 + Math.sin(t * 1.9) * 8, stiff: 0,
      ang: (f > 0 ? -1.15 : Math.PI + 1.15) + Math.sin(t * 1.1) * 0.12,
      shape: 0, sc: 0.8, alpha: stun ? 0.3 : 0.62 + T.P[PX.glow] * 0.2, flip: f,
    };
  }

  step(F, T, S, live, shakeX) {
    this.t++;
    const dec = this.decide(F, T, S);
    if (!this.ready || Math.hypot(this.x - S.hip[0], this.y - S.hip[1]) > 1400) {
      this.x = dec.x; this.y = dec.y; this.vx = this.vy = 0; this.ready = true;
    }
    if (live) {
      if (this.pin) this.pin.t--;
      if (dec.stiff > 0) {
        const nx = lerp(this.x, dec.x, dec.stiff), ny = lerp(this.y, dec.y, dec.stiff);
        this.vx = nx - this.x; this.vy = ny - this.y; this.x = nx; this.y = ny;
      } else {
        // mola amortecida: chega macio e ainda balança um pouco
        this.vx += (dec.x - this.x) * 0.1; this.vy += (dec.y - this.y) * 0.1;
        this.vx *= 0.72; this.vy *= 0.72;
        this.x += this.vx; this.y += this.vy;
      }
      let d = dec.ang - this.ang;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.ang += d * 0.34;
      const want = TK_SHAPES[dec.shape];
      for (let i = 0; i < want.length; i++) this.shape[i] = lerp(this.shape[i], want[i], 0.36);
      this.sc = lerp(this.sc, dec.sc, 0.24);
      this.alpha = lerp(this.alpha, F.st === 'cine' ? 0 : dec.alpha, 0.24);
      this.heat = approach(this.heat, clamp(T.P[PX.glow] * 0.9 + (dec.stiff ? 0.3 : 0), 0, 1), 0.08);
      this.kick = Math.max(0, this.kick - 0.09);
      // nos golpes a ponta dos dedos chega ao alvo (a palma fica antes dele e não o esconde)
      this.off = lerp(this.off, dec.stiff > 0.5 ? 38 * this.sc : 0, 0.3);
      const speed = Math.hypot(this.vx, this.vy);
      this.trail.unshift({ x: this.x, y: this.y, a: this.ang, sc: this.sc, sp: speed });
      if (this.trail.length > 8) this.trail.pop();
      // poeirinha rosa subindo das mãos (poucas partículas: é presença, não efeito)
      if (typeof Particles !== 'undefined' && this.alpha > 0.3 && this.t % 11 === 0) {
        Particles.burst(PT.EMBER, this.x, this.y, 1, { dir: -90, spread: 70, speed: 60, size: 2.6, life: 0.8, drag: 1, grav: -60, alpha: 0.8, rgb: [255, 170, 235] });
      }
    }
    this.face = Math.sign(S.face) || 1;
    S.puppet = [this.x + shakeX, this.y];
  }

  hit(e) { this.vx += (e.dir || 1) * 9; this.vy -= 4; }
  // a mão acertou: recua um pouco e brilha
  recoil(e) {
    if (Math.hypot(e.px - this.x, e.py - this.y) > 150) return;
    this.x -= (e.dir || 1) * 8; this.kick = 1; this.heat = 1;
  }
}

// ---------- roupa ----------
function tkFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy, ny: ux, px: -uy * f, py: ux * f };
}
// um ponto ao lado da linha a→b: t ao longo, w para o lado
function tkOff(a, b, t, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return [a[0] + dx * t - dy / L * w, a[1] + dy * t + dx / L * w];
}

// perna: coxa larga e folgada que estufa acima do joelho, a amarra e a canela enfaixada
function drawTkLeg(ctx, hip, knee, foot, s, look, back) {
  const col = back ? '#20242f' : look.pants, hi = back ? '#2b3040' : look.pantsHi;
  const w0 = 13 * s, w1 = 21 * s, w2 = 19 * s, w3 = 8.5 * s;
  const g = ctx.createLinearGradient(tkOff(hip, knee, 0.5, -w1)[0], tkOff(hip, knee, 0.5, -w1)[1], tkOff(hip, knee, 0.5, w1)[0], tkOff(hip, knee, 0.5, w1)[1]);
  g.addColorStop(0, hi); g.addColorStop(0.5, col); g.addColorStop(1, back ? '#171a22' : '#1a1e29');
  ctx.fillStyle = g; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.1;
  const A = tkOff(hip, knee, -0.02, -w0), B = tkOff(hip, knee, 0.48, -w1), C = tkOff(hip, knee, 0.86, -w2), D = tkOff(hip, knee, 1, -w3);
  const E = tkOff(hip, knee, 1, w3), Ff = tkOff(hip, knee, 0.86, w2), Gg = tkOff(hip, knee, 0.48, w1), H = tkOff(hip, knee, -0.02, w0);
  ctx.beginPath(); ctx.moveTo(A[0], A[1]);
  ctx.quadraticCurveTo(B[0], B[1], C[0], C[1]); ctx.lineTo(D[0], D[1]); ctx.lineTo(E[0], E[1]); ctx.lineTo(Ff[0], Ff[1]);
  ctx.quadraticCurveTo(Gg[0], Gg[1], H[0], H[1]); ctx.closePath(); ctx.fill(); ctx.stroke();
  // pregas da coxa
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
  for (const k of [-0.45, 0.1, 0.55]) { const p = tkOff(hip, knee, 0.28, w1 * k), q = tkOff(hip, knee, 0.84, w2 * k * 0.8); poly(ctx, [p, q]); ctx.stroke(); }
  // a amarra do joelho, em rosa escuro
  ctx.lineCap = 'butt'; ctx.strokeStyle = look.sash; ctx.lineWidth = 4 * s;
  poly(ctx, [tkOff(hip, knee, 0.96, -w3 - 1), tkOff(hip, knee, 0.96, w3 + 1)]); ctx.stroke();
  // canela enfaixada: faixa clara com as voltas em diagonal
  ctx.lineCap = 'round'; ctx.strokeStyle = back ? look.wrapLo : look.wrap; ctx.lineWidth = 11.5 * s;
  poly(ctx, [knee, [lerp(knee[0], foot[0], 0.86), lerp(knee[1], foot[1], 0.86)]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,40,60,0.45)'; ctx.lineWidth = 1.1;
  for (let i = 1; i < 6; i++) {
    const t = i / 6.4;
    poly(ctx, [tkOff(knee, foot, t, -5.6 * s), tkOff(knee, foot, t + 0.07, 5.6 * s)]); ctx.stroke();
  }
}

// antebraço enfaixado, com a palma da mão real acesa quando ele canaliza
function drawTkForearm(ctx, e, h, s, look, glow, back) {
  ctx.save();
  ctx.lineCap = 'butt'; ctx.strokeStyle = back ? look.wrapLo : look.wrap; ctx.lineWidth = 10.5 * s;
  const a = [lerp(e[0], h[0], 0.1), lerp(e[1], h[1], 0.1)], b = [lerp(e[0], h[0], 0.86), lerp(e[1], h[1], 0.86)];
  poly(ctx, [a, b]); ctx.stroke();
  ctx.strokeStyle = 'rgba(40,40,60,0.45)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const t = 0.1 + i * 0.13;
    poly(ctx, [tkOff(e, h, t, -5.2 * s), tkOff(e, h, t + 0.07, 5.2 * s)]); ctx.stroke();
  }
  ctx.strokeStyle = `rgba(${TK_RGB},${0.55 + glow * 0.45})`; ctx.lineWidth = 1.6;
  poly(ctx, [tkOff(e, h, 0.9, -5.4 * s), tkOff(e, h, 0.9, 5.4 * s)]); ctx.stroke();
  if (glow > 0.03) {
    ctx.globalCompositeOperation = 'lighter';
    const r = (10 + glow * 16) * s, gr = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], r);
    gr.addColorStop(0, `rgba(255,220,245,${0.9 * glow})`); gr.addColorStop(1, 'rgba(255,122,217,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(h[0], h[1], r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// braço nu: bracelete perto do ombro e a linha de força rosa descendo pelo osso
function drawTkUpperArm(ctx, sh, e, s, look, glow) {
  ctx.save();
  ctx.lineCap = 'butt'; ctx.strokeStyle = look.tunicHi; ctx.lineWidth = 3.4 * s;
  poly(ctx, [tkOff(sh, e, 0.3, -7.6 * s), tkOff(sh, e, 0.3, 7.6 * s)]); ctx.stroke();
  ctx.strokeStyle = look.seam; ctx.lineWidth = 1.1;
  poly(ctx, [tkOff(sh, e, 0.36, -7.6 * s), tkOff(sh, e, 0.36, 7.6 * s)]); ctx.stroke();
  ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(${TK_RGB},${0.45 + glow * 0.5})`; ctx.lineWidth = 1.3;
  poly(ctx, [tkOff(sh, e, 0.42, 0), tkOff(sh, e, 0.62, 2.6 * s), tkOff(sh, e, 0.74, -2.6 * s), tkOff(sh, e, 0.98, 0)]); ctx.stroke();
  ctx.restore();
}

// túnica ardósia: sem mangas, gola alta, a abertura cruzada com a costura rosa, a saia curta da frente e a faixa
function drawTkTunic(ctx, S, look) {
  const F = tkFrame(S), s = S.R.s, hip = S.hip, neck = S.neck;
  const w0 = 17 * s, w1 = 15.5 * s, wS = 17 * s;
  const at = (t, side) => [lerp(hip[0], neck[0], t) + F.nx * side, lerp(hip[1], neck[1], t) + F.ny * side];
  // saia curta: cai do quadril até o meio das coxas, entre as duas pernas
  const thF = [lerp(S.hip[0], S.kF[0], 0.48), lerp(S.hip[1], S.kF[1], 0.48)], thB = [lerp(S.hip[0], S.kB[0], 0.42), lerp(S.hip[1], S.kB[1], 0.42)];
  const gS = ctx.createLinearGradient(hip[0], hip[1], (thF[0] + thB[0]) / 2, (thF[1] + thB[1]) / 2);
  gS.addColorStop(0, look.tunic); gS.addColorStop(1, look.tunicLo);
  ctx.fillStyle = gS; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.2;
  const dF = Math.sign(S.kF[0] - S.hip[0]) || F.f, dB = Math.sign(S.kB[0] - S.hip[0]) || -F.f;
  ctx.beginPath(); ctx.moveTo(...at(0.1, w0));
  ctx.lineTo(thF[0] + dF * 9 * s, thF[1]); ctx.lineTo(lerp(thF[0], thB[0], 0.5), lerp(thF[1], thB[1], 0.5) - 8 * s); ctx.lineTo(thB[0] + dB * 9 * s, thB[1]);
  ctx.lineTo(...at(0.1, -w0)); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = look.tunicHi; ctx.lineWidth = 1.6;
  poly(ctx, [[thF[0] + dF * 9 * s, thF[1]], [lerp(thF[0], thB[0], 0.5), lerp(thF[1], thB[1], 0.5) - 8 * s], [thB[0] + dB * 9 * s, thB[1]]]); ctx.stroke();
  // corpo
  const g = ctx.createLinearGradient(hip[0] - F.px * w0, hip[1] - F.py * w0, hip[0] + F.px * w0, hip[1] + F.py * w0);
  g.addColorStop(0, look.tunicLo); g.addColorStop(0.5, look.tunic); g.addColorStop(1, look.tunicHi);
  ctx.fillStyle = g; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(...at(0.02, w0)); ctx.lineTo(...at(0.55, w1)); ctx.lineTo(...at(0.98, wS)); ctx.lineTo(...at(1.06, wS * 0.45));
  ctx.lineTo(...at(1.06, -wS * 0.45)); ctx.lineTo(...at(0.98, -wS)); ctx.lineTo(...at(0.55, -w1)); ctx.lineTo(...at(0.02, -w0)); ctx.closePath(); ctx.fill(); ctx.stroke();
  // abertura cruzada: a costura rosa desce do pescoço para o lado da frente
  const P = (t, k) => [lerp(hip[0], neck[0], t) + F.px * k, lerp(hip[1], neck[1], t) + F.py * k];
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 3;
  poly(ctx, [P(1.02, -4 * s), P(0.62, 9 * s), P(0.12, 11 * s)]); ctx.stroke();
  ctx.strokeStyle = look.seam; ctx.lineWidth = 1.6;
  poly(ctx, [P(1.02, -4 * s), P(0.62, 9 * s), P(0.12, 11 * s)]); ctx.stroke();
  // botões de nó ao longo da abertura
  ctx.fillStyle = look.seam;
  for (const t of [0.8, 0.62, 0.44, 0.28]) { const q = P(t, lerp(-4, 11, (1.02 - t) / 0.9) * s); circle(ctx, q[0], q[1], 1.5 * s); ctx.fill(); }
  // costura das cavas
  ctx.strokeStyle = `rgba(${TK_RGB},0.55)`; ctx.lineWidth = 1.2;
  poly(ctx, [at(0.98, wS), at(0.72, w1 * 1.02)]); ctx.stroke();
  poly(ctx, [at(0.98, -wS), at(0.72, -w1 * 1.02)]); ctx.stroke();
  // gola alta
  const c0 = [lerp(hip[0], neck[0], 1.0), lerp(hip[1], neck[1], 1.0)], c1 = [neck[0] + F.ux * 9 * s, neck[1] + F.uy * 9 * s];
  ctx.fillStyle = look.tunicHi; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(c0[0] + F.nx * 11 * s, c0[1] + F.ny * 11 * s); ctx.lineTo(c1[0] + F.nx * 12 * s, c1[1] + F.ny * 12 * s);
  ctx.lineTo(c1[0] - F.nx * 12 * s, c1[1] - F.ny * 12 * s); ctx.lineTo(c0[0] - F.nx * 11 * s, c0[1] - F.ny * 11 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = look.seam; ctx.lineWidth = 1.3;
  poly(ctx, [[c1[0] + F.nx * 12 * s, c1[1] + F.ny * 12 * s], [c1[0] - F.nx * 12 * s, c1[1] - F.ny * 12 * s]]); ctx.stroke();
  // faixa da cintura
  ctx.lineCap = 'butt'; ctx.strokeStyle = '#17121a'; ctx.lineWidth = 8.6 * s;
  poly(ctx, [at(0.13, -w0 - 1), at(0.13, w0 + 1)]); ctx.stroke();
  ctx.strokeStyle = look.sash; ctx.lineWidth = 6.8 * s;
  poly(ctx, [at(0.13, -w0 - 1), at(0.13, w0 + 1)]); ctx.stroke();
  ctx.strokeStyle = `rgba(${TK_RGB},0.8)`; ctx.lineWidth = 1;
  poly(ctx, [at(0.155, -w0), at(0.155, w0)]); ctx.stroke();
}

// cabelo: mechas que nascem do alto da cabeça e sobem contra a gravidade, ondulando; quanto mais ele
// canaliza (`glow`), mais alto. Quando a cabeça anda, as pontas ficam para trás
function drawTkHair(ctx, S, view, look, t) {
  const hr = S.R.hr, H = S.head, f = Math.sign(S.face) || 1;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f, glow = clamp(S.P[PX.glow], 0, 1);
  const prev = view.hist && view.hist[3] && view.hist[3].head ? view.hist[3].head : H;
  const lagX = clamp((prev[0] - H[0]) * 0.9, -30, 30), lagY = clamp((prev[1] - H[1]) * 0.6, -18, 18);
  const N = 15;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const strand = (i, col, wid, lenK) => {
    const u = i / (N - 1), a = lerp(-1.75, 1.15, u); // de trás da cabeça até a testa
    const bx = H[0] + (ux * Math.cos(a) + fx * Math.sin(a)) * hr * 0.92, by = H[1] + (uy * Math.cos(a) + fy * Math.sin(a)) * hr * 0.92;
    const seed = (i * 37) % 11 / 11;
    const L = (24 + seed * 28 + Math.sin(u * Math.PI) * 20) * lenK * (1 + glow * 0.5) * S.R.s;
    const w0 = Math.sin(t * 2.1 + i * 1.7) * 0.5 + Math.sin(t * 3.3 + i * 0.6) * 0.3;
    // nasce saindo da cabeça e dobra para o alto do mundo
    let x = bx, y = by, dx = ux * Math.cos(a) + fx * Math.sin(a), dy = uy * Math.cos(a) + fy * Math.sin(a);
    const seg = 6, pts = [[x, y]];
    for (let k = 1; k <= seg; k++) {
      const q = k / seg;
      dx = lerp(dx, 0.12 * Math.sin(u * 5 + i) + w0 * 0.3 * q, 0.34); dy = lerp(dy, -1, 0.34);
      const m = Math.hypot(dx, dy) || 1;
      x += dx / m * L / seg + lagX * q * 0.18; y += dy / m * L / seg + lagY * q * 0.14;
      x += Math.sin(t * 2.6 + i + k * 0.8) * 0.9 * q;
      pts.push([x, y]);
    }
    for (let k = 1; k <= seg; k++) {
      const q = (k - 1) / (seg - 1);
      ctx.strokeStyle = col; ctx.lineWidth = wid * (1 - q * 0.8);
      poly(ctx, [pts[k - 1], pts[k]]); ctx.stroke();
    }
    return pts;
  };
  // mechas de trás, mais escuras, depois as da frente
  for (let i = 0; i < N; i += 2) strand(i, '#a39db8', 7 * S.R.s, 1.05);
  for (let i = 1; i < N; i += 2) strand(i, look.hair, 6.4 * S.R.s, 0.92);
  if (glow > 0.05) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i < N; i += 3) strand(i, `rgba(${TK_RGB},${0.55 * glow})`, 3 * S.R.s, 0.96);
    ctx.globalCompositeOperation = 'source-over';
  }
  // o couro cabeludo: a calota clara no alto da cabeça
  const base = Math.atan2(uy, ux);
  const gc = ctx.createLinearGradient(H[0] + ux * hr, H[1] + uy * hr, H[0], H[1]);
  gc.addColorStop(0, look.hair); gc.addColorStop(1, '#8f89a6');
  ctx.fillStyle = gc;
  ctx.beginPath(); ctx.arc(H[0], H[1], hr * 0.99, base - 1.6 * f, base + 1.2 * f, f < 0); ctx.closePath(); ctx.fill();
  // as mechas curtas que nascem da calota
  ctx.strokeStyle = '#8f89a6'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 9; i++) {
    const a = base + f * lerp(-1.45, 1.05, i / 8), r0 = hr * 0.5, r1 = hr * 0.96;
    poly(ctx, [[H[0] + Math.cos(a) * r0, H[1] + Math.sin(a) * r0], [H[0] + Math.cos(a) * r1, H[1] + Math.sin(a) * r1]]); ctx.stroke();
  }
  ctx.restore();
}

// venda: a faixa dá a volta na cabeça na altura dos olhos, com o nó atrás e o selo aceso na frente
function drawTkBlindfold(ctx, S, look, t) {
  const hr = S.R.hr, H = S.head, f = Math.sign(S.face) || 1, vis = Math.max(0.3, Math.abs(S.face));
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f, glow = clamp(S.P[PX.glow], 0, 1);
  const c = [H[0] + ux * hr * 0.14, H[1] + uy * hr * 0.14];
  const A = [c[0] - fx * hr * 1.03, c[1] - fy * hr * 1.03], B = [c[0] + fx * hr * 1.03, c[1] + fy * hr * 1.03];
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#14141c'; ctx.lineWidth = hr * 0.66;
  poly(ctx, [A, B]); ctx.stroke();
  ctx.strokeStyle = look.band; ctx.lineWidth = hr * 0.56;
  poly(ctx, [A, B]); ctx.stroke();
  // dobras da faixa
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.2;
  poly(ctx, [[A[0] + ux * hr * 0.14, A[1] + uy * hr * 0.14], [B[0] + ux * hr * 0.1, B[1] + uy * hr * 0.1]]); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  poly(ctx, [[A[0] - ux * hr * 0.12, A[1] - uy * hr * 0.12], [B[0] - ux * hr * 0.14, B[1] - uy * hr * 0.14]]); ctx.stroke();
  // nó atrás
  ctx.fillStyle = look.band; ctx.strokeStyle = '#14141c'; ctx.lineWidth = 1;
  circle(ctx, A[0] + fx * hr * 0.02, A[1] + fy * hr * 0.02, hr * 0.2); ctx.fill(); ctx.stroke();
  // o selo: um olho vertical aceso na frente da faixa, que pulsa
  const E = [c[0] + fx * hr * 0.52 * vis, c[1] + fy * hr * 0.52 * vis], pulse = 0.72 + Math.sin(t * 3.1) * 0.14 + glow * 0.4;
  ctx.globalCompositeOperation = 'lighter';
  const r = hr * (0.62 + glow * 0.9);
  const gr = ctx.createRadialGradient(E[0], E[1], 0, E[0], E[1], r);
  gr.addColorStop(0, `rgba(255,190,240,${0.75 * pulse})`); gr.addColorStop(1, 'rgba(255,122,217,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(E[0], E[1], r, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ff7ad9'; ctx.strokeStyle = '#ffe7f8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(E[0], E[1], hr * 0.13, hr * 0.24, Math.atan2(uy, ux) + Math.PI / 2, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; circle(ctx, E[0], E[1], hr * 0.055); ctx.fill();
  ctx.restore();
}

// fio de força: da mão real até a espectral, uma linha que ondula e pulsa com contas de luz correndo
function drawTkForceLine(ctx, a, b, t, alpha, heat) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  if (L < 40 || alpha <= 0.02) return;
  const nx = -dy / L, ny = dx / L, N = Math.max(6, Math.round(L / 22));
  const pt = (u, amp, ph) => {
    const env = Math.sin(u * Math.PI);
    return [a[0] + dx * u + nx * Math.sin(u * 13 - t * 9 + ph) * amp * env, a[1] + dy * u + ny * Math.sin(u * 13 - t * 9 + ph) * amp * env];
  };
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [amp, ph, w, col] of [[7, 0, 3.4, `rgba(${TK_RGB},${0.4 * alpha})`], [4, 1.8, 1.8, `rgba(244,87,198,${0.7 * alpha})`], [1.6, 3.4, 1, `rgba(255,255,255,${0.5 * alpha * (0.4 + heat * 0.6)})`]]) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) { const p = pt(i / N, amp, ph); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(255,235,250,${0.85 * alpha})`;
  for (let k = 0; k < 3; k++) {
    const u = ((t * 1.5 + k / 3) % 1), p = pt(u, 3, 1);
    circle(ctx, p[0], p[1], 1.7 + heat); ctx.fill();
  }
  ctx.restore();
}

// a mão inteira com rastro e o fio de força
function drawTkSpectral(ctx, S, view, env) {
  const ex = view.extra;
  if (!ex || !S.puppet || S.P[PX.vis] < 0.3) return;
  const x = S.puppet[0] - Math.cos(ex.ang) * ex.off, y = S.puppet[1] - Math.sin(ex.ang) * ex.off, t = view.t / 60, alpha = ex.alpha * S.P[PX.vis];
  drawTkForceLine(ctx, S.hF, [x, y], t, alpha, ex.heat);
  // pinta a forma atual; os rastros usam a mesma imagem
  tkPaintHand(ex.shape, ex.heat);
  const sp = ex.trail.length ? ex.trail[0].sp : 0, tk = clamp((sp - 5) / 24, 0, 1);
  if (tk > 0.02) {
    for (let k = ex.trail.length - 1; k >= 1; k--) {
      const q = ex.trail[k];
      drawTkHandGhost(ctx, q.x - Math.cos(q.a) * ex.off, q.y - Math.sin(q.a) * ex.off, q.a, ex.face, q.sc * (1 + k * 0.02), alpha * tk * 0.22 * (1 - k / ex.trail.length));
    }
  }
  // aura macia atrás da mão e anel de distorção quando acaba de bater
  ctx.save();
  const r = 78 * ex.sc * (1 + ex.kick * 0.5), g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${TK_RGB},${0.3 * alpha * (0.5 + ex.heat * 0.6)})`); g.addColorStop(1, 'rgba(255,122,217,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  if (ex.kick > 0.02) {
    ctx.strokeStyle = `rgba(${TK_RGB},${0.85 * ex.kick})`; ctx.lineWidth = 3 * ex.kick + 0.6;
    ctx.beginPath(); ctx.arc(x, y, 60 * ex.sc * (1.6 - ex.kick * 0.6), 0, TAU); ctx.stroke();
  }
  ctx.restore();
  drawTkHand(ctx, x, y, ex.ang, ex.face, ex.sc, ex.shape, alpha, ex.heat);
  void env;
}

Object.assign(CHAR_DEFS.telekinetic.look, {
  attach(view) { return new TkSpectralHand(this, view); },
  // sobre o corpo: pernas, antebraço de trás, túnica, faixa, cabelo e venda
  drawBody(ctx, S, view, env) {
    const s = S.R.s;
    ctx.save();
    ctx.globalAlpha = S.P[PX.vis];
    ctx.lineJoin = 'round';
    drawTkLeg(ctx, S.hip, S.kB, S.fB, s, this, true);
    drawTkUpperArm(ctx, S.sh, S.eB, s, this, clamp(S.P[PX.glow], 0, 1) * 0.5);
    drawTkForearm(ctx, S.eB, S.hB, s, this, clamp(S.P[PX.glow], 0, 1) * 0.5, true);
    drawTkLeg(ctx, S.hip, S.kF, S.fF, s, this, false);
    drawTkTunic(ctx, S, this);
    drawTkHair(ctx, S, view, this, env.time);
    drawTkBlindfold(ctx, S, this, env.time);
    ctx.restore();
  },
  // na frente: antebraço enfaixado da frente, o fio de força e a mão espectral
  drawFront(ctx, S, view, env) {
    drawTkUpperArm(ctx, S.sh, S.eF, S.R.s, this, clamp(S.P[PX.glow], 0, 1));
    drawTkForearm(ctx, S.eF, S.hF, S.R.s, this, clamp(S.P[PX.glow], 0, 1), false);
    drawTkSpectral(ctx, S, view, env);
  },
});
