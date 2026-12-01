// Mestre das Marionetes: aparelho físico (só apresentação).
//  - FIO MESTRE: PhysRope de 16 nós da cruzeta (na mão da frente, acima do ombro) até a ARGOLA de latão acima da cabeça do
//    Lasca. Passa sempre pelo alto e nunca encosta no chão (floor −70 com o boneco no palco). Não treme: a afinação se
//    lê na conta de latão que corre nele e nas laçadas de sobra (desenho em draw-puppeteer.js).
//  - O LASCA (MrnDollView): um segundo esqueleto, pequeno (rig 0,56), com corpo físico próprio (MrnDollBody, sobre o
//    KairosBody, com um lutador de mentira completo porque o passo do corpo lê F.st) e CINCO FIOS CURTOS da argola à
//    cabeça, mãos e joelhos (restrições de distância dentro do corpo dele). O perfil de movimento do boneco é
//    MRN_DOLL_MOTION, lido por mrnDollPoseStep: leve e seco, nunca desliza. Na mão ele pende da argola (olha o rival,
//    pedala quando o mestre anda, vem esticado como pipa na corrida, flutua no ápice); no palco, a postura parada é a
//    nota (murcho no Surdo, guarda alta no Afinado, pendurado reto um palmo fora do chão no Agudo).
//  - Fitas da máscara (duas PhysRope de 6 nós), guizo do gorro (PhysRope de 4 nós), as duas caudas do fraque e a
//    cortina da caixa-teatro (look.cloth). Sem OrbitSwarm.
// A vista só se liga à entidade PROJ.mrnDoll pela partida que é dona deste lutador (G.M.fighters[slot] === F) ou pela
// partida pendurada no teste (view.mrnM); no Puppet da seleção não há partida e o boneco pende da mão.
'use strict';

const MRN_ROPE_N = 16, MRN_HANG = 46, MRN_RING_UP = 20, MRN_HEAD_TO_HIP = 46;
const MRN_INK = '#1a0f24', MRN_GOLD = '#e6c15a', MRN_GOLD_HI = '#fff0b0', MRN_THREAD_RGB = '255,222,130';
// perfil de movimento do Lasca (os mesmos nomes do perfil 4.5, lidos aqui à mão: as camadas do 4.5 são do lutador)
const MRN_DOLL_MOTION = { weight: 0.5, snap: 1.8, antic: 0.3, over: 0.5, follow: 1, squash: 0.6, hold: 0.2 };
// a pose do boneco na mão vem do canal `aux` da pose do mestre
const MRN_AUX_POSE = ['mrnDHang', 'mrnDToc', 'mrnDToc2', 'mrnDClog', 'mrnDDive', 'mrnDUp', 'mrnDLow', 'mrnDHug', 'mrnDStomp', 'mrnDStar', 'mrnDKnee', 'mrnDBaton', 'mrnDDrop'];
const MRN_TIES = ['head', 'hF', 'hB', 'kF', 'kB'];
const MRN_ANTIC = [7, 3, 0, 0];                 // quadros de contra-pose por nota (Surdo, Afinado, Agudo, No Limite)

// a partida dona deste lutador (ou a do teste); null no Puppet da seleção e do grimório
function mrnMatchOf(view, F) {
  if (view && view.mrnM) return view.mrnM;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  return M && M.fighters && F && F.slot !== undefined && M.fighters[F.slot] === F ? M : null;
}
function mrnFoeOf(view, F, M) {
  if (M) return M.fighters[1 - F.slot];
  return view && view.foe ? view.foe : null;
}
// a cruzeta: cruz de madeira na mão da frente, perpendicular ao antebraço; `tip` é de onde o fio sai
function mrnCross(S) {
  const h = S.hF, e = S.eF;
  let ux = h[0] - e[0], uy = h[1] - e[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const c = [h[0] + ux * 6, h[1] + uy * 6];
  return { c, ux, uy, nx: -uy, ny: ux, tip: [c[0] + ux * 16, c[1] + uy * 16] };
}
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function mrnFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}

