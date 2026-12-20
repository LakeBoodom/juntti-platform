"use client";
// PELAA TÄHDILLÄ (ALOITA §6): Kumpi syntyi ensin? ja Kaksi totta, yksi tarua suoraan kortissa. Viiden tehtävän
// sarja, palaute, perustelu ja uusi kierros kuten protossa 1.7. Kierroksen alku vaihtuu Suomen päivän mukaan.
// Kumpi vertaa kannan syntymävuosia; tasavuodet hylätään. Päivän Kuka olen? -vastaus ei esiinny (ei paljastusta).
import { useEffect, useRef, useState } from "react";
import { KUMPI_PARIT, TARINAT } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, paivaIndeksi, sekoita } from "@/lib/tahdet/yhteiset";
import { kirjaaTahtipeli } from "@/lib/tahdet/kirjaus";
import { Kuva, Tuomio, useTahdet } from "./yhteiset";
import { kirjaaAloitus } from "@/lib/pelimittaus";

type Tehtava = { id: string; valinnat: string[]; oikea: string; info: string; rivit?: Record<string, string> };
type Kierros = { alku: number; tehtavat: Tehtava[]; nro: number; pisteet: number; valinta: string | null };

const vuosi = (d: string | null) => (d ? Number(d.slice(0, 4)) : NaN);

function Minipeli({ laji }: { laji: "kumpi" | "tarua" }) {
  const { tahdet, iso } = useTahdet();
  const vastaus = arvoitusPaivalle(iso).slug;
  const pankki = laji === "kumpi"
    ? KUMPI_PARIT.filter(([a, b]) => tahdet[a] && tahdet[b] && a !== vastaus && b !== vastaus && vuosi(tahdet[a].synt) !== vuosi(tahdet[b].synt))
    : TARINAT.filter((t) => tahdet[t.slug] && t.slug !== vastaus);

  const luo = (alku: number): Kierros => ({
    alku, nro: 0, pisteet: 0, valinta: null,
    tehtavat: Array.from({ length: Math.min(5, pankki.length) }, (_, i) => {
      if (laji === "kumpi") {
        const [a, b] = pankki[(alku + i) % pankki.length] as [string, string];
        const parit = [a, b];
        const vanhempi = vuosi(tahdet[a].synt) < vuosi(tahdet[b].synt) ? a : b;
        return { id: `${a}|${b}`, valinnat: parit, oikea: vanhempi, info: parit.map((s) => `${tahdet[s].nimi} ${vuosi(tahdet[s].synt)}`).join(" · ") };
      }
      const t = pankki[(alku + i) % pankki.length] as (typeof TARINAT)[number];
      return { id: t.slug, valinnat: ["0", "1", "2"], oikea: "2", info: t.selitys, rivit: { "0": t.totta[0], "1": t.totta[1], "2": t.tarua } };
    }),
  });

  /* Palvelin ja ensimmäinen selainrenderöinti samassa järjestyksessä (ei hydraatioeroa); sekoitus vasta mountissa. */
  const [k, setK] = useState<Kierros>(() => luo(paivaIndeksi(iso) % Math.max(1, pankki.length)));
  const sekoitettu = useRef(false);
  useEffect(() => {
    setK((v) => {
      const uusi = luo(paivaIndeksi(iso) % Math.max(1, pankki.length));
      return v.nro === 0 && v.valinta === null && !sekoitettu.current ? sekoitaValinnat(uusi) : v;
    });
    sekoitettu.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iso]);
  const laatikko = useRef<HTMLElement>(null);

  const q = k.tehtavat[k.nro];
  const nimi = laji === "kumpi" ? "Kumpi?" : "Kaksi totta, yksi tarua";
  const valitse = (id: string) => {
    if (!q || k.valinta !== null) return;
    kirjaaAloitus(laji === "kumpi" ? "kumpi_syntyi" : "kaksi_totta", null);
    setK({ ...k, valinta: id, pisteet: k.pisteet + (id === q.oikea ? 1 : 0) });
    requestAnimationFrame(() => {
      const nappi = laatikko.current?.querySelector<HTMLElement>(".tl-after .tl-cta");
      nappi?.scrollIntoView({ block: "nearest" });
      nappi?.focus({ preventScroll: true });
    });
  };
  const seuraava = () => {
    const nro = k.nro + 1;
    setK({ ...k, nro, valinta: null });
    if (nro >= k.tehtavat.length)
      kirjaaTahtipeli({ peli: laji === "kumpi" ? "kumpi_syntyi" : "kaksi_totta", avain: `kierros-${k.alku}`, oikein: k.pisteet, yhteensa: k.tehtavat.length });
    requestAnimationFrame(() => laatikko.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true }));
  };
  const uusi = () => setK(sekoitaValinnat(luo((k.alku + 5) % Math.max(1, pankki.length))));

  return (
    <section ref={laatikko} className={`tl-mini${laji === "tarua" ? " tl-lie" : ""}`} aria-live="polite" aria-label={nimi}>
      <div className="tl-line">
        <small>{nimi}</small>
        <span className="tl-count">{Math.min(k.nro + 1, k.tehtavat.length)}/{k.tehtavat.length}</span>
      </div>
      {!q ? (
        <div className="tl-end">
          <div className="tl-stars">{k.pisteet}/{k.tehtavat.length}</div>
          <h3>{k.pisteet === k.tehtavat.length ? "Täysosuma!" : "Kierros pelattu"}</h3>
          <button type="button" className="tl-cta" onClick={uusi}>Uusi kierros →</button>
        </div>
      ) : (
        <>
          {laji === "tarua" ? (
            <div className="tl-subject">
              <a href={tahdet[q.id].href} tabIndex={-1} aria-hidden="true"><Kuva slug={q.id} lataa="lazy" /></a>
              <div>
                <h3>{tahdet[q.id].nimi}</h3>
                Mikä väitteistä on tarua?
              </div>
            </div>
          ) : (
            <h3 className="tl-duel-title">Kumpi syntyi ensin?</h3>
          )}
          <div className={laji === "tarua" ? "tl-lines" : "tl-duel"}>
            {q.valinnat.map((id, i) => {
              const vastattu = k.valinta !== null;
              const luokka = vastattu ? (id === q.oikea ? "tl-correct" : id === k.valinta ? "tl-wrong" : "") : "";
              const merkki = vastattu ? (id === q.oikea ? "✓ " : id === k.valinta ? "× " : "") : "";
              return (
                <button key={id} type="button" className={luokka} disabled={vastattu} onClick={() => valitse(id)}>
                  {laji === "tarua" ? (
                    <>
                      <span className="tl-abc" aria-hidden="true">{"ABC"[i]}</span>
                      <span>{merkki}{q.rivit![id]}</span>
                    </>
                  ) : (
                    <>
                      <Kuva slug={id} lataa="lazy" />
                      <span>{merkki}{tahdet[id].nimi}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          {k.valinta !== null && (
            <div className="tl-after">
              <Tuomio ok={k.valinta === q.oikea} otsikko={k.valinta === q.oikea ? "Oikein!" : "Huti!"} />
              <p>{q.info}</p>
              <button type="button" className="tl-cta" onClick={seuraava}>{k.nro === k.tehtavat.length - 1 ? "Näytä tulos" : "Seuraava"} →</button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function sekoitaValinnat(k: Kierros): Kierros {
  return { ...k, tehtavat: k.tehtavat.map((t) => ({ ...t, valinnat: sekoita(t.valinnat) })) };
}

export default function MiniPelit() {
  return (
    <div className="tl-games">
      <Minipeli laji="kumpi" />
      <Minipeli laji="tarua" />
    </div>
  );
}
