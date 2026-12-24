// Apresentação dos eventos da simulação: efeitos, som, tremor e "soco" de câmera, hitstop visual,
// clarões, câmera lenta, impact frame e KO cinematográfico. Não altera a simulação.
'use strict';

const PROJ_SFX = { iceLance: 'iceShot', iceShards: 'iceShot', iceWall: 'iceRise', iceSpikes: 'iceRise', boltDown: 'zap', stormShock: 'zap' };
const MVFX_SFX = {
  frostBurst: ['ice', 0.7], iceGather: ['iceForm', 0.4], swordForm: ['iceForm', 0.8], swordBreak: ['shatter', 0.5],
  stompFrost: ['stomp', 0.8], groundSlamIce: ['stomp', 0.7], iceRise: ['iceRise', 0.7], spearSlam: ['stomp', 0.8],
  twirlWind: ['whoosh', 0.6], lightningDash: ['dash', 1], spearPlant: ['land', 0.6], skyCall: ['charge', 0.6], zapCast: ['zap', 0.6],
};
const ELEMENT_SFX = { ice: 'ice', iceBig: 'ice', iceHuge: 'shatter', iceUp: 'ice', iceSlash: 'ice', storm: 'zap', stormBig: 'zap', stormHuge: 'thunder' };

// lutador sem sangue (look.bloodless: true usa a cor look.accent; uma string '#rrggbb' escolhe a cor): a cor [r, g, b]
// das lascas e do pó que substituem o sangue nele; null para quem sangra
function fxBloodlessFor(F) {
  const L = F && CHARS[F.char] && CHARS[F.char].look;
  if (!L || !L.bloodless) return null;
  return hexRGB(typeof L.bloodless === 'string' ? L.bloodless : L.accent || '#a0a0a0');
}

// som com posição (som 3D, src/audio/som3d.js): o x do mundo vai junto e vira pan, distância e filtro
function sfxAt(name, gain, x, o) {
  Sound.sfx(name, gain, o ? Object.assign({ x }, o) : { x });
}
// camada do material do chão ou da parede do cenário (neve, madeira, metal, água...): Land, Jump, Step, Slide, Fall, Wall
function foleyAt(kind, x, gain) {
  if (typeof Som3D !== 'undefined') Som3D.foley(kind, x, gain);
}

