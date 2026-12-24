// Vendaval: aparelho físico (só apresentação).
//  - BO DE BAMBU: o motor dá as pontas e a flexão (weapon 'bo', S.staffPts); o desenho é o próprio (draw-vendaval.js). O
//    aparelho guarda a curva do quadro para o desenho e o sopro (aux) que enrola ar em volta dele. Três regras de
//    apresentação (as hitboxes continuam vindo da pose):
//      PROFUNDIDADE: pose com `pl` 1 põe o bambu atrás do corpo (correr, chute de mula, armar a faixa, o assobio);
//      HÉLICE: pose com `bl` 1 gira o bambu deitado em volta da mão (pegada no meio), encurtado pelo cosseno do giro `ba`
//        (a ponta que vai para o fundo sobe um pouco); a pose tem sa 0, e a hitbox é o bambu inteiro deitado, o envelope;
//      O ROSTO É SAGRADO: se o bambu da frente passa a menos de 0,9 × o raio do centro da cabeça (arcos e atrasos do
//        motor 4.5 entre as chaves), ele gira em volta da mão da frente o mínimo que o tira dali (a mão de trás vai
//        junto); se nem 64° bastam, passa para trás da cabeça. Na flauta (pegada curta, sg < 50, o bocal na frente da
//        boca) o limite é 0,82 × o raio: o bocal encosta na boca, não entra no rosto.
//  - CORDÃO DOS TALISMÃS: PhysRope de 7 nós e 44 u presa a 10 u da ponta da frente do bambu; dois talismãs de papel
//    pendurados (nós 3 e 6). O amortecimento vale para a velocidade relativa à âncora e cada nó fica a no máximo 1,1 ×
//    o segmento do anterior (nunca estica).
//  - TRÊS TALISMÃS QUE ORBITAM: em volta do peito, numa elipse inclinada com o tronco (74 × 30 u); a ordem de profundidade
//    decide se passam atrás ou na frente do corpo. Cada um é uma corrente por riscar: F.vdvN correntes no palco apagam
//    os talismãs do fim (queimam num clarão) e eles voltam quando a corrente acaba.
//  - MALA: PhysRope de 21 contas de madeira escura presa dos dois lados do pescoço (fechada), a conta-guru de bronze com a
//    borla açafrão embaixo.
//  - MANGAS, FAIXA E A TIRA DE TALISMÃ (look.cloth): no sopro (aux) as mangas enchem; com correntes no palco o pano
//    levanta e tremula.
'use strict';

const VDV_MALA_N = 21, VDV_MALA_LEN = 112, VDV_CORD_N = 7, VDV_CORD_LEN = 44, VDV_CORD_SLACK = 1.1, VDV_MALA_RIGID = 0.75, VDV_CORD_RIGID = 0.55;
const VDV_ORBIT_RX = 74, VDV_ORBIT_RY = 30, VDV_ORBIT_W = 0.035, VDV_CLOTH_RIGID = 0.6;
const VDV_INK = '#0d0f12', VDV_SAFFRON = '#ec8a1f', VDV_SAFFRON_RGB = '236,138,31', VDV_GLOW_RGB = '255,226,160', VDV_LEAF_RGB = '111,154,58';
const VDV_DOWN_ST = new Set(['down', 'ko', 'koDown']);
const VDV_HELI_TILT = 0.14, VDV_HELI_MINCOS = 0.1, VDV_DODGE_R = 0.9, VDV_DODGE_MAX = 64, VDV_DODGE_EASE = 0.6, VDV_FLUTE_SG = 50, VDV_FLUTE_R = 0.82;

// correntes vistas pelo desenho (o boneco da seleção não tem estado de luta: nenhuma corrente, três talismãs)
const vdvNOf = F => (F && F.vdvN) || 0;
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function vdvFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const vdvMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// de costas? (giro vertical perto de 1: o selo à mostra)
const vdvBackView = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };

function vdvAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, breath: 0, jolt: 0, aura: 0, ring: 0, clothResets: 0, ropeResets: 0,
    mala: new PhysRope(VDV_MALA_N, VDV_MALA_LEN, { grav: 1300, damp: 0.9, floor: 0 }),
    cord: new PhysRope(VDV_CORD_N, VDV_CORD_LEN, { grav: 900, damp: 0.94, floor: -2 }),
    tal: [0, 1, 2].map(i => ({ k: 1, burn: 0, a: i * TAU / 3, x: 0, y: 0, depth: 0, rot: 0 })),
    bo: { butt: null, tip: null, pts: null }, malaA: null, cordA: null, cordAt: [0, 0],
    boBack: false, heli: 0, heliC: null, heliR: 0, heliA: 0, dodge: 0, dodgeSign: 1,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, fr = vdvFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; ex.ring *= 0.93; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    ex.breath += (clamp(S.P[PX.aux], 0, 1) - ex.breath) * 0.3;
    ex.aura += (clamp(vdvNOf(F) / 3 + ex.breath * 0.5, 0, 1) - ex.aura) * 0.08;
    vdvHeli(S, ex);
    vdvBoDodge(S, ex);
    vdvStepCord(ex, S, s, live);
    vdvStepMala(ex, S, s, fr, live);
    vdvStepTalismans(ex, F, S, s, fr, live);
    if (live) vdvWindCloth(view, ex, S, fr);
    // rede de segurança: pano, cordão ou mala que perdeu a forma (valor não finito ou longe demais) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !vdvClothSane(cl)) { cl.ready = false; ex.clothResets++; }
    if (ex.cord.ready && !vdvRopeSane(ex.cord, ex.cordAt, VDV_CORD_LEN)) { ex.cord.ready = false; ex.ropeResets++; }
    if (ex.mala.ready && !vdvRopeSane(ex.mala, S.neck, VDV_MALA_LEN)) { ex.mala.ready = false; ex.ropeResets++; }
  };
  // apanhou: o cordão dá um tranco, as mangas chicoteiam, as contas pulam
  ex.hit = (e, dmg) => {
    const m = 260 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    ex.cord.kick(ex.cordAt[0], ex.cordAt[1], d * m, -m * 0.5, 120);
    if (ex.S) ex.mala.kick(ex.S.neck[0], ex.S.neck[1] + 30, d * m * 0.5, -m * 0.4, 80);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.9, -m * 0.4);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.ring = 1; };
  ex.land = v => {
    ex.cord.kick(ex.cordAt[0], ex.cordAt[1], 0, v * 0.4, 120);
    if (ex.S) ex.mala.kick(ex.S.neck[0], ex.S.neck[1] + 30, 0, v * 0.25, 80);
  };
  return ex;
}

