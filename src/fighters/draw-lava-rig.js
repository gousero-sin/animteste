// Punhos de Lava (motor 4.5): aparelho físico (só apresentação).
//  - CROSTA DOS BRAÇOS: por braço, três anéis de placas (pulso, meio do antebraço, cotovelo) = camadas 1, 2 e 3; cada
//    placa é peça rígida com mola (VecSpring) que chacoalha no soco e ao apanhar. Camada nova: as placas do anel fecham
//    em 10 quadros, com estalo. Quebra: viram lascas balísticas (reserva fixa de 48, nada alocado por quadro).
//  - FIOS DE LAVA: 3 cordas por punho (5 nós, 26, gravidade 2200), só com o braço em brasa: esticam para trás no soco,
//    afinam e soltam a gota da ponta. Com crosta, somem (fica só a fresta acesa entre as placas).
//  - FUMAROLAS: 2 cordas de fumaça (7 nós, 60, gravidade −900) saindo de dois tocos de basalto no ombro de trás;
//    engrossam com os dois braços em brasa e dão um sopro em cada Quebra.
//  - TSUNA: as duas pontas do laço (8 nós, 70, pesadas) e as cinco lascas de obsidiana em cordões de 3 nós, que batem
//    umas nas outras no pouso e no pisão.
//  - PEDRAS EM ÓRBITA: 5 pedregulhos (OrbitSwarm) só no Assentar e no supremo. Sem caixa de acerto.
//  - A crosta mostrada segue a da simulação (F.brsCr); no Puppet (sem partida) vale [1, 1].
'use strict';

const BRS_ANEL_U = [0.8, 0.56, 0.32];     // onde cada anel fica no antebraço (do cotovelo à mão): pulso, meio, cotovelo
const BRS_PLACAS = 3;                     // placas por anel
const BRS_FECHA_T = 10;                   // quadros para um anel novo fechar
const BRS_LASCAS_N = 48, BRS_GOTAS_N = 14;
const BRS_FIO_N = 3, BRS_FIO_NOS = 5, BRS_FIO_LEN = 26;
const BRS_FUMO_NOS = 7, BRS_FUMO_LEN = 60;
const BRS_TSUNA_NOS = 8, BRS_TSUNA_LEN = 70;
const BRS_OBS_N = 5, BRS_OBS_NOS = 3, BRS_OBS_LEN = 16;
const BRS_ORB_N = 5;

