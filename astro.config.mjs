// @ts-check
import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import mdx from "@astrojs/mdx";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://brunodcdo.com.br",
  trailingSlash: "always",
  build: {
    format: "directory",
    // O CSS inteiro (≈5 KB comprimido) vai dentro de cada página: sem o pedido extra que bloqueava
    // a primeira pintura (o Lighthouse estimava 130 ms a menos no FCP e no LCP).
    inlineStylesheets: "always",
  },
  // Ao passar o mouse (ou tocar) num link interno, a página seguinte já começa a baixar.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  // Imagens do Markdown e do <Picture> saem com srcset e sizes: o celular baixa a largura de que precisa.
  image: { layout: "constrained" },
  markdown: {
    processor: satteri({
      features: {
        gfm: { footnotes: { label: "Notas", backLabel: "Voltar à chamada da nota {reference}" } },
      },
    }),
  },
  integrations: [preact(), mdx()],
  vite: {
    plugins: [tailwindcss()],
  },
  // Endereços do site em Jekyll que deixaram de existir. Astro gera uma página com
  // <meta http-equiv="refresh">, que funciona tanto no GitHub Pages quanto na Cloudflare.
  redirects: {
    "/blog-externo/": "/blog/",
    "/blog/2024/site-pt1/": "/blog/",
    "/blog/2024/": "/blog/",
    "/blog/tag/programação/": "/blog/",
    "/blog/category/experiências/": "/blog/",
  },
});
