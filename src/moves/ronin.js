// Golpes do Rōnin da Lâmina Guiada (dados) — a mecânica, as ajudas dos roteiros e a base: o Dedo que Saca, o Revés do
// Fio, o Corte do Pensamento, a Linha Reta, a Lâmina que Sobe, os chutes de sandália e os aéreos. Os outros ficam em
// ronin-special.js (especiais, supremo e IA), ronin-plus.js (direções, aéreos de ↓ e o combo neutro) e ronin-combos.js
// (sequências e o cadastro em CHAR_DEFS).
//
// MECÂNICA DE ASSINATURA — O ÍMPETO. Uma regra só: o empurrão de cada corte é a memória dos cortes anteriores. Nada se
// guarda no rival e nada detona. Tudo é estado da simulação (determinístico), com o prefixo `rln`:
//  - ARCO DO CORTE: todo acerto de lâmina tem `rlnArc` (graus no referencial da linha rōnin→rival: 0 afasta, −90 sobe,
//    90 desce, 180 traz). O número sai da geometria: é o rumo do centro das caixas entre o primeiro e o último quadro
//    ativo (o teste confere em até 25°). Rival atrás: a componente x vira (face·dir). Chutes e bainha não têm arco.
//  - ÍMPETO F.rlnI = {x, y}, módulo 0 a 1, no mesmo referencial. No PRIMEIRO QUADRO ATIVO de cada acerto de lâmina,
//    acerte ou não (o corte no vazio também embala), I ← I·0,65 + arco·0,42, uma vez por acerto (F.rlnMask). Quem faz é
//    o rlnCommit, chamado no afterState (o quadro do golpe já andou) e, por garantia, no modHit.
//  - EMPURRÃO (modHit, só acertos com rlnArc): kb e akb = kb do golpe + I·K, K = 600·|I|; depois as regras do rumo
//    (rlnSteer): vertical entre −200 e 0 vira 0; para baixo acima de 200 com o rival no ar: gb; rival no chão com
//    I.y > 0,6 e |I| ≥ 0,7: kd + gb; horizontal < −150: pullTo 80; horizontal ≥ 520: wb; acerto que não é o último do
//    golpe limita o módulo a 260; pré-compensado pelo peso do rival (kb[0]·wt, kb[1]·√wt).
//  - SILÊNCIO (|I| < 0,2 antes do commit): o corte é um IAI (dano ×1,25, stun +6, sem empurrão extra), um por combo.
//  - FLUXO: golpe de lâmina que começa com |I| ≥ 0,5 e arco alinhado (cos ≥ 0,7) pula 2 quadros do preparo.
//  - FREIO: começa com |I| ≥ 0,5 e arco contrário (cos ≤ −0,5): dano ×0,8 nos acertos desse golpe.
//  - ASSENTAR: 30 quadros sem acerto de lâmina ativo → I ×0,96 por quadro (abaixo de 0,05 vira 0). Levar golpe de 50
//    ou mais: I ×0,5. A Bainha Fechada e a Queda Embainhando zeram.
//  - LÂMINA FORA: o Saque (SN), o Saque Celeste (JS) e o supremo mandam a lâmina inteira (PROJ.rlnVoo). F.rlnFora = 36
//    (45 se ele apanha); enquanto > 0, o canStart recusa golpe com rlnBlade. Choque devolve a lâmina em 14.
'use strict';

const RLN_DECAY = 0.65, RLN_GAIN = 0.42, RLN_K = 600, RLN_SILENCE = 0.2, RLN_FLOW = 0.5, RLN_FLOW_COS = 0.7, RLN_BRAKE_COS = -0.5;
const RLN_BRAKE_DMG = 0.8, RLN_IAI_DMG = 1.25, RLN_IAI_STUN = 6, RLN_QUIET = 30, RLN_SETTLE = 0.96, RLN_ZERO = 0.05, RLN_HEAVY = 50;
const RLN_STEP_CAP = 260, RLN_FLAT = 200, RLN_SLAM = 200, RLN_PULL = -150, RLN_PULL_TO = 80, RLN_WALL = 520, RLN_KD_Y = 0.6, RLN_KD_MAG = 0.7;
const RLN_FORA = 36, RLN_FORA_HURT = 45, RLN_FORA_CLASH = 14;
const RLN_VOO_V = 1300, RLN_VOO_RANGE = 480;
const RLN_FLOW_SKIP = 2;

