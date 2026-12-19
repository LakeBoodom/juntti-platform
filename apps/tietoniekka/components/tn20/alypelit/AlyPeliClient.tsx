"use client";
// ÄLYPELIT — pelin kehys: pelipalkki, lauta, tulos, Älypassi, jako ja mittaus (Älypelit 1.0, proto 1.4).
// Tulosnäkymän järjestys (PELINÄKYMÄSÄÄNNÖT 5): tulos → tarkistettavat ratkaisut → ensisijainen jatko samassa pelissä
// (lime) → omat linkit (Vaihda aihetta tai tasoa, Jaa peli, Kaikki älypelit, lähtökokoelma) → Pelaa seuraavaksi.
// Jako: yhteinen JakoIkkuna; oma tulos oletuksena pois joka avauksella, myös osoitteesta. Ei ajastinta, ei aloitusvalikkoa.
import { useEffect, useRef, useState, type ReactNode } from "react";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { ALYPELIT, ALYPELIT_SIVU, alyPeli, alyHref, SOKKELO_TASOT, naytettavaNimi } from "@/lib/alypelit/pelit";
import { alypassinMerkinnat, merkitseAlypassiin } from "@/lib/alypelit/passi";
import { kirjaaAly, uusiYritys, type AlyYritys } from "@/lib/alypelit/mittaus";
import { nostoTeksti } from "@/lib/alypelit/nosto";
import type { AlyPeli, SokkeloTaso } from "@/lib/alypelit/tyypit";
import type { Valmis } from "./pelit/yhteiset";
import { tiiviste } from "@/lib/alypelit/jako";
import { merkitseNahdyksi, nahdyt, valitseVapaa } from "@/lib/alypelit/nahdyt";
import RakennaRivi from "./pelit/RakennaRivi";
import EtsiVirhe from "./pelit/EtsiVirhe";
import LoydaYhteys from "./pelit/LoydaYhteys";
import Joukko from "./pelit/Joukko";
import Leffailta from "./pelit/Leffailta";
import Sanasokkelo from "./pelit/Sanasokkelo";
import AlyDialogi from "./AlyDialogi";



function aiheNimi(t: Tehtava): string {
  switch (t.peli) {
    case "rakenna-rivi": case "etsi-virhe": return t.aihe.nimi;
    case "loyda-yhteys": return t.ruudukko.aihe;
    case "joukko": return t.sarja.aihe;
    case "leffailta": return "Leffailta";
    case "sanasokkelo": return nostoTeksti(t).otsikko;
  }
}
const taso = (t: Tehtava): SokkeloTaso | null => (t.peli === "sanasokkelo" ? t.sokkelo.taso : null);

