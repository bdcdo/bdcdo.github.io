// Leitura dos arquivos .bib de src/data/bibliography/ e montagem das entradas da página de publicações,
// separadas por categoria (preprints, artigos, relatórios, opinião...) e, dentro de cada uma,
// da mais recente para a mais antiga, com o nome do autor do site destacado.
// Os .bib vêm do Zotero e só usam o LaTeX mínimo (\&, \%, \$ e chaves de proteção de maiúsculas);
// se um dia aparecer acento em LaTeX ({\'a}), é preciso ampliar `limpaLatex`.

import { SITE, type Lingua } from "./site";
export type { Lingua };

export interface Autor {
  nome: string;
  proprio: boolean;
}

/** Seções da página, na ordem em que aparecem. */
export const CATEGORIAS = {
  preprint: { pt: "Preprints", en: "Preprints" },
  artigo: { pt: "Artigos em periódicos", en: "Journal articles" },
  capitulo: { pt: "Capítulos e trabalhos em eventos", en: "Book chapters and conference papers" },
  relatorio: { pt: "Relatórios de pesquisa", en: "Research reports" },
  academico: { pt: "Trabalhos acadêmicos", en: "Theses and student research" },
  opiniao: { pt: "Artigos de opinião", en: "Op-eds" },
  outro: { pt: "Outros trabalhos", en: "Other work" },
} as const;
export type Categoria = keyof typeof CATEGORIAS;

/**
 * Categoria de uma entrada: `pubstate = {preprint}` (o campo do biblatex para trabalho ainda não
 * publicado) vale mais que o tipo; quando o preprint sair numa revista, basta tirar o campo e trocar o
 * `journal`. De resto, decide o tipo da entrada (@article, @techreport, @mastersthesis...).
 */
function categoria(e: EntradaBruta): Categoria {
  if (limpaLatex(e.campos.pubstate ?? "").toLowerCase() === "preprint") return "preprint";
  // Artigo de jornal ou portal: entrysubtype = {newspaper}, como no biblatex.
  if (e.tipo === "article" && limpaLatex(e.campos.entrysubtype ?? "").toLowerCase() === "newspaper") return "opiniao";
  if (e.tipo === "article") return "artigo";
  if (["incollection", "inbook", "inproceedings", "conference"].includes(e.tipo)) return "capitulo";
  if (["techreport", "report"].includes(e.tipo)) return "relatorio";
  if (["thesis", "mastersthesis", "phdthesis"].includes(e.tipo)) return "academico";
  return "outro";
}

export interface Publicacao {
  chave: string;
  categoria: Categoria;
  ano: string;
  /** Mês (1 a 12) e dia, ou 0, para ordenar dentro do ano. */
  mes: number;
  dia: number;
  titulo: string;
  /** Subtítulo (nos artigos de opinião, a linha fina do jornal). */
  subtitulo: string;
  /** Tradução do título, mostrada entre colchetes (campo `titleaddon` do .bib em inglês). */
  traducao: string;
  /** Língua do trabalho (campo `language`), em código de HTML: "pt-BR" ou "en". */
  linguaOriginal: string;
  autores: Autor[];
  veiculo: string;
  data: string;
  /** Volume, número e páginas: "v. 25, n. 2, e0006" ou "vol. 21, no. 1, pp. 21–39". */
  numeracao: string;
  nota: string;
  infoHtml: string;
  resumo: string;
  links: { rotulo: string; href: string }[];
  capa?: string;
  /** A entrada em BibTeX, só com os campos de citação (botão BIB). */
  bibtex: string;
  /** A referência na ABNT (NBR 6023:2025), em HTML: o destaque em <strong> e a data de acesso num
   *  <span data-acesso>, que o script da página troca pela data em que o leitor a abriu. */
  abnt: string;
  /** Dados estruturados (schema.org) do trabalho, para o JSON-LD da página. */
  jsonLd: Record<string, unknown>;
}

