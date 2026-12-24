// Samra — A DUNA: a pilha de areia de verdade (só simulação; o desenho lê e nunca escreve).
//
// O chão da arena são 80 colunas de 25 u. Cada coluna guarda um número INTEIRO de medidas (1 medida = 3 u de altura; no
// máximo 32). A massa é fixa: 240 medidas por round, divididas entre o odre (S.sk) e o chão (S.h); nada nasce nem some.
//
//  - TALUDE COM HISTERESE: a diferença entre duas colunas vizinhas pode chegar a 5. Passou disso, a coluna desaba para o
//    lado mais baixo e, uma vez em movimento, só para em 3. Empate dos dois lados: metade para cada um, a ímpar fica.
//  - CADEIA: quem recebe areia entra em movimento e pode desabar também. O tamanho da avalanche num sentido é a soma das
//    medidas passadas de coluna em coluna nesse sentido, prevista pelo mesmo resolvedor que depois derruba a areia.
//  - AVISO: cadeia de 24 ou mais não cai na hora: a duna canta e treme 16 quadros (parada), e então cai em onda. Cadeia
//    menor escorre em silêncio, sem dano.
//  - SIMETRIA: a varredura lê um vetor e grava em outro, sem depender da ordem; a coluna i do lado esquerdo faz exatamente
//    o que a coluna 79 - i faz do lado direito. Só soma, subtração, divisão inteira e comparação.
//  - GERENTE ÚNICO: um projétil inerte e invisível anda os dois campos (o espelho tem dois) depois dos dois lutadores.
'use strict';

const SMR_N = 80, SMR_W = 25, SMR_U = 3, SMR_TOTAL = 240, SMR_HMAX = 32;
const SMR_CRIT = 5, SMR_REST = 3, SMR_AVAL = 24, SMR_SING = 16, SMR_BEAT = 2;
const SMR_WAVE_V = 750, SMR_DMG0 = 28, SMR_DMGK = 0.9, SMR_DMG_MAX = 100;
const SMR_SIGN = 40; // avalanche-assinatura
const SMR_OFF = 1e6, SMR_FAR = -9000;

// lado de um deslocamento, sem o desvio de sgn(0) = 1 (que daria resposta diferente em cada slot)
const smrSide = (d, fb) => (d > 0 ? 1 : d < 0 ? -1 : fb);
const smrLim = () => ARENA.half - ARENA.wallPad;
// o rival como estava no fim do quadro anterior: igual para os dois slots
const smrFoe = O => (typeof histAt === 'function' && histAt(O, 0)) || O;

// ---------- o campo ----------
function smrFresh() {
  return {
    h: new Float64Array(SMR_N), act: new Float64Array(SMR_N), sk: SMR_TOTAL,
    dirty: 0, beat: 0, run: 0,        // há algo a assentar · cadência · avalanche em curso
    sing: 0, sR: 0, sL: 0, sC: 40,    // canto: quadros que faltam, tamanho previsto para cada lado, coluna da crista
    kR: 0, kL: 0,                     // quadros em que a pisada baixa o limite de cada lado para 3
    pushD: 0, pushT: 0,               // a própria avalanche empurrando Samra
    oy: 0, hvAt: -1,                  // o rival: altura anterior (pouso) e o último pesado que já bateu na duna
    fell: 0, hits: 0,                 // contadores do round (HUD e IA)
  };
}
// coluna de uma posição; exatamente na divisa, a do lado para onde se olha (igual nos dois sentidos do espelho)
function smrCol(x, side) {
  const c = (x + ARENA.half) / SMR_W, r = Math.round(c);
  const i = Math.abs(c - r) < 1e-6 ? (side > 0 ? r : r - 1) : Math.floor(c);
  return Math.max(0, Math.min(SMR_N - 1, i));
}
const smrColX = i => (i + 0.5) * SMR_W - ARENA.half;
function smrSum(S) { let n = S.sk; for (let i = 0; i < SMR_N; i++) n += S.h[i]; return n; }
const smrGround = S => SMR_TOTAL - S.sk;
// medidas sob uma posição (média das duas colunas vizinhas, pela distância)
function smrUnder(S, x) {
  const c = (x + ARENA.half) / SMR_W - 0.5, i = Math.floor(c), u = c - i;
  const a = S.h[Math.max(0, Math.min(SMR_N - 1, i))], b = S.h[Math.max(0, Math.min(SMR_N - 1, i + 1))];
  return a * (1 - u) + b * u;
}

