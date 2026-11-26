// Monge da Gravidade: perfil de movimento do motor 4.5.
// Pesado e exato: weight 1,6, a força sai do dantian (lead 'hip'), antecipação curta (antic 0,75) e quase nenhuma passagem
// do ponto (over 0,2): o golpe dele PARA onde tem de parar — quem passa do ponto é o Ferro do Templo, pela física.
// Ganchos:
//  - A PRUMO: fora dos quadros ativos, o tronco volta 60% para a vertical (ele dobra joelho e quadril, nunca o tronco).
//  - JOÃO-BOBO (o daruma): apanhando, uma mola em view.grvRock / view.grvRockV gira o esqueleto inteiro (menos os pés)
//    em volta do ponto entre os pés, até 14°, três oscilações amortecidas em uns 40 quadros; se a perna passar de 93%,
//    gira em volta do quadril. É a assinatura dele apanhando e no gesto fid.grvRock. Só anda com view.m45Live.
'use strict';

const GRV_ROCK_MAX = 14 * Math.PI / 180, GRV_ROCK_W = 0.47, GRV_ROCK_Z = 0.16;
const GRV_ROCK_JOINTS = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'kB', 'sigil'];
const GRV_UPPER_JOINTS = ['neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'sigil'];
const GRV_PLUMB_ST = new Set(['idle', 'walk', 'run', 'block', 'blockstun', 'land', 'brake', 'hitstun', 'air', 'dash', 'backdash', 'prejump']);

function grvRotate(S, list, px, py, a) {
  const c = Math.cos(a), sn = Math.sin(a);
  for (let i = 0; i < list.length; i++) {
    const p = S[list[i]];
    if (!p) continue;
    const dx = p[0] - px, dy = p[1] - py;
    p[0] = px + dx * c - dy * sn; p[1] = py + dx * sn + dy * c;
  }
}
// a mola do joão-bobo: o golpe soma velocidade; o gesto fid.grvRock empurra devagar, calcanhar e ponta
function grvRockStep(view, F) {
  if (view.grvRock === undefined) { view.grvRock = 0; view.grvRockV = 0; }
  const fid = view.m45Idle && view.m45Idle.fid;
  if (fid && fid.f && fid.f.anim === 'fid.grvRock') view.grvRockV += Math.sin(view.m45Idle.fidT * 0.3) * 0.004 * (F.face || 1);
  view.grvRockV += -GRV_ROCK_W * GRV_ROCK_W * view.grvRock - 2 * GRV_ROCK_Z * GRV_ROCK_W * view.grvRockV;
  view.grvRock = clamp(view.grvRock + view.grvRockV, -GRV_ROCK_MAX, GRV_ROCK_MAX);
  if (Math.abs(view.grvRock) >= GRV_ROCK_MAX) view.grvRockV *= -0.4;
  if (!Number.isFinite(view.grvRock) || !Number.isFinite(view.grvRockV)) { view.grvRock = 0; view.grvRockV = 0; }
}
function grvRockSkel(view, F, S, live) {
  if (!S || !S.hip || !S.fF || !S.fB) return;
  if (live) grvRockStep(view, F);
  const a = view.grvRock || 0;
  if (Math.abs(a) < 0.002 || F.st === 'cine' || (view.m45Active && view.m45Active(F))) return;
  const px = (S.fF[0] + S.fB[0]) / 2, py = Math.max(S.fF[1], S.fB[1]);
  const legMax = (S.R.th + S.R.sh) * 0.93;
  // gira em volta dos pés; se a perna esticar demais, só o tronco gira em volta do quadril
  const hx = S.hip[0] - px, hy = S.hip[1] - py, c = Math.cos(a), sn = Math.sin(a);
  const nhx = px + hx * c - hy * sn, nhy = py + hx * sn + hy * c;
  const far = Math.max(Math.hypot(nhx - S.fF[0], nhy - S.fF[1]), Math.hypot(nhx - S.fB[0], nhy - S.fB[1]));
  if (far <= legMax) grvRotate(S, GRV_ROCK_JOINTS, px, py, a);
  else grvRotate(S, GRV_UPPER_JOINTS, S.hip[0], S.hip[1], a);
}
// a prumo: fora do golpe, o tronco volta 60% para a vertical
function grvPlumbPost(view, F, P) {
  if (!GRV_PLUMB_ST.has(F.st)) return;
  P[VI.ln] *= 0.4;
}

if (typeof defineMotion === 'function') {
  defineMotion('monk', {
    weight: 1.6, snap: 1.25, antic: 0.75, over: 0.2, follow: 0.35, lead: 'hip', arc: 0.7, squash: 0.45, hold: 0.55,
    blend: { 'idle>walk': 8, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 3, 'land>idle': 9 },
    air: { rise: 'grvRise', apex: 'grvApex', fall: 'grvFall', apexV: 200 },
    loco: { sway: 2, bob: 1, brake: 'grvBrake', lean: 0.4 },
    idle: {
      breath: { amp: 1.6, period: 4.2 },
      shift: { amp: 2, period: 9 },
      alert: { dist: 230, lean: 0, pose: 'grvAlert' },
      fidgets: [{ anim: 'fid.grvBead', every: [300, 600] }, { anim: 'fid.grvIron', every: [360, 600] }, { anim: 'fid.grvRock', every: [300, 520] }],
    },
    react: { pop: 0.8, arms: 0.7, guard: 0.8, splat: 1 },
    moves: {
      // o pesado, o pisão, a muralha, a telha e o supremo: o peso inteiro desce
      H: { weight: 1.9, squash: 0.8, antic: 0.9, lead: 'hip' },
      HD: { weight: 1.9, squash: 0.8, antic: 1, lead: 'foot' },
      SF: { weight: 1.9, squash: 0.8, antic: 0.8, lead: 'hip', follow: 0.5 },
      JSD: { weight: 1.9, squash: 0.8, lead: 'foot' },
      X: { weight: 1.9, squash: 0.8, antic: 0.9, lead: 'hip' },
      // os leves estalam
      L1: { snap: 1.5, antic: 0.3, lead: 'hand' },
      L2: { snap: 1.5, antic: 0.4, lead: 'hip' },
      LF: { snap: 1.5, antic: 0.35, lead: 'hip' },
      LU: { snap: 1.5, antic: 0.5, lead: 'hand', arc: 1 },
      LD: { snap: 1.5, antic: 0.4, lead: 'hand' },
      LB: { snap: 1.5, antic: 0.4, lead: 'hand' },
      HF: { antic: 0.8, lead: 'hip', squash: 0.6 },
      HU: { antic: 0.9, lead: 'hip', arc: 0.9, squash: 0.7 },
      HB: { antic: 0.6, lead: 'hip', arc: 1, hold: 0.7 },
      K: { antic: 0.5, lead: 'foot' },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      KF: { antic: 0.7, lead: 'foot', squash: 0.6 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.8 },
      KB: { antic: 0.6, lead: 'hip', arc: 1 },
      // especiais: o ferro sai da mão e quem puxa é ela; o calço afunda; o tornozelo puxa pela mão
      SN: { antic: 0.8, lead: 'hand', arc: 1, follow: 0.6 },
      SB: { antic: 0.8, lead: 'hand', arc: 1, follow: 0.6 },
      SD: { antic: 0.7, lead: 'hip', squash: 0.7 },
      SU: { antic: 0.9, lead: 'hand', squash: 0.8 },
      JS: { antic: 0.5, lead: 'hand', hold: 0.8 },
      // combos fluidos
      LC: { follow: 0.5, lead: 'hand', snap: 1.5 },
      LCF: { follow: 0.4, lead: 'hip', snap: 1.4 },
      LCD: { follow: 0.5, lead: 'hip', hold: 0.7 },
      LCU: { follow: 0.6, lead: 'hip', squash: 0.7 },
      LCB: { follow: 0.6, lead: 'hip', arc: 1 },
      KC: { follow: 0.5, lead: 'foot', snap: 1.5 },
      KCF: { follow: 0.5, lead: 'hip', squash: 0.6 },
      KCD: { follow: 0.6, lead: 'foot', squash: 0.7 },
      KCU: { follow: 0.6, lead: 'foot', squash: 0.8 },
      KCB: { follow: 0.6, lead: 'hip', squash: 0.8 },
    },
    hooks: {
      post(view, F, P) { grvPlumbPost(view, F, P); },
      // apanhou: o joão-bobo balança na direção do empurrão (três oscilações e assenta)
      react(view, e, dmg) {
        if (view.grvRock === undefined) { view.grvRock = 0; view.grvRockV = 0; }
        view.grvRockV += (e.dir || 1) * clamp(0.05 + dmg / 900, 0.05, 0.16);
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
      },
      skel(view, F, S, live) { grvRockSkel(view, F, S, live); },
    },
  });
}
