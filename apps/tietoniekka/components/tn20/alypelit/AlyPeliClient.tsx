"use client";
// ÄLYPELIT — pelin kehys: pelipalkki, lauta, tulos, Älypassi, jako ja mittaus (Älypelit 1.0, proto 1.4).
// Tulosnäkymän järjestys (PELINÄKYMÄSÄÄNNÖT 5): tulos → tarkistettavat ratkaisut → ensisijainen jatko samassa pelissä
// (lime) → omat linkit (Vaihda aihetta tai tasoa, Jaa peli, Kaikki älypelit, lähtökokoelma) → Pelaa seuraavaksi.
// Jako: yhteinen JakoIkkuna; oma tulos oletuksena pois joka avauksella, myös osoitteesta. Ei ajastinta, ei aloitusvalikkoa.
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import { useNaytaTulos } from "@/lib/naytaTulos";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { passinKoko, ALYPELIT_SIVU, alyPeli, alyHref, SOKKELO_TASOT, naytettavaNimi } from "@/lib/alypelit/pelit";
import { pelinKoti, pelinPerhe } from "@/lib/peliperheet";
import { alypassinMerkinnat, merkitseAlypassiin, passinMaara } from "@/lib/alypelit/passi";
import { kirjaaAly, uusiYritys, type AlyYritys } from "@/lib/alypelit/mittaus";
import { sokkeloOtsikko } from "@/lib/alypelit/nosto";
import type { SokkeloTaso } from "@/lib/alypelit/tyypit";
import type { Valmis } from "./pelit/yhteiset";
import { KERROSTALO_TASOT, kerrostaloTasonNimi, type KerrostaloTaso } from "@/lib/alypelit/kerrostalo/peli";
import { KAHVISUDOKU, SUDOKU_KOOT, SUDOKU_TASOT } from "@/lib/alypelit/kahvisudoku/asetukset";
import { sudokuAika, type SudokuKoko, type SudokuTaso } from "@/lib/alypelit/kahvisudoku/peli";
import { lueTallenne, ratkaistutTanaan, tallennaYritys } from "@/lib/alypelit/kahvisudoku/tallenne";
import { jaaPeliTeksti, sudokunTuloslause } from "@/lib/korttinimi";
import { tiiviste } from "@/lib/alypelit/jako";
import { merkitseNahdyksi, nahdyt, valitseVapaa } from "@/lib/alypelit/nahdyt";
import EtsiVirhe from "./pelit/EtsiVirhe";
import LoydaYhteys from "./pelit/LoydaYhteys";
import Joukko from "./pelit/Joukko";
import Leffailta from "./pelit/Leffailta";
import Sanasokkelo from "./pelit/Sanasokkelo";
import Kerrostalo from "./pelit/Kerrostalo";
import Kahvisudoku from "./pelit/Kahvisudoku";
import AlyDialogi from "./AlyDialogi";

/** Sanaetsivällä on oma pelisivunsa (sanaetsiva/SanaetsivaClient). */
type LautaTehtava = Exclude<Tehtava, { peli: "sanaetsiva" }>;

function aiheNimi(t: LautaTehtava): string {
  switch (t.peli) {
    case "etsi-virhe": return t.aihe.nimi;
    case "loyda-yhteys": return t.ruudukko.aihe;
    case "joukko": return t.sarja.aihe;
    case "leffailta": return "Leffailta";
    case "sanasokkelo": return sokkeloOtsikko(t.sokkelo.sanat, t.sokkelo.maali);
    case "kerrostalokyttaaja": return kerrostaloTasonNimi(t.taso);
    /* Mittauksessa aihe = koko (6 tai 9) ja taso = helppo, keskitaso tai vaikea, ei kahvinimiä. */
    case "kahvisudoku": return String(t.koko);
  }
}
const taso = (t: LautaTehtava): string | null => (t.peli === "sanasokkelo" ? t.sokkelo.taso : t.peli === "kerrostalokyttaaja" || t.peli === "kahvisudoku" ? t.taso : null);

