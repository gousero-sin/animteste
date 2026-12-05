// Ninja da Sombra (motor 4.5): aparelho físico (só apresentação).
//  - CACHECOL: corda de 16 nós e 170 u (mais que a altura dele), presa na frente do pescoço; reto atrás na corrida (o
//    vento contrário ao passo), cai devagar no pouso, chega depois do corpo e é ele que mostra o impacto. No Mergulho é o
//    último a entrar no chão e o primeiro a sair. Não estica: cada nó segue o de cima com folga de 4%.
//  - FITA DA KUNAI: corda de 5 nós e 26 u na argola (marca o giro da lâmina). ATADURA: a ponta solta do braço da frente
//    (4 nós).
//  - A SOMBRA (desenho, não física): o esqueleto dele projetado no piso, com a pose do quadro, esticado em x até a conta
//    (kgePoint) e achatado a 22% na profundidade. O contorno tem mola (VecSpring): passa do ponto e volta na freada; o
//    ponto da cabeça não tem mola, é o S da simulação. Respira mais fundo que ele e pisca fora de fase (com m45Seed);
//    gestos só dela: vira os olhos para o rival antes dele e estica um dedo à frente e recolhe.
//  - Pano (nó do zukin e faixa): segue o líder com folga de 4% e volta ao lugar se perder a forma.
'use strict';

// empuxo do vento na corrida (abaixo do peso do pano, 1150), peso a mais na freada, e quanto do movimento em relação ao
// corpo o pano perde por quadro (sempre e, mais forte, na freada)
const KGE_CACHECOL_EMPUXO = 760, KGE_CACHECOL_CAI = 700, KGE_CACHECOL_RELATIVO = 0.12, KGE_CACHECOL_FREIO = 0.3;
const KGE_CACHECOL_N = 16, KGE_CACHECOL_LEN = 170, KGE_FITA_N = 5, KGE_FITA_LEN = 26, KGE_ATADURA_N = 4, KGE_ATADURA_LEN = 22;
const KGE_FOLGA = 1.04;
// juntas da sombra, na ordem do desenho (a cabeça é a última: é o S)
const KGE_SOMBRA_J = ['fB', 'kB', 'fF', 'kF', 'hip', 'neck', 'hB', 'eB', 'hF', 'eF', 'head'];
const KGE_SOMBRA_FUNDO = 0.22, KGE_SOMBRA_POSE = 0.5, KGE_SOMBRA_MOLA = 60;
const KGE_RESPIRA = 3.4, KGE_RESPIRA_AMP = 0.07;

const kgeSeedDe = slot => (typeof m45Seed === 'function' ? m45Seed('ninja', slot) : 4519 + (slot | 0) * 7919);
// mola das juntas da sombra (o 4.5 traz VecSpring; sem ele, uma mola igual)
function kgeMolaNova(n) {
  if (typeof VecSpring === 'function') return new VecSpring(n, 3.6, 0.32);
  return { n, w: TAU * 3.6, z: 0.32, x: new Float32Array(n), v: new Float32Array(n),
    step(dt) { for (let i = 0; i < this.n; i++) { this.v[i] += (-this.w * this.w * this.x[i] - 2 * this.z * this.w * this.v[i]) * dt; this.x[i] += this.v[i] * dt; } },
    kick(i, v) { this.v[i] += v; }, reset() { this.x.fill(0); this.v.fill(0); } };
}
// gerador próprio (o aparelho não usa Math.random: o mesmo boneco pisca igual na vitrine e na luta)
function kgeRng(s) { let x = (s | 0) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; }

