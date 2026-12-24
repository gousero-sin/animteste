// Delírio: perfil de movimento (motor 4.5, herdado pelo 5.0). Leve e frouxo (weight 0,85): antecipação curta, muito
// acompanhamento, cabeça atrasada. As formas herdam o golpe de base: o tentáculo açoita, a pinça pesa, a cauda gira o
// quadril.
// Ganchos próprios:
//  - skel: com Tentáculo ou Pinça no braço da frente, o antebraço É a forma. O esqueleto genérico (drawFrontArm) recebe o
//    antebraço recolhido no cotovelo, para não riscar um braço humano por baixo; o pulso e o cotovelo de verdade ficam
//    guardados para o desenho (ex.armE, ex.armH).
//  - post: na Febre alta o corpo treme; no Delírio a cabeça e as mãos tremem mais e o tronco ondula.
//  - react: o golpe sacode as mechas, a fita, as mangas e a camisola.
'use strict';

const DLR_V_MOVES = {
  L1: { antic: 0.3, snap: 1.4, lead: 'hand', follow: 0.7 },
  L2: { antic: 0.4, arc: 0.8, follow: 0.7 },
  H: { antic: 0.9, over: 0.5, hold: 0.6, lead: 'hand', arc: 0.7 },
  HF: { antic: 0.7, lead: 'hand', over: 0.5, follow: 0.85 },
  HU: { antic: 0.8, lead: 'hand', squash: 0.35, arc: 0.8 },
  HB: { antic: 0.5, lead: 'chest', hold: 0.7 },
  HD: { antic: 0.6, lead: 'hand', hold: 0.6, squash: 0.35 },
  K: { antic: 0.5, lead: 'foot', over: 0.45, arc: 0.8 },
  KD: { antic: 0.5, lead: 'foot', arc: 0.8 },
  KF: { antic: 0.6, lead: 'hip', over: 0.5 },
  KU: { antic: 0.7, lead: 'foot', arc: 0.9 },
  KB: { antic: 0.6, lead: 'hip', arc: 0.9, over: 0.5 },
  LF: { antic: 0.5, follow: 0.85, lead: 'hand' },
  LD: { antic: 0.4, lead: 'hand', arc: 0.6 },
  LU: { antic: 0.5, lead: 'hand', arc: 0.8 },
  LB: { antic: 0.5, lead: 'hip', arc: 0.8 },
  SN: { antic: 0.8, lead: 'chest', hold: 0.6 },
  SF: { antic: 0.6, lead: 'hand', follow: 0.9 },
  SD: { antic: 0.9, lead: 'chest', squash: 0.45, hold: 0.6 },
  SU: { antic: 0.7, lead: 'chest', arc: 0.6, squash: 0.3 },
  SB: { antic: 0.5, lead: 'hip', squash: 0.6 },
  JS: { antic: 0.6, arc: 0.8, lead: 'hand' },
  JSD: { antic: 0.4, lead: 'hip', squash: 0.4, follow: 1 },
  JHD: { antic: 0.6, squash: 0.35 },
  X: { antic: 1, hold: 0.8, weight: 1.2 },
  LC: { follow: 0.8, over: 0.45, arc: 0.8 },
  LCF: { follow: 0.85, lead: 'hand' },
  LCD: { follow: 0.8, lead: 'hand', weight: 1.1 },
  LCU: { follow: 0.75, lead: 'hand', hold: 0.6 },
  LCB: { follow: 0.9, lead: 'hip', arc: 0.75 },
  KC: { follow: 0.75, snap: 1.3, lead: 'foot' },
  KCF: { follow: 0.85, lead: 'foot', over: 0.5 },
  KCD: { follow: 0.8, lead: 'foot', hold: 0.5 },
  KCU: { follow: 0.8, lead: 'foot', squash: 0.3 },
  KCB: { follow: 0.9, lead: 'hip', arc: 0.75 },
};
// as versões de forma: o tentáculo açoita pela mão, a pinça pesa, a cauda gira o quadril, as asas sobem leves
for (const id of Object.keys(DLR_V_MOVES)) {
  const b = DLR_V_MOVES[id];
  DLR_V_MOVES[id + '~T'] = Object.assign({}, b, { lead: 'hand', arc: 1, follow: 1, antic: Math.min(1, (b.antic || 0.5) + 0.2) });
  DLR_V_MOVES[id + '~P'] = Object.assign({}, b, { lead: 'hand', weight: 1.4, hold: 0.8, over: 0.55 });
  DLR_V_MOVES[id + '~C'] = Object.assign({}, b, { lead: 'hip', arc: 0.9, follow: 0.9 });
  DLR_V_MOVES[id + '~A'] = Object.assign({}, b, { squash: 0.2, follow: 0.9 });
}

// o antebraço da frente é forma: guarda o cotovelo e o pulso reais e recolhe o genérico
function dlrViewArm(view, F, S) {
  const ex = view.extra;
  if (!ex) return;
  ex.armE = S.eF.slice(); ex.armH = S.hF.slice();
  const sl = ex.arm, on = sl && ((sl.form && sl.g >= 0.35) || (sl.old && sl.m > 0.5));
  if (!on) return;
  S.hF = S.eF.slice();
  if (S.fistF) S.fistF = S.eF.slice();
}

if (typeof defineMotion === 'function') {
  defineMotion('delirio', {
    weight: 0.85, snap: 1.15, antic: 0.55, over: 0.45, follow: 0.85, lead: 'hand', arc: 0.75, squash: 0.35, hold: 0.45,
    blend: { 'idle>walk': 8, 'walk>idle': 10, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 5, 'land>idle': 9, 'run>brake': 4, 'idle>run': 6 },
    air: { rise: 'dlrRise', apex: 'dlrApex', fall: 'dlrFall', apexV: 280 },
    loco: { sway: 2.6, bob: 2.4, brake: 'dlrBrake', lean: 0.75 },
    idle: {
      breath: { amp: 0.9, period: 3.6 },
      shift: { amp: 3, period: 7.4 },
      alert: { dist: 250, lean: 2, pose: 'dlrAlert' },
      fidgets: [{ anim: 'fid.dlrScratch', every: [260, 480] }, { anim: 'fid.dlrThermo', every: [340, 620] }, { anim: 'fid.dlrGiggle', every: [400, 720] }],
    },
    react: { pop: 0.95, arms: 1, guard: 0.6, splat: 1.1 },
    moves: DLR_V_MOVES,
    hooks: {
      skel(view, F, S) { dlrViewArm(view, F, S); },
      post(view, F, P) {
        const fv = F.dlrQ ? (F.dlrFv || 0) / 1000 : 0, del = F.dlrDel > 0 ? 1 : 0;
        const k = del ? 1 : Math.max(0, fv - 0.7) * 2;
        if (!(k > 0) || F.st === 'cine') return;
        const t = view.t;
        P[PX.hd] += (Math.sin(t * 1.9) * 1.6 + Math.sin(t * 5.3) * 0.6) * k;
        P[PX['hF.1']] += Math.sin(t * 6.1) * 1.1 * k;
        P[PX['hB.1']] += Math.sin(t * 5.7 + 1) * 1.1 * k;
        if (del && F.st !== 'attack') P[PX.ln] += Math.sin(t * 0.9) * 3;
      },
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.shake !== undefined) ex.shake = Math.min(1.5, ex.shake + 0.5 + dmg / 80);
      },
    },
  });
}
