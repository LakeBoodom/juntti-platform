// Lasten visapaketti (1.11.2026): lasten paketti ja 'molemmat'-pakettien lastenversiot (/visapaketti/joulu/lapset).
// Palvelimen osa erillään korteista, ettei /lapset-sivun selainkoodiin tule kantahakuja.
import { lapsetHref, metarivi, pakettiHref, type PakettiRivi } from "@/lib/visapaketit";

export type SivuPaketti = { href: string; nimi: string; meta: string };

export const lastenPaketti = (p: PakettiRivi): SivuPaketti => ({
  href: p.kohderyhma === "molemmat" ? lapsetHref(p) : pakettiHref(p),
  nimi: p.kohderyhma === "molemmat" ? p.lasten_otsikko ?? `${p.otsikko} lapsille` : p.otsikko,
  meta: metarivi(p, p.kierroksia, p.kysymyksia, "lapset").join(" · "),
});