function kgeAttach(view) {
  const ex = {
    kge: true, F: null, S: null, t: 0, jolt: 0, rnd: kgeRng(kgeSeedDe(view.slot)),
    cachecol: new PhysRope(KGE_CACHECOL_N, KGE_CACHECOL_LEN, { grav: 1150, damp: 0.94, floor: -1 }),
    fita: new PhysRope(KGE_FITA_N, KGE_FITA_LEN, { grav: 900, damp: 0.93, floor: -1 }),
    atadura: new PhysRope(KGE_ATADURA_N, KGE_ATADURA_LEN, { grav: 1100, damp: 0.92, floor: -1 }),
    som: { mola: kgeMolaNova(KGE_SOMBRA_J.length * 2), alvo: null, pts: null, S: 0, foot: 0, mode: 'junta', dir: 1, h: 0, breath: 0, olhos: 0, olho: 0, piscaT: 0, piscaEm: 120, dedo: 0, dedoT: 0, dedoEm: 300, ferve: 0 },
    clothResets: 0, ropeResets: 0,
  };
  // o pano não estica: depois do passo do pano (que a vista roda depois deste aparelho), cada nó volta a no máximo um
  // segmento do de cima
  for (const cl of view.cloths || []) {
    if (!cl.cfg || !cl.cfg.kge || cl.kgeTeso) continue;
    const passo = cl.step.bind(cl);
    cl.kgeTeso = true;
    // também parado no tempo (hitstop): o passo do pano só prende a primeira fileira, e o nó ficava esticado do ponto de
    // fixação até o piso quando a cabeça saía do chão nesse quadro (golpe que acerta no quadro em que ele emerge). A
    // fixação guardada acompanha o ponto novo (sem isso, o primeiro passo vivo leria um salto e chicotearia o pano)
    cl.step = (S, F, live, t) => {
      passo(S, F, live, t);
      if (!live && cl.ready) { const p = cl.pins(S)[0]; cl.ax = p[0]; cl.ay = p[1]; }
      kgePanoTeso(cl, live);
    };
  }
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) { ex.t++; ex.jolt *= 0.9; }
    kgeStepCachecol(ex, F, S, live);
    kgeStepFita(ex, S, live, F);
    kgeStepSombra(ex, F, S, live, view);
    // rede de segurança: corda ou pano que perdeu a forma volta ao lugar
    for (const r of [ex.cachecol, ex.fita, ex.atadura]) if (r.ready && !kgeCordaSa(r)) { r.ready = false; ex.ropeResets++; }
    for (const cl of view.cloths || []) if (cl.ready && !kgePanoSao(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // apanhou: tranco no cachecol e no contorno da sombra
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    if (ex.cachecol.ready) ex.cachecol.kick(e.px, e.py, d * m, -m * 0.6, 320);
    if (ex.atadura.ready) ex.atadura.kick(e.px, e.py, d * m * 0.6, -m * 0.3, 200);
    kgeSombraTranco(ex, d * (40 + dmg * 1.4));
    ex.jolt = Math.min(1.4, ex.jolt + 0.35 + dmg / 90);
  };
  ex.recoil = e => { if (ex.fita.ready && ex.S) ex.fita.kick(ex.S.hF[0], ex.S.hF[1], (e && e.dir ? e.dir : 1) * 400, -200, 120); };
  // pouso: o corpo para e o cachecol chega depois
  ex.land = v => { if (ex.cachecol.ready && ex.S) ex.cachecol.kick(ex.S.neck[0], ex.S.neck[1], 0, Math.min(900, v * 0.5), 400); kgeSombraTranco(ex, 0, Math.min(40, v * 0.02)); };
  return ex;
}

