// Rōnin da Lâmina Guiada: aparelho físico (só apresentação; a simulação nunca lê nada daqui).
//  - BAINHA FLUTUANTE: laca preta com boca e ponteira de latão. A posição segue o ombro de trás com 3 quadros de atraso e
//    uma mola (VecSpring) por cima; o ÂNGULO é o Ímpeto: em Silêncio repousa em diagonal (a boca junto ao ombro da frente,
//    balançando em pêndulo lento fora de fase com a respiração); com Ímpeto ≥ 0,2 gira devagar até a boca (e o cabo,
//    quando a lâmina está dentro) apontar para onde a lâmina quer ir. Golpe de bainha (sw > 0,01): a mola desliga e ela
//    fica presa em swBase/swTip, para a caixa e o desenho coincidirem.
//  - LÂMINA GUIADA: sai da bainha e vai para o lugar da pose (T.butt/T.tip) com inércia; nos quadros ativos de um corte
//    fica exatamente na pose das hitboxes. Fora: volta para dentro da bainha. Voando (Saque), o projétil desenha.
//  - BRAÇO DA FRENTE: com a lâmina fora da bainha, a mão sai da manga em mudra e os dois dedos apontam para a tsuba (o
//    braço desenhado não é a âncora da pose, que só posiciona a lâmina). Sem lâmina, as mãos ficam nas mangas.
//  - SAGEO: PhysRope de 10 nós, seda cor de ferrugem com borla, pendendo da boca da bainha (física normal: não aponta rumo).
//  - CABELEIRA: 6 PhysRope de 6 nós, grossas e pesadas, presas na nuca; arrastam atrás nos saques e caem no rosto no Freio.
//  - FIO DA MENTE: linha fina dos dedos até a tsuba, com o ponto do meio numa mola para curvar nas viradas.
'use strict';

const RLN_HAIR_N = 6, RLN_HAIR_ROPES = 6, RLN_HAIR_LEN = 96, RLN_SAGEO_N = 10, RLN_SAGEO_LEN = 74, RLN_TSUKA = 46, RLN_SAYA_LAG = 3;
const RLN_INK = '#0a0b0d', RLN_BRASS_RGB = '184,146,90', RLN_STEEL_RGB = '228,238,248', RLN_LIGHT = 'rgba(214,228,242,0.6)';
// golpes em que as mãos ficam nas mangas mesmo com a lâmina fora (Órbita: ele espera embaixo, de mãos nas mangas)
const RLN_SLEEVED = new Set(['KCU']);
// golpes em que a lâmina só aparece perto dos acertos (Três Fios: "a lâmina aparece dois quadros a cada corte")
const RLN_FLASH = new Set(['LC']);

