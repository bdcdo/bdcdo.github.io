// Barra fina na cor do tema, logo abaixo da navegação, que acompanha a rolagem da página.
import { useEffect, useState } from "preact/hooks";

export default function ProgressoLeitura() {
  const [estado, setEstado] = useState({ valor: 0, maximo: 1 });

  useEffect(() => {
    const atualiza = () => setEstado({ valor: window.scrollY, maximo: Math.max(1, document.documentElement.scrollHeight - window.innerHeight) });
    atualiza();
    window.addEventListener("scroll", atualiza, { passive: true });
    window.addEventListener("resize", atualiza);
    return () => {
      window.removeEventListener("scroll", atualiza);
      window.removeEventListener("resize", atualiza);
    };
  }, []);

  return <progress class="progresso fixed top-[56px] left-0 z-10 h-[2px] w-full" value={estado.valor} max={estado.maximo} aria-hidden="true" />;
}
