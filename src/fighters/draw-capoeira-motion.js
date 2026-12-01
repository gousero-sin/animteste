// Mestre da Ginga — perfil de movimento do motor 4.5.
// PÊNDULO, NÃO ESTALO: o pé desenha o círculo e o tronco chega por último (lead 'foot', follow 0,9, arc 1). A pausa viva
// é a mais curta do elenco (hold 0,15): ele nunca fica parado.
//
// A GINGA É O PARADO (hooks.pre, só em `idle` e `walk`; nunca em golpe, cinemática, bloqueio, freada ou corrida). Ciclo de
// 64 quadros, duas metades de 32 que se espelham: 14 quadros assentado na base (balança) e 18 de passo. O passo são DOIS
// pés, um de cada vez, como na roda: o pé de trás vem para a frente (o quadril desce e vai para cima dos pés: o meio) e
// depois o pé da frente vai para trás (a outra base, braços invertidos). Quem tira o pé do chão é o plantio de pés do
// motor (FootPlanter, sem mudança): o gancho só troca o ALVO de um pé por vez; o plantio dá o passo em arco (9 quadros,
// 7 u de altura) e mantém o pé de apoio preso no mundo, e o quadril compensa. (A ficha previa 10 de passo e 22 de base;
// com um pé de cada vez no plantio do motor ficam 18 e 14.) A fase começa em 0 no slot 0 e em 32 no slot 1: no espelho
// os dois gingam em espelho, como numa roda. Malícia ≥ 90: amplitude +20%; Malícia < 30: ginga curta e alta, braços
// fechados; durante um gesto solto, amplitude a 35%. O tempo da ginga não dá nada na simulação.
//
// APOIO DE MÃO DE VERDADE (hooks.skel): tabela GNG_APOIO por golpe ou animação, com janelas de quadros por mão. No
// primeiro quadro vivo da janela o gancho guarda o x da mão no mundo; até o fim, prende a mão desenhada em (x, chão) e
// resolve o cotovelo por dois ossos. Não prende mão que esteja no `seg` do acerto ativo. As poses dessas janelas já
// trazem a mão a até 8 u do chão (gngPlant, em fighters/capoeira.js): o gancho corrige, não teleporta.
'use strict';

const GNG_GINGA_N = 64, GNG_GINGA_BASE = 14, GNG_GINGA_PE = 9;
const GNG_GINGA_WK = 0.12;        // quanto o peso do andar muda por quadro (para de andar em uns 8 quadros)
const GNG_PE_SOME = 0.45;         // o resto de altura do pé desenhado (pé no chão) cai 55% por quadro
const GNG_PE_SALTO = 10;          // destino de passo que anda mais do que isto num quadro é salto (vira resto)
const GNG_PE_DESCE_Q = 4;          // o tronco desce no máximo isto por quadro
const GNG_PE_REPOE = 60;           // x que salta mais do que isto num quadro: o lutador foi reposto
const GNG_PE_DESCE = 16;          // o quanto o tronco desce para o pé plantado não sair do alcance
const GNG_PE_TRONCO = ['hip', 'neck', 'head', 'sh', 'eF', 'hF', 'eB', 'hB'];
const GNG_APOIO_Y = -1.2;         // altura da palma presa (o chão é 0)
const GNG_APOIO_PERTO = 12;       // a mão só é presa se a pose já a trouxe para perto do chão
// janelas de mão no chão: [mão, primeiro quadro, último quadro]. Chave = golpe (em ataque) ou animação
const GNG_APOIO = {
  H: [['F', 7, 26], ['B', 7, 26]], HB: [['F', 7, 33], ['B', 7, 33]], KD: [['F', 3, 19]], KB: [['F', 5, 18], ['B', 5, 18]],
  SU: [['F', 3, 20]], SD: [['B', 3, 15]], LD2: [['F', 2, 14]], KD2: [['F', 2, 15], ['B', 2, 15]], KB2: [['F', 0, 17], ['B', 0, 17]],
  QFA: [['F', 8, 24], ['B', 8, 24]], QBA: [['F', 0, 25], ['B', 0, 25]],
  LCU: [['F', 9, 11], ['F', 18, 20], ['F', 27, 29]], KCD: [['F', 4, 34], ['B', 4, 34]], KCU: [['F', 9, 30], ['B', 9, 30]],
  dash: [['F', 4, 7], ['B', 5, 10]], backdash: [['B', 3, 10], ['F', 6, 10]], brake: [['B', 1, 7]], land: [['F', 0, 5]],
};

