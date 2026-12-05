// Golpes do Monge Exorcista (dados) — a mecânica e a base. Os outros ficam em exorcist-special.js (especiais, ↓ e ←
// pesado, supremo e IA), exorcist-plus.js (direções, aéreos e o combo neutro) e exorcist-combos.js (sequências e o
// cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — O RITO DA ALMA PREGADA. Tudo é estado da simulação (determinístico, igual nos dois slots, zera
// a cada round), com o prefixo `xrc`:
//  - PAPEL NO PALCO (PROJ.xrcPapel): o talismã lançado que não acerta nem é bloqueado cola onde o voo acaba (chão, ou a
//    parede a −110); o ↓ especial cola um aos pés e o Estaca de Vajra onde pousa. Vive 480 quadros; no máximo 2 (o
//    terceiro queima o mais velho que não segura alma). Não acerta, não barra nada: só segura alma. O rival descola
//    parando em cima (20 quadros somados a menos de 26 u; na parede, a menos de 40 u dela).
//  - SELO: o campo `seal` do motor (D.sealT trava especial e supremo). Só no acerto; bloqueado, o papel queima. Cada golpe
//    que o rival acerta no monge queima 45 do selo dele.
//  - ARRANCAR: o acerto de um golpe `xrcExpel` (← pesado, ↓ pesado no ar, ← especial e o último golpe dos dez combos) num
//    rival SELADO, sem recarga e sem alma fora, tira a alma (PROJ.xrcAlma): ela voa 20 quadros e fica pregada no papel
//    mais perto (até 700 u do rival) por 420 quadros, ou solta 90 u atrás dele por 90. Sem selo, o golpe cola um de 120.
//  - TOCAR (cabeça de argolas, golpes `xrcRing`): uma vez por golpe e três por alma, 8 de dano no dono onde ele estiver e
//    +1 argola. ATAR: talismã lançado na alma pregada, ou o ← especial a até 260 u dela: 36 + 10 por toque, selo de 240,
//    20 de medidor arrancados, +2 argolas. REAVER: o corpo do rival cobre a alma pregada (e ele não está atordoado): ela
//    volta, +12 de medidor para ele, −1 argola. O relógio acabando devolve sem prêmio nem multa.
//  - CORPO DE LUZ (↓ pesado com 2 argolas ou mais): os papéis queimam, a alma pregada vai para o halo; −1 argola a cada
//    90 quadros e a cada golpe levado (−2 nos fortes); zerada por golpe é o Apagado (Bastão Nu por 180 quadros). Na luz
//    qualquer acerto forte arranca a alma para o halo e cada golpe que acerta o corpo também a toca; o quarto toque é o
//    Atar de Luz (76). Com a alma no halo, golpe levado a devolve.
// SIMETRIA (slot 0 e slot 1). Ordem do quadro: passo do slot 0, passo do slot 1, empurrões, projStep, combatStep. Por
// isso: tocar, atar, reaver e o relógio rodam no passo da alma (projStep, depois dos dois); o que o golpe do rival faz no
// monge (onDefend) só é ANOTADO e cobrado no quadro seguinte (o onTick do monge para as argolas, o passo da alma para a
// devolução), e o selo queimado no mesmo quadro é somado de volta na conta do arrancar. Assim a troca de golpes dá o mesmo
// resultado nas duas ordens.
// ENTIDADES SEM CORPO (o papel e a alma). Moram em M.projectiles só para andar em projStep, mas ninguém pode lê-las como
// tiro: a IA do motor e a de vários kits procuram "projétil do rival perto" só pelo dono e pela distância. Por isso elas
// são `solid` (o motor e as buscas pulam), ficam em x = 1e6 e y = −9000 e o DONO fica sendo o rival (P.owner = 1 − slot),
// como as do Mestre das Horas. O slot do monge fica em P.xrc; a posição de verdade, em P.px e P.py.
'use strict';

const XRC_RINGS_MAX = 6, XRC_RINGS_START = 1;
const XRC_PAPER_LIFE = 480, XRC_PAPER_MAX = 2, XRC_TEAR_R = 26, XRC_TEAR_WALL = 40, XRC_TEAR_N = 20, XRC_WALL_Y = -110;
const XRC_SEAL_SN = 180, XRC_SEAL_JS = 150, XRC_SEAL_SF = 90, XRC_SEAL_LB = 90, XRC_SEAL_PALM = 120, XRC_SEAL_EXPEL = 120;
const XRC_SEAL_BURN = 45;
const XRC_SOUL_FLY = 20, XRC_SOUL_T = 420, XRC_SOUL_Y = -120, XRC_SOUL_REACH = 700, XRC_FREE_T = 90, XRC_FREE_DX = 90, XRC_SOUL_HURT = 30;
const XRC_SOUL_BOX = [-40, -70, 80, 140];
const XRC_TOUCH_DMG = 8, XRC_TOUCH_MAX = 3;
const XRC_BIND_DMG = 36, XRC_BIND_PER = 10, XRC_BIND_SEAL = 240, XRC_BIND_METER = 20, XRC_BIND_RINGS = 2;
const XRC_CD_BIND = 300, XRC_CD_REAVER = 240, XRC_CD_TIME = 180, XRC_CD_LUZ = 120, XRC_REAVER_METER = 12;
const XRC_LUZ_MIN = 2, XRC_LUZ_DRAIN = 90, XRC_LUZ_ON = 14, XRC_HALO = [-26, -190];
const XRC_HALO_MIN = 6, XRC_HALO_K = 0.25, XRC_HALO_ATAR = 4, XRC_LUZ_ATAR_DMG = 76, XRC_LUZ_ATAR_COST = 2;
const XRC_DARK_T = 180, XRC_DARK_K = 0.8, XRC_SB_REACH = 260;
const XRC_OFF = 1e6, XRC_FAR = -9000;
const XRC_OFUDA_V = 900, XRC_OFUDA_LIFE = 26, XRC_OFUDA_AR_V = 640;

// segmentos que batem (o que se vê é o que acerta)
const XRC_RING = [['mid', 'tip']];            // a cabeça de argolas (do meio da haste às argolas): só ela toca a alma
const XRC_RING_HASTE = [['hF', 'mid', 'tip']]; // o que bate nos golpes de argolas de perto: a haste desde a mão e a cabeça
const XRC_FERRULE_LONG = ['eF', 'hF', 'butt']; // a ponteira com o antebraço (as estocadas de perto)
const XRC_FERRULE = ['hF', 'butt'];           // a ponteira de ferro
const XRC_STAFF = ['butt', 'tip'];            // a haste inteira
const XRC_PALM = ['eB', 'hB'];                // a mão de trás (dois dedos, o tapa de papel)
const XRC_PALM_F = ['eF', 'hF'];
const XRC_LEG = ['kF', 'fF'];
const XRC_LEG_HIP = ['hip', 'kF', 'fF'];
const XRC_HEEL = ['kB', 'fB'];
const XRC_HEEL_HIP = ['hip', 'kB', 'fB'];

