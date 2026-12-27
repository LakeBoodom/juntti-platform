// PELIPROMON KUVA-ALUE: pelin ydinhetki oikealla sisällöllä (Claude Designin malli 27.12.2026). Yksi osa jokaiselle lajille
// (lib/promo/tyypit.ts, PromoKuva). Tekstit ovat aina HTML:ää, tyylit pelipromo.css.
/* eslint-disable @next/next/no-img-element */
import { Fragment, useId, type CSSProperties, type ReactNode } from "react";
import { Kartta } from "@/components/tn20/etusivu5/SaaniekkaKortti";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import type { KumpiKohde, KuvaTiedot, PromoKuva } from "@/lib/promo/tyypit";

const koko = (...t: string[]) => ({ "--lw": Math.max(...t.map(pisinSana)) }) as CSSProperties;
const sidottu = (s: string) => s.replace(/ /g, "\u00a0");

function Kuva({ kuva: { src, srcSet, pos, zoom }, luokka }: { kuva: KuvaTiedot; luokka?: string }) {
  return (
    <img className={luokka} src={src} srcSet={srcSet} sizes={srcSet ? "(min-width: 768px) 580px, 100vw" : undefined} alt="" loading="lazy" decoding="async"
      style={{ objectPosition: pos, ...(zoom && zoom !== 1 ? { transform: `scale(${zoom})`, transformOrigin: pos } : null) }} />
  );
}

/** Pelipaita seuran tai maan väreissä, ei logoa. */
function Paita({ varit: [runko, raita] }: { varit: [string, string] }) {
  const id = useId();
  const muoto = "M18 5 L7 11 L1 24 L11 30 L15 24 V55 H45 V24 L49 30 L59 24 L53 11 L42 5 Q30 14 18 5Z";
  return (
    <svg viewBox="0 0 60 60">
      <clipPath id={id}><path d={muoto} /></clipPath>
      <path d={muoto} fill={runko} />
      <rect y="27" width="60" height="8" fill={raita} clipPath={`url(#${id})`} />
      <path d={muoto} fill="none" stroke="#131109" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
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

/** Lukittu vihje. */
const Lukko = () => (
  <svg className="pp-lukko" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" /><rect x="3.2" y="7" width="9.6" height="6.6" rx="1.6" fill="currentColor" /></svg>
);

function Sisalto({ k }: { k: PromoKuva }): ReactNode {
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
    case "jarjesta": return (
      <>
        <span className="pp-kysymys">{katko(k.otsikko)}</span>
        <span className="pp-paikat" aria-hidden="true">{Array.from({ length: k.paikkoja }, (_, i) => <b key={i}>{i + 1}</b>)}</span>
        <span className="pp-kortit" style={koko(...k.kortit)}>{k.kortit.map((n) => <span key={n}><span>{katko(n)}</span></span>)}</span>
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
    case "mika-maa": {
      const [x0, y0, x1, y1] = k.laatikko;
      const reuna = Math.max(x1 - x0, y1 - y0) * 0.04;
      return (
        <>
          <svg className="pp-siluetti" viewBox={`${x0 - reuna} ${y0 - reuna} ${x1 - x0 + 2 * reuna} ${y1 - y0 + 2 * reuna}`}><path d={k.siluetti} fillRule="evenodd" /></svg>
          <span className="pp-vihjeet"><span><b>1</b><span>{katko(k.vihje)}</span></span><i><Lukko /></i><i><Lukko /></i></span>
        </>
      );
    }
    case "megavisa": return <>{k.kuva && <Kuva kuva={k.kuva} luokka="pp-taysi" />}<span className="pp-maara"><b>{k.maara}</b>kysymystä</span></>;
    case "visapaketti": return <span className="pp-paperit"><span /><span /><span><b>{katko(k.nimi)}</b><u /><u /><u /><em>Tulosta</em></span></span>;
    case "kuka-olen": return (
      <span className="pp-kuka">
        <b>?</b>
        <span><span><b>1</b><span>{katko(k.vihje)}</span></span><i><Lukko />Vihje lukittu</i></span>
      </span>
    );
    case "kuvavisa": return <span className="pp-viuhka">{k.kuvat.map((src) => <img key={src} src={src} alt="" loading="lazy" decoding="async" />)}<b>?</b></span>;
    case "kasvot": return <span className="pp-kasvot">{k.kuvat.map((kuva) => <span key={kuva.src}><Kuva kuva={kuva} /></span>)}</span>;
    case "sprintti": return <><Kuva kuva={k.kuva} luokka="pp-taysi" /><span className="pp-kello"><i /></span></>;
    case "rivi": return <><b className="pp-kortti">{katko(k.kohde)}</b><span className="pp-jana"><i>?</i><u />{k.vuodet[0]}<u /><i>?</i><u />{k.vuodet[1]}<u /><i>?</i></span></>;
    case "ketju": {
      const [a, b, c] = k.ketju;
      return (
        <>
          <span className="pp-ketju">{[a, b, null, c].map((n, i) => <Fragment key={i}><span>{i === 0 && "Lähtö"}{i === 3 && "Maali"}{n ? <b>{n}</b> : <b data-aukko="">?</b>}</span></Fragment>)}</span>
          <span className="pp-irto">{k.irto.map((n) => <b key={n}>{n}</b>)}</span>
        </>
      );
    }
    case "kuva": return <Kuva kuva={k.kuva} luokka="pp-taysi" />;
    case "saa": return <><Kartta paikat={k.paikat} koko="promo" />{k.lukema && <span className="pp-lukema"><b>{sidottu(k.lukema)}</b><i>?</i></span>}</>;
    case "kelikamera": return <><Kuva kuva={k.kuva} luokka="pp-taysi" />{k.paikat && <span className="pp-kyltit"><span>{k.paikat[0]}</span><b>?</b><span>{k.paikat[1]}</span></span>}</>;
    case "kerrostalo": return <span className="pp-lauta"><img src="/20/promo/kerrostalo-lauta.svg" alt="" width={350} height={170} loading="lazy" decoding="async" /><b>0/3</b></span>;
  }
}

/** Kysymys, kortit ja väitteet kuuluvat linkin tekstiin; muut kuva-alueet ovat kuvitusta. */
const TEKSTINA = new Set<PromoKuva["laji"]>(["kumpi", "jarjesta", "kaksi-totta"]);

export default function KuvaAlue({ kuva }: { kuva: PromoKuva }) {
  return <span className="pp-alue" data-laji={kuva.laji} aria-hidden={TEKSTINA.has(kuva.laji) ? undefined : true}><Sisalto k={kuva} /></span>;
}
