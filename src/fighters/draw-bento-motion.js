// Bento: perfil de movimento (motor 4.5, herdado pelo 5.0) e a PEGADA DESENHADA. Velho barqueiro enxuto (weight 1,06):
// o golpe sai do quadril e do ombro de quem puxa água (lead 'hip'), com arco largo no remo e pouco amassar; o pano do
// casaco, a aba do chapéu e as cabaças seguem atrasados. Parado, ele balança como quem fica de pé num barco.
// Ganchos próprios:
//  - pre: a pegada. Todas as poses de base são escritas em Pá; as versões de Cabo dos golpes já vêm invertidas da
//    simulação (bento-extra.js) e as remadas e o SD trazem a passagem das mãos na própria animação (bntFlip). Aqui a
//    vista inverte o ALVO (antes da mistura) da pegada em que a pose foi escrita para a pegada desenhada, que anda em
//    rampa: as mãos deslizam pelo cabo e o remo gira por cima em vez de saltar de mão. Nos quadros ativos a pegada
//    desenhada é a da versão em curso (a ponta desenhada é a da caixa). Supremo, entrada e vitória voltam a Pá.
//  - react: o golpe recebido sacode a aba do chapéu, o casaco e as cabaças (draw-bento-rig.js).
'use strict';

const BNT_V_RAMP = 1 / 9;          // a passagem das mãos fora de golpe (reação, guarda, andar): 9 quadros
const BNT_V_RAMP_ATK = 1 / 5;      // num golpe que começou com a passagem pela metade: termina antes do primeiro ativo
const BNT_V_PA_ANIMS = new Set(['intro', 'victory', 'timeLose']);

// a pegada em que o alvo desta animação foi escrito (−1: a própria animação faz a passagem e manda no desenho)
function bntVAuthored(F) {
  if (F.st === 'attack' && F.mv) {
    const mv = moveOf(F);
    if (mv && mv.bntFlip) return -1;
    return mv && mv.bntGrip ? 1 : 0;
  }
  return 0;
}
// a pegada que o desenho quer agora
function bntVWanted(F) {
  if (F.st === 'cine' || BNT_V_PA_ANIMS.has(F.anim)) return 0;
  if (F.st === 'attack' && F.mv) {
    const mv = moveOf(F);
    if (mv && mv.id === 'X') return 0;
    if (mv) return mv.bntGrip ? 1 : 0;
  }
  return typeof bntTipOf === 'function' ? bntTipOf(F) : 0;
}
// a fração da passagem que a animação de uma remada (ou do SD) está desenhando neste quadro
function bntVFlipAt(mv, mf) {
  const g = mv.bntGrip ? 1 : 0, [a, b] = mv.bntFlip;
  if (mf <= a) return g;
  if (mf >= b) return 1 - g;
  const u = (mf - a) / (b - a);
  return g ? 1 - u : u;
}
function bntViewGrip(view, F, tgt) {
  const live = view.m45Live !== false;
  if (view.bntG === undefined || !Number.isFinite(view.bntG)) view.bntG = bntVWanted(F);
  const auth = bntVAuthored(F);
  if (auth < 0) { view.bntG = bntVFlipAt(moveOf(F), F.mf); return; }
  const want = bntVWanted(F);
  if (live && view.bntG !== want) {
    let rate = BNT_V_RAMP;
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F);
      rate = mv && F.mf < mv.s ? Math.max(BNT_V_RAMP_ATK, Math.abs(want - view.bntG) / Math.max(1, mv.s - F.mf)) : 1;
    }
    view.bntG = view.bntG < want ? Math.min(want, view.bntG + rate) : Math.max(want, view.bntG - rate);
  }
  bntGripArr(tgt, auth, view.bntG);
}

// o amassar e esticar do 4.5 (dash, pouso) deforma o esqueleto inteiro: o remo é de madeira, volta ao comprimento
// certo ao longo da mesma direção, preso no ponto em que a mão da frente segura
function bntViewOarLen(S) {
  if (!S.tip || !S.butt || !S.R.spearLen) return;
  const dx = S.tip[0] - S.butt[0], dy = S.tip[1] - S.butt[1], L = Math.hypot(dx, dy);
  if (!(L > 1e-6)) return;
  const ux = dx / L, uy = dy / L, want = S.R.spearLen;
  if (Math.abs(L - want) < 1e-6 * want) return;
  const g = clamp(((S.hF[0] - S.butt[0]) * ux + (S.hF[1] - S.butt[1]) * uy) / L, 0, 1);
  const hx = S.butt[0] + ux * g * L, hy = S.butt[1] + uy * g * L;
  S.butt = [hx - ux * g * want, hy - uy * g * want];
  S.tip = [S.butt[0] + ux * want, S.butt[1] + uy * want];
}

