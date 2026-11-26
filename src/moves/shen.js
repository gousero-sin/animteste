// Golpes de ShenHuan, o Guerreiro de Jade (dados) — a base: corte do crescente, volta do conto, estocada da boca do dragão,
// corte da lua cheia (carrega), avanço do general, lua que sobe, bota de jade e varrida do conto. Os outros ficam em
// shen-special.js (especiais, aéreos, supremo), shen-plus.js (direções, combo neutro, IA) e shen-combos.js (sequências).
//
// MECÂNICA DE ASSINATURA — A MURALHA DE JADE. Tudo é estado da simulação (determinístico, nada sorteado):
//  - JADE (F.shnJade, 0 a 100; o disco bi no peito e a HUD): começa o round em 50. Enche ao acertar (pelo dano dado), ao
//    defender (o jade absorve o impacto) e devagar com o tempo. Os especiais custam jade (`jade` no golpe; o ← muda de custo
//    com pilar de pé); sem jade, a recusa aparece (shnDeny).
//  - PILAR DE JADE (↓ + especial, PROJ.shnPillar): um cong quadrado brota do chão embaixo do oponente (até SHN_PILLAR_REACH)
//    ou à frente dele. Antes, a rachadura de aviso. A erupção lança (meio, bloqueável) e leva o oponente no topo enquanto
//    sobe. Depois fica de pé (SHN_PILLAR_LIFE quadros, até dois; o terceiro desfaz o mais velho) e é obstáculo de verdade,
//    pelas opções genéricas da parede sólida (projectile.js): o arremessado com `wb` quica nele como na parede da arena e o
//    pilar racha (`bounce`); ninguém atravessa andando (dá para pular por cima); projéteis do oponente se desfazem nele;
//    golpes do oponente que batem nele o racham (três rachaduras e estilhaça). ShenHuan atravessa os próprios pilares
//    (`ownerPass`) e o jade que passa por dentro deles RESSOA (shnResonate: mais rápido e mais forte).
//  - ESTILHAÇAR (← + especial): o pilar mais perto explode num leque de lascas contra o oponente; sem pilar, espinhos curtos.
'use strict';

const SHN_JADE_MAX = 100, SHN_JADE_START = 50;
const SHN_JADE_PER_DMG = 0.22;         // por ponto de dano dado
const SHN_JADE_BLOCK = 5, SHN_JADE_PARRY = 8;
const SHN_JADE_TICK = 0.03;            // por quadro de luta
const SHN_SHATTER_COST = 20;           // ← + especial sem pilar de pé
const SHN_PILLAR_LIFE = 300;           // quadros de pé
const SHN_PILLAR_WARN = 14;            // rachadura de aviso antes da erupção
const SHN_PILLAR_RISE = 7;             // quadros subindo
const SHN_PILLAR_H = 170, SHN_PILLAR_W = 72;
const SHN_PILLAR_MAX = 2;
const SHN_PILLAR_REACH = 360;          // até aqui ele nasce embaixo do oponente
const SHN_PILLAR_FRONT = 240;          // senão, à frente
const SHN_PILLAR_GAP = 150;            // dois pilares nunca ficam mais perto que isto (o novo desfaz o velho)
const SHN_PILLAR_EDGE = 130;           // folga da parede da arena (sobra lugar para o corpo dos dois lados)
const SHN_RES_SPEED = 1.35, SHN_RES_DMG = 1.45;
const SHN_WALL_REACH = 250;            // combos de parede: pilar (ou parede da arena) até esta distância atrás do oponente