const RLN_SANDAL = ['kF', 'fF'];
const RLN_SANDAL_HIP = ['hip', 'kF', 'fF'];
const RLN_HEEL = ['kB', 'fB'];
const RLN_KNEE = ['hip', 'kF'];
const RLN_SAYA_SEG = [['hB', 'swTip']];

const rlnLim = () => ARENA.half - ARENA.wallPad;
const rlnMag = I => Math.hypot(I.x, I.y);
const rlnDir = (F, O) => (O ? sgn(O.x - F.x) || F.face : F.face);
// vetor do arco no referencial da linha até o rival (rival atrás: a componente x vira)
function rlnArcVec(F, O, deg) {
  const a = deg * DEG;
  return { x: Math.cos(a) * F.face * rlnDir(F, O), y: Math.sin(a) };
}

// ---------- estado ----------
function rlnInit(M, F) {
  if (F.rlnRound === M.round) return;
  F.rlnRound = M.round;
  F.rlnI = { x: 0, y: 0 }; F.rlnMask = 0; F.rlnIaiMask = 0; F.rlnIaiUsed = 0; F.rlnQuiet = 99; F.rlnFora = 0;
  F.rlnFreio = 0; F.rlnFluxo = 0; F.rlnVooId = 0; F.rlnVooEnd = 0; F.rlnVooHit = 0; F.rlnPre = { x: 0, y: 0 }; F.rlnCuts = 0;
}
// troca o Ímpeto (sempre um objeto novo; módulo no máximo 1)
function rlnSetI(F, x, y) {
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  F.rlnI = { x, y };
}
// o embalo de um corte (ou do voo da lâmina): I ← I·0,65 + arco·0,42
function rlnPush(M, F, O, deg, why) {
  const pre = rlnMag(F.rlnI), v = rlnArcVec(F, O, deg);
  rlnSetI(F, F.rlnI.x * RLN_DECAY + v.x * RLN_GAIN, F.rlnI.y * RLN_DECAY + v.y * RLN_GAIN);
  F.rlnQuiet = 0; F.rlnCuts = (F.rlnCuts || 0) + 1;
  emit(M, 'rlnCut', F, { ix: F.rlnI.x, iy: F.rlnI.y, arc: deg, iai: pre < RLN_SILENCE, pre, why: why || 'corte', dir: rlnDir(F, O) });
  return pre;
}
// commit de um acerto de lâmina: uma vez por acerto, no primeiro quadro ativo, acerte ou não
function rlnCommit(M, F, O, h) {
  if (h.rlnArc === undefined) return;
  const bit = 1 << h.idx;
  if (F.rlnMask & bit) return;
  F.rlnMask |= bit;
  const pre = rlnPush(M, F, O, h.rlnArc, 'corte');
  if (pre < RLN_SILENCE) F.rlnIaiMask |= bit;
}
const rlnBladeHit = h => h.rlnArc !== undefined;
// a lâmina volta para a bainha: Silêncio na hora (e a que estava fora volta)
function rlnSheathe(M, F, why) {
  rlnSetI(F, 0, 0);
  F.rlnQuiet = 99;
  if (F.rlnFora > 0) {
    for (const P of M.projectiles) if (P.owner === F.slot && P.type === 'rlnVoo') killProj(M, P, 'recall');
    F.rlnFora = 0; F.rlnVooId = 0;
  }
  emit(M, 'rlnFecha', F, { why: why || '' });
}

