// Desenho do Mestre das Marionetes e a marionete física (motor 3.0, `look.attach`): um segundo
// corpo em cadeia pequeno (o boneco de madeira) pendurado por fios da cruz de controle que está na
// mão da frente. O quadril do boneco segue um ponto com física própria (pêndulo preso à cruz, com
// gravidade, fio que só estica até o comprimento e recolhe devagar); quando a pose estica a marionete
// (`pl`/`pa` → T.puppet) esse ponto é levado com força até lá e o boneco endurece; solto, pende e
// balança. Os membros do boneco são um boneco de pano parcial (músculos fracos, gravidade nos
// membros) e cada fio da cruz até a cabeça, as mãos e os joelhos só estica até o comprimento.
// Por cima do stickman: casaca violeta com caudas de tecido, máscara de porcelana com sorriso pintado
// e lágrima dourada, cartola, luvas brancas, a cruz de madeira, os fios dourados e o boneco.
'use strict';

const PP_WOOD = '#d2a877', PP_WOOD_DARK = '#8c5a33', PP_WOOD_LINE = '#5a3a1f', PP_WOOD_HI = '#f0d2a6';
const PP_STRING_RGB = '255,222,130';
const PP_DOLL_FLOOR = 24;        // altura mínima do quadril do boneco (os pés dobram no chão)
const PP_DOLL_SUB = 2;
const PP_DOLL_GRAV = 2400;
const PP_DOLL_DAMP = 0.94;        // perda do balanço RELATIVO à cruz por subpasso (a mão leva o boneco junto)
const PP_DOLL_DRIVE = 0.62;       // quanto o quadril anda até o alvo da pose por subpasso
const PP_DOLL_KICK = 8;           // embalo máximo (unidades por subpasso) que o alvo da pose dá ao boneco
const PP_DOLL_HOLD = 0.035;       // a mão do titereiro segura o boneco solto: puxa de leve para o ponto de descanso
const PP_DOLL_REEL = 32;          // quanto o fio recolhe por quadro ao voltar
const PP_DOLL_SLACK = 1.03;
const PP_TIE_SLACK = 1.05;        // folga de cada fio sobre a distância da ponta da cruz até a junta na pose
// fios: junta do boneco → ponta da cruz (o comprimento sai da pose-alvo pendurada, com folga)
const PP_STRINGS = [['head', 'B'], ['hF', 'A1'], ['hB', 'A2'], ['kF', 'M1'], ['kB', 'M2']];

// posturas do boneco (parâmetro `aux` da pose do titereiro, ou a postura do boneco deixado no palco
// — DOIS CORPOS), em unidades de boneco inteiro (o rig pequeno escala): pendurado (pés para baixo,
// cabeça caída), soco, mergulho (braços acima da cabeça: gira de cabeça na direção do voo), estrela
// (braços e pernas abertos, gira), chute, de pé em guarda (sentinela), agachado (preparando o salto) e
// abraço (braços à frente, agarrando)
const PP_DOLL_POSES = [
  { hip: [0, -84], ln: 4, hd: 6, hF: [8, 52], hB: [-4, 54], fF: [8, -6], fB: [-8, -2] },
  { hip: [0, -84], ln: 14, hd: -4, hF: [62, -8], hB: [-26, 30], fF: [24, -10], fB: [-20, 0] },
  { hip: [0, -84], ln: 0, hd: -8, hF: [22, -68], hB: [8, -66], fF: [10, -2], fB: [-8, 2] },
  { hip: [0, -82], ln: 0, hd: 0, hF: [54, -48], hB: [-54, -48], fF: [42, 0], fB: [-42, 0] },
  { hip: [0, -84], ln: -14, hd: 2, hF: [10, 30], hB: [-20, 22], fF: [76, -58], fB: [-12, 0] },
  { hip: [0, -82], ln: -4, hd: 4, hF: [30, -36], hB: [16, -30], fF: [22, 0], fB: [-22, 0] },
  { hip: [0, -62], ln: 22, hd: 10, hF: [34, 6], hB: [12, 18], fF: [32, 0], fB: [-28, 0] },
  { hip: [0, -80], ln: 12, hd: -4, hF: [58, -40], hB: [50, -26], fF: [16, -4], fB: [-22, 0] },
].map(p => poseFromObject(p));
// o boneco de pé no palco tem o quadril a esta altura; agachado, desce os pés até o chão
const PP_DOLL_CROUCH_DY = 12;

// corpo do boneco: tônus constante e baixo (mole) que sobe quando a pose o estica; os membros sentem
// a gravidade como os de um atordoado (o estado "fake" é hitstun). Os fios entram no próprio
// resolvedor: cada junta amarrada só se afasta da ponta da cruz até o comprimento do fio
class DollBody extends ChainBody {
  constructor(R) { super(R); this.k = 0.35; this.ties = []; }
  tone() { return this.k * this.hitTone; }
  solve(F, loose, grounded, last) {
    super.solve(F, loose, grounded, last);
    for (const t of this.ties) {
      const p = this.p[t.j], dx = p[0] - t.x, dy = p[1] - t.y, d = Math.hypot(dx, dy);
      if (d > t.L) { const q = (d - t.L) / d; p[0] -= dx * q; p[1] -= dy * q; }
    }
  }
}
const PP_DOLL_F = { st: 'hitstun', mv: null, y: -1, x: 0, vx: 0, vy: 0 };