// linhas de acerto (prefixo SHN_ para não colidir: o desenho tem constantes próprias)
const SHN_CUT = ['mid', 'tip'];                    // a lâmina e o trecho de cima da haste
const SHN_ARC = ['eF', 'hF', 'tip'];               // do cotovelo à ponta: pega colado e longe
const SHN_THRUST = ['sh', 'eF', 'hF', 'tip'];      // estocada que avança (do ombro à ponta)
const SHN_WHOLE = ['butt', 'tip'];                 // o guandao inteiro (giros)
const SHN_POMMEL = ['hB', 'butt'];                 // o conto de bronze
const SHN_POMMEL_F = ['hF', 'butt'];
const SHN_KICK = ['kF', 'fF'], SHN_KICK_HIP = ['hip', 'kF', 'fF'];
const SHN_HEEL = ['kB', 'fB'], SHN_HEEL_HIP = ['hip', 'kB', 'fB'];
const SHN_HELD_ST = new Set(['hitstun', 'juggle']);
const SHN_FREE_ST = new Set(['idle', 'walk', 'run', 'land', 'brake', 'block']);

const shnLim = () => ARENA.half - ARENA.wallPad;

// ---------- o jade ----------
// round novo: createFighter não conhece estes campos
function shnInit(M, F) {
  if (F.shnRound === M.round) return;
  F.shnRound = M.round;
  F.shnJade = SHN_JADE_START; F.shnDenyT = 0; F.shnPre = 0; F.shnWallPath = -1; F.shnSpent = 0; F.shnOver = null;
}
function shnJadeGain(M, F, amt, why) {
  if (amt <= 0 || F.shnJade >= SHN_JADE_MAX) return;
  const before = F.shnJade;
  F.shnJade = Math.min(SHN_JADE_MAX, F.shnJade + amt);
  if (before < SHN_JADE_MAX && F.shnJade >= SHN_JADE_MAX) emit(M, 'shnJadeFull', F, {});
  void why;
}
function shnJadeSpend(M, F, n, why) {
  const k = Math.min(n, F.shnJade);
  if (k <= 0) return 0;
  F.shnJade -= k;
  F.shnSpent += k;
  emit(M, 'shnJadeSpend', F, { n: k, left: F.shnJade, why: why || 'spend' });
  return k;
}

// ---------- os pilares ----------
const shnPillars = (M, F) => M.projectiles.filter(P => !P.dead && P.owner === F.slot && P.type === 'shnPillar');
// de pé de verdade: já subiu (o aviso e a subida não contam para estilhaçar ou ressoar)
const shnPillarUp = P => P.t >= P.o.warn + SHN_PILLAR_RISE;
const shnStanding = (M, F) => shnPillars(M, F).filter(shnPillarUp);
function shnNearestPillar(M, F) {
  let best = null;
  for (const P of shnStanding(M, F)) if (!best || Math.abs(P.x - F.x) < Math.abs(best.x - F.x)) best = P;
  return best;
}
// onde o pilar nasce: embaixo do oponente se ele está no alcance, senão à frente; sempre com folga da parede da arena
function shnPillarSpot(M, F, O) {
  const lim = shnLim() - SHN_PILLAR_EDGE;
  const x = Math.abs(O.x - F.x) <= SHN_PILLAR_REACH ? O.x : F.x + F.face * SHN_PILLAR_FRONT;
  return clamp(x, -lim, lim);
}
// a altura do pilar agora (0 no aviso, cresce na subida, cheia de pé)
function shnPillarH(P) {
  if (P.t <= P.o.warn) return 0;
  const k = Math.min(1, (P.t - P.o.warn) / SHN_PILLAR_RISE);
  return SHN_PILLAR_H * (1 - (1 - k) * (1 - k));
}
// o pilar ergue: desfaz os pilares próprios muito perto do lugar e manda o novo (o limite de dois desfaz o mais velho)
function shnRaisePillar(M, F, O, x) {
  for (const P of shnPillars(M, F)) if (Math.abs(P.x - x) < SHN_PILLAR_GAP) killProj(M, P, 'replace');
  return spawnProjectile(M, F, O, 'shnPillar', { x });
}

