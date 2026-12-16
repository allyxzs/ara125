import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const BIN = join(RAIZ, "bin", "ara125");

function rodar(...args: string[]): string {
  return execFileSync(BIN, args, { cwd: RAIZ, encoding: "utf8" });
}

test("--version e help", () => {
  assert.match(rodar("--version"), /ara125 1\.0\.0/);
  assert.match(rodar("help"), /Leitura Crítica/);
});

test("analisar o exemplo confere com a demo", () => {
  const saida = rodar("analisar", "exemplo/artigo.json");
  assert.match(saida, /índice crítico 65\/100/);
  const json = JSON.parse(rodar("analisar", "exemplo/artigo.json", "--json"));
  assert.equal(json.analise.totalTrechos, 9);
});

test("grafico imprime SVG", () => {
  assert.match(rodar("grafico"), /<svg/);
});
