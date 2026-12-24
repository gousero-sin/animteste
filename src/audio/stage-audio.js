// Áudio gravado por cenário (Bastidor): tema, tema tenso e ambiência em camadas, tocados pelo Web Audio.
// Os arquivos são Ogg Opus embrulhados em script (assets/audio/<id>/<nome>.ogg.js → StageAudioData.add), porque o jogo
// roda por file:// e lá o navegador não deixa o Web Audio ler arquivo; por <script> carrega no Safari e no Chromium.
// Buffer decodificado dá loop exato (sem a falha do <audio loop>) e volume em rampa. Sem arquivo, com arquivo quebrado
// ou com a trilha "Sintetizada", a música volta para a síntese de src/audio/music.js. A Music chama start/stop/duck/update
// daqui, então nenhuma tela precisa mudar. Arquivos gerados por tools/audio/ (ver tools/audio/LEIA.md).
'use strict';

const SAU_FADE_IN = 0.9;     // segundos para entrar
const SAU_FADE_OUT = 1.2;    // segundos para sair (stop suave)
const SAU_MIX_SECS = 1.6;    // troca tema ↔ tema tenso
const SAU_EVENT_MAX = 3;     // sons esparsos tocando ao mesmo tempo
const SAU_SMOOTH = 0.04;     // constante de tempo das rampas de volume (s)
const SAU_KEEP = 2;          // cenários com buffers guardados (o atual e o anterior)
const SAU_EXT = /\.(ogg|m4a|mp3|wav)$/i;

// dados embrulhados: cada assets/audio/<id>/<nome>.ogg.js chama StageAudioData.add(src, meta, base64)
const StageAudioData = {
  entries: {},
  add(src, meta, b64) {
    this.entries[src] = { meta: meta || {}, b64 };
  },
};

function sauSrc(id, where, v) {
  if (typeof v !== 'string' || !SAU_EXT.test(v)) throw new Error(`StageAudio: cenário "${id}": ${where} precisa ser caminho de áudio (.ogg, .m4a, .mp3, .wav), veio ${v}`);
  return v;
}

function sauGain(id, where, v) {
  if (v === undefined) return 1;
  if (typeof v !== 'number' || v < 0 || v > 2) throw new Error(`StageAudio: cenário "${id}": ${where} precisa estar entre 0 e 2`);
  return v;
}

// motivo legível: o Safari rejeita decodeAudioData com DOMException de message vazia ou null
function sauWhy(err) {
  if (!err) return 'erro desconhecido';
  return err.message || err.name || String(err);
}

function sauB64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

