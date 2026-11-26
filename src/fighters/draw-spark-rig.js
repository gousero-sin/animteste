// Aparelho da Faísca: tudo o que tem física própria pendurada no corpo. O lenço muito longo que desenha a velocidade atrás dela,
// as duas tranças curtas, o fio do fone, as rodas que giram pelo deslocamento real de cada pé, as faíscas (peças opacas com
// contorno de tinta, para ler em palco claro) e a locomoção: ela não anda, desliza, então a vista troca os passos plantados pela
// pose de patins misturada pela velocidade real. Só apresentação: a simulação nunca lê nada daqui.
'use strict';

const FSC_SCARF_N = 16, FSC_SCARF_LEN = 360, FSC_SCARF2_LEN = 150;
const FSC_BRAID_N = 5, FSC_BRAID_LEN = 40;
const FSC_CORD_N = 6, FSC_CORD_LEN = 58;
const FSC_WHEEL_R = 6.2;
const FSC_SPARK_MAX = 110;
const FSC_STRIDE = 190;          // quanto ela roda a cada remada
const FSC_FLUTTER = 7;           // ondulação do lenço em alta velocidade

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function fscFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const fscAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function fscHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
function fscHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k - H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k - H.uy * ly * hr];
}

// ---------- faíscas ----------
function fscSparkAdd(ex, x, y, vx, vy, life = 0.34, size = 1) {
  if (ex.sparks.length >= FSC_SPARK_MAX) ex.sparks.shift();
  ex.sparks.push({ x, y, px: x, py: y, vx, vy, t: 0, life, size });
}
function fscSparkBurst(ex, x, y, n, dirX, speed, up = 0.7) {
  for (let i = 0; i < n; i++) {
    const v = speed * (0.45 + Math.random() * 0.7);
    fscSparkAdd(ex, x + (Math.random() - 0.5) * 8, y - Math.random() * 4, dirX * v * (0.5 + Math.random() * 0.8) + (Math.random() - 0.5) * 80, -v * up * Math.random(), 0.22 + Math.random() * 0.24, 0.8 + Math.random() * 0.6);
  }
}
function fscSparkStep(ex) {
  for (const q of ex.sparks) {
    q.t += DT; q.px = q.x; q.py = q.y;
    q.vy += 1700 * DT; q.vx *= 0.985;
    q.x += q.vx * DT; q.y += q.vy * DT;
    if (q.y > -1) { q.y = -1; q.vy *= -0.42; q.vx *= 0.8; }
  }
  ex.sparks = ex.sparks.filter(q => q.t < q.life);
}
// cada faísca é um risco: tinta por baixo, cor por cima. Em cenário claro a tinta lê; em cenário escuro, a cor
function fscSparkDraw(ctx, ex) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const q of ex.sparks) {
    const k = q.t / q.life, dx = q.x - q.px, dy = q.y - q.py, W = q.size * (1 - k * 0.55);
    const tail = [q.x - dx * 0.9, q.y - dy * 0.9];
    ctx.strokeStyle = '#17110f'; ctx.lineWidth = 3 * W;
    poly(ctx, [tail, [q.x, q.y]]); ctx.stroke();
    ctx.strokeStyle = k < 0.22 ? '#fff2a8' : k < 0.6 ? '#ffb02e' : '#f06a1c'; ctx.lineWidth = 1.6 * W;
    poly(ctx, [tail, [q.x, q.y]]); ctx.stroke();
  }
  ctx.restore();
}

