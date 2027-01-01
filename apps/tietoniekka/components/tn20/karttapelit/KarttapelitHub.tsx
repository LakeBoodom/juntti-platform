"use client";
// KARTTAPELIT-HUBIN SELAINOSA (pelimuotojen vaihe 5): Karttapassi, päivän karttapeli, korttien tilat, paluurivi ja päivän vaihtuminen
// keskiyöllä. Palvelin piirtää pelaamattoman tilan, joten sivu pysyy välimuistissa. Merkinnät: lib/karttapassi.ts.
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import AlyDialogi from "@/components/tn20/alypelit/AlyDialogi";
import Paluurivi from "@/components/tn20/hubi/Paluurivi";
import KuvaAlue from "@/components/tn20/promo/KuvaAlue";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import "@/components/tn20/promo/pelipromo.css";
import "@/components/tn20/promo/pelipromo-hubit.css";
import "./hubikortit.css";
import { helsinginPaiva } from "@/lib/aika";
import { kirjaaKartta, onMitattava, type KarttaTapahtuma } from "@/lib/karttamittaus";
import { passinMerkinnat, pelinMerkinta, type PassiMerkinta, type PassiPeli } from "@/lib/karttapassi";
import { lueTila } from "@/lib/kelikamera/kelikamera";
import { useNayttoMittaus } from "@/lib/nostoMittaus";
import type { PromoKuva, Pelipromo as PelipromoData } from "@/lib/promo/tyypit";

export type HubinPeli = { peli: string; nimi: string; href: string };
export type HubKuva =
  | { src: string; srcSet?: string; /** Alle 651 px: oma rajaus, jottei reitin pää leikkaudu. */ mobiili?: string; /** Hubin hero tietokoneella (banneri 540 px): pysty, jotta reitin molemmat päät näkyvät. */ ruutu?: string }
  /** Mikä maa?: tutka ja kysymysmerkki. Päivän maan siluetti on pelissä vihje 4, joten sitä ei näytetä. */
  | { tutka: true }
  /** Peli ilman omaa karttakuvaa: kirjaston kuva-alue. */
  | { alue: PromoKuva };
/** Karttapelin banneri ja kortti: teksti ja kuva juuri nyt auki olevasta tehtävästä (lib/promo/karttapelit.ts). */
export type HubKortti = HubinPeli & {
  /** Tavuviivakohta korttiin ("Osavaltio|naapurit"). */
  tavut?: string;
  /** Päivän tehtävä tai reitin päätepisteet ("Kamerunista Tansaniaan"). */
  tehtava: string;
  /** Bannerin lyhyt lupaus. */
  lupaus: string;
  cta: string; nosto: HubKuva; kortti: HubKuva;
};
/** Kelikameran pelattavat kierrokset (uusin ja arkisto) ja seuraavan kameran päivä. */
export type Kamerat = { kierrokset: string[]; seuraava: string };

const mittaa = (tapahtuma: KarttaTapahtuma, peli: string) => { if (onMitattava(peli)) kirjaaKartta(tapahtuma, { peli }); };

/** Passin merkinnät ja se, onko Kelikamerassa tässä selaimessa vielä pelaamaton kierros (oletus kyllä: palvelimen piirto). */
function usePassi(kk: Kamerat | null) {
  const [m, setM] = useState<Partial<Record<PassiPeli, PassiMerkinta>>>({});
  const [uusiKamera, setUusiKamera] = useState(true);
  const avain = kk?.kierrokset.join() ?? "";
  useEffect(() => {
    const lue = () => {
      setM(passinMerkinnat());
      setUusiKamera(!avain || avain.split(",").some((iso) => !lueTila(iso)?.loppu));
    };
    lue();
    /* Paluu toisesta välilehdestä tai selaimen takaisin-napilla (bfcache): passi luetaan uudelleen. */
    const nakyy = () => { if (!document.hidden) lue(); };
    window.addEventListener("tn-karttapassi", lue);
    window.addEventListener("pageshow", nakyy);
    document.addEventListener("visibilitychange", nakyy);
    return () => {
      window.removeEventListener("tn-karttapassi", lue);
      window.removeEventListener("pageshow", nakyy);
      document.removeEventListener("visibilitychange", nakyy);
    };
  }, [avain]);
  const merkinta = (peli: string) => pelinMerkinta(m, peli);
  /** Kelikameran kaikki kierrokset on pelattu aiempina päivinä: peli ei ole tänään passin tavoitteessa. */
  const odottaa = (peli: string) => peli === "kelikamera" && !merkinta(peli) && !uusiKamera;
  /** Vain pelin oma merkintä: Osavaltionaapurit on passissa Rajanaapureiden rivillä mutta omana korttinaan. */
  const oma = (peli: string) => m[peli as PassiPeli];
  return { merkinta, oma, odottaa };
}
function laske(pelit: HubinPeli[], { merkinta, odottaa }: ReturnType<typeof usePassi>) {
  return { pelattu: pelit.filter((p) => merkinta(p.peli)).length, koko: pelit.filter((p) => !odottaa(p.peli)).length };
}

