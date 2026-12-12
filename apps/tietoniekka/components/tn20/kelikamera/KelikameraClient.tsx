"use client";
// KELIKAMERA – ARVAA PAIKKA (CC-brief 11.12.2026, CD "Tolppa · tumma" 2, 3, 7, 8, 9). Päivän kelikameran kuva, kuusi
// yritystä ja vihjeet kuten Mikä maa? (VihjepeliClient on malli; Mikä maa? pysyy koskemattomana, joten tämä on oma
// komponentti, joka käyttää samoja jaettuja osia ja mm-*-tyylejä).
//   - Kuva Tolppa-kehyksessä teippeineen (CD 2), kuvausaika vasemmassa alakulmassa, koko näytön nappi oikeassa (CD 3).
//   - A-päivä: alussa pelkkä kuva. B-päivä: kuva + maakunta. Väärä arvaus tai ohitus avaa seuraavan vihjeen
//     (lib/kelikamera/kelikamera.ts vihjejono). Uusin vihje alimpana lähimpänä syötettä (PELINÄKYMÄSÄÄNNÖT 4).
//   - Väärä arvaus: etäisyys ja suunta arvatun kunnan keskipisteestä kameraan.
//   - Arkisto (Heikki 12.12.): 14 edellistä päivää kuvarivinä aloituksessa ja tuloksessa (KelikameraArkisto).
//   - Tulos selaimeen (kerran päivässä) ja tilastoon (vihjepeli_pelit, aihe kelikamera). Jako ei paljasta paikkaa.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import KelikameraArkisto from "./KelikameraArkisto";
import NainPelaat, { type OhjeKortti } from "@/components/tn20/ohjeet/NainPelaat";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import { SeuraavaPeli } from "@/components/tn20/pelikehys/PeliTulos";
import Jakoalue from "@/components/tn20/jako/Jakoalue";
import { getSupabase } from "@/lib/supabase";
import { lisaaPelirivi } from "@/lib/seuranta";
import { seuraavatPelit } from "@/lib/pelimuodot";
import { jarjestysluvulla } from "@/lib/korttinimi";
import { ehdotukset, pisteet } from "@/lib/vihjepeli/arvonta";
import type { Suunta } from "@/lib/vihjepeli/tyypit";
import {
  ARVAUKSIA, KK_KOTI, KK_LAHDE, KK_NIMI, KK_SIVU, OHITA, SUUNTAAN, alkuvihje, jakoteksti, lueTallenne, onOikein, palaute,
  tallenneAvain, tunnistaPaikka, vihjejono, type KkArkistoPaiva, type KkKierros, type KkPaikka, type KkTallenne, type KkVihje,
} from "@/lib/kelikamera/kelikamera";

const SIJAINEN: Record<Suunta, string> = {
  pohjoinen: "pohjoisessa", koillinen: "koillisessa", "itä": "idässä", kaakko: "kaakossa",
  "etelä": "etelässä", lounas: "lounaassa", "länsi": "lännessä", luode: "luoteessa",
};
const ASTEET: Record<Suunta, number> = { pohjoinen: 0, koillinen: 45, "itä": 90, kaakko: 135, "etelä": 180, lounas: 225, "länsi": 270, luode: 315 };
const lukuna = new Intl.NumberFormat("fi-FI");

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

/** Tilasto (vihjepeli_pelit). Best-effort: epäonnistuminen ei näy pelaajalle. */
async function tallenna(r: { iso: string; kohde: string; vanha: boolean; arvaukset: string[]; oikein: boolean }) {
  try {
    const sb = getSupabase();
    if (!sb) return;
    await lisaaPelirivi(sb, "vihjepeli_pelit", {
      aihe: "kelikamera", siemen: r.iso, kohde: r.kohde, paivan_kohde: !r.vanha, arvaukset: r.arvaukset,
      oikein: r.oikein, pisteet: pisteet(r.oikein ? r.arvaukset.length : null), session_id: istunto(),
    });
  } catch {
    // tilasto jää saamatta — peli jatkuu normaalisti
  }
}