// ---------- cordas ----------
// o nó do cachecol: na nuca, um pouco abaixo do zukin (a ponta longa vai para trás, em diagonal)
function kgeGola(S) {
  const f = Math.sign(S.face) || 1, n = S.neck, h = S.head;
  return [lerp(n[0], h[0], 0.1) - f * 7 * S.R.s, lerp(n[1], h[1], 0.1) + 2 * S.R.s];
}
function kgeStepCachecol(ex, F, S, live) {
  const r = ex.cachecol, dentro = S.P[PX.vis] < 0.5;
  // dentro do chão a corda pode afundar abaixo da linha (o desenho recorta): entra por último e sai primeiro
  r.floor = dentro ? 80 : -1;
  const gola = kgeGola(S), g0 = ex.golaAntes || gola;
  ex.golaAntes = gola;
  r.step(gola, null, live);
  if (!live) { kgeCordaTesa(r); return; }
  const vx = F.vx || 0, f = Math.sign(S.face) || 1, P = r.pts, n = r.n;
  // vento contrário ao passo (na corrida fica reto atrás, um pouco caído) e um balanço vivo parado. O empuxo para cima
  // não chega a anular o peso (com ele quase sem peso, qualquer tranco o deixava em pé). Na freada o vento para, o pano
  // perde o embalo (segue o corpo, que parou) e cai: não vira vara reta nem antena
  // O amortecimento da corda é no mundo (vira o arrasto da corrida), não em relação ao corpo: sem o amortecimento
  // relativo, o tranco do dash e da freada o fazia girar como hélice e parar em pé
  const freia = F.st === 'brake';
  const ax = freia ? 0 : clamp(-vx * 2.6, -2600, 2600), ay = freia ? KGE_CACHECOL_CAI : -Math.min(1, Math.abs(vx) / 820) * KGE_CACHECOL_EMPUXO;
  const sway = freia ? 0 : Math.sin(ex.t * 0.05) * 60 - f * 120;
  const vax = gola[0] - g0[0], vay = gola[1] - g0[1], amort = freia ? KGE_CACHECOL_FREIO : KGE_CACHECOL_RELATIVO;
  for (let i = 1; i < n; i++) {
    const k = i / (n - 1), O = r.old[i];
    O[0] += (P[i][0] - O[0] - vax) * amort; O[1] += (P[i][1] - O[1] - vay) * amort;
    P[i][0] += (ax + sway) * k * DT * DT; P[i][1] += ay * k * DT * DT;
  }
  // a saída do Mergulho: o cachecol sobe antes dele
  if (dentro && F.st === 'attack' && F.mv) {
    const mv = moveOf(F);
    if (mv && mv.kgeDentro && F.mf >= mv.kgeDentro[1] - 1) r.kick(S.neck[0], 0, 0, -1400, 400);
  }
  kgeCordaTesa(r);
  for (let i = 1; i < n; i++) if (!Number.isFinite(P[i][0]) || !Number.isFinite(P[i][1])) { r.ready = false; break; }
}
// a argola da kunai: do lado oposto à lâmina, na mão
function kgeArgola(S) {
  if (!S.swTip || !S.swBase) return [S.hF[0], S.hF[1] + 4];
  const dx = S.swTip[0] - S.swBase[0], dy = S.swTip[1] - S.swBase[1], L = Math.hypot(dx, dy) || 1;
  return [S.swBase[0] - dx / L * 9 * S.R.s, S.swBase[1] - dy / L * 9 * S.R.s];
}
function kgeStepFita(ex, S, live, F) {
  ex.fita.step(kgeArgola(S), null, live);
  // a fita da testa também sente o vento: na corrida vai para trás, rente à cabeça (não cai por cima dela como crista)
  if (live && F) {
    const vx = F.vx || 0, P = ex.fita.pts, n = ex.fita.n, ax = clamp(-vx * 2.2, -2200, 2200), ay = -Math.min(1, Math.abs(vx) / 820) * 700;
    for (let i = 1; i < n; i++) { const k = i / (n - 1); P[i][0] += ax * k * DT * DT; P[i][1] += ay * k * DT * DT; }
  }
  ex.atadura.step([lerp(S.eF[0], S.hF[0], 0.42), lerp(S.eF[1], S.hF[1], 0.42)], null, live);
  kgeCordaTesa(ex.fita); kgeCordaTesa(ex.atadura);
}
// segue o líder: cada nó fica a no máximo um segmento (+4%) do de cima (só a posição muda)
function kgeCordaTesa(r) {
  if (!r.ready) return;
  const P = r.pts, max = r.seg * KGE_FOLGA;
  for (let i = 1; i < r.n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > max) { P[i][0] = P[i - 1][0] + dx * max / d; P[i][1] = P[i - 1][1] + dy * max / d; }
  }
}
function kgeCordaSa(r) {
  const lim = r.seg * (r.n - 1) * 3 + 300, a = r.pts[0];
  for (const p of r.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0] - a[0]) > lim || Math.abs(p[1] - a[1]) > lim) return false;
  return true;
}
// comprimento da corda (a régua do pano: até 1,15× o natural)
function kgeCordaLen(r) { let L = 0; for (let i = 1; i < r.n; i++) L += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]); return L; }

