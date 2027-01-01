"use client";
// KAKSI TOTTA, YKSI TARUA — kierros (Heikki 5.12.2026, Euroviisut ensin). Kymmenen korttia: aihe ja kolme väitettä,
// joista yksi on tarua. Pelaaja napauttaa tarun → kaikki väitteet paljastuvat (Totta/Tarua) ja tarun kohdalle tulee
// oikea versio. Eteneminen napista, koska oikaisu luetaan (ei ajastinta kuten Kumpi?:ssa).
// Pelikehys: Pelipalkki (nimi, teema, kortti n/10), PeliAloitus + Näin pelaat, PeliTulos + JaaPainike (PELINÄKYMÄSÄÄNNÖT).
import MuutAiheet, { type AiheLinkki } from "@/components/tn20/luettelo/MuutAiheet";
import { useNaytaTulos } from "@/lib/naytaTulos";
import { TIETOPELIT_LINKKI, TIETOPELIT_SIVU } from "@/lib/tietopelit/osoite";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PeliAloitus from "@/components/tn20/pelikehys/PeliAloitus";
import PeliTulos from "@/components/tn20/pelikehys/PeliTulos";
import { tulosjakoteksti } from "@/lib/korttinimi";
import { kirjaaValmis } from "@/lib/jakoseuranta";
import { kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import type { KtKortti } from "@/lib/kaksitotta/tyypit";
import "./kaksitotta.css";
import { PeliAlue, PeliEteneminen, PeliMedia, PeliKysymys, Vaihtoehdot, Vaihtoehto, PeliPalaute, usePalauteNakyviin, type Askel, type VaihtoehtoTila } from "@/components/tn20/peli15/Peli15";
import { kirjaaAloitus } from "@/lib/pelimittaus";
import { pelinKoti } from "@/lib/peliperheet";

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
  aiheet,
  jatko,
  kaverinOikein,
  alkuKortti = null,
  alkuValinta = null,
}: {
  kortit: KtKortti[];
  teema: { slug: string; nimi: string; koti: { href: string; nimi: string }; kuva?: string | null };
  siemen: string;
  polku: string;
  /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen). */ jatko: ReactNode;
  /** Pelaa toinen aihe (lib/tietopelit/toinenAihe). */ aiheet: AiheLinkki[];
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

  useNaytaTulos(() => { setValinnat(kortit.map((x, j) => (j % 4 === 3 ? (x.taru + 1) % 3 : x.taru))); setVaihe("tulos"); });

  const aloita = () => {
    setVaihe("peli");
    plausible("kt_start", { teema: teema.slug });
    window.scrollTo({ top: 0 });
  };

  const valitse = (ix: number) => {
    if (auki) return;
    kirjaaAloitus("kaksi_totta", teema.slug);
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

  // Paljastuksen jälkeen fokus etenemisnappiin (näppäimistö ja ruudunlukija); uudessa kortissa otsikkoon (1.5).
  useEffect(() => {
    if (vaihe !== "peli") return;
    if (auki) seuraavaRef.current?.focus({ preventScroll: true });
    else if (i > 0) document.getElementById("kt-kys")?.focus({ preventScroll: true });
  }, [auki, i, vaihe]);

  // 1.5: oma valinta ja taru jäävät mobiilissa tarttuvan palautteen yläpuolelle.
  usePalauteNakyviin(auki, vaitteetRef, i);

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

  if (vaihe === "aloitus") {
    return (
      <PeliKehys iho="tumma" className="kt">
        <Pelipalkki iho="tumma" peli={NIMI} muunnelma={teema.nimi} koti={pelinKoti("kaksi-totta")} />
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
    const url = origin ? `${origin}${polku}?sarja=${encodeURIComponent(siemen)}${korttiParam}` : null;
    const peliNimi = `${NIMI}: ${teema.nimi}`;
    return (
      <PeliKehys iho="tumma" className="kt">
        <Pelipalkki iho="tumma" peli={NIMI} muunnelma={teema.nimi} koti={pelinKoti("kaksi-totta")} />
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
              nimi: peliNimi,
              tuloslause: tulosjakoteksti(peliNimi, `sain ${oikein}/${n} oikein`),
              tulosValinta: oikein > 0,
              url,
              tulosUrl: url && `${url}&oikein=${oikein}`,
              onJaettu: (kanava) => plausible("kt_share", { kanava, teema: teema.slug }),
            }}
            jatka={{ teksti: "Uusi kierros", href: polku }}
            aiheet={aiheet.length > 0 && <MuutAiheet muoto="kaksi-totta" aiheet={aiheet} />}
            toiminnot={[
              { teksti: `Kaikki ${teema.koti.nimi}-pelit`, href: teema.koti.href },
              { teksti: TIETOPELIT_LINKKI, href: TIETOPELIT_SIVU },
            ]}
          />
        </main>
        {jatko}
      </PeliKehys>
    );
  }

  /* PELINÄKYMÄ 1.5 (Heikki 15.12.2026): sama runko kuin muissa peleissä. Aihe ja kuvaus näkyvät ennen tehtävää,
     otsikko "Mikä on tarua?". Väitteen totuusarvo ja pelaajan osuma erotetaan: valittu tosi väite "Totta · Oma valinta",
     taru "Tarua · Oikea vastaus". Palaute kertoo, miksi väite oli tarua (oikaisu). */
  const osui = auki && valinta === k.taru;
  const taru = k.vaitteet[k.taru];
  const askeleet: Askel[] = kortit.map((x, j) => (j < valinnat.length && valinnat[j] !== undefined ? (valinnat[j] === x.taru ? "ok" : "bad") : j === i ? "now" : "todo"));
  return (
    <PeliKehys iho="tumma" className="kt">
      <Pelipalkki iho="tumma" peli={NIMI} muunnelma={teema.nimi} koti={pelinKoti("kaksi-totta")} pelissa paluuNuoli />
      <main id="main">
        <PeliAlue laji="kolme">
          <PeliEteneminen
            nimi="Kortti"
            nyt={i + 1}
            yhteensa={n}
            askeleet={askeleet}
            tila={<span>{oikein} oikein</span>}
            sr={`Kortti ${i + 1}/${n}, ${oikein} oikein`}
          />
          <div className="tg-grid" key={i}>
            <PeliMedia kuva={teema.kuva ?? null} otsikko={k.nimi} ala={k.tarkenne} />
            <section className="tg-tehtava">
              <PeliKysymys id="kt-kys" avain={i}>Mikä on <span className="tg-korostus">tarua?</span></PeliKysymys>
              <Vaihtoehdot ref={vaitteetRef} labelledBy="kt-kys">
                {k.vaitteet.map((v, ix) => {
                  const oma = auki && valinta === ix;
                  const tila: VaihtoehtoTila = !auki ? "" : !v.tosi ? "oikein" : oma ? "vaarin" : "muu";
                  const leima = !auki ? "" : [v.tosi ? "Totta" : "Tarua", !v.tosi ? "Oikea vastaus" : "", oma ? "Oma valinta" : ""].filter(Boolean).join(" · ");
                  return (
                    <Vaihtoehto
                      key={ix}
                      tunnus={KIRJAIMET[ix]}
                      tila={tila}
                      leima={leima || undefined}
                      lukittu={auki}
                      liike={oma ? (v.tosi ? "shake" : "pop") : undefined}
                      ariaLabel={`${KIRJAIMET[ix]}. ${v.teksti}${leima ? `, ${leima.toLowerCase()}` : ""}`}
                      onClick={() => valitse(ix)}
                    >
                      {v.teksti}
                    </Vaihtoehto>
                  );
                })}
              </Vaihtoehdot>
              {auki ? (
                <PeliPalaute
                  ref={seuraavaRef}
                  tulos={osui ? "ok" : "bad"}
                  otsikko={osui ? "Löysit tarun" : "Väärin"}
                  jatkoTeksti={i + 1 < n ? "Seuraava" : "Katso tulos"}
                  onJatko={seuraava}
                >
                  {taru.oikaisu ? <p><b>Oikeasti:</b> {taru.oikaisu}</p> : null}
                </PeliPalaute>
              ) : null}
              <p className="tg-sr" aria-live="polite">{ilmoitus}</p>
            </section>
          </div>
        </PeliAlue>
      </main>
    </PeliKehys>
  );
}
