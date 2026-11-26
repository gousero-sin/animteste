// Aparelho de ShenHuan, o Guerreiro de Jade: tudo o que tem física própria pendurada no corpo e o estado de desenho do
// jade. As duas FITAS VERMELHAS da coroa (PhysRope) esvoaçam atrás da cabeça; a BORLA vermelha de crina pende sob a boca de
// dragão do guandao; os cordões de ouro do cinto carregam um pingente de jade. O nível de jade (F.shnJade) é suavizado aqui
// (as placas da armadura e o disco bi acendem por ele) e a vida baixa trinca e solta placas, com lascas do Kairos.
// Só apresentação: a simulação nunca lê nada daqui.
'use strict';

const SHN_PAL = {
  ink: '#0d1b15',                                  // contorno de tinta (verde quase preto)
  jadeHi: '#eef6e2', jadeLt: '#c9e8c2', jade: '#86cba0', jadeMd: '#52aa7c', jadeDk: '#27754f', jadeDeep: '#12452f',
  vein: '#e6f6e6', lit: '#dcffe6', litCore: '#ffffff',
  gold: '#d9a441', goldHi: '#f6d987', goldLo: '#8a6418',
  crimson: '#9b1c24', crimsonHi: '#c8434a', crimsonLo: '#5c0d14',
  white: '#efe7d6', whiteLo: '#c9bca2',
  trousers: '#2c2528', trousersHi: '#4a3e42',
  boot: '#211a1c', bootHi: '#3e3337',
  leather: '#3b2a1f', leatherHi: '#5f4633',
  skin: '#e0b68c', skinShade: '#b88a63', skinLine: '#2a160c', lip: '#8e4234', stubble: 'rgba(60,40,30,0.18)',
  hair: '#141013', hairHi: '#3e3337',
  lacquer: '#2d1416', lacquerHi: '#73402f', lacquerLo: '#120707',
  bronze: '#a8743a', bronzeHi: '#e2b26a', bronzeLo: '#563614',
  tassel: '#c0242e', tasselLo: '#76101a', tasselHi: '#e8545c',
};
const SHN_JADE_RGB = [134, 203, 160], SHN_JADE_DK_RGB = [39, 117, 79], SHN_GOLD_RGB = [217, 164, 65];
const SHN_RIB_N = 10, SHN_RIB_LEN = [104, 88];        // fitas da coroa
const SHN_TASSEL_LEN = 34;                           // borla de crina sob a lâmina
const SHN_BLADE = 60, SHN_MOUTH = 16;                // lâmina e boca de dragão (unidades sem escala)

// referencial do corpo: u (do quadril ao pescoço), n (para a frente do rosto), f = lado, fa = achatamento no giro
function shnFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
const shnAt = (S, Fr, a, b) => [S.hip[0] + Fr.ux * a + Fr.nx * b, S.hip[1] + Fr.uy * a + Fr.ny * b];
function shnHeadFrame(S) {
  const f = Math.sign(S.face) || 1, fa = Math.abs(S.face);
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa, ux, uy, nx: -uy * f, ny: ux * f };
}
// ponto da cabeça: lx para a frente do rosto, ly para baixo (em raios da cabeça)
function shnHeadPt(S, H, lx, ly) {
  const hr = S.R.hr, k = Math.max(0.5, H.fa);
  return [S.head[0] + H.nx * lx * hr * k - H.ux * ly * hr, S.head[1] + H.ny * lx * hr * k - H.uy * ly * hr];
}
// eixo do guandao: base no conto, u para a ponta, n para o lado do fio (o lado do fio acompanha o rosto)
function shnAxis(S) {
  if (!S.tip || !S.butt) return null;
  const bx = S.butt[0], by = S.butt[1], dx = S.tip[0] - bx, dy = S.tip[1] - by, L = Math.hypot(dx, dy) || 1;
  const f = Math.sign(S.face) || 1, ux = dx / L, uy = dy / L, nx = -uy * f, ny = ux * f;
  return { bx, by, ux, uy, nx, ny, f, L, s: S.R.s, P: (t, o = 0) => [bx + ux * t + nx * o, by + uy * t + ny * o] };
}
// 0..1 deterministico por nome (para escolher quais placas trincam e caem sem sortear a cada quadro)
function shnHash(n) {
  let h = 2166136261;
  for (let i = 0; i < n.length; i++) { h ^= n.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10007) / 10007;
}
// estrago na armadura pela vida: a partir de 30% perdida as placas trincam, a partir de 50% começam a cair
function shnArmorWear(F) {
  if (!F || !F.hpMax) return { crack: 0, lost: 0 };
  const hurt = 1 - clamp(F.hp / F.hpMax, 0, 1);
  return { crack: clamp((hurt - 0.3) / 0.45, 0, 0.6), lost: clamp((hurt - 0.5) / 0.4, 0, 0.34) };
}

