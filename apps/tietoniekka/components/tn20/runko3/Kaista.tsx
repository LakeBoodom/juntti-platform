// KOKOELMARUNKO 3 — promokaista (tietokone ≥ 768 px, Heikki 25.12.2026): koko leveyden kaista osioiden välissä. Kaistalla
// on yksi leveä promo tai kaksi pelipromoa (components/tn20/promo), ei koskaan yhtä kapeaa. Puhelimessa samat promot ovat mainospaikoissa
// (Mainospaikka.tsx). Kortit ja koot: /kirjasto, HYVAKSYTYT_ESITYSTAVAT.md.
import KerrostaloBanneri from "@/components/tn20/alypelit/kerrostalo/KerrostaloBanneri";
import SaaniekkaKortti from "@/components/tn20/etusivu5/SaaniekkaKortti";
import Promorivi from "@/components/tn20/promo/Promorivi";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import type { Kaista as KaistaData, Promo } from "@/lib/kokoelmat/runko3/promot";
import type { Pelipromo } from "@/lib/promo/tyypit";
import TuplaLevea from "./TuplaLevea";
import TuplaPromo from "./TuplaPromo";

type Elavat = Runko3Data["elavat"];

/** Leveä promo: etusivun bannerit ja Tuplan leveä muoto. Tupla on 768–1023 px:n näytöllä CD:n Kapea A. */
export function LeveaPromo({ promo, elavat: { saaniekka }, iso, entry }: { promo: Promo; elavat: Elavat; iso: string; entry: string }) {
  return (
    <div className="kr3-levea" data-koko="levea" data-tn-entry={entry} data-promo={promo.avain}>
      {promo.avain === "saaniekka" && saaniekka && <SaaniekkaKortti {...saaniekka} entry={entry} />}
      {promo.avain === "kerrostalokyttaaja" && <KerrostaloBanneri paiva={iso} entry={entry} />}
      {promo.avain === "tupla" && <><TuplaLevea aihe={promo.lause} href={promo.href} /><TuplaPromo aihe={promo.lause} href={promo.href} muoto="kapea" /></>}
    </div>
  );
}

export default function Kaista({ kaista, elavat, iso, lahde }: { kaista: KaistaData<Pelipromo>; elavat: Elavat; iso: string; /** Promon lähde: kokoelma:<slug>:promo:<tunnus>. */ lahde: (avain: string) => string }) {
  return (
    <div className="kr3-kaista" data-muoto={kaista.muoto}>
      {kaista.muoto === "levea"
        ? <LeveaPromo promo={kaista.promo} elavat={elavat} iso={iso} entry={lahde(kaista.promo.avain)} />
        : <Promorivi promot={kaista.promot} entry={lahde} />}
    </div>
  );
}
