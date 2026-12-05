# CLAUDE.md

Orientações para agentes (Claude Code e outros) que trabalham neste repositório.

## O que é

Site pessoal e acadêmico de Bruno da Cunha de Oliveira (brunodcdo.com.br), feito em [Astro](https://docs.astro.build) com componentes [Preact](https://preactjs.com) e [Tailwind CSS](https://tailwindcss.com) v4. Até dezembro de 2026 era um site Jekyll com o tema al-folio; a estrutura das páginas veio de lá, e a identidade visual segue o template Typst neutro (`typst-templates/slides/neutro`): fundo branco, texto em preto e cinza, o azul de Okabe e Ito como acento, Literata no texto e nos títulos e Schibsted Grotesk na interface (navegação, datas, tags, botões, tabelas), escolhidas em 12/2026 pela skill `escolha-de-fontes`.

## Comandos

```bash
npm ci                   # dependências (Node 22.23.4 ou mais novo; o CI usa o 24)
npm run dev              # servidor local em http://localhost:4321, recarrega a cada mudança
npm run build            # gera o site estático em dist/
npx astro check          # checagem de tipos (.astro, .ts, .tsx); o CI roda antes do build
npx prettier . --check   # formatação (workflow prettier.yml); corrige com --write
npm run preview          # serve dist/ com o wrangler, como na Cloudflare
```

Não há suíte de testes. O CI confere Prettier, `astro check`, build e links internos do `dist/` (lychee). O pre-commit (`uvx pre-commit install`) roda o Prettier e os checks de higiene nos arquivos preparados.

## Onde fica cada coisa

| Caminho                  | Conteúdo                                                                                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/pages/`             | Rotas: `index.astro`, `publications.astro`, `blog/`, `hobbies/`, `404.astro`, `feed.xml.ts` (RSS) e `sitemap.xml.ts`; `en/` repete início, publicações, blog e RSS em inglês |
| `src/layouts/Base.astro` | Moldura de toda página: `<head>`, Open Graph, script de tema e língua, navegação, barra de progresso, botão de voltar ao topo                                                |
| `src/components/`        | Componentes `.astro` (só HTML) e `.tsx` (Preact; viram JavaScript no navegador só quando usados com `client:*`)                                                              |
| `src/content/blog/`      | Posts: uma pasta por post, com `index.md` ou `index.mdx` (português), `en.md` ou `en.mdx` (tradução, opcional) e as imagens ao lado                                          |
| `src/content/resenhas/`  | Resenhas de livros e filmes (aba Hobbies); `_modelo.md` mostra os campos                                                                                                     |
| `src/content.config.ts`  | Campos de cada coleção (o build falha se faltar um obrigatório)                                                                                                              |
| `src/data/bibliography/` | `.bib` das publicações, um por língua (`publicacoes-pt.bib` e `publicacoes-en.bib`)                                                                                          |
| `src/lib/bibtex.ts`      | Leitura dos `.bib`, montagem das entradas e separação em seções (`CATEGORIAS`)                                                                                               |
| `src/lib/site.ts`        | Nome, descrição, redes sociais e itens do menu                                                                                                                               |
| `src/textos/`            | Apresentação da página inicial (`sobre-pt.md`, `sobre-en.md`)                                                                                                                |
| `src/assets/`            | Imagens otimizadas no build (foto, capas das publicações)                                                                                                                    |
| `public/`                | Arquivos servidos como estão: PDFs em `assets/pdf/`, `_headers`, `robots.txt`, `CNAME`, `.nojekyll`                                                                          |
| `src/styles/global.css`  | Tailwind, cores do tema (claro e escuro) e estilo do texto corrido (`.prosa`)                                                                                                |

## Tarefas comuns

- **Post novo:** criar `src/content/blog/<endereco>/index.md` com `titulo`, `data` e, se quiser, `subtitulo` e `tags`. O nome da pasta vira o endereço (`/blog/<endereco>/`). `rascunho: true` deixa o post fora do site.
- **Tradução de um post:** criar `en.md` (ou `en.mdx`) na pasta do post, com os mesmos campos em inglês (tags em inglês têm páginas próprias em `/en/blog/tag/`). Ela sai em `/en/blog/<endereco>/`, entra em `/en/blog/` e em `/en/feed.xml`, e as duas versões passam a apontar uma para a outra (hreflang e link EN/PT do menu). Imagens: os mesmos caminhos relativos do original. As notas de rodapé saem com rótulos em inglês (`integracoes/notas-em-ingles.mjs`). Post sem tradução aparece em `/en/blog/` na seção "In Portuguese only, for now". Texto publicado antes num jornal ou portal (artigo de opinião) vai para as Publicações, e não para o blog.
- **Post com animação ou componente interativo:** usar `index.mdx`, escrever o componente em Preact em `src/components/` e importá-lo no post (`import Simulacao from "../../../components/Simulacao";` e `<Simulacao client:visible />`). Sem `client:*`, o componente vira HTML estático, sem JavaScript.
- **Resenha:** copiar `src/content/resenhas/_modelo.md` para um arquivo sem `_` no nome. A aba Hobbies só entra no menu depois da primeira resenha publicada. Enquanto a pasta estiver vazia, o build avisa que a coleção `resenhas` está vazia; é esperado.
- **Publicação:** acrescentar a entrada no `.bib` das duas línguas; capa em `src/assets/publication_preview/` (campo `preview`) e PDF em `public/assets/pdf/` (campo `pdf`). Campos que viram botões: `abstract`, `doi`, `html`, `pdf`, `code`, `supp`, `video`, `blog`, `poster`, `slides`, `website`. `note` e `additional_info` (aceita links em Markdown) aparecem embaixo da data. A seção da página sai do tipo da entrada: `@article` em Artigos, `@techreport` em Relatórios, `@thesis`, `@mastersthesis` e `@phdthesis` em Trabalhos acadêmicos, `@incollection` e `@inproceedings` em Capítulos. Preprint é `@article` com `journal` do repositório (ex.: `SciELO Preprints`) e `pubstate = {preprint}`; quando sair numa revista, tirar o `pubstate` e trocar `journal`, `doi` e `html`. Artigo de opinião é `@article` com `entrysubtype = {newspaper}`, `journal` do jornal ou portal, `day` e, se houver, a linha fina em `subtitle`. Dentro de cada seção, a ordem é por data, do mais recente para o mais antigo. `volume`, `number` e `pages` aparecem depois do veículo ("v. 25, n. 2, e0006"). No `.bib` em inglês, trabalho escrito em português fica com o título original em `title` e a tradução em `titleaddon` (aparece entre colchetes); `language` diz a língua do trabalho (`pt` ou `en`) e vira o `lang` do título. Cada entrada ganha um botão BIB com a referência em BibTeX (só os campos de citação; ver `CAMPOS_BIBTEX` em `bibtex.ts`), e a página leva os trabalhos em JSON-LD (schema.org) para os buscadores.
- **Texto da página inicial:** editar `src/textos/sobre-pt.md` e `sobre-en.md`.

## Língua e tema

- Português na raiz e inglês em `/en/`: página inicial (`/en/`), publicações (`/en/publications/`) e blog (`/en/blog/`, com os posts traduzidos); hobbies só em português. Cada língua é uma página própria, montada pelo mesmo componente (`PaginaInicial.astro`, `PaginaPublicacoes.astro`, `PaginaBlog.astro`, `PaginaPost.astro`, `PaginaTagBlog.astro`) com a prop `lingua`. Textos fixos da interface ficam em `TEXTOS` e o menu em `MENU`, os dois em `src/lib/site.ts`.
- Página com versão na outra língua passa `outraVersao` ao `Base.astro`, que gera os `<link rel="alternate" hreflang>` e o link EN/PT do menu. O `x-default` (quem não lê nem português nem inglês) aponta para a versão em inglês. Não há redirecionamento pela língua do navegador, como o Google recomenda.
- Navegação rápida: no Chrome e no Edge, um `<script type="speculationrules">` em `Base.astro` baixa o HTML das páginas do menu assim que a página carrega e pré-renderiza a página do link sob o mouse (nunca arquivos de `/assets/`). Nos outros navegadores, o `prefetch` do Astro baixa a página ao passar o mouse.
- O botão de tema alterna entre sistema, claro e escuro e guarda a escolha em `localStorage.theme` (a mesma chave do al-folio). As cores são variáveis CSS no `global.css` e viram classes do Tailwind (`text-tema`, `bg-fundo`, `border-divisoria`...).

## Hospedagem

- `deploy.yml` faz o build em todo PR. No push na `master`, publica o `dist/` na branch `gh-pages` (GitHub Pages, que responde pelo domínio até a migração do DNS) e, se os segredos `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` existirem, no Worker `brunodcdo-site` da Cloudflare (`wrangler.jsonc`).
- `public/.nojekyll` impede o GitHub Pages de rodar o Jekyll, que esconderia a pasta `_astro/`. `public/CNAME` mantém o domínio no GitHub Pages. Os dois saem quando o GitHub Pages for desligado.
- Endereços do site antigo que deixaram de existir são redirecionados em `astro.config.mjs` (`redirects`).

## Convenções

- Branch padrão `master`; trabalho em PR a partir de uma branch de tópico (português, kebab-case).
- Commits, títulos de PR, comentários de código e textos do site em português.
- Ações do GitHub fixadas pelo SHA completo, com a versão em comentário; o Dependabot propõe atualizações por mês, com 7 dias de espera.
- `src/lib/icones.ts` saiu das fontes de ícone que o al-folio usava (Font Awesome, Academicons, Tabler), com um export por ícone, para o JavaScript do navegador levar só os usados. O componente `Icone.tsx` desenha qualquer um deles, nas páginas `.astro` (sem JavaScript) e nos componentes Preact. Para um ícone novo, acrescentar o caminho SVG à mão, respeitando a licença do pacote de origem.
- Posts e resenhas usam `.prosa texto-longo` (em `global.css`) e `Base` com `larga` (área de 68rem): coluna de texto de 50rem (`--container-leitura`, média de 89 caracteres por linha com a Literata a 18 px; se a fonte mudar, medir de novo), alinhada à esquerda e sem hifenização automática. Imagens e figuras ficam na coluna do texto, centralizadas; tabelas ocupam a grade inteira, centralizadas. Notas de rodapé: a partir de 68rem de tela, cada nota aparece na margem direita, na altura da chamada (cópia feita no build por `integracoes/notas-na-margem.mjs`), fora do fluxo do texto, e a lista do fim some; abaixo disso, ficam no fim. Quando duas notas se sobrepõem, o script de `NotasNaMargem.astro` afasta o grupo o mínimo necessário (uma sobe, outra desce). O cabeçalho do post usa `.grade-leitura` para alinhar com o texto.
- Desempenho: CSS embutido nas páginas (`build.inlineStylesheets`), `prefetch` ao passar o mouse e `image.layout: "constrained"` (srcset nas imagens do Markdown) ficam em `astro.config.mjs`; cache longo de `_astro/` (inclui as fontes) em `public/_headers`. As fontes vêm do Google Fonts pela API de fontes do Astro (`fonts` em `astro.config.mjs` e `<Font>` em `Base.astro`; eixo de tamanho óptico da Literata pedido em `options.experimental.variableAxis`, senão o Google manda um corte fixo): são baixadas no build, servidas pelo site e ganham fontes de reserva com as mesmas medidas, o que mantém o CLS em 0. Depois do build, `integracoes/fontes-enxutas.mjs` corta as fontes para os caracteres usados no site e o peso para 400–600 (se o CSS passar a usar outro peso, ampliar `PESOS` lá). Menu, botão de tema, barra de progresso e voltar ao topo não usam Preact (script embutido em `Base.astro`): o runtime do Preact só vai para páginas com componente `client:*`. Cor nova precisa passar de 4,5:1 sobre o fundo e sobre a zebra das tabelas nos dois temas (as razões atuais estão no comentário do `:root`). Antes de mexer em imagem ou CSS global, medir com Lighthouse (celular) na prévia da Cloudflare: em 12/2026 todas as páginas davam 100 de desempenho, CLS 0 e LCP ≤ 1,3 s.
- Espaços que se repetem também estão no `@theme`: `--spacing-margem` (15 px, classes `px-margem`, `-mx-margem`) e `--spacing-menu` (altura do menu fixo, `pt-menu`, `min-h-menu`; a barra de progresso fica presa embaixo do menu, e o `scroll-padding-top` do `html` faz as âncoras pararem abaixo dele).
- Acessibilidade e impressão (`global.css`): foco do teclado com contorno azul (`:focus-visible`); animações (troca de tema e transição entre páginas, `@view-transition`) só sem `prefers-reduced-motion`; `@media print` tira menu e botões, força cores claras, põe as notas no fim e o endereço dos links externos entre parênteses.
- SEO: além de título, descrição, canônico, hreflang, Open Graph e JSON-LD da página inicial e das publicações, cada post tem JSON-LD `BlogPosting` (autor com o mesmo `@id` do `Person` da página inicial) e `article:published_time`; `/blog/` tem `Blog`; o `sitemap.xml` dá `lastmod` aos posts (`atualizado` ou `data`); `robots` com `max-image-preview:large` fora das páginas `semIndice`.
- Tamanhos de letra: só pela escala do `@theme` em `global.css` (`text-corpo`, `text-detalhe`, `text-interface`, `text-meta`, `text-rotulo`, `text-h2`, `text-titulo`...), cada um com a entrelinha embutida; não usar `text-[...]` nem `leading-[...]` soltos. Corpo de 18 px com entrelinha de 155% (17 px com 150% no celular); a Literata tem a minúscula alta, e os tamanhos em serifa ficam 10% abaixo do que seriam numa serifa comum.
- Tabelas em Markdown dentro de `.prosa` seguem o template Typst neutro: filete grosso em cima, filetes finos sob o cabeçalho e no fim, corpo zebrado, Schibsted Grotesk com algarismos de largura fixa (`global.css`). Alinhe à direita as colunas de números (`---:`).
