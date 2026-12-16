import { test } from "node:test";
import assert from "node:assert/strict";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo determinística com valores conferidos", () => {
  const d1 = executarDemo();
  const d2 = executarDemo();
  assert.deepEqual(d1, d2);
  assert.equal(d1.dataReferencia, "2026-12-16");
  assert.equal(d1.analise.totalTrechos, 9);
  assert.deepEqual(d1.analise.contagens, { fato: 3, opiniao: 3, fonte: 3 });
  assert.deepEqual(d1.analise.fontesCitadas, ["Secretaria de Cultura", "Instituto Leitura Viva"]);
  assert.equal(d1.analise.indiceCritico, 65);
});

test("relatório da demo traz trechos, alertas e ressalva honesta", () => {
  const r = relatorioDemo(executarDemo());
  assert.match(r, /FATO/);
  assert.match(r, /OPINIÃO/);
  assert.match(r, /não é checagem de fatos/);
});

test("grafico determinístico e no tema âmbar", () => {
  assert.equal(gerarGrafico(), gerarGrafico());
  assert.match(gerarGrafico(), /#ffb020/);
  assert.match(gerarGrafico(), /índice crítico 65\/100/);
});
