"use client";
// KOKOELMARUNKO 3 — tunnusosa haku: osuma vie kortin osoitteeseen (henkilösivu, kaupunkisivu), ryhmäsiru rajaa
// henkilökortit samaan kohtaan ja linkkisiru vie suoraan sivulle. Kohteet luetaan sivun omista korteista (Henkiloosio,
// Sisaltoosio), joten samat nimet ja kuvat eivät kulje sivun mukana kahdesti.
import { useId, useRef, useState } from "react";
import { normNimi } from "@/lib/tahdet/yhteiset";
import Henkilokortit, { type Henkilokortti } from "./Henkilokortit";

const OSUMIA = 8;
const KORTTI = { henkilot: "a.kr3-henkilo", visat: "a.kr3-visa" };

const lueKortit = (juuri: ParentNode | null, mista: keyof typeof KORTTI = "henkilot"): Henkilokortti[] =>
  [...(juuri?.querySelectorAll<HTMLAnchorElement>(KORTTI[mista]) ?? [])].map((a) => {
    const img = a.querySelector("img");
    /* Tavuviivat ja katkokohdat ovat vain kortin näyttöä varten. */
    return { nimi: a.querySelector("h3")?.textContent?.replace(/[\u00AD\u200B]/g, "") ?? "", href: a.getAttribute("href") ?? "", kuva: img?.getAttribute("src") ?? null, kuvaPos: img?.style.objectPosition || undefined };
  });

type Props = { nimi: string; mista: keyof typeof KORTTI; ryhmat: { slug: string; nimi: string }[]; linkit?: { nimi: string; href: string }[]; entry: string };

export default function Haku({ nimi, mista, ryhmat, linkit = [], entry }: Props) {
  const id = useId();
  const kaikki = useRef<Henkilokortti[]>(null);
  const [q, setQ] = useState("");
  const [valittu, setValittu] = useState<{ slug: string; kortit: Henkilokortti[] } | null>(null);

  const haku = normNimi(q);
  const osumat = haku.length < 2 ? [] : (kaikki.current ??= [...new Map(lueKortit(document.getElementById("osiot"), mista).map((k) => [k.href, k])).values()])
    .filter((k) => ` ${normNimi(k.nimi)}`.includes(` ${haku}`)).slice(0, OSUMIA);

  return (
    <section className="kr3-haku" aria-label={nimi} data-tn-entry={entry}>
      <label className="kr3-haku-kentta">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
        <span className="kr3-sr">{nimi}</span>
        <input type="search" placeholder={nimi} autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} aria-controls={`${id}-osumat`} />
      </label>
      <ul id={`${id}-osumat`} className="kr3-haku-osumat" aria-live="polite">
        {osumat.map((k) => <li key={k.href}><a className="kr3-hakusiru" href={k.href}>{k.nimi}</a></li>)}
        {haku.length >= 2 && !osumat.length && <li className="kr3-haku-ei">Ei osumia</li>}
      </ul>
      <div className="kr3-hakusirut">
        {ryhmat.map((r) => (
          <button
            key={r.slug} type="button" className="kr3-hakusiru" aria-pressed={valittu?.slug === r.slug}
            onClick={() => setValittu(valittu?.slug === r.slug ? null : { slug: r.slug, kortit: lueKortit(document.getElementById(`osio-${r.slug}`)) })}
          >
            {r.nimi}
          </button>
        ))}
        {linkit.map((l) => <a key={l.href} className="kr3-hakusiru" href={l.href}>{l.nimi}</a>)}
      </div>
      {valittu && <Henkilokortit key={valittu.slug} id={`${id}-kortit`} kortit={valittu.kortit} />}
    </section>
  );
}
