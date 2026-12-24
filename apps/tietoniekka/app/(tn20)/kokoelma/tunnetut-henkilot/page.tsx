// TÄHDET JA LEGENDAT (Tunnetut henkilöt 2.0) — esiversio 19.12.2026, toteutuspaketti Tahdet-ja-legendat-Claude-1.8
// (ALOITA.md + prototyyppi 1.7). Sama osoite ja samat hakukonemetatiedot kuin ennen (otsikkomuutos vain näkyvään
// h1:een). Pelaajan reitti ylhäältä alas: haku → Kuka olen? → Kuka kuvassa? → Tähtivisat → Lähipäivien synttärit →
// Pelaa tähdillä → Tähdet lähikuvassa → Selaa henkilöitä (ryhmät vanhoilla ankkureilla #osio-henkilot-<ryhmä>,
// A–Ö, kalenteri, muut pelit). Kaikki aiemmin linkitetyt henkilöt saavat tavallisen linkin ryhmälistoista.
// Edellinen toteutus (KokoelmaRunko + Synttarit + HenkiloHaku) on gitissä; lib/kokoelmat/henkilot.ts jää muiden
// sivujen käyttöön.
import "../../tahdet.css";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { jakoMeta } from "@/lib/jakoMeta";
import { getPageContent } from "@/lib/pageContent";
import Crumbs from "@/components/tn20/Crumbs";
import { KokoelmaLd } from "@/components/tn20/KokoelmaLd";
import { kokoelmanPelimuodot } from "@/lib/pelimuodot";
import { haeTahdet, type TahdetData } from "@/lib/tahdet/data";
import { SPRINTTI_NAUHA, TAHDET, TEEMAVISAT } from "@/lib/tahdet/sisalto";
import TahdetKehys from "@/components/tn20/tahdet/TahdetKehys";
import MiniPelit from "@/components/tn20/tahdet/MiniPelit";
import { KukaOlenKortti, Lahikuvassa, SynttariNostot, TahtiHaku } from "@/components/tn20/tahdet/KotiOsat";
import { runkoCond } from "@/components/tn20/runko/runkoFontti";

export const revalidate = 300; // synttärit ja päivän arvoitus päivittyvät; sama ISR kuin ennen

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tietoniekka.fi";

export async function generateMetadata(): Promise<Metadata> {
  const pc = await getPageContent("tunnetut-henkilot");
  const title = pc?.seo_title ?? "Tunnetut henkilöt — tietovisat";
  const description = pc?.seo_description ?? "Näyttelijät, artistit, urheilijat ja muut tutut kasvot — kuinka hyvin tunnet heidät?";
  const canonical = `${SITE_URL}/kokoelma/tunnetut-henkilot`;
  return { title, description, alternates: { canonical }, ...jakoMeta({ title, description, url: canonical, kuva: "/og/kokoelma/tunnetut-henkilot" }) };
}

/** Kuvanauha (proton rajaukset: --zoom ja --pos). */
function Nauha({ d, kuvat, eka }: { d: TahdetData; kuvat: Array<{ slug: string; zoom: number; pos: string }>; eka?: boolean }) {
  return (
    <span className="tl-art" aria-hidden="true">
      {kuvat.map((k) => {
        const t = d.tahdet[k.slug];
        return (
          <span key={k.slug} className="tl-pic" style={{ "--zoom": k.zoom, "--pos": k.pos } as CSSProperties}>
            {t?.kuva && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={t.kuva} alt="" loading={eka ? undefined : "lazy"} style={{ objectPosition: `50% ${t.kuvaY}%` }} />
            )}
          </span>
        );
      })}
    </span>
  );
}

/** Pelin lähde mittaukseen. Ei main-elementissä: pelin omat napit (TahdetKehys) eivät saa ylikirjoittaa lähdettä. */
const lahde = (lohko: "pelikortti" | "osio" | "upotus" | "loppu") => `kokoelma:tunnetut-henkilot:${lohko}`;

