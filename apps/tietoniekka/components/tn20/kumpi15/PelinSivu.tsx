// KUMPI? · KOLME ELÄMÄÄ — pelisivun palvelinosa: aihe /kumpi/[aihe], seura /kumpi/seura/[seura] ja Päivän Kumpi?.
// Viisitoista paria arvotaan palvelimella siemenestä: ?sarja=<siemen> antaa saman pelin (jaettu linkki, kokoelman kortti),
// ilman sitä arvotaan uusi. Selaimeen lähtevät vain arvotut parit, ei aiheen koko dataa.
import { notFound } from "next/navigation";
import { JsonLd, peliLd } from "@/lib/jsonLd";
import { aiheHref, type Aihe } from "@/lib/kumpi15/aiheet";
import { NOSTO_ETULIITE, PAIVAN_AIHE, paivanSiemen, pelinParit, sarjaSiemen } from "@/lib/kumpi15/sivu";
import KumpiPeli from "./KumpiPeli";
import SeuraavaPeli from "@/components/tn20/jatko/SeuraavaPeli";
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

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
        seuraava={<SeuraavaPeli peli={pvm ? "muu:paivan-kumpi" : `kumpi:${aihe.slug}`} />}
        jatko={<PelinJalkeen peli={pvm ? "muu:paivan-kumpi" : `kumpi:${aihe.slug}`} />}
      />
    </>
  );
}