// ---------- locomoção: patins em vez de passos ----------
function fscVec(C, name) { return poseFromObject(C.lib[name]); }
function fscMixTo(tgt, v, w) {
  if (w <= 0.001) return;
  for (let i = 0; i < NP; i++) if (!IS_HOLD[i]) tgt[i] = lerp(tgt[i], v[i], w);
}
function fscSkatePose(view, ex, F, tgt) {
  const V = ex.vec, t = view.t / 60;
  const v = Math.abs(F.vx), k = clamp(v / FSC_TOP, 0, 1), f = Math.sign(F.face) || 1;
  const back = F.vx * f < -50;
  tgt.set(V.ready);
  // quanto mais rápido, mais baixa e mais deitada
  if (k < 0.34) fscMixTo(tgt, V.glide, k / 0.34);
  else { tgt.set(V.glide); fscMixTo(tgt, V.tuck, (k - 0.34) / 0.66); }
  // devagar ela nunca fica parada: balança de um patim para o outro, como quem rola no lugar
  const low = 1 - clamp(k * 3, 0, 1), rock = Math.sin(t * 2.4);
  tgt[PX['fF.0']] += rock * 11 * low; tgt[PX['fB.0']] -= rock * 11 * low;
  tgt[PX['hip.0']] += Math.sin(t * 2.4 + 0.7) * 4 * low;
  tgt[PX['hip.1']] += Math.sin(t * 4.8) * 1.6 * low;
  tgt[PX['hF.1']] += Math.sin(t * 2.4 + 1.2) * 4 * low;
  tgt[PX['hB.1']] += Math.sin(t * 2.4 + 2.4) * 4 * low;
  tgt[PX.ln] += Math.sin(t * 2.4 + 0.4) * 2 * low;
  // remada: acelerando, uma perna empurra para trás de cada vez
  ex.stride += v * DT / FSC_STRIDE;
  // o boneco da tela de seleção não tem histórico de entrada (F.ib) nem anda: sem remada
  const steering = !!F.ib && held(F, IN.RIGHT) !== held(F, IN.LEFT);
  const pushing = steering && k < 0.92 && v > 30 && (!back || v > 340);
  ex.pushW = approach(ex.pushW, pushing ? clamp(1.25 - k, 0, 1) : 0, 0.1);
  if (ex.pushW > 0.01) {
    const w = Math.sin(ex.stride * TAU);
    fscMixTo(tgt, w > 0 ? V.pushA : V.pushB, Math.abs(w) * ex.pushW * 0.9);
  }
  // indo para longe do oponente: devagar ela roda de costas, as pernas fazendo um "S"; rápida, o corpo vira para onde vai.
  // Só no desenho: a simulação continua de frente para o oponente
  const fastBack = back && v > 340;
  ex.backW = approach(ex.backW, back && !fastBack ? 1 : 0, 0.12);
  if (ex.backW > 0.01) {
    fscMixTo(tgt, V.rev, ex.backW);
    const w = Math.sin(ex.stride * TAU * 0.8) * 14 * ex.backW;
    tgt[PX['fF.0']] += w; tgt[PX['fB.0']] -= w;
  }
  ex.turnW = approach(ex.turnW, fastBack ? 1 : 0, 0.13);
  tgt[PX.turn] = ex.turnW;
  // derrapagem e toe-stop: o corpo deita para trás e tudo pesa na roda
  const skid = F.fscSkidT > 0 ? 1 : 0, brake = F.fscBrakeT > 0 && v > 60 ? 1 : 0;
  ex.skidW = approach(ex.skidW, skid, 0.22);
  ex.brakeW = approach(ex.brakeW, brake, 0.2);
  if (ex.skidW > 0.01) fscMixTo(tgt, V.skid, ex.skidW);
  if (ex.brakeW > 0.01) fscMixTo(tgt, V.stop, ex.brakeW);
}

