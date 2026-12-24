// Vista do motor 3.0: a mistura de animações vira o ALVO de um corpo em cadeia (src/v3/body.js);
// o corpo inclina contra a própria aceleração (antecipação ao arrancar, embalo ao frear), veste
// tecido com física (capa, saia, faixas), deixa rastros largos de movimento (smears) nas armas,
// mãos e pés quando chicoteiam, e recua um pouco quando o próprio golpe acerta. Cada personagem
// pode pendurar um aparelho próprio no corpo físico (look.attach: marionete, correntes...).
'use strict';

const V3_SMEAR_MIN = 520;   // velocidade (relativa ao quadril) a partir da qual o rastro largo aparece
const V3_SMEAR_MAX = 2200;  // velocidade em que ele fica cheio
const V3_SMEAR_N = 9;       // quadros de histórico usados no rastro
const V3_LEAN_HZ = 3.4, V3_LEAN_Z = 0.42, V3_LEAN_K = 0.00045, V3_LEAN_MAX = 12;

// pontas que deixam rastro largo: [ponta, base, fração da base para o meio, largura relativa]
const V3_SMEAR_PTS = [['tip', 'butt', 0.3, 1], ['swTip', 'swBase', 0, 0.9], ['puppet', 'hF', 0.5, 1.1], ['sigil', 'hF', 0.45, 0.9], ['hF', 'eF', 0.4, 0.7], ['hB', 'eB', 0.4, 0.6], ['fF', 'kF', 0.35, 0.8], ['fB', 'kB', 0.35, 0.8]];

class FighterViewV3 extends FighterViewV2 {
  makeBody(R) { return new ChainBody(R); }
  // pontos de extensão do motor 4: troca de animação e retoque do esqueleto já simulado
  animTarget(F, tgt) {
    const C = this.C;
    if (F.anim === 'idle') this.idlePose(tgt);
    else if (F.anim === 'walk' || F.anim === 'run') this.locoPose(F, F.anim === 'run', tgt);
    else {
      const A = C.anims[F.anim];
      if (A) sampleAnim(A, F.af, tgt);
      else tgt.set(C.seed);
    }
  }
  mixPose(F, tgt) {
    const C = this.C;
    if (F.anim !== this.curAnim || F.aseq !== this.curSeq) {
      this.from.set(this.disp);
      const A = C.anims[F.anim];
      this.blendN = A ? Math.max(1, A.blend) : (F.anim === 'idle' ? 8 : 6);
      this.blendT = 0;
      this.curAnim = F.anim; this.curSeq = F.aseq;
    }
    if (this.blendT < this.blendN) {
      this.blendT++;
      blendPose(this.from, tgt, Ease.sine(this.blendT / this.blendN), this.raw);
    } else this.raw.set(tgt);
  }
  skelDone() { /* o 3.0 não retoca o esqueleto */ }

  setChar(F) {
    const C = CHARS[F.char], R = C.R;
    this.body = this.makeBody(R);
    this.planter = new FootPlanter();
    this.rings = R.weapon === 'shakujo' ? new StaffRings() : null;
    this.chains = R.weapon === 'chains' ? new HellChains(C.look.chains, R) : null;
    this.cloths = (C.look.cloth || []).map(cfg => new Cloth(cfg, R));
    this.lean = 0; this.leanV = 0; this.prevVx = F.vx;
    this.extra = C.look.attach ? C.look.attach(this) : null;
    FighterView.prototype.setChar.call(this, F);
  }

  // o próprio golpe acertou: a arma e o braço recuam um pouco no impacto (o corpo sente o peso do golpe)
  recoil(e) {
    const m = 180 + Math.min(e.dmg || 30, 120) * 4, p = this.bodyPt(e.px, e.py);
    this.body.jolt(p[0], p[1], -(e.dir || 1) * m * 0.45, -m * 0.12);
    if (this.extra && this.extra.recoil) this.extra.recoil(e);
  }

