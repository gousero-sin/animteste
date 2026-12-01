// Lança da Tempestade: perfil de movimento do motor 4.5.
// A PONTA CONDUZ (lead 'hand'): o corpo vai atrás dela (follow 0,75). A estocada é RETA (arc 0,25); só os golpes de
// haste e os chutes têm arco. Pesado (weight 1,15), estala (snap 1,5) e segura a pose no fim (hold 0,5).
// Ganchos:
//  - pre: fora da locomoção a mistura do 4.0 deixa de valer "correndo" (sem a volta da lança depois da freada) e, na
//    corrida, a lança vai para trás depressa; a GUARDA BAIXA E LONGA é da vista (afunda o quadril 6 e deita o tronco 4°:
//    a caixa de pé não muda); o PASSO DESLIZADO segura a ponta no ar enquanto o corpo anda atrás dela (a haste corre
//    pela mão da frente); o ângulo da lança dos gestos soltos (canal de giro, que a camada aditiva não soma); o tremor
//    de 1 u na mão em Ponta Viva.
//  - skel: no passo deslizado a sola não sai do chão (o pé que avança desliza rente) e os pés nunca se cruzam; na
//    corrida e na freada a ponta raspa o piso (a pose mira abaixo dele; a ponta fica no chão e a haste encurta na vista).
//  - react: apanhou — tranco na borla, na fita e no lenço. A curva da haste é do aparelho (draw-storm-rig.js).
'use strict';

const LNC_M45_LOCO = new Set(['idle', 'walk', 'run']), LNC_M45_CORRE = 0.3;
const LNC_M45_FUNDO = 6, LNC_M45_DEITA = 4, LNC_M45_PONTA = 20, LNC_M45_SOLA = 0.12, LNC_M45_RASPA = -3;
// o arrasto: o bastão físico fica à frente e baixo (sa 30, a ponta acima do piso) e a vista desenha a volta até atrás.
// ARR_SOBE: quanto a volta anda por quadro ao começar a correr (completa em 6); ARR_SOLTA: a volta de retorno quando
// ele sai da corrida para outra coisa; ARR_FREIO: quadros da freada em que a ponta volta riscando o chão
const LNC_M45_SA_CORRE = 30, LNC_M45_SG_CORRE = 40, LNC_M45_ARR_SOBE = 0.17, LNC_M45_ARR_SOLTA = 0.34, LNC_M45_ARR_FREIO = 8;
const LNC_M45_ARRASTO = new Set(['run', 'brake']);

