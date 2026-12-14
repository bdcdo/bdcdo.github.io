// Mapa do site em /sitemap.xml (o endereço que o robots.txt e o Google Search Console já conhecem).
// As páginas de hobbies só entram depois da primeira resenha, como no menu.
import type { APIContext } from "astro";
import { TIPOS_RESENHA, posts, postsPorTag, resenhas, urlPost, urlResenha, urlTag, urlTipoResenha, type TipoResenha } from "../lib/conteudo";
import type { Lingua } from "../lib/site";

export async function GET(context: APIContext) {
  const listaResenhas = await resenhas();
  const tipos = (Object.keys(TIPOS_RESENHA) as TipoResenha[]).filter((t) => listaResenhas.some((r) => r.data.tipo === t));
  const tags = async (lingua: Lingua) => [...(await postsPorTag(lingua)).values()].map(({ nome }) => urlTag(nome, lingua));
  // Posts levam <lastmod> (a data de atualização, ou a de publicação), que o Google usa para saber o
  // que mudou; as outras páginas, que mudam sem data registrada, ficam sem.
  const listaPosts = await posts();
  const datas = new Map(listaPosts.map((p) => [urlPost(p), (p.data.atualizado ?? p.data.data).toISOString().slice(0, 10)]));
  const caminhos = [
    "/",
    "/publications/",
    "/en/",
    "/en/publications/",
    "/blog/",
    "/en/blog/",
    ...listaPosts.map(urlPost),
    ...(await tags("pt")),
    ...(await tags("en")),
    ...(listaResenhas.length > 0 ? ["/hobbies/", ...tipos.map(urlTipoResenha), ...listaResenhas.map(urlResenha)] : []),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${caminhos.map((c) => `  <url><loc>${new URL(encodeURI(c), context.site).href}</loc>${datas.has(c) ? `<lastmod>${datas.get(c)}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
