// Mapa do site em /sitemap.xml (o endereço que o robots.txt e o Google Search Console já conhecem).
import type { APIContext } from "astro";
import { TIPOS_RESENHA, posts, resenhas, slugTag } from "../lib/conteudo";
import { SITE } from "../lib/site";

export async function GET(context: APIContext) {
  const base = (context.site ?? new URL(SITE.url)).href.replace(/\/$/, "");
  const listaPosts = await posts();
  const listaResenhas = await resenhas();
  const caminhos = ["/", "/publications/", "/blog/"];
  caminhos.push(...listaPosts.map((p) => `/blog/${p.id}/`));
  caminhos.push(...[...new Set(listaPosts.flatMap((p) => p.data.tags.map(slugTag)))].map((t) => `/blog/tag/${t}/`));
  if (listaResenhas.length > 0) {
    caminhos.push("/hobbies/");
    for (const [tipo, t] of Object.entries(TIPOS_RESENHA)) if (listaResenhas.some((r) => r.data.tipo === tipo)) caminhos.push(`/hobbies/${t.rota}/`);
    caminhos.push(...listaResenhas.map((r) => `/hobbies/${TIPOS_RESENHA[r.data.tipo].rota}/${r.id}/`));
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${caminhos.map((c) => `  <url><loc>${base}${encodeURI(c)}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