// põe até n medidas na coluna c; cheia, passa para a seguinte no sentido dir (no máximo 3 além). Devolve quantas entraram
function smrPut(S, c, n, dir) {
  let left = n;
  for (let k = 0; k < 4 && left > 0; k++) {
    const i = c + dir * k;
    if (i < 0 || i >= SMR_N) break;
    const q = Math.min(left, SMR_HMAX - S.h[i]);
    S.h[i] += q; left -= q;
  }
  if (left !== n) S.dirty = 1;
  return n - left;
}
function smrGrab(S, c, n) {
  if (c < 0 || c >= SMR_N) return 0;
  const q = Math.min(n, S.h[c]);
  if (q > 0) { S.h[c] -= q; S.dirty = 1; }
  return q;
}
// despeja do odre em `x`, repartido em `spread` colunas a partir do meio (o resto da divisão fica no meio)
function smrPour(M, F, x, n, spread) {
  const S = F.smrS;
  if (!S) return 0;
  const want = Math.min(n, S.sk), c = smrCol(clamp(x, -smrLim(), smrLim()), F.face), wide = spread || 0;
  let done = 0;
  if (want > 0) {
    const cols = wide * 2 + 1, each = Math.floor(want / cols);
    for (let k = 1; k <= wide; k++) { done += smrPut(S, c + k, each, 1); done += smrPut(S, c - k, each, -1); }
    done += smrPut(S, c, want - each * wide * 2, F.face);
    S.sk -= done;
  }
  emit(M, done > 0 ? 'smrPour' : 'smrDry', F, { px: smrColX(c), n: done, wide });
  return done;
}
// recolhe até n medidas a no máximo `r` de Samra: uma de cada coluna por volta, das mais altas para as mais baixas
function smrGather(F, n, r) {
  const S = F.smrS, c = smrCol(F.x, F.face), k = Math.floor(r / SMR_W);
  let got = 0;
  for (let lvl = SMR_HMAX; lvl > 0 && got < n; lvl--) {
    for (let j = -k; j <= k && got < n; j++) {
      const i = c + j * F.face;
      if (i >= 0 && i < SMR_N && S.h[i] >= lvl) got += smrGrab(S, i, 1);
    }
  }
  S.sk += got;
  return got;
}
// empurra n medidas da coluna c (e das duas de trás) para as duas seguintes no sentido dir
function smrShove(S, c, dir, n) {
  let got = 0;
  for (let k = 0; k < 3 && got < n; k++) got += smrGrab(S, c - dir * k, Math.min(n - got, Math.ceil(n / 2)));
  const a = c + dir, b = c + dir * 2, half = Math.floor(got / 2);
  let put = 0;
  if (b >= 0 && b < SMR_N) put += smrPut(S, b, half, dir);
  if (a >= 0 && a < SMR_N) put += smrPut(S, a, got - put, dir);
  // sem lugar (parede): volta para onde estava
  for (let k = 0; k < SMR_N && put < got; k++) { const i = c - dir * k; if (i >= 0 && i < SMR_N) put += smrPut(S, i, Math.min(got - put, SMR_HMAX - S.h[i]), -dir); }
  return got;
}
// a coluna mais alta de x0 a x1 (percorrida de x0 para x1: empate fica com a primeira)
function smrCrest(S, x0, x1) {
  const dir = smrSide(x1 - x0, 1), a = smrCol(x0, dir), b = smrCol(x1, -dir);
  let best = a;
  for (let i = a; dir > 0 ? i <= b : i >= b; i += dir) if (S.h[i] > S.h[best]) best = i;
  return best;
}

