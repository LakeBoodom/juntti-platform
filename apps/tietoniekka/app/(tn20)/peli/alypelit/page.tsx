// ÄLYPELIT 1.0 /peli/alypelit (Heikki 18.12.2026, paketti Alypelit-1.0, proto 1.4 hyväksytty esikuvaksi).
// Yksi vaihtuva päivän nosto ja muut päivän pelit suoraan pelattavaa tehtävää ("Muut päivän pelit"). Päivän
// sisältö näkyy jo kuvassa; suora napautus avaa juuri sen tehtävän (?pv= pitää version samana keskiyön yli). Oma aihe ja
// taso ovat erillisiä painikkeita. Älypassi, pelattujen siirto loppuun ja päivän vaihtuminen: AlypelitHub (selain).
// Tummanvioletti ilme vain Älypeleissä (alypelit.css). Sivuston ylänavigaatio ja murupolku (lib/nav.ts PELIMUOTOHUBIT).
// Julkaisu lib/alypelit/pelit.ts alypelitNakyvissa: tuotannossa 404 ja noindex 19.12.2026 klo 00.00 asti (Suomen aika).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Crumbs from "@/components/tn20/Crumbs";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import NainPelaat from "@/components/tn20/ohjeet/NainPelaat";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import AlypelitHub, { type HubKortti } from "@/components/tn20/alypelit/AlypelitHub";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import AlyTeaser from "@/components/tn20/alypelit/AlyTeaser";
import { helsinginPaiva } from "@/lib/aika";
import { alypelitNyt, alyPeli, ALYPELIT_SIVU, alyHref, alypelitNakyvissa, kahvisudokuNakyvissa, kerrostaloNakyvissa, sanaetsivaNakyvissa, SOKKELO_TASOT } from "@/lib/alypelit/pelit";
import { paivanNosto, paivanTehtava, vapaatTunnisteet, type Tehtava } from "@/lib/alypelit/paiva";
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { sudokuPromo } from "@/lib/promo/data";
import { KERROSTALO_TASOT } from "@/lib/alypelit/kerrostalo/peli";
import { nostoTeksti } from "@/lib/alypelit/nosto";
import { sanaetsivaPromo } from "@/lib/promo/data";
import { SANAETSIVA } from "@/lib/alypelit/sanaetsiva/asetukset";
import { jakoMeta } from "@/lib/jakoMeta";
import "./alypelit.css";

/* Päivä vaihtuu Suomen keskiyöllä: sivu uusitaan 5 minuutin välein (selain päivittää lisäksi itse, AlypelitHub). */
export const revalidate = 300;

const OTSIKKO = "Älypelit – Päivän pulmat ja päättelypelit";
const KUVAUS = "Uudet älypelit joka päivä: rakenna aikajana, etsi virhe, löydä yhteys, päättele istumajärjestys ja kulje sanasokkelon läpi.";

export const metadata: Metadata = {
  title: `${OTSIKKO} | Tietoniekka`,
  description: KUVAUS,
  alternates: { canonical: ALYPELIT_SIVU },
  robots: alypelitNakyvissa() ? undefined : { index: false, follow: false },
  ...jakoMeta({ title: "Älypelit", description: KUVAUS, url: ALYPELIT_SIVU, kuva: "/og/sivu/alypelit" }),
};

const VIIKONPAIVA = ["su", "ma", "ti", "ke", "to", "pe", "la"];

