// Lança da Tempestade (motor 4.5): aparelho físico (só apresentação).
//  - A HASTE VERGA: curva de três pontos; o do meio é uma mola empurrada pela velocidade angular da lança (teto de 14).
//    Conto e ponta ficam exatamente onde o rig põe: a caixa de acerto não muda.
//  - BORLA (o medidor no mundo): 5 cordas de 6 nós sob a guarda, crina índigo com fios de cobre. A Carga a eriça: até
//    24 pende; de 25 a 66 abre em leque; em Ponta Viva fica em pé como pelo de gato.
//  - FITA DA TIARA: corda de 5 nós atrás da cabeça.
//  - LANÇA SOLTA: no nocaute ela escapa da mão, gira e crava de pé ao lado dele; na entrada está cravada (o conto no
//    chão, a ponta para o céu: é para-raios) até ele chegar e arrancar.
//  - A Carga mostrada (ex.q) segue a da simulação com atraso curto; no Puppet (sem partida) vale 20 e a borla pende.
'use strict';

const LNC_BORLA_N = 5, LNC_BORLA_NOS = 6, LNC_BORLA_LEN = 34, LNC_FITA_NOS = 5, LNC_FITA_LEN = 40;
const LNC_VERGA_MAX = 14, LNC_VERGA_HZ = 6.5, LNC_VERGA_Z = 0.3, LNC_VERGA_K = 2.6;
const LNC_LAMINA = 44, LNC_ALVADO = 9, LNC_GUARDA = LNC_LAMINA + LNC_ALVADO, LNC_NO = LNC_GUARDA + 8;   // distâncias a partir da ponta
const LNC_SOLTA_T = 26;      // quadros do voo da lança solta no nocaute

// eixo da lança com a verga: base no conto, u para a ponta, n perpendicular; P(t, o) anda t ao longo da haste (curva) e
// o para o lado. `bend` é o desvio do meio da haste (0 = reta)
function lncEixo(butt, tip, bend, s) {
  const bx = butt[0], by = butt[1], dx = tip[0] - bx, dy = tip[1] - by, L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, b = bend || 0;
  const P = (t, o = 0) => {
    const u = clamp(t / L, 0, 1), k = b * 4 * u * (1 - u) + o;
    return [bx + ux * t + nx * k, by + uy * t + ny * k];
  };
  return { bx, by, ux, uy, nx, ny, L, s, bend: b, P };
}
const lncEixoDe = (S, bend) => (S.tip && S.butt ? lncEixo(S.butt, S.tip, bend, S.R.s) : null);
// referencial do tronco: u do quadril ao pescoço, n para a frente do rosto
function lncTronco(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.3, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// a nuca: onde a fita da tiara se amarra
function lncNuca(S) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return [S.head[0] + ux * hr * 0.26 + uy * f * hr * 0.96, S.head[1] + uy * hr * 0.26 - ux * f * hr * 0.96];
}

