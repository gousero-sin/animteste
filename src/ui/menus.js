// Tela de título cinematográfica (Edição Crisol — Menu 4.5), opções visuais e mapa de controles.
'use strict';

const ROSTER_ORDER = ['ice', 'storm', 'reaper', 'lava', 'ninja', 'monk', 'wind', 'nevoa', 'exorcist', 'infernal', 'capoeira', 'ronin', 'puppeteer', 'chrono', 'hex', 'gate', 'hood', 'crown', 'constantino', 'destiny', 'tide', 'dream', 'ink', 'spark', 'zui', 'jian', 'huli', 'smeu', 'shen', 'edict', 'holy', 'pulsar', 'nauta', 'astra', 'peri', 'alga', 'koi', 'crab', 'ipu', 'levi', 'pirra', 'vitra', 'merc', 'kane', 'pavio', 'sanctum', 'magnus', 'dormam', 'samael', 'decker'];

// Leva das Mergies + Crisol: mestres e arenas em destaque na demonstração ao vivo do título
const TITLE_DEMO_FIGHTERS = ['sanctum', 'magnus', 'dormam', 'samael', 'decker', 'destiny', 'crown', 'constantino', 'pirra', 'vitra', 'merc', 'kane', 'pavio'];
const TITLE_DEMO_STAGES = ['santuario', 'lux', 'lava', 'abismo', 'necropole', 'beco', 'conves', 'recife', 'quebramar', 'acrecao'];
const TITLE_UPGRADE = 'THE EMBER CRUCIBLE';

