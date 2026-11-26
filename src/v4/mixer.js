// Motor 4.0 (Kairos): misturador de poses, no modelo do AnimationMixer do Three.js (ação, mistura por peso e
// camadas aditivas), mas sobre o vetor de pose do jogo, para rodar igual em Node e no navegador.
//  - Inércia na troca de animação: o corpo sai da pose antiga COM a velocidade que tinha, e a diferença decai
//    numa mola crítica. O crossfade do 3.0 zerava essa velocidade e o movimento "soluçava" na emenda.
//  - Locomoção por peso: parado, andar e correr se misturam conforme a velocidade real.
//  - Espaçamento: antecipação demora e explode no impacto; recuperação sai rápido e assenta devagar. Só muda o
//    tempo do desenho FORA dos quadros ativos: no impacto, a pose é exatamente a das hitboxes.
//  - Camadas aditivas com mola: reação ao golpe por região do corpo e peso da aterrissagem.
'use strict';

// parâmetros contínuos do corpo: passam pela inércia (os outros são chaves e transparências: mistura simples)
const K4_INERTIAL = new Set(['rot', 'hip.0', 'hip.1', 'ln', 'hd', 'hF.0', 'hF.1', 'hB.0', 'hB.1', 'fF.0', 'fF.1', 'fB.0', 'fB.1', 'sa', 'sg', 'sb', 'swa', 'ca', 'ba', 'pa']);
const K4_HALF_MIN = 0.018, K4_HALF_MAX = 0.12;  // meia-vida (s) da diferença entre animações
const K4_HALF_PER_FRAME = 0.3 * DT;             // meia-vida por quadro de mistura pedido pela animação
const K4_MAX_VEL = 2600;                        // limite do que a pose antiga passa adiante (unidades/s)
const K4_WALK_SPEED = 260, K4_RUN_SPEED = 620;  // velocidades em que o andar e a corrida valem por inteiro
const K4_LOCO_RATE = 0.16;                      // quão rápido os pesos da locomoção perseguem o alvo
const K4_SPACE_IN = 1.55;    // >1: a antecipação segura e solta de uma vez
const K4_SPACE_OUT = 1.7;    // >1: a recuperação sai depressa e assenta devagar

function k4Decay(x, v, halfLife, dt) {
  const w = (2 * Math.LN2) / Math.max(halfLife, 1e-4);
  const j1 = v + x * w, e = Math.exp(-w * dt);
  return [e * (x + j1 * dt), e * (v - j1 * w * dt)];
}

// Quadro do desenho para o quadro real do golpe: identidade nos ativos, curva no preparo e na recuperação.
function k4SpacedFrame(frame, s, a, end) {
  if (frame <= 0 || frame >= end) return frame;
  if (s > 1 && frame < s) return s * Math.pow(frame / s, K4_SPACE_IN);
  const out = s + a;
  if (frame > out && end > out) return out + (end - out) * (1 - Math.pow(1 - (frame - out) / (end - out), K4_SPACE_OUT));
  return frame;
}

class PoseMixer {
  constructor(seed) {
    this.off = new Float32Array(NP); this.offV = new Float32Array(NP);
    this.prevTgt = Float32Array.from(seed); this.out = Float32Array.from(seed);
    this.prevOut = Float32Array.from(seed); this.vel = new Float32Array(NP);
    this.fromSimple = Float32Array.from(seed);
    this.simpleN = 0; this.simpleT = 0;
    this.half = K4_HALF_MAX;
    this.inertial = new Uint8Array(NP);
    for (const n of K4_INERTIAL) if (PX[n] !== undefined) this.inertial[PX[n]] = 1;
    this.locoW = [1, 0, 0];   // pesos de parado, andar e correr
    this.tmpA = new Float32Array(NP); this.tmpB = new Float32Array(NP);
  }

  reset(pose) {
    this.off.fill(0); this.offV.fill(0); this.vel.fill(0);
    this.prevTgt.set(pose); this.out.set(pose); this.prevOut.set(pose);
    this.simpleN = 0;
  }

  // troca de animação: guarda a diferença e a velocidade que o corpo tinha
  transition(tgt, blendFrames) {
    this.half = clamp(blendFrames * K4_HALF_PER_FRAME, K4_HALF_MIN, K4_HALF_MAX);
    for (let i = 0; i < NP; i++) {
      if (!this.inertial[i]) continue;
      const d = IS_WRAP[i] ? wrap180(this.out[i] - tgt[i]) : this.out[i] - tgt[i];
      this.off[i] = d;
      this.offV[i] = clamp(this.vel[i], -K4_MAX_VEL, K4_MAX_VEL);
    }
    this.fromSimple.set(this.out);
    this.simpleN = Math.max(1, blendFrames); this.simpleT = 0;
  }

  mix(tgt, dt, out) {
    if (this.simpleT < this.simpleN) this.simpleT++;
    const w = this.simpleN ? Ease.sine(this.simpleT / this.simpleN) : 1;
    for (let i = 0; i < NP; i++) {
      if (this.inertial[i]) {
        const [x, v] = k4Decay(this.off[i], this.offV[i], this.half, dt);
        this.off[i] = x; this.offV[i] = v;
        out[i] = tgt[i] + x;
      } else if (w < 1) {
        out[i] = IS_HOLD[i] ? (w < 0.5 ? this.fromSimple[i] : tgt[i]) : lerp(this.fromSimple[i], tgt[i], w);
      } else out[i] = tgt[i];
      const d = IS_WRAP[i] ? wrap180(out[i] - this.prevOut[i]) : out[i] - this.prevOut[i];
      this.vel[i] = d / dt;
      this.prevOut[i] = out[i];
    }
    this.out.set(out);
  }

  // pesos de parado/andar/correr a partir da velocidade real, sem pulo entre as passadas
  locoWeights(speed, isRun) {
    const walk = clamp(speed / K4_WALK_SPEED, 0, 1);
    const run = isRun ? clamp((speed - K4_WALK_SPEED) / (K4_RUN_SPEED - K4_WALK_SPEED), 0, 1) : 0;
    const t = [1 - walk, walk * (1 - run), walk * run];
    for (let i = 0; i < 3; i++) this.locoW[i] += (t[i] - this.locoW[i]) * K4_LOCO_RATE;
    return this.locoW;
  }
}

// camada aditiva com mola: recebe chutes de velocidade e volta sozinha para zero
class AddSpring {
  constructor(hz, zeta) { this.w = TAU * hz; this.z = zeta; this.x = 0; this.v = 0; }
  kick(v) { this.v += v; }
  step(dt) {
    this.v += (-this.w * this.w * this.x - 2 * this.z * this.w * this.v) * dt;
    this.x += this.v * dt;
    return this.x;
  }
  reset() { this.x = 0; this.v = 0; }
}