export default async function TahdetJaLegendat() {
  const d = await haeTahdet();
  if (!d) return <main style={{ padding: 32 }}>Ei tietokantayhteyttä.</main>;
  const pelit = kokoelmanPelimuodot("tunnetut-henkilot");
  const kasvoja = TAHDET.filter((t) => d.tahdet[t.slug]?.kuva).length;

  return (
    <main className={`tl ${runkoCond.variable}`}>
      <KokoelmaLd avain="tunnetut-henkilot" nimi="Tähdet ja legendat" polku="/kokoelma/tunnetut-henkilot" />
      <div className="tl-in">
        <Crumbs items={[{ label: "Kokoelmat", href: "/kokoelmat" }, { label: "Tähdet ja legendat" }]} />
        <TahdetKehys aineisto={{ tahdet: d.tahdet, sukunimet: d.sukunimet, paiva: d.paiva }}>
          {/* 1. Otsikko + haku */}
          <div className="tl-lid">
            <h1>Tähdet <em>&amp;</em> legendat</h1>
          </div>
          <TahtiHaku henkilot={d.haku} maara={d.henkiloita} />

          {/* 2. Kuka olen? */}
          <KukaOlenKortti />

          {/* 3. Kuka kuvassa? */}
          <a className="tl-sprint" href="#peli-kuka-kuvassa" data-tn-entry={lahde("pelikortti")}>
            <Nauha d={d} kuvat={SPRINTTI_NAUHA} eka />
            <span className="tl-copy">
              <small>⚡ Nopeuspeli</small>
              <span className="tl-h3">Kuka kuvassa?</span>
              <span className="tl-p">Kymmenen kasvoa. Neljä sekuntia per kuva. Ehditkö tunnistaa kaikki?</span>
            </span>
            <span className="tl-cta">Pelaa sprintti →</span>
          </a>

          {/* 4. Tähtivisat */}
          <h2 className="tl-section">Tähtivisat</h2>
          <div className="tl-tiles" data-tn-entry={lahde("osio")}>
            {TEEMAVISAT.map((t) => (
              <a key={t.slug} id={t.slug} className="tl-tile" href={`#peli-teema-${t.slug}`} style={{ "--rim": t.vari, "--wash": t.tausta } as CSSProperties}>
                <Nauha d={d} kuvat={t.kuvat} />
                <span className="tl-copy">
                  <small>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.ikoni} /></svg>
                    {t.kategoria}
                  </small>
                  <span className="tl-h3">{t.nimi}</span>
                  <span className="tl-p">{t.koukku}</span>
                  <span className="tl-meta">{t.kysymykset.length} kysymystä<span aria-hidden="true">→</span></span>
                </span>
              </a>
            ))}
          </div>
          <a className="tl-long" href="#peli-kaikki-kasvot" data-tn-entry={lahde("osio")}>
            Kaikki {kasvoja} kasvoa ilman kelloa <span>Pelaa →</span>
          </a>

          {/* 5. Lähipäivien synttärit */}
          <div data-tn-entry={lahde("osio")}><SynttariNostot lista={d.synttarit} kalenteriHref={d.kalenteriHref} /></div>

          {/* 6. Pelaa tähdillä */}
          <h2 className="tl-section">Pelaa tähdillä</h2>
          <div data-tn-entry={lahde("upotus")}><MiniPelit /></div>

          {/* 7. Tähdet lähikuvassa */}
          <h2 className="tl-section">Tähdet lähikuvassa</h2>
          <div data-tn-entry={lahde("osio")}><Lahikuvassa lista={d.lahikuva} /></div>

          {/* 8. Selaa henkilöitä — vanhat ryhmäankkurit (#osiot, #osio-henkilot-<ryhmä>) säilyvät */}
          <section className="tl-selaa" aria-labelledby="tl-selaa-h" data-tn-entry={lahde("loppu")}>
            <h2 id="tl-selaa-h" className="tl-section">Selaa henkilöitä</h2>
            <nav id="osiot" className="tl-chipit" aria-label="Ryhmät">
              {d.ryhmat.map((g) => (
                <a key={g.key} className="tl-chip" href={`#osio-henkilot-${g.key}`}>{g.nimi}</a>
              ))}
              <a className="tl-chip" href="/henkilot">A–Ö</a>
              <a className="tl-chip" href={d.kalenteriHref}>Syntymäpäivät</a>
            </nav>
            {d.ryhmat.map((g) => (
              <details key={g.key} id={`osio-henkilot-${g.key}`} className="tl-ryhma">
                <summary>
                  <span>{g.nimi}</span>
                  <span className="tl-ryhma-n">{g.henkilot.length}</span>
                </summary>
                <ul>
                  {g.henkilot.map((h) => <li key={h.href}><a href={h.href}>{h.nimi}</a></li>)}
                </ul>
              </details>
            ))}
            {pelit.length > 0 && (
              <ul className="tl-muut-pelit">
                {pelit.map((p) => (
                  <li key={p.slug}><a className="tl-long" href={p.href}>{p.nimi} <span>Pelaa →</span></a></li>
                ))}
              </ul>
            )}
          </section>
        </TahdetKehys>
      </div>
    </main>
  );
}