// ---------- a sombra ----------
// a conta da simulação (no Puppet da seleção, sem partida, vale Breu 50: 125 u para a frente)
function kgeContaDe(F) {
  if (typeof kgePoint === 'function') return { S: kgePoint(F), foot: kgeFoot(F), dir: kgeDirDe(F), mode: F.kgeSt || 'junta' };
  const dir = F.face >= 0 ? 1 : -1, alt = clamp(-(F.y || 0), 0, 320);
  return { S: F.x + dir * (125 + alt), foot: F.x + dir * alt, dir, mode: 'junta' };
}
// projeta o esqueleto desenhado no piso. A cabeça cai exatamente em S; os pés, no pé da sombra; o resto pela altura,
// com metade do afastamento lateral da pose (para a pose ler); a profundidade é 22% da altura
function kgeProjeta(S, c, out, k) {
  const X = S.X, Y = S.Y, Hh = Math.max(24, Y - S.head[1]), hx = S.head[0] - X;
  for (let i = 0; i < KGE_SOMBRA_J.length; i++) {
    const p = S[KGE_SOMBRA_J[i]];
    const h = Math.max(0, Y - p[1]), u = clamp(h / Hh, 0, 1.25);
    out[i * 2] = c.foot + (c.S - c.foot) * u + KGE_SOMBRA_POSE * ((p[0] - X) - hx * u);
    out[i * 2 + 1] = 1 + h * KGE_SOMBRA_FUNDO * k;
  }
}
function kgeStepSombra(ex, F, S, live, view) {
  const so = ex.som, c = kgeContaDe(F), n = KGE_SOMBRA_J.length;
  if (live) {
    const t = ex.t / 60;
    so.breath = Math.sin(t * TAU / KGE_RESPIRA + 1.7) * KGE_RESPIRA_AMP;
    // pisca fora de fase com ele (6 quadros de olho fechado a cada 2 a 5 s)
    if (so.piscaT > 0) so.piscaT--;
    else if (--so.piscaEm <= 0) { so.piscaT = 6; so.piscaEm = 120 + Math.floor(ex.rnd() * 180); }
    // o dedo: estica à frente e recolhe (a cada 6 a 10 s, parado)
    if (so.dedoT > 0) so.dedoT--;
    else if (F.st === 'idle' && --so.dedoEm <= 0) { so.dedoT = 44; so.dedoEm = 360 + Math.floor(ex.rnd() * 240); }
    so.dedo = so.dedoT > 0 ? Math.sin(Math.PI * (1 - so.dedoT / 44)) : 0;
    // os olhos viram para o rival antes da cabeça dele
    const O = view && view.m45Foe ? view.m45Foe(F) : null;
    const alvo = O ? Math.sign(O.x - c.S) || c.dir : c.dir;
    so.olhos += (alvo - so.olhos) * 0.3;
    const aberto = F.st === 'attack' || (view && view.m45Idle && view.m45Idle.alert > 0.3) ? 1 : 0.75;
    so.olho += (aberto - so.olho) * 0.2;
    if (so.ferve > 0) so.ferve--;
  }
  so.S = c.S; so.foot = c.foot; so.dir = c.dir; so.mode = c.mode;
  if (!so.alvo) { so.alvo = new Float32Array(n * 2); so.pts = new Float32Array(n * 2); }
  const novo = ex.tmp || (ex.tmp = new Float32Array(n * 2));
  kgeProjeta(S, c, novo, 1 + so.breath);
  const m = so.mola;
  for (let i = 0; i < n * 2; i++) {
    const d = so.ok ? novo[i] - so.alvo[i] : 0;
    // salto de posição (round novo, teleporte da Queda): a mola não chuta
    if (live && Math.abs(d) < 160 && i % 2 === 0) m.x[i] = clamp(m.x[i] - d * 0.85, -KGE_SOMBRA_MOLA, KGE_SOMBRA_MOLA);
    so.alvo[i] = novo[i];
  }
  so.ok = true;
  if (live) m.step(DT);
  for (let i = 0; i < n * 2; i++) {
    const v = so.alvo[i] + (i % 2 === 0 ? m.x[i] : m.x[i] * 0.3);
    so.pts[i] = Number.isFinite(v) ? v : so.alvo[i];
  }
  // a cabeça não tem mola: é o S
  so.pts[(n - 1) * 2] = c.S;
  // a vitória: a sombra fica olhando o rival caído e só então corre atrás dele (o corpo já foi embora)
  if (F.anim === 'victory' && F.af > 96) {
    const k = clamp((F.af - 96) / 24, 0, 1), dx = (S.hip[0] - (F.x || 0)) * Ease.i2(k);
    for (let i = 0; i < n; i++) so.pts[i * 2] += dx;
  }
  if (!Number.isFinite(so.pts[0])) { m.reset(); so.ok = false; }
}
// tranco no contorno (apanhou, pousou): só a mola, o S não
function kgeSombraTranco(ex, vx, vy = 0) {
  const m = ex.som.mola, n = KGE_SOMBRA_J.length;
  for (let i = 0; i < n - 1; i++) { m.kick(i * 2, vx * (0.4 + 0.6 * i / n)); if (vy) m.kick(i * 2 + 1, vy); }
}

// ---------- pano ----------
function kgePanoTeso(cl, live = true) {
  if (!cl.ready) return;
  const max = cl.segH * (cl.k || 1) * KGE_FOLGA;
  for (let c = 0; c < cl.cols; c++) {
    for (let r = 1; r < cl.rows; r++) {
      const a = cl.idx(c, r - 1), b = cl.idx(c, r);
      const dx = cl.x[b] - cl.x[a], dy = cl.y[b] - cl.y[a], d = Math.hypot(dx, dy);
      if (d <= max) continue;
      const nx = cl.x[a] + dx * max / d, ny = cl.y[a] + dy * max / d;
      // parado no tempo, o nó vai junto sem ganhar velocidade (não chicoteia quando o tempo volta)
      if (!live) { cl.px[b] += nx - cl.x[b]; cl.py[b] += ny - cl.y[b]; }
      cl.x[b] = nx; cl.y[b] = ny;
    }
  }
}
function kgePanoSao(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
