"use client";
// SUOSITUKSET 1.2 — tulosnäkymän pääsuositus ja täsmäsuositukset (Heikki 15.12.2026; toimeksianto "Näkymä" 3–4,
// "Vastaa suoraan tulossivulta", sääntökirja 1.0 §1–3 ja §6).
//
// Pääkortti (paikka 7): seuraavan visan ensimmäinen kysymys kortin suurimpana tekstinä, nimi ja pituus pienellä yläpuolella,
// "Valitse vastaus ja aloita visa" ja neljä vaihtoehtoa painikkeina (lyhyet kahteen sarakkeeseen, pitkät allekkain).
// Vastaus aloittaa visan: kertakäyttöinen siirtymä (lib/seuraavaksi/siirto.ts) + /visa/<slug>?aloita=1&k=<kysymys>&sk=<id>.
// Pelkkä näyttö ei aloita peliä. Ensimmäinen napautus lukitsee kortin (tuplanapautus ei tee toista valintaa).
// Ilman sopivaa kysymystä: tavallinen kortti ja lime-aloituspainike. Ilman pääehdokasta: aiheen tai kaupungin valinta.
// A–D-oikotiet vain, kun kohdistus on kortin sisällä.
//
// Alempana enintään kolme täsmäsuositusta (Lisää aiheesta 8, Toimituksen valinta 9, Suosittu nyt 10). Tyhjä paikka jää pois.
// Valinta: yhteinen valintafunktio (lib/seuraavaksi/valinta.ts) selaimen historiasta; paluu (pageshow) ja pelattu-tapahtuma
// tarkistavat valinnan uudelleen ja säilyttävät kelvolliset kortit.
//
// Mittaus (seuraavaksi_tapahtumat, versio tulos-1.2): tulos (näkymä, paikka 0) kerran, naytto kortille kerran, kun ≥ 50 %
// on näkynyt sekunnin yhtäjaksoisesti, klikkaus. Mittausvirhe ei koskaan estä jatkamista.
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { PAIKKA, PELIN_VERSIO, type Ehdokas, type Suositukset as SuosituksetData } from "@/lib/seuraavaksi/tyypit";
import { onPelattu, valitseSuositukset, type Valittu } from "@/lib/seuraavaksi/valinta";
import { PELATTU_TAPAHTUMA, lueHistoria } from "@/lib/pelatutPelit";
import { kirjaa12, luoSiirto, polkuHrefista, uusiTunnus, type SkMittaus12 } from "@/lib/seuraavaksi/siirto";
import { kirjaaJatko, lueOhitukset, ohituskokeiluPaalla, onSiirretty } from "@/lib/seuraavaksi/ohitus";
import { katko, katkoKysymys } from "@/lib/kokoelmat/data";
import { kuvalahteet, pisinOsa } from "@/components/tn20/jatko/LeveaVisa";
import { lyhennettyNimi } from "@/lib/korttinimi";
import { pieniKuva } from "@/lib/pieniKuva";
import "./suositukset.css";

const KIRJAIMET = ["A", "B", "C", "D"];
/** Vaihtoehdot kahteen sarakkeeseen, kun kaikki ovat lyhyitä (mitattu 320 px:n palstalla: 2 × 18 merkkiä mahtuu). */
const LYHYT = 18;

/** Ohituslaskurin ja kirjausten kohdeavain: peli pelattu-avaimella (eri osoitteet, sama peli), visa id:llä. */
const kohdeAvain = (e: Ehdokas) => e.pelattuAvain ?? e.id;
/** Yksitehtäväiset pelit erotetaan päämittarissa (§6). Visa on monikysymyksinen, kun kysymyksiä on yli yksi. */
const monikysymys = (e: Ehdokas) => (e.tyyppi === "visa" ? (e.pituus ?? 2) > 1 : e.pelattu?.tapa !== "mika-maa");

/** Pääkortin osoite: visan oma polku (henkilövisa ei vie henkilösivulle, koska kysymys aloittaa visan). */
const paaPolku = (e: Ehdokas) => (e.tyyppi === "visa" ? e.visaPolku ?? e.href : e.href);

/** /visa/x → /visa/x?aloita=1&k=…&sk=… (olemassa olevat parametrit säilyvät). */
function aloitusHref(href: string, kysymysId: string | null, sk: string | null): string {
  try {
    const u = new URL(href, window.location.origin);
    u.searchParams.set("aloita", "1");
    if (kysymysId) u.searchParams.set("k", kysymysId);
    if (sk) u.searchParams.set("sk", sk);
    return u.pathname + u.search;
  } catch {
    return href;
  }
}