PROJ.shnPillar = {
  life: SHN_PILLAR_WARN + SHN_PILLAR_LIFE, hits: 1, solid: true, wallHp: 3, noReflect: true, limit: SHN_PILLAR_MAX,
  // a parede genérica: o dono atravessa, o arremessado quica, quem cai de cima sai pelo lado de longe do dono
  ownerPass: true, bounce: true,
  pushSide(M, P, F, b) {
    const cx = b[0] + b[2] / 2;
    if (Math.abs(F.x - cx) < b[2] / 2) { const A = M.fighters[P.owner]; return sgn(cx - A.x) || P.face; }
    return F.x < cx ? -1 : 1;
  },
  hit: { dmg: 58, stun: 30, bstun: 16, kb: [190, -1080], akb: [190, -1000], stop: 8, h: 'mid', fx: 'shnPillarHit', sfx: 'shnPillarRise', g: 26, chip: 4, big: 1, jp: 0 },
  init(M, P, F, O, o) {
    P.x = o.x; P.y = 0; P.vx = 0;
    // a erupção joga para o lado de longe do dono
    P.face = sgn(o.x - F.x) || F.face;
    P.o.warn = o.warn !== undefined ? o.warn : SHN_PILLAR_WARN;
    P.o.hitDone = false; P.o.carry = false; P.o.ring = -99;
    emit(M, 'shnPillarMark', F, { px: P.x, id: P.id, warn: P.o.warn });
  },
  box(P) { const h = shnPillarH(P); return [P.x - SHN_PILLAR_W / 2, -h, SHN_PILLAR_W, h]; },
  // a erupção machuca enquanto sobe e leva o atingido no topo; depois o pilar é só obstáculo
  step(M, P) {
    const A = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    if (P.t === P.o.warn + 1) emit(M, 'shnPillarRise', A, { px: P.x, id: P.id });
    const rising = P.t > P.o.warn && P.t <= P.o.warn + SHN_PILLAR_RISE + 2;
    if (rising && !P.o.hitDone && D.hp > 0) {
      const box = projBox(P);
      for (const hu of hurtboxes(D)) {
        const p = overlapBox(box, hu);
        if (!p) continue;
        const r = applyContact(M, A, D, projHit(P), p, P);
        P.o.hitDone = true;
        P.o.carry = r === 'hit';
        break;
      }
    }
    // no topo do pilar que sobe: quem foi lançado sobe junto
    if (P.o.carry && rising && D.st === 'juggle' && Math.abs(D.x - P.x) < SHN_PILLAR_W / 2 + 34) D.y = Math.min(D.y, -shnPillarH(P) - 1);
    if (P.t === P.life - 1) emit(M, 'shnPillarSink', A, { px: P.x, id: P.id });
  },
  active() { return false; },
};

// o jade que atravessa um pilar próprio de pé ressoa uma vez: mais rápido, mais forte e maior
function shnResonate(M, P) {
  if (P.o.res) return false;
  const box = projBox(P);
  for (const W of M.projectiles) {
    if (W.dead || W.owner !== P.owner || W.type !== 'shnPillar' || !shnPillarUp(W)) continue;
    if (!overlapBox(box, projBox(W))) continue;
    P.o.res = true; P.o.spd = SHN_RES_SPEED;
    P.vx *= SHN_RES_SPEED; P.vy *= SHN_RES_SPEED;
    const base = projHit(P);
    P.hitOverride = Object.assign({}, base, { dmg: Math.round(base.dmg * SHN_RES_DMG), stop: base.stop + 2, big: Math.max(1, base.big || 0), g: Math.round(base.g * 1.3), fx: 'shnResHit' });
    W.o.ring = M.frame;
    emit(M, 'shnResonate', M.fighters[P.owner], { px: W.x, py: P.y, id: P.id, pillar: W.id, ptype: P.type });
    return true;
  }
  return false;
}

// ---------- a recusa: especial sem jade ----------
function shnCost(M, F, id, mv) {
  if (id === 'SB') return shnNearestPillar(M, F) ? 0 : SHN_SHATTER_COST;
  return mv.jade || 0;
}
function shnDenyCheck(M, F) {
  if (F.shnDenyT > 0) F.shnDenyT--;
  if (F.shnDenyT > 0 || M.phase !== 'fight' || !(SHN_FREE_ST.has(F.st) || F.st === 'air')) return;
  if (!pressed(M, F, IN.SPECIAL, 1)) return;
  const air = F.y < -2;
  const f = held(F, fwdBit(F)), b = held(F, backBit(F)), d = held(F, IN.DOWN), u = held(F, IN.UP);
  const id = air ? (d ? 'JSD' : 'JS') : f ? 'SF' : b ? 'SB' : d ? 'SD' : u ? 'SU' : 'SN', mv = charOf(F).moves[id];
  if (!mv) return;
  const need = shnCost(M, F, id, mv);
  if (need > 0 && F.shnJade < need) {
    F.shnDenyT = 26;
    emit(M, 'shnDeny', F, { need, have: Math.floor(F.shnJade), id });
  }
}

