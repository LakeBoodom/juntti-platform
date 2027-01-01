"use client";
// SANAETSIVÄ (brief 30.12.2026, prototyyppi): viisikirjaiminen sana kuudella yrityksellä. Kehys kuten Kerrostalokyttääjässä: Pelipalkki,
// Älypelien tulosnäkymä ja JakoIkkuna. Sanat ja arvio ovat selaimessa, joten pelin aikana ei ole palvelinkutsuja. Päivän peli säilyy
// selaimessa (sanaetsiva/tila.ts): kesken jäänyt jatkuu ja pelattu näyttää tuloksen. Aloitus = ensimmäinen hyväksytty arvaus.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import { useNaytaTulos } from "@/lib/naytaTulos";
import { helsinginPaiva } from "@/lib/aika";
import { kirjaaAly, uusiYritys, type AlyYritys } from "@/lib/alypelit/mittaus";
import { merkitseAlypassiin, passinMaara } from "@/lib/alypelit/passi";
import { ALYPELIT_SIVU, alyHref, passinKoko } from "@/lib/alypelit/pelit";
import { AIHEEN_NIMI, KIRJAIMIA, SANAETSIVA, YRITYKSELLA, YRITYKSIA } from "@/lib/alypelit/sanaetsiva/asetukset";
import { arvio, kirjaimet, MERKIN_NIMI } from "@/lib/alypelit/sanaetsiva/arvio";
import { SANAT } from "@/lib/alypelit/sanaetsiva/sanat";
import type { SanaetsivaTehtava } from "@/lib/alypelit/sanaetsiva/tehtava";
import { lueTila, tallennaTila } from "@/lib/alypelit/sanaetsiva/tila";
import { pelinKoti } from "@/lib/peliperheet";
import "./sanaetsiva.css";

const NAPPAIMET = ["qwertyuiop", "asdfghjklöä", ">zxcvbnm<"];
const VIHJEITA = 2;
/** Viimeinen rivi ehtii kääntyä ennen tulosta. */
const TULOKSEEN_MS = 1100;
const selitys = (arvaus: string, sana: string) => arvio(arvaus, sana).map((m, i) => `${arvaus[i].toUpperCase()} ${MERKIN_NIMI[m]}`).join(", ");

function Rivi({ arvaus, sana, nro, kaanna }: { arvaus: string; sana: string; nro: number; kaanna?: boolean }) {
  const merkit = arvio(arvaus, sana);
  return (
    <div className="se-rivi" data-kaanna={kaanna || undefined} role="img" aria-label={`Arvaus ${nro}: ${selitys(arvaus, sana)}`}>
      {[...arvaus].map((k, i) => <span key={i} data-t={merkit[i]} style={{ "--i": i } as CSSProperties}>{k}</span>)}
    </div>
  );
}

export type SanaetsivaProps = {
  t: SanaetsivaTehtava;
  paivaTeksti: string;
  /** Aiheen kokoelma, jos sellainen on. */
  aiheesta: { nimi: string; href: string; kuva: string; pos?: string } | null;
  /** Kokoelma, josta peliin tultiin. */
  kokoelma: { href: string; nimi: string } | null;
  jatko: ReactNode;
};

