// Modo treino: boneco configurável, especial infinito, hitboxes/hurtboxes visíveis e painel com
// os quadros de cada golpe (início, ativo, recuperação, vantagem) e o dano do combo.
'use strict';

const MOVE_NOTATION = {
  L1: 'LEVE', L2: 'LEVE › LEVE', L3: 'LEVE › LEVE › LEVE', LC: 'LEVE › LEVE › LEVE (acertando)',
  LF: '→ + LEVE', LU: '↑ + LEVE', LD: '↓ + LEVE', LB: '← + LEVE',
  H: 'PESADO', HF: '→ + PESADO', HU: '↑ + PESADO', HD: '↓ + PESADO', HB: '← + PESADO',
  K: 'CHUTE', KF: '→ + CHUTE', KU: '↑ + CHUTE', KD: '↓ + CHUTE', KB: '← + CHUTE',
  SN: 'ESPECIAL', SF: '→ + ESPECIAL', SB: '← + ESPECIAL', SD: '↓ + ESPECIAL', SD2: '↓ + ESPECIAL (de novo)', SU: '↑ + ESPECIAL',
  X: 'SUPREMO (barra cheia)',
  JL: 'NO AR: LEVE', JK: 'NO AR: CHUTE', JH: 'NO AR: PESADO', JS: 'NO AR: ESPECIAL', JX: 'NO AR: SUPREMO',
  JLD: 'NO AR: ↓ + LEVE', JKD: 'NO AR: ↓ + CHUTE', JHD: 'NO AR: ↓ + PESADO', JSD: 'NO AR: ↓ + ESPECIAL',
  // sequências: a mesma entrada de novo (2ª) e uma 3ª vez com dois acertos (combo fluido)
  LF2: '→ LEVE › → LEVE', LD2: '↓ LEVE › ↓ LEVE', LU2: '↑ LEVE › ↑ LEVE', LB2: '← LEVE › ← LEVE',
  LCF: '→ LEVE ×3 (acertando)', LCD: '↓ LEVE ×3 (acertando)', LCU: '↑ LEVE ×3 (acertando)', LCB: '← LEVE ×3 (acertando)',
  K2: 'CHUTE › CHUTE', KF2: '→ CHUTE › → CHUTE', KD2: '↓ CHUTE › ↓ CHUTE', KU2: '↑ CHUTE › ↑ CHUTE', KB2: '← CHUTE › ← CHUTE',
  KC: 'CHUTE ×3 (acertando)', KCF: '→ CHUTE ×3 (acertando)', KCD: '↓ CHUTE ×3 (acertando)', KCU: '↑ CHUTE ×3 (acertando)', KCB: '← CHUTE ×3 (acertando)',
};
function moveNotation(id) { return MOVE_NOTATION[id] || id; }

const TRAINING_DUMMIES = [
  { id: 'stand', label: 'PARADO' },
  { id: 'block', label: 'BLOQUEIA SEMPRE' },
  { id: 'jump', label: 'PULA' },
  { id: 'cpu', label: 'CPU DEFENSIVA' },
];

