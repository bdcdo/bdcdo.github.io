// @ts-check
import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://brunodcdo.com.br",
  trailingSlash: "always",
  build: { format: "directory" },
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
