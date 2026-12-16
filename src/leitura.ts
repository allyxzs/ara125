// leitura.ts — núcleo do ARA 125 Leitura Crítica.
// Interpretar textos, fontes e argumentos sem sair da máquina:
// cada frase vira um trecho classificado como fato, opinião ou
// fonte (atribuição), com os sinais que sustentam a classificação,
// alertas de leitura (generalização, número sem fonte, causalidade
// sem prova…) e um índice crítico transparente. Heurística local e
// determinística — não é veredito de verdade, é mapa para conferir.

export type TipoTrecho = "fato" | "opiniao" | "fonte";

export interface Trecho {
  indice: number;
  texto: string;
  tipo: TipoTrecho;
  sinais: string[];
  confianca: number; // 0–100, força dos sinais encontrados
  verificavel: boolean; // tem número, data ou nome próprio conferível
}

export interface Alerta {
  tipo: string;
  trecho: number; // índice do trecho (1-based)
  detalhe: string;
}

export interface Analise {
  titulo: string;
  totalTrechos: number;
  palavras: number;
  trechos: Trecho[];
  contagens: Record<TipoTrecho, number>;
  fontesCitadas: string[];
  estrutura: { tese: number; evidencia: number; contraponto: number; conclusao: number };
  alertas: Alerta[];
  perguntas: string[];
  indiceCritico: number; // 0–100
  veredito: string;
}

export class ErroLeitura extends Error {}

const MARCADORES_FONTE: Array<[RegExp, string]> = [
  [/\bsegundo\b/i, "atribuição com “segundo”"],
  [/\bde acordo com\b/i, "atribuição com “de acordo com”"],
  [/\bdados d[aeo]s?\b/i, "dados atribuídos a uma origem"],
  [/\b(estudo|pesquisa|levantamento|relatório|inquérito)\b/i, "estudo/pesquisa citado"],
  [/\b(afirmou|disse|declarou|relatou|apontou|divulgou)\b/i, "verbo de atribuição"],
  [/\b(instituto|universidade|ministério|prefeitura|agência|fundação)\b/i, "instituição citada"],
];

const MARCADORES_OPINIAO: Array<[RegExp, string]> = [
  [/\b(acho|acredito|penso|na minha opinião|para mim)\b/i, "opinião em primeira pessoa"],
  [/\b(melhor|pior|maior|menor) (de todos|do mundo|da história)\b/i, "superlativo opinativo"],
  [/\b(absurdo|vergonha|inaceitável|maravilhoso|terrível|ridículo|escândalo)\b/i, "juízo de valor carregado"],
  [/\b(deveria|precisa acabar|tem que|é preciso)\b/i, "prescrição (o que deveria ser)"],
  [/\b(infelizmente|felizmente|obviamente|claramente|sem dúvida|é evidente)\b/i, "advérbio de certeza/valor"],
  [/\b(todo mundo sabe|é óbvio que|não há dúvida)\b/i, "certeza apresentada sem prova"],
];