const Training = {
  cfg: { boxes: true, meter: true, dummy: 0 },
  ai: null,
  last: null,
  seenSeq: -1,
  combo: { hits: 0, dmg: 0, best: 0, live: false },

  start() {
    this.ai = null;
    this.last = null;
    this.seenSeq = -1;
    this.combo = { hits: 0, dmg: 0, best: 0, live: false };
  },

  // chamado pela partida como "boneco" do jogador 2 (sem depender de this)
  dummy(M, bits) { return Training.dummyInput(M, bits); },

  dummyInput(M) {
    switch (TRAINING_DUMMIES[this.cfg.dummy].id) {
      case 'block': return IN.BLOCK;
      case 'jump': return M.frame % 48 < 2 ? IN.UP : 0;
      case 'cpu':
        if (!this.ai) this.ai = createAI(1, 'defensive', 4242);
        return aiInput(this.ai, M);
      default: return 0;
    }
  },
  dummyLabel() { return TRAINING_DUMMIES[this.cfg.dummy].label; },
  cycleDummy(d) {
    const n = TRAINING_DUMMIES.length;
    this.cfg.dummy = (this.cfg.dummy + d + n) % n;
    this.ai = null;
  },

  // volta os dois para posições simétricas (dist = distância entre eles)
  reposition(M, dist = START_X * 2, snap = true) {
    const [A, B] = M.fighters;
    [[A, -dist / 2, 1], [B, dist / 2, -1]].forEach(([F, x, face]) => {
      Object.assign(F, { x, y: 0, vx: 0, vy: 0, face, frozenT: 0, slowT: 0, inv: 0, armorT: 0, boundT: 0 });
    });
    toNeutral(A, B); toNeutral(B, A);
    go(A, 'idle'); go(B, 'idle');
    for (const P of M.projectiles) P.dead = true;
    M.cine = null; M.freeze = null; M.hitstop = 0;
    for (const v of G.views) { v.hist.length = 0; v.Sprev = null; }
    G.slow = null; G.timeScale = 1; G.koCam = null; Camera.over = null;
    if (snap) Camera.ready = false;
  },

  update(M) {
    M.opts.infiniteMeter = this.cfg.meter;
    const [A, B] = M.fighters;
    if (A.st === 'attack' && A.mv && A.aseq !== this.seenSeq) {
      this.seenSeq = A.aseq;
      const mv = CHARS[A.char].moves[A.mv];
      const dmg = mv.hits.reduce((s, h) => s + h.dmg, 0);
      this.last = { id: mv.id, name: mv.name || mv.id, s: mv.s, a: mv.a, r: mv.r, total: mv.total, dmg, adv: frameAdvantage(mv), proj: !!mv.proj };
    }
    if (B.comboHits > 0) {
      this.combo.hits = B.comboHits;
      this.combo.dmg = B.comboDmg;
      this.combo.live = true;
      this.combo.best = Math.max(this.combo.best, B.comboDmg);
    } else this.combo.live = false;
  },

  draw(ctx) {
    const M = G.M, V = Display.view;
    if (this.cfg.boxes && G.cam) {
      ctx.save();
      ctx.beginPath(); ctx.rect(V.x, V.y, V.w, V.h); ctx.clip();
      Camera.apply(ctx, V, G.cam);
      const k = 1 / G.cam.s;
      ctx.lineWidth = 2 * k;
      for (const F of M.fighters) this.drawBoxes(ctx, M, F, k);
      ctx.strokeStyle = 'rgba(255,160,40,0.95)'; ctx.fillStyle = 'rgba(255,160,40,0.18)';
      for (const P of M.projectiles) {
        if (P.dead) continue;
        const b = projBox(P);
        if (!b) continue;
        ctx.fillRect(b[0], b[1], b[2], b[3]); ctx.strokeRect(b[0], b[1], b[2], b[3]);
      }
      ctx.restore();
    }
    this.drawPanel(ctx, V);
  },

  drawBoxes(ctx, M, F, k) {
    const s = charOf(F).R.s * sizeOf(F);
    // corpo para empurrar (tracejado branco; a largura acompanha o gancho de tamanho F.sizeK, como em resolvePush)
    ctx.setLineDash([8 * k, 6 * k]);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.strokeRect(F.x - 28 * s, F.y - 130, 56 * s, 130);
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(70,200,255,0.95)'; ctx.fillStyle = 'rgba(70,200,255,0.16)';
    for (const b of hurtboxes(F)) { ctx.fillRect(b[0], b[1], b[2], b[3]); ctx.strokeRect(b[0], b[1], b[2], b[3]); }
    if (F.st !== 'attack') return;
    const mv = moveOf(F);
    if (!mv) return;
    for (const h of mv.hits) {
      const f = F.mf - h.f;
      if (f < 0 || f >= h.n) continue;
      const used = F.hitMask & (1 << h.idx);
      ctx.strokeStyle = used ? 'rgba(255,60,70,0.45)' : 'rgba(255,40,60,1)';
      ctx.fillStyle = used ? 'rgba(255,60,70,0.08)' : 'rgba(255,40,60,0.28)';
      for (const b of h.boxes[f]) {
        const w = worldBox(F, b);
        ctx.fillRect(w[0], w[1], w[2], w[3]); ctx.strokeRect(w[0], w[1], w[2], w[3]);
      }
    }
  },

  drawPanel(ctx, V) {
    const D = Display, u = D.W / Math.max(1, D.cssW), K = Math.min(V.h / 1080, V.w / 1500);
    const fs = Math.max(11 * u, 20 * K), lh = fs * 1.42;
    const L = this.last, c = this.combo;
    const sign = n => (n > 0 ? `+${n}` : `${n}`);
    const lines = [];
    if (L) {
      lines.push([`${L.name.toUpperCase()}  ·  ${moveNotation(L.id)}`, '#ffffff', true]);
      lines.push([`início ${L.s}f   ativo ${L.a}f   recuperação ${L.r}f   total ${L.total}f`, '#d8e6ff']);
      const adv = L.adv ? `vantagem ${sign(L.adv.hit)} no acerto · ${sign(L.adv.block)} na defesa` : (L.proj ? 'projétil: vantagem depende da distância' : 'sem acerto direto');
      lines.push([`dano ${L.dmg || '—'}   ·   ${adv}`, '#ffd6d6']);
    } else lines.push(['faça um golpe para ver os quadros', '#ffffff', true]);
    lines.push([`combo ${c.hits} golpe${c.hits === 1 ? '' : 's'} · ${c.dmg} de dano   (melhor ${c.best})`, c.live ? '#ffe14d' : '#e8e8ec']);
    lines.push([`boneco: ${this.dummyLabel()}  ·  especial ${this.cfg.meter ? 'infinito' : 'normal'}  ·  ${Touch.visible() ? '⏸' : 'Esc'} = opções`, 'rgba(240,240,240,0.75)']);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = `600 ${Math.round(fs)}px ${FONT_UI}`;
    const w = Math.min(V.w - 32 * K, Math.max(...lines.map(l => ctx.measureText(l[0]).width)) + fs * 2);
    const h = lines.length * lh + fs;
    const x = V.x + 24 * K;
    const y = D.portrait ? V.y + V.h - h - 12 * u : V.y + V.h - h - 110 * K;
    ctx.fillStyle = 'rgba(14,14,20,0.74)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#d42a3a';
    ctx.fillRect(x, y, 5 * K + 2, h);
    lines.forEach(([t, col, bold], i) => {
      UI.text(ctx, t, x + fs, y + fs * 0.5 + lh * (i + 0.5), fs, col, { font: FONT_UI, weight: bold ? '800' : '600' });
    });
  },
};