// ---------- passo por quadro e ganchos ----------
function shnOnTick(M, F, O) {
  shnInit(M, F);
  if (M.phase === 'fight' && F.st !== 'cine' && !M.cine) shnJadeGain(M, F, SHN_JADE_TICK, 'tempo');
  shnDenyCheck(M, F);
  shnOverStep(M, F, O);
}
function shnCanStart(M, F, id, mv) {
  shnInit(M, F);
  if (id === 'X' || id === 'JX') return true;
  return F.shnJade >= shnCost(M, F, id, mv);
}
// antes do contato: guarda a vida dele (o jade enche pelo dano de verdade) e escolhe o caminho dos golpes de parede
function shnModHit(M, A, D, h, p, P) {
  shnInit(M, A);
  A.shnPre = D.hp;
  const dir = sgn(D.x - A.x) || A.face;
  const behind = () => shnStanding(M, A).find(W => sgn(W.x - D.x) === dir && Math.abs(W.x - D.x) < SHN_WALL_REACH && Math.abs(W.x - D.x) > 30);
  if (h.shnWall) {
    // golpe de parede: com pilar (ou a parede da arena) logo atrás dele, joga contra ela; senão segura de pé
    const arena = Math.abs(dir * shnLim() - D.x) < SHN_WALL_REACH - 40;
    if (behind() || arena) { A.shnWallPath = M.frame; return Object.assign({}, h, h.shnWall, { shnWall: null }); }
    A.shnWallPath = -1;
  }
  if (h.shnOver && D.wbUsed) {
    // o quique do combo já foi gasto no pilar: o fecho joga o oponente para o alto e por cima do pilar (shnOverStep)
    const W = behind();
    if (W) { A.shnOver = { at: M.frame, pid: W.id, dir }; return Object.assign({}, h, h.shnOver, { shnOver: null }); }
  }
  void p; void P;
  return h;
}
// o oponente jogado por cima do pilar: acima do topo ele é levado para o lado de lá (embaixo o pilar o barraria)
function shnOverStep(M, F, O) {
  const V = F.shnOver;
  if (!V) return;
  const W = M.projectiles.find(P => P.id === V.pid && !P.dead);
  const past = W && sgn(O.x - W.x) === V.dir && Math.abs(O.x - W.x) > SHN_PILLAR_W / 2 + 30;
  if (!W || O.st !== 'juggle' || M.frame - V.at > 70 || (O.y >= -2 && M.frame - V.at > 4)) { F.shnOver = null; return; }
  if (past) { O.vx = V.dir * Math.min(Math.abs(O.vx), 150); F.shnOver = null; return; }
  if (O.y < -shnPillarH(W) - 12) O.vx = V.dir * 420;
}
function shnOnContact(M, A, D, r, h, p, P) {
  if (r === 'hit') shnJadeGain(M, A, Math.max(0, A.shnPre - D.hp) * SHN_JADE_PER_DMG, 'acerto');
  void h; void p; void P;
}
function shnOnDefend(M, D, A, r) {
  shnInit(M, D);
  if (r === 'block') { shnJadeGain(M, D, SHN_JADE_BLOCK, 'defesa'); emit(M, 'shnAbsorb', D, { n: SHN_JADE_BLOCK }); }
  else if (r === 'parry') { shnJadeGain(M, D, SHN_JADE_PARRY, 'aparo'); emit(M, 'shnAbsorb', D, { n: SHN_JADE_PARRY }); }
  void A;
}
// os especiais pagam o jade no quadro em que a magia sai (golpe que apanha antes não gasta)
function shnPay(M, F, id) {
  const mv = charOf(F).moves[id];
  return shnJadeSpend(M, F, shnCost(M, F, id, mv), id);
}
Object.assign(CHAR_DEFS.shen, { onTick: shnOnTick, canStart: shnCanStart, modHit: shnModHit, onContact: shnOnContact, onDefend: shnOnDefend });

