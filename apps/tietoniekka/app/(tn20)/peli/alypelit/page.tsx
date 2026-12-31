// ÄLYPELIT-HUBI /peli/alypelit (pelimuotojen vaihe 3, 31.12.2026): ensimmäinen perhehubi yhteisellä pohjalla (components/tn20/hubi/
// Hubipohja.tsx). Päivän älypeli vaihtuu joka päivä viiden pelin kesken, muut neljä ovat listassa. Sivu tulee välimuistista ja
// tilat (kesken, tehty, passi, putki) luetaan selaimessa. Pelisivujen violetti ilme (alypelit.css) ei koske hubia.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Crumbs from "@/components/tn20/Crumbs";
import AlypelitHub, { AlypelitPaluu, KorttiMittaus } from "@/components/tn20/alypelit/AlypelitHub";
import Laatat from "@/components/tn20/alypelit/Laatat";
import { HubiHero, HubiOsio, HubiSuositukset, HubiTupla, MuutPelit } from "@/components/tn20/hubi/Hubipohja";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import PaivanPromo from "@/components/tn20/promo/PaivanPromo";
import { helsinginPaiva } from "@/lib/aika";
import { ALYPELIT_SIVU, alyHref, alypelitNakyvissa, alypelitNyt } from "@/lib/alypelit/pelit";
import { hubinPelit, paivanNosto, paivanTehtava } from "@/lib/alypelit/paiva";
import { KAHVISUDOKU } from "@/lib/alypelit/kahvisudoku/asetukset";
import { SANAETSIVA } from "@/lib/alypelit/sanaetsiva/asetukset";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import { jakoMeta } from "@/lib/jakoMeta";
import type { Suosituskortti } from "@/lib/kokoelmat/runko3/data";
import { alypeliPromo } from "@/lib/promo/alypelit";
import { riviPromo } from "@/lib/promo/data";
import { UUSI_KEHOTE } from "@/lib/promo/tekstit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { teema, TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
import "./alypelit.css";

/* Päivä vaihtuu Suomen keskiyöllä: sivu uusitaan 5 minuutin välein (selain päivittää lisäksi itse, AlypelitHub). */
export const revalidate = 300;

const OTSIKKO = "Älypelit – Päivän pulmat ja päättelypelit";
const KUVAUS = "Uudet älypelit joka päivä: ratkaise sana-arvoitus ja sudoku, rakenna kortteli, kulje sanasokkelon läpi ja päättele istumajärjestys.";

export const metadata: Metadata = {
  title: `${OTSIKKO} | Tietoniekka`,
  description: KUVAUS,
  alternates: { canonical: ALYPELIT_SIVU },
  robots: alypelitNakyvissa() ? undefined : { index: false, follow: false },
  ...jakoMeta({ title: "Älypelit", description: KUVAUS, url: ALYPELIT_SIVU, kuva: "/og/sivu/alypelit" }),
};

const VIIKONPAIVA = ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"];
const LUKUSANA = ["", "Yksi pulma", "Kaksi pulmaa", "Kolme pulmaa", "Neljä pulmaa", "Viisi pulmaa"];
/** Heron teksti ja laatat tässä järjestyksessä. Peli, joka ei ole vielä auki, jää pois molemmista. */
const HERON_PELIT: [AlyPeli, string][] = [
  ["sanaetsiva", "sana-arvoitus"], ["kahvisudoku", "sudoku"], ["kerrostalokyttaaja", "Kerrostalokyttääjä"], ["sanasokkelo", "Sanasokkelo"], ["leffailta", "Kuka istuu missä?"],
];
const MUUT = "muut-pulmat";

const SUOSITUKSET: Suosituskortti[] = [
  { avain: "kumpi", merkki: "Tietopelit", vari: "#e8a320", nimi: "Kumpi?", href: "/kumpi", kuva: "/20/kumpi/studio-800.webp" },
  { avain: "kelikamera", merkki: "Karttapelit", vari: "#e8a320", nimi: "Kelikamera", href: "/peli/kelikamera", kuva: "/20/kelikamera/kortti.webp" },
];

/** Neljä päivän tietopulmaa siirtyy Tietopelit-hubiin vaiheessa 4; siihen asti niiden koti on täällä. */
async function tietopulmat(iso: string): Promise<Pelipromo[]> {
  const pelit = new Set(alypelitNyt(iso).map((p) => p.id));
  const rivi = async (): Promise<Pelipromo | null> => {
    const t = await paivanTehtava("rakenna-rivi", iso).catch(() => null);
    const p = t && riviPromo(t, "");
    return p && t.peli === "rakenna-rivi" ? {
      ...p, href: alyHref("rakenna-rivi", { l: "hubi" }),
      paivan: { peli: "rakenna-rivi", uusi: { kehote: UUSI_KEHOTE["rakenna-rivi"], href: alyHref("rakenna-rivi", { aihe: t.aihe.avain, l: "hubi" }) } },
    } : null;
  };
  const muut = (["loyda-yhteys", "etsi-virhe", "joukko"] as const).filter((p) => pelit.has(p)).map((p) => alypeliPromo(p, iso, "hubi"));
  return (await Promise.all([rivi(), ...muut])).filter((p): p is Pelipromo => !!p);
}

