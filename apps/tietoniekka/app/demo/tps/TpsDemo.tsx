"use client";
// SEURADEMO · HC TPS (3.12.2026) — piilotettu demosivu seuralle: Viikkovisa + tulostaulu,
// Kuka pelaaja?, Kumpi? ja Kaksi totta, yksi tarua. Oma ilme (musta–valkoinen), ei Tietoniekan
// ylä- tai alatunnistetta. Sisältö: ./sisalto.ts. Tulostaulu: seurademo_tallenna / seurademo_tulostaulu
// (migraatio 20261213); jos funktiot puuttuvat, näytetään vain pelaajan oma tulos.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { ARVAUSLISTA, KAKSI_TOTTA, KUMPI_MITTARIT, KUMPI_PELAAJAT, VIHJEPELAAJAT, VIIKKOVISAT, type Kysymys } from "./sisalto";

type Nakyma = "hub" | "viikkovisa" | "kuka" | "kumpi" | "totta";
type Rivi = { sija: number; nimimerkki: string; pisteet: number; oikein: number; oma: boolean };
type OmaTulos = { nimimerkki: string; pisteet: number; oikein: number };

const SEURA = "tps";
const AIKA_S = 20;
const AVAIN = (viikko: string) => `seurademo:${SEURA}:${viikko}`;

/* ── apurit ─────────────────────────────────────────────────────────────── */

/** Helsingin päivä → ISO-viikko ("2026-W49") ja viikon numero. */
function helsinkiViikko(nyt = new Date()): { tunnus: string; nro: number; paiva: number } {
  const osat = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki", year: "numeric", month: "2-digit", day: "2-digit" })
    .formatToParts(nyt).reduce<Record<string, string>>((a, p) => ((a[p.type] = p.value), a), {});
  const d = new Date(Date.UTC(+osat.year, +osat.month - 1, +osat.day));
  const paiva = Math.floor(d.getTime() / 86400000);
  const vp = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - vp);
  const vuosi = d.getUTCFullYear();
  const nro = Math.ceil(((d.getTime() - Date.UTC(vuosi, 0, 1)) / 86400000 + 1) / 7);
  return { tunnus: `${vuosi}-W${String(nro).padStart(2, "0")}`, nro, paiva };
}

/* Demon oma selaintunniste: "Nollaa oma tulos" ei saa nollata sivuston yhteistä tn_session_id:tä,
   jota visat ja pelit käyttävät tilastoinnissa. */
const ISTUNTO = "tn_seurademo_id";

function istunto(): string {
  try {
    let id = localStorage.getItem(ISTUNTO);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ISTUNTO, id);
    }
    return id;
  } catch {
    return "";
  }
}

