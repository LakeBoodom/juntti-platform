"use client";
// KAKSI TOTTA, YKSI TARUA — kierros (Heikki 5.12.2026, Euroviisut ensin). Kymmenen korttia: aihe ja kolme väitettä,
// joista yksi on tarua. Pelaaja napauttaa tarun → kaikki väitteet paljastuvat (Totta/Tarua) ja tarun kohdalle tulee
// oikea versio. Eteneminen napista, koska oikaisu luetaan (ei ajastinta kuten Kumpi?:ssa).
// Pelikehys: Pelipalkki (nimi, teema, kortti n/10), PeliAloitus + Näin pelaat, PeliTulos + Jakoalue (PELINÄKYMÄSÄÄNNÖT).
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PeliAloitus from "@/components/tn20/pelikehys/PeliAloitus";
import PeliTulos from "@/components/tn20/pelikehys/PeliTulos";
import { jaaPeliTeksti, tulosjakoteksti } from "@/lib/korttinimi";
import { kirjaaValmis } from "@/lib/jakoseuranta";
import { kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import type { Pelimuoto } from "@/lib/pelimuodot";
import type { KtKortti } from "@/lib/kaksitotta/tyypit";
import "./kaksitotta.css";

const NIMI = "Kaksi totta, yksi tarua";
const KIRJAIMET = ["A", "B", "C"] as const;

function plausible(tapahtuma: string, props?: Record<string, string | number>) {
  try {
    (window as unknown as { plausible?: (e: string, o?: object) => void }).plausible?.(tapahtuma, props ? { props } : undefined);
  } catch {
    /* ei Plausiblea */
  }
}

/** Pisimmän sanan merkkimäärä (KORTTISÄÄNTÖ: otsikon koko lasketaan siitä). */
const pisinSana = (t: string) => Math.max(...t.split(/\s+/).map((w) => w.length));

export default function KaksiTottaClient({
  kortit,
  teema,
  siemen,
  polku,
  seuraavat,
  kaverinOikein,
  alkuKortti = null,
  alkuValinta = null,
}: {
  kortit: KtKortti[];
  teema: { slug: string; nimi: string; koti: { href: string; nimi: string } };
  siemen: string;
  polku: string;
  seuraavat: Pelimuoto[];
  /** Haastelinkki (?sarja=…&oikein=n): kaverin tulos samasta kierroksesta. */
  kaverinOikein: number | null;
  /** Kokoelman bannerin kortti (tarun fakta-id): pysyy jaetussa linkissä, jotta kaveri saa saman kierroksen. */
  alkuKortti?: string | null;
  /** Bannerissa tehty valinta (0–2): peli alkaa ensimmäisen kortin paljastuksesta ilman aloitusnäkymää. */
  alkuValinta?: number | null;
}) {
  const n = kortit.length;
  const [vaihe, setVaihe] = useState<"aloitus" | "peli" | "tulos">(alkuValinta !== null ? "peli" : "aloitus");
  const [i, setI] = useState(0);
  const [valinnat, setValinnat] = useState<number[]>(alkuValinta !== null ? [alkuValinta] : []);
  const [ilmoitus, setIlmoitus] = useState("");
  const seuraavaRef = useRef<HTMLButtonElement>(null);
  const vaitteetRef = useRef<HTMLDivElement>(null);
  const k = kortit[Math.min(i, n - 1)];
  const valinta = valinnat[i];
  const auki = valinta !== undefined;
  const oikein = valinnat.filter((v, j) => v === kortit[j].taru).length;

  const aloita = () => {
    setVaihe("peli");
    plausible("kt_start", { teema: teema.slug });
    window.scrollTo({ top: 0 });
  };

  const valitse = (ix: number) => {
    if (auki) return;
    const uudet = [...valinnat];
    uudet[i] = ix;
    setValinnat(uudet);
    const taru = k.vaitteet[k.taru];
    setIlmoitus(`${ix === k.taru ? "Oikein, löysit tarun." : "Väärin, tämä oli totta."} Tarua oli: ${taru.teksti} Oikeasti: ${taru.oikaisu}`);
  };

  const seuraava = useCallback(() => {
    setIlmoitus("");
    if (i + 1 >= n) {
      setVaihe("tulos");
      const tulos = valinnat.filter((v, j) => v === kortit[j].taru).length;
      plausible("kt_finish", { teema: teema.slug, tulos });
      void kirjaaPelimuotoPeli({ pelimuoto: "kaksi_totta", avain: teema.slug, oikein: tulos, yhteensa: n });
      try { kirjaaValmis(); } catch { /* jakoseuranta ei estä peliä */ }
      window.scrollTo({ top: 0 });
      return;
    }
    setI(i + 1);
    window.scrollTo({ top: 0 });
  }, [i, n, teema.slug, valinnat, kortit]);

  // Paljastuksen jälkeen fokus etenemisnappiin (näppäimistö ja ruudunlukija); uudessa kortissa ensimmäiseen väitteeseen.
  useEffect(() => {
    if (vaihe !== "peli") return;
    if (auki) seuraavaRef.current?.focus({ preventScroll: true });
    else if (i > 0) vaitteetRef.current?.querySelector<HTMLElement>(".kt-vaite")?.focus({ preventScroll: true });
  }, [auki, i, vaihe]);

  // Oikaisu näkyviin: alareunaan tarttuva nappirivi peittää pienellä ruudulla (375 × 667, pitkät väitteet) tarun
  // oikean version, joten vieritetään se rivin yläpuolelle.
  useLayoutEffect(() => {
    if (!auki) return;
    const oikaisu = document.querySelector<HTMLElement>(".kt-vaite.taru .kt-oikaisu");
    const ala = document.querySelector<HTMLElement>(".kt-ala");
    if (!oikaisu || !ala) return;
    const raja = window.innerHeight - ala.offsetHeight;
    const yli = oikaisu.getBoundingClientRect().bottom + 12 - raja;
    if (yli > 0) window.scrollBy({ top: yli, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [auki]);

  // Bannerista tultaessa peli alkoi suoraan paljastuksesta: aloitus kirjataan ja tulos kerrotaan ruudunlukijalle.
  useEffect(() => {
    if (alkuValinta === null) return;
    plausible("kt_start", { teema: teema.slug, lahde: "banneri" });
    const k0 = kortit[0];
    const taru = k0.vaitteet[k0.taru];
    setIlmoitus(`${alkuValinta === k0.taru ? "Oikein, löysit tarun." : "Väärin, tämä oli totta."} Tarua oli: ${taru.teksti} Oikeasti: ${taru.oikaisu}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => setOrigin(location.origin), []);

  const sr = <h1 className="pk-sr">{NIMI}: {teema.nimi}</h1>;

  if (vaihe === "aloitus") {
    return (
      <PeliKehys iho="tumma" className="kt">
        <Pelipalkki iho="tumma" peli={NIMI} muunnelma={teema.nimi} koti={teema.koti} />
        <main id="main" className="kt-aloitus">
          <PeliAloitus
            otsikko={<>{NIMI} <span className="kt-h1-teema">{teema.nimi}</span></>}
            pisinSana={Math.max(pisinSana(NIMI), pisinSana(teema.nimi))}
            lause={kaverinOikein !== null ? `Kaverisi sai ${kaverinOikein}/${n}. Pelaa sama kierros.` : null}
            toiminto={<button type="button" className="tn-cta-lime kt-cta" onClick={aloita}>Aloita</button>}
            nainPelaat={[
              { merkki: "3", otsikko: "Kolme väitettä", teksti: "Jokaisesta aiheesta kerrotaan kolme asiaa." },
              { merkki: "1", otsikko: "Yksi on tarua", teksti: "Kaksi väitettä on totta. Napauta se, joka ei ole." },
              { merkki: String(n), otsikko: `${n} korttia`, teksti: "Väärän väitteen kohdalla näet, miten asia oikeasti meni." },
            ]}
          />
        </main>
      </PeliKehys>
    );
  }

  if (vaihe === "tulos") {
    const korttiParam = alkuKortti ? `&kortti=${encodeURIComponent(alkuKortti)}` : "";
    const url = origin ? `${origin}${polku}?sarja=${encodeURIComponent(siemen)}${korttiParam}&oikein=${oikein}` : null;
    const peliNimi = `${NIMI}: ${teema.nimi}`;
    return (
      <PeliKehys iho="tumma" className="kt">
        <Pelipalkki iho="tumma" peli={NIMI} muunnelma={teema.nimi} koti={teema.koti} />
        <main id="main" className="kt-tulos">
          <PeliTulos
            luku={`${oikein}/${n}`}
            yksikko="oikein"
            lause={kaverinOikein !== null ? `Kaverisi sai ${kaverinOikein}/${n}.` : undefined}
            lisa={
              <ol className="kt-rivi" aria-label="Kortit">
                {kortit.map((x, j) => {
                  const ok = valinnat[j] === x.taru;
                  return (
                    <li key={x.aihe} className={ok ? "ok" : "ng"}>
                      <span aria-hidden="true">{ok ? "✓" : "✗"}</span>
                      <span className="pk-sr">{x.nimi}: {ok ? "oikein" : "väärin"}</span>
                    </li>
                  );
                })}
              </ol>
            }
            jako={{
              teksti: oikein > 0 ? tulosjakoteksti(peliNimi, `sain ${oikein}/${n} oikein`) : jaaPeliTeksti(peliNimi),
              url,
              natiiviOtsikko: peliNimi,
              onJaettu: (kanava) => plausible("kt_share", { kanava, teema: teema.slug }),
            }}
            seuraavat={seuraavat}
            toiminnot={[
              { teksti: "Uusi kierros", href: polku },
              { teksti: `Kaikki ${teema.koti.nimi}-pelit`, href: teema.koti.href },
            ]}
          />
        </main>
      </PeliKehys>
    );
  }

  const osui = auki && valinta === k.taru;
  return (
    <PeliKehys iho="tumma" className="kt">
      <Pelipalkki iho="tumma" peli={NIMI} muunnelma={teema.nimi} koti={teema.koti} tila={`${i + 1}/${n}`} pelissa paluuNuoli />
      {sr}
      <main id="main" className={`kt-paa${auki ? " auki" : ""}`}>
        <section className="kt-kortti" key={i} aria-labelledby="kt-nimi">
          <h2 id="kt-nimi" className="kt-nimi" style={{ "--kt-lw": pisinSana(k.nimi) } as CSSProperties}>{k.nimi}</h2>
          <p className="kt-tarkenne">{k.tarkenne}</p>
          <p className="kt-kysymys" id="kt-kys">Mikä on tarua?</p>
          <div className="kt-vaitteet" ref={vaitteetRef} role="group" aria-labelledby="kt-kys">
            {k.vaitteet.map((v, ix) => {
              const tila = !auki ? "" : !v.tosi ? (osui ? "taru loydetty" : "taru") : valinta === ix ? "ohi" : "totta";
              return (
                <button
                  key={ix}
                  type="button"
                  className={`kt-vaite ${tila}`.trim()}
                  aria-disabled={auki || undefined}
                  onClick={() => valitse(ix)}
                >
                  <span className="kt-merkki" aria-hidden="true">{auki ? (v.tosi ? "✓" : "✗") : KIRJAIMET[ix]}</span>
                  <span className="kt-runko">
                    {auki ? <span className="kt-leima">{v.tosi ? "Totta" : "Tarua"}</span> : null}
                    <span className="kt-teksti">{v.teksti}</span>
                    {auki && !v.tosi && v.oikaisu ? (
                      <span className="kt-oikaisu"><b>Oikeasti:</b> {v.oikaisu}</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        <div className="kt-ala">
          {auki ? (
            <>
              <p className={`kt-palaute ${osui ? "ok" : "ng"}`} aria-hidden="true">
                <span>{osui ? "✓" : "✗"}</span>
                {osui ? "Löysit tarun" : "Ohi"}
              </p>
              <button type="button" ref={seuraavaRef} className="tn-cta-lime kt-cta" onClick={seuraava}>
                {i + 1 < n ? "Seuraava" : "Katso tulos"}
              </button>
            </>
          ) : null}
        </div>
        <p className="pk-sr" aria-live="polite">{ilmoitus}</p>
      </main>
    </PeliKehys>
  );
}
