"use client";
// KAHVITAUKO 1.1 — pelaajan näkymä (pilotti, tilaus 18.12.2026, 01-Pelaaja.md; proto 1.1 "Kahvitauko").
// Kansi → kysymykset (klikattu nosto ensin, sitten jäljellä olevat 1–6, loppupeli 7 viimeisenä) → tulos.
// - Kohdistus (kansi.kohdistus) kelvollinen: jokainen nosto avaa oman kysymyksensä. Ilman sitä vain "Pelaa päivän visa"
//   (alkaa kysymyksestä 1). Numeroa ei koskaan päätellä otsikosta.
// - Edistyminen vastausten määrästä (1/7 …), vastaus tallentuu alkuperäiselle numerolle. Palaute säilyy, seuraava avautuu
//   pelaajan tahdissa. Lähde vasta palautteessa. Kumpi? ja Järjestä 2.0:n säännöin (Seitsemas).
// - Oma tallennus (lib/kahvitauko/tallennus.ts). Esikatselu: eteneminen vain muistissa, ei tilastoja.
// - Selaimen paluu: pelinäkymä on oma historiamerkintä (pushState), joten paluu vie kanteen eikä pois sivulta, ja
//   jatkovisalta palatessa tulos palautuu historiamerkinnästä.
import { useCallback, useEffect, useRef, useState } from "react";
import { pelijarjestys } from "@juntti/kahvitauko";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import Seitsemas, { Nuoli } from "@/components/tn20/tanaan/Seitsemas";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import { luePelatut, PELATTU_TAPAHTUMA } from "@/lib/pelatutPelit";
import { alypassinMerkinnat, ALYPASSI_TAPAHTUMA } from "@/lib/alypelit/passi";
import { lueTila as lueKelikamera } from "@/lib/kelikamera/kelikamera";
import { oikea7, YHTEENSA, type Kysymys, type Vastaus7 } from "@/lib/tanaan/tyypit";
import {
  kirjaaValmis, kirjaaVastaus, lueEteneminen, luePutki, paivitaPutki, tallennaEteneminen, tyhjaEteneminen, type KtPutki,
} from "@/lib/kahvitauko/tallennus";
import type { KtEteneminen, Lisapeli, Nro, Painos } from "@/lib/kahvitauko/tyypit";
import { paivays } from "@/lib/kahvitauko/pvm";
import KtKansi from "./KtKansi";
import "@/components/tn20/tanaan/tanaan.css";
import "./kahvitauko.css";

const KIRJAIMET = "ABCD";

const LAUSE: Record<number, string> = {
  7: "Koko painos hallussa.",
  6: "Vain yksi meni ohi.",
  5: "Hyvin kartalla.",
  4: "Yli puolet oikein.",
  3: "Kolme kohdallaan.",
  2: "Kaksi osumaa.",
  1: "Yksi osui.",
  0: "Uusi painos huomenna.",
};

type Nakyma = "kansi" | "peli" | "tulos";