const StageAudio = {
  tracks: {},          // id → ficha validada
  failed: new Set(),   // arquivos que não carregaram: não tenta de novo nesta sessão
  buffers: new Map(),  // src → Promise<{ buffer, meta }>
  owners: [],          // ids com buffers guardados, do mais recente ao mais antigo
  cur: null,           // { id, token, recorded, ready, music, intense, amb: [], events: [] }
  token: 0,
  env: 0, envTo: 0, envSecs: SAU_FADE_IN,
  mix: 0, duckLevel: 1, live: [],
  last: 0,
  // pontos de troca para os testes (Node não tem script, áudio nem relógio)
  io: {
    ac: () => (typeof Sound !== 'undefined' && Sound.ready ? Sound.ac : null),
    // barramento da música (Sound.bed): o tema e a ambiência gravados abafam junto na pausa e na câmera lenta
    out: () => (typeof Sound !== 'undefined' && Sound.ready ? Sound.bed || Sound.master : null),
    // carrega <src>.js uma vez; resolve com a entrada de StageAudioData
    fetch(src) {
      const have = StageAudioData.entries[src];
      if (have) return Promise.resolve(have);
      if (typeof document === 'undefined') return Promise.reject(new Error('sem DOM'));
      return new Promise((resolve, reject) => {
        const el = document.createElement('script');
        el.src = src + '.js';
        el.async = true;
        el.onload = () => (StageAudioData.entries[src] ? resolve(StageAudioData.entries[src]) : reject(new Error('script sem dados')));
        el.onerror = () => reject(new Error('script não carregou'));
        document.head.appendChild(el);
      });
    },
    decode(ac, entry) {
      return new Promise((resolve, reject) => {
        // Safari antigo só aceita a forma com callbacks
        const p = ac.decodeAudioData(sauB64(entry.b64), resolve, reject);
        if (p && p.then) p.then(resolve, reject);
      });
    },
    rand: Math.random,
  },

  // { music?, intense?, musicGain?, ambience?: [{ src, gain }], events?: [{ src: [..], every: [mín, máx], gain }] }
  register(id, A) {
    if (!A || typeof A !== 'object') throw new Error(`StageAudio: cenário "${id}": audio precisa ser objeto`);
    const t = {
      music: A.music === undefined ? null : sauSrc(id, 'music', A.music),
      intense: A.intense === undefined ? null : sauSrc(id, 'intense', A.intense),
      musicGain: sauGain(id, 'musicGain', A.musicGain),
      ambience: (A.ambience || []).map((a, i) => ({ src: sauSrc(id, `ambience[${i}].src`, a.src), gain: sauGain(id, `ambience[${i}].gain`, a.gain) })),
      events: (A.events || []).map((e, i) => {
        const at = `events[${i}]`;
        const src = Array.isArray(e.src) ? e.src : [e.src];
        if (!src.length) throw new Error(`StageAudio: cenário "${id}": ${at}.src vazio`);
        if (!Array.isArray(e.every) || e.every.length !== 2 || !(e.every[0] > 0) || !(e.every[1] >= e.every[0])) throw new Error(`StageAudio: cenário "${id}": ${at}.every precisa ser [mín, máx] em segundos`);
        return { src: src.map((s, k) => sauSrc(id, `${at}.src[${k}]`, s)), every: e.every.slice(), gain: sauGain(id, `${at}.gain`, e.gain) };
      }),
    };
    if (t.intense && !t.music) throw new Error(`StageAudio: cenário "${id}": intense sem music`);
    this.tracks[id] = Object.freeze(t);
    return t;
  },

  // tem tema gravado utilizável nesta sessão?
  hasMusic(id) {
    const t = this.tracks[id];
    return !!(t && t.music && !this.failed.has(t.music));
  },

  // buffer decodificado (guardado por arquivo); rejeita se o arquivo não existe ou não decodifica
  load(src) {
    let p = this.buffers.get(src);
    if (!p) {
      const ac = this.io.ac();
      if (!ac) return Promise.reject(new Error('áudio ainda não liberado'));
      p = this.io.fetch(src).then(entry => this.io.decode(ac, entry).then(buffer => ({ buffer, meta: entry.meta })));
      this.buffers.set(src, p);
      p.catch(() => this.buffers.delete(src));
    }
    return p;
  },

  // solta os buffers de cenários antigos (decodificado, um tema ocupa dezenas de MB)
  keep(id) {
    this.owners = [id, ...this.owners.filter(o => o !== id)].slice(0, SAU_KEEP);
    const live = new Set();
    for (const o of this.owners) {
      const t = this.tracks[o];
      if (!t) continue;
      for (const s of [t.music, t.intense, ...t.ambience.map(a => a.src), ...t.events.flatMap(e => e.src)]) if (s) live.add(s);
    }
    for (const src of [...this.buffers.keys()]) if (!live.has(src)) this.buffers.delete(src);
  },

  // começa o cenário. Devolve true quando o tema gravado assume (a síntese não deve tocar).
  // O som entra quando os buffers chegam; até lá fica em silêncio.
  start(id, style) {
    const t = this.tracks[id];
    const recorded = style === 'auto' && this.hasMusic(id);
    if (this.cur && this.cur.id === id && this.cur.recorded === recorded && this.envTo > 0) { this.fadeTo(1, SAU_FADE_IN); return recorded; }
    this.halt();
    if (!t || !this.io.ac()) return false;
    this.keep(id);
    const cur = { id, token: ++this.token, recorded, ready: false, music: null, intense: null, amb: [], events: t.events.map(spec => ({ spec, next: 0 })) };
    this.cur = cur;
    this.env = 0; this.mix = 0;
    this.fadeTo(1, SAU_FADE_IN);
    const want = [];
    if (recorded) {
      want.push(this.load(t.music).then(b => ({ role: 'music', b }), err => this.broken(t.music, id, err)));
      if (t.intense && !this.failed.has(t.intense)) want.push(this.load(t.intense).then(b => ({ role: 'intense', b }), err => this.broken(t.intense, id, err)));
    }
    t.ambience.forEach((a, i) => {
      if (!this.failed.has(a.src)) want.push(this.load(a.src).then(b => ({ role: 'amb', i, b }), err => this.broken(a.src, id, err)));
    });
    for (const ev of t.events) for (const s of ev.src) if (!this.failed.has(s)) this.load(s).catch(err => this.broken(s, id, err));
    Promise.all(want).then(list => this.begin(cur, list.filter(Boolean)));
    return recorded;
  },

  // buffers prontos: liga tudo no mesmo instante (tema e tenso andam juntos e trocam por volume)
  begin(cur, list) {
    if (this.cur !== cur) return;
    const ac = this.io.ac(), out = this.io.out();
    if (!ac || !out) return;
    const t0 = ac.currentTime + 0.05;
    for (const x of list) {
      const node = this.voice(ac, out, x.b, true, t0);
      if (x.role === 'music') cur.music = node;
      else if (x.role === 'intense') cur.intense = node;
      else cur.amb.push({ ...node, gain: this.tracks[cur.id].ambience[x.i].gain });
    }
    const now = ac.currentTime;
    for (const ev of cur.events) ev.next = now + this.wait(ev.spec);
    cur.ready = true;
    this.last = now;
    this.apply(true);
  },

  // fonte + ganho ligados na saída; em loop, a volta cai exatamente no fim gravado (meta.frames)
  voice(ac, out, b, loop, when) {
    const src = ac.createBufferSource();
    src.buffer = b.buffer;
    const g = ac.createGain();
    g.gain.value = 0;
    src.connect(g);
    g.connect(out);
    if (loop) {
      src.loop = true;
      const frames = b.meta && b.meta.frames;
      const sr = (b.meta && b.meta.sr) || b.buffer.sampleRate;
      if (frames && b.buffer.duration > frames / sr + 1e-4) { src.loopStart = 0; src.loopEnd = frames / sr; }
    }
    src.start(when);
    return { src, g };
  },

  // arquivo ausente ou quebrado: avisa uma vez; se era o tema, devolve a música para a síntese
  broken(src, id, err) {
    if (!this.failed.has(src)) {
      this.failed.add(src);
      console.warn(`StageAudio: não tocou ${src} (${sauWhy(err)}); seguindo sem ele`);
    }
    const cur = this.cur;
    if (cur && cur.id === id && cur.recorded && src === this.tracks[id].music) {
      this.halt();
      if (typeof Music !== 'undefined') { Music.stop(true); Music.start(id); }
    }
    return null;
  },

  wait(spec) {
    return spec.every[0] + this.io.rand() * (spec.every[1] - spec.every[0]);
  },

  fadeTo(level, secs) {
    this.envTo = level;
    this.envSecs = Math.max(0.01, secs);
  },

  stop(hard) {
    if (!this.cur) return;
    if (hard) { this.halt(); return; }
    this.fadeTo(0, SAU_FADE_OUT);
  },

  nodes() {
    const c = this.cur;
    if (!c) return [];
    return [c.music, c.intense, ...c.amb].filter(Boolean);
  },

  // para tudo agora e solta as fontes
  halt() {
    for (const n of [...this.nodes(), ...this.live]) {
      try { n.src.stop(); } catch (err) { /* já parada: stop duas vezes lança no Safari */ }
      try { n.g.disconnect(); } catch (err) { console.warn('StageAudio: disconnect falhou', err); }
    }
    this.live = [];
    this.cur = null;
    this.env = 0; this.envTo = 0;
  },

  duck(level) {
    this.duckLevel = level;
  },

  // por quadro: envelopes, troca para o tema tenso, sons esparsos e volumes
  update(intensity) {
    const c = this.cur;
    const ac = this.io.ac();
    if (!c || !ac) return;
    const now = ac.currentTime;
    const dt = Math.min(0.25, Math.max(0, now - this.last));
    this.last = now;
    if (!c.ready) return;
    const stepEnv = dt / this.envSecs;
    this.env = this.env < this.envTo ? Math.min(this.envTo, this.env + stepEnv) : Math.max(this.envTo, this.env - stepEnv);
    const mixTo = c.intense && intensity >= 2 ? 1 : 0;
    const stepMix = dt / SAU_MIX_SECS;
    this.mix = this.mix < mixTo ? Math.min(mixTo, this.mix + stepMix) : Math.max(mixTo, this.mix - stepMix);
    if (this.envTo === 0 && this.env <= 0) { this.halt(); return; }
    this.live = this.live.filter(n => !n.ended);
    for (const ev of c.events) {
      if (now < ev.next) continue;
      ev.next = now + this.wait(ev.spec);
      if (this.live.length >= SAU_EVENT_MAX || this.sfxLevel() <= 0) continue;
      const pool = ev.spec.src.filter(s => !this.failed.has(s) && this.buffers.has(s));
      if (pool.length) this.shot(c, pool[Math.floor(this.io.rand() * pool.length) % pool.length], ev.spec.gain);
    }
    this.apply(false);
  },

  // som esparso: buffer já decodificado toca uma vez
  shot(c, src, gain) {
    this.buffers.get(src).then(b => {
      const ac = this.io.ac(), out = this.io.out();
      if (this.cur !== c || !ac || !out) return;
      const n = this.voice(ac, out, b, false, ac.currentTime);
      n.g.gain.value = this.clamp01(this.sfxLevel() * this.env * gain);
      n.ended = false;
      n.src.onended = () => { n.ended = true; try { n.g.disconnect(); } catch (err) { console.warn('StageAudio: disconnect falhou', err); } };
      this.live.push(n);
    }, () => {});
  },

  // a saída é o master do Sound: aqui entram só o volume de música/efeitos, o duck e os envelopes
  musicLevel() {
    if (typeof Sound === 'undefined' || Sound.muted || !Sound.ready) return 0;
    return Sound.vol.music;
  },

  sfxLevel() {
    if (typeof Sound === 'undefined' || Sound.muted || Sound.sfxMuted || !Sound.ready) return 0;
    return Sound.vol.sfx;
  },

  clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  },

  set(node, v, now) {
    if (!node) return;
    const p = node.g.gain;
    if (now === null) p.value = v;
    else p.setTargetAtTime(v, now, SAU_SMOOTH);
    node.level = v;
  },

  apply(immediate) {
    const c = this.cur;
    const ac = this.io.ac();
    if (!c || !ac) return;
    const now = immediate ? null : ac.currentTime;
    const t = this.tracks[c.id];
    const m = this.musicLevel() * this.duckLevel * this.env * t.musicGain;
    this.set(c.music, this.clamp01(m * (c.intense ? 1 - this.mix : 1)), now);
    this.set(c.intense, this.clamp01(m * this.mix), now);
    const a = this.sfxLevel() * this.env;
    for (const x of c.amb) this.set(x, this.clamp01(a * x.gain), now);
  },
};