function valitse(d: SuosituksetData, lahto: string, edelliset?: Valittu[]): Valittu[] {
  let siirretty: ((e: Ehdokas) => boolean) | undefined;
  if (ohituskokeiluPaalla()) {
    const tila = lueOhitukset();
    const nyt = Date.now();
    siirretty = (e) => onSiirretty(tila, kohdeAvain(e), nyt);
  }
  return valitseSuositukset(
    [
      { paikka: d.versio === PELIN_VERSIO ? PAIKKA.kokeileVisaa : PAIKKA.paa, ehdokkaat: d.paa },
      { paikka: PAIKKA.lisaa, ehdokkaat: d.lisaa },
      { paikka: PAIKKA.toimitus, ehdokkaat: d.toimitus },
      { paikka: PAIKKA.suosittu, ehdokkaat: d.suosittu },
    ],
    lueHistoria(),
    { lahto, kaikkiPelattu: "piiloon", siirretty, pidetyt: edelliset ? new Map(edelliset.map((v) => [v.paikka, v.e.id])) : undefined },
  );
}

const skTunniste = (el: HTMLElement) => el.dataset.skKohde;
/** Näkyvä näyttö (§3): ≥ 50 % kortista näkyvissä sekunnin yhtäjaksoisesti, kerran per näkymä ja kohde. */
export function useNaytot(juuri: React.RefObject<HTMLElement | null>, avain: string, kun: (el: HTMLElement) => void, /** Mitattavat kortit ja niiden tunniste. */ valitsin = "[data-sk-kohde]", tunniste = skTunniste) {
  const kunRef = useRef(kun);
  kunRef.current = kun;
  const kirjatut = useRef(new Set<string>());
  useEffect(() => {
    const el = juuri.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const ajastimet = new Map<Element, ReturnType<typeof setTimeout>>();
    const io = new IntersectionObserver((rivit) => {
      for (const r of rivit) {
        const t = r.target as HTMLElement;
        const id = tunniste(t) ?? "";
        if (!id || kirjatut.current.has(id)) continue;
        if (r.intersectionRatio >= 0.5) {
          if (!ajastimet.has(t)) ajastimet.set(t, setTimeout(() => {
            ajastimet.delete(t);
            if (kirjatut.current.has(id)) return;
            kirjatut.current.add(id);
            kunRef.current(t);
          }, 1000));
        } else {
          const a = ajastimet.get(t);
          if (a) { clearTimeout(a); ajastimet.delete(t); }
        }
      }
    }, { threshold: [0, 0.5, 1] });
    el.querySelectorAll<HTMLElement>(valitsin).forEach((k) => io.observe(k));
    return () => { io.disconnect(); ajastimet.forEach((a) => clearTimeout(a)); };
  }, [juuri, avain, valitsin, tunniste]);
  return kirjatut;
}

export function useSuositukset(d: SuosituksetData, lahto: string) {
  /* Tulosnäkymä renderöidään vain selaimessa (pelin päätyttyä), joten historia luetaan heti: ei pelatun kortin välähdystä. */
  const [valitut, setValitut] = useState<Valittu[]>(() => valitse(d, lahto));
  useEffect(() => {
    const paivita = () => setValitut((ed) => valitse(d, lahto, ed));
    const pageshow = (e: PageTransitionEvent) => { if (e.persisted) paivita(); };
    window.addEventListener("pageshow", pageshow);
    window.addEventListener(PELATTU_TAPAHTUMA, paivita);
    window.addEventListener("storage", paivita);
    return () => {
      window.removeEventListener("pageshow", pageshow);
      window.removeEventListener(PELATTU_TAPAHTUMA, paivita);
      window.removeEventListener("storage", paivita);
    };
  }, [d, lahto]);
  return valitut;
}

/** Tulosnäkymän tunniste: yksi onnistuminen per näkymä (§6). Uusi tunniste jokaiselle tulokselle. */
export function useNakymaId() {
  const [id] = useState(uusiTunnus);
  return id;
}

type Yhteiset = { d: SuosituksetData; nakymaId: string; valitut: Valittu[] };

/** Valinnan syy lyhyesti mittauksen saanto-kenttään (≤ 60 merkkiä: porras|syy). */
const SYY: Record<string, string> = {
  "ensimmainen-pelaamaton": "1", "ilman-historiaa": "h", pidetty: "p", "ohitus-ainoa-vaihtoehto": "oa", "ohitus-siirretty-ohi": "os",
  "kaikki-pelattu-ensimmainen": "kp",
};

