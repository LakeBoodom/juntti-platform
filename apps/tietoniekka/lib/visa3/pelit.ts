// VISASIVU 3 — päivän Kumpi?-pari ja Järjestä-rivi pelipromona (lib/promo/data.ts). Kerran päivässä teemaa kohti (yhteinen
// välimuisti), koska sama pari näkyy monella sivulla. Siemen kulkee linkissä, joten eilinen välimuistisivukin avaa oman parinsa.
import { helsinginPaiva } from "@/lib/aika";
import { haePaivanRivi } from "@/lib/jarjesta/kierros";
import { haePakka } from "@/lib/jarjesta/pakat";
import { nostoKysymys } from "@/lib/kumpi/sivu";
import { mikaTahansaTeema } from "@/lib/kumpi/teemat";
import type { KumpiKysymys } from "@/lib/kumpi/tyypit";
import { pelinOsoite, uusiAihe } from "@/lib/kumpi15/aiheet";
import { nostoKysymys as nosto15 } from "@/lib/kumpi15/sivu";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import { haastePromo } from "@/lib/promo/data";
import type { Pelipromo } from "@/lib/promo/tyypit";

/** Kortissa kysymyksen ja nimien pitää mahtua. */
const LAUSE_MAX = 60, NIMI_MAX = 24;
const mahtuu = (q: KumpiKysymys) => q.lause.length <= LAUSE_MAX && q.vaihtoehdot.every((v) => v.nimi.length <= NIMI_MAX);

export const paivanKumpi = (slug: string, iso = helsinginPaiva().iso): Promise<Pelipromo | null> =>
  kerranPaivassa([uusiAihe(slug) ? "visa3-kumpi15-v1" : "visa3-kumpi-v3", slug, iso], async () => {
    const uusi = uusiAihe(slug);
    if (uusi) {
      const n = await nosto15(uusi, iso, mahtuu);
      return n && haastePromo({ tyyppi: "kumpi", href: `/kumpi/${uusi.slug}`, otsikko: n.q.lause, haaste: { kysymys: n.q.lause, href: pelinOsoite(uusi, { sarja: n.siemen }) } });
    }
    const t = mikaTahansaTeema(slug);
    const n = t && (await nostoKysymys(t, iso, mahtuu));
    if (!n) return null;
    const polku = slug.startsWith("seura-") ? `/kumpi/seura/${slug.slice(6)}` : `/kumpi/${slug}`;
    return haastePromo({ tyyppi: "kumpi", href: polku, otsikko: n.q.lause, haaste: { kysymys: n.q.lause, href: `${polku}?sarja=${n.siemen}` } });
  });

export const paivanPakka = (slug: string, iso = helsinginPaiva().iso): Promise<Pelipromo | null> =>
  kerranPaivassa(["visa3-jarjesta-v2", slug, iso], async () => {
    const p = haePakka(slug);
    const rivi = p ? await haePaivanRivi(slug, iso) : [];
    if (!p || rivi.length < 4) return null;
    const polku = `/peli/jarjesta/${slug}`;
    return haastePromo({ tyyppi: "jarjesta", href: polku, otsikko: p.otsikko, haaste: { kysymys: p.otsikko, href: `${polku}?kohteet=${rivi.map((r) => r.id).join(",")}`, rivi: rivi.map((r) => r.name) } });
  });