// o perfil de cada golpe; a versão de Cabo (`<id>~C`) é o mesmo golpe com o remo invertido e herda o perfil dele
// (a vista pede pelo id corrente). As quatro remadas de Cabo têm perfil próprio: a estocada curta do anel antecipa
// pouco e estala, puxada pela mão ou pelo peito.
function bntMotionMoves() {
  const m = {
    L1: { antic: 0.3, snap: 1.3, lead: 'chest' },
    L2: { antic: 0.35, arc: 0.7, lead: 'chest' },
    H: { antic: 0.9, lead: 'chest', over: 0.45, hold: 0.6 },
    HF: { antic: 0.8, lead: 'chest', over: 0.45, follow: 0.8 },
    HU: { antic: 0.8, lead: 'hand', squash: 0.4 },
    K: { antic: 0.5, lead: 'foot', over: 0.35 },
    KD: { antic: 0.5, lead: 'foot', arc: 0.75 },
    KF: { antic: 0.65, lead: 'hip', over: 0.45 },
    KU: { antic: 0.7, lead: 'foot', squash: 0.4 },
    KB: { antic: 0.6, lead: 'hip', arc: 0.8, over: 0.45 },
    LF: { antic: 0.45, follow: 0.75 },
    LB: { antic: 0.5, lead: 'hip', arc: 0.8 },
    LU: { antic: 0.5, lead: 'hand', arc: 0.7 },
    SN: { antic: 1, lead: 'hip', hold: 0.6, arc: 0.4 },
    SF: { antic: 0.9, lead: 'hip', over: 0.5, follow: 0.85, arc: 0.85 },
    HD: { antic: 0.8, lead: 'hip', arc: 0.8, hold: 0.6 },
    HB: { antic: 0.9, lead: 'hip', arc: 0.95, over: 0.5 },
    SD: { antic: 0.7, lead: 'hip', arc: 0.9, squash: 0.3 },
    SU: { antic: 0.8, lead: 'hand', squash: 0.4 },
    SB: { antic: 0.7, lead: 'foot', squash: 0.4 },
    JS: { antic: 0.55, lead: 'foot', arc: 0.6 },
    JSD: { antic: 0.6, lead: 'foot', squash: 0.45 },
    X: { antic: 1, lead: 'hip', squash: 0.4, weight: 1.6 },
    LC: { follow: 0.7, over: 0.4 },
    LCF: { follow: 0.8, lead: 'chest' },
    LCD: { follow: 0.8, lead: 'hip', weight: 1.3 },
    LCU: { follow: 0.75, lead: 'hand', hold: 0.6 },
    LCB: { follow: 0.9, lead: 'hip', arc: 0.75 },
    KC: { follow: 0.7, snap: 1.2, lead: 'foot' },
    KCF: { follow: 0.8, lead: 'foot', over: 0.5 },
    KCD: { follow: 0.8, lead: 'foot', hold: 0.5 },
    KCU: { follow: 0.8, lead: 'foot', squash: 0.35 },
    KCB: { follow: 0.9, lead: 'hip', arc: 0.7 },
  };
  for (const id of Object.keys(m)) m[id + '~C'] = m[id];
  Object.assign(m, {
    'SN~C': { antic: 0.4, snap: 1.3, lead: 'hand', over: 0.3 },
    'SF~C': { antic: 0.5, snap: 1.15, lead: 'chest', follow: 0.7 },
    'HD~C': { antic: 0.45, lead: 'hand', arc: 0.6, squash: 0.35 },
    'HB~C': { antic: 0.4, snap: 1.2, lead: 'chest', arc: 0.7 },
  });
  return m;
}

if (typeof defineMotion === 'function') {
  defineMotion('bento', {
    weight: 1.1, snap: 1.05, antic: 0.62, over: 0.32, follow: 0.62, lead: 'hip', arc: 0.6, squash: 0.28, hold: 0.42,
    blend: { 'idle>walk': 8, 'walk>idle': 9, 'attack>idle': 10, '*>hitstun': 2, 'air>land': 4, 'land>idle': 8, 'run>brake': 4, 'idle>run': 6 },
    air: { rise: 'bntRise', apex: 'bntApex', fall: 'bntFall', apexV: 250 },
    loco: { sway: 2.4, bob: 2.6, brake: 'bntBrake', lean: 0.85 },
    idle: {
      breath: { amp: 0.9, period: 3.8 },
      shift: { amp: 3.5, period: 8 },
      alert: { dist: 240, lean: -2, pose: 'bntAlert' },
      fidgets: [{ anim: 'fid.bntHat', every: [300, 520] }, { anim: 'fid.bntRope', every: [380, 640] }, { anim: 'fid.bntOar', every: [420, 720] }],
    },
    react: { pop: 0.9, arms: 0.9, guard: 0.9, splat: 1 },
    moves: bntMotionMoves(),
    hooks: {
      pre(view, F, tgt) { bntViewGrip(view, F, tgt); },
      skel(view, F, S) { bntViewOarLen(S); },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.hat) ex.hat.v += (e && e.h === 'high' ? 0.12 : 0.05) + Math.min(dmg, 120) / 1400;
      },
    },
  });
}