class DollAnchor {
  constructor(hang) {
    this.hang = hang; this.len = hang;
    this.x = 0; this.y = 0; this.px = 0; this.py = 0; this.cx = 0; this.cy = 0;
    this.ready = false; this.speed = 0; this.taut = 0; this.vx = 0; this.vy = 0;
  }
  reset(cx, cy) {
    this.x = this.px = cx; this.y = this.py = Math.min(-PP_DOLL_FLOOR, cy + this.hang);
    this.cx = cx; this.cy = cy; this.len = this.hang; this.ready = true; this.vx = this.vy = 0;
  }
  // c: centro da cruz; tgt: alvo da pose (ou null: solto); pin: preso fora (projétil); f: lado
  step(c, tgt, pin, live, f = 1) {
    if (!this.ready || Math.hypot(c[0] - this.cx, c[1] - this.cy) > V2_TELEPORT) this.reset(c[0], c[1]);
    const x0 = this.x, y0 = this.y;
    if (!live) { if (pin) { this.x = this.px = pin[0]; this.y = this.py = pin[1]; } this.cx = c[0]; this.cy = c[1]; return; }
    const end = pin || tgt;
    const want = end ? Math.max(this.hang, Math.hypot(end[0] - c[0], end[1] - c[1]) * PP_DOLL_SLACK) : this.hang;
    this.len = want > this.len ? want : approach(this.len, want, PP_DOLL_REEL);
    const h = DT / PP_DOLL_SUB, g = PP_DOLL_GRAV * h * h;
    for (let s = 0; s < PP_DOLL_SUB; s++) {
      const k = (s + 1) / PP_DOLL_SUB, hx = lerp(this.cx, c[0], k), hy = lerp(this.cy, c[1], k);
      // a mão arrasta o boneco: só o balanço em relação à cruz é amortecido (não o deslocamento)
      const cvx = (c[0] - this.cx) / PP_DOLL_SUB, cvy = (c[1] - this.cy) / PP_DOLL_SUB;
      // recolhendo o fio (o boneco voltando para a mão), a mão segura o balanço com mais força
      const damp = !tgt && !pin && this.len > this.hang + 10 ? 0.8 : PP_DOLL_DAMP;
      const vx = cvx + (this.x - this.px - cvx) * damp, vy = cvy + (this.y - this.py - cvy) * damp;
      this.px = this.x; this.py = this.y;
      this.x += vx; this.y += vy + g;
      if (pin) { this.x = pin[0]; this.y = pin[1]; }
      else if (!tgt) {
        // solto: o pulso do titereiro amortece o balanço e mantém o boneco à frente, sob a cruz
        this.x += (hx + f * 6 - this.x) * PP_DOLL_HOLD; this.y += (hy + this.hang - this.y) * PP_DOLL_HOLD * 0.5;
      } else {
        // o quadril vai até a pose; parte do empurrão vira velocidade (embalo)
        // (o embalo ganho por subpasso é limitado: um alvo que salta longe não arremessa o boneco)
        const dx = (tgt[0] - this.x) * PP_DOLL_DRIVE, dy = (tgt[1] - this.y) * PP_DOLL_DRIVE;
        this.x += dx; this.y += dy;
        this.px += dx - clamp(dx * 0.25, -PP_DOLL_KICK, PP_DOLL_KICK); this.py += dy - clamp(dy * 0.25, -PP_DOLL_KICK, PP_DOLL_KICK);
      }
      // o fio só estica até o comprimento
      const dx = this.x - hx, dy = this.y - hy, d = Math.hypot(dx, dy);
      if (d > this.len && !pin) { const q = (d - this.len) / d; this.x -= dx * q; this.y -= dy * q; }
      if (this.y > -PP_DOLL_FLOOR) { this.y = -PP_DOLL_FLOOR; this.x = lerp(this.x, this.px, 0.3); }
    }
    this.cx = c[0]; this.cy = c[1];
    this.vx = (this.x - x0) / DT; this.vy = (this.y - y0) / DT;
    this.speed = Math.hypot(this.vx, this.vy);
    this.taut = clamp(Math.hypot(this.x - c[0], this.y - c[1]) / (this.len || 1), 0, 1);
  }
}

