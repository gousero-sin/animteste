// Sistema de som em tempo real: contexto Web Audio liberado no primeiro gesto, barramentos de
// efeitos e música com reverb, compressor de saída e limite de vozes simultâneas.
// Som 3D (src/audio/som3d.js): Sound.sfx(nome, ganho, { x }) toca no estéreo pela posição do mundo, cada cenário tem a
// própria sala (reverb, eco, chapa) e a mixagem afunda efeitos e música na câmera lenta, no nocaute e na pausa.
'use strict';

const SND_VOICES = 18;          // vozes num intervalo de 0,2 s
const SND_SPAN_MIN = 2.5;         // cadeia espacial vive pelo menos isto (s): sons com nós crus não registram o fim
const SND_SPAN_TAIL = 0.3;      // folga depois do último nó registrado
const SND_CHAINS_MAX = 96;      // cadeias espaciais vivas no máximo (as mais antigas saem primeiro)
const SND_SEND_OLD = 0.2;       // envio dos efeitos para o reverb antigo (som 3D desligado)
const SND_SUB_FX_LP = 650;      // passa-baixa dos efeitos no submerso máximo (Hz)
const SND_SUB_MUS_LP = 800;     // da música
const SND_PAUSE_LP = 620;       // música abafada na pausa
const SND_OPEN_LP = 20000;      // filtro aberto (Hz)
// sala de reserva: sound.js funciona mesmo sem src/audio/som3d.js (pacotes de teste em vm podem carregar só ele)
const SND_ROOM_FALLBACK = { size: 2.2, decay: 3.2, bright: 0.6, pre: 0.01, er: [3, 0.017], mix: 0.2 };

function sndRoomPreset(id) {
  const T = typeof SOM3D_ROOMS !== 'undefined' ? SOM3D_ROOMS : null;
  return (T && (T[id] || T.padrao)) || SND_ROOM_FALLBACK;
}

