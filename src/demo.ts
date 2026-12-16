// demo.ts — demonstração determinística e offline do ARA 125.
// Lê o artigo fictício de exemplo/ e analisa com data de referência
// fixa (2026-12-16). Nenhuma rede, nenhum texto real de ninguém.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { analisarTexto, ROTULO_TIPO } from "./leitura.ts";
import type { Analise } from "./leitura.ts";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DATA_REFERENCIA = "2026-12-16";

export interface Demo {
  dataReferencia: string;
  analise: Analise;
}

export function executarDemo(): Demo {
  const bruto = JSON.parse(readFileSync(join(RAIZ, "exemplo", "artigo.json"), "utf8")) as {
    titulo: string;
    texto: string;
  };
  return { dataReferencia: DATA_REFERENCIA, analise: analisarTexto(bruto.titulo, bruto.texto) };
}

export function relatorioAnalise(a: Analise): string {
  const linhas: string[] = [
    `“${a.titulo}”`,
    `${a.totalTrechos} trechos · ${a.palavras} palavras · índice crítico ${a.indiceCritico}/100`,
    `Fatos ${a.contagens.fato} · Opiniões ${a.contagens.opiniao} · Fontes ${a.contagens.fonte}` +
      (a.fontesCitadas.length ? ` · fontes citadas: ${a.fontesCitadas.join(", ")}` : ""),
    "",
  ];
  for (const t of a.trechos) {
    linhas.push(`  [${String(t.indice).padStart(2, "0")}] ${ROTULO_TIPO[t.tipo].padEnd(8)} ${t.texto}`);
    linhas.push(`       sinais: ${t.sinais.join("; ")} (confiança ${t.confianca}%)`);
  }
  if (a.alertas.length) {
    linhas.push("", "Alertas de leitura:");
    for (const al of a.alertas) linhas.push(`  ⚠ trecho ${al.trecho} · ${al.tipo} — ${al.detalhe}`);
  }
  linhas.push("", "Perguntas para conferir:");
  for (const p of a.perguntas) linhas.push(`  ? ${p}`);
  linhas.push("", `Veredito: ${a.veredito}.`);
  linhas.push("Heurística local de leitura — não é checagem de fatos nem veredito de verdade.");
  return linhas.join("\n") + "\n";
}

export function relatorioDemo(demo: Demo): string {
  return (
    "ARA 125 · Leitura Crítica — demonstração (offline, texto fictício)\n" +
    "Sublinhe o fato, cerque a opinião, cobre a fonte.\n" +
    `Data de referência fixa: ${demo.dataReferencia}\n\n` +
    relatorioAnalise(demo.analise)
  );
}