const Present = {
  whooshed: [-1, -1],

  reset() { this.whooshed = [-1, -1]; },

  slow(G, scale, secs) {
    if (!G.slow || scale <= G.slow.scale || G.slow.t < secs * 0.5) G.slow = { scale, t: secs, total: secs };
  },

  // estatísticas da partida e marcas do replay (só na luta de verdade, não no replay)
  track(e, G) {
    const S = G.stats, f = G.M.frame;
    if (!S) return;
    switch (e.type) {
      case 'hit':
        S[e.slot].dmg += e.dmg;
        S[e.slot].maxCombo = Math.max(S[e.slot].maxCombo, e.combo || 1);
        if (e.ko) Replay.pendingKO = f;
        break;
      case 'parry': S[e.slot].parries++; break;
      case 'guardBreak': S[e.attacker !== undefined ? e.attacker : 1 - e.slot].gbreaks++; break;
      case 'superFlash': S[e.slot].supremes++; Replay.superFrame = f; break;
      case 'cineFinal': if (e.ko) Replay.pendingKO = f; break;
      case 'roundKO': Replay.markKO(f); break;
      default: break;
    }
  },

  handle(e, G) {
    const M = G.M, F = M.fighters[e.slot], view = G.views[e.slot];
    if (!G.replaying) this.track(e, G);
    if (typeof Kairos !== 'undefined') Kairos.onEvent(e, G);
    switch (e.type) {
      case 'land': {
        const g = clamp((e.v || 600) / 2400, 0.15, 0.5);
        FXP.landDust(e.x, e.v || 600); sfxAt('land', g, e.x); foleyAt('Land', e.x, g * 1.5); FXP.charFx('land', F, view, e);
        break;
      }
      case 'jump':
        FXP.jumpDust(e.x, e.y, e.n); sfxAt('jump', e.n >= 2 ? 0.8 : 0.5, e.x);
        if (!(e.n >= 2)) foleyAt('Jump', e.x, 0.6); // pulo no ar não pisa em nada
        FXP.charFx('jump', F, view, e);
        break;
      case 'dash': FXP.dashDust(e.x, e.face * e.dir); sfxAt('dash', 0.55, e.x); foleyAt('Step', e.x, 0.6); FXP.charFx('dash', F, view, e); break;
      case 'airdash': FXP.airDash(F, view, e.dx); sfxAt('dash', 0.7, e.x); sfxAt('whoosh', 0.8, e.x, { pitch: 1.3 }); break;
      case 'wallGrab': FXP.wallDust(e.side, F.y - 40, 0.6); sfxAt('land', 0.35, e.x); foleyAt('Wall', e.x, 0.35); FXP.charFx('wallGrab', F, view, e); break;
      case 'wallJump': FXP.wallDust(e.side, F.y - 30, 1.2); sfxAt('jump', 0.9, e.x); sfxAt('whoosh', 0.7, e.x); foleyAt('Wall', e.x, 0.4); FXP.charFx('wallJump', F, view, e); break;
      case 'brake': FXP.skid(e.x, e.face); sfxAt('skid', 0.6, e.x); foleyAt('Slide', e.x, 0.6); break;
      case 'tech': case 'recover':
        Particles.burst(PT.DUST, e.x, e.y - 4, 8, { dir: -90, spread: 200, speed: 220, size: 12, life: 0.5, alpha: 0.32, grow: 1.4, drag: 3.5, rgb: DUST_RGB });
        sfxAt('whoosh', 0.6, e.x, { pitch: 1.2 });
        if (e.y > -4) foleyAt('Step', e.x, 0.5);
        break;
      case 'mvfx': {
        // versão final: saiu o ramo 'dragonCall' do gelo antigo; nada o emite e o dragonHeadPos que ele chamava já foi apagado
        if (e.name === 'skyToSpear') {
          Effects.spawn('stmSky', { follow: () => view.S.tip || view.S.hF, life: 0.42, w: 2.2 });
          StageFX.flash = 1; Sound.sfx('thunder', 1); Camera.shake(10, 0.4);
        } else if (e.name === 'spearReturn') {
          Effects.spawn('stmBolt', { a: [view.S.hF[0], view.S.hF[1] - 200], b: view.S.hF.slice(), life: 0.2, w: 0.8, branches: 2 });
          sfxAt('zap', 0.8, F.x);
        }
        const effect = FXP.move(e.name, F, view);
        const s = MVFX_SFX[e.name];
        if (s && effect !== false) sfxAt(s[0], s[1], F.x);
        break;
      }
      case 'charge':
        if (e.t === 1) {
          Effects.spawn('charge', { follow: () => [lerp(view.S.hip[0], view.S.neck[0], 0.6), lerp(view.S.hip[1], view.S.neck[1], 0.6)], life: e.max / 60 + 0.2, r: 150, n: 26, color: CHARS[F.char].look.glowRGB || '255,255,255' });
          sfxAt('charge', 0.7, F.x);
        }
        break;
      case 'chargeRelease':
        if (e.lv === 2) { ScreenFX.doFlash(0.18); Camera.shake(6, 0.2); sfxAt('boom', 0.35, F.x); }
        break;
      case 'hit': this.onHit(e, G); break;
      case 'block': {
        FXP.block(e.px, e.py, e.dir, e.dmg);
        sfxAt('block', clamp(e.dmg / 70, 0.5, 1.2), e.px);
        // bambu batendo na guarda vibra mais forte
        if (!e.proj && G.views[e.attacker] && G.views[e.attacker].staffHit) G.views[e.attacker].staffHit({ px: e.px, py: e.py, dir: e.dir, dmg: e.dmg * 1.5 });
        Camera.shake(3 + e.dmg / 25, 0.18);
        G.views[e.slot].hitShake = 4;
        if (G.views[e.slot].onBlock) G.views[e.slot].onBlock(e);
        Particles.burst(PT.DUST, e.x, -2, 4, { dir: e.dir > 0 ? 0 : 180, spread: 30, speed: 180, size: 10, flat: 0.3, life: 0.4, alpha: 0.3, grow: 1.4, drag: 4, rgb: DUST_RGB });
        break;
      }
      case 'guardBreak':
        FXP.guardBreak(e.px, e.py);
        sfxAt('guardBreak', 1, e.px);
        Camera.shake(13, 0.4); Camera.kick(0.05);
        ScreenFX.doFlash(0.3);
        G.views[e.slot].hitShake = 10;
        this.slow(G, 0.4, 0.35);
        break;
      case 'parry':
        FXP.parry(e.px, e.py);
        sfxAt('parry', 1, e.px);
        ScreenFX.doFlash(0.26, '200,240,255');
        Camera.shake(7, 0.25); Camera.kick(0.04);
        this.slow(G, 0.3, 0.32);
        break;
      case 'armor':
        FXP.armor(e.px, e.py); sfxAt('armor', 0.9, e.px); Camera.shake(6, 0.2);
        G.views[e.slot].flash = 0.6;
        break;
      case 'wallBounce': FXP.wallBounce(e.side, e.y - 100); sfxAt('H', 0.9, e.x); sfxAt('stomp', 0.5, e.x); foleyAt('Wall', e.x, 1); Camera.shake(14, 0.35); if (view && view.onSplat) view.onSplat(e); break;
      case 'groundBounce': FXP.groundBounce(e.x, e.v); sfxAt('stomp', 0.9, e.x); foleyAt('Fall', e.x, 0.8); Camera.shake(12, 0.3); if (view && view.onBounce) view.onBounce(e); break;
      case 'knockdown': FXP.knockdown(e.x, e.v); sfxAt('land', 0.8, e.x); foleyAt('Fall', e.x, 0.9); Camera.shake(5, 0.2); break;
      case 'koLand':
        FXP.knockdown(e.x, (e.v || 900) + 600); Decals.crack(e.x, 70, 8, 3); sfxAt('stomp', 1, e.x); foleyAt('Fall', e.x, 1.1); Camera.shake(10, 0.35);
        if (!fxBloodlessFor(F)) Effects.spawn('bloodPool', { p: [e.x, 0], w: 70 + Math.min(60, view.wounds.length * 8), life: 3.6, delay: 0.4 });
        break;
      case 'thaw': Particles.burst(PT.SHARD, e.x, e.y - 100, 12, { spread: 360, speed: 380, size: 7, life: 0.9, drag: 0.5, grav: 1300, spin: 20, w: 50, h: 120 }); sfxAt('shatter', 0.5, e.x); break;
      case 'proj': if (PROJ_SFX[e.ptype]) sfxAt(PROJ_SFX[e.ptype], 0.8, e.px); break;
      case 'projEnd':
        if (e.ptype === 'iceWall' && e.why === 'break') { Particles.burst(PT.SHARD, e.px, -90, 30, { spread: 300, dir: -90, speed: 600, size: 10, life: 1.2, drag: 0.4, grav: 1300, spin: 22, w: 60, h: 150 }); sfxAt('shatter', 1, e.px); Camera.shake(8, 0.25); }
        else if (e.ptype === 'iceWall') { Particles.burst(PT.SHARD, e.px, -60, 14, { spread: 300, dir: -90, speed: 300, size: 8, life: 0.9, drag: 0.5, grav: 1300, spin: 18, w: 60, h: 150 }); sfxAt('shatter', 0.5, e.px); }
        else if (e.ptype === 'iceLance' || e.ptype === 'iceShards') { Particles.burst(PT.SHARD, e.px, e.py, 8, { spread: 360, speed: 380, size: 6, life: 0.8, drag: 0.6, grav: 1300, spin: 20 }); sfxAt('shatter', 0.35, e.px); }
        break;
      case 'clash':
        Effects.spawn('impact', { p: [e.px, e.py], size: 60, spikes: 12, life: 0.22 });
        sparks(e.px, e.py, 20, [255, 240, 190], 1, 800, 360);
        sfxAt('clash', 1, e.px); Camera.shake(7, 0.25);
        break;
      case 'reflect':
        Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 90, w: 5, color: '255,240,170', life: 0.3 });
        sparks(e.px, e.py, 14, [255, 236, 140], -e.face, 700);
        sfxAt('reflect', 1, e.px);
        break;
      case 'burn': {
        const D = M.fighters[e.target];
        Particles.burst(PT.EMBER, D.x, -6, 6, { dir: -90, spread: 70, speed: 220, size: 4, life: 0.5, drag: 2, grav: -100, alpha: 1, rgb: [255, 150, 50] });
        G.views[e.target].flash = Math.max(G.views[e.target].flash, 0.35);
        sfxAt('sizzle', 0.5, D.x);
        break;
      }
      case 'counterTeleport': case 'teleport':
        for (const x of [e.x0, e.x1]) Particles.burst(PT.SMOKE, x, -100, 10, { spread: 360, speed: 200, size: 30, life: 0.6, alpha: 0.6, grow: 1.4, drag: 3, rgb: [30, 40, 38], w: 40, h: 120 });
        sfxAt(e.type === 'teleport' ? 'teleport' : 'poof', 1, e.x1);
        view.hist.length = 0;
        view.Sprev = null;
        if (e.type === 'counterTeleport') Effects.spawn('popText', { p: [e.x1, e.y - 230], text: 'SUBSTITUIÇÃO!', color: '120,255,210', size: 34, life: 0.9 });
        break;
      case 'rockLand':
        Particles.burst(PT.DEBRIS, e.x, -6, 9, { dir: -90, spread: 150, speed: 460, size: 7, life: 1.2, drag: 0.4, grav: 1500, spin: 14, rgb: [100, 100, 108] });
        Particles.burst(PT.DUST, e.x, -4, 6, { dir: -90, spread: 180, speed: 220, size: 16, flat: 0.3, life: 0.6, alpha: 0.35, grow: 1.6, drag: 3, rgb: DUST_RGB });
        Decals.crack(e.x, 40, 5, 2);
        sfxAt('rock', 0.8, e.x); Camera.shake(4, 0.2);
        break;
      case 'jumpDenied':
        Effects.spawn('ring', { p: [e.x, -4], r0: 10, r1: 70, squash: 0.25, w: 4, color: '150,120,255', life: 0.3 });
        break;
      case 'wallHit':
        // cada parede pode ter o próprio efeito (a padrão é a de gelo)
        if (PROJ[e.ptype] && PROJ[e.ptype].wallFx) { PROJ[e.ptype].wallFx(e, G); break; }
        Particles.burst(PT.SHARD, e.px, e.py, 8, { spread: 200, dir: -90, speed: 400, size: 7, life: 0.9, drag: 0.5, grav: 1300, spin: 18 }); sfxAt('ice', 0.7, e.px);
        break;
      case 'roundStart':
        Sound.sfx('gongRound', 0.8);
        if (e.round > 1) Decals.fade(0.45);
        if (typeof Music !== 'undefined') { Music.intensity = 1; Music.start(G.stage.id); }
        break;
      case 'fight': Sound.sfx('fight', 1); break;
      case 'timeUp': Sound.sfx('gongRound', 1); break;
      case 'victory': this.onVictory(e, G); break;
      case 'superFlash': Supreme.onFlash(e, G); break;
      case 'cineStart': Supreme.onCineStart(e, G); break;
      case 'cineHit': Supreme.onCineHit(e, G); break;
      case 'cinefx': Supreme.fx(e, G); break;
      case 'cineFinal': Supreme.onFinal(e, G); break;
      case 'cineEnd': Supreme.onCineEnd(e, G); break;
      case 'roundKO': if (typeof Music !== 'undefined') Music.stop(true); break;
      // eventos novos registrados pelos personagens (ex.: 'seal' do exorcista)
      default: if (FXP.events[e.type]) FXP.events[e.type](e, G); break;
    }
    HUD.onEvent(e, M);
  },

  onHit(e, G) {
    const M = G.M, D = M.fighters[e.target], dv = G.views[e.target];
    const big = e.big || 0;
    // alvo sem sangue: o impacto do atacante (qualquer kit) solta lascas e pó no lugar do sangue
    FX_BLOODLESS = fxBloodlessFor(D);
    try { FXP.hit(e.fx || 'hit', e.px, e.py, e.dir, big, e.dmg); } finally { FX_BLOODLESS = null; }
    sfxAt(SFX[e.sfx] ? e.sfx : 'K', clamp(0.55 + e.dmg / 120, 0.6, 1.3), e.px);
    const el = ELEMENT_SFX[e.fx];
    if (el) sfxAt(el, 0.55 + big * 0.2, e.px);
    if (typeof Som3D !== 'undefined') Som3D.comboTick(e);
    dv.flash = 1;
    dv.impulse(e, e.dmg);
    if (e.dmg >= 22) dv.addWound(e.px, e.py, e.dmg);
    const av = G.views[e.slot];
    // alvo sem sangue (Yǒng, MultiGods...) não deixa a arma de quem bate pingando sangue vermelho
    if (!e.proj && !fxBloodlessFor(D) && ['spear', 'scythe', 'dagger', 'ice', 'chains', 'bow'].includes(av.R.weapon)) av.weaponBlood = 1;
    if (!e.proj && av.staffHit) av.staffHit(e);
    if (!e.proj && av.recoil) av.recoil(e);
    dv.hitShake = e.stop + 2;
    dv.hitAmp = 3 + big * 3 + e.dmg / 30;
    Camera.shake(4 + e.dmg / 9 + big * 4, 0.28 + big * 0.06);
    // demonstração, prévia e replay não vibram; a CPU não tem mão para sentir
    if (!Sound.sfxMuted && !G.replaying && !(G.matchOpts && G.matchOpts.silent)) {
      if (!e.proj && !(G.ai && G.ai[e.slot])) Input.rumble(e.slot, 0, clamp(e.dmg / 90, 0.15, 0.6), 70);
      if (!(G.ai && G.ai[e.target])) Input.rumble(e.target, clamp(e.dmg / 70, 0.25, 1), clamp(e.dmg / 50, 0.2, 1), 110 + big * 70);
    }
    if (big) Camera.kick(0.025 * big);
    if (big >= 2) { ScreenFX.doFlash(0.22); Effects.spawn('speedlines', { dir: e.dir, life: 0.35 }); }
    if (e.counter) ScreenFX.doFlash(0.12, '255,120,90');
    if (e.freeze) {
      Effects.spawn('encase', { follow: () => [D.x, D.y], alive: () => D.st === 'frozen', life: 4, layer: 'mid' + e.target });
      sfxAt('freeze', 0.9, D.x);
    }
    if (e.shatter) { Particles.burst(PT.SHARD, D.x, D.y - 100, 24, { spread: 360, speed: 620, size: 9, life: 1.1, drag: 0.4, grav: 1300, spin: 24, w: 60, h: 140 }); sfxAt('shatter', 1, D.x); }
    if (e.launch) Particles.burst(PT.DUST, D.x, -2, 6, { dir: -90, spread: 120, speed: 200, size: 12, life: 0.5, alpha: 0.3, grow: 1.5, drag: 3, rgb: DUST_RGB });
    if (e.ls > 0) Effects.spawn('lifeSteal', { from: [e.px, e.py], to: () => { const S = G.views[e.slot].S; return [lerp(S.hip[0], S.neck[0], 0.6), lerp(S.hip[1], S.neck[1], 0.6)]; }, n: Math.min(10, 3 + (e.ls >> 2)), life: 0.6 });
    if (e.ko) this.onKO(e, G);
  },

  onKO(e, G) {
    const D = G.M.fighters[e.target];
    if (typeof Kairos === 'undefined') ScreenFX.doInvert(3); // com o motor carregado, o Kairos cuida do quadro de impacto
    ScreenFX.doFlash(0.55);
    Camera.shake(22, 0.6); Camera.kick(0.12);
    this.slow(G, 0.16, 2.1);
    G.koCam = { t: 0, slot: e.target, dur: 1.7 };
    FX_BLOODLESS = fxBloodlessFor(D);
    try { bloodSpray(e.px, e.py, 22, e.dir, 700, 90); } finally { FX_BLOODLESS = null; }
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: 260, w: 9, life: 0.5 });
    Effects.spawn('speedlines', { dir: e.dir, life: 0.6, n: 30, alpha: 0.6 });
    Sound.sfx('ko', 1);
    if (typeof Music !== 'undefined') Music.stop(true);
    void D;
  },

  onVictory(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    if (F.char === 'ice') { FXP.move('stompFrost', F, v); Sound.sfx('iceForm', 0.8); }
    else if (F.char === 'storm') { Effects.spawn('stmSky', { p: [F.x + F.face * 120, 0], life: 0.4, w: 1.6 }); Sound.sfx('thunder', 0.7); StageFX.flash = 1; }
    else Sound.sfx('fight', 0.6);
  },

  // ritmo por quadro: whoosh no instante do golpe (depende da velocidade do golpe)
  frame(G) {
    if (typeof Som3D !== 'undefined') Som3D.step(G);
    G.M.fighters.forEach((F, i) => {
      if (F.st === 'wall' && F.sf % 5 === 0 && F.vy > 60) FXP.wallDust(sgn(F.x) || 1, F.y - 6, 0.35);
      FXP.charFx('frame', F, G.views[i], null);
      if ((F.st === 'down' || F.st === 'koDown') && Math.abs(F.vx) > 90 && G.views[i].wounds.length && G.M.frame % 2 === 0) Decals.smear(F.x, F.vx);
      if (F.st !== 'attack' || !F.mv) return;
      const mv = moveOf(F);
      if (!mv.hits.length) return;
      const f0 = Math.min(...mv.hits.map(h => h.f));
      if (F.mf === Math.max(0, f0 - 2) && this.whooshed[i] !== F.aseq) {
        this.whooshed[i] = F.aseq;
        const light = /^(L|JL)/.test(mv.id), heavy = /^(H|JH)/.test(mv.id);
        sfxAt('whoosh', light ? 0.55 : heavy ? 0.95 : 0.75, F.x, { pitch: light ? 1.45 : heavy ? 0.75 : 1.05 });
      }
    });
  },

  // câmera do KO: aproxima do lutador derrubado durante a câmera lenta
  camera(G, dtReal) {
    const k = G.koCam;
    if (!k) { Supreme.camera(G); return; }
    k.t += dtReal;
    const D = G.M.fighters[k.slot];
    const w = k.t < 0.15 ? k.t / 0.15 : k.t > k.dur - 0.4 ? Math.max(0, (k.dur - k.t) / 0.4) : 1;
    Camera.over = { x: D.x, y: D.y - 130, z: 1.55, w };
    if (k.t >= k.dur) { G.koCam = null; Camera.over = null; }
  },
};
