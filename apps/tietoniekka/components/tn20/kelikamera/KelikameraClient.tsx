"use client";
// KELIKAMERA 1.5 – ARVAA PAIKKA (Heikki 16.12.2026, paketti Kelikamera-1.5-Claude; alkuperäinen CC-brief 11.12.2026).
//   - Kuva ja peli auki heti: ei aloitusnäkymää, ei Ohita-toimintoa eikä lukittuja vihjerivejä. Suurennus, säännöt ja haku
//     ovat ilmaisia.
//   - 1 000 p ja kolme yritystä. Viisi vihjettä (aihe ja hinta näkyvissä) avataan vapaasti; vihje ei vie yritystä eikä
//     väärä arvaus avaa vihjettä. Väärä arvaus −150 p ja yritys, palautteena suunta ja kilometrit kameralle.
//   - Tyhjä, tuntematon tai jo arvattu paikka ei maksa mitään. Oikea vastaus päättää kierroksen jäljellä olevin pistein;
//     kolmas väärä tai vahvistettu luovutus = 0 p.
//   - Tila selaimeen jokaisen toiminnon jälkeen (päivitys ja paluu palauttavat sen). Tilastoon yksi aloitus, vihje- ja
//     arvaustapahtumat ja yksi lopputulos (kelikamera_tapahtumat + vihjepeli_pelit); esikatselu merkitään erikseen.
//   - Työpöydällä kuva vasemmalla ja vihjeet + vastaus oikealla (1366 × 768 yhdellä näytöllä); mobiilissa yksi palsta,
//     syöte alareunassa kuten Mikä maa? (PELINÄKYMÄSÄÄNNÖT 3–4: uusin tieto lähimpänä syötettä).

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import KelikameraArkisto from "./KelikameraArkisto";
import NainPelaat, { type OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import { SeuraavaPeli } from "@/components/tn20/pelikehys/PeliTulos";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import { getSupabase } from "@/lib/supabase";
import { lisaaPelirivi } from "@/lib/seuranta";
import { seuraavatPelit } from "@/lib/pelimuodot";
import { merkitseKarttapassiin } from "@/lib/karttapassi";
import { jaetusta, kirjaaKartta } from "@/lib/karttamittaus";
import { ehdotukset } from "@/lib/vihjepeli/arvonta";
import type { Suunta } from "@/lib/vihjepeli/tyypit";
import { KARTTA_POHJA, KARTTA_VIEWBOX, karttaXY } from "@/lib/kelikamera/kartta";
import {
  KK_ALKUPISTEET, KK_JAKO_PERUS, KK_KOTI, KK_LAHDE, KK_NIMI, KK_OG_KUVAUS, KK_SAANTO, KK_SEO_OTSIKKO, KK_SIVU, KK_VIRHE, KK_YRITYKSET, SUUNTAAN,
  kierrosLinkki, kkPisteet, kkTuloslause,
  lueTila, onOikein, palaute, tallennaTila, tunnistaPaikka, uusiTila, vihjeet as vihjeetKierrokselle,
  type KkArkistoPaiva, type KkKierros, type KkLoppu, type KkPaikka, type KkTila, type KkVihjeId,
} from "@/lib/kelikamera/kelikamera";
import { kirjaaAloitus } from "@/lib/pelimittaus";

const SIJAINEN: Record<Suunta, string> = {
  pohjoinen: "pohjoisessa", koillinen: "koillisessa", "itä": "idässä", kaakko: "kaakossa",
  "etelä": "etelässä", lounas: "lounaassa", "länsi": "lännessä", luode: "luoteessa",
};
const ASTEET: Record<Suunta, number> = { pohjoinen: 0, koillinen: 45, "itä": 90, kaakko: 135, "etelä": 180, lounas: 225, "länsi": 270, luode: 315 };
/* Tuhaterotin itse: Node ja selaimet ryhmittelevät nelinumeroiset eri tavoin (1 000 vs 1000) → hydraatioero. */
const lukuna = { format: (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") };
const pistetta = (p: number) => `${lukuna.format(p)} p`;

function istunto(): string {
  try {
    let id = localStorage.getItem("tn_session_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("tn_session_id", id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

/** Esikatselu ja automaattitestit erotetaan tuotantotilastoista jo kirjoitettaessa. */
const testiSelain = () => typeof navigator !== "undefined" && !!navigator.webdriver;

type Tapahtuma = { tyyppi: "aloitus" | "vihje" | "arvaus" | "lopetus"; vihje?: KkVihjeId; jarjestys?: number; osuma?: boolean; syy?: KkLoppu };

/** Tilasto (kelikamera_tapahtumat). Best-effort: epäonnistuminen ei näy pelaajalle. */
async function kirjaa(k: KkKierros, esikatselu: boolean, rivit: Tapahtuma[]) {
  try {
    const sb = getSupabase() as unknown as { from: (t: string) => { insert: (r: unknown) => Promise<unknown> } } | null;
    if (!sb) return;
    const yhteiset = { session_id: istunto().slice(0, 64), pvm: k.iso, kohde: k.kohde, saanto: KK_SAANTO, arkisto: !!k.vanha, esikatselu: esikatselu || testiSelain() };
    await sb.from("kelikamera_tapahtumat").insert(rivit.map((r) => ({ ...yhteiset, ...r })));
  } catch {
    // tilasto jää saamatta — peli jatkuu normaalisti
  }
}

/** Lopputulos (vihjepeli_pelit, aihe kelikamera, sääntöversio 2). */
async function kirjaaTulos(k: KkKierros, esikatselu: boolean, t: KkTila, pisteet: number) {
  try {
    const sb = getSupabase();
    if (!sb) return;
    await lisaaPelirivi(sb, "vihjepeli_pelit", {
      aihe: "kelikamera", siemen: k.iso, kohde: k.kohde, paivan_kohde: !k.vanha, arvaukset: t.arvaukset, oikein: t.loppu === "ratkaistu",
      pisteet, session_id: istunto(), vihjeet: t.avatut, lopetus: t.loppu, saanto: KK_SAANTO, esikatselu: esikatselu || testiSelain(),
    });
  } catch {
    // tilasto jää saamatta
  }
}

const hiljaa = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** "Kuvattu 16.12. klo 12.30" (Helsingin aika). Aina päivämäärä: sama kuva on pelattavissa useamman päivän. */
export function kuvausaika(kuvattu: string | null): string | null {
  if (!kuvattu) return null;
  const osat = new Intl.DateTimeFormat("fi-FI", { timeZone: "Europe/Helsinki", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(kuvattu)).reduce<Record<string, string>>((a, p) => ({ ...a, [p.type]: p.value }), {});
  return `Kuvattu ${+osat.day}.${+osat.month}. klo ${osat.hour}.${osat.minute}`;
}

function Nuoli({ suunta, koko }: { suunta: Suunta; koko: number }) {
  return (
    <span className="mm-nuoli" role="img" aria-label={`Kamera on ${SIJAINEN[suunta]}`}>
      <svg viewBox="0 0 24 24" width={koko} height={koko} aria-hidden="true" style={{ transform: `rotate(${ASTEET[suunta]}deg)` }}>
        <path d="M12 19.5V5M6 11l6-6 6 6" />
      </svg>
    </span>
  );
}

/* Vihjeiden kuvakkeet (paketin prototyyppi): viivapiirros, väri currentColor. */
const KUVAKE: Record<KkVihjeId, string> = {
  tie: "M7 3L2 21M17 3L22 21M12 3V6M12 10V13M12 17V21",
  k1: "M3 20L9 6L14 15L17 10L22 20Z",
  k2: "M12 2.5L14.8 8.9L21.5 9.3L16.3 13.6L18 20.3L12 16.6L6 20.3L7.7 13.6L2.5 9.3L9.2 8.9Z",
  maakunta: "M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2V19M15 5V22",
  alkukirjain: "M4 20L11 3H13L20 20M7 14H17",
};
const Kuvake = ({ id }: { id: KkVihjeId }) => (
  <svg className="kk-v-ikoni" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={KUVAKE[id]} />
  </svg>
);
const Sydan = ({ taysi }: { taysi: boolean }) => (
  <svg className="kk-sydan" data-taysi={taysi || undefined} width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 20.5l-7.6-7.4C1.3 10 3 4.5 7.4 4.5c2 0 3.5 1.1 4.6 2.7 1.1-1.6 2.6-2.7 4.6-2.7 4.4 0 6.1 5.5 3 8.6z" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

const Teippi = ({ puoli, children }: { puoli: "v" | "o"; children: string }) => (
  <span className="kk-teippi" data-puoli={puoli} aria-hidden="true">{children}</span>
);

/** Kuva Tolppa-kehyksessä (CD 2): teipit, kuvausaika ja suurennus. Lähde kuvan alla (CC BY 4.0, brief). */
function Kuva({ k, avaa, teipit = true, koko, kuvaRef }: { k: KkKierros; avaa?: () => void; teipit?: boolean; koko?: "pieni"; kuvaRef?: React.Ref<HTMLButtonElement> }) {
  const aika = kuvausaika(k.kuva.kuvattu);
  const kuva = <img src={k.kuva.src} alt={`Kelikameran kuva ${k.paiva}`} width={k.kuva.leveys} height={k.kuva.korkeus} fetchPriority="high" decoding="async" />;
  return (
    <figure className="kk-kuva" data-koko={koko}>
      <div className="kk-kehys">
        {avaa ? (
          <button type="button" className="kk-kuva-sisa kk-kuva-nappi" aria-label="Suurenna kuva" onClick={avaa} ref={kuvaRef}>{kuva}</button>
        ) : (
          <div className="kk-kuva-sisa">{kuva}</div>
        )}
        {teipit && (
          <>
            <Teippi puoli="v">EI KURKITA</Teippi>
            <Teippi puoli="o">EIKÄ TÄTÄ</Teippi>
          </>
        )}
        {aika && (
          <span className="kk-aika">
            <svg className="kk-aika-ikoni" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" />
            </svg>
            {aika}
          </span>
        )}
        {avaa && (
          <span className="kk-koko" aria-hidden="true">
            <span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
            </span>
          </span>
        )}
      </div>
      <figcaption className="kk-lahde">
        Kuva: Fintraffic / <a href="https://www.digitraffic.fi/" target="_blank" rel="noopener">digitraffic.fi</a>,{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/deed.fi" target="_blank" rel="noopener license">CC BY 4.0</a>
      </figcaption>
    </figure>
  );
}

/** Suurennus: natiivi dialog (fokus sisään, Esc sulkee, fokus palaa kuvaan). Sama peliin valmisteltu kuva, ei kameran nimeä. */
function KokoNaytto({ k, auki, sulje }: { k: KkKierros; auki: boolean; sulje: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (auki && !d.open) d.showModal();
    if (!auki && d.open) d.close();
  }, [auki]);
  const aika = kuvausaika(k.kuva.kuvattu);
  return (
    <dialog ref={ref} className="kk-dialogi" aria-label="Kelikameran kuva suurennettuna" onClose={sulje} onClick={(e) => e.target === e.currentTarget && sulje()}>
      <div className="kk-dialogi-kuva">
        <img src={k.kuva.src} alt={`Kelikameran kuva ${k.paiva}`} width={k.kuva.leveys} height={k.kuva.korkeus} />
        <span className="kk-teippi kk-teippi-koko" aria-hidden="true">EI KURKITA ZOOMAAMALLAKAAN</span>
      </div>
      <div className="kk-dialogi-ala">
        {aika && <span>{aika}</span>}
        <span>{KK_LAHDE}</span>
      </div>
      <button type="button" className="kk-sulje" aria-label="Sulje" onClick={sulje} autoFocus>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </dialog>
  );
}

const SAANNOT: [OhjeKortti, OhjeKortti, OhjeKortti] = [
  { merkki: "3", otsikko: "Kolme yritystä", teksti: `Kelikamerapelissä aloitat ${lukuna.format(KK_ALKUPISTEET)} pisteellä. Väärä arvaus maksaa ${KK_VIRHE} pistettä ja kertoo suunnan ja matkan kameralle.` },
  { merkki: "5", otsikko: "Viisi vihjettä", teksti: "Avaa vihjeitä missä järjestyksessä tahansa. Vihje maksaa pisteitä mutta ei yritystä." },
  { merkki: "2", otsikko: "Kaksi kameraa viikossa", teksti: "Uusi kuva tiistaisin ja torstaisin. Kaikille sama." },
];

type Rivi = { paikka: KkPaikka; oikein: boolean; km: number; suunta: Suunta };

/** Tulosnäkymän kartta: kamera vihreänä renkaana, väärät arvaukset oransseina pisteinä katkoviivalla kameraan. */
function Kartta({ k, rivit }: { k: KkKierros; rivit: Rivi[] }) {
  const { x: vx, y: vy, w, h } = KARTTA_VIEWBOX;
  const [cx, cy] = karttaXY(k.oikea);
  const vaarat = rivit.filter((r) => !r.oikein);
  return (
    <svg className="kk-kartta" viewBox={`${vx} ${vy} ${w} ${h}`} role="img"
      aria-label={`Kamera ${k.oikea.paikka ?? k.oikea.kunta} ja väärät arvaukset Suomen kartalla`}>
      <image href={KARTTA_POHJA} x={vx} y={vy} width={w} height={h} />
      {vaarat.map((r, i) => {
        const [x, y] = karttaXY(r.paikka);
        return <path key={i} d={`M${x} ${y}L${cx} ${cy}`} stroke="#b53a19" strokeWidth="2.5" strokeDasharray="6 4" fill="none" />;
      })}
      {/* Kamera vihreänä renkaana, väärät arvaukset oransseina pisteinä päällä: lähelläkin olevat arvaukset jäävät näkyviin. */}
      <circle cx={cx} cy={cy} r="12" fill="none" stroke="#fff" strokeWidth="8" />
      <circle cx={cx} cy={cy} r="12" fill="none" stroke="#006342" strokeWidth="4.5" />
      {vaarat.map((r, i) => {
        const [x, y] = karttaXY(r.paikka);
        return <circle key={i} cx={x} cy={y} r="5.5" fill="#cb441e" stroke="#fff" strokeWidth="1.8" />;
      })}
    </svg>
  );
}

export default function KelikameraClient({ k, arkisto = [], esikatselu = false, seuraavaKamera = null }: { k: KkKierros; arkisto?: KkArkistoPaiva[]; esikatselu?: boolean; seuraavaKamera?: string | null }) {
  const [tila, setTila] = useState<KkTila>(() => uusiTila(k.kohde, !!k.vanha));
  const tilaRef = useRef(tila);
  const [syote, setSyote] = useState("");
  const [lista, setLista] = useState(false);
  const [valittu, setValittu] = useState(0);
  const [viesti, setViesti] = useState<ReactNode>("");
  const [kaikki, setKaikki] = useState(false);
  const [koko, setKoko] = useState(false);
  const [luovutus, setLuovutus] = useState(false);
  const [tuorein, setTuorein] = useState<KkVihjeId | null>(null);
  const [jakoAuki, setJakoAuki] = useState(false);
  const jakoNappi = useRef<HTMLButtonElement>(null);
  const kentta = useRef<HTMLInputElement>(null);
  const juuri = useRef<HTMLDivElement>(null);
  const kuvaNappi = useRef<HTMLButtonElement>(null);
  const avatutAlue = useRef<HTMLDivElement>(null);
  const syoteAlue = useRef<HTMLDivElement>(null);
  const jatkaNappi = useRef<HTMLButtonElement>(null);

  const o = k.oikea;
  const nimi = o.paikka ?? o.kunta;
  const nimiJaKunta = o.paikka ? `${o.paikka} (${o.kunta})` : o.kunta;
  const paikat = useMemo(() => new Map(k.paikat.map((p) => [p.nimi, p])), [k.paikat]);
  const oikein = useMemo(() => (n: string) => {
    const p = paikat.get(n);
    return !!p && (p.kunta === o.kunta || onOikein(k, p));
  }, [paikat, o.kunta, k]);
  const vihjeet = useMemo(() => vihjeetKierrokselle(k), [k]);

  useEffect(() => {
    if (jaetusta()) kirjaaKartta("saapuminen", { peli: "kelikamera" });
  }, []);

  /* Palautus päivityksestä ja paluusta: sama kierros (päivä + kohde) ja sääntöversio. */
  useEffect(() => {
    const t = lueTila(k.iso);
    if (t && t.kohde === k.kohde && t.arvaukset.every((a) => paikat.has(a))) {
      tilaRef.current = t;
      setTila(t);
    }
  }, [k.iso, k.kohde, paikat]);

  const rivit: Rivi[] = useMemo(() => tila.arvaukset.flatMap((a): Rivi[] => {
    const p = paikat.get(a);
    if (!p) return [];
    const f = palaute(p, o);
    return [{ paikka: p, oikein: oikein(a), km: f.km, suunta: f.suunta }];
  }), [tila.arvaukset, paikat, o, oikein]);
  const vaarat = rivit.filter((r) => !r.oikein).length;
  const pisteet = kkPisteet(tila, vaarat);
  const valmis = !!tila.loppu;
  const jaljella = KK_YRITYKSET - vaarat;

  /** Ainoa tapa muuttaa tilaa: laskee uuden tilan viimeisimmästä (ref), joten tuplanapautus ei vähennä kahdesti. */
  const muuta = (f: (t: KkTila) => KkTila | null): KkTila | null => {
    const vanha = tilaRef.current;
    const uusi = f(vanha);
    if (!uusi || uusi === vanha) return null;
    const ekaToiminto = !vanha.aloitettu;
    const loppui = !!uusi.loppu && !vanha.loppu;
    const tallennettava: KkTila = { ...uusi, aloitettu: true, ...(loppui ? { kirjattu: true } : {}) };
    tilaRef.current = tallennettava;
    setTila(tallennettava);
    tallennaTila(k.iso, tallennettava);
    const tapahtumat: Tapahtuma[] = ekaToiminto ? [{ tyyppi: "aloitus" }] : [];
    /* Karttapelien yhteinen mittaus (Karttapelit 2.4 §10): aloitus ja valmis vierailun eri pelien laskentaan. */
    if (ekaToiminto) kirjaaKartta("aloitus", { peli: "kelikamera", tapa: k.vanha ? "arkisto" : "yhteinen" });
    const uusiVihje = tallennettava.avatut.find((id) => !vanha.avatut.includes(id));
    if (uusiVihje) tapahtumat.push({ tyyppi: "vihje", vihje: uusiVihje });
    if (tallennettava.arvaukset.length > vanha.arvaukset.length) {
      const a = tallennettava.arvaukset[tallennettava.arvaukset.length - 1];
      tapahtumat.push({ tyyppi: "arvaus", jarjestys: tallennettava.arvaukset.length, osuma: oikein(a) });
    }
    if (loppui && !vanha.kirjattu) {
      tapahtumat.push({ tyyppi: "lopetus", syy: tallennettava.loppu! });
      const v = tallennettava.arvaukset.filter((a) => !oikein(a)).length;
      const p = kkPisteet(tallennettava, v);
      void kirjaaTulos(k, esikatselu, tallennettava, p);
      /* Karttapassi (Karttapelit 2.4, Heikki 17.12.2026): merkintä kierroksen päättyessä pelipäivälle, myös ilman ratkaisua
         ja arkistokierroksesta. Tallenteesta palautettu valmis kierros ei kulje tätä kautta, joten vanhan tuloksen avaus ei merkitse. */
      merkitseKarttapassiin("kelikamera", { pisteet: p, teksti: tallennettava.loppu === "ratkaistu" ? pistetta(p) : `${pistetta(p)} · ei ratkennut` }, k.vanha ? null : k.iso);
      kirjaaKartta("valmis", { peli: "kelikamera", tapa: k.vanha ? "arkisto" : "yhteinen" });
    }
    if (tapahtumat.length) void kirjaa(k, esikatselu, tapahtumat);
    return tallennettava;
  };

  const liike = (): ScrollBehavior => (hiljaa() ? "auto" : "smooth");
  /** Mobiilissa avattu vihje tai uusi arvaus näkyviin syötteen yläpuolelle (syöte on sticky). */
  const nakyviin = (el: HTMLElement | null) => {
    if (!el) return;
    const s = syoteAlue.current;
    const peitto = s && getComputedStyle(s).position === "sticky" ? s.offsetHeight : 0;
    const r = el.getBoundingClientRect();
    if (r.bottom > innerHeight - peitto - 8 || r.top < 0) {
      el.style.scrollMarginBottom = `${peitto + 12}px`;
      el.scrollIntoView({ block: "end", behavior: liike() });
    }
  };

  const avaaVihje = (id: KkVihjeId) => {
    const v = vihjeet.find((x) => x.id === id);
    const t = muuta((t) => (t.loppu || t.avatut.includes(id) ? null : { ...t, avatut: [...t.avatut, id] }));
    if (!t || !v) return;
    setTuorein(id);
    setLuovutus(false);
    setViesti(`${v.aihe}: −${v.hinta} p. Pisteitä jäljellä ${pistetta(kkPisteet(t, vaarat))}.`);
    requestAnimationFrame(() => nakyviin(avatutAlue.current));
  };

  // ── Haku ──
  const arvatut = useMemo(() => new Set(tila.arvaukset), [tila.arvaukset]);
  const ehdot = useMemo(() => (syote.trim() ? ehdotukset(k.paikat, syote, 8).filter((p) => !arvatut.has(p.nimi)).slice(0, 5) : []), [syote, k.paikat, arvatut]);
  const listaAuki = lista && ehdot.length > 0 && !valmis;

  /* Ehdotukset kuten Mikä maa? (PELINÄKYMÄSÄÄNNÖT 3): mobiilissa nappirivi kentän yläpuolella, desktopilla lista alle. */
  const [rivina, setRivina] = useState(false);
  useLayoutEffect(() => {
    if (!listaAuki) return;
    const s = syoteAlue.current;
    setRivina(!!s && getComputedStyle(s).position === "sticky");
  }, [listaAuki]);

  const valitse = (p: KkPaikka) => {
    setSyote(p.nimi);
    setLista(false);
    setViesti("");
    kentta.current?.focus();
  };

  const arvaa = () => {
    if (tilaRef.current.loppu) return;
    const p = tunnistaPaikka(k.paikat, syote) ?? (ehdot.length === 1 ? ehdot[0] : null);
    if (!p) {
      setViesti(syote.trim() ? "Paikkaa ei löytynyt. Valitse nimi listasta." : "Kirjoita kunnan tai paikan nimi.");
      setLista(true);
      return;
    }
    if (tilaRef.current.arvaukset.includes(p.nimi)) {
      setViesti(`Kokeilit jo: ${p.nimi}. Yritys säilyy.`);
      return;
    }
    const osui = oikein(p.nimi);
    kirjaaAloitus("kelikamera", null);
    const t = muuta((t) => {
      if (t.loppu || t.arvaukset.includes(p.nimi)) return null;
      const arvaukset = [...t.arvaukset, p.nimi];
      const v = arvaukset.filter((a) => !oikein(a)).length;
      return { ...t, arvaukset, loppu: osui ? "ratkaistu" : v >= KK_YRITYKSET ? "yritykset" : null };
    });
    if (!t) return;
    setSyote("");
    setLista(false);
    setValittu(0);
    setLuovutus(false);
    if (t.loppu) {
      setViesti(osui ? `Oikein: ${p.nimi}.` : `Oikea paikka oli ${nimiJaKunta}.`);
      requestAnimationFrame(() => juuri.current?.scrollIntoView({ block: "start", behavior: liike() }));
      return;
    }
    const f = palaute(p, o);
    const j = KK_YRITYKSET - t.arvaukset.length;
    setViesti(`Väärin: ${p.nimi}. Kamera on ${lukuna.format(f.km)} km ${SUUNTAAN[f.suunta]}. −${KK_VIRHE} p, ${j === 1 ? "1 yritys" : `${j} yritystä`} jäljellä.`);
    requestAnimationFrame(() => nakyviin(syoteAlue.current?.previousElementSibling as HTMLElement | null));
  };

  const luovuta = () => {
    const t = muuta((t) => (t.loppu ? null : { ...t, loppu: "luovutus" }));
    setLuovutus(false);
    if (t) requestAnimationFrame(() => juuri.current?.scrollIntoView({ block: "start", behavior: liike() }));
  };

  useEffect(() => {
    if (luovutus) jatkaNappi.current?.focus();
  }, [luovutus]);

  const nappain = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && ehdot.length) {
      e.preventDefault();
      setLista(true);
      setValittu((v) => (listaAuki ? (v + 1) % ehdot.length : 0));
    } else if (e.key === "ArrowUp" && listaAuki) {
      e.preventDefault();
      setValittu((v) => (v - 1 + ehdot.length) % ehdot.length);
    } else if (e.key === "Escape") {
      setLista(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (e.repeat) return;
      if (listaAuki && !tunnistaPaikka(k.paikat, syote)) valitse(ehdot[Math.min(valittu, ehdot.length - 1)]);
      else arvaa();
    }
  };

  const suljeKoko = () => {
    setKoko(false);
    requestAnimationFrame(() => kuvaNappi.current?.focus());
  };
  const dialogi = <KokoNaytto k={k} auki={koko} sulje={suljeKoko} />;
  const eyebrow = k.teema ? `${k.teema} · ${k.paiva}` : `${KK_NIMI} ${k.paiva}`;

  if (valmis) {
    /* Kelikamera 1.6 (Heikki 17.12.2026), mobiilissa järjestys: lopputapa → paikka → pisteet → määrät → seuraava kamera →
       Jaa peli · Näytä kaikki vihjeet → kartta ja paikan tieto → alkuperäinen kuva → kaupunkivisa → Kaikki karttapelit →
       (arkisto) → Pelaa seuraavaksi. Leveällä kaksi palstaa: tulos ja jatko vasemmalla, kartta ja kuva oikealla.
       Paikka ja tulos kerran: ei toistoa arvauslistassa eikä jakoalueessa. */
    const ratkesi = tila.loppu === "ratkaistu";
    const pisin = Math.max(...`${nimi} ${o.paikka ? o.kunta : ""}`.split(/[\s-]+/).map((w) => w.length + 1));
    const url = typeof location !== "undefined" ? `${location.origin}${kierrosLinkki(k.iso)}` : null;
    const vaaratRivit = rivit.filter((r) => !r.oikein);
    const lisatiedot = [o.maakunta, o.tie].filter(Boolean).join(" · ");
    return (
      <div className="mm kk" data-iho="tumma" ref={juuri}>
        <Pelipalkki iho="tumma" peli={KK_NIMI} koti={KK_KOTI} />
        <main className="pk-tulos-ulko">
          <div className="pk-tulos kk-tulos16">
            <section className="kk-t-paa" aria-live="polite" aria-labelledby="kk-tulos-h">
              <p className="mm-eyebrow">{eyebrow}</p>
              <h1 className="kk-tulos-h1" id="kk-tulos-h" data-ok={ratkesi || undefined}>{ratkesi ? "Löysit kameran!" : "Oikea vastaus"}</h1>
              <div className="kk-paikka-t">
                <p className="kk-paikka-nimi" style={{ "--mm-len": pisin } as CSSProperties}>
                  {nimi}{o.paikka && <span className="kk-paikka-kunta">{`, ${o.kunta}`}</span>}
                </p>
              </div>
              <p className="kk-pisteet" aria-label={`${lukuna.format(pisteet)} pistettä tuhannesta`}>
                <span>{lukuna.format(pisteet)}</span> / {lukuna.format(KK_ALKUPISTEET)} p
              </p>
              <p className="kk-tulos-meta">{`Arvauksia ${tila.arvaukset.length}/${KK_YRITYKSET} · Vihjeitä ${tila.avatut.length}/${vihjeet.length}`}</p>
              {seuraavaKamera && (
                <p className="kk-seuraava">
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                  {`Seuraava kelikamera ${seuraavaKamera}`}
                </p>
              )}
              <div className="kk-toiminnot">
                <button ref={jakoNappi} type="button" className="kk-toiminto" onClick={() => { kirjaaKartta("jako_avaus", { peli: "kelikamera" }); setJakoAuki(true); }} aria-haspopup="dialog">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></svg>
                  Jaa peli
                </button>
                <button type="button" className="kk-toiminto" aria-expanded={kaikki} aria-controls="kk-kaikki" onClick={() => setKaikki((v) => !v)}>
                  {kaikki ? "Piilota vihjeet" : "Näytä kaikki vihjeet"}
                </button>
              </div>
              {kaikki && (
                <ul className="kk-kaikki-vihjeet" id="kk-kaikki" aria-label="Kaikki vihjeet">
                  {vihjeet.map((v) => (
                    <li key={v.id}><b>{v.aihe}</b> {v.teksti}</li>
                  ))}
                </ul>
              )}
            </section>

            <section className="kk-t-tieto" aria-label="Kameran sijainti">
              <figure className="kk-kartta-kuva">
                <Kartta k={k} rivit={rivit} />
                <figcaption>Kartta: Natural Earth</figcaption>
              </figure>
              <div className="kk-t-teksti">
                {lisatiedot && <p className="kk-paikka-tiedot">{lisatiedot}</p>}
                {o.kuvaus && <p className="kk-paikka-kuvaus">{o.kuvaus}</p>}
                {vaaratRivit.length > 0 && (
                  <ul className="kk-tulos-arvaukset" aria-label="Väärät arvauksesi">
                    {vaaratRivit.map((r) => (
                      <li key={r.paikka.nimi}>
                        <span className="kk-merkki" aria-hidden="true">×</span>
                        <span className="kk-ta-nimi">{r.paikka.nimi}</span>
                        <span className="kk-ta-km">{`${lukuna.format(r.km)} km kamerasta`}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {/* Tarkempi sijainti (Heikki 17.12.2026, selvitys): OpenStreetMapin karttasivu uuteen välilehteen. Upotettu
                    lähikartta vaatisi karttatiilipalvelun, joten se on jatkokehitystä. */}
                <a className="kk-paikka-linkki" href={`https://www.openstreetmap.org/?mlat=${o.lat.toFixed(5)}&mlon=${o.lon.toFixed(5)}#map=14/${o.lat.toFixed(5)}/${o.lon.toFixed(5)}`}
                  target="_blank" rel="noopener">
                  Näytä tarkempi sijainti<span className="mm-sr"> (avautuu OpenStreetMapiin)</span> <span aria-hidden="true">↗</span>
                </a>
              </div>
            </section>

            <div className="kk-t-kuva">
              <Kuva k={k} teipit={false} avaa={() => setKoko(true)} koko="pieni" kuvaRef={kuvaNappi} />
            </div>

            {o.kaupunkivisa && (
              <div className="kk-t-cta">
                <a className="tn-cta-lime kk-jatko-cta" href={o.kaupunkivisa.href}>{`Pelaa ${o.kaupunkivisa.nimi}-visa`} <span aria-hidden="true">→</span></a>
              </div>
            )}
          </div>
          <div className="pk-tulos kk-tulos16-ala">
            <nav className="pk-tulos-linkit" aria-label="Muut karttapelit">
              {/* Jaettu vanha kierros: tie uusimpaan kameraan ennen kuin arkisto aukeaa (31.12.). */}
              {k.vanha && <a href={esikatselu ? `${KK_SIVU}${typeof location !== "undefined" ? location.search.replace(/[?&]pvm=[^&]*/, "").replace(/^&/, "?") : ""}` : KK_SIVU}>Uusin kelikamera</a>}
              <a href={KK_KOTI.href}>{KK_KOTI.linkki}</a>
            </nav>
            <KelikameraArkisto paivat={arkisto} iso={k.iso} />
            <SeuraavaPeli seuraavat={seuraavatPelit("kelikamera", "matkakohteet")} />
          </div>
        </main>
        <JakoIkkuna
          auki={jakoAuki}
          sulje={() => { setJakoAuki(false); jakoNappi.current?.focus(); }}
          otsikko="Jaa peli"
          nimi={KK_NIMI}
          kuva={`/og/kelikamera/${k.iso}`}
          viesti={{ perus: KK_JAKO_PERUS }}
          tuloslause={kkTuloslause(pisteet)}
          url={url}
          tulosUrl={url}
          linkkikortti={{ otsikko: KK_SEO_OTSIKKO, kuvaus: KK_OG_KUVAUS }}
          onKanava={(kanava, v, t) => kirjaaKartta(v === "aloitus" ? "jako_kanava" : "jako_vahvistettu", { peli: "kelikamera", tapa: kanava === "jaa" ? "jakovalikko" : kanava, tulos: t })}
        />
        {dialogi}
      </div>
    );
  }

  const palkkiTila = (
    <span className="kk-palkki-tila">
      <span className="kk-sydamet" role="img" aria-label={`${jaljella === 1 ? "1 yritys" : `${jaljella} yritystä`} jäljellä`}>
        {Array.from({ length: KK_YRITYKSET }, (_, i) => <Sydan key={i} taysi={i < jaljella} />)}
      </span>
      <span className="kk-palkki-p" aria-label={`${lukuna.format(pisteet)} pistettä`}>{pistetta(pisteet)}</span>
    </span>
  );

  const ehdotusLista = (
    <ul className="mm-ehdotukset" id="kk-ehdotukset" role="listbox" aria-label="Ehdotukset" aria-orientation={rivina ? "horizontal" : undefined} data-rivi={rivina || undefined}>
      {ehdot.map((p, i) => (
        <li key={p.nimi} id={`kk-e-${i}`} role="option" aria-selected={i === valittu} onPointerDown={(e) => e.preventDefault()} onClick={() => valitse(p)}>
          {p.nimi}
        </li>
      ))}
    </ul>
  );

  const avatut = tila.avatut.map((id) => vihjeet.find((v) => v.id === id)!).filter(Boolean);

  return (
    <div className="mm kk" data-iho="tumma" ref={juuri}>
      <Pelipalkki iho="tumma" peli={KK_NIMI} koti={KK_KOTI} tila={palkkiTila} pelissa paluuNuoli />
      <div className="mm-main kk-main">
        <div className="kk-lauta15">
          <section className="kk-vasen" aria-labelledby="kk-h1">
            <p className="kk-kierros">{eyebrow}</p>
            <h1 className="kk-h1" id="kk-h1">Missä päin Suomea ollaan?</h1>
            <Kuva k={k} avaa={() => setKoko(true)} kuvaRef={kuvaNappi} />
          </section>

          <section className="kk-oikea" aria-labelledby="kk-vihjeet-h">
            <h2 className="kk-h2" id="kk-vihjeet-h">Valitse vihje <span>tai arvaa suoraan</span></h2>
            <div className="kk-vihjenapit">
              {vihjeet.map((v) => {
                const auki = tila.avatut.includes(v.id);
                return (
                  <button key={v.id} type="button" className="kk-vnappi" data-auki={auki || undefined} aria-disabled={auki || undefined}
                    aria-label={auki ? `${v.aihe}, avattu` : `${v.aihe}, avaa vihje ${v.hinta} pisteellä`}
                    onClick={() => !auki && avaaVihje(v.id)}>
                    <Kuvake id={v.id} />
                    <span className="kk-vnappi-aihe">{v.aihe}</span>
                    <span className="kk-vnappi-hinta" aria-hidden="true">{auki ? "✓" : `−${v.hinta} p`}</span>
                  </button>
                );
              })}
            </div>
            {avatut.length > 0 && (
              <div className="kk-avatut" ref={avatutAlue}>
                {avatut.map((v) => (
                  <p key={v.id} className="kk-avattu" data-tuorein={v.id === tuorein || undefined} data-uusi={v.id === tuorein ? "" : undefined}>
                    <span className="kk-avattu-aihe">{v.aihe}</span> {v.teksti}
                  </p>
                ))}
              </div>
            )}
            {rivit.length > 0 && (
              <ol className="kk-arvaukset" aria-label="Arvauksesi">
                {rivit.map((r, i) => (
                  <li key={r.paikka.nimi} data-uusi={i === rivit.length - 1 ? "" : undefined}>
                    <span className="kk-merkki" aria-hidden="true">×</span>
                    <span className="mm-rivi-nimi"><span className="mm-sr">Väärin: </span>{r.paikka.nimi}</span>
                    <span className="kk-arv-matka">{`${lukuna.format(r.km)} km ${SUUNTAAN[r.suunta]}`}</span>
                    <Nuoli suunta={r.suunta} koko={16} />
                  </li>
                ))}
              </ol>
            )}

            <div className="mm-syote kk-syote" ref={syoteAlue}>
              {listaAuki && rivina && ehdotusLista}
              <form className="kk-lomake" onSubmit={(e) => { e.preventDefault(); arvaa(); }}>
                <label className="kk-label" htmlFor="kk-kentta">Missä kamera on?</label>
                <div className="mm-syoterivi">
                  <div className="mm-haku">
                    <input
                      ref={kentta}
                      id="kk-kentta"
                      className="mm-kentta"
                      type="text"
                      inputMode="text"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="words"
                      spellCheck={false}
                      enterKeyHint="go"
                      maxLength={70}
                      placeholder="Kunta tai paikka"
                      role="combobox"
                      aria-autocomplete="list"
                      aria-expanded={listaAuki}
                      aria-controls="kk-ehdotukset"
                      aria-activedescendant={listaAuki ? `kk-e-${Math.min(valittu, ehdot.length - 1)}` : undefined}
                      value={syote}
                      onChange={(e) => { setSyote(e.target.value); setLista(true); setValittu(0); setViesti(""); }}
                      onKeyDown={nappain}
                      onFocus={() => setLista(true)}
                      onBlur={() => setTimeout(() => setLista(false), 150)}
                    />
                    {listaAuki && !rivina && ehdotusLista}
                  </div>
                  <button type="submit" className="tn-cta-lime mm-arvaa">Arvaa</button>
                </div>
              </form>
              <p className="mm-viesti kk-viesti" role="status" aria-live="polite">{viesti}</p>
              {luovutus ? (
                <div className="kk-luovutus" role="group" aria-label="Luovutetaanko?">
                  <span className="kk-luovutus-k">Näytetäänkö vastaus? Saat 0 pistettä.</span>
                  <button type="button" className="kk-luovutus-ei" ref={jatkaNappi} onClick={() => { setLuovutus(false); kentta.current?.focus(); }}>Jatka peliä</button>
                  <button type="button" className="kk-luovutus-kylla" onClick={luovuta}>Näytä vastaus</button>
                </div>
              ) : (
                <button type="button" className="mm-ohita kk-luovuta" onClick={() => setLuovutus(true)}>Luovuta ja näytä vastaus</button>
              )}
            </div>
          </section>
        </div>
        <NainPelaat kohdat={SAANNOT} id="kk-ohje-h" className="kk-ohje" />
        <KelikameraArkisto paivat={arkisto} iso={k.iso} className="kk-arkisto-peli" />
      </div>
      {dialogi}
    </div>
  );
}
