// Tela de título (tema neochinês: folha de papel rasgada sobre a luta ao vivo), opções com nota e mapa de controles.
'use strict';

const ROSTER_ORDER = ['ice', 'geleira', 'storm', 'reaper', 'lava', 'ninja', 'monk', 'monolito', 'wind', 'vendaval', 'nevoa', 'cerracao', 'exorcist', 'infernal', 'capoeira', 'ronin', 'puppeteer', 'chrono', 'hex', 'gate', 'hood', 'crown', 'constantino', 'destiny', 'tide', 'dream', 'vesper', 'ink', 'spark', 'zui', 'jian', 'huli', 'yong', 'smeu', 'shen', 'edict', 'holy', 'pulsar', 'nauta', 'astra', 'peri', 'sigma', 'alga', 'koi', 'crab', 'ipu', 'levi', 'pirra', 'vitra', 'merc', 'kane', 'pavio', 'sanctum', 'magnus', 'dormam', 'samael', 'decker', 'flux', 'ikra', 'ann', 'roux', 'emiscero', 'vivia', 'delirio', 'zebunda', 'perseguida', 'bento', 'lina', 'pujithy', 'bianlian', 'weiqi', 'filo', 'sibila', 'lentera', 'samra', 'micelia'];

// Leva das Mergies + Crisol: mestres e arenas em destaque na demonstração ao vivo do título
const TITLE_DEMO_FIGHTERS = ['sanctum', 'magnus', 'dormam', 'samael', 'decker', 'destiny', 'crown', 'constantino', 'pirra', 'vitra', 'merc', 'kane', 'pavio'];
const TITLE_DEMO_STAGES = ['santuario', 'lux', 'lava', 'abismo', 'necropole', 'beco', 'conves', 'recife', 'quebramar', 'acrecao'];
const TITLE_UPGRADE = 'THE EMBER CRUCIBLE';
const MUSIC_STYLE_LABEL = { auto: 'GRAVADA', synth: 'SINTETIZADA', phonk: 'PHONK' };
const MUSIC_STYLE_NEXT = { auto: 'synth', synth: 'phonk', phonk: 'auto' };

