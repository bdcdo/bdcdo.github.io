// Ícone em SVG com a mesma caixa do glifo na fonte original: 1em de altura de fonte, largura proporcional.
// Serve às páginas .astro (vira HTML sem JavaScript) e aos componentes Preact.
import type { Icone as DadosIcone } from "../lib/icones";

interface Props {
  icone: DadosIcone;
  class?: string;
  titulo?: string;
}

export default function Icone({ icone, class: classe, titulo }: Props) {
  const { w, h, upm, desc, d } = icone;
  return (
    <svg
      class={`inline-block fill-current ${classe ?? ""}`}
      viewBox={`0 0 ${w} ${h}`}
      width={`${w / upm}em`}
      height={`${h / upm}em`}
      style={{ verticalAlign: `-${desc / upm}em` }}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : "true"}
    >
      <path d={d} />
    </svg>
  );
}
