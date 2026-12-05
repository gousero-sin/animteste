// Ninja da Sombra: perfil de movimento do motor 4.5.
// O CORPO É O QUE MENOS SE MEXE DO ELENCO E A SOMBRA É QUEM SE MEXE POR ELE. Leve (weight 0,6), seco (snap 1,9), quase
// sem preparo (antic 0,25), sem passar do ponto (over 0,1), e fica na pose depois do golpe (hold 0,6). A cabeça conduz
// (lead 'head'): o olhar chega antes da mão.
// Ganchos (nenhum troca pose: a pose achatada é da `anim` do golpe, o perfil é só apresentação):
//  - pre: o giro da kunai nos gestos soltos (canal de giro, que a camada aditiva não soma).
//  - post: no ar e fora dos ativos, a cabeça vira até 25° para a sombra lá embaixo.
//  - skel: na Queda Calada e no Cair na Sombra, o corpo estica no sentido da queda (teto de 14%).
//  - react: tranco no cachecol e no contorno da sombra.
'use strict';

const KGE_M45_OLHA = 25, KGE_M45_ESTICA = 0.14, KGE_M45_QUEDA = new Set(['JH', 'JSD']);

function kgeMotionPre(view, F, tgt) {
  if (F.st === 'attack' || F.st === 'cine') return;
  const idle = view.m45Idle, C = view.C;
  if (idle && idle.fid && idle.fidW > 0) {
    if (!view.kgeTmp) view.kgeTmp = new Float32Array(NP);
    sampleAnim(idle.fid.A, idle.fidT, view.kgeTmp);
    // a volta inteira da kunai: cada quadro vale o ângulo certo (360 é a mesma lâmina que 0)
    tgt[PX.swa] += wrap180(view.kgeTmp[PX.swa] - C.seed[PX.swa]) * idle.fidW;
  }
}
// freada e parado: o pé plantado que ficou fora do alcance da perna (a corrida o deixou lá na frente, e o rival segurou
// o corpo) puxa o quadril até ele, primeiro para o lado e depois para baixo, em vez de o pé arrastar no piso
const KGE_M45_PERNA = 82, KGE_M45_PUXA = 34, KGE_M45_QUADRIL_MIN = -30, KGE_M45_PLANTA = new Set(['idle', 'brake']);
function kgeMotionAlcance(view, F, tgt) {
  const pl = view.planter;
  if (!pl || !pl.on || !KGE_M45_PLANTA.has(F.st) || F.y < -1) return;
  const s = view.R.s, f = F.face >= 0 ? 1 : -1, hx = tgt[PX['hip.0']], hy = tgt[PX['hip.1']];
  const dxs = pl.feet.filter(ft => !ft.sw).map(ft => (ft.x - F.x) * f / s - hx);
  if (!dxs.length) return;
  const alc = Math.sqrt(Math.max(0, KGE_M45_PERNA * KGE_M45_PERNA - hy * hy));
  const fora = dxs.map(dx => Math.max(0, Math.abs(dx) - alc) * Math.sign(dx));
  const lados = new Set(fora.filter(v => v).map(Math.sign));
  if (!lados.size) return;
  let nx = hx;
  if (lados.size === 1) { const v = fora.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0); nx = hx + clamp(v, -KGE_M45_PUXA, KGE_M45_PUXA); }
  const pior = Math.max(...dxs.map(dx => Math.abs(dx + hx - nx)));
  const ny = pior < KGE_M45_PERNA ? Math.max(hy, -Math.sqrt(KGE_M45_PERNA * KGE_M45_PERNA - pior * pior)) : KGE_M45_QUADRIL_MIN;
  tgt[PX['hip.0']] = nx; tgt[PX['hip.1']] = Math.min(Math.max(ny, hy), KGE_M45_QUADRIL_MIN);
}
// corrida, dash e freada: os dois braços atrás (a mão da frente não sobe ao rosto na troca de pose e a kunai não aponta
// para a frente, que lia como bico); entra em 3 quadros no dash, que sai da guarda
const KGE_M45_BRACOS = new Set(['run', 'dash', 'brake']), KGE_M45_MAO_X = -8, KGE_M45_MAO_Y = 10;
function kgeMotionBracos(F, P) {
  if (F.st === 'attack' || F.st === 'cine' || !KGE_M45_BRACOS.has(F.anim)) return;
  const w = F.anim === 'dash' ? clamp(F.af / 3, 0, 1) : 1;
  for (const m of ['hF', 'hB']) {
    const ix = PX[m + '.0'], iy = PX[m + '.1'];
    P[ix] = lerp(P[ix], Math.min(P[ix], KGE_M45_MAO_X), w); P[iy] = lerp(P[iy], Math.max(P[iy], KGE_M45_MAO_Y), w);
  }
}
// no ar a cabeça procura a sombra (S lá no chão, à frente ou atrás dele)
function kgeMotionPost(view, F, P) {
  if (F.y >= -20 || F.st === 'cine') return;
  if (F.st === 'attack' && view.m45Active && view.m45Active(F)) return;
  const S = typeof kgePoint === 'function' ? kgePoint(F) : F.x + F.face * 125;
  const dx = (S - F.x) * (F.face >= 0 ? 1 : -1), h = Math.max(60, -F.y + 90);
  const ang = Math.atan2(h, Math.abs(dx) + 1) / DEG - 90;
  const k = clamp(-F.y / 120, 0, 1);
  P[PX.hd] += clamp((dx >= 0 ? -ang : ang) * 0.5, -KGE_M45_OLHA, KGE_M45_OLHA) * k;
}
// estica no sentido da queda (os mergulhos de cima). Antes: o corpo que pulou de lugar num quadro (o Cair na Sombra
// desaba no ponto, a até 200 u) apaga o histórico da vista, senão o rastro da kunai e os vultos ligam o ar ao chão num
// feixe (lia como laser)
const KGE_M45_SALTO = 90;
function kgeMotionSkel(view, F, S) {
  const h0 = view.hist && view.hist[0];
  if (h0 && h0.hip && Math.hypot(S.hip[0] - h0.hip[0], S.hip[1] - h0.hip[1]) > KGE_M45_SALTO) view.hist.length = 0;
  if (F.st !== 'attack' || !KGE_M45_QUEDA.has(F.mv) || F.y >= -2) return;
  const k = clamp((F.vy || 0) / 1500, 0, 1) * KGE_M45_ESTICA, hy = S.hip[1];
  if (k < 0.005) return;
  for (const j of ['neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB', 'swBase', 'swTip']) {
    const p = S[j];
    if (p) p[1] = hy + (p[1] - hy) * (1 + k);
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('ninja', {
    weight: 0.6, snap: 1.9, antic: 0.25, over: 0.1, follow: 0.45, lead: 'head', arc: 0.55, squash: 0.15, hold: 0.6,
    blend: { 'idle>walk': 5, 'walk>idle': 8, 'idle>run': 3, 'attack>idle': 11, '*>hitstun': 1.5, 'air>land': 2 },
    air: { rise: 'kgeRise', apex: 'kgeApex', fall: 'kgeFall', apexV: 280 },
    loco: { sway: 2, bob: 1.2, lean: 0.8, brake: 'kgeBrake' },
    idle: {
      breath: { amp: 0.5, period: 4.6 },
      shift: { amp: 2, period: 9 },
      alert: { dist: 250, lean: -5, pose: 'kgeAlert' },
      fidgets: [{ anim: 'fid.kgeGiro', every: [300, 520] }, { anim: 'fid.kgeSelo', every: [420, 700] }, { anim: 'fid.kgePano', every: [380, 640] }],
    },
    react: { pop: 1.3, arms: 0.9, guard: 0.8, splat: 0.7 },
    moves: {
      L1: { antic: 0.1, snap: 2.4, lead: 'hand' },
      L2: { antic: 0.15, snap: 2.2 },
      H: { antic: 0.8, hold: 0.8 },
      HF: { lead: 'head', follow: 0.9 },
      HU: { lead: 'foot' },
      SN: { antic: 0.6, hold: 0.9 },
      SF: { lead: 'head', follow: 1 },
      SD: { weight: 1.2, hold: 0.9 },
      SU: { snap: 2.2 },
      // de corpo: os pés conduzem os chutes; os combos seguram a pose no fim
      K: { lead: 'foot' }, KF: { lead: 'foot' }, KU: { lead: 'foot' }, KB: { lead: 'foot', arc: 0.8 }, KD: { lead: 'foot', arc: 0.8 },
      LC: { snap: 2.2, hold: 0.8 }, LCF: { lead: 'head', follow: 0.9 }, LCB: { hold: 0.8 }, KC: { lead: 'foot' }, KCU: { lead: 'foot', hold: 0.7 },
      X: { antic: 0.6, hold: 0.9 },
    },
    hooks: {
      pre(view, F, tgt) { kgeMotionPre(view, F, tgt); kgeMotionAlcance(view, F, tgt); },
      post(view, F, P) { kgeMotionBracos(F, P); kgeMotionPost(view, F, P); },
      skel(view, F, S) { kgeMotionSkel(view, F, S); },
      // apanhou: o cachecol e o contorno da sombra levam o tranco (o aparelho faz a conta)
      react(view, e, dmg) {
        for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, (e.dir || 1) * dmg * 4, -dmg * 2);
        const ex = view.extra;
        if (ex && ex.kge) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
      },
    },
  });
}
