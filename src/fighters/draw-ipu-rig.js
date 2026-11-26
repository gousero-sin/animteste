// The Ocean Dawn — Ipupiara, o Afogador da Costa: aparelho físico (só apresentação).
// - CRINA DE ÁGUA: 7 PhysRope presas ao longo das costas, da nuca até a cintura; são de água pesada que escorre
//   (gravidade alta, amortecimento baixo) e PINGA o tempo todo: as gotas nascem nas pontas e caem até o chão, onde somem
//   num anel pequeno (nenhuma água fica no chão).
// - BIGODES: 6 fios curtos e rígidos no focinho (3 em cima, 3 embaixo), cada um uma mola angular; tremem quando ele
//   fareja (fid.ipuSniff) e chicoteiam no golpe que ele leva.
// - PAPO E BARRIGA: uma mola de gordura que segue o peito com atraso e balança no impacto, no pouso e na passada.
// - REDE DE PESCA no ombro: o pano pequeno de look.cloth (a malha é desenhada em draw-ipu.js).
'use strict';

const IPU_MANE_N = 7, IPU_MANE_NODES = 6, IPU_WHISKER_N = 6, IPU_DROP_MAX = 26;
const IPU_INK = '#05080a', IPU_SEAL = '#0e1216', IPU_WET = '#3a454d', IPU_WET_HI = '#8fa3ad', IPU_EYE = '#e9f3f0';
const IPU_WATER = '#7fc4d6', IPU_WATER_HI = '#d4f1f7', IPU_WATER_DEEP = '#2f6f86', IPU_FOAM = '#eef9fb';
const IPU_SHELL = '#b9b3a1', IPU_SHELL_SH = '#7d7766', IPU_SHELL_HI = '#ece6d3';
const IPU_WATER_RGB = '127,196,214', IPU_GLOW_RGB = '170,220,230', IPU_FOAM_RGB = '238,249,251', IPU_DEEP_RGB = '47,111,134';
// comprimentos da crina, da nuca (mais longa) à cintura
const IPU_MANE_LEN = [74, 68, 60, 52, 44, 36, 28];
const IPU_MANE_AT = [0.97, 0.84, 0.71, 0.58, 0.45, 0.32, 0.2];

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado
function ipuFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.max(0.35, Math.abs(S.face));
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const T = Math.hypot(ux, uy) || 1; ux /= T; uy /= T;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f, T };
}
// ponto do tronco: a ao longo da coluna (0 quadril, 1 pescoço), b para a frente (negativo = costas), em unidades do mundo
function ipuAt(S, Q, a, b) { return [S.hip[0] + Q.ux * Q.T * a + Q.nx * b * Q.fa, S.hip[1] + Q.uy * Q.T * a + Q.ny * b * Q.fa]; }
// a cabeça fica baixa, quase no peito: o pescoço não existe
function ipuHeadC(S) { return [lerp(S.neck[0], S.head[0], 0.94), lerp(S.neck[1], S.head[1], 0.94)]; }

function ipuMakeWhiskers() {
  const out = [];
  for (let i = 0; i < IPU_WHISKER_N; i++) {
    const up = i < 3 ? -1 : 1, k = i % 3;
    out.push({ i, up, rest: up * (8 + k * 12), a: up * (8 + k * 12), va: 0, len: 26 + (2 - k) * 5 });
  }
  return out;
}

