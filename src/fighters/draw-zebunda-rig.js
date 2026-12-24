// Zé Bunda: aparelho físico da vista (só apresentação; a simulação nunca lê nada daqui).
//  - CRINA (`mane`): oito tufos de cerdas — três no cocuruto e cinco no lombo, do cangote até o meio das costas. Cada
//    tufo é uma zbnChain: cada elo é só um ângulo em relação à normal de fora da pele, então o comprimento nunca muda (o
//    tufo não estica). Uma mola leva o ângulo do ASSENTADO (deitado para o rabo) ao ERIÇADO (em pé, para fora do lombo)
//    conforme `bristle`; a gravidade efetiva (a gravidade menos a aceleração e o vento da âncora) faz o tufo assentado
//    atrasar quando o corpo arranca, deitar com o vento da corrida e balançar quando freia. Gasta a armadura, as cerdas
//    MURCHAM (`wilt`): a mola afrouxa e o peso as derruba.
//  - `bristle` 0..1: a crina eriçada. Sobe com o avanço da Disparada (0,42 → 0,82 até 120 u), fica em 1 enquanto a
//    corrida longa tem a armadura de um impacto (F.zbnLong e sem F.zbnArmorSpent), cai a 0,1 depois de gasta e a 0 na
//    tontura e no nocaute. Fora da corrida segue o brilho e o focinho baixo da pose (canais glow e aux).
//  - PONTAS DAS FAIXAS (`tails`): as pontas soltas da faixa de cada punho e as duas pontas do nó da faixa ocre do calção.
//    zbnChain pendurada no "para baixo" do mundo, com gravidade, inércia e o vento da corrida; nunca passa do chão.
//  - ORELHAS (`ears`): duas molas de ângulo { a, v } (0 = a da frente em pé, a de trás dobrada). Atrasam quando a cabeça
//    gira ou arranca, deitam para trás na Disparada, caem na tontura e no nocaute e dão um piparote de vez em quando.
//  - BARRIGA: mola que sacode no golpe recebido, no pouso e com o quique do quadril.
//  - `resets`: quantas vezes uma corda precisou ser reiniciada (valor não finito). Teletransporte (troca de round) não
//    reinicia nada: o tranco da âncora é zerado e os ângulos seguem.
'use strict';

const ZBN_G = 1500 * DT * DT;      // gravidade da apresentação em u/quadro²
const ZBN_ACC_MAX = 6;             // tranco máximo da âncora (u/quadro²): o soco não arremessa a faixa
const ZBN_JUMP = 80;               // âncora que anda mais que isso num quadro foi teletransportada
const ZBN_FLOOR = -1;              // o chão das cordas
const ZBN_KO_ST = new Set(['ko', 'koDown', 'down', 'knockdown']);
const zbnWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const zbnMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

// ---------- referenciais (o desenho usa os mesmos) ----------
// tronco: u do quadril ao pescoço, n para a frente do rosto. fa é o quanto o corpo está de perfil (0,35 no meio do giro);
// fw achata a largura só até onde o boneco de palito por baixo continua coberto
function zbnFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const T = Math.hypot(ux, uy) || 1; ux /= T; uy /= T;
  return { f, fa, fw: 0.55 + 0.45 * fa, ux, uy, nx: -uy * f, ny: ux * f, T, W: S.R.tw };
}
// ponto do tronco: a em comprimentos do tronco (0 = quadril, 1 = pescoço), b em larguras (+ barriga, − lombo)
function zbnTorsoAt(S, fr, a, b) {
  return [S.hip[0] + fr.ux * a * fr.T + fr.nx * b * fr.W * fr.fw, S.hip[1] + fr.uy * a * fr.T + fr.ny * b * fr.W * fr.fw];
}
// cabeça: u do pescoço ao centro da cabeça, n para o focinho
function zbnHeadFrame(S, fr) {
  const c = S.head;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { c, ux, uy, nx: -uy * fr.f, ny: ux * fr.f, hr: S.R.hr, fa: fr.fw, f: fr.f };
}
// ponto da cabeça em raios: a para cima (cocuruto), b para a frente (focinho)
function zbnHeadAt(H, a, b) {
  return [H.c[0] + H.ux * a * H.hr + H.nx * b * H.hr * H.fa, H.c[1] + H.uy * a * H.hr + H.ny * b * H.hr * H.fa];
}
// a perpendicular unitária de (x, y) do lado de (hx, hy)
function zbnPerp(x, y, hx, hy) { return -y * hx + x * hy >= 0 ? [-y, x] : [y, -x]; }

