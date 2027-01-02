"use client";
// KARTANLUKIJA (vaihe 5, 31.12.2026): missä Mikko on? Säännöt ja tallennus lib/kartanlukija/kartanlukija.ts, kartta Kartta.tsx.
//   - Ensimmäinen ajomatka näkyy heti. Viisi vihjettä ostetaan pisteillä missä järjestyksessä tahansa. Yksi arvaus paikkaa kohti.
//   - Lukitse-nappi kertoo valitun paikan nimen ennen lukitsemista. Paikka ja kaupunkisivun linkki näkyvät vasta sen jälkeen.
//   - Tila selaimeen jokaisesta toiminnosta: ostettu vihje ja lukittu arvaus säilyvät päivityksessä. Uusinta ei muuta päivän tulosta.
import { useEffect, useRef, useState, type ReactNode } from "react";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PeliTulos from "@/components/tn20/pelikehys/PeliTulos";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import { KaveriRivi } from "@/components/tn20/kaveri/Kaveri";
import {
  jaljella, KA_KOTI, KA_KUVAUS, KA_MAX, KA_NIMI, KA_PAIKKOJA, KA_SEO_OTSIKKO, KA_SIVU, laske, lueTila, luku, PISTEET, tallennaTila, tartu, uusiTila, VIHJEET,
  type KaKierros, type PeliPaikka, type Piste, type Tila, type Tulos, type Vastaus,
} from "@/lib/kartanlukija/kartanlukija";
import { useNaytaTulos } from "@/lib/naytaTulos";
import { KA_JAKO_PERUS, kaTuloslause } from "@/lib/karttapelijako";
import { jaetusta, kirjaaKartta } from "@/lib/karttamittaus";
import { merkitseKarttapassiin } from "@/lib/karttapassi";
import type { KaverinTulos } from "@/lib/kaveri";
import { kirjaaAloitus, kirjaaValmis } from "@/lib/pelimittaus";
import Kartta from "./Kartta";
import Tienviitta from "./Tienviitta";

const tulokset = (paikat: PeliPaikka[], v: Vastaus[]) => paikat.map((p, i) => laske(p, v[i]));
const summa = (t: (Tulos | null)[]) => t.reduce((s, x) => s + (x?.pisteet ?? 0), 0);
const oikeita = (t: (Tulos | null)[]) => t.filter((x) => x?.oikein).length;
const Ruksi = ({ ok }: { ok: boolean }) => (
  <svg className="ka-ruksi" data-ok={ok || undefined} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={ok ? "Oikein" : "Väärin"}>
    <path d={ok ? "M4 12.5l5.5 5.5L20 6.5" : "M6 6l12 12M18 6L6 18"} />
  </svg>
);
const Kaupunkilinkki = ({ p }: { p: PeliPaikka }) => (p.kaupunki ? <a className="ka-linkki" href={p.kaupunki.href}>{p.kaupunki.teksti} <span aria-hidden="true">→</span></a> : null);

