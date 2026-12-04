// Botões de uma publicação (ABS, DOI, HTML, PDF...) e o resumo que o botão ABS abre e fecha.
import { useState } from "preact/hooks";

interface Props {
  chave: string;
  links: { rotulo: string; href: string }[];
  resumo?: string;
}

const BOTAO =
  "my-[6px] inline-block cursor-pointer rounded-[2px] border border-texto bg-transparent px-4 py-1 text-center text-[0.64rem] leading-[1.5] font-normal tracking-normal text-texto uppercase hover:border-tema hover:text-tema hover:no-underline";

export default function BotoesPublicacao({ chave, links, resumo }: Props) {
  const [aberto, setAberto] = useState(false);
  const idResumo = `resumo-${chave}`;

  return (
    <>
      <div class="flex flex-wrap gap-x-[10px]">
        {resumo && (
          <button type="button" class={BOTAO} aria-expanded={aberto} aria-controls={idResumo} onClick={() => setAberto(!aberto)}>
            Abs
          </button>
        )}
        {links.map((l) => (
          <a href={l.href} class={BOTAO} {...(l.href.includes("://") ? { rel: "external nofollow noopener", target: "_blank" } : {})}>
            {l.rotulo}
          </a>
        ))}
      </div>
      {resumo && (
        <div
          id={idResumo}
          class={`overflow-hidden border border-dashed text-justify text-sm transition-all duration-150 ease-in-out ${
            aberto ? "border-texto max-h-[100em]" : "border-fundo max-h-0"
          }`}
          aria-hidden={!aberto}
        >
          <p class="m-[10px] leading-[1.4em]">{resumo}</p>
        </div>
      )}
    </>
  );
}
