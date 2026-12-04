// Botão redondo no canto inferior direito que aparece depois de rolar a página (vanilla-back-to-top no al-folio).
import { useEffect, useState } from "preact/hooks";

export default function VoltarAoTopo() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const confere = () => setVisivel(window.scrollY > 1);
    confere();
    window.addEventListener("scroll", confere, { passive: true });
    return () => window.removeEventListener("scroll", confere);
  }, []);

  return (
    <button
      type="button"
      aria-label="Voltar ao topo"
      title="Voltar ao topo"
      tabIndex={visivel ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      class={`fixed right-[30px] bottom-[30px] z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--topo-fundo)] text-[var(--topo-texto)] transition-opacity duration-300 ${visivel ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" class="fill-current">
        <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z" />
      </svg>
    </button>
  );
}