// corpo físico do boneco: o tônus é dele (mole pendurado, firme no golpe) e os cinco fios curtos entram no resolvedor
const MrnDollBody = typeof KairosBody === 'undefined' ? null : class MrnDollBodyK extends KairosBody {
  constructor(R) { super(R); this.k = 0.6; this.ties = null; this.ring = [0, 0]; }
  tone() { return this.k * this.hitTone; }
  solve(F, loose, grounded, last) {
    super.solve(F, loose, grounded, last);
    if (!this.ties) return;
    for (let i = 0; i < MRN_TIES.length; i++) {
      const p = this.p[MRN_TIES[i]], L = this.ties[i], dx = p[0] - this.ring[0], dy = p[1] - this.ring[1], d = Math.hypot(dx, dy);
      if (d > L) { const q = (d - L) / d; p[0] -= dx * q; p[1] -= dy * q; }
    }
  }
};

class MrnDollView {
  constructor() {
    this.R = MRN_DOLL_RIG;
    this.body = MrnDollBody ? new MrnDollBody(this.R) : null;
    // lutador de mentira completo: o passo do corpo físico lê estado, golpe, posição e velocidade
    this.F = { st: 'idle', mv: null, mf: 0, x: 0, y: 0, vx: 0, vy: 0, face: 1, char: 'puppeteer', hp: 1, hpMax: 1, sf: 0 };
    this.vec = Float32Array.from(MRN_DOLL_VEC.mrnDHang);
    this.pose = 'mrnDHang'; this.poseT = 0; this.rot = 0; this.spin = 0; this.face = 1;
    this.ax = 0; this.ay = 0; this.pax = 0; this.pay = 0; this.ready = false;
    this.ring = [0, 0]; this.lift = 0; this.sq = 0; this.sqV = 0; this.strike = 0; this.strikePose = null; this.clack = 0; this.hide = 0;
    this.S = null; this.Sprev = null; this.ties = [0, 0, 0, 0, 0]; this.wasLive = false;
  }
  // leva a pose atual para a pose pedida: troca seca (snap 1,8), segura pouco (hold 0,2)
  blendTo(name, rate) {
    const want = MRN_DOLL_VEC[name] || MRN_DOLL_VEC.mrnDHang;
    if (name !== this.pose) { this.pose = name; this.poseT = 0; } else this.poseT++;
    blendPose(this.vec, want, rate, this.vec);
  }
  // um passo: âncora no chão (ou o ponto de onde pende), lado, pose, e como o corpo está (firme, mole, monte)
  step(o, live, shakeX) {
    const s = this.R.s, P = this.vec;
    // no quadro do impacto a pose do golpe assenta inteira, mesmo que a pausa de impacto comece ali (o que se vê é o que
    // acerta); fora dele, a pose troca seca mas com inércia
    const hitNow = !!o.snap && (o.now || (!live && (this.wasLive || o.pose !== this.pose)));
    this.wasLive = live;
    if (hitNow) { this.blendTo(o.pose, 1); this.face = o.face || this.face; if (o.rotSnap) this.rot = o.rot; }
    if (live) {
      if (!hitNow) this.blendTo(o.pose, o.snap ? 0.85 : clamp(0.24 * MRN_DOLL_MOTION.snap, 0.1, 0.6));
      this.face = o.face || this.face;
      // giro: de cabeça na direção do voo, rodando (estrela, bola), ou aprumado
      const tr = o.rot !== undefined ? o.rot : 0;
      this.rot = o.rotSnap ? tr : lerp(this.rot, unwrapNear(tr, this.rot), 0.4);
      // amassar no pouso (12%) e voltar numa mola
      this.sqV += (-this.sq * 520 - this.sqV * 22) * DT; this.sq += this.sqV * DT;
      if (o.land) this.sqV -= 2.6 * MRN_DOLL_MOTION.squash;
      this.lift += ((o.lift || 0) - this.lift) * 0.25;
      if (this.strike > 0) this.strike--;
      if (this.clack > 0) this.clack--;
    }
    this.hide = o.hide || 0;
    P[PX.rot] = this.rot; P[PX.sq] = clamp(1 + this.sq, 0.86, 1.12);
    let ax = o.x, ay = o.y - this.lift;
    // pendurado: `hang` é onde o quadril deve ficar (a âncora sai dele)
    if (o.hang) { ax = o.hang[0] - this.face * P[PX['hip.0']] * s; ay = o.hang[1] - P[PX['hip.1']] * s; }
    if (!this.ready || Math.hypot(ax - this.ax, ay - this.ay) > 400) { this.pax = ax; this.pay = ay; this.ready = true; }
    else { this.pax = this.ax; this.pay = this.ay; }
    this.ax = ax; this.ay = ay;
    const T = solvePose(P, this.R, ax, ay, this.face);
    T.P = P;
    // a argola: acima da cabeça da pose (no palco) ou onde o fio mestre termina (na mão)
    const ring = o.ring || [T.head[0], T.head[1] - (this.R.hr + MRN_RING_UP) - (o.ringUp || 0)];
    this.ring[0] = ring[0]; this.ring[1] = ring[1];
    for (let i = 0; i < MRN_TIES.length; i++) { const q = T[MRN_TIES[i]]; this.ties[i] = Math.hypot(q[0] - ring[0], q[1] - ring[1]) * 1.08 + 3; }
    const B = this.body;
    if (!B) { this.Sprev = this.S || T; this.S = T; return T; }
    const F = this.F;
    F.st = o.loose ? 'down' : o.dazed ? 'hitstun' : 'idle';
    F.x = ax; F.y = o.hang || ay < -1 ? -1 : 0; F.vx = (ax - this.pax) / DT; F.vy = (ay - this.pay) / DT; F.face = this.face;
    B.k = lerp(B.k, o.loose ? 0.06 : o.tone || 1, 0.3);
    B.ties = o.loose ? null : this.ties; B.ring[0] = ring[0]; B.ring[1] = ring[1];
    B.step(F, T, live);
    // no golpe e no roteiro o desenho assenta na pose (o que se vê é o que acerta)
    if ((live || hitNow) && o.snap && B.ready) for (const j of B.names) { const p = B.p[j], q = B.t[j], w = hitNow ? 0.92 : 0.85; p[0] += (q[0] - p[0]) * w; p[1] += (q[1] - p[1]) * w; B.v[j][0] *= 0.3; B.v[j][1] *= 0.3; }
    const D = B.skel(T, shakeX || 0);
    D.face = this.face; D.R = this.R;
    this.Sprev = this.S || D; this.S = D;
    return D;
  }
  // apanhou (ou o mestre apanhou): as juntas se espalham até o fim dos fios curtos
  jolt(px, py, vx, vy) { if (this.body && this.body.ready) this.body.hit(px, py, vx, vy); this.clack = 10; }
}