// estados em que o rival não reavê a alma nem descola papel
const XRC_NO_REAVER = new Set(['hitstun', 'juggle', 'down', 'getup', 'frozen', 'thaw', 'gbreak', 'ko', 'koDown', 'cineVictim', 'grabbed', 'parried', 'intro', 'victory', 'timeLose']);
const XRC_TEAR_ST = new Set(['idle', 'walk', 'run', 'block']);
const XRC_TEAR_WALL_ST = new Set(['idle', 'walk', 'run', 'block', 'wall']);

const xrcLim = () => ARENA.half - ARENA.wallPad;
// lado de a em relação a b (+1 ou −1); no empate, fb (o sgn do motor dá +1 no zero e puxaria os empates para a direita)
const xrcLado = (a, b, fb) => (a > b ? 1 : a < b ? -1 : fb);
const xrcGhostBox = () => [XRC_OFF, XRC_FAR, 1, 1];
// o rival como estava no fim do quadro anterior (igual para os dois slots): os roteiros dos golpes decidem por ele, nunca
// pelo estado do meio do quadro (no slot 1 o rival já andou neste quadro)
const xrcPast = O => histAt(O, 0) || O;

// ---------- estado ----------
function xrcInit(M, F) {
  if (F.xrcRound === M.round) return;
  F.xrcRound = M.round;
  F.xrcRings = XRC_RINGS_START; F.xrcLuz = 0; F.xrcLuzT = 0; F.xrcLuzOffAt = -1; F.xrcDarkT = 0; F.xrcCd = 0;
  F.xrcHold = 'nada'; F.xrcSoulT = 0; F.xrcToll = 0; F.xrcMask = -1; F.xrcHaloAt = -1; F.xrcSbAt = -1;
  F.xrcHitQ = 0; F.xrcHitAt = -1; F.xrcHurtR = 0; F.xrcHurtS = 0; F.xrcHurtAt = -1; F.xrcXRings = 0;
  F.xrcRites = 0; F.xrcBinds = 0; F.xrcNoPush = 0;
}
function xrcAddRings(M, F, d, why) {
  const from = F.xrcRings, to = clamp(from + d, 0, XRC_RINGS_MAX);
  if (to === from) return;
  F.xrcRings = to;
  emit(M, 'xrcArgolas', F, { rings: to, from, why: why || '' });
}
// ganhos de argola: a luz nunca acende argola e no Bastão Nu elas estão rolando no chão
const xrcCanGain = F => !F.xrcLuz && !(F.xrcDarkT > 0);
function xrcSoulOf(M, F) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'xrcAlma' && P.xrc === F.slot) return P;
  return null;
}
// no espelho: o outro exorcista está com a alma DESTE (quem está sem alma não abre a luz)
function xrcSoulTaken(M, F) {
  for (const P of M.projectiles) if (!P.dead && P.type === 'xrcAlma' && P.xrc === 1 - F.slot) return true;
  return false;
}
function xrcPapers(M, F) {
  const out = [];
  for (const P of M.projectiles) if (!P.dead && P.type === 'xrcPapel' && P.xrc === F.slot) out.push(P);
  return out;
}
const xrcPaperById = (M, id) => M.projectiles.find(P => !P.dead && P.type === 'xrcPapel' && P.id === id) || null;
// entidade sem corpo: sólida, longe de tudo e com o rival como dono; o monge fica em P.xrc
function xrcGhost(P, F) {
  P.xrc = F.slot; P.owner = 1 - F.slot;
  P.x = XRC_OFF; P.y = XRC_FAR; P.vx = 0; P.vy = 0;
  return P;
}

// ---------- papel ----------
// cola um papel; o terceiro queima o mais velho que não segura alma. Na luz não cola nada (luz e papel não se misturam)
function xrcStick(M, F, x, wall, why) {
  if (F.xrcLuz || M.phase !== 'fight') return null;
  const list = xrcPapers(M, F);
  if (list.length >= XRC_PAPER_MAX) {
    const old = list.filter(P => !P.soul).sort((a, b) => a.id - b.id)[0];
    if (!old) return null;
    xrcBurnPaper(M, old, 'troca');
  }
  const O = M.fighters[1 - F.slot], lim = xrcLim();
  const px = wall ? wall * lim : clamp(x, -lim, lim);
  const P = spawnProjectile(M, F, O, 'xrcPapel', { px, wall: wall || 0 });
  emit(M, 'xrcCola', F, { px: P.px, py: P.py, wall: P.wall, why: why || '' });
  return P;
}
function xrcBurnPaper(M, P, why) {
  if (P.dead) return;
  emit(M, 'xrcQueima', M.fighters[P.xrc], { px: P.px, py: P.py, wall: P.wall, why });
  killProj(M, P, why);
}
function xrcPaperStep(M, P) {
  const F = M.fighters[P.xrc], O = M.fighters[1 - P.xrc];
  if (F.xrcRound !== M.round) { killProj(M, P, 'round'); return; }
  if (P.soul) return;
  if (++P.age >= XRC_PAPER_LIFE) { xrcBurnPaper(M, P, 'tempo'); return; }
  // descolar: o rival parado em cima (no chão) ou encostado na parede do papel; passar correndo não tira
  const near = P.wall ? Math.abs(O.x - P.px) < XRC_TEAR_WALL && XRC_TEAR_WALL_ST.has(O.st)
    : Math.abs(O.x - P.px) < XRC_TEAR_R && O.y >= -1 && XRC_TEAR_ST.has(O.st);
  if (!near) return;
  P.tear++;
  if (P.tear === 10) emit(M, 'xrcLevanta', F, { px: P.px, py: P.py, wall: P.wall });
  if (P.tear >= XRC_TEAR_N) { emit(M, 'xrcTear', F, { px: P.px, py: P.py, wall: P.wall, target: O.slot }); xrcBurnPaper(M, P, 'descolou'); }
}
PROJ.xrcPapel = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0, stun: 0, kb: [0, 0] },
  active() { return false; },
  init(M, P, F, O, o) { xrcGhost(P, F); P.px = o.px; P.wall = o.wall || 0; P.py = P.wall ? XRC_WALL_Y : 0; P.age = 0; P.tear = 0; P.soul = 0; P.born = M.frame; },
  step: xrcPaperStep,
  box: xrcGhostBox,
};