  impulse(e, dmg) {
    FighterView.prototype.impulse.call(this, e, dmg);
    const m = 300 + Math.min(dmg, 160) * 7.5, p = this.bodyPt(e.px, e.py);
    this.body.hit(p[0], p[1], (e.dir || 1) * m, -m * (e.launch ? 0.9 : 0.35));
    if (this.extra && this.extra.hit) this.extra.hit(e, dmg);
  }

  // escondido (F.hideT > 0, gancho genérico de apresentação): o lutador some sem trocar de animação e volta aos poucos
  // (o Smeu engole o oponente). A sombra no chão some junto (S.hideK, lido em drawShadow)
  applyHide(F) {
    const to = F.hideT > 0 ? 1 : 0;
    if (!to && !this.hideK) return;
    this.hideK = approach(this.hideK || 0, to, 0.25);
    this.disp[PX.vis] *= 1 - this.hideK;
  }
  // tamanho (F.sizeK, gancho genérico): o corpo físico continua no tamanho do rig e o esqueleto desenhado cresce em volta da
  // âncora no chão, como as caixas da simulação (worldBox). Pano, cordas, aparelho, rastros e efeitos leem as juntas já no
  // tamanho certo; S.R vira um rig escalado (largura dos membros, cabeça) e S.k guarda o fator
  applySize(F, S) {
    if (this.hideK) S.hideK = this.hideK;
    const k = F.sizeK || 1;
    this.sizeK = k;
    if (k === 1) return;
    const ax = F.x + this.shakeX, ay = F.y;
    this.sizeAt = [ax, ay];
    for (const j of SKEL_JOINTS) { const p = S[j]; if (p) S[j] = [ax + (p[0] - ax) * k, ay + (p[1] - ay) * k]; }
    const map = A => A.map(p => [ax + (p[0] - ax) * k, ay + (p[1] - ay) * k]);
    for (const c of SKEL_CURVES) if (S[c]) S[c] = c === 'chainX' ? S[c].map(map) : map(S[c]);
    if (!this.rigK || this.rigK.k !== k) {
      const R = this.R, R2 = Object.assign({}, R);
      for (const n of ['s', 'torso', 'ua', 'fa', 'th', 'sh', 'hr', 'lw', 'tw', 'spearLen', 'swordLen']) R2[n] = R[n] * k;
      this.rigK = { k, R: R2 };
    }
    S.R = this.rigK.R; S.k = k;
  }
  // ponto do mundo no referencial do corpo físico (que fica no tamanho do rig)
  bodyPt(x, y) {
    const k = this.sizeK || 1, a = this.sizeAt;
    return k === 1 || !a ? [x, y] : [a[0] + (x - a[0]) / k, a[1] + (y - a[1]) / k];
  }

  // inclinação contra a aceleração: arranca inclinado para trás (antecipação) e freia para a frente
  stepLean(F) {
    const ax = (F.vx - this.prevVx) / DT;
    this.prevVx = F.vx;
    const face = Math.sign(this.face) || 1;
    const kick = Math.abs(ax) < 60000 ? clamp(-ax * face * V3_LEAN_K, -5, 5) : 0;
    const w = TAU * V3_LEAN_HZ;
    this.leanV += (-w * w * this.lean - 2 * V3_LEAN_Z * w * this.leanV) * DT + kick;
    this.lean = clamp(this.lean + this.leanV * DT, -V3_LEAN_MAX, V3_LEAN_MAX);
  }

