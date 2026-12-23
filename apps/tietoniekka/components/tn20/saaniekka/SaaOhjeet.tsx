// SÄÄNIEKKA — Näin pelaat kolmena korttina (auki) ja lähteet suljettuna. Ohjeet vain hubissa (Heikki 23.12.2026), lähteet myös
// tulossivun alareunassa.
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import { VIHJE_HINTA } from "@/lib/saaniekka/saa";

export default function SaaOhjeet() {
  return (
    <>
      <NainPelaat
        kohdat={[
          { merkki: "6", otsikko: "Kuusi karttaa", teksti: "Valitse joka kartalta asema, jolla oli kysytty sään ääriarvo. Uusi kierros joka päivä klo 5.30 ja 18.30." },
          { merkki: "100", otsikko: "Pisteet lukemasta", teksti: "Paras asema tuo 100 pistettä ja heikoin 0. Mitä lähempänä kärkeä lukema oli, sitä enemmän pisteitä." },
          { merkki: `−${VIHJE_HINTA}`, otsikko: "Vihje", teksti: `Vihje näyttää kolme parasta asemaa ja maksaa ${VIHJE_HINTA} pistettä.` },
        ]}
      />
      <SaaLahteet />
    </>
  );
}

export function SaaLahteet() {
  return (
    <div className="pk-ohjeet">
      <details className="pk-ohje">
        <summary>Havaintolähteet <span aria-hidden="true">+</span></summary>
        <div className="pk-ohje-sisalto">
          Havainnot: <a href="https://www.ilmatieteenlaitos.fi/avoin-data" rel="noopener">Ilmatieteen laitos</a>, avoin data,{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/deed.fi" rel="noopener">CC BY 4.0</a>. Tietoniekka on poiminut havainnoista
          pelin asemat ja päivän ääripäät, rajannut näkyvyyden 20 kilometriin ja lyhentänyt asemien nimiä. Päivä on vuorokausi klo 0–24.
          Yksittäiset lukemat ovat tarkistamattomia. Karttapohja: Natural Earth.
        </div>
      </details>
    </div>
  );
}
