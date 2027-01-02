"use client";
// KAKSI TOTTA, YKSI TARUA suoraan Tähtipelien kortissa (ALOITA §6): viiden tehtävän sarja, palaute, perustelu ja uusi
// kierros. Kierroksen alku vaihtuu Suomen päivän mukaan. Päivän Kuka olen? -vastaus ei esiinny (ei paljastusta).
import { useEffect, useRef, useState } from "react";
import { TARINAT, type Tarina } from "@/lib/tahdet/sisalto";
import { arvoitusPaivalle, paivaIndeksi, sekoita } from "@/lib/tahdet/yhteiset";
import { kirjaaTahtipeli } from "@/lib/tahdet/kirjaus";
import Tulosrunko, { Tulosluku, Uudelleen } from "@/components/tn20/jatko/Tulosrunko";
import { useNaytaTulos } from "@/lib/naytaTulos";
import Jatko from "./Jatko";
import { Kuva, Tuomio, useTahdet } from "./yhteiset";
import { kirjaaAloitus } from "@/lib/pelimittaus";

const TARUA = "2";
type Tehtava = { id: string; valinnat: string[]; info: string; rivit: Record<string, string> };
type Kierros = { alku: number; tehtavat: Tehtava[]; nro: number; pisteet: number; valinta: string | null };

export default function KaksiTotta() {
  const { tahdet, iso } = useTahdet();
  const vastaus = arvoitusPaivalle(iso).slug;
  const pankki = TARINAT.filter((t) => tahdet[t.slug] && t.slug !== vastaus);

  const luo = (alku: number): Kierros => ({
    alku, nro: 0, pisteet: 0, valinta: null,
    tehtavat: Array.from({ length: Math.min(5, pankki.length) }, (_, i) => {
      const t: Tarina = pankki[(alku + i) % pankki.length];
      return { id: t.slug, valinnat: ["0", "1", TARUA], info: t.selitys, rivit: { "0": t.totta[0], "1": t.totta[1], [TARUA]: t.tarua } };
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
  const valitse = (id: string) => {
    if (!q || k.valinta !== null) return;
    kirjaaAloitus("kaksi_totta", null);
    setK({ ...k, valinta: id, pisteet: k.pisteet + (id === TARUA ? 1 : 0) });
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
      kirjaaTahtipeli({ peli: "kaksi_totta", avain: `kierros-${k.alku}`, oikein: k.pisteet, yhteensa: k.tehtavat.length });
    requestAnimationFrame(() => laatikko.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true }));
  };
  useNaytaTulos(() => setK((v) => ({ ...v, nro: v.tehtavat.length, pisteet: v.tehtavat.length - 1 })));
  const uusi = () => setK(sekoitaValinnat(luo((k.alku + 5) % Math.max(1, pankki.length))));

  if (!q)
    return (
      <Tulosrunko savy="tahdet" seuraava={<Jatko nyt="kaksi-totta" />} napit={<Uudelleen teksti="Uusi kierros" onClick={uusi} />}>
        <div className="tr-yla">
          <h1 className="tr-sr">Kaksi totta, yksi tarua: {k.pisteet}/{k.tehtavat.length} oikein</h1>
          <Tulosluku n={k.pisteet} kaikki={k.tehtavat.length}>oikein{k.pisteet === k.tehtavat.length && <small>Täysosuma!</small>}</Tulosluku>
        </div>
      </Tulosrunko>
    );

  return (
    <section ref={laatikko} className="tl-mini tl-lie" aria-live="polite" aria-label="Kaksi totta, yksi tarua">
      <div className="tl-line">
        <small>Kaksi totta, yksi tarua</small>
        <span className="tl-count">{Math.min(k.nro + 1, k.tehtavat.length)}/{k.tehtavat.length}</span>
      </div>
        <>
          <div className="tl-subject">
            <a href={tahdet[q.id].href} tabIndex={-1} aria-hidden="true"><Kuva slug={q.id} lataa="lazy" /></a>
            <div>
              <h3>{tahdet[q.id].nimi}</h3>
              Mikä väitteistä on tarua?
            </div>
          </div>
          <div className="tl-lines">
            {q.valinnat.map((id, i) => {
              const vastattu = k.valinta !== null;
              const luokka = vastattu ? (id === TARUA ? "tl-correct" : id === k.valinta ? "tl-wrong" : "") : "";
              const merkki = vastattu ? (id === TARUA ? "✓ " : id === k.valinta ? "× " : "") : "";
              return (
                <button key={id} type="button" className={luokka} disabled={vastattu} onClick={() => valitse(id)}>
                  <span className="tl-abc" aria-hidden="true">{"ABC"[i]}</span>
                  <span>{merkki}{q.rivit[id]}</span>
                </button>
              );
            })}
          </div>
          {k.valinta !== null && (
            <div className="tl-after">
              <Tuomio ok={k.valinta === TARUA} otsikko={k.valinta === TARUA ? "Oikein!" : "Huti!"} />
              <p>{q.info}</p>
              <button type="button" className="tl-cta" onClick={seuraava}>{k.nro === k.tehtavat.length - 1 ? "Näytä tulos" : "Seuraava"} →</button>
            </div>
          )}
        </>
    </section>
  );
}

function sekoitaValinnat(k: Kierros): Kierros {
  return { ...k, tehtavat: k.tehtavat.map((t) => ({ ...t, valinnat: sekoita(t.valinnat) })) };
}