// ---------- passo por quadro (depois do estado: o quadro do golpe já andou) ----------
function rlnAfterState(M, F, O) {
  rlnInit(M, F);
  const mv = F.st === 'attack' ? moveOf(F) : null;
  let active = false;
  if (mv) {
    for (const h of mv.hits) {
      if (!rlnBladeHit(h)) continue;
      if (F.mf === h.f) rlnCommit(M, F, O, h);
      if (F.mf >= h.f && F.mf < h.f + h.n) active = true;
    }
  } else { F.rlnFreio = 0; F.rlnFluxo = 0; }
  // assentar: 30 quadros sem acerto de lâmina ativo
  if (active) F.rlnQuiet = 0;
  else if (++F.rlnQuiet > RLN_QUIET && (F.rlnI.x || F.rlnI.y)) {
    const x = F.rlnI.x * RLN_SETTLE, y = F.rlnI.y * RLN_SETTLE;
    if (Math.hypot(x, y) < RLN_ZERO) rlnSetI(F, 0, 0); else rlnSetI(F, x, y);
  }
  // um iai por combo: o combo acabou quando o rival voltou ao neutro e ele não está golpeando
  if (O && O.comboHits === 0 && F.st !== 'attack') F.rlnIaiUsed = 0;
  rlnStepFora(M, F);
  rlnReplayO(M, F, O);
}
// ---------- simetria de slot ----------
// O motor anda o slot 0 e depois o slot 1 (stepMatch). Com o Rōnin no slot 1, o rival já andou neste quadro quando o
// roteiro lê e escreve a posição dele; no slot 0, ainda não. Para dar o mesmo resultado espelhado, vale sempre a ordem
// do slot 0: o roteiro vê o rival como no fim do quadro anterior e o passo físico do rival vem depois da escrita. No
// slot 1, o onTick volta o rival ao fim do quadro anterior (posição da história, sf e af −1) e o afterState refaz o
// passo físico sobre o que o roteiro escreveu (ou devolve o estado de antes, se o roteiro não mexeu nele).
function rlnRewindO(M, F, O) {
  F.rlnRw = null;
  if (!O || F.st !== 'attack' || O.slot > F.slot || M.freeze || M.cine || F.slowT > 0 || O.slowT > 0 || O.sf === 0) return;
  const h = histAt(O, 0);
  if (!h) return;
  F.rlnRw = { x: O.x, y: O.y, vx: O.vx, vy: O.vy, dy: O.y - h.y, rx: h.x, ry: h.y };
  O.x = h.x; O.y = h.y; O.sf--; O.af--; O.rlnVyW = 0;
}
function rlnReplayO(M, F, O) {
  const s = F.rlnRw;
  if (!s || !O) return;
  F.rlnRw = null;
  const vyW = O.rlnVyW || O.vy !== s.vy;
  O.rlnVyW = 0;
  O.sf++; O.af++;
  if (!vyW && O.x === s.rx && O.y === s.ry && O.vx === s.vx) { O.x = s.x; O.y = s.y; return; }
  if (vyW) integrate(M, O, F);
  else { const lim = rlnLim(); O.x = clamp(O.x + O.vx * DT, -lim, lim); O.y = Math.min(0, O.y + s.dy); }
  if (O.st === 'hitstun') O.af = stunAnimFrame(O, charOf(O).anims[O.anim]);
}
// a lâmina fora: conta a volta; se o voo morreu antes da hora sem encostar em ninguém (choque), volta em 14
function rlnStepFora(M, F) {
  if (F.rlnVooId) {
    const alive = M.projectiles.some(P => P.id === F.rlnVooId && !P.dead);
    if (!alive) {
      if (!F.rlnVooHit && M.frame < F.rlnVooEnd - 1) { F.rlnFora = Math.min(F.rlnFora, RLN_FORA_CLASH); emit(M, 'rlnVolta', F, { why: 'choque' }); }
      else emit(M, 'rlnVolta', F, { why: 'fim' });
      F.rlnVooId = 0; F.rlnVooHit = 0;
    }
  }
  if (F.rlnFora > 0 && --F.rlnFora === 0) emit(M, 'rlnBainha', F, {});
}

// ---------- ganchos ----------
function rlnOnStart(M, F, O, id, mv) {
  rlnInit(M, F);
  F.rlnMask = 0; F.rlnIaiMask = 0; F.rlnFreio = 0; F.rlnFluxo = 0;
  if (id === 'X') F.rlnPre = { x: F.rlnI.x, y: F.rlnI.y };
  const h = mv.hits.find(rlnBladeHit), m = rlnMag(F.rlnI);
  if (!h || m < RLN_FLOW) return;
  const v = rlnArcVec(F, O, h.rlnArc), cos = (F.rlnI.x * v.x + F.rlnI.y * v.y) / m;
  if (cos >= RLN_FLOW_COS) {
    const skip = Math.min(RLN_FLOW_SKIP, mv.s - 3);
    F.rlnFluxo = 1;
    if (skip > 0) { F.mf = skip; F.af = skip; }
    emit(M, 'rlnFluxo', F, { mv: id, skip: Math.max(0, skip) });
  } else if (cos <= RLN_BRAKE_COS) {
    F.rlnFreio = 1;
    emit(M, 'rlnFreio', F, { mv: id });
  }
}
// a lâmina fora: nenhum golpe de lâmina sai (chutes, bainha, Mudra e Bainha Fechada saem)
function rlnCanStart(M, F, id, mv) {
  rlnInit(M, F);
  return !(F.rlnFora > 0 && mv.rlnBlade);
}

