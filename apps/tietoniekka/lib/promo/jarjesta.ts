// JÄRJESTÄ-PROMO (vaihe 4, 31.12.2026), vain palvelimella: päivän rivin kaksi ensimmäistä korttia vuosineen ja seuraava sijoitettava.
// Kortti avaa saman rivin. Sama kaikille koko Helsingin päivän.
import { lyhytRivi } from "@/lib/jarjesta/lyhytRivi";
import { ALOITUS, riviPeli } from "@/lib/jarjesta/rivipeli";
import { haePaivanRivi } from "@/lib/jarjesta/rivit";
import { promoTeksti } from "./tekstit";
import type { Pelipromo } from "./tyypit";

/** "51 551 as." → "51 551": yksikkö ei mahdu kapeimpaan riviin. */
const ilmanYksikkoa = (t: string) => t.replace(/\s*\p{L}+[²³]?\.?$/u, "");
/** Pisin arvo, joka mahtuu riviin ("51 551"). Uuden vuoden aikaerot ovat pidempiä, joten siitä pakasta ei ole korttia. */
const ARVO_MAX = 8;

export async function jarjestaPromo(slug: string, iso: string): Promise<Pelipromo | null> {
  const peli = riviPeli(slug);
  const rivi = peli ? await haePaivanRivi(slug, iso) : [];
  if (!peli || rivi.length <= ALOITUS) return null;
  const [a, b] = rivi.slice(0, ALOITUS).sort((x, y) => x.arvo - y.arvo).map((k) => ilmanYksikkoa(k.teksti));
  if (Math.max(a.length, b.length) > ARVO_MAX) return null;
  const r = lyhytRivi(rivi.map((k) => k.id));
  return { avain: "jarjesta", ...promoTeksti("jarjesta", rivi.length), tagi: peli.nimi, href: r ? `${peli.href}?r=${r}` : peli.href, kuva: { laji: "rivi", kohde: rivi[ALOITUS].nimi, vuodet: [a, b] } };
}
