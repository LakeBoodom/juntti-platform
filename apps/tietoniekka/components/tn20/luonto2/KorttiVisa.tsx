"use client";
// LUONTO 2.0 — KORTISSA PELATTAVA VISA (CD-paketti 1.3 §1 ja §3). Ensimmäinen tehtävä on kortissa, ja peli jatkuu
// samassa paikassa: vastaus pisteytetään kerran ja oikea palaute näkyy heti; loput kysymykset haetaan vasta
// ensimmäisen vastauksen jälkeen (/api/luonto/visa). Kausikysymys voi olla visan mikä tahansa kysymys: jos avaus on
// kysymys 5, jäljelle jäävät 1–4 ja 6–10 visan omassa järjestyksessä. Erillisen visan (/visa/<slug>) järjestys ei muutu.
// Keskeneräinen peli säilyy selatessa ja sivulle palatessa (sessionStorage ln2:visa:<slug>). Muisti on visakohtainen,
// ei korttikohtainen: kun kausi vaihtuu, kausikortti näyttää aina uuden kauden pääpelin, ja edellisen kauden kesken jäänyt
// visa jatkuu omassa kortissaan aiheosiossa. Sama visa on sivulla vain yhdessä pelitilassa.
// Tulos tiiviisti → heti yksi pelattava jatko (seuraavan visan ensimmäinen kysymys; vastaus aloittaa sen visan omassa
// kortissa ja vierittää sinne, jottei sama visa näy kahdessa kortissa) → Jaa visa · Kertaa vastaukset · Pelaa uudelleen. Sivua voi selata eteenpäin milloin tahansa.
// Pisteytys kuten tietovisassa: 100 p + putkibonus 50 p / porras. Megassa näkyy putki ja pisteet, visoissa oikeiden määrä.
import { visanTuloslause } from "@/lib/korttinimi";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import { luePelatut, merkitseVisaPelatuksi } from "@/lib/pelatutPelit";
import type { Kysymys, VisaKortti } from "@/lib/luonto2/tyypit";
import { kirjaa, lueMuisti, naytaNappi, pisteetVastauksesta, tallennaMuisti } from "./yhteiset";

export const MEGA_SLUG = "luonnon-megavisa";

/* ─── Jatkon lähde: sivun pelattavat visakortit sivun järjestyksessä ─────────────────────────────────────────── */

/** Sivun visakortit ilmoittautuvat rekisteriin oman visansa slugilla: jatko aloittaa visan sen omassa kortissa. */
type Kahva = { el: () => HTMLElement | null; aloita: (vastaus: string) => void };
type Jatko = { kortit: VisaKortti[]; rekisteri: Map<string, Set<Kahva>> };
const JatkoKonteksti = createContext<Jatko>({ kortit: [], rekisteri: new Map() });
export function LuontoJatko({ kortit, children }: { kortit: VisaKortti[]; children: ReactNode }) {
  const rekisteri = useRef(new Map<string, Set<Kahva>>());
  const arvo = useMemo(() => ({ kortit, rekisteri: rekisteri.current }), [kortit]);
  return <JatkoKonteksti.Provider value={arvo}>{children}</JatkoKonteksti.Provider>;
}

const muistiAvain = (slug: string) => `visa:${slug}`;
/** Kesken oleva visa (aloitettu, ei valmis) jossain sivun kortissa. */
const kesken = (slug: string) => {
  const m = lueMuisti<Tila>(muistiAvain(slug));
  return !!m && Array.isArray(m.vastaukset) && m.vastaukset.length > 0 && !m.valmis;
};

type Tila = {
  kortti: VisaKortti;
  /** Kierroksen kysymykset (ensimmäinen = kortin avaus); täydentyy, kun loput on haettu. */
  kysymykset: Kysymys[];
  /** Megassa ja visassa kysymysten kokonaismäärä (näkyy laskurissa ennen kuin loput on haettu). */
  yhteensa: number;
  vastaukset: string[];
  n: number;
  pisteet: number;
  putki: number;
  valmis: boolean;
  /** Megan siemen (sama kierros palatessa). */
  siemen?: string;
};

