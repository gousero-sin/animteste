// Pujithy, o Eremita: sons. O CEDRO é madeira densa e seca: o toque oco (um passa-banda curto em volta de 1 kHz e dois
// tons triangulares graves que morrem rápido), mais grave e com o corpo inteiro no golpe pesado. O LATÃO da lanterna
// tilinta (parciais de sino inarmônicas, longas no pouso e curtas no aviso), a CORRENTE chocalha (uma fileira de pings
// agudos desencontrados), o MANTO de lã corta o ar (ruído grave que varre), a SANDÁLIA de corda estala seca no chão.
// A Vigília tem o rangido da madeira segura (um zumbido grave de cedro que dura exatamente a janela). No supremo: a tinta
// que escurece o caminho, os seis degraus de luz (sinos que sobem de tom) e o fecho do círculo.
'use strict';

const pjtSP = o => (o && o.pitch ? o.pitch : 1);
// o toque oco do cedro
function pjtTok(X, t, g, f = 1000, body = 1) {
  aNoise(X, t, 0.05, { type: 'bandpass', f, q: 6, a: 0.0006, peak: 0.42 * g, d: 0.045 }, X.sfx);
  aTone(X, t, { f: f * 0.32, f1: f * 0.26, ft: 0.06, d: 0.09 * body, peak: 0.36 * g, a: 0.001, type: 'triangle' }, X.sfx);
  aTone(X, t, { f: f * 0.51, d: 0.05 * body, peak: 0.16 * g, a: 0.001, type: 'triangle' }, X.sfx);
}
// o latão: parciais inarmônicas de sino
function pjtBell(X, t, g, f = 1900, len = 0.6) {
  for (const [m, a, d] of [[1, 0.1, 1], [2.32, 0.05, 0.6], [4.07, 0.03, 0.35], [5.4, 0.014, 0.2]]) aTone(X, t, { f: f * m, d: len * d, peak: a * g, a: 0.001, type: 'sine' }, X.sfx);
}
// a corrente: elos que batem uns nos outros
function pjtJingle(X, t, g, n = 5) {
  for (let i = 0; i < n; i++) {
    const dt = i * 0.022 + (i % 2) * 0.008, f = 3100 + ((i * 7) % 5) * 380;
    aTone(X, t + dt, { f, d: 0.05, peak: (0.05 - i * 0.005) * g, a: 0.0006, type: 'sine' }, X.sfx);
    aNoise(X, t + dt, 0.012, { type: 'highpass', f: 5000, q: 1, a: 0.0004, peak: 0.06 * g, d: 0.01 }, X.sfx);
  }
}
// o manto de lã cortando o ar
function pjtCloth(X, t, g, dur = 0.18, f0 = 500, f1 = 1300) {
  aNoise(X, t, dur, { type: 'bandpass', f: f0, f1, ft: dur * 0.8, q: 0.9, a: dur * 0.3, peak: 0.22 * g, d: dur * 0.6 }, X.sfx);
}
// o baque surdo no corpo
function pjtThud(X, t, g, f = 120) {
  aTone(X, t, { f, f1: f * 0.45, ft: 0.1, d: 0.16, peak: 0.6 * g, a: 0.001 }, X.sfx);
}
// a terra e as folhas do bambuzal
function pjtLeaves(X, t, g, dur = 0.25) {
  aNoise(X, t, dur, { type: 'highpass', f: 1800, f1: 3500, ft: dur * 0.7, q: 0.5, a: 0.01, peak: 0.16 * g, d: dur * 0.8 }, X.sfx);
  aNoise(X, t, dur * 0.8, { brown: true, type: 'lowpass', f: 900, q: 0.6, a: 0.006, peak: 0.2 * g, d: dur * 0.6 }, X.sfx);
}

