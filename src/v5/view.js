// Vista do motor 5.0 (MoveGo): herda o 4.5 inteiro (mistura, princípios de animação, reações, pano, aparelhos) e troca
// o corpo de partículas pelo corpo articulado do MoveGo (src/movego/): quinze corpos rígidos, juntas que não se separam
// nem esticam, servos por junta e boneco de pano de verdade. O esqueleto que sai tem o mesmo formato de antes, então
// todos os desenhos de lutador funcionam sem mudança. Continua só apresentação: as hitboxes vêm da pose, e nos quadros
// ativos do golpe o desenho fica a no máximo MG_DEV_MAX da pose das hitboxes.
// Um lutador opta com `engine: 5`; ?motor=5 na URL força o elenco inteiro (para comparar).
'use strict';

const MG5_IMPULSE = 0.85;   // fração do impulso de golpe da vista que vira impulso no corpo físico
const MG5_JOLT = 0.6;       // e do tranco do próprio golpe

// estado do lutador → modo do corpo (src/movego/mg-rig.js, MG_MODES)
const MG5_MODE = {
  block: 'guard', parry: 'guard',
  hitstun: 'stun', blockstun: 'stun', gbreak: 'stun', parried: 'stun', stagger: 'stun', thaw: 'stun',
  grabbed: 'held', cineVictim: 'held',
  juggle: 'juggle', ko: 'ko', koDown: 'ko', knockdown: 'ko', down: 'down',
  getup: 'getup', tech: 'getup', airRecover: 'getup',
  cine: 'cine',
};

function mg5Mode(F) {
  if (F.st === 'attack') {
    const mv = moveOf(F);
    if (!mv) return 'stand';
    if (F.mf < mv.s) return 'antic';
    return F.mf < mv.s + mv.a ? 'active' : 'recover';
  }
  return MG5_MODE[F.st] || 'stand';
}

// corpo com a mesma interface do corpo em cadeia (src/v3/body.js) que as vistas, o plantador de pés e os aparelhos usam
class MoveGoBody {
  constructor(R) {
    this.R = R;
    this.longWeapon = LONG_WEAPONS.has(R.weapon);
    const wall = typeof WALL_FACE !== 'undefined' ? WALL_FACE : 0;
    this.rig = new MoveGoRig(R, { weaponMass: this.longWeapon ? (R.staffMass || 0.5) * 0.6 : 0, wall, carriesWeapon: this.longWeapon });
    this.p = {};
    for (const j of V2_JOINTS) this.p[j] = [0, 0];
    this.whip = 1; this.slam = 0; this.slamX = 0;
    this.shortImpact = null; this.bo = false;
    this.mode = 'stand';
    this.out = {};
  }
  // ready = false (efeitos que teleportam o corpo) faz o próximo passo recomeçar na pose
  get ready() { return this.rig.ready; }
  set ready(v) { if (!v) this.rig.ready = false; }

  reset(T) { this.rig.reset(T); this.sync(); }
  shift(dx, dy) { this.rig.W.shift(dx, dy, true); this.sync(); }

  // peças que soltam (MoveGoRig.detach/rejoin): parte b em MG_PARTS (MG_HEAD, MG_UAF...). A peça solta cai e rola com
  // física de verdade; o esqueleto de skel() a traz em S.free/S.starts. Só apresentação, como o resto do corpo
  detach(b, vx, vy, w) { return this.rig.detach(b, vx || 0, vy || 0, w || 0); }
  rejoin(b, k) { return this.rig.rejoin(b, k); }
  isFree(b) { return this.rig.isFree(b); }

  hit(px, py, vx, vy) { this.rig.hit(px, py, vx * MG5_IMPULSE, vy * MG5_IMPULSE); }
  jolt(px, py, vx, vy) { this.rig.jolt(px, py, vx * MG5_JOLT, vy * MG5_JOLT); }

  step(F, T, live) {
    this.lastT = T;
    this.mode = mg5Mode(F);
    this.rig.step(T, this.mode, { live, airborne: F.y < -1 });
    const st = this.rig.W.st;
    this.slam = live ? st[MG_H_SLAM] : 0;
    this.slamX = st[MG_H_SLAMX];
    this.sync();
  }

  // juntas da física (sem o tremor do impacto) para quem lê body.p (plantador de pés)
  sync() {
    if (!this.rig.ready) return;
    const o = this.rig.skel(this.out, 0, null);
    for (const j of V2_JOINTS) { this.p[j][0] = o[j][0]; this.p[j][1] = o[j][1]; }
  }

