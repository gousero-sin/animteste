// Perfil de movimento da Astra no motor 4.5: PRECISÃO. A mão puxa e o corpo segue (lead 'hand'); estocadas em linha reta
// (arc baixo), arcos largos só na capa e nos chutes; pouca passagem do ponto (ela para onde mira) e a pausa viva segura a pose.
// A mira é a antecipação: antes de todo golpe longo ela leva a luneta ao olho por dois ou três quadros (gancho pre, que só
// mexe antes dos ativos). A capa e a ponta do chapéu fazem o arrasto que o corpo não faz. Só apresentação.
'use strict';

// golpes longos: a luneta vai ao olho no começo do preparo
const AST_SIGHT_MOVES = new Set(['H', 'HF', 'LF', 'SN', 'SF', 'JS', 'HD', 'LCF', 'L2']);
const AST_SIGHT_CH = ['hF.0', 'hF.1', 'hB.0', 'hB.1', 'hd', 'sa', 'sg', 'aux'].map(n => PX[n]);
let AST_SIGHT_POSE = null;
function astSightPose() {
  if (!AST_SIGHT_POSE && typeof CHARS !== 'undefined' && CHARS.astra) AST_SIGHT_POSE = poseOverlay(CHARS.astra.seed, CHARS.astra.lib.astSight);
  return AST_SIGHT_POSE;
}

// sem os arquivos v45 carregados (vistas até o 4.0, como no teste do motor), não há perfil a registrar
if (typeof defineMotion === 'function') {
defineMotion('astra', {
  weight: 0.9, snap: 1.6, antic: 0.6, over: 0.2, follow: 0.5, lead: 'hand', arc: 0.4, squash: 0.35, hold: 0.8,
  blend: { 'idle>walk': 6, 'walk>idle': 8, 'attack>idle': 9, '*>hitstun': 2, 'air>land': 3, '*>block': 3, 'land>idle': 7 },
  air: { rise: 'astRise', apex: 'astApex', fall: 'astFall', apexV: 250 },
  loco: { sway: 2, bob: 2.4, brake: 'astBrake', lean: 1.1 },
  idle: {
    breath: { amp: 0.9, period: 3.6 },
    shift: { amp: 3, period: 8 },
    alert: { dist: 260, lean: -2, pose: 'astAlert' },
    fidgets: [{ anim: 'fid.astMeasure', every: [110, 200] }, { anim: 'fid.astHat', every: [150, 250] }, { anim: 'fid.astLens', every: [130, 220] }],
  },
  react: { pop: 1, arms: 0.9, guard: 1.1, splat: 1 },
  moves: {
    // estocadas: retas, de uma vez, e ela para onde mirou
    L1: { antic: 0.3, snap: 2, arc: 0.1, over: 0.1 },
    L2: { arc: 0.15, over: 0.1 },
    LF: { arc: 0.1, antic: 0.7, hold: 1 },
    HF: { arc: 0.1, antic: 0.8, over: 0.15, hold: 1 },
    SF: { arc: 0.05, antic: 0.9, snap: 2.2, over: 0.1, hold: 1 },
    SN: { arc: 0.1, antic: 0.7, hold: 1 },
    LC: { arc: 0.08, snap: 2 },
    LCF: { arc: 0.08, snap: 2, hold: 1 },
    // o arco meridiano e o zênite: o braço desenha a linha do céu
    H: { arc: 0.3, antic: 0.8, lead: 'hand' },
    SU: { arc: 0.25, snap: 2.2, antic: 0.4 },
    HU: { arc: 0.5, antic: 0.7, lead: 'hand' },
    // paralaxe: o passo para trás é leve, o golpe sai inteiro
    HD: { weight: 0.7, antic: 0.9, over: 0.3 },
    HB: { arc: 0.7, lead: 'hand', follow: 0.7 },
    // chutes e capa: arcos largos, o pé ou o peito puxam, a capa arrasta
    K: { arc: 0.8, lead: 'foot', follow: 0.7 },
    KF: { arc: 0.7, lead: 'foot' },
    KD: { arc: 0.8, lead: 'foot' },
    KU: { arc: 0.6, lead: 'foot', squash: 0.5 },
    KB: { arc: 0.9, lead: 'hip', follow: 0.9, over: 0.35 },
    LB: { arc: 0.9, lead: 'chest', follow: 0.9 },
    KC: { arc: 0.85, lead: 'foot', follow: 0.7 },
    KCB: { arc: 1, follow: 0.9, lead: 'hip' },
    LCB: { arc: 0.9, follow: 0.9, lead: 'chest' },
    JSD: { arc: 0.9, follow: 0.9, squash: 0.6 },
    JH: { arc: 0.6, weight: 1.1, over: 0.3 },
  },
  hooks: {
    // a mira: nos primeiros quadros do preparo dos golpes longos a luneta sobe ao olho e o corpo para; sai antes dos ativos
    pre(view, F, tgt) {
      if (F.st !== 'attack' || !F.mv || !AST_SIGHT_MOVES.has(F.mv)) return;
      const mv = moveOf(F), P = astSightPose();
      // a mira some antes do último terço do preparo: a lança (corpo físico) precisa desses quadros para chegar ao
      // primeiro ativo onde a hitbox está (soltando a 2 quadros, a ponta chegava a 100-140u do lugar)
      const end = mv ? mv.s - Math.max(2, Math.round(mv.s * 0.35)) : 0;
      if (!mv || !P || mv.s < 6 || F.mf >= end) return;
      const k = Math.min(1, F.mf / 3) * clamp((end - F.mf) / 3, 0, 1) * 0.65;
      if (k <= 0) return;
      for (const i of AST_SIGHT_CH) tgt[i] = lerp(tgt[i], P[i], k);
    },
    // apanhou: o chapéu chicoteia, a luneta recolhe e as estrelas da capa apagam um instante
    react(view, e, dmg) {
      const ex = view.extra;
      if (!ex) return;
      ex.telV -= 0.1 + Math.min(0.3, dmg / 300);
      for (let i = 0; i < ex.stars.length; i++) ex.stars[i] *= 0.4;
      ex.hat.kick(e.px, e.py - 120, (e.dir || 1) * (300 + dmg * 6), -260, 260);
    },
  },
});
}