// ---------- a ginga ----------
function gngGingaPoses(view) {
  const C = view.C, P = {};
  for (const n of ['gngBaseA', 'gngMeioA', 'gngBaseB', 'gngMeioB', 'gngLand']) P[n] = poseOverlay(C.seed, C.lib[n]);
  return P;
}
const GNG_GINGA_CH = ['hip.0', 'hip.1', 'ln', 'hd', 'hF.0', 'hF.1', 'hB.0', 'hB.1'].map(n => PX[n]);
function gngGingaPre(view, F, tgt) {
  const g = view.gngG || (view.gngG = { t: view.slot ? GNG_GINGA_N / 2 : 0, w: 0, amp: 1, alto: 0, wk: 0, pe: [NaN, NaN], P: gngGingaPoses(view) });
  const live = view.m45Live !== false, loco = F.anim === 'idle' || F.anim === 'walk';
  if (live) {
    g.t = (g.t + 1) % GNG_GINGA_N;
    g.w = approach(g.w, loco ? 1 : 0, loco ? 0.14 : 0.3);
    const mal = F.gngMal === undefined ? 30 : F.gngMal, fid = view.m45Idle ? view.m45Idle.fidW : 0;
    const amp = (mal >= 90 ? 1.2 : mal < 30 ? 0.62 : 1) * (1 - 0.65 * fid);
    g.amp += (amp - g.amp) * 0.1;
    g.alto += ((mal < 30 ? 1 : 0) - g.alto) * 0.1;
    // o andar entra e sai aos poucos (o vx cai de uma vez quando ele para: o pé no ar trocava de alvo num quadro só)
    g.wk = approach(g.wk, clamp(Math.abs(F.vx || 0) / 260, 0, 1), GNG_GINGA_WK);
  }
  if (F.anim === 'run') { g.pe[0] = g.pe[1] = NaN; gngRunPre(view, F, tgt, g); return; }
  if (!loco || g.w < 0.01) { g.pe[0] = g.pe[1] = NaN; return; }
  const I = PX, half = g.t < 32 ? 0 : 1, k = g.t % 32, P = g.P;
  const from = half ? P.gngBaseB : P.gngBaseA, mid = half ? P.gngMeioB : P.gngMeioA, to = half ? P.gngBaseA : P.gngBaseB, seed = view.C.seed;
  // 0..13 base; 14..22 o pé de trás vem para a frente (até o meio); 23..31 o pé da frente vai para trás (até a outra base)
  const u1 = Ease.sine(clamp((k - GNG_GINGA_BASE) / GNG_GINGA_PE, 0, 1)), u2 = Ease.sine(clamp((k - GNG_GINGA_BASE - GNG_GINGA_PE) / GNG_GINGA_PE, 0, 1));
  const walkK = g.wk, w = g.w, amp = g.amp * (1 - 0.45 * walkK);
  for (const i of GNG_GINGA_CH) {
    const a = from[i], m = mid[i], b = to[i];
    const v = u2 > 0 ? lerp(m, b, u2) : lerp(a, m, u1);
    tgt[i] += (v - seed[i]) * w * amp;
  }
  // assentado na base: o peso balança sobre os pés
  const sway = Math.sin(k / GNG_GINGA_BASE * Math.PI) * (k < GNG_GINGA_BASE ? 1 : 0);
  tgt[I['hip.1']] += sway * 3 * w * amp; tgt[I.ln] += sway * 2 * w * amp;
  // sem malícia: a ginga sobe e os braços fecham no peito
  if (g.alto > 0.01) {
    tgt[I['hip.1']] -= 6 * g.alto * w;
    tgt[I['hF.0']] = lerp(tgt[I['hF.0']], 18, 0.4 * g.alto * w); tgt[I['hB.0']] = lerp(tgt[I['hB.0']], 16, 0.4 * g.alto * w);
  }
  // com mandinga a mão livre chama
  if (F.gngMal >= 90) tgt[half ? I['hB.0'] : I['hF.0']] += Math.sin(g.t * 0.4) * 5 * w;
  // os pés: o alvo de UM pé troca por vez; quem dá o passo é o plantio do motor. Andando, a base não troca (ele anda).
  // Cada pé só tem destino na hora do passo dele: o de trás do quadro 14 em diante (vem para a frente e pousa ao lado do
  // outro: 4 u atrás dele, ou no lugar da base se o outro já está 4 u atrás), o da frente do 23 em diante (vai para trás,
  // até a outra base). Fora disso o alvo é onde o pé está plantado: o alvo de um pé no chão não muda, e depois de andar ele
  // volta à ginga em um passo de cada pé, sem passo a mais
  const fw = w * (1 - walkK), st = g.amp < 0.8 ? 0.8 : 1, pl = view.planter, fs = view.R.s * (Math.sign(F.face) || 1);
  const backCh = half ? I['fF.0'] : I['fB.0'], frontCh = half ? I['fB.0'] : I['fF.0'], iBack = half ? 0 : 1;
  const fica = (i, ch) => (pl && pl.on && !pl.feet[i].sw ? (pl.feet[i].x - F.x) / fs : from[ch] * st);
  const frente = fica(1 - iBack, frontCh), chega = to[backCh] * st;
  const back = k >= GNG_GINGA_BASE ? (Math.abs(frente - chega) < 3 ? chega - 4 : chega) : fica(iBack, backCh);
  const front = k >= GNG_GINGA_BASE + GNG_GINGA_PE ? to[frontCh] * st : frente;
  tgt[backCh] = lerp(tgt[backCh], back, fw); tgt[frontCh] = lerp(tgt[frontCh], front, fw);
  // pé no ar não troca de destino: enquanto o plantio o leva, o alvo fica o do começo do passo (senão o destino do passo
  // pula no meio do arco, e o pé pousa fora e escorrega, ou salta dezenas de u num quadro)
  for (let i = 0; i < 2; i++) {
    const ch = i ? I['fB.0'] : I['fF.0'];
    if (fw > 0.01 && pl && pl.on && pl.feet[i].sw && Number.isFinite(g.pe[i])) tgt[ch] = g.pe[i];
    else if (live) g.pe[i] = tgt[ch];
  }
}
// correndo: a cada quatro passadas o corpo mergulha e a mão da frente roça o chão
function gngRunPre(view, F, tgt, g) {
  const ph = ((view.m45Gait || 0) / 4) % 1, dip = ph < 0.16 ? Math.sin(ph / 0.16 * Math.PI) : 0;
  g.runDip = dip;
  if (dip <= 0.01) return;
  const L = g.P.gngLand, I = PX, k = dip * 0.9;
  for (const n of ['hip.1', 'ln', 'hd', 'hF.0', 'hF.1']) tgt[I[n]] = lerp(tgt[I[n]], L[I[n]], k);
}

