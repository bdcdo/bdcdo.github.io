// O que acompanha a rolagem: a barra fina na cor do tema logo abaixo da navegação (progresso da
// leitura) e o botão redondo de voltar ao topo, que aparece depois de rolar (vanilla-back-to-top no
// al-folio). Um único ouvinte de rolagem, limitado a um quadro de animação por vez.
import { useEffect, useState } from "preact/hooks";

export default function Rolagem() {
  const [estado, setEstado] = useState({ valor: 0, maximo: 1 });

  useEffect(() => {
    let pendente = false;
    const atualiza = () => {
      pendente = false;
      setEstado({ valor: window.scrollY, maximo: Math.max(1, document.documentElement.scrollHeight - window.innerHeight) });
    };
    const agenda = () => {
      if (!pendente) {
        pendente = true;
        requestAnimationFrame(atualiza);
      }
    };
    atualiza();
    window.addEventListener("scroll", agenda, { passive: true });
    window.addEventListener("resize", agenda);
    return () => {
      window.removeEventListener("scroll", agenda);
      window.removeEventListener("resize", agenda);
    };
  }, []);

  const visivel = estado.valor > 1;
  return (
    <>
      <progress class="progresso fixed top-[56px] left-0 z-10 h-[2px] w-full" value={estado.valor} max={estado.maximo} aria-hidden="true" />
      <button
        type="button"
        aria-label="Voltar ao topo"
        title="Voltar ao topo"
        tabIndex={visivel ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
        class={`bg-topo-fundo text-topo-texto fixed right-[30px] bottom-[30px] z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 transition-opacity duration-300 ${visivel ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" class="fill-current">
          <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z" />
        </svg>
      </button>
    </>
  );
}
