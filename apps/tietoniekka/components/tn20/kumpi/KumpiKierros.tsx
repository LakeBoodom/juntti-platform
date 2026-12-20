"use client";
// KUMPI? 2.0 — Kierros, Päivän Kumpi? ja Putki (brief 20.11.2026, A6 + B; vaihe 2 22.11.2026). Kierros ja Päivän
// Kumpi?: kymmenen kysymystä, ei pisteitä eikä kelloa; Päivän tulos säilyy selaimessa koko päivän. Putki: loputon jono,
// kello 10 s (7 s kysymyksestä 21), väärä vastaus tai loppunut aika katkaisee putken, ennätys selaimessa. Pelihetki (CD spec):
// napautus kortista → arvot paljastuvat korttiin (✓/✗, ponnahdus/tärähdys) → palaute ja Seuraava-nappi.
// PELINÄKYMÄ 1.5 (Heikki 15.12.2026): yhteinen runko (components/tn20/peli15). Automaattinen eteneminen ja napautus
// mihin tahansa poistettu: pelaaja etenee omaan tahtiinsa napista, ja faktalause näkyy palautteessa.
// Tulosnäkymä: tulos → tuloskortti ja jako → pelin linkit → muut pelit. Vastauslista poistettu (Heikki 20.11.2026:
// vie paljon tilaa eikä tuo lisäarvoa).
// KORTTISÄÄNTÖ: kysymyksen ja nimien koko sovitetaan Range-mittauksella pisimmän sanan mukaan (sana ei katkea keskeltä).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Jakoalue from "@/components/tn20/jako/Jakoalue";
import SeuraavaksiRivi, { type SkPaikka } from "@/components/tn20/seuraavaksi/SeuraavaksiRivi";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import { jaaPeliTeksti, tulosjakoteksti } from "@/lib/korttinimi";
import { kirjaaKierrosValmis, kirjaaVastaus, plausible, type Pelitapa } from "@/lib/kumpi/kirjaus";
import { kirjaaAloitus, kirjaaValmis as kirjaaPeliValmis } from "@/lib/pelimittaus";
import { merkitsePeliPelatuksi } from "@/lib/pelatutPelit";
import { kirjaaPutki, luePaivanTulos, lyhytPvm, tallennaPaivanTulos } from "@/lib/kumpi/tallennus";
import type { KumpiKysymys } from "@/lib/kumpi/tyypit";
import KumpiLogo from "./KumpiLogo";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import { PeliAlue, PeliEteneminen, PeliMedia, PeliKysymys, Vaihtoehdot, Vaihtoehto, PeliPalaute, usePalauteNakyviin, type Askel, type VaihtoehtoTila } from "@/components/tn20/peli15/Peli15";

type Vaihe = "kysymys" | "auki" | "ulos" | "tulos";

const POISTUMINEN_MS = 170;

const vahennettyLiike = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ─── Peli ────────────────────────────────────────────────────────── */

/** Putken asetukset (vaihe 2): siemen jatkoerien hakuun ja kysymysten teemojen nimet pelipalkkiin. */
export type PutkiAsetus = { siemen: string; teemaNimet: Record<string, string> };

/** Putken kello: 10 s per kysymys, 7 s kysymyksestä 21 alkaen (Heikki 17.11.2026). Viimeiset 3 s oranssina. */
export const putkenKesto = (i: number) => (i >= 20 ? 7000 : 10000);
const KELLO_VAROITUS_MS = 3000;
const PUTKI_HAE_KUN_JALJELLA = 10;