const tyhja = (kortti: VisaKortti, yhteensa = kortti.maara): Tila => ({ kortti, kysymykset: [kortti.alku], yhteensa, vastaukset: [], n: 0, pisteet: 0, putki: 0, valmis: false });

async function haeLoput(t: Tila): Promise<Kysymys[] | null> {
  try {
    if (t.kortti.slug === MEGA_SLUG) {
      const r = await fetch(`/api/luonto/mega?n=${t.yhteensa}&siemen=${encodeURIComponent(t.siemen ?? "mega")}&pois=${t.kortti.alku.id}`);
      if (!r.ok) return null;
      const d = (await r.json()) as { kysymykset: Kysymys[] };
      return [t.kortti.alku, ...d.kysymykset.filter((k) => k.id !== t.kortti.alku.id).slice(0, t.yhteensa - 1)];
    }
    const r = await fetch(`/api/luonto/visa?slug=${encodeURIComponent(t.kortti.slug)}`);
    if (!r.ok) return null;
    const d = (await r.json()) as { kysymykset: Kysymys[] };
    const alku = d.kysymykset.find((k) => k.id === t.kortti.alku.id) ?? t.kortti.alku;
    return [alku, ...d.kysymykset.filter((k) => k.id !== alku.id)];
  } catch {
    return null;
  }
}

/** Vaihtoehdot kahteen sarakkeeseen vain, kun jokainen on lyhyt. Sanaraja mitattu: 320-näkymän jatkolaatikossa sarake on
 *  ~110 px tekstiä, ja 16 px Barlow 700 mahduttaa ~12 merkkiä ("Muurahaispesään" 15 katkesi kesken sanan). */
export const kaksiSaraketta = (v: string[]) => v.every((x) => x.length <= 24 && x.split(/\s+/).every((s) => s.length <= 12));