// ---------- a pegada dos combos ----------
// entre f0 e f1 o oponente fica preso diante da lâmina (gap à frente, dy acima do chão ou do próprio ShenHuan no ar),
// desde que o primeiro acerto tenha entrado. `ground`: de pé continua de pé. `wall`: no caminho da parede, solta até o
// quadro `catch` (a física leva o oponente até a parede e o traz de volta) e então pega de novo.
// o alvo da pegada não entra em parede: nem a da arena nem uma parede sólida entre o oponente e o alvo
function shnGripX(M, O, x) {
  const half = 28;
  let tx = clamp(x, -shnLim(), shnLim());
  for (const W of M.projectiles) {
    if (W.dead || !PROJ[W.type].solid) continue;
    const b = projBox(W);
    if (b[3] <= 0) continue;
    if (tx > O.x && b[0] >= O.x - 1 && b[0] - half < tx) tx = Math.max(O.x, b[0] - half);
    else if (tx < O.x && b[0] + b[2] <= O.x + 1 && b[0] + b[2] + half > tx) tx = Math.min(O.x, b[0] + b[2] + half);
  }
  return tx;
}
function shnGrip(M, F, O, f, f0, f1, o = {}) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || !SHN_HELD_ST.has(O.st) || O.hp <= 0) return false;
  if (o.wall && F.shnWallPath >= F.mvAt && f >= o.wall[0] && f < o.wall[1]) return false;
  const k = o.k || 0.45, gap = o.gap || 120;
  const tx = shnGripX(M, O, F.x + F.face * gap);
  // encurralado (parede ou pilar atrás dele): ShenHuan não avança por cima do oponente
  const minGap = gap * 0.62;
  if ((tx - F.x) * F.face < minGap) { F.x = clamp(tx - F.face * minGap, -shnLim(), shnLim()); F.vx = 0; }
  if (o.ground && O.st === 'hitstun' && O.y >= -2) {
    O.x = lerp(O.x, tx, k); O.vx = 0; O.noPush = 1;
    O.stunT = Math.max(O.stunT, O.sf + 8);
    if (o.anim && O.anim !== o.anim) playAnim(O, o.anim);
    if (f === f1) O.noPush = 0;
    return true;
  }
  const ty = o.ground ? -14 : Math.min(-2, (o.air ? F.y : 0) - (o.dy !== undefined ? o.dy : 40));
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, tx, k); O.y = lerp(O.y, ty, k);
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  const anim = o.anim || 'airHit';
  if (O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// segura o oponente de pé no lugar (atordoado) entre f0 e f1
function shnHoldStand(F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !(F.hitMask & 1) || O.st !== 'hitstun' || O.y < -2) return;
  O.vx = 0; O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}

