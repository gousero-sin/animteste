// Monge Exorcista (porte 4.5): aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - AS SEIS ARGOLAS do shakujō: cada uma pende do seu ponto na cabeça de ferro com uma VecSpring própria (atrasa quando o
//    bastão acelera, passa do ponto, bate e tilinta). São o medidor: acesas (F.xrcRings) em ouro, as outras ferro. No
//    Corpo de Luz voam para um HALO atrás do cesto (OrbitSwarm de 6, de pé, raio 30, giro lento, sem hitbox) e a da vez
//    pisca; no Bastão Nu rolam pelo chão e voltam uma a uma.
//  - FIEIRA DE TALISMÃS: PhysRope de 8 nós na faixa, de um quadril ao outro, com 5 papéis rígidos pendurados entre os nós;
//    um some quando ele cola ou lança papel e volta em 40 quadros.
//  - MALA no pulso de trás: duas voltas no antebraço e uma volta solta (PhysRope de 12 nós, as duas pontas no pulso) com a
//    borla vermelha. VAJRA de bronze atrás do quadril (PhysRope de 3 nós); vai à mão quando a pose pede (aux 2).
//  - TENGAI: peça rígida com mola de inclinação e de altura (atrasa na virada, salta ao apanhar e assenta torto) e dois
//    cordões de queixo (PhysRope de 5 nós). DUAS TIRAS DE PAPEL no colar do bastão (PhysRope de 4 nós).
// Qualquer peça com valor não finito ou longe demais do corpo volta ao lugar (`ready = false`).
'use strict';

const XRC_INK = '#0e0a14', XRC_GOLD = '#e3b341', XRC_GOLD_HI = '#fff0b8', XRC_GOLD_RGB = '227,179,65', XRC_LIGHT_RGB = '255,225,150';
const XRC_IRON = '#2a2a31', XRC_IRON_HI = '#5a5a66', XRC_PAPER = '#efe4c4', XRC_VERMILION = '#c8372d';
const XRC_RING_N = 6, XRC_RING_R = 7.5;
const XRC_FIEIRA_N = 8, XRC_PAPER_N = 5, XRC_PAPER_BACK = 40;
const XRC_MALA_N = 12, XRC_MALA_LEN = 58, XRC_VAJRA_N = 3, XRC_VAJRA_LEN = 16, XRC_STRIP_N = 4, XRC_STRIP_LEN = 34, XRC_CORD_N = 5;
const XRC_HAT_R = 34;
const XRC_HURT_ST = new Set(['hitstun', 'juggle', 'ko', 'koDown', 'down', 'gbreak', 'parried', 'cineVictim', 'grabbed', 'frozen']);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto), T (comprimento)
function xrcRigFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const xrcRigAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
// referencial da cabeça: u (do pescoço à cabeça), n (para a frente)
function xrcRigHead(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f };
}
const xrcMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function xrcRigSpring(hz, zeta, n = 2) {
  if (typeof VecSpring === 'function') return new VecSpring(n, hz, zeta);
  const w = TAU * hz;
  return {
    x: new Float32Array(n), v: new Float32Array(n),
    kick(i, v) { this.v[i] += v; },
    step(dt) { for (let i = 0; i < n; i++) { this.v[i] += (-w * w * this.x[i] - 2 * zeta * w * this.v[i]) * dt; this.x[i] += this.v[i] * dt; } },
    reset() { this.x.fill(0); this.v.fill(0); },
  };
}
function xrcRopeSane(rope, ax, ay, lim) {
  for (const p of rope.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0] - ax) > lim || Math.abs(p[1] - ay) > lim) return false;
  return true;
}
function xrcClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
// a cabeça do shakujō: o eixo do bastão (u, do pé às argolas), a normal e o centro do aro de ferro
function xrcStaffHead(S) {
  if (!S.tip || !S.butt) return null;
  let ux = S.tip[0] - S.butt[0], uy = S.tip[1] - S.butt[1];
  const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  const s = S.R.s, nx = -uy, ny = ux;
  const c = [S.tip[0] - ux * 12 * s, S.tip[1] - uy * 12 * s];
  return { ux, uy, nx, ny, L, c, s, collar: [S.tip[0] - ux * 36 * s, S.tip[1] - uy * 36 * s] };
}
// o ponto do aro de onde pende a argola i (três de cada lado, de cima para baixo)
function xrcRingHang(H, i) {
  const side = i < 3 ? 1 : -1, k = i % 3, a = (-0.75 + k * 0.62) * 1.1;
  const along = Math.cos(a) * 14 * H.s, across = Math.sin(Math.PI / 2 - Math.abs(a) * 0.4) * 13 * H.s * side;
  return [H.c[0] + H.ux * along + H.nx * across, H.c[1] + H.uy * along + H.ny * across];
}
// a mão de trás segura o vajra (aux 2) — e o desenho do quadril o esconde
const xrcVajraInHand = S => Math.round(S.P[PX.aux]) === 2;
// o tengai sai da cabeça no combo do Cesto (na mão, na cabeça do rival e voltando)
function xrcHatOff(F) {
  if (!F || F.mv !== 'KCU' || F.st !== 'attack') return 0;
  return F.mf >= 7 && F.mf < 40 ? 1 : 0;
}