export default function SanaetsivaClient({ t, paivaTeksti, aiheesta, kokoelma, jatko }: SanaetsivaProps) {
  const { sana, aihe, paiva } = t;
  const [luettu, setLuettu] = useState(false);
  const [arvaukset, setArvaukset] = useState<string[]>([]);
  const [kirjoitettu, setKirjoitettu] = useState("");
  const [vihjeet, setVihjeet] = useState(0);
  const [viesti, setViesti] = useState<{ teksti: string; virhe?: boolean } | null>(null);
  const [luettava, setLuettava] = useState("");
  const [tarina, setTarina] = useState(0);
  const [uusin, setUusin] = useState(-1);
  const [tulos, setTulos] = useState(false);
  const [jako, setJako] = useState(false);
  const [passi, setPassi] = useState(0);
  const yritys = useRef<AlyYritys | null>(null);
  const kesto = useRef(0);
  const ylos = useRef<HTMLDivElement>(null);
  const koko = passinKoko(paiva);

  const oikein = arvaukset[arvaukset.length - 1] === sana;
  const loppu = oikein || arvaukset.length >= YRITYKSIA;

  const talleta = useCallback((a: string[], v: number) => {
    tallennaTila({ v: 1, paiva, arvaukset: a, vihjeet: v, kesto: kesto.current, valmis: a[a.length - 1] === sana || a.length >= YRITYKSIA, yritys: yritys.current });
  }, [paiva, sana]);

  useEffect(() => {
    const m = lueTila(paiva);
    yritys.current = m?.yritys ?? uusiYritys({ peli: "sanaetsiva", tehtava: t.tunniste, versio: t.versio, aihe, taso: null, paiva });
    if (m) {
      setArvaukset(m.arvaukset);
      setVihjeet(m.vihjeet);
      kesto.current = m.kesto || 0;
      setTulos(m.valmis);
    }
    setPassi(passinMaara());
    setLuettu(true);
    if (new URLSearchParams(window.location.search).has("j")) kirjaaAly("saapuminen", { yritys: yritys.current });
  }, [aihe, paiva, t.tunniste, t.versio]);

  /* Peliaika käy ensimmäisestä arvauksesta tai kirjaimesta ja pysähtyy sivun ollessa piilossa. */
  const kay = luettu && !loppu && (arvaukset.length > 0 || !!kirjoitettu);
  useEffect(() => {
    if (!kay) return;
    const a = window.setInterval(() => { if (!document.hidden) kesto.current++; }, 1000);
    return () => window.clearInterval(a);
  }, [kay]);

  const kesken = arvaukset.length > 0 && !loppu;
  useEffect(() => {
    const pois = () => { if (!kesken) return; talleta(arvaukset, vihjeet); kirjaaAly("keskeytys", { yritys: yritys.current }); };
    /* Päivän vaihduttua uusi sana, paitsi jos kierros on kesken. */
    const tarkista = () => { if (!document.hidden && !kesken && helsinginPaiva().iso !== paiva) window.location.reload(); };
    window.addEventListener("pagehide", pois);
    window.addEventListener("pageshow", tarkista);
    document.addEventListener("visibilitychange", tarkista);
    return () => {
      window.removeEventListener("pagehide", pois);
      window.removeEventListener("pageshow", tarkista);
      document.removeEventListener("visibilitychange", tarkista);
    };
  }, [arvaukset, kesken, paiva, talleta, vihjeet]);

  useNaytaTulos(() => { setArvaukset(["katse", "ruoka", sana]); setTulos(true); });

  function valmis(a: string[], voitto: boolean) {
    const ennen = passinMaara();
    merkitseAlypassiin("sanaetsiva", { tulos: voitto ? `${a.length}/${YRITYKSIA}` : "Pelattu", pisteet: voitto ? 1 : 0, max: 1, aihe: SANAETSIVA.nimi, paivan: true });
    const n = passinMaara();
    setPassi(n);
    /* pisteet 1 = ratkaistu, 0 = ei; max = käytetyt arvaukset. Sama pari peli_tapahtumat-taulussa (oikein, yhteensa). */
    kirjaaAly("valmis", { yritys: yritys.current, pisteet: voitto ? 1 : 0, max: a.length, passi: n, vihjeet, kesto: kesto.current });
    if (ennen < koko && n >= koko) kirjaaAly("passi_taysi", { yritys: yritys.current, passi: koko });
    window.setTimeout(() => {
      setTulos(true);
      requestAnimationFrame(() => { ylos.current?.focus({ preventScroll: true }); window.scrollTo(0, 0); });
    }, TULOKSEEN_MS);
  }

  function hylkaa(teksti: string) {
    setViesti({ teksti, virhe: true });
    setTarina((n) => n + 1);
  }

  function nappain(k: string) {
    if (!luettu || loppu) return;
    if (k === "Backspace") { setKirjoitettu((s) => s.slice(0, -1)); setViesti(null); return; }
    if (k === "Enter") {
      if (kirjoitettu.length < KIRJAIMIA) return hylkaa("Sanassa on viisi kirjainta.");
      if (!SANAT.has(kirjoitettu)) return hylkaa("Sanaa ei ole sanalistassa. Kokeile perusmuotoa.");
      const a = [...arvaukset, kirjoitettu], voitto = kirjoitettu === sana;
      if (a.length === 1) kirjaaAly("aloitus", { yritys: yritys.current });
      setArvaukset(a);
      setUusin(a.length - 1);
      setKirjoitettu("");
      setViesti(null);
      setLuettava(`Arvaus ${a.length}: ${selitys(kirjoitettu, sana)}`);
      talleta(a, vihjeet);
      if (voitto || a.length >= YRITYKSIA) valmis(a, voitto);
      return;
    }
    if (/^[a-zäö]$/.test(k) && kirjoitettu.length < KIRJAIMIA) { setKirjoitettu(kirjoitettu + k); setViesti(null); }
  }

  const nappainRef = useRef(nappain);
  nappainRef.current = nappain;
  useEffect(() => {
    const alas = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      /* Sarkaimella valittu painike tai linkki toimii itse. */
      if (e.key === "Enter" && (document.activeElement as HTMLElement | null)?.closest("a, button, summary")) return;
      nappainRef.current(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    };
    window.addEventListener("keydown", alas);
    return () => window.removeEventListener("keydown", alas);
  }, []);

  function vihje() {
    if (loppu || vihjeet >= VIHJEITA) return;
    const n = vihjeet + 1;
    setVihjeet(n);
    setViesti({ teksti: n === 1 ? `Aihe: ${AIHEEN_NIMI[aihe]}.` : `Sana alkaa kirjaimella ${sana[0].toUpperCase()}.` });
    talleta(arvaukset, n);
  }

  const tilat = kirjaimet(arvaukset, sana);
  const osoite = () => `${window.location.origin}${alyHref("sanaetsiva")}`;
  const yrityksella = YRITYKSELLA[arvaukset.length - 1];

  return (
    <>
      <Pelipalkki peli={SANAETSIVA.nimi} tila={paivaTeksti} koti={pelinKoti("sanaetsiva")} pelissa={!tulos} paluuNuoli tunnusAina />
      <main id="main" className="aly-peli se" data-luettu={luettu || undefined} style={{ "--c": SANAETSIVA.tekstivari } as CSSProperties}>
        <div ref={ylos} tabIndex={-1} style={{ outline: "none" }} />
        {!tulos ? (
          <div className="aly-lauta se-peli">
            <h1 className="aly-sr">{SANAETSIVA.nimi}</h1>
            <p className="se-saanto">{SANAETSIVA.saanto}</p>
            <div className="se-lauta" role="group" aria-label="Arvaukset">
              {Array.from({ length: YRITYKSIA }, (_, r) => {
                if (arvaukset[r]) return <Rivi key={r} arvaus={arvaukset[r]} sana={sana} nro={r + 1} kaanna={r === uusin} />;
                const nyt = r === arvaukset.length && !loppu;
                return (
                  /* Vaihtuva avain käynnistää tärähdyksen uudelleen. */
                  <div key={nyt ? `${r}:${tarina}` : r} className="se-rivi" data-tarina={(nyt && viesti?.virhe) || undefined} aria-hidden="true">
                    {Array.from({ length: KIRJAIMIA }, (_, i) => <span key={i} data-t={nyt && kirjoitettu[i] ? "k" : undefined}>{nyt ? kirjoitettu[i] : null}</span>)}
                  </div>
                );
              })}
            </div>
            <div className="se-selite" aria-hidden="true">
              {(["c", "p", "a"] as const).map((m) => <span key={m}><i data-t={m}>a</i>{MERKIN_NIMI[m]}</span>)}
            </div>
            <p className="se-viesti" data-virhe={viesti?.virhe || undefined} aria-live="polite">{viesti?.teksti}</p>
            <p className="aly-sr" aria-live="polite">{luettava}</p>
            {/* Hiiri ja sormi eivät siirrä kohdistusta näppäimeen, jotta tietokoneen Enter arvaa eikä toista kirjainta. */}
            <div className="se-nappaimet" role="group" aria-label="Näppäimistö" onMouseDown={(e) => e.preventDefault()}>
              {NAPPAIMET.map((rivi) => (
                <div key={rivi}>
                  {[...rivi].map((k) =>
                    k === ">" ? <button key={k} type="button" className="se-arvaa" onClick={() => nappain("Enter")}>Arvaa</button>
                    : k === "<" ? <button key={k} type="button" className="se-pyyhi" aria-label="Pyyhi kirjain" onClick={() => nappain("Backspace")}>Pyyhi</button>
                    : <button key={k} type="button" data-t={tilat[k]} aria-label={tilat[k] ? `${k}, ${MERKIN_NIMI[tilat[k]]}` : undefined} onClick={() => nappain(k)}>{k}</button>)}
                </div>
              ))}
            </div>
            <button type="button" className="se-vihje" disabled={vihjeet >= VIHJEITA || loppu} onClick={vihje}>Vihje</button>
          </div>
        ) : (
          <section className="aly-tulos se-tulos" aria-labelledby="aly-tulos-h">
            <h1 id="aly-tulos-h" data-oikein={oikein || undefined}>{oikein ? "Oikein." : `Sana oli ${sana.toUpperCase()}.`}</h1>
            {oikein && <p className="se-lause">Ratkaisit sanan {yrityksella} yrityksellä.</p>}
            {aiheesta ? (
              <a className="se-jatka" href={aiheesta.href} data-tn-entry="sanaetsiva-tulos:aihe">
                <img src={aiheesta.kuva} alt="" width={96} height={72} style={{ objectPosition: aiheesta.pos }} />
                <span><small>Jatka samasta aiheesta</small><b>{aiheesta.nimi}</b></span>
                <span className="aly-cta ei-nuolta">Pelaa</span>
              </a>
            ) : (
              <a className="aly-cta" href={ALYPELIT_SIVU}>Pelaa muita älypelejä</a>
            )}
            <div className="aly-linkit">
              <button type="button" className="aly-linkki" onClick={() => { setJako(true); kirjaaAly("jako_avaus", { yritys: yritys.current }); }}>Jaa peli</button>
              <a className="aly-linkki" href={ALYPELIT_SIVU}>Kaikki älypelit</a>
              {kokoelma && <a className="aly-linkki" href={kokoelma.href}>Takaisin: {kokoelma.nimi}</a>}
              <a className="aly-linkki" href={`${ALYPELIT_SIVU}#passi`}>Älypassi {passi}/{koko}</a>
            </div>
            <div className="se-lauta" role="group" aria-label="Arvaukset">
              {arvaukset.map((a, i) => <Rivi key={i} arvaus={a} sana={sana} nro={i + 1} />)}
            </div>
          </section>
        )}
      </main>
      {tulos && jatko}
      <JakoIkkuna
        auki={jako}
        sulje={() => setJako(false)}
        otsikko="Jaa peli"
        nimi={SANAETSIVA.nimi}
        kuva="/og/sivu/alypelit-sanaetsiva"
        viesti={{ perus: SANAETSIVA.jako.perus }}
        linkkikortti={{ otsikko: SANAETSIVA.nimi, kuvaus: SANAETSIVA.lause }}
        tuloslause={oikein ? SANAETSIVA.jako.oikein(yrityksella) : SANAETSIVA.jako.vaarin}
        url={jako ? osoite() : null}
        tulosUrl={jako ? osoite() : null}
        onKanava={(k, vaihe, tulosMukana) => kirjaaAly(vaihe === "aloitus" ? "jako_kanava" : "jako_vahvistettu", { yritys: yritys.current, kanava: k, tulosMukana })}
      />
    </>
  );
}
