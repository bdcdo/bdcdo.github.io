// Integração do Astro que confere o CSS pronto, depois do build, e faz o build falhar se o minificador
// tiver estragado uma animação ligada à rolagem.
//
// Por quê: o Vite 8 minifica o CSS com o Lightning CSS. Na versão 1.33 (12/2026), quando uma regra traz o
// atalho `animation` e também `animation-timeline`, ele põe a linha do tempo dentro do atalho
// (`animation: linear crescer scroll(root)`). Os navegadores não aceitam linha do tempo no atalho e
// descartam a declaração inteira: a barra de progresso ficava parada, sem erro nenhum no build.
// Como evitar: escrever essas animações só com as propriedades separadas (animation-name,
// animation-timing-function, animation-timeline...), sem o atalho `animation`; assim o Lightning CSS
// não junta nada. Esta checagem só garante que o problema não volte calado.
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Atalho `animation` com scroll(), view() ou um nome de linha do tempo (--nome) dentro.
const ESTRAGADA = /animation:[^;{}]*(?:\bscroll\(|\bview\(|\s--[\w-]+)/g;

async function arquivos(pasta) {
  const saida = [];
  for (const e of await readdir(pasta, { withFileTypes: true })) {
    const p = join(pasta, e.name);
    if (e.isDirectory()) saida.push(...(await arquivos(p)));
    else if (/\.(html|css)$/.test(p)) saida.push(p);
  }
  return saida;
}

export default function confereCss() {
  return {
    name: "confere-css",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const raiz = fileURLToPath(dir);
        const problemas = [];
        for (const arquivo of await arquivos(raiz)) {
          for (const [trecho] of (await readFile(arquivo, "utf8")).matchAll(ESTRAGADA)) {
            problemas.push(`${arquivo.slice(raiz.length)}: ${trecho}`);
          }
        }
        if (problemas.length > 0) {
          throw new Error(
            "Linha do tempo de animação dentro do atalho `animation` no CSS pronto (o navegador descarta a " +
              "declaração). Escreva a animação com as propriedades separadas, sem `animation:`; ver " +
              "integracoes/confere-css.mjs.\n" +
              [...new Set(problemas)].join("\n"),
          );
        }
        logger.info("animações ligadas à rolagem intactas");
      },
    },
  };
}
