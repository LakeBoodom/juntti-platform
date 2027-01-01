// PELIPROMON KUVA-ALUE: pelin ydinhetki oikealla sisällöllä (Claude Designin malli 27.12.2026). Yksi osa jokaiselle lajille
// (lib/promo/tyypit.ts, PromoKuva). Tekstit ovat aina HTML:ää, tyylit pelipromo.css.
/* eslint-disable @next/next/no-img-element */
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Kartta } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import { Sudokukuvio } from "@/components/tn20/alypelit/kahvisudoku/Kuvio";
import { Aihekuvake, Aihekuviokaista, Laatta } from "@/components/tn20/kumpi15/Kuviot";
import type { KuvaKuplat } from "@/lib/aanivisat";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import type { KumpiKohde, KuvaTiedot, PromoKuva, PromoTila } from "@/lib/promo/tyypit";
import Paita from "./Paita";
import SanaKuva from "./SanaKuva";

const koko = (...t: string[]) => ({ "--lw": Math.max(...t.map(pisinSana)) }) as CSSProperties;
const sidottu = (s: string) => s.replace(/ /g, "\u00a0");

function Kuva({ kuva: { src, srcSet, pos, zoom }, luokka }: { kuva: KuvaTiedot; luokka?: string }) {
  return (
    <img className={luokka} src={src} srcSet={srcSet} sizes={srcSet ? "(min-width: 768px) 580px, 100vw" : undefined} alt="" loading="lazy" decoding="async"
      style={{ objectPosition: pos, ...(zoom && zoom !== 1 ? { transform: `scale(${zoom})`, transformOrigin: pos } : null) }} />
  );
}

function Vaihtoehto({ kohde: { nimi, lisa, kuva, paita }, tyyli }: { kohde: KumpiKohde; tyyli: CSSProperties }) {
  if (!kuva && !paita) return <span className="pp-laatta" style={tyyli}><b>{katko(nimi)}</b>{lisa && <small>{katko(lisa)}</small>}</span>;
  return (
    <span className="pp-kohde" style={tyyli}>
      <span className="pp-kohde-kuva" data-tunnus={kuva?.tunnus} aria-hidden="true">{kuva ? <Kuva kuva={kuva} /> : <Paita varit={paita!} />}</span>
      <b>{katko(nimi)}</b>
    </span>
  );
}

type Kumpi15 = Extract<PromoKuva, { laji: "kumpi15" }>;

/** Uusi Kumpi? (Claude Design, 29.12.2026): vaaleat vastauskortit kuten pelissä. Vaihtoehto aloittaa pelin siitä suoraan. */
function Kumpipari({ k }: { k: Kumpi15 }) {
  const kortti = (i: 0 | 1) => {
    const { nimi, lisa } = k.kohteet[i];
    return (
      <a className="pp-vaihto" href={k.vastaukset[i]} rel="nofollow">
        {k.laatat && <Laatta laatta={k.laatat[i]} ikoni={k.ikoni} />}
        <b style={koko(nimi)}>{katko(nimi)}</b>
        {lisa && <small>{katko(lisa)}</small>}
        <u aria-hidden="true" />
      </a>
    );
  };
  return <span className="pp-pari15">{kortti(0)}<i>vai</i>{kortti(1)}</span>;
}

type Yhdista = Extract<PromoKuva, { laji: "yhdista" }>;

/** Yhdistä (sama design): yksi valmis pari, sen alla kaksi paria ristissä ja ylempi kohde valittuna. */
function Yhdistaparit({ k: { parit: [valmis, a, b] } }: { k: Yhdista }) {
  const teksti = (s: string) => <span className="pp-osa"><span style={koko(s)}>{katko(s)}</span></span>;
  return (
    <span className="pp-parit" data-pitka={Math.max(...[...valmis, ...a, ...b].map(pisinSana)) >= 11 || undefined}>
      <span className="pp-valmis">{teksti(valmis[0])}{teksti(valmis[1])}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
      <span className="pp-avoin" data-valittu="">{teksti(a[0])}{teksti(b[1])}</span>
      <span className="pp-avoin">{teksti(b[0])}{teksti(a[1])}</span>
    </span>
  );
}

