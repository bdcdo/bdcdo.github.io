// Dados gerais do site (o que antes ficava em _config.yml).
import { github, googleScholar, lattes, linkedin, orcid, type Icone } from "./icones";

export const SITE = {
  url: "https://brunodcdo.com.br",
  nome: "Bruno da Cunha de Oliveira",
  descricao:
    "Professor de ciência de dados aplicada ao direito no Insper e doutorando na FGV Direito SP. Pesquisa empírica em direito e saúde com programação e IA.",
  // Só no <title> da página inicial; o H1 continua sendo o nome.
  chamada: "Ciência de dados aplicada ao direito, Insper e FGV",
  email: "bruno.dcdo@gmail.com",
  ogImagem: "/assets/img/prof_pic.jpg",
  ogLocale: "pt_BR",
  favicon: "🏛️",
};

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
  pt: string;
  en: string;
}

export const MENU: ItemMenu[] = [
  { href: "/", pt: "Página inicial", en: "Home" },
  { href: "/publications/", pt: "Publicações", en: "Publications" },
  { href: "/blog/", pt: "Blog", en: "Blog" },
  { href: "/hobbies/", pt: "Hobbies", en: "Hobbies" },
];