const SHN_TRAIL_N = 6, SHN_TRAIL_ROOT = 0.58;
const SHN_TRAIL_ST = new Set(['attack', 'cine', 'intro', 'victory']);
function shnTrailStep(ex, F, S, A) {
  if (!A || !F || !SHN_TRAIL_ST.has(F.st)) { ex.trail.length = 0; ex.trailA *= 0.5; return; }
  const hx = S.hF[0], hy = S.hF[1], sF = (hx - A.bx) * A.ux + (hy - A.by) * A.uy;
  ex.trail.unshift({ hx, hy, a: Math.atan2(A.uy, A.ux), lt: A.L - sF, lr: A.L * SHN_TRAIL_ROOT - sF, hip: [S.hip[0], S.hip[1]] });
  if (ex.trail.length > SHN_TRAIL_N) ex.trail.pop();
  const c = ex.trail[0], d = ex.trail[1];
  if (!d) return;
  // a velocidade da ponta em relação ao quadril decide o quanto o rastro aparece
  const tip = h => [h.hx + Math.cos(h.a) * h.lt - h.hip[0], h.hy + Math.sin(h.a) * h.lt - h.hip[1]];
  const p0 = tip(c), p1 = tip(d), v = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) * 60;
  ex.trailA += (clamp((v - 480) / 1200, 0, 1) - ex.trailA) * 0.55;
}