// ---------- corrente de ângulos ----------
// Cada elo i é um ângulo rel[i] em volta da referência: direção = ref·cos(rel) + side·sin(rel) (side é para onde o
// ângulo positivo gira: o rabo, nos tufos; as costas, nas faixas). Os pontos saem da âncora elo a elo com o comprimento
// exato `seg`, então a corda nunca estica nem encolhe. Opções o: { rest, curl, k, g, bend, damp, lo, hi, inert, drag }.
class zbnChain {
  constructor(n, seg) {
    this.n = n; this.seg = seg;
    this.pts = Array.from({ length: n }, () => [0, 0]);
    this.rel = new Float64Array(n - 1); this.om = new Float64Array(n - 1);
    this.ref = [0, 1]; this.side = [1, 0];
    this.ready = false; this.pa = [0, 0]; this.pv = [0, 0]; this.acc = [0, 0];
  }
  reset(ax, ay, rest) {
    for (let i = 0; i < this.n - 1; i++) { this.rel[i] = rest; this.om[i] = 0; }
    this.pa[0] = ax; this.pa[1] = ay; this.pv[0] = this.pv[1] = this.acc[0] = this.acc[1] = 0;
    this.ready = true;
  }
  // a tangente do elo de ângulo r (para onde ele gira quando r cresce)
  tan(r, out) {
    const c = Math.cos(r), s = Math.sin(r);
    out[0] = -this.ref[0] * s + this.side[0] * c; out[1] = -this.ref[1] * s + this.side[1] * c;
    return out;
  }
  step(ax, ay, rx, ry, sx, sy, o, live, jit = 0) {
    this.ref[0] = rx; this.ref[1] = ry; this.side[0] = sx; this.side[1] = sy;
    if (!this.ready) this.reset(ax, ay, o.rest + jit);
    else if (live) {
      let vx = ax - this.pa[0], vy = ay - this.pa[1];
      // teletransporte (troca de round, cena que reposiciona): sem tranco
      if (Math.hypot(vx, vy) > ZBN_JUMP) { vx = vy = 0; this.pv[0] = this.pv[1] = 0; }
      this.acc[0] = clamp(lerp(this.acc[0], vx - this.pv[0], 0.5), -ZBN_ACC_MAX, ZBN_ACC_MAX);
      this.acc[1] = clamp(lerp(this.acc[1], vy - this.pv[1], 0.5), -ZBN_ACC_MAX, ZBN_ACC_MAX);
      this.pv[0] = vx; this.pv[1] = vy;
      this.dyn(o, jit);
    }
    this.pa[0] = ax; this.pa[1] = ay;
    this.place(ax, ay);
  }
  dyn(o, jit) {
    // gravidade efetiva: a gravidade, menos a aceleração da âncora (inércia), menos o vento da velocidade (arrasto)
    const gx = -this.acc[0] * o.inert - this.pv[0] * o.drag, gy = ZBN_G * o.g - this.acc[1] * o.inert - this.pv[1] * o.drag;
    const L = this.seg * 1.6, t = [0, 0];
    for (let i = 0; i < this.n - 1; i++) {
      let r = this.rel[i], w = this.om[i];
      this.tan(r, t);
      w += (gx * t[0] + gy * t[1]) / L;
      w += (o.rest + jit + o.curl * i - r) * o.k;
      if (i > 0) w += (this.rel[i - 1] - r) * o.bend;
      w *= o.damp; r += w;
      if (r < o.lo) { r = o.lo; if (w < 0) w *= -0.25; } else if (r > o.hi) { r = o.hi; if (w > 0) w *= -0.25; }
      this.rel[i] = r; this.om[i] = w;
    }
  }
  // os pontos, da âncora para a ponta; o elo que entraria no chão deita no chão (mesmo comprimento)
  place(ax, ay) {
    const P = this.pts, R = this.ref, D = this.side, seg = this.seg;
    P[0][0] = ax; P[0][1] = ay;
    for (let i = 1; i < this.n; i++) {
      const r = this.rel[i - 1];
      let dx = R[0] * Math.cos(r) + D[0] * Math.sin(r), dy = R[1] * Math.cos(r) + D[1] * Math.sin(r);
      const py = P[i - 1][1];
      if (py <= ZBN_FLOOR && py + dy * seg > ZBN_FLOOR) {
        const ny = clamp((ZBN_FLOOR - py) / seg, -1, 1);
        dx = Math.sqrt(Math.max(0, 1 - ny * ny)) * (dx >= 0 ? 1 : -1); dy = ny;
        this.rel[i - 1] = Math.atan2(dx * D[0] + dy * D[1], dx * R[0] + dy * R[1]); this.om[i - 1] = 0;
      }
      P[i][0] = P[i - 1][0] + dx * seg; P[i][1] = py + dy * seg;
    }
  }
  // empurrão no mundo (u/quadro): vira giro de cada elo pela componente da tangente
  kick(vx, vy) {
    if (!this.ready) return;
    const t = [0, 0], L = this.seg * 1.6;
    for (let i = 0; i < this.n - 1; i++) { this.tan(this.rel[i], t); this.om[i] += (vx * t[0] + vy * t[1]) / L * (0.4 + 0.3 * i); }
  }
  sane() {
    for (const p of this.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) return false;
    for (let i = 0; i < this.n - 1; i++) if (!Number.isFinite(this.rel[i]) || !Number.isFinite(this.om[i])) return false;
    return true;
  }
}

