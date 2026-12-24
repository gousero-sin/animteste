// Yǒng: perfil de movimento (motor 4.5, herdado pelo 5.0) e as PEÇAS na vista. Pesado e atarracado (weight 1,7): o golpe
// sai com o corpo inteiro atrás (lead 'chest'), pouco arco (é estátua, não chicote) e muito peso no pouso.
// Ganchos próprios:
//  - skel: as peças. A peça solta NA SIMULAÇÃO é desenhada de onde a física da partida a deixou (F.yngW); o corpo do
//    MoveGo continua com ela presa por baixo, escondida. Quando ela encaixa, a vista solta a peça do corpo exatamente onde
//    o desenho estava e a traz de volta em rampa (body.rejoin), então o encaixe é contínuo. Ao cair (derrubado) o corpo SE
//    DESMONTA de verdade (body.detach nos braços e na cabeça: quicam e rolam) e ao levantar as peças voltam em rampa; no
//    nocaute final ficam espalhadas. Sem o MoveGo (vista 4.5 forçada, boneco da seleção) a peça da simulação continua
//    desenhada de onde está. O esqueleto genérico (drawFigure) recebe o braço recolhido no ombro e a cabeça sem raio, para
//    não riscar uma linha do ombro até a peça.
//  - post: Moldar amassa o barro (as mãos se alternam enquanto ele segura).
'use strict';

const YNG_V_PART = [MG_UAF, MG_UAB, MG_HEAD];
const YNG_V_SUB = [[MG_UAF, MG_FAF, MG_HANDF], [MG_UAB, MG_FAB, MG_HANDB], [MG_HEAD]];
const YNG_V_DOWN = new Set(['down', 'koDown']);
const YNG_V_RAMP = 0.28;

// pontas de um corpo do mundo das peças lido direto do Float64Array da simulação (sem alocar o mundo)
function yngVEnds(st, b, out) {
  const k = MG_H_SIZE + b * MG_BS, x = st[k + MG_B_X], y = st[k + MG_B_Y], c = st[k + MG_B_C], s = st[k + MG_B_S], h = st[k + MG_B_HALF];
  out[0] = x - c * h; out[1] = y - s * h; out[2] = x + c * h; out[3] = y + s * h;
  return out;
}
function yngVState() {
  return { pc: [null, null, null], wasSim: [0, 0, 0], ramp: [0, 0, 0], down: 0, last: [null, null, null], cine: 0 };
}
// a peça pc solta na simulação: pontos para o desenho
function yngVSimPiece(F, pc) {
  const st = F.yngW, e = [0, 0, 0, 0];
  if (pc === YNG_PC_H) {
    yngVEnds(st, 6, e);
    const k = MG_H_SIZE + 6 * MG_BS, c = [st[k + MG_B_X], st[k + MG_B_Y]];
    return { free: 1, src: 'sim', head: c, up: [st[k + MG_B_C], st[k + MG_B_S]] };
  }
  const b0 = pc * 3;
  yngVEnds(st, b0, e); const start = [e[0], e[1]], elbow = [e[2], e[3]];
  yngVEnds(st, b0 + 1, e); const wrist = [e[2], e[3]];
  yngVEnds(st, b0 + 2, e); const fist = [e[2], e[3]];
  return { free: 1, src: 'sim', start, elbow, wrist, fist };
}
// a peça solta no corpo do MoveGo da vista (derrubado, ou na rampa de volta)
function yngVRigPiece(S, pc) {
  if (pc === YNG_PC_H) {
    const st = S.starts && S.starts[MG_HEAD] ? S.starts[MG_HEAD] : S.neck;
    const dx = S.head[0] - st[0], dy = S.head[1] - st[1], d = Math.hypot(dx, dy) || 1;
    return { free: 1, src: 'rig', head: S.head.slice(), up: [dx / d, dy / d] };
  }
  const f = pc === YNG_PC_F, part = f ? MG_UAF : MG_UAB;
  const start = S.starts && S.starts[part] ? S.starts[part] : S.sh;
  return { free: 1, src: 'rig', start: start.slice(), elbow: (f ? S.eF : S.eB).slice(), wrist: (f ? S.hF : S.hB).slice(), fist: (f ? S.fistF || S.hF : S.fistB || S.hB).slice() };
}
// leva a peça do corpo da vista para onde o desenho da peça estava (e a solta): o encaixe em rampa sai de lá
function yngVPlaceRig(rig, pc, last) {
  const W = rig.W;
  if (pc === YNG_PC_H) {
    W.setPose(MG_HEAD, last.head[0] - last.up[0] * rig.len[MG_HEAD] / 2, last.head[1] - last.up[1] * rig.len[MG_HEAD] / 2, Math.atan2(last.up[1], last.up[0]));
    return;
  }
  const sub = YNG_V_SUB[pc], seg = (b, p, q) => W.setPose(b, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0]));
  seg(sub[0], last.start, last.elbow); seg(sub[1], last.elbow, last.wrist); seg(sub[2], last.wrist, last.fist);
}
// o supremo: as peças voam pela cova (fx/yong-cine.js desenha o caminho); no corpo, escondidas
function yngVCinePieces(F) {
  const M = typeof G !== 'undefined' && G && G.M;
  if (!M || !M.cine || M.cine.id !== 'yngExercito' || F.st !== 'cine') return false;
  return M.cine.f >= YNG_X_PIECES_AT && M.cine.f < YNG_X_PIECES_END;
}