function sekoita<T>(a: readonly T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function lueOma(viikko: string): OmaTulos | null {
  try {
    const r = localStorage.getItem(AVAIN(viikko));
    return r ? (JSON.parse(r) as OmaTulos) : null;
  } catch {
    return null;
  }
}

async function haeTulostaulu(viikko: string): Promise<Rivi[] | null> {
  try {
    const sb = getSupabase();
    if (!sb) return null;
    const { data, error } = await (sb as any).rpc("seurademo_tulostaulu", { p_seura: SEURA, p_viikko: viikko, p_session: istunto() || null });
    if (error || !Array.isArray(data)) return null;
    return data as Rivi[];
  } catch {
    return null;
  }
}

async function tallennaTulos(t: OmaTulos, kestoMs: number): Promise<void> {
  try {
    const sb = getSupabase();
    const s = istunto();
    if (!sb || !s) return;
    await (sb as any).rpc("seurademo_tallenna", {
      p_seura: SEURA, p_nimimerkki: t.nimimerkki, p_pisteet: t.pisteet, p_oikein: t.oikein, p_kesto_ms: Math.min(kestoMs, 600000), p_session: s,
    });
  } catch {
    // tulostaulu jää päivittymättä — oma tulos näkyy silti laitteella
  }
}

/* ── yhteiset osat ──────────────────────────────────────────────────────── */

function Palkki({ nimi, tila, takaisin }: { nimi: string; tila?: string; takaisin: () => void }) {
  return (
    <header className="sd-palkki">
      <button type="button" className="sd-takaisin" onClick={takaisin} aria-label="Takaisin TPS-peleihin">←</button>
      <span className="sd-palkki-nimi">{nimi}</span>
      {tila ? <span className="sd-palkki-tila" aria-live="polite">{tila}</span> : null}
    </header>
  );
}

function Tulostaulu({ rivit, oma }: { rivit: Rivi[] | null; oma: OmaTulos | null }) {
  const lista: Rivi[] = rivit && rivit.length > 0
    ? rivit
    : oma ? [{ sija: 1, nimimerkki: oma.nimimerkki, pisteet: oma.pisteet, oikein: oma.oikein, oma: true }] : [];
  if (lista.length === 0) return <p className="sd-tyhja">Tulostaulu on vielä tyhjä.</p>;
  const karki = lista.slice(0, 10);
  const omaRivi = lista.find((r) => r.oma);
  const nayta = omaRivi && omaRivi.sija > 10 ? [...karki, omaRivi] : karki;
  return (
    <ol className="sd-taulu">
      {nayta.map((r) => (
        <li key={`${r.sija}-${r.nimimerkki}`} className={r.oma ? "sd-taulu-rivi on-oma" : "sd-taulu-rivi"}>
          <span className="sd-taulu-sija">{r.sija}.</span>
          <span className="sd-taulu-nimi">{r.nimimerkki}{r.oma ? <span className="sd-vh"> (sinä)</span> : null}</span>
          <span className="sd-taulu-oikein">{r.oikein}/10</span>
          <span className="sd-taulu-pisteet">{r.pisteet} p</span>
        </li>
      ))}
    </ol>
  );
}

/* ── Viikkovisa ─────────────────────────────────────────────────────────── */

function Viikkovisa({ viikko, nro, takaisin }: { viikko: string; nro: number; takaisin: () => void }) {
  const kysymykset = useMemo<(Kysymys & { jarj: number[] })[]>(
    () => (nro % 2 === 1 ? VIIKKOVISAT.A : VIIKKOVISAT.B).map((q) => ({ ...q, jarj: sekoita([0, 1, 2, 3]) })),
    [nro],
  );
  const [oma, setOma] = useState<OmaTulos | null>(() => lueOma(viikko));
  const [vaihe, setVaihe] = useState<"alku" | "peli" | "tulos">(oma ? "tulos" : "alku");
  const [nimi, setNimi] = useState("");
  const [i, setI] = useState(0);
  const [valinta, setValinta] = useState<number | null>(null); // -1 = aika loppui
  const [pisteet, setPisteet] = useState(0);
  const [oikein, setOikein] = useState(0);
  const [jaljella, setJaljella] = useState(AIKA_S);
  const [rivit, setRivit] = useState<Rivi[] | null>(null);
  const alku = useRef(0);
  const kysAlku = useRef(0);
  const seuraavaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (vaihe === "tulos") haeTulostaulu(viikko).then(setRivit);
  }, [vaihe, viikko]);

  const vastattu = useRef(false);
  const vastaa = useCallback((v: number) => {
    if (vastattu.current) return;
    vastattu.current = true;
    const q = kysymykset[i];
    if (v === q.oikea) {
      const aikaa = Math.max(0, AIKA_S - (Date.now() - kysAlku.current) / 1000);
      setPisteet((p) => p + 100 + Math.round((50 * aikaa) / AIKA_S));
      setOikein((o) => o + 1);
    }
    setValinta(v);
  }, [i, kysymykset]);

  useEffect(() => {
    if (vaihe !== "peli" || valinta !== null) return;
    kysAlku.current = Date.now();
    setJaljella(AIKA_S);
    const t = setInterval(() => {
      const j = AIKA_S - (Date.now() - kysAlku.current) / 1000;
      if (j <= 0) {
        clearInterval(t);
        setJaljella(0);
        vastaa(-1);
      } else setJaljella(j);
    }, 200);
    return () => clearInterval(t);
  }, [vaihe, i, valinta, vastaa]);

  useEffect(() => {
    if (valinta !== null) seuraavaRef.current?.focus();
  }, [valinta]);

  function aloita() {
    alku.current = Date.now();
    setVaihe("peli");
  }

  async function seuraava() {
    if (i < kysymykset.length - 1) {
      vastattu.current = false;
      setI(i + 1);
      setValinta(null);
      return;
    }
    const tulos: OmaTulos = { nimimerkki: nimi.trim().replace(/\s+/g, " "), pisteet, oikein };
    try {
      localStorage.setItem(AVAIN(viikko), JSON.stringify(tulos));
    } catch {}
    setOma(tulos);
    await tallennaTulos(tulos, Date.now() - alku.current);
    setVaihe("tulos");
  }

  if (vaihe === "alku") {
    const kelpaa = nimi.trim().length >= 2;
    return (
      <div className="sd-peli">
        <Palkki nimi="Viikkovisa" tila={`Viikko ${nro}`} takaisin={takaisin} />
        <main className="sd-sisus">
          <h1 className="sd-otsikko">Viikkovisa</h1>
          <ul className="sd-faktat">
            <li>10 kysymystä</li>
            <li>{AIKA_S} s / kysymys</li>
            <li>Yksi yritys</li>
          </ul>
          <form className="sd-lomake" onSubmit={(e) => { e.preventDefault(); if (kelpaa) aloita(); }}>
            <label className="sd-label" htmlFor="sd-nimi">Nimimerkki tulostaululle</label>
            <input id="sd-nimi" className="sd-input" value={nimi} onChange={(e) => setNimi(e.target.value.slice(0, 16))}
              autoComplete="nickname" maxLength={16} enterKeyHint="go" />
            <button type="submit" className="sd-cta" disabled={!kelpaa}>Aloita</button>
          </form>
        </main>
      </div>
    );
  }

  if (vaihe === "tulos") {
    return (
      <div className="sd-peli">
        <Palkki nimi="Viikkovisa" tila={`Viikko ${nro}`} takaisin={takaisin} />
        <main className="sd-sisus">
          <h1 className="sd-vh">Viikkovisan tulos</h1>
          {oma ? (
            <div className="sd-tulos">
              <span className="sd-tulos-luku">{oma.pisteet}</span>
              <span className="sd-tulos-yks">pistettä · {oma.oikein}/10 oikein</span>
            </div>
          ) : null}
          <h2 className="sd-valiotsikko">Tulostaulu · viikko {nro}</h2>
          <Tulostaulu rivit={rivit} oma={oma} />
          <p className="sd-huomio">Uusi visa maanantaina.</p>
          <button type="button" className="sd-cta sd-cta-2" onClick={takaisin}>Muut TPS-pelit</button>
        </main>
      </div>
    );
  }

  const q = kysymykset[i];
  return (
    <div className="sd-peli">
      <Palkki nimi="Viikkovisa" tila={`${i + 1}/10 · ${pisteet} p`} takaisin={takaisin} />
      <div className="sd-aika" role="timer" aria-label={`Aikaa jäljellä ${Math.ceil(jaljella)} sekuntia`}>
        <span className="sd-aika-palkki" style={{ transform: `scaleX(${valinta === null ? jaljella / AIKA_S : 0})` }} />
      </div>
      <main className="sd-sisus">
        <h1 className="sd-kysymys">{q.k}</h1>
        <div className="sd-vastaukset">
          {q.jarj.map((idx) => {
            const onOikea = idx === q.oikea;
            const valittu = valinta === idx;
            const luokka = valinta === null ? "sd-vastaus" : onOikea ? "sd-vastaus on-oikea" : valittu ? "sd-vastaus on-vaara" : "sd-vastaus on-himmea";
            return (
              <button key={idx} type="button" className={luokka} disabled={valinta !== null} onClick={() => vastaa(idx)}>
                <span>{q.v[idx]}</span>
                {valinta !== null && onOikea ? <span className="sd-merkki" aria-label="oikea vastaus">✓</span> : null}
                {valinta !== null && valittu && !onOikea ? <span className="sd-merkki" aria-label="väärin">✗</span> : null}
              </button>
            );
          })}
        </div>
        {valinta !== null ? (
          <div className="sd-palaute" aria-live="polite">
            {valinta === -1 ? <p className="sd-palaute-tila">Aika loppui.</p> : null}
            <p>{q.selitys}</p>
            <button ref={seuraavaRef} type="button" className="sd-cta" onClick={seuraava}>{i < 9 ? "Seuraava" : "Katso tulos"}</button>
          </div>
        ) : null}
      </main>
    </div>
  );
}

