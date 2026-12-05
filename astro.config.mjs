// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import preact from "@astrojs/preact";
import mdx from "@astrojs/mdx";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";
import fontesEnxutas from "./integracoes/fontes-enxutas.mjs";
import { notasEmIngles } from "./integracoes/notas-em-ingles.mjs";
import { notasNaMargem } from "./integracoes/notas-na-margem.mjs";

export default defineConfig({
  site: "https://brunodcdo.com.br",
  trailingSlash: "always",
  build: {
    format: "directory",
    // O CSS inteiro (≈5 KB comprimido) vai dentro de cada página: sem o pedido extra que bloqueava
    // a primeira pintura (o Lighthouse estimava 130 ms a menos no FCP e no LCP).
    inlineStylesheets: "always",
  },
  // Ao passar o mouse (ou tocar) num link interno, a página seguinte já começa a baixar (Safari e
  // Firefox). No Chrome e no Edge, quem faz isso é o <script type="speculationrules"> de Base.astro.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  // Fontes baixadas do Google Fonts no build e servidas pelo próprio site (_astro/fonts/), com fontes
  // de reserva ajustadas às medidas de cada uma, para o texto não pular quando a fonte chega (CLS).
  // Newsreader no texto e nos títulos; IBM Plex Sans (a do template Typst neutro) na interface:
  // navegação, datas, tags, botões, tabelas e legendas.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Newsreader",
      cssVariable: "--fonte-newsreader",
      weights: ["200 800"],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      provider: fontProviders.google(),
      name: "IBM Plex Sans",
      cssVariable: "--fonte-plex",
      weights: ["400", "500", "600"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["Arial", "sans-serif"],
    },
  ],
  // Imagens do Markdown e do <Picture> saem com srcset e sizes: o celular baixa a largura de que precisa.
  image: { layout: "constrained" },
  markdown: {
    processor: satteri({
      features: {
        gfm: { footnotes: { label: "Notas", backLabel: "Voltar à chamada da nota {reference}" } },
      },
      // Nas traduções (en.md), os rótulos acima passam para o inglês; em todo post, cada nota ganha uma
      // cópia ao lado da chamada, que o CSS põe na margem em tela larga.
      hastPlugins: [notasEmIngles, notasNaMargem],
    }),
  },
  integrations: [preact(), mdx(), fontesEnxutas()],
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
