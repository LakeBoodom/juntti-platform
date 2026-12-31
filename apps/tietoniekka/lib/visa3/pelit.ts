// VISASIVU 3 — päivän Kumpi?-pari ja Järjestä-rivi pelipromona (lib/promo/data.ts). Kerran päivässä teemaa kohti (yhteinen
// välimuisti), koska sama pari näkyy monella sivulla. Siemen kulkee linkissä, joten eilinen välimuistisivukin avaa oman parinsa.
import { helsinginPaiva } from "@/lib/aika";
import { aiheHref, pelinOsoite } from "@/lib/kumpi15/aiheet";
import { teemanNosto } from "@/lib/kumpi15/sivu";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import { haastePromo } from "@/lib/promo/data";
import { jarjestaPromo } from "@/lib/promo/jarjesta";
import type { Pelipromo } from "@/lib/promo/tyypit";

/** Kortissa kysymyksen ja nimien pitää mahtua. */
const LAUSE_MAX = 60, NIMI_MAX = 24;

export const paivanKumpi = (slug: string, iso = helsinginPaiva().iso): Promise<Pelipromo | null> =>
  kerranPaivassa(["visa3-kumpi15-v2", slug, iso], async () => {
    const n = await teemanNosto(slug, iso, (q) => q.lause.length <= LAUSE_MAX && q.vaihtoehdot.every((v) => v.nimi.length <= NIMI_MAX));
    return n && haastePromo({ tyyppi: "kumpi", href: aiheHref(n.aihe), otsikko: n.q.lause, haaste: { kysymys: n.q.lause, href: pelinOsoite(n.aihe, { sarja: n.siemen }) } });
  });

export const paivanPakka = (slug: string, iso = helsinginPaiva().iso): Promise<Pelipromo | null> =>
  kerranPaivassa(["visa3-jarjesta-v3", slug, iso], () => jarjestaPromo(slug, iso));
