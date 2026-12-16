# DECK DECK REVOLUTION — Protótipo

Abra `index.html` no navegador (Chrome/Edge/Firefox). Não precisa de servidor.

## Estrutura
- `index.html`, `css/style.css`
- `js/data.js` (36 músicas, 11 especiais) · `js/engine.js` (regras, sem DOM) · `js/ui.js` (telas) · `js/audio.js`
- `assets/cards/` – cartas (WebP) + `verso.webp`
- `assets/ui/` – logo oficial e elementos visuais (fundo, foguete, nuvens, planetas, gauge ENERGY, julgamentos, notas, banners de fase, botões)
- `assets/fonts/` – Archivo Black e Fira Sans (OFL)
- `assets/audio/` – músicas e efeitos (ver "Créditos")

## Telas
1. **Abertura** ("Pressione START") → **Menu** (Jogar / Como jogar).
2. **Deck builder** – abas Músicas/Especiais, cartas ordenadas por Level, preview ampliado à esquerda.
3. **Batalha** – READY, barras ENERGY (cartas vivas de cada lado, vira arco-íris com 12/12 e pisca vermelho com ≤3), julgamentos (Marvelous/Perfect/Great/Good/Miss/N.G.) a cada rodada.
4. **Resultados** – STAGE CLEARED/FAILED, nota (AAA…E), estrelas e estatísticas.
Header: ⌂ Menu, ↻ Reiniciar (com confirmação), ♪ Música, ◖)) Efeitos.

## Regras implementadas
- Deck: 12 músicas + 5 especiais. Quem não tem carta ativa compra a do topo do deck.
- Quem ataca escolhe a skill (você começa; depois, quem vencer a rodada). Maior valor vence.
- Perdedora → cemitério. Vencedora perde, **permanentemente**, nessa skill o valor da carta adversária e **continua ativa até ser derrotada**; só quem perdeu compra a próxima carta (`engine.js`).
- Empate na skill: desempate por **Level**, depois **Max Combo**, depois **BPM** (maior). Se tudo empatar (**empate técnico**), as duas cartas vão ao cemitério.
- Antes da revelação cada lado pode usar 1 especial (o Bot decide em segredo antes de você). A skill e o especial só valem ao CONFIRMAR; ◀ Voltar refaz a escolha da skill.
- Vence quem mandar as 12 músicas do adversário ao cemitério.
- Valores alterados (dano acumulado, Shock Arrow, especiais) aparecem em marcadores sobre os atributos da carta: vermelho = reduzido, verde = bônus.

## Interpretações de regras ambíguas (fáceis de mudar em `engine.js`)
- **Ordem dos efeitos:** Nerfando → Revés → penalidades (Slow Down, Speed Up, Sem Pular, Descongelar, Shock Arrow) → bônus (Shock +1, Earthworm, Sobrevida, Duo). Valores não ficam abaixo de 0.
- **Nerfando:** arredonda para baixo e afeta as duas cartas (exceto Beginner/Basic).
- **Shock Arrow (duradouro):** vale pelo resto da partida (`MINE_DURATION` em `data.js`): suas músicas ⚡ ganham +1 em tudo e a música do rival com AIR = 0 perde 2 na maior skill, a cada rodada.
- **Revés:** se os dois jogarem, o efeito se anula.
- **Efeitos permanentes:** Boost (−3 CHAOS), Brakes (−3 VOLTAGE), Jump Off (−3 AIR), Freeze Off (−3 FREEZE) e Waves (+3 TRICKS) ficam gravados na carta ativa (o redutor, na do oponente; Waves, na sua) até ela cair, nunca abaixo de 0. Os marcadores vermelho/verde continuam aparecendo nas rodadas seguintes. Tabela em `PERM` (`data.js`).
- **Fantastic Duo:** soma a skill da 2ª carta e zera essa skill nela; se a principal cair, a 2ª vira a carta ativa; senão volta ao topo do deck.
- **Segunda Chance:** sua carta atual volta ao deck, que é embaralhado, e você compra outra.

## Créditos e licença dos assets
- Visual (fundo, foguete, nuvens, planetas, gauge ENERGY, julgamentos, notas, banners, botões do menu) e sons de interface/BGM de menu, deck builder e resultados vêm do tema **PROJECT WORLD** (SchneiderAFX, Curilang), baseado em DanceDanceRevolution/KONAMI.
- Pelo README do tema: **não usar em locais/arcades públicos, não usar com fins monetários e não usar para ofender terceiros**. Este protótipo é só para teste interno; revise essas condições antes de qualquer divulgação.
- `bgm_battle.mp3` e os efeitos `deal`, `flip`, `win`, `lose`, `tie`, `special` foram sintetizados para o protótipo (originais).
- Fontes: Archivo Black e Fira Sans (SIL Open Font License).

## Julgamentos e EX Score
Do ponto de vista do jogador, a cada rodada (`engine.js`, final de `resolve`):
- **Marvelous** vitória com margem ≥ 5 · **Perfect** margem 2–4 · **Great** margem 1 · **Good** vitória por desempate (Level/Max Combo/BPM) · **Miss** derrota ou empate técnico.
- **O.K. / N.G.** só em rodadas de **FREEZE** (a skill "hold"), somados ao julgamento acima: O.K. se você vence, N.G. se perde.
- **EX Score** = 4×Marvelous + 3×Perfect + 2×Great + 1×Good + 0×Miss + 4×O.K. + 0×N.G. (tabela `EXPTS` em `data.js`).

## Layout mobile
O jogo é responsivo (mesmos arquivos, sem versão separada):
- **Celular em pé (≤ 700 px):** menu e builder em 3 colunas com lupa 🔍 em cada carta (toque na lupa ou na carta ativa abre o preview em tela cheia); batalha em coluna única com as duas cartas lado a lado, skills em grade 3×2, mão de especiais sempre visível e **barra de ação fixa no rodapé** (Confirmar / Voltar) ao alcance do polegar; a página rola sozinha até os especiais quando chega a hora de usá-los.
- **Celular deitado (altura ≤ 520 px):** batalha em duas colunas (cartas à esquerda; barras ENERGY, skills e especiais à direita); botões do menu lado a lado.
- **Toque:** sem efeitos de hover/som de hover, "TOQUE PARA COMEÇAR", alvos de toque ≥ 44 px, `100dvh` e áreas seguras (notch) respeitadas.
- Testado em 390×844, 844×390, 360×640 e 768×1024 (sem rolagem horizontal).