// ---------- o talude ----------
const SMR_NH = new Float64Array(SMR_N), SMR_NA = new Float64Array(SMR_N); // segunda gravação (rascunho, não é estado)
const SMR_PH = new Float64Array(SMR_N), SMR_PA = new Float64Array(SMR_N); // cópia da previsão
const SMR_FLOW = [0, 0];                                                  // medidas passadas para a direita e a esquerda
// uma batida: lê h e act, grava o resultado neles; devolve true se algo se moveu
function smrTopple(h, act, critR, critL) {
  for (let i = 0; i < SMR_N; i++) { SMR_NH[i] = h[i]; SMR_NA[i] = 0; }
  let moved = false;
  SMR_FLOW[0] = 0; SMR_FLOW[1] = 0;
  for (let i = 0; i < SMR_N; i++) {
    const v = h[i];
    if (v <= SMR_REST) continue;
    const dR = i < SMR_N - 1 ? v - h[i + 1] : 0, dL = i > 0 ? v - h[i - 1] : 0;
    const eR = dR > (act[i] ? SMR_REST : critR), eL = dL > (act[i] ? SMR_REST : critL);
    if (!eR && !eL) continue;
    let r = 0, l = 0;
    if (eR && eL && dR === dL) { r = l = Math.max(1, Math.floor(Math.floor((dR - SMR_REST) * 2 / 3) / 2)); }
    else if (eR && (!eL || dR > dL)) r = Math.ceil((dR - SMR_REST) / 2);
    else l = Math.ceil((dL - SMR_REST) / 2);
    SMR_NH[i] -= r + l; SMR_NA[i] = 1; moved = true;
    if (r) { SMR_NH[i + 1] += r; SMR_NA[i + 1] = 1; SMR_FLOW[0] += r; }
    if (l) { SMR_NH[i - 1] += l; SMR_NA[i - 1] = 1; SMR_FLOW[1] += l; }
  }
  if (moved) { h.set(SMR_NH); }
  act.set(SMR_NA);
  return moved;
}
// quanto cairia para cada lado se a areia fosse solta agora: [direita, esquerda, coluna da crista]
function smrPredict(S, critR, critL) {
  SMR_PH.set(S.h); SMR_PA.set(S.act);
  let R = 0, L = 0, n = 0;
  while (n++ < 600 && smrTopple(SMR_PH, SMR_PA, critR, critL)) { R += SMR_FLOW[0]; L += SMR_FLOW[1]; }
  // a crista: a mais alta das que perdem areia (empate: o meio entre a primeira e a última)
  let top = 0, first = -1, last = -1;
  for (let i = 0; i < SMR_N; i++) {
    if (S.h[i] <= SMR_PH[i] || S.h[i] < top) continue;
    if (S.h[i] > top) { top = S.h[i]; first = i; }
    last = i;
  }
  return [R, L, first < 0 ? 39.5 : (first + last) / 2];
}

// ---------- o campo de um lutador, um quadro ----------
function smrFieldStep(M, F) {
  const S = F.smrS;
  if (S.kR > 0) S.kR--;
  if (S.kL > 0) S.kL--;
  if (S.sing > 0) {
    if (--S.sing > 0) return;
    smrRelease(M, F);
    return;
  }
  if (!S.dirty) return;
  S.beat = (S.beat + 1) % SMR_BEAT;
  if (S.beat) return;
  const critR = S.kR > 0 ? SMR_REST : SMR_CRIT, critL = S.kL > 0 ? SMR_REST : SMR_CRIT;
  if (!S.run) {
    const p = smrPredict(S, critR, critL);
    if (p[0] >= SMR_AVAL || p[1] >= SMR_AVAL) {
      S.sing = SMR_SING; S.sR = p[0]; S.sL = p[1]; S.sC = p[2];
      // a pisada vale até a queda
      if (S.kR > 0) S.kR = SMR_SING + 4;
      if (S.kL > 0) S.kL = SMR_SING + 4;
      emit(M, 'smrSong', F, { px: smrColX(S.sC), r: S.sR, l: S.sL });
      return;
    }
  }
  if (!smrTopple(S.h, S.act, critR, critL)) { S.dirty = 0; S.run = 0; }
}
// fim do canto: a previsão é refeita (o rival pode ter mexido na duna) e cada lado com 24 ou mais vira onda
function smrRelease(M, F) {
  const S = F.smrS, critR = S.kR > 0 ? SMR_REST : SMR_CRIT, critL = S.kL > 0 ? SMR_REST : SMR_CRIT;
  const p = smrPredict(S, critR, critL);
  S.run = 1; S.beat = 0; S.dirty = 1; S.sR = 0; S.sL = 0;
  smrTopple(S.h, S.act, critR, critL);
  for (let k = 0; k < 2; k++) {
    // no espelho as duas ondas nascem na ordem da face, para o vetor de projéteis ser o mesmo
    const dir = k ? -F.face : F.face, n = dir > 0 ? p[0] : p[1];
    if (n >= SMR_AVAL) smrWave(M, F, dir, n, smrColX(p[2]));
  }
}
function smrWave(M, F, dir, n, x) {
  const O = M.fighters[1 - F.slot], S = F.smrS;
  let i = smrCol(x, dir);
  while (i + dir >= 0 && i + dir < SMR_N && S.h[i + dir] > 0) i += dir;
  const end = clamp(smrColX(i) + dir * (40 + 1.5 * n), -smrLim(), smrLim());
  const P = spawnProjectile(M, F, O, 'smrOnda', {});
  P.x = x; P.y = -20; P.vx = dir * SMR_WAVE_V; P.vy = 0; P.face = dir; P.smrN = n; P.smrX0 = x; P.smrX1 = end; P.smrHit = 0; P.smrOwn = 0;
  S.fell++;
  emit(M, 'smrFall', F, { px: x, dir, n, x1: end });
}
const smrWaveDmg = n => Math.min(SMR_DMG_MAX, Math.round(SMR_DMG0 + SMR_DMGK * n));

