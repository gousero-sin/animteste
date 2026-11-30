// Mestre das Horas (porte 4.5): aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - CORRENTE DO RELÓGIO: PhysRope de 14 nós (120 u) do bolso do avental até o RELÓGIO DE BOLSO. É o pêndulo do boneco:
//    parado, pende em catenária até a mão de trás; nos golpes a mão solta e ele balança de verdade; apanhando, salta da
//    mão. Canal `aux` da pose: 0 tampa fechada, 1 aberta (ex.lid).
//  - ENGRENAGENS EM ÓRBITA: OrbitSwarm de 4 no ombro de trás. São a Corda no corpo: aparece uma a cada 3 de Corda e
//    giram mais depressa com mais Corda. SEM hitbox. No Escapamento o efeito escreve ex.gearTo e elas vão prender o rival.
//  - LUPA TRIPLA: o braço articulado fica numa mola (as lentes atrasam e batem no pouso).
//  - FITA DO CABELO: PhysRope de 5 nós (38 u) na nuca.
//  - AVENTAL DE COURO: placa 3×6 com mola de ângulo (hrsRigStepApron), presa na cintura, entre as pernas e o tronco.
//  - PASSADO: ex.buf guarda os últimos esqueletos desenhados; ex.pastSkel() devolve o de 72 quadros atrás (o Atrasado).
//  - No Retrocesso com Corda o aparelho recebe a velocidade com o sinal trocado (o pano vai NA direção da viagem, como
//    filme passado ao contrário).
// Qualquer peça com valor não finito ou longe demais do corpo volta ao lugar (`ready = false`).
'use strict';

const HRS_INK = '#0c0f18', HRS_SEPIA = '#c9a36a', HRS_SEPIA_RGB = '201,163,106';
const HRS_STEEL = '#2f4a8a', HRS_STEEL_HI = '#9db9f2', HRS_STEEL_RGB = '47,74,138', HRS_STEEL_HI_RGB = '157,185,242';
const HRS_BRASS = '#c9a257', HRS_BRASS_HI = '#f0d596', HRS_BRASS_RGB = '201,162,87';
const HRS_ENAMEL = '#f2e8d2', HRS_ENAMEL_RGB = '242,232,210';

