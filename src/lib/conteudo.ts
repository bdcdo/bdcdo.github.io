// Consultas e formatos comuns às páginas do blog e dos hobbies.
import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;
export type Resenha = CollectionEntry<"resenhas">;

/** Posts publicados (sem rascunhos), do mais recente para o mais antigo. */
export async function posts(): Promise<Post[]> {
  const todos = await getCollection("blog", ({ data }) => !data.rascunho);
  return todos.sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf());
}

/** Resenhas publicadas, da mais recente para a mais antiga. */
export async function resenhas(): Promise<Resenha[]> {
  const todas = await getCollection("resenhas", ({ data }) => !data.rascunho);
  return todas.sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf());
}

/** "8 de agosto de 2024". As datas do cabeçalho são dias, sem hora: formatar em UTC evita voltar um dia. */
export function dataPorExtenso(d: Date): string {
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Minutos de leitura, na conta do al-folio: palavras / 180, mais 1. */
export function minutosDeLeitura(corpo = ""): number {
  const palavras = corpo
    .replace(/^---[\s\S]*?---/, "")
    .replace(/<[^>]+>|!\[[^\]]*\]\([^)]*\)/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.floor(palavras / 180) + 1;
}

/** "inteligência artificial" -> "inteligencia-artificial". */
export function slugTag(tag: string): string {
  return tag
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const TIPOS_RESENHA = {
  livro: { singular: "Livro", plural: "Livros", rota: "livros", autoria: "de" },
  filme: { singular: "Filme", plural: "Filmes", rota: "filmes", autoria: "direção de" },
} as const;
