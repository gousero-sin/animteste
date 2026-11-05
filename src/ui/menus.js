// Tela de título (com uma luta de demonstração ao fundo), opções e controles.
'use strict';

const ROSTER_ORDER = ['ice', 'storm', 'reaper', 'lava', 'ninja', 'monk', 'wind', 'exorcist', 'infernal', 'capoeira', 'ronin', 'puppeteer'];

const TitleScreen = {
  enter() {
    this.t = 0;
    this.demoT = 0;
    this.alpha = 1;
    Sound.sfxMuted = true;
    this.startDemo();
    this.menu = new Menu([
      { label: 'LUTAR CONTRA A CPU', action: () => Screens.go(SelectScreen, { mode: 'cpu' }) },
      { label: '2 JOGADORES', action: () => Screens.go(SelectScreen, { mode: 'versus' }) },
      { label: 'MODO TREINO', action: () => Screens.go(SelectScreen, { mode: 'training' }) },
      { label: 'OPÇÕES', action: () => Screens.push(OptionsScreen, {}) },
      { label: 'CONTROLES', action: () => Screens.push(ControlsScreen, {}) },
    ]);
  },
  exit() { Sound.sfxMuted = false; },
  startDemo() {
    const a = ROSTER_ORDER[(Math.random() * 6) | 0];
    let b = ROSTER_ORDER[(Math.random() * 6) | 0];
    if (b === a) b = ROSTER_ORDER[(ROSTER_ORDER.indexOf(a) + 1 + ((Math.random() * 5) | 0)) % 6];
    const styles = ['aggressive', 'chaotic', 'aggressive'];
    startMatch({ p1: a, p2: b, stage: STAGE_ORDER[(Math.random() * 3) | 0], cpu: [styles[(Math.random() * 3) | 0], styles[(Math.random() * 3) | 0]], skipIntro: true, record: false, keepInputMode: true });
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
    const D = Display, V = D.view, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // véu para leitura
    const g = ctx.createLinearGradient(0, 0, 0, D.H);
    g.addColorStop(0, 'rgba(12,12,18,0.55)');
    g.addColorStop(0.45, 'rgba(12,12,18,0.25)');
    g.addColorStop(1, 'rgba(12,12,18,0.75)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, D.W, D.H);
    const cx = D.W / 2;
    const portrait = D.portrait;
    const ty = portrait ? D.H * 0.14 : D.H * 0.2;
    const ts = (portrait ? D.W / 7.5 : Math.min(D.W / 9, 190 * K));
    // logotipo: duas pinceladas e o nome
    const pulse = 1 + 0.015 * Math.sin(this.t * 2.2);
    ctx.save();
    ctx.translate(cx, ty);
    ctx.rotate(-3 * DEG);
    ctx.scale(pulse, pulse);
    ctx.font = `${Math.round(ts)}px ${FONT_DISPLAY}`;
    const tw = ctx.measureText('TRAÇOS DE FÚRIA').width;
    const sw = Math.min(tw, D.W * 0.92);
    UI.stroke(ctx, -sw / 2 - ts * 0.5, -ts * 0.42, sw + ts, ts * 0.78, '#d42a3a', 0.45, 6);
    UI.stroke(ctx, -sw / 2 - ts * 0.2, ts * 0.32, sw * 0.7, ts * 0.12, '#141418', 0.6);
    ctx.font = `${Math.round(ts)}px ${FONT_DISPLAY}`;
    const fit = Math.min(1, (D.W * 0.92) / tw);
    ctx.scale(fit, fit);
    UI.text(ctx, 'TRAÇOS DE FÚRIA', 0, 0, ts, '#ffffff', { align: 'center', stroke: '#141418', strokeW: ts * 0.09 });
    ctx.restore();
    UI.text(ctx, 'luta de bonecos palito · versão 2.0', cx, ty + ts * 0.75, Math.max(14, ts * 0.2), '#f0f0f0', { align: 'center', font: FONT_UI, weight: '600' });
    // glifos do elenco
    const gs = Math.max(22, ts * 0.32), gy = ty + ts * 1.18;
    ROSTER_ORDER.forEach((id, i) => {
      const C = CHARS[id];
      const x = cx + (i - (ROSTER_ORDER.length - 1) / 2) * gs * 1.45;
      const bob = Math.sin(this.t * 2 + i) * 3 * K;
      ctx.fillStyle = 'rgba(14,14,20,0.8)';
      ctx.beginPath(); ctx.arc(x, gy + bob, gs * 0.62, 0, TAU); ctx.fill();
      ctx.font = `${Math.round(gs * 0.8)}px ${GLYPH_FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = C.look.accent;
      ctx.fillText(C.glyph, x, gy + bob + 2);
    });
    // em paisagem o menu fica à esquerda para a luta de demonstração aparecer no centro
    const ih = (portrait ? D.W / 13 : 54 * K), w = portrait ? D.W * 0.86 : Math.min(D.W * 0.3, 470 * K);
    const total = this.menu.items.length * ih * 1.18;
    const mx = portrait ? cx : D.W * 0.04 + w / 2, my = portrait ? D.pad.y + (D.pad.h - total) * 0.4 : D.H * 0.5;
    this.menu.draw(ctx, mx, my, w, ih);
    UI.text(ctx, Touch.isTouchDevice() ? 'toque para escolher' : '↑ ↓ escolher · Enter confirmar · Esc voltar', cx, D.H - Math.max(26, 34 * K), Math.max(13, 18 * K), 'rgba(240,240,240,0.8)', { align: 'center', font: FONT_UI, weight: '600' });
  },
};

// ---------- opções ----------
const OptionsScreen = {
  enter() {
    const S = Settings.data;
    const pct = v => `${Math.round(v * 100)}%`;
    const styles = ['aggressive', 'defensive', 'chaotic'];
    this.menu = new Menu([
      { label: 'MÚSICA', value: () => (S.music === 'phonk' ? 'PHONK' : 'TAIKO DO CENÁRIO'), change: () => { S.music = S.music === 'phonk' ? 'auto' : 'phonk'; Settings.save(); Music.stop(true); Music.start(G.stage.id); } },
      { label: 'VOLUME DA MÚSICA', value: () => pct(S.musicVol), change: d => { S.musicVol = clamp(Math.round((S.musicVol + d * 0.1) * 10) / 10, 0, 1); Settings.save(); } },
      { label: 'VOLUME DOS EFEITOS', value: () => pct(S.sfxVol), change: d => { S.sfxVol = clamp(Math.round((S.sfxVol + d * 0.1) * 10) / 10, 0, 1); Settings.save(); } },
      { label: 'IA', value: () => AI_STYLES[S.ai].name.toUpperCase(), change: d => { S.ai = styles[(styles.indexOf(S.ai) + d + 3) % 3]; Settings.save(); } },
      { label: 'DIFICULDADE', value: () => (AI_LEVELS[S.level] || AI_LEVELS.dificil).name.toUpperCase(), change: d => { const L = AI_LEVEL_ORDER; S.level = L[(Math.max(0, L.indexOf(S.level)) + d + L.length) % L.length]; Settings.save(); } },
      { label: 'MOSTRAR FPS', value: () => (S.fps ? 'SIM' : 'NÃO'), change: () => { S.fps = !S.fps; Settings.save(); }, action: () => { S.fps = !S.fps; Settings.save(); } },
      { label: 'VOLTAR', action: () => Screens.pop() },
    ], { back: () => Screens.pop() });
  },
  update(dtMs, dtReal, nav) { this.menu.update(nav, dtReal); Music.update(); },
  draw(ctx) {
    const D = Display, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(12,12,18,0.78)';
    ctx.fillRect(0, 0, D.W, D.H);
    UI.title(ctx, 'OPÇÕES', D.W / 2, D.H * 0.17, (D.portrait ? D.W / 9 : 110 * K));
    const ih = D.portrait ? D.W / 13 : 58 * K, w = D.portrait ? D.W * 0.9 : Math.min(D.W * 0.62, 820 * K);
    this.menu.draw(ctx, D.W / 2, D.H * 0.3, w, ih);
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
    const D = Display, K = UI.K;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = 'rgba(12,12,18,0.9)';
    ctx.fillRect(0, 0, D.W, D.H);
    const fs = D.portrait ? D.W / 34 : 21 * K;
    UI.title(ctx, 'CONTROLES', D.W / 2, D.H * 0.1, (D.portrait ? D.W / 10 : 96 * K));
    const cols = [
      ['UM JOGADOR (TECLADO)', ['A / D — andar · W — pular (2× no ar)', 'S — baixo', '2× direção ou Shift — dash (também no ar)', 'J — leve  ·  K — pesado (segure = carga)', 'L — chute  ·  I — especial', 'U ou Espaço — bloquear', 'bloquear no tempo exato = APARO', 'O (ou I+K) — supremo (barra cheia)', 'Esc ou P — pausa']],
      ['DOIS JOGADORES (TECLADO)', ['P1: WASD · F leve · G pesado · H chute', 'P1: T especial · R bloquear · Y supremo', 'P1: V dash', 'P2: setas · J leve · K pesado · L chute', 'P2: I especial · U bloquear · O supremo', 'P2: M dash', 'ou um gamepad por jogador']],
      ['DIREÇÕES E MOVIMENTO', ['cada botão muda com a direção:', 'parado · → · ↑ · ↓ · ← · no ar · ↓ no ar', 'ex.: ← + chute = chute giratório', 'dash no ar: 2× direção ou dash', 'parede: pule nela e segure a direção', 'para deslizar · pule de novo = pulo na parede', 'Monge do Vento: 3 pulos; segure ↑ caindo = plana', 'gamepad: X leve · Y pesado · A chute · B especial']],
      ['COMBOS', ['repita a mesma entrada 3× (leve ou chute):', 'parado · → · ↓ · ↑ · ← — cada um tem a sua', '3ª acertando = COMBO FLUIDO daquela direção', '→ arremessa · ↓ derruba · ↑ sobe junto · ← troca de lado', 'misture: → leve › ↓ leve › ↓ leve também vale', 'golpes emendam: leve › chute › pesado › especial', 'mergulho com ↓ + chute quica no alvo', 'rolamento: aperte um botão ao cair']],
    ];
    const n = cols.length;
    const portrait = D.portrait;
    const cw = portrait ? D.W * 0.9 : D.W * 0.9 / n;
    // linhas largas quebram dentro da coluna (a continuação entra recuada); a fonte só encolhe um pouco
    const lf = portrait ? fs : fs * 0.86;
    ctx.font = `600 ${Math.round(lf)}px ${FONT_UI}`;
    const wrap = (text, maxW) => {
      const out = [];
      let cur = '';
      for (const w of text.split(' ')) {
        const next = cur ? cur + ' ' + w : w;
        if (cur && ctx.measureText(next).width > maxW) { out.push(cur); cur = '   ' + w; } else cur = next;
      }
      return out.concat(cur ? [cur] : []);
    };
    let py = D.H * 0.17;
    cols.forEach(([title, lines], i) => {
      const x = portrait ? D.W * 0.05 : D.W * 0.05 + i * cw;
      const y = portrait ? py : D.H * 0.22;
      UI.stroke(ctx, x, y - fs * 1.1, cw - fs, fs * 1.6, '#d42a3a', 0.3);
      UI.text(ctx, title, x + fs * 0.6, y - fs * 0.3, fs * 1.05, '#ffffff', {});
      ctx.font = `600 ${Math.round(lf)}px ${FONT_UI}`;
      const rows = lines.flatMap(l => wrap(l, cw - fs * 1.6));
      rows.forEach((l, k) => UI.text(ctx, l, x + fs * 0.4, y + fs * 1.4 + k * lf * 1.45, lf, '#e8e8ec', { font: FONT_UI, weight: '600' }));
      py += fs * 3 + rows.length * lf * 1.45;
    });
    UI.text(ctx, Touch.isTouchDevice() ? 'toque para voltar' : 'Enter / Esc para voltar', D.W / 2, D.H - 40 * K, Math.max(13, 20 * K), 'rgba(240,240,240,0.8)', { align: 'center', font: FONT_UI, weight: '600' });
    UI.hit(0, 0, D.W, D.H, () => Screens.pop());
  },
};
SCREENS.title = TitleScreen;
SCREENS.options = OptionsScreen;
SCREENS.controls = ControlsScreen;
