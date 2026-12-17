"use client";
// KARTTAPELIT 2.4 — hubin näkymä (CD-paketti 17.12.2026, proto/index.html + main.js). Palvelin antaa pelien kortit
// (kuvat, päivän tehtävät) ja päivän noston; selain lukee karttapassin ja järjestää:
//   - Päivän nosto väistyy seuraavan pelaamattoman tieltä, ja pelatun noston tulos näkyy rivinä noston yläpuolella.
//   - Pelatut kortit merkitään ja siirtyvät listan loppuun. Kun kaikki on pelattu, nosto tarjoaa uusintaa.
//   - Suodattimet Kaikki / Tunnista paikka / Löydä reitti. Kaikki näyttää muut kuin noston; suodatettu lista myös noston.
// Ensimmäinen piirto on palvelimen (ei pelattuja), passi luetaan vasta selaimessa → ei hydraatioeroa.
// Kelikamera merkitsee passin itse kierroksen päättyessä (KelikameraClient). Hubi lukee sen tallenteista vain sen, onko
// pelaajalla vielä pelaamaton kierros: jos ei ole, passin tavoite on yhtä pienempi (Heikki 17.12.2026, Karttapelit 2.4 §1).

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useNayttoMittaus } from "@/lib/nostoMittaus";
import { kirjaaKartta } from "@/lib/karttamittaus";
import { KARTTAPASSI_PELIT, passinMerkinnat, type PassiMerkinta, type PassiPeli } from "@/lib/karttapassi";
import { lueTila } from "@/lib/kelikamera/kelikamera";
import type { KarttapeliRyhma } from "@/lib/karttapelit";

export type HubKuva = {
  src: string; srcSet?: string; /** Kapea näyttö (alle 651 px): oma rajaus, jottei reitin pää leikkaudu. */ mobiili?: string;
  /** Mikä maa?: tutkakuva ilman maata (src tyhjä). Päivän siluetti on tuotannon pelissä vihje 4, joten hubi ei näytä sitä. */
  tutka?: boolean;
};
export type HubPeli = {
  id: PassiPeli;
  nimi: string;
  /** Tavuviivakohta korttiin ("Osavaltio|naapurit"); renderöidään U+00AD:na. */
  tavut?: string;
  ryhma: KarttapeliRyhma;
  /** Päivän tehtävä tai reitin päätepisteet ("Belgiasta Turkkiin"). */
  tehtava: string;
  /** Noston lyhyt lupaus. */
  lupaus: string;
  cta: string;
  href: string;
  nosto: HubKuva;
  kortti: HubKuva;
};

const SUODATTIMET: Array<{ nimi: string; ryhma: KarttapeliRyhma | null }> = [
  { nimi: "Kaikki", ryhma: null },
  { nimi: "Tunnista paikka", ryhma: "tunnista" },
  { nimi: "Löydä reitti", ryhma: "reitti" },
];