export default function KartanlukijaClient({ k, paivan, kaveri, ohjeet, ala, seuraavaPeli }: {
  k: KaKierros;
  /** Kierros on tämän päivän kierros (jaettu vanha kierros = false). */
  paivan: boolean;
  /** Haastelinkin tulos. */
  kaveri: KaverinTulos | null;
  ohjeet: ReactNode;
  /** Tulossivun jatko palvelimelta (PelinJalkeen). */
  ala: ReactNode;
  /** Seuraava peli auki tuloksessa (jatko/SeuraavaPeli). */
  seuraavaPeli: ReactNode;
}) {
  const [tila, setTila] = useState<Tila>(uusiTila);
  const [valinta, setValinta] = useState<Piste | null>(null);
  const [jakoAuki, setJakoAuki] = useState(false);
  const jakoNappi = useRef<HTMLButtonElement>(null);
  const otsikko = useRef<HTMLHeadingElement>(null);
  const ostettu = useRef(0);

  useEffect(() => { if (jaetusta()) kirjaaKartta("saapuminen", { peli: "kartanlukija" }); }, []);
  useEffect(() => { const t = lueTila(k.iso); if (t) setTila(t); }, [k.iso]);

  useNaytaTulos(() => setTila({ i: KA_PAIKKOJA, v: k.paikat.map((p) => ({ avatut: [], arvaus: PISTEET.get(p.nimi)! })) }));

  const muuta = (t: Tila) => { setTila(t); tallennaTila(k.iso, t); };
  const alkuun = () => requestAnimationFrame(() => { window.scrollTo({ top: 0 }); otsikko.current?.focus({ preventScroll: true }); });

  if (tila.i >= KA_PAIKKOJA) {
    const virallinen = tila.e ?? tila.v, tt = tulokset(k.paikat, virallinen), pisteet = summa(tt), oikein = oikeita(tt);
    const url = typeof location === "undefined" ? null : `${location.origin}${KA_SIVU}?pvm=${k.iso}`;
    return (
      <div className="ka" data-iho="tumma">
        <Pelipalkki iho="tumma" peli={KA_NIMI} koti={KA_KOTI} />
        <main>
          <PeliTulos
            savy="kartanlukija" seuraava={seuraavaPeli}
            luku={luku(pisteet)} yksikko={`/ ${luku(KA_MAX)} p`} tasonimi={`Löysit Mikon ${oikein}/${KA_PAIKKOJA}`}
            lause={<>{paivan ? "Huomenna kolme uutta paikkaa." : `Kierros ${k.paiva}`}{tila.e && <span className="ka-uusinta">Uusinnassa {luku(summa(tulokset(k.paikat, tila.v)))} p</span>}</>}
            vertailu={kaveri ? { oma: { luku: luku(pisteet), lyhyt: luku(pisteet), arvo: pisteet }, kaveri } : null}
            lisa={
              <ol className="ka-rivit" aria-label="Paikat">
                {k.paikat.map((p, i) => {
                  const t = tt[i];
                  if (!t) return null;
                  const vihjeisiin = 1000 - jaljella(virallinen[i].avatut);
                  return (
                    <li key={p.nimi}>
                      <Ruksi ok={t.oikein} />
                      <div>
                        <b>{p.nimi}</b>
                        <span>{[!t.oikein && `${virallinen[i].arvaus?.n ?? "Oma merkki"}, ${t.km} km päässä`, vihjeisiin > 0 && `Vihjeet −${vihjeisiin} p`].filter(Boolean).join(" · ") || p.maakunta}</span>
                        <Kaupunkilinkki p={p} />
                      </div>
                      <strong>{luku(t.pisteet)} p</strong>
                    </li>
                  );
                })}
              </ol>
            }
            jakoNappi={
              <button ref={jakoNappi} type="button" className="kp-jaa" aria-haspopup="dialog" onClick={() => { kirjaaKartta("jako_avaus", { peli: "kartanlukija" }); setJakoAuki(true); }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></svg>
                Jaa peli
              </button>
            }
            uudelleen={{ teksti: "Pelaa uudelleen", onClick: () => { setValinta(null); muuta({ ...uusiTila(), e: virallinen }); alkuun(); } }}
            toiminnot={paivan ? [] : [{ teksti: "Pelaa päivän paikat", href: KA_SIVU }]}
          />
        </main>
        {ala}
        <JakoIkkuna
          auki={jakoAuki}
          sulje={() => { setJakoAuki(false); jakoNappi.current?.focus(); }}
          otsikko="Jaa peli" nimi={KA_NIMI} kuva="/og/sivu/kartanlukija"
          viesti={{ perus: KA_JAKO_PERUS }}
          tuloslause={kaTuloslause({ oikein, paikkoja: KA_PAIKKOJA, pisteet: luku(pisteet) })}
          url={url} tulosUrl={url && `${url}&tulos=${pisteet}`}
          linkkikortti={{ otsikko: KA_SEO_OTSIKKO, kuvaus: KA_KUVAUS }}
          onKanava={(kk, v, t) => kirjaaKartta(v === "aloitus" ? "jako_kanava" : "jako_vahvistettu", { peli: "kartanlukija", tapa: kk === "jaa" ? "jakovalikko" : kk, tulos: t })}
        />
      </div>
    );
  }

  const p = k.paikat[tila.i], v = tila.v[tila.i], tulos = laske(p, v), lukittu = !!tulos;
  const jaa = jaljella(v.avatut), nyt = tulokset(k.paikat, tila.v), viimeinen = tila.i === KA_PAIKKOJA - 1;
  const viitat = lukittu ? p.viitat : p.viitat.filter((_, i) => i === 0 || v.avatut.includes(i - 1));
  const aloittamatta = tila.i === 0 && !v.avatut.length && !lukittu;
  const vihjeteksti: Record<number, string> = { 2: p.suunta, 3: p.maakunta, 4: p.tuntomerkki };

  const paivita = (uusi: Vastaus) => {
    if (aloittamatta) {
      kirjaaAloitus("kartanlukija", k.iso);
      kirjaaKartta("aloitus", { peli: "kartanlukija", tapa: paivan ? "yhteinen" : "arkisto" });
    }
    const t = { ...tila, v: tila.v.map((x, i) => (i === tila.i ? uusi : x)) };
    muuta(t);
    return t;
  };
  const osta = (id: number) => {
    /* Tuplanapautus ei osta samalla viereistä vihjettä. */
    if (lukittu || v.avatut.includes(id) || Date.now() - ostettu.current < 350) return;
    ostettu.current = Date.now();
    paivita({ ...v, avatut: [...v.avatut, id] });
  };
  const lukitse = () => {
    if (!valinta || lukittu) return;
    const t = paivita({ ...v, arvaus: tartu(valinta) });
    if (viimeinen) {
      const tt = tulokset(k.paikat, t.v), pisteet = summa(tt), oikein = oikeita(tt);
      kirjaaValmis("kartanlukija", k.iso, { oikein, yhteensa: KA_PAIKKOJA });
      kirjaaKartta("valmis", { peli: "kartanlukija", tapa: paivan ? "yhteinen" : "arkisto" });
      merkitseKarttapassiin("kartanlukija", { pisteet, teksti: `${luku(pisteet)} p · ${oikein}/${KA_PAIKKOJA} oikein` }, paivan ? k.iso : null);
    }
    alkuun();
  };
  const seuraava = () => { setValinta(null); muuta({ ...tila, i: tila.i + 1 }); alkuun(); };

  return (
    <div className="ka" data-iho="tumma">
      <Pelipalkki iho="tumma" peli={KA_NIMI} koti={KA_KOTI} tila={`${tila.i + 1}/${KA_PAIKKOJA} · ${luku(summa(nyt))} p`} pelissa paluuNuoli />
      <main className="ka-main">
        {kaveri && aloittamatta && <KaveriRivi kaveri={kaveri} className="ka-kaveri" />}
        <div className="ka-peli" data-lukittu={lukittu || undefined}>
          <header className="ka-yla" data-tulos={tulos ? (tulos.oikein ? "oikein" : "vaarin") : undefined}>
            <img src="/20/kartanlukija/mikko.webp" alt="" width={300} height={300} fetchPriority="high" />
            <div aria-live="polite">
              <h1 ref={otsikko} tabIndex={-1}>{tulos ? `Mikko oli ${p.inessiivi}` : "Missä Mikko on?"}</h1>
              {tulos && <p>{tulos.oikein ? "Oikein" : `Väärin · ${v.arvaus?.n ?? "Oma merkki"}, ${tulos.km} km päässä`}</p>}
            </div>
            <strong className="ka-pisteet">{tulos && "+"}{luku(tulos ? tulos.pisteet : jaa)} p</strong>
          </header>
          <Tienviitta viitat={viitat} ostettuja={!lukittu} />
          <div className="ka-tiedot" aria-live="polite">
            {lukittu
              ? <div className="ka-paljastus"><p><b>{p.maakunta}.</b> {p.tuntomerkki}</p><Kaupunkilinkki p={p} /></div>
              : v.avatut.filter((i) => i > 1).map((i) => <p key={i} className="ka-vihje"><b>{VIHJEET[i].nimi}</b> {vihjeteksti[i]}</p>)}
          </div>
          <div className="ka-karttaosa">
            <Kartta key={`${k.iso}-${tila.i}-${tila.e ? "u" : ""}`} viitat={viitat} valinta={lukittu ? v.arvaus : valinta} valitse={setValinta} oikea={lukittu ? PISTEET.get(p.nimi)! : null} />
          </div>
          {!lukittu && (
            <section className="ka-vihjeet" aria-labelledby="ka-vihjeet-h">
              <h2 id="ka-vihjeet-h">Osta vihje</h2>
              {VIHJEET.map((x) => {
                const auki = v.avatut.includes(x.id);
                return <button key={x.id} type="button" disabled={auki} onClick={() => osta(x.id)}>{x.nimi}<span>{auki ? "Avattu" : `−${x.hinta} p`}</span></button>;
              })}
            </section>
          )}
          <div className="ka-ala">
            {lukittu
              ? <button type="button" className="tn-cta-lime" onClick={seuraava}>{viimeinen ? "Katso tulos" : "Seuraava paikka"} <span aria-hidden="true">→</span></button>
              : <button type="button" className="tn-cta-lime" disabled={!valinta} onClick={lukitse}>{valinta ? (valinta.n ? `Lukitse ${valinta.n}` : "Lukitse oma merkki") : "Merkitse paikka kartalle"}</button>}
          </div>
        </div>
        {ohjeet}
      </main>
    </div>
  );
}