// ---------- talismã lançado ----------
// voa reto (ou a 45° para baixo, no ar); acertou, sela; bloqueado, queima; errou, cola onde o voo acaba
function xrcOfudaStep(M, P) {
  P.x += P.vx * DT; P.y += P.vy * DT;
  const F = M.fighters[P.owner], lim = xrcLim();
  if (Math.abs(P.x) >= lim) { xrcStick(M, F, P.x, sgn(P.x), 'parede'); killProj(M, P, 'paper'); return; }
  if (P.air && P.y >= -6) { xrcStick(M, F, P.x, 0, 'chao'); killProj(M, P, 'paper'); return; }
  if (!P.air && P.t >= P.life - 1) { xrcStick(M, F, P.x, 0, 'chao'); killProj(M, P, 'paper'); }
}
PROJ.xrcOfuda = {
  life: XRC_OFUDA_LIFE, hits: 1, w: 36, h: 24, noReflect: true,
  hit: { dmg: 30, stun: 22, bstun: 12, kb: [260, -40], stop: 6, h: 'mid', fx: 'xrcPapelada', sfx: 'xrcSlap', seal: XRC_SEAL_SN },
  active(P) { return !P.dead; },
  init(M, P, F) { P.x = F.x + F.face * 60; P.y = F.y - 118; P.vx = F.face * XRC_OFUDA_V; P.vy = 0; P.air = 0; },
  step: xrcOfudaStep,
};
PROJ.xrcOfudaAr = {
  life: 70, hits: 1, w: 34, h: 30, noReflect: true,
  hit: { dmg: 28, stun: 22, bstun: 12, kb: [240, -120], akb: [220, -300], stop: 6, h: 'high', fx: 'xrcPapelada', sfx: 'xrcSlap', seal: XRC_SEAL_JS },
  active(P) { return !P.dead; },
  init(M, P, F) { P.x = F.x + F.face * 44; P.y = Math.min(-40, F.y - 96); P.vx = F.face * XRC_OFUDA_AR_V; P.vy = XRC_OFUDA_AR_V; P.air = 1; },
  step: xrcOfudaStep,
};