// ---------- os pés desenhados seguem o plantio ----------
// O corpo físico chega ao alvo do pé com inércia: na ginga (um passo a cada 16 quadros) o pé passava do ponto de pouso e
// escorregava 6 a 7 u de volta; andando, o pé "plantado" ficava no ar. Aqui, com o plantio ligado, o pé desenhado é o do
// plantio (preso no mundo enquanto plantado; o arco do passo enquanto no ar) e o joelho sai por dois ossos do quadril
// desenhado. Duas emendas: (1) quando o plantio liga (pouso, fim de golpe) ele planta o pé onde o desenho o tem; (2) quando
// o destino do passo pula (o plantio troca o alvo de quem começa ou para de andar), o salto vira um resto que some até o
// pé pousar, e se o salto veio no quadro do pouso o pé fica plantado onde ia pousar. Pé no chão nunca desliza nem salta.
function gngPesSkel(view, F, S, live) {
  const pl = view.planter, st = view.gngPe || (view.gngPe = [0, 1].map(() => ({ on: 0, ox: 0, oy: 0, sw: null, to: 0, u: 0, pin: 0 })));
  // round novo, ou o lutador foi reposto (o x saltou): tudo recomeça, e o plantio é refeito nos pés da pose (o do motor
  // ainda guarda os pés do lugar velho no começo do round; isso é do FootPlanter, mas aqui não aparece)
  // (o recomeço vale quando o plantio ligar de novo: no fim de um golpe com passagem para as costas os pés da pose estão
  // onde o corpo está; no KO que vira round novo, o corpo ainda está deitado no lugar velho)
  const reposto = Number.isFinite(view.gngPeX) && Math.abs(F.x - view.gngPeX) > GNG_PE_REPOE;
  if (reposto || F.gngRound !== view.gngPeRd) { view.gngPeRd = F.gngRound; view.gngPeNovo = 1; view.gngPeDesce = 0; st[0].on = st[1].on = 0; }
  view.gngPeX = F.x;
  if (!pl || !pl.on || F.y < -1 || F.st === 'cine') { st[0].on = st[1].on = st[0].pin = st[1].pin = 0; view.gngPeDesce = 0; return; }
  const R = view.R, side = -(Math.sign(F.face) || 1), hx = S.hip[0], hy = S.hip[1], novo = view.gngPeNovo;
  view.gngPeNovo = 0;
  const salto = d => d - clamp(d, -GNG_PE_SALTO, GNG_PE_SALTO);
  for (let i = 0; i < 2; i++) {
    const ft = pl.feet[i], s = st[i], f = i ? 'fB' : 'fF';
    let sw = ft.sw;
    s.px = NaN;
    if (!Number.isFinite(ft.x) || !Number.isFinite(S[f][0])) continue;
    if (!s.on) {
      s.on = 1; s.ox = 0; s.oy = 0;
      if (novo) { ft.sw = sw = null; ft.x = F.x - side * S.P[PX[i ? 'fB.0' : 'fF.0']] * R.s; }
      else if (!sw) { ft.x = S[f][0]; s.oy = Math.min(0, S[f][1]); }
    } else if (live !== false) {
      if (sw) {
        const same = s.sw === sw, u0 = same ? s.u : 0;
        if (same) s.ox -= salto(sw.to - s.to) * Ease.sine(sw.u);
        const k = u0 < 1 ? clamp((1 - sw.u) / (1 - u0), 0, 1) : 0;
        s.ox *= k; s.oy *= k;
      } else if (s.sw) {
        // pousou, mas o destino pulou no último quadro: o pé fica plantado onde ia pousar (o plantio passa a contar dali;
        // se ele sai andando para longe desse pé, o quadril desce para alcançá-lo, abaixo)
        ft.x -= salto(ft.x - s.to); s.ox = 0; s.oy = 0;
      } else { s.ox = 0; s.oy *= GNG_PE_SOME; }
      if (Math.abs(s.ox) < 0.05) s.ox = 0;
      if (Math.abs(s.oy) < 0.05) s.oy = 0;
    }
    if (live !== false) { s.sw = sw; s.to = sw ? sw.to : 0; s.u = sw ? sw.u : 1; }
    const tx = sw ? lerp(sw.from, sw.to, Ease.sine(sw.u)) : ft.x, ty = sw ? -sw.h * Math.sin(Math.PI * sw.u) : 0;
    s.px = tx + s.ox; s.py = Math.min(0, ty + s.oy);
    s.pin = sw || novo ? 0 : 1;   // (no quadro do recomeço o pé é posto, não está preso: ele não vem de lugar nenhum)
  }
  // o quadril compensa: se o corpo se afasta de um pé plantado além do alcance da perna (ao sair andando para trás, o
  // plantio ainda está com o outro pé no ar), o tronco inteiro desce o que falta, até GNG_PE_DESCE, em vez de o pé deslizar.
  // Desce aos poucos e volta devagar
  const L = (R.th + R.sh) * 0.995;
  let need = 0;
  for (let i = 0; i < 2; i++) {
    const s = st[i], dx = Math.abs(s.px - hx);
    if (!s.on || !s.pin || !(dx < L)) continue;
    need = Math.max(need, (s.py - Math.sqrt(L * L - dx * dx)) - hy);
  }
  // (desce no máximo GNG_PE_DESCE_Q por quadro: de uma vez, 16 u num quadro se viam)
  const ds = view.gngPeDesce || 0, desce = live !== false ? Math.min(GNG_PE_DESCE, ds + GNG_PE_DESCE_Q, Math.max(need, ds - 1)) : ds;
  view.gngPeDesce = Math.max(0, desce);
  if (view.gngPeDesce > 0) for (const j of GNG_PE_TRONCO) if (S[j]) S[j] = [S[j][0], S[j][1] + view.gngPeDesce];
  // joelho para a frente do corpo (como o plantio); perna esticada além disso traz o pé até o alcance
  for (let i = 0; i < 2; i++) {
    const s = st[i], f = i ? 'fB' : 'fF', kn = i ? 'kB' : 'kF', px = s.px, py = s.py, qx = S.hip[0], qy = S.hip[1];
    if (!s.on || !Number.isFinite(px)) continue;
    let r = ik(qx, qy, px, py, R.th, R.sh, 1);
    const c = (px - qx) * (r[1] - qy) - (py - qy) * (r[0] - qx);
    if ((c >= 0 ? 1 : -1) !== side) r = ik(qx, qy, px, py, R.th, R.sh, -1);
    S[kn] = [r[0], r[1]]; S[f] = [r[2], r[3]];
  }
}