const MESES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MESES_PT = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
const MESES_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Autor do site, como aparece nos .bib ("Oliveira, Bruno da Cunha de").
const PROPRIO = { sobrenome: "Oliveira", nome: "Bruno da Cunha de" };

interface EntradaBruta {
  tipo: string;
  chave: string;
  campos: Record<string, string>;
}

/** Separa as entradas @tipo{chave, campo = {valor}, ...} de um arquivo .bib. */
export function parseBib(texto: string): EntradaBruta[] {
  const entradas: EntradaBruta[] = [];
  let i = 0;
  while ((i = texto.indexOf("@", i)) !== -1) {
    const abre = texto.indexOf("{", i);
    const tipo = texto
      .slice(i + 1, abre)
      .trim()
      .toLowerCase();
    const virgula = texto.indexOf(",", abre);
    if (abre === -1 || virgula === -1) throw new Error(`.bib malformado perto de "${texto.slice(i, i + 40)}"`);
    const chave = texto.slice(abre + 1, virgula).trim();
    // Erro de sintaxe no .bib para o build com a chave da entrada, em vez de travar o laço.
    const falha = (motivo: string): never => {
      throw new Error(`.bib malformado na entrada "${chave}": ${motivo}`);
    };
    let pos = virgula + 1;
    const campos: Record<string, string> = {};
    for (;;) {
      while (/[\s,]/.test(texto[pos] ?? "")) pos++;
      if (texto[pos] === "}" || pos >= texto.length) break;
      const igual = texto.indexOf("=", pos);
      if (igual === -1) falha(`campo sem "=" em "${texto.slice(pos, pos + 30)}"`);
      const nome = texto.slice(pos, igual).trim().toLowerCase();
      pos = igual + 1;
      while (/\s/.test(texto[pos])) pos++;
      let valor: string;
      if (texto[pos] === "{" || texto[pos] === '"') {
        const fecha = texto[pos] === "{" ? "}" : '"';
        let nivel = 0;
        const inicio = pos + 1;
        for (pos = inicio; pos < texto.length; pos++) {
          const c = texto[pos];
          if (c === "\\") {
            pos++;
            continue;
          }
          if (c === "{") nivel++;
          else if (c === "}" && nivel > 0) nivel--;
          else if (c === fecha && nivel === 0) break;
        }
        if (pos >= texto.length) falha("chave ou aspas sem fechamento");
        valor = texto.slice(inicio, pos);
        pos++;
      } else {
        // Valor sem chaves: número ou macro (month = may).
        const fim = texto.slice(pos).search(/[,}\n]/);
        if (fim <= 0) falha(`valor vazio ou sem fim em "${texto.slice(pos, pos + 30)}"`);
        valor = texto.slice(pos, pos + fim).trim();
        pos += fim;
      }
      campos[nome] = valor;
    }
    entradas.push({ tipo, chave, campos });
    i = pos + 1;
  }
  return entradas;
}