// ---------- o gerente ----------
PROJ.smrMestre = {
  life: 1e9, hits: 1, solid: true, noClash: true, noReflect: true, hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P) { P.x = SMR_OFF; P.y = SMR_FAR; P.t = 1000; },
  active() { return false; },
  box: () => [SMR_OFF, SMR_FAR, 1, 1],
  step(M, P) {
    P.x = SMR_OFF; P.y = SMR_FAR; P.t = 1000;
    const own = M.fighters.filter(F => F.smrS && F.smrRound === M.round);
    for (const F of own) smrFoeTouch(M, F, M.fighters[1 - F.slot]);
    for (const F of own) smrFieldStep(M, F);
    for (const F of own) smrGroundFeel(F, M.fighters[1 - F.slot]);
    smrWavesStep(M);
  },
};
// a frente da onda: a IA do rival a enxerga como projétil; quem anda e acerta é o gerente
PROJ.smrOnda = {
  life: 1e9, hits: 99, noClash: true, noReflect: true, pierce: true, hit: { dmg: 1, stun: 1, kb: [0, 0] },
  init(M, P, F) { P.x = F.x; P.y = -20; P.t = 1; },
  step(M, P) { P.t = 1; },
  active() { return false; },
  box: P => [P.x - 45, -44, 90, 44],
};
const SMR_WAVE_HIT = { dmg: 50, stun: 30, bstun: 18, kb: [320, 0], akb: [280, -420], kd: true, stop: 8, h: 'low', fx: 'smrWave', sfx: 'smrWaveHit', big: 1, chip: 6 };

function smrWavesStep(M) {
  const waves = M.projectiles.filter(P => !P.dead && P.type === 'smrOnda');
  const contacts = [];
  for (const P of waves) {
    const F = M.fighters[P.owner], D = M.fighters[1 - P.owner];
    P.x += P.vx * DT;
    if (!P.smrOwn && F.y >= -2 && Math.abs(F.x - P.x) < 45) {
      P.smrOwn = 1;
      if (F.smrS) { F.smrS.pushD = P.face; F.smrS.pushT = 10; }
      emit(M, 'smrSelf', F, { px: F.x, dir: P.face });
    }
    if (!P.smrHit && !D.pinv && D.y >= -2) {
      for (const hu of hurtboxes(D)) {
        const p = overlapBox(projBox(P), hu);
        if (p) { P.smrHit = 1; contacts.push([P, F, D, p]); break; }
      }
    }
    if ((P.x - P.smrX1) * P.face >= 0) P.smrEnd = 1;
  }
  for (const [P, F, D, p] of contacts) {
    const h = Object.assign({}, HIT_DEFAULTS, SMR_WAVE_HIT, { idx: 0, dir: P.face, dmg: smrWaveDmg(P.smrN) });
    h.g = Math.round(h.dmg * 0.4);
    const r = applyContact(M, F, D, h, p, P);
    if (F.smrS && r === 'hit') F.smrS.hits++;
    emit(M, 'smrWaveHit', F, { px: p[0], py: p[1], n: P.smrN, dir: P.face, r });
    if (r === 'hit' && P.smrN >= SMR_SIGN) emit(M, 'smrSig', F, { px: p[0], n: P.smrN });
  }
  for (const P of waves) if (P.smrEnd && !P.dead) killProj(M, P, 'smrEnd');
}

