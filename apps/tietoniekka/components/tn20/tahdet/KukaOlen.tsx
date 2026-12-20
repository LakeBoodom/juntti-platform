"use client";
// KUKA OLEN? — päivän pääpeli (Tähdet ja legendat, ALOITA §2). Sama henkilö kaikille Suomen vuorokauden ajan,
// myös päivityksen jälkeen (tila localStoragessa päiväavaimella). Viisi asteittain helpottuvaa vihjettä,
// 5–1 pistettä, kolme arvausta. Tyhjä tai toistettu arvaus ei kuluta yritystä. Kelpaa: koko nimi,
// yksiselitteinen sukunimi (vain yksi julkaistu henkilö sillä sukunimellä) ja sovitut aliakset, kirjainkoosta
// ja aksenteista riippumatta. Vastausta ei näytetä ennakkoon kuvassa eikä vaihtoehdoissa (syöte on vapaa).
import { useEffect, useRef, useState } from "react";
import { arvoitusPaivalle, normNimi, sukunimiAvain } from "@/lib/tahdet/yhteiset";
import { TAHDET } from "@/lib/tahdet/sisalto";
import { kirjaaTahtipeli } from "@/lib/tahdet/kirjaus";
import { Kuva, PeliRivi, Tuomio, useTahdet } from "./yhteiset";
import Jatko from "./Jatko";
import { kirjaaAloitus } from "@/lib/pelimittaus";

type Tila = { taso: number; yrityksia: number; arvaukset: string[]; ratkaistu: boolean; oikein: boolean };
const ALKU: Tila = { taso: 0, yrityksia: 3, arvaukset: [], ratkaistu: false, oikein: false };
const avain = (iso: string) => `tl-kuka-olen:${iso}`;

function lue(iso: string): Tila {
  try {
    const s = localStorage.getItem(avain(iso));
    if (s) return { ...ALKU, ...JSON.parse(s) };
  } catch {}
  return ALKU;
}

/** Kelpaako arvaus vastaukseksi. */
export function osuu(arvaus: string, nimi: string, aliakset: string[], sukunimet: Record<string, number>): boolean {
  const z = normNimi(arvaus);
  if (!z) return false;
  const koko = normNimi(nimi);
  if (z === koko) return true;
  if (aliakset.some((a) => normNimi(a) === z)) return true;
  const suku = sukunimiAvain(nimi);
  return z === suku && (sukunimet[suku] ?? 0) <= 1;
}

