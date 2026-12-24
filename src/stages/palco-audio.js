// Áudio gravado dos cenários (tema, tema tenso, ambiência e sons esparsos), gerado por tools/audio/palco-audio.mjs a
// partir das fichas em tools/audio/fichas/ e dos arquivos finalizados em assets/audio/<id>/. Não editar à mão: ajuste a
// ficha (ganho, intervalo) e rode o gerador de novo. Carrega depois de todos os cenários (extendStage precisa deles).
'use strict';

// Abismo Violeta
extendStage('abismo', {
  audio: {
    music: 'assets/audio/abismo/tema.ogg',
    intense: 'assets/audio/abismo/tenso.ogg',
    ambience: [{ src: 'assets/audio/abismo/vazio.ogg', gain: 0.5 }],
    events: [
      { src: ['assets/audio/abismo/corvo.ogg'], every: [14, 30], gain: 0.4 },
      { src: ['assets/audio/abismo/vidro.ogg'], every: [12, 26], gain: 0.4 },
    ],
  },
});

// Disco de Acreção
extendStage('acrecao', {
  audio: {
    music: 'assets/audio/acrecao/tema.ogg',
    intense: 'assets/audio/acrecao/tenso.ogg',
    ambience: [{ src: 'assets/audio/acrecao/cosmo.ogg', gain: 0.45 }],
    events: [
      { src: ['assets/audio/acrecao/lasca.ogg'], every: [10, 22], gain: 0.4 },
      { src: ['assets/audio/acrecao/pulso.ogg'], every: [14, 28], gain: 0.4 },
    ],
  },
});

// Bambuzal sob Chuva
extendStage('bambuzal', {
  audio: {
    music: 'assets/audio/bambuzal/tema.ogg',
    intense: 'assets/audio/bambuzal/tenso.ogg',
    ambience: [{ src: 'assets/audio/bambuzal/chuva.ogg', gain: 0.6 }],
    events: [
      { src: ['assets/audio/bambuzal/bambu.ogg'], every: [10, 22], gain: 0.45 },
      { src: ['assets/audio/bambuzal/trovao.ogg'], every: [20, 36], gain: 0.4 },
    ],
  },
});

// Beco do Pacto
extendStage('beco', {
  audio: {
    music: 'assets/audio/beco/tema.ogg',
    intense: 'assets/audio/beco/tenso.ogg',
    ambience: [{ src: 'assets/audio/beco/chuvafina.ogg', gain: 0.5 }],
    events: [
      { src: ['assets/audio/beco/lampiao.ogg'], every: [12, 24], gain: 0.4 },
      { src: ['assets/audio/beco/sino.ogg'], every: [22, 40], gain: 0.45 },
    ],
  },
});

// Convés ao Amanhecer
extendStage('conves', {
  audio: {
    music: 'assets/audio/conves/tema.ogg',
    intense: 'assets/audio/conves/tenso.ogg',
    ambience: [{ src: 'assets/audio/conves/mar.ogg', gain: 0.6 }],
    events: [
      { src: ['assets/audio/conves/gaivota.ogg'], every: [12, 26], gain: 0.4 },
      { src: ['assets/audio/conves/mastro.ogg'], every: [10, 22], gain: 0.4 },
    ],
  },
});

// Fundição a Vapor
extendStage('fundicao', {
  audio: {
    music: 'assets/audio/fundicao/tema.ogg',
    intense: 'assets/audio/fundicao/tenso.ogg',
    ambience: [{ src: 'assets/audio/fundicao/fabrica.ogg', gain: 0.55 }],
    events: [
      { src: ['assets/audio/fundicao/vapor.ogg'], every: [9, 20], gain: 0.45 },
      { src: ['assets/audio/fundicao/bigorna.ogg'], every: [12, 24], gain: 0.45 },
    ],
  },
});

// Arena de Lava
extendStage('lava', {
  audio: {
    music: 'assets/audio/lava/tema.ogg',
    intense: 'assets/audio/lava/tenso.ogg',
    ambience: [{ src: 'assets/audio/lava/magma.ogg', gain: 0.55 }],
    events: [
      { src: ['assets/audio/lava/erupcao.ogg'], every: [18, 34], gain: 0.5 },
      { src: ['assets/audio/lava/vapor.ogg'], every: [9, 20], gain: 0.4 },
    ],
  },
});

// Mar da Serenidade
extendStage('lunar', {
  audio: {
    music: 'assets/audio/lunar/tema.ogg',
    intense: 'assets/audio/lunar/tenso.ogg',
    ambience: [{ src: 'assets/audio/lunar/lua.ogg', gain: 0.4 }],
    events: [
      { src: ['assets/audio/lunar/radio.ogg'], every: [12, 26], gain: 0.35 },
      { src: ['assets/audio/lunar/impacto.ogg'], every: [16, 32], gain: 0.35 },
    ],
  },
});