const HRS_CHAIN_N = 14, HRS_CHAIN_LEN = 120, HRS_WATCH_R = 9;
const HRS_GEAR_N = 4, HRS_GEAR_EVERY = 3;        // uma engrenagem a cada 3 de Corda
const HRS_RIBBON_N = 5, HRS_RIBBON_LEN = 38;
const HRS_PAST = 72, HRS_BUF = 84, HRS_INTRO_PASS = 72;
// golpes em que a mão de trás continua com o relógio (janela de quadros): a Hora Parada, o Rebobinar e a coroa
const HRS_WATCH_HOLD = { SD: [0, 99], SB: [0, 99], LCB: [10, 22] };
const HRS_HURT_ST = new Set(['hitstun', 'juggle', 'ko', 'koDown', 'down', 'knockdown', 'stagger', 'gbreak', 'parried', 'cineVictim', 'grabbed', 'frozen']);

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto), T (comprimento)
function hrsRigFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const hrsRigAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b * fr.fa, S.hip[1] + fr.uy * a + fr.ny * b * fr.fa];
// referencial da cabeça: u (do pescoço à cabeça), n (para a frente)
function hrsRigHead(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f };
}
// mola de dois eixos para a lupa (a VecSpring do 4.5 quando existe; sem ela, uma mola igual e local)
function hrsRigSpring() {
  if (typeof VecSpring === 'function') return new VecSpring(2, 5.5, 0.32);
  const w = TAU * 5.5, z = 0.32;
  return {
    x: new Float32Array(2), v: new Float32Array(2),
    kick(i, v) { this.v[i] += v; },
    step(dt) { for (let i = 0; i < 2; i++) { this.v[i] += (-w * w * this.x[i] - 2 * z * w * this.v[i]) * dt; this.x[i] += this.v[i] * dt; } },
    reset() { this.x.fill(0); this.v.fill(0); },
  };
}
function hrsRigRopeSane(rope, ax, ay, lim) {
  for (const p of rope.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0] - ax) > lim || Math.abs(p[1] - ay) > lim) return false;
  return true;
}
// medido em relação à fixação do próprio pano (no quadro de um teletransporte o corpo já mudou de lugar)
function hrsRigClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
// ---------- O AVENTAL DE COURO: uma placa com mola de ângulo (não é pano) ----------
// Como pano (strip 3×6), os trancos do andar em tiques chicoteavam a malha e ela virava uma prancha deitada atrás do
// joelho. Aqui ele é uma placa de couro presa na cintura que pende como pêndulo amortecido: a mola puxa para baixo, o
// vento (10) o deita um pouco para trás com a velocidade, o tranco da cintura dá um tique curto, a coxa da frente o
// empurra quando sobe. Ele não passa para trás do eixo quadril-joelho (30°, ou 48° atrás da coxa da frente) nem a mais
// de 40° para a frente dele, a não ser que o peso o leve: de pernas para o ar ele cai sobre o peito (até 15° do tronco),
// em vez de ficar de pé ao longo das pernas. Nada dele entra no chão. A metade de baixo dobra pouco (±11°), atrasada.
// A malha 3×6 é refeita rígida a cada quadro, com as fileiras perpendiculares ao eixo: nenhuma fileira cruza a outra e
// a placa não achata. O desenho usa a mesma interface do pano (cols, rows, x, y, idx, outline, column).
const HRS_APRON_COLS = 3, HRS_APRON_ROWS = 6, HRS_APRON_FOLD = 3;          // a dobra fica na fileira 3
const HRS_APRON_W = 34, HRS_APRON_LEN = 78, HRS_APRON_TOP = 0.6, HRS_APRON_FLARE = 0.25, HRS_APRON_AT = 0.12;
const HRS_APRON_K = 100, HRS_APRON_C = 11, HRS_APRON_IN = 0.35, HRS_APRON_ACC = 6000, HRS_APRON_ARM = 40;
const HRS_APRON_BACK = 30 * Math.PI / 180, HRS_APRON_THIGH = 48 * Math.PI / 180, HRS_APRON_FWD = 40 * Math.PI / 180;
const HRS_APRON_FALL = 25 * Math.PI / 180, HRS_APRON_CHEST = 15 * Math.PI / 180, HRS_APRON_FRONT = 170 * Math.PI / 180;
const HRS_APRON_WIND = 10 * 0.00006, HRS_APRON_WIND_MAX = 0.25;
const HRS_APRON_BEND = 0.2, HRS_APRON_BK = 150, HRS_APRON_BC = 12, HRS_APRON_BLAG = 0.5;
const hrsWrap = a => a - TAU * Math.floor((a + Math.PI) / TAU);
// ângulo de um vetor contado a partir de "para baixo", positivo para +x
const hrsDownAng = (dx, dy) => Math.atan2(dx, dy);
function hrsApronNew() {
  const n = HRS_APRON_COLS * HRS_APRON_ROWS;
  return {
    cols: HRS_APRON_COLS, rows: HRS_APRON_ROWS, cfg: { hrs: 'apron' }, ready: false,
    x: new Float32Array(n), y: new Float32Array(n),
    a: 0, v: 0, b: 0, bv: 0, hp: null, hv: [0, 0], lim: 0,
    idx(c, r) { return r * this.cols + c; },
    outline(shift = 0) {
      const pts = [];
      for (let r = 0; r < this.rows; r++) pts.push([this.x[this.idx(0, r)] + shift, this.y[this.idx(0, r)]]);
      for (let c = 1; c < this.cols; c++) pts.push([this.x[this.idx(c, this.rows - 1)] + shift, this.y[this.idx(c, this.rows - 1)]]);
      for (let r = this.rows - 2; r >= 0; r--) pts.push([this.x[this.idx(this.cols - 1, r)] + shift, this.y[this.idx(this.cols - 1, r)]]);
      return pts;
    },
    column(c, shift = 0) { const pts = []; for (let r = 0; r < this.rows; r++) pts.push([this.x[this.idx(c, r)] + shift, this.y[this.idx(c, r)]]); return pts; },
  };
}
// faixa permitida, em ângulo a partir do eixo quadril-joelho e positivo para a frente (o lado do rosto): de lo (atrás)
// a hi (deitado no tronco). Fora dela, o ponto mais perto dando a volta pelo lado certo
function hrsApronRange(rel, lo, hi) {
  if (rel >= lo && rel <= hi) return rel;
  const dLo = Math.abs(hrsWrap(rel - lo)), dHi = Math.abs(hrsWrap(rel - hi));
  return dLo <= dHi ? lo : hi;
}
// a mola: alvo (para baixo, menos o vento, empurrado pela coxa), o tranco da cintura e a faixa entre a coxa e o tronco
function hrsRigStepApron(ex, F, S, live) {
  const ap = ex.apron, s = S.R.s, k = S.k || 1, f = Math.sign(S.face) || 1;
  const H = [lerp(S.hip[0], S.neck[0], HRS_APRON_AT), lerp(S.hip[1], S.neck[1], HRS_APRON_AT)];
  const mid = [(S.kF[0] + S.kB[0]) / 2, (S.kF[1] + S.kB[1]) / 2];
  const axis = hrsDownAng(mid[0] - S.hip[0], mid[1] - S.hip[1]);
  const knee = (S.kF[0] - S.kB[0]) * f >= 0 ? S.kF : S.kB, thigh = hrsWrap(hrsDownAng(knee[0] - S.hip[0], knee[1] - S.hip[1]) - axis) * f;
  let torso = hrsWrap(hrsDownAng(S.neck[0] - S.hip[0], S.neck[1] - S.hip[1]) - axis) * f;
  if (torso < 0) torso += TAU;                                   // o tronco, contado pela frente
  // para a frente: 40°, ou até onde o peso o leva. O repouso é o ponto da faixa inteira (das pernas ao tronco, pela
  // frente) mais perto do "para baixo": de pé, junto das pernas; de pernas para o ar, deitado no tronco
  const lo = Math.max(-HRS_APRON_BACK, thigh - HRS_APRON_THIGH), top = Math.max(lo, Math.min(HRS_APRON_FRONT, torso - HRS_APRON_CHEST));
  const rest = hrsApronRange(hrsWrap(-axis) * f, lo, top), hi = Math.max(lo, Math.min(top, Math.max(HRS_APRON_FWD, rest + HRS_APRON_FALL)));
  // vento: o couro deita para trás com a velocidade; no Retrocesso vai NA direção da viagem (o filme ao contrário)
  const hvx = ap.hv[0], wind = ex.rev ? clamp(hvx * HRS_APRON_WIND, -HRS_APRON_WIND_MAX, HRS_APRON_WIND_MAX) : -clamp((F.vx || 0) * HRS_APRON_WIND, -HRS_APRON_WIND_MAX, HRS_APRON_WIND_MAX);
  const tgt = hrsApronRange(hrsWrap(wind - axis) * f, lo, hi) * f;
  const bad = !Number.isFinite(ap.a) || !Number.isFinite(ap.v) || !Number.isFinite(ap.b) || !Number.isFinite(ap.bv);
  const jump = !ap.hp || Math.hypot(H[0] - ap.hp[0], H[1] - ap.hp[1]) > 160;
  if (!ap.ready || bad) { ap.a = axis + tgt; ap.v = 0; ap.b = 0; ap.bv = 0; ap.hv = [0, 0]; if (bad) ex.resets++; }
  else if (live) {
    // a cintura: velocidade e tranco (no teletransporte, nada)
    let ax = 0, ay = 0;
    if (!jump) {
      const vx = (H[0] - ap.hp[0]) / DT, vy = (H[1] - ap.hp[1]) / DT;
      ax = clamp((vx - ap.hv[0]) / DT, -HRS_APRON_ACC, HRS_APRON_ACC); ay = clamp((vy - ap.hv[1]) / DT, -HRS_APRON_ACC, HRS_APRON_ACC);
      ap.hv = [vx, vy];
    } else ap.hv = [0, 0];
    const inn = HRS_APRON_IN * (ex.rev ? -1 : 1);
    const acc = -HRS_APRON_K * hrsWrap(ap.a - axis - tgt) - HRS_APRON_C * ap.v - inn * (ax * Math.cos(ap.a) + ay * Math.sin(ap.a)) / HRS_APRON_ARM;
    ap.v += acc * DT; ap.a += ap.v * DT;
    // a metade de baixo atrasa (o couro dobra pouco)
    ap.bv += (-HRS_APRON_BK * ap.b - HRS_APRON_BC * ap.bv - HRS_APRON_BLAG * acc) * DT; ap.b += ap.bv * DT;
    if (Math.abs(ap.b) > HRS_APRON_BEND) { ap.b = Math.sign(ap.b) * HRS_APRON_BEND; if (ap.bv * ap.b > 0) ap.bv = 0; }
  }
  // dentro da faixa entre a coxa e o tronco (contando a dobra de baixo pela metade)
  const eff = (hrsWrap(ap.a - axis) + ap.b * 0.5) * f, fit = hrsApronRange(eff, lo, hi);
  ap.lim = 0;
  if (fit !== eff) { ap.a = axis + fit * f - ap.b * 0.5; if (ap.v * (eff - fit) * f > 0) ap.v = 0; ap.lim = 1; }
  // o chão: nada entra nele. A metade de cima deita para o lado das coxas (agachado, no colo; caído, ao longo das
  // pernas) e a de baixo dobra no chão (ap.fb: só forma, não entra na mola)
  const seg = HRS_APRON_LEN * s * k / (ap.rows - 1), up = seg * HRS_APRON_FOLD, down = seg * (ap.rows - 1 - HRS_APRON_FOLD);
  const side = Math.sign(hrsWrap(axis)) || f, room = -2 - H[1];
  if (Math.cos(ap.a) * up > room) {
    const need = Math.acos(clamp(room / up, -1, 1));
    if (Math.abs(hrsWrap(ap.a)) < need || Math.sign(hrsWrap(ap.a)) !== side) { ap.a = side * need; if (ap.v * side < 0) ap.v = 0; ap.lim = 2; }
  }
  const room2 = room - Math.cos(ap.a) * up, g = hrsWrap(ap.a + ap.b), s2 = Math.sign(hrsWrap(ap.a)) || side;
  ap.fb = 0;
  if (Math.cos(g) * down > room2) {
    const need = Math.acos(clamp(room2 / down, -1, 1));
    if (Math.abs(g) < need || Math.sign(g) !== s2) { ap.fb = s2 * need - g; ap.lim = 3; }
  }
  ap.hp = H;
  hrsRigApronShape(ap, H, s * k);
  ap.ready = true;
}
// refaz a malha rígida: fileira 0 na cintura, as de cima no ângulo da placa e as de baixo com a dobra. A largura é a do
// couro visto de frente; deitado (corpo no chão), ela vai para a profundidade e encolhe
function hrsRigApronShape(ap, H, sk) {
  const lower = ap.a + ap.b + (ap.fb || 0);
  const seg = HRS_APRON_LEN * sk / (ap.rows - 1), wTop = HRS_APRON_W * HRS_APRON_TOP * sk, wBot = HRS_APRON_W * (1 + HRS_APRON_FLARE) * sk;
  let cx = H[0], cy = H[1];
  for (let r = 0; r < ap.rows; r++) {
    if (r > 0) { const g = r <= HRS_APRON_FOLD ? ap.a : lower; cx += Math.sin(g) * seg; cy += Math.cos(g) * seg; }
    const o = r < HRS_APRON_FOLD ? ap.a : r === HRS_APRON_FOLD ? (ap.a + lower) / 2 : lower;
    const tx = Math.cos(o), ty = -Math.sin(o), w = lerp(wTop, wBot, r / (ap.rows - 1)) * lerp(0.35, 1, Math.abs(Math.cos(o)));
    for (let c = 0; c < ap.cols; c++) {
      const i = ap.idx(c, r), u = c / (ap.cols - 1) - 0.5;
      ap.x[i] = cx + tx * w * u; ap.y[i] = Math.min(-2, cy + ty * w * u);
    }
  }
}
// a mão de trás está com o relógio? (parado e nas cenas, sim; em golpe, só nos que usam o relógio; apanhando, não)
function hrsRigHolds(ex, F) {
  if (ex.dropT > 0 || HRS_HURT_ST.has(F.st)) return false;
  if (F.st !== 'attack') return true;
  const w = HRS_WATCH_HOLD[F.mv];
  return !!w && F.mf >= w[0] && F.mf <= w[1];
}

