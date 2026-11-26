// Arcanos — Mestre dos Portais, o Porteiro do Avesso: aparelho físico (só apresentação; nada daqui entra na simulação).
//  - MOLHO DE CHAVES: corrente de 6 nós (PhysRope) presa no cinto, do lado de trás do quadril, com a argola de latão na
//    ponta e SETE CHAVINHAS penduradas nela (cada uma um pingente de 2 nós). Tilinta no andar, chicoteia nos giros, abre
//    em leque na queda; a cada impulso forte toca o som próprio (prtJingle).
//  - JUGULAR DO QUEPE: tira de couro de 3 nós presa na pala, solta embaixo do queixo.
//  - O QUEPE: mola própria (ex.cap, em radianos): tomba para trás quando ele apanha e volta; no prtRise a mão o segura.
//  - O FRAQUE: as DUAS CAUDAS são duas correntes de 7 nós (PhysRope) presas atrás do quadril, um pouco acima dele. Cada
//    nó é puxado por uma mola para a forma de repouso: para baixo e para trás, por fora das pernas (abre com a corrida).
//    No ar o par abre em TESOURA (a de trás sobe, a da frente desce) perto do topo do pulo e na pose que abre (aux);
//    na queda rápida as duas sobem com o vento. A aba curta da libré (look.cloth 'flap') abre com a pose (aux).
//  - prtTeleport(): o corpo atravessou uma porta (salto de posição) — histórico, cordas e panos voltam ao lugar novo.
'use strict';

const PRT_RING_N = 6, PRT_RING_LEN = 30, PRT_CHARMS = 7, PRT_CHARM_LEN = 13, PRT_STRAP_N = 3, PRT_STRAP_LEN = 20;
const PRT_RING_R = 7;
// as caudas do fraque: 7 nós, 70 de comprimento (da cintura até a panturrilha)
const PRT_TAIL_N = 7, PRT_TAIL_LEN = 70;
const PRT_INK = '#0d0f16', PRT_BRASS = '#c99a3e', PRT_BRASS_HI = '#f1cf7a', PRT_BRASS_LO = '#7a5a1e';
const PRT_DAY = '#ffe08a', PRT_NIGHT = '#9d8cff', PRT_AMBER = '#ffb347';
const PRT_DAY_RGB = '255,224,138', PRT_NIGHT_RGB = '157,140,255', PRT_AMBER_RGB = '255,179,71', PRT_BRASS_RGB = '201,154,62';

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do peito)
function prtFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// referencial da cabeça (u para o alto da cabeça, n para o rosto)
function prtHeadFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f };
}
// o ponto do cinto onde o molho fica preso: atrás do quadril, um pouco acima
function prtBeltPt(S, fr) {
  const s = S.R.s, tw = S.R.tw;
  return [S.hip[0] + fr.ux * 14 * s - fr.nx * tw * 0.42 * fr.fa, S.hip[1] + fr.uy * 14 * s - fr.ny * tw * 0.42 * fr.fa];
}
// a raiz da jugular: na pala do quepe, do lado do rosto
function prtStrapRoot(S, ex) {
  const hr = S.R.hr, H = prtHeadFrame(S), a = ex ? ex.cap : 0, c = Math.cos(a), sn = Math.sin(a);
  const bx = H.ux * 0.55 + H.nx * 0.55, by = H.uy * 0.55 + H.ny * 0.55;
  return [S.head[0] + (bx * c - by * sn * H.f) * hr, S.head[1] + (by * c + bx * sn * H.f) * hr];
}

function prtAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, fan: 0, jolt: 0, cap: 0, capV: 0, jingleCD: 0, clothResets: 0, vx: 0, vy: 0,
    ring: new PhysRope(PRT_RING_N, PRT_RING_LEN, { grav: 1350, damp: 0.93, floor: 0 }),
    charms: Array.from({ length: PRT_CHARMS }, () => new PhysRope(2, PRT_CHARM_LEN, { grav: 1500, damp: 0.9, floor: 0 })),
    strap: new PhysRope(PRT_STRAP_N, PRT_STRAP_LEN, { grav: 1000, damp: 0.9 }),
    tails: [0, 1].map(() => new PhysRope(PRT_TAIL_N, PRT_TAIL_LEN, { grav: 1500, damp: 0.9, floor: -1 })),
    tailBack: [-1, 0], tailDown: [0, 1],
    knob: [0, 0], ringSpin: 0, ringSpinV: 0, exitN: null, exitT: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = prtFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; if (ex.jingleCD > 0) ex.jingleCD--; if (ex.exitT > 0) ex.exitT--; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.fan += (clamp(S.P[PX.aux], 0, 1) - ex.fan) * 0.3;
    ex.vx += ((F.vx || 0) - ex.vx) * 0.25; ex.vy += ((F.vy || 0) - ex.vy) * 0.25;
    prtStepCap(ex, F, S, live);
    prtStepRing(ex, F, S, s, fr, live);
    ex.strap.step(prtStrapRoot(S, ex), null, live);
    prtStepTails(ex, F, S, fr, live);
    // rede de segurança: pano que perdeu a forma (valor não finito ou longe demais da fixação) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !prtClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    for (const r of [ex.ring, ex.strap, ...ex.charms, ...ex.tails]) if (r.ready && !prtRopeSane(r, S)) r.ready = false;
  };
  // apanhou: o quepe tomba, o molho chicoteia e as caudas sobem
  ex.hit = (e, dmg) => {
    const m = 260 + Math.min(dmg, 140) * 6, d = e.dir || 1, S = ex.S;
    ex.capV += -(0.08 + Math.min(dmg, 120) / 600) * 60 * (e.h === 'high' ? 1.5 : 1);
    if (S) {
      const b = prtBeltPt(S, prtFrame(S));
      ex.ring.kick(b[0], b[1], d * m, -m * 0.5, 120);
      for (const c of ex.charms) c.kick(b[0], b[1], d * m * 0.8, -m * 0.4, 160);
      for (const t of ex.tails) t.kick(b[0], b[1], d * m * 0.7, -m * 0.6, 200);
    }
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.5);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    ex.ringSpinV += d * 0.5;
  };
  ex.recoil = () => { ex.ringSpinV += 0.3; };
  ex.land = v => {
    const S = ex.S;
    if (!S) return;
    const b = prtBeltPt(S, prtFrame(S));
    ex.ring.kick(b[0], b[1], 0, v * 0.3, 120);
    for (const c of ex.charms) c.kick(b[0], b[1], 0, v * 0.35, 140);
    ex.capV += Math.min(4, v / 600);
  };
  // atravessou uma porta: tudo o que tem memória de posição volta ao corpo, que agora está em outro lugar
  ex.prtTeleport = (n) => {
    view.hist.length = 0; view.Sprev = null;
    for (const r of [ex.ring, ex.strap, ...ex.charms, ...ex.tails]) r.ready = false;
    for (const cl of view.cloths || []) cl.ready = false;
    if (n) { ex.exitN = n; ex.exitT = 4; }
  };
  return ex;
}

// o quepe: mola amortecida; o tranco da cabeça e os golpes o tombam para trás, e ele volta passando um pouco do ponto
function prtStepCap(ex, F, S, live) {
  if (!live) return;
  const held = F.anim === 'jump' || F.anim === 'jumpB' || F.anim === 'fid.prtCap';
  const k = held ? 900 : 260, c = held ? 50 : 9;
  ex.capV += (-k * ex.cap - c * ex.capV) * DT;
  // queda rápida: a pala pega vento e o quepe quer subir
  if ((F.vy || 0) > 900 && !held) ex.capV -= 0.6;
  ex.cap = clamp(ex.cap + ex.capV * DT, -0.75, 0.3);
  if (!Number.isFinite(ex.cap) || !Number.isFinite(ex.capV)) { ex.cap = 0; ex.capV = 0; }
}

// o molho: a corrente desce do cinto até a argola; as chavinhas pendem em leque da metade de baixo da argola
function prtStepRing(ex, F, S, s, fr, live) {
  const b = prtBeltPt(S, fr);
  ex.ring.step(b, null, live);
  const P = ex.ring.pts, end = P[PRT_RING_N - 1], pre = P[PRT_RING_N - 2];
  // a argola gira com o balanço da corrente (e com os golpes)
  if (live) {
    const sw = (end[0] - pre[0]) / (PRT_RING_LEN / (PRT_RING_N - 1));
    ex.ringSpinV += (sw * 0.6 - ex.ringSpin) * 0.12 - ex.ringSpinV * 0.12;
    ex.ringSpin = clamp(ex.ringSpin + ex.ringSpinV, -2.4, 2.4);
  }
  const dx = end[0] - pre[0], dy = end[1] - pre[1], L = Math.hypot(dx, dy) || 1;
  const R = PRT_RING_R * s, cx = end[0] + dx / L * R, cy = end[1] + dy / L * R;
  ex.knob[0] = cx; ex.knob[1] = cy;
  const base = Math.atan2(dy, dx) + ex.ringSpin * 0.4;
  let speed = 0;
  for (let i = 0; i < PRT_CHARMS; i++) {
    const a = base + (i / (PRT_CHARMS - 1) - 0.5) * 2.4, rope = ex.charms[i];
    const old = rope.ready ? [rope.pts[1][0], rope.pts[1][1]] : null;
    rope.step([cx + Math.cos(a) * R, cy + Math.sin(a) * R], null, live);
    // abre em leque na queda: cada chavinha ganha um empurrão para fora do centro da argola
    if (live && (F.vy || 0) > 500 && F.y < -20) {
      const q = rope.pts[1], ox = Math.cos(a), oy = Math.sin(a) - 0.6;
      q[0] += ox * 0.9 * s; q[1] += oy * 0.9 * s;
    }
    if (old) speed = Math.max(speed, Math.hypot(rope.pts[1][0] - old[0], rope.pts[1][1] - old[1]) / DT);
  }
  // tilinta a cada impulso forte (som próprio; a vista da seleção não toca)
  if (live && speed > 520 && ex.jingleCD === 0 && typeof Sound !== 'undefined' && typeof G !== 'undefined' && G && G.M && ex.F && ex.F.slot !== undefined) {
    Sound.sfx('prtJingle', clamp(speed / 1600, 0.12, 0.45), { pitch: 0.9 + ((ex.t * 7) % 5) * 0.05 });
    ex.jingleCD = 14;
  }
}