// referencial do tronco: u do quadril ao pescoço, n para a frente do rosto
function brsTronco(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.3, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// ponto do tronco: u ao longo (0 quadril, 1 pescoço), k para a frente em larguras de tronco
function brsNoTronco(S, Fr, u, k) {
  const w = S.R.tw * 0.62;
  return [lerp(S.hip[0], S.neck[0], u) + Fr.nx * w * k * Fr.fa, lerp(S.hip[1], S.neck[1], u) + Fr.ny * w * k * Fr.fa];
}
// eixo do antebraço: base no cotovelo, u para a mão
function brsAnte(S, side) {
  const e = S[side === 0 ? 'eF' : 'eB'], h = S[side === 0 ? 'hF' : 'hB'];
  let ux = h[0] - e[0], uy = h[1] - e[1];
  const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  return { e, h, ux, uy, nx: -uy, ny: ux, L, P: (u, o = 0) => [e[0] + ux * L * u - uy * o, e[1] + uy * L * u + ux * o] };
}

// mola vetorial das placas: a do 4.5 (VecSpring); sem os arquivos do 4.5 (vista 4.0 e testes que comparam as duas),
// a mesma conta aqui
function brsMolas(n, hz, z) {
  if (typeof VecSpring === 'function') return new VecSpring(n, hz, z);
  const w = TAU * hz, m = { n, x: new Float32Array(n), v: new Float32Array(n) };
  m.kick = (i, v) => { m.v[i] += v; };
  m.step = dt => { for (let i = 0; i < n; i++) { m.v[i] += (-w * w * m.x[i] - 2 * z * w * m.v[i]) * dt; m.x[i] += m.v[i] * dt; } };
  return m;
}
function brsAttach(view) {
  const ex = {
    brs: true, F: null, S: null, t: 0, cr: [1, 1], heat: [0, 0], ring: [[1, 0, 0], [1, 0, 0]], fecha: [[0, 0, 0], [0, 0, 0]],
    mola: brsMolas(BRS_PLACAS * 3 * 2 * 2, 7.5, 0.32), jolt: 0, pulse: 0, quebraT: [0, 0], settle: 0, orbOn: 0,
    lascas: [], gotas: [], fios: [[], []], fumo: [], tsuna: [], obs: [], orb: new OrbitSwarm(BRS_ORB_N, { radius: 74, flat: 0.32, speed: 1.7, hz: 2.6 }),
    rocha: null, clothResets: 0, cordaResets: 0, sopro: 0, clack: 0, last: null, cena: [0, 0], ombro: 0,
  };
  for (let i = 0; i < BRS_LASCAS_N; i++) ex.lascas.push({ on: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, s: 4, t: 0, life: 1, kind: 0, pula: 0 });
  for (let i = 0; i < BRS_GOTAS_N; i++) ex.gotas.push({ on: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, s: 3, chao: 0 });
  for (let s = 0; s < 2; s++) for (let i = 0; i < BRS_FIO_N; i++) ex.fios[s].push(new PhysRope(BRS_FIO_NOS, BRS_FIO_LEN * (0.8 + 0.2 * i), { grav: 2200, damp: 0.9, floor: -1 }));
  for (let i = 0; i < 2; i++) ex.fumo.push(new PhysRope(BRS_FUMO_NOS, BRS_FUMO_LEN * (1 - 0.15 * i), { grav: -900, damp: 0.85, floor: 0 }));
  for (let i = 0; i < 2; i++) ex.tsuna.push(new PhysRope(BRS_TSUNA_NOS, BRS_TSUNA_LEN * (1 - 0.12 * i), { grav: 2600, damp: 0.95, floor: -2 }));
  for (let i = 0; i < BRS_OBS_N; i++) ex.obs.push(new PhysRope(BRS_OBS_NOS, BRS_OBS_LEN, { grav: 2400, damp: 0.93, floor: -2 }));
  ex.step = (F, T, S, live) => brsStepRig(ex, view, F, S, live);
  // apanhou: as placas chacoalham, cai uma lasca (com crosta) ou respinga (em brasa); o laço e as lascas balançam
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 160 + Math.min(dmg, 140) * 5;
    for (let i = 0; i < ex.mola.n; i++) ex.mola.kick(i, (i % 2 ? -1 : 1) * d * (40 + dmg * 1.4) * (0.6 + 0.4 * Math.sin(i * 2.3)));
    for (const r of ex.tsuna.concat(ex.obs)) if (r.ready) r.kick(e.px, e.py, d * m, -m * 0.4, 260);
    ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
    if (ex.S) {
      const side = ex.cr[0] ? 0 : ex.cr[1] ? 1 : 0, A = brsAnte(ex.S, side);
      if (ex.cr[side]) brsLasca(ex, A.P(0.6), 2, d, 0.7, 0); else brsGota(ex, A.h, d * 90, -160);
    }
  };
  // o próprio soco acertou: as placas do braço que bateu tremem
  ex.recoil = e => { ex.pulse = 1; for (let i = 0; i < ex.mola.n; i++) ex.mola.kick(i, (e && e.dir ? -e.dir : -1) * 60 * Math.cos(i)); };
  // pouso: as lascas de obsidiana batem umas nas outras
  ex.land = v => { ex.clack = Math.min(1, v / 1400); for (const r of ex.obs.concat(ex.tsuna)) if (r.ready && ex.S) r.kick(ex.S.hip[0], ex.S.hip[1], 0, v * 0.35, 300); };
  return ex;
}

// lasca balística da reserva: k = tamanho, kind 0 basalto, 1 obsidiana, 2 pedra da entrada
function brsLasca(ex, p, n, dir, k = 1, kind = 0) {
  for (let j = 0; j < n; j++) {
    let L = ex.lascas.find(q => !q.on);
    if (!L) { L = ex.lascas.reduce((a, b) => (b.t > a.t ? b : a), ex.lascas[0]); }
    const s = (ex.t * 7 + j * 13 + ex.lascas.indexOf(L) * 5) % 97 / 97, r = (s * 31.7) % 1;
    L.on = 1; L.x = p[0]; L.y = p[1]; L.t = 0; L.life = 0.7 + r * 0.6; L.kind = kind; L.pula = 0;
    L.vx = dir * (120 + r * 320) * k + (s - 0.5) * 260; L.vy = -(220 + s * 420) * k;
    L.a = s * TAU; L.va = (r - 0.5) * 22; L.s = (3 + r * 4) * (kind === 2 ? 2.2 : 1) * Math.max(0.6, k);
  }
}
// gota de lava: cai, estica, escurece e espalha no chão
function brsGota(ex, p, vx = 0, vy = 0) {
  let G = ex.gotas.find(q => !q.on);
  if (!G) G = ex.gotas.reduce((a, b) => (b.t > a.t ? b : a), ex.gotas[0]);
  G.on = 1; G.x = p[0]; G.y = p[1]; G.vx = vx; G.vy = vy; G.t = 0; G.chao = 0; G.s = 2.4 + (ex.t % 5) * 0.4;
}

