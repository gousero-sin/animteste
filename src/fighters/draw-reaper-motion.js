// Ceifador de Sangue: perfil de movimento do motor 4.5.
// QUEM TEM PESO É A FOICE, NÃO ELE (lead 'hand', follow 0,9, arc 1): preparo grande, arco largo, a lâmina passa do alvo
// e leva o corpo meio passo antes de assentar; o manto e a ponta do capuz chegam por último.
// Ganchos:
//  - pre: o ângulo da foice dos gestos soltos (canal de giro, que a camada aditiva não soma); com o Gume alto ele murcha
//    (até ln +6 e hd +5 com 120) e a mão de trás treme 2 u; em EXANGUE apoia o peso no cabo (o conto desce ao chão).
//  - skel: ELE BOIA. Em idle, walk, run, brake e block o esqueleto desenhado sobe 9 u (mola de 6 quadros) e os pés pendem
//    de ponta (parado, andando e defendendo, juntos sob o quadril, dentro da saia: a barra do manto sem pés); em golpe, pouso, apanhando, caído e cinemática volta a zero em 3 quadros (ele pisa para cortar); nos
//    quadros ativos é sempre zero. Teto de 10 u. Andando, desliza: as pernas quase não trocam.
//  - post: fora dos ativos, a mola da cabeça da lâmina torce o `aux` um pouco (a lâmina balança de fio depois do golpe).
//  - react: o pano e as cordas levam o tranco (o leque de gotas do sangue derramado é do efeito cefDerrama).
'use strict';

const CEF_M45_BOIA = 9, CEF_M45_TETO = 10, CEF_M45_SOBE = 1 - Math.pow(0.1, 1 / 6), CEF_M45_DESCE = 1 - Math.pow(0.05, 1 / 3);
const CEF_M45_BOIA_ST = new Set(['idle', 'walk', 'run', 'brake', 'block']);
const CEF_M45_PASSO = 0.25;              // quanto do passo do andar sobra (as pernas quase não trocam)

function cefMotionPre(view, F, tgt) {
  if (!view.cefM) view.cefM = { boia: 0, murcha: 0, exangue: 0, tmp: new Float32Array(NP) };
  const m = view.cefM, C = view.C;
  // gestos soltos: o ângulo da foice entra aqui, pelo caminho curto
  const idle = view.m45Idle;
  if (idle && idle.fid && idle.fidW > 0 && F.st !== 'attack' && F.st !== 'cine') {
    sampleAnim(idle.fid.A, idle.fidT, m.tmp);
    tgt[PX.sa] += wrap180(m.tmp[PX.sa] - C.seed[PX.sa]) * idle.fidW;
  }
  if (F.st === 'attack' || F.st === 'cine') return;
  if (view.m45Live) {
    const g = F.cefGume === undefined ? 0 : F.cefGume;
    m.murcha += (clamp(g / 120, 0, 1) - m.murcha) * 0.06;
    m.exangue += ((F.hp !== undefined && F.hp < 200 && F.cefRound !== undefined ? 1 : 0) - m.exangue) * 0.08;
  }
  const base = F.st === 'idle' || F.st === 'walk' || F.st === 'block' ? 1 : 0;
  if (m.murcha > 0.01 && base) {
    tgt[PX.ln] += 6 * m.murcha; tgt[PX.hd] += 5 * m.murcha;
    const t = view.t || 0;
    tgt[PX['hB.0']] += Math.sin(t * 2.9) * 2 * m.murcha; tgt[PX['hB.1']] += Math.cos(t * 3.7) * 2 * m.murcha;
  }
  // EXANGUE: o peso no cabo (o conto desce até o chão) e a cabeça baixa
  if (m.exangue > 0.01 && F.st === 'idle') {
    tgt[PX.sg] += 26 * m.exangue; tgt[PX.ln] += 8 * m.exangue; tgt[PX.hd] += 8 * m.exangue; tgt[PX['hip.1']] += 4 * m.exangue;
  }
}