export default function KukaOlen() {
  const { iso, tahdet, sukunimet, sulje } = useTahdet();
  const a = arvoitusPaivalle(iso);
  const henkilo = tahdet[a.slug] ?? { nimi: TAHDET.find((t) => t.slug === a.slug)?.nimi ?? "", href: "/henkilot" };
  const bio = TAHDET.find((t) => t.slug === a.slug)?.bio ?? "";
  const [tila, setTila] = useState<Tila>(ALKU);
  const [viesti, setViesti] = useState("");
  const [ladattu, setLadattu] = useState(false);
  const syote = useRef<HTMLInputElement>(null);

  /* Päivän tila muistista; päivän vaihtuessa uusi arvoitus. */
  useEffect(() => {
    setTila(lue(iso));
    setViesti("");
    setLadattu(true);
  }, [iso]);
  useEffect(() => {
    if (!ladattu) return;
    try {
      localStorage.setItem(avain(iso), JSON.stringify(tila));
    } catch {}
  }, [tila, iso, ladattu]);

  const ratkaise = (oikein: boolean, t: Tila) => {
    const uusi = { ...t, ratkaistu: true, oikein };
    setTila(uusi);
    kirjaaTahtipeli({ peli: "kuka_olen", avain: a.slug, oikein: oikein ? 1 : 0, yhteensa: 1, pisteet: oikein ? 5 - t.taso : 0, taso: `vihje-${t.taso + 1}` });
  };

  const arvaa = (x: string) => {
    if (tila.ratkaistu) return;
    kirjaaAloitus("kuka_olen", null);
    const z = normNimi(x);
    if (!z || tila.arvaukset.some((y) => normNimi(y) === z)) {
      setViesti("Kokeile toista nimeä.");
      return;
    }
    if (osuu(x, henkilo.nimi, a.aliakset, sukunimet)) return ratkaise(true, tila);
    const t = { ...tila, arvaukset: [...tila.arvaukset, x.trim()], yrityksia: tila.yrityksia - 1 };
    if (t.yrityksia <= 0) return ratkaise(false, t);
    setTila(t);
    setViesti("Ei osunut. Voit yrittää uudelleen.");
    if (syote.current) syote.current.value = "";
  };

  if (tila.ratkaistu) {
    const pisteet = tila.oikein ? 5 - tila.taso : 0;
    const vihjeita = tila.taso + 1;
    return (
      <div className="tl-game">
        <Tuomio ok={tila.oikein} otsikko={tila.oikein ? "Oikein!" : "Vastaus"} arvo={`${pisteet}/5 p`} />
        <Kuva slug={a.slug} />
        <h2>{henkilo.nimi}</h2>
        <p>{bio}</p>
        <p className="tl-muted tl-tulosrivi">
          {pisteet}/5 pistettä · {vihjeita} {vihjeita === 1 ? "vihje" : "vihjettä"}
          {tila.arvaukset.length > 0 ? ` · ${tila.arvaukset.length} väärä${tila.arvaukset.length === 1 ? "" : "ä"} arvaus${tila.arvaukset.length === 1 ? "" : "ta"}` : ""}
        </p>
        <p className="tl-muted">Uusi arvoitus huomenna.</p>
        <Jatko nyt="kuka-olen" />
        <a className="tl-row" href={henkilo.href}>{henkilo.nimi}: henkilösivu <span aria-hidden="true">→</span></a>
        <button type="button" className="tl-long" onClick={sulje}>Kaikki pelit <span aria-hidden="true">→</span></button>
      </div>
    );
  }

  return (
    <div className="tl-game">
      <PeliRivi nimi="✦ Kuka olen?">
        <strong className="tl-gold" role="status">{5 - tila.taso} p jäljellä</strong>
      </PeliRivi>
      <div className="tl-bar" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={i <= tila.taso ? "on" : ""} />)}
      </div>
      <ol className="tl-clues">
        {a.vihjeet.slice(0, tila.taso + 1).map((s, i) => (
          <li key={i} className="tl-clue"><i>0{i + 1}</i>{s}</li>
        ))}
      </ol>
      <form
        className="tl-form"
        onSubmit={(e) => {
          e.preventDefault();
          arvaa(syote.current?.value ?? "");
        }}
      >
        <input ref={syote} aria-label="Nimi" maxLength={65} placeholder="Kuka olen?" autoComplete="off" enterKeyHint="go" onInput={() => viesti && setViesti("")} />
        <button className="tl-cta" type="submit">Arvaa</button>
      </form>
      <p className="tl-muted">Sukunimi tai taiteilijanimi riittää. Yrityksiä jäljellä {tila.yrityksia}/3.</p>
      <p className="tl-gold" role="status" aria-live="polite">{viesti}</p>
      {tila.arvaukset.length > 0 && <p className="tl-muted">Arvasit jo {tila.arvaukset.join(", ")}</p>}
      {tila.taso < 4 && (
        <button type="button" className="tl-row" onClick={() => { setTila({ ...tila, taso: tila.taso + 1 }); setViesti(""); }}>
          Seuraava vihje <span className="tl-right">−1 p</span>
        </button>
      )}
      <button type="button" className="tl-long" onClick={() => ratkaise(false, tila)}>
        Näytä vastaus <span>0 p</span>
      </button>
    </div>
  );
}