const TitleScreen = {
  enter() {
    this.t = 0;
    this.demoT = 0;
    this.alpha = 1;
    Sound.sfxMuted = true;
    this.startDemo();
    this.menu = new Menu([
      {
        label: 'LUTA RÁPIDA',
        hero: true,
        icon: '⚔',
        badge: 'DIRETO',
        value: () => {
          const q = quickPick();
          return `${CHARS[q.p1].glyph} ${CHARS[q.p1].short}  ×  ${CHARS[q.p2].short} ${CHARS[q.p2].glyph}   ·   ${STAGES[q.stage].name}`;
        },
        action: () => quickFight(),
      },
      { label: 'LUTAR CONTRA A CPU', icon: '◈', sub: 'Escolha seu mestre e enfrente 9 níveis de IA', action: () => Screens.go(SelectScreen, { mode: 'cpu' }) },
      { label: '2 JOGADORES', icon: '❖', sub: 'Duelo local na mesma tela (teclado ou controles)', action: () => Screens.go(SelectScreen, { mode: 'versus' }) },
      { label: 'MODO TREINO', icon: '⌖', sub: 'Hitboxes, dados de quadros e barra infinita', action: () => Screens.go(SelectScreen, { mode: 'training' }) },
      { label: 'LISTA DE GOLPES', icon: '巻', glyphFont: true, sub: 'Grimório completo com 49 golpes e boneco vivo', action: () => Screens.push(MoveListScreen, {}) },
      { label: 'OPÇÕES', icon: '⚙', sub: 'Áudio, estilo da IA, dificuldade e impacto visual', action: () => Screens.push(OptionsScreen, {}) },
      { label: 'CONTROLES', icon: '⌨', sub: 'Mapa visual de teclado solo, dividido e controles', action: () => Screens.push(ControlsScreen, {}) },
    ], { accent: '#ff6229', step: 1.12 });
  },
  exit() { Sound.sfxMuted = false; },

  startDemo() {
    const pick = list => list[(Math.random() * list.length) | 0];
    const pool = ROSTER_ORDER.filter(id => CHARS[id]);
    const featured = TITLE_DEMO_FIGHTERS.filter(id => CHARS[id] && ROSTER_ORDER.includes(id));
    const stages = TITLE_DEMO_STAGES.filter(id => STAGE_ORDER.includes(id));
    const a = featured.length ? pick(featured) : pool[0];
    const rivals = pool.filter(id => id !== a);
    const featRivals = featured.filter(id => id !== a);
    const b = Math.random() < 0.55 && featRivals.length ? pick(featRivals) : (rivals.length ? pick(rivals) : a);
    const stage = stages.length ? pick(stages) : pick(STAGE_ORDER);
    const styles = ['aggressive', 'chaotic', 'aggressive'];
    startMatch({ p1: a, p2: b, stage, cpu: [pick(styles), pick(styles)], skipIntro: true, record: false, keepInputMode: true });
    this.demoT = 0;
  },

  update(dtMs, dtReal, nav) {
    this.t += dtReal;
    this.demoT += dtReal;
    this.alpha = runFight(dtMs, dtReal);
    Music.intensity = 1;
    Music.update();
    ScreenFX.step(dtReal);
    HUD.step(G.M, dtReal);
    if (G.M.phase === 'matchEnd' || this.demoT > 38) this.startDemo();
    this.menu.update(nav, dtReal);
  },

  draw(ctx) {
    renderWorld(ctx, G, this.alpha);
    ScreenFX.frameTick();
    const D = Display, K = UI.K, U = UI.U || K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (D.portrait) this.drawPortrait(ctx, D, U);
    else this.drawLandscape(ctx, D, K, U);
  },

  drawLandscape(ctx, D, K, U) {
    const W = D.W, H = D.H;
    // véu oblíquo de laca à esquerda para leitura cristalina, deixando a luta ao vivo limpa à direita
    const topX = W * 0.46, botX = W * 0.41;
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, W * 0.62, 0);
    g.addColorStop(0, 'rgba(9,9,15,0.95)');
    g.addColorStop(0.68, 'rgba(13,12,20,0.88)');
    g.addColorStop(0.88, 'rgba(14,12,18,0.34)');
    g.addColorStop(1, 'rgba(14,12,18,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W * 0.64, H);

    // vinheta leve no topo/base da janela direita
    const vg = ctx.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(8,8,14,0.42)');
    vg.addColorStop(0.18, 'rgba(8,8,14,0)');
    vg.addColorStop(0.78, 'rgba(8,8,14,0)');
    vg.addColorStop(1, 'rgba(8,8,14,0.68)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // lâmina divisória oblíqua de ouro e brasa
    const lg = ctx.createLinearGradient(topX, 0, botX, H);
    lg.addColorStop(0, 'rgba(255,98,41,0)');
    lg.addColorStop(0.25, 'rgba(255,98,41,0.55)');
    lg.addColorStop(0.65, 'rgba(242,184,75,0.42)');
    lg.addColorStop(1, 'rgba(242,184,75,0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = Math.max(1.5, 2.2 * K);
    ctx.beginPath(); ctx.moveTo(topX, 0); ctx.lineTo(botX, H); ctx.stroke();
    ctx.restore();

    if (typeof MenuFX !== 'undefined') MenuFX.embers(ctx, 0, 0, W * 0.46, H, 0.72);

    const cx = W * 0.225;
    const us = Math.max(12, 17 * K);
    if (typeof MenuFX !== 'undefined') MenuFX.emblem(ctx, cx, H * 0.072, us, this.t, TITLE_UPGRADE);
    else UI.text(ctx, TITLE_UPGRADE, cx, H * 0.072, us, '#ffe294', { align: 'center', font: FONT_UI, weight: '800' });

    const ts = Math.min(W * 0.056, 98 * K);
    this.drawLogo(ctx, cx, H * 0.155, ts, W * 0.39);

    const meta = `MOTOR ${ENGINE_VERSION} ${ENGINE_NAME.toUpperCase()}  ·  ${ROSTER_ORDER.length} MESTRES  ·  ${STAGE_ORDER.length} ARENAS`;
    UI.text(ctx, meta, cx, H * 0.232, Math.max(11.5, 15.5 * K), '#dedce8', { align: 'center', font: FONT_UI, weight: '700', maxW: W * 0.39 });

    // deck de modos na coluna esquerda
    const mw = Math.min(W * 0.38, 520 * K);
    const my = H * 0.268;
    const availH = H - my - Math.max(40, 56 * K);
    const ih = Math.min(68 * K, availH / (this.menu.items.length * 1.12));
    this.menu.draw(ctx, cx, my, mw, ih);

    // plaqueta da luta ao vivo no canto superior direito + esteira de glifos no canto inferior direito
    this.drawLiveBadge(ctx, W - 22 * K, 18 * K, Math.max(26, 36 * K), 'right');
    const rx = W * 0.44, rw = W - rx - 22 * K, rh = Math.max(36, 48 * K);
    const ry = H - Math.max(34, 46 * K) - rh - 10 * K;
    this.drawRosterRibbon(ctx, rx, ry, rw, rh, U);

    if (typeof MenuFX !== 'undefined') {
      MenuFX.footer(ctx, D, [['↑↓', 'Escolher modo'], ['Enter', 'Confirmar'], ['Clique', 'Trocar luta ao vivo']], 'toque num modo para jogar');
    }
  },

  drawPortrait(ctx, D, U) {
    const W = D.W, H = D.H;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(8,8,14,0.68)');
    g.addColorStop(0.20, 'rgba(10,10,16,0.30)');
    g.addColorStop(0.32, 'rgba(11,10,18,0.86)');
    g.addColorStop(1, 'rgba(9,8,14,0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (typeof MenuFX !== 'undefined') MenuFX.embers(ctx, 0, H * 0.25, W, H * 0.75, 0.65);

    const cx = W / 2;
    const us = 12 * U;
    if (typeof MenuFX !== 'undefined') MenuFX.emblem(ctx, cx, H * 0.058, us, this.t, TITLE_UPGRADE);
    else UI.text(ctx, TITLE_UPGRADE, cx, H * 0.058, us, '#ffe294', { align: 'center', font: FONT_UI, weight: '800' });

    const ts = W / 7.8;
    this.drawLogo(ctx, cx, H * 0.125, ts, W * 0.88);

    const meta = `MOTOR ${ENGINE_VERSION} ${ENGINE_NAME.toUpperCase()} · ${ROSTER_ORDER.length} MESTRES · ${STAGE_ORDER.length} ARENAS`;
    UI.text(ctx, meta, cx, H * 0.188, 11.2 * U, '#e6e4f0', { align: 'center', font: FONT_UI, weight: '700', maxW: W * 0.9 });

    this.drawLiveBadge(ctx, cx, H * 0.214, 24 * U, 'center');

    const mw = W * 0.88, my = H * 0.264;
    const availH = H * 0.585;
    const ih = Math.min(54 * U, availH / (this.menu.items.length * 1.12));
    this.menu.draw(ctx, cx, my, mw, ih);

    const rh = 34 * U, ry = H - 36 * U - rh - 8 * U;
    this.drawRosterRibbon(ctx, W * 0.06, ry, W * 0.88, rh, U);

    if (typeof MenuFX !== 'undefined') {
      MenuFX.footer(ctx, D, [['↑↓', 'Escolher'], ['Enter', 'Confirmar']], 'toque para escolher');
    }
  },

  drawLogo(ctx, cx, cy, ts, maxW) {
    const pulse = 1 + 0.012 * Math.sin(this.t * 2.4);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-2.4 * DEG);
    ctx.scale(pulse, pulse);
    ctx.font = `${Math.round(ts)}px ${FONT_DISPLAY}`;
    const tw = ctx.measureText('TRAÇOS DE FÚRIA').width || 1;
    const fit = Math.min(1, maxW / (tw + ts * 0.7));
    ctx.scale(fit, fit);
    UI.stroke(ctx, -tw / 2 - ts * 0.42 + 4, -ts * 0.38 + 5, tw + ts * 0.84, ts * 0.76, 'rgba(8,8,12,0.8)', 0.42, 4);
    UI.stroke(ctx, -tw / 2 - ts * 0.42, -ts * 0.40, tw + ts * 0.84, ts * 0.76, '#d42a3a', 0.42, 5);
    UI.stroke(ctx, -tw / 2 - ts * 0.18, ts * 0.30, tw * 0.76, Math.max(3, ts * 0.095), '#f2b84b', 0.55);
    UI.text(ctx, 'TRAÇOS DE FÚRIA', 0, 0, ts, '#ffffff', { align: 'center', stroke: '#141418', strokeW: ts * 0.1 });
    ctx.restore();
  },

  drawLiveBadge(ctx, anchorX, y, h, align = 'right') {
    if (!G.M || !G.M.fighters) return;
    const [A, B] = G.M.fighters;
    const cA = CHARS[A.char], cB = CHARS[B.char];
    const stName = G.stage ? G.stage.name.toUpperCase() : '';
    const txt = `AO VIVO  ·  ${cA.short} × ${cB.short}  ·  ${stName}`;
    const fs = h * 0.44;
    ctx.font = `700 ${Math.round(fs)}px ${FONT_UI}`;
    const w = Math.ceil(ctx.measureText(txt).width + h * 1.65);
    const x = align === 'right' ? anchorX - w : anchorX - w / 2;
    UI.panel(ctx, x, y, w, h, { fill: 'rgba(12,12,18,0.84)', border: 'rgba(242,184,75,0.38)', cut: h * 0.26, shadow: false });
    const dotR = h * 0.14;
    ctx.fillStyle = 0.5 + 0.5 * Math.sin(this.t * 5) > 0.25 ? '#ff6229' : '#ffe294';
    ctx.beginPath(); ctx.arc(x + h * 0.52, y + h * 0.5, dotR, 0, TAU); ctx.fill();
    UI.text(ctx, txt, x + h * 0.88, y + h * 0.53, fs, '#f2f0f8', { font: FONT_UI, weight: '700' });
    UI.hit(x, y, w, h, () => { Sound.sfx('uiMove', 0.8); this.startDemo(); });
  },

  // esteira contínua dos glifos do elenco: sempre grande, nítida e independente de ter 44 ou 50+ mestres
  drawRosterRibbon(ctx, x, y, w, h, U) {
    const list = ROSTER_ORDER.filter(id => CHARS[id]);
    if (!list.length) return;
    UI.panel(ctx, x, y, w, h, { fill: 'rgba(12,11,18,0.82)', border: 'rgba(242,184,75,0.24)', cut: h * 0.24, shadow: false });
    ctx.save();
    UI.chamfer(ctx, x + 2, y + 2, w - 4, h - 4, h * 0.22);
    ctx.clip();
    const cell = h * 0.92;
    const loopW = list.length * cell;
    const off = (this.t * 24 * U) % loopW;
    const count = Math.ceil(w / cell) + 2;
    const first = Math.floor(off / cell);
    for (let k = -1; k < count; k++) {
      const idx = ((first + k) % list.length + list.length) % list.length;
      const C = CHARS[list[idx]];
      const gx = x + k * cell - (off % cell) + cell * 0.5;
      const gy = y + h * 0.5;
      ctx.fillStyle = 'rgba(24,22,34,0.92)';
      ctx.beginPath(); ctx.arc(gx, gy, h * 0.34, 0, TAU); ctx.fill();
      ctx.strokeStyle = C.look.accent || '#f2b84b';
      ctx.lineWidth = Math.max(1, 1.2 * U);
      ctx.stroke();
      UI.text(ctx, C.glyph, gx, gy + 1, h * 0.44, C.look.accent || '#ffffff', { align: 'center', font: GLYPH_FONT });
    }
    ctx.restore();
  },
};

// ---------- opções ----------
const OptionsScreen = {
  enter() {
    const S = Settings.data;
    const pct = v => `${Math.round(v * 100)}%`;
    const styles = ['aggressive', 'defensive', 'chaotic'];
    this.menu = new Menu([
      { label: 'ESTILO DA MÚSICA', value: () => (S.music === 'phonk' ? 'PHONK' : 'TAIKO DO CENÁRIO'), change: () => { S.music = S.music === 'phonk' ? 'auto' : 'phonk'; Settings.save(); Music.stop(true); Music.start(G.stage.id); } },
      { label: 'VOLUME DA MÚSICA', meter: () => S.musicVol, value: () => pct(S.musicVol), change: d => { S.musicVol = clamp(Math.round((S.musicVol + d * 0.1) * 10) / 10, 0, 1); Settings.save(); } },
      { label: 'VOLUME DOS EFEITOS', meter: () => S.sfxVol, value: () => pct(S.sfxVol), change: d => { S.sfxVol = clamp(Math.round((S.sfxVol + d * 0.1) * 10) / 10, 0, 1); Settings.save(); } },
      { label: 'ESTILO DA CPU', value: () => AI_STYLES[S.ai].name.toUpperCase(), change: d => { S.ai = styles[(styles.indexOf(S.ai) + d + 3) % 3]; Settings.save(); } },
      { label: 'DIFICULDADE DA CPU', value: () => { const n = aiLevelKey(S.level, AI_LEVEL_DEFAULT); return `${n} · ${AI_LEVELS[n].name.toUpperCase()}`; }, change: d => { const L = AI_LEVEL_ORDER; S.level = L[(L.indexOf(aiLevelKey(S.level, AI_LEVEL_DEFAULT)) + d + L.length) % L.length]; Settings.save(); } },
      { label: 'MOSTRAR FPS', bool: () => !!S.fps, value: () => (S.fps ? 'SIM' : 'NÃO'), change: () => { S.fps = !S.fps; Settings.save(); }, action: () => { S.fps = !S.fps; Settings.save(); } },
      { label: 'QUADROS DE IMPACTO', bool: () => S.flashes !== false, value: () => (S.flashes !== false ? 'SIM' : 'NÃO'), change: () => { S.flashes = S.flashes === false; Settings.save(); }, action: () => { S.flashes = S.flashes === false; Settings.save(); } },
      { label: 'VIBRAÇÃO DO CONTROLE', bool: () => S.rumble !== false, value: () => (S.rumble !== false ? 'SIM' : 'NÃO'), change: () => { S.rumble = S.rumble === false; Settings.save(); }, action: () => { S.rumble = S.rumble === false; Settings.save(); } },
      { label: 'TROCAR CONTROLES P1 / P2', value: () => Input.status().join('  ·  ') || 'NENHUM', change: () => Input.swapPads(), action: () => Input.swapPads() },
      { label: 'CONCLUIR E VOLTAR', icon: '◁', action: () => Screens.pop() },
    ], { back: () => Screens.pop(), accent: '#ff6229', step: 1.11 });
  },
  update(dtMs, dtReal, nav) { this.menu.update(nav, dtReal); Music.update(); },
  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (typeof MenuFX !== 'undefined') MenuFX.backdrop(ctx, D, { emberAlpha: 0.55 });
    else { ctx.fillStyle = 'rgba(12,12,18,0.92)'; ctx.fillRect(0, 0, D.W, D.H); }

    const px = D.portrait ? D.W * 0.04 : D.W * 0.045;
    const btnH = D.portrait ? 28 * U : Math.max(26, 36 * K);
    UI.button(ctx, '◀ VOLTAR', px, 14 * U, btnH * 3.7, btnH, 'rgba(32,30,44,0.92)', () => { Sound.sfx('uiBack', 1); Screens.pop(); }, { size: 0.46 });

    const headS = D.portrait ? D.W / 10.5 : Math.min(82 * K, D.H * 0.105);
    const headY = D.portrait ? D.H * 0.095 : D.H * 0.10;
    UI.title(ctx, 'OPÇÕES', D.W / 2, headY, headS, '#d42a3a');

    const n = this.menu.items.length;
    const w = D.portrait ? D.W * 0.88 : Math.min(D.W * 0.68, 880 * K);
    const topY = headY + headS * 0.68;
    const botPad = D.portrait ? 48 * U : Math.max(42, 58 * K);
    const availH = D.H - topY - botPad;
    const ih = Math.min(D.portrait ? 50 * U : 56 * K, availH / (n * 1.11));
    const listH = n * ih * 1.11 - ih * 0.11;
    const pad = D.portrait ? 12 * U : 18 * K;
    UI.panel(ctx, (D.W - w) / 2 - pad, topY - pad * 0.7, w + pad * 2, listH + pad * 1.4, {
      accent: '#f2b84b', border: 'rgba(242,184,75,0.28)', cut: 12 * U,
    });
    this.menu.draw(ctx, D.W / 2, topY, w, ih);

    if (typeof MenuFX !== 'undefined') {
      MenuFX.footer(ctx, D, [['↑↓', 'Navegar'], ['←→', 'Ajustar valor'], ['Enter', 'Alternar'], ['Esc', 'Voltar']], 'toque para alternar · Voltar no topo');
    }
  },
};

// ---------- controles ----------
const ControlsScreen = {
  enter(o) { this.o = o; },
  update(dtMs, dtReal, nav) {
    Music.update();
    if (nav.back || nav.ok || nav.start) { Sound.sfx('uiBack', 1); Screens.pop(); }
  },
  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (typeof MenuFX !== 'undefined') MenuFX.backdrop(ctx, D, { emberAlpha: 0.45 });
    else { ctx.fillStyle = 'rgba(12,12,18,0.95)'; ctx.fillRect(0, 0, D.W, D.H); }

    UI.hit(0, 0, D.W, D.H, () => { Sound.sfx('uiBack', 1); Screens.pop(); });
    const px = D.portrait ? D.W * 0.04 : D.W * 0.04;
    const btnH = D.portrait ? 28 * U : Math.max(26, 36 * K);
    UI.button(ctx, '◀ VOLTAR', px, 12 * U, btnH * 3.7, btnH, 'rgba(32,30,44,0.92)', () => { Sound.sfx('uiBack', 1); Screens.pop(); }, { size: 0.46 });

    const headS = D.portrait ? D.W / 11 : Math.min(76 * K, D.H * 0.098);
    const headY = D.portrait ? D.H * 0.075 : D.H * 0.082;
    UI.title(ctx, 'CONTROLES', D.W / 2, headY, headS, '#d42a3a');

    const padStatus = Input.status().length ? Input.status().join('  ·  ') : 'Nenhum gamepad conectado (aperte um botão para ativar)';
    const cards = [
      {
        title: '1 JOGADOR · TECLADO SOLO',
        accent: '#ff6229',
        rows: [
          [['A / D', 'Andar'], ['W', 'Pular (2× ar)'], ['S', 'Baixo'], ['Shift', 'Dash']],
          [['J', 'Leve'], ['K', 'Pesado (segure=carga)'], ['L', 'Chute'], ['I', 'Especial']],
          [['U / Espaço', 'Bloquear (no tempo = Aparo)'], ['O', 'Supremo'], ['Esc', 'Pausa']],
        ],
      },
      {
        title: '2 JOGADORES · TECLADO DIVIDIDO',
        accent: '#f2b84b',
        rows: [
          [['J1', 'WASD mover'], ['F', 'Leve'], ['G', 'Pesado'], ['H', 'Chute']],
          [['T', 'Especial'], ['R', 'Bloquear'], ['Y', 'Supremo'], ['V', 'Dash']],
          [['J2', 'Setas mover'], ['J K L', 'Golpes'], ['I U O M', 'Esp / Bloq / Sup / Dash']],
        ],
      },
      {
        title: 'DIREÇÕES, PAREDE & DEFESA',
        accent: '#5fd6d0',
        bullets: [
          'Cada golpe muda com a direção: parado · → · ↑ · ↓ · ← · no ar · ↓ no ar.',
          'Dash no ar: aperte 2× a direção ou o botão de Dash.',
          'Parede: pule nela e segure a direção para deslizar; pule de novo para rebater.',
          'Aparo Perfeito: toque em Bloquear no instante exato do impacto.',
        ],
      },
      {
        title: 'SISTEMA DE COMBOS FLUIDOS',
        accent: '#d42a3a',
        bullets: [
          'Repita 3× a mesma direção com Leve ou Chute acertando o alvo.',
          'Destinos: → arremessa · ↓ derruba · ↑ sobe junto · ← troca de lado.',
          'Cadeia livre: Leve › Chute › Pesado › Especial emendam entre si.',
          'Queda rápida: aperte um botão ao tocar o chão para rolar.',
        ],
      },
    ];

    const topY = headY + headS * 0.68;
    const footH = D.portrait ? 42 * U : Math.max(36, 48 * K);
    const availH = D.H - topY - footH - 8 * U;

    if (D.portrait) {
      const gap = 8 * U, w = D.W - px * 2;
      const ch = (availH - gap * 4) / 5;
      cards.forEach((c, idx) => this.drawInfoCard(ctx, px, topY + idx * (ch + gap), w, ch, c, U, true));
      this.drawPadCard(ctx, px, topY + 4 * (ch + gap), w, ch, padStatus, U, true);
    } else {
      const gapX = 16 * K, gapY = 12 * K, w = D.W - px * 2;
      const padH = availH * 0.255;
      const gridH = availH - padH - gapY;
      const cw = (w - gapX) / 2, ch = (gridH - gapY) / 2;
      cards.forEach((c, idx) => {
        const col = idx % 2, row = idx >> 1;
        this.drawInfoCard(ctx, px + col * (cw + gapX), topY + row * (ch + gapY), cw, ch, c, U, false);
      });
      this.drawPadCard(ctx, px, topY + gridH + gapY, w, padH, padStatus, U, false);
    }

    if (typeof MenuFX !== 'undefined') {
      MenuFX.footer(ctx, D, [['Enter / Esc', 'Voltar ao menu']], 'toque em qualquer lugar para voltar');
    }
  },

  drawInfoCard(ctx, x, y, w, h, card, U, portrait) {
    UI.panel(ctx, x, y, w, h, { accent: card.accent, border: 'rgba(242,184,75,0.24)', cut: 10 * U });
    const pad = portrait ? 10 * U : 14 * U;
    const tfs = Math.min(h * 0.16, portrait ? 13.5 * U : 18 * U);
    UI.text(ctx, card.title, x + pad, y + pad + tfs * 0.42, tfs, '#ffe294', { font: FONT_UI, weight: '800', maxW: w - pad * 2 });
    const bodyY = y + pad + tfs * 1.35;
    const bodyH = h - (bodyY - y) - pad * 0.6;

    if (card.rows) {
      const rh = bodyH / card.rows.length;
      const kh = Math.min(rh * 0.72, portrait ? 17 * U : 22 * U);
      const lfs = kh * 0.56;
      card.rows.forEach((row, rIdx) => {
        let rx = x + pad;
        const ry = bodyY + rIdx * rh + rh * 0.48;
        for (const [key, desc] of row) {
          if (rx > x + w - pad - 30 * U) break;
          const kw = UI.keycap(ctx, key, rx, ry - kh / 2, kh);
          rx += kw + 5 * U;
          ctx.font = `600 ${Math.round(lfs)}px ${FONT_UI}`;
          const dw = ctx.measureText(desc).width;
          const maxRem = Math.max(20, x + w - pad - rx);
          UI.text(ctx, desc, rx, ry, lfs, '#e8e6f2', { font: FONT_UI, weight: '600', maxW: maxRem });
          rx += Math.min(dw, maxRem) + (portrait ? 9 * U : 13 * U);
        }
      });
    } else if (card.bullets) {
      const bfs = Math.min(bodyH / (card.bullets.length * 1.45), portrait ? 10.8 * U : 15 * U);
      ctx.font = `600 ${Math.round(bfs)}px ${FONT_UI}`;
      let cy = bodyY + bfs * 0.45;
      for (const b of card.bullets) {
        const lines = UI.wrap(ctx, b, w - pad * 2 - bfs * 1.2).slice(0, 2);
        if (cy + lines.length * bfs * 1.18 > y + h - 4 * U) break;
        UI.text(ctx, '◆', x + pad, cy, bfs * 0.78, card.accent, { font: FONT_UI, weight: '800' });
        lines.forEach((ln, li) => {
          UI.text(ctx, ln, x + pad + bfs * 1.15, cy + li * bfs * 1.16, bfs, '#e6e4f0', { font: FONT_UI, weight: '600', maxW: w - pad * 2 - bfs * 1.2 });
        });
        cy += lines.length * bfs * 1.22 + bfs * 0.22;
      }
    }
  },

  drawPadCard(ctx, x, y, w, h, statusText, U, portrait) {
    UI.panel(ctx, x, y, w, h, { accent: '#b48cff', border: 'rgba(242,184,75,0.26)', cut: 10 * U });
    const pad = portrait ? 10 * U : 14 * U;
    const tfs = Math.min(h * 0.20, portrait ? 13 * U : 17.5 * U);
    UI.text(ctx, 'CONTROLES · DUALSENSE & XBOX', x + pad, y + pad + tfs * 0.4, tfs, '#ffe294', { font: FONT_UI, weight: '800' });
    if (!portrait) {
      UI.text(ctx, statusText, x + w - pad, y + pad + tfs * 0.4, tfs * 0.78, '#c6c4d6', { align: 'right', font: FONT_UI, weight: '600', maxW: w * 0.54 });
    }
    const map = [
      ['LEVE', PAD_LABELS.ps.L, PAD_LABELS.xbox.L],
      ['PESADO', PAD_LABELS.ps.H, PAD_LABELS.xbox.H],
      ['CHUTE', PAD_LABELS.ps.K, PAD_LABELS.xbox.K],
      ['ESPECIAL', PAD_LABELS.ps.S, PAD_LABELS.xbox.S],
      ['BLOQUEIO', 'R1', 'RB'],
      ['DASH', PAD_LABELS.ps.D, PAD_LABELS.xbox.D],
      ['SUPREMO', PAD_LABELS.ps.X, PAD_LABELS.xbox.X],
    ];
    const gy = y + pad + tfs * 1.25;
    const gh = h - (gy - y) - pad * 0.55;
    const cw = (w - pad * 2) / map.length;
    map.forEach(([act, ps, xb], i) => {
      const cx = x + pad + i * cw + cw / 2;
      const afs = Math.min(gh * 0.28, cw * 0.22, portrait ? 9.5 * U : 13 * U);
      UI.text(ctx, act, cx, gy + gh * 0.2, afs, '#bdbbc9', { align: 'center', font: FONT_UI, weight: '700', maxW: cw - 4 });
      const ph = Math.min(gh * 0.44, portrait ? 18 * U : 24 * U);
      UI.pill(ctx, `${ps} · ${xb}`, cx - (cw * 0.86) / 2, gy + gh * 0.44, ph, 'rgba(36,33,52,0.95)', '#ffffff', {
        w: cw * 0.86, border: 'rgba(180,140,255,0.42)', fontK: 0.54,
      });
    });
  },
};

SCREENS.title = TitleScreen;
SCREENS.options = OptionsScreen;
SCREENS.controls = ControlsScreen;
