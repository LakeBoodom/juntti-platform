// KUMPI? · KOLME ELÄMÄÄ — pelisivun palvelinosa: aihe /kumpi/[aihe], seura /kumpi/seura/[seura] ja Päivän Kumpi?.
// Viisitoista paria arvotaan palvelimella siemenestä: ?sarja=<siemen> antaa saman pelin (jaettu linkki, kokoelman kortti),
// ilman sitä arvotaan uusi. Selaimeen lähtevät vain arvotut parit, ei aiheen koko dataa.
import { notFound } from "next/navigation";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { PELIMUODOT, seuraavatPelit } from "@/lib/pelimuodot";
import { pelimuodonEhdokas } from "@/lib/seuraavaksi/hae";
import { teemaSlugilla } from "@/lib/kumpi/teemat";
import { HARRY_POTTER, VANHAT_OSOITTEET, aiheHref, onUusi, type Aihe } from "@/lib/kumpi15/aiheet";
import { MUITA_AIHEITA, muutAiheet } from "@/lib/kumpi15/muutAiheet";
import { NOSTO_ETULIITE, PAIVAN_AIHE, paivanSiemen, pelinParit, sarjaSiemen } from "@/lib/kumpi15/sivu";
import type { AiheLinkki } from "./KumpiLoppu";
import KumpiPeli from "./KumpiPeli";

/** Aihe, joka ei ole vielä vaihtunut uuteen peliin, avaa vanhan teemansa (/kumpi/tv-sarjat). Vaihdon jälkeen osoite on aiheen oma. */
const osoite = (a: Aihe) => (onUusi(a) || teemaSlugilla(a.slug) ? aiheHref(a) : `/kumpi/${Object.keys(VANHAT_OSOITTEET).find((v) => VANHAT_OSOITTEET[v] === `/kumpi/${a.slug}` && teemaSlugilla(v)) ?? ""}`);
const linkki = (a: Aihe): AiheLinkki => ({ nimi: a.nimi, href: osoite(a), kuvio: a.kuvio });
const OMA_SEURA: AiheLinkki = { nimi: "Oma seura", href: "/kumpi/seura", kuvio: "kiekko" };

function loppunAiheet(aihe: Aihe): AiheLinkki[] {
  const sisalla = aihe.kokoelma === "jaakiekko" ? [OMA_SEURA] : aihe.slug === "kulttuuri" ? [linkki(HARRY_POTTER)] : [];
  return [...sisalla, ...muutAiheet(aihe).map(linkki)].slice(0, MUITA_AIHEITA);
}

export default async function PelinSivu({ aihe, sarja, valinta, pvm }: {
  aihe: Aihe;
  sarja?: unknown;
  /** Kokoelman kortti (Heikki 8.12.2026): ?valinta=1|2 = ensimmäiseen pariin on jo vastattu kortissa. Vain kortin
   *  siemenelle, ei jaetuille linkeille (kaveri pelaa itse). */
  valinta?: unknown;
  /** Päivän Kumpi?: Helsingin päivä. */
  pvm?: string;
}) {
  const siemen = pvm ? paivanSiemen(pvm) : sarjaSiemen(aihe, sarja);
  const parit = await pelinParit(pvm ? PAIVAN_AIHE : aihe, siemen);
  if (!parit) notFound();
  const polku = pvm ? "/kumpi/paivan" : aiheHref(aihe);
  const nimi = pvm ? "Päivän Kumpi?" : `Kumpi? ${aihe.nimi}`;
  const alkuValinta = siemen.startsWith(NOSTO_ETULIITE) && (valinta === "1" || valinta === "2") ? ((Number(valinta) - 1) as 0 | 1) : null;
  const omaPeli = `kumpi-${aihe.slug}`;
  return (
    <>
      <JsonLd data={peliLd({ name: nimi, url: polku, description: `${nimi}: 15 paria, kolme elämää.` })} />
      <KumpiPeli
        /* Uusi arvonta samassa osoitteessa = uusi peli alusta. */
        key={siemen}
        parit={parit}
        aihe={{ slug: aihe.slug, nimi: aihe.nimi, kuvio: aihe.kuvio }}
        siemen={siemen}
        polku={polku}
        pelitapa={pvm ? "paivan" : "kierros"}
        pvm={pvm}
        alkuValinta={alkuValinta}
        seuraavat={seuraavatPelit(PELIMUODOT.some((p) => p.slug === omaPeli) ? omaPeli : "kumpi", aihe.kokoelma ?? undefined).map((p, i) => ({ paikka: i + 1, ehdokkaat: [pelimuodonEhdokas(p, `kumpi:${p.slug}`)] }))}
        aiheet={loppunAiheet(aihe)}
      />
    </>
  );
}
