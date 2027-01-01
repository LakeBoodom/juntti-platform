"use client";
// JÄRJESTÄ — pelinäkymä (Heikki 31.12.2026): peli on nimeltään Järjestä, mekaniikka entisestä Rakenna rivistä. Rivissä on
// valmiina kaksi korttia arvoineen; pelaaja sijoittaa uudet yksi kerrallaan ennen ensimmäistä, väliin tai viimeisen jälkeen. Arvo
// paljastuu heti ja kortti asettuu oikeaan kohtaan. Sama näkymä pakoille, henkilöpakoille, jaetuille riveille ja henkilösivun
// omalle pakalle (/oma). Peli alkaa heti ilman aloitusnäkymää; ohjeet ovat luettelosivulla.
import "@/app/(tn20)/peli/alypelit/alypelit.css";
import { useRef, useState, type ReactNode } from "react";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Pelipalkki, { type PeliKoti } from "@/components/tn20/pelikehys/Pelipalkki";
import JaaPainike from "@/components/tn20/jako/JaaPainike";
import { KaveriRivi, KaveriVertailu } from "@/components/tn20/kaveri/Kaveri";
import HaasteJatko, { type HaasteJatkoTiedot } from "@/components/tn20/henkilohaaste/HaasteJatko";
import MuutAiheet, { type AiheLinkki } from "@/components/tn20/luettelo/MuutAiheet";
import { KohdeNimi, Muotokuva, Palaute, RatkaisuRivi, Tila } from "@/components/tn20/alypelit/pelit/yhteiset";
import { useNaytaTulos } from "@/lib/naytaTulos";
import type { RiviKohde } from "@/lib/alypelit/tyypit";
import { jarjestaKaveri } from "@/lib/kaveri";
import { haeUusiRivi } from "@/lib/jarjesta/kierros";
import { lyhytRivi } from "@/lib/jarjesta/lyhytRivi";
import { ALOITUS, JARJESTA_HREF, oikeatKohdat, type RiviPeli as Tiedot } from "@/lib/jarjesta/rivipeli";
import { tulosjakoteksti, vastahaasteteksti } from "@/lib/korttinimi";
import { kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import { kirjaaAloitus } from "@/lib/pelimittaus";
import { kirjaaHaaste } from "@/lib/korttiKokeilu";
import { TIETOPELIT_LINKKI, TIETOPELIT_SIVU } from "@/lib/tietopelit/osoite";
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
  /** Pelaa toinen aihe (lib/tietopelit/toinenAihe). Tyhjä = henkilösivun oma rivi, jolla ei ole aihetta. */
  aiheet?: AiheLinkki[];
  /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen). */
  jatko: ReactNode;
};

const aloitusrivi = (k: RiviKohde[]) => k.slice(0, ALOITUS).sort((a, b) => a.arvo - b.arvo);

export default function RiviPeli({ tiedot, alku, slug, takaisin = null, kaverinTulos = null, haaste = null, alaviite, aiheet = [], jatko }: Props) {
  const [kortit, setKortit] = useState(alku);
  const [rivi, setRivi] = useState(() => aloitusrivi(alku));
  const [askel, setAskel] = useState(0);
  const [oikein, setOikein] = useState(0);
  const [viimeisin, setViimeisin] = useState<{ ok: boolean; k: RiviKohde } | null>(null);
  const [valmis, setValmis] = useState(false);
  const [haku, setHaku] = useState<"" | "kesken" | "virhe">("");
  const [kaveri, setKaveri] = useState(() => (kaverinTulos ? jarjestaKaveri(kaverinTulos, "Rakenna sama rivi") : null));
  const lukko = useRef(false);
  const ylos = useRef<HTMLDivElement>(null);
  const lisayksia = kortit.length - ALOITUS;
  const uusi = kortit[askel + ALOITUS];
  const { pelimuoto, avain } = tiedot.kirjaus;

  useNaytaTulos(() => { setOikein(lisayksia - 1); setValmis(true); });

  function sijoita(i: number) {
    if (lukko.current || viimeisin) return;
    lukko.current = true;
    if (askel === 0) kirjaaAloitus(pelimuoto, avain);
    const [ensin, viimeinen] = oikeatKohdat(rivi, uusi);
    const ok = i >= ensin && i <= viimeinen;
    if (ok) setOikein((n) => n + 1);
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
    if (haaste && tallennaPeli(haaste.slug, "jarjesta", oikein, lisayksia)) kirjaaHaaste("jarjesta", haaste.slug);
    setValmis(true);
    requestAnimationFrame(() => { ylos.current?.focus(); window.scrollTo(0, 0); });
  }

  function aloita(k: RiviKohde[]) {
    setKortit(k);
    setRivi(aloitusrivi(k));
    setAskel(0);
    setOikein(0);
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

  const paikka = (i: number) => (
    <button key={`p${i}`} type="button" className="aly-paikka" onClick={() => sijoita(i)}>
      ＋ {i === 0 ? tiedot.ennen.replace("{a}", rivi[0].teksti) : i === rivi.length ? tiedot.jalkeen.replace("{a}", rivi[i - 1].teksti) : "Tähän väliin"}
    </button>
  );

  return (
    <PeliKehys iho="tumma" className="aly aly-pk">
      <Pelipalkki peli="Järjestä" muunnelma={tiedot.nimi} koti={pelinKoti("jarjesta")} pelissa={!valmis} paluuNuoli tunnusAina />
      <main id="main" className="aly-peli" style={{ ["--c" as string]: "#c79bff" }}>
        <div ref={ylos} tabIndex={-1} style={{ outline: "none" }} />
        {valmis ? (
          <section className="aly-tulos" aria-labelledby="jr-tulos-h">
            <p className="aly-merkki">Järjestä · {tiedot.nimi}</p>
            <h1 id="jr-tulos-h">{oikein === lisayksia ? "Täydet pisteet" : oikein ? "Hyvin pelattu" : "Kierros päättyi"}</h1>
            <p className="aly-pisteet">{oikein} / {lisayksia}</p>
            <p className="aly-selite">oikeaa paikkaa</p>
            {haaste && <HaasteJatko {...haaste} pelattu="jarjesta" />}
            {kaveri && <KaveriVertailu taso="h2" oma={{ luku: `${oikein}/${lisayksia}`, lyhyt: `${oikein}/${lisayksia}`, arvo: oikein }} kaveri={kaveri} />}
            <details open={oikein < lisayksia}>
              <summary>Katso ratkaisut</summary>
              <RatkaisuRivi kohteet={kortit} />
              {alaviite && <p className="aly-selite">{alaviite}</p>}
            </details>
            <button type="button" className="aly-cta" onClick={uusiRivi} disabled={haku === "kesken"}>{haku === "kesken" ? "Arvotaan…" : slug ? "Uusi rivi" : "Yritä uudelleen"}</button>
            {haku === "virhe" && <p className="aly-status" role="alert">Uuden rivin arvonta ei onnistunut. Yritä hetken päästä uudelleen.</p>}
            {aiheet.length > 0 && <MuutAiheet muoto="jarjesta" aiheet={aiheet} kaikki={JARJESTA_HREF} />}
            <div className="aly-linkit">
              {aiheet.length === 0 && <a className="aly-linkki" href={JARJESTA_HREF}>Vaihda aihetta</a>}
              <a className="aly-linkki" href={TIETOPELIT_SIVU}>{TIETOPELIT_LINKKI}</a>
              {takaisin && <a className="aly-linkki" href={takaisin.href}>Takaisin: {takaisin.nimi}</a>}
              <JaaPainike laji="peli" jako={jako()} />
            </div>
          </section>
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