function yngViewPieces(view, F, S, live) {
  const V = view.yngV || (view.yngV = yngVState()), body = view.body;
  const mg = !!(body && body.detach && body.rig && body.rig.ready), rig = mg ? body.rig : null;
  const sim = F.yngW && F.yngS ? F.yngS : null, f = Math.sign(F.face) || 1;
  const cine = yngVCinePieces(F);
  // derrubado: o corpo se desmonta (uma vez por queda); levantando, as peças voltam em rampa
  const down = YNG_V_DOWN.has(F.st);
  if (mg && live && down && !V.down) {
    V.down = 1;
    const vel = [[f * 150, -320, f * 10], [-f * 190, -260, -f * 8], [f * 70, -430, f * 14]];
    for (let pc = 0; pc < 3; pc++) if (!(sim && sim[pc])) body.detach(YNG_V_PART[pc], vel[pc][0], vel[pc][1], vel[pc][2]);
  } else if (V.down && !down && F.st !== 'ko') {
    V.down = 0;
    for (let pc = 0; pc < 3; pc++) if (mg && body.isFree(YNG_V_PART[pc])) V.ramp[pc] = 1;
  }
  for (let pc = 0; pc < 3; pc++) {
    const part = YNG_V_PART[pc], simFree = !!(sim && sim[pc]);
    if (simFree) {
      const P = yngVSimPiece(F, pc);
      V.pc[pc] = P; V.last[pc] = P; V.wasSim[pc] = 1; V.ramp[pc] = 0;
      continue;
    }
    if (V.wasSim[pc]) {
      V.wasSim[pc] = 0;
      if (mg && V.last[pc]) { body.detach(part, 0, 0, 0); yngVPlaceRig(rig, pc, V.last[pc]); V.ramp[pc] = 1; }
    }
    if (mg && V.ramp[pc] && live && !V.down) { if (body.rejoin(part, YNG_V_RAMP)) V.ramp[pc] = 0; }
    V.pc[pc] = mg && body.isFree(part) ? yngVRigPiece(S, pc) : null;
  }
  // a peça solta na simulação: o corpo da vista a mantém presa por baixo (escondida); se ele a tinha soltado na queda,
  // fecha na hora
  if (mg) for (let pc = 0; pc < 3; pc++) if (sim && sim[pc] && body.isFree(YNG_V_PART[pc])) body.rejoin(YNG_V_PART[pc], 1);
  V.cine = cine ? 1 : 0;
  // o esqueleto genérico (drawFigure, drawFrontArm) não risca a peça solta
  const off = pc => !!V.pc[pc] || cine;
  if (off(YNG_PC_F)) { S.eF = S.sh.slice(); S.hF = S.sh.slice(); }
  if (off(YNG_PC_B)) { S.eB = S.sh.slice(); S.hB = S.sh.slice(); }
  if (off(YNG_PC_H)) {
    if (!view.yngNoHead || view.yngNoHead.base !== S.R) view.yngNoHead = { base: S.R, R: Object.assign({}, S.R, { hr: 0.01 }) };
    S.R = view.yngNoHead.R;
    S.head = S.neck.slice();
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('yong', {
    weight: 1.7, snap: 1.1, antic: 0.75, over: 0.3, follow: 0.55, lead: 'chest', arc: 0.35, squash: 0.35, hold: 0.45,
    blend: { 'idle>walk': 9, 'walk>idle': 9, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 5, 'land>idle': 8, 'run>brake': 4, 'idle>run': 6 },
    air: { rise: 'yngRise', apex: 'yngApex', fall: 'yngFall', apexV: 260 },
    loco: { sway: 2, bob: 3, brake: 'yngBrake', lean: 0.7 },
    idle: {
      breath: { amp: 0.8, period: 4.2 },
      shift: { amp: 3, period: 9 },
      alert: { dist: 240, lean: -2, pose: 'yngAlert' },
      fidgets: [{ anim: 'fid.yngDust', every: [300, 540] }, { anim: 'fid.yngSocket', every: [360, 640] }, { anim: 'fid.yngNeck', every: [420, 760] }],
    },
    react: { pop: 0.8, arms: 0.7, guard: 0.8, splat: 1.1 },
    moves: {
      L1: { antic: 0.3, snap: 1.4 },
      L2: { antic: 0.4, arc: 0.6 },
      H: { antic: 1, over: 0.5, hold: 0.7, weight: 2 },
      HF: { antic: 0.9, lead: 'chest', over: 0.45, follow: 0.8 },
      HU: { antic: 0.9, lead: 'hand', squash: 0.45 },
      HB: { antic: 0.6, lead: 'hip', hold: 0.7 },
      HD: { antic: 0.4, lead: 'hip', hold: 0.8 },
      K: { antic: 0.5, lead: 'foot', over: 0.4 },
      KD: { antic: 0.6, lead: 'foot', arc: 0.7 },
      KF: { antic: 0.7, lead: 'hip', over: 0.5 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.45 },
      KB: { antic: 0.6, lead: 'hip', arc: 0.8, over: 0.5 },
      LF: { antic: 0.5, follow: 0.8 },
      LB: { antic: 0.5, lead: 'hip', arc: 0.8 },
      SN: { antic: 1, lead: 'hand', hold: 0.6 },
      SU: { antic: 0.9, lead: 'hand', arc: 0.8 },
      SD: { antic: 0.9, lead: 'chest', squash: 0.4 },
      SF: { antic: 0.7, follow: 0.9, over: 0.5 },
      SB: { antic: 0.8, lead: 'foot', squash: 0.5, weight: 2 },
      JS: { antic: 0.6, arc: 0.8 },
      JSD: { antic: 0.6, lead: 'hand' },
      JHD: { antic: 0.7, squash: 0.5 },
      X: { antic: 1, squash: 0.5, weight: 2 },
      LC: { follow: 0.7, over: 0.45 },
      LCF: { follow: 0.8, lead: 'chest' },
      LCD: { follow: 0.8, lead: 'hip', weight: 1.4 },
      LCU: { follow: 0.7, lead: 'hand', hold: 0.6 },
      LCB: { follow: 0.9, lead: 'hip', arc: 0.7 },
      KC: { follow: 0.7, snap: 1.3, lead: 'foot' },
      KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
      KCD: { follow: 0.8, lead: 'foot', hold: 0.5 },
      KCU: { follow: 0.8, lead: 'foot', squash: 0.4 },
      KCB: { follow: 0.9, lead: 'hip', arc: 0.7 },
    },
    hooks: {
      skel(view, F, S, live) { yngViewPieces(view, F, S, live); },
      post(view, F, P) {
        // Moldar: segurando, as mãos amassam o barro (alternadas)
        if (F.st === 'attack' && F.mv === 'HD' && F.mf === 10) {
          const t = view.t * 0.32;
          P[PX['hF.1']] += Math.sin(t) * 7; P[PX['hB.1']] += Math.sin(t + Math.PI) * 7;
          P[PX['hF.0']] += Math.cos(t) * 4; P[PX['hB.0']] -= Math.cos(t) * 4;
        }
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.rattle !== undefined) ex.rattle = Math.min(1.5, ex.rattle + 0.5 + dmg / 80);
      },
    },
  });
}