// HÉLICE: o bambu deitado gira em volta da mão (o centro), visto de lado encurta pelo cosseno do giro; a ponta que vai
// para o fundo sobe um pouco (perspectiva). Mistura com o bambu da pose pelo peso `bl`
function vdvHeli(S, ex) {
  const w = clamp(S.P[PX.bl], 0, 1);
  ex.heli = w;
  if (w < 0.02 || !S.tip || !S.butt) return;
  const a = S.P[PX.ba] * DEG, f = Math.sign(S.face) || 1, half = S.R.spearLen / 2, c = S.hF;
  const cs = Math.cos(a), cx = (Math.sign(cs) || 1) * Math.max(Math.abs(cs), VDV_HELI_MINCOS);
  const hx = f * half * cx, hy = -half * Math.sin(a) * VDV_HELI_TILT;
  const B = [c[0] - hx, c[1] - hy], T = [c[0] + hx, c[1] + hy];
  S.butt = vdvMix(S.butt, B, w); S.tip = vdvMix(S.tip, T, w);
  if (S.staffPts && S.staffPts.length > 1) { const n = S.staffPts.length; S.staffPts = S.staffPts.map((p, i) => vdvMix(p, vdvMix(B, T, i / (n - 1)), w)); }
  ex.heliC = [c[0], c[1]]; ex.heliR = half; ex.heliA = a;
}
function vdvSegDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
  const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1);
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t);
}
function vdvLineDist(p, pts) { let d = Infinity; for (let i = 1; i < pts.length; i++) d = Math.min(d, vdvSegDist(p, pts[i - 1], pts[i])); return d; }
const vdvRot = (p, c, cs, sn) => [c[0] + (p[0] - c[0]) * cs - (p[1] - c[1]) * sn, c[1] + (p[0] - c[0]) * sn + (p[1] - c[1]) * cs];
const vdvBoPts = S => (S.staffPts && S.staffPts.length > 1 ? S.staffPts : [S.butt, S.tip]);
// O ROSTO É SAGRADO: o menor giro em volta da mão da frente que tira o bambu de cima do rosto; o giro do quadro anterior
// solta aos poucos (não volta de estalo); sem saída, o bambu passa para trás da cabeça
function vdvBoDodge(S, ex) {
  ex.boBack = S.P[PX.pl] > 0.5;
  const keep = ex.dodge * VDV_DODGE_EASE;
  ex.dodge = 0;
  if (ex.boBack || !S.tip || !S.butt || !S.head || ex.heli > 0.5) return;
  const H = S.head, c = S.hF, pts = vdvBoPts(S), r = S.R.hr * (vdvFlute(S) ? VDV_FLUTE_R : VDV_DODGE_R);
  const clear = deg => { const t = deg * DEG, cs = Math.cos(t), sn = Math.sin(t); return vdvLineDist(H, pts.map(p => vdvRot(p, c, cs, sn))) >= r; };
  let need = 0;
  if (vdvLineDist(H, pts) < r) {
    const pref = ex.dodgeSign || 1;
    search: for (let k = 2; k <= VDV_DODGE_MAX; k += 2) for (const sg of [pref, -pref]) if (clear(sg * k)) { need = sg * k; break search; }
    if (!need) { ex.boBack = true; return; }
  }
  const deg = need && !(Math.sign(keep) === Math.sign(need) && Math.abs(keep) > Math.abs(need)) ? need : (Math.abs(keep) > 1 && clear(keep) ? keep : need);
  if (!deg) return;
  const t = deg * DEG, cs = Math.cos(t), sn = Math.sin(t);
  if (S.staffPts && S.staffPts.length > 1) S.staffPts = S.staffPts.map(p => vdvRot(p, c, cs, sn));
  S.butt = vdvRot(S.butt, c, cs, sn); S.tip = vdvRot(S.tip, c, cs, sn);
  if (S.P[PX.sbw] > 0.5 && S.hB && S.eB) vdvRegrip(S, c, cs, sn);
  ex.dodge = deg; ex.dodgeSign = Math.sign(deg);
}
// a flauta: pegada curta e o bocal (a ponta de trás) na frente do rosto, na altura da boca; aí o bambu só não entra no rosto
function vdvFlute(S) {
  if (S.P[PX.sg] >= VDV_FLUTE_SG) return false;
  const f = Math.sign(S.face) || 1, dx = (S.butt[0] - S.head[0]) * f, dy = S.butt[1] - S.head[1];
  return dx > S.R.hr * 0.5 && Math.abs(dy) < S.R.hr * 0.9;
}
// a mão de trás acompanha o bambu girado (o cotovelo do mesmo lado de antes)
function vdvRegrip(S, c, cs, sn) {
  const h = vdvRot(S.hB, c, cs, sn), R = S.R;
  const a = ik(S.sh[0], S.sh[1], h[0], h[1], R.ua, R.fa, 1), b = ik(S.sh[0], S.sh[1], h[0], h[1], R.ua, R.fa, -1);
  const e = Math.hypot(a[0] - S.eB[0], a[1] - S.eB[1]) <= Math.hypot(b[0] - S.eB[0], b[1] - S.eB[1]) ? a : b;
  S.eB = [e[0], e[1]]; S.hB = [e[2], e[3]];
}

// o cordão dos talismãs: preso a 10 u da ponta da frente; sem bambu (cinemática sem arma), pende da mão
function vdvStepCord(ex, S, s, live) {
  const R = ex.cord, a = S.tip && S.butt ? vdvMix(S.tip, S.butt, 10 * s / Math.max(1, Math.hypot(S.tip[0] - S.butt[0], S.tip[1] - S.butt[1]))) : S.hF;
  ex.cordAt = [a[0], a[1]];
  R.step(ex.cordAt, null, live);
  ex.cordA = vdvCarryRope(R, ex.cordAt, ex.cordA, live, VDV_CORD_RIGID, false);
  // o papel tremula: um sopro lateral leve, mais forte com o sopro e as correntes (antes do limite de comprimento)
  if (live) {
    const P = R.pts, fl = (0.6 + ex.aura * 1.4 + ex.breath * 2) * 1.6;
    for (let i = 1; i < R.n; i++) { const k = i / (R.n - 1); P[i][0] += Math.sin(ex.t * 0.45 + i * 0.9) * fl * k; P[i][1] -= Math.abs(Math.cos(ex.t * 0.4 + i)) * fl * 0.4 * k; }
  }
  vdvRopeClamp(R, null);
}

