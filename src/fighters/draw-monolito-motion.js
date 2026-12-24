// Monge Feiticeiro da Gravidade: perfil de movimento do motor 4.5.
// O mesmo corpo pesado do Monge da Gravidade (weight 1,5, força do dantian, golpe que para onde tem de parar), mas o
// feiticeiro tem o próprio jeito: quando conjura, fica LEVE. Ganchos:
//  - A PRUMO: fora dos quadros ativos, o tronco volta 60% para a vertical.
//  - LEVITAR: nos feitiços de chão (especiais, ↓/← pesado), o corpo inteiro sobe até 9 u do chão e desce devagar
//    (view.mltLev, uma mola; os pés saem do chão juntos, sem escorregar). Na vitória, a meditação em lótus flutua.
//  - BALANÇO CURTO: apanhando, uma mola gira o esqueleto em volta dos pés até 8° (o joão-bobo do original, menor: o
//    feiticeiro aguenta menos o peso que o irmão). Só anda com view.m45Live.
'use strict';

const MLT_ROCK_MAX = 8 * Math.PI / 180, MLT_ROCK_W = 0.5, MLT_ROCK_Z = 0.2, MLT_LEV_MAX = 9;
const MLT_ALL_JOINTS = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'kB', 'fF', 'fB', 'sigil'];
const MLT_ROCK_JOINTS = ['hip', 'neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'kF', 'kB', 'sigil'];
const MLT_PLUMB_ST = new Set(['idle', 'walk', 'run', 'block', 'blockstun', 'land', 'brake', 'hitstun', 'air', 'dash', 'backdash', 'prejump']);
const MLT_LEV_MOVES = new Set(['SN', 'SF', 'SD', 'SB', 'HD', 'HB']);

function mltRotate(S, list, px, py, a) {
  const c = Math.cos(a), sn = Math.sin(a);
  for (let i = 0; i < list.length; i++) {
    const p = S[list[i]];
    if (!p) continue;
    const dx = p[0] - px, dy = p[1] - py;
    p[0] = px + dx * c - dy * sn; p[1] = py + dx * sn + dy * c;
  }
}
function mltRockStep(view) {
  if (view.mltRock === undefined) { view.mltRock = 0; view.mltRockV = 0; }
  view.mltRockV += -MLT_ROCK_W * MLT_ROCK_W * view.mltRock - 2 * MLT_ROCK_Z * MLT_ROCK_W * view.mltRockV;
  view.mltRock = clamp(view.mltRock + view.mltRockV, -MLT_ROCK_MAX, MLT_ROCK_MAX);
  if (Math.abs(view.mltRock) >= MLT_ROCK_MAX) view.mltRockV *= -0.4;
  if (!Number.isFinite(view.mltRock) || !Number.isFinite(view.mltRockV)) { view.mltRock = 0; view.mltRockV = 0; }
}
// levitar: sobe nos feitiços de chão, desce devagar no resto
function mltLevStep(view, F) {
  if (view.mltLev === undefined) view.mltLev = 0;
  const mv = F.st === 'attack' && MLT_LEV_MOVES.has(F.mv) ? CHARS.monolito.moves[F.mv] : null;
  // sobe no feitiço e já pousa na recuperação: quando o golpe acaba, os pés estão no chão
  const on = !!mv && F.y >= -2 && F.mf < mv.total - 12;
  const want = on ? MLT_LEV_MAX : 0;
  view.mltLev += (want - view.mltLev) * (on ? 0.25 : 0.35);
  if (!on && view.mltLev < 0.1) view.mltLev = 0;
  if (!Number.isFinite(view.mltLev)) view.mltLev = 0;
}
function mltSkel(view, F, S, live) {
  if (!S || !S.hip || !S.fF || !S.fB) return;
  if (live) { mltRockStep(view); mltLevStep(view, F); }
  if (F.st === 'cine') return;
  // levitar: todo o esqueleto sobe junto (os pés saem do chão retos, sem deslizar)
  const lev = view.mltLev || 0;
  if (lev > 0.05) for (const j of MLT_ALL_JOINTS) { const p = S[j]; if (p) p[1] -= lev; }
  const a = view.mltRock || 0;
  if (Math.abs(a) < 0.002 || (view.m45Active && view.m45Active(F))) return;
  const px = (S.fF[0] + S.fB[0]) / 2, py = Math.max(S.fF[1], S.fB[1]);
  const legMax = (S.R.th + S.R.sh) * 0.93;
  const hx = S.hip[0] - px, hy = S.hip[1] - py, c = Math.cos(a), sn = Math.sin(a);
  const nhx = px + hx * c - hy * sn, nhy = py + hx * sn + hy * c;
  const far = Math.max(Math.hypot(nhx - S.fF[0], nhy - S.fF[1]), Math.hypot(nhx - S.fB[0], nhy - S.fB[1]));
  if (far <= legMax) mltRotate(S, MLT_ROCK_JOINTS, px, py, a);
  else mltRotate(S, ['neck', 'sh', 'head', 'eF', 'hF', 'eB', 'hB', 'sigil'], S.hip[0], S.hip[1], a);
}
function mltPlumbPost(view, F, P) { if (MLT_PLUMB_ST.has(F.st)) P[VI.ln] *= 0.4; }

if (typeof defineMotion === 'function') {
  defineMotion('monolito', {
    weight: 1.5, snap: 1.2, antic: 0.7, over: 0.22, follow: 0.4, lead: 'hip', arc: 0.7, squash: 0.42, hold: 0.55,
    blend: { 'idle>walk': 8, 'attack>idle': 12, '*>hitstun': 2, 'air>land': 3, 'land>idle': 9 },
    air: { rise: 'mltRise', apex: 'mltApex', fall: 'mltFall', apexV: 220 },
    loco: { sway: 2, bob: 1, brake: 'mltBrake', lean: 0.4 },
    idle: {
      breath: { amp: 1.5, period: 4.4 },
      shift: { amp: 2, period: 9 },
      alert: { dist: 240, lean: 0, pose: 'mltAlert' },
      fidgets: [{ anim: 'fid.mltToss', every: [280, 520] }, { anim: 'fid.mltBead', every: [320, 600] }, { anim: 'fid.mltMudra', every: [300, 560] }],
    },
    react: { pop: 0.85, arms: 0.75, guard: 0.85, splat: 1 },
    moves: {
      // o corpo inteiro atrás das mãos
      H: { weight: 1.8, squash: 0.7, antic: 0.9, lead: 'hip' },
      HF: { weight: 1.8, squash: 0.7, antic: 0.9, lead: 'hip', follow: 0.5 },
      HU: { antic: 0.9, lead: 'hand', arc: 0.9, squash: 0.6 },
      JH: { weight: 1.8, squash: 0.7, lead: 'hand' },
      JSD: { weight: 1.9, squash: 0.8, lead: 'foot' },
      X: { weight: 1.8, squash: 0.7, antic: 0.9, lead: 'hand' },
      // os leves estalam
      L1: { snap: 1.5, antic: 0.3, lead: 'hand' },
      L2: { snap: 1.5, antic: 0.4, lead: 'hand', arc: 1 },
      LF: { snap: 1.5, antic: 0.35, lead: 'hip' },
      LU: { snap: 1.4, antic: 0.5, lead: 'hand', arc: 1 },
      LD: { snap: 1.5, antic: 0.4, lead: 'hand' },
      LB: { snap: 1.3, antic: 0.5, lead: 'hand', follow: 0.6 },
      K: { antic: 0.5, lead: 'foot' },
      KD: { antic: 0.6, lead: 'foot', arc: 1 },
      KF: { antic: 0.7, lead: 'foot', squash: 0.6 },
      KU: { antic: 0.8, lead: 'foot', squash: 0.6 },
      KB: { antic: 0.6, lead: 'foot', arc: 1 },
      // feitiços: quem puxa é a mão; o corpo vem depois
      SN: { antic: 0.9, lead: 'hand', arc: 1, follow: 0.6 },
      SF: { antic: 0.8, lead: 'hand', arc: 1, follow: 0.7, hold: 0.8 },
      SD: { antic: 0.9, lead: 'hand', hold: 0.8 },
      SU: { antic: 0.9, lead: 'hand', squash: 0.7 },
      SB: { antic: 0.7, lead: 'hand', arc: 1, follow: 0.7 },
      HD: { antic: 0.9, lead: 'hand', hold: 0.7 },
      HB: { antic: 0.6, lead: 'hand', arc: 1, hold: 0.7 },
      JS: { antic: 0.6, lead: 'hand', hold: 0.6 },
      // combos fluidos
      LC: { follow: 0.5, lead: 'hand', snap: 1.5 },
      LCF: { follow: 0.4, lead: 'hip', snap: 1.4 },
      LCD: { follow: 0.5, lead: 'hand', squash: 0.7 },
      LCU: { follow: 0.6, lead: 'hand', hold: 0.7 },
      LCB: { follow: 0.6, lead: 'hand', arc: 1 },
      KC: { follow: 0.5, lead: 'foot', snap: 1.5 },
      KCF: { follow: 0.5, lead: 'foot', hold: 0.6 },
      KCD: { follow: 0.6, lead: 'foot', squash: 0.7 },
      KCU: { follow: 0.6, lead: 'foot', squash: 0.6 },
      KCB: { follow: 0.6, lead: 'hand', arc: 1 },
    },
    hooks: {
      post(view, F, P) { mltPlumbPost(view, F, P); },
      // apanhou: balança curto na direção do empurrão
      react(view, e, dmg) {
        if (view.mltRock === undefined) { view.mltRock = 0; view.mltRockV = 0; }
        view.mltRockV += (e.dir || 1) * clamp(0.04 + dmg / 1100, 0.04, 0.11);
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
      },
      skel(view, F, S, live) { mltSkel(view, F, S, live); },
    },
  });
}