// ---------- a crina ----------
// [onde, a, b, seg, largura da base]: 'h' = cabeça (a, b em raios a partir do centro), 't' = tronco (a em comprimentos
// a partir do quadril, b em larguras). Os tufos do lombo crescem até a corcova dos ombros e diminuem para o meio das costas
const ZBN_TUFTS = [
  ['h', 0.96, 0.36, 6, 7], ['h', 1.06, -0.12, 7.5, 8], ['h', 0.86, -0.64, 8, 8.5],
  ['t', 1.02, -0.56, 9, 10], ['t', 0.88, -0.94, 11, 12], ['t', 0.70, -1.05, 12, 12.5], ['t', 0.50, -0.98, 10.5, 11], ['t', 0.32, -0.92, 8.5, 9],
];
// as quatro pontas soltas: faixa do punho da frente, do punho de trás e as duas pontas do nó do calção
const ZBN_TAILS = [[4, 5.2], [4, 5.2], [4, 5.6], [4, 4.8]];

function zbnLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0,
    bristle: 0.15, wilt: 0, armor: 0, firme: 0, hollow: 0, dizzy: 0, sniff: 0, ouch: 0, grunt: 0, prog: 0,
    mane: ZBN_TUFTS.map(q => new zbnChain(3, q[3])),
    tails: ZBN_TAILS.map(q => new zbnChain(q[0], q[1])),
    ears: [{ a: 0, v: 0 }, { a: 0, v: 0 }],
    belly: { a: 0, v: 0 },
    resets: 0,
    mem: { long: 0, spent: 0, air: false, vy: 0, hang: null, hp: null, hv: [0, 0], hipY: null, hipV: 0 },
    maneO: { rest: 0, curl: 0, k: 0, g: 0, bend: 0.25, damp: 0.76, lo: -0.5, hi: 1.55, inert: 0.6, drag: 0 },
    tailO: { rest: 0.06, curl: 0.04, k: 0.012, g: 1, bend: 0.35, damp: 0.9, lo: -1.35, hi: 1.7, inert: 1, drag: 0.035 },
    geo: null, geoS: null,
  };
  ex.step = (F, T, S, live) => zbnRigStep(ex, view, F, S, live);
  // golpe recebido: as cerdas, as faixas e as orelhas levam o tranco e a barriga sacode
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = Math.min(1, 0.3 + dmg / 90);
    for (const R of ex.mane) R.kick(d * 4 * m, -2.5 * m);
    for (const R of ex.tails) R.kick(d * 7 * m, -4 * m);
    for (const E of ex.ears) E.v += 0.22 + 0.3 * m;
    ex.belly.v += 0.03 + 0.05 * m;
    ex.ouch = 1;
  };
  // o próprio golpe acertou: um tranco curto (a barriga e as orelhas sentem o peso)
  ex.recoil = () => { ex.belly.v += 0.025; for (const E of ex.ears) E.v += 0.12; };
  return ex;
}

function zbnRigStep(ex, view, F, S, live) {
  ex.F = F; ex.S = S;
  if (live) ex.t++;
  zbnRigMood(ex, view, F, S, live);
  const fr = zbnFrame(S), H = zbnHeadFrame(S, fr);
  zbnRigEars(ex, F, S, H, live);
  zbnRigBelly(ex, F, S, live);
  zbnRigMane(ex, S, fr, H, live);
  zbnRigTails(ex, S, fr, live);
  // rede de segurança: corda com valor não finito volta ao repouso na própria âncora
  for (const R of ex.mane.concat(ex.tails)) {
    if (R.sane()) continue;
    const ax = Number.isFinite(R.pa[0]) ? R.pa[0] : S.hip[0], ay = Number.isFinite(R.pa[1]) ? R.pa[1] : S.hip[1];
    R.reset(ax, ay, 0.3); R.place(ax, ay); ex.resets++;
  }
}

