// TIETOPELIT-HUBI /peli/tietopelit (pelimuotojen vaihe 4, 31.12.2026): perhehubi yhteisellä pohjalla (components/tn20/hubi/Hubipohja.tsx).
// Kärjessä ajankohtainen aihe usealla pelimuodolla (lib/ajankohtaista.ts), sitten viisi pelimuotoa ja päivän tietopulmat.
// Pelimuodot ja aiheet: lib/tietopelit/. Sivu tulee välimuistista, tietopulmien tila luetaan selaimessa.
import type { Metadata } from "next";
import AikamatkaNosto from "@/components/tn20/aikamatka/AikamatkaNosto";
import { KorttiMittaus } from "@/components/tn20/alypelit/AlypelitHub";
import Crumbs from "@/components/tn20/Crumbs";
import HubinKokoelma from "@/components/tn20/hubi/HubinKokoelma";
import { HubiHero, HubiLinkki, HubiOsio, MuutPelit } from "@/components/tn20/hubi/Hubipohja";
import Muotokortti from "@/components/tn20/hubi/Muotokortti";
import Muotolaatta from "@/components/tn20/hubi/Muotolaatta";
import TietopelitHub from "@/components/tn20/hubi/TietopelitHub";
import HubOhjeet from "@/components/tn20/korttirivi/HubOhjeet";
import PaivanPromo from "@/components/tn20/promo/PaivanPromo";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { helsinginPaiva } from "@/lib/aika";
import { paivaIndeksi } from "@/lib/alypelit/paiva";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import { jakoMeta } from "@/lib/jakoMeta";
import { kokoelmaKortti } from "@/lib/kokoelmat/rekisteri";
import { PERHEEN_PELIT } from "@/lib/peliperheet";
import { alypeliPromo } from "@/lib/promo/alypelit";
import { bannerinPaiva, type BannerinParametrit } from "@/lib/promo/kokoelmabannerit";
import { haeTietopelit } from "@/lib/tietopelit/hubi";
import { TIETOPELIT_SIVU } from "@/lib/tietopelit/muodot";

export const revalidate = 300;

const KUVAUS = "Kumpi?, Yhdistä, Järjestä, Tupla tai kuitti ja Kaksi totta, yksi tarua. Valitse aihe ja pelaa heti, tai ratkaise päivän tietopulmat.";

export const metadata: Metadata = {
  title: "Tietopelit – Kumpi?, Yhdistä ja Järjestä | Tietoniekka",
  description: KUVAUS,
  alternates: { canonical: TIETOPELIT_SIVU },
  ...jakoMeta({ title: "Tietopelit", description: KUVAUS, url: TIETOPELIT_SIVU, kuva: "/og/sivu/tietopelit" }),
};

const TIETOPULMAT = PERHEEN_PELIT.filter((p) => p.perhe === "tietopelit" && p.paivan).map((p) => p.peli as AlyPeli);
const MUUT = "paivan-tietopulmat";
const VIIKONPAIVA = ["Su", "Ma", "Ti", "Ke", "To", "Pe", "La"];

/** Kokoelmabannerin ?kokoelma ja ?pvm luetaan vain esikatselussa; tuotannossa sivu pysyy välimuistissa. */
const ESIKATSELU = process.env.VERCEL_ENV !== "production";
type Props = { searchParams: Promise<BannerinParametrit> };

