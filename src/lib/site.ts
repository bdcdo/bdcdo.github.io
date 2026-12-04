// Dados gerais do site (o que antes ficava em _config.yml).
import { github, googleScholar, lattes, linkedin, orcid, type Icone } from "./icones";

/** Português na raiz do site (/, /publications/, /blog/...); inglês em /en/ (início e publicações). */
export type Lingua = "pt" | "en";

export const SITE = {
  url: "https://brunodcdo.com.br",
  nome: "Bruno da Cunha de Oliveira",
  email: "bruno.dcdo@gmail.com",
  ogImagem: "/assets/img/prof_pic.jpg",
  favicon: "🏛️",
};

export const TEXTOS = {
  pt: {
    htmlLang: "pt-BR",
    ogLocale: "pt_BR",
    descricao:
      "Professor de ciência de dados aplicada ao direito no Insper e doutorando na FGV Direito SP. Pesquisa empírica em direito e saúde com programação e IA.",
    // Só no <title> da página inicial; o H1 continua sendo o nome.
    chamada: "Ciência de dados aplicada ao direito, Insper e FGV",
    outraLingua: { rotulo: "EN", titulo: "English version" },
    rotuloTema: "Mudar o tema (sistema, claro, escuro)",
    voltarAoTopo: "Voltar ao topo",
  },
  en: {
    htmlLang: "en",
    ogLocale: "en_US",
    descricao:
      "Professor of legal data science at Insper and Ph.D. candidate at FGV Direito SP. Empirical research on law and health with programming and AI.",
    chamada: "Legal data science, Insper and FGV",
    outraLingua: { rotulo: "PT", titulo: "Versão em português" },
    rotuloTema: "Change theme (system, light, dark)",
    voltarAoTopo: "Back to top",
  },
} satisfies Record<Lingua, unknown>;

export interface Rede {
  titulo: string;
  href: string;
  icone: Icone;
}

export const REDES: Rede[] = [
  { titulo: "ORCID", href: "https://orcid.org/0000-0002-1943-0110", icone: orcid },
  { titulo: "Google Scholar", href: "https://scholar.google.com/citations?user=cUgBA_YAAAAJ", icone: googleScholar },
  { titulo: "Lattes", href: "http://lattes.cnpq.br/6437771006032204", icone: lattes },
  { titulo: "GitHub", href: "https://github.com/bdcdo", icone: github },
  { titulo: "LinkedIn", href: "https://www.linkedin.com/in/brunodacunhadeoliveira", icone: linkedin },
];

export interface ItemMenu {
  href: string;
  rotulo: string;
  /** Língua do destino, quando difere da página (o blog só existe em português). */
  hreflang?: string;
}

export const MENU: Record<Lingua, ItemMenu[]> = {
  pt: [
    { href: "/", rotulo: "Página inicial" },
    { href: "/publications/", rotulo: "Publicações" },
    { href: "/blog/", rotulo: "Blog" },
    { href: "/hobbies/", rotulo: "Hobbies" },
  ],
  en: [
    { href: "/en/", rotulo: "Home" },
    { href: "/en/publications/", rotulo: "Publications" },
    { href: "/blog/", rotulo: "Blog (in Portuguese)", hreflang: "pt-BR" },
  ],
};
