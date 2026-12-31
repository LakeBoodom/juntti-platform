"use client";
// ÄLYPELIT 1.0 — hubin selainosa: Älypassi, pelattujen siirto loppuun ja niiden tulos, päivän vaihtuminen keskiyöllä,
// paluu selaimen muistista (pageshow) ja nostojen mittaus. Nostojen sisältö (kuva + teksti) tulee palvelimelta valmiina
// solmuina, joten vastaukset eivät kulje selaimelle hubissa.
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { helsinginPaiva } from "@/lib/aika";
import { alypelitNyt, alyHref, passinKoko } from "@/lib/alypelit/pelit";
import { ALYPASSI_TAPAHTUMA, alypassinMerkinnat, type AlyMerkinta } from "@/lib/alypelit/passi";
import { KAHVISUDOKU_TAPAHTUMA, sudokunTila } from "@/lib/alypelit/kahvisudoku/tallenne";
import { kirjaaAly } from "@/lib/alypelit/mittaus";
import { nahdyt, valitseVapaa } from "@/lib/alypelit/nahdyt";
import { SANAETSIVA_TAPAHTUMA, pelinTila, type PelinTila } from "@/lib/alypelit/sanaetsiva/tila";
import type { AlyPeli, SokkeloTaso } from "@/lib/alypelit/tyypit";
import { SANAETSIVA } from "@/lib/alypelit/sanaetsiva/asetukset";
import AlyDialogi from "./AlyDialogi";

export type HubKortti = {
  peli: AlyPeli;
  nimi: string;
  vari: string;
  merkki: string;
  otsikko: string;
  kysymys: string;
  href: string;
  cta: string;
  teaser: ReactNode;
  /** Vaihda aihetta (järjestyspelit) tai tasot (Sanasokkelo). */
  vaihda?: { href: string; teksti: string; vapaat?: string[]; nykyinen?: string } | null;
  tasot?: { id: SokkeloTaso; nimi: string; href: string }[];
  /** Hyllyn kortti yhteisenä pelipromona, palvelimella piirretty jokaiseen tilaan. */
  promo?: Record<"uusi" | PelinTila, ReactNode>;
};