// Cobertura Lux
extendStage('lux', {
  audio: {
    music: 'assets/audio/lux/tema.ogg',
    intense: 'assets/audio/lux/tenso.ogg',
    ambience: [{ src: 'assets/audio/lux/cidade.ogg', gain: 0.45 }],
    events: [
      { src: ['assets/audio/lux/cristais.ogg'], every: [12, 26], gain: 0.35 },
      { src: ['assets/audio/lux/taca.ogg'], every: [18, 34], gain: 0.35 },
    ],
  },
});

// Mercado Noturno
extendStage('mercado', {
  audio: {
    music: 'assets/audio/mercado/tema.ogg',
    intense: 'assets/audio/mercado/tenso.ogg',
    ambience: [{ src: 'assets/audio/mercado/feira.ogg', gain: 0.5 }],
    events: [
      { src: ['assets/audio/mercado/fogos.ogg'], every: [16, 30], gain: 0.4 },
      { src: ['assets/audio/mercado/panela.ogg'], every: [10, 22], gain: 0.4 },
    ],
  },
});

// Necrópole Dourada
extendStage('necropole', {
  audio: {
    music: 'assets/audio/necropole/tema.ogg',
    intense: 'assets/audio/necropole/tenso.ogg',
    ambience: [{ src: 'assets/audio/necropole/deserto.ogg', gain: 0.5 }],
    events: [
      { src: ['assets/audio/necropole/areia.ogg'], every: [10, 22], gain: 0.4 },
      { src: ['assets/audio/necropole/gongo.ogg'], every: [20, 36], gain: 0.45 },
    ],
  },
});

// Quebra-Mar
extendStage('quebramar', {
  audio: {
    music: 'assets/audio/quebramar/tema.ogg',
    intense: 'assets/audio/quebramar/tenso.ogg',
    ambience: [{ src: 'assets/audio/quebramar/ressaca.ogg', gain: 0.6 }],
    events: [
      { src: ['assets/audio/quebramar/boia.ogg'], every: [16, 32], gain: 0.4 },
      { src: ['assets/audio/quebramar/estouro.ogg'], every: [12, 24], gain: 0.5 },
    ],
  },
});

// Recife na Maré Baixa
extendStage('recife', {
  audio: {
    music: 'assets/audio/recife/tema.ogg',
    intense: 'assets/audio/recife/tenso.ogg',
    ambience: [{ src: 'assets/audio/recife/mare.ogg', gain: 0.55 }],
    events: [
      { src: ['assets/audio/recife/gaivota.ogg'], every: [14, 28], gain: 0.4 },
      { src: ['assets/audio/recife/onda.ogg'], every: [9, 20], gain: 0.4 },
    ],
  },
});

// Santuário Arcano
extendStage('santuario', {
  audio: {
    music: 'assets/audio/santuario/tema.ogg',
    intense: 'assets/audio/santuario/tenso.ogg',
    ambience: [{ src: 'assets/audio/santuario/salao.ogg', gain: 0.45 }],
    events: [
      { src: ['assets/audio/santuario/pagina.ogg'], every: [12, 26], gain: 0.35 },
      { src: ['assets/audio/santuario/cristal.ogg'], every: [14, 28], gain: 0.4 },
    ],
  },
});

// Planície da Tempestade
extendStage('storm', {
  audio: {
    music: 'assets/audio/storm/tema.ogg',
    intense: 'assets/audio/storm/tenso.ogg',
    ambience: [{ src: 'assets/audio/storm/chuva.ogg', gain: 0.6 }],
    events: [
      { src: ['assets/audio/storm/trovao.ogg'], every: [14, 30], gain: 0.55 },
      { src: ['assets/audio/storm/rajada.ogg'], every: [10, 22], gain: 0.45 },
    ],
  },
});

// Telhados da Cidade Proibida
extendStage('telhados', {
  audio: {
    music: 'assets/audio/telhados/tema.ogg',
    intense: 'assets/audio/telhados/tenso.ogg',
    ambience: [{ src: 'assets/audio/telhados/telhado.ogg', gain: 0.5 }],
    events: [
      { src: ['assets/audio/telhados/gongo.ogg'], every: [20, 36], gain: 0.45 },
      { src: ['assets/audio/telhados/telha.ogg'], every: [12, 24], gain: 0.4 },
    ],
  },
});

// Templo Nevado
extendStage('temple', {
  audio: {
    music: 'assets/audio/temple/tema.ogg',
    intense: 'assets/audio/temple/tenso.ogg',
    ambience: [{ src: 'assets/audio/temple/vento.ogg', gain: 0.55 }],
    events: [
      { src: ['assets/audio/temple/sino.ogg'], every: [18, 34], gain: 0.5 },
      { src: ['assets/audio/temple/carrilhao.ogg'], every: [12, 26], gain: 0.45 },
    ],
  },
});
