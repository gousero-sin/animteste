// Vista do motor 4.0 (Kairos): herda o 3.0 inteiro (corpo em cadeia, pano, rastros, aparelhos próprios) e troca a
// forma de chegar na pose: inércia nas emendas, locomoção por peso, espaçamento dos golpes e reações aditivas.
// Todo lutador do 3.0 funciona aqui sem mudar nada (`engine: 4` ou ?motor=4).
'use strict';

const K4_FLINCH_HEAD = 900, K4_FLINCH_LEAN = 620;  // força da reação (graus/s) por região atingida
const K4_LAND_DIP = 0.22;                          // queda em u/s vira velocidade de agachada no pouso
const K4_LAND_MIN = 500;                           // quedas mais lentas que isto não dobram os joelhos
const K4_STRETCH = 0.00016;                        // alongamento do membro por u/s da ponta
const K4_STRETCH_MAX = 0.2;                        // no máximo 20% do osso
const K4_STRETCH_MIN = 700;                        // abaixo disso a ponta fica como está
const K4_GUST = 0.55;                              // quanto do golpe recebido vira sopro no tecido
const K4_SLAM_DUST = 8;                            // partículas de poeira por baque
const K4_HEAD_TRACK = 0.1;                         // a cabeça acompanha o oponente (fração da diferença em graus)
const K4_HEAD_MAX = 9;
const K4_TIP_BASE = [['hF', 'eF', 'hPrev'], ['hB', 'eB', 'hbPrev'], ['fF', 'kF', 'fPrev'], ['fB', 'kB', 'fbPrev']];

class FighterViewV4 extends FighterViewV3 {
  makeBody(R) { return new KairosBody(R); }

  setChar(F) {
    // o setChar do 3.0 já dá um passo de pose: o misturador precisa existir antes
    this.mixer = new PoseMixer(CHARS[F.char].seed);
    this.aLean = new AddSpring(3.2, 0.34);   // tronco
    this.aHead = new AddSpring(4.6, 0.3);    // cabeça
    this.aHipY = new AddSpring(4.2, 0.42);   // agachada do pouso
    this.aHipX = new AddSpring(3.4, 0.45);   // empurrão do quadril
    this.wasAir = F.y < -1;
    this.lastVy = 0;
    this.tips = {};
    super.setChar(F);
  }

  // locomoção: mistura parado, andar e correr pelo peso; golpe: desenha no tempo espaçado
  animTarget(F, tgt) {
    if (F.anim === 'idle' || F.anim === 'walk' || F.anim === 'run') {
      const m = this.mixer, W = m.locoWeights(Math.abs(F.vx), F.anim === 'run');
      this.idlePose(tgt);
      const walkK = W[1] / Math.max(W[0] + W[1], 1e-3);
      if (walkK > 0.004) { this.locoPose(F, false, m.tmpA); for (let i = 0; i < NP; i++) if (!IS_HOLD[i]) tgt[i] = lerp(tgt[i], m.tmpA[i], walkK); }
      if (W[2] > 0.004) { this.locoPose(F, true, m.tmpB); for (let i = 0; i < NP; i++) if (!IS_HOLD[i]) tgt[i] = lerp(tgt[i], m.tmpB[i], W[2]); }
      return;
    }
    const A = this.C.anims[F.anim];
    if (!A) { tgt.set(this.C.seed); return; }
    let frame = F.af;
    if (F.st === 'attack' && F.mv) {
      const mv = moveOf(F);
      if (mv && mv.animId === F.anim) frame = k4SpacedFrame(F.af, mv.s, mv.a, mv.s + mv.a + mv.r);
    }
    sampleAnim(A, frame, tgt);
  }

  mixPose(F, tgt) {
    if (F.anim !== this.curAnim || F.aseq !== this.curSeq) {
      const A = this.C.anims[F.anim];
      this.mixer.transition(tgt, A ? Math.max(1, A.blend) : (F.anim === 'idle' ? 8 : 6));
      this.curAnim = F.anim; this.curSeq = F.aseq;
    }
    this.mixer.mix(tgt, DT, this.raw);
    this.addLayers(F);
  }

