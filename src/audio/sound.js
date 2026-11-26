// Sistema de som em tempo real: contexto Web Audio liberado no primeiro gesto, barramentos de
// efeitos e música com reverb, compressor de saída e limite de vozes simultâneas.
'use strict';

const Sound = {
  ac: null, X: null, ready: false,
  vol: { master: 0.85, sfx: 1, music: 0.55 },
  last: new Map(),
  recent: [],
  muted: false,
  sfxMuted: false, // efeitos da luta calados (fundo do título, prévias); sons de menu continuam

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
    const sfx = ac.createGain(); sfx.gain.value = this.vol.sfx; sfx.connect(master);
    const sSend = ac.createGain(); sSend.gain.value = 0.2; sfx.connect(sSend); sSend.connect(rev);
    const mus = ac.createGain(); mus.gain.value = 1;
    const musOut = ac.createGain(); musOut.gain.value = this.vol.music;
    mus.connect(musOut); musOut.connect(master);
    const mSend = ac.createGain(); mSend.gain.value = 0.32; musOut.connect(mSend); mSend.connect(rev);
    this.ac = ac;
    this.master = master;
    this.X = { ac, SR, R, nb, bb, sfx, mus, musOut, ks: {} };
    this.ready = true;
    ac.onstatechange = () => this.wake();
    this.wake();
  },

  // o navegador pode parar o áudio por conta própria (no Safari, 'interrupted' depois de o Mac dormir): pede para voltar
  wake() {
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

  // toca um efeito; evita metralhar o mesmo som e limita vozes num intervalo curto
  sfx(name, gain = 1, o) {
    if (!this.ready || this.muted || this.ac.state !== 'running') return;
    if (this.sfxMuted && !name.startsWith('ui')) return;
    const fn = SFX[name];
    if (!fn) return;
    const now = this.ac.currentTime;
    const prev = this.last.get(name) || -1;
    if (now - prev < 0.03) return;
    this.recent = this.recent.filter(t => now - t < 0.2);
    if (this.recent.length > 18) return;
    this.recent.push(now);
    this.last.set(name, now);
    try { fn(this.X, now + 0.005, gain, o || {}); } catch (err) { console.warn('som falhou', name, err); }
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
