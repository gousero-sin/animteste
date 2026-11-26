// Golpes do Mestre dos Portais (dados) — a base: o toque de anel, o palhetão, o arrombo, o ferrolho, a Rebatida, a sola
// de porteiro, o rodapé e os aéreos. Os outros ficam em gate-special.js (especiais, saídas de porta, supremo e IA),
// gate-plus.js (direções, aéreos de ↓ e o combo neutro) e gate-combos.js (sequências, portas de bolso e o cadastro).
//
// MECÂNICA DE ASSINATURA — PORTAS DO AVESSO E MOMENTO. Tudo é estado da simulação (determinístico), prefixo `prt`:
//  - PORTAS (F.prtDoor, no máximo 2; { id, surf, x, n, life, warm, lockT, standT, kind }). surf: 'floor' (alçapão, boca
//    de 124 em y = 0), 'ceil' (escotilha, 124 em PRT_CEIL), 'wall' (na parede, boca de y −190 a −20) e 'stand' (de pé no
//    palco, normal para um lado só). Nascem onde a chave crava (PROJ.prtKey) ou onde ele a enfia (SD, SB). Aquecem
//    PRT_WARM quadros, vivem PRT_LIFE. Porta nova fecha a mais velha; sozinha fica fechada; com duas, o par abre (Dia e
//    Noite, um de cada). O par não passa de PRT_PAIR_MAX; a chave que crava a mais de PRT_REACH de um dos dois
//    lutadores não abre porta.
//  - TRAVESSIA numa entidade PROJ.prtNet do Porteiro (inativa, sem caixa): o projStep roda depois dos dois fighterStep,
//    do resolvePush e do chainTether, então a decisão não depende do slot. O teste por corpo prevê o próximo integrate
//    (prtGravity copia o integrate linha a linha). Quem cai ou voa pela boca sai 30 fora da outra boca, com a velocidade
//    girada (prtRotate, a tabela da ficha) e o piso PRT_MIN_OUT na normal. Saída a mais de 900 do outro lutador tranca a
//    porta (o resolvePush nunca arrasta ninguém). PRT_LOOPS travessias por voo; na seguinte a porta tranca.
//  - MOMENTO (B.prtV, do corpo do rival): cada travessia dele faz prtV = min(3600, max(prtV, |v|) + 260). Sem travessia
//    por 20 quadros cai 8 por quadro; zera quando ele pousa ou é derrubado.
//  - REBATIDA (modHit): golpe dele em rival com Momento acima de 700 ganha dano; os golpes `prtBat` ganham mais, quicam
//    na parede e empurram com o Momento. O Momento zera no acerto. Travessia sozinha não dá dano.
//  - CONTRAJOGO: golpe ativo do rival na fechadura arromba (fecha) a porta; ficar 45 quadros de pé sobre um alçapão o
//    tranca; o Porteiro em juggle ou no chão perde o par; golpe único de 60 ou mais nele fecha a porta mais velha.
'use strict';

const PRT_WARM = 18, PRT_LIFE = 480, PRT_CEIL = -360, PRT_PAIR_MAX = 880, PRT_REACH = 900;
const PRT_MIN_IN = 300, PRT_MIN_IN_CEIL = 650, PRT_MIN_OUT = 520, PRT_OUT = 30, PRT_SELF_IN = 900;
const PRT_MOUTH = 62, PRT_MOUTH_TOP = -190, PRT_MOUTH_BOT = -20, PRT_LOOPS = 4, PRT_BODY_CD = 10;
const PRT_V_MAX = 3600, PRT_V_GAIN = 260, PRT_V_IDLE = 20, PRT_V_DECAY = 8, PRT_BAT = 700;
const PRT_STAND_T = 45, PRT_LOCK_T = 40, PRT_HIT_CLOSE = 60, PRT_POCKET_LIFE = 40, PRT_PROJ_CD = 6;
const PRT_KEY_VX = 1250, PRT_KEY_G = 1400, PRT_KEY_LIFE = 70, PRT_KEY_DMG = 34, PRT_KEY_BONUS = 8, PRT_LOCK_BOX = 36;
const prtWallX = () => ARENA.half - ARENA.wallPad;
const prtLockSep = () => ARENA.maxSep - 60;
const prtLim = () => ARENA.half - ARENA.wallPad;

// quem nunca atravessa (além de noPush e do grilhão)
const PRT_NO_PASS = new Set(['cine', 'cineVictim', 'grabbed', 'ko', 'koDown', 'down', 'tech', 'getup', 'intro', 'victory', 'timeLose', 'frozen', 'thaw', 'wall']);
const PRT_OUT_MOVES = new Set(['SF_out', 'JSD_out']);

// segmentos da chave e do corpo
const PRT_TEETH = ['eF', 'hF', 'tip'];
const PRT_RING = ['eF', 'hF', 'butt'];
const PRT_SHAFT = ['butt', 'tip'];
const PRT_LEG = ['kF', 'fF'];
const PRT_LEG_HIP = ['hip', 'kF', 'fF'];
const PRT_HEEL = ['kB', 'fB'];
const PRT_HEEL_HIP = ['hip', 'kB', 'fB'];
const PRT_ARM = ['sh', 'eF', 'hF'];