/** Kysymyskortti: tietovisan tuloksen pääsuositus tai pelin tuloksen Kokeile visaa. */
const onKysymyskortti = (paikka: number) => paikka === PAIKKA.paa || paikka === PAIKKA.kokeileVisaa;
/** Polku, johon suositus vie (pääkortti: visan oma polku). */
const kohteenPolku = (v: Valittu) => polkuHrefista(onKysymyskortti(v.paikka) ? paaPolku(v.e) : v.e.href);

function mittaus(p: Yhteiset, v: Valittu): SkMittaus12 {
  const polku = kohteenPolku(v);
  return {
    mitattava: polku.startsWith("/visa/"), kohdePolku: polku.split("/")[1] || "-",
    nakymaId: p.nakymaId, pilotti: p.d.pilotti, kokoelma: p.d.kokoelma, versio: p.d.versio, lahde: p.d.lahde, paikka: v.paikka,
    saanto: `${v.e.porras.slice(0, 56)}|${SYY[v.syy] ?? "?"}`, tyyppi: v.e.tyyppi, monikysymys: monikysymys(v.e), uusinta: false,
  };
}

/** Jatko suositukseen: kertakäyttöinen siirtymä + klikkaus + ohituskokeilu. Palauttaa siirtymän tunnisteen. */
function jatka(p: Yhteiset, v: Valittu, nahdyt: Set<string>, vastaus?: { kysymysId: string; teksti: string }): string | null {
  const m = mittaus(p, v);
  /* Nopea vastaaja (Heikki 16.12.2026): kortti, jota klikattiin ennen sekunnin näyttörajaa, kirjataan ensin nähdyksi. */
  if (!nahdyt.has(kohdeAvain(v.e))) {
    nahdyt.add(kohdeAvain(v.e));
    kirjaa12("naytto", m, kohdeAvain(v.e));
  }
  let uusinta = false;
  try { uusinta = onPelattu(v.e, lueHistoria()); } catch { /* ei historiaa */ }
  m.uusinta = uusinta;
  const id = luoSiirto({
    kohde: vastaus ? polkuHrefista(paaPolku(v.e)) : kohteenPolku(v),
    mittaus: m,
    vastaus: vastaus ? { quizId: v.e.id, kysymysId: vastaus.kysymysId, teksti: vastaus.teksti } : undefined,
  });
  kirjaa12("klikkaus", m, kohdeAvain(v.e));
  try { if (ohituskokeiluPaalla()) kirjaaJatko([...nahdyt], kohdeAvain(v.e)); } catch { /* kokeilu ei estä jatkoa */ }
  return id;
}

/* ── Pääkortti ─────────────────────────────────────────────────────────────────────────────────────────────────── */

/** Pisin sana nimen kokorajaan (KORTTISÄÄNTÖ). */
const lw = (t: string) => ({ "--lw": Math.max(...katko(t).split(/[\s\u200B\u00AD]+/).map((s) => s.length), 6) }) as CSSProperties;

/** "HIFK–Jokerit" pysyy yhdellä rivillä. */
const ehja = (t: string) => t.replace(/(\S)–(?=\S)/g, "$1\u2060–\u2060");

/** muoto v3 = visasivun tulosnäkymä: otsikko "Seuraava visa", tunnisterivi (kuva, nimi, haaste; Heikki 27.12.2026) ja sama
 *  kysymyskehys kuin kokoelmasivun avausvisassa (runko3.css). muoto kokeile = pelin tuloksen Kokeile visaa (Heikki 2.1.2027):
 *  leveä kortti, kuva ja kysymys vierekkäin kokoelman värillä, ei limeä. Valinta, siirtymä ja mittaus ovat samat. */
