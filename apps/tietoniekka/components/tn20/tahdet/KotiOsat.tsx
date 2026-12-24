"use client";
// Tähdet ja legendat: kokoelmasivun selainosat (haku, Kuka olen? -kortti, synttärit, lähikuva). Palvelin renderöi
// saman sisällön; selain korjaa päivän (Suomen vuorokausi) ja piilottaa päivän Kuka olen? -vastauksen nostoista.
import { useId, useMemo, useState } from "react";
import type { Lahikuva, Synttari } from "@/lib/tahdet/data";
import { arvoitusPaivalle, normNimi } from "@/lib/tahdet/yhteiset";
import { useTahdet } from "./yhteiset";

/** 1. Kompakti nimihaku koko julkaistusta hakemistosta; osuma avaa henkilösivun. Ilman JS:ää A–Ö-linkki toimii. */
export function TahtiHaku({ henkilot, maara }: { henkilot: Array<{ nimi: string; href: string; haku: string }>; maara: number }) {
  const [q, setQ] = useState("");
  const id = useId();
  const osumat = useMemo(() => {
    const n = normNimi(q);
    if (n.length < 2) return [];
    return henkilot.filter((h) => h.haku.startsWith(n) || h.haku.split(" ").some((o) => o.startsWith(n))).slice(0, 8);
  }, [q, henkilot]);
  return (
    <div className="tl-haku" role="search">
      <div className="tl-haku-rivi">
        <label htmlFor={id} className="tl-sr">Hae henkilöä</label>
        <input id={id} type="search" placeholder="Hae henkilöä nimellä" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} aria-controls={`${id}-t`} />
      </div>
      <ul id={`${id}-t`} className="tl-haku-tulokset" aria-live="polite">
        {osumat.map((h) => <li key={h.href}><a href={h.href}>{h.nimi}</a></li>)}
        {normNimi(q).length >= 2 && osumat.length === 0 && <li className="tl-haku-ei">Ei osumia</li>}
      </ul>
      <a className="tl-az" href="/henkilot">Kaikki henkilöt A–Ö <span aria-hidden="true">→</span></a>
      <span className="tl-sr">{maara} henkilöä</span>
    </div>
  );
}

/** 2. Päivän pääpelin kortti: ensimmäinen vihje jo kortissa. */
export function KukaOlenKortti() {
  const { iso } = useTahdet();
  const a = arvoitusPaivalle(iso);
  return (
    <a className="tl-feature" href="#peli-kuka-olen" data-tn-entry="kokoelma:tunnetut-henkilot:hero">
      <span className="tl-pitch">
        <small>✦ Vihjepeli</small>
        <span className="tl-feature-h">Kuka olen?</span>
        <span className="tl-quote">”{a.vihjeet[0]}”</span>
        <span className="tl-cta">Arvaa henkilö →</span>
      </span>
      <Merkki />
    </a>
  );
}

function Merkki() {
  return (
    <svg className="tl-badge" viewBox="0 0 380 330" aria-hidden="true">
      <defs>
        <radialGradient id="tl-sun"><stop stopColor="#fff5aa" /><stop offset="1" stopColor="#eca044" /></radialGradient>
      </defs>
      <g transform="translate(190 166)">
        <circle r="150" fill="none" stroke="#fddc86" opacity=".45" />
        <circle r="139" fill="none" stroke="#fddc86" strokeWidth="4" strokeDasharray="1 9" />
        <circle r="124" fill="url(#tl-sun)" />
        <path fill="#341522" d="M-102 75 Q-100 55 -40 37 L-34 12 Q-42 5 -46 -13 Q-58 -16 -54 -36 L-50 -37 C-74 -133 77 -128 49 -37 Q60 -40 51 -18 L44 -10 L33 12 L39 37 Q100 54 102 75 A126 126 0 0 1 -102 75Z" />
        <text y="12" fill="#ffdb83" textAnchor="middle" fontSize="94" fontWeight="bold">?</text>
        <g fill="#fff5b1">
          <path d="M0 -23 Q2 -2 17 0 Q2 2 0 23 Q-2 2 -17 0 Q-2 -2 0 -23" transform="translate(-125 -80)" />
          <path d="M130 40 l4 17 14 4 -14 4 -4 17 -4 -17 -14 -4 14 -4zM105 -132 l3 11 10 3 -10 3 -3 11 -3 -11 -10 -3 10 -3z" />
        </g>
      </g>
    </svg>
  );
}

/** 5. Lähipäivien synttärit: enintään neljä (A ensin, sitten B), päivän vastaus pois, päivämääräjärjestyksessä. */
export function SynttariNostot({ lista, kalenteriHref }: { lista: Synttari[]; kalenteriHref: string }) {
  const { iso, paiva } = useTahdet();
  const vastaus = arvoitusPaivalle(iso).slug;
  /* Jos selaimen päivä on eri kuin palvelimen (ISR-välimuisti yön yli), päivämerkinnät eivät enää pidä → vain linkki. */
  const valitut = iso === paiva ? lista.filter((s) => s.slug !== vastaus).slice(0, 4).sort((a, b) => a.jarjestys - b.jarjestys) : [];
  return (
    <section className="tl-osio" aria-labelledby="tl-synt-h">
      <div className="tl-osio-otsake">
        <h2 id="tl-synt-h" className="tl-section">Lähipäivien synttärit</h2>
        <a className="tl-linkki" href={kalenteriHref}>Kaikki syntymäpäivät <span aria-hidden="true">→</span></a>
      </div>
      {valitut.length > 0 && (
        <ol className="tl-synt" data-maara={valitut.length}>
          {valitut.map((s) => (
            <li key={s.slug}>
              <a href={s.href}>
                <span className="tl-synt-kuva">
                  {s.kuva ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.kuva} alt="" loading="lazy" style={{ objectPosition: `50% ${s.kuvaY}%` }} />
                  ) : (
                    <span aria-hidden="true">{s.nimi.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}</span>
                  )}
                </span>
                <span className="tl-synt-pvm" data-tanaan={s.pvm === "Tänään" || undefined}>{s.pvm}</span>
                <span className="tl-synt-nimi">{s.nimi}</span>
                <span className="tl-synt-ika">{s.merkki}</span>
              </a>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** 7. Tähdet lähikuvassa: kuva ja nimi henkilösivulle, erillinen Pelaa visa -linkki vain julkaistuun visaan. */
export function Lahikuvassa({ lista }: { lista: Lahikuva[] }) {
  const { iso } = useTahdet();
  const vastaus = arvoitusPaivalle(iso).slug;
  const valitut = lista.filter((l) => l.slug !== vastaus).slice(0, 4);
  return (
    <div className="tl-solo">
      {valitut.map((l) => (
        <article key={l.slug} className="tl-solo-kortti">
          <a className="tl-solo-henkilo" href={l.href}>
            <span className="tl-pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.kuva} alt="" loading="lazy" style={{ objectPosition: `50% ${l.kuvaY}%` }} />
            </span>
            <span className="tl-solo-nimi">{l.nimi}</span>
          </a>
          <div className="tl-solo-teksti">
            <p>{l.koukku}</p>
            {l.visa && (
              <a className="tl-solo-visa" href={l.visa.href} aria-label={`Pelaa visa: ${l.nimi}`}>
                Pelaa visa · {l.visa.kysymyksia} kysymystä <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