export default function KumpiKierros({
  kysymykset,
  teema,
  siemen,
  polku,
  pelitapa = "kierros",
  pvm,
  putki,
  seuraavat,
  alkuValinta = null,
  koti = { href: "/kumpi", nimi: "Kumpi?" },
  kuva = null,
  versio = null,
}: {
  kysymykset: KumpiKysymys[];
  teema: { slug: string; nimi: string };
  siemen: string;
  /** Pelin polku ("/kumpi/liiga", "/kumpi/paivan", "/kumpi/putki"): uusi kierros ja jaettava osoite. */
  polku: string;
  pelitapa?: Pelitapa;
  /** Päivän Kumpi?: Helsingin päivä ("2026-11-22"); tulos tallennetaan ja näytetään saman päivän uusilla käynneillä. */
  pvm?: string;
  putki?: PutkiAsetus;
  seuraavat: SkPaikka[];
  /** Kokoelman bannerissa tehty valinta ensimmäiseen kysymykseen (Heikki 8.12.2026): peli alkaa sen paljastuksesta. */
  alkuValinta?: 0 | 1 | null;
  /** Pelipalkin paluu (1.5): teeman kotikokoelma tai Kumpi?-hubi. */
  koti?: { href: string; nimi: string };
  /** Näkymän aihekuva (1.5): kotikokoelman kuva tai teeman rivikuva. */
  kuva?: string | null;
  /** Haastelinkin kierrosversio (&v=2, lib/kumpi/generate.ts KIERROSVERSIO). null = vanha linkki: vastahaaste avaa saman
   *  vanhalla tavalla arvotun kierroksen, joten versiota ei lisätä. */
  versio?: string | null;
}) {
  const onPutki = pelitapa === "putki" && !!putki;
  const [lista, setLista] = useState(kysymykset);
  const n = lista.length;
  const [i, setI] = useState(0);
  const [vaihe, setVaihe] = useState<Vaihe>("kysymys");
  const [valinnat, setValinnat] = useState<Array<0 | 1 | null>>([]);
  const [ilmoitus, setIlmoitus] = useState("");
  /** Päivän Kumpi?: aiemmin tänään pelattu tulos (luetaan selaimessa ennen kuin peli näytetään). */
  const [paivanTulos, setPaivanTulos] = useState<boolean[] | null>(null);
  const [tarkistettu, setTarkistettu] = useState(pelitapa !== "paivan");
  const [putkenLoppu, setPutkenLoppu] = useState<{ n: number; edellinen: number } | null>(null);
  const [jaljella, setJaljella] = useState<number | null>(null);
  const [aikaLoppui, setAikaLoppui] = useState(false);
  const ajastin = useRef<ReturnType<typeof setTimeout> | null>(null);
  const kello = useRef<{ loppu: ReturnType<typeof setTimeout> | null; tikki: ReturnType<typeof setInterval> | null }>({ loppu: null, tikki: null });
  const haetaan = useRef(false);
  const palkkiRef = useRef<HTMLElement>(null);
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
  /** Putkessa oikeita vastauksia peräkkäin (putki katkeaa ensimmäiseen virheeseen, joten = oikeiden määrä). */
  const putkessa = valinnat.filter((v, j) => v !== null && v === lista[j]?.oikea).length;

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

  const pysaytaKello = useCallback(() => {
    if (kello.current.loppu) clearTimeout(kello.current.loppu);
    if (kello.current.tikki) clearInterval(kello.current.tikki);
    kello.current = { loppu: null, tikki: null };
  }, []);

  useEffect(() => () => {
    if (ajastin.current) clearTimeout(ajastin.current);
    pysaytaKello();
  }, [pysaytaKello]);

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

  // Putki: jatkoerä, kun jäljellä on alle kymmenen kysymystä (sama siemen → sama jono palvelimella).
  useEffect(() => {
    if (!onPutki || haetaan.current || n - i > PUTKI_HAE_KUN_JALJELLA) return;
    haetaan.current = true;
    fetch(`/api/kumpi/putki?sarja=${encodeURIComponent(putki!.siemen)}&alku=${n}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { kysymykset?: KumpiKysymys[] } | null) => {
        const uudet = j?.kysymykset ?? [];
        if (uudet.length) setLista((l) => (l.length === n ? [...l, ...uudet] : l));
        haetaan.current = !uudet.length; // tyhjä erä: jono loppui, ei haeta uudelleen
      })
      .catch(() => { haetaan.current = false; });
  }, [onPutki, putki, i, n]);

  const lopeta = useCallback((viimeiset: Array<0 | 1 | null>) => {
    pysaytaKello();
    setVaihe("tulos");
    const osumat = lista.slice(0, viimeiset.length).map((x, j) => viimeiset[j] === x.oikea);
    const oikein = osumat.filter(Boolean).length;
    if (onPutki) {
      setPutkenLoppu({ n: oikein, edellinen: kirjaaPutki(oikein) });
    } else if (pelitapa === "paivan" && pvm) {
      tallennaPaivanTulos({ pvm, osumat });
    }
    plausible("kumpi_finish", { pelitapa, teema: teema.slug, tulos: oikein });
    kirjaaKierrosValmis();
    // Yhtenäinen mittaus: Kumpi?-kierros on valmis vasta tässä (ei ensimmäisestä vastauksesta, Heikki 20.12.2026).
    kirjaaPeliValmis("kumpi", `${pelitapa}:${teema.slug}`, { oikein, yhteensa: onPutki ? null : viimeiset.length });
    merkitsePeliPelatuksi(`kumpi:${teema.slug}`);
    window.scrollTo({ top: 0 });
  }, [lista, onPutki, pelitapa, pvm, teema.slug, pysaytaKello]);

  const seuraava = useCallback(() => {
    if (ajastin.current) clearTimeout(ajastin.current);
    if (vaihe !== "auki" || performance.now() - avattu.current < 400) return;
    fokusKorteissa.current = !!document.activeElement?.closest(".tg");
    setVaihe("ulos");
    const katkesi = onPutki && valinnat[i] !== lista[i]?.oikea;
    ajastin.current = setTimeout(() => {
      if (katkesi || i + 1 >= n) {
        lopeta(valinnat);
      } else {
        setI(i + 1);
        setVaihe("kysymys");
        setIlmoitus("");
        setAikaLoppui(false);
      }
    }, vahennettyLiike() ? 0 : POISTUMINEN_MS);
  }, [i, n, vaihe, lista, valinnat, onPutki, lopeta]);

  /** esivalinta = bannerissa annettu vastaus: ei kirjata vastauksiin (vastausaika olisi 0 ms ja vääristäisi tilastot). */
  const valitse = (ix: 0 | 1 | null, esivalinta = false) => {
    if (vaihe !== "kysymys") return;
    pysaytaKello();
    const uudet = [...valinnat];
    uudet[i] = ix;
    setValinnat(uudet);
    setVaihe("auki");
    avattu.current = performance.now();
    const osui = ix === q.oikea;
    const tilanne = ix === null ? "Aika loppui." : osui ? "Oikein." : "Väärin.";
    const putkiLause = onPutki ? (osui ? ` Putki ${putkessa + 1}.` : " Putki katkesi.") : "";
    setIlmoitus(`${tilanne} ${q.fakta}${putkiLause}`);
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
    valitseRef.current(alkuValinta, true);
  }, [alkuValinta, tarkistettu, i, vaihe]);

  // Putken kello: käynnistyy, kun kysymys on tullut sisään (240 ms), ja aikakatkaisu on virhe.
  useEffect(() => {
    if (!onPutki || vaihe !== "kysymys" || !tarkistettu) return;
    const kesto = putkenKesto(i);
    const viive = vahennettyLiike() ? 0 : 240;
    const alkuHetki = performance.now() + viive;
    setJaljella(kesto);
    kello.current.tikki = setInterval(() => {
      const kulunut = Math.max(0, performance.now() - alkuHetki);
      setJaljella(Math.max(0, kesto - kulunut));
      // Palkki kellon tahtiin: taustavälilehdessä selain pysäyttää CSS-animaation, mutta kello käy (aikakatkaisu).
      const anim = palkkiRef.current?.getAnimations?.()[0];
      if (anim) anim.currentTime = kulunut + viive;
    }, 200);
    kello.current.loppu = setTimeout(() => {
      setJaljella(0);
      setAikaLoppui(true);
      valitseRef.current(null);
    }, kesto + viive);
    return pysaytaKello;
  }, [onPutki, vaihe, i, tarkistettu, pysaytaKello]);

  const nuolet = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    const kortit = Array.from(kortitRef.current?.querySelectorAll<HTMLElement>(".tg-vaihtoehto") ?? []);
    const nyt = kortit.indexOf(document.activeElement as HTMLElement);
    const seur = e.key === "ArrowLeft" || e.key === "ArrowUp" ? 0 : 1;
    if (nyt !== seur) { kortit[seur]?.focus(); e.preventDefault(); }
  };

  if (vaihe === "tulos") {
    if (onPutki) {
      return <PutkiTulos tulos={putkenLoppu ?? { n: putkessa, edellinen: 0 }} seuraavat={seuraavat} />;
    }
    const osumat = paivanTulos ?? lista.map((x, j) => valinnat[j] === x.oikea);
    return <Tulos osumat={osumat} teema={teema} siemen={siemen} polku={polku} pelitapa={pelitapa} pvm={pvm} seuraavat={seuraavat} versio={versio} />;
  }

  const palkinTeema = onPutki ? putki!.teemaNimet[q.teema] ?? teema.nimi : teema.nimi;
  const sekunnit = jaljella === null ? null : Math.ceil(jaljella / 1000);
  const osui = auki && valinta === q.oikea;
  const viimeinen = (onPutki && auki && valinta !== q.oikea) || (!onPutki && i + 1 >= n);
  const oikein = valinnat.filter((v, j) => v !== null && v !== undefined && v === lista[j]?.oikea).length;
  const askeleet: Askel[] = onPutki ? [] : lista.map((x, j) => (j < i || (j === i && auki) ? (valinnat[j] === x.oikea ? "ok" : "bad") : j === i ? "now" : "todo"));
  return (
    <PeliKehys iho="tumma" className={tarkistettu ? undefined : "kp-odottaa"}>
      <Pelipalkki
        iho="tumma"
        peli={pelitapa === "paivan" ? "Päivän Kumpi?" : "Kumpi?"}
        muunnelma={onPutki ? "Putki" : pelitapa === "paivan" ? undefined : teema.nimi}
        koti={koti}
        pelissa
        paluuNuoli
      />
      <main id="main">
        <PeliAlue laji="kaksi">
          {onPutki ? (
            <PeliEteneminen nimi={`Putki ${putkessa}`} tila={null} sr={`Putki ${putkessa}`} />
          ) : (
            /* Viimeinen pari (Heikki 15.12.2026, main 47cbda2): kierroksen viimeinen kysymys on finaali. Laskurin paikalla
               "Viimeinen pari" kullalla (ei erillistä otsikkoa, sama tieto kerran). Tuplapisteitä ei ole: tulos on x/10. */
            pelitapa === "kierros" && n >= 10 && i === n - 1 ? (
              <PeliEteneminen nimi="Viimeinen pari" korostus askeleet={askeleet} tila={<span>{oikein} oikein</span>} sr={`Kysymys ${i + 1}/${n}, viimeinen pari, ${oikein} oikein`} />
            ) : (
              <PeliEteneminen nyt={i + 1} yhteensa={n} askeleet={askeleet} tila={<span>{oikein} oikein</span>} sr={`Kysymys ${i + 1}/${n}, ${oikein} oikein`} />
            )
          )}
          {onPutki ? (
            <div
              className={`kp-kello${!auki && jaljella !== null && jaljella <= KELLO_VAROITUS_MS ? " loppu" : ""}${auki ? " seis" : ""}`}
              role="timer"
              aria-label={aikaLoppui ? "Aika loppui" : `Aikaa ${sekunnit ?? ""} sekuntia`}
            >
              <span className="kp-kello-palkki" aria-hidden="true">
                <i key={i} ref={palkkiRef} style={{ animationDuration: `${putkenKesto(i)}ms` }} />
              </span>
              <b aria-hidden="true">{aikaLoppui ? "Aika loppui" : sekunnit}</b>
            </div>
          ) : null}
          <div className="tg-grid" key={i} data-ulos={vaihe === "ulos" ? "1" : undefined}>
            <PeliMedia kuva={kuva} otsikko={palkinTeema} />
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
                  otsikko={valinta === null ? "Aika loppui" : osui ? "Oikein!" : "Väärin!"}
                  lisa={onPutki && osui ? `Putki ${putkessa}` : undefined}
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

/* ─── Tulos: Kierros ja Päivän Kumpi? ─────────────────────────────── */

function Tulos({ osumat, teema, siemen, polku, pelitapa, pvm, seuraavat, versio }: {
  versio: string | null;
  osumat: boolean[];
  teema: { slug: string; nimi: string };
  siemen: string;
  polku: string;
  pelitapa: Pelitapa;
  pvm?: string;
  seuraavat: SkPaikka[];
}) {
  const n = osumat.length;
  const oikein = osumat.filter(Boolean).length;
  const paivan = pelitapa === "paivan";
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => setOrigin(location.origin), []);
  const nimi = paivan ? "Päivän Kumpi?" : `Kumpi? ${teema.nimi}`;
  const kortinNimi = paivan && pvm ? `Päivän peli ${lyhytPvm(pvm)}` : teema.nimi;
  const url = origin ? (paivan ? `${origin}${polku}?oikein=${oikein}` : `${origin}${polku}?sarja=${encodeURIComponent(siemen)}${versio ? `&v=${versio}` : ""}&oikein=${oikein}`) : null;
  return (
    /* PeliKehys: pelikehyksen tyylit ja tumma iho "Pelaa seuraavaksi" -korteille (sama kuin muiden pelien tuloksissa). */
    <PeliKehys iho="tumma" className="kp-peli kp-peli--tulos">
      <Palkki teema={paivan ? "Päivän peli" : teema.nimi} />
      <main id="main" className="kp-tulos">
        {/* Tulos näkyy kerran, tuloskortissa (Heikki 22.11.2026: iso luku ja kortti toistivat samaa). Otsikko ruudunlukijalle. */}
        <h1 className="kp-sr">{paivan ? "Päivän Kumpi?: " : ""}{oikein}/{n} oikein</h1>
        <div className="kp-tuloskortti" aria-hidden="true">
          <div className="kp-tuloskortti-yla">
            <KumpiLogo className="kp-logo--kortti" />
            <span>{kortinNimi}</span>
          </div>
          <b className="kp-tuloskortti-luku">{oikein}/{n}</b>
          <div className="kp-tuloskortti-rivi">
            {osumat.map((ok, j) => (
              <span key={j} className={ok ? "ok" : "ng"}>{ok ? "✓" : "✗"}</span>
            ))}
          </div>
        </div>
        <Jakoalue
          className="kp-jako"
          id="kp-jako-h"
          otsikko="Haasta kaveri"
          waNappi="Jaa WhatsAppissa"
          teksti={oikein > 0 ? tulosjakoteksti(nimi, `sain ${oikein}/${n} oikein`) : jaaPeliTeksti(nimi)}
          url={url}
          natiiviOtsikko={nimi}
          onJaettu={(k) => plausible("kumpi_share", { kanava: k, teema: teema.slug, pelitapa })}
        />
        <nav className="kp-tulos-linkit" aria-label="Kumpi?">
          {/* Päivän Kumpi?:a ei voi pelata uudelleen, joten ensisijaista (lime) nappia ei ole: kaksi kevyttä nappia (Heikki 22.11.). */}
          {paivan ? (
            <>
              <a className="kp-nappi" href="/kumpi">Valitse aihe</a>
              <a className="kp-nappi" href="/kumpi/putki">Kokeile Putkea</a>
            </>
          ) : (
            <>
              <a className="tn-cta-lime kp-cta" href="/kumpi">Valitse aihe</a>
              <a className="kp-nappi" href={polku}>Uusi kierros: {teema.nimi}</a>
            </>
          )}
        </nav>
        {/* Sama "Pelaa seuraavaksi" -rivi kuin tietovisan tuloksessa (Heikki 20.11.2026). */}
        <SeuraavaksiRivi otsikko="Pelaa seuraavaksi" paikat={seuraavat} meta={{ pilotti: null, nakyma: "tulos", lahde: `kumpi-${paivan ? "paivan" : teema.slug}` }} id="kp-sk" />
      </main>
    </PeliKehys>
  );
}

/* ─── Tulos: Putki ────────────────────────────────────────────────── */

function PutkiTulos({ tulos, seuraavat }: { tulos: { n: number; edellinen: number }; seuraavat: SkPaikka[] }) {
  const { n, edellinen } = tulos;
  const uusi = n > edellinen && n > 0;
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => setOrigin(location.origin), []);
  const nimi = "Kumpi? Putki";
  const url = origin ? `${origin}/kumpi/putki?oikein=${n}` : null;
  return (
    <PeliKehys iho="tumma" className="kp-peli kp-peli--tulos">
      <Palkki teema="Putki" />
      <main id="main" className="kp-tulos">
        <h1 className="kp-sr">{n} oikein putkeen</h1>
        {/* Tulos kerran, tuloskortissa (Heikki 22.11.2026). Ennätysmerkki ja edellinen ennätys kortin alla. */}
        <div className="kp-tuloskortti" aria-hidden="true">
          <div className="kp-tuloskortti-yla">
            <KumpiLogo className="kp-logo--kortti" />
            <span>Putki</span>
          </div>
          <b className="kp-tuloskortti-luku">{n}</b>
          <span className="kp-tuloskortti-ala">oikein putkeen</span>
        </div>
        {uusi || edellinen > 0 ? (
          <div className="kp-putki-tulos">
            {uusi ? (
              <>
                <p className="kp-ennatys"><span aria-hidden="true">★</span>Uusi ennätys</p>
                {edellinen > 0 ? <p className="kp-ennatys-ed">Edellinen ennätys {edellinen}</p> : null}
              </>
            ) : (
              <p className="kp-ennatys-ed">Ennätyksesi {edellinen}</p>
            )}
          </div>
        ) : null}
        <Jakoalue
          className="kp-jako"
          id="kp-jako-h"
          otsikko="Haasta kaveri"
          waNappi="Jaa WhatsAppissa"
          teksti={n > 0 ? tulosjakoteksti(nimi, `sain ${n} oikein putkeen`) : jaaPeliTeksti(nimi)}
          url={url}
          natiiviOtsikko={nimi}
          onJaettu={(k) => plausible("kumpi_share", { kanava: k, teema: "putki", pelitapa: "putki" })}
        />
        <nav className="kp-tulos-linkit" aria-label="Kumpi?">
          <a className="tn-cta-lime kp-cta" href="/kumpi/putki">Yritä uudelleen</a>
          <a className="kp-nappi" href="/kumpi/paivan">Päivän Kumpi?</a>
          <a className="kp-nappi" href="/kumpi">Valitse aihe</a>
        </nav>
        <SeuraavaksiRivi otsikko="Pelaa seuraavaksi" paikat={seuraavat} meta={{ pilotti: null, nakyma: "tulos", lahde: "kumpi-putki" }} id="kp-sk" />
      </main>
    </PeliKehys>
  );
}