export default async function AlypelitSivu() {
  if (!alypelitNakyvissa()) notFound();
  const iso = helsinginPaiva().iso;
  const nostoPeli = paivanNosto(iso);
  const tehtavat = (await Promise.all(alypelitNyt(iso).map((p) => paivanTehtava(p.id, iso)))).filter((t): t is Tehtava => !!t);
  const [, kk, pv] = iso.split("-").map(Number);
  const paivaTeksti = `${VIIKONPAIVA[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kk}.`;
  const kortti = (t: Tehtava, paa: boolean): HubKortti => {
    const p = alyPeli(t.peli);
    const n = nostoTeksti(t);
    const l = paa ? "nosto" : "hubi";
    return {
      peli: t.peli, nimi: p.nimi, vari: p.vari, merkki: n.merkki, otsikko: n.otsikko, kysymys: n.kysymys, cta: p.cta,
      href: alyHref(t.peli, { pv: iso, l }),
      teaser: <AlyTeaser t={t} sizes={paa ? "(min-width: 820px) 520px, 100vw" : "(min-width: 1000px) 340px, (min-width: 700px) 50vw, 100vw"} />,
      vaihda: t.peli === "rakenna-rivi" || t.peli === "etsi-virhe"
        ? { href: `${alyHref(t.peli, { l })}#aihe`, teksti: "Vaihda aihetta" }
        : t.peli === "sanasokkelo" || t.peli === "kerrostalokyttaaja" || t.peli === "sanaetsiva" || t.peli === "kahvisudoku" ? null : { href: alyHref(t.peli, { k: `${iso}-${t.peli}`, ohita: t.tunniste, l }), teksti: "Toinen tehtävä", vapaat: vapaatTunnisteet(t.peli, iso), nykyinen: t.tunniste },
      tasot: t.peli === "sanasokkelo" ? SOKKELO_TASOT.map((x) => ({ ...x, href: alyHref("sanasokkelo", { taso: x.id, pv: iso, l }) }))
        : t.peli === "kerrostalokyttaaja" ? KERROSTALO_TASOT.map((x) => ({ ...x, href: alyHref(t.peli, { taso: x.id, pv: iso, l }) })) : undefined,
      promo: t.peli === "sanaetsiva" && !paa ? {
        uusi: <Pelipromo promo={sanaetsivaPromo(l)} />, kesken: <Pelipromo promo={sanaetsivaPromo(l)} tila="kesken" />, tehty: <Pelipromo promo={sanaetsivaPromo(l)} tila="tehty" />,
      } : t.peli === "kahvisudoku" && !paa ? {
        uusi: <Pelipromo promo={sudokuPromo(l)} />,
        kesken: <Pelipromo promo={sudokuPromo(l)} tila="kesken" />,
        tehty: <Pelipromo promo={{ ...sudokuPromo(l), href: alyHref("kahvisudoku", { uusi: "1", l }) }} tila="tehty" />,
      } : undefined,
    };
  };
  const nosto = tehtavat.find((t) => t.peli === nostoPeli) ?? tehtavat[0];
  const muut = tehtavat.filter((t) => t !== nosto).map((t) => kortti(t, false));
  return (
    <PeliKehys iho="tumma" className="aly">
      <Crumbs items={[{ label: "Älypelit" }]} />
      <main className="aly-sivu">
        <AlypelitHub paiva={iso} paivaTeksti={paivaTeksti} nosto={kortti(nosto, true)} kortit={muut} />
        <div className="aly-ala">
          <NainPelaat
            kohdat={[
              { merkki: { kuvake: "kello" }, otsikko: "Päivän pulmat", teksti: "Joka päivä uusi tehtävä jokaiseen peliin. Sama tehtävä kaikille Suomen ajassa." },
              { merkki: { kuvake: "passi" }, otsikko: "Kerää Älypassi", teksti: "Jokaisesta loppuun pelatusta pelistä saat merkinnän. Myös oma aihe lasketaan." },
              { merkki: { kuvake: "reitti" }, otsikko: "Valitse oma aihe", teksti: "Vaihda aihetta tai tasoa, kun haluat lisää pelattavaa." },
            ]}
          />
          <HubOhjeet
            kohdat={[{
              otsikko: "Lähteet ja rajaukset",
              sisalto: (
                <ul>
                  <li><b>Rakenna rivi ja Etsi virhe.</b> Samat aineistot kuin Järjestä-peleissä: presidentit virkaanastumisen, pääministerit ensimmäisen kauden ja henkilöt syntymävuoden mukaan. Samana vuonna alkaneet eivät ole samalla rivillä.</li>
                  <li><b>Löydä yhteys ja Kuka kuuluu joukkoon?</b> Toimitetut tehtävät, joissa jokaisella kohteella on yksi oikea ryhmä.</li>
                  <li><b>Kuka istuu missä?</b> Jokaisella pulmalla on täsmälleen yksi ratkaisu. Kaikki tieto on vihjeissä.</li>
                  {kerrostaloNakyvissa(iso) && <li><b>Kerrostalokyttääjä.</b> Jokaisella korttelilla on täsmälleen yksi ratkaisu. Näkyvyys kulkee vain suoraan riviä ja saraketta pitkin.</li>}
                  {kahvisudokuNakyvissa(iso) && <li><b>{KAHVISUDOKU.nimi}.</b> Jokaisella sudokulla on täsmälleen yksi ratkaisu, ja se löytyy päättelemällä ilman arvaamista.</li>}
                  {sanaetsivaNakyvissa(iso) && <li><b>{SANAETSIVA.nimi}.</b> Sanat: Kotimaisten kielten keskus, Nykysuomen sanalista.</li>}
                  <li><b>Sanasokkelo.</b> Pelin sanasto tunnistaa vakiintuneet yhdyssanat. Kaikki sanaston mukaiset reitit hyväksytään.</li>
                </ul>
              ),
            }]}
          />
        </div>
      </main>
    </PeliKehys>
  );
}
