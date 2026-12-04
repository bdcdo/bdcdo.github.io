// Mesmo desenho de Icone.astro, para uso dentro de componentes Preact.
import { icones, type NomeIcone } from "../lib/icones";

export function IconePreact({ nome, class: classe }: { nome: NomeIcone; class?: string }) {
  const { w, h, upm, desc, d } = icones[nome];
  return (
    <svg
      class={`inline-block fill-current ${classe ?? ""}`}
      viewBox={`0 0 ${w} ${h}`}
      width={`${w / upm}em`}
      height={`${h / upm}em`}
      style={{ verticalAlign: `-${desc / upm}em` }}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}