// ---------- a alma ----------
// o dano de alma refaz à mão o que o doHit faz (como a batida na parede do Monge do Gelo), sem atordoar: tira a vida,
// soma o combo e os medidores e emite 'hit'. Nos toques: piso de 1, sem pausa e sem contar acerto de combo (não encolhe
// o combo seguinte do monge). Golpe fatal e KO só no Atar
function xrcFerir(M, A, O, dmg, atar, o) {
  const d = atar ? dmg : Math.min(dmg, Math.max(0, O.hp - 1));
  if (d <= 0) return false;
  if (atar) O.comboHits++;
  O.hp = Math.max(atar ? (M.training ? 1 : 0) : 1, O.hp - d);
  O.comboDmg += d;
  A.meter = Math.min(100, A.meter + d * 0.1);
  O.meter = Math.min(100, O.meter + d * 0.07);
  const dir = xrcLado(O.x, A.x, A.face);
  if (atar && O.hp <= 0 && charOf(O).onLethal) charOf(O).onLethal(M, O, A, Object.assign({}, HIT_DEFAULTS, { idx: 0, dmg: d, kb: [0, 0], fx: o.fx }));
  const ko = O.hp <= 0;
  if (ko) {
    O.koed = true; O.mv = null; O.frozenT = 0;
    go(O, 'ko');
    O.vx = dir * 560; O.vy = -760; O.y = Math.min(O.y, -2);
  }
  if (atar) M.hitstop = Math.max(M.hitstop, ko ? 16 : 8);
  emit(M, 'hit', A, {
    target: O.slot, px: O.x - dir * 10, py: O.y - 112, dir, dmg: d, fx: o.fx, sfx: o.sfx, stop: atar ? 8 : 2, combo: O.comboHits,
    counter: false, launch: false, big: atar ? 2 : 0, ko, freeze: false, shatter: false, mv: 'xrcAlma', h: 'mid', proj: true, ls: 0,
  });
  return true;
}
const xrcSoulBox = P => [P.px + XRC_SOUL_BOX[0], P.py + XRC_SOUL_BOX[1], XRC_SOUL_BOX[2], XRC_SOUL_BOX[3]];
// a caixa de corpo do rival (a de dano, mesmo invulnerável: é o corpo que encosta na alma)
function xrcBodyBoxes(O) {
  const C = charOf(O);
  if (O.st === 'attack' && O.mv && C.moves[O.mv]) { const mv = C.moves[O.mv]; return mv.hurt[Math.min(O.mf, mv.total - 1)].map(b => worldBox(O, b)); }
  return [worldBox(O, C.hurtStand)];
}
function xrcCovers(O, P) {
  const sb = xrcSoulBox(P);
  for (const b of xrcBodyBoxes(O)) if (overlapBox(b, sb)) return true;
  return false;
}
// onde a alma deve estar agora (o alvo do voo e a posição parada)
function xrcSoulTarget(M, P, F, O) {
  if (P.where === 'halo') return [F.x + F.face * XRC_HALO[0], F.y + XRC_HALO[1]];
  if (P.where === 'papel') { const Q = xrcPaperById(M, P.paper); return Q ? [Q.px, XRC_SOUL_Y] : null; }
  const s = xrcLado(F.x, O.x, P.side || -F.face);
  return [clamp(O.x - s * XRC_FREE_DX, -xrcLim(), xrcLim()), Math.min(XRC_SOUL_Y, O.y + XRC_SOUL_Y)];
}
function xrcSoulMove(M, P, F, O) {
  let tgt = xrcSoulTarget(M, P, F, O);
  // o papel sumiu (não deveria: papel com alma não descola nem envelhece): a alma fica solta
  if (!tgt) { P.where = 'solta'; F.xrcHold = 'solta'; F.xrcSoulT = Math.min(F.xrcSoulT, XRC_FREE_T); tgt = xrcSoulTarget(M, P, F, O); }
  if (P.mode === 'voo') {
    P.ft++;
    const u = Math.min(1, P.ft / XRC_SOUL_FLY), w = Ease.io(u);
    P.px = lerp(P.x0, tgt[0], w); P.py = lerp(P.y0, tgt[1], w) - Math.sin(Math.PI * u) * 60;
    if (P.ft >= XRC_SOUL_FLY) { P.mode = P.where; emit(M, 'xrcPrega', F, { px: P.px, py: P.py, hold: P.where }); }
    return;
  }
  P.px = tgt[0]; P.py = tgt[1];
}
// fim da alma (volta para o dono): o papel que a segurava fica livre
function xrcSoulEnd(M, F, P, why) {
  if (P.where === 'papel') { const Q = xrcPaperById(M, P.paper); if (Q) Q.soul = 0; }
  F.xrcHold = 'nada'; F.xrcToll = 0;
  killProj(M, P, why);
}
function xrcSoulBack(M, F, O, P, why) {
  F.xrcCd = Math.max(F.xrcCd, why === 'luz' ? XRC_CD_LUZ : XRC_CD_TIME);
  emit(M, 'xrcVolta', F, { px: P.px, py: P.py, target: O.slot, why });
  xrcSoulEnd(M, F, P, why);
}
function xrcReaver(M, F, O, P, why) {
  O.sealT = 0;
  O.meter = Math.min(100, O.meter + XRC_REAVER_METER);
  if (why === 'corpo') xrcAddRings(M, F, -1, 'reaver');
  F.xrcCd = Math.max(F.xrcCd, XRC_CD_REAVER);
  emit(M, 'xrcReaver', F, { px: P.px, py: P.py, target: O.slot, why });
  if (P.where === 'papel') { const Q = xrcPaperById(M, P.paper); if (Q) { Q.soul = 0; xrcBurnPaper(M, Q, 'reaver'); } }
  xrcSoulEnd(M, F, P, 'reaver');
}
// ATAR (o prêmio): embrulha a alma pregada e a puxa para o bastão
function xrcAtar(M, F, O, P, how) {
  const dmg = XRC_BIND_DMG + XRC_BIND_PER * F.xrcToll, px = P.px, py = P.py;
  emit(M, 'xrcAtar', F, { px, py, target: O.slot, dmg, how, toll: F.xrcToll });
  xrcFerir(M, F, O, dmg, true, { fx: 'xrcAtarHit', sfx: 'xrcAtar' });
  if (O.hp > 0) { O.sealT = Math.max(O.sealT, XRC_BIND_SEAL); emit(M, 'seal', O, { t: XRC_BIND_SEAL, by: F.slot }); }
  O.meter = Math.max(0, O.meter - XRC_BIND_METER);
  if (xrcCanGain(F)) xrcAddRings(M, F, XRC_BIND_RINGS, 'atar');
  F.xrcCd = Math.max(F.xrcCd, XRC_CD_BIND); F.xrcBinds++;
  if (P.where === 'papel') { const Q = xrcPaperById(M, P.paper); if (Q) { Q.soul = 0; xrcBurnPaper(M, Q, 'atar'); } }
  xrcSoulEnd(M, F, P, 'atar');
}
// as caixas da cabeça de argolas de um acerto, por quadro ativo, amostradas da pose do golpe (o golpe pode bater com a haste
// inteira; só a cabeça toca a alma)
function xrcHeadBoxes(F, mv, h) {
  if (!h.xrcHead) {
    const C = charOf(F), A = C.anims[mv.animId], out = [];
    for (let k = 0; k < h.n; k++) out.push(segBoxes(sampleSkel(C, A, h.f + k), XRC_RING, h.pad * C.R.s));
    h.xrcHead = out;
  }
  return h.xrcHead;
}
// tocar com a cabeça de argolas: uma vez por golpe, três por alma (no Bastão Nu as argolas não estão no bastão)
function xrcTouch(M, F, O, P) {
  if (F.st !== 'attack' || !F.mv || F.xrcDarkT > 0 || F.xrcToll >= XRC_TOUCH_MAX || F.xrcMask === F.mvAt) return;
  const mv = moveOf(F);
  if (!mv || !mv.xrcRing) return;
  const sb = xrcSoulBox(P);
  for (const h of mv.hits) {
    const k = F.mf - h.f;
    if (k < 0 || k >= h.n) continue;
    for (const b of xrcHeadBoxes(F, mv, h)[k]) {
      if (!overlapBox(worldBox(F, b), sb)) continue;
      F.xrcMask = F.mvAt; F.xrcToll++;
      emit(M, 'xrcToque', F, { px: P.px, py: P.py, n: F.xrcToll, target: O.slot });
      xrcFerir(M, F, O, XRC_TOUCH_DMG, false, { fx: 'xrcToqueHit', sfx: 'xrcToque' });
      if (xrcCanGain(F)) xrcAddRings(M, F, 1, 'toque');
      return;
    }
  }
}
function xrcTryAtar(M, F, O, P) {
  const sb = xrcSoulBox(P);
  for (const Q of M.projectiles) {
    if (Q.dead || Q.hold || Q.owner !== F.slot || (Q.type !== 'xrcOfuda' && Q.type !== 'xrcOfudaAr')) continue;
    if (!overlapBox(projBox(Q), sb)) continue;
    killProj(M, Q, 'atar');
    xrcAtar(M, F, O, P, 'talisma');
    return true;
  }
  // o Estouro de Talismãs: o vajra cravado ata a alma pregada a até 260 u (uma vez por golpe)
  const sbmv = F.st === 'attack' && F.mv === 'SB' && moveOf(F);
  if (sbmv && F.xrcSbAt !== F.mvAt && F.mf >= sbmv.xrcAtarAt && F.mf < sbmv.xrcAtarAt + 4 && Math.abs(P.px - F.x) <= XRC_SB_REACH) {
    F.xrcSbAt = F.mvAt;
    xrcAtar(M, F, O, P, 'vajra');
    return true;
  }
  return false;
}
function xrcSoulStep(M, P) {
  const F = M.fighters[P.xrc], O = M.fighters[1 - P.xrc];
  if (M.phase !== 'fight' || F.xrcRound !== M.round || F.hp <= 0 || O.hp <= 0) { xrcSoulEnd(M, F, P, 'fim'); return; }
  // enquanto a alma está fora, o dono segue selado
  O.sealT = Math.max(O.sealT, 2);
  if (P.where === 'halo') {
    // golpe levado com a alma no halo (anotado no onDefend do quadro anterior): ela volta
    if (F.xrcHurtS && F.xrcHurtAt < M.frame) { F.xrcHurtS = 0; xrcReaver(M, F, O, P, 'golpe'); return; }
    if (!F.xrcLuz) { xrcSoulBack(M, F, O, P, 'luz'); return; }
  }
  xrcSoulMove(M, P, F, O);
  if (P.mode === 'voo' || P.where === 'halo') return;
  if (--F.xrcSoulT <= 0) { xrcSoulBack(M, F, O, P, 'tempo'); return; }
  if (P.where === 'papel') {
    if (!XRC_NO_REAVER.has(O.st) && xrcCovers(O, P)) { xrcReaver(M, F, O, P, 'corpo'); return; }
    if (xrcTryAtar(M, F, O, P)) return;
  }
  xrcTouch(M, F, O, P);
}
PROJ.xrcAlma = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, worldOut: true,
  hit: { dmg: 0, stun: 0, kb: [0, 0] },
  active() { return false; },
  init(M, P, F, O, o) {
    xrcGhost(P, F);
    P.where = o.hold; P.paper = o.paper || 0; P.mode = 'voo'; P.ft = 0;
    P.x0 = P.px = o.x; P.y0 = P.py = o.y; P.side = xrcLado(F.x, O.x, F.face);
  },
  step: xrcSoulStep,
  box: xrcGhostBox,
};
// ARRANCAR: a alma sai do peito do rival e voa até quem a segura (o papel mais perto, solta atrás dele, ou o halo)
function xrcExpel(M, F, O, luz) {
  let hold = luz ? 'halo' : 'solta', paper = null, best = Infinity;
  if (!luz) {
    for (const Q of xrcPapers(M, F)) {
      const d = Math.abs(Q.px - O.x);
      if (d <= XRC_SOUL_REACH && d < best) { best = d; paper = Q; }
    }
    if (paper) hold = 'papel';
  }
  if (paper) paper.soul = 1;
  const P = spawnProjectile(M, F, O, 'xrcAlma', { hold, paper: paper ? paper.id : 0, x: O.x, y: O.y - 110 });
  F.xrcHold = hold; F.xrcToll = 0; F.xrcSoulT = hold === 'solta' ? XRC_FREE_T : XRC_SOUL_T; F.xrcRites++;
  if (luz) F.xrcCd = XRC_CD_LUZ;
  O.sealT = Math.max(O.sealT, 2);
  if (O.st === 'hitstun') playAnim(O, 'xrcOco');
  emit(M, 'xrcExpel', F, { target: O.slot, px: O.x, py: O.y - 110, hold, tx: paper ? paper.px : P.px, ty: XRC_SOUL_Y, id: P.id });
  return P;
}

