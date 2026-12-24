# Folha comum das gêmeas: Flux e Ikra

Decisão do coordenador (7/12/2026), depois das revisões que barraram o desenho da Ikra e apontaram que as gêmeas não se
reconhecem. Vale para as duas lutadoras e para a irmã que cada uma desenha no próprio supremo (`src/fx/flux-cine.js`,
`src/fx/ikra-cine.js`). A arte de referência (`out/multigods/referencia-gemeas.webp`) é inspiração de clima, paleta e
silhueta; o desenho é autoral.

## O que as duas têm igual

- **Mesma estatura e proporção:** corpo esguio e alongado, pescoço longo, ombros estreitos, mãos de dedos longos. Mesma
  escala (`scale` dentro de 0,02 uma da outra).
- **Cabeça alongada de alabastro claro,** nunca escura: crânio oval comprido, levemente inclinado para trás.
- **Rosto esculpido de máscara serena,** com relevo legível a 100% e a 30%: arco da sobrancelha, nariz fino, maçãs, lábios
  finos fechados e queixo; no lugar dos olhos, pálpebras fechadas (Ikra) ou duas fendas de luz (Flux). Nada de oval liso,
  nada de bola preta. A sombra de relevo é pintada (não é brilho aditivo que lava a pele).
- **Membros contínuos:** braço e perna como um traço só, com o cotovelo e o joelho dobrando dentro da forma, sem contorno
  separado por segmento e sem joelheira redonda de manequim. Mãos com dedos desenhados que abrem, fecham e fazem lâmina,
  porque o kit das duas depende desse gesto.
- **Roupa:** corpete claro com linhas de corte e frisos de ouro, cinto em V, saia ou vestido escuro até o chão, manto que cai
  dos ombros. Aros flutuantes nos pulsos.

## O que as separa

| | Flux (ouro, sol) | Ikra (prata, lua) |
|---|---|---|
| Pele | alabastro quente, sombra dourada | alabastro frio, sombra azul-prata |
| Cabeça | cabeleira de fogo para cima e para trás, coroa-halo de anéis de ouro em volta da cabeça | duas lâminas largas em meia-lua de prata que sobem das têmporas e abraçam a cabeça, halo azul-gelo suave na nuca |
| Atrás | disco solar ou anel de ouro | o grande crescente de prata e safira |
| Manto | ouro e fogo por dentro, escuro com estrelas quentes | azul-noite com constelações frias, debrum de ouro fino |
| Na mão | um Sol pequeno sobre a palma | uma meia-lua de luz safira sobre a palma |
| Olhos | duas fendas de luz dourada | pálpebras fechadas |

## A irmã no supremo

A irmã desenhada na cinemática é a mesma da lutadora real, não uma versão simplificada: mesma cabeça, mesmo rosto, mesma
cabeleira ou crescente, mesmo manto. Ela se mexe por inteiro (pernas, tronco, cabeça e os dois braços), com chaves de pose em
ordem crescente e sem salto de junta maior que o do Rōnin. Antes de entregar, ponha a captura da irmã do supremo ao lado da
vitrine da lutadora real e confira que são a mesma pessoa.

**Como desenhar (decisão de 7/12/2026):** cada cinemática desenha a irmã com a vista real dela, no molde do `Puppet` da
seleção (`src/ui/select.js:28-44`): um `F` de enfeite com `char: 'ikra'` (ou `'flux'`), `makeFighterView` e `play(anim)`
com as animações reais da irmã, num ajudante com o prefixo de quem desenha. Nada de cópia à mão do corpo da outra. Se a
irmã não estiver em `CHARS`, a cinemática segue sem ela. A simulação não muda: é só desenho.