// as regras do rumo sobre o vetor final [x, y] (no chão ou no ar)
function rlnSteer(out, v, D, air, I, last) {
  let [x, y] = v;
  if (!last) { const m = Math.hypot(x, y); if (m > RLN_STEP_CAP) { x *= RLN_STEP_CAP / m; y *= RLN_STEP_CAP / m; } }
  const mag = rlnMag(I);
  if (!air) {
    if (y < 0 && y > -RLN_FLAT) y = 0;
    if (I.y > RLN_KD_Y && mag >= RLN_KD_MAG && last) { out.kd = true; out.gb = true; }
  } else if (y > RLN_SLAM) out.gb = true;
  if (x < RLN_PULL) { out.pullTo = RLN_PULL_TO; x = 0; }
  if (x >= RLN_WALL && last) out.wb = true;
  return [x, y];
}
function rlnModHit(M, A, D, h, p, P) {
  rlnInit(M, A);
  if (P || h.cine || h.freeze || M.cine) return h;
  const mv = moveOf(A);
  if (!mv) return h;
  const out = Object.assign({}, h);
  if (A.rlnFreio) out.dmg = Math.max(1, Math.round(h.dmg * RLN_BRAKE_DMG));
  if (!rlnBladeHit(h)) return out;
  rlnCommit(M, A, D, h);
  const bit = 1 << h.idx, last = h.idx === mv.hits.length - 1, air = D.y < -2 || D.st === 'juggle' || D.st === 'air' || D.st === 'airRecover';
  const iai = (A.rlnIaiMask & bit) && !A.rlnIaiUsed;
  let add = [0, 0];
  if (iai) {
    A.rlnIaiUsed = 1;
    out.dmg = Math.round(out.dmg * RLN_IAI_DMG); out.stun = h.stun + RLN_IAI_STUN; out.rlnIai = true;
    emit(M, 'rlnIai', A, { target: D.slot, px: p[0], py: p[1], mv: mv.id });
  } else {
    const I = A.rlnI, K = RLN_K * rlnMag(I);
    add = [I.x * K, I.y * K];
  }
  // o vetor no referencial da linha (x afasta); o motor multiplica por dir no doHit
  const wt = statsOf(D).weight || 1, sw = Math.sqrt(wt);
  const kb = rlnSteer(out, [h.kb[0] + add[0], h.kb[1] + add[1]], D, false, A.rlnI, last);
  const akb = rlnSteer(out, [h.akb[0] + add[0], h.akb[1] + add[1]], D, true, A.rlnI, last);
  out.kb = [kb[0] * wt, kb[1] * sw];
  out.akb = [akb[0] * wt, akb[1] * sw];
  if (out.pullTo !== undefined) { out.kb[0] = 0; out.akb[0] = 0; }
  if (last && rlnMag(A.rlnI) >= RLN_KD_MAG && !iai) out.rlnLevado = true;
  return out;
}
function rlnOnContact(M, A, D, r, h, p, P) {
  rlnInit(M, A);
  if (P && P.type === 'rlnVoo' && (r === 'hit' || r === 'block')) A.rlnVooHit = 1;
  if (!P && r === 'hit' && h.rlnLevado && D.st === 'juggle' && D.hp > 0) playAnim(D, 'rlnLevado');
}
// golpe forte corta o Ímpeto pela metade; apanhar com a lâmina fora atrasa a volta
function rlnOnDefend(M, D, A, r, h) {
  rlnInit(M, D);
  if (r !== 'hit' || M.cine) return;
  if (h.dmg >= RLN_HEAVY && (D.rlnI.x || D.rlnI.y)) { rlnSetI(D, D.rlnI.x * 0.5, D.rlnI.y * 0.5); emit(M, 'rlnAbalo', D, {}); }
  if (D.rlnFora > 0) D.rlnFora = Math.max(D.rlnFora, RLN_FORA_HURT);
}
Object.assign(RLN_DEF, {
  onTick: (M, F, O) => rlnRewindO(M, F, O), afterState: rlnAfterState, onStart: rlnOnStart, canStart: rlnCanStart, modHit: rlnModHit, onContact: rlnOnContact, onDefend: rlnOnDefend,
});