  skel(T, shakeX) {
    const S = { face: T.face, X: T.X, Y: T.Y, P: T.P, R: this.R };
    this.rig.skel(S, shakeX, this.rig.lengthsFrom(T));
    if (this.longWeapon && T.tip && T.butt) this.carryWeapon(T, S);
    S.mg = this.rig;
    return S;
  }

  // arma longa: vai presa à mão da frente, girando com o antebraço físico; se a pose segura com as duas mãos, o braço
  // de trás alcança o cabo por IK (os ossos continuam com o comprimento certo)
  carryWeapon(T, S) {
    S.butt = this.rig.carried(T, S, T.butt); S.tip = this.rig.carried(T, S, T.tip);
    const P = T.P;
    if (P && P[PX.sbw] > 0.5) {
      const L = mgHypot(S.tip[0] - S.butt[0], S.tip[1] - S.butt[1]) || 1, u = P[PX.sb] * this.R.s / L;
      const g = [S.butt[0] + (S.tip[0] - S.butt[0]) * u, S.butt[1] + (S.tip[1] - S.butt[1]) * u];
      const side = (T.hB[0] - T.sh[0]) * (T.eB[1] - T.sh[1]) - (T.hB[1] - T.sh[1]) * (T.eB[0] - T.sh[0]) >= 0 ? 1 : -1;
      const k = this.rig.lenK;
      const r = ik(S.sh[0], S.sh[1], g[0], g[1], this.R.ua * k[MG_UAB], this.R.fa * k[MG_FAB], side);
      S.eB = [r[0], r[1]]; S.hB = [r[2], r[3]];
    }
  }
}

// depuração (?mgdebug na URL): cápsulas coloridas pela força da junta (verde = 1, vermelho = 0), juntas no limite em
// amarelo, alvo da raiz e o desvio da pose nos quadros ativos
const MG5_DEBUG = typeof location !== 'undefined' && /[?&]mgdebug/.test(location.search);

function mg5DrawDebug(ctx, body, shakeX) {
  const rig = body.rig, W = rig.W;
  if (!rig.ready) return;
  const a = new Float64Array(2), b = new Float64Array(2);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < W.nb; i++) {
    const j = i === 0 ? -1 : i - 1;
    const str = j < 0 ? rig.rs[MG_RS_ROOT] : W.jget(j, MG_J_STR) * W.st[W.OG + W.jget(j, MG_J_GROUP)];
    W.endPoint(i, -1, a); W.endPoint(i, 1, b);
    ctx.strokeStyle = `hsla(${Math.round(mgClamp(str, 0, 1) * 120)}, 90%, 50%, 0.85)`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(a[0] + shakeX, a[1]); ctx.lineTo(b[0] + shakeX, b[1]); ctx.stroke();
  }
  for (let j = 0; j < W.nj; j++) {
    W.anchorWorld(j, a);
    let at = false;
    if (W.jget(j, MG_J_LIM) > 0) {
      const rel = W.relAngle(j), lo = W.jget(j, MG_J_LO), hi = W.jget(j, MG_J_HI);
      at = rel - lo < 0.03 || hi - rel < 0.03;
    }
    ctx.fillStyle = at ? '#ffd400' : '#ffffff';
    ctx.beginPath(); ctx.arc(a[0] + shakeX, a[1], at ? 3.5 : 2.2, 0, MG_TAU); ctx.fill();
  }
  const R0 = W.OR, tx = W.st[R0 + MG_R_TX] + shakeX, ty = W.st[R0 + MG_R_TY];
  ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(tx - 6, ty); ctx.lineTo(tx + 6, ty); ctx.moveTo(tx, ty - 6); ctx.lineTo(tx, ty + 6); ctx.stroke();
  W.endPoint(MG_HEAD, 1, a);
  ctx.fillStyle = '#ffffff'; ctx.font = '11px ui-monospace, Menlo, monospace'; ctx.textAlign = 'center';
  ctx.fillText(`${body.mode}${rig.dev ? ' desvio ' + rig.dev.toFixed(0) : ''}`, a[0] + shakeX, a[1] - 34);
  ctx.restore();
}

class FighterViewV5 extends FighterViewV45 {
  makeBody(R) { return new MoveGoBody(R); }

  drawTop(ctx) {
    if (MG5_DEBUG) mg5DrawDebug(ctx, this.body, this.shakeX || 0);
  }
}
