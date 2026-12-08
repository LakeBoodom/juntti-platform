// AIKAMATKA: VUODEN TAPAHTUMAT TEKSTINÄ (Cowork-brief 8.12.2026). Vuosisivulla avattavana osiona (kiinni, koska lista
// paljastaa visan vastaukset) ja tulosnäkymässä auki ("Vuosi 1994 lyhyesti"). Sisältö on palvelimella renderöityä
// HTML:ää myös kiinni ollessaan, joten hakukone näkee vuoden tapahtumat. Ei hookeja: toimii sekä palvelinsivulla että
// GameClientille välitettynä ReactNodena.
// Ryhmittely: aihe-*-tagit, jos korteilla on niitä (Cowork tekee), muuten Suomi / Maailma. Ryhmän sisällä
// aikajärjestys (kuukausi, tuntematon kuukausi lopussa); onnettomuudet ryhmän loppuun, ei ensimmäisiksi.
import type { ReactNode } from "react";
import type { Vuosikortti } from "@/lib/aikamatkaKysymykset";
import { vuosiPolku, vuosikymmen, vuosikymmenPolku, vuosikymmenTiedot } from "@/lib/aikamatka";

const KUUKAUDET = ["tammikuu", "helmikuu", "maaliskuu", "huhtikuu", "toukokuu", "kesäkuu", "heinäkuu", "elokuu", "syyskuu", "lokakuu", "marraskuu", "joulukuu"];

type Ryhma = { nimi: string; kortit: Vuosikortti[] };

const aiheNimi = (t: string) => {
  const s = t.slice("aihe-".length).replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

function jarjesta(kortit: Vuosikortti[]): Vuosikortti[] {
  const onn = (k: Vuosikortti) => (k.tagit.includes("onnettomuus") ? 1 : 0);
  return [...kortit].sort((a, b) => onn(a) - onn(b) || (a.kk ?? 13) - (b.kk ?? 13) || a.nimi.localeCompare(b.nimi, "fi"));
}

export function ryhmittele(kortit: Vuosikortti[]): Ryhma[] {
  if (kortit.some((k) => k.tagit.some((t) => t.startsWith("aihe-")))) {
    const ryhmat = new Map<string, Vuosikortti[]>();
    for (const k of kortit) {
      const aihe = k.tagit.find((t) => t.startsWith("aihe-"));
      const nimi = aihe ? aiheNimi(aihe) : "Muut";
      ryhmat.set(nimi, [...(ryhmat.get(nimi) ?? []), k]);
    }
    return [...ryhmat]
      .sort(([a, x], [b, y]) => (a === "Muut" ? 1 : b === "Muut" ? -1 : y.length - x.length))
      .map(([nimi, k]) => ({ nimi, kortit: jarjesta(k) }));
  }
  return [
    { nimi: "Suomi", kortit: jarjesta(kortit.filter((k) => k.suomi)) },
    { nimi: "Maailma", kortit: jarjesta(kortit.filter((k) => !k.suomi)) },
  ].filter((r) => r.kortit.length);
}

function Lista({ kortit }: { kortit: Vuosikortti[] }) {
  return (
    <div className="am-tap-ryhmat">
      {ryhmittele(kortit).map((r) => (
        <div key={r.nimi} className="am-tap-ryhma">
          <h3 className="am-tap-h3">{r.nimi}</h3>
          <ul className="am-tap-lista">
            {r.kortit.map((k) => (
              <li key={k.id}>
                {k.kk ? <><span className="am-tap-kk">{KUUKAUDET[k.kk - 1]}</span>{" "}</> : null}
                <span className="am-tap-nimi">{k.nimi}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Vuosisivun avattava osio (kiinni). */
export function VuodenTapahtumatPiilossa({ vuosi, kortit }: { vuosi: number; kortit: Vuosikortti[] }) {
  if (!kortit.length) return null;
  return (
    <details className="am-tap" data-tn-entry="aikamatka:tapahtumat">
      <summary>
        <span className="am-tap-otsikko">Näytä vuoden {vuosi} tapahtumat</span>{" "}
        <span className="am-tap-varoitus">Paljastaa visan vastauksia</span>
        <span className="am-tap-plus" aria-hidden="true">+</span>
      </summary>
      <Lista kortit={kortit} />
    </details>
  );
}

/** Tulosnäkymän osio (auki: vastaukset on jo nähty). */
export function VuosiLyhyesti({ vuosi, kortit, navi }: { vuosi: number; kortit: Vuosikortti[]; navi?: ReactNode }) {
  return (
    <section className="am-tap am-tap--auki" aria-labelledby="am-tap-lyhyesti">
      {kortit.length ? (
        <>
          <h2 className="am-tap-h2" id="am-tap-lyhyesti">Vuosi {vuosi} lyhyesti</h2>
          <Lista kortit={kortit} />
        </>
      ) : null}
      {navi}
    </section>
  );
}

/** "← 1993 · 1990-luku · 1995 →": tavalliset linkit. Ensimmäisellä vuodella ei edellistä, viimeisellä ei seuraavaa. */
export function VuosiNavi({ vuosi, vuodet }: { vuosi: number; vuodet: number[] }) {
  const ed = [...vuodet].reverse().find((v) => v < vuosi) ?? null;
  const seur = vuodet.find((v) => v > vuosi) ?? null;
  const d = vuosikymmenTiedot(vuosikymmen(vuosi));
  return (
    <nav className="am-vnav" aria-label="Vuodet">
      {ed ? <a className="am-vnav-ed" href={vuosiPolku(ed)} rel="prev">← {ed}</a> : <span className="am-vnav-tyhja" />}
      {d ? <a className="am-vnav-kymmen" href={vuosikymmenPolku(d.alku)}>{d.nimi}</a> : <span />}
      {seur ? <a className="am-vnav-seur" href={vuosiPolku(seur)} rel="next">{seur} →</a> : <span className="am-vnav-tyhja" />}
    </nav>
  );
}