function lncMotionPre(view, F, tgt) {
  // a mistura de parado/andar/correr do 4.0 só anda na locomoção: depois da freada (ou de um golpe, um pulo ou um
  // tranco saídos da corrida) ela ainda vale "correndo", e o parado seguinte levaria a lança de volta por cima do ombro,
  // numa volta inteira. Fora da locomoção ele já não corre
  const W = view.mixer && view.mixer.locoW;
  if (W && W[2] > 0 && !LNC_M45_LOCO.has(F.anim)) { W[0] += W[2]; W[2] = 0; }
  // correndo, a lança vai para trás depressa (90% em 7 quadros), rente ao chão, e a ponta arrasta desde o primeiro passo
  if (W && F.anim === 'run' && view.m45Live && Math.abs(F.vx || 0) > 500) {
    const resto = W[0] + W[1], d = (1 - W[2]) * LNC_M45_CORRE, k = resto > 1e-3 ? Math.max(0, 1 - d / resto) : 0;
    W[0] *= k; W[1] *= k; W[2] += d;
  }
  // o arrasto: o corpo físico (v2/body) prende as pontas do bastão no piso, e girar a lança "por dentro do chão" o fazia
  // levantar a mão por cima da cabeça. Na corrida e na freada o alvo mantém a lança à frente e baixa; a volta até atrás
  // é da vista (lncArrasto, no skel), por um avanço u de 0 (à frente) a 1 (arrastando atrás)
  lncArrastoPasso(view, F);
  if (LNC_M45_ARRASTO.has(F.anim)) {
    tgt[PX.sa] = LNC_M45_SA_CORRE;
    // a mão fica perto do conto: a ponta varre um arco largo e rasteiro, e o resto da haste não sobe atrás da cabeça
    tgt[PX.sg] = Math.min(tgt[PX.sg], LNC_M45_SG_CORRE);
  }
  // nada disto entra num golpe (os ativos são a pose exata das hitboxes) nem na cinemática
  if (F.st === 'attack' || F.st === 'cine') return;
  if (!view.lncM) view.lncM = { baixa: 0, viva: 0, tmp: new Float32Array(NP) };
  const m = view.lncM, C = view.C, base = F.st === 'idle' || F.st === 'walk' ? 1 : 0;
  if (view.m45Live) {
    m.baixa += (base - m.baixa) * 0.14;
    m.viva += ((F.lncViva ? 1 : 0) - m.viva) * 0.1;
  }
  if (m.baixa > 0.01) {
    const k = m.baixa;
    tgt[PX['hip.1']] += LNC_M45_FUNDO * k; tgt[PX.ln] += LNC_M45_DEITA * k; tgt[PX.hd] -= 3 * k;
    tgt[PX['fF.0']] += 8 * k; tgt[PX['fB.0']] -= 6 * k; tgt[PX['hip.0']] -= 3 * k;
  }
  // passo deslizado: a ponta fica quase parada no ar e alcança o corpo de uma vez (a haste corre pela mão da frente)
  if (F.st === 'walk') {
    const u = (view.m45Gait || 0) % 1, saw = u < 0.8 ? u / 0.8 : 1 - (u - 0.8) / 0.2, dir = (F.vx || 0) * F.face >= 0 ? 1 : -1;
    const k = (saw - 0.5) * 2 * clamp(Math.abs(F.vx || 0) / 200, 0, 1) * dir;
    tgt[PX.sg] += k * LNC_M45_PONTA; tgt[PX.sb] += k * LNC_M45_PONTA; tgt[PX['hF.0']] -= k * 7;
  }
  // gestos soltos: o ângulo da lança é canal de giro e a camada aditiva não o soma — entra aqui, pelo caminho curto
  const idle = view.m45Idle;
  if (idle && idle.fid && idle.fidW > 0) {
    sampleAnim(idle.fid.A, idle.fidT, m.tmp);
    tgt[PX.sa] += wrap180(m.tmp[PX.sa] - C.seed[PX.sa]) * idle.fidW;
  }
  // Ponta Viva: a lança zumbe na mão
  if (m.viva > 0.05) {
    const t = view.t || 0;
    tgt[PX['hF.0']] += Math.sin(t * 1.9) * m.viva; tgt[PX['hF.1']] += Math.cos(t * 2.3) * m.viva; tgt[PX.sa] += Math.sin(t * 2.7) * 0.5 * m.viva;
  }
}

