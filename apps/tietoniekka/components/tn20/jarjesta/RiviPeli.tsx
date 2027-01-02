"use client";
// JÄRJESTÄ — pelinäkymä (Heikki 31.12.2026): peli on nimeltään Järjestä, mekaniikka entisestä Rakenna rivistä. Rivissä on
// valmiina kaksi korttia arvoineen; pelaaja sijoittaa uudet yksi kerrallaan ennen ensimmäistä, väliin tai viimeisen jälkeen. Arvo
// paljastuu heti ja kortti asettuu oikeaan kohtaan. Sama näkymä pakoille, henkilöpakoille, jaetuille riveille ja henkilösivun
// omalle pakalle (/oma). Peli alkaa heti ilman aloitusnäkymää; ohjeet ovat luettelosivulla.
import "@/app/(tn20)/peli/alypelit/alypelit.css";
import { katko } from "@/lib/tavuta";
import { useRef, useState, type ReactNode } from "react";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Pelipalkki, { type PeliKoti } from "@/components/tn20/pelikehys/Pelipalkki";
import JaaPainike from "@/components/tn20/jako/JaaPainike";
import { KaveriRivi, KaveriVertailu } from "@/components/tn20/kaveri/Kaveri";
import HaasteJatko, { type HaasteJatkoTiedot } from "@/components/tn20/henkilohaaste/HaasteJatko";
import Tulosrunko, { Tulosluku, Uudelleen, type Toiminto } from "@/components/tn20/jatko/Tulosrunko";
import { KohdeNimi, Muotokuva, Palaute, Tila } from "@/components/tn20/alypelit/pelit/yhteiset";
import { useNaytaTulos } from "@/lib/naytaTulos";
import type { RiviKohde } from "@/lib/alypelit/tyypit";
import { jarjestaKaveri } from "@/lib/kaveri";
import { haeUusiRivi } from "@/lib/jarjesta/kierros";
import { lyhytRivi } from "@/lib/jarjesta/lyhytRivi";
import { ALOITUS, oikeatKohdat, type RiviPeli as Tiedot } from "@/lib/jarjesta/rivipeli";
import { tulosjakoteksti, vastahaasteteksti } from "@/lib/korttinimi";
import { kirjaaRiviennatys } from "@/lib/jarjesta/ennatys";
import { kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import { kirjaaAloitus } from "@/lib/pelimittaus";
import { kirjaaHaaste } from "@/lib/korttiKokeilu";
import { useAlkuvastaus } from "@/lib/seuraavapeli/alkuvastaus";
import { tallennaPeli } from "@/lib/henkilohaaste/edistyminen";
import { pelinKoti } from "@/lib/peliperheet";

type Props = {
  tiedot: Tiedot;
  /** Palvelimen arpoma tai jaettu rivi esitysjärjestyksessä: kaksi ensimmäistä ovat aloitusrivi. */
  alku: RiviKohde[];
  /** Pakka, josta "Uusi rivi" arvotaan. null = kiinteä rivi (/oma): "Yritä uudelleen". */
  slug: string | null;
  /** Henkilö, jonka sivulta rivi aloitettiin: linkki tuloksen alla. */
  takaisin?: PeliKoti | null;
  /** Kaverin tulos samalla rivillä (?tulos=oikein-lisäyksiä). */
  kaverinTulos?: { n: number; kaikki: number } | null;
  haaste?: HaasteJatkoTiedot | null;
  /** Tilastopäivä ratkaisujen alle. */
  alaviite?: string | null;
  /** Tuloksen kortissa annettu ensimmäinen paikka: peli alkaa sen paljastuksesta. */
  alkuPaikka?: number | null;
  /** Seuraava peli auki palvelimelta (jatko/SeuraavaPeli). */
  seuraava: ReactNode;
  /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen). */
  jatko: ReactNode;
};

/** Pidempi rivi avataan napista, jotta seuraava peli näkyy heti. */
const RIVEJA = 7;
const aloitusrivi = (k: RiviKohde[]) => k.slice(0, ALOITUS).sort((a, b) => a.arvo - b.arvo);