export default async function TietopelitSivu({ searchParams }: Props) {
  const parametrit = ESIKATSELU ? await searchParams : undefined;
  const { iso } = helsinginPaiva();
  const [{ karki, muodot, peleja }, pulmat] = await Promise.all([haeTietopelit(iso), Promise.all(TIETOPULMAT.map(async (peli) => ({ peli, promo: await alypeliPromo(peli, iso, "hubi") })))]);
  const auki = pulmat.flatMap(({ peli, promo }) => (promo ? [{ peli, promo }] : []));
  /* Päivän tietopulma vaihtuu joka päivä ja on herossa, muut omassa osiossaan: peli on sivulla kerran. */
  const nosto = auki.length ? auki[paivaIndeksi(iso) % auki.length] : undefined;
  const [, kk, pv] = iso.split("-").map(Number);
  const ohita = parametrit?.pvm ? (await haeTietopelit(bannerinPaiva(parametrit))).karki?.kokoelma : karki?.kokoelma;
  return (
    <main id="main" className="hb">
      <Crumbs items={[{ label: "Tietopelit" }]} />
      <HubiHero
        nimi="Tietopelit" koukku="Valitse, yhdistä, järjestä ja tuplaa: tietoa voi pelata monella tavalla"
        teksti="Kumpi?, Yhdistä, Järjestä, Tupla tai kuitti ja Kaksi totta, yksi tarua. Valitse aihe jääkiekosta Euroviisuihin tai ratkaise päivän tietopulmat."
        laajuus={`${muodot.length + auki.length} pelimuotoa · ${peleja + auki.length} peliä`}
        laatat={muodot.map((m) => <Muotolaatta key={m.muoto.avain} muoto={m.muoto.avain} />)}
        paivan={nosto && <TietopelitHub paiva={iso} paivaTeksti={`${VIIKONPAIVA[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${pv}.${kk}.`} nosto={{ peli: nosto.peli, nimi: nosto.promo.nimi, kehote: nosto.promo.kehote, kuva: nosto.promo.kuva }} pelit={auki.map((x) => x.peli)} muut={MUUT} />}
      />
      <div className="hb-sivu">
        {karki && (
          <HubiOsio id="ajankohtaista" otsikko={karki.otsikko} merkki={karki.nyt ? "Pinnalla nyt" : "Uusimmat"} entry="tietopelit:karki">
            <div className="hb-selaus" data-kolme="">{karki.pelit.map(({ muoto, promo }) => <Pelipromo key={muoto} promo={promo} />)}</div>
            <HubiLinkki href={kokoelmaKortti(karki.kokoelma)?.href ?? "/kokoelmat"}>Koko {kokoelmaKortti(karki.kokoelma)?.nimi} -kokoelma</HubiLinkki>
          </HubiOsio>
        )}
        <HubiOsio id="pelimuodot" otsikko="Pelimuodot" entry="tietopelit:pelimuodot">
          <div className="hb-muodot">{muodot.map((m) => <Muotokortti key={m.muoto.avain} osio={m} />)}</div>
        </HubiOsio>
        {auki.length > 1 && (
          <HubiOsio id={MUUT} otsikko="Muut päivän tietopulmat" merkki="Uusi joka päivä" entry="tietopelit:tietopulmat">
            <KorttiMittaus className="hb-selaus hb-kaksi">{auki.filter((x) => x !== nosto).map(({ peli, promo }) => <PaivanPromo key={peli} promo={promo} />)}</KorttiMittaus>
          </HubiOsio>
        )}
        <HubinKokoelma hubi="tietopelit" entry="tietopelit" ohita={ohita} parametrit={parametrit} />
        <MuutPelit oma="tietopelit" entry="tietopelit:muut-pelit" />
        <div className="hb-promopaikka"><AikamatkaNosto entry="tietopelit:promo:aikamatka" /></div>
        <HubOhjeet
          className="hb-ohjeet"
          kohdat={[{
            otsikko: "Lähteet ja rajaukset",
            sisalto: (
              <ul>
                <li><b>Etsi virhe.</b> Samat aineistot kuin Järjestä-peleissä. Vuodet ja luvut tulevat Tietoniekan tarkistetusta tietokannasta.</li>
                <li><b>Löydä yhteys ja Kuka kuuluu joukkoon?</b> Toimitetut tehtävät, joissa jokaisella kohteella on yksi oikea ryhmä.</li>
              </ul>
            ),
          }]}
        />
      </div>
    </main>
  );
}
