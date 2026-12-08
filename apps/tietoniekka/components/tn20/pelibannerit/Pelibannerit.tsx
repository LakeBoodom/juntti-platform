// PELIBANNERIT — kokoelmasivun pelimuodot näyttävästi (Heikki 8.12.2026, CD "Euroviisuhub – pelimuotojen bannerit").
// Ensimmäisenä Euroviisuissa; tehty yleiseksi, jotta sama malli käy muihin kokoelmiin.
//   HeroPeliPromo    heron kuvan alareunaan yksi peli (otsikko, selitysrivi, lime-CTA). Ei heading-elementti: h1 on heron.
//   KaksiTottaBanneri oikea päivän kortti; väitteen napautus avaa pelin samalla kortilla, valinta tehtynä.
//   KumpiBanneri     päivän kierroksen ensimmäinen kysymys; vaihtoehdon napautus avaa kierroksen vastaus valmiina.
//   JarjestaBanneri  pakat riveinä, jokainen rivi vie suoraan pakkaan (ei hubin kautta).
// Lime vain heron CTA:ssa; bannereiden toiminnot ovat tekstilinkkejä kokoelman korostusvärillä (--rk-acc).
// Palvelinkomponentteja: pelkkiä linkkejä, ei selain-JS:ää. Tyylit pelibannerit.css (KORTTISÄÄNTÖ-mitat siellä).
import type { CSSProperties, ReactNode } from "react";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import "./pelibannerit.css";

const Nuoli = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/** Heron yläreunan rivi: "Olet Euroviisut-kokoelmassa: 15 visaa ja 4 peliä." */
export function KokoelmaMaarat({ nimi, visoja, peleja }: { nimi: string; visoja: number; peleja: number }) {
  const visat = `${visoja} ${visoja === 1 ? "visa" : "visaa"}`;
  const pelit = peleja > 0 ? ` ja ${peleja} ${peleja === 1 ? "peli" : "peliä"}` : "";
  return (
    <>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
      <span>Olet {nimi}-kokoelmassa: {visat}{pelit}.</span>
    </>
  );
}

export function HeroPeliPromo({ href, kuvake, peli, otsikko, rivi, cta, merkki }: {
  href: string;
  kuvake: string;
  peli: string;
  /** Iso promootsikko (span, ei heading). */
  otsikko: string;
  rivi: string;
  cta: string;
  /** Koristemerkki kuvan oikeaan reunaan (Mikä maa?: kysymysmerkki). */
  merkki?: ReactNode;
}) {
  return (
    <>
      {merkki && <span className="pb-promo-merkki" aria-hidden="true">{merkki}</span>}
      <a className="pb-promo" href={href} data-tn-entry={`kokoelma-promo:${peli}`}>
        <span className="pb-promo-peli">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={kuvake} alt="" width={44} height={44} />
          <span>{peli}</span>
        </span>
        <span className="pb-promo-otsikko" style={{ "--lw": pisinSana(otsikko) } as CSSProperties}>{katko(otsikko, true)}</span>
        <span className="pb-promo-rivi">{rivi}</span>
        <span className="tn-cta-lime pb-promo-cta">{cta} <Nuoli /></span>
      </a>
    </>
  );
}

/* ─── Kaksi totta, yksi tarua ─────────────────────────────────────────────────────────────────────────────────────── */

export function KaksiTottaBanneri({ peli, nimi, tarkenne, vaitteet, href, kierrosHref }: {
  peli: string;
  nimi: string;
  tarkenne: string;
  vaitteet: string[];
  /** Väitteen linkki (valinta 1–3). */
  href: (valinta: number) => string;
  kierrosHref: string;
}) {
  return (
    <article className="pb-banneri pb-kt" aria-labelledby="pb-kt-h">
      <div className="pb-kt-paa">
        <span className="pb-peli">{peli}</span>
        <h3 id="pb-kt-h" className="pb-h3">{katko("Yksi näistä on tarua. Mikä?", true)}</h3>
        <p className="pb-kt-aihe">{nimi} <span>· {tarkenne}</span></p>
      </div>
      <ol className="pb-kt-vaitteet">
        {vaitteet.map((v, i) => (
          <li key={i}>
            <a className="pb-kt-vaite" href={href(i + 1)} data-tn-entry="kokoelma-banneri:kaksi-totta">
              <span className="pb-kt-nro" aria-hidden="true">{i + 1}</span>
              <span>{v}</span>
            </a>
          </li>
        ))}
      </ol>
      <a className="pb-linkki pb-kt-kierros" href={kierrosHref}>Pelaa koko kierros <Nuoli /></a>
    </article>
  );
}