function lncAttach(view) {
  const ex = {
    lnc: true, F: null, S: null, t: 0, q: 20, viva: 0, eri: 0, pulse: 0, jolt: 0,
    bend: 0, bendV: 0, ang: null, eixo: null,
    borla: [], fita: new PhysRope(LNC_FITA_NOS, LNC_FITA_LEN, { grav: 900, damp: 0.94, floor: -2 }),
    solta: null, ultB: null, ultT: null, clothResets: 0,
  };
  for (let i = 0; i < LNC_BORLA_N; i++) ex.borla.push(new PhysRope(LNC_BORLA_NOS, LNC_BORLA_LEN * (0.82 + 0.09 * i), { grav: 1500, damp: 0.92, floor: -2 }));
  // o lenço e o saiote não esticam: depois do passo do pano (que a vista roda depois deste aparelho), cada nó volta a
  // no máximo um segmento do de cima
  for (const cl of view.cloths || []) {
    if (!cl.cfg || !cl.cfg.lnc || cl.lncTeso) continue;
    const passo = cl.step.bind(cl);
    cl.lncTeso = true;
    cl.step = (S, F, live, t) => { passo(S, F, live, t); if (live) lncPanoTeso(cl); };
  }
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) { ex.t++; ex.pulse *= 0.88; ex.jolt *= 0.9; }
    // o rastro é só da ponta (FXD.lncRastro): o leque branco genérico da arma fica quase apagado; nos chutes, vale o do pé
    if (!(F.st === 'attack' && /^J?K/.test(F.mv || ''))) view.trailK = Math.min(view.trailK || 0, 0.04);
    const q = F.lncQ === undefined ? 20 : F.lncQ, viva = F.lncViva ? 1 : 0;
    if (live) {
      ex.q += (q - ex.q) * 0.22;
      ex.viva += (viva - ex.viva) * 0.14;
      // a crina: pende, abre em leque (25 a 66) e fica em pé (Ponta Viva)
      const alvo = viva ? 1 : q >= 25 ? 0.25 + 0.35 * clamp((q - 25) / 42, 0, 1) : 0;
      ex.eri += (alvo - ex.eri) * 0.12;
    }
    lncStepVerga(ex, S, live);
    ex.eixo = lncEixoDe(S, ex.bend);
    lncStepSolta(ex, F, S, live);
    if (ex.eixo) lncStepBorla(ex, ex.eixo, live);
    ex.fita.step(lncNuca(S), null, live);
    if (live) {
      const f = Math.sign(S.face) || 1;
      ex.fita.kick(S.head[0], S.head[1], -f * (6 + Math.sin(ex.t * 0.07) * 5), -3, 200);
    }
    // rede de segurança: pano que perdeu a forma volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !lncPanoSao(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: borla, fita e lenço levam o tranco; a haste treme
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of ex.borla) if (r.ready) r.kick(e.px, e.py, d * m, -m * 0.5, 260);
    if (ex.fita.ready) ex.fita.kick(e.px, e.py, d * m * 0.8, -m * 0.4, 240);
    ex.bendV += d * (60 + dmg * 1.2);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  // o próprio golpe acertou: a haste verga contra o impacto e devolve
  ex.recoil = e => { ex.bendV -= (e && e.dir ? e.dir : 1) * 150; ex.pulse = 1; };
  // pouso: o conto bate primeiro e a haste verga
  ex.land = v => { ex.bendV += Math.min(260, v * 0.12); for (const r of ex.borla) if (r.ready && ex.eixo) r.kick(ex.eixo.bx, ex.eixo.by, 0, v * 0.3, 400); };
  return ex;
}

// a verga: mola de um grau empurrada pela velocidade angular (a ponta atrasa no giro e passa do ponto na parada)
function lncStepVerga(ex, S, live) {
  if (!S.tip || !S.butt) { ex.ang = null; return; }
  const a = Math.atan2(S.tip[1] - S.butt[1], S.tip[0] - S.butt[0]);
  if (!live) return;
  if (ex.ang !== null) {
    let d = a - ex.ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    // teleporte de pose (troca de round, lança que reaparece): não chuta
    if (Math.abs(d) < 0.9) ex.bendV -= d / DEG * LNC_VERGA_K;
  }
  ex.ang = a;
  const w = TAU * LNC_VERGA_HZ;
  ex.bendV += (-w * w * ex.bend - 2 * LNC_VERGA_Z * w * ex.bendV) * DT;
  ex.bend = clamp(ex.bend + ex.bendV * DT, -LNC_VERGA_MAX, LNC_VERGA_MAX);
  if (!Number.isFinite(ex.bend) || !Number.isFinite(ex.bendV)) { ex.bend = 0; ex.bendV = 0; }
}

// a borla: cada fio pende do nó sob a guarda; a carga o empurra para a direção do leque (ou para cima, em Ponta Viva)
function lncStepBorla(ex, A, live) {
  const s = A.s, no = A.P(A.L - LNC_NO * s);
  // lado de baixo da haste (para onde a crina pende); em Ponta Viva ela sobe para o lado de cima
  const dn = A.ny >= 0 ? 1 : -1;
  for (let i = 0; i < LNC_BORLA_N; i++) {
    const r = ex.borla[i];
    r.step(no, null, live);
    if (!live || ex.eri < 0.02) continue;
    const k = i / (LNC_BORLA_N - 1) - 0.5;
    // direção-alvo: do pender (para baixo) ao leque aberto e, viva, à crista em pé do outro lado da haste
    const open = k * (0.5 + 1.5 * ex.eri), up = ex.viva > 0.5 ? -1 : 1;
    let tx = Math.sin(open) + A.nx * dn * 0.25 * up - A.ux * 0.35 * ex.viva, ty = Math.cos(open) * up + A.ny * dn * 0.25 * up - A.uy * 0.35 * ex.viva;
    const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const tremor = ex.viva > 0.5 ? Math.sin(ex.t * 1.3 + i * 2.1) * 1.6 : 0;
    for (let j = 1; j < LNC_BORLA_NOS; j++) {
      const P = r.pts[j], d = r.seg * j, st = ex.eri * 0.5 * (1 - j / (LNC_BORLA_NOS * 1.6));
      P[0] += (no[0] + tx * d - ty * tremor - P[0]) * st;
      P[1] += (Math.min(-2, no[1] + ty * d + tx * tremor) - P[1]) * st;
    }
  }
}