// ---------- poses de base ----------
Object.assign(CHAR_DEFS.shen.poses, shnPoses({
  // corte do crescente: a lâmina recua um palmo para cima e cai em diagonal sobre o ombro dele
  shnL1W: { hip: [-12, -76], ln: -6, hd: 4, hF: [18, -4], hB: [-14, 30], fF: [42, 0], fB: [-46, 0], spear: 1, sa: -78, sg: 112, sb: 52, sbw: 1 },
  shnL1: { hip: [10, -74], ln: 14, hd: -2, hF: [52, 6], hB: [-6, 40], fF: [56, 0], fB: [-42, 0], spear: 1, sa: 18, sg: 104, sb: 46, sbw: 1 },
  shnL1End: { hip: [6, -74], ln: 10, hd: 2, hF: [44, 24], hB: [-8, 44], fF: [52, 0], fB: [-42, 0], spear: 1, sa: 40, sg: 104, sb: 46, sbw: 1 },
  // volta do conto: a haste gira na mão e o conto de bronze sobe por baixo no queixo
  shnL2W: { hip: [-6, -74], ln: 6, hd: 2, hF: [22, 30], hB: [-20, 20], fF: [44, 0], fB: [-44, 0], spear: 1, sa: 96, sg: 96, sb: 40, sbw: 1 },
  shnL2: { hip: [14, -76], ln: 16, hd: -4, hF: [42, -2], hB: [10, 26], fF: [58, 0], fB: [-40, 0], spear: 1, sa: 162, sg: 84, sb: 60, sbw: 1 },
  shnL2End: { hip: [10, -76], ln: 10, hd: 0, hF: [36, -10], hB: [6, 20], fF: [54, 0], fB: [-40, 0], spear: 1, sa: 150, sg: 84, sb: 60, sbw: 1 },
  // estocada da boca do dragão: recolhe o guandao inteiro atrás e dispara a ponta numa linha só, do pé de trás à lâmina
  shnL3W: { hip: [-18, -74], ln: -8, hd: 4, hF: [8, 14], hB: [-26, 22], fF: [40, 0], fB: [-50, 0], spear: 1, sa: -6, sg: 150, sb: 84, sbw: 1, glow: 0.4 },
  shnL3: { hip: [24, -68], ln: 24, hd: -6, hF: [62, -2], hB: [20, 10], fF: [76, 0], fB: [-48, 0], spear: 1, sa: -4, sg: 92, sb: 40, sbw: 1, glow: 0.8 },
  shnL3End: { hip: [16, -70], ln: 16, hd: -2, hF: [54, 6], hB: [12, 16], fF: [70, 0], fB: [-46, 0], spear: 1, sa: 4, sg: 96, sb: 40, sbw: 1 },
  // corte da lua cheia: ergue o guandao por cima da cabeça, a lâmina atrás, e racha de cima para baixo com o corpo inteiro
  shnHUp: { hip: [-10, -82], ln: -12, hd: -8, hF: [10, -56], hB: [30, -6], fF: [40, 0], fB: [-44, 0], spear: 1, sa: -122, sg: 108, sb: 52, sbw: 1, glow: 0.5 },
  shnHCoil: { hip: [-14, -86], ln: -18, hd: -12, hF: [4, -58], hB: [26, -12], fF: [38, 0], fB: [-46, 0], spear: 1, sa: -138, sg: 108, sb: 52, sbw: 1, glow: 0.9 },
  shnH: { hip: [16, -62], ln: 30, hd: 6, hF: [56, 18], hB: [26, 34], fF: [64, 0], fB: [-50, 0], spear: 1, sa: 30, sg: 96, sb: 40, sbw: 1, glow: 1 },
  shnHEnd: { hip: [10, -58], ln: 26, hd: 8, hF: [46, 30], hB: [16, 40], fF: [60, 0], fB: [-50, 0], spear: 1, sa: 44, sg: 96, sb: 40, sbw: 1, glow: 0.3 },
  // avanço do general: recolhe tudo no pé de trás e dispara com o peso do corpo atrás da ponta
  shnHFW: { hip: [-24, -68], ln: 2, hd: 4, hF: [-6, 10], hB: [-30, 18], fF: [36, 0], fB: [-56, 0], spear: 1, sa: -2, sg: 162, sb: 96, sbw: 1, glow: 0.6 },
  shnHF: { hip: [32, -62], ln: 30, hd: -8, hF: [64, -4], hB: [26, 4], fF: [86, 0], fB: [-54, 0], spear: 1, sa: -3, sg: 86, sb: 34, sbw: 1, glow: 1 },
  shnHFEnd: { hip: [22, -66], ln: 20, hd: -2, hF: [54, 6], hB: [18, 14], fF: [76, 0], fB: [-52, 0], spear: 1, sa: 8, sg: 92, sb: 38, sbw: 1, glow: 0.3 },
  // lua que sobe: agacha com a lâmina rente ao chão à frente e a varre para o céu
  shnHUW: { hip: [-6, -56], ln: 26, hd: 4, hF: [30, 30], hB: [-4, 40], fF: [42, 0], fB: [-44, 0], spear: 1, sa: 52, sg: 100, sb: 42, sbw: 1, glow: 0.5 },
  shnHU: { hip: [10, -84], ln: -6, hd: -14, hF: [42, -34], hB: [10, 10], fF: [48, 0], fB: [-34, 0], spear: 1, sa: -68, sg: 96, sb: 40, sbw: 1, glow: 1 },
  shnHUTop: { hip: [8, -88], ln: -12, hd: -20, hF: [28, -54], hB: [8, 0], fF: [44, 0], fB: [-30, 0], spear: 1, sa: -100, sg: 96, sb: 40, sbw: 1, glow: 0.5 },
  // bota de jade: arma o joelho com o guandao de pé atrás e empurra com a sola
  shnKW: { hip: [-8, -86], ln: -8, hd: 4, hF: [26, 6], hB: [-8, 30], fF: [30, -48], fB: [-12, 0], spear: 1, sa: -60, sg: 112, sb: 52, sbw: 1 },
  shnK: { hip: [-10, -84], ln: -24, hd: 8, hF: [18, 10], hB: [-14, 32], fF: [94, -58], fB: [-14, 0], spear: 1, sa: -66, sg: 112, sb: 52, sbw: 1 },
  // varrida do conto: agacha e a perna varre rente com o conto de bronze junto
  shnKDW: { hip: [-6, -56], ln: 22, hd: 2, hF: [30, 24], hB: [-6, 30], fF: [38, 0], fB: [-42, 0], spear: 1, sa: 150, sg: 76, sb: 30, sbw: 1 },
  shnKD: { hip: [4, -40], ln: 34, hd: -8, hF: [46, 36], hB: [10, 40], fF: [104, -4], fB: [-24, 0], spear: 1, sa: 176, sg: 70, sb: 30, sbw: 1 },
}));