function hrsAttach(view) {
  const ex = {
    F: null, S: null, t: 0, pulse: 0, lid: 0, heat: 0, jolt: 0, holdK: 1, dropT: 0, corda: 4, rev: 0, resets: 0,
    chain: new PhysRope(HRS_CHAIN_N, HRS_CHAIN_LEN, { grav: 1500, damp: 0.94, floor: -5 }),
    ribbon: new PhysRope(HRS_RIBBON_N, HRS_RIBBON_LEN, { grav: 900, damp: 0.9, floor: -3 }),
    gears: new OrbitSwarm(HRS_GEAR_N, { radius: 46, flat: 0.3, speed: 0.5, hz: 2.2, zeta: 0.62 }),
    gearK: [0, 0, 0, 0], gearRot: 0, gearTo: null, gearGo: 0,
    loupe: hrsRigSpring(), headP: null, headV: [0, 0],
    buf: [], introS: null, watch: [0, -90], watchDir: [0, 1], pocket: [0, -90],
    vx: 0, vy: 0, wasAir: false, fallV: 0, apron: hrsApronNew(),
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const fr = hrsRigFrame(S), s = S.R.s;
    ex.corda = F.hrsCorda === undefined ? 4 : F.hrsCorda;
    ex.rev = F.st === 'attack' && F.mv === 'SN' && !F.hrsDry && F.mf >= 2 && F.mf <= 13 ? 1 : 0;
    if (live) {
      ex.t++; ex.pulse *= 0.9; ex.jolt *= 0.88;
      if (ex.dropT > 0) ex.dropT--;
      ex.lid += (clamp(S.P[PX.aux], 0, 1) - ex.lid) * 0.5;
      ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.25;
      ex.vx += ((F.vx || 0) - ex.vx) * 0.3; ex.vy += ((F.vy || 0) - ex.vy) * 0.3;
    }
    hrsRigStepChain(ex, F, S, fr, s, live);
    hrsRigStepHead(ex, F, S, s, live);
    hrsRigStepGears(ex, S, fr, s, live);
    hrsRigStepApron(ex, F, S, live);
    if (live) {
      // o passado: os esqueletos desenhados (o Atrasado lê o de 72 quadros atrás)
      ex.buf.push(S);
      if (ex.buf.length > HRS_BUF) ex.buf.shift();
      // a entrada: a silhueta do primeiro passe (o corpo ainda escondido) fica guardada para o segundo
      if (F.anim === 'intro') { if (F.af < HRS_INTRO_PASS) ex.introS = S; } else ex.introS = null;
      // Retrocesso: o pano e as cordas vão na direção da viagem
      if (ex.rev) {
        const bv = ex.buf.length > 1 ? (S.hip[0] - ex.buf[ex.buf.length - 2].hip[0]) / DT : 0, k = clamp(bv, -2400, 2400);
        for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, k * 1.6, -120);
        ex.ribbon.kick(S.head[0], S.head[1], k * 0.25, -40, 120);
      }
    }
    for (const cl of view.cloths || []) if (cl.ready && !hrsRigClothSane(cl)) { cl.ready = false; ex.resets++; }
  };
  // apanhou: o relógio salta da mão, a corrente e a fita chicoteiam, as engrenagens espalham, as lentes batem
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    ex.dropT = 22; ex.holdK = 0;
    ex.chain.kick(ex.watch[0], ex.watch[1], d * m, -m * 0.7, 140);
    if (ex.S) ex.ribbon.kick(ex.S.head[0], ex.S.head[1], d * m * 0.6, -m * 0.3, 120);
    ex.gears.kick(ex.S ? ex.S.sh[0] : 0, ex.S ? ex.S.sh[1] : 0, m * 0.5);
    ex.loupe.kick(0, d * m * 0.05); ex.loupe.kick(1, -m * 0.03);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.6, -m * 0.25);
    ex.apron.v += d * clamp(m / 240, 1, 3.5) * 1.6; ex.apron.bv += d * 2;
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.pulse = 1; };
  // o efeito joga o relógio (Tique-Taque: ele sobe no fim da corrente)
  ex.watchKick = (vx, vy) => { ex.dropT = Math.max(ex.dropT, 16); ex.holdK = 0; ex.chain.kick(ex.watch[0], ex.watch[1], vx, vy, 90); };
  ex.land = (v) => { const k = Math.min(2600, v || 800); ex.loupe.kick(1, k * 0.012); if (ex.S) ex.apron.bv += (Math.sign(ex.S.face) || 1) * k / 2600 * 3; };
  // o esqueleto de 72 quadros atrás (null se ainda não há tanto passado)
  ex.pastSkel = () => (ex.buf.length > HRS_PAST ? ex.buf[ex.buf.length - 1 - HRS_PAST] : null);
  return ex;
}

