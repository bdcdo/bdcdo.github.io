// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import preact from "@astrojs/preact";
import mdx from "@astrojs/mdx";
import { satteri } from "@astrojs/markdown-satteri";
import tailwindcss from "@tailwindcss/vite";
import confereCss from "./integracoes/confere-css.mjs";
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
  // Literata no texto e nos títulos; Schibsted Grotesk na interface: navegação, datas, tags, botões,
  // tabelas e legendas (escolha de 12/2026, pela skill escolha-de-fontes: fora das fontes usadas em
  // excesso, com itálico de verdade e algarismos tabulares). A Literata vem com o eixo de tamanho
  // óptico (opsz), para o desenho se ajustar ao tamanho da letra; sem pedir o eixo, o Google manda um
  // corte fixo.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Literata",
      cssVariable: "--fonte-texto",
      weights: ["400 600"],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      // Noto Serif: a serifa do Android, que não tem Georgia nem Times; a reserva de medidas iguais
      // evita que o texto pule quando a Literata chega.
      fallbacks: ["Georgia", "Noto Serif", "serif"],
      options: { experimental: { variableAxis: { opsz: [["7", "72"]] } } },
    },
    {
      provider: fontProviders.google(),
      name: "Schibsted Grotesk",
      cssVariable: "--fonte-interface",
      weights: ["400 600"],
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
  integrations: [preact(), mdx(), fontesEnxutas(), confereCss()],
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
