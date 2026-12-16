# Changelog

## 1.0.0 — 2026-12-16

- Lançamento do ARA 125 Leitura Crítica: interpretar textos, fontes
  e argumentos de forma local e privada, em TypeScript (Node 22+,
  só stdlib, zero dependências).
- Classificação de cada frase como fato, opinião ou fonte, com
  sinais explicados e confiança; extração de fontes nomeadas;
  alertas de generalização, número sem fonte, causalidade sem
  prova, pergunta retórica, opinião como fato e apelo emocional;
  estrutura do argumento (tese/evidência/contraponto/conclusão);
  índice crítico 0–100 com fórmula aberta e perguntas de
  verificação. Ressalva explícita: heurística de leitura, não é
  checagem de fatos.
- Interface: sala de leitura escura âmbar/marrom, vidro fosco e
  neon âmbar; herói é o cartão de texto com trechos sublinhados.
  Modo treino: clicar numa afirmação e classificar fato/opinião/
  fonte com placar; colar outro texto e analisar localmente.
  Servidor só em `127.0.0.1:1250`, API JSON (`/api/health`,
  `/api/demo`, `POST /api/analisar`).
- CLI com `demo` determinística offline (artigo fictício, data de
  referência fixa), `analisar`, `grafico`, `serve`, `--version` e
  `--help`. 21 testes.