// a corrente: presa no bolso do avental; a outra ponta fica na mão de trás enquanto ela segura o relógio
function hrsRigStepChain(ex, F, S, fr, s, live) {
  const pocket = hrsRigAt(S, fr, fr.T * 0.16, S.R.tw * 0.5);
  ex.pocket = pocket;
  const ch = ex.chain;
  if (ch.ready && !hrsRigRopeSane(ch, pocket[0], pocket[1], HRS_CHAIN_LEN * s * 2.2 + 80)) { ch.ready = false; ex.resets++; }
  const fresh = !ch.ready;
  if (live) ex.holdK += ((hrsRigHolds(ex, F) ? 1 : 0) - ex.holdK) * (hrsRigHolds(ex, F) ? 0.22 : 0.6);
  let pin = null;
  if (ex.holdK > 0.04) {
    // a mão pega o relógio aos poucos (de onde ele estiver até a palma)
    const hx = S.hB[0], hy = Math.min(S.hB[1] + 2 * s, -HRS_WATCH_R * s - 1), end = ch.pts[HRS_CHAIN_N - 1];
    pin = fresh || ex.holdK > 0.97 ? [hx, hy] : [lerp(end[0], hx, ex.holdK), lerp(end[1], hy, ex.holdK)];
  }
  ch.step(pocket, pin, live);
  if (fresh && pin) { for (let i = 1; i < HRS_CHAIN_N - 1; i++) { const k = i / (HRS_CHAIN_N - 1); ch.pts[i][0] = ch.old[i][0] = lerp(pocket[0], pin[0], k); ch.pts[i][1] = ch.old[i][1] = Math.min(-6, lerp(pocket[1], pin[1], k) + Math.sin(Math.PI * k) * 30 * s); } }
  const a = ch.pts[HRS_CHAIN_N - 2], b = ch.pts[HRS_CHAIN_N - 1];
  let dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  // solto, o relógio fica pendurado um raio adiante do último elo; na mão, deitado na palma
  const free = 1 - clamp(ex.holdK, 0, 1);
  ex.watch = [b[0] + dx * HRS_WATCH_R * s * free, Math.min(-HRS_WATCH_R * s - 1, b[1] + dy * HRS_WATCH_R * s * free)];
  ex.watchDir = [dx, dy];
}