/** "Esittäjä: Kappale" → esittäjä isolla, kappale pienemmällä alla (nimet ovat pitkiä: "Markku Aro ja Koivistonsisaret"). */
function Vaihtoehto({ nimi, href }: { nimi: string; href: string }) {
  const i = nimi.indexOf(": ");
  const paa = i > 0 ? nimi.slice(0, i) : nimi;
  const lisa = i > 0 ? nimi.slice(i + 2) : null;
  return (
    <a className="pb-kumpi-vaihtoehto" href={href} data-tn-entry="kokoelma-banneri:kumpi" style={{ "--lw": pisinSana(paa) } as CSSProperties}>
      <span className="pb-kumpi-nimi">{paa}</span>
      {lisa && <span className="pb-kumpi-lisa">{lisa}</span>}
    </a>
  );
}

/* ─── Kumpi? ──────────────────────────────────────────────────────────────────────────────────────────────────────── */

export function KumpiBanneri({ peli, kysymys, vaihtoehdot, href, kierrosHref, kuva }: {
  peli: string;
  /** Kysymys osina: avainsana korostetaan kuten pelissä. */
  kysymys: { ennen: string; avain: string; jalkeen: string };
  vaihtoehdot: [string, string];
  href: (valinta: 1 | 2) => string;
  kierrosHref: string;
  kuva: string;
}) {
  const teksti = `${kysymys.ennen}${kysymys.avain}${kysymys.jalkeen}`;
  return (
    <article className="pb-banneri pb-kumpi" aria-labelledby="pb-kumpi-h">
      <span className="pb-kumpi-kuva" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={kuva} alt="" loading="lazy" width={800} height={450} />
      </span>
      <div className="pb-kumpi-teksti">
        <span className="pb-peli">{peli}</span>
        <h3 id="pb-kumpi-h" className="pb-h3" style={{ "--lw": pisinSana(teksti) } as CSSProperties}>
          {kysymys.ennen}<span className="pb-avain">{kysymys.avain}</span>{kysymys.jalkeen}
        </h3>
        <div className="pb-kumpi-vaihtoehdot">
          <Vaihtoehto nimi={vaihtoehdot[0]} href={href(1)} />
          <span className="pb-vs" aria-hidden="true">VS</span>
          <Vaihtoehto nimi={vaihtoehdot[1]} href={href(2)} />
        </div>
        <a className="pb-linkki" href={kierrosHref}>Pelaa koko kierros <Nuoli /></a>
      </div>
    </article>
  );
}

/* ─── Järjestä ────────────────────────────────────────────────────────────────────────────────────────────────────── */

export function JarjestaBanneri({ peli, otsikko, pakat }: {
  peli: string;
  otsikko: string;
  pakat: Array<{ slug: string; nimi: string; kuva: string; href: string }>;
}) {
  return (
    <article className="pb-banneri pb-jarj" aria-labelledby="pb-jarj-h">
      <span className="pb-peli pb-peli--kulta">{peli} · {pakat.length} {pakat.length === 1 ? "pakka" : "pakkaa"}</span>
      <h3 id="pb-jarj-h" className="pb-h3" style={{ "--lw": pisinSana(otsikko) } as CSSProperties}>{katko(otsikko, true)}</h3>
      <ol className="pb-jarj-pakat">
        {pakat.map((p, i) => (
          <li key={p.slug}>
            <a className="pb-jarj-pakka" href={p.href} data-tn-entry={`kokoelma-banneri:jarjesta:${p.slug}`}>
              <span className="pb-jarj-nro" aria-hidden="true">{i + 1}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.kuva} alt="" loading="lazy" width={128} height={72} />
              <span className="pb-jarj-nimi">{p.nimi}</span>
              <span className="pb-jarj-nuoli" aria-hidden="true"><Nuoli /></span>
            </a>
          </li>
        ))}
      </ol>
    </article>
  );
}

/** Bannerit yhdessä ruudukossa: mobiilissa allekkain, desktopilla ensimmäinen koko leveydeltä ja loput rinnakkain. */
export function Pelibannerit({ children }: { children: ReactNode }) {
  return <div className="pb-ruudukko">{children}</div>;
}