export default function Kahvitauko({ painos, julkaisija, nykyinen, kansiHref, jakoPolku, ogKuva, lisapelit }: {
  painos: Painos;
  julkaisija: string;
  /** Tämän hetken painos (ei vanha painoslinkki): vain se kasvattaa putkea. */
  nykyinen: boolean;
  /** Paluu kanteen (esikatselussa avaimen kanssa). */
  kansiHref: string;
  /** Pysyvä painoslinkki jakoon (/kahvitauko/<pvm>). */
  jakoPolku: string;
  ogKuva: string | null;
  lisapelit: Lisapeli[];
}) {
  const esi = painos.esikatselu;
  const pv = paivays(painos.pvm);
  const [e, setE] = useState<KtEteneminen>(tyhjaEteneminen);
  const [ladattu, setLadattu] = useState(false);
  const [nakyma, setNakyma] = useState<Nakyma>("kansi");
  const [palaute, setPalaute] = useState<number | null>(null);
  const [putki, setPutki] = useState<KtPutki | null>(null);
  const [pelatut, setPelatut] = useState<Set<string>>(new Set());
  const [lisaTila, setLisaTila] = useState<Record<string, boolean>>({});
  const [jako, setJako] = useState(false);
  const [origin, setOrigin] = useState<string | null>(null);
  const lukitut = useRef(new Set<number>());
  const otsikkoRef = useRef<HTMLElement | null>(null);
  const siirretty = useRef(false);

  const vastattu = useCallback((x: KtEteneminen, n: number) => (n <= 6 ? x.valinnat[n - 1] != null : !!x.q7), []);
  const seuraavaNro = useCallback((x: KtEteneminen): Nro | null =>
    pelijarjestys(x.aloitus).find((n) => !vastattu(x, n)) ?? null, [vastattu]);

  /* Lataus: eteneminen (ei esikatselussa), putki, pelatut visat ja lisäpelien tila aidoista loppupeleistä. */
  useEffect(() => {
    const t = esi ? null : lueEteneminen(painos.pvm);
    const alku = t ?? tyhjaEteneminen();
    setE(alku);
    for (let n = 1; n <= 7; n++) if (vastattu(alku, n)) lukitut.current.add(n);
    setPutki(esi ? null : luePutki(painos.pvm));
    setOrigin(location.origin);
    const lueMuut = () => {
      setPelatut(luePelatut());
      const tila: Record<string, boolean> = {};
      for (const l of lisapelit) {
        if (l.tila.tyyppi === "alypassi") tila[l.id] = !!(alypassinMerkinnat(l.tila.paiva) as Record<string, unknown>)[l.tila.peli];
        else tila[l.id] = lueKelikamera(l.tila.iso)?.loppu != null;
      }
      setLisaTila(tila);
    };
    lueMuut();
    /* Jatkovisalta palatessa (historiamerkintä) näkymä palautuu. */
    const h = (history.state as { kt?: Nakyma } | null)?.kt;
    if (h === "tulos" && alku.valmis) setNakyma("tulos");
    else if (h === "peli" && !alku.valmis && alku.nyt) setNakyma("peli");
    setLadattu(true);
    const pop = (ev: PopStateEvent) => {
      const k = (ev.state as { kt?: Nakyma } | null)?.kt;
      siirretty.current = true;
      setNakyma(k === "tulos" || k === "peli" ? k : "kansi");
    };
    const nakyvaan = () => { if (document.visibilityState === "visible") lueMuut(); };
    window.addEventListener("popstate", pop);
    window.addEventListener(PELATTU_TAPAHTUMA, lueMuut);
    window.addEventListener(ALYPASSI_TAPAHTUMA, lueMuut);
    window.addEventListener("pageshow", lueMuut);
    document.addEventListener("visibilitychange", nakyvaan);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener(PELATTU_TAPAHTUMA, lueMuut);
      window.removeEventListener(ALYPASSI_TAPAHTUMA, lueMuut);
      window.removeEventListener("pageshow", lueMuut);
      document.removeEventListener("visibilitychange", nakyvaan);
    };
  }, [painos.pvm, esi, lisapelit, vastattu]);

  const paivita = useCallback((uusi: KtEteneminen) => {
    setE(uusi);
    if (!esi) tallennaEteneminen(painos.pvm, uusi);
  }, [painos.pvm, esi]);

  /* Näkymän tai kysymyksen vaihtuessa: vieritys ylös ja fokus otsikkoon. */
  useEffect(() => {
    if (!siirretty.current) return;
    window.scrollTo({ top: 0 });
    const el = otsikkoRef.current?.isConnected ? otsikkoRef.current : document.querySelector<HTMLElement>(".kt-main h2");
    if (el && !el.hasAttribute("tabindex")) el.tabIndex = -1;
    el?.focus({ preventScroll: true });
  }, [nakyma, e.nyt]);

  function siirry(n: Nakyma) {
    siirretty.current = true;
    setPalaute(null);
    try {
      if (nakyma === "kansi" && n !== "kansi") history.pushState({ kt: n }, "");
      else history.replaceState({ kt: n }, "");
    } catch { /* ei historiaa */ }
    setNakyma(n);
  }

  /** Kannesta: nosto (kohdistettu numero) tai aloitusnappi (null). Aloitusnappi avaa pääjutun (01-Pelaaja.md:
   *  "Aloitusnapista pääjuttuun"); ilman kohdistusta kysymyksen 1. */
  function avaa(nro: number | null) {
    if (e.valmis) { siirry("tulos"); return; }
    const kohde = nro ?? painos.kohdistus?.paajuttu ?? null;
    const aloitus = e.aloitus ?? (kohde ?? 1);
    let nyt: Nro | null;
    if (kohde != null && !vastattu(e, kohde)) nyt = kohde as Nro;
    else if (e.nyt) nyt = e.nyt;
    else nyt = seuraavaNro({ ...e, aloitus });
    paivita({ ...e, aloitus, nyt });
    siirry("peli");
  }

  function valitse(i: number) {
    const n = e.nyt;
    if (!n || n > 6 || lukitut.current.has(n) || e.valinnat[n - 1] != null) return;
    lukitut.current.add(n);
    const k = painos.kysymykset[n - 1];
    const valinnat = e.valinnat.slice();
    valinnat[n - 1] = i;
    setPalaute(n);
    paivita({ ...e, valinnat });
    kirjaaVastaus({ pvm: painos.pvm, nro: n, versio: k.versio, valinta: i, oikein: i === k.oikea, esikatselu: esi });
    setTimeout(() => {
      const rm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      document.querySelector(".tv-sel")?.scrollIntoView({ block: "nearest", behavior: rm ? "auto" : "smooth" });
    }, 60);
  }

  function seuraava() {
    if (!e.nyt || !vastattu(e, e.nyt)) return;
    const s = seuraavaNro(e);
    siirretty.current = true;
    setPalaute(null);
    if (!s) { paivita({ ...e, nyt: null }); siirry("tulos"); return; }
    paivita({ ...e, nyt: s });
  }

  function vastaa7(v: Vastaus7) {
    if (e.q7 || lukitut.current.has(7)) return;
    lukitut.current.add(7);
    const oikein = painos.kysymykset.filter((k, i) => e.valinnat[i] === k.oikea).length + (v.ok ? 1 : 0);
    const s = painos.seitsemas;
    kirjaaVastaus({ pvm: painos.pvm, nro: 7, versio: s.versio, valinta: s.peli.muoto === "kumpi" ? v.valinta[0] : null, oikein: v.ok, esikatselu: esi });
    /* Valmistuminen kirjataan kerran: merkintä tallentuu ennen kirjausta, joten sivun päivitys ei tuplaa sitä. */
    const ensimmainen = !e.kirjattu;
    paivita({ ...e, q7: v, valmis: true, oikein, kirjattu: true });
    if (ensimmainen) kirjaaValmis(painos.pvm, oikein, esi);
    if (!esi && nykyinen) setPutki(paivitaPutki(painos.pvm));
    setTimeout(() => {
      const rm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      document.querySelector(".tv-pk-act .tv-cta")?.scrollIntoView({ block: "nearest", behavior: rm ? "auto" : "smooth" });
    }, 60);
  }

  const vastauksia = [1, 2, 3, 4, 5, 6, 7].filter((n) => vastattu(e, n)).length;
  const oikein = painos.kysymykset.filter((k, i) => e.valinnat[i] === k.oikea).length + (e.q7?.ok ? 1 : 0);
  const jakoUrl = origin ? `${origin}${jakoPolku}` : null;
  const koti = { href: kansiHref, nimi: "Kahvitauko" };
  const kanteen = (ev: React.MouseEvent<HTMLAnchorElement>) => { ev.preventDefault(); siirry("kansi"); };

  const jakoikkuna = (
    <JakoIkkuna
      auki={jako}
      sulje={() => setJako(false)}
      otsikko="Jaa peli"
      nimi={`Kahvitauko ${pv.pv}`}
      kuva={ogKuva}
      viesti={{ perus: `${julkaisija}: Kahvitauko ${pv.pv}. Miten sinä pärjäät?` }}
      linkkikortti={{ otsikko: `Kahvitauko ${pv.pv}`, kuvaus: "Päivän visa: seitsemän kysymystä." }}
      tuloslause={`${julkaisija}: Kahvitauko ${pv.pv}. Sain ${oikein}/${YHTEENSA} oikein. Miten sinä pärjäät?`}
      url={jako ? jakoUrl : null}
      tulosUrl={jako ? jakoUrl : null}
    />
  );

  /* ── Kansi ── */
  if (nakyma === "kansi") {
    return (
      <div className="tv kt" data-iho="tumma" data-sivu="kt-kansi">
        <h1 className="tv-sr">Kahvitauko {pv.pitka}</h1>
        <Pelipalkki peli="Kahvitauko" iho="tumma" koti={{ href: "/", nimi: "Etusivu" }} />
        <main className="kt-main kt-kansi-runko">
          <KtKansi
            painos={painos}
            pvPitka={pv.pitka}
            e={e}
            ladattu={ladattu}
            oikein={oikein}
            putki={putki}
            onAvaa={avaa}
          />
          {lisapelit.length > 0 && (
            <section className="kt-lisa" aria-labelledby="kt-lisa-h">
              <h2 className="kt-lisa-h" id="kt-lisa-h">Vielä hetki kahvitaukoa?</h2>
              <Lisapelit pelit={lisapelit} tila={lisaTila} lime={false} />
            </section>
          )}
        </main>
      </div>
    );
  }

  /* ── Tulos ── */
  if (nakyma === "tulos" && e.valmis) {
    const jaljella = lisapelit.filter((l) => !lisaTila[l.id]);
    const jatkot = painos.jatkot.filter((j) => !pelatut.has(j.avain) && !(j.quizId && pelatut.has(j.quizId))).slice(0, 3);
    const s = painos.seitsemas;
    return (
      <div className="tv kt" data-iho="tumma" data-sivu="kt-tulos">
        <h1 className="tv-sr">Kahvitauko {pv.lyhyt}: tulos</h1>
        <Pelipalkki peli="Kahvitauko" muunnelma={pv.lyhyt} iho="tumma" koti={koti} onPoistu={kanteen} />
        <main className="kt-main kt-tulos">
          <section className="kt-paperi kt-tulos-kortti" aria-labelledby="kt-tulos-h">
            {esi && <span className="kt-esi">Esikatselu</span>}
            <div className="kt-tulos-tumma">
              <span className="kt-tulos-pvm">{pv.pitka}</span>
              <h2 id="kt-tulos-h" className="kt-tulos-luku" tabIndex={-1} ref={(el) => { otsikkoRef.current = el; }}>
                <span className="tv-sr">Tulos: </span>{oikein}/{YHTEENSA}
              </h2>
              <p className="kt-tulos-lause">{LAUSE[oikein] ?? LAUSE[0]}</p>
              {putki && putki.pituus >= 2 && <p className="kt-tulos-putki">✓ {putki.pituus} päivän visaputki</p>}
            </div>
            <details className="kt-tarkista">
              <summary>Tarkista vastaukset</summary>
              <ol>
                {painos.kysymykset.map((k, i) => {
                  const v = e.valinnat[i];
                  const ok = v === k.oikea;
                  return (
                    <li key={k.nro}>
                      <span className={`kt-m ${ok ? "ok" : "no"}`} aria-label={ok ? "oikein" : "väärin"}>{ok ? "✓" : "✗"}</span>
                      <div>
                        <span className="kt-tk">{k.kicker}</span>
                        <p className="kt-tq">{k.kysymys}</p>
                        <p>Oikea: <b>{k.vaihtoehdot[k.oikea]}</b>{!ok && v != null && <> · Sinä: {k.vaihtoehdot[v]}</>}</p>
                      </div>
                    </li>
                  );
                })}
                <li>
                  <span className={`kt-m ${e.q7?.ok ? "ok" : "no"}`} aria-label={e.q7?.ok ? "oikein" : "väärin"}>{e.q7?.ok ? "✓" : "✗"}</span>
                  <div>
                    <span className="kt-tk">{s.kicker}</span>
                    <p className="kt-tq">{s.peli.muoto === "kumpi" ? s.peli.kysymys : s.peli.saanto}</p>
                    <p>Oikea: <b>{oikea7(s)}</b></p>
                  </div>
                </li>
              </ol>
            </details>
            <div className="kt-tulos-toiminnot">
              <button type="button" className="tv-sec" onClick={() => setJako(true)}>Jaa peli</button>
              <a className="tv-sec" href={kansiHref} onClick={kanteen}>Kahvitauon kansi</a>
            </div>
          </section>
          {jaljella.length > 0 && (
            <section className="kt-lisa" aria-labelledby="kt-jatka-h">
              <h2 className="kt-lisa-h" id="kt-jatka-h">Jatka kahvitaukoa</h2>
              <Lisapelit pelit={jaljella} tila={lisaTila} lime />
            </section>
          )}
          {jatkot.length > 0 && (
            <section className="kt-aiheet" aria-labelledby="kt-aiheet-h" data-tn-entry="kahvitauko:aiheet">
              <h2 className="kt-lisa-h" id="kt-aiheet-h">Lisää päivän aiheista</h2>
              <ul>
                {jatkot.map((j) => (
                  <li key={j.avain}><a href={j.href}>{j.teksti} <Nuoli /></a></li>
                ))}
              </ul>
            </section>
          )}
        </main>
        {jakoikkuna}
      </div>
    );
  }

  /* ── Peli ── */
  const n = e.nyt ?? seuraavaNro(e) ?? 1;
  const k = n <= 6 ? painos.kysymykset[n - 1] : null;
  const valinta = k ? e.valinnat[n - 1] : null;
  const onVastattu = vastattu(e, n);
  const askel = Math.min(YHTEENSA, onVastattu ? vastauksia : vastauksia + 1);
  return (
    <div className="tv kt" data-iho="tumma" data-sivu="kt-peli">
      <h1 className="tv-sr">Kahvitauko {pv.lyhyt}</h1>
      <Pelipalkki peli="Kahvitauko" muunnelma={pv.lyhyt} iho="tumma" tila={`${askel}/${YHTEENSA}`} pelissa koti={koti} onPoistu={kanteen} />
      <div className="kt-prog" aria-hidden="true">
        {Array.from({ length: YHTEENSA }, (_, i) => (
          <span key={i} className={`kt-seg${i < askel - 1 ? " done" : i === askel - 1 ? " cur" : ""}`} />
        ))}
      </div>
      <main className="kt-main kt-peli">
        <div className="kt-paperi" key={n}>
          {esi && <span className="kt-esi">Esikatselu</span>}
          {!ladattu ? (
            <div className="kt-odota" aria-busy="true" />
          ) : k ? (
            <article className="kt-kys tv-turn t-a">
              <div className="tv-kick">{k.kicker}</div>
              {k.kuva && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="tv-kuva" src={k.kuva} alt={k.kuvaAlt ?? ""} width={84} height={104} />
              )}
              <h2 className="tv-jt kt-jt" tabIndex={-1} ref={(el) => { otsikkoRef.current = el; }} style={{ ["--lw" as string]: pisinSana(k.juonto) }}>{k.juonto}</h2>
              {k.teksti && (
                <div className="kt-uutinen">
                  <p className="tv-au-ing">{k.teksti.ingressi}</p>
                  {k.teksti.kappaleet.map((p, i) => <p key={i} className="tv-au-p">{p}</p>)}
                </div>
              )}
              <KysymysOsa k={k} valinta={valinta} tuore={palaute === n} onValitse={valitse} />
            </article>
          ) : (
            <div className="tv-turn t-a">
              <Seitsemas
                data={painos.seitsemas}
                vastaus={e.q7}
                onVastaa={vastaa7}
                onTulos={() => { paivita({ ...e, nyt: null }); siirry("tulos"); }}
                otsikkoRef={(el) => { otsikkoRef.current = el; }}
              />
            </div>
          )}
        </div>
      </main>
      {ladattu && k && onVastattu && (
        <div className="tv-foot kt-foot">
          <div className="tv-foot-in">
            <button type="button" className="tv-cta tn-cta-lime kt-cta" onClick={seuraava}>Seuraava <Nuoli /></button>
          </div>
        </div>
      )}
      {jakoikkuna}
    </div>
  );
}

