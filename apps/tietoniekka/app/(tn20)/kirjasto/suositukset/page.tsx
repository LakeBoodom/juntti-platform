// SUOSITUSTEN TARKISTUS /kirjasto/suositukset (Heikki 25.12.2026, suositusmoottorin brief §8). Haku visan nimellä tai osoitteella,
// lopullinen lista ja pistelista syineen sekä visat, joilla on alle neljä omaa ehdotusta. Sisäinen sivu kuten /kirjasto:
// noindex, ei linkkejä, ei sivukartassa. Ei muuta mitään: kiinnitys ja esto tehdään tauluun quiz_suositus_poikkeukset.
import "@/components/tn20/runko3/runko3.css";
import "../kirjasto.css";
import "./suositukset.css";
import type { Metadata } from "next";
import { VAHINTAAN, etsiVisat, haeHeikot, haeTarkistusrivit, haeTarkistusvisat, type TarkistusRivi, type TarkistusVisa } from "@/lib/suositukset/tarkistus";

export const metadata: Metadata = { title: "Suositusten tarkistus", robots: { index: false, follow: false } };

const SIVU = "/kirjasto/suositukset";
const NAKYY = { visa: 6, peli: 2 } as const;
const LAADUT: Record<TarkistusRivi["laatu"], string> = { normaali: "", tayte: "täyte samasta kokoelmasta", "eri-laji": "eri laji", kiinnitetty: "kiinnitetty käsin" };
const osoite = (slug: string) => `${SIVU}?haku=${encodeURIComponent(slug)}`;
const desimaali = (n: number) => n.toLocaleString("fi-FI", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const aika = (iso: string) => new Date(iso).toLocaleString("fi-FI", { timeZone: "Europe/Helsinki", day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" });

const Nimi = ({ r }: { r: TarkistusRivi }) => (r.slug ? <a href={osoite(r.slug)}>{r.nimi}</a> : <>{r.nimi}</>);

function Lopullinen({ rivit, tyyppi }: { rivit: TarkistusRivi[]; tyyppi: "visa" | "peli" }) {
  const lista = rivit.filter((r) => r.tyyppi === tyyppi && r.sija != null).sort((a, b) => a.sija! - b.sija!);
  return lista.length ? <ol>{lista.map((r) => <li key={r.id} data-vara={r.sija! > NAKYY[tyyppi] || undefined}><Nimi r={r} />{LAADUT[r.laatu] && ` (${LAADUT[r.laatu]})`}</li>)}</ol> : <p>Ei yhtään.</p>;
}

function Pistelista({ rivit, otsikko }: { rivit: TarkistusRivi[]; otsikko: string }) {
  return (
    <div className="suos-taulu">
      <table>
        <caption>{otsikko}</caption>
        <thead><tr><th>Pistesija</th><th>Listalla</th><th>Ehdotus</th><th>Pisteet</th><th>Syyt</th></tr></thead>
        <tbody>
          {rivit.map((r) => (
            <tr key={r.id} data-pois={r.sija == null || undefined}>
              <td>{r.pistesija}</td>
              <td>{r.sija ?? "ei"}</td>
              <td><Nimi r={r} />{LAADUT[r.laatu] && <><br /><small>{LAADUT[r.laatu]}</small></>}</td>
              <td>{desimaali(r.pisteet)}</td>
              <td>{r.syyt.map((s) => `${s.t} ${s.n} ${desimaali(s.p)}`).join(", ") || "ei yhteisiä aiheita"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Visa({ v, visat }: { v: TarkistusVisa; visat: TarkistusVisa[] }) {
  const { rivit, laskettu } = await haeTarkistusrivit(v.id, visat);
  return (
    <section className="suos-visa">
      <h2>{v.nimi}</h2>
      <p>
        <a href={`/visa/${v.slug}${v.henkilo ? "?tulos=8-10" : ""}`}>Avaa visasivu</a>
        {laskettu ? `. Laskettu ${aika(laskettu)}.` : ". Listaa ei ole vielä laskettu."}
      </p>
      <div className="suos-lopulliset">
        <div><h3>Visat järjestyksessä</h3><Lopullinen rivit={rivit} tyyppi="visa" /></div>
        <div><h3>Pelit järjestyksessä</h3><Lopullinen rivit={rivit} tyyppi="peli" /></div>
      </div>
      <p>Sivulla näkyy kuusi ensimmäistä pelaamatonta visaa ja kaksi ensimmäistä nyt pelattavaa peliä. Himmeät ovat varalla.</p>
      <Pistelista otsikko="Visat pisteiden mukaan" rivit={rivit.filter((r) => r.tyyppi === "visa")} />
      <Pistelista otsikko="Pelit pisteiden mukaan" rivit={rivit.filter((r) => r.tyyppi === "peli")} />
    </section>
  );
}

export default async function SuositustenTarkistus({ searchParams }: { searchParams: Promise<{ haku?: string | string[] }> }) {
  const { haku: h } = await searchParams;
  const haku = typeof h === "string" ? h.slice(0, 200) : "";
  const visat = await haeTarkistusvisat();
  const osumat = etsiVisat(visat, haku);
  const heikot = haku ? [] : await haeHeikot(visat);
  return (
    <main className="kr3 kirjasto suos">
      <h1>Suositusten tarkistus</h1>
      <form action={SIVU} role="search">
        <label htmlFor="suos-haku">Visan nimi tai osoite</label>
        <input id="suos-haku" name="haku" type="search" defaultValue={haku} />
        <button type="submit">Hae</button>
      </form>
      {haku && !osumat.length && <p>Hakua vastaavaa visaa ei löytynyt.</p>}
      {osumat.length === 1 && <Visa v={osumat[0]} visat={visat} />}
      {osumat.length > 1 && <ul>{osumat.map((v) => <li key={v.id}><a href={osoite(v.slug)}>{v.nimi}</a></li>)}</ul>}
      {!haku && (
        <section className="suos-visa">
          <h2>Alle {VAHINTAAN} omaa ehdotusta: {heikot.length} visaa</h2>
          <ul>{heikot.map((v) => <li key={v.id}><a href={osoite(v.slug)}>{v.nimi}</a>, omia {v.omia}</li>)}</ul>
        </section>
      )}
    </main>
  );
}