// a mala: as duas pontas presas dos lados do pescoço; a conta-guru embaixo
function vdvStepMala(ex, S, s, fr, live) {
  const a = [S.neck[0] - fr.nx * 7 * s * fr.fa + fr.ux * 2 * s, S.neck[1] - fr.ny * 7 * s * fr.fa + fr.uy * 2 * s];
  const b = [S.neck[0] + fr.nx * 7 * s * fr.fa + fr.ux * 2 * s, S.neck[1] + fr.ny * 7 * s * fr.fa + fr.uy * 2 * s];
  ex.mala.step(a, b, live);
  ex.malaA = vdvCarryRope(ex.mala, S.neck, ex.malaA, live, VDV_MALA_RIGID, true);
  if (live) vdvMalaFront(ex.mala, S, s, fr);
  vdvRopeClamp(ex.mala, b);
}
function vdvMalaFront(R, S, s, fr) {
  // o fio fica na frente do peito: as contas não entram no tronco
  const P = R.pts;
  for (let i = 1; i < VDV_MALA_N - 1; i++) {
    const dx = P[i][0] - S.neck[0], dy = P[i][1] - S.neck[1], along = dx * fr.ux + dy * fr.uy, side = dx * fr.nx + dy * fr.ny;
    if (along < -4 * s && side < 6 * s) { P[i][0] += fr.nx * (6 * s - side) * 0.3; P[i][1] += fr.ny * (6 * s - side) * 0.3; }
  }
}

// os três talismãs: a órbita em volta do peito, inclinada com o tronco; os do fim apagam quando há corrente no palco
function vdvStepTalismans(ex, F, S, s, fr, live) {
  const c = vdvMix(S.hip, S.neck, 0.62), avail = 3 - Math.min(3, vdvNOf(F)), down = VDV_DOWN_ST.has(F.st) ? 1 : 0;
  const spin = VDV_ORBIT_W * (1 + ex.breath * 2.2 + ex.aura * 0.6);
  for (let i = 0; i < 3; i++) {
    const T = ex.tal[i], want = i < avail && !down ? 1 : 0;
    if (live) {
      if (T.k > 0.5 && want === 0) T.burn = 1;
      T.k += (want - T.k) * (want ? 0.08 : 0.25);
      T.burn *= 0.9;
      T.a += spin;
    }
    // a elipse: o eixo maior acompanha a normal do tronco (para a frente e para trás do corpo)
    const ca = Math.cos(T.a), sa = Math.sin(T.a), bob = Math.sin(ex.t * 0.07 + i * 2.1) * 6 * s;
    const rx = VDV_ORBIT_RX * s * (0.7 + 0.3 * T.k), ry = VDV_ORBIT_RY * s;
    T.x = c[0] + fr.nx * ca * rx + fr.ux * (sa * ry * 0.6);
    T.y = c[1] + fr.ny * ca * rx + fr.uy * (sa * ry * 0.6) + bob;
    T.depth = sa;
    T.rot = Math.atan2(fr.uy, fr.ux) + Math.PI / 2 + Math.sin(ex.t * 0.11 + i) * 0.25 + ca * 0.3;
  }
}

