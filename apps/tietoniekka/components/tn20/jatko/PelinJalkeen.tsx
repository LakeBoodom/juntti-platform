// PELIN JÄLKEEN (Heikki 1.1.2027): sama osa jokaisen pelin tuloksen alla. Kokeile visaa (visan ensimmäinen kysymys), pelin kokoelman
// banneri, Kokeile heti, Päivän visa ja kokoelmat linkkeinä. Mitä ehdotetaan, tulee pelin aiheesta (lib/suositukset/pelienJatko.ts) ja
// ehdokkaat palvelimen tunnin välimuistista (lib/suositukset/jatko.ts); selain ohittaa pelatut (PelinNostot.tsx). Kutsuja antaa tämän
// pelin selainosalle propsina `jatko`, joka näyttää sen vasta tuloksessa. Suspense: pelin aloitus ei odota ehdotuksia.
// Sääniekalla on omat ehdotuksensa (saaniekka/SaaEhdotukset.tsx).
import "@/components/tn20/runko3/runko3.css";
import "@/components/tn20/runko3/runko3-tietokone.css";
import "@/components/tn20/visa3/visa3.css";
import "./jatko.css";
import { Suspense } from "react";
import { Muualla, Visakortti } from "@/components/tn20/runko3/Osat";
import { helsinginPaiva } from "@/lib/aika";
import { KAUPUNGIT } from "@/lib/kaupungit";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
import { haeNostot, type KokeiltavaVisa, type Korttitiedot, type PelinNostot as Nostot } from "@/lib/suositukset/jatko";
import type { JatkoPeli } from "@/lib/suositukset/pelienJatko";
import type { KaistaEhdokas } from "@/lib/suositukset/pelikaistat";
import PelinNostot from "./PelinNostot";

const KOKOELMIA = 7;
export function KokoelmatLinkkeina() {
  const suositut = KOKOELMA_KORTIT.filter((k) => k.avoin !== false).sort((a, b) => a.suosio - b.suosio).slice(0, KOKOELMIA);
  return <Muualla otsikko="Kokoelmat" linkit={[...suositut.map(({ nimi, href }) => ({ nimi, href })), { nimi: "Kaikki kokoelmat", href: "/kokoelmat" }]} />;
}

type Props = { peli: JatkoPeli; /** Kaupunkivisa, jonka pelin oma nappi jo tarjoaa (Kelikamera): muut saman kunnan visat ensin, sama visa ei toistu. */ kaupunkivisa?: string | null };

/** Päivän visan osio on yksi kortti rivin levyisenä. */
const [RIVI] = laskeRivit([{ maara: 1, otsikko: "Päivän visa", ryhma: 0, laskuriton: true }]);
const kortti = (v: Korttitiedot) => ({ id: v.id, href: v.href, kortti: <Visakortti key={v.id} v={v} rivi={RIVI} /> });
const peliksi = ({ laji, pelattu, promo }: KaistaEhdokas) => ("promo" in promo ? [{ laji, pelattu, promo: promo.promo }] : []);

function kunnanVisatEnsin({ kokeile, banneri, ...e }: Nostot, polku: string): Nostot {
  const kunta = KAUPUNGIT.find((k) => polku === `/visa/${k.quizSlug}`)?.id, oma = (v: KokeiltavaVisa) => !!kunta && !!v.paikkakunnat?.includes(kunta);
  const muut = kokeile.filter((v) => v.visaPolku !== polku);
  return { ...e, kokeile: [...muut.filter(oma), ...muut.filter((v) => !oma(v))], banneri: banneri && { ...banneri, visat: banneri.visat.filter((v) => v.href !== polku) } };
}

async function Ehdotukset({ peli, kaupunkivisa }: Props) {
  const { iso } = helsinginPaiva();
  const haettu = await haeNostot(peli, iso), e = kaupunkivisa ? kunnanVisatEnsin(haettu, kaupunkivisa) : haettu;
  return (
    <PelinNostot
      peli={peli} banneri={e.banneri} taytto={e.taytto} aihepelit={e.aihepelit.flatMap(peliksi)} paivanPelit={e.paivanPelit.flatMap(peliksi)}
      kokeile={e.kokeile.map(({ paikkakunnat: _, ...v }) => v)}
      paivanVisa={e.paivanVisa && kortti(e.paivanVisa)} suositut={e.suositut.map(kortti)} rivi={RIVI}
    >
      <KokoelmatLinkkeina />
    </PelinNostot>
  );
}

export default function PelinJalkeen(p: Props) {
  return <Suspense fallback={null}><Ehdotukset {...p} /></Suspense>;
}
