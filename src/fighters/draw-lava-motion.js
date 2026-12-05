// Punhos de Lava: perfil de movimento do motor 4.5.
// PESO-PESADO DE SUMÔ: o tronco vai junto com o soco (lead 'chest'), pesado (weight 1,7), estala pouco (snap 0,9),
// antecipa muito (antic 0,85) e segura a pose (hold 0,6). Amassa pouco: dobra, não voa.
// Ganchos:
//  - pre: a BASE DE SUMÔ é da vista (afunda o quadril 3 e deita o tronco; os punhos descem: a caixa de pé não muda). O
//    peso da crosta puxa: cada camada do braço desce aquele punho 4,5 e cada camada dos dois deita o tronco mais 2°, então
//    com [3, 3] os punhos ficam uns 15 u abaixo de [1, 1] (o rival lê a crosta pela altura dos punhos). Em brasa o punho
//    sobe, solto, balançando, e o tronco se ergue. A cabeça fica de frente (não cai com o tronco). O PASSO QUE AFUNDA: a
//    cada pé que planta, o quadril cede 3 por 2 quadros. Os punhos vão atrasados no andar.
//  - plantio: o pé no ar não salta quando o plantio troca a base estreita do andar pela larga do parado (o destino do passo
//    pula até 34 u num quadro): o passo segue para o destino velho, pousa ali, e o plantio dá outro passo se precisar.
//  - react: apanhou — o aparelho já chacoalha as placas e solta a lasca ou o respingo; o saiote sopra.
'use strict';

const BRS_M45_BASE = new Set(['idle', 'walk', 'block', 'land']);
const BRS_M45_FUNDO = 3, BRS_M45_DEITA = 10, BRS_M45_DEITA_N = 3, BRS_M45_AFUNDA = 3, BRS_M45_AFUNDA_T = 2;
// punhos (pose, relativos ao ombro): quanto cada camada do braço desce o punho; quanto sobe em brasa; e o ponto de
// partida, alto o bastante para o braço ter folga até 3 camadas (a frente esticaria em 57,7, a de trás em 64)
const BRS_M45_DESCE = 4, BRS_M45_BRASA = 6, BRS_M45_PUNHO = [-4.5, -5];
// o pé no ar: o destino do passo anda no máximo isto por quadro (andando, ele anda uns 2,4)
const BRS_M45_PE_SALTO = 6;
// o pé plantado longe do quadril (a base larga ao sair andando): o tronco desce até isto, aos poucos, para a perna alcançar
const BRS_M45_PE_DESCE = 12, BRS_M45_PE_DESCE_Q = 3, BRS_M45_PE_SOBE_Q = 1.5;
const BRS_M45_TRONCO = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB'];

function brsMotionPre(view, F, tgt) {
  // nada disto entra num golpe (os ativos são a pose exata das hitboxes) nem na cinemática
  if (F.st === 'attack' || F.st === 'cine') return;
  if (!view.brsM) view.brsM = { base: 0, c: [1, 1], q: [0, 0], sw: [false, false], afunda: 0 };
  const m = view.brsM, cr = F.brsCr || [1, 1];
  if (view.m45Live) {
    m.base += ((BRS_M45_BASE.has(F.st) && F.y >= -1 ? 1 : 0) - m.base) * 0.12;
    for (let i = 0; i < 2; i++) { m.c[i] += (cr[i] - m.c[i]) * 0.12; m.q[i] += ((cr[i] ? 0 : 1) - m.q[i]) * 0.08; }
    // o passo que afunda: o pé que acabou de plantar cede o quadril por 2 quadros
    const pl = view.planter;
    if (pl && pl.on && F.st === 'walk') {
      for (let i = 0; i < 2; i++) { const sw = !!pl.feet[i].sw; if (m.sw[i] && !sw) m.afunda = BRS_M45_AFUNDA_T; m.sw[i] = sw; }
    }
    if (m.afunda > 0) m.afunda--;
  }
  if (m.base > 0.01) {
    const k = m.base, t = view.t || 0, deita = (BRS_M45_DEITA + BRS_M45_DEITA_N * (m.c[0] + m.c[1])) * k;
    tgt[PX['hip.1']] += BRS_M45_FUNDO * k; tgt[PX.ln] += deita; tgt[PX.hd] -= deita + 8 * k;
    tgt[PX['fF.0']] += 6 * k; tgt[PX['fB.0']] -= 4 * k;
    // os punhos: cada um desce com a crosta do seu braço; em brasa sobe e solta
    tgt[PX['hF.1']] += (BRS_M45_PUNHO[0] + BRS_M45_DESCE * m.c[0] - BRS_M45_BRASA * m.q[0]) * k;
    tgt[PX['hB.1']] += (BRS_M45_PUNHO[1] + BRS_M45_DESCE * m.c[1] - BRS_M45_BRASA * m.q[1]) * k;
    tgt[PX['hF.0']] -= 4 * k;
    if (m.q[0] > 0.05) { tgt[PX['hF.0']] += Math.sin(t * 0.09) * 3 * m.q[0]; tgt[PX['hF.1']] += Math.cos(t * 0.11) * 2 * m.q[0]; }
    if (m.q[1] > 0.05) tgt[PX['hB.0']] += Math.sin(t * 0.09 + 1.6) * 3 * m.q[1];
  }
  if (m.afunda > 0) tgt[PX['hip.1']] += BRS_M45_AFUNDA;
  // andando, os punhos vão atrasados (o peso deles)
  if (F.st === 'walk') {
    const d = (F.vx || 0) * F.face >= 0 ? 1 : -1;
    tgt[PX['hF.0']] -= 5 * d; tgt[PX['hB.0']] -= 5 * d;
  }
}

