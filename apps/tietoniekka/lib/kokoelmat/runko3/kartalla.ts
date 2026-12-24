// KOKOELMARUNKO 3 — karttapelien kortit: päivän pelit isoina kuvakortteina (tunnusosa, esim. Maantiedon Tänään kartalla)
// ja reittipelit tekstikortteina. Sisältö on samoista välimuistissa olevista kierroksista kuin peleissä ja Karttapelit-hubissa,
// joten kokoelmasivu ei tee omia hakuja ulkoisiin palveluihin. Vastaus ei ole mukana.
import { JK_OLETUSTASO, JK_SIVU } from "@/lib/junankuljettaja";
import { paivanValinta } from "@/lib/junankuljettaja/vuoro";
import { KARTTAPELIT, KARTTAPELIT_24, karttapelinKoukku } from "@/lib/karttapelit";
import { kelikameraNosto, type KkNosto } from "@/lib/kelikamera/data";
import { KK_NIMI } from "@/lib/kelikamera/kelikamera";
import { maanantai } from "@/lib/reittipeli/viikonReitit";
import { saaniekkaNosto } from "@/lib/saaniekka/data";
import { SN_NIMI } from "@/lib/saaniekka/nimet";
import type { BanneriPaikka } from "@/lib/saaniekka/saa";
import { maaKierros } from "@/lib/vihjepeli/data";
import { MM_NIMI, MM_SIVU } from "@/lib/vihjepeli/mikamaa";
import { ARVAUKSIA } from "@/lib/vihjepeli/tyypit";
import type { Tekstikortti } from "./data";
import type { PaivanPeli, Reittipeli } from "./tyypit";

export type PaivanPeliKortti = { avain: PaivanPeli; laji: string; kysymys: string; href: string; /** Kelikameran kuva. */ kuva?: Pick<KkNosto, "src" | "srcSet">; /** Sääniekan kartan asemat. */ paikat?: BanneriPaikka[] };

/* Siluetti on Mikä maa? -pelissä vasta myöhempi vihje, joten kortissa on kysymysmerkki eikä maan kuva. */
const HAKU: Record<PaivanPeli, (iso: string) => Promise<PaivanPeliKortti | null>> = {
  "mika-maa": async (iso) => {
    const k = await maaKierros(iso, null);
    return k && { avain: "mika-maa", laji: MM_NIMI, kysymys: `Vihje 1/${ARVAUKSIA}: ${k.vihjeet[0]}`, href: MM_SIVU };
  },
  saaniekka: async () => {
    const n = await saaniekkaNosto();
    return n && { avain: "saaniekka", laji: SN_NIMI, kysymys: n.uutinen ? `${n.uutinen.alku} ${n.uutinen.lukema.replace(/ /g, "\u00a0")}. Missä?` : "Missä päin Suomea oli kylmintä?", href: n.href, paikat: n.paikat };
  },
  kelikamera: async (iso) => {
    const n = await kelikameraNosto(iso, false, true);
    return n && { avain: "kelikamera", laji: KK_NIMI, kysymys: "Tunnistatko, missä ollaan?", href: n.href, kuva: { src: n.src, srcSet: n.srcSet } };
  },
};

/** Peli, jota ei voi nyt pelata, jää pois. */
export async function haePaivanPelit(pelit: PaivanPeli[], iso: string): Promise<PaivanPeliKortti[]> {
  return (await Promise.all(pelit.map((p) => HAKU[p](iso).catch(() => null)))).filter((k) => k !== null);
}

/** Viikon reitti ("Tanskasta Ruotsiin maa kerrallaan") tai päivän junavuoro. */
export function reittikortti(peli: Reittipeli, iso: string): Tekstikortti {
  const laji = KARTTAPELIT_24.find((p) => p.id === peli)!.nimi;
  if (peli === "junankuljettaja") return { laji, kysymys: `${paivanValinta(iso, JK_OLETUSTASO).reitti.otsikko} asema kerrallaan`, href: JK_SIVU };
  const k = KARTTAPELIT.find((p) => p.peli === peli)!;
  return { laji, kysymys: karttapelinKoukku(k, maanantai(iso)) ?? k.kuvaus, href: k.href };
}