// o oponente (na luta, G.M; na vitrine, view.foe); null fora disso
function rlnFoeOf(view, F) {
  if (view && view.foe) return view.foe;
  const M = typeof G !== 'undefined' && G ? G.M : null;
  if (!M || !M.fighters || !F || F.slot === undefined) return null;
  const O = M.fighters[1 - F.slot];
  return O && O !== F ? O : null;
}
const rlnSimM = () => (typeof G !== 'undefined' && G && G.M ? G.M : null);
// o projétil da lâmina voando (deste lutador), se houver
function rlnVooOf(F) {
  const M = rlnSimM();
  if (!M || !M.projectiles || F.slot === undefined || M.fighters[F.slot] !== F) return null;
  return M.projectiles.find(P => P.type === 'rlnVoo' && P.owner === F.slot && !P.dead) || null;
}
const rlnFin = p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]);
// no supremo a lâmina está longe (cruzando o rival e voltando) entre a abertura e o clique; o desenho dela é da cena
// (fx/ronin-cine.js) e os dedos regem de longe, apontando o rival
const RLN_X_AWAY = [26, 220];
function rlnCineAway(F) {
  const M = rlnSimM();
  if (!M || !M.cine || M.cine.id !== 'rlnX' || F.st !== 'cine' || M.fighters[M.cine.a] !== F) return null;
  const f = M.cine.f;
  if (f < RLN_X_AWAY[0] || f >= RLN_X_AWAY[1]) return null;
  const D = M.fighters[1 - M.cine.a];
  return { f, x: D.x, y: D.y - 110 };
}
const rlnLerpP = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// referencial do tronco: u (do quadril ao pescoço), n (para a frente do rosto)
function rlnFrame(S) {
  const f = Math.sign(S.face) || 1;
  let ux = S.neck[0] - S.hip[0], uy = S.neck[1] - S.hip[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  return { f, fa: Math.max(0.35, Math.abs(S.face)), ux, uy, nx: -uy * f, ny: ux * f, T: d };
}
// o Ímpeto em tela (x vira para o lado do rival)
function rlnImpScreen(F, view) {
  const I = F.rlnI || { x: 0, y: 0 }, O = rlnFoeOf(view, F), d = O ? (Math.sign(O.x - F.x) || F.face || 1) : (F.face || 1);
  return { x: I.x * d, y: I.y, m: Math.hypot(I.x, I.y) };
}

function rlnAttach(view) {
  const ex = {
    F: null, S: null, t: 0, live: true, hurt: 0, jolt: 0, heat: 0, flow: 0, brake: 0, silence: 1,
    hist: [], sayaSpring: new VecSpring(2, 2.2, 0.32), sayaAng: null, sayaC: [0, 0], sayaD: [0.7, -0.7], sayaBound: 0,
    blade: null, bladeOn: 0, bladeAlpha: 0, armW: 0, armHand: null, armElbow: null, tsuba: null, thread: new VecSpring(2, 5.5, 0.45), threadMid: null,
    hair: [], sageo: new PhysRope(RLN_SAGEO_N, RLN_SAGEO_LEN, { grav: 1400, damp: 0.975, floor: 0 }), trail: [], clothResets: 0, impS: { x: 0, y: 0, m: 0 },
    hSw: new VecSpring(1, 1.5, 0.2), foeP: null, haoriDrive: 0,
  };
  for (let i = 0; i < RLN_HAIR_ROPES; i++) ex.hair.push(new PhysRope(RLN_HAIR_N, RLN_HAIR_LEN * (0.82 + 0.06 * (i % 3)), { grav: 1700, damp: 0.955, floor: 0 }));
  ex.step = (F, T, S, live) => {
    ex.F = F; ex.S = S; ex.T = T; ex.live = live;
    if (live) { ex.t++; ex.jolt *= 0.88; }
    ex.heat += (clamp(S.P[PX.glow], 0, 1) - ex.heat) * 0.2;
    const imp = rlnImpScreen(F, view);
    ex.impS.x += (imp.x - ex.impS.x) * 0.25; ex.impS.y += (imp.y - ex.impS.y) * 0.25; ex.impS.m = Math.hypot(ex.impS.x, ex.impS.y);
    const att = F.st === 'attack';
    ex.flow += ((att && F.rlnFluxo ? 1 : 0) - ex.flow) * 0.3;
    ex.brake += ((att && F.rlnFreio ? 1 : 0) - ex.brake) * 0.3;
    ex.silence += ((imp.m < 0.2 ? 1 : 0) - ex.silence) * 0.15;
    rlnStepSaya(view, ex, F, T, S, live);
    rlnStepBlade(view, ex, F, T, S, live);
    rlnStepArm(view, ex, F, S, live);
    rlnStepHair(ex, F, S, live);
    rlnStepSageo(ex, F, S, live);
    rlnStepThread(ex, S, live);
    rlnStepHaoriSway(view, ex, F, S, live);
    // o haori é seda pesada: nunca sobe por cima dos ombros (o estalo do golpe não vira capuz)
    // o haori de trás troca a colisão do motor (que o empurrava para fora do tronco curto pelo alto e o amassava num anel
    // vazado) por um plano das costas: o pano só não passa para a frente do corpo
    for (const cl of view.cloths || []) if (cl.cfg.rln === 'haori' && cl.collide !== rlnHaoriCollide) cl.collide = rlnHaoriCollide;
    if (live) for (const cl of view.cloths || []) if (cl.ready && cl.cfg.rln === 'haori') rlnHaoriKeep(cl, S);
    // as pontas da faixa são pano leve, mas caem com ele no pulo (sem isso o vento da subida as deixa em pé, como varetas)
    if (live) for (const cl of view.cloths || []) if (cl.ready && (cl.cfg.rln === 'bandA' || cl.cfg.rln === 'bandB')) { rlnBandFall(cl, F); rlnBandKeep(cl, S); }
    // rede de segurança: pano que perdeu a forma (não finito ou longe demais) volta ao lugar
    for (const cl of view.cloths || []) if (cl.ready && !rlnClothSane(cl)) { cl.ready = false; ex.clothResets++; }
  };
  ex.hit = (e, dmg) => {
    const m = 240 + Math.min(dmg, 140) * 6, d = e.dir || 1, S = ex.S;
    if (S) for (const r of ex.hair) r.kick(S.head[0], S.head[1], d * m, -m * 0.5, 160);
    if (S) ex.sageo.kick(ex.sayaC[0], ex.sayaC[1], d * m * 0.6, -m * 0.3, 120);
    ex.sayaSpring.kick(0, d * m * 0.5); ex.sayaSpring.kick(1, -m * 0.2);
    for (const cl of view.cloths || []) if (cl.ready) clothGust(cl, d * m * 0.8, -m * 0.3);
    ex.jolt = Math.min(1.4, ex.jolt + 0.4 + dmg / 90);
  };
  ex.recoil = () => { ex.sayaSpring.kick(1, -60); };
  ex.land = v => {
    const S = ex.S;
    if (!S) return;
    for (const r of ex.hair) r.kick(S.head[0], S.head[1], 0, v * 0.3, 160);
    ex.sayaSpring.kick(1, v * 0.18);
  };
  // saque: o cabelo arrasta para trás; freio: cai no rosto
  ex.flick = (k, fwd) => {
    const S = ex.S;
    if (!S) return;
    const f = Math.sign(S.face) || 1, v = 520 * k;
    for (const r of ex.hair) r.kick(S.head[0], S.head[1], f * (fwd ? v : -v), fwd ? v * 0.2 : -v * 0.1, 180);
  };
  return ex;
}

// ---------- bainha ----------
function rlnSayaRest(F, f, t) {
  // diagonal em repouso: a boca para cima e para a frente; o pêndulo lento fora de fase com a respiração
  const sw = Math.sin(t * 0.021 + 1.9) * 0.07;
  const a = Math.atan2(-0.78, f * 0.62) + sw * f;
  return [Math.cos(a), Math.sin(a)];
}
function rlnStepSaya(view, ex, F, T, S, live) {
  const s = S.R.s, fr = rlnFrame(S), f = fr.f;
  // o ombro de trás, 3 quadros atrás
  const shB = [S.sh[0] - fr.nx * 10 * s, S.sh[1] - fr.ny * 10 * s];
  if (live) { ex.hist.unshift(shB); if (ex.hist.length > RLN_SAYA_LAG + 1) ex.hist.length = RLN_SAYA_LAG + 1; }
  const anchor = ex.hist[Math.min(ex.hist.length - 1, RLN_SAYA_LAG)] || shB;
  if (live) ex.sayaSpring.step(DT);
  // presa à mão (golpe de bainha): a caixa e o desenho coincidem
  if (S.swBase && S.swTip && S.P[PX.sw] > 0.01) {
    const dx = S.swTip[0] - S.swBase[0], dy = S.swTip[1] - S.swBase[1], L = Math.hypot(dx, dy) || 1;
    ex.sayaBound = 1;
    ex.sayaD = [-dx / L, -dy / L];                   // a boca fica na mão (swBase); a bainha vai para swTip
    ex.sayaC = [S.swBase[0] + dx / 2, S.swBase[1] + dy / 2];
    ex.sayaMouth = S.swBase.slice(); ex.sayaEnd = S.swTip.slice();
    ex.sayaAng = Math.atan2(ex.sayaD[1], ex.sayaD[0]);
    return;
  }
  ex.sayaBound = 0;
  // o ângulo: em Silêncio, a diagonal; com Ímpeto, gira devagar até a boca apontar o rumo
  const rest = rlnSayaRest(F, f, ex.t), imp = ex.impS;
  let want = Math.atan2(rest[1], rest[0]);
  if (imp.m >= 0.2) want = Math.atan2(imp.y, imp.x);
  if (ex.sayaAng === null || !Number.isFinite(ex.sayaAng)) ex.sayaAng = want;
  if (live) {
    const da = Math.atan2(Math.sin(want - ex.sayaAng), Math.cos(want - ex.sayaAng));
    ex.sayaAng += da * (imp.m >= 0.2 ? 0.07 : 0.05) + (F.anim === 'fid.rlnPolegar' ? 0 : 0);
  }
  ex.sayaD = [Math.cos(ex.sayaAng), Math.sin(ex.sayaAng)];
  // fica atrás e acima do ombro de trás, um pouco solta; sobe no supremo. Quando aponta para a frente ou para cima, o
  // pivô recua (a agulha gira atrás dele: a boca chega no máximo ao ombro, nunca cruza o rosto)
  // apontando, o pivô recua no sentido contrário ao rumo: a boca fica junto do ombro e o corpo da bainha vai para trás
  // (para cima, ela fica de pé nas costas; para a frente, deitada atrás do ombro), nunca cruzando o rosto
  if (live) ex.pointW = (ex.pointW || 0) + ((imp.m >= 0.2 ? 1 : 0) - (ex.pointW || 0)) * 0.1;
  const pw = ex.pointW || 0, lift = F.st === 'cine' ? 26 * s : 0, d = ex.sayaD;
  const c = [anchor[0] - f * 26 * s * (1 - pw) - (d[0] * 44 + f * 8) * s * pw + ex.sayaSpring.x[0], anchor[1] - 6 * s - d[1] * 36 * s * pw + 10 * s * pw - lift + ex.sayaSpring.x[1]];
  ex.sayaC = rlnFin(c) ? c : shB.slice();
  const L = RLN_SAYA * s;
  ex.sayaMouth = [ex.sayaC[0] + ex.sayaD[0] * L / 2, ex.sayaC[1] + ex.sayaD[1] * L / 2];
  ex.sayaEnd = [ex.sayaC[0] - ex.sayaD[0] * L / 2, ex.sayaC[1] - ex.sayaD[1] * L / 2];
}

// ---------- lâmina ----------
// os quadros ativos de um corte de lâmina (a lâmina fica exatamente na pose das hitboxes)
function rlnBladeActive(F) {
  if (F.st !== 'attack' || !F.mv || typeof moveOf !== 'function') return false;
  const mv = moveOf(F);
  return !!mv && mv.hits.some(h => h.rlnArc !== undefined && F.mf >= h.f && F.mf < h.f + h.n);
}
// a força da lâmina nos golpes de relance (Três Fios): só perto dos acertos
function rlnFlashAlpha(F) {
  if (F.st !== 'attack' || !RLN_FLASH.has(F.mv) || typeof moveOf !== 'function') return 1;
  const mv = moveOf(F);
  let a = 0.12;
  for (const h of mv.hits) { const d = F.mf < h.f ? h.f - F.mf : F.mf - (h.f + h.n - 1); if (d <= 0) return 1; if (d <= 2) a = Math.max(a, 1 - d * 0.35); }
  return a;
}
function rlnStepBlade(view, ex, F, T, S, live) {
  const s = S.R.s, sh = view.shakeX || 0;
  // onde a lâmina fica embainhada: o cabo para fora da boca, a lâmina dentro
  const d = ex.sayaD, m = ex.sayaMouth || S.sh;
  const sheathB = [m[0] + d[0] * RLN_TSUKA * s, m[1] + d[1] * RLN_TSUKA * s];
  const sheathT = [sheathB[0] - d[0] * RLN_LEN * s, sheathB[1] - d[1] * RLN_LEN * s];
  const flying = rlnVooOf(F) || (F.rlnFora > 0) || rlnCineAway(F);
  let tb = sheathB, tt = sheathT, out = false;
  if (T.tip && T.butt && !flying && rlnFin(T.tip) && rlnFin(T.butt)) { tb = [T.butt[0] + sh, T.butt[1]]; tt = [T.tip[0] + sh, T.tip[1]]; out = true; }
  if (!ex.blade || !rlnFin(ex.blade.b) || !rlnFin(ex.blade.t)) ex.blade = { b: tb.slice(), t: tt.slice() };
  // já guardada, ela anda com a bainha (sem atraso): só a volta de longe tem inércia
  const exact = (out && rlnBladeActive(F)) || (!out && (ex.sayaBound || ex.inSheath));
  if (exact) { ex.blade.b = tb.slice(); ex.blade.t = tt.slice(); }
  else if (live) {
    const k = out ? 0.5 : 0.34;
    ex.blade.b = rlnLerpP(ex.blade.b, tb, k); ex.blade.t = rlnLerpP(ex.blade.t, tt, k);
    // o comprimento da lâmina nunca muda (a mola puxa as pontas, a lâmina é aço)
    const bx = ex.blade.t[0] - ex.blade.b[0], by = ex.blade.t[1] - ex.blade.b[1], L = Math.hypot(bx, by) || 1, want = RLN_LEN * s;
    ex.blade.t = [ex.blade.b[0] + bx / L * want, ex.blade.b[1] + by / L * want];
  }
  // a lâmina nunca atravessa o chão (no chão, as pontas sobem)
  const low = Math.max(ex.blade.b[1], ex.blade.t[1]);
  if (low > -3) { ex.blade.b[1] -= low + 3; ex.blade.t[1] -= low + 3; }
  const away = Math.hypot(ex.blade.b[0] - sheathB[0], ex.blade.b[1] - sheathB[1]);
  if (live || !out) ex.inSheath = !out && !flying && (ex.inSheath || away < 8);
  ex.bladeOn = flying ? 0 : (out || (!ex.inSheath && away > 10) ? 1 : 0);
  const a = ex.bladeOn ? rlnFlashAlpha(F) : 0;
  ex.bladeAlpha += (a - ex.bladeAlpha) * (a > ex.bladeAlpha ? 0.7 : 0.35);
  ex.flying = !!flying;
  // os rastros da lâmina: a ponta e o meio dos últimos quadros (o desenho é do draw-ronin-extra.js)
  if (live) {
    const mid = rlnLerpP(ex.blade.b, ex.blade.t, 0.45);
    ex.trail.unshift({ t: ex.blade.t.slice(), m: mid, on: ex.bladeOn * ex.bladeAlpha, flow: ex.flow, brake: ex.brake, cut: exact ? 1 : 0 });
    if (ex.trail.length > 9) ex.trail.length = 9;
  }
  // as pontas da arma para os rastros largos e o sangue da lâmina (S.butt/S.tip saem da lâmina guiada)
  // (o rastro da lâmina é só o nosso, draw-ronin-extra.js: o rastro largo do motor faria painéis quando a lâmina salta
  // de uma pose para outra; S.tip/S.butt ficam vazios)
  S.butt = null; S.tip = null;
  // a tsuba: o fim do cabo
  const bx = ex.blade.t[0] - ex.blade.b[0], by = ex.blade.t[1] - ex.blade.b[1], L = Math.hypot(bx, by) || 1;
  ex.tsuba = [ex.blade.b[0] + bx / L * RLN_TSUKA * s, ex.blade.b[1] + by / L * RLN_TSUKA * s];
}

// ---------- braço da frente: os dois dedos apontam para a tsuba ----------
function rlnStepArm(view, ex, F, S, live) {
  const R = S.R, voo = ex.flying ? rlnVooOf(F) : null, away = ex.flying ? rlnCineAway(F) : null;
  let target = null;
  if (voo) target = [voo.x, voo.y];
  else if (away && away.f < 172) target = [away.x, away.y];
  else if (ex.bladeOn && ex.bladeAlpha > 0.2 && !(F.st === 'attack' && RLN_SLEEVED.has(F.mv))) target = ex.tsuba;
  const w = target ? 1 : 0;
  if (live || ex.armW === 0) ex.armW += (w - ex.armW) * (w ? 0.45 : 0.2);
  if (target) ex.armTarget = target.slice();
  if (ex.armW < 0.02 || !ex.armTarget) return;
  const sh = S.sh, dx = ex.armTarget[0] - sh[0], dy = ex.armTarget[1] - sh[1], d = Math.hypot(dx, dy) || 1;
  const reach = (R.ua + R.fa) * 0.94, r = Math.min(reach, d), hx = sh[0] + dx / d * r, hy = sh[1] + dy / d * r;
  const k = ik(sh[0], sh[1], hx, hy, R.ua, R.fa, 1);
  const f = Math.sign(S.face) || 1;
  // cotovelo para baixo (o braço sai da manga como quem aponta)
  let ex2 = k[0], ey2 = k[1];
  if ((ey2 - (sh[1] + hy) / 2) < 0) { const mx = (sh[0] + hx) / 2, my = (sh[1] + hy) / 2; ex2 = 2 * mx - ex2; ey2 = 2 * my - ey2; }
  void f;
  const W = ex.armW;
  S.eF = rlnLerpP(S.eF, [ex2, ey2], W); S.hF = rlnLerpP(S.hF, [hx, hy], W);
  ex.pointDir = [dx / d, dy / d];
}

// ---------- cabeleira ----------
function rlnScalp(S, i) {
  const f = Math.sign(S.face) || 1, hr = S.R.hr;
  let ux = S.head[0] - S.neck[0], uy = S.head[1] - S.neck[1];
  const d = Math.hypot(ux, uy) || 1; ux /= d; uy /= d;
  const nx = -uy * f, ny = ux * f, k = i / (RLN_HAIR_ROPES - 1);
  // da coroa até a nuca, pela parte de trás da cabeça
  const a = lerp(0.35, -1.25, k);
  return [S.head[0] + ux * Math.cos(a) * hr * 0.92 * (1 - 0.0) - nx * Math.abs(Math.sin(a)) * hr * 0.75 + ux * hr * 0.1, S.head[1] + uy * Math.cos(a) * hr * 0.92 - ny * Math.abs(Math.sin(a)) * hr * 0.75 + uy * hr * 0.1];
}
function rlnStepHair(ex, F, S, live) {
  const f = Math.sign(S.face) || 1;
  // no Freio a cabeleira cai no rosto; nos saques arrasta atrás
  if (live && ex.brake > 0.5 && ex.t % 4 === 0) ex.flick(0.5, true);
  for (let i = 0; i < ex.hair.length; i++) {
    const r = ex.hair[i], root = rlnScalp(S, i);
    if (!rlnFin(root)) continue;
    r.grav = rlnRopeGrav(F, 1700);
    rlnRopeFollow(r, root, S.R.s);
    r.step(root, null, live);
    rlnRopeSane(r, root);
    if (!live) continue;
    // o cabelo grosso tem corpo: perto da raiz ele desce rente às costas; no supremo, as mechas se erguem como na água
    const P = r.pts, sp = Math.hypot(F.vx || 0, F.vy || 0), away = rlnCineAway(F), float = away && away.f >= 30 && away.f < 170 ? 1 : 0;
    if (float) {
      for (let k = 1; k < P.length; k++) {
        const u = k / (P.length - 1), w = Math.sin(ex.t * 0.05 + i * 0.9 + k * 0.6) * 14 * u;
        const spread = (i - (RLN_HAIR_ROPES - 1) / 2) * 0.32, a = -Math.PI / 2 - f * (0.7 + spread) - w * 0.01;
        const tx = root[0] + Math.cos(a) * k * 15 * S.R.s + w, ty = root[1] + Math.sin(a) * k * 9 * S.R.s + u * u * 26 * S.R.s;
        P[k][0] += (tx - P[k][0]) * 0.08; P[k][1] += (Math.min(-2, ty) - P[k][1]) * 0.08;
      }
      continue;
    }
    // subindo no pulo: a cabeleira arrasta para baixo e para trás (nunca fica em pé acima da cabeça)
    const rise = F.y < -2 && F.st !== 'cine' ? clamp(-(F.vy || 0) / 1100, 0, 1) : 0;
    for (let k = 1; k < P.length; k++) {
      const stiff = 0.16 * Math.pow(1 - k / (P.length - 1), 1.4) * (1 + rise * 0.8) + rise * 0.05;
      const tx = root[0] - f * (6 + k * (5 + rise * 3)) * S.R.s - (F.vx || 0) * 0.012 * k, ty = root[1] + k * (14 + rise * 4) * S.R.s;
      P[k][0] += (tx - P[k][0]) * stiff; P[k][1] += (Math.min(-2, ty) - P[k][1]) * stiff;
      if (sp > 300) P[k][0] -= Math.sign(F.vx) * Math.min(4, sp * 0.004) * (k / P.length);
      // subindo, cada nó fica abaixo do anterior (o cabelo pesado é puxado para baixo; nada de pilar acima da cabeça)
      if (rise > 0) { const lo = P[k - 1][1] - 3 * S.R.s; if (P[k][1] < lo) { P[k][1] = lo; if (r.old[k][1] < lo) r.old[k][1] = lo; } }
    }
    for (const p of P) if (!rlnFin(p)) { r.ready = false; break; }
  }
}

// ---------- cordas que acompanham a âncora ----------
// quando a amarração salta (o Rōnin troca de lado no roteiro, a bainha volta de longe), a corda inteira vai junto com
// ela, sem esticar até o lugar antigo; depois do passo, uma corda medindo mais de 1,5 vez o comprimento recomeça pendurada
const RLN_ROPE_JUMP = 40;
function rlnRopeFollow(r, a, s) {
  if (!r.ready || !rlnFin(a)) return;
  const P = r.pts, O = r.old, dx = a[0] - P[0][0], dy = a[1] - P[0][1];
  if (Math.hypot(dx, dy) <= RLN_ROPE_JUMP * s) return;
  for (let i = 0; i < r.n; i++) { P[i][0] += dx; P[i][1] += dy; O[i][0] += dx; O[i][1] += dy; }
}
function rlnRopeLen(r) {
  let L = 0;
  for (let i = 1; i < r.n; i++) L += Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]);
  return L;
}
function rlnRopeSane(r, a) {
  for (const p of r.pts) if (!rlnFin(p)) { r.ready = false; return; }
  if (rlnRopeLen(r) > r.seg * (r.n - 1) * 1.5) r.reset(a[0], Math.min(-2, a[1]));
}
// no ar, a corda cai junto com o corpo e ainda pesa um pouco em relação a ele (a gravidade do lutador é o dobro da dela:
// sem isso ela flutua acima da cabeça na subida)
const rlnRopeGrav = (F, base) => (F && F.y < -2 && F.st !== 'cine' ? RLN_DEF.stats.gravity + base * 0.5 : base);