const RE_NUMERO = /\d+(?:[.,]\d+)?\s*(%|por cento|mil|milhões|bilhões)?/;
const RE_DATA = /\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b|\b(19|20)\d{2}\b|\b(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/i;
const RE_NOME_PROPRIO = /(?<=\s)[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]{2,}/;

const ESTRUTURA: Record<keyof Analise["estrutura"], RegExp> = {
  tese: /\b(defendo|a tese é|o ponto é|em resumo|a questão é)\b/i,
  evidencia: /\b(por exemplo|os dados mostram|na prática|um caso|mediu|registrou)\b/i,
  contraponto: /\b(porém|contudo|no entanto|embora|por outro lado|críticos|há quem)\b/i,
  conclusao: /\b(portanto|logo|conclui|em conclusão|por isso|assim,)\b/i,
};

const ALERTAS_REGRAS: Array<[RegExp, string, string]> = [
  [/\b(todos|sempre|nunca|ninguém|qualquer um|todo mundo)\b/i, "generalização",
    "termo absoluto: um contraexemplo derruba a afirmação — peça o recorte (quem, onde, quando)."],
  [/\b(causou|devido a|graças a|por causa de|levou a|resultou em)\b/i, "causalidade sem prova",
    "relação de causa afirmada: correlação não é causa — procure o mecanismo e o grupo de comparação."],
  [/\?\s*$/, "pergunta retórica",
    "pergunta que já embute a resposta: reformule como afirmação e peça a evidência."],
  [/\b(obviamente|claramente|sem dúvida|é evidente|todo mundo sabe)\b/i, "opinião como fato",
    "certeza retórica sem fonte no trecho: trate como opinião até aparecer a prova."],
  [/\b(absurdo|vergonha|escândalo|inaceitável)\b/i, "apelo emocional",
    "linguagem carregada empurra a conclusão antes dos dados — separe o fato do juízo."],
];

export function dividirTrechos(texto: string): string[] {
  // Protege separador de milhar (1.200) para não virar fim de frase.
  const limpo = texto.replace(/\s+/g, " ").replace(/(\d)\.(\d{3}\b)/g, "$1\u0001$2").trim();
  if (!limpo) return [];
  const partes = limpo.match(/[^.!?…]+[.!?…]+["”»)]?|[^.!?…]+$/g) ?? [];
  return partes.map((p) => p.replace(/\u0001/g, ".").trim()).filter((p) => p.length > 1);
}

function sinaisDe(texto: string, regras: Array<[RegExp, string]>): string[] {
  return regras.filter(([re]) => re.test(texto)).map(([, rotulo]) => rotulo);
}

export function classificarTrecho(texto: string, indice: number): Trecho {
  const sinaisFonte = sinaisDe(texto, MARCADORES_FONTE);
  const sinaisOpiniao = sinaisDe(texto, MARCADORES_OPINIAO);
  const temNumero = RE_NUMERO.test(texto);
  const temData = RE_DATA.test(texto);
  const temNome = RE_NOME_PROPRIO.test(texto);
  const verificavel = temNumero || temData || temNome;

  let tipo: TipoTrecho;
  let sinais: string[];
  let confianca: number;
  // Empate com um sinal só: opinião vence (citar uma instituição de
  // passagem não transforma juízo de valor em atribuição).
  if (sinaisFonte.length > 0 && (sinaisFonte.length > sinaisOpiniao.length || sinaisFonte.length >= 2)) {
    tipo = "fonte";
    sinais = sinaisFonte;
    confianca = Math.min(95, 60 + 15 * sinaisFonte.length);
  } else if (sinaisOpiniao.length > 0) {
    tipo = "opiniao";
    sinais = sinaisOpiniao;
    confianca = Math.min(95, 60 + 15 * sinaisOpiniao.length);
  } else {
    tipo = "fato";
    sinais = [];
    if (temNumero) sinais.push("número conferível no trecho");
    if (temData) sinais.push("data conferível no trecho");
    if (temNome) sinais.push("nome próprio conferível no trecho");
    if (sinais.length === 0) sinais.push("afirmação declarativa sem marcador de opinião nem de fonte");
    confianca = verificavel ? 70 : 45;
  }
  return { indice, texto, tipo, sinais, confianca, verificavel };
}

export function extrairFontes(texto: string): string[] {
  const fontes = new Set<string>();
  const re = /\b(?:[Ss]egundo|[Dd]e acordo com|[Dd]ados d[aeo]s?)\s+(?:a|o|as|os)?\s*((?:[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wáéíóúâêôãõç]+)(?:\s+(?:de|do|da|dos|das|e)\s+[\wáéíóúâêôãõç]+|\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wáéíóúâêôãõç]+)*)/g;
  for (const m of texto.matchAll(re)) {
    const nome = m[1].replace(/\s+(de|do|da|dos|das|e)$/i, "").trim();
    if (nome.length > 2) fontes.add(nome);
  }
  return [...fontes];
}

export function analisarTexto(titulo: string, texto: string): Analise {
  if (typeof texto !== "string" || texto.trim().length < 10) {
    throw new ErroLeitura("texto curto demais: cole ao menos uma frase completa");
  }
  if (texto.length > 60000) throw new ErroLeitura("texto grande demais (limite de 60 mil caracteres)");
  const frases = dividirTrechos(texto);
  if (frases.length === 0) throw new ErroLeitura("nenhum trecho reconhecido no texto");
  const trechos = frases.map((f, i) => classificarTrecho(f, i + 1));
  const contagens: Record<TipoTrecho, number> = { fato: 0, opiniao: 0, fonte: 0 };
  for (const t of trechos) contagens[t.tipo]++;

  const estrutura = { tese: 0, evidencia: 0, contraponto: 0, conclusao: 0 };
  for (const t of trechos) {
    for (const chave of Object.keys(estrutura) as Array<keyof typeof estrutura>) {
      if (ESTRUTURA[chave].test(t.texto)) estrutura[chave]++;
    }
  }

  const alertas: Alerta[] = [];
  for (const t of trechos) {
    for (const [re, tipo, detalhe] of ALERTAS_REGRAS) {
      if (re.test(t.texto)) alertas.push({ tipo, trecho: t.indice, detalhe });
    }
    if (t.tipo === "fato" && RE_NUMERO.test(t.texto)) {
      const vizinhoComFonte = trechos.some(
        (o) => Math.abs(o.indice - t.indice) <= 1 && o.tipo === "fonte",
      );
      if (!vizinhoComFonte) {
        alertas.push({
          tipo: "número sem fonte",
          trecho: t.indice,
          detalhe: "número apresentado sem atribuição no trecho nem no vizinho: quem mediu, quando, como?",
        });
      }
    }
  }

  const fontesCitadas = extrairFontes(texto);
  const perguntas: string[] = [];
  if (contagens.fonte === 0) perguntas.push("Quem afirma isso? Nenhuma fonte é citada no texto inteiro.");
  if (fontesCitadas.length > 0) perguntas.push(`A fonte citada (${fontesCitadas.join(", ")}) disse exatamente isso, nesse contexto?`);
  if (estrutura.contraponto === 0) perguntas.push("Qual é o contraponto mais forte — e por que ele não aparece?");
  if (contagens.opiniao > contagens.fato) perguntas.push("Há mais opinião que fato: o que sobra se retirar os juízos de valor?");
  if (alertas.some((a) => a.tipo === "número sem fonte")) perguntas.push("Os números sem fonte têm origem, data e método conferíveis?");
  perguntas.push("O que faria o autor mudar de ideia? A afirmação é falsificável?");
  perguntas.push("Quem ganha se eu acreditar nisso sem conferir?");

  // Índice crítico transparente (0–100): fontes pesam 35, estrutura
  // (contraponto + conclusão/tese) 30, fatos verificáveis 20,
  // alertas descontam até 25, excesso de opinião desconta até 10.
  const fracFonte = contagens.fonte / trechos.length;
  const fracVerificavel = trechos.filter((t) => t.verificavel).length / trechos.length;
  let indice = 35 * Math.min(1, fracFonte * 2.5);
  indice += estrutura.contraponto > 0 ? 15 : 0;
  indice += estrutura.conclusao > 0 || estrutura.tese > 0 ? 15 : 0;
  indice += 20 * fracVerificavel;
  indice += 15; // base: texto legível e segmentável
  indice -= Math.min(25, alertas.length * 5);
  const fracOpiniao = contagens.opiniao / trechos.length;
  if (fracOpiniao > 0.4) indice -= Math.min(10, (fracOpiniao - 0.4) * 25);
  const indiceCritico = Math.max(0, Math.min(100, Math.round(indice)));

  const veredito =
    indiceCritico >= 70
      ? "texto bem ancorado: fontes e contraponto presentes — confira as fontes citadas"
      : indiceCritico >= 45
        ? "texto misto: há base conferível, mas alertas pedem verificação antes de compartilhar"
        : "texto frágil: pouca fonte e muitos sinais de opinião — não compartilhe sem conferir fora";

  return {
    titulo: titulo?.trim() || "Texto sem título",
    totalTrechos: trechos.length,
    palavras: texto.trim().split(/\s+/).length,
    trechos,
    contagens,
    fontesCitadas,
    estrutura,
    alertas,
    perguntas,
    indiceCritico,
    veredito,
  };
}

export const ROTULO_TIPO: Record<TipoTrecho, string> = {
  fato: "FATO",
  opiniao: "OPINIÃO",
  fonte: "FONTE",
};