// o palmo de flutuação: o esqueleto inteiro sobe; os ativos e os golpes pisam
function cefMotionSkel(view, F, S) {
  const m = view.cefM || (view.cefM = { boia: 0, murcha: 0, exangue: 0, tmp: new Float32Array(NP) });
  const ativo = F.st === 'attack' && F.mv && typeof moveOf === 'function' && (() => { const mv = moveOf(F); return mv && F.mf >= mv.s && F.mf < mv.s + mv.a; })();
  const alvo = CEF_M45_BOIA_ST.has(F.st) && F.y >= -1 && F.cefRound !== undefined || (F.cefRound === undefined && F.st === 'idle') ? CEF_M45_BOIA : 0;
  if (view.m45Live) m.boia += (alvo - m.boia) * (alvo > m.boia ? CEF_M45_SOBE : CEF_M45_DESCE);
  if (ativo || F.st === 'cine') m.boia = 0;
  m.boia = clamp(m.boia, 0, CEF_M45_TETO);
  if (!Number.isFinite(m.boia)) m.boia = 0;
  // andando, desliza: o passo do plantador encolhe para perto da guarda e o joelho é refeito
  if (F.st === 'walk' && S.fF && S.fB) cefDesliza(view, F, S);
  if (m.boia < 0.05) return;
  const d = m.boia;
  for (const j of SKEL_JOINTS) if (S[j]) S[j] = [S[j][0], S[j][1] - d];
  // a barra do manto sem pés: boiando (parado, andando, defendendo), os pés se juntam sob o quadril e pendem de ponta,
  // dentro da saia. Só o desenho: a simulação e a caixa de pé continuam com a guarda aberta
  if (CEF_M45_JUNTA.has(F.st)) cefJuntaPes(view, F, S, clamp(d / CEF_M45_BOIA, 0, 1));
}
const CEF_M45_JUNTA = new Set(['idle', 'walk', 'block']);
// o contorno da saia no quadro anterior (coluna da frente descendo, a barra, a de trás subindo)
function cefContornoSaia(view) {
  const cl = (view.cloths || []).find(c => c.ready && c.cfg && c.cfg.cef === 'saia');
  if (!cl) return null;
  const P = (c, r) => [cl.x[cl.idx(c, r)], cl.y[cl.idx(c, r)]], poly = [];
  for (let r = 0; r < cl.rows; r++) poly.push(P(0, r));
  for (let c = 1; c < cl.cols; c++) poly.push(P(c, cl.rows - 1));
  for (let r = cl.rows - 2; r >= 0; r--) poly.push(P(cl.cols - 1, r));
  return poly;
}
function cefDentro(pt, poly) {
  let d = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) d = !d;
  }
  return d;
}
const CEF_M45_RECOLHE = 45;          // quanto o pé pode subir para ficar dentro da saia (a perna dobra)
function cefJuntaPes(view, F, S, k) {
  const R = S.R, f = Math.sign(F.face) || 1, piso = (F.y || 0) - (view.cefM ? view.cefM.boia : 0), t = view.t || 0;
  const saia = cefContornoSaia(view);
  // um balanço lento de quem boia (os pés não ficam parados como estacas)
  const bal = Math.sin(t * 0.06) * 2.5 * R.s;
  for (const [ft, kn, dx] of [['fF', 'kF', 4], ['fB', 'kB', -3]]) {
    const p = S[ft], alvo = [S.hip[0] + f * (dx * R.s + (ft === 'fF' ? bal : -bal)), piso];
    // a barra subiu (passo, vento): o pé recolhe dentro da saia, até um palmo e meio acima
    if (saia) for (let up = 0; up < CEF_M45_RECOLHE && !cefDentro(alvo, saia); up += 3) alvo[1] -= 3;
    const q = [lerp(p[0], alvo[0], k), lerp(p[1], alvo[1], k)];
    S[ft] = q;
    let r = ik(S.hip[0], S.hip[1], q[0], q[1], R.th, R.sh, 1);
    const c = (q[0] - S.hip[0]) * (r[1] - S.hip[1]) - (q[1] - S.hip[1]) * (r[0] - S.hip[0]);
    if ((c >= 0 ? 1 : -1) !== -f) r = ik(S.hip[0], S.hip[1], q[0], q[1], R.th, R.sh, -1);
    S[kn] = [r[0], r[1]];
  }
}
function cefDesliza(view, F, S) {
  const R = S.R, f = Math.sign(F.face) || 1, s = R.s, C = view.C, seed = C.seed;
  const base = { fF: [F.x + f * seed[PX['fF.0']] * s, F.y], fB: [F.x + f * seed[PX['fB.0']] * s, F.y] };
  for (const [ft, kn] of [['fF', 'kF'], ['fB', 'kB']]) {
    const p = S[ft], b = base[ft];
    const q = [lerp(b[0], p[0], CEF_M45_PASSO) + (S.hip[0] - F.x - f * seed[PX['hip.0']] * s) * (1 - CEF_M45_PASSO), lerp(b[1], p[1], CEF_M45_PASSO)];
    S[ft] = q;
    let r = ik(S.hip[0], S.hip[1], q[0], q[1], R.th, R.sh, 1);
    const lado = -f, c = (q[0] - S.hip[0]) * (r[1] - S.hip[1]) - (q[1] - S.hip[1]) * (r[0] - S.hip[0]);
    if ((c >= 0 ? 1 : -1) !== lado) r = ik(S.hip[0], S.hip[1], q[0], q[1], R.th, R.sh, -1);
    S[kn] = [r[0], r[1]];
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('reaper', {
    weight: 1.25, snap: 1.0, antic: 0.8, over: 0.55, follow: 0.9, lead: 'hand', arc: 1, squash: 0.2, hold: 0.25,
    blend: { 'idle>walk': 10, 'walk>idle': 12, 'attack>idle': 14, 'idle>attack': 3, '*>hitstun': 2, 'air>land': 5 },
    air: { rise: 'cefRise', apex: 'cefApex', fall: 'cefFall', apexV: 250 },
    loco: { sway: 2, bob: 4, lean: 0.5, brake: 'cefBrake' },
    idle: {
      breath: { amp: 1.0, period: 6 },
      shift: { amp: 2, period: 11 },
      alert: { dist: 240, lean: -3, pose: 'cefAlert' },
      fidgets: [{ anim: 'fid.cefAmolar', every: [320, 560] }, { anim: 'fid.cefProvar', every: [420, 700] }, { anim: 'fid.cefPescoco', every: [380, 640] }, { anim: 'fid.cefEspiga', every: [600, 900] }],
    },
    react: { pop: 0.9, arms: 1.2, guard: 1.1, splat: 1 },
    moves: {
      L1: { antic: 0.25, snap: 1.5, over: 0.2 },
      L2: { lead: 'hip', snap: 1.4 },
      H: { antic: 1, over: 0.6, weight: 1.5, hold: 0.5 },
      HF: { follow: 1, over: 0.6 },
      HU: { antic: 0.7, over: 0.5 }, HD: { antic: 1, over: 0.6, weight: 1.4, hold: 0.5 }, HB: { antic: 0.8, over: 0.5 },
      K: { lead: 'foot', over: 0.2, snap: 1.3 }, KF: { lead: 'foot', over: 0.2, snap: 1.3 }, KD: { lead: 'foot', over: 0.2, snap: 1.3 },
      KU: { lead: 'foot', over: 0.2, snap: 1.3 }, KB: { lead: 'foot', over: 0.2, snap: 1.3 }, K2: { lead: 'foot', over: 0.2, snap: 1.3 },
      KF2: { lead: 'foot', over: 0.2, snap: 1.3 }, KD2: { lead: 'foot', over: 0.2, snap: 1.3 }, KU2: { lead: 'foot', over: 0.2, snap: 1.3 }, KB2: { lead: 'foot', over: 0.2, snap: 1.3 },
      JK: { lead: 'foot', over: 0.2, snap: 1.3 }, JKD: { lead: 'foot', over: 0.2, snap: 1.3 },
      SD: { antic: 0.3, hold: 0.7 },
      SB: { antic: 0.9, hold: 0.7 },
      SF: { follow: 1 },
      SN: { antic: 0.9, over: 0.6 }, SU: { antic: 0.4, squash: 0.4 }, JS: { antic: 0.6 }, JSD: { follow: 1 },
      LF: { antic: 0.4, follow: 1 }, LF2: { antic: 0.4, follow: 1 }, LD: { antic: 0.4 }, LD2: { antic: 0.4 }, LU: { antic: 0.5 }, LB: { antic: 0.5, lead: 'hip' },
      LC: { snap: 1.6, antic: 0.2 }, LCF: { follow: 1, lead: 'hand' }, LCD: { weight: 1.3, hold: 0.6 }, LCU: { hold: 0.6 }, LCB: { lead: 'hip', follow: 1 },
      KC: { lead: 'foot', snap: 1.4 }, KCF: { lead: 'foot', follow: 1 }, KCD: { lead: 'foot', hold: 0.6 }, KCU: { hold: 0.8 }, KCB: { lead: 'hip', follow: 1 },
      X: { antic: 1, over: 0.6, follow: 1 },
    },
    hooks: {
      pre(view, F, tgt) { cefMotionPre(view, F, tgt); },
      skel(view, F, S) { cefMotionSkel(view, F, S); },
      // fora dos ativos, a cabeça da lâmina balança de fio (a mola do aparelho torce o aux)
      post(view, F, P) {
        const ex = view.extra;
        if (!ex || !ex.cef || cefAtivo(F) || F.st === 'cine') return;
        const a = P[PX.aux];
        if (a > -0.01 && a < 1.01) P[PX.aux] = clamp(a + (a < 0.5 ? 1 : -1) * Math.abs(ex.mola.x[0]) * 0.22, 0, 1);
      },
      react(view, e, dmg) {
        for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, (e.dir || 1) * dmg * 6, -dmg * 2.5);
      },
    },
  });
}