export default function AlypelitHub({ paiva, paivaTeksti, nosto, kortit }: { paiva: string; paivaTeksti: string; nosto: HubKortti; kortit: HubKortti[] }) {
  const router = useRouter();
  const [m, setM] = useState<Partial<Record<AlyPeli, AlyMerkinta>>>({});
  const [sana, setSana] = useState<PelinTila | null>(null);
  const [passi, setPassi] = useState(false);
  const [sudoku, setSudoku] = useState<"uusi" | "kesken" | "tehty">("uusi");
  /* Toinen tehtävä: selain valitsee pelaamattoman vapaan (vasta mountin jälkeen → ei hydraatioeroa). */
  const [selain, setSelain] = useState(false);
  useEffect(() => setSelain(true), []);
  const vaihdaHref = (v: NonNullable<HubKortti["vaihda"]>, peli: AlyPeli) => {
    if (!selain || !v.vapaat?.length) return v.href;
    const x = valitseVapaa(v.vapaat, nahdyt(peli), v.nykyinen ?? "", Math.random());
    return x ? `${v.href}&v=${encodeURIComponent(x)}` : v.href;
  };

  useEffect(() => {
    const lue = () => { setM(alypassinMerkinnat()); setSana(pelinTila(helsinginPaiva().iso)); setSudoku(sudokunTila(paiva)?.tila ?? "uusi"); };
    lue();
    if (window.location.hash === "#passi") setPassi(true);
    const tarkista = () => {
      if (document.hidden) return;
      if (helsinginPaiva().iso !== paiva) router.refresh();
      lue();
    };
    const sivu = (e: PageTransitionEvent) => { if (e.persisted) tarkista(); };
    window.addEventListener(ALYPASSI_TAPAHTUMA, lue);
    window.addEventListener(KAHVISUDOKU_TAPAHTUMA, lue);
    window.addEventListener(SANAETSIVA_TAPAHTUMA, lue);
    window.addEventListener("storage", lue);
    document.addEventListener("visibilitychange", tarkista);
    window.addEventListener("pageshow", sivu);
    /* Näkyvissä pidetty sivu keskiyön yli: tarkistus kerran minuutissa (piilossa olleen tarkistaa visibilitychange). */
    const ajastin = window.setInterval(tarkista, 60_000);
    kirjaaAly("nosto_naytto", { peli: nosto.peli, lahde: "hubi" });
    return () => {
      window.clearInterval(ajastin);
      window.removeEventListener(ALYPASSI_TAPAHTUMA, lue);
      window.removeEventListener(KAHVISUDOKU_TAPAHTUMA, lue);
      window.removeEventListener(SANAETSIVA_TAPAHTUMA, lue);
      window.removeEventListener("storage", lue);
      document.removeEventListener("visibilitychange", tarkista);
      window.removeEventListener("pageshow", sivu);
    };
  }, [paiva, router, nosto.peli]);

  /* Passin koko pelilistasta sivun päivänä. */
  const koko = passinKoko(paiva);
  const pelattu = Object.keys(m).length;
  /* Pelattujen nostot loppuun (vakaa järjestys muuten). */
  const jarjestys = [...kortit].sort((a, b) => Number(!!m[a.peli]) - Number(!!m[b.peli]));
  const tulos = (p: AlyPeli) => {
    const x = m[p];
    if (!x) return null;
    if (p === "sanaetsiva") return "✓ Tehty tänään";
    if (p === "sanasokkelo") return `✓ Ratkaistu ${Object.keys(x.tasot ?? {}).length}/3 tasoa`;
    if (p === "kerrostalokyttaaja") {
      const n = Object.keys(x.tasot ?? {}).length;
      return n ? `✓ Ratkaistu ${n}/3 tasoa` : "✓ Ratkaistu";
    }
    if (p === "kahvisudoku") return "✓ Ratkaistu";
    return `✓ Pelattu · ${x.tulos}${x.paivan ? "" : ` · ${x.aihe}`}`;
  };

  return (
    <>
      <div className="aly-yla">
        <h1 className="aly-h1">Älypelit</h1>
        <div className="aly-paiva">
          <span>{paivaTeksti} · {pelattu}/{koko} pelattu</span>
          <button type="button" className="aly-passi-nappi" onClick={() => { setPassi(true); kirjaaAly("passi_avaus", { passi: pelattu }); }}>
            Älypassi {pelattu}/{koko}
          </button>
        </div>
      </div>

      <a className="aly-nosto" href={nosto.href} style={{ ["--c" as string]: nosto.vari }} onClick={() => kirjaaAly("nosto_avaus", { peli: nosto.peli, lahde: "nosto" })}>
        <div className="aly-nosto-kuva">{nosto.teaser}</div>
        <div className="aly-nosto-teksti">
          <p className="aly-merkki">Päivän pulma{nosto.merkki && <> <span aria-hidden="true">&nbsp;/&nbsp;</span> {nosto.merkki}</>}</p>
          <h2 data-tavut={nosto.otsikko.includes("\u00AD") || undefined}>{nosto.otsikko}</h2>
          <p>{nosto.kysymys}</p>
          {tulos(nosto.peli) && <p className="aly-kortti-tulos">{tulos(nosto.peli)}</p>}
          <span className="aly-cta">{nosto.peli === "sanaetsiva" && sana ? SANAETSIVA.kehote[sana] : m[nosto.peli] ? "Pelaa uudelleen" : nosto.cta}</span>
        </div>
      </a>
      {(nosto.vaihda || nosto.tasot) && (
        <div className="aly-napit">
          {nosto.tasot?.map((x) => <a key={x.id} className="aly-taso" href={x.href}>{m[nosto.peli]?.tasot?.[x.id] ? "✓ " : ""}{x.nimi}</a>)}
          {nosto.vaihda && <a className="aly-linkki" href={vaihdaHref(nosto.vaihda, nosto.peli)}>{nosto.vaihda.teksti} ›</a>}
        </div>
      )}

      <h2 className="aly-h2">Muut päivän pelit</h2>
      <section className="aly-hylly" aria-label="Muut päivän pelit">
        {jarjestys.map((k) => k.promo ? (
          <div key={k.peli} className="aly-promo" onClick={(e) => { if ((e.target as Element).closest("a")) kirjaaAly("kortti_avaus", { peli: k.peli, lahde: "hubi" }); }}>{k.promo[k.peli === "kahvisudoku" ? sudoku : sana ?? "uusi"]}</div>
        ) : (
          <article key={k.peli} className="aly-kortti" style={{ ["--c" as string]: k.vari }}>
            <a href={k.href} onClick={() => kirjaaAly("kortti_avaus", { peli: k.peli, lahde: "hubi" })}>
              <div className="aly-kortti-kuva">
                {k.teaser}
                <span className="aly-pelaa" aria-hidden="true">{m[k.peli] ? "✓" : "▶"}</span>
              </div>
              <div className="aly-kortti-teksti">
                {k.merkki && <p className="aly-merkki">{k.merkki}</p>}
                <h3 data-tavut={k.otsikko.includes("\u00AD") || undefined}>{k.otsikko}</h3>
                {tulos(k.peli) ? <p className="aly-kortti-tulos">{tulos(k.peli)}</p> : <p className="aly-kortti-kysymys">{k.kysymys}</p>}
              </div>
            </a>
            {(k.vaihda || k.tasot) && (
              <div className="aly-kortti-ala">
                {k.tasot ? (
                  <div className="aly-tasot">
                    {k.tasot.map((x) => <a key={x.id} className="aly-taso" href={x.href}>{m[k.peli]?.tasot?.[x.id] ? "✓ " : ""}{x.nimi}</a>)}
                  </div>
                ) : (
                  <a className="aly-linkki" href={vaihdaHref(k.vaihda!, k.peli)}>{k.vaihda!.teksti} ›</a>
                )}
              </div>
            )}
          </article>
        ))}
      </section>

      <AlyDialogi auki={passi} sulje={() => setPassi(false)} otsikko={`Älypassi ${pelattu}/${koko}`} ala={`Tänään · ${paivaTeksti}`}>
        <p>Pelaa jokainen peli loppuun kerran. Myös itse valittu aihe lasketaan. Merkinnät säilyvät tässä selaimessa Suomen keskiyöhön asti.</p>
        {alypelitNyt(paiva).map((p) => {
          const x = m[p.id];
          const k = [nosto, ...kortit].find((y) => y.peli === p.id);
          return (
            <a key={p.id} className={`aly-passirivi${x ? " on-pelattu" : ""}`} href={k?.href ?? alyHref(p.id)}>
              <span><small>{p.nimi}</small>{p.id === "kerrostalokyttaaja" || p.id === "sanaetsiva" || p.id === "kahvisudoku" ? k?.kysymys : k?.otsikko}{p.id === "sanasokkelo" && x?.tasot ? ` · ${Object.keys(x.tasot).length}/3 tasoa` : ""}</span>
              <strong>{x ? p.id === "kerrostalokyttaaja" || p.id === "kahvisudoku" ? "✓ Ratkaistu" : `✓ ${x.tulos}` : "Pelaa →"}</strong>
            </a>
          );
        })}
      </AlyDialogi>
    </>
  );
}