// ---------- o apoio de mão ----------
function gngHandInHit(F, hand) {
  const mv = moveOf(F);
  if (!mv) return false;
  for (const h of mv.hits) {
    if (F.mf < h.f || F.mf >= h.f + h.n || !h.seg) continue;
    const lines = typeof h.seg[0] === 'string' ? [h.seg] : h.seg;
    if (lines.some(l => l.includes(hand))) return true;
  }
  return false;
}
// onde a POSE põe a mão agora (no mundo): é ali que ela fica presa, não onde o corpo desenhado (que tem inércia) a traz
function gngPoseHandX(view, F, hand) {
  const A = view.C.anims[F.anim];
  if (!A) return view.S[hand][0];
  const P = view.gngTmp || (view.gngTmp = new Float32Array(NP));
  sampleAnim(A, F.af, P);
  return solvePose(P, view.R, F.x, F.y, Math.sign(F.face) || 1)[hand][0];
}
// Estado por mão (view.gngAp.F / .B): on = dentro de uma janela; x = o ponto do chão; w = 0..1, a mão chegando (3 quadros,
// sem teleporte); pin = presa de verdade neste quadro (é o que o desenho e os testes leem).
function gngApoioSkel(view, F, S, live) {
  const ap = view.gngAp || (view.gngAp = { F: { on: 0, x: 0, id: '', w: 0, pin: 0 }, B: { on: 0, x: 0, id: '', w: 0, pin: 0 } });
  const atk = F.st === 'attack' && F.mv, key = atk ? F.mv : F.anim, wins = F.st === 'cine' ? null : GNG_APOIO[key], f = atk ? F.mf : F.af;
  const R = S.R, max = (R.ua + R.fa) * 0.99;
  for (const h of ['F', 'B']) {
    const a = ap[h], hand = 'h' + h, elb = 'e' + h, id = key + ':' + F.aseq + ':' + h;
    let want = false;
    if (wins) for (const w of wins) if (w[0] === h && f >= w[1] && f <= w[2]) want = true;
    if (want && atk && gngHandInHit(F, hand)) want = false;
    a.pin = 0; a.dust = 0;
    if (!want) { a.on = 0; a.w = 0; continue; }
    if (!a.on || a.id !== id) {
      // a janela começa: guarda o ponto do chão (nunca no hitstop: ali o x guardado fica)
      if (live === false) { a.on = 0; continue; }
      a.on = 1; a.id = id; a.x = gngPoseHandX(view, F, hand); a.w = 0;
    }
    const sh = S.sh, dx = a.x - sh[0], dy = GNG_APOIO_Y - sh[1], d = Math.hypot(dx, dy);
    let tx = a.x, ty = GNG_APOIO_Y;
    if (d > max) {
      // o ombro ainda não alcança (o corpo desenhado tem inércia): antes de chegar a mão fica livre; depois de presa, ela
      // estica até o limite na direção do ponto (o braço nunca passa de 100%) e volta ao mesmo x quando o ombro chega
      if (a.w <= 0) continue;
      tx = sh[0] + dx / d * max; ty = sh[1] + dy / d * max;
    } else if (live !== false) a.w = Math.min(1, a.w + 0.34);
    if (a.w <= 0) continue;
    const w = a.w;
    let hx = lerp(S[hand][0], tx, w), hy = Math.min(lerp(S[hand][1], ty, w), GNG_APOIO_Y);
    // chegando, a mão vem de onde o corpo a trazia (que no golpe pode estar alongada): nunca além do braço
    const hd = Math.hypot(hx - sh[0], hy - sh[1]), full = R.ua + R.fa;
    if (hd > full) { hx = sh[0] + (hx - sh[0]) / hd * full; hy = sh[1] + (hy - sh[1]) / hd * full; }
    // cotovelo por dois ossos, dobrando para longe do quadril e nunca para dentro do chão
    const e1 = ik(sh[0], sh[1], hx, hy, R.ua, R.fa, 1), e2 = ik(sh[0], sh[1], hx, hy, R.ua, R.fa, -1);
    let e = Math.abs(e1[0] - S.hip[0]) >= Math.abs(e2[0] - S.hip[0]) ? e1 : e2;
    if (e[1] > -2) e = e === e1 ? e2 : e1;
    S[elb] = [e[0], Math.min(e[1], -2)];
    S[hand] = [hx, hy];
    if (w >= 1 && d <= max) {
      a.pin = 1;
      // a palma chega chapada: poeira no primeiro quadro presa
      if (a.fresh !== id) { a.fresh = id; a.dust = 1; if (view.extra) view.extra.palma = 1; }
    }
  }
}

