"use client";
// KUMPI? 2.0 — Kierros ja Päivän Kumpi? (brief 20.11.2026, A6 + B; vaihe 2 22.11.2026): kymmenen kysymystä, ei pisteitä eikä kelloa.
// Päivän tulos säilyy selaimessa koko päivän. Pelihetki (CD spec): napautus kortista → arvot paljastuvat korttiin (✓/✗,
// ponnahdus/tärähdys) → palaute ja Seuraava-nappi. Putki poistui 2.1.2027 (Heikki).
// PELINÄKYMÄ 1.5 (Heikki 15.12.2026): yhteinen runko (components/tn20/peli15). Automaattinen eteneminen ja napautus
// mihin tahansa poistettu: pelaaja etenee omaan tahtiinsa napista, ja faktalause näkyy palautteessa.
// Päivän Kumpi?: tuloskortti ja seuraava Kumpi? auki (jatko/Tulosrunko, Heikki 2.1.2027). Vastauslista poistettu (Heikki 20.11.2026:
// vie paljon tilaa eikä tuo lisäarvoa).
// KORTTISÄÄNTÖ: kysymyksen ja nimien koko sovitetaan Range-mittauksella pisimmän sanan mukaan (sana ei katkea keskeltä).
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { poistaValinta } from "@/lib/seuraavapeli/alkuvastaus";
import { useNaytaTulos } from "@/lib/naytaTulos";
import JaaPainike from "@/components/tn20/jako/JaaPainike";
import Tulosrunko, { Tulosluku } from "@/components/tn20/jatko/Tulosrunko";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import { tulosjakoteksti } from "@/lib/korttinimi";
import { kirjaaKierrosValmis, kirjaaVastaus, plausible, type Pelitapa } from "@/lib/kumpi/kirjaus";
import { kirjaaAloitus, kirjaaValmis as kirjaaPeliValmis } from "@/lib/pelimittaus";
import { merkitsePeliPelatuksi } from "@/lib/pelatutPelit";
import { luePaivanTulos, lyhytPvm, tallennaPaivanTulos } from "@/lib/kumpi/tallennus";
import type { KumpiKysymys } from "@/lib/kumpi/tyypit";
import { pelinKoti } from "@/lib/peliperheet";
import KumpiLogo from "./KumpiLogo";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import { PeliAlue, PeliEteneminen, PeliMedia, PeliKysymys, Vaihtoehdot, Vaihtoehto, PeliPalaute, usePalauteNakyviin, type Askel, type VaihtoehtoTila } from "@/components/tn20/peli15/Peli15";

type Vaihe = "kysymys" | "auki" | "ulos" | "tulos";

const POISTUMINEN_MS = 170;

const vahennettyLiike = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ─── Peli ────────────────────────────────────────────────────────── */