// a cabeça: a fita do cabelo na nuca e a mola da lupa (aceleração da cabeça; o pouso bate nas lentes)
function hrsRigStepHead(ex, F, S, s, live) {
  const hd = hrsRigHead(S), hr = S.R.hr;
  const nape = [S.head[0] - hd.ux * hr * 0.42 - hd.nx * hr * 0.98, S.head[1] - hd.uy * hr * 0.42 - hd.ny * hr * 0.98];
  ex.nape = nape;
  const rb = ex.ribbon;
  if (rb.ready && !hrsRigRopeSane(rb, nape[0], nape[1], HRS_RIBBON_LEN * s * 2.5 + 60)) { rb.ready = false; ex.resets++; }
  rb.step(nape, null, live);
  if (!live) return;
  // a fita deita contra o movimento
  const sp = Math.hypot(ex.vx, ex.vy);
  if (sp > 80) rb.kick(nape[0], nape[1], -ex.vx * 0.02 * (ex.rev ? -1 : 1), -Math.abs(ex.vy) * 0.004, 80);
  const P = ex.headP, hx = S.head[0], hy = S.head[1];
  if (P && Math.abs(hx - P[0]) < 160 && Math.abs(hy - P[1]) < 160) {
    const vx = hx - P[0], vy = hy - P[1], ax = vx - ex.headV[0], ay = vy - ex.headV[1];
    ex.loupe.kick(0, clamp(-ax * hd.f * 26, -260, 260)); ex.loupe.kick(1, clamp(-ay * 22, -260, 260));
    ex.headV[0] = vx; ex.headV[1] = vy;
  } else { ex.headV[0] = 0; ex.headV[1] = 0; ex.loupe.reset(); }
  ex.headP = [hx, hy];
  const air = F.y < -1;
  if (air) ex.fallV = F.vy || 0;
  if (ex.wasAir && !air && ex.fallV > 300) ex.land(ex.fallV);
  ex.wasAir = air;
  ex.loupe.step(DT);
  for (let i = 0; i < 2; i++) if (!Number.isFinite(ex.loupe.x[i]) || Math.abs(ex.loupe.x[i]) > 14) { ex.loupe.x[i] = clamp(ex.loupe.x[i] || 0, -14, 14); ex.loupe.v[i] = 0; }
}