// a resposta do rival: o pesado e o pouso na duna empurram 14 medidas para o lado oposto a ele; projétil baixo morre na
// duna alta e derruba 8
function smrFoeTouch(M, F, O) {
  const S = F.smrS;
  const landed = S.oy < -40 && O.y >= -2;
  // queda: guarda o ponto mais alto desde que saiu do chão
  S.oy = O.y >= -2 ? 0 : Math.min(S.oy, O.y);
  if (landed && O.hp > 0) {
    const c = smrCol(O.x, smrSide(F.x - O.x, F.face));
    if (S.h[c] >= 4) smrFoeShove(M, F, O, c, 'land');
  }
  if (O.st === 'attack' && S.hvAt !== O.mvAt) {
    const mv = moveOf(O), big = mv && !mv.super && mv.hits && mv.hits.find(h => (h.big || 0) >= 1);
    if (big && O.mf >= big.f && O.mf <= big.f + (big.n || 3) && O.y >= -60) {
      S.hvAt = O.mvAt;
      const c = smrCrest(S, clamp(O.x, -smrLim(), smrLim()), clamp(O.x + O.face * 120, -smrLim(), smrLim()));
      if (S.h[c] >= 4) smrFoeShove(M, F, O, c, 'heavy');
    }
  }
  for (const P of M.projectiles) {
    if (P.dead || P.owner !== O.slot || P.hold) continue;
    const def = PROJ[P.type];
    if (def.solid || def.noReflect || def.noClash || !P.vx) continue;
    const b = projBox(P), dir = smrSide(P.vx, P.face), c = smrCol(clamp(P.x, -smrLim(), smrLim()), dir);
    if (S.h[c] < 20 || b[1] + b[3] < -S.h[c] * SMR_U) continue;
    killProj(M, P, 'smrDune');
    smrShove(S, c, dir, 8);
    emit(M, 'smrEat', F, { px: P.x, py: P.y, dir });
  }
}
function smrFoeShove(M, F, O, c, why) {
  const S = F.smrS, dir = smrSide(smrColX(c) - O.x, smrSide(F.x - O.x, -O.face));
  const d = why === 'land' ? smrSide(F.x - O.x, dir) : dir;
  const n = smrShove(S, c, d, 14);
  emit(M, 'smrFoeShove', F, { px: smrColX(c), dir: d, n, why });
}
// o que o chão faz com quem pisa: o rival anda pesado e o dash dele encurta; Samra só sente a própria avalanche
function smrGroundFeel(F, O) {
  const S = F.smrS;
  if (S.pushT > 0) { S.pushT--; F.x = clamp(F.x + S.pushD * 5, -smrLim(), smrLim()); }
  if (O.y < -2) return;
  const n = S.h[smrCol(O.x, O.face)];
  if (n < 10) return;
  const k = n >= 20 ? 0.74 : 0.86;
  if (O.moveK > k || O.moveT < 2) { O.moveK = Math.min(O.moveT > 0 ? O.moveK : 1, k); O.moveT = 3; }
  if (n >= 20 && (O.st === 'dash' || O.st === 'backdash')) O.x = clamp(O.x - O.vx * DT * 0.25, -smrLim(), smrLim());
}

function smrEnsure(M, F, O) {
  if (F.smrRound !== M.round || !F.smrS) { F.smrRound = M.round; F.smrS = smrFresh(); }
  if (M.cine) return;
  for (const P of M.projectiles) if (!P.dead && P.type === 'smrMestre') return;
  const P = spawnProjectile(M, F, O, 'smrMestre', {});
  // do lado do rival e na frente da fila: não aparece nas contas de projéteis de ninguém
  P.owner = 1 - F.slot; P.x = SMR_OFF; P.y = SMR_FAR; P.vx = 0; P.vy = 0;
  M.projectiles.splice(M.projectiles.indexOf(P), 1);
  M.projectiles.unshift(P);
}