export default function KumpiKierros({
  kysymykset,
  teema,
  siemen,
  polku,
  pelitapa = "kierros",
  pvm,
  seuraavaPeli = null,
  jatko,
  alkuValinta = null,
  kuva = null,
}: {
  kysymykset: KumpiKysymys[];
  teema: { slug: string; nimi: string };
  siemen: string;
  /** Pelin polku ("/kumpi/paivan"): uusi kierros ja jaettava osoite. */
  polku: string;
  pelitapa?: Pelitapa;
  /** Päivän Kumpi?: Helsingin päivä ("2026-11-22"); tulos tallennetaan ja näytetään saman päivän uusilla käynneillä. */
  pvm?: string;
  /** Seuraava peli auki (jatko/SeuraavaPeli): Päivän Kumpi?. */ seuraavaPeli?: ReactNode;
  /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen). */ jatko: ReactNode;
  /** Kokoelman bannerissa tehty valinta ensimmäiseen kysymykseen (Heikki 8.12.2026): peli alkaa sen paljastuksesta. */
  alkuValinta?: 0 | 1 | null;
  /** Näkymän aihekuva (1.5): kotikokoelman kuva tai teeman rivikuva. */
  kuva?: string | null;
}) {
  const lista = kysymykset;
  const n = lista.length;
  const [i, setI] = useState(0);
  const [vaihe, setVaihe] = useState<Vaihe>("kysymys");
  const [valinnat, setValinnat] = useState<Array<0 | 1>>([]);
  const [ilmoitus, setIlmoitus] = useState("");
  /** Päivän Kumpi?: aiemmin tänään pelattu tulos (luetaan selaimessa ennen kuin peli näytetään). */
  const [paivanTulos, setPaivanTulos] = useState<boolean[] | null>(null);
  const [tarkistettu, setTarkistettu] = useState(pelitapa !== "paivan");
  const ajastin = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alku = useRef(0);
  const kysRef = useRef<HTMLHeadingElement>(null);
  const kortitRef = useRef<HTMLDivElement>(null);
  const jatkoRef = useRef<HTMLButtonElement>(null);
  const fokusKorteissa = useRef(false);
  /** Paljastuksen hetki: sitä seuraava 400 ms:n painallus ei etene (tuplanapautus, testipalaute 20.11.2026). */
  const avattu = useRef(0);

  const q = lista[Math.min(i, n - 1)];
  const valinta = valinnat[i] ?? null;
  const auki = vaihe === "auki" || vaihe === "ulos";
  useNaytaTulos(() => setVaihe("tulos"));

  // Päivän Kumpi?: jos tämä päivä on jo pelattu, näytetään tulos suoraan (ei uutta yritystä samana päivänä).
  useLayoutEffect(() => {
    if (pelitapa !== "paivan" || !pvm) return;
    const t = luePaivanTulos(pvm);
    if (t) {
      setPaivanTulos(t.osumat);
      setVaihe("tulos");
    }
    setTarkistettu(true);
  }, [pelitapa, pvm]);

  useEffect(() => {
    if (!tarkistettu || paivanTulos) return;
    plausible("kumpi_start", { pelitapa, teema: teema.slug });
  }, [tarkistettu, paivanTulos, pelitapa, teema.slug]);

  useEffect(() => () => {
    if (ajastin.current) clearTimeout(ajastin.current);
  }, []);

  // Sisääntulo (240 ms) päättyy → vastausaika alkaa.
  useEffect(() => {
    if (vaihe === "kysymys") alku.current = performance.now();
  }, [i, vaihe]);

  // Näppäimistö: uudessa kysymyksessä fokus otsikkoon (1.5), jos se oli peliosassa; paljastuksen jälkeen Seuraava-nappiin.
  useEffect(() => {
    if (vaihe === "kysymys" && fokusKorteissa.current) kysRef.current?.focus({ preventScroll: true });
  }, [i, vaihe]);
  useEffect(() => {
    if (vaihe === "auki" && kortitRef.current?.contains(document.activeElement)) jatkoRef.current?.focus({ preventScroll: true });
  }, [vaihe]);
  usePalauteNakyviin(vaihe === "auki", kortitRef, i);

  const lopeta = useCallback((viimeiset: Array<0 | 1>) => {
    setVaihe("tulos");
    const osumat = lista.slice(0, viimeiset.length).map((x, j) => viimeiset[j] === x.oikea);
    const oikein = osumat.filter(Boolean).length;
    if (pelitapa === "paivan" && pvm) {
      tallennaPaivanTulos({ pvm, osumat });
    }
    plausible("kumpi_finish", { pelitapa, teema: teema.slug, tulos: oikein });
    kirjaaKierrosValmis();
    // Yhtenäinen mittaus: Kumpi?-kierros on valmis vasta tässä (ei ensimmäisestä vastauksesta, Heikki 20.12.2026).
    kirjaaPeliValmis("kumpi", `${pelitapa}:${teema.slug}`, { oikein, yhteensa: viimeiset.length });
    merkitsePeliPelatuksi(`kumpi:${teema.slug}`);
    window.scrollTo({ top: 0 });
  }, [lista, pelitapa, pvm, teema.slug]);

  const seuraava = useCallback(() => {
    if (ajastin.current) clearTimeout(ajastin.current);
    if (vaihe !== "auki" || performance.now() - avattu.current < 400) return;
    fokusKorteissa.current = !!document.activeElement?.closest(".tg");
    setVaihe("ulos");
    ajastin.current = setTimeout(() => {
      if (i + 1 >= n) {
        lopeta(valinnat);
      } else {
        setI(i + 1);
        setVaihe("kysymys");
        setIlmoitus("");
      }
    }, vahennettyLiike() ? 0 : POISTUMINEN_MS);
  }, [i, n, vaihe, valinnat, lopeta]);

  /** esivalinta = bannerissa annettu vastaus: ei kirjata vastauksiin (vastausaika olisi 0 ms ja vääristäisi tilastot). */
  const valitse = (ix: 0 | 1, esivalinta = false) => {
    if (vaihe !== "kysymys") return;
    const uudet = [...valinnat];
    uudet[i] = ix;
    setValinnat(uudet);
    setVaihe("auki");
    avattu.current = performance.now();
    const osui = ix === q.oikea;
    setIlmoitus(`${osui ? "Oikein." : "Väärin."} ${q.fakta}`);
    if (!esivalinta) kirjaaVastaus(q, pelitapa, ix, performance.now() - alku.current, i + 1);
    if (i === 0) kirjaaAloitus("kumpi", `${pelitapa}:${teema.slug}`);
  };
  const valitseRef = useRef(valitse);
  valitseRef.current = valitse;

  // Bannerista tultaessa ensimmäinen vastaus on jo annettu: paljastus heti, sitten normaali eteneminen.
  const alkuTehty = useRef(false);
  useEffect(() => {
    if (alkuValinta === null || alkuTehty.current || !tarkistettu || i !== 0 || vaihe !== "kysymys") return;
    alkuTehty.current = true;
    poistaValinta();
    valitseRef.current(alkuValinta, true);
  }, [alkuValinta, tarkistettu, i, vaihe]);

  const nuolet = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    const kortit = Array.from(kortitRef.current?.querySelectorAll<HTMLElement>(".tg-vaihtoehto") ?? []);
    const nyt = kortit.indexOf(document.activeElement as HTMLElement);
    const seur = e.key === "ArrowLeft" || e.key === "ArrowUp" ? 0 : 1;
    if (nyt !== seur) { kortit[seur]?.focus(); e.preventDefault(); }
  };

  if (vaihe === "tulos") {
    const osumat = paivanTulos ?? lista.map((x, j) => valinnat[j] === x.oikea);
    return <Tulos osumat={osumat} teema={teema} polku={polku} pelitapa={pelitapa} pvm={pvm} seuraava={seuraavaPeli} jatko={jatko} />;
  }

  const osui = auki && valinta === q.oikea;
  const viimeinen = i + 1 >= n;
  const oikein = valinnat.filter((v, j) => v === lista[j]?.oikea).length;
  const askeleet: Askel[] = lista.map((x, j) => (j < i || (j === i && auki) ? (valinnat[j] === x.oikea ? "ok" : "bad") : j === i ? "now" : "todo"));
  return (
    <PeliKehys iho="tumma" className={tarkistettu ? undefined : "kp-odottaa"}>
      <Pelipalkki
        iho="tumma"
        peli={pelitapa === "paivan" ? "Päivän Kumpi?" : "Kumpi?"}
        muunnelma={pelitapa === "paivan" ? undefined : teema.nimi}
        koti={pelinKoti("kumpi")}
        pelissa
        paluuNuoli
      />
      <main id="main">
        <PeliAlue laji="kaksi">
          {/* Viimeinen pari (Heikki 15.12.2026, main 47cbda2): kierroksen viimeinen kysymys on finaali. Laskurin paikalla
              "Viimeinen pari" kullalla (ei erillistä otsikkoa, sama tieto kerran). Tuplapisteitä ei ole: tulos on x/10. */}
          {pelitapa === "kierros" && n >= 10 && i === n - 1 ? (
            <PeliEteneminen nimi="Viimeinen pari" korostus askeleet={askeleet} tila={<span>{oikein} oikein</span>} sr={`Kysymys ${i + 1}/${n}, viimeinen pari, ${oikein} oikein`} />
          ) : (
            <PeliEteneminen nyt={i + 1} yhteensa={n} askeleet={askeleet} tila={<span>{oikein} oikein</span>} sr={`Kysymys ${i + 1}/${n}, ${oikein} oikein`} />
          )}
          <div className="tg-grid" key={i} data-ulos={vaihe === "ulos" ? "1" : undefined}>
            <PeliMedia kuva={kuva} otsikko={teema.nimi} />
            <section className="tg-tehtava">
              <PeliKysymys ref={kysRef} avain={`${i}:${q.lause}`}>
                {q.osat.ennen}
                {q.osat.avain ? <span className="tg-korostus">{q.osat.avain}</span> : null}
                {q.osat.jalkeen}
              </PeliKysymys>
              <Vaihtoehdot ref={kortitRef} label="Vaihtoehdot" onKeyDown={nuolet}>
                {([0, 1] as const).map((ix) => {
                  const v = q.vaihtoehdot[ix];
                  const oikea = q.oikea === ix;
                  const oma = auki && valinta === ix;
                  const tila: VaihtoehtoTila = !auki ? "" : oikea ? "oikein" : oma ? "vaarin" : "muu";
                  const leima = !auki ? "" : [oikea ? "Oikea vastaus" : "", oma ? "Oma valinta" : ""].filter(Boolean).join(" · ");
                  return (
                    <Vaihtoehto
                      key={ix}
                      tila={tila}
                      leima={leima || undefined}
                      arvo={auki ? v.arvo : undefined}
                      lukittu={auki}
                      liike={oma ? (oikea ? "pop" : "shake") : undefined}
                      ariaLabel={`${v.nimi}${auki ? `, ${v.arvo}` : ""}${leima ? `, ${leima.toLowerCase()}` : ""}`}
                      onClick={() => valitse(ix)}
                    >
                      {v.nimi}
                    </Vaihtoehto>
                  );
                })}
              </Vaihtoehdot>
              {auki ? (
                <PeliPalaute
                  ref={jatkoRef}
                  tulos={osui ? "ok" : "bad"}
                  otsikko={osui ? "Oikein" : "Väärin"}
                  jatkoTeksti={viimeinen ? "Katso tulos" : "Seuraava"}
                  onJatko={seuraava}
                >
                  {q.fakta ? <p>{q.fakta}</p> : null}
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

/* ─── Pelipalkki (CD: paluu · logo · teema · tila, 56 px) ─────────── */

function Palkki({ teema, tila, tilaSana = "Kysymys" }: { teema: string; tila?: string; tilaSana?: string }) {
  return (
    <header className="kp-palkki">
      <a className="kp-paluu" href="/kumpi" aria-label="Kumpi?-etusivulle">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
      <KumpiLogo className="kp-logo--palkki" />
      <span className="kp-palkki-teema">{teema}</span>
      {tila ? (
        <span className="kp-palkki-tila" role="status" aria-label={`${tilaSana} ${tila}`}>
          <span className="kp-palkki-sana" aria-hidden="true">{tilaSana} </span>
          <span aria-hidden="true">{tila}</span>
        </span>
      ) : null}
    </header>
  );
}

/* ─── Tulos: Päivän Kumpi? ────────────────────────────────────────── */

/** Päivän kierrosta ei voi pelata uudelleen: kortissa on vain Jaa peli, ja vieressä on seuraava Kumpi? auki (Heikki 2.1.2027). */
function Tulos({ osumat, teema, polku, pelitapa, pvm, seuraava, jatko }: {
  osumat: boolean[];
  teema: { slug: string };
  polku: string;
  pelitapa: Pelitapa;
  pvm?: string;
  seuraava: ReactNode;
  /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen). */ jatko: ReactNode;
}) {
  const n = osumat.length;
  const oikein = osumat.filter(Boolean).length;
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => setOrigin(location.origin), []);
  const nimi = "Päivän Kumpi?";
  const url = origin && `${origin}${polku}`;
  return (
    <PeliKehys iho="tumma" className="kp-peli kp-peli--tulos">
      <Palkki teema="Päivän peli" />
      <main id="main">
        <Tulosrunko
          savy="kumpi"
          otsikko={`${nimi}: ${oikein}/${n} oikein`}
          seuraava={seuraava}
          napit={
            <JaaPainike
              laji="peli"
              jako={{
                nimi, url, tulosUrl: url && `${url}?oikein=${oikein}`,
                tuloslause: tulosjakoteksti(nimi, `sain ${oikein}/${n} oikein`), tulosValinta: oikein > 0,
                onJaettu: (k) => plausible("kumpi_share", { kanava: k, teema: teema.slug, pelitapa }),
              }}
            />
          }
        >
          <Tulosluku n={oikein} kaikki={n}>oikein{pvm && <small>Päivän peli {lyhytPvm(pvm)}</small>}</Tulosluku>
          <div className="tr-ruudut" aria-hidden="true">{osumat.map((ok, j) => <span key={j} data-tila={ok ? "ok" : "bad"}>{ok ? "✓" : "✕"}</span>)}</div>
        </Tulosrunko>
      </main>
      {jatko}
    </PeliKehys>
  );
}