function brsStepRig(ex, view, F, S, live) {
  ex.F = F; ex.S = S;
  if (live) { ex.t++; ex.pulse *= 0.86; ex.jolt *= 0.9; ex.sopro *= 0.9; ex.clack *= 0.85; }
  // o rastro largo genérico só nos socos fortes; o resto é do próprio aparelho
  const cr = F.brsCr || [1, 1];
  for (let s = 0; s < 2; s++) {
    const n = cr[s] | 0;
    if (n > ex.cr[s]) {
      // camada nova: o anel fecha do pulso para o cotovelo, com estalo
      for (let r = ex.cr[s]; r < n; r++) { ex.ring[s][r] = 0.001; ex.fecha[s][r] = (r - ex.cr[s]) * 3; }
    } else if (n < ex.cr[s] && S.hF) {
      // quebrou: os anéis viram lascas
      const A = brsAnte(S, s);
      for (let r = n; r < ex.cr[s]; r++) { if (ex.ring[s][r] > 0.3) brsLasca(ex, A.P(BRS_ANEL_U[r]), 4 + r, F.face || 1, 1.1, 0); ex.ring[s][r] = 0; }
      ex.quebraT[s] = 14; ex.sopro = 1;
    }
    ex.cr[s] = n;
    if (live) {
      for (let r = 0; r < 3; r++) {
        if (ex.fecha[s][r] > 0) { ex.fecha[s][r]--; continue; }
        if (ex.ring[s][r] > 0 && ex.ring[s][r] < 1) ex.ring[s][r] = Math.min(1, ex.ring[s][r] + 1 / BRS_FECHA_T);
        if (r < n && ex.ring[s][r] === 0) ex.ring[s][r] = 1;
      }
      ex.heat[s] += ((n === 0 ? 1 : 0) - ex.heat[s]) * 0.14;
      if (ex.quebraT[s] > 0) ex.quebraT[s]--;
    }
  }
  if (live) {
    ex.mola.step(DT);
    // placas só de cena: as da Britadeira no braço de trás; a crosta até o ombro na Caldeira e na vitória
    if (F.mv !== 'LCF') ex.cena[1] = Math.max(0, ex.cena[1] - 0.12);
    let ombro = 0;
    if (F.st === 'cine' && F.anim === 'cine.brsCaldeira') ombro = F.af < 30 ? F.af / 30 : F.af < 90 ? 1 - (F.af - 30) / 60 : 0;
    else if (F.anim === 'victory') ombro = clamp((F.af - 24) / 70, 0, 1);
    ex.ombro += (ombro - ex.ombro) * 0.25;
  }
  brsStepFios(ex, S, F, live);
  brsStepFumo(ex, S, F, live);
  brsStepTsuna(ex, S, F, live);
  brsStepSoltos(ex, live);
  brsStepOrb(ex, S, F, live);
  brsStepRocha(ex, S, F, live);
  // rede de segurança: pano que perdeu a forma volta ao lugar
  for (const cl of view.cloths || []) if (cl.ready && !brsPanoSao(cl)) { cl.ready = false; ex.clothResets++; }
}

