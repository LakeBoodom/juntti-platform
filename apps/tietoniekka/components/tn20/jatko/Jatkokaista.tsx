// Pelin ehdotusten pelikaista: leveä promo samana kuin kokoelmasivun kaistalla (palvelimella piirretty, selain valitsee).
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { LeveaPromo } from "@/components/tn20/runko3/Kaista";
import type { Promo } from "@/lib/kokoelmat/runko3/promot";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";

/** Kerrostalokyttääjällä ja Tuplalla on oma leveä banneri kuten kokoelmasivun kaistalla, muut ovat yhteisiä pelipromoja. */
export type JatkoPromo = { banneri: Promo } | { promo: PelipromoData };

export default function Jatkokaista({ promo, iso, entry }: { promo: JatkoPromo; iso: string; entry: string }) {
  return (
    <div className="kr3-kaista" data-muoto="levea">
      {"banneri" in promo
        ? <LeveaPromo promo={promo.banneri} elavat={{ saaniekka: null, kelikamera: null }} iso={iso} entry={entry} />
        : <Pelipromo promo={promo.promo} entry={entry} />}
    </div>
  );
}