MOVES.shen = {
  L1: {
    name: 'Corte do Crescente', s: 6, a: 3, r: 12,
    anim: [[0, 'ready'], [3, 'shnL1W', 'o'], [6, { p: 'shnL1', gh: 0.5 }, 'snap'], [9, 'shnL1'], [14, 'shnL1End', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 170], [7, 0]],
    hits: [{ f: 6, n: 3, seg: SHN_ARC, pad: 18, dmg: 36, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'high', fx: 'shnCut', sfx: 'shnCut' }],
    ev: [[6, 'shnSlash']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  L2: {
    name: 'Volta do Conto', s: 7, a: 3, r: 13,
    anim: [[0, 'shnL1'], [3, { p: 'shnL2W', gh: 0.2 }, 'o'], [7, { p: 'shnL2', gh: 0.6 }, 'snap'], [10, 'shnL2'], [16, 'shnL2End', 'o'], [23, 'ready', 'sine']],
    vel: [[0, 0], [3, 180], [8, 0]],
    hits: [{ f: 7, n: 3, seg: [SHN_POMMEL, SHN_POMMEL_F], pad: 18, dmg: 38, stun: 22, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'shnBlunt', sfx: 'shnBronze' }],
    ev: [[7, 'shnButtArc']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [7, 18],
  },
  L3: {
    name: 'Estocada da Boca do Dragão', s: 8, a: 4, r: 16,
    anim: [[0, 'shnL2'], [4, { p: 'shnL3W', gh: 0.2 }, 'o'], [8, { p: 'shnL3', gh: 0.8 }, 'snap'], [12, { p: 'shnL3', gh: 0.2 }], [18, 'shnL3End', 'o'], [28, 'ready', 'sine']],
    vel: [[0, 0], [4, 0], [6, 520], [10, 120], [12, 0]],
    hits: [{ f: 8, n: 4, seg: SHN_THRUST, pad: 18, dmg: 50, stun: 22, bstun: 13, kb: [420, -60], stop: 6, h: 'mid', fx: 'shnPierce', sfx: 'shnThrust', big: 1 }],
    ev: [[4, 'shnGather'], [8, 'shnThrustFx']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  H: {
    name: 'Corte da Lua Cheia', s: 15, a: 4, r: 24,
    desc: 'Ergue o guandao por cima da cabeça e racha de cima para baixo. Segure para carregar: carregado, quebra a guarda.',
    anim: [[0, 'ready'], [6, { p: 'shnHUp' }, 'o'], [11, { p: 'shnHCoil' }], [15, { p: 'shnH', gh: 0.9 }, 'snap'], [19, 'shnH'], [30, 'shnHEnd', 'o'], [43, 'ready', 'sine']],
    vel: [[0, 0], [12, 0], [15, 240], [18, 0]],
    charge: { at: 11, min: 18, max: 42, btn: IN.HEAVY },
    hits: [{
      f: 15, n: 4, seg: [SHN_CUT, ['eF', 'hF']], pad: 20, dmg: 88, stun: 24, bstun: 17, kb: [380, 0], stop: 7, h: 'high', fx: 'shnJadeBig', sfx: 'shnHeavy', g: 34, big: 1,
      ch: { dmg: 126, gbreak: true, kb: [640, -480], stop: 11, g: 100, big: 2, fx: 'shnHuge' },
    }],
    ev: [[6, 'shnGather'], [15, 'shnChopFx']],
    cancel: ['S', 'X'], cw: [15, 30],
  },
  HF: {
    name: 'Avanço do General', s: 14, a: 5, r: 22,
    anim: [[0, 'ready'], [7, { p: 'shnHFW', gh: 0.2 }, 'o'], [11, { p: 'shnHFW', hip: [-26, -66] }], [14, { p: 'shnHF', gh: 1 }, 'snap'], [19, 'shnHF'], [26, { p: 'shnHFEnd', gh: 0.3 }, 'o'], [41, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 840], [18, 460], [22, 0]],
    hits: [{ f: 14, n: 5, seg: SHN_THRUST, pad: 18, dmg: 86, stun: 26, bstun: 16, kb: [900, -150], wb: true, stop: 8, h: 'mid', fx: 'shnJadeBig', sfx: 'shnThrust', big: 1 }],
    ev: [[7, 'shnGather'], [12, 'shnLungeFx']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  HU: {
    name: 'Lua que Sobe', s: 10, a: 6, r: 22,
    anim: [[0, 'ready'], [5, { p: 'shnHUW', gh: 0.2 }, 'o'], [10, { p: 'shnHU', gh: 0.9 }, 'snap'], [13, { p: 'shnHUTop', gh: 0.6 }], [17, { p: 'shnHUTop', gh: 0.3 }], [27, { p: 'shnFall', gh: 0 }, 'o'], [38, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 6, seg: [SHN_ARC, SHN_CUT], pad: 20, dmg: 70, stun: 30, bstun: 14, kb: [70, -1180], stop: 7, h: 'mid', fx: 'shnJadeUp', sfx: 'shnHeavy', big: 1, jp: 0 }],
    ev: [[5, 'shnGather'], [10, 'shnMoonRise']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Bota de Jade', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [5, 'shnKW', 'o'], [8, { p: 'shnK', gh: 0.5 }, 'snap'], [12, 'shnK'], [27, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [9, 0]],
    hits: [{ f: 8, n: 4, seg: SHN_KICK, pad: 20, dmg: 56, stun: 18, bstun: 13, kb: [400, 0], stop: 6, h: 'mid', fx: 'shnKick', sfx: 'shnBoot' }],
    ev: [[8, 'shnFootArc']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 20],
  },
  KD: {
    name: 'Varrida do Conto', s: 9, a: 5, r: 19,
    anim: [[0, 'ready'], [5, 'shnKDW', 'o'], [9, { p: 'shnKD', gh: 0.6 }, 'snap'], [14, 'shnKD'], [24, 'shnKDW', 'o'], [33, 'ready', 'sine']],
    hits: [{ f: 9, n: 5, seg: [SHN_KICK, SHN_POMMEL_F], pad: 18, dmg: 56, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'shnKick', sfx: 'shnSweep' }],
    ev: [[9, 'shnSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
};
