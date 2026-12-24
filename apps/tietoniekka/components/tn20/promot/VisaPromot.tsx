// VISASIVUN PELIT (Heikki 24.12.2026): aiheeseen sopivan pelin iso banneri ja muut kolme peliä pieninä kortteina. Sama osuus
// visan aloituksen alla, tulosnäkymän suositusten alla ja henkilösivulla. Pelin valinta: lib/visa2/promo.ts.
import "@/app/(tn20)/kokoelma/luonto/luonto2.css";
import "@/components/tn20/visa2/visa2.css";
import "./visa-promot.css";
import Linkkikortti from "@/components/tn20/visa2/Linkkikortti";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import { AIKAMATKA_POLKU } from "@/lib/aikamatka";
import { alyHref } from "@/lib/alypelit/pelit";
import { SN_NIMI, SN_SIVU } from "@/lib/saaniekka/nimet";
import type { Visa2 } from "@/lib/visa2/pilotti";
import { PROMOPELIT, type PromoPeli } from "@/lib/visa2/promo";
import TuoreBanneri from "./TuoreBanneri";

const KORTIT: Record<PromoPeli, Visa2["linkki"]> = {
  aikamatka: { tunnus: "Valitse vuosi", nimi: "Aikamatka", href: AIKAMATKA_POLKU, kuva: "/20/aikamatka/hero-900.webp", cta: "Pelaa" },
  kelikamera: { tunnus: "Tunnista paikka", nimi: "Keli\u00ADkamera", href: "/peli/kelikamera", kuva: "/20/kelikamera/kortti.webp", cta: "Pelaa" },
  saaniekka: { tunnus: "Päivän sää", nimi: SN_NIMI, href: SN_SIVU, kuva: "/20/saaniekka/hero-800.webp", cta: "Pelaa" },
  kerrostalokyttaaja: { tunnus: "Päivän pulma", nimi: "Kerrostalo\u00ADkyttääjä", href: alyHref("kerrostalokyttaaja"), kuva: "/20/kerrostalo/mikko-kurkkii-800.webp", cta: "Pelaa" },
};

export default function VisaPromot({ peli, lahde }: { peli: PromoPeli; lahde: "visasivu" | "henkilosivu" }) {
  return (
    <div className="ln-sivu vs2 tn-vp">
      <div className="ln-kehys">
        <section className="ln-osio" aria-labelledby="tn-vp-h">
          <h2 id="tn-vp-h" className="ln-h2">Muut pelit</h2>
          {peli === "aikamatka" ? <AikamatkaNosto entry={`${lahde}:aikamatka`} /> : <TuoreBanneri peli={peli} lahde={lahde} />}
          <div className="tn-vp-kortit">
            {PROMOPELIT.filter((p) => p !== peli).map((p) => <Linkkikortti key={p} {...KORTIT[p]} entry={`${lahde}:${p}-kortti`} />)}
          </div>
        </section>
      </div>
    </div>
  );
}