// ---------- o voo da lâmina ----------
// o ângulo do voo a partir do Ímpeto, no referencial da linha (positivo = para baixo); em Silêncio, `still`
function rlnVooAngle(F, lo, hi, still) {
  const I = F.rlnI;
  if (rlnMag(I) < RLN_SILENCE) return still;
  const x = Math.max(0, I.x), y = I.y;
  if (!x && !y) return still;
  return clamp(Math.atan2(y, x) / DEG, lo, hi);
}
// manda a lâmina: o arco do voo entra no commit no disparo; a lâmina fica fora 36 quadros
function rlnThrow(M, F, O, deg, dmg, air) {
  rlnPush(M, F, O, deg, 'voo');
  const P = spawnProjectile(M, F, O, 'rlnVoo', { a: deg, dmg, air: air ? 1 : 0 });
  F.rlnFora = RLN_FORA; F.rlnVooId = P.id; F.rlnVooHit = 0;
  F.rlnVooEnd = M.frame + Math.ceil(RLN_VOO_RANGE / RLN_VOO_V * 60) + 2;
  return P;
}
PROJ.rlnVoo = {
  life: 40, hits: 1, noReflect: true,
  hit: { dmg: 40, stun: 20, bstun: 12, kb: [240, 0], akb: [220, -380], stop: 6, h: 'mid', fx: 'rlnVooHit', sfx: 'rlnCorta', chip: 3 },
  init(M, P, F, O, o) {
    const a = (o.a || 0) * DEG;
    P.face = F.face; P.ang = o.a || 0;
    P.x = F.x + F.face * 54; P.y = F.y - (o.air ? 92 : 124);
    P.vx = F.face * Math.cos(a) * RLN_VOO_V; P.vy = Math.sin(a) * RLN_VOO_V;
    P.dist = 0;
    if (o.dmg && o.dmg !== 40) P.hitOverride = Object.assign({}, projHit(P), { dmg: o.dmg });
  },
  step(M, P) {
    P.x += P.vx * DT; P.y += P.vy * DT;
    P.dist += RLN_VOO_V * DT;
    if (P.y > -8) { P.y = -8; killProj(M, P, 'chão'); return; }
    if (P.dist >= RLN_VOO_RANGE) killProj(M, P, 'range');
  },
  // a caixa cobre a lâmina inteira no rumo do voo
  box(P) {
    const dx = Math.abs(Math.cos(P.ang * DEG)) * 78, dy = Math.abs(Math.sin(P.ang * DEG)) * 78;
    return [P.x - dx - 20, P.y - dy - 20, dx * 2 + 40, dy * 2 + 40];
  },
};

