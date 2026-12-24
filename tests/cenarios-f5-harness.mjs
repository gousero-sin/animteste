// Apoio dos testes dos cenários novos da F5 (Mercado Noturno e Telhados da Cidade Proibida): pacote da simulação com e
// sem as fichas de palco, impressão digital de uma luta IA x IA e a vista do cenário com um canvas de mentira.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simFiles } from './harness.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const read = f => fs.readFileSync(path.join(root, f), 'utf8');
// listas que vêm do vm são de outro realm: copiar antes de comparar
export const arr = a => Array.from(a, v => v);
export const PALCO_F5 = ['src/palco/mercado.js', 'src/palco/telhados.js'];

const SIM_API = `\n;({ buildRoster, createMatch, stepMatch, createAI, aiInput, STAGE_PROPS, palcoOf, palZonesAt })`;

// without = arquivos tirados do pacote (para comparar a luta com e sem as fichas novas)
export function simBundle({ without = [] } = {}) {
  const files = simFiles().filter(f => !without.includes(f));
  const code = files.map(f => read(f)).join('\n;\n') + SIM_API;
  const S = vm.runInContext(code, vm.createContext({ console }), { filename: 'cenarios-f5-sim.js' });
  S.buildRoster();
  return S;
}

export function fingerprint(S, { stage, p1 = 'ronin', p2 = 'magnus', seed = 7, frames = 1500 } = {}) {
  const M = S.createMatch({ p1, p2, seed, stage, skipIntro: true });
  const a = S.createAI(0, 'aggressive', 11, 6), b = S.createAI(1, 'defensive', 23, 6);
  let h = 2166136261;
  const mix = v => { h = Math.imul(h ^ (Math.round(v * 100) | 0), 16777619) >>> 0; };
  const kinds = new Set();
  for (let f = 0; f < frames && M.phase !== 'matchEnd'; f++) {
    S.stepMatch(M, [S.aiInput(a, M), S.aiInput(b, M)]);
    for (const F of M.fighters) { mix(F.x); mix(F.y); mix(F.hp); }
    for (const pr of M.props) { mix(pr.x); mix(pr.y); mix(pr.hp); mix(pr.id); kinds.add(pr.kind); }
    mix(M.events.length);
  }
  return { h, M, kinds: [...kinds] };
}

// ---------- vista ----------
const VIEW_FILES = [
  'src/engine/math.js', 'src/engine/stage.js', 'src/scene/biombo.js', 'src/scene/alvorada.js', 'src/audio/synth.js', 'src/audio/music.js',
  'src/scene/bastidor-view.js', 'src/scene/paredes.js', 'src/scene/paredes-mats.js', 'src/scene/paredes-mats2.js', 'src/fx/props.js',
  'src/stages/mercado-art.js', 'src/stages/mercado-vivo.js', 'src/stages/mercado-props.js', 'src/stages/mercado.js',
  'src/stages/telhados-art.js', 'src/stages/telhados-vivo.js', 'src/stages/telhados-props.js', 'src/stages/telhados.js',
];
const VIEW_STUBS = `
  const ARENA = { half: 1000, wallPad: 34, maxSep: 960 };
  const SFX = {};
  const FXP = { events: {} };
  const Kairos = new Proxy({}, { get: () => () => {} });
  const __sons = [];
  const Sound = { ready: true, muted: false, sfxMuted: false, vol: { master: 1, music: 0.5, sfx: 1 }, ac: { state: 'running', currentTime: 0 }, X: null, sfx(n, v, o) { __sons.push(n); } };
`;
const VIEW_API = `\n;({ STAGES, STAGE_ORDER, WALL_ART, drawStageBack, drawWalls, PRP_ART, SFX, SONGS, Mercado, Tel, Alvorada,
  MKT_LAMP_DEFS, MKT_CRACKER, TEL_GONG, sons: __sons })`;

export function loadView() {
  const code = VIEW_STUBS + VIEW_FILES.map(f => read(f)).join('\n;\n') + VIEW_API;
  return vm.runInContext(code, vm.createContext({ console, Math }), { filename: 'cenarios-f5-view.js' });
}

// canvas de mentira: toda chamada vira um nome no log; gradientes aceitam paradas; números NaN são anotados
export function fakeCtx(log = [], bad = []) {
  const grad = { addColorStop() {} };
  return new Proxy({ log }, {
    get(t, k) {
      if (k in t) return t[k];
      return (...a) => {
        log.push(String(k));
        if (a.some(v => typeof v === 'number' && !Number.isFinite(v))) bad.push(String(k));
        return String(k).startsWith('create') ? grad : String(k) === 'measureText' ? { width: 10 } : undefined;
      };
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

export const CAM = { x: 0, y: -162, s: 1.3, ox: 0, oy: 0, rot: 0 };
export const VIEWPORT = { x: 0, y: 0, w: 1280, h: 720 };

// luta de mentira para o step/onEvent: dois lutadores parados e a câmera do quadro
export function fakeGame(over = {}) {
  const fighters = [{ x: -150, y: 0, vx: 0, vy: 0, st: 'idle' }, { x: 150, y: 0, vx: 0, vy: 0, st: 'idle' }];
  return { M: { fighters, hitstop: 0, round: 1, timer: 99 * 60, wins: [0, 0], winsNeeded: 2, ...over }, views: [], cam: CAM, frame: 0 };
}

// desenha um quadro inteiro do cenário (fundo, paredes, plano da luta e primeiro plano); devolve o log e os NaN
export function drawFrame(V, st, G, time = 1) {
  const log = [], bad = [];
  const ctx = fakeCtx(log, bad);
  V.drawStageBack(ctx, st, CAM, VIEWPORT, time);
  V.drawWalls(ctx, st);
  st.floor(ctx, time, CAM, VIEWPORT);
  st.front(ctx, time, CAM, VIEWPORT, { M: G && G.M });
  return { log, bad };
}

// todo número do objeto (recursivo) é finito
export function allFinite(o, seen = new Set()) {
  if (typeof o === 'number') return Number.isFinite(o);
  if (!o || typeof o !== 'object' || seen.has(o)) return true;
  seen.add(o);
  return Object.values(o).every(v => typeof v === 'function' || allFinite(v, seen));
}
