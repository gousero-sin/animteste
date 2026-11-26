// The Ocean Dawn — Sargaça, a Floresta que Anda: perfil de movimento do motor 4.5.
// O lutador com mais arrasto do jogo: tudo nela atrasa e ondula. Quem puxa é a CABEÇA (lead 'head', follow 1): a cabeça vai
// e o corpo segue como fita. Antecipação curta (antic 0,4) e golpe que estala (snap 0,9) porque quem bate é a fita, não o
// corpo; os arcos são largos (arc 0,8) e o amassar é pouco (squash 0,3: alga não amassa, verga). Parada, balança inteira num
// ciclo lento, fora de fase com a cabeleira (idleFn em fighters/alga.js); gestos: torcer o manto e estourar uma bolsa.
// Andando, os pés-raiz grudam e soltam e o tronco inclina para onde ela vai. Apanhando, dobra como haste e volta.
// Gancho próprio (`post`): a ONDULAÇÃO — a inclinação do tronco segue a da cabeça com atraso e passa do ponto, e a curva
// sobe pela coluna (quadril → tronco → cabeça) como numa fita, só fora dos quadros ativos.
'use strict';

// a onda que sobe pelo corpo: um atraso de fase entre quadril, tronco e cabeça, mais forte andando e apanhando
function algUndulate(view, F, P) {
  // nos quadros ativos de um golpe o alvo é a pose exata das hitboxes: a onda some na hora e não mexe em nada
  const mv = F.st === 'attack' && F.mv && typeof moveOf === 'function' ? moveOf(F) : null;
  if (mv && F.mf >= mv.s && F.mf < mv.s + mv.a) { view.algWave = 0; return; }
  if (!view.m45Live && view.algWave === undefined) return;
  if (view.m45Live) {
    view.algT = (view.algT || 0) + 1;
    // no preparo ela se aquieta até o ativo (a fita é quem anda)
    const left = mv ? mv.s - F.mf : 0;
    const want = mv ? (left > 0 ? 0.2 * Math.min(1, left / 6) : 0.2) : F.st === 'walk' || F.st === 'run' ? 1 : F.st === 'hitstun' || F.st === 'blockstun' ? 0.8 : F.st === 'idle' ? 0.45 : 0.25;
    view.algWave = (view.algWave || 0) + (want - (view.algWave || 0)) * 0.12;
  }
  const w = view.algWave || 0;
  if (w < 0.01) return;
  const t = (view.algT || 0) / 60, sp = F.st === 'run' ? 3.4 : F.st === 'walk' ? 2.4 : 1.2;
  P[PX.ln] += Math.sin(t * sp) * 3.2 * w;
  P[PX.hd] += Math.sin(t * sp - 1.1) * 5 * w;
  P[PX['hip.0']] += Math.sin(t * sp + 0.9) * 1.8 * w;
}

// sem o motor 4.5 carregado (pacotes de teste antigos), o perfil simplesmente não se registra
if (typeof defineMotion === 'function') {
  defineMotion('alga', {
    weight: 0.9, snap: 0.9, antic: 0.4, over: 0.45, follow: 1, lead: 'head', arc: 0.8, squash: 0.3, hold: 0.45,
    blend: { 'idle>walk': 9, 'walk>idle': 11, 'run>idle': 9, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 4, 'land>idle': 9, 'idle>run': 6 },
    air: { rise: 'algRise', apex: 'algApex', fall: 'algFall', apexV: 300 },
    loco: { sway: 6, bob: 2.5, brake: 'algBrake', lean: 1.5 },
    idle: {
      breath: { amp: 1.1, period: 4.4 },
      shift: { amp: 7, period: 8.5 },
      alert: { dist: 250, lean: -4, pose: 'algAlert' },
      fidgets: [{ anim: 'fid.algWring', every: [280, 520] }, { anim: 'fid.algBladder', every: [360, 640] }],
    },
    react: { pop: 1.1, arms: 1.3, guard: 0.9, splat: 1 },
    moves: {
      // as chicotadas: o corpo quase não antecipa, a fita estala e passa do ponto
      L1: { antic: 0.2, snap: 1.5, lead: 'hand', over: 0.55 },
      L2: { antic: 0.35, lead: 'chest', over: 0.5, arc: 1 },
      H: { antic: 1, snap: 1.2, lead: 'hand', over: 0.6, hold: 0.6 },
      HF: { antic: 0.7, lead: 'chest', over: 0.5, follow: 1 },
      HU: { antic: 0.8, lead: 'hand', arc: 1 },
      HD: { antic: 0.9, weight: 1.1, lead: 'foot', hold: 0.5 },
      HB: { antic: 0.8, lead: 'chest', arc: 1, over: 0.6 },
      K: { antic: 0.5, lead: 'foot', over: 0.4 },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      KF: { antic: 0.6, lead: 'foot', over: 0.5 },
      KU: { antic: 0.7, lead: 'foot', squash: 0.5 },
      KB: { antic: 0.6, lead: 'foot', arc: 1, over: 0.6 },
      LF: { antic: 0.3, lead: 'chest', follow: 1 },
      LU: { antic: 0.4, lead: 'hand', arc: 1 },
      LD: { antic: 0.4, lead: 'hand', weight: 0.7 },
      LB: { antic: 0.4, lead: 'hand', arc: 1, over: 0.6 },
      // especiais: a fita longa sai pela mão, o laço pelo peito, o tapete pelas duas mãos, as bolsas pela cabeça
      SN: { antic: 0.8, lead: 'hand', over: 0.6, hold: 0.5 },
      SF: { antic: 0.5, lead: 'chest', follow: 1, over: 0.5 },
      SD: { antic: 0.6, lead: 'hand', hold: 0.5 },
      SU: { antic: 0.7, lead: 'head', squash: 0.5, hold: 0.6 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.7, over: 0.6 },
      JS: { antic: 0.5, lead: 'chest' },
      JSD: { antic: 0.6, lead: 'hand', squash: 0.5 },
      X: { antic: 0.9, lead: 'head', follow: 1 },
      // combos fluidos: o corpo inteiro é fita; quem puxa é quem bate
      LC: { follow: 1, over: 0.6, lead: 'hand' },
      LCF: { follow: 1, lead: 'head', over: 0.5 },
      LCD: { follow: 1, lead: 'hand', weight: 0.8 },
      LCU: { follow: 1, lead: 'hand', squash: 0.4 },
      LCB: { follow: 1, lead: 'head', arc: 1 },
      KC: { follow: 1, snap: 1.4, lead: 'foot' },
      KCF: { follow: 1, lead: 'chest', over: 0.6 },
      KCD: { follow: 1, lead: 'foot', hold: 0.5 },
      KCU: { follow: 1, lead: 'foot', squash: 0.5 },
      KCB: { follow: 1, arc: 1, lead: 'chest' },
    },
    hooks: {
      post(view, F, P) { algUndulate(view, F, P); },
      // apanhou: a haste dobra e volta; a cabeleira chicoteia (o aparelho cuida das bolsas que estouram)
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
        view.algWave = Math.min(1.4, (view.algWave || 0) + 0.6);
      },
    },
  });
}
