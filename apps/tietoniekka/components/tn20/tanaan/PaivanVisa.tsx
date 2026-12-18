"use client";
// PÄIVÄN VISA 2.0 — peli (CD Main.dc.html, toteutusbrief 9.12.2026 vaihe 2). Kansi → kysymykset 1–6 → kysymys 7
// (Kumpi? tai Järjestä tummassa laatikossa) → tulos x/7.
// Kysymyssivu: kicker = paikan nimi, juonto otsikkona, kysymys ja neljä vaihtoehtoa. Ensimmäinen napautus lukitsee,
// sitten selitys, lähde ja jatkokortti (tallentuu tulokseen, ei avaudu kesken pelin) sekä lime "Seuraava" alapalkissa.
// Pyyhkäisy vasemmalle ≥ 60 px = Seuraava. Kesken jäänyt peli jatkuu samasta kysymyksestä; pelattu päivä avautuu
// kanteen tulosleiman kanssa ja "Katso vastaukset" vie tulokseen (ei uutta kierrosta).
// Desktop (≥ 1024 px): vasemmalla sisällys (300 px), oikealla kysymys (700 px), väli 64.
// Vaihe 3 (CD Aukeama.dc.html): kysymyksellä voi olla pitkä uutisteksti. Mobiilissa se on oma uutissivu ("Kysymykseen")
// ja kysymyssivulla "Juttu" palaa takaisin; desktopilla aukeama: juttu vasemmalla, kysymys oikealla, ei sisällystä.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import {
  kirjaaTulos, kirjaaVastaus, lueEteneminen, luePutki, paivitaPutki, tallennaEteneminen, type Putki as PutkiData,
} from "@/lib/tanaan/tallennus";
import { oikeinYhteensa, YHTEENSA, type Eteneminen, type Kysymys, type Paiva, type Vastaus7 } from "@/lib/tanaan/tyypit";
import Seitsemas, { Nuoli } from "./Seitsemas";
import Tulos from "./Tulos";
import Kansi from "./Kansi";
import Putki from "./Putki";
import "./tanaan.css";

const KIRJAIMET = "ABCD";
const VIIKONPAIVAT = ["Sunnuntai", "Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai"];
const Q7 = 6;
const TULOS = 7;