// ---------- ajudas dos combos (iguais nos dois slots: tudo pela posição do quadro anterior) ----------
const SMR_STAMP = 28; // medidas que a pisada joga na crista
const SMR_BOX = [0, -170, 170, 170], SMR_BOX_LOW = [0, -80, 180, 80], SMR_BOX_FIN = [-10, -190, 210, 190];
// juntas que acertam
const SMR_ARM_F = ['sh', 'eF', 'hF'], SMR_ARM_B = ['sh', 'eB', 'hB'];
const SMR_LEG_F = ['hip', 'kF', 'fF'], SMR_LEG_B = ['hip', 'kB', 'fB'], SMR_SHIN = ['kF', 'fF'], SMR_KNEES = ['hip', 'kF'];
const SMR_TORSO = ['hip', 'chest', 'sh', 'eF'];
const SMR_HELD_ST = new Set(['hitstun', 'juggle']);
// leva Samra a um ponto exato neste quadro (a gravidade do passo é descontada)
function smrGoTo(F, tx, ty) {
  const lim = smrLim(), x = clamp(tx, -lim, lim), y = Math.min(0, ty);
  F.vx = (x - F.x) / DT;
  F.vy = (y - F.y) / DT - statsOf(F).gravity * F.grav * DT;
}
// segura o rival num ponto do ar, com a gravidade descontada pela ordem do passo
function smrHoldAt(O, x, y, k, anim) {
  const Q = smrFoe(O);
  if (O.st === 'hitstun') { setState(O, 'juggle'); O.stunT = 12; }
  O.x = lerp(Q.x, clamp(x, -smrLim(), smrLim()), k);
  O.y = Math.min(-2, lerp(Q.y, y, k));
  O.vx = 0; O.grav = 1; O.noPush = 1;
  O.vy = O.slot === 1 ? -statsOf(O).gravity * (O.st === 'juggle' ? 0.92 + O.juggle * 0.045 : 1) * DT : 0;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
}
const smrCanHold = (F, O) => (F.hitMask & 1) && SMR_HELD_ST.has(O.st) && O.hp > 0 && F.connected && F.confirmed;
// segura o rival onde ele está, do quadro f0 ao f1
function smrPin(M, F, O, f, f0, f1, anim) {
  if (f < f0 || f > f1 || !smrCanHold(F, O)) return false;
  const Q = smrFoe(O);
  if (Q.y < -2) { smrHoldAt(O, Q.x, Q.y, 0.4, 'airHit'); return true; }
  O.x = Q.x; O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
  if (anim && O.anim !== anim) playAnim(O, anim);
  if (f === f1) O.noPush = 0;
  return true;
}
function smrCarryAhead(F, O, gap, k) {
  O.x = lerp(smrFoe(O).x, clamp(F.x + F.face * gap, -smrLim(), smrLim()), k);
  O.vx = 0; O.noPush = 1; O.stunT = Math.max(O.stunT, O.sf + 8);
}
// passa por cima (ou por trás, com peak 0) do rival, de f0 a f1, até `gap` do outro lado; na chegada vira para ele
function smrVault(M, F, O, f, f0, f1, gap, peak) {
  if (f < f0 || f > f1) return;
  if (f === f0 || F.smrVf !== f - 1) {
    F.smrVx0 = F.x;
    const Q = smrFoe(O);
    F.smrVtx = clamp(Q.x + smrSide(Q.x - F.x, F.face) * gap, -smrLim(), smrLim());
    emit(M, 'mvfx', F, { name: 'smrVaultFx', o: { x0: F.x, x1: F.smrVtx, peak }, mv: F.mv });
  }
  F.smrVf = f;
  const u = (f - f0 + 1) / (f1 - f0 + 1);
  smrGoTo(F, lerp(F.smrVx0, F.smrVtx, Ease.sine(u)), -peak * 4 * u * (1 - u));
  if (f === f1) F.face = smrSide(smrFoe(O).x - F.x, -F.face);
}

MOVES.samra = {};
