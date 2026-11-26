// The Ocean Dawn — Ipupiara, o Afogador da Costa: perfil de movimento do motor 4.5.
// Pesado e sem pressa: quem puxa é o PEITO (o barril vai na frente e o resto vem atrás, follow 0,8), o peso é o maior
// do elenco (1,6), o preparo de todo agarrão é longo e visível (antic 0,8: os braços abrem antes, é o aviso para o
// rival) e o golpe bate no tempo normal (snap 1). Anda BAMBOLEANDO: o peso passa inteiro de um pé para o outro (sway e
// bob largos) e a barriga chega depois (a mola do papo, no aparelho). Parado, respira fundo e devagar; gestos soltos:
// fareja o ar com os bigodes e sacode a água do corpo como foca. Apanhando, a barriga vai primeiro e a cabeça pesada
// vem depois (hooks.react empurra a mola do papo e a crina).
'use strict';

// o bamboleio: andando, o tronco tomba para o lado do pé de apoio (o peso inteiro passa de um pé para o outro)
function ipuWaddle(view, F, P) {
  // fora da locomoção (golpe, apanhando, cinemática) o bamboleio some na hora: a pose do golpe é a exata
  if (!['walk', 'run', 'idle', 'brake'].includes(F.st)) { view.ipuSway = 0; return; }
  if (!view.m45Live) { if (view.ipuSway) P[PX.ln] += view.ipuSway; return; }
  const walking = F.st === 'walk' || F.st === 'run';
  view.ipuPh = (view.ipuPh || 0) + (walking ? Math.abs(F.vx || 0) * DT * 0.034 : 0);
  const want = walking ? Math.sin(view.ipuPh) * (F.st === 'run' ? 7 : 5) : 0;
  view.ipuSway = (view.ipuSway || 0) + (want - (view.ipuSway || 0)) * 0.25;
  P[PX.ln] += view.ipuSway;
  P[PX['hip.1']] += Math.abs(Math.sin(view.ipuPh)) * (walking ? -2.5 : 0);
}

// sem o motor 4.5 carregado (pacotes de teste antigos), o perfil simplesmente não se registra
if (typeof defineMotion === 'function') {
  defineMotion('ipu', {
    weight: 1.6, snap: 1.0, antic: 0.8, over: 0.3, follow: 0.8, lead: 'chest', arc: 0.6, squash: 0.6, hold: 0.45,
    blend: { 'idle>walk': 8, 'walk>idle': 9, 'run>idle': 8, 'attack>idle': 11, '*>hitstun': 2.5, 'air>land': 3, 'land>idle': 9, 'idle>run': 6 },
    air: { rise: 'ipuRise', apex: 'ipuApex', fall: 'ipuFall', apexV: 220 },
    loco: { sway: 9, bob: 4, brake: 'ipuBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1.8, period: 4.6 },
      shift: { amp: 7, period: 8.4 },
      alert: { dist: 230, lean: -3, pose: 'ipuAlert' },
      fidgets: [{ anim: 'fid.ipuSniff', every: [260, 460] }, { anim: 'fid.ipuShake', every: [420, 720] }],
    },
    react: { pop: 0.9, arms: 1.1, guard: 0.8, splat: 1.3 },
    moves: {
      // a mão espalmada: curta, a palma chega antes do corpo
      L1: { antic: 0.35, lead: 'hand', over: 0.35 },
      L2: { antic: 0.4, lead: 'hand', over: 0.4, arc: 0.8 },
      // o braço comprido e o caldo: a mão vai longe para trás e desce inteira, o barril vem atrás
      H: { antic: 1, lead: 'hand', arc: 1, over: 0.5, hold: 0.6 },
      HD: { antic: 1, lead: 'hand', arc: 1, over: 0.45, squash: 0.8, hold: 0.6 },
      HF: { antic: 0.9, lead: 'chest', squash: 0.9, follow: 1, over: 0.5 },
      HU: { antic: 0.8, lead: 'chest', squash: 0.8 },
      HB: { antic: 0.9, lead: 'hand', arc: 1, hold: 0.6 },
      K: { antic: 0.6, lead: 'foot', squash: 0.7 },
      KD: { antic: 0.6, lead: 'foot', weight: 1.2 },
      KF: { antic: 0.7, lead: 'foot', squash: 0.8, over: 0.45 },
      KU: { antic: 0.8, lead: 'chest', squash: 0.9 },
      KB: { antic: 0.7, lead: 'foot', arc: 0.9, over: 0.5 },
      LF: { antic: 0.5, lead: 'chest', follow: 1 },
      LU: { antic: 0.6, lead: 'hand', arc: 1 },
      LD: { antic: 0.5, lead: 'hand', weight: 1.2 },
      LB: { antic: 0.5, lead: 'chest', over: 0.5 },
      // agarrões: os braços abrem antes (o aviso) e o peito puxa
      SF: { antic: 1, lead: 'chest', follow: 1, hold: 0.7 },
      SD: { antic: 1, lead: 'hand', weight: 1.4, hold: 0.6 },
      X: { antic: 1, lead: 'chest', follow: 1, hold: 0.8 },
      SN: { antic: 0.9, lead: 'head', over: 0.4, squash: 0.8 },
      SU: { antic: 0.6, lead: 'hand', arc: 1, squash: 0.8 },
      SB: { antic: 0.6, lead: 'chest', hold: 0.9, squash: 0.9 },
      JS: { antic: 0.5, lead: 'head', squash: 0.9 },
      JSD: { antic: 0.7, lead: 'hip', squash: 1, hold: 0.5 },
      JHD: { antic: 0.7, lead: 'chest', squash: 1 },
      // combos fluidos: o barril conduz; nos abraços, quem puxa são as mãos
      LC: { lead: 'hand', follow: 1, hold: 0.6 },
      LCF: { lead: 'chest', follow: 1, weight: 1.4 },
      LCD: { lead: 'hand', follow: 1, squash: 0.8 },
      LCU: { lead: 'hand', follow: 1, hold: 0.7 },
      LCB: { lead: 'chest', follow: 1, arc: 1 },
      KC: { lead: 'foot', follow: 1, snap: 1.3 },
      KCF: { lead: 'chest', follow: 1, squash: 0.9 },
      KCD: { lead: 'hip', follow: 1, squash: 1, hold: 0.6 },
      KCU: { lead: 'chest', follow: 1, squash: 0.9 },
      KCB: { lead: 'chest', follow: 1, arc: 1 },
    },
    hooks: {
      post(view, F, P) { if (F.st === 'walk' || F.st === 'run' || view.ipuSway) ipuWaddle(view, F, P); },
      // apanhou: a barriga vai primeiro (a mola do papo), a cabeça pesada vem depois
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.belly) { ex.belly.vx += (e.dir || 1) * (200 + dmg * 6); ex.belly.vy -= 120 + dmg * 2; }
      },
    },
  });
}