// o que o boneco faz neste quadro com ele NO PALCO (a entidade P): devolve a ordem para MrnDollView.step
function mrnDollStagePose(ex, M, F, P, O) {
  const t = ex.t, o = { x: P.x, y: P.y, face: P.face, pose: 'mrnDStand', tone: 1 };
  if (P.mode === 'heap') { o.pose = 'mrnDHeap'; o.loose = true; return o; }
  if (P.mode === 'script') {
    o.pose = P.pose || 'mrnDStand'; o.snap = true; o.hide = P.hide || 0;
    if (P.rot) { o.rot = P.rot; o.rotSnap = true; }
    return o;
  }
  // golpe agendado: a vista arma a pose do golpe um quadro antes, pelo relógio da partida (o acerto que conecta some da
  // lista no mesmo passo), e ela vale também em pleno salto
  let next = null, now = false;
  for (const j of P.jobs) if (!j.go && (!next || j.t < next.t)) next = j;
  if (next) {
    const base = mrnHitBase(F, next);
    if (next.t === 1) ex.arm = { at: M.frame + 1, pose: base.dp };
    if (next.t === 0) { ex.doll.strike = Math.max(ex.doll.strike, 4); ex.doll.strikePose = base.dp; now = true; }
  }
  if (ex.arm && M.frame >= ex.arm.at) { ex.doll.strike = 5; ex.doll.strikePose = ex.arm.pose; ex.arm = null; now = true; }
  const striking = ex.doll.strike > 0 && ex.doll.strikePose && P.stun <= 0;
  if (striking) { o.pose = ex.doll.strikePose; o.snap = ex.doll.strike >= 3; o.now = now; o.tone = 1.4; return o; }
  if (P.fl) {
    const fl = P.fl, vx = fl.x1 - fl.x0, vy = fl.y1 - fl.y0 - Math.cos(Math.PI * Math.min(1, fl.t / fl.n)) * fl.arc * 2;
    o.pose = fl.pose; o.tone = 1.2;
    if (fl.pose === 'mrnDDive') { o.rot = clamp(Math.atan2(vy, Math.abs(vx) + 1) / DEG, -70, 80) - 10; o.face = sgn(vx) || P.face; }
    else if (fl.pose === 'mrnDStar' || fl.pose === 'mrnDBall') { ex.dspin += 34; o.rot = ex.dspin * (sgn(vx) || 1); o.rotSnap = true; }
    else if (fl.pose === 'mrnDClack') o.dazed = true;
    return o;
  }
  ex.dspin = 0;
  if (P.stun > 0) { o.pose = P.stun > 22 ? 'mrnDClack' : 'mrnDSag'; o.dazed = true; o.tone = 0.5; return o; }
  if (P.mode === 'drag') { o.pose = mrnStepPose(t); o.tone = 0.7; return o; }
  if (P.mode === 'air') { o.pose = 'mrnDUp'; o.tone = 0.8; return o; }
  // contra-pose antes do golpe (some no Agudo: ele já está armado)
  if (next && next.t <= MRN_ANTIC[next.note === undefined ? 1 : next.note]) { o.pose = 'mrnDWind'; o.tone = 1.3; return o; }
  // parado: a postura é a nota
  const T = mrnT(M, F, P);
  if (F.mrnSag > 0 || F.mrnLoose > 0) { o.pose = 'mrnDSag'; o.tone = 0.6; return o; }
  if (T >= MRN_T_AGUDO) { o.pose = 'mrnDPronto'; o.lift = 14; o.ringUp = 4; o.tone = 1.2; return o; }
  if (T < 10) { o.pose = t % 400 > 330 ? 'mrnDNod' : 'mrnDSit'; o.tone = 0.6; return o; }
  if (T < MRN_T_AFIN) { o.pose = t % 260 > 214 ? 'mrnDNod' : 'mrnDSag'; o.tone = 0.6; return o; }
  // Afinado: guarda alta, troca de apoio a cada 40 quadros; de vez em quando acena ou copia a guarda do rival
  const g = t % 520;
  if (O && (O.st === 'block' || O.st === 'blockstun')) o.pose = 'mrnDMock';
  else if (g > 470) o.pose = 'mrnDWave';
  else o.pose = (t / 40 | 0) % 2 ? 'mrnDStand2' : 'mrnDStand';
  return o;
}
// o boneco NA MÃO: pende da argola (o fim do fio mestre) ou vai para onde a pose do mestre o estica
function mrnDollHandPose(ex, F, T, S, O) {
  const f = Math.sign(S.face) || 1, t = ex.t, o = { x: 0, y: 0, pose: 'mrnDHang', tone: 0.55, dazed: true };
  o.face = O ? sgn(O.x - S.hip[0]) || f : f;
  if (T.puppet) {
    // a pose estica o boneco: o quadril dele vai para o ponto da pose (medido a partir da mão física)
    const aux = clamp(Math.round(T.P[PX.aux] || 0), 0, MRN_AUX_POSE.length - 1);
    o.hang = [S.hF[0] + T.puppet[0] - T.hF[0], Math.min(-8, S.hF[1] + T.puppet[1] - T.hF[1])];
    o.pose = MRN_AUX_POSE[aux]; o.face = f; o.tone = 1.3; o.dazed = false; o.pinned = true;
    if (aux === 4) { const dx = T.puppet[0] - T.hF[0], dy = T.puppet[1] - T.hF[1]; o.rot = clamp(Math.atan2(dy, Math.abs(dx) + 1) / DEG, -80, 80) - 10; }
    else if (aux === 9) { ex.dspin += 30; o.rot = ex.dspin * f; o.rotSnap = true; }
    if (F.st === 'attack' && F.mv) { const mv = moveOf(F); if (mv && F.mf >= mv.s && F.mf < mv.s + mv.a) o.snap = true; }
    return o;
  }
  ex.dspin = 0;
  // sem pose: pende. O gesto muda com o que o mestre faz (não é peso morto)
  const air = (F.y || 0) < -8, vy = F.vy || 0;
  if (F.st === 'run' || F.st === 'dash' || F.st === 'airdash') { o.pose = 'mrnDKite'; o.kite = 1; o.tone = 0.9; o.face = f; }
  else if (F.st === 'walk') o.pose = (ex.gait * 2 | 0) % 2 ? 'mrnDPedal2' : 'mrnDPedal1';
  else if (air) { o.pose = vy > 250 ? 'mrnDStar' : 'mrnDUp'; o.float = clamp((vy + 250) / 700, 0, 1); o.tone = 0.8; }
  else if (F.anim === 'victory' && F.af > 40) { o.pose = 'mrnDBow'; o.tone = 1; o.dazed = false; }
  else if (F.anim === 'fid.mrnCartola' && F.af >= 13 && F.af <= 30) { o.pose = 'mrnDWave'; o.tone = 1; o.dazed = false; }
  else if (F.anim === 'fid.mrnDesembaraca' && F.af >= 6 && F.af <= 26) { o.rot = (F.af - 6) / 20 * 360 * f; o.rotSnap = true; }
  else if (F.st === 'hitstun' || F.st === 'juggle' || F.st === 'blockstun') o.pose = 'mrnDClack';
  else if (F.mrnCut) o.pose = 'mrnDHang';
  return o;
}
// na cinemática do supremo o motor apaga a entidade: a cena põe o Lasca por conta própria (cai da mão, senta para
// assistir, sobe no ombro do mestre para os dois puxões e volta para a mão)
function mrnCineDoll(F, f, S) {
  const face = Math.sign(S.face) || 1, gx = F.x + face * 64, sh = [S.neck[0] - face * 30, S.neck[1] + 6];
  if (f < 50 || f >= 280) return null;
  if (f < 62) { const u = (f - 50) / 12; return { x: lerp(S.hF[0], gx, u), y: lerp(S.hF[1] + 60, 0, Ease.i2(u)), face, pose: 'mrnDStar', tone: 0.8 }; }
  if (f < 174) { const beat = MRN_X_DANCE.some(([b]) => f >= b && f < b + 8); return { x: gx, y: 0, face, pose: beat ? 'mrnDWave' : 'mrnDSit', tone: 0.9, land: f === 62 }; }
  if (f < 184) { const u = (f - 174) / 10; return { x: lerp(gx, sh[0], u), y: lerp(0, sh[1], u) - Math.sin(Math.PI * u) * 60, face, pose: 'mrnDBall', rot: u * 360 * face, rotSnap: true }; }
  const yank = MRN_X_YANK.find(([b]) => f >= b - 6 && f < b + 8);
  return { x: sh[0], y: sh[1], face, pose: yank ? (f < yank[0] ? 'mrnDUp' : 'mrnDToc') : f >= 240 ? 'mrnDWave' : 'mrnDBaton', snap: !!yank, tone: 1.2, onShoulder: 1 };
}

