// Consultas, endereços e formatos comuns às páginas do blog e dos hobbies.
import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;
export type Resenha = CollectionEntry<"resenhas">;

export const TIPOS_RESENHA = {
  livro: { singular: "Livro", plural: "Livros", rota: "livros", autoria: "de" },
  filme: { singular: "Filme", plural: "Filmes", rota: "filmes", autoria: "direção de" },
} as const;
export type TipoResenha = keyof typeof TIPOS_RESENHA;

// Cada coleção é lida uma vez por build (o layout pergunta pelas resenhas em toda página).
const cache = new Map<string, Promise<unknown>>();

/** Entradas publicadas (sem rascunhos), da mais recente para a mais antiga. */
function publicados<C extends "blog" | "resenhas">(colecao: C): Promise<CollectionEntry<C>[]> {
  if (!cache.has(colecao)) {
    cache.set(
      colecao,
      getCollection(colecao).then((todos) => todos.filter((e) => !e.data.rascunho).sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf())),
    );
  }
  return cache.get(colecao) as Promise<CollectionEntry<C>[]>;
}

export const posts = () => publicados("blog");
export const resenhas = () => publicados("resenhas");

/** "inteligência artificial" -> "inteligencia-artificial". */
export function slugTag(tag: string): string {
  return tag
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const urlPost = (post: Post) => `/blog/${post.id}/`;
export const urlTag = (tag: string) => `/blog/tag/${slugTag(tag)}/`;
export const urlTipoResenha = (tipo: TipoResenha) => `/hobbies/${TIPOS_RESENHA[tipo].rota}/`;
export const urlResenha = (r: Resenha) => `${urlTipoResenha(r.data.tipo)}${r.id}/`;

/** Posts agrupados por tag (chave = slug), na ordem em que as tags aparecem. */
export async function postsPorTag(): Promise<Map<string, { nome: string; lista: Post[] }>> {
  const porTag = new Map<string, { nome: string; lista: Post[] }>();
  for (const p of await posts())
    for (const t of p.data.tags) {
      const s = slugTag(t);
      if (!porTag.has(s)) porTag.set(s, { nome: t, lista: [] });
      porTag.get(s)!.lista.push(p);
    }
  return porTag;
}

/** "8 de agosto de 2024". As datas do cabeçalho são dias, sem hora: formatar em UTC evita voltar um dia. */
export function dataPorExtenso(d: Date): string {
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Minutos de leitura, na conta do al-folio: palavras / 180, mais 1. */
export function minutosDeLeitura(corpo = ""): number {
  const palavras = corpo
    .replace(/<[^>]+>|!\[[^\]]*\]\([^)]*\)/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.floor(palavras / 180) + 1;
}
