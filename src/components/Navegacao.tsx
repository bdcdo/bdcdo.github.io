// Barra de navegação fixa no topo: nome (fora da página inicial), links, botão de tema e,
// em tela estreita, o menu sanduíche que abre os links embaixo, como no al-folio.
import { useEffect, useState } from "preact/hooks";
import type { ItemMenu } from "../lib/site";
import Icone from "./Icone";
import { moonFilled, sunFilled, sunMoon } from "../lib/icones";

type Ajuste = "system" | "light" | "dark";

function temaCalculado(ajuste: Ajuste): "light" | "dark" {
  if (ajuste === "system") return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return ajuste;
}

function aplicaTema(ajuste: Ajuste) {
  const html = document.documentElement;
  html.classList.add("transicao-tema");
  window.setTimeout(() => html.classList.remove("transicao-tema"), 750);
  html.dataset.themeSetting = ajuste;
  html.dataset.theme = temaCalculado(ajuste);
}

function BotaoTema() {
  // O script do <head> já aplicou o tema guardado; aqui só se lê o ajuste para mostrar o ícone certo.
  const [ajuste, setAjuste] = useState<Ajuste>("system");

  useEffect(() => {
    setAjuste((document.documentElement.dataset.themeSetting as Ajuste | undefined) ?? "system");
  }, []);

  useEffect(() => {
    if (ajuste !== "system") return;
    const consulta = matchMedia("(prefers-color-scheme: dark)");
    const muda = () => aplicaTema("system");
    consulta.addEventListener("change", muda);
    return () => consulta.removeEventListener("change", muda);
  }, [ajuste]);

  const proximo: Record<Ajuste, Ajuste> = { system: "light", light: "dark", dark: "system" };
  const rotulo: Record<Ajuste, string> = {
    system: "Tema: o do sistema (clique para claro)",
    light: "Tema: claro (clique para escuro)",
    dark: "Tema: escuro (clique para o do sistema)",
  };

  return (
    <button
      type="button"
      title={rotulo[ajuste]}
      aria-label={rotulo[ajuste]}
      class="text-texto hover:text-tema cursor-pointer border-0 bg-transparent p-0 pt-[3px] pl-[10px] leading-6"
      onClick={() => {
        const novo = proximo[ajuste];
        try {
          localStorage.setItem("theme", novo);
        } catch {
          // Armazenamento bloqueado: o tema muda só nesta página.
        }
        aplicaTema(novo);
        setAjuste(novo);
      }}
    >
      <Icone icone={ajuste === "system" ? sunMoon : ajuste === "dark" ? moonFilled : sunFilled} />
    </button>
  );
}

interface Props {
  itens: ItemMenu[];
  atual: string;
  nome: string;
  mostraNome: boolean;
}

export default function Navegacao({ itens, atual, nome, mostraNome }: Props) {
  const [aberto, setAberto] = useState(false);
  const ativo = (href: string) => (href === "/" ? atual === "/" : atual.startsWith(href));

  return (
    <div class="max-w-site mx-auto flex flex-wrap items-center px-[15px]">
      {mostraNome && (
        <a href="/" class="text-texto py-[5px] font-serif text-[1.3rem] leading-[30px] font-medium hover:no-underline">
          {nome}
        </a>
      )}
      <button
        type="button"
        class="ml-auto flex cursor-pointer flex-col justify-center px-3 py-1 sm:hidden"
        aria-controls="menu-principal"
        aria-expanded={aberto}
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
        onClick={() => setAberto(!aberto)}
      >
        {[aberto ? "translate-y-[6px] rotate-45" : "", aberto ? "opacity-0" : "", aberto ? "-translate-y-[6px] -rotate-45" : ""].map((extra) => (
          <span class={`bg-texto mb-1 block h-[2px] w-[22px] rounded-[1px] transition-all duration-200 last:mb-0 ${extra}`} />
        ))}
      </button>
      <ul
        id="menu-principal"
        class={`${aberto ? "flex" : "hidden"} w-full flex-col items-end text-right sm:ml-auto sm:flex sm:w-auto sm:flex-row sm:items-center`}
      >
        {itens.map((item) => (
          <li>
            <a
              href={item.href}
              aria-current={ativo(item.href) ? "page" : undefined}
              class={`hover:text-tema block p-2 hover:no-underline ${ativo(item.href) ? "font-semibold" : ""} text-texto`}
            >
              <span class="lang" data-lang="pt">
                {item.pt}
              </span>
              <span class="lang" data-lang="en">
                {item.en}
              </span>
            </a>
          </li>
        ))}
        <li class="flex">
          <BotaoTema />
        </li>
      </ul>
    </div>
  );
}
