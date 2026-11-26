// Vista do motor 4.5 "Kinesis": herda o 4.0 inteiro (inércia nas emendas, locomoção por peso, espaçamento,
// reações por região, corpo de pano) e acrescenta os princípios de animação regulados por lutador e por golpe:
// contra-pose no preparo, passagem do ponto, arrasto, arcos, peso, amassar e esticar, transições por par de
// estados, pose de ar, freada, parado vivo, reações de impacto e pausa viva. Perfil em defineMotion (v45-motion.js).
// Nos quadros ativos do golpe o alvo é exatamente o do sampleAnim: as hitboxes e o desenho batem.
'use strict';

const M45_LOCO = new Set(['idle', 'walk', 'run']);
const M45_AIR_ANIMS = new Set(['jump', 'jumpB', 'fall']);
const M45_HURT = new Set(['hitstun', 'juggle', 'stagger', 'gbreak', 'parried', 'ko', 'koDown', 'down', 'knockdown', 'cineVictim', 'grabbed']);
const M45_GUARD = new Set(['block', 'blockstun', 'parry']);
const M45_HOLD_CH = ['hip.0', 'hip.1', 'ln', 'hd', 'hF.0', 'hF.1', 'hB.0', 'hB.1', 'fF.0', 'fF.1', 'fB.0', 'fB.1'].map(n => PX[n]);
const M45_LAND_SQ = 0.0026;     // queda em u/s vira velocidade de amassar no pouso
const M45_JUMP_SQ = 0.0022;     // subida em u/s vira velocidade de esticar na decolagem
const M45_D4_IDX = [PX.ln, PX.hd, PX['hip.1'], PX['hip.0']];  // canais das camadas aditivas do 4.0

// assentar no impacto: o corpo em cadeia do 4.0 chega ao 1º quadro ativo atrasado (a velocidade do preparo), e quando o
// golpe acerta nesse quadro o hitstop começa antes do passo de física: o desenho congela o último quadro do preparo pelo
// hitstop inteiro, longe da hitbox. No 4.5 o preparo segura e solta de uma vez (snap, contra-pose), então esse atraso
// cresce. Aqui, só no quadro do impacto, as juntas andam uma fração do caminho até a pose do golpe; a velocidade que
// sobra segue (o chicote e a passagem do ponto continuam). O resto do golpe é a física do 4.0 sem mudança.
const M45_SETTLE_LIVE = 0.6;   // 1º ativo sem contato: fração do caminho até a pose
const M45_SETTLE_HIT = 0.85;   // hitstop começando num ativo: o quadro congelado é o do impacto
const M45_HIP_STEP = 32;       // passo máximo do quadril desenhado por quadro no preparo (unidades da pose)
const M45_SETTLE_KEEP = 0.3;   // quanto da velocidade de chegada continua depois de assentar (o chicote segue sem derivar)
const M45_SETTLE = typeof KairosBody === 'undefined' ? null : class M45Body extends KairosBody {
  constructor(R) { super(R); this.m45Seq = -1; this.m45Off = false; }
  step(F, T, live) {
    const freeze = this.wasLive && !live;
    super.step(F, T, live);
    if (this.m45Off || !this.ready || F.st !== 'attack' || !F.mv) return;
    const mv = moveOf(F);
    if (!mv || F.mf < mv.s || F.mf >= mv.s + mv.a) return;
    let w = 0;
    if (freeze) w = M45_SETTLE_HIT;
    else if (live && this.m45Seq !== F.aseq) w = M45_SETTLE_LIVE;
    if (live || freeze) this.m45Seq = F.aseq;
    if (w > 0) this.m45Settle(F, w);
  }
  m45Settle(F, w) {
    const k = 1 - w * (1 - M45_SETTLE_KEEP);
    for (let i = 0; i < this.names.length; i++) {
      const j = this.names[i], P = this.p[j], Q = this.t[j], V = this.v[j], O = this.o[j];
      P[0] += (Q[0] - P[0]) * w; P[1] += (Q[1] - P[1]) * w;
      V[0] *= k; V[1] *= k; O[0] = P[0]; O[1] = P[1];
    }
    // misturar duas posições encurta ossos e a haste da arma: as restrições do próprio corpo devolvem os comprimentos
    for (let it = 0; it < 6; it++) this.solve(F, false, false, it === 5);
  }
};

