import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisarTexto, classificarTrecho, dividirTrechos, extrairFontes, ErroLeitura,
} from "../src/leitura.ts";

test("classifica fato com número e data como verificável", () => {
  const t = classificarTrecho("A feira reuniu 4.500 pessoas em maio de 2026.", 1);
  assert.equal(t.tipo, "fato");
  assert.equal(t.verificavel, true);
});

test("classifica opinião por juízo de valor e prescrição", () => {
  assert.equal(classificarTrecho("É um absurdo fechar a praça.", 1).tipo, "opiniao");
  assert.equal(classificarTrecho("A prefeitura deveria abrir aos domingos.", 1).tipo, "opiniao");
});

test("classifica fonte por atribuição", () => {
  const t = classificarTrecho("Segundo o Instituto Exemplo, a fila caiu 20%.", 1);
  assert.equal(t.tipo, "fonte");
  assert.ok(t.confianca >= 75);
});

test("dividirTrechos respeita separador de milhar", () => {
  const partes = dividirTrechos("Ganhou 1.200 títulos novos. Fechou às 22h.");
  assert.equal(partes.length, 2);
  assert.match(partes[0], /1\.200/);
});

test("extrairFontes nomeia instituições citadas", () => {
  const fontes = extrairFontes("Segundo a Secretaria de Cultura, cresceu. De acordo com o Instituto Leitura Viva, jovens usam.");
  assert.deepEqual(fontes, ["Secretaria de Cultura", "Instituto Leitura Viva"]);
});

test("alertas: generalização, causalidade e número sem fonte", () => {
  const a = analisarTexto("Teste", "Todos os alunos sempre faltam às sextas. A chuva causou a queda de 40% nas vendas da feira.");
  const tipos = a.alertas.map((x) => x.tipo);
  assert.ok(tipos.includes("generalização"));
  assert.ok(tipos.includes("causalidade sem prova"));
  assert.ok(tipos.includes("número sem fonte"));
});

test("número com fonte vizinha não gera alerta de número sem fonte", () => {
  const a = analisarTexto("Teste", "Segundo a Secretaria de Cultura, os empréstimos cresceram. O aumento foi de 38% no trimestre.");
  assert.ok(!a.alertas.some((x) => x.tipo === "número sem fonte"));
});

test("índice crítico premia fonte e contraponto", () => {
  const ancorado = analisarTexto("A", "Segundo o Instituto Exemplo, 60% leem à noite. Porém, críticos apontam amostra pequena. Portanto, vale repetir a medição.");
  const solto = analisarTexto("B", "É um absurdo total. Todo mundo sabe que está tudo errado sempre.");
  assert.ok(ancorado.indiceCritico > solto.indiceCritico);
  assert.ok(ancorado.indiceCritico <= 100 && solto.indiceCritico >= 0);
});

test("perguntas cobram fonte quando não há nenhuma", () => {
  const a = analisarTexto("Teste", "A praça ficou cheia no sábado de manhã com famílias do bairro todo.");
  assert.ok(a.perguntas.some((p) => p.includes("Nenhuma fonte")));
});

test("texto curto demais é recusado", () => {
  assert.throws(() => analisarTexto("x", "oi"), ErroLeitura);
});