// mangas e pontas da faixa: depois do passo do pano, nenhum elo passa de 1,08× o natural (o cotovelo e o quadril voam
// nos golpes de avanço e a malha de 5 iterações não acompanha: o pano esticava até 1,5×)
const XRC_CLOTH_MAX = 1.08;
function xrcClampCloth(cl) {
  if (!cl.ready) return;
  const L = cl.segH * (cl.k || 1) * XRC_CLOTH_MAX;
  for (let c = 0; c < cl.cols; c++) {
    for (let r = 1; r < cl.rows; r++) {
      const a = cl.idx(c, r - 1), b = cl.idx(c, r), dx = cl.x[b] - cl.x[a], dy = cl.y[b] - cl.y[a], d = Math.hypot(dx, dy);
      if (d <= L || d < 1e-6) continue;
      const k = L / d;
      cl.x[b] = cl.x[a] + dx * k; cl.y[b] = cl.y[a] + dy * k;
      cl.px[b] = lerp(cl.px[b], cl.x[b], 0.5); cl.py[b] = lerp(cl.py[b], cl.y[b], 0.5);
    }
  }
}
function xrcAttach(view) {
  for (const cl of view.cloths || []) {
    if (!/^(manga|faixa|saia)/.test(cl.cfg.xrc || '')) continue;
    const step = cl.step.bind(cl);
    // na pausa do golpe o pano só prende a fileira de cima: a âncora vai junto, para não sair com um tranco depois dela
    cl.step = (S, F, live, t) => { step(S, F, live, t); xrcClampCloth(cl); if (!live && cl.ready) { cl.ax = cl.x[0]; cl.ay = cl.y[0]; } };
  }
  const ex = {
    F: null, S: null, t: 0, lit: 1, luz: 0, dark: 0, darkT: 0, jolt: 0, ring: 0, resets: 0, lightK: 0, prevHead: null, headV: [0, 0],
    rings: Array.from({ length: XRC_RING_N }, () => ({ off: xrcRigSpring(8.5, 0.24), x: 0, y: 0, vx: 0, vy: 0, hx: null, hy: 0, hvx: 0, hvy: 0, lit: 0, ready: false })),
    halo: new OrbitSwarm(XRC_RING_N, { radius: 30, flat: 1, speed: 0.55, hz: 3.4, zeta: 0.7 }), haloK: 0, groundK: 0,
    fieira: new PhysRope(XRC_FIEIRA_N, 60, { grav: 1200, damp: 0.9, floor: -2 }),
    mala: new PhysRope(XRC_MALA_N, XRC_MALA_LEN, { grav: 1500, damp: 0.92, floor: -2 }),
    vajra: new PhysRope(XRC_VAJRA_N, XRC_VAJRA_LEN, { grav: 1500, damp: 0.86, floor: -2 }),
    strips: [new PhysRope(XRC_STRIP_N, XRC_STRIP_LEN, { grav: 1100, damp: 0.9, floor: -2 }), new PhysRope(XRC_STRIP_N, XRC_STRIP_LEN * 0.8, { grav: 1100, damp: 0.9, floor: -2 })],
    cords: [new PhysRope(XRC_CORD_N, 26, { grav: 900, damp: 0.9, floor: -2 }), new PhysRope(XRC_CORD_N, 26, { grav: 900, damp: 0.9, floor: -2 })],
    hat: xrcRigSpring(3.4, 0.22), hatOff: 0, paperOut: new Array(XRC_PAPER_N).fill(0), paperNext: 0, wasAir: false, fallV: 0, vx: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const fr = xrcRigFrame(S), s = S.R.s;
    if (live) {
      ex.t++; ex.jolt *= 0.86; ex.ring *= 0.8;
      for (let i = 0; i < XRC_PAPER_N; i++) if (ex.paperOut[i] > 0) ex.paperOut[i]--;
      ex.vx += ((F.vx || 0) - ex.vx) * 0.3;
      ex.lit = F.xrcRings === undefined ? 3 : F.xrcRings;
      ex.luz = F.xrcLuz ? 1 : 0;
      ex.darkT = F.xrcDarkT || 0;
      ex.lightK += ((ex.luz ? 1 : 0) - ex.lightK) * 0.1;
      ex.hatOff += (xrcHatOff(F) - ex.hatOff) * 0.5;
      // o canal glow só pinta golpe; a luz é do estado (Corpo de Luz)
    }
    xrcRigStepRings(ex, F, S, s, live);
    xrcRigStepWaist(ex, F, S, fr, s, live);
    xrcRigStepMala(ex, S, s, live);
    xrcRigStepHat(ex, F, S, s, live);
    // o bastão não corta: sem sangue na arma (o motor mancha a ponta das lanças)
    view.weaponBlood = 0;
    for (const cl of view.cloths || []) if (cl.ready && !xrcClothSane(cl)) { cl.ready = false; ex.resets++; }
  };
  // apanhou: as argolas sacodem, dois papéis saem da fieira, o tengai salta e assenta torto, mala e tiras chicoteiam
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    for (const r of ex.rings) { r.off.kick(0, d * m * 0.6); r.off.kick(1, -m * 0.4); }
    ex.ring = 1;
    ex.hat.kick(0, d * (2 + dmg / 30)); ex.hat.kick(1, -(40 + dmg));
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    ex.dropPaper(2);
    if (ex.S) {
      ex.mala.kick(ex.S.hB[0], ex.S.hB[1], d * m, -m * 0.5, 120);
      for (const st of ex.strips) st.kick(ex.S.tip ? ex.S.tip[0] : ex.S.hF[0], ex.S.tip ? ex.S.tip[1] : ex.S.hF[1], d * m * 0.5, -m * 0.3, 120);
      ex.fieira.kick(ex.S.hip[0], ex.S.hip[1], d * m * 0.5, -m * 0.3, 90);
      for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.5, -m * 0.2);
    }
  };
  ex.recoil = () => { for (const r of ex.rings) r.off.kick(1, -60); ex.ring = 0.6; };
  ex.land = v => { const k = Math.min(2600, v || 800) / 2600; ex.hat.kick(1, 60 * k); ex.hat.kick(0, (ex.S ? Math.sign(ex.S.face) || 1 : 1) * 1.2 * k); for (const r of ex.rings) r.off.kick(1, 160 * k); ex.ring = Math.max(ex.ring, k); };
  // um papel sai da fieira (cola, lança ou apanha) e volta em 40 quadros
  ex.dropPaper = (n = 1) => {
    for (let k = 0; k < n; k++) { ex.paperOut[ex.paperNext % XRC_PAPER_N] = XRC_PAPER_BACK; ex.paperNext++; }
  };
  return ex;
}

