// The Cosmos Upgrade — Peri, o Cometa: perfil de movimento do motor 4.5.
// Leve e de curva: tudo começa na CABEÇA de gelo (lead 'head') e o corpo vem atrás como a cauda; nenhuma mão anda em
// linha reta (arc 1) e o arrasto é o mais longo do elenco (follow 1). Tempo de Kepler nos golpes: o preparo é um
// afastamento longo e lento, o golpe é a passagem rápida (snap 1,3) e a recuperação passa do ponto (over 0,5). No ar,
// encolhe no ápice; na corrida, a fase de voo é longa e a freada derrapa. Parado não para: quica na ponta dos pés;
// gestos soltos sacodem o gelo da cabeça e dão um passo de corrida no lugar. Em órbita, o corpo deita na tangente.
'use strict';

// em órbita (e no laço dela), o corpo deita na direção em que anda: a curva puxa a cabeça para dentro
function cmtOrbitLean(view, F, P) {
  const want = F.cmtOrb && F.st === 'air' && (F.anim === 'cmtOrbit' || F.anim === 'cmtOrbitTop')
    ? clamp(Math.atan2(F.vy || 0, Math.abs(F.vx || 0) + 120) / DEG * (sgn((F.vx || 0) * (F.face || 1)) || 1), -48, 48) * 0.8
    : 0;
  // só anda com o relógio vivo (o hitstop congela o giro); saindo da órbita para um golpe, o giro some até o primeiro
  // quadro ativo, que é a pose exata das hitboxes
  if (view.m45Live) {
    const cur = view.cmtLean || 0;
    let next = Number.isFinite(want) ? cur + (want - cur) * 0.25 : 0;
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F), left = mv ? mv.s - F.mf : 0;
      next = left > 0 ? cur - cur / left : 0;
    }
    view.cmtLean = Math.abs(next) > 0.05 ? next : 0;
  }
  if (view.cmtLean) P[PX.rot] += view.cmtLean;
}

// sem o motor 4.5 carregado (pacotes de teste antigos), o perfil simplesmente não se registra
if (typeof defineMotion === 'function') {
  defineMotion('peri', {
    weight: 0.7, snap: 1.3, antic: 0.6, over: 0.5, follow: 1, lead: 'head', arc: 1, squash: 0.5, hold: 0.35,
    blend: { 'idle>walk': 4, 'walk>idle': 6, 'run>idle': 5, 'attack>idle': 8, '*>hitstun': 1.5, 'air>land': 2, 'land>idle': 6, 'idle>run': 3 },
    air: { rise: 'cmtRise', apex: 'cmtApex', fall: 'cmtFall', apexV: 280 },
    loco: { sway: 4, bob: 4.5, brake: 'cmtBrake', lean: 1.4 },
    idle: {
      breath: { amp: 0.9, period: 2.2 },
      shift: { amp: 5, period: 4.6 },
      alert: { dist: 260, lean: -5, pose: 'cmtAlert' },
      fidgets: [{ anim: 'fid.cmtShake', every: [220, 420] }, { anim: 'fid.cmtJog', every: [300, 560] }],
    },
    react: { pop: 1.25, arms: 1.2, guard: 0.9, splat: 1.1 },
    moves: {
      // o toque rápido: quase sem preparo, a mão chega antes do corpo
      L1: { antic: 0.2, snap: 1.7, lead: 'hand', over: 0.3 },
      L2: { antic: 0.35, lead: 'hand', over: 0.45 },
      // a cabeçada: a cabeça vai longe para trás e volta inteira, o corpo vem atrás
      H: { antic: 1, snap: 1.5, lead: 'head', over: 0.6, squash: 0.7 },
      HF: { antic: 0.7, lead: 'chest', over: 0.6, follow: 1 },
      HU: { antic: 0.9, lead: 'foot', arc: 1, squash: 0.8 },
      HD: { antic: 1, weight: 1.1, squash: 0.9, lead: 'foot', hold: 0.5 },
      HB: { antic: 0.8, lead: 'chest', arc: 1, over: 0.6 },
      K: { antic: 0.5, lead: 'foot', over: 0.55 },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      KF: { antic: 0.7, lead: 'foot', squash: 0.7, over: 0.6 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.8 },
      KB: { antic: 0.6, lead: 'foot', arc: 1, over: 0.6 },
      LF: { antic: 0.4, lead: 'hand', follow: 1 },
      LU: { antic: 0.5, lead: 'hand', arc: 1 },
      LD: { antic: 0.4, lead: 'hand', arc: 1, weight: 0.6 },
      LB: { antic: 0.5, lead: 'chest', arc: 1, over: 0.6 },
      // especiais: o arremesso solta pela mão; a rasante e a cauda puxam pelo peito; o mergulho pela cabeça
      SN: { antic: 0.7, lead: 'hand', over: 0.4, hold: 0.5 },
      JS: { antic: 0.4, lead: 'hand', over: 0.4 },
      SF: { antic: 0.6, lead: 'chest', follow: 1, over: 0.6, squash: 0.7 },
      SD: { antic: 0.8, lead: 'head', hold: 0.6, squash: 0.8 },
      SU: { antic: 1, lead: 'head', squash: 0.9, hold: 0.7 },
      SB: { antic: 0.5, lead: 'chest', snap: 1.8, arc: 1 },
      JSD: { antic: 0.6, lead: 'head', squash: 0.9 },
      X: { antic: 0.9, lead: 'head', squash: 0.8, follow: 1 },
      // combos fluidos: o corpo inteiro é uma curva; quem puxa é quem bate
      LC: { follow: 1, over: 0.6, lead: 'hand' },
      LCF: { follow: 1, over: 0.6, lead: 'chest' },
      LCD: { follow: 1, lead: 'hand', weight: 0.6 },
      LCU: { follow: 1, lead: 'hand', squash: 0.7 },
      LCB: { follow: 1, lead: 'head', arc: 1 },
      KC: { follow: 1, snap: 1.8, lead: 'foot' },
      KCF: { follow: 1, over: 0.6, lead: 'foot', squash: 0.7 },
      KCD: { follow: 1, lead: 'foot', hold: 0.5 },
      KCU: { follow: 1, lead: 'foot', squash: 0.8 },
      KCB: { follow: 1, arc: 1, lead: 'hand' },
    },
    hooks: {
      post(view, F, P) { cmtOrbitLean(view, F, P); },
      // apanhou: o núcleo de gelo vai para trás primeiro; as caudas chicoteiam e as lascas espalham
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
      },
    },
  });
}