// ---------- a luz ----------
function xrcLuzOn(M, F) {
  F.xrcLuz = 1; F.xrcLuzT = 0;
  // todos os papéis queimam; a alma pregada vai para o halo com os toques que tinha
  const S = xrcSoulOf(M, F);
  if (S && S.where !== 'halo') { S.where = 'halo'; S.mode = 'voo'; S.ft = 0; S.x0 = S.px; S.y0 = S.py; S.paper = 0; F.xrcHold = 'halo'; }
  for (const Q of xrcPapers(M, F)) { Q.soul = 0; xrcBurnPaper(M, Q, 'luz'); }
  emit(M, 'xrcLuzOn', F, { rings: F.xrcRings });
}
function xrcLuzOff(M, F, why) {
  if (!F.xrcLuz) return;
  F.xrcLuz = 0; F.xrcLuzT = 0; F.xrcLuzOffAt = M.frame;
  emit(M, 'xrcLuzOff', F, { why, rings: F.xrcRings });
}
function xrcApagado(M, F) {
  xrcLuzOff(M, F, 'apagado');
  F.xrcRings = 0; F.xrcDarkT = XRC_DARK_T;
  emit(M, 'xrcApagado', F, { t: XRC_DARK_T });
}
// o quarto toque no halo: a alma é atada em luz (custa duas argolas e fecha a luz)
function xrcLuzAtar(M, F, O, P) {
  emit(M, 'xrcAtar', F, { px: P.px, py: P.py, target: O.slot, dmg: XRC_LUZ_ATAR_DMG, how: 'luz', toll: F.xrcToll });
  xrcFerir(M, F, O, XRC_LUZ_ATAR_DMG, true, { fx: 'xrcAtarHit', sfx: 'xrcAtar' });
  if (O.hp > 0) { O.sealT = Math.max(O.sealT, XRC_BIND_SEAL); emit(M, 'seal', O, { t: XRC_BIND_SEAL, by: F.slot }); }
  O.meter = Math.max(0, O.meter - XRC_BIND_METER);
  xrcAddRings(M, F, -XRC_LUZ_ATAR_COST, 'atarLuz');
  xrcLuzOff(M, F, 'atar');
  F.xrcCd = Math.max(F.xrcCd, XRC_CD_BIND); F.xrcBinds++;
  xrcSoulEnd(M, F, P, 'atar');
}
// pode abrir a luz: duas argolas, fora do Bastão Nu, no chão e com a própria alma no corpo
const xrcCanLight = (M, F) => F.xrcRings >= XRC_LUZ_MIN && !(F.xrcDarkT > 0) && !F.xrcLuz && !xrcSoulTaken(M, F);

