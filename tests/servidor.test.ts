import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let servidor: Server;
let base: string;

async function chamar(caminho: string, metodo = "GET", corpo?: unknown) {
  const r = await fetch(`${base}${caminho}`, {
    method: metodo,
    headers: { "content-type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  return { status: r.status, dados: (await r.json().catch(() => ({}))) as Record<string, any> };
}

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("porta padrão é 1250", () => assert.equal(PORTA_PADRAO, 1250));

test("GET / serve o cartão de texto âmbar sem CDN", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /Leitura Crítica/);
  assert.match(html, /É fato/);
  assert.match(html, /#ffb020/);
  assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
});

test("health e demo", async () => {
  const health = await chamar("/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(
    { ok: health.dados.ok, agente: health.dados.agente, porta: health.dados.porta },
    { ok: true, agente: "ara125", porta: 1250 },
  );
  const demo = await chamar("/api/demo");
  assert.equal(demo.status, 200);
  assert.equal(demo.dados.analise.indiceCritico, 65);
});

test("POST /api/analisar classifica texto novo", async () => {
  const r = await chamar("/api/analisar", "POST", {
    titulo: "Teste",
    texto: "Segundo o Instituto Exemplo, 60% leem à noite. É um absurdo fechar cedo.",
  });
  assert.equal(r.status, 200);
  assert.equal(r.dados.analise.contagens.fonte, 1);
  assert.equal(r.dados.analise.contagens.opiniao, 1);
});

test("erros: corpo inválido 400, rota 404, método 405", async () => {
  assert.equal((await chamar("/api/analisar", "POST", { texto: "oi" })).status, 400);
  assert.equal((await chamar("/api/analisar", "POST", {})).status, 400);
  assert.equal((await chamar("/api/nada")).status, 404);
  assert.equal((await chamar("/api/analisar", "GET")).status, 405);
  assert.equal((await chamar("/api/health", "POST", {})).status, 405);
});