// a raiz de uma cauda: atrás do quadril, um pouco acima (a cintura da libré); a de trás mais para trás
function prtTailRoot(S, fr, back) {
  const s = S.R.s, b = S.R.tw * (back ? 0.95 : 0.7) * fr.fa;
  return [S.hip[0] - fr.nx * b + fr.ux * 5 * s, S.hip[1] - fr.ny * b + fr.uy * 5 * s];
}
// os ângulos de repouso (graus a partir de "para baixo", girando para as costas): [cauda de trás, cauda da frente]
function prtTailAngles(ex, F) {
  const run = clamp(Math.abs(ex.vx) / 600, 0, 1);
  let b = 27 + run * 46, f = 13 + run * 36;
  if (F.y < -10) {
    const vy = F.vy || 0, fall = clamp((vy - 250) / 900, 0, 1), top = clamp(1 - Math.abs(vy) / 650, 0, 1);
    // subindo: arrastam para baixo; no topo abrem em tesoura; na queda rápida sobem com o vento
    b = lerp(lerp(26, 104, top), 150, fall); f = lerp(lerp(10, 24, top), 118, fall);
  }
  // a pose que abre (chute em tesoura, a Rebatida no ar): a de trás sobe, a da frente desce
  return [lerp(b, 128, ex.fan), lerp(f, 10, ex.fan)];
}
function prtStepTails(ex, F, S, fr, live) {
  const down = [-fr.ux, -fr.uy], back = [-fr.nx, -fr.ny], ang = prtTailAngles(ex, F);
  const bl = Math.hypot(back[0], back[1]) || 1, air = F.y < -10;
  back[0] /= bl; back[1] /= bl;
  ex.tailDown = down; ex.tailBack = back;
  for (let t = 0; t < 2; t++) {
    const rope = ex.tails[t], root = prtTailRoot(S, fr, t === 0);
    rope.step(root, null, live);
    const P = rope.pts, n = rope.n;
    // a mola de forma: cada nó vai para o seu lugar na reta de repouso (firme na raiz, solta na ponta)
    if (live) {
      const a = ang[t] * Math.PI / 180, dx = down[0] * Math.cos(a) + back[0] * Math.sin(a), dy = down[1] * Math.cos(a) + back[1] * Math.sin(a);
      for (let i = 1; i < n; i++) {
        const u = i / (n - 1), k = air ? lerp(0.42, 0.2, u) : lerp(0.34, 0.1, u), L = rope.seg * i;
        P[i][0] += (root[0] + dx * L - P[i][0]) * k;
        P[i][1] += (Math.min(-1, root[1] + dy * L) - P[i][1]) * k;
      }
    }
    // versão final: a trava roda também no hitstop (live falso), senão a raiz anda e a cauda esticava até ~107 de 70
    // o pano não estica: da raiz para a ponta, nenhum gomo passa do comprimento (o golpe rápido não puxa a cauda)
    for (let i = 1; i < n; i++) {
      const ddx = P[i][0] - P[i - 1][0], ddy = P[i][1] - P[i - 1][1], d = Math.hypot(ddx, ddy), mx = rope.seg * 1.04;
      if (d > mx) { P[i][0] = P[i - 1][0] + ddx / d * mx; P[i][1] = P[i - 1][1] + ddy / d * mx; }
    }
  }
}
// medido em relação à fixação do próprio pano (cl.ax/ay)
function prtClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
function prtRopeSane(r, S) {
  for (const q of r.pts) if (!Number.isFinite(q[0]) || !Number.isFinite(q[1]) || Math.abs(q[0] - S.hip[0]) > 400 || Math.abs(q[1] - S.hip[1]) > 400) return false;
  return true;
}

PRT_DEF.look.attach = prtAttach;