// mangas, faixa e a tira de talismã: com correntes no palco o pano levanta e tremula; no sopro as mangas abrem
function vdvWindCloth(view, ex, S, fr) {
  const lift = ex.aura * 0.32, fl = ex.aura * 0.5 + ex.breath * 0.4;
  // o corpo dele anda rápido (o surfe na faixa, os revezes do vácuo, o salto com vara do supremo): o pano leva junto uma
  // parte do passo do quadril, posição e anterior juntos (sem injetar velocidade), para não ficar para trás esticado. Um
  // salto grande (teleporte, troca de lado na cinemática) não conta
  const prev = ex.clothAt, dx = prev ? S.hip[0] - prev[0] : 0, dy = prev ? S.hip[1] - prev[1] : 0;
  ex.clothAt = [S.hip[0], S.hip[1]];
  const carry = Number.isFinite(dx) && Number.isFinite(dy) && Math.hypot(dx, dy) < 160 ? VDV_CLOTH_RIGID : 0;
  for (const cl of view.cloths || []) {
    if (cl.ready && carry) for (let i = 0; i < cl.x.length; i++) { cl.x[i] += dx * carry; cl.y[i] += dy * carry; cl.px[i] += dx * carry; cl.py[i] += dy * carry; }
    if (!cl.ready || cl.cols < 2) continue;
    const sleeve = cl.cfg.vdv === 'sleeveF' || cl.cfg.vdv === 'sleeveB', mid = (cl.cols - 1) / 2;
    for (let r = 1; r < cl.rows; r++) {
      const kr = r / (cl.rows - 1), w = Math.sin(ex.t * 0.4 + r * 1.3 + (cl.cfg.seed || 0)) * fl * kr;
      for (let c = 0; c < cl.cols; c++) {
        const i = cl.idx(c, r), side = c - mid;
        let dx = w, dy = -lift * kr * (sleeve ? 0.5 : 1);
        if (sleeve && ex.breath > 0.02) { dx += side * fr.ux * 2 * ex.breath * kr; dy += side * fr.uy * 2 * ex.breath * kr; }
        cl.x[i] += dx; cl.y[i] += dy; cl.px[i] += dx; cl.py[i] += dy;
      }
    }
  }
}
function vdvClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
// o Verlet do PhysRope amortece a velocidade no referencial do mundo: correndo, isso vira arrasto. Uma parte `rigid` do
// passo da âncora leva os nós junto (posição e anterior, sem injetar velocidade); o resto ganha de volta o que o
// amortecimento comeu. Um salto de âncora grande (teleporte, troca de lado na cinemática) não conta como movimento.
function vdvCarryRope(R, anchor, prev, live, rigid, pinned) {
  const cur = [anchor[0], anchor[1]];
  if (!live || !prev || !R.ready) return cur;
  const dx = anchor[0] - prev[0], dy = anchor[1] - prev[1];
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.hypot(dx, dy) > 160) return cur;
  const k = (1 - rigid) * (1 - R.damp);
  for (let i = 1; i < (pinned ? R.n - 1 : R.n); i++) {
    const p = R.pts[i], o = R.old[i];
    p[0] += dx * (rigid + k); p[1] += dy * (rigid + k); o[0] += dx * rigid; o[1] += dy * rigid;
  }
  return cur;
}
// limite duro de comprimento: a partir da âncora, cada nó fica a no máximo seg × 1,1 do anterior; com a outra ponta presa
// (a mala) a segunda metade é medida a partir dela. O nó corrigido leva o `old` junto (não vira chicote).
function vdvRopeClamp(R, b) {
  const P = R.pts, O = R.old, n = R.n, max = R.seg * VDV_CORD_SLACK;
  const fix = (i, j) => {
    const dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy);
    if (!(d > max)) return;
    const k = max / d, sx = P[j][0] + dx * k - P[i][0], sy = P[j][1] + dy * k - P[i][1];
    P[i][0] += sx; P[i][1] += sy; O[i][0] += sx; O[i][1] += sy;
  };
  const mid = b ? (n >> 1) : n - 1;
  if (b) { P[n - 1][0] = b[0]; P[n - 1][1] = b[1]; }
  for (let pass = 0; pass < (b ? 2 : 1); pass++) {
    for (let i = 1; i <= mid; i++) fix(i, i - 1);
    if (b) for (let i = n - 2; i > mid; i--) fix(i, i + 1);
  }
  if (!b) return;
  const p = P[mid], q = P[mid + 1], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy);
  if (d > max) {
    const h = (d - max) / (2 * d), sx = dx * h, sy = dy * h;
    p[0] += sx; p[1] += sy; O[mid][0] += sx; O[mid][1] += sy; q[0] -= sx; q[1] -= sy; O[mid + 1][0] -= sx; O[mid + 1][1] -= sy;
  }
}
// rede de segurança: valor não finito ou nó mais longe da âncora que 1,6 × o comprimento
function vdvRopeSane(R, anchor, len) {
  const lim = len * 1.6;
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - anchor[0], p[1] - anchor[1]) > lim) return false;
  return true;
}
// comprimento do caminho (teste e diagnóstico)
function vdvRopeSpan(R) {
  let L = 0;
  for (let i = 1; i < R.n; i++) L += Math.hypot(R.pts[i][0] - R.pts[i - 1][0], R.pts[i][1] - R.pts[i - 1][1]);
  return L;
}