class FighterViewV45 extends FighterViewV4 {
  makeBody(R) { return M45_SETTLE ? new M45_SETTLE(R) : super.makeBody(R); }

  setChar(F) {
    // o setChar do 3.0 já dá um passo de pose: as camadas do 4.5 precisam existir antes
    const C = CHARS[F.char];
    this.m45F = F; this.m45Live = false;
    this.m45Base = m45Profile(F.char); this.m45Prof = this.m45Base; this.m45MvKey = null;
    this.m45Tmp = new Float32Array(NP); this.m45Tmp2 = new Float32Array(NP);
    this.m45Idle = new IdleLayer(m45Seed(F.char, this.slot)); this.m45Idle.tmp = new Float32Array(NP);
    this.m45React = new ReactLayer(); this.m45Antic = new AnticLayer(); this.m45Over = new OverLayer();
    this.m45Sq = new SquashSpring(); this.m45SqK = 0; this.m45Seen = [];
    this.m45Turn = new VecSpring(1, 3.2, 0.5);
    this.m45Info = m45MoveInfo(C);
    this.m45Poses = this.m45PosesOf(C);
    this.m45AirW = [0, 1, 0];
    this.m45PrevTgt = Float32Array.from(C.seed); this.m45LastVel = new Float32Array(NP); this.m45Hold = new Float32Array(NP);
    this.m45HeldN = 0; this.m45HoldSeq = -1;
    this.m45Cat = 'idle'; this.m45D4 = new Float32Array(4);
    this.m45WasAir = F.y < -1; this.m45Vy = F.vy || 0; this.m45Anim = F.anim; this.m45Face = F.face;
    this.m45OverSeq = -1; this.m45Gait = 0; this.m45LastX = F.x;
    this.m45PrevHip = new Float32Array(2); this.m45PrevHipAseq = -1;
    super.setChar(F);
  }

  // poses citadas no perfil (ar, freada, alerta): poses normais do lutador, sobre a pose de guarda
  m45PosesOf(C) {
    const P = this.m45Base, lib = C.lib || {};
    const get = n => (n && lib[n] ? poseOverlay(C.seed, lib[n]) : null);
    const air = [get(P.air.rise), get(P.air.apex), get(P.air.fall)];
    return { air: air.some(Boolean) ? air : null, brake: get(P.loco.brake), alert: get(P.idle.alert.pose) };
  }

  // o oponente de verdade (na luta); fora dela, quem o teste ou a vitrine pendurar em view.foe
  m45Foe(F) {
    if (typeof G !== 'undefined' && G && G.M && G.M.fighters && G.M.fighters[this.slot] === F) return G.M.fighters[1 - this.slot];
    return this.foe || null;
  }

  m45Active(F) {
    if (F.st !== 'attack' || !F.mv) return false;
    const mv = moveOf(F);
    return !!mv && F.mf >= mv.s && F.mf < mv.s + mv.a;
  }

  step(F, frozen) {
    this.m45F = F;
    this.m45Live = !frozen && F.st !== 'frozen';
    const key = F.st === 'attack' ? F.mv : null;
    if (key !== this.m45MvKey) { this.m45MvKey = key; this.m45Prof = m45Profile(F.char, key); }
    if (this.m45Live) this.m45Events(F);
    super.step(F, frozen);
  }

