"use client";
// RAKENNA RIVI (02-PELIT): kaksi kohdetta järjestyksessä arvoineen. Yksi uusi kohde kerrallaan; pelaaja napauttaa kohtaa
// ennen ensimmäistä, kahden välissä tai viimeisen jälkeen. Arvo paljastuu ja kohde sijoittuu aina oikeaan kohtaan.
// Neljä lisäystä, enintään 4 oikein. Lukitus estää kaksoisnapautukset; näkymää ei siirretä vastauksen ohi.
import { useRef, useState } from "react";
import type { Tehtava } from "@/lib/alypelit/paiva";
import type { RiviKohde } from "@/lib/alypelit/tyypit";
import { oikeaKohta, RIVI_LISAYKSIA } from "@/lib/alypelit/jako";
import { riviKysymys } from "@/lib/alypelit/nosto";
import { KohdeNimi, Muotokuva, Palaute, RatkaisuRivi, Tila, type LautaProps } from "./yhteiset";

type T = Extract<Tehtava, { peli: "rakenna-rivi" }>;

const luku = (k: RiviKohde) => k.teksti;

export default function RakennaRivi({ t, onAloitus, onValmis }: LautaProps<T>) {
  const [askel, setAskel] = useState(0);
  const [pisteet, setPisteet] = useState(0);
  const [rivi, setRivi] = useState<RiviKohde[]>(() => t.kohteet.slice(0, 2).sort((a, b) => a.arvo - b.arvo));
  const [viimeisin, setViimeisin] = useState<{ ok: boolean; k: RiviKohde } | null>(null);
  const lukko = useRef(false);
  const uusi = t.kohteet[askel + 2];
  const vuosi = t.aihe.tyyppi === "vuosi";

  function sijoita(i: number) {
    if (lukko.current || viimeisin) return;
    lukko.current = true;
    if (askel === 0) onAloitus();
    const oikea = oikeaKohta(rivi, uusi);
    const ok = i === oikea;
    if (ok) setPisteet((p) => p + 1);
    const r = rivi.slice();
    r.splice(oikea, 0, uusi);
    setRivi(r);
    setViimeisin({ ok, k: uusi });
  }

  function jatka() {
    const seuraava = askel + 1;
    if (seuraava === RIVI_LISAYKSIA) {
      onValmis({ pisteet, max: RIVI_LISAYKSIA, ratkaisut: <RatkaisuRivi kohteet={t.kohteet} /> });
      return;
    }
    setAskel(seuraava);
    setViimeisin(null);
    lukko.current = false;
  }

  const paikka = (i: number) => {
    const teksti = i === 0
      ? vuosi ? `＋ Ennen vuotta ${luku(rivi[0])}` : `＋ Pienempi kuin ${luku(rivi[0])}`
      : i === rivi.length
        ? vuosi ? `＋ Vuoden ${luku(rivi[rivi.length - 1])} jälkeen` : `＋ Suurempi kuin ${luku(rivi[rivi.length - 1])}`
        : "＋ Tähän väliin";
    return (
      <button key={`p${i}`} type="button" className="aly-paikka" onClick={() => sijoita(i)}>
        {teksti}
      </button>
    );
  };

  return (
    <div>
      <Tila vasen={`${askel + 1}/${RIVI_LISAYKSIA}`} oikea={`${pisteet} oikein`} />
      {viimeisin ? (
        <Palaute ok={viimeisin.ok}>
          {viimeisin.k.nimi} · {viimeisin.k.teksti}. {viimeisin.ok ? "" : "Oikea paikka on korostettu."}
        </Palaute>
      ) : (
        <>
          <h1 className="aly-kysymys">{riviKysymys(t.aihe.riviKysymys, uusi.nimi)}</h1>
          <div className="aly-uusi">
            <Muotokuva k={uusi} />
            <div>
              <b>{uusi.nimi}</b>
              {uusi.tarkenne && <small>{uusi.tarkenne}</small>}
            </div>
          </div>
        </>
      )}
      <div aria-label={`${t.aihe.mitta}, pienimmästä suurimpaan`}>
        {!viimeisin && paikka(0)}
        {rivi.map((k, i) => (
          <div key={k.id}>
            <div className={`aly-rivi${viimeisin && k === viimeisin.k ? (viimeisin.ok ? " on-oikein" : " on-valittu") : ""}`}>
              <Muotokuva k={k} />
              <KohdeNimi k={k} />
              <span className="aly-arvo">{k.teksti}</span>
            </div>
            {!viimeisin && paikka(i + 1)}
          </div>
        ))}
      </div>
      {viimeisin && (
        <button type="button" className="aly-cta ei-nuolta" onClick={jatka} autoFocus>
          {askel + 1 === RIVI_LISAYKSIA ? "Katso tulos" : "Jatka"}
        </button>
      )}
    </div>
  );
}