const hiljaa = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** "Kuvattu eilen klo 12.30" (Helsingin aika suhteessa pelipäivään); arkistossa päivämäärä. */
export function kuvausaika(kuvattu: string | null, iso: string, vanha = false): string | null {
  if (!kuvattu) return null;
  const t = new Date(kuvattu);
  const osat = new Intl.DateTimeFormat("fi-FI", { timeZone: "Europe/Helsinki", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(t).reduce<Record<string, string>>((a, p) => ({ ...a, [p.type]: p.value }), {});
  const pvm = `${osat.year}-${osat.month}-${osat.day}`;
  const eilen = new Date(Date.parse(`${iso}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
  const paiva = vanha ? `${+osat.day}.${+osat.month}.` : pvm === iso ? "tänään" : pvm === eilen ? "eilen" : `${+osat.day}.${+osat.month}.`;
  return `Kuvattu ${paiva} klo ${osat.hour}.${osat.minute}`;
}

function Nuoli({ suunta, koko }: { suunta: Suunta; koko: number }) {
  return (
    <span className="mm-nuoli" role="img" aria-label={`Oikea paikka on ${SIJAINEN[suunta]}`}>
      <svg viewBox="0 0 24 24" width={koko} height={koko} aria-hidden="true" style={{ transform: `rotate(${ASTEET[suunta]}deg)` }}>
        <path d="M12 19.5V5M6 11l6-6 6 6" />
      </svg>
    </span>
  );
}

/** Lähestymispalkki: Suomen mittakaavassa 1 100 km → lähes tyhjä, väri sinisestä oranssiin (kuten Mikä maa?). */
function Palkki({ km }: { km: number }) {
  const t = Math.max(0.08, Math.min(1, 1 - km / 1100));
  const c = [79, 126, 162].map((v, i) => Math.round(v + ([240, 138, 93][i] - v) * t));
  return (
    <span className="mm-palkki" aria-hidden="true">
      <span style={{ "--mm-t": t.toFixed(3), "--mm-lampo": `rgb(${c.join(",")})` } as CSSProperties} />
    </span>
  );
}

function Lokerot({ arvaukset, oikein, valmis, iso }: { arvaukset: string[]; oikein: (a: string) => boolean; valmis: boolean; iso?: boolean }) {
  const n = arvaukset.length;
  const ratkesi = arvaukset.some(oikein);
  const nimi = valmis ? (ratkesi ? `Oikein ${jarjestysluvulla(n)} yrityksellä kuudesta` : "Ei oikein kuudella yrityksellä") : `Yritys ${n + 1} kuudesta`;
  return (
    <span className="mm-lokerot" data-iso={iso || undefined} role="img" aria-label={nimi}>
      {Array.from({ length: ARVAUKSIA }, (_, i) => {
        const a = arvaukset[i];
        const tila = a === undefined ? (i === n && !valmis ? "nyt" : "tuleva") : oikein(a) ? "ok" : a === OHITA ? "ohi" : "vaara";
        return <span key={i} data-tila={tila}>{tila === "ok" ? "✓" : tila === "vaara" ? "✗" : tila === "ohi" ? "–" : i + 1}</span>;
      })}
    </span>
  );
}

const Teippi = ({ puoli, children }: { puoli: "v" | "o"; children: string }) => (
  <span className="kk-teippi" data-puoli={puoli} aria-hidden="true">{children}</span>
);

/** Kuva Tolppa-kehyksessä (CD 2): teipit, kuvausaika ja koko näytön nappi. Lähde kuvan alla (CC BY 4.0, brief). */
function Kuva({ k, avaa, teipit = true, koko }: { k: KkKierros; avaa?: () => void; teipit?: boolean; koko?: "pieni" }) {
  const aika = kuvausaika(k.kuva.kuvattu, k.iso, k.vanha);
  return (
    <figure className="kk-kuva" data-koko={koko}>
      <div className="kk-kehys">
        <div className="kk-kuva-sisa">
          <img src={k.kuva.src} alt={`Päivän kelikameran kuva ${k.paiva}`} width={k.kuva.leveys} height={k.kuva.korkeus} fetchPriority="high" decoding="async" />
        </div>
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
          <button type="button" className="kk-koko" aria-label="Avaa kuva koko näytölle" onClick={avaa}>
            <span aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="kk-lahde">{KK_LAHDE}</figcaption>
    </figure>
  );
}

/** Koko näytön kuva (CD 3): natiivi dialog (fokus sisään ja takaisin, Esc sulkee). Mobiilissa kuvaa voi nipistää. */
function KokoNaytto({ k, auki, sulje }: { k: KkKierros; auki: boolean; sulje: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (auki && !d.open) d.showModal();
    if (!auki && d.open) d.close();
  }, [auki]);
  const aika = kuvausaika(k.kuva.kuvattu, k.iso, k.vanha);
  return (
    <dialog ref={ref} className="kk-dialogi" aria-label="Kelikameran kuva koko näytöllä" onClose={sulje} onClick={(e) => e.target === e.currentTarget && sulje()}>
      <div className="kk-dialogi-kuva">
        <img src={k.kuva.src} alt={`Päivän kelikameran kuva ${k.paiva}`} width={k.kuva.leveys} height={k.kuva.korkeus} />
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
  { merkki: "6", otsikko: "Arvaa paikka", teksti: "Tunnista kelikameran sijainti. Sinulla on kuusi yritystä." },
  { merkki: { kuvake: "nuoli" }, otsikko: "Pääse lähemmäs", teksti: "Saat jokaisesta väärästä arvauksesta etäisyyden, suunnan ja uuden vihjeen." },
  { merkki: "1", otsikko: "Palaa huomenna", teksti: "Joka päivä uusi kamera. Kaikille sama kuva." },
];

function Aloitus({ k, arkisto, pelattu, aloita }: { k: KkKierros; arkisto: KkArkistoPaiva[]; pelattu: boolean; aloita: () => void }) {
  return (
    <div className="mm-in-sivu" data-iho="tumma">
      <Pelipalkki iho="tumma" peli={KK_NIMI} koti={KK_KOTI} />
      <main className="mm-in kk-in">
        <div className="mm-in-yla">
          <span className="mm-in-eyebrow">{k.teema ? `${k.teema} · ${k.paiva}` : `${k.vanha ? "Kamera" : "Päivän kamera"} · ${k.paiva}`}</span>
          <div className="mm-in-otsikko">
            {/* Heikki 11.12.: pelin nimi kultaisena yläotsikkona, kysymys koukkuna. Pisin sana "ollaan?" 7 merkkiä. */}
            <h1 className="mm-in-h1 kk-in-h1" style={{ "--mm-in-lw": 7 } as CSSProperties}>
              <span className="kk-in-nimi">{KK_NIMI}</span> Missä päin Suomea ollaan?
            </h1>
          </div>
          <div className="kk-in-kuva">
            <Kuva k={k} />
          </div>
          <div className="mm-in-toiminto">
            <button type="button" className="tn-cta-lime mm-in-cta" onClick={aloita}>{pelattu ? "Katso tuloksesi" : "Arvaa paikka"}</button>
          </div>
        </div>
        <KelikameraArkisto paivat={arkisto} iso={k.iso} className="kk-arkisto-in" />
        <NainPelaat kohdat={SAANNOT} id="kk-in-ohje-h" className="mm-in-ohje" />
      </main>
    </div>
  );
}

type Rivi = { paikka: KkPaikka | null; nimi: string; oikein: boolean; km: number; suunta: Suunta };

function VihjeSisalto({ v }: { v: KkVihje }) {
  if (v.tyyppi === "vaakuna") {
    return (
      <span className="kk-vaakuna">
        <img src={v.src} alt="Kunnan vaakuna" width={56} height={66} />
      </span>
    );
  }
  return <span className="mm-uusin-t">{v.teksti}</span>;
}

export default function KelikameraClient({ k, arkisto = [] }: { k: KkKierros; arkisto?: KkArkistoPaiva[] }) {
  const [arvaukset, setArvaukset] = useState<string[]>([]);
  const [syote, setSyote] = useState("");
  const [lista, setLista] = useState(false);
  const [valittu, setValittu] = useState(0);
  const [viesti, setViesti] = useState("");
  const [kaikki, setKaikki] = useState(false);
  const [koko, setKoko] = useState(false);
  const [tallenne, setTallenne] = useState<KkTallenne | null>(null);
  const [aloitus, setAloitus] = useState(true);
  const kentta = useRef<HTMLInputElement>(null);
  const juuri = useRef<HTMLDivElement>(null);
  const uusinAlue = useRef<HTMLDivElement>(null);
  const syoteAlue = useRef<HTMLDivElement>(null);

  const o = k.oikea;
  /* Tunnettu paikannimi isona, kunta tietorivillä (Heikki 11.12.): KILPISJÄRVI / Enontekiö · Lappi · valtatie 21. */
  const nimi = o.paikka ?? o.kunta;
  const nimiJaKunta = o.paikka ? `${o.paikka} (${o.kunta})` : o.kunta;
  const paikat = useMemo(() => new Map(k.paikat.map((p) => [p.nimi, p])), [k.paikat]);
  const oikein = useMemo(() => (nimi: string) => {
    const p = paikat.get(nimi);
    return !!p && (p.kunta === o.kunta || onOikein(k, p));
  }, [paikat, o.kunta, k]);

  useEffect(() => {
    const t = lueTallenne(k.iso);
    if (t && t.kohde === k.kohde && t.arvaukset.every((a) => a === OHITA || paikat.has(a))) {
      setTallenne(t);
      setArvaukset(t.arvaukset);
    }
  }, [k.iso, k.kohde, paikat]);

  const rivit: Rivi[] = useMemo(() => arvaukset.map((a): Rivi => {
    if (a === OHITA) return { paikka: null, nimi: "Ohitettu", oikein: false, km: 0, suunta: "pohjoinen" };
    const p = paikat.get(a)!;
    const f = palaute(p, o);
    return { paikka: p, nimi: p.nimi, oikein: oikein(a), km: f.km, suunta: f.suunta };
  }), [arvaukset, paikat, o, oikein]);
  const ratkesi = rivit.some((r) => r.oikein);
  const valmis = ratkesi || arvaukset.length >= ARVAUKSIA;
  const vaaria = rivit.filter((r) => !r.oikein).length;
  const alku = alkuvihje(k);
  const jono = useMemo(() => vihjejono(k), [k]);
  const nakyvat: KkVihje[] = [...(alku ? [alku] : []), ...jono.slice(0, vaaria)];
  const kaikkiaVihjeita = (alku ? 1 : 0) + jono.length;
  const jaljella = ARVAUKSIA - arvaukset.length;

  // ── Haku ──
  const arvatut = useMemo(() => new Set(arvaukset), [arvaukset]);
  const ehdot = useMemo(() => (syote.trim() ? ehdotukset(k.paikat, syote, 8).filter((p) => !arvatut.has(p.nimi)).slice(0, 5) : []), [syote, k.paikat, arvatut]);
  const listaAuki = lista && ehdot.length > 0 && !valmis;

  /* Ehdotukset kuten Mikä maa? (PELINÄKYMÄSÄÄNNÖT 3): mobiilissa nappirivi kentän yläpuolella, desktopilla lista alle. */
  const [rivina, setRivina] = useState(false);
  useLayoutEffect(() => {
    if (!listaAuki) return;
    const s = syoteAlue.current;
    setRivina(!!s && getComputedStyle(s).position === "sticky");
  }, [listaAuki]);
  const nakyviin = (liike: ScrollBehavior) => {
    const el = uusinAlue.current;
    const s = syoteAlue.current;
    if (!el) return;
    const peitto = s && getComputedStyle(s).position === "sticky" ? s.offsetHeight : 0;
    el.style.scrollMarginBottom = `${peitto + 12}px`;
    el.scrollIntoView({ block: "end", behavior: liike });
  };
  useEffect(() => {
    if (!listaAuki || !rivina) return;
    const r = requestAnimationFrame(() => {
      const el = uusinAlue.current?.getBoundingClientRect();
      const s = syoteAlue.current?.getBoundingClientRect();
      if (el && s && el.bottom > s.top - 4) nakyviin(hiljaa() ? "auto" : "smooth");
    });
    return () => cancelAnimationFrame(r);
  }, [listaAuki, rivina]);

  const valitse = (p: KkPaikka) => {
    setSyote(p.nimi);
    setLista(false);
    setViesti("");
    kentta.current?.focus();
  };

  const kirjaa = (uudet: string[], alkuteksti: string, lisa = " Uusi vihje avautui.") => {
    setArvaukset(uudet);
    setSyote("");
    setLista(false);
    setValittu(0);
    const viimeinen = uudet[uudet.length - 1];
    const ratkesiNyt = viimeinen !== OHITA && oikein(viimeinen);
    const loppui = ratkesiNyt || uudet.length >= ARVAUKSIA;
    setViesti(ratkesiNyt ? alkuteksti : loppui ? `Oikea paikka oli ${nimiJaKunta}.` : `${alkuteksti}${lisa}`);
    const liike = hiljaa() ? "auto" : "smooth";
    if (!loppui) {
      requestAnimationFrame(() => nakyviin(liike));
      return;
    }
    const t: KkTallenne = { kohde: k.kohde, arvaukset: uudet, ratkesi: ratkesiNyt, ...(k.vanha ? { arkisto: true } : {}) };
    try {
      localStorage.setItem(tallenneAvain(k.iso), JSON.stringify(t));
    } catch {
      // ei tallennusta selaimeen
    }
    setTallenne(t);
    void tallenna({ iso: k.iso, kohde: k.kohde, vanha: !!k.vanha, arvaukset: uudet, oikein: ratkesiNyt });
    requestAnimationFrame(() => juuri.current?.scrollIntoView({ block: "start", behavior: liike }));
  };

  const arvaa = () => {
    if (valmis) return;
    const p = tunnistaPaikka(k.paikat, syote) ?? (ehdot.length === 1 ? ehdot[0] : null);
    if (!p) {
      setViesti(syote.trim() ? "Paikkaa ei löytynyt. Valitse nimi listasta." : "Kirjoita kunnan tai paikan nimi.");
      setLista(true);
      return;
    }
    if (arvatut.has(p.nimi)) {
      setViesti(`Kokeilit jo: ${p.nimi}.`);
      return;
    }
    if (oikein(p.nimi)) return kirjaa([...arvaukset, p.nimi], `Oikein: ${p.nimi}.`);
    const f = palaute(p, o);
    /* Vertailu edelliseen arvaukseen (Heikki 11.12.): korvaa "Uusi vihje avautui", jotta viesti pysyy kahdella rivillä. */
    const edellinen = [...rivit].reverse().find((r) => r.paikka);
    const vertailu = !edellinen ? undefined
      : f.km < edellinen.km ? " Lähempänä kuin äsken."
      : f.km > edellinen.km ? " Kauempana kuin äsken."
      : " Yhtä kaukana kuin äsken.";
    kirjaa([...arvaukset, p.nimi], `Väärin: ${p.nimi}, ${lukuna.format(f.km)} km ${SUUNTAAN[f.suunta]}.`, vertailu);
  };

  const ohita = () => {
    if (!valmis) kirjaa([...arvaukset, OHITA], "Ohitit.");
  };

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
      if (listaAuki && !tunnistaPaikka(k.paikat, syote)) valitse(ehdot[Math.min(valittu, ehdot.length - 1)]);
      else arvaa();
    }
  };

  const dialogi = <KokoNaytto k={k} auki={koko} sulje={() => setKoko(false)} />;

  if (aloitus) {
    return (
      <>
        <Aloitus k={k} arkisto={arkisto} pelattu={valmis} aloita={() => { setAloitus(false); window.scrollTo({ top: 0 }); }} />
      </>
    );
  }

  if (valmis) {
    const n = arvaukset.length;
    const napakymppi = ratkesi && n === 1;
    const lahin = ratkesi ? null : rivit.reduce<Rivi | null>((a, r) => (r.paikka && (!a || r.km < a.km) ? r : a), null);
    const pisin = Math.max(...nimi.split(/[\s-]+/).map((w) => w.length));
    const jako = tallenne && typeof location !== "undefined"
      ? { teksti: jakoteksti(k.paiva, tallenne, oikein), url: `${location.origin}${KK_SIVU}?${k.vanha ? `pvm=${k.iso}&` : ""}tulos=${tallenne.ratkesi ? tallenne.arvaukset.length : 0}-${ARVAUKSIA}` }
      : null;
    return (
      <div className="mm kk" data-iho="tumma" ref={juuri}>
        <Pelipalkki iho="tumma" peli={KK_NIMI} koti={KK_KOTI} />
        <main className="pk-tulos-ulko">
          <div className="pk-tulos mm-lopetus">
            <div className="mm-tulos-yla">
              <section className="mm-tulos-otsake" aria-live="polite">
                <p className="mm-eyebrow">{`${KK_NIMI} ${k.paiva}`}{!ratkesi && " oli"}</p>
                {ratkesi ? (
                  <h1 className="mm-iso" aria-label={`Sait oikein ${jarjestysluvulla(n)} yrityksellä`}>
                    <span className="mm-iso-alku">Sait oikein</span>
                    <span className="mm-iso-luku">{n}.</span> <span className="mm-iso-yks">yrityksellä</span>
                  </h1>
                ) : (
                  <h1 className="mm-iso">
                    <span className="mm-iso-nimi" style={{ "--mm-len": pisin } as CSSProperties}>{nimi}</span>
                  </h1>
                )}
                <Lokerot arvaukset={arvaukset} oikein={oikein} valmis iso />
                {lahin && <p className="mm-tulos-rivi">{`${lahin.nimi} oli lähin, ${lukuna.format(lahin.km)} km:n päässä.`}</p>}
              </section>
              <section className="kk-paikka" aria-label={`Oikea vastaus: ${nimiJaKunta}`}>
                <div className="kk-paikka-kuva">
                  <Kuva k={k} teipit={false} avaa={() => setKoko(true)} koko="pieni" />
                  {napakymppi && <span className="kk-leima" aria-label="Napakymppi: oikein ensimmäisellä yrityksellä">Napakymppi</span>}
                </div>
                <div className="kk-paikka-t">
                  <span className="kk-paikka-nimi" style={{ "--mm-len": pisin } as CSSProperties}>{nimi}</span>
                  <span className="kk-paikka-tiedot">{[o.paikka && o.kunta, o.maakunta, o.tie].filter(Boolean).join(" · ")}</span>
                  {o.kuvaus && <p className="kk-paikka-kuvaus">{o.kuvaus}</p>}
                  {o.kaupunki && (
                    <a className="kk-paikka-linkki" href={o.kaupunki.href}>Lisää {o.kaupunki.elatiivi}: pelaa kaupunkivisa</a>
                  )}
                </div>
              </section>
              {jako && (
                <Jakoalue className="pk-tulos-jako mm-jako" id="pk-jako-h" otsikko="Haasta kaveri" waNappi="Jaa WhatsAppissa" teksti={jako.teksti} url={jako.url} natiiviOtsikko={KK_NIMI} />
              )}
            </div>
            <section className="mm-polku" aria-labelledby="kk-polku-h">
              <h2 className="mm-pikku" id="kk-polku-h">Yrityksesi</h2>
              <ol>
                {rivit.map((r, i) => (
                  <li key={`${r.nimi}${i}`} data-oikein={r.oikein ? "" : undefined} data-ohitettu={r.paikka ? undefined : ""}>
                    <span className="mm-polku-rivi">
                      <span className="mm-polku-n" aria-hidden="true">{i + 1}</span>
                      <span className="mm-rivi-nimi">
                        {!r.oikein && r.paikka && <span className="mm-sr">Väärin: </span>}
                        {r.nimi}
                      </span>
                      {r.oikein ? (
                        <span className="mm-km mm-km-ok">Oikein</span>
                      ) : (
                        r.paikka && (
                          <>
                            <span className="mm-km">{lukuna.format(r.km)} km</span>
                            <Nuoli suunta={r.suunta} koko={14} />
                          </>
                        )
                      )}
                    </span>
                    {r.paikka && (r.oikein ? <span className="mm-palkki" data-taysi aria-hidden="true"><span /></span> : <Palkki km={r.km} />)}
                  </li>
                ))}
              </ol>
            </section>
            <nav className="pk-tulos-linkit" aria-label="Muut toiminnot">
              <button type="button" aria-expanded={kaikki} onClick={() => setKaikki((v) => !v)}>
                {kaikki ? "Piilota vihjeet" : "Näytä kaikki vihjeet"}
              </button>
              <a href={KK_KOTI.href}>{KK_KOTI.linkki}</a>
            </nav>
            {kaikki && (
              <section className="mm-kaikki" aria-labelledby="kk-kaikki-h">
                <h2 className="mm-pikku" id="kk-kaikki-h">Vihjeet</h2>
                <ol>
                  {[...(alku ? [alku] : []), ...jono].map((v, i) => (
                    <li key={i}>{v.tyyppi === "vaakuna" ? "Kunnan vaakuna" : v.teksti}</li>
                  ))}
                </ol>
              </section>
            )}
            <KelikameraArkisto paivat={arkisto} iso={k.iso} />
            <SeuraavaPeli seuraavat={seuraavatPelit("kelikamera", "matkakohteet")} />
          </div>
        </main>
        {dialogi}
      </div>
    );
  }

  const tila = `Yritys ${arvaukset.length + 1}/${ARVAUKSIA}`;
  const uusin = nakyvat.length - 1;
  const uusinOnTuore = vaaria > 0 || (alku && arvaukset.length === 0);

  const ehdotusLista = (
    <ul className="mm-ehdotukset" id="kk-ehdotukset" role="listbox" aria-label="Ehdotukset" aria-orientation={rivina ? "horizontal" : undefined} data-rivi={rivina || undefined}>
      {ehdot.map((p, i) => (
        <li key={p.nimi} id={`kk-e-${i}`} role="option" aria-selected={i === valittu} onPointerDown={(e) => e.preventDefault()} onClick={() => valitse(p)}>
          {p.nimi}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mm kk" data-iho="tumma" ref={juuri}>
      <Pelipalkki iho="tumma" peli={KK_NIMI} koti={KK_KOTI} tila={tila} pelissa paluuNuoli />
      <div className="mm-main">
        <h1 className="mm-sr">{KK_NIMI}</h1>
        <div className="mm-lauta kk-lauta">
          <div className="kk-lauta-kuva">
            <Kuva k={k} avaa={() => setKoko(true)} />
          </div>
          <section className="mm-vihjeet" aria-label="Vihjeet">
            {nakyvat.map((v, i) => {
              const tuorein = i === uusin && !!uusinOnTuore && jaljella > 1;
              const kortti = (
                <div className="mm-uusin kk-vihje" key={`v${i}`} data-tuorein={tuorein || undefined} data-uusi={tuorein ? "" : undefined}>
                  <span className="mm-vihje-n" aria-hidden="true">{i + 1}</span>
                  <span className="mm-sr">Vihje {i + 1}: </span>
                  <VihjeSisalto v={v} />
                </div>
              );
              return i === uusin ? <div className="mm-uusin-alue" ref={uusinAlue} key="uusin">{kortti}{jaljella === 1 && <p className="mm-uusin mm-viimeinen" data-tuorein="" data-uusi="">Voit yrittää vielä uudelleen.</p>}</div> : kortti;
            })}
            {nakyvat.length === 0 && <div className="mm-uusin-alue" ref={uusinAlue} />}
            {/* Lukitut vihjeet (Heikki 11.12.): kaikki paikat näkyvissä, sisältö aukeaa väärästä arvauksesta. */}
            {Array.from({ length: kaikkiaVihjeita - nakyvat.length }, (_, j) => (
              <div className="kk-lukittu" key={`l${j}`} aria-hidden="true">
                <span className="mm-vihje-n">{nakyvat.length + j + 1}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
                <span>Vihje {nakyvat.length + j + 1}</span>
              </div>
            ))}
          </section>

          <div className="mm-syote" ref={syoteAlue}>
            {listaAuki && rivina && ehdotusLista}
            <form className="mm-syoterivi" onSubmit={(e) => { e.preventDefault(); arvaa(); }}>
              <div className="mm-haku">
                <input
                  ref={kentta}
                  className="mm-kentta"
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="words"
                  spellCheck={false}
                  enterKeyHint="go"
                  placeholder="Kunta tai paikka"
                  aria-label="Kunta tai paikka"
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
            </form>
            <div className="mm-alarivi">
              <p className="mm-viesti" role="status" aria-live="polite">{viesti}</p>
              <button type="button" className="mm-ohita" onClick={ohita}>{jaljella === 1 ? "Näytä vastaus" : "Ohita"}</button>
            </div>
          </div>

          <section className="mm-pelialue" aria-label="Arvaukset">
            {rivit.length > 0 && (
              <ol className="mm-rivit">
                {rivit.map((r, i) =>
                  r.paikka ? (
                    <li key={`${r.nimi}${i}`}>
                      <span className="mm-rivi-yla">
                        <span className="mm-rivi-nimi"><span className="mm-sr">Väärin: </span>{r.nimi}</span>
                        <span className="mm-km">{lukuna.format(r.km)} km</span>
                        <Nuoli suunta={r.suunta} koko={18} />
                      </span>
                      <Palkki km={r.km} />
                    </li>
                  ) : (
                    <li key={`o${i}`} data-ohitettu="">
                      <span className="mm-rivi-yla"><span className="mm-rivi-nimi">Ohitettu</span></span>
                    </li>
                  ),
                )}
              </ol>
            )}
          </section>
        </div>
      </div>
      {dialogi}
    </div>
  );
}