// corda cuja âncora saltou mais que BRS_SALTO_ANCORA num quadro (round novo, lutador reposto, cinemática que o leva)
// recomeça pendurada no lugar novo, em vez de esticar 12× atrás dele por uns quadros
const BRS_SALTO_ANCORA = 60;
function brsCorda(ex, r, a, live) {
  if (r.ready && Math.hypot(a[0] - r.pts[0][0], a[1] - r.pts[0][1]) > BRS_SALTO_ANCORA) { r.ready = false; ex.cordaResets++; }
  r.step(a, null, live);
}
// os fios de lava pendem dos punhos em brasa: esticam para trás no soco e soltam a gota da ponta
function brsStepFios(ex, S, F, live) {
  for (let s = 0; s < 2; s++) {
    const h = S[s === 0 ? 'hF' : 'hB'];
    if (!h) continue;
    const on = ex.heat[s] > 0.4;
    for (let i = 0; i < BRS_FIO_N; i++) {
      const r = ex.fios[s][i];
      if (!on) { r.ready = false; continue; }
      const off = (i - 1) * 4 * S.R.s, a = [h[0] + off, h[1] + 6 * S.R.s];
      brsCorda(ex, r, a, live);
      // a gota da ponta: cai a cada tanto, mais quando o punho corre
      if (live && ((ex.t + i * 17 + s * 29) % (F.st === 'attack' ? 23 : 61) === 0)) {
        const tip = r.pts[r.n - 1], pv = r.old[r.n - 1];
        brsGota(ex, tip, (tip[0] - pv[0]) / DT * 0.5, Math.max(0, (tip[1] - pv[1]) / DT * 0.5));
      }
    }
  }
}
// as fumarolas: dois tocos de basalto no ombro de trás; a fumaça sobe e o vento contrário a deita
function brsStepFumo(ex, S, F, live) {
  const Fr = brsTronco(S), quente = (ex.heat[0] + ex.heat[1]) / 2;
  for (let i = 0; i < 2; i++) {
    const base = brsNoTronco(S, Fr, 1.02 - i * 0.06, -0.55 - i * 0.28);
    const r = ex.fumo[i];
    brsCorda(ex, r, base, live);
    if (!live) continue;
    const vx = -(F.vx || 0) * 0.5 + Math.sin(ex.t * 0.05 + i * 2) * 60 * (1 + quente);
    r.kick(base[0], base[1] - 30, vx, -120 * ex.sopro - 40, 140);
    // freada e vitória: a fumaça sobe reta (a da freada passa por cima da cabeça)
    if (F.anim === 'brake') r.kick(base[0], base[1] - 20, F.face * 420, -200, 140);
  }
}
// a tsuna: o laço alto atrás do quadril (as duas pontas penduradas) e as cinco lascas de obsidiana na frente
function brsStepTsuna(ex, S, F, live) {
  const Fr = brsTronco(S);
  const no = brsNoTronco(S, Fr, 0.2, -1.05);
  for (let i = 0; i < 2; i++) brsCorda(ex, ex.tsuna[i], [no[0] - Fr.nx * i * 6, no[1] + i * 4], live);
  for (let i = 0; i < BRS_OBS_N; i++) {
    const k = 1.0 - i * 0.18, p = brsNoTronco(S, Fr, 0.06, k);
    brsCorda(ex, ex.obs[i], [p[0], p[1] + 3 * S.R.s], live);
    if (live && ex.clack > 0.2) ex.obs[i].kick(p[0], p[1] + 10, Math.sin(i * 2.7 + ex.t) * 300 * ex.clack, -100 * ex.clack, 40);
  }
}
// lascas e gotas soltas no mundo (balísticas, quicam uma vez e somem)
function brsStepSoltos(ex, live) {
  if (!live) return;
  for (const L of ex.lascas) {
    if (!L.on) continue;
    L.t += DT;
    if (L.t > L.life) { L.on = 0; continue; }
    L.vy += 1900 * DT; L.x += L.vx * DT; L.y += L.vy * DT; L.a += L.va * DT;
    if (L.y > -L.s * 0.5) { L.y = -L.s * 0.5; if (!L.pula && L.vy > 120) { L.vy *= -0.32; L.vx *= 0.5; L.va *= 0.5; L.pula = 1; } else { L.vy = 0; L.vx *= 0.82; L.va *= 0.8; } }
  }
  for (const G of ex.gotas) {
    if (!G.on) continue;
    G.t += DT;
    if (G.chao) { if (G.t > 0.6) G.on = 0; continue; }
    if (G.t > 1.2) { G.on = 0; continue; }
    G.vy += 1700 * DT; G.x += G.vx * DT; G.y += G.vy * DT;
    if (G.y >= -1) { G.y = -1; G.chao = 1; G.t = 0; }
  }
}
// as pedras em órbita: só no Assentar e no supremo
function brsStepOrb(ex, S, F, live) {
  const on = (F.st === 'attack' && F.mv === 'SD') || (F.st === 'cine' && F.anim === 'cine.brsCaldeira') || F.anim === 'intro';
  if (live) ex.orbOn += ((on ? 1 : 0) - ex.orbOn) * 0.08;
  if (ex.orbOn < 0.02) { ex.orb.ready = false; return; }
  const cx = lerp(S.hip[0], S.neck[0], 0.4), cy = lerp(S.hip[1], S.neck[1], 0.4);
  ex.orb.radius = 70 * S.R.s; ex.orb.step(cx, cy, ex.t / 60, live);
}
// a pedra de crosta da entrada: racha de dentro no quadro 40 e as placas que sobram voam para os braços
function brsStepRocha(ex, S, F, live) {
  if (F.anim !== 'intro') { ex.rocha = null; return; }
  if (!ex.rocha) ex.rocha = { x: S.hip[0], rachou: 0 };
  if (live && F.af >= 40 && !ex.rocha.rachou) {
    ex.rocha.rachou = 1;
    for (let i = 0; i < 6; i++) brsLasca(ex, [ex.rocha.x + (i - 2.5) * 14, -40 - (i % 3) * 22], 2, i < 3 ? -1 : 1, 1.3, 2);
  }
}

// medido em relação à fixação do próprio pano: no quadro de um teletransporte o corpo já mudou e o pano se recoloca
function brsPanoSao(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