function shnAttach(view) {
  const ex = {
    shn: true, F: null, S: null, t: 0, jade: 0.5, glow: 0, eye: 0, pulse: 0, lostSeen: 0, lastHp: -1,
    ribbons: SHN_RIB_LEN.map(len => new PhysRope(SHN_RIB_N, len, { grav: 860, damp: 0.955, floor: -2 })),
    tassel: new PhysRope(5, SHN_TASSEL_LEN, { grav: 1500, damp: 0.93, floor: -2 }),
    cords: [new PhysRope(5, 30, { grav: 1700, damp: 0.94 }), new PhysRope(5, 22, { grav: 1700, damp: 0.94 })],
    weaponSeen: false, lastHead: null, trail: [], trailA: 0,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    const tm = ex.t / 60, Fr = shnFrame(S), H = shnHeadFrame(S), f = Fr.f, s = S.R.s;
    // o jade: suave, para as placas acenderem uma a uma
    const want = F && F.shnJade !== undefined ? clamp(F.shnJade / 100, 0, 1) : 0.5;
    ex.jade += (want - ex.jade) * 0.12;
    ex.glow += (clamp(S.P[PX.glow], 0, 1) - ex.glow) * 0.25;
    ex.eye += ((S.P[PX.glow] > 0.35 ? 1 : 0) - ex.eye) * 0.2;
    ex.pulse *= 0.9;
    // teleporte (round novo, cena, corpo muito longe do último quadro): as cordas recomeçam penduradas
    const hp = S.head;
    if (ex.lastHead && Math.hypot(hp[0] - ex.lastHead[0], hp[1] - ex.lastHead[1]) > 90) {
      for (const r of ex.ribbons) r.ready = false;
      ex.tassel.ready = false; for (const c of ex.cords) c.ready = false;
    }
    ex.lastHead = [hp[0], hp[1]];
    // ---- as fitas da coroa: presas atrás do coque, voam para trás com o vento do movimento ----
    // na vitória, depois do conto bater no chão, o vento sopra as fitas para trás
    const wind = F && F.anim === 'victory' && F.af > 66 ? 0.9 : 0;
    const spd = clamp(-(F && F.vx ? F.vx : 0) * f / 700, -1.2, 1.2) + wind;
    ex.ribbons.forEach((r, i) => {
      r.step(shnHeadPt(S, H, -0.5 - i * 0.08, -1.0 + i * 0.12), null, live);
      if (!live) return;
      const P = r.pts;
      for (let k = 2; k < P.length; k++) {
        const u = k / P.length;
        P[k][0] += (-f * (0.12 + spd * 0.32) + Math.sin(tm * 2.2 + i * 1.7 + k * 0.6) * 0.16) * u;
        P[k][1] += Math.cos(tm * 1.7 + i + k * 0.5) * 0.06 * u - 0.05 * u;
      }
    });
    // ---- a borla sob a boca de dragão: some com a arma e renasce presa quando ela volta ----
    const A = shnAxis(S);
    if (!A) ex.weaponSeen = false;
    else {
      if (!ex.weaponSeen) { ex.tassel.ready = false; ex.weaponSeen = true; }
      ex.tassel.step(A.P(A.L - (SHN_BLADE + SHN_MOUTH + 2) * s, -3 * s), null, live);
    }
    // ---- o rastro da lâmina: por quadro, o pivô (mão da frente), o ângulo da haste e as distâncias da ponta e do começo da
    // lâmina; entre quadros o desenho interpola o ÂNGULO, então a borda segue o arco de verdade (nada de cordas retas)
    if (live) shnTrailStep(ex, F, S, A); else ex.trailA *= 0.9;   // no hitstop o rastro congela e vai sumindo
    // ---- cordões de ouro com o pingente de jade, presos no cinto ----
    const knot = shnAt(S, Fr, 9 * s, S.R.tw * 0.62 * Math.max(0.5, Fr.fa));
    ex.cords[0].step(knot, null, live);
    ex.cords[1].step([knot[0] - f * 4 * s, knot[1] + 1], null, live);
    // ---- placas que caem com a vida baixa: lascas e uma placa inteira girando ----
    if (live && F && F.hpMax) {
      const w = shnArmorWear(F);
      const lost = Math.floor(w.lost * 30);
      if (F.hp > ex.lastHp && ex.lastHp >= 0 && F.hp >= F.hpMax * 0.99) ex.lostSeen = 0;   // round novo
      if (lost > ex.lostSeen) {
        const n = lost - ex.lostSeen;
        ex.lostSeen = lost;
        const at = shnAt(S, Fr, S.R.torso * 0.5, S.R.tw * 0.4);
        if (typeof Particles !== 'undefined') Particles.burst(PT.DEBRIS, at[0], at[1], 4 + n * 2, { dir: -90, spread: 160, speed: 260, size: 4, life: 1.1, drag: 0.6, grav: 1500, spin: 16, rgb: SHN_JADE_RGB });
        if (typeof Kairos !== 'undefined' && Kairos.gl) Kairos.debris('shnPlate', at[0], at[1], n, { dir: -90, spread: 140, speed: 300, size: 7, life: 2.2, colors: [0x86cba0, 0xc9e8c2, 0x52aa7c], z: 20, vz: 60 });
      }
      ex.lastHp = F.hp;
    }
  };
  ex.hit = (e, dmg) => {
    const m = 260 + Math.min(dmg, 140) * 6, d = e.dir || 1;
    for (const r of ex.ribbons) r.kick(e.px, e.py, d * m, -m * 0.5, 240);
    ex.tassel.kick(e.px, e.py, d * m * 0.8, -m * 0.4, 200);
    for (const c of ex.cords) c.kick(e.px, e.py, d * m * 0.6, -m * 0.3, 160);
  };
  ex.recoil = () => { ex.pulse = 1; };
  return ex;
}
