// RSS do blog numa língua: /feed.xml (português, o mesmo endereço do feed do site em Jekyll) e
// /en/feed.xml (traduções para o inglês).
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { posts, urlPost } from "./conteudo";
import { SITE, TEXTOS, type Lingua } from "./site";

export async function feed(context: APIContext, lingua: Lingua) {
  return rss({
    title: `Blog | ${SITE.nome}`,
    description: TEXTOS[lingua].blog.descricaoFeed,
    site: context.site ?? SITE.url,
    customData: `<language>${TEXTOS[lingua].htmlLang.toLowerCase()}</language>`,
    items: (await posts(lingua)).map((p) => ({
      title: p.data.titulo,
      description: p.data.subtitulo,
      pubDate: p.data.data,
      link: urlPost(p),
      categories: p.data.tags,
    })),
  });
}
