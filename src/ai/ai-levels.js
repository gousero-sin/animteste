// Níveis da CPU, de 1 a 9. O estilo (ai.js) diz COMO ela luta; o nível diz QUÃO BEM.
//
// Os multiplicadores valem sobre o estilo. `iq` liga o cérebro de ai-brain.js (0 = desligado):
// punição pelos quadros reais, leitura de hábitos, distância, pressão e cuidado com o relógio.
// Até o nível 4 o cérebro fica de fora e as decisões vêm só das probabilidades do estilo.
'use strict';

const AI_LEVELS = {
  1: { name: 'Novato', react: 18, def: 0.22, parry: 0, confirm: 0.32, punish: 0.15, antiAir: 0.2, combo: 0.32, tech: 0, mob: 0.42, best: 0, blockGo: 0.55, hesit: 0.6, flail: 0.012, iq: 0 },
  2: { name: 'Aprendiz', react: 10, def: 0.45, parry: 0.25, confirm: 0.55, punish: 0.4, antiAir: 0.45, combo: 0.6, tech: 0.2, mob: 0.6, best: 0, blockGo: 0.4, hesit: 0.3, flail: 0.004, iq: 0 },
  3: { name: 'Praticante', react: 5, def: 0.72, parry: 0.6, confirm: 0.78, punish: 0.7, antiAir: 0.72, combo: 0.8, tech: 0.4, mob: 0.8, best: 0, blockGo: 0.32, hesit: 0.12, flail: 0, iq: 0 },
  4: { name: 'Lutador', react: 0, def: 1, parry: 1, confirm: 1, punish: 1, antiAir: 1, combo: 1, tech: 0.6, mob: 1, best: 0, blockGo: 0.25, hesit: 0, flail: 0, iq: 0 },
  5: { name: 'Veterano', react: -3, def: 1.2, parry: 1.5, confirm: 1.08, punish: 1.2, antiAir: 1.35, combo: 1.2, tech: 0.75, mob: 1.12, best: 0.25, blockGo: 0.18, hesit: 0, flail: 0, iq: 0.3 },
  6: { name: 'Perito', react: -5, def: 1.4, parry: 2, confirm: 1.15, punish: 1.35, antiAir: 1.7, combo: 1.4, tech: 0.9, mob: 1.25, best: 0.5, blockGo: 0.12, hesit: 0, flail: 0, iq: 0.5 },
  7: { name: 'Campeão', react: -6, def: 1.55, parry: 2.5, confirm: 1.22, punish: 1.5, antiAir: 2, combo: 1.6, tech: 0.95, mob: 1.35, best: 0.68, blockGo: 0.08, hesit: 0, flail: 0, iq: 0.7 },
  8: { name: 'Mestre', react: -8, def: 1.75, parry: 3.2, confirm: 1.3, punish: 1.7, antiAir: 2.4, combo: 1.8, tech: 1, mob: 1.45, best: 0.85, blockGo: 0.04, hesit: 0, flail: 0, iq: 0.85, sharp: true },
  9: { name: 'Lendário', react: -9, def: 1.9, parry: 3.8, confirm: 1.35, punish: 1.85, antiAir: 2.7, combo: 2, tech: 1, mob: 1.5, best: 0.95, blockGo: 0.02, hesit: 0, flail: 0, iq: 1, sharp: true },
};

// nomes antigos continuam valendo: configurações salvas, ?nivel= na URL e testes
const AI_LEVEL_ALIAS = { facil: 2, normal: 4, dificil: 6, mestre: 8 };
const AI_LEVEL_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const AI_LEVEL_DEFAULT = 5;

// o que o jogador lê ao escolher o nível
const AI_LEVEL_INFO = {
  1: 'demora a reagir, quase não bloqueia e aperta botão à toa. Bom para aprender os comandos.',
  2: 'reage devagar, bloqueia pouco e larga os combos no meio.',
  3: 'já bloqueia e pune o erro óbvio, mas ainda dá muita brecha.',
  4: 'equilibrado: bloqueia, pune e fecha combos de vez em quando.',
  5: 'pune pelo tempo real de recuperação e foge do que não se bloqueia.',
  6: 'guarda distância, cerca quem levanta e pressiona a guarda até quebrar.',
  7: 'estuda você: lê seus hábitos, seus pulos e o que você faz depois de bloquear.',
  8: 'quase sem brechas: apara no tempo certo e guarda o supremo para fechar a luta.',
  9: 'reage no limite e usa contra você tudo o que aprende, de um round para o outro.',
};

// `level` pode ser número, texto do número ou nome antigo; o resto cai no padrão pedido
function aiLevelKey(level, fallback = AI_LEVEL_ALIAS.normal) {
  if (AI_LEVEL_ALIAS[level]) return AI_LEVEL_ALIAS[level];
  const n = Number(level);
  return AI_LEVELS[n] ? n : fallback;
}