// o pé no ar segue para o destino que tinha (o destino só anda BRS_M45_PE_SALTO por quadro) e pousa ali; o plantio
// passa a contar dali e, se o pé ficou longe da base nova, dá outro passo. Corrige o ALVO que o plantio entrega ao corpo
// (o corpo físico persegue o alvo: corrigir só o desenho deixava o pé plantado balançando 7 u), com o joelho de novo por
// dois ossos, dobrando para a frente do corpo como no plantio
function brsPesFix(view, pl, F, T, R) {
  const st = view.brsPe || (view.brsPe = [{ sw: null, to: 0 }, { sw: null, to: 0 }]);
  if (!pl.on || F.y < -1 || F.st === 'cine') { st[0].sw = st[1].sw = null; view.brsDesce = 0; return; }
  const side = -(Math.sign(F.face) || 1), L = (R.th + R.sh) * 0.995;
  // o pé plantado além do alcance da perna: o tronco inteiro desce o que falta (até BRS_M45_PE_DESCE), em vez de o pé
  // sair do chão; desce depressa e volta devagar
  let need = 0;
  for (let i = 0; i < 2; i++) {
    const ft = pl.feet[i];
    if (ft.sw || !Number.isFinite(ft.x)) continue;
    const dx = Math.abs(ft.x - T.hip[0]), alto = -T.hip[1], cabe = dx < L ? Math.sqrt(L * L - dx * dx) : 0;
    need = Math.max(need, alto - cabe);
  }
  const d0 = view.brsDesce || 0;
  view.brsDesce = clamp(need, Math.max(0, d0 - BRS_M45_PE_SOBE_Q), Math.min(BRS_M45_PE_DESCE, d0 + BRS_M45_PE_DESCE_Q));
  if (view.brsDesce > 0.01) for (const j of BRS_M45_TRONCO) if (T[j]) T[j] = [T[j][0], T[j][1] + view.brsDesce];
  for (let i = 0; i < 2; i++) {
    const ft = pl.feet[i], s = st[i], f = i ? 'fB' : 'fF', kn = i ? 'kB' : 'kF', sw = ft.sw;
    let x = null, y = 0;
    if (sw) {
      s.to = s.sw === sw ? s.to + clamp(sw.to - s.to, -BRS_M45_PE_SALTO, BRS_M45_PE_SALTO) : sw.to;
      if (Math.abs(s.to - sw.to) > 0.5) { x = lerp(sw.from, s.to, Ease.sine(sw.u)); y = T[f][1]; }
    } else if (s.sw && Math.abs(ft.x - s.to) > 0.5) {
      // pousou com o destino ainda longe do que o desenho trazia: planta onde o pé ia
      ft.x = s.to; x = s.to;
    }
    s.sw = sw;
    if (x === null && view.brsDesce > 0.01) { x = T[f][0]; y = T[f][1]; }
    if (x === null || !Number.isFinite(x)) continue;
    const qx = T.hip[0], qy = T.hip[1];
    let r = ik(qx, qy, x, y, R.th, R.sh, 1);
    const c = (x - qx) * (r[1] - qy) - (y - qy) * (r[0] - qx);
    if ((c >= 0 ? 1 : -1) !== side) r = ik(qx, qy, x, y, R.th, R.sh, -1);
    T[kn] = [r[0], r[1]]; T[f] = [r[2], r[3]];
  }
}
// o plantio é do motor: a correção entra logo depois dele, só neste lutador (a vista é dele)
function brsPesLiga(view) {
  const pl = view.planter;
  if (!pl || pl.brsPes || typeof pl.update !== 'function') return;
  const up = pl.update;
  pl.update = function (F, T, body, R) { up.call(this, F, T, body, R); brsPesFix(view, this, F, T, R); };
  pl.brsPes = true;
}