if (typeof defineMotion === 'function') {
  // (snap baixo nas perguntas e nos golpes de mão no chão: a pose que importa acontece cedo num preparo longo, e a curva
  // de tempo do 4.5 a seguraria; assim a ameaça, a descida e a mão no chão aparecem no quadro em que valem)
  const GNG_PERG = { antic: 1, hold: 0.4, snap: 0.5 }, GNG_RESP = { antic: 0.1, snap: 1.8 };
  defineMotion('capoeira', {
    weight: 0.8, snap: 1.1, antic: 0.75, over: 0.5, follow: 0.9, lead: 'foot', arc: 1, squash: 0.25, hold: 0.15,
    blend: { 'idle>walk': 4, 'walk>idle': 6, 'idle>attack': 3, 'attack>idle': 9, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 8 },
    air: { rise: 'gngRise', apex: 'gngApex', fall: 'gngFall', apexV: 280 },
    loco: { sway: 7, bob: 4, lean: 0.8, brake: 'gngBrake' },
    idle: {
      breath: { amp: 0.6, period: 2.1 },
      shift: { amp: 0, period: 7 },
      alert: { dist: 240, lean: -5, pose: 'gngAlert' },
      fidgets: [{ anim: 'fid.gngPalma', every: [260, 460] }, { anim: 'fid.gngCordao', every: [380, 640] }, { anim: 'fid.gngTerra', every: [420, 700] }, { anim: 'fid.gngVem', every: [340, 600] }],
    },
    react: { pop: 0.9, arms: 1.2, guard: 0.8, splat: 1 },
    moves: {
      L1: { antic: 0.2, snap: 1.5, lead: 'hand' }, L2: { antic: 0.3, lead: 'hand' },
      H: { antic: 1, over: 0.6, follow: 1, snap: 0.5 }, HF: { antic: 0.9, over: 0.6 }, HU: { antic: 0.8, follow: 1 },
      KD: { snap: 0.5, antic: 0.4 }, KB: { snap: 0.5, antic: 0.4 },
      // a única que para
      HD: { hold: 1, antic: 0, snap: 0.3 },
      // as perguntas vendem a ameaça inteira; as respostas vêm sem aviso
      SN: GNG_PERG, SF: GNG_PERG, HB: GNG_PERG, JS: GNG_PERG,
      QNF: GNG_RESP, QNA: GNG_RESP, QFF: GNG_RESP, QFA: GNG_RESP, QBF: GNG_RESP, QBA: GNG_RESP, QJF: GNG_RESP, QJA: GNG_RESP,
      SD: { antic: 0, snap: 0.3, hold: 0.4, follow: 0.4 }, SB: { antic: 0, snap: 0.3 }, SU: { antic: 0.3, snap: 0.5 },
      LF: { lead: 'head', antic: 0.6 }, LU: { lead: 'hand', antic: 0.5 }, LD: { lead: 'hand', antic: 0.3 }, LB: { lead: 'hand', antic: 0.3 },
      X: { lead: 'head', antic: 1, hold: 0.5, snap: 0.6 },
    },
    hooks: {
      pre(view, F, tgt) { gngGingaPre(view, F, tgt); },
      skel(view, F, S, live) { gngPesSkel(view, F, S, live); gngApoioSkel(view, F, S, live); },
      // apanhou: os dreads e o cordão chicoteiam (aparelho)
      react(view, e, dmg) { const ex = view.extra; if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100); },
    },
  });
}
