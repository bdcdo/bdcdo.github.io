// Plugin do Sätteri (o processador de Markdown) para as traduções do blog (src/content/blog/*/en.md):
// troca os rótulos das notas de rodapé, que a configuração de astro.config.mjs deixa em português,
// pelos equivalentes em inglês. Nos outros arquivos, o plugin nem entra no processamento.
const ROTULO_PT = "Notas";
const VOLTA_PT = "Voltar à chamada da nota ";

/** @type {import("satteri").HastPluginEntry} */
export const notasEmIngles = ({ fileURL }) =>
  fileURL && /\/en\.mdx?$/.test(fileURL.pathname)
    ? {
        name: "notas-em-ingles",
        element: {
          filter: ["h2", "a"],
          visit(node, ctx) {
            const props = node.properties ?? {};
            if (node.tagName === "h2" && props.id === "footnote-label" && ctx.textContent(node) === ROTULO_PT)
              ctx.setField(node, "children", [{ type: "text", value: "Notes" }]);
            else if (typeof props.ariaLabel === "string" && props.ariaLabel.startsWith(VOLTA_PT))
              ctx.setProperty(node, "ariaLabel", `Back to reference ${props.ariaLabel.slice(VOLTA_PT.length)}`);
          },
        },
      }
    : null;