// o humor do corpo: cerdas, murcha, a luz da armadura, a tontura, o fungar e o grunhido
function zbnRigMood(ex, view, F, S, live) {
  const P = S.P, glow = clamp(P[PX.glow] || 0, 0, 1), aux = clamp(P[PX.aux] || 0, 0, 1);
  const inSF = F.st === 'attack' && F.mv === 'SF';
  const tonto = F.st === 'parried' && F.anim === 'zbnTonto';
  const long = inSF && !!F.zbnLong, spent = inSF && !!F.zbnArmorSpent;
  const prog = inSF && F.zbnAct ? clamp(Math.max(0, (F.x - (F.zbnX0 || 0)) * (F.zbnDir || F.face || 1)) / 120, 0, 1) : 0;
  const down = ZBN_KO_ST.has(F.st);
  let want;
  if (tonto || down) want = 0;
  else if (spent) want = 0.1;
  else if (long) want = 1;
  else if (inSF) want = 0.42 + 0.4 * prog;
  else want = Math.max(0.14, glow * 0.6, aux * 0.45);
  const m = ex.mem;
  if (live) {
    ex.bristle += (want - ex.bristle) * (want > ex.bristle ? 0.4 : 0.07);
    ex.wilt += ((spent || tonto ? 1 : 0) - ex.wilt) * (spent || tonto ? 0.2 : 0.03);
    ex.armor += ((long && !spent ? 1 : 0) - ex.armor) * (long && !spent ? 0.35 : 0.12);
    ex.dizzy += ((tonto ? 1 : 0) - ex.dizzy) * 0.15;
    ex.firme *= 0.9; ex.hollow = Math.max(0, ex.hollow - 1 / 50); ex.ouch = Math.max(0, ex.ouch - 1 / 16);
    // FIRME: o estalo das cerdas no limiar
    if (long && !m.long) { ex.firme = 1; for (const R of ex.mane) R.kick(0, -3); }
    // armadura gasta: as cerdas murcham de uma vez e fica o sinal oco
    if (spent && !m.spent) { ex.hollow = 1; for (const R of ex.mane) R.kick(0, 3); for (const E of ex.ears) E.v += 0.35; }
    m.long = long; m.spent = spent;
  }
  ex.prog = prog;
  // fungando: o gesto de espera, a entrada (farejando o chão) e o boneco da seleção no gesto
  const I = view.m45Idle, fid = I && I.fid && I.fid.f ? I.fid.f.anim : null;
  const sniffing = F.anim === 'fid.zbnSniff' || fid === 'fid.zbnSniff' || (F.anim === 'intro' && (F.af || 0) < 56);
  ex.sniff += ((sniffing ? 1 : 0) - ex.sniff) * 0.15;
  // grunhido (a boca abre): no impacto (canal gh da pose), no bufo, apanhando
  const g = Math.max(clamp((P[PX.gh] || 0) * 1.4, 0, 1), glow > 0.85 && !inSF ? 0.7 : 0, ex.ouch * 0.9);
  ex.grunt += (g - ex.grunt) * 0.35;
}

// as orelhas: atrasam no giro e no tranco da cabeça, voltam por mola, deitam na corrida e caem na tontura
function zbnRigEars(ex, F, S, H, live) {
  const m = ex.mem, ang = Math.atan2(H.uy, H.ux);
  if (!live) { m.hang = ang; return; }
  const dAng = m.hang === null ? 0 : zbnWrap(ang - m.hang); m.hang = ang;
  if (!m.hp) m.hp = [H.c[0], H.c[1]];
  let vx = H.c[0] - m.hp[0], vy = H.c[1] - m.hp[1];
  if (Math.hypot(vx, vy) > ZBN_JUMP) { vx = vy = 0; m.hv[0] = m.hv[1] = 0; }
  const ax = clamp(vx - m.hv[0], -ZBN_ACC_MAX, ZBN_ACC_MAX), ay = clamp(vy - m.hv[1], -ZBN_ACC_MAX, ZBN_ACC_MAX);
  m.hv[0] = vx; m.hv[1] = vy; m.hp[0] = H.c[0]; m.hp[1] = H.c[1];
  const aux = clamp(S.P[PX.aux] || 0, 0, 1), limp = Math.max(ex.dizzy, ZBN_KO_ST.has(F.st) ? 1 : 0);
  const rest = [lerp(lerp(0, 0.95, aux), 1.55, limp) + ex.ouch * 0.4, lerp(lerp(0, 0.55, aux), 1.05, limp)];
  // piparote da orelha da frente de vez em quando (parado)
  if (ex.t % 173 === 40 && F.st !== 'attack') ex.ears[0].v -= 0.24;
  if (ex.t % 251 === 90 && F.st !== 'attack') ex.ears[1].v -= 0.14;
  const bx = -H.nx, by = -H.ny;
  for (let i = 0; i < 2; i++) {
    const E = ex.ears[i], th = (i ? 0.95 : 0.42) + E.a, c = Math.cos(th), s = Math.sin(th);
    const tx = -H.ux * s + bx * c, ty = -H.uy * s + by * c;
    const gx = -ax, gy = ZBN_G * (i ? 0.9 : 0.35) - ay;
    E.v += (gx * tx + gy * ty) / (H.hr * 0.9) * (i ? 1 : 0.7);
    E.v += dAng * H.f * 0.5;
    E.v += (rest[i] - E.a) * (i ? 0.1 : 0.16);
    E.v *= 0.8;
    E.a = clamp(E.a + E.v, -0.7, 2.0);
  }
}