// as engrenagens: em volta do ombro de trás; com ex.gearTo vão para o ponto que o efeito pedir
function hrsRigStepGears(ex, S, fr, s, live) {
  const sw = ex.gears, n = Math.min(HRS_GEAR_N, Math.floor(ex.corda / HRS_GEAR_EVERY));
  let cx = S.sh[0] - fr.f * 20 * s, cy = S.sh[1] - 22 * s, radius = 46 * s, speed = 0.5 + ex.corda * 0.14 + ex.heat * 0.8;
  sw.flat = 0.3;
  const G = ex.gearTo;
  if (G && G.t > 0 && Number.isFinite(G.x) && Number.isFinite(G.y)) { cx = G.x; cy = G.y; radius = (G.r || 38) * s; speed = 4.6; sw.flat = 0.8; if (live) G.t--; ex.gearGo = 1; }
  else if (live) ex.gearGo *= 0.85;
  sw.radius = radius; sw.speed = speed;
  sw.step(cx, Math.min(cy, -14 * s), ex.t / 60, live);
  if (!live) return;
  ex.gearRot += 0.025 + ex.corda * 0.012 + ex.gearGo * 0.3 + ex.pulse * 0.2;
  for (let i = 0; i < HRS_GEAR_N; i++) {
    ex.gearK[i] += ((i < n || (ex.gearGo > 0.5 && n > 0) ? 1 : 0) - ex.gearK[i]) * 0.12;
    const q = sw.items[i];
    if (!Number.isFinite(q.x) || !Number.isFinite(q.y) || Math.abs(q.x - cx) > 900 || Math.abs(q.y - cy) > 900) { q.x = cx; q.y = cy; q.vx = 0; q.vy = 0; ex.resets++; }
  }
}