// ---------- ganchos ----------
function xrcOnTick(M, F) {
  xrcInit(M, F);
  if (M.cine) return;
  // a mão (gerente sem corpo) existe o round inteiro e vai para o começo da lista: no projStep ela cobra o que o golpe do
  // rival fez no monge no quadro anterior e segura o rival dos combos, antes de qualquer outra entidade andar
  if (!M.projectiles.some(P => !P.dead && P.type === 'xrcMao' && P.xrc === F.slot)) {
    const P = spawnProjectile(M, F, M.fighters[1 - F.slot], 'xrcMao', {});
    M.projectiles.splice(M.projectiles.indexOf(P), 1); M.projectiles.unshift(P);
  }
  if (F.xrcCd > 0) F.xrcCd--;
  if (F.xrcDarkT > 0 && --F.xrcDarkT === 0) emit(M, 'xrcVoltam', F, {});
  // a devolução pelo halo só vale se a alma estiver lá (o passo da alma cobra); nos outros casos o recado caduca
  if (F.xrcHurtS && F.xrcHold !== 'halo') F.xrcHurtS = 0;
  // golpes levados na luz (anotados no quadro anterior): −1 argola cada, −2 nos fortes; zerou, é o Apagado
  if (F.xrcHurtR > 0) {
    const n = F.xrcHurtR; F.xrcHurtR = 0;
    xrcAddRings(M, F, -n, 'golpe');
    if (F.xrcRings <= 0) xrcApagado(M, F);
  }
  // a luz gasta uma argola a cada 90 quadros; acabando pelo tempo, fecha sem multa
  if (F.xrcLuz && M.phase === 'fight' && ++F.xrcLuzT % XRC_LUZ_DRAIN === 0) {
    xrcAddRings(M, F, -1, 'luz');
    if (F.xrcRings <= 0) xrcLuzOff(M, F, 'tempo');
  }
}
// na luz o canStart recusa os papéis (talismã, selo aos pés e talismã cadente); o resto sai
function xrcCanStart(M, F, id) {
  xrcInit(M, F);
  if (F.xrcLuz && (id === 'SN' || id === 'SD' || id === 'JS')) return false;
  return true;
}
function xrcOnStart(M, F, O, id) {
  xrcInit(M, F);
  // Laço do Mala: na luz o laço vai mais longe (o acerto de 380 no lugar do de 300)
  if (id === 'SF') F.hitMask |= 1 << (F.xrcLuz ? 0 : 1);
}
// Bastão Nu: os golpes de argolas fazem 80% (a haste sem a cabeça)
function xrcModHit(M, A, D, h, p, P) {
  if (P || h.cine || !(A.xrcDarkT > 0)) return h;
  const mv = moveOf(A);
  return mv && mv.xrcRing ? Object.assign({}, h, { dmg: Math.round(h.dmg * XRC_DARK_K) }) : h;
}
function xrcOnContact(M, A, D, r, h, p, P) {
  if (r !== 'hit' || h.cine || M.cine || D.hp <= 0) return;
  xrcInit(M, A);
  if (A.xrcLuz) {
    const S = xrcSoulOf(M, A);
    // com a alma no halo, cada golpe que acerta o corpo também a toca (uma vez por golpe); o quarto é o Atar de Luz
    if (S && S.where === 'halo' && S.mode !== 'voo' && !P && A.xrcHaloAt !== A.mvAt) {
      A.xrcHaloAt = A.mvAt; A.xrcToll++;
      if (A.xrcToll >= XRC_HALO_ATAR) { xrcLuzAtar(M, A, D, S); return; }
      emit(M, 'xrcToque', A, { px: S.px, py: S.py, n: A.xrcToll, target: D.slot, luz: 1 });
      xrcFerir(M, A, D, Math.max(XRC_HALO_MIN, Math.floor(h.dmg * XRC_HALO_K)), false, { fx: 'xrcToqueHit', sfx: 'xrcToque' });
      return;
    }
    // na luz, sem selo nem papel: qualquer acerto forte (ou de arrancar) arranca a alma para o halo
    if (!S && A.xrcHold === 'nada' && A.xrcCd <= 0 && ((h.big || 0) >= 1 || h.xrcExpel)) xrcExpel(M, A, D, true);
    return;
  }
  if (!h.xrcExpel) return;
  // (o golpe do rival no mesmo quadro só queima o selo no quadro seguinte: aqui o selo é o de antes da troca nos dois slots)
  if (!(D.sealT > 0)) { D.sealT = Math.max(D.sealT, XRC_SEAL_EXPEL); emit(M, 'seal', D, { t: XRC_SEAL_EXPEL, by: A.slot }); return; }
  if (A.xrcCd <= 0 && A.xrcHold === 'nada' && !xrcSoulOf(M, A)) xrcExpel(M, A, D, false);
}
// o rival acertou o monge: só ANOTA. No quadro seguinte a mão (projStep) queima 45 do selo dele e tira 30 do relógio da
// alma, o onTick tira as argolas da luz e o passo da alma devolve a do halo. Numa troca (os dois acertam no mesmo quadro)
// o combatStep aplica primeiro o golpe do slot 0; cobrando depois, o resultado é o mesmo nas duas ordens
function xrcOnDefend(M, D, A, r, hit) {
  if (r !== 'hit') return;
  xrcInit(M, D);
  D.xrcHitQ = (D.xrcHitAt === M.frame ? D.xrcHitQ : 0) + 1;
  const n = (hit.big || 0) >= 1 ? 2 : 1;
  if (D.xrcLuz || D.xrcLuzOffAt === M.frame) D.xrcHurtR += n;
  D.xrcHurtS = 1; D.xrcHurtAt = M.frame; D.xrcHitAt = M.frame;
}
// a cobrança dos golpes do quadro anterior (chamada pela mão, no projStep, depois dos dois lutadores)
function xrcCobraGolpes(M, F, O) {
  if (!(F.xrcHitQ > 0) || F.xrcHitAt >= M.frame) return;
  const n = F.xrcHitQ; F.xrcHitQ = 0;
  if (O.sealT > 0) O.sealT = Math.max(F.xrcHold !== 'nada' ? 2 : 0, O.sealT - XRC_SEAL_BURN * n);
  if (F.xrcHold === 'papel' || F.xrcHold === 'solta') F.xrcSoulT = Math.max(1, F.xrcSoulT - XRC_SOUL_HURT * n);
}
function xrcAfterState(M, F) {
  if (F.xrcRound !== M.round) return;
  // rede de segurança: a alma sumiu sem passar pelo kit (round novo, limpeza de cena): zera
  if (F.xrcHold !== 'nada' && !xrcSoulOf(M, F)) { F.xrcHold = 'nada'; F.xrcToll = 0; }
  if (M.phase === 'fight' && F.hp > 0) return;
  // KO e fim de round: a alma volta, a luz fecha
  const S = xrcSoulOf(M, F);
  if (S) xrcSoulEnd(M, F, S, 'fim');
  if (F.xrcLuz) xrcLuzOff(M, F, 'fim');
}
Object.assign(XRC_DEF, {
  onTick: xrcOnTick, canStart: xrcCanStart, onStart: xrcOnStart, modHit: xrcModHit, onContact: xrcOnContact, onDefend: xrcOnDefend, afterState: xrcAfterState,
});