export function Vaihtoehdot({ k, valinta, vastaa, nimi, yksi }: { k: Kysymys; valinta: string | null; vastaa: (x: string) => void; nimi: string; /** Aina yksi sarake (jatko). */ yksi?: boolean }) {
  const vastattu = valinta !== null;
  return (
    <div className="ln-vaihtoehdot" data-kaksi={(!yksi && kaksiSaraketta(k.vaihtoehdot)) || undefined} role="group" aria-label={nimi}>
      {k.vaihtoehdot.map((x) => {
        const tila = !vastattu ? undefined : x === k.oikea ? "oikea" : x === valinta ? "vaara" : "muu";
        return (
          <button key={x} type="button" className="ln-vaihtoehto" data-tila={tila} data-valittu={(vastattu && x === valinta) || undefined} aria-disabled={vastattu || undefined} onClick={() => !vastattu && vastaa(x)}>
            <span>{x}</span>
            {tila === "oikea" && <span className="ln-merkki" aria-label="oikea vastaus">✓</span>}
            {tila === "vaara" && <span className="ln-merkki" aria-label="väärä vastaus">✗</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Kuva({ src, alt, rajaus, eager, className }: { src: string | null; alt: string; rajaus?: VisaKortti["rajaus"]; eager?: boolean; className?: string }) {
  if (!src) return null;
  const st = {
    "--ln-suhde-k": rajaus?.kapea.suhde ?? "16 / 9", "--ln-pos-k": rajaus?.kapea.pos ?? "50% 45%",
    "--ln-suhde-l": rajaus?.levea.suhde ?? "16 / 9", "--ln-pos-l": rajaus?.levea.pos ?? "50% 45%",
  } as CSSProperties;
  return (
    <div className={["ln-kuva", className].filter(Boolean).join(" ")} style={st} data-sovita={rajaus?.sovita || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {/* Kausikortin kuva on mobiilin LCP-elementti (Lighthouse 21.12.2026): ladataan heti ja ensimmäisenä. */}
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding={eager ? "sync" : "async"} fetchPriority={eager ? "high" : undefined} />
    </div>
  );
}

export default function KorttiVisa({
  kortti,
  avain,
  tunnus,
  muoto = "kortti",
  megaValinta,
  pelimuoto = "tietovisa",
  savy,
}: {
  kortti: VisaKortti;
  avain: string;
  tunnus?: ReactNode;
  muoto?: "kortti" | "kausi" | "nosto" | "mega";
  /** Megan pituusvalinta ennen ensimmäistä vastausta. */
  megaValinta?: number[];
  pelimuoto?: string;
  /** Toisen kokoelman noston paperisävy (talvi, metsä, siivet, vesi). */
  savy?: string;
}) {
  const { kortit: jatkot, rekisteri } = useContext(JatkoKonteksti);
  const [t, setT] = useState<Tila>(() => tyhja(kortti, megaValinta ? megaValinta[0] : kortti.maara));
  const [lataa, setLataa] = useState(false);
  const [virhe, setVirhe] = useState(false);
  const [jako, setJako] = useState(false);
  const juuri = useRef<HTMLElement>(null);
  const seuraavaRef = useRef<HTMLButtonElement>(null);
  const palauteRef = useRef<HTMLDivElement>(null);
  const kirjattu = useRef(false);

  /* Palautus muistista (selaus toiselle sivulle ja takaisin). Muisti on visan slugilla: kortti palauttaa vain oman
     visansa, joten uuden kauden kausikortti ei peri edellisen kauden kesken jäänyttä kierrosta. */
  useEffect(() => {
    const m = lueMuisti<Tila>(muistiAvain(kortti.slug));
    if (m && m.kortti?.slug === kortti.slug && Array.isArray(m.vastaukset) && m.vastaukset.length) {
      setT(m);
      kirjattu.current = true;
      if (m.kysymykset.length < m.yhteensa && !m.valmis) {
        setLataa(true);
        void haeLoput(m).then((l) => {
          setLataa(false);
          if (l) setT((x) => ({ ...x, kysymykset: l }));
          else setVirhe(true);
        });
      }
    }
  }, [kortti.slug]);
  useEffect(() => {
    if (t.vastaukset.length) tallennaMuisti(muistiAvain(t.kortti.slug), t);
  }, [t]);

  const k = t.kysymykset[t.n];
  const valinta = t.vastaukset[t.n] ?? null;
  const mega = t.kortti.slug === MEGA_SLUG;

  const vastaa = (x: string) => {
    if (t.vastaukset[t.n] != null) return;
    const ok = x === k.oikea;
    const putki = ok ? t.putki + 1 : 0;
    const uusi: Tila = { ...t, vastaukset: [...t.vastaukset, x], putki, pisteet: t.pisteet + pisteetVastauksesta(ok, putki) };
    const eka = t.n === 0 && !kirjattu.current;
    kirjaa({ tapahtuma: eka ? "aloitus" : "vastaus", pelimuoto: mega ? "mega" : pelimuoto, kohde: t.kortti.slug, quizId: mega ? undefined : t.kortti.id, kysymys: t.n + 1, yhteensa: t.yhteensa });
    if (eka) {
      /* Ensimmäinen vastaus: kierros alkaa, kirjataan kerran, ja loput kysymykset haetaan taustalla. */
      kirjattu.current = true;
      if (mega) uusi.siemen = `mega-${Date.now().toString(36)}`;
      setLataa(true);
      void haeLoput(uusi).then((l) => {
        setLataa(false);
        if (l) setT((y) => ({ ...y, kysymykset: l, yhteensa: Math.min(y.yhteensa, l.length) }));
        else setVirhe(true);
      });
    }
    setT(uusi);
    naytaNappi(seuraavaRef.current ?? palauteRef.current);
    requestAnimationFrame(() => naytaNappi(seuraavaRef.current));
  };

  const seuraava = () => {
    if (t.n + 1 < t.yhteensa) {
      if (!t.kysymykset[t.n + 1]) return;
      setT({ ...t, n: t.n + 1 });
      requestAnimationFrame(() => {
        const r = juuri.current?.getBoundingClientRect();
        if (r && r.top < 0) juuri.current?.scrollIntoView({ block: "start" });
        juuri.current?.querySelector<HTMLElement>(".ln-kysymys")?.focus({ preventScroll: true });
      });
      return;
    }
    const oikein = t.vastaukset.filter((v, i) => v === t.kysymykset[i]?.oikea).length;
    setT({ ...t, valmis: true });
    if (!mega) merkitseVisaPelatuksi(t.kortti.id);
    kirjaa({ tapahtuma: "valmis", pelimuoto: mega ? "mega" : pelimuoto, kohde: t.kortti.slug, oikein, yhteensa: t.yhteensa, pisteet: t.pisteet, quizId: mega ? undefined : t.kortti.id });
    requestAnimationFrame(() => juuri.current?.querySelector<HTMLElement>(".ln-tulos-h")?.focus({ preventScroll: true }));
  };

  const aloitaAlusta = (kortti2: VisaKortti, ekaVastaus?: string, vierita = true) => {
    kirjattu.current = false;
    tallennaMuisti(muistiAvain(kortti2.slug), null);
    const uusi = tyhja(kortti2, kortti2.slug === MEGA_SLUG ? t.yhteensa : kortti2.maara);
    setT(uusi);
    setVirhe(false);
    if (ekaVastaus) {
      /* Jatkon vastaus aloittaa visan tässä kortissa. */
      if (vierita)
        requestAnimationFrame(() => {
          juuri.current?.scrollIntoView({ block: "start" });
        });
      setTimeout(() => vastaaUuteen(uusi, ekaVastaus), 0);
    }
  };
  const vastaaUuteen = (uusi: Tila, x: string) => {
    const ok = x === uusi.kortti.alku.oikea;
    const putki = ok ? 1 : 0;
    const tila: Tila = { ...uusi, vastaukset: [x], putki, pisteet: pisteetVastauksesta(ok, putki) };
    kirjattu.current = true;
    kirjaa({ tapahtuma: "aloitus", pelimuoto, kohde: uusi.kortti.slug, quizId: uusi.kortti.id, kysymys: 1, yhteensa: uusi.yhteensa });
    setT(tila);
    setLataa(true);
    void haeLoput(tila).then((l) => {
      setLataa(false);
      if (l) setT((y) => ({ ...y, kysymykset: l }));
      else setVirhe(true);
    });
    naytaNappi(seuraavaRef.current);
  };
  const aloitaAlustaRef = useRef(aloitaAlusta);
  aloitaAlustaRef.current = aloitaAlusta;

  /* Rekisteri: tämä kortti aloittaa oman visansa, kun toisen kortin jatkoon vastataan. Jos visa on jo kesken tässä
     kortissa, vain vieritetään sinne. */
  const tilaRef = useRef(t);
  tilaRef.current = t;
  useEffect(() => {
    const kahva: Kahva = {
      el: () => juuri.current,
      aloita: (x) => {
        const nyt = tilaRef.current;
        const omaKesken = nyt.kortti.slug === kortti.slug && nyt.vastaukset.length > 0 && !nyt.valmis;
        if (!omaKesken) aloitaAlustaRef.current(kortti, x, true);
        else requestAnimationFrame(() => juuri.current?.scrollIntoView({ block: "start" }));
      },
    };
    const joukko = rekisteri.get(kortti.slug) ?? new Set<Kahva>();
    joukko.add(kahva);
    rekisteri.set(kortti.slug, joukko);
    return () => {
      joukko.delete(kahva);
    };
  }, [kortti, rekisteri]);

  /* Jatko: ensimmäinen pelaamaton ja keskeneräinen-ei-oleva visa sivun järjestyksessä (ei tämä eikä juuri pelattu). */
  const [jatko, setJatko] = useState<VisaKortti | null>(null);
  const [jatkoKierros, setJatkoKierros] = useState(0);
  /** Jatkosta toiseen korttiin aloitetut visat (niiden muisti tallentuu vasta kohteen renderöinnin jälkeen). */
  const luovutetut = useRef(new Set<string>());
  useEffect(() => {
    if (!t.valmis) return;
    const pelatut = luePelatut();
    const ok = (j: VisaKortti) => j.slug !== t.kortti.slug && j.slug !== kortti.slug && !luovutetut.current.has(j.slug) && !kesken(j.slug);
    setJatko(jatkot.find((j) => ok(j) && !pelatut.has(j.id)) ?? jatkot.find(ok) ?? null);
  }, [t.valmis, t.kortti.slug, kortti.slug, jatkot, jatkoKierros]);

  /** Jatkon vastaus: näkyvä kortti, jossa visa on omana korttinaan, aloittaa sen. Muuten aloitetaan tässä kortissa. */
  const jatka = (j: VisaKortti, x: string) => {
    const kohde = [...(rekisteri.get(j.slug) ?? [])].find((h) => {
      const el = h.el();
      return el && el !== juuri.current && el.getClientRects().length > 0;
    });
    if (kohde) {
      kohde.aloita(x);
      luovutetut.current.add(j.slug);
      setJatkoKierros((n) => n + 1);
    } else aloitaAlusta(j, x);
  };

  const oikein = useMemo(() => t.vastaukset.filter((v, i) => v === t.kysymykset[i]?.oikea).length, [t.vastaukset, t.kysymykset]);
  const askeleet = t.yhteensa <= 20;

  const otsake = (
    <div className="ln-kortti-paa">
      {tunnus}
      {/* Megan nimi on jo osion otsikossa. */}
      {/* Nimi on tavallinen linkki visan omalle sivulle: hakukone seuraa sitä, ja pelaaja pääsee visan sivulle. */}
      {muoto !== "mega" && (
        <h3 className="ln-kortti-nimi">
          <a className="ln-nimilinkki" href={`/visa/${t.kortti.slug}`}>{t.kortti.nimi}</a>
        </h3>
      )}
    </div>
  );

  if (t.valmis) {
    const url = mega ? null : `/visa/${t.kortti.slug}`;
    return (
      <article ref={juuri} className="ln-kortti ln-visa" data-muoto={muoto} data-savy={savy} id={avain} aria-label={t.kortti.nimi}>
        <div className="ln-kortti-sisus">
          {otsake}
          <div className="ln-tulos">
            <p className="ln-tulos-h" tabIndex={-1}>
              <strong>{oikein}/{t.yhteensa}</strong> oikein{mega && <> · {t.pisteet} p</>}
            </p>
          </div>
          {jatko && (
            <section className="ln-jatko" aria-label="Pelaa seuraavaksi">
              <small className="ln-jatko-merkki">Seuraava visa · {jatko.nimi}</small>
              <p className="ln-jatko-h">{jatko.alku.teksti}</p>
              <Vaihtoehdot k={jatko.alku} valinta={null} vastaa={(x) => jatka(jatko, x)} nimi={jatko.alku.teksti} yksi />
            </section>
          )}
          <div className="ln-toiminnot">
            {url && <button type="button" className="ln-toissijainen" onClick={() => setJako(true)}>Jaa visa</button>}
            <details className="ln-kertaus">
              <summary className="ln-toissijainen">Kertaa vastaukset</summary>
              <ol>
                {t.kysymykset.slice(0, t.yhteensa).map((q, i) => {
                  const ok = t.vastaukset[i] === q.oikea;
                  return (
                    <li key={q.id} data-ok={ok || undefined}>
                      <span className="ln-merkki" aria-label={ok ? "oikein" : "väärin"}>{ok ? "✓" : "✗"}</span>
                      <span><b>{q.teksti}</b> {ok ? q.oikea : <>Vastasit {t.vastaukset[i]}. Oikein: {q.oikea}</>}</span>
                    </li>
                  );
                })}
              </ol>
            </details>
            <button type="button" className="ln-toissijainen" onClick={() => aloitaAlusta(kortti)}>Pelaa uudelleen</button>
            {url && <a className="ln-toissijainen" href={url}>Visan oma sivu</a>}
          </div>
          {url && (
            <JakoIkkuna
              auki={jako}
              sulje={() => setJako(false)}
              nimi={t.kortti.nimi}
              kuva={t.kortti.kuva}
              tuloslause={visanTuloslause(oikein, t.yhteensa)}
              url={url}
              tulosUrl={`${url}?tulos=${oikein}-${t.yhteensa}`}
            />
          )}
        </div>
      </article>
    );
  }

  const vastattu = valinta !== null;
  const ok = vastattu && valinta === k.oikea;
  const viimeinen = t.n + 1 >= t.yhteensa;
  const seuraavaValmis = viimeinen || !!t.kysymykset[t.n + 1];
  const aloitettu = t.vastaukset.length > 0;

  return (
    <article ref={juuri} className="ln-kortti ln-visa" data-muoto={muoto} data-savy={savy} data-kaynnissa={aloitettu || undefined} id={avain} aria-label={t.kortti.nimi}>
      {t.kortti.kuva && muoto !== "mega" && (
        <Kuva src={t.kortti.kuva} alt="" rajaus={t.kortti.rajaus} eager={muoto === "kausi"} className="ln-kortti-kuva" />
      )}
      <div className="ln-kortti-sisus">
        {otsake}
        {megaValinta && !aloitettu && (
          <div className="ln-mega-valinta" role="group" aria-label="Megavisan pituus">
            {megaValinta.map((m) => (
              <button key={m} type="button" aria-pressed={t.yhteensa === m} onClick={() => setT({ ...t, yhteensa: m })}>{m} kysymystä</button>
            ))}
          </div>
        )}
        <div className="ln-eteneminen">
          <span className="ln-laskuri">Kysymys {t.n + 1}/{t.yhteensa}</span>
          {askeleet ? (
            <span className="ln-askeleet" aria-hidden="true">
              {Array.from({ length: t.yhteensa }, (_, i) => (
                <span key={i} data-a={i < t.vastaukset.length ? (t.vastaukset[i] === t.kysymykset[i]?.oikea ? "ok" : "bad") : i === t.n ? "now" : undefined} />
              ))}
            </span>
          ) : (
            <span className="ln-palkki" aria-hidden="true"><i style={{ "--ln-fill": t.vastaukset.length / t.yhteensa } as CSSProperties} /></span>
          )}
          <span className="ln-tila">{mega ? <>Putki {t.putki} · {t.pisteet} p</> : <>{oikein} oikein</>}</span>
        </div>
        {mega && k.visa && <small className="ln-lahdevisa">{k.visa}</small>}
        <p className="ln-kysymys" tabIndex={-1}>{k.teksti}</p>
        <Vaihtoehdot k={k} valinta={valinta} vastaa={vastaa} nimi={k.teksti} />
        <div className="ln-palaute" ref={palauteRef} aria-live="polite">
          {vastattu && (
            <>
              <p className="ln-tuomio" data-ok={ok || undefined}>
                {ok ? "Oikein!" : "Väärin!"} {!ok && <span>Oikea vastaus: {k.oikea}</span>}
              </p>
              {k.selitys && <p className="ln-selitys">{k.selitys}</p>}
              {virhe && !seuraavaValmis ? (
                <a className="tn-cta-lime ln-cta" href={`/visa/${t.kortti.slug}`}>Jatka visan sivulla →</a>
              ) : (
                <button ref={seuraavaRef} type="button" className="tn-cta-lime ln-cta ln-seuraava" onClick={seuraava} disabled={!seuraavaValmis} aria-busy={lataa && !seuraavaValmis}>
                  {viimeinen ? "Näytä tulos" : seuraavaValmis ? "Seuraava kysymys" : "Ladataan…"} <span aria-hidden="true">→</span>
                </button>
              )}
            </>
          )}
        </div>
        {t.kortti.kokoelma && !aloitettu && (
          <a className="ln-kokoelmalinkki" href={t.kortti.kokoelma.href}>{t.kortti.kokoelma.nimi} →</a>
        )}
      </div>
    </article>
  );
}