const Ok = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Hubien uusien korttien laatta: teksti kutistuu pisimmän sanan mukaan, pitkä sana kapealla kirjasimella. */
const PITKA = 11;
const L = ({ t, ...data }: { t: string; [k: `data-${string}`]: string | boolean | undefined }) => (
  <span className="pp-l" style={koko(t)} data-pitka={pisinSana(t) >= PITKA || undefined} {...data}><span>{katko(t)}</span></span>
);

/** Lukittu vihje. */
const Lukko = () => (
  <svg className="pp-lukko" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="3.2" y="7" width="9.6" height="6.6" rx="1.6" fill="currentColor" /></svg>
);

/** Äänivisan lintukuva ja puhekuplien tekstit: sama kuva ja samat kohdat kuin pelin aloituksessa (lib/aanivisat.ts). CSS valitsee koon. */
const Linnut = ({ kuva: { src, pieni, leveys, korkeus, kuplat }, koko }: { kuva: KuvaKuplat; koko: "levea" | "pysty" }) => (
  <span className="pp-linnut" data-koko={koko} style={{ aspectRatio: `${leveys} / ${korkeus}` }}>
    <img src={pieni} srcSet={`${pieni} ${pieni.match(/-(\d+)\.webp$/)![1]}w, ${src} ${leveys}w`} sizes={koko === "levea" ? "750px" : "300px"} alt="" loading="lazy" decoding="async" />
    {kuplat.map((b) => <span key={b.teksti} style={{ left: `${b.x}%`, top: `${b.y}%`, fontSize: `max(${b.fs}cqw, 10px)` }}>{b.teksti}</span>)}
  </span>
);