// o avanço da volta (u): sobe correndo no chão, desce na freada (a ponta volta riscando o chão em 8 quadros) e, se ele
// sai da corrida para um pulo ou um golpe, volta depressa para a lança do corpo
function lncArrastoPasso(view, F) {
  if (!view.m45Live) return;
  const u = view.lncArr || 0;
  let alvo = 0, passo = LNC_M45_ARR_SOLTA;
  if (F.anim === 'run' && F.y >= -1) { alvo = 1; passo = LNC_M45_ARR_SOBE; }
  else if (F.anim === 'brake') { view.lncArr = Math.min(u, Math.max(0, 1 - (F.af + 1) / LNC_M45_ARR_FREIO)); return; }
  view.lncArr = alvo > u ? Math.min(alvo, u + passo) : Math.max(alvo, u - passo);
}
// a ponta arrastando: a lança não gira no plano da tela (a ponta teria de passar por dentro do chão ou por cima da
// cabeça): gira rente ao piso em volta dele. Na vista a ponta desce ao chão, corre o piso da frente para trás enquanto a
// haste encurta (aponta para quem olha) e volta a crescer atrás; no meio da volta a mão corre a haste até o conto (uma
// mão só, no conto) e o pedaço de trás encolhe junto. Só apresentação: corrida e freada não têm caixa de acerto
function lncArrasto(view, F, S) {
  const u = view.lncArr || 0, h = S.hF, t = S.tip, b = S.butt;
  if (u < 0.005 || !h || !t || !b || h[1] >= LNC_M45_RASPA) return;
  const L = Math.hypot(t[0] - h[0], t[1] - h[1]), Lb = Math.hypot(b[0] - h[0], b[1] - h[1]);
  if (L < 1) return;
  const f = Math.sign(F.face) || 1, dy = LNC_M45_RASPA - h[1], R = Math.sqrt(Math.max(1, L * L - dy * dy));
  // a ponta chega ao piso no primeiro terço e corre o chão até R atrás da mão
  const e = u * u * (3 - 2 * u), dx = clamp(lerp(t[0] - h[0], -f * R, e), -R, R), ty = lerp(Math.min(t[1], LNC_M45_RASPA), LNC_M45_RASPA, Math.min(1, u * 3));
  const k = Lb / L * clamp(Math.abs(dx) / R, 0, 1);
  S.tip = [h[0] + dx, ty];
  S.butt = [h[0] - dx * k, h[1] - (ty - h[1]) * k];
}

// passo deslizado: a sola não sai do chão. O pé que o plantador levantaria vai rente ao piso; o joelho é refeito por IK
function lncMotionSkel(view, F, S) {
  lncArrasto(view, F, S);
  if (F.st !== 'walk' || F.y < -1 || !S.fF || !S.fB) return;
  const R = S.R, lado = -(Math.sign(F.face) || 1);
  for (const [f, k] of [['fF', 'kF'], ['fB', 'kB']]) {
    const p = S[f];
    if (p[1] > -1.5) continue;
    p[1] *= LNC_M45_SOLA;
    let r = ik(S.hip[0], S.hip[1], p[0], p[1], R.th, R.sh, 1);
    const c = (p[0] - S.hip[0]) * (r[1] - S.hip[1]) - (p[1] - S.hip[1]) * (r[0] - S.hip[0]);
    if ((c >= 0 ? 1 : -1) !== lado) r = ik(S.hip[0], S.hip[1], p[0], p[1], R.th, R.sh, -1);
    S[k][0] = r[0]; S[k][1] = r[1];
  }
  // os pés nunca se cruzam: o de trás fica sempre atrás do da frente
  const fs = Math.sign(F.face) || 1;
  if ((S.fF[0] - S.fB[0]) * fs < 14) S.fB[0] = S.fF[0] - fs * 14;
}

