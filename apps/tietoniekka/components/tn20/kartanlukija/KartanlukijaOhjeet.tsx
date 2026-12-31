// KARTANLUKIJA: Näin pelaat kolmena korttina pelinäkymän alla, pisteet ja lähteet suljettuina osioina.
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";

const CC = <a href="https://creativecommons.org/licenses/by/4.0/deed.fi" rel="noopener license">CC BY 4.0</a>;

export default function KartanlukijaOhjeet() {
  return (
    <div className="ka-ohjeet">
      <NainPelaat
        kohdat={[
          { merkki: "km", otsikko: "Lue tienviitta", teksti: "Kilometrit ovat ajomatka Mikon luota kyltin kaupunkiin. Mikko on aina jonkin paikkakunnan keskustassa." },
          { merkki: { kuvake: "tahtain" }, otsikko: "Merkitse paikka", teksti: "Napauta kartalta nimeä tai kohtaa. Merkkiä voi siirtää, kunnes lukitset sen. Arvauksia on yksi." },
          { merkki: "1000", otsikko: "Säästä pisteitä", teksti: "Vihjeet maksavat pisteitä. Oikeasta paikasta saat kaikki jäljellä olevat, väärästä sitä enemmän, mitä lähempänä olet." },
        ]}
      />
      <HubOhjeet
        kohdat={[
          { otsikko: "Pisteet etäisyyden mukaan", sisalto: "Oikea paikka tuo kaikki jäljellä olevat pisteet. Kun merkki on 25 kilometrin päässä, saat niistä 85 %, 50 kilometrin päässä 70 %, 100 kilometrin päässä 45 % ja 200 kilometrin päässä 15 %. Yli 300 kilometrin päästä ei saa pisteitä. Etäisyys mitataan linnuntietä." },
          { otsikko: "Kartta ja ajomatkat", sisalto: (
            <>
              Ajomatkat ovat laskennallisia ja pyöristettyjä autoreittejä keskustojen välillä. Reitit: <a href="https://project-osrm.org" rel="noopener">OSRM</a> ja{" "}
              <a href="https://overturemaps.org" rel="noopener">Overture Maps</a>, © <a href="https://www.openstreetmap.org/copyright" rel="noopener">OpenStreetMapin tekijät</a>.
              Paikannimet ja sijainnit: <a href="https://www.geonames.org/" rel="noopener">GeoNames</a>, {CC}, muokattu. Karttapohja: Natural Earth. Maakunnat: Tilastokeskus 2026, {CC}.
            </>
          ) },
        ]}
      />
    </div>
  );
}