  // camadas aditivas: só no desenho, em cima da pose (as hitboxes não sentem)
  addLayers(F) {
    if (this.wasAir && F.y >= -1 && this.lastVy > K4_LAND_MIN) this.aHipY.kick(this.lastVy * K4_LAND_DIP);
    this.wasAir = F.y < -1;
    if (F.y < -1) this.lastVy = F.vy;
    const P = this.raw;
    P[VI.ln] += this.aLean.step(DT);
    P[VI.hd] += this.aHead.step(DT);
    P[VI.hy] += this.aHipY.step(DT);
    P[VI.hx] += this.aHipX.step(DT);
    // a cabeça acompanha o oponente quando não está em golpe
    if (F.st !== 'attack' && F.st !== 'cine' && typeof G !== 'undefined' && G.M) {
      const O = G.M.fighters[1 - this.slot];
      if (O) {
        const look = Math.atan2(O.y - F.y, Math.abs(O.x - F.x) + 120) / DEG;
        P[VI.hd] += clamp(look * K4_HEAD_TRACK * 3, -K4_HEAD_MAX, K4_HEAD_MAX);
      }
    }
  }

  // reação por região: cabeça joga para trás, barriga dobra para a frente, perna tira o apoio
  impulse(e, dmg) {
    super.impulse(e, dmg);
    const fs = Math.sign(this.face) || 1, dl = (e.dir || 1) * fs;
    const S = this.S;
    const rel = S ? clamp((S.hip[1] - e.py) / Math.max(1, S.hip[1] - S.head[1]), -0.4, 1.3) : 0.6;
    const force = Math.min(1.6, 0.35 + dmg / 70);
    if (rel > 0.85) { this.aHead.kick(dl * K4_FLINCH_HEAD * force); this.aLean.kick(dl * K4_FLINCH_LEAN * 0.55 * force); }
    else if (rel > 0.15) { this.aLean.kick(-dl * K4_FLINCH_LEAN * force); this.aHead.kick(-dl * K4_FLINCH_HEAD * 0.4 * force); this.aHipX.kick(dl * 220 * force); }
    else { this.aLean.kick(dl * K4_FLINCH_LEAN * 0.7 * force); this.aHipY.kick(180 * force); }
    for (const cl of this.cloths) clothGust(cl, (e.dir || 1) * dmg * K4_GUST * 8, -dmg * K4_GUST * 3);
  }

  // retoque final: alongamento das pontas em alta velocidade e poeira dos baques do corpo solto
  skelDone(F, S, live) {
    if (live) {
      for (const [tip, base, key] of K4_TIP_BASE) {
        if (tip === 'hF' && (S.tip || S.swTip)) continue;
        const P = S[tip], B = S[base], prev = this.tips[key];
        this.tips[key] = [P[0] - S.hip[0], P[1] - S.hip[1]];
        if (!prev || F.st !== 'attack') continue;
        const vx = (P[0] - S.hip[0] - prev[0]) / DT, vy = (P[1] - S.hip[1] - prev[1]) / DT, sp = Math.hypot(vx, vy);
        if (sp < K4_STRETCH_MIN) continue;
        const k = Math.min(K4_STRETCH_MAX, (sp - K4_STRETCH_MIN) * K4_STRETCH);
        S[tip] = [P[0] + (P[0] - B[0]) * k, P[1] + (P[1] - B[1]) * k];
      }
    }
    const slam = this.body.slam;
    if (slam > K4_SLAM_MIN && typeof Particles !== 'undefined' && typeof PT !== 'undefined' && PT.DUST !== undefined) {
      // o corpo físico fica no tamanho do rig: o baque vai para o mundo no tamanho do lutador (F.sizeK)
      const sx = this.sizeK && this.sizeK !== 1 && this.sizeAt ? this.sizeAt[0] + (this.body.slamX - this.sizeAt[0]) * this.sizeK : this.body.slamX;
      Particles.burst(PT.DUST, sx, -3, K4_SLAM_DUST, { dir: -90, spread: 170, speed: 120 + slam * 0.12, size: 14, life: 0.45, alpha: 0.3, grow: 1.6, drag: 3.5, flat: 0.4, rgb: typeof DUST_RGB !== 'undefined' ? DUST_RGB : [180, 180, 180] });
    }
  }
}