// ---------- as seis argolas ----------
// o alvo de cada argola: no aro do bastão (com a mola), no halo (Corpo de Luz) ou rolando no chão (Bastão Nu)
function xrcRingGround(F, S, i, darkT, s) {
  const f = Math.sign(S.face) || 1, el = XRC_DARK_T - darkT, back = 60 + i * 18;
  const out = (i % 2 ? 1 : -1) * (40 + i * 20) * s;
  if (el < back) {
    const u = clamp(el / 26, 0, 1), x = S.hip[0] + out * Ease.o(u) * f - f * 10 * (1 - u);
    return [x, -XRC_RING_R * s, el * 0.25 * (i % 2 ? 1 : -1)];
  }
  return null;
}
function xrcRigStepRings(ex, F, S, s, live) {
  const H = xrcStaffHead(S);
  const head = S.head, f = Math.sign(S.face) || 1;
  // o halo fica atrás do cesto, de pé, e anda com ele
  ex.halo.radius = 30 * s; ex.halo.speed = 0.55;
  ex.halo.step(head[0] - f * 10 * s, head[1] - 4 * s, ex.t / 60, live);
  if (live) {
    ex.haloK += ((ex.luz ? 1 : 0) - ex.haloK) * 0.1;
    ex.groundK += ((ex.darkT > 0 ? 1 : 0) - ex.groundK) * 0.2;
  }
  for (let i = 0; i < XRC_RING_N; i++) {
    const r = ex.rings[i];
    if (live) r.lit += ((i < ex.lit ? 1 : 0) - r.lit) * 0.15;
    let staff = null;
    if (H) {
      const hp = xrcRingHang(H, i);
      if (live && r.hx !== null && Math.abs(hp[0] - r.hx) < 300 && Math.abs(hp[1] - r.hy) < 300) {
        // inércia: a aceleração do ponto vira chute contrário na mola da argola
        const vx = (hp[0] - r.hx) / DT, vy = (hp[1] - r.hy) / DT, ax = vx - r.hvx, ay = vy - r.hvy;
        r.off.kick(0, clamp(-ax * 0.9, -900, 900)); r.off.kick(1, clamp(-ay * 0.9, -900, 900));
        if (Math.hypot(ax, ay) > 2600) ex.ring = Math.max(ex.ring, clamp(Math.hypot(ax, ay) / 9000, 0.2, 1));
        r.hvx = vx; r.hvy = vy;
      } else if (live) { r.hvx = 0; r.hvy = 0; r.off.reset(); }
      r.hx = hp[0]; r.hy = hp[1];
      if (live) r.off.step(DT);
      for (let k = 0; k < 2; k++) if (!Number.isFinite(r.off.x[k]) || Math.abs(r.off.x[k]) > 16 * s) { r.off.x[k] = clamp(r.off.x[k] || 0, -16 * s, 16 * s); r.off.v[k] = 0; }
      staff = [hp[0] + r.off.x[0], hp[1] + XRC_RING_R * s * 0.8 + r.off.x[1]];
    }
    const q = ex.halo.items[i];
    const halo = [q.x, q.y];
    const gr = ex.darkT > 0 ? xrcRingGround(F, S, i, ex.darkT, s) : null;
    // as argolas vão e voltam entre os lugares por uma mola de voo (nada teleporta)
    let tx = staff ? staff[0] : head[0], ty = staff ? staff[1] : head[1];
    if (ex.haloK > 0.02) { tx = lerp(tx, halo[0], ex.haloK); ty = lerp(ty, halo[1], ex.haloK); }
    if (gr) { tx = gr[0]; ty = gr[1]; r.spin = gr[2]; } else r.spin = 0;
    // no bastão (sem voo pendente) a argola segue o ponto dela; a mola de cima já dá o atraso e o balanço
    const flying = gr || ex.haloK > 0.02 || ex.groundK > 0.05;
    if (!r.ready || !Number.isFinite(r.x) || Math.hypot(tx - r.x, ty - r.y) > 900) { r.x = tx; r.y = ty; r.vx = 0; r.vy = 0; r.ready = true; }
    else if (!flying) { r.x = tx; r.y = ty; r.vx = 0; r.vy = 0; }
    else if (live) {
      // mola de voo estável no passo de 1/60 (w·dt < 1 e amortecimento 2ζw·dt < 1)
      const w = TAU * (gr ? 3 : 4.5), z = 0.8;
      r.vx += (w * w * (tx - r.x) - 2 * z * w * r.vx) * DT; r.vy += (w * w * (ty - r.y) - 2 * z * w * r.vy) * DT;
      r.x += r.vx * DT; r.y += r.vy * DT;
      if (r.y > -XRC_RING_R * s * 0.9) { r.y = -XRC_RING_R * s * 0.9; r.vy = 0; }
    } else { r.x = tx; r.y = ty; }
  }
}