// ---------- poses de base ----------
Object.assign(XRC_DEF.poses, xrcPoses({
  // Dois Dedos: a mão de trás sobe ao peito e sai em dois dedos esticados no rosto; o bastão fica plantado
  xrcJabW: { hip: [-10, -80], ln: 0, hd: 10, hF: [28, 6], hB: [6, -14], fF: [24, -4], fB: [-26, 0], sa: -90, sg: 128 },
  xrcJab: { hip: [10, -78], ln: 14, hd: 6, hF: [26, 8], hB: [58, -20], fF: [30, 0], fB: [-24, 0], sa: -88, sg: 128 },
  xrcJabEnd: { hip: [-4, -80], ln: 6, hd: 10, hF: [28, 6], hB: [36, -16], fF: [26, -2], fB: [-26, 0], sa: -90, sg: 128 },
  // Tinido: o bastão tomba para trás e a cabeça de argolas vem por cima, curta, na testa
  xrcTapW: { hip: [-10, -80], ln: -4, hd: 8, hF: [20, -10], hB: [10, -8], fF: [24, -2], fB: [-26, 0], sa: -112, sg: 110 },
  xrcTap: { hip: [4, -80], ln: 10, hd: 6, hF: [44, -8], hB: [4, -4], fF: [30, 0], fB: [-24, 0], sa: -18, sg: 60 },
  xrcTapEnd: { hip: [0, -80], ln: 6, hd: 10, hF: [36, -2], hB: [8, -8], fF: [28, 0], fB: [-24, 0], sa: -50, sg: 90 },
  // Seis Argolas: as duas mãos erguem o bastão atrás da cabeça e as seis argolas descem juntas
  xrcSlamW: { hip: [-12, -84], ln: -12, hd: 0, hF: [10, -56], hB: [-8, -50], fF: [26, -2], fB: [-28, 0], sa: -150, sg: 120, sb: 70, glow: 0.3 },
  xrcSlam: { hip: [10, -70], ln: 24, hd: 12, hF: [50, -6], hB: [34, 4], fF: [40, 0], fB: [-34, 0], sa: -6, sg: 90, sb: 50, glow: 1 },
  xrcSlamEnd: { hip: [6, -72], ln: 18, hd: 14, hF: [44, 8], hB: [30, 12], fF: [38, 0], fB: [-32, 0], sa: 14, sg: 90, sb: 50 },
  // Ponteira no Peito: o bastão deitado, a ponteira à frente, e o corpo todo atrás dela
  xrcThrustW: { hip: [-14, -80], ln: -6, hd: 8, hF: [-6, 4], hB: [-24, 0], fF: [26, 0], fB: [-30, 0], sa: 180, sg: 70, sb: 110 },
  xrcThrust: { hip: [16, -74], ln: 20, hd: 6, hF: [52, 0], hB: [16, 4], fF: [50, 0], fB: [-36, 0], sa: 180, sg: 70, sb: 110, glow: 0.6 },
  xrcThrustEnd: { hip: [10, -76], ln: 14, hd: 8, hF: [40, 4], hB: [8, 6], fF: [44, 0], fB: [-34, 0], sa: 178, sg: 70, sb: 110 },
  // Argolas de Baixo: a cabeça de argolas rente ao chão e o arco para cima
  xrcUpW: { hip: [-6, -64], ln: 20, hd: 14, hF: [36, 30], hB: [16, 30], fF: [30, 0], fB: [-30, 0], sa: 20, sg: 60, sb: 30 },
  xrcUpMid: { hip: [2, -80], ln: 4, hd: 2, hF: [38, 14], hB: [20, 10], fF: [28, 0], fB: [-26, 0], sa: -24, sg: 100, sb: 70, glow: 0.6 },
  xrcUp: { hip: [4, -88], ln: -10, hd: -10, hF: [30, -40], hB: [10, -34], fF: [24, 0], fB: [-24, 0], sa: -74, sg: 92, sb: 64, glow: 0.6 },
  // Sola de Palha: o chute de sola, o bastão plantado servindo de apoio
  xrcKickW: { hip: [-6, -84], ln: -4, hd: 10, hF: [30, 2], hB: [16, -12], fF: [30, -46], fB: [-24, 0], sa: -90, sg: 124 },
  xrcKick: { hip: [-8, -84], ln: -16, hd: 14, hF: [24, -2], hB: [10, -20], fF: [82, -60], fB: [-20, 0], sa: -94, sg: 122 },
  xrcKickEnd: { hip: [-4, -82], ln: -6, hd: 12, hF: [28, 2], hB: [14, -14], fF: [44, -22], fB: [-22, 0], sa: -90, sg: 124 },
  // Rapa de Palha: desce no bastão e a sola varre rente ao chão
  xrcSweepW: { hip: [-4, -58], ln: 16, hd: 16, hF: [34, 12], hB: [10, 30], fF: [22, 0], fB: [-22, 0], sa: -86, sg: 92 },
  xrcSweep: { hip: [0, -42], ln: 22, hd: 16, hF: [34, 30], hB: [-10, 36], fF: [86, -4], fB: [-26, 0], sa: -84, sg: 74 },
  // no ar
  xrcJabAir: { hip: [0, -90], ln: 14, hd: 10, hF: [20, 20], hB: [48, 36], fF: [18, -30], fB: [-14, -16], sa: -60, sg: 100 },
  xrcAirKickW: { hip: [0, -90], ln: 6, hd: 10, hF: [22, -2], hB: [0, -30], fF: [26, -44], fB: [-14, -30], sa: -100, sg: 110 },
  xrcAirKick: { hip: [0, -88], ln: -20, hd: 14, hF: [18, -10], hB: [-10, -30], fF: [78, -24], fB: [-14, -40], sa: -120, sg: 110 },
  xrcAirSwingW: { hip: [0, -90], ln: -14, hd: -4, hF: [10, -56], hB: [-6, -50], fF: [16, -36], fB: [-12, -22], sa: -140, sg: 110, sb: 60 },
  xrcAirSwing1: { hip: [0, -88], ln: 10, hd: 6, hF: [44, 16], hB: [24, 10], fF: [14, -38], fB: [-12, -22], sa: 40, sg: 80, sb: 40 },
  xrcAirSwing2: { hip: [0, -88], ln: 24, hd: 10, hF: [40, 30], hB: [24, 28], fF: [14, -38], fB: [-12, -24], sa: 80, sg: 80, sb: 40, glow: 1 },
}));