// pontas da cruz de controle na mão da frente: B (frente, fio da cabeça), A1/A2 (barra transversal,
// fios das mãos) e M1/M2 (meio da barra, fios dos joelhos)
function ppCross(S) {
  const h = S.hF, e = S.eF;
  let ux = h[0] - e[0], uy = h[1] - e[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy, ny = ux, f = Math.sign(S.face) || 1;
  const c = [h[0] + ux * 7, h[1] + uy * 7];
  return {
    c, ux, uy, nx, ny, f,
    B: [c[0] + ux * 24, c[1] + uy * 24],
    A1: [c[0] + nx * f * 22, c[1] + ny * f * 22], A2: [c[0] - nx * f * 22, c[1] - ny * f * 22],
    M1: [c[0] + nx * f * 9 - ux * 3, c[1] + ny * f * 9 - uy * 3], M2: [c[0] - nx * f * 9 - ux * 3, c[1] - ny * f * 9 - uy * 3],
  };
}

// a marionete inteira: aparelho preso ao corpo físico do titereiro
class Marionette {
  // (criada antes de a vista receber C/R: o visual vem do próprio look e o rig do elenco)
  constructor(look, view) {
    const cfg = look.puppet || {}, s = CHARS.puppeteer.R.s;
    this.view = view;
    this.R = makeRig({ scale: (cfg.scale || 0.56) * s, lw: 8, tw: 9, hr: 14 });
    this.body = new DollBody(this.R);
    this.anchor = new DollAnchor((cfg.hang || 66) * s);
    this.vec = Float32Array.from(PP_DOLL_POSES[0]);
    this.mode = 0; this.rot = 0; this.spin = 0; this.glow = 0;
    this.pinF = null;             // () => [x, y] | null: o boneco preso fora (projétil)
    this.S = null; this.Sprev = null; this.cross = null;
  }

  // T: esqueleto da pose do titereiro (alvos), S: esqueleto físico (onde a cruz está)
  step(F, T, S, live, shakeX) {
    if (live) this.plant(F, T);
    const X = ppCross({ hF: [S.hF[0] - shakeX, S.hF[1]], eF: [S.eF[0] - shakeX, S.eF[1]], face: S.face });
    let pin = null;
    if (this.pinF) { pin = this.pinF(); if (!pin) this.pinF = null; }
    this.pinned = !!pin;
    // boneco no palco agachado: o quadril desce para os pés ficarem no chão
    if (pin && pin.mode === 6) pin = Object.assign([pin[0], pin[1] + PP_DOLL_CROUCH_DY], { mode: pin.mode, face: pin.face, glow: pin.glow });
    const tgt = T.puppet || null;
    const A = this.anchor;
    A.step(X.c, tgt, pin, live, Math.sign(S.face) || 1);
    // postura do boneco: pela pose (aux), de cabeça na direção do movimento quando é lançado, ou a do
    // boneco deixado no palco (que olha para o oponente, não para o titereiro)
    const aux = Math.round(T.P[PX.aux] || 0);
    const mode = pin ? (pin.mode !== undefined ? pin.mode : 2) : clamp(aux, 0, PP_DOLL_POSES.length - 1);
    const dollFace = pin && pin.face ? pin.face : S.face;
    if (live) {
      const want = PP_DOLL_POSES[mode];
      blendPose(this.vec, want, mode === this.mode ? 0.22 : 0.45, this.vec);
      this.mode = mode;
      const face = Math.sign(dollFace) || 1;
      let rotT = 0, w = 0;
      if (mode === 3) { this.spin += 32; rotT = this.spin; w = 1; }
      else {
        this.spin = Math.round(this.spin / 360) * 360;
        const sp = A.speed;
        w = clamp((sp - 420) / 700, 0, 1) * (mode === 2 ? 1 : mode === 0 || mode >= 5 || pin ? 0 : 0.5);
        if (w > 0) rotT = Math.atan2(A.vx / sp * face, -A.vy / sp) / DEG;
        else rotT = this.spin;
      }
      // de pé no palco o boneco se apruma logo (vinha girando do voo)
      this.rot = lerp(this.rot, unwrapNear(rotT, this.rot), w > 0 ? 0.3 : pin && mode >= 5 ? 0.45 : 0.14);
      // tônus: mole pendurado, duro quando a pose o estica ou quando voa preso
      this.body.k = approach(this.body.k, tgt || pin ? 1 : 0.35, 0.18);
      this.glow = approach(this.glow, pin && pin.glow !== undefined ? Math.max(pin.glow, T.P[PX.glow]) : T.P[PX.glow], 0.12);
    }
    const P = this.vec, s = this.R.s, face = pin && pin.face ? pin.face : S.face;
    P[PX.rot] = this.rot;
    // a pose do boneco com o quadril exatamente no ponto de onde ele pende
    const Td = solvePose(P, this.R, A.x - face * P[PX['hip.0']] * s, A.y - P[PX['hip.1']] * s, face);
    Td.P = P;
    // fios: o comprimento de cada um é a distância da ponta da cruz até a junta na pose (com folga)
    this.body.ties = PP_STRINGS.map(([j, tipN]) => ({ j, x: X[tipN][0], y: X[tipN][1], L: Math.hypot(Td[j][0] - X[tipN][0], Td[j][1] - X[tipN][1]) * PP_TIE_SLACK + 3 }));
    this.body.step(PP_DOLL_F, Td, live);
    const D = this.body.skel(Td, shakeX);
    this.Sprev = this.S; this.S = D; this.cross = X;
    if (!this.Sprev) this.Sprev = D;
    // pontos dos fios (interpolados pela vista) e a junta do boneco para rastros e sangue
    const strings = [];
    for (const [j, tipN] of PP_STRINGS) strings.push([X[tipN][0] + shakeX, X[tipN][1]], D[j]);
    S.strings = strings;
    S.puppet = D.hip;
    S.dollGlow = this.glow;
  }

  // DOIS CORPOS: nos golpes em que o boneco luta de longe o titereiro fica de pé regendo, quase
  // parado, por muitos quadros; no corpo em cadeia do 3.0 as pernas (que miram a partir do tronco)
  // e o quadril derivam devagar da pose. Os pés dele ficam plantados no palco: o quadril e os joelhos
  // voltam para a pose (só o desvio; a cadeia dos braços e do tronco continua livre)
  plant(F, T) {
    const B = this.view && this.view.body;
    if (!B || !B.ready || F.st !== 'attack' || F.y < -1) return;
    const mv = CHARS.puppeteer.moves[F.mv];
    if (!mv || !mv.ppRemote) return;
    const dx = (T.hip[0] - B.p.hip[0]) * 0.35, dy = (T.hip[1] - B.p.hip[1]) * 0.35;
    for (const j of ['hip', 'kF', 'kB']) { B.p[j][0] += dx; B.p[j][1] += dy; }
  }

  // o titereiro apanhou: o boneco sacode nos fios
  hit(e, dmg) {
    const m = 200 + Math.min(dmg, 120) * 3;
    this.body.hit(e.px, e.py, (e.dir || 1) * m * 0.6, -m * 0.3);
    this.anchor.px -= (e.dir || 1) * 1.6; this.anchor.py += 1;
  }
  // o boneco acertou: recua um pouco no impacto
  recoil(e) {
    const A = this.anchor;
    if (Math.hypot(e.px - A.x, e.py - A.y) > 110) return; // foi o pé do titereiro, não o boneco
    // de pé no palco o boneco só estremece (não pode parecer que caiu)
    const m = (220 + Math.min(e.dmg || 30, 120) * 4) * (this.pinned ? 0.35 : 1);
    this.body.jolt(e.px, e.py, -(e.dir || 1) * m * 0.5, -m * 0.2);
    A.px += (e.dir || 1) * 1.5;
  }
}

// ---------- desenho ----------
function ppJointBall(ctx, p, r) {
  const g = ctx.createRadialGradient(p[0] - r * 0.35, p[1] - r * 0.4, r * 0.1, p[0], p[1], r);
  g.addColorStop(0, PP_WOOD_HI); g.addColorStop(1, PP_WOOD_DARK);
  ctx.fillStyle = g; circle(ctx, p[0], p[1], r); ctx.fill();
  ctx.strokeStyle = PP_WOOD_LINE; ctx.lineWidth = 1; ctx.stroke();
}

// o boneco de madeira: membros torneados com esferas nas juntas, rosto pintado, rachaduras e o
// gorro de bobo da corte
function drawDoll(ctx, D, glow, t) {
  const R = D.R, lw = R.lw * 1.7, f = Math.sign(D.face) || 1;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = (pts, w) => {
    ctx.strokeStyle = PP_WOOD_LINE; ctx.lineWidth = w + 2.6; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = PP_WOOD; ctx.lineWidth = w; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = w * 0.28;
    poly(ctx, pts.map(p => [p[0] - 1, p[1] - 1.2])); ctx.stroke();
  };
  // braço e perna de trás, tronco, perna da frente
  limb([D.sh, D.eB, D.hB], lw * 0.9);
  limb([D.hip, D.kB, D.fB], lw);
  // tronco: peça oval de madeira com o colete violeta pintado
  const tx = D.neck[0] - D.hip[0], ty = D.neck[1] - D.hip[1], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl;
  const tw = R.tw * 1.5;
  ctx.fillStyle = PP_WOOD; ctx.strokeStyle = PP_WOOD_LINE; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(D.hip[0] - nx * tw * 0.8, D.hip[1] - ny * tw * 0.8);
  ctx.quadraticCurveTo(D.hip[0] - nx * tw * 1.25 + tx * 0.5, D.hip[1] - ny * tw * 1.25 + ty * 0.5, D.neck[0] - nx * tw * 0.9, D.neck[1] - ny * tw * 0.9);
  ctx.lineTo(D.neck[0] + nx * tw * 0.9, D.neck[1] + ny * tw * 0.9);
  ctx.quadraticCurveTo(D.hip[0] + nx * tw * 1.25 + tx * 0.5, D.hip[1] + ny * tw * 1.25 + ty * 0.5, D.hip[0] + nx * tw * 0.8, D.hip[1] + ny * tw * 0.8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3a2468';
  ctx.beginPath();
  ctx.moveTo(lerp(D.hip[0], D.neck[0], 0.3) - nx * tw * 0.95, lerp(D.hip[1], D.neck[1], 0.3) - ny * tw * 0.95);
  ctx.lineTo(D.neck[0] - nx * tw * 0.85, D.neck[1] - ny * tw * 0.85);
  ctx.lineTo(D.neck[0] + nx * tw * 0.85, D.neck[1] + ny * tw * 0.85);
  ctx.lineTo(lerp(D.hip[0], D.neck[0], 0.3) + nx * tw * 0.95, lerp(D.hip[1], D.neck[1], 0.3) + ny * tw * 0.95);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e6c15a';
  for (const u of [0.45, 0.7]) { circle(ctx, lerp(D.hip[0], D.neck[0], u) + nx * f * 2, lerp(D.hip[1], D.neck[1], u) + ny * f * 2, 1.4); ctx.fill(); }
  // rachadura no tronco
  ctx.strokeStyle = 'rgba(70,40,20,0.7)'; ctx.lineWidth = 1;
  poly(ctx, [[lerp(D.hip[0], D.neck[0], 0.05) + nx * f * 3, lerp(D.hip[1], D.neck[1], 0.05) + ny * f * 3], [lerp(D.hip[0], D.neck[0], 0.18) + nx * f * 5, lerp(D.hip[1], D.neck[1], 0.18) + ny * f * 5], [lerp(D.hip[0], D.neck[0], 0.26) + nx * f * 2, lerp(D.hip[1], D.neck[1], 0.26) + ny * f * 2]]); ctx.stroke();
  limb([D.hip, D.kF, D.fF], lw);
  // pés: tamancos de madeira escura
  for (const [k, ft] of [[D.kB, D.fB], [D.kF, D.fF]]) {
    const dx = ft[0] - k[0], dy = ft[1] - k[1], L = Math.hypot(dx, dy) || 1;
    ctx.strokeStyle = PP_WOOD_DARK; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'butt';
    poly(ctx, [[ft[0] - dx / L * 2, ft[1] - dy / L * 2], [ft[0] + dx / L * 5 - dy / L * f * 4, ft[1] + dy / L * 5 + dx / L * f * 4]]); ctx.stroke();
    ctx.lineCap = 'round';
  }
  // esferas das juntas
  for (const j of ['kB', 'eB', 'hip', 'kF']) ppJointBall(ctx, D[j], lw * 0.6);
  ppJointBall(ctx, D.sh, lw * 0.55);
  // cabeça: bola de madeira com o rosto pintado
  const H = D.head, hr = R.hr;
  let ux = H[0] - D.neck[0], uy = H[1] - D.neck[1];
  const hd = Math.hypot(ux, uy) || 1; ux /= hd; uy /= hd;
  const fx = -uy * f, fy = ux * f;
  // gorro de bobo da corte: ponta violeta que cai para trás com o guizo dourado
  ctx.fillStyle = '#4a2c8a'; ctx.strokeStyle = '#2a1850'; ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(H[0] + fx * hr * 0.9 + ux * hr * 0.3, H[1] + fy * hr * 0.9 + uy * hr * 0.3);
  ctx.quadraticCurveTo(H[0] + ux * hr * 1.6, H[1] + uy * hr * 1.6, H[0] - fx * hr * 1.4 + ux * hr * 1.3 + fx * Math.sin(t * 0.2) * 2, H[1] - fy * hr * 1.4 + uy * hr * 1.3);
  ctx.quadraticCurveTo(H[0] - fx * hr * 0.6 + ux * hr * 0.9, H[1] - fy * hr * 0.6 + uy * hr * 0.9, H[0] - fx * hr * 0.9 + ux * hr * 0.3, H[1] - fy * hr * 0.9 + uy * hr * 0.3);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e6c15a'; circle(ctx, H[0] - fx * hr * 1.4 + ux * hr * 1.3 + fx * Math.sin(t * 0.2) * 2, H[1] - fy * hr * 1.4 + uy * hr * 1.3, 2.2); ctx.fill();
  const g = ctx.createRadialGradient(H[0] - hr * 0.3, H[1] - hr * 0.35, hr * 0.1, H[0], H[1], hr);
  g.addColorStop(0, PP_WOOD_HI); g.addColorStop(0.6, PP_WOOD); g.addColorStop(1, PP_WOOD_DARK);
  ctx.fillStyle = g; circle(ctx, H[0], H[1], hr); ctx.fill();
  ctx.strokeStyle = PP_WOOD_LINE; ctx.lineWidth = 1.6; ctx.stroke();
  // rachadura da cabeça
  ctx.strokeStyle = 'rgba(60,34,16,0.75)'; ctx.lineWidth = 1;
  poly(ctx, [[H[0] - fx * hr * 0.2 - ux * hr * 0.95, H[1] - fy * hr * 0.2 - uy * hr * 0.95], [H[0] - fx * hr * 0.35 - ux * hr * 0.45, H[1] - fy * hr * 0.35 - uy * hr * 0.45], [H[0] - fx * hr * 0.15 - ux * hr * 0.1, H[1] - fy * hr * 0.15 - uy * hr * 0.1]]); ctx.stroke();
  // rosto pintado: bochechas, olhos, sorriso
  const E = [H[0] + fx * hr * 0.45 - ux * hr * 0.15, H[1] + fy * hr * 0.45 - uy * hr * 0.15];
  const E2 = [H[0] + fx * hr * 0.05 - ux * hr * 0.2, H[1] + fy * hr * 0.05 - uy * hr * 0.2];
  ctx.fillStyle = 'rgba(220,70,80,0.55)';
  circle(ctx, H[0] + fx * hr * 0.55 + ux * hr * 0.25, H[1] + fy * hr * 0.55 + uy * hr * 0.25, hr * 0.2); ctx.fill();
  if (glow > 0.05) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(E[0], E[1], 0, E[0], E[1], hr * 1.2);
    gg.addColorStop(0, `rgba(200,170,255,${0.8 * glow})`); gg.addColorStop(1, 'rgba(150,100,255,0)');
    ctx.fillStyle = gg; circle(ctx, E[0], E[1], hr * 1.2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = glow > 0.05 ? `rgb(${(40 + 180 * glow) | 0},${(20 + 160 * glow) | 0},255)` : '#1a1016';
  ctx.beginPath(); ctx.ellipse(E[0], E[1], hr * 0.17, hr * 0.24, Math.atan2(uy, ux), 0, TAU); ctx.fill();
  if (Math.abs(f * D.face) > 0.3) { ctx.beginPath(); ctx.ellipse(E2[0], E2[1], hr * 0.1, hr * 0.2, Math.atan2(uy, ux), 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#8a1a2a'; ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(H[0] + fx * hr * 0.1 + ux * hr * 0.35, H[1] + fy * hr * 0.1 + uy * hr * 0.35);
  ctx.quadraticCurveTo(H[0] + fx * hr * 0.5 + ux * hr * 0.62, H[1] + fy * hr * 0.5 + uy * hr * 0.62, H[0] + fx * hr * 0.82 + ux * hr * 0.3, H[1] + fy * hr * 0.82 + uy * hr * 0.3);
  ctx.stroke();
  // braço da frente por cima da cabeça e do tronco, com a esfera do cotovelo e as mãos
  limb([D.sh, D.eF, D.hF], lw * 0.9);
  ppJointBall(ctx, D.eF, lw * 0.6);
  for (const h of [D.hB, D.hF]) { ctx.fillStyle = PP_WOOD_HI; circle(ctx, h[0], h[1], lw * 0.5); ctx.fill(); ctx.strokeStyle = PP_WOOD_LINE; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
}

// fios dourados da cruz até o boneco, com a folga em catenária e um brilho que corre
function drawStrings(ctx, pts, t, glow) {
  if (!pts || pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i + 1 < pts.length; i += 2) {
    const a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const sag = Math.min(16, Math.max(0, 70 - d) * 0.22);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag;
    if (glow > 0.05) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(200,170,255,${0.35 * glow})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(90,60,20,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = `rgba(${PP_STRING_RGB},0.9)`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke();
    // brilho correndo pelo fio
    const u0 = (t * 0.045 + i * 0.23) % 1, u1 = Math.min(1, u0 + 0.12);
    const q = u => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * mx + u * u * b[0], v * v * a[1] + 2 * v * u * my + u * u * b[1]]; };
    ctx.strokeStyle = 'rgba(255,255,235,0.95)'; ctx.lineWidth = 1.6;
    poly(ctx, [q(u0), q(u1)]); ctx.stroke();
  }
  ctx.restore();
}

// cruz de controle de madeira, perpendicular ao antebraço, na mão da frente
function drawCross(ctx, X) {
  if (!X) return;
  const { c, ux, uy, nx, ny } = X;
  ctx.save();
  ctx.lineCap = 'round';
  const bar = (a, b, w) => {
    ctx.strokeStyle = PP_WOOD_LINE; ctx.lineWidth = w + 2.4; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = PP_WOOD_DARK; ctx.lineWidth = w; poly(ctx, [a, b]); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,0.45)'; ctx.lineWidth = w * 0.3; poly(ctx, [[a[0] - 1, a[1] - 1], [b[0] - 1, b[1] - 1]]); ctx.stroke();
  };
  bar([c[0] - nx * 22, c[1] - ny * 22], [c[0] + nx * 22, c[1] + ny * 22], 4.6);
  bar([c[0] - ux * 4, c[1] - uy * 4], [c[0] + ux * 24, c[1] + uy * 24], 4.2);
  ctx.fillStyle = '#e6c15a'; circle(ctx, c[0], c[1], 2.6); ctx.fill();
  ctx.restore();
}

// luva branca com punho violeta
function drawGlove(ctx, e, h, R, look) {
  const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const cx = h[0] - ux * 10, cy = h[1] - uy * 10, half = R.lw * 0.68;
  ctx.save();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = look.lapel; ctx.lineWidth = 5;
  poly(ctx, [[cx - nx * half, cy - ny * half], [cx + nx * half, cy + ny * half]]); ctx.stroke();
  ctx.fillStyle = look.glove; circle(ctx, h[0], h[1], R.lw * 0.62); ctx.fill();
  ctx.strokeStyle = 'rgba(80,60,110,0.6)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

// casaca sobre o tronco: gola alta, lapelas violeta, botões dourados e o plastrão branco
function drawCoat(ctx, S, look) {
  const R = S.R, hip = S.hip, neck = S.neck, f = Math.sign(S.face) || 1;
  let ux = neck[0] - hip[0], uy = neck[1] - hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy, ny = ux, w = R.tw * 0.95;
  const t0 = [hip[0] - ux * 2, hip[1] - uy * 2], t1 = [lerp(hip[0], neck[0], 1.04), lerp(hip[1], neck[1], 1.04)];
  const g = ctx.createLinearGradient(t0[0] - nx * w, t0[1] - ny * w, t0[0] + nx * w, t0[1] + ny * w);
  g.addColorStop(0, look.coatHi); g.addColorStop(0.5, look.coat); g.addColorStop(1, '#0f0818');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(t0[0] - nx * w * 1.15, t0[1] - ny * w * 1.15);
  ctx.lineTo(t1[0] - nx * w * 1.0, t1[1] - ny * w * 1.0);
  ctx.lineTo(t1[0] + nx * w * 1.0, t1[1] + ny * w * 1.0);
  ctx.lineTo(t0[0] + nx * w * 1.15, t0[1] + ny * w * 1.15);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
  // plastrão branco e lapelas
  const px = nx * f, py = ny * f;
  ctx.fillStyle = look.glove;
  ctx.beginPath();
  ctx.moveTo(t1[0] + px * w * 0.55, t1[1] + py * w * 0.55);
  ctx.lineTo(lerp(t0[0], t1[0], 0.45) + px * w * 0.25, lerp(t0[1], t1[1], 0.45) + py * w * 0.25);
  ctx.lineTo(t1[0] - px * w * 0.05, t1[1] - py * w * 0.05);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = look.lapel; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  poly(ctx, [[t1[0] + px * w * 0.95, t1[1] + py * w * 0.95], [lerp(t0[0], t1[0], 0.4) + px * w * 0.3, lerp(t0[1], t1[1], 0.4) + py * w * 0.3]]); ctx.stroke();
  poly(ctx, [[t1[0] - px * w * 0.95, t1[1] - py * w * 0.95], [lerp(t0[0], t1[0], 0.4) - px * w * 0.3, lerp(t0[1], t1[1], 0.4) - py * w * 0.3]]); ctx.stroke();
  ctx.fillStyle = look.gold;
  for (const u of [0.18, 0.32, 0.46]) { circle(ctx, lerp(t0[0], t1[0], u) + px * w * 0.2, lerp(t0[1], t1[1], u) + py * w * 0.2, 1.7); ctx.fill(); }
  // gola alta
  ctx.strokeStyle = look.coatHi; ctx.lineWidth = R.tw * 0.55;
  poly(ctx, [[t1[0] - nx * w * 0.9, t1[1] - ny * w * 0.9], [t1[0] + nx * w * 0.9, t1[1] + ny * w * 0.9]]); ctx.stroke();
}

// máscara de porcelana (sorriso pintado, olhos escuros, lágrima dourada) e a cartola
function drawMaskAndHat(ctx, S, look, t) {
  const R = S.R, hr = R.hr, f = Math.sign(S.face) || 1, H = S.head;
  let ux = H[0] - S.neck[0], uy = H[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const fx = -uy * f, fy = ux * f;
  const vis = Math.abs(S.face);
  // máscara: só a frente do rosto
  const g = ctx.createRadialGradient(H[0] + fx * hr * 0.3 - ux * hr * 0.2, H[1] + fy * hr * 0.3 - uy * hr * 0.2, hr * 0.1, H[0], H[1], hr * 1.02);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, look.porcelain); g.addColorStop(1, '#d9d0d6');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  const base = Math.atan2(fy, fx);
  ctx.arc(H[0], H[1], hr * 0.98, base - 1.25 * Math.max(0.35, vis), base + 1.25 * Math.max(0.35, vis));
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,110,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  // olhos: amêndoas escuras
  ctx.fillStyle = '#120a14';
  const E = [H[0] + fx * hr * 0.5 - ux * hr * 0.18, H[1] + fy * hr * 0.5 - uy * hr * 0.18];
  ctx.beginPath(); ctx.ellipse(E[0], E[1], hr * 0.21, hr * 0.12, Math.atan2(fy, fx) + 0.35 * f, 0, TAU); ctx.fill();
  if (vis > 0.35) {
    const E2 = [H[0] + fx * hr * 0.12 - ux * hr * 0.22, H[1] + fy * hr * 0.12 - uy * hr * 0.22];
    ctx.beginPath(); ctx.ellipse(E2[0], E2[1], hr * 0.14 * vis, hr * 0.11, Math.atan2(fy, fx) + 0.2 * f, 0, TAU); ctx.fill();
  }
  // lágrima dourada sob o olho da frente
  ctx.fillStyle = look.gold;
  ctx.beginPath();
  ctx.moveTo(E[0] + ux * hr * 0.1, E[1] + uy * hr * 0.1);
  ctx.lineTo(E[0] + ux * hr * 0.45 + fx * hr * 0.08, E[1] + uy * hr * 0.45 + fy * hr * 0.08);
  ctx.lineTo(E[0] + ux * hr * 0.45 - fx * hr * 0.08, E[1] + uy * hr * 0.45 - fy * hr * 0.08);
  ctx.closePath(); ctx.fill();
  // sorriso pintado, fino e largo demais
  ctx.strokeStyle = '#9a1830'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(H[0] + fx * hr * 0.2 + ux * hr * 0.42, H[1] + fy * hr * 0.2 + uy * hr * 0.42);
  ctx.quadraticCurveTo(H[0] + fx * hr * 0.62 + ux * hr * 0.7, H[1] + fy * hr * 0.62 + uy * hr * 0.7, H[0] + fx * hr * 0.9 + ux * hr * 0.3, H[1] + fy * hr * 0.9 + uy * hr * 0.3);
  ctx.stroke();
  // cartola: aba larga e copa alta, um pouco para trás
  const top = [H[0] + ux * hr * 0.72, H[1] + uy * hr * 0.72];
  const bw = hr * (0.5 + 0.9 * Math.max(0.3, vis)), ch = hr * 1.25;
  const tilt = -0.14;
  const cx = ux + fx * tilt, cy = uy + fy * tilt;
  ctx.fillStyle = '#120a1c'; ctx.strokeStyle = '#2d1c48'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(top[0] - fx * bw * 0.78, top[1] - fy * bw * 0.78);
  ctx.lineTo(top[0] - fx * bw * 0.68 + cx * ch, top[1] - fy * bw * 0.68 + cy * ch);
  ctx.lineTo(top[0] + fx * bw * 0.74 + cx * ch, top[1] + fy * bw * 0.74 + cy * ch);
  ctx.lineTo(top[0] + fx * bw * 0.8, top[1] + fy * bw * 0.8);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#1a1028'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  poly(ctx, [[top[0] - fx * bw * 1.15, top[1] - fy * bw * 1.15], [top[0] + fx * bw * 1.15, top[1] + fy * bw * 1.15]]); ctx.stroke();
  // faixa violeta com broche dourado
  ctx.strokeStyle = look.lapel; ctx.lineWidth = 3.4; ctx.lineCap = 'butt';
  poly(ctx, [[top[0] - fx * bw * 0.76 + cx * hr * 0.22, top[1] - fy * bw * 0.76 + cy * hr * 0.22], [top[0] + fx * bw * 0.78 + cx * hr * 0.22, top[1] + fy * bw * 0.78 + cy * hr * 0.22]]); ctx.stroke();
  ctx.fillStyle = look.gold; circle(ctx, top[0] + fx * bw * 0.5 + cx * hr * 0.22, top[1] + fy * bw * 0.5 + cy * hr * 0.22, 2.2); ctx.fill();
  // brilho da copa
  ctx.strokeStyle = 'rgba(170,130,255,0.35)'; ctx.lineWidth = 1.5;
  poly(ctx, [[top[0] - fx * bw * 0.55 + cx * hr * 0.4, top[1] - fy * bw * 0.55 + cy * hr * 0.4], [top[0] - fx * bw * 0.5 + cx * ch * 0.92, top[1] - fy * bw * 0.5 + cy * ch * 0.92]]); ctx.stroke();
  ctx.restore();
  void t;
}

Object.assign(CHAR_DEFS.puppeteer.look, {
  attach(view) { return new Marionette(this, view); },
  // sobre o corpo: casaca, luva de trás e a máscara com a cartola
  drawBody(ctx, S, view, env) {
    drawCoat(ctx, S, this);
    drawGlove(ctx, S.eB, S.hB, S.R, this);
    drawMaskAndHat(ctx, S, this, env.time);
  },
  // na frente: luva da frente, os fios, o boneco e a cruz na mão
  drawFront(ctx, S, view, env) {
    drawGlove(ctx, S.eF, S.hF, S.R, this);
    const ex = view.extra;
    if (!ex || !ex.S) return;
    const D = lerpSkel(ex.Sprev, ex.S, env.alpha);
    drawStrings(ctx, S.strings, view.t, ex.glow);
    drawDoll(ctx, D, ex.glow, view.t);
    drawCross(ctx, ppCross(S));
  },
});