export type AlyPeliProps = {
  t: LautaTehtava;
  /** Vaihda aihetta -valinnat (Etsi virhe). */
  aiheet: { avain: string; nimi: string }[];
  /** Lähtökokoelma (kokoelman nosto): paluu ja linkki. */
  kokoelma: { href: string; nimi: string } | null;
  /** Linkin tehtävää ei löytynyt → päivän tehtävä ja ilmoitus. */
  linkkiVirhe: boolean;
  /** Vapaan pelin tunnisteet (päivän pelien varaus pois); Etsi virheessä tyhjä. */
  vapaat: string[];
  /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen). */
  jatko: ReactNode;
  /** Kerrostalokyttääjä (KerrostaloSivu): tason vaihto ja uusi kortteli ilman sivulatausta. */
  kerrostalo?: { odota: boolean; jatkoa: boolean; uusiKortteli: boolean; onTaso: (x: KerrostaloTaso) => void; onUusi: () => void };
  /** Kahvisudoku (KahvisudokuSivu): koon ja tason vaihto sekä uusi sudoku ilman sivulatausta. */
  kahvisudoku?: { odota: boolean; jatkoa: boolean; uusi: boolean; onValinta: (koko: SudokuKoko, taso: SudokuTaso) => void; onUusi: () => void };
};

