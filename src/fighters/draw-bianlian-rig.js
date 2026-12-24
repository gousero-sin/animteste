// Mei: aparelho físico da vista (só apresentação; nada daqui volta para a simulação nem decide alcance).
//  - MANGAS-D'ÁGUA (水袖): duas PhysRope de 6 nós presas no punho dourado de cada braço. Pendem com peso de seda,
//    arrastam atrás do golpe e estalam para a frente no gesto (kick). Depois do passo cada elo é puxado para no máximo
//    1,1× o natural. No preparo do SN (quadros 5 a 9) e nas poses de cortina (canal aux) a manga da frente sobe e cobre
//    o rosto: o caminho-alvo tem o mesmo comprimento da manga, então o véu nunca estica o pano.
//  - PLUMAS DE FAISÃO (翎子): duas PhysRope de 8 nós saindo do alto do toucado. Guardam a forma do arco (cada nó é puxado
//    para a curva de descanso, mais firme perto da raiz), atrasam quando ela vira e balançam no golpe. No KO perdem a
//    forma e caem até tocar o chão.
//  - BARRA DO MANTO: duas abas angulares (frente e trás) de 3 segmentos presas na cintura, cada uma num cone de
//    ±1,15 rad; as coxas empurram as abas e a corrida as abre (o pano não atravessa a perna).
//  - POMPONS e BORLAS: molas pequenas no toucado e a borla da faixa dourada.
//  - O ROSTO: o que a vista mostra (a simulação guarda a escolha; a vitória troca de máscara a cada vez que ela ergue
//    a cabeça). Rede de segurança: valor não finito devolve o pano ao lugar e conta em resets.
'use strict';

const BLN_INK = '#130d1c';
const BLN_SLEEVE_N = 6, BLN_SLEEVE_LEN = 58, BLN_PLUME_N = 8, BLN_PLUME_LEN = 150, BLN_CLOTH_MAX = 1.1;
const BLN_PANEL_SEG = [18, 16, 13], BLN_PANEL_LIM = 1.15;
const BLN_VICTORY_FACES = ['red', 'blue', 'jade', 'ivory', 'gold'];

// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function blnVFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
const blnVAt = (S, fr, a, b) => [S.hip[0] + fr.ux * a + fr.nx * b, S.hip[1] + fr.uy * a + fr.ny * b];
const blnVMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
function blnVFwd(fr, dx, dy) { return Math.atan2(dx * fr.nx + dy * fr.ny, -(dx * fr.ux + dy * fr.uy)); }
function blnVDir(fr, phi) { const c = Math.cos(phi), s = Math.sin(phi); return [-fr.ux * c + fr.nx * s, -fr.uy * c + fr.ny * s]; }
const blnVTurned = S => { const t = ((S.P[PX.turn] % 2) + 2) % 2; return t > 0.5 && t < 1.5; };
const blnVWaist = s => 12 * s;
// referencial da cabeça: at(a, b) com a para cima da cabeça e b para a frente do rosto
function blnVHead(S) {
  const f = Math.sign(S.face) || 1, c = S.head;
  let ux = c[0] - S.neck[0], uy = c[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const at = (a, b) => [c[0] + ux * a - uy * f * b, c[1] + uy * a + ux * f * b];
  return { f, c, ux, uy, at, ang: Math.atan2(uy, ux) };
}
// o punho dourado: um pouco antes da mão, sobre o antebraço (de onde a manga-d'água cai)
const blnVCuff = (e, h) => blnVMix(e, h, 0.86);

// uma aba da barra do manto: dir = +1 a da frente, −1 a de trás
class BlnPanel {
  constructor(dir) { this.dir = dir; this.phi = [0, 0, 0]; this.v = [0, 0, 0]; this.pts = [[0, 0], [0, 0], [0, 0], [0, 0]]; this.ready = false; this.open = 0; }
  target(S, fr, F, aux) {
    const thF = blnVFwd(fr, S.kF[0] - S.hip[0], S.kF[1] - S.hip[1]), thB = blnVFwd(fr, S.kB[0] - S.hip[0], S.kB[1] - S.hip[1]);
    const run = clamp(Math.abs(F.vx || 0) / 610, 0, 1), trail = -clamp((F.vx || 0) * fr.f / 800, -0.55, 0.55);
    this.open = 0.1 + aux * 0.55 + run * 0.22;
    const t = this.dir > 0 ? Math.max(this.open + trail * 0.5, Math.max(thF, thB) + 0.2) : Math.min(-this.open + trail, Math.min(thF, thB) - 0.2);
    return clamp(t, -BLN_PANEL_LIM, BLN_PANEL_LIM);
  }
  step(S, fr, F, live, aux) {
    const t = this.target(S, fr, F, aux), s = S.R.s;
    if (!this.ready) { this.phi = [t, t, t]; this.v = [0, 0, 0]; this.ready = true; }
    else if (live) {
      for (let i = 0; i < 3; i++) {
        const want = i === 0 ? t : this.phi[i - 1] + (t - this.phi[i - 1]) * 0.5;
        this.v[i] += (want - this.phi[i]) * (0.3 - i * 0.06) - this.v[i] * 0.26;
        this.phi[i] = clamp(this.phi[i] + this.v[i], -BLN_PANEL_LIM, BLN_PANEL_LIM);
      }
    }
    const w = blnVWaist(s);
    this.pts[0] = blnVAt(S, fr, w, this.dir * 8 * s);
    for (let i = 0; i < 3; i++) {
      const d = blnVDir(fr, this.phi[i]), L = BLN_PANEL_SEG[i] * s;
      this.pts[i + 1] = [this.pts[i][0] + d[0] * L, Math.min(this.pts[i][1] + d[1] * L, -1)];
    }
  }
  kick(w) { for (let i = 0; i < 3; i++) this.v[i] += w * (0.6 + i * 0.25) * this.dir; }
  sane() { return this.pts.every(p => Number.isFinite(p[0]) && Number.isFinite(p[1])) && this.phi.every(Number.isFinite); }
}

// ---------- pano: elos presos a 1,1× e a rede de segurança ----------
function blnClampRope(R) {
  const P = R.pts, L = R.seg * BLN_CLOTH_MAX;
  for (let i = 1; i < R.n; i++) {
    const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dy);
    if (d > L) { P[i][0] = P[i - 1][0] + dx / d * L; P[i][1] = P[i - 1][1] + dy / d * L; }
  }
}
function blnRopeSane(R, a, far) {
  for (const p of R.pts) if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.hypot(p[0] - a[0], p[1] - a[1]) > far) return false;
  return true;
}
function blnSafeStep(ex, R, a, live, far) {
  R.step(a, null, live);
  blnClampRope(R);
  if (!blnRopeSane(R, a, far)) { R.ready = false; ex.resets++; R.step(a, null, false); blnClampRope(R); }
}

// ---------- o véu: a manga da frente sobe e cobre o rosto ----------
// quanto o véu cobre (0 a 1): o preparo do SN (quadros 5 a 9) e as poses de cortina (canal aux)
function blnVeilOf(F, S) {
  let v = clamp(S.P[PX.aux] || 0, 0, 1) * 0.92;
  if (F && F.st === 'attack' && (F.mv === 'SN' || F.mv === BLN_BLUE_ID)) {
    const m = F.mf;
    v = Math.max(v, m === 5 ? 0.45 : m === 6 ? 0.8 : m === 7 || m === 8 ? 1 : m === 9 ? 0.55 : m === 10 ? 0.2 : 0);
  }
  return v;
}
// o caminho da manga sobre o rosto: sobe do punho até a frente da cara e cai rente ao queixo (mesmo comprimento)
function blnVeilPath(S, R, cuff) {
  const H = blnVHead(S), r = S.R.hr, face = H.at(0.15 * r, 1.05 * r), out = [cuff.slice()];
  let p = cuff.slice(), toFace = Math.hypot(face[0] - p[0], face[1] - p[1]);
  const dx = (face[0] - p[0]) / (toFace || 1), dy = (face[1] - p[1]) / (toFace || 1);
  for (let i = 1; i < R.n; i++) {
    let step = R.seg;
    if (toFace > 0) {
      const go = Math.min(step, toFace);
      p = [p[0] + dx * go, p[1] + dy * go]; toFace -= go; step -= go;
    }
    if (step > 0) p = [p[0] + H.f * step * 0.18, p[1] + step * 0.98];
    out.push(p);
  }
  return out;
}

