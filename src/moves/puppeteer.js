// Golpes do Mestre das Marionetes (dados) — base: o boneco soca curto num puxão de fio, roda numa
// pirueta, abre em estrela de madeira, desce do alto como um martelo (segure para carregar), voa
// reto até o fim dos fios e sobe levantando o oponente; o titereiro mesmo só chuta (curto) e manda o
// boneco varrer o chão. A marionete lançada é um projétil preso aos fios que volta para a mão — ou,
// errando, fica no palco: aqui mora a mecânica DOIS CORPOS (o boneco deixado no palco, a sentinela,
// os acertos à distância do boneco e dos fios, a troca de lugar).
// Os outros golpes ficam em puppeteer-special.js (especiais, aéreos e supremo), puppeteer-plus.js
// (direções e combo fluido) e puppeteer-combos.js (sequências).
'use strict';

const PP_DOLL = ['hF', 'puppet'];              // os fios esticados da mão até o boneco
const PP_REACH = ['sh', 'hF', 'puppet'];       // do ombro ao boneco (acerta mesmo colado)
const PP_LEG = ['kF', 'fF'];
const PP_HEEL = ['kB', 'fB'];
const PP_THROW_OUT = 11;                       // quadros que a marionete lançada voa (~330 de alcance)

MOVES.puppeteer = {
  // puxão de fio: o pulso estala a cruz e o boneco soca curto à frente
  L1: {
    name: 'Puxão de Fio', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'ppJabW', 'o'], [5, { p: 'ppJab', gh: 0.4 }, 'snap'], [8, 'ppJab'], [13, { p: 'ppJab', hF: [36, -14], pl: 70, pa: 40, aux: 0 }, 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 150], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PP_DOLL, pad: 24, dmg: 34, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  // pirueta: a cruz gira no pulso e o boneco roda de braços abertos na altura do peito
  L2: {
    name: 'Pirueta', s: 6, a: 4, r: 12,
    anim: [[0, 'ppJab'], [3, { p: 'ppTwirlW', gh: 0.3 }, 'o'], [6, { p: 'ppTwirl', gh: 0.6 }, 'snap'], [10, { p: 'ppTwirl', pa: -14 }], [15, { p: 'ppTwirl', hF: [34, -16], pl: 72, pa: 50, aux: 0 }, 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 140], [7, 0]],
    hits: [{ f: 6, n: 4, seg: PP_DOLL, pad: 26, dmg: 38, stun: 21, bstun: 12, kb: [240, 0], stop: 5, h: 'mid', fx: 'puppet', sfx: 'wood' }],
    ev: [[6, 'ppTwirl']],
    cancel: ['L3', 'H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // estrela de madeira: giro completo do boneco, de braços e pernas abertos, bem longe da mão
  L3: {
    name: 'Estrela de Madeira', s: 8, a: 5, r: 16,
    anim: [[0, 'ppTwirl'], [4, { p: 'ppStarW', gh: 0.3 }, 'o'], [8, { p: 'ppStar', gh: 0.8 }, 'snap'], [13, { p: 'ppStar', pa: -26, gh: 0.3 }], [20, { p: 'ppStar', hF: [36, -18], pl: 80, pa: 50, aux: 0, glow: 0.1 }, 'o'], [29, 'ready', 'sine']],
    vel: [[0, 0], [5, 200], [10, 60], [12, 0]],
    hits: [{ f: 8, n: 5, seg: PP_DOLL, pad: 28, dmg: 50, stun: 22, bstun: 13, kb: [380, -60], stop: 6, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    ev: [[6, 'ppTrail']],
    cancel: ['S', 'X'], cw: [8, 22],
  },
  // marionete martelo: a cruz sobe acima da cabeça, o boneco vai ao alto e desce cravando (segure para carregar)
  H: {
    name: 'Marionete Martelo', s: 14, a: 4, r: 22,
    anim: [[0, 'ready'], [6, 'ppHammerW', 'o'], [10, 'ppHammerUp'], [14, { p: 'ppHammer', gh: 0.8 }, 'snap'], [18, 'ppHammer'], [28, { p: 'ppHammer', hip: [8, -70], pl: 90, aux: 0, glow: 0.3 }], [40, 'ready', 'sine']],
    vel: [[0, 0], [11, 0], [14, 200], [17, 0]],
    charge: { at: 10, min: 18, max: 45, btn: IN.HEAVY },
    hits: [{
      f: 14, n: 4, seg: PP_DOLL, pad: 26, dmg: 84, stun: 24, bstun: 17, kb: [360, 0], stop: 7, h: 'high', fx: 'puppetBig', sfx: 'woodHit', g: 34, big: 1,
      ch: { dmg: 120, gbreak: true, kb: [600, -500], stop: 11, g: 100, big: 2, fx: 'puppetHuge' },
    }],
    ev: [[14, 'ppStageQuake']],
    cancel: ['S', 'X'], cw: [14, 28],
  },
  // investida da marionete: passo longo e o boneco voa reto até o fim dos fios (quica na parede)
  HF: {
    name: 'Investida da Marionete', s: 12, a: 5, r: 22,
    anim: [[0, 'ready'], [7, { p: 'ppChargeW', glow: 0.6 }, 'o'], [12, { p: 'ppCharge', gh: 1 }, 'snap'], [17, 'ppCharge'], [27, { p: 'ppCharge', hip: [18, -70], pl: 140, pa: 30, aux: 0, gh: 0, glow: 0.2 }, 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [8, 0], [10, 680], [16, 360], [20, 0]],
    hits: [{ f: 12, n: 5, seg: PP_REACH, pad: 24, dmg: 78, stun: 26, bstun: 16, kb: [860, -150], stop: 8, wb: true, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1 }],
    ev: [[10, 'ppTrail']],
    cancel: ['S', 'X'], cw: [12, 28],
  },
  // ascensão da marionete: o boneco sobe em arco pela frente e leva o oponente ao alto (pule para perseguir)
  HU: {
    name: 'Ascensão da Marionete', s: 9, a: 6, r: 22,
    anim: [[0, 'ready'], [5, 'ppRiseW', 'o'], [9, { p: 'ppRise1', gh: 0.8 }, 'snap'], [12, { p: 'ppRise2', pa: -40, pl: 170, gh: 0.8 }], [15, { p: 'ppRise2', gh: 0.5 }], [26, { p: 'ppFall', gh: 0, glow: 0 }, 'o'], [37, 'ready', 'sine']],
    hits: [{ f: 9, n: 6, seg: PP_DOLL, pad: 26, dmg: 64, stun: 30, bstun: 14, kb: [70, -1180], stop: 7, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', big: 1, jp: 0 }],
    ev: [[9, 'ppRiseThreads']],
    jc: true, cancel: ['S', 'X'], cw: [9, 26],
  },
  // chute do titereiro: o próprio, um chute lateral curto com a casaca aberta
  K: {
    name: 'Chute do Titereiro', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'ppKickW', 'o'], [7, { p: 'ppKick', gh: 0.5 }, 'snap'], [11, 'ppKick'], [25, 'ready', 'sine']],
    vel: [[0, 0], [5, 110], [8, 0]],
    hits: [{ f: 7, n: 4, seg: ['hip', 'kF', 'fF'], pad: 20, dmg: 52, stun: 18, bstun: 13, kb: [340, 0], stop: 6, h: 'mid', fx: 'hit', sfx: 'K' }],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  // rasteira de fio: agachado, o boneco varre rente ao chão enquanto a perna acompanha
  KD: {
    name: 'Rasteira de Fio', s: 8, a: 5, r: 18,
    anim: [[0, 'ready'], [4, 'ppSweepW', 'o'], [8, { p: 'ppSweep', gh: 0.6 }, 'snap'], [13, { p: 'ppSweep', pa: 18, pl: 180 }], [22, { p: 'ppSweepW', pl: 70, pa: 100, aux: 0 }, 'o'], [31, 'ready', 'sine']],
    hits: [{ f: 8, n: 5, seg: [PP_DOLL, PP_LEG], pad: 16, dmg: 54, stun: 20, bstun: 12, kb: [200, 0], kd: true, stop: 6, h: 'low', fx: 'puppet', sfx: 'wood' }],
    ev: [[8, 'ppSweepDust']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  // marionete lançada: o boneco voa preso aos fios; acertou, volta para a mão; errou, fica plantado no
  // palco onde o voo terminou (DOIS CORPOS). Com o boneco já no palco, é ele que se arremessa de lá
  SN: {
    name: 'Marionete Lançada', s: 11, a: 2, r: 24, special: true, ppRemote: true,
    anim: [[0, 'ready'], [5, { p: 'ppThrowW', gh: 0.3 }, 'o'], [11, { p: 'ppThrow', gh: 0.8 }, 'snap'], [15, 'ppThrow'], [26, { p: 'ppThrow', hF: [40, -4] }, 'o'], [37, 'ready', 'sine']],
    script(M, F, O, f) {
      if (f !== 11) return;
      const D = ppDollOf(M, F);
      if (D) { const x = D.x, y = D.y; killProj(M, D, 'throw'); spawnProjectile(M, F, O, 'puppetThrow', { from: [x, y] }); }
      else spawnProjectile(M, F, O, 'puppetThrow', {});
    },
    ev: [[5, 'ppCrossSnap']],
    cancel: ['SF', 'SB', 'X'], cw: [11, 32],
  },
};

// ======================================================================================
// DOIS CORPOS — a mecânica de assinatura. O boneco pode ser DEIXADO no palco: fica de pé, preso à
// cruz por fios longos, e é um segundo corpo do titereiro. Sozinho ele é sentinela (bate em quem
// chega perto, e pelas costas não se bloqueia); os especiais e os combos fluidos o comandam de longe
// (ataques em pinça, o oponente entre os dois corpos), trocam de lugar com ele pelos fios e o recolhem.
// Na simulação o boneco é a entidade `ppDoll` (posição do quadril, postura e dono); os golpes que usam
// o boneco na mão (socos, pesados) recolhem o boneco do palco; os chutes do titereiro o deixam lá.
// ======================================================================================
const PP_DOLL_HIP = 46;            // altura do quadril do boneco de pé no palco
const PP_DOLL_LEFT = 300;          // quadros que o boneco fica sozinho no palco antes de os fios o recolherem
const PP_SENTRY_REACH = 118;       // alcance da sentinela (do quadril do boneco ao oponente)
const PP_SENTRY_CD = 54;           // descanso entre duas pancadas da sentinela
// posturas do boneco (a vista desenha cada uma): pendurado, soco, mergulho, estrela, chute, de pé, agachado, abraço
const PP_MODE = { hang: 0, punch: 1, dive: 2, star: 3, kick: 4, stand: 5, crouch: 6, hug: 7 };
// estados em que os fios afrouxam e o boneco volta para a cruz
const PP_SLACK = new Set(['juggle', 'ko', 'koDown', 'down', 'tech', 'getup', 'gbreak', 'parried', 'cineVictim', 'grabbed', 'frozen']);
const PP_RECALL = new Set();       // golpes que usam o boneco na mão (preenchido no fim de puppeteer-combos.js)

function ppLim() { return ARENA.half - ARENA.wallPad - 6; }
function ppDollOf(M, F) {
  for (const P of M.projectiles) if (!P.dead && P.owner === F.slot && P.type === 'ppDoll') return P;
  return null;
}
function ppSide(F, O) { return sgn(O.x - F.x) || F.face; }
// atrás do oponente (do ponto de vista do titereiro), a d dele, sem passar da parede
function ppBehind(F, O, d) { return clamp(O.x + ppSide(F, O) * d, -ppLim(), ppLim()); }

// acerto completo (com os padrões do jogo) de um golpe que não sai das caixas da pose
function ppHit(idx, o) {
  const h = Object.assign({}, HIT_DEFAULTS, o, { idx });
  if (h.g === null) h.g = Math.round(h.dmg * 0.4);
  if (!h.akb) h.akb = [h.kb[0], Math.min(h.kb[1], -380)];
  return h;
}

// onde o boneco está na pose do golpe atual (a junta `puppet`, ou pendurado abaixo da mão)
function ppHandDoll(F) {
  const C = charOf(F), A = F.st === 'attack' ? C.anims[F.anim] : null;
  const S = A ? sampleSkel(C, A, F.af) : null;
  if (S && S.puppet) return [F.x + F.face * S.puppet[0], F.y + S.puppet[1]];
  if (S) return [F.x + F.face * S.hF[0], Math.min(-PP_DOLL_HIP, F.y + S.hF[1] + 66)];
  return [F.x + F.face * 50, Math.min(-PP_DOLL_HIP, F.y - 50)];
}

// solta o boneco (ou leva o que já está no palco) até (x, y) num arco de n quadros; o golpe atual o
// comanda até acabar (depois ele vira sentinela). o: { fly: postura no voo, free: já nasce sentinela, ann }
function ppThrowDoll(M, F, O, x, y, n, arc, mode, o = {}) {
  let P = ppDollOf(M, F);
  const from = P ? [P.x, P.y] : ppHandDoll(F);
  if (!P) P = spawnProjectile(M, F, O, 'ppDoll', { x: from[0], y: from[1] });
  const fly = o.fly !== undefined ? o.fly : PP_MODE.dive;
  P.fl = { x0: from[0], y0: from[1], x1: clamp(x, -ppLim(), ppLim()), y1: Math.min(-24, y), t: 0, n: Math.max(1, n), arc: arc || 0, then: mode !== undefined ? mode : PP_MODE.stand };
  P.follow = null; P.mode = fly; P.ctl = o.free ? 0 : F.mvAt; P.left = PP_DOLL_LEFT; P.strike = 0;
  P.cd = o.cd !== undefined ? o.cd : 16; P.ann = !!o.ann;
  return P;
}
// o boneco acompanha um lutador (ref) a dx dele (no mundo), na altura y (ou ref.y + dy com rel)
function ppFollow(P, ref, dx, y, k = 0.55, rel = false) { if (P) P.follow = { ref: ref.slot, dx, y, k, rel }; }
function ppDollMode(P, mode) { if (P && !P.fl) P.mode = mode; }
function ppRecallDoll(M, F) { const P = ppDollOf(M, F); if (P) killProj(M, P, 'back'); }

// troca de lugar pelos fios: o titereiro vai para onde o boneco estava e o boneco para onde ele estava
function ppSwap(M, F, O, P) {
  if (!P) return false;
  const x0 = F.x, x1 = clamp(P.x, -ppLim(), ppLim());
  F.x = x1; F.vx = 0;
  P.x = x0; P.y = -PP_DOLL_HIP; P.fl = null; P.follow = null; P.mode = PP_MODE.stand;
  F.face = sgn(O.x - F.x) || -F.face;
  emit(M, 'ppSwap', F, { x0, x1 });
  return true;
}

// caixa do boneco (em volta do quadril, até o chão quando está de pé)
function ppDollBox(P, w = 58) { return [P.x - w, P.y - 88, w * 2, 152]; }
// fio esticado rente ao chão entre o titereiro e o boneco (as canelas de quem estiver entre os dois)
function ppWireBox(F, P, top = -62) {
  const a = F.x + F.face * 18, b = P.x, x0 = Math.min(a, b), x1 = Math.max(a, b);
  return [x0, top, Math.max(8, x1 - x0), -top + 4];
}

// aplica um acerto que não vem da pose (o boneco no palco, um fio): a caixa no mundo contra o corpo
// do oponente. pd: direção do empurrão no mundo (o padrão é para longe do titereiro); src: de onde o
// golpe vem (vindo das costas de quem defende, um golpe com `back` não se bloqueia)
function ppBoxHit(M, F, O, h, box, pd, src) {
  if (h.idx < 29 && (F.hitMask & (1 << h.idx))) return null;
  for (const hu of hurtboxes(O)) {
    const p = overlapBox(box, hu);
    if (!p) continue;
    const dir = sgn(O.x - F.x) || F.face, s = (pd || dir) * dir;
    const back = src !== undefined && Math.abs(src - O.x) > 8 && sgn(src - O.x) === -O.face;
    const guard = isBlocking(O);
    const hh = Object.assign({}, h, { kb: [h.kb[0] * s, h.kb[1]], akb: [h.akb[0] * s, h.akb[1]] }, back && h.back ? { unblock: true } : null);
    const r = applyContact(M, F, O, hh, p, null);
    if (r === 'hit' && back && guard && hh.unblock) emit(M, 'ppBack', F, { px: p[0], py: p[1] });
    return r;
  }
  return null;
}
// o boneco acerta de onde está. pd: 'away' (para longe do boneco), 'F' (para o titereiro),
// 'fwd' (para onde o titereiro olha), 'out' (para longe do titereiro)
function ppDollHit(M, F, O, P, h, pd = 'away', w) {
  const dir = pd === 'F' ? sgn(F.x - O.x) : pd === 'fwd' ? F.face : pd === 'out' ? sgn(O.x - F.x) : sgn(O.x - P.x);
  return ppBoxHit(M, F, O, h, ppDollBox(P, w || h.w || 58), dir || F.face, P.x);
}

// golpe que comanda o boneco: `dh` são os acertos do boneco (ou dos fios) quadro a quadro
// ({ f, n, at: 'doll' | 'wire' | 'O', pd, w, ...acerto }); roda depois do roteiro do golpe
function ppMove(def) {
  const dh = (def.dh || []).map((h, i) => Object.assign(ppHit(20 + i, h), { f: h.f, n: h.n || 3, pd: h.pd || 'away', at: h.at || 'doll' }));
  const user = def.script;
  // marcador (nunca acerta: fica bem abaixo do chão) que estende a janela de impacto do corpo do
  // motor 3.0 até o último acerto do boneco — senão o corpo passa os acertos à distância em "cadeia"
  // e deriva da pose
  const hits = (def.hits || []).slice();
  if (dh.length) {
    const f0 = Math.min(...dh.map(h => h.f)), f1 = Math.max(...dh.map(h => h.f + h.n));
    hits.push({ f: f0, n: f1 - f0, box: [0, 5000, 1, 1], dmg: 0, stun: 0, bstun: 0, kb: [0, 0], stop: 0, ppMark: true });
  }
  return Object.assign({}, def, {
    dh, hits, ppRemote: true,
    script(M, F, O, f) {
      if (user) user(M, F, O, f);
      const P = ppDollOf(M, F);
      for (const h of dh) {
        if (f < h.f || f >= h.f + h.n) continue;
        if (h.at === 'O') { ppBoxHit(M, F, O, h, [O.x - 54, O.y - 176, 108, 186], ppPd(F, O, P, h.pd)); continue; }
        if (!P) continue;
        if (h.at === 'wire') ppBoxHit(M, F, O, h, ppWireBox(F, P, h.top), ppPd(F, O, P, h.pd));
        else ppDollHit(M, F, O, P, h, h.pd, h.w);
      }
    },
  });
}
function ppPd(F, O, P, pd) {
  if (pd === 'F') return sgn(F.x - O.x) || -F.face;
  if (pd === 'fwd') return F.face;
  if (pd === 'away' && P) return sgn(O.x - P.x) || F.face;
  return sgn(O.x - F.x) || F.face;
}

// a sentinela: quem chega perto do boneco deixado no palco leva uma pancada (prepara, salta, volta)
const PP_SENTRY = ppHit(29, { dmg: 30, stun: 24, bstun: 12, kb: [300, 0], stop: 6, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', back: true, g: 14 });

PROJ.ppDoll = {
  life: 1e9, hits: 99, noClash: true, noReflect: true,
  init(M, P, F, O, o) {
    P.x = o.x; P.y = o.y; P.face = F.face; P.mode = PP_MODE.stand; P.fl = null; P.follow = null;
    P.ctl = 0; P.left = PP_DOLL_LEFT; P.strike = 0; P.cd = 16; P.hx = o.x; P.ann = false;
  },
  active() { return false; },
  box(P) { return ppDollBox(P, 30); },
  step(M, P) {
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    if (P.ctl && (F.st !== 'attack' || F.mvAt !== P.ctl)) P.ctl = 0;
    // fios frouxos (o titereiro caiu, foi lançado) ou um golpe que usa o boneco na mão: volta para a cruz
    if (PP_SLACK.has(F.st) || (!P.ctl && F.st === 'attack' && PP_RECALL.has(F.mv))) { killProj(M, P, 'back'); return; }
    if (P.fl) {
      const V = P.fl, u = ++V.t / V.n;
      P.x = lerp(V.x0, V.x1, Ease.sine(Math.min(1, u)));
      P.y = Math.min(-24, lerp(V.y0, V.y1, Math.min(1, u)) - V.arc * 4 * u * (1 - u));
      P.face = sgn(V.x1 - V.x0) || P.face;
      if (V.t >= V.n) {
        P.fl = null; P.mode = V.then; P.hx = P.x;
        if (V.y1 >= -PP_DOLL_HIP - 2) emit(M, 'ppPlant', F, { px: P.x, py: P.y, ann: P.ann });
        P.ann = false;
      }
    } else if (P.follow) {
      const W = P.follow, R = M.fighters[W.ref];
      const tx = clamp(R.x + W.dx, -ppLim(), ppLim()), ty = Math.min(-24, W.rel ? R.y + W.y : W.y);
      P.x += (tx - P.x) * W.k; P.y += (ty - P.y) * W.k; P.hx = P.x;
    }
    if (!P.fl) P.face = sgn(O.x - P.x) || P.face;
    if (P.ctl || P.fl) return;
    P.follow = null;
    // boneco sozinho no palco: sentinela
    if (P.strike > 0) {
      const k = ++P.strike;
      if (k <= 7) P.mode = PP_MODE.crouch;
      else if (k <= 12) {
        P.mode = PP_MODE.punch;
        P.x = clamp(P.x + P.sface * 13, -ppLim(), ppLim()); P.y = -PP_DOLL_HIP - 14 * Math.sin((k - 7) / 5 * Math.PI);
        if (!P.hitDone && ppDollHit(M, F, O, P, PP_SENTRY, 'away', 46)) P.hitDone = true;
      } else if (k <= 22) { P.mode = PP_MODE.stand; P.x += (P.hx - P.x) * 0.3; P.y = -PP_DOLL_HIP; }
      else { P.strike = 0; P.cd = PP_SENTRY_CD; }
      return;
    }
    P.mode = PP_MODE.stand; P.y = -PP_DOLL_HIP;
    if (P.cd > 0) P.cd--;
    if (P.cd <= 0 && Math.abs(O.x - P.x) < PP_SENTRY_REACH && O.y > -240 && !isInvulnerable(O) && M.phase === 'fight') {
      P.strike = 1; P.sface = sgn(O.x - P.x) || P.face; P.hx = P.x; P.hitDone = false;
      emit(M, 'ppSentry', F, { px: P.x, py: P.y });
    }
    if (--P.left <= 0) killProj(M, P, 'back');
  },
};

// marionete lançada: voa reta presa aos fios; acertando, volta chacoalhando para a mão (um acerto só,
// as "vidas" extras só impedem que ela suma no contato); errando, desce e fica de pé no palco.
// Lançada pelo boneco que já estava no palco (o.from), sai de lá na direção do oponente e volta à mão
PROJ.puppetThrow = {
  life: 40, hits: 2, rehit: 60, noReflect: true,
  hit: { dmg: 36, stun: 28, bstun: 12, kb: [90, 0], stop: 6, h: 'mid', fx: 'puppetBig', sfx: 'woodHit', chip: 3, g: 12 },
  init(M, P, F, O, o) {
    if (o.from) {
      P.x = o.from[0]; P.y = Math.min(o.from[1], -90);
      const dx = O.x - P.x, d = Math.abs(dx) || 1;
      P.vx = (sgn(dx) || F.face) * 1500; P.face = sgn(P.vx);
      P.out = Math.max(4, Math.min(PP_THROW_OUT, Math.ceil((d + 60) / 25)));
    } else { P.x = F.x + F.face * 64; P.y = F.y - 118; P.vx = F.face * 1500; P.out = PP_THROW_OUT; }
    P.touched = false;
  },
  onContact(M, P) { P.touched = true; P.t = Math.max(P.t, P.out + 1); },
  step(M, P) {
    if (P.t <= P.out) { P.x += P.vx * DT; P.y -= 60 * DT; return; }
    const F = M.fighters[P.owner], O = M.fighters[1 - P.owner];
    // errou o voo inteiro: o boneco desce e fica no palco (lançado do palco, volta para a mão)
    if (!P.touched && !P.o.from && P.t === P.out + 1 && !PP_SLACK.has(F.st)) {
      killProj(M, P, 'plant');
      const D = spawnProjectile(M, F, O, 'ppDoll', { x: P.x, y: P.y });
      D.fl = { x0: P.x, y0: P.y, x1: clamp(P.x + sgn(P.vx) * 30, -ppLim(), ppLim()), y1: -PP_DOLL_HIP, t: 0, n: 7, arc: 30, then: PP_MODE.stand };
      D.mode = PP_MODE.dive; D.ann = true;
      return;
    }
    // os fios recolhem o boneco para a mão
    P.vx = 0;
    P.x += (F.x + F.face * 40 - P.x) * 0.3;
    P.y += (F.y - 116 - P.y) * 0.3;
    if (Math.abs(P.x - F.x - F.face * 40) < 24) killProj(M, P, 'back');
  },
  active(P) { return P.t <= P.out; },
  box(P) { return [P.x - 30, P.y - 32, 60, 64]; },
};

AI_DATA.puppeteer = {
  plan: 'zoner', range: 300, keep: 360, poke: ['HF', 'L1', 'LF', 'KD', 'SN'], far: ['SN', 'SD'], mid: ['HF', 'SN', 'SD'], approach: ['HF'], wall: 'SB',
  antiAir: ['SU', 'HU', 'LU'],
  combos: [['L1', 'L2', 'L3'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['L1', 'L2', 'SN'], ['L1', 'K', 'H']],
  punish: [['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['HF'], ['L1', 'L2', 'L3']],
};