function fscAttach(view) {
  const C = CHARS.spark;
  const ex = {
    F: null,
    scarf: new PhysRope(FSC_SCARF_N, FSC_SCARF_LEN * C.R.s, { grav: 620, damp: 0.93 }),
    scarf2: new PhysRope(8, FSC_SCARF2_LEN * C.R.s, { grav: 720, damp: 0.91 }),
    braidA: new PhysRope(FSC_BRAID_N, FSC_BRAID_LEN * C.R.s, { grav: 1300, damp: 0.95 }),
    braidB: new PhysRope(FSC_BRAID_N, FSC_BRAID_LEN * 0.82 * C.R.s, { grav: 1300, damp: 0.95 }),
    cord: new PhysRope(FSC_CORD_N, FSC_CORD_LEN * C.R.s, { grav: 1200, damp: 0.94 }),
    wheels: [{ a: 0, x: null, w: 0 }, { a: 0, x: null, w: 0 }],
    sparks: [], t: 0, stride: 0, pushW: 0, backW: 0, turnW: 0, skidW: 0, brakeW: 0,
    vec: { ready: fscVec(C, 'ready'), glide: fscVec(C, 'fscGlide'), tuck: fscVec(C, 'fscTuck'), pushA: fscVec(C, 'fscPushA'), pushB: fscVec(C, 'fscPushB'), rev: fscVec(C, 'fscReverse'), skid: fscVec(C, 'fscSkidF'), stop: fscVec(C, 'fscStop') },
    trailFx: null,
  };
  // patins não plantam: os pés vão com a pose, para onde as rodas levam
  view.planter = { update() { /* ela desliza */ } };
  const baseTarget = view.animTarget.bind(view);
  view.animTarget = (F, tgt) => {
    if (F.anim === 'idle' || F.anim === 'walk' || F.anim === 'run' || F.anim === 'brake') { fscSkatePose(view, ex, F, tgt); return; }
    baseTarget(F, tgt);
  };
  ex.spark = (x, y, n, dirX, speed, up) => fscSparkBurst(ex, x, y, n, dirX, speed, up);
  ex.step = (F, T, S, live) => {
    ex.F = F;
    ex.t++;
    const Fr = fscFrame(S), H = fscHeadFrame(S), s = S.R.s, tw = S.R.tw;
    // lenço: nasce na nuca, atrás do pescoço; em alta velocidade estica e ondula
    const nape = fscAt(S, Fr, S.R.torso * 1.02, -tw * 0.24 * Math.max(0.5, Fr.fa));
    ex.scarf.step(nape, null, live); ex.scarf2.step([nape[0], nape[1] + 3], null, live);
    if (live) {
      const speed = Math.abs(F.vx), wob = clamp((speed - 220) / 700, 0, 1);
      for (const [rope, amp] of [[ex.scarf, FSC_FLUTTER], [ex.scarf2, FSC_FLUTTER * 0.8]]) {
        const n = rope.pts.length;
        for (let i = 2; i < n; i++) {
          const u = i / n;
          rope.pts[i][1] += Math.sin(ex.t * 0.3 - i * 0.42) * amp * u * wob * 0.22;
          rope.pts[i][0] += Math.sin(ex.t * 0.19 + i * 0.4) * 0.5 * u;
        }
      }
    }
    // tranças: de baixo do capacete, atrás da orelha
    const bA = fscHeadPt(S, H, -0.62, -0.46), bB = fscHeadPt(S, H, -0.86, -0.1);
    ex.braidA.step(bA, null, live); ex.braidB.step(bB, null, live);
    // fio do fone: do ouvido até o bolso da jaqueta, com folga
    const ear = fscHeadPt(S, H, -0.1, -0.1);
    ex.cord.step(ear, fscAt(S, Fr, S.R.torso * 0.5, tw * 0.28), live);
    if (!live) return;
    // rodas: giram pelo que o pé andou de verdade; no ar, continuam girando e perdem aos poucos
    [S.fF, S.fB].forEach((p, i) => {
      const w = ex.wheels[i];
      if (w.x === null) w.x = p[0];
      const dx = p[0] - w.x; w.x = p[0];
      if (p[1] > -6) w.w = Math.abs(dx) > 60 ? 0 : dx / (FSC_WHEEL_R * s); else w.w *= 0.985;
      w.a += w.w;
    });
    fscSparkStep(ex);
    if (typeof Effects !== 'undefined' && !Effects.list.includes(ex.trailFx)) ex.trailFx = Effects.spawn('fscTrailFx', { slot: view.slot, life: 1e6 });
    // faísca: derrapando, freando no toe-stop, e pouca coisa a cada volta quando o Embalo é alto
    if (F.y >= -2) {
      const v = Math.abs(F.vx), dir = -Math.sign(F.vx) || -Fr.f;
      if (F.fscSkidT > 0 && v > 60) { fscSparkBurst(ex, S.fF[0], -2, 3, -dir, 300 + v * 0.45, 0.8); fscSparkBurst(ex, S.fB[0], -2, 2, -dir, 240 + v * 0.3, 0.7); }
      else if (F.fscBrakeT > 0 && v > 60 && ex.t % 2 === 0) fscSparkBurst(ex, S.fF[0] + Fr.f * 22 * s, -3, 3, -dir, 200 + v * 0.4, 0.8);
      else if (v > 700 && (F.st === 'walk' || F.st === 'idle' || F.st === 'run') && ex.t % 3 === 0) fscSparkBurst(ex, S.fB[0], -2, 1, dir, 200 + v * 0.3, 0.5);
      if (F.fscRoll >= FSC_TRAIL_ON && v > FSC_TRAIL_V && ex.t % 2 === 0) { fscSparkBurst(ex, S.fF[0], -2, 1, dir, 160 + v * 0.25, 0.6); fscSparkBurst(ex, S.fB[0], -2, 1, dir, 160 + v * 0.25, 0.6); }
    }
    // meia-lua: as rodas riscam a parede enquanto sobem
    if (F.st === 'fscPipe' && ex.t % 2 === 0) fscSparkBurst(ex, sgn(F.x) * (ARENA.half - ARENA.wallPad), F.y - 12, 2, -sgn(F.x), 240, 0.3);
  };
  ex.hit = (e, dmg) => {
    const m = 300 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.scarf.kick(e.px, e.py, d * m * 1.2, -m * 0.5, 260);
    ex.scarf2.kick(e.px, e.py, d * m, -m * 0.6, 180);
    ex.braidA.kick(e.px, e.py, d * m * 0.7, -m * 0.4, 140);
    ex.braidB.kick(e.px, e.py, d * m * 0.7, -m * 0.3, 140);
    ex.cord.kick(e.px, e.py, d * m * 0.4, -m * 0.2, 120);
  };
  ex.recoil = () => { /* o corpo já sente pelo corpo em cadeia */ };
  return ex;
}
