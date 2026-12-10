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

## ✨ Funcionalidades

- **Gerador de Rodízio Automático**: Algoritmo oficial de 7 rodadas e 14 partidas que garante a rotação matemática perfeita de parceiros.
- **Placar Interativo em Tempo Real**: Controle de games ponto a ponto com botões rápidos `+` e `-`.
- **Leaderboard com Pódio Top 3**: Tabela de classificação individual atualizada instantaneamente a cada game marcado.
- **Modo TV / Telão**: Visual otimizado de alto contraste para transmissão em telas e TVs na quadra/arena.
- **Exportação & WhatsApp**: Formatação automática dos resultados para envio com um clique nos grupos do torneio.
- **Persistência Local (LocalStorage)**: Não perde o andamento dos jogos caso a página seja fechada ou recarregada.
- **Identidade visual profissional**: tema escuro em grafite-marinho e dourado champagne (extraído da logo DB), tipografia *Bricolage Grotesque* + *Instrument Sans*, ícones SVG e layout responsivo. O tema fica em `src/css/theme.css` e os ícones em `src/js/icons.js`.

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
- **Google Fonts** (Bricolage Grotesque + Instrument Sans)

---

Desenvolvido com dedicação para a comunidade de Beach Tennis!