Object.assign(SFX, {
  // ---------- golpes ----------
  // os nós dos dedos: estalo curto e seco, o baque leve
  pjtKnuckle(X, t, g, o) { pjtThud(X, t, 0.6 * g, 190 * pjtSP(o)); aNoise(X, t, 0.03, { type: 'bandpass', f: 2300, q: 2, a: 0.0005, peak: 0.36 * g, d: 0.025 }, X.sfx); },
  pjtKnuckleBig(X, t, g) { pjtThud(X, t, g, 150); aNoise(X, t, 0.05, { type: 'bandpass', f: 1800, q: 1.5, a: 0.0005, peak: 0.5 * g, d: 0.04 }, X.sfx); pjtCloth(X, t, 0.6 * g, 0.2, 400, 900); },
  // a palma aberta: o tapa grave e largo
  pjtPalm(X, t, g) { pjtThud(X, t, 0.7 * g, 140); aNoise(X, t, 0.07, { type: 'lowpass', f: 2600, q: 0.7, a: 0.001, peak: 0.42 * g, d: 0.06 }, X.sfx); },
  // o cedro na carne
  pjtWood(X, t, g, o) { pjtTok(X, t, g, 1050 * pjtSP(o)); pjtThud(X, t + 0.005, 0.55 * g, 130); },
  pjtWoodHeavy(X, t, g) { pjtTok(X, t, 1.1 * g, 820, 1.6); pjtThud(X, t, g, 95); pjtCloth(X, t - 0.04, 0.6 * g, 0.16, 300, 900); pjtJingle(X, t + 0.03, 0.6 * g, 4); },
  // a sandália de corda: o estalo seco e o baque
  pjtSandal(X, t, g, o) { pjtThud(X, t, 0.7 * g, 160 * pjtSP(o)); aNoise(X, t, 0.04, { type: 'bandpass', f: 1500, q: 1.4, a: 0.0006, peak: 0.34 * g, d: 0.035 }, X.sfx); },
  pjtKnee(X, t, g) { pjtThud(X, t, g, 110); aNoise(X, t, 0.05, { type: 'lowpass', f: 1600, q: 0.8, a: 0.001, peak: 0.36 * g, d: 0.04 }, X.sfx); },
  // a varrida rente: o pano raspa, a terra e as folhas levantam
  pjtSweep(X, t, g) { pjtCloth(X, t, g, 0.22, 300, 1100); pjtLeaves(X, t + 0.03, 0.8 * g, 0.28); pjtTok(X, t + 0.04, 0.5 * g, 900); },
  // o passo da estrela: o pé firma e o cabo toca o centro da guarda
  pjtStarStep(X, t, g) { pjtThud(X, t, 0.7 * g, 100); pjtTok(X, t + 0.02, 0.9 * g, 940, 1.3); pjtBell(X, t + 0.03, 0.4 * g, 2300, 0.4); },
  // a serra que sobe: o assobio do cedro e o toque
  pjtSaw(X, t, g) { aNoise(X, t, 0.2, { type: 'bandpass', f: 700, f1: 2200, ft: 0.16, q: 2.5, a: 0.02, peak: 0.22 * g, d: 0.16 }, X.sfx); pjtTok(X, t + 0.06, g, 1150); },
  // a resposta da Vigília: o cedro varre e o latão tilinta junto
  pjtAnswer(X, t, g) { pjtCloth(X, t, g, 0.2, 250, 1200); pjtTok(X, t + 0.05, 1.1 * g, 880, 1.5); pjtThud(X, t + 0.05, g, 90); pjtBell(X, t + 0.06, 0.5 * g, 1700, 0.5); },
  // a porteira: o cabo atravessado bate no peito
  pjtGate(X, t, g) { pjtTok(X, t, g, 760, 1.8); pjtThud(X, t, 1.1 * g, 80); pjtJingle(X, t + 0.02, 0.6 * g, 4); },
  // a lua no bambu: o arco longo que assobia e o toque
  pjtMoon(X, t, g) { aNoise(X, t, 0.26, { type: 'bandpass', f: 500, f1: 1600, ft: 0.22, q: 1.6, a: 0.05, peak: 0.2 * g, d: 0.2 }, X.sfx); pjtTok(X, t + 0.1, g, 980); },
  // o degrau de pedra: a ponta do cajado crava no chão
  pjtStone(X, t, g) { pjtTok(X, t, 1.2 * g, 700, 1.8); pjtThud(X, t, 1.1 * g, 70); pjtLeaves(X, t + 0.02, 0.6 * g, 0.3); },
  // ---------- a lanterna e a Vigília ----------
  // o tilintar da colocação: o latão pousa no chão
  pjtChime(X, t, g) { pjtBell(X, t, g, 1900, 0.9); pjtTok(X, t, 0.4 * g, 600); pjtJingle(X, t + 0.05, 0.5 * g, 3); },
  // os últimos 30 quadros: dois tilintares curtos e mais agudos
  pjtWarnChime(X, t, g) { pjtBell(X, t, 0.8 * g, 2600, 0.25); pjtBell(X, t + 0.12, 0.7 * g, 2600, 0.25); },
  // a luz volta para a mão: o sino que sobe e a corrente
  pjtRecall(X, t, g) { aTone(X, t, { f: 1300, f1: 2100, ft: 0.2, d: 0.3, peak: 0.07 * g, a: 0.02, type: 'sine' }, X.sfx); pjtJingle(X, t + 0.15, 0.8 * g, 6); },
  // recolher em vão (a luz já tinha voltado): o sino abafado
  pjtRecallVoid(X, t, g) { pjtBell(X, t, 0.4 * g, 1300, 0.2); },
  // a corrente chocalha (gestos, tirar do gancho)
  pjtChain(X, t, g) { pjtJingle(X, t, g, 6); },
  // a Vigília: o cedro firmado range durante a janela (dur = a janela em segundos) e solta no fim
  pjtWoodOn(X, t, g, o) {
    const dur = o && o.dur ? o.dur : 0.05;
    pjtTok(X, t, 0.8 * g, 880);
    aTone(X, t, { f: 82, d: dur, peak: 0.22 * g, a: 0.004, type: 'sawtooth' }, X.sfx);
    aNoise(X, t, dur, { type: 'bandpass', f: 420, q: 8, a: 0.004, peak: 0.12 * g, d: dur }, X.sfx);
  },
  pjtWoodOff(X, t, g) { pjtTok(X, t, 0.45 * g, 1100); },
  // o manto e o cajado cortando o ar (preparo dos pesados)
  pjtSwish(X, t, g, o) { pjtCloth(X, t, g, 0.16, 350 * pjtSP(o), 1400 * pjtSP(o)); },
  // ---------- o supremo ----------
  pjtXOpen(X, t, g) { pjtTok(X, t, 1.2 * g, 900, 1.6); pjtBell(X, t + 0.02, 0.8 * g, 1600, 1.2); pjtThud(X, t, g, 90); },
  // a tinta cobre o caminho: o grave que escurece
  pjtInk(X, t, g) { aTone(X, t, { f: 65, f1: 48, ft: 1.2, d: 1.4, peak: 0.4 * g, a: 0.2, type: 'sine' }, X.sfx); aNoise(X, t, 1.2, { brown: true, type: 'lowpass', f: 500, f1: 180, ft: 1, q: 0.6, a: 0.3, peak: 0.18 * g, d: 0.9 }, X.sfx); },
  // a estrela se desfaz em seis pontos
  pjtStars(X, t, g) { for (let i = 0; i < 6; i++) pjtBell(X, t + i * 0.05, 0.35 * g, 2200 + i * 160, 0.5); },
  // um degrau de luz: o sino sobe meio tom a cada degrau (o)
  pjtXStep(X, t, g, o) { const p = pjtSP(o); pjtTok(X, t, 0.8 * g, 950 * p); pjtBell(X, t + 0.01, 0.7 * g, 1500 * p, 0.7); pjtThud(X, t, 0.6 * g, 110); },
  // o sino de cada degrau (o tom sobe pelo pitch)
  pjtXBell(X, t, g, o) { pjtBell(X, t, g, 1500 * pjtSP(o), 0.9); },
  // o sexto: o sino grande e o cedro com o corpo todo
  pjtXStepTop(X, t, g) { pjtTok(X, t, 1.1 * g, 1200, 1.6); pjtBell(X, t, g, 1180, 1.6); pjtBell(X, t + 0.03, 0.5 * g, 2360, 1.2); pjtThud(X, t, g, 90); },
  // a varrida que fecha o círculo
  pjtXFinal(X, t, g) {
    pjtCloth(X, t, g, 0.3, 200, 1400);
    pjtTok(X, t + 0.12, 1.3 * g, 720, 2); pjtThud(X, t + 0.12, 1.3 * g, 60);
    pjtBell(X, t + 0.14, 0.9 * g, 950, 2); pjtJingle(X, t + 0.16, g, 8);
  },
  // a luz volta ao lugar de origem: o sino que desce manso
  pjtXHome(X, t, g) { aTone(X, t, { f: 2400, f1: 1600, ft: 0.5, d: 0.7, peak: 0.06 * g, a: 0.04, type: 'sine' }, X.sfx); pjtBell(X, t + 0.3, 0.5 * g, 1900, 0.8); },
});