if (typeof defineMotion === 'function') {
  defineMotion('storm', {
    weight: 1.15, snap: 1.5, antic: 0.6, over: 0.4, follow: 0.75, lead: 'hand', arc: 0.25, squash: 0.3, hold: 0.5,
    blend: { 'idle>walk': 6, 'walk>idle': 8, 'idle>run': 5, 'dash>run': 4, 'walk>run': 5, 'attack>idle': 11, '*>hitstun': 1.5, 'air>land': 3 },
    air: { rise: 'lncSobe', apex: 'lncApice', fall: 'lncCai', apexV: 250 },
    loco: { sway: 2, bob: 1, lean: 0.4 },
    idle: {
      breath: { amp: 1.0, period: 3.6 },
      shift: { amp: 4, period: 6.5 },
      alert: { dist: 260, lean: -5, pose: 'lncAlerta' },
      fidgets: [{ anim: 'fid.lncConto', every: [300, 520] }, { anim: 'fid.lncBorla', every: [380, 640] }, { anim: 'fid.lncGiro', every: [420, 700] }, { anim: 'fid.lncCeu', every: [520, 860] }],
    },
    react: { pop: 1.1, arms: 0.9, guard: 1.2, splat: 1 },
    moves: {
      // estocadas: quase sem preparo, a ponta chega antes do corpo
      L1: { antic: 0.2, snap: 1.8 },
      LF: { antic: 0.3, snap: 1.8, follow: 0.9 },
      LD: { antic: 0.3, snap: 1.7 },
      LU: { antic: 0.4, snap: 1.6 },
      LF2: { antic: 0.3, snap: 1.8 }, LD2: { antic: 0.3, snap: 1.7 }, LU2: { antic: 0.6, squash: 0.6 },
      // a linha inteira do corpo: o pé de trás empurra
      HF: { antic: 0.9, lead: 'foot', follow: 1 },
      SF: { antic: 1, snap: 2, over: 0.2 },
      SB: { antic: 0.4, snap: 1.8, over: 0.3 },
      // o malho e a estaca: peso, arco e a pose segurada
      H: { antic: 1, weight: 1.4, arc: 0.9, hold: 0.7 },
      HD: { antic: 1, weight: 1.3, arc: 0.6, hold: 0.7 },
      HU: { antic: 0.8, squash: 0.5, hold: 0.6 },
      SD: { antic: 0.5, hold: 0.9 },
      JS: { antic: 0.4, hold: 0.9 },
      SU: { antic: 0.7, squash: 0.6, follow: 0.9 },
      // golpes de haste: arco cheio, o quadril puxa
      L2: { arc: 1, lead: 'hip', over: 0.5 },
      LB: { arc: 0.8, lead: 'hip' }, LB2: { arc: 0.8, lead: 'hip' },
      SN: { arc: 1, follow: 0.9 },
      HB: { arc: 1, lead: 'hip' },
      KD: { arc: 1, lead: 'hip' }, KD2: { arc: 1, lead: 'hip' },
      // chutes: o pé conduz
      K: { lead: 'foot', arc: 0.7 }, K2: { lead: 'foot', arc: 0.7 }, KF: { lead: 'foot', arc: 0.7, over: 0.5 }, KF2: { lead: 'foot', arc: 0.7 },
      KU: { lead: 'foot', arc: 0.7, squash: 0.5 }, KU2: { lead: 'foot', arc: 0.7 }, KB: { lead: 'foot', arc: 0.7, over: 0.5 }, KB2: { lead: 'foot', arc: 0.7 },
      JK: { lead: 'foot', arc: 0.7 }, JKD: { lead: 'foot', arc: 0.7 },
      // combos fluidos
      LC: { snap: 1.9, follow: 0.5, antic: 0.2 }, LCF: { snap: 1.8, follow: 0.6, lead: 'hand' }, LCD: { weight: 1.3, hold: 0.6 },
      LCU: { hold: 0.7, lead: 'hand' }, LCB: { arc: 0.9, lead: 'hip', follow: 0.9 },
      KC: { lead: 'foot', arc: 0.8, squash: 0.5 }, KCF: { lead: 'foot', arc: 0.8, squash: 0.6 }, KCD: { lead: 'foot', arc: 0.7, hold: 0.7 },
      KCU: { lead: 'foot', arc: 0.7 }, KCB: { arc: 0.9, lead: 'hip', hold: 1 },
      X: { antic: 1, snap: 2, over: 0.2, follow: 1 },
    },
    hooks: {
      pre(view, F, tgt) { lncMotionPre(view, F, tgt); },
      skel(view, F, S) { lncMotionSkel(view, F, S); },
      // apanhou: a borla e a fita já levam o tranco pelo aparelho; o lenço e o saiote sopram mais
      react(view, e, dmg) {
        for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, (e.dir || 1) * dmg * 5, -dmg * 2.5);
        const ex = view.extra;
        if (ex && ex.lnc) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
      },
    },
  });
}