export default function AlyPeliClient(p: {
  t: Tehtava;
  /** Vaihda aihetta -valinnat (järjestyspelit). */
  aiheet: { avain: string; nimi: string }[];
  /** Lähtökokoelma (kokoelman nosto): paluu ja linkki. */
  kokoelma: { href: string; nimi: string; paluu?: string } | null;
  /** Linkin tehtävää ei löytynyt → päivän tehtävä ja ilmoitus. */
  linkkiVirhe: boolean;
  /** Vapaan pelin tunnisteet (päivän pelien varaus pois); järjestyspeleissä tyhjä. */
  vapaat: string[];
}) {
  const { t } = p;
  const peli = alyPeli(t.peli);
  /* Seuraavan kierroksen siemen johdetaan tehtävästä (sama palvelimella ja selaimessa → ei hydraatioeroa). */
  const satunnainen = (lisa = "") => tiiviste(`${t.tunniste}:${lisa}`).toString(36);
  const paikat = t.peli === "joukko" && t.sarja.otsikko === "Mitkä kuuluvat joukkoon?";
  const nimi = naytettavaNimi(t.peli, paikat);
  const aihe = aiheNimi(t);
  const [valmis, setValmis] = useState<Valmis | null>(null);
  const [uusinta, setUusinta] = useState(false);
  const [passi, setPassi] = useState(0);
  const [jako, setJako] = useState(false);
  const [vaihto, setVaihto] = useState(false);
  const [seuraava, setSeuraava] = useState<AlyPeli | null>(null);
  const [solved, setSolved] = useState<Partial<Record<SokkeloTaso, true>>>({});
  const [nahty, setNahty] = useState<Set<string>>(new Set());
  const yritys = useRef<AlyYritys | null>(null);
  const aloitettu = useRef(false);
  const ylos = useRef<HTMLDivElement>(null);

  useEffect(() => {
    yritys.current = uusiYritys({ peli: t.peli, tehtava: t.tunniste, versio: t.versio, aihe, taso: taso(t), paiva: t.paiva });
    const m = alypassinMerkinnat();
    /* Uusinta: tämän päivän haaste on jo pelattu tässä selaimessa → tulos ei kasvata Älypassia. */
    setUusinta(!!t.paiva && !!m[t.peli] && (t.peli !== "sanasokkelo" || !!m.sanasokkelo?.tasot?.[t.sokkelo.taso]));
    setSolved(m.sanasokkelo?.tasot ?? {});
    if (window.location.hash === "#aihe") setVaihto(true);
    if (new URLSearchParams(window.location.search).has("j")) kirjaaAly("saapuminen", { yritys: yritys.current });
    const pois = () => { if (aloitettu.current && !valmisRef.current) kirjaaAly("keskeytys", { yritys: yritys.current }); };
    window.addEventListener("pagehide", pois);
    return () => window.removeEventListener("pagehide", pois);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t.tunniste]);
  const valmisRef = useRef(false);

  function onAloitus() {
    if (aloitettu.current) return;
    aloitettu.current = true;
    kirjaaAly("aloitus", { yritys: yritys.current });
  }

  function onValmis(v: Valmis) {
    valmisRef.current = true;
    merkitseNahdyksi(t.peli, t.tunniste);
    setNahty(nahdyt(t.peli));
    const tulos = `${v.pisteet}/${v.max}`;
    const merkitaan = !v.luovutus && (t.peli !== "sanasokkelo" || v.pisteet > 0);
    if (merkitaan) {
      merkitseAlypassiin(t.peli, {
        tulos, pisteet: v.pisteet, max: v.max, aihe, paivan: !!t.paiva,
        ...(t.peli === "sanasokkelo" ? { tasot: { [t.sokkelo.taso]: true } } : {}),
      });
    }
    const m = alypassinMerkinnat();
    setPassi(Object.keys(m).length);
    setSolved(m.sanasokkelo?.tasot ?? {});
    kirjaaAly(v.luovutus ? "luovutus" : "valmis", { yritys: yritys.current, pisteet: v.pisteet, max: v.max, passi: Object.keys(m).length });
    setSeuraava(ALYPELIT.map((x) => x.id).find((id) => id !== t.peli && !m[id]) ?? ALYPELIT[(ALYPELIT.findIndex((x) => x.id === t.peli) + 1) % 6].id);
    setValmis(v);
    requestAnimationFrame(() => { ylos.current?.focus(); window.scrollTo(0, 0); });
  }

  /* Jatko samassa pelissä: lähde "tulos"; kokoelmasta tultaessa paluu säilyy, jotta Takaisin-linkki pysyy. */
  const paluu = p.kokoelma?.paluu ?? (p.kokoelma?.href.startsWith("/kokoelma/") ? p.kokoelma.href.slice("/kokoelma/".length) : null);
  const lahde = (h: string) => `${h}${h.includes("?") ? "&" : "?"}l=tulos${paluu ? `&paluu=${encodeURIComponent(paluu)}` : ""}`;
  /* Vapaa peli: pelaamaton tehtävä palvelimen vapaista (varatut päivän tehtävät eivät ole listalla). */
  const vapaa = (lisa: Record<string, string> = {}) =>
    lahde(alyHref(t.peli, { ...lisa, k: satunnainen(), v: valitseVapaa(p.vapaat, nahty, t.tunniste, tiiviste(`${t.tunniste}:v`) / 4294967296), ohita: t.tunniste.split("_")[0] }));
  const jatko = (): { teksti: string; href: string } => {
    switch (t.peli) {
      case "rakenna-rivi": case "etsi-virhe":
        return { teksti: `Uusi kierros · ${t.aihe.nimi}`, href: lahde(alyHref(t.peli, { aihe: t.aihe.avain, k: satunnainen(t.aihe.avain) })) };
      case "sanasokkelo": {
        const seur = SOKKELO_TASOT.find((x) => !solved[x.id] && x.id !== t.sokkelo.taso);
        return seur
          ? { teksti: `Seuraava taso · ${seur.nimi}`, href: lahde(alyHref("sanasokkelo", { taso: seur.id })) }
          : { teksti: "Uusi sokkelo", href: vapaa({ taso: t.sokkelo.taso }) };
      }
      case "leffailta":
        return { teksti: "Uudet pulmat", href: vapaa() };
      default:
        return { teksti: "Uusi tehtävä", href: vapaa() };
    }
  };

  const url = () => {
    const u = new URL(`${window.location.origin}${ALYPELIT_SIVU}/${t.peli}`);
    u.searchParams.set("t", t.tunniste);
    return u.toString();
  };
  const kuvaus = t.peli === "sanasokkelo" ? `Sanasokkelo: ${aihe}` : nimi.endsWith("?") ? `${nimi} ${aihe}` : `${nimi}: ${aihe}`;

  const lauta = (() => {
    const lp = { onAloitus, onValmis };
    switch (t.peli) {
      case "rakenna-rivi": return <RakennaRivi t={t} {...lp} />;
      case "etsi-virhe": return <EtsiVirhe t={t} {...lp} />;
      case "loyda-yhteys": return <LoydaYhteys t={t} {...lp} />;
      case "joukko": return <Joukko t={t} {...lp} />;
      case "leffailta": return <Leffailta t={t} {...lp} />;
      case "sanasokkelo": return <Sanasokkelo key={t.tunniste} t={t} {...lp} />;
    }
  })();

  const koti = p.kokoelma ?? { href: ALYPELIT_SIVU, nimi: "Älypelit" };
  const j = jatko();
  const otsikko = valmis ? (valmis.luovutus ? "Ratkaisu" : valmis.pisteet === valmis.max ? "Täydet pisteet!" : valmis.pisteet ? "Hyvin pelattu!" : "Kierros päättyi") : "";
  const seur = seuraava ? alyPeli(seuraava) : null;

  return (
    <>
      <Pelipalkki peli={nimi} muunnelma={t.peli === "sanasokkelo" ? undefined : aihe} koti={koti} pelissa={!valmis} paluuNuoli />
      <main id="main" className="aly-peli" style={{ ["--c" as string]: peli.vari }}>
        <div ref={ylos} tabIndex={-1} style={{ outline: "none" }} />
        {p.linkkiVirhe && <p className="aly-uusinta">Linkin tehtävää ei löytynyt. Tässä tämän päivän tehtävä.</p>}
        {t.uusinta && !valmis && <p className="aly-uusinta">Uusinta: tämä tehtävä on nähty aiemmin. Uusia tehtäviä on tulossa.</p>}
        {!valmis && (t.peli === "rakenna-rivi" || t.peli === "etsi-virhe") && p.aiheet.length > 1 && (
          <div className="aly-aiherivi">
            <b>{t.aihe.nimi}</b>
            <button type="button" className="aly-linkki" onClick={() => { setVaihto(true); kirjaaAly("aihe_vaihto", { yritys: yritys.current }); }}>Vaihda aihetta ›</button>
          </div>
        )}
        <div className="aly-lauta" hidden={!!valmis}>{lauta}</div>
        {valmis && (
          <section className="aly-tulos" aria-labelledby="aly-tulos-h">
            <p className="aly-merkki" style={{ ["--c" as string]: peli.vari }}>{nimi} · {aihe}</p>
            <h1 id="aly-tulos-h">{otsikko}</h1>
            <p className="aly-pisteet">{valmis.pisteet} / {valmis.max}</p>
            <p className="aly-selite">{peli.mittari}</p>
            {uusinta && <p className="aly-uusinta">Uusinta: tämän päivän tulos oli jo Älypassissa, joten luku ei kasva.</p>}
            <details open={valmis.pisteet < valmis.max}>
              <summary>Katso ratkaisut</summary>
              {valmis.ratkaisut}
            </details>
            <a className="aly-cta" href={j.href} onClick={() => kirjaaAly("uusi_kierros", { yritys: yritys.current })}>{j.teksti}</a>
            <div className="aly-linkit">
              {(t.peli === "rakenna-rivi" || t.peli === "etsi-virhe") && p.aiheet.length > 1 && (
                <button type="button" className="aly-linkki" onClick={() => { setVaihto(true); kirjaaAly("aihe_vaihto", { yritys: yritys.current }); }}>Vaihda aihetta</button>
              )}
              {t.peli === "sanasokkelo" && (
                <button type="button" className="aly-linkki" onClick={() => setVaihto(true)}>Vaihda tasoa</button>
              )}
              <button type="button" className="aly-linkki" onClick={() => { setJako(true); kirjaaAly("jako_avaus", { yritys: yritys.current }); }}>Jaa peli</button>
              <a className="aly-linkki" href={ALYPELIT_SIVU}>Kaikki älypelit</a>
              {p.kokoelma && <a className="aly-linkki" href={p.kokoelma.href}>Takaisin: {p.kokoelma.nimi}</a>}
              <a className="aly-linkki" href={ALYPELIT_SIVU + "#passi"}>Älypassi {passi}/6</a>
            </div>
            {seur && (
              <div className="aly-seuraava">
                <h2>Pelaa seuraavaksi</h2>
                <a className="aly-passirivi" href={lahde(alyHref(seur.id))} style={{ ["--c" as string]: seur.vari }}>
                  <span><small style={{ color: seur.vari }}>Älypelit</small>{seur.nimi}</span>
                  <strong>Pelaa →</strong>
                </a>
              </div>
            )}
          </section>
        )}
      </main>
      <JakoIkkuna
        auki={jako}
        sulje={() => setJako(false)}
        otsikko="Jaa peli"
        nimi={kuvaus}
        kuva={null}
        viesti={{ perus: `${kuvaus}. Kokeile samaa pulmaa!` }}
        linkkikortti={{ otsikko: kuvaus, kuvaus: "Tietoniekan Älypelit: sama pulma sinulle." }}
        tuloslause={valmis ? `${kuvaus}. Sain ${valmis.pisteet}/${valmis.max}. Pystytkö parempaan?` : `${kuvaus}.`}
        url={jako ? url() : null}
        tulosUrl={jako && valmis ? `${url()}&tulos=${valmis.pisteet}-${valmis.max}` : null}
        onKanava={(k, vaihe, tulosMukana) => kirjaaAly(vaihe === "aloitus" ? "jako_kanava" : "jako_vahvistettu", { yritys: yritys.current, kanava: k, tulosMukana })}
      />
      <AlyDialogi auki={vaihto} sulje={() => setVaihto(false)} otsikko={t.peli === "sanasokkelo" ? "Valitse taso" : "Valitse aihe"} ala={nimi}>
        <div className="aly-aihelista">
          {t.peli === "sanasokkelo"
            ? SOKKELO_TASOT.map((x) => (
                <a key={x.id} href={alyHref("sanasokkelo", { taso: x.id, l: "tulos" })}><span>{x.nimi}</span><span>{solved[x.id] ? "✓" : "→"}</span></a>
              ))
            : p.aiheet.map((a) => (
                <a key={a.avain} href={alyHref(t.peli, { aihe: a.avain, k: satunnainen(a.avain), l: "tulos" })}>
                  <span>{a.nimi}</span><span>{"aihe" in t && t.aihe.avain === a.avain ? "Nyt" : "→"}</span>
                </a>
              ))}
        </div>
      </AlyDialogi>
    </>
  );
}

export type { ReactNode };