const Ikoni = ({ d, taytto = false }: { d: string; taytto?: boolean }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill={taytto ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>
);
const PELAA = "M7 4.5 19 12 7 19.5Z";
const KOMPASSI = "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 7l-3 7-5 3 3-7Z";
const OK = "m5 12.5 4.5 4.5L19 7.5";

function Tutka() {
  const g = useId();
  return (
    <svg className="kp-tutka" viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><radialGradient id={g} cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#1b4a66" /><stop offset="1" stopColor="#0b2639" /></radialGradient></defs>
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
  if ("tutka" in k) return <Tutka />;
  if ("alue" in k) return <span className="pp-paikka" aria-hidden="true"><KuvaAlue kuva={k.alue} /></span>;
  return (
    <picture>
      {k.ruutu && <source media="(min-width: 940px)" srcSet={k.ruutu} />}
      {k.mobiili && <source media="(max-width: 650px)" srcSet={k.mobiili} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={k.src} srcSet={k.srcSet} sizes={nosto ? "(max-width: 650px) 92vw, 660px" : "(max-width: 650px) 46vw, 380px"} alt=""
        loading={nosto ? "eager" : "lazy"} fetchPriority={nosto ? "high" : undefined} decoding="async" />
    </picture>
  );
}

/** Päivän karttapelin banneri. */
export function Karttabanneri({ k, tehty, muut, avaa }: { k: HubKortti; tehty: boolean; /** Tehtynä nappi vie muihin peleihin. */ muut?: string; avaa?: () => void }) {
  return (
    <section className="kp-nosto" data-peli={k.peli}>
      <div className="kp-nosto-kuva"><Kuva k={k.nosto} nosto /></div>
      <div className="kp-nosto-teksti">
        <p className="kp-merkki"><Ikoni d={tehty ? OK : KOMPASSI} />{tehty ? "Tehty tänään" : "Päivän peli"} · {k.nimi}</p>
        <h2 className="kp-nosto-h" style={{ "--kp-lw": Math.max(6, ...k.tehtava.split(/[\s-]+/).map((w) => w.length)) } as CSSProperties}>{k.tehtava}</h2>
        <p className="kp-lupaus">{k.lupaus}</p>
        <a className="kp-cta tn-cta-lime" href={tehty && muut ? muut : k.href} onClick={avaa}><Ikoni d={PELAA} taytto />{tehty ? "Pelaa muut" : k.cta}</a>
      </div>
    </section>
  );
}

/** Karttapelin kortti. tulos = tänään pelatun pelin tulos. */
export function KarttakorttiNakyma({ k, tulos, tehtava }: { k: HubKortti; tulos?: string; tehtava?: string }) {
  return (
    <a className="kp-kortti" href={k.href} data-tehty={tulos ? "" : undefined}>
      <span className="kp-kortti-kuva">
        <Kuva k={k.kortti} />
        {tulos ? <span className="kp-kortti-pelattu"><Ikoni d={OK} />Pelattu</span> : <span className="kp-kortti-pelaa" aria-hidden="true"><Ikoni d={PELAA} taytto /></span>}
      </span>
      <span className="kp-kortti-t"><b>{k.tavut ? k.tavut.replace("|", "\u00AD") : k.nimi}</b><span>{tulos ?? tehtava ?? k.tehtava}</span></span>
    </a>
  );
}

function MitattuKortti({ k, kk }: { k: HubKortti; kk: Kamerat | null }) {
  const { oma, odottaa } = usePassi(kk);
  const ref = useNayttoMittaus<HTMLLIElement>(() => mittaa("kortti_naytto", k.peli));
  return (
    <li ref={ref} onClick={() => mittaa("kortti_aloitus", k.peli)}>
      <KarttakorttiNakyma k={k} tulos={oma(k.peli)?.viimeisin.teksti} tehtava={odottaa(k.peli) ? `Uusi kamera ${kk?.seuraava}` : undefined} />
    </li>
  );
}
export const Karttakortit = ({ kortit, kk }: { kortit: HubKortti[]; kk: Kamerat | null }) => <ul className="kp-kortit" data-nelja={kortit.length % 3 === 1 ? "" : undefined}>{kortit.map((k) => <MitattuKortti key={k.peli} k={k} kk={kk} />)}</ul>;

export default function KarttapelitHub({ paiva, paivaTeksti, nosto, pelit, kk, muut }: {
  paiva: string; paivaTeksti: string; nosto: HubKortti;
  /** Passin pelit hubin järjestyksessä. */
  pelit: HubinPeli[];
  kk: Kamerat | null;
  /** Muiden pelien osion ankkuri. */
  muut: string;
}) {
  const router = useRouter();
  const passi = usePassi(kk);
  const [auki, setAuki] = useState(false);
  const { pelattu, koko } = laske(pelit, passi);
  const tehty = !!passi.oma(nosto.peli);
  const ref = useNayttoMittaus<HTMLDivElement>(() => mittaa("nosto_naytto", nosto.peli));

  useEffect(() => {
    const tarkista = () => { if (!document.hidden && helsinginPaiva().iso !== paiva) router.refresh(); };
    document.addEventListener("visibilitychange", tarkista);
    window.addEventListener("pageshow", tarkista);
    /* Näkyvissä pidetty sivu keskiyön yli: tarkistus kerran minuutissa. */
    const ajastin = window.setInterval(tarkista, 60_000);
    return () => {
      window.clearInterval(ajastin);
      document.removeEventListener("visibilitychange", tarkista);
      window.removeEventListener("pageshow", tarkista);
    };
  }, [paiva, router]);

  return (
    <>
      <div className="hb-tila">
        <span>{paivaTeksti} · {pelattu}/{koko} pelattu</span>
        <button type="button" className="hb-passi" onClick={() => { setAuki(true); kirjaaKartta("passi_avaus", { passiMaara: pelattu, passiTavoite: koko }); }}>Karttapassi <b>{pelattu}/{koko}</b></button>
      </div>
      <div ref={ref} className="kp-paikka" data-tn-entry="karttapelit:nosto">
        <Karttabanneri k={nosto} tehty={tehty} muut={`#${muut}`} avaa={() => { if (!tehty) mittaa("nosto_aloitus", nosto.peli); }} />
      </div>
      <AlyDialogi auki={auki} sulje={() => setAuki(false)} otsikko={`Karttapassi ${pelattu}/${koko}`} ala={`Tänään · ${paivaTeksti}`}>
        <p>Pelaa jokainen karttapeli loppuun kerran. Myös itse valitsemasi reitti tai maa käy. Merkinnät säilyvät tässä selaimessa Suomen keskiyöhön asti.</p>
        {pelit.map((p) => {
          const x = passi.merkinta(p.peli);
          return (
            <a key={p.peli} className={`aly-passirivi${x ? " on-pelattu" : ""}`} href={p.href}>
              <span>{p.nimi}</span>
              <strong>{x ? `✓ ${x.teksti}` : passi.odottaa(p.peli) ? `Uusi kamera ${kk?.seuraava}` : "Pelaa →"}</strong>
            </a>
          );
        })}
      </AlyDialogi>
    </>
  );
}

/** Hubin kärki: uusi peli kirjaston leveänä korttina, tila Karttapassista. */
export function KarttaKarki({ promo }: { promo: PelipromoData }) {
  const { merkinta } = usePassi(null);
  const ref = useNayttoMittaus<HTMLDivElement>(() => mittaa("kortti_naytto", promo.avain));
  return (
    <div ref={ref} className="hb-kortti" onClick={(e) => { if ((e.target as Element).closest("a")) mittaa("kortti_aloitus", promo.avain); }}>
      <Pelipromo promo={promo} tila={merkinta(promo.avain) ? "tehty" : undefined} />
    </div>
  );
}

/** Paluurivi: kaikki pelattu, kun passi on täynnä. */
export function KarttapelitPaluu({ pelit, kk }: { pelit: HubinPeli[]; kk: Kamerat | null }): ReactNode {
  const { pelattu, koko } = laske(pelit, usePassi(kk));
  return <Paluurivi perhe="karttapelit" sana="tehtävät" kaikki={pelattu >= koko} />;
}
