// Integração do Astro que enxuga as fontes depois do build:
//   1. corta cada fonte para os caracteres que aparecem em alguma página do site (mais o ASCII e a
//      pontuação tipográfica, para o texto que entrar depois sem novo build cair ainda na fonte certa);
//   2. reduz o eixo de peso das fontes variáveis à faixa que o CSS usa;
//   3. dá a cada arquivo um nome novo, com o hash do conteúdo, e troca o nome no CSS embutido e nos
//      <link rel="preload"> de todas as páginas. Como _astro/ tem cache de um ano (public/_headers),
//      uma fonte recortada de outro jeito num build futuro não pode ficar com o nome da antiga.
// Em 12/2026, Newsreader (normal e itálico) e IBM Plex Sans caíram de 162 KB para cerca de 70 KB; com a
// Literata (normal e itálico, com o eixo de tamanho óptico) e a Schibsted Grotesk, ficaram em cerca de 147 KB.
// Se o CSS passar a usar um peso fora de PESOS, ampliar a faixa aqui.
import { createHash } from "node:crypto";
import { readFile, readdir, rename, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const PESOS = { min: 400, max: 600 };
const EXTRAS = "“”‘’«»—–…·•ªº°§€%&@#*+=<>|~^`¨´¸çÇ" + Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("");

async function arquivos(pasta, ext) {
  const saida = [];
  for (const e of await readdir(pasta, { withFileTypes: true })) {
    const p = join(pasta, e.name);
    if (e.isDirectory()) saida.push(...(await arquivos(p, ext)));
    else if (p.endsWith(ext)) saida.push(p);
  }
  return saida;
}

function textoVisivel(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

export default function fontesEnxutas() {
  return {
    name: "fontes-enxutas",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        const paginas = await arquivos(raiz, ".html");
        const caracteres = new Set(EXTRAS);
        for (const f of paginas) for (const c of textoVisivel(await readFile(f, "utf8"))) caracteres.add(c);
        const texto = [...caracteres].join("");
        let antes = 0;
        let depois = 0;
        const nomes = new Map();
        let fontes;
        try {
          fontes = await arquivos(join(raiz, "_astro", "fonts"), ".woff2");
        } catch {
          return;
        }
        for (const f of fontes) {
          const original = await readFile(f);
          let reduzida;
          try {
            reduzida = await subsetFont(original, texto, { targetFormat: "woff2", variationAxes: { wght: PESOS } });
          } catch {
            // Fonte estática (sem eixo de peso): só o corte de caracteres.
            reduzida = await subsetFont(original, texto, { targetFormat: "woff2" });
          }
          const final = reduzida.length < original.length ? reduzida : original;
          const novo = join(dirname(f), `${createHash("sha256").update(final).digest("hex").slice(0, 16)}.woff2`);
          await writeFile(f, final);
          await rename(f, novo);
          nomes.set(basename(f), basename(novo));
          antes += original.length;
          depois += final.length;
        }
        for (const p of paginas) {
          let html = await readFile(p, "utf8");
          for (const [velho, novo] of nomes) html = html.replaceAll(`/_astro/fonts/${velho}`, `/_astro/fonts/${novo}`);
          await writeFile(p, html);
        }
        logger.info(`${fontes.length} fontes, ${caracteres.size} caracteres: ${Math.round(antes / 1024)} KB -> ${Math.round(depois / 1024)} KB`);
      },
    },
  };
}
