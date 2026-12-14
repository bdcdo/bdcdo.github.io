// Dados gerais do site (o que antes ficava em _config.yml).
import { github, googleScholar, lattes, linkedin, orcid, type Icone } from "./icones";

/** Português na raiz do site (/, /publications/, /blog/...); inglês em /en/ (início, publicações e blog). */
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
    // Nome do botão de tema: o tema atual e o próximo do ciclo (o script de Base.astro troca a cada clique).
    temas: {
      system: "Tema do sistema; mudar para claro",
      light: "Tema claro; mudar para escuro",
      dark: "Tema escuro; mudar para o do sistema",
    },
    voltarAoTopo: "Voltar ao topo",
    blog: {
      descricao: "Textos de Bruno da Cunha de Oliveira sobre pesquisa empírica em direito, programação e inteligência artificial.",
      descricaoFeed: "Textos sobre pesquisa empírica em direito, programação e inteligência artificial.",
      minutos: (n: number) => `${n} min de leitura`,
      publicadoEm: "Publicado em",
      atualizadoEm: "atualizado em",
      publicadoAntes: (veiculo: string) => `publicado antes no ${veiculo}`,
      publicadoOriginalmente: "Publicado originalmente no",
      postsComTag: "Posts com a tag",
      sobreTag: (tag: string) => `Posts de Bruno da Cunha de Oliveira sobre ${tag}.`,
      verTodos: "ver todos",
      soNaOutraLingua: "Só em inglês, por enquanto",
    },
  },
  en: {
    htmlLang: "en",
    ogLocale: "en_US",
    descricao:
      "Professor of legal data science at Insper and Ph.D. candidate at FGV Direito SP. Empirical research on law and health with programming and AI.",
    chamada: "Legal data science, Insper and FGV",
    outraLingua: { rotulo: "PT", titulo: "Versão em português" },
    temas: {
      system: "System theme; switch to light",
      light: "Light theme; switch to dark",
      dark: "Dark theme; switch to system",
    },
    voltarAoTopo: "Back to top",
    blog: {
      descricao: "Writing by Bruno da Cunha de Oliveira on empirical legal research, programming and artificial intelligence.",
      descricaoFeed: "Writing on empirical legal research, programming and artificial intelligence.",
      minutos: (n: number) => `${n} min read`,
      publicadoEm: "Published on",
      atualizadoEm: "updated on",
      publicadoAntes: (veiculo: string) => `first published in ${veiculo}`,
      publicadoOriginalmente: "Originally published in",
      postsComTag: "Posts tagged",
      sobreTag: (tag: string) => `Posts by Bruno da Cunha de Oliveira on ${tag}.`,
      verTodos: "see all",
      soNaOutraLingua: "In Portuguese only, for now",
    },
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
    { href: "/en/blog/", rotulo: "Blog" },
  ],
};