  step(F, frozen) {
    const C = this.C;
    this.t++;
    this.hurt = F.hpMax ? clamp(1 - (F.hp / F.hpMax) * 2.2, 0, 1) : 0;
    this.outline = F.armorT ? '#ff8a2a' : null;
    if (frozen && this.hitShake > 0) { this.hitShake--; this.shakeX = (this.t % 2 ? 1 : -1) * (this.hitAmp || 4); }
    else { this.shakeX = 0; if (!frozen) this.hitShake = 0; }
    this.flash = Math.max(0, this.flash - 0.14);
    const ice = F.st === 'frozen';
    const live = !frozen && !ice;
    if (ice) this.disp[PX.tint] = Math.min(1, this.disp[PX.tint] + 0.25);
    else {
      const tgt = this.tgt;
      this.animTarget(F, tgt);
      for (let i = 0; i < NP; i++) if (IS_WRAP[i]) tgt[i] = unwrapNear(tgt[i], this.disp[i]);
      tgt[PX.turn] = unwrapTurn(tgt[PX.turn], this.disp[PX.turn]);
      this.mixPose(F, tgt);
      this.disp.set(this.raw);
      this.applyHide(F);
      if (live) this.stepLean(F);
      // a inclinação entra só no alvo desenhado (as hitboxes continuam vindo da pose)
      this.disp[VI.ln] += this.lean;
      this.disp[VI.hx] -= this.lean * 0.5;
      this.face = approach(this.face, F.face, 0.28);
    }
    this.lastX = F.x;
    const fx = Math.abs(this.face) < 0.06 ? 0.06 * sgn(this.face || F.face) : this.face;
    const T = solvePose(this.disp, this.R, F.x, F.y, fx);
    T.P = Float32Array.from(this.disp);
    if (!ice) this.planter.update(F, T, this.body, this.R);
    this.body.step(F, T, live);
    const S = this.body.skel(T, this.shakeX);
    this.applySize(F, S);
    this.skelDone(F, S, live);
    if (this.body.shortImpact) {
      S.swBase = S.hF;
      S.swTip = [S.hF[0] + this.body.shortImpact[0], S.hF[1] + this.body.shortImpact[1]];
    } else if (T.swTip && T.swBase) {
      const h = Math.hypot(T.swBase[0] - T.hB[0], T.swBase[1] - T.hB[1]) < 1 ? S.hB : S.hF;
      S.swBase = h; S.swTip = [h[0] + T.swTip[0] - T.swBase[0], h[1] + T.swTip[1] - T.swBase[1]];
    }
    // lâmina curta num lutador com tamanho próprio: o vetor da pose (T, no tamanho do rig) cresce junto
    if (S.swTip && this.sizeK && this.sizeK !== 1) S.swTip = [S.swBase[0] + (S.swTip[0] - S.swBase[0]) * this.sizeK, S.swBase[1] + (S.swTip[1] - S.swBase[1]) * this.sizeK];
    if (this.chains) this.chains.step(F, T, S, live, this.shakeX);
    if (this.extra) this.extra.step(F, T, S, live, this.shakeX);
    for (const cl of this.cloths) cl.step(S, F, live, this.t / 60);
    S.whip = this.body.whip;
    this.Sprev = this.S;
    const trailTo = F.st === 'attack' || F.st === 'cine' ? 1 : (C.anims[F.anim] || {}).trail || TRAIL_LOCO;
    this.trailK = approach(this.trailK, trailTo, 0.12);
    S.trail = this.trailK;
    this.S = S;
    if (!this.Sprev) this.Sprev = S;
    this.hist.unshift(S);
    if (this.hist.length > 16) this.hist.pop();
    this.stepAccessories(F, S);
    if (!frozen) this.bleed(F, S);
    if (this.rings && S.tip && !frozen) {
      const shake = this.rings.step(S.tip);
      if (shake > 22 && this.rings.cool === 0 && typeof Sound !== 'undefined') { Sound.sfx('jingle', clamp(shake / 60, 0.25, 0.9)); this.rings.cool = 9; }
    }
    if (this.rings) S.rings = this.rings.a;
  }

  // ---------- desenho ----------
  // atrás do corpo: tecidos de trás e os rastros largos de movimento
  drawBehind(ctx, S, env) {
    for (const cl of this.cloths) if (cl.cfg.layer !== 'front') drawCloth(ctx, cl, this.shakeX, S.P[PX.vis]);
    this.drawSmears(ctx, S, env);
  }
  // sobre o corpo (saias, faixas da frente)
  drawOver(ctx, S) {
    for (const cl of this.cloths) if (cl.cfg.layer === 'front') drawCloth(ctx, cl, this.shakeX, S.P[PX.vis]);
  }

