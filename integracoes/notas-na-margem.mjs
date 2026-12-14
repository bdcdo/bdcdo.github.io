// Plugin do Sätteri (o processador de Markdown) que copia cada nota de rodapé para logo depois da
// sua chamada no texto, como <span class="nota-margem">. Em tela larga, o CSS (global.css, .texto-longo)
// põe essas cópias na margem direita, ao lado do parágrafo, e esconde a lista de notas do fim; em
// tela estreita, faz o contrário. Tudo no build, sem JavaScript no navegador.

const filhos = (no) => no.children ?? [];

function* percorrer(no) {
  yield no;
  for (const f of filhos(no)) yield* percorrer(f);
}

const ehChamada = (no) => no.type === "element" && no.tagName === "a" && no.properties?.dataFootnoteRef !== undefined;
const ehVolta = (no) => no.type === "element" && no.tagName === "a" && no.properties?.dataFootnoteBackref !== undefined;

// Conteúdo da nota sem os links de volta; cada <p> vira <span class="nota-paragrafo">, porque a nota
// fica dentro do parágrafo do texto, e <p> dentro de <p> não é HTML válido.
function semVoltas(nos) {
  return nos
    .filter((no) => !ehVolta(no))
    .map((no) => {
      if (no.type !== "element") return no;
      const copia = { ...no, children: semVoltas(filhos(no)) };
      if (no.tagName === "p") return { ...copia, tagName: "span", properties: { className: ["nota-paragrafo"] } };
      return copia;
    });
}

/** @type {import("satteri").HastPluginEntry} */
export const notasNaMargem = () => ({
  name: "notas-na-margem",
  before(raiz, ctx) {
    const notas = new Map();
    for (const no of percorrer(raiz))
      if (no.type === "element" && no.tagName === "li" && typeof no.properties?.id === "string") notas.set(no.properties.id, no);
    if (notas.size === 0) return;
    for (const no of percorrer(raiz)) {
      if (!ehChamada(no)) continue;
      const nota = notas.get(String(no.properties.href ?? "").replace(/^#/, ""));
      if (!nota) continue;
      const sup = ctx.parent(no);
      ctx.insertAfter(sup ?? no, {
        type: "element",
        tagName: "span",
        properties: { className: ["nota-margem"] },
        children: [
          { type: "element", tagName: "span", properties: { className: ["nota-numero"] }, children: [{ type: "text", value: ctx.textContent(no) }] },
          { type: "text", value: " " },
          ...semVoltas(filhos(nota)).filter((f) => !(f.type === "text" && !f.value.trim())),
        ],
      });
    }
  },
});