export default function RiviPeli({ tiedot, alku, slug, takaisin = null, kaverinTulos = null, haaste = null, alaviite, alkuPaikka = null, seuraava, jatko }: Props) {
  const [kortit, setKortit] = useState(alku);
  const [rivi, setRivi] = useState(() => aloitusrivi(alku));
  const [askel, setAskel] = useState(0);
  const [oikein, setOikein] = useState(0);
  const [viimeisin, setViimeisin] = useState<{ ok: boolean; k: RiviKohde } | null>(null);
  /** Väärään paikkaan sijoitetut: tuloksen rivissä ✓ tai ✗. */
  const [vaarat, setVaarat] = useState<string[]>([]);
  const [valmis, setValmis] = useState(false);
  const [haku, setHaku] = useState<"" | "kesken" | "virhe">("");
  const [kaveri, setKaveri] = useState(() => (kaverinTulos ? jarjestaKaveri(kaverinTulos, "Rakenna sama rivi") : null));
  const lukko = useRef(false);
  const ylos = useRef<HTMLDivElement>(null);
  const lisayksia = kortit.length - ALOITUS;
  const uusi = kortit[askel + ALOITUS];
  const { pelimuoto, avain } = tiedot.kirjaus;

  useAlkuvastaus(alkuPaikka, (i) => sijoita(i));
  useNaytaTulos(() => { setRivi([...kortit].sort((a, b) => a.arvo - b.arvo)); setVaarat([kortit[kortit.length - 1].id]); setOikein(lisayksia - 1); setValmis(true); });

  function sijoita(i: number) {
    if (lukko.current || viimeisin) return;
    lukko.current = true;
    if (askel === 0) kirjaaAloitus(pelimuoto, avain);
    const [ensin, viimeinen] = oikeatKohdat(rivi, uusi);
    const ok = i >= ensin && i <= viimeinen;
    if (ok) setOikein((n) => n + 1);
    else setVaarat((v) => [...v, uusi.id]);
    const r = rivi.slice();
    r.splice(ok ? i : ensin, 0, uusi);
    setRivi(r);
    setViimeisin({ ok, k: uusi });
  }

  function jatka() {
    if (askel + 1 < lisayksia) {
      setAskel(askel + 1);
      setViimeisin(null);
      lukko.current = false;
      return;
    }
    void kirjaaPelimuotoPeli({ pelimuoto, avain, oikein, yhteensa: lisayksia });
    if (slug) kirjaaRiviennatys(slug, oikein, lisayksia);
    if (haaste && tallennaPeli(haaste.slug, "jarjesta", oikein, lisayksia)) kirjaaHaaste("jarjesta", haaste.slug);
    setValmis(true);
    requestAnimationFrame(() => { ylos.current?.focus(); window.scrollTo(0, 0); });
  }

  function aloita(k: RiviKohde[]) {
    setKortit(k);
    setRivi(aloitusrivi(k));
    setAskel(0);
    setOikein(0);
    setVaarat([]);
    setViimeisin(null);
    setValmis(false);
    lukko.current = false;
    window.scrollTo(0, 0);
  }

  async function uusiRivi() {
    if (!slug) return aloita(kortit);
    setHaku("kesken");
    try {
      const k = await haeUusiRivi(slug, kortit.map((x) => x.id));
      if (k.length <= ALOITUS) return setHaku("virhe");
      setHaku("");
      setKaveri(null);
      aloita(k);
    } catch {
      setHaku("virhe");
    }
  }

  /* Jako: sama rivi linkkinä. Tulosvaihe piirretään vain selaimessa. */
  const jako = () => {
    const u = new URL(location.href);
    for (const x of ["tulos", "h", "kohteet", "henkilot", "rivi", "aloita", "autostart"]) u.searchParams.delete(x);
    u.searchParams.set("r", lyhytRivi(kortit.map((k) => k.id)) ?? "");
    const luku = `${oikein}/${lisayksia}`;
    return {
      nimi: tiedot.nimi, url: u.toString(), tulosUrl: `${u}&tulos=${oikein}-${lisayksia}`,
      tuloslause: kaveri ? vastahaasteteksti(luku, kaveri.lyhyt) : tulosjakoteksti(tiedot.nimi, `sain ${luku} oikeille paikoille`),
    };
  };

  const rivilista = (
    <>
      <ol className="tr-rivit">
        {rivi.map((k) => {
          const annettu = kortit.indexOf(k) < ALOITUS, ok = !vaarat.includes(k.id);
          return <li key={k.id}><span>{katko(k.nimi)}</span><b>{k.teksti}</b><i data-ok={ok || undefined}>{annettu ? null : <><span aria-hidden="true">{ok ? "✓" : "✗"}</span><span className="tr-sr">{ok ? "oikein" : "väärin"}</span></>}</i></li>;
        })}
      </ol>
      {alaviite && <small>{alaviite}</small>}
    </>
  );

  const paikka = (i: number) => (
    <button key={`p${i}`} type="button" className="aly-paikka" onClick={() => sijoita(i)}>
      ＋ {i === 0 ? tiedot.ennen.replace("{a}", rivi[0].teksti) : i === rivi.length ? tiedot.jalkeen.replace("{a}", rivi[i - 1].teksti) : "Tähän väliin"}
    </button>
  );

  return (
    <PeliKehys iho="tumma" className="aly aly-pk">
      <Pelipalkki peli="Järjestä" muunnelma={tiedot.nimi} koti={pelinKoti("jarjesta")} pelissa={!valmis} paluuNuoli tunnusAina />
      <main id="main" className={valmis ? undefined : "aly-peli"} style={{ ["--c" as string]: "#c79bff" }}>
        <div ref={ylos} tabIndex={-1} style={{ outline: "none" }} />
        {valmis ? (
          <Tulosrunko
            savy="jarjesta"
            otsikko={`${oikein}/${lisayksia} oikeaa paikkaa`}
            seuraava={seuraava}
            napit={<><Uudelleen teksti={haku === "kesken" ? "Arvotaan…" : slug ? "Uusi rivi" : "Yritä uudelleen"} onClick={uusiRivi} odottaa={haku === "kesken"} /><JaaPainike laji="peli" jako={jako()} /></>}
            linkit={takaisin ? [{ teksti: `Takaisin: ${takaisin.nimi}`, href: takaisin.href } satisfies Toiminto] : []}
            lisaa={haaste && <HaasteJatko {...haaste} pelattu="jarjesta" />}
          >
            {kaveri && <KaveriVertailu taso="h2" oma={{ luku: `${oikein}/${lisayksia}`, lyhyt: `${oikein}/${lisayksia}`, arvo: oikein }} kaveri={kaveri} />}
            {!kaveri && <Tulosluku n={oikein} kaikki={lisayksia}>oikeaa<br />paikkaa</Tulosluku>}
            {haku === "virhe" && <p role="alert">Uuden rivin arvonta ei onnistunut. Yritä hetken päästä uudelleen.</p>}
            {rivi.length > RIVEJA ? <details className="tr-avaa"><summary>Katso ratkaisut</summary>{rivilista}</details> : rivilista}
          </Tulosrunko>
        ) : (
          <div className="aly-lauta">
            {kaveri && askel === 0 && !viimeisin && <KaveriRivi kaveri={kaveri} />}
            <Tila vasen={`${askel + 1}/${lisayksia}`} oikea={`${oikein} oikein`} />
            {viimeisin ? (
              <Palaute ok={viimeisin.ok}>{viimeisin.k.nimi} · {viimeisin.k.teksti}. {viimeisin.ok ? "" : "Oikea paikka on korostettu."}</Palaute>
            ) : (
              <>
                <h1 className="aly-kysymys">{tiedot.kysymys.replace("{n}", uusi.nimi)}</h1>
                <div className="aly-uusi">
                  <Muotokuva k={uusi} />
                  <div>
                    <b>{uusi.nimi}</b>
                    {uusi.tarkenne && <small>{uusi.tarkenne}</small>}
                  </div>
                </div>
              </>
            )}
            <div role="group" aria-label={tiedot.lause}>
              {!viimeisin && paikka(0)}
              {rivi.map((k, i) => (
                <div key={k.id}>
                  <div className={`aly-rivi${k === viimeisin?.k ? (viimeisin.ok ? " on-oikein" : " on-valittu") : ""}`}>
                    <Muotokuva k={k} />
                    <KohdeNimi k={k} />
                    <span className="aly-arvo">{k.teksti}</span>
                  </div>
                  {!viimeisin && paikka(i + 1)}
                </div>
              ))}
            </div>
            {viimeisin && (
              <button type="button" className="aly-cta ei-nuolta" onClick={jatka} autoFocus>{askel + 1 === lisayksia ? "Katso tulos" : "Jatka"}</button>
            )}
          </div>
        )}
      </main>
      {valmis && jatko}
    </PeliKehys>
  );
}

/** Rivi ei auennut (kanta ei vastaa tai linkki on vanhentunut). */
export function EiRivia({ koti }: { koti: PeliKoti }) {
  return (
    <PeliKehys iho="tumma" className="aly aly-pk">
      <Pelipalkki peli="Järjestä" koti={pelinKoti("jarjesta")} />
      <main id="main" className="aly-peli">
        <h1 className="aly-kysymys">Tätä riviä ei löytynyt</h1>
        <a className="aly-cta" href={koti.href}>{koti.nimi}</a>
      </main>
    </PeliKehys>
  );
}