// ---------- ajudas dos roteiros ----------
// leva o Rōnin até (tx, ty) neste quadro, compensando a gravidade
function rlnGoTo(F, tx, ty) {
  const lim = rlnLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function rlnHold(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(O.x, clamp(x, -rlnLim(), rlnLim()), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1; O.rlnVyW = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const RLN_HELD_ST = new Set(['hitstun', 'juggle']);
// o primeiro acerto entrou e o rival ainda está atordoado
const rlnCanHold = (F, O) => (F.hitMask & 1) && RLN_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival onde está (em pé ou no ar) enquanto a lâmina trabalha em volta dele
function rlnPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !rlnCanHold(F, O)) return false;
  if (O.y < -2) { rlnHold(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  // (a ordem dos slots não importa aqui: rlnRewindO e rlnReplayO, acima)
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
// empurra o rival junto, sem passar da parede
function rlnShove(F, O, dx) {
  const lim = rlnLim();
  O.x = clamp(O.x + F.face * dx, -lim, lim);
  O.vx = 0;
}
const rlnFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses dos cortes ----------
// um corte guiado: o centro da lâmina anda `m` no rumo do arco entre o primeiro e o último quadro ativo, e o alcance
// (borda da caixa mais longe) fica em R. Devolve as quatro poses da lâmina: preparo (W), começo (A), fim (Z) e
// continuação (F)
function rlnCut(R, arc, m, sa0, sa1, cy, o = {}) {
  const a = arc * DEG, dx = Math.cos(a) * m, dy = Math.sin(a) * m;
  const e0 = RLN_HALF * Math.abs(Math.cos(sa0 * DEG)) + RLN_PAD, e1 = RLN_HALF * Math.abs(Math.cos(sa1 * DEG)) + RLN_PAD;
  const x0 = R - Math.max(e0, dx + e1);
  const A = [x0, cy - dy / 2, sa0], Z = [x0 + dx, cy + dy / 2, sa1];
  const back = o.back !== undefined ? o.back : 1.3, fol = o.fol !== undefined ? o.fol : 0.9;
  const fl = o.air ? b => b : rlnFloor;
  const W = fl([A[0] - dx * back, A[1] - dy * back, sa0 - (o.turnW !== undefined ? o.turnW : 18)]);
  const F = fl([Z[0] + dx * fol, Z[1] + dy * fol, sa1 + (o.turnF !== undefined ? o.turnF : 14)]);
  return { W, A, Z, F };
}
// a lâmina nunca atravessa o chão (as poses de preparo e continuação sobem se precisar)
function rlnFloor(b) {
  const lim = -8 - RLN_HALF * Math.abs(Math.sin(b[2] * DEG));
  return [b[0], Math.min(b[1], lim), b[2]];
}
// as quatro poses de um corte sobre um corpo (o corpo quase não se mexe: a lâmina faz tudo)
function rlnCutPoses(prefix, body, cut, bodyW, bodyF) {
  const o = {};
  o[prefix + 'W'] = Object.assign({}, bodyW || body, cut.noW ? {} : { bl: cut.W });
  o[prefix + 'A'] = Object.assign({}, body, { bl: cut.A });
  o[prefix + 'Z'] = Object.assign({}, body, { bl: cut.Z });
  o[prefix + 'F'] = Object.assign({}, bodyF || body, { bl: cut.F });
  return o;
}
const rlnBody = (o = {}) => Object.assign({ hip: [-2, -84], ln: 2, hd: 2, hB: [16, 40], fF: [26, 0], fB: [-24, 0] }, o);

// ---------- poses de base ----------
const RLN_CUT_L1 = rlnCut(160, -20, 30, -74, -62, -116);
const RLN_CUT_L2 = rlnCut(175, 25, 32, 122, 110, -124);
const RLN_CUT_H = rlnCut(210, 60, 50, 28, 52, -132, { back: 1.2 });
const RLN_CUT_HF1 = rlnCut(204, 0, 22, -6, -6, -132, { back: 2 });
const RLN_CUT_HF2 = rlnCut(220, 0, 26, -6, -4, -132);
const RLN_CUT_HU = rlnCut(150, -90, 64, -58, -72, -150, { back: 0.6 });
const RLN_CUT_JL = rlnCut(150, 40, 34, 40, 56, 6, { air: true });
const RLN_CUT_JH = rlnCut(180, 80, 56, 12, 30, 24, { back: 1.1, air: true });
Object.assign(RLN_DEF.poses, rlnPoses(Object.assign(
  // dedo que saca: dois dedos saem da manga e a lâmina sobe de viés
  rlnCutPoses('rlnL1', rlnBody({ hip: [0, -84], ln: 3 }), Object.assign({ noW: 1 }, RLN_CUT_L1), rlnBody({ hip: [-4, -85], ln: 0, hd: 4 })),
  // revés do fio: a lâmina vira e desce de revés, a ponta para trás
  rlnCutPoses('rlnL2', rlnBody({ hip: [2, -84], ln: 4 }), RLN_CUT_L2),
  // corte do pensamento: o corpo parado; a lâmina cai de cima, inteira
  rlnCutPoses('rlnH', rlnBody({ hip: [0, -84], ln: 6, hd: 6 }), RLN_CUT_H, rlnBody({ hip: [-6, -86], ln: -4, hd: -2 }), rlnBody({ hip: [2, -82], ln: 8, hd: 8 })),
  // linha reta: a lâmina deitada, a ponta para a frente; duas estocadas no mesmo traço
  rlnCutPoses('rlnHF1', rlnBody({ hip: [-14, -84], ln: -6, hd: 0 }), RLN_CUT_HF1),
  rlnCutPoses('rlnHF2', rlnBody({ hip: [-12, -84], ln: -4, hd: 0 }), RLN_CUT_HF2),
  // lâmina que sobe: de viés, de baixo para o alto
  rlnCutPoses('rlnHU', rlnBody({ hip: [0, -82], ln: 0, hd: -6 }), RLN_CUT_HU, rlnBody({ hip: [-2, -80], ln: 6, hd: 4 }), rlnBody({ hip: [0, -86], ln: -6, hd: -12 })),
  // no ar
  rlnCutPoses('rlnJL', { hip: [0, -90], ln: 8, hd: 4, hB: [16, 30], fF: [22, -40], fB: [-6, -26] }, RLN_CUT_JL),
  rlnCutPoses('rlnJH', { hip: [0, -90], ln: 14, hd: 10, hB: [16, 28], fF: [24, -44], fB: [-4, -30] }, RLN_CUT_JH),
  {
    // o corpo trabalha nos chutes (o contraste com a lâmina): sandália à frente
    rlnKickW: { hip: [-6, -86], ln: -4, hd: 2, hF: [16, 36], hB: [14, 38], fF: [30, -40], fB: [-20, 0] },
    rlnKick: { hip: [14, -84], ln: -14, hd: 6, hF: [10, 34], hB: [20, 30], fF: [100, -72], fB: [-16, 0] },
    rlnKickEnd: { hip: [8, -84], ln: -6, hd: 4, hF: [14, 36], hB: [18, 34], fF: [60, -30], fB: [-20, 0] },
    // rasteira do hakama: abaixa e a perna varre rente
    rlnSweepW: { hip: [4, -60], ln: 18, hd: 2, hF: [18, 32], hB: [20, 30], fF: [36, 0], fB: [-34, 0] },
    rlnSweep: { hip: [30, -44], ln: 30, hd: -4, hF: [16, 30], hB: [-20, 20], fF: [108, -10], fB: [-30, 0] },
    // aéreo: chute em leque (as duas pernas abrem)
    rlnFanW: { hip: [0, -90], ln: 10, hd: 2, hF: [16, 30], hB: [14, 30], fF: [22, -48], fB: [-6, -36] },
    rlnFan: { hip: [0, -90], ln: -26, hd: 10, hF: [8, 24], hB: [-30, 20], fF: [84, -30], fB: [40, -50] },
  },
)));

MOVES.ronin = {
  L1: {
    name: 'Dedo que Saca', s: 5, a: 3, r: 11, rlnBlade: true,
    anim: [[0, 'rlnReady'], [3, 'rlnL1W', 'o'], [5, 'rlnL1A', 'snap'], [7, 'rlnL1Z', 'l'], [11, 'rlnL1F', 'o'], [19, 'rlnReady', 'sine']],
    hits: [{ f: 5, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 32, stun: 18, bstun: 12, kb: [90, 0], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: -20 }],
    ev: [[3, 'rlnSaqueFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Revés do Fio', s: 6, a: 3, r: 13, rlnBlade: true,
    anim: [[0, 'rlnL1Z'], [3, 'rlnL2W', 'o'], [6, 'rlnL2A', 'snap'], [8, 'rlnL2Z', 'l'], [12, 'rlnL2F', 'o'], [22, 'rlnReady', 'sine']],
    hits: [{ f: 6, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 36, stun: 19, bstun: 12, kb: [100, 0], stop: 5, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 25 }],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // segurar o pesado carrega: no máximo quebra a guarda e alcança 220
  H: {
    name: 'Corte do Pensamento', s: 14, a: 4, r: 20, rlnBlade: true,
    anim: [[0, 'rlnReady'], [6, 'rlnHW', 'o'], [12, { p: 'rlnHW', hd: -4 }, 'sine'], [14, { p: 'rlnHA', glow: 0.6 }, 'snap'], [17, 'rlnHZ', 'l'], [24, 'rlnHF', 'o'], [38, 'rlnReady', 'sine']],
    charge: { at: 10, min: 10, max: 30, btn: IN.HEAVY },
    script(M, F, O, f) { if (f === 13 && F.chargeLv === 2) F.vx = F.face * 600; },
    hits: [{
      f: 14, n: 4, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 82, stun: 22, bstun: 16, kb: [160, 0], akb: [160, -300], stop: 9, h: 'high', fx: 'rlnHeavy', sfx: 'rlnFio', big: 1, rlnArc: 60,
      ch: { gbreak: true, dmg: 98, stun: 26, stop: 11, big: 2 },
    }],
    ev: [[6, 'rlnMindFx'], [14, 'rlnHeavyFx']],
    cancel: ['S', 'X'], cw: [14, 30],
  },
  // linha reta: duas estocadas no mesmo traço; no erro a lâmina fica longe (recuperação 24)
  HF: {
    name: 'Linha Reta', s: 15, a: 5, r: 24, rlnBlade: true,
    anim: [[0, 'rlnReady'], [8, 'rlnHF1W', 'o'], [15, 'rlnHF1A', 'snap'], [16, 'rlnHF1Z', 'l'], [17, 'rlnHF2A', 'snap'], [19, 'rlnHF2Z', 'l'], [26, 'rlnHF2F', 'o'], [44, 'rlnReady', 'sine']],
    hits: [
      { f: 15, n: 2, seg: RLN_SEG, pad: RLN_PAD, dmg: 30, stun: 20, bstun: 12, kb: [40, 0], stop: 4, h: 'mid', fx: 'rlnThrust', sfx: 'rlnFio', rlnArc: 0 },
      { f: 17, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 38, stun: 20, bstun: 14, kb: [140, 0], stop: 7, h: 'mid', fx: 'rlnThrust', sfx: 'rlnFio', big: 1, rlnArc: 0 },
    ],
    ev: [[8, 'rlnMindFx'], [17, 'rlnLineFx']],
    cancel: ['S', 'X'], cw: [17, 30],
  },
  HU: {
    name: 'Lâmina que Sobe', s: 9, a: 5, r: 22, rlnBlade: true,
    anim: [[0, 'rlnReady'], [5, 'rlnHUW', 'o'], [9, { p: 'rlnHUA', glow: 0.5 }, 'snap'], [13, 'rlnHUZ', 'l'], [20, 'rlnHUF', 'o'], [36, 'rlnReady', 'sine']],
    hits: [{ f: 9, n: 5, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 62, stun: 24, bstun: 14, kb: [40, -980], akb: [40, -980], stop: 7, h: 'mid', fx: 'rlnRise', sfx: 'rlnFio', big: 1, rlnArc: -90, jp: 0 }],
    ev: [[9, 'rlnRiseFx']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  K: {
    name: 'Sandália à Frente', s: 6, a: 3, r: 12,
    anim: [[0, 'rlnReady'], [3, 'rlnKickW', 'o'], [6, 'rlnKick', 'snap'], [9, 'rlnKick'], [13, 'rlnKickEnd', 'o'], [21, 'rlnReady', 'sine']],
    vel: [[0, 0], [3, 180], [7, 0]],
    hits: [{ f: 6, n: 3, seg: RLN_SANDAL_HIP, pad: 18, dmg: 40, stun: 18, bstun: 12, kb: [160, 0], stop: 4, h: 'mid', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[6, 'rlnKickFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [6, 16],
  },
  KD: {
    name: 'Rasteira do Hakama', s: 9, a: 4, r: 18,
    anim: [[0, 'rlnReady'], [5, 'rlnSweepW', 'o'], [9, 'rlnSweep', 'snap'], [13, 'rlnSweep'], [20, 'rlnSweepW', 'o'], [31, 'rlnReady', 'sine']],
    vel: [[0, 0], [5, 140], [10, 0]],
    hits: [{ f: 9, n: 4, seg: RLN_SANDAL, pad: 18, dmg: 44, stun: 20, bstun: 12, kb: [160, 0], kd: true, stop: 6, h: 'low', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[9, 'rlnSweepFx']],
    cancel: ['S', 'X'], cw: [9, 22],
  },
  JL: {
    name: 'Fio Caído', s: 6, a: 4, r: 12, air: true, landLag: 4, rlnBlade: true,
    anim: [[0, 'rlnFall'], [3, 'rlnJLW', 'o'], [6, 'rlnJLA', 'snap'], [9, 'rlnJLZ', 'l'], [13, 'rlnJLF', 'o'], [22, 'rlnFall', 'sine']],
    hits: [{ f: 6, n: 4, seg: RLN_SEG, pad: RLN_PAD, dmg: 34, stun: 18, kb: [180, -160], akb: [180, -300], stop: 4, h: 'high', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 40 }],
    cancel: ['JK', 'JH', 'JS'], cw: [6, 16],
  },
  JK: {
    name: 'Chute em Leque', s: 7, a: 5, r: 11, air: true, landLag: 5,
    anim: [[0, 'rlnFall'], [3, 'rlnFanW', 'o'], [7, 'rlnFan', 'snap'], [12, 'rlnFan'], [23, 'rlnFall', 'sine']],
    hits: [{ f: 7, n: 5, seg: [RLN_SANDAL_HIP, RLN_HEEL], pad: 26, dmg: 40, stun: 18, kb: [260, -120], akb: [260, -300], stop: 5, h: 'high', fx: 'rlnKick', sfx: 'rlnPasso' }],
    ev: [[7, 'rlnKickFx']],
    cancel: ['JH', 'JS'], cw: [7, 18],
  },
  // corte do céu: de cima, a lâmina inteira desce no rival
  JH: {
    name: 'Corte do Céu', s: 10, a: 5, r: 14, air: true, landLag: 9, rlnBlade: true,
    anim: [[0, 'rlnFall'], [5, 'rlnJHW', 'o'], [10, { p: 'rlnJHA', glow: 0.5 }, 'snap'], [14, 'rlnJHZ', 'l'], [18, 'rlnJHF', 'o'], [29, 'rlnFall', 'sine']],
    hits: [{ f: 10, n: 5, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 58, stun: 22, kb: [200, -200], akb: [140, 420], stop: 8, h: 'high', fx: 'rlnHeavy', sfx: 'rlnFio', big: 1, rlnArc: 80 }],
    ev: [[10, 'rlnHeavyFx']],
  },
};