  // decolagem, pouso, dash, virada e passagem do ponto: detectados por comparação de estado
  m45Events(F) {
    const P = this.m45Base, sq = P.squash * (0.7 + 0.3 * P.weight), air = F.y < -1;
    if (this.m45WasAir && !air && this.m45Vy > 300) {
      this.m45Sq.kick(-Math.min(this.m45Vy, 2600) * M45_LAND_SQ * sq, 0, -1);
      if (P.weight !== 1) this.aHipY.kick(this.m45Vy * K4_LAND_DIP * (P.weight - 1));
    }
    if (!this.m45WasAir && air && (F.vy || 0) < -300) this.m45Sq.kick(-F.vy * M45_JUMP_SQ * sq, 0, -1);
    if (F.anim !== this.m45Anim && (F.anim === 'dash' || F.anim === 'backdash' || F.anim === 'airdash' || F.anim === 'airdashB')) this.m45Sq.kick(3.2 * sq, 1, 0);
    if (F.face !== this.m45Face && this.m45Face !== undefined) this.m45Turn.kick(0, -F.face * 160);
    this.m45WasAir = air; this.m45Anim = F.anim; this.m45Face = F.face;
    if (air) this.m45Vy = F.vy || 0;
    // passagem do ponto: primeiro quadro depois dos ativos
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F);
      if (mv && F.mf >= mv.s + mv.a && F.mf < mv.s + mv.a + 3 && this.m45OverSeq !== F.aseq) {
        this.m45OverSeq = F.aseq;
        this.m45Over.kick(this.m45Info.get(F.mv), this.m45Prof);
      }
    }
    this.m45Sq.step(DT);
    this.m45React.step(true);
    this.m45Over.step(true);
    this.m45Turn.step(DT);
    this.m45Idle.step(this, F, P, true);
    if (Math.abs(F.x - this.m45LastX) < 200) this.m45Gait += Math.abs(F.x - this.m45LastX) / (118 * this.R.s);
    this.m45LastX = F.x;
  }

  animTarget(F, tgt) {
    const P = this.m45Prof;
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F), A = this.C.anims[F.anim];
      if (mv && A && mv.animId === F.anim) {
        const active = F.mf >= mv.s && F.mf < mv.s + mv.a;
        const t = active ? F.af : m45Spaced(F.af, mv.s, mv.a, mv.s + mv.a + mv.r, P.snap, P.weight);
        sampleAnim(A, t, tgt);
        if (!active) {
          // o arrasto some nos 3 quadros antes do primeiro ativo (o impacto é a pose exata)
          const taper = F.mf < mv.s ? clamp((mv.s - F.mf - 1) / 3, 0, 1) : 1, Q = this.m45Tmp2;
          Q.set(tgt);
          m45Overlap(A, t, tgt, P.follow * taper, P.lead, this.m45Tmp);
          m45ArcSample(A, t, tgt, P.arc * taper);
          // quem bate chega na hora: a ponta do golpe sai do arrasto e do arco ao longo da metade final do preparo (o
          // resto do corpo continua atrasado). Atrasada até 3 quadros do impacto, ela chegava embalada e passava da
          // hitbox nos ativos (Holy KF: pé 12-17u além)
          if (F.mf < mv.s) {
            const d = this.m45Info.get(F.mv);
            const w = 1 - clamp((mv.s - F.mf - 1) / Math.max(3, mv.s * 0.5), 0, 1);
            if (d && w > 0) m45TipToward(tgt, Q, d.foot, w);
          }
          // o pé pousa na hora; o quadril atrasado não estica a perna plantada além do que a pose na hora esticava
          // olha adiante no tempo da animação: na recuperação (sai rápido) um quadro anda vários da animação
          const rate = active ? 1 : Math.max(1, m45Spaced(F.af + 1, mv.s, mv.a, mv.s + mv.a + mv.r, P.snap, P.weight) - t);
          m45PlantFeet(A, t, tgt, Q, P.follow * taper * M45_FOLLOW_MAX, rate);
          // na saída dos ativos os pés também entram no arrasto aos poucos (3 quadros), como antes do impacto: o pé que
          // volta para o chão chega enquanto o corpo em cadeia ainda segue a pose no mundo
          const out = F.mf - mv.s - mv.a;
          if (out >= 0 && out < 3) m45FeetToward(tgt, Q, 1 - out / 3);
          m45KeepFeet(tgt, Q[VI.hx], Q[VI.hy], this.R, F);
          if (F.mf < mv.s) this.m45HipStep(tgt);
        }
        if (this.m45Live) { this.m45PrevHip[0] = tgt[VI.hx]; this.m45PrevHip[1] = tgt[VI.hy]; this.m45PrevHipAseq = F.aseq; }
        return this.m45Pre(F, tgt);
      }
    }
    if (F.st === 'cine') {
      const A = this.C.anims[F.anim];
      if (A) {
        sampleAnim(A, F.af, tgt);
        this.m45Tmp2.set(tgt);
        m45Overlap(A, F.af, tgt, P.follow, P.lead, this.m45Tmp);
        m45ArcSample(A, F.af, tgt, P.arc);
        m45PlantFeet(A, F.af, tgt, this.m45Tmp2, P.follow * M45_FOLLOW_MAX);
        m45KeepFeet(tgt, this.m45Tmp2[VI.hx], this.m45Tmp2[VI.hy], this.R, F);
        return this.m45Pre(F, tgt);
      }
    }
    super.animTarget(F, tgt);
    if (M45_LOCO.has(F.anim)) this.m45Loco(F, tgt);
    else if (F.st === 'air' && M45_AIR_ANIMS.has(F.anim)) m45AirPose(tgt, F.vy || 0, P, this.m45Poses.air, this.m45AirW, clamp((F.af - 3) / 5, 0, 1) * 0.75);
    else if (F.anim === 'brake') this.m45Brake(F, tgt);
    return this.m45Pre(F, tgt);
  }

  // no preparo o quadril desenhado anda no máximo M45_HIP_STEP por quadro: o snap junta num quadro só quedas de 50u+
  // (rasteira LD da Nauta: −63 → −7) e o corpo em cadeia do 4.0 dobra o joelho de trás para o lado errado e arrasta a
  // perna pelos ativos. O que sobra fica para o quadro seguinte; no 1º ativo o alvo é o exato
  m45HipStep(tgt) {
    if (this.m45PrevHipAseq !== this.m45F.aseq) return;
    const px = this.m45PrevHip[0], py = this.m45PrevHip[1], dx = tgt[VI.hx] - px, dy = tgt[VI.hy] - py, d = Math.hypot(dx, dy);
    if (d <= M45_HIP_STEP) return;
    tgt[VI.hx] = px + dx * M45_HIP_STEP / d; tgt[VI.hy] = py + dy * M45_HIP_STEP / d;
  }

  m45Pre(F, tgt) {
    const h = this.m45Base.hooks;
    if (h.pre) h.pre(this, F, tgt);
  }

  // balanço do tronco, quique do quadril e o quadril indo para cima do pé de apoio
  m45Loco(F, tgt) {
    const L = this.m45Base.loco, w = this.m45Base.weight;
    const speed = Math.abs(F.vx || 0), walkK = clamp(speed / K4_WALK_SPEED, 0, 1);
    if (walkK < 0.01) return;
    const ph = this.m45Gait * TAU, dir = (F.vx || 0) * F.face >= 0 ? 1 : -1;
    tgt[VI.ln] += Math.sin(ph) * L.sway * walkK + (L.lean - 1) * clamp(speed / 60, 0, 5) * dir;
    tgt[VI.hy] -= Math.abs(Math.cos(ph)) * L.bob * walkK;
    const pl = this.planter;
    if (pl && pl.on) {
      const ft = pl.feet[0].sw ? (pl.feet[1].sw ? null : pl.feet[1]) : pl.feet[0];
      if (ft) tgt[VI.hx] += clamp((ft.x - F.x) * F.face / this.R.s * 0.2, -6, 6) * walkK * (0.5 + 0.5 * w);
    }
  }

  // freada com derrapagem: o corpo vai para trás e desce, ou para a pose própria do perfil
  m45Brake(F, tgt) {
    const env = clamp(1 - F.af / 12, 0, 1), B = this.m45Poses.brake;
    if (B) { for (let i = 0; i < NP; i++) if (!IS_HOLD[i]) tgt[i] = lerp(tgt[i], B[i], env * 0.8); return; }
    tgt[VI.ln] -= 6 * env * this.m45Base.weight; tgt[VI.hy] += 5 * env;
  }

  idlePose(out) {
    super.idlePose(out);
    const F = this.m45F;
    if (!this.m45Idle || !F || F.st === 'cine') return;
    this.m45Idle.apply(this, F, out, this.m45Base, this.m45Foe(F));
  }

  // tabela de transições por par de estados ('idle>walk', '*>hitstun', 'air>land') e meia-vida pelo peso
  m45Category(F) {
    if (F.st === 'attack') return 'attack';
    if (F.st === 'cine') return 'cine';
    if (M45_LOCO.has(F.anim)) return F.anim;
    if (F.anim === 'land') return 'land';
    if (F.anim === 'dash' || F.anim === 'backdash') return 'dash';
    if (M45_HURT.has(F.st)) return 'hitstun';
    if (M45_GUARD.has(F.st)) return 'block';
    if (F.st === 'air' || F.st === 'airdash' || F.st === 'wall' || F.y < -1) return 'air';
    return F.anim;
  }

  mixPose(F, tgt) {
    if (F.anim !== this.curAnim || F.aseq !== this.curSeq) {
      const A = this.C.anims[F.anim], B = this.m45Base.blend;
      let n = A ? Math.max(1, A.blend) : (F.anim === 'idle' ? 8 : 6);
      const to = this.m45Category(F), from = this.m45Cat;
      const v = B[from + '>' + to] ?? B['*>' + to] ?? B[from + '>*'];
      if (typeof v === 'number') n = Math.max(1, v);
      const nf = n * (0.75 + 0.25 * this.m45Base.weight);
      this.mixer.transition(tgt, nf);
      // a meia-vida das juntas fica fracionária (o peso vale), mas a mistura simples conta quadros inteiros: com um
      // fim fracionário ela parava em Ease.sine(>1) e os canais não inerciais ficavam escalados (~0,7) até a próxima troca
      this.mixer.simpleN = Math.max(1, Math.round(nf));
      this.curAnim = F.anim; this.curSeq = F.aseq; this.m45Cat = to;
    }
    super.mixPose(F, tgt);
  }

  // as camadas do 4.0 também congelam no hitstop: repete o que elas somaram no último quadro vivo
  m45Base4(F) {
    const P = this.raw, D = this.m45D4, ix = M45_D4_IDX;
    if (this.m45Live) {
      for (let k = 0; k < 4; k++) D[k] = P[ix[k]];
      super.addLayers(F);
      for (let k = 0; k < 4; k++) D[k] = P[ix[k]] - D[k];
    } else for (let k = 0; k < 4; k++) P[ix[k]] += D[k];
  }

  addLayers(F) {
    this.m45Base4(F);
    const P = this.raw, live = this.m45Live, active = this.m45Active(F), cine = F.st === 'cine';
    const bx = P[VI.hx], by = P[VI.hy];
    if (active) { this.m45Over.reset(); this.m45Antic.reset(); }
    else if (!cine) {
      const mv = F.st === 'attack' && F.mv ? moveOf(F) : null;
      if (live || !mv) this.m45Antic.update(F, mv, mv && this.m45Info.get(F.mv), this.m45Prof);
      this.m45Antic.apply(P);
      this.m45Over.apply(P);
      this.m45React.apply(P);
      P[VI.hd] += this.m45Turn.x[0];
    }
    this.m45StepHold(F, live, active);
    if (!active) {
      // a pausa viva não desliza o pé que está no chão
      const pF = P[VI.fFy] >= -2, pB = P[VI.fBy] >= -2;
      for (const i of M45_HOLD_CH) if (!(pF && (i === VI.fFx || i === VI.fFy)) && !(pB && (i === VI.fBx || i === VI.fBy))) P[i] += this.m45Hold[i];
    }
    if (!active) m45KeepFeet(P, bx, by, this.R, F);
    const h = this.m45Base.hooks;
    if (h.post) {
      // nos ativos o gancho do perfil não mexe no giro nem no quadril: é a pose das hitboxes
      const r = P[VI.rot], hx = P[VI.hx], hy = P[VI.hy];
      h.post(this, F, P);
      if (active) { P[VI.rot] = r; P[VI.hx] = hx; P[VI.hy] = hy; }
    }
  }

  // pausa viva: quando o alvo para depois de andar, a pose continua um pouco na direção em que vinha
  m45StepHold(F, live, active) {
    const H = this.m45Hold, V = this.m45LastVel, T = this.tgt, prev = this.m45PrevTgt;
    if (!live) return;
    const loco = M45_LOCO.has(F.anim) || F.st === 'frozen';
    if (active || loco || F.aseq !== this.m45HoldSeq) {
      this.m45HoldSeq = F.aseq; this.m45HeldN = 0;
      for (const i of M45_HOLD_CH) { H[i] *= active ? 0 : 0.6; V[i] = 0; prev[i] = T[i]; }
      return;
    }
    let sum = 0;
    for (const i of M45_HOLD_CH) sum += Math.abs(T[i] - prev[i]);
    const held = sum < 0.08, k = this.m45Prof.hold * M45_HOLD_DRIFT;
    this.m45HeldN = held ? this.m45HeldN + 1 : 0;
    const grow = 1 - Math.exp(-this.m45HeldN / 6);
    for (const i of M45_HOLD_CH) {
      const d = T[i] - prev[i];
      prev[i] = T[i];
      if (held) H[i] = V[i] * k * grow * 3;
      else { if (sum > 0.5) V[i] = clamp(d, -12, 12); H[i] *= 0.6; }
    }
  }

  impulse(e, dmg) {
    super.impulse(e, dmg);
    const fs = Math.sign(this.face) || 1, dl = (e.dir || 1) * fs, P = this.m45Base;
    this.m45React.hit(dl, dmg, P, e.h === 'high');
    this.m45Sq.kick(-Math.min(1.6, 0.5 + dmg / 60) * 2.6 * P.squash, 1, 0);
    if (P.hooks.react) P.hooks.react(this, e, dmg);
  }

  onBlock(e) {
    const fs = Math.sign(this.face) || 1;
    this.m45React.guard((e.dir || 1) * fs, e.dmg || 20, this.m45Base);
    this.m45Sq.kick(-0.9 * this.m45Base.squash, 1, 0);
  }

  onBounce(e) {
    this.m45Sq.kick(-Math.min(2600, e.v || 1200) * M45_LAND_SQ * this.m45Base.squash * 1.2, 0, -1);
    this.m45React.body.kick(1, 220 * this.m45Base.react.splat);
  }

  onSplat(e) {
    if (e.ptype) return; // quique de projétil na parede, não do corpo
    const fs = Math.sign(this.face) || 1, toWall = (e.side || 1) * fs;
    this.m45Sq.kick(-3.6 * this.m45Base.squash * this.m45Base.react.splat, 1, 0);
    this.m45React.splat(toWall, this.m45Base);
  }

  skelDone(F, S, live) {
    super.skelDone(F, S, live);
    this.m45SqK = this.m45SquashNow(F);
    if (this.m45SqK) {
      const sq = this.m45Sq, vert = Math.abs(sq.ay) > Math.abs(sq.ax);
      const px = S.hip[0], py = vert ? Math.max(S.fF[1], S.fB[1]) : S.hip[1];
      m45Squash(S, this.m45SqK, sq.ax, sq.ay, px, py, this.m45Seen);
    }
    const h = this.m45Base.hooks;
    if (h.skel) h.skel(this, F, S, live);
  }

  // amassar valendo agora: zero na cinemática e nos ativos, e some nos 2 quadros antes do primeiro ativo
  m45SquashNow(F) {
    if (F.st === 'cine' || this.m45Active(F)) return 0;
    let k = this.m45Sq.k;
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F);
      if (mv && F.mf < mv.s) k *= clamp((mv.s - F.mf - 1) / 2, 0, 1);
    }
    return Math.abs(k) < 1e-4 ? 0 : clamp(k, -M45_SQUASH_MAX, M45_SQUASH_MAX);
  }
}