function Sisalto({ k, tila }: { k: PromoKuva; tila?: PromoTila }): ReactNode {
  switch (k.laji) {
    case "kumpi": {
      const tyyli = koko(...k.kohteet.flatMap((o) => [o.nimi, o.lisa ?? ""]));
      return (
        <>
          {k.nro && <span className="pp-nro">{k.nro}</span>}
          <span className="pp-kysymys">{katko(k.kysymys)}</span>
          <span className="pp-pari"><Vaihtoehto kohde={k.kohteet[0]} tyyli={tyyli} /><i>vai</i><Vaihtoehto kohde={k.kohteet[1]} tyyli={tyyli} /></span>
        </>
      );
    }
    case "kumpi15": return (
      <>
        <span className="pp-kuvio"><Aihekuviokaista kuvio={k.kuvio} /></span>
        <span className="pp-nro">{k.nro}</span>
        <span className="pp-kysymysosa">
          <span className="pp-era"><Aihekuvake kuvio={k.kuvio} koko={14} />{k.era}</span>
          <span className="pp-kysymys">{katko(k.kysymys)}</span>
        </span>
        <Kumpipari k={k} />
      </>
    );
    case "yhdista": return (
      <>
        <span className="pp-kuvio"><Aihekuviokaista kuvio={k.kuvio} /></span>
        <span className="pp-kysymysosa">
          <span className="pp-era"><Aihekuvake kuvio={k.kuvio} koko={14} />{k.era}</span>
          <span className="pp-kysymys">{katko(k.kysymys)}</span>
        </span>
        <Yhdistaparit k={k} />
      </>
    );
    case "kaksi-totta": return <span className="pp-vaitteet">{k.vaitteet.map((v) => <span key={v}><i aria-hidden="true">?</i><span>{katko(v)}</span></span>)}</span>;
    case "tupla": return (
      <span className="pp-tupla">
        <span className="pp-kuitti"><u>Ota kuitti</u><b>{k.potti}</b><em>Pidät pisteet</em></span>
        <i>vai</i>
        <span className="pp-tuplaa"><u>Tuplaa</u><b>{k.potti * 2}</b><em>Väärin: jää {k.turva}</em></span>
      </span>
    );
    case "mika-maa": return (
      <>
        <svg className="pp-tutka" viewBox="0 0 100 100"><path d="M50 2V98M2 50H98" /><circle cx="50" cy="50" r="48" /><circle cx="50" cy="50" r="36" /><circle cx="50" cy="50" r="24" /><text x="50" y="50" textAnchor="middle" dominantBaseline="central">?</text></svg>
        <span className="pp-vihjeet"><span><b>1</b><span>{katko(k.vihje)}</span></span><i><Lukko /></i><i><Lukko /></i></span>
      </>
    );
    case "megavisa": return <>{k.kuva && <Kuva kuva={k.kuva} luokka="pp-taysi" />}<span className="pp-maara"><b>{k.maara}</b>kysymystä</span></>;
    case "kuka-olen": return (
      <span className="pp-kuka">
        <b>?</b>
        <span><span><b>1</b><span>{katko(k.vihje)}</span></span><i><Lukko />Vihje lukittu</i></span>
      </span>
    );
    case "kuvavisa": return <span className="pp-viuhka">{k.kuvat.map((src) => <img key={src} src={src} alt="" loading="lazy" decoding="async" />)}<b>?</b></span>;
    case "aanivisa": return <><Linnut kuva={k.levea} koko="levea" /><Linnut kuva={k.pysty} koko="pysty" /></>;
    case "kasvot": return <span className="pp-kasvot">{k.kuvat.map((kuva) => <span key={kuva.src}><Kuva kuva={kuva} /></span>)}</span>;
    case "sprintti": return <><Kuva kuva={k.kuva} luokka="pp-taysi" /><span className="pp-kello"><i /></span></>;
    case "rivi": return <><b className="pp-kortti">{katko(k.kohde)}</b><span className="pp-jana"><i>?</i><u />{k.vuodet[0]}<u /><i>?</i><u />{k.vuodet[1]}<u /><i>?</i></span></>;
    case "yhteys": return (
      <>
        <span className="pp-tila"><span>1/3 ryhmää</span><span className="pp-pisteet">{Array.from({ length: k.virheita }, (_, i) => <i key={i} />)}</span></span>
        <span className="pp-ryhma"><span>{katko(k.ryhma)}</span><Ok /></span>
        <span className="pp-laatat">{k.laatat.map((t, i) => <L key={t} t={t} data-valittu={i === 1 || i === 6 || undefined} />)}</span>
      </>
    );
    /* Koholla on aina neljäs kortti, joten kuva ei kerro väärää kohtaa. */
    case "virhe": return (
      <>
        <span className="pp-kysymys">{katko(k.peruste)}</span>
        <span className="pp-viisi">{[1, 2, 3, 4, 5].map((n) => (
          <span key={n} data-koholla={n === 4 || undefined}>
            <svg viewBox="0 0 40 48">{k.henkiloita
              ? <><circle cx="20" cy="18" r="8" fill="currentColor" /><path d="M6 48c0-9 6-15 14-15s14 6 14 15z" fill="currentColor" /></>
              : <path d="M9 16h22M9 24h22M9 32h13" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />}</svg>
            {n}
          </span>
        ))}</span>
      </>
    );
    case "joukko": return <><span className="pp-kysymys">{katko(k.kysymys)}</span><span className="pp-joukko">{k.kortit.map((t) => <L key={t} t={t} />)}<b>?</b><b>?</b></span></>;
    /* Kapeassa kortissa kuusi laattaa, leveässä yhdeksän: maali on aina viimeinen, joten se on ruudukossa kahdesti (CSS näyttää toisen). */
    case "sokkelo": return (
      <>
        <span className="pp-reitti"><b>Lähtö</b></span>
        <span className="pp-sokkelo">
          <L t={k.lahto} data-lahto="" /><L t={k.askel} data-askel="" />
          {k.muut.slice(0, 3).map((t) => <L key={t} t={t} />)}
          <L t={k.maali} data-maali="kapea" />
          {k.muut.slice(3, 6).map((t) => <L key={t} t={t} data-leveassa="" />)}
          <L t={k.maali} data-maali="levea" data-leveassa="" />
        </span>
        <span className="pp-reitti" data-loppu=""><b>Maali</b></span>
      </>
    );
    case "paikat": return <><span className="pp-tuolit">{[1, 2, 3, 4, 5].map((n) => <b key={n}>{n}</b>)}</span><span className="pp-vihje"><b>1</b><span>{katko(k.vihje)}</span></span></>;
    /* Kysymysmerkki on kartan keskellä kaikissa ko'oissa: matalassa kartassa se ei leikkaudu. */
    case "viitta": return (
      <>
        <span className="pp-viitat">{k.matkat.map(([paikka, km]) => <span key={paikka} className="pp-v"><L t={paikka} /><b>{km} km</b></span>)}</span>
        <span className="pp-kartta">
          <svg viewBox="12 -23 100 150" preserveAspectRatio="xMidYMid slice">
            <rect x="-250" y="-120" width="600" height="400" fill="#d6ccb1" /><path d="M0 -120v400M33 -120v400M66 -120v400M99 -120v400" stroke="#e9e2d0" strokeWidth="2" />
            <path d="M-50 42C10 28 36 64 70 50s40-22 80-12M-50 108c50-16 80 14 115 4s45-10 85 0" fill="none" stroke="#fff" strokeWidth="5" />
            <path d="M18 150C30 110 60 104 62 52" fill="none" stroke="#1b5faa" strokeWidth="3" strokeDasharray="6 6" />
          </svg>
          <b>?</b>
        </span>
      </>
    );
    case "ketju": {
      const [a, b, c] = k.ketju;
      return (
        <>
          <span className="pp-ketju">{[a, b, null, c].map((n, i) => <Fragment key={i}><span>{i === 0 && "Lähtö"}{i === 3 && "Maali"}{n ? <b>{n}</b> : <b data-aukko="">?</b>}</span></Fragment>)}</span>
          <span className="pp-irto">{k.irto.map((n) => <b key={n}>{n}</b>)}</span>
        </>
      );
    }
    case "sudoku": return <Sudokukuvio valmis={tila === "tehty"} />;
    case "kuva": return <Kuva kuva={k.kuva} luokka="pp-taysi" />;
    case "saa": return <><Kartta paikat={k.paikat} koko="promo" />{k.lukema && <span className="pp-lukema"><b>{sidottu(k.lukema)}</b><i>?</i></span>}</>;
    case "kelikamera": return <><Kuva kuva={k.kuva} luokka="pp-taysi" />{k.paikat && <span className="pp-kyltit"><span>{k.paikat[0]}</span><b>?</b><span>{k.paikat[1]}</span></span>}</>;
    case "kerrostalo": return <span className="pp-lauta"><img src="/20/promo/kerrostalo-lauta.svg" alt="" width={350} height={170} loading="lazy" decoding="async" /><b>0/3</b></span>;
    case "sana": return <SanaKuva tehty={tila === "tehty"} />;
  }
}

/** Kysymys, kortit ja väitteet kuuluvat linkin tekstiin; muut kuva-alueet ovat kuvitusta. */
const TEKSTINA = new Set<PromoKuva["laji"]>(["kumpi", "kumpi15", "yhdista", "kaksi-totta"]);

export default function KuvaAlue({ kuva, tila, merkki }: { kuva: PromoKuva; tila?: PromoTila; /** Tilan merkki oikeassa yläkulmassa. */ merkki?: ReactNode }) {
  return <span className="pp-alue" data-laji={kuva.laji} aria-hidden={TEKSTINA.has(kuva.laji) ? undefined : true}>{merkki}<Sisalto k={kuva} tila={tila} /></span>;
}