export default async function AlypelitSivu() {
  if (!alypelitNakyvissa()) notFound();
  const iso = helsinginPaiva().iso;
  const pelit = hubinPelit(iso);
  const nostoPeli = paivanNosto(iso);
  const [promot, pulmat] = await Promise.all([Promise.all(pelit.map(async (p) => ({ peli: p, promo: await alypeliPromo(p, iso, "hubi") }))), tietopulmat(iso)]);
  const auki = promot.flatMap(({ peli, promo }) => (promo ? [{ peli, promo }] : []));
  const nosto = auki.find((x) => x.peli === nostoPeli) ?? auki[0];
  if (!nosto) notFound();
  const [, kk, pv] = iso.split("-").map(Number);
  const hero = HERON_PELIT.filter(([p]) => pelit.includes(p));
  const nimet = hero.map(([, nimi]) => nimi);
  const tupla = teema("suomen-kaupungit");
  return (
    <main className="aly hb">
      <Crumbs items={[{ label: "Älypelit" }]} />
      <HubiHero
        nimi="Älypelit" koukku="Päivän pulmat, joihin ei tarvita tietoa vaan päättelyä"
        teksti={`${LUKUSANA[nimet.length]} joka päivä: ${nimet.slice(0, -1).join(", ")} ja ${nimet[nimet.length - 1]}`.replace(/([^?])$/, "$1.")}
        laatat={<Laatat pelit={hero.map(([p]) => p)} />}
        paivan={<AlypelitHub paiva={iso} paivaTeksti={`${VIIKONPAIVA[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kk}.`} nosto={{ peli: nosto.peli, nimi: nosto.promo.nimi, kehote: nosto.promo.kehote, kuva: nosto.promo.kuva }} muut={MUUT} />}
      />
      <div className="hb-sivu">
        <AlypelitPaluu paiva={iso} pelit={pelit} />
        <HubiOsio id={MUUT} otsikko="Muut päivän pulmat">
          <KorttiMittaus className="hb-lista">{auki.filter((x) => x !== nosto).map(({ peli, promo }) => <PaivanPromo key={peli} promo={promo} />)}</KorttiMittaus>
        </HubiOsio>
        {pulmat.length > 0 && (
          <HubiOsio id="tietopulmat" otsikko="Päivän tietopulmat">
            <KorttiMittaus className="hb-selaus">{pulmat.map((p) => <PaivanPromo key={p.avain} promo={p} />)}</KorttiMittaus>
          </HubiOsio>
        )}
        <HubOhjeet
          className="hb-ohjeet"
          kohdat={[{
            otsikko: "Näin pelaat",
            sisalto: (
              <ul>
                <li><b>Päivän pulmat.</b> Joka päivä uusi tehtävä jokaiseen peliin. Sama tehtävä kaikille Suomen ajassa.</li>
                <li><b>Kerää Älypassi.</b> Jokaisesta loppuun pelatusta pelistä saat merkinnän.</li>
                <li><b>Pidä putki käynnissä.</b> Yksikin loppuun pelattu älypeli päivässä riittää.</li>
              </ul>
            ),
          }, {
            otsikko: "Lähteet ja rajaukset",
            sisalto: (
              <ul>
                <li><b>Kuka istuu missä?</b> Jokaisella pulmalla on täsmälleen yksi ratkaisu. Kaikki tieto on vihjeissä.</li>
                {pelit.includes("kerrostalokyttaaja") && <li><b>Kerrostalokyttääjä.</b> Jokaisella korttelilla on täsmälleen yksi ratkaisu. Näkyvyys kulkee vain suoraan riviä ja saraketta pitkin.</li>}
                {pelit.includes("kahvisudoku") && <li><b>{KAHVISUDOKU.nimi}.</b> Jokaisella sudokulla on täsmälleen yksi ratkaisu, ja se löytyy päättelemällä ilman arvaamista.</li>}
                {pelit.includes("sanaetsiva") && <li><b>{SANAETSIVA.nimi}.</b> Sanat: Kotimaisten kielten keskus, Nykysuomen sanalista.</li>}
                <li><b>Sanasokkelo.</b> Pelin sanasto tunnistaa vakiintuneet yhdyssanat. Kaikki sanaston mukaiset reitit hyväksytään.</li>
                <li><b>Rakenna rivi ja Etsi virhe.</b> Samat aineistot kuin Järjestä-peleissä: presidentit virkaanastumisen, pääministerit ensimmäisen kauden ja henkilöt syntymävuoden mukaan. Samana vuonna alkaneet eivät ole samalla rivillä.</li>
                <li><b>Löydä yhteys ja Kuka kuuluu joukkoon?</b> Toimitetut tehtävät, joissa jokaisella kohteella on yksi oikea ryhmä.</li>
              </ul>
            ),
          }]}
        />
      </div>
      <HubiSuositukset kortit={SUOSITUKSET} entry="alypelit:suosittelevat" />
      {tupla && <HubiTupla aihe={tupla.nimi} href={`${TUPLA_SIVU}/${tupla.slug}`} entry="alypelit:promo:tupla" />}
      <div className="hb-sivu"><MuutPelit oma="alypelit" entry="alypelit:muut-pelit" /></div>
    </main>
  );
}