const TITLE_LOGO = 'TRAÇOS DE FÚRIA';
const TITLE_SEAL = '怒';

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
        seal: '戰',
        badge: 'DIRETO',
        value: () => {
          const q = quickPick();
          return `${CHARS[q.p1].short} × ${CHARS[q.p2].short}  ·  ${STAGES[q.stage].name}`;
        },
        action: () => quickFight(),
      },
      { label: 'CONTRA A CPU', seal: '敵', sub: 'Escolha seu mestre e enfrente 9 níveis de IA', action: () => Screens.go(SelectScreen, { mode: 'cpu' }) },
      { label: '2 JOGADORES', seal: '對', sub: 'Duelo local na mesma tela, teclado ou controles', action: () => Screens.go(SelectScreen, { mode: 'versus' }) },
      { label: 'MODO TREINO', seal: '練', sub: 'Hitboxes, quadros e barra infinita', action: () => Screens.go(SelectScreen, { mode: 'training' }) },
      { label: 'LISTA DE GOLPES', seal: '譜', sub: 'Grimório de cada mestre com o boneco vivo', action: () => Screens.push(MoveListScreen, {}) },
      { label: 'OPÇÕES', seal: '設', sub: 'Áudio, CPU, imagem e controles', action: () => Screens.push(OptionsScreen, {}) },
      { label: 'CONTROLES', seal: '控', sub: 'Teclado solo, dividido e controles', action: () => Screens.push(ControlsScreen, {}) },
    ], { step: 1.1, subOnFocus: true });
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

  // paisagem: folha de papel rasgada à esquerda (≈43%) e a luta ao vivo limpa à direita
  drawLandscape(ctx, D, K, U) {
    const W = D.W, H = D.H, N = NEO.C, sheetW = Math.min(W * 0.43, H * 0.92);
    NEO.tornSheet(ctx, 0, 0, sheetW, H, 'right', 13);
    const vg = ctx.createLinearGradient(0, H * 0.7, 0, H);
    vg.addColorStop(0, 'rgba(21,18,15,0)');
    vg.addColorStop(1, 'rgba(21,18,15,0.45)');
    ctx.fillStyle = vg;
    ctx.fillRect(sheetW, H * 0.7, W - sheetW, H * 0.3);
    MenuFX.embers(ctx, 0, 0, sheetW, H, 0.55);

    const left = sheetW * 0.11, colW = sheetW * 0.8;
    NEO.text(ctx, TITLE_UPGRADE, left, H * 0.075, Math.max(12, 18 * K), N.inkMid, { fam: 'cond', weight: '700', track: 0.26 });
    const logoBottom = this.drawLogo(ctx, left, H * 0.12, Math.min(sheetW * 0.19, 104 * K), colW);
    const meta = `${ROSTER_ORDER.length} MESTRES  ·  ${STAGE_ORDER.length} ARENAS  ·  MOTOR ${ENGINE_VERSION} ${ENGINE_NAME.toUpperCase()}`;
    NEO.text(ctx, meta, left, logoBottom + 20 * K, Math.max(12, 18 * K), N.inkMid, { fam: 'cond', weight: '700', track: 0.12, maxW: colW });

    const my = logoBottom + 52 * K, availH = H - my - Math.max(44, 64 * K);
    const ih = Math.min(66 * K, availH / (this.menu.items.length * 1.1));
    this.menu.draw(ctx, left - ih * 0.2, my, colW + ih * 0.2, ih, 'left');

    this.drawLiveBadge(ctx, W - 24 * K, 22 * K, Math.max(28, 40 * K), 'right');
    const rh = Math.max(36, 50 * K), rx = sheetW + 40 * K, rw = W - rx - 24 * K;
    this.drawRosterRibbon(ctx, rx, H - Math.max(36, 50 * K) - rh - 14 * K, rw, rh, U);
    MenuFX.footer(ctx, D, [{ key: '↑↓', label: 'Escolher modo' }, { key: 'Enter', pad: 'A', ps: '✕', label: 'Confirmar' }, { key: 'Clique', label: 'Trocar a luta ao vivo' }], 'toque num modo para jogar');
  },

  // retrato: a luta ao vivo em cima e a folha rasgada subindo por baixo
  drawPortrait(ctx, D, U) {
    const W = D.W, H = D.H, N = NEO.C, top = H * 0.3;
    NEO.tornSheet(ctx, 0, top, W, H - top, 'top', 21);
    MenuFX.embers(ctx, 0, top, W, H - top, 0.5);
    this.drawLiveBadge(ctx, W / 2, 14 * U, 26 * U, 'center');
    const left = W * 0.07;
    const logoBottom = this.drawLogo(ctx, left, top + 26 * U, W / 10.5, W * 0.84);
    const meta = `${ROSTER_ORDER.length} MESTRES · ${STAGE_ORDER.length} ARENAS · MOTOR ${ENGINE_VERSION}`;
    NEO.text(ctx, meta, left, logoBottom + 14 * U, 12.5 * U, N.inkMid, { fam: 'cond', weight: '700', track: 0.1, maxW: W * 0.86 });
    const my = logoBottom + 34 * U, availH = H - my - 46 * U;
    const ih = Math.min(50 * U, availH / (this.menu.items.length * 1.1));
    this.menu.draw(ctx, left - ih * 0.2, my, W * 0.86 + ih * 0.2, ih, 'left');
    MenuFX.footer(ctx, D, [['↑↓', 'Escolher'], ['Enter', 'Confirmar']], 'toque num modo para jogar');
  },

  // logotipo: duas linhas em serifada Song, pincelada de cinábrio sob a segunda e o selo 怒 carimbado;
  // devolve o y logo abaixo da pincelada
  drawLogo(ctx, x, y, ts, maxW) {
    const N = NEO.C, [l1, l2] = TITLE_LOGO.split(' DE ');
    const w1 = NEO.measure(ctx, l1, ts, 'song', '900', -0.01), w2 = NEO.measure(ctx, `DE ${l2}`, ts, 'song', '900', -0.01);
    const fit = Math.min(1, (maxW - ts * 0.9) / Math.max(w1, w2)), s = ts * fit;
    ctx.save();
    ctx.globalAlpha = 0.07;
    NEO.text(ctx, TITLE_SEAL, x + maxW * 0.62, y + s * 0.62, s * 2.7, N.ink, { fam: 'brush', weight: '400', align: 'center' });
    ctx.restore();
    NEO.brush(ctx, x - s * 0.08, y + s * 1.9, w2 * fit + s * 0.45, s * 0.2, N.cinnabar, { seed: 41, tail: 0.7 });
    NEO.text(ctx, l1, x, y + s * 0.5, s, N.ink, { fam: 'song', weight: '900', track: -0.01 });
    NEO.text(ctx, `DE ${l2}`, x, y + s * 1.54, s, N.ink, { fam: 'song', weight: '900', track: -0.01 });
    const sealS = s * 0.9;
    NEO.seal(ctx, x + Math.max(w1, w2) * fit + sealS * 0.66, y + s * 0.55, sealS, TITLE_SEAL, { rot: 0.06 });
    return y + s * 2.14;
  },

  drawLiveBadge(ctx, anchorX, y, h, align = 'right') {
    if (!G.M || !G.M.fighters) return;
    const N = NEO.C, [A, B] = G.M.fighters;
    const cA = CHARS[mxBaseChar(A)], cB = CHARS[mxBaseChar(B)];
    const stName = G.stage ? G.stage.name.toUpperCase() : '';
    const txt = `${cA.short} × ${cB.short}  ·  ${stName}`, fs = h * 0.44;
    const tagW = NEO.measure(ctx, 'AO VIVO', fs, 'cond', '800', 0.12) + h * 0.9;
    const w = Math.ceil(NEO.measure(ctx, txt, fs, 'cond', '700', 0.06) + tagW + h * 0.8);
    const x = align === 'right' ? anchorX - w : anchorX - w / 2;
    ctx.fillStyle = N.ink; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = N.cinnabar; ctx.fillRect(x, y, tagW, h);
    const blink = 0.5 + 0.5 * Math.sin(this.t * 5) > 0.25;
    ctx.fillStyle = blink ? N.paperHi : 'rgba(245,238,221,0.4)';
    ctx.beginPath(); ctx.arc(x + h * 0.4, y + h * 0.5, h * 0.12, 0, TAU); ctx.fill();
    NEO.text(ctx, 'AO VIVO', x + h * 0.62, y + h * 0.54, fs, N.paperHi, { fam: 'cond', weight: '800', track: 0.12 });
    NEO.text(ctx, txt, x + tagW + h * 0.4, y + h * 0.54, fs, N.onInk, { fam: 'cond', weight: '700', track: 0.06 });
    UI.hit(x, y, w, h, () => { Sound.sfx('uiMove', 0.8); this.startDemo(); });
  },

  // esteira contínua dos glifos do elenco em pincel, numa faixa de nanquim
  drawRosterRibbon(ctx, x, y, w, h, U) {
    const list = ROSTER_ORDER.filter(id => CHARS[id]);
    if (!list.length) return;
    const N = NEO.C;
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = N.ink; ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.rect(x + 2, y, w - 4, h); ctx.clip();
    const cell = h * 1.05, loopW = list.length * cell;
    const off = (this.t * 22 * U) % loopW, count = Math.ceil(w / cell) + 2, first = Math.floor(off / cell);
    for (let k = -1; k < count; k++) {
      const idx = ((first + k) % list.length + list.length) % list.length;
      const C = CHARS[list[idx]], gx = x + k * cell - (off % cell) + cell * 0.5;
      NEO.text(ctx, C.glyph, gx, y + h * 0.54, h * 0.62, N.onInk, { fam: 'brush', weight: '400', align: 'center' });
      ctx.fillStyle = C.look.accent || N.gold;
      ctx.fillRect(gx - cell * 0.18, y + h - Math.max(2, 3 * U), cell * 0.36, Math.max(2, 3 * U));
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
      { label: 'ESTILO DA MÚSICA', desc: 'Gravada toca o tema de cada arena (sintetizado onde ainda não há gravação); Sintetizada usa só o taiko gerado na hora; Phonk troca tudo por batidas eletrônicas.', value: () => MUSIC_STYLE_LABEL[S.music] || MUSIC_STYLE_LABEL.auto, change: () => { S.music = MUSIC_STYLE_NEXT[S.music] || 'synth'; Settings.save(); Music.stop(true); Music.start(G.stage.id); } },
      { label: 'VOLUME DA MÚSICA', desc: 'Ajuste em passos de 10% com ← e →.', meter: () => S.musicVol, value: () => pct(S.musicVol), change: d => { S.musicVol = clamp(Math.round((S.musicVol + d * 0.1) * 10) / 10, 0, 1); Settings.save(); } },
      { label: 'VOLUME DOS EFEITOS', desc: 'Golpes, passos, vozes e a interface. Ajuste em passos de 10%.', meter: () => S.sfxVol, value: () => pct(S.sfxVol), change: d => { S.sfxVol = clamp(Math.round((S.sfxVol + d * 0.1) * 10) / 10, 0, 1); Settings.save(); } },
      { label: 'ESTILO DA CPU', desc: () => `A CPU ${AI_INFO[S.ai] || ''}.`, value: () => AI_STYLES[S.ai].name.toUpperCase(), change: d => { S.ai = styles[(styles.indexOf(S.ai) + d + 3) % 3]; Settings.save(); } },
      { label: 'DIFICULDADE DA CPU', desc: () => AI_LEVEL_INFO[aiLevelKey(S.level, AI_LEVEL_DEFAULT)] || '', value: () => { const n = aiLevelKey(S.level, AI_LEVEL_DEFAULT); return `${n} · ${AI_LEVELS[n].name.toUpperCase()}`; }, change: d => { const L = AI_LEVEL_ORDER; S.level = L[(L.indexOf(aiLevelKey(S.level, AI_LEVEL_DEFAULT)) + d + L.length) % L.length]; Settings.save(); } },
      { label: 'MOSTRAR FPS', desc: 'Mostra quadros por segundo e o tempo de CPU no canto da luta.', bool: () => !!S.fps, value: () => (S.fps ? 'SIM' : 'NÃO'), change: () => { S.fps = !S.fps; Settings.save(); }, action: () => { S.fps = !S.fps; Settings.save(); } },
      { label: 'QUADROS DE IMPACTO', desc: 'Clarões de tela cheia nos golpes fortes. Desligue se o brilho incomodar.', bool: () => S.flashes !== false, value: () => (S.flashes !== false ? 'SIM' : 'NÃO'), change: () => { S.flashes = S.flashes === false; Settings.save(); }, action: () => { S.flashes = S.flashes === false; Settings.save(); } },
      { label: 'CENÁRIO 3D', desc: 'Peças em relevo de verdade atrás e na frente da luta, clima em profundidade e luz dos golpes no cenário. Desligue em aparelho fraco.', bool: () => S.relevo !== false, value: () => (S.relevo !== false ? 'SIM' : 'NÃO'), change: () => { S.relevo = S.relevo === false; Settings.save(); }, action: () => { S.relevo = S.relevo === false; Settings.save(); } },
      { label: 'SOM 3D', desc: 'Golpes, passos e quedas soam do lado em que acontecem, cada chão tem o próprio som (neve, madeira, metal, água) e cada arena tem o próprio eco. Desligue para o som centralizado de antes.', bool: () => S.som3d !== false, value: () => (S.som3d !== false ? 'SIM' : 'NÃO'), change: () => { S.som3d = S.som3d === false; Settings.save(); }, action: () => { S.som3d = S.som3d === false; Settings.save(); } },
      { label: 'VIBRAÇÃO DO CONTROLE', desc: 'O controle vibra nos acertos e nas quedas (DualSense e Xbox).', bool: () => S.rumble !== false, value: () => (S.rumble !== false ? 'SIM' : 'NÃO'), change: () => { S.rumble = S.rumble === false; Settings.save(); }, action: () => { S.rumble = S.rumble === false; Settings.save(); } },
      { label: 'TROCAR CONTROLES P1 / P2', desc: 'Inverte qual controle comanda cada jogador.', value: () => Input.status().join('  ·  ') || 'NENHUM', change: () => Input.swapPads(), action: () => Input.swapPads() },
      { label: 'CONCLUIR E VOLTAR', seal: '終', desc: 'Guarda tudo e volta ao menu. As opções ficam salvas neste navegador.', action: () => Screens.pop() },
    ], { back: () => Screens.pop(), step: 1.1 });
  },
  update(dtMs, dtReal, nav) { this.menu.update(nav, dtReal); Music.update(); },
  // lista à esquerda; à direita, a nota explicando a opção em foco (composição assimétrica)
  draw(ctx) {
    const D = Display, K = UI.K, U = UI.U || K, N = NEO.C, P = D.portrait;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    MenuFX.backdrop(ctx, D, { emberAlpha: 0.4 });
    const px = P ? D.W * 0.06 : D.W * 0.06;
    UI.back(ctx, px, P ? 14 * U : 22 * K, P ? 30 * U : Math.max(28, 40 * K), () => { Sound.sfx('uiBack', 1); Screens.pop(); });
    const headS = P ? D.W / 9 : Math.min(86 * K, D.H * 0.11), headY = P ? 74 * U : D.H * 0.2;
    NEO.text(ctx, 'Opções', px, headY, headS, N.ink, { fam: 'song', weight: '900' });
    NEO.brush(ctx, px, headY + headS * 0.5, NEO.measure(ctx, 'Opções', headS, 'song', '900') * 0.9, Math.max(3, headS * 0.12), N.cinnabar, { seed: 6 });
    const item = this.menu.items[this.menu.sel], desc = typeof item.desc === 'function' ? item.desc() : item.desc;
    const n = this.menu.items.length, footH = P ? 40 * U : Math.max(36, 50 * K);
    if (P) {
      const dy = headY + headS * 0.95, dfs = 13 * U;
      ctx.font = NEO.font('body', '500', dfs);
      NEO.clampLines(ctx, desc || '', D.W - px * 2, 2).forEach((ln, k) => NEO.text(ctx, ln, px, dy + k * dfs * 1.35, dfs, N.inkMid, { fam: 'body', weight: '500' }));
      const top = dy + dfs * 3.2, ih = Math.min(48 * U, (D.H - top - footH - 8 * U) / (n * 1.1));
      this.menu.draw(ctx, px - 6 * U, top, D.W - px * 2 + 12 * U, ih, 'left');
    } else {
      const listW = D.W * 0.52, top = headY + headS * 0.95, ih = Math.min(56 * K, (D.H - top - footH - 16 * K) / (n * 1.1));
      this.menu.draw(ctx, px - 10 * K, top, listW, ih, 'left');
      this.drawNote(ctx, D.W * 0.64, top, D.W * 0.3, item, desc, K);
    }
    MenuFX.footer(ctx, D, [{ key: '↑↓', label: 'Navegar' }, { key: '←→', label: 'Ajustar' }, { key: 'Enter', pad: 'A', ps: '✕', label: 'Alternar' }, { key: 'Esc', pad: 'B', ps: '○', label: 'Voltar' }], 'toque para alternar · Voltar no topo');
  },

  drawNote(ctx, x, y, w, item, desc, K) {
    const N = NEO.C, fs = Math.max(15, 27 * K);
    ctx.save();
    ctx.globalAlpha = 0.08;
    NEO.text(ctx, '設', x + w * 0.62, y + w * 0.42, w * 0.86, N.ink, { fam: 'brush', align: 'center' });
    ctx.restore();
    NEO.brushV(ctx, x - 22 * K, y, Math.max(3, 5 * K), w * 0.9, N.ink, 8);
    NEO.text(ctx, 'NOTA', x, y + fs * 0.4, fs * 0.72, N.cinnabar, { fam: 'cond', weight: '800', track: 0.24 });
    NEO.text(ctx, item.label, x, y + fs * 1.7, fs * 1.15, N.ink, { fam: 'cond', weight: '800', track: 0.04, maxW: w });
    ctx.font = NEO.font('body', '500', fs * 0.86);
    NEO.clampLines(ctx, desc || '', w, 6).forEach((ln, k) => NEO.text(ctx, ln, x, y + fs * 3.1 + k * fs * 1.3, fs * 0.86, N.ink2, { fam: 'body', weight: '500' }));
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
    MenuFX.backdrop(ctx, D, { emberAlpha: 0.3, hills: false });

    UI.hit(0, 0, D.W, D.H, () => { Sound.sfx('uiBack', 1); Screens.pop(); });
    const px = D.portrait ? D.W * 0.04 : D.W * 0.04;
    const btnH = D.portrait ? 30 * U : Math.max(28, 40 * K);
    UI.back(ctx, px, D.portrait ? 12 * U : 16 * K, btnH, () => { Sound.sfx('uiBack', 1); Screens.pop(); });

    const headS = D.portrait ? D.W / 11 : Math.min(64 * K, D.H * 0.085);
    const headY = D.portrait ? D.H * 0.075 : D.H * 0.085;
    UI.title(ctx, 'Controles', D.W / 2, headY, headS);

    const padStatus = Input.status().length ? Input.status().join('  ·  ') : 'Nenhum gamepad conectado (aperte um botão para ativar)';
    const cards = [
      {
        title: '1 JOGADOR · TECLADO SOLO',
        accent: NEO.C.cinnabar,
        rows: [
          [['A / D', 'Andar'], ['W', 'Pular (2× ar)'], ['S', 'Baixo'], ['Shift', 'Dash']],
          [['J', 'Leve'], ['K', 'Pesado (segure=carga)'], ['L', 'Chute'], ['I', 'Especial']],
          [['U / Espaço', 'Bloquear (no tempo = Aparo)'], ['O', 'Supremo'], ['Esc', 'Pausa']],
        ],
      },
      {
        title: '2 JOGADORES · TECLADO DIVIDIDO',
        accent: NEO.C.gold,
        rows: [
          [['J1', 'WASD mover'], ['F', 'Leve'], ['G', 'Pesado'], ['H', 'Chute']],
          [['T', 'Especial'], ['R', 'Bloquear'], ['Y', 'Supremo'], ['V', 'Dash']],
          [['J2', 'Setas mover'], ['J K L', 'Golpes'], ['I U O M', 'Esp / Bloq / Sup / Dash']],
        ],
      },
      {
        title: 'DIREÇÕES, PAREDE & DEFESA',
        accent: NEO.C.jade,
        bullets: [
          'Cada golpe muda com a direção: parado · → · ↑ · ↓ · ← · no ar · ↓ no ar.',
          'Dash no ar: aperte 2× a direção ou o botão de Dash.',
          'Parede: pule nela e segure a direção para deslizar; pule de novo para rebater.',
          'Aparo Perfeito: toque em Bloquear no instante exato do impacto.',
        ],
      },
      {
        title: 'SISTEMA DE COMBOS FLUIDOS',
        accent: NEO.C.ink,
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

    MenuFX.footer(ctx, D, [{ key: 'Esc', pad: 'B', ps: '○', label: 'Voltar' }, { key: 'Enter', pad: 'A', ps: '✕', label: 'Voltar' }], 'toque em qualquer lugar para voltar');
  },

  drawInfoCard(ctx, x, y, w, h, card, U, portrait) {
    UI.panel(ctx, x, y, w, h, { accent: card.accent, sideBar: true, shadow: false, border: 'rgba(21,18,15,0.35)' });
    const N = NEO.C, pad = portrait ? 12 * U : 18 * U;
    const tfs = Math.min(h * 0.16, portrait ? 13.5 * U : 25 * U);
    NEO.text(ctx, card.title, x + pad, y + pad + tfs * 0.42, tfs, N.ink, { fam: 'cond', weight: '800', track: 0.08, maxW: w - pad * 2 });
    const bodyY = y + pad + tfs * 1.35;
    const bodyH = h - (bodyY - y) - pad * 0.6;

    if (card.rows) {
      const rh = bodyH / card.rows.length;
      const kh = Math.min(rh * 0.62, portrait ? 18 * U : 32 * U);
      const lfs = kh * 0.6;
      card.rows.forEach((row, rIdx) => {
        let rx = x + pad;
        const ry = bodyY + rIdx * rh + rh * 0.48;
        for (const [key, desc] of row) {
          if (rx > x + w - pad - 30 * U) break;
          const kw = UI.keycap(ctx, key, rx, ry - kh / 2, kh);
          rx += kw + 5 * U;
          const dw = NEO.measure(ctx, desc, lfs * 1.05, 'body', '600');
          const maxRem = Math.max(20, x + w - pad - rx);
          NEO.text(ctx, desc, rx, ry, lfs * 1.05, N.ink2, { fam: 'body', weight: '600', maxW: maxRem });
          rx += Math.min(dw, maxRem) + (portrait ? 9 * U : 13 * U);
        }
      });
    } else if (card.bullets) {
      const bfs = Math.min(bodyH / (card.bullets.length * 1.6), portrait ? 11.5 * U : 22 * U);
      ctx.font = NEO.font('body', '500', bfs);
      let cy = bodyY + bfs * 0.45;
      for (const b of card.bullets) {
        const lines = UI.wrap(ctx, b, w - pad * 2 - bfs * 1.2).slice(0, 2);
        if (cy + lines.length * bfs * 1.18 > y + h - 4 * U) break;
        ctx.fillStyle = card.accent;
        ctx.fillRect(x + pad, cy - bfs * 0.22, bfs * 0.44, bfs * 0.44);
        lines.forEach((ln, li) => {
          NEO.text(ctx, ln, x + pad + bfs * 1.15, cy + li * bfs * 1.16, bfs, N.ink2, { fam: 'body', weight: '500', maxW: w - pad * 2 - bfs * 1.2 });
        });
        cy += lines.length * bfs * 1.22 + bfs * 0.22;
      }
    }
  },

  drawPadCard(ctx, x, y, w, h, statusText, U, portrait) {
    const N = NEO.C;
    UI.panel(ctx, x, y, w, h, { fill: N.ink, shadow: false, border: N.ink });
    const pad = portrait ? 12 * U : 18 * U;
    const tfs = Math.min(h * 0.20, portrait ? 13 * U : 24 * U);
    NEO.text(ctx, 'CONTROLES · DUALSENSE & XBOX', x + pad, y + pad + tfs * 0.4, tfs, N.goldHi, { fam: 'cond', weight: '800', track: 0.08 });
    if (!portrait) {
      NEO.text(ctx, statusText, x + w - pad, y + pad + tfs * 0.4, tfs * 0.82, N.onInkSoft, { fam: 'body', weight: '500', align: 'right', maxW: w * 0.54 });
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
      const afs = Math.min(gh * 0.28, cw * 0.22, portrait ? 10 * U : 19 * U);
      NEO.text(ctx, act, cx, gy + gh * 0.2, afs, N.onInkSoft, { fam: 'cond', weight: '700', align: 'center', track: 0.08, maxW: cw - 4 });
      const ph = Math.min(gh * 0.46, portrait ? 18 * U : 36 * U);
      UI.pill(ctx, `${ps} · ${xb}`, cx - (cw * 0.86) / 2, gy + gh * 0.44, ph, N.paper, N.ink, { w: cw * 0.86, fontK: 0.56 });
    });
  },
};

SCREENS.title = TitleScreen;
SCREENS.options = OptionsScreen;
SCREENS.controls = ControlsScreen;
