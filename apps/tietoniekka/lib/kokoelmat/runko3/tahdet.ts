// TÄHDET JA LEGENDAT uudella rungolla (aalto 2, Heikki 24.12.2026). Osiot = henkilöryhmät (lib/henkiloRyhmat.ts), kortit
// vievät henkilösivuille. Sivun omat pelit (#peli-<nimi>) avaa TahdetKehys; niiden kortit tulevat sivulta (Tahtipelit).
import { RYHMAT } from "@/lib/henkiloRyhmat";
import { sekoitaSiemenella, siemen } from "@/lib/jarjesta/siemen";
import type { Kysymys } from "@/lib/luonto2/tyypit";
import { haeTahdet } from "@/lib/tahdet/data";
import { taso } from "@/lib/tahdet/nakyvyys";
import { SPRINTTI_POLKU, TAHDET, TEEMAVISAT, teemaPolku } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, paivaIndeksi, paivanTeema } from "@/lib/tahdet/yhteiset";
import { HENKILOT } from "../henkilot";
import type { SisaanheittoVisa } from "./data";
import type { Runko3Asetus } from "./tyypit";

const KASVOJA = 10;
/** Kasvojen kiertojärjestys: sama kaikille, ja samat kasvot palaavat vasta, kun kaikki on nähty. */
const KIERTO = sekoitaSiemenella(TAHDET, siemen("kuka-kuvassa"));
/** Ensimmäinen kasvo on aina tämän päivän laajasti tunnettu artisti tai urheilija, ja vaihtoehdot ovat saman alan nimiä
 *  (Heikki 25.12.2026). Avaaja vaihtuu päivittäin tässä järjestyksessä. */
const AVAAJAT = ["kaarija", "lauri-markkanen", "jenni-vartiainen-suomipopin-tahti", "arttu-wiskari", "paula-vesala", "robin-packalen", "isac-elliot"];

/** Kuka kuvassa? — päivän kymmenen kasvoa henkilökuvavisasta "Kaikki kasvot". Päivän Kuka olen? -vastaus ei ole mukana. */
export async function paivanKasvot(iso: string): Promise<SisaanheittoVisa | null> {
  const d = await haeTahdet();
  if (!d) return null;
  const vastaus = arvoitusPaivalle(iso).slug;
  const kelpaa = (slug: string) => slug !== vastaus && !!d.tahdet[slug]?.kuva;
  const alku = (paivaIndeksi(iso) * KASVOJA) % KIERTO.length;
  const paivan = [...KIERTO.slice(alku), ...KIERTO.slice(0, alku)].filter((h) => kelpaa(h.slug)).slice(0, KASVOJA);
  const eka = paivaIndeksi(iso) % AVAAJAT.length;
  const avaaja = TAHDET.find((h) => h.slug === [...AVAAJAT.slice(eka), ...AVAAJAT.slice(0, eka)].find(kelpaa));
  /* Avaaja kärkeen; kierron oma ensimmäinen kasvo siirtyy päivän viimeiseksi. */
  const kasvot = avaaja ? [avaaja, ...[...paivan.slice(1), ...paivan.slice(0, 1)].filter((h) => h !== avaaja).slice(-(KASVOJA - 1))] : paivan;
  const kysymykset = kasvot
    .map((h) => ({ h, kuva: d.tahdet[h.slug].kuva! }))
    .map(({ h, kuva }, i): Kysymys => ({
      id: h.slug, nro: i + 1, teksti: "Kuka tässä on?", oikea: h.nimi, selitys: h.bio, kuva, kuvaPos: `50% ${h.kuvaY}%`,
      vaihtoehdot: sekoitaSiemenella(h.vaihtoehdot, siemen(`${iso}:${h.slug}`)),
    }));
  return kysymykset.length ? { id: `kuka-kuvassa:${iso}`, slug: "", nimi: "Kuka kuvassa?", tahtipeli: "paivan-kasvot", polku: `/kokoelma/${HENKILOT.slug}`, kysymykset } : null;
}

export async function tahdet3(iso: string): Promise<Runko3Asetus | null> {
  const d = await haeTahdet();
  if (!d) return null;
  const vastaus = arvoitusPaivalle(iso).slug;
  return {
    kokoelma: HENKILOT,
    kohteet: async () => d.kohteet,
    aksentti: "#C9A0FF",
    koukku: "Suomen tunnetuimmat kasvot. Kuinka hyvin tunnet heidät?",
    sisaanheitto: () => paivanKasvot(iso),
    henkilojatkot: 20,
    haku: { nimi: "Etsi tähti", mista: "henkilot" },
    pelit: {
      otsikko: "Tähtipelit",
      kumpi: ["ihmiset"],
      /* Yksi teemavisa päivässä korttina, muut linkkeinä. Tunniste on vanha ankkuri: henkilösivun paluulinkki tuo siihen. */
      linkit: [
        ...TEEMAVISAT.filter((t) => t !== paivanTeema(iso)).map((t) => ({ nimi: t.nimi, href: teemaPolku(t.slug), id: t.slug })),
        { nimi: "Kuka kuvassa? -sprintti", href: SPRINTTI_POLKU },
      ],
    },
    ajankohtaista: {
      tietokoneellaOsionJalkeen: true,
      otsikko: "Synttärit tällä viikolla",
      ensin: true,
      synttarit: RYHMAT.map((r) => ({ ryhma: r.key })),
      /* Tunnetuimmat ensin, vähiten tunnetut ja päivän Kuka olen? -vastaus pois. */
      synttariTaso: (slug) => { const t = taso(slug); return t === 3 || slug === vastaus ? null : t; },
    },
    promot: ["aikamatka", "kerrostalokyttaaja", "kelikamera", "saaniekka", "mika-maa"],
    osiot: ["muusikot", "nayttelijat", "urheilijat", "poliitikot", "media", "kirjailijat", "vaikuttajat"].map((r) => ({ slug: `henkilot-${r}`, henkilot: true })),
    suositukset: [{ visa: "musiikin-sekavisa" }, { visa: "tv-sarjojen-sekavisa" }],
    muualla: {
      otsikko: "Tähtiä muualla",
      linkit: [
        { nimi: "Kaikki henkilöt A–Ö", href: "/henkilot" },
        { nimi: "Syntymäpäivät", href: d.kalenteriHref },
        { nimi: "Musiikki", href: "/kokoelma/musiikki" },
        { nimi: "TV", href: "/kokoelma/tv" },
        { nimi: "Urheilu", href: "/kokoelma/urheilu" },
      ],
    },
  };
}