// ---------- cintura: a fieira de papéis e o vajra ----------
function xrcRigStepWaist(ex, F, S, fr, s, live) {
  const tw = S.R.tw, a = xrcRigAt(S, fr, fr.T * 0.1, tw * 0.95), b = xrcRigAt(S, fr, fr.T * 0.06, -tw * 0.95);
  const fi = ex.fieira;
  fi.seg = Math.max(4, Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.3 / (XRC_FIEIRA_N - 1));
  if (fi.ready && !xrcRopeSane(fi, a[0], a[1], 260)) { fi.ready = false; ex.resets++; }
  fi.step(a, b, live);
  if (live && Math.abs(ex.vx) > 60) fi.kick(S.hip[0], S.hip[1], -ex.vx * 0.15, -Math.abs(ex.vx) * 0.05, 80);
  const v0 = xrcRigAt(S, fr, fr.T * 0.04, -tw * 1.0), vj = ex.vajra;
  if (vj.ready && !xrcRopeSane(vj, v0[0], v0[1], 200)) { vj.ready = false; ex.resets++; }
  vj.step(v0, null, live);
  ex.vajraAt = v0;
}
// ---------- o mala no pulso de trás e as tiras do bastão ----------
function xrcRigStepMala(ex, S, s, live) {
  const el = S.eB, hd = S.hB, w = xrcMix(el, hd, 0.86), w2 = xrcMix(el, hd, 0.78), ma = ex.mala;
  ma.seg = XRC_MALA_LEN * s / (XRC_MALA_N - 1);
  if (ma.ready && !xrcRopeSane(ma, w[0], w[1], 260)) { ma.ready = false; ex.resets++; }
  ma.step(w, w2, live);
  const H = xrcStaffHead(S);
  if (!H) return;
  for (let k = 0; k < 2; k++) {
    const st = ex.strips[k], a = [H.collar[0] + H.nx * (k ? -4 : 4) * s, H.collar[1] + H.ny * (k ? -4 : 4) * s];
    st.seg = (k ? 0.8 : 1) * XRC_STRIP_LEN * s / (XRC_STRIP_N - 1);
    if (st.ready && !xrcRopeSane(st, a[0], a[1], 220)) { st.ready = false; ex.resets++; }
    st.step(a, null, live);
  }
}
// ---------- o tengai: mola de inclinação e altura; os cordões de queixo ----------
function xrcRigStepHat(ex, F, S, s, live) {
  const hd = xrcRigHead(S), c = S.head, hr = S.R.hr;
  if (live) {
    const P = ex.prevHead;
    if (P && Math.abs(c[0] - P[0]) < 160 && Math.abs(c[1] - P[1]) < 160) {
      const vx = c[0] - P[0], vy = c[1] - P[1], ax = vx - ex.headV[0], ay = vy - ex.headV[1];
      ex.hat.kick(0, clamp(-ax * hd.f * 0.5, -9, 9)); ex.hat.kick(1, clamp(-ay * 8, -160, 160));
      ex.headV[0] = vx; ex.headV[1] = vy;
    } else { ex.headV[0] = 0; ex.headV[1] = 0; ex.hat.reset(); }
    ex.prevHead = [c[0], c[1]];
    const air = F.y < -1;
    if (air) ex.fallV = F.vy || 0;
    if (ex.wasAir && !air && ex.fallV > 300) ex.land(ex.fallV);
    ex.wasAir = air;
    ex.hat.step(DT);
    if (!Number.isFinite(ex.hat.x[0]) || Math.abs(ex.hat.x[0]) > 0.6) { ex.hat.x[0] = clamp(ex.hat.x[0] || 0, -0.6, 0.6); ex.hat.v[0] = 0; }
    if (!Number.isFinite(ex.hat.x[1]) || Math.abs(ex.hat.x[1]) > 14) { ex.hat.x[1] = clamp(ex.hat.x[1] || 0, -14, 14); ex.hat.v[1] = 0; }
  }
  // o tengai assenta torto depois de apanhar: a inclinação residual volta devagar
  const tilt = ex.hat.x[0], lift = ex.hat.x[1] * s;
  const ang = Math.atan2(hd.uy, hd.ux) + tilt;
  ex.hatAng = ang; ex.hatLift = lift;
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy * hd.f, ny = ux * hd.f;
  ex.hatC = [c[0] + ux * (2 * s - lift), c[1] + uy * (2 * s - lift)];
  ex.hatF = { ux, uy, nx, ny };
  // os cordões: da borda do cesto ao queixo
  const chin = [c[0] - hd.ux * hr * 0.7 + hd.nx * hr * 0.55, c[1] - hd.uy * hr * 0.7 + hd.ny * hr * 0.55];
  for (let k = 0; k < 2; k++) {
    const R = XRC_HAT_R * s, rim = [ex.hatC[0] - ux * R * 0.62 + nx * R * (k ? 0.5 : 0.78), ex.hatC[1] - uy * R * 0.62 + ny * R * (k ? 0.5 : 0.78)];
    const cd = ex.cords[k];
    cd.seg = Math.max(2, Math.hypot(chin[0] - rim[0], chin[1] - rim[1]) * 1.12 / (XRC_CORD_N - 1));
    if (cd.ready && !xrcRopeSane(cd, rim[0], rim[1], 160)) { cd.ready = false; ex.resets++; }
    cd.step(rim, ex.hatOff > 0.5 ? null : chin, live);
  }
}