// ---------- sageo e fio ----------
function rlnStepSageo(ex, F, S, live) {
  const m = ex.sayaMouth, d = ex.sayaD, s = S.R.s;
  if (!rlnFin(m)) return;
  const tie = [m[0] - d[0] * 18 * s, m[1] - d[1] * 18 * s];
  ex.sageo.grav = rlnRopeGrav(F, 1400);
  rlnRopeFollow(ex.sageo, tie, s);
  ex.sageo.step(tie, null, live);
  rlnRopeSane(ex.sageo, tie);
}
function rlnStepThread(ex, S, live) {
  if (!ex.armTarget || ex.armW < 0.05) { ex.threadMid = null; return; }
  const a = S.hF, b = ex.flying ? ex.armTarget : ex.tsuba;
  if (!rlnFin(a) || !rlnFin(b)) return;
  const mid = rlnLerpP(a, b, 0.5);
  if (!ex.threadMid) ex.threadMid = mid.slice();
  if (live) {
    // o ponto do meio fica para trás nas viradas e volta numa mola
    ex.thread.kick(0, (mid[0] - ex.threadMid[0]) * -8); ex.thread.kick(1, (mid[1] - ex.threadMid[1]) * -8);
    ex.thread.step(DT);
    ex.threadMid = mid;
  }
  ex.threadBow = [mid[0] + clamp(ex.thread.x[0], -40, 40), mid[1] + clamp(ex.thread.x[1], -40, 40) + 6];
}
// o haori no Cordão (KCB): o corpo quase não anda (o laço é que trabalha), e o pano ficava pendurado reto. Agora cada
// tempo do combo dá um tranco no pano: o coice joga a aba para fora, o rival que passa por cima do ombro arrasta o pano
// atrás dele (a velocidade do rival na tela), a virada do corpo o chicoteia e os dois cortes o abrem. A aba da frente
// balança numa mola (ex.hSw) com os mesmos trancos. Só apresentação.
const RLN_HAORI_KCB = [[3, -1, 520], [5, 1, 360], [18, 1, 760], [20, -1, 420], [24, 1, 520], [30, 1, 900]];
function rlnStepHaoriSway(view, ex, F, S, live) {
  const O = rlnFoeOf(view, F), op = O && Number.isFinite(O.x) && Number.isFinite(O.y) ? [O.x, O.y] : null;
  if (live) {
    const b = Math.sign(S.face) || 1, f = F.mf | 0, kcb = F.st === 'attack' && F.mv === 'KCB';
    let gx = 0, gy = 0;
    if (kcb) {
      for (const [fk, side, m] of RLN_HAORI_KCB) if (f === fk && ex.haoriDrive !== fk) { ex.haoriDrive = fk; gx += side * b * m; gy -= m * 0.15; ex.hSw.kick(0, -side * b * m * 0.09); }
      // o laço: o pano vai atrás do rival que passa por cima do ombro
      if (f >= 8 && f <= 17 && op && ex.foeP) {
        const vx = clamp((op[0] - ex.foeP[0]) / DT, -1600, 1600), vy = clamp((op[1] - ex.foeP[1]) / DT, -1600, 1600);
        gx += vx * 0.34; gy += Math.max(0, vy) * 0.1;
        ex.hSw.kick(0, -vx * 0.02);
      }
      // segurando o laço e virando: o pano não para (um vaivém para trás, fora de fase com a respiração)
      if (f >= 8 && f <= 27) { const w = Math.sin(ex.t * 0.55); gx -= b * (140 + 160 * w); ex.hSw.kick(0, b * 26 * w); }
    } else ex.haoriDrive = 0;
    if (gx || gy) for (const cl of view.cloths || []) if (cl.ready && cl.cfg.rln === 'haori') clothGust(cl, gx, gy);
    ex.hSw.step(DT);
    ex.hSw.x[0] = clamp(ex.hSw.x[0], -18, 18);
  }
  ex.foeP = op;
}
function rlnHaoriCollide(S, f) {
  const ax = S.hip[0], ay = S.hip[1], dx = S.neck[0] - ax, dy = S.neck[1] - ay, L2 = dx * dx + dy * dy || 1;
  const plane = this.R.tw * 0.45 * this.k, n = this.cols * this.rows;
  for (let i = this.cols; i < n; i++) {
    if (this.y[i] > CLOTH_FLOOR) { this.y[i] = CLOTH_FLOOR; this.x[i] = lerp(this.x[i], this.px[i], 0.4); }
    const u = clamp(((this.x[i] - ax) * dx + (this.y[i] - ay) * dy) / L2, 0, 1);
    const qx = ax + dx * u, side = (this.x[i] - qx) * f;
    if (side > -plane) this.x[i] = qx - f * plane;
  }
}
// cada fileira do haori fica abaixo da linha dos ombros (um pouco mais baixa a cada fileira); a velocidade some ali
// e cada fileira pende abaixo da de cima (seda pesada não dobra para cima: sem isso um sopro forte a deixava amassada em
// zigue-zague, um anel vazado atrás do quadril). Idempotente: roda no passo e de novo no desenho, depois do passo do pano
function rlnHaoriKeep(cl, S) {
  const top = Math.min(S.neck[1], S.sh[1]), drop = cl.segH * cl.k * 0.5;
  for (let r = 1; r < cl.rows; r++) {
    const floor = top + r * 6 * S.R.s;
    for (let c = 0; c < cl.cols; c++) {
      const i = cl.idx(c, r), lo = Math.max(floor, cl.y[cl.idx(c, r - 1)] + drop);
      if (cl.y[i] < lo) { cl.y[i] = lo; if (cl.py[i] < lo) cl.py[i] = lo; }
    }
  }
}
// no ar, a gravidade que falta (a do corpo menos a do pano) e o vento de subida que o pano recebe do motor
function rlnBandFall(cl, F) {
  if (!(F.y < -2) || F.st === 'cine') return;
  // o motor tira 1/4 da aceleração do corpo (o chicote) e sopra para cima na subida; aqui isso volta, e o pano sente,
  // em relação ao corpo, o mesmo peso que tem no chão
  const G = RLN_DEF.stats.gravity, up = Math.max(0, -(F.vy || 0)) * 0.6;
  for (let r = 1; r < cl.rows; r++) {
    const k = r / (cl.rows - 1), dy = (G * (1 + 0.25 * k) + up * k) * DT * DT;
    for (let c = 0; c < cl.cols; c++) cl.y[cl.idx(c, r)] += dy;
  }
}
// a faixa nunca sobe acima do nó (o chicote da decolagem a jogava por cima da cabeça): cada nó fica um pouco abaixo do
// anterior e perde a velocidade para cima ali; para os lados ela ondula à vontade
function rlnBandKeep(cl, S) {
  const s = S.R.s, f = Math.sign(S.face) || 1, front = cl.ax + f * 10 * s;
  for (let r = 1; r < cl.rows; r++) {
    for (let c = 0; c < cl.cols; c++) {
      const i = cl.idx(c, r), up = cl.idx(c, r - 1), floor = cl.y[up] - 2 * s;
      if (cl.y[i] < floor) { cl.y[i] = floor; if (cl.py[i] < floor) cl.py[i] = floor; }
      // e não passa à frente do rosto (as pontas são da nuca)
      if ((cl.x[i] - front) * f > 0) { cl.x[i] = front; if ((cl.px[i] - front) * f > 0) cl.px[i] = front; }
    }
  }
}
// medido em relação à fixação do próprio pano
function rlnClothSane(cl) {
  const lim = (cl.len + cl.w) * 3 + 200;
  for (let i = 0; i < cl.x.length; i++) {
    const x = cl.x[i], y = cl.y[i];
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x - cl.ax) > lim || Math.abs(y - cl.ay) > lim) return false;
  }
  return true;
}
