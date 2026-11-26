// The Cosmos Upgrade — BlackHoly, o Santo do Vazio: perfil de movimento do motor 4.5.
// Pesado e lento de propósito: tudo começa no PEITO (lead 'chest') e o resto chega depois, como se os membros caíssem
// para o núcleo; o arrasto é longo (follow 0,9) e o golpe solta de uma vez depois de uma dobra funda (antic 0,7,
// snap 1,3). No ar ele demora no ápice (apexV 320: o corpo se fecha sobre o núcleo e fica parado um instante). Anda
// quase sem balanço, deslizando. Parado, respira fundo e devagar; de vez em quando endireita a auréola com dois dedos
// ou inclina a cabeça como quem escuta. Apanhando, além da reação padrão, o tronco se dobra para dentro do peito.
'use strict';

// o vazio puxa de leve os próprios membros: junta perto do núcleo cai alguns pixels para dentro (cresce com a Massa)
const BH_LENS_JOINTS = ['eF', 'hF', 'eB', 'hB', 'kF', 'kB'];
function bhLensSkel(view, F, S) {
  if (!S || !S.hip || F.st === 'cine') return;
  // nos quadros ativos as mãos ficam onde as hitboxes estão: a lente só curva cotovelos e joelhos
  const active = view.m45Active ? view.m45Active(F) : false;
  // o núcleo, como bhCoreAt(S, bhFrame(S)) em draw-holy-rig.js, calculado aqui sem objeto nem vetor novo por quadro
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
  const ca = S.R.torso * 0.66, cb = S.R.tw * 0.18 * Math.max(0.5, fa);
  const cx = S.hip[0] + ux * ca - uy * f * cb, cy = S.hip[1] + uy * ca + ux * f * cb;
  const m = clamp((F.bhMass !== undefined ? F.bhMass : 30) / 100, 0, 1);
  const R = 80 * S.R.s, k = 2 + m * 4;
  for (let i = 0; i < BH_LENS_JOINTS.length; i++) {
    const j = BH_LENS_JOINTS[i], p = S[j];
    if (!p || (active && (j === 'hF' || j === 'hB'))) continue;
    const dx = cx - p[0], dy = cy - p[1], d = Math.hypot(dx, dy);
    if (d < 1 || d > R) continue;
    // no mesmo vetor: o esqueleto do quadro é novo a cada passo da vista (ninguém mais o guarda antes do skelDone)
    const pull = (1 - d / R) * k;
    p[0] += dx / d * pull; p[1] += dy / d * pull;
  }
}

if (typeof defineMotion === 'function') {
  defineMotion('holy', {
    weight: 1.5, snap: 1.3, antic: 0.7, over: 0.35, follow: 0.9, lead: 'chest', arc: 0.5, squash: 0.4, hold: 0.5,
    blend: { 'idle>walk': 8, 'walk>idle': 10, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 3, 'land>idle': 9 },
    air: { rise: 'bhRise', apex: 'bhApex', fall: 'bhPlunge', apexV: 320 },
    loco: { sway: 1.5, bob: 0.3, brake: 'bhBrake', lean: 0.8 },
    idle: {
      breath: { amp: 1.8, period: 4.8 },
      shift: { amp: 3, period: 9 },
      alert: { dist: 260, lean: -5, pose: 'bhAlert' },
      fidgets: [{ anim: 'fid.bhHalo', every: [240, 420] }, { anim: 'fid.bhNeck', every: [360, 600] }],
    },
    react: { pop: 1.1, arms: 1.1, guard: 0.8, splat: 1 },
    moves: {
      // o colapso: a dobra mais funda do jogo dele e o ombro que passa do ponto
      H: { antic: 1, over: 0.55, lead: 'chest', hold: 0.6, weight: 1.7 },
      HF: { antic: 0.9, over: 0.45, lead: 'chest' },
      // a maré: a mão vai na frente e o corpo é puxado atrás dela
      HD: { antic: 0.8, over: 0.3, lead: 'hand', follow: 1 },
      // queda horizontal: a cabeça cai primeiro, o resto tomba atrás
      SF: { antic: 0.6, over: 0.6, lead: 'head', weight: 1.8, follow: 1 },
      SB: { antic: 1, over: 0.6, lead: 'chest', snap: 1.6 },
      SN: { antic: 0.8, over: 0.2, lead: 'chest', hold: 0.7 },
      LC: { antic: 0.3, snap: 1.5, lead: 'hand', over: 0.4 },
      L1: { antic: 0.25, snap: 1.6, lead: 'hand' },
    },
    hooks: {
      skel(view, F, S) { bhLensSkel(view, F, S); },
      // apanhou: o tronco se fecha para dentro do peito (além do estalo padrão) e o núcleo pisca
      react(view, e, dmg) {
        const curl = Math.min(1.4, 0.4 + dmg / 70);
        if (view.m45React) view.m45React.body.kick(2, 180 * curl);
        if (view.extra) view.extra.pulse = Math.min(1, view.extra.pulse + 0.6);
      },
    },
  });
}