export default function AlyPeliClient(p: AlyPeliProps) {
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
  const koko = passinKoko();
  /* Päivän tietopulmat asuvat Tietopelit-hubissa eivätkä ole Älypassissa. */
  const perhe = pelinPerhe(t.peli)!, passissa = perhe.avain === "alypelit";
  const [jako, setJako] = useState(false);
  const [vaihto, setVaihto] = useState(false);
  const [solved, setSolved] = useState<Partial<Record<SokkeloTaso, true>>>({});
  const [nahty, setNahty] = useState<Set<string>>(new Set());
  const yritys = useRef<AlyYritys | null>(null);
  const aloitettu = useRef(false);
  const ylos = useRef<HTMLDivElement>(null);

  useEffect(() => {
/* Kerrostalokyttääjän keskeneräinen lauta säilyy päivityksen yli → sama yritys jatkuu, aloitus kirjataan kerran. */
    let kesken: AlyYritys | null = null;
    try { kesken = t.peli === "kerrostalokyttaaja" ? JSON.parse(sessionStorage.getItem(`tn-kerrostalo-yritys:${t.tunniste}`) ?? "null") : t.peli === "kahvisudoku" ? lueTallenne(t)?.yritys ?? null : null; } catch { /* ei muistia */ }
    aloitettu.current = !!kesken;
    yritys.current = kesken ?? uusiYritys({ peli: t.peli, tehtava: t.tunniste, versio: t.versio, aihe, taso: taso(t), paiva: t.paiva, ...(p.kerrostalo?.uusiKortteli || p.kahvisudoku?.uusi ? { lahde: "tulos" as const } : {}) });
    const m = alypassinMerkinnat();
    /* Uusinta: tämän päivän haaste on jo pelattu tässä selaimessa → tulos ei kasvata Älypassia. */
    setUusinta(t.peli !== "kerrostalokyttaaja" && t.peli !== "kahvisudoku" && !!t.paiva && !!m[t.peli] && (t.peli !== "sanasokkelo" || !!m.sanasokkelo?.tasot?.[t.sokkelo.taso]));
    setSolved(m.sanasokkelo?.tasot ?? {});
    if (window.location.hash === "#aihe") setVaihto(true);
    if (!p.kerrostalo?.jatkoa && !p.kahvisudoku?.jatkoa && new URLSearchParams(window.location.search).has("j")) kirjaaAly("saapuminen", { yritys: yritys.current });
    const pois = () => { if (aloitettu.current && !valmisRef.current) kirjaaAly("keskeytys", { yritys: yritys.current }); };
    window.addEventListener("pagehide", pois);
    return () => window.removeEventListener("pagehide", pois);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t.tunniste]);
  const valmisRef = useRef(false);
  /* Kahvisudoku piirtää ratkaisunsa itse (pelit/Kahvisudoku.tsx). */
  useNaytaTulos(() => { if (t.peli !== "kahvisudoku") setValmis({ pisteet: 2, max: 3, ratkaisut: null, palautettu: true }); });

  function onAloitus() {
    if (aloitettu.current) return;
    aloitettu.current = true;
    kirjaaAly("aloitus", { yritys: yritys.current });
    if (t.peli === "kahvisudoku") tallennaYritys(t.tunniste, yritys.current);
    if (t.peli === "kerrostalokyttaaja") try { sessionStorage.setItem(`tn-kerrostalo-yritys:${t.tunniste}`, JSON.stringify(yritys.current)); } catch { /* ei muistia */ }
  }

  function onValmis(v: Valmis) {
    valmisRef.current = true;
    if (v.palautettu) { setPassi(passinMaara()); return setValmis(v); }
    if (t.peli === "kahvisudoku") onAloitus(); /* Pelkillä vihjeillä ratkaistu: aloitus ennen loppua. */
    if (t.peli === "kerrostalokyttaaja") try { sessionStorage.removeItem(`tn-kerrostalo-yritys:${t.tunniste}`); } catch { /* ei muistia */ }
    merkitseNahdyksi(t.peli, t.tunniste);
    setNahty(nahdyt(t.peli));
    const tulos = `${v.pisteet}/${v.max}`;
    const merkitaan = !v.luovutus && (t.peli !== "kahvisudoku" || !!t.paiva) && (t.peli !== "sanasokkelo" || v.pisteet > 0);
    const ennen = passinMaara();
    if (merkitaan) {
      merkitseAlypassiin(t.peli, {
        tulos, pisteet: v.pisteet, max: v.max, aihe, paivan: !!t.paiva,
        ...(t.peli === "sanasokkelo" ? { tasot: { [t.sokkelo.taso]: true } } : {}),
        ...(t.peli === "kerrostalokyttaaja" && t.paiva ? { tasot: { [t.taso]: true } } : {}),
      });
    }
    const m = alypassinMerkinnat();
    setPassi(passinMaara());
    setSolved(m.sanasokkelo?.tasot ?? {});
    kirjaaAly(v.luovutus ? "luovutus" : "valmis", { yritys: yritys.current, pisteet: v.pisteet, max: v.max, passi: passinMaara(), vihjeet: v.vihjeet, kesto: v.kesto });
    if (passissa && ennen < koko && passinMaara() >= koko) kirjaaAly("passi_taysi", { yritys: yritys.current, passi: koko });
    setValmis(v);
    requestAnimationFrame(() => { ylos.current?.focus(); window.scrollTo(0, 0); });
  }

  /* Jatko samassa pelissä: lähde "tulos"; kokoelmasta tultaessa paluu säilyy, jotta Takaisin-linkki pysyy. */
  const paluu = p.kokoelma?.href.startsWith("/kokoelma/") ? p.kokoelma.href.slice("/kokoelma/".length) : null;
  const lahde = (h: string) => `${h}${h.includes("?") ? "&" : "?"}l=tulos${paluu ? `&paluu=${encodeURIComponent(paluu)}` : ""}`;
  /* Vapaa peli: pelaamaton tehtävä palvelimen vapaista (varatut päivän tehtävät eivät ole listalla). */
  const vapaa = (lisa: Record<string, string> = {}) =>
    lahde(alyHref(t.peli, { ...lisa, k: satunnainen(), v: valitseVapaa(p.vapaat, nahty, t.tunniste, tiiviste(`${t.tunniste}:v`) / 4294967296), ohita: t.tunniste.split("_")[0] }));
  const jatko = (): { teksti: string; href: string } => {
    switch (t.peli) {
      case "etsi-virhe":
        return { teksti: `Uusi kierros · ${t.aihe.nimi}`, href: lahde(alyHref(t.peli, { aihe: t.aihe.avain, k: satunnainen(t.aihe.avain) })) };
      case "sanasokkelo": {
        const seur = SOKKELO_TASOT.find((x) => !solved[x.id] && x.id !== t.sokkelo.taso);
        return seur
          ? { teksti: `Seuraava taso · ${seur.nimi}`, href: lahde(alyHref("sanasokkelo", { taso: seur.id })) }
          : { teksti: "Uusi sokkelo", href: vapaa({ taso: t.sokkelo.taso }) };
      }
      case "kerrostalokyttaaja":
        return { teksti: "Arvo uusi kortteli", href: lahde(alyHref(t.peli, { taso: t.taso, k: satunnainen() })) };
      case "kahvisudoku":
        return { teksti: KAHVISUDOKU.kehote.tehty, href: lahde(alyHref(t.peli, { koko: String(t.koko), taso: t.taso, k: satunnainen() })) };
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
  const kortteli = t.peli === "kerrostalokyttaaja";
  const sudoku = t.peli === "kahvisudoku";
  const kuvaus = sudoku ? KAHVISUDOKU.nimi : kortteli ? "Kerrostalokyttääjä" : t.peli === "sanasokkelo" ? `Sanasokkelo: ${aihe}` : nimi.endsWith("?") ? `${nimi} ${aihe}` : `${nimi}: ${aihe}`;

  const lauta = (() => {
    const lp = { onAloitus, onValmis };
    switch (t.peli) {
      case "etsi-virhe": return <EtsiVirhe t={t} {...lp} />;
      case "loyda-yhteys": return <LoydaYhteys t={t} {...lp} />;
      case "joukko": return <Joukko t={t} {...lp} />;
      case "leffailta": return <Leffailta t={t} {...lp} />;
      case "kerrostalokyttaaja": return <Kerrostalo t={t} odota={!!p.kerrostalo?.odota} onTaso={p.kerrostalo?.onTaso ?? (() => {})} {...lp} />;
      case "kahvisudoku": return <Kahvisudoku t={t} odota={!!p.kahvisudoku?.odota} onValinta={p.kahvisudoku?.onValinta ?? (() => {})} onUusi={() => { kirjaaAly("uusi_kierros", { yritys: yritys.current }); p.kahvisudoku?.onUusi(); }} {...lp} />;
      case "sanasokkelo": return <Sanasokkelo key={t.tunniste} t={t} {...lp} />;
    }
  })();

  const j = jatko();
  const otsikko = valmis ? (valmis.luovutus ? "Ratkaisu" : valmis.pisteet === valmis.max ? "Täydet pisteet" : valmis.pisteet ? "Hyvin pelattu" : "Kierros päättyi") : "";

  return (
    <>
      <Pelipalkki peli={nimi} muunnelma={t.peli === "sanasokkelo" || kortteli || sudoku ? undefined : aihe} koti={pelinKoti(t.peli)} pelissa={!valmis} paluuNuoli tunnusAina />
      <main id="main" className="aly-peli" style={{ ["--c" as string]: peli.vari }}>
        <div ref={ylos} tabIndex={-1} style={{ outline: "none" }} />
        {p.linkkiVirhe && <p className="aly-uusinta">Linkin tehtävää ei löytynyt. Tässä tämän päivän tehtävä.</p>}
        {t.uusinta && !valmis && <p className="aly-uusinta">Uusinta: tämä tehtävä on nähty aiemmin. Uusia tehtäviä on tulossa.</p>}
        {!valmis && t.peli === "etsi-virhe" && p.aiheet.length > 1 && (
          <div className="aly-aiherivi">
            <b>{t.aihe.nimi}</b>
            <button type="button" className="aly-linkki" onClick={() => { setVaihto(true); kirjaaAly("aihe_vaihto", { yritys: yritys.current }); }}>Vaihda aihetta ›</button>
          </div>
        )}
        <div className="aly-lauta" hidden={!!valmis}>{lauta}</div>
        {valmis && (
          <section className="aly-tulos" aria-labelledby="aly-tulos-h">
            {kortteli ? (
              <>
                {/* Onnistuminen ensin ja vihreällä: Mikon murjotus ei saa näyttää epäonnistumiselta (Heikki 22.12.2026). */}
                <h1 id="aly-tulos-h" className={valmis.luovutus ? undefined : "krt-onnistui"}>{valmis.luovutus ? "Ratkaisu" : "Onnistuit luomaan kotirauhan!"}</h1>
                {!valmis.luovutus && <p className="krt-voittolause">Mikolla ei ole enää mitään nähtävää.</p>}
                <div className="krt-lopputulos">
                  {valmis.ratkaisut}
                  {!valmis.luovutus && <Image className="krt-voitto" src="/20/kerrostalo/mikko-pettynyt.webp" alt="Mikko katsoo pettyneenä ikkunasta" width={1000} height={750} sizes="(min-width: 632px) 300px, 100vw" />}
                </div>
              </>
            ) : sudoku ? (
              <>
                <h1 id="aly-tulos-h">Ratkaistu.</h1>
                <p className="ksu-tulosrivi">{valmis.selite}</p>
                {valmis.ratkaisut}
              </>
            ) : (<>
            <p className="aly-merkki" style={{ ["--c" as string]: peli.vari }}>{nimi} · {aihe}</p>
            <h1 id="aly-tulos-h">{otsikko}</h1>
            <p className="aly-pisteet">{valmis.pisteet} / {valmis.max}</p>
            <p className="aly-selite">{peli.mittari}</p>
            </>)}
            {uusinta && <p className="aly-uusinta">{passissa ? "Uusinta: tämän päivän tulos oli jo Älypassissa, joten luku ei kasva." : "Uusinta: pelasit tämän päivän tehtävän jo aiemmin."}</p>}
            {!kortteli && !sudoku && (
              <details open={valmis.pisteet < valmis.max}>
                <summary>Katso ratkaisut</summary>
                {valmis.ratkaisut}
              </details>
            )}
            <a className="aly-cta" href={j.href} onClick={(e) => {
              kirjaaAly("uusi_kierros", { yritys: yritys.current });
              if (p.kerrostalo && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); p.kerrostalo.onUusi(); }
              if (p.kahvisudoku && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); p.kahvisudoku.onUusi(); }
            }}>{j.teksti}</a>
            <div className="aly-linkit">
              {t.peli === "etsi-virhe" && p.aiheet.length > 1 && (
                <button type="button" className="aly-linkki" onClick={() => { setVaihto(true); kirjaaAly("aihe_vaihto", { yritys: yritys.current }); }}>Vaihda aihetta</button>
              )}
              {(t.peli === "sanasokkelo" || kortteli) && (
                <button type="button" className="aly-linkki" onClick={() => setVaihto(true)}>Vaihda tasoa</button>
              )}
              {sudoku && <button type="button" className="aly-linkki" onClick={() => setVaihto(true)}>Vaihda kokoa tai tasoa</button>}
              <button type="button" className="aly-linkki" onClick={() => { setJako(true); kirjaaAly("jako_avaus", { yritys: yritys.current }); }}>Jaa peli</button>
              <a className="aly-linkki" href={perhe.href}>Kaikki {perhe.nimi.toLowerCase()}</a>
              {p.kokoelma && <a className="aly-linkki" href={p.kokoelma.href}>Takaisin: {p.kokoelma.nimi}</a>}
              {passissa && <a className="aly-linkki" href={ALYPELIT_SIVU + "#passi"}>Älypassi {passi}/{koko}</a>}
            </div>
          </section>
        )}
      </main>
      {valmis && p.jatko}
      <JakoIkkuna
        auki={jako}
        sulje={() => setJako(false)}
        otsikko="Jaa peli"
        tulosValinta={!(kortteli && valmis?.luovutus)}
        nimi={kuvaus}
        kuva={null}
        viesti={{ perus: sudoku ? jaaPeliTeksti(KAHVISUDOKU.nimi) : kortteli ? "Saatko talot piiloon Mikon katseilta?" : `${kuvaus}. Kokeile samaa pulmaa!` }}
        linkkikortti={{ otsikko: kuvaus, kuvaus: sudoku ? KAHVISUDOKU.lause : `Tietoniekan ${perhe.nimi}: sama pulma sinulle.` }}
        tuloslause={sudoku ? sudokunTuloslause(sudokuAika(valmis?.kesto ?? 0)) : kortteli ? `Sain ${aihe === "Vaikea" ? "vaikean" : aihe === "Helppo" ? "helpon" : "keskitason"} korttelin talot piiloon Mikon katseilta. Pystytkö samaan?` : valmis ? `${kuvaus}. Sain ${valmis.pisteet}/${valmis.max}. Pystytkö parempaan?` : `${kuvaus}.`}
        url={jako ? url() : null}
        tulosUrl={jako && valmis ? `${url()}&tulos=${valmis.pisteet}-${valmis.max}` : null}
        onKanava={(k, vaihe, tulosMukana) => kirjaaAly(vaihe === "aloitus" ? "jako_kanava" : "jako_vahvistettu", { yritys: yritys.current, kanava: k, tulosMukana })}
      />
      <AlyDialogi auki={vaihto} sulje={() => setVaihto(false)} otsikko={sudoku ? "Valitse koko ja taso" : t.peli === "sanasokkelo" || kortteli ? "Valitse taso" : "Valitse aihe"} ala={nimi}>
        {/* Linkit vasta, kun valikko on auki: niissä on joka sivulla uusi ?k=-siemen, ja palvelimen HTML:ssä ne olivat
            hakuroboteille loputon osoiteansa (1,3 milj. pyyntöä/vrk, 25.12.2026). Ks. myös robots.txt. */}
        {vaihto && <div className="aly-aihelista">
          {kortteli
            ? KERROSTALO_TASOT.map((x) => (
                <a key={x.id} href={alyHref("kerrostalokyttaaja", { taso: x.id, l: "tulos" })} onClick={(e) => { if (p.kerrostalo) { e.preventDefault(); p.kerrostalo.onTaso(x.id); } }}><span>{x.nimi}</span><span>→</span></a>
              ))
            : sudoku
            ? SUDOKU_KOOT.flatMap((k) => SUDOKU_TASOT.map((x) => (
                <a key={`${k.id}-${x.id}`} href={alyHref("kahvisudoku", { koko: String(k.id), taso: x.id, l: "tulos" })} onClick={(e) => { if (p.kahvisudoku) { e.preventDefault(); p.kahvisudoku.onValinta(k.id, x.id); } }}><span>{k.kahvi} {k.selko} · {x.kahvi.toLowerCase()}, {x.selko}</span><span>{ratkaistutTanaan().has(`${k.id}-${x.id}`) ? "✓" : "→"}</span></a>
              )))
            : t.peli === "sanasokkelo"
            ? SOKKELO_TASOT.map((x) => (
                <a key={x.id} href={alyHref("sanasokkelo", { taso: x.id, l: "tulos" })}><span>{x.nimi}</span><span>{solved[x.id] ? "✓" : "→"}</span></a>
              ))
            : p.aiheet.map((a) => (
                <a key={a.avain} href={alyHref(t.peli, { aihe: a.avain, k: satunnainen(a.avain), l: "tulos" })}>
                  <span>{a.nimi}</span><span>{"aihe" in t && t.aihe.avain === a.avain ? "Nyt" : "→"}</span>
                </a>
              ))}
        </div>}
      </AlyDialogi>
    </>
  );
}

export type { ReactNode };