function mrnAttach(view) {
  const ex = {
    F: null, S: null, t: 0, gait: 0, lastX: 0, dspin: 0, clothResets: 0, cross: null, M: null, P: null,
    thread: new PhysRope(MRN_ROPE_N, MRN_HANG, { grav: 520, damp: 0.9, floor: 0 }),
    ribbons: [new PhysRope(6, 38, { grav: 700, damp: 0.93, floor: 0 }), new PhysRope(6, 30, { grav: 700, damp: 0.93, floor: 0 })],
    bell: new PhysRope(4, 15, { grav: 1300, damp: 0.9, floor: 0 }),
    doll: new MrnDollView(),
    mode: 'hand', T: 0, note: 0, beadU: 0, loops: 3, cutK: 0, looseK: 0, pluck: -1, pluckN: 1, hatLift: 0, boxOpen: 0, hatOff: 0, glow: 0, onShoulder: 0, noThread: 0, landT: 0, clac: 0, wasFly: false, hideT: 0, arm: null, tipX: 0, tipY: 0, capX: 0, capY: 0,
  };
  ex.step = (F, T, S, live, shakeX) => {
    ex.F = F; ex.S = S;
    const M = mrnMatchOf(view, F), O = mrnFoeOf(view, F, M), fr = mrnFrame(S), X = mrnCross(S);
    let P = M && typeof mrnDollOf === 'function' ? mrnDollOf(M, F) : null;
    ex.M = M; ex.cross = X;
    if (live) { ex.t++; ex.gait += Math.abs(F.x - ex.lastX) / 60; if (ex.pluck >= 0 && ++ex.pluck > ex.pluckN) ex.pluck = -1; }
    ex.lastX = F.x;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.2;
    const cine = M && M.cine && M.cine.id === 'mrnTitere' && M.cine.a === F.slot ? M.cine.f : -1;
    // ---- o Lasca ----
    let o = cine >= 0 ? mrnCineDoll(F, cine, S) : null;
    // o fio mestre some na cena do supremo (os fios passam ao rival) e quando uma peça de combo o desenha (a roldana)
    if (live && ex.hideT > 0) ex.hideT--;
    ex.noThread = (cine >= 50 && cine < 280) || ex.hideT > 0 ? 1 : 0;
    ex.onShoulder = o && o.onShoulder ? 1 : 0;
    if (o) P = null;
    else if (P) o = mrnDollStagePose(ex, M, F, P, O);
    else o = mrnDollHandPose(ex, F, T, S, O);
    ex.P = P;
    ex.mode = P ? (P.mode === 'heap' ? 'heap' : 'stage') : 'hand';
    // entrada: o Lasca sai da caixa-teatro e desce pelo fio até a mão
    const intro = F.anim === 'intro' ? F.af : -1;
    if (intro >= 0 && intro < 84) {
      const box = mrnBoxAt(S, fr);
      if (intro < 50) { o = { x: box[0], y: box[1] + 26, face: fr.f, pose: 'mrnDBall', snap: true, hide: 1 }; }
      else { const u = Ease.io((intro - 50) / 34); o = { x: lerp(box[0], S.hF[0] + fr.f * 4, u), y: lerp(box[1] + 20, S.hF[1] + 96, u) - Math.sin(Math.PI * u) * 50, face: fr.f, pose: u < 0.5 ? 'mrnDStar' : 'mrnDHang', tone: 0.9 }; }
    }
    ex.boxOpen += ((intro >= 26 && intro < 84 || (F.st === 'attack' && F.mv === 'LC' && F.mf >= 28 && F.mf <= 44) ? 1 : 0) - ex.boxOpen) * 0.22;
    // ---- o fio mestre e a argola ----
    const rope = ex.thread, hand = !P && cine < 0 && !(intro >= 0 && intro < 84);
    let ringPin = null;
    // a mão leva o fio junto: só o balanço em relação à cruzeta é amortecido (senão o boneco ficaria para trás como
    // bandeira quando o mestre anda); num teletransporte (round novo, treino) o fio recomeça
    const tdx = X.tip[0] - ex.tipX, tdy = X.tip[1] - ex.tipY;
    ex.tipX = X.tip[0]; ex.tipY = X.tip[1];
    if (Math.hypot(tdx, tdy) > 160) { rope.ready = false; ex.bell.ready = false; ex.doll.ready = false; for (const r of ex.ribbons) r.ready = false; }
    else if (live && rope.ready) { const k = (1 - rope.damp) / rope.damp; for (let i = 1; i < rope.n; i++) { rope.old[i][0] -= tdx * k; rope.old[i][1] -= tdy * k; } }
    if (hand) {
      rope.floor = -6; rope.seg = MRN_HANG / (MRN_ROPE_N - 1);
      if (o.hang) ringPin = [o.hang[0], o.hang[1] - MRN_HEAD_TO_HIP - 14];
      else if (o.kite) ringPin = [X.tip[0] - fr.f * 40, X.tip[1] - 8];
      else if (o.float) ringPin = [X.tip[0] + fr.f * 18 * o.float, X.tip[1] + lerp(MRN_HANG, -54, o.float)];
      rope.step(X.tip, ringPin, live);
      const end = rope.pts[MRN_ROPE_N - 1];
      // pendurado: o quadril fica abaixo da argola; de pipa, atrás dela, o corpo deitado no vento
      if (!o.hang) { o.hang = o.kite ? [end[0] - fr.f * 40, Math.min(-30, end[1] + 16)] : [end[0], Math.min(-30, end[1] + MRN_HEAD_TO_HIP + 14)]; o.ring = [end[0], end[1]]; }
      else o.ring = [end[0], end[1]];
    }
    // pouso em dois tempos: ele, e 4 quadros depois o "clac" do boneco (na mão); no palco, o amassar é no fim de cada voo
    if (live) {
      if (ex.landT > 0 && --ex.landT === 0 && hand) { o.land = true; ex.clac = 1; }
      const fly = !!(P && P.fl);
      if (ex.wasFly && !fly && P && P.mode === 'stand') o.land = true;
      ex.wasFly = fly;
    }
    const D = ex.doll.step(o, live, shakeX);
    if (!hand) {
      // no palco: o fio vai da cruzeta à argola acima da cabeça do boneco, com 3% de sobra (12% com o fio solto)
      const ring = ex.doll.ring, d = Math.hypot(ring[0] - X.tip[0], ring[1] - X.tip[1]);
      ex.looseK += ((F.mrnLoose > 0 ? 1 : 0) - ex.looseK) * 0.12;
      const free = ex.mode === 'heap' || (cine >= 50 && cine < 280);
      rope.floor = free ? -6 : -70; rope.seg = (free ? 60 : Math.max(8, d * (1.03 + 0.09 * ex.looseK) + 6)) / (MRN_ROPE_N - 1);
      if (!free && rope.ready && Math.hypot(rope.pts[MRN_ROPE_N - 1][0] - ring[0], rope.pts[MRN_ROPE_N - 1][1] - ring[1]) > 500) rope.ready = false;
      rope.step(X.tip, free ? null : ring, live);
    }
    // a leitura da afinação: a conta de latão (junto à cruzeta em T 0, junto ao boneco em T 100) e as laçadas de sobra
    const Tn = M && P ? mrnT(M, F, P) : 0;
    ex.T = Tn; ex.note = mrnNoteOf(Tn);
    ex.beadU += ((P ? 0.06 + 0.88 * Tn / 100 : 0.5) - ex.beadU) * 0.2;
    ex.loops += ((P && ex.mode === 'stage' ? 3 - ex.note : 0) - ex.loops) * 0.15;
    ex.cutK += ((ex.mode === 'heap' ? 1 : 0) - ex.cutK) * 0.15;
    // ---- guizo, fitas da máscara, cartola ----
    const cap = mrnCapTip(D), bl = ex.bell, cdx = cap[0] - ex.capX, cdy = cap[1] - ex.capY;
    ex.capX = cap[0]; ex.capY = cap[1];
    if (Math.hypot(cdx, cdy) > 160) bl.ready = false;
    else if (live && bl.ready) for (let i = 1; i < bl.n; i++) { bl.old[i][0] -= cdx * 0.08; bl.old[i][1] -= cdy * 0.08; }
    bl.step(cap, null, live);
    const hr = S.R.hr, hb = [S.head[0] - fr.nx * hr * 0.9, S.head[1] - fr.ny * hr * 0.9];
    ex.ribbons[0].step([hb[0], hb[1] - 3], null, live);
    ex.ribbons[1].step([hb[0], hb[1] + 4], null, live);
    if (live) {
      const sp = F.vx || 0;
      for (const r of ex.ribbons) for (let i = 1; i < r.n; i++) r.old[i][0] += (sp * 0.0012 + fr.f * 0.1) * (i / r.n);
      ex.hatLift += ((((F.y || 0) < -8 && (F.vy || 0) > 200) ? 6 : 0) - ex.hatLift) * 0.3;
    }
    const mvOn = F.st === 'attack' && F.mv === 'KCB' && F.mf >= 10 && F.mf <= 46;
    ex.hatOff = mvOn || (F.anim === 'victory' && F.af >= 26 && F.af <= 96) ? 1 : 0;
    // rede de segurança do pano
    for (const cl of view.cloths || []) if (cl.ready && !mrnClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  // o mestre apanhou: as fitas chicoteiam e o boneco sacode nos fios
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 5, d = e.dir || 1;
    for (const r of ex.ribbons) if (r.ready) r.kick(r.pts[0][0], r.pts[0][1], d * m, -m * 0.5, 160);
    if (ex.mode === 'hand') ex.doll.jolt(e.px, e.py, d * m * 0.5, -m * 0.3);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.3);
  };
  // o próprio golpe acertou: se foi o boneco, ele estremece no impacto
  ex.recoil = (e) => {
    const D = ex.doll.S;
    if (!D || Math.hypot(e.px - D.hip[0], e.py - D.hip[1]) > 120) return;
    if (ex.doll.body && ex.doll.body.ready) ex.doll.body.jolt(e.px, e.py, -(e.dir || 1) * 160, -60);
  };
  ex.land = (v) => { ex.landT = 4; for (const r of ex.ribbons) if (r.ready) r.kick(r.pts[0][0], r.pts[0][1], 0, v * 0.3, 160); };
  // a nota do Dedilhar corre o fio em n quadros
  ex.strum = (n) => { ex.pluck = 0; ex.pluckN = Math.max(1, n); };
  return ex;
}
// onde fica a caixa-teatro (o centro dela), nas costas do tronco
function mrnBoxAt(S, fr) {
  const s = S.R.s;
  return [S.hip[0] + fr.ux * fr.T * 0.6 - fr.nx * 36 * s * fr.fa, S.hip[1] + fr.uy * fr.T * 0.6 - fr.ny * 36 * s * fr.fa];
}
// a ponta do gorro cônico do boneco (de onde pende o guizo)
function mrnCapTip(D) {
  const f = Math.sign(D.face) || 1, hr = D.R.hr * 1.45;
  let ux = D.head[0] - D.neck[0], uy = D.head[1] - D.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return [D.head[0] + ux * hr * 2.3 - (-uy * f) * hr * 0.9, D.head[1] + uy * hr * 2.3 - (ux * f) * hr * 0.9];
}
function mrnClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