// a barriga: o quique do quadril, o pouso e o golpe
function zbnRigBelly(ex, F, S, live) {
  const m = ex.mem, B = ex.belly;
  if (!live) return;
  const air = (F.y || 0) < -1;
  if (m.air && !air) { const k = clamp(m.vy / 9000, 0, 0.1); B.v += k; for (const E of ex.ears) E.v += k * 4; }
  if (air) m.vy = F.vy || 0;
  m.air = air;
  if (m.hipY === null) m.hipY = S.hip[1];
  let v = S.hip[1] - m.hipY;
  if (Math.abs(v) > ZBN_JUMP) v = m.hipV;
  B.v -= clamp(v - m.hipV, -8, 8) * 0.004;
  m.hipV = v; m.hipY = S.hip[1];
  B.v += -B.a * 0.22; B.v *= 0.8;
  B.a = clamp(B.a + B.v, -0.12, 0.15);
}

// os tufos: âncora na pele, referência na normal de fora, ângulo positivo para o rabo
function zbnRigMane(ex, S, fr, H, live) {
  const b = ex.bristle, wl = ex.wilt, o = ex.maneO;
  o.rest = lerp(1.2, 0.1, b) + wl * 0.3;
  o.k = lerp(0.06, 0.34, b) * (1 - 0.65 * wl);
  o.g = lerp(0.8, 0.2, b) + wl * 0.7;
  o.curl = lerp(0.3, 0.06, b) + wl * 0.35;
  o.drag = lerp(0.05, 0.008, b);
  for (let i = 0; i < ZBN_TUFTS.length; i++) {
    const q = ZBN_TUFTS[i];
    let p, ox, oy, hx, hy;
    if (q[0] === 'h') { p = zbnHeadAt(H, q[1], q[2]); ox = p[0] - H.c[0]; oy = p[1] - H.c[1]; hx = -H.nx; hy = -H.ny; }
    else { p = zbnTorsoAt(S, fr, q[1], q[2]); const kU = (q[1] - 0.62) * 1.6; ox = -fr.nx + fr.ux * kU; oy = -fr.ny + fr.uy * kU; hx = -fr.ux; hy = -fr.uy; }
    const d = Math.hypot(ox, oy) || 1; ox /= d; oy /= d;
    const sd = zbnPerp(ox, oy, hx, hy);
    ex.mane[i].step(p[0], p[1], ox, oy, sd[0], sd[1], o, live, i % 2 ? 0.08 : -0.05);
  }
}

// as pontas das faixas: penduradas no "para baixo" do mundo, ângulo positivo para as costas
function zbnRigTails(ex, S, fr, live) {
  const f = fr.f, o = ex.tailO;
  const anchors = [zbnMix(S.eF, S.hF, 0.8), zbnMix(S.eB, S.hB, 0.8), zbnTorsoAt(S, fr, 0.2, 1.04), zbnTorsoAt(S, fr, 0.2, 0.94)];
  for (let i = 0; i < 4; i++) ex.tails[i].step(anchors[i][0], anchors[i][1], 0, 1, -f, 0, o, live, i === 3 ? -0.12 : i === 2 ? 0.1 : 0);
}

// o aparelho entra na vista pelo look (FighterViewV3.setChar chama look.attach)
Object.assign(ZBN_DEF.look, { attach: zbnLookAttach });
