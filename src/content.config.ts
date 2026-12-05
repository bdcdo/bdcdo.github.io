// Coleções de conteúdo: cada arquivo .md/.mdx em src/content/<coleção>/ vira uma página.
// Arquivos que começam com "_" (como _modelo.md) ficam de fora. O build falha se faltar um campo
// obrigatório ou se um valor vier no formato errado.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Um post é uma pasta: index.md (ou .mdx) em português e, se houver tradução, en.md (ou .mdx) ao lado,
// usando as mesmas imagens. O id do original é o nome da pasta; o da tradução, "en/<pasta>".
const blog = defineCollection({
  loader: glob({
    base: "./src/content/blog",
    pattern: "**/[^_]*.{md,mdx}",
    generateId: ({ entry }) => {
      const partes = entry.split("/");
      const arquivo = partes.pop()!.replace(/\.mdx?$/, "");
      const pasta = partes.join("/") || arquivo;
      return arquivo === "en" ? `en/${pasta}` : pasta;
    },
  }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      subtitulo: z.string().optional(),
      data: z.coerce.date(),
      atualizado: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
      capa: image().optional(),
      // Post que saiu antes em outro veículo (JOTA, Conjur...): nome e link do original.
      publicadoOriginalmente: z.object({ veiculo: z.string(), url: z.url().optional() }).optional(),
      rascunho: z.boolean().default(false),
    }),
});

const resenhas = defineCollection({
  loader: glob({ base: "./src/content/resenhas", pattern: "**/[^_]*.{md,mdx}" }),
  schema: ({ image }) =>
    z.object({
      tipo: z.enum(["livro", "filme"]),
      titulo: z.string(),
      // Autor do livro ou direção do filme.
      autoria: z.string(),
      ano: z.number().int(),
      nota: z.number().min(0).max(5).multipleOf(0.5),
      data: z.coerce.date(),
      capa: image().optional(),
      tags: z.array(z.string()).default([]),
      rascunho: z.boolean().default(false),
    }),
});

export const collections = { blog, resenhas };
