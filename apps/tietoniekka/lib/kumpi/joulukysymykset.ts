// KUMPI? JOULU — jouluelokuvien, laulujen ja tv-joulun kysymykset (Cowork + Heikki 14.12.2026). Tiedostossa eikä kannassa,
// koska kumpi_visakysymykset vaatii visan kysymyksen. Teema on vain "joulu", joten kysymykset eivät tule Yleistietoon,
// Päivän Kumpi? -peliin eikä Putkeen (teemanVisat). Järjestys = Juhlat-sivun kortin järjestys kaudella (lib/jouluhaasteet.ts).
import type { KVisa, Vaikeus } from "./tyypit";
import data from "./data/joulu.json";

export const JOULU_TEEMA = "joulu";

export const JOULUN_KYSYMYKSET: KVisa[] = data.map(({ era: _era, lahde: _lahde, vaikeus, ...k }) => ({
  ...k, vaikeus: vaikeus as Vaikeus, teemat: [JOULU_TEEMA],
}));