function ipuAttach(view) {
  const ex = {
    F: null, S: null, t: 0, heat: 0, jolt: 0, sniff: 0, shake: 0, step: 0, gulp: 0, breath: 0,
    mane: IPU_MANE_LEN.map(L => new PhysRope(IPU_MANE_NODES, L, { grav: 1700, damp: 0.955, floor: 0 })),
    anchors: IPU_MANE_AT.map(() => [0, 0]),
    whiskers: ipuMakeWhiskers(),
    belly: { x: 0, y: 0, vx: 0, vy: 0, ox: 0, oy: 0, ready: false },
    drops: [], seed: 17,
  };
  const rnd = () => { ex.seed = (ex.seed * 16807) % 2147483647; return (ex.seed - 1) / 2147483646; };
  // gota nova (pinga de uma ponta da crina, da mão ou do queixo)
  ex.drip = (x, y, vx = 0, vy = 0, r = 2.6) => {
    if (ex.drops.length >= IPU_DROP_MAX) ex.drops.shift();
    ex.drops.push({ x, y, vx: vx + (rnd() - 0.5) * 30, vy, r: r * (0.7 + rnd() * 0.6), life: 1, land: 0 });
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    const s = S.R.s, Q = ipuFrame(S);
    if (live) { ex.t++; ex.jolt *= 0.9; ex.shake *= 0.93; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    // a Golfada enche o papo (até o cuspe, no quadro 14) e o Fôlego Fundo enche a barriga: só leitura do estado
    const mv = F.st === 'attack' ? F.mv : null;
    const gulpW = mv === 'SN' && F.mf < 14 ? clamp((F.mf - 2) / 10, 0, 1) : 0;
    const breathW = mv === 'SB' && F.mf < 52 ? clamp((F.mf - 4) / 40, 0, 1) : 0;
    ex.gulp += (gulpW - ex.gulp) * (gulpW > ex.gulp ? 0.35 : 0.5);
    ex.breath += (breathW - ex.breath) * (breathW > ex.breath ? 0.2 : 0.3);
    // fareja: o gesto solto e a guarda de alerta mexem os bigodes
    const fid = view.m45Idle && view.m45Idle.fid && view.m45Idle.fidW > 0.2 ? view.m45Idle.fid.f.anim : '';
    const sniffing = F.anim === 'fid.ipuSniff' || fid === 'fid.ipuSniff' || F.anim === 'intro' && F.af > 118 && F.af < 140;
    ex.sniff += ((sniffing ? 1 : 0) - ex.sniff) * 0.15;
    if (live && (fid === 'fid.ipuShake' || (F.anim === 'intro' && F.af > 94 && F.af < 112))) ex.shake = Math.min(1, ex.shake + 0.12);
    ipuManeStep(ex, S, Q, s, live, rnd);
    ipuWhiskerStep(ex, live);
    ipuBellyStep(ex, S, Q, live);
    ipuDropsStep(ex, live);
  };
  // apanhou: a crina e os bigodes chicoteiam, a barriga balança, a água espirra
  ex.hit = (e, dmg) => {
    const m = 220 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of ex.mane) r.kick(e.px !== undefined ? e.px : ex.anchors[0][0], e.py !== undefined ? e.py : ex.anchors[0][1], d * m, -m * 0.4, 220);
    for (const w of ex.whiskers) w.va += (rnd() - 0.5) * 40 + d * 12;
    ex.belly.vx += d * m * 0.5; ex.belly.vy -= m * 0.3;
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
    for (let i = 0; i < 4; i++) { const a = ex.anchors[i * 2] || ex.anchors[0]; ex.drip(a[0], a[1], d * (120 + rnd() * 200), -200 - rnd() * 260, 3.2); }
  };
  ex.recoil = () => { ex.belly.vy += 160; };
  ex.land = (v) => {
    ex.belly.vy += Math.min(900, v * 0.45);
    for (const r of ex.mane) r.kick(ex.anchors[3][0], ex.anchors[3][1], 0, v * 0.3, 200);
    for (let i = 0; i < 3; i++) ex.drip(ex.anchors[i * 3][0], ex.anchors[i * 3][1], (rnd() - 0.5) * 260, -120 - rnd() * 200, 3);
  };
  return ex;
}

// a crina: presa nas costas; sacudindo (fid.ipuShake) ela chicoteia para os lados e espirra
function ipuManeStep(ex, S, Q, s, live, rnd) {
  for (let i = 0; i < IPU_MANE_N; i++) {
    const a = ipuAt(S, Q, IPU_MANE_AT[i], -S.R.tw * 0.44);
    ex.anchors[i][0] = a[0]; ex.anchors[i][1] = a[1];
    const r = ex.mane[i];
    r.seg = IPU_MANE_LEN[i] * s / (IPU_MANE_NODES - 1);
    if (live && ex.shake > 0.05) {
      const k = Math.sin(ex.t * 1.3 + i) * ex.shake;
      r.kick(a[0], a[1], k * 900 * Q.f, -200 * ex.shake, 160);
    }
    r.step(a, null, live);
    // pinga: cada ponta solta uma gota de tempos em tempos (mais ao sacudir)
    if (live && rnd() < 0.018 + ex.shake * 0.25) {
      const tip = r.pts[IPU_MANE_NODES - 1];
      ex.drip(tip[0], tip[1], (tip[0] - r.old[IPU_MANE_NODES - 1][0]) / DT * 0.5, 40);
    }
  }
}
// bigodes: molas angulares que voltam ao lugar; farejando, tremem rápido
function ipuWhiskerStep(ex, live) {
  if (!live) return;
  for (const w of ex.whiskers) {
    const tremble = ex.sniff * Math.sin(ex.t * 1.9 + w.i * 2.1) * 9;
    const want = w.rest + tremble + ex.jolt * w.up * 6;
    w.va += ((want - w.a) * 0.32 - w.va * 0.28);
    w.a += w.va;
  }
}
// papo e barriga: seguem o peito com atraso (mola mole e pesada)
function ipuBellyStep(ex, S, Q, live) {
  const B = ex.belly, c = ipuAt(S, Q, 0.4, S.R.tw * 0.5);
  if (!B.ready) { B.x = c[0]; B.y = c[1]; B.ready = true; }
  if (live) {
    const k = 120, z = 7;
    B.vx += ((c[0] - B.x) * k - B.vx * z) * DT;
    B.vy += ((c[1] - B.y) * k - B.vy * z) * DT;
    B.x += B.vx * DT; B.y += B.vy * DT;
    if (Math.hypot(c[0] - B.x, c[1] - B.y) > 200) { B.x = c[0]; B.y = c[1]; B.vx = B.vy = 0; }
  }
  B.ox = clamp(B.x - c[0], -12, 12); B.oy = clamp(B.y - c[1], -12, 12);
}
// gotas: caem com gravidade e somem no chão (um anelzinho e mais nada)
function ipuDropsStep(ex, live) {
  if (!live) return;
  for (const d of ex.drops) {
    if (d.land > 0) { d.land += DT * 4; d.life -= DT * 4; continue; }
    d.vy += 2200 * DT; d.x += d.vx * DT; d.y += d.vy * DT; d.life -= DT * 0.4;
    if (d.y >= -1) { d.y = -1; d.land = 0.01; }
  }
  ex.drops = ex.drops.filter(d => d.life > 0);
}