const Sound = {
  ac: null, X: null, ready: false,
  vol: { master: 0.85, sfx: 1, music: 0.55 },
  last: new Map(),
  recent: [],
  muted: false,
  sfxMuted: false, // efeitos da luta calados (fundo do título, prévias); sons de menu continuam
  space: true,     // som 3D: estéreo por posição + acústica do cenário (Settings.data.som3d)
  roomId: 'padrao',
  chains: [],
  sub: 0, paused: false, mixKey: '',
  irCache: new Map(),

  unlock() {
    if (this.ac) { this.wake(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC({ latencyHint: 'interactive' });
    const SR = ac.sampleRate;
    const R = Math.random;
    const nb = ac.createBuffer(1, SR * 4, SR);
    { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
    const bb = ac.createBuffer(1, SR * 4, SR);
    { const d = bb.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = (l + 0.02 * (R() * 2 - 1)) / 1.02; d[i] = l * 3.5; } }
    const master = ac.createGain(); master.gain.value = this.vol.master;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ac.destination);
    const rev = ac.createConvolver(); rev.buffer = makeIR(ac, 2.2, R);
    const revOut = ac.createGain(); revOut.gain.value = 0.28;
    rev.connect(revOut); revOut.connect(master);
    // efeitos: volume → passa-baixa da mixagem → queda da mixagem → master (e envios para as salas)
    const sfx = ac.createGain(); sfx.gain.value = this.vol.sfx;
    const fxLP = this.lowpass(ac), fxMix = ac.createGain();
    sfx.connect(fxLP); fxLP.connect(fxMix); fxMix.connect(master);
    const sSend = ac.createGain(); sSend.gain.value = this.space ? 0 : SND_SEND_OLD; fxMix.connect(sSend); sSend.connect(rev);
    // música (síntese e gravada): volume → passa-baixa → queda → master
    const mus = ac.createGain(); mus.gain.value = 1;
    const musOut = ac.createGain(); musOut.gain.value = this.vol.music;
    const musLP = this.lowpass(ac), musMix = ac.createGain();
    mus.connect(musOut); musOut.connect(musLP); musLP.connect(musMix); musMix.connect(master);
    const mSend = ac.createGain(); mSend.gain.value = 0.32; musMix.connect(mSend); mSend.connect(rev);
    // tema e ambiência gravados do StageAudio entram aqui (abafam junto com a música)
    const bed = ac.createGain(); bed.gain.value = 1; bed.connect(musLP);
    this.ac = ac;
    this.master = master;
    this.bed = bed;
    this.bus = { fxLP, fxMix, musLP, musMix, sSend, rev };
    this.X = { ac, SR, R, nb, bb, sfx, mus, musOut, ks: {} };
    this.buildRoom(ac, fxMix, master);
    this.ready = true;
    ac.onstatechange = () => this.wake();
    this.setRoom(this.roomId);
    this.wake();
  },

  lowpass(ac) {
    const f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = SND_OPEN_LP; f.Q.value = 0.5;
    return f;
  },

  // sala do cenário: envio → convolução (trocada por cenário) → saída; eco curto e ressonância de chapa em paralelo
  buildRoom(ac, from, to) {
    const roomIn = ac.createGain(); roomIn.gain.value = 0;
    const roomOut = ac.createGain(); roomOut.gain.value = 0.28;
    from.connect(roomIn); roomOut.connect(to);
    const echoIn = ac.createGain(); echoIn.gain.value = 0;
    const echo = ac.createDelay(1.5), echoFb = ac.createGain(), echoTone = this.lowpass(ac);
    echoTone.frequency.value = 3200; echoFb.gain.value = 0;
    from.connect(echoIn); echoIn.connect(echo); echo.connect(echoTone); echoTone.connect(echoFb); echoFb.connect(echo); echoTone.connect(to);
    const metalIn = ac.createGain(); metalIn.gain.value = 0;
    const metal = ac.createDelay(0.1), metalFb = ac.createGain(), metalTone = this.lowpass(ac);
    metalTone.frequency.value = 6500; metalFb.gain.value = 0;
    from.connect(metalIn); metalIn.connect(metal); metal.connect(metalTone); metalTone.connect(metalFb); metalFb.connect(metal); metalTone.connect(to);
    this.room = { roomIn, roomOut, conv: null, echoIn, echo, echoFb, metalIn, metal, metalFb };
  },

  // resposta a impulso do preset, gerada uma vez e guardada
  roomIR(id) {
    if (this.irCache.has(id)) return this.irCache.get(id);
    const P = sndRoomPreset(id);
    let buf;
    if (typeof som3dIRData === 'function') {
      const data = som3dIRData(P, this.ac.sampleRate, Math.random);
      buf = this.ac.createBuffer(2, data[0].length, this.ac.sampleRate);
      buf.getChannelData(0).set(data[0]); buf.getChannelData(1).set(data[1]);
    } else buf = makeIR(this.ac, P.size, Math.random);
    this.irCache.set(id, buf);
    return buf;
  },

  // troca a sala (começo da partida). Sem áudio liberado, guarda para aplicar no unlock
  setRoom(stageId) {
    const id = typeof som3dRoom === 'function' ? som3dRoom(stageId) : 'padrao';
    const changed = id !== this.roomId || !this.room || !this.room.conv;
    this.roomId = id;
    if (!this.ready) return;
    if (changed) {
      // normalize padrão (true), como o reverb antigo: o volume da sala vem do mix e do comprimento da cauda
      const r = this.room, conv = this.ac.createConvolver();
      conv.buffer = this.roomIR(id);
      r.roomIn.connect(conv); conv.connect(r.roomOut);
      const old = r.conv;
      r.conv = conv;
      if (old) { try { r.roomIn.disconnect(old); old.disconnect(); } catch (err) { console.warn('Sound: sala antiga não soltou', err); } }
    }
    this.applySpace();
  },

  // liga ou desliga o som 3D (opção SOM 3D)
  setSpace(on) {
    this.space = !!on;
    if (this.ready) this.applySpace();
  },

  applySpace() {
    const r = this.room, P = sndRoomPreset(this.roomId), t = this.ac.currentTime, on = this.space;
    const to = (p, v) => p.setTargetAtTime(v, t, 0.05);
    to(this.bus.sSend.gain, on ? 0 : SND_SEND_OLD);
    to(r.roomIn.gain, on ? P.mix : 0);
    to(r.echoIn.gain, on && P.echo ? P.echo.g : 0);
    to(r.echoFb.gain, on && P.echo ? P.echo.fb : 0);
    r.echo.delayTime.setValueAtTime(P.echo ? P.echo.t : 0.1, t);
    to(r.metalIn.gain, on && P.metal ? P.metal.g : 0);
    to(r.metalFb.gain, on && P.metal ? P.metal.fb : 0);
    r.metal.delayTime.setValueAtTime(P.metal ? P.metal.t : 0.01, t);
    this.mixKey = '';
    this.mix(this.sub);
  },

  // mixagem dinâmica: sub de 0 (normal) a 1 (submerso), pausa abafa a música. Rampa rápida para afundar, lenta para voltar
  mix(sub) {
    if (!this.ready) return;
    this.sub = sub;
    const P = sndRoomPreset(this.roomId);
    const dry = this.space && P.dryLp ? P.dryLp : SND_OPEN_LP;
    const fxF = Math.min(dry, SND_OPEN_LP * Math.pow(SND_SUB_FX_LP / SND_OPEN_LP, sub));
    const musF = this.paused ? SND_PAUSE_LP : SND_OPEN_LP * Math.pow(SND_SUB_MUS_LP / SND_OPEN_LP, sub);
    const key = `${Math.round(fxF)}|${Math.round(musF)}|${sub.toFixed(2)}`;
    if (key === this.mixKey) return;
    const down = sub > 0.02 || this.paused;
    this.mixKey = key;
    const t = this.ac.currentTime, tc = down ? 0.08 : 0.35, B = this.bus;
    B.fxLP.frequency.setTargetAtTime(fxF, t, tc);
    B.fxMix.gain.setTargetAtTime(1 - 0.22 * sub, t, tc);
    B.musLP.frequency.setTargetAtTime(musF, t, this.paused ? 0.12 : tc);
    B.musMix.gain.setTargetAtTime(1 - 0.28 * sub, t, tc);
    this.reap(t);
  },

  muffle(on) {
    this.paused = !!on;
    this.mixKey = '';
    this.mix(on ? this.sub : 0);
  },

  wake() {
    // o navegador pode parar o áudio por conta própria (no Safari, 'interrupted' depois de o Mac dormir): pede para voltar
    const ac = this.ac;
    if (!ac || ac.state === 'running' || ac.state === 'closed') return;
    // sem gesto o navegador pode recusar; não é erro, o próximo gesto ou a volta à aba tenta de novo
    ac.resume().catch(() => {});
  },

  setVolume(kind, v) {
    this.vol[kind] = v;
    if (!this.ready) return;
    const t = this.ac.currentTime;
    if (kind === 'master') this.master.gain.setTargetAtTime(v, t, 0.05);
    if (kind === 'sfx') this.X.sfx.gain.setTargetAtTime(v, t, 0.05);
    if (kind === 'music') this.X.musOut.gain.setTargetAtTime(v, t, 0.05);
  },

  // ouvinte: centro e meia largura visível da câmera, em unidades do mundo
  listener() {
    if (typeof Camera === 'undefined') return { cx: 0, half: 800 };
    const V = typeof Display !== 'undefined' && Display.view;
    const s = Camera.s > 0 ? Camera.s : 1;
    return { cx: Camera.x || 0, half: (V && V.w ? V.w : 1600) / 2 / s };
  },

  // destino substituto de X.sfx para um som com posição: ganho → passa-baixa → pan → X.sfx. Volta um X derivado
  // (Object.create) com o sfx trocado e um registro do fim (synth.js anota em X.span). Soltar fica para reap().
  place(x, now) {
    const L = this.listener(), ac = this.ac;
    const P = typeof som3dPlace === 'function' ? som3dPlace(x, L.cx, L.half) : { pan: 0, gain: 1, lp: SND_OPEN_LP };
    const g = ac.createGain(); g.gain.value = P.gain;
    let head = g;
    const nodes = [g];
    if (P.lp < SND_OPEN_LP * 0.95) {
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = P.lp; f.Q.value = 0.6;
      head.connect(f); head = f; nodes.push(f);
    }
    if (ac.createStereoPanner) {
      const p = ac.createStereoPanner(); p.pan.value = P.pan;
      head.connect(p); head = p; nodes.push(p);
    }
    head.connect(this.X.sfx);
    const D = Object.create(this.X);
    D.sfx = g;
    D.span = { end: now };
    return { D, nodes };
  },

  // solta as cadeias espaciais que já terminaram (pelo relógio do áudio)
  // (passou do limite, saem as mais antigas: o som que acabou de tocar nunca é cortado)
  reap(now) {
    if (!this.chains.length) return;
    const alive = [];
    for (const c of this.chains) {
      if (c.end > now) alive.push(c);
      else this.unchain(c);
    }
    while (alive.length > SND_CHAINS_MAX) this.unchain(alive.shift());
    this.chains = alive;
  },

  unchain(c) {
    for (const n of c.nodes) { try { n.disconnect(); } catch (err) { /* já solto */ } }
  },

  // toca um efeito; evita metralhar o mesmo som e limita vozes num intervalo curto.
  // o.x (mundo) põe o som no estéreo quando o som 3D está ligado; sons de interface (ui*) ficam sempre no centro
  sfx(name, gain = 1, o) {
    if (!this.ready || this.muted || this.ac.state !== 'running') return;
    if (this.sfxMuted && !name.startsWith('ui')) return;
    const fn = SFX[name];
    if (!fn) return;
    const now = this.ac.currentTime;
    const prev = this.last.get(name) || -1;
    if (now - prev < 0.03) return;
    this.recent = this.recent.filter(t => now - t < 0.2);
    if (this.recent.length > SND_VOICES) return;
    this.recent.push(now);
    this.last.set(name, now);
    const opts = o || {};
    this.reap(now);
    let X = this.X, chain = null;
    if (this.space && Number.isFinite(opts.x) && !name.startsWith('ui')) {
      try { chain = this.place(opts.x, now); X = chain.D; } catch (err) { console.warn('som 3D falhou', name, err); chain = null; X = this.X; }
    }
    try { fn(X, now + 0.005, gain, opts); } catch (err) { console.warn('som falhou', name, err); }
    if (chain) {
      this.chains.push({ nodes: chain.nodes, end: Math.max(chain.D.span.end, now + SND_SPAN_MIN) + SND_SPAN_TAIL });
    }
  },
};

// navegadores só liberam áudio depois de um gesto do usuário. O Safari não aceita pointerdown nem touchstart como gesto:
// sem mousedown, click e touchend, quem usa só o mouse ou o toque ficaria sem som
for (const ev of ['pointerdown', 'mousedown', 'click', 'touchstart', 'touchend', 'keydown', 'keyup']) {
  addEventListener(ev, () => Sound.unlock(), { passive: true });
}
// voltar para a aba ou para o computador também acorda o áudio parado
for (const ev of ['focus', 'pageshow', 'visibilitychange']) {
  addEventListener(ev, () => Sound.wake());
}
