// Rōnin da Lâmina Guiada — perfil de movimento do motor 4.5.
// O corpo quase não se mexe e a lâmina faz tudo: antecipação mínima (antic 0,2), estalo enorme (snap 2,1), nenhuma
// passagem do ponto (over 0,1) e ZANSHIN longo (hold 0,75: ele fica na pose; só a bainha, o cabelo e o haori
// continuam). Quem puxa é a mão (lead 'hand'), em arco (0,75). O contraste: nos chutes o corpo trabalha (snap 1,3,
// squash 0,35). Os pesados H e HF têm preparo (antic 0,5) e o zanshin mais longo (hold 0,9).
// Ganchos: com |Ímpeto| ≥ 0,5 o tronco inclina 4° no rumo dele e o peso vai para a perna desse lado; no Freio os ombros
// puxam para trás um quadro. Nos quadros de lâmina fora, o braço da frente aponta exatamente para a tsuba (o aparelho,
// draw-ronin-rig.js, refaz o braço desenhado por IK; a pose só guarda a âncora da lâmina).
'use strict';

const RLN_M45_IDLE = new Set(['idle', 'walk', 'block', 'land', 'brake']);
const RLN_KICKS = { antic: 0.35, snap: 1.3, squash: 0.35, lead: 'foot', over: 0.25, hold: 0.45 };

function rlnMotionPre(view, F, tgt) {
  if (!view.rlnM) view.rlnM = { lean: 0, w: 0, brake: 0 };
  const m = view.rlnM;
  if (F.st === 'cine') return;
  const I = F.rlnI || { x: 0, y: 0 }, mag = Math.hypot(I.x, I.y);
  // o Ímpeto no corpo: x positivo = para o lado do rival (ele está de frente para o rival, então "para a frente")
  const want = mag >= 0.5 ? clamp(I.x / mag, -1, 1) : 0;
  if (view.m45Live) {
    m.lean += (want - m.lean) * 0.08;
    m.w += ((mag >= 0.5 ? 1 : 0) - m.w) * 0.1;
    m.brake += ((F.st === 'attack' && F.rlnFreio ? 1 : 0) - m.brake) * 0.35;
  }
  // nos ativos de um golpe a pose é a das hitboxes: nada daqui entra
  if (F.st === 'attack') return;
  if (m.w > 0.01) {
    tgt[PX.ln] += 4 * m.lean * m.w;
    tgt[PX['hip.0']] += 3 * m.lean * m.w;
    if (RLN_M45_IDLE.has(F.st)) { tgt[PX['fF.0']] += 2 * m.lean * m.w; tgt[PX['fB.0']] += 2 * m.lean * m.w; }
    if (I.y < -0.4 && RLN_M45_IDLE.has(F.st)) tgt[PX.hd] -= 4 * m.w;
  }
}
// no Freio os ombros puxam para trás (e a cabeça baixa: o cabelo cai no rosto pelo aparelho)
function rlnMotionPost(view, F, P) {
  const m = view.rlnM;
  if (!m || m.brake < 0.05) return;
  P[PX.ln] -= 5 * m.brake;
  P[PX.hd] += 6 * m.brake;
}

if (typeof defineMotion === 'function') {
  defineMotion('ronin', {
    weight: 1.1, snap: 2.1, antic: 0.2, over: 0.1, follow: 0.6, lead: 'hand', arc: 0.75, squash: 0.15, hold: 0.75,
    blend: { 'attack>idle': 12, 'idle>walk': 8, 'walk>idle': 9, 'run>idle': 8, 'idle>run': 5, '*>hitstun': 1.5, 'air>land': 3, 'land>idle': 8 },
    air: { rise: 'rlnRise', apex: 'rlnApex', fall: 'rlnFall', apexV: 240 },
    // suriashi: o quadril plano (quase sem balanço nem pulo), a inclinação de quem corre
    loco: { sway: 1.2, bob: 0.8, brake: 'rlnBrake', lean: 1.15 },
    idle: {
      breath: { amp: 0.8, period: 3.6 },
      shift: { amp: 3, period: 8.5 },
      alert: { dist: 250, lean: -2, pose: 'rlnAlert' },
      fidgets: [{ anim: 'fid.rlnMecha', every: [300, 520] }, { anim: 'fid.rlnPolegar', every: [380, 680] }],
    },
    react: { pop: 0.9, arms: 0.8, guard: 0.9, splat: 1 },
    moves: {
      L1: { antic: 0.1, snap: 2.4, arc: 0.8 },
      L2: { antic: 0.15, snap: 2.2, arc: 0.85 },
      H: { antic: 0.5, hold: 0.9, snap: 2.2 },
      HF: { antic: 0.5, hold: 0.9, snap: 2.3, arc: 0.4 },
      HU: { antic: 0.3, hold: 0.8 },
      HD: { antic: 0.45, hold: 0.85 },
      HB: { antic: 0.4, hold: 0.85, arc: 1 },
      LF: { antic: 0.15, hold: 0.8 },
      LU: { antic: 0.2, arc: 0.9 },
      LD: { antic: 0.2, weight: 1.2 },
      LB: { antic: 0.25, arc: 1 },
      K: RLN_KICKS, KD: RLN_KICKS, KF: Object.assign({}, RLN_KICKS, { lead: 'hip' }), KU: RLN_KICKS, KB: Object.assign({}, RLN_KICKS, { lead: 'hip', arc: 0.9 }),
      K2: RLN_KICKS, KF2: Object.assign({}, RLN_KICKS, { lead: 'hip' }), KD2: RLN_KICKS, KU2: RLN_KICKS, KB2: Object.assign({}, RLN_KICKS, { lead: 'hand' }),
      JK: RLN_KICKS, JKD: RLN_KICKS,
      SN: { antic: 0.3, hold: 0.9 },
      SF: { antic: 0.25, follow: 0.8, squash: 0.25 },
      SD: { antic: 0.2, hold: 0.95 },
      SU: { antic: 0.15, hold: 0.8 },
      SB: { antic: 0.3, hold: 1, weight: 1.3 },
      JS: { antic: 0.2, hold: 0.7 },
      JSD: { antic: 0.3, squash: 0.3 },
      X: { antic: 0.6, hold: 1 },
      // combos fluidos: a frase de cortes com o corpo parado; nos de chute o corpo entra
      LC: { hold: 0.9, snap: 2.4 }, LCF: { follow: 0.7, hold: 0.8 }, LCD: { weight: 1.2, hold: 0.85 }, LCU: { follow: 0.8, squash: 0.25 }, LCB: { follow: 0.8, arc: 0.9 },
      KC: Object.assign({}, RLN_KICKS, { hold: 0.7 }), KCF: Object.assign({}, RLN_KICKS, { lead: 'hip' }), KCD: Object.assign({}, RLN_KICKS, { hold: 0.8 }),
      KCU: Object.assign({}, RLN_KICKS, { hold: 0.9 }), KCB: Object.assign({}, RLN_KICKS, { lead: 'hip', arc: 0.9 }),
    },
    hooks: {
      pre(view, F, tgt) { rlnMotionPre(view, F, tgt); },
      post(view, F, P) { rlnMotionPost(view, F, P); },
      // apanhou: a cabeleira, o sageo e o haori chicoteiam (o aparelho faz); o corpo ereto só quebra no tronco
      react(view, e, dmg) {
        const ex = view.extra;
        if (ex && ex.jolt !== undefined) ex.jolt = Math.min(1.4, ex.jolt + 0.3 + dmg / 100);
      },
    },
  });
}
