// Sääniekan ehdotusten pelikaista: leveä promo samana kuin kokoelmasivun kaistalla (palvelimella piirretty, selain valitsee).
import type { SaaKorttiData } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { LeveaPromo } from "@/components/tn20/runko3/Kaista";
import type { Promo } from "@/lib/kokoelmat/runko3/promot";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";

/** Kerrostalokyttääjällä, Sääniekalla ja Tuplalla on oma leveä banneri kuten kokoelmasivun kaistalla, muut ovat yhteisiä pelipromoja. */
export type JatkoPromo = { banneri: Promo; saaniekka?: SaaKorttiData } | { promo: PelipromoData };

export default function SaaKaista({ promo, iso, entry, avain }: { promo: JatkoPromo; iso: string; entry: string; /** Mittauksen kohde. */ avain: string }) {
  return (
    <div className="kr3-kaista" data-muoto="levea" data-jatko={avain}>
      {"banneri" in promo
        ? <LeveaPromo promo={promo.banneri} elavat={{ saaniekka: promo.saaniekka ?? null, kelikamera: null }} iso={iso} entry={entry} />
        : <Pelipromo promo={promo.promo} entry={entry} />}
    </div>
  );
}