function limpaLatex(s: string): string {
  return s
    .replace(/\\([&%$#_])/g, "$1")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Aspas e apóstrofos tipográficos, como o kramdown fazia no site em Jekyll. */
function tipografia(s: string): string {
  return s.replace(/"([^"]*)"/g, "\u201c$1\u201d").replace(/'/g, "\u2019");
}

function escapa(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Converte o Markdown mínimo de additional_info (texto e [rótulo](url)) em HTML. */
function markdownLinks(s: string): string {
  return escapa(tipografia(limpaLatex(s))).replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_, rotulo, url) => `<a href="${url}" rel="external nofollow noopener" target="_blank">${rotulo}</a>`,
  );
}

/** "Sobrenome, Nome" ou "Nome Sobrenome" (regras do BibTeX, com partícula "von" minúscula). */
function parseAutor(bruto: string): { nome: string; von: string[]; sobrenome: string; completo: string } {
  const s = limpaLatex(bruto);
  let nome: string, von: string[], sobrenome: string;
  if (s.includes(",")) {
    const [antes, depois] = s.split(",").map((p) => p.trim());
    const palavras = antes.split(" ");
    let k = 0;
    while (k < palavras.length - 1 && /^\p{Ll}/u.test(palavras[k])) k++;
    von = palavras.slice(0, k);
    sobrenome = palavras.slice(k).join(" ");
    nome = depois;
  } else {
    const palavras = s.split(" ");
    sobrenome = palavras.pop() ?? "";
    let k = palavras.length;
    while (k > 1 && /^\p{Ll}/u.test(palavras[k - 1])) k--;
    von = palavras.slice(k);
    nome = palavras.slice(0, k).join(" ");
  }
  return { nome, von, sobrenome, completo: [nome, ...von, sobrenome].filter(Boolean).join(" ") };
}

function caminhoLocal(valor: string, pasta: string): string {
  return valor.includes("://") ? valor : `${pasta}${valor}`;
}

function montaPublicacao(e: EntradaBruta, lingua: Lingua): Publicacao {
  const c = e.campos;
  const autores = (c.author ?? "")
    .split(/\s+and\s+/)
    .filter((a) => a.trim())
    .map((a) => {
      const p = parseAutor(a);
      return { nome: p.completo, proprio: p.sobrenome === PROPRIO.sobrenome && p.nome === PROPRIO.nome };
    });

  // Veículo: revista, livro ou evento, instituição do relatório ou escola da tese. O campo `type` das
  // teses ("Dissertação de Mestrado") não aparece: quem diz o que é o trabalho é a seção da página.
  let veiculo = "";
  const tipo = e.tipo;
  if (tipo === "article") veiculo = c.journal ?? "";
  else if (["inproceedings", "incollection", "inbook", "conference"].includes(tipo)) veiculo = c.booktitle ? `In ${c.booktitle}` : "";
  else if (["thesis", "mastersthesis", "phdthesis"].includes(tipo)) veiculo = c.school ?? "";
  else if (["techreport", "report"].includes(tipo)) veiculo = c.institution ?? "";
  veiculo = limpaLatex(veiculo);
  if (c.location) veiculo = `${veiculo}, ${limpaLatex(c.location)}`;

  const mes = c.month ? MESES.indexOf(c.month.toLowerCase().slice(0, 3)) : -1;
  const nomeMes = mes >= 0 ? (lingua === "pt" ? MESES_PT : MESES_EN)[mes] : "";
  const dia = Number(c.day ?? 0);
  const data =
    lingua === "en" && dia && nomeMes ? `${nomeMes} ${dia}, ${c.year}` : [dia ? String(dia) : "", nomeMes, c.year].filter(Boolean).join(" ");

  const paginas = c.pages ? limpaLatex(c.pages).replace(/-+/g, "\u2013") : "";
  const numeracao = [
    c.volume && `${lingua === "pt" ? "v." : "vol."} ${limpaLatex(c.volume)}`,
    c.number && `${lingua === "pt" ? "n." : "no."} ${limpaLatex(c.number)}`,
    // Número de artigo ("e0006") vai sem "p.".
    paginas && (/^\d/.test(paginas) ? `${lingua === "pt" ? "p." : paginas.includes("\u2013") ? "pp." : "p."} ${paginas}` : paginas),
  ]
    .filter(Boolean)
    .join(", ");
  const linguaOriginal = /^en/i.test(c.language ?? "") ? "en" : "pt-BR";

  const links: Publicacao["links"] = [];
  if (c.doi) links.push({ rotulo: "DOI", href: `https://doi.org/${c.doi}` });
  if (c.html) links.push({ rotulo: "HTML", href: caminhoLocal(c.html, "/assets/html/") });
  if (c.pdf) links.push({ rotulo: "PDF", href: caminhoLocal(c.pdf, "/assets/pdf/") });
  if (c.supp) links.push({ rotulo: "Supp", href: caminhoLocal(c.supp, "/assets/pdf/") });
  if (c.video) links.push({ rotulo: "Video", href: c.video });
  if (c.blog) links.push({ rotulo: "Blog", href: c.blog });
  if (c.code) links.push({ rotulo: "Code", href: c.code });
  if (c.poster) links.push({ rotulo: "Poster", href: caminhoLocal(c.poster, "/assets/pdf/") });
  if (c.slides) links.push({ rotulo: "Slides", href: caminhoLocal(c.slides, "/assets/pdf/") });
  if (c.website) links.push({ rotulo: "Website", href: c.website });

  return {
    chave: e.chave,
    categoria: categoria(e),
    ano: c.year ?? "",
    mes: mes + 1,
    dia,
    titulo: tipografia(limpaLatex(c.title ?? "")),
    subtitulo: tipografia(limpaLatex(c.subtitle ?? "")),
    traducao: tipografia(limpaLatex(c.titleaddon ?? "")),
    linguaOriginal,
    autores,
    veiculo,
    data,
    numeracao,
    nota: tipografia(limpaLatex(c.note ?? "")),
    infoHtml: c.additional_info ? markdownLinks(c.additional_info) : "",
    // No resumo, o site em Jekyll curvava só o apóstrofo e deixava as aspas retas.
    resumo: limpaLatex(c.abstract ?? "").replace(/'/g, "\u2019"),
    links,
    capa: c.preview,
    bibtex: bibtex(e),
    abnt: abnt(e),
    jsonLd: dadosEstruturados(e, autores, veiculo, linguaOriginal),
  };
}

// Campos que vão para o BibTeX do botão BIB, nesta ordem; os do site (capa, PDF, resumo, notas) ficam de fora.
const CAMPOS_BIBTEX = [
  "title",
  "subtitle",
  "author",
  "translator",
  "journal",
  "booktitle",
  "school",
  "institution",
  "type",
  "address",
  "pubstate",
  "year",
  "month",
  "day",
  "volume",
  "number",
  "pages",
  "doi",
  "url",
];

/** A entrada como BibTeX para citar: só os campos de referência, com `html` virando `url`. */
function bibtex(e: EntradaBruta): string {
  const c: Record<string, string> = { ...e.campos, url: e.campos.url ?? e.campos.html ?? "" };
  if (c.url && !c.url.includes("://")) delete c.url;
  if (c.doi) delete c.url; // com DOI, o endereço é redundante
  const linhas = CAMPOS_BIBTEX.filter((k) => c[k]).map(
    (k) => `  ${k} = ${k === "month" && /^[a-z]{3}$/.test(c[k]) ? c[k] : `{${c[k].replace(/\s+/g, " ").trim()}}`}`,
  );
  const tipo = e.tipo === "article" && limpaLatex(e.campos.entrysubtype ?? "") === "newspaper" ? "article" : e.tipo;
  return `@${tipo}{${e.chave},\n${linhas.join(",\n")}\n}`;
}

// Referência na ABNT (NBR 6023:2025), montada dos mesmos campos do .bib. Destaque em negrito: o título do
// periódico ou do jornal no artigo; o título principal (antes dos dois-pontos) no relatório, na tese e no
// livro. Mês abreviado em português, todos os autores, "Disponível em" e "Acesso em" no fim. O "Acesso
// em" sai com a data do build e o script da página troca pela data em que o leitor abriu a página, que
// é quando ele consulta o trabalho.

/** "14 dez. 2026": dia, mês abreviado e ano, como a ABNT pede nas datas. */
export function dataAbnt(d: Date): string {
  return `${d.getDate()} ${MESES_PT[d.getMonth()]} ${d.getFullYear()}`;
}

/** "OLIVEIRA, Bruno da Cunha de; WANG, Daniel Wei Liang": sobrenome em maiúsculas, todos os autores. */
function autoresAbnt(campo: string): string {
  return campo
    .split(/\s+and\s+/)
    .filter((a) => a.trim())
    .map((a) => {
      const p = parseAutor(a);
      return `${p.sobrenome.toLocaleUpperCase("pt-BR")}, ${[p.nome, ...p.von].filter(Boolean).join(" ")}`;
    })
    .join("; ");
}

/** "A, B e C", em ordem direta (tradutores, organizadores). */
function nomesDiretos(campo: string): string {
  const nomes = campo
    .split(/\s+and\s+/)
    .filter((a) => a.trim())
    .map((a) => parseAutor(a).completo);
  return nomes.length > 1 ? `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}` : (nomes[0] ?? "");
}

/** Título com o principal em negrito e o subtítulo (depois dos dois-pontos) sem destaque. */
function tituloDestacado(titulo: string): string {
  const k = titulo.indexOf(": ");
  return k === -1 ? `<strong>${escapa(titulo)}</strong>` : `<strong>${escapa(titulo.slice(0, k))}</strong>: ${escapa(titulo.slice(k + 2))}`;
}

/** Fecha o elemento com ponto, sem repetir a pontuação que o título já traz ("alternativas?"). */
function ponto(s: string): string {
  return /[.?!]$/.test(s.replace(/<[^>]+>/g, "")) ? s : `${s}.`;
}

function abnt(e: EntradaBruta): string {
  const c = e.campos;
  const limpo = (k: string) => (c[k] ? limpaLatex(c[k]) : "");
  const cat = categoria(e);
  const titulo = limpo("title");
  const mes = c.month ? MESES.indexOf(c.month.toLowerCase().slice(0, 3)) : -1;
  const data = [c.day ? String(Number(c.day)) : "", mes >= 0 ? MESES_PT[mes] : "", limpo("year")].filter(Boolean).join(" ");
  const local = limpo("address");
  const partes: string[] = [`${escapa(autoresAbnt(c.author ?? ""))}.`];

  if (cat === "artigo" || cat === "preprint" || cat === "opiniao") {
    partes.push(ponto(escapa(titulo)));
    if (c.translator) partes.push(`Tradução: ${escapa(nomesDiretos(c.translator))}.`);
    const paginas = limpo("pages").replace(/[–—]|-+/g, "-");
    const numeracao = [
      c.volume && `v. ${limpo("volume")}`,
      c.number && `n. ${limpo("number")}`,
      // Artigo eletrônico sem paginação: o número do artigo (e-location) vai sem "p.".
      paginas && (/^\d/.test(paginas) ? `p. ${paginas}` : paginas),
      data,
    ].filter(Boolean);
    partes.push(`<strong>${escapa(limpo("journal"))}</strong>, ${escapa(numeracao.join(", "))}.`);
    if (cat === "preprint") partes.push("Preprint.");
  } else if (cat === "capitulo") {
    partes.push(`${ponto(escapa(titulo))} In:`);
    if (c.editor) partes.push(`${escapa(autoresAbnt(c.editor))} (org.).`);
    partes.push(ponto(tituloDestacado(limpo("booktitle"))));
    partes.push(`${escapa(`${local || "[S. l.]"}: ${limpo("publisher") || "[s. n.]"}, ${limpo("year")}`)}.`);
    if (c.pages) partes.push(`p. ${escapa(limpo("pages").replace(/[–—]|-+/g, "-"))}.`);
  } else if (cat === "academico") {
    partes.push(ponto(tituloDestacado(titulo)));
    if (c.supervisor) partes.push(`Orientador: ${escapa(nomesDiretos(c.supervisor))}.`);
    partes.push(`${escapa(limpo("year"))}.`);
    // Tipo já no formato da ABNT, com a área ("Dissertação (Mestrado em Direito e Desenvolvimento)"), fica
    // como está; "Dissertação de Mestrado" vira "Dissertação (Mestrado)"; outros (Iniciação Científica) também
    // ficam como estão.
    const tipo = limpo("type");
    const grau = tipo.includes("(")
      ? tipo
      : /disserta/i.test(tipo)
        ? "Dissertação (Mestrado)"
        : /tese|phd|doutor/i.test(tipo) || e.tipo === "phdthesis"
          ? "Tese (Doutorado)"
          : tipo || "Trabalho acadêmico";
    partes.push(`${escapa([grau, "–", [limpo("school"), local, limpo("year")].filter(Boolean).join(", ")].join(" "))}.`);
  } else {
    // Relatório e outros: título em destaque, local, instituição e ano.
    partes.push(ponto(tituloDestacado(titulo)));
    partes.push(`${escapa(`${local || "[S. l.]"}: ${limpo("institution") || limpo("publisher") || "[s. n.]"}, ${limpo("year")}`)}.`);
  }

  if (c.doi) partes.push(`DOI: ${escapa(`https://doi.org/${limpo("doi")}`)}.`);
  const url = c.html ? new URL(caminhoLocal(c.html, "/assets/html/"), SITE.url).href : c.doi ? `https://doi.org/${limpo("doi")}` : "";
  if (url) partes.push(`Disponível em: ${escapa(url)}. Acesso em: <span data-acesso>${dataAbnt(new Date())}</span>.`);
  return partes.join(" ");
}

const TIPO_SCHEMA: Record<Categoria, string> = {
  preprint: "ScholarlyArticle",
  artigo: "ScholarlyArticle",
  capitulo: "Chapter",
  relatorio: "Report",
  academico: "Thesis",
  opiniao: "OpinionNewsArticle",
  outro: "CreativeWork",
};

/** O trabalho em schema.org (o Google e outros buscadores leem esse JSON-LD). */
function dadosEstruturados(e: EntradaBruta, autores: Autor[], veiculo: string, linguaOriginal: string): Record<string, unknown> {
  const c = e.campos;
  const cat = categoria(e);
  const mes = c.month ? MESES.indexOf(c.month.toLowerCase().slice(0, 3)) + 1 : 0;
  const pessoas = (campo?: string) =>
    (campo ?? "")
      .split(/\s+and\s+/)
      .filter((a) => a.trim())
      .map((a) => ({ "@type": "Person", name: parseAutor(a).completo }));
  const doi = c.doi ? `https://doi.org/${c.doi}` : undefined;
  const url = doi ?? (c.html?.includes("://") ? c.html : undefined);
  return {
    "@type": TIPO_SCHEMA[cat],
    name: limpaLatex(c.title ?? ""),
    ...(c.titleaddon && { alternateName: limpaLatex(c.titleaddon) }),
    author: autores.map((a) => ({ "@type": "Person", name: a.nome })),
    ...(c.translator && { translator: pessoas(c.translator) }),
    datePublished: [c.year, mes && String(mes).padStart(2, "0"), c.day && c.day.padStart(2, "0")].filter(Boolean).join("-"),
    inLanguage: linguaOriginal,
    ...(veiculo && {
      [cat === "academico" || cat === "relatorio" ? "sourceOrganization" : cat === "opiniao" ? "publisher" : "isPartOf"]: {
        "@type": cat === "academico" || cat === "relatorio" || cat === "opiniao" ? "Organization" : "Periodical",
        name: veiculo,
      },
    }),
    ...(cat === "preprint" && { creativeWorkStatus: "Preprint" }),
    ...(url && { url }),
    ...(doi && { sameAs: doi }),
  };
}

/**
 * Entradas de um .bib agrupadas por categoria (na ordem de CATEGORIAS, só as que têm entradas) e, dentro
 * de cada uma, da mais recente para a mais antiga; no mesmo mês, vale a ordem do arquivo.
 */
export function publicacoesPorCategoria(texto: string, lingua: Lingua): { categoria: Categoria; titulo: string; itens: Publicacao[] }[] {
  const lista = parseBib(texto)
    .map((e) => montaPublicacao(e, lingua))
    .sort((a, b) => Number(b.ano) - Number(a.ano) || b.mes - a.mes || b.dia - a.dia);
  return (Object.keys(CATEGORIAS) as Categoria[])
    .map((categoria) => ({ categoria, titulo: CATEGORIAS[categoria][lingua], itens: lista.filter((p) => p.categoria === categoria) }))
    .filter((g) => g.itens.length > 0);
}
