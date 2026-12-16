// main.ts — CLI do ARA 125 Leitura Crítica.
//   bin/ara125 demo [--json]
//   bin/ara125 analisar exemplo/artigo.json [--json]
//   bin/ara125 grafico [arquivo]
//   bin/ara125 serve [--porta 1250]

import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { executarDemo, relatorioAnalise, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { analisarTexto, ErroLeitura } from "./leitura.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";

export { VERSAO };

const AJUDA = `ARA 125 · Leitura Crítica ${VERSAO}
Sublinhe o fato, cerque a opinião, cobre a fonte.

Interpretar textos, fontes e argumentos sem sair da máquina: cada
frase é classificada como FATO, OPINIÃO ou FONTE (atribuição), com
os sinais da classificação, alertas (generalização, número sem
fonte, causalidade sem prova, pergunta retórica, apelo emocional),
estrutura do argumento e um índice crítico transparente de 0 a 100.
Heurística local determinística — não é checagem de fatos.

Uso:
  ./bin/ara125 demo                  demonstração offline (artigo fictício)
  ./bin/ara125 demo --json           a mesma demo em JSON
  ./bin/ara125 analisar <arq.json>   analisa {"titulo": "...", "texto": "..."}
  ./bin/ara125 analisar <arq.json> --json
  ./bin/ara125 grafico               imprime assets/grafico.svg
  ./bin/ara125 grafico arq.svg       grava o gráfico em arq.svg
  ./bin/ara125 serve                 sala de leitura em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara125 --version             versão
  ./bin/ara125 help                  esta ajuda
`;

export function executar(argv: string[]): number {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
      case "version":
        console.log(`ara125 ${VERSAO}`);
        return 0;
      case "demo": {
        const demo = executarDemo();
        if (args.includes("--json")) console.log(JSON.stringify({ ok: true, ...demo }, null, 2));
        else process.stdout.write(relatorioDemo(demo));
        return 0;
      }
      case "analisar": {
        const arquivo = args.find((a) => !a.startsWith("--"));
        if (!arquivo) throw new ErroLeitura("uso: analisar <arquivo.json>");
        let bruto: unknown;
        try {
          bruto = JSON.parse(readFileSync(arquivo, "utf8"));
        } catch {
          throw new ErroLeitura(`não consegui ler JSON de ${arquivo}`);
        }
        const obj = bruto as Record<string, unknown>;
        if (typeof obj.texto !== "string") throw new ErroLeitura('arquivo precisa de {"titulo": "...", "texto": "..."}');
        const analise = analisarTexto(typeof obj.titulo === "string" ? obj.titulo : "", obj.texto);
        if (args.includes("--json")) console.log(JSON.stringify({ ok: true, analise }, null, 2));
        else process.stdout.write(relatorioAnalise(analise));
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        const destino = args.find((a) => !a.startsWith("--"));
        if (destino) writeFileSync(destino, svg);
        else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroLeitura(`porta inválida: ${args[i + 1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.log(AJUDA);
        return 1;
    }
  } catch (erro) {
    if (erro instanceof ErroLeitura) {
      console.error(`erro: ${erro.message}`);
      return 1;
    }
    throw erro;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = executar(process.argv.slice(2));
}