  // rastro largo: um leque entre o caminho da ponta e o do meio do membro/arma, na cor do
  // personagem com o miolo branco, que só aparece quando a ponta chicoteia de verdade
  drawSmears(ctx, S) {
    const H = this.hist;
    if (H.length < 4 || S.P[PX.vis] < 0.5) return;
    const K = (S.trail ?? 1) * (this.C.look.smear === undefined ? 1 : this.C.look.smear);
    if (K <= 0.01) return;
    const rgb = this.C.look.smearRGB || this.C.look.glowRGB || '255,255,255';
    const N = Math.min(V3_SMEAR_N, H.length);
    const relSpeed = (nm) => {
      const a = H[0], b = H[1];
      if (!a[nm] || !b[nm]) return 0;
      return Math.hypot((a[nm][0] - a.hip[0]) - (b[nm][0] - b.hip[0]), (a[nm][1] - a.hip[1]) - (b[nm][1] - b.hip[1])) * 60;
    };
    ctx.save();
    ctx.lineJoin = 'round';
    for (const [tipN, baseN, mixU, wk] of V3_SMEAR_PTS) {
      if (!S[tipN] || !S[baseN]) continue;
      const a = clamp((relSpeed(tipN) - V3_SMEAR_MIN) / (V3_SMEAR_MAX - V3_SMEAR_MIN), 0, 1) * K * wk;
      if (a <= 0.02) continue;
      const hs = H.slice(0, N).filter(s => s[tipN] && s[baseN]);
      if (hs.length < 3) continue;
      const tips = catmullPts(hs.map(s => s[tipN]), 2);
      const mids = catmullPts(hs.map(s => [lerp(s[baseN][0], s[tipN][0], mixU), lerp(s[baseN][1], s[tipN][1], mixU)]), 2);
      const n = Math.min(tips.length, mids.length);
      // camada colorida (larga), depois o miolo branco mais fino
      for (let k = 0; k < n - 1; k++) {
        const f = 1 - k / (n - 1);
        ctx.fillStyle = `rgba(${rgb},${a * f * 0.45})`;
        poly(ctx, [tips[k], tips[k + 1], mids[k + 1], mids[k]]); ctx.closePath(); ctx.fill();
      }
      const core = tips.map((p, i) => [lerp(mids[Math.min(i, n - 1)][0], p[0], 0.75), lerp(mids[Math.min(i, n - 1)][1], p[1], 0.75)]);
      for (let k = 0; k < n - 1; k++) {
        const f = 1 - k / (n - 1);
        ctx.fillStyle = `rgba(255,255,255,${a * f * f * 0.6})`;
        poly(ctx, [tips[k], tips[k + 1], core[k + 1], core[k]]); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
}

// cada personagem escolhe o motor da vista (2 = corpo físico, 3 = corpo em cadeia + pano, 4 = Kairos, 4.5 = Kinesis,
// 5 = MoveGo); ?motor=3, 4, 45 ou 5 na URL força esse motor no elenco inteiro (para comparar)
const VIEW_FORCED = typeof location !== 'undefined' ? (/[?&]motor=(45|[345])/.exec(location.search) || [])[1] : null;
function makeFighterView(F, slot) {
  const C = CHARS[F.char];
  const eng = VIEW_FORCED ? Number(VIEW_FORCED) : (C && C.engine) || 1;
  if (eng === 5 && typeof FighterViewV5 !== 'undefined') return new FighterViewV5(F, slot);
  if ((eng === 4.5 || eng === 45) && typeof FighterViewV45 !== 'undefined') return new FighterViewV45(F, slot);
  if (eng >= 4 && typeof FighterViewV4 !== 'undefined') return new FighterViewV4(F, slot);
  if (eng >= 3) return new FighterViewV3(F, slot);
  if (eng === 2) return new FighterViewV2(F, slot);
  return new FighterView(F, slot);
}