const Ikoni = ({ d, taytto = false }: { d: string; taytto?: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill={taytto ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} />
  </svg>
);
const PASSI = "M4 3h16v18H4zM7 3v18M17 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0M9 10h8M10 17h6";
const PELAA = "M7 4.5 19 12 7 19.5Z";
const KOMPASSI = "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 7l-3 7-5 3 3-7Z";
const KALENTERI = "M3 5h18v16H3zM7 3v4M17 3v4M3 10h18";
const OK = "m5 12.5 4.5 4.5L19 7.5";

function Tutka() {
  const g = useId();
  return (
    <svg className="kp-tutka" viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={g} cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#1b4a66" /><stop offset="1" stopColor="#0b2639" /></radialGradient>
      </defs>
      <rect width="480" height="200" fill={`url(#${g})`} />
      <g fill="none" stroke="#5f8ea6" strokeOpacity=".35">
        {[34, 68, 102, 136, 170].map((r) => <circle key={r} cx="240" cy="100" r={r} />)}
        <path d="M240 -40V240M60 100H420" strokeOpacity=".25" />
      </g>
      <text x="240" y="100" textAnchor="middle" dominantBaseline="central" fill="#fbf1dc" fontFamily="Barlow Condensed, Barlow, sans-serif" fontWeight="800" fontSize="96">?</text>
    </svg>
  );
}

function Kuva({ k, nosto }: { k: HubKuva; nosto?: boolean }) {
  if (k.tutka) return <Tutka />;
  return (
    <picture>
      {k.mobiili && <source media="(max-width: 650px)" srcSet={k.mobiili} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={k.src} srcSet={k.srcSet} sizes={nosto ? "(max-width: 650px) 92vw, 640px" : "(max-width: 650px) 33vw, 380px"} alt=""
        loading={nosto ? "eager" : "lazy"} fetchPriority={nosto ? "high" : undefined} decoding="async" />
    </picture>
  );
}

/** Pelikortti, jonka näyttö (≥ 50 % näkyvissä, kerran) ja napautus kirjataan (Karttapelit 2.4 §10). */
function MitattuKortti({ id, href, tehty, children }: { id: PassiPeli; href: string; tehty: boolean; children: ReactNode }) {
  const ref = useNayttoMittaus<HTMLAnchorElement>(() => kirjaaKartta("kortti_naytto", { peli: id }));
  return (
    <a ref={ref} className="kp-kortti" href={href} data-tehty={tehty || undefined} onClick={() => kirjaaKartta("kortti_aloitus", { peli: id })}>
      {children}
    </a>
  );
}

export default function KarttapelitHub({ pelit, nosto, paiva, kk, alla }: {
  pelit: HubPeli[];
  nosto: PassiPeli;
  /** "to 17.12." (Suomen päivä palvelimella). */
  paiva: string;
  /** Kelikameran pelattavat kierrokset (uusin + arkisto, tallenteiden avaimet) ja seuraavan kameran päivä, tai null. */
  kk: { kierrokset: string[]; seuraava: string } | null;
  /** Näin pelaat ja lähteet korttien alle. */
  alla?: ReactNode;
}) {
  const [tehdyt, setTehdyt] = useState<Partial<Record<PassiPeli, PassiMerkinta>>>({});
  /** Onko Kelikamerassa vielä pelaamaton kierros tässä selaimessa (oletus kyllä: palvelimen piirto). */
  const [kkUusia, setKkUusia] = useState(true);
  const [suodatin, setSuodatin] = useState(0);
  const passi = useRef<HTMLDialogElement>(null);
  const kkAvain = kk?.kierrokset.join() ?? "";

  useEffect(() => {
    const paivita = () => {
      setTehdyt(passinMerkinnat());
      setKkUusia(!kkAvain || kkAvain.split(",").some((iso) => !lueTila(iso)?.loppu));
    };
    paivita();
    /* Paluu toisesta välilehdestä tai selaimen takaisin-napilla (bfcache): passi luetaan uudelleen. */
    const nakyy = () => { if (document.visibilityState === "visible") paivita(); };
    window.addEventListener("tn-karttapassi", paivita);
    window.addEventListener("pageshow", nakyy);
    document.addEventListener("visibilitychange", nakyy);
    return () => {
      window.removeEventListener("tn-karttapassi", paivita);
      window.removeEventListener("pageshow", nakyy);
      document.removeEventListener("visibilitychange", nakyy);
    };
  }, [kkAvain]);

  const per = useMemo(() => new Map(pelit.map((p) => [p.id, p])), [pelit]);
  const jarjestys = pelit.map((p) => p.id);
  const tehty = (id: PassiPeli) => !!tehdyt[id];
  /** Kelikamera ilman uutta kierrosta (kaikki pelattu aiempina päivinä): ei passin tavoitteessa eikä nostossa. */
  const eiUutta = (id: PassiPeli) => id === "kelikamera" && !tehty(id) && !kkUusia;
  const maara = pelit.filter((p) => tehty(p.id)).length;
  const tavoite = pelit.filter((p) => !eiUutta(p.id)).length;
  /* Nosto: päivän peli, jos pelaamatta; muuten seuraava pelaamaton listan järjestyksessä; kaikki pelattu → päivän peli. */
  /* Kaikki pelattu → päivän peli, paitsi jos se on Kelikamera ilman uutta kierrosta: silloin ensimmäinen pelattava. */
  const heroId = [nosto, ...jarjestys].find((id) => per.has(id) && !tehty(id) && !eiUutta(id))
    ?? [nosto, ...jarjestys].find((id) => per.has(id) && !eiUutta(id)) ?? nosto;
  const hero = per.get(heroId)!;
  const kaikkiPelattu = maara >= tavoite;
  const ryhma = SUODATTIMET[suodatin].ryhma;
  const loppuun = (id: PassiPeli) => Number(tehty(id) || eiUutta(id));
  const kortit = pelit
    .filter((p) => (ryhma ? p.ryhma === ryhma : p.id !== heroId))
    .sort((a, b) => loppuun(a.id) - loppuun(b.id));
  const kkSeuraava = kk ? `Uusi kamera ${kk.seuraava}` : "";
  const merkki = kaikkiPelattu ? "Kaikki pelattu" : heroId === nosto ? "Päivän peli" : "Seuraavaksi";
  /* Mittaus (§10): nosto kirjataan sillä pelillä, joka nostossa näkyy, kun se tulee näkyviin. */
  const heroRef = useRef(heroId);
  heroRef.current = heroId;
  const nostoRef = useNayttoMittaus<HTMLElement>(() => kirjaaKartta("nosto_naytto", { peli: heroRef.current }));

  return (
    <div className="kp">
      <svg className="kp-kayrat" aria-hidden="true" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMin slice">
        {Array.from({ length: 34 }, (_, i) => (
          <path key={i} d={`M${560 + i * 26} -20q-340 149 -105 240t-15 210t-250 450`} />
        ))}
      </svg>
      <div className="kp-yla">
        <h1 className="kp-h1">Karttapelit</h1>
        <div className="kp-yla-oikea">
          <p className="kp-paiva"><Ikoni d={KALENTERI} /><span>Tänään · {paiva}</span></p>
          <button type="button" className="kp-passi" aria-haspopup="dialog" onClick={() => { kirjaaKartta("passi_avaus", { passiMaara: maara, passiTavoite: tavoite }); passi.current?.showModal(); }}>
            <Ikoni d={PASSI} />
            <span>Karttapassi</span> <b>{maara}/{tavoite}</b>
          </button>
        </div>
      </div>

      {tehdyt[nosto] && (
        <a className="kp-pelattu" href={per.get(nosto)!.href}>
          <span className="kp-pelattu-ok"><Ikoni d={OK} /> {per.get(nosto)!.nimi} pelattu</span>
          <span>{tehdyt[nosto]!.viimeisin.teksti} · Pelaa uudelleen</span>
        </a>
      )}

      <section ref={nostoRef} className="kp-nosto" aria-labelledby="kp-nosto-h" data-peli={hero.id}>
        <div className="kp-nosto-kuva" ><Kuva k={hero.nosto} nosto /></div>
        <div className="kp-nosto-teksti">
          <p className="kp-merkki"><Ikoni d={KOMPASSI} />{merkki} · {hero.nimi}</p>
          <h2 id="kp-nosto-h" className="kp-nosto-h" style={{ "--kp-lw": Math.max(6, ...hero.tehtava.split(/[\s-]+/).map((w) => w.length)) } as CSSProperties}>{hero.tehtava}</h2>
          <p className="kp-lupaus">{hero.lupaus}</p>
          <a className="kp-cta tn-cta-lime" href={hero.href} data-tn-entry="karttapelit:nosto" onClick={() => kirjaaKartta("nosto_aloitus", { peli: hero.id })}>
            <Ikoni d={PELAA} taytto />
            {tehdyt[hero.id] ? "Pelaa uudelleen" : hero.cta}
          </a>
        </div>
      </section>

      <div className="kp-lisaa">
        <h2 className="kp-lisaa-h">{ryhma ? "Karttapelit" : "Lisää karttapelejä"}</h2>
        <div className="kp-suodattimet" role="group" aria-label="Näytä karttapelit">
          {SUODATTIMET.map((s, i) => (
            <button key={s.nimi} type="button" aria-pressed={suodatin === i} onClick={() => { setSuodatin(i); kirjaaKartta("suodatin", { tapa: s.nimi }); }}>{s.nimi}</button>
          ))}
        </div>
      </div>
      <ul className="kp-kortit">
        {kortit.map((p) => (
          <li key={p.id}>
            <MitattuKortti id={p.id} href={p.href} tehty={tehty(p.id)}>
              <span className="kp-kortti-kuva" >
                <Kuva k={p.kortti} />
                {tehty(p.id) ? (
                  <span className="kp-kortti-pelattu"><Ikoni d={OK} />Pelattu</span>
                ) : (
                  <span className="kp-kortti-pelaa" aria-hidden="true"><Ikoni d={PELAA} taytto /></span>
                )}
              </span>
              <span className="kp-kortti-t">
                <b>{p.tavut ? p.tavut.replace("|", "\u00AD") : p.nimi}</b>
                <span>{tehty(p.id) ? tehdyt[p.id]!.viimeisin.teksti : eiUutta(p.id) ? kkSeuraava : p.tehtava}</span>
              </span>
            </MitattuKortti>
          </li>
        ))}
      </ul>

      {alla}

      <dialog ref={passi} className="kp-passi-ikkuna" aria-labelledby="kp-passi-h" onClick={(e) => { if (e.target === passi.current) passi.current?.close(); }}>
        <div className="kp-passi-sisus">
          <div className="kp-passi-yla">
            <h2 id="kp-passi-h">Karttapassi</h2>
            <button type="button" className="kp-sulje" aria-label="Sulje" onClick={() => passi.current?.close()}>
              <Ikoni d="M6 6l12 12M18 6 6 18" />
            </button>
          </div>
          {/* Ohje (Heikki 17.12.2026: poikkeus UI-sääntöön 9, koska passi on pelaajalle uusi toiminto). */}
          <p className="kp-passi-ohje">Pelaa kukin karttapeli kerran päivässä. Myös itse valitsemasi reitti tai maa käy.</p>
          <p className="kp-passi-maara"><b>{maara} / {tavoite}</b> pelattu tänään</p>
          <div className="kp-passi-palkki" aria-hidden="true">
            {Array.from({ length: tavoite }, (_, i) => <i key={i} data-tehty={i < maara || undefined} />)}
          </div>
          <ul className="kp-passi-lista">
            {KARTTAPASSI_PELIT.filter((id) => per.has(id)).map((id) => (
              <li key={id}>
                <a href={per.get(id)!.href}>
                  <span>{per.get(id)!.nimi}</span>
                  <span className="kp-passi-tulos" data-tehty={tehty(id) || undefined} data-odottaa={eiUutta(id) || undefined}>
                    {tehty(id) ? <><Ikoni d={OK} />{tehdyt[id]!.teksti}</> : eiUutta(id) ? kkSeuraava : "Pelaa"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {kaikkiPelattu && (
            <a className="kp-cta tn-cta-lime kp-passi-uusinta" href={hero.href}><Ikoni d={PELAA} taytto />Pelaa uudelleen</a>
          )}
        </div>
      </dialog>
    </div>
  );
}
