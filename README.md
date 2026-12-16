# ARA 125 · Leitura Crítica

![Demonstração do ARA 125: o destaque de leitura avançando trecho a trecho e o selo FATO/OPINIÃO/FONTE mudando](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 125: lupa âmbar sobre página com trechos sublinhados">

> **Sublinhe o fato, cerque a opinião, cobre a fonte.**

Interpretar textos, fontes e argumentos sem sair da máquina. O 125
quebra qualquer texto em frases e classifica cada trecho como
**FATO** (afirmação conferível), **OPINIÃO** (juízo de valor) ou
**FONTE** (atribuição citada) — sempre mostrando os **sinais** que
sustentam a classificação. Por cima disso ele aponta alertas de
leitura, mapeia a estrutura do argumento e resume tudo num **índice
crítico** transparente de 0 a 100, com perguntas para você conferir
antes de acreditar ou compartilhar.

É uma heurística local e determinística em TypeScript (Node 22+, só
biblioteca padrão, zero dependências). **Não é checagem de fatos nem
veredito de verdade**: ele não sabe se a fonte citada disse aquilo
mesmo — ele mostra onde olhar. O texto que você cola nunca sai do
seu computador.

## O que ele faz

- **Classificação trecho a trecho** com sinais explicados e nível de
  confiança: atribuição (“segundo…”, “de acordo com…”, verbos como
  *afirmou*), juízo de valor (“absurdo”, “deveria”, “todo mundo
  sabe”) e fato conferível (número, data ou nome próprio no trecho).
- **Fontes nomeadas extraídas** do texto (“Secretaria de Cultura”,
  “Instituto Leitura Viva”) para você ir conferir na origem.
- **Alertas de leitura**: generalização (“todos”, “sempre”, “nunca”),
  número sem fonte no trecho nem no vizinho, causalidade sem prova
  (“causou”, “graças a”), pergunta retórica, opinião disfarçada de
  fato (“obviamente”, “sem dúvida”) e apelo emocional.
- **Estrutura do argumento**: contagem de marcadores de tese,
  evidência, contraponto e conclusão.
- **Índice crítico 0–100 com fórmula aberta**: fontes citadas valem
  até 35 pontos, contraponto presente 15, tese/conclusão 15, trechos
  verificáveis até 20, base 15; cada alerta desconta 5 (até −25) e
  excesso de opinião desconta até −10.
- **Perguntas para conferir**, geradas a partir das lacunas do texto
  (sem fonte? sem contraponto? número órfão?).
- **Modo treino na página web**: as cores começam escondidas; você
  clica numa afirmação, classifica como fato/opinião/fonte e recebe
  o retorno com os sinais e o placar.

## A demonstração (offline, valores reais)

A demo analisa um artigo fictício sobre a biblioteca do bairro
([`exemplo/artigo.json`](exemplo/artigo.json)), com data de
referência fixa:

```console
$ ./bin/ara125 demo
ARA 125 · Leitura Crítica — demonstração (offline, texto fictício)
Sublinhe o fato, cerque a opinião, cobre a fonte.
Data de referência fixa: 2026-12-16

“Biblioteca do bairro dobra o horário (texto fictício de demonstração)”
9 trechos · 117 palavras · índice crítico 65/100
Fatos 3 · Opiniões 3 · Fontes 3 · fontes citadas: Secretaria de Cultura, Instituto Leitura Viva

  [01] FATO     A biblioteca municipal do bairro passou a fechar às 22h em março de 2026.
       sinais: número conferível no trecho; data conferível no trecho (confiança 70%)
  [02] FONTE    Segundo a Secretaria de Cultura, os empréstimos cresceram 38% no primeiro trimestre.
       sinais: atribuição com “segundo” (confiança 75%)
  [03] FONTE    De acordo com o Instituto Leitura Viva, jovens de 15 a 24 anos são o grupo que mais usa o espaço à noite.
       sinais: atribuição com “de acordo com”; instituição citada (confiança 90%)
  [04] OPINIÃO  É um absurdo que a cidade tenha esperado tanto tempo para fazer o óbvio.
       sinais: juízo de valor carregado (confiança 75%)
  [05] OPINIÃO  Todo mundo sabe que biblioteca aberta muda o bairro inteiro.
       sinais: certeza apresentada sem prova (confiança 75%)
  [06] FATO     O acervo ganhou 1.200 títulos novos comprados com verba do orçamento participativo.
       sinais: número conferível no trecho (confiança 70%)
  [07] FATO     Porém, moradores da rua lateral reclamam do barulho na saída.
       sinais: afirmação declarativa sem marcador de opinião nem de fonte (confiança 45%)
  [08] FONTE    A diretora afirmou que um funcionário de portaria foi contratado em abril.
       sinais: verbo de atribuição (confiança 75%)
  [09] OPINIÃO  Portanto, o próximo passo deveria ser abrir também aos domingos.
       sinais: prescrição (o que deveria ser) (confiança 75%)

Alertas de leitura:
  ⚠ trecho 4 · apelo emocional — linguagem carregada empurra a conclusão antes dos dados — separe o fato do juízo.
  ⚠ trecho 5 · generalização — termo absoluto: um contraexemplo derruba a afirmação — peça o recorte (quem, onde, quando).
  ⚠ trecho 5 · opinião como fato — certeza retórica sem fonte no trecho: trate como opinião até aparecer a prova.
  ⚠ trecho 6 · número sem fonte — número apresentado sem atribuição no trecho nem no vizinho: quem mediu, quando, como?

Perguntas para conferir:
  ? A fonte citada (Secretaria de Cultura, Instituto Leitura Viva) disse exatamente isso, nesse contexto?
  ? Os números sem fonte têm origem, data e método conferíveis?
  ? O que faria o autor mudar de ideia? A afirmação é falsificável?
  ? Quem ganha se eu acreditar nisso sem conferir?

Veredito: texto misto: há base conferível, mas alertas pedem verificação antes de compartilhar.
Heurística local de leitura — não é checagem de fatos nem veredito de verdade.
```

Repare no trecho 6: “1.200 títulos” é número sem fonte — quem
contou? E o trecho 5 mistura generalização com certeza retórica.
É esse mapa que o 125 entrega antes de você compartilhar.

![A sala de leitura âmbar do ARA 125: cartão de texto de vidro com trechos sublinhados e índice crítico 65](assets/print.png)

![Gráfico da leitura da demonstração, gerado pelo próprio código](assets/grafico.svg)

O gráfico é gerado pelo próprio agente (`./bin/ara125 grafico`), de
forma determinística, byte a byte.

## Como rodar

Requer Node 22+ (TypeScript direto, com type stripping nativo; não
há build nem `npm install`).

```console
./bin/ara125 demo                          # demonstração offline
./bin/ara125 demo --json                   # a mesma demo em JSON
./bin/ara125 analisar exemplo/artigo.json  # analisa {"titulo": "...", "texto": "..."}
./bin/ara125 analisar meu-texto.json --json
./bin/ara125 grafico                       # imprime o SVG do gráfico
./bin/ara125 serve                         # página em http://127.0.0.1:1250/
./bin/ara125 --version                     # ara125 1.0.0
./bin/ara125 help                          # ajuda completa
```

Na página (escura âmbar/marrom, vidro fosco, neon âmbar), o herói é
o cartão de texto com os trechos sublinhados. No modo treino as
cores ficam escondidas: clique numa afirmação e classifique. Também
dá para colar outro texto e analisar na hora, sem sair da máquina.

## API JSON (só 127.0.0.1:1250)

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara125","porta":1250,...}` |
| `GET /api/demo` | a análise da demonstração |
| `POST /api/analisar` | `{"titulo":"...","texto":"..."}` → análise completa |

## Testes

```console
make check   # 21 testes + gráfico byte a byte + demo + exemplo
```

Os testes cobrem classificação fato/opinião/fonte, extração de
fontes, alertas, índice crítico, demo/gráfico determinísticos, CLI
e o servidor (health/demo/POST/página, erros 400/404/405).

## Privacidade

Local e privado por construção: servidor só em `127.0.0.1:1250`, sem
rede externa, sem CDN, sem telemetria, sem conta. O texto analisado
fica na memória do processo e some quando ele fecha.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