// a lança solta: nocaute (gira e crava de ponta ao lado dele) e entrada (cravada pelo conto até ele arrancar)
function lncStepSolta(ex, F, S, live) {
  if (S.tip && S.butt) {
    ex.ultB = S.butt.slice(); ex.ultT = S.tip.slice();
    if (ex.solta && ex.solta.why !== 'intro') ex.solta = null;
  }
  const f = Math.sign(S.face) || 1;
  if (F.anim === 'intro') {
    // cravada onde o raio caiu: o conto no chão, a ponta para o céu; some quando a mão fecha nela
    const px = F.x + F.face * 72;
    ex.solta = S.tip ? null : { why: 'intro', butt: [px, 4], tip: [px + f * 3, -206 * S.R.s], t: F.af };
    return;
  }
  if (ex.solta && ex.solta.why === 'intro') ex.solta = null;
  const ko = F.st === 'ko' || F.st === 'koDown';
  if (!ko || S.tip) { if (!ko) ex.solta = null; return; }
  if (!ex.solta) {
    const b = ex.ultB || [S.hF[0] - 60, S.hF[1]], t = ex.ultT || [S.hF[0] + 150, S.hF[1]];
    const cx = (b[0] + t[0]) / 2, px = clamp(cx - f * 70, -(ARENA.half - 60), ARENA.half - 60);
    ex.solta = { why: 'ko', b0: b, t0: t, px, t: 0, butt: b, tip: t, lado: f };
  }
  const so = ex.solta;
  if (live && so.t < LNC_SOLTA_T + 30) so.t++;
  const L = Math.hypot(so.t0[0] - so.b0[0], so.t0[1] - so.b0[1]) || 210, u = clamp(so.t / LNC_SOLTA_T, 0, 1);
  // centro em arco até o ponto de cravar; o ângulo dá uma volta e meia e termina de ponta para baixo, um pouco tombado
  const c0 = [(so.b0[0] + so.t0[0]) / 2, (so.b0[1] + so.t0[1]) / 2], c1 = [so.px + so.lado * 8, -L / 2 + 16];
  const cx = lerp(c0[0], c1[0], u), cy = lerp(c0[1], c1[1], Ease.i2(u)) - Math.sin(Math.PI * u) * 150;
  const a0 = Math.atan2(so.t0[1] - so.b0[1], so.t0[0] - so.b0[0]), a1 = Math.PI / 2 - so.lado * 0.1 + so.lado * TAU;
  const treme = u >= 1 ? Math.sin((so.t - LNC_SOLTA_T) * 0.9) * 0.05 * Math.exp(-(so.t - LNC_SOLTA_T) * 0.14) : 0;
  const a = lerp(a0, a1, Ease.o2(u)) + treme, ux = Math.cos(a), uy = Math.sin(a);
  so.butt = [cx - ux * L / 2, Math.min(-2, cy - uy * L / 2)];
  so.tip = [cx + ux * L / 2, cy + uy * L / 2];
  so.cravou = u >= 1;
}

// o pano do motor liga os nós por molas moles (5 iterações): num tranco do corpo (a sola que recua a 1500, o rolamento,
// o estalo de uma pose) o pescoço anda milhares de u/s e o lenço virava um fio quase do dobro do tamanho. Aqui cada
// coluna segue a de cima com folga de 4% (seguir o líder); só a posição muda, então o nó perde a velocidade que o
// esticava em vez de voltar como estilingue
const LNC_PANO_FOLGA = 1.04;
function lncPanoTeso(cl) {
  if (!cl.ready) return;
  const max = cl.segH * (cl.k || 1) * LNC_PANO_FOLGA;
  for (let c = 0; c < cl.cols; c++) {
    for (let r = 1; r < cl.rows; r++) {
      const a = cl.idx(c, r - 1), b = cl.idx(c, r);
      const dx = cl.x[b] - cl.x[a], dy = cl.y[b] - cl.y[a], d = Math.hypot(dx, dy);
      if (d <= max) continue;
      cl.x[b] = cl.x[a] + dx * max / d; cl.y[b] = cl.y[a] + dy * max / d;
    }
  }
}

// medido em relação à fixação do próprio pano: no quadro de um teletransporte o corpo já mudou e o pano se recoloca
function lncPanoSao(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