// Vain välilyönti katkaisee (Safari ei katkaise yhdysmerkistä keep-all-tilassa).
const pisinSana = (t: string) => Math.max(1, ...t.split(/\s+/).map((w) => w.length));

function KysymysOsa({ k, valinta, tuore, onValitse }: { k: Kysymys; valinta: number | null; tuore: boolean; onValitse: (i: number) => void }) {
  const vastattu = valinta != null;
  return (
    <>
      <p className="tv-q" id="kt-kys">{k.kysymys}</p>
      <div className="tv-opts" role="group" aria-labelledby="kt-kys">
        {k.vaihtoehdot.map((t, i) => {
          let cls = "", merkki = "", aria = `${KIRJAIMET[i]}: ${t}`;
          if (vastattu) {
            if (i === k.oikea) { cls = "ok" + (i === valinta && tuore ? " pop" : ""); merkki = "✓"; aria += ", oikea vastaus"; }
            else if (i === valinta) { cls = "no" + (tuore ? " shake" : ""); merkki = "✗"; aria += ", valintasi, väärin"; }
            else cls = "dim";
          }
          return (
            <button key={i} type="button" className={`tv-opt ${cls}`} onClick={() => onValitse(i)} aria-label={aria} aria-disabled={vastattu || undefined}>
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
          {k.lahde && <div className="tv-sel-meta"><span className="tv-src">Lähde: {k.lahde}</span></div>}
        </div>
      )}
    </>
  );
}

/** Lisäpelit (Jatka kahvitaukoa): pelattu-merkintä aidosta loppupelistä. lime = ensimmäinen pelaamaton on ensisijainen. */
function Lisapelit({ pelit, tila, lime }: { pelit: Lisapeli[]; tila: Record<string, boolean>; lime: boolean }) {
  return (
    <div className="kt-lisa-rivi">
      {pelit.map((l, i) => {
        const pelattu = !!tila[l.id];
        return (
          <a key={l.id} className={`kt-lisapeli kt-lp-${l.id}`} href={l.href} data-tn-entry={`kahvitauko:${l.id}`}>
            {l.kuva && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="kt-lp-kuva" src={l.kuva} alt="" width={288} height={216} loading="lazy" decoding="async" />
            )}
            <span className="kt-lp-teksti">
              <span className="kt-lp-merkki">{l.merkki}</span>
              <span className="kt-lp-otsikko">{l.otsikko}</span>
              <span className="kt-lp-kysymys">{l.teksti}</span>
              <span className={`kt-lp-cta${lime && i === 0 && !pelattu ? " tn-cta-lime" : ""}`}>
                {pelattu ? "✓ Pelattu" : <>{l.cta} →</>}
              </span>
            </span>
          </a>
        );
      })}
    </div>
  );
}