MOVES.exorcist = {
  L1: {
    name: 'Dois Dedos', s: 5, a: 3, r: 10,
    anim: [[0, 'ready'], [3, 'xrcJabW', 'o'], [5, { p: 'xrcJab', gh: 0.3 }, 'snap'], [8, 'xrcJab'], [12, 'xrcJabEnd', 'o'], [18, 'ready', 'sine']],
    vel: [[0, 0], [2, 480], [5, 240], [7, 0]],
    hits: [{ f: 5, n: 3, seg: XRC_PALM, pad: 18, dmg: 34, stun: 18, bstun: 11, kb: [180, 0], stop: 4, h: 'high', fx: 'xrcDedos', sfx: 'xrcTap' }],
    ev: [[5, 'xrcDedosFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 16],
  },
  L2: {
    name: 'Tinido', s: 6, a: 3, r: 12, xrcRing: true,
    anim: [[0, 'xrcJab'], [3, 'xrcTapW', 'o'], [6, { p: 'xrcTap', gh: 0.4 }, 'snap'], [9, 'xrcTap'], [14, 'xrcTapEnd', 'o'], [21, 'ready', 'sine']],
    vel: [[0, 0], [3, 160], [7, 0]],
    hits: [{ f: 6, n: 3, seg: XRC_RING_HASTE, pad: 20, dmg: 40, stun: 21, bstun: 12, kb: [220, 0], stop: 5, h: 'high', fx: 'xrcTinir', sfx: 'xrcRing' }],
    ev: [[6, 'xrcTinidoFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 18],
  },
  H: {
    name: 'Seis Argolas', s: 13, a: 4, r: 22, xrcRing: true,
    anim: [[0, 'ready'], [6, { p: 'xrcSlamW', gh: 0.2 }, 'o'], [11, { p: 'xrcSlamW', hip: [-14, -86] }], [13, { p: 'xrcSlam', gh: 0.9 }, 'snap'], [17, 'xrcSlam'], [27, 'xrcSlamEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [13, 220], [16, 0]],
    hits: [{ f: 13, n: 4, seg: XRC_RING_HASTE, pad: 26, dmg: 82, stun: 24, bstun: 17, kb: [380, 0], stop: 8, h: 'mid', fx: 'xrcTinir', sfx: 'xrcRingBig', big: 1, g: 30 }],
    ev: [[6, 'xrcErgueFx'], [13, 'xrcSeisFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HF: {
    name: 'Ponteira no Peito', s: 13, a: 4, r: 22,
    anim: [[0, 'ready'], [6, 'xrcThrustW', 'o'], [11, { p: 'xrcThrustW', hip: [-16, -80] }], [13, { p: 'xrcThrust', gh: 1 }, 'snap'], [17, 'xrcThrust'], [27, 'xrcThrustEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [9, 0], [11, 760], [17, 0]],
    hits: [{ f: 13, n: 4, seg: XRC_FERRULE, pad: 22, dmg: 78, stun: 24, bstun: 16, kb: [620, -80], stop: 8, h: 'mid', fx: 'xrcPonteira', sfx: 'xrcPonteira', big: 1 }],
    ev: [[13, 'xrcPonteiraFx']],
    cancel: ['S', 'X'], cw: [13, 30],
  },
  HU: {
    name: 'Argolas de Baixo', s: 9, a: 5, r: 22, xrcRing: true,
    anim: [[0, 'ready'], [5, 'xrcUpW', 'o'], [9, { p: 'xrcUpMid', gh: 0.8 }, 'snap'], [14, { p: 'xrcUp', gh: 0.5 }, 'o'], [24, 'xrcTapEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 180], [10, 0]],
    hits: [{ f: 9, n: 5, seg: XRC_RING_HASTE, pad: 26, dmg: 64, stun: 34, bstun: 14, kb: [60, -1000], stop: 7, h: 'mid', fx: 'xrcTinir', sfx: 'xrcRing', big: 1, jp: 0 }],
    ev: [[9, 'xrcSobeFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Sola de Palha', s: 8, a: 4, r: 15,
    anim: [[0, 'ready'], [4, 'xrcKickW', 'o'], [8, { p: 'xrcKick', gh: 0.4 }, 'snap'], [11, 'xrcKick'], [17, 'xrcKickEnd', 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [3, 260], [8, 60], [10, 0]],
    hits: [{ f: 8, n: 4, seg: XRC_LEG, pad: 20, dmg: 52, stun: 18, bstun: 12, kb: [320, 0], stop: 5, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' }],
    ev: [[8, 'xrcChuteFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [8, 19],
  },
  KD: {
    name: 'Rapa de Palha', s: 9, a: 4, r: 19,
    anim: [[0, 'ready'], [5, 'xrcSweepW', 'o'], [9, { p: 'xrcSweep', gh: 0.5 }, 'snap'], [13, 'xrcSweep'], [21, 'xrcSweepW', 'o'], [32, 'ready', 'sine']],
    vel: [[0, 0], [5, 160], [10, 0]],
    hits: [{ f: 9, n: 4, seg: XRC_LEG, pad: 20, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'xrcSola', sfx: 'xrcRapa' }],
    ev: [[9, 'xrcRapaFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Dois Dedos no Ar', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'xrcFall'], [3, { p: 'xrcAirKickW', hB: [8, -16] }, 'o'], [5, { p: 'xrcJabAir', gh: 0.4 }, 'snap'], [9, 'xrcJabAir'], [20, 'xrcFall', 'sine']],
    hits: [{ f: 5, n: 4, seg: XRC_PALM, pad: 20, dmg: 34, stun: 18, kb: [200, -160], akb: [200, -320], stop: 4, h: 'high', fx: 'xrcDedos', sfx: 'xrcTap' }],
    ev: [[5, 'xrcDedosFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  JK: {
    name: 'Sandália Voadora', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'xrcFall'], [3, 'xrcAirKickW', 'o'], [6, { p: 'xrcAirKick', gh: 0.6 }, 'snap'], [12, 'xrcAirKick'], [23, 'xrcFall', 'sine']],
    hits: [{ f: 6, n: 6, seg: XRC_LEG_HIP, pad: 22, dmg: 46, stun: 20, kb: [300, -120], akb: [280, -320], stop: 5, h: 'mid', fx: 'xrcSola', sfx: 'xrcSola' }],
    ev: [[6, 'xrcChuteFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  JH: {
    name: 'Argolas que Descem', s: 8, a: 12, r: 12, air: true, landLag: 8, xrcRing: true,
    anim: [[0, 'xrcFall'], [4, 'xrcAirSwingW', 'o'], [8, { p: 'xrcAirSwing1', gh: 0.6 }, 'snap'], [12, 'xrcAirSwing1'], [15, { p: 'xrcAirSwing2', gh: 0.9 }, 'snap'], [20, 'xrcAirSwing2'], [32, 'xrcFall', 'sine']],
    hits: [
      { f: 8, n: 4, seg: XRC_RING, pad: 24, dmg: 30, stun: 22, kb: [120, -100], akb: [120, -220], stop: 4, h: 'high', fx: 'xrcTinir', sfx: 'xrcRing' },
      { f: 15, n: 5, seg: XRC_RING, pad: 26, dmg: 42, stun: 22, kb: [240, -200], akb: [180, 760], gb: true, stop: 7, h: 'high', fx: 'xrcTinir', sfx: 'xrcRingBig', big: 1 },
    ],
    ev: [[4, 'xrcErgueFx'], [15, 'xrcSeisFx']],
  },
};
