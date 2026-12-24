// Etusivun ja pelikortin (pelikortti/PeliKortti.tsx) yhteiset osat.
import type { CSSProperties } from "react";
import { kuvanSrcSet } from "@/lib/kuvaVariantit";

/** Pisimmän sanan pituus otsikon kokokaavaan (KORTTISÄÄNTÖ): --lw. Yhdysmerkki on katkaisukohta. */
export const pisin = (t: string) => Math.max(...t.split(/[\s\u00AD]+/).flatMap((w) => w.split(/(?<=-)/)).map((w) => w.length), 4);
export const lw = (t: string) => ({ "--lw": pisin(t) }) as CSSProperties;

/** Kuva: srcset omien kopioiden kokoversioista (lib/kuvaVariantit) — sizes = kuvan leveys näkymässä. */
export const KUVA_SIZES = "(min-width: 1100px) 600px, 100vw";

export function Kuva({ src, pos, luokka, eager, sizes = KUVA_SIZES }: {
  src: string | null; pos?: string; luokka: string; eager?: boolean; sizes?: string;
}) {
  if (!src) return <span className={luokka} aria-hidden="true" />;
  const srcSet = kuvanSrcSet(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={luokka} src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} style={pos ? { objectPosition: pos } : undefined} />
  );
}
