// The Cosmos Upgrade — Peri, o Cometa: aparelho físico (só apresentação).
// As DUAS CAUDAS saem da nuca e apontam sempre para LONGE DO OPONENTE (o "vento solar"): a de ÍONS é uma corda dura de
// 12 nós, fina e reta, que treme; a de POEIRA é a fita de pano larga (`look.cloth`, tipo `strip`), curva e caída. Quando o
// oponente troca de lado, a direção das caudas gira POR CIMA DA CABEÇA (o ângulo anda de -14° a -166° passando por -90°).
// Na corrida, a velocidade soma ao vento; na freada, as caudas passam por cima dele e voltam. Em volta do núcleo de gelo
// giram cinco LASCAS soltas (OrbitSwarm de 5, raio curto), que espalham no golpe que ele leva.
'use strict';

const CMT_ION_N = 12, CMT_ION_LEN = 150, CMT_CHIP_N = 5;
const CMT_INK = '#16202c', CMT_ICE = '#d8f1ff', CMT_ICE_SH = '#9cc8e6', CMT_ICE_DEEP = '#5d8fb8', CMT_ION = '#4aa8ff', CMT_ION_HI = '#bfe4ff';
const CMT_DUST = '#f1d79a', CMT_DUST_SH = '#c9a862', CMT_ROCK = '#1a1c22';
const CMT_ICE_RGB = '216,241,255', CMT_ION_RGB = '74,168,255', CMT_DUST_RGB = '241,215,154', CMT_GLOW_RGB = '160,220,255';
// ângulo das caudas (graus, no mundo): oponente à esquerda → caudas para a direita, e vice-versa
const CMT_TAIL_R = -14, CMT_TAIL_L = -166;

// onde está o oponente (na luta, G.M; na vitrine, view.foe); null fora disso
function cmtFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined) return null;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? O : null;
}
// a nuca: atrás da cabeça, do lado oposto ao rosto
function cmtNape(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  // n = para a frente do rosto; a nuca fica do lado oposto, um pouco abaixo do centro da cabeça
  const nx = -uy * f, ny = ux * f;
  return [S.head[0] - nx * hr * 0.6 - ux * hr * 0.15, S.head[1] - ny * hr * 0.6 - uy * hr * 0.15];
}

function cmtAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, pulse: 0, jolt: 0, ang: CMT_TAIL_R, away: 1, nape: [0, 0], vx: 0, vy: 0, brake: 0,
    ion: new PhysRope(CMT_ION_N, CMT_ION_LEN, { grav: 60, damp: 0.9, floor: 0 }),
    chips: new OrbitSwarm(CMT_CHIP_N, { radius: 30, flat: 0.55, speed: 2.2, hz: 3.4, zeta: 0.5 }),
  };
  ex.chips.items.forEach((q, i) => { q.seed = 7 + i * 13; q.size = 4.2 + ((i * 3) % 4) * 0.9; });
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s;
    if (live) { ex.t++; ex.pulse *= 0.9; ex.jolt *= 0.9; ex.brake *= 0.92; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    // o vento solar: para longe do oponente (sem oponente, para trás de quem ele olha)
    const O = cmtFoeOf(view, F), fx = F.x !== undefined ? F.x : S.hip[0];
    ex.away = O ? (Math.sign(fx - O.x) || -(Math.sign(S.face) || 1)) : -(Math.sign(S.face) || 1);
    const want = ex.away > 0 ? CMT_TAIL_R : CMT_TAIL_L;
    if (live) ex.ang += (want - ex.ang) * 0.1;
    ex.vx += ((F.vx || 0) - ex.vx) * 0.25; ex.vy += ((F.vy || 0) - ex.vy) * 0.25;
    // a direção final: o vento solar mais o arrasto da velocidade (correndo, as caudas deitam atrás)
    const a = ex.ang * DEG, sp = Math.hypot(ex.vx, ex.vy), drag = Math.min(1.2, sp / 900);
    let dx = Math.cos(a) - (sp > 1 ? ex.vx / sp : 0) * drag, dy = Math.sin(a) - (sp > 1 ? ex.vy / sp : 0) * drag * 0.6;
    const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    ex.dir = [dx, dy];
    ex.nape = cmtNape(S);
    // na freada as caudas passam por cima: um chute para a frente e para cima, uma vez
    if (live && F.anim === 'brake' && F.af <= 1) {
      const f = Math.sign(S.face) || 1;
      ex.brake = 1;
      ex.ion.kick(ex.nape[0], ex.nape[1], f * 1300, -900, 400);
      for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, f * 900, -700);
    }
    // cauda de íons: corda dura, puxada para a reta do vento e tremendo
    ex.ion.step(ex.nape, null, live);
    if (live) {
      const P = ex.ion.pts, seg = CMT_ION_LEN * s / (CMT_ION_N - 1), shake = 1.2 + ex.heat * 2 + ex.jolt * 6;
      for (let i = 1; i < CMT_ION_N; i++) {
        const k = i / (CMT_ION_N - 1), wob = Math.sin(ex.t * 0.55 + i * 1.3) * shake * k;
        const tx = ex.nape[0] + dx * seg * i - dy * wob, ty = ex.nape[1] + dy * seg * i + dx * wob;
        const stiff = 0.22 * (1 - ex.brake * 0.85);
        P[i][0] += (tx - P[i][0]) * stiff; P[i][1] += (Math.min(-2, ty) - P[i][1]) * stiff;
      }
    }
    // cauda de poeira: o pano é puxado para a curva do vento (larga, caída na ponta)
    if (live) {
      for (const cl of view.cloths || []) {
        if (!cl.ready || cl.cfg.type !== 'strip') continue;
        const L = cl.len * (cl.k || 1), st = 0.05 * (1 - ex.brake * 0.8);
        for (let r = 1; r < cl.rows; r++) {
          const k = r / (cl.rows - 1);
          for (let c = 0; c < cl.cols; c++) {
            // larga: abre em leque até a ponta; curva: a ponta cai
            const i = cl.idx(c, r), off = (c - (cl.cols - 1) / 2) * 30 * s * (0.25 + k);
            const tx = ex.nape[0] + dx * L * k - dy * off, ty = ex.nape[1] + dy * L * k + dx * off + 54 * s * k * k;
            cl.x[i] += (tx - cl.x[i]) * st; cl.y[i] += (Math.min(-2, ty) - cl.y[i]) * st;
          }
        }
      }
    }
    // as lascas do núcleo: anel curto em volta da cabeça
    ex.chips.radius = (S.R.hr * 1.5 + ex.heat * 8) * (1 + ex.pulse * 0.4);
    ex.chips.speed = 2.2 + ex.heat * 2.4 + Math.min(2, sp / 500);
    ex.chips.step(S.head[0], S.head[1], ex.t / 60, live);
  };
  // apanhou: as caudas chicoteiam, as lascas espalham
  ex.hit = (e, dmg) => {
    const m = 260 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    ex.ion.kick(e.px !== undefined ? e.px : ex.nape[0], e.py !== undefined ? e.py : ex.nape[1], d * m, -m * 0.5, 260);
    ex.chips.kick(ex.S ? ex.S.head[0] : 0, ex.S ? ex.S.head[1] : 0, m * 0.5);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.4);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; };
  ex.land = (v) => { ex.ion.kick(ex.nape[0], ex.nape[1], 0, v * 0.3, 200); ex.chips.kick(ex.S ? ex.S.head[0] : 0, ex.S ? ex.S.head[1] - 20 : 0, v * 0.12); };
  return ex;
}