/* ── Kuka pelaaja? ──────────────────────────────────────────────────────── */

function KukaPelaaja({ paiva, takaisin }: { paiva: number; takaisin: () => void }) {
  const [kohdeIdx, setKohdeIdx] = useState(paiva % VIHJEPELAAJAT.length);
  const [arvaukset, setArvaukset] = useState<string[]>([]);
  const [teksti, setTeksti] = useState("");
  const kohde = VIHJEPELAAJAT[kohdeIdx];
  const oikein = arvaukset.includes(kohde.nimi);
  const loppu = oikein || arvaukset.length >= 5;
  const auki = loppu ? 5 : arvaukset.length + 1;
  const uusinRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    uusinRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [arvaukset.length]);

  const ehdotukset = useMemo(() => {
    const h = teksti.trim().toLowerCase();
    if (h.length < 1) return [];
    return ARVAUSLISTA.filter((n) => !arvaukset.includes(n) && (n.toLowerCase().startsWith(h) || n.toLowerCase().split(" ").some((osa) => osa.startsWith(h)))).slice(0, 5);
  }, [teksti, arvaukset]);

  function arvaa(n: string) {
    setArvaukset((a) => [...a, n]);
    setTeksti("");
  }

  function uusi() {
    setKohdeIdx((k) => (k + 1) % VIHJEPELAAJAT.length);
    setArvaukset([]);
    setTeksti("");
  }

  return (
    <div className="sd-peli">
      <Palkki nimi="Kuka pelaaja?" tila={loppu ? undefined : `Yritys ${arvaukset.length + 1}/5`} takaisin={takaisin} />
      <main className="sd-sisus">
        <h1 className="sd-vh">Kuka pelaaja?</h1>
        {loppu ? (
          <div className="sd-tulos">
            <span className="sd-tulos-nimi">{kohde.nimi}</span>
            <span className="sd-tulos-yks">{oikein ? `Sait oikein ${arvaukset.length}. yrityksellä` : "Tällä kertaa ei osunut"}</span>
          </div>
        ) : null}
        <ol className="sd-vihjeet">
          {kohde.vihjeet.slice(0, auki).map((v, n) => (
            <li key={n} ref={n === auki - 1 ? uusinRef : undefined} className="sd-vihje">
              <span className="sd-vihje-nro" aria-hidden="true">{n + 1}</span>
              <span>{v}</span>
            </li>
          ))}
        </ol>
        {arvaukset.length > 0 ? (
          <ul className="sd-arvaukset" aria-label="Arvauksesi">
            {arvaukset.map((a) => (
              <li key={a} className={a === kohde.nimi ? "sd-arvaus on-oikea" : "sd-arvaus on-vaara"}>
                {a} <span aria-hidden="true">{a === kohde.nimi ? "✓" : "✗"}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {loppu ? (
          <div className="sd-napit">
            <button type="button" className="sd-cta" onClick={uusi}>Arvo uusi pelaaja</button>
            <button type="button" className="sd-cta sd-cta-2" onClick={takaisin}>Muut TPS-pelit</button>
          </div>
        ) : (
          <div className="sd-syote">
            {ehdotukset.length > 0 ? (
              <div className="sd-ehdotukset" role="listbox" aria-label="Ehdotukset">
                {ehdotukset.map((n) => (
                  <button key={n} type="button" role="option" aria-selected="false" className="sd-ehdotus"
                    onPointerDown={(e) => e.preventDefault()} onClick={() => arvaa(n)}>{n}</button>
                ))}
              </div>
            ) : null}
            <label className="sd-vh" htmlFor="sd-arvaus">Kirjoita pelaajan nimi</label>
            <input id="sd-arvaus" className="sd-input" value={teksti} onChange={(e) => setTeksti(e.target.value)}
              placeholder="Kirjoita pelaajan nimi" autoComplete="off" autoCorrect="off" spellCheck={false}
              onKeyDown={(e) => { if (e.key === "Enter" && ehdotukset[0]) arvaa(ehdotukset[0]); }} />
          </div>
        )}
      </main>
    </div>
  );
}

/* ── Kumpi? ─────────────────────────────────────────────────────────────── */

type KumpiPari = { kysymys: string; yksikko: string; a: { nimi: string; arvo: number }; b: { nimi: string; arvo: number } };

function arvoKumpi(): KumpiPari[] {
  const parit: KumpiPari[] = [];
  const kaytetyt = new Set<string>();
  let vartija = 0;
  while (parit.length < 10 && vartija++ < 2000) {
    const m = KUMPI_MITTARIT[parit.length % KUMPI_MITTARIT.length];
    const [p1, p2] = sekoita(KUMPI_PELAAJAT);
    const a = p1[m.avain];
    const b = p2[m.avain];
    const suhde = Math.max(a, b) / Math.min(a, b);
    const avain = [p1.nimi, p2.nimi].sort().join("|") + m.avain;
    if (a === b || suhde < 1.06 || suhde > 2.2 || kaytetyt.has(avain)) continue;
    kaytetyt.add(avain);
    parit.push({ kysymys: m.kysymys, yksikko: m.yksikko, a: { nimi: p1.nimi, arvo: a }, b: { nimi: p2.nimi, arvo: b } });
  }
  return parit;
}

function Kumpi({ takaisin }: { takaisin: () => void }) {
  const [parit, setParit] = useState<KumpiPari[]>(() => arvoKumpi());
  const [i, setI] = useState(0);
  const [valinta, setValinta] = useState<"a" | "b" | null>(null);
  const [oikein, setOikein] = useState(0);
  const [loppu, setLoppu] = useState(false);
  const seuraavaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (valinta) seuraavaRef.current?.focus();
  }, [valinta]);

  if (loppu) {
    return (
      <div className="sd-peli">
        <Palkki nimi="Kumpi?" takaisin={takaisin} />
        <main className="sd-sisus">
          <h1 className="sd-vh">Kumpi? – tulos</h1>
          <div className="sd-tulos">
            <span className="sd-tulos-luku">{oikein}/10</span>
            <span className="sd-tulos-yks">oikein</span>
          </div>
          <div className="sd-napit">
            <button type="button" className="sd-cta" onClick={() => { setParit(arvoKumpi()); setI(0); setValinta(null); setOikein(0); setLoppu(false); }}>Pelaa uudelleen</button>
            <button type="button" className="sd-cta sd-cta-2" onClick={takaisin}>Muut TPS-pelit</button>
          </div>
          <p className="sd-lahde">Tilastot: liiga.fi, tilanne 2.10.2026</p>
        </main>
      </div>
    );
  }

  const p = parit[i];
  const oikea: "a" | "b" = p.a.arvo > p.b.arvo ? "a" : "b";

  function valitse(v: "a" | "b") {
    if (valinta) return;
    setValinta(v);
    if (v === oikea) setOikein((o) => o + 1);
  }

  return (
    <div className="sd-peli">
      <Palkki nimi="Kumpi?" tila={`${i + 1}/10`} takaisin={takaisin} />
      <main className="sd-sisus">
        <h1 className="sd-kysymys">{p.kysymys}</h1>
        <div className="sd-kumpi">
          {(["a", "b"] as const).map((puoli) => {
            const x = p[puoli];
            const luokka = !valinta ? "sd-kumpi-kortti" : puoli === oikea ? "sd-kumpi-kortti on-oikea" : valinta === puoli ? "sd-kumpi-kortti on-vaara" : "sd-kumpi-kortti on-himmea";
            return (
              <button key={puoli} type="button" className={luokka} disabled={!!valinta} onClick={() => valitse(puoli)}>
                <span className="sd-kumpi-nimi">{x.nimi}</span>
                {valinta ? (
                  <span className="sd-kumpi-arvo">
                    {x.arvo} {p.yksikko}
                    <span className="sd-merkki" aria-label={puoli === oikea ? "enemmän" : "vähemmän"}>{puoli === oikea ? " ✓" : valinta === puoli ? " ✗" : ""}</span>
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        {valinta ? (
          <button ref={seuraavaRef} type="button" className="sd-cta" onClick={() => { if (i < 9) { setI(i + 1); setValinta(null); } else setLoppu(true); }}>
            {i < 9 ? "Seuraava" : "Katso tulos"}
          </button>
        ) : null}
      </main>
    </div>
  );
}

/* ── Kaksi totta, yksi tarua ────────────────────────────────────────────── */

function KaksiTotta({ takaisin }: { takaisin: () => void }) {
  const kierrokset = useMemo(
    () => KAKSI_TOTTA.map((k) => ({ ...k, vaitteet: sekoita([{ t: k.todet[0], taru: false }, { t: k.todet[1], taru: false }, { t: k.taru, taru: true }]) })),
    [],
  );
  const [i, setI] = useState(0);
  const [valinta, setValinta] = useState<number | null>(null);
  const [oikein, setOikein] = useState(0);
  const [loppu, setLoppu] = useState(false);
  const seuraavaRef = useRef<HTMLButtonElement>(null);
  const n = kierrokset.length;

  useEffect(() => {
    if (valinta !== null) seuraavaRef.current?.focus();
  }, [valinta]);

  if (loppu) {
    return (
      <div className="sd-peli">
        <Palkki nimi="Kaksi totta, yksi tarua" takaisin={takaisin} />
        <main className="sd-sisus">
          <h1 className="sd-vh">Kaksi totta, yksi tarua – tulos</h1>
          <div className="sd-tulos">
            <span className="sd-tulos-luku">{oikein}/{n}</span>
            <span className="sd-tulos-yks">tarua löytyi</span>
          </div>
          <button type="button" className="sd-cta sd-cta-2" onClick={takaisin}>Muut TPS-pelit</button>
        </main>
      </div>
    );
  }

  const k = kierrokset[i];
  return (
    <div className="sd-peli">
      <Palkki nimi="Kaksi totta, yksi tarua" tila={`${i + 1}/${n}`} takaisin={takaisin} />
      <main className="sd-sisus">
        <h1 className="sd-kysymys">{k.nimi}: mikä on tarua?</h1>
        <div className="sd-vastaukset">
          {k.vaitteet.map((v, idx) => {
            const luokka = valinta === null ? "sd-vastaus" : v.taru ? "sd-vastaus on-taru" : valinta === idx ? "sd-vastaus on-vaara" : "sd-vastaus on-himmea";
            return (
              <button key={idx} type="button" className={luokka} disabled={valinta !== null}
                onClick={() => { setValinta(idx); if (v.taru) setOikein((o) => o + 1); }}>
                <span>{v.t}</span>
                {valinta !== null && v.taru ? <span className="sd-merkki">Tarua</span> : null}
                {valinta !== null && valinta === idx && !v.taru ? <span className="sd-merkki">Totta</span> : null}
              </button>
            );
          })}
        </div>
        {valinta !== null ? (
          <div className="sd-palaute" aria-live="polite">
            <p>{k.totuus}</p>
            <button ref={seuraavaRef} type="button" className="sd-cta" onClick={() => { if (i < n - 1) { setI(i + 1); setValinta(null); } else setLoppu(true); }}>
              {i < n - 1 ? "Seuraava" : "Katso tulos"}
            </button>
          </div>
        ) : null}
      </main>
    </div>
  );
}

/* ── Hub ────────────────────────────────────────────────────────────────── */

export default function TpsDemo() {
  const [vk, setVk] = useState<{ tunnus: string; nro: number; paiva: number } | null>(null);
  const [nakyma, setNakyma] = useState<Nakyma>("hub");
  const [oma, setOma] = useState<OmaTulos | null>(null);
  const [rivit, setRivit] = useState<Rivi[] | null>(null);

  useEffect(() => {
    setVk(helsinkiViikko());
  }, []);

  useEffect(() => {
    if (!vk || nakyma !== "hub") return;
    setOma(lueOma(vk.tunnus));
    haeTulostaulu(vk.tunnus).then(setRivit);
    window.scrollTo(0, 0);
  }, [vk, nakyma]);

  const takaisin = useCallback(() => setNakyma("hub"), []);

  if (!vk) return <div className="sd" />;

  if (nakyma === "viikkovisa") return <div className="sd"><Viikkovisa viikko={vk.tunnus} nro={vk.nro} takaisin={takaisin} /></div>;
  if (nakyma === "kuka") return <div className="sd"><KukaPelaaja paiva={vk.paiva} takaisin={takaisin} /></div>;
  if (nakyma === "kumpi") return <div className="sd"><Kumpi takaisin={takaisin} /></div>;
  if (nakyma === "totta") return <div className="sd"><KaksiTotta takaisin={takaisin} /></div>;

  function nollaa() {
    try {
      localStorage.removeItem(AVAIN(vk!.tunnus));
      localStorage.removeItem(ISTUNTO);
    } catch {}
    setOma(null);
    haeTulostaulu(vk!.tunnus).then(setRivit);
  }

  return (
    <div className="sd">
      <header className="sd-hero">
        <div className="sd-hero-raidat" aria-hidden="true" />
        <p className="sd-lukko"><span className="sd-lukko-seura">TPS</span><span className="sd-lukko-x" aria-hidden="true">×</span><span>Tietoniekka</span><span className="sd-demo">Demo</span></p>
        <h1 className="sd-hero-otsikko">Kuinka hyvin tunnet Tepsin?</h1>
      </header>

      <main className="sd-hub">
        <section className="sd-viikko" aria-labelledby="sd-vv">
          <div className="sd-viikko-paa">
            <p className="sd-kicker">Viikko {vk.nro} · avoinna su klo 23.59 asti</p>
            <h2 id="sd-vv" className="sd-viikko-otsikko">Viikkovisa</h2>
            {oma ? (
              <p className="sd-viikko-oma">Tuloksesi: <strong>{oma.pisteet} p</strong> · {oma.oikein}/10</p>
            ) : null}
            <button type="button" className="sd-cta" onClick={() => setNakyma("viikkovisa")}>{oma ? "Katso tulostaulu" : "Pelaa viikkovisa"}</button>
          </div>
          <div className="sd-viikko-taulu">
            <h3 className="sd-valiotsikko">Tulostaulu</h3>
            <Tulostaulu rivit={rivit ? rivit.slice(0, 5).concat(rivit.filter((r) => r.oma && r.sija > 5)) : null} oma={oma} />
          </div>
        </section>

        <h2 className="sd-valiotsikko sd-pelit-otsikko">Pelaa milloin vain</h2>
        <div className="sd-kortit">
          <button type="button" className="sd-kortti" onClick={() => setNakyma("kuka")}>
            <span className="sd-kortti-kuvio" aria-hidden="true">?</span>
            <span className="sd-kortti-nimi">Kuka pelaaja?</span>
            <span className="sd-kortti-meta">5 vihjettä</span>
          </button>
          <button type="button" className="sd-kortti" onClick={() => setNakyma("kumpi")}>
            <span className="sd-kortti-kuvio" aria-hidden="true">VS</span>
            <span className="sd-kortti-nimi">Kumpi?</span>
            <span className="sd-kortti-meta">10 paria</span>
          </button>
          <button type="button" className="sd-kortti" onClick={() => setNakyma("totta")}>
            <span className="sd-kortti-kuvio" aria-hidden="true">2+1</span>
            <span className="sd-kortti-nimi">Kaksi totta, yksi tarua</span>
            <span className="sd-kortti-meta">{KAKSI_TOTTA.length} kierrosta</span>
          </button>
          <div className="sd-kortti on-tulossa" aria-disabled="true">
            <span className="sd-kortti-kuvio" aria-hidden="true">▣</span>
            <span className="sd-kortti-nimi">Kuvavisa</span>
            <span className="sd-kortti-meta">Tulossa · seuran arkistokuvat</span>
          </div>
        </div>
      </main>

      <footer className="sd-footer">
        <p>Demo HC TPS:lle · <a href="https://tietoniekka.fi">tietoniekka.fi</a></p>
        <button type="button" className="sd-nollaa" onClick={nollaa}>Nollaa oma tulos</button>
      </footer>
    </div>
  );
}
