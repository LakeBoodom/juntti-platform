// SÄÄNIEKAN EHDOTUKSET (Heikki 29.12.2026), samat tulossivulla ja hubissa: säävisat (kaksi isoa, loput nauhoina), Aikamatka,
// Päivän visa, Kerrostalokyttääjä ja kuvavisa Suomen eläimistä. Jokainen on koko sisältöalueen levyinen, ei kahta palstaa.
// Eilen Suomessa ei ole ehdotuksena, koska siellä ei ole pelattavaa.
import "@/app/(tn20)/kokoelma/luonto/luonto2.css";
import "@/components/tn20/visa2/visa2.css";
import "./ehdotukset.css";
import KuvaPeli from "@/components/tn20/luonto2/KuvaPeli";
import { LuontoJatko } from "@/components/tn20/luonto2/KorttiVisa";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import Kokoelmat from "@/components/tn20/visa2/Kokoelmat";
import PaivanVisaHeti from "@/components/tn20/visa2/PaivanVisaHeti";
import { helsinginPaiva } from "@/lib/aika";
import { sopivat, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import { kuvaKierros } from "@/lib/luonto2/data";
import { paivaNumero } from "@/lib/luonto2/kausi";
import { omaPromo } from "@/lib/promo/data";
import { haePaivanVisaHeti, vuoroVisat, type VuoroVisa } from "@/lib/visa2/data";
import Saavisat from "./Saavisat";

/** Säävisat ja kortin avauskysymys. Nauhan kuva: public/20/rivi/saa-<slug>.webp (scripts/rivikuvat.py). */
const SAAVISAT: VuoroVisa[] = [
  { slug: "hurjimmat-myrskyt-suomessa", nro: 3, alku: "Kuinka monta metriä sekunnissa" },
  { slug: "maailman-kylmimmat-kolkat", nro: 5, alku: "Missä kunnassa on mitattu Suomen pakkasennätys" },
  { slug: "saa-ja-ilmakeha-taivaan-pikkuprintti", nro: 3, alku: "Laske sekunnit salamasta" },
  { slug: "maailman-kuumimmat-kolkat", nro: 2, alku: "Kuinka monta lämpöastetta" },
  { slug: "maailman-sateisimmat-kolkat", nro: 4, alku: "Mitä norjalaiskaupunkia" },
];

/** Sivuston oma promo samoilla teksteillä ja kuvilla kuin kokoelmasivuilla. */
const promo = async (avain: PromoAvain, iso: string) => {
  const [p] = sopivat({ promot: [avain], pelit: { otsikko: "" } });
  return p ? omaPromo(p, { saaniekka: null, kelikamera: null }, iso).catch(() => null) : null;
};

export default async function SaaEhdotukset({ mitta }: { mitta: "saaniekka-tulos" | "saaniekka-hubi" }) {
  const { iso } = helsinginPaiva(), siemen = `vs2-elaimet-${iso}`;
  const [visat, aikamatka, paivan, kerrostalo, [elain]] = await Promise.all([
    vuoroVisat(SAAVISAT, paivaNumero(iso), true).catch(() => []),
    promo("aikamatka", iso),
    haePaivanVisaHeti().catch(() => null),
    promo("kerrostalokyttaaja", iso),
    kuvaKierros("elaimet", siemen, 1).catch(() => []),
  ]);
  return (
    <div className="ln-sivu vs2 se" data-hubi={mitta === "saaniekka-hubi" || undefined} data-tn-entry={`${mitta}:ehdotukset`}>
      <LuontoJatko kortit={visat}>
        <div className="ln-kehys">
          {visat.length > 0 && (
            <section className="ln-osio" aria-labelledby="se-saavisat">
              <h2 id="se-saavisat" className="ln-h2">Säävisat</h2>
              <div className="ln-ruudukko"><Saavisat visat={visat} mitta={mitta} /></div>
            </section>
          )}
          <section className="ln-osio" aria-labelledby="se-muut">
            <h2 id="se-muut" className="ln-h2">Tänään Tietoniekassa</h2>
            <div className="ln-ruudukko">
              {aikamatka && <div className="ln-paikka"><Pelipromo promo={aikamatka} entry={`${mitta}:aikamatka`} /></div>}
              {paivan && <div className="ln-paikka"><PaivanVisaHeti kortti={paivan} mitta={mitta} /></div>}
              {kerrostalo && <div className="ln-paikka"><Pelipromo promo={kerrostalo} entry={`${mitta}:alypelit`} /></div>}
              {elain && (
                <div className="ln-paikka" data-tn-entry={`${mitta}:kuvapeli`}>
                  <KuvaPeli laji="elaimet" siemen={siemen} eka={elain} muoto="tunnista" nimi="Suomen eläimet kuvista" maara={10} avain="se-kuvapeli" kuvavisaHref="/kuvavisa/elaimet?alue=suomi" lahde={mitta} />
                </div>
              )}
            </div>
          </section>
          {mitta === "saaniekka-tulos" && <Kokoelmat mitta={mitta} />}
        </div>
      </LuontoJatko>
    </div>
  );
}
