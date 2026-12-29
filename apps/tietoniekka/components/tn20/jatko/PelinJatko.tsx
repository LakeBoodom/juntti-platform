// PELIN JATKO (Heikki 29.12.2026): ehdotukset pelin jälkeen kokoelmasivun asettelulla ja sen omilla osilla (runko3), ei uusia
// kortteja. Visat ovat kuvakortteja omissa osioissaan (viiva ja otsikko) ja pelit leveitä promoja omilla kaistoillaan; osiot ja
// kaistat vuorottelevat. Ensimmäinen toteutus Sääniekka (saaniekka/SaaEhdotukset.tsx). Mitä näytetään, tulee kutsujalta.
import "@/components/tn20/runko3/runko3.css";
import "@/components/tn20/runko3/runko3-tietokone.css";
import "./jatko.css";
import { Fragment } from "react";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { LeveaPromo } from "@/components/tn20/runko3/Kaista";
import { Muualla, Sisaltoosio } from "@/components/tn20/runko3/Osat";
import { PelattuTila } from "@/components/tn20/runko3/Pelattu";
import type { Osio3 } from "@/lib/kokoelmat/runko3/data";
import type { Promo } from "@/lib/kokoelmat/runko3/promot";
import { laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";

export type JatkoOsio = Pick<Osio3, "slug" | "otsikko" | "visat">;
/** Kerrostalokyttääjällä on oma leveä banneri kuten kokoelmasivun kaistalla, muut ovat yhteisiä pelipromoja. */
export type JatkoPromo = { banneri: Promo } | { promo: PelipromoData };
/** Osio tai vierekkäiset lyhyet osiot (tietokoneella samalla rivillä, puhelimessa allekkain) tai promokaista. */
export type JatkoLohko = { osiot: JatkoOsio[] } | JatkoPromo;

export default function PelinJatko({ lohkot, linkit, mitta, iso }: { lohkot: JatkoLohko[]; linkit?: { otsikko: string; linkit: { nimi: string; href: string }[] }; /** Mittauksen lähde: <mitta>:<lohko>. */ mitta: string; iso: string }) {
  const sisalto = lohkot.filter((l) => !("osiot" in l) || l.osiot.some((o) => o.visat.length));
  const osiot = sisalto.flatMap((l, ryhma) => ("osiot" in l ? l.osiot.filter((o) => o.visat.length).map((osio) => ({ osio, ryhma })) : []));
  const rivit = laskeRivit(osiot.map(({ osio, ryhma }) => ({ maara: osio.visat.length, otsikko: osio.otsikko, ryhma, laskuriton: osio.visat.length === 1 })));
  return (
    <div className="kr3 pj" data-tn-entry={`${mitta}:ehdotukset`}>
      <PelattuTila>
        <div className="kr3-osiot">
          {sisalto.map((l, n) => {
            if ("osiot" in l) return (
              <Fragment key={n}>
                {osiot.map(({ osio, ryhma }, i) => ryhma === n && <Sisaltoosio key={osio.slug} osio={{ ...osio, chip: osio.otsikko }} rivi={rivit[i]} entry={`${mitta}:${osio.slug}`} />)}
              </Fragment>
            );
            const avain = "banneri" in l ? l.banneri.avain : l.promo.avain, entry = `${mitta}:${avain}`;
            return (
              <div key={n} className="kr3-kaista" data-muoto="levea">
                {"banneri" in l
                  ? <LeveaPromo promo={l.banneri} elavat={{ saaniekka: null, kelikamera: null }} iso={iso} entry={entry} />
                  : <Pelipromo promo={l.promo} entry={entry} />}
              </div>
            );
          })}
        </div>
        {linkit && <Muualla {...linkit} />}
      </PelattuTila>
    </div>
  );
}
