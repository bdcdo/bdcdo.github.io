// RSS do blog em /feed.xml, o mesmo endereço do feed do site em Jekyll.
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { posts, urlPost } from "../lib/conteudo";
import { SITE } from "../lib/site";

export async function GET(context: APIContext) {
  return rss({
    title: `Blog | ${SITE.nome}`,
    description: "Textos sobre pesquisa empírica em direito, programação e inteligência artificial.",
    site: context.site ?? SITE.url,
    customData: "<language>pt-br</language>",
    items: (await posts()).map((p) => ({
      title: p.data.titulo,
      description: p.data.subtitulo,
      pubDate: p.data.data,
      link: urlPost(p),
      categories: p.data.tags,
    })),
  });
}
