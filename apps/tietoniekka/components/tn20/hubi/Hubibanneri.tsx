// HUBIBANNERI (Heikki 1.1.2027): yhden peliperheen promo. Hubiosa perheen värillä, pelin nosto ja neljä muuta peliä. Data: lib/promo/hubibannerit.ts.
// Koot omasta leveydestä: leveä 700–1184, puhelin 288–699; muoto="mainos" on 300 × 250 ilman Muut pelit -riviä. Jokainen linkki on oma kohteensa.
import type { CSSProperties } from "react";
import Laatat from "@/components/tn20/alypelit/Laatat";
import Karttalaatat from "@/components/tn20/karttapelit/Laatat";
import Tutka from "@/components/tn20/karttapelit/Tutka";
import KuvaAlue from "@/components/tn20/promo/KuvaAlue";
import "@/components/tn20/promo/pelipromo.css";
import "@/components/tn20/promo/pelipromo-hubit.css";
import { katko, pisinSana } from "@/lib/kokoelmat/data";
import { peliperhe } from "@/lib/peliperheet";
import type { BannerinKuva, BannerinLaatta, Hubibanneri as Data } from "@/lib/promo/hubibannerit";
import type { KuvaTiedot } from "@/lib/promo/tyypit";
import Hubikuvake, { perheenVarit } from "./Hubikuvake";
import Hubinappi from "./Hubinappi";
import Muotolaatta from "./Muotolaatta";
import ViikonKuvat from "./ViikonKuvat";
import "./hubibanneri.css";

const Img = ({ k, sizes }: { k: KuvaTiedot; sizes: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={k.src} srcSet={k.srcSet} sizes={k.srcSet && sizes} alt="" loading="lazy" decoding="async" style={{ objectPosition: k.pos }} />
);

function Nostokuva({ k }: { k: BannerinKuva }) {
  switch (k.laji) {
    case "alue": return <KuvaAlue kuva={k.alue} />;
    case "tutka": return <Tutka />;
    case "viikko": return <ViikonKuvat kuvat={k.kuvat} />;
    case "kuva": return (
      <>
        <Img k={k.kuva} sizes="(min-width: 768px) 740px, 100vw" />
        {k.juna && (
          <span className="hbb-juna" aria-hidden="true" style={{ "--n": k.juna.join("").length } as CSSProperties}><b>{k.juna[0]}</b><i>?</i><i>?</i><b>{k.juna[1]}</b></span>
        )}
      </>
    );
  }
}

function Laatta({ l }: { l: BannerinLaatta }) {
  if (!l) return null;
  if ("kartta" in l) return <Karttalaatat pelit={[l.kartta]} />;
  if ("aly" in l) return <Laatat pelit={[l.aly]} />;
  if ("muoto" in l) return <Muotolaatta muoto={l.muoto} />;
  return <Img k={l.kuva} sizes="140px" />;
}

export default function Hubibanneri({ b, entry, muoto }: { b: Data; /** Paikan lähde mittaukseen, esim. "etusivu": data-tn-entry on "etusivu:hubibanneri:<perhe>". */ entry: string; muoto?: "mainos" }) {
  const p = peliperhe(b.perhe), n = b.nosto, mainos = muoto === "mainos";
  const Otsikko = mainos ? "h2" : "span";
  return (
    <section className="hbb" data-muoto={muoto} data-perhe={b.perhe} style={perheenVarit(p)} aria-label={p.nimi} data-tn-entry={`${entry}:hubibanneri:${b.perhe}`}>
      <div className="hbb-k">
        <div className="hbb-hubi">
          <Otsikko className="hbb-nimi"><Hubikuvake perhe={b.perhe} />{mainos ? <a href={p.href}>{p.nimi}</a> : p.nimi}</Otsikko>
          {!mainos && (
            <>
              <h2 className="hbb-lupaus">{b.lupaus}</h2>
              <p className="hbb-tuki">{b.tuki}</p>
              <a className="hbb-kaikki" href={p.href} aria-label={b.linkki}><span className="hbb-pitka">{b.linkki}</span><span className="hbb-lyhyt">Kaikki</span></a>
            </>
          )}
        </div>
        <div className="hbb-nosto" data-peli={n.peli} style={{ "--palkki": n.palkki } as CSSProperties}>
          <div className="hbb-kuva pp-paikka" data-laji={n.kuva.laji}><Nostokuva k={n.kuva} /></div>
          <div className="hbb-palkki">
            <div className="hbb-teksti">
              {!mainos && <p className="hbb-peli"><b>{n.nimi}</b>{n.tarkenne && ` · ${n.tarkenne}`}</p>}
              <h3 className="hbb-koukku" data-pitka={n.koukku.length > 50 || undefined} style={{ "--lw": pisinSana(n.koukku) } as CSSProperties}>{katko(n.koukku)}</h3>
            </div>
            {n.aly ? <Hubinappi peli={n.aly} href={n.href} nappi={n.nappi} lyhyt={mainos} /> : <a className="hbb-nappi" href={n.href} aria-label={mainos ? n.nappi : undefined}>{mainos ? "Pelaa" : n.nappi}</a>}
          </div>
        </div>
        {!mainos && b.muut.length > 0 && (
          <ul className="hbb-muut" aria-label={`Muita pelejä: ${p.nimi}`}>
            {b.muut.map((m) => (
              <li key={m.avain}>
                <a href={m.href}>
                  <span className="hbb-laatta"><Laatta l={m.laatta} /></span>
                  <span className="hbb-mt"><b>{katko(m.nimi)}</b>{m.tieto && <span>{m.tieto}</span>}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