function paivays(pvm: string) {
  const [y, m, d] = pvm.split("-").map(Number);
  const vp = VIIKONPAIVAT[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return { lyhyt: `${vp.slice(0, 2).toLowerCase()} ${d}.${m}.`, pitka: `${vp} ${d}.${m}.${y}` };
}

const tyhja = (): Eteneminen => ({ valinnat: Array(6).fill(null), q7: null, sivu: 0, valmis: false });

/** Pisin sana (merkkeinä) otsikon koon laskuun: suomen sanat eivät katkea keskeltä (KORTTISÄÄNTÖ). */
const pisinSana = (t: string) => Math.max(...t.split(/[\s\-–]+/).map((w) => w.length));

export default function PaivanVisa({ paiva, julkaisija, tanaan, jakoPolku }: {
  paiva: Paiva;
  julkaisija: string;
  /** Suomen päivä YYYY-MM-DD: mennyt päivä on arkisto (ei kasvata putkea). */
  tanaan: string;
  /** Jaettava polku (esikatselussa ?pvm=…). */
  jakoPolku: string;
}) {
  const [e, setE] = useState<Eteneminen>(tyhja);
  const [ladattu, setLadattu] = useState(false);
  const [palaute, setPalaute] = useState<number | null>(null);
  const [kaanto, setKaanto] = useState<"a" | "b">("a");
  const [putki, setPutki] = useState<PutkiData | null>(null);
  const [jakoUrl, setJakoUrl] = useState<string | null>(null);
  /* Kansi: pelaamattoman ja pelatun päivän ensimmäinen ruutu; kesken jäänyt peli jatkuu kysymyksestä. */
  const [kannessa, setKannessa] = useState(!!paiva.kansi);
  /* Pitkä uutisteksti (vaihe 3): mobiilissa tekstillinen kysymys on kaksi sivua (uutinen → visa), desktopilla aukeama. */
  const [osa, setOsa] = useState<"uutinen" | "visa">("visa");
  const [leve, setLeve] = useState(false);
  const otsikkoRef = useRef<HTMLElement | null>(null);
  const kosketus = useRef<number | null>(null);
  const siirretty = useRef(false);
  const arkisto = paiva.pvm < tanaan;
  const pv = paivays(paiva.pvm);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const p = () => setLeve(mq.matches);
    p();
    mq.addEventListener("change", p);
    return () => mq.removeEventListener("change", p);
  }, []);

  /** Tekstillinen, vastaamaton kysymys aukeaa uutissivulta. */
  const alkuOsa = useCallback((s: number, valinnat: Array<number | null>) =>
    (s < Q7 && paiva.kysymykset[s]?.teksti && valinnat[s] == null ? "uutinen" : "visa"), [paiva.kysymykset]);

  useEffect(() => {
    const t = lueEteneminen(paiva.pvm);
    if (t) setE(t);
    setOsa(alkuOsa(t?.sivu ?? 0, t?.valinnat ?? []));
    if (t && !t.valmis && (t.sivu > 0 || t.valinnat.some((v) => v != null))) setKannessa(false);
    setPutki(luePutki());
    setJakoUrl(`${location.origin}${jakoPolku}`);
    setLadattu(true);
  }, [paiva.pvm, jakoPolku, alkuOsa]);

  const paivita = useCallback((uusi: Eteneminen) => {
    setE(uusi);
    tallennaEteneminen(paiva.pvm, uusi);
  }, [paiva.pvm]);

  /* Sivun vaihtuessa: vieritys ylös ja fokus otsikkoon (ruudunlukija kuulee uuden sivun). */
  useEffect(() => {
    if (!siirretty.current) return;
    window.scrollTo({ top: 0 });
    const el = otsikkoRef.current?.isConnected ? otsikkoRef.current : document.querySelector<HTMLElement>(".tv-body h2");
    if (el && !el.hasAttribute("tabindex")) el.tabIndex = -1;
    el?.focus({ preventScroll: true });
  }, [e.sivu, kannessa, osa]);

  const sivu = e.sivu;
  const k = sivu < Q7 ? paiva.kysymykset[sivu] : null;
  const valinta = k ? e.valinnat[sivu] : null;
  const vastattu = valinta != null;

  function kaanna() {
    siirretty.current = true;
    setPalaute(null);
    setKaanto((x) => (x === "a" ? "b" : "a"));
  }

  function valitse(i: number) {
    if (!k || vastattu) return;
    const valinnat = e.valinnat.slice();
    valinnat[sivu] = i;
    setPalaute(sivu);
    paivita({ ...e, valinnat });
    kirjaaVastaus({ pvm: paiva.pvm, nro: k.nro, versio: k.versio, valinta: i, oikein: i === k.oikea, luonnos: paiva.luonnos });
    // Selitys näkyviin vastauksen alle (ei koko sivun hyppäystä).
    setTimeout(() => {
      const rm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      document.querySelector(".tv-sel")?.scrollIntoView({ block: "nearest", behavior: rm ? "auto" : "smooth" });
    }, 60);
  }

  function seuraava() {
    if (sivu >= Q7 || !vastattu) return;
    kaanna();
    setOsa(alkuOsa(sivu + 1, e.valinnat));
    paivita({ ...e, sivu: sivu + 1 });
  }

  /* Kysymys 7 lukittu: peli on pelattu. Tulos, putki ja vastaus kirjataan kerran. */
  function vastaa7(v: Vastaus7) {
    if (e.q7) return;
    const valmis = { ...e, q7: v, valmis: true };
    // Tulos tallentuu myös lukuna, jotta etusivun kortti näyttää leiman ilman vastauksia.
    const uusi = { ...valmis, oikein: oikeinYhteensa(paiva, valmis) };
    paivita(uusi);
    const s = paiva.seitsemas;
    kirjaaVastaus({ pvm: paiva.pvm, nro: 7, versio: s.versio, valinta: s.peli.muoto === "kumpi" ? v.valinta[0] : null, oikein: v.ok, luonnos: paiva.luonnos });
    kirjaaTulos(paiva.pvm, uusi.oikein, paiva.luonnos);
    // Vain tämän päivän peli kasvattaa putkea (putki = peräkkäiset päivät omana päivänään).
    if (paiva.pvm === tanaan) setPutki(paivitaPutki());
    setTimeout(() => {
      const rm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      document.querySelector(".tv-pk-act .tv-cta")?.scrollIntoView({ block: "nearest", behavior: rm ? "auto" : "smooth" });
    }, 60);
  }

  /** Mobiili: uutissivulta kysymykseen ja takaisin juttuun (sivunumero ei muutu). */
  function vaihdaOsa(uusi: "uutinen" | "visa") {
    if (uusi === osa) return;
    kaanna();
    setOsa(uusi);
  }

  function avaa(s: number) {
    kaanna();
    setOsa(alkuOsa(s, e.valinnat));
    setKannessa(false);
    if (s !== sivu) paivita({ ...e, sivu: s });
  }

  const oikein = oikeinYhteensa(paiva, e);

  if (kannessa && paiva.kansi) {
    return (
      <div className="tv" data-iho="kerma" data-sivu="kansi">
        <h1 className="tv-sr">Päivän visa {pv.lyhyt}</h1>
        <Pelipalkki peli="Päivän visa" iho="tumma" pelissa koti={{ href: "/", nimi: "Etusivu" }} />
        <main id="main" className="tv-kn-runko">
          <Kansi
            kansi={paiva.kansi}
            pvLyhyt={pv.lyhyt}
            juhla={paiva.juhla}
            julkaisija={julkaisija}
            arkisto={arkisto}
            luonnos={paiva.luonnos}
            leima={ladattu && e.valmis ? `${oikein}/${YHTEENSA}` : null}
            putki={putki && <Putki putki={putki} />}
            onPelaa={() => avaa(e.valmis ? TULOS : sivu)}
            onVastaukset={() => avaa(TULOS)}
          />
        </main>
      </div>
    );
  }

  const tila = sivu < TULOS ? `${sivu + 1}/${YHTEENSA}` : undefined;
  const aukeama = leve && !!k?.teksti;
  const uutissivu = !leve && !!k?.teksti && osa === "uutinen";

  /** Kysymys, vaihtoehdot ja selitys (sama tavallisella sivulla ja aukeaman oikealla puolella). */
  const kysymysOsa = (k: Kysymys) => (
    <>
      <p className="tv-q" id="tv-kys">{k.kysymys}</p>
      <div className="tv-opts" role="group" aria-labelledby="tv-kys">
        {k.vaihtoehdot.map((t, i) => {
          let cls = "", merkki = "", aria = `${KIRJAIMET[i]}: ${t}`;
          if (vastattu) {
            if (i === k.oikea) { cls = "ok" + (i === valinta && palaute === sivu ? " pop" : ""); merkki = "✓"; aria += ", oikea vastaus"; }
            else if (i === valinta) { cls = "no" + (palaute === sivu ? " shake" : ""); merkki = "✗"; aria += ", valintasi, väärin"; }
            else cls = "dim";
          }
          return (
            <button key={i} type="button" className={`tv-opt ${cls}`} onClick={() => valitse(i)} aria-label={aria} aria-disabled={vastattu || undefined}>
              <span className="tv-ol" aria-hidden="true">{KIRJAIMET[i]}</span>
              <span className="tv-ot">{t}</span>
              <span className="tv-mk" aria-hidden="true">{merkki}</span>
            </button>
          );
        })}
      </div>
      {vastattu && (
        <div className="tv-sel" role="status">
          <span className="tv-sr">{valinta === k.oikea ? "Oikein." : `Väärin. Oikea vastaus: ${k.vaihtoehdot[k.oikea]}.`}</span>
          <p>{k.selitys}</p>
          {(k.lahde || k.jatko) && (
            <div className="tv-sel-meta">
              {k.lahde && <span className="tv-src">Lähde: {k.lahde}</span>}
              {k.jatko && (
                <span className="tv-jatko">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
                  <span><span className="tv-sr">Tallennettu tulokseen: </span>{k.jatko.teksti}</span>
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );

  const sisallys = (
    <aside className="tv-rail" aria-label="Päivän kysymykset">
      <div className="tv-rail-h">Päivän visa</div>
      <div className="tv-rail-d">{pv.pitka}{paiva.juhla && ` · ${paiva.juhla}`}</div>
      <ol>
        {[...paiva.kysymykset.map((q, i) => ({ k: q.kicker, j: q.juonto, ok: e.valinnat[i] === q.oikea, vastattu: e.valinnat[i] != null })),
          { k: paiva.seitsemas.kicker, j: paiva.seitsemas.juonto, ok: !!e.q7?.ok, vastattu: !!e.q7 }].map((r, i) => (
          <li key={i} className={`tv-ri${i === sivu ? " cur" : r.vastattu ? " done" : ""}`} aria-current={i === sivu ? "step" : undefined}>
            <span className="tv-ri-n">{i + 1}</span>
            <div><div className="tv-ri-k">{r.k}</div><div className="tv-ri-j">{r.j}</div></div>
            <span className={`tv-ri-m ${r.ok ? "ok" : "no"}`} aria-label={r.vastattu ? (r.ok ? "oikein" : "väärin") : undefined}>
              {r.vastattu ? (r.ok ? "✓" : "✗") : ""}
            </span>
          </li>
        ))}
      </ol>
    </aside>
  );

  return (
    <div className="tv" data-iho="kerma" data-sivu={aukeama ? "aukeama" : sivu < Q7 ? "kysymys" : sivu === Q7 ? "q7" : "tulos"}>
      <h1 className="tv-sr">Päivän visa {pv.lyhyt}</h1>
      <Pelipalkki peli="Päivän visa" muunnelma={pv.lyhyt} iho="kerma" tila={tila} pelissa={sivu < TULOS} koti={{ href: "/", nimi: "Etusivu" }} />
      {sivu < TULOS && (
        <div className="tv-prog" aria-hidden="true">
          {Array.from({ length: YHTEENSA }, (_, i) => (
            <span key={i} className={`tv-seg${i < sivu ? " done" : i === sivu ? " cur" : ""}`} />
          ))}
        </div>
      )}
      <main id="main" className={`tv-body${sivu < TULOS && !aukeama ? " rail" : aukeama ? " au" : ""}`}>
        {sivu < TULOS && ladattu && !aukeama && sisallys}
        <div
          className="tv-col"
          onPointerDown={(ev) => { kosketus.current = ev.clientX; }}
          onPointerUp={(ev) => {
            if (kosketus.current == null) return;
            const dx = ev.clientX - kosketus.current;
            kosketus.current = null;
            if (dx < -60 && ev.pointerType !== "mouse") { if (uutissivu) vaihdaOsa("visa"); else if (vastattu) seuraava(); }
          }}
        >
          {/* Ennen latausta (localStorage) ei näytetä mitään pelattavaa, jotta pelattu päivä ei välähdä kysymyksessä 1. */}
          {!ladattu ? (
            <div className="tv-pg" aria-busy="true" />
          ) : k ? (
            aukeama ? (
              <div className={`tv-au tv-turn t-${kaanto}`} key={`a${sivu}`} style={{ "--lw": pisinSana(k.juonto) } as CSSProperties}>
                <article className="tv-au-l">
                  <div className="tv-kick">{k.kicker}</div>
                  <h2 className="tv-jt" tabIndex={-1} ref={(el) => { otsikkoRef.current = el; }}>{k.juonto}</h2>
                  <Uutisteksti k={k} />
                </article>
                <section className="tv-au-r" aria-label={`Kysymys ${sivu + 1}`}>
                  <div className="tv-kick">Kysymys {sivu + 1}</div>
                  {kysymysOsa(k)}
                  {vastattu && <div className="tv-au-next"><button type="button" className="tv-cta" onClick={seuraava}>Seuraava <Nuoli /></button></div>}
                </section>
              </div>
            ) : uutissivu ? (
              <article className={`tv-pg tv-turn t-${kaanto}`} key={`u${sivu}`} style={{ "--lw": pisinSana(k.juonto) } as CSSProperties}>
                <div className="tv-kick">{k.kicker}</div>
                <h2 className="tv-jt" tabIndex={-1} ref={(el) => { otsikkoRef.current = el; }}>{k.juonto}</h2>
                <Uutisteksti k={k} />
              </article>
            ) : (
              <article className={`tv-pg tv-turn t-${kaanto}`} key={`s${sivu}`} style={{ "--lw": pisinSana(k.juonto) } as CSSProperties}>
                <div className="tv-kick">{k.kicker}</div>
                {/* Uutissivun jälkeen kuva on jo nähty: kysymyssivulla juonto kertauksena ilman kuvaa. */}
                {k.kuva && !k.teksti && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="tv-kuva" src={k.kuva} alt={k.kuvaAlt ?? ""} width={84} height={104} />
                )}
                <h2 className="tv-jt" tabIndex={-1} ref={(el) => { otsikkoRef.current = el; }}>{k.juonto}</h2>
                {kysymysOsa(k)}
              </article>
            )
          ) : sivu === Q7 ? (
            <div className={`tv-pg tv-turn t-${kaanto}`} key="q7">
              <Seitsemas
                data={paiva.seitsemas}
                vastaus={e.q7}
                onVastaa={vastaa7}
                onTulos={() => { kaanna(); paivita({ ...e, sivu: TULOS }); }}
                otsikkoRef={(el) => { otsikkoRef.current = el; }}
              />
            </div>
          ) : (
            <div className={`tv-turn t-${kaanto}`} key="tulos">
              <Tulos paiva={paiva} e={e} putki={putki?.pituus ?? 0} arkisto={arkisto} jakoUrl={jakoUrl} julkaisija={julkaisija} />
            </div>
          )}
        </div>
      </main>
      {/* Alapalkki: tavallisella sivulla vasta vastauksen jälkeen. Uutissivulla "Kysymykseen", tekstillisen jutun
          kysymyssivulla "Juttu" palaa uutiseen (myös ennen vastausta). Desktopin aukeamassa nappi on oikealla sivulla. */}
      {ladattu && k && !aukeama && (uutissivu || vastattu || !!k.teksti) && (
        <div className="tv-foot">
          <div className="tv-foot-in">
            {uutissivu ? (
              <button type="button" className="tv-cta" onClick={() => vaihdaOsa("visa")}>Kysymykseen <Nuoli /></button>
            ) : (
              <>
                {k.teksti && <button type="button" className="tv-sec" onClick={() => vaihdaOsa("uutinen")}>Juttu</button>}
                {vastattu && <button type="button" className="tv-cta" onClick={seuraava}>Seuraava <Nuoli /></button>}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Pitkä uutisteksti: ingressi ja 2–3 kappaletta; kysymyksen kuva pystykuvana tekstissä. */
function Uutisteksti({ k }: { k: Kysymys }) {
  const t = k.teksti!;
  return (
    <>
      <p className="tv-au-ing">{t.ingressi}</p>
      <div className="tv-au-teksti">
        {k.kuva && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="tv-au-img" src={k.kuva} alt={k.kuvaAlt ?? ""} width={112} height={140} decoding="async" />
        )}
        {t.kappaleet.map((p, i) => <p key={i} className="tv-au-p">{p}</p>)}
      </div>
    </>
  );
}