// ---------- as plumas: forma de arco guardada, atraso na virada, queda no KO ----------
function blnPlumeRoot(S, side) {
  const H = blnVHead(S), r = S.R.hr;
  return H.at(1.12 * r, (side > 0 ? 0.32 : -0.08) * r);
}
// a curva de descanso: sai para cima e um pouco para trás e arqueia para trás do corpo
function blnPlumeRest(S, R, root, side) {
  const H = blnVHead(S), out = [root.slice()];
  let ang = -0.32 - side * 0.12, p = root.slice();
  for (let i = 1; i < R.n; i++) {
    ang -= 0.2 + i * 0.035;
    const ux = H.ux * Math.cos(ang) + H.uy * H.f * Math.sin(ang), uy = H.uy * Math.cos(ang) - H.ux * H.f * Math.sin(ang);
    p = [p[0] + ux * R.seg, p[1] + uy * R.seg];
    out.push(p);
  }
  return out;
}
function blnStepPlume(ex, R, S, side, live, F) {
  const root = blnPlumeRoot(S, side), ko = F && (F.st === 'ko' || F.st === 'koDown');
  R.grav = ko ? 2400 : 380;
  R.step(root, null, live);
  if (live && !ko) {
    const rest = blnPlumeRest(S, R, root, side);
    for (let i = 1; i < R.n; i++) {
      const k = 0.2 * (1 - i / R.n * 0.62);
      R.pts[i][0] += (rest[i][0] - R.pts[i][0]) * k;
      R.pts[i][1] += (rest[i][1] - R.pts[i][1]) * k;
    }
  }
  blnClampRope(R);
  if (!blnRopeSane(R, root, BLN_PLUME_LEN * 3)) { R.ready = false; ex.resets++; R.step(root, null, false); blnClampRope(R); }
}

// ---------- o rosto que a vista mostra ----------
function blnViewFace(F) {
  if (!F) return 'red';
  if (F.anim === 'victory') return BLN_VICTORY_FACES[Math.floor((F.af || 0) / 42) % BLN_VICTORY_FACES.length];
  if (F.anim === 'intro' && (F.af || 0) < 40) return 'ivory';
  return (F.blnMask && F.blnMask.face) || 'red';
}