if (typeof defineMotion === 'function') {
  defineMotion('lava', {
    weight: 1.7, snap: 0.9, antic: 0.85, over: 0.2, follow: 0.75, lead: 'chest', arc: 0.55, squash: 0.3, hold: 0.6,
    blend: { 'idle>walk': 10, 'walk>idle': 9, 'attack>idle': 14, '*>hitstun': 2.5, 'air>land': 5, 'idle>run': 7 },
    air: { rise: 'brsRise', apex: 'brsApex', fall: 'brsFall', apexV: 220 },
    loco: { sway: 7, bob: 5, lean: 1.4, brake: 'brsBrake' },
    idle: {
      breath: { amp: 1.6, period: 4.4 },
      shift: { amp: 7, period: 9 },
      alert: { dist: 230, lean: -4, pose: 'brsAlert' },
      fidgets: [{ anim: 'fid.brsKnock', every: [300, 520] }, { anim: 'fid.brsRoll', every: [420, 700] }, { anim: 'fid.brsThumb', every: [360, 620] }],
    },
    react: { pop: 0.7, arms: 0.6, guard: 1.2, splat: 1.2 },
    moves: {
      L1: { antic: 0.3, snap: 1.4, lead: 'hand' },
      L2: { antic: 0.5, lead: 'chest' },
      H: { antic: 1, over: 0.45, hold: 0.8, squash: 0.5 },
      HF: { antic: 0.9, lead: 'head', follow: 1 },
      HD: { antic: 1, weight: 2, squash: 0.7 },
      KD: { antic: 1, weight: 2, squash: 0.7 },
      SD: { hold: 1, follow: 0.3 },
      SB: { antic: 0.4, snap: 1.8, over: 0.3 },
      JSD: { weight: 2, squash: 0.8 },
      HU: { antic: 0.9, squash: 0.5 },
      SU: { antic: 0.7, squash: 0.6 },
      // chutes e joelhos: o pé conduz
      K: { lead: 'foot', arc: 0.5 }, KF: { lead: 'foot', arc: 0.5 }, KU: { lead: 'foot', squash: 0.5 }, KB: { lead: 'foot', arc: 0.8 },
      K2: { lead: 'foot' }, KF2: { lead: 'foot' }, KD2: { lead: 'foot', arc: 0.8 }, KU2: { lead: 'foot' }, KB2: { lead: 'foot', arc: 0.8 },
      // combos fluidos: a Pedreira estala plantada; o Trator e o Bate-Estaca vão com o corpo inteiro
      LC: { snap: 1.3, follow: 0.5, antic: 0.3 }, LCF: { snap: 1.4, lead: 'hand' }, LCD: { weight: 1.9, hold: 0.7 },
      LCU: { hold: 0.7 }, LCB: { arc: 0.9, lead: 'hip' }, KC: { weight: 2, squash: 0.6 }, KCF: { lead: 'chest', follow: 1 },
      KCD: { weight: 2, squash: 0.7 }, KCU: { squash: 0.6 }, KCB: { arc: 0.9, lead: 'hip', hold: 1 },
      X: { antic: 1, snap: 1.2, follow: 1 },
    },
    hooks: {
      pre(view, F, tgt) { brsPesLiga(view); brsMotionPre(view, F, tgt); },
      // apanhou: o saiote sopra (as placas e o resto são do aparelho)
      react(view, e, dmg) {
        for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, (e.dir || 1) * dmg * 4, -dmg * 2);
      },
    },
  });
}
