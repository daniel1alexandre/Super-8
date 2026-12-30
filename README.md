# 🎾 Super 8 - Beach Tennis Tournament Manager

Aplicativo web completo, moderno e responsivo para organização e gestão de torneios no formato **Super 8 de Beach Tennis**.

---

## 🏖️ O que é o Formato Super 8?

O torneio Super 8 é um formato dinâmico e consagrado no Beach Tennis individual:
- **8 Atletas** inscritos na chave.
- **7 Rodadas** de jogos simultâneos em 2 quadras (Quadra 1 e Quadra 2).
- **Duplas rotativas**: Cada atleta joga exatamente **uma partida ao lado de cada um dos outros 7 participantes** como parceiro de dupla e os enfrenta como adversários nas demais rodadas.
- **Classificação individual por pontos**:
  1. Maior número de vitórias
  2. Maior saldo de games (Games Pró - Games Contra)
  3. Maior quantidade de games pró

---

## 🏆 Torneios de Grupos (Regulamento CBT Beach Tennis 2026)

No menu **Torneios de Grupos** o organizador informa o título, a quantidade de duplas, a categoria
(Profissional, A, B, C, 40+, 50+, 60+) e o gênero (Masculino, Feminino ou Misto). O sistema então:

- **Monta os grupos** conforme a tabela do item 14: 3 a 5 duplas = todos contra todos; 6+ duplas = grupos de 3, com grupos de 4 absorvendo o resto.
- **Sorteia os grupos**: as duplas com maior ranking são cabeças de chave (uma por grupo) e as demais são sorteadas.
- **Gera os jogos** de cada grupo (1 set até 6 games, tie-break em 6x6) e valida os placares.
- **Classifica** pelo item 16: vitórias; empate entre 2 = confronto direto; entre 3+ = saldo de sets, saldo de games, game average e sorteio.
- **W.O.** (item 25): a dupla é desclassificada e seus jogos no grupo são anulados.
- **Monta a fase eliminatória** (item 15/16): 2 classificados por grupo (1 a partir de 48 duplas); 1º colocados como cabeças, byes para os melhores e 2º colocados sorteados no lado oposto da chave ao 1º do mesmo grupo. Jogos em melhor de 3 short sets com match tie-break.
- **Mistas com mais de 8 duplas** vão direto para a eliminatória simples (item 13.2).

---

## ✨ Funcionalidades

- **Gerador de Rodízio Automático**: Algoritmo oficial de 7 rodadas e 14 partidas que garante a rotação matemática perfeita de parceiros.
- **Placar Interativo em Tempo Real**: Controle de games ponto a ponto com botões rápidos `+` e `-`.
- **Leaderboard com Pódio Top 3**: Tabela de classificação individual atualizada instantaneamente a cada game marcado.
- **Modo TV / Telão**: Visual de alto contraste para telas e TVs na quadra/arena, com **rodízio automático** entre Todos os Confrontos, Realizados, Por Acontecer e Classificação, sempre ligado ao abrir o telão (rolagem automática quando a lista não cabe na tela) e botão **📡 Espelhar na TV** com o passo a passo de AirPlay, Chromecast/Smart View, Miracast e HDMI (a tela não apaga durante o torneio).
- **Compartilhar (WhatsApp)**: Mensagem padronizada com cabeçalho do app, nome do evento e as informações (classificação, últimos resultados e próximos jogos), em todos os torneios.
- **Mistas em vários formatos**: Super 4 a Super 12 Mistas (N homens + N mulheres), com grades que fazem cada atleta enfrentar uma vez cada pessoa do mesmo gênero.
- **Persistência Local (LocalStorage)**: Não perde o andamento dos jogos caso a página seja fechada ou recarregada.
- **Design Sunset & Sand**: Interface esportiva moderna em Dark Mode com tipografia Google Fonts (*Outfit* e *Plus Jakarta Sans*).

---

## 🚀 Como Executar

Por ser construído com HTML5, CSS3 puro e JavaScript moderno, você pode rodar este projeto diretamente:
1. Abra o arquivo `index.html` em qualquer navegador moderno.
2. Ou sirva via servidor local (ex: Live Server no VSCode, `python -m http.server 8000`, `npx serve`, etc.).

---

## 🛠️ Tecnologias Utilizadas

- **HTML5** Semântico
- **CSS3 Vanilla** (Variáveis CSS, Flexbox, CSS Grid, Glassmorphism, Micro-animações)
- **JavaScript Moderno (ES6+)**
- **Google Fonts** (Outfit + Plus Jakarta Sans)

---

## 🧪 Testes

```bash
node tests/schedule.test.js   # grades dos torneios Super
node tests/groups.test.js     # torneios de grupos (regras CBT)
```

---

Desenvolvido com dedicação para a comunidade de Beach Tennis!