function blnLookAttach(view) {
  const ex = {
    F: null, S: null, t: 0, aux: 0, veil: 0, face: 'red', resets: 0,
    sleeves: [new PhysRope(BLN_SLEEVE_N, BLN_SLEEVE_LEN, { grav: 1100, damp: 0.93, floor: -2 }), new PhysRope(BLN_SLEEVE_N, BLN_SLEEVE_LEN, { grav: 1100, damp: 0.93, floor: -2 })],
    plumes: [new PhysRope(BLN_PLUME_N, BLN_PLUME_LEN, { grav: 380, damp: 0.9, floor: -2 }), new PhysRope(BLN_PLUME_N, BLN_PLUME_LEN, { grav: 380, damp: 0.9, floor: -2 })],
    tassel: new PhysRope(4, 30, { grav: 1500, damp: 0.94, floor: -2 }),
    panels: [new BlnPanel(1), new BlnPanel(-1)],
    pom: [{ x: 0, y: 0, vx: 0, vy: 0 }, { x: 0, y: 0, vx: 0, vy: 0 }], headLast: null,
  };
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S;
    if (live) ex.t++;
    ex.aux += (clamp(S.P[PX.aux] || 0, 0, 1) - ex.aux) * (live ? 0.35 : 0);
    ex.face = blnViewFace(F);
    const fr = blnVFrame(S);
    for (const pn of ex.panels) { pn.step(S, fr, F, live, ex.aux); if (!pn.sane()) { pn.ready = false; ex.resets++; pn.step(S, fr, F, false, 0); } }
    // as mangas: a de trás sempre pende; a da frente vira véu no preparo
    const cuffs = [blnVCuff(S.eF, S.hF), blnVCuff(S.eB, S.hB)];
    for (let i = 0; i < 2; i++) blnSafeStep(ex, ex.sleeves[i], cuffs[i], live, BLN_SLEEVE_LEN * 3);
    const veil = blnVeilOf(F, S);
    ex.veil += (veil - ex.veil) * (live ? 0.75 : 0);
    if (ex.veil < 0.02 && veil === 0) ex.veil = 0;
    if (ex.veil > 0.01) {
      const R = ex.sleeves[0], path = blnVeilPath(S, R, cuffs[0]), k = clamp(ex.veil, 0, 1);
      for (let i = 1; i < R.n; i++) { R.pts[i][0] += (path[i][0] - R.pts[i][0]) * k; R.pts[i][1] += (path[i][1] - R.pts[i][1]) * k; }
      blnClampRope(R);
    }
    for (let i = 0; i < 2; i++) blnStepPlume(ex, ex.plumes[i], S, i ? -1 : 1, live, F);
    blnSafeStep(ex, ex.tassel, blnVAt(S, fr, blnVWaist(S.R.s), 11 * S.R.s), live, 120);
    // os pompons: molas presas à cabeça (atrasam quando ela anda de repente)
    const hc = S.head;
    if (!ex.headLast) ex.headLast = hc.slice();
    if (live) for (const p of ex.pom) {
      p.vx += -(hc[0] - ex.headLast[0]) * 0.5 - p.x * 0.22 - p.vx * 0.25;
      p.vy += -(hc[1] - ex.headLast[1]) * 0.5 - p.y * 0.22 - p.vy * 0.25;
      p.x = clamp(p.x + p.vx, -6, 6); p.y = clamp(p.y + p.vy, -6, 6);
    }
    ex.headLast = hc.slice();
  };
  // o gesto: a manga estala para a frente (e a de trás acompanha mais devagar)
  ex.flick = (power, back = false) => {
    const S = ex.S;
    if (!S) return;
    const f = Math.sign(S.face) || 1, R = ex.sleeves[back ? 1 : 0], c = R.pts[0];
    R.kick(c[0], c[1], f * 700 * power, -240 * power, 160);
    ex.sleeves[back ? 0 : 1].kick(c[0], c[1], f * 260 * power, -90 * power, 160);
  };
  ex.hit = (e, dmg) => {
    const d = e.dir || 1, m = 220 + Math.min(dmg, 140) * 5, S = ex.S;
    for (const R of ex.sleeves) R.kick(R.pts[0][0], R.pts[0][1], d * m, -m * 0.5, 170);
    if (S) for (const R of ex.plumes) R.kick(S.head[0], S.head[1] - 60, d * m * 0.8, -m * 0.3, 200);
    for (const pn of ex.panels) pn.kick(0.05 + dmg / 900);
    for (const p of ex.pom) { p.vx += d * 2.5; p.vy -= 1.5; }
  };
  ex.recoil = e => { for (const p of ex.pom) p.vx -= 1.2 * (e && e.dir ? e.dir : 1); };
  ex.land = v => {
    for (const pn of ex.panels) pn.kick(Math.min(0.12, v / 9000));
    for (const R of ex.plumes) R.kick(R.pts[0][0], R.pts[0][1], 0, -Math.min(600, v * 0.4), 240);
  };
  return ex;
}