// ---------- estado ----------
function prtClear(M, F) {
  F.prtDoor = []; F.prtPocket = []; F.prtOut = null; F.prtSeq = F.prtSeq || 0; F.prtGrav0 = 0;
}
// troca de round (o startRound faz Object.assign: campos estranhos ficam): portas, saída e o Momento dos dois corpos
function prtReset(M, F, O) {
  prtClear(M, F);
  for (const B of [F, O]) if (B) { B.prtV = 0; B.prtCD = 0; B.prtLoops = 0; B.prtStand = 0; B.prtIdle = 0; }
}
const prtOpen = d => d.warm <= 0 && d.lockT <= 0 && d.life > 0;
// o par aberto (as duas portas destrancadas e quentes) ou null
function prtPair(F) {
  const L = F.prtDoor;
  return L && L.length === 2 && prtOpen(L[0]) && prtOpen(L[1]) ? L : null;
}
// o centro da boca de uma porta (onde a distância e o alcance são medidos)
function prtCenter(d) {
  if (d.surf === 'floor') return [d.x, 0];
  if (d.surf === 'ceil') return [d.x, PRT_CEIL];
  return [d.x, -105];
}
const prtDist = (a, b) => { const p = prtCenter(a), q = prtCenter(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
// a chave cravou longe demais de um dos dois lutadores?
function prtTooFar(M, x, y) {
  return M.fighters.some(F => Math.hypot(F.x - x, F.y - 95 - y) > PRT_REACH);
}

function prtClose(M, F, d, why) {
  const i = F.prtDoor.indexOf(d);
  if (i < 0) return;
  F.prtDoor.splice(i, 1);
  emit(M, 'prtDoorClose', F, { id: d.id, surf: d.surf, px: d.x, n: d.n, kind: d.kind, why });
}
function prtCloseAll(M, F, why) { while (F.prtDoor.length) prtClose(M, F, F.prtDoor[0], why); }
function prtLock(M, F, d, why, t = PRT_LOCK_T) {
  d.lockT = Math.max(d.lockT, t);
  const c = prtCenter(d);
  emit(M, 'prtLocked', F, { id: d.id, surf: d.surf, px: c[0], py: c[1], n: d.n, why });
}

// destranca uma porta: surf 'floor'/'ceil' em x, 'wall' do lado sgn(x), 'stand' em x com a boca virada para n
function prtOpenDoor(M, F, surf, x, n, o = {}) {
  // chave refletida (o dono virou o rival, que não tem portas): crava e não abre nada
  if (!F || !F.prtDoor) return null;
  const lim = prtLim();
  if (surf === 'wall') { const s = sgn(x) || F.face; x = s * prtWallX(); n = -s; }
  else if (surf === 'stand') x = clamp(x, -lim + 40, lim - 40);
  else { x = clamp(x, -lim + PRT_MOUTH, lim - PRT_MOUTH); n = surf === 'floor' ? -1 : 1; }
  const d = { id: ++F.prtSeq, surf, x, n: n || 1, life: PRT_LIFE, warm: o.warm !== undefined ? o.warm : PRT_WARM, lockT: 0, standT: 0, kind: 0 };
  const c = prtCenter(d);
  if (!o.force && prtTooFar(M, c[0], c[1])) { emit(M, 'prtFizz', F, { px: c[0], py: c[1], surf }); return null; }
  // porta nova fecha a mais velha; o par é sempre um Dia e uma Noite
  if (F.prtDoor.length >= 2) prtClose(M, F, F.prtDoor[0], 'replace');
  const other = F.prtDoor[0];
  if (other && prtDist(other, d) > PRT_PAIR_MAX) prtClose(M, F, other, 'far');
  d.kind = F.prtDoor.length ? 1 - F.prtDoor[0].kind : (F.prtSeq % 2 === 0 ? 1 : 0);
  F.prtDoor.push(d);
  emit(M, 'prtDoorOpen', F, { id: d.id, surf, px: c[0], py: c[1], n: d.n, kind: d.kind, warm: d.warm, pair: F.prtDoor.length === 2 });
  return d;
}

// ---------- a travessia ----------
// a gravidade do próximo integrate, linha a linha (fighter.js): o teste prevê onde o corpo estará
function prtGravity(B) {
  const s = statsOf(B);
  let g = s.gravity * B.grav;
  if (B.st === 'juggle') g *= 0.92 + B.juggle * 0.045;
  if (B.st === 'cine' || B.st === 'cineVictim' || B.st === 'grabbed') g = 0;
  if (B.st === 'airdash') g *= 0.12;
  if (B.anim === 'glide' && B.st === 'air') g *= s.glide.g;
  return g;
}
// o próximo quadro do integrate: [x, y, vy]. Em tempo lento (slowT/slowK, o campo do Pulsar) o passo é discreto
// (stepFighterTimed): soma slowK em tacc e só roda o fighterStep inteiro, com DT cheio, quando tacc passa de 1
function prtPredict(B) {
  const steps = B.slowT > 0 ? Math.min(3, Math.floor((B.tacc || 0) + (B.slowK || 0))) : 1;
  if (steps < 1) return [B.x, B.y, B.vy];
  const s = statsOf(B), cap = s.fallMax * (B.st === 'juggle' || B.st === 'ko' ? 1.4 : 1), g = prtGravity(B);
  let x = B.x, y = B.y, vy = B.vy;
  for (let i = 0; i < steps; i++) {
    if (y < 0 || vy < 0) vy = Math.min(cap, vy + g * DT);
    x += B.vx * DT; y += vy * DT;
  }
  return [x, y, vy];
}
// a velocidade girada (mundo, y para baixo). vn = velocidade para dentro da porta de entrada; sx = normal da porta de
// saída; si = a da entrada. Só usa vx, vy, sx, si e |vx|: o espelho dá exatamente o resultado espelhado
function prtRotate(dIn, dOut, vx, vy) {
  const side = s => s === 'wall' || s === 'stand';
  const si = dIn.n, sx = dOut.n;
  const vn = dIn.surf === 'floor' ? vy : dIn.surf === 'ceil' ? -vy : -si * vx;
  const vo = Math.max(PRT_MIN_OUT, vn);
  if (side(dOut.surf)) return side(dIn.surf) ? [sx * vo, vy] : [sx * vo, -Math.abs(vx)];
  const t = side(dIn.surf) ? -si * vy : vx;
  return dOut.surf === 'floor' ? [t, -vo] : [t, vo];
}
// onde o corpo sai: 30 fora da boca da outra porta
function prtExitPos(B, dIn, dOut, grounded) {
  const s = charOf(B).R.s * sizeOf(B), lim = prtLim();
  if (dOut.surf === 'floor') return [dOut.x, -PRT_OUT];
  if (dOut.surf === 'ceil') return [dOut.x, Math.min(-2, PRT_CEIL + PRT_OUT + 190 * s)];
  const x = clamp(dOut.x + dOut.n * PRT_OUT, -lim, lim);
  if (grounded) return [x, 0];
  // da parede para a parede o corpo sai na mesma altura; de cima ou de baixo, no meio da boca
  const side = dIn.surf === 'wall' || dIn.surf === 'stand';
  const c = side ? clamp(B.y - 95 * s, PRT_MOUTH_TOP + 20, PRT_MOUTH_BOT - 10) : -105;
  return [x, Math.min(-2, c + 95 * s)];
}
// faz a travessia (a mesma função para a porta aberta, a de bolso e o roteiro dos combos)
function prtPass(M, A, B, dIn, dOut, vx, vy, o = {}) {
  const grounded = !!o.grounded;
  const v = prtRotate(dIn, dOut, vx, vy), p = prtExitPos(B, dIn, dOut, grounded && v[1] >= 0);
  const x0 = B.x, y0 = B.y, vin = Math.hypot(vx, vy);
  B.x = p[0]; B.y = p[1]; B.vx = v[0]; B.vy = p[1] >= 0 && v[1] > 0 ? 0 : v[1];
  B.prtCD = PRT_BODY_CD; B.prtLast = dOut.id; B.prtLoops = (B.prtLoops || 0) + 1; B.prtIdle = 0; B.wall = 0;
  if (B !== A) {
    B.prtV = Math.min(PRT_V_MAX, Math.max(B.prtV || 0, vin) + PRT_V_GAIN);
    if ((B.st === 'juggle' || B.st === 'air') && !o.keepAnim && B.anim !== 'prtDrop') playAnim(B, 'prtDrop');
  }
  emit(M, 'prtPass', B, {
    owner: A.slot, x0, y0, px: p[0], py: p[1], ivx: Math.round(vx), ivy: Math.round(vy), din: dIn.id, dout: dOut.id, sin: dIn.surf, sout: dOut.surf, nin: dIn.n, nout: dOut.n,
    kin: dIn.kind, kout: dOut.kind, vin: Math.round(vin), vx: Math.round(v[0]), vy: Math.round(v[1]), mom: Math.round(B.prtV || 0), pocket: !!dIn.pocket, loops: B.prtLoops,
  });
  return true;
}
// antes de atravessar: a trava de câmera e o limite de voltas
function prtEnter(M, A, B, dIn, dOut, vx, vy, o) {
  const p = prtExitPos(B, dIn, dOut, false), Oth = B === A ? M.fighters[1 - A.slot] : A;
  if (Math.abs(p[0] - Oth.x) > prtLockSep()) { prtLock(M, A, dOut, 'camera'); return false; }
  if ((B.prtLoops || 0) >= PRT_LOOPS) { prtLock(M, A, dIn, 'loops'); return false; }
  return prtPass(M, A, B, dIn, dOut, vx, vy, o);
}
function prtCanPass(M, B) {
  return M.phase === 'fight' && !PRT_NO_PASS.has(B.st) && !B.noPush && !(B.boundT > 0);
}
// recarga por corpo (PRT_BODY_CD): nos quadros seguintes a uma travessia ele não volta pela porta de onde saiu (a de
// entrada continua aberta, senão a queda sem fim da escotilha sobre o alçapão nunca fecharia a volta)
const prtFresh = (B, d) => !(B.prtCD > 0) || B.prtLast !== d.id;
// a boca que o corpo cruza no próximo quadro (ou null) e a velocidade para dentro dela
function prtCrossing(B, d, nxt, minIn) {
  const s = charOf(B).R.s * sizeOf(B);
  if (d.surf === 'floor') {
    if (!(B.y < 0 && nxt[1] >= 0 && Math.abs(B.x - d.x) <= PRT_MOUTH)) return 0;
    return nxt[2] >= minIn ? nxt[2] : 0;
  }
  if (d.surf === 'ceil') {
    const top = B.y - 190 * s, top1 = nxt[1] - 190 * s;
    if (!(top > PRT_CEIL && top1 <= PRT_CEIL && Math.abs(B.x - d.x) <= PRT_MOUTH)) return 0;
    return -nxt[2] >= Math.max(minIn, PRT_MIN_IN_CEIL) ? -nxt[2] : 0;
  }
  const c = B.y - 95 * s;
  if (c < PRT_MOUTH_TOP || c > PRT_MOUTH_BOT) return 0;
  if (!((B.x - d.x) * d.n >= 0 && (nxt[0] - d.x) * d.n < 0)) return 0;
  const vn = -d.n * B.vx;
  return vn >= minIn ? vn : 0;
}
// o rival (ou o Porteiro caindo a 900 ou mais) nas portas do par aberto
function prtTryBody(M, A, B, self) {
  const pair = prtPair(A);
  if (!pair || !prtCanPass(M, B)) return false;
  const nxt = prtPredict(B);
  for (const d of pair) {
    if (!prtFresh(B, d)) continue;
    const vn = prtCrossing(B, d, nxt, self ? PRT_SELF_IN : PRT_MIN_IN);
    if (vn > 0) return prtEnter(M, A, B, d, pair[0] === d ? pair[1] : pair[0], B.vx, nxt[2]);
  }
  return false;
}
// o Porteiro nos ativos do Mergulho na Porta (SF) e do Pisar no Alçapão (JSD): entra e sai com a saída vista
function prtTrySelf(M, A) {
  const pair = prtPair(A);
  if (!pair || A.st !== 'attack' || !prtCanPassSelf(M, A)) return prtTryBody(M, A, A, true);
  const sf = A.mv === 'SF' && A.mf >= 4 && A.mf <= 26, jsd = A.mv === 'JSD' && A.mf >= 7;
  if (!sf && !jsd) return prtTryBody(M, A, A, true);
  const nxt = prtPredict(A);
  for (const d of pair) {
    if (!prtFresh(A, d)) continue;
    const out = pair[0] === d ? pair[1] : pair[0];
    let vx = A.vx, vy = nxt[2];
    if (sf && d.surf === 'floor') {
      // correndo sobre o alçapão, mergulha nele de cabeça: a corrida vira a velocidade para dentro
      if (A.y < -2 || Math.abs(A.x - d.x) > PRT_MOUTH * 0.8) continue;
      vy = Math.max(PRT_MIN_OUT, Math.abs(A.vx)); vx = 0;
    } else if (!(prtCrossing(A, d, nxt, PRT_MIN_IN) > 0)) continue;
    const p = prtExitPos(A, d, out, false), O = M.fighters[1 - A.slot];
    if (Math.abs(p[0] - O.x) > prtLockSep()) { prtLock(M, A, out, 'camera'); return false; }
    const v = prtRotate(d, out, vx, vy), grounded = sf && (out.surf === 'wall' || out.surf === 'stand') && d.surf !== 'floor' && d.surf !== 'ceil' && v[1] >= 0;
    prtPass(M, A, A, d, out, vx, vy, { grounded });
    const g = grounded ? [A.vx, 0] : [A.vx, A.vy];
    if (sf) A.cd.SF = 90;
    startMove(M, A, sf ? 'SF_out' : 'JSD_out', 0);
    A.prtOut = { vx: g[0], vy: g[1], n: out.n, surf: out.surf };
    A.vx = 0; A.vy = 0;
    if (out.surf === 'wall' || out.surf === 'stand') A.face = sgn(g[0]) || out.n;
    else faceOpponent(A, O);
    emit(M, 'prtOut', A, { mv: A.mv, surf: out.surf, px: A.x, py: A.y, n: out.n, vx: Math.round(g[0]), vy: Math.round(g[1]), kind: out.kind });
    return true;
  }
  return false;
}
const prtCanPassSelf = (M, A) => M.phase === 'fight' && !(A.boundT > 0);

// ---------- projéteis nas portas ----------
// o segmento (x0, y0) → (x1, y1) cruza a boca de d? (só entrando pela normal)
function prtSegCross(d, x0, y0, x1, y1) {
  if (d.surf === 'floor') { if (!(y0 < 0 && y1 >= 0)) return false; const u = -y0 / ((y1 - y0) || 1), x = x0 + (x1 - x0) * u; return Math.abs(x - d.x) <= PRT_MOUTH; }
  if (d.surf === 'ceil') { if (!(y0 > PRT_CEIL && y1 <= PRT_CEIL)) return false; const u = (PRT_CEIL - y0) / ((y1 - y0) || 1), x = x0 + (x1 - x0) * u; return Math.abs(x - d.x) <= PRT_MOUTH; }
  if (!((x0 - d.x) * d.n >= 0 && (x1 - d.x) * d.n < 0)) return false;
  const u = (d.x - x0) / ((x1 - x0) || 1), y = y0 + (y1 - y0) * u;
  return y >= PRT_MOUTH_TOP && y <= PRT_MOUTH_BOT;
}
// onde o projétil sai (30 fora da boca, na altura da boca de saída)
function prtProjExit(dOut, y) {
  if (dOut.surf === 'floor') return [dOut.x, -PRT_OUT];
  if (dOut.surf === 'ceil') return [dOut.x, PRT_CEIL + PRT_OUT];
  return [dOut.x + dOut.n * PRT_OUT, clamp(y, PRT_MOUTH_TOP + 10, PRT_MOUTH_BOT - 10)];
}
// projéteis alheios (e os prt* do outro Porteiro): os de vx/vy atravessam com a velocidade girada; os de passo próprio
// só mudam de lugar. Os da chave dele atravessam no próprio passo. Sólidos, presos e os do supremo nunca passam
function prtProjCross(M, A) {
  const pair = prtPair(A), kx = 'prtPx' + A.slot, ky = 'prtPy' + A.slot, kc = 'prtCD' + A.slot;
  for (const P of M.projectiles) {
    if (P.dead || P.type === 'prtNet') continue;
    const def = PROJ[P.type], x0 = P[kx], y0 = P[ky];
    P[kx] = P.x; P[ky] = P.y;
    if (P[kc] > 0) { P[kc]--; continue; }
    if (!pair || x0 === undefined || def.solid || P.hold || def.prtNo || (P.owner === A.slot && P.type.startsWith('prt'))) continue;
    for (const d of pair) {
      if (!prtSegCross(d, x0, y0, P.x, P.y)) continue;
      const out = pair[0] === d ? pair[1] : pair[0], p = prtProjExit(out, P.y);
      if (!def.step || P.type.startsWith('prt')) { const v = prtRotate(d, out, P.vx || 0, P.vy || 0); P.vx = v[0]; P.vy = v[1]; if (v[0]) P.face = sgn(v[0]); }
      P.x = p[0]; P.y = p[1]; P[kx] = P.x; P[ky] = P.y; P[kc] = PRT_PROJ_CD;
      emit(M, 'prtProjPass', A, { ptype: P.type, x0, y0, px: p[0], py: p[1], din: d.id, dout: out.id, sin: d.surf, sout: out.surf, kin: d.kind, kout: out.kind });
      break;
    }
  }
}

// ---------- portas: vida, contrajogo, Momento ----------
// a caixa da fechadura (36 × 36): arrombar é acertar aqui
function prtLockBox(d) {
  const h = PRT_LOCK_BOX / 2;
  if (d.surf === 'floor') return [d.x - h, -PRT_LOCK_BOX, PRT_LOCK_BOX, PRT_LOCK_BOX];
  if (d.surf === 'ceil') return [d.x - h, PRT_CEIL, PRT_LOCK_BOX, PRT_LOCK_BOX];
  return [d.x + d.n * 4 - h, -105 - h, PRT_LOCK_BOX, PRT_LOCK_BOX];
}
// golpe ativo do rival na fechadura (as mesmas caixas do findHit, sem marcar o golpe)
function prtPicked(B, d) {
  if (B.st !== 'attack') return false;
  const mv = moveOf(B);
  if (!mv || !mv.hits.length) return false;
  const lb = prtLockBox(d);
  for (const h of mv.hits) {
    const k = B.mf - h.f;
    if (k < 0 || k >= h.n) continue;
    for (const b of h.boxes[k]) if (overlapBox(worldBox(B, b), lb)) return true;
  }
  return false;
}
function prtDoorsTick(M, A, B) {
  for (const d of A.prtDoor.slice()) {
    d.life--;
    if (d.warm > 0) d.warm--;
    if (d.lockT > 0) d.lockT--;
    if (d.life <= 0) { prtClose(M, A, d, 'life'); continue; }
    // pisar em cima: o rival parado no chão sobre o alçapão o tranca
    if (d.surf === 'floor' && B.y >= 0 && B.st !== 'attack' && Math.abs(B.x - d.x) <= PRT_MOUTH) {
      if (++d.standT >= PRT_STAND_T) { prtLock(M, A, d, 'stand'); prtClose(M, A, d, 'stand'); continue; }
    } else d.standT = 0;
    // arrombar
    if (prtPicked(B, d)) { const c = prtCenter(d); emit(M, 'prtPick', B, { id: d.id, surf: d.surf, px: c[0], py: c[1], owner: A.slot }); prtClose(M, A, d, 'pick'); }
  }
  // o Porteiro lançado ou no chão perde o par
  if ((A.st === 'juggle' || A.st === 'down') && A.prtDoor.length) prtCloseAll(M, A, 'fall');
  for (const d of A.prtPocket) d.life--;
  A.prtPocket = A.prtPocket.filter(d => d.life > 0);
}
// a conta de cada corpo, uma vez por quadro (no espelho cada Porteiro cuida só do próprio corpo)
function prtBodyTick(B) {
  if (B.prtCD > 0) B.prtCD--;
  B.prtIdle = (B.prtIdle || 0) + 1;
  if (B.prtV > 0 && B.prtIdle > PRT_V_IDLE) B.prtV = Math.max(0, B.prtV - PRT_V_DECAY);
  if ((B.y >= 0 && B.vy >= 0) || B.st === 'down' || B.st === 'koDown') { B.prtV = 0; B.prtLoops = 0; }
}

// a rede invisível que roda a travessia: uma por Porteiro, recriada se o round a apagou
PROJ.prtNet = {
  life: 1e9, hits: 0, noClash: true, noReflect: true, prtNo: true,
  active: () => false,
  box: P => [P.x, P.y, 0, 0],
  init(M, P) { P.x = 0; P.y = 0; P.vx = 0; P.vy = 0; P.t = 40; },
  step(M, P) {
    P.t = 40; P.life = 1e9; P.x = 0; P.y = 0; P.vx = 0; P.vy = 0;
    const A = M.fighters[P.owner], B = M.fighters[1 - P.owner];
    if (M.phase !== 'fight' || !A.prtDoor) return;
    prtBodyTick(A);
    if (B.char !== 'gate') prtBodyTick(B);
    prtDoorsTick(M, A, B);
    prtProjCross(M, A);
    prtTryBody(M, A, B, false);
    prtTrySelf(M, A);
  },
};

// ---------- a Chave lançada ----------
// a chave dele atravessa as portas dele no próprio passo (com 20% a mais de velocidade e +8 de dano) e, antes do corte
// das paredes do projStep, crava: no chão abre um alçapão, na parede uma porta, no teto uma escotilha
function prtKeyStep(M, P) {
  const A = M.fighters[P.owner];
  P.vy += (P.o.g || PRT_KEY_G) * DT;
  const x1 = P.x + P.vx * DT, y1 = P.y + P.vy * DT, pair = prtPair(A);
  P.spin = (P.spin || 0) + 0.55 * (P.face || 1);
  if (P.prtCD > 0) P.prtCD--;
  else if (pair) {
    for (const d of pair) {
      if (!prtSegCross(d, P.x, P.y, x1, y1)) continue;
      const out = pair[0] === d ? pair[1] : pair[0], v = prtRotate(d, out, P.vx, P.vy), p = prtProjExit(out, y1);
      P.vx = v[0] * 1.2; P.vy = v[1] * 1.2; P.x = p[0]; P.y = p[1]; P.prtCD = PRT_PROJ_CD; if (v[0]) P.face = sgn(v[0]);
      const base = projHit(P);
      P.hitOverride = Object.assign({}, base, { dmg: base.dmg + PRT_KEY_BONUS });
      P.life = Math.max(P.life, P.t + 30);
      emit(M, 'prtProjPass', A, { ptype: P.type, x0: P.x, y0: P.y, px: p[0], py: p[1], din: d.id, dout: out.id, sin: d.surf, sout: out.surf, kin: d.kind, kout: out.kind, key: true });
      return;
    }
  }
  P.x = x1; P.y = y1;
  if (P.y >= 0) { P.y = 0; prtStick(M, P, 'floor', P.x); return; }
  if (Math.abs(P.x) >= prtWallX()) { prtStick(M, P, 'wall', P.x); return; }
  if (P.y <= PRT_CEIL) { prtStick(M, P, 'ceil', P.x); return; }
}
function prtStick(M, P, surf, x) {
  const A = M.fighters[P.owner];
  killProj(M, P, 'stick');
  emit(M, 'prtKeyStick', A, { px: surf === 'wall' ? sgn(x) * prtWallX() : x, py: surf === 'ceil' ? PRT_CEIL : surf === 'floor' ? 0 : P.y, surf });
  prtOpenDoor(M, A, surf, x, 0);
}
PROJ.prtKey = {
  life: PRT_KEY_LIFE, hits: 1, w: 50, h: 30, limit: 1,
  hit: { dmg: PRT_KEY_DMG, stun: 22, bstun: 12, kb: [240, 0], akb: [220, -300], stop: 5, h: 'mid', fx: 'prtKeyHit', sfx: 'prtKeyStick', chip: 3 },
  init(M, P, F, O, o) {
    P.face = F.face; P.o.g = PRT_KEY_G; P.spin = 0;
    if (o.up) { P.x = F.x + F.face * 18; P.y = F.y - 230; P.vx = 0; P.vy = -1500; }
    else if (o.dive) { P.x = F.x + F.face * 34; P.y = F.y - 110; P.vx = F.face * 900; P.vy = 900; P.hitOverride = Object.assign({}, projHit(P), { dmg: 30 }); }
    else { P.x = F.x + F.face * 56; P.y = F.y - 128; P.vx = F.face * PRT_KEY_VX; P.vy = -260; }
  },
  step(M, P) { prtKeyStep(M, P); },
  // acertou: a chave abre um alçapão aos pés do rival
  onContact(M, P, r, A, D) { if (r === 'hit') prtOpenDoor(M, A, 'floor', D.x, 0); },
};

// ---------- ganchos ----------
function prtOnTick(M, F, O) {
  if (!F.prtDoor) prtClear(M, F);
  if (F.st === 'intro' || M.phase !== 'fight') { prtReset(M, F, O); return; }
  if (!M.projectiles.some(P => P.type === 'prtNet' && P.owner === F.slot && !P.dead)) spawnProjectile(M, F, O, 'prtNet', {});
  // a gravidade desligada da saída de porta nunca sobra fora dela
  if (F.prtGrav0 && !(F.st === 'attack' && PRT_OUT_MOVES.has(F.mv))) { F.grav = 1; F.prtGrav0 = 0; }
}
// a saída vista: quadros 1–9 parado na boca (folhas abrindo, ele saindo de lado), no 10 recebe a velocidade girada
function prtAfterState(M, F) {
  if (F.st !== 'attack' || !PRT_OUT_MOVES.has(F.mv) || !F.prtOut) return;
  if (F.mf < 10) { F.vx = 0; F.vy = 0; F.grav = 0; F.prtGrav0 = 1; return; }
  if (F.mf === 10) { F.grav = 1; F.prtGrav0 = 0; F.vx = F.prtOut.vx; F.vy = F.prtOut.vy; }
  else if (F.mf < 24 && F.y >= 0) F.vx = F.prtOut.vx * 0.9;
}
// a Rebatida: o golpe dele cobra o Momento do rival
function prtModHit(M, A, D, h) {
  const v = D.prtV || 0;
  if (v <= PRT_BAT) return h;
  const bat = !!h.prtBat;
  const bonus = bat ? Math.min(110, Math.round((v - PRT_BAT) * 0.045)) : Math.min(70, Math.round((v - PRT_BAT) * 0.03));
  const o = Object.assign({}, h, { dmg: h.dmg + bonus, prtBonus: bonus, prtMom: Math.round(v) });
  if (bat) {
    const push = Math.min(1400, v * 0.45);
    o.wb = true; o.stop = h.stop + 4; o.kb = [Math.max(h.kb[0], push), h.kb[1]]; o.akb = [Math.max((h.akb || h.kb)[0], push), (h.akb || h.kb)[1]];
  }
  return o;
}
function prtOnContact(M, A, D, r, h, p) {
  if (r === 'hit' && h.prtBonus) {
    D.prtV = 0;
    emit(M, 'prtRebatida', A, { target: D.slot, bonus: h.prtBonus, mom: h.prtMom, px: p[0], py: p[1], bat: !!h.prtBat });
  }
}
// golpe único de 60 ou mais nele fecha a porta mais velha
function prtOnDefend(M, D, A, r, h) {
  if (r === 'hit' && h.dmg >= PRT_HIT_CLOSE && D.prtDoor && D.prtDoor.length) prtClose(M, D, D.prtDoor[0], 'hit');
}
Object.assign(PRT_DEF, { onTick: prtOnTick, afterState: prtAfterState, modHit: prtModHit, onContact: prtOnContact, onDefend: prtOnDefend });

// ---------- ajudas dos roteiros ----------
// leva o Porteiro até (tx, ty) neste quadro, compensando a gravidade
function prtGoTo(F, tx, ty) {
  const lim = prtLim();
  tx = clamp(tx, -lim, lim); ty = Math.min(0, ty);
  F.vx = (tx - F.x) / DT;
  F.vy = (ty - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do mundo (atordoado, sem deslizar)
function prtHoldAt(O, x, y, k, anim) {
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  const lim = prtLim();
  O.x = lerp(O.x, clamp(x, -lim, lim), k); O.y = Math.min(-2, lerp(O.y, y, k));
  O.vx = 0; O.vy = 0; O.grav = 1; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
// solta o rival no fim do roteiro (o empurrão do corpo volta)
const prtRelease = O => { O.noPush = 0; };
const PRT_HELD_ST = new Set(['hitstun', 'juggle']);
const prtCanHold = (F, O) => (F.hitMask & 1) && PRT_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival de pé onde está enquanto o Porteiro trabalha em volta dele
function prtPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !prtCanHold(F, O)) return false;
  if (O.y < -2) { prtHoldAt(O, O.x, O.y, 0.4, anim === 'hitLow' ? 'airHit' : anim || 'airHit'); return true; }
  O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
const prtFaceO = (F, O) => { F.face = sgn(O.x - F.x) || F.face; };

// ---------- poses de base ----------
Object.assign(PRT_DEF.poses, prtPoses({
  // toque de anel: a chave vira na mão e o anel bate de ponta
  prtRingW: { hip: [-6, -82], ln: 0, hd: -2, hF: [8, -4], hB: [-14, 40], fF: [26, 0], fB: [-28, 0], sa: 178, sg: 54 },
  prtRing: { hip: [14, -78], ln: 14, hd: -6, hF: [56, -12], hB: [-22, 30], fF: [48, 0], fB: [-30, -2], sa: 176, sg: 30 },
  prtRingEnd: { hip: [10, -80], ln: 10, hd: -4, hF: [42, 0], hB: [-20, 34], fF: [46, 0], fB: [-30, 0], sa: 170, sg: 34 },
  // palhetão: o revés da chave, os dentes por cima
  prtTeethW: { hip: [-4, -80], ln: 2, hd: -4, hF: [12, -26], hB: [-16, 30], fF: [30, 0], fB: [-30, 0], sa: -150, sg: 28 },
  prtTeeth: { hip: [16, -76], ln: 18, hd: -8, hF: [50, 4], hB: [-24, 26], fF: [52, 0], fB: [-32, -2], sa: 14, sg: 28 },
  prtTeethEnd: { hip: [14, -78], ln: 14, hd: -6, hF: [40, 16], hB: [-22, 28], fF: [50, 0], fB: [-32, 0], sa: 40, sg: 30 },
  // arrombo: as duas mãos, o anel na frente como aríete
  prtRamW: { hip: [-18, -76], ln: -6, hd: 4, hF: [10, 4], hB: [-12, 8], fF: [28, 0], fB: [-44, 0], sa: 180, sg: 30, sb: 74, sbw: 1 },
  prtRam: { hip: [30, -72], ln: 28, hd: -10, hF: [58, -6], hB: [26, 0], fF: [66, 0], fB: [-34, -6], sa: 180, sg: 26, sb: 70, sbw: 1, glow: 0.4 },
  prtRamEnd: { hip: [24, -74], ln: 20, hd: -8, hF: [48, 4], hB: [18, 8], fF: [62, 0], fB: [-36, 0], sa: 176, sg: 28, sb: 70, sbw: 1 },
  // ferrolho: estocada longa com os dentes, o corpo inteiro atrás
  prtBoltW: { hip: [-12, -76], ln: 4, hd: -2, hF: [4, -6], hB: [-20, 20], fF: [30, 0], fB: [-46, 0], sa: 2, sg: 60 },
  prtBolt: { hip: [34, -70], ln: 30, hd: -12, hF: [62, -10], hB: [-34, 18], fF: [76, 0], fB: [-40, -8], sa: -2, sg: 26, glow: 0.5 },
  prtBoltEnd: { hip: [28, -72], ln: 22, hd: -8, hF: [50, 0], hB: [-30, 22], fF: [72, 0], fB: [-40, 0], sa: 6, sg: 30 },
  // Rebatida: de baixo para cima, de taco, as duas mãos
  prtBatLow: { hip: [-8, -64], ln: 16, hd: 2, hF: [-6, 30], hB: [-12, 28], fF: [36, 0], fB: [-36, 0], sa: 150, sg: 26, sb: 8, sbw: 1 },
  prtBatUp: { hip: [12, -86], ln: -10, hd: -14, hF: [42, -26], hB: [32, -18], fF: [40, 0], fB: [-30, -8], sa: -64, sg: 26, sb: 8, sbw: 1, glow: 0.6, aux: 0.6 },
  prtBatTop: { hip: [8, -90], ln: -18, hd: -18, hF: [22, -48], hB: [14, -42], fF: [36, 0], fB: [-26, -12], sa: -118, sg: 28, sb: 8, sbw: 1, aux: 0.4 },
  // sola de porteiro: sola reta, o tronco firme
  prtSoleW: { hip: [-6, -86], ln: -4, hd: 0, hF: [18, 16], hB: [-10, 50], fF: [26, -52], fB: [-22, 0] },
  prtSole: { hip: [-10, -86], ln: -18, hd: 6, hF: [16, 18], hB: [-14, 44], fF: [94, -54], fB: [-20, 0], aux: 0.5 },
  // rodapé: varre rente ao chão, a mão de trás apoiada
  prtBaseW: { hip: [-6, -58], ln: 22, hd: -6, hF: [26, 24], hB: [-14, 44], fF: [32, 0], fB: [-36, 0] },
  prtBase: { hip: [0, -40], ln: 34, hd: -10, hF: [30, 34], hB: [-24, 50], fF: [104, -4], fB: [-34, 0], aux: 0.6 },
  // no ar
  prtAirKeyW: { hip: [0, -92], ln: -4, hd: -4, hF: [10, -30], hB: [-26, 6], fF: [22, -40], fB: [-12, -22], sa: -140, sg: 28 },
  prtAirKey: { hip: [0, -90], ln: 20, hd: -10, hF: [50, 8], hB: [-30, 10], fF: [26, -36], fB: [-14, -14], sa: 52, sg: 28 },
  prtScissorW: { hip: [0, -92], ln: 20, hd: -4, hF: [20, -6], hB: [-24, 4], fF: [6, -50], fB: [-22, -44], aux: 0.4 },
  prtScissor: { hip: [0, -90], ln: -24, hd: 4, hF: [14, -2], hB: [-34, 6], fF: [86, -24], fB: [-60, -40], aux: 1 },
  prtAirBatW: { hip: [0, -92], ln: -14, hd: 2, hF: [-12, -30], hB: [-6, -26], fF: [20, -38], fB: [-14, -24], sa: -170, sg: 24, sb: 8, sbw: 1 },
  prtAirBat: { hip: [0, -90], ln: 24, hd: -10, hF: [50, 6], hB: [40, 12], fF: [24, -34], fB: [-16, -18], sa: 20, sg: 24, sb: 8, sbw: 1, glow: 0.7, aux: 0.8 },
}));

MOVES.gate = {
  L1: {
    name: 'Toque de Anel', s: 5, a: 3, r: 11,
    anim: [[0, 'ready'], [3, 'prtRingW', 'o'], [5, { p: 'prtRing', gh: 0.4 }, 'snap'], [8, 'prtRing'], [12, 'prtRingEnd', 'o'], [19, 'ready', 'sine']],
    vel: [[0, 0], [3, 230], [6, 0]],
    hits: [{ f: 5, n: 3, seg: PRT_RING, pad: 20, dmg: 32, stun: 18, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[5, 'prtRingFx']],
    cancel: ['L2', 'K', 'HF', 'HU', 'S', 'X'], cw: [5, 15],
  },
  L2: {
    name: 'Palhetão', s: 6, a: 3, r: 13,
    anim: [[0, 'prtRing'], [3, { p: 'prtTeethW', gh: 0.2 }, 'o'], [6, { p: 'prtTeeth', gh: 0.6 }, 'snap'], [9, 'prtTeeth'], [14, 'prtTeethEnd', 'o'], [22, 'ready', 'sine']],
    vel: [[0, 0], [3, 250], [7, 0]],
    hits: [{ f: 6, n: 3, seg: PRT_TEETH, pad: 20, dmg: 34, stun: 21, bstun: 12, kb: [230, 0], stop: 5, h: 'mid', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[6, 'prtTeethFx']],
    cancel: ['H', 'HF', 'HU', 'K', 'S', 'X'], cw: [6, 17],
  },
  // arrombo: estocada de duas mãos, o anel na frente como aríete de porta
  H: {
    name: 'Arrombo', s: 12, a: 4, r: 20,
    anim: [[0, 'ready'], [6, { p: 'prtRamW', gh: 0.1 }, 'o'], [10, { p: 'prtRamW', hip: [-20, -76] }, 'sine'], [12, { p: 'prtRam', gh: 1 }, 'snap'], [16, 'prtRam'], [25, 'prtRamEnd', 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [9, -60], [11, 480], [15, 140], [18, 0]],
    hits: [{ f: 12, n: 4, seg: [PRT_RING, PRT_ARM], pad: 26, dmg: 70, stun: 26, bstun: 17, kb: [460, 0], stop: 9, h: 'mid', fx: 'prtRamHit', sfx: 'prtRam', big: 1 }],
    ev: [[6, 'prtJingleFx'], [12, 'prtRamFx']],
    cancel: ['S', 'X'], cw: [12, 30],
  },
  // ferrolho: a estocada longa que avança, os dentes na frente como a lingueta de uma fechadura
  HF: {
    name: 'Ferrolho', s: 13, a: 6, r: 20,
    anim: [[0, 'ready'], [8, { p: 'prtBoltW', gh: 0.2 }, 'o'], [11, { p: 'prtBoltW', hip: [-16, -74] }], [13, { p: 'prtBolt', gh: 1 }, 'snap'], [19, 'prtBolt'], [27, 'prtBoltEnd', 'o'], [39, 'ready', 'sine']],
    vel: [[0, 0], [10, 0], [12, 820], [18, 400], [22, 0]],
    hits: [{ f: 13, n: 6, seg: [PRT_TEETH, PRT_ARM], pad: 22, dmg: 72, stun: 28, bstun: 16, kb: [820, -140], stop: 9, wb: true, h: 'mid', fx: 'prtBoltHit', sfx: 'prtBolt', big: 1, chip: 4 }],
    ev: [[8, 'prtJingleFx'], [13, 'prtBoltFx']],
    cancel: ['S', 'X'], cw: [13, 29],
  },
  // Rebatida: o giro de baixo para cima, de taco — lança e cobra o Momento
  HU: {
    name: 'Rebatida', s: 10, a: 5, r: 21,
    anim: [[0, 'ready'], [5, { p: 'prtBatLow', gh: 0.2 }, 'o'], [10, { p: 'prtBatUp', gh: 0.9 }, 'snap'], [13, 'prtBatTop'], [16, { p: 'prtBatTop', gh: 0.3 }], [26, { p: 'prtFall', gh: 0 }, 'o'], [36, 'ready', 'sine']],
    vel: [[0, 0], [5, 300], [10, 60], [12, 0]],
    hits: [{ f: 10, n: 5, seg: [PRT_TEETH, PRT_SHAFT], pad: 24, dmg: 58, stun: 34, bstun: 14, kb: [60, -1080], stop: 7, h: 'mid', fx: 'prtBatHit', sfx: 'prtBat', big: 1, jp: 0, prtBat: true }],
    ev: [[5, 'prtJingleFx'], [10, 'prtBatFx']],
    jc: true, cancel: ['S', 'X'], cw: [10, 26],
  },
  K: {
    name: 'Sola de Porteiro', s: 7, a: 4, r: 14,
    anim: [[0, 'ready'], [4, 'prtSoleW', 'o'], [7, { p: 'prtSole', gh: 0.5 }, 'snap'], [11, 'prtSole'], [16, { p: 'prtSoleW', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [3, 360], [8, 100], [10, 0]],
    hits: [{ f: 7, n: 4, seg: PRT_LEG_HIP, pad: 22, dmg: 50, stun: 18, bstun: 13, kb: [380, 0], stop: 6, h: 'mid', fx: 'prtSoleHit', sfx: 'prtSole' }],
    ev: [[7, 'prtSoleFx']],
    cancel: ['H', 'HF', 'HU', 'S', 'X'], cw: [7, 19],
  },
  KD: {
    name: 'Rodapé', s: 8, a: 5, r: 17,
    anim: [[0, 'ready'], [4, 'prtBaseW', 'o'], [8, { p: 'prtBase', gh: 0.6 }, 'snap'], [13, 'prtBase'], [21, 'prtBaseW', 'o'], [30, 'ready', 'sine']],
    vel: [[0, 0], [4, 170], [9, 0]],
    hits: [{ f: 8, n: 5, seg: PRT_LEG, pad: 20, dmg: 50, stun: 20, bstun: 12, kb: [190, 0], kd: true, stop: 6, h: 'low', fx: 'prtSoleHit', sfx: 'prtSweep' }],
    ev: [[8, 'prtSweepFx']],
    cancel: ['S', 'X'], cw: [8, 21],
  },
  JL: {
    name: 'Chave Caída', s: 5, a: 4, r: 11, air: true, landLag: 4,
    anim: [[0, 'prtFall'], [3, 'prtAirKeyW', 'o'], [5, { p: 'prtAirKey', gh: 0.6 }, 'snap'], [9, { p: 'prtAirKey', gh: 0.3 }], [20, { p: 'prtFall', gh: 0 }, 'sine']],
    hits: [{ f: 5, n: 4, seg: PRT_TEETH, pad: 22, dmg: 36, stun: 18, kb: [220, -180], akb: [200, -340], stop: 4, h: 'high', fx: 'prtTap', sfx: 'prtTap' }],
    ev: [[5, 'prtTeethFx']],
    cancel: ['JK', 'JH', 'JS'], cw: [5, 16],
  },
  // tesoura de fraque: as pernas abrem em tesoura e as caudas do fraque vão junto
  JK: {
    name: 'Tesoura de Fraque', s: 6, a: 6, r: 11, air: true, landLag: 5,
    anim: [[0, 'prtFall'], [3, 'prtScissorW', 'o'], [6, { p: 'prtScissor', gh: 0.7 }, 'snap'], [12, { p: 'prtScissor', gh: 0.3 }], [23, { p: 'prtFall', gh: 0 }, 'sine']],
    hits: [{ f: 6, n: 6, seg: [PRT_LEG_HIP, PRT_HEEL], pad: 22, dmg: 44, stun: 20, kb: [320, -120], akb: [300, -320], stop: 5, h: 'high', fx: 'prtSoleHit', sfx: 'prtSole' }],
    ev: [[6, 'prtScissorFx']],
    cancel: ['JH', 'JS'], cw: [6, 18],
  },
  // Rebatida no ar: a chave de taco, de cima — cobra o Momento de quem cai das portas
  JH: {
    name: 'Rebatida no Ar', s: 8, a: 7, r: 13, air: true, landLag: 9,
    anim: [[0, 'prtFall'], [4, { p: 'prtAirBatW', gh: 0.2 }, 'o'], [8, { p: 'prtAirBat', gh: 0.9 }, 'snap'], [15, { p: 'prtAirBat', gh: 0.4 }], [28, { p: 'prtFall', gh: 0 }, 'sine']],
    hits: [{ f: 8, n: 7, seg: [PRT_TEETH, PRT_SHAFT], pad: 26, dmg: 62, stun: 22, kb: [520, -220], akb: [520, -200], stop: 8, h: 'high', fx: 'prtBatHit', sfx: 'prtBat', big: 1, prtBat: true }],
    ev: [[4, 'prtJingleFx'], [8, 'prtBatFx']],
  },
};