export function PaaSuositus({ p, nahdyt, muoto }: { p: Yhteiset; nahdyt: React.MutableRefObject<Set<string>>; muoto?: "v3" | "kokeile" }) {
  const v = p.valitut.find((x) => onKysymyskortti(x.paikka)) ?? null;
  const [valittu, setValittu] = useState<number | null>(null);
  /* Selaimen paluu välimuistista (bfcache): kortti avautuu uudelleen valittavaksi. */
  useEffect(() => {
    const pageshow = (e: PageTransitionEvent) => { if (e.persisted) setValittu(null); };
    window.addEventListener("pageshow", pageshow);
    return () => window.removeEventListener("pageshow", pageshow);
  }, []);

  if (!v) {
    if (!p.d.valinta) return null;
    return (
      <section className="sks-paa sks-paa--valinta" aria-label="Seuraava visa">
        <a className="sks-valinta" href={p.d.valinta.href}>
          <span className="sks-valinta-nimi">{p.d.valinta.teksti}</span>
          <span className="sks-valinta-nuoli" aria-hidden="true">→</span>
        </a>
      </section>
    );
  }

  const e = v.e;
  const polku = paaPolku(e);
  const k = e.kysymys && polku.startsWith("/visa/") ? e.kysymys : null;
  const otsake = muoto === "kokeile" ? "Kokeile visaa" : e.tyyppi === "visa" ? "Seuraava visa" : "Seuraava peli";
  const pituus = e.pituus ? `${e.pituus} kysymystä` : null;
  const yla = (
    <p className="sks-yla">
      <span className="sks-yla-nimi">{e.nimi}</span>
      {/* Sitova välilyönti: "· 10 kysymystä" ei ala omaa riviään. */}
      {pituus ? <>{"\u00a0"}<span className="sks-yla-pituus">· {pituus}</span></> : null}
    </p>
  );

  if (!k) {
    return (
      <section className="sks-paa" aria-labelledby="sks-paa-h" data-sk-kohde={kohdeAvain(e)} data-sk-paikka={v.paikka}>
        <p className="sks-otsake">{otsake}</p>
        {e.kuva ? (
          <span className="sks-paa-kuva">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={e.kuva} alt="" loading="lazy" decoding="async" style={e.kuvaPos ? ({ objectPosition: e.kuvaPos } as CSSProperties) : undefined} />
          </span>
        ) : null}
        <h2 id="sks-paa-h" className="sks-paa-nimi">{katko(e.nimi)}</h2>
        {pituus && e.tyyppi === "visa" ? <p className="sks-yla"><span className="sks-yla-pituus">{pituus}</span></p> : null}
        <a
          className="sks-aloita tn-cta-lime"
          href={polku.startsWith("/visa/") ? `${polku}${polku.includes("?") ? "&" : "?"}aloita=1` : polku}
          onClick={() => { jatka(p, v, nahdyt.current); }}
        >
          {e.tyyppi === "visa" ? "Aloita visa" : "Pelaa"}
        </a>
      </section>
    );
  }

  /* Pisin sana ≤ 15 merkkiä: mitattu 390 px:ssä ("Etelä-Afrikasta" mahtuu sarakkeeseen). */
  const lyhyet = k.vaihtoehdot.every((t) => t.length <= LYHYT && t.split(/\s+/).every((s) => s.length <= 15));
  const vastaa = (i: number) => {
    if (valittu != null) return;
    setValittu(i);
    let sk: string | null = null;
    try { sk = jatka(p, v, nahdyt.current, { kysymysId: k.id, teksti: k.vaihtoehdot[i] }); } catch { /* jatketaan ilman siirtymää */ }
    window.location.assign(aloitusHref(polku, k.id, sk));
  };
  const nappain = (ev: KeyboardEvent<HTMLElement>) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const i = KIRJAIMET.indexOf(ev.key.toUpperCase());
    if (i < 0 || i >= k.vaihtoehdot.length) return;
    ev.preventDefault();
    vastaa(i);
  };

  /* Pelin tulos (Heikki 2.1.2027): kuva ja nimi, vieressä kysymys kokoelman värillä. */
  if (muoto === "kokeile") {
    const nimi = katko(ehja(lyhennettyNimi(e.nimi)), true);
    return (
      <section aria-labelledby="sks-osio-h" onKeyDown={nappain} data-sk-kohde={kohdeAvain(e)} data-sk-paikka={v.paikka}>
        <div className="kr3-otsake"><h2 id="sks-osio-h" className="kr3-h2">{otsake}</h2></div>
        <div className="kvi" style={e.vari && ({ "--kvi-pohja": e.vari.pohja, "--kvi-teksti": e.vari.teksti } as CSSProperties)}>
          <div className="kvi-kuva">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {e.kuva ? <img src={e.kuva} srcSet={kuvalahteet(e.kuva)} sizes="(min-width: 768px) 50vw, 100vw" alt="" decoding="async" style={e.kuvaPos ? { objectPosition: e.kuvaPos } : undefined} /> : null}
            <div>
              <p className="kvi-nimi" style={pisinOsa(nimi)}>{nimi}</p>
              {e.teaser ? <p className="kvi-teaser">{e.teaser}</p> : null}
            </div>
          </div>
          <div className="kvi-kysy">
            {e.pituus ? <p className="kvi-laskuri">1/{e.pituus}</p> : null}
            <h3 id="sks-paa-h" style={pisinOsa(katkoKysymys(k.teksti))}>{katkoKysymys(k.teksti)}</h3>
            <div className="kvi-vastaukset" role="group" aria-labelledby="sks-paa-h">
              {k.vaihtoehdot.map((t, i) => <button key={i} type="button" onClick={() => vastaa(i)} disabled={valittu != null} data-odottaa={valittu === i || undefined}>{katko(t)}</button>)}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (muoto) return (
    <section aria-labelledby="sks-osio-h" onKeyDown={nappain} data-sk-kohde={kohdeAvain(e)} data-sk-paikka={v.paikka}>
      <div className="kr3-otsake"><h2 id="sks-osio-h" className="kr3-h2">{otsake}</h2></div>
      <div className="kr3-visa-kortti">
        <div className="v3-tunniste" data-kuvaton={e.kuva ? undefined : ""}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {e.kuva ? <img src={pieniKuva(e.kuva)} alt="" width={96} height={72} decoding="async" style={e.kuvaPos ? { objectPosition: e.kuvaPos } : undefined} /> : null}
          <div>
            <p className="v3-tunniste-nimi" style={lw(ehja(e.nimi))}>{katko(ehja(e.nimi))}</p>
            {e.haaste ? <p className="v3-tunniste-haaste">{katko(e.haaste)}</p> : null}
          </div>
        </div>
        {e.pituus ? (
          <div className="v3-eteneminen">
            <div className="kr3-askeleet" aria-hidden="true">{Array.from({ length: e.pituus }, (_, i) => <i key={i} data-on={i === 0 || undefined} />)}</div>
            <span>1/{e.pituus}</span>
          </div>
        ) : null}
        <h3 id="sks-paa-h" className="kr3-kysymys">{katkoKysymys(k.teksti)}</h3>
        <div className="kr3-vaihtoehdot" role="group" aria-labelledby="sks-paa-h">
          {k.vaihtoehdot.map((t, i) => (
            <button key={i} type="button" className="kr3-vaihtoehto" onClick={() => vastaa(i)} disabled={valittu != null} data-odottaa={valittu === i || undefined}>
              <span>{katko(t)}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <section className="sks-paa" aria-labelledby="sks-paa-h" onKeyDown={nappain} data-sk-kohde={kohdeAvain(e)} data-sk-paikka={v.paikka}>
      <p className="sks-otsake">Seuraava visa</p>
      {yla}
      <h2 id="sks-paa-h" className="sks-kysymys">{k.teksti}</h2>
      <p className="sks-ohje" id="sks-paa-ohje">Valitse vastaus ja aloita visa</p>
      <div className="sks-vaihtoehdot" data-lyhyet={lyhyet ? "" : undefined} role="group" aria-labelledby="sks-paa-h" aria-describedby="sks-paa-ohje">
        {k.vaihtoehdot.map((t, i) => (
          <button
            key={i}
            type="button"
            className="sks-vaihtoehto"
            onClick={() => vastaa(i)}
            disabled={valittu != null}
            aria-pressed={valittu === i}
            data-valittu={valittu === i ? "" : undefined}
          >
            <span className="sks-kirjain" aria-hidden="true">{KIRJAIMET[i]}</span>
            <span className="sks-vastaus">{t}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** Mittaus koko tulosnäkymälle: tulos-tapahtuma kerran ja korttien näkyvät näytöt. Palauttaa nähtyjen kohteiden joukon. */
export function useSuositusMittaus(juuri: React.RefObject<HTMLElement | null>, p: Yhteiset) {
  const kirjattu = useRef(false);
  useEffect(() => {
    if (kirjattu.current) return;
    kirjattu.current = true;
    const moni = p.valitut.some((v) => monikysymys(v.e));
    kirjaa12("tulos", {
      nakymaId: p.nakymaId, pilotti: p.d.pilotti, kokoelma: p.d.kokoelma, versio: p.d.versio, lahde: p.d.lahde, paikka: 0,
      saanto: p.valitut.map((v) => v.paikka).join(",") || "tyhja", tyyppi: "visa", monikysymys: moni, uusinta: null,
    }, "-");
  }, [p]);
  return useSuositusNaytot(juuri, p);
}

/** Korttien näkyvät näytöt ilman tulos-tapahtumaa (pelin tulos). */
export function useSuositusNaytot(juuri: React.RefObject<HTMLElement | null>, p: Yhteiset) {
  return useNaytot(juuri, p.valitut.map((v) => `${v.paikka}:${v.e.id}`).join(","), (el) => {
    const v = p.valitut.find((x) => String(x.paikka) === el.dataset.skPaikka);
    if (v) kirjaa12("naytto", mittaus(p, v), kohdeAvain(v.e));
  });
}
