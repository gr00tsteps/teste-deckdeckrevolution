# DECK DECK REVOLUTION — Protótipo

Abra `index.html` no navegador (Chrome/Edge/Firefox). Não precisa de servidor.

## Estrutura
- `index.html`, `css/style.css`
- `js/data.js` – dados das 19 músicas e 8 especiais · `js/engine.js` – regras (sem DOM) · `js/ui.js` – telas · `js/audio.js`
- `assets/cards/` – cartas (WebP 460×651, convertidas dos PNGs originais) + `verso.webp`
- `assets/audio/` – 2 trilhas em loop e 10 SFX (sintetizados, originais; servem de placeholder)

## Regras implementadas
- Deck: 12 músicas + 5 especiais. Quem não tem carta ativa compra a do topo do deck.
- Quem ataca escolhe a skill (você começa; depois, quem vencer a rodada). Maior valor vence.
- Perdedora → cemitério. Vencedora perde, **permanentemente**, nessa skill o valor da carta adversária e **continua ativa até ser derrotada** (não volta ao deck, que não é reembaralhado); só quem perdeu compra a próxima carta do topo (`engine.js`, `Math.max(0, … - R.t[l])`). Valores alterados (dano acumulado, bônus e penalidades de especiais na rodada) aparecem em marcadores sobre os atributos da carta: vermelho = reduzido, verde = bônus, com o delta em relação ao valor impresso.
- Empate na skill: desempate por **Level** (número ao lado do nível), depois **Max Combo**, depois **BPM** (sempre o maior; em faixas como 74–222 vale o maior valor). Se tudo empatar (**empate técnico**, ex.: mesma música nos dois lados com valores iguais), as duas cartas vão ao cemitério.
- Antes da revelação, cada lado pode usar 1 especial (o Bot decide em segredo antes de você). Especiais usados não voltam.
- Vence quem mandar as 12 músicas do adversário ao cemitério.

## Interpretações de regras ambíguas (fáceis de mudar em `engine.js`)
- **Ordem dos efeitos:** Nerfando → Revés → penalidades (Slow Down, Speed Up, Campo Minado) → bônus (Shock +1, Sobrevida, Duo). Valores não ficam abaixo de 0.
- **Nerfando:** arredonda para baixo e afeta as duas cartas (exceto Beginner/Basic).
- **Campo Minado:** o +1 vale só para as suas músicas com ⚡ (Boom Boom Dollar e smooooch); a penalidade de −2 vale para a música do rival com AIR = 0.
- **Revés:** se os dois jogarem, o efeito se anula. O ramo "ESREVER ativa" (+3) não existe: não há carta com esse nome neste protótipo.
- **Fantastic Duo:** soma a skill da 2ª carta, zera essa skill nela e ela nunca vai ao cemitério: se a sua carta principal cair, a 2ª vira a carta ativa; senão volta ao topo do deck.
- **Segunda Chance:** sua carta atual volta ao deck, que é embaralhado, e você compra outra.
- **Sobrevida:** só importa na skill escolhida.

## Dicas
- Passe o mouse sobre as cartas (deck builder e mão) para ampliar; o texto do especial aparece ao selecioná-lo.
- Botões ♪ e 🔊 no topo silenciam música e efeitos.

- **Desfazer:** a skill só vale ao clicar em CONFIRMAR (clique de novo na skill para desmarcar/trocar). Na fase dos especiais, clique no especial de novo para desmarcar e use ◀ VOLTAR para refazer a escolha da skill (quando você é o atacante). Depois do último CONFIRMAR a rodada é resolvida.
