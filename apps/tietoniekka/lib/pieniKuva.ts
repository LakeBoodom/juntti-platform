// Kevyt kopio kokoelmasivun kuvasta (Heikki 25.12.2026). Kopiot ja lista: scripts/pienet-kuvat.py. Kuva, josta ei ole
// kopiota, näytetään alkuperäisenä.
import lista from "./pienetKuvat.json";

type Leveys = keyof typeof lista;
const KOPIOT = Object.fromEntries(Object.entries(lista).map(([l, k]) => [l, new Set<string>(k)])) as Record<Leveys, Set<string>>;

/** 240 = logo, 360 = visakortti, 640 = koko ruudun levyinen kuva puhelimessa. */
export const pieniKuva = <T extends string | null>(src: T, leveys: Leveys = "360"): T =>
  (src && KOPIOT[leveys].has(src) ? `/20/pieni/${leveys}/${src.replace(/^\/(20\/)?/, "").replace(/\.\w+$/, ".webp")}` : src) as T;
