"use client";
// ETSI VIRHE (02-PELIT): kolme tehtävää, viisi nimeä tai tapahtumaa, yksi valinta ja yksi piste tehtävää kohti.
// Vastauksen jälkeen oikea järjestys, vuodet, oma valinta ja oikea kohta. Vastausohje listan alle.
import { useRef, useState } from "react";
import type { Tehtava } from "@/lib/alypelit/paiva";
import type { RiviKohde } from "@/lib/alypelit/tyypit";
import { virheenKohde, VIRHE_TEHTAVIA } from "@/lib/alypelit/jako";
import { KohdeNimi, Muotokuva, Palaute, Tila, useAlku, type LautaProps } from "./yhteiset";

type T = Extract<Tehtava, { peli: "etsi-virhe" }>;

const SANA: Record<string, string> = { nimi: "nimeä", tapahtuma: "tapahtumaa", kappale: "esitystä", elokuva: "elokuvaa", kaupunki: "paikkakuntaa", sarja: "ohjelmaa" };

export default function EtsiVirhe({ t, onAloitus, onValmis, alku }: LautaProps<T>) {
  const [askel, setAskel] = useState(0);
  const [pisteet, setPisteet] = useState(0);
  const [valinta, setValinta] = useState<RiviKohde | null>(null);
  const [valinnat, setValinnat] = useState<(RiviKohde | null)[]>([]);
  const lukko = useRef(false);
  const rivi = t.rivit[askel];
  const virhe = virheenKohde(rivi);
  const v = t.aihe.virhe!;

  function valitse(k: RiviKohde) {
    if (lukko.current) return;
    lukko.current = true;
    if (askel === 0) onAloitus();
    if (k === virhe) setPisteet((p) => p + 1);
    setValinta(k);
    setValinnat((a) => [...a, k]);
  }

  useAlku(alku, (i) => { if (rivi[i]) valitse(rivi[i]); });

  function jatka() {
    if (askel + 1 === VIRHE_TEHTAVIA) {
      onValmis({
        pisteet, max: VIRHE_TEHTAVIA,
        ratkaisut: (
          <div>
            {t.rivit.map((r, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <b>{i + 1}/3 · Virhe: {virheenKohde(r).nimi}{valinnat[i] && valinnat[i] !== virheenKohde(r) ? ` (valitsit ${valinnat[i]!.nimi})` : ""}</b>
                {r.slice().sort((a, b) => a.arvo - b.arvo).map((k) => (
                  <div key={k.id} className={`aly-rivi${k === virheenKohde(r) ? " on-oikein" : ""}`}>
                    <KohdeNimi k={k} /><span className="aly-arvo">{k.teksti}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ),
      });
      return;
    }
    setAskel(askel + 1);
    setValinta(null);
    lukko.current = false;
  }

  const ok = valinta === virhe;
  const jarjestetty = rivi.slice().sort((a, b) => a.arvo - b.arvo);
  const oikeaKohta = jarjestetty.indexOf(virhe) + 1;

  return (
    <div>
      <Tila vasen={`${askel + 1}/${VIRHE_TEHTAVIA}`} oikea={`${pisteet} oikein`} />
      {valinta ? (
        <Palaute ok={ok}>
          {virhe.nimi} · {virhe.teksti}. Oikea paikka on {oikeaKohta}.
        </Palaute>
      ) : (
        <>
          <h1 className="aly-kysymys">{v.kysymys}</h1>
          <p className="aly-ohje">{v.ohje}</p>
        </>
      )}
      <div>
        {(valinta ? jarjestetty : rivi).map((k, i) =>
          valinta ? (
            <div key={k.id} className={`aly-rivi${k === virhe ? " on-oikein" : k === valinta ? " on-vaarin" : ""}`}>
              <span className="aly-nro" aria-hidden="true">{i + 1}</span>
              <Muotokuva k={k} />
              <KohdeNimi k={k} />
              <span className="aly-arvo">
                {k === virhe ? "✓ " : k === valinta ? "× " : ""}{k.teksti}
                <span className="aly-sr">{k === virhe ? " (virheellinen kohde)" : k === valinta ? " (oma valinta)" : ""}</span>
              </span>
            </div>
          ) : (
            <button key={k.id} type="button" className="aly-rivi" onClick={() => valitse(k)}>
              <span className="aly-nro" aria-hidden="true">{i + 1}</span>
              <Muotokuva k={k} />
              <KohdeNimi k={k} />
            </button>
          ),
        )}
      </div>
      {valinta ? (
        <button type="button" className="aly-cta ei-nuolta" onClick={jatka} autoFocus>
          {askel + 1 === VIRHE_TEHTAVIA ? "Katso tulos" : "Jatka"}
        </button>
      ) : (
        <p className="aly-ohje">Napauta {SANA[t.aihe.kohde] ?? "nimeä"}, jonka poistamalla muut jäävät oikeaan järjestykseen.</p>
      )}
    </div>
  );
}
