// grafico.ts — SVG determinístico gerado pelo próprio código a
// partir da demo: trechos por tipo e alertas, no âmbar da UI.

import { executarDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function gerarGrafico(): string {
  const { analise: a } = executarDemo();
  const barras: Array<[string, number, string]> = [
    ["fatos", a.contagens.fato, "#ffb020"],
    ["opiniões", a.contagens.opiniao, "#ff7a59"],
    ["fontes", a.contagens.fonte, "#ffd97a"],
    ["alertas", a.alertas.length, "#c96f2e"],
  ];
  const max = Math.max(...barras.map((b) => b[1]), 1);
  const L = 760;
  const topo = 104;
  const alturaBarra = 40;
  const H = topo + barras.length * alturaBarra + 84;
  const x0 = 150;
  const larguraMax = 440;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}" viewBox="0 0 ${L} ${H}" role="img">`,
    `<rect width="${L}" height="${H}" fill="#171008"/>`,
    `<text x="32" y="42" font-family="Georgia, serif" font-size="25" fill="#ffe9c4">ARA 125 · leitura da demonstração</text>`,
    `<text x="32" y="68" font-family="monospace" font-size="13" fill="#c9a86a">${esc(a.titulo)}</text>`,
    `<text x="32" y="88" font-family="monospace" font-size="13" fill="#c9a86a">${a.totalTrechos} trechos · índice crítico ${a.indiceCritico}/100 · ${a.fontesCitadas.length} fonte(s) citada(s)</text>`,
  ];
  barras.forEach(([rotulo, valor, cor], i) => {
    const y = topo + i * alturaBarra;
    const w = Math.round((valor / max) * larguraMax);
    partes.push(
      `<text x="${x0 - 12}" y="${y + 19}" text-anchor="end" font-family="monospace" font-size="14" fill="#ffe9c4">${esc(rotulo)}</text>`,
      `<rect x="${x0}" y="${y}" width="${Math.max(w, 3)}" height="24" rx="6" fill="${cor}"/>`,
      `<text x="${x0 + Math.max(w, 3) + 12}" y="${y + 19}" font-family="monospace" font-size="14" fill="#ffe9c4">${valor}</text>`,
    );
  });
  const yRodape = topo + barras.length * alturaBarra + 36;
  partes.push(
    `<text x="32" y="${yRodape}" font-family="monospace" font-size="13" fill="#c9a86a">estrutura: tese ${a.estrutura.tese} · evidência ${a.estrutura.evidencia} · contraponto ${a.estrutura.contraponto} · conclusão ${a.estrutura.conclusao}</text>`,
    `<text x="32" y="${yRodape + 24}" font-family="monospace" font-size="13" fill="#c9a86a">heurística local determinística · offline · 127.0.0.1:1250</text>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
